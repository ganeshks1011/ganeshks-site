"use strict";
/* =====================================================================
   MODULE 6b · RAIN + CLIMATE SHEEN — weather controller, wet render
   Falling rain (streaks/spray/audio, auto-seeded) stays Seattle's;
   every other city gets a static climate sheen floor instead:
   damp streets + sparse puddles + light reflections, scaled by
   climate (wet London/Tokyo, monsoon India, near-dry Vegas/Dubai).
   Rain toggle "off" removes the sheen too; reduced motion keeps
   it static (no ripples, no moving specular, no spray).
   Render/audio only: grip, detection, police AI and fairness are
   identical dry and wet. Layer order in draw(): wet road + puddles
   over the markings, reflections under the sight cones, streaks
   over the world but under cone edge / EXIT / cars / badges, spray
   over car bodies but under badges. HUD is DOM above the canvas,
   and streaks fade in its band, so readability never trades away.
   ===================================================================== */
var RAIN_MODES=["auto","on","off"];
var RAIN_ON_INTENSITY=0.85;
var RAIN_SAMPLES=[
  {id:"streaks",label:"Rain streaks"},
  {id:"puddle",label:"Puddles + ripples"},
  {id:"spray",label:"Tyre spray"},
  {id:"sheen",label:"Wet road sheen"},
  {id:"headlight",label:"Headlight reflection"},
  {id:"siren",label:"Siren reflection"},
  {id:"cone",label:"Cone in rain"},
  {id:"reduced",label:"Reduced motion"}
];
var RAIN={
  mode:"auto",intensity:0,wet:0,target:0,targetLabel:"dry",
  seedOverride:null,drops:[],spray:[],spawnAcc:0,
  lastT:0,frameEmaMs:16.7,quality:1,
  counts:{streaks:0,puddles:0,ripples:0,splashes:0,spray:0,
    sprayFans:0,reflections:0}
};
try{
  var rainSaved=localStorage.getItem("slipline-rain");
  if(RAIN_MODES.indexOf(rainSaved)>=0)RAIN.mode=rainSaved;
}catch(e){}

/* Deterministic 0..1 from a number or string seed: puddle layout,
   drop field and auto weather must agree frame to frame and run
   to run, so none of them may use Math.random. */
function rainUnit(n){
  var x=Math.sin(n*127.1+311.7)*43758.5453;
  return x-Math.floor(x);
}
function rainHashUnit(str){
  var h=2166136261;
  for(var i=0;i<str.length;i++){
    h^=str.charCodeAt(i);
    h=Math.imul(h,16777619);
  }
  return ((h>>>0)%100000)/100000;
}
function rainDateKey(d){
  return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+
    ("0"+d.getDate()).slice(-2);
}
/* Auto weather: seeded by map + level + local date, Seattle only.
   Seattle distribution: dry 25 / drizzle 35 / rain 30 / heavy 10.
   Pure, so gates can assert determinism and the distribution. */
function autoRainFor(mapId,level,dateKey){
  if(mapId!=="seattle-downtown")
    return {intensity:0,label:"dry",unit:null};
  var unit=rainHashUnit(mapId+"|L"+level+"|"+dateKey);
  if(unit<0.25)return {intensity:0,label:"dry",unit:unit};
  if(unit<0.60)return {intensity:0.45,label:"drizzle",unit:unit};
  if(unit<0.90)return {intensity:0.8,label:"rain",unit:unit};
  return {intensity:1,label:"heavy",unit:unit};
}
/* Ambient wetness floor per theme id (0..1, vs Seattle rain wet).
   Seattle is 0: its seeded rain owns the streets there. */
var CLIMATE_SHEEN={
  seattle:0,london:0.36,paris:0.31,tokyo:0.34,sydney:0.27,
  toronto:0.29,newyork:0.29,mumbai:0.31,delhi:0.23,
  bengaluru:0.27,chennai:0.29,pondicherry:0.27,
  lasvegas:0.07,dubai:0.06
};
function climateSheenFor(themeId){
  var v=CLIMATE_SHEEN[themeId];
  return typeof v==="number"?v:0.18;
}
function climateSheen(){
  if(RAIN.mode==="off")return 0; /* toggle off = fully dry */
  var floor=climateSheenFor(currentTheme?currentTheme.id:null);
  return reduceMotion?floor*0.85:floor;
}
/* Wetness the street painters use: real rain when it falls,
   otherwise the city's climate floor. Spray/streaks/audio keep
   reading RAIN.intensity/RAIN.wet, so damp never reads as rain. */
function effectiveWet(){
  return Math.max(RAIN.wet,climateSheen());
}
function rainLevel(){
  if(G&&G.level)return G.level;
  return (typeof continueLevel==="function")?continueLevel():1;
}
function rainSeedKey(){
  return RAIN.seedOverride||rainDateKey(new Date());
}
function rainTargetInfo(){
  if(RAIN.mode==="off")return {intensity:0,label:"dry"};
  if(RAIN.mode==="on")
    return {intensity:RAIN_ON_INTENSITY,label:"rain"};
  return autoRainFor(currentMap?currentMap.id:null,
    rainLevel(),rainSeedKey());
}
function rainLabelFor(intensity){
  if(intensity<0.03)return "dry";
  if(intensity<0.55)return "drizzle";
  if(intensity<0.92)return "rain";
  return "heavy";
}
function syncRainBtn(){
  var b=document.getElementById("pauseRainBtn");
  if(!b)return;
  b.textContent="Rain: "+RAIN.mode;
  b.setAttribute("aria-label","Rain "+RAIN.mode+
    ". Auto is seeded Seattle rain; other cities keep a climate "+
    "street sheen. Off is fully dry. Tap to change.");
}
function setRainMode(mode,opts){
  opts=opts||{};
  if(RAIN_MODES.indexOf(mode)<0)mode="auto";
  RAIN.mode=mode;
  if(opts.persist!==false){
    try{localStorage.setItem("slipline-rain",mode);}catch(e){}
  }
  var target=rainTargetInfo();
  RAIN.target=target.intensity;RAIN.targetLabel=target.label;
  if(opts.snap){
    RAIN.intensity=target.intensity;RAIN.wet=target.intensity;
    if(target.intensity<0.03)RAIN.spray.length=0;
  }
  syncRainBtn();
  return rainState();
}
function cycleRainMode(){
  var next=RAIN_MODES[(RAIN_MODES.indexOf(RAIN.mode)+1)%RAIN_MODES.length];
  return setRainMode(next);
}
/* Perf caps: viewport-sized particle budgets, shed by the adaptive
   quality factor before frame rate goes. Reduced motion is a hard
   cap, not a quality step: sparse streaks, zero spray particles. */
