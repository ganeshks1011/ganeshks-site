"use strict";
/* =====================================================================
   MODULE 7o · PONDICHERRY CITY ASSETS (city 13/13, Dubai
   template, Sydney/Tokyo round-2/3 lessons from the start)
   Original procedural art only: no crests/logos, no satellite
   tiles. Map geometry is the OSM-derived White Town graph in
   01a-city-maps.js (attribution in map data). Pattern
   (07c-07n): one module (constants in the map's metre frame,
   backdrop bake, promenade/canal ground, landmark scene,
   transit, IRC + French/Tamil signs, validator) plus small
   named hooks in 07-render.js; introZoom already on the map.
   Geography bearing-true, PORTRAIT frame: White Town French
   grid at origin (Mission/Bussy/Romain Rolland/Suffren/Dumas),
   Goubert Avenue Promenade + rock seawall + Bay of Bengal
   east, old lighthouse (1836) at its true promenade site,
   Gandhi statue + 8 granite pillars, French War Memorial,
   Town Hall/Customs House, Bharathi Park + Aayi Mandapam +
   Raj Nivas, yellow French Consulate form, Notre Dame des
   Anges + Immaculate Conception church forms, Manakula
   Vinayagar gopuram form, Grand Canal line west dividing
   White Town from the denser Tamil Quarter. Out-of-crop
   icons (new lighthouse, Matrimandir/Auroville) omitted,
   never pulled in-map; no sand beach (Rock Beach).
   Player: saturated yellow auto, black canopy, PY-01 plate
   (ASSETS-PONDICHERRY sec.10 P0: was Delhi green-yellow).
   Police: white Bolero-class SUV, red POLICE lettering,
   red/blue bar, no crest, no invented brown/teal stripes.
   Road language: IRC:67 shape coding + blue/white enamel
   French/Tamil street blades (Rue Dumas, Rue Romain
   Rolland, Goubert Avenue), no-entry/one-way blue discs,
   30 roundel, no-parking, green direction boards, police
   barricade board, left-hand traffic, km/h.
   Seam LOD feather from the start: 128m bake feather,
   ground tones matched to this plate. Landmarks opaque,
   upright screen-space where tall, no labels, no target
   rings, no plan silhouettes that fall over (Tokyo R3).
   Signs culled readable, never on sea/promenade/park/canal.
   ===================================================================== */
