"use strict";
/* =====================================================================
   MODULE 7n · DUBAI CITY ASSETS (city 12/13, Sydney template,
   Paris/NYC round-2/3 lessons applied from the start)
   Original procedural art only: no RTA/Salik/Dubai Police
   logos or crests, no car badges, no satellite tiles. Map
   geometry is the OSM-derived Business Bay graph in
   01a-city-maps.js (attribution in map data). Pattern
   (07c-07m): one module (constants in the map's metre frame,
   backdrop bake, canal/lake ground, landmark scene, transit,
   UAE signs, validator) plus small named hooks in
   07-render.js and introZoom:true on the map.
   Geography stylised-compressed, bearing-true, PORTRAIT
   frame: Business Bay / Downtown graph at origin, generic
   Burj-form needle at its true in-graph site NE (the 163-
   level OSM footprint) with Burj Lake + fountain arc and
   mall podium east, boulevard curve through the graph,
   Dubai Canal (the Creek extension) sweeping SW under a
   purple-lit Tolerance Bridge-form crossing, Business Bay
   towers + void-cube + perforated-shell forms SW, elevated
   metro viaduct + station shell and the Sheikh Zayed Road
   wall on the west backdrop edge, Creek bend NE backdrop.
   Out-of-crop icons (Museum of the Future, Burj Al Arab,
   Palm, Frame) are omitted, never pulled in-map.
   Player: gold supercar (fantasy-correct for the district).
   Police: white + dark-green supercar, blue lights only,
   POLICE + Arabic flank text, no crest (tourist-patrol
   form; chase use is the labelled fantasy deviation in
   ASSETS-DUBAI.md sec.10, brief asks white/green supercar).
   UAE road language: bilingual Arabic+English blades and
   green guide signs, 60 roundel, STOP octagon, GIVE WAY,
   no-entry, mandatory blue discs, yellow box junctions,
   BUS/TAXI lane text, red/white kerbs, Salik-form gantry
   (generic, no logo), metro totem, right-hand traffic, km/h.
   Seam LOD feather from the start: 128m bake feather,
   ground/cell/apron/fabric tones matched to this plate.
   Landmarks opaque, screen-px floored, recognisable in the
   intro hold, no labels, no target rings. Signs culled
   readable, never on canal/lake/metro corridor.
   ===================================================================== */
var DUB={
  burj:{x:258,y:269,h:828},
  lake:{x:420,y:30,rx:200,ry:155},
  mall:{x:660,y:210},
  souk:{x:590,y:-170},
  opera:{x:800,y:470},
  /* Dubai Canal (Creek extension) centreline, lake to SW */
  canal:[[360,-90],[230,-340],[30,-530],[-250,-670],
    [-600,-810],[-1040,-960]],
  tolerance:{x:-110,y:-610},
  opus:{x:-430,y:-300,h:95},
  o14:{x:-590,y:90,h:105},
  execTowers:{x:-330,y:-540},
  metroX:-920,station:{x:-920,y:-420},
  szrX:-1070,
  creek:{x:1080,y:1580,rx:250,ry:400},
  metroEntrances:[
    {x:-880,y:-420},{x:-700,y:-180},{x:120,y:420},
    {x:520,y:560}],
  taxiRanks:[{x:430,y:330},{x:-240,y:-160},{x:80,y:-330}],
  /* Portrait frame: metro/SZR west to mall/creek east,
     Downtown skyline north to canal/desert south. Caption
     pill lands on canal water SW (validator checks). */
  frame:{x:-20,y:-80,w:2050,h:4100},
  busStreets:["شارع الشيخ محمد بن راشد","شارع المستقبل",
    "شارع برج خليفة"],
  bikeStreets:["طريق مراسي","شارع الخليج التجاري 1"],
  /* bilingual street pairs: Arabic (OSM) -> English */
  streetEn:{
    "شارع الشيخ محمد بن راشد":"Sheikh Mohammed bin Rashid Blvd",
    "شارع المستقبل":"Al Mustaqbal St",
    "شارع برج خليفة":"Burj Khalifa Blvd",
    "شارع العهود":"Al Ohood St",
    "شارع العلم":"Al Alam St",
    "شارع الأعمال":"Al A'amal St",
    "شارع الخليج التجاري 1":"Business Bay 1 St",
    "شارع الأصايل":"Al Asayel St",
    "طريق مراسي":"Marasi Dr",
    "شارع المدرسة":"Al Madrasa St",
    "شارع المدينة القديمة":"Old Town St",
    "شارع اليمامة":"Al Yamama St",
    "Executive Towers Service Road":"Executive Towers Service Rd",
    "3 Street":"3 Street"}
};
function isDubaiTheme(){
  return !!(currentTheme&&currentTheme.id==="dubai");
}
function dubInEllipse(x,y,e,pad){
  var rx=e.rx+(pad||0),ry=e.ry+(pad||0);
  var dx=(x-e.x)/rx,dy=(y-e.y)/ry;
  return dx*dx+dy*dy<1;
}
function dubCanalDist(x,y){
  var best=1e9;
  for(var i=0;i<DUB.canal.length-1;i++){
    var a=DUB.canal[i],b=DUB.canal[i+1];
    var dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy;
    var t=Math.max(0,Math.min(1,
      ((x-a[0])*dx+(y-a[1])*dy)/L2));
    var d=Math.hypot(x-(a[0]+dx*t),y-(a[1]+dy*t));
    if(d<best)best=d;
  }
  return best;
}
function dubInWater(x,y,pad){
  pad=pad||0;
  if(dubInEllipse(x,y,DUB.lake,pad))return true;
  if(dubInEllipse(x,y,DUB.creek,pad))return true;
  if(dubCanalDist(x,y)<62+pad)return true;
  return false;
}
/* Signs never sit on canal, lake, creek or metro corridor. */
function dubOnGreen(x,y){
  if(dubInWater(x,y,8))return true;
  if(Math.abs(x-DUB.metroX)<46)return true;
  if(Math.abs(x-DUB.szrX)<70)return true;
  if(Math.hypot(x-DUB.burj.x,y-DUB.burj.y)<120)return true;
  return false;
}
function dubDistrict(x,y){
  if(dubInWater(x,y,0))return "canal";
  if(x<-860)return "metro";
  if(x>60&&y>-280)return "downtown";
  if(x<-180||y<-340)return "businessbay";
  return "boulevard";
}
function dubArchetypeDistrict(x,y){
  var d=dubDistrict(x,y);
  if(d==="downtown"||d==="businessbay"||d==="boulevard")
    return d;
  return "businessbay";
}
function dubVisible(x,y,pad){
  var s=toScreen(x,y);
  return s[0]>-pad&&s[0]<W+pad&&s[1]>-pad&&s[1]<H+pad;
}
function dubPolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;
    ctx.stroke();}
}
function dubLineWorld(pts,color,lw,dash){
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
function dubRectWorld(cx,cy,w,h,ang,fill,stroke,lw){
  var c=Math.cos(ang||0),s=Math.sin(ang||0),pts=[];
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){
    pts.push([cx+(q[0]*w/2)*c-(q[1]*h/2)*s,
      cy+(q[0]*w/2)*s+(q[1]*h/2)*c]);
  });
  dubPolyWorld(pts,fill,stroke,lw);
  return pts;
}
function dubCurve(pts,steps){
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
function dubBlobPts(e,seed){
  var pts=[],n=28;
  for(var i=0;i<n;i++){
    var a=i/n*Math.PI*2;
    var w=0.88+detailHash(seed+i*7,seed*3+i)*0.24;
    pts.push([e.x+Math.cos(a)*e.rx*w,e.y+Math.sin(a)*e.ry*w]);
  }
  return pts;
}
function dubCanalPts(halfWidth){
  var curve=dubCurve(DUB.canal,16),left=[],right=[];
  for(var i=0;i<curve.length;i++){
    var p=curve[i],q=curve[Math.min(i+1,curve.length-1)];
    var dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy)||1;
    left.push([p[0]-dy/L*halfWidth,p[1]+dx/L*halfWidth]);
    right.push([p[0]+dy/L*halfWidth,p[1]-dx/L*halfWidth]);
  }
  return left.concat(right.reverse());
}
/* date palm: curved trunk, frond crown, date cluster */
function dubPalm(x,y,sc,seed){
  var s=toScreen(x,y);
  if(s[0]<-50||s[0]>W+50||s[1]<-50||s[1]>H+50)return;
  var u=Math.min(1,Math.max(0.42,sc)),h=detailHash(seed,x+y);
  ctx.fillStyle="rgba(0,0,0,.32)";ctx.beginPath();
  ctx.ellipse(s[0]+8*u,s[1]+4*u,14*u,4.6*u,0.6,0,7);
  ctx.fill();
  ctx.strokeStyle="rgba(104,82,56,.95)";
  ctx.lineWidth=Math.max(1.6,2.8*u);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(s[0],s[1]);
  ctx.quadraticCurveTo(s[0]+3*u,s[1]-10*u,s[0]+7*u,s[1]-18*u);
  ctx.stroke();
  for(var i=0;i<8;i++){
    var a=-0.3-i/8*Math.PI*1.2+h*0.4;
    ctx.strokeStyle=i%2?"rgba(32,104,54,.95)":
      "rgba(44,126,66,.95)";
    ctx.lineWidth=Math.max(1.2,2*u);
    ctx.beginPath();ctx.moveTo(s[0]+7*u,s[1]-18*u);
    ctx.quadraticCurveTo(
      s[0]+7*u+Math.cos(a)*11*u,s[1]-18*u+Math.sin(a)*8*u-5*u,
      s[0]+7*u+Math.cos(a)*18*u,s[1]-18*u+Math.sin(a)*12*u+4*u);
    ctx.stroke();
  }
  ctx.fillStyle="rgba(217,164,65,.95)";ctx.beginPath();
  ctx.arc(s[0]+5*u,s[1]-15*u,Math.max(1.4,2.4*u),0,7);
  ctx.fill();
}