function rainCaps(){
  var phone=(typeof W==="number"&&W>0&&W<=430);
  var q=RAIN.quality;
  if(reduceMotion)
    return {streaks:20,spray:0,puddles:56,splashes:0,
      reflections:14,quality:q,reducedMotion:true};
  return {
    streaks:Math.round((phone?96:150)*q),
    spray:Math.round((phone?128:176)*q),
    puddles:Math.round(72*Math.max(0.55,q)),
    splashes:Math.round(36*q),
    reflections:14,quality:q,reducedMotion:false
  };
}
function rainState(){
  var target=rainTargetInfo();
  return {
    mode:RAIN.mode,
    intensity:Math.round(RAIN.intensity*1000)/1000,
    wet:Math.round(RAIN.wet*1000)/1000,
    target:target.intensity,targetLabel:target.label,
    label:rainLabelFor(RAIN.intensity),
    climateSheen:Math.round(climateSheen()*1000)/1000,
    effectiveWet:Math.round(effectiveWet()*1000)/1000,
    mapId:currentMap?currentMap.id:null,level:rainLevel(),
    seed:rainSeedKey(),reducedMotion:!!reduceMotion,
    quality:Math.round(RAIN.quality*100)/100,
    caps:rainCaps(),
    counts:{streaks:RAIN.counts.streaks,puddles:RAIN.counts.puddles,
      ripples:RAIN.counts.ripples,splashes:RAIN.counts.splashes,
      spray:RAIN.spray.length,sprayFans:RAIN.counts.sprayFans,
      reflections:RAIN.counts.reflections}
  };
}
/* Procedural rain audio levels, pure for gates: body + patter
   gains from intensity and speed (spray hiss), ducked while seen
   so sirens stay on top, hard-capped below the engine/siren mix. */
function rainAudioGainFor(intensity,speed,duck){
  if(!(intensity>0.03))return {body:0,patter:0};
  var body=0.008+0.02*intensity+
    Math.min(0.008,Math.max(0,speed||0)/37*0.008)*intensity;
  if(duck)body*=0.62;
  body=Math.min(0.034,body);
  return {body:Math.round(body*10000)/10000,
    patter:Math.round(Math.min(0.018,body*0.55)*10000)/10000};
}
function rainAudioGain(speed,duck){
  return rainAudioGainFor(RAIN.intensity,speed,duck);
}

/* ---- drop field + spray pool (controller-owned runtime) ---- */
function rainInitDrops(){
  if(RAIN.drops.length||!(W>0)||!(H>0))return;
  for(var i=0;i<170;i++){
    var layer=i%3===0?1:0; /* one near layer, two far */
    RAIN.drops.push({
      x:rainUnit(i*3+1)*W,y:rainUnit(i*3+2)*H,layer:layer,
      speedF:0.82+rainUnit(i*3+3)*0.42,
      lenF:0.8+rainUnit(i*5+1)*0.55,
      alphaF:0.65+rainUnit(i*5+2)*0.6
    });
  }
}
function rainSprayEntities(){
  var out=[];
  if(!G)return out;
  out.push({ent:G.player,kind:"player",heading:G.player.heading,
    speed:G.player.speed,alpha:1});
  G.police.forEach(function(pol){
    var a=policeAlpha(pol);
    if(a>0.03)out.push({ent:pol,kind:"police",
      heading:visHeadingFor(pol),speed:pol.speed,alpha:a,
      passShift:policePassShift(pol)});
  });
  if(typeof ambientCars!=="undefined")ambientCars.forEach(function(car){
    if(car.alpha>0.1)out.push({ent:car,kind:"ambient",
      heading:car.heading,speed:car.speed,alpha:car.alpha});
  });
  return out;
}
function rainSpawnSprayPair(src,ageFrac){
  var ent=src.ent,heading=src.heading;
  var lane=laneOffsetVec(ent,heading,src.passShift||0);
  var backX=ent.x+lane[0]-Math.cos(heading)*6.2;
  var backY=ent.y+lane[1]-Math.sin(heading)*6.2;
  var nx=-Math.sin(heading),ny=Math.cos(heading);
  /* spray leaves the inset rear contact patches (tyre centre
     ~3.5m off centreline in ROAD_CAR units, realism round-01) */
  [-3.5,3.5].forEach(function(side){
    var jitter=(Math.random()-0.5)*1.6;
    var life=0.34+Math.random()*0.22; /* r3 P1-2: spray halved */
    var p={
      x:backX+nx*(side+jitter*0.3),y:backY+ny*(side+jitter*0.3),
      vx:-Math.cos(heading)*(4+src.speed*0.26)+nx*(side*0.45+jitter),
      vy:-Math.sin(heading)*(4+src.speed*0.26)+ny*(side*0.45+jitter),
      life:life,maxLife:life,r:0.95+Math.random()*0.8,
      heading:heading,alpha:0.38*RAIN.wet*src.alpha
    };
    if(ageFrac){ /* primed particles start mid-flight */
      var age=life*ageFrac;
      p.x+=p.vx*age;p.y+=p.vy*age;p.life=life-age;
      p.r+=age*1.7;
    }
    RAIN.spray.push(p);
  });
}
/* Evidence hook: fill the spray pool as if the chase had been
   running, so a paused frame still shows the rooster tails. */
