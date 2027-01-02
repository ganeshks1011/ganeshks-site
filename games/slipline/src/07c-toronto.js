"use strict";
/* =====================================================================
   MODULE 7c · TORONTO CITY ASSETS (template city after Seattle)
   Original procedural art only: no TTC/TPS/Beck logos or crests, no
   satellite tiles. Map geometry is the OSM-derived graph in
   01-maps-themes.js (attribution in index.html / map data).
   Pattern for the next city: one module like this (constants in the
   map's metre frame, backdrop bake, waterfront, landmark scene,
   transit, signs, validator) plus the small named hooks in
   07-render.js (intro frame, backdrop draw, LOD gate, markings,
   landmark, signs) and introZoom:true on the map object.
   Toronto grid axes in game metres (y north): east streets run
   ENE, north streets NNW, ~16 degrees off cardinal.
   ===================================================================== */
var TOR_EAST={x:0.96,y:0.28},TOR_NORTH={x:-0.28,y:0.96};
var TOR_GRID_ANG=Math.atan2(TOR_EAST.y,TOR_EAST.x);
var TOR={
  /* true sites, derived from Front/John, Front/York, King/Bay and
     Queen/Bay graph nodes (see ASSETS-TORONTO.md section 2) */
  cn:{x:-99,y:-659,h:553},rogers:{x:-194,y:-744,r:58},
  union:{x:362,y:-431},royalYork:{x:200,y:-358},
  cityHall:{x:168,y:194},flatiron:{x:640,y:-330},
  bank:{fcp:{x:311,y:-99},scotia:{x:397,y:-74},
    td:{x:297,y:-205},commerce:{x:383,y:-180}},
  frame:{x:0,y:-400,w:1100,h:2050},
  pathEntrances:[[369,-139],[499,-100],[120,-213],[362,-390],
    [430,145],[22,26]],
  subwayEntrances:[[499,-100],[120,-213],[22,26],[430,145],
    [362,-390]],
  streetcarStreets:["King Street West","Queen Street West",
    "Dundas Street West","Dundas Street East","Spadina Avenue"]
};
function isTorontoTheme(){
  return !!(currentTheme&&currentTheme.id==="toronto");
}
function torFrontY(x){return -530+(x+227)*(TOR_EAST.y/TOR_EAST.x);}
function torShoreY(x){
  return torFrontY(x)-423+Math.sin((x+200)/520)*26;
}
function torDistrict(x,y){
  if(y<torFrontY(x)+40)return "waterfront";
  if(x>180&&x<560&&y>-300&&y<60)return "financial";
  if(x<-40&&y>-420&&y<80)return "entertainment";
  if(x>430&&y<160)return "stlawrence";
  if(y>180)return "north";
  return "downtown";
}
/* Building archetype district keys are shared with Seattle; Toronto
   districts map onto the same feature weights (bank/condo/brick
   archetypes themselves are Toronto-tagged in the registry). */
function torArchetypeDistrict(x,y){
  var d=torDistrict(x,y);
  if(d==="financial"||d==="north")return "downtown";
  if(d==="entertainment")return "belltown";
  if(d==="stlawrence")return "pioneer";
  return d;
}
function torVisible(x,y,pad){
  var s=toScreen(x,y);
  return s[0]>-pad&&s[0]<W+pad&&s[1]>-pad&&s[1]<H+pad;
}
function torPolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
}
function torLineWorld(pts,color,lw,dash){
  ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap="round";
  ctx.lineJoin="round";
  if(dash)ctx.setLineDash(dash);
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.stroke();ctx.setLineDash([]);
}
/* Rotated plan rect in world metres: centre, size along grid axes. */
function torRectWorld(cx,cy,w,h,fill,stroke,lw){
  var ex=TOR_EAST,nx=TOR_NORTH,pts=[];
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(c){
    pts.push([cx+ex.x*w/2*c[0]+nx.x*h/2*c[1],
      cy+ex.y*w/2*c[0]+nx.y*h/2*c[1]]);
  });
  torPolyWorld(pts,fill,stroke,lw);
  return pts;
}

