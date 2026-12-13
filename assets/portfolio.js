// Page scrolling always stays native. Measure each project independently so
// changing the copy or expanding resources doesn't desynchronise the camera.
(() => {
  const section = document.getElementById("work");
  const cover = document.querySelector(".cover");
  const articles = [...section.querySelectorAll(".chapter")];
  const el = document.getElementById("journey");
  const ctx = el.getContext("2d");
  const stage = el.parentElement;
  const control = document.querySelector(".motion-control");
  const controls = control.parentElement;
  const hello = document.getElementById("wave");
  const caption = document.getElementById("chirp");
  const plot = document.createElement("canvas");
  const city = document.createElement("canvas");
  const chart = plot.getContext("2d");
  const skyline = city.getContext("2d");
  if(!ctx || !chart || !skyline || typeof drawRooftop !== "function" ||
     typeof drawSignals !== "function" || typeof drawSkyline !== "function") {
    section.classList.add("no-art");
    return;
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width:760px)");
  let light, mobile, w, h, artH, pw, ph, dpr;
  let paused=false, ready=false, inside=false, frame=0, last=0, elapsed=0;
  let waveAt=-1, timer, pending=true, backdrop=false;
  let px=0,py=0,x=0,y=0, phase=0, zoom=0,lift=0;
  const clamp = n => Math.max(0, Math.min(1,n));
  const still = () => motion.matches || paused;
  const paint = () => {
    if (zoom>0 && !backdrop) {
      drawSkyline(skyline, city.width, city.height, light);
      backdrop=true;
    }
    chart.clearRect(0,0,pw,ph);
    drawSignals(chart,pw,ph,phase,elapsed,light,x,y);
    ctx.clearRect(0,0,w,artH);
    const wave = waveAt<0 ? 0 : clamp((elapsed-waveAt)/1.14);
    drawRooftop(ctx,w,artH,plot,city,zoom,elapsed,light,x,y,wave,mobile,lift);
    if(wave===1) waveAt=-1;
  };
  function tick(now) {
    frame=0;
    if(!inside || document.hidden || !ready) return;
    // A small frame budget keeps the page responsive while scrolling.
    if(pending || now-last>=32) {
      if(!still()) {
        elapsed+=Math.min(.06,(now-last)/1000);
        x+=(px-x)*.115; y+=(py-y)*.115;
      }
      last=now;
      paint();
      pending=false;
    }
    if(!still()) frame=requestAnimationFrame(tick);
  }
  function schedule() {
    pending=true;
    if(!frame && inside && !document.hidden) frame=requestAnimationFrame(tick);
  }
  function sync() {
    const noMotion=still();
    const scroll=window.scrollY;
    if(scroll<cover.offsetHeight+180) {
      const value = noMotion ? 0 : scroll;
      cover.style.setProperty("--turn", value*.032+"deg");
      cover.style.setProperty("--oy", value*.092+"px");
      cover.style.setProperty("--py", value*.034+"px");
    }
    const bounds = section.getBoundingClientRect();
    inside=bounds.top<=innerHeight && bounds.bottom>60;
    controls.classList.toggle("in-view",inside && bounds.top<innerHeight-96);
    if(!inside) return;

    const offsets=articles.map(article => article.getBoundingClientRect().top-64-(mobile ? artH : 0));
    const t=clamp(-offsets[0]/(offsets[1]-offsets[0]));
    const u=clamp(-offsets[1]/(offsets[2]-offsets[1]));
    // Switch as the next title enters the reading area, even when resources expand.
    function transition(i,progress,start,duration) {
      const mix=mobile ? clamp(1-offsets[i]/Math.min(h-artH,offsets[i]-offsets[i-1])) : progress;
      return noMotion ? Math.round(mix) : clamp((mix-start)/duration);
    }
    phase=transition(1,t,.12,.76);
    zoom=transition(2,u,.19,.72);
    lift=noMotion ? 0 : clamp(-offsets[2]/(h*.84));
    stage.style.setProperty("--shade",.73+.27*zoom);
    schedule();
  }
  // On phones keep pause next to the other header controls.
  function placeControls() {
    const utilities=document.querySelector(".masthead .utilities");
    if(narrow.matches && utilities) utilities.prepend(controls);
    else stage.after(controls);
  }
  document.addEventListener("DOMContentLoaded",placeControls);
  narrow.addEventListener("change",placeControls);
  function setup() {
    const theme=document.documentElement.dataset.theme==="light";
    const width=stage.clientWidth, height=stage.clientHeight;
    const ratio=Math.min(1.75,window.devicePixelRatio||1,1950/width);
    const drawingHeight=el.clientHeight;
    if(!width || !height || !drawingHeight)return;
    // Phone browser controls resize the viewport on scroll. Keep the canvas
    // and cached skyline when the actual drawing area hasn't changed.
    if(ready && light===theme && mobile===narrow.matches && w===width &&
       h===height && artH===drawingHeight && dpr===ratio) return;
    light=theme;mobile=narrow.matches;
    w=width;h=height;artH=drawingHeight;dpr=ratio;
    el.width=Math.round(w*dpr);
    el.height=Math.round(artH*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    // Render the particle system into one texture for both the full view and laptop.
    pw=mobile ? Math.min(w*1.07,artH*1.8) : Math.min(w*.61,h*1.44);
    ph=pw*2.58/4.32;
    const resolution=Math.min(dpr,1080/pw);
    plot.width=Math.ceil(pw*resolution);plot.height=Math.ceil(ph*resolution);
    chart.setTransform(resolution,0,0,resolution,0,0);
    city.width=el.width;city.height=Math.round(artH*dpr);
    backdrop=false;
    ready=true;
    sync();
  }
  function motionChange() {
    waveAt=-1;
    if(still()) {
      x=y=px=py=0;
      cover.style.removeProperty("--ox");
      cover.style.removeProperty("--px");
    }
    control.setAttribute("aria-label", paused ? "Play project animation" : "Pause project animation");
    control.innerHTML=icon(paused?"play":"pause");
    sync();
  }
  control.addEventListener("click",()=>{paused=!paused;motionChange()});
  hello.addEventListener("click",()=>{
    clearTimeout(timer);
    if(!still()) waveAt=elapsed;
    caption.textContent=still()?"Fives says hello!":"Fives flaps hello!";
    timer=setTimeout(()=>{caption.textContent=""},2600);
    schedule();
  });
  window.addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse" || still())return;
    px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1;
    if(scrollY<cover.offsetHeight){
      cover.style.setProperty("--ox",(-px*9)+"px");
      cover.style.setProperty("--px",px*5+"px");
    }
  },{passive:true});
  let scrollFrame;
  function onScroll() {
    if(scrollFrame)return;
    scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;sync()});
  }
  window.addEventListener("scroll",onScroll,{passive:true});
  window.addEventListener("pageshow",sync);
  document.addEventListener("visibilitychange",sync);
  motion.addEventListener("change",motionChange);
  window.addEventListener("themechange",setup);
  window.addEventListener("resize",setup);
  if("ResizeObserver" in window)new ResizeObserver(onScroll).observe(section);
  setup();
})();