var PON={
  lighthouse:{x:455,y:120,h:29},
  gandhi:{x:452,y:-30},
  warMemorial:{x:452,y:-205},
  townHall:{x:415,y:55},
  leCafe:{x:455,y:235},
  bharathiPark:{x:288,y:-78,rx:85,ry:95},
  aayi:{x:288,y:-78},
  rajNivas:{x:200,y:-78},
  consulate:{x:385,y:-275},
  notreDame:{x:395,y:-360},
  immaculate:{x:55,y:315},
  temple:{x:305,y:300},
  canalX:-150,
  seaX:478,
  promenadeX:452,
  /* Portrait frame: Tamil Quarter west to Bay of Bengal
     east, White Town north to Notre Dame south. Caption
     pill lands on canal-side fabric SW (validator checks
     heroes inside frame, ratio deadband). */
  frame:{x:90,y:-40,w:1060,h:2300},
  busStreets:["Mahatma Gandhi Road","Jawaharlal Nehru Street"],
  autoStreets:["Mission Street","Bussy Street"],
  /* French blade pairs: OSM street -> enamel plate text */
  blades:{
    "Dumas Street":"Rue Dumas",
    "Suffren Street":"Rue Suffren",
    "Romain Rolland Street":"Rue Romain Rolland",
    "Rue François Martin":"Rue François Martin",
    "Goubert Avenue":"Goubert Avenue",
    "Marine Street":"Rue de la Marine",
    "Mission Street":"Mission Street",
    "Bussy Street":"Bussy Street"}
};
function isPondicherryTheme(){
  return !!(currentTheme&&currentTheme.id==="pondicherry");
}
function ponInSea(x,y,pad){
  return x>PON.seaX-(pad||0);
}
function ponOnGreen(x,y){
  if(ponInSea(x,y,6))return true;
  if(x>PON.promenadeX-16)return true; /* promenade band */
  var dx=(x-PON.bharathiPark.x)/PON.bharathiPark.rx;
  var dy=(y-PON.bharathiPark.y)/PON.bharathiPark.ry;
  if(dx*dx+dy*dy<1.15)return true;
  if(Math.abs(x-PON.canalX)<16)return true;
  return false;
}
function ponDistrict(x,y){
  if(x>400)return "promenade";
  if(x>PON.canalX)return "whitetown";
  return "tamil";
}
function ponArchetypeDistrict(x,y){
  return ponDistrict(x,y);
}
function ponVisible(x,y,pad){
  var r=Math.hypot(W,H)/2/Math.max(0.05,viewScale())+(pad||0);
  return Math.hypot(x-cam.x,y-cam.y)<r;
}
function ponPolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1.5;
    ctx.stroke();}
}
function ponLineWorld(pts,color,lw,dash){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.strokeStyle=color;ctx.lineWidth=lw||1.5;
  ctx.lineCap="round";ctx.lineJoin="round";
  if(dash)ctx.setLineDash(dash);
  ctx.stroke();ctx.setLineDash([]);
}
function ponRectWorld(cx,cy,w,h,ang,fill,stroke,lw){
  var c=Math.cos(ang||0),sn=Math.sin(ang||0);
  var pts=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]
    .map(function(p){
      return [cx+p[0]*c-p[1]*sn,cy+p[0]*sn+p[1]*c];});
  ponPolyWorld(pts,fill,stroke,lw);
}
function ponCurve(pts,steps){
  if(pts.length<3)return pts.slice();
  var out=[];
  for(var i=0;i<pts.length-1;i++){
    var p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1];
    var p3=pts[Math.min(pts.length-1,i+2)];
    for(var j=0;j<steps;j++){
      var t=j/steps,t2=t*t,t3=t2*t;
      out.push([
        0.5*((2*p1[0])+(-p0[0]+p2[0])*t+
          (2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+
          (-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
        0.5*((2*p1[1])+(-p0[1]+p2[1])*t+
          (2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+
          (-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]);
    }
  }
  out.push(pts[pts.length-1]);
  return out;
}
function ponBlobPts(e,seed){
  var pts=[];
  for(var i=0;i<18;i++){
    var a=i/18*Math.PI*2;
    var r=0.86+detailHash(seed,i*7)*0.24;
    pts.push([e.x+Math.cos(a)*e.rx*r,
      e.y+Math.sin(a)*e.ry*r]);
  }
  return pts;
}
function ponPalm(x,y,sc,seed){
  var s=toScreen(x,y);
  var r=Math.max(4,11*sc);
  ctx.strokeStyle="rgba(30,90,46,.92)";
  ctx.lineWidth=Math.max(1.2,2*sc);ctx.lineCap="round";
  for(var i=0;i<7;i++){
    var a=i/7*Math.PI*2+detailHash(seed,i)*0.6;
    ctx.beginPath();ctx.moveTo(s[0],s[1]);
    ctx.quadraticCurveTo(s[0]+Math.cos(a)*r*0.7,
      s[1]+Math.sin(a)*r*0.7-2*sc,
      s[0]+Math.cos(a)*r,s[1]+Math.sin(a)*r+2*sc);
    ctx.stroke();
  }
  if(detailHash(seed,99)>0.45){ /* bougainvillea spill */
    ctx.fillStyle="rgba(214,51,108,.85)";
    for(var b=0;b<5;b++){
      var ba=detailHash(seed,b*3)*Math.PI*2;
      ctx.beginPath();
      ctx.arc(s[0]+Math.cos(ba)*r*0.55,
        s[1]+Math.sin(ba)*r*0.55,Math.max(1.4,2.6*sc),0,7);
      ctx.fill();
    }
  }
}
function ponRainTree(x,y,sc,seed){
  var s=toScreen(x,y);
  var r=Math.max(6,17*sc);
  ctx.fillStyle="rgba(24,74,38,.94)";
  ctx.beginPath();ctx.arc(s[0],s[1],r,0,7);ctx.fill();
  ctx.fillStyle="rgba(46,120,62,.9)";
  ctx.beginPath();
  ctx.arc(s[0]-r*0.3,s[1]-r*0.25,r*0.62,0,7);ctx.fill();
  ctx.beginPath();
  ctx.arc(s[0]+r*0.34,s[1]+r*0.2,r*0.55,0,7);ctx.fill();
}

/* ---- backdrop bake: whole White Town top view ---- */
var ponBackdrop=null,ponBakeJob=null;
var ponBakeStats=newBakeStats();
function* buildPondicherryBackdropGen(){
  var minX=-760,maxX=1240,minY=-1620,maxY=1620,k=0.22;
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
    path(ponBlobPts(e,seed));g.closePath();
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=3*k;g.stroke();}
  }
  /* ground: warm mustard-grey White Town tone, matched by
     the detail layer ground in 07-render (seam tone match) */
  var lg=g.createLinearGradient(0,0,c.width,c.height);
  lg.addColorStop(0,"#5f5748");lg.addColorStop(0.55,"#57503f");
  lg.addColorStop(1,"#4c4636");
  g.fillStyle=lg;g.fillRect(0,0,c.width,c.height);
  yield "ground";
  for(var pi=0;pi<44;pi++){
    var ph=hash(pi*47,23),py2=-1560+ph*3120;
    var px2=-720+hash(pi,67)*1180;
    if(px2>PON.seaX-40)continue;
    g.fillStyle=ph>0.5?"rgba(227,178,60,.08)":
      "rgba(24,30,24,.13)";
    g.beginPath();
    g.ellipse(X(px2),Y(py2),(150+ph*260)*k,(100+ph*190)*k,
      ph*2.4,0,7);g.fill();
  }
  yield "tone patches";
  /* district fabric: yellow/white colonial east of canal,
     denser warm Franco-Tamil west. Never sea/park/promenade. */
  var roofs={whitetown:["#e3b23c","#f2ead8","#d9a441",
      "#efe3c2","#e8c766"],
    tamil:["#c96f4a","#b98a4e","#a8763e","#d9a441","#8a6a4a"],
    promenade:["#f2ead8","#e3b23c"]};
  var clearings=[PON.lighthouse,PON.gandhi,PON.warMemorial,
    PON.townHall,PON.aayi,PON.rajNivas,PON.consulate,
    PON.notreDame,PON.immaculate,PON.temple];
  for(var bx=-740;bx<470;bx+=52){ /* r2 merged parcels */
    for(var by=-1580;by<1580;by+=52){
      if(((by+1580)/52)%2===0)yield "fabric"; /* perf r1 slice cap */
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var wx=bx+fabricRowShift(by,52)+(hh-0.5)*14,wy=by+(h2-0.5)*14; /* r3 row stagger */
      if(wx>PON.promenadeX-30)continue;
      if(Math.abs(wx-PON.canalX)<24)continue;
      if(ponOnGreen(wx,wy))continue;
      var dist=ponDistrict(wx,wy);
      if(hh<(dist==="tamil"?0.04:0.09))continue;
      var blocked=false;
      for(var ci=0;ci<clearings.length;ci++){
        if(Math.hypot(wx-clearings[ci].x,
           wy-clearings[ci].y)<105){blocked=true;break;}
      }
      if(blocked)continue;
      if(hh>0.95&&fabricInCanopy(wx,wy)){
        fabricCanopyMass(g,X(wx),Y(wy),(13+h2*11)*k,hh);
        continue;
      }
      var pal=roofs[dist]||roofs.whitetown;
      var bw=(dist==="tamil"?32+h2*24:38+h2*32)*k;
      var bh=(dist==="tamil"?29+hh*20:32+hh*26)*k;
      var fp=fabricParcelPlan(bx,by,52); /* blockers2 block plan */
      if(fp.skip)continue;
      bw*=fp.wMul;bh*=fp.hMul;wx+=fp.dx;wy+=fp.dy;
      g.save();
      if(fabricOnRoad(wx,wy))continue; /* r3: no parcel on a road */
      g.translate(X(wx),Y(wy));
      g.rotate(fabricStreetAngle(wx,wy,(dist==="tamil"?0.32:0.02))); /* r3 street-aligned */
      g.globalAlpha=0.670+(h2-0.5)*0.04;
      g.fillStyle=fabricRoofPaint(pal,wx,wy,hh);
      g.fillRect(-bw/2,-bh/2,bw,bh);
      g.globalAlpha=1;
      /* compound wall line: White Town street edge */
      if(dist==="whitetown"){
        g.strokeStyle="rgba(242,234,216,.5)";
        g.lineWidth=1.8*k;
        g.strokeRect(-bw/2-3*k,-bh/2-3*k,bw+6*k,bh+6*k);
      }
      g.fillStyle="rgba(40,34,22,.45)";
      g.fillRect(-bw/2,-1.4*k,bw,2.8*k);
      /* parapet + roof plant + courtyard tree + seam: fabric
         roofs read as buildings, not confetti slabs */
      g.strokeStyle="rgba(16,18,22,.28)";
      g.lineWidth=Math.max(1,1.7*k);
      g.strokeRect(-bw/2+1.7*k,-bh/2+1.7*k,bw-3.4*k,bh-3.4*k);
      if(h2>0.4){
        g.fillStyle="rgba(22,24,28,.20)";
        g.fillRect(-bw*0.34,-bh*0.32,bw*0.22,bh*0.2);
      }
      if(hh>0.84&&fabricInCanopy(wx,wy)){ /* canopy mass, cluster core only (r2) */
        fabricCanopyMass(g,bw*0.22,bh*0.16,Math.min(bw,bh)*0.3,hh);
      }
      g.strokeStyle="rgba(255,244,220,.15)";
      g.lineWidth=Math.max(1,1.1*k);
      g.beginPath();g.moveTo(-bw/2,0);g.lineTo(bw/2,0);g.stroke();
      g.restore();
    }
    yield "fabric";
  }
  yield "fabric done";
  /* Bay of Bengal east + rock seawall + promenade band */
  var wg=g.createLinearGradient(X(PON.seaX),0,c.width,0);
  wg.addColorStop(0,"#14607e");wg.addColorStop(0.5,"#0f4a6e");
  wg.addColorStop(1,"#0a3550");
  g.fillStyle=wg;
  g.fillRect(X(PON.seaX),0,c.width-X(PON.seaX),c.height);
  for(var bs=0;bs<36;bs++){
    var bh2=hash(bs*37,91);
    var bx2=PON.seaX+60+bh2*620,by3=-1500+hash(bs,53)*3000;
    g.strokeStyle="rgba(200,238,250,.26)";g.lineWidth=2.4*k;
    g.beginPath();g.moveTo(X(bx2),Y(by3));
    g.lineTo(X(bx2+70+bh2*100),Y(by3+8));g.stroke();
    if(bs%5===0)rect(bx2+30,by3+26,42,10,0.12,"#e6ecf0",
      "rgba(30,60,80,.7)"); /* fishing boat, backdrop */
  }
  /* promenade paving band west of seawall */
  rect(PON.promenadeX,0,52,3240,0,"#a99a7c",null);
  rect(PON.promenadeX,0,36,3240,0,"#b8a888",null);
  for(var pv=-1560;pv<1600;pv+=64){
    path([[PON.promenadeX-18,pv],[PON.promenadeX+18,pv]]);
    g.strokeStyle="rgba(90,78,56,.5)";g.lineWidth=2*k;
    g.stroke();
  }
  /* seawall boulders: dark basalt rocks, no sand */
  for(var rw=-1580;rw<1600;rw+=26){
    var rh=hash(rw,17);
    disc(PON.seaX-4+(rh-0.5)*10,rw,11+rh*7,
      rh>0.5?"#3c4148":"#4a5058","rgba(220,235,245,.35)");
  }
  /* foam line */
  path([[PON.seaX+16,-1620],[PON.seaX+16,1620]]);
  g.strokeStyle="rgba(235,250,252,.55)";g.lineWidth=3.4*k;
  g.setLineDash([26*k,18*k]);g.stroke();g.setLineDash([]);
  yield "sea promenade";
  /* Grand Canal west + bridges */
  rect(PON.canalX,0,20,3240,0,"#2e5a52",null);
  rect(PON.canalX,0,11,3240,0,"#3a7268",null);
  [420,180,-60,-320,-620].forEach(function(cy2){
    rect(PON.canalX,cy2,64,26,0,"#8a7c66",
      "rgba(242,234,216,.7)");
    rect(PON.canalX,cy2,64,11,0,"#4a4438",null);
  });
  yield "canal";
  /* Bharathi Park green square + paths + Aayi Mandapam */
  blob(PON.bharathiPark,41,"rgba(36,92,50,.96)",
    "rgba(18,36,24,.9)");
  blob({x:PON.bharathiPark.x,y:PON.bharathiPark.y,
    rx:PON.bharathiPark.rx*0.66,ry:PON.bharathiPark.ry*0.66},
    53,"rgba(48,112,60,.88)",null);
  [[-70,0],[70,0],[0,-80],[0,80]].forEach(function(off){
    path([[PON.aayi.x,PON.aayi.y],
      [PON.aayi.x+off[0],PON.aayi.y+off[1]]]);
    g.strokeStyle="rgba(216,204,176,.65)";
    g.lineWidth=8*k;g.stroke();
  });
  for(var t=0;t<26;t++){
    var th=hash(t*13,7);
    var tx=PON.bharathiPark.x+(th-0.5)*PON.bharathiPark.rx*1.5;
    var ty=PON.bharathiPark.y+(hash(t,31)-0.5)*
      PON.bharathiPark.ry*1.5;
    if(Math.hypot(tx-PON.aayi.x,ty-PON.aayi.y)<26)continue;
    g.fillStyle="rgba(22,60,34,.92)";
    g.beginPath();g.arc(X(tx),Y(ty),(8+th*10)*k,0,7);g.fill();
  }
  yield "park";
  /* graph roads over fabric: grid hierarchy reads at hold */
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b],major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#453f33":"#3e3a30";
      g.lineWidth=(major?11:7)*k;g.lineCap="round";g.stroke();
    });
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b];
      if(e.roadClass!=="major")return;
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle="rgba(240,240,230,.32)";
      g.lineWidth=1.8*k;g.setLineDash([9*k,9*k]);
      g.stroke();g.setLineDash([]);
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
        if(ponOnGreen(tx,ty))continue;
        var th=hash(tx,ty);
        g.fillStyle=th>0.5?"rgba(30,100,50,.94)":"rgba(24,84,42,.94)";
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
  /* ---- landmark plans (in scene, never markers) ---- */
  /* old lighthouse in plan on Goubert Avenue (scene match):
     plinth square, band rings, lamp room */
  g.fillStyle="rgba(255,242,195,.16)"; /* seaward beam wedge */
  g.beginPath();g.moveTo(X(PON.lighthouse.x),Y(PON.lighthouse.y));
  g.lineTo(X(PON.lighthouse.x+300),Y(PON.lighthouse.y+48));
  g.lineTo(X(PON.lighthouse.x+300),Y(PON.lighthouse.y-48));
  g.closePath();g.fill();
  rect(PON.lighthouse.x,PON.lighthouse.y,76,76,0,"#d9c9a4",
    "rgba(90,74,50,.9)");
  disc(PON.lighthouse.x,PON.lighthouse.y,32,"#f2ead8",
    "rgba(90,74,50,.9)");
  disc(PON.lighthouse.x,PON.lighthouse.y,24,"#c96f4a",null);
  disc(PON.lighthouse.x,PON.lighthouse.y,17,"#f2ead8",null);
  disc(PON.lighthouse.x,PON.lighthouse.y,11,"#2c3138",null);
  disc(PON.lighthouse.x,PON.lighthouse.y,5,"#ffe9a8",null);
  /* Gandhi plinth + 8 granite pillars arc */
  rect(PON.gandhi.x,PON.gandhi.y,30,30,0,"#8a7c66",
    "rgba(242,234,216,.85)");
  for(var gp=0;gp<8;gp++){
    var ga=gp/8*Math.PI*2;
    disc(PON.gandhi.x+Math.cos(ga)*34,
      PON.gandhi.y+Math.sin(ga)*34,5,"#6e6252",
      "rgba(242,234,216,.8)");
  }
  /* French War Memorial + Town Hall + Le Cafe terrace */
  rect(PON.warMemorial.x,PON.warMemorial.y,34,26,0,"#e8dfca",
    "rgba(90,74,50,.85)");
  rect(PON.townHall.x,PON.townHall.y,64,44,0.04,"#e3b23c",
    "rgba(242,234,216,.9)");
  rect(PON.townHall.x,PON.townHall.y,44,28,0.04,"#c99a34",null);
  rect(PON.leCafe.x,PON.leCafe.y,36,30,0,"#f2ead8",
    "rgba(90,74,50,.8)");
  /* Aayi Mandapam white pavilion + Raj Nivas colonnade */
  disc(PON.aayi.x,PON.aayi.y,20,"#f7f2e2",
    "rgba(90,74,50,.85)");
  disc(PON.aayi.x,PON.aayi.y,9,"#d9c9a4",null);
  rect(PON.rajNivas.x,PON.rajNivas.y,86,58,0,"#f2ead8",
    "rgba(180,150,90,.9)");
  rect(PON.rajNivas.x,PON.rajNivas.y,62,38,0,"#e3d3ae",null);
  for(var rc=0;rc<7;rc++)
    disc(PON.rajNivas.x+40,PON.rajNivas.y-24+rc*8,3,
      "#b98a4e",null);
  /* yellow consulate form + churches + temple gopuram */
  rect(PON.consulate.x,PON.consulate.y,72,50,0.03,"#e8b81e",
    "rgba(242,234,216,.95)");
  rect(PON.consulate.x,PON.consulate.y,50,32,0.03,"#d9a441",
    null);
  rect(PON.notreDame.x,PON.notreDame.y,58,96,0.02,"#e8c8c0",
    "rgba(242,234,216,.92)");
  rect(PON.notreDame.x,PON.notreDame.y,36,68,0.02,"#d9a89c",
    null);
  [-18,18].forEach(function(off){
    rect(PON.notreDame.x+off,PON.notreDame.y+52,20,20,0.02,
      "#f2e2da","rgba(150,100,90,.9)");
    disc(PON.notreDame.x+off,PON.notreDame.y+52,5,"#8a5a4c",
      null);
  });
  rect(PON.immaculate.x,PON.immaculate.y,54,88,-0.03,"#dfe8f2",
    "rgba(90,120,160,.9)");
  rect(PON.immaculate.x,PON.immaculate.y,34,62,-0.03,"#a8c4de",
    null);
  [-16,16].forEach(function(off){
    rect(PON.immaculate.x+off,PON.immaculate.y+48,18,18,-0.03,
      "#eef4fa","rgba(90,120,160,.9)");
    disc(PON.immaculate.x+off,PON.immaculate.y+48,4.5,
      "#3a6a9c",null);
  });
  [[46,"#c96f4a"],[34,"#e3b23c"],[23,"#2e8a7a"],[13,"#d6336c"]]
  .forEach(function(tier){
    rect(PON.temple.x,PON.temple.y,tier[0],tier[0]*0.8,0.05,
      tier[1],"rgba(242,234,216,.85)");
  });
  yield "landmarks";
  ponBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  ponBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return ponBackdrop;
}
function schedulePondicherryBackdrop(){
  if(ponBackdrop||ponBakeJob)return ponBackdrop;
  var job={gen:buildPondicherryBackdropGen(),cancelled:false};
  ponBakeJob=job;
  ponBakeStats=newBakeStats();
  runBakeJob(job,ponBakeStats,{budgetMs:6,startSync:true,
    isCurrent:function(){return ponBakeJob===job;},
    onDone:function(){ponBakeJob=null;},
    onError:function(){ponBakeJob=null;}});
  return ponBackdrop;
}
function freePondicherryBackdrop(){
  if(ponBakeJob){ponBakeJob.cancelled=true;ponBakeJob=null;}
  if(ponBackdrop){
    if(typeof freeCanvas==="function")
      freeCanvas(ponBackdrop.canvas);
    ponBackdrop=null;ponBakeStats=newBakeStats();
  }
}
function drawPondicherryBackdrop(){
  if(!isPondicherryTheme()){freePondicherryBackdrop();
    return false;}
  var bd=ponBackdrop||schedulePondicherryBackdrop();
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

/* ---- gameplay ground: sea/seawall/promenade, canal,
   Bharathi Park. Crisp over backdrop. ---- */
function drawPondicherryGround(sc){
  if(!isPondicherryTheme()||sc<0.35)return; /* to9-intro: continuous shoreDetail entry */
  ctx.save();
  ctx.globalAlpha=topviewLod(sc).shoreDetail; /* to9-intro: no 0.55 floor pop */
  if(ponVisible(PON.seaX,0,2400)){
    ponPolyWorld([[PON.seaX,-1700],[1300,-1700],[1300,1700],
      [PON.seaX,1700]],"rgba(15,74,110,.97)",null);
    /* animated foam edge: east boundary alive in the dive */
    var pulse=0.6+0.4*Math.sin(performance.now()/900);
    ponLineWorld([[PON.seaX+14,-1700],[PON.seaX+14,1700]],
      "rgba(235,250,252,"+(0.35+0.3*pulse)+")",
      Math.max(1.2,2.4*sc),[26*sc,18*sc]);
    ponLineWorld([[PON.seaX+34,-1700],[PON.seaX+34,1700]],
      "rgba(200,238,250,.28)",Math.max(1,1.8*sc),
      [18*sc,26*sc]);
    /* promenade paving slabs (distinct from asphalt) */
    ponRectWorld(PON.promenadeX,0,52,3400,0,"#a99a7c",
      "rgba(242,234,216,.55)",Math.max(1,1.4*sc));
    ponRectWorld(PON.promenadeX,0,36,3400,0,"#b8a888",null);
    if(sc>0.7){
      for(var pv=-820;pv<840;pv+=64){
        if(!ponVisible(PON.promenadeX,pv,300))continue;
        ponLineWorld([[PON.promenadeX-18,pv],
          [PON.promenadeX+18,pv]],"rgba(90,78,56,.55)",
          Math.max(1,1.6*sc));
      }
      /* colonial lamp row + benches */
      for(var lp=-760;lp<800;lp+=95){
        if(!ponVisible(PON.promenadeX+20,lp,320))continue;
        var ls=toScreen(PON.promenadeX+20,lp);
        ctx.fillStyle="rgba(255,226,165,.28)";
        ctx.beginPath();
        ctx.arc(ls[0],ls[1],Math.max(4,13*sc),0,7);ctx.fill();
        ctx.fillStyle="#2c3138";ctx.beginPath();
        ctx.arc(ls[0],ls[1],Math.max(1.8,3*sc),0,7);ctx.fill();
        ponRectWorld(PON.promenadeX-14,lp+40,16,6,0,
          "#6e6252",null);
      }
    }
    /* seawall boulders */
    for(var rw=-840;rw<860;rw+=26){
      if(!ponVisible(PON.seaX,rw,300))continue;
      var rh=detailHash(rw,17);
      var rs=toScreen(PON.seaX-4+(rh-0.5)*10,rw);
      ctx.fillStyle=rh>0.5?"#3c4148":"#4a5058";
      ctx.beginPath();
      ctx.arc(rs[0],rs[1],Math.max(2,(11+rh*7)*sc),0,7);
      ctx.fill();
      ctx.strokeStyle="rgba(220,235,245,.35)";
      ctx.lineWidth=Math.max(1,1.2*sc);ctx.stroke();
    }
  }
  /* Grand Canal + bridges + railing */
  if(ponVisible(PON.canalX,0,2400)){
    ponRectWorld(PON.canalX,0,20,3400,0,"#2e5a52",null);
    ponRectWorld(PON.canalX,0,11,3400,0,"#3a7268",null);
    [-13,13].forEach(function(off){
      ponLineWorld([[PON.canalX+off,-1700],
        [PON.canalX+off,1700]],"rgba(242,234,216,.5)",
        Math.max(1,1.5*sc),[6*sc,8*sc]);
    });
    [420,180,-60,-320,-620].forEach(function(cy2){
      if(!ponVisible(PON.canalX,cy2,420))return;
      ponRectWorld(PON.canalX,cy2,64,26,0,"#8a7c66",
        "rgba(242,234,216,.75)",Math.max(1,1.4*sc));
      ponRectWorld(PON.canalX,cy2,64,11,0,"#4a4438",null);
    });
  }
  /* Bharathi Park lawn + paths */
  if(ponVisible(PON.bharathiPark.x,PON.bharathiPark.y,800)){
    ponPolyWorld(ponBlobPts(PON.bharathiPark,41),
      "rgba(36,92,50,.97)","rgba(18,36,24,.9)",
      Math.max(1.2,2*sc));
    [[-70,0],[70,0],[0,-80],[0,80]].forEach(function(off){
      ponLineWorld([[PON.aayi.x,PON.aayi.y],
        [PON.aayi.x+off[0],PON.aayi.y+off[1]]],
        "rgba(216,204,176,.7)",Math.max(2,8*sc));
    });
    for(var t=0;t<10;t++){
      var ta=t/10*Math.PI*2;
      ponRainTree(PON.bharathiPark.x+Math.cos(ta)*62,
        PON.bharathiPark.y+Math.sin(ta)*70,sc,t*7+3);
    }
  }
  ctx.restore();
}

/* ---- landmark scene (true form, true site, opaque, no
   labels). Plan forms; statue/memorial keep small upright
   cues, the lighthouse is top-view since landmarks round-02. */
function ponLandmarkScale(sc){
  return Math.min(1.0,Math.max(0.36,sc*1.4));
}
function drawPondicherryScene(sc){
  if(!isPondicherryTheme())return;
  var u=ponLandmarkScale(sc);
  /* Old lighthouse 1836 in plan (landmarks round-02, other-8
     sample: was the last elevation pictogram, a striped tower
     pasted on the promenade). Square plinth, concentric tower
     rings in the cream/terracotta bands, gallery ticks, dark
     lamp room + warm lamp, beam sweeping in plan. */
  if(ponVisible(PON.lighthouse.x,PON.lighthouse.y,900)){
    var lh=PON.lighthouse,ls2=toScreen(lh.x,lh.y);
    var lu=u*(sc<0.9?1.55:1.1); /* round-03: grown district */
    ctx.fillStyle="rgba(0,0,0,.3)";ctx.beginPath();
    ctx.ellipse(ls2[0]+24*lu,ls2[1]+18*lu,40*lu,12*lu,0.65,0,7);
    ctx.fill();
    /* round-03 P1: beam fixed seaward (east, over the Bay) and
       strong enough to see in frame; the old sweeping beam was
       invisible in the round-02 capture. Direction from world
       east through toScreen so it holds at any heading. */
    var seaS=toScreen(lh.x+240,lh.y+30);
    var beamAng=Math.atan2(seaS[1]-ls2[1],seaS[0]-ls2[0])+
      Math.sin(performance.now()/2600)*0.16;
    ctx.save();ctx.translate(ls2[0],ls2[1]);ctx.rotate(beamAng);
    var bg=ctx.createLinearGradient(0,0,175*lu,0);
    bg.addColorStop(0,"rgba(255,242,195,.62)");
    bg.addColorStop(0.55,"rgba(255,242,195,.30)");
    bg.addColorStop(1,"rgba(255,242,195,0)");
    ctx.fillStyle=bg;ctx.beginPath();
    ctx.moveTo(0,0);ctx.lineTo(175*lu,-23*lu);
    ctx.lineTo(175*lu,23*lu);ctx.closePath();ctx.fill();
    ctx.restore();
    ctx.save();ctx.translate(ls2[0],ls2[1]);ctx.rotate(camPhi);
    ctx.fillStyle="#d9c9a4";
    ctx.beginPath();
    ctx.roundRect(-30*lu,-30*lu,60*lu,60*lu,6*lu);ctx.fill();
    ctx.strokeStyle="rgba(90,74,50,.85)";
    ctx.lineWidth=Math.max(1.1,1.6*lu);ctx.stroke();
    [[25,"#f2ead8"],[19,"#c96f4a"],[13.5,"#f2ead8"]]
    .forEach(function(ring){
      ctx.fillStyle=ring[1];ctx.beginPath();
      ctx.arc(0,0,ring[0]*lu,0,7);ctx.fill();
      ctx.strokeStyle="rgba(90,74,50,.8)";
      ctx.lineWidth=Math.max(1,1.4*lu);ctx.stroke();
    });
    /* gallery railing ticks around the lamp room */
    ctx.strokeStyle="rgba(44,49,56,.85)";
    ctx.lineWidth=Math.max(1,1.3*lu);ctx.beginPath();
    for(var gt=0;gt<12;gt++){
      var ga2=gt/12*Math.PI*2;
      ctx.moveTo(Math.cos(ga2)*10.5*lu,Math.sin(ga2)*10.5*lu);
      ctx.lineTo(Math.cos(ga2)*13*lu,Math.sin(ga2)*13*lu);
    }
    ctx.stroke();
    ctx.fillStyle="#2c3138";ctx.beginPath();
    ctx.arc(0,0,9*lu,0,7);ctx.fill();
    ctx.strokeStyle="rgba(242,234,216,.9)";
    ctx.lineWidth=Math.max(1,1.4*lu);ctx.stroke();
    ctx.fillStyle="#ffe9a8";ctx.beginPath();
    ctx.arc(0,0,Math.max(2.2,4.2*lu),0,7);ctx.fill();
    ctx.restore();
  }
  /* Gandhi statue on plinth + 8 granite pillars */
  if(ponVisible(PON.gandhi.x,PON.gandhi.y,800)){
    var gd=PON.gandhi,gs=toScreen(gd.x,gd.y);
    ponRectWorld(gd.x,gd.y,34,34,0,"#8a7c66",
      "rgba(242,234,216,.9)",Math.max(1.2,1.8*sc));
    for(var gp=0;gp<8;gp++){
      var ga=gp/8*Math.PI*2;
      var ps=toScreen(gd.x+Math.cos(ga)*38,
        gd.y+Math.sin(ga)*38);
      ctx.fillStyle="#6e6252";ctx.beginPath();
      ctx.arc(ps[0],ps[1],Math.max(2,5*u),0,7);ctx.fill();
      ctx.strokeStyle="rgba(242,234,216,.85)";
      ctx.lineWidth=Math.max(1,1.4*u);ctx.stroke();
      ctx.strokeStyle="#8a7c66";
      ctx.lineWidth=Math.max(2,4*u);ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(ps[0],ps[1]);
      ctx.lineTo(ps[0],ps[1]-20*u);ctx.stroke();
    }
    /* walking figure silhouette, staff in hand (generic) */
    ctx.strokeStyle="#3a3428";
    ctx.lineWidth=Math.max(2.4,5*u);ctx.lineCap="round";
    ctx.beginPath();
    ctx.moveTo(gs[0],gs[1]-16*u);ctx.lineTo(gs[0]+2*u,gs[1]-40*u);
    ctx.moveTo(gs[0],gs[1]-16*u);
    ctx.lineTo(gs[0]-9*u,gs[1]+8*u);
    ctx.moveTo(gs[0],gs[1]-16*u);
    ctx.lineTo(gs[0]+10*u,gs[1]+6*u);
    ctx.moveTo(gs[0]+2*u,gs[1]-38*u);
    ctx.lineTo(gs[0]+15*u,gs[1]-26*u);
    ctx.stroke();
    ctx.fillStyle="#3a3428";ctx.beginPath();
    ctx.arc(gs[0]+3*u,gs[1]-47*u,Math.max(2.4,5.5*u),0,7);
    ctx.fill();
    ctx.strokeStyle="#6e6252";
    ctx.lineWidth=Math.max(1.6,3*u);ctx.beginPath();
    ctx.moveTo(gs[0]+16*u,gs[1]-34*u);
    ctx.lineTo(gs[0]+16*u,gs[1]+8*u);ctx.stroke();
  }
  /* French War Memorial: white arch block */
  if(ponVisible(PON.warMemorial.x,PON.warMemorial.y,750)){
    var wm=PON.warMemorial,ws=toScreen(wm.x,wm.y);
    ponRectWorld(wm.x,wm.y,38,30,0,"#e8dfca",
      "rgba(90,74,50,.88)",Math.max(1.2,1.8*sc));
    ctx.strokeStyle="#f7f2e2";
    ctx.lineWidth=Math.max(3,7*u);ctx.lineCap="round";
    ctx.beginPath();
    ctx.arc(ws[0],ws[1]+8*u,17*u,Math.PI,0);ctx.stroke();
    ctx.strokeStyle="rgba(90,74,50,.9)";
    ctx.lineWidth=Math.max(1.2,1.8*u);ctx.beginPath();
    ctx.arc(ws[0],ws[1]+8*u,21*u,Math.PI,0);ctx.stroke();
    ctx.fillStyle="#c96f4a";ctx.beginPath();
    ctx.arc(ws[0],ws[1]-16*u,Math.max(2,4*u),0,7);ctx.fill();
  }
  /* Town Hall / Customs House yellow block + Le Cafe */
  if(ponVisible(PON.townHall.x,PON.townHall.y,750)){
    ponRectWorld(PON.townHall.x,PON.townHall.y,68,46,0.04,
      "#e3b23c","rgba(242,234,216,.92)",Math.max(1.2,1.8*sc));
    ponRectWorld(PON.townHall.x,PON.townHall.y,48,30,0.04,
      "#c99a34",null);
    for(var tw=0;tw<6;tw++)
      ponLineWorld([[PON.townHall.x-26+tw*10,
        PON.townHall.y+16],[PON.townHall.x-26+tw*10,
        PON.townHall.y-16]],"rgba(242,234,216,.6)",
        Math.max(1,1.5*sc));
  }
  if(ponVisible(PON.leCafe.x,PON.leCafe.y,650)){
    ponRectWorld(PON.leCafe.x,PON.leCafe.y,38,32,0,"#f2ead8",
      "rgba(90,74,50,.85)",Math.max(1.2,1.6*sc));
    [-12,0,12].forEach(function(off,oi){
      var cs=toScreen(PON.leCafe.x+22,PON.leCafe.y+off);
      ctx.fillStyle=oi%2?"#c96f4a":"#f7f2e2";
      ctx.beginPath();
      ctx.arc(cs[0],cs[1],Math.max(3,8*u),0,7);ctx.fill();
      ctx.strokeStyle="rgba(60,50,40,.8)";
      ctx.lineWidth=1.2;ctx.stroke();
    });
  }
  /* Aayi Mandapam pavilion + Raj Nivas colonnade */
  if(ponVisible(PON.aayi.x,PON.aayi.y,800)){
    var ay=toScreen(PON.aayi.x,PON.aayi.y);
    ctx.fillStyle="rgba(0,0,0,.3)";ctx.beginPath();
    ctx.ellipse(ay[0]+18*u,ay[1]+15*u,32*u,9*u,0.65,0,7);
    ctx.fill();
    ctx.fillStyle="#f7f2e2";ctx.beginPath();
    ctx.arc(ay[0],ay[1],Math.max(6,20*u),0,7);ctx.fill();
    ctx.strokeStyle="rgba(90,74,50,.9)";
    ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
    for(var ac=0;ac<8;ac++){
      var aa=ac/8*Math.PI*2;
      ctx.fillStyle="#d9c9a4";ctx.beginPath();
      ctx.arc(ay[0]+Math.cos(aa)*15*u,
        ay[1]+Math.sin(aa)*15*u,Math.max(1.6,3.4*u),0,7);
      ctx.fill();
    }
    ctx.fillStyle="#e3b23c";ctx.beginPath();
    ctx.arc(ay[0],ay[1],Math.max(2.4,6*u),0,7);ctx.fill();
    ctx.strokeStyle="#b98a4e";
    ctx.lineWidth=Math.max(1.6,2.6*u);ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(ay[0],ay[1]-4*u);
    ctx.lineTo(ay[0],ay[1]-24*u);ctx.stroke();
  }
  if(ponVisible(PON.rajNivas.x,PON.rajNivas.y,800)){
    ponRectWorld(PON.rajNivas.x,PON.rajNivas.y,90,60,0,
      "#f2ead8","rgba(180,150,90,.92)",Math.max(1.2,1.8*sc));
    ponRectWorld(PON.rajNivas.x,PON.rajNivas.y,66,40,0,
      "#e3d3ae",null);
    for(var rc=0;rc<7;rc++){
      var rs2=toScreen(PON.rajNivas.x+42,
        PON.rajNivas.y-24+rc*8);
      ctx.fillStyle="#b98a4e";ctx.beginPath();
      ctx.arc(rs2[0],rs2[1],Math.max(1.6,3.2*u),0,7);
      ctx.fill();
    }
    var fs2=toScreen(PON.rajNivas.x,PON.rajNivas.y);
    ctx.strokeStyle="#8a7c66";
    ctx.lineWidth=Math.max(1.6,2.6*u);ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(fs2[0],fs2[1]);
    ctx.lineTo(fs2[0],fs2[1]-30*u);ctx.stroke();
    ctx.fillStyle="#e8873a";
    ctx.fillRect(fs2[0],fs2[1]-30*u,13*u,4.4*u);
    ctx.fillStyle="#f7f2e2";
    ctx.fillRect(fs2[0],fs2[1]-25.6*u,13*u,4.4*u);
    ctx.fillStyle="#2e8a4e";
    ctx.fillRect(fs2[0],fs2[1]-21.2*u,13*u,4.4*u);
  }
  /* Yellow consulate form: mustard facade, white shutters */
  if(ponVisible(PON.consulate.x,PON.consulate.y,750)){
    ponRectWorld(PON.consulate.x,PON.consulate.y,76,52,0.03,
      "#e8b81e","rgba(242,234,216,.95)",Math.max(1.2,1.8*sc));
    ponRectWorld(PON.consulate.x,PON.consulate.y,54,34,0.03,
      "#d9a441",null);
    for(var cw=0;cw<6;cw++)
      ponRectWorld(PON.consulate.x-28+cw*11,
        PON.consulate.y+14,6,12,0.03,"#f7f2e2",null);
    for(var cw2=0;cw2<6;cw2++)
      ponRectWorld(PON.consulate.x-28+cw2*11,
        PON.consulate.y-14,6,12,0.03,"rgba(46,90,60,.9)",null);
  }
  /* Churches: twin towers + spires, pink/white + blue/white */
  [[PON.notreDame,"#e8c8c0","#d9a89c","#8a5a4c"],
   [PON.immaculate,"#dfe8f2","#a8c4de","#3a6a9c"]]
  .forEach(function(ch){
    if(!ponVisible(ch[0].x,ch[0].y,800))return;
    ponRectWorld(ch[0].x,ch[0].y,58,96,0.02,ch[1],
      "rgba(242,234,216,.92)",Math.max(1.2,1.8*sc));
    ponRectWorld(ch[0].x,ch[0].y,36,68,0.02,ch[2],null);
    ponLineWorld([[ch[0].x,ch[0].y+34],[ch[0].x,ch[0].y-34]],
      "rgba(242,234,216,.75)",Math.max(1.4,3*sc));
    [-18,18].forEach(function(off){
      ponRectWorld(ch[0].x+off,ch[0].y+52,20,20,0.02,
        "#f7f2e2","rgba(120,90,80,.9)",Math.max(1,1.5*sc));
      var ss=toScreen(ch[0].x+off,ch[0].y+52);
      ctx.strokeStyle=ch[3];
      ctx.lineWidth=Math.max(2,4*u);ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(ss[0],ss[1]);
      ctx.lineTo(ss[0]+2*u,ss[1]-36*u);ctx.stroke();
      ctx.fillStyle="#fff6da";ctx.beginPath();
      ctx.arc(ss[0]+2*u,ss[1]-39*u,Math.max(1.8,3*u),0,7);
      ctx.fill();
    });
  });
  /* Manakula Vinayagar gopuram: coloured stepped tiers */
  if(ponVisible(PON.temple.x,PON.temple.y,750)){
    var tp=PON.temple,ts3=toScreen(tp.x,tp.y);
    ctx.fillStyle="rgba(0,0,0,.3)";ctx.beginPath();
    ctx.ellipse(ts3[0]+20*u,ts3[1]+16*u,36*u,10*u,0.65,0,7);
    ctx.fill();
    var tiers=["#c96f4a","#e3b23c","#2e8a7a","#d6336c",
      "#3a6a9c"];
    tiers.forEach(function(col,ti){
      var tw2=(44-ti*7.5)*u,ty3=ts3[1]+16*u-ti*17*u;
      ctx.fillStyle=col;
      ctx.fillRect(ts3[0]-tw2/2,ty3-17*u,tw2,17*u);
      ctx.strokeStyle="rgba(242,234,216,.85)";
      ctx.lineWidth=Math.max(1,1.5*u);
      ctx.strokeRect(ts3[0]-tw2/2,ty3-17*u,tw2,17*u);
      ctx.fillStyle="rgba(255,246,218,.9)";
      for(var td=0;td<5-ti;td++){
        ctx.beginPath();
        ctx.arc(ts3[0]-tw2/2+(td+0.5)*tw2/(5-ti),
          ty3-8.5*u,Math.max(1.4,2.6*u),0,7);ctx.fill();
      }
    });
    ctx.fillStyle="#f7e3ae";ctx.beginPath();
    ctx.arc(ts3[0],ts3[1]-74*u,Math.max(2,4*u),0,7);ctx.fill();
  }
  /* cafe umbrellas from food POIs, generic (cafe town) */
  if(sc>0.9&&currentMap&&currentMap.details&&
     currentMap.details.pois){
    var shown=0;
    currentMap.details.pois.forEach(function(poi,pi){
      if(shown>=8||pi%4)return;
      if(!ponVisible(poi[0],poi[1],300))return;
      if(ponOnGreen(poi[0],poi[1]))return;
      shown++;
      var s=toScreen(poi[0],poi[1]);
      ctx.fillStyle=pi%8?"rgba(247,242,226,.96)":
        "rgba(214,51,108,.96)";
      ctx.beginPath();
      ctx.arc(s[0],s[1],Math.min(13,6*sc),0,7);ctx.fill();
      ctx.strokeStyle="rgba(60,50,40,.8)";ctx.lineWidth=1.2;
      ctx.stroke();
      ctx.fillStyle="#2c3138";ctx.beginPath();
      ctx.arc(s[0],s[1],1.8,0,7);ctx.fill();
    });
  }
  /* round-03 P1 label policy: hero labelled, district only,
     drawn last so no later block covers it */
  drawLandmarkLabel(PON.lighthouse.x,PON.lighthouse.y,
    "LIGHTHOUSE",sc,64);
}

/* ---- transit: PRTC purple/teal electric bus (boulevard),
   share auto, ambient yellow auto, scooter, bicycle.
   Render-only, left-hand lane offset, quiet density. ---- */
function ponRoutePoints(street){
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
function ponPointAlong(rawPts,dist){
  var pts=ponCurve(rawPts,8),total=0,segs=[];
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
function ponLanePos(pos,ang,off){
  /* left-hand traffic: offset to the left of travel */
  return {x:pos.x-Math.sin(ang)*off,
    y:pos.y+Math.cos(ang)*off};
}
function ponVehicle(x,y,ang,sc,body,roof,len,wid,label){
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
function ponAuto(x,y,ang,sc,body){
  /* ambient/share auto: yellow body, black canopy */
  var s=toScreen(x,y);
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  var L=13*sc,Wd=7*sc;
  ctx.fillStyle="rgba(0,0,0,.36)";
  ctx.beginPath();ctx.ellipse(2*sc,3*sc,L*0.52,Wd*0.52,0,0,7);
  ctx.fill();
  ctx.fillStyle=body;
  ctx.beginPath();ctx.roundRect(-L/2,-Wd/2,L,Wd,Wd*0.3);
  ctx.fill();
  ctx.strokeStyle="rgba(16,20,28,.85)";
  ctx.lineWidth=Math.max(1,1.3*sc);ctx.stroke();
  ctx.fillStyle="#141414";
  ctx.beginPath();
  ctx.roundRect(-L*0.49,-Wd*0.42,L*0.52,Wd*0.84,Wd*0.22);
  ctx.fill();
  ctx.fillStyle="#1f2937";ctx.beginPath();
  ctx.ellipse(L*0.16,0,Wd*0.16,Wd*0.3,0,0,7);ctx.fill();
  ctx.fillStyle="#f2c49b";ctx.beginPath();
  ctx.arc(L*0.19,0,Wd*0.14,0,7);ctx.fill();
  ctx.fillStyle="#f7c948";
  ctx.beginPath();ctx.ellipse(L*0.4,0,L*0.09,Wd*0.18,0,0,7);
  ctx.fill();
  ctx.restore();
}
function ponTwoWheeler(x,y,ang,sc,col,cycle){
  var s=toScreen(x,y);
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  var L=(cycle?8:9.5)*sc,Wd=2.6*sc;
  ctx.fillStyle="rgba(0,0,0,.32)";
  ctx.beginPath();ctx.ellipse(1.5*sc,2*sc,L*0.5,Wd*0.7,0,0,7);
  ctx.fill();
  ctx.strokeStyle="#14181e";
  ctx.lineWidth=Math.max(1.2,1.8*sc);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(-L*0.42,0);ctx.lineTo(L*0.42,0);
  ctx.stroke();
  ctx.fillStyle=col;
  ctx.beginPath();ctx.ellipse(0,0,L*0.3,Wd*0.62,0,0,7);
  ctx.fill();
  ctx.fillStyle="#1f2937";ctx.beginPath();
  ctx.ellipse(-L*0.05,0,Wd*0.55,Wd*0.72,0,0,7);ctx.fill();
  ctx.fillStyle="#f2c49b";ctx.beginPath();
  ctx.arc(L*0.08,0,Wd*0.42,0,7);ctx.fill();
  ctx.restore();
}
function pondicherryTransitPositions(nowMs){
  var t=(nowMs||performance.now())/1000,out=[];
  var blvd=ponRoutePoints(PON.busStreets[0]);
  if(blvd.length>1){
    var p=ponPointAlong(blvd,200+t*9);
    out.push({kind:"prtcBus",x:Math.round(p.x),
      y:Math.round(p.y)});
    var p2=ponPointAlong(blvd,650-t*10);
    out.push({kind:"shareAuto",x:Math.round(p2.x),
      y:Math.round(p2.y)});
  }
  var mission=ponRoutePoints(PON.autoStreets[0]);
  if(mission.length>1){
    var p3=ponPointAlong(mission,150+t*8);
    out.push({kind:"ambientAuto",x:Math.round(p3.x),
      y:Math.round(p3.y)});
    var p4=ponPointAlong(mission,520-t*7);
    out.push({kind:"scooter",x:Math.round(p4.x),
      y:Math.round(p4.y)});
  }
  out.push({kind:"lighthouse",x:PON.lighthouse.x,
    y:PON.lighthouse.y});
  return out;
}
function drawPondicherryTransit(sc,nowMs){
  if(!isPondicherryTheme()||sc<0.5)return;
  if(typeof EDGES==="undefined")return;
  var t=(nowMs||performance.now())/1000;
  var blvd=ponRoutePoints(PON.busStreets[0]);
  if(blvd.length>1){
    var p1=ponPointAlong(blvd,200+t*9);
    var q1=ponLanePos(p1,p1.ang,5.4);
    if(ponVisible(q1.x,q1.y,340))
      ponVehicle(q1.x,q1.y,p1.ang,sc,"#6d4a9e","#2e8a7a",
        34,11,"BUS"); /* PRTC electric purple/teal */
    var p1b=ponPointAlong(blvd,650-t*10);
    var a1b=p1b.ang+Math.PI;
    var q1b=ponLanePos(p1b,a1b,4.6);
    if(ponVisible(q1b.x,q1b.y,300))
      ponAuto(q1b.x,q1b.y,a1b,sc,"#f2ead8"); /* share auto */
  }
  var mission=ponRoutePoints(PON.autoStreets[0]);
  if(mission.length>1){
    var p2=ponPointAlong(mission,150+t*8);
    var q2=ponLanePos(p2,p2.ang,4.4);
    if(ponVisible(q2.x,q2.y,300))
      ponAuto(q2.x,q2.y,p2.ang,sc,"#f7c948");
    var p2b=ponPointAlong(mission,520-t*7);
    var a2b=p2b.ang+Math.PI;
    var q2b=ponLanePos(p2b,a2b,5.6);
    if(ponVisible(q2b.x,q2b.y,280))
      ponTwoWheeler(q2b.x,q2b.y,a2b,sc,"#c0392b",false);
  }
  var bussy=ponRoutePoints(PON.autoStreets[1]);
  if(bussy.length>1&&sc>0.8){
    var p3=ponPointAlong(bussy,300+t*5);
    var q3=ponLanePos(p3,p3.ang,6);
    if(ponVisible(q3.x,q3.y,280))
      ponTwoWheeler(q3.x,q3.y,p3.ang,sc,"#2e6e8a",true);
  }
}

/* ---- IRC markings: white centre dashes, yellow kerb at
   junctions, speed-breaker bands, 30 roundel paint, zebra
   + left stop line, one-way arrows in the left lane.
   Replaces Seattle paint. ---- */
function drawPondicherryMarkings(sc,viewR){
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
    /* yellow kerb paint near junctions on majors */
    if(major&&sc>0.8){
      [1,-1].forEach(function(sd){
        var off=sd*(dims.edge-0.8);
        [26,e.len-40].forEach(function(kd){
          if(kd<20||kd>e.len-34)return;
          groundLine(a.x+ux*kd+px*off,a.y+uy*kd+py*off,
            a.x+ux*(kd+14)+px*off,a.y+uy*(kd+14)+py*off,
            "rgba(250,204,21,.8)",Math.max(1.4,1.8*sc));
        });
      });
    }
    /* speed-breaker bands on minors, rationed */
    if(!major&&e.i%5===2&&e.len>90&&sc>0.9){
      var mx=a.x+ux*e.len*0.5,my=a.y+uy*e.len*0.5;
      [-3,0,3].forEach(function(off){
        groundLine(mx+ux*off-px*dims.edge*0.9,
          my+uy*off-py*dims.edge*0.9,
          mx+ux*off+px*dims.edge*0.9,
          my+uy*off+py*dims.edge*0.9,
          "rgba(245,242,232,.75)",Math.max(1.4,1.8*sc));
      });
    }
    /* 30 roundel road paint, rationed on majors */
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
      ctx.fillText("30",0,0.5);
      ctx.restore();
    }
    if(ONEWAY[e.i]){
      var dir2=ONEWAY[e.i],avx=ux*dir2,avy=uy*dir2;
      var lx2=avy,ly2=-avx; /* left lane */
      var lane=dims.laneOff*0.9;
      for(var d=38;d<e.len-26;d+=60){
        groundArrow(a.x+ux*d+lx2*lane,a.y+uy*d+ly2*lane,
          Math.atan2(avy,avx),8.5,null);
      }
    }
  });
  f.junctions.forEach(function(j){
    if(j.deg<3||!visible(j.x,j.y,80))return;
    var hasMajor=j.arms.some(function(a){
      return a.cls==="major";});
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
        /* stop line on the left (approach) half */
        var lx=j.x+arm.ux*(crossAt+6.2);
        var ly=j.y+arm.uy*(crossAt+6.2);
        groundLine(lx,ly,lx+px*dims.edge*0.92,
          ly+py*dims.edge*0.92,
          "rgba(245,242,232,.7)",Math.max(1.2,0.9*sc));
      }else if(arm.cls==="minor"&&hasMajor){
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

/* ---- IRC:67 + French/Tamil enamel blades (generic forms):
   blue/white blade with Tamil glyph bar, no-entry, one-way
   blue disc, 30 roundel, no-parking, green direction board,
   police barricade board. Street scale, culled readable. ---- */
function ponSignAt(x,y,paint,u){
  var s=toScreen(x,y);
  if(s[0]<-160||s[0]>W+160||s[1]<-160||s[1]>H+160)return;
  ctx.save();ctx.translate(s[0],s[1]);paint(u);ctx.restore();
}
function paintPonBlade(u,text){
  var w=Math.max(64*u,(text.length*6.2+20)*u),h=24*u;
  signPost(u,20*u);
  ctx.fillStyle="rgba(0,0,0,.4)";
  roundRect(-w/2+1.6*u,-h/2+2*u,w,h,2.5*u);ctx.fill();
  ctx.fillStyle="#1d4e89";
  roundRect(-w/2,-h/2,w,h,2.5*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.4*u;
  roundRect(-w/2+1.2*u,-h/2+1.2*u,w-2.4*u,h-2.4*u,1.8*u);
  ctx.stroke();
  if(typeof paintTamilGlyphBar==="function"){
    ctx.save();ctx.translate(0,-6*u);
    paintTamilGlyphBar(u,w-20*u);ctx.restore();
  }
  ctx.fillStyle="#f4faf6";
  ctx.font="800 "+(8.6*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText(text,0,5.4*u);
}
function paintPonDirection(u,text){
  var w=Math.max(58*u,(text.length*6.4+24)*u),h=22*u;
  signPost(u,20*u);
  ctx.fillStyle="rgba(0,0,0,.4)";
  roundRect(-w/2+1.6*u,-h/2+2*u,w,h,2.5*u);ctx.fill();
  ctx.fillStyle="#14532d";
  roundRect(-w/2,-h/2,w,h,2.5*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.3*u;
  roundRect(-w/2+1.1*u,-h/2+1.1*u,w-2.2*u,h-2.2*u,1.8*u);
  ctx.stroke();
  if(typeof paintTamilGlyphBar==="function"){
    ctx.save();ctx.translate(0,-5.4*u);
    paintTamilGlyphBar(u,w-20*u);ctx.restore();
  }
  ctx.fillStyle="#f4faf6";
  ctx.font="800 "+(8.4*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText(text+" \u2192",0,4.8*u);
}
function paintPonBarricade(u){
  var w=74*u,h=20*u;
  ctx.fillStyle="rgba(0,0,0,.4)";
  roundRect(-w/2+1.6*u,-h/2+2*u,w,h,2*u);ctx.fill();
  ctx.fillStyle="#f7f2e2";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#c0392b";ctx.lineWidth=1.8*u;
  roundRect(-w/2+1*u,-h/2+1*u,w-2*u,h-2*u,1.6*u);ctx.stroke();
  ctx.fillStyle="#c0392b";
  ctx.font="900 "+(8.8*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("PUDUCHERRY POLICE",0,0);
  ctx.strokeStyle="#5c646e";ctx.lineWidth=2*u;
  ctx.beginPath();
  ctx.moveTo(-w/2+4*u,h/2);ctx.lineTo(-w/2+4*u,h/2+14*u);
  ctx.moveTo(w/2-4*u,h/2);ctx.lineTo(w/2-4*u,h/2+14*u);
  ctx.moveTo(-w/2+4*u,h/2+10*u);ctx.lineTo(w/2-4*u,h/2+10*u);
  ctx.stroke();
}
function paintPonSpeed30(u){
  signPost(u,20*u);
  ctx.fillStyle="#f7f7f2";ctx.beginPath();
  ctx.arc(0,0,13*u,0,7);ctx.fill();
  ctx.strokeStyle="#c0392b";ctx.lineWidth=4*u;ctx.stroke();
  ctx.fillStyle="#14181e";
  ctx.font="900 "+(12*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("30",0,0.5*u);
}
function paintPonNoEntry(u){
  signPost(u,20*u);
  ctx.fillStyle="#c0392b";ctx.beginPath();
  ctx.arc(0,0,13*u,0,7);ctx.fill();
  ctx.fillStyle="#f7f7f2";
  ctx.fillRect(-9*u,-3*u,18*u,6*u);
}
/* ---- kerbside street detail (Seattle-parity furniture layer):
   rain-tree/palm canopy, cafe umbrellas, bougainvillea planters, colonial lamps, benches, cycle racks.
   Deterministic hash placement along graph edges, culled to the
   view, capped per frame; no shadowBlur, no gradients. Drawn in
   the signs pass (over buildings, under cone/cars) so it reads
   at gameplay and district zoom alike. ---- */
function ponCanopy(s,u,h){
  var pal=["#1e6432", "#2a7a42", "#d6336c"];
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
function drawPondicherryStreetDetail(sc,viewR){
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
      if(ponOnGreen(x,y))continue;
      var s=toScreen(x,y);
      if(s[0]<-46||s[0]>W+46||s[1]<-46||s[1]>H+46)continue;
      budget--;
      if(h<0.46){ /* street tree */
      if(h<0.16)ponPalm(x,y,sc*0.8,e.i*7+Math.floor(d));
      else ponCanopy(s,u,h);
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
        ctx.fillStyle="#ffe6b8";ctx.beginPath();
        ctx.arc(arm[0],arm[1]-8.6*u,1.7*u,0,7);ctx.fill();
      }else if(h<0.74){ /* planter with shrubs */
        ctx.fillStyle="#4c4238";
        ctx.fillRect(s[0]-5.4*u,s[1]-2.2*u,10.8*u,4.4*u);
        for(var pi2=0;pi2<4;pi2++){
          ctx.fillStyle=pi2%2?"#2a7a42":"#1e6432";
          ctx.beginPath();
          ctx.arc(s[0]-4*u+pi2*2.7*u,s[1]-2.6*u,2.1*u,0,7);
          ctx.fill();}
      }else{
      if(h<0.5){ /* cafe umbrella + table */
        ctx.fillStyle=h<0.25?"#f2ead8":"#c96f4a";ctx.beginPath();
        ctx.arc(s[0],s[1],5.4*u,0,7);ctx.fill();
        ctx.strokeStyle="rgba(90,70,50,.6)";
        ctx.lineWidth=Math.max(1,0.6*u);
        for(var ui2=0;ui2<6;ui2++){var ua=ui2/6*Math.PI*2;
          ctx.beginPath();ctx.moveTo(s[0],s[1]);
          ctx.lineTo(s[0]+Math.cos(ua)*5.4*u,
            s[1]+Math.sin(ua)*5.4*u);ctx.stroke();}
        ctx.fillStyle="#5a4632";ctx.beginPath();
        ctx.arc(s[0],s[1],1.1*u,0,7);ctx.fill();
      }else if(h<0.78){ /* bench */
        ctx.fillStyle="#6a5138";
        ctx.fillRect(s[0]-5*u,s[1]-1.4*u,10*u,2.8*u);
        ctx.fillStyle="rgba(40,32,22,.8)";
        ctx.fillRect(s[0]-5*u,s[1]-2.6*u,10*u,1*u);
      }else{ /* cycle rack */
        ctx.strokeStyle="rgba(210,220,230,.9)";
        ctx.lineWidth=Math.max(1,0.7*u);
        for(var bi3=-1;bi3<=1;bi3++){ctx.beginPath();
          ctx.arc(s[0]+bi3*3.4*u,s[1],2.2*u,Math.PI,0);ctx.stroke();}
      }
      }
    }
  });
}
/* Bharathi Park paths/benches/lamps + promenade row:
   furnished colonial ground, not flat green/sand slabs. */
function drawPondicherryLandmarkDetail(sc,viewR){
  var u=Math.max(0.6,Math.min(1.5,sc/1.9));
  var park=PON.bharathiPark;
  if(ponVisible(park.x,park.y,460)){
    ponLineWorld([[park.x-78,park.y-70],[park.x,park.y],
      [park.x+78,park.y+70]],
      "rgba(240,234,214,.45)",Math.max(1,2.4*sc));
    ponLineWorld([[park.x-78,park.y+70],[park.x,park.y],
      [park.x+78,park.y-70]],
      "rgba(240,234,214,.38)",Math.max(1,2.4*sc));
    var ps=toScreen(park.x,park.y);
    ctx.strokeStyle="rgba(240,234,214,.55)";
    ctx.lineWidth=Math.max(1,1.8*sc);
    ctx.beginPath();ctx.arc(ps[0],ps[1],30*sc,0,7);ctx.stroke();
    for(var ti=0;ti<12;ti++){
      var th=detailHash(ti*13,71);
      ponCanopy(toScreen(park.x+(th-0.5)*150,
        park.y+(detailHash(71,ti)-0.5)*165),u*1.1,th);
    }
    for(var bi=0;bi<4;bi++){
      var ba=bi/4*Math.PI*2+0.4;
      ponRectWorld(park.x+Math.cos(ba)*52,
        park.y+Math.sin(ba)*52,11,3.2,ba,"#6a5138",null);
    }
  }
  for(var py=-560;py<=560;py+=72){
    if(!ponVisible(PON.promenadeX,py,120))continue;
    var s=toScreen(PON.promenadeX-14,py);
    ctx.fillStyle="rgba(255,224,170,.15)";ctx.beginPath();
    ctx.arc(s[0],s[1],11*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(44,48,44,.95)";
    ctx.lineWidth=Math.max(1.2,1.5*u);ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(s[0],s[1]);
    ctx.lineTo(s[0],s[1]-9*u);ctx.stroke();
    ctx.fillStyle="#ffe6b8";ctx.beginPath();
    ctx.arc(s[0],s[1]-9.8*u,2*u,0,7);ctx.fill();
    ponRectWorld(PON.promenadeX+8,py+34,12,3.4,1.57,
      "#6a5138",null);
  }
}
function drawPondicherrySigns(sc,viewR){
  if(!isPondicherryTheme()||typeof EDGES==="undefined")return;
  drawPondicherryStreetDetail(sc,viewR);
  drawPondicherryLandmarkDetail(sc,viewR);
  if(sc<1.25)return;
  var u=Math.max(0.68,Math.min(0.95,sc/2.9));
  var boards=["PROMENADE","BHARATHI PARK","BUS STAND",
    "AUROVILLE"];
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
      if(ponOnGreen(x,y))return;
      ponSignAt(x,y,paint,u);
    }
    if(PON.blades[e.name]&&e.i%3===1&&L>70)
      place(0.3,1,function(uu){
        paintPonBlade(uu,PON.blades[e.name]);});
    if(major&&e.i%5===0&&L>90)
      place(0.55,-1,function(uu){
        paintPonSpeed30(uu);});
    if(ONEWAY[e.i]&&e.i%3===0&&L>70)
      place(0.45,1,function(uu){
        if(e.i%6===0)paintPonNoEntry(uu);
        else if(typeof paintOneWay==="function")
          paintOneWay(uu);});
    if(major&&e.i%7===3&&L>100)
      place(0.7,-1,function(uu){
        if(typeof paintNoParking==="function")
          paintNoParking(uu);});
    if(major&&e.i%8===5&&L>110)
      place(0.4,-1,function(uu){
        paintPonDirection(uu,boards[e.i%boards.length]);});
    if(e.name==="Goubert Avenue"&&e.i%3===0&&L>70)
      place(0.5,-1,paintPonBarricade);
  });
}

/* ---- validator / evidence info ---- */
function validatePondicherryAssets(){
  var errors=[];
  if(!currentMap||currentMap.id!=="pondicherry-white-town")
    return {ok:false,errors:["not Pondicherry"]};
  if(!currentMap.introZoom)errors.push("introZoom off");
  if(PON.lighthouse.h!==29)errors.push("lighthouse h not 29");
  if(!(PON.lighthouse.x>430&&PON.lighthouse.x<PON.seaX))
    errors.push("lighthouse not on Goubert Avenue");
  if(!ponInSea(PON.seaX+80,0,0))errors.push("sea not east");
  if(ponInSea(0,0,0))errors.push("graph centre in sea");
  if(!ponOnGreen(PON.seaX+80,0))
    errors.push("sign cull misses sea");
  if(!ponOnGreen(PON.bharathiPark.x,PON.bharathiPark.y))
    errors.push("sign cull misses Bharathi Park");
  if(ponOnGreen(80,120))errors.push("sign cull blocks grid");
  if(!(PON.canalX<-100))errors.push("canal not west");
  if(ponDistrict(200,0)!=="whitetown")
    errors.push("White Town district wrong");
  if(ponDistrict(-300,0)!=="tamil")
    errors.push("Tamil Quarter district wrong");
  var busPts=ponRoutePoints(PON.busStreets[0]);
  if(busPts.length<3)errors.push("bus route "+busPts.length);
  var mb=Math.ceil(2000*0.22)*Math.ceil(3240*0.22)*4/1048576;
  if(mb>64)errors.push("backdrop over budget "+mb);
  var fit=Math.min(390/PON.frame.w,844/PON.frame.h)*1.015;
  var fy1=PON.frame.y+PON.frame.h/2;
  var fy0=PON.frame.y-PON.frame.h/2;
  [[PON.lighthouse,60],[PON.gandhi,60],[PON.warMemorial,50],
   [PON.aayi,90],[PON.rajNivas,80],[PON.consulate,70],
   [PON.notreDame,80],[PON.temple,50]
  ].forEach(function(pair){
    var sx=195+(pair[0].x-PON.frame.x)*fit;
    if(sx-pair[1]*fit<12||sx+pair[1]*fit>378)
      errors.push("landmark cropped x="+pair[0].x);
    if(pair[0].y-pair[1]<fy0||pair[0].y+pair[1]>fy1)
      errors.push("landmark cropped y="+pair[0].y);
  });
  if(Math.abs(PON.frame.w/PON.frame.h-390/844)>0.09)
    errors.push("frame ratio deadband");
  return {ok:errors.length===0,errors:errors,
    busPoints:busPts.length,backdropMB:Math.round(mb*10)/10,
    frame:PON.frame,district:ponDistrict(200,0),
    lighthouseFromGraphM:Math.round(
      Math.hypot(PON.lighthouse.x,PON.lighthouse.y))};
}
function pondicherryInfo(){
  return {backdropReady:!!ponBackdrop,
    transit:pondicherryTransitPositions(),
    bake:bakeSnapshot(ponBakeStats),
    validate:validatePondicherryAssets()};
}