function primeRainSpray(){
  if(reduceMotion||RAIN.wet<0.05)return 0;
  var caps=rainCaps(),made=0;
  rainSprayEntities().forEach(function(src){
    if(src.speed<11)return;
    var pairs=src.kind==="ambient"?5:10;
    for(var i=0;i<pairs&&RAIN.spray.length<caps.spray;i++){
      rainSpawnSprayPair(src,0.15+0.75*(i/pairs));made++;
    }
  });
  return made;
}
function updateRain(now){
  var dt=RAIN.lastT?Math.max(0,Math.min(0.1,(now-RAIN.lastT)/1000)):0;
  var frameMs=RAIN.lastT?now-RAIN.lastT:16.7;
  RAIN.lastT=now;
  /* adaptive quality from frame-time EMA (ignore tab-switch gaps) */
  if(frameMs>4&&frameMs<60){
    RAIN.frameEmaMs=RAIN.frameEmaMs*0.94+frameMs*0.06;
    /* shed only in live play: bake/menu/pause frames must not
       starve the rain the player then drives into */
    var live=G&&G.phase==="playing"&&
      !(typeof introZoom!=="undefined"&&introZoom);
    var wantQ=!live?1:RAIN.frameEmaMs>26?0.45:
      RAIN.frameEmaMs>21?0.65:RAIN.frameEmaMs>18.5?0.85:1;
    RAIN.quality+=(wantQ-RAIN.quality)*Math.min(1,dt*1.5);
  }
  var target=rainTargetInfo();
  RAIN.target=target.intensity;RAIN.targetLabel=target.label;
  if(dt>0){
    var rate=target.intensity>RAIN.intensity?0.22:0.16;
    RAIN.intensity+=Math.max(-rate*dt,Math.min(rate*dt,
      target.intensity-RAIN.intensity));
    /* roads wet fast, dry slow: puddles outlive the shower */
    var wetRate=RAIN.intensity>RAIN.wet?0.3:0.07;
    RAIN.wet+=Math.max(-wetRate*dt,Math.min(wetRate*dt,
      RAIN.intensity-RAIN.wet));
    if(RAIN.intensity<0.005&&target.intensity===0)RAIN.intensity=0;
    if(RAIN.wet<0.005&&RAIN.intensity===0)RAIN.wet=0;
  }
  rainInitDrops();
  if(dt>0&&RAIN.intensity>0.02&&W>0){
    var fall=(0.55+0.65*RAIN.intensity)*(reduceMotion?0.07:1);
    RAIN.drops.forEach(function(d){
      var vy=(520+d.layer*270)*d.speedF*fall;
      d.y+=vy*dt;d.x+=-vy*0.16*dt;
      if(d.y>H+44){d.y=-44;d.x=Math.random()*(W+120);}
      if(d.x<-44)d.x+=W+88;
    });
  }
  /* tyre spray: spawn from rear tyres above a speed threshold,
     rate scales with speed and wetness, pool hard-capped */
  if(dt>0&&G&&G.phase==="playing"&&!reduceMotion&&RAIN.wet>0.22){
    var caps=rainCaps();
    rainSprayEntities().forEach(function(src){
      if(src.speed<10)return;
      var rate=RAIN.wet*Math.max(0,src.speed-9)*
        (src.kind==="ambient"?0.5:2.0)*src.alpha;
      RAIN.spawnAcc+=rate*dt;
      while(RAIN.spawnAcc>=1){
        RAIN.spawnAcc-=1;
        if(RAIN.spray.length<caps.spray)rainSpawnSprayPair(src,0);
      }
    });
  }
  if(dt>0&&RAIN.spray.length){
    RAIN.spray.forEach(function(p){
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      p.vx*=Math.max(0,1-dt*2.4);p.vy*=Math.max(0,1-dt*2.4);
      p.r+=dt*1.7;p.life-=dt;
    });
    RAIN.spray=RAIN.spray.filter(function(p){return p.life>0;});
  }
}

