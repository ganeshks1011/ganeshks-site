"use strict";
/* =====================================================================
   MODULE 7k · TOKYO CITY ASSETS (city 9/13, London template)
   Original procedural art only: no operator logos, no company
   taxi lantern marks, no police crest, no brand shopfronts, no
   satellite tiles. Map geometry is the OSM-derived Ginza/
   Marunouchi graph in 01a-city-maps.js (attribution in map
   data). Pattern (07c-07j): one module (constants in the map's
   metre frame, backdrop bake, bay/river ground, landmark scene,
   transit, Japanese signs, validator) plus small named hooks in
   07-render.js and introZoom:true on the map.
   Geography is stylised-compressed, bearing-true, PORTRAIT frame
   from the start (London P1 crop/deadband lesson): Ginza graph
   at origin, Tokyo Bay south-east with Rainbow Bridge + Odaiba,
   Sumida River east, generic Skytree-form lattice tower (h634)
   north-east across the river, Tokyo Tower-form orange/white
   lattice (h333) south-west, Shibuya scramble crossing west,
   Shinjuku towers north-west, Imperial Palace moat + Hibiya
   Park west/south-west, Asakusa temple roof north-east.
   In-graph: Wako-form clock block + department-store pair,
   Kabukiza-form tiled roof, Forum glass hull, station domes.
   Player: iconic indigo koiai JPN-taxi wagon, solid colour (no
   stripe), generic roof lantern, red vacant sign in the
   windscreen, green plate. Police: Crown-class sedan, accurate
   black-and-white two-tone (white upper incl. roof, black
   lower), red light bar only, prefecture text on flank, unit
   number on roof, no crest (ASSETS-TOKYO sec.10).
   Japanese road language: yellow centre line where crossing is
   prohibited, zebra crossings, white diamond crossing-ahead,
   yellow kerb lines, blue bicycle pictograms, inverted red
   stop triangle, blue one-way, red/white no-entry, speed
   roundel km/h, horizontal signal heads, left-hand traffic.
   Seam LOD feather wired from the start: 128m bake feather,
   ground/cell/apron/fabric tones matched to this plate.
   Landmarks opaque, recognisable in the intro hold, no labels,
   no target rings. Signs culled readable, never on bay/river/
   palace green/Hibiya/Shibuya scramble.
   ===================================================================== */
var TOK={
  /* Sumida river centreline, north to bay, compressed east */
  sumida:[[620,2600],[660,1750],[700,1050],[730,350],
    [720,-350],[790,-950],[950,-1500]],
  /* Tokyo Bay shoreline: land is north-west of this line */
  bayShore:[[-1500,-2150],[-700,-1750],[-60,-1500],[380,-1280],
    [760,-1040],[1050,-700],[1500,-420]],
  skytree:{x:800,y:1380,h:634},
  tokyoTower:{x:-560,y:-1100,h:333},
  shibuya:{x:-600,y:240,rx:150,ry:120},
  shinjuku:{x:-600,y:1220},
  asakusa:{x:420,y:1020},
  palace:{x:-500,y:680,rx:235,ry:200},
  hibiya:{x:-390,y:-600,rx:185,ry:150},
  odaiba:{x:740,y:-1580,rx:255,ry:160},
  rainbowBridge:{x:340,y:-1240},
  wako:{x:86,y:-52,h:30},
  deptStore:{x:168,y:6,h:56},
  kabukiza:{x:340,y:-270,h:42},
  forum:{x:-252,y:462,h:60},
  station:{x:-330,y:540,h:36},
  ginzaSix:{x:30,y:-350,h:56},
  /* elevated rail (Yamanote-form loop arc west + Sumida spur) */
  railWest:[[-500,900],[-540,420],[-520,-80],[-560,-600],
    [-640,-1020],[-780,-1420]],
  railEast:[[240,760],[470,860],[660,1000],[800,1300]],
  subwayEntrances:[
    {x:86,y:-120},{x:300,y:-330},{x:-300,y:120},
    {x:-180,y:470},{x:420,y:180}],
  koban:[{x:150,y:-190},{x:-260,y:-260}],
  vending:[{x:60,y:90},{x:-140,y:-90},{x:240,y:60},
    {x:-60,y:-300},{x:360,y:-140}],
  /* Portrait frame (390/844 ratio): Shibuya west to Skytree/
     Sumida east, Shinjuku/Skytree north to bay/Odaiba south.
     Caption pill lands on bay water south (validator checks). */
  frame:{x:20,y:-60,w:2050,h:4450},
  yellowCentre:["昭和通り","晴海通り","鍛冶橋通り","外堀通り",
    "大名小路"],
  busStreets:["晴海通り","昭和通り","外堀通り"],
  bikeStreets:["丸の内仲通り","みゆき通り","松屋通り"]
};
function isTokyoTheme(){
  return !!(currentTheme&&currentTheme.id==="tokyo");
}
function tokSumidaX(y){
  var s=TOK.sumida;
  if(y>=s[0][1])return s[0][0];
  for(var i=1;i<s.length;i++){
    if(y>=s[i][1]){
      var f=(s[i-1][1]-y)/(s[i-1][1]-s[i][1]);
      return s[i-1][0]+(s[i][0]-s[i-1][0])*f;
    }
  }
  return s[s.length-1][0];
}
function tokInSumida(x,y,pad){
  return y>-1250&&Math.abs(x-tokSumidaX(y))<82+(pad||0);
}
function tokBayY(x){
  var s=TOK.bayShore;
  if(x<=s[0][0])return s[0][1];
  for(var i=1;i<s.length;i++){
    if(x<=s[i][0]){
      var f=(x-s[i-1][0])/(s[i][0]-s[i-1][0]);
      return s[i-1][1]+(s[i][1]-s[i-1][1])*f;
    }
  }
  return s[s.length-1][1];
}
function tokInBay(x,y,pad){
  if(tokInEllipse(x,y,TOK.odaiba,0))return false;
  return y<tokBayY(x)-(pad||0);
}
function tokInEllipse(x,y,e,pad){
  var rx=e.rx+(pad||0),ry=e.ry+(pad||0);
  var dx=(x-e.x)/rx,dy=(y-e.y)/ry;
  return dx*dx+dy*dy<1;
}
/* Signs never sit on bay, Sumida, palace green, Hibiya or the
   Shibuya scramble (Mumbai cull lesson, Tokyo edition). */
