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
  frame:{x:0,y:-540,w:1100,h:2300}, /* R3: islands+caption in frame */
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
var torBakeStats=newBakeStats();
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
  /* District fabric: grid-aligned but never a checkerboard. Each
     46m cell is jittered, inset by a hashed margin and subdivided
     into 1-4 roofs of hashed size/tone (waterfront splits finer),
     tones damped toward the land base, occasional park/lot cells
     filled rather than left as holes. Template rule for the next
     city: variance in size, offset and subdivision, not just tone. */
  var roofs={financial:["#505a63","#59636c","#454f58","#62686c"],
    entertainment:["#6a594c","#756353","#5d5148","#7f6f5e"],
    stlawrence:["#755446","#80604e","#6a4c3f"],
    waterfront:["#5d6b76","#677580","#55636e","#707c84"],
    north:["#646a64","#6f746c","#5c625e"],
    downtown:["#5b626a","#686e76","#74716a","#63564a"]};
  function roofCell(cx,cy,w,h,hh,pal){
    g.globalAlpha=0.86;
    g.fillStyle=fabricRoofPaint(pal,cx,cy,hh);
    g.fillRect((cx-w/2)*k,(cy-h/2)*k,w*k,h*k);
    g.globalAlpha=1;
    if(hh>0.45){ /* rooftop plant / penthouse, hashed corner */
      g.fillStyle="rgba(20,26,34,.28)";
      g.fillRect((cx-w/2+w*(0.12+hh*0.5))*k,
        (cy-h/2+h*0.16)*k,w*0.24*k,h*0.3*k);
    }
    g.fillStyle="rgba(255,214,150,"+(0.015+0.03*fabricValue(cx,cy))+")";
    g.fillRect((cx-w*0.22)*k,(cy-h*0.22)*k,w*0.2*k,h*0.18*k);
    /* parapet + seam + courtyard tree: roofs read as buildings,
       not grey checker slabs, at district/intro-mid zoom */
    g.strokeStyle="rgba(16,20,26,.4)";
    g.lineWidth=Math.max(1,1.7*k);
    g.strokeRect((cx-w/2+1.7)*k,(cy-h/2+1.7)*k,
      (w-3.4)*k,(h-3.4)*k);
    g.strokeStyle="rgba(235,242,250,.16)";
    g.lineWidth=Math.max(1,1.1*k);
    g.beginPath();g.moveTo((cx-w/2)*k,cy*k);
    g.lineTo((cx+w/2)*k,cy*k);g.stroke();
    if(hh>0.8&&fabricInCanopy(cx,cy)){ /* canopy mass, cluster core (r2) */
      fabricCanopyMass(g,(cx+w*0.26)*k,(cy+h*0.16)*k,
        Math.min(w,h)*0.3*k,hh);
    }
  }
  g.save();
  g.translate(X(0),Y(-380));g.rotate(-TOR_GRID_ANG);
  for(var bx=-1150;bx<1150;bx+=46){
    yield "fabric"; /* perf r1: every column, was every 8 */
    for(var by=-1500,byi=0;by<1500;by+=46,byi++){
      if(byi%16===15)yield "fabric";
      /* block centre back to world for district/shore tests */
      /* bake +y is south: world dy flips the rotated by term */
      var wx=bx*Math.cos(TOR_GRID_ANG)+by*Math.sin(TOR_GRID_ANG);
      var wy=-380+bx*Math.sin(TOR_GRID_ANG)-
        by*Math.cos(TOR_GRID_ANG);
      if(wy<torShoreY(wx)+18)continue;
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var jx=(hh-0.5)*9,jy=(h2-0.5)*9;
      var cx=bx+jx,cy=by+jy;
      if(hh<0.06){ /* park / lot: filled, not a checker hole */
        g.fillStyle=hh<0.03?"#33483a":"#454c54";
        g.fillRect((cx-19)*k,(cy-17)*k,38*k,34*k);
        continue;
      }
      var dist=torDistrict(wx,wy);
      var pal=roofs[dist]||roofs.downtown;
      var inset=2+h2*4;
      var cw=46-inset*2,ch=46-(2+hh*4)*2;
      if(dist==="waterfront"&&hh>0.18){
        /* harbourfront slabs run long along the shore, not squares */
        roofCell(cx,cy,66+h2*22,30+hh*12,hh,pal);
        continue;
      }
      var split=hh;
      if(split<0.52){ /* r2: merged parcels, 4-way split rare */
        roofCell(cx,cy,cw,ch,hh,pal);
      }else if(split<0.92){ /* two slabs, hashed seam */
        var seam=0.34+h2*0.32;
        roofCell(cx-cw/2+cw*seam/2,cy,cw*seam-2,ch,
          hash(bx+9,by),pal);
        roofCell(cx+cw/2-cw*(1-seam)/2,cy,cw*(1-seam)-2,
          ch*(0.78+h2*0.22),hash(bx,by+9),pal);
      }else{ /* four small roofs, hashed insets */
        [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q,qi){
          var qh=hash(bx+qi*13,by-qi*7);
          roofCell(cx+q[0]*cw/4,cy+q[1]*ch/4,
            cw/2-2-qh*5,ch/2-2-hash(by+qi,bx)*5,qh,pal);
        });
      }
    }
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
    /* avenue tree rows along graph majors (bake once): coherent
     green rhythm at district/intro-mid zoom, staggered sides */
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      if(e.roadClass!=="major")return;
      var a=NODES[e.a],b=NODES[e.b];
      var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
      var ux=dx/L,uy=dy/L;
      for(var d=26;d<L-18;d+=44){
        var side=((e.i+Math.floor(d/44))%2)?1:-1;
        var tx=a.x+ux*d-uy*side*16.5,ty=a.y+uy*d+ux*side*16.5;
        if(ty<torShoreY(tx)+20)continue;
        var th=hash(tx,ty);
        g.fillStyle=th>0.5?"rgba(52,110,62,.92)":"rgba(38,88,50,.92)";
        g.beginPath();g.arc(X(tx),Y(ty),(5.5+th*3.2)*k,0,7);
        g.fill();
        g.fillStyle="rgba(255,240,200,.2)";
        g.beginPath();g.arc(X(tx-2),Y(ty+2),(2.4+th*1.6)*k,0,7);
        g.fill();
      }
    });
  }
  yield "avenue trees";
  yield "roads";
  /* islands: elongated green chain + airport west, ferry dashes */
  [[-620,-330],[-330,-355],[0,-370],[330,-360],[620,-330]]
  .forEach(function(off,i){
    var cx=off[0],cy=torShoreY(off[0])+off[1];
    g.save();g.translate(X(cx),Y(cy));g.rotate(-TOR_GRID_ANG);
    g.fillStyle=i===0?"#4a5148":"#2e5a38";
    g.beginPath();
    g.ellipse(0,0,(i===0?140:175)*k,38*k,0,0,7);g.fill();
    g.strokeStyle="rgba(236,222,178,.85)";g.lineWidth=5*k;
    g.stroke();
    if(i===0){ /* island airport runway */
      g.strokeStyle="rgba(220,228,238,.8)";g.lineWidth=7*k;
      g.beginPath();g.moveTo(-95*k,0);g.lineTo(95*k,0);g.stroke();
    }else{ /* tree canopy dots */
      g.fillStyle="rgba(90,160,105,.8)";
      for(var td=0;td<16;td++){
        var th2=hash(cx+td*23,cy+td);
        g.beginPath();
        g.arc((th2-0.5)*280*k,(hash(td,cx)-0.5)*46*k,7*k,0,7);
        g.fill();
      }
    }
    g.restore();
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
  /* CN plan (R3 P1): pod disc + three shaft fins to ground
     feet, so the tower reads as a shaft, not a target */
  g.strokeStyle="rgba(216,208,190,.9)";g.lineWidth=8*k;
  g.lineCap="round";
  for(var cf=0;cf<3;cf++){
    var ca=cf/3*Math.PI*2+0.5;
    g.beginPath();g.moveTo(X(TOR.cn.x),Y(TOR.cn.y));
    g.lineTo(X(TOR.cn.x+Math.cos(ca)*48),
      Y(TOR.cn.y+Math.sin(ca)*48));g.stroke();
    disc(TOR.cn.x+Math.cos(ca)*48,TOR.cn.y+Math.sin(ca)*48,7,
      "#b7ad97",null);
  }
  disc(TOR.cn.x,TOR.cn.y,23,"#cfc6b0","#a89d84");
  disc(TOR.cn.x,TOR.cn.y,14,"#e6dfd0",null);
  disc(TOR.cn.x,TOR.cn.y,5,"#cfc6b0",null);
  /* Union plan: vaulted trainshed bands + headhouse + rail fan */
  g.save();g.translate(X(TOR.union.x),Y(TOR.union.y));
  g.rotate(-TOR_GRID_ANG);
  g.fillStyle="#4a4238"; /* ballast fan south of the shed */
  g.beginPath();g.moveTo(-70*k,30*k);g.lineTo(70*k,30*k);
  g.lineTo(120*k,86*k);g.lineTo(-120*k,86*k);g.closePath();g.fill();
  g.strokeStyle="rgba(205,215,228,.5)";g.lineWidth=1.6*k;
  for(var fi=-3;fi<=3;fi++){
    g.beginPath();g.moveTo(fi*20*k,30*k);
    g.lineTo(fi*34*k,86*k);g.stroke();}
  ["#6d6455","#7d7466","#8a8071","#7d7466","#6d6455"]
  .forEach(function(band,bi){
    g.fillStyle=band;
    g.fillRect(-95*k,(-34+bi*13.6)*k,190*k,13.6*k);});
  g.strokeStyle="rgba(240,230,210,.4)";g.lineWidth=1.6*k;
  for(var ui=-4;ui<=4;ui++){
    g.beginPath();g.moveTo(ui*22*k,-34*k);
    g.lineTo(ui*22*k,34*k);g.stroke();}
  g.fillStyle="#96876e"; /* headhouse, north side */
  g.fillRect(-78*k,-58*k,156*k,22*k);
  g.fillStyle="rgba(255,244,214,.85)";
  for(var ci=-7;ci<=7;ci++)
    g.fillRect((ci*11-1.5)*k,-40*k,3*k,3*k);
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
  torBakeStats=newBakeStats();
  runBakeJob(job,torBakeStats,{budgetMs:6,startSync:true,
    isCurrent:function(){return torBakeJob===job;},
    onDone:function(){torBakeJob=null;},
    onError:function(){torBakeJob=null;}});
  return torBackdrop;
}
function freeTorontoBackdrop(){
  if(torBakeJob){torBakeJob.cancelled=true;torBakeJob=null;}
  if(torBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(torBackdrop.canvas);
    torBackdrop=null;torBakeStats=newBakeStats();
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

/* Harbourfront cells (R3 P1): painted in the waterfront pass
   AND repainted in the scene pass, so roofs stay opaque over
   the generic detail fabric - never outline rectangles. */
function drawTorHarbourCells(sc){
  var x0=cam.x-900,x1=cam.x+900;
  function torSouthClear(hx,hy){
    if(Math.hypot(hx-TOR.cn.x,hy-TOR.cn.y)<100)return false;
    if(Math.hypot(hx-TOR.rogers.x,hy-TOR.rogers.y)<108)
      return false;
    if(Math.abs(hx-TOR.union.x)<165&&hy>torFrontY(hx)-330)
      return false;
    return true;
  }
var cell0=Math.floor(x0/62)*62;
for(var hx=cell0;hx<x1;hx+=62){
  [-198,-318].forEach(function(off,row){
    var hh2=detailHash(hx*1.7+row*131,29+row*7);
    var hy=torFrontY(hx)+off-(hh2-0.5)*26;
    if(!torSouthClear(hx,hy))return;
    if(hh2<0.16){ /* park cell: lawn, paths, tree dots */
      torRectWorld(hx,hy,54,64,"#2c5234",
        "rgba(160,220,175,.3)",Math.max(1,sc*0.8));
      torLineWorld([[hx-24,hy],[hx+24,hy]],
        "rgba(235,230,210,.35)",Math.max(1,2.2*sc));
      for(var ti=0;ti<7;ti++){
        var th=detailHash(hx+ti*17,row*31+ti);
        var ts=toScreen(hx-22+th*44,hy-26+detailHash(ti,hx)*52);
        ctx.fillStyle=th>0.5?"#3d7a4a":"#356b40";
        ctx.beginPath();
        ctx.arc(ts[0],ts[1],Math.max(2,3.4*sc),0,7);ctx.fill();
      }
      return;
    }
    if(hh2<0.26){ /* surface parking: bay lines, a few cars */
      torRectWorld(hx,hy,54,58,"#31363d",
        "rgba(220,230,240,.25)",Math.max(1,sc*0.8));
      for(var pi=-2;pi<=2;pi++)
        torLineWorld([[hx+pi*10,hy-24],[hx+pi*10,hy+24]],
          "rgba(235,240,248,.3)",Math.max(1,0.7*sc));
      return;
    }
    var bw=40+hh2*18,bh=30+detailHash(hx,row)*20;
    /* R3 P1: opaque roofs, never outline rectangles: shadow,
       solid podium, solid roof slab, parapet, plant, vents */
    torRectWorld(hx+5,hy-6,bw+14,bh+14,"rgba(0,0,0,.4)",null);
    torRectWorld(hx,hy,bw+12,bh+12,"#525e68",
      "rgba(210,228,242,.55)",Math.max(1,sc*0.9));
    torRectWorld(hx,hy,bw,bh,hh2>0.6?"#7d8b98":"#6d7d8c",
      "rgba(230,242,252,.8)",Math.max(1.2,1.4*sc));
    torRectWorld(hx,hy,bw*0.66,bh*0.64,
      hh2>0.6?"#8d9ba8":"#7c8c9a",null);
    torRectWorld(hx+(hh2-0.5)*bw*0.4,hy,bw*0.3,bh*0.34,
      "#4e5a64","rgba(220,235,248,.5)",Math.max(1,sc*0.8));
    torRectWorld(hx-bw*0.28,hy+bh*0.22,7,6,"#5d6a76",null);
    torRectWorld(hx+bw*0.3,hy-bh*0.24,6,5,"#5d6a76",null);
    for(var wi2=0;wi2<5;wi2++){ /* lit windows on the roof edge */
      var ws2=toScreen(hx-bw/2+6+wi2*(bw-12)/4,hy-bh/2+3);
      ctx.fillStyle="rgba(255,214,150,.5)";
      ctx.fillRect(ws2[0]-1.4*sc,ws2[1]-sc,2.8*sc,2*sc);
    }
  });
}
}

/* ---- gameplay waterfront: rail lands, Gardiner, quay, harbour ---- */
function drawTorontoWaterfront(sc){
  if(!isTorontoTheme()||sc<0.35)return; /* to9-intro: continuous shoreDetail entry */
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
  /* Harbourfront fill (round-02 P1: the void south of Bremner).
     Two world-aligned rows of condo slabs with podiums/roof plant,
     park and parking cells between them, tree rows on Bremner and
     Queens Quay, marina slips in the water. Cells are anchored to
     a fixed 62m world grid so nothing swims as the camera moves;
     CN/Rogers/Union sites stay clear. */
  function torSouthClear(hx,hy){
    if(Math.hypot(hx-TOR.cn.x,hy-TOR.cn.y)<100)return false;
    if(Math.hypot(hx-TOR.rogers.x,hy-TOR.rogers.y)<108)return false;
    if(Math.abs(hx-TOR.union.x)<165&&hy>torFrontY(hx)-330)
      return false;
    return true;
  }
  /* CN/Rogers plaza: paved disc, walkways to Bremner and the
     quay, tree ring - the tower site is a place, not a void */
  if(torVisible(TOR.cn.x,TOR.cn.y,420)){
    var ps3=toScreen(TOR.cn.x,TOR.cn.y);
    ctx.fillStyle="rgba(74,80,88,.75)";
    ctx.beginPath();ctx.arc(ps3[0],ps3[1],80*sc,0,7);ctx.fill();
    torLineWorld([[TOR.cn.x,TOR.cn.y+70],[TOR.cn.x+30,
      torFrontY(TOR.cn.x)-150]],
      "rgba(235,230,210,.4)",Math.max(1.4,4*sc));
    torLineWorld([[TOR.cn.x,TOR.cn.y-60],[TOR.cn.x-10,
      torShoreY(TOR.cn.x)+44]],
      "rgba(235,230,210,.4)",Math.max(1.4,4*sc));
    torLineWorld([[TOR.cn.x-70,TOR.cn.y-30],
      [TOR.rogers.x+40,TOR.rogers.y+30]],
      "rgba(235,230,210,.35)",Math.max(1.4,4*sc));
    for(var tri=0;tri<14;tri++){
      var ta=tri/14*Math.PI*2+0.2;
      var ts4=toScreen(TOR.cn.x+Math.cos(ta)*74,
        TOR.cn.y+Math.sin(ta)*74);
      ctx.fillStyle=tri%2?"#3d7a4a":"#2f613c";
      ctx.beginPath();
      ctx.arc(ts4[0],ts4[1],Math.max(2,3.4*sc),0,7);ctx.fill();
    }
  }
  drawTorHarbourCells(sc);
  var cell0=Math.floor(x0/62)*62;
  /* tree rows + promenade along the quay */
  for(var qtx=cell0;qtx<x1;qtx+=34){
    var qy=torShoreY(qtx)+52;
    if(!torSouthClear(qtx,qy))continue;
    var qs=toScreen(qtx,qy);
    if(qs[0]<-40||qs[0]>W+40||qs[1]<-40||qs[1]>H+40)continue;
    ctx.fillStyle=detailHash(qtx,3)>0.5?"#3d7a4a":"#2f613c";
    ctx.beginPath();ctx.arc(qs[0],qs[1],Math.max(2,3.2*sc),0,7);
    ctx.fill();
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
  /* marina (R3 P1): finger piers with real hulls moored both
     sides - pointed bow, cabin, mast - never skewer lines */
  for(var mx=cell0;mx<x1;mx+=124){
    if(detailHash(mx,41)<0.3)continue;
    var my=torShoreY(mx);
    torLineWorld([[mx,my+8],[mx-16,my-72]],
      "#8a94a0",Math.max(2,3.4*sc));
    for(var bi=0;bi<5;bi++){
      [-1,1].forEach(function(side){
        if(detailHash(mx+bi*7,side*13)<0.25)return;
        var bxp=mx-3-bi*3.2+side*9,byp=my-16-bi*13;
        var bs2=toScreen(bxp,byp);
        if(bs2[0]<-50||bs2[0]>W+50||bs2[1]<-50||bs2[1]>H+50)
          return;
        ctx.save();ctx.translate(bs2[0],bs2[1]);
        ctx.rotate(camPhi+Math.PI/2+0.22);
        var hl=Math.max(7,8.5*sc),hw=Math.max(2.6,3*sc);
        ctx.fillStyle="rgba(0,0,0,.35)";
        ctx.beginPath();ctx.ellipse(2,3,hl,hw,0,0,7);ctx.fill();
        ctx.fillStyle=bi%2?"#eef2f5":"#d4dee8"; /* hull */
        ctx.beginPath();
        ctx.moveTo(hl,0);ctx.quadraticCurveTo(hl*0.3,-hw,-hl,-hw*0.72);
        ctx.lineTo(-hl,hw*0.72);
        ctx.quadraticCurveTo(hl*0.3,hw,hl,0);ctx.fill();
        ctx.strokeStyle="rgba(30,50,70,.65)";
        ctx.lineWidth=Math.max(1,0.8*sc);ctx.stroke();
        ctx.fillStyle=bi%3?"#2e5a7a":"#8a4a42"; /* cabin stripe */
        ctx.fillRect(-hl*0.45,-hw*0.55,hl*0.75,hw*1.1);
        ctx.fillStyle="#f4f7fa";
        ctx.beginPath();ctx.arc(hl*0.05,0,Math.max(1.2,1.3*sc),
          0,7);ctx.fill(); /* mast */
        ctx.restore();
      });
    }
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
  ctx.globalAlpha=1; /* R3 P1: landmarks opaque */
  var u=Math.max(0.35,sc)*(sc<0.9?2.4:(sc<1.6?1.6:1.05));
  if(sc>=0.55)drawTorHarbourCells(sc); /* opaque roofs */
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
  /* Union Station (round-02: was a slab): ballast rail fan south,
     vaulted trainshed with longitudinal bands + transverse ribs,
     limestone headhouse with colonnade + pediment north, two
     generic green/white consists on the fan. No logo. */
  if(torVisible(TOR.union.x,TOR.union.y,420)){
    var ux0=TOR.union.x,uy0=TOR.union.y;
    function torOff(east,north){
      return [ux0+TOR_EAST.x*east+TOR_NORTH.x*north,
        uy0+TOR_EAST.y*east+TOR_NORTH.y*north];
    }
    /* suppress generic fabric under the whole station site */
    torRectWorld(ux0,uy0-16,250,170,"#3a3f46",null);
    torPolyWorld([torOff(-78,-26),torOff(78,-26),
      torOff(138,-104),torOff(-138,-104)],"#45403a",null);
    for(var fi=-4;fi<=4;fi++){ /* fan tracks + sleepers */
      var fa=torOff(fi*17,-24),fb=torOff(fi*31,-102);
      torLineWorld([fa,fb],"rgba(205,218,232,.6)",
        Math.max(1,0.9*sc));
      for(var sl=0;sl<5;sl++){
        var sf=0.14+sl*0.19;
        var sp2=[fa[0]+(fb[0]-fa[0])*sf,fa[1]+(fb[1]-fa[1])*sf];
        torLineWorld([[sp2[0]-TOR_EAST.x*3.4,
          sp2[1]-TOR_EAST.y*3.4],
          [sp2[0]+TOR_EAST.x*3.4,sp2[1]+TOR_EAST.y*3.4]],
          "rgba(30,28,26,.65)",Math.max(1,1.1*sc));
      }
    }
    /* consists: separated cars, white body, green band, cab end */
    [[-34,-62,7],[38,-76,6]].forEach(function(tr){
      for(var car=0;car<tr[2];car++){
        var cc=torOff(tr[0]-tr[2]*11+car*22+11,tr[1]);
        torRectWorld(cc[0],cc[1],19,7.5,"#e8ecec",
          "rgba(30,40,50,.5)",Math.max(1,0.7*sc));
        torRectWorld(cc[0],cc[1],19,2.6,"#1e7a46",null);
      }
    });
    /* trainshed vault: five longitudinal bands, pale ridge */
    ["#574e42","#6e6355","#978a74","#6e6355","#574e42"]
    .forEach(function(band,bi){
      var bc=torOff(0,-22+bi*11);
      torRectWorld(bc[0],bc[1],176,11,band,null);
    });
    torRectWorld(ux0,uy0,176,55,null,
      "rgba(245,236,216,.55)",Math.max(1,1.1*sc));
    for(var ui=-4;ui<=4;ui++){ /* transverse ribs */
      torLineWorld([torOff(ui*20,-27),torOff(ui*20,27)],
        "rgba(240,230,210,.32)",Math.max(1,0.9*sc));
    }
    torLineWorld([torOff(-86,0),torOff(86,0)],
      "rgba(255,248,224,.65)",Math.max(1.2,1.7*sc));
    [-16,16].forEach(function(goff){ /* glazed vault strips */
      torLineWorld([torOff(-84,goff),torOff(84,goff)],
        "rgba(165,205,230,.4)",Math.max(1.4,3.2*sc));
    });
    /* headhouse: limestone block, colonnade, pediment, steps */
    var hh3=torOff(0,42);
    torRectWorld(hh3[0],hh3[1],152,24,"#93836a",
      "rgba(252,242,222,.65)",Math.max(1,sc));
    torRectWorld(hh3[0],hh3[1],152,7,"#7d6f59",null);
    torRectWorld(hh3[0],hh3[1],128,13,null,
      "rgba(252,242,222,.45)",Math.max(1,sc*0.8));
    torRectWorld(hh3[0],hh3[1],44,15,"#a08c6e",
      "rgba(252,242,222,.5)",Math.max(1,sc*0.8));
    var ped=torOff(0,42);
    torPolyWorld([torOff(-26,54),torOff(26,54),torOff(0,66)],
      "#a08c6e","rgba(252,242,222,.6)",Math.max(1,sc));
    for(var ci=-7;ci<=7;ci++){
      var cs=toScreen.apply(null,torOff(ci*11,56));
      ctx.fillStyle="rgba(255,246,222,.95)";
      ctx.beginPath();
      ctx.arc(cs[0],cs[1],Math.max(1.3,1.6*sc),0,7);ctx.fill();
    }
    torLineWorld([torOff(-70,62),torOff(70,62)],
      "rgba(240,232,214,.5)",Math.max(1.2,2.4*sc));
  }
  /* Royal York chateau roof, copper-green. No zoom cutoff: it
     must still read at gameplay scale (round-02 P1), with an
     opaque podium suppressing the generic roof underneath. */
  if(torVisible(TOR.royalYork.x,TOR.royalYork.y,300)){
    var ry=TOR.royalYork;
    torRectWorld(ry.x+4,ry.y-5,104,64,"rgba(0,0,0,.35)",null);
    torRectWorld(ry.x,ry.y,104,64,"#6e5f4a",null);
    torRectWorld(ry.x,ry.y,94,54,"#8a7a5e",
      "rgba(240,225,200,.5)",Math.max(1,sc));
    /* pitched copper roof: dark eaves slope, lighter upper slope,
       stone ridge block. No court lines, no dot grid. */
    torRectWorld(ry.x,ry.y,82,42,"#33594c",null);
    torRectWorld(ry.x,ry.y,68,30,"#3d6d5b",null);
    torRectWorld(ry.x,ry.y,50,18,"#477a66",null);
    torRectWorld(ry.x,ry.y,34,10,"#7d6f59",
      "rgba(240,225,200,.45)",Math.max(1,sc*0.8));
    for(var di=-3;di<=3;di+=2){ /* stone dormers on both eaves */
      [-1,1].forEach(function(side){
        var dc=[ry.x+TOR_EAST.x*di*12+TOR_NORTH.x*side*17,
          ry.y+TOR_EAST.y*di*12+TOR_NORTH.y*side*17];
        torRectWorld(dc[0],dc[1],5.5,4.5,"#8a7a5e",
          "rgba(30,45,40,.6)",Math.max(1,sc*0.7));
      });
    }
    [[-42,-22],[42,-22],[-42,22],[42,22]].forEach(function(cn){
      var ts3=toScreen(ry.x+TOR_EAST.x*cn[0]+TOR_NORTH.x*cn[1],
        ry.y+TOR_EAST.y*cn[0]+TOR_NORTH.y*cn[1]);
      ctx.fillStyle="#8a7a5e";
      ctx.beginPath();
      ctx.arc(ts3[0],ts3[1],Math.max(2.2,3.2*sc),0,7);ctx.fill();
      ctx.fillStyle="#33594c";
      ctx.beginPath();
      ctx.arc(ts3[0],ts3[1],Math.max(1.4,2*sc),0,7);ctx.fill();
    });
  }
  /* King/Bay bank crowns: white slab, red stepped, black/bronze,
     limestone. No logos. */
  var banks=[
    [TOR.bank.fcp,54,40,"#e6e9ea","rgba(120,130,140,.6)"],
    [TOR.bank.scotia,50,42,"#8a4a42","rgba(255,205,190,.45)"],
    [TOR.bank.td,58,44,"#24282c","rgba(190,150,100,.65)"],
    [TOR.bank.commerce,48,40,"#a99a80","rgba(250,240,220,.5)"]];
  /* No zoom cutoffs on landmarks (round-02 P1: City Hall and the
     Royal York vanished at gameplay scale). Template rule: a
     landmark draws at every zoom and paints an opaque site that
     suppresses the generic building underneath it. */
  banks.forEach(function(bk){
    if(!torVisible(bk[0].x,bk[0].y,260))return;
    /* full crown at city/street zoom; at gameplay only the roof
       inset, so the extruded tower keeps its facade and no flat
       slab covers the road (round-02 evidence) */
    var f=sc<1.7?1:0.45;
    if(f===1)torRectWorld(bk[0].x,bk[0].y,bk[1]+10,bk[2]+10,
      "#3c4249",null);
    torRectWorld(bk[0].x,bk[0].y,bk[1]*f,bk[2]*f,bk[3],bk[4],
      Math.max(1,1.2*sc));
    torRectWorld(bk[0].x,bk[0].y,bk[1]*f*0.62,bk[2]*f*0.62,null,
      bk[4],Math.max(1,sc));
    torRectWorld(bk[0].x,bk[0].y,bk[1]*f*0.3,bk[2]*f*0.3,null,
      bk[4],Math.max(1,sc*0.8));
  });
  if(torVisible(TOR.bank.scotia.x,TOR.bank.scotia.y,260))
    torRectWorld(TOR.bank.scotia.x,TOR.bank.scotia.y,26,22,
      "#9a554b",null); /* stepped crown */
  /* City Hall twin curved towers + council saucer + Nathan
     Phillips Square, at gameplay zoom too */
  if(torVisible(TOR.cityHall.x,TOR.cityHall.y,380)){
    var ch=TOR.cityHall;
    torRectWorld(ch.x,ch.y-6,150,150,"#454b52",null);
    for(var pv=-3;pv<=3;pv++){ /* plaza paving joints */
      torLineWorld([[ch.x+TOR_EAST.x*pv*20-TOR_NORTH.x*72,
        ch.y-6+TOR_EAST.y*pv*20-TOR_NORTH.y*72],
        [ch.x+TOR_EAST.x*pv*20+TOR_NORTH.x*72,
        ch.y-6+TOR_EAST.y*pv*20+TOR_NORTH.y*72]],
        "rgba(220,228,238,.13)",Math.max(1,sc*0.7));
    }
    var chs=toScreen(ch.x,ch.y);
    ctx.save();ctx.translate(chs[0],chs[1]);
    ctx.rotate(camPhi-TOR_GRID_ANG);
    /* square south of the towers: lawn, pool, paths */
    ctx.fillStyle="#33513a";
    ctx.fillRect(-52*sc,32*sc,104*sc,42*sc);
    ctx.fillStyle="rgba(140,200,235,.55)";
    ctx.fillRect(-40*sc,46*sc,80*sc,11*sc);
    ctx.strokeStyle="rgba(235,230,210,.4)";
    ctx.lineWidth=Math.max(1,1.6*sc);
    ctx.beginPath();ctx.moveTo(-56*sc,68*sc);
    ctx.lineTo(56*sc,68*sc);ctx.stroke();
    /* twin curved slabs: shadow pass, pale concrete, window seam */
    ctx.lineCap="round";
    [[7,"rgba(0,0,0,.35)",13],[0,"#c7d1d8",11],
     [0,"rgba(90,110,130,.55)",3.5]].forEach(function(pass){
      ctx.strokeStyle=pass[1];
      ctx.lineWidth=Math.max(2.5,pass[2]*sc);
      ctx.beginPath();
      ctx.arc(-21*sc+pass[0]*sc*0.4,pass[0]*sc*0.4,37*sc,2.4,5.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(21*sc+pass[0]*sc*0.4,pass[0]*sc*0.4,37*sc,-2.4,0.6);
      ctx.stroke();
    });
    /* council chamber saucer between the towers */
    ctx.fillStyle="#d8dee2";
    ctx.beginPath();ctx.arc(0,10*sc,15*sc,0,7);ctx.fill();
    ctx.strokeStyle="rgba(90,110,130,.7)";
    ctx.lineWidth=Math.max(1,1.2*sc);ctx.stroke();
    ctx.fillStyle="#aeb9c1";
    ctx.beginPath();ctx.arc(0,10*sc,8.5*sc,0,7);ctx.fill();
    ctx.restore();
  }
  /* Flatiron wedge, east edge */
  if(torVisible(TOR.flatiron.x,TOR.flatiron.y,260)){
    var fx=TOR.flatiron.x,fy=TOR.flatiron.y;
    torPolyWorld([[fx-42,fy-14],[fx+46,fy+12],[fx-30,fy+34]],
      "#8a5f4c","rgba(255,225,200,.5)",Math.max(1,sc));
  }
  /* harbourfront slabs flanking the tower/dome (generic) */
  [[-330,-700,52,34],[30,-730,58,36],[120,-690,46,32],
   [-390,-620,44,30]].forEach(function(hb){
    if(!torVisible(hb[0],hb[1],260))return;
    torRectWorld(hb[0]+5,hb[1]-6,hb[2],hb[3],
      "rgba(0,0,0,.4)",null);
    torRectWorld(hb[0],hb[1],hb[2],hb[3],"#75838f",
      "rgba(230,242,252,.75)",Math.max(1.2,1.4*sc));
    torRectWorld(hb[0],hb[1],hb[2]*0.64,hb[3]*0.62,"#85939f",
      null);
    torRectWorld(hb[0]-hb[2]*0.2,hb[1],10,8,"#525e68",null);
  });
  /* CN Tower: hexagonal concrete shaft, main pod, SkyPod, antenna.
     Not the Space Needle tripod. Height 553m drives the lean. */
  if(!torVisible(TOR.cn.x,TOR.cn.y,420))return;
  var s=toScreen(TOR.cn.x,TOR.cn.y);
  /* landmarks round-02 (other-8): pod/feet grow at district
     zoom only, so the tower is not dwarfed by the dome;
     gameplay footprint unchanged */
  var cu=u*(sc<0.9?1.5:(sc<1.6?1.2:1));
  var podLean=torLean(346,sc),skyLean=torLean(447,sc);
  ctx.fillStyle="rgba(0,0,0,.3)";
  ctx.beginPath();
  ctx.ellipse(s[0]+26*cu,s[1]+30*cu,34*cu,13*cu,0.72,0,7);ctx.fill();
  ctx.fillStyle="rgba(24,32,42,.4)";
  ctx.beginPath();ctx.arc(s[0],s[1],19*cu,0,7);ctx.fill();
  /* shaft cue (R3 P1): three tapered concrete fins from wide
     ground feet converging to the pod - the lean itself shows
     the shaft, feet anchor it to the plaza */
  for(var fi=0;fi<3;fi++){
    var fa=fi/3*Math.PI*2+0.5+camPhi;
    var fx=s[0]+Math.cos(fa)*17*cu,fy=s[1]+Math.sin(fa)*17*cu;
    var px2=-Math.sin(fa),py2=Math.cos(fa);
    ctx.fillStyle="rgba(203,194,174,.95)";
    ctx.beginPath();
    ctx.moveTo(fx+px2*4.6*cu,fy+py2*4.6*cu);
    ctx.lineTo(fx-px2*4.6*cu,fy-py2*4.6*cu);
    ctx.lineTo(s[0]+podLean[0]-px2*1.6*cu,
      s[1]+podLean[1]-py2*1.6*cu);
    ctx.lineTo(s[0]+podLean[0]+px2*1.6*cu,
      s[1]+podLean[1]+py2*1.6*cu);
    ctx.closePath();ctx.fill();
    ctx.strokeStyle="rgba(120,112,94,.6)";
    ctx.lineWidth=Math.max(1,0.8*cu);ctx.stroke();
    ctx.fillStyle="#b7ad97"; /* ground foot */
    ctx.beginPath();ctx.arc(fx,fy,4.8*cu,0,7);ctx.fill();
  }
  /* hexagonal shaft plan at ground */
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi);
  ctx.fillStyle="#d8d0be";ctx.strokeStyle="#8d8574";
  ctx.lineWidth=Math.max(1,cu);
  ctx.beginPath();
  for(var hi=0;hi<6;hi++){
    var ha=hi/6*Math.PI*2+Math.PI/6;
    var hx2=Math.cos(ha)*7*cu,hy2=Math.sin(ha)*7*cu;
    if(hi===0)ctx.moveTo(hx2,hy2);else ctx.lineTo(hx2,hy2);
  }
  ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  /* Main pod: pale concrete concentric (round-02 P1: the red/
     cream rings read as a target). One thin dark window band,
     faint radial seams, no coloured wash ring. */
  var px=s[0]+podLean[0],py=s[1]+podLean[1];
  ctx.fillStyle="#cfc6b0";
  ctx.beginPath();ctx.arc(px,py,12*cu,0,7);ctx.fill();
  ctx.strokeStyle="#a89d84";ctx.lineWidth=Math.max(1,1.1*cu);
  ctx.beginPath();ctx.arc(px,py,12*cu,0,7);ctx.stroke();
  ctx.strokeStyle="rgba(70,78,88,.85)";
  ctx.lineWidth=Math.max(1.4,1.9*cu);
  ctx.beginPath();ctx.arc(px,py,10.4*cu,0,7);ctx.stroke();
  ctx.fillStyle="#ddd6c6";
  ctx.beginPath();ctx.arc(px,py,9.2*cu,0,7);ctx.fill();
  /* window band ticks, no concentric rings (R3 P1) */
  ctx.strokeStyle="rgba(70,78,88,.75)";
  ctx.lineWidth=Math.max(1,1.1*cu);
  for(var sp=0;sp<16;sp++){
    var spa=sp/16*Math.PI*2;
    ctx.beginPath();
    ctx.moveTo(px+Math.cos(spa)*9.6*cu,py+Math.sin(spa)*9.6*cu);
    ctx.lineTo(px+Math.cos(spa)*11.2*cu,py+Math.sin(spa)*11.2*cu);
    ctx.stroke();
  }
  ctx.fillStyle="#e6dfd0";
  ctx.beginPath();ctx.arc(px,py,3.4*cu,0,7);ctx.fill();
  /* SkyPod + antenna above the main pod, same pale concrete */
  var kx=s[0]+skyLean[0],ky=s[1]+skyLean[1];
  ctx.strokeStyle="rgba(216,208,190,.95)";
  ctx.lineWidth=Math.max(1.4,2.2*cu);
  ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(kx,ky);ctx.stroke();
  ctx.fillStyle="#ddd6c6";
  ctx.beginPath();ctx.arc(kx,ky,4.6*cu,0,7);ctx.fill();
  ctx.strokeStyle="rgba(140,130,108,.85)";
  ctx.lineWidth=Math.max(1,0.9*cu);
  ctx.beginPath();ctx.arc(kx,ky,4.6*cu,0,7);ctx.stroke();
  var antLean=torLean(553,sc);
  ctx.strokeStyle="rgba(240,236,226,.95)";
  ctx.lineWidth=Math.max(1.2,1.4*cu);
  ctx.beginPath();ctx.moveTo(kx,ky);
  ctx.lineTo(s[0]+antLean[0],s[1]+antLean[1]);ctx.stroke();
  ctx.fillStyle="#fff3d0";
  ctx.beginPath();
  ctx.arc(s[0]+antLean[0],s[1]+antLean[1],
    Math.max(1.6,1.5*cu),0,7);ctx.fill();
  /* round-03 P1 label policy: hero labelled, district only */
  drawLandmarkLabel(TOR.cn.x-105,TOR.cn.y,"CN TOWER",sc,44);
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
/* Route = chain of that street's own graph edges, walked node to
   node (round-02 P1: sorting nodes by x invented diagonal segments
   across blocks and the car derailed). At a branch, take the most
   collinear continuation. Template rule: transit follows edges. */
var torRouteCache={};
function torRoutePoints(street){
  if(torRouteCache[street])return torRouteCache[street];
  var adj={};
  EDGES.forEach(function(e){
    if(e.name!==street)return;
    (adj[e.a]=adj[e.a]||[]).push(e.b);
    (adj[e.b]=adj[e.b]||[]).push(e.a);
  });
  var ids=Object.keys(adj).map(Number);
  if(!ids.length)return [];
  var start=ids.filter(function(id){return adj[id].length===1;})
    .sort(function(a,b){return NODES[a].x-NODES[b].x;})[0];
  if(start===undefined)
    start=ids.sort(function(a,b){
      return NODES[a].x-NODES[b].x;})[0];
  var out=[NODES[start]],prev=-1,cur=start,guard=0;
  while(guard++<200){
    var nexts=adj[cur].filter(function(id){return id!==prev;});
    if(!nexts.length)break;
    var next=nexts[0];
    if(nexts.length>1&&prev>=0){
      var dx=NODES[cur].x-NODES[prev].x;
      var dy=NODES[cur].y-NODES[prev].y;
      var dl=Math.hypot(dx,dy)||1;
      next=nexts.slice().sort(function(a,b){
        function dot(id){
          var vx=NODES[id].x-NODES[cur].x;
          var vy=NODES[id].y-NODES[cur].y;
          return (vx*dx+vy*dy)/((Math.hypot(vx,vy)||1)*dl);
        }
        return dot(b)-dot(a);
      })[0];
    }
    out.push(NODES[next]);prev=cur;cur=next;
  }
  torRouteCache[street]=out;
  return out;
}
/* Twin-track centre offset: rails at +-1.55/+-3.1m, so each track
   centres at 2.325m, right-hand running. */
var TOR_TRACK_CENTRE=2.325;
function torStreetcarPose(cfg,t){
  var pts=torRoutePoints(cfg[0]);
  if(pts.length<2)return null;
  var pos=torPointAlong(pts,cfg[1]+t*9*cfg[2]);
  var ang=cfg[2]>0?pos.ang:pos.ang+Math.PI;
  return {street:cfg[0],ang:ang,
    x:pos.x+Math.sin(ang)*TOR_TRACK_CENTRE,
    y:pos.y-Math.cos(ang)*TOR_TRACK_CENTRE,
    centreX:pos.x,centreY:pos.y};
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
    var pose=torStreetcarPose(cfg,t);
    if(!pose)return;
    var x=pose.x,y=pose.y,ang=pose.ang;
    if(!torVisible(x,y,220))return;
    var alpha=0.96;
    if(G&&G.player){
      var pd=Math.hypot(x-G.player.x,y-G.player.y);
      if(pd<46)alpha=0.22+0.74*Math.max(0,(pd-24)/22);
    }
    var s=toScreen(x,y);
    ctx.save();ctx.globalAlpha=alpha;
    /* same rotation convention as drawCar: camPhi-heading.
       camPhi+ang pointed the car across the tracks (round-02). */
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
    ctx.scale(sc,sc);
    ctx.fillStyle="rgba(0,0,0,.38)";
    ctx.beginPath();ctx.ellipse(2,3,16,4.2,0,0,7);ctx.fill();
    /* Flexity top view, ~30m: white roof, red side skirts, thin
       dark window strips, black articulation bellows. The old
       paint was mostly dark glass and read as a black car. */
    for(var sec=0;sec<5;sec++){
      var sx=-14.6+sec*5.9;
      ctx.fillStyle="#c62828";
      roundRect(sx,-2.7,5.5,5.4,1.1);ctx.fill();
      ctx.fillStyle="rgba(24,38,52,.9)";
      ctx.fillRect(sx+0.4,-2.25,4.7,0.85);
      ctx.fillRect(sx+0.4,1.4,4.7,0.85);
      ctx.fillStyle="#f4f5f6";
      roundRect(sx+0.35,-1.45,4.8,2.9,0.8);ctx.fill();
      ctx.fillStyle="rgba(120,130,140,.55)";
      ctx.fillRect(sx+1.5,-0.8,2.2,1.6); /* roof equipment */
      if(sec<4){
        ctx.fillStyle="#23272c";
        ctx.fillRect(sx+5.5,-2.2,0.45,4.4); /* bellows */
      }
    }
    /* cab ends: red nose, windshield, headlights, tail lights */
    ctx.fillStyle="#a51f1f";
    roundRect(14.6,-2.45,1.9,4.9,0.9);ctx.fill();
    roundRect(-16.5,-2.45,1.9,4.9,0.9);ctx.fill();
    ctx.fillStyle="rgba(24,38,52,.95)";
    ctx.fillRect(15.5,-1.7,0.8,3.4);
    ctx.fillRect(-16.3,-1.7,0.8,3.4);
    ctx.fillStyle="#fff7cc";
    ctx.beginPath();ctx.arc(16.3,-1.6,0.55,0,7);
    ctx.arc(16.3,1.6,0.55,0,7);ctx.fill();
    ctx.fillStyle="#ff5a4e";
    ctx.beginPath();ctx.arc(-16.3,-1.6,0.5,0,7);
    ctx.arc(-16.3,1.6,0.5,0,7);ctx.fill();
    /* pantograph diamond to the wire */
    ctx.strokeStyle="rgba(30,36,44,.9)";ctx.lineWidth=0.45;
    ctx.beginPath();
    ctx.moveTo(-2.2,-1.8);ctx.lineTo(0,0);ctx.lineTo(2.2,-1.8);
    ctx.moveTo(-2.2,1.8);ctx.lineTo(0,0);ctx.lineTo(2.2,1.8);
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
/* ---- kerbside street detail (Seattle-parity furniture layer):
   honey-locust/linden canopy, twin-arm lamps, red post boxes, bike racks, planters, TTC-form shelters.
   Deterministic hash placement along graph edges, culled to the
   view, capped per frame; no shadowBlur, no gradients. Drawn in
   the signs pass (over buildings, under cone/cars) so it reads
   at gameplay and district zoom alike. ---- */
function torCanopy(s,u,h){
  var pal=["#2e6b3e", "#3a7d4a", "#478a52"];
  ctx.fillStyle="rgba(0,0,0,.32)";ctx.beginPath();
  ctx.ellipse(s[0]+3.4*u,s[1]+2.6*u,6.4*u,2.6*u,0.6,0,7);ctx.fill();
  ctx.strokeStyle="rgba(52,42,32,.95)";
  ctx.lineWidth=Math.max(1.2,1.6*u);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(s[0],s[1]);
  ctx.lineTo(s[0]+0.8*u,s[1]-3.6*u);ctx.stroke();
  for(var ci=0;ci<5;ci++){
    var ca=ci/5*Math.PI*2+h*2.4;
    ctx.fillStyle=pal[(ci+(h>0.86?2:0))%pal.length];
    ctx.globalAlpha=0.94;
    ctx.beginPath();
    ctx.ellipse(s[0]+0.8*u+Math.cos(ca)*3.6*u,
      s[1]-5*u+Math.sin(ca)*2.4*u,(4.2+h*1.8)*u,3.1*u,ca,0,7);
    ctx.fill();
  }
  ctx.globalAlpha=1;
  ctx.fillStyle="rgba(255,244,205,.22)";ctx.beginPath();
  ctx.ellipse(s[0]-1.6*u,s[1]-6.4*u,3*u,1.8*u,-0.5,0,7);ctx.fill();
}
function drawTorontoStreetDetail(sc,viewR){
  if(sc<1.02||typeof EDGES==="undefined")return;
  var u=Math.max(0.6,Math.min(1.5,sc/1.9));
  var budget=120;
  EDGES.forEach(function(e){
    if(budget<=0)return;
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>
      viewR+e.len/2)return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    if(L<44)return;
    var ux=dx/L,uy=dy/L,px=-uy,py=ux;
    var major=e.roadClass==="major";
    var spacing=major?30:42;
    var half=roadDims(e.roadClass).casing/2;
    var start=spacing*(0.35+detailHash(e.i,17)*0.5);
    for(var d=start;d<L-13&&budget>0;d+=spacing){
      var slot=Math.floor(d/spacing);
      var h=detailHash(e.i*31+slot,43);
      if(h<(major?0.08:0.24))continue;
      var side=((e.i+slot)%2)?1:-1;
      var off=half+3.6;
      var x=a.x+ux*d+px*side*off,y=a.y+uy*d+py*side*off;
      if(y<torShoreY(x)+16)continue;
      var s=toScreen(x,y);
      if(s[0]<-46||s[0]>W+46||s[1]<-46||s[1]>H+46)continue;
      budget--;
      if(h<0.46){ /* street tree */
      torCanopy(s,u,h);
      }else if(h<0.62){ /* lamp: pole, arm to road, warm pool */
        ctx.fillStyle="rgba(255,214,150,.13)";ctx.beginPath();
        ctx.arc(s[0],s[1],10*u,0,7);ctx.fill();
        ctx.strokeStyle="rgba(38,42,50,.95)";
        ctx.lineWidth=Math.max(1.2,1.5*u);ctx.lineCap="round";
        ctx.beginPath();ctx.moveTo(s[0],s[1]);
        ctx.lineTo(s[0],s[1]-8*u);ctx.stroke();
        var arm=toScreen(x-px*side*5.2,y-py*side*5.2);
        ctx.beginPath();ctx.moveTo(s[0],s[1]-8*u);
        ctx.quadraticCurveTo(s[0],s[1]-10.5*u,
          arm[0],arm[1]-8.6*u);ctx.stroke();
        ctx.fillStyle="#ffd9a0";ctx.beginPath();
        ctx.arc(arm[0],arm[1]-8.6*u,1.7*u,0,7);ctx.fill();
      }else if(h<0.74){ /* planter with shrubs */
        ctx.fillStyle="#4c4238";
        ctx.fillRect(s[0]-5.4*u,s[1]-2.2*u,10.8*u,4.4*u);
        for(var pi2=0;pi2<4;pi2++){
          ctx.fillStyle=pi2%2?"#3a7d4a":"#2e6b3e";
          ctx.beginPath();
          ctx.arc(s[0]-4*u+pi2*2.7*u,s[1]-2.6*u,2.1*u,0,7);
          ctx.fill();}
      }else{
      if(h<0.62){ /* red post box (generic) */
        ctx.fillStyle="#c8102e";
        ctx.fillRect(s[0]-2.2*u,s[1]-3*u,4.4*u,6*u);
        ctx.fillStyle="rgba(255,255,255,.85)";
        ctx.fillRect(s[0]-1.6*u,s[1]-2*u,3.2*u,1.1*u);
      }else if(h<0.82){ /* bike rack hoops */
        ctx.strokeStyle="rgba(200,212,224,.9)";ctx.lineWidth=Math.max(1,0.7*u);
        for(var bi=-1;bi<=1;bi++){ctx.beginPath();
          ctx.arc(s[0]+bi*3.4*u,s[1],2.2*u,Math.PI,0);ctx.stroke();}
      }else{ /* hydrant */
        ctx.fillStyle="#e8c832";ctx.beginPath();
        ctx.arc(s[0],s[1],2*u,0,7);ctx.fill();
        ctx.fillStyle="#c8102e";ctx.beginPath();
        ctx.arc(s[0],s[1],1*u,0,7);ctx.fill();
      }
      }
    }
  });
}
/* Nathan Phillips Square + downtown parks at gameplay zoom:
   rink/pool edge, benches, tree rows, coloured sign blocks
   (generic blocks, no lettering) so the plaza is not a slab. */
function drawTorontoLandmarkDetail(sc,viewR){
  var u=Math.max(0.6,Math.min(1.5,sc/1.9));
  if(torVisible(TOR.cityHall.x,TOR.cityHall.y,420)){
    var ch=TOR.cityHall;
    torRectWorld(ch.x,ch.y-58,112,16,"rgba(150,205,238,.5)",
      "rgba(235,245,252,.75)",Math.max(1,1.2*sc));
    for(var li=-2;li<=2;li++)
      torLineWorld([[ch.x+TOR_EAST.x*li*20-TOR_NORTH.x*66,
        ch.y-58+TOR_EAST.y*li*20-TOR_NORTH.y*66],
        [ch.x+TOR_EAST.x*li*20+TOR_NORTH.x*50,
        ch.y-58+TOR_EAST.y*li*20+TOR_NORTH.y*50]],
        "rgba(220,228,238,.18)",Math.max(1,sc*0.7));
    var cols=["#e4572e","#f2a03d","#3a9ad9","#43aa6b",
      "#8e5bb5","#d94f70","#2e8b8b"];
    cols.forEach(function(col,ci){
      var bx=ch.x+TOR_EAST.x*(ci-3)*13-TOR_NORTH.x*84;
      var by=ch.y-6+TOR_EAST.y*(ci-3)*13-TOR_NORTH.y*84;
      torRectWorld(bx,by,9,5,col,
        "rgba(20,24,30,.55)",Math.max(1,sc*0.7));
    });
    for(var ti=-3;ti<=3;ti++){
      if(!ti)continue;
      var tx=ch.x+TOR_EAST.x*ti*19+TOR_NORTH.x*58;
      var ty=ch.y-6+TOR_EAST.y*ti*19+TOR_NORTH.y*58;
      torCanopy(toScreen(tx,ty),u,detailHash(ti,7));
      var bxp=ch.x+TOR_EAST.x*ti*19-TOR_NORTH.x*38;
      var byp=ch.y-6+TOR_EAST.y*ti*19-TOR_NORTH.y*38;
      torRectWorld(bxp,byp,10,3,"#6a5138",null);
    }
  }
  [[-40,120],[-330,-40],[620,60]].forEach(function(p,pi){
    if(!torVisible(p[0],p[1],360))return;
    torLineWorld([[p[0]-44,p[1]],[p[0]+44,p[1]]],
      "rgba(235,230,210,.4)",Math.max(1,2*sc));
    torLineWorld([[p[0],p[1]-44],[p[0],p[1]+44]],
      "rgba(235,230,210,.32)",Math.max(1,2*sc));
    for(var t2=0;t2<8;t2++){
      var th=detailHash(pi*19+t2,31);
      torCanopy(toScreen(p[0]+(th-0.5)*84,
        p[1]+(detailHash(t2,pi)-0.5)*84),u,th);
    }
  });
}
function drawTorontoSigns(sc,viewR){
  if(!isTorontoTheme()||typeof EDGES==="undefined")return;
  drawTorontoStreetDetail(sc,viewR);
  drawTorontoLandmarkDetail(sc,viewR);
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
  /* on-rails gate: every route segment is a real graph edge of
     that street, and the car sits on the track centre */
  var edgeKeys={};
  EDGES.forEach(function(e){
    edgeKeys[e.name+"|"+Math.min(e.a,e.b)+"|"+
      Math.max(e.a,e.b)]=1;
  });
  var nodeId={};
  NODES.forEach(function(n,i){nodeId[n.x+","+n.y]=i;});
  TOR.streetcarStreets.forEach(function(street){
    var pts=torRoutePoints(street);
    for(var i=1;i<pts.length;i++){
      var a=nodeId[pts[i-1].x+","+pts[i-1].y];
      var b=nodeId[pts[i].x+","+pts[i].y];
      if(!edgeKeys[street+"|"+Math.min(a,b)+"|"+Math.max(a,b)])
        errors.push(street+" route segment "+i+" not an edge");
    }
  });
  var pose=torStreetcarPose(["Queen Street West",180,1],0);
  var laneOff=pose?Math.hypot(pose.x-pose.centreX,
    pose.y-pose.centreY):0;
  if(Math.abs(laneOff-TOR_TRACK_CENTRE)>0.01)
    errors.push("streetcar off track centre: "+laneOff);
  /* blade standard: Toronto blue, mixed case */
  if(typeof bladeTextFor==="function"){
    if(bladeTextFor("King Street West")!=="King St W")
      errors.push("blade text "+bladeTextFor("King Street West"));
    if(typeof TOR_BLADE_FILL!=="undefined"&&
      TOR_BLADE_FILL!=="#104a8a")
      errors.push("blade fill "+TOR_BLADE_FILL);
  }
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
  [["King Street West",0,1],["King Street West",430,-1],
   ["Queen Street West",180,1],["Spadina Avenue",90,1]]
  .forEach(function(cfg){
    var pose=torStreetcarPose(cfg,t);
    if(!pose)return;
    out.push({street:cfg[0],x:Math.round(pose.x),
      y:Math.round(pose.y),ang:Math.round(pose.ang*1000)/1000});
  });
  return out;
}
function torontoInfo(){
  return {backdropReady:!!torBackdrop,
    streetcars:torStreetcarPositions(),
    bake:bakeSnapshot(torBakeStats),
    validate:validateTorontoAssets()};
}