/* ---- shared painters (gameplay + contact-sheet samples) ---- */
function paintRainStreak(x,y,len,alpha,width){
  ctx.strokeStyle="rgba(196,224,248,"+alpha+")";
  ctx.lineWidth=width;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(x,y);
  ctx.lineTo(x-len*0.16,y+len);ctx.stroke();
}
function paintStreakField(x,y,w,h,count,intensity,reduced,seed,now){
  var drift=reduced?0.02:1;
  for(var i=0;i<count;i++){
    var layer=i%3===0?1:0;
    var speed=(0.5+layer*0.24)*drift;
    var px=x+rainUnit(seed+i*3+1)*w;
    var py=y+((rainUnit(seed+i*3+2)+now/1000*speed)%1)*h;
    var len=(reduced?8:13+layer*9+intensity*9)*
      (0.8+rainUnit(seed+i*5+1)*0.5);
    var alpha=(reduced?0.14:0.13+layer*0.09)*intensity*
      (0.65+rainUnit(seed+i*5+2)*0.6);
    paintRainStreak(px,py,len,alpha,layer?1.5:1);
  }
}
function paintPuddle(cx,cy,rx,ry,angle,opts){
  opts=opts||{};
  var wet=opts.wet===undefined?1:opts.wet;
  var now=opts.now||0,seed=opts.seed||0;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);
  ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,7);
  ctx.fillStyle="rgba(18,42,70,"+(0.66*wet)+")";ctx.fill();
  ctx.beginPath();ctx.ellipse(-rx*0.14,-ry*0.22,rx*0.78,ry*0.66,0,0,7);
  ctx.fillStyle="rgba(140,192,238,"+(0.27*wet)+")";ctx.fill();
  ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,7);
  ctx.strokeStyle="rgba(198,230,255,"+(0.48*wet)+")";
  ctx.lineWidth=1.1;ctx.stroke();
  /* reflection streaks clipped inside the water */
  ctx.save();
  ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,7);ctx.clip();
  function refl(rgb,alpha,yOff){
    if(!rgb||alpha<=0.01)return;
    var g=ctx.createLinearGradient(-rx,0,rx,0);
    g.addColorStop(0,"rgba("+rgb+",0)");
    g.addColorStop(0.5,"rgba("+rgb+","+alpha+")");
    g.addColorStop(1,"rgba("+rgb+",0)");
    ctx.strokeStyle=g;ctx.lineWidth=Math.max(1.4,ry*0.34);
    ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(-rx*0.92,yOff);
    ctx.lineTo(rx*0.92,yOff);ctx.stroke();
  }
  refl(opts.refl,opts.reflAlpha||0,-ry*0.18);
  refl(opts.refl2,opts.refl2Alpha||0,ry*0.3);
  /* sky glints */
  ctx.strokeStyle="rgba(226,242,255,"+(0.3*wet)+")";
  ctx.lineWidth=1;
  for(var i=0;i<3;i++){
    var gx=(rainUnit(seed+i*7+1)-0.5)*rx*1.2;
    var gy=(rainUnit(seed+i*7+2)-0.5)*ry*1.1;
    var gl=rx*(0.18+rainUnit(seed+i*7+3)*0.3);
    ctx.beginPath();ctx.moveTo(gx-gl/2,gy);ctx.lineTo(gx+gl/2,gy);
    ctx.stroke();
  }
  ctx.restore();
  /* ripple rings: expanding while it rains, one static ring when
     reduced-motion (the water still reads as water) */
  var rings=0;
  if(opts.reduced){
    ctx.beginPath();ctx.ellipse(0,0,rx*0.45,ry*0.45,0,0,7);
    ctx.strokeStyle="rgba(205,232,255,"+(0.2*wet)+")";
    ctx.lineWidth=1;ctx.stroke();rings=1;
  }else if(opts.ripples!==false){
    for(var r=0;r<2;r++){
      var phase=((now/1500)+rainUnit(seed+r*11+4)+r*0.5)%1;
      var rr=0.16+phase*0.78;
      ctx.beginPath();ctx.ellipse(
        (rainUnit(seed+r*11+5)-0.5)*rx*0.7,
        (rainUnit(seed+r*11+6)-0.5)*ry*0.7,
        rx*rr,ry*rr,0,0,7);
      ctx.strokeStyle="rgba(205,232,255,"+
        ((1-phase)*0.44*wet)+")";
      ctx.lineWidth=1;ctx.stroke();rings++;
    }
  }
  ctx.restore();
  return rings;
}
function paintReflectionStreak(x,y,angle,len,width,rgb,alpha){
  if(alpha<=0.005||len<4)return;
  var ex=x+Math.cos(angle)*len,ey=y+Math.sin(angle)*len;
  var g=ctx.createLinearGradient(x,y,ex,ey);
  g.addColorStop(0,"rgba("+rgb+","+alpha+")");
  g.addColorStop(0.55,"rgba("+rgb+","+(alpha*0.45)+")");
  g.addColorStop(1,"rgba("+rgb+",0)");
  ctx.strokeStyle=g;ctx.lineWidth=width;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke();
}
function paintSprayFan(x,y,angle,scaleF,wet,seed){
  /* faint static fan (reduced-motion + sample): two rooster-tail
     wedges of soft ellipses behind the rear tyres */
  var nx=-Math.sin(angle),ny=Math.cos(angle);
  var bx=Math.cos(angle),by=Math.sin(angle);
  [-1,1].forEach(function(side){
    for(var i=0;i<7;i++){
      var t=i/6;
      var px=x+bx*(6+t*30)*scaleF+nx*side*(7+t*13)*scaleF;
      var py=y+by*(6+t*30)*scaleF+ny*side*(7+t*13)*scaleF;
      var r=(2.2+t*4.2)*scaleF*(0.8+rainUnit(seed+i*3+side+2)*0.45);
      ctx.beginPath();ctx.ellipse(px,py,r*1.5,r*0.72,angle,0,7);
      ctx.fillStyle="rgba(205,228,248,"+
        ((1-t)*0.11*wet)+")";ctx.fill();
    }
  });
}