/* ---- whole-city backdrop plate (bake once, LOD fade like Seattle) */
var torBackdrop=null,torBakeJob=null;
var torBakeStats={slices:0,maxSliceMs:0,done:false,mb:0};
function* buildTorontoBackdropGen(){
  var minX=-950,maxX=950,minY=-1800,maxY=1000,k=0.42;
  var c=document.createElement("canvas");
  c.width=Math.ceil((maxX-minX)*k);
  c.height=Math.ceil((maxY-minY)*k);
  var g=c.getContext("2d");
  function X(x){return (x-minX)*k;}
  function Y(y){return (maxY-y)*k;}
  function path(pts){g.beginPath();pts.forEach(function(p,i){
    if(i===0)g.moveTo(X(p[0]),Y(p[1]));
    else g.lineTo(X(p[0]),Y(p[1]));});}
  function hash(x,y){return detailHash(x*1.31,y*0.97);}
  /* land + lake */
  g.fillStyle="#333a42";g.fillRect(0,0,c.width,c.height);
  var shore=[];
  for(var sx=minX;sx<=maxX;sx+=50)shore.push([sx,torShoreY(sx)]);
  path(shore.concat([[maxX,minY],[minX,minY]]));
  var wg=g.createLinearGradient(0,Y(-700),0,c.height);
  wg.addColorStop(0,"#123a55");wg.addColorStop(1,"#0a2438");
  g.fillStyle=wg;g.fill();
  yield "land+lake";
  /* district fabric: grid-aligned blocks, tone by district */
  var roofs={financial:["#4c565f","#5d666f","#3e474f","#6b6f72"],
    entertainment:["#6e5a4c","#7d6a58","#5c5148","#8a7a66"],
    stlawrence:["#7a5546","#8a6552","#6b4a3e"],
    waterfront:["#5f6d78","#6d7c86","#54626e"],
    north:["#666c66","#757a72","#5c625e"],
    downtown:["#5d646c","#6e747c","#7d7a72","#66584a"]};
  g.save();
  g.translate(X(0),Y(-380));g.rotate(-TOR_GRID_ANG);
  for(var bx=-1150;bx<1150;bx+=46){
    for(var by=-1500;by<1500;by+=46){
      /* block centre back to world for district/shore tests */
      /* bake +y is south: world dy flips the rotated by term */
      var wx=bx*Math.cos(TOR_GRID_ANG)+by*Math.sin(TOR_GRID_ANG);
      var wy=-380+bx*Math.sin(TOR_GRID_ANG)-
        by*Math.cos(TOR_GRID_ANG);
      if(wy<torShoreY(wx)+18)continue;
      var hh=hash(bx,by);
      if(hh<0.07)continue; /* parks / lots */
      var pal=roofs[torDistrict(wx,wy)]||roofs.downtown;
      g.fillStyle=pal[Math.floor(hh*pal.length)%pal.length];
      var bw=(30+hh*13)*k,bh=(27+hash(by,bx)*14)*k;
      g.fillRect(bx*k-bw/2,by*k-bh/2,bw,bh);
      g.fillStyle="rgba(255,214,150,"+(0.05+hh*0.1)+")";
      g.fillRect(bx*k-bw/4,by*k-bh/4,bw/5,bh/5);
    }
    if((bx/46)%8===0)yield "fabric";
  }
  g.restore();
  /* parks: Nathan Phillips, Osgoode, Clarence Sq, St James */
  [[168,150,120,70],[-40,120,90,120],[-330,-40,80,60],
   [620,60,90,70],[-520,180,110,80]].forEach(function(p){
    g.save();g.translate(X(p[0]),Y(p[1]));g.rotate(-TOR_GRID_ANG);
    g.fillStyle="#2c5234";
    g.fillRect(-p[2]/2*k,-p[3]/2*k,p[2]*k,p[3]*k);g.restore();
  });
  yield "parks";
  /* road hierarchy: Gardiner/Lake Shore/Queens Quay bands first */
  function band(off,color,lwM){
    var pts=[];
    for(var x=minX;x<=maxX;x+=60)
      pts.push([x,torFrontY(x)+off]);
    path(pts);g.strokeStyle=color;g.lineWidth=lwM*k;
    g.lineCap="round";g.stroke();
  }
  band(-62,"#262b31",44);            /* rail corridor trench */
  for(var ri=-1;ri<=1;ri++)band(-62+ri*13,"rgba(190,200,212,.35)",1.6);
  band(-98,"#454c54",30);            /* Gardiner elevated deck */
  band(-98,"rgba(250,204,21,.5)",1.6);
  band(-132,"#31363d",22);           /* Lake Shore Blvd */
  var quay=[];
  for(var qx=minX;qx<=maxX;qx+=60)
    quay.push([qx,torShoreY(qx)+34]);
  path(quay);g.strokeStyle="#31363d";g.lineWidth=20*k;g.stroke();
  yield "south bands";
  /* graph roads extended by street name hierarchy */
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b];
      var major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#3d434b":"#363c44";
      g.lineWidth=(major?24:17)*k;g.lineCap="round";g.stroke();
    });
    /* Dundas diagonal + Yonge/Queen/King spines read at city zoom */
    EDGES.forEach(function(e){
      if(!/Dundas|Yonge|Queen|King|University|Spadina/.test(e.name||""))
        return;
      var a=NODES[e.a],b=NODES[e.b];
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle="rgba(210,220,232,.28)";
      g.lineWidth=2.2*k;g.stroke();
    });
  }
  yield "roads";
  /* islands: elongated green chain + airport west, ferry dashes */
  [[-620,-330],[-330,-355],[0,-370],[330,-360],[620,-330]]
  .forEach(function(off,i){
    var cx=off[0],cy=torShoreY(off[0])+off[1];
    g.save();g.translate(X(cx),Y(cy));g.rotate(-TOR_GRID_ANG);
    g.fillStyle=i===0?"#4a5148":"#2e5a38";
    g.beginPath();
    g.ellipse(0,0,(i===0?125:155)*k,30*k,0,0,7);g.fill();
    g.strokeStyle="rgba(230,215,170,.55)";g.lineWidth=3*k;
    g.stroke();g.restore();
    path([[cx,torShoreY(cx)+20],[cx,cy+40]]);
    g.strokeStyle="rgba(180,215,240,.3)";g.lineWidth=1.6*k;
    g.setLineDash([7*k,7*k]);g.stroke();g.setLineDash([]);
  });
  yield "islands";
  /* landmark plan depictions (in scene, never markers) */
  function disc(x,y,r,fill,stroke){
    g.beginPath();g.arc(X(x),Y(y),r*k,0,7);
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=2*k;g.stroke();}
  }
  disc(TOR.rogers.x,TOR.rogers.y,TOR.rogers.r,"#cfd6dc","#8d979f");
  disc(TOR.rogers.x,TOR.rogers.y,TOR.rogers.r*0.62,null,
    "rgba(90,100,110,.6)");
  disc(TOR.cn.x,TOR.cn.y,17,"#e8e2d4","#f0b0a8");
  disc(TOR.cn.x,TOR.cn.y,7,"#fff3d0",null);
  g.save();g.translate(X(TOR.union.x),Y(TOR.union.y));
  g.rotate(-TOR_GRID_ANG);g.fillStyle="#7d7466";
  g.fillRect(-95*k,-34*k,190*k,68*k);
  g.strokeStyle="rgba(240,230,210,.5)";g.lineWidth=2*k;
  for(var ui=-3;ui<=3;ui++){
    g.beginPath();g.moveTo(ui*26*k,-34*k);
    g.lineTo(ui*26*k,34*k);g.stroke();}
  g.restore();
  g.save();g.translate(X(TOR.cityHall.x),Y(TOR.cityHall.y));
  g.rotate(-TOR_GRID_ANG);
  g.strokeStyle="#b9c4cc";g.lineWidth=13*k;g.lineCap="round";
  g.beginPath();g.arc(-26*k,0,44*k,2.4,5.6);g.stroke();
  g.beginPath();g.arc(26*k,0,44*k,-2.4,0.6);g.stroke();
  g.fillStyle="#33513a";g.fillRect(-52*k,38*k,104*k,44*k);
  g.restore();
  yield "landmarks";
  torBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  torBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return torBackdrop;
}
function scheduleTorontoBackdrop(){
  if(torBackdrop||torBakeJob)return torBackdrop;
  var job={gen:buildTorontoBackdropGen(),cancelled:false};
  torBakeJob=job;
  torBakeStats={slices:0,maxSliceMs:0,done:false,mb:0};
  function slice(){
    if(job.cancelled||torBakeJob!==job)return;
    var t0=performance.now();
    try{
      var r;
      do{r=job.gen.next();}while(!r.done&&
        performance.now()-t0<8);
      torBakeStats.slices++;
      torBakeStats.maxSliceMs=Math.max(torBakeStats.maxSliceMs,
        performance.now()-t0);
      if(r.done){torBakeJob=null;torBakeStats.done=true;return;}
    }catch(e){torBakeJob=null;return;}
    setTimeout(slice,0);
  }
  slice();
  return torBackdrop;
}
function freeTorontoBackdrop(){
  if(torBakeJob){torBakeJob.cancelled=true;torBakeJob=null;}
  if(torBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(torBackdrop.canvas);
    torBackdrop=null;torBakeStats.done=false;
  }
}
function drawTorontoBackdrop(){
  if(!isTorontoTheme()){freeTorontoBackdrop();return false;}
  var bd=torBackdrop||scheduleTorontoBackdrop();
  if(!bd)return false;
  var sc=viewScale(),k=bd.k;
  var cs=Math.cos(camPhi),sn=Math.sin(camPhi);
  var ox=bd.minX-cam.x-camOffX-camBiasX;
  var oy=cam.y+camOffY+camBiasY-bd.maxY;
  ctx.setTransform(DPR*sc/k*cs,DPR*sc/k*sn,-DPR*sc/k*sn,
    DPR*sc/k*cs,DPR*(W/2+sc*(ox*cs-oy*sn)),
    DPR*(anchorY()+sc*(ox*sn+oy*cs)));
  var img=bd.canvas;
  var corners=[[0,0],[W,0],[0,H],[W,H]];
  var sx0=1e18,sy0=1e18,sx1=-1e18,sy1=-1e18;
  corners.forEach(function(cn){
    var px=(cn[0]-W/2)/sc,py=(cn[1]-anchorY())/sc;
    var lx=(px*cs+py*sn)-ox,ly=(-px*sn+py*cs)-oy;
    sx0=Math.min(sx0,lx*k);sx1=Math.max(sx1,lx*k);
    sy0=Math.min(sy0,ly*k);sy1=Math.max(sy1,ly*k);
  });
  sx0=Math.max(0,Math.floor(sx0)-2);
  sy0=Math.max(0,Math.floor(sy0)-2);
  sx1=Math.min(img.width,Math.ceil(sx1)+2);
  sy1=Math.min(img.height,Math.ceil(sy1)+2);
  var alpha=G?topviewLod(sc).backdrop:1;
  if(bd.born){
    var bf=Math.min(1,(performance.now()-bd.born)/700);
    alpha*=bf*bf*(3-2*bf);
  }
  if(sx1>sx0&&sy1>sy0&&alpha>0.01){
    if(alpha<1)ctx.globalAlpha=alpha;
    ctx.drawImage(img,sx0,sy0,sx1-sx0,sy1-sy0,
      sx0,sy0,sx1-sx0,sy1-sy0);
    ctx.globalAlpha=1;
  }
  ctx.setTransform(DPR,0,0,DPR,0,0);
  return true;
}

