"use strict";
/* =====================================================================
   MODULE 7m · SYDNEY CITY ASSETS (city 11/13, Paris template,
   Tokyo round-2 lessons applied from the start)
   Original procedural art only: no operator logos, no NSW
   Police crest/logotype, no company taxi livery, no satellite
   tiles. Map geometry is the OSM-derived CBD graph in
   01a-city-maps.js (attribution in map data). Pattern
   (07c-07l): one module (constants in the map's metre frame,
   backdrop bake, harbour/George St ground, landmark scene,
   transit, Australian signs, validator) plus small named
   hooks in 07-render.js and introZoom:true on the map.
   Geography is stylised-compressed, bearing-true, PORTRAIT
   frame from the start: CBD graph at origin, harbour north
   with Sydney Cove + Circular Quay wharves, generic Opera
   House-form shell fans on Bennelong Point NE (podium, water
   both sides), steel-arch Harbour Bridge NW to Milsons
   Point, Luna Park-form arch + North Sydney towers across
   the water, Darling Harbour + Barangaroo west, Royal
   Botanic Garden + Farm Cove east, Hyde Park + cathedral
   spires SE, Sydney Tower-form turret + QVB dome south.
   In-graph: George Street light-rail spine (granite, tracks,
   tram), Martin Place plaza + Cenotaph + GPO clock, The
   Rocks sandstone lanes NW, Customs House/MCA quay blocks,
   Australia Square circular tower, Cahill viaduct band.
   Player: iconic white sedan taxi, orange stripe, white TAXI
   roof sign lit, blue plate (no citywide colour exists; the
   stripe is the generic network cue, ASSETS-SYDNEY sec.10).
   Police: NSW-style white sedan, blue/white chequered band
   abstraction + POLICE, red/blue bar, no crest/logotype;
   interceptor stays white (pale-blue was wrong).
   Australian road language: STOP octagon + GIVE WAY
   triangle, NO ENTRY, ONE WAY, KEEP LEFT, 40 roundel,
   clearway, red bus lane, tramway double yellow, green
   cycleway + hook-turn boxes, zebra crossings, left-hand
   traffic, km/h.
   Seam LOD feather wired from the start: 128m bake feather,
   ground/cell/apron/fabric tones matched to this plate.
   Landmarks opaque, screen-px capped, recognisable in the
   intro hold, no labels, no target rings. Signs culled
   readable, never on harbour/parks/plaza/tram corridor.
   ===================================================================== */
var SYD={
  opera:{x:600,y:900,h:67},
  bridgeS:{x:-560,y:760},bridgeN:{x:-360,y:1560,h:134},
  luna:{x:-580,y:1480},
  northSydney:{x:-40,y:1740},
  barangaroo:{x:-740,y:540,h:275},
  rocks:{x:-380,y:330},
  quay:{x:-60,y:520},
  customs:{x:-30,y:310},
  mca:{x:-285,y:385},
  georgeX:-245,martinY:-45,
  ausSquare:{x:-200,y:70,h:170},
  cathedral:{x:430,y:-430,h:74},
  hydePark:{x:520,y:-680,rx:205,ry:295},
  botanic:{x:760,y:250,rx:235,ry:335},
  mrsMac:{x:920,y:630},
  towerEye:{x:-70,y:-1000,h:309},
  qvb:{x:-235,y:-800},
  townHall:{x:-320,y:-720},
  central:{x:-150,y:-1480},
  darling:{x:-905,y:-60,rx:225,ry:520},
  sydneyCove:{x:170,y:770,rx:305,ry:205},
  farmCove:{x:835,y:745,rx:185,ry:150},
  woolloo:{x:975,y:-270,rx:165,ry:215},
  northShore:{x:-90,y:1880,rx:980,ry:430},
  stationEntrances:[
    {x:-320,y:430},{x:-90,y:455},{x:-60,y:-30},
    {x:60,y:-330},{x:-430,y:-90}],
  taxiRanks:[{x:-180,y:300},{x:40,y:-180},{x:-360,y:-260}],
  /* Portrait frame: Darling Harbour west to Botanic Garden
     east, North Sydney north to Central south. Caption pill
     lands on Darling Harbour water SW (validator checks). */
  frame:{x:-20,y:120,w:2050,h:4450},
  busStreets:["Elizabeth Street","Macquarie Street",
    "King Street","Market Street"],
  bikeStreets:["Kent Street","Pitt Street",
    "Castlereagh Street","King Street"]
};
function isSydneyTheme(){
  return !!(currentTheme&&currentTheme.id==="sydney");
}
function sydInEllipse(x,y,e,pad){
  var rx=e.rx+(pad||0),ry=e.ry+(pad||0);
  var dx=(x-e.x)/rx,dy=(y-e.y)/ry;
  return dx*dx+dy*dy<1;
}
function sydInWater(x,y,pad){
  pad=pad||0;
  if(sydInEllipse(x,y,SYD.sydneyCove,pad))return true;
  if(sydInEllipse(x,y,SYD.farmCove,pad))return true;
  if(sydInEllipse(x,y,SYD.darling,pad))return true;
  if(sydInEllipse(x,y,SYD.woolloo,pad))return true;
  /* main harbour band north, minus Opera point + north shore */
  if(y>940-pad&&x>-1020&&x<1120){
    if(sydInEllipse(x,y,{x:SYD.opera.x,y:SYD.opera.y,
      rx:205,ry:165},-pad))return false;
    if(sydInEllipse(x,y,SYD.northShore,-pad))return false;
    if(sydInEllipse(x,y,{x:SYD.luna.x,y:SYD.luna.y,
      rx:150,ry:120},-pad))return false;
    return true;
  }
  return false;
}
/* Signs never sit on harbour, parks, Martin Place plaza or
   the George St tram corridor (Mumbai cull lesson). */
function sydOnGreen(x,y){
  if(sydInWater(x,y,8))return true;
  if(sydInEllipse(x,y,SYD.hydePark,6))return true;
  if(sydInEllipse(x,y,SYD.botanic,6))return true;
  if(Math.abs(y-SYD.martinY)<34&&x>-190&&x<90)return true;
  if(Math.abs(x-SYD.georgeX)<27&&y<540&&y>-560)return true;
  if(sydInEllipse(x,y,{x:SYD.opera.x,y:SYD.opera.y,
    rx:205,ry:165},4))return true;
  return false;
}
function sydDistrict(x,y){
  if(sydInWater(x,y,0))return "harbour";
  if(y>1280)return "northshore";
  if(x<-620)return "barangaroo";
  if(x<-300&&y>170)return "rocks";
  if(y>360)return "quay";
  if(Math.abs(y-SYD.martinY)<75&&x>-220&&x<140)
    return "martin";
  if(x>260)return y<-240?"hyde":"macquarie";
  if(y<-640)return "south";
  return "cbd";
}
function sydArchetypeDistrict(x,y){
  var d=sydDistrict(x,y);
  if(d==="rocks"||d==="quay"||d==="martin"||
     d==="macquarie"||d==="cbd")return d;
  return "cbd";
}
function sydVisible(x,y,pad){
  var s=toScreen(x,y);
  return s[0]>-pad&&s[0]<W+pad&&s[1]>-pad&&s[1]<H+pad;
}
function sydPolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
}
function sydLineWorld(pts,color,lw,dash){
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
function sydRectWorld(cx,cy,w,h,ang,fill,stroke,lw){
  var c=Math.cos(ang||0),s=Math.sin(ang||0),pts=[];
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){
    pts.push([cx+(q[0]*w/2)*c-(q[1]*h/2)*s,
      cy+(q[0]*w/2)*s+(q[1]*h/2)*c]);
  });
  sydPolyWorld(pts,fill,stroke,lw);
  return pts;
}
function sydCurve(pts,steps){
  var out=[];
  for(var i=0;i<pts.length-1;i++){
    for(var j=0;j<steps;j++){
      var t=j/steps;
      out.push([pts[i][0]+(pts[i+1][0]-pts[i][0])*t,
        pts[i][1]+(pts[i+1][1]-pts[i][1])*t]);
    }
  }
  out.push(pts[pts.length-1]);
  return out;
}
function sydBlobPts(e,seed){
  var pts=[],n=28;
  for(var i=0;i<n;i++){
    var a=i/n*Math.PI*2;
    var w=0.88+detailHash(seed+i*7,seed*3+i)*0.24;
    pts.push([e.x+Math.cos(a)*e.rx*w,e.y+Math.sin(a)*e.ry*w]);
  }
  return pts;
}
/* Moreton Bay fig: broad dark crown, deep shade pool */
function sydFig(x,y,sc,seed){
  var s=toScreen(x,y);
  if(s[0]<-60||s[0]>W+60||s[1]<-60||s[1]>H+60)return;
  var u=Math.min(1,Math.max(0.42,sc)),h=detailHash(seed,x*0.1+y);
  ctx.fillStyle="rgba(0,0,0,.38)";
  ctx.beginPath();
  ctx.ellipse(s[0]+7*u,s[1]+4.6*u,15*u,5*u,0.6,0,7);ctx.fill();
  ctx.strokeStyle="rgba(58,48,38,.95)";
  ctx.lineWidth=Math.max(1.6,3*u);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(s[0],s[1]);
  ctx.lineTo(s[0]+1.6*u,s[1]-9*u);ctx.stroke();
  for(var i=0;i<7;i++){
    var a=i/7*Math.PI*2+h*2;
    var cx=s[0]+1.6*u+Math.cos(a)*8.6*u;
    var cy=s[1]-12*u+Math.sin(a)*4.6*u;
    ctx.fillStyle=i%2?"rgba(24,66,36,.97)":
      "rgba(32,84,44,.97)";
    ctx.beginPath();
    ctx.ellipse(cx,cy,(8+h*3.6)*u,(5.4+h*2)*u,a,0,7);ctx.fill();
  }
  ctx.fillStyle="rgba(74,128,66,.85)";
  ctx.beginPath();
  ctx.ellipse(s[0]-2*u,s[1]-15*u,7*u,4.2*u,-0.5,0,7);
  ctx.fill();
}
function sydPalm(x,y,sc,seed){
  var s=toScreen(x,y);
  if(s[0]<-50||s[0]>W+50||s[1]<-50||s[1]>H+50)return;
  var u=Math.min(1,Math.max(0.42,sc)),h=detailHash(seed,x+y);
  ctx.strokeStyle="rgba(92,74,52,.95)";
  ctx.lineWidth=Math.max(1.4,2.4*u);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(s[0],s[1]);
  ctx.quadraticCurveTo(s[0]+3*u,s[1]-9*u,s[0]+6*u,s[1]-16*u);
  ctx.stroke();
  for(var i=0;i<7;i++){
    var a=-0.4-i/7*Math.PI*1.15+h*0.4;
    ctx.strokeStyle=i%2?"rgba(34,110,58,.95)":
      "rgba(46,132,70,.95)";
    ctx.lineWidth=Math.max(1.2,2*u);
    ctx.beginPath();ctx.moveTo(s[0]+6*u,s[1]-16*u);
    ctx.quadraticCurveTo(
      s[0]+6*u+Math.cos(a)*10*u,s[1]-16*u+Math.sin(a)*7*u-4*u,
      s[0]+6*u+Math.cos(a)*16*u,s[1]-16*u+Math.sin(a)*11*u+3*u);
    ctx.stroke();
  }
}