function tokOnGreen(x,y){
  if(tokInBay(x,y,-6)||tokInSumida(x,y,8))return true;
  if(tokInEllipse(x,y,TOK.palace,8))return true;
  if(tokInEllipse(x,y,TOK.hibiya,8))return true;
  if(tokInEllipse(x,y,TOK.shibuya,4))return true;
  return false;
}
function tokDistrict(x,y){
  if(tokInBay(x,y,0))return "bay";
  if(tokInSumida(x,y,0))return "sumida";
  if(tokInEllipse(x,y,TOK.palace,0))return "palace";
  if(x<-500)return y>800?"shinjuku":(y>-80?"shibuya":"minato");
  if(x>520)return y>700?"asakusa":"koto";
  if(x<-190)return y>120?"marunouchi":"yurakucho";
  if(x>250)return "kyobashi";
  return "ginza";
}
function tokArchetypeDistrict(x,y){
  var d=tokDistrict(x,y);
  return (d==="ginza"||d==="marunouchi"||d==="yurakucho"||
    d==="kyobashi")?d:"ginza";
}
function tokVisible(x,y,pad){
  var s=toScreen(x,y);
  return s[0]>-pad&&s[0]<W+pad&&s[1]>-pad&&s[1]<H+pad;
}
function tokPolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
}
function tokLineWorld(pts,color,lw,dash){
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
function tokRectWorld(cx,cy,w,h,ang,fill,stroke,lw){
  var c=Math.cos(ang||0),s=Math.sin(ang||0),pts=[];
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){
    pts.push([cx+(q[0]*w/2)*c-(q[1]*h/2)*s,
      cy+(q[0]*w/2)*s+(q[1]*h/2)*c]);
  });
  tokPolyWorld(pts,fill,stroke,lw);
  return pts;
}
function tokCurve(pts,steps){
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
function tokBlobPts(e,seed){
  var pts=[],n=28;
  for(var i=0;i<n;i++){
    var a=i/n*Math.PI*2;
    var w=0.88+detailHash(seed+i*7,seed*3+i)*0.24;
    pts.push([e.x+Math.cos(a)*e.rx*w,e.y+Math.sin(a)*e.ry*w]);
  }
  return pts;
}
function tokSumidaPts(halfWidth){
  var left=tokCurve(TOK.sumida,12).map(function(p){
    return [p[0]-halfWidth,p[1]];});
  var right=tokCurve(TOK.sumida,12).map(function(p){
    return [p[0]+halfWidth,p[1]];}).reverse();
  return left.concat(right);
}
function tokBayPts(){
  var shore=tokCurve(TOK.bayShore,14);
  return shore.concat([[1550,-2850],[-1550,-2850]]);
}
function tokZelkova(x,y,sc,seed){
  var s=toScreen(x,y);
  if(s[0]<-50||s[0]>W+50||s[1]<-50||s[1]>H+50)return;
  var u=Math.max(0.5,sc),h=detailHash(seed,x*0.1+y);
  ctx.fillStyle="rgba(0,0,0,.32)";
  ctx.beginPath();
  ctx.ellipse(s[0]+3.5*u,s[1]+2.5*u,7*u,2.6*u,0.6,0,7);ctx.fill();
  ctx.strokeStyle="rgba(52,44,36,.95)";
  ctx.lineWidth=Math.max(1.4,2.4*u);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(s[0],s[1]);
  ctx.lineTo(s[0]+1.2*u,s[1]-5.5*u);ctx.stroke();
  for(var i=0;i<6;i++){
    var a=i/6*Math.PI*2+h*2;
    var cx=s[0]+1.2*u+Math.cos(a)*4.2*u,cy=s[1]-7*u+Math.sin(a)*2.6*u;
    /* zelkova green, rare cherry-pink speckle (seasonal cue) */
    ctx.fillStyle=h>0.94?"rgba(232,150,170,.9)":
      (i%2?"rgba(36,92,50,.96)":"rgba(48,110,58,.96)");
    ctx.beginPath();
    ctx.ellipse(cx,cy,(4.4+h*1.6)*u,3.2*u,a,0,7);ctx.fill();
  }
}

/* ---- whole-city backdrop plate (bake once, LOD fade) ---- */
var tokBackdrop=null,tokBakeJob=null;
var tokBakeStats=newBakeStats();
function* buildTokyoBackdropGen(){
  var minX=-1500,maxX=1500,minY=-2800,maxY=2600,k=0.22;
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
  /* city ground: blue-grey Tokyo tone, matched by the detail
     layer ground in 07-render (seam tone match) */
  var lg=g.createLinearGradient(0,0,c.width,c.height);
  lg.addColorStop(0,"#464a52");lg.addColorStop(0.55,"#42464e");
  lg.addColorStop(1,"#3c4048");
  g.fillStyle=lg;g.fillRect(0,0,c.width,c.height);
  yield "ground";
  for(var pi=0;pi<56;pi++){
    var ph=hash(pi*47,23),py2=-2700+ph*5200;
    var px2=-1450+hash(pi,67)*2900;
    if(tokInBay(px2,py2,0))continue;
    g.fillStyle=ph>0.5?"rgba(150,152,160,.10)":
      "rgba(24,28,38,.14)";
    g.beginPath();
    g.ellipse(X(px2),Y(py2),(170+ph*300)*k,(110+ph*210)*k,
      ph*2.4,0,7);g.fill();
  }
  yield "tone patches";
  /* palace grounds + Hibiya: green masses, fabric never builds */
  [TOK.palace,TOK.hibiya].forEach(function(p,qi){
    path(tokBlobPts(p,31+qi*11));g.closePath();
    g.fillStyle="rgba(38,88,50,.94)";g.fill();
    path(tokBlobPts({x:p.x,y:p.y,rx:p.rx*0.7,ry:p.ry*0.7},
      47+qi*7));g.closePath();
    g.fillStyle="rgba(50,106,60,.82)";g.fill();
    for(var t=0;t<30;t++){
      var th=hash(qi*91+t*13,t*7);
      var tx=p.x+(th-0.5)*p.rx*1.5;
      var ty=p.y+(hash(t,qi*31)-0.5)*p.ry*1.5;
      if(!tokInEllipse(tx,ty,p,-14))continue;
      g.fillStyle=th>0.95?"rgba(232,150,170,.75)":
        "rgba(26,64,36,.9)";
      g.beginPath();g.arc(X(tx),Y(ty),(9+th*12)*k,0,7);g.fill();
    }
  });
  /* palace moat ring: water band + stone wall around the green */
  path(tokBlobPts({x:TOK.palace.x,y:TOK.palace.y,
    rx:TOK.palace.rx+34,ry:TOK.palace.ry+34},19));
  g.closePath();
  g.strokeStyle="#1a5276";g.lineWidth=46*k;g.stroke();
  g.strokeStyle="rgba(226,218,196,.85)";g.lineWidth=6*k;g.stroke();
  yield "palace hibiya";
  /* district fabric: dense mixed roofs, vertical-signage neon
     speckle in Ginza/Shibuya/Shinjuku, calmer elsewhere.
     Organic jitter, never on bay/Sumida/palace/Hibiya/scramble. */
  var roofs={ginza:["#8a8e94","#7a7e84","#948e86","#626a72"],
    marunouchi:["#7e8894","#6a7682","#8a929c","#5c6a74"],
    yurakucho:["#8a7e74","#7a6e62","#94867a","#66605a"],
    kyobashi:["#84888e","#767a80","#8e8a82","#5e646c"],
    shibuya:["#7c828e","#6c727e","#8a8e96","#565e6a"],
    shinjuku:["#767e8c","#66707e","#848c98","#4e5866"],
    asakusa:["#8a7a68","#7a6a5a","#94826e","#60544a"],
    minato:["#7e848c","#6e747c","#8a8e94","#585e66"],
    koto:["#7a8088","#6a7078","#868c94","#545a62"],
    bay:["#7a8894"],sumida:["#7a8894"],palace:["#5c7a5e"]};
  var distAng={ginza:-0.7,marunouchi:-0.25,yurakucho:-0.5,
    kyobashi:-0.6,shibuya:0.3,shinjuku:0.1,asakusa:-0.15,
    minato:-0.4,koto:0.2,bay:0,sumida:0,palace:0};
  var clearings=[TOK.skytree,TOK.tokyoTower,TOK.shibuya,
    TOK.shinjuku,TOK.asakusa,TOK.wako,TOK.kabukiza,TOK.forum,
    TOK.station];
  var neon=["#ff9100","#00e5ff","#e040fb","#ff4081","#69f0ae"];
  for(var bx=-1460;bx<1480;bx+=46){
    for(var by=-2760;by<2560;by+=46){
      if(((by+2760)/46)%2===0)yield "fabric"; /* perf r1 slice cap */
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var wx=bx+fabricRowShift(by,46)+(hh-0.5)*17,wy=by+(h2-0.5)*17; /* r3 row stagger */
      if(tokInBay(wx,wy,10)||tokInSumida(wx,wy,22))continue;
      if(tokOnGreen(wx,wy))continue;
      if(hh<0.07)continue;
      var blocked=false;
      for(var ci=0;ci<clearings.length;ci++){
        if(Math.hypot(wx-clearings[ci].x,
           wy-clearings[ci].y)<150){blocked=true;break;}
      }
      if(blocked)continue;
      var dist=tokDistrict(wx,wy);
      if(hh>0.96&&fabricInCanopy(wx,wy)){
        if(h2>0.96){ /* rare cherry tint inside canopy cluster */
          g.fillStyle="rgba(214,150,166,.34)";
          g.beginPath();g.arc(X(wx),Y(wy),(11+h2*9)*k,0,7);g.fill();
        }else fabricCanopyMass(g,X(wx),Y(wy),(11+h2*9)*k,hh);
        continue;
      }
      var pal=roofs[dist]||roofs.ginza;
      var bw=(32+h2*34+(hh>0.9?22:0))*k;
      var bh=(30+hh*28+(h2>0.9?18:0))*k;
      var fp=fabricParcelPlan(bx,by,46); /* blockers2 block plan */
      if(fp.skip)continue;
      bw*=fp.wMul;bh*=fp.hMul;wx+=fp.dx;wy+=fp.dy;
      g.save();
      if(fabricOnRoad(wx,wy))continue; /* r3: no parcel on a road */
      g.translate(X(wx),Y(wy));
      g.rotate(fabricStreetAngle(wx,wy,(distAng[dist]||0))); /* r3 street-aligned */
      g.globalAlpha=0.730+(h2-0.5)*0.04;
      g.fillStyle=fabricRoofPaint(pal,wx,wy,hh);
      g.fillRect(-bw/2,-bh/2,bw,bh);
      g.globalAlpha=1;
      g.fillStyle="rgba(36,40,50,.55)";
      g.fillRect(-bw/2,-1.6*k,bw,3.2*k);
      /* Neon identity (blockers2): vertical sign fins on the
         parcel edge, not a centre speckle. Ginza/Shibuya/Shinjuku
         dense + saturated so the far band reads Tokyo at district
         scale; elsewhere rare. Fin = narrow tall strip + halo. */
      if(((dist==="ginza"||dist==="shibuya"||
          dist==="shinjuku")&&hh>0.76)||hh>0.95){
        var nc=neon[Math.floor(h2*neon.length)%neon.length];
        g.globalAlpha=0.3;
        g.fillStyle=nc;
        g.fillRect(bw*0.3,-bh*0.42,bw*0.16,bh*0.84);
        g.globalAlpha=0.85;
        g.fillRect(bw*0.35,-bh*0.38,bw*0.06,bh*0.76);
        g.globalAlpha=1;
      }else if(hh>0.55){
        g.fillStyle="rgba(255,226,165,"+(0.02+0.035*fabricValue(wx,wy))+")";
        g.fillRect(-bw/4,-bh/4,bw/3.4,bh/3.4);
      }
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
  /* Tokyo Bay: deep water south-east, shoreline wall, Odaiba
     island, Rainbow Bridge arc, harbour cranes, boats */
  path(tokBayPts());g.closePath();
  var wg=g.createLinearGradient(0,Y(-900),0,Y(-2800));
  wg.addColorStop(0,"#16405e");wg.addColorStop(0.5,"#123652");
  wg.addColorStop(1,"#0d2a44");
  g.fillStyle=wg;g.fill();
  path(tokCurve(TOK.bayShore,14));
  g.strokeStyle="rgba(216,208,188,.7)";g.lineWidth=5*k;
  g.lineCap="round";g.stroke();
  path(tokCurve(TOK.bayShore,14).map(function(p){
    return [p[0],p[1]+26];}));
  g.strokeStyle="rgba(255,214,150,.32)";g.lineWidth=2*k;g.stroke();
  for(var bs=0;bs<26;bs++){
    var bh2=hash(bs*37,91),bx2=-1300+bh2*2700;
    var by3=tokBayY(bx2)-90-hash(bs,53)*700;
    if(tokInEllipse(bx2,by3,TOK.odaiba,20))continue;
    g.strokeStyle="rgba(180,220,240,.26)";g.lineWidth=2.4*k;
    g.beginPath();g.moveTo(X(bx2),Y(by3));
    g.lineTo(X(bx2+90+bh2*120),Y(by3+8));g.stroke();
    if(bs%3===0)rect(bx2+40,by3+34,54,11,0.08,"#d8dee4",
      "rgba(30,50,66,.7)");
  }
  /* Odaiba island: reclaimed land, wheel, generic blocks */
  path(tokBlobPts(TOK.odaiba,83));g.closePath();
  g.fillStyle="#4a4e54";g.fill();
  g.strokeStyle="rgba(216,208,188,.65)";g.lineWidth=4*k;g.stroke();
  for(var ob=0;ob<16;ob++){
    var oh=hash(ob*41,17);
    var ox=TOK.odaiba.x+(oh-0.5)*TOK.odaiba.rx*1.4;
    var oy=TOK.odaiba.y+(hash(ob,29)-0.5)*TOK.odaiba.ry*1.3;
    if(!tokInEllipse(ox,oy,TOK.odaiba,-30))continue;
    rect(ox,oy,44+oh*50,30+oh*36,oh*0.8,
      ob%3?"#7e8894":"#948e86",null);
  }
  g.strokeStyle="rgba(190,225,250,.9)";g.lineWidth=3.6*k;
  g.beginPath();g.arc(X(TOK.odaiba.x-150),Y(TOK.odaiba.y+60),
    52*k,0,7);g.stroke();
  disc(TOK.odaiba.x-150,TOK.odaiba.y+60,8,"#eaf6fc",null);
  /* Rainbow Bridge: white deck arc + two towers + cables */
  var rb=TOK.rainbowBridge;
  g.strokeStyle="rgba(240,246,250,.92)";g.lineWidth=13*k;
  g.lineCap="round";g.beginPath();
  g.moveTo(X(rb.x-260),Y(rb.y+150));
  g.quadraticCurveTo(X(rb.x),Y(rb.y-60),X(TOK.odaiba.x-240),
    Y(TOK.odaiba.y+120));g.stroke();
  g.strokeStyle="#3c4046";g.lineWidth=6*k;g.beginPath();
  g.moveTo(X(rb.x-260),Y(rb.y+150));
  g.quadraticCurveTo(X(rb.x),Y(rb.y-60),X(TOK.odaiba.x-240),
    Y(TOK.odaiba.y+120));g.stroke();
  [[rb.x-90,rb.y+52],[rb.x+150,rb.y-66]].forEach(function(tp){
    rect(tp[0],tp[1],34,34,0.4,"#e8eef4","rgba(90,110,130,.8)");
    disc(tp[0],tp[1],7,"#ffffff",null);
  });
  yield "bay odaiba bridge";
  /* Sumida River: band, embankments, bridges, boats */
  path(tokSumidaPts(92));g.closePath();
  g.fillStyle="#14384e";g.fill();
  path(tokSumidaPts(80));g.closePath();
  g.fillStyle="#17425e";g.fill();
  [-86,86].forEach(function(off){
    path(tokCurve(TOK.sumida,12).map(function(p){
      return [p[0]+off,p[1]];}));
    g.strokeStyle="rgba(214,206,188,.6)";g.lineWidth=4*k;
    g.stroke();
  });
  [1500,950,420,-120,-700].forEach(function(by4){
    var cx=tokSumidaX(by4);
    rect(cx,by4,230,26,0,"#4a4d52","rgba(220,210,185,.55)");
    rect(cx,by4,230,13,0,"#33363a",null);
  });
  for(var sb=0;sb<8;sb++){
    var sy=1800-sb*380,sx=tokSumidaX(sy)+(sb%2?30:-28);
    rect(sx,sy,13,52,0.05,"#d8dee4","rgba(30,50,66,.7)");
  }
  yield "sumida";
  /* arterials + elevated rail arcs (deck + piers) */
  var arterials=[
    [[-500,-700],[120,-80],[520,420]],      /* Chuo/Harumi diag */
    [[330,-900],[360,0],[420,900]],          /* Showa-dori */
    [[-620,700],[-300,300],[60,-500]],       /* Sotobori */
    [[-600,240],[-380,140],[60,-80]],        /* to Shibuya */
    [[-600,1220],[-400,880],[60,420]],       /* to Shinjuku */
    [[420,1020],[280,680],[120,300]],        /* to Asakusa */
    [[-560,-1100],[-380,-720],[-120,-420]]]; /* to Tokyo Tower */
  arterials.forEach(function(r){
    path(tokCurve(r,10));
    g.strokeStyle="rgba(255,196,110,.07)";g.lineWidth=34*k;
    g.lineJoin="round";g.stroke();
    path(tokCurve(r,10));
    g.strokeStyle="#3a3d42";g.lineWidth=15*k;g.stroke();
    path(tokCurve(r,10));
    g.strokeStyle="rgba(240,240,230,.32)";g.lineWidth=1.8*k;
    g.setLineDash([9*k,9*k]);g.stroke();g.setLineDash([]);
  });
  [TOK.railWest,TOK.railEast].forEach(function(line){
    path(tokCurve(line,14));
    g.strokeStyle="rgba(20,24,30,.85)";g.lineWidth=17*k;
    g.lineCap="round";g.stroke();
    path(tokCurve(line,14));
    g.strokeStyle="#6a7078";g.lineWidth=11*k;g.stroke();
    path(tokCurve(line,14));
    g.strokeStyle="rgba(230,238,246,.75)";g.lineWidth=2*k;
    g.setLineDash([7*k,7*k]);g.stroke();g.setLineDash([]);
  });
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b],major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#43464c":"#3e4146";
      g.lineWidth=(major?11:7)*k;g.lineCap="round";g.stroke();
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
        if(tokOnGreen(tx,ty))continue;
        var th=hash(tx,ty);
        g.fillStyle=th>0.5?"rgba(36,92,50,.94)":"rgba(48,110,58,.94)";
        g.beginPath();g.arc(X(tx),Y(ty),(5.5+th*3.2)*k,0,7);
        g.fill();
        g.fillStyle="rgba(255,240,200,.2)";
        g.beginPath();g.arc(X(tx-2),Y(ty+2),(2.4+th*1.6)*k,0,7);
        g.fill();
      }
    });
  }
  yield "avenue trees";
  yield "roads rail";
  /* Shibuya scramble R2: five road arms meeting, zebra bands
     across each arm + diagonal zebras, building walls between
     arms with muted lit panels (not a dartboard disc). */
  var sh=TOK.shibuya;
  var shAng=[0.5,1.75,3.0,4.25,5.5];
  shAng.forEach(function(za){
    var ex=sh.x+Math.cos(za)*330,ey=sh.y+Math.sin(za)*330;
    path([[sh.x,sh.y],[ex,ey]]);
    g.strokeStyle="#2f3237";g.lineWidth=58*k;g.lineCap="round";
    g.stroke();
    path([[sh.x,sh.y],[ex,ey]]);
    g.strokeStyle="rgba(244,214,120,.5)";g.lineWidth=2.4*k;
    g.setLineDash([12*k,12*k]);g.stroke();g.setLineDash([]);
  });
  /* plaza asphalt polygon over the arm roots */
  path(shAng.map(function(za){
    return [sh.x+Math.cos(za+0.62)*118,
      sh.y+Math.sin(za+0.62)*118];}));
  g.closePath();g.fillStyle="#33363c";g.fill();
  g.strokeStyle="rgba(220,228,238,.55)";g.lineWidth=2.4*k;
  g.stroke();
  shAng.forEach(function(za){
    for(var zb=-3;zb<=3;zb++){
      var zx=sh.x+Math.cos(za)*96-Math.sin(za)*zb*15;
      var zy=sh.y+Math.sin(za)*96+Math.cos(za)*zb*15;
      rect(zx,zy,40,8,za,"rgba(244,248,252,.9)",null);
    }
    rect(sh.x+Math.cos(za+0.62)*46,sh.y+Math.sin(za+0.62)*46,
      72,8,za+0.62,"rgba(244,248,252,.6)",null);
    rect(sh.x+Math.cos(za+0.62)*46,sh.y+Math.sin(za+0.62)*46,
      72,8,za+0.62+1.57,"rgba(244,248,252,.35)",null);
  });
  /* building walls between arms: dark blocks, small lit panel */
  ["#ff4081","#00e5ff","#ffea00","#69f0ae","#ff9100"]
  .forEach(function(col,i2){
    var pa=shAng[i2]+0.62;
    var bx3=sh.x+Math.cos(pa)*185,by3=sh.y+Math.sin(pa)*185;
    rect(bx3,by3,120,86,pa,i2%2?"#565e68":"#626a74",
      "rgba(225,238,248,.7)");
    rect(bx3,by3,88,58,pa,"#454c56",null);
    rect(sh.x+Math.cos(pa)*138,sh.y+Math.sin(pa)*138,44,26,pa,
      "#1c2028","rgba(20,24,32,.9)");
    rect(sh.x+Math.cos(pa)*138,sh.y+Math.sin(pa)*138,34,17,pa,
      col,null);
  });
  yield "shibuya";
  /* Landmark footprints R3 (reviewer 6.1 P0): backdrop
     carries TRUE TOP-VIEW footprints only. The upright
     lattice lives in the scene layer at every scale
     (Paris Eiffel lesson); a plan silhouette leaning
     north read as a fallen ghost at any other heading. */
  var st=TOK.skytree;
  rect(st.x,st.y-58,150,74,0.15,"#4c545e",
    "rgba(225,238,248,.75)");
  rect(st.x,st.y-58,112,48,0.15,"#5c6672",null);
  /* tripod base triangle + deck disc + SE shadow */
  g.beginPath();
  g.ellipse(X(st.x+34),Y(st.y-30),62*k,20*k,0.65,0,7);
  g.fillStyle="rgba(0,0,0,.30)";g.fill();
  path([[st.x-62,st.y-78],[st.x+62,st.y-78],[st.x,st.y+34]]);
  g.closePath();g.fillStyle="rgba(138,164,184,.95)";g.fill();
  g.strokeStyle="rgba(52,74,92,.95)";g.lineWidth=3*k;
  g.stroke();
  path([[st.x-38,st.y-62],[st.x+38,st.y-62],[st.x,st.y+8]]);
  g.closePath();g.fillStyle="rgba(174,191,202,.95)";g.fill();
  g.strokeStyle="rgba(90,112,130,.9)";g.lineWidth=2.2*k;
  g.stroke();
  [-62,0,62].forEach(function(off){
    disc(st.x+off,st.y-78,13,"#aebfca",
      "rgba(230,242,250,.9)");});
  disc(st.x,st.y-24,17,"#e8f0f6","rgba(90,112,130,.92)");
  disc(st.x,st.y-24,7,"#9fb4c4",null);
  /* Tokyo Tower-form footprint: four legs, lattice square */
  var tt=TOK.tokyoTower;
  rect(tt.x,tt.y-52,170,96,0.1,"#4a4e54",
    "rgba(240,220,190,.55)");
  g.beginPath();
  g.ellipse(X(tt.x+32),Y(tt.y-28),58*k,19*k,0.65,0,7);
  g.fillStyle="rgba(0,0,0,.30)";g.fill();
  [[-78,-88],[78,-88],[-58,6],[58,6]].forEach(function(q){
    path([[tt.x,tt.y-24],[tt.x+q[0],tt.y+q[1]]]);
    g.strokeStyle="#e85d1f";g.lineWidth=11*k;g.lineCap="round";
    g.stroke();
    disc(tt.x+q[0],tt.y+q[1],13,"#f4f6f8",
      "rgba(232,93,31,.95)");
  });
  rect(tt.x,tt.y-24,64,64,0.1,"rgba(232,93,31,.92)",
    "rgba(255,244,235,.95)");
  rect(tt.x,tt.y-24,40,40,0.1,"rgba(244,246,248,.95)",null);
  rect(tt.x,tt.y-24,20,20,0.1,"rgba(232,93,31,.95)",null);
  yield "skytree tower";
  /* Shinjuku towers cluster + Asakusa temple roof */
  [[-70,60,64,300],[30,110,54,240],[90,20,48,200],
   [-30,-50,58,180],[70,-90,44,150],[-110,-30,42,140]
  ].forEach(function(tw,i3){
    rect(TOK.shinjuku.x+tw[0],TOK.shinjuku.y+tw[1],tw[2],tw[2],
      0.12*i3,i3%2?"#6a7682":"#7e8894",
      "rgba(225,238,248,.75)");
    disc(TOK.shinjuku.x+tw[0],TOK.shinjuku.y+tw[1],6,
      "#dfe9f2",null);
  });
  var ak=TOK.asakusa;
  rect(ak.x,ak.y,150,96,-0.12,"#4a3a34",
    "rgba(240,220,190,.75)");
  rect(ak.x,ak.y,118,68,-0.12,"#6a4a3a",null);
  rect(ak.x,ak.y,52,34,-0.12,"#8a5a44",null);
  disc(ak.x+86,ak.y-70,20,"#8a2f2f","rgba(245,225,200,.85)");
  rect(ak.x-96,ak.y+64,30,30,0,"#7a3a34",
    "rgba(245,225,200,.8)");
  disc(ak.x-96,ak.y+64,6,"#f5e9c8",null);
  /* in-graph heroes: clock block, dept store, kabukiza roof,
     forum hull, station domes, ginza-six roof garden */
  /* Ginza hero pair R2: stone clock block with glass flagship
     frontage + signage fins; dept store with arched rhythm,
     roof garden/HVAC. Never blank beige slabs. */
  rect(TOK.wako.x+41,TOK.wako.y+29,212,142,-0.7,
    "rgba(216,200,166,.30)","rgba(245,232,205,.5)");
  rect(TOK.wako.x,TOK.wako.y,74,60,-0.7,"#8a7a5c",
    "rgba(245,232,205,.95)");
  rect(TOK.wako.x,TOK.wako.y,62,48,-0.7,"#77684e",null);
  for(var wrow2=0;wrow2<4;wrow2++)
    for(var wcol2=0;wcol2<5;wcol2++)
      rect(TOK.wako.x-24+wcol2*12,TOK.wako.y-18+wrow2*12,
        7,7,-0.7,(wrow2+wcol2)%3?"rgba(38,44,52,.9)":
        "rgba(255,226,165,.85)",null);
  rect(TOK.wako.x-16,TOK.wako.y+14,34,30,-0.7,"#7fb6c9",
    "rgba(230,248,252,.9)");
  for(var wg=0;wg<4;wg++)
    rect(TOK.wako.x-26+wg*8,TOK.wako.y+14,3,28,-0.7,
      "rgba(240,252,255,.8)",null);
  disc(TOK.wako.x+18,TOK.wako.y-14,20,"#f7f1de",
    "rgba(74,63,44,.95)");
  disc(TOK.wako.x+18,TOK.wako.y-14,3,"#3a3226",null);
  ["#ff4081","#00e5ff","#ffea00"].forEach(function(col,fi){
    rect(TOK.wako.x-34+fi*7,TOK.wako.y-24,5,26,-0.7,col,null);});
  rect(TOK.deptStore.x,TOK.deptStore.y,108,80,-0.7,"#7d6c50",
    "rgba(245,232,205,.9)");
  rect(TOK.deptStore.x,TOK.deptStore.y,84,56,-0.7,"#96865f",null);
  for(var ar=0;ar<6;ar++)
    disc(TOK.deptStore.x-38+ar*15,TOK.deptStore.y+22,5.5,
      "#f2e4c4","rgba(90,74,50,.8)");
  rect(TOK.deptStore.x-6,TOK.deptStore.y+28,88,9,-0.7,
    "rgba(70,110,130,.9)",null);
  for(var drow2=0;drow2<3;drow2++)
    for(var dcol2=0;dcol2<6;dcol2++)
      rect(TOK.deptStore.x-36+dcol2*14,
        TOK.deptStore.y-24+drow2*13,8,8,-0.7,
        (drow2+dcol2)%4?"rgba(38,44,52,.9)":
        "rgba(255,226,165,.85)",null);
  rect(TOK.deptStore.x+30,TOK.deptStore.y-26,34,18,-0.7,
    "rgba(54,110,62,.85)",null);
  rect(TOK.deptStore.x-30,TOK.deptStore.y-16,20,14,-0.7,
    "#5c646e",null);
  ["#69f0ae","#ff9100","#e040fb"].forEach(function(col,fi){
    rect(TOK.deptStore.x+44,TOK.deptStore.y-24+fi*16,6,12,-0.7,
      col,null);});
  rect(TOK.kabukiza.x,TOK.kabukiza.y,110,72,-0.55,"#3e4a52",
    "rgba(230,238,244,.85)");
  rect(TOK.kabukiza.x,TOK.kabukiza.y,78,46,-0.55,"#54626c",null);
  rect(TOK.kabukiza.x+52,TOK.kabukiza.y+38,30,30,-0.55,
    "#8a7a5c","rgba(245,232,205,.85)");
  g.save();g.translate(X(TOK.forum.x),Y(TOK.forum.y));
  g.rotate(0.5);
  g.fillStyle="#5c7484";g.beginPath();
  g.ellipse(0,0,86*k,30*k,0,0,7);g.fill();
  g.strokeStyle="rgba(220,240,250,.9)";g.lineWidth=3*k;g.stroke();
  g.strokeStyle="rgba(220,240,250,.5)";g.lineWidth=2*k;
  for(var rib=-3;rib<=3;rib++){
    g.beginPath();g.moveTo(rib*22*k,-28*k);
    g.quadraticCurveTo(rib*26*k,0,rib*22*k,28*k);g.stroke();
  }
  g.restore();
  rect(TOK.station.x,TOK.station.y,190,54,-0.3,"#8a4a3c",
    "rgba(245,230,210,.85)");
  [-70,70].forEach(function(off){
    disc(TOK.station.x+off,TOK.station.y-off*0.3,24,"#5c6a72",
      "rgba(238,243,248,.9)");
    disc(TOK.station.x+off,TOK.station.y-off*0.3,8,"#d8dee2",
      null);
  });
  rect(TOK.ginzaSix.x,TOK.ginzaSix.y,104,76,-0.7,"#6e747c",
    "rgba(230,238,244,.8)");
  rect(TOK.ginzaSix.x,TOK.ginzaSix.y,76,50,-0.7,
    "rgba(66,104,66,.9)",null);
  g.strokeStyle="rgba(240,228,200,.8)";g.lineWidth=3*k;
  path([[TOK.ginzaSix.x-34,TOK.ginzaSix.y],
    [TOK.ginzaSix.x+34,TOK.ginzaSix.y]]);g.stroke();
  path([[TOK.ginzaSix.x,TOK.ginzaSix.y-22],
    [TOK.ginzaSix.x,TOK.ginzaSix.y+22]]);g.stroke();
  [[-24,-13],[24,-13],[-24,13],[24,13]].forEach(function(o){
    disc(TOK.ginzaSix.x+o[0],TOK.ginzaSix.y+o[1],7,"#2e6b3e",null);
  });
  yield "heroes";
  tokBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  tokBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return tokBackdrop;
}
function scheduleTokyoBackdrop(){
  if(tokBackdrop||tokBakeJob)return tokBackdrop;
  var job={gen:buildTokyoBackdropGen(),cancelled:false};
  tokBakeJob=job;
  tokBakeStats=newBakeStats();
  runBakeJob(job,tokBakeStats,{budgetMs:6,startSync:true,
    isCurrent:function(){return tokBakeJob===job;},
    onDone:function(){tokBakeJob=null;},
    onError:function(){tokBakeJob=null;}});
  return tokBackdrop;
}
function freeTokyoBackdrop(){
  if(tokBakeJob){tokBakeJob.cancelled=true;tokBakeJob=null;}
  if(tokBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(tokBackdrop.canvas);
    tokBackdrop=null;tokBakeStats=newBakeStats();
  }
}
function drawTokyoBackdrop(){
  if(!isTokyoTheme()){freeTokyoBackdrop();return false;}
  var bd=tokBackdrop||scheduleTokyoBackdrop();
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

/* ---- gameplay ground: bay + bridge, Sumida, palace moat,
   Hibiya, Shibuya scramble, elevated rail deck. Crisp over
   the backdrop. Render-only. ---- */
function drawTokyoGround(sc){
  if(!isTokyoTheme()||sc<0.4)return;
  ctx.save();
  ctx.globalAlpha=topviewLod(sc).shoreDetail; /* to9-intro: no 0.55 floor pop */
  if(tokVisible(300,-1700,2100)){
    tokPolyWorld(tokBayPts(),"rgba(18,54,82,.97)",null);
    tokLineWorld(tokCurve(TOK.bayShore,14),
      "rgba(216,208,188,.65)",Math.max(1,1.8*sc));
    tokLineWorld(tokCurve(TOK.bayShore,14).map(function(p){
      return [p[0],p[1]+26];}),
      "rgba(255,214,150,.5)",Math.max(1,1.5*sc),[3*sc,14*sc]);
    var pulse=0.7+0.3*Math.sin(performance.now()/1100);
    for(var bs=0;bs<9;bs++){
      var bx=-1100+bs*300+detailHash(bs,7)*90;
      var by=tokBayY(bx)-160-(bs%3)*180;
      if(!tokVisible(bx,by,340)||
         tokInEllipse(bx,by,TOK.odaiba,30))continue;
      tokRectWorld(bx,by,56,11,0.08,"#d8dee4",
        "rgba(30,50,66,.7)",Math.max(1,sc));
      tokRectWorld(bx-8,by,26,7,0.08,"#8a4a3c",null);
      var s=toScreen(bx+36,by);
      ctx.strokeStyle="rgba(200,232,248,"+(0.5*pulse)+")";
      ctx.lineWidth=Math.max(1,1.6*sc);ctx.lineCap="round";
      ctx.beginPath();
      ctx.arc(s[0],s[1],16*sc*pulse,Math.PI*1.15,Math.PI*1.85);
      ctx.stroke();
    }
    /* Rainbow Bridge deck + towers */
    var rb=TOK.rainbowBridge;
    var deck=[];
    for(var di=0;di<=16;di++){
      var df=di/16;
      var qx=(1-df)*(1-df)*(rb.x-260)+2*(1-df)*df*rb.x+
        df*df*(TOK.odaiba.x-240);
      var qy=(1-df)*(1-df)*(rb.y+150)+2*(1-df)*df*(rb.y-60)+
        df*df*(TOK.odaiba.y+120);
      deck.push([qx,qy]);
    }
    tokLineWorld(deck,"rgba(240,246,250,.95)",
      Math.max(2,11*sc));
    tokLineWorld(deck,"#33363a",Math.max(1.4,5.5*sc));
    [[rb.x-90,rb.y+52],[rb.x+150,rb.y-66]].forEach(function(tp){
      tokRectWorld(tp[0],tp[1],36,36,0.4,"#e8eef4",
        "rgba(90,110,130,.85)",Math.max(1,1.4*sc));
    });
    tokPolyWorld(tokBlobPts(TOK.odaiba,83),"rgba(74,78,84,.97)",
      "rgba(216,208,188,.65)",Math.max(1,1.6*sc));
  }
  if(tokVisible(730,300,1900)){
    tokPolyWorld(tokSumidaPts(90),"rgba(20,56,78,.97)",
      "rgba(214,206,188,.55)",Math.max(1,1.6*sc));
    tokPolyWorld(tokSumidaPts(78),"rgba(23,66,94,.95)",null);
    [1500,950,420,-120,-700].forEach(function(by2){
      if(!tokVisible(tokSumidaX(by2),by2,420))return;
      tokRectWorld(tokSumidaX(by2),by2,232,26,0,"#4a4d52",
        "rgba(220,210,185,.6)",Math.max(1,1.4*sc));
      tokRectWorld(tokSumidaX(by2),by2,232,13,0,"#33363a",null);
    });
  }
  [TOK.palace,TOK.hibiya].forEach(function(p,pi2){
    if(!tokVisible(p.x,p.y,760))return;
    if(pi2===0){
      tokPolyWorld(tokBlobPts({x:p.x,y:p.y,rx:p.rx+30,
        ry:p.ry+30},19),"rgba(23,66,94,.95)",
        "rgba(214,206,188,.6)",Math.max(1.2,2*sc));
    }
    tokPolyWorld(tokBlobPts(p,31+pi2*11),
      "rgba(38,88,50,.96)","rgba(18,26,20,.9)",
      Math.max(1.2,2.2*sc));
    for(var t=0;t<14;t++){
      var ta=t/14*Math.PI*2+pi2;
      tokZelkova(p.x+Math.cos(ta)*p.rx*0.66,
        p.y+Math.sin(ta)*p.ry*0.66,sc,pi2*31+t*7);
    }
  });
  /* Shibuya scramble crisp R2: five arms, walls, zebras */
  var sh=TOK.shibuya;
  if(tokVisible(sh.x,sh.y,760)){
    var shAng=[0.5,1.75,3.0,4.25,5.5];
    shAng.forEach(function(za){
      tokLineWorld([[sh.x,sh.y],
        [sh.x+Math.cos(za)*330,sh.y+Math.sin(za)*330]],
        "#2f3237",Math.max(3,58*sc));
      tokLineWorld([[sh.x,sh.y],
        [sh.x+Math.cos(za)*330,sh.y+Math.sin(za)*330]],
        "rgba(244,214,120,.55)",Math.max(1,2.4*sc),
        [12*sc,12*sc]);
    });
    tokPolyWorld(shAng.map(function(za){
      return [sh.x+Math.cos(za+0.62)*118,
        sh.y+Math.sin(za+0.62)*118];}),
      "rgba(51,54,60,.98)","rgba(220,228,238,.55)",
      Math.max(1,2*sc));
    shAng.forEach(function(za){
      for(var zb=-3;zb<=3;zb++){
        tokRectWorld(sh.x+Math.cos(za)*96-Math.sin(za)*zb*15,
          sh.y+Math.sin(za)*96+Math.cos(za)*zb*15,40,8,za,
          "rgba(244,248,252,.92)",null);
      }
      tokRectWorld(sh.x+Math.cos(za+0.62)*46,
        sh.y+Math.sin(za+0.62)*46,72,8,za+0.62,
        "rgba(244,248,252,.62)",null);
      tokRectWorld(sh.x+Math.cos(za+0.62)*46,
        sh.y+Math.sin(za+0.62)*46,72,8,za+0.62+1.57,
        "rgba(244,248,252,.36)",null);
    });
    ["#ff4081","#00e5ff","#ffea00","#69f0ae","#ff9100"]
    .forEach(function(col,i2){
      var pa=shAng[i2]+0.62;
      var bx3=sh.x+Math.cos(pa)*185,by3=sh.y+Math.sin(pa)*185;
      tokRectWorld(bx3,by3,120,86,pa,i2%2?"#565e68":"#626a74",
        "rgba(225,238,248,.72)",Math.max(1,1.6*sc));
      tokRectWorld(bx3,by3,88,58,pa,"#454c56",null);
      tokRectWorld(sh.x+Math.cos(pa)*138,
        sh.y+Math.sin(pa)*138,44,26,pa,"#1c2028",
        "rgba(20,24,32,.9)",Math.max(1,1.4*sc));
      tokRectWorld(sh.x+Math.cos(pa)*138,
        sh.y+Math.sin(pa)*138,34,17,pa,col,null);
    });
  }
  /* elevated rail deck + piers + arch retail glow (west) */
  [TOK.railWest,TOK.railEast].forEach(function(line){
    tokLineWorld(tokCurve(line,14),"rgba(18,22,28,.9)",
      Math.max(2,16*sc));
    tokLineWorld(tokCurve(line,14),"#646a72",
      Math.max(1.6,10.5*sc));
    tokLineWorld(tokCurve(line,14),"rgba(230,238,246,.7)",
      Math.max(1,1.8*sc),[7*sc,7*sc]);
    tokCurve(line,6).forEach(function(p,idx){
      if(idx%3||!tokVisible(p[0],p[1],300))return;
      var ps=toScreen(p[0],p[1]);
      ctx.fillStyle="rgba(255,180,90,.5)";ctx.beginPath();
      ctx.arc(ps[0]+10*sc,ps[1]+6*sc,Math.max(1.6,4.5*sc),0,7);
      ctx.fill();
    });
  });
  ctx.restore();
}

/* ---- landmark scene (true form, true site, opaque, no labels).
   R2 screen-px cap (NYC/Paris lesson): u floor 0.34 at hold,
   cap 1.05 at street; towers are tapered lattice silhouettes
   with two decks, never compass-rose discs. */
function tokLean(h,sc){
  return typeof extrudeShiftForHeight==="function"?
    extrudeShiftForHeight(h,sc):[0,-Math.min(56,h*0.12*sc)];
}
function tokLandmarkScale(sc){
  return Math.min(1.05,Math.max(0.34,sc*1.45));
}
function drawTokyoScene(sc){
  if(!isTokyoTheme())return;
  var u=tokLandmarkScale(sc);
  /* Generic Skytree-form R2: tapered lattice silhouette,
     tripod feet on a podium east of the Sumida, two decks,
     antenna. Screen-space height ~170u. */
  /* Scene towers crossfade in at street scale only: at mid-zoom
     the backdrop plan silhouette carries them, else the upright
     scene tower doubles the rotated backdrop tower. */
  /* R3 P0: upright scene tower at EVERY scale (backdrop is
     footprint-only now, so nothing doubles or falls) */
  var towerA=1;
  if(towerA>0.02&&tokVisible(TOK.skytree.x,TOK.skytree.y,950)){
    ctx.save();ctx.globalAlpha*=towerA;
    var st=TOK.skytree,ss=toScreen(st.x,st.y);
    ctx.fillStyle="rgba(0,0,0,.34)";ctx.beginPath();
    ctx.ellipse(ss[0]+30*u,ss[1]+26*u,58*u,14*u,0.65,0,7);
    ctx.fill();
    tokRectWorld(st.x,st.y-58,150,74,0.15,"#4c545e",
      "rgba(225,238,248,.75)",Math.max(1,1.6*sc));
    tokRectWorld(st.x,st.y-58,112,48,0.15,"#5c6672",null);
    [-62,0,62].forEach(function(off){
      var fs=toScreen(st.x+off,st.y-78);
      ctx.fillStyle="#aebfca";ctx.beginPath();
      ctx.arc(fs[0],fs[1],Math.max(2.4,7*u),0,7);ctx.fill();
      ctx.strokeStyle="rgba(230,242,250,.9)";
      ctx.lineWidth=Math.max(1.2,1.6*u);ctx.stroke();
    });
    var bx=ss[0],by=ss[1]+34*u,ax=ss[0]+10*u,ay=ss[1]-138*u;
    ctx.beginPath();
    ctx.moveTo(bx-30*u,by);ctx.lineTo(bx+30*u,by);
    ctx.lineTo(ax+7*u,ay);ctx.lineTo(ax-7*u,ay);
    ctx.closePath();
    ctx.fillStyle="#aebfca";ctx.fill();
    ctx.strokeStyle="rgba(240,248,252,.95)";
    ctx.lineWidth=Math.max(1.4,2.2*u);ctx.stroke();
    for(var lv=0;lv<7;lv++){
      var f0=lv/7,f1=(lv+1)/7;
      var y0=by+(ay-by)*f0,y1=by+(ay-by)*f1;
      var cx0=bx+(ax-bx)*f0,cx1=bx+(ax-bx)*f1;
      var w0=(30-23*f0)*u,w1=(30-23*f1)*u;
      ctx.strokeStyle="rgba(90,112,130,.9)";
      ctx.lineWidth=Math.max(1,1.5*u);ctx.lineCap="round";
      ctx.beginPath();
      ctx.moveTo(cx0-w0,y0);ctx.lineTo(cx1+w1,y1);
      ctx.moveTo(cx0+w0,y0);ctx.lineTo(cx1-w1,y1);
      ctx.moveTo(cx0-w0,y0);ctx.lineTo(cx0+w0,y0);
      ctx.stroke();
    }
    [[0.52,25],[0.78,18]].forEach(function(dk){
      var dy=by+(ay-by)*dk[0],dx=bx+(ax-bx)*dk[0];
      ctx.fillStyle="#e8f0f6";ctx.beginPath();
      ctx.ellipse(dx,dy,dk[1]*u,dk[1]*0.42*u,0,0,7);ctx.fill();
      ctx.strokeStyle="rgba(90,112,130,.92)";
      ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
      ctx.fillStyle="#9fb4c4";ctx.beginPath();
      ctx.ellipse(dx,dy,dk[1]*0.62*u,dk[1]*0.26*u,0,0,7);
      ctx.fill();
    });
    ctx.strokeStyle="#eef4f8";
    ctx.lineWidth=Math.max(1.8,2.8*u);ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(ax,ay);
    ctx.lineTo(ax+3*u,ay-34*u);ctx.stroke();
    ctx.fillStyle="#fff6da";ctx.beginPath();
    ctx.arc(ax+3*u,ay-37*u,Math.max(2,3.4*u),0,7);ctx.fill();
    ctx.restore();
  }
  /* Tokyo Tower-form R2: orange/white lattice pyramid among
     blocks, splayed legs, two decks, antenna. */
  if(towerA>0.02&&tokVisible(TOK.tokyoTower.x,TOK.tokyoTower.y,950)){
    ctx.save();ctx.globalAlpha*=towerA;
    var tt=TOK.tokyoTower,ts=toScreen(tt.x,tt.y);
    ctx.fillStyle="rgba(0,0,0,.34)";ctx.beginPath();
    ctx.ellipse(ts[0]+28*u,ts[1]+24*u,54*u,13*u,0.65,0,7);
    ctx.fill();
    tokRectWorld(tt.x,tt.y-52,170,96,0.1,"#4a4e54",
      "rgba(240,220,190,.55)",Math.max(1,1.5*sc));
    [[-78,-88],[78,-88],[-58,6],[58,6]].forEach(function(q){
      var fs2=toScreen(tt.x+q[0],tt.y+q[1]);
      ctx.strokeStyle="#e85d1f";
      ctx.lineWidth=Math.max(2.6,5*u);ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(ts[0],ts[1]-58*u);
      ctx.lineTo(fs2[0],fs2[1]);ctx.stroke();
      ctx.fillStyle="#f4f6f8";ctx.beginPath();
      ctx.arc(fs2[0],fs2[1],Math.max(2.6,7*u),0,7);ctx.fill();
      ctx.strokeStyle="#e85d1f";
      ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
    });
    var bx2=ts[0],by2=ts[1]+32*u,ax2=ts[0]+8*u,ay2=ts[1]-112*u;
    ctx.beginPath();
    ctx.moveTo(bx2-34*u,by2);ctx.lineTo(bx2+34*u,by2);
    ctx.lineTo(ax2+8*u,ay2);ctx.lineTo(ax2-8*u,ay2);
    ctx.closePath();
    ctx.fillStyle="#e85d1f";ctx.fill();
    ctx.strokeStyle="rgba(255,244,235,.95)";
    ctx.lineWidth=Math.max(1.4,2.2*u);ctx.stroke();
    for(var lv2=0;lv2<6;lv2++){
      var g0=lv2/6,g1=(lv2+1)/6;
      var yy0=by2+(ay2-by2)*g0,yy1=by2+(ay2-by2)*g1;
      var cx2=bx2+(ax2-bx2)*g0,cx3=bx2+(ax2-bx2)*g1;
      var ww0=(34-26*g0)*u,ww1=(34-26*g1)*u;
      ctx.strokeStyle=lv2%2?"rgba(244,246,248,.95)":
        "rgba(140,44,10,.85)";
      ctx.lineWidth=Math.max(1.2,2*u);ctx.lineCap="round";
      ctx.beginPath();
      ctx.moveTo(cx2-ww0,yy0);ctx.lineTo(cx3+ww1,yy1);
      ctx.moveTo(cx2+ww0,yy0);ctx.lineTo(cx3-ww1,yy1);
      ctx.moveTo(cx2-ww0,yy0);ctx.lineTo(cx2+ww0,yy0);
      ctx.stroke();
    }
    [[0.45,27],[0.72,19]].forEach(function(dk){
      var dy=by2+(ay2-by2)*dk[0],dx=bx2+(ax2-bx2)*dk[0];
      ctx.fillStyle="#f4f6f8";ctx.beginPath();
      ctx.ellipse(dx,dy,dk[1]*u,dk[1]*0.42*u,0,0,7);ctx.fill();
      ctx.strokeStyle="#e85d1f";
      ctx.lineWidth=Math.max(1.3,2*u);ctx.stroke();
    });
    ctx.strokeStyle="#f4f6f8";
    ctx.lineWidth=Math.max(1.8,2.8*u);ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(ax2,ay2);
    ctx.lineTo(ax2+3*u,ay2-30*u);ctx.stroke();
    ctx.fillStyle="#fff6da";ctx.beginPath();
    ctx.arc(ax2+3*u,ay2-33*u,Math.max(2,3.2*u),0,7);ctx.fill();
    ctx.restore();
  }
  /* Shinjuku cluster + Asakusa roof */
  if(tokVisible(TOK.shinjuku.x,TOK.shinjuku.y,900)){
    [[-70,60,66],[30,110,56],[90,20,50],[-30,-50,60],
     [70,-90,46],[-110,-30,44]].forEach(function(tw,i3){
      tokRectWorld(TOK.shinjuku.x+tw[0],TOK.shinjuku.y+tw[1],
        tw[2],tw[2],0.12*i3,i3%2?"#6a7682":"#7e8894",
        "rgba(225,238,248,.8)",Math.max(1.2,1.8*sc));
      var ws=toScreen(TOK.shinjuku.x+tw[0],TOK.shinjuku.y+tw[1]);
      ctx.fillStyle="#dfe9f2";ctx.beginPath();
      ctx.arc(ws[0],ws[1],Math.max(2,4*u),0,7);ctx.fill();
    });
  }
  if(tokVisible(TOK.asakusa.x,TOK.asakusa.y,850)){
    var ak=TOK.asakusa;
    tokRectWorld(ak.x,ak.y,154,98,-0.12,"#4a3a34",
      "rgba(240,220,190,.8)",Math.max(1.2,1.8*sc));
    tokRectWorld(ak.x,ak.y,120,70,-0.12,"#6a4a3a",null);
    tokRectWorld(ak.x,ak.y,54,36,-0.12,"#8a5a44",null);
    var aks=toScreen(ak.x+88,ak.y-72);
    ctx.fillStyle="#8a2f2f";ctx.beginPath();
    ctx.arc(aks[0],aks[1],Math.max(3,11*u),0,7);ctx.fill();
    ctx.strokeStyle="rgba(245,225,200,.9)";
    ctx.lineWidth=Math.max(1.2,1.6*u);ctx.stroke();
    tokRectWorld(ak.x-98,ak.y+66,32,32,0,"#7a3a34",
      "rgba(245,225,200,.85)",Math.max(1,1.4*sc));
  }
  /* in-graph heroes R2: Ginza clock block + dept store with
     facades, glass frontage, signage fins, roof detail */
  if(tokVisible(TOK.wako.x,TOK.wako.y,700)){
    /* round-03 P1: pale Ginza apron under the hero pair so the
       clock block + dept store win the district frame (was lost
       in fabric, largest forms were plain slabs) */
    tokRectWorld(TOK.wako.x+41,TOK.wako.y+29,212,142,-0.7,
      "rgba(216,200,166,.30)","rgba(245,232,205,.55)",
      Math.max(1,1.6*sc));
    /* R3 P0-3: stone facade grid, not blank slab */
    tokRectWorld(TOK.wako.x,TOK.wako.y,74,60,-0.7,"#8a7a5c",
      "rgba(245,232,205,.95)",Math.max(1.2,1.8*sc));
    tokRectWorld(TOK.wako.x,TOK.wako.y,62,48,-0.7,"#77684e",
      null);
    for(var wrow=0;wrow<4;wrow++)
      for(var wcol=0;wcol<5;wcol++)
        tokRectWorld(TOK.wako.x-24+wcol*12,
          TOK.wako.y-18+wrow*12,5.5,5.5,-0.7,
          (wrow*5+wcol)%7?"rgba(38,44,52,.75)":
          "rgba(255,226,165,.75)",null);
    tokRectWorld(TOK.wako.x-16,TOK.wako.y+14,34,30,-0.7,
      "#7fb6c9","rgba(230,248,252,.92)",Math.max(1,1.5*sc));
    for(var wg=0;wg<4;wg++)
      tokRectWorld(TOK.wako.x-26+wg*8,TOK.wako.y+14,3,28,-0.7,
        "rgba(240,252,255,.85)",null);
    for(var wb=0;wb<3;wb++)
      tokLineWorld([[TOK.wako.x-30,TOK.wako.y-18+wb*13],
        [TOK.wako.x+30,TOK.wako.y-42+wb*13]],
        "rgba(245,232,205,.65)",Math.max(1,1.6*sc),
        [5*sc,6*sc]);
    var ws2=toScreen(TOK.wako.x+18,TOK.wako.y-14);
    /* round-03 P1: clock grown in the district band only */
    var clockR=Math.max(4,(sc<0.9?20:13)*u);
    ctx.fillStyle="#f7f1de";ctx.beginPath();
    ctx.arc(ws2[0],ws2[1],clockR,0,7);ctx.fill();
    ctx.strokeStyle="#4a3f2c";
    ctx.lineWidth=Math.max(1.6,2.6*u);ctx.stroke();
    for(var ctk=0;ctk<12;ctk++){
      var cta=ctk/12*Math.PI*2;
      ctx.lineWidth=Math.max(1,1.4*u);ctx.beginPath();
      ctx.moveTo(ws2[0]+Math.cos(cta)*clockR*0.78,
        ws2[1]+Math.sin(cta)*clockR*0.78);
      ctx.lineTo(ws2[0]+Math.cos(cta)*clockR*0.92,
        ws2[1]+Math.sin(cta)*clockR*0.92);ctx.stroke();
    }
    ctx.lineCap="round";ctx.lineWidth=Math.max(1.6,2.4*u);
    ctx.beginPath();
    ctx.moveTo(ws2[0],ws2[1]);
    ctx.lineTo(ws2[0],ws2[1]-clockR*0.68);
    ctx.moveTo(ws2[0],ws2[1]);
    ctx.lineTo(ws2[0]+clockR*0.52,ws2[1]+clockR*0.24);ctx.stroke();
    ctx.fillStyle="#4a3f2c";ctx.beginPath();
    ctx.arc(ws2[0],ws2[1],Math.max(1.6,2.2*u),0,7);ctx.fill();
    ["#ff4081","#00e5ff","#ffea00"].forEach(function(col,fi){
      tokRectWorld(TOK.wako.x-34+fi*7,TOK.wako.y-24,5,26,-0.7,
        col,null);});
    tokRectWorld(TOK.deptStore.x,TOK.deptStore.y,108,80,-0.7,
      "#7d6c50","rgba(245,232,205,.92)",Math.max(1.2,1.8*sc));
    tokRectWorld(TOK.deptStore.x,TOK.deptStore.y,94,66,-0.7,
      "#8a795a",null);
    /* flagship glass frontage band + window grid */
    tokRectWorld(TOK.deptStore.x-6,TOK.deptStore.y+28,88,9,
      -0.7,"rgba(70,110,130,.92)",
      "rgba(230,248,252,.9)",Math.max(1,1.4*sc));
    for(var drow=0;drow<3;drow++)
      for(var dcol=0;dcol<6;dcol++)
        tokRectWorld(TOK.deptStore.x-36+dcol*14,
          TOK.deptStore.y-24+drow*13,6,6,-0.7,
          (drow*6+dcol)%8?"rgba(38,44,52,.72)":
          "rgba(255,226,165,.72)",null);
    for(var ar=0;ar<6;ar++){
      var as2=toScreen(TOK.deptStore.x-38+ar*15,
        TOK.deptStore.y+22);
      ctx.fillStyle="#f2e4c4";ctx.beginPath();
      ctx.arc(as2[0],as2[1],Math.max(2.2,5*u),0,7);ctx.fill();
      ctx.strokeStyle="rgba(90,74,50,.85)";
      ctx.lineWidth=Math.max(1,1.3*u);ctx.stroke();
    }
    /* roof garden: paths + tree dots, never tennis court */
    tokRectWorld(TOK.deptStore.x+30,TOK.deptStore.y-26,34,18,
      -0.7,"rgba(54,110,62,.85)",null);
    tokLineWorld([[TOK.deptStore.x+14,TOK.deptStore.y-26],
      [TOK.deptStore.x+46,TOK.deptStore.y-26]],
      "rgba(240,228,200,.85)",Math.max(1,1.6*sc));
    tokLineWorld([[TOK.deptStore.x+30,TOK.deptStore.y-34],
      [TOK.deptStore.x+30,TOK.deptStore.y-18]],
      "rgba(240,228,200,.85)",Math.max(1,1.6*sc));
    tokRectWorld(TOK.deptStore.x-30,TOK.deptStore.y-16,20,14,
      -0.7,"#5c646e",null);
    ["#69f0ae","#ff9100","#e040fb"].forEach(function(col,fi){
      tokRectWorld(TOK.deptStore.x+44,
        TOK.deptStore.y-24+fi*16,6,12,-0.7,col,null);});
    /* string lights along the street edge, not a diagonal */
    tokLineWorld([[TOK.deptStore.x-48,TOK.deptStore.y+36],
      [TOK.deptStore.x+40,TOK.deptStore.y+36]],
      "rgba(255,226,165,.85)",Math.max(1.2,2*sc),[4*sc,7*sc]);
  }
  if(tokVisible(TOK.kabukiza.x,TOK.kabukiza.y,700)){
    tokRectWorld(TOK.kabukiza.x,TOK.kabukiza.y,112,74,-0.55,
      "#3e4a52","rgba(230,238,244,.88)",Math.max(1.2,1.8*sc));
    tokRectWorld(TOK.kabukiza.x,TOK.kabukiza.y,80,48,-0.55,
      "#54626c",null);
    tokRectWorld(TOK.kabukiza.x+54,TOK.kabukiza.y+40,32,32,
      -0.55,"#8a7a5c","rgba(245,232,205,.88)",
      Math.max(1,1.4*sc));
    /* round-03: tile ribs so the roof is not a plain grey slab */
    for(var kr=-36;kr<=36;kr+=12)
      tokLineWorld([[TOK.kabukiza.x+kr,TOK.kabukiza.y-26],
        [TOK.kabukiza.x+kr+14,TOK.kabukiza.y+26]],
        "rgba(200,216,226,.45)",Math.max(1,1.5*sc));
  }
  if(tokVisible(TOK.forum.x,TOK.forum.y,700)){
    var fs=toScreen(TOK.forum.x,TOK.forum.y);
    ctx.save();ctx.translate(fs[0],fs[1]);
    ctx.rotate(camPhi-0.5);
    ctx.fillStyle="#5c7484";ctx.beginPath();
    ctx.ellipse(0,0,58*u,21*u,0,0,7);ctx.fill();
    ctx.strokeStyle="rgba(220,240,250,.92)";
    ctx.lineWidth=Math.max(1.4,2*u);ctx.stroke();
    ctx.strokeStyle="rgba(220,240,250,.55)";
    ctx.lineWidth=Math.max(1,1.4*u);
    for(var rib=-3;rib<=3;rib++){
      ctx.beginPath();ctx.moveTo(rib*15*u,-19*u);
      ctx.quadraticCurveTo(rib*18*u,0,rib*15*u,19*u);ctx.stroke();
    }
    ctx.restore();
  }
  if(tokVisible(TOK.station.x,TOK.station.y,750)){
    tokRectWorld(TOK.station.x,TOK.station.y,194,56,-0.3,
      "#8a4a3c","rgba(245,230,210,.88)",Math.max(1.2,1.8*sc));
    [-72,72].forEach(function(off){
      var ds=toScreen(TOK.station.x+off,TOK.station.y-off*0.3);
      ctx.fillStyle="#5c6a72";ctx.beginPath();
      ctx.arc(ds[0],ds[1],Math.max(3,13*u),0,7);ctx.fill();
      ctx.strokeStyle="rgba(238,243,248,.92)";
      ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
      ctx.fillStyle="#d8dee2";ctx.beginPath();
      ctx.arc(ds[0],ds[1],Math.max(2,5*u),0,7);ctx.fill();
    });
  }
  if(tokVisible(TOK.ginzaSix.x,TOK.ginzaSix.y,700)){
    tokRectWorld(TOK.ginzaSix.x,TOK.ginzaSix.y,106,78,-0.7,
      "#6e747c","rgba(230,238,244,.85)",Math.max(1.2,1.8*sc));
    tokRectWorld(TOK.ginzaSix.x,TOK.ginzaSix.y,78,52,-0.7,
      "rgba(66,104,66,.92)",null);
    /* round-03: roof-garden paths + tree dots, no green slab */
    tokLineWorld([[TOK.ginzaSix.x-34,TOK.ginzaSix.y],
      [TOK.ginzaSix.x+34,TOK.ginzaSix.y]],
      "rgba(240,228,200,.8)",Math.max(1,1.8*sc));
    tokLineWorld([[TOK.ginzaSix.x,TOK.ginzaSix.y-22],
      [TOK.ginzaSix.x,TOK.ginzaSix.y+22]],
      "rgba(240,228,200,.8)",Math.max(1,1.8*sc));
    [[-24,-13],[24,-13],[-24,13],[24,13],[0,-13],[0,13]]
    .forEach(function(o){
      var ts6=toScreen(TOK.ginzaSix.x+o[0],TOK.ginzaSix.y+o[1]);
      ctx.fillStyle="#2e6b3e";ctx.beginPath();
      ctx.arc(ts6[0],ts6[1],Math.max(2,4.5*u),0,7);ctx.fill();
      ctx.fillStyle="rgba(150,210,150,.4)";ctx.beginPath();
      ctx.arc(ts6[0]-1.4*u,ts6[1]-1.6*u,Math.max(1,2.2*u),0,7);
      ctx.fill();
    });
  }
  /* vertical signage fins from culture/food POIs (Ginza) */
  if(sc>0.55&&currentMap&&currentMap.details&&
     currentMap.details.pois){
    var mcols=["#ff9100","#00e5ff","#e040fb","#ff4081",
      "#69f0ae"];
    currentMap.details.pois.forEach(function(poi,pi){
      if(pi%2)return;
      if(!tokVisible(poi[0],poi[1],300))return;
      var s=toScreen(poi[0],poi[1]);
      ctx.save();ctx.translate(s[0],s[1]);
      ctx.rotate(camPhi-0.7);
      var mw=Math.min(26,10*sc),mh=Math.min(9,3.8*sc);
      ctx.fillStyle="#1c1a24";
      roundRect(-mw/2,-mh/2,mw,mh,2);ctx.fill();
      ctx.strokeStyle=mcols[pi%mcols.length];ctx.lineWidth=1.4;
      roundRect(-mw/2,-mh/2,mw,mh,2);ctx.stroke();
      ctx.fillStyle="#fff3d6";
      for(var b=0;b<4;b++){
        ctx.beginPath();
        ctx.arc(-mw/2+4+b*(mw-8)/3,0,1.1,0,7);ctx.fill();
      }
      ctx.restore();
    });
  }
  /* round-03 P1 label policy: every city hero labelled in the
     district band (shared helper, never gameplay) */
  drawLandmarkLabel(TOK.wako.x+41,TOK.wako.y+29,"GINZA",sc,66);
  drawLandmarkLabel(TOK.skytree.x,TOK.skytree.y,"SKYTREE",sc,62);
  drawLandmarkLabel(TOK.tokyoTower.x,TOK.tokyoTower.y,
    "TOKYO TOWER",sc,62);
}

/* ---- transit: elevated trains (green / sky-blue bands,
   generic), Toei-form green/cream bus, ambient indigo taxi,
   kei car, delivery van. Render-only, left-hand lane offset.
   Rotation camPhi-ang. ---- */
function tokRoutePoints(street){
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
function tokPointAlong(rawPts,dist){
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
function tokFadeNear(x,y){
  if(!G||!G.player)return 0.96;
  var pd=Math.hypot(x-G.player.x,y-G.player.y);
  return pd<46?0.22+0.74*Math.max(0,(pd-24)/22):0.96;
}
function tokLanePos(pos,ang,off){
  /* left-hand traffic: offset to the left of travel */
  return {x:pos.x-Math.sin(ang)*off,y:pos.y+Math.cos(ang)*off};
}
function drawTokyoTrain(x,y,ang,sc,band){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=0.97;
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.45)";
  ctx.beginPath();ctx.ellipse(5,7,62,9,0,0,7);ctx.fill();
  for(var car=0;car<4;car++){
    var cx=-48+car*32;
    ctx.fillStyle="#c9ced6";
    roundRect(cx-15,-6,30,12,2.4);ctx.fill();
    ctx.strokeStyle="rgba(40,48,58,.85)";ctx.lineWidth=0.8;
    roundRect(cx-15,-6,30,12,2.4);ctx.stroke();
    ctx.fillStyle=band;
    ctx.fillRect(cx-15,-6,30,2.6);
    ctx.fillRect(cx-15,3.4,30,2.6);
    ctx.fillStyle="rgba(24,38,52,.94)";
    for(var wi=0;wi<5;wi++)
      ctx.fillRect(cx-12+wi*5.4,-2.6,4,5.2);
    ctx.fillStyle="#9aa2ac";
    ctx.fillRect(cx-9,-1.6,18,3.2);
  }
  ctx.fillStyle="#fff6d8";
  ctx.beginPath();ctx.arc(64,-3.4,1.5,0,7);
  ctx.arc(64,3.4,1.5,0,7);ctx.fill();
  ctx.restore();
}
function drawTokyoBus(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=tokFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.42)";
  ctx.beginPath();ctx.ellipse(3,5,22,6.6,0,0,7);ctx.fill();
  /* Toei-form green/cream city bus, generic, no mascot/logo */
  ctx.fillStyle="#f2ead8";
  roundRect(-20,-5.8,40,11.6,2.6);ctx.fill();
  ctx.strokeStyle="rgba(30,60,40,.85)";ctx.lineWidth=0.8;
  roundRect(-20,-5.8,40,11.6,2.6);ctx.stroke();
  ctx.fillStyle="#2e7d4f";
  ctx.fillRect(-20,-5.8,40,3.4);
  ctx.fillRect(-20,2.4,40,3.4);
  ctx.fillStyle="rgba(24,38,52,.94)";
  ctx.fillRect(-18,-2.2,30,1.8);
  ctx.fillRect(-18,0.6,30,1.8);
  ctx.fillStyle="#e8e2d2";
  roundRect(-14,-2.8,24,5.6,1.6);ctx.fill();
  ctx.fillStyle="#111827";
  ctx.fillRect(16.2,-4,3.4,8);
  ctx.fillStyle="#facc15";
  ctx.fillRect(17,-2.8,2,5.6);
  ctx.fillStyle="#fff7cc";
  ctx.beginPath();ctx.arc(19.6,-3.6,1,0,7);
  ctx.arc(19.6,3.6,1,0,7);ctx.fill();
  ctx.fillStyle="#16a34a"; /* green commercial plate */
  ctx.fillRect(-20.6,-2,1.4,4);
  ctx.restore();
}
function drawTokyoAmbientTaxi(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=tokFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.4)";
  ctx.beginPath();ctx.ellipse(2.4,3.8,11.5,4.8,0,0,7);ctx.fill();
  ctx.fillStyle="#2b3f8f"; /* solid indigo koiai */
  roundRect(-10.5,-4.6,21,9.2,3);ctx.fill();
  ctx.strokeStyle="rgba(220,232,248,.7)";ctx.lineWidth=0.7;
  roundRect(-10.5,-4.6,21,9.2,3);ctx.stroke();
  ctx.fillStyle="#16222e";
  roundRect(-6,-3.8,11,7.6,2.4);ctx.fill();
  ctx.fillStyle="#2b3f8f";
  roundRect(-4.4,-3,8,6,1.8);ctx.fill();
  /* generic roof lantern, no company mark */
  ctx.fillStyle="#fef3c7";
  roundRect(-1.6,-2.6,5.4,5.2,1.4);ctx.fill();
  ctx.strokeStyle="rgba(90,64,0,.7)";ctx.lineWidth=0.7;
  roundRect(-1.6,-2.6,5.4,5.2,1.4);ctx.stroke();
  ctx.fillStyle="#dc2626"; /* red vacant sign */
  ctx.fillRect(6.4,-1.6,2.2,3.2);
  ctx.fillStyle="#fff6d8";
  ctx.beginPath();ctx.arc(9.8,-3,1.15,0,7);
  ctx.arc(9.8,3,1.15,0,7);ctx.fill();
  ctx.fillStyle="#16a34a";
  ctx.fillRect(-11,-1.9,1.3,3.8);
  ctx.restore();
}
function drawTokyoKei(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=tokFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.4)";
  ctx.beginPath();ctx.ellipse(2,3.6,9,4.6,0,0,7);ctx.fill();
  /* kei tall box, yellow private plate */
  ctx.fillStyle="#e8eaed";
  roundRect(-8.5,-4.4,17,8.8,2.2);ctx.fill();
  ctx.strokeStyle="rgba(70,80,92,.8)";ctx.lineWidth=0.7;
  roundRect(-8.5,-4.4,17,8.8,2.2);ctx.stroke();
  ctx.fillStyle="#263445";
  roundRect(-6.4,-3.7,11.5,7.4,1.8);ctx.fill();
  ctx.fillStyle="#f4f6f8";
  roundRect(-5,-2.9,8.4,5.8,1.4);ctx.fill();
  ctx.fillStyle="#facc15";
  ctx.fillRect(-9,-1.8,1.3,3.6);
  ctx.fillRect(7.8,-1.8,1.3,3.6);
  ctx.restore();
}
function drawTokyoTransit(sc,nowMs){
  if(!isTokyoTheme()||sc<0.45)return;
  var t=(nowMs||performance.now())/1000;
  /* elevated trains both directions on the west loop arc */
  var west=tokCurve(TOK.railWest,14);
  var tr1=tokPointAlong(west,300+t*26);
  if(tokVisible(tr1.x,tr1.y,420))
    drawTokyoTrain(tr1.x,tr1.y,tr1.ang,sc,"#2e9e4f");
  var tr2=tokPointAlong(west,1500-t*26);
  if(tokVisible(tr2.x,tr2.y,420))
    drawTokyoTrain(tr2.x,tr2.y,tr2.ang+Math.PI,sc,"#3a9ad9");
  var east=tokCurve(TOK.railEast,14);
  var tr3=tokPointAlong(east,200+t*24);
  if(tokVisible(tr3.x,tr3.y,420))
    drawTokyoTrain(tr3.x,tr3.y,tr3.ang,sc,"#2e9e4f");
  if(typeof EDGES==="undefined"||sc<0.35)return; /* to9-intro: continuous shoreDetail entry */
  var harumi=tokRoutePoints("晴海通り");
  if(harumi.length>1){
    var p1=tokPointAlong(harumi,120+t*9);
    var q1=tokLanePos(p1,p1.ang,5.2);
    if(tokVisible(q1.x,q1.y,300))
      drawTokyoBus(q1.x,q1.y,p1.ang,sc);
    var p1b=tokPointAlong(harumi,520-t*9);
    var a1b=p1b.ang+Math.PI;
    var q1b=tokLanePos(p1b,a1b,5.2);
    if(tokVisible(q1b.x,q1b.y,300))
      drawTokyoBus(q1b.x,q1b.y,a1b,sc);
  }
  var showa=tokRoutePoints("昭和通り");
  if(showa.length>1){
    var p2=tokPointAlong(showa,160+t*11);
    var q2=tokLanePos(p2,p2.ang,4.8);
    if(tokVisible(q2.x,q2.y,280))
      drawTokyoAmbientTaxi(q2.x,q2.y,p2.ang,sc);
    var p2b=tokPointAlong(showa,640-t*10);
    var a2b=p2b.ang+Math.PI;
    var q2b=tokLanePos(p2b,a2b,4.8);
    if(tokVisible(q2b.x,q2b.y,280))
      drawTokyoKei(q2b.x,q2b.y,a2b,sc);
  }
  var naka=tokRoutePoints("丸の内仲通り");
  if(naka.length>1){
    var p3=tokPointAlong(naka,90+t*8);
    var q3=tokLanePos(p3,p3.ang,4.6);
    if(tokVisible(q3.x,q3.y,280))
      drawTokyoKei(q3.x,q3.y,p3.ang,sc);
  }
}