/* ---- whole-city backdrop plate (bake once, LOD fade) ---- */
var dubBackdrop=null,dubBakeJob=null;
var dubBakeStats=newBakeStats();
function* buildDubaiBackdropGen(){
  var minX=-1300,maxX=1300,minY=-2300,maxY=2300,k=0.22;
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
  /* sand ground, matched by detail layer (seam tone match) */
  var lg=g.createLinearGradient(0,0,c.width,c.height);
  lg.addColorStop(0,"#6d5d45");lg.addColorStop(0.55,"#62543f");
  lg.addColorStop(1,"#63563f");
  g.fillStyle=lg;g.fillRect(0,0,c.width,c.height);
  yield "ground";
  for(var pi=0;pi<52;pi++){
    var ph=hash(pi*47,23),py2=-2050+ph*4100;
    var px2=-1250+hash(pi,67)*2500;
    if(dubInWater(px2,py2,0))continue;
    g.fillStyle=ph>0.5?"rgba(216,196,158,.1)":
      "rgba(40,34,24,.14)";
    g.beginPath();
    g.ellipse(X(px2),Y(py2),(170+ph*300)*k,(110+ph*210)*k,
      ph*2.4,0,7);g.fill();
  }
  yield "tone patches";
  /* irrigated lawns: Burj Park, canal promenade green */
  [[620,-40,150,110],[-80,-430,190,90],[180,560,170,100],
   [-520,-680,220,110]].forEach(function(p,qi){
    path(dubBlobPts({x:p[0],y:p[1],rx:p[2],ry:p[3]},
      31+qi*11));g.closePath();
    g.fillStyle="rgba(44,102,56,.92)";g.fill();
    g.strokeStyle="rgba(232,220,192,.5)";g.lineWidth=3*k;
    g.stroke();
  });
  yield "lawns";
  /* district fabric: glass/sand/white towers on podiums,
     crown-light dots, organic jitter, never on water/metro/
     SZR/landmarks. Opaque enough to read as towers, not
     containers (Paris/NYC lesson). */
  var roofs={downtown:["#8d99a2","#7a8894","#a8b0b6","#6c7a84"],
    businessbay:["#a8b0b6","#c2b498","#8d99a2","#d0c2a4"],
    boulevard:["#b0a58e","#9aa6ae","#c8bca0","#8d99a2"],
    canal:["#a8b0b6"],metro:["#9a8f7a"]};
  var clearings=[DUB.burj,DUB.mall,DUB.souk,DUB.opera,DUB.opus,
    DUB.o14,DUB.execTowers,DUB.station,DUB.tolerance];
  for(var bx=-1260;bx<1280;bx+=46){
    for(var by=-2100;by<2120;by+=46){
      if(((by+2100)/46)%2===0)yield "fabric"; /* perf r1 slice cap */
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var wx=bx+fabricRowShift(by,46)+(hh-0.5)*17,wy=by+(h2-0.5)*17; /* r3 row stagger */
      if(dubOnGreen(wx,wy))continue;
      if(hh<0.1)continue;
      /* desert south + creek north-east stay sparse */
      if(wy<-1250&&hh<0.72)continue;
      if(wy>1350&&wx<420&&hh<0.55)continue;
      var blocked=false;
      for(var ci=0;ci<clearings.length;ci++){
        if(Math.hypot(wx-clearings[ci].x,
           wy-clearings[ci].y)<150){blocked=true;break;}
      }
      if(blocked)continue;
      var dist=dubDistrict(wx,wy);
      if(dist==="canal")continue;
      if(hh>0.95&&fabricInCanopy(wx,wy)){ /* palm cluster, not lone dots */
        fabricCanopyMass(g,X(wx),Y(wy),(12+h2*9)*k,hh);
        continue;
      }
      var pal=roofs[dist]||roofs.businessbay;
      var tall=hh>0.78;
      var bw=(tall?32+h2*18:38+h2*38)*k;
      var bh=(tall?32+hh*18:30+hh*26)*k;
      var fp=fabricParcelPlan(bx,by,46); /* blockers2 block plan */
      if(fp.skip)continue;
      bw*=fp.wMul;bh*=fp.hMul;wx+=fp.dx;wy+=fp.dy;
      g.save();
      if(fabricOnRoad(wx,wy))continue; /* r3: no parcel on a road */
      g.translate(X(wx),Y(wy));
      g.rotate(fabricStreetAngle(wx,wy,-0.6)); /* r3 street-aligned */
      /* podium */
      g.fillStyle="rgba(150,134,106,.9)";
      g.fillRect(-bw*0.64,-bh*0.64,bw*1.28,bh*1.28);
      g.globalAlpha=0.880+(h2-0.5)*0.04;
      g.fillStyle=fabricRoofPaint(pal,wx,wy,hh);
      g.fillRect(-bw/2,-bh/2,bw,bh);
      g.globalAlpha=1;
      g.strokeStyle="rgba(245,238,220,.55)";
      g.lineWidth=2*k;g.strokeRect(-bw/2,-bh/2,bw,bh);
      /* glass band + crown light on tall towers */
      g.fillStyle="rgba(70,110,140,.5)";
      g.fillRect(-bw/2,-bh*0.18,bw,bh*0.36);
      if(tall){
        g.fillStyle="rgba(255,214,150,.95)";
        g.beginPath();g.arc(0,0,3.4*k,0,7);g.fill();
      }
      if(hh>0.6){
        g.fillStyle="rgba(255,226,165,"+(0.02+0.035*fabricValue(wx,wy))+")";
        g.fillRect(-bw/4,-bh/4,bw/3.4,bh/3.4);
      }
      g.restore();
    }
    yield "fabric";
  }
  yield "fabric done";
  /* Sheikh Zayed Road wall + metro viaduct, west edge */
  rect(DUB.szrX,0,150,4600,0,"#35322e",null);
  [-46,-16,16,46].forEach(function(off){
    path([[DUB.szrX+off,-2300],[DUB.szrX+off,2300]]);
    g.strokeStyle="rgba(245,242,232,.55)";g.lineWidth=3*k;
    g.setLineDash([26*k,20*k]);g.stroke();g.setLineDash([]);
  });
  path([[DUB.szrX,-2300],[DUB.szrX,2300]]);
  g.strokeStyle="rgba(120,170,90,.8)";g.lineWidth=10*k;
  g.stroke(); /* planted median */
  /* Salik-form gantry (generic, no logo) */
  [-900,300,1400].forEach(function(gy){
    rect(DUB.szrX,gy,190,16,0,"#8a929c",
      "rgba(245,248,252,.8)");
    rect(DUB.szrX,gy+26,120,22,0,"#14532d",
      "rgba(245,248,252,.85)");
  });
  /* metro guideway: beam + piers */
  path([[DUB.metroX,-2300],[DUB.metroX,2300]]);
  g.strokeStyle="#9aa2ac";g.lineWidth=17*k;g.lineCap="round";
  g.stroke();
  path([[DUB.metroX,-2300],[DUB.metroX,2300]]);
  g.strokeStyle="#c8ced4";g.lineWidth=9*k;g.stroke();
  for(var mp=-2200;mp<2300;mp+=180)
    disc(DUB.metroX,mp,11,"#7a828c","rgba(245,248,252,.7)");
  yield "szr metro";
  /* graph roads */
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b],major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#3d3a34":"#45413a";
      g.lineWidth=(major?13:8)*k;g.lineCap="round";g.stroke();
    });
  }
  yield "roads";
  /* Canal + lake + creek: turquoise water, pale promenade */
  path(dubCanalPts(76));g.closePath();
  g.fillStyle="#0d5a74";g.fill();
  path(dubCanalPts(62));g.closePath();
  var wg=g.createLinearGradient(X(-800),Y(-900),X(400),Y(0));
  wg.addColorStop(0,"#12809e");wg.addColorStop(0.5,"#1792b0");
  wg.addColorStop(1,"#0f6e8c");
  g.fillStyle=wg;g.fill();
  [70,-70].forEach(function(off){
    path(dubCurve(DUB.canal,16).map(function(p){
      return [p[0]+off*0.4,p[1]+off];}));
    g.strokeStyle="rgba(240,230,205,.75)";g.lineWidth=5*k;
    g.lineCap="round";g.stroke();
  });
  path(dubBlobPts(DUB.lake,53));g.closePath();
  g.fillStyle="#12809e";g.fill();
  g.strokeStyle="rgba(240,230,205,.85)";g.lineWidth=4*k;
  g.stroke();
  /* fountain arcs on the lake */
  for(var fa=0;fa<7;fa++){
    var fang=-0.6+fa*0.32;
    g.strokeStyle="rgba(220,245,252,.85)";g.lineWidth=3.4*k;
    g.beginPath();
    g.arc(X(DUB.lake.x-40),Y(DUB.lake.y), (46+fa*13)*k,
      fang,fang+0.9);g.stroke();
  }
  path(dubBlobPts(DUB.creek,71));g.closePath();
  g.fillStyle="#0f6e8c";g.fill();
  g.strokeStyle="rgba(240,230,205,.6)";g.lineWidth=4*k;
  g.stroke();
  /* Tolerance Bridge-form: purple-lit deck over canal */
  rect(DUB.tolerance.x,DUB.tolerance.y,300,44,0.72,
    "#4a3a5c","rgba(216,180,254,.95)");
  rect(DUB.tolerance.x,DUB.tolerance.y,300,18,0.72,
    "#35322e",null);
  [-120,-60,0,60,120].forEach(function(off){
    disc(DUB.tolerance.x+off*0.75,DUB.tolerance.y+off*0.66,
      7,"#d8b4fe",null);
  });
  /* canal bridges */
  [[230,-340,0.4],[30,-530,0.5],[-430,-750,0.6]].forEach(
  function(br){
    rect(br[0],br[1],190,36,br[2],"#5c6066",
      "rgba(240,230,205,.75)");
    rect(br[0],br[1],190,15,br[2],"#35322e",null);
  });
  yield "water";
  /* landmark plans (in scene, never markers) */
  /* generic Burj-form: three-petal Y plan, spiral setback
     rings, long shadow. Form only, true in-graph site. */
  var bj=DUB.burj;
  path([[bj.x,bj.y],[bj.x-520,bj.y-430],[bj.x-450,bj.y-520],
    [bj.x+60,bj.y-60]]);g.closePath();
  g.fillStyle="rgba(20,16,12,.34)";g.fill();
  [0.5,2.6,4.7].forEach(function(a){
    path([[bj.x,bj.y],
      [bj.x+Math.cos(a)*96,bj.y+Math.sin(a)*96]]);
    g.strokeStyle="#6f96ac";g.lineWidth=27*k;
    g.lineCap="round";g.stroke();
    path([[bj.x,bj.y],
      [bj.x+Math.cos(a)*96,bj.y+Math.sin(a)*96]]);
    g.strokeStyle="#9fc2d4";g.lineWidth=16*k;g.stroke();
  });
  [38,27,18,11].forEach(function(r,ri){
    disc(bj.x,bj.y,r,ri%2?"#6f96ac":"#9fc2d4",
      "rgba(240,248,252,.95)");
  });
  disc(bj.x,bj.y,9,"#fff6da",null);
  /* mall: three offset roof volumes + skylight clusters
     (scene match, round-02 P1: no slab, no stripes) */
  var bmc=Math.cos(-0.35),bms=Math.sin(-0.35);
  [[-74,20,116,102,"#ac9c7a"],[26,-18,126,114,"#b8a888"],
   [98,32,82,86,"#a08e6c"]].forEach(function(vol,vi){
    var vx=DUB.mall.x+vol[0]*bmc-vol[1]*bms;
    var vy=DUB.mall.y+vol[0]*bms+vol[1]*bmc;
    rect(vx,vy,vol[2],vol[3],-0.35,vol[4],
      "rgba(245,238,220,.85)");
    rect(vx,vy,vol[2]-28,vol[3]-26,-0.35,"#c0b092",null);
    for(var sk=0;sk<6;sk++){
      var sh2=hash(vi*37+sk*11,sk*7);
      var sx2=vol[0]+(sh2-0.5)*(vol[2]-44);
      var sy2=vol[1]+(hash(sk,vi*13)-0.5)*(vol[3]-42);
      rect(DUB.mall.x+sx2*bmc-sy2*bms,
        DUB.mall.y+sx2*bms+sy2*bmc,17,11,-0.35,
        "rgba(110,160,192,.75)",null);
    }
  });
  rect(DUB.souk.x,DUB.souk.y,170,110,-0.2,"#a8885e",
    "rgba(245,232,205,.9)");
  for(var wd=0;wd<4;wd++)
    disc(DUB.souk.x-54+wd*36,DUB.souk.y,13,"#8a6c48",
      "rgba(245,232,205,.9)");
  /* opera dhow-form wedge NE of lake */
  path([[DUB.opera.x-110,DUB.opera.y-40],
    [DUB.opera.x+120,DUB.opera.y+30],
    [DUB.opera.x-30,DUB.opera.y+86]]);g.closePath();
  g.fillStyle="#8d99a2";g.fill();
  g.strokeStyle="rgba(240,248,252,.9)";g.lineWidth=3*k;
  g.stroke();
  /* void cube + perforated shell, Business Bay */
  rect(DUB.opus.x,DUB.opus.y,120,120,0.3,"#667680",
    "rgba(240,248,252,.95)");
  disc(DUB.opus.x,DUB.opus.y,34,"#62543f",
    "rgba(240,248,252,.95)"); /* the void */
  rect(DUB.o14.x,DUB.o14.y,96,140,-0.15,"#e8e2d4",
    "rgba(255,252,244,.95)");
  for(var oh=0;oh<16;oh++){
    var ohh=hash(oh*37,19);
    disc(DUB.o14.x+(ohh-0.5)*70,
      DUB.o14.y+(hash(oh,29)-0.5)*110,6,"#5c5546",null);
  }
  /* Executive Towers rhythm: repeated slabs + podium */
  rect(DUB.execTowers.x,DUB.execTowers.y,340,120,0.25,
    "rgba(150,134,106,.95)",null);
  for(var et=0;et<6;et++)
    rect(DUB.execTowers.x-140+et*56,
      DUB.execTowers.y+((et%2)?26:-26),42,64,0.25,
      et%2?"#a8b0b6":"#c2b498","rgba(245,238,220,.85)");
  /* Business Bay metro station shell */
  rect(DUB.station.x,DUB.station.y,64,300,0,"#8d99a2",
    "rgba(240,248,252,.95)");
  rect(DUB.station.x,DUB.station.y,40,260,0,"#b4c8d4",null);
  disc(DUB.station.x+58,DUB.station.y,16,"#c62f2f",
    "rgba(255,255,255,.95)"); /* generic metro roundel */
  yield "landmarks";
  dubBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  dubBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return dubBackdrop;
}
function scheduleDubaiBackdrop(){
  if(dubBackdrop||dubBakeJob)return dubBackdrop;
  var job={gen:buildDubaiBackdropGen(),cancelled:false};
  dubBakeJob=job;
  dubBakeStats=newBakeStats();
  runBakeJob(job,dubBakeStats,{budgetMs:6,startSync:true,
    isCurrent:function(){return dubBakeJob===job;},
    onDone:function(){dubBakeJob=null;},
    onError:function(){dubBakeJob=null;}});
  return dubBackdrop;
}
function freeDubaiBackdrop(){
  if(dubBakeJob){dubBakeJob.cancelled=true;dubBakeJob=null;}
  if(dubBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(dubBackdrop.canvas);
    dubBackdrop=null;dubBakeStats=newBakeStats();
  }
}
function drawDubaiBackdrop(){
  if(!isDubaiTheme()){freeDubaiBackdrop();return false;}
  var bd=dubBackdrop||scheduleDubaiBackdrop();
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

/* ---- gameplay ground: canal + lake + creek, promenade,
   bridges, metro viaduct, SZR edge. Crisp over backdrop. ---- */
function drawDubaiGround(sc){
  if(!isDubaiTheme()||sc<0.4)return;
  ctx.save();
  ctx.globalAlpha=topviewLod(sc).shoreDetail; /* to9-intro: no 0.55 floor pop */
  if(dubVisible(0,-300,2200)){
    dubPolyWorld(dubCanalPts(72),"rgba(13,90,116,.97)",
      "rgba(240,230,205,.65)",Math.max(1,1.8*sc));
    dubPolyWorld(dubCanalPts(60),"rgba(18,128,158,.96)",null);
    [68,-68].forEach(function(off){
      dubLineWorld(dubCurve(DUB.canal,16).map(function(p){
        return [p[0]+off*0.4,p[1]+off];}),
        "rgba(255,214,150,.55)",Math.max(1,1.6*sc),
        [3*sc,14*sc]);
    });
    /* promenade palms both banks */
    if(sc>0.7)for(var cp2=0;cp2<14;cp2++){
      var ct=cp2/13,ci=Math.min(4,Math.floor(ct*5));
      var cf=ct*5-ci;
      var px=DUB.canal[ci][0]+
        (DUB.canal[ci+1][0]-DUB.canal[ci][0])*cf;
      var py=DUB.canal[ci][1]+
        (DUB.canal[ci+1][1]-DUB.canal[ci][1])*cf;
      if(dubVisible(px,py+86,320))dubPalm(px,py+86,sc,cp2*7+3);
      if(dubVisible(px,py-86,320))dubPalm(px,py-86,sc,cp2*11+5);
    }
    /* bridges + Tolerance purple deck */
    [[230,-340,0.4],[30,-530,0.5],[-430,-750,0.6]].forEach(
    function(br){
      if(!dubVisible(br[0],br[1],460))return;
      dubRectWorld(br[0],br[1],196,38,br[2],"#5c6066",
        "rgba(240,230,205,.8)",Math.max(1,1.4*sc));
      dubRectWorld(br[0],br[1],196,16,br[2],"#35322e",null);
    });
    if(dubVisible(DUB.tolerance.x,DUB.tolerance.y,520)){
      dubRectWorld(DUB.tolerance.x,DUB.tolerance.y,306,46,
        0.72,"#4a3a5c","rgba(216,180,254,.95)",
        Math.max(1.2,2*sc));
      dubRectWorld(DUB.tolerance.x,DUB.tolerance.y,306,18,
        0.72,"#35322e",null);
    }
  }
  if(dubVisible(DUB.lake.x,DUB.lake.y,900)){
    dubPolyWorld(dubBlobPts(DUB.lake,53),
      "rgba(18,128,158,.97)","rgba(240,230,205,.85)",
      Math.max(1.2,2*sc));
    /* fountain jets: animated arcs, generic */
    var pulse=0.75+0.25*Math.sin(performance.now()/900);
    var fs=toScreen(DUB.lake.x-40,DUB.lake.y);
    for(var fj=0;fj<7;fj++){
      ctx.strokeStyle="rgba(220,245,252,"+(0.5*pulse)+")";
      ctx.lineWidth=Math.max(1.2,2*sc);ctx.lineCap="round";
      ctx.beginPath();
      ctx.arc(fs[0],fs[1],(24+fj*11)*sc*pulse,
        -0.7+fj*0.3,-0.7+fj*0.3+0.85);
      ctx.stroke();
    }
  }
  if(dubVisible(DUB.creek.x,DUB.creek.y,1100)){
    dubPolyWorld(dubBlobPts(DUB.creek,71),
      "rgba(15,110,140,.97)","rgba(240,230,205,.6)",
      Math.max(1.2,2*sc));
  }
  /* metro viaduct + station shell, west edge */
  if(dubVisible(DUB.metroX,0,2400)){
    dubLineWorld([[DUB.metroX,-1900],[DUB.metroX,1900]],
      "rgba(154,162,172,.95)",Math.max(2.4,15*sc));
    dubLineWorld([[DUB.metroX,-1900],[DUB.metroX,1900]],
      "rgba(200,206,212,.95)",Math.max(1.6,8*sc));
    for(var mp=-1800;mp<1900;mp+=180){
      if(!dubVisible(DUB.metroX,mp,360))continue;
      var ms=toScreen(DUB.metroX,mp);
      ctx.fillStyle="#7a828c";ctx.beginPath();
      ctx.arc(ms[0],ms[1],Math.max(2,7*sc),0,7);ctx.fill();
    }
    dubRectWorld(DUB.station.x,DUB.station.y,66,306,0,
      "#8d99a2","rgba(240,248,252,.95)",Math.max(1.2,2*sc));
    dubRectWorld(DUB.station.x,DUB.station.y,42,266,0,
      "#b4c8d4",null);
  }
  ctx.restore();
}

/* ---- landmark scene (true form, true site, opaque, no
   labels). Screen-px floor from Paris/NYC rounds. ---- */
function dubLandmarkScale(sc){
  return Math.min(1.0,Math.max(0.4,sc*1.4));
}
function drawDubaiScene(sc){
  if(!isDubaiTheme())return;
  var u=dubLandmarkScale(sc);
  /* Burj-form in TRUE TOP-VIEW plan (district loop): three-petal
     Y footprint with spiral setback tiers shrinking to the needle
     point, glass material, long shadow. Round-02 P1: longer
     glassier wings (~125px across at district, was ~90px) on a
     smaller plaza disc, so the tower outranks the mall. */
  if(dubVisible(DUB.burj.x,DUB.burj.y,1100)){
    var bj=DUB.burj,bs=toScreen(bj.x,bj.y);
    var bu=Math.min(1.22,Math.max(0.72,sc*1.72));
    ctx.fillStyle="rgba(12,10,8,.3)";ctx.beginPath();
    ctx.moveTo(bs[0]-10*bu,bs[1]+18*bu);
    ctx.lineTo(bs[0]-128*bu,bs[1]+96*bu);
    ctx.lineTo(bs[0]-104*bu,bs[1]+112*bu);
    ctx.lineTo(bs[0]+34*bu,bs[1]+6*bu);
    ctx.closePath();ctx.fill();
    ctx.save();ctx.translate(bs[0],bs[1]);ctx.rotate(camPhi-0.35);
    /* plaza apron + fountain-side paving arcs (shrunk: the Y
       wings now overhang it instead of sitting on a tan disc) */
    ctx.fillStyle="rgba(196,182,152,.8)";ctx.beginPath();
    ctx.ellipse(0,6*bu,50*bu,40*bu,0,0,7);ctx.fill();
    ctx.strokeStyle="rgba(120,104,78,.55)";
    ctx.lineWidth=Math.max(1,1.4*bu);
    [41,32].forEach(function(rr){
      ctx.beginPath();ctx.ellipse(0,6*bu,rr*bu,rr*0.78*bu,0,0,7);
      ctx.stroke();
    });
    /* spiral tiers: Y petals shrink + rotate slightly per tier */
    var tiers=[[60,1],[48,0.94],[37,0.88],[26,0.82],[17,0.76]];
    tiers.forEach(function(tr,ti){
      var R=tr[0]*bu;
      ctx.save();ctx.rotate(ti*0.09);
      for(var pet=0;pet<3;pet++){
        ctx.save();ctx.rotate(pet/3*Math.PI*2-Math.PI/2);
        ctx.fillStyle=ti%2?"#6f96ac":"#9fc2d4";
        ctx.beginPath();
        ctx.moveTo(0,-7*bu);
        ctx.quadraticCurveTo(R*0.72,-6*bu,R,0);
        ctx.quadraticCurveTo(R*0.72,6*bu,0,7*bu);
        ctx.closePath();ctx.fill();
        ctx.strokeStyle="rgba(240,248,252,.92)";
        ctx.lineWidth=Math.max(1.1,1.7*bu);ctx.stroke();
        /* glass mullion lines along the petal */
        ctx.strokeStyle="rgba(46,92,122,.9)";
        ctx.lineWidth=Math.max(1,1.5*bu);ctx.beginPath();
        ctx.moveTo(R*0.16,0);ctx.lineTo(R*0.94,0);
        ctx.moveTo(R*0.34,-5*bu);ctx.lineTo(R*0.34,5*bu);
        ctx.moveTo(R*0.55,-4.2*bu);ctx.lineTo(R*0.55,4.2*bu);
        ctx.moveTo(R*0.76,-3*bu);ctx.lineTo(R*0.76,3*bu);
        ctx.stroke();
        ctx.strokeStyle="rgba(235,248,255,.8)";
        ctx.lineWidth=Math.max(1,1.2*bu);ctx.beginPath();
        ctx.moveTo(R*0.2,-2.6*bu);ctx.lineTo(R*0.88,-1.2*bu);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    });
    /* needle point + beacon */
    ctx.fillStyle="#b4c8d4";ctx.beginPath();
    ctx.arc(0,0,8*bu,0,7);ctx.fill();
    ctx.strokeStyle="rgba(255,246,218,.95)";
    ctx.lineWidth=Math.max(1.2,1.8*bu);ctx.stroke();
    ctx.fillStyle="#fff6da";ctx.beginPath();
    ctx.arc(0,0,Math.max(1.8,3*bu),0,7);ctx.fill();
    ctx.restore();
    drawLandmarkLabel(bj.x,bj.y,"BURJ KHALIFA",sc,72);
  }
  /* mall podium + skylights, souk domes, opera wedge */
  if(dubVisible(DUB.mall.x,DUB.mall.y,900)){
    /* mall roof plan, round-02 P1: three offset roof volumes
       with setback terraces and skylight clusters, gaps of
       ground between them; no single slab, no full-width
       stripes, quieter than the Burj above it */
    var mc=Math.cos(-0.35),ms2=Math.sin(-0.35);
    function mallPt(dx,dy){
      return [DUB.mall.x+dx*mc-dy*ms2,DUB.mall.y+dx*ms2+dy*mc];
    }
    [[-74,20,116,102,"#ac9c7a","#b8a888"],
     [26,-18,126,114,"#b8a888","#c4b496"],
     [98,32,82,86,"#a08e6c","#ac9c7a"]].forEach(function(vol,vi){
      var vc=mallPt(vol[0],vol[1]);
      dubRectWorld(vc[0]+5,vc[1]-6,vol[2],vol[3],-0.35,
        "rgba(20,16,12,.28)",null);
      dubRectWorld(vc[0],vc[1],vol[2],vol[3],-0.35,vol[4],
        "rgba(245,238,220,.85)",Math.max(1.1,1.6*sc));
      dubRectWorld(vc[0],vc[1],vol[2]-26,vol[3]-24,-0.35,
        vol[5],null);
      dubRectWorld(vc[0],vc[1],vol[2]-52,vol[3]-46,-0.35,
        vol[4],null);
      /* skylight clusters, never full-width stripes */
      for(var sk=0;sk<7;sk++){
        var sh=detailHash(vi*37+sk*11,sk*7);
        var sp3=mallPt(vol[0]+(sh-0.5)*(vol[2]-44),
          vol[1]+(detailHash(sk,vi*13)-0.5)*(vol[3]-42));
        dubRectWorld(sp3[0],sp3[1],17,11,-0.35,
          "rgba(110,160,192,.75)",null);
      }
    });
    var gc2=mallPt(30,-22);
    dubRectWorld(gc2[0],gc2[1],46,34,-0.35,
      "rgba(88,110,84,.92)","rgba(245,238,220,.7)",
      Math.max(1,1.4*sc)); /* courtyard garden, centre volume */
  }
  if(dubVisible(DUB.souk.x,DUB.souk.y,800)){
    dubRectWorld(DUB.souk.x,DUB.souk.y,170,110,-0.2,
      "#9a7c52","rgba(245,232,205,.92)",Math.max(1.2,1.8*sc));
    for(var wd=0;wd<4;wd++){
      var ws=toScreen(DUB.souk.x-54+wd*36,DUB.souk.y);
      ctx.fillStyle="#8a6c48";ctx.beginPath();
      ctx.arc(ws[0],ws[1],17*u,0,7);ctx.fill();
      ctx.strokeStyle="rgba(245,232,205,.9)";
      ctx.lineWidth=Math.max(1.1,1.6*u);ctx.stroke();
      ctx.strokeStyle="rgba(60,44,28,.65)";
      for(var rb=0;rb<5;rb++){
        var ra=rb/5*Math.PI*2;
        ctx.beginPath();ctx.moveTo(ws[0],ws[1]);
        ctx.lineTo(ws[0]+Math.cos(ra)*17*u,
          ws[1]+Math.sin(ra)*17*u);ctx.stroke();
      }
    }
  }
  if(dubVisible(DUB.opera.x,DUB.opera.y,900)){
    dubPolyWorld([[DUB.opera.x-110,DUB.opera.y-40],
      [DUB.opera.x+120,DUB.opera.y+30],
      [DUB.opera.x-30,DUB.opera.y+86]],"#7e8a94",
      "rgba(240,248,252,.92)",Math.max(1.2,1.8*sc));
    dubLineWorld([[DUB.opera.x-80,DUB.opera.y-18],
      [DUB.opera.x+80,DUB.opera.y+28]],
      "rgba(240,248,252,.7)",Math.max(1,1.6*sc));
  }
  /* void cube + perforated shell */
  if(dubVisible(DUB.opus.x,DUB.opus.y,850)){
    dubRectWorld(DUB.opus.x,DUB.opus.y,122,122,0.3,
      "#5c6a74","rgba(240,248,252,.95)",Math.max(1.2,1.8*sc));
    var os=toScreen(DUB.opus.x,DUB.opus.y);
    ctx.fillStyle="#62543f";ctx.beginPath();
    ctx.arc(os[0],os[1],34*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(240,248,252,.95)";
    ctx.lineWidth=Math.max(1.4,2.2*u);ctx.stroke();
    ctx.fillStyle="rgba(255,214,150,.9)";ctx.beginPath();
    ctx.arc(os[0],os[1],Math.max(2,3.4*u),0,7);ctx.fill();
  }
  if(dubVisible(DUB.o14.x,DUB.o14.y,850)){
    dubRectWorld(DUB.o14.x,DUB.o14.y,98,142,-0.15,
      "#ddd6c6","rgba(255,252,244,.95)",Math.max(1.2,1.8*sc));
    for(var oh=0;oh<18;oh++){
      var ohh=detailHash(oh*37,19);
      var hs=toScreen(DUB.o14.x+(ohh-0.5)*70,
        DUB.o14.y+(detailHash(oh,29)-0.5)*112);
      ctx.fillStyle="#5c5546";ctx.beginPath();
      ctx.arc(hs[0],hs[1],Math.max(1.8,4.4*u),0,7);ctx.fill();
    }
  }
  /* Executive Towers slabs on podium */
  if(dubVisible(DUB.execTowers.x,DUB.execTowers.y,900)){
    dubRectWorld(DUB.execTowers.x,DUB.execTowers.y,344,124,
      0.25,"rgba(150,134,106,.96)",null);
    for(var et=0;et<6;et++)
      dubRectWorld(DUB.execTowers.x-140+et*56,
        DUB.execTowers.y+((et%2)?26:-26),44,66,0.25,
        et%2?"#98a4ac":"#b8a888","rgba(245,238,220,.88)",
        Math.max(1,1.5*sc));
  }
  /* construction tower + crane (Dubai always building) */
  if(dubVisible(-120,640,800)&&sc>0.55){
    dubRectWorld(-120,640,74,74,0.2,"#8a929c",
      "rgba(245,248,252,.9)",Math.max(1.1,1.6*sc));
    for(var fl=0;fl<4;fl++)
      dubRectWorld(-120,640,74-fl*13,74-fl*13,0.2,
        "rgba(200,206,212,.75)",null);
    var cs2=toScreen(-120,640);
    ctx.strokeStyle="#e8b10e";ctx.lineCap="round";
    ctx.lineWidth=Math.max(1.8,2.8*u);
    ctx.beginPath();ctx.moveTo(cs2[0],cs2[1]);
    ctx.lineTo(cs2[0]+4*u,cs2[1]-64*u);
    ctx.lineTo(cs2[0]+62*u,cs2[1]-64*u);ctx.stroke();
    ctx.lineWidth=Math.max(1.2,1.8*u);
    ctx.beginPath();ctx.moveTo(cs2[0]+52*u,cs2[1]-64*u);
    ctx.lineTo(cs2[0]+52*u,cs2[1]-38*u);ctx.stroke();
    ctx.fillStyle="#c62f2f";ctx.beginPath();
    ctx.arc(cs2[0]+4*u,cs2[1]-67*u,Math.max(1.8,2.8*u),0,7);
    ctx.fill();
  }
}

/* ---- transit + ambient traffic (render-only, right-hand):
   metro train on viaduct, abra on canal, city bus, cream
   taxi with coloured roof, boxy SUV traffic. ---- */
function dubRoutePoints(street){
  var pts=[];
  if(typeof EDGES==="undefined")return pts;
  EDGES.forEach(function(e){
    if(e.name!==street)return;
    pts.push([NODES[e.a].x,NODES[e.a].y]);
    pts.push([NODES[e.b].x,NODES[e.b].y]);
  });
  pts.sort(function(p,q){return (p[0]+p[1])-(q[0]+q[1]);});
  return pts;
}
function dubPointAlong(rawPts,dist){
  var pts=dubCurve(rawPts,8),total=0,segs=[];
  for(var i=0;i<pts.length-1;i++){
    var L=Math.hypot(pts[i+1][0]-pts[i][0],
      pts[i+1][1]-pts[i][1]);
    segs.push(L);total+=L;
  }
  if(!total)return {x:0,y:0,ang:0};
  var d=((dist%total)+total)%total;
  for(var j=0;j<segs.length;j++){
    if(d<=segs[j]){
      var t=segs[j]?d/segs[j]:0;
      return {x:pts[j][0]+(pts[j+1][0]-pts[j][0])*t,
        y:pts[j][1]+(pts[j+1][1]-pts[j][1])*t,
        ang:Math.atan2(pts[j+1][1]-pts[j][1],
          pts[j+1][0]-pts[j][0])};
    }
    d-=segs[j];
  }
  var last=pts[pts.length-1];
  return {x:last[0],y:last[1],ang:0};
}
function dubLanePos(pos,ang,off){
  /* right-hand traffic: offset to the right of travel */
  return {x:pos.x+Math.sin(ang)*off,
    y:pos.y-Math.cos(ang)*off};
}
function dubVehicle(x,y,ang,sc,body,roof,len,wid,label){
  var s=toScreen(x,y);
  ctx.save();ctx.translate(s[0],s[1]);
  ctx.rotate(camPhi-ang);
  var L=len*sc,Wd=wid*sc;
  ctx.fillStyle="rgba(0,0,0,.36)";
  ctx.beginPath();ctx.ellipse(3*sc,4*sc,L*0.52,Wd*0.5,0,0,7);
  ctx.fill();
  ctx.fillStyle=body;
  ctx.beginPath();ctx.roundRect(-L/2,-Wd/2,L,Wd,Wd*0.24);
  ctx.fill();
  ctx.strokeStyle="rgba(16,20,28,.85)";
  ctx.lineWidth=Math.max(1,1.4*sc);ctx.stroke();
  ctx.fillStyle="#16222e";
  ctx.beginPath();
  ctx.roundRect(-L*0.3,-Wd*0.38,L*0.52,Wd*0.76,Wd*0.18);
  ctx.fill();
  ctx.fillStyle=roof;
  ctx.beginPath();
  ctx.roundRect(-L*0.18,-Wd*0.32,L*0.3,Wd*0.64,Wd*0.14);
  ctx.fill();
  if(label){
    ctx.fillStyle="#14181e";ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.font="900 "+Math.max(5,4.6*sc)+"px system-ui";
    ctx.fillText(label,-L*0.03,0);
  }
  ctx.restore();
}
function drawDubaiMetroTrain(x,y,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi);
  for(var car=0;car<3;car++){
    var cy=(car-1)*64*sc;
    ctx.fillStyle="rgba(0,0,0,.34)";
    ctx.beginPath();
    ctx.ellipse(4*sc,cy+5*sc,15*sc,32*sc,0,0,7);ctx.fill();
    ctx.fillStyle="#e8eaed";
    ctx.beginPath();
    ctx.roundRect(-13*sc,cy-30*sc,26*sc,60*sc,7*sc);ctx.fill();
    ctx.strokeStyle="rgba(16,20,28,.8)";
    ctx.lineWidth=Math.max(1,1.4*sc);ctx.stroke();
    ctx.fillStyle="#c62f2f";
    ctx.fillRect(-13*sc,cy-30*sc,26*sc,7*sc);
    ctx.fillStyle="#2a4a66";
    for(var wn=0;wn<5;wn++)
      ctx.fillRect(-9*sc,cy+(-20+wn*10)*sc,18*sc,6*sc);
  }
  ctx.restore();
}
function drawDubaiAbra(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.strokeStyle="rgba(220,245,252,.6)";
  ctx.lineWidth=Math.max(1.2,1.8*sc);ctx.lineCap="round";
  ctx.beginPath();
  ctx.arc(-20*sc,0,14*sc,Math.PI*0.7,Math.PI*1.3);ctx.stroke();
  ctx.fillStyle="#7a5a3c";ctx.beginPath();
  ctx.moveTo(20*sc,0);ctx.lineTo(8*sc,-7*sc);
  ctx.lineTo(-16*sc,-6*sc);ctx.lineTo(-20*sc,0);
  ctx.lineTo(-16*sc,6*sc);ctx.lineTo(8*sc,7*sc);
  ctx.closePath();ctx.fill();
  ctx.strokeStyle="rgba(245,232,205,.9)";
  ctx.lineWidth=Math.max(1,1.4*sc);ctx.stroke();
  ctx.fillStyle="#f2ead8";
  ctx.beginPath();ctx.roundRect(-12*sc,-4.6*sc,20*sc,9.2*sc,
    2*sc);ctx.fill();
  ctx.restore();
}
function dubaiTransitPositions(nowMs){
  var t=(nowMs||performance.now())/1000,out=[];
  out.push({kind:"metro",x:DUB.metroX,
    y:Math.round(1500-((t*42)%3000))});
  var abra=dubPointAlong(DUB.canal,300+t*15);
  out.push({kind:"abra",x:Math.round(abra.x),
    y:Math.round(abra.y)});
  var blvd=dubRoutePoints(DUB.busStreets[0]);
  if(blvd.length>1){
    var p=dubPointAlong(blvd,200+t*10);
    out.push({kind:"cityBus",x:Math.round(p.x),
      y:Math.round(p.y)});
    var p2=dubPointAlong(blvd,700-t*12);
    out.push({kind:"creamTaxi",x:Math.round(p2.x),
      y:Math.round(p2.y)});
  }
  var fut=dubRoutePoints(DUB.busStreets[1]);
  if(fut.length>1){
    var p3=dubPointAlong(fut,260+t*11);
    out.push({kind:"suv",x:Math.round(p3.x),
      y:Math.round(p3.y)});
  }
  out.push({kind:"station",x:DUB.station.x,y:DUB.station.y});
  return out;
}
function drawDubaiTransit(sc,nowMs){
  if(!isDubaiTheme()||sc<0.45)return;
  var t=(nowMs||performance.now())/1000;
  var metroY=1500-((t*42)%3000);
  if(dubVisible(DUB.metroX,metroY,520))
    drawDubaiMetroTrain(DUB.metroX,metroY,sc);
  var metroY2=-1500+((t*42+1500)%3000);
  if(dubVisible(DUB.metroX,metroY2,520))
    drawDubaiMetroTrain(DUB.metroX,metroY2,sc);
  var abra=dubPointAlong(DUB.canal,300+t*15);
  if(dubVisible(abra.x,abra.y,420))
    drawDubaiAbra(abra.x,abra.y,abra.ang,sc);
  var abra2=dubPointAlong(DUB.canal,1100-t*13);
  if(dubVisible(abra2.x,abra2.y,420))
    drawDubaiAbra(abra2.x,abra2.y,abra2.ang+Math.PI,sc);
  if(typeof EDGES==="undefined"||sc<0.35)return; /* to9-intro: continuous shoreDetail entry */
  var blvd=dubRoutePoints(DUB.busStreets[0]);
  if(blvd.length>1){
    var p1=dubPointAlong(blvd,200+t*10);
    var q1=dubLanePos(p1,p1.ang,5.4);
    if(dubVisible(q1.x,q1.y,340))
      dubVehicle(q1.x,q1.y,p1.ang,sc,"#e8eaed","#c62f2f",
        34,11,"BUS");
    var p1b=dubPointAlong(blvd,700-t*12);
    var a1b=p1b.ang+Math.PI;
    var q1b=dubLanePos(p1b,a1b,5);
    if(dubVisible(q1b.x,q1b.y,300))
      dubVehicle(q1b.x,q1b.y,a1b,sc,"#f2ead8","#c62f2f",
        17,8.4,"TAXI");
  }
  var fut=dubRoutePoints(DUB.busStreets[1]);
  if(fut.length>1){
    var p2=dubPointAlong(fut,260+t*11);
    var q2=dubLanePos(p2,p2.ang,5.2);
    if(dubVisible(q2.x,q2.y,320))
      dubVehicle(q2.x,q2.y,p2.ang,sc,"#f4f6f8","#e8eaed",
        19,9.4,null);
    var p2b=dubPointAlong(fut,820-t*10);
    var a2b=p2b.ang+Math.PI;
    var q2b=dubLanePos(p2b,a2b,5);
    if(dubVisible(q2b.x,q2b.y,300))
      dubVehicle(q2b.x,q2b.y,a2b,sc,"#f2ead8","#eab308",
        17,8.4,"TAXI");
  }
}

/* ---- UAE markings: yellow box junctions, BUS/TAXI lane
   text, 60 roundels, red/white kerbs, lane arrows in the
   right lane, zebra + stop lines. Replaces Seattle paint. */
function drawDubaiMarkings(sc,viewR){
  var f=typeof streetFurniture==="function"?
    streetFurniture():null;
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
      ctx.strokeStyle="rgba(245,242,232,.55)";
      ctx.lineWidth=Math.max(1,0.6*sc);ctx.lineCap="butt";
      ctx.setLineDash([5*sc,6*sc]);ctx.beginPath();
      var s1=toScreen(a.x+ux*18,a.y+uy*18);
      var s2=toScreen(b.x-ux*18,b.y-uy*18);
      ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
      ctx.stroke();ctx.setLineDash([]);
    }
    /* red/white kerb paint on majors */
    if(major&&sc>0.8){
      [1,-1].forEach(function(sd){
        var off=sd*(dims.edge-0.8);
        for(var kd=24;kd<e.len-24;kd+=16){
          groundLine(a.x+ux*kd+px*off,a.y+uy*kd+py*off,
            a.x+ux*(kd+8)+px*off,a.y+uy*(kd+8)+py*off,
            (kd/16)%2?"rgba(198,47,47,.75)":
              "rgba(245,242,232,.75)",
            Math.max(1.4,1.8*sc));
        }
      });
    }
    /* BUS / TAXI lane text on boulevard streets */
    if(DUB.busStreets.indexOf(e.name)>=0&&e.len>110&&sc>1.1){
      var mx=a.x+ux*e.len*0.5+px*(dims.casing/2-4);
      var my=a.y+uy*e.len*0.5+py*(dims.casing/2-4);
      var ms=toScreen(mx,my);
      ctx.save();ctx.translate(ms[0],ms[1]);
      ctx.rotate(camPhi-Math.atan2(uy,ux));
      ctx.fillStyle="rgba(245,242,232,.92)";
      ctx.font="900 "+Math.min(11,Math.max(7,3.6*sc))+
        "px system-ui";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText(e.i%2?"BUS":"TAXI",0,0);
      ctx.restore();
    }
    /* 60 roundel road paint, rationed on majors */
    if(major&&e.i%6===2&&e.len>110&&sc>0.9){
      var cx2=a.x+ux*e.len*0.5,cy2=a.y+uy*e.len*0.5;
      var cs=toScreen(cx2,cy2);
      ctx.save();ctx.translate(cs[0],cs[1]);
      ctx.rotate(camPhi-Math.atan2(uy,ux));
      ctx.strokeStyle="rgba(198,47,47,.9)";
      ctx.lineWidth=Math.max(1.6,1.4*sc);
      ctx.beginPath();ctx.arc(0,0,7*sc,0,7);ctx.stroke();
      ctx.fillStyle="rgba(245,242,232,.95)";
      ctx.font="900 "+Math.min(13,Math.max(8,5.4*sc))+
        "px system-ui";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText("60",0,0.5);
      ctx.restore();
    }
    if(ONEWAY[e.i]){
      var dir2=ONEWAY[e.i],avx=ux*dir2,avy=uy*dir2;
      var rx2=-avy,ry2=avx; /* right lane */
      var lane=dims.laneOff*0.9;
      for(var d=38;d<e.len-26;d+=60){
        groundArrow(a.x+ux*d+rx2*lane,a.y+uy*d+ry2*lane,
          Math.atan2(avy,avx),8.5,null);
      }
    }
  });
  /* junctions: yellow box + zebra + right stop line */
  f.junctions.forEach(function(j){
    if(j.deg<3||!visible(j.x,j.y,80))return;
    var hasMajor=j.arms.some(function(a){
      return a.cls==="major";});
    if(hasMajor&&sc>0.75){
      var js=toScreen(j.x,j.y);
      ctx.save();ctx.translate(js[0],js[1]);ctx.rotate(camPhi);
      ctx.strokeStyle="rgba(250,204,21,.8)";
      ctx.lineWidth=Math.max(1.4,1.6*sc);
      var bs2=15*sc;
      ctx.strokeRect(-bs2,-bs2,bs2*2,bs2*2);
      ctx.beginPath();
      ctx.moveTo(-bs2,-bs2);ctx.lineTo(bs2,bs2);
      ctx.moveTo(bs2,-bs2);ctx.lineTo(-bs2,bs2);
      ctx.stroke();ctx.restore();
    }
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
        var lx=j.x+arm.ux*(crossAt+6.2);
        var ly=j.y+arm.uy*(crossAt+6.2);
        groundLine(lx,ly,lx-px*dims.edge*0.92,
          ly-py*dims.edge*0.92,
          "rgba(245,242,232,.7)",Math.max(1.2,0.9*sc));
      }else if(arm.cls==="minor"&&hasMajor){
        var gx=j.x+arm.ux*(crossAt+5);
        var gy=j.y+arm.uy*(crossAt+5);
        [0,2.6].forEach(function(off){
          groundLine(gx+arm.ux*off,gy+arm.uy*off,
            gx+arm.ux*off-px*dims.edge*0.92,
            gy+arm.uy*off-py*dims.edge*0.92,
            "rgba(245,242,232,.66)",Math.max(1.1,0.8*sc));
        });
      }
    });
  });
}