/* ---- whole-city backdrop plate (bake once, LOD fade) ---- */
var sydBackdrop=null,sydBakeJob=null;
var sydBakeStats=newBakeStats();
function* buildSydneyBackdropGen(){
  var minX=-1250,maxX=1250,minY=-2400,maxY=2400,k=0.22;
  var c=document.createElement("canvas");
  c.width=Math.ceil((maxX-minX)*k);
  c.height=Math.ceil((maxY-minY)*k);
  var g=c.getContext("2d");
  function X(x){return (x-minX)*k;}
  function Y(y){return (maxY-y)*k;}
  function path(pts){g.beginPath();pts.forEach(function(p,i){
    if(i===0)g.moveTo(X(p[0]),Y(p[1]));
    else g.lineTo(X(p[0]),Y(p[1]));});}
  function hash(x,y){return detailHash(x*1.37,y*0.91);}
  function disc(x,y,r,fill,stroke){
    g.beginPath();g.arc(X(x),Y(y),r*k,0,7);
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=2*k;g.stroke();}
  }
  function rect(cx,cy,w,h,ang,fill,stroke){
    g.save();g.translate(X(cx),Y(cy));g.rotate(-(ang||0));
    if(fill){g.fillStyle=fill;g.fillRect(-w*k/2,-h*k/2,w*k,h*k);}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=2*k;
      g.strokeRect(-w*k/2,-h*k/2,w*k,h*k);}
    g.restore();
  }
  function blob(e,seed,fill,stroke){
    path(sydBlobPts(e,seed));g.closePath();
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=3*k;g.stroke();}
  }
  /* city ground: warm grey-green Sydney tone, matched by the
     detail layer ground in 07-render (seam tone match) */
  var lg=g.createLinearGradient(0,0,c.width,c.height);
  lg.addColorStop(0,"#4c5850");lg.addColorStop(0.55,"#46524c");
  lg.addColorStop(1,"#3e4a44");
  g.fillStyle=lg;g.fillRect(0,0,c.width,c.height);
  yield "ground";
  for(var pi=0;pi<52;pi++){
    var ph=hash(pi*47,23),py2=-2300+ph*4600;
    var px2=-1200+hash(pi,67)*2400;
    if(sydInWater(px2,py2,0))continue;
    g.fillStyle=ph>0.5?"rgba(214,196,160,.09)":
      "rgba(20,30,28,.13)";
    g.beginPath();
    g.ellipse(X(px2),Y(py2),(170+ph*300)*k,(110+ph*210)*k,
      ph*2.4,0,7);g.fill();
  }
  yield "tone patches";
  /* parks: Hyde Park, Botanic Garden, Domain green masses */
  [SYD.hydePark,SYD.botanic].forEach(function(p,qi){
    blob(p,31+qi*11,"rgba(36,92,50,.95)",null);
    blob({x:p.x,y:p.y,rx:p.rx*0.68,ry:p.ry*0.68},
      47+qi*7,"rgba(48,112,60,.85)",null);
    for(var t=0;t<34;t++){
      var th=hash(qi*91+t*13,t*7);
      var tx=p.x+(th-0.5)*p.rx*1.5;
      var ty=p.y+(hash(t,qi*31)-0.5)*p.ry*1.5;
      if(!sydInEllipse(tx,ty,p,-14))continue;
      g.fillStyle="rgba(22,60,34,.92)";
      g.beginPath();g.arc(X(tx),Y(ty),(10+th*13)*k,0,7);
      g.fill();
    }
  });
  /* Hyde Park fig avenues + Archibald-form fountain south */
  [-70,0,70].forEach(function(off){
    path([[SYD.hydePark.x+off,SYD.hydePark.y+250],
      [SYD.hydePark.x+off*0.7,SYD.hydePark.y-250]]);
    g.strokeStyle="rgba(216,204,176,.5)";g.lineWidth=9*k;
    g.stroke();
  });
  disc(SYD.hydePark.x,SYD.hydePark.y-120,26,"#7fb6c9",
    "rgba(240,250,252,.8)");
  yield "parks";
  /* district fabric: sandstone warm in Rocks/Macquarie,
     glass CBD, calmer north shore/south. Organic jitter,
     never on water/parks/plaza/tram corridor. */
  var roofs={cbd:["#8a8d88","#7a8288","#9a9484","#626a72"],
    rocks:["#b09a76","#9a8464","#c0aa84","#7a6a52"],
    quay:["#a89880","#8a7c66","#b8a888","#6e6252"],
    martin:["#b8a888","#a08c6c","#c8b898","#7d6c50"],
    macquarie:["#c2b294","#a89474","#d0c0a0","#8a7a5c"],
    barangaroo:["#7e8894","#6a7682","#8a929c","#5c6a74"],
    northshore:["#8a929c","#767e8c","#9aa2ac","#5e6874"],
    south:["#948a7a","#7e7466","#a49a88","#66605a"],
    hyde:["#8a8d88"],harbour:["#8a8d88"]};
  var distAng={cbd:1.6,rocks:0.4,quay:0.1,martin:0,
    macquarie:1.45,barangaroo:0.2,northshore:-0.3,south:0.3,
    hyde:0,harbour:0};
  var clearings=[SYD.opera,SYD.ausSquare,SYD.cathedral,
    SYD.towerEye,SYD.qvb,SYD.barangaroo,SYD.customs,SYD.mca,
    SYD.luna,SYD.central];
  for(var bx=-1220;bx<1240;bx+=46){
    for(var by=-2360;by<2360;by+=46){
      if(((by+2360)/46)%2===0)yield "fabric"; /* perf r1 slice cap */
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var wx=bx+fabricRowShift(by,46)+(hh-0.5)*17,wy=by+(h2-0.5)*17; /* r3 row stagger */
      if(sydInWater(wx,wy,14))continue;
      if(sydOnGreen(wx,wy))continue;
      if(hh<0.07)continue;
      var blocked=false;
      for(var ci=0;ci<clearings.length;ci++){
        if(Math.hypot(wx-clearings[ci].x,
           wy-clearings[ci].y)<150){blocked=true;break;}
      }
      if(blocked)continue;
      var dist=sydDistrict(wx,wy);
      if(hh>0.96&&fabricInCanopy(wx,wy)){
        fabricCanopyMass(g,X(wx),Y(wy),(12+h2*10)*k,hh);
        continue;
      }
      var pal=roofs[dist]||roofs.cbd;
      var bw=(32+h2*34+(hh>0.9?22:0))*k;
      var bh=(30+hh*28+(h2>0.9?18:0))*k;
      var fp=fabricParcelPlan(bx,by,46); /* blockers2 block plan */
      if(fp.skip)continue;
      bw*=fp.wMul;bh*=fp.hMul;wx+=fp.dx;wy+=fp.dy;
      g.save();
      if(fabricOnRoad(wx,wy))continue; /* r3: no parcel on a road */
      g.translate(X(wx),Y(wy));
      g.rotate(fabricStreetAngle(wx,wy,(distAng[dist]||0))); /* r3 street-aligned */
      g.globalAlpha=0.370+(h2-0.5)*0.04;
      g.fillStyle=fabricRoofPaint(pal,wx,wy,hh);
      g.fillRect(-bw/2,-bh/2,bw,bh);
      g.globalAlpha=1;
      g.fillStyle="rgba(30,36,34,.5)";
      g.fillRect(-bw/2,-1.6*k,bw,3.2*k);
      if(hh>0.6){
        g.fillStyle="rgba(255,226,165,"+(0.02+0.035*fabricValue(wx,wy))+")";
        g.fillRect(-bw/4,-bh/4,bw/3.4,bh/3.4);
      }
      g.restore();
    }
    yield "fabric";
  }
  yield "fabric done";
  /* harbour water: coves + main band, seawall, sparkle, boats */
  var wg=g.createLinearGradient(0,Y(1600),0,Y(-600));
  wg.addColorStop(0,"#14506e");wg.addColorStop(0.5,"#0f4562");
  wg.addColorStop(1,"#0a3550");
  [SYD.sydneyCove,SYD.farmCove,SYD.darling,SYD.woolloo]
  .forEach(function(e,ei){
    blob(e,61+ei*13,null,null);
    g.fillStyle=wg;g.fill();
    blob(e,61+ei*13,null,"rgba(222,210,184,.65)");
  });
  /* main harbour band north of the quay line */
  path([[-1080,940],[1120,940],[1120,2400],[-1080,2400]]);
  g.closePath();g.fillStyle=wg;g.fill();
  /* north shore + Luna point + Opera point land back over */
  blob(SYD.northShore,97,"#46524c",null);
  blob({x:SYD.luna.x,y:SYD.luna.y,rx:150,ry:120},83,
    "#4a554e","rgba(222,210,184,.6)");
  blob({x:SYD.opera.x,y:SYD.opera.y,rx:205,ry:165},71,
    "#55604f","rgba(222,210,184,.7)");
  /* R2 P0-2: Bennelong Point joins East Circular Quay:
     land causeway south, never a detached island */
  path([[536,800],[684,800],[646,500],[498,500]]);
  g.closePath();g.fillStyle="#55604f";g.fill();
  g.strokeStyle="rgba(222,210,184,.7)";g.lineWidth=3*k;
  g.stroke();
  path([[560,788],[662,788],[632,512],[522,512]]);
  g.closePath();g.fillStyle="#6a7260";g.fill();
  /* re-lay fabric hint on north shore */
  for(var nb=0;nb<70;nb++){
    var nh=hash(nb*31,17);
    var nx=SYD.northSydney.x+(nh-0.5)*1300;
    var ny=SYD.northSydney.y+(hash(nb,29)-0.5)*520;
    if(!sydInEllipse(nx,ny,SYD.northShore,-40))continue;
    if(Math.hypot(nx-SYD.northSydney.x,
       ny-SYD.northSydney.y)<190)continue;
    rect(nx,ny,34+nh*44,26+nh*34,nh*0.7,
      nb%3?"#7e8894":"#948e86",null);
  }
  for(var bs=0;bs<30;bs++){
    var bh2=hash(bs*37,91),bx2=-1000+bh2*2050;
    var by3=1020+hash(bs,53)*620;
    if(!sydInWater(bx2,by3,10))continue;
    g.strokeStyle="rgba(190,228,248,.28)";g.lineWidth=2.4*k;
    g.beginPath();g.moveTo(X(bx2),Y(by3));
    g.lineTo(X(bx2+80+bh2*110),Y(by3+8));g.stroke();
    if(bs%4===0)rect(bx2+36,by3+30,48,11,0.1,"#e6ecf0",
      "rgba(30,60,80,.7)");
  }
  yield "harbour";
  /* arterials + George St spine + bridge approaches */
  var arterials=[
    [[SYD.georgeX,520],[SYD.georgeX,-560]],       /* George St */
    [[-560,760],[-700,200],[-620,-500]],           /* west edge */
    [[120,420],[60,-200],[40,-800]],               /* Elizabeth */
    [[-420,-240],[60,-260],[420,-430]],            /* King east */
    [[SYD.bridgeS.x,SYD.bridgeS.y],[-420,300],[-300,-100]],
    [[SYD.bridgeN.x,SYD.bridgeN.y],[-200,1900],[60,2200]],
    [[-240,-560],[-180,-1100],[-150,-1480]]];      /* to Central */
  arterials.forEach(function(r,ri){
    path(sydCurve(r,10));
    g.strokeStyle=ri===0?"rgba(216,204,176,.35)":
      "rgba(255,214,150,.08)";
    g.lineWidth=(ri===0?40:30)*k;g.lineJoin="round";g.stroke();
    path(sydCurve(r,10));
    g.strokeStyle=ri===0?"#6a6258":"#363c3e";
    g.lineWidth=(ri===0?30:15)*k;g.stroke();
    if(ri===0){
      [-6,6].forEach(function(off){
        path([[SYD.georgeX+off,520],[SYD.georgeX+off,-560]]);
        g.strokeStyle="rgba(230,238,246,.8)";
        g.lineWidth=2.2*k;g.stroke();
      });
    }else{
      path(sydCurve(r,10));
      g.strokeStyle="rgba(240,240,230,.3)";
      g.lineWidth=1.8*k;g.setLineDash([9*k,9*k]);
      g.stroke();g.setLineDash([]);
    }
  });
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b],major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#3f4648":"#3a4142";
      g.lineWidth=(major?10:6.5)*k;g.lineCap="round";g.stroke();
    });
  }
  yield "roads";
  /* Circular Quay: finger wharves 2-6 + Cahill viaduct band */
  for(var wi=0;wi<5;wi++){
    var wx2=-300+wi*118;
    rect(wx2,585,64,150,0.06,"#5c6468",
      "rgba(232,240,246,.8)");
    rect(wx2,600,44,112,0.06,"#78828a",null);
    rect(wx2,668,30,26,0.06,"#e8eef2",null);
  }
  rect(-60,478,760,34,0.02,"#4a5054","rgba(222,210,184,.6)");
  rect(-60,478,760,15,0.02,"#30363a",null);
  for(var vp=0;vp<9;vp++)
    rect(-400+vp*86,452,12,20,0,"#3a4044",null);
  yield "quay";
  /* Martin Place plaza + Cenotaph + GPO clock tower */
  /* R2 P0-3: Martin Place pedestrian axis, pale granite
     band George-to-Macquarie, Cenotaph on axis, GPO block */
  rect(-50,SYD.martinY,340,72,0,"#8a7c66",
    "rgba(240,228,200,.75)");
  rect(-50,SYD.martinY,316,46,0,"#c2b096",null);
  rect(-50,SYD.martinY,316,14,0,"#d3c2a4",null);
  rect(-90,SYD.martinY,40,22,0,"#e2d4b4",
    "rgba(90,74,50,.9)");
  rect(58,SYD.martinY+58,86,52,0,"#b3a284",
    "rgba(245,232,205,.92)");
  rect(58,SYD.martinY+58,64,34,0,"#9a8a70",null);
  rect(58,SYD.martinY+58,30,30,0,"#c2b294",
    "rgba(245,232,205,.95)");
  disc(58,SYD.martinY+58,12,"#f7f1de","rgba(74,63,44,.95)");
  yield "martin";
  /* ---- landmark plans (in scene, never markers) ---- */
  /* Opera House-form: podium + two generic shell fans.
     Shells are pointed sails, cream tile, rib lines. */
  var op=SYD.opera;
  /* bake matches scene plan proportions (no slab ghost) */
  path([[op.x-104,op.y-78],[op.x+104,op.y-62],
    [op.x+76,op.y+86],[op.x+18,op.y+108],[op.x-62,op.y+92]]);
  g.closePath();g.fillStyle="#a89880";g.fill();
  g.strokeStyle="rgba(245,236,214,.9)";g.lineWidth=3*k;
  g.stroke();
  path([[op.x-84,op.y-58],[op.x+84,op.y-44],
    [op.x+60,op.y+68],[op.x+12,op.y+86],[op.x-46,op.y+72]]);
  g.closePath();g.fillStyle="#b8a888";g.fill();
  [-44,42].forEach(function(off,hi){
    [1,0.78,0.55].forEach(function(sf,si){
      var cx3=op.x+off+(si-1)*12,cy3=op.y-22+si*26;
      var hw=38*sf,hh3=108*sf;
      g.beginPath();
      g.moveTo(X(cx3-hw),Y(cy3));
      g.quadraticCurveTo(X(cx3-hw*0.55),Y(cy3+hh3*0.72),
        X(cx3+hw*0.18),Y(cy3+hh3));
      g.quadraticCurveTo(X(cx3+hw*0.72),Y(cy3+hh3*0.55),
        X(cx3+hw),Y(cy3));
      g.closePath();
      g.fillStyle=si===0?"#fbf7ec":(si===1?"#f4eedd":"#e9dfc8");
      g.fill();
      g.strokeStyle="rgba(120,104,78,.9)";
      g.lineWidth=2.6*k;g.stroke();
      for(var rib=-2;rib<=2;rib++){
        g.beginPath();
        g.moveTo(X(cx3+rib*hw*0.34),Y(cy3+4));
        g.quadraticCurveTo(
          X(cx3+rib*hw*0.3),Y(cy3+hh3*0.6),
          X(cx3+hw*0.18+rib*3),Y(cy3+hh3-6));
        g.strokeStyle="rgba(150,132,102,.55)";
        g.lineWidth=1.8*k;g.stroke();
      }
      /* glass mouth under the largest shell */
      if(si===0){
        g.beginPath();
        g.moveTo(X(cx3-hw*0.62),Y(cy3+2));
        g.quadraticCurveTo(X(cx3),Y(cy3+hh3*0.34),
          X(cx3+hw*0.62),Y(cy3+2));
        g.closePath();g.fillStyle="rgba(70,110,130,.9)";
        g.fill();
      }
    });
  });
  yield "opera";
  /* Harbour Bridge-form: steel arch + deck + hangers + pylons */
  var bS=SYD.bridgeS,bN=SYD.bridgeN;
  var bdx=bN.x-bS.x,bdy=bN.y-bS.y;
  var blen=Math.hypot(bdx,bdy),bux=bdx/blen,buy=bdy/blen;
  var bpx=-buy,bpy=bux;
  /* deck */
  path([[bS.x,bS.y],[bN.x,bN.y]]);
  g.strokeStyle="rgba(240,246,250,.9)";g.lineWidth=30*k;
  g.lineCap="round";g.stroke();
  path([[bS.x,bS.y],[bN.x,bN.y]]);
  g.strokeStyle="#333a3e";g.lineWidth=19*k;g.stroke();
  path([[bS.x,bS.y],[bN.x,bN.y]]);
  g.strokeStyle="rgba(244,214,120,.75)";g.lineWidth=2.4*k;
  g.setLineDash([12*k,12*k]);g.stroke();g.setLineDash([]);
  /* arch ribs offset both sides, peak mid-span */
  [-30,30].forEach(function(off){
    var pts=[];
    for(var ai=0;ai<=20;ai++){
      var f=ai/20;
      var lift=Math.sin(f*Math.PI)*150;
      pts.push([bS.x+bdx*f+bpx*(off+lift*0.32),
        bS.y+bdy*f+bpy*(off+lift*0.32)+lift*0.55]);
    }
    path(pts);
    g.strokeStyle="#5a6a74";g.lineWidth=9*k;
    g.lineJoin="round";g.stroke();
    path(pts);
    g.strokeStyle="rgba(232,242,248,.9)";g.lineWidth=3*k;
    g.stroke();
  });
  for(var hi2=1;hi2<10;hi2++){
    var f2=hi2/10;
    var lift2=Math.sin(f2*Math.PI)*150;
    var dx2=bS.x+bdx*f2,dy2=bS.y+bdy*f2;
    path([[dx2,dy2],
      [dx2+bpx*lift2*0.32,dy2+bpy*lift2*0.32+lift2*0.55]]);
    g.strokeStyle="rgba(190,208,220,.75)";g.lineWidth=2.4*k;
    g.stroke();
  }
  [bS,bN].forEach(function(pylon){
    [-44,44].forEach(function(off){
      rect(pylon.x+bpx*off,pylon.y+bpy*off,42,42,0.4,
        "#b8a888","rgba(245,236,214,.9)");
      rect(pylon.x+bpx*off,pylon.y+bpy*off,26,26,0.4,
        "#9a8a70",null);
    });
  });
  yield "bridge";
  /* Luna Park-form entrance arch + twin towers (generic) */
  var lu=SYD.luna;
  rect(lu.x,lu.y,150,86,0.15,"#7a5a48",
    "rgba(245,230,200,.85)");
  [-58,58].forEach(function(off){
    disc(lu.x+off,lu.y+34,24,"#c8b898",
      "rgba(90,74,50,.9)");
    disc(lu.x+off,lu.y+34,9,"#8a2f2f",null);
  });
  g.beginPath();
  g.arc(X(lu.x),Y(lu.y+6),52*k,Math.PI,0);
  g.strokeStyle="#e8dcc0";g.lineWidth=8*k;g.stroke();
  disc(lu.x,lu.y+62,10,"#f2c14e","rgba(90,74,50,.9)");
  /* North Sydney towers cluster */
  [[-90,70,62],[10,110,54],[95,30,48],[-40,-40,58],
   [70,-80,44],[-130,-20,42]].forEach(function(tw,i3){
    rect(SYD.northSydney.x+tw[0],SYD.northSydney.y+tw[1],
      tw[2],tw[2],0.12*i3,i3%2?"#6a7682":"#7e8894",
      "rgba(225,238,248,.75)");
    disc(SYD.northSydney.x+tw[0],SYD.northSydney.y+tw[1],6,
      "#dfe9f2",null);
  });
  yield "north shore";
  /* Barangaroo petal tower + International towers west */
  var ba=SYD.barangaroo;
  disc(ba.x,ba.y,44,"#7e8894","rgba(232,242,248,.9)");
  disc(ba.x,ba.y,17,"#a7b4be",null);
  for(var pt2=0;pt2<6;pt2++){
    var pa2=pt2/6*Math.PI*2;
    path([[ba.x,ba.y],
      [ba.x+Math.cos(pa2)*56,ba.y+Math.sin(pa2)*56]]);
    g.strokeStyle="rgba(240,248,252,.7)";g.lineWidth=2.4*k;
    g.stroke();
  }
  [[-90,-150],[70,-190],[-30,-300]].forEach(function(off,i4){
    rect(ba.x+off[0],ba.y+off[1],66,52,0.2*i4,"#6e7a84",
      "rgba(225,238,248,.8)");
  });
  /* Australia Square circular tower + plaza in-graph */
  /* R2 P0-3: tower footprint only (was 54m target disc
     swallowing George St); radial mullions, plaza ring */
  disc(SYD.ausSquare.x,SYD.ausSquare.y,34,"#8a7c66",
    "rgba(240,228,200,.55)");
  disc(SYD.ausSquare.x,SYD.ausSquare.y,24,"#7e8894",
    "rgba(240,248,252,.92)");
  for(var aqm=0;aqm<12;aqm++){
    var aqa=aqm/12*Math.PI*2;
    path([[SYD.ausSquare.x,SYD.ausSquare.y],
      [SYD.ausSquare.x+Math.cos(aqa)*24,
       SYD.ausSquare.y+Math.sin(aqa)*24]]);
    g.strokeStyle="rgba(220,234,244,.75)";
    g.lineWidth=2*k;g.stroke();}
  disc(SYD.ausSquare.x,SYD.ausSquare.y,6,"#c3d2de",null);
  /* Cathedral twin spires + nave, Hyde Park east edge */
  var ca=SYD.cathedral;
  rect(ca.x,ca.y,74,150,0.08,"#a8906c",
    "rgba(245,236,214,.9)");
  rect(ca.x,ca.y,48,112,0.08,"#8a7452",null);
  [-24,24].forEach(function(off){
    rect(ca.x+off,ca.y+66,30,30,0.08,"#b8a078",
      "rgba(245,236,214,.95)");
    disc(ca.x+off,ca.y+66,8,"#e8dcc0",
      "rgba(90,74,50,.9)");
  });
  /* Customs House + MCA quay blocks */
  rect(SYD.customs.x,SYD.customs.y,110,64,0.05,"#b8a888",
    "rgba(245,236,214,.9)");
  rect(SYD.customs.x,SYD.customs.y,82,40,0.05,"#9a8a70",null);
  disc(SYD.customs.x,SYD.customs.y,12,"#5c6a72",
    "rgba(238,243,248,.9)");
  /* R2 P0-1: MCA sandstone block, small muted accents
     (was giant red/blue slab at intro-mid) */
  rect(SYD.mca.x,SYD.mca.y,82,58,0.12,"#c8bfae",
    "rgba(245,240,228,.9)");
  rect(SYD.mca.x-20,SYD.mca.y+8,30,32,0.12,"#a88a76",null);
  rect(SYD.mca.x+22,SYD.mca.y-6,26,28,0.12,"#7d8b94",null);
  rect(SYD.mca.x,SYD.mca.y,58,34,0.12,"#b3a68f",null);
  yield "in-graph heroes";
  /* Sydney Tower-form turret + shaft south, QVB dome,
     Town Hall clock, Central clock tower */
  var te=SYD.towerEye;
  /* R2 P0-1: turret, not compass target: gold drum with
     window band segments, small cap */
  disc(te.x,te.y,25,"#c9a86a","rgba(255,244,214,.95)");
  for(var tws=0;tws<10;tws++){
    var twa=tws/10*Math.PI*2;
    disc(te.x+Math.cos(twa)*17,te.y+Math.sin(twa)*17,4.5,
      "#7a5c34",null);}
  disc(te.x,te.y,8,"#f4e2b8",null);
  path([[te.x,te.y],[te.x+8,te.y+120]]);
  g.strokeStyle="#e8dcc0";g.lineWidth=5*k;g.lineCap="round";
  g.stroke();
  disc(te.x+8,te.y+126,6,"#fff6da",null);
  rect(SYD.qvb.x,SYD.qvb.y,150,58,0.1,"#b8a888",
    "rgba(245,236,214,.9)");
  disc(SYD.qvb.x,SYD.qvb.y,24,"#5c6a72",
    "rgba(238,243,248,.92)");
  disc(SYD.qvb.x,SYD.qvb.y,7,"#8a99a6",null);
  [-56,56].forEach(function(off){
    disc(SYD.qvb.x+off,SYD.qvb.y,15,"#6a7a84",
      "rgba(238,243,248,.85)");});
  rect(SYD.townHall.x,SYD.townHall.y,96,60,0.08,"#a8906c",
    "rgba(245,236,214,.88)");
  disc(SYD.townHall.x+30,SYD.townHall.y,15,"#f7f1de",
    "rgba(74,63,44,.92)");
  rect(SYD.central.x,SYD.central.y,210,72,0.05,"#9a8464",
    "rgba(245,236,214,.88)");
  disc(SYD.central.x-60,SYD.central.y,17,"#f7f1de",
    "rgba(74,63,44,.92)");
  yield "south heroes";
  sydBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  sydBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return sydBackdrop;
}
function scheduleSydneyBackdrop(){
  if(sydBackdrop||sydBakeJob)return sydBackdrop;
  var job={gen:buildSydneyBackdropGen(),cancelled:false};
  sydBakeJob=job;
  sydBakeStats=newBakeStats();
  runBakeJob(job,sydBakeStats,{budgetMs:6,startSync:true,
    isCurrent:function(){return sydBakeJob===job;},
    onDone:function(){sydBakeJob=null;},
    onError:function(){sydBakeJob=null;}});
  return sydBackdrop;
}
function freeSydneyBackdrop(){
  if(sydBakeJob){sydBakeJob.cancelled=true;sydBakeJob=null;}
  if(sydBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(sydBackdrop.canvas);
    sydBackdrop=null;sydBakeStats=newBakeStats();
  }
}
function drawSydneyBackdrop(){
  if(!isSydneyTheme()){freeSydneyBackdrop();return false;}
  var bd=sydBackdrop||scheduleSydneyBackdrop();
  if(!bd)return false;
  var sc=viewScale(),k=bd.k;
  var cs=Math.cos(camPhi),sn=Math.sin(camPhi);
  var ox=bd.minX-cam.x-camOffX-camBiasX;
  var oy=cam.y+camOffY+camBiasY-bd.maxY;
  ctx.setTransform(DPR*sc/k*cs,DPR*sc/k*sn,-DPR*sc/k*sn,
    DPR*sc/k*cs,DPR*(W/2+sc*(ox*cs-oy*sn)),
    DPR*(anchorY()+sc*(ox*sn+oy*cs)));
  var img=bd.canvas,corners=[[0,0],[W,0],[0,H],[W,H]];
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
  var alpha=G?topviewLod(sc).backdrop:1; /* to9-intro: shared LOD table, all cities */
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

/* ---- gameplay ground: harbour + wharves, George St tram
   spine, Martin Place, parks. Crisp over backdrop. ---- */
function drawSydneyGround(sc){
  if(!isSydneyTheme()||sc<0.4)return;
  ctx.save();
  ctx.globalAlpha=topviewLod(sc).shoreDetail; /* to9-intro: no 0.55 floor pop */
  if(sydVisible(0,900,2200)){
    [SYD.sydneyCove,SYD.farmCove,SYD.darling,SYD.woolloo]
    .forEach(function(e,ei){
      sydPolyWorld(sydBlobPts(e,61+ei*13),
        "rgba(15,69,98,.97)","rgba(222,210,184,.6)",
        Math.max(1,1.6*sc));
    });
    sydPolyWorld([[-1080,940],[1120,940],[1120,2400],
      [-1080,2400]],"rgba(18,76,106,.97)",null);
    sydPolyWorld(sydBlobPts(SYD.northShore,97),
      "rgba(70,82,76,.98)",null);
    sydPolyWorld(sydBlobPts({x:SYD.luna.x,y:SYD.luna.y,
      rx:150,ry:120},83),"rgba(74,85,78,.98)",
      "rgba(222,210,184,.6)",Math.max(1,1.5*sc));
    sydPolyWorld(sydBlobPts({x:SYD.opera.x,y:SYD.opera.y,
      rx:205,ry:165},71),"rgba(85,96,79,.98)",
      "rgba(222,210,184,.7)",Math.max(1,1.6*sc));
    /* R2 P0-2: causeway joins Bennelong Point to the quay */
    sydPolyWorld([[536,800],[684,800],[646,500],[498,500]],
      "rgba(85,96,79,.98)","rgba(222,210,184,.7)",
      Math.max(1,1.6*sc));
    sydPolyWorld([[560,788],[662,788],[632,512],[522,512]],
      "rgba(106,114,96,.98)",null);
    /* harbour sparkle + moored boats */
    var pulse=0.7+0.3*Math.sin(performance.now()/1100);
    for(var bs=0;bs<10;bs++){
      var bx=-900+bs*200+detailHash(bs,7)*80;
      var by=1080+(bs%3)*190;
      if(!sydVisible(bx,by,340)||!sydInWater(bx,by,10))
        continue;
      ctx.strokeStyle="rgba(200,232,248,"+(0.4*pulse)+")";
      ctx.lineWidth=Math.max(1,1.6*sc);ctx.lineCap="round";
      var s=toScreen(bx,by);
      ctx.beginPath();
      ctx.moveTo(s[0]-22*sc,s[1]);
      ctx.lineTo(s[0]+22*sc,s[1]+3*sc);ctx.stroke();
    }
    /* finger wharves + Cahill viaduct */
    for(var wi=0;wi<5;wi++){
      var wx2=-300+wi*118;
      if(!sydVisible(wx2,585,420))continue;
      sydRectWorld(wx2,585,64,150,0.06,
        ["#5c6468","#6a6258","#54626c","#66584c","#5c6468"][wi],
        "rgba(232,240,246,.8)",Math.max(1,1.4*sc));
      sydRectWorld(wx2,600,44,112,0.06,
        ["#78828a","#8a7c66","#6e7f8c","#7d6c58","#78828a"][wi],
        null);
      sydRectWorld(wx2,668,30,26,0.06,"#e8eef2",null);
    }
    sydRectWorld(-60,478,760,34,0.02,"#4a5054",
      "rgba(222,210,184,.6)",Math.max(1,1.4*sc));
    sydRectWorld(-60,478,760,15,0.02,"#30363a",null);
  }
  /* George Street spine: granite, double track + centre
     rail, tramway double yellow, stops, bollards */
  if(sydVisible(SYD.georgeX,0,900)){
    sydRectWorld(SYD.georgeX,-10,52,1080,0,"#6a6258",
      "rgba(222,210,184,.55)",Math.max(1,1.4*sc));
    sydRectWorld(SYD.georgeX,-10,40,1080,0,"#756b5e",null);
    [-7,7].forEach(function(off){
      sydLineWorld([[SYD.georgeX+off,520],
        [SYD.georgeX+off,-560]],
        "rgba(232,240,246,.9)",Math.max(1.2,2.2*sc));
    });
    sydLineWorld([[SYD.georgeX,520],[SYD.georgeX,-560]],
      "rgba(180,190,200,.7)",Math.max(1,1.4*sc),
      [8*sc,8*sc]);
    [-24,24].forEach(function(off){
      sydLineWorld([[SYD.georgeX+off,520],
        [SYD.georgeX+off,-560]],
        "rgba(244,214,120,.85)",Math.max(1.2,2*sc));
    });
    [360,120,-140,-380].forEach(function(sy){
      sydRectWorld(SYD.georgeX,sy,34,54,0,"#8a7c66",
        "rgba(240,228,200,.8)",Math.max(1,1.3*sc));
      sydRectWorld(SYD.georgeX,sy,24,40,0,"#5c6a72",null);
    });
    for(var bo=0;bo<12;bo++){
      var byy=480-bo*86;
      [-28,28].forEach(function(off){
        var bs2=toScreen(SYD.georgeX+off,byy);
        ctx.fillStyle="#2c3138";ctx.beginPath();
        ctx.arc(bs2[0],bs2[1],Math.max(1.6,3*sc),0,7);
        ctx.fill();
      });
    }
  }
  /* Martin Place plaza */
  if(sydVisible(-50,SYD.martinY,700)){
    sydRectWorld(-50,SYD.martinY,340,72,0,"#8a7c66",
      "rgba(240,228,200,.75)",Math.max(1,1.4*sc));
    sydRectWorld(-50,SYD.martinY,316,46,0,"#c2b096",null);
    sydRectWorld(-50,SYD.martinY,316,14,0,"#d3c2a4",null);
    for(var mp=0;mp<7;mp++)
      sydFig(-170+mp*42,SYD.martinY+38,sc,mp*13+5);
  }
  [SYD.hydePark,SYD.botanic].forEach(function(p,qi){
    if(!sydVisible(p.x,p.y,900))return;
    sydPolyWorld(sydBlobPts(p,31+qi*11),
      "rgba(36,92,50,.97)","rgba(18,36,24,.9)",
      Math.max(1.2,2*sc));
    for(var t=0;t<12;t++){
      var ta=t/12*Math.PI*2+qi;
      sydFig(p.x+Math.cos(ta)*p.rx*0.62,
        p.y+Math.sin(ta)*p.ry*0.62,sc,qi*31+t*7);
    }
    if(qi===1)for(var pm=0;pm<6;pm++)
      sydPalm(p.x-140+pm*52,p.y+210,sc,pm*17+3);
  });
  ctx.restore();
}

/* ---- landmark scene (true form, true site, opaque, no
   labels). Screen-px cap: u floor 0.34, cap 1.0. ---- */
function sydLandmarkScale(sc){
  return Math.min(1.0,Math.max(0.34,sc*1.35));
}
function drawSydneyScene(sc){
  if(!isSydneyTheme())return;
  var u=sydLandmarkScale(sc);
  /* Opera House-form in plan: stepped harbour-point podium
     (proportionate ~190x150m, was a 300x240m slab) with paving
     joints + terrace edges, two generic shell fans on top */
  if(sydVisible(SYD.opera.x,SYD.opera.y,1100)){
    var op=SYD.opera;
    sydPolyWorld([[op.x-104,op.y-78],[op.x+104,op.y-62],
      [op.x+76,op.y+86],[op.x+18,op.y+108],[op.x-62,op.y+92]],
      "#a89880","rgba(245,236,214,.92)",Math.max(1.2,2*sc));
    sydPolyWorld([[op.x-84,op.y-58],[op.x+84,op.y-44],
      [op.x+60,op.y+68],[op.x+12,op.y+86],[op.x-46,op.y+72]],
      "#b8a888",null);
    for(var pj2=-3;pj2<=3;pj2++) /* podium paving joints */
      sydLineWorld([[op.x+pj2*26,op.y-66],[op.x+pj2*20,op.y+82]],
        "rgba(90,76,56,.4)",Math.max(1,1.4*sc));
    /* R2 P0-2: two halls + smaller western shell, white
       fans oriented NE (apex offset east), stepped podium */
    [[-82,0.52],[-44,1],[42,1]].forEach(function(hall){
      var off=hall[0];
      [1,0.78,0.55].forEach(function(sf0,si){
        var sf=sf0*hall[1];
        var cx=op.x+off+(si-1)*12,cy=op.y-22+si*26;
        var hw=38*sf,hh=108*sf;
        var a=toScreen(cx-hw,cy),b=toScreen(cx+hw,cy);
        var apex=toScreen(cx+hw*0.18,cy+hh);
        var c1=toScreen(cx-hw*0.55,cy+hh*0.72);
        var c2=toScreen(cx+hw*0.72,cy+hh*0.55);
        ctx.beginPath();
        ctx.moveTo(a[0],a[1]);
        ctx.quadraticCurveTo(c1[0],c1[1],apex[0],apex[1]);
        ctx.quadraticCurveTo(c2[0],c2[1],b[0],b[1]);
        ctx.closePath();
        ctx.fillStyle=si===0?"#fbf7ec":
          (si===1?"#f4eedd":"#e9dfc8");
        ctx.fill();
        ctx.strokeStyle="rgba(120,104,78,.92)";
        ctx.lineWidth=Math.max(1.3,2*u);ctx.stroke();
        for(var rib=-2;rib<=2;rib++){
          var r0=toScreen(cx+rib*hw*0.34,cy+4);
          var r1=toScreen(cx+rib*hw*0.3,cy+hh*0.6);
          ctx.beginPath();ctx.moveTo(r0[0],r0[1]);
          ctx.quadraticCurveTo(r1[0],r1[1],
            apex[0]+rib*2*u,apex[1]+4*u);
          ctx.strokeStyle="rgba(150,132,102,.55)";
          ctx.lineWidth=Math.max(1,1.3*u);ctx.stroke();
        }
        if(si===0){
          var m0=toScreen(cx-hw*0.62,cy+2);
          var m1=toScreen(cx,cy+hh*0.34);
          var m2=toScreen(cx+hw*0.62,cy+2);
          ctx.beginPath();ctx.moveTo(m0[0],m0[1]);
          ctx.quadraticCurveTo(m1[0],m1[1],m2[0],m2[1]);
          ctx.closePath();
          ctx.fillStyle="rgba(70,110,130,.92)";ctx.fill();
        }
      });
    });
    /* monumental steps south */
    for(var stp=0;stp<4;stp++)
      sydLineWorld([[op.x-80+stp*7,op.y-84-stp*9],
        [op.x+80-stp*7,op.y-72-stp*9]],
        "rgba(245,236,214,.7)",Math.max(1.2,2*sc));
    drawLandmarkLabel(op.x,op.y,"OPERA HOUSE",sc,64);
  }
  /* Harbour Bridge-form: arch, deck, hangers, pylons */
  if(sydVisible(-460,1160,1300)){
    var bS=SYD.bridgeS,bN=SYD.bridgeN;
    var bdx=bN.x-bS.x,bdy=bN.y-bS.y;
    var blen=Math.hypot(bdx,bdy),bux=bdx/blen,buy=bdy/blen;
    var bpx=-buy,bpy=bux;
    sydLineWorld([[bS.x,bS.y],[bN.x,bN.y]],
      "rgba(240,246,250,.92)",Math.max(3,30*sc));
    sydLineWorld([[bS.x,bS.y],[bN.x,bN.y]],
      "#333a3e",Math.max(2,19*sc));
    sydLineWorld([[bS.x,bS.y],[bN.x,bN.y]],
      "rgba(244,214,120,.8)",Math.max(1,2.4*sc),
      [12*sc,12*sc]);
    [-30,30].forEach(function(off){
      var pts=[];
      for(var ai=0;ai<=20;ai++){
        var f=ai/20,lift=Math.sin(f*Math.PI)*150;
        pts.push([bS.x+bdx*f+bpx*(off+lift*0.32),
          bS.y+bdy*f+bpy*(off+lift*0.32)+lift*0.55]);
      }
      sydLineWorld(pts,"#5a6a74",Math.max(2,9*sc));
      sydLineWorld(pts,"rgba(232,242,248,.92)",
        Math.max(1.2,3*sc));
    });
    for(var hi=1;hi<10;hi++){
      var f2=hi/10,lift2=Math.sin(f2*Math.PI)*150;
      var dx=bS.x+bdx*f2,dy=bS.y+bdy*f2;
      sydLineWorld([[dx,dy],
        [dx+bpx*lift2*0.32,dy+bpy*lift2*0.32+lift2*0.55]],
        "rgba(190,208,220,.8)",Math.max(1,2.4*sc));
    }
    [bS,bN].forEach(function(pylon){
      [-44,44].forEach(function(off){
        sydRectWorld(pylon.x+bpx*off,pylon.y+bpy*off,42,42,
          0.4,"#b8a888","rgba(245,236,214,.92)",
          Math.max(1.2,1.8*sc));
        sydRectWorld(pylon.x+bpx*off,pylon.y+bpy*off,26,26,
          0.4,"#9a8a70",null);
      });
    });
  }
  /* Luna arch + North Sydney towers */
  if(sydVisible(SYD.luna.x,SYD.luna.y,900)){
    var lu=SYD.luna;
    sydRectWorld(lu.x,lu.y,150,86,0.15,"#7a5a48",
      "rgba(245,230,200,.88)",Math.max(1.2,1.8*sc));
    [-58,58].forEach(function(off){
      var ts=toScreen(lu.x+off,lu.y+34);
      ctx.fillStyle="#c8b898";ctx.beginPath();
      ctx.arc(ts[0],ts[1],Math.max(4,17*u),0,7);ctx.fill();
      ctx.strokeStyle="rgba(90,74,50,.92)";
      ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
      ctx.fillStyle="#8a2f2f";ctx.beginPath();
      ctx.arc(ts[0],ts[1],Math.max(2,6*u),0,7);ctx.fill();
    });
    var ls=toScreen(lu.x,lu.y+6);
    ctx.beginPath();
    ctx.arc(ls[0],ls[1],Math.max(10,38*u),Math.PI,0);
    ctx.strokeStyle="#e8dcc0";
    ctx.lineWidth=Math.max(2.4,6*u);ctx.stroke();
  }
  if(sydVisible(SYD.northSydney.x,SYD.northSydney.y,950)){
    [[-90,70,62],[10,110,54],[95,30,48],[-40,-40,58],
     [70,-80,44],[-130,-20,42]].forEach(function(tw,i3){
      sydRectWorld(SYD.northSydney.x+tw[0],
        SYD.northSydney.y+tw[1],tw[2],tw[2],0.12*i3,
        i3%2?"#6a7682":"#7e8894","rgba(225,238,248,.8)",
        Math.max(1.2,1.8*sc));
    });
  }
  /* Barangaroo petal tower */
  if(sydVisible(SYD.barangaroo.x,SYD.barangaroo.y,900)){
    var ba=SYD.barangaroo,bs3=toScreen(ba.x,ba.y);
    [[34,"#7e8894"],[13,"#a7b4be"]]
    .forEach(function(ring){
      ctx.fillStyle=ring[1];ctx.beginPath();
      ctx.arc(bs3[0],bs3[1],ring[0]*u,0,7);ctx.fill();
      ctx.strokeStyle="rgba(240,248,252,.9)";
      ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
    });
    for(var pt2=0;pt2<6;pt2++){
      var pa2=pt2/6*Math.PI*2;
      ctx.strokeStyle="rgba(240,248,252,.7)";
      ctx.lineWidth=Math.max(1,1.5*u);ctx.beginPath();
      ctx.moveTo(bs3[0],bs3[1]);
      ctx.lineTo(bs3[0]+Math.cos(pa2)*34*u,
        bs3[1]+Math.sin(pa2)*34*u);ctx.stroke();
    }
  }
  /* Australia Square round tower + plaza */
  if(sydVisible(SYD.ausSquare.x,SYD.ausSquare.y,750)){
    var aq=toScreen(SYD.ausSquare.x,SYD.ausSquare.y);
    ctx.fillStyle="rgba(138,124,102,.9)";ctx.beginPath();
    ctx.arc(aq[0],aq[1],Math.max(6,30*u),0,7);ctx.fill();
    ctx.fillStyle="#7e8894";ctx.beginPath();
    ctx.arc(aq[0],aq[1],Math.max(5,21*u),0,7);ctx.fill();
    ctx.strokeStyle="rgba(240,248,252,.92)";
    ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
    for(var aqm2=0;aqm2<12;aqm2++){
      var aqa2=aqm2/12*Math.PI*2;
      ctx.strokeStyle="rgba(220,234,244,.8)";
      ctx.lineWidth=Math.max(1,1.4*u);ctx.beginPath();
      ctx.moveTo(aq[0],aq[1]);
      ctx.lineTo(aq[0]+Math.cos(aqa2)*21*u,
        aq[1]+Math.sin(aqa2)*21*u);ctx.stroke();}
    ctx.fillStyle="#c3d2de";ctx.beginPath();
    ctx.arc(aq[0],aq[1],Math.max(2,5*u),0,7);ctx.fill();
  }
  /* Cathedral spires */
  if(sydVisible(SYD.cathedral.x,SYD.cathedral.y,850)){
    var ca=SYD.cathedral;
    sydRectWorld(ca.x,ca.y,74,150,0.08,"#a8906c",
      "rgba(245,236,214,.92)",Math.max(1.2,1.8*sc));
    sydRectWorld(ca.x,ca.y,48,112,0.08,"#8a7452",null);
    [-24,24].forEach(function(off){
      sydRectWorld(ca.x+off,ca.y+66,30,30,0.08,"#b8a078",
        "rgba(245,236,214,.95)",Math.max(1.2,1.6*sc));
      var cs2=toScreen(ca.x+off,ca.y+66);
      ctx.strokeStyle="#e8dcc0";
      ctx.lineWidth=Math.max(1.8,2.8*u);ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(cs2[0],cs2[1]);
      ctx.lineTo(cs2[0]+3*u,cs2[1]-38*u);ctx.stroke();
      ctx.fillStyle="#fff6da";ctx.beginPath();
      ctx.arc(cs2[0]+3*u,cs2[1]-41*u,Math.max(2,3.2*u),0,7);
      ctx.fill();
    });
  }
  /* Customs House + MCA + Cenotaph/GPO */
  if(sydVisible(SYD.customs.x,SYD.customs.y,750)){
    sydRectWorld(SYD.customs.x,SYD.customs.y,110,64,0.05,
      "#b8a888","rgba(245,236,214,.92)",Math.max(1.2,1.8*sc));
    sydRectWorld(SYD.customs.x,SYD.customs.y,82,40,0.05,
      "#9a8a70",null);
    for(var cw=0;cw<6;cw++)
      sydLineWorld([[SYD.customs.x-44+cw*17,SYD.customs.y+24],
        [SYD.customs.x-44+cw*17,SYD.customs.y-24]],
        "rgba(245,236,214,.6)",Math.max(1,1.5*sc));
  }
  if(sydVisible(SYD.mca.x,SYD.mca.y,750)){
    sydRectWorld(SYD.mca.x,SYD.mca.y,82,58,0.12,"#c8bfae",
      "rgba(245,240,228,.92)",Math.max(1.2,1.8*sc));
    sydRectWorld(SYD.mca.x-20,SYD.mca.y+8,30,32,0.12,
      "#a88a76",null);
    sydRectWorld(SYD.mca.x+22,SYD.mca.y-6,26,28,0.12,
      "#7d8b94",null);
    sydRectWorld(SYD.mca.x,SYD.mca.y,58,34,0.12,"#b3a68f",null);
  }
  if(sydVisible(-50,SYD.martinY,750)){
    sydRectWorld(-90,SYD.martinY,40,22,0,"#e2d4b4",
      "rgba(90,74,50,.9)",Math.max(1.2,1.6*sc));
    sydRectWorld(-90,SYD.martinY,24,12,0,"#c8b898",null);
    /* GPO: sandstone block, roof, clock tower on Martin Pl */
    sydRectWorld(58,SYD.martinY+58,86,52,0,"#b3a284",
      "rgba(245,232,205,.92)",Math.max(1.2,1.8*sc));
    sydRectWorld(58,SYD.martinY+58,64,34,0,"#9a8a70",null);
    for(var gw2=0;gw2<6;gw2++)
      sydLineWorld([[24+gw2*14,SYD.martinY+80],
        [24+gw2*14,SYD.martinY+36]],
        "rgba(245,232,205,.55)",Math.max(1,1.4*sc));
    sydRectWorld(58,SYD.martinY+58,30,30,0,"#c2b294",
      "rgba(245,232,205,.95)",Math.max(1.2,1.6*sc));
    var gs=toScreen(58,SYD.martinY+58);
    ctx.fillStyle="#f7f1de";ctx.beginPath();
    ctx.arc(gs[0],gs[1],Math.max(4,11*u),0,7);ctx.fill();
    ctx.strokeStyle="#4a3f2c";
    ctx.lineWidth=Math.max(1.4,2*u);ctx.stroke();
    ctx.lineCap="round";ctx.beginPath();
    ctx.moveTo(gs[0],gs[1]);ctx.lineTo(gs[0],gs[1]-8*u);
    ctx.moveTo(gs[0],gs[1]);ctx.lineTo(gs[0]+6*u,gs[1]+3*u);
    ctx.stroke();
  }
  /* Tower Eye turret + QVB dome + Town Hall + Central */
  if(sydVisible(SYD.towerEye.x,SYD.towerEye.y,950)){
    var te=SYD.towerEye,ts2=toScreen(te.x,te.y);
    ctx.strokeStyle="rgba(190,200,210,.85)";
    ctx.lineWidth=Math.max(1.6,2.6*u);ctx.lineCap="round";
    [-16,0,16].forEach(function(off){
      ctx.beginPath();ctx.moveTo(ts2[0]+off*u,ts2[1]+44*u);
      ctx.lineTo(ts2[0],ts2[1]);ctx.stroke();
    });
    ctx.fillStyle="#c9a86a";ctx.beginPath();
    ctx.arc(ts2[0],ts2[1],Math.max(5,19*u),0,7);ctx.fill();
    ctx.strokeStyle="rgba(255,244,214,.95)";
    ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
    for(var tws2=0;tws2<10;tws2++){
      var twa2=tws2/10*Math.PI*2;
      ctx.fillStyle="#7a5c34";ctx.beginPath();
      ctx.arc(ts2[0]+Math.cos(twa2)*13*u,
        ts2[1]+Math.sin(twa2)*13*u,Math.max(1.4,3.4*u),0,7);
      ctx.fill();}
    ctx.fillStyle="#f4e2b8";ctx.beginPath();
    ctx.arc(ts2[0],ts2[1],Math.max(2,6*u),0,7);ctx.fill();
    ctx.strokeStyle="#e8dcc0";
    ctx.lineWidth=Math.max(1.8,2.8*u);ctx.beginPath();
    ctx.moveTo(ts2[0],ts2[1]);
    ctx.lineTo(ts2[0]+4*u,ts2[1]-52*u);ctx.stroke();
    ctx.fillStyle="#fff6da";ctx.beginPath();
    ctx.arc(ts2[0]+4*u,ts2[1]-55*u,Math.max(2,3.2*u),0,7);
    ctx.fill();
  }
  if(sydVisible(SYD.qvb.x,SYD.qvb.y,850)){
    sydRectWorld(SYD.qvb.x,SYD.qvb.y,150,58,0.1,"#b8a888",
      "rgba(245,236,214,.92)",Math.max(1.2,1.8*sc));
    var qs=toScreen(SYD.qvb.x,SYD.qvb.y);
    [[18,"#5c6a72"],[6,"#8a99a6"]].forEach(function(ring){
      ctx.fillStyle=ring[1];ctx.beginPath();
      ctx.arc(qs[0],qs[1],ring[0]*u,0,7);ctx.fill();
      ctx.strokeStyle="rgba(238,243,248,.92)";
      ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
    });
    [-56,56].forEach(function(off){
      var ds=toScreen(SYD.qvb.x+off,SYD.qvb.y);
      ctx.fillStyle="#6a7a84";ctx.beginPath();
      ctx.arc(ds[0],ds[1],Math.max(3,11*u),0,7);ctx.fill();
    });
  }
  if(sydVisible(SYD.central.x,SYD.central.y,900)){
    sydRectWorld(SYD.central.x,SYD.central.y,210,72,0.05,
      "#9a8464","rgba(245,236,214,.9)",Math.max(1.2,1.8*sc));
    var cs3=toScreen(SYD.central.x-60,SYD.central.y);
    ctx.fillStyle="#f7f1de";ctx.beginPath();
    ctx.arc(cs3[0],cs3[1],Math.max(4,13*u),0,7);ctx.fill();
    ctx.strokeStyle="#4a3f2c";
    ctx.lineWidth=Math.max(1.4,2*u);ctx.stroke();
  }
  /* cafe umbrellas from food POIs, generic */
  if(sc>0.9&&currentMap&&currentMap.details&&
     currentMap.details.pois){
    var shown=0;
    currentMap.details.pois.forEach(function(poi,pi){
      if(shown>=8||pi%4)return;
      if(!sydVisible(poi[0],poi[1],300))return;
      if(sydOnGreen(poi[0],poi[1]))return;
      shown++;
      var s=toScreen(poi[0],poi[1]);
      ctx.fillStyle=pi%8?"rgba(245,240,228,.96)":
        "rgba(190,60,50,.96)";
      ctx.beginPath();
      ctx.arc(s[0],s[1],Math.min(13,6*sc),0,7);ctx.fill();
      ctx.strokeStyle="rgba(60,50,40,.8)";ctx.lineWidth=1.2;
      ctx.stroke();
      ctx.fillStyle="#2c3138";ctx.beginPath();
      ctx.arc(s[0],s[1],1.8,0,7);ctx.fill();
    });
  }
}

/* ---- transit: harbour ferry, George St tram, blue/white
   city bus, ambient white taxi orange stripe, dual-cab ute,
   van. Render-only, left-hand lane offset. ---- */
function sydRoutePoints(street){
  var pts=[];
  if(typeof EDGES==="undefined")return pts;
  EDGES.forEach(function(e){
    if(e.name!==street)return;
    pts.push(NODES[e.a]);pts.push(NODES[e.b]);
  });
  if(!pts.length)return pts;
  var spanX=0,spanY=0;
  pts.forEach(function(p){
    spanX=Math.max(spanX,Math.abs(p.x-pts[0].x));
    spanY=Math.max(spanY,Math.abs(p.y-pts[0].y));
  });
  var key=spanX>=spanY?function(p){return p.x;}:
    function(p){return p.y;};
  pts.sort(function(p,q){return key(p)-key(q);});
  var out=[];
  pts.forEach(function(p){
    if(!out.length||Math.hypot(p.x-out[out.length-1].x,
      p.y-out[out.length-1].y)>4)out.push(p);
  });
  return out;
}
function sydPointAlong(rawPts,dist){
  var pts=rawPts.map(function(p){
    return Array.isArray(p)?{x:p[0],y:p[1]}:p;});
  var total=0,i,len;
  for(i=1;i<pts.length;i++)
    total+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
  if(!total)return {x:pts[0].x,y:pts[0].y,ang:0,total:0};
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
function sydFadeNear(x,y){
  if(!G||!G.player)return 0.96;
  var pd=Math.hypot(x-G.player.x,y-G.player.y);
  return pd<46?0.22+0.74*Math.max(0,(pd-24)/22):0.96;
}
function sydLanePos(pos,ang,off){
  /* left-hand traffic: offset to the left of travel */
  return {x:pos.x-Math.sin(ang)*off,y:pos.y+Math.cos(ang)*off};
}
function drawSydneyFerry(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=0.97;
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  /* wake */
  ctx.strokeStyle="rgba(200,232,248,.55)";ctx.lineWidth=1.6;
  ctx.lineCap="round";
  [-1,1].forEach(function(sd){
    ctx.beginPath();ctx.moveTo(-34,sd*5);
    ctx.quadraticCurveTo(-58,sd*11,-84,sd*17);ctx.stroke();
  });
  ctx.fillStyle="rgba(0,0,0,.35)";
  ctx.beginPath();ctx.ellipse(4,7,42,9,0,0,7);ctx.fill();
  /* double-ended harbour ferry, green/cream generic */
  ctx.fillStyle="#1e5c3a";
  roundRect(-38,-8,76,16,7);ctx.fill();
  ctx.strokeStyle="rgba(240,246,240,.85)";ctx.lineWidth=0.9;
  roundRect(-38,-8,76,16,7);ctx.stroke();
  ctx.fillStyle="#f2ead8";
  roundRect(-30,-6.4,60,12.8,4);ctx.fill();
  ctx.fillStyle="rgba(24,48,64,.94)";
  for(var wi=0;wi<8;wi++)
    ctx.fillRect(-26+wi*6.6,-4.6,4.6,3);
  for(var wi2=0;wi2<8;wi2++)
    ctx.fillRect(-26+wi2*6.6,1.8,4.6,3);
  ctx.fillStyle="#e8dfca";
  roundRect(-12,-3.4,24,6.8,2);ctx.fill();
  ctx.fillStyle="#2c3138";
  ctx.fillRect(-3,-2,6,4); /* funnel */
  ctx.fillStyle="#ffd76a";
  ctx.beginPath();ctx.arc(37,0,1.7,0,7);
  ctx.arc(-37,0,1.7,0,7);ctx.fill();
  ctx.restore();
}
function drawSydneyTram(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=sydFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.42)";
  ctx.beginPath();ctx.ellipse(4,6,58,8,0,0,7);ctx.fill();
  /* double-unit light rail, red/white generic, no logo */
  [-27,27].forEach(function(cx){
    ctx.fillStyle="#f2f4f6";
    roundRect(cx-26,-6.4,52,12.8,3);ctx.fill();
    ctx.strokeStyle="rgba(90,30,30,.85)";ctx.lineWidth=0.8;
    roundRect(cx-26,-6.4,52,12.8,3);ctx.stroke();
    ctx.fillStyle="#c62f2f";
    ctx.fillRect(cx-26,-6.4,52,3.4);
    ctx.fillRect(cx-26,3,52,3.4);
    ctx.fillStyle="rgba(24,38,52,.94)";
    for(var wi=0;wi<6;wi++)
      ctx.fillRect(cx-22+wi*7.6,-2.2,5.6,4.4);
    ctx.fillStyle="#dfe6ec";
    roundRect(cx-16,-1.6,32,3.2,1.2);ctx.fill();
  });
  ctx.fillStyle="#2c3138";
  ctx.fillRect(-3,-4.4,6,8.8); /* gangway bellows */
  ctx.fillStyle="#fff7cc";
  ctx.beginPath();ctx.arc(53,-3.6,1.2,0,7);
  ctx.arc(53,3.6,1.2,0,7);ctx.fill();
  ctx.restore();
}
function drawSydneyBus(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=sydFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.42)";
  ctx.beginPath();ctx.ellipse(3,5,24,7,0,0,7);ctx.fill();
  /* blue/white generic city bus, no operator logo */
  ctx.fillStyle="#eef2f6";
  roundRect(-22,-6.2,44,12.4,2.8);ctx.fill();
  ctx.strokeStyle="rgba(20,50,90,.85)";ctx.lineWidth=0.8;
  roundRect(-22,-6.2,44,12.4,2.8);ctx.stroke();
  ctx.fillStyle="#1d5fae";
  ctx.fillRect(-22,-6.2,44,3.6);
  ctx.fillRect(-22,2.6,44,3.6);
  ctx.fillStyle="rgba(24,38,52,.94)";
  ctx.fillRect(-20,-2.4,34,2);
  ctx.fillRect(-20,0.6,34,2);
  ctx.fillStyle="#dfe6ec";
  roundRect(-15,-3,26,6,1.6);ctx.fill();
  ctx.fillStyle="#111827";
  ctx.fillRect(17.8,-4.4,3.6,8.8);
  ctx.fillStyle="#facc15";
  ctx.fillRect(18.6,-3,2,6);
  ctx.fillStyle="#fff7cc";
  ctx.beginPath();ctx.arc(21.6,-3.8,1.05,0,7);
  ctx.arc(21.6,3.8,1.05,0,7);ctx.fill();
  ctx.fillStyle="#f8fafc"; /* NSW plate, dark text band */
  ctx.fillRect(-22.6,-2.2,1.5,4.4);
  ctx.fillStyle="#14181e";
  ctx.fillRect(-22.6,-0.6,1.5,1.2);
  ctx.restore();
}
function drawSydneyAmbientTaxi(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=sydFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.4)";
  ctx.beginPath();ctx.ellipse(2.4,3.8,12,5,0,0,7);ctx.fill();
  ctx.fillStyle="#f1f5f9"; /* white sedan */
  roundRect(-11,-4.8,22,9.6,3.2);ctx.fill();
  ctx.strokeStyle="rgba(90,100,112,.8)";ctx.lineWidth=0.7;
  roundRect(-11,-4.8,22,9.6,3.2);ctx.stroke();
  ctx.fillStyle="#f97316"; /* orange stripe flanks */
  ctx.fillRect(-10.4,-4.8,20.8,1.7);
  ctx.fillRect(-10.4,3.1,20.8,1.7);
  ctx.fillStyle="#16222e";
  roundRect(-6.4,-4,11.6,8,2.4);ctx.fill();
  ctx.fillStyle="#f8fafc";
  roundRect(-4.8,-3.2,8.4,6.4,1.8);ctx.fill();
  ctx.fillStyle="#f8fafc"; /* lit TAXI roof sign */
  roundRect(-2.2,-2.7,7,5.4,1.3);ctx.fill();
  ctx.strokeStyle="rgba(90,64,0,.75)";ctx.lineWidth=0.7;
  roundRect(-2.2,-2.7,7,5.4,1.3);ctx.stroke();
  ctx.fillStyle="#14181e";
  ctx.font="900 3.2px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("TAXI",1.3,0);
  ctx.fillStyle="#fff6d8";
  ctx.beginPath();ctx.arc(10.4,-3.2,1.15,0,7);
  ctx.arc(10.4,3.2,1.15,0,7);ctx.fill();
  ctx.fillStyle="#2563eb"; /* blue plate */
  ctx.fillRect(-11.6,-2,1.4,4);
  ctx.restore();
}
function drawSydneyUte(x,y,ang,sc,col){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=sydFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.4)";
  ctx.beginPath();ctx.ellipse(2.6,4.2,13,5.6,0,0,7);ctx.fill();
  /* dual-cab ute: cab forward, open tray aft */
  ctx.fillStyle=col||"#e8eaed";
  roundRect(-12.4,-5.2,24.8,10.4,2.2);ctx.fill();
  ctx.strokeStyle="rgba(60,68,78,.85)";ctx.lineWidth=0.7;
  roundRect(-12.4,-5.2,24.8,10.4,2.2);ctx.stroke();
  ctx.fillStyle="#263445";
  roundRect(-1,-4.4,9.6,8.8,1.8);ctx.fill();
  ctx.fillStyle=col||"#e8eaed";
  roundRect(0.4,-3.6,6.4,7.2,1.4);ctx.fill();
  ctx.fillStyle="#3a424c"; /* tray bed */
  ctx.fillRect(-11.6,-4.2,9.2,8.4);
  ctx.strokeStyle="rgba(200,212,224,.6)";ctx.lineWidth=0.6;
  for(var sl=0;sl<4;sl++){
    ctx.beginPath();ctx.moveTo(-11.6+sl*2.6,-4.2);
    ctx.lineTo(-11.6+sl*2.6,4.2);ctx.stroke();
  }
  ctx.fillStyle="#111827"; /* sports bar */
  ctx.fillRect(-3.4,-4.6,1.6,9.2);
  ctx.fillStyle="#fff6d8";
  ctx.beginPath();ctx.arc(11.8,-3.4,1.1,0,7);
  ctx.arc(11.8,3.4,1.1,0,7);ctx.fill();
  ctx.fillStyle="#f8fafc";
  ctx.fillRect(-13,-2,1.4,4);
  ctx.restore();
}
function sydneyTransitPositions(nowMs){
  var t=(nowMs||performance.now())/1000,out=[];
  var ferryRoute=[[-260,700],[-60,860],[220,980],
    [420,1080]];
  var fp=sydPointAlong(ferryRoute,120+t*16);
  out.push({kind:"ferry",x:Math.round(fp.x),
    y:Math.round(fp.y)});
  var tramY=420-((t*13)%900);
  out.push({kind:"tram",x:SYD.georgeX,y:Math.round(tramY)});
  var eliz=sydRoutePoints("Elizabeth Street");
  if(eliz.length>1){
    var p=sydPointAlong(eliz,140+t*9);
    out.push({kind:"cityBus",x:Math.round(p.x),
      y:Math.round(p.y)});
    var p2=sydPointAlong(eliz,560-t*11);
    out.push({kind:"whiteTaxi",x:Math.round(p2.x),
      y:Math.round(p2.y)});
  }
  var king=sydRoutePoints("King Street");
  if(king.length>1){
    var p3=sydPointAlong(king,180+t*10);
    out.push({kind:"ute",x:Math.round(p3.x),
      y:Math.round(p3.y)});
  }
  out.push({kind:"station",x:SYD.stationEntrances[0].x,
    y:SYD.stationEntrances[0].y});
  return out;
}
function drawSydneyTransit(sc,nowMs){
  if(!isSydneyTheme()||sc<0.45)return;
  var t=(nowMs||performance.now())/1000;
  /* ferries: Circular Quay <-> north shore lanes */
  var routeA=[[-260,700],[-60,860],[220,980],[420,1080]];
  var fa=sydPointAlong(routeA,120+t*16);
  if(sydVisible(fa.x,fa.y,460))
    drawSydneyFerry(fa.x,fa.y,fa.ang,sc);
  var fb=sydPointAlong(routeA,900-t*14);
  if(sydVisible(fb.x,fb.y-90,460))
    drawSydneyFerry(fb.x,fb.y-90,fb.ang+Math.PI,sc);
  /* George St trams both directions */
  var tramY=420-((t*13)%900);
  if(sydVisible(SYD.georgeX,tramY,420))
    drawSydneyTram(SYD.georgeX-7,tramY,-Math.PI/2,sc);
  var tramY2=-480+((t*13+450)%900);
  if(sydVisible(SYD.georgeX,tramY2,420))
    drawSydneyTram(SYD.georgeX+7,tramY2,Math.PI/2,sc);
  if(typeof EDGES==="undefined"||sc<0.35)return; /* to9-intro: continuous shoreDetail entry */
  var eliz=sydRoutePoints("Elizabeth Street");
  if(eliz.length>1){
    var p1=sydPointAlong(eliz,140+t*9);
    var q1=sydLanePos(p1,p1.ang,5.2);
    if(sydVisible(q1.x,q1.y,300))
      drawSydneyBus(q1.x,q1.y,p1.ang,sc);
    var p1b=sydPointAlong(eliz,560-t*11);
    var a1b=p1b.ang+Math.PI;
    var q1b=sydLanePos(p1b,a1b,4.8);
    if(sydVisible(q1b.x,q1b.y,280))
      drawSydneyAmbientTaxi(q1b.x,q1b.y,a1b,sc);
  }
  var king=sydRoutePoints("King Street");
  if(king.length>1){
    var p2=sydPointAlong(king,180+t*10);
    var q2=sydLanePos(p2,p2.ang,5);
    if(sydVisible(q2.x,q2.y,300))
      drawSydneyUte(q2.x,q2.y,p2.ang,sc,"#e8eaed");
    var p2b=sydPointAlong(king,640-t*12);
    var a2b=p2b.ang+Math.PI;
    var q2b=sydLanePos(p2b,a2b,4.8);
    if(sydVisible(q2b.x,q2b.y,280))
      drawSydneyUte(q2b.x,q2b.y,a2b,sc,"#7a8a96");
  }
  var mac=sydRoutePoints("Macquarie Street");
  if(mac.length>1){
    var p3=sydPointAlong(mac,120+t*9);
    var q3=sydLanePos(p3,p3.ang,5.2);
    if(sydVisible(q3.x,q3.y,300))
      drawSydneyBus(q3.x,q3.y,p3.ang,sc);
  }
}

