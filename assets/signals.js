// Both views use the same particles. Scroll moves each one between its
// position on the wave and its position in the illustrative sample.
var drawSignals = (() => {
  const { sin, cos, exp, PI } = Math;
  const cols = 121, rows = 35, count = cols * rows, middle = (rows - 1) / 2;
  const px = new Float32Array(count), py = new Float32Array(count);
  const lineX = new Float32Array(cols), lineY = new Float32Array(cols);
  const scatter = new Float32Array(count * 3);
  const sparkle = new Float32Array(count);
  const groups = Array.from({length: 24}, () => []);
  const clamp = a => Math.min(1, Math.max(0, a));
  const mix = (a, b, p) => a + (b - a) * p;
  const bell = (d, width) => exp(-(d * d) / (width * width));
  const trend = x => .2 * x + .135 * sin(4.8 * x);
  const spread = x => .078 + .038 * cos(5 * x + .5);

  // Opposite residuals at the same x make the highlighted curve the
  // conditional mean of the sample. Generate once, so scrolling reverses.
  let seed = 1719;
  function rand() {
    seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j <= middle; j++) {
      const x = (2 * i + rand() - .5) / (cols - 1) - 1;
      const r = j === middle ? 0 : Math.sqrt(-2 * Math.log(.02 + .98 * rand()));
      const a = rand() * 2 * PI;
      for (const side of [-1, 1]) {
        const k = (middle + side * j) * cols + i;
        scatter[3*k] = x;
        scatter[3*k+1] = trend(x) + side * r * cos(a) * spread(x);
        scatter[3*k+2] = side * r * sin(a) * .215;
        sparkle[k] = rand();
      }
    }
  }

  return function drawSignals(ctx, w, h, phase, time, light, pointerX = 0, pointerY = 0) {
    if (w <= 0 || h <= 0) return;
    const t = clamp(phase), p = t * t * (3 - 2 * t);
    const unit = Math.max(.58, Math.min(w / 760, h / 420));
    const yaw = mix(-.095 + .07 * sin(.31 * time), .47 + .32 * sin(.23 * time), p) + .13 * pointerX;
    const pitch = mix(.32, .335, p) + .068 * pointerY + .035 * cos(.24 * time);
    const scaleY = mix(.776, .604, p);
    const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
    const coral = light ? "#d04816" : "#ff6930";
    const peach = light ? "#a0340b" : "#ffaf76";
    const pearl = light ? "#2f2119" : "#fff1d9";
    const stone = light ? "#6a594c" : "#d5c2ae";
    const palette = [coral, peach, pearl, stone];
    const rgb = light ? "215,65,6" : "255,91,26";
    const surface = (1 - p) ** 2;

    // Rotate the world about the vertical axis, tilt the camera, then
    // project through a perspective lens. Reuse coordinates per vertex.
    let X, Y, Z;
    function project(x, y, z) {
      const depth = z * cy - x * sy;
      Z = depth * cp + y * sp;
      const scale = 6.4 / (6.4 - Z);
      X = w * (.5 + (x * cy + z * sy) * scale * .397);
      Y = h * (.5 - .045*p - (y * cp - depth * sp) * scale * scaleY);
    }
    function vertex(x, y, z) {
      project(x, y, z);
      ctx.lineTo(X, Y);
    }
    function stroke(color, width, alpha) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width * unit;
      ctx.globalAlpha = alpha;
      ctx.stroke();
    }
    function halo(x, y, radius, power) {
      const r = radius * unit;
      const glow = ctx.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0, 'rgba(' + rgb + ',1)');
      glow.addColorStop(.3, 'rgba(' + rgb + ',.45)');
      glow.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = glow;
      ctx.globalAlpha = power * (light ? .55 : 1);
      ctx.fillRect(x-r, y-r, 2*r, 2*r);
    }
    ctx.save();
    ctx.lineJoin = ctx.lineCap = "round";
    if (p > 0) {
      // Reference plane, height axis and cross sections through the sample.
      const floor = -.32;
      ctx.beginPath();
      for (let n = -5; n <= 5; n++) {
        project(n/5, floor, -.5);
        ctx.moveTo(X, Y);
        vertex(n/5, floor, .5);
        project(-1, floor, n/10);
        ctx.moveTo(X, Y);
        vertex(1, floor, n/10);
      }
      stroke(stone, .85, .17*p);
      ctx.beginPath();
      vertex(-1, floor, .5);
      vertex(-1, floor, -.5);
      vertex(1, floor, -.5);
      project(-1, floor, -.5);
      ctx.moveTo(X, Y);
      vertex(-1, .43, -.5);
      stroke(stone, 1, .52*p);
      for (const x of [-.74, -.37, 0, .37, .74]) {
        ctx.beginPath();
        for (let n = 0; n <= 64; n++) {
          const a = n * PI / 32;
          vertex(x, trend(x) + 2 * spread(x) * cos(a), .43 * sin(a));
        }
        stroke(stone, 1, .34*p);
      }
    }

    for (const group of groups) group.length = 0;
    const sway = .065 * sin(.58 * time);
    for (let i = 0; i < cols; i++) {
      const x = 2*i/(cols-1) - 1;
      const ridge = .59 * bell(x - .26 - sway, .235)
        + .24 * bell(x + .57 - sway, .18) + .31 * bell(x - .91, .19)
        + .034 * sin(22*x - time) + .017 * sin(48*x + 1.3*time)
        + .012 * cos(96*x + time);
      const fold = .42 * bell(x + .22 + sway, .25) + .24 * bell(x - .66, .23);
      const base = -.156 + .049 * sin(6*x - .54*time);
      const drift = .075 * sin(5*x + .47*time);
      for (let j = 0; j < rows; j++) {
        const k = j * cols + i, v = (j-middle) / middle;
        const back = bell(v+.29, .31), front = bell(v-.43, .24);
        const y = base + ridge * back + fold * front + .041 * cos(8*x - 5*v - .61*time);
        const z = .585 * v + drift;
        if (j === 12) {
          project(x, mix(y, trend(x), p), z*(1-p));
          lineX[i] = X;
          lineY[i] = Y - 4*(1-p)*unit;
        }
        project(mix(x, scatter[3*k], p), mix(y, scatter[3*k+1], p), mix(z, scatter[3*k+2], p));
        px[k] = X;
        py[k] = Y;
        const s = sparkle[k];
        const catchLight = mix(back + .84*front, .51 + .44*cos(4*x+.26*time), p);
        const strength = clamp(.26 + .36*s + .34*catchLight + .22*Z
          + .14 * sin(9*x + 5*v - 1.12*time)) * clamp((1.07-Math.abs(x))*6);
        const color = s > .92 || (catchLight > .88 && s > .58) ? 2
          : s > .7 ? 1 : s < .2 + .28*p ? 3 : 0;
        groups[color*6 + Math.min(5, Math.floor(strength*6))].push(k);
      }
    }

    // Fine threads join neighbouring particles while the surface is intact.
    if (surface > .001) {
      // Interleave more filaments along the wave without extra 3D vertices.
      ctx.beginPath();
      for (let n = 0; n < count-cols; n+=cols) {
        ctx.moveTo((px[n]+px[n+cols])/2, (py[n]+py[n+cols])/2);
        for (let k = n+1; k < n+cols; k++) {
          ctx.lineTo((px[k]+px[k+cols])/2, (py[k]+py[k+cols])/2);
        }
      }
      stroke(coral, .92, .33 * surface);
      for (let j = 0; j < rows; j++) {
        ctx.beginPath();
        for (let k = j*cols; k < (j+1)*cols; k++) ctx.lineTo(px[k], py[k]);
        stroke(j >= middle ? peach : coral, .95, (.27 + .28 * bell(j-12, 5)) * surface);
      }
      ctx.beginPath();
      for (let i = 0; i < cols; i += 4) {
        ctx.moveTo(px[i],py[i]);
        for (let k = i+cols; k < count; k += cols) ctx.lineTo(px[k],py[k]);
      }
      stroke(stone, .78, surface * .16);
      // A few loose sparks rise from the crests.
      ctx.beginPath();
      for (let k = 0; k < count; k++) {
        if (sparkle[k] < .88) continue;
        const a = sparkle[count-k-1];
        const x = px[k] + 8*unit*sin(k + .35*time);
        const y = py[k] - (12 + 70*a*a*a + 8*sin(k + .73*time)) * unit;
        ctx.moveTo(x, y);
        ctx.lineTo(x+.012, y);
      }
      stroke(peach, 2, .46*surface);
    }
    // Very short strokes with round caps batch into circles without building
    // thousands of individual arc paths every frame.
    groups.forEach((group, index) => {
      if (!group.length) return;
      const level = index % 6;
      ctx.beginPath();
      for (const k of group) {
        ctx.moveTo(px[k], py[k]);
        ctx.lineTo(px[k]+.012, py[k]);
      }
      stroke(palette[Math.floor(index/6)], 1.14 + .42*level + .46*p, .14 + .164*level);
    });

    // Follow the crest, which flattens into the conditional mean.
    const head = (.64 + .068*time) % 1;
    const step = head * (cols-1);
    const index = Math.floor(step);
    const hx = mix(lineX[index], lineX[index+1], step%1);
    const hy = mix(lineY[index], lineY[index+1], step%1);
    ctx.beginPath();
    for (let i = 0; i < cols; i++) ctx.lineTo(lineX[i],lineY[i]);
    stroke(coral, 19, .045);
    stroke(coral, 12, .075);
    stroke(coral, 7, .18);
    stroke(coral, 3.2, .96);
    stroke(light ? peach : pearl, 1.35, .96);
    const flash = clamp(13 * Math.min(head, 1-head));
    halo(hx, hy, 74, .47*flash);
    halo(hx, hy, 23, .94*flash);
    ctx.beginPath();
    ctx.arc(hx, hy, 4.1*unit, 0, 2*PI);
    ctx.fillStyle = "#fff9ee";
    ctx.globalAlpha = flash;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hx, hy, (9+1.8*sin(4*time))*unit, 0, 2*PI);
    stroke(light ? coral : pearl, 1.25, .8*flash);
    ctx.restore();
  };
})();