/* ---- gameplay waterfront: rail lands, Gardiner, quay, harbour ---- */
function drawTorontoWaterfront(sc){
  if(!isTorontoTheme()||sc<0.55)return;
  ctx.save();
  ctx.globalAlpha=topviewLod(sc).shoreDetail;
  var x0=cam.x-900,x1=cam.x+900;
  function strip(offA,offB,fill){
    var pts=[],pts2=[];
    for(var x=x0;x<=x1;x+=60){
      pts.push([x,torFrontY(x)+offA]);
      pts2.unshift([x,torFrontY(x)+offB]);
    }
    torPolyWorld(pts.concat(pts2),fill,null);
  }
  strip(-18,-425,"#3d444d");          /* south lands to the shore */
  /* harbourfront condo slabs + park strips between Gardiner and
     Queens Quay, skipping the CN/Rogers/Union sites */
  for(var hx=x0;hx<x1;hx+=86){
    var hh2=detailHash(hx*1.7,29);
    if(hh2<0.22)continue;
    var hy=torFrontY(hx)-205-hh2*95;
    if(Math.hypot(hx-TOR.cn.x,hy-TOR.cn.y)<130)continue;
    if(Math.hypot(hx-TOR.rogers.x,hy-TOR.rogers.y)<125)continue;
    if(Math.abs(hx-TOR.union.x)<150&&hy>torFrontY(hx)-260)continue;
    torRectWorld(hx,hy,44+hh2*26,30+hh2*18,
      hh2>0.6?"#5f6d78":"#55626e",
      "rgba(200,220,235,.35)",Math.max(1,sc));
    torRectWorld(hx,hy,(44+hh2*26)*0.6,(30+hh2*18)*0.6,null,
      "rgba(200,220,235,.25)",Math.max(1,sc*0.8));
  }
  strip(-40,-86,"#272c32");           /* rail corridor */
  [-52,-64,-76].forEach(function(off){
    var pts=[];
    for(var x=x0;x<=x1;x+=80)pts.push([x,torFrontY(x)+off]);
    torLineWorld(pts,"rgba(195,205,218,.4)",Math.max(1,0.9*sc));
  });
  strip(-86,-112,"#4a515a");          /* Gardiner deck */
  var deck=[];
  for(var dx=x0;dx<=x1;dx+=80)
    deck.push([dx,torFrontY(dx)-99]);
  torLineWorld(deck,"rgba(250,204,21,.45)",Math.max(1,0.8*sc));
  for(var bx=x0;bx<=x1;bx+=72){      /* deck shadow + bents */
    var bs=toScreen(bx,torFrontY(bx)-116);
    if(bs[0]<-80||bs[0]>W+80||bs[1]<-80||bs[1]>H+80)continue;
    ctx.fillStyle="rgba(0,0,0,.32)";
    ctx.beginPath();
    ctx.ellipse(bs[0]+5*sc,bs[1]+7*sc,16*sc,5*sc,camPhi,0,7);
    ctx.fill();
  }
  strip(-112,-140,"#31363d");         /* Lake Shore */
  var bremner=[];
  for(var brx=x0;brx<=x1;brx+=80)
    bremner.push([brx,torFrontY(brx)-238]);
  torLineWorld(bremner,"#343a42",Math.max(2,15*sc));
  torLineWorld(bremner,"rgba(250,204,21,.35)",
    Math.max(1,0.7*sc),[6*sc,7*sc]);
  /* harbour water south of the curved shore */
  var shorePts=[],far=[];
  for(var sx=x0;sx<=x1;sx+=50){
    shorePts.push([sx,torShoreY(sx)]);
    far.unshift([sx,torShoreY(sx)-900]);
  }
  torPolyWorld(shorePts.concat(far),"rgba(13,52,80,.97)",null);
  torLineWorld(shorePts,"rgba(205,235,250,.5)",
    Math.max(1.2,1.8*sc));
  var quay=[];
  for(var qx=x0;qx<=x1;qx+=60)
    quay.push([qx,torShoreY(qx)+30]);
  torLineWorld(quay,"#343a42",Math.max(2,17*sc));
  torLineWorld(quay,"rgba(240,244,250,.22)",Math.max(1,0.7*sc),
    [7*sc,8*sc]);
  /* water speckle + ferry wake hints */
  for(var wi=0;wi<40;wi++){
    var wh=detailHash(wi*37,11);
    var wx=x0+wh*(x1-x0),wy=torShoreY(wx)-30-wh*260;
    var ws=toScreen(wx,wy);
    if(ws[0]<-40||ws[0]>W+40||ws[1]<-40||ws[1]>H+40)continue;
    ctx.strokeStyle=wh>0.75?"rgba(255,205,130,.2)":
      "rgba(150,205,240,.14)";
    ctx.lineWidth=Math.max(1,0.7*sc);ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(ws[0],ws[1]);
    ctx.lineTo(ws[0]+(8+wh*14)*sc,ws[1]+2*sc);ctx.stroke();
  }
  ctx.restore();
}