/* ---- UAE signs (generic forms): bilingual Arabic+English
   blades + green guide signs, 60 roundel, STOP, GIVE WAY,
   no-entry, mandatory blue disc, parking P, metro totem,
   taxi rank, camera warning, Salik-form gantry sign.
   Street scale only, culled readable. ---- */
function dubSignAt(x,y,paint,u){
  var s=toScreen(x,y);
  if(s[0]<-150||s[0]>W+150||s[1]<-150||s[1]>H+150)return;
  ctx.save();ctx.translate(s[0],s[1]);paint(u);ctx.restore();
}
function paintDubBlade(u,ar,en){
  var w=Math.max(74*u,(en.length*4.6+18)*u),h=26*u;
  signPost(u,26*u);
  ctx.fillStyle="#14532d";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="rgba(248,250,252,.92)";ctx.lineWidth=1.4*u;
  roundRect(-w/2+1*u,-h/2+1*u,w-2*u,h-2*u,1.6*u);ctx.stroke();
  ctx.fillStyle="#f8fafc";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+(8.6*u)+"px system-ui";
  ctx.fillText(ar,0,-6*u);
  ctx.font="700 "+(6.4*u)+"px system-ui";
  ctx.fillText(en.toUpperCase(),0,6.4*u);
}
function paintDubGuide(u,ar,en){
  var w=Math.max(84*u,(en.length*5.4+22)*u),h=30*u;
  signPost(u,30*u);
  ctx.fillStyle="#166534";
  roundRect(-w/2,-h/2,w,h,2.4*u);ctx.fill();
  ctx.strokeStyle="rgba(248,250,252,.95)";ctx.lineWidth=1.6*u;
  roundRect(-w/2+1.2*u,-h/2+1.2*u,w-2.4*u,h-2.4*u,2*u);
  ctx.stroke();
  ctx.fillStyle="#f8fafc";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+(9.4*u)+"px system-ui";
  ctx.fillText(ar,-6*u,-7*u);
  ctx.font="800 "+(7.6*u)+"px system-ui";
  ctx.fillText(en.toUpperCase(),-6*u,7.4*u);
  ctx.beginPath();
  ctx.moveTo(w/2-15*u,-5*u);ctx.lineTo(w/2-6*u,0);
  ctx.lineTo(w/2-15*u,5*u);ctx.closePath();ctx.fill();
}
function paintDubSpeed60(u){
  signPost(u,20*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.arc(0,0,13*u,0,7);ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=4.2*u;ctx.beginPath();
  ctx.arc(0,0,10.6*u,0,7);ctx.stroke();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(11.4*u)+"px system-ui";
  ctx.fillText("60",0,-1.4*u);
  ctx.font="800 "+(6*u)+"px system-ui";
  ctx.fillText("٦٠",0,7.6*u); /* Arabic-Indic below */
}
function paintDubStop(u){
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
  ctx.font="900 "+(7.6*u)+"px system-ui";
  ctx.fillText("STOP",0,-3*u);
  ctx.font="800 "+(7*u)+"px system-ui";
  ctx.fillText("قف",0,5.4*u);
}
function paintDubGiveWay(u){
  signPost(u,19*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.moveTo(-13*u,-10*u);ctx.lineTo(13*u,-10*u);
  ctx.lineTo(0,12*u);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3.4*u;
  ctx.lineJoin="round";ctx.stroke();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(4.8*u)+"px system-ui";
  ctx.fillText("GIVE WAY",0,-5*u);
}
function paintDubNoEntry(u){
  signPost(u,18*u);
  ctx.fillStyle="#c62f2f";ctx.beginPath();
  ctx.arc(0,0,12*u,0,7);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.6*u;ctx.stroke();
  ctx.fillStyle="#f6f7f8";
  ctx.fillRect(-8.4*u,-2.7*u,16.8*u,5.4*u);
}
function paintDubMandatory(u){
  signPost(u,18*u);
  ctx.fillStyle="#14509e";ctx.beginPath();
  ctx.arc(0,0,12*u,0,7);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.6*u;ctx.stroke();
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.moveTo(-3*u,-8*u);ctx.lineTo(6*u,0);ctx.lineTo(-3*u,8*u);
  ctx.lineTo(-3*u,3.4*u);ctx.lineTo(-8*u,3.4*u);
  ctx.lineTo(-8*u,-3.4*u);ctx.lineTo(-3*u,-3.4*u);
  ctx.closePath();ctx.fill();
}
function paintDubParking(u){
  signPost(u,18*u);
  ctx.fillStyle="#14509e";
  roundRect(-11*u,-11*u,22*u,22*u,2*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.5*u;
  roundRect(-11*u,-11*u,22*u,22*u,2*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(14*u)+"px system-ui";
  ctx.fillText("P",0,0.6*u);
}
function paintDubMetro(u){
  signPost(u,24*u);
  ctx.fillStyle="#c62f2f";ctx.beginPath();
  ctx.arc(0,-4*u,13*u,0,7);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=2*u;ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(13*u)+"px system-ui";
  ctx.fillText("M",0,-3.4*u);
  ctx.fillStyle="#14181e";
  ctx.font="800 "+(6.4*u)+"px system-ui";
  ctx.fillText("المترو METRO",0,14*u);
}
function paintDubTaxiRank(u){
  signPost(u,18*u);
  ctx.fillStyle="#f2ead8";
  roundRect(-13*u,-13*u,26*u,26*u,2*u);ctx.fill();
  ctx.strokeStyle="#14181e";ctx.lineWidth=1.5*u;
  roundRect(-13*u,-13*u,26*u,26*u,2*u);ctx.stroke();
  ctx.fillStyle="#c62f2f";
  ctx.fillRect(-13*u,-13*u,26*u,8*u);
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(7.4*u)+"px system-ui";
  ctx.fillText("TAXI",0,3.4*u);
  ctx.font="800 "+(6*u)+"px system-ui";
  ctx.fillText("أجرة",0,10*u);
}
function paintDubCamera(u){
  var w=24*u,h=30*u;signPost(u,21*u);
  ctx.fillStyle="#f4f1e8";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#22262c";ctx.lineWidth=1.4*u;
  roundRect(-w/2,-h/2,w,h,2*u);ctx.stroke();
  ctx.fillStyle="#14181e";
  ctx.beginPath();ctx.roundRect(-8*u,-11*u,16*u,11*u,2*u);
  ctx.fill();
  ctx.fillStyle="#5ee7ff";ctx.beginPath();
  ctx.arc(0,-5.5*u,3.6*u,0,7);ctx.fill();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(5.2*u)+"px system-ui";
  ctx.fillText("CAMERA",0,5*u);
  ctx.font="800 "+(6*u)+"px system-ui";
  ctx.fillText("رادار",0,11*u);
}
function drawDubaiSigns(sc,viewR){
  if(!isDubaiTheme()||typeof EDGES==="undefined")return;
  if(sc<1.25)return; /* street scale only, no confetti */
  var u=Math.max(0.68,Math.min(0.95,sc/2.9));
  var guides=[["وسط المدينة","Downtown"],
    ["الخليج التجاري","Business Bay"],
    ["دبي مول","Dubai Mall"],["القناة","Canal"],
    ["برج خليفة","Burj Khalifa"]];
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
      if(dubOnGreen(x,y))return;
      dubSignAt(x,y,paint,u);
    }
    var en=DUB.streetEn[e.name];
    if(e.i%7===3&&L>90&&en)
      place(0.3,1,function(uu){
        paintDubBlade(uu,e.name,en);});
    if(e.i%9===4&&L>90)
      place(0.35,-1,paintDubSpeed60);
    if(major&&e.i%11===5&&L>110)
      place(0.55,-1,function(uu){
        var gd=guides[e.i%guides.length];
        paintDubGuide(uu,gd[0],gd[1]);});
    if(ONEWAY[e.i]&&e.i%6===3&&L>90)
      place(0.4,-1,paintDubMandatory);
    if(ONEWAY[e.i]&&e.i%8===5&&L>90)
      place(0.78,1,paintDubNoEntry);
    if(!major&&e.i%11===6&&L>90)
      place(0.62,1,paintDubGiveWay);
    if(!major&&e.i%13===7&&L>90)
      place(0.5,-1,paintDubStop);
    if(major&&e.i%13===8&&L>100)
      place(0.66,1,paintDubParking);
    if(major&&e.i%17===9&&L>110)
      place(0.45,1,paintDubCamera);
  });
  DUB.metroEntrances.forEach(function(me){
    if(Math.hypot(me.x-cam.x,me.y-cam.y)>viewR+40)return;
    dubSignAt(me.x,me.y,paintDubMetro,u);
  });
  DUB.taxiRanks.forEach(function(tr){
    if(Math.hypot(tr.x-cam.x,tr.y-cam.y)>viewR+40)return;
    dubSignAt(tr.x,tr.y,paintDubTaxiRank,u);
  });
}

/* ---- validator / evidence info ---- */
function validateDubaiAssets(){
  var errors=[];
  if(!currentMap||currentMap.id!=="dubai-business-bay")
    return {ok:false,errors:["not Dubai"]};
  if(!currentMap.introZoom)errors.push("introZoom off");
  if(DUB.burj.h!==828)errors.push("burj height not 828");
  if(!(DUB.burj.x>150&&DUB.burj.y>150))
    errors.push("burj not NE in-graph");
  if(!dubInWater(DUB.lake.x,DUB.lake.y,0))
    errors.push("lake centre not in water");
  if(!dubInWater(-110,-610,0))
    errors.push("canal centreline not in water");
  if(dubInWater(0,0,0))errors.push("graph centre in water");
  if(!dubOnGreen(DUB.lake.x,DUB.lake.y))
    errors.push("sign cull misses lake");
  if(!dubOnGreen(DUB.metroX,0))
    errors.push("sign cull misses metro corridor");
  if(dubOnGreen(0,0))errors.push("sign cull blocks graph");
  if(!(DUB.metroX<-860))errors.push("metro not west edge");
  if(!(DUB.opus.x<-300&&DUB.opus.y<-150))
    errors.push("opus not Business Bay SW");
  var busPts=dubRoutePoints(DUB.busStreets[0]);
  if(busPts.length<3)errors.push("bus route points "+busPts.length);
  var mb=Math.ceil(2600*0.22)*Math.ceil(4600*0.22)*4/1048576;
  if(mb>64)errors.push("backdrop over budget "+mb);
  /* Caption pill honest screen space + crop: portrait
     ratio, heroes inside 12..378px at 390 wide. */
  var fit=Math.min(390/DUB.frame.w,844/DUB.frame.h)*1.015;
  var fy1=DUB.frame.y+DUB.frame.h/2;
  var fy0=DUB.frame.y-DUB.frame.h/2;
  [[DUB.burj,110],[DUB.mall,130],[DUB.opus,90],
   [DUB.o14,90],[DUB.execTowers,150],[DUB.station,40],
   [DUB.opera,90],[DUB.tolerance,130]
  ].forEach(function(pair){
    var sx=195+(pair[0].x-DUB.frame.x)*fit;
    if(sx-pair[1]*fit<12||sx+pair[1]*fit>378)
      errors.push("landmark cropped x="+pair[0].x);
    if(pair[0].y-pair[1]<fy0||pair[0].y+pair[1]>fy1)
      errors.push("landmark cropped y="+pair[0].y);
  });
  if(Math.abs(DUB.frame.w/DUB.frame.h-390/844)>0.09)
    errors.push("frame ratio deadband");
  var visH=844/fit;
  if(DUB.frame.y-visH/2<-2300||DUB.frame.y+visH/2>2300)
    errors.push("backdrop does not cover portrait height");
  return {ok:errors.length===0,errors:errors,
    busPoints:busPts.length,backdropMB:Math.round(mb*10)/10,
    frame:DUB.frame,district:dubDistrict(0,0),
    burjFromGraphM:Math.round(
      Math.hypot(DUB.burj.x,DUB.burj.y))};
}
function dubaiInfo(){
  return {backdropReady:!!dubBackdrop,
    transit:dubaiTransitPositions(),
    bake:bakeSnapshot(dubBakeStats),
    validate:validateDubaiAssets()};
}