/* ---- Australian markings: zebra crossings, left-approach
   stop/give-way lines, red bus lane + BUS LANE, green
   cycleway + hook-turn boxes, 40 roundels, one-way arrows
   in the left lane, taxi rank kerb. Replaces Seattle paint. */
function drawSydneyMarkings(sc,viewR){
  var f=typeof streetFurniture==="function"?streetFurniture():null;
  if(!f)return;
  function visible(x,y,r){
    return Math.hypot(x-cam.x,y-cam.y)<viewR+(r||0);
  }
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(!visible(e.mx,e.my,e.len/2)||e.len<40)return;
    var ux=(b.x-a.x)/e.len,uy=(b.y-a.y)/e.len,px=-uy,py=ux;
    var dims=roadDims(e.roadClass);
    var major=e.roadClass==="major";
    if(!ONEWAY[e.i]){
      ctx.strokeStyle="rgba(245,242,232,.5)";
      ctx.lineWidth=Math.max(1,0.6*sc);ctx.lineCap="butt";
      ctx.setLineDash([5*sc,6*sc]);ctx.beginPath();
      var s1=toScreen(a.x+ux*18,a.y+uy*18);
      var s2=toScreen(b.x-ux*18,b.y-uy*18);
      ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
      ctx.stroke();ctx.setLineDash([]);
    }
    /* red bus lane, left of travel */
    if(SYD.busStreets.indexOf(e.name)>=0&&e.len>90){
      var dir=ONEWAY[e.i]||1;
      var lx=uy*dir,ly=-ux*dir;
      var off=dims.casing/2-3.4;
      groundLine(a.x+ux*16+lx*off,a.y+uy*16+ly*off,
        b.x-ux*16+lx*off,b.y-uy*16+ly*off,
        "rgba(198,47,47,.5)",Math.max(2.4,4.6*sc));
      if(sc>1.2){
        var mx=a.x+ux*e.len*0.5+lx*(off-0.4);
        var my=a.y+uy*e.len*0.5+ly*(off-0.4);
        var ms=toScreen(mx,my);
        ctx.save();ctx.translate(ms[0],ms[1]);
        ctx.rotate(camPhi-Math.atan2(uy*dir,ux*dir));
        ctx.fillStyle="rgba(245,242,232,.92)";
        ctx.font="900 "+Math.min(11,Math.max(7,3.6*sc))+
          "px system-ui";
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText("BUS LANE",0,0);
        ctx.restore();
      }
    }
    /* separated green cycleway on named streets */
    if(SYD.bikeStreets.indexOf(e.name)>=0&&e.len>80){
      [1,-1].forEach(function(sd){
        var off2=sd*(dims.edge-1.6);
        groundLine(a.x+ux*18+px*off2,a.y+uy*18+py*off2,
          b.x-ux*18+px*off2,b.y-uy*18+py*off2,
          "rgba(34,140,74,.55)",Math.max(1.8,3*sc));
      });
    }
    /* one-way arrows in the LEFT lane */
    if(ONEWAY[e.i]){
      var dir2=ONEWAY[e.i],avx=ux*dir2,avy=uy*dir2;
      var lx2=avy,ly2=-avx;
      var lane=dims.laneOff*0.9;
      for(var d=38;d<e.len-26;d+=60){
        groundArrow(a.x+ux*d+lx2*lane,a.y+uy*d+ly2*lane,
          Math.atan2(avy,avx),8.5,null);
      }
    }
    /* 40 roundel road paint, rationed on majors */
    if(major&&e.i%6===2&&e.len>110&&sc>0.9){
      var cx2=a.x+ux*e.len*0.5,cy2=a.y+uy*e.len*0.5;
      var cs=toScreen(cx2,cy2);
      ctx.save();ctx.translate(cs[0],cs[1]);
      ctx.rotate(camPhi-Math.atan2(uy,ux));
      ctx.strokeStyle="rgba(198,47,47,.88)";
      ctx.lineWidth=Math.max(1.6,1.4*sc);
      ctx.beginPath();ctx.arc(0,0,7*sc,0,7);ctx.stroke();
      ctx.fillStyle="rgba(245,242,232,.94)";
      ctx.font="900 "+Math.min(13,Math.max(8,5.4*sc))+
        "px system-ui";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText("40",0,0.5);
      ctx.restore();
    }
  });
  /* junctions: zebra + left stop/give-way + hook-turn box */
  f.junctions.forEach(function(j){
    if(j.deg<3||!visible(j.x,j.y,70))return;
    var hasMajor=j.arms.some(function(a){return a.cls==="major";});
    j.arms.forEach(function(arm){
      if(arm.len<52)return;
      var dims=roadDims(arm.cls);
      var crossAt=dims.casing/2+3.8;
      var px=-arm.uy,py=arm.ux;
      if(j.signalised||arm.cls==="major"){
        ctx.strokeStyle="rgba(245,242,232,.74)";
        ctx.lineWidth=2.2*sc;ctx.lineCap="butt";
        for(var st=-3;st<=3;st++){
          var cx=j.x+arm.ux*crossAt+px*st*dims.edge*0.27;
          var cy=j.y+arm.uy*crossAt+py*st*dims.edge*0.27;
          var q1=toScreen(cx-arm.ux*3.4,cy-arm.uy*3.4);
          var q2=toScreen(cx+arm.ux*3.4,cy+arm.uy*3.4);
          ctx.beginPath();ctx.moveTo(q1[0],q1[1]);
          ctx.lineTo(q2[0],q2[1]);ctx.stroke();
        }
        /* stop line across the LEFT approach lane */
        var lx=j.x+arm.ux*(crossAt+6.2);
        var ly=j.y+arm.uy*(crossAt+6.2);
        groundLine(lx,ly,lx+px*dims.edge*0.92,
          ly+py*dims.edge*0.92,
          "rgba(245,242,232,.7)",Math.max(1.2,0.9*sc));
        /* bicycle hook-turn box, front-left of the stop line */
        if(sc>1.1){
          var hx=j.x+arm.ux*(crossAt+1.5)+px*dims.edge*0.55;
          var hy=j.y+arm.uy*(crossAt+1.5)+py*dims.edge*0.55;
          sydRectWorld(hx,hy,9,9,Math.atan2(arm.uy,arm.ux),
            "rgba(34,140,74,.5)","rgba(245,242,232,.8)",
            Math.max(1,1.2*sc));
        }
      }else if(arm.cls==="minor"&&hasMajor){
        /* give-way double dashed line, left approach */
        var gx=j.x+arm.ux*(crossAt+5);
        var gy=j.y+arm.uy*(crossAt+5);
        [0,2.6].forEach(function(off){
          groundLine(gx+arm.ux*off,gy+arm.uy*off,
            gx+arm.ux*off+px*dims.edge*0.92,
            gy+arm.uy*off+py*dims.edge*0.92,
            "rgba(245,242,232,.66)",Math.max(1.1,0.8*sc));
        });
      }
    });
  });
}