/* ---- landmark scene (true form, true site, no labels) ---- */
function torLean(h,sc){
  return typeof extrudeShiftForHeight==="function"?
    extrudeShiftForHeight(h,sc):[0,-Math.min(56,h*0.12*sc)];
}
function drawTorontoScene(sc){
  if(!isTorontoTheme())return;
  var u=Math.max(0.35,sc)*(sc<0.9?2.4:(sc<1.6?1.6:1.05));
  /* Rogers Centre dome, west of the tower */
  if(torVisible(TOR.rogers.x,TOR.rogers.y,340)){
    var rs=toScreen(TOR.rogers.x,TOR.rogers.y);
    var rl=torLean(86,sc),rr=TOR.rogers.r*sc*(sc<0.9?1.25:1);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(rs[0]+18*sc,rs[1]+20*sc,rr*1.02,rr*0.72,0.6,0,7);
    ctx.fill();
    var dg=ctx.createRadialGradient(rs[0]+rl[0]-rr*0.35,
      rs[1]+rl[1]-rr*0.35,rr*0.1,rs[0]+rl[0],rs[1]+rl[1],rr);
    dg.addColorStop(0,"#eef2f5");dg.addColorStop(0.65,"#c3ccd3");
    dg.addColorStop(1,"#8d979f");
    ctx.fillStyle=dg;ctx.beginPath();
    ctx.arc(rs[0]+rl[0],rs[1]+rl[1],rr,0,7);ctx.fill();
    ctx.strokeStyle="rgba(90,100,110,.55)";
    ctx.lineWidth=Math.max(1,1.1*sc);
    [0.82,0.58,0.34].forEach(function(f){
      ctx.beginPath();
      ctx.arc(rs[0]+rl[0],rs[1]+rl[1],rr*f,0,7);ctx.stroke();
    });
    for(var seg=0;seg<12;seg++){
      var sa=seg/12*Math.PI*2+camPhi;
      ctx.beginPath();
      ctx.moveTo(rs[0]+rl[0]+Math.cos(sa)*rr*0.34,
        rs[1]+rl[1]+Math.sin(sa)*rr*0.34);
      ctx.lineTo(rs[0]+rl[0]+Math.cos(sa)*rr,
        rs[1]+rl[1]+Math.sin(sa)*rr);
      ctx.stroke();
    }
  }
  /* Union Station: arched trainshed + colonnade headhouse */
  if(torVisible(TOR.union.x,TOR.union.y,380)){
    torRectWorld(TOR.union.x,TOR.union.y,158,54,"#5d564b",
      "rgba(240,230,210,.45)",Math.max(1,sc));
    for(var ui=-4;ui<=4;ui++){
      var ux=TOR.union.x+TOR_EAST.x*ui*18;
      var uy=TOR.union.y+TOR_EAST.y*ui*18;
      torLineWorld([[ux-TOR_NORTH.x*26,uy-TOR_NORTH.y*26],
        [ux+TOR_NORTH.x*26,uy+TOR_NORTH.y*26]],
        "rgba(240,230,210,.35)",Math.max(1,0.9*sc));
    }
    torLineWorld([[TOR.union.x-TOR_EAST.x*76,
      TOR.union.y-TOR_EAST.y*76],
      [TOR.union.x+TOR_EAST.x*76,TOR.union.y+TOR_EAST.y*76]],
      "rgba(255,244,214,.5)",Math.max(1.2,1.6*sc));
    var hx=TOR.union.x+TOR_NORTH.x*40,hy=TOR.union.y+TOR_NORTH.y*40;
    torRectWorld(hx,hy,140,22,"#8a7d68",
      "rgba(250,240,220,.6)",Math.max(1,sc));
    for(var ci=-7;ci<=7;ci++){
      var cs=toScreen(hx+TOR_EAST.x*ci*11+TOR_NORTH.x*13,
        hy+TOR_EAST.y*ci*11+TOR_NORTH.y*13);
      ctx.fillStyle="rgba(255,244,214,.9)";
      ctx.beginPath();
      ctx.arc(cs[0],cs[1],Math.max(1.2,1.5*sc),0,7);ctx.fill();
    }
    /* generic green/white train in the corridor, no logo */
    torRectWorld(TOR.union.x-30,TOR.union.y-58,150,13,"#e8ecec",
      null);
    torRectWorld(TOR.union.x-30,TOR.union.y-58,150,5,"#1e7a46",
      null);
  }
  /* Royal York chateau roof, copper-green */
  if(sc<2.2&&torVisible(TOR.royalYork.x,TOR.royalYork.y,260)){
    torRectWorld(TOR.royalYork.x,TOR.royalYork.y,92,52,"#7c6a52",
      "rgba(240,225,200,.4)",Math.max(1,sc));
    torRectWorld(TOR.royalYork.x,TOR.royalYork.y,78,38,"#3f7a68",
      "rgba(190,240,220,.45)",Math.max(1,sc));
    torRectWorld(TOR.royalYork.x,TOR.royalYork.y,40,20,"#35685a",
      null);
  }
  /* King/Bay bank crowns: white slab, red stepped, black/bronze,
     limestone. No logos. */
  var banks=[
    [TOR.bank.fcp,54,40,"#e6e9ea","rgba(120,130,140,.6)"],
    [TOR.bank.scotia,50,42,"#8a4a42","rgba(255,205,190,.45)"],
    [TOR.bank.td,58,44,"#24282c","rgba(190,150,100,.65)"],
    [TOR.bank.commerce,48,40,"#a99a80","rgba(250,240,220,.5)"]];
  banks.forEach(function(bk){
    if(sc>=1.7||!torVisible(bk[0].x,bk[0].y,240))return;
    torRectWorld(bk[0].x,bk[0].y,bk[1],bk[2],bk[3],bk[4],
      Math.max(1,1.2*sc));
    torRectWorld(bk[0].x,bk[0].y,bk[1]*0.62,bk[2]*0.62,null,bk[4],
      Math.max(1,sc));
  });
  if(sc<1.7&&torVisible(TOR.bank.scotia.x,TOR.bank.scotia.y,240))
    torRectWorld(TOR.bank.scotia.x,TOR.bank.scotia.y,26,22,
      "#9a554b",null); /* stepped crown */
  /* City Hall twin curved towers + square (backdrop north) */
  if(sc<1.7&&torVisible(TOR.cityHall.x,TOR.cityHall.y,340)){
    var chs=toScreen(TOR.cityHall.x,TOR.cityHall.y);
    ctx.save();ctx.translate(chs[0],chs[1]);ctx.rotate(camPhi);
    ctx.strokeStyle="#c7d1d8";ctx.lineCap="round";
    ctx.lineWidth=Math.max(3,11*sc);
    ctx.beginPath();ctx.arc(-24*sc,0,42*sc,2.4,5.6);ctx.stroke();
    ctx.beginPath();ctx.arc(24*sc,0,42*sc,-2.4,0.6);ctx.stroke();
    ctx.fillStyle="#33513a";
    ctx.fillRect(-50*sc,34*sc,100*sc,40*sc);
    ctx.fillStyle="rgba(140,200,235,.5)";
    ctx.fillRect(-38*sc,44*sc,76*sc,10*sc);
    ctx.restore();
  }
  /* Flatiron wedge, east edge */
  if(sc<1.7&&torVisible(TOR.flatiron.x,TOR.flatiron.y,240)){
    var fx=TOR.flatiron.x,fy=TOR.flatiron.y;
    torPolyWorld([[fx-42,fy-14],[fx+46,fy+12],[fx-30,fy+34]],
      "#8a5f4c","rgba(255,225,200,.5)",Math.max(1,sc));
  }
  /* harbourfront slabs flanking the tower/dome (generic) */
  [[-330,-700,52,34],[30,-730,58,36],[120,-690,46,32],
   [-390,-620,44,30]].forEach(function(hb){
    if(!torVisible(hb[0],hb[1],260))return;
    torRectWorld(hb[0],hb[1],hb[2],hb[3],"#55626e",
      "rgba(200,220,235,.4)",Math.max(1,sc));
    torRectWorld(hb[0],hb[1],hb[2]*0.6,hb[3]*0.6,null,
      "rgba(200,220,235,.3)",Math.max(1,sc*0.8));
  });
  /* CN Tower: hexagonal concrete shaft, main pod, SkyPod, antenna.
     Not the Space Needle tripod. Height 553m drives the lean. */
  if(!torVisible(TOR.cn.x,TOR.cn.y,420))return;
  var s=toScreen(TOR.cn.x,TOR.cn.y);
  var podLean=torLean(346,sc),skyLean=torLean(447,sc);
  ctx.fillStyle="rgba(0,0,0,.3)";
  ctx.beginPath();
  ctx.ellipse(s[0]+26*u,s[1]+30*u,34*u,13*u,0.72,0,7);ctx.fill();
  ctx.fillStyle="rgba(24,32,42,.4)";
  ctx.beginPath();ctx.arc(s[0],s[1],19*u,0,7);ctx.fill();
  /* shaft fins from ground feet to the pod */
  ctx.lineCap="round";
  for(var fi=0;fi<3;fi++){
    var fa=fi/3*Math.PI*2+0.5+camPhi;
    ctx.strokeStyle="rgba(196,188,172,.95)";
    ctx.lineWidth=Math.max(1.4,2.6*u);
    ctx.beginPath();
    ctx.moveTo(s[0]+Math.cos(fa)*6*u,s[1]+Math.sin(fa)*6*u);
    ctx.lineTo(s[0]+podLean[0],s[1]+podLean[1]);
    ctx.stroke();
  }
  /* hexagonal shaft plan at ground */
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi);
  ctx.fillStyle="#d8d0be";ctx.strokeStyle="#8d8574";
  ctx.lineWidth=Math.max(1,u);
  ctx.beginPath();
  for(var hi=0;hi<6;hi++){
    var ha=hi/6*Math.PI*2+Math.PI/6;
    var hx2=Math.cos(ha)*7*u,hy2=Math.sin(ha)*7*u;
    if(hi===0)ctx.moveTo(hx2,hy2);else ctx.lineTo(hx2,hy2);
  }
  ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  /* main pod: wide disc, window band, coloured wash ring */
  var px=s[0]+podLean[0],py=s[1]+podLean[1];
  ctx.fillStyle="rgba(52,58,64,.97)";
  ctx.beginPath();ctx.arc(px,py,13.5*u,0,7);ctx.fill();
  ctx.strokeStyle="rgba(255,120,110,.85)";
  ctx.lineWidth=Math.max(1.4,1.8*u);
  ctx.beginPath();ctx.arc(px,py,13.5*u,0,7);ctx.stroke();
  ctx.strokeStyle="rgba(255,226,170,.95)";
  ctx.lineWidth=Math.max(1.6,2.4*u);
  ctx.beginPath();ctx.arc(px,py,11.2*u,0,7);ctx.stroke();
  ctx.fillStyle="#e8e2d4";
  ctx.beginPath();ctx.arc(px,py,8.2*u,0,7);ctx.fill();
  ctx.strokeStyle="rgba(90,96,104,.7)";
  ctx.lineWidth=Math.max(1,0.8*u);
  for(var sp=0;sp<12;sp++){
    var spa=sp/12*Math.PI*2;
    ctx.beginPath();
    ctx.moveTo(px+Math.cos(spa)*8.2*u,py+Math.sin(spa)*8.2*u);
    ctx.lineTo(px+Math.cos(spa)*13.5*u,py+Math.sin(spa)*13.5*u);
    ctx.stroke();
  }
  /* SkyPod + antenna above the main pod */
  var kx=s[0]+skyLean[0],ky=s[1]+skyLean[1];
  ctx.strokeStyle="rgba(216,208,190,.95)";
  ctx.lineWidth=Math.max(1.4,2.2*u);
  ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(kx,ky);ctx.stroke();
  ctx.fillStyle="#e8e2d4";
  ctx.beginPath();ctx.arc(kx,ky,4.6*u,0,7);ctx.fill();
  ctx.strokeStyle="rgba(255,120,110,.8)";
  ctx.beginPath();ctx.arc(kx,ky,4.6*u,0,7);ctx.stroke();
  var antLean=torLean(553,sc);
  ctx.strokeStyle="rgba(240,236,226,.95)";
  ctx.lineWidth=Math.max(1.2,1.4*u);
  ctx.beginPath();ctx.moveTo(kx,ky);
  ctx.lineTo(s[0]+antLean[0],s[1]+antLean[1]);ctx.stroke();
  ctx.fillStyle="#fff3d0";
  ctx.beginPath();
  ctx.arc(s[0]+antLean[0],s[1]+antLean[1],
    Math.max(1.6,1.5*u),0,7);ctx.fill();
}

