// A painted backdrop for the rooftop. Seed each layer so the view stays put
// when the browser redraws the scene at a different pixel density.
function drawSkyline(ctx, w, h, light) {
  const H = 900, W = w / h * H;
  const sx = W * .72, sy = H * .36;
  const sun = light ? "#fffde4" : "#fff8c6";
  const ember = light ? "#ffd799" : "#ff9c61";
  let seed = 592;
  const rand = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const between = (a, b) => a + (b - a) * rand();
  const choose = list => list[Math.floor(rand() * list.length)];
  const {sin, cos, PI, exp} = Math;
  const box = (x, y, width, height, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  };
  function shape(points, color) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function line(x, y, x2, y2, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  function disk(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * PI);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function wash(top, bottom, stops) {
    const gradient = ctx.createLinearGradient(0, top, 0, bottom);
    for (const [position, color] of stops) gradient.addColorStop(position, color);
    return gradient;
  }
  function glow(x, y, radius, color, vertical = 1) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(1, vertical);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    box(-radius, -radius, radius * 2, radius * 2, g);
    ctx.restore();
  }
  ctx.save();
  ctx.scale(w / W, h / H);

  // Sky and warm haze diffusing out from the horizon.
  box(0, 0, W, H, wash(0, 455, light
    ? [[0,"#81b1d4"],[.36,"#afcedd"],[.64,"#f6ddc1"],[.87,"#ffcf92"],[1,"#ffdfa5"]]
    : [[0,"#111a31"],[.26,"#373351"],[.49,"#8c4e69"],[.7,"#e57666"],[.88,"#ffa565"],[1,"#ffcb87"]]));
  glow(sx, sy + 32, 674, light ? "#fff2cbce" : "#ff995cbe", .62);
  glow(sx, sy, 310, light ? "#fffcd7f4" : "#ffdc80e3", .82);
  glow(sx, sy, 126, "#fff6b67a");
  if (!light) {
    for (let i = 0; i < 155; i++) {
      const x = rand() * W, y = rand() * 180, r = between(.22, 1.01);
      ctx.globalAlpha = (.96 - y / 216) * between(.2, .87);
      disk(x, y, r, "#fff6df");
      if (r > .95) glow(x, y, 4, "#f8dddd85");
    }
    ctx.globalAlpha = 1;
  }
  glow(sx, sy, 93, "#fffce7ab");

  // Wind-stretched banks of cloud. Each stroke has a scalloped crown,
  // a flattened base and a small rim of light along the lower edge.
  function cloud(x, y, length, rise, shade, rim, alpha) {
    const peaks = [];
    for (let i = 0; i < 8; i++) peaks.push([rand(), between(15, 130), between(.1, 1)]);
    const top = [], base = [];
    for (let j = 0; j <= 100; j++) {
      const t = j / 100, px = x + length * t, taper = sin(PI * t);
      let height = .03;
      for (const [pos, sharpness, size] of peaks) {
        height += size * exp(-sharpness * (pos - t) ** 2) * .42;
      }
      const b = y + (.65 * sin(t * 13) + .4 * cos(t * 32) + .15 * sin(t * 82) + rand() * .25) * rise * .07;
      top.push(px, b - rise * taper * (height + rand() * .045));
      base.unshift(px, b);
    }
    ctx.globalAlpha = alpha;
    shape([...top, ...base], wash(y - rise, y + rise * .06, [[0,shade],[.8,shade],[1,rim]]));
    for (let i = 0; i < 6; i++) {
      const left = x + length * between(-.11, .82), end = left + length * between(.13, .46);
      const py = y + rise * between(.015, .26);
      shape([left,py, (left + end) * .5,py - between(.4, 1.4), end,py], rim);
    }
    ctx.globalAlpha = 1;
  }
  seed = 3927958420;
  const deep = light ? "#eaf3f4" : "#3e3457";
  const rose = light ? "#fff8ed" : "#874960";
  const rim = light ? "#fffde8" : "#ffb37d";
  cloud(W * .19, 170, W * .47, 83, deep, rose, .51);
  cloud(W * .47, 197, W * .19, 16, rose, rim, .47);
  cloud(W * .775, 175, W * .41, 71, deep, rose, .58);
  cloud(W * .64, 221, W * .31, 23, rose, rim, .4);
  cloud(W * .33, 270, W * .33, 49, rose, rim, .74);
  cloud(W * .79, 280, W * .23, 29, rose, rim, .6);
  cloud(W * .43, 307, W * .18, 19, rose, rim, .66);
  seed = 1707;
  for (let i = 0; i < 55; i++) {
    const x = rand() * W, y = between(206, 381), length = between(28, 162);
    shape([x,y,x + length * .54,y - between(.4, 2.4),x + length,y],
      light ? "#fffef24c" : "#ffbb922e");
  }

  // The far mountains catch more of the sunset than the foothills.
  function ridge(level, offset, lift, color, roughness) {
    let walk = 0;
    const points = [-2,H];
    for (let x = -2; x < W + 4; x += 2) {
      const t = x + offset;
      const band = sin(t * .017) * 14 + cos(t * .034) * 7 + sin(t * .083) * 3;
      walk = walk * .9 + between(-roughness, roughness);
      const valley = exp(-(((x - sx) / 184) ** 2));
      const y = level + lift * valley + band * (1 - .72 * valley) + walk;
      points.push(x, y);
    }
    shape([...points,W + 4,H], color);
  }
  seed = 88;
  ridge(346, 168, 44, light ? "#bfaaab" : "#ab5362", 1.8);
  ridge(369, 0, 51, light ? "#9999ad" : "#80465d", 1.7);
  ridge(403, 342, 34, light ? "#7e829c" : "#523958", 2.1);
  glow(sx, 398, 545, light ? "#ffdda4e8" : "#ff9857e7", .29);
  glow(sx, 372, 245, "#ffda83b0", .44);
  disk(sx, sy, 47, wash(sy-47,sy+47,[[0,"#ffffe8"],[.58,sun],[1,light ? "#fff9d6" : "#ffdf97"]]));
  cloud(W * .7, 343, W * .19, 9, ember, sun, .45);
  cloud(W * .56, 357, W * .2, 6, ember, sun, .52);
  box(0, 395, W, 142, wash(395, 537, [[0,"#ffbc9300"],[.74,"#ffbd9377"],[1,"#ff9d6726"]]));

  // A mix of pitched houses, flat shop roofs, flues and roof aerials.
  function aerial(x, y, size, c) {
    line(x,y,x,y-size,c,1.35);
    for (let j = 0; j < 3; j++) {
      const py = y-size+4+j*3;
      line(x-7+j,py,x+8-j,py-1,c,.94);
    }
  }
  function block(x, y, width, depth, c, side, accent, windows) {
    const edge = width * between(.16, .39);
    const pitch = rand() < .38 ? width * between(.21, .42) : 0;
    const eave = y + pitch;
    box(x, eave-1, width+.7, H-eave+5, c);
    box(x,eave,edge,depth,side);
    const flue = x + width * between(.16, .86);
    if (pitch) {
      shape([x-2,eave, x+edge*.64,y, x+width*.6,y, x+width+3,eave+1],c);
      shape([x-2,eave, x+edge*.64,y, x+edge*1.26,eave],side);
      line(x+width*.6,y,x+width+3,eave,accent,1);
    } else {
      box(x-1,y-2,width+2,2.8,c);
      box(x+edge,y-2,width-edge,1,accent);
      if (rand() < .52) box(x+width*.1,y-5, width*.43,6,side);
    }
    if (rand() < .61) {
      const bottom = y+pitch*.78, chimney = between(6,18)*Math.min(1,width/42);
      box(flue,bottom-chimney, width*.085,chimney+2,c);
      box(flue-.7,bottom-chimney-1,width*.085+1.4,2,c);
    }
    if (width > 31 && rand() < .23) aerial(flue+1,y+1,between(14,31),side);
    if (!windows) return;
    const period = width > 52 ? 12 : 8;
    for (let i = x+5; i < x+width-5; i+=period) {
      for (let j=eave+7; j<eave+depth; j+=period*1.4) {
        const lit = rand() < (light ? .09 : .25);
        const tint = choose(windows);
        box(i,j,period*.39,period*.54,lit ? tint : "#110f251f");
        if (lit && period > 10) box(i,j+2,period*.39,1,c);
      }
    }
  }
  function town(level, min, max, c, side, accent, lamps) {
    for (let x = -24; x<W; ) {
      const width = between(min,max);
      const y = level + between(-max*.61,max*.35) + 10 * sin(x*.014);
      block(x,y,width,max*1.8,c,side,accent,lamps);
      x += width-.25;
    }
  }
  town(439,10,33,light ? "#958996" : "#684460", light ? "#aa9292" : "#87505d", "#ffbf9080");
  glow(sx, 441, 355, "#ffb376af", .19);
  const mid = light ? "#706f87" : "#44334c";
  const midSide = light ? "#968694" : "#623c50";
  const warm = ["#f7b275c9","#ff966fa8","#ffce869e"];
  town(475,20,50,mid,midSide,"#ffb2867a",warm);

  // A steeple on the far side of town, with a small clock and belfry.
  const sp = W * .49;
  box(sp-11,416,22,94,mid);
  box(sp-13,414,26,4,mid);
  box(sp-7,398,14,17,mid);
  box(sp-4,401,2,9,midSide); box(sp+2,401,2,9,midSide);
  shape([sp-12,399, sp-5,388, sp,354, sp+6,388, sp+12,399],mid);
  line(sp,354,sp,344,mid,1.4);
  disk(sp,429,5.5,light ? "#e9ca9c" : "#ffd091");
  line(sp,429,sp,425,mid,1);
  line(sp,429,sp+3,430,mid,1);
  glow(sx, 490, 409, light ? "#ffc28b8c" : "#ff905677", .25);

  const near = light ? "#454c65" : "#231f38";
  const nearSide = light ? "#6e6880" : "#392a43";
  const iron = light ? "#56566d" : "#32263c";
  const steel = light ? "#a28988" : "#613448";
  const lamps = ["#ffc684","#ffb76ac9","#ff9d5c93","#ffbb77a0"];
  // Water tower with a conical roof, external bands, access ladder and braces.
  ctx.save();
  ctx.translate(W*.89, 356);
  for (const k of [-1,1]) {
    line(k*21,49,k*39,246,iron,4);
    line(k*12,49,k*20,246,iron,2.5);
    for (let j=0;j<5;j++) {
      line(k*(22+j*3),65+j*34,-k*(25+j*3),99+j*34,iron,1.65);
      line(-25-j*3,98+j*34,25+j*3,98+j*34,iron,2);
    }
  }
  box(-28,-30,56,82,iron);
  box(-28,-30,7,82,steel);
  box(-28,-30,1.8,82,ember);
  for (let j=-23;j<51;j+=12) box(-29,j,58,1.8,near);
  for (let j=-28;j<52;j+=5) box(29,j,6,1.2,iron);
  box(34,-28,1.5,83,iron); box(29,-28,1.5,83,iron);
  shape([-35,-28,0,-48,35,-28],iron);
  shape([-35,-28,0,-48,-13,-28],steel);
  line(-35,-28,0,-48,ember,1.1);
  box(-3,-51,6,6,iron);
  line(0,-50,0,-58,iron,1.25);
  box(-34,52,69,4,near);
  box(-34,40,69,1.6,near);
  for(let j=-34;j<36;j+=8.5) box(j,40,1.7,13,near);
  ctx.restore();
  town(528,35,72,near,nearSide,"#ff915c5c",lamps);
  glow(sx, 527, 346, light ? "#ffcf9c62" : "#f5754e3d", .24);
  town(616,52,97,light ? "#303c56" : "#16182b",near,"#ff975851",lamps);
  box(0,560,W,340,wash(560,773,[[0,"#10122500"],[1,light ? "#475775" : "#101225"]]));

  // Different wing positions give the flock a loose, irregular rhythm.
  for (const [x,y,span,tilt] of [[-165,241,10,-.19],[-149,252,6,.3],[-190,222,7,-.32],
    [-211,241,4,.11],[-135,220,5,.18],[-186,267,3,-.13]]) {
    ctx.save();
    ctx.translate(sx+x,y); ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(-span,-span*.33);
    ctx.quadraticCurveTo(-span*.4,-span*.4,0,0);
    ctx.quadraticCurveTo(span*.45,-span*.57,span,-span*.26);
    ctx.quadraticCurveTo(span*.47,-span*.29,0,span*.32);
    ctx.quadraticCurveTo(-span*.42,-span*.22,-span,-span*.33);
    ctx.fillStyle = iron;
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
