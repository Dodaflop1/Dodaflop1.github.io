// Perspective camera in world units, +Y up, +Z towards the viewer.
// The particle plot is also the live texture on the laptop display.
function drawRooftop(ctx, w, h, plot, sky, amount, time, light, px, py, greeting, mobile, lift) {
  const {sin, cos, min, max, PI} = Math;
  const mix = (a,b,t) => a+(b-a)*t;
  const e = amount*amount*(3-2*amount);
  const focusX = mobile ? .5 : .704;
  const artWidth = mobile ? min(w*1.07,h*1.8) : min(w*.61,h*1.44);
  const close = artWidth/4.32;
  const wide = mobile ? min(w*.097,h*.157) : min(w*.056,h*.119);
  const unit = mix(close,wide,e);
  const scale = mix(1,.79,lift);
  const f = max(w*.7,h*.95), distance = f/(unit*scale);
  const angle = e*(.31 + .061*px + .035*sin(.45*time) + lift*.25);
  const pitch = e*(.183 + .04*py + .018*cos(.4*time)+lift*.13);
  const ax=cos(angle),az=sin(angle),by=cos(pitch),bz=sin(pitch);
  const tx = e*1.34, ty = mix(1.59,1.23,e), tz = e*.38;
  const midX=w*focusX, midY=h*(.5+.134*e+.028*lift);
  function P(x,y,z) {
    x-=tx; y-=ty; z-=tz;
    const r = x*ax-z*az, d = x*az+z*ax;
    const k = f/max(.3,distance-d*by-y*bz);
    return [midX+r*k,midY-(y*by-d*bz)*k];
  }
  const ink = light ? "#f4efe6" : "#10100f";
  const metal = light ? ["#56535d","#333139","#b4a79d"] : ["#292832","#1c1b26","#656172"];
  const brick = light ? ["#97513e","#774136","#e79568"] : ["#542e32","#3c2630","#bf674c"];
  const gold = light ? "#ffe1a9" : "#ee9a65";
  const outline = max(.4,unit*.009);
  const path=(points,fill,edge,lineWidth=outline)=>{
    ctx.beginPath();ctx.moveTo(...points[0]);
    for(let i=1;i<points.length;i++) ctx.lineTo(...points[i]);
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
    if(edge){ctx.lineWidth=lineWidth;ctx.strokeStyle=edge;ctx.stroke()}
  };
  const line=(a,b,c,width=.016)=>path([P(...a),P(...b)],null,c,max(.5,unit*width));
  const floor=(x,z,y,width,depth,c)=>path([P(x,y,z),P(x+width,y,z),P(x+width,y,z+depth),P(x,y,z+depth)],c);
  const panel=(x,y,z,width,height,c)=>path([P(x,y,z),P(x+width,y,z),P(x+width,y+height,z),P(x,y+height,z)],c);
  function block(x,y,z,dx,dy,dz,colors,proj=P) {
    const a=x-dx*.5,b=x+dx*.5,c=y+dy,d=z-dz*.5,k=z+dz*.5;
    const p=proj(a,c,k),q=proj(b,c,k);
    const front=[p,q,proj(b,y,k),proj(a,y,k)];
    const top=[p,q,proj(b,c,d),proj(a,c,d)];
    const side=x>tx+distance*az ? a : b;
    // Cull faces that point away from the camera.
    const face=(poly,colour) => {
      const [[u,v],[s,t],[l,m]]=poly;
      const positive=(s-u)*(m-v)-(t-v)*(l-u)>0;
      if(positive) path(poly,colour,colour,.42);
    };
    face(front,colors[0]);
    face(top.reverse(),colors[2]);
    const flank=[proj(side,c,k),proj(side,c,d),proj(side,y,d),proj(side,y,k)];
    face(side===a ? flank.reverse() : flank,colors[1]);
  }
  function ellipse(x,y,z,rx,rz,color) {
    const pts=[];
    for(let i=0;i<28;i++)pts.push(P(x+rx*cos(i*PI/14),y,z+rz*sin(i*PI/14)));
    path(pts,color);
  }
  ctx.save();
  if(amount>0) {
    ctx.globalAlpha=min(1,amount*2.1);
    const sx=1.06+.075*(1-e)+.15*lift;
    ctx.drawImage(sky, w*(1-sx)*.5-w*px*.008, h*(1-sx)*.5+h*(lift*.045+py*.006), w*sx,h*sx);
    ctx.lineJoin="round";
    // The print shop roof, distant parapet and a rooftop aerial with sagging wire.
    const top=light?"#a28f81":"#4f4143";
    block(1,-3.25,0,25,3.25,7.85,[brick[0],brick[1],top]);
    for(let x=-11;x<=12;x+=1.2)line([x,.008,-3.8],[x,.008,3.88],"#261c2938",.018);
    for(let z=-3.6;z<=4;z+=1.2)line([-10,.012,z],[12,.012,z],"#291b2838",.018);
    block(1,.01,-3.55,25,.43,.48,brick);
    block(1,.44,-3.55,25,.1,.57,[brick[1],brick[1],gold]);
    for(let x=-10;x<13;x+=.75){
      line([x,.04,-3.303],[x,.42,-3.303],"#23192980");
      line([x,.554,-3.81],[x,.554,-3.28],brick[1]);
    }
    // Cast shadows follow the plane even while the camera arcs to the side.
    floor(-2.52,.07,.016,4.7,2.82,"#100d2066");
    path([P(-2.3,.02,0),P(2.38,.02,0),P(.87,.02,2.9),P(-3.7,.02,2.9)],"#22192b55");
    block(-4.3,0,-2.2,.92,1.08,.88,brick);
    block(-4.3,1.08,-2.2,1.04,.14,1.02,metal);
    block(-4.3,1.22,-2.21,.24,.44,.28,metal);
    const pole=[-4.28,4.25,-2.2];
    line([-4.3,1.28,-2.2],pole,metal[1],.042);
    for(let i=0;i<3;i++){
      const arm=1.02-i*.18;
      line([-4.28-arm,4.19-i*.28,-2.2],[-4.28+arm,4.19-i*.28,-2.2],metal[1],.036);
    }
    line([-10,.22,-2.8],[-10,4.91,-2.8],metal[1],.1);
    line([-10.64,4.69,-2.8],[-9.36,4.69,-2.8],metal[1],.08);
    let a=P(-4.28,3.04,-2.2),b=P(-10,4.7,-2.8);
    ctx.beginPath();ctx.moveTo(...a);ctx.quadraticCurveTo((a[0]+b[0])/2,max(a[1],b[1])+unit*1.22,...b);
    ctx.strokeStyle=metal[1];ctx.lineWidth=max(1,unit*.022);ctx.stroke();
    for(let i=0;i<4;i++){
      const z=-2.8+i*.78;
      block(5.5,.01,z,.9,.62,.63,metal);
      for(let j=0;j<5;j++)line([5.16,.1+j*.09,z+.322],[5.84,.1+j*.09,z+.322],metal[1],.035);
    }
    // Raised seams, metal flashing and the brick front of the print shop.
    block(1,.01,3.72,24,.22,.43,brick);
    block(1,.23,3.72,24,.083,.51,[metal[0],metal[1],light?"#b9a88b":"#8d6760"]);
    for(let row=0;row<7;row++){
      const y=.016-row*.29;
      line([-10,y,3.938],[12,y,3.938],brick[1],.026);
      for(let i=-9;i<12;i+=.82){
        const x=i+(row%2)*.41;
        line([x,y,3.94],[x,y-.29,3.94],brick[1],.024);
      }
    }
    for(let x=-6;x<=8;x+=3.5){
      block(x,-2,4,1.8,1.45,.16,metal);
      for(let i=0;i<3;i++) panel(x-.81+i*.555,-1.94,4.088,.49,1.26,light?"#89999e":"#e79251");
      block(x,-.6,4,2,.09,.3,brick);
    }

    // Laptop lid, with warm rim light along the chassis.
    block(0,.105,-.085,4.63,2.94,.15,["#1b1c22","#12121b",gold]);
    block(0,.13,.003,4.55,2.84,.05,["#080a0f","#13141c","#4e3a35"]);
    panel(-2.16,.30,.04,4.32,2.58,ink);
    panel(-.03,2.912,.044,.06,.03,"#646378");
    block(0,.13,.035,3.23,.065,.16,metal);
    block(0,.023,1.25,4.67,.128,2.54,metal);
    floor(-2.18,.28,.158,4.36,1.37,metal[1]);
    for(let row=0;row<5;row++){
      for(let i=0;i<14;i++){
        const keyX=-2.10+i*.3;
        if(row===4 && i>3 && i<10)continue;
        floor(keyX,.33+row*.258,.167,row===4&&i===3?2.05:.255,.201,light?"#65606a":"#393844");
        floor(keyX,.33+row*.258,.17,row===4&&i===3?2.05:.255,.034,"#c6c7d044");
      }
    }
    floor(-.73,1.76,.158,1.46,.65,metal[0]);
    floor(-.71,1.78,.159,1.42,.61,metal[2]);
    panel(1.94,.07,2.524,.17,.034,"#8ff4c8");
    line([-2.32,.162,2.52],[2.32,.162,2.52],"#ffe5bb99",.012);
  }
  ctx.globalAlpha=1;
  // Project the chart as a texture using narrow strips, including perspective.
  const texW=plot.width,texH=plot.height;
  const texture=(u,v)=>P(4.32*u-2.16,2.88-2.58*v,.046);
  if(e<.001){
    const a=texture(0,0),b=texture(1,1);
    ctx.drawImage(plot,a[0],a[1],b[0]-a[0],b[1]-a[1]);
  } else {
    const strips=32;
    for(let i=0;i<strips;i++){
      const u=i/strips;
      const a=texture(u,0),b=texture(u+1/strips,0),c=texture(u,1);
      ctx.save();ctx.transform(b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1],a[0],a[1]);
      ctx.drawImage(plot,u*texW,0,texW/strips,texH,0,0,1.035,1);
      ctx.restore();
    }
  }
  ctx.restore();
  if(!amount)return;
  ctx.save();
  ctx.globalAlpha=min(1,amount*1.8);
  ctx.lineJoin="round";
  // A few plant pots on the ledge.
  const pot=(x,z,size)=>{
    ellipse(x-.2,.025,z+.15,.44*size,.28*size,"#1c111a6b");
    block(x,.03,z,.58*size,.55*size,.58*size,["#b95435","#783931","#f1914d"]);
    block(x,.49*size,z,.69*size,.13*size,.67*size,["#d96838","#8f4234","#ffaf69"]);
    for(let i=0;i<11;i++){
      const ox=x+sin(i*.87)*size*.24;
      const y=size*(.91+.52*sin(i*1.77)**2);
      path([P(x,.58*size,z),P(ox-.08*size,y*.84,z),P(ox+cos(i*1.9)*.24*size,y,z),P(ox+.09*size,y*.9,z)],i%2?"#486255":"#879054");
    }
  };
  pot(-3.44,1.64,1.18);
  pot(-2.86,2.04,.78);
  // Fives is assembled from volumes. The feet stay planted while he bobs.
  const birdX=3.78,birdZ=.68;
  const hello=sin(PI*greeting);
  const jump=.72*4*greeting*(1-greeting);
  const bob=.03*sin(2.6*time);
  const turn=-.46+.12*sin(1.3*time)+.24*hello;
  const pivot=(x,y,z)=>P(birdX+x*cos(turn)+z*sin(turn),y+jump,birdZ+z*cos(turn)-x*sin(turn));
  const feather=["#3c79bc","#214c8e","#83c1ee"];
  const wing=["#284b8a","#182e5c","#5193d4"];
  const bill=["#fab347","#e37622","#ffdf78"];
  const white=["#f2eedb","#aec2d6","#ffffea"];
  const eye=["#121629","#0b1021","#222b44"];
  ellipse(birdX-.32,.022,birdZ+.19,.98,.55,"#24162148");
  ellipse(birdX,.024,birdZ,.56-jump*.25,.38-jump*.15,"#20192877");
  for(const x of [-.23,.23]){
    block(x,.03,.085,.135,.43,.14,bill,pivot);
    block(x,.027,.17,.22,.09,.38,bill,pivot);
    for(const dx of [-.07,.07])block(x+dx,.024,.39,.075,.07,.18,bill,pivot);
  }
  block(.02,.49+bob,-.69,.57,.25,.86,wing,pivot);
  block(.02,.63+bob,-1.01,.5,.13,.5,feather,pivot);
  function drawWing(sign){
    const flutter=hello*(1.06+.49*sin(4*PI*greeting));
    const wingP=(x,y,z)=>{
      const u=x-.545*sign,v=y-1.07;
      return pivot(.545*sign+u*cos(flutter)-sign*v*sin(flutter),1.07+bob+v*cos(flutter)+sign*u*sin(flutter),z);
    };
    block(.585*sign,.55,-.095,.2,.54,.96,wing,wingP);
    block(.595*sign,.87,-.05,.20,.2,.84,feather,wingP);
    block(.585*sign,.46,-.30,.18,.18,.72,wing,wingP);
  }
  // His right wing is farther from the camera. Let the chest hide it as he turns.
  drawWing(-1);
  block(0,.36+bob,0,.97,.86,1.05,feather,pivot);
  block(0,.41+bob,.386,.83,.68,.33,white,pivot);
  drawWing(1);
  const tilt=.15*hello+.035*sin(time*1.7);
  const face=(x,y,z)=>pivot(x*cos(tilt)-(y-1.2)*sin(tilt),1.2+bob*1.4+x*sin(tilt)+(y-1.2)*cos(tilt),z);
  block(0,1.10,.23,1.10,.91,.97,feather,face);
  block(-.20,1.99,.04,.21,.11,.37,wing,face);
  block(.02,1.99,.13,.16,.063,.28,feather,face);
  const blink=sin(time*1.82)>.985;
  for(const sign of [-1,1]){
    block(.285*sign,1.43,.728,.22,.29,.045,white,face);
    block(.285*sign-.024,blink?1.53:1.47,.762,.157,blink ? .035 : .22,.03,eye,face);
    if(!blink)block(.285*sign-.044,1.61,.782,.065,.062,.01,white,face);
  }
  block(0,1.29,.856,.35,.154,.335,bill,face);
  block(0,1.21-hello*.052,.82,.272,.085,.265,["#d45f25","#bb541c","#ef8535"],face);
  if(hello>.03){
    ctx.globalAlpha*=hello;
    for(let i=0;i<3;i++){
      const x=birdX-.83+i*.3,z=birdZ;
      line([x,2.46+jump+.22*sin(i*1.7),z],[x+(i-1)*.11,2.72+jump+.22*sin(i*1.7),z],light?"#692d21":"#fff5ce",.05);
    }
  }
  ctx.restore();
}