/* ---- streetcar tracks, poles, stops, King transit priority ---- */
function torIsStreetcarEdge(e){
  return TOR.streetcarStreets.indexOf(e.name)>=0;
}
function drawTorontoTracks(sc,viewR){
  if(!isTorontoTheme()||typeof EDGES==="undefined")return;
  EDGES.forEach(function(e){
    if(!torIsStreetcarEdge(e))return;
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>
      viewR+e.len/2)return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    var ux=dx/L,uy=dy/L,px=-uy,py=ux;
    var inset=Math.min(16,L*0.18);
    var ax=a.x+ux*inset,ay=a.y+uy*inset;
    var bx=b.x-ux*inset,by=b.y-uy*inset;
    /* concrete track slab, distinct from asphalt */
    torLineWorld([[ax,ay],[bx,by]],"rgba(150,152,150,.34)",
      Math.max(2,9.5*sc));
    /* twin tracks: four rails */
    [-3.1,-1.55,1.55,3.1].forEach(function(off){
      torLineWorld([[ax+px*off,ay+py*off],
        [bx+px*off,by+py*off]],
        "rgba(225,235,245,.75)",Math.max(1,0.55*sc));
    });
    /* centre poles + contact wire */
    torLineWorld([[ax,ay],[bx,by]],"rgba(200,215,230,.28)",
      Math.max(1,0.5*sc));
    for(var d=26;d<L-20;d+=54){
      var ps=toScreen(a.x+ux*d,a.y+uy*d);
      ctx.fillStyle="rgba(30,36,44,.95)";
      ctx.beginPath();
      ctx.arc(ps[0],ps[1],Math.max(1.4,1.3*sc),0,7);ctx.fill();
      ctx.fillStyle="rgba(255,232,185,.9)";
      ctx.beginPath();
      ctx.arc(ps[0],ps[1],Math.max(1,0.7*sc),0,7);ctx.fill();
    }
    /* King transit priority: tinted centre lane + diamonds */
    if(e.name==="King Street West"){
      torLineWorld([[ax,ay],[bx,by]],"rgba(198,47,47,.16)",
        Math.max(2,11*sc));
      for(var kd=34;kd<L-26;kd+=58){
        var kx2=a.x+ux*kd,ky2=a.y+uy*kd;
        torPolyWorld([[kx2+ux*4,ky2+uy*4],
          [kx2+px*2.2,ky2+py*2.2],[kx2-ux*4,ky2-uy*4],
          [kx2-px*2.2,ky2-py*2.2]],
          "rgba(245,248,250,.55)",null);
      }
    }
  });
}
/* Flexity-style car: red, five sections, pantograph. Render only,
   deterministic along King/Queen, fades near the player so it can
   never hide a cone or decide a chase. No agency logo. */