/* ---- wet road + puddles (over markings, under buildings) ---- */
function rainRoadPass(widthM,color,cls,sc,viewR,dash,now){
  ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,widthM*sc);
  ctx.lineCap="round";ctx.lineJoin="round";
  if(dash){
    ctx.setLineDash([30*sc,22*sc]);
    ctx.lineDashOffset=reduceMotion?0:-((now/46)%(52*sc));
  }else ctx.setLineDash([]);
  ctx.beginPath();
  EDGES.forEach(function(e){
    if(cls&&(e.roadClass==="major")!==(cls==="major"))return;
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>viewR+e.len/2)
      return;
    var s1=toScreen(a.x,a.y),s2=toScreen(b.x,b.y);
    ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
  });
  ctx.stroke();ctx.setLineDash([]);
}
function drawWetRoads(sc,viewR,now){
  RAIN.counts.puddles=0;RAIN.counts.ripples=0;RAIN.counts.splashes=0;
  var floor=climateSheen(),ambient=RAIN.wet<=floor;
  if(effectiveWet()<0.03||sc<0.55)return;
  var fade=lodSmooth(sc,0.55,1.4),wet=effectiveWet()*fade;
  if(wet<0.02)return;
  /* darkened asphalt, then a pale sheen down the middle of each
     road and a glisten on both kerbs; paint stays readable.
     Ambient-only (no falling rain) skips the asphalt darkening
     and the moving specular: one sheen band + kerbs + sparse
     still puddles, so non-Seattle cities pay a fraction of the
     Seattle rain frame cost. */
  if(!ambient)["major","minor"].forEach(function(cls){
    rainRoadPass(roadDims(cls).asphalt*0.98,
      "rgba(7,14,25,"+(0.36*wet)+")",cls,sc,viewR,false,now);
  });
  rainRoadPass(7.5,"rgba(155,198,238,"+((ambient?0.2:0.13)*wet)+")",
    null,sc,viewR,false,now); /* centre sheen band */
  if(!ambient)rainRoadPass(1.1,"rgba(214,234,255,"+(0.14*wet)+")",
    null,sc,viewR,true,now); /* moving centre specular */
  ctx.strokeStyle="rgba(196,226,255,"+(0.24*wet)+")";
  ctx.lineWidth=1.1;ctx.lineCap="round";ctx.beginPath();
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>viewR+e.len/2)
      return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    var eo=roadDims(e.roadClass).edge;
    var ox=-dy/L*eo,oy=dx/L*eo;
    [1,-1].forEach(function(side){
      var s1=toScreen(a.x+ox*side,a.y+oy*side);
      var s2=toScreen(b.x+ox*side,b.y+oy*side);
      ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
    });
  });
  ctx.stroke();
  drawPuddles(sc,viewR,now,wet,
    ambient?{capScale:0.45,ripples:false}:null);
}
function rainLightSources(now){
  var out=[];
  if(!G)return out;
  out.push({x:G.player.x,y:G.player.y,rgb:"255,214,150",kind:"head"});
  G.police.forEach(function(pol){
    if(policeAlpha(pol)<=0.03)return;
    var red=reduceMotion?null:(Math.sin(now/175)>0);
    out.push({x:pol.x,y:pol.y,kind:"siren",
      rgb:red===null?"196,140,255":red?"255,84,84":"96,150,255"});
  });
  if(typeof ambientCars!=="undefined")ambientCars.forEach(function(car){
    if(car.alpha>0.1)out.push({x:car.x,y:car.y,
      rgb:"255,224,170",kind:"head"});
  });
  return out;
}
function drawPuddles(sc,viewR,now,wet,opts){
  if(sc<0.95)return; /* puddles are street-scale detail */
  var caps=rainCaps(),sources=rainLightSources(now);
  if(opts&&opts.capScale)
    caps={puddles:Math.max(8,Math.round(caps.puddles*opts.capScale)),
      splashes:0};
  var splashCap=caps.splashes;
  for(var ei=0;ei<EDGES.length;ei++){
    if(RAIN.counts.puddles>=caps.puddles)break;
    var e=EDGES[ei],a=NODES[e.a],b=NODES[e.b];
    var mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    if(Math.hypot(mx-cam.x,my-cam.y)>viewR+e.len/2)continue;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    var ux=dx/L,uy=dy/L,nx=-uy,ny=ux;
    var dims=roadDims(e.roadClass);
    var n=Math.max(1,Math.min(3,Math.round(e.len/64)));
    for(var i=0;i<n;i++){
      if(RAIN.counts.puddles>=caps.puddles)break;
      var seed=e.i*131+i*17+7;
      var t=(i+0.16+0.68*rainUnit(seed+1))/n;
      var lat=(rainUnit(seed+2)-0.5)*dims.edge*1.05;
      var wx=a.x+dx*t+nx*lat,wy=a.y+dy*t+ny*lat;
      var s=toScreen(wx,wy);
      if(s[0]<-70||s[0]>W+70||s[1]<-70||s[1]>H+70)continue;
      var rx=(3.8+rainUnit(seed+3)*5.6)*sc;
      var ry=(1.5+rainUnit(seed+4)*1.8)*sc;
      var angle=camPhi-Math.atan2(dy,dx);
      /* nearest light paints its colour into the water */
      var best=null,bestD=62;
      sources.forEach(function(src){
        var d=Math.hypot(src.x-wx,src.y-wy);
        if(d<bestD){bestD=d;best=src;}
      });
      var refl=best?best.rgb:null;
      var reflAlpha=best?(best.kind==="siren"?0.62:0.48)*
        wet*(1-bestD/62):0;
      var lamp=rainUnit(seed+8)>0.52;
      RAIN.counts.ripples+=paintPuddle(s[0],s[1],rx,ry,angle,{
        wet:wet,now:now,seed:seed,reduced:reduceMotion,
        ripples:!(opts&&opts.ripples===false),
        refl:refl,reflAlpha:reflAlpha,
        refl2:lamp?"255,196,110":null,
        refl2Alpha:lamp?0.22*wet:0});
      RAIN.counts.puddles++;
      /* splash ticks near the camera: tiny crowns where drops land */
      if(!reduceMotion&&RAIN.intensity>0.12&&
         RAIN.counts.splashes<splashCap&&
         Math.hypot(wx-cam.x,wy-cam.y)<130){
        for(var k=0;k<2;k++){
          var phase=((now/620)+rainUnit(seed+k*13+20))%1;
          if(phase>0.42)continue;
          var sx=s[0]+(rainUnit(seed+k*13+21)-0.5)*rx*2.4;
          var sy=s[1]+(rainUnit(seed+k*13+22)-0.5)*ry*2.6;
          var hgt=(1-phase/0.42)*4.5+1;
          ctx.strokeStyle="rgba(210,234,255,"+
            ((1-phase/0.42)*0.4*wet)+")";
          ctx.lineWidth=1;ctx.lineCap="round";
          ctx.beginPath();
          ctx.moveTo(sx-2.4,sy);ctx.lineTo(sx-1,sy-hgt);
          ctx.moveTo(sx,sy);ctx.lineTo(sx,sy-hgt-1.2);
          ctx.moveTo(sx+2.4,sy);ctx.lineTo(sx+1,sy-hgt);
          ctx.stroke(); /* 3 ticks, one stroke */
          RAIN.counts.splashes++;
        }
      }
    }
  }
}

