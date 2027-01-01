"use strict";
/* =====================================================================
   MODULE 6 · RENDERING — camera, map, cones, cars, HUD markers
   ===================================================================== */
/* City-block buildings: decorative blocks rotated to the map's street
   grid angle (map.buildingAngle), kept off-road by the same rule LOS uses. */
function buildBuildings(){
  var out=[],ang=(currentMap&&currentMap.buildingAngle)||0;
  var ca=Math.cos(ang),sa=Math.sin(ang),seed=7;
  function rndB(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  var b=currentMap.bounds,diag=Math.hypot(b.maxX-b.minX,b.maxY-b.minY);
  for(var u=-diag/2;u<diag/2;u+=36)for(var v=-diag/2;v<diag/2;v+=36){
    var x=(b.minX+b.maxX)/2+u*ca-v*sa,y=(b.minY+b.maxY)/2+u*sa+v*ca;
    if(x<b.minX-60||x>b.maxX+60||y<b.minY-60||y>b.maxY+60)continue;
    var dRoad=distToRoad(x,y);
    if(dRoad<27||dRoad>98)continue; /* blocks hug streets, none float in water/void */
    out.push({x:x,y:y,w:20+rndB()*12,h:20+rndB()*12,s:rndB(),win:rndB()});
  }
  return out;
}
/* FREE-DRIVE FEEL LAYER (render/audio only; graph movement, AI and
   tuning untouched). Visual heading is a spring chasing the true
   heading: through a junction the body lags, rear swings out (slip
   angle), then counter-steers and settles with slight overshoot.
   Smoke/skids spawn from slip; camera zooms/swings subtly with
   speed/slip. Nothing here writes gameplay state. */
var camZoom=1,camOffX=0,camOffY=0;
/* Seattle zoom intro (Ganesh: "Do a 5 sec zoom. Start with realistic
   top view. Update the map to match the view"). 5s, plays fully, no
   skip: hold the whole-city top view (Elliott Bay SW, diagonal
   downtown, Seattle Center NW, Lake Union NE), dive, settle on the
   car centred facing forward. Sim frozen throughout, HUD hidden,
   reduced-motion starts instantly. Seattle only for now. */
var introZoom=null,wasMenuOn=true;
function beginIntroZoom(){
  var baseScale=Math.max(H/TUNING.cameraViewHeightM,
    W/TUNING.cameraViewWidthM);
  var fit=Math.min(W/SEA.frame.w,H/SEA.frame.h);
  introZoom={t0:performance.now(),dur:5000,
    fromX:SEA.frame.x,fromY:SEA.frame.y,
    fromZoom:Math.max(0.04,fit/baseScale),fromPhi:0};
  cam.x=introZoom.fromX;cam.y=introZoom.fromY;
  camZoom=introZoom.fromZoom;camPhi=0;camOffX=0;camOffY=0;
  document.body.classList.add("intro-zoom");
  /* feel spring is frozen in the dive: seed visual headings or the
     cars render at NaN and vanish until landing */
  if(G){G.player.visHeading=G.player.heading;
    G.police.forEach(function(pol){pol.visHeading=pol.heading;});}
  var si=document.getElementById("swipeIntro");
  introZoom.swipeQueued=!!(si&&si.classList.contains("on"));
  buildSeattleBackdrop(); /* bake now, not mid-dive */
  try{buildDetailLayers();}catch(e){} /* no mid-dive bake jank */
}
function stepIntroZoom(now){
  if(!introZoom||!G)return;
  var p=(now-introZoom.t0)/introZoom.dur;
  if(p>=1){
    cam.x=G.player.x;cam.y=G.player.y;camZoom=1;
    camPhi=G.player.heading-Math.PI/2;
    var swipeQueued=introZoom.swipeQueued;
    introZoom=null;
    document.body.classList.remove("intro-zoom");
    document.body.classList.remove("intro-landing");
    var cap2=document.getElementById("introCaption");
    if(cap2)cap2.style.opacity=0;
    /* swipe help was hidden for the dive: show it fresh on landing */
    if(swipeQueued&&typeof showSwipeIntro==="function")showSwipeIntro();
    return;
  }
  /* short hold (7%), then a constant-rate exponential dive: log-zoom
     moves linearly with time (tiny end easing only), position eases
     so the car stays the target. Total still 5000ms, no skip. */
  var q=Math.max(0,Math.min(1,(p-0.05)/0.95));
  var e=q*q*q*(q*(q*6-15)+10); /* smootherstep */
  /* R2: keep real motion in the last half-second (4.5s frame was
     identical to 5s). Log-zoom mostly linear = constant perceived
     dive rate right up to touchdown; position blends linear in so
     the car is still arriving, not parked, at 4.5s. */
  var ze=0.78*q+0.22*e;
  /* R4 P1-1: target lock. Position reaches the taxi by q~0.78 with
     an ease-out, so from p=0.45 the whole taxi ring stays inside the
     central 50% of frame width (R3 lost it off the right edge at
     p=0.6); a 4% linear tail keeps arrival motion to touchdown. */
  var u=Math.min(1,q/0.78);
  e=0.96*(1-(1-u)*(1-u))+0.04*q;
  var push=p<0.05?1+0.015*(p/0.05):1.015;
  cam.x=introZoom.fromX+(G.player.x-introZoom.fromX)*e;
  cam.y=introZoom.fromY+(G.player.y-introZoom.fromY)*e;
  camZoom=Math.exp(Math.log(introZoom.fromZoom*push)*(1-ze));
  /* HUD fades back in over the last 0.5s instead of popping */
  if(p>=0.92)document.body.classList.add("intro-landing");
  /* SEATTLE caption: in during the hold, gone early in the dive */
  var cap=document.getElementById("introCaption");
  if(cap)cap.style.opacity=p>0.16?Math.max(0,0.95*(1-(p-0.16)/0.16)):0.95;
  /* north-up city view rotates to car-forward spread over the dive */
  var pq=Math.max(0,Math.min(1,(p-0.12)/0.82));
  var pe=pq*pq*(3-2*pq);
  var targetPhi=G.player.heading-Math.PI/2;
  camPhi=introZoom.fromPhi+angDiff(targetPhi,introZoom.fromPhi)*pe;
}
var feel={smoke:[],skids:[],lastT:0,popCd:0,arcX:0,arcY:0,
  combo:0,comboT:0,driftT:0,inDrift:false,surge:0,
  lastJunctions:0,lastQueueAt:0};
/* Reduced-motion fallback: feel calms to near-static (no camera
   swing/zoom pulse, small slip cap, no smoke/arc/combo pop). */
var reduceMotion=!!(window.matchMedia&&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function feelSpring(e,dt,stiff,damp){
  if(e.visHeading===undefined){e.visHeading=e.heading;e.visVel=0;}
  if(dt>0){
    var steps=Math.max(1,Math.ceil(dt/0.016)),h=dt/steps;
    for(var i=0;i<steps;i++){
      e.visVel=(e.visVel||0)+
        (angDiff(e.heading,e.visHeading)*stiff-(e.visVel||0)*damp)*h;
      e.visHeading+=e.visVel*h;
    }
    /* cap visual lag: drift reads, car never goes fully sideways */
    var lag=angDiff(e.heading,e.visHeading);
    var lagCap=reduceMotion?0.16:0.74; /* body visibly angled through the corner */
    if(Math.abs(lag)>lagCap)e.visHeading=e.heading-Math.sign(lag)*lagCap;
  }
  e.slip=angDiff(e.heading,e.visHeading);
  return e.slip;
}
function updateFeel(now){
  var dt=feel.lastT?Math.max(0,Math.min(0.1,(now-feel.lastT)/1000)):0;
  feel.lastT=now;
  if(introZoom)return; /* intro owns the camera */
  if(!G||G.phase!=="playing"){camOffX*=0.9;camOffY*=0.9;
    feel.arcX*=0.85;feel.arcY*=0.85;return;}
  var p=G.player;
  feelSpring(p,dt,44,9.2); /* lag, swing out, counter-steer settle */
  G.police.forEach(function(pol){feelSpring(pol,dt,86,14);});
  /* Power-drift arc (Bezier-flavoured, render only): a queued turn
     eases the body up to 2m toward the inside of the corner on
     approach, then the slip spring swings the rear out and settles.
     True position/speed never move; offset stays inside the kerb. */
  var arcTX=0,arcTY=0;
  if(!reduceMotion){
    var qr=resolveQueue();
    if(qr&&!qr.uturn){
      var qDiff=angDiff(bearing(p.to,qr.to),p.heading);
      var dJ=Math.hypot(NODES[p.to].x-p.x,NODES[p.to].y-p.y);
      if(Math.abs(qDiff)>0.5&&dJ<30){
        var at=1-dJ/30,ae=at*at*(3-2*at);
        var aOff=Math.sign(qDiff)*Math.sin(ae*Math.PI*0.5)*2;
        arcTX=-Math.sin(p.heading)*aOff;
        arcTY=Math.cos(p.heading)*aOff;
      }
    }
  }
  feel.arcX+=(arcTX-feel.arcX)*Math.min(1,dt*6);
  feel.arcY+=(arcTY-feel.arcY)*Math.min(1,dt*6);
  /* Corner surge, visual only: a turn queued early (>=0.5s before
     the junction, the input-buffer window) earns a brief zoom/pitch
     pulse on exit. No speed change: fairness/tuning untouched. */
  if(G.queueDir!==null&&G.queueAt)feel.lastQueueAt=G.queueAt;
  if(G.junctions>feel.lastJunctions){
    if(!reduceMotion&&feel.lastQueueAt&&
       G.time-feel.lastQueueAt>=0.5&&Math.abs(p.slip)>0.1)
      feel.surge=1;
    feel.lastQueueAt=0;
  }
  feel.lastJunctions=G.junctions;
  feel.surge=Math.max(0,feel.surge-dt/0.7);
  /* Drift combo: score flavour only, no verb, no speed, no score
     change. Clean settled drifts chain within 4s. */
  if(Math.abs(p.slip)>0.2&&p.speed>16){feel.inDrift=true;feel.driftT+=dt;}
  else if(feel.inDrift&&Math.abs(p.slip)<0.08){
    if(feel.driftT>0.12)
      feel.combo=feel.comboT>0?Math.min(9,feel.combo+1):1;
    feel.comboT=4;feel.inDrift=false;feel.driftT=0;
  }
  feel.comboT=Math.max(0,feel.comboT-dt);
  if(feel.comboT===0)feel.combo=0;
  /* camera: speed zoom-out OFF (it hid the speed); only a whisper
     of surge pulse. Swing against the drift stays. */
  var zoomT=reduceMotion?1:1-feel.surge*0.03;
  camZoom+=(zoomT-camZoom)*Math.min(1,dt*2.2);
  var swing=reduceMotion?0:-p.slip*7;
  camOffX+=((-Math.sin(p.heading)*swing)-camOffX)*Math.min(1,dt*5);
  camOffY+=((Math.cos(p.heading)*swing)-camOffY)*Math.min(1,dt*5);
  /* tyre smoke + skid marks from the rear axle while drifting */
  var drifting=Math.abs(p.slip)>0.11&&p.speed>13;
  if(drifting&&dt>0){
    var rx=p.x-Math.cos(p.heading)*6.5,ry=p.y-Math.sin(p.heading)*6.5;
    var nx=-Math.sin(p.heading),ny=Math.cos(p.heading);
    [-2.6,2.6].forEach(function(off){
      feel.skids.push({x1:rx+nx*off,y1:ry+ny*off,
        x2:rx+nx*off-Math.cos(p.heading)*p.speed*dt*1.4,
        y2:ry+ny*off-Math.sin(p.heading)*p.speed*dt*1.4,a:0.8});
      if(!reduceMotion&&feel.smoke.length<150)
        feel.smoke.push({x:rx+nx*off,y:ry+ny*off,
          vx:-Math.cos(p.heading)*2.4+(Math.random()-0.5)*2.4,
          vy:-Math.sin(p.heading)*2.4+(Math.random()-0.5)*2.4,
          r:2.6+Math.random()*2.2,a:0.52});
    });
    if(feel.skids.length>340)feel.skids.splice(0,feel.skids.length-340);
  }
  feel.skids.forEach(function(k){k.a-=dt*0.045;});
  feel.skids=feel.skids.filter(function(k){return k.a>0.02;});
  feel.smoke.forEach(function(m){
    m.x+=m.vx*dt;m.y+=m.vy*dt;m.r+=dt*8;m.a-=dt*0.38;
  });
  feel.smoke=feel.smoke.filter(function(m){return m.a>0.02;});
  /* body pitch from acceleration (visual squash only) */
  var accel=dt>0?(p.speed-(p.feelPrevSpeed===undefined?p.speed:p.feelPrevSpeed))/dt:0;
  p.feelPrevSpeed=p.speed;
  p.feelPitch=((p.feelPitch||0)+
    (Math.max(-0.045,Math.min(0.045,accel*0.0022))-(p.feelPitch||0))*
    Math.min(1,dt*7))+feel.surge*0.012;
}
function viewScale(){return Math.max(H/TUNING.cameraViewHeightM,
  W/TUNING.cameraViewWidthM)*camZoom;}
var camAnchorFrac=0.5; /* Ganesh: car middle. 0.62 = A/B test only */
try{if(localStorage.getItem("slipline-cam")==="0.62")camAnchorFrac=0.62;}catch(e){}
function anchorY(){return H*camAnchorFrac;}
/* Car in the middle of the screen, facing forward; the wider zoom
   above keeps two junctions ahead readable and police behind visible
   for almost the whole siren radius. */
function toScreen(x,y){
  var sc=viewScale(),dx=(x-cam.x-camOffX)*sc,dy=-(y-cam.y-camOffY)*sc;
  if(camPhi){
    var c=Math.cos(camPhi),sn=Math.sin(camPhi);
    return [W/2+dx*c-dy*sn,anchorY()+dx*sn+dy*c,sc];
  }
  return [W/2+dx,anchorY()+dy,sc];
}
/* Building shadow clip for dynamic light (headlight pool/beam,
   underglow, taillight): light is CUT where a building blocks it.
   For each nearby footprint, the shadow hull (footprint + corners
   projected away from the light source) is punched out of the clip,
   so no glow reappears on the street behind a building. The caller
   saves/restores around the light draws. Buildings layer then draws
   over the top, giving a hard shadow edge at the facade. */
var shadowBoxCache={key:null,boxes:[]};
function buildingShadowClip(srcX,srcY,radiusM){
  var d=currentMap&&currentMap.details;
  if(!d||!d.buildings||!d.buildings.length)return;
  var key=currentMap.id;
  if(shadowBoxCache.key!==key){
    shadowBoxCache={key:key,boxes:d.buildings.map(function(bd){
      var flat=bd[0],x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
      for(var i=0;i+1<flat.length;i+=2){
        x0=Math.min(x0,flat[i]);x1=Math.max(x1,flat[i]);
        y0=Math.min(y0,flat[i+1]);y1=Math.max(y1,flat[i+1]);
      }
      return {flat:flat,cx:(x0+x1)/2,cy:(y0+y1)/2,
        r:Math.hypot(x1-x0,y1-y0)/2};
    })};
  }
  ctx.beginPath();
  ctx.rect(-60,-60,W+120,H+120);
  var any=false;
  shadowBoxCache.boxes.forEach(function(b){
    if(Math.hypot(b.cx-srcX,b.cy-srcY)>radiusM+b.r)return;
    var pts=[];
    for(var i=0;i+1<b.flat.length;i+=2){
      var vx=b.flat[i],vy=b.flat[i+1];
      pts.push([vx,vy]);
      var dx=vx-srcX,dy=vy-srcY,dl=Math.hypot(dx,dy)||1;
      var ext=Math.max(radiusM*1.9,dl+radiusM);
      pts.push([srcX+dx/dl*ext,srcY+dy/dl*ext]);
    }
    var hull=convexHull(pts);
    if(hull.length<3)return;
    hull.forEach(function(pt,i){
      var sp=toScreen(pt[0],pt[1]);
      if(i===0)ctx.moveTo(sp[0],sp[1]);else ctx.lineTo(sp[0],sp[1]);
    });
    ctx.closePath();any=true;
  });
  if(any)ctx.clip("evenodd");
}
function convexHull(pts){
  var p=pts.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});
  if(p.length<3)return p;
  function cross(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);}
  var lower=[],upper=[],i,t;
  for(i=0;i<p.length;i++){
    while(lower.length>=2&&cross(lower[lower.length-2],lower[lower.length-1],p[i])<=0)lower.pop();
    lower.push(p[i]);
  }
  for(i=p.length-1;i>=0;i--){
    while(upper.length>=2&&cross(upper[upper.length-2],upper[upper.length-1],p[i])<=0)upper.pop();
    upper.push(p[i]);
  }
  lower.pop();upper.pop();
  return lower.concat(upper);
}
function drawCar(x,y,heading,sc,style,isPolice,interceptor,chasing,mode,opts){
  /* visual lane offset: left-hand traffic cities drive on the left */
  var laneSide=(currentTheme&&currentTheme.driveSide==="left")?-1:1;
  x+=Math.sin(heading)*1.7*laneSide;y-=Math.cos(heading)*1.7*laneSide;
  var s=toScreen(x,y),px=s[0],py=s[1];
  var slip=(opts&&opts.slip)||0;
  if(slip){ /* rear swing: body slides sideways against the drift */
    var rr=camPhi-heading,swing=-slip*8.5*sc;
    px+=-Math.sin(rr)*swing;py+=Math.cos(rr)*swing;
  }
  var modelDims={autoRickshaw:[0.86,0.9],autoChennai:[0.86,0.9],
    torontoCab:[1.02,1],blackCab:[0.94,1.12],taxiSuv:[1.08,1.14],
    vegasCab:[1.06,1.02],sydneyTaxi:[1.02,1],kaaliMumbai:[0.92,0.96],
    tokyoTaxi:[0.98,1.08],parisTaxi:[1,0.98],whiteCab:[1,1],
    cabSedan:[1.02,1],supercar:[1.28,1.24],policeSupercar:[1.28,1.24]}[style.model]||[1,1];
  var isAuto=!isPolice&&(style.model==="autoRickshaw"||style.model==="autoChennai");
  var isSuper=style.model==="supercar"||style.model==="policeSupercar";
  var L=21*sc*((isPolice&&!isSuper)?1:modelDims[0]),Wd=10.6*sc*((isPolice&&!isSuper)?1:modelDims[1]);
  if(mode!=="body"&&sc>0.55){ /* LIGHT PASS only: under buildings,
     shadow-cut. Skipped at satellite scale (glow blobs, not cars).
     The body pass (after buildings) must never redraw glow over roofs. */
  ctx.save();buildingShadowClip(x,y,44);
  /* wet reflection: faint elongated body-colour smear on the street */
  if(mode!=="body"){
    ctx.save();ctx.translate(px,py);ctx.rotate(camPhi-heading);
    var refl=ctx.createRadialGradient(0,0,2,0,0,19.5*sc*0.95);
    refl.addColorStop(0,"rgba(190,215,250,.13)");
    refl.addColorStop(1,"rgba(190,215,250,0)");
    ctx.fillStyle=refl;ctx.scale(1.35,0.5);
    ctx.beginPath();ctx.arc(0,0,19.5*sc*0.95,0,7);ctx.fill();
    ctx.restore();
  }
  /* headlight pool on the asphalt ahead of the car */
  ctx.save();ctx.translate(px,py);ctx.rotate(camPhi-heading);
  var pool=ctx.createRadialGradient(L*0.95,0,2,L*0.95,0,L*1.05);
  pool.addColorStop(0,isPolice?"rgba(215,232,255,.16)":"rgba(255,232,170,.19)");
  pool.addColorStop(1,"rgba(255,232,170,0)");
  ctx.fillStyle=pool;
  ctx.save();ctx.scale(1,0.52);
  ctx.beginPath();ctx.arc(L*0.95,0,L*1.05,0,7);ctx.fill();ctx.restore();
  ctx.restore();
  /* headlight beam */
  ctx.save();ctx.translate(px,py);ctx.rotate(camPhi-heading);
  var beam=ctx.createLinearGradient(L/2,0,L/2+42*sc*0.62,0);
  beam.addColorStop(0,isPolice?"rgba(220,235,255,.17)":"rgba(255,238,180,.21)");
  beam.addColorStop(1,"rgba(255,240,190,0)");
  ctx.fillStyle=beam;
  ctx.beginPath();
  ctx.moveTo(L/2,-Wd*0.34);ctx.lineTo(L/2+42*sc*0.62,-Wd*1.0);
  ctx.lineTo(L/2+42*sc*0.62,Wd*1.0);ctx.lineTo(L/2,Wd*0.34);
  ctx.closePath();ctx.fill();
  ctx.restore();
  /* taillight glow */
  ctx.save();ctx.translate(px,py);ctx.rotate(camPhi-heading);
  var tail=ctx.createRadialGradient(-L/2,0,0,-L/2,0,11*sc*0.62);
  tail.addColorStop(0,"rgba(255,64,64,.3)");tail.addColorStop(1,"rgba(255,64,64,0)");
  ctx.fillStyle=tail;
  ctx.beginPath();ctx.arc(-L/2,0,11*sc*0.62,0,7);ctx.fill();
  ctx.restore();
  ctx.save();ctx.translate(px,py);ctx.rotate(camPhi-heading);
  /* underglow: gold for you, red/blue wash for police — reads at a glance */
  var ug=ctx.createRadialGradient(0,0,2,0,0,L*0.78);
  if(isPolice){
    var ugPh=Math.floor(performance.now()/(chasing?130:220))%2===0;
    ug.addColorStop(0,ugPh?"rgba(239,68,68,.27)":"rgba(59,130,246,.27)");
  }else{
    ug.addColorStop(0,"rgba(255,185,40,.24)");
  }
  ug.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=ug;
  ctx.save();ctx.scale(1,0.62);
  ctx.beginPath();ctx.arc(0,0,L*0.78,0,7);ctx.fill();ctx.restore();
  ctx.restore();
  ctx.restore(); /* shadow clip */
  }
  if(mode==="lights")return;
  /* contact shadow: soft ellipse, world-consistent SE offset */
  {
    var shS=toScreen(x+1.6,y-2.4);
    ctx.save();ctx.translate(shS[0],shS[1]);ctx.rotate(camPhi-heading);
    var shG=ctx.createRadialGradient(0,0,2,0,0,L*0.62);
    shG.addColorStop(0,"rgba(0,0,0,.5)");shG.addColorStop(1,"rgba(0,0,0,0)");
    ctx.fillStyle=shG;ctx.scale(1,0.55);
    ctx.beginPath();ctx.arc(0,0,L*0.62,0,7);ctx.fill();
    ctx.restore();
  }
  if(!isPolice){ctx.save();ctx.strokeStyle="rgba(255,201,60,.95)";
    ctx.lineWidth=2.4;ctx.beginPath();
    ctx.arc(px,py,12.5*sc,0,7);ctx.stroke();ctx.restore();}
  ctx.save();ctx.translate(px,py);ctx.rotate(camPhi-heading);
  /* body roll + pitch squash (feel only) */
  ctx.scale(1+((opts&&opts.pitch)||0),1-Math.min(0.09,Math.abs(slip)*0.14));
  var body=(interceptor&&style.interceptor&&style.interceptor.body)||style.body;
  var stripe=(interceptor&&style.interceptor&&style.interceptor.stripe)||style.stripe;
  var accent=(interceptor&&style.interceptor&&style.interceptor.accentStripe)||
    style.accentStripe||stripe;
  /* body: tapered nose so direction reads instantly, glossy top light */
  function bodyPath(){
    ctx.beginPath();
    if(isAuto){
      ctx.moveTo(L/2,0);ctx.quadraticCurveTo(L*0.28,-Wd*0.34,-L*0.08,-Wd/2);
      ctx.lineTo(-L/2,-Wd*0.42);ctx.quadraticCurveTo(-L*0.56,0,-L/2,Wd*0.42);
      ctx.lineTo(-L*0.08,Wd/2);ctx.quadraticCurveTo(L*0.28,Wd*0.34,L/2,0);
      ctx.closePath();return;
    }
    if(!isPolice&&(style.model==="tokyoTaxi"||style.model==="taxiSuv")){
      roundRect(-L/2,-Wd/2,L,Wd,Wd*0.18);return;
    }
    if(isSuper){
      ctx.moveTo(L/2,0);ctx.quadraticCurveTo(L*0.32,-Wd*0.34,L*0.05,-Wd*0.42);
      ctx.lineTo(-L*0.34,-Wd/2);ctx.quadraticCurveTo(-L/2,-Wd*0.46,-L/2,-Wd*0.28);
      ctx.lineTo(-L/2,Wd*0.28);ctx.quadraticCurveTo(-L/2,Wd*0.46,-L*0.34,Wd/2);
      ctx.lineTo(L*0.05,Wd*0.42);ctx.quadraticCurveTo(L*0.32,Wd*0.34,L/2,0);
      ctx.closePath();return;
    }
    if(!isPolice&&style.model==="blackCab"){
      roundRect(-L/2,-Wd/2,L,Wd,Wd*0.34);return;
    }
    ctx.moveTo(-L/2+Wd*0.3,-Wd/2);
    ctx.lineTo(L*0.18,-Wd/2);
    ctx.quadraticCurveTo(L/2,-Wd*0.46,L/2,-Wd*0.16);
    ctx.lineTo(L/2,Wd*0.16);
    ctx.quadraticCurveTo(L/2,Wd*0.46,L*0.18,Wd/2);
    ctx.lineTo(-L/2+Wd*0.3,Wd/2);
    ctx.quadraticCurveTo(-L/2,Wd/2,-L/2,Wd*0.22);
    ctx.lineTo(-L/2,-Wd*0.22);
    ctx.quadraticCurveTo(-L/2,-Wd/2,-L/2+Wd*0.3,-Wd/2);
    ctx.closePath();
  }
  var bodyGrad=ctx.createLinearGradient(0,-Wd/2,0,Wd/2);
  bodyGrad.addColorStop(0,"rgba(255,255,255,.34)");
  bodyGrad.addColorStop(0.32,"rgba(255,255,255,.05)");
  bodyGrad.addColorStop(0.72,"rgba(0,0,0,.08)");
  bodyGrad.addColorStop(1,"rgba(0,0,0,.34)");
  ctx.fillStyle=body;bodyPath();ctx.fill();
  ctx.fillStyle=bodyGrad;bodyPath();ctx.fill();
  ctx.strokeStyle=isPolice?"rgba(10,16,26,.65)":"rgba(60,38,0,.55)";
  ctx.lineWidth=1.2;bodyPath();ctx.stroke();
  if(!isPolice&&["blackCab","parisTaxi","tokyoTaxi"].indexOf(style.model)>=0){
    ctx.strokeStyle="rgba(220,232,248,.75)";ctx.lineWidth=1.6;
    bodyPath();ctx.stroke();
  }
  /* clear coat: diagonal specular band clipped to the body */
  ctx.save();bodyPath();ctx.clip();
  var coat=ctx.createLinearGradient(-L/2,-Wd/2,L/2,Wd/2);
  coat.addColorStop(0,"rgba(255,255,255,0)");
  coat.addColorStop(0.42,"rgba(255,255,255,.16)");
  coat.addColorStop(0.58,"rgba(255,255,255,.03)");
  coat.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle=coat;ctx.fillRect(-L/2,-Wd/2,L,Wd);
  ctx.restore();
  /* bright rim on the lit side */
  ctx.strokeStyle="rgba(255,255,255,.4)";ctx.lineWidth=1;
  ctx.beginPath();
  ctx.moveTo(-L/2+Wd*0.3,-Wd/2+0.8);ctx.lineTo(L*0.18,-Wd/2+0.8);
  ctx.quadraticCurveTo(L/2-1,-Wd*0.44,L/2-0.8,-Wd*0.16);
  ctx.stroke();
  /* side stripes (livery), clipped to the tapered body */
  ctx.save();bodyPath();ctx.clip();
  if(stripe){
    ctx.fillStyle=stripe;
    ctx.fillRect(-L*0.46,-Wd/2+1.2,L*0.92,Math.max(2,Wd*(isPolice?0.17:0.08)));
    ctx.fillRect(-L*0.46,Wd/2-1.2-Math.max(2,Wd*(isPolice?0.17:0.08)),L*0.92,Math.max(2,Wd*(isPolice?0.17:0.08)));
    if(accent&&accent!==stripe){
      ctx.fillStyle=accent;
      ctx.fillRect(-L*0.46,-Wd/2+1.2+Math.max(2,Wd*0.17),L*0.92,1.6);
      ctx.fillRect(-L*0.46,Wd/2-2.8-Math.max(2,Wd*0.17),L*0.92,1.6);
    }
  }
  if(style.pattern){ /* Battenburg / check livery band */
    var sq=Wd*0.16;
    for(var ci2=0;ci2<14;ci2++)for(var cj=0;cj<2;cj++){
      ctx.fillStyle=(ci2+cj)%2?stripe:accent;
      ctx.fillRect(-L*0.46+ci2*sq*1.35,
        cj?Wd/2-1.2-sq:-Wd/2+1.2,sq*1.35,sq);
    }
  }
  ctx.restore();
  /* cabin by shape: sedan / hatch / suv (same footprint) */
  var cab={sedan:[-0.20,0.44,0.74],hatch:[-0.34,0.52,0.78],suv:[-0.38,0.62,0.84],auto:[-0.38,0.58,0.72],wagon:[-0.40,0.66,0.86],cab:[-0.36,0.62,0.88],supercar:[-0.22,0.42,0.58]}[style.shape]||
    [-0.20,0.44,0.74];
  var cabX=L*cab[0],cabL=L*cab[1],cabW=Wd*cab[2];
  var glass=ctx.createLinearGradient(cabX,-cabW/2,cabX+cabL,cabW/2);
  glass.addColorStop(0,"#33465f");glass.addColorStop(0.45,style.cabin);
  glass.addColorStop(1,"#0d1624");
  ctx.fillStyle=glass;
  roundRect(cabX,-cabW/2,cabL,cabW,Wd*0.2);ctx.fill();
  ctx.strokeStyle="rgba(190,220,255,.28)";ctx.lineWidth=0.9;
  roundRect(cabX,-cabW/2,cabL,cabW,Wd*0.2);ctx.stroke();
  /* roof panel */
  ctx.fillStyle=style.roof||style.body;
  roundRect(cabX+cabL*0.16,-cabW*0.36,cabL*0.62,cabW*0.72,Wd*0.14);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.16)";
  roundRect(cabX+cabL*0.16,-cabW*0.36,cabL*0.62,cabW*0.3,Wd*0.12);ctx.fill();
  /* windshield + rear glass sheen */
  ctx.fillStyle="rgba(200,232,255,.62)";
  ctx.fillRect(cabX+cabL*0.82,-cabW*0.4,2.4,cabW*0.8);
  ctx.fillStyle="rgba(170,205,240,.34)";
  ctx.fillRect(cabX+cabL*0.03,-cabW*0.38,2,cabW*0.76);
  /* mirrors */
  ctx.fillStyle=body;
  ctx.fillRect(cabX+cabL*0.86,-cabW/2-2.2,3.4,2.4);
  ctx.fillRect(cabX+cabL*0.86,cabW/2-0.2,3.4,2.4);
  /* wheels */
  (isAuto?
    [[-L*0.36,-Wd/2],[-L*0.36,Wd/2-3.4],[L*0.34,-1.7]]:
    [[-L*0.34,-Wd/2],[L*0.3,-Wd/2],[-L*0.34,Wd/2-3.4],[L*0.3,Wd/2-3.4]]).forEach(function(w){
    ctx.fillStyle="rgba(6,9,14,.95)";
    roundRect(w[0],w[1],L*0.18,3.4,1.5);ctx.fill();
    ctx.fillStyle="rgba(200,214,232,.5)";
    ctx.fillRect(w[0]+L*0.06,w[1]+1.1,L*0.06,1.2);
  });
  /* roof label, readable at phone size */
  var label=isPolice?style.roofLabel:style.label;
  if(label==="TAXI"){
    /* Upright stacked letters: readable with the car facing forward,
       never sideways. Each glyph counter-rotates to screen-up. */
    ctx.fillStyle="#f7c948";
    ctx.font="900 "+Math.max(7,Wd*0.36)+"px system-ui";
    ctx.textAlign="center";ctx.textBaseline="middle";
    for(var li=0;li<4;li++){
      ctx.save();
      ctx.translate(cabX+cabL*(0.2+li*0.2),0);
      ctx.rotate(-(camPhi-heading));
      ctx.fillText(label[li],0,0.5);
      ctx.restore();
    }
  }else if(label){
    /* counter-rotated to screen-up like TAXI: a sideways or
       reversed roof word forces the player to infer heading */
    ctx.save();ctx.translate(cabX+cabL*0.47,0);
    ctx.rotate(-(camPhi-heading));
    ctx.fillStyle=isPolice?"#16202f":"#f7c948";
    var lfs=Math.max(6.5,Wd*0.34);ctx.font="900 "+lfs+"px system-ui";
    var ltw=ctx.measureText(label).width;
    if(ltw>L*0.62){lfs*=L*0.62/ltw;ctx.font="900 "+lfs+"px system-ui";}
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(label,0,0.5);
    ctx.restore();
  }
  /* light bar */
  if(isPolice&&style.lightBar){
    var ph=Math.floor(performance.now()/
      (chasing==="chase"||chasing===true?95:chasing==="follow"?130:170))%2===0;
    var barX=cabX+cabL*0.72;
    [[style.lightBar[0],-1,ph],[style.lightBar[1],1,!ph]].forEach(function(seg){
      ctx.globalAlpha=seg[2]?1:0.35;
      ctx.fillStyle=seg[0];
      roundRect(barX,seg[1]<0?-cabW*0.42:1.5,4.6,cabW*0.42-1.5,2);ctx.fill();
      if(seg[2]){
        var glow=ctx.createRadialGradient(barX+2,seg[1]*cabW*0.2,0,
          barX+2,seg[1]*cabW*0.2,Wd*1.15);
        glow.addColorStop(0,seg[0]+"55");glow.addColorStop(1,seg[0]+"00");
        ctx.fillStyle=glow;
        ctx.beginPath();ctx.arc(barX+2,seg[1]*cabW*0.2,Wd*1.15,0,7);ctx.fill();
      }
      ctx.globalAlpha=1;
    });
    if(interceptor){ /* second bar: interceptor reads instantly */
      ctx.fillStyle=accent;
      roundRect(cabX+2,-cabW*0.42,3.6,cabW*0.84,1.8);ctx.fill();
    }
  }

  if(isPolice&&isSuper){
    ctx.fillStyle="#047857";
    ctx.beginPath();ctx.moveTo(-L/2,-Wd*0.3);ctx.quadraticCurveTo(0,-Wd*0.52,L*0.34,-Wd*0.2);
    ctx.lineTo(L*0.34,-Wd*0.02);ctx.quadraticCurveTo(0,-Wd*0.3,-L/2,-Wd*0.05);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(-L/2,Wd*0.3);ctx.quadraticCurveTo(0,Wd*0.52,L*0.34,Wd*0.2);
    ctx.lineTo(L*0.34,Wd*0.02);ctx.quadraticCurveTo(0,Wd*0.3,-L/2,Wd*0.05);ctx.closePath();ctx.fill();
    ctx.fillStyle="#111827";
    for(var v2=0;v2<3;v2++)ctx.fillRect(-L*0.44+v2*L*0.07,-Wd*0.26,2.4,Wd*0.52);
  }
  /* ---- unique player model details, readable at gameplay size ---- */
  if(!isPolice&&style.model){
    var signCol=style.sign||"#f7c948";
    function roofSign(x,w,h,col,txt){
      if(txt){var cx=x+w/2;h=w*2.6;w=Math.max(7,h*0.34);x=cx-w/2;}
      ctx.fillStyle="rgba(0,0,0,.35)";roundRect(x+1,-h/2+1,w,h,2);ctx.fill();
      ctx.fillStyle=col;roundRect(x,-h/2,w,h,2);ctx.fill();
      if(txt){ctx.save();ctx.translate(x+w/2,0);ctx.rotate(-(camPhi-heading));
        ctx.fillStyle="#111827";
        var fs=Math.max(5,h*0.55);ctx.font="900 "+fs+"px system-ui";
        var tw=ctx.measureText(txt).width;
        if(tw>h*0.92){fs*=h*0.92/tw;ctx.font="900 "+fs+"px system-ui";}
        ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(txt,0,0.5);ctx.restore();}
    }
    function checker(x0,x1,y,h){
      var n=8,cw=(x1-x0)/n;
      for(var i=0;i<n;i++){ctx.fillStyle=i%2?"#111827":"#f8fafc";
        ctx.fillRect(x0+i*cw,y,cw,h);}
    }
    function plate(col){ctx.fillStyle=col||"#f8fafc";
      ctx.fillRect(L/2-3,-Wd*0.2,3,Wd*0.4);
      ctx.fillRect(-L/2,-Wd*0.2,3,Wd*0.4);}
    if(style.model==="cabSedan"||style.model==="taxiSuv"||style.model==="vegasCab"){
      if(style.model!=="cabSedan"){
        checker(-L*0.42,L*0.42,-Wd/2+1.2,Wd*0.13);
        checker(-L*0.42,L*0.42,Wd/2-1.2-Wd*0.13,Wd*0.13);
      }
      roofSign(cabX+cabL*0.38,cabL*0.24,Wd*0.34,"#f8fafc","TAXI");
      if(style.model!=="cabSedan"){
        ctx.fillStyle="#111827";roundRect(cabX+cabL*0.05,-Wd*0.22,cabL*0.22,Wd*0.44,2);ctx.fill();
        ctx.fillStyle="#f8fafc";ctx.fillRect(cabX+cabL*0.09,-Wd*0.16,cabL*0.14,Wd*0.32);
      }
      if(style.model==="taxiSuv"){
        ctx.fillStyle="#111827";ctx.beginPath();ctx.arc(L*0.36,0,Wd*0.16,0,7);ctx.fill();
        ctx.fillStyle="#f7c948";ctx.beginPath();ctx.arc(L*0.36,0,Wd*0.09,0,7);ctx.fill();
      }
      plate(style.plate);
    }else if(style.model==="torontoCab"){
      ctx.fillStyle="#16a34a"; /* green roof panel, orange body dominates */
      ctx.fillRect(cabX+cabL*0.14,-cabW*0.38,cabL*0.66,cabW*0.76);
      ctx.fillStyle="#14532d";
      ctx.fillRect(L*0.42,-Wd*0.3,L*0.06,Wd*0.6);
      roofSign(cabX+cabL*0.36,cabL*0.28,Wd*0.36,"#f8fafc","TAXI");
      plate(style.plate);
    }else if(style.model==="kaaliMumbai"){
      ctx.fillStyle="#141414";
      ctx.fillRect(-L*0.48,-Wd/2+1,L*0.96,Wd*0.2);
      ctx.fillRect(-L*0.48,Wd/2-1-Wd*0.2,L*0.96,Wd*0.2);
      ctx.fillStyle="#f7c948";
      ctx.fillRect(L*0.3,-Wd*0.34,L*0.18,Wd*0.68);
      ctx.fillRect(-L*0.48,-Wd*0.34,L*0.14,Wd*0.68);
      roofSign(cabX+cabL*0.38,cabL*0.26,Wd*0.32,"#f7c948","TAXI");
      plate("#facc15");
    }else if(isAuto){
      var chennai=style.model==="autoChennai";
      ctx.fillStyle=chennai?"#141414":"#facc15";
      roundRect(-L*0.46,-Wd*0.44,L*0.54,Wd*0.88,Wd*0.24);ctx.fill();
      ctx.fillStyle=chennai?"#f7c948":"#14532d";
      roundRect(-L*0.38,-Wd*0.2,L*0.3,Wd*0.4,3);ctx.fill();
      ctx.strokeStyle="#111827";ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(L*0.16,-Wd*0.3);ctx.lineTo(L*0.3,0);
      ctx.lineTo(L*0.16,Wd*0.3);ctx.stroke();
      ctx.fillStyle=chennai?"#f7c948":"#16a34a";
      ctx.beginPath();ctx.arc(L*0.36,0,Wd*0.22,0,7);ctx.fill();
      ctx.fillStyle="#0b1220";
      ctx.fillRect(-L*0.02,-Wd*0.5,L*0.3,Wd*0.16);
      ctx.fillRect(-L*0.02,Wd*0.34,L*0.3,Wd*0.16);
      ctx.fillStyle="#f2c49b";ctx.beginPath();
      ctx.arc(L*0.07,0,Wd*0.16,0,7);ctx.fill();
      plate("#facc15");
    }else if(style.model==="whiteCab"){
      roofSign(cabX+cabL*0.34,cabL*0.34,Wd*0.38,"#facc15","TAXI");
      plate("#facc15");
    }else if(style.model==="blackCab"){
      roofSign(cabX+cabL*0.66,cabL*0.22,Wd*0.34,"#ffb020","TAXI");
      ctx.fillStyle="rgba(248,250,252,.9)";
      [-1,1].forEach(function(d){ctx.beginPath();
        ctx.arc(L/2-3,d*Wd*0.32,2.6,0,7);ctx.fill();});
      ctx.fillStyle="#f8fafc";ctx.fillRect(-L/2,-Wd*0.2,3,Wd*0.4);
    }else if(style.model==="tokyoTaxi"){
      roofSign(cabX+cabL*0.36,cabL*0.3,Wd*0.44,"#fef3c7","");
      ctx.fillStyle="#dc2626";
      ctx.fillRect(cabX+cabL*0.8,-Wd*0.12,3,Wd*0.24);
      plate("#16a34a");
    }else if(style.model==="parisTaxi"){
      roofSign(cabX+cabL*0.3,cabL*0.42,Wd*0.44,"#f8fafc","TAXI");
      ctx.fillStyle="#22c55e";
      ctx.beginPath();ctx.arc(cabX+cabL*0.51,0,Wd*0.13,0,7);ctx.fill();
      ["#f8fafc","#f97316","#2563eb"].forEach(function(c,i){
        ctx.fillStyle=c;ctx.beginPath();
        ctx.arc(cabX+cabL*0.3-3,(i-1)*Wd*0.22,1.8,0,7);ctx.fill();});
      ctx.fillStyle="#111827";ctx.fillRect(L*0.34,-Wd/2,5,3);
    }else if(style.model==="sydneyTaxi"){
      roofSign(cabX+cabL*0.36,cabL*0.3,Wd*0.36,"#f8fafc","TAXI");
      plate("#2563eb");
    }else if(style.model==="supercar"){
      ctx.fillStyle="#111827";
      ctx.fillRect(cabX+cabL*0.1,-Wd*0.44,cabL*0.7,2);
      ctx.fillRect(cabX+cabL*0.1,Wd*0.44-2,cabL*0.7,2);
      for(var v=0;v<3;v++)ctx.fillRect(-L*0.44+v*L*0.07,-Wd*0.26,2.4,Wd*0.52);
      ctx.fillStyle="#111827"; /* rear wing */
      ctx.fillRect(-L*0.52,-Wd*0.52,L*0.09,Wd*1.04);
      plate(style.plate);
    }
  }
  /* head / tail lights */
  ctx.fillStyle="#fff6d8";
  roundRect(L/2-3,-Wd*0.4,3,Wd*0.22,1.2);ctx.fill();
  roundRect(L/2-3,Wd*0.18,3,Wd*0.22,1.2);ctx.fill();
  var braking=opts&&opts.brake;
  ctx.fillStyle=braking?"#ff2222":"#ff4d4d";
  roundRect(-L/2,-Wd*0.4,2.6,Wd*0.22,1.2);ctx.fill();
  roundRect(-L/2,Wd*0.18,2.6,Wd*0.22,1.2);ctx.fill();
  if(braking){
    var bf=ctx.createRadialGradient(-L/2,0,0,-L/2,0,Wd*0.9);
    bf.addColorStop(0,"rgba(255,40,40,.45)");bf.addColorStop(1,"rgba(255,40,40,0)");
    ctx.fillStyle=bf;
    ctx.beginPath();ctx.arc(-L/2,0,Wd*0.9,0,7);ctx.fill();
  }
  if(opts&&opts.indicator&&Math.floor(performance.now()/380)%2===0){
    ctx.fillStyle="#ffb020";
    ctx.beginPath();
    ctx.arc(L/2-2.5,(opts.indicator==="left"?-1:1)*Wd*0.42,2.6,0,7);
    ctx.fill();
  }
  ctx.restore();
}
function roundRect(x,y,w,h,r){
  r=Math.max(0,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));
  ctx.beginPath();
  ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
/* Off-screen markers: clamped inside the HUD/queue safe area, de-overlapped by
   priority (EXIT > CHASE > SEARCH > BLOCK > patrol), labels kept on screen. */
function drawEdgeMarkers(markers){
  var top=Math.max(132,((G&&G.hudH)||74)+58),bottom=H-118,left=66,right=W-66;
  if(bottom<top+44)bottom=top+44;
  if(right<left+44)right=left+44;
  markers.sort(function(a,b){return a.pri-b.pri||(a.dist||0)-(b.dist||0);});
  var placed=[],labelled=0;
  markers.forEach(function(m){
    var s=toScreen(m.x,m.y),px=s[0],py=s[1];
    if(px>36&&px<W-36&&py>top-22&&py<H-64)return; /* on screen already */
    /* Label budget (R6 P1), total on screen: EXIT + 2 edge threats
       + 1 cop badge + BREAK SIGHT. FAST/HIDES pills, garage text and
       POI labels are suppressed while seen/searching (below), so the
       still cannot stack six labels again. */
    if(labelled>=3&&m.pri>0)return;
    if(m.pri===0&&labelled>0&&markers.some(function(q){return q.pri===0&&q!==m&&(q.dist||0)<(m.dist||0);})){
      m.noLabel=true; /* second exit: arrow only, nearest exit labelled */
    }else labelled++;
    var cx=Math.max(left,Math.min(right,px)),cy=Math.max(top,Math.min(bottom,py));
    var onSide=(cx<=left+1||cx>=right-1);
    var cands=[[cx,cy]];
    for(var ring=1;ring<=9;ring++){
      var step=ring*36,vs=ring*28;
      if(onSide)cands.push([cx,cy+vs],[cx,cy-vs],[cx+step,cy],[cx-step,cy],
        [cx+step,cy+vs],[cx-step,cy+vs],[cx+step,cy-vs],[cx-step,cy-vs]);
      else cands.push([cx+step,cy],[cx-step,cy],[cx,cy+vs],[cx,cy-vs],
        [cx+step,cy+vs],[cx-step,cy+vs],[cx+step,cy-vs],[cx-step,cy-vs]);
    }
    var chosen=null;
    for(var ci=0;ci<cands.length&&!chosen;ci++){
      var tx=Math.max(left,Math.min(right,cands[ci][0]));
      var ty=Math.max(top,Math.min(bottom,cands[ci][1]));
      var clash=false;
      for(var pi=0;pi<placed.length;pi++){
        if(Math.abs(placed[pi][0]-tx)<112&&Math.abs(placed[pi][1]-ty)<62){clash=true;break;}
      }
      if(!clash)chosen=[tx,ty];
    }
    if(!chosen)chosen=[cx,cy];
    placed.push(chosen);
    cx=chosen[0];cy=chosen[1];
    ctx.save();ctx.globalAlpha=(m.alpha===undefined?1:m.alpha);
    var ang=Math.atan2(py-cy,px-cx);
    var size=m.size||14;
    ctx.save();ctx.translate(cx,cy);
    ctx.save();ctx.rotate(ang);
    ctx.beginPath();
    if(m.shape==="diamond"){
      ctx.moveTo(size,0);ctx.lineTo(0,-size*0.72);
      ctx.lineTo(-size,0);ctx.lineTo(0,size*0.72);ctx.closePath();
    }else if(m.shape==="tick"){
      /* directional chevron tick for flank/interceptor arrivals */
      ctx.moveTo(size,0);ctx.lineTo(-size*0.7,-size*0.85);
      ctx.lineTo(-size*0.25,0);ctx.lineTo(-size*0.7,size*0.85);
      ctx.closePath();
    }else{
      ctx.moveTo(size,0);ctx.lineTo(-size*0.55,-size*0.62);
      ctx.lineTo(-size*0.22,0);ctx.lineTo(-size*0.55,size*0.62);ctx.closePath();
    }
    if(m.hollow){
      ctx.fillStyle="rgba(10,16,27,.72)";ctx.fill();
      ctx.strokeStyle=m.color;ctx.lineWidth=2.4;ctx.stroke();
    }else{
      ctx.fillStyle=m.color;ctx.fill();
      ctx.strokeStyle="rgba(0,0,0,.55)";ctx.lineWidth=1.6;ctx.stroke();
    }
    ctx.restore();
    if(m.badge){
      ctx.fillStyle="#fff";ctx.font="900 12px system-ui";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText(m.badge,0,-size-7);
    }
    ctx.restore();
    if(m.noLabel){ctx.restore();return;}
    /* label pill, clamped so the whole label stays on screen */
    var txt=m.iconOnly?Math.round(m.dist)+"m":
      (m.noDist?m.label:m.label+" "+Math.round(m.dist)+"m");
    ctx.font="800 11px system-ui";
    var tw=ctx.measureText(txt).width,pw=tw+16,ph=20;
    var lx=Math.max(pw/2+4,Math.min(W-pw/2-4,cx));
    var ly=Math.max(top+18,Math.min(H-56,cy+26));
    ctx.fillStyle="rgba(7,11,18,.9)";
    roundRect(lx-pw/2,ly-ph/2,pw,ph,10);ctx.fill();
    ctx.strokeStyle=m.color;ctx.lineWidth=1.5;
    roundRect(lx-pw/2,ly-ph/2,pw,ph,10);ctx.stroke();
    ctx.fillStyle="#fff";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(txt,lx,ly+0.5);
    ctx.restore();
  });
}

/* ---- real-OSM detail layer (map.details, baked by osm-to-map.py) ----
   Buildings/POIs/signals/lamps/trees/parks/water are real OpenStreetMap
   data. Where OSM is sparse (lamps/trees in both shipped cities),
   deterministic procedural fill along roads tops it up — the docs say
   which is which; nothing procedural is presented as surveyed.
   Static detail is pre-rendered once per map+theme to two offscreen
   layers (ground under roads, lamps/trees/signs above roads, both
   under cones/cars) so the chase stays at 60fps and readable. */
var detailCache=null,detailBuildScheduled=false;
function scheduleDetailBuild(){
  if(detailBuildScheduled||typeof setTimeout==="undefined")return;
  detailBuildScheduled=true;
  setTimeout(function(){detailBuildScheduled=false;
    try{buildDetailLayers();}catch(e){}},40);
}
/* ---- R4 material pass: procedural value-noise texture ----
   Tileable multi-octave value noise, baked once per seed and drawn
   with overlay blending over roofs/ground/water/fabric. This is the
   satellite read: large tonal mottling + fine grain, no imagery. */
var noiseTiles={};
function noiseTile(seed,amp){
  var key=seed+"|"+amp;
  if(noiseTiles[key])return noiseTiles[key];
  var N=256,c=document.createElement("canvas");c.width=N;c.height=N;
  var tc=c.getContext("2d"),img=tc.createImageData(N,N);
  function lattice(gx,gy,per){
    var h=Math.sin(((gx%per)+per)%per*127.1+(((gy%per)+per)%per)*311.7+seed*74.7)*43758.5453;
    return h-Math.floor(h);
  }
  var oct=[[4,0.34],[8,0.26],[16,0.2],[32,0.12],[64,0.08]];
  /* precompute lattice grids: sin() per pixel per octave was the
     bake-time regression; grids are tiny and tile by construction */
  var grids=oct.map(function(o){
    var per=o[0],grid=[];
    for(var gy=0;gy<per;gy++)for(var gx=0;gx<per;gx++)
      grid.push(lattice(gx,gy,per));
    return grid;
  });
  for(var y=0;y<N;y++)for(var x=0;x<N;x++){
    var v=0;
    for(var o=0;o<oct.length;o++){
      var per=oct[o][0],fx=x/N*per,fy=y/N*per,grid=grids[o];
      var ix=Math.floor(fx),iy=Math.floor(fy);
      var tx=fx-ix,ty=fy-iy;
      tx=tx*tx*(3-2*tx);ty=ty*ty*(3-2*ty);
      var a=grid[(iy%per)*per+(ix%per)],b=grid[(iy%per)*per+((ix+1)%per)],
          cc=grid[((iy+1)%per)*per+(ix%per)],
          dd=grid[((iy+1)%per)*per+((ix+1)%per)];
      v+=oct[o][1]*((a+(b-a)*tx)+((cc+(dd-cc)*tx)-(a+(b-a)*tx))*ty);
    }
    var g=Math.max(0,Math.min(255,Math.round(128+(v-0.5)*2*amp)));
    var idx=(y*N+x)*4;
    img.data[idx]=g;img.data[idx+1]=g;img.data[idx+2]=g;img.data[idx+3]=255;
  }
  tc.putImageData(img,0,0);
  noiseTiles[key]=c;return c;
}
/* Draw noise over rect (user coords, k px per metre) at tileM metre
   tiles, world-aligned plus a per-surface offset so neighbours never
   share a phase. Caller clips when the surface is not a rectangle. */
function noiseOverlay(c,x,y,w,h,tileM,k,seed,amp,alpha,offX,offY){
  var tile=noiseTile(seed,amp),tw=Math.max(8,tileM*k);
  var ox=x-(((x+(offX||0)*k)%tw)+tw)%tw;
  var oy=y-(((y+(offY||0)*k)%tw)+tw)%tw;
  /* source-over grey noise at scaled alpha reads as overlay
     mottling and bakes far cheaper than overlay compositing on
     multi-megapixel canvases (measured, round 04) */
  c.save();c.globalAlpha=alpha*0.42;
  c.beginPath();c.rect(x,y,w,h);c.clip();
  for(var tx=ox;tx<x+w;tx+=tw)for(var ty=oy;ty<y+h;ty+=tw)
    c.drawImage(tile,tx,ty,tw+1,tw+1);
  c.restore();
}
/* Pike Place Market as form (R4 P1-3): five blocks split by cross
   aisles, three longitudinal volumes (west arcade, gabled ridge hall
   with raised monitors, east arcade), jogged sign segments with a
   clock, striped awnings, exhaust stacks, crowd dots in the aisles.
   Identity must survive deleting the words. Local coords: x along
   the market (-84..84m), y across (-25..25m, +y = 1st Ave side);
   caller translates/rotates, k = px per metre. */
function drawPikeMarket(c,k){
  function R(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x*k,y*k,w*k,h*k);}
  var blocks=[[-84,-58],[-54,-20],[-16,20],[24,56],[60,84]];
  var eastJog=[25,23.6,25.4,24.2,25];
  var westJog=[-25,-24,-25.4,-24.4,-25];
  R(-84+2.5,-25+3.5,168,50,"rgba(0,0,0,.5)"); /* ground shadow */
  [[-58,-54],[-20,-16],[20,24],[56,60]].forEach(function(gap){
    R(gap[0],-26,gap[1]-gap[0],52,"#2e2a26");
    for(var st=0;st<6;st++)
      R(gap[0]+0.4,-22+st*8,gap[1]-gap[0]-0.8,0.7,"rgba(220,205,180,.16)");
    for(var pd=0;pd<7;pd++){ /* crowd in the aisle */
      var ph=detailHash(gap[0]*3+pd*17,pd*7);
      c.fillStyle=["rgba(216,190,160,.85)","rgba(150,170,200,.85)",
        "rgba(190,120,110,.85)","rgba(170,200,170,.85)"][pd%4];
      c.beginPath();
      c.arc((gap[0]+1+ph*2.4)*k,(-20+ph*40)*k,Math.max(1,0.75*k),0,7);
      c.fill();
    }
  });
  blocks.forEach(function(bl,bi){
    var x0=bl[0],x1=bl[1],bw=x1-x0,bh2=detailHash(bi*23,5);
    var tone=["#5d4a38","#66523e","#594636","#614e3c","#574638"][bi];
    R(x0,westJog[bi],bw,16.5,tone); /* west arcade */
    R(x0,westJog[bi],bw,3.2,"rgba(255,222,185,.10)");
    R(x0,-11.5,bw,2.6,"rgba(0,0,0,.30)"); /* valley shadow */
    for(var sk=0;sk<Math.floor(bw/11);sk++){
      var sh=detailHash(bi*31+sk*13,9);
      if(sh<0.25)continue;
      var sx=x0+4+sk*11+sh*4;
      R(sx+0.5,-19.5+0.7,4.6,5.2,"rgba(0,0,0,.4)");
      R(sx,-19.5,4.6,5.2,sh>0.65?"rgba(170,205,232,.42)":"rgba(105,132,155,.34)");
      R(sx,-19.5,4.6,1.1,"rgba(235,246,255,.35)");
    }
    R(x0,-9.5,bw,9.5,"#6e5844"); /* ridge hall west slope */
    R(x0,0,bw,9.5,"#4c3d2f");    /* east slope, in shade */
    for(var seam=4;seam<bw-2;seam+=6.5){
      R(x0+seam,-9.5,0.45,19,"rgba(20,14,8,.28)");
      R(x0+seam+0.5,-9.5,0.35,19,"rgba(255,226,190,.10)");
    }
    R(x0,-0.55,bw,1.1,"rgba(255,232,200,.5)"); /* ridge cap */
    R(x0,0.55,bw,0.8,"rgba(0,0,0,.35)");
    var mx=x0+5+bh2*6; /* raised ridge monitors, irregular */
    while(mx<x1-9){
      var mw=5+detailHash(mx,bi)*6;
      R(mx+0.6,-3.4+0.8,mw,6.8,"rgba(0,0,0,.42)");
      R(mx,-3.4,mw,3.4,"#7d6a54");
      R(mx,0,mw,3.4,"#5c4c3a");
      R(mx+0.7,-2.6,mw-1.4,2.0,"rgba(175,212,238,.4)");
      R(mx,-0.4,mw,0.8,"rgba(255,236,205,.55)");
      mx+=mw+4+detailHash(bi,mx)*7;
    }
    R(x0,9.5,bw,eastJog[bi]-9.5,tone); /* east arcade */
    R(x0,9.5,bw,2.4,"rgba(0,0,0,.32)");
    R(x0,eastJog[bi]-1.6,bw,1.6,"rgba(255,224,190,.14)");
    for(var vt=0;vt<2;vt++){ /* exhaust stacks */
      var vh=detailHash(bi*17+vt*29,3);
      if(vh<0.3)continue;
      var vx=x0+6+vh*(bw-14);
      c.fillStyle="rgba(0,0,0,.45)";
      c.beginPath();c.arc((vx+0.7)*k,(14.5+0.9)*k,2.1*k,0,7);c.fill();
      c.fillStyle="#8a7c68";
      c.beginPath();c.arc(vx*k,14.5*k,2.1*k,0,7);c.fill();
      c.fillStyle="#4a4034";
      c.beginPath();c.arc(vx*k,14.5*k,1.15*k,0,7);c.fill();
    }
    R(x0,westJog[bi],1.1,eastJog[bi]-westJog[bi],"rgba(255,220,180,.13)");
    R(x1-1.1,westJog[bi],1.1,eastJog[bi]-westJog[bi],"rgba(0,0,0,.3)");
  });
  c.save();c.beginPath();c.rect(-84*k,-26*k,168*k,52*k);c.clip();
  noiseOverlay(c,-84*k,-26*k,168*k,52*k,74,k,7,52,0.5,13,7);
  noiseOverlay(c,-84*k,-26*k,168*k,52*k,27,k,8,44,0.34,5,19);
  c.restore();
  /* sign: three jogged segments following the east edge, letters on
     the centre segment only, clock disc at the south end */
  [[-60,-31,19.4],[-27,29,20.6],[33,61,19.7]].forEach(function(sg,si){
    R(sg[0]+0.6,sg[2]+0.8,sg[1]-sg[0],4.7,"rgba(0,0,0,.45)");
    R(sg[0],sg[2]-0.7,sg[1]-sg[0],6.1,"rgba(255,92,64,.15)");
    R(sg[0],sg[2],sg[1]-sg[0],4.7,si===1?"#c03c2a":"#a83424");
    R(sg[0],sg[2],sg[1]-sg[0],0.9,"rgba(255,210,190,.4)");
    for(var bulb=sg[0]+2;bulb<sg[1]-1;bulb+=4.2){
      c.fillStyle="rgba(255,226,170,.9)";
      c.beginPath();c.arc(bulb*k,(sg[2]+4.1)*k,Math.max(0.8,0.42*k),0,7);c.fill();
    }
  });
  c.fillStyle="rgba(255,238,226,.96)";
  c.font="900 "+(4.3*k)+"px system-ui";
  c.textAlign="center";c.textBaseline="middle";
  c.fillText("P I K E  P L A C E  M A R K E T",1*k,22.95*k);
  c.fillStyle="rgba(0,0,0,.45)"; /* the clock */
  c.beginPath();c.arc(-64.5*k,22.6*k,3.5*k,0,7);c.fill();
  c.fillStyle="#e8e2d4";
  c.beginPath();c.arc(-65.2*k,21.9*k,3.5*k,0,7);c.fill();
  c.strokeStyle="#7a2a1e";c.lineWidth=Math.max(1,0.7*k);
  c.beginPath();c.arc(-65.2*k,21.9*k,3.5*k,0,7);c.stroke();
  c.strokeStyle="#2a2420";c.lineWidth=Math.max(1,0.55*k);c.lineCap="round";
  c.beginPath();
  c.moveTo(-65.2*k,21.9*k);c.lineTo(-65.2*k,19.6*k);
  c.moveTo(-65.2*k,21.9*k);c.lineTo(-63.6*k,22.7*k);c.stroke();
  blocks.forEach(function(bl,bi){ /* striped awnings */
    for(var aw=bl[0]+1;aw<bl[1]-6;aw+=7.4){
      var ah=detailHash(aw*1.7,bi);
      for(var stripe=0;stripe<3;stripe++)
        R(aw+stripe*2.2,eastJog[bi]+0.4,2.2,4.4,
          stripe%2?"rgba(178,168,150,.88)":
            (ah>0.5?"rgba(38,74,56,.9)":"rgba(104,56,48,.88)"));
      R(aw,eastJog[bi]+4.4,6.6,0.7,"rgba(0,0,0,.35)");
      if(ah>0.45)for(var ws=0;ws<3;ws++)
        R(aw+ws*2.2,westJog[bi]-4.6,2.2,4.2,
          ws%2?"rgba(170,162,146,.85)":"rgba(40,74,56,.9)");
    }
  });
  c.fillStyle="rgba(255,222,165,.85)"; /* string lights */
  for(var sl=-80;sl<82;sl+=5.2){
    if(detailHash(sl,4)<0.18)continue;
    c.beginPath();c.arc(sl*k,30.6*k,Math.max(0.8,0.5*k),0,7);c.fill();
  }
}
/* Finger pier as form (R4 P1-4): weathered timber deck with plank
   joints and fenders, shed set back from the deck edge with a gabled
   roof, or an open working deck; boats fully formed alongside.
   Local coords: x 0..len out into the water, y across the deck.
   k = px per metre (1 when the caller already scaled by view). */
function drawPier(c,len,wid,ph,k,detail){
  function R(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x*k,y*k,w*k,h*k);}
  var hw=wid/2;
  [-1,1].forEach(function(sd){ /* light falloff + reflections */
    var eg=c.createLinearGradient(0,(sd*hw)*k,0,(sd*(hw+13))*k);
    eg.addColorStop(0,"rgba(255,208,140,.16)");
    eg.addColorStop(1,"rgba(255,208,140,0)");
    c.fillStyle=eg;
    c.fillRect(0,Math.min(sd*hw,sd*(hw+13))*k,len*k,13*k);
    c.strokeStyle="rgba(255,214,150,.16)";c.lineWidth=Math.max(1,0.55*k);
    c.lineCap="round";
    for(var rs=0;rs<9;rs++){
      var rh=detailHash(ph*91+rs*17,sd*7);
      if(rh<0.3)continue;
      var rx=4+rh*(len-12),ry=sd*(hw+2.5+rh*7);
      c.beginPath();c.moveTo(rx*k,ry*k);
      c.lineTo((rx+3+rh*6)*k,(ry+sd*0.8)*k);c.stroke();
    }
  });
  R(2.2,-hw+3,len,wid,"rgba(2,10,20,.5)");
  R(0,-hw,len,wid,ph>0.5?"#4e4a42":"#554e40"); /* weathered deck */
  for(var band=0;band<7;band++){
    var bh3=detailHash(ph*57+band*13,band);
    R(0,-hw+band*wid/7,len,wid/7,
      bh3>0.5?"rgba(255,240,214,.05)":"rgba(0,0,0,.09)");
  }
  c.strokeStyle="rgba(16,14,10,.4)";c.lineWidth=Math.max(1,0.4*k);
  c.beginPath();
  for(var pl=-hw+2.2;pl<hw-1;pl+=2.2){c.moveTo(0,pl*k);c.lineTo(len*k,pl*k);}
  c.stroke();
  c.strokeStyle="rgba(16,14,10,.3)";
  c.beginPath();
  for(var jt=6;jt<len-3;jt+=9.5){
    var joff=(Math.floor(jt/9.5)%2)*wid/3;
    c.moveTo(jt*k,(-hw+joff)*k);c.lineTo(jt*k,(-hw+joff+wid/3)*k);
  }
  c.stroke();
  c.save();c.beginPath();c.rect(0,-hw*k,len*k,wid*k);c.clip();
  noiseOverlay(c,0,-hw*k,len*k,wid*k,58,k,11,50,0.42,ph*40,3);
  c.restore();
  for(var fd=3;fd<len-2;fd+=6.8){ /* fenders, tires, bollards */
    [-1,1].forEach(function(sd){
      R(fd-1.1,sd>0?hw-0.4:-hw-1.5,2.2,1.9,"rgba(14,16,18,.92)");
      c.strokeStyle="rgba(30,34,38,.95)";c.lineWidth=Math.max(1,0.8*k);
      c.beginPath();c.arc((fd+2.6)*k,(sd*(hw+0.9))*k,1.25*k,0,7);c.stroke();
      c.fillStyle="#2c3138";
      c.beginPath();c.arc(fd*k,(sd*(hw-1.7))*k,0.85*k,0,7);c.fill();
      c.fillStyle="rgba(210,225,240,.5)";
      c.beginPath();c.arc(fd*k,(sd*(hw-1.7))*k,0.4*k,0,7);c.fill();
    });
  }
  if(ph>0.16&&ph<0.86){ /* shed set back from deck edge */
    var sx0=7+ph*4,sx1=len-6-detailHash(ph,3)*5;
    var sw=wid-11.5,shw=sw/2;
    R(sx0+1.8,-shw+2.4,sx1-sx0,sw,"rgba(0,0,0,.45)");
    R(sx0,-shw,sx1-sx0,shw,ph>0.5?"#71685c":"#646e78");
    R(sx0,0,sx1-sx0,shw,ph>0.5?"#574f44":"#4c565f");
    for(var sm=sx0+4;sm<sx1-2;sm+=5.4){
      R(sm,-shw,0.4,sw,"rgba(18,22,28,.3)");
      R(sm+0.45,-shw,0.3,sw,"rgba(235,244,252,.09)");
    }
    R(sx0,-0.5,sx1-sx0,1,"rgba(240,248,255,.4)");
    var mx2=sx0+6; /* raised skylight monitors */
    while(mx2<sx1-10){
      var mw2=5.5+detailHash(mx2,ph*9)*5;
      R(mx2+0.5,-2.9+0.7,mw2,5.8,"rgba(0,0,0,.4)");
      R(mx2,-2.9,mw2,2.9,"rgba(168,204,232,.34)");
      R(mx2,0,mw2,2.9,"rgba(110,140,168,.3)");
      R(mx2,-0.35,mw2,0.7,"rgba(240,248,255,.5)");
      mx2+=mw2+5+detailHash(ph,mx2)*6;
    }
    for(var dr=0;dr<4;dr++){
      var dx2=sx0+5+dr*(sx1-sx0-12)/3;
      R(dx2,shw-0.4,5.4,1.6,"rgba(16,20,26,.85)");
      R(dx2,-shw-1.2,5.4,1.6,"rgba(16,20,26,.7)");
    }
    c.save();c.beginPath();c.rect(sx0*k,-shw*k,(sx1-sx0)*k,sw*k);c.clip();
    noiseOverlay(c,sx0*k,-shw*k,(sx1-sx0)*k,sw*k,52,k,12,46,0.4,ph*30,9);
    c.restore();
  }else{ /* open working deck: container stacks */
    var cols=["#7a4a3a","#3a5a72","#5a6e46","#8a6a3a","#6e4a5a"];
    for(var cn=0;cn<5;cn++){
      var ch4=detailHash(ph*71+cn*19,cn);
      if(ch4<0.22)continue;
      var cx2=8+cn*(len-20)/4,cy2=(ch4-0.5)*(wid-16);
      R(cx2+1.2,cy2-4+1.6,12.2,8,"rgba(0,0,0,.45)");
      R(cx2,cy2-4,12.2,8,cols[Math.floor(ch4*97)%5]);
      R(cx2,cy2-4,12.2,1.6,"rgba(255,255,255,.14)");
      for(var rib=1;rib<6;rib++)R(cx2+rib*2,cy2-4,0.35,8,"rgba(0,0,0,.3)");
    }
  }
  for(var cr=0;cr<6;cr++){ /* crates on the deck margin */
    var crh=detailHash(ph*83+cr*23,cr*3);
    if(crh<0.35)continue;
    var crx=4+crh*(len-12),cry=(cr%2?1:-1)*(hw-3.6);
    R(crx+0.5,cry-1.5+0.6,3,3,"rgba(0,0,0,.4)");
    R(crx,cry-1.5,3,3,crh>0.7?"#8a7350":"#6e6252");
    R(crx,cry-0.25,3,0.5,"rgba(0,0,0,.3)");
  }
  for(var lp=5;lp<len-3;lp+=13){ /* lamp posts */
    [-1,1].forEach(function(sd){
      var ly=sd*(hw-2.2);
      var pool=c.createRadialGradient(lp*k,ly*k,0,lp*k,ly*k,6.5*k);
      pool.addColorStop(0,"rgba(255,220,160,.20)");
      pool.addColorStop(1,"rgba(255,220,160,0)");
      c.fillStyle=pool;
      c.beginPath();c.arc(lp*k,ly*k,6.5*k,0,7);c.fill();
      c.fillStyle="rgba(255,234,190,.95)";
      c.beginPath();c.arc(lp*k,ly*k,Math.max(1,0.75*k),0,7);c.fill();
    });
  }
  c.fillStyle="rgba(255,120,100,.95)"; /* end beacon */
  c.beginPath();c.arc((len-1.6)*k,0,Math.max(1.1,1*k),0,7);c.fill();
  c.strokeStyle="rgba(205,230,248,.4)";c.lineWidth=Math.max(1,0.55*k);
  c.strokeRect(0,-hw*k,len*k,wid*k);
  if(!detail)return;
  [-1,1].forEach(function(bside){ /* boats, fully formed */
    var bh5=detailHash(ph*97,bside*13);
    if(bside<0&&bh5<0.55)return;
    if(bside>0&&bh5<0.18)return;
    var bl=19+bh5*15,bw2=5.6+bh5*2.2;
    var bx0=len*0.5-bl/2+(bh5-0.5)*10;
    var by0=bside*(hw+3.4);
    var sail=bh5>0.62;
    c.strokeStyle="rgba(200,232,252,.17)";c.lineWidth=Math.max(1,0.6*k);
    c.lineCap="round";
    c.beginPath();
    c.moveTo(bx0*k,(by0+bside*bw2*0.5)*k);
    c.lineTo((bx0-9)*k,(by0+bside*(bw2+3.2))*k);
    c.moveTo(bx0*k,(by0+bside*bw2*0.5)*k);
    c.lineTo((bx0-8)*k,(by0-bside*1.8)*k);
    c.stroke();
    c.strokeStyle="rgba(200,232,252,.1)";
    c.beginPath();
    c.moveTo((bx0-2)*k,(by0+bside*bw2*0.5)*k);
    c.lineTo((bx0-17)*k,(by0+bside*bw2*0.55)*k);c.stroke();
    function hull(off,fill){
      c.fillStyle=fill;c.beginPath();
      c.moveTo((bx0+off)*k,(by0+off)*k);
      c.lineTo((bx0+bl*0.72+off)*k,(by0+off)*k);
      c.quadraticCurveTo((bx0+bl+off)*k,(by0+bside*bw2*0.5+off)*k,
        (bx0+bl*0.72+off)*k,(by0+bside*bw2+off)*k);
      c.lineTo((bx0+bl*0.1+off)*k,(by0+bside*bw2+off)*k);
      c.quadraticCurveTo((bx0-bl*0.04+off)*k,(by0+bside*bw2*0.5+off)*k,
        (bx0+off)*k,(by0+off)*k);
      c.closePath();c.fill();
    }
    hull(1.5,"rgba(2,10,20,.5)");
    hull(0,sail?"rgba(178,192,206,.94)":"rgba(128,144,160,.94)");
    c.strokeStyle="rgba(18,32,46,.65)";c.lineWidth=Math.max(1,0.55*k);
    c.stroke();
    c.save();c.translate((bx0+bl*0.42)*k,(by0+bside*bw2*0.5)*k);
    c.fillStyle=sail?"rgba(190,202,214,.9)":"rgba(104,122,140,.95)";
    c.beginPath();c.ellipse(0,0,bl*0.34*k,bw2*0.34*k,0,0,7);c.fill();
    c.restore();
    if(sail){
      var mastX=bx0+bl*0.58,mastY=by0+bside*bw2*0.5;
      c.strokeStyle="rgba(230,240,248,.85)";c.lineWidth=Math.max(1,0.6*k);
      c.beginPath();c.moveTo(mastX*k,mastY*k);
      c.lineTo((bx0+bl*0.16)*k,mastY*k);c.stroke();
      c.strokeStyle="rgba(160,190,220,.4)";
      c.beginPath();c.moveTo(mastX*k,mastY*k);
      c.lineTo((bx0+bl*0.94)*k,mastY*k);c.stroke();
      R(bx0+bl*0.2,mastY-0.9,bl*0.36,1.8,"rgba(52,84,120,.9)");
      c.fillStyle="#eef4fa";
      c.beginPath();c.arc(mastX*k,mastY*k,Math.max(1,0.8*k),0,7);c.fill();
      R(bx0+bl*0.62,mastY-1.7,bl*0.2,3.4,"rgba(226,234,242,.95)");
    }else{
      R(bx0+bl*0.34,by0+bside*bw2*0.5-bw2*0.3,bl*0.3,bw2*0.6,"#31485e");
      R(bx0+bl*0.38,by0+bside*bw2*0.5-bw2*0.2,bl*0.22,bw2*0.4,"#48637e");
      c.fillStyle="rgba(255,224,170,.9)";
      for(var bw3=0;bw3<3;bw3++)
        c.fillRect((bx0+bl*0.4+bw3*bl*0.07)*k,
          (by0+bside*bw2*0.5-0.9)*k,1.7*k,1.8*k);
      c.fillStyle="#1c2836";
      c.beginPath();
      c.arc((bx0+bl*0.28)*k,(by0+bside*bw2*0.5)*k,1.1*k,0,7);c.fill();
    }
    c.strokeStyle="rgba(220,232,244,.4)";c.lineWidth=Math.max(1,0.45*k);
    c.beginPath();
    c.moveTo((bx0+3)*k,by0*k);c.lineTo((bx0+1)*k,(bside*hw)*k);
    c.moveTo((bx0+bl-4)*k,by0*k);c.lineTo((bx0+bl-2)*k,(bside*hw)*k);
    c.stroke();
  });
}

function detailHash(x,y){
  var h=Math.sin(x*127.1+y*311.7)*43758.5453;
  return h-Math.floor(h);
}
/* Satellite-seeded material palette (hybrid approach): colours sampled
   from the look of aerial imagery per city climate; all art original
   procedural, no imagery tiles shipped. Dusk grade keeps neon/sirens. */
function satPal(){return (currentTheme&&currentTheme.sat)||
  {ground:"#3a4148",asphalt:"#2b2f36",sidewalk:"#6b7178",veg:"#2e5d3a",
   water:"#0e2e42",roofs:["#6e6a63","#8a857c","#5d646c","#7a6a58"]};}
function shadeHex(hex,f){
  var n=parseInt(hex.slice(1),16);
  var r=Math.min(255,Math.max(0,Math.round(((n>>16)&255)*f))),
      g=Math.min(255,Math.max(0,Math.round(((n>>8)&255)*f))),
      b=Math.min(255,Math.max(0,Math.round((n&255)*f)));
  return "rgb("+r+","+g+","+b+")";
}
/* Pull a hex colour toward its own grey: kills the sepia cast the
   warm lamp pools + tan palettes gave every city, keeps identity. */
function desatHex(hex,amt,f){
  var n=parseInt(hex.slice(1),16);
  var r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  var grey=0.299*r+0.587*g+0.114*b;
  function mix(v){return Math.min(255,Math.max(0,
    Math.round((v+(grey-v)*amt)*(f||1))));}
  return "rgb("+mix(r)+","+mix(g)+","+mix(b)+")";
}
function buildDetailLayers(){
  var d=currentMap&&currentMap.details;
  if(!d)return null;
  var key=currentMap.id+"|"+(currentTheme?currentTheme.id:"");
  if(detailCache&&detailCache.key===key)return detailCache;
  /* R2 seam fix: margin 245 + 60m feather keeps the fade band
     entirely beyond the gameplay half-diagonal (~165m); the old
     175/205 combo faded detail layers inside the playable area,
     double-exposing backdrop fabric as a diagonal wedge. */
  var b=currentMap.bounds,margin=245;
  var minX=b.minX-margin,maxX=b.maxX+margin,minY=b.minY-margin,maxY=b.maxY+margin;
  /* Bake resolution reallocated (realism R1): buildings/top carry the
     detail the eye reads, so they bake at up to 1.85px/m (was 1.25,
     upscaled 2.2-3x on screen = the soft-slab look); ground/street
     stay soft under lamp light at <=1.0px/m. Total decoded memory
     stays at/below the old four equal layers. All drawing below uses
     k (=kHi) coordinates; lo contexts are transform-scaled down. */
  var extent=Math.max(maxX-minX,maxY-minY);
  var k=Math.min(2.55,3350/extent);
  var kLo=Math.min(1.15,1700/extent);
  function makeCanvas(kk){
    var c=document.createElement("canvas");
    c.width=Math.ceil((maxX-minX)*kk);c.height=Math.ceil((maxY-minY)*kk);
    return c;
  }
  /* Depth layers (Ganesh steer: light never lies over rooftops):
     ground (water/parks/void material) -> roads -> street (lamp pools,
     neon bleed, asphalt wear: light on the street plane) -> markings
     -> cone/headlight light -> buildings (occlude all light behind
     them) -> top (trees/parked/signals) -> cars/signals/HUD. */
  var ground=makeCanvas(kLo),street=makeCanvas(kLo),
      bld=makeCanvas(k),top=makeCanvas(k);
  var isIndia=currentTheme&&currentTheme.driveSide==="left"; /* dense left-traffic cities */
  var g=ground.getContext("2d"),sctx=street.getContext("2d"),
      bctx=bld.getContext("2d"),t=top.getContext("2d");
  g.setTransform(kLo/k,0,0,kLo/k,0,0);
  sctx.setTransform(kLo/k,0,0,kLo/k,0,0);
  function X(x){return (x-minX)*k;} function Y(y){return (maxY-y)*k;}
  function poly(ctx,flat,fill,stroke,lw){
    ctx.beginPath();
    for(var i=0;i+1<flat.length;i+=2){
      if(i===0)ctx.moveTo(X(flat[i]),Y(flat[i+1]));
      else ctx.lineTo(X(flat[i]),Y(flat[i+1]));
    }
    ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
  }
  /* Distant-city speckle: faint warm windows across the whole layer,
     covered wherever real buildings/roads/water sit on top, so map
     edges and sparse districts never read as empty void. */
  /* Ground material to the frame edge: city-block grain at real-
     building value, so sparse districts and map edges read as
     unlit city, never black void or blueprint. */
  var SAT=satPal();
  var isSeattle=currentTheme&&currentTheme.id==="seattle";
  g.fillStyle=isSeattle?"#353c45":desatHex(SAT.ground,0.32,0.74); /* alley tone ~ street, not void */
  g.fillRect(0,0,(maxX-minX)*k,(maxY-minY)*k);
  /* R4 P1-5 ground material: value-noise mottling at two scales,
     large tonal patches, pavement joint grid on the plat angle.
     Drawn under the fabric; visible in every alley, lot and gap so
     blocks sit IN a city instead of on a board. */
  noiseOverlay(g,0,0,(maxX-minX)*k,(maxY-minY)*k,165,k,3,54,0.62);
  noiseOverlay(g,0,0,(maxX-minX)*k,(maxY-minY)*k,52,k,4,46,0.42,31,17);
  for(var gp2=0;gp2<110;gp2++){
    var gph=detailHash(gp2*37,11);
    var gpx=minX+gph*(maxX-minX),gpy=minY+detailHash(11,gp2*29)*(maxY-minY);
    g.fillStyle=gph>0.5?"rgba(255,244,220,.045)":"rgba(4,8,16,.09)";
    g.beginPath();
    g.ellipse(X(gpx),Y(gpy),(34+gph*80)*k,(24+gph*52)*k,gph*3,0,7);
    g.fill();
  }
  (function(){
    var jAng=(currentMap&&currentMap.buildingAngle)||0;
    g.save();
    g.translate(X((minX+maxX)/2),Y((minY+maxY)/2));g.rotate(-jAng);
    var jExt=Math.hypot(maxX-minX,maxY-minY)/2+60;
    g.strokeStyle="rgba(10,14,20,.16)";g.lineWidth=Math.max(1,0.55*k);
    g.beginPath();
    for(var jx=-jExt;jx<jExt;jx+=9){g.moveTo(jx*k,-jExt*k);g.lineTo(jx*k,jExt*k);}
    for(var jy=-jExt;jy<jExt;jy+=9){g.moveTo(-jExt*k,jy*k);g.lineTo(jExt*k,jy*k);}
    g.stroke();
    g.strokeStyle="rgba(215,228,245,.05)";
    g.beginPath();
    for(var jx2=-jExt+4.5;jx2<jExt;jx2+=27){
      g.moveTo(jx2*k,-jExt*k);g.lineTo(jx2*k,jExt*k);}
    g.stroke();
    g.restore();
  })();
  if(isSeattle){
    /* Match the backdrop fabric exactly (diagonal plat, 68x58m blocks,
       same roof values) so the playable rectangle dissolves into the
       city around it instead of reading as a checkerboard patch. */
    /* Same lattice as the backdrop downtown fabric (62x53m centred
       60,-60, same hash) so the feather band double-exposes
       identical roofs instead of a checkerboard rectangle. */
    var diagA=0.555,ca2=Math.cos(diagA),sa2=Math.sin(diagA);
    var cxm=60,cym=-60,ext=Math.hypot(maxX-minX,maxY-minY)/2+160;
    for(var u2=-ext;u2<ext;u2+=62)for(var v2=-ext;v2<ext;v2+=53){
      var bx=cxm+u2*ca2-v2*sa2,by=cym+u2*sa2+v2*ca2;
      if(bx<minX-80||bx>maxX+80||by<minY-80||by>maxY+80)continue;
      if(bx<seaShoreX(by)+26||seaInLake(bx,by))continue;
      var bh3=detailHash(bx*1.37,by*0.91);
      if(bh3<0.04)continue;
      g.save();g.translate(X(bx),Y(by));g.rotate(-diagA);
      if(bh3<0.09){ /* canopy lot */
        g.fillStyle="rgba(24,44,30,.9)";
        g.fillRect(-29*k,-24.5*k,58*k,49*k);
        for(var ti2=0;ti2<7;ti2++){
          var th3=detailHash(bx+ti2*17,by-ti2*11);
          g.fillStyle=th3>0.6?"rgba(40,72,46,.95)":"rgba(28,54,36,.95)";
          g.beginPath();g.arc((th3-0.5)*54*k,(detailHash(by,ti2)-0.5)*44*k,
            (5+th3*7)*k,0,7);g.fill();
        }
        g.restore();continue;
      }
      if(bh3>=0.09&&bh3<0.19){ /* surface parking: stalls + tiny cars */
        g.fillStyle="#2e343c";
        g.fillRect(-29*k,-24.5*k,58*k,49*k);
        g.strokeStyle="rgba(230,238,248,.22)";g.lineWidth=Math.max(1,0.8*k);
        for(var st2=0;st2<7;st2++){
          g.beginPath();
          g.moveTo((-28+st2*9.3)*k,-24*k);g.lineTo((-28+st2*9.3)*k,-8*k);
          g.moveTo((-28+st2*9.3)*k,8*k);g.lineTo((-28+st2*9.3)*k,24*k);
          g.stroke();
          var ch4=detailHash(bx+st2*19,by-st2*7);
          if(ch4>0.45){
            g.fillStyle=["#7c8794","#8a4a3c","#44546e","#b8bcc0"][st2%4];
            g.fillRect((-26.5+st2*9.3)*k,(ch4>0.72?11:-21)*k,5.6*k,10*k);
          }
        }
        g.restore();continue;
      }
      var split2=bh3>0.62?1:(bh3>0.3?2:4);
      var cells2=split2===1?[[0,0,1,1]]:
        split2===2?[[-0.25,0,0.5,1],[0.25,0,0.5,1]]:
        [[-0.25,-0.25,0.5,0.5],[0.25,-0.25,0.5,0.5],
         [-0.25,0.25,0.5,0.5],[0.25,0.25,0.5,0.5]];
      var towerF2=Math.max(0,1-Math.hypot(bx-40,by-40)/780);
      cells2.forEach(function(cell,ci){
        var ch3=detailHash(bx+ci*31,by-ci*23);
        if(split2===4&&ch3<0.1)return; /* courtyard notch, as backdrop */
        var rw2=(62*cell[2]-8-ch3*8)*(0.8+detailHash(by+ci*7,bx)*0.38)*k,
            rh2=(53*cell[3]-8-ch3*7)*(0.8+detailHash(bx-ci*11,by)*0.38)*k;
        var rx2=(cell[0]*62+(detailHash(bx+ci,by)-0.5)*7)*k,
            ry2=(cell[1]*53+(detailHash(by-ci,bx)-0.5)*7)*k;
        var shOff2=(2+towerF2*towerF2*13*(0.4+ch3))*k;
        g.fillStyle="rgba(4,8,16,.42)";
        g.fillRect(rx2-rw2/2+shOff2,ry2-rh2/2+shOff2*1.25,rw2,rh2);
        g.fillStyle=(towerF2>0.35&&ch3>0.5)?
          desatHex("#4e708e",0.3,0.6+ch3*0.34):
          desatHex(SAT.roofs[Math.floor(ch3*97)%SAT.roofs.length],
            0.38,0.34+ch3*0.38+towerF2*0.12);
        g.fillRect(rx2-rw2/2,ry2-rh2/2,rw2,rh2);
        g.fillStyle="rgba(190,215,250,.05)";
        g.fillRect(rx2-rw2/2,ry2-rh2/2,rw2,rh2*0.38);
        if(ch3>0.55){
          g.fillStyle="rgba(10,14,20,.4)";
          g.fillRect(rx2-rw2*0.18,ry2-rh2*0.14,rw2*0.36,rh2*0.28);
        }
        g.strokeStyle="rgba(255,196,110,.16)";g.lineWidth=1;
        g.strokeRect(rx2-rw2/2,ry2-rh2/2,rw2,rh2);
        for(var wi3=0;wi3<5;wi3++){
          var wh3=detailHash(bx+wi3*13+ci,by-wi3*7);
          if(wh3<0.45)continue;
          g.fillStyle="rgba(255,205,130,"+(0.25+wh3*0.4)+")";
          g.fillRect(rx2-rw2/2+2+wh3*(rw2-4),ry2+rh2/2-2.4,1.6,1.4);
        }
      });
      g.restore();
    }
  }else{
  for(var gx3=minX;gx3<maxX;gx3+=44)for(var gy3=minY;gy3<maxY;gy3+=44){
    var gh=detailHash(gx3*0.37,gy3*0.53);
    g.fillStyle=desatHex(SAT.ground,0.3,0.7+gh*0.18);
    g.fillRect(X(gx3),Y(gy3+44),44*k,44*k);
    if(gh>0.34){
      g.fillStyle=desatHex(SAT.roofs[Math.floor(gh*97)%SAT.roofs.length],0.26,0.46+gh*0.22);
      g.fillRect(X(gx3+5+gh*7),Y(gy3+36-gh*6),(26+gh*10)*k,(23+gh*9)*k);
    }
  }
  }
  /* faint street-grid texture continuing to the frame edge */
  g.strokeStyle="rgba(130,160,205,.045)";g.lineWidth=Math.max(1,0.9*k);
  g.beginPath();
  for(var glx=minX;glx<maxX;glx+=44){g.moveTo(X(glx),0);g.lineTo(X(glx),(maxY-minY)*k);}
  for(var gly=minY;gly<maxY;gly+=44){g.moveTo(0,Y(gly));g.lineTo((maxX-minX)*k,Y(gly));}
  g.stroke();
  for(var dx2=minX;dx2<maxX;dx2+=(isIndia?14:22))
    for(var dy2=minY;dy2<maxY;dy2+=(isIndia?17:26)){
    var dh=detailHash(dx2*0.71,dy2*1.13);
    if(dh<(isIndia?0.14:0.26))continue;
    g.fillStyle=dh>0.8?"rgba(255,214,150,"+(0.1+dh*0.18)+")":(dh>0.5?"rgba(0,0,0,.18)":"rgba(255,255,255,.07)");
    g.fillRect(X(dx2+dh*12),Y(dy2+dh*12),Math.max(1.3,1.7*k),Math.max(1.3,1.7*k));
  }
  function pointInFlat(x,y,flat){
    var inside=false;
    for(var i=0,j=flat.length-2;i<flat.length;j=i,i+=2){
      var xi=flat[i],yi=flat[i+1],xj=flat[j],yj=flat[j+1];
      if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))inside=!inside;
    }
    return inside;
  }
  /* R4: grain over the fabric itself (fabric roofs + lots + alleys
     share one material world with the real roofs above them) */
  noiseOverlay(g,0,0,(maxX-minX)*k,(maxY-minY)*k,96,k,5,48,0.36,47,23);
  /* Water: deep teal, golden shore line, sparse moonlit speckles
     clipped inside the polygon (reference: dark harbour, lit piers). */
  (d.water||[]).forEach(function(w){
    poly(g,w[0],SAT.water);
    g.save();
    g.beginPath();
    for(var i=0;i+1<w[0].length;i+=2){
      if(i===0)g.moveTo(X(w[0][i]),Y(w[0][i+1]));
      else g.lineTo(X(w[0][i]),Y(w[0][i+1]));
    }
    g.closePath();g.clip();
    var wx0=1e9,wx1=-1e9,wy0=1e9,wy1=-1e9;
    for(var j=0;j+1<w[0].length;j+=2){
      wx0=Math.min(wx0,w[0][j]);wx1=Math.max(wx1,w[0][j]);
      wy0=Math.min(wy0,w[0][j+1]);wy1=Math.max(wy1,w[0][j+1]);
    }
    for(var sx=wx0;sx<wx1;sx+=17)for(var sy=wy0;sy<wy1;sy+=23){
      var sh=detailHash(sx,sy);
      if(sh<0.42)continue;
      /* gold city-light reflections mixed into the moonlit streaks */
      g.strokeStyle=sh>0.82?
        "rgba(255,196,110,"+(0.1+sh*0.16)+")":
        "rgba(150,205,240,"+(0.05+sh*0.13)+")";
      g.lineWidth=Math.max(1,0.9*k);g.lineCap="round";
      g.beginPath();
      g.moveTo(X(sx+sh*7),Y(sy));
      g.lineTo(X(sx+sh*7+4+sh*6),Y(sy));
      g.stroke();
    }
    /* R4 water material: large tonal patches + noise, clipped */
    for(var wp2=0;wp2<26;wp2++){
      var wph=detailHash(wx0+wp2*53,wy0-wp2*31);
      g.fillStyle=wph>0.5?"rgba(120,190,235,.06)":"rgba(2,14,30,.14)";
      g.beginPath();
      g.ellipse(X(wx0+wph*(wx1-wx0)),Y(wy0+detailHash(wp2,wx0)*(wy1-wy0)),
        (40+wph*90)*k,(22+wph*44)*k,wph*2.4,0,7);
      g.fill();
    }
    noiseOverlay(g,X(wx0),Y(wy1),(wx1-wx0)*k,(wy1-wy0)*k,140,k,13,40,0.5);
    noiseOverlay(g,X(wx0),Y(wy1),(wx1-wx0)*k,(wy1-wy0)*k,46,k,14,34,0.34,21,7);
    g.restore();
    poly(g,w[0],null,"rgba(150,210,240,.34)",Math.max(1.1,1.3*k));
    poly(g,w[0],null,"rgba(255,214,150,.14)",Math.max(1,2.4*k));
  });
  /* Parks: near-black green, tree-canopy clusters, warm path lights.
     Quiet like the reference; never a flat bright slab. */
  (d.parks||[]).forEach(function(pk){
    poly(g,pk[0],desatHex(SAT.veg,0.38,0.55));
    g.save();
    g.beginPath();
    for(var i=0;i+1<pk[0].length;i+=2){
      if(i===0)g.moveTo(X(pk[0][i]),Y(pk[0][i+1]));
      else g.lineTo(X(pk[0][i]),Y(pk[0][i+1]));
    }
    g.closePath();g.clip();
    var px0=1e9,px1=-1e9,py0=1e9,py1=-1e9;
    for(var j=0;j+1<pk[0].length;j+=2){
      px0=Math.min(px0,pk[0][j]);px1=Math.max(px1,pk[0][j]);
      py0=Math.min(py0,pk[0][j+1]);py1=Math.max(py1,pk[0][j+1]);
    }
    /* winding path with warm lamps, clipped inside the park */
    g.strokeStyle="rgba(120,104,74,.34)";g.lineWidth=Math.max(2,3.2*k);
    g.lineCap="round";g.beginPath();
    g.moveTo(X(px0),Y((py0+py1)/2));
    g.quadraticCurveTo(X((px0+px1)/2),Y(py0+(py1-py0)*0.22),
      X(px1),Y((py0+py1)/2));
    g.stroke();
    g.strokeStyle="rgba(70,92,64,.3)";g.lineWidth=Math.max(1.4,2*k);
    g.beginPath();
    g.moveTo(X((px0+px1)/2),Y(py0));
    g.quadraticCurveTo(X(px0+(px1-px0)*0.7),Y((py0+py1)/2),
      X((px0+px1)/2),Y(py1));
    g.stroke();
    for(var tx=px0;tx<px1;tx+=7.5)for(var ty=py0;ty<py1;ty+=7.5){
      var th=detailHash(tx*1.7,ty*1.3);
      if(th<0.1)continue;
      var tr=(4.2+th*4.8)*k,cx2=X(tx+th*7),cy2=Y(ty+th*7);
      /* canopy cluster: shadow lobe, body, offset lobe, moonlit top */
      g.fillStyle="rgba(0,0,0,.4)";
      g.beginPath();g.arc(cx2+tr*0.22,cy2+tr*0.3,tr*0.92,0,7);g.fill();
      g.fillStyle=desatHex(SAT.veg,0.42,0.6+th*0.4);
      g.beginPath();g.arc(cx2,cy2,tr,0,7);g.fill();
      g.fillStyle=desatHex(SAT.veg,0.42,0.82);
      g.beginPath();g.arc(cx2+tr*0.42,cy2-tr*0.18,tr*0.62,0,7);g.fill();
      g.fillStyle=desatHex(SAT.veg,0.42,1.0);
      g.beginPath();g.arc(cx2-tr*0.3,cy2-tr*0.34,tr*0.52,0,7);g.fill();
      g.fillStyle="rgba(120,180,130,.13)";
      g.beginPath();g.arc(cx2-tr*0.42,cy2-tr*0.46,tr*0.26,0,7);g.fill();
      if(th>0.86){
        g.fillStyle="rgba(255,214,140,.85)";
        g.beginPath();g.arc(cx2+tr*0.7,cy2+tr*0.5,Math.max(1.2,1.1*k),0,7);g.fill();
      }
    }
    g.restore();
    poly(g,pk[0],null,"rgba(110,175,125,.2)",Math.max(1,1.1*k));
  });
  if(isSeattle){
    /* Waterfront wedge between shore and Alaskan Way: promenade,
       lawn, path, tree clusters, lamps — never an empty slab. */
    function shoreBand(off0,off1,fill){
      g.beginPath();
      var started=false;
      for(var wy=-640;wy<=760;wy+=40){
        var wx=seaShoreX(wy)+off0;
        if(!started){g.moveTo(X(wx),Y(wy));started=true;}
        else g.lineTo(X(wx),Y(wy));
      }
      for(var wy2=760;wy2>=-640;wy2-=40)
        g.lineTo(X(seaShoreX(wy2)+off1),Y(wy2));
      g.closePath();g.fillStyle=fill;g.fill();
    }
    shoreBand(6,52,"#33383c");            /* shore apron base */
    shoreBand(15,25,"#243128");           /* planting, desaturated */
    shoreBand(6,13,"#4e524c");            /* promenade pavement, narrower */
    shoreBand(13,15,"rgba(255,214,150,.22)"); /* lit path edge */
    shoreBand(19,21.5,"#3a3e36");         /* walking path in the planting */
    shoreBand(5,6.2,"rgba(190,205,218,.5)"); /* shore rail */
    shoreBand(37,52,"#383d3a");           /* service strip by the road */
    /* planting beds broken into segments + pavement joints, so the
       waterfront never reads as one flat green band */
    for(var sb=-640;sb<760;sb+=34){
      var shb=detailHash(sb*1.7,3);
      g.fillStyle=shb>0.5?"rgba(20,34,24,.55)":"rgba(52,66,54,.4)";
      g.beginPath();
      g.moveTo(X(seaShoreX(sb)+16),Y(sb));
      g.lineTo(X(seaShoreX(sb+30)+16),Y(sb+30));
      g.lineTo(X(seaShoreX(sb+30)+24),Y(sb+30));
      g.lineTo(X(seaShoreX(sb)+24),Y(sb));
      g.closePath();g.fill();
      g.strokeStyle="rgba(16,20,24,.5)";g.lineWidth=Math.max(1,0.8*k);
      g.beginPath();
      g.moveTo(X(seaShoreX(sb)+6),Y(sb));
      g.lineTo(X(seaShoreX(sb)+17),Y(sb));g.stroke();
    }
    for(var ty3=-620;ty3<750;ty3+=26){
      var th4=detailHash(ty3*1.3,7);
      if(th4<0.25)continue;
      var tx3=seaShoreX(ty3)+19+th4*6;
      for(var lb2=0;lb2<4;lb2++){
        var lh2=detailHash(ty3+lb2*13,lb2*7);
        g.fillStyle=lb2?"rgba(30,58,38,.95)":"rgba(22,44,30,.95)";
        g.beginPath();
        g.arc(X(tx3+(lh2-0.5)*9),Y(ty3+(detailHash(lb2,ty3)-0.5)*12),
          (3.4+lh2*2.6)*k,0,7);g.fill();
      }
      if(th4>0.72){ /* promenade lamp */
        g.fillStyle="rgba(255,220,160,.9)";
        g.beginPath();g.arc(X(seaShoreX(ty3)+12),Y(ty3),Math.max(1.2,1.1*k),0,7);g.fill();
      }
    }
    /* riprap + foam softening the hard shoreline */
    g.strokeStyle="rgba(120,130,138,.5)";g.lineWidth=Math.max(1.4,2.6*k);
    g.beginPath();
    for(var sy3=-640;sy3<=760;sy3+=40){
      var sx3=seaShoreX(sy3)+3;
      if(sy3===-640)g.moveTo(X(sx3),Y(sy3));else g.lineTo(X(sx3),Y(sy3));
    }
    g.stroke();
    g.strokeStyle="rgba(190,225,245,.22)";g.lineWidth=Math.max(1,1.6*k);
    g.beginPath();
    for(var sy4=-640;sy4<=760;sy4+=40){
      var sx4=seaShoreX(sy4)-3.5;
      if(sy4===-640)g.moveTo(X(sx4),Y(sy4));else g.lineTo(X(sx4),Y(sy4));
    }
    g.stroke();
  }
  /* Buildings: deep-blue near-black rooftops (aerial-night reference).
     Parapet rim, inset roof panels, AC units, a rare helipad/skylight,
     and a dotted band of warm lit windows just inside the footprint
     edge, so facades glow without turning the roof into confetti.
     All pre-rendered once; the chase never pays for this detail. */
  var bAng=(currentMap&&currentMap.buildingAngle)||0;
  var helipadSpots=[];
  var buildingBoxes=(d.buildings||[]).map(function(bd){
    var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(var i=0;i+1<bd[0].length;i+=2){
      x0=Math.min(x0,bd[0][i]);x1=Math.max(x1,bd[0][i]);
      y0=Math.min(y0,bd[0][i+1]);y1=Math.max(y1,bd[0][i+1]);
    }
    return {box:[x0,y0,x1,y1],flat:bd[0]};
  });
  function insideBuilding(x,y,pad){
    pad=pad||0;
    for(var i=0;i<buildingBoxes.length;i++){
      var bb2=buildingBoxes[i].box;
      if(x<bb2[0]-pad||x>bb2[2]+pad||y<bb2[1]-pad||y>bb2[3]+pad)continue;
      if(pointInFlat(x,y,buildingBoxes[i].flat))return true;
    }
    return false;
  }
  /* Lamps first: facade bounce (below) needs lamp direction, and the
     pools are shadow-cut by the same buildings they bounce off. */
  var lamps=(d.lamps||[]).slice();
  if(lamps.length<(isIndia?175:110)){
    EDGES.forEach(function(e){
      var a=NODES[e.a],bb=NODES[e.b],len=e.len;
      var steps=Math.floor(len/(isIndia?30:40));
      for(var si=1;si<=steps;si++){
        var f=si/(steps+1),side=(e.i+si)%2?1:-1;
        var dx=bb.x-a.x,dy=bb.y-a.y,L=Math.hypot(dx,dy)||1;
        lamps.push([a.x+dx*f-dy/L*9.1*side,a.y+dy*f+dx/L*9.1*side]);
      }
    });
  }
  /* Draw a baked light pool with building shadows CUT out: render to
     a temp tile, punch each nearby footprint's shadow hull (corners
     projected away from the source) with destination-out, then blit.
     Hard shadow edge at the facade; nothing glows behind a building. */
  function shadowCutPool(lx,ly,radiusM,drawFn){
    var R=Math.ceil(radiusM*k)+2;
    var tile=document.createElement("canvas");
    tile.width=R*2;tile.height=R*2;
    var tc=tile.getContext("2d");
    drawFn(tc,R);
    tc.globalCompositeOperation="destination-out";
    tc.fillStyle="#000";
    (boxGrid[Math.floor(lx/140)+","+Math.floor(ly/140)]||[]).forEach(function(o){
      var bb2=o.box;
      if(lx<bb2[0]-radiusM-70||lx>bb2[2]+radiusM+70||
         ly<bb2[1]-radiusM-70||ly>bb2[3]+radiusM+70)return;
      var pts=[];
      for(var i=0;i+1<o.flat.length;i+=2){
        var vx=o.flat[i],vy=o.flat[i+1];
        pts.push([vx,vy]);
        var dx=vx-lx,dy=vy-ly,dl=Math.hypot(dx,dy)||1;
        var ext=Math.max(radiusM*1.9,dl+radiusM);
        pts.push([lx+dx/dl*ext,ly+dy/dl*ext]);
      }
      var hull=convexHull(pts);
      if(hull.length<3)return;
      tc.beginPath();
      hull.forEach(function(pt,i){
        var tx=R+(pt[0]-lx)*k,ty=R-(pt[1]-ly)*k;
        if(i===0)tc.moveTo(tx,ty);else tc.lineTo(tx,ty);
      });
      tc.closePath();
      /* 1-step penumbra: partial punch just outside the hard edge so
         buildings sit in the light instead of looking pasted on.
         Distance falloff lives in the pool gradient + facade bounce
         (bounce *= 1-d/62), so rims fade with lamp distance. */
      tc.save();tc.globalAlpha=0.45;tc.lineWidth=Math.max(2,3.2*k);
      tc.strokeStyle="#000";tc.stroke();tc.restore();
      tc.fill();
    });
    sctx.drawImage(tile,X(lx)-R,Y(ly)-R);
  }
  var lampCells={};
  lamps.forEach(function(l){
    var kk=Math.floor(l[0]/70)+","+Math.floor(l[1]/70);
    (lampCells[kk]=lampCells[kk]||[]).push(l);
  });
  function nearestLamp(x,y,maxD){
    var best=null,bd=maxD;
    var cx=Math.floor(x/70),cy=Math.floor(y/70);
    for(var gx=cx-1;gx<=cx+1;gx++)for(var gy=cy-1;gy<=cy+1;gy++){
      var list=lampCells[gx+","+gy]||[];
      for(var i=0;i<list.length;i++){
        var dd=Math.hypot(list[i][0]-x,list[i][1]-y);
        if(dd<bd){bd=dd;best=list[i];}
      }
    }
    return best?{x:best[0],y:best[1],d:bd}:null;
  }
  var boxGrid={};
  buildingBoxes.forEach(function(o){
    var x0=Math.floor((o.box[0]-90)/140),x1=Math.floor((o.box[2]+90)/140);
    var y0=Math.floor((o.box[1]-90)/140),y1=Math.floor((o.box[3]+90)/140);
    for(var gx=x0;gx<=x1;gx++)for(var gy=y0;gy<=y1;gy++){
      var kk=gx+","+gy;(boxGrid[kk]=boxGrid[kk]||[]).push(o);
    }
  });
  /* Filler rooftops: quiet procedural blocks only where OSM has no
     footprint, off-road, outside parks/water — sparse districts
     (Chennai) get the same dense night-city read as downtown. */
  {
    var realBoxes=buildingBoxes.map(function(o){
      return [o.box[0]-14,o.box[1]-14,o.box[2]+14,o.box[3]+14];
    });
    /* spatial buckets so the one-time filler pass stays fast on
       city switch: real-building boxes + road edges by 140m cell */
    var boxCells={},edgeCells={};
    function cellKey(cx3,cy3){return cx3+","+cy3;}
    realBoxes.forEach(function(rb2){
      var cx0=Math.floor(rb2[0]/140),cx1=Math.floor(rb2[2]/140);
      var cy0=Math.floor(rb2[1]/140),cy1=Math.floor(rb2[3]/140);
      for(var gx2=cx0;gx2<=cx1;gx2++)for(var gy2=cy0;gy2<=cy1;gy2++){
        var kk=cellKey(gx2,gy2);
        (boxCells[kk]=boxCells[kk]||[]).push(rb2);
      }
    });
    EDGES.forEach(function(e){
      var a=NODES[e.a],b2=NODES[e.b];
      var x0=Math.min(a.x,b2.x)-320,x1=Math.max(a.x,b2.x)+320;
      var y0=Math.min(a.y,b2.y)-320,y1=Math.max(a.y,b2.y)+320;
      var cx0=Math.floor(x0/140),cx1=Math.floor(x1/140);
      var cy0=Math.floor(y0/140),cy1=Math.floor(y1/140);
      for(var gx2=cx0;gx2<=cx1;gx2++)for(var gy2=cy0;gy2<=cy1;gy2++){
        var kk=cellKey(gx2,gy2);
        (edgeCells[kk]=edgeCells[kk]||[]).push(e);
      }
    });
    function fastDistToRoad(x,y){
      var list=edgeCells[cellKey(Math.floor(x/140),Math.floor(y/140))]||[];
      if(!list.length)return 340; /* beyond bucket range: distant filler */
      var best2=1e18;
      for(var i=0;i<list.length;i++){
        var e=list[i],a=NODES[e.a],b2=NODES[e.b];
        var dx=b2.x-a.x,dy=b2.y-a.y,L2=dx*dx+dy*dy||1;
        var t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/L2));
        var ex=x-(a.x+dx*t),ey=y-(a.y+dy*t),d2=ex*ex+ey*ey;
        if(d2<best2){best2=d2;if(best2<900)break;}
      }
      return Math.sqrt(best2);
    }
    var ca2=Math.cos(bAng),sa2=Math.sin(bAng);
    var bb=currentMap.bounds,diag2=Math.hypot(bb.maxX-bb.minX,bb.maxY-bb.minY);
    var fStep=isIndia?16.5:26;
    for(var fu=-diag2/2-340;fu<diag2/2+340;fu+=fStep)for(var fv=-diag2/2-340;fv<diag2/2+340;fv+=fStep){
      var fx=(bb.minX+bb.maxX)/2+fu*ca2-fv*sa2;
      var fy=(bb.minY+bb.maxY)/2+fu*sa2+fv*ca2;
      if(fx<bb.minX-225||fx>bb.maxX+225||fy<bb.minY-225||fy>bb.maxY+225)continue;
      var fh=detailHash(fx*1.31,fy*0.97);
      if(fh<(isIndia?0.002:0.03))continue;
      var dRoad2=fastDistToRoad(fx,fy);
      /* Low distant blocks to the frame edge (Chennai west, Toronto
         east of Yonge): never near a road (no LOS lie), fading with
         distance so far filler is ground texture, not fake towers. */
      if(dRoad2<30||dRoad2>(isIndia?540:470))continue;
      var blocked=false;
      var nearBoxes=boxCells[cellKey(Math.floor(fx/140),Math.floor(fy/140))]||[];
      for(var bi=0;bi<nearBoxes.length;bi++){
        var rb2=nearBoxes[bi];
        if(fx>rb2[0]&&fx<rb2[2]&&fy>rb2[1]&&fy<rb2[3]){blocked=true;break;}
      }
      if(blocked)continue;
      (d.parks||[]).forEach(function(pk){if(pointInFlat(fx,fy,pk[0]))blocked=true;});
      (d.water||[]).forEach(function(w){if(pointInFlat(fx,fy,w[0]))blocked=true;});
      if(blocked)continue;
      if(isSeattle&&fx<seaShoreX(fy)+46)continue; /* promenade, not filler */
      var fw=((isIndia?17:22)+fh*(isIndia?7:9))*k,
          fhh=((isIndia?16:20)+detailHash(fy,fx)*(isIndia?7:9))*k;
      /* Same material as real rooftops: value range, parapet rim,
         soft SE shadow. No cross-lines, no bright outline — filler
         must not read as blueprint next to real buildings. */
      var fFade=dRoad2>240?Math.max(0.45,1-(dRoad2-240)/420):1;
      bctx.save();bctx.translate(X(fx),Y(fy));bctx.rotate(-bAng);
      bctx.globalAlpha=fFade;
      bctx.fillStyle="rgba(4,8,16,.46)";
      bctx.fillRect(-fw/2+(2+fh*6)*k,-fhh/2+(3+fh*8)*k,fw,fhh);
      bctx.fillStyle="rgba(36,44,58,.9)"; /* SE wall plane */
      bctx.fillRect(-fw/2+2*k,-fhh/2+3*k,fw,fhh);
      var fRoof=SAT.roofs[Math.floor(fh*97)%SAT.roofs.length];
      bctx.fillStyle=desatHex(fRoof,isIndia?0.2:(currentTheme&&currentTheme.id==="seattle"?0.24:0.44),0.6+fh*0.3);
      bctx.fillRect(-fw/2,-fhh/2,fw,fhh);
      bctx.fillStyle="rgba(190,215,250,.06)";
      bctx.fillRect(-fw/2,-fhh/2,fw,fhh*0.4);
      /* inset roof panel, solid, like real penthouse props */
      if(fh>0.42){ /* inset volume, position/size seeded per block */
        var fpx=(detailHash(fx*1.9,fy)-0.5)*fw*0.34;
        var fpy=(detailHash(fy*1.7,fx)-0.5)*fhh*0.34;
        var fpw=fw*(0.3+fh*0.3),fph=fhh*(0.26+detailHash(fx,fy*3)*0.3);
        bctx.fillStyle="rgba(4,7,13,.35)";
        bctx.fillRect(fpx-fpw/2+1.5*k,fpy-fph/2+2*k,fpw,fph);
        bctx.fillStyle=desatHex(fRoof,isIndia?0.16:0.34,0.78+fh*0.3);
        bctx.fillRect(fpx-fpw/2,fpy-fph/2,fpw,fph);
        bctx.fillStyle="rgba(255,255,255,.08)";
        bctx.fillRect(fpx-fpw/2,fpy-fph/2,fpw,Math.max(1,1.2*k));
        if(fh>0.78){ /* small vent cylinder beside the volume */
          bctx.fillStyle="rgba(150,160,172,.9)";
          bctx.beginPath();
          bctx.arc(fpx+fpw*0.62,fpy+fph*0.3,Math.max(1.2,1.5*k),0,7);bctx.fill();
          bctx.fillStyle="rgba(30,38,48,.8)";
          bctx.beginPath();
          bctx.arc(fpx+fpw*0.62,fpy+fph*0.3,Math.max(0.7,0.8*k),0,7);bctx.fill();
        }
      }
      bctx.strokeStyle="rgba(4,7,13,.7)";bctx.lineWidth=Math.max(1.3,1.6*k);
      bctx.strokeRect(-fw/2,-fhh/2,fw,fhh);
      bctx.strokeStyle="rgba(170,200,240,.16)";bctx.lineWidth=Math.max(1,1.1*k);
      bctx.strokeRect(-fw/2,-fhh/2,fw,fhh);
      if(fh>(isIndia?0.24:0.38)){ /* low filler: two window rows + a side column,
                      inhabited read, never a lit rim */
        for(var fwr=0;fwr<2;fwr++)for(var fwi=0;fwi<5;fwi++){
          var fh2=detailHash(fx+fwi*13+fwr*7,fy-fwi*7-fwr*11);
          if(fh2<0.55)continue;
          bctx.fillStyle="rgba(255,205,130,"+(0.12+fh2*0.18)+")";
          bctx.fillRect(-fw/2+(3.5+fwi*4.2)*k,
            fhh/2-(3.8+fwr*2.8)*k,1.9*k,1.3*k);
        }
        for(var fwi2=0;fwi2<3;fwi2++){
          var fh3=detailHash(fx-fwi2*9,fy+fwi2*15);
          if(fh3<0.48)continue;
          bctx.fillStyle="rgba(255,205,130,"+(0.15+fh3*0.2)+")";
          bctx.fillRect(fw/2-3.6*k,-fhh/2+(3.5+fwi2*4.4)*k,1.6*k,2.4*k);
        }
      }
      /* bounce: warm rim on the filler side facing the nearest lamp,
         opposite sides stay dark */
      var nl=nearestLamp(fx,fy,58);
      if(nl){
        var ddx=(nl.x-fx)*k,ddy=-(nl.y-fy)*k;
        var ca3=Math.cos(bAng),sa3=Math.sin(bAng);
        var llx=ca3*ddx-sa3*ddy,lly=sa3*ddx+ca3*ddy;
        var bAlpha=0.2*(1-nl.d/58)*fFade;
        bctx.fillStyle="rgba(255,190,100,"+bAlpha+")";
        if(Math.abs(llx)>Math.abs(lly))
          bctx.fillRect(llx>0?fw/2-2.2*k:-fw/2,-fhh/2,2.2*k,fhh);
        else
          bctx.fillRect(-fw/2,lly>0?fhh/2-2.2*k:-fhh/2,fw,2.2*k);
      }
      bctx.restore();
    }
  }
  (d.buildings||[]).forEach(function(bd){
    var flat=bd[0],levels=bd[1]||0;
    var cx=0,cy=0,n=flat.length/2;
    if(isSeattle){
      var tcx=0,tcy=0;
      for(var wi=0;wi+1<flat.length;wi+=2){tcx+=flat[wi];tcy+=flat[wi+1];}
      if(tcx/n<seaShoreX(tcy/n)+4)return; /* pier shed: dynamic pier owns it */
    }
    var bx0=1e9,bx1=-1e9,by0=1e9,by1=-1e9;
    for(var i=0;i+1<flat.length;i+=2){
      cx+=flat[i];cy+=flat[i+1];
      bx0=Math.min(bx0,flat[i]);bx1=Math.max(bx1,flat[i]);
      by0=Math.min(by0,flat[i+1]);by1=Math.max(by1,flat[i+1]);
    }
    cx/=n;cy/=n;
    var bw=bx1-bx0,bh=by1-by0,h=detailHash(cx,cy);
    var tall=Math.min(1,levels/14);
    /* soft shadow: two baked offsets, consistent SE direction,
       grows with height (no per-frame shadowBlur anywhere) */
    var shX=2+Math.min(19,levels*0.88),shY=3+Math.min(25,levels*1.12);
    [[0.34,0.36],[0.67,0.23],[1,0.14]].forEach(function(st){
      bctx.save();bctx.translate(shX*st[0]*k,shY*st[0]*k);
      poly(bctx,flat,"rgba(4,8,16,"+st[1]+")");bctx.restore();
    });
    /* rooftop: cool near-black, per-building value/hue variation,
       diagonal gradient = faked bevel light (normal-map equivalent) */
    var warm=h>0.78?4:0;
    /* Chennai: lift roof value + warmth against the darker ground so
       roof-to-street separation matches downtown Seattle. */
    var tint=((currentTheme&&currentTheme.roofTint)||[0,0,0]).map(function(v){return v*2.6;});
    var roofBase=SAT.roofs[Math.floor(h*97)%SAT.roofs.length];
    var desat=isIndia?0.2:(currentTheme&&currentTheme.id==="seattle"?0.28:0.46);
    /* height shading: tall roofs catch more sky, low roofs sit dark */
    var roofF=0.6+h*0.32+tall*0.18;
    /* luminance cap: pale bases (white/tan roofs) must not blow out
       into blank slabs under the lamp grade */
    var rbN=parseInt(roofBase.slice(1),16);
    var rbLum=0.299*((rbN>>16)&255)+0.587*((rbN>>8)&255)+0.114*(rbN&255);
    if(rbLum>150)roofF*=0.64;else if(rbLum>122)roofF*=0.79; /* no blank beige slabs */
    if(bw*bh>2200&&rbLum>105)roofF*=0.86;
    /* Facade extrusion: the roof plane sits offset NW of the footprint
       base, SE/SW walls show as shaded planes with window ticks.
       Height from OSM levels, capped so towers never swallow streets
       (road corridor punch below trims any overhang). */
    var exO=1.1+Math.min(6.2,levels*0.3),eyO=-(1.5+Math.min(7.8,levels*0.4));
    if(levels>=2)for(var fe=0;fe+1<flat.length;fe+=2){
      var fx1=flat[fe],fy1=flat[fe+1];
      var fx2=flat[(fe+2)%flat.length],fy2=flat[(fe+3)%flat.length];
      var fdx=fx2-fx1,fdy=fy2-fy1,flen=Math.hypot(fdx,fdy)||1;
      var fnx=fdy/flen,fny=-fdx/flen;
      var fmx=(fx1+fx2)/2,fmy=(fy1+fy2)/2;
      if((fmx+fnx-cx)*(fmx-cx)+(fmy+fny-cy)*(fmy-cy)<0){fnx=-fnx;fny=-fny;}
      var facing=(fnx*exO+fny*eyO)/(Math.hypot(exO,eyO)||1);
      if(facing<0.12||flen<6)continue;
      var southness=Math.max(0,-fny),eastness=Math.max(0,fnx);
      bctx.beginPath();
      bctx.moveTo(X(fx1),Y(fy1));bctx.lineTo(X(fx2),Y(fy2));
      bctx.lineTo(X(fx2+exO),Y(fy2+eyO));bctx.lineTo(X(fx1+exO),Y(fy1+eyO));
      bctx.closePath();
      bctx.fillStyle=southness>eastness?
        "rgba(58,50,48,.92)":"rgba(34,42,56,.92)";
      bctx.fill();
      if(levels>=4){ /* window ticks on the wall plane */
        var wsteps=Math.floor(flen/4.2);
        for(var wst2=0;wst2<wsteps;wst2++){
          var wf2=(wst2+0.5)/Math.max(1,wsteps);
          var wpx2=fx1+fdx*wf2,wpy2=fy1+fdy*wf2;
          for(var wrow=0;wrow<2;wrow++){
            var wt=0.34+wrow*0.34;
            var wh2=detailHash(wpx2*1.9+wrow*17,wpy2*1.5-wrow*11);
            if(wh2<0.42)continue;
            bctx.fillStyle=wh2>0.86?"rgba(190,224,255,.5)":
              "rgba(255,205,130,"+(0.22+wh2*0.3)+")";
            bctx.fillRect(X(wpx2+exO*wt)-1.1*k,Y(wpy2+eyO*wt)-0.7*k,
              2.2*k,1.4*k);
          }
        }
      }
    }
    var roofGrad=bctx.createLinearGradient(X(bx0),Y(by1),X(bx1),Y(by0));
    roofGrad.addColorStop(0,desatHex(roofBase,desat,roofF*1.16));
    roofGrad.addColorStop(0.55,desatHex(roofBase,desat,roofF));
    roofGrad.addColorStop(1,desatHex(roofBase,desat,roofF*0.8));
    poly(bctx,flat,roofGrad);
    bctx.save();
    bctx.beginPath();
    for(var pi=0;pi+1<flat.length;pi+=2){
      if(pi===0)bctx.moveTo(X(flat[pi]),Y(flat[pi+1]));
      else bctx.lineTo(X(flat[pi]),Y(flat[pi+1]));
    }
    bctx.closePath();bctx.clip();
    /* value-noise patches: large soft light/dark mottling so no roof
       is one flat slab (the satellite read is mostly this) */
    var patches2=Math.max(4,Math.min(14,Math.round(bw*bh/480)));
    for(var pa=0;pa<patches2;pa++){
      var ph3=detailHash(cx+pa*41,cy-pa*29);
      var pw2=(9+ph3*17)*k,phh=(7+detailHash(pa,cx)*13)*k;
      bctx.fillStyle=ph3>0.52?"rgba(255,255,255,.05)":"rgba(0,0,0,.08)";
      bctx.beginPath();
      bctx.ellipse(X(bx0+detailHash(pa*7,cy)*bw),Y(by0+detailHash(cx,pa*11)*bh),
        pw2,phh,ph3*3,0,7);
      bctx.fill();
    }
    /* R4 roof material: per-building noise phase (two scales) so no
       two roofs share a texture, plus ponding/stain weathering */
    noiseOverlay(bctx,X(bx0),Y(by1),bw*k,bh*k,88,k,
      1+Math.floor(h*3),52,0.52,cx%61,cy%47);
    noiseOverlay(bctx,X(bx0),Y(by1),bw*k,bh*k,30,k,
      21+Math.floor(h*3),44,0.36,cy%37,cx%29);
    if(levels<=16&&bw*bh>500){
      var ponds=Math.floor(detailHash(cx*7,cy*3)*3.4);
      for(var pd2=0;pd2<ponds;pd2++){
        var pdh=detailHash(cx+pd2*43,cy-pd2*31);
        bctx.fillStyle="rgba(24,40,58,.34)"; /* ponded water */
        bctx.beginPath();
        bctx.ellipse(X(bx0+(0.2+pdh*0.6)*bw),
          Y(by0+(0.2+detailHash(pd2,cx)*0.6)*bh),
          (5+pdh*9)*k,(3.4+pdh*5)*k,pdh*3,0,7);
        bctx.fill();
        bctx.fillStyle="rgba(170,210,245,.10)";
        bctx.beginPath();
        bctx.ellipse(X(bx0+(0.2+pdh*0.6)*bw)-1.4*k,
          Y(by0+(0.2+detailHash(pd2,cx)*0.6)*bh)-1.2*k,
          (3+pdh*5)*k,(1.8+pdh*2.6)*k,pdh*3,0,7);
        bctx.fill();
      }
      for(var st3=0;st3<3;st3++){ /* rust/dirt streaks */
        var sth=detailHash(cx*3+st3*19,cy*5-st3*13);
        if(sth<0.45)continue;
        bctx.fillStyle=sth>0.8?"rgba(96,64,40,.16)":"rgba(8,12,18,.18)";
        bctx.save();
        bctx.translate(X(bx0+sth*bw),Y(by0+detailHash(st3,cy)*bh));
        bctx.rotate(sth*3.1);
        bctx.fillRect(-(4+sth*7)*k,-0.9*k,(8+sth*14)*k,1.8*k);
        bctx.restore();
      }
    }
    /* parapet: deep inner shadow band + pale cap line just inside,
       plus an SE inner shadow so the tray has a lit and a dark side */
    var parW=5.5+h*6.5; /* parapet depth varies per building */
    poly(bctx,flat,null,"rgba(0,0,0,"+(0.34+h*0.2)+")",Math.max(2.4,parW*k));
    bctx.save();bctx.translate(1.4*k,1.8*k);
    poly(bctx,flat,null,"rgba(0,0,0,.24)",Math.max(2,(parW*0.62)*k));
    bctx.restore();
    if(h>0.22) /* some roofs have no pale cap; some metal coping */
      poly(bctx,flat,null,h>0.82?"rgba(214,228,242,.34)":"rgba(230,238,248,.16)",
        Math.max(1,(h>0.82?2.8:1.9)*k));
    /* procedural grain: seeded speckle, matte roughness variation */
    var grainStep=Math.max(4.5,Math.sqrt(Math.max(60,bw*bh))/13);
    for(var gx4=bx0;gx4<bx1;gx4+=grainStep)
      for(var gy4=by0;gy4<by1;gy4+=grainStep){
        var gh2=detailHash(gx4*1.9,gy4*1.4);
        if(gh2<0.4)continue;
        /* independent x/y jitter: shared offset tiled as diamonds */
        var gjx=detailHash(gy4*2.3,gx4*0.7)*grainStep*0.9;
        var gjy=detailHash(gx4*0.9,gy4*2.9)*grainStep*0.9;
        bctx.fillStyle=gh2>0.75?"rgba(255,255,255,.07)":"rgba(0,0,0,.13)";
        bctx.fillRect(X(gx4+gjx),Y(gy4+gjy),
          Math.max(1,(1+gh2*1.3)*k),Math.max(1,(0.8+gh2)*k));
      }
    /* roof material by hash class: membrane seams / standing-seam
       metal / gravel (grain only) / panel grid / India tile rows.
       Feature scale is metres, like the reference aerials. */
    if(bw*bh>380){
      bctx.save();bctx.translate(X(cx),Y(cy));bctx.rotate(-bAng);
      var diag=Math.hypot(bw,bh);
      var mat=h<0.3?"membrane":(h<0.52?"seam":(h<0.68?"gravel":"panel"));
      if(levels>=12&&h>0.42)mat="glass";       /* tower curtain wall */
      else if(levels<=6&&h>0.84)mat="green";   /* planted roof */
      else if(bw*bh>1500&&levels<=10&&h>0.6&&h<=0.72)mat="solar";
      if(isIndia&&h>=0.58&&h<0.86)mat="tile";
      var seamStep=mat==="membrane"?12:(mat==="seam"?4.6:
        (mat==="tile"?2.3:(mat==="glass"?6:16)));
      if(mat==="glass"){ /* desaturated blue-grey curtain, weak sheen */
        var gg=bctx.createLinearGradient(-diag/2*k,-diag/2*k,diag/2*k,diag/2*k);
        gg.addColorStop(0,"rgba(78,98,118,.34)");
        gg.addColorStop(0.45,"rgba(52,70,92,.4)");
        gg.addColorStop(0.62,"rgba(112,138,162,.26)");
        gg.addColorStop(1,"rgba(46,60,78,.34)");
        bctx.fillStyle=gg;bctx.fillRect(-diag/2*k,-diag/2*k,diag*k,diag*k);
      }else if(mat==="green"){
        bctx.fillStyle="rgba(36,48,40,.26)";
        bctx.fillRect(-diag/2*k,-diag/2*k,diag*k,diag*k);
        for(var gp=0;gp<16;gp++){
          var gh3=detailHash(cx+gp*23,cy-gp*19);
          bctx.fillStyle=gh3>0.55?"rgba(46,58,48,.15)":"rgba(32,44,38,.18)";
          bctx.beginPath();
          bctx.arc((gh3-0.5)*bw*0.86*k,(detailHash(gp,cy)-0.5)*bh*0.86*k,
            (4+gh3*8)*k,0,7);bctx.fill();
        }
      }else if(mat==="solar"){ /* panel rows, tilted south */
        for(var sr2=-diag/2+8;sr2<diag/2-8;sr2+=9)
          for(var sc2=-diag/2+8;sc2<diag/2-8;sc2+=13){
            if(detailHash(sc2+cx,sr2+cy)<0.24)continue;
            bctx.fillStyle="rgba(30,54,88,.52)";
            bctx.fillRect(sc2*k,sr2*k,11*k,6.4*k);
            bctx.fillStyle="rgba(150,200,245,.18)";
            bctx.fillRect(sc2*k,sr2*k,11*k,1.6*k);
          }
      }
      if(mat!=="gravel"&&mat!=="green"&&mat!=="solar"){
        bctx.strokeStyle=mat==="tile"?"rgba(40,18,10,.18)":
          (mat==="glass"?"rgba(14,30,52,.3)":"rgba(8,12,20,.21)");
        bctx.lineWidth=Math.max(1,0.7*k);
        var seamPhase=(h*7.3%1)*seamStep; /* per-building phase */
        bctx.beginPath();
        for(var gx=-diag/2-seamPhase;gx<diag/2;gx+=seamStep){
          bctx.moveTo(gx*k,-diag/2*k);bctx.lineTo(gx*k,diag/2*k);
        }
        if(mat==="membrane"||mat==="panel"||mat==="tile"||mat==="glass")
          for(var gy=-diag/2-seamPhase*0.7;gy<diag/2;gy+=seamStep*(mat==="tile"?2.6:1)){
            bctx.moveTo(-diag/2*k,gy*k);bctx.lineTo(diag/2*k,gy*k);
          }
        bctx.stroke();
        bctx.strokeStyle="rgba(255,255,255,.075)";
        bctx.beginPath();
        for(var gx2=-diag/2-seamPhase+seamStep/2;gx2<diag/2;gx2+=seamStep){
          bctx.moveTo(gx2*k,-diag/2*k);bctx.lineTo(gx2*k,diag/2*k);
        }
        bctx.stroke();
      }
      if(mat==="gravel"){ /* dense aggregate speckle */
        for(var gv=0;gv<Math.min(220,bw*bh/14);gv++){
          var gvh=detailHash(cx+gv*29,cy-gv*17);
          bctx.fillStyle=gvh>0.55?"rgba(235,240,248,.13)":"rgba(6,10,16,.2)";
          bctx.fillRect((gvh-0.5)*bw*0.92*k,
            (detailHash(gv,cy)-0.5)*bh*0.92*k,
            Math.max(1,0.9*k),Math.max(1,0.8*k));
        }
      }
      if(mat==="membrane"){ /* repair patches, tar seams */
        for(var rp4=0;rp4<4;rp4++){
          var rph2=detailHash(cx*5+rp4*37,cy*3-rp4*23);
          if(rph2<0.35)continue;
          bctx.fillStyle=rph2>0.7?"rgba(255,255,255,.07)":"rgba(5,8,14,.17)";
          bctx.fillRect((rph2-0.5)*bw*0.7*k,
            (detailHash(rp4,cx)-0.5)*bh*0.7*k,
            (7+rph2*10)*k,(5+rph2*7)*k);
        }
      }
      /* terrace / setback volume / tower crown (R4 P1-6): big roofs
         get a second form, not just furniture on a slab */
      if(bw*bh>1500&&levels>=3){
        var terH=detailHash(cx*11,cy*7);
        var tw2=bw*(0.42+terH*0.24),th2=bh*(0.4+detailHash(cy,cx*3)*0.24);
        var tx2=(detailHash(cx*3,cy)-0.5)*Math.max(6,bw-tw2-14);
        var ty2=(detailHash(cy*3,cx)-0.5)*Math.max(6,bh-th2-14);
        if(levels>=30){ /* stepped crown + antenna (Columbia Center read) */
          [[1,0],[0.72,1],[0.46,2]].forEach(function(step){
            var sw2=tw2*step[0],sh3=th2*step[0];
            bctx.fillStyle="rgba(4,7,13,.4)";
            bctx.fillRect((tx2-sw2/2+2)*k,(ty2-sh3/2+2.6)*k,sw2*k,sh3*k);
            bctx.fillStyle=desatHex(roofBase,desat,roofF*(1.04+step[1]*0.09));
            bctx.fillRect((tx2-sw2/2)*k,(ty2-sh3/2)*k,sw2*k,sh3*k);
            bctx.strokeStyle="rgba(190,214,240,.28)";
            bctx.lineWidth=Math.max(1,1.2*k);
            bctx.strokeRect((tx2-sw2/2)*k,(ty2-sh3/2)*k,sw2*k,sh3*k);
            bctx.fillStyle="rgba(255,205,130,.5)";
            for(var cw=0;cw<Math.floor(sw2/4);cw++){
              if(detailHash(cw*7+step[1],cx)<0.5)continue;
              bctx.fillRect((tx2-sw2/2+2+cw*4)*k,(ty2+sh3/2-2.2)*k,1.8*k,1.3*k);
            }
          });
          bctx.strokeStyle="rgba(220,235,250,.75)";
          bctx.lineWidth=Math.max(1,0.8*k);
          bctx.beginPath();
          bctx.moveTo(tx2*k,ty2*k);bctx.lineTo((tx2+7)*k,(ty2+9)*k);bctx.stroke();
          bctx.fillStyle="rgba(255,90,80,.95)";
          bctx.beginPath();bctx.arc(tx2*k,ty2*k,Math.max(1.3,1.1*k),0,7);bctx.fill();
        }else if(terH>0.68){ /* planted terrace deck */
          bctx.fillStyle="rgba(4,7,13,.36)";
          bctx.fillRect((tx2-tw2/2+1.8)*k,(ty2-th2/2+2.4)*k,tw2*k,th2*k);
          bctx.fillStyle="#52463a";
          bctx.fillRect((tx2-tw2/2)*k,(ty2-th2/2)*k,tw2*k,th2*k);
          bctx.fillStyle="rgba(20,14,8,.35)";
          for(var plank=2;plank<tw2-1;plank+=2.6)
            bctx.fillRect((tx2-tw2/2+plank)*k,(ty2-th2/2)*k,0.4*k,th2*k);
          for(var pl2=0;pl2<7;pl2++){ /* planters + shrubs */
            var plh=detailHash(cx+pl2*31,cy-pl2*19);
            var plx=tx2-tw2/2+4+plh*(tw2-8),ply=ty2-th2/2+4+detailHash(pl2,cx)*(th2-8);
            bctx.fillStyle="#3e3428";
            bctx.fillRect((plx-2.6)*k,(ply-1.6)*k,5.2*k,3.2*k);
            bctx.fillStyle=plh>0.5?"rgba(52,92,56,.95)":"rgba(36,70,44,.95)";
            bctx.beginPath();bctx.arc(plx*k,ply*k,(2+plh*1.6)*k,0,7);bctx.fill();
          }
          bctx.strokeStyle="rgba(230,220,200,.3)";
          bctx.lineWidth=Math.max(1,0.9*k);
          bctx.strokeRect((tx2-tw2/2)*k,(ty2-th2/2)*k,tw2*k,th2*k);
        }else{ /* setback upper volume with window band */
          bctx.fillStyle="rgba(4,7,13,.4)";
          bctx.fillRect((tx2-tw2/2+2)*k,(ty2-th2/2+2.6)*k,tw2*k,th2*k);
          bctx.fillStyle=desatHex(roofBase,desat,roofF*1.1);
          bctx.fillRect((tx2-tw2/2)*k,(ty2-th2/2)*k,tw2*k,th2*k);
          noiseOverlay(bctx,(tx2-tw2/2)*k,(ty2-th2/2)*k,tw2*k,th2*k,
            64,k,17,48,0.42,cx%43,cy%31);
          bctx.strokeStyle="rgba(190,214,240,.24)";
          bctx.lineWidth=Math.max(1,1.3*k);
          bctx.strokeRect((tx2-tw2/2)*k,(ty2-th2/2)*k,tw2*k,th2*k);
          bctx.fillStyle="rgba(255,205,130,.55)";
          for(var sw3=0;sw3<Math.floor(tw2/3.8);sw3++){
            if(detailHash(sw3*11,cx+cy)<0.45)continue;
            bctx.fillRect((tx2-tw2/2+2+sw3*3.8)*k,(ty2+th2/2-2.4)*k,2*k,1.4*k);
          }
        }
      }
      /* huge roofs subdivide into inset panels: form, not clutter */
      if(bw*bh>2200){
        for(var rp3=0;rp3<3;rp3++){
          var rph=detailHash(cx+rp3*53,cy-rp3*37);
          var rpw=bw*(0.3+rph*0.24)*k,rphh=bh*(0.3+detailHash(rp3,cx)*0.24)*k;
          var rpx=(detailHash(cx*1.7,rp3*23)-0.5)*Math.max(10,bw-44)*k;
          var rpy=(detailHash(cy*1.3,rp3*29)-0.5)*Math.max(10,bh-44)*k;
          bctx.fillStyle=rph>0.5?"rgba(255,255,255,.05)":"rgba(0,0,0,.1)";
          bctx.fillRect(rpx-rpw/2,rpy-rphh/2,rpw,rphh);
          bctx.strokeStyle="rgba(0,0,0,.3)";bctx.lineWidth=Math.max(1,1.6*k);
          bctx.strokeRect(rpx-rpw/2,rpy-rphh/2,rpw,rphh);
          bctx.strokeStyle="rgba(230,238,248,.12)";
          bctx.beginPath();
          bctx.moveTo(rpx-rpw/2,rpy-rphh/2);bctx.lineTo(rpx+rpw/2,rpy-rphh/2);
          bctx.stroke();
        }
      }
      /* penthouse / AC props (R4 P1-6): count scaled to footprint,
         clustered near the core, bimodal sizes (big plant + small
         vents), fan cylinders and duct runs. No identical stamp. */
      var area=bw*bh;
      var units=area>5200?9:(area>3200?7:(area>1800?5:(area>950?3:
        (area>480?2:(area>300?1:0)))));
      units=Math.max(0,units+Math.floor(detailHash(cx*3,cy*7)*3)-1);
      if(detailHash(cx*13,cy*17)<0.14)units=0; /* some roofs bare */
      var coreX=(detailHash(cx*1.3,cy)-0.5)*Math.max(6,bw*0.36);
      var coreY=(detailHash(cy*1.1,cx)-0.5)*Math.max(6,bh*0.36);
      var unitPts=[];
      for(var ui=0;ui<units;ui++){
        var uh=detailHash(cx+ui*31,cy-ui*17);
        if(uh<0.1)continue;
        var spread=ui<2?0.16:0.42; /* first units hug the core */
        var ux=(coreX+(detailHash(cx*1.3,ui*19)-0.5)*bw*spread)*k;
        var uy=(coreY+(detailHash(cy*1.1,ui*13)-0.5)*bh*spread)*k;
        ux=Math.max(-bw*0.42*k,Math.min(bw*0.42*k,ux));
        uy=Math.max(-bh*0.42*k,Math.min(bh*0.42*k,uy));
        unitPts.push([ux,uy]);
        var big=uh>0.62;
        if(uh>0.86){ /* fan cylinder: concentric rings + blades */
          var fr=(2.2+uh*1.8)*k;
          bctx.fillStyle="rgba(4,7,13,.36)";
          bctx.beginPath();bctx.arc(ux+1.4*k,uy+1.8*k,fr,0,7);bctx.fill();
          bctx.fillStyle=desatHex("#8b939c",0.3,0.62+uh*0.2);
          bctx.beginPath();bctx.arc(ux,uy,fr,0,7);bctx.fill();
          bctx.strokeStyle="rgba(24,32,42,.55)";bctx.lineWidth=Math.max(1,0.7*k);
          [0.78,0.52].forEach(function(rr){
            bctx.beginPath();bctx.arc(ux,uy,fr*rr,0,7);bctx.stroke();});
          bctx.beginPath();
          for(var bl3=0;bl3<5;bl3++){
            var ba=bl3/5*Math.PI*2+uh*4;
            bctx.moveTo(ux,uy);
            bctx.lineTo(ux+Math.cos(ba)*fr*0.74,uy+Math.sin(ba)*fr*0.74);
          }
          bctx.stroke();
          bctx.fillStyle="rgba(240,248,255,.5)";
          bctx.beginPath();bctx.arc(ux-fr*0.3,uy-fr*0.34,fr*0.22,0,7);bctx.fill();
          continue;
        }
        var urot=(detailHash(ui*7,cx)-0.5)*0.14+
          (detailHash(cy,ui*3)>0.74?Math.PI/2:0);
        var uw=(big?5.5+uh*6:1.6+uh*2.6)*k;
        var uhh=(big?3.6+detailHash(ui,cx)*4.4:1.4+detailHash(ui,cx)*2)*k;
        bctx.save();bctx.translate(ux,uy);bctx.rotate(urot);
        bctx.fillStyle="rgba(4,7,13,.34)";
        bctx.fillRect(-uw/2+1.6*k,-uhh/2+2*k,uw,uhh);
        bctx.fillStyle=desatHex(uh>0.6?"#8a8478":"#767e88",0.34,0.5+uh*0.34);
        bctx.fillRect(-uw/2,-uhh/2,uw,uhh);
        if(big&&uh>0.74){ /* L-shaped plant: second wing */
          bctx.fillRect(-uw/2,uhh/2-uhh*0.34,uw*0.44,uhh*0.72);
          bctx.fillStyle="rgba(0,0,0,.18)";
          bctx.fillRect(-uw/2,uhh/2-uhh*0.34,uw*0.44,Math.max(1,1*k));
        }
        bctx.fillStyle="rgba(255,255,255,.09)";
        bctx.fillRect(-uw/2,-uhh/2,uw,Math.max(1,1.3*k));
        bctx.strokeStyle="rgba(180,205,240,.14)";
        bctx.lineWidth=Math.max(1,0.8*k);
        bctx.strokeRect(-uw/2,-uhh/2,uw,uhh);
        if(big){ /* louvre slats + pipe stub */
          bctx.fillStyle="rgba(18,24,34,.5)";
          for(var lv=0;lv<3;lv++)
            bctx.fillRect(-uw*0.32,-uhh*0.3+lv*uhh*0.24,uw*0.64,Math.max(1,0.7*k));
          bctx.beginPath();
          bctx.arc(uw*0.34,-uhh*0.24,Math.max(1,(0.7+uh*0.6)*k),0,7);bctx.fill();
        }
        bctx.restore();
      }
      /* duct run linking the core cluster */
      if(unitPts.length>2){
        bctx.strokeStyle="rgba(126,136,148,.45)";
        bctx.lineWidth=Math.max(1.1,1.25*k);bctx.lineCap="round";
        bctx.beginPath();
        bctx.moveTo(unitPts[0][0],unitPts[0][1]);
        for(var dp=1;dp<Math.min(4,unitPts.length);dp++){
          bctx.lineTo(unitPts[dp][0],unitPts[dp-1][1]); /* elbow */
          bctx.lineTo(unitPts[dp][0],unitPts[dp][1]);
        }
        bctx.stroke();
        bctx.strokeStyle="rgba(240,248,255,.22)";
        bctx.lineWidth=Math.max(1,0.6*k);
        bctx.beginPath();
        bctx.moveTo(unitPts[0][0],unitPts[0][1]-1*k);
        bctx.lineTo(unitPts[1][0],unitPts[0][1]-1*k);
        bctx.stroke();
      }
      bctx.restore();
    }
    /* Facade band: ONLY street-facing edges (midpoint near a road),
       at most two. A dim wall plane inside the footprint edge with a
       clustered window grid, luminance-capped so it never competes
       with cones/cars. No dotted perimeter, no windows on the roof. */
    var streetEdges=[];
    for(var ei=0;ei+1<flat.length;ei+=2){
      var ex1=flat[ei],ey1=flat[ei+1];
      var ex2=flat[(ei+2)%flat.length],ey2=flat[(ei+3)%flat.length];
      var elen=Math.hypot(ex2-ex1,ey2-ey1);
      if(elen<12)continue;
      var emx=(ex1+ex2)/2,emy=(ey1+ey2)/2;
      var erd=distToRoad(emx,emy);
      if(erd<30)streetEdges.push({x1:ex1,y1:ey1,x2:ex2,y2:ey2,len:elen,rd:erd});
    }
    streetEdges.sort(function(u,v){return u.rd-v.rd;});
    streetEdges.slice(0,2).forEach(function(se){
      var edx=se.x2-se.x1,edy=se.y2-se.y1;
      var toCx=cx-(se.x1+se.x2)/2,toCy=cy-(se.y1+se.y2)/2;
      var toCl=Math.hypot(toCx,toCy)||1;
      var nx=toCx/toCl,ny=toCy/toCl,band=3.4+Math.min(3.6,levels*0.28);
      var midX=(se.x1+se.x2)/2,midY=(se.y1+se.y2)/2;
      /* Bounce by lamp direction: the facade side facing a lamp picks
         up a warm rim gradient; a side facing away stays dark. */
      var lamp=nearestLamp(midX,midY,62),bounce=0;
      if(lamp&&lamp.d>1){
        var facing=((lamp.x-midX)/lamp.d)*(-nx)+((lamp.y-midY)/lamp.d)*(-ny);
        bounce=Math.max(0,facing)*Math.max(0,1-lamp.d/62);
      }
      se.bounce=bounce;
      /* wall plane: cool blue-grey facade, NOT a brown trim strip.
         Warm windows on a cool wall read as a window grid. */
      bctx.beginPath();
      bctx.moveTo(X(se.x1),Y(se.y1));bctx.lineTo(X(se.x2),Y(se.y2));
      bctx.lineTo(X(se.x2+nx*band),Y(se.y2+ny*band));
      bctx.lineTo(X(se.x1+nx*band),Y(se.y1+ny*band));
      bctx.closePath();
      bctx.fillStyle=bounce>0.03?"rgba(52,52,66,.66)":"rgba(26,34,50,.66)";
      bctx.fill();
      if(bounce>0.03){
        var bg2=bctx.createLinearGradient(X(midX),Y(midY),
          X(midX+nx*band),Y(midY+ny*band));
        bg2.addColorStop(0,"rgba(255,190,100,"+(0.42*bounce)+")");
        bg2.addColorStop(0.55,"rgba(255,170,80,"+(0.16*bounce)+")");
        bg2.addColorStop(1,"rgba(255,170,80,0)");
        bctx.fillStyle=bg2;bctx.fill();
      }
      bctx.strokeStyle=bounce>0.03?
        "rgba(255,205,130,"+(0.25+0.5*bounce)+")":"rgba(175,200,238,.1)";
      bctx.lineWidth=Math.max(1,(bounce>0.03?1.5:0.9)*k);
      bctx.beginPath();
      bctx.moveTo(X(se.x1),Y(se.y1));bctx.lineTo(X(se.x2),Y(se.y2));
      bctx.stroke();
      /* window grid: 2 rows minimum (1 row reads as dotted trim),
         3 on tall blocks; larger panes, clustered, luminance-capped */
      if(bounce<=0.03)return; /* unlit wall: no dotted trim */
      var rows=levels>=10?3:2;
      var steps=Math.floor(se.len/3.7);
      /* one transform per facade edge; panes in local metres */
      bctx.save();
      bctx.translate(X(se.x1),Y(se.y1));
      bctx.rotate(Math.atan2(-edy,edx));
      bctx.scale(k,k);
      var inw=(nx*edx+ny*edy)/se.len; /* inward along-edge component */
      var iny=(nx*(-edy)+ny*edx)/se.len; /* inward normal (screen y flip) */
      for(var wr=0;wr<rows;wr++){
        var inset=1.15+wr*1.55;
        for(var wst=0;wst<steps;wst++){
          var wf=(wst+0.5)/steps;
          var wpx=se.x1+edx*wf+nx*inset,wpy=se.y1+edy*wf+ny*inset;
          var wh=detailHash(wpx*1.7+wr*13,wpy*1.3-wr*7);
          if(detailHash(Math.floor(wst/3)*7.1,se.x1+se.y1)<0.14)continue;
          if(wh<0.46)continue; /* dark window */
          var wAlpha=Math.min(0.3,(0.17+tall*0.1)*(0.55+wh*0.65)*(wr?0.8:1)*(1+0.4*(se.bounce||0)));
          bctx.fillStyle=wh>0.88?
            "rgba(190,224,255,"+wAlpha+")":
            "rgba(255,"+(196+Math.round(wh*26))+",118,"+wAlpha+")";
          bctx.fillRect(se.len*wf+inw*inset-1.1,
            -iny*inset-0.7,2.2,1.4);
        }
      }
      bctx.restore();
    });
    /* rare skylight (cyan) or helipad on big tall roofs: at most ONE
       helipad per city, and it is painted out on Level 1 (below). */
    if(h>0.994&&bw>34&&bh>34){
      var sw=Math.min(11,bw*0.26)*k,sh2=Math.min(8.5,bh*0.24)*k;
      bctx.save();bctx.translate(X(cx),Y(cy));bctx.rotate(-bAng);
      var sky=bctx.createLinearGradient(-sw/2,-sh2/2,sw/2,sh2/2);
      sky.addColorStop(0,"rgba(110,200,255,.17)");
      sky.addColorStop(1,"rgba(40,110,200,.1)");
      bctx.fillStyle=sky;
      bctx.fillRect(-sw/2,-sh2/2,sw,sh2);
      bctx.strokeStyle="rgba(190,230,255,.26)";bctx.lineWidth=Math.max(1,0.9*k);
      bctx.strokeRect(-sw/2,-sh2/2,sw,sh2);
      bctx.beginPath();
      bctx.moveTo(-sw/2,-sh2/2);bctx.lineTo(sw/2,sh2/2);
      bctx.moveTo(sw/2,-sh2/2);bctx.lineTo(-sw/2,sh2/2);
      bctx.stroke();
      bctx.restore();
    }
    bctx.restore();
    /* parapet rim: light top edge, dark base line, restrained */
    poly(bctx,flat,null,"rgba(4,7,13,.7)",Math.max(1.3,1.6*k));
    poly(bctx,flat,null,"rgba(190,212,240,"+(0.13+tall*0.1)+")",
      Math.max(1,1.1*k));
  });
  /* Asphalt wear (street layer): wheel tracks, patches, grain.
     World-anchored, baked once; paint drawn later stays readable. */
  EDGES.forEach(function(e){
    var a=NODES[e.a],bb=NODES[e.b];
    var dx=bb.x-a.x,dy=bb.y-a.y,L=Math.hypot(dx,dy)||1;
    var ux=dx/L,uy=dy/L,pxn=-uy,pyn=ux;
    [-3.1,3.1].forEach(function(off){
      sctx.strokeStyle="rgba(0,0,0,.16)";
      sctx.lineWidth=Math.max(1,1.7*k);sctx.lineCap="round";
      sctx.beginPath();
      sctx.moveTo(X(a.x+pxn*off+ux*9),Y(a.y+pyn*off+uy*9));
      sctx.lineTo(X(bb.x+pxn*off-ux*9),Y(bb.y+pyn*off-uy*9));
      sctx.stroke();
    });
    var patches=Math.floor(L/55);
    for(var pi2=0;pi2<patches;pi2++){
      var ph2=detailHash(e.i*17+pi2*29,pi2*7-e.i);
      if(ph2<0.45)continue;
      var pf=0.15+ph2*0.7,poff=(ph2-0.5)*7;
      sctx.save();
      sctx.translate(X(a.x+dx*pf+pxn*poff),Y(a.y+dy*pf+pyn*poff));
      sctx.rotate(Math.atan2(-uy,ux));
      sctx.fillStyle=ph2>0.75?"rgba(200,215,240,.045)":"rgba(0,0,0,.13)";
      sctx.fillRect(-(4+ph2*5)*k,-(1.6+ph2*1.6)*k,
        (8+ph2*10)*k,(3.2+ph2*3.2)*k);
      sctx.restore();
    }
  });
  /* Lamp pools: STREET layer under buildings AND shadow-cut, so light
     stops hard at a facade and never reappears behind the building.
     The facade facing the lamp carries the bounce (above). */
  lamps.forEach(function(l){
    if(isSeattle&&l[0]<seaShoreX(l[1])+10)return; /* no lamps in the bay */
    if(insideBuilding(l[0],l[1],1))return; /* never inside a footprint */
    shadowCutPool(l[0],l[1],13.5,function(tc,R){
      var grad=tc.createRadialGradient(R,R,0,R,R,13.5*k);
      grad.addColorStop(0,"rgba(255,214,150,.15)");
      grad.addColorStop(0.45,"rgba(255,196,110,.055)");
      grad.addColorStop(1,"rgba(255,196,110,0)");
      tc.fillStyle=grad;
      tc.beginPath();tc.arc(R,R,13.5*k,0,7);tc.fill();
      tc.fillStyle="rgba(255,196,110,.07)";
      tc.fillRect(R-0.7*k,R,1.4*k,6*k);
    });
    sctx.fillStyle="#fff0c4";
    sctx.beginPath();sctx.arc(X(l[0]),Y(l[1]),Math.max(1.3,1.05*k),0,7);sctx.fill();
  });
  /* trees: real OSM first, procedural fill if sparse */
  var trees=(d.trees||[]).slice();
  if(trees.length<(isIndia?195:300)){
    EDGES.forEach(function(e){
      var a=NODES[e.a],bb=NODES[e.b];
      var dx=bb.x-a.x,dy=bb.y-a.y,L=Math.hypot(dx,dy)||1;
      var nTree=L>95?3:(L>55?2:1);
      for(var ti3=0;ti3<nTree;ti3++){
        if(detailHash(e.i*7+ti3*13,ti3)<0.3)continue;
        var f=(ti3+0.5)/nTree+(detailHash(e.i,ti3*7)-0.5)*0.14;
        var side=(e.i+ti3)%2?1:-1;
        trees.push([a.x+dx*f-dy/L*11.9*side,a.y+dy*f+dx/L*11.9*side]);
      }
    });
  }
  trees.forEach(function(tr){
    if(isSeattle&&tr[0]<seaShoreX(tr[1])+16)return; /* no trees in the bay */
    if(insideBuilding(tr[0],tr[1],2))return; /* canopy never on a roof */
    if(distToRoad(tr[0],tr[1])<9.6)return; /* never on the kerb/road */
    for(var ni2=0;ni2<NODES.length;ni2++)
      if(Math.hypot(NODES[ni2].x-tr[0],NODES[ni2].y-tr[1])<16)return;
    var th2=detailHash(tr[0],tr[1]);
    var tx=X(tr[0]),ty=Y(tr[1]),r=(3.4+th2*2.8)*k;
    /* planter pit: dark soil square the canopy sits in */
    t.fillStyle="rgba(26,22,18,.85)";
    t.fillRect(tx-2.5*k,ty-2.5*k,5*k,5*k);
    t.strokeStyle="rgba(190,205,220,.18)";t.lineWidth=Math.max(1,0.6*k);
    t.strokeRect(tx-2.5*k,ty-2.5*k,5*k,5*k);
    var tid=currentTheme?currentTheme.id:"";
    t.fillStyle="rgba(0,0,0,.42)";
    t.beginPath();t.ellipse(tx+r*0.3,ty+r*0.42,r*1.02,r*0.82,0.5,0,7);t.fill();
    if(tid==="dubai"||tid==="lasvegas"){ /* palm: radial fronds */
      t.strokeStyle=desatHex(satPal().veg,0.38,0.78);
      t.lineWidth=Math.max(1,1.15*k);t.lineCap="round";
      for(var fr=0;fr<8;fr++){
        var fa=fr/8*Math.PI*2+th2*2;
        t.beginPath();t.moveTo(tx,ty);
        t.quadraticCurveTo(tx+Math.cos(fa)*r*0.62,ty+Math.sin(fa)*r*0.62,
          tx+Math.cos(fa+0.35)*r*0.95,ty+Math.sin(fa+0.35)*r*0.95);
        t.stroke();
      }
      t.fillStyle=desatHex(satPal().veg,0.38,0.85);
      t.beginPath();t.arc(tx,ty,r*0.3,0,7);t.fill();
    }else{
      /* canopy cluster: 5 irregular lobes, dark base to lit NW top;
         conifer cities darker/tighter, Paris pollarded round */
      var conifer=(tid==="seattle"||tid==="toronto");
      var baseF=conifer?0.33:(tid==="paris"?0.8:0.64);
      for(var lb=0;lb<11;lb++){
        var lh=detailHash(tr[0]+lb*17,tr[1]-lb*13);
        var la=lh*Math.PI*2,ld=(lb===0?0:r*(0.3+lh*0.42));
        var lr=r*(lb===0?0.72:(0.3+lh*0.3));
        t.fillStyle=desatHex(satPal().veg,0.38,baseF+lh*0.5+(lb===0?0.12:0));
        t.beginPath();
        t.arc(tx+Math.cos(la)*ld,ty+Math.sin(la)*ld,lr,0,7);t.fill();
      }
      t.fillStyle=desatHex(satPal().veg,0.38,baseF+0.64);
      t.beginPath();t.arc(tx-r*0.3,ty-r*0.36,r*0.46,0,7);t.fill();
      t.fillStyle="rgba(0,0,0,.34)"; /* dark underside crescent */
      t.beginPath();t.arc(tx+r*0.24,ty+r*0.34,r*0.52,0.2,2.6);t.fill();
      /* leaf speckle */
      for(var sp=0;sp<11;sp++){
        var sh3=detailHash(tr[0]*3+sp*7,tr[1]*2-sp*5);
        t.fillStyle=sh3>0.6?"rgba(190,230,180,.16)":"rgba(0,0,0,.2)";
        t.beginPath();
        t.arc(tx+(sh3-0.5)*r*1.5,ty+(detailHash(sp,tr[0])-0.5)*r*1.5,
          Math.max(1,0.9*k),0,7);t.fill();
      }
      if(tid==="tokyo"&&th2>0.82){ /* rare cherry speckle */
        t.fillStyle="rgba(255,183,213,.5)";
        for(var ch=0;ch<5;ch++){
          var chh=detailHash(tr[0]+ch*23,tr[1]+ch*9);
          t.beginPath();
          t.arc(tx+(chh-0.5)*r*1.4,ty+(detailHash(ch,tr[1])-0.5)*r*1.4,
            Math.max(1.1,1.2*k),0,7);t.fill();
        }
      }
      t.fillStyle="rgba(255,205,130,.2)";
      t.beginPath();t.arc(tx+r*0.46,ty+r*0.36,r*0.15,0,7);t.fill();
    }
  });
  /* Parked cars at the curb: tiny, dim, real-scale background life
     like the reference aerials. Under cones/cars, never confused
     with police (no light bar, no cone, muted paint). */
  var parkedPaint=["#7c8794","#8a4a3c","#4c6a58","#9aa0a6","#44546e",
    "#77684e","#5c4a6e","#b8bcc0","#6e3a3a","#3a5a72"];
  EDGES.forEach(function(e){
    var a=NODES[e.a],bb=NODES[e.b],len=e.len;
    if(len<46)return;
    var dx=bb.x-a.x,dy=bb.y-a.y,L=Math.hypot(dx,dy)||1;
    var ux=dx/L,uy=dy/L,pxn=-uy,pyn=ux;
    var slots=Math.floor(len/13);
    for(var si=1;si<slots;si++){
      var ph=detailHash(e.i*31+si*7,si*17-e.i);
      if(ph<0.46)continue;
      var side=ph>0.76?1:-1;
      var f=(si+0.5)/(slots+0.5);
      if(f<0.14||f>0.86)continue; /* keep junctions clear */
      var poff=e.roadClass==="major"?6.3:4.7;
      var cxp=a.x+dx*f+pxn*poff*side,cyp=a.y+dy*f+pyn*poff*side;
      t.save();t.translate(X(cxp),Y(cyp));
      t.rotate(Math.atan2(-uy,ux)+(side<0?Math.PI:0));
      t.fillStyle="rgba(0,0,0,.4)";
      t.fillRect(-2.15*k+1.2,-0.95*k+1.6,4.3*k,1.9*k);
      t.fillStyle=parkedPaint[Math.floor(ph*97)%parkedPaint.length];
      t.globalAlpha=0.88;
      t.fillRect(-2.15*k,-0.95*k,4.3*k,1.9*k);
      t.globalAlpha=1;
      t.fillStyle="rgba(14,20,32,.9)";
      t.fillRect(-0.85*k,-0.74*k,1.7*k,1.48*k);
      t.fillStyle="rgba(255,240,200,.28)";
      t.fillRect(1.9*k,-0.7*k,0.4*k,0.4*k);
      t.fillRect(1.9*k,0.3*k,0.4*k,0.4*k);
      t.fillStyle="rgba(255,90,90,.26)";
      t.fillRect(-2.3*k,-0.7*k,0.35*k,0.4*k);
      t.fillRect(-2.3*k,0.3*k,0.35*k,0.4*k);
      t.restore();
    }
  });
  /* POI storefronts: neon bleed on the street layer, occluded by
     buildings like every other light. Rationed (hash gate), small,
     dim: a sign, never debris on a roof. */
  var neon=(currentTheme&&currentTheme.neon)||{};
  (d.pois||[]).forEach(function(poi){
    /* culture POIs are labelled in-world; a floating neon rect
       (Showbox pink) reads as debris, not a sign */
    if(isSeattle&&poi[2]==="culture")return;
    if(detailHash(poi[0]*1.3,poi[1]*0.9)<(currentTheme.id==="lasvegas"?0.05:0.25))return;
    var col=neon[poi[2]]||"#9fb0c6";
    var px=X(poi[0]),py=Y(poi[1]);
    shadowCutPool(poi[0],poi[1],currentTheme.id==="lasvegas"?13:9,function(tc,R){
      var glow=tc.createRadialGradient(R,R,0,R,R,7*k);
      glow.addColorStop(0,col+"55");
      glow.addColorStop(1,col+"00");
      tc.fillStyle=glow;
      tc.beginPath();tc.arc(R,R,7*k,0,7);tc.fill();
    });
    sctx.fillStyle="rgba(7,11,18,.85)";
    sctx.fillRect(px-5*k,py-2.2*k,10*k,4.4*k);
    sctx.fillStyle=col;
    sctx.globalAlpha=0.95;
    sctx.fillRect(px-4.4*k,py-1.4*k,8.8*k,2.8*k);
    sctx.globalAlpha=1;
  });
  /* traffic signals (visual only, no gameplay effect) */
  (d.signals||[]).forEach(function(sg){
    if(isSeattle&&sg[0]<seaShoreX(sg[1])+14)return; /* no lights in the bay */
    var sx=X(sg[0]),sy=Y(sg[1]);
    t.fillStyle="rgba(8,11,16,.85)";
    t.fillRect(sx-1.2*k,sy-3.6*k,2.4*k,7.2*k);
    ["#ef4444","#fbbf24","#4ade80"].forEach(function(col,i){
      t.fillStyle=col;t.globalAlpha=i===2?0.8:0.28;
      t.beginPath();t.arc(sx,sy+(-2.4+i*2.4)*k,Math.max(0.9,0.85*k),0,7);t.fill();
    });
    t.globalAlpha=1;
  });
  if(isSeattle){
    bctx.save();bctx.translate(X(SEA.market.x),Y(SEA.market.y));
    bctx.rotate(-0.555);
    drawPikeMarket(bctx,k);
    bctx.restore();
  }
  /* Road corridor punch (Ganesh bug: car over buildings): no
     building or tree may draw over a drivable road. Cut the road
     corridor out of the buildings/top layers; roads beneath show. */
  [bctx,t].forEach(function(lctx,li){
    lctx.save();lctx.globalCompositeOperation="destination-out";
    lctx.lineCap="round";lctx.lineJoin="round";
    EDGES.forEach(function(e){
      var a=NODES[e.a],b2=NODES[e.b];
      lctx.lineWidth=((e.roadClass==="major"?17.6:11.2)-(li?3:0))*k;
      lctx.beginPath();lctx.moveTo(X(a.x),Y(a.y));
      lctx.lineTo(X(b2.x),Y(b2.y));lctx.stroke();
    });
    NODES.forEach(function(n){
      lctx.beginPath();lctx.arc(X(n.x),Y(n.y),(li?6.4:8.8)*k,0,7);lctx.fill();
    });
    lctx.restore();
  });
  (function(){ /* feather EVERY layer edge into the backdrop: the
       playable rectangle must never show a hard cut at intro scale */
    [[g,kLo,ground],[sctx,kLo,street],[bctx,k,bld],[t,k,top]]
    .forEach(function(layer){
      var lc=layer[0],lk=layer[1],cv=layer[2];
      var fade=92*lk,gw=cv.width,gh2=cv.height; /* R3: wider feather */
      lc.save();lc.setTransform(1,0,0,1,0,0);
      lc.globalCompositeOperation="destination-out";
      [[0,0,fade,0],[gw,0,gw-fade,0],[0,0,0,fade],[0,gh2,0,gh2-fade]]
      .forEach(function(e){
        var gr=lc.createLinearGradient(e[0],e[1],e[2],e[3]);
        gr.addColorStop(0,"rgba(0,0,0,1)");
        gr.addColorStop(0.55,"rgba(0,0,0,.45)");
        gr.addColorStop(1,"rgba(0,0,0,0)");
        lc.fillStyle=gr;lc.fillRect(0,0,gw,gh2);
      });
      lc.restore();
    });
    if(isSeattle){
      /* buildings excluded: pier sheds + market keep their full
         footprint instead of a straight shore-line cut */
      [[g,kLo],[sctx,kLo],[t,k]].forEach(function(layer){
        var lc=layer[0],lk=layer[1];
        lc.save();lc.setTransform(1,0,0,1,0,0);
        lc.globalCompositeOperation="destination-out";
        lc.beginPath();
        SEA_SHORE.forEach(function(pt,i){
          var gx=(pt[0]-8-minX)*lk,gy=(maxY-pt[1])*lk;
          if(i===0)lc.moveTo(gx,gy);else lc.lineTo(gx,gy);
        });
        lc.lineTo(0,(maxY-SEA_SHORE[SEA_SHORE.length-1][1])*lk);
        lc.lineTo(0,(maxY-SEA_SHORE[0][1])*lk);
        lc.closePath();lc.fillStyle="#000";lc.fill();
        lc.restore();
      });
    }
  })();
  detailCache={key:key,ground:ground,street:street,buildings:bld,top:top,
    helipads:helipadSpots,
    minX:minX,maxY:maxY,k:k,kLo:kLo};
  return detailCache;
}
function drawDetailLayer(which){
  var key=currentMap&&currentMap.id+"|"+(currentTheme?currentTheme.id:"");
  if(!detailCache||detailCache.key!==key){
    /* First paint must not wait on the detail build (black void):
       render roads/blocks now, detail swaps in when ready. */
    scheduleDetailBuild();
    return false;
  }
  var layers=detailCache;
  var sc=viewScale();
  var k=(which==="ground"||which==="street")?layers.kLo:layers.k;
  var c=Math.cos(camPhi),sn=Math.sin(camPhi);
  var ox=layers.minX-cam.x-camOffX,oy=cam.y+camOffY-layers.maxY;
  /* static px -> screen px, honouring rotation + anchor */
  ctx.setTransform(DPR*sc/k*c,DPR*sc/k*sn,-DPR*sc/k*sn,DPR*sc/k*c,
    DPR*(W/2+sc*(ox*c-oy*sn)),DPR*(anchorY()+sc*(ox*sn+oy*c)));
  /* Crop to the visible source rect: blitting the whole 2000px map
     four times a frame was the frame-rate killer. Inverse-map the
     screen corners into layer px and draw only that window. */
  var img=layers[which];
  var corners=[[0,0],[W,0],[0,H],[W,H]],sx0=1e18,sy0=1e18,sx1=-1e18,sy1=-1e18;
  for(var ci=0;ci<4;ci++){
    var px=(corners[ci][0]-W/2)/sc,py=(corners[ci][1]-anchorY())/sc;
    var lx=(px*c+py*sn)-ox,ly=(-px*sn+py*c)-oy;
    sx0=Math.min(sx0,lx*k);sx1=Math.max(sx1,lx*k);
    sy0=Math.min(sy0,ly*k);sy1=Math.max(sy1,ly*k);
  }
  sx0=Math.max(0,Math.floor(sx0)-2);sy0=Math.max(0,Math.floor(sy0)-2);
  sx1=Math.min(img.width,Math.ceil(sx1)+2);
  sy1=Math.min(img.height,Math.ceil(sy1)+2);
  /* Seattle dive: detail layers cross-fade in as scale grows, so at
     city altitude the backdrop fabric is the city and the playable
     rectangle never appears; by street scale detail is opaque. */
  var layerAlpha=1;
  /* R3 P1-2: wider cross-fade band (was 0.32->1.17) so mid-dive
     the detail rectangle never sits at near-full opacity inside
     lighter backdrop fabric */
  if(currentTheme&&currentTheme.id==="seattle"&&sc<1.5){
    /* R4 P1-2: asymmetric handoff. Backdrop fabric is the city until
       sc~0.38, detail then reaches opaque by sc~0.82 (was 58% at the
       p=0.6 still = double exposure). One city at a time. */
    var da=Math.max(0,Math.min(1,(sc-0.38)/0.44));
    layerAlpha=da*da*(3-2*da);
  }
  if(sx1>sx0&&sy1>sy0&&layerAlpha>0.01){
    if(layerAlpha<1)ctx.globalAlpha=layerAlpha;
    ctx.drawImage(img,sx0,sy0,sx1-sx0,sy1-sy0,sx0,sy0,sx1-sx0,sy1-sy0);
    ctx.globalAlpha=1;
  }
  ctx.setTransform(DPR,0,0,DPR,0,0);
  return true;
}
/* POI name labels: readability over detail. Menu backdrop shows a few
   neon names; in gameplay only landmarks (culture) label, small and
   dim slate so they never compete with cones/badges, fading further
   during a pursuit, and never drawn near the player or a police car. */
function drawPoiLabels(sc,viewR){
  var d=currentMap&&currentMap.details;
  if(!d||!d.pois)return;
  if(!G||introZoom)return; /* menu/intro: no POI labels */
  var neon=(currentTheme&&currentTheme.neon)||{};
  var inGame=!!G;
  if(G&&(G.phase==="escaped"||G.phase==="busted"))return;
  var pursuit=inGame&&(G.seenNow||G.searching||G.busted>0.02||
    G.police.some(function(pol){return pol.following||pol.mode==="chase"||
      pol.visible||pol.eye>0.05;}));
  if(pursuit)return; /* no labels at all while hunted */
  var maxLabels=3;
  var cands=d.pois.filter(function(poi){
    if(inGame&&poi[2]!=="culture")return false;
    return Math.hypot(poi[0]-cam.x,poi[1]-cam.y)<viewR*0.72;
  }).sort(function(a,b){
    return Math.hypot(a[0]-cam.x,a[1]-cam.y)-
           Math.hypot(b[0]-cam.x,b[1]-cam.y);
  }).slice(0,14);
  var avoid=[];
  if(inGame){
    avoid.push(toScreen(G.player.x,G.player.y));
    G.police.forEach(function(pol){avoid.push(toScreen(pol.x,pol.y));});
  }
  var placed=[];
  ctx.font=inGame?"600 9px system-ui":"700 10px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.globalAlpha=0.5;
  cands.forEach(function(poi){
    if(placed.length>=maxLabels)return;
    var s=toScreen(poi[0],poi[1]);
    if(s[0]<44||s[0]>W-44||s[1]<((G&&G.hudH)||90)+16||s[1]>H-72)return;
    for(var i=0;i<placed.length;i++)
      if(Math.abs(placed[i][0]-s[0])<96&&Math.abs(placed[i][1]-s[1])<22)return;
    for(var j=0;j<avoid.length;j++)
      if(Math.hypot(avoid[j][0]-s[0],avoid[j][1]-s[1])<78)return;
    placed.push(s);
    var lw=ctx.measureText(poi[3]).width+14;
    ctx.fillStyle="rgba(8,12,19,.62)";
    roundRect(s[0]-lw/2,s[1]-22,lw,17,8);ctx.fill();
    ctx.fillStyle="#c3d2e6"; /* slate always, never muddy neon */
    ctx.fillText(poi[3],s[0],s[1]-13);
  });
  ctx.globalAlpha=1;
}

/* Landmark silhouette: original procedural shapes, one per city,
   placed off-road (map.landmark from OSM graph analysis; Seattle/
   Toronto/Chennai use a bounds-corner plaza point). Recognisable
   in 3 seconds without the label; label is small confirmation. */
function drawLandmark(sc){
  var th=currentTheme;if(!th||!th.landmarkKind)return;
  var lm=null;
  if(th.id==="seattle"){
    lm={x:SEA.needle.x,y:SEA.needle.y}; /* true position, Seattle Center */
  }else if(typeof LEVELS!=="undefined"&&LEVELS[0]&&NODES[LEVELS[0].start]){
    var sn=NODES[LEVELS[0].start];
    var hn=NODES[LEVELS[0].startTo]||sn;
    var hx=hn.x-sn.x,hy=hn.y-sn.y,hl=Math.hypot(hx,hy)||1;hx/=hl;hy/=hl;
    /* ahead + to the side of spawn heading: fully in frame, off road */
    lm={x:sn.x+hx*40-hy*40,y:sn.y+hy*40+hx*40};
  }else if(currentMap&&currentMap.landmark)lm=currentMap.landmark;
  /* Seattle scene landmarks (reference: depicted in-scene, no
     markers/labels): ferry on the water, Great Wheel + arena +
     stadium placed by bounds fraction, drawn under the main mark. */
  if(th.id==="seattle")drawSeattleScene(sc);
  var s=toScreen(lm.x,lm.y);
  if(s[0]<-110||s[0]>W+110||s[1]<-110||s[1]>H+110)return;
  /* Plan-view footprint, rotating with the world (camPhi), sized in
     metres like a real roof: u = px per metre at landmark scale. */
  var u=Math.max(0.35,sc)*0.84,kind=th.landmarkKind;
  var lit={needle:"#a8d8f0",cntower:"#f0b0a8",gateway:"#f0d090",
    indiagate:"#f0c090",vidhana:"#c8e0a0",lighthouse:"#f5e3ae",
    bigben:"#f0d890",skyline:"#b8cdea",tokyotower:"#f0a8b0",
    eiffel:"#f0d090",opera:"#e8f2f8",sphere:"#e8a8e8",burj:"#f5e3ae"}[kind]||"#e8eef8";
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi);
  /* long SE shadow + plaza disc: the mark sits IN the city fabric */
  ctx.fillStyle="rgba(0,0,0,.4)";
  ctx.beginPath();ctx.ellipse(8*u,10*u,16*u,10*u,0.6,0,7);ctx.fill();
  ctx.fillStyle="rgba(24,32,42,.34)";
  ctx.beginPath();ctx.arc(0,0,16.5*u,0,7);ctx.fill();
  ctx.strokeStyle="rgba(200,215,235,.1)";ctx.lineWidth=Math.max(1,0.8*u);
  ctx.beginPath();ctx.arc(0,0,16.5*u,0,7);ctx.stroke();
  ctx.fillStyle="rgba(38,48,62,.95)";
  ctx.strokeStyle=lit;ctx.lineWidth=Math.max(1.1,0.9*u);
  function disc(r,fill){ctx.beginPath();ctx.arc(0,0,r*u,0,7);
    if(fill)ctx.fill();ctx.stroke();}
  function leg(x1,y1,x2,y2,w){
    ctx.strokeStyle="rgba(30,40,54,.95)";ctx.lineWidth=w*u;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(x1*u,y1*u);ctx.lineTo(x2*u,y2*u);ctx.stroke();
    ctx.strokeStyle=lit;ctx.lineWidth=Math.max(1,0.55*u);
    ctx.beginPath();ctx.moveTo(x1*u,y1*u);ctx.lineTo(x2*u,y2*u);ctx.stroke();
  }
  if(kind==="needle"||kind==="cntower"||kind==="tokyotower"){
    /* saucer from above: tripod legs, rim, window band, hub, spire dot */
    for(var i=0;i<3;i++){
      var a=i/3*Math.PI*2+0.5;
      leg(Math.cos(a)*17,Math.sin(a)*17,Math.cos(a)*4,Math.sin(a)*4,3.2);
    }
    disc(12.5,true);
    ctx.fillStyle="rgba(255,214,150,.5)";disc(10.6,false);
    ctx.fillStyle="rgba(52,66,84,.95)";disc(8.6,true);
    ctx.strokeStyle=lit;
    for(var sp2=0;sp2<12;sp2++){
      var sa=sp2/12*Math.PI*2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(sa)*8.6*u,Math.sin(sa)*8.6*u);
      ctx.lineTo(Math.cos(sa)*12.5*u,Math.sin(sa)*12.5*u);ctx.stroke();
    }
    ctx.fillStyle="#f5e9c8";disc(2.6,true);
    ctx.fillStyle="#fff6da";
    ctx.beginPath();ctx.arc(0,0,Math.max(1.4,1.1*u),0,7);ctx.fill();
  }else if(kind==="burj"){
    /* three-petal Y footprint */
    for(var i2=0;i2<3;i2++){
      var a2=i2/3*Math.PI*2-Math.PI/2;
      ctx.save();ctx.rotate(a2);
      ctx.fillStyle="rgba(44,56,72,.95)";
      ctx.beginPath();
      ctx.moveTo(0,-3.4*u);ctx.lineTo(17*u,-1.4*u);
      ctx.lineTo(19*u,0);ctx.lineTo(17*u,1.4*u);ctx.lineTo(0,3.4*u);
      ctx.closePath();ctx.fill();ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle="#f5e9c8";disc(3,true);
  }else if(kind==="eiffel"){
    /* square plan: four legs, X braces, inner platform square */
    ctx.strokeRect(-14*u,-14*u,28*u,28*u);
    ctx.strokeRect(-8*u,-8*u,16*u,16*u);
    [[-14,-14],[14,-14],[14,14],[-14,14]].forEach(function(cn){
      leg(cn[0],cn[1],cn[0]*0.57,cn[1]*0.57,3.4);
      ctx.fillStyle="rgba(52,66,84,.95)";
      ctx.fillRect((cn[0]-2.6)*u,(cn[1]-2.6)*u,5.2*u,5.2*u);
      ctx.strokeRect((cn[0]-2.6)*u,(cn[1]-2.6)*u,5.2*u,5.2*u);
    });
    ctx.beginPath();
    ctx.moveTo(-8*u,-8*u);ctx.lineTo(8*u,8*u);
    ctx.moveTo(8*u,-8*u);ctx.lineTo(-8*u,8*u);ctx.stroke();
    ctx.fillStyle="#f5e9c8";disc(2.2,true);
  }else if(kind==="bigben"){
    ctx.fillRect(-7*u,-7*u,14*u,14*u);ctx.strokeRect(-7*u,-7*u,14*u,14*u);
    ctx.strokeRect(-10*u,-10*u,20*u,20*u);
    ctx.fillStyle="#ffe9a8";disc(4.6,true);
    ctx.strokeStyle="rgba(40,34,16,.9)";
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-3.6*u);
    ctx.moveTo(0,0);ctx.lineTo(2.6*u,1.4*u);ctx.stroke();
  }else if(kind==="opera"){
    /* shell fan in plan: nested arcs opening to the water side */
    for(var sh=0;sh<3;sh++){
      ctx.fillStyle="rgba("+(210-sh*22)+","+(222-sh*18)+","+(232-sh*14)+",.92)";
      ctx.beginPath();
      ctx.moveTo((-16+sh*4)*u,10*u);
      ctx.quadraticCurveTo((-13+sh*4)*u,(-15+sh*3)*u,(2+sh*4)*u,10*u);
      ctx.quadraticCurveTo((-7+sh*4)*u,(2+sh*2)*u,(-16+sh*4)*u,10*u);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
  }else if(kind==="sphere"){
    var grd=ctx.createRadialGradient(-6*u,-6*u,2,0,0,17*u);
    grd.addColorStop(0,"#ff9ec4");grd.addColorStop(0.55,"#8a5cff");
    grd.addColorStop(1,"#160a33");ctx.fillStyle=grd;
    ctx.globalAlpha=0.9;disc(16.5,true);ctx.globalAlpha=1;
    ctx.strokeStyle="rgba(255,255,255,.35)";
    [12,7].forEach(function(rr){disc(rr,false);});
    for(var dt2=0;dt2<16;dt2++){
      var da=dt2/16*Math.PI*2;
      ctx.fillStyle="rgba(255,255,255,.65)";
      ctx.beginPath();
      ctx.arc(Math.cos(da)*13.8*u,Math.sin(da)*13.8*u,
        Math.max(1,0.8*u),0,7);ctx.fill();
    }
  }else if(kind==="gateway"||kind==="indiagate"){
    /* arch in plan: two piers, span band, courtyard, dome circle */
    ctx.fillRect(-16*u,-6*u,9*u,12*u);ctx.strokeRect(-16*u,-6*u,9*u,12*u);
    ctx.fillRect(7*u,-6*u,9*u,12*u);ctx.strokeRect(7*u,-6*u,9*u,12*u);
    ctx.fillRect(-16*u,-9*u,32*u,5*u);ctx.strokeRect(-16*u,-9*u,32*u,5*u);
    ctx.fillRect(-16*u,4*u,32*u,5*u);ctx.strokeRect(-16*u,4*u,32*u,5*u);
    disc(5.2,true);
    ctx.fillStyle="#f5e9c8";disc(2,true);
  }else if(kind==="vidhana"){
    ctx.fillRect(-19*u,-8*u,38*u,16*u);ctx.strokeRect(-19*u,-8*u,38*u,16*u);
    ctx.strokeRect(-15*u,-5*u,30*u,10*u);
    for(var c2=-4;c2<=4;c2++){
      ctx.fillStyle="rgba(220,232,200,.8)";
      ctx.beginPath();ctx.arc(c2*4.2*u,-8*u,Math.max(1,0.9*u),0,7);ctx.fill();
      ctx.beginPath();ctx.arc(c2*4.2*u,8*u,Math.max(1,0.9*u),0,7);ctx.fill();
    }
    ctx.fillStyle="rgba(58,72,60,.95)";disc(6.4,true);
    ctx.fillStyle="#eef3d8";disc(2.4,true);
  }else if(kind==="lighthouse"){
    /* tower disc + rotating beam wedge in plan */
    var beamA=performance.now()/4200%(Math.PI*2);
    ctx.fillStyle="rgba(255,233,168,.16)";
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.arc(0,0,34*u,beamA-0.16,beamA+0.16);ctx.closePath();ctx.fill();
    disc(7.5,true);
    ctx.strokeStyle="rgba(180,60,50,.85)";disc(5.4,false);
    ctx.fillStyle="#fff3c4";disc(3,true);
  }else{ /* skyline: cluster of roof plans with parapets + HVAC */
    [[-15,-9,13,11],[-3,-14,11,15],[8,-8,12,10],[-11,3,14,10],[4,4,13,12]]
    .forEach(function(bd,bi){
      ctx.fillStyle="rgba("+(40+bi*5)+","+(52+bi*4)+","+(68+bi*3)+",.95)";
      ctx.fillRect(bd[0]*u,bd[1]*u,bd[2]*u,bd[3]*u);
      ctx.strokeRect(bd[0]*u,bd[1]*u,bd[2]*u,bd[3]*u);
      ctx.strokeRect((bd[0]+1.8)*u,(bd[1]+1.8)*u,(bd[2]-3.6)*u,(bd[3]-3.6)*u);
      ctx.fillStyle="rgba(255,214,150,.55)";
      ctx.fillRect((bd[0]+3)*u,(bd[1]+3)*u,3*u,2.2*u);
    });
  }
  ctx.restore();
}
/* =====================================================================
   SEATTLE MAP-MATCH BACKDROP (render only; graph/sim untouched)
   The playable graph is downtown (Alaskan Way to 7th, James to Pike).
   The realistic top view Ganesh pointed at is wider: Elliott Bay and
   its finger piers SW, the diagonal downtown grid, Denny Way seam,
   Seattle Center + Space Needle NW, Lake Union NE, I-5 east, the
   stadiums south. This layer bakes that city once, procedurally, in
   the map's own metre frame (x east, y north), anchored to the graph:
   the shoreline runs just west of the Alaskan Way nodes, the Great
   Wheel sits on its pier off Spring/Seneca, Pike Place west of 1st.
   Original art, no imagery. Landmarks at true relative positions;
   sizes slightly exaggerated so they read at intro scale.
   ===================================================================== */
var SEA={
  needle:{x:-455,y:985},arena:{x:-720,y:1180},
  memorial:{x:-270,y:1150},fountain:{x:-545,y:1125},
  wheel:{x:-388,y:-55},market:{x:-392,y:178}, /* west of 1st Ave at Union: in gameplay frame */
  lumen:{x:270,y:-1010},tmobile:{x:355,y:-1340},
  ferry:{x:-790,y:-150},ferry2:{x:-1010,y:640},
  /* intro frame: bay SW, downtown centre-right, centre NW, lake NE */
  frame:{x:-340,y:390,w:1750,h:3790}
};
/* Shoreline polyline, south to north (x at given y, interpolated). */
var SEA_SHORE=[[180,-1900],[60,-1450],[-40,-1080],[-170,-760],
  [-270,-470],[-320,-260],[-352,-60],[-398,120],[-472,330],
  [-588,560],[-762,880],[-1050,1350],[-1500,2050],[-1900,2600]];
function seaShoreX(y){
  var pts=SEA_SHORE;
  if(y<=pts[0][1])return pts[0][0];
  for(var i=1;i<pts.length;i++){
    if(y<=pts[i][1]){
      var a=pts[i-1],b=pts[i],f=(y-a[1])/((b[1]-a[1])||1);
      return a[0]+(b[0]-a[0])*f;
    }
  }
  return pts[pts.length-1][0];
}
function seaInLake(x,y){ /* Lake Union, south shore ~y1620 */
  if(y<1560)return false;
  var south=1620+Math.max(0,(x-420))*0.12-Math.max(0,(120-x))*0.55;
  return x>40&&x<1080&&y>south;
}
var seaBackdrop=null;
function buildSeattleBackdrop(){
  if(seaBackdrop)return seaBackdrop;
  var minX=-2000,maxX=1250,minY=-2050,maxY=2850,k=0.72;
  var c=document.createElement("canvas");
  c.width=Math.ceil((maxX-minX)*k);c.height=Math.ceil((maxY-minY)*k);
  var g=c.getContext("2d");
  function X(x){return (x-minX)*k;} function Y(y){return (maxY-y)*k;}
  function path(pts){g.beginPath();pts.forEach(function(p,i){
    if(i===0)g.moveTo(X(p[0]),Y(p[1]));else g.lineTo(X(p[0]),Y(p[1]));});}
  function hash(x,y){return detailHash(x*1.37,y*0.91);}
  var roofs=["#5a626c","#6e767f","#7d7a72","#8a7a66","#97928a",
    "#4e6478","#8a5f4c","#66584a","#46525e","#aaa49a","#3d5a72"];
  /* land base: dark blue-grey city ground, greener NW (Queen Anne) */
  g.fillStyle="#353c45";g.fillRect(0,0,c.width,c.height); /* matches detail alley tone */
  var qg=g.createRadialGradient(X(-800),Y(1400),40,X(-800),Y(1400),900*k);
  qg.addColorStop(0,"rgba(46,74,52,.55)");qg.addColorStop(1,"rgba(46,74,52,0)");
  g.fillStyle=qg;g.fillRect(0,0,c.width,c.height);
  var dg=g.createRadialGradient(X(0),Y(0),40,X(0),Y(0),850*k);
  dg.addColorStop(0,"rgba(74,62,48,.4)");dg.addColorStop(1,"rgba(74,62,48,0)");
  g.fillStyle=dg;g.fillRect(0,0,c.width,c.height);

  /* ---- building fabric by district: rooftops fill the blocks,
     streets are the golden gaps between them (satellite read) ---- */
  function fabric(cx,cy,w,h,ang,bw,bh,green,small){
    var ca=Math.cos(ang),sa=Math.sin(ang);
    /* downtown lattice stays exact (detail-layer alignment);
       every other district jitters so the fabric is not checkerboard */
    var jitter=!(bw===62&&cx===60&&cy===-60);
    for(var u=-w/2;u<w/2;u+=bw)for(var v=-h/2;v<h/2;v+=bh){
      var ju=jitter?(hash(u*0.37+cx,v*0.41)-0.5)*bw*0.34:0;
      var jv=jitter?(hash(v*0.43,u*0.31+cy)-0.5)*bh*0.34:0;
      var x=cx+(u+ju)*ca-(v+jv)*sa,y=cy+(u+ju)*sa+(v+jv)*ca;
      if(x<seaShoreX(y)+26||seaInLake(x,y))continue;
      /* R4 P1-2 ghost source: non-downtown fabric under the downtown
         plat double-exposed through the detail cross-fade. Inside the
         plat only the downtown lattice (which the detail layer
         matches cell for cell) may draw. */
      if(jitter){
        var ddx=x-60,ddy=y+60;
        var du=ddx*Math.cos(0.555)+ddy*Math.sin(0.555);
        var dv=-ddx*Math.sin(0.555)+ddy*Math.cos(0.555);
        if(Math.abs(du)<860&&Math.abs(dv)<1010)continue;
      }
      if(Math.hypot(x-SEA.fountain.x,y-SEA.fountain.y)<150)continue;
      if(Math.hypot(x-SEA.lumen.x,y-SEA.lumen.y)<165)continue;
      if(Math.hypot(x-SEA.tmobile.x,y-SEA.tmobile.y)<165)continue;
      var hh=hash(x,y);
      if(hh<0.04)continue; /* vacant lot / plaza */
      g.save();g.translate(X(x),Y(y));g.rotate(-ang);
      if(hh>=green&&hh<green+0.1&&bw===62){ /* surface parking, matches detail */
        g.fillStyle="#2e343c";
        g.fillRect(-bw*k/2+2,-bh*k/2+2,bw*k-4,bh*k-4);
        g.strokeStyle="rgba(230,238,248,.22)";g.lineWidth=Math.max(1,0.8*k);
        for(var st2=0;st2<7;st2++){
          g.beginPath();
          g.moveTo((-28+st2*9.3)*k,-24*k);g.lineTo((-28+st2*9.3)*k,-8*k);
          g.moveTo((-28+st2*9.3)*k,8*k);g.lineTo((-28+st2*9.3)*k,24*k);
          g.stroke();
          var ch4=hash(x+st2*19,y-st2*7);
          if(ch4>0.45){
            g.fillStyle=["#7c8794","#8a4a3c","#44546e","#b8bcc0"][st2%4];
            g.fillRect((-26.5+st2*9.3)*k,(ch4>0.72?11:-21)*k,5.6*k,10*k);
          }
        }
        g.restore();continue;
      }
      if(hh<green){ /* tree canopy lot */
        g.fillStyle="rgba(24,44,30,.9)";
        g.fillRect(-bw*k/2+2,-bh*k/2+2,bw*k-4,bh*k-4);
        for(var ti=0;ti<7;ti++){
          var th=hash(x+ti*17,y-ti*11);
          g.fillStyle=th>0.6?"rgba(40,72,46,.95)":"rgba(28,54,36,.95)";
          g.beginPath();
          g.arc((th-0.5)*bw*k*0.8,(hash(y,ti)-0.5)*bh*k*0.8,
            (5+th*7)*k,0,7);g.fill();
        }
        g.restore();continue;
      }
      /* 1 big roof or 2-4 small ones per block */
      var split=hh>0.62&&!small?1:(hh>0.3?2:4);
      var cells=split===1?[[0,0,1,1]]:
        split===2?[[-0.25,0,0.5,1],[0.25,0,0.5,1]]:
        [[-0.25,-0.25,0.5,0.5],[0.25,-0.25,0.5,0.5],
         [-0.25,0.25,0.5,0.5],[0.25,0.25,0.5,0.5]];
      var towerF=Math.max(0,1-Math.hypot(x-40,y-40)/780); /* downtown core */
      cells.forEach(function(cell,ci){
        var ch=hash(x+ci*31,y-ci*23);
        if(split===4&&ch<0.1)return; /* courtyard notch */
        /* R3 P1-2: jitter cell size/offset as well as tone, every
           district: a regular tile grid is the seam's tell */
        var rw=(bw*cell[2]-8-ch*8)*(0.8+hash(y+ci*7,x)*0.38)*k,
            rh=(bh*cell[3]-8-ch*7)*(0.8+hash(x-ci*11,y)*0.38)*k;
        var rx=(cell[0]*bw+(hash(x+ci,y)-0.5)*7)*k,
            ry=(cell[1]*bh+(hash(y-ci,x)-0.5)*7)*k;
        var shOff=(2+towerF*towerF*13*(0.4+ch))*k;
        g.fillStyle="rgba(4,8,16,.42)";
        g.fillRect(rx-rw/2+shOff,ry-rh/2+shOff*1.25,rw,rh);
        if(towerF>0.35&&ch>0.5){ /* glass tower roof, desaturated */
          g.fillStyle=desatHex("#4e708e",0.34,0.6+ch*0.34);
        }else{
          g.fillStyle=desatHex(roofs[Math.floor(ch*97)%roofs.length],
            0.42,0.34+ch*0.4+towerF*0.12);
        }
        g.fillRect(rx-rw/2,ry-rh/2,rw,rh);
        g.fillStyle="rgba(190,215,250,.09)";
        g.fillRect(rx-rw/2,ry-rh/2,rw,rh*0.38);
        g.fillStyle="rgba(0,0,0,.16)";
        g.fillRect(rx-rw/2,ry+rh*0.28,rw,rh*0.22);
        if(ch>0.55){ /* penthouse / AC block */
          g.fillStyle="rgba(10,14,20,.4)";
          g.fillRect(rx-rw*0.18,ry-rh*0.14,rw*0.36,rh*0.28);
          g.fillStyle="rgba(210,222,238,.14)";
          g.fillRect(rx-rw*0.18,ry-rh*0.14,rw*0.36,Math.max(1,1.4*k));
        }
        g.strokeStyle="rgba(10,14,20,.5)";g.lineWidth=1;
        g.strokeRect(rx-rw/2,ry-rh/2,rw,rh);
        g.strokeStyle="rgba(255,214,150,.1)";
        g.beginPath();g.moveTo(rx-rw/2,ry+rh/2);g.lineTo(rx+rw/2,ry+rh/2);
        g.stroke();
        /* warm window speckle on the street edges */
        for(var wi=0;wi<5;wi++){
          var wh=hash(x+wi*13+ci,y-wi*7);
          if(wh<0.55)continue;
          g.fillStyle="rgba(255,205,130,"+(0.16+wh*0.3)+")";
          g.fillRect(rx-rw/2+2+wh*(rw-4),ry+rh/2-2.4,1.6,1.4);
        }
      });
      g.restore();
    }
  }
  var diag=0.555; /* downtown plat: avenues NW-SE, streets NE-SW */
  fabric(-350,420,3300,4900,0,88,78,0.12,true); /* base city fabric */
  fabric(60,-60,1750,2050,diag,62,53,0.09,false);     /* downtown */
  fabric(-250,600,1050,520,diag,62,53,0.09,false);    /* Belltown */
  fabric(-680,1280,1250,1050,0,82,72,0.2,true);        /* Queen Anne */
  fabric(300,1260,780,760,0,88,76,0.08,false);          /* S Lake Union */
  fabric(920,760,820,1900,0,84,74,0.14,true);           /* Capitol Hill */
  fabric(210,-1050,1250,1050,0.06,104,88,0.05,false);   /* Pioneer/SODO */
  fabric(-1050,1750,950,900,0.3,96,84,0.3,true);        /* Magnolia/Interbay */
  fabric(430,2250,1150,760,0,84,74,0.16,true);          /* Eastlake/Fremont E */
  fabric(-420,2280,1050,760,0,84,74,0.2,true);          /* Fremont/Wallingford */

  /* ---- golden street grid over the fabric gaps ---- */
  function gridLines(cx,cy,w,h,ang,bw,bh,alpha){
    var ca=Math.cos(ang),sa=Math.sin(ang);
    g.lineCap="round";
    function line(x1,y1,x2,y2,seed){
      var lh=hash(seed,cx+cy);
      if(lh<0.1)return; /* missing minor streets break the moire */
      var a=alpha*(0.35+lh*0.75);
      /* segmented with gaps, like lit blocks between dark ones */
      var segs=5;
      for(var si3=0;si3<segs;si3++){
        var sh2=hash(seed+si3*31,si3*7);
        if(sh2<0.18)continue;
        var f0=si3/segs,f1=(si3+0.92)/segs;
        var gx1=x1+(x2-x1)*f0,gy1=y1+(y2-y1)*f0;
        var gx2=x1+(x2-x1)*f1,gy2=y1+(y2-y1)*f1;
        g.strokeStyle="rgba(255,196,120,"+(a*0.06)+")";
        g.lineWidth=Math.max(1,(3.6+lh*2.4)*k);
        g.beginPath();g.moveTo(X(gx1),Y(gy1));g.lineTo(X(gx2),Y(gy2));g.stroke();
        g.strokeStyle="rgba(255,220,165,"+(a*0.24)+")";
        g.lineWidth=Math.max(1,(0.9+lh*0.9)*k);
        g.beginPath();g.moveTo(X(gx1),Y(gy1));g.lineTo(X(gx2),Y(gy2));g.stroke();
      }
    }
    for(var u=-w/2;u<=w/2;u+=bw){
      line(cx+u*ca+(h/2)*sa,cy+u*sa-(h/2)*ca,
           cx+u*ca-(h/2)*sa,cy+u*sa+(h/2)*ca,u*1.7+3);
    }
    for(var v=-h/2;v<=h/2;v+=bh){
      line(cx-(w/2)*ca-v*sa,cy-(w/2)*sa+v*ca,
           cx+(w/2)*ca-v*sa,cy+(w/2)*sa+v*ca,v*2.3+11);
    }
  }
  gridLines(60,-60,1750,2050,diag,88,76,0.21);
  gridLines(-250,600,1050,520,diag,92,78,0.32);
  gridLines(-680,1280,1250,1050,0,82,72,0.36);
  gridLines(300,1260,780,760,0,88,76,0.34);
  gridLines(920,760,820,1900,0,84,74,0.36);
  gridLines(210,-1050,1250,1050,0.06,104,88,0.32);
  gridLines(-1050,1750,950,900,0.3,96,84,0.3);
  gridLines(430,2250,1150,760,0,84,74,0.34);
  gridLines(-420,2280,1050,760,0,84,74,0.34);

  /* R4: material grain over the whole fabric (confetti -> city) */
  noiseOverlay(g,0,0,c.width,c.height,210,k,3,54,0.52);
  noiseOverlay(g,0,0,c.width,c.height,57,k,5,46,0.3,47,23);
  /* ---- Elliott Bay + Lake Union water over fabric ---- */
  function waterPoly(pts){
    path(pts);g.closePath();
    var wg=g.createLinearGradient(X(-1900),0,X(-250),0);
    wg.addColorStop(0,"#06203a");wg.addColorStop(0.75,"#0a2f4e");
    wg.addColorStop(1,"#10405f");
    g.fillStyle=wg;g.fill();
    g.save();g.clip();
    for(var sx=minX;sx<maxX;sx+=19)for(var sy=minY;sy<maxY;sy+=25){
      var sh=hash(sx,sy);
      if(sh<0.5)continue;
      var nearShore=Math.abs(sx-seaShoreX(sy))<190;
      g.strokeStyle=nearShore&&sh>0.72?
        "rgba(255,196,110,"+(0.1+sh*0.17)+")":
        "rgba(150,205,240,"+(0.04+sh*0.1)+")";
      g.lineWidth=Math.max(1,1.1*k);g.lineCap="round";
      var jy=sy+(sh-0.5)*17;
      g.beginPath();g.moveTo(X(sx+sh*9),Y(jy));
      g.lineTo(X(sx+sh*9+5+sh*8),Y(jy));g.stroke();
    }
    /* R4 water: large tonal patches, noise, shore reflection columns */
    for(var wp3=0;wp3<70;wp3++){
      var wph2=hash(wp3*53,7);
      var wpx=minX+wph2*(maxX-minX),wpy=minY+hash(7,wp3*31)*(maxY-minY);
      g.fillStyle=wph2>0.5?"rgba(120,190,235,.055)":"rgba(2,14,30,.15)";
      g.beginPath();
      g.ellipse(X(wpx),Y(wpy),(60+wph2*150)*k,(30+wph2*70)*k,wph2*2.4,0,7);
      g.fill();
    }
    noiseOverlay(g,0,0,c.width,c.height,230,k,13,40,0.5);
    g.lineCap="round";
    for(var ry=-1500;ry<1900;ry+=42){
      var rh2=hash(ry*1.7,19);
      if(rh2<0.3)continue;
      var shoreX=seaShoreX(ry);
      for(var seg3=0;seg3<5;seg3++){
        var segH=hash(ry+seg3*29,seg3);
        if(segH<0.35)continue;
        g.strokeStyle="rgba(255,206,140,"+(0.2*(1-seg3/5)).toFixed(3)+")";
        g.lineWidth=Math.max(1,1.5*k);
        var rx2=shoreX-14-seg3*26-segH*10;
        g.beginPath();g.moveTo(X(rx2),Y(ry+(segH-0.5)*16));
        g.lineTo(X(rx2-8-segH*9),Y(ry+(segH-0.5)*16+3));g.stroke();
      }
    }
    g.restore();
  }
  var bayPts=SEA_SHORE.slice().reverse()
    .concat([[minX,minY],[minX,maxY]]);
  waterPoly(bayPts);
  waterPoly([[40,2050],[90,1720],[300,1635],[620,1645],[900,1740],
    [1040,1980],[1080,2850],[120,2850],[40,2350]]);
  /* Ship Canal: Lake Union to the bay, north of Queen Anne. Same
     water as the bay, lit banks, bridges crossing it. */
  function canalPath(){
    g.beginPath();g.moveTo(X(320),Y(2280));
    g.quadraticCurveTo(X(-480),Y(2080),X(-1420),Y(1920));
  }
  g.lineCap="round";
  canalPath();g.strokeStyle="rgba(255,205,130,.34)";
  g.lineWidth=38*k;g.stroke();
  canalPath();g.strokeStyle="#0d3656";g.lineWidth=30*k;g.stroke();
  canalPath();g.strokeStyle="rgba(150,205,240,.14)";
  g.lineWidth=12*k;g.stroke();
  [[-980,1998,0.32],[-330,2092,0.2],[150,2228,0.42]].forEach(function(br){
    g.save();g.translate(X(br[0]),Y(br[1]));g.rotate(br[2]);
    g.fillStyle="#5a646e";g.fillRect(-7*k,-30*k,14*k,60*k);
    g.fillStyle="rgba(255,220,160,.85)";
    g.fillRect(-7*k,-30*k,2.2*k,60*k);g.fillRect(4.8*k,-30*k,2.2*k,60*k);
    g.restore();
  });
  /* golden shore line + waterfront park strip */
  path(SEA_SHORE);
  g.strokeStyle="rgba(255,205,130,.5)";g.lineWidth=Math.max(1.2,3*k);
  g.stroke();
  g.strokeStyle="rgba(64,110,72,.5)";g.lineWidth=Math.max(2,13*k);
  g.beginPath();
  SEA_SHORE.forEach(function(p,i){
    var x=p[0]+24,y=p[1];
    if(i===0)g.moveTo(X(x),Y(y));else g.lineTo(X(x),Y(y));
  });
  g.stroke();
  /* Alaskan Way / waterfront highway just inland of the piers */
  g.strokeStyle="rgba(70,80,92,.9)";g.lineWidth=Math.max(2,11*k);
  g.beginPath();
  SEA_SHORE.forEach(function(p,i){
    if(p[1]<-900||p[1]>1150)return;
    var x=p[0]+44,y=p[1];
    if(i===0||SEA_SHORE[i-1][1]<-900)g.moveTo(X(x),Y(y));
    else g.lineTo(X(x),Y(y));
  });
  g.stroke();
  g.strokeStyle="rgba(255,210,140,.4)";g.lineWidth=Math.max(1.2,2.4*k);
  g.beginPath();
  SEA_SHORE.forEach(function(p,i){
    if(p[1]<-900||p[1]>1150)return;
    var x=p[0]+44,y=p[1];
    if(i===0||SEA_SHORE[i-1][1]<-900)g.moveTo(X(x),Y(y));
    else g.lineTo(X(x),Y(y));
  });
  g.stroke();

  /* ---- finger piers + sheds, Pier 70 down to Colman Dock ---- */
  for(var py=520;py>=-540;py-=76){
    var sx2=seaShoreX(py)-2;
    var ph3=hash(py,7);
    var len=py>-120&&py<40?96:54+ph3*40;
    var wid=24+hash(py,13)*10;
    var angP=Math.atan2(-0.42,-0.91)+(ph3-0.5)*0.07;
    g.save();g.translate(X(sx2),Y(py));g.rotate(-angP);
    drawPier(g,len,wid,ph3,k,false);
    g.restore();
  }
  /* marinas: dock fingers + boat speckle, Lake Union south/west */
  for(var mx=140;mx<920;mx+=64){
    var my=1665+Math.max(0,mx-420)*0.12;
    g.fillStyle="rgba(70,80,92,.9)";
    g.fillRect(X(mx),Y(my+58),7*k,58*k);
    for(var bi=0;bi<8;bi++){
      var bh2=hash(mx+bi*9,my);
      g.fillStyle=bh2>0.6?"rgba(226,234,240,.85)":"rgba(160,180,200,.7)";
      g.fillRect(X(mx-14+bh2*30),Y(my+8+bi*7),5*k,2.6*k);
    }
  }

  /* ---- arterials: Denny seam, Mercer, Aurora, I-5 ---- */
  function arterial(pts,w,alpha){
    path(pts);g.strokeStyle="rgba(255,190,100,"+(alpha*0.4)+")";
    g.lineWidth=Math.max(1.4,w*k);g.lineCap="round";g.lineJoin="round";
    g.stroke();
    path(pts);g.strokeStyle="rgba(255,216,150,"+alpha+")";
    g.lineWidth=Math.max(1,w*0.34*k);g.stroke();
  }
  arterial([[-600,585],[-200,625],[220,665],[560,700]],10,0.2); /* Denny */
  arterial([[-760,1330],[-200,1385],[330,1420],[700,1460]],10,0.17); /* Mercer */
  arterial([[-60,640],[-45,1100],[-30,1560],[10,2050]],10,0.16); /* Aurora */
  /* I-5: grey band with headlight/taillight trails, east of downtown */
  var i5=[[430,-1500],[500,-800],[545,-250],[520,320],[555,900],
    [640,1500],[700,2200],[730,2850]];
  path(i5);g.strokeStyle="#31383f";g.lineWidth=40*k;
  g.lineCap="round";g.lineJoin="round";g.stroke();
  path(i5);g.strokeStyle="rgba(200,214,232,.14)";g.lineWidth=40*k*0.72;
  g.stroke();
  [[-9,"rgba(255,240,200,.8)"],[9,"rgba(255,90,80,.75)"]].forEach(function(lane){
    g.strokeStyle=lane[1];g.lineWidth=Math.max(1,2.6*k);
    g.setLineDash([11,15]);g.beginPath();
    i5.forEach(function(p,i){
      if(i===0)g.moveTo(X(p[0]+lane[0]),Y(p[1]));
      else g.lineTo(X(p[0]+lane[0]),Y(p[1]));
    });
    g.stroke();g.setLineDash([]);
  });

  /* ---- landmarks, plan view ---- */
  function disc(x,y,r,fill,stroke,lw){
    g.beginPath();g.arc(X(x),Y(y),r*k,0,7);
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||1.2;g.stroke();}
  }
  /* Seattle Center grounds + fountain green */
  disc(SEA.fountain.x,SEA.fountain.y,132,"rgba(30,54,38,.6)");
  disc(SEA.fountain.x,SEA.fountain.y,48,"rgba(44,82,50,.95)",
    "rgba(190,230,200,.35)");
  disc(SEA.fountain.x,SEA.fountain.y,17,"rgba(150,210,240,.8)");
  for(var sc3=0;sc3<46;sc3++){
    var sh5=hash(sc3*29,7),sa5=sh5*Math.PI*2,sr5=56+hash(7,sc3)*70;
    g.fillStyle=sh5>0.5?"rgba(40,78,48,.9)":"rgba(28,58,38,.9)";
    g.beginPath();
    g.arc(X(SEA.fountain.x+Math.cos(sa5)*sr5),
      Y(SEA.fountain.y+Math.sin(sa5)*sr5*0.82),(6+sh5*8)*k,0,7);g.fill();
  }
  /* Climate Pledge Arena: historic peaked roof, panel seams, glass
     band, plaza trees — a building in plan, not a blob */
  g.save();g.translate(X(SEA.arena.x),Y(SEA.arena.y));g.rotate(0.22);
  g.fillStyle="rgba(0,0,0,.45)";g.fillRect(-82*k+3,-58*k+4,164*k,116*k);
  g.fillStyle="#39434c";g.fillRect(-88*k,-64*k,176*k,128*k); /* plaza */
  for(var pt2=0;pt2<14;pt2++){
    var ph4=hash(pt2*19,5);
    g.fillStyle="rgba(34,66,42,.95)";
    g.beginPath();
    g.arc((-80+ph4*160)*k,(pt2%2?-56:56)*k,(5+ph4*4)*k,0,7);g.fill();
  }
  var roofPts=[[-78,-26],[-40,-54],[44,-50],[78,-14],[62,38],[-20,54],[-70,28]];
  g.beginPath();
  roofPts.forEach(function(rp,i){
    if(i===0)g.moveTo(rp[0]*k,rp[1]*k);else g.lineTo(rp[0]*k,rp[1]*k);
  });
  g.closePath();g.fillStyle="#8b97a1";g.fill();
  g.save();g.clip();
  g.fillStyle="rgba(255,240,215,.2)";g.fillRect(-80*k,-56*k,160*k,44*k);
  g.fillStyle="rgba(30,44,58,.35)";g.fillRect(-80*k,16*k,160*k,42*k);
  g.strokeStyle="rgba(52,68,82,.75)";g.lineWidth=1.1;
  for(var seam=-60;seam<=60;seam+=17){
    g.beginPath();g.moveTo(seam*k,-56*k);g.lineTo((seam+14)*k,56*k);g.stroke();
  }
  g.strokeStyle="rgba(240,248,255,.65)";g.lineWidth=1.8;
  g.beginPath();g.moveTo(-78*k,-26*k);g.lineTo(4*k,-4*k);
  g.lineTo(78*k,-14*k);g.stroke();
  g.beginPath();g.moveTo(4*k,-4*k);g.lineTo(-20*k,54*k);g.stroke();
  g.restore();
  g.strokeStyle="rgba(40,56,70,.9)";g.lineWidth=1.4;
  g.beginPath();
  roofPts.forEach(function(rp,i){
    if(i===0)g.moveTo(rp[0]*k,rp[1]*k);else g.lineTo(rp[0]*k,rp[1]*k);
  });
  g.closePath();g.stroke();
  g.fillStyle="rgba(90,180,200,.75)";g.fillRect(-62*k,40*k,124*k,7*k);
  g.restore();
  /* Memorial Stadium: rectangular grandstand, tier stripes, yard lines */
  g.save();g.translate(X(SEA.memorial.x),Y(SEA.memorial.y));g.rotate(-0.12);
  g.fillStyle="rgba(0,0,0,.45)";g.fillRect(-80*k+4,-54*k+5,160*k,108*k);
  g.fillStyle="#7e8a93";g.fillRect(-80*k,-54*k,160*k,108*k);
  for(var tier=0;tier<4;tier++){
    g.strokeStyle="rgba(40,52,64,"+(0.35+tier*0.14)+")";g.lineWidth=1.3;
    g.strokeRect((-80+tier*7)*k,(-54+tier*6)*k,(160-tier*14)*k,(108-tier*12)*k);
  }
  g.fillStyle="#264834";g.fillRect(-52*k,-30*k,104*k,60*k);
  g.strokeStyle="rgba(240,246,240,.65)";g.lineWidth=1;
  for(var yd=-4;yd<=4;yd++){
    g.beginPath();g.moveTo(yd*11*k,-30*k);g.lineTo(yd*11*k,30*k);g.stroke();
  }
  g.fillStyle="rgba(240,246,240,.8)";
  g.fillRect(-52*k,-30*k,9*k,60*k);g.fillRect(43*k,-30*k,9*k,60*k);
  g.restore();
  /* Space Needle from above: splayed legs to foot pads, muted saucer
     with a warm window band and offset shadow — architecture, no glyph */
  (function(){
    var x=SEA.needle.x,y=SEA.needle.y;
    disc(x+22,y-26,27,"rgba(0,0,0,.4)"); /* long offset shadow */
    g.strokeStyle="#33424f";g.lineCap="round";
    for(var i=0;i<3;i++){
      var a=i/3*Math.PI*2+0.5;
      var fx=x+Math.cos(a)*64,fy=y+Math.sin(a)*64;
      g.lineWidth=Math.max(1.6,6*k);g.beginPath();
      g.moveTo(X(fx),Y(fy));g.lineTo(X(x+Math.cos(a)*10),Y(y+Math.sin(a)*10));
      g.stroke();
      disc(fx,fy,7,"#3d4c5a","rgba(170,200,228,.35)",1);
    }
    /* saucer: muted roof disc, dim window band, small mast cap */
    disc(x,y,26,"#4c5c6c","rgba(190,214,236,.5)",1.3);
    disc(x,y,20,null,"rgba(255,205,140,.45)",2.2);
    disc(x,y,15,"#57687a","rgba(180,208,232,.3)",1);
    g.fillStyle="rgba(255,220,160,.65)";
    for(var wd=0;wd<14;wd++){
      var wa2=wd/14*Math.PI*2;
      g.beginPath();
      g.arc(X(x+Math.cos(wa2)*20),Y(y+Math.sin(wa2)*20),1.2,0,7);g.fill();
    }
    disc(x,y,4,"#c3d2de");
    disc(x,y,1.8,"#fff3d0");
    /* saucer mullions + leg cross-braces: structure, not a target */
    g.strokeStyle="rgba(160,195,225,.4)";g.lineWidth=1;
    for(var mu=0;mu<18;mu++){
      var ma=mu/18*Math.PI*2;
      g.beginPath();
      g.moveTo(X(x+Math.cos(ma)*15),Y(y+Math.sin(ma)*15));
      g.lineTo(X(x+Math.cos(ma)*26),Y(y+Math.sin(ma)*26));g.stroke();
    }
    g.strokeStyle="rgba(90,115,140,.55)";g.lineWidth=Math.max(1,1.6*k);
    for(var br2=0;br2<3;br2++){
      var ba1=br2/3*Math.PI*2+0.5,ba2=(br2+1)/3*Math.PI*2+0.5;
      g.beginPath();
      g.moveTo(X(x+Math.cos(ba1)*44),Y(y+Math.sin(ba1)*44));
      g.lineTo(X(x+Math.cos(ba2)*44),Y(y+Math.sin(ba2)*44));g.stroke();
    }
  })();
  g.save();g.translate(X(SEA.market.x),Y(SEA.market.y));g.rotate(-diag);
  drawPikeMarket(g,k);
  g.restore();
  /* Great Wheel on its pier: glowing ring (dynamic glow adds life) */
  disc(SEA.wheel.x,SEA.wheel.y,31,"rgba(255,205,130,.08)");
  disc(SEA.wheel.x,SEA.wheel.y,26,null,"rgba(205,230,248,.72)",2);
  disc(SEA.wheel.x,SEA.wheel.y,19,null,"rgba(160,198,228,.42)",1.2);
  g.strokeStyle="rgba(180,216,242,.28)";g.lineWidth=1;
  for(var ws2=0;ws2<8;ws2++){
    var wa=ws2/8*Math.PI*2;
    g.beginPath();g.moveTo(X(SEA.wheel.x),Y(SEA.wheel.y));
    g.lineTo(X(SEA.wheel.x+Math.cos(wa)*26),
      Y(SEA.wheel.y+Math.sin(wa)*26));g.stroke();
    disc(SEA.wheel.x+Math.cos(wa)*26,SEA.wheel.y+Math.sin(wa)*26,
      3.4,"rgba(255,220,160,.8)");
  }
  disc(SEA.wheel.x,SEA.wheel.y,4.5,"#dbe9f4");
  /* A-frame support legs down to the pier + gondola cabins */
  g.strokeStyle="rgba(190,218,242,.65)";g.lineWidth=Math.max(1.2,2.2*k);
  g.lineCap="round";
  [[-30,-34],[30,-34],[-30,34],[30,34]].forEach(function(foot){
    g.beginPath();
    g.moveTo(X(SEA.wheel.x),Y(SEA.wheel.y));
    g.lineTo(X(SEA.wheel.x+foot[0]),Y(SEA.wheel.y+foot[1]));g.stroke();
    disc(SEA.wheel.x+foot[0],SEA.wheel.y+foot[1],3.4,"rgba(70,88,106,.95)");
  });
  for(var gd=0;gd<16;gd++){
    var ga2=gd/16*Math.PI*2+0.2;
    g.fillStyle=gd%2?"rgba(255,214,150,.9)":"rgba(190,224,248,.9)";
    g.fillRect(X(SEA.wheel.x+Math.cos(ga2)*26)-2.2*k,
      Y(SEA.wheel.y+Math.sin(ga2)*26)-2.2*k,4.4*k,4.4*k);
  }
  /* Lumen Field: seating bowl, twin roof trusses, yard lines */
  g.save();g.translate(X(SEA.lumen.x),Y(SEA.lumen.y));g.rotate(0.14);
  g.fillStyle="rgba(0,0,0,.45)";
  g.beginPath();g.ellipse(4,5,116*k,88*k,0,0,7);g.fill();
  g.fillStyle="#78848e";
  g.beginPath();g.ellipse(0,0,116*k,88*k,0,0,7);g.fill();
  for(var tier2=0;tier2<4;tier2++){
    g.strokeStyle="rgba(38,50,62,"+(0.3+tier2*0.15)+")";g.lineWidth=1.4;
    g.beginPath();
    g.ellipse(0,0,(116-tier2*10)*k,(88-tier2*8)*k,0,0,7);g.stroke();
  }
  for(var seat=0;seat<260;seat++){ /* crowd speckle in the bowl */
    var seh=hash(seat*37,3),sea2=seh*Math.PI*2;
    var ser=0.68+hash(3,seat*29)*0.3;
    g.fillStyle=seh>0.6?"rgba(232,238,246,.35)":"rgba(20,30,44,.4)";
    g.fillRect(Math.cos(sea2)*116*ser*k,Math.sin(sea2)*88*ser*k,1.6,1.6);
  }
  g.fillStyle="#264834";
  g.beginPath();g.ellipse(0,0,76*k,50*k,0,0,7);g.fill();
  g.save();
  g.beginPath();g.ellipse(0,0,76*k,50*k,0,0,7);g.clip();
  g.strokeStyle="rgba(240,246,240,.6)";g.lineWidth=1;
  for(var yd2=-6;yd2<=6;yd2++){
    g.beginPath();g.moveTo(yd2*11*k,-52*k);g.lineTo(yd2*11*k,52*k);g.stroke();
  }
  g.restore();
  /* twin white roof arcs over the long sides */
  [-1,1].forEach(function(sd){
    g.strokeStyle="rgba(235,242,248,.9)";g.lineWidth=Math.max(2,7*k);
    g.beginPath();g.ellipse(0,sd*6*k,104*k,74*k,0,sd>0?0.25:Math.PI+0.25,
      sd>0?Math.PI-0.25:Math.PI*2-0.25);g.stroke();
    g.strokeStyle="rgba(120,140,160,.8)";g.lineWidth=1.1;
    for(var tr2=0;tr2<9;tr2++){
      var ta2=(sd>0?0.3:Math.PI+0.3)+tr2*(Math.PI-0.6)/8;
      g.beginPath();
      g.moveTo(Math.cos(ta2)*96*k,Math.sin(ta2)*66*k+sd*6*k);
      g.lineTo(Math.cos(ta2)*110*k,Math.sin(ta2)*80*k+sd*6*k);g.stroke();
    }
  });
  g.restore();
  /* T-Mobile Park: bowl, offset retractable roof panels, diamond */
  g.save();g.translate(X(SEA.tmobile.x),Y(SEA.tmobile.y));g.rotate(-0.2);
  g.fillStyle="rgba(0,0,0,.45)";
  g.beginPath();g.ellipse(4,5,108*k,84*k,0,0,7);g.fill();
  g.fillStyle="#6e7a84";
  g.beginPath();g.ellipse(0,0,108*k,84*k,0,0,7);g.fill();
  for(var tier3=0;tier3<3;tier3++){
    g.strokeStyle="rgba(38,50,62,"+(0.3+tier3*0.16)+")";g.lineWidth=1.4;
    g.beginPath();
    g.ellipse(0,0,(108-tier3*10)*k,(84-tier3*8)*k,0,0,7);g.stroke();
  }
  g.fillStyle="#2a5238";
  g.beginPath();g.ellipse(6*k,0,72*k,52*k,0,0,7);g.fill();
  /* infield diamond + foul lines */
  g.save();g.translate(-16*k,0);g.rotate(0.0);
  g.fillStyle="#9a7a52";
  g.beginPath();g.moveTo(0,-24*k);g.lineTo(24*k,0);g.lineTo(0,24*k);
  g.lineTo(-24*k,0);g.closePath();g.fill();
  g.fillStyle="#2a5238";
  g.beginPath();g.moveTo(0,-15*k);g.lineTo(15*k,0);g.lineTo(0,15*k);
  g.lineTo(-15*k,0);g.closePath();g.fill();
  g.strokeStyle="rgba(250,250,240,.75)";g.lineWidth=1.1;
  g.beginPath();g.moveTo(0,0);g.lineTo(62*k,-44*k);
  g.moveTo(0,0);g.lineTo(62*k,44*k);g.stroke();
  g.restore();
  /* retractable roof panels parked over the west bowl */
  for(var rp2=0;rp2<3;rp2++){
    g.fillStyle=rp2%2?"rgba(150,162,172,.92)":"rgba(128,140,150,.92)";
    g.beginPath();
    g.ellipse((-58+rp2*16)*k,0,26*k,(76-rp2*8)*k,0,Math.PI*0.62,Math.PI*1.38);
    g.lineTo((-58+rp2*16)*k,0);g.closePath();g.fill();
    g.strokeStyle="rgba(50,64,78,.7)";g.lineWidth=1;g.stroke();
  }
  g.restore();
  /* port container yard, SW SODO: aligned stacks in rows, gantry
     cranes on rails along the water */
  for(var row2=0;row2<8;row2++)for(var col2=0;col2<4;col2++){
    var ch2=hash(row2*31+col2*7,3);
    if(ch2<0.2)continue;
    var cy2=-930-row2*58;
    g.save();
    g.translate(X(seaShoreX(cy2)+86+col2*66),Y(cy2));
    g.rotate(0.03);
    g.fillStyle=["#7a4a3a","#3a5a72","#5a6e46","#8a6a3a","#6e4a5a"][Math.floor(ch2*97)%5];
    g.globalAlpha=0.6;
    g.fillRect(-27*k,-9*k,54*k,18*k);
    g.fillStyle="rgba(255,255,255,.12)";
    g.fillRect(-27*k,-9*k,54*k,4*k);
    g.strokeStyle="rgba(10,14,20,.45)";g.lineWidth=1;
    for(var rib=1;rib<6;rib++){
      g.beginPath();g.moveTo((-27+rib*9)*k,-9*k);
      g.lineTo((-27+rib*9)*k,9*k);g.stroke();
    }
    g.restore();
  }
  g.globalAlpha=1;
  [[-60,-920],[10,-1120],[70,-1320]].forEach(function(cr){
    g.save();g.translate(X(cr[0]),Y(cr[1]));g.rotate(0.5);
    g.strokeStyle="rgba(160,178,196,.5)";g.lineWidth=Math.max(1.2,2.4*k);
    g.strokeRect(-52*k,-16*k,104*k,32*k);
    g.beginPath();g.moveTo(-52*k,0);g.lineTo(52*k,0);g.stroke();
    g.fillStyle="rgba(200,216,232,.7)";
    [[-52,-16],[52,-16],[-52,16],[52,16]].forEach(function(lg){
      g.beginPath();g.arc(lg[0]*k,lg[1]*k,3.2*k,0,7);g.fill();
    });
    g.restore();
  });
  /* Washington ferry in plan: double-ended white hull, green stripe,
     open car decks at both ends, two window decks, soft wake */
  function ferry(fx,fy,heading,s){
    g.save();g.translate(X(fx),Y(fy));g.rotate(-heading);g.scale(s,s);
    g.strokeStyle="rgba(170,220,245,.3)";g.lineWidth=Math.max(1,2*k);
    g.beginPath();
    g.moveTo(-60*k,10*k);g.quadraticCurveTo(-110*k,20*k,-150*k,34*k);
    g.moveTo(-60*k,-10*k);g.quadraticCurveTo(-110*k,-20*k,-150*k,-34*k);
    g.stroke();
    g.strokeStyle="rgba(220,240,252,.4)";
    g.beginPath();g.moveTo(-62*k,0);g.lineTo(-128*k,0);g.stroke();
    g.fillStyle="rgba(0,0,0,.4)";
    g.beginPath();
    g.moveTo(-58*k,-13*k+3);g.lineTo(44*k,-13*k+3);g.lineTo(64*k,3);
    g.lineTo(44*k,13*k+3);g.lineTo(-58*k,13*k+3);g.closePath();g.fill();
    g.fillStyle="#dfe6ea";
    g.beginPath();
    g.moveTo(-58*k,-13*k);g.lineTo(44*k,-13*k);g.lineTo(64*k,0);
    g.lineTo(44*k,13*k);g.lineTo(-58*k,13*k);g.closePath();g.fill();
    g.fillStyle="#1d6b4a"; /* WSF green stripe */
    g.fillRect(-58*k,-13*k,102*k,3*k);g.fillRect(-58*k,10*k,102*k,3*k);
    /* open car decks, both ends */
    g.fillStyle="#2a343e";
    g.fillRect(-56*k,-8*k,16*k,16*k);g.fillRect(38*k,-8*k,16*k,16*k);
    g.fillStyle="rgba(255,220,160,.75)";
    for(var cd=0;cd<3;cd++){
      g.fillRect((-53+cd*5)*k,-5*k,3*k,2.4*k);
      g.fillRect((41+cd*5)*k,3*k,3*k,2.4*k);
    }
    /* superstructure: two decks of windows + funnel */
    g.fillStyle="#c9d4da";g.fillRect(-38*k,-10*k,74*k,20*k);
    g.fillStyle="#e8eef2";g.fillRect(-30*k,-7.5*k,58*k,15*k);
    g.fillStyle="#33566e";
    for(var wn=0;wn<11;wn++){
      g.fillRect((-34+wn*6.4)*k,-9.4*k,4*k,2.6*k);
      g.fillRect((-34+wn*6.4)*k,6.8*k,4*k,2.6*k);
    }
    g.fillStyle="rgba(255,214,150,.9)";
    for(var wn2=0;wn2<8;wn2++)g.fillRect((-26+wn2*6.8)*k,-2*k,4.4*k,3.6*k);
    g.fillStyle="#1d6b4a";g.fillRect(-4*k,-4*k,10*k,8*k);
    g.fillStyle="#10161e";g.fillRect(-4*k,-4*k,10*k,2.4*k);
    g.strokeStyle="rgba(30,50,66,.65)";g.lineWidth=1.1;
    g.beginPath();
    g.moveTo(-58*k,-13*k);g.lineTo(44*k,-13*k);g.lineTo(64*k,0);
    g.lineTo(44*k,13*k);g.lineTo(-58*k,13*k);g.closePath();g.stroke();
    g.restore();
  }
  ferry(SEA.ferry.x,SEA.ferry.y,0.5,1);
  ferry(SEA.ferry2.x,SEA.ferry2.y,0.9,0.72);
  /* sailboat wakes */
  [[-900,240],[-640,-520],[-1150,-260]].forEach(function(bp){
    g.strokeStyle="rgba(200,230,250,.5)";g.lineWidth=1.4;
    g.beginPath();g.moveTo(X(bp[0]),Y(bp[1]));
    g.lineTo(X(bp[0]-46),Y(bp[1]-30));g.stroke();
    disc(bp[0],bp[1],4,"rgba(240,248,255,.95)");
  });
  /* Elliott Bay label, quiet, along the shore */
  g.save();g.translate(X(-1010),Y(-430));g.rotate(1.14);
  g.fillStyle="rgba(165,215,245,.3)";
  g.font="800 "+Math.max(9,29*k)+"px system-ui";
  g.textAlign="center";g.textBaseline="middle";
  g.fillText("E L L I O T T   B A Y",0,0);
  g.restore();

  g.save();g.translate(X(315),Y(1980));g.rotate(0.06);
  g.fillStyle="rgba(165,215,245,.3)";
  g.font="800 "+Math.max(9,30*k)+"px system-ui";
  g.textAlign="center";g.textBaseline="middle";
  g.fillText("L A K E   U N I O N",0,0);
  g.restore();

  noiseOverlay(g,0,0,c.width,c.height,83,k,23,36,0.15,15,27);
  seaBackdrop={canvas:c,minX:minX,maxY:maxY,k:k};
  return seaBackdrop;
}
function drawSeattleBackdrop(){
  if(!currentTheme||currentTheme.id!=="seattle")return false;
  var bd=buildSeattleBackdrop();
  var sc=viewScale(),k=bd.k;
  var c=Math.cos(camPhi),sn=Math.sin(camPhi);
  var ox=bd.minX-cam.x-camOffX,oy=cam.y+camOffY-bd.maxY;
  ctx.setTransform(DPR*sc/k*c,DPR*sc/k*sn,-DPR*sc/k*sn,DPR*sc/k*c,
    DPR*(W/2+sc*(ox*c-oy*sn)),DPR*(anchorY()+sc*(ox*sn+oy*c)));
  var img=bd.canvas;
  var corners=[[0,0],[W,0],[0,H],[W,H]],sx0=1e18,sy0=1e18,sx1=-1e18,sy1=-1e18;
  for(var ci=0;ci<4;ci++){
    var px=(corners[ci][0]-W/2)/sc,py=(corners[ci][1]-anchorY())/sc;
    var lx=(px*c+py*sn)-ox,ly=(-px*sn+py*c)-oy;
    sx0=Math.min(sx0,lx*k);sx1=Math.max(sx1,lx*k);
    sy0=Math.min(sy0,ly*k);sy1=Math.max(sy1,ly*k);
  }
  sx0=Math.max(0,Math.floor(sx0)-2);sy0=Math.max(0,Math.floor(sy0)-2);
  sx1=Math.min(img.width,Math.ceil(sx1)+2);
  sy1=Math.min(img.height,Math.ceil(sy1)+2);
  /* R4: once detail is opaque (sc>1.05) the backdrop only ghosts
     through the feather band; fade it out under gameplay/intro.
     Menu (G null, wider view) keeps the whole-city backdrop. */
  var bdAlpha=G?Math.max(0,Math.min(1,1-(sc-0.85)/0.5)):1;
  if(sx1>sx0&&sy1>sy0&&bdAlpha>0.01){
    if(bdAlpha<1)ctx.globalAlpha=bdAlpha;
    ctx.drawImage(img,sx0,sy0,sx1-sx0,sy1-sy0,sx0,sy0,sx1-sx0,sy1-sy0);
    ctx.globalAlpha=1;
  }
  ctx.setTransform(DPR,0,0,DPR,0,0);
  return true;
}
/* Dynamic glow over the baked landmarks: wheel spokes turn, needle
   beacon pulses. True positions (SEA), metre-sized with px floors so
   they read in the intro and stay honest in gameplay. */
function drawSeattleWaterfront(sc){
  if(!currentTheme||currentTheme.id!=="seattle")return;
  /* Crisp waterfront at gameplay scale: the backdrop bake is an
     intro-scale image, so piers/shoreline redraw as vectors when
     close (same geometry as the bake, metre-true). */
  if(sc>0.65){
    /* cross-fade with the backdrop bake (also hides its piers,
       which sit at bake rotation, under the water cover below) */
    ctx.save();
    ctx.globalAlpha=Math.max(0,Math.min(1,(sc-0.65)/0.5));
    function shorePath(off){
      ctx.beginPath();var started=false;
      for(var wy=-700;wy<=820;wy+=36){
        var sp=toScreen(seaShoreX(wy)+off,wy);
        if(!started){ctx.moveTo(sp[0],sp[1]);started=true;}
        else ctx.lineTo(sp[0],sp[1]);
      }
    }
    ctx.lineCap="round";ctx.lineJoin="round";
    /* water cover west of the shore: backdrop piers (bake rotation)
       never peek out as disconnected trapezoids at gameplay zoom;
       shore light falloff is painted into the same pass */
    ctx.beginPath();
    for(var wy3=-760;wy3<=860;wy3+=40){
      var sp3=toScreen(seaShoreX(wy3)-2,wy3);
      if(wy3===-760)ctx.moveTo(sp3[0],sp3[1]);else ctx.lineTo(sp3[0],sp3[1]);
    }
    var far1=toScreen(-1500,860),far2=toScreen(-1500,-760);
    ctx.lineTo(far1[0],far1[1]);ctx.lineTo(far2[0],far2[1]);ctx.closePath();
    ctx.fillStyle="rgba(9,42,70,.96)";ctx.fill();
    /* R4 water material at gameplay scale: tonal patches, current
       lines and broken reflection columns west of the shore lights */
    ctx.save();ctx.clip();
    for(var wp4=0;wp4<34;wp4++){
      var wph3=detailHash(wp4*61,23);
      var wy5=-720+wph3*1520;
      var wx5=seaShoreX(wy5)-40-detailHash(23,wp4*41)*300;
      var wps=toScreen(wx5,wy5);
      if(wps[0]<-260||wps[0]>W+260||wps[1]<-260||wps[1]>H+260)continue;
      ctx.fillStyle=wph3>0.5?"rgba(125,195,240,.085)":"rgba(2,14,30,.2)";
      ctx.beginPath();
      ctx.ellipse(wps[0],wps[1],(55+wph3*105)*sc,(30+wph3*55)*sc,
        wph3*2.4+camPhi,0,7);
      ctx.fill();
    }
    [-95,-165,-250].forEach(function(off4,oi){
      ctx.strokeStyle="rgba(150,205,240,"+(0.07-oi*0.018)+")";
      ctx.lineWidth=Math.max(1,1.1*sc);ctx.lineCap="round";
      ctx.beginPath();
      for(var cy4=-700;cy4<=820;cy4+=60){
        var cps=toScreen(seaShoreX(cy4)+off4+Math.sin(cy4/170+oi)*14,cy4);
        if(cy4===-700)ctx.moveTo(cps[0],cps[1]);else ctx.lineTo(cps[0],cps[1]);
      }
      ctx.stroke();
    });
    ctx.lineCap="round";
    for(var ry2=-660;ry2<790;ry2+=36){
      var rh3=detailHash(ry2*1.9,31);
      if(rh3<0.25)continue;
      for(var sg4=0;sg4<6;sg4++){
        var sgh=detailHash(ry2+sg4*29,sg4*7);
        if(sgh<0.38)continue;
        var rx3=seaShoreX(ry2)-12-sg4*17-sgh*8;
        var rp1=toScreen(rx3,ry2+(sgh-0.5)*13);
        var rp2=toScreen(rx3-6-sgh*8,ry2+(sgh-0.5)*13+2.5);
        if(rp1[0]<-50||rp1[0]>W+50||rp1[1]<-50||rp1[1]>H+50)continue;
        ctx.strokeStyle="rgba(255,208,142,"+(0.34*(1-sg4/6)).toFixed(3)+")";
        ctx.lineWidth=Math.max(1,0.85*sc);
        ctx.beginPath();ctx.moveTo(rp1[0],rp1[1]);
        ctx.lineTo(rp2[0],rp2[1]);ctx.stroke();
      }
    }
    ctx.restore();
    for(var gl2=0;gl2<14;gl2++){
      shorePath(-4-gl2*2.6);
      ctx.strokeStyle="rgba(255,212,145,"+(0.028*(1-gl2/14)).toFixed(3)+")";
      ctx.lineWidth=6*sc;ctx.stroke();
    }
    /* water speckle streaks near shore */
    ctx.lineCap="round";
    for(var wy2=-680;wy2<800;wy2+=26){
      var wh2=detailHash(wy2*1.9,11);
      if(wh2<0.4)continue;
      var wx2=seaShoreX(wy2)-14-wh2*52;
      var wp1=toScreen(wx2,wy2),wp2=toScreen(wx2+2,wy2+4+wh2*6);
      if(wp1[0]<-40||wp1[0]>W+40||wp1[1]<-40||wp1[1]>H+40)continue;
      ctx.strokeStyle=wh2>0.78?"rgba(255,205,130,.2)":"rgba(150,205,240,.13)";
      ctx.lineWidth=Math.max(1,0.7*sc);
      ctx.beginPath();ctx.moveTo(wp1[0],wp1[1]);
      ctx.lineTo(wp2[0],wp2[1]);ctx.stroke();
    }
    /* furnished promenade: planting, path, pavement, rail */
    shorePath(20);ctx.strokeStyle="#243128";ctx.lineWidth=10*sc;ctx.stroke();
    shorePath(20.2);ctx.strokeStyle="#3a3e36";ctx.lineWidth=2.6*sc;ctx.stroke();
    shorePath(9.5);ctx.strokeStyle="#4e524c";ctx.lineWidth=7*sc;ctx.stroke();
    shorePath(13.6);ctx.strokeStyle="rgba(255,220,160,.2)";
    ctx.lineWidth=Math.max(1,1.1*sc);ctx.stroke();
    shorePath(5.6);ctx.strokeStyle="rgba(190,205,218,.3)";
    ctx.lineWidth=Math.max(1,1*sc);ctx.stroke();
    shorePath(2);ctx.strokeStyle="rgba(150,160,168,.65)";
    ctx.lineWidth=Math.max(1.4,2.6*sc);ctx.stroke();
    shorePath(-4);ctx.strokeStyle="rgba(205,235,250,.4)";
    ctx.lineWidth=Math.max(1,1.7*sc);ctx.stroke();
    /* planting beds with visible structure + pavement joints */
    for(var sb2=-660;sb2<780;sb2+=34){
      var bedH=detailHash(sb2*1.7,3);
      var c1=toScreen(seaShoreX(sb2)+16,sb2),c2=toScreen(seaShoreX(sb2+30)+16,sb2+30);
      var c3=toScreen(seaShoreX(sb2+30)+24,sb2+30),c4=toScreen(seaShoreX(sb2)+24,sb2);
      if(c1[0]<-120||c1[0]>W+120||c1[1]<-120||c1[1]>H+120)continue;
      ctx.fillStyle=bedH>0.5?"rgba(18,32,22,.6)":"rgba(48,64,50,.45)";
      ctx.beginPath();
      ctx.moveTo(c1[0],c1[1]);ctx.lineTo(c2[0],c2[1]);
      ctx.lineTo(c3[0],c3[1]);ctx.lineTo(c4[0],c4[1]);ctx.closePath();ctx.fill();
      ctx.strokeStyle="rgba(14,18,22,.55)";ctx.lineWidth=Math.max(1,0.8*sc);
      var j1=toScreen(seaShoreX(sb2)+6,sb2),j2=toScreen(seaShoreX(sb2)+13,sb2);
      ctx.beginPath();ctx.moveTo(j1[0],j1[1]);ctx.lineTo(j2[0],j2[1]);ctx.stroke();
    }
    /* lamp rhythm along the rail: pool + head every 36m */
    for(var ly=-648;ly<790;ly+=36){
      var lp2=toScreen(seaShoreX(ly)+9.5,ly);
      if(lp2[0]<-60||lp2[0]>W+60||lp2[1]<-60||lp2[1]>H+60)continue;
      var lpool=ctx.createRadialGradient(lp2[0],lp2[1],0,lp2[0],lp2[1],7*sc);
      lpool.addColorStop(0,"rgba(255,220,160,.2)");
      lpool.addColorStop(1,"rgba(255,220,160,0)");
      ctx.fillStyle=lpool;
      ctx.beginPath();ctx.arc(lp2[0],lp2[1],7*sc,0,7);ctx.fill();
      ctx.fillStyle="rgba(255,232,185,.95)";
      ctx.beginPath();ctx.arc(lp2[0],lp2[1],Math.max(1.4,1.05*sc),0,7);ctx.fill();
    }
    /* promenade trees + lamps, crisp */
    for(var ty=-660;ty<800;ty+=30){
      var th=detailHash(ty*1.3,7);
      if(th<0.3)continue;
      var tp=toScreen(seaShoreX(ty)+16.5+th*4.5,ty);
      if(tp[0]<-60||tp[0]>W+60||tp[1]<-60||tp[1]>H+60)continue;
      ctx.fillStyle="rgba(0,0,0,.42)"; /* canopy shadow */
      ctx.beginPath();
      ctx.arc(tp[0]+2.2*sc,tp[1]+2.8*sc,5.4*sc,0,7);ctx.fill();
      for(var lb=0;lb<6;lb++){
        var lh=detailHash(ty+lb*13,lb*7);
        ctx.fillStyle=lb%3===0?"rgba(52,96,58,.96)":
          (lb?"rgba(34,70,44,.96)":"rgba(24,52,34,.96)");
        ctx.beginPath();
        ctx.arc(tp[0]+(lh-0.5)*11*sc,tp[1]+(detailHash(lb,ty)-0.5)*11*sc,
          (2.6+lh*2.2)*sc,0,7);ctx.fill();
      }
      ctx.fillStyle="rgba(140,190,140,.2)"; /* lit NW top */
      ctx.beginPath();
      ctx.arc(tp[0]-2.4*sc,tp[1]-2.8*sc,3*sc,0,7);ctx.fill();
      if(th>0.74){
        var lp=toScreen(seaShoreX(ty)+12,ty);
        ctx.fillStyle="rgba(255,226,170,.95)";
        ctx.beginPath();ctx.arc(lp[0],lp[1],Math.max(1.4,1.1*sc),0,7);ctx.fill();
      }
    }
    /* finger piers with sheds, pilings, moored boats */
    for(var py=520;py>=-540;py-=76){
      var sx=seaShoreX(py)-2;
      var pp=toScreen(sx,py);
      if(pp[0]<-340||pp[0]>W+340||pp[1]<-340||pp[1]>H+340)continue;
      var ph=detailHash(py,7);
      var len=py>-120&&py<40?96:54+ph*40;
      var wid=24+detailHash(py,13)*10;
      ctx.save();ctx.translate(pp[0],pp[1]);
      ctx.rotate(camPhi+Math.atan2(0.42,-0.91)+(ph-0.5)*0.07);
      ctx.scale(sc,sc);
      drawPier(ctx,len,wid,ph,1,true);
      ctx.restore();
    }
    ctx.restore();
  }
}
function drawSeattleScene(sc){
  var u=Math.max(sc,0.14);
  var ws=toScreen(SEA.wheel.x,SEA.wheel.y);
  if(ws[0]>-120&&ws[0]<W+120&&ws[1]>-120&&ws[1]<H+120){
    var wr=Math.min(26*u,38);
    var halo=ctx.createRadialGradient(ws[0],ws[1],2,ws[0],ws[1],wr*1.7);
    halo.addColorStop(0,"rgba(255,214,150,.09)");
    halo.addColorStop(1,"rgba(255,214,150,0)");
    ctx.fillStyle=halo;
    ctx.beginPath();ctx.arc(ws[0],ws[1],wr*1.9,0,7);ctx.fill();
    ctx.strokeStyle="rgba(210,236,252,.68)";
    ctx.lineWidth=Math.max(1.2,2.2*u);
    ctx.beginPath();ctx.arc(ws[0],ws[1],wr,0,7);ctx.stroke();
    ctx.strokeStyle="rgba(190,218,242,.55)";
    ctx.lineWidth=Math.max(1.2,1.8*u);ctx.lineCap="round";
    [[-0.95,1.05],[0.95,1.05]].forEach(function(foot){
      ctx.beginPath();ctx.moveTo(ws[0],ws[1]);
      ctx.lineTo(ws[0]+foot[0]*wr,ws[1]+foot[1]*wr);ctx.stroke();
    });
    for(var i=0;i<8;i++){
      var a=i/8*Math.PI*2+performance.now()/26000;
      ctx.strokeStyle="rgba(185,220,248,.2)";ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(ws[0],ws[1]);
      ctx.lineTo(ws[0]+Math.cos(a)*wr,ws[1]+Math.sin(a)*wr);ctx.stroke();
      ctx.fillStyle="rgba(255,220,160,.95)";
      ctx.beginPath();
      ctx.arc(ws[0]+Math.cos(a)*wr,ws[1]+Math.sin(a)*wr,
        Math.min(5,Math.max(1.3,3.4*u)),0,7);ctx.fill();
    }
  }
  var ns=toScreen(SEA.needle.x,SEA.needle.y);
  if(ns[0]>-120&&ns[0]<W+120&&ns[1]>-120&&ns[1]<H+120){
    var pulse=0.5+0.5*Math.sin(performance.now()/900);
    var nh=ctx.createRadialGradient(ns[0],ns[1],1,ns[0],ns[1],30*u+8);
    nh.addColorStop(0,"rgba(190,230,255,"+(0.1+0.08*pulse)+")");
    nh.addColorStop(1,"rgba(190,230,255,0)");
    ctx.fillStyle=nh;
    ctx.beginPath();ctx.arc(ns[0],ns[1],30*u+8,0,7);ctx.fill();
  }
}
/* ---- R4 downtown identity (P1-7): form, not text ----
   Monorail guideway over 5th Avenue with a moving train, and
   sightline form-icons at the frame edge for the Wheel / Market /
   Needle / stadium when they are near but off-screen. Seattle in
   3s must not depend on the intro or on street-name chips. */
var MONORAIL=[[ -400,950],[-260,820],[-120,640],[-40,470],[-12,364],
  [36,242],[85,164],[115,89],[192,-10],[214,-84],[270,-138],
  [314,-231],[354,-272],[386,-315]];
function drawMonorail(sc){
  if(!currentTheme||currentTheme.id!=="seattle"||sc<0.8)return;
  var pts=MONORAIL;
  /* twin beams with SE shadow, pillars every ~28m */
  [-1.7,1.7].forEach(function(off){
    [true,false].forEach(function(shadow){
      ctx.strokeStyle=shadow?"rgba(3,6,12,.32)":"rgba(150,166,184,.48)";
      ctx.lineWidth=Math.max(1,(shadow?1.3:0.8)*sc);
      ctx.lineCap="round";ctx.lineJoin="round";
      ctx.beginPath();
      var started=false;
      for(var i=0;i<pts.length-1;i++){
        var a=pts[i],b=pts[i+1];
        var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;
        var nx=-dy/L*off+(shadow?3.2:0),ny=dx/L*off+(shadow?-4:0);
        var s1=toScreen(a[0]+nx,a[1]+ny),s2=toScreen(b[0]+nx,b[1]+ny);
        if(s1[0]<-80||s1[0]>W+80||s1[1]<-80||s1[1]>H+80){
          if(s2[0]<-80||s2[0]>W+80||s2[1]<-80||s2[1]>H+80){
            started=false;continue;
          }
        }
        if(!started){ctx.moveTo(s1[0],s1[1]);started=true;}
        ctx.lineTo(s2[0],s2[1]);
      }
      ctx.stroke();
    });
  });
  var total=0,segs=[];
  for(var i2=0;i2<pts.length-1;i2++){
    var l2=Math.hypot(pts[i2+1][0]-pts[i2][0],pts[i2+1][1]-pts[i2][1]);
    segs.push(l2);total+=l2;
  }
  function pointAt(d){
    d=((d%total)+total)%total;
    for(var i3=0;i3<segs.length;i3++){
      if(d<=segs[i3]){
        var a=pts[i3],b=pts[i3+1],f=segs[i3]?d/segs[i3]:0;
        return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,
          Math.atan2(b[1]-a[1],b[0]-a[0])];
      }
      d-=segs[i3];
    }
    return [pts[0][0],pts[0][1],0];
  }
  for(var pd=14;pd<total;pd+=28){ /* pillars */
    var pp=pointAt(pd),ps=toScreen(pp[0],pp[1]);
    if(ps[0]<-40||ps[0]>W+40||ps[1]<-40||ps[1]>H+40)continue;
    ctx.fillStyle="rgba(3,6,12,.4)";
    ctx.beginPath();
    ctx.ellipse(ps[0]+3*sc,ps[1]+4*sc,3.4*sc,2.4*sc,0.6,0,7);ctx.fill();
    ctx.fillStyle="rgba(120,134,150,.9)";
    ctx.beginPath();ctx.arc(ps[0],ps[1],Math.max(1.2,1.5*sc),0,7);ctx.fill();
  }
  /* train: ping-pong along the guideway, red/blue by cycle */
  var cycle=performance.now()/1000*(reduceMotion?0:9); /* 9 m/s */
  var phase=(cycle%(total*2));
  var trainD=phase<total?phase:total*2-phase;
  var dirSign=phase<total?1:-1;
  var trainCol=Math.floor(cycle/(total*2))%2?"#3a6ea8":"#b03a34";
  for(var car=0;car<2;car++){
    var cp=pointAt(trainD-dirSign*car*19);
    var cs=toScreen(cp[0],cp[1]);
    if(cs[0]<-70||cs[0]>W+70||cs[1]<-70||cs[1]>H+70)continue;
    var ang=camPhi-cp[2]; /* world heading -> screen angle */
    if(dirSign<0)ang+=Math.PI;
    ctx.save();ctx.translate(cs[0],cs[1]);ctx.rotate(ang);ctx.scale(sc,sc);
    ctx.fillStyle="rgba(3,6,12,.45)";
    ctx.fillRect(-8.5+2.6,-2.1+3.4,17,4.2);
    ctx.fillStyle=trainCol;
    ctx.beginPath();
    ctx.moveTo(-8.5,-2.1);ctx.lineTo(5.5,-2.1);
    ctx.quadraticCurveTo(9.5,0,5.5,2.1);ctx.lineTo(-8.5,2.1);
    ctx.quadraticCurveTo(-9.8,0,-8.5,-2.1);ctx.closePath();ctx.fill();
    ctx.fillStyle="rgba(235,244,252,.92)"; /* roof stripe */
    ctx.fillRect(-7.6,-1.15,13.6,2.3);
    ctx.fillStyle="rgba(28,44,62,.9)"; /* window band */
    for(var wn3=0;wn3<5;wn3++)ctx.fillRect(-6.8+wn3*2.9,-0.85,2.1,1.7);
    ctx.fillStyle="rgba(255,240,200,.95)"; /* headlight */
    ctx.beginPath();ctx.arc(8.6,0,0.75,0,7);ctx.fill();
    ctx.restore();
  }
}
/* Sightline form-icons: nearest Seattle landmarks off-screen but
   within 850m, drawn as their plan silhouettes at the frame edge in
   the true direction. Clear state only; never fights a chase. */
function drawSeattleSightlines(){
  if(!currentTheme||currentTheme.id!=="seattle")return;
  if(!G||G.phase!=="playing"||introZoom||G.seenNow||G.searching)return;
  var marks=[
    {kind:"wheel",x:SEA.wheel.x,y:SEA.wheel.y},
    {kind:"market",x:SEA.market.x,y:SEA.market.y},
    {kind:"needle",x:SEA.needle.x,y:SEA.needle.y},
    {kind:"stadium",x:SEA.lumen.x,y:SEA.lumen.y}
  ].map(function(m){
    m.d=Math.hypot(m.x-G.player.x,m.y-G.player.y);
    m.s=toScreen(m.x,m.y);
    return m;
  }).filter(function(m){
    return m.d<850&&(m.s[0]<26||m.s[0]>W-26||m.s[1]<150||m.s[1]>H-70);
  }).sort(function(a,b){return a.d-b.d;}).slice(0,3);
  marks.forEach(function(m){
    var ex=Math.max(30,Math.min(W-30,m.s[0]));
    var ey=Math.max(172,Math.min(H-150,m.s[1])); /* clear of speedo/queue chip */
    var fade=Math.max(0.35,1-m.d/1100);
    ctx.save();ctx.translate(ex,ey);ctx.globalAlpha=fade;
    ctx.fillStyle="rgba(8,14,24,.72)";
    ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.fill();
    ctx.strokeStyle="rgba(190,214,240,.35)";ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.stroke();
    /* direction tick toward the landmark */
    var ta=Math.atan2(m.s[1]-ey,m.s[0]-ex);
    ctx.fillStyle="rgba(255,214,150,.9)";
    ctx.save();ctx.rotate(ta);
    ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(15,-3.4);ctx.lineTo(15,3.4);
    ctx.closePath();ctx.fill();ctx.restore();
    if(m.kind==="wheel"){
      ctx.strokeStyle="rgba(205,232,252,.95)";ctx.lineWidth=1.7;
      ctx.beginPath();ctx.arc(0,-1,9.5,0,7);ctx.stroke();
      ctx.lineWidth=1;
      for(var sp3=0;sp3<6;sp3++){
        var sa3=sp3/6*Math.PI*2;
        ctx.beginPath();ctx.moveTo(0,-1);
        ctx.lineTo(Math.cos(sa3)*9.5,-1+Math.sin(sa3)*9.5);ctx.stroke();
        ctx.fillStyle="rgba(255,220,160,.95)";
        ctx.beginPath();
        ctx.arc(Math.cos(sa3)*9.5,-1+Math.sin(sa3)*9.5,1.6,0,7);ctx.fill();
      }
      ctx.strokeStyle="rgba(190,218,242,.8)";
      ctx.beginPath();ctx.moveTo(0,-1);ctx.lineTo(-7,12);
      ctx.moveTo(0,-1);ctx.lineTo(7,12);ctx.stroke();
    }else if(m.kind==="needle"){
      ctx.strokeStyle="rgba(168,216,240,.85)";ctx.lineWidth=1.6;
      [[-10,11],[10,11],[0,13]].forEach(function(foot){
        ctx.beginPath();ctx.moveTo(0,-3);
        ctx.lineTo(foot[0],foot[1]);ctx.stroke();
      });
      ctx.fillStyle="rgba(76,92,108,.98)";
      ctx.beginPath();ctx.ellipse(0,-5,11,4.6,0,0,7);ctx.fill();
      ctx.strokeStyle="rgba(255,205,140,.8)";ctx.lineWidth=1.2;
      ctx.beginPath();ctx.ellipse(0,-5,11,4.6,0,0,Math.PI);ctx.stroke();
      ctx.strokeStyle="rgba(220,240,252,.9)";
      ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(0,-14);ctx.stroke();
      ctx.fillStyle="#fff3d0";
      ctx.beginPath();ctx.arc(0,-14.5,1.5,0,7);ctx.fill();
    }else if(m.kind==="market"){
      ctx.fillStyle="#5d4a38";
      ctx.fillRect(-12,-6,24,12);
      ctx.fillStyle="#6e5844";ctx.fillRect(-12,-6,24,6);
      ctx.strokeStyle="rgba(255,232,200,.7)";ctx.lineWidth=1.2;
      ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(12,0);ctx.stroke();
      ctx.fillStyle="#c03c2a";ctx.fillRect(-12,3.4,24,3);
      ctx.fillStyle="#e8e2d4";
      ctx.beginPath();ctx.arc(-8.5,4.9,2.1,0,7);ctx.fill();
    }else{ /* stadium bowl */
      ctx.fillStyle="rgba(120,132,142,.95)";
      ctx.beginPath();ctx.ellipse(0,0,12.5,9,0,0,7);ctx.fill();
      ctx.fillStyle="#264834";
      ctx.beginPath();ctx.ellipse(0,0,8.4,5.6,0,0,7);ctx.fill();
      ctx.strokeStyle="rgba(235,242,248,.9)";ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(0,1.5,11,7.6,0,0.25,Math.PI-0.25);ctx.stroke();
      ctx.beginPath();ctx.ellipse(0,-1.5,11,7.6,0,Math.PI+0.25,Math.PI*2-0.25);
      ctx.stroke();
    }
    ctx.restore();
  });
}

function draw(){
  updateFeel(performance.now());
  ctx.setTransform(DPR,0,0,DPR,0,0);
  var bg=ctx.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,desatHex(satPal().ground,0.32,0.72));bg.addColorStop(1,desatHex(satPal().ground,0.32,0.55));
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  var sc=viewScale();
  var viewR=Math.hypot(W,H)/2/sc+80;
  /* camera shake on ram (render only) */
  if(G&&G.shake>0.02){
    ctx.translate((Math.random()-0.5)*7*G.shake,(Math.random()-0.5)*7*G.shake);
    G.shake*=0.86;
  }

  /* Seattle map-match backdrop: whole city under the playable graph */
  var hasBackdrop=drawSeattleBackdrop();
  /* water edge, if the map declares one (Seattle: in the backdrop) */
  if(currentMap&&currentMap.water&&!hasBackdrop){
    var wp=currentMap.water.points;
    ctx.beginPath();
    wp.forEach(function(pt,i){
      var s=toScreen(pt[0],pt[1]);
      if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
    });
    ctx.closePath();
    var wg=ctx.createLinearGradient(0,0,W*0.5,0);
    wg.addColorStop(0,"#071e30");wg.addColorStop(1,"#0d3049");
    ctx.fillStyle=wg;ctx.fill();
    ctx.strokeStyle="rgba(255,196,96,.45)";ctx.lineWidth=2;
    ctx.beginPath();
    var sh1=toScreen(wp[0][0],wp[0][1]),sh2=toScreen(wp[1][0],wp[1][1]);
    ctx.moveTo(sh1[0],sh1[1]);ctx.lineTo(sh2[0],sh2[1]);ctx.stroke();
    if(currentMap.water.label){
      var mid=toScreen((wp[0][0]+wp[1][0])/2-95,(wp[0][1]+wp[1][1])/2);
      if(mid[0]>-80&&mid[0]<W+80&&mid[1]>0&&mid[1]<H){
        ctx.save();ctx.translate(mid[0],mid[1]);
        ctx.rotate(Math.atan2(sh2[1]-sh1[1],sh2[0]-sh1[0])+Math.PI/2);
        ctx.fillStyle="rgba(165,215,245,.38)";
        ctx.font="800 12px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText(currentMap.water.label.split("").join("\u2009"),0,0);
        ctx.restore();
      }
    }
  }

  var hasDetails=drawDetailLayer("ground");
  drawSeattleWaterfront(sc); /* crisp piers/shore under roads+cars */
  /* buildings / blocks: real OSM footprints via the ground layer;
     procedural blocks only for maps without a detail layer */
  if(!hasDetails)BUILDINGS.forEach(function(b){
    if(Math.hypot(b.x-cam.x,b.y-cam.y)>viewR)return;
    var s=toScreen(b.x,b.y);
    ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi-((currentMap&&currentMap.buildingAngle)||0));
    var bw=b.w*sc,bh=b.h*sc;
    ctx.fillStyle="rgba(0,0,0,.5)";
    ctx.fillRect(-bw/2+4,-bh/2+6,bw,bh);
    var shade=14+Math.floor(b.s*8);
    ctx.fillStyle="rgb("+shade+","+(shade+7)+","+(shade+19)+")";
    ctx.fillRect(-bw/2,-bh/2,bw,bh);
    ctx.strokeStyle="rgba(150,180,225,.05)";ctx.lineWidth=1;
    ctx.beginPath();
    ctx.moveTo(0,-bh/2);ctx.lineTo(0,bh/2);
    ctx.moveTo(-bw/2,0);ctx.lineTo(bw/2,0);ctx.stroke();
    ctx.strokeStyle="rgba(175,205,245,.18)";ctx.lineWidth=1.4;
    ctx.strokeRect(-bw/2,-bh/2,bw,bh);
    ctx.strokeStyle="rgba(255,190,96,"+(0.3+b.win*0.35)+")";
    ctx.lineWidth=2;ctx.setLineDash([3,5]);ctx.lineDashOffset=b.s*30;
    ctx.strokeRect(-bw/2+3.5,-bh/2+3.5,bw-7,bh-7);ctx.setLineDash([]);
    if(b.win>0.6){
      ctx.fillStyle="rgba(120,160,210,.35)";
      ctx.fillRect(-bw*0.18,-bh*0.14,bw*0.3,bh*0.24);
      ctx.strokeStyle="rgba(180,205,240,.3)";ctx.lineWidth=1;
      ctx.strokeRect(-bw*0.18,-bh*0.14,bw*0.3,bh*0.24);
    }
    ctx.restore();
  });

  /* roads: casing, asphalt, dashes */
  function roadPass(width,color,dash,cls){
    ctx.strokeStyle=color;ctx.lineWidth=width*sc;ctx.lineCap="round";ctx.lineJoin="round";
    if(dash)ctx.setLineDash([7*sc,8*sc]);else ctx.setLineDash([]);
    ctx.beginPath();
    EDGES.forEach(function(e){
      if(cls&&(e.roadClass==="major")!==(cls==="major"))return;
      var a=NODES[e.a],b=NODES[e.b];
      if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>viewR+e.len/2)return;
      var s1=toScreen(a.x,a.y),s2=toScreen(b.x,b.y);
      ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
    });
    ctx.stroke();ctx.setLineDash([]);
  }
  /* Street canyon: warm sidewalk casing, near-black asphalt, light
     pooled on the street plane (street layer). No continuous gold
     edge: gold is rationed to player intent. Junction discs mask
     glow double-brightening where segments overlap. */
  /* Avenues read wide and lit (fast, exposed); narrow streets read
     tight and dim (slow, concealing) — the trade-off is visible
     before you commit to the turn. */
  /* Avenue: wide, warm-lit, bright casing. Narrow: tight, cool, dim.
     You can read fast-vs-hides from the asphalt before the chip. */
  var SATR=satPal();
  /* dive: the graph streets fade in with the detail layer, so the
     playable rectangle never stamps itself onto the city fabric */
  if(introZoom){var ra=Math.max(0,Math.min(1,(sc-0.38)/0.44));ctx.globalAlpha=0.1+0.9*ra*ra*(3-2*ra);}
  if(sc<1.05) /* satellite scale: lit streets, not a gold grid */
    roadPass(23,"rgba(255,196,120,"+(0.16*(1.05-sc)).toFixed(3)+")",false);
  roadPass(18.6,desatHex(SATR.sidewalk,0.22,0.72),false,"major");
  roadPass(17.2,desatHex(SATR.sidewalk,0.22,0.58),false,"major");
  roadPass(15.7,SATR.asphalt,false,"major");
  roadPass(14.3,shadeHex(SATR.asphalt,1.12),false,"major");
  roadPass(11.0,desatHex(SATR.sidewalk,0.22,0.7),false,"minor");
  roadPass(10.0,desatHex(SATR.sidewalk,0.22,0.6),false,"minor");
  roadPass(9.1,SATR.asphalt,false,"minor");
  roadPass(8.0,shadeHex(SATR.asphalt,1.1),false,"minor");
  /* junction fill only: same asphalt as the arms, no casing ring
     (rings at every node read as a game board from altitude) */
  ctx.fillStyle=shadeHex(satPal().asphalt,1.06);
  NODES.forEach(function(n){
    if(Math.hypot(n.x-cam.x,n.y-cam.y)>viewR)return;
    var s=toScreen(n.x,n.y);
    ctx.beginPath();ctx.arc(s[0],s[1],7.4*sc,0,7);ctx.fill();
  });
  drawDetailLayer("street"); /* lamp pools/wear/neon, under buildings */
  /* edge lines: plain white paint, worn alpha */
  function edgeLines(color,lw){
    ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap="round";
    ctx.beginPath();
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>viewR+e.len/2)return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    var eo=e.roadClass==="major"?7.1:3.7; /* per-class: minor lines
       used to float over the kerb at the major offset */
    var ox=-dy/L*eo,oy=dx/L*eo;
    [1,-1].forEach(function(side){
      var s1=toScreen(a.x+ox*side,a.y+oy*side),s2=toScreen(b.x+ox*side,b.y+oy*side);
      ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
    });
    });
    ctx.stroke();
  }
  if(sc>0.55)edgeLines("rgba(235,240,248,.2)",Math.max(1,0.7*sc));
  /* R4 ground fill at street scale: sidewalk joint ticks + curb
     highlight on avenue edges, so the pavement band has material */
  if(sc>0.8){
    ctx.strokeStyle="rgba(12,16,22,.35)";ctx.lineWidth=Math.max(1,0.5*sc);
    ctx.lineCap="butt";ctx.beginPath();
    EDGES.forEach(function(e){
      if(e.roadClass!=="major")return;
      var a=NODES[e.a],b=NODES[e.b];
      if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>viewR+e.len/2)return;
      var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
      var ux=dx/L,uy=dy/L,pxn=-uy,pyn=ux;
      for(var d=10;d<L-8;d+=11){
        [1,-1].forEach(function(side){
          var cx3=a.x+ux*d+pxn*8.6*side,cy3=a.y+uy*d+pyn*8.6*side;
          var s1=toScreen(cx3-pxn*1.5*side,cy3-pyn*1.5*side);
          var s2=toScreen(cx3+pxn*1.5*side,cy3+pyn*1.5*side);
          ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
        });
      }
    });
    ctx.stroke();
  }
  /* lane dashes on major avenues, offset either side of centre */
  ctx.strokeStyle="rgba(240,244,250,.14)";ctx.lineWidth=Math.max(1,0.62*sc);
  ctx.lineCap="butt";ctx.setLineDash([5*sc,6*sc]);
  ctx.beginPath();
  EDGES.forEach(function(e){
    if(e.roadClass!=="major")return;
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>viewR+e.len/2)return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    var ox=-dy/L*3.55,oy=dx/L*3.55;
    [1,-1].forEach(function(side){
      var s1=toScreen(a.x+ox*side,a.y+oy*side),s2=toScreen(b.x+ox*side,b.y+oy*side);
      ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
    });
  });
  ctx.stroke();ctx.setLineDash([]);
  /* centre dashes: yellow Seattle/Toronto, white Chennai; trimmed
     15m short of each junction so corners have no yellow L traces */
  ctx.strokeStyle=(currentTheme&&currentTheme.paint)||"rgba(250,204,21,.42)";
  ctx.lineWidth=Math.max(1,0.55*sc);ctx.lineCap="butt";
  ctx.setLineDash([6*sc,7*sc]);
  ctx.beginPath();
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>viewR+e.len/2)return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    if(L<36)return;
    var ux=dx/L,uy=dy/L;
    var s1=toScreen(a.x+ux*15,a.y+uy*15),s2=toScreen(b.x-ux*15,b.y-uy*15);
    ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
  });
  ctx.stroke();ctx.setLineDash([]);
  /* continental crosswalks: longitudinal bars set back from the
     junction + a stop line, worn paint alpha */
  NODES.forEach(function(n,ni){
    if(sc<0.85||ADJ[ni].length<3||Math.hypot(n.x-cam.x,n.y-cam.y)>viewR)return;
    ADJ[ni].forEach(function(a){
      var o=NODES[a.to],dx=o.x-n.x,dy=o.y-n.y,L=Math.hypot(dx,dy)||1;
      var ux=dx/L,uy=dy/L,px=-uy,py=ux;
      ctx.strokeStyle="rgba(240,244,250,.24)";
      ctx.lineWidth=0.62*sc;ctx.lineCap="butt";
      for(var st=-2;st<=2;st++){
        var cx2=n.x+ux*12.4+px*st*2.9,cy2=n.y+uy*12.4+py*st*2.9;
        var s1=toScreen(cx2-ux*1.9,cy2-uy*1.9),s2=toScreen(cx2+ux*1.9,cy2+uy*1.9);
        ctx.beginPath();ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);ctx.stroke();
      }
      /* stop line across the approach lane */
      var lx=n.x+ux*15.6,ly=n.y+uy*15.6;
      var q1=toScreen(lx+px*0.4,ly+py*0.4),q2=toScreen(lx+px*6.8,ly+py*6.8);
      ctx.strokeStyle="rgba(240,244,250,.2)";ctx.lineWidth=0.55*sc;
      ctx.beginPath();ctx.moveTo(q1[0],q1[1]);ctx.lineTo(q2[0],q2[1]);ctx.stroke();
    });
  });

  ctx.globalAlpha=1;
  /* In-world street labels dropped: rotated text at speed is clutter;
     the queue chip names the next street upright. POI labels are
     drawn after buildings, gated off during any pursuit. */
  if(!G){ /* menu backdrop: slow pan over the selected city, wider
       than gameplay so streets (not slab rooftops) fill the middle,
       with the current chase's route drawn as the hero line. */
    camZoom+=(0.6-camZoom)*0.04;
    drawDetailLayer("buildings");
    drawDetailLayer("top");
    var mb=currentMap?currentMap.bounds:{minX:-300,maxX:300,minY:-300,maxY:300};
    cam.x=(mb.minX+mb.maxX)/2+Math.sin(performance.now()/9000)*80;
    cam.y=(mb.minY+mb.maxY)/2+Math.cos(performance.now()/11000)*95;
    var menuLv=LEVELS[Math.min(typeof continueLevel==="function"?continueLevel():1,LEVELS.length)-1];
    if(menuLv&&menuLv.corridorRoute&&menuLv.corridorRoute.length>1){
      ctx.save();
      ctx.lineCap="round";ctx.lineJoin="round";
      ctx.strokeStyle="rgba(255,157,46,.28)";ctx.lineWidth=9;
      ctx.beginPath();
      menuLv.corridorRoute.forEach(function(n,i){
        var s=toScreen(NODES[n].x,NODES[n].y);
        if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
      });
      ctx.stroke();
      ctx.strokeStyle="rgba(255,201,60,.9)";ctx.lineWidth=3.4;
      ctx.setLineDash([10,8]);ctx.lineDashOffset=-performance.now()/90;
      ctx.beginPath();
      menuLv.corridorRoute.forEach(function(n,i){
        var s=toScreen(NODES[n].x,NODES[n].y);
        if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
      });
      ctx.stroke();ctx.setLineDash([]);
      var stS=toScreen(NODES[menuLv.start].x,NODES[menuLv.start].y);
      ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(stS[0],stS[1],5,0,7);ctx.fill();
      ctx.strokeStyle="rgba(255,201,60,.95)";ctx.lineWidth=2.4;
      ctx.beginPath();ctx.arc(stS[0],stS[1],9,0,7);ctx.stroke();
      menuLv.exits.forEach(function(n){
        var s=toScreen(NODES[n].x,NODES[n].y);
        ctx.strokeStyle="#4ade80";ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(s[0],s[1],15,0,7);ctx.stroke();
        ctx.fillStyle="rgba(8,30,18,.88)";
        roundRect(s[0]-27,s[1]-38,54,20,10);ctx.fill();
        ctx.strokeStyle="rgba(74,222,128,.9)";ctx.lineWidth=1.6;
        roundRect(s[0]-27,s[1]-38,54,20,10);ctx.stroke();
        ctx.fillStyle="#bbf7d0";ctx.font="900 12px system-ui";
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText("EXIT",s[0],s[1]-27.5);
      });
      ctx.restore();
    }
    return;
  }
  if(camZoom<0.98&&G.phase==="playing"&&!introZoom)camZoom+=(1-camZoom)*0.08;
  var p=G.player;

  if(G&&G.cfg.night){
    ctx.fillStyle="rgba(6,10,28,"+(G.cfg.night*0.5).toFixed(3)+")";
    ctx.fillRect(0,0,W,H);
  }
  /* cinematic vignette: corners fall to near-black, centre stays clear */
  {
    var vg=ctx.createRadialGradient(W/2,H*0.5,Math.min(W,H)*0.46,
      W/2,H*0.5,Math.max(W,H)*0.78);
    vg.addColorStop(0,"rgba(2,5,10,0)");
    vg.addColorStop(1,"rgba(2,5,10,"+((currentTheme&&currentTheme.driveSide==="left")?0.16:0.2)+")");
    ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  }
  /* status vignette: proximity cue scales with the catch meter */
  if(G.seenNow||G.searching||G.busted>0.02){
    var pulse=G.busted>0.62?0.05*Math.sin(performance.now()/130):0;
    var alpha=G.seenNow?0.11+G.busted*0.2+pulse:G.searching?0.13:G.busted*0.2;
    var grd=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.42,W/2,H/2,Math.max(W,H)*0.72);
    grd.addColorStop(0,"rgba(0,0,0,0)");
    grd.addColorStop(1,(G.seenNow||G.busted>0.02?
      "rgba(220,38,38,":"rgba(245,158,11,")+Math.min(0.58,alpha)+")");
    ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
  }

  /* LIGHT PASS — everything that glows on the street plane, drawn
      BEFORE buildings so rooftops occlude it: sight cones,
     headlight pools/beams, underglow, police wash, taillight streaks.
     Signals (rings, badges, arrows) are drawn after buildings. */
  /* sight cones: raycast polygon that stops at city blocks (matches LOS) */
  G._coneEdges=[];
  G.police.forEach(function(pol){
    if(introZoom)return; /* clean top view: no cones in the dive */
    var pAlpha=policeAlpha(pol);
    if(pAlpha<=0)return;
    ctx.save();ctx.globalAlpha=pAlpha;
    if(!pol.conePts||G.time-(pol.coneT===undefined?-9:pol.coneT)>0.12||
       pol.coneRangeUsed!==effectiveConeRange()){
      pol.conePts=conePoints(pol);pol.coneT=G.time;
      pol.coneRangeUsed=effectiveConeRange();
      pol.coneX=pol.x;pol.coneY=pol.y;
    }
    var dx=pol.x-pol.coneX,dy=pol.y-pol.coneY;
    var coneScreen=pol.conePts.map(function(pt){return toScreen(pt[0]+dx,pt[1]+dy);});
    ctx.beginPath();
    /* Quadratic rim through ray midpoints: the occluded edge reads
       as a smooth shadow boundary, not a stair-stepped polygon. */
    ctx.moveTo(coneScreen[0][0],coneScreen[0][1]);
    for(var ci=1;ci<coneScreen.length-1;ci++){
      var mx=(coneScreen[ci][0]+coneScreen[ci+1][0])/2,
          my=(coneScreen[ci][1]+coneScreen[ci+1][1])/2;
      ctx.quadraticCurveTo(coneScreen[ci][0],coneScreen[ci][1],mx,my);
    }
    ctx.lineTo(coneScreen[coneScreen.length-1][0],
      coneScreen[coneScreen.length-1][1]);
    ctx.closePath();
    var coneCol=pol.mode==="chase"?"239,68,68":
      (pol.visible||pol.eye>0.05)?"251,191,36":"165,205,255";
    var apex=toScreen(pol.x,pol.y);
    var coneGrad=ctx.createRadialGradient(apex[0],apex[1],6,
      apex[0],apex[1],effectiveConeRange()*sc);
    /* R3 P0: unseen is the state the player steers by, so its fill
       is the strongest of the three (roughly doubled over streets);
       chase fill eases off so rooftops enclosed by the edge do not
       read pink through buildings. Fill stays under the buildings
       layer in every state: occlusion is literal, not implied. */
    var fillStops=pol.mode==="chase"?[0.38,0.19,0.07]:
      (pol.visible||pol.eye>0.05)?[0.48,0.3,0.13]:[0.54,0.36,0.17];
    coneGrad.addColorStop(0,"rgba("+coneCol+","+fillStops[0]+")");
    coneGrad.addColorStop(0.5,"rgba("+coneCol+","+fillStops[1]+")");
    coneGrad.addColorStop(0.82,"rgba("+coneCol+","+fillStops[2]+")");
    coneGrad.addColorStop(1,"rgba("+coneCol+",0)");
    /* Soft lateral boundary: wide, faint strokes of the same occluded
       polygon (drawn before buildings, so rooftops still cut it),
       feathering the edge instead of a hard line or floating outline. */
    ctx.lineJoin="round";ctx.lineCap="round";
    ctx.strokeStyle="rgba("+coneCol+",0.1)";ctx.lineWidth=15;ctx.stroke();
    ctx.strokeStyle="rgba("+coneCol+",0.15)";ctx.lineWidth=6;ctx.stroke();
    ctx.fillStyle=coneGrad;
    ctx.fill();
    var coneEdge=pol.mode==="chase"?"rgba(248,113,113,.94)":
      (pol.visible||pol.eye>0.05)?"rgba(251,191,36,.95)":"rgba(196,226,255,.97)";
    /* edge survives rooftops: redrawn after the buildings layer */
    G._coneEdges.push({pts:coneScreen,edge:coneEdge,col:coneCol,
      chase:pol.mode==="chase",apex:apex});
    /* No hard cone outline (it fragmented over rooftops); the feather
       strokes above are under the buildings layer, so they occlude. */
    /* apex glow ties the cone to its car */
    var apexGlow=ctx.createRadialGradient(apex[0],apex[1],0,apex[0],apex[1],36);
    apexGlow.addColorStop(0,"rgba("+coneCol+",.5)");
    apexGlow.addColorStop(0.55,"rgba("+coneCol+",.22)");
    apexGlow.addColorStop(1,"rgba("+coneCol+",0)");
    ctx.fillStyle=apexGlow;
    ctx.beginPath();ctx.arc(apex[0],apex[1],36,0,7);ctx.fill();
    /* Car off-screen but its cone on-screen: tick on the visible cone
       pointing back toward the car, so the danger has a direction. */
    var carS=toScreen(pol.x,pol.y);
    var carOff=carS[0]<-8||carS[0]>W+8||carS[1]<-8||carS[1]>H+8;
    if(carOff){
      var vis=coneScreen.slice(1).filter(function(s){
        return s[0]>6&&s[0]<W-6&&s[1]>6&&s[1]<H-6;
      });
      if(vis.length>=2){
        var cx=0,cy=0;
        vis.forEach(function(s){cx+=s[0];cy+=s[1];});
        cx/=vis.length;cy/=vis.length;
        cx=Math.max(26,Math.min(W-26,cx));
        cy=Math.max(((G.hudH)||104)+26,Math.min(H-96,cy));
        var tickAng=Math.atan2(carS[1]-cy,carS[0]-cx);
        ctx.save();ctx.translate(cx,cy);
        ctx.fillStyle="rgba(10,14,20,.82)";
        ctx.beginPath();ctx.arc(0,0,13,0,7);ctx.fill();
        ctx.strokeStyle=coneEdge;ctx.lineWidth=2;ctx.stroke();
        ctx.rotate(tickAng);ctx.fillStyle=coneEdge;
        ctx.beginPath();
        ctx.moveTo(7.5,0);ctx.lineTo(-4.5,-6.5);ctx.lineTo(-1.5,0);ctx.lineTo(-4.5,6.5);
        ctx.closePath();ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  });

  if(G.trail.length>1&&p.speed>17){
    ctx.lineCap="round";ctx.lineJoin="round";
    var trailFrom=Math.max(1,G.trail.length-8);
    for(var ti=trailFrom;ti<G.trail.length;ti++){
      var tp0=G.trail[ti-1],tp1=G.trail[ti];
      var tdx=tp1[0]-tp0[0],tdy=tp1[1]-tp0[1],tl=Math.hypot(tdx,tdy)||1;
      var tnx=-tdy/tl*1.7,tny=tdx/tl*1.7;
      [-1,1].forEach(function(side){
        var ts1=toScreen(tp0[0]+tnx*side,tp0[1]+tny*side);
        var ts2=toScreen(tp1[0]+tnx*side,tp1[1]+tny*side);
        ctx.strokeStyle="rgba(255,70,60,"+(0.04+0.22*ti/G.trail.length)+")";
        ctx.lineWidth=(1+2.2*ti/G.trail.length)*sc*0.62;
        ctx.beginPath();ctx.moveTo(ts1[0],ts1[1]);ctx.lineTo(ts2[0],ts2[1]);ctx.stroke();
      });
    }
  }
  /* skid marks + tyre smoke on the street plane */
  ctx.lineCap="round";
  feel.skids.forEach(function(k){
    var a=toScreen(k.x1,k.y1),b2=toScreen(k.x2,k.y2);
    if(k.a>0.28&&!reduceMotion){ /* fresh skid glows on wet asphalt */
      ctx.strokeStyle="rgba(255,176,60,"+((k.a-0.28)*0.5)+")";
      ctx.lineWidth=1.15*sc;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b2[0],b2[1]);ctx.stroke();
    }
    ctx.strokeStyle="rgba(5,6,9,"+k.a+")";ctx.lineWidth=0.55*sc;
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b2[0],b2[1]);ctx.stroke();
  });
  feel.smoke.forEach(function(m){
    var ms=toScreen(m.x,m.y);
    var mr=Math.max(0.1,m.r*sc);
    var mg=ctx.createRadialGradient(ms[0],ms[1],0,ms[0],ms[1],mr);
    mg.addColorStop(0,"rgba(205,215,228,"+m.a+")");
    mg.addColorStop(1,"rgba(205,215,228,0)");
    ctx.fillStyle=mg;
    ctx.beginPath();ctx.arc(ms[0],ms[1],mr,0,7);ctx.fill();
  });
  G.police.forEach(function(pol){
    var pAlpha=policeAlpha(pol);
    if(pAlpha<=0)return;
    ctx.save();ctx.globalAlpha=pAlpha;
    drawCar(pol.x,pol.y,pol.visHeading===undefined?pol.heading:pol.visHeading,
      sc,currentTheme.police,true,pol.interceptor,
      pol.mode==="chase"?"chase":pol.visible?"follow":null,"lights",
      {slip:pol.slip||0});
    ctx.restore();
  });
  drawCar(p.x+feel.arcX,p.y+feel.arcY,
    p.visHeading===undefined?p.heading:p.visHeading,sc,
    currentTheme.player,false,false,null,"lights",{slip:p.slip||0});
  /* BUILDINGS occlude every light above; then trees/parked/signals */
  drawDetailLayer("buildings");
  if(G.level===1&&detailCache&&detailCache.helipads){
    /* No helipad on Level 1: paint the one rationed pad back to roof. */
    detailCache.helipads.forEach(function(hp){
      var hs=toScreen(hp.x,hp.y);
      if(hs[0]<-60||hs[0]>W+60||hs[1]<-60||hs[1]>H+60)return;
      ctx.globalAlpha=0.88;ctx.fillStyle=hp.fill;
      ctx.beginPath();ctx.arc(hs[0],hs[1],hp.r*sc,0,7);ctx.fill();
      ctx.globalAlpha=1;
    });
  }
  drawDetailLayer("top");
  drawLandmark(sc);
  drawMonorail(sc);
  /* Cone boundary over rooftops (fill stays occluded): the edge the
     player must break is readable at 390px in every state. */
  (G._coneEdges||[]).forEach(function(ce){
    if(!ce.pts||ce.pts.length<3)return;
    ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
    /* R4 P2: decimate the occluded far edge (every 2nd ray) so it
       reads as a shadow boundary, not a chalk wiggle over roofs */
    var edgePts=[ce.pts[0]];
    for(var ei2=1;ei2<ce.pts.length-1;ei2+=2)edgePts.push(ce.pts[ei2]);
    edgePts.push(ce.pts[ce.pts.length-1]);
    ctx.beginPath();
    ctx.moveTo(edgePts[0][0],edgePts[0][1]);
    for(var ci2=1;ci2<edgePts.length-1;ci2++){
      var mx2=(edgePts[ci2][0]+edgePts[ci2+1][0])/2,
          my2=(edgePts[ci2][1]+edgePts[ci2+1][1])/2;
      ctx.quadraticCurveTo(edgePts[ci2][0],edgePts[ci2][1],mx2,my2);
    }
    ctx.lineTo(ce.pts[ce.pts.length-1][0],ce.pts[ce.pts.length-1][1]);
    ctx.closePath();
    ctx.strokeStyle="rgba(5,8,14,.5)";ctx.lineWidth=4.8;ctx.stroke();
    ctx.strokeStyle=ce.edge;ctx.lineWidth=ce.chase?2.4:2.55;ctx.stroke();
    /* apex origin over rooftops too: where the danger starts and
       which car owns it reads before the car itself does */
    var ag=ctx.createRadialGradient(ce.apex[0],ce.apex[1],0,
      ce.apex[0],ce.apex[1],32);
    ag.addColorStop(0,"rgba("+ce.col+",.42)");
    ag.addColorStop(1,"rgba("+ce.col+",0)");
    ctx.fillStyle=ag;
    ctx.beginPath();ctx.arc(ce.apex[0],ce.apex[1],32,0,7);ctx.fill();
    ctx.restore();
  });
  G._coneEdges=[];
  if(introZoom){ /* landing marker: one soft ring, fading as we arrive */
    var ps=toScreen(p.x,p.y);
    var ip=Math.max(0,Math.min(1,(performance.now()-introZoom.t0)/introZoom.dur));
    var ringA=0.5*(1-Math.max(0,(ip-0.72)/0.28));
    if(ringA>0.02){
      var ringR=Math.min(26,Math.max(9,105*sc));
      ctx.strokeStyle="rgba(255,214,120,"+ringA+")";ctx.lineWidth=1.6;
      ctx.beginPath();ctx.arc(ps[0],ps[1],ringR,0,7);ctx.stroke();
    }
  }
  drawPoiLabels(sc,viewR);
  /* static grade: top haze (volumetric-fog fake) over the world,
     under every signal */
  {
    var hz=ctx.createLinearGradient(0,0,0,H*0.34);
    hz.addColorStop(0,"rgba(130,170,225,.035)");
    hz.addColorStop(1,"rgba(130,170,225,0)");
    ctx.fillStyle=hz;ctx.fillRect(0,0,W,H*0.34);
  }

  /* LKP pin + uncertainty */
  if(G.lkp&&G.lkpActive&&!introZoom){
    var age=G.time-G.lkpAt,rad=Math.min(220,18+age*17);
    var ls=toScreen(G.lkp.x,G.lkp.y);
    ctx.strokeStyle="rgba(251,191,36,.75)";ctx.lineWidth=2;ctx.setLineDash([6,6]);
    ctx.beginPath();ctx.arc(ls[0],ls[1],rad*sc,0,7);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle="#f59e0b";ctx.beginPath();ctx.arc(ls[0],ls[1],13,0,7);ctx.fill();
    ctx.fillStyle="#191204";ctx.font="900 15px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("?",ls[0],ls[1]+1);
    ctx.fillStyle="#fcd34d";ctx.font="800 11px system-ui";
    ctx.fillText("last known "+Math.floor(age)+"s ago",ls[0],ls[1]+26);
  }

  /* EXIT: ONE signal. On screen this ring (diamond+X when locked);
     off screen the same marker becomes the edge arrow. Distance lives
     only in the HUD pill. No halo, flag, badge or progress meter. */
  G.exits.forEach(function(n){
    if(introZoom)return;
    var s=toScreen(NODES[n].x,NODES[n].y);
    if(s[0]<-50||s[0]>W+50||s[1]<-50||s[1]>H+50)return;
    var pulse=reduceMotion?1:1+Math.sin(performance.now()/260)*0.1;
    var locked=G.exitLocked;
    var er=16*sc*0.62*pulse;
    ctx.strokeStyle=locked?"rgba(30,4,4,.88)":"rgba(4,24,12,.88)";
    ctx.lineWidth=8;
    ctx.beginPath();
    if(locked){
      ctx.moveTo(s[0],s[1]-er);ctx.lineTo(s[0]+er,s[1]);
      ctx.lineTo(s[0],s[1]+er);ctx.lineTo(s[0]-er,s[1]);ctx.closePath();
    }else ctx.arc(s[0],s[1],er,0,7);
    ctx.stroke();
    ctx.strokeStyle=locked?"#ef4444":"#4ade80";ctx.lineWidth=4;
    ctx.fillStyle=locked?"rgba(239,68,68,.18)":"rgba(74,222,128,.18)";
    ctx.beginPath();
    if(locked){
      ctx.moveTo(s[0],s[1]-er);ctx.lineTo(s[0]+er,s[1]);
      ctx.lineTo(s[0],s[1]+er);ctx.lineTo(s[0]-er,s[1]);ctx.closePath();
      ctx.fill();ctx.stroke();
      ctx.strokeStyle="#fecaca";ctx.lineWidth=3;ctx.lineCap="round";
      ctx.beginPath();
      ctx.moveTo(s[0]-er*0.36,s[1]-er*0.36);ctx.lineTo(s[0]+er*0.36,s[1]+er*0.36);
      ctx.moveTo(s[0]+er*0.36,s[1]-er*0.36);ctx.lineTo(s[0]-er*0.36,s[1]+er*0.36);
      ctx.stroke();
    }else{
      ctx.arc(s[0],s[1],er,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle="#bbf7d0";
      ctx.beginPath();ctx.arc(s[0],s[1],3.2,0,7);ctx.fill();
    }
  });

  /* roadblocks */
  G.roadblocks.forEach(function(rb){
    if(rb.edge<0||introZoom)return;
    var e=EDGES[rb.edge],a=NODES[e.a],b=NODES[e.b];
    var mx=(a.x+b.x)/2,my=(a.y+b.y)/2,s=toScreen(mx,my);
    var ang=camPhi+Math.atan2(-(b.y-a.y),b.x-a.x);
    var active=G.time>=rb.activeAt;
    ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(ang);
    ctx.globalAlpha=active?1:0.45;
    for(var i=0;i<5;i++){
      ctx.fillStyle=i%2?(currentTheme.roadblock||["#f97316","#f8fafc"])[1]:(currentTheme.roadblock||["#f97316","#f8fafc"])[0];
      ctx.fillRect(-2.2*sc,-8*sc+i*3.2*sc,4.4*sc,3.2*sc);
    }
    if(Math.floor(performance.now()/300)%2===0){
      ctx.fillStyle="#fbbf24";ctx.beginPath();ctx.arc(0,-9*sc,4,0,7);ctx.fill();
      ctx.beginPath();ctx.arc(0,9*sc,4,0,7);ctx.fill();
    }
    ctx.restore();ctx.globalAlpha=1;
    if(!active){
      ctx.fillStyle="#fdba74";ctx.font="800 11px system-ui";ctx.textAlign="center";
      ctx.fillText("roadblock in "+Math.ceil(rb.activeAt-G.time)+"s",s[0],s[1]-18);
    }
  });

  /* interceptor cut-off telegraph: nearest unit only, so Toronto
     L4 density cannot stack CUT-OFF diamonds across the frame */
  var cutoffCop=null,cutoffD=1e18;
  G.police.forEach(function(pol){
    var avenue=pol.avenueTarget!==null&&pol.avenueTarget!==undefined&&
      G.time<pol.avenueUntil;
    if(!avenue&&(!pol.interceptor||!(pol.seesNow||(G.lkpActive&&pol.eye>0))))return;
    var cd=Math.hypot(pol.x-p.x,pol.y-p.y);
    if(cd<cutoffD){cutoffD=cd;cutoffCop=pol;}
  });
  G.police.forEach(function(pol){
    if(pol!==cutoffCop)return;
    var avenue=pol.avenueTarget!==null&&pol.avenueTarget!==undefined&&
      G.time<pol.avenueUntil;
    var tn=avenue?pol.avenueTarget:interceptNode(pol);
    var ts2=toScreen(NODES[tn].x,NODES[tn].y);
    if(ts2[0]<-40||ts2[0]>W+40||ts2[1]<-40||ts2[1]>H+40)return;
    ctx.save();ctx.translate(ts2[0],ts2[1]);ctx.rotate(Math.PI/4);
    ctx.strokeStyle="rgba(249,115,22,.95)";ctx.lineWidth=2.6;
    ctx.setLineDash([5,4]);ctx.strokeRect(-13,-13,26,26);ctx.setLineDash([]);
    ctx.restore();
    ctx.fillStyle="#fdba74";ctx.font="900 10px system-ui";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(avenue?"UNITS AHEAD":"CUT-OFF",ts2[0],ts2[1]-24);
  });

  /* your ghost: best manual escape line + a ghost car racing it at
     the same elapsed time (trace sampled every 0.8s), so the race is
     visible in play, not just result-card text. */
  if(G.ghostTrace&&G.ghostTrace.length>1&&(G.phase==="playing"||G.phase==="paused")){
    var gt=G.time/0.8,gi=Math.min(G.ghostTrace.length-2,Math.floor(gt)),
        gf=Math.max(0,Math.min(1,gt-gi));
    var ga=G.ghostTrace[gi],gb=G.ghostTrace[gi+1];
    var gp=[ga[0]+(gb[0]-ga[0])*gf,ga[1]+(gb[1]-ga[1])*gf],gn=gb;
    G.ghostPos={x:Math.round(gp[0]),y:Math.round(gp[1]),
      dist:Math.round(Math.hypot(gp[0]-p.x,gp[1]-p.y))};
    var gs2=toScreen(gp[0],gp[1]);
    if(gs2[0]>-30&&gs2[0]<W+30&&gs2[1]>-30&&gs2[1]<H+30){
      var gang2=camPhi+Math.atan2(-(gn[1]-gp[1]),gn[0]-gp[0]);
      ctx.save();ctx.translate(gs2[0],gs2[1]);ctx.rotate(gang2);
      ctx.globalAlpha=0.95;
      ctx.shadowColor="rgba(45,212,191,.8)";ctx.shadowBlur=12;
      ctx.fillStyle="rgba(13,84,74,.82)";
      ctx.strokeStyle="#5eead4";ctx.lineWidth=2.2;
      roundRect(-12,-6.5,24,13,4);ctx.fill();ctx.stroke();
      ctx.shadowBlur=0;
      ctx.fillStyle="rgba(204,251,241,.95)";
      roundRect(1,-4,6,8,2);ctx.fill();
      ctx.restore();
      ctx.font="900 9.5px system-ui";ctx.textAlign="center";
      ctx.strokeStyle="rgba(6,10,16,.92)";ctx.lineWidth=3.5;ctx.lineJoin="round";
      ctx.strokeText("GHOST",gs2[0],gs2[1]-17);
      ctx.fillStyle="#5eead4";ctx.fillText("GHOST",gs2[0],gs2[1]-17);
    }
  }
  /* your ghost line: best manual escape on this level, faint dashed */
  if(G.ghostTrace&&G.ghostTrace.length>1&&(G.phase==="playing"||G.phase==="paused")){
    ctx.save();ctx.strokeStyle="rgba(45,212,191,.55)";ctx.lineWidth=3.5;
    ctx.setLineDash([7,9]);ctx.lineCap="round";ctx.beginPath();
    var started=false;
    G.ghostTrace.forEach(function(pt){
      if(Math.hypot(pt[0]-p.x,pt[1]-p.y)>340){started=false;return;}
      var gs2=toScreen(pt[0],pt[1]);
      if(!started){ctx.moveTo(gs2[0],gs2[1]);started=true;}
      else ctx.lineTo(gs2[0],gs2[1]);
    });
    ctx.stroke();ctx.setLineDash([]);ctx.restore();
  }
  /* next junction + queued ghost arrow: shown while SEEN/CHASE
     (and in a held paused frame), not just in calm play */
  if((G.phase==="playing"||G.phase==="paused")&&!introZoom){
    var jn=NODES[p.to],js=toScreen(jn.x,jn.y);
    var dJ=Math.hypot(jn.x-p.x,jn.y-p.y);
    ctx.strokeStyle="rgba(20,14,2,.65)";ctx.lineWidth=5.4;
    ctx.beginPath();ctx.arc(js[0],js[1],8.5*sc*0.62,0,7);ctx.stroke();
    ctx.strokeStyle="rgba(255,201,60,"+(dJ<90?0.95:0.4)+")";ctx.lineWidth=2.6;
    ctx.beginPath();ctx.arc(js[0],js[1],8.5*sc*0.62,0,7);ctx.stroke();
    ctx.fillStyle="rgba(255,201,60,"+(dJ<90?0.95:0.4)+")";
    ctx.beginPath();ctx.arc(js[0],js[1],3,0,7);ctx.fill();
    var r=resolveQueue(),isDefault=false;
    if(!r){
      /* Default path ghost: straightest road = what happens with
         no input. Dashed + dimmer than a queued (solid gold) turn,
         visible from frame one so the junction ring always states
         a direction. Render only; queue state untouched. */
      var dn2=straightest(p.to,p.heading,p.from);
      if(dn2!==undefined&&dn2!==null&&dn2!==p.to){r={to:dn2};isDefault=true;}
    }
    if(r){
      var tn=NODES[r.to];
      var dirx=tn.x-jn.x,diry=tn.y-jn.y,dl=Math.hypot(dirx,diry)||1;
      var ex=jn.x+dirx/dl*34,ey=jn.y+diry/dl*34,es=toScreen(ex,ey);
      ctx.save();
      if(isDefault)ctx.globalAlpha=0.62;
      else if(!reduceMotion){ /* neon confirmation of buffered turn */
        ctx.strokeStyle="rgba(255,170,30,"+
          (0.3+0.14*Math.sin(performance.now()/150))+")";
        ctx.lineWidth=15;ctx.lineCap="round";
        ctx.beginPath();ctx.moveTo(js[0],js[1]);ctx.lineTo(es[0],es[1]);ctx.stroke();
      }
      ctx.strokeStyle="rgba(20,14,2,.6)";ctx.lineWidth=10;ctx.lineCap="round";
      if(isDefault)ctx.setLineDash([9,7]);
      ctx.beginPath();ctx.moveTo(js[0],js[1]);ctx.lineTo(es[0],es[1]);ctx.stroke();
      ctx.strokeStyle=isDefault?"#d9e4f2":"#ffc93c";ctx.lineWidth=6;
      ctx.beginPath();ctx.moveTo(js[0],js[1]);ctx.lineTo(es[0],es[1]);ctx.stroke();
      ctx.setLineDash([]);
      if(!isDefault){
        ctx.strokeStyle="rgba(255,240,200,.85)";ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(js[0],js[1]);ctx.lineTo(es[0],es[1]);ctx.stroke();
      }
      var ang=camPhi+Math.atan2(-(ey-jn.y),ex-jn.x);
      ctx.translate(es[0],es[1]);ctx.rotate(ang);
      ctx.fillStyle=isDefault?"#d9e4f2":"#ffc93c";
      ctx.strokeStyle="rgba(20,14,2,.65)";ctx.lineWidth=2;ctx.lineJoin="round";
      ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-6,-11);ctx.lineTo(-2.5,0);ctx.lineTo(-6,11);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.restore();
    }
    /* Escape-vector cue: while seen/searching, mark the turn at the
       next junction that puts a block between you and the nearest
       engaged cop (teal chevron). Guidance, not autopilot. */
    if(G.seenNow||G.searching){
      var nearCop=null,nearD=1e18;
      G.police.forEach(function(pol){
        if(!policeEngaged(pol))return;
        var dd=Math.hypot(pol.x-p.x,pol.y-p.y);
        if(dd<nearD){nearD=dd;nearCop=pol;}
      });
      if(nearCop&&nearD<190){
        var opts=outgoing(p.to,p.from),cueTo=null;
        for(var oi=0;oi<opts.length;oi++){
          var on=NODES[opts[oi].to];
          var odx=on.x-jn.x,ody=on.y-jn.y,odl=Math.hypot(odx,ody)||1;
          var tx2=jn.x+odx/odl*52,ty2=jn.y+ody/odl*52;
          if(!losClear(nearCop.x,nearCop.y,tx2,ty2)){cueTo=opts[oi].to;break;}
        }
        if(cueTo!==null){
          var cn=NODES[cueTo],cdx=cn.x-jn.x,cdy=cn.y-jn.y,cdl=Math.hypot(cdx,cdy)||1;
          var cx3=jn.x+cdx/cdl*30,cy3=jn.y+cdy/cdl*30,cs=toScreen(cx3,cy3);
          var cang=camPhi+Math.atan2(-(cy3-jn.y),cx3-jn.x);
          ctx.save();ctx.translate(cs[0],cs[1]);ctx.rotate(cang);
          ctx.fillStyle="#2dd4bf";ctx.strokeStyle="rgba(2,20,18,.7)";ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-6,-10);ctx.lineTo(-2,0);ctx.lineTo(-6,10);
          ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
          /* R3 P1-5: chevron only. The catch bar already says
             break sight; the word was the eighth text element. */
        }
      }
    }
    /* Route trade-off preview: when the next junction offers both
       an avenue and a narrow street, label the choice on the roads
       themselves (FAST = exposed speed, HIDES = slow concealment). */
    if(dJ<150&&!G.seenNow&&!G.searching&&!introZoom){
      var tOpts=outgoing(p.to,p.from).slice(0,3);
      var hasMajor=tOpts.some(function(o){return EDGES[o.edge].roadClass==="major";});
      var hasMinor=tOpts.some(function(o){return EDGES[o.edge].roadClass!=="major";});
      if(hasMajor&&hasMinor)tOpts.forEach(function(o){
        var on2=NODES[o.to],odx2=on2.x-jn.x,ody2=on2.y-jn.y;
        var odl2=Math.hypot(odx2,ody2)||1;
        var tp=toScreen(jn.x+odx2/odl2*54,jn.y+ody2/odl2*54);
        /* R4 P2: keep the pill off police locator rings */
        G.police.forEach(function(pol2){
          var pp2=toScreen(pol2.x,pol2.y);
          var pdx=tp[0]-pp2[0],pdy=tp[1]-pp2[1];
          var pd2=Math.hypot(pdx,pdy);
          if(pd2<64&&pd2>0.1){
            tp=[tp[0]+pdx/pd2*(64-pd2),tp[1]+pdy/pd2*(64-pd2)];
          }
        });
        if(tp[0]<34||tp[0]>W-34||tp[1]<96||tp[1]>H-96)return;
        var major=EDGES[o.edge].roadClass==="major";
        var txt=major?"FAST":"HIDES";
        ctx.font="900 9px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
        var tw2=ctx.measureText(txt).width+12;
        ctx.fillStyle=major?"rgba(60,38,2,.88)":"rgba(2,38,34,.88)";
        roundRect(tp[0]-tw2/2,tp[1]-8,tw2,16,8);ctx.fill();
        ctx.strokeStyle=major?"rgba(251,191,36,.8)":"rgba(45,212,191,.8)";
        ctx.lineWidth=1;roundRect(tp[0]-tw2/2,tp[1]-8,tw2,16,8);ctx.stroke();
        ctx.fillStyle=major?"#fcd34d":"#5eead4";ctx.fillText(txt,tp[0],tp[1]+0.5);
      });
    }
    if(G.lostGuidance&&!G.exitLocked){
      var bestOpt=null,bestD=1e18;
      outgoing(p.to,p.from).forEach(function(o){
        var d=1e18;
        G.exits.forEach(function(ex){d=Math.min(d,exitDistances(ex)[o.to]);});
        if(d<bestD){bestD=d;bestOpt=o;}
      });
      if(bestOpt){
        var gn=NODES[bestOpt.to],gdx=gn.x-jn.x,gdy=gn.y-jn.y;
        var gdl=Math.hypot(gdx,gdy)||1;
        var gang=camPhi+Math.atan2(-gdy,gdx);
        for(var gi=0;gi<2;gi++){
          var gx=jn.x+gdx/gdl*(26+gi*17),gy=jn.y+gdy/gdl*(26+gi*17);
          var gs=toScreen(gx,gy);
          ctx.save();ctx.translate(gs[0],gs[1]);ctx.rotate(gang);
          ctx.globalAlpha=gi?0.55:0.95;
          ctx.fillStyle="#4ade80";ctx.strokeStyle="rgba(4,26,14,.8)";
          ctx.lineWidth=2;ctx.lineJoin="round";
          ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-5,-10);
          ctx.lineTo(-1,0);ctx.lineTo(-5,10);ctx.closePath();
          ctx.fill();ctx.stroke();ctx.restore();
        }
        var ls2=toScreen(jn.x+gdx/gdl*48,jn.y+gdy/gdl*48);
        ctx.font="900 9.5px system-ui";ctx.textAlign="center";
        ctx.strokeStyle="rgba(6,10,16,.9)";ctx.lineWidth=3;ctx.lineJoin="round";
        ctx.strokeText("EXIT",ls2[0],ls2[1]-16);
        ctx.fillStyle="#86efac";ctx.fillText("EXIT",ls2[0],ls2[1]-16);
      }
    }
    if(G.xFlash&&G.time-G.xFlash.t<0.7){
      var xn=NODES[G.xFlash.node],xs=toScreen(xn.x,xn.y);
      ctx.strokeStyle="#ef4444";ctx.lineWidth=5;ctx.lineCap="round";
      ctx.beginPath();
      ctx.moveTo(xs[0]-13,xs[1]-13);ctx.lineTo(xs[0]+13,xs[1]+13);
      ctx.moveTo(xs[0]+13,xs[1]-13);ctx.lineTo(xs[0]-13,xs[1]+13);
      ctx.stroke();
    }
  }

  /* one-way arrows on the road (L6+) */
  if(G&&G.cfg.oneways){
    ctx.save();ctx.fillStyle="rgba(255,255,255,0.55)";
    EDGES.forEach(function(e){
      var dir=ONEWAY[e.i];if(!dir)return;
      var a=NODES[e.a],b=NODES[e.b];
      if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>620)return;
      var mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
      var ang=camPhi+Math.atan2(-(b.y-a.y)*dir,(b.x-a.x)*dir);
      var sp=toScreen(mx,my);
      ctx.save();ctx.translate(sp[0],sp[1]);ctx.rotate(ang);
      ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-6,-6);ctx.lineTo(-2,0);
      ctx.lineTo(-6,6);ctx.closePath();ctx.fill();ctx.restore();
    });
    ctx.restore();
  }
  /* traffic cameras: sweeping cone + fill ring */
  if(G&&G.cameras)G.cameras.forEach(function(cm){
    var sp=toScreen(cm.x,cm.y);
    if(sp.x<-160||sp.y<-160||sp.x>W+160||sp.y>H+160)return;
    var ang=(cm.angle||0)+camPhi;
    ctx.save();
    ctx.beginPath();ctx.moveTo(sp.x,sp.y);
    ctx.arc(sp.x,sp.y,98*viewScale(),ang-0.42,ang+0.42);ctx.closePath();
    ctx.fillStyle=cm.eye>0.05?"rgba(255,90,90,0.20)":"rgba(255,210,90,0.13)";
    ctx.fill();
    ctx.strokeStyle="rgba(255,210,90,0.35)";ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle="#20242c";
    ctx.beginPath();ctx.arc(sp.x,sp.y,9,0,7);ctx.fill();
    ctx.fillStyle="#ffd25a";ctx.font="700 8px Inter,system-ui,sans-serif";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("CAM",sp.x,sp.y);
    if(cm.eye>0.02){
      ctx.beginPath();ctx.arc(sp.x,sp.y,14,-Math.PI/2,
        -Math.PI/2+cm.eye*Math.PI*2);
      ctx.strokeStyle="#ff5a5a";ctx.lineWidth=3;ctx.stroke();
    }
    ctx.restore();
  });
  /* garage hide spots: a real place you can aim for, not a speck */
  if(G&&G.garages&&!introZoom)G.garages.forEach(function(gr){
    var sp=toScreen(gr.x,gr.y);
    if(sp[0]<-110||sp[1]<-110||sp[0]>W+110||sp[1]>H+110)return;
    var ready=G.time>=gr.cdUntil;
    var hunted=G.seenNow||G.searching;
    ctx.save();
    ctx.beginPath();ctx.arc(sp[0],sp[1],TUNING.garageRadius*viewScale(),0,7);
    ctx.fillStyle=ready?(hunted?"rgba(80,220,170,0.2)":"rgba(80,220,170,0.06)"):
      "rgba(120,130,140,0.05)";
    ctx.fill();
    ctx.strokeStyle=ready?(hunted?"rgba(80,220,170,0.9)":"rgba(80,220,170,0.42)"):
      "rgba(150,160,170,0.3)";
    ctx.lineWidth=2.4;ctx.setLineDash([7,5]);ctx.stroke();ctx.setLineDash([]);
    /* P sign on a post, readable at phone zoom */
    ctx.fillStyle=ready?"#0b3d2c":"#26303c";
    roundRect(sp[0]-15,sp[1]-30,30,30,7);ctx.fill();
    ctx.strokeStyle=ready?"#50dcaa":"#7d8b9a";ctx.lineWidth=2;
    roundRect(sp[0]-15,sp[1]-30,30,30,7);ctx.stroke();
    ctx.fillStyle=ready?"#a7f3d0":"#9aa6b2";
    ctx.font="900 20px system-ui,sans-serif";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("P",sp[0],sp[1]-14);
    ctx.font="900 10px system-ui,sans-serif";
    ctx.fillStyle=ready?"#6ee7b7":"#8b98a8";
    ctx.strokeStyle="rgba(6,10,16,.85)";ctx.lineWidth=3;ctx.lineJoin="round";
    if(!hunted){
      var gl=ready?"GARAGE":"GARAGE \u00b7 COOLING";
      ctx.strokeText(gl,sp[0],sp[1]+12);ctx.fillText(gl,sp[0],sp[1]+12);
    }
    if(gr.hideTime>0.1&&ready){
      ctx.strokeStyle="#50dcaa";ctx.lineWidth=4;ctx.lineCap="round";
      ctx.beginPath();
      ctx.arc(sp[0],sp[1],24,-Math.PI/2,
        -Math.PI/2+Math.PI*2*Math.min(1,gr.hideTime/TUNING.garageHideSec));
      ctx.stroke();
    }
    ctx.restore();
  });

  /* cars */
  G.police.forEach(function(pol){
    var pAlpha=policeAlpha(pol);
    if(pAlpha<=0)return;
    ctx.save();ctx.globalAlpha=pAlpha;
    /* visual heading eases into turns (render only, slight lean) */
    var polBrake=pol.prevRenderSpeed!==undefined&&
      pol.speed<pol.prevRenderSpeed-0.4;
    pol.prevRenderSpeed=pol.speed;
    drawCar(pol.x,pol.y,pol.visHeading,sc,currentTheme.police,true,pol.interceptor,
      pol.mode==="chase"?"chase":pol.visible?"follow":null,"body",
      {brake:polBrake,slip:pol.slip||0});
    /* Eye meter drawn after the player car (below), so it can
       never be clipped behind the car/catch arc. */
    if(pol.eye>0.02&&pol.eye<1)
      (G._eyeMeters=G._eyeMeters||[]).push(pol);
    if(pol.mode==="chase"||(pol.visible&&pol.eye>0.05)||
       (pol.interceptor&&pol.role==="interceptor"&&
        (pol.eye>0.05||G.lkpActive))){
      (G._badges=G._badges||[]).push(pol);
    }
    ctx.restore();
  });
  var pBrake=p.prevRenderSpeed!==undefined&&p.speed<p.prevRenderSpeed-0.4;
  p.prevRenderSpeed=p.speed;
  drawCar(p.x+feel.arcX,p.y+feel.arcY,p.visHeading,sc,currentTheme.player,false,false,null,"body",
    {brake:pBrake,slip:p.slip||0,pitch:p.feelPitch||0,
     indicator:(G.queueIntent==="left"||G.queueIntent==="right")?
      G.queueIntent:null});
  /* Pursuer locatable even nose-to-tail with the taxi: a close
     chase/visible unit redraws over the overlap, ringed. */
  G.police.forEach(function(pol){
    if(policeAlpha(pol)<=0)return;
    var cs3=toScreen(pol.x,pol.y);
    if(cs3[0]<-50||cs3[0]>W+50||cs3[1]<-50||cs3[1]>H+50)return;
    if(Math.hypot(pol.x-p.x,pol.y-p.y)<24)
      drawCar(pol.x,pol.y,pol.visHeading,sc,currentTheme.police,true,
        pol.interceptor,pol.mode==="chase"?"chase":"follow","body",
        {slip:pol.slip||0});
    ctx.save();
    ctx.strokeStyle="rgba(5,8,14,.6)";ctx.lineWidth=4.6;
    ctx.beginPath();ctx.arc(cs3[0],cs3[1],13.5*sc,0,7);ctx.stroke();
    ctx.strokeStyle=pol.mode==="chase"?"rgba(248,113,113,.95)":
      (pol.visible||pol.eye>0.05)?"rgba(251,191,36,.92)":
      "rgba(196,226,255,.75)";
    ctx.lineWidth=pol.mode==="chase"?2.3:2;ctx.setLineDash([7,5]);
    ctx.lineDashOffset=reduceMotion?0:-performance.now()/60;
    ctx.beginPath();ctx.arc(cs3[0],cs3[1],13.5*sc,0,7);ctx.stroke();
    ctx.setLineDash([]);ctx.restore();
  });
  /* catch arc around the player car */
  if(G.busted>0.02){
    var ps=toScreen(p.x,p.y),arcR=32;
    ctx.strokeStyle="rgba(255,255,255,.22)";ctx.lineWidth=6;ctx.lineCap="round";
    ctx.beginPath();ctx.arc(ps[0],ps[1],arcR,0,7);ctx.stroke();
    var hue2=Math.round(42-42*Math.min(1,G.busted));
    ctx.strokeStyle="hsl("+hue2+",94%,54%)";
    ctx.beginPath();
    ctx.arc(ps[0],ps[1],arcR,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,G.busted));
    ctx.stroke();
  }
  /* FOLLOW/CHASE badges above every car */
  (G._badges||[]).sort(function(a,b){
    return Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y);
  }).slice(0,G.seenNow?0:(G.searching?1:2)).forEach(function(pol){
    /* R3 P1-5: no badge pill while seen; ring/cone/catch bar carry it */
    var badge=pol.mode==="chase"?"CHASE":
      (pol.interceptor&&pol.role==="interceptor")?"INTERCEPTOR":"FOLLOW";
    var cs=toScreen(pol.x,pol.y);
    ctx.font="900 10.5px system-ui";ctx.textAlign="center";
    var cw=ctx.measureText(badge).width+14;
    /* Badge placement: try above, sides, below, diagonals around
       the police car; take the first whose rect stays on screen
       and clear of the player catch arc (r=32 + stroke), so the
       badge can never be clipped by the arc at any heading. */
    var ps2=toScreen(p.x,p.y);
    var cands=[[0,-62],[-(cw/2+42),0],[cw/2+42,0],[0,62],
      [-(cw/2+30),-48],[cw/2+30,-48],[-(cw/2+30),48],[cw/2+30,48],
      [-(cw/2+64),-30],[cw/2+64,-30]];
    var cx2=cs[0]+cw/2+42,cy2=cs[1];
    for(var bi2=0;bi2<cands.length;bi2++){
      var tx2=cs[0]+cands[bi2][0],ty2=cs[1]+cands[bi2][1];
      if(tx2-cw/2<3||tx2+cw/2>W-3)continue;
      if(ty2-9<((G.hudBottom||74)+8)||ty2+9>H-64)continue;
      var ndx=Math.max(Math.abs(ps2[0]-tx2)-cw/2,0);
      var ndy=Math.max(Math.abs(ps2[1]-ty2)-9,0);
      if(Math.hypot(ndx,ndy)<40)continue; /* arc r32 + stroke + margin */
      cx2=tx2;cy2=ty2;break;
    }
    cx2=Math.max(cw/2+3,Math.min(W-cw/2-3,cx2));
    cy2=Math.max((G.hudBottom||74)+16,Math.min(H-64,cy2));
    var badgeGrad=ctx.createLinearGradient(0,cy2-9,0,cy2+8);
    if(badge==="CHASE"){badgeGrad.addColorStop(0,"#ef4444");badgeGrad.addColorStop(1,"#b91c1c");}
    else if(badge==="INTERCEPTOR"){badgeGrad.addColorStop(0,"#f97316");badgeGrad.addColorStop(1,"#c2410c");}
    else{badgeGrad.addColorStop(0,"#d97706");badgeGrad.addColorStop(1,"#92400e");}
    ctx.fillStyle=badgeGrad;
    roundRect(cx2-cw/2,cy2-9,cw,17,8);ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.65)";ctx.lineWidth=1;
    roundRect(cx2-cw/2,cy2-9,cw,17,8);ctx.stroke();
    ctx.fillStyle="#fff";ctx.textBaseline="middle";
    ctx.fillText(badge,cx2,cy2);
  });
  G._badges=[];
  /* Eye meters (BEING SEEN %): nearest two, placed clear of the
     player catch arc like the badges. */
  (G._eyeMeters||[]).sort(function(a,b){
    return Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y);
  }).slice(0,2).forEach(function(pol){
    var s=toScreen(pol.x,pol.y),psE=toScreen(p.x,p.y);
    var mw=64,mh=12,hudBottom=(G.hudBottom||74)+6;
    var cands=[[0,-52],[0,44],[-(mw/2+40),0],[mw/2+40,0],
      [-(mw/2+30),-40],[mw/2+30,-40],[-(mw/2+30),40],[mw/2+30,40]];
    var mx=s[0]-mw/2,my=s[1]-52;
    for(var ei=0;ei<cands.length;ei++){
      var tx=s[0]+cands[ei][0]-mw/2,ty=s[1]+cands[ei][1]-mh/2;
      if(tx<3||tx+mw>W-3||ty<hudBottom||ty+mh>H-70)continue;
      var ndx=Math.max(Math.abs(psE[0]-(tx+mw/2))-mw/2,0);
      var ndy=Math.max(Math.abs(psE[1]-(ty+mh/2))-mh/2,0);
      if(Math.hypot(ndx,ndy)<42)continue; /* catch arc r32 + margin */
      mx=tx;my=ty;break;
    }
    mx=Math.max(3,Math.min(W-mw-3,mx));
    my=Math.max(hudBottom,Math.min(H-82,my));
    ctx.fillStyle="rgba(6,10,16,.85)";roundRect(mx-1.5,my-1.5,mw+3,mh+3,7);ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.45)";ctx.lineWidth=1;
    roundRect(mx-1.5,my-1.5,mw+3,mh+3,7);ctx.stroke();
    var hue=Math.round(42-42*Math.min(1,pol.eye));
    ctx.fillStyle="hsl("+hue+",92%,52%)";
    if(pol.eye>0.03){roundRect(mx,my,Math.max(9,mw*pol.eye),mh,6);ctx.fill();}
    ctx.fillStyle=pol.eye>0.45?"#fff":"#fde68a";
    ctx.font="900 9.5px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(Math.round(pol.eye*100)+"%",mx+mw/2,my+mh/2+0.5);
  });
  G._eyeMeters=[];
  /* floating reward popups: the payoff is on screen, not in a log */
  if(G.popups&&G.popups.length){
    G.popups=G.popups.filter(function(pp){return G.time-pp.at<1.5;});
    G.popups.forEach(function(pp){
      var age=G.time-pp.at;
      if(age<0)return;
      var ps3=toScreen(pp.x,pp.y);
      var rise=reduceMotion?0:age*34;
      ctx.save();
      ctx.globalAlpha=age<0.15?age/0.15:Math.max(0,1-(age-0.9)/0.6);
      ctx.font="900 15px system-ui";ctx.textAlign="center";
      ctx.strokeStyle="rgba(6,10,16,.92)";ctx.lineWidth=4;ctx.lineJoin="round";
      var popX=ps3[0]+(ps3[0]<W/2?52:-52);
      ctx.strokeText(pp.text,popX,ps3[1]-30-rise);
      ctx.fillStyle=pp.color;ctx.fillText(pp.text,popX,ps3[1]-30-rise);
      ctx.restore();
    });
  }
  /* faint speed streaks at the screen edges when moving fast */
  if(G.phase==="playing"&&p.speed>26){
    var sa=Math.min(0.22,(p.speed-26)/45),nowS=performance.now()/1000;
    ctx.strokeStyle="rgba(220,235,255,"+sa+")";ctx.lineWidth=1.6;ctx.lineCap="round";
    for(var si=0;si<16;si++){
      var seedS=(si*137.5)%1,side=si%2?1:-1;
      var prog=((nowS*(1.6+seedS)+seedS*7)%1);
      var sx=W/2+side*(W*0.34+seedS*W*0.13);
      var sy=prog*(H+160)-80;
      var len=24+seedS*36;
      ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx,sy+len);ctx.stroke();
    }
  }

  /* off-screen arrows: patrol = grey hollow, search = amber, chase = solid red */
  if(G.phase==="playing"&&!introZoom){
    var markers=[];
    G.exits.forEach(function(n){
      markers.push({x:NODES[n].x,y:NODES[n].y,pri:0,size:17,
        shape:G.exitLocked?"diamond":null,
        color:G.exitLocked?"#ef4444":"#4ade80",
        /* no distance here: HUD exit pill already carries it */
        label:"EXIT",dist:roadDistToExitNode(n),
        /* R4 P2: distance lives only in the HUD pill, every state;
           while seen the marker is icon-only */
        noDist:true,noLabel:!!G.seenNow});
    });
    if(G.avenueAlert&&G.time<G.avenueAlert.until){
      var an=NODES[G.avenueAlert.node];
      markers.push({x:an.x,y:an.y,pri:1,size:15,shape:"diamond",
        color:"#f97316",label:"AHEAD",
        dist:Math.hypot(an.x-p.x,an.y-p.y)});
    }
    G.police.forEach(function(pol){
      var d=Math.hypot(pol.x-p.x,pol.y-p.y);
      var pAlpha=policeAlpha(pol);
      if(pAlpha<=0)return;
      var engaged=pol.eye>0.25||G.lkpActive||pol.seesNow;
      if(pol.mode==="chase"&&pol.role!=="interceptor")
        markers.push({x:pol.x,y:pol.y,pri:1,size:16,color:"#ef4444",
          label:"CHASE",badge:"!",dist:d,alpha:pAlpha,iconOnly:true});
      else if(engaged&&(pol.role==="interceptor"||pol.interceptor))
        markers.push({x:pol.x,y:pol.y,pri:1,size:15,shape:"tick",
          color:"#f97316",label:"CUT-OFF",dist:d,alpha:pAlpha});
      else if(engaged&&pol.role==="flank")
        markers.push({x:pol.x,y:pol.y,pri:2,size:14,shape:"tick",
          color:"#c084fc",label:"FLANK",dist:d,alpha:pAlpha});
      else if(pol.seesNow||pol.mode==="chase")
        markers.push({x:pol.x,y:pol.y,pri:1,size:16,color:"#ef4444",
          label:"CHASE",badge:"!",dist:d,alpha:pAlpha,iconOnly:true});
      else if(pol.visible)
        markers.push({x:pol.x,y:pol.y,pri:2,size:14,color:"#f59e0b",
          label:"FOLLOW",badge:"!",dist:d,alpha:pAlpha});
      else if(pol.mode==="search"||pol.mode==="investigate")
        markers.push({x:pol.x,y:pol.y,pri:2,size:14,color:"#f59e0b",
          label:"SEARCH",badge:"?",dist:d,alpha:pAlpha});
      else if(!G.seenNow&&!G.searching)
        markers.push({x:pol.x,y:pol.y,pri:4,size:12,color:"#a8bdd6",
          label:"POLICE",hollow:true,dist:d,alpha:pAlpha});
    });
    G.roadblocks.forEach(function(rb){
      if(rb.edge<0)return;var e=EDGES[rb.edge];
      var mx=(NODES[e.a].x+NODES[e.b].x)/2,my=(NODES[e.a].y+NODES[e.b].y)/2;
      var d=Math.hypot(mx-p.x,my-p.y);
      if(d<320)markers.push({x:mx,y:my,pri:3,size:13,color:"#f97316",
        label:"BLOCK",dist:d});
    });
    if((G.seenNow||G.searching)&&G.garages){
      var bg=null,bd2=1e18;
      G.garages.forEach(function(gr){
        if(G.time<gr.cdUntil)return;
        var d=Math.hypot(gr.x-p.x,gr.y-p.y);
        if(d<bd2){bd2=d;bg=gr;}
      });
      if(bg&&bd2<420)markers.push({x:bg.x,y:bg.y,pri:2,size:14,
        color:"#34d399",label:"P",dist:bd2}); /* P + distance */
    }
    drawEdgeMarkers(markers);
  }
  drawSeattleSightlines();
  /* speedometer: one quiet dial, bottom-right (EXIT distance is HUD-only) */
  if(G.phase==="playing"&&!introZoom){
    var sx=W-52,sy=H-94;
    if((feel.combo>=1&&feel.comboT>0)||(G.driftTurns>=1&&G.time-(G.lastDriftAt||-99)<4)){
      ctx.save();ctx.globalAlpha=Math.min(1,feel.comboT);
      ctx.fillStyle="rgba(36,26,2,.88)";
      roundRect(8,sy-92,112,24,12);ctx.fill();
      ctx.strokeStyle="rgba(255,201,60,.85)";ctx.lineWidth=1.3;
      roundRect(8,sy-92,112,24,12);ctx.stroke();
      ctx.fillStyle="#ffc93c";ctx.font="900 12px system-ui";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText("DRIFT \u00d7"+Math.max(feel.combo,Math.min(5,G.driftTurns||1))+
        "  "+(G.driftScore||0)+"pts",64,sy-79);
      ctx.restore();
    }
    ctx.save();
    ctx.fillStyle="rgba(8,13,23,.78)";
    ctx.beginPath();ctx.arc(sx,sy,34,0,7);ctx.fill();
    ctx.strokeStyle="rgba(190,212,245,.22)";ctx.lineWidth=1;ctx.stroke();
    feel.displaySpeed=feel.displaySpeed===undefined?p.speed:
      feel.displaySpeed+(p.speed-feel.displaySpeed)*0.3;
    var frac=Math.min(1,feel.displaySpeed/46); /* arc spans 0-165 km/h, never saturates at cruise */
    ctx.strokeStyle="rgba(255,255,255,.14)";ctx.lineWidth=4;ctx.lineCap="round";
    ctx.beginPath();ctx.arc(sx,sy,27,Math.PI*0.75,Math.PI*2.25);ctx.stroke();
    ctx.strokeStyle=G.seenNow?"#f87171":"#ffc93c";
    ctx.beginPath();
    ctx.arc(sx,sy,27,Math.PI*0.75,Math.PI*0.75+Math.PI*1.5*frac);ctx.stroke();
    ctx.strokeStyle="rgba(190,212,245,.4)";ctx.lineWidth=1.4;
    for(var tk=0;tk<=4;tk++){
      var ta=Math.PI*0.75+Math.PI*1.5*tk/4;
      ctx.beginPath();
      ctx.moveTo(sx+Math.cos(ta)*22,sy+Math.sin(ta)*22);
      ctx.lineTo(sx+Math.cos(ta)*25.5,sy+Math.sin(ta)*25.5);
      ctx.stroke();
    }
    ctx.fillStyle="#f2f5fb";ctx.font="900 17px system-ui";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(Math.round(feel.displaySpeed*3.6),sx,sy-4);
    ctx.fillStyle="rgba(190,205,228,.75)";ctx.font="700 8px system-ui";
    ctx.fillText("km/h",sx,sy+10);
    /* road-class trait line removed: jargon at speed, and the
       asphalt width already says fast-vs-hides */
    if(G.time<G.boostUntil){
      ctx.fillStyle="#7dd3fc";ctx.font="900 10px system-ui";
      ctx.strokeText("SURGE",sx,sy-46);ctx.fillText("SURGE",sx,sy-46);
    }
    ctx.restore();
  }
}

/* ---- render loop ---- */
var lastT=performance.now();
function frame(now){
  var dt=Math.max(0,Math.min(0.05,(now-lastT)/1000));lastT=now;
  /* Homepage Start (menu -> playing) in Seattle triggers the zoom
     intro. Retry/next/pause-restart never retrigger it. */
  var menuEl=document.getElementById("menu");
  var menuOn=!!(menuEl&&menuEl.classList.contains("on"));
  if(wasMenuOn&&!menuOn&&G&&G.phase==="playing"&&!introZoom&&
     !reduceMotion&&currentTheme&&currentTheme.id==="seattle"&&
     location.search.indexOf("nointro")<0)
    beginIntroZoom();
  wasMenuOn=menuOn;
  if(introZoom){
    stepIntroZoom(now); /* sim frozen: no time, no detection */
  }else{
    /* Ease the world rotation through turns: fast enough to keep the
       junction readable, never a snap. */
    var targetPhi=(G&&G.player)?G.player.heading-Math.PI/2:0;
    camPhi+=angDiff(targetPhi,camPhi)*Math.min(1,dt*3.6);
    if(Math.abs(angDiff(targetPhi,camPhi))<0.0005)camPhi=targetPhi;
    update(dt);
  }
  draw();
  updateAudio();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