function torRoutePoints(street){
  var pts=[];
  EDGES.forEach(function(e){
    if(e.name!==street)return;
    pts.push(NODES[e.a]);pts.push(NODES[e.b]);
  });
  pts.sort(function(p,q){return p.x-q.x;});
  var out=[];
  pts.forEach(function(p){
    if(!out.length||Math.hypot(p.x-out[out.length-1].x,
      p.y-out[out.length-1].y)>4)out.push(p);
  });
  return out;
}
function torPointAlong(pts,dist){
  var total=0,i,len;
  for(i=1;i<pts.length;i++)
    total+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
  var d=((dist%total)+total)%total;
  for(i=1;i<pts.length;i++){
    len=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
    if(d<=len){
      var f=len?d/len:0;
      return {x:pts[i-1].x+(pts[i].x-pts[i-1].x)*f,
        y:pts[i-1].y+(pts[i].y-pts[i-1].y)*f,
        ang:Math.atan2(pts[i].y-pts[i-1].y,pts[i].x-pts[i-1].x),
        total:total};
    }
    d-=len;
  }
  return {x:pts[0].x,y:pts[0].y,ang:0,total:total};
}
function drawTorontoStreetcars(sc,nowMs){
  if(!isTorontoTheme()||sc<0.5||typeof EDGES==="undefined")return;
  var t=(nowMs||performance.now())/1000;
  [["King Street West",0,1],["King Street West",430,-1],
   ["Queen Street West",180,1],["Spadina Avenue",90,1]]
  .forEach(function(cfg){
    var pts=torRoutePoints(cfg[0]);
    if(pts.length<2)return;
    var pos=torPointAlong(pts,cfg[1]+t*9*cfg[2]);
    var ang=cfg[2]>0?pos.ang:pos.ang+Math.PI;
    var lane=3.1;
    var x=pos.x-Math.sin(ang)*lane,y=pos.y+Math.cos(ang)*lane;
    if(!torVisible(x,y,220))return;
    var alpha=0.96;
    if(G&&G.player){
      var pd=Math.hypot(x-G.player.x,y-G.player.y);
      if(pd<46)alpha=0.22+0.74*Math.max(0,(pd-24)/22);
    }
    var s=toScreen(x,y);
    ctx.save();ctx.globalAlpha=alpha;
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi+ang);
    ctx.scale(sc,sc);
    ctx.fillStyle="rgba(0,0,0,.38)";
    ctx.beginPath();ctx.ellipse(3,4,23,5.4,0,0,7);ctx.fill();
    /* five articulated sections, red with white roof band */
    for(var sec=0;sec<5;sec++){
      var sx=-21+sec*8.6;
      ctx.fillStyle=sec%2?"#b91c1c":"#c62828";
      roundRect(sx,-3.6,8,7.2,1.6);ctx.fill();
      ctx.fillStyle="rgba(24,38,52,.92)";
      ctx.fillRect(sx+0.8,-2.8,6.4,1.7);
      ctx.fillRect(sx+0.8,1.1,6.4,1.7);
      ctx.fillStyle="#f3f4f6";
      ctx.fillRect(sx+0.6,-0.45,6.8,0.9);
    }
    ctx.fillStyle="#7f1d1d";
    roundRect(20.4,-3.2,2.4,6.4,1.2);ctx.fill();
    ctx.fillStyle="#fff7cc";
    ctx.beginPath();ctx.arc(22.4,-1.9,0.75,0,7);
    ctx.arc(22.4,1.9,0.75,0,7);ctx.fill();
    /* pantograph diamond to the wire */
    ctx.strokeStyle="rgba(30,36,44,.9)";ctx.lineWidth=0.55;
    ctx.beginPath();
    ctx.moveTo(-3,-2.4);ctx.lineTo(0,0);ctx.lineTo(3,-2.4);
    ctx.moveTo(-3,2.4);ctx.lineTo(0,0);ctx.lineTo(3,2.4);
    ctx.stroke();
    ctx.restore();
  });
}