/* ---- Japanese markings: yellow centre line (no crossing),
   white broken centre elsewhere, zebra crossings, diamond
   crossing-ahead, yellow kerb lines, blue bicycle pictograms,
   left-lane stop lines + 止まれ paint. Replaces Seattle paint. */
function drawTokyoMarkings(sc,viewR){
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
    var yellow=TOK.yellowCentre.indexOf(e.name)>=0;
    if(!ONEWAY[e.i]){
      if(yellow){
        groundLine(a.x+ux*18,a.y+uy*18,b.x-ux*18,b.y-uy*18,
          "rgba(250,204,21,.62)",Math.max(1.2,0.8*sc));
      }else{
        ctx.strokeStyle="rgba(240,244,250,.42)";
        ctx.lineWidth=Math.max(1,0.55*sc);ctx.lineCap="butt";
        ctx.setLineDash([5*sc,6*sc]);ctx.beginPath();
        var s1=toScreen(a.x+ux*18,a.y+uy*18);
        var s2=toScreen(b.x-ux*18,b.y-uy*18);
        ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
        ctx.stroke();ctx.setLineDash([]);
      }
    }
    /* yellow kerb lines: solid no-stopping on majors,
       broken no-parking on minors */
    [-1,1].forEach(function(sd){
      var off=sd*(dims.casing/2-0.9);
      if(e.roadClass==="major"){
        groundLine(a.x+ux*15+px*off,a.y+uy*15+py*off,
          b.x-ux*15+px*off,b.y-uy*15+py*off,
          "rgba(250,204,21,.4)",Math.max(1,0.62*sc));
      }else if(e.i%2===0){
        ctx.strokeStyle="rgba(250,204,21,.3)";
        ctx.lineWidth=Math.max(1,0.55*sc);ctx.lineCap="butt";
        ctx.setLineDash([4*sc,4*sc]);ctx.beginPath();
        var k1=toScreen(a.x+ux*15+px*off,a.y+uy*15+py*off);
        var k2=toScreen(b.x-ux*15+px*off,b.y-uy*15+py*off);
        ctx.moveTo(k1[0],k1[1]);ctx.lineTo(k2[0],k2[1]);
        ctx.stroke();ctx.setLineDash([]);
      }
    });
    /* blue bicycle pictogram lane on named streets */
    if(TOK.bikeStreets.indexOf(e.name)>=0&&e.len>80){
      [1,-1].forEach(function(sd){
        var off2=sd*(dims.edge-1.8);
        groundLine(a.x+ux*18+px*off2,a.y+uy*18+py*off2,
          b.x-ux*18+px*off2,b.y-uy*18+py*off2,
          "rgba(58,130,220,.42)",Math.max(1.6,2.4*sc));
      });
    }
    /* direction arrows in the left lane on one-way streets */
    if(ONEWAY[e.i]){
      var dir=ONEWAY[e.i],avx=ux*dir,avy=uy*dir;
      var rx=-avy,ry=avx;
      var lane=dims.laneOff*0.9;
      for(var d=38;d<e.len-26;d+=60){
        groundArrow(a.x+ux*d+rx*lane,a.y+uy*d+ry*lane,
          Math.atan2(avy,avx),8.5,null);
      }
    }
    /* white diamond crossing-ahead, rationed on majors */
    if(e.roadClass==="major"&&e.i%6===2&&e.len>100){
      var mx=a.x+ux*e.len*0.5,my=a.y+uy*e.len*0.5;
      var ms=toScreen(mx,my);
      ctx.save();ctx.translate(ms[0],ms[1]);
      ctx.rotate(camPhi-Math.atan2(uy,ux));
      ctx.strokeStyle="rgba(244,248,252,.75)";
      ctx.lineWidth=Math.max(1.4,1*sc);ctx.beginPath();
      ctx.moveTo(6*sc,0);ctx.lineTo(0,-3.4*sc);
      ctx.lineTo(-6*sc,0);ctx.lineTo(0,3.4*sc);
      ctx.closePath();ctx.stroke();
      ctx.restore();
    }
  });
  /* junctions: zebra + left-lane stop line + 止まれ paint */
  f.junctions.forEach(function(j){
    if(j.deg<3||!visible(j.x,j.y,70))return;
    var hasMajor=j.arms.some(function(a){return a.cls==="major";});
    j.arms.forEach(function(arm){
      if(arm.len<52)return;
      var dims=roadDims(arm.cls);
      var crossAt=dims.casing/2+3.8;
      var px=-arm.uy,py=arm.ux;
      if(j.signalised||arm.cls==="major"){
        /* zebra: longitudinal stripes across the arm */
        ctx.strokeStyle="rgba(245,248,252,.66)";
        ctx.lineWidth=1.1*sc;ctx.lineCap="butt";
        for(var st=-3;st<=3;st++){
          var cx=j.x+arm.ux*crossAt+px*st*dims.edge*0.27;
          var cy=j.y+arm.uy*crossAt+py*st*dims.edge*0.27;
          var q1=toScreen(cx-arm.ux*3.1,cy-arm.uy*3.1);
          var q2=toScreen(cx+arm.ux*3.1,cy+arm.uy*3.1);
          ctx.beginPath();ctx.moveTo(q1[0],q1[1]);
          ctx.lineTo(q2[0],q2[1]);ctx.stroke();
        }
        /* stop line across the LEFT approach lane only */
        var lx=j.x+arm.ux*(crossAt+6.2),ly=j.y+arm.uy*(crossAt+6.2);
        groundLine(lx,ly,lx+px*dims.edge*0.92,
          ly+py*dims.edge*0.92,
          "rgba(240,244,250,.62)",Math.max(1.2,0.85*sc));
      }else if(arm.cls==="minor"&&hasMajor){
        var gx=j.x+arm.ux*(crossAt+3.6),gy=j.y+arm.uy*(crossAt+3.6);
        groundLine(gx,gy,gx+px*dims.edge*0.92,
          gy+py*dims.edge*0.92,
          "rgba(240,244,250,.6)",Math.max(1.2,0.8*sc));
        if(sc>1.3){
          var tx=j.x+arm.ux*(crossAt+10)+px*dims.laneOff;
          var ty=j.y+arm.uy*(crossAt+10)+py*dims.laneOff;
          var ts=toScreen(tx,ty);
          ctx.save();ctx.translate(ts[0],ts[1]);
          ctx.rotate(camPhi-Math.atan2(-arm.uy,-arm.ux));
          ctx.fillStyle="rgba(244,248,252,.72)";
          ctx.font="900 "+Math.min(11,Math.max(8,3.8*sc))+
            "px system-ui";
          ctx.textAlign="center";ctx.textBaseline="middle";
          ctx.fillText("止まれ",0,0);
          ctx.restore();
        }
      }
    });
  });
}