/* ---- Australian signs (AS 1742 language, generic forms):
   STOP, GIVE WAY, NO ENTRY, ONE WAY, KEEP LEFT, 40,
   clearway, bus lane, tramway, no stopping, loading zone,
   taxi rank, parking, green guide, brown tourist, station
   entrance, ferry wharf. Blades/signals from shared
   furniture, culled readable, street scale only. ---- */
function sydSignAt(x,y,paint,u){
  var s=toScreen(x,y);
  if(s[0]<-140||s[0]>W+140||s[1]<-140||s[1]>H+140)return;
  ctx.save();ctx.translate(s[0],s[1]);paint(u);ctx.restore();
}
function paintSydBlade(u,text){
  var w=Math.max(56*u,(text.length*5.6+18)*u),h=17*u;
  signPost(u,19*u);
  ctx.fillStyle="#0f4c5c";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="rgba(248,250,252,.9)";ctx.lineWidth=1.4*u;
  roundRect(-w/2+1*u,-h/2+1*u,w-2*u,h-2*u,1.6*u);ctx.stroke();
  ctx.fillStyle="#f8fafc";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+(7.8*u)+"px system-ui";
  ctx.fillText(text,0,0.5*u);
}
function paintSydStop(u){
  signPost(u,19*u);
  ctx.fillStyle="#c62f2f";ctx.beginPath();
  for(var i=0;i<8;i++){
    var a=i/8*Math.PI*2+Math.PI/8;
    var px=Math.cos(a)*13*u,py=Math.sin(a)*13*u;
    if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
  }
  ctx.closePath();ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.6*u;ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(8.4*u)+"px system-ui";
  ctx.fillText("STOP",0,0.5*u);
}
function paintSydGiveWay(u){
  signPost(u,19*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.moveTo(-13*u,-10*u);ctx.lineTo(13*u,-10*u);
  ctx.lineTo(0,12*u);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3.4*u;
  ctx.lineJoin="round";ctx.stroke();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(4.6*u)+"px system-ui";
  ctx.fillText("GIVE",0,-5.4*u);
  ctx.fillText("WAY",0,-0.6*u);
}
function paintSydNoEntry(u){
  signPost(u,18*u);
  ctx.fillStyle="#c62f2f";ctx.beginPath();
  ctx.arc(0,0,12*u,0,7);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.6*u;ctx.stroke();
  ctx.fillStyle="#f6f7f8";
  ctx.fillRect(-8.4*u,-2.7*u,16.8*u,5.4*u);
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(4.2*u)+"px system-ui";
  ctx.fillText("NO ENTRY",0,15.4*u);
}
function paintSydOneWay(u){
  var w=34*u,h=15*u;signPost(u,17*u);
  ctx.fillStyle="#14509e";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.3*u;
  roundRect(-w/2+1*u,-h/2+1*u,w-2*u,h-2*u,1.6*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(7*u)+"px system-ui";
  ctx.fillText("ONE WAY",-3*u,0.5*u);
  ctx.beginPath();
  ctx.moveTo(10*u,-3*u);ctx.lineTo(15*u,0);
  ctx.lineTo(10*u,3*u);ctx.closePath();ctx.fill();
}
function paintSydKeepLeft(u){
  signPost(u,18*u);
  ctx.fillStyle="#14509e";ctx.beginPath();
  ctx.arc(0,0,12*u,0,7);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.6*u;ctx.stroke();
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.moveTo(3*u,-8*u);ctx.lineTo(3*u,1*u);
  ctx.lineTo(7*u,1*u);ctx.lineTo(-2*u,9*u);
  ctx.lineTo(-8*u,1*u);ctx.lineTo(-4*u,1*u);
  ctx.lineTo(-4*u,-8*u);ctx.closePath();ctx.fill();
}
function paintSydSpeed40(u){
  signPost(u,20*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.arc(0,0,13*u,0,7);ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=4.2*u;ctx.beginPath();
  ctx.arc(0,0,10.6*u,0,7);ctx.stroke();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(12*u)+"px system-ui";
  ctx.fillText("40",0,0.6*u);
}
function paintSydClearway(u){
  var w=24*u,h=30*u;signPost(u,21*u);
  ctx.fillStyle="#f4f1e8";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=1.8*u;
  roundRect(-w/2,-h/2,w,h,2*u);ctx.stroke();
  ctx.fillStyle="#c62f2f";ctx.beginPath();
  ctx.arc(0,-6*u,6.4*u,0,7);ctx.fill();
  ctx.fillStyle="#fff";
  ctx.fillRect(-4.6*u,-7.6*u,9.2*u,3.2*u);
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(5.4*u)+"px system-ui";
  ctx.fillText("CLEARWAY",0,5.4*u);
  ctx.font="700 "+(4.4*u)+"px system-ui";
  ctx.fillText("6-10 3-7",0,11.4*u);
}
function paintSydBusLane(u){
  var w=24*u,h=30*u;signPost(u,21*u);
  ctx.fillStyle="#f4f1e8";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#22262c";ctx.lineWidth=1.4*u;
  roundRect(-w/2,-h/2,w,h,2*u);ctx.stroke();
  ctx.fillStyle="#c62f2f";
  ctx.fillRect(-w/2,-h/2,w,10*u);
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(7*u)+"px system-ui";
  ctx.fillText("BUS",0,-9.6*u);
  ctx.fillStyle="#14181e";
  ctx.font="900 "+(6.4*u)+"px system-ui";
  ctx.fillText("LANE",0,1.4*u);
  ctx.font="700 "+(4.4*u)+"px system-ui";
  ctx.fillText("TAXIS OK",0,9*u);
}
function paintSydTramway(u){
  var w=26*u,h=30*u;signPost(u,21*u);
  ctx.fillStyle="#f4f1e8";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#22262c";ctx.lineWidth=1.4*u;
  roundRect(-w/2,-h/2,w,h,2*u);ctx.stroke();
  ctx.fillStyle="#c62f2f";
  roundRect(-8*u,-12*u,16*u,11*u,2*u);ctx.fill();
  ctx.fillStyle="#fff";
  ctx.fillRect(-8*u,-6*u,16*u,2.4*u);
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(5.6*u)+"px system-ui";
  ctx.fillText("TRAMWAY",0,5*u);
  ctx.font="700 "+(4.2*u)+"px system-ui";
  ctx.fillText("LOOK BOTH WAYS",0,11*u);
}
function paintSydNoStopping(u){
  signPost(u,19*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.arc(0,0,12*u,0,7);ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3.4*u;ctx.beginPath();
  ctx.arc(0,0,10.2*u,0,7);ctx.stroke();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3*u;
  ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(-7*u,-7*u);ctx.lineTo(7*u,7*u);
  ctx.moveTo(7*u,-7*u);ctx.lineTo(-7*u,7*u);ctx.stroke();
}
function paintSydLoading(u){
  var w=24*u,h=28*u;signPost(u,20*u);
  ctx.fillStyle="#f4f1e8";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#1e5c3a";ctx.lineWidth=1.8*u;
  roundRect(-w/2,-h/2,w,h,2*u);ctx.stroke();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(5.8*u)+"px system-ui";
  ctx.fillText("LOADING",0,-5*u);
  ctx.fillText("ZONE",0,1.4*u);
  ctx.font="700 "+(4.4*u)+"px system-ui";
  ctx.fillText("30 MIN",0,8.6*u);
}
function paintSydTaxiRank(u){
  var w=26*u,h=28*u;signPost(u,20*u);
  ctx.fillStyle="#0f4c5c";
  roundRect(-w/2,-h/2,w,h,2.4*u);ctx.fill();
  ctx.strokeStyle="#f4f1e8";ctx.lineWidth=1.4*u;
  roundRect(-w/2,-h/2,w,h,2.4*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(9*u)+"px system-ui";
  ctx.fillText("TAXI",0,-4.6*u);
  ctx.font="800 "+(6*u)+"px system-ui";
  ctx.fillText("RANK",0,4.6*u);
}
function paintSydParking(u){
  signPost(u,19*u);
  ctx.fillStyle="#14509e";
  roundRect(-11*u,-11*u,22*u,22*u,2.4*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.4*u;
  roundRect(-11*u,-11*u,22*u,22*u,2.4*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(15*u)+"px system-ui";
  ctx.fillText("P",0,0.6*u);
}
function paintSydGuide(u,text){
  var w=Math.max(66*u,(text.length*6.4+30)*u),h=18*u;
  signPost(u,21*u);
  ctx.fillStyle="rgba(0,0,0,.42)";
  roundRect(-w/2+1.6*u,-h/2+2*u,w,h,2.4*u);ctx.fill();
  ctx.fillStyle="#0e5c3a";
  roundRect(-w/2,-h/2,w,h,2.4*u);ctx.fill();
  ctx.strokeStyle="#f4f1e8";ctx.lineWidth=1.4*u;
  roundRect(-w/2+1*u,-h/2+1*u,w-2*u,h-2*u,2*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+(8.6*u)+"px system-ui";
  ctx.fillText(text+" \u2192",0,0.6*u);
}
function paintSydTourist(u,text){
  var w=Math.max(66*u,(text.length*6.4+30)*u),h=18*u;
  signPost(u,21*u);
  ctx.fillStyle="#6a4a2c";
  roundRect(-w/2,-h/2,w,h,2.4*u);ctx.fill();
  ctx.strokeStyle="#f4f1e8";ctx.lineWidth=1.4*u;
  roundRect(-w/2+1*u,-h/2+1*u,w-2*u,h-2*u,2*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+(8.6*u)+"px system-ui";
  ctx.fillText(text+" \u2192",0,0.6*u);
}
function paintSydStation(u){
  ctx.fillStyle="rgba(0,0,0,.35)";
  ctx.beginPath();ctx.ellipse(2*u,13*u,20*u,4.6*u,0.4,0,7);
  ctx.fill();
  ctx.fillStyle="#14181e";
  roundRect(-17*u,4*u,34*u,10*u,2*u);ctx.fill();
  ctx.strokeStyle="rgba(200,212,224,.8)";ctx.lineWidth=1.1*u;
  roundRect(-17*u,4*u,34*u,10*u,2*u);ctx.stroke();
  ctx.strokeStyle="rgba(140,155,170,.85)";ctx.lineWidth=1*u;
  for(var stp=0;stp<5;stp++){
    ctx.beginPath();
    ctx.moveTo((-12+stp*6)*u,5*u);
    ctx.lineTo((-12+stp*6)*u,13*u);ctx.stroke();
  }
  signPost(u,26*u);
  ctx.fillStyle="#f97316";ctx.beginPath();
  ctx.arc(0,-14*u,11*u,0,7);ctx.fill();
  ctx.strokeStyle="#f4f1e8";ctx.lineWidth=1.6*u;ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(6*u)+"px system-ui";
  ctx.fillText("STN",0,-13.6*u);
}
function paintSydFerry(u){
  var w=30*u,h=28*u;signPost(u,20*u);
  ctx.fillStyle="#0f4c5c";
  roundRect(-w/2,-h/2,w,h,2.4*u);ctx.fill();
  ctx.strokeStyle="#f4f1e8";ctx.lineWidth=1.4*u;
  roundRect(-w/2,-h/2,w,h,2.4*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(7.4*u)+"px system-ui";
  ctx.fillText("FERRY",0,-4*u);
  ctx.font="800 "+(5.6*u)+"px system-ui";
  ctx.fillText("WHARF",0,4.6*u);
}
function drawSydneySigns(sc,viewR){
  if(!isSydneyTheme()||typeof EDGES==="undefined")return;
  if(sc<1.25)return; /* street scale only, no confetti */
  var u=Math.max(0.68,Math.min(0.95,sc/2.9));
  var guides=["Circular Quay","The Rocks","Hyde Park",
    "Barangaroo"];
  var tourists=["Opera House","The Rocks","Botanic Gdns"];
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>
      viewR+e.len/2)return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    var ux=dx/L,uy=dy/L,px=-uy,py=ux;
    var off=roadDims(e.roadClass).casing/2+3.2;
    var major=e.roadClass==="major";
    function place(f,side,paint){
      var x=a.x+ux*L*f+px*side*off,y=a.y+uy*L*f+py*side*off;
      if(sydOnGreen(x,y))return;
      sydSignAt(x,y,paint,u);
    }
    if(e.i%11===4&&L>90&&e.name)
      place(0.3,1,function(uu){
        paintSydBlade(uu,e.name.toUpperCase()
          .replace(" STREET"," ST").replace(" ROAD"," RD"));});
    if(e.i%9===4&&L>90)
      place(0.35,-1,paintSydSpeed40);
    if(major&&e.i%13===5&&L>110)
      place(0.55,-1,function(uu){
        paintSydGuide(uu,guides[e.i%guides.length]);});
    if(major&&e.i%17===6&&L>110)
      place(0.7,1,function(uu){
        paintSydTourist(uu,tourists[e.i%tourists.length]);});
    if(SYD.busStreets.indexOf(e.name)>=0&&e.i%5===2&&L>80)
      place(0.72,-1,paintSydBusLane);
    if(ONEWAY[e.i]&&e.i%6===3&&L>90)
      place(0.4,-1,paintSydOneWay);
    if(ONEWAY[e.i]&&e.i%8===5&&L>90)
      place(0.78,1,paintSydNoEntry);
    if(!major&&e.i%11===6&&L>90)
      place(0.62,1,paintSydGiveWay);
    if(!major&&e.i%13===7&&L>90)
      place(0.5,-1,paintSydStop);
    if(major&&e.i%13===8&&L>100)
      place(0.66,1,paintSydParking);
    if(major&&e.i%15===9&&L>100)
      place(0.45,1,paintSydClearway);
    if(!major&&e.i%15===10&&L>90)
      place(0.58,-1,paintSydNoStopping);
    if(!major&&e.i%17===11&&L>90)
      place(0.82,1,paintSydLoading);
    if(major&&e.i%19===12&&L>100)
      place(0.3,-1,paintSydKeepLeft);
  });
  /* George St tramway signs along the spine */
  [300,40,-220,-440].forEach(function(sy){
    if(Math.hypot(SYD.georgeX-cam.x,sy-cam.y)>viewR+40)return;
    sydSignAt(SYD.georgeX+32,sy,paintSydTramway,u);
  });
  SYD.stationEntrances.forEach(function(me){
    if(Math.hypot(me.x-cam.x,me.y-cam.y)>viewR+40)return;
    sydSignAt(me.x,me.y,paintSydStation,u);
  });
  SYD.taxiRanks.forEach(function(tr){
    if(Math.hypot(tr.x-cam.x,tr.y-cam.y)>viewR+40)return;
    sydSignAt(tr.x,tr.y,paintSydTaxiRank,u);
  });
  [-240,-60,120].forEach(function(fx){
    if(Math.hypot(fx-cam.x,470-cam.y)>viewR+40)return;
    sydSignAt(fx,462,paintSydFerry,u);
  });
}

/* ---- validator / evidence info ---- */
function validateSydneyAssets(){
  var errors=[];
  if(!currentMap||currentMap.id!=="sydney-cbd")
    return {ok:false,errors:["not Sydney"]};
  if(!currentMap.introZoom)errors.push("introZoom off");
  if(SYD.opera.h!==67)errors.push("opera shell height not 67");
  if(SYD.bridgeN.h!==134)errors.push("bridge height not 134");
  if(!(SYD.opera.x>350&&SYD.opera.y>650))
    errors.push("opera not NE backdrop");
  if(!(SYD.bridgeS.x<-350&&SYD.bridgeN.y>1200))
    errors.push("bridge not NW backdrop");
  if(!sydInWater(SYD.sydneyCove.x,SYD.sydneyCove.y,0))
    errors.push("sydney cove centre not in water");
  if(!sydInWater(SYD.darling.x,SYD.darling.y,0))
    errors.push("darling harbour centre not in water");
  if(sydInWater(0,0,0))errors.push("graph centre in harbour");
  if(sydInWater(SYD.opera.x,SYD.opera.y,0))
    errors.push("opera point in water");
  if(!sydOnGreen(SYD.sydneyCove.x,SYD.sydneyCove.y))
    errors.push("sign cull misses harbour");
  if(!sydOnGreen(SYD.hydePark.x,SYD.hydePark.y))
    errors.push("sign cull misses Hyde Park");
  if(!sydOnGreen(SYD.georgeX,0))
    errors.push("sign cull misses George St corridor");
  if(sydOnGreen(-160,-160))errors.push("sign cull blocks CBD");
  if(sydLandmarkScale(0.19)>0.36)
    errors.push("landmark icon scale at hold");
  var busPts=sydRoutePoints("Elizabeth Street");
  if(busPts.length<3)errors.push("bus route points "+busPts.length);
  var mb=Math.ceil(2500*0.22)*Math.ceil(4800*0.22)*4/1048576;
  if(mb>64)errors.push("backdrop over budget "+mb);
  /* Caption pill honest screen space + crop (London/NYC/
     Tokyo lessons): portrait ratio, heroes inside 12..378px
     at 390 wide, southern heroes clear the pill. */
  var fit=Math.min(390/SYD.frame.w,844/SYD.frame.h)*1.015;
  var capTopY=SYD.frame.y-(740-422)/fit;
  if(SYD.towerEye.y<capTopY+80&&Math.abs(SYD.towerEye.x-
     SYD.frame.x)<420)
    errors.push("tower eye under caption pill");
  var fy1=SYD.frame.y+SYD.frame.h/2;
  var fy0=SYD.frame.y-SYD.frame.h/2;
  [[SYD.opera,190],[SYD.bridgeS,120],[SYD.bridgeN,120],
   [SYD.luna,150],[SYD.northSydney,190],[SYD.barangaroo,120],
   [SYD.botanic,150],[SYD.hydePark,220],[SYD.towerEye,80],
   [SYD.central,130]
  ].forEach(function(pair){
    var sx=195+(pair[0].x-SYD.frame.x)*fit;
    if(sx-pair[1]*fit<12||sx+pair[1]*fit>378)
      errors.push("landmark cropped x="+pair[0].x);
    if(pair[0].y-pair[1]<fy0||pair[0].y+pair[1]>fy1)
      errors.push("landmark cropped y="+pair[0].y);
  });
  if(Math.abs(SYD.frame.w/SYD.frame.h-390/844)>0.09)
    errors.push("frame ratio deadband");
  var visH=844/fit;
  if(SYD.frame.y-visH/2<-2400||SYD.frame.y+visH/2>2400)
    errors.push("backdrop does not cover portrait height");
  return {ok:errors.length===0,errors:errors,
    busPoints:busPts.length,backdropMB:Math.round(mb*10)/10,
    frame:SYD.frame,district:sydDistrict(-160,-160),
    operaFromGraphM:Math.round(
      Math.hypot(SYD.opera.x,SYD.opera.y))};
}
function sydneyInfo(){
  return {backdropReady:!!sydBackdrop,
    transit:sydneyTransitPositions(),
    bake:bakeSnapshot(sydBakeStats),
    validate:validateSydneyAssets()};
}