/* ---- Ontario signs (OTM): MAXIMUM 40, King mandatory turn,
   generic transit flags, PATH/subway totems. Blades/signals/
   one-way/stop come from the shared furniture system. ---- */
function torSignAt(x,y,ang,paint,u){
  var s=toScreen(x,y);
  if(s[0]<-90||s[0]>W+90||s[1]<-90||s[1]>H+90)return;
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(ang);
  paint(u);ctx.restore();
}
function paintMaximum40(u){
  signPost(u,19*u);
  ctx.fillStyle="#f6f7f8";roundRect(-11*u,-15*u,22*u,30*u,2*u);
  ctx.fill();
  ctx.strokeStyle="#151a21";ctx.lineWidth=1.6*u;
  roundRect(-11*u,-15*u,22*u,30*u,2*u);ctx.stroke();
  ctx.fillStyle="#151a21";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+(5.4*u)+"px system-ui";
  ctx.fillText("MAXIMUM",0,-9.5*u);
  ctx.font="900 "+(13*u)+"px system-ui";
  ctx.fillText("40",0,1.5*u);
  ctx.font="800 "+(5*u)+"px system-ui";
  ctx.fillText("km/h",0,10.5*u);
}
function paintTransitFlag(u){
  signPost(u,19*u);
  ctx.fillStyle="#c62828";roundRect(-9*u,-13*u,18*u,24*u,3*u);
  ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.4*u;
  roundRect(-9*u,-13*u,18*u,24*u,3*u);ctx.stroke();
  /* original streetcar-front glyph, no agency logo */
  ctx.fillStyle="#f6f7f8";roundRect(-5.5*u,-8*u,11*u,11*u,2*u);
  ctx.fill();
  ctx.fillStyle="#c62828";ctx.fillRect(-4.2*u,-6.6*u,8.4*u,3.4*u);
  ctx.beginPath();ctx.arc(-3.2*u,0.4*u,1.4*u,0,7);
  ctx.arc(3.2*u,0.4*u,1.4*u,0,7);ctx.fill();
  ctx.fillStyle="#fff";ctx.font="900 "+(5.6*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("STOP",0,7.6*u);
}
function paintTotem(u,label,color){
  signPost(u,20*u);
  ctx.fillStyle=color;roundRect(-8*u,-14*u,16*u,26*u,3*u);
  ctx.fill();
  ctx.strokeStyle="rgba(246,247,248,.9)";ctx.lineWidth=1.3*u;
  roundRect(-8*u,-14*u,16*u,26*u,3*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(label.length>4?5.2:7.5)*u+"px system-ui";
  ctx.fillText(label,0,-2*u);
  ctx.font="800 "+(4.6*u)+"px system-ui";
  ctx.fillText("▼",0,6.5*u);
}
function drawTorontoSigns(sc,viewR){
  if(!isTorontoTheme()||typeof EDGES==="undefined")return;
  var u=Math.max(0.72,Math.min(1.25,sc/2.813));
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>
      viewR+e.len/2)return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    var ux=dx/L,uy=dy/L,px=-uy,py=ux;
    var half=roadDims(e.roadClass).casing/2;
    /* MAXIMUM 40 on the posted downtown arterials */
    if(/Yonge|Bay Street|University|King Street|Queen Street/
      .test(e.name||"")&&e.i%3===0&&L>70){
      torSignAt(a.x+ux*L*0.32+px*(half-1),
        a.y+uy*L*0.32+py*(half-1),0,paintMaximum40,u);
    }
    /* transit stop flags on streetcar streets */
    if(torIsStreetcarEdge(e)&&e.i%2===0&&L>64){
      torSignAt(a.x+ux*L*0.58-px*(half-1),
        a.y+uy*L*0.58-py*(half-1),0,paintTransitFlag,u);
    }
    /* King mandatory right turn at each junction approach */
    if(e.name==="King Street West"){
      [0,1].forEach(function(end){
        var n=end?b:a,dir=end?-1:1;
        torSignAt(n.x+ux*dir*24+px*(half-1)*dir,
          n.y+uy*dir*24+py*(half-1)*dir,0,
          function(uu){paintTurnOnly(uu,{turn:"right"});},u);
      });
    }
  });
  TOR.pathEntrances.forEach(function(p){
    torSignAt(p[0]+16,p[1]+12,0,function(uu){
      paintTotem(uu,"PATH","#14509e");},u);
  });
  TOR.subwayEntrances.forEach(function(p){
    torSignAt(p[0]-16,p[1]-12,0,function(uu){
      paintTotem(uu,"SUBWAY","#7a1f1f");},u);
  });
}