/* ---- Japanese signs: inverted red stop triangle 止まれ,
   blue one-way, red/white no-entry, speed roundel (blue
   number, km/h), no-parking disc, bus stop flag, taxi stand,
   subway entrance disc, koban, vending machine, guide sign.
   Blades/signals from shared furniture, culled readable. ---- */
function tokSignAt(x,y,paint,u){
  var s=toScreen(x,y);
  if(s[0]<-130||s[0]>W+130||s[1]<-130||s[1]>H+130)return;
  ctx.save();ctx.translate(s[0],s[1]);paint(u);ctx.restore();
}
function paintTokStop(u){
  signPost(u,19*u);
  ctx.fillStyle="#c62f2f";ctx.beginPath();
  ctx.moveTo(-13*u,-10*u);ctx.lineTo(13*u,-10*u);
  ctx.lineTo(0,12*u);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.6*u;
  ctx.lineJoin="round";ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(7.4*u)+"px system-ui";
  ctx.fillText("止まれ",0,-4.6*u);
  ctx.font="900 "+(5.2*u)+"px system-ui";
  ctx.fillText("STOP",0,2.2*u);
}
function paintTokOneWay(u){
  var w=28*u,h=15*u;signPost(u,17*u);
  ctx.fillStyle="#14509e";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.3*u;
  roundRect(-w/2+1*u,-h/2+1*u,w-2*u,h-2*u,1.6*u);ctx.stroke();
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.moveTo(-11*u,-3*u);ctx.lineTo(3*u,-3*u);
  ctx.lineTo(3*u,-6*u);ctx.lineTo(12*u,0);
  ctx.lineTo(3*u,6*u);ctx.lineTo(3*u,3*u);
  ctx.lineTo(-11*u,3*u);ctx.closePath();ctx.fill();
}
function paintTokNoEntry(u){
  signPost(u,18*u);
  ctx.fillStyle="#c62f2f";ctx.beginPath();
  ctx.arc(0,0,12*u,0,7);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.6*u;ctx.stroke();
  ctx.fillStyle="#f6f7f8";
  ctx.fillRect(-8.4*u,-2.7*u,16.8*u,5.4*u);
}
function paintTokSpeed(u){
  signPost(u,20*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.arc(0,0,13*u,0,7);ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=4.2*u;ctx.beginPath();
  ctx.arc(0,0,10.6*u,0,7);ctx.stroke();
  ctx.fillStyle="#14509e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(12*u)+"px system-ui";
  ctx.fillText("40",0,0.6*u);
}
function paintTokNoParking(u){
  signPost(u,19*u);
  ctx.fillStyle="#14509e";ctx.beginPath();
  ctx.arc(0,0,12*u,0,7);ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3.4*u;ctx.beginPath();
  ctx.arc(0,0,10.2*u,0,7);ctx.stroke();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3*u;
  ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(-7.4*u,7.4*u);ctx.lineTo(7.4*u,-7.4*u);ctx.stroke();
}
function paintTokBusStop(u){
  signPost(u,21*u);
  ctx.fillStyle="#f4f1e8";
  roundRect(-11*u,-16*u,22*u,30*u,2.4*u);ctx.fill();
  ctx.strokeStyle="#22262c";ctx.lineWidth=1.2*u;
  roundRect(-11*u,-16*u,22*u,30*u,2.4*u);ctx.stroke();
  ctx.fillStyle="#2e7d4f";
  ctx.fillRect(-11*u,-16*u,22*u,9*u);
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(7*u)+"px system-ui";
  ctx.fillText("バス",0,-11.4*u);
  ctx.fillStyle="#14181e";
  ctx.font="900 "+(7.6*u)+"px system-ui";
  ctx.fillText("停留所",0,0.6*u);
  ctx.fillStyle="rgba(20,24,30,.7)";
  ctx.font="700 "+(4.6*u)+"px system-ui";
  ctx.fillText("BUS STOP",0,8.6*u);
}
function paintTokTaxiStand(u){
  signPost(u,20*u);
  ctx.fillStyle="#232a6b";
  roundRect(-12*u,-14*u,24*u,26*u,2.4*u);ctx.fill();
  ctx.strokeStyle="#fef3c7";ctx.lineWidth=1.4*u;
  roundRect(-12*u,-14*u,24*u,26*u,2.4*u);ctx.stroke();
  ctx.fillStyle="#fef3c7";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(9*u)+"px system-ui";
  ctx.fillText("タクシー",0,-5.4*u);
  ctx.fillStyle="#f4f1e8";
  ctx.font="800 "+(6*u)+"px system-ui";
  ctx.fillText("のりば",0,3.8*u);
}
function paintTokSubway(u){
  signPost(u,20*u);
  ctx.fillStyle="#1c2026";
  roundRect(-17*u,-15*u,34*u,18*u,2.4*u);ctx.fill();
  ctx.fillStyle="#f59e0b"; /* generic line-colour disc */
  ctx.beginPath();ctx.arc(-10*u,-6*u,5.4*u,0,7);ctx.fill();
  ctx.fillStyle="#fff";ctx.textAlign="left";
  ctx.textBaseline="middle";
  ctx.font="900 "+(7.4*u)+"px system-ui";
  ctx.fillText("地下鉄",-2.4*u,-6.4*u);
  ctx.fillStyle="rgba(220,232,244,.85)";
  ctx.font="800 "+(4.6*u)+"px system-ui";
  ctx.fillText("SUBWAY",-14*u,1.8*u);
}
function paintTokKoban(u){
  signPost(u,20*u);
  ctx.fillStyle="#f4f6f8";
  roundRect(-13*u,-15*u,26*u,28*u,2.4*u);ctx.fill();
  ctx.strokeStyle="#22262c";ctx.lineWidth=1.2*u;
  roundRect(-13*u,-15*u,26*u,28*u,2.4*u);ctx.stroke();
  ctx.fillStyle="#c62f2f";ctx.beginPath();
  ctx.arc(0,-9*u,4.6*u,0,7);ctx.fill();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(8.6*u)+"px system-ui";
  ctx.fillText("交番",0,0.4*u);
  ctx.font="800 "+(5*u)+"px system-ui";
  ctx.fillText("KOBAN",0,8.2*u);
}
function paintTokVending(u){
  ctx.fillStyle="rgba(255,190,90,.3)";ctx.beginPath();
  ctx.ellipse(0,10*u,15*u,5*u,0.4,0,7);ctx.fill();
  ctx.fillStyle="#b91c1c";
  roundRect(-8*u,-14*u,16*u,26*u,2*u);ctx.fill();
  ctx.strokeStyle="rgba(60,8,8,.85)";ctx.lineWidth=1*u;
  roundRect(-8*u,-14*u,16*u,26*u,2*u);ctx.stroke();
  ctx.fillStyle="#f8fafc";
  roundRect(-6*u,-12*u,12*u,15*u,1.4*u);ctx.fill();
  ["#00e5ff","#ff9100","#69f0ae","#ff4081"].forEach(
  function(col,i){
    ctx.fillStyle=col;
    ctx.fillRect((-5+i*2.8)*u,-10*u,2.1*u,11*u);
  });
  ctx.fillStyle="#111827";
  ctx.fillRect(-5*u,5*u,10*u,4.6*u);
}
function paintTokGuide(u,text){
  var w=Math.max(66*u,(text.length*7+34)*u),h=20*u;
  signPost(u,22*u);
  ctx.fillStyle="rgba(0,0,0,.42)";
  roundRect(-w/2+1.6*u,-h/2+2*u,w,h,2.4*u);ctx.fill();
  ctx.fillStyle="#14509e"; /* blue/white urban guide */
  roundRect(-w/2,-h/2,w,h,2.4*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.3*u;
  roundRect(-w/2+1.1*u,-h/2+1.1*u,w-2.2*u,h-2.2*u,1.8*u);
  ctx.stroke();
  ctx.fillStyle="#f4faf6";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+(9*u)+"px system-ui";
  ctx.fillText(text+" \u2192",0,0.5*u);
}
/* ---- kerbside street detail (Seattle-parity furniture layer):
   zelkova rows, lit vending boxes, bicycle parking, bollards, planters, lamps.
   Deterministic hash placement along graph edges, culled to the
   view, capped per frame; no shadowBlur, no gradients. Drawn in
   the signs pass (over buildings, under cone/cars) so it reads
   at gameplay and district zoom alike. ---- */
function tokCanopy(s,u,h){
  var pal=["#245c32", "#306e3a", "#e896aa"];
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
function drawTokyoStreetDetail(sc,viewR){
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
      if(tokOnGreen(x,y))continue;
      var s=toScreen(x,y);
      if(s[0]<-46||s[0]>W+46||s[1]<-46||s[1]>H+46)continue;
      budget--;
      if(h<0.46){ /* street tree */
      tokZelkova(x,y,sc*0.72,e.i*7+Math.floor(d));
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
        ctx.fillStyle="#fff0c8";ctx.beginPath();
        ctx.arc(arm[0],arm[1]-8.6*u,1.7*u,0,7);ctx.fill();
      }else if(h<0.74){ /* planter with shrubs */
        ctx.fillStyle="#4c4238";
        ctx.fillRect(s[0]-5.4*u,s[1]-2.2*u,10.8*u,4.4*u);
        for(var pi2=0;pi2<4;pi2++){
          ctx.fillStyle=pi2%2?"#306e3a":"#245c32";
          ctx.beginPath();
          ctx.arc(s[0]-4*u+pi2*2.7*u,s[1]-2.6*u,2.1*u,0,7);
          ctx.fill();}
      }else{
      if(h<0.5){ /* lit vending box (generic colours, no brand) */
        ctx.fillStyle="rgba(255,240,200,.28)";ctx.beginPath();
        ctx.arc(s[0],s[1],7*u,0,7);ctx.fill();
        ctx.fillStyle=h<0.25?"#c23a3a":"#2a6ab0";
        ctx.fillRect(s[0]-2.6*u,s[1]-3.6*u,5.2*u,7.2*u);
        ctx.fillStyle="rgba(255,246,220,.95)";
        ctx.fillRect(s[0]-1.8*u,s[1]-2.8*u,3.6*u,3.4*u);
      }else if(h<0.78){ /* bicycle parking row */
        ctx.strokeStyle="rgba(210,220,230,.85)";
        ctx.lineWidth=Math.max(1,0.6*u);
        for(var bi2=-2;bi2<=2;bi2++){ctx.beginPath();
          ctx.moveTo(s[0]+bi2*2.6*u,s[1]-3*u);
          ctx.lineTo(s[0]+bi2*2.6*u,s[1]+3*u);ctx.stroke();}
      }else{ /* bollards */
        ctx.fillStyle="rgba(225,232,240,.95)";
        for(var bo2=-1;bo2<=1;bo2++){ctx.beginPath();
          ctx.arc(s[0]+bo2*4*u,s[1],1.2*u,0,7);ctx.fill();}
      }
      }
    }
  });
}
/* Tokyo Station roof detail + Shibuya scramble stripes:
   the red-brick slab gains ridges, window band, platform
   lines and dome ribs at district/gameplay zoom. */