/* ---- headlight / siren reflections (under the sight cones) ---- */
function drawWetReflections(sc,now){
  RAIN.counts.reflections=0;
  var wet=Math.max(RAIN.wet,climateSheen()*0.8);
  if(!G||wet<0.05||sc<1.1)return;
  var caps=rainCaps();
  var sources=rainSprayEntities().filter(function(src){
    return src.kind!=="ambient"||src.alpha>0.25;
  }).sort(function(u,v){
    var du=Math.hypot(u.ent.x-G.player.x,u.ent.y-G.player.y);
    var dv=Math.hypot(v.ent.x-G.player.x,v.ent.y-G.player.y);
    return du-dv;
  }).slice(0,7);
  ctx.save();
  ctx.globalCompositeOperation="lighter";
  sources.forEach(function(src){
    if(RAIN.counts.reflections>=caps.reflections)return;
    var ent=src.ent,heading=src.heading;
    var lane=laneOffsetVec(ent,heading,src.passShift||0);
    var s=toScreen(ent.x+lane[0],ent.y+lane[1]);
    if(s[0]<-190||s[0]>W+190||s[1]<-190||s[1]>H+190)return;
    var ang=camPhi-heading;
    var fx=Math.cos(ang),fy=Math.sin(ang);
    var px=-fy,py=fx;
    var lenPx=ROAD_CAR.carLen*sc*(src.kind==="police"?1.04:1);
    var widPx=ROAD_CAR.carWid*sc*(src.kind==="police"?1.05:1);
    var a=wet*src.alpha;
    /* headlight twin streaks smeared ahead on the wet plane */
    [-0.3,0.3].forEach(function(side){
      paintReflectionStreak(
        s[0]+fx*lenPx*0.42+px*widPx*side,
        s[1]+fy*lenPx*0.42+py*widPx*side,
        ang,(15+src.speed*0.36)*sc,Math.max(2.4,widPx*0.17),
        "255,220,160",0.38*a);
      RAIN.counts.reflections++;
    });
    /* taillight streak behind */
    paintReflectionStreak(
      s[0]-fx*lenPx*0.46,s[1]-fy*lenPx*0.46,
      ang+Math.PI,(11+src.speed*0.26)*sc,Math.max(2.6,widPx*0.3),
      "255,72,60",0.30*a);
    RAIN.counts.reflections++;
    if(src.kind==="police"){
      /* siren smears: red one side, blue the other, phase-swapped
         (held steady under reduced motion) + a soft halo */
      var phase=reduceMotion?0.5:0.5+0.5*Math.sin(now/175);
      var haloR=lenPx*0.95;
      var halo=ctx.createRadialGradient(s[0],s[1],0,s[0],s[1],haloR);
      var haloRgb=phase>0.5?"255,84,84":"96,150,255";
      halo.addColorStop(0,"rgba("+haloRgb+","+(0.15*a)+")");
      halo.addColorStop(1,"rgba("+haloRgb+",0)");
      ctx.fillStyle=halo;
      ctx.beginPath();ctx.ellipse(s[0],s[1],haloR,haloR*0.62,ang,0,7);
      ctx.fill();
      paintReflectionStreak(
        s[0]-fx*lenPx*0.3+px*widPx*0.44,
        s[1]-fy*lenPx*0.3+py*widPx*0.44,
        ang+Math.PI,(19+src.speed*0.32)*sc,Math.max(3,widPx*0.3),
        "255,84,84",(0.1+0.2*phase)*a);
      paintReflectionStreak(
        s[0]-fx*lenPx*0.3-px*widPx*0.44,
        s[1]-fy*lenPx*0.3-py*widPx*0.44,
        ang+Math.PI,(19+src.speed*0.32)*sc,Math.max(3,widPx*0.3),
        "96,150,255",(0.1+0.2*(1-phase))*a);
      RAIN.counts.reflections+=2;
    }
  });
  ctx.restore();
}

/* ---- falling streaks (over world, under cone edge/cars/HUD) ---- */
function drawRainStreaks(sc,now){
  RAIN.counts.streaks=0;
  if(RAIN.intensity<0.03||!(W>0))return;
  rainInitDrops();
  /* rain haze: a cool wash + top fog, alpha-capped so the cone
     edge drawn after this still wins */
  var hz=ctx.createLinearGradient(0,0,0,H);
  hz.addColorStop(0,"rgba(70,110,160,"+(0.13*RAIN.intensity)+")");
  hz.addColorStop(0.4,"rgba(18,38,66,"+(0.075*RAIN.intensity)+")");
  hz.addColorStop(1,"rgba(18,38,66,"+(0.075*RAIN.intensity)+")");
  ctx.fillStyle=hz;ctx.fillRect(0,0,W,H);
  var caps=rainCaps();
  var zoomF=Math.max(0.4,Math.min(1,0.35+sc/2.8));
  var count=Math.round(caps.streaks*
    (0.35+0.65*RAIN.intensity)*zoomF);
  count=Math.min(count,RAIN.drops.length);
  var buckets=[[],[],[],[]]; /* layer x band, one stroke each */
  for(var i=0;i<count;i++){
    var d=RAIN.drops[i];
    var band=d.y<104?0:d.y>H-112?2:1; /* HUD / mid / queue band */
    buckets[d.layer*2+(band===1?1:0)].push(d);
    RAIN.counts.streaks++;
  }
  buckets.forEach(function(bucket,bi){
    if(!bucket.length)return;
    var layer=bi>=2?1:0,mid=bi%2===1;
    var alpha=(reduceMotion?0.18:0.17+layer*0.13)*
      RAIN.intensity*(mid?1:0.42);
    ctx.strokeStyle="rgba(196,224,248,"+alpha+")";
    ctx.lineWidth=layer?1.7:1.1;ctx.lineCap="round";
    ctx.beginPath();
    bucket.forEach(function(d){
      var len=(reduceMotion?9:15+layer*10+RAIN.intensity*11)*d.lenF;
      ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-len*0.16,d.y+len);
    });
    ctx.stroke();
  });
}