/* ---- validator / evidence info ---- */
function validateTorontoAssets(){
  var errors=[];
  if(!currentMap||currentMap.id!=="toronto-downtown")
    return {ok:false,errors:["not Toronto"]};
  if(!currentMap.introZoom)errors.push("introZoom off");
  if(TOR.cn.h!==553)errors.push("CN height not 553");
  var cnSouth=torFrontY(TOR.cn.x)-TOR.cn.y;
  if(cnSouth<120)errors.push("CN not south of Front: "+cnSouth);
  if(TOR.rogers.x>=TOR.cn.x)errors.push("Rogers not west of CN");
  var trackEdges=EDGES.filter(torIsStreetcarEdge).length;
  if(trackEdges<18)errors.push("streetcar edges "+trackEdges);
  var king=torRoutePoints("King Street West");
  if(king.length<6)errors.push("King route points "+king.length);
  var mb=Math.ceil(1900*0.42)*Math.ceil(2800*0.42)*4/1048576;
  if(mb>64)errors.push("backdrop over budget "+mb);
  return {ok:errors.length===0,errors:errors,
    trackEdges:trackEdges,kingPoints:king.length,
    cnSouthOfFrontM:Math.round(cnSouth),
    backdropMB:Math.round(mb*10)/10,
    frame:TOR.frame,district:torDistrict(369,-139)};
}
function torStreetcarPositions(nowMs){
  var t=(nowMs||performance.now())/1000,out=[];
  [["King Street West",0,1],["Queen Street West",180,1]]
  .forEach(function(cfg){
    var pts=torRoutePoints(cfg[0]);
    if(pts.length<2)return;
    var pos=torPointAlong(pts,cfg[1]+t*9*cfg[2]);
    out.push({street:cfg[0],x:Math.round(pos.x),
      y:Math.round(pos.y)});
  });
  return out;
}
function torontoInfo(){
  return {backdropReady:!!torBackdrop,
    streetcars:torStreetcarPositions(),
    bake:{slices:torBakeStats.slices,
      maxSliceMs:Math.round(torBakeStats.maxSliceMs*10)/10,
      done:torBakeStats.done,mb:torBakeStats.mb},
    validate:validateTorontoAssets()};
}