function drawTokyoLandmarkDetail(sc,viewR){
  var st=TOK.station;
  if(tokVisible(st.x,st.y,760)){
    var ang=-0.3,ca=Math.cos(ang),sa=Math.sin(ang);
    function off(east,north){
      return [st.x+east*ca-north*sa,st.y+east*sa+north*ca];
    }
    [-18,-6,6,18].forEach(function(north){
      tokLineWorld([off(-92,north),off(92,north)],
        "rgba(245,230,210,.4)",Math.max(1,1.5*sc));
    });
    for(var wi=-7;wi<=7;wi++){
      var wp=off(wi*12,-24);
      tokRectWorld(wp[0],wp[1],6,4,ang,
        wi%3?"rgba(255,226,165,.85)":"rgba(38,44,52,.9)",null);
    }
    [-72,72].forEach(function(east){
      var dp=off(east,0),ds=toScreen(dp[0],dp[1]);
      ctx.strokeStyle="rgba(238,243,248,.65)";
      ctx.lineWidth=Math.max(1,1.2*sc);
      for(var rib=0;rib<6;rib++){
        var ra=rib/6*Math.PI*2;
        ctx.beginPath();ctx.moveTo(ds[0],ds[1]);
        ctx.lineTo(ds[0]+Math.cos(ra)*13*sc,
          ds[1]+Math.sin(ra)*13*sc);ctx.stroke();
      }
    });
    for(var pi=0;pi<4;pi++){
      tokLineWorld([off(-96,44+pi*13),off(96,44+pi*13)],
        "rgba(205,218,232,.5)",Math.max(1,1.2*sc));
    }
  }
  var sh=TOK.shibuya;
  if(tokVisible(sh.x,sh.y,620)){
    for(var si=-3;si<=3;si++){
      tokLineWorld([[sh.x-110,sh.y+si*17],[sh.x+110,sh.y+si*17]],
        "rgba(240,244,250,.34)",Math.max(1,2.6*sc));
      tokLineWorld([[sh.x+si*17,sh.y-92],[sh.x+si*17,sh.y+92]],
        "rgba(240,244,250,.26)",Math.max(1,2.6*sc));
    }
  }
}
function drawTokyoSigns(sc,viewR){
  if(!isTokyoTheme()||typeof EDGES==="undefined")return;
  drawTokyoStreetDetail(sc,viewR);
  drawTokyoLandmarkDetail(sc,viewR);
  if(sc<1.25)return;
  var u=Math.max(0.68,Math.min(0.95,sc/2.9));
  var guides=["銀座","東京駅","有楽町","京橋"];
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
      if(tokOnGreen(x,y))return;
      tokSignAt(x,y,paint,u);
    }
    if(e.roadClass==="minor"&&e.i%7===4&&L>90)
      place(0.35,1,paintTokSpeed);
    if(major&&e.i%9===5&&L>110)
      place(0.55,-1,function(uu){
        paintTokGuide(uu,guides[e.i%guides.length]);});
    if(TOK.busStreets.indexOf(e.name)>=0&&e.i%4===2&&L>80)
      place(0.72,-1,paintTokBusStop);
    if((e.name==="晴海通り"||e.name==="外堀通り")&&
       e.i%3===0&&L>70)
      place(0.45,1,paintTokTaxiStand);
    if(ONEWAY[e.i]&&e.i%5===3&&L>90)
      place(0.4,-1,paintTokOneWay);
    if(ONEWAY[e.i]&&e.i%6===5&&L>90)
      place(0.78,1,paintTokNoEntry);
    if(!major&&e.i%8===6&&L>90)
      place(0.62,1,paintTokStop);
    if(major&&e.i%9===8&&L>100)
      place(0.66,1,paintTokNoParking);
  });
  TOK.subwayEntrances.forEach(function(te){
    if(Math.hypot(te.x-cam.x,te.y-cam.y)>viewR+40)return;
    tokSignAt(te.x,te.y,paintTokSubway,u);
  });
  TOK.koban.forEach(function(kb){
    if(Math.hypot(kb.x-cam.x,kb.y-cam.y)>viewR+40)return;
    tokSignAt(kb.x,kb.y,paintTokKoban,u);
  });
  TOK.vending.forEach(function(vm){
    if(Math.hypot(vm.x-cam.x,vm.y-cam.y)>viewR+40)return;
    tokSignAt(vm.x,vm.y,paintTokVending,u);
  });
}