/* ---- tyre spray (over car bodies, under badges) ---- */
function drawTyreSpray(sc,now){
  RAIN.counts.sprayFans=0;
  if(!G||RAIN.wet<0.05||sc<1.1)return;
  if(reduceMotion){
    /* no moving particles: one faint static fan per fast car */
    rainSprayEntities().forEach(function(src){
      if(src.kind==="ambient"||src.speed<14)return;
      var lane=laneOffsetVec(src.ent,src.heading,src.passShift||0);
      var s=toScreen(src.ent.x+lane[0],src.ent.y+lane[1]);
      if(s[0]<-120||s[0]>W+120||s[1]<-120||s[1]>H+120)return;
      var ang=camPhi-src.heading;
      paintSprayFan(
        s[0]-Math.cos(ang)*ROAD_CAR.carLen*sc*0.34,
        s[1]-Math.sin(ang)*ROAD_CAR.carLen*sc*0.34,
        ang+Math.PI,sc*0.62,RAIN.wet*0.8,src.kind==="police"?31:17);
      RAIN.counts.sprayFans++;
    });
    return;
  }
  /* fan count = fast wet sources actually throwing spray,
     so the report can prove spray at speed (r2 P1-2) */
  rainSprayEntities().forEach(function(src){
    if(src.speed>=10&&src.alpha>0.05)RAIN.counts.sprayFans++;});
  var sprayBuckets=[[],[],[]],sprayLines=[];
  RAIN.spray.forEach(function(p){
    var s=toScreen(p.x,p.y);
    if(s[0]<-40||s[0]>W+40||s[1]<-40||s[1]>H+40)return;
    var frac=Math.max(0,p.life/p.maxLife);
    sprayBuckets[Math.min(2,Math.floor(frac*3))].push(
      {s:s,p:p,frac:frac});
    sprayLines.push({s:s,p:p});
  });
  sprayBuckets.forEach(function(bucket,bi){
    if(!bucket.length)return;
    var alpha=0.30*RAIN.wet*(0.22+bi*0.26); /* r3: half, road shows through */
    ctx.beginPath();
    bucket.forEach(function(it){
      var r=Math.max(1.1,it.p.r*sc*0.72);
      ctx.ellipse(it.s[0],it.s[1],r*1.35,r*0.58,
        camPhi-it.p.heading,0,7);
    });
    ctx.fillStyle="rgba(205,228,248,"+alpha+")";ctx.fill();
  });
  if(sprayLines.length){
    ctx.strokeStyle="rgba(225,242,255,"+(0.22*RAIN.wet)+")";
    ctx.lineWidth=1.0;ctx.lineCap="round";ctx.beginPath();
    sprayLines.forEach(function(it){
      ctx.moveTo(it.s[0],it.s[1]);
      ctx.lineTo(it.s[0]-it.p.vx*sc*0.11,it.s[1]+it.p.vy*sc*0.11);
    });
    ctx.stroke();
  }
}