/* ---- validator / evidence info ---- */
function validateTokyoAssets(){
  var errors=[];
  if(!currentMap||currentMap.id!=="tokyo-ginza")
    return {ok:false,errors:["not Tokyo"]};
  if(!currentMap.introZoom)errors.push("introZoom off");
  if(TOK.skytree.h!==634)errors.push("skytree height not 634");
  if(TOK.tokyoTower.h!==333)errors.push("tower height not 333");
  if(TOK.skytree.x<tokSumidaX(TOK.skytree.y))
    errors.push("skytree not east of Sumida");
  if(TOK.tokyoTower.x>-300||TOK.tokyoTower.y>-700)
    errors.push("tokyo tower not south-west backdrop");
  if(TOK.shibuya.x>-600)errors.push("shibuya not west");
  if(!tokInBay(600,-2400,0))errors.push("bay missing SE");
  if(tokInBay(0,0,0))errors.push("graph centre in bay");
  if(!tokInSumida(tokSumidaX(0),0,0))
    errors.push("sumida centreline not in river");
  if(!tokOnGreen(TOK.palace.x,TOK.palace.y))
    errors.push("sign cull misses palace green");
  if(tokOnGreen(0,0))errors.push("sign cull blocks the graph");
  var busPts=tokRoutePoints("晴海通り");
  if(busPts.length<3)errors.push("bus route points "+busPts.length);
  var mb=Math.ceil(3000*0.22)*Math.ceil(5400*0.22)*4/1048576;
  if(mb>64)errors.push("backdrop over budget "+mb);
  /* Caption pill honest screen space + crop/deadband (London
     P1 lesson applied from the start): portrait ratio, every
     hero inside 12..378px at 390 wide, backdrop covers height,
     southern heroes clear the pill (top y740, anchor 422). */
  var fit=Math.min(390/TOK.frame.w,844/TOK.frame.h)*1.015;
  var capTopY=TOK.frame.y-(740-422)/fit;
  [[TOK.tokyoTower,90],[TOK.odaiba,0]].forEach(function(pair){
    if(pair[1]&&pair[0].y-pair[1]<capTopY+120)
      errors.push("landmark under caption pill");
  });
  var fy1=TOK.frame.y+TOK.frame.h/2,fy0=TOK.frame.y-TOK.frame.h/2;
  [[TOK.skytree,170],[TOK.tokyoTower,160],[TOK.shibuya,240],
   [TOK.shinjuku,170],[TOK.asakusa,150],[TOK.palace,280]
  ].forEach(function(pair){
    var sx=195+(pair[0].x-TOK.frame.x)*fit;
    if(sx-pair[1]*fit<12||sx+pair[1]*fit>378)
      errors.push("landmark cropped x="+pair[0].x);
    if(pair[0].y-pair[1]<fy0||pair[0].y+pair[1]>fy1)
      errors.push("landmark cropped y="+pair[0].y);
  });
  if(tokLandmarkScale(0.19)>0.4)
    errors.push("landmark icon scale at hold");
  if(TOK.skytree.x<tokSumidaX(TOK.skytree.y)+70)
    errors.push("skytree not clear east of Sumida bank");
  var visH=844/fit;
  if(Math.abs(TOK.frame.w/TOK.frame.h-390/844)>0.09)
    errors.push("frame ratio deadband");
  if(TOK.frame.y-visH/2<-2800||TOK.frame.y+visH/2>2600)
    errors.push("backdrop does not cover portrait height");
  return {ok:errors.length===0,errors:errors,
    busPoints:busPts.length,backdropMB:Math.round(mb*10)/10,
    frame:TOK.frame,district:tokDistrict(0,0),
    skytreeFromGraphM:Math.round(
      Math.hypot(TOK.skytree.x,TOK.skytree.y))};
}
function tokyoTransitPositions(nowMs){
  var t=(nowMs||performance.now())/1000,out=[];
  var west=tokCurve(TOK.railWest,14);
  var tr=tokPointAlong(west,300+t*26);
  out.push({kind:"trainGreen",x:Math.round(tr.x),
    y:Math.round(tr.y)});
  var tr2=tokPointAlong(west,1500-t*26);
  out.push({kind:"trainBlue",x:Math.round(tr2.x),
    y:Math.round(tr2.y)});
  var harumi=tokRoutePoints("晴海通り");
  if(harumi.length>1){
    var p=tokPointAlong(harumi,120+t*9);
    out.push({kind:"toeiBus",x:Math.round(p.x),
      y:Math.round(p.y)});
  }
  var showa=tokRoutePoints("昭和通り");
  if(showa.length>1){
    var p2=tokPointAlong(showa,160+t*11);
    out.push({kind:"indigoTaxi",x:Math.round(p2.x),
      y:Math.round(p2.y)});
    var p3=tokPointAlong(showa,640-t*10);
    out.push({kind:"keiCar",x:Math.round(p3.x),
      y:Math.round(p3.y)});
  }
  out.push({kind:"subway",x:TOK.subwayEntrances[0].x,
    y:TOK.subwayEntrances[0].y});
  return out;
}
function tokyoInfo(){
  return {backdropReady:!!tokBackdrop,
    transit:tokyoTransitPositions(),
    bake:bakeSnapshot(tokBakeStats),
    validate:validateTokyoAssets()};
}