/* ---- contact-sheet samples: same painters, local coords ---- */
function rainSampleRoad(w,h,sc){
  ctx.fillStyle="#252c36";ctx.fillRect(-w/2,-h/2,w,h);
  ctx.fillStyle="#2e3642";ctx.fillRect(-w*0.31,-h/2,w*0.62,h);
  ctx.fillStyle="rgba(7,14,25,.34)";
  ctx.fillRect(-w*0.31,-h/2,w*0.62,h);
  ctx.fillStyle="rgba(148,190,232,.1)";
  ctx.fillRect(-w*0.2,-h/2,w*0.4,h);
  ctx.strokeStyle="rgba(250,204,21,.55)";ctx.lineWidth=2;
  ctx.setLineDash([12,10]);ctx.beginPath();
  ctx.moveTo(0,-h/2);ctx.lineTo(0,h/2);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle="rgba(190,220,255,.35)";ctx.lineWidth=1.4;
  [-0.31,0.31].forEach(function(f){
    ctx.beginPath();ctx.moveTo(w*f,-h/2);ctx.lineTo(w*f,h/2);
    ctx.stroke();
  });
}
function rainSampleCar(x,y,sc,police){
  var L=15.6*sc,Wd=7.9*sc;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle="rgba(0,0,0,.4)";
  roundRectOn(ctx,-Wd/2+3,-L/2+4,Wd,L,7);ctx.fill();
  ctx.fillStyle=police?"#e8edf4":"#f7c948";
  roundRectOn(ctx,-Wd/2,-L/2,Wd,L,7);ctx.fill();
  if(police){
    ctx.fillStyle="#16202f";
    ctx.fillRect(-Wd/2,-L*0.08,Wd,L*0.3);
    ctx.fillStyle="#e33b3b";ctx.beginPath();
    ctx.arc(-Wd*0.24,-L*0.02,3.4*sc*0.62,0,7);ctx.fill();
    ctx.fillStyle="#3b82f6";ctx.beginPath();
    ctx.arc(Wd*0.24,-L*0.02,3.4*sc*0.62,0,7);ctx.fill();
  }
  ctx.fillStyle="#1c2431";
  roundRectOn(ctx,-Wd*0.36,-L*0.3,Wd*0.72,L*0.34,5);ctx.fill();
  ctx.fillStyle="#fff6d8";
  [-0.3,0.3].forEach(function(f){
    ctx.beginPath();ctx.arc(Wd*f,-L/2+2.5,2.6,0,7);ctx.fill();
  });
  ctx.fillStyle="#ff5040";
  [-0.3,0.3].forEach(function(f){
    ctx.beginPath();ctx.arc(Wd*f,L/2-2.5,2.4,0,7);ctx.fill();
  });
  ctx.restore();
}
function drawRainSample(kind,opt){
  opt=opt||{};
  var sc=opt.sc||2.2,w=opt.w||320,h=opt.h||260;
  var now=opt.now===undefined?4200:opt.now;
  var wet=0.9;
  if(kind==="streaks"){
    rainSampleRoad(w,h,sc);
    paintPuddle(-w*0.16,h*0.28,17*sc,6.5*sc,0.5,
      {wet:wet,now:now,seed:41,refl:"255,196,110",reflAlpha:0.2});
    rainSampleCar(0,h*0.08,sc,false);
    paintStreakField(-w/2,-h/2,w,h,86,0.85,false,7,now);
  }else if(kind==="puddle"){
    rainSampleRoad(w,h,sc);
    paintPuddle(-w*0.13,-h*0.14,24*sc,9*sc,0.35,
      {wet:wet,now:now,seed:53,refl:"255,84,84",reflAlpha:0.42,
       refl2:"96,150,255",refl2Alpha:0.3});
    paintPuddle(w*0.17,h*0.24,19*sc,7.5*sc,-0.3,
      {wet:wet,now:now,seed:67,refl:"255,214,150",reflAlpha:0.36,
       refl2:"255,196,110",refl2Alpha:0.16});
    paintStreakField(-w/2,-h/2,w,h,34,0.7,false,19,now);
  }else if(kind==="spray"){
    rainSampleRoad(w,h,sc);
    paintSprayFan(0,h*0.02,Math.PI/2,sc*0.72,wet,23);
    rainSampleCar(0,-h*0.12,sc,false);
    paintStreakField(-w/2,-h/2,w,h,40,0.75,false,29,now);
  }else if(kind==="sheen"){
    ctx.fillStyle="#252c36";ctx.fillRect(-w/2,-h/2,w,h);
    ctx.fillStyle="#2e3642";ctx.fillRect(-w/2,-h*0.31,w,h*0.62);
    ctx.fillStyle="rgba(7,14,25,.34)";
    ctx.fillRect(-w/2,-h*0.31,w,h*0.62);
    ctx.fillStyle="rgba(155,198,238,.15)";
    ctx.fillRect(-w/2,-h*0.2,w,h*0.4);
    ctx.strokeStyle="rgba(250,204,21,.55)";ctx.lineWidth=2;
    ctx.setLineDash([12,10]);ctx.beginPath();
    ctx.moveTo(-w/2,0);ctx.lineTo(w/2,0);ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle="rgba(196,226,255,.4)";ctx.lineWidth=1.4;
    [-0.31,0.31].forEach(function(f){
      ctx.beginPath();ctx.moveTo(-w/2,h*f);ctx.lineTo(w/2,h*f);
      ctx.stroke();
    });
    paintPuddle(w*0.2,h*0.16,18*sc,7*sc,0.12,
      {wet:wet,now:now,seed:71,refl:"255,196,110",reflAlpha:0.22});
    for(var i=0;i<5;i++)
      paintReflectionStreak(-w*0.42,-h*0.3+i*h*0.15,0,
        w*(0.5+rainUnit(i*3+2)*0.34),2.2,
        "210,230,255",0.1+rainUnit(i*3+3)*0.08);
    paintStreakField(-w/2,-h/2,w,h,30,0.65,false,37,now);
  }else if(kind==="headlight"){
    rainSampleRoad(w,h,sc);
    ctx.save();ctx.globalCompositeOperation="lighter";
    [-0.3,0.3].forEach(function(f){
      paintReflectionStreak(7.9*sc*f,h*0.16-15.6*sc*0.42,
        -Math.PI/2,30*sc,Math.max(2.4,7.9*sc*0.17),
        "255,220,160",0.3);
    });
    paintReflectionStreak(0,h*0.16+15.6*sc*0.46,Math.PI/2,
      20*sc,Math.max(2.6,7.9*sc*0.3),"255,72,60",0.24);
    ctx.restore();
    rainSampleCar(0,h*0.16,sc,false);
    paintStreakField(-w/2,-h/2,w,h,36,0.7,false,43,now);
  }else if(kind==="siren"){
    rainSampleRoad(w,h,sc);
    ctx.save();ctx.globalCompositeOperation="lighter";
    var halo=ctx.createRadialGradient(0,0,0,0,0,15.6*sc);
    halo.addColorStop(0,"rgba(255,84,84,.2)");
    halo.addColorStop(1,"rgba(255,84,84,0)");
    ctx.fillStyle=halo;
    ctx.beginPath();ctx.ellipse(0,0,15.6*sc,15.6*sc*0.62,0,0,7);
    ctx.fill();
    paintReflectionStreak(7.9*sc*0.44,15.6*sc*0.3,Math.PI/2,
      30*sc,Math.max(3,7.9*sc*0.3),"255,84,84",0.34);
    paintReflectionStreak(-7.9*sc*0.44,15.6*sc*0.3,Math.PI/2,
      30*sc,Math.max(3,7.9*sc*0.3),"96,150,255",0.18);
    [-0.3,0.3].forEach(function(f){
      paintReflectionStreak(7.9*sc*f,-15.6*sc*0.42,-Math.PI/2,
        24*sc,Math.max(2.4,7.9*sc*0.17),"255,220,160",0.24);
    });
    ctx.restore();
    rainSampleCar(0,0,sc,true);
    paintStreakField(-w/2,-h/2,w,h,40,0.75,false,47,now);
  }else if(kind==="cone"){
    rainSampleRoad(w,h,sc);
    ctx.beginPath();
    ctx.moveTo(0,h*0.34);
    ctx.lineTo(-w*0.34,-h*0.42);ctx.lineTo(w*0.34,-h*0.42);
    ctx.closePath();
    ctx.fillStyle="rgba(251,191,36,.2)";ctx.fill();
    paintStreakField(-w/2,-h/2,w,h,52,0.85,false,59,now);
    /* cone edge over the rain, exactly as in game */
    ctx.beginPath();
    ctx.moveTo(0,h*0.34);
    ctx.lineTo(-w*0.34,-h*0.42);ctx.lineTo(w*0.34,-h*0.42);
    ctx.closePath();
    ctx.strokeStyle="rgba(5,8,14,.78)";ctx.lineWidth=7.5;ctx.stroke();
    ctx.strokeStyle="rgba(251,191,36,1)";ctx.lineWidth=3.6;ctx.stroke();
    ctx.strokeStyle="rgba(255,255,255,.75)";ctx.lineWidth=1.2;
    ctx.stroke();
    rainSampleCar(0,-h*0.16,sc,false);
    rainSampleCar(0,h*0.4,sc,true);
  }else if(kind==="reduced"){
    rainSampleRoad(w,h,sc);
    paintPuddle(-w*0.15,h*0.2,20*sc,7.5*sc,0.3,
      {wet:wet,now:now,seed:83,reduced:true,
       refl:"255,214,150",reflAlpha:0.3});
    paintSprayFan(0,h*0.02,Math.PI/2,sc*0.6,wet*0.8,17);
    rainSampleCar(0,-h*0.12,sc,false);
    paintStreakField(-w/2,-h/2,w,h,16,0.85,true,61,now);
  }
  return true;
}
