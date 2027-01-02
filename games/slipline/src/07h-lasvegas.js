"use strict";
/* =====================================================================
   MODULE 7h · LAS VEGAS CITY ASSETS (city 6/13, Chennai template)
   Original procedural art only: no casino brand names, logos or
   copied sign art, no satellite tiles. Map geometry is the
   OSM-derived Strip graph in 01a-city-maps.js (attribution in
   map data). Pattern (07c-07g): one module like this (constants
   in the map's metre frame, backdrop bake, boulevard/monorail
   ground, landmark scene, transit, signs, validator) plus small
   named hooks in 07-render.js and introZoom:true on the map.
   Geography is stylised-compressed: Strip graph at origin (the
   boulevard bends north-east through Spring Mountain), generic
   neon pylon signs and casino podium parcels along the spine,
   Sphere east of the resort parcels at Sands, fountain
   lake west at Flamingo, half-scale tower replica east opposite
   it, observation wheel east at the LINQ-side lane, monorail
   guideway behind the east resorts. Backdrop: generic tall
   tower with pod far north (generic form, no name plate),
   downtown canopy vault beyond it, pyramid + beam and castle
   turrets south, blank diamond welcome sign in the median,
   airport runways south-east, I-15 west, desert valley floor
   with Spring Mountains west and Sunrise ridge east.
   Landmarks paint opaque at every zoom on their true site; no
   POI labels (OSM POI names here are casino brands: suppressed),
   no target rings. Pylon faces carry generic words only.
   Player: iconic yellow checker cab, checker flanks, TAXI sign.
   Police: LVMPD-style black-and-white SUV, black hood/fenders/
   trunk, white doors and roof, generic POLICE, red/blue bar,
   no badge, no gold accent (ASSETS-LAS-VEGAS sec.10 fix).
   Seam LOD feather is wired from the start (Delhi rectangle
   lesson): detail-layer alpha cross-fade, 128m bake feather,
   ground/cell/apron/fabric tones matched to this plate.
   ===================================================================== */
var LV={
  strip:[[-94,-760],[-94,-384],[-93,-265],[-87,-165],[-90,-108],
    [-92,17],[-73,144],[-39,239],[-6,298],[45,395],[28,720],
    [-18,1250],[-58,2050],[-45,2620],[-40,3050]],
  sphere:{x:335,y:315,h:112,r:74},
  lake:{x:-152,y:-196,rx:56,ry:78},
  parisTower:{x:-18,y:-232,h:165},
  wheel:{x:192,y:38,h:168,r:52},
  strat:{x:-58,y:2050,h:350},
  fremont:{x:-45,y:2620},
  pyramid:{x:-275,y:-1120},
  castle:{x:-15,y:-1060},
  welcome:{x:-92,y:-1285},
  airport:{x:760,y:-1080},
  /* Frame centre pulled south (round-2 P0): at y650 the welcome
     diamond sat at screen y733 under the caption pill (top 740)
     and the pyramid base grazed it. y460 lifts every southern
     landmark clear of the pill while the canopy stays in frame
     (screen y~72); frame bottom is desert only. */
  frame:{x:0,y:460,w:2500,h:4700},
  /* monorail guideway behind the east-side resorts, render-only */
  monorail:[[225,620],[208,340],[196,60],[198,-200],[212,-440],
    [235,-700]],
  monoStations:[[208,340],[196,60],[198,-200],[212,-440]],
  /* generic neon pylons along the boulevard: shape + word only,
     never a resort name. side -1 west, +1 east of the spine. */
  pylons:[
    {x:-168,y:300,word:"CASINO",col:"#ff4081",shape:"starburst"},
    {x:38,y:205,word:"HOTEL",col:"#00e5ff",shape:"slab"},
    {x:-185,y:120,word:"SHOW",col:"#ffea00",shape:"arrow"},
    {x:22,y:8,word:"CASINO",col:"#e040fb",shape:"slab"},
    {x:-205,y:-70,word:"DINING",col:"#69f0ae",shape:"starburst"},
    {x:18,y:-150,word:"HOTEL",col:"#ff9100",shape:"arrow"},
    {x:-190,y:-320,word:"STARS",col:"#40c4ff",shape:"slab"},
    {x:15,y:-345,word:"CASINO",col:"#ff4081",shape:"starburst"}],
  pools:[{x:-250,y:210,rx:52,ry:34},{x:120,y:150,rx:46,ry:30},
    {x:-265,y:-30,rx:58,ry:36},{x:130,y:-95,rx:44,ry:28},
    {x:-255,y:-300,rx:50,ry:32},{x:125,y:-285,rx:42,ry:27}],
  golf:{x:620,y:-260,rx:230,ry:300},
  busStreets:["South Las Vegas Boulevard","East Flamingo Road"]
};
function isLasVegasTheme(){
  return !!(currentTheme&&currentTheme.id==="lasvegas");
}
function lvStripX(y){
  var s=LV.strip;
  if(y<=s[0][1])return s[0][0];
  for(var i=1;i<s.length;i++){
    if(y<=s[i][1]){
      var f=(y-s[i-1][1])/(s[i][1]-s[i-1][1]);
      return s[i-1][0]+(s[i][0]-s[i-1][0])*f;
    }
  }
  return s[s.length-1][0];
}
function lvInEllipse(x,y,e,pad){
  var rx=e.rx+(pad||0),ry=e.ry+(pad||0);
  var dx=(x-e.x)/rx,dy=(y-e.y)/ry;
  return dx*dx+dy*dy<1;
}
/* Signs never sit on the fountain lake, pool decks or the golf
   green east (Mumbai cull lesson, desert edition). */
function lvOnGreen(x,y){
  if(lvInEllipse(x,y,LV.lake,14))return true;
  if(lvInEllipse(x,y,LV.golf,8))return true;
  return LV.pools.some(function(p){return lvInEllipse(x,y,p,8);});
}
function lvDistrict(x,y){
  var dStrip=Math.abs(x-lvStripX(y));
  if(dStrip<230&&y>-620&&y<620)return "strip";
  if(x>300)return "eastService";
  if(x<-330)return "westFreeway";
  if(y>=620)return "north";
  if(y<=-620)return "south";
  return "residential";
}
function lvArchetypeDistrict(x,y){
  var d=lvDistrict(x,y);
  if(d==="strip")return "downtown";
  if(d==="eastService")return "belltown";
  if(d==="westFreeway")return "pioneer";
  return "waterfront";
}
function lvVisible(x,y,pad){
  var s=toScreen(x,y);
  return s[0]>-pad&&s[0]<W+pad&&s[1]>-pad&&s[1]<H+pad;
}
function lvPolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
}
function lvLineWorld(pts,color,lw,dash){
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
function lvRectWorld(cx,cy,w,h,ang,fill,stroke,lw){
  var c=Math.cos(ang||0),s=Math.sin(ang||0),pts=[];
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){
    pts.push([cx+(q[0]*w/2)*c-(q[1]*h/2)*s,
      cy+(q[0]*w/2)*s+(q[1]*h/2)*c]);
  });
  lvPolyWorld(pts,fill,stroke,lw);
  return pts;
}
function lvCurve(pts,steps){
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
function lvBlobPts(e,seed){
  var pts=[],n=26;
  for(var i=0;i<n;i++){
    var a=i/n*Math.PI*2;
    var w=0.82+detailHash(seed+i*7,seed*3+i)*0.36;
    pts.push([e.x+Math.cos(a)*e.rx*w,e.y+Math.sin(a)*e.ry*w]);
  }
  return pts;
}
function lvLakePts(){
  var pts=[],n=30;
  for(var i=0;i<n;i++){
    var a=i/n*Math.PI*2;
    var w=0.93+detailHash(71+i*7,213+i)*0.14;
    pts.push([LV.lake.x+Math.cos(a)*LV.lake.rx*w,
      LV.lake.y+Math.sin(a)*LV.lake.ry*w]);
  }
  return pts;
}
function lvPalm(x,y,sc,seed){
  var s=toScreen(x,y);
  if(s[0]<-40||s[0]>W+40||s[1]<-40||s[1]>H+40)return;
  var u=Math.max(0.5,sc),h=detailHash(seed,x*0.1+y);
  ctx.strokeStyle="rgba(74,58,40,.95)";
  ctx.lineWidth=Math.max(1.2,2.2*u);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(s[0],s[1]);
  ctx.quadraticCurveTo(s[0]+3*u,s[1]-7*u,s[0]+(5+h*3)*u,
    s[1]-13*u);ctx.stroke();
  var tx=s[0]+(5+h*3)*u,ty=s[1]-13*u;
  ctx.strokeStyle=h>0.5?"#2e7d46":"#256b3a";
  ctx.lineWidth=Math.max(1.1,1.9*u);
  for(var i=0;i<7;i++){
    var a=-Math.PI*0.92+i*(Math.PI*0.84/6)+(h-0.5)*0.3;
    ctx.beginPath();ctx.moveTo(tx,ty);
    ctx.quadraticCurveTo(tx+Math.cos(a)*7*u,ty+Math.sin(a)*5*u-2*u,
      tx+Math.cos(a)*11*u,ty+Math.sin(a)*8*u+3.4*u);
    ctx.stroke();
  }
  ctx.fillStyle="rgba(0,0,0,.3)";
  ctx.beginPath();ctx.ellipse(s[0]+4*u,s[1]+2.4*u,7*u,2.4*u,0.6,0,7);
  ctx.fill();
}

/* ---- whole-city backdrop plate (bake once, LOD fade) ---- */
var lvBackdrop=null,lvBakeJob=null;
var lvBakeStats={slices:0,maxSliceMs:0,done:false,mb:0};
function* buildLasVegasBackdropGen(){
  var minX=-1400,maxX=1400,minY=-1900,maxY=3200,k=0.22;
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
    g.fillStyle=fill;g.fillRect(-w*k/2,-h*k/2,w*k,h*k);
    if(stroke){g.strokeStyle=stroke;g.lineWidth=2*k;
      g.strokeRect(-w*k/2,-h*k/2,w*k,h*k);}
    g.restore();
  }
  /* desert valley floor: warm gravel tan, matched by the detail
     layer ground tone in 07-render (seam tone match) */
  var lg=g.createLinearGradient(0,0,c.width,c.height);
  lg.addColorStop(0,"#5d5140");lg.addColorStop(0.55,"#574c3c");
  lg.addColorStop(1,"#4f4536");
  g.fillStyle=lg;g.fillRect(0,0,c.width,c.height);
  yield "desert";
  for(var pi=0;pi<64;pi++){
    var ph=hash(pi*47,23),py2=-1800+ph*4900;
    var px2=-1350+hash(pi,67)*2700;
    g.fillStyle=ph>0.5?"rgba(196,164,116,.12)":
      "rgba(66,54,40,.16)";
    g.beginPath();
    g.ellipse(X(px2),Y(py2),(180+ph*320)*k,(120+ph*230)*k,
      ph*2.4,0,7);g.fill();
  }
  yield "tone patches";
  /* mountain ridges: Spring Mountains west, Sunrise east.
     Jagged layered silhouettes, purple-brown, no snow. */
  [-1,1].forEach(function(side){
    for(var layer=0;layer<3;layer++){
      var baseX=side*(1010+layer*130),pts=[];
      for(var my=-1900;my<=3200;my+=170){
        var mh=hash(my*0.31,side*7+layer*13);
        pts.push([baseX+side*(mh*150-layer*30),my]);
      }
      var poly=pts.concat([[side*1500,3200],[side*1500,-1900]]);
      path(poly);g.closePath();
      g.fillStyle=["rgba(96,76,84,.85)","rgba(78,60,72,.9)",
        "rgba(62,48,62,.95)"][layer];
      g.fill();
      path(pts);
      g.strokeStyle="rgba(232,196,160,.28)";
      g.lineWidth=3*k;g.lineJoin="round";g.stroke();
    }
  });
  yield "mountains";
  /* dry washes wandering the valley floor */
  [[[-980,1500],[-700,900],[-760,200],[-620,-600],[-700,-1400]],
   [[980,1900],[760,1200],[830,400],[700,-300],[800,-1100]]]
  .forEach(function(wash){
    path(lvCurve(wash,12));
    g.strokeStyle="rgba(150,124,92,.5)";g.lineWidth=26*k;
    g.lineCap="round";g.stroke();
    path(lvCurve(wash,12));
    g.strokeStyle="rgba(112,92,66,.55)";g.lineWidth=10*k;g.stroke();
  });
  yield "washes";
  /* golf green east + pool decks: irrigated turquoise in desert */
  path(lvBlobPts(LV.golf,41));g.closePath();
  g.fillStyle="rgba(46,104,58,.8)";g.fill();
  path(lvBlobPts({x:LV.golf.x,y:LV.golf.y,rx:LV.golf.rx*0.7,
    ry:LV.golf.ry*0.7},53));g.closePath();
  g.fillStyle="rgba(58,128,70,.65)";g.fill();
  LV.pools.forEach(function(p,qi){
    path(lvBlobPts(p,61+qi*7));g.closePath();
    g.fillStyle="rgba(24,150,170,.9)";g.fill();
    g.strokeStyle="rgba(190,240,250,.5)";g.lineWidth=2*k;g.stroke();
  });
  yield "green pools";
  /* district fabric: jittered pos/size/angle, merged doubles,
     gaps; desert roof tones by district. Never on the Strip
     corridor (resort parcels own it), I-15 band, airport,
     mountains, lake or landmark sites. Organic, no checker. */
  var roofs={strip:["#b2a48e","#c0b096","#9a8f7e"],
    eastService:["#a89a86","#9a8c74","#b5a58e"],
    westFreeway:["#96866e","#a08e72","#86765e"],
    north:["#a3947c","#b0a088","#94866e"],
    south:["#9a8a72","#a89a86","#8d8070"],
    residential:["#a89a86","#9a8c74","#b0a088","#8d8070"]};
  var distAng={strip:0.06,eastService:-0.12,westFreeway:0.2,
    north:-0.3,south:0.35,residential:0.55};
  var clearings=[LV.sphere,LV.strat,LV.pyramid,LV.castle,
    LV.welcome,LV.fremont,LV.wheel,LV.parisTower];
  for(var bx=-1080;bx<1120;bx+=36){
    for(var by=-1820;by<3120;by+=36){
      if(((by+1820)/36)%7===0)yield "fabric";
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var wx=bx+(hh-0.5)*62,wy=by+(h2-0.5)*62;
      if(Math.abs(wx)>990)continue;
      if(Math.abs(wx-lvStripX(wy))<78&&wy>-1500&&wy<2900)continue;
      if(wx>-660&&wx<-470)continue; /* I-15 band */
      if(Math.hypot(wx-LV.airport.x,wy-LV.airport.y)<430)continue;
      if(lvOnGreen(wx,wy))continue;
      if(hh<0.09)continue;
      var blocked=false;
      for(var ci=0;ci<clearings.length;ci++){
        if(Math.hypot(wx-clearings[ci].x,
           wy-clearings[ci].y)<175){blocked=true;break;}
      }
      if(blocked)continue;
      var dist=lvDistrict(wx,wy);
      if(hh>0.86){ /* xeriscape / palm cluster dot */
        g.fillStyle="rgba(52,110,64,.75)";
        g.beginPath();g.arc(X(wx),Y(wy),(7+h2*8)*k,0,7);g.fill();
        continue;
      }
      var pal=roofs[dist]||roofs.residential;
      var bw=(16+h2*30+(hh>0.9?24:0))*k;
      var bh=(14+hh*27+(h2>0.9?20:0))*k;
      g.save();
      g.translate(X(wx),Y(wy));
      g.rotate((distAng[dist]||0)+(hh-0.5)*0.65);
      g.globalAlpha=0.66+h2*0.28;
      g.fillStyle=pal[Math.floor(hh*pal.length*3)%pal.length];
      g.fillRect(-bw/2,-bh/2,bw,bh);
      g.globalAlpha=1;
      if(hh>0.6){
        g.fillStyle="rgba(255,226,165,"+(0.05+hh*0.09)+")";
        g.fillRect(-bw/4,-bh/4,bw/3.4,bh/3.4);
      }
      /* parapet + roof plant + courtyard tree + seam: fabric
         roofs read as buildings, not confetti slabs */
      g.strokeStyle="rgba(16,18,22,.36)";
      g.lineWidth=Math.max(1,1.7*k);
      g.strokeRect(-bw/2+1.7*k,-bh/2+1.7*k,bw-3.4*k,bh-3.4*k);
      if(h2>0.4){
        g.fillStyle="rgba(22,24,28,.32)";
        g.fillRect(-bw*0.36,-bh*0.34,bw*0.27,bh*0.25);
      }
      if(hh>0.7){
        g.fillStyle="rgba(44,98,54,.6)";
        g.beginPath();
        g.arc(bw*0.25,bh*0.18,Math.min(bw,bh)*0.2,0,7);g.fill();
        g.fillStyle="rgba(150,210,150,.35)";
        g.beginPath();
        g.arc(bw*0.21,bh*0.12,Math.min(bw,bh)*0.1,0,7);g.fill();
      }
      g.strokeStyle="rgba(255,244,220,.15)";
      g.lineWidth=Math.max(1,1.1*k);
      g.beginPath();g.moveTo(-bw/2,0);g.lineTo(bw/2,0);g.stroke();
      g.restore();
    }
    yield "fabric";
  }
  yield "fabric done";
  /* resort mega-parcels along the spine: tower slab + low casino
     podium + parking garage bands + neon trim, generic masses.
     Both sides, north downtown to south of the graph. */
  var neonCols=["#ff4081","#00e5ff","#ffea00","#e040fb",
    "#69f0ae","#ff9100","#40c4ff"];
  var parcelIdx=0;
  for(var ry=2780;ry>-980;ry-=215){
    [-1,1].forEach(function(side){
      var hh=hash(ry*0.7,side*31);
      if(hh<0.14)return;
      var sx=lvStripX(ry);
      var cx=sx+side*(185+hh*70),cy=ry+(hh-0.5)*60;
      if(Math.hypot(cx-LV.sphere.x,cy-LV.sphere.y)<210)return;
      if(Math.hypot(cx-LV.strat.x,cy-LV.strat.y)<190)return;
      if(lvInEllipse(cx,cy,LV.lake,60))return;
      var pw=150+hh*90,ph2=130+hash(cy,cx)*70;
      var ang=(hash(cx,cy)-0.5)*0.22;
      rect(cx,cy,pw,ph2,ang,"rgba(0,0,0,.22)");
      rect(cx-6,cy+7,pw,ph2,ang,
        ["#8a7c66","#9a8f7e","#7e7668","#a3947c"][parcelIdx%4]);
      /* casino podium: wide low slab toward the boulevard */
      rect(cx-side*pw*0.22,cy,pw*0.52,ph2*0.86,ang,"#6e6050");
      rect(cx-side*pw*0.22,cy,pw*0.44,ph2*0.74,ang,"#7d6f5c");
      /* tower slab behind the podium */
      rect(cx+side*pw*0.24,cy+(hh-0.5)*30,pw*0.34,ph2*0.62,
        ang+0.12,["#5c6a78","#8d99a2","#a06850","#4e5a68"]
        [parcelIdx%4]);
      /* parking garage: open deck bands */
      for(var gd=0;gd<4;gd++)
        rect(cx+side*pw*0.3,cy-ph2*0.42+gd*13,pw*0.4,7,ang,
          "rgba(210,200,180,.55)");
      /* neon trim on the boulevard edge + pylon glow dot */
      var ncol=neonCols[parcelIdx%neonCols.length];
      g.strokeStyle=ncol;g.globalAlpha=0.75;g.lineWidth=3.4*k;
      g.beginPath();
      g.moveTo(X(cx-side*pw*0.48),Y(cy-ph2*0.4));
      g.lineTo(X(cx-side*pw*0.48),Y(cy+ph2*0.4));g.stroke();
      g.globalAlpha=0.3;g.fillStyle=ncol;
      g.beginPath();
      g.arc(X(cx-side*(pw*0.48+16)),Y(cy),26*k,0,7);g.fill();
      g.globalAlpha=1;
      disc(cx-side*(pw*0.48+16),cy,7,"#fff6da",ncol);
      parcelIdx++;
    });
    if(parcelIdx%6===0)yield "resort parcels";
  }
  yield "resorts";
  /* arterials: I-15 west band + interchanges, Strip spine lit,
     Flamingo / Sands / Spring Mountain / Harmon / Tropicana /
     Sahara cross streets, Koval + Paradise east */
  path([[-565,-1900],[-555,-600],[-545,500],[-530,1700],
    [-520,3200]]);
  g.strokeStyle="#3a3733";g.lineWidth=64*k;g.lineCap="round";
  g.stroke();
  path([[-565,-1900],[-555,-600],[-545,500],[-530,1700],
    [-520,3200]]);
  g.strokeStyle="rgba(240,240,230,.4)";g.lineWidth=2*k;
  g.setLineDash([10*k,10*k]);g.stroke();g.setLineDash([]);
  [[-548,395],[-552,-108],[-558,-700],[-540,1250]].forEach(
  function(ic){ /* interchange loops */
    g.strokeStyle="#4a463f";g.lineWidth=13*k;
    g.beginPath();g.arc(X(ic[0]+55),Y(ic[1]+40),52*k,0,7);
    g.stroke();
    g.beginPath();g.arc(X(ic[0]-55),Y(ic[1]-40),52*k,0,7);
    g.stroke();
  });
  [[[-1000,395],[900,430]],[[-1000,-108],[1000,-95]],
   [[-1000,-700],[900,-680]],[[-1000,1250],[900,1290]],
   [[-1000,-384],[900,-370]],[[245,-900],[243,700]],
   [[430,-1100],[425,900]]].forEach(function(r){
    path(r);g.strokeStyle="#4a463f";g.lineWidth=26*k;
    g.lineCap="round";g.stroke();
    path(r);g.strokeStyle="rgba(240,240,230,.28)";
    g.lineWidth=1.6*k;g.setLineDash([8*k,8*k]);g.stroke();
    g.setLineDash([]);
  });
  /* the Strip itself: wide asphalt, landscaped median, lamp and
     neon glow spine. This lit corridor is the top-view identity. */
  var spine=lvCurve(LV.strip,10);
  path(spine);g.strokeStyle="rgba(255,170,90,.15)";
  g.lineWidth=96*k;g.lineJoin="round";g.stroke();
  path(spine);g.strokeStyle="#35322e";g.lineWidth=44*k;g.stroke();
  path(spine);g.strokeStyle="#4c5a44";g.lineWidth=11*k;g.stroke();
  spine.forEach(function(p,i){
    if(i%2)return;
    g.fillStyle="rgba(255,226,165,.95)";
    g.beginPath();g.arc(X(p[0]-24),Y(p[1]),3.6*k,0,7);g.fill();
    g.beginPath();g.arc(X(p[0]+24),Y(p[1]),3.6*k,0,7);g.fill();
    if(i%6===0){
      g.fillStyle=neonCols[(i/6)%neonCols.length];
      g.globalAlpha=0.5;
      g.beginPath();g.arc(X(p[0]+(i%12?52:-52)),Y(p[1]),
        15*k,0,7);g.fill();g.globalAlpha=1;
    }
  });
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b],major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#4a463f":"#443f37";
      g.lineWidth=(major?20:13)*k;g.lineCap="round";g.stroke();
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
        if(lvOnGreen(tx,ty))continue;
        var th=hash(tx,ty);
        g.fillStyle=th>0.5?"rgba(46,125,70,.9)":"rgba(37,107,58,.9)";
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
  /* monorail guideway + stations (render-only graph edge) */
  var mono=lvCurve(LV.monorail,10);
  path(mono);g.strokeStyle="rgba(0,0,0,.45)";g.lineWidth=13*k;
  g.lineCap="round";g.stroke();
  path(mono);g.strokeStyle="#9aa4ae";g.lineWidth=6*k;g.stroke();
  path(mono);g.strokeStyle="#7c3aed";g.lineWidth=2.6*k;g.stroke();
  LV.monoStations.forEach(function(st){
    disc(st[0],st[1],13,"#eef2f6","#7c3aed");
  });
  yield "monorail";
  /* airport south-east: two runways, taxiways, terminal slab */
  var ap=LV.airport;
  rect(ap.x,ap.y,760,52,-0.32,"#3a3733");
  rect(ap.x-40,ap.y+190,640,46,0.06,"#3a3733");
  for(var rw=-330;rw<=330;rw+=55){
    g.fillStyle="rgba(245,245,240,.8)";
    g.save();g.translate(X(ap.x+rw*Math.cos(-0.32)),
      Y(ap.y+rw*Math.sin(-0.32)));g.rotate(0.32);
    g.fillRect(-14*k,-2*k,28*k,4*k);g.restore();
  }
  rect(ap.x-120,ap.y+95,300,64,0,"#8d99a2","rgba(40,54,66,.6)");
  for(var gt=0;gt<6;gt++)
    rect(ap.x-240+gt*48,ap.y+62,10,42,0,"rgba(220,230,240,.6)");
  yield "airport";
  /* landmark plans (in scene, never markers) */
  /* generic tall tower north: three splayed legs, pod disc with
     window band, needle. generic tower form, no name plate. */
  var st2=LV.strat;
  for(var li=0;li<3;li++){
    var la=li/3*Math.PI*2+0.5;
    path([[st2.x+Math.cos(la)*118,st2.y+Math.sin(la)*118],
      [st2.x,st2.y]]);
    g.strokeStyle="rgba(40,36,44,.95)";g.lineWidth=15*k;
    g.lineCap="round";g.stroke();
    path([[st2.x+Math.cos(la)*118,st2.y+Math.sin(la)*118],
      [st2.x,st2.y]]);
    g.strokeStyle="rgba(255,214,150,.75)";g.lineWidth=4*k;g.stroke();
  }
  disc(st2.x,st2.y,62,"#39424e","rgba(255,214,150,.9)");
  disc(st2.x-12,st2.y+13,41,"#4e5a68",null);
  g.strokeStyle="rgba(255,226,170,.95)";g.lineWidth=5*k;
  g.lineCap="round";g.beginPath();
  g.arc(X(st2.x),Y(st2.y),51*k,Math.PI*0.7,Math.PI*1.5);g.stroke();
  disc(st2.x,st2.y,7,"#fff6da",null);
  /* downtown canopy vault: long barrel strip east-west */
  var fr=LV.fremont;
  rect(fr.x,fr.y,520,74,0,"#2c2438","rgba(0,229,255,.7)");
  for(var fc=-240;fc<=240;fc+=40){
    g.fillStyle=neonCols[Math.abs(fc/40)%neonCols.length];
    g.globalAlpha=0.65;
    g.fillRect(X(fr.x+fc)-9*k,Y(fr.y+26),18*k,52*k);
    g.globalAlpha=1;
  }
  yield "strat fremont";
  /* Sphere plan: LED disc, offset dot matrix, no rings */
  var sph=LV.sphere;
  g.fillStyle="rgba(180,110,255,.28)";
  g.beginPath();g.arc(X(sph.x),Y(sph.y),(sph.r+34)*k,0,7);g.fill();
  var sg=g.createRadialGradient(X(sph.x-24),Y(sph.y+24),4,
    X(sph.x),Y(sph.y),sph.r*k);
  sg.addColorStop(0,"#ff9ec4");sg.addColorStop(0.55,"#8a5cff");
  sg.addColorStop(1,"#160a33");
  g.fillStyle=sg;g.beginPath();
  g.arc(X(sph.x),Y(sph.y),sph.r*k,0,7);g.fill();
  for(var sd=0;sd<46;sd++){
    var sa2=hash(sd,17)*Math.PI*2,sr=Math.sqrt(hash(sd,29))*0.88;
    g.fillStyle="rgba(255,255,255,.7)";
    g.beginPath();
    g.arc(X(sph.x+Math.cos(sa2)*sr*sph.r),
      Y(sph.y+Math.sin(sa2)*sr*sph.r),2.6*k,0,7);g.fill();
  }
  /* fountain lake west + tower replica east + wheel east */
  path(lvLakePts());g.closePath();
  g.fillStyle="#14607e";g.fill();
  g.strokeStyle="rgba(205,235,250,.6)";g.lineWidth=2.4*k;g.stroke();
  for(var fj=-3;fj<=3;fj++){
    g.strokeStyle="rgba(220,242,252,.75)";g.lineWidth=2.2*k;
    g.beginPath();
    g.arc(X(LV.lake.x),Y(LV.lake.y+fj*17),(16+Math.abs(fj)*5)*k,
      Math.PI*1.08,Math.PI*1.92);g.stroke();
  }
  var pt=LV.parisTower;
  rect(pt.x,pt.y,64,64,0.1,null,"rgba(240,208,144,.95)");
  rect(pt.x,pt.y,38,38,0.1,null,"rgba(240,208,144,.7)");
  [[-32,-32],[32,-32],[-32,32],[32,32]].forEach(function(o){
    disc(pt.x+o[0],pt.y+o[1],8,"#6e5a40","#f0d090");
  });
  disc(pt.x,pt.y,6,"#fff2cc",null);
  var wh=LV.wheel;
  g.strokeStyle="rgba(160,220,255,.9)";g.lineWidth=4*k;
  g.beginPath();g.arc(X(wh.x),Y(wh.y),wh.r*k,0,7);g.stroke();
  for(var wsp=0;wsp<10;wsp++){
    var wa=wsp/10*Math.PI*2+0.3;
    path([[wh.x,wh.y],
      [wh.x+Math.cos(wa)*wh.r,wh.y+Math.sin(wa)*wh.r]]);
    g.strokeStyle="rgba(160,220,255,.45)";g.lineWidth=2.4*k;
    g.stroke();
    disc(wh.x+Math.cos(wa)*wh.r,wh.y+Math.sin(wa)*wh.r,6,
      "#e8f6fc","#7cc4e8");
  }
  disc(wh.x+4,wh.y-3,8,"#dfe9f2",null); /* offset hub */
  yield "sphere lake tower wheel";
  /* pyramid + beam south-west, castle turrets, blank diamond */
  var py=LV.pyramid;
  g.fillStyle="rgba(255,246,200,.20)";
  g.beginPath();g.moveTo(X(py.x),Y(py.y));
  g.lineTo(X(py.x+60),Y(py.y+980));
  g.lineTo(X(py.x-60),Y(py.y+980));g.closePath();g.fill();
  path([[py.x-150,py.y-118],[py.x+150,py.y-118],[py.x,py.y+150]]);
  g.closePath();g.fillStyle="#3a3230";g.fill();
  g.strokeStyle="rgba(240,214,170,.8)";g.lineWidth=3*k;g.stroke();
  path([[py.x-150,py.y-118],[py.x,py.y+150],[py.x,py.y-118]]);
  g.closePath();g.fillStyle="rgba(255,226,170,.22)";g.fill();
  disc(py.x,py.y+18,9,"#fff6da",null);
  var ca=LV.castle;
  rect(ca.x,ca.y,190,110,0.08,"#7a6a86","rgba(240,230,250,.6)");
  [[-95,-55],[95,-55],[-95,55],[95,55],[0,-62],[0,62]]
  .forEach(function(o){
    disc(ca.x+o[0],ca.y+o[1],17,"#8a7a9c","#e8dcf8");
    disc(ca.x+o[0]-4,ca.y+o[1]+5,8,"#5c4a78",null);
  });
  var we=LV.welcome;
  path([[we.x,we.y+52],[we.x+78,we.y],[we.x,we.y-52],
    [we.x-78,we.y]]);
  g.closePath();g.fillStyle="#f2ead8";g.fill();
  g.strokeStyle="#c0392b";g.lineWidth=5*k;g.stroke();
  disc(we.x,we.y,10,"#ffd54f","#c0392b");
  yield "pyramid castle welcome";
  lvBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  lvBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return lvBackdrop;
}
function scheduleLasVegasBackdrop(){
  if(lvBackdrop||lvBakeJob)return lvBackdrop;
  var job={gen:buildLasVegasBackdropGen(),cancelled:false};
  lvBakeJob=job;
  lvBakeStats={slices:0,maxSliceMs:0,done:false,mb:0};
  function slice(){
    if(job.cancelled||lvBakeJob!==job)return;
    var t0=performance.now();
    try{
      var r;
      do{var t1=performance.now();r=job.gen.next();
        var dt1=performance.now()-t1;
        if(dt1>lvBakeStats.maxSliceMs){
          lvBakeStats.maxSliceMs=dt1;
          lvBakeStats.maxLabel=r.value||"done";}
      }while(!r.done&&performance.now()-t0<8);
      lvBakeStats.slices++;
      if(r.done){lvBakeJob=null;lvBakeStats.done=true;return;}
    }catch(e){lvBakeJob=null;return;}
    setTimeout(slice,0);
  }
  slice();
  return lvBackdrop;
}
function freeLasVegasBackdrop(){
  if(lvBakeJob){lvBakeJob.cancelled=true;lvBakeJob=null;}
  if(lvBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(lvBackdrop.canvas);
    lvBackdrop=null;lvBakeStats.done=false;
  }
}
function drawLasVegasBackdrop(){
  if(!isLasVegasTheme()){freeLasVegasBackdrop();return false;}
  var bd=lvBackdrop||scheduleLasVegasBackdrop();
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
  /* intro-mid continuity: backdrop fades across the whole dive
     to gameplay scale, never a dark void off the graph */
  var alpha=G?1-lodSmooth(sc,1.35,2.75):1;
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

/* ---- gameplay ground: boulevard median + palms + fence ticks,
   monorail guideway, fountain lake. Crisp over the backdrop.
   Render-only: no sim, cone or fairness reads any of it. ---- */
function drawLasVegasGround(sc){
  if(!isLasVegasTheme()||sc<0.4)return;
  ctx.save();
  ctx.globalAlpha=Math.max(0.55,topviewLod(sc).shoreDetail);
  var spine=lvCurve(LV.strip,8);
  /* landscaped median with jaywalk fence line (ASSETS sec.3 P0) */
  lvLineWorld(spine,"rgba(62,84,58,.95)",Math.max(2,10*sc));
  lvLineWorld(spine,"rgba(220,230,210,.5)",
    Math.max(1,1.6*sc),[7*sc,6*sc]);
  spine.forEach(function(p,i){
    if(i%3||!lvVisible(p[0],p[1],200))return;
    lvPalm(p[0],p[1],sc,i*13+5);
    if(i%6===0)lvPalm(p[0]-26,p[1]+18,sc,i*7+2);
    if(i%6===3)lvPalm(p[0]+26,p[1]-18,sc,i*11+3);
  });
  /* fountain lake crisp + jet arcs */
  if(lvVisible(LV.lake.x,LV.lake.y,420)){
    lvPolyWorld(lvLakePts(),"rgba(20,96,126,.97)",
      "rgba(205,235,250,.65)",Math.max(1,1.6*sc));
    var ls=toScreen(LV.lake.x,LV.lake.y);
    var pulse=0.75+0.25*Math.sin(performance.now()/900);
    for(var fj=-3;fj<=3;fj++){
      ctx.strokeStyle="rgba(220,242,252,.8)";
      ctx.lineWidth=Math.max(1.2,2.2*sc);ctx.lineCap="round";
      ctx.beginPath();
      ctx.arc(ls[0],ls[1]-fj*15*sc,(13+Math.abs(fj)*5)*sc*pulse,
        Math.PI*1.1,Math.PI*1.9);ctx.stroke();
      ctx.fillStyle="rgba(240,250,255,.9)";
      ctx.beginPath();
      ctx.arc(ls[0],ls[1]-fj*15*sc-9*sc*pulse,
        Math.max(1.4,2.4*sc),0,7);ctx.fill();
    }
  }
  /* pool decks turquoise */
  LV.pools.forEach(function(p,qi){
    if(!lvVisible(p.x,p.y,340))return;
    lvPolyWorld(lvBlobPts(p,61+qi*7),"rgba(24,150,170,.92)",
      "rgba(190,240,250,.55)",Math.max(1,1.4*sc));
  });
  /* monorail guideway: beam, piers, station boxes east side */
  var mono=lvCurve(LV.monorail,10);
  lvLineWorld(mono,"rgba(0,0,0,.45)",Math.max(1.8,12*sc));
  lvLineWorld(mono,"rgba(154,164,174,.95)",Math.max(1.4,7*sc));
  lvLineWorld(mono,"rgba(124,58,237,.9)",Math.max(1.1,2.6*sc));
  mono.forEach(function(p,i){
    if(i%3||!lvVisible(p[0],p[1],200))return;
    var s=toScreen(p[0],p[1]);
    ctx.fillStyle="rgba(90,96,104,.95)";
    ctx.beginPath();ctx.arc(s[0],s[1],Math.max(1.6,3*sc),0,7);
    ctx.fill();
  });
  LV.monoStations.forEach(function(st){
    if(!lvVisible(st[0],st[1],300))return;
    lvRectWorld(st[0],st[1],34,15,Math.PI/2,"#39424e",
      "rgba(196,181,253,.9)",Math.max(1,1.6*sc));
    lvRectWorld(st[0],st[1],26,9,Math.PI/2,"#7c3aed",null);
  });
  ctx.restore();
}

/* ---- landmark scene (true form, true site, opaque, no labels) ---- */
function lvLean(h,sc){
  return typeof extrudeShiftForHeight==="function"?
    extrudeShiftForHeight(h,sc):[0,-Math.min(56,h*0.12*sc)];
}
function lvPylon(p,sc){
  /* backdrop glow dots carry the intro; faces only at street
     scale, capped so a pylon never covers the junction */
  if(sc<0.45||!lvVisible(p.x,p.y,420))return;
  var u=Math.min(1.12,Math.max(0.3,sc*0.58));
  var s=toScreen(p.x,p.y);
  /* glow pool on the pavement */
  ctx.fillStyle=p.col;ctx.globalAlpha=0.16;
  ctx.beginPath();ctx.ellipse(s[0],s[1]+8*u,30*u,11*u,0,0,7);
  ctx.fill();ctx.globalAlpha=1;
  ctx.fillStyle="rgba(0,0,0,.35)";
  ctx.beginPath();ctx.ellipse(s[0]+6*u,s[1]+7*u,16*u,5*u,0.6,0,7);
  ctx.fill();
  /* twin poles */
  ctx.strokeStyle="#2c313a";ctx.lineWidth=Math.max(1.6,3*u);
  ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(s[0]-6*u,s[1]+6*u);ctx.lineTo(s[0]-6*u,s[1]-26*u);
  ctx.moveTo(s[0]+6*u,s[1]+6*u);ctx.lineTo(s[0]+6*u,s[1]-26*u);
  ctx.stroke();
  var fw=(p.word.length*7.5+20)*u,fh=21*u;
  var fy=s[1]-38*u;
  if(p.shape==="starburst"){
    ctx.fillStyle=p.col;ctx.globalAlpha=0.9;
    ctx.beginPath();
    for(var i=0;i<16;i++){
      var a=i/16*Math.PI*2,r=(i%2?0.72:1.12)*fh*0.95;
      var px=s[0]+Math.cos(a)*r*1.5,py2=fy+Math.sin(a)*r;
      if(i===0)ctx.moveTo(px,py2);else ctx.lineTo(px,py2);
    }
    ctx.closePath();ctx.fill();ctx.globalAlpha=1;
  }
  if(p.shape==="arrow"){
    ctx.fillStyle=p.col;
    ctx.beginPath();
    ctx.moveTo(s[0]-fw/2,fy-fh/2);ctx.lineTo(s[0]+fw/2-9*u,fy-fh/2);
    ctx.lineTo(s[0]+fw/2,fy);ctx.lineTo(s[0]+fw/2-9*u,fy+fh/2);
    ctx.lineTo(s[0]-fw/2,fy+fh/2);ctx.closePath();ctx.fill();
  }else{
    ctx.fillStyle="#181126";
    roundRect(s[0]-fw/2,fy-fh/2,fw,fh,5*u);ctx.fill();
    ctx.strokeStyle=p.col;ctx.lineWidth=Math.max(1.6,2.6*u);
    roundRect(s[0]-fw/2,fy-fh/2,fw,fh,5*u);ctx.stroke();
    ctx.strokeStyle="rgba(255,255,255,.55)";
    ctx.lineWidth=Math.max(1,1.2*u);
    roundRect(s[0]-fw/2+3*u,fy-fh/2+3*u,fw-6*u,fh-6*u,3.5*u);
    ctx.stroke();
  }
  /* generic word only, never a resort name */
  ctx.fillStyle=p.shape==="arrow"?"#181126":"#fff8ec";
  ctx.font="900 "+(11*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText(p.word,s[0]-(p.shape==="arrow"?4*u:0),fy+0.5*u);
  /* bulb dots under the face */
  ctx.fillStyle=p.col;
  for(var b=0;b<7;b++){
    ctx.beginPath();
    ctx.arc(s[0]-fw/2+8*u+b*(fw-16*u)/6,fy+fh/2+4.5*u,
      Math.max(1.2,1.9*u),0,7);ctx.fill();
  }
}
function drawLasVegasScene(sc){
  if(!isLasVegasTheme())return;
  /* landmark scale tracks the dive (intro disc matches the
     backdrop plan) and caps at gameplay so the Sphere/wheel
     stay recognisable without swallowing the frame */
  var u=Math.min(1.35,Math.max(0.2,sc*1.25));
  /* Sphere: LED disc east of the resort parcels, animated dot
     matrix + drifting colour wash, procedural, no copied imagery */
  if(lvVisible(LV.sphere.x,LV.sphere.y,760)){
    var sph=LV.sphere,ss=toScreen(sph.x,sph.y);
    var lean=lvLean(sph.h,sc);
    ctx.fillStyle="rgba(0,0,0,.34)";
    ctx.beginPath();
    ctx.ellipse(ss[0]+22*u,ss[1]+24*u,52*u,17*u,0.65,0,7);
    ctx.fill();
    var cx=ss[0]+lean[0]*0.4,cy=ss[1]+lean[1]*0.4;
    var hue=(performance.now()/140)%360;
    var grd=ctx.createRadialGradient(cx-20*u,cy-20*u,4,
      cx,cy,58*u);
    grd.addColorStop(0,"hsl("+hue+",95%,78%)");
    grd.addColorStop(0.55,"hsl("+((hue+70)%360)+",90%,58%)");
    grd.addColorStop(1,"#160a33");
    ctx.fillStyle=grd;ctx.beginPath();
    ctx.arc(cx,cy,56*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.4)";
    ctx.lineWidth=Math.max(1,1.4*u);ctx.beginPath();
    ctx.arc(cx,cy,56*u,Math.PI*0.75,Math.PI*1.6);ctx.stroke();
    for(var sd=0;sd<54;sd++){
      var sa=detailHash(sd,17)*Math.PI*2;
      var sr=Math.sqrt(detailHash(sd,29))*0.88;
      ctx.fillStyle="rgba(255,255,255,.75)";
      ctx.beginPath();
      ctx.arc(cx+Math.cos(sa)*sr*56*u,cy+Math.sin(sa)*sr*56*u,
        Math.max(1,1.7*u),0,7);ctx.fill();
    }
    /* base podium + entry canopy */
    lvRectWorld(sph.x,sph.y-64,110,26,0,"#4e463c",
      "rgba(240,230,210,.5)",Math.max(1,sc));
  }
  /* half-scale tower replica east opposite the lake: four legs,
     X braces, platform squares, spire. Generic depiction. */
  if(lvVisible(LV.parisTower.x,LV.parisTower.y,620)){
    var pt=LV.parisTower,ps=toScreen(pt.x,pt.y);
    var pl=lvLean(pt.h,sc);
    ctx.fillStyle="rgba(0,0,0,.32)";
    ctx.beginPath();
    ctx.ellipse(ps[0]+16*u,ps[1]+18*u,34*u,11*u,0.65,0,7);
    ctx.fill();
    ctx.save();ctx.translate(ps[0]+pl[0]*0.35,ps[1]+pl[1]*0.35);
    ctx.rotate(camPhi);
    ctx.strokeStyle="#c9a86a";ctx.lineWidth=Math.max(1.6,2.6*u);
    ctx.strokeRect(-24*u,-24*u,48*u,48*u);
    ctx.strokeRect(-14*u,-14*u,28*u,28*u);
    ctx.strokeRect(-7*u,-7*u,14*u,14*u);
    [[-24,-24],[24,-24],[-24,24],[24,24]].forEach(function(cn){
      ctx.strokeStyle="#8a6f42";ctx.lineWidth=Math.max(1.6,3*u);
      ctx.lineCap="round";ctx.beginPath();
      ctx.moveTo(cn[0]*u,cn[1]*u);
      ctx.lineTo(cn[0]*0.3*u,cn[1]*0.3*u);ctx.stroke();
      ctx.fillStyle="#6e5a40";
      ctx.fillRect((cn[0]-4)*u,(cn[1]-4)*u,8*u,8*u);
      ctx.strokeStyle="#f0d090";ctx.lineWidth=Math.max(1,1.2*u);
      ctx.strokeRect((cn[0]-4)*u,(cn[1]-4)*u,8*u,8*u);
    });
    ctx.strokeStyle="rgba(240,208,144,.75)";
    ctx.lineWidth=Math.max(1,1.4*u);ctx.beginPath();
    ctx.moveTo(-14*u,-14*u);ctx.lineTo(14*u,14*u);
    ctx.moveTo(14*u,-14*u);ctx.lineTo(-14*u,14*u);ctx.stroke();
    ctx.fillStyle="#fff2cc";ctx.beginPath();
    ctx.arc(0,0,3.4*u,0,7);ctx.fill();
    ctx.restore();
  }
  /* observation wheel east: rim, spokes, capsules, offset hub */
  if(lvVisible(LV.wheel.x,LV.wheel.y,640)){
    var wh=LV.wheel,ws=toScreen(wh.x,wh.y);
    var wl=lvLean(wh.h,sc);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(ws[0]+18*u,ws[1]+20*u,44*u,13*u,0.65,0,7);
    ctx.fill();
    var wx=ws[0]+wl[0]*0.3,wy=ws[1]+wl[1]*0.3;
    ctx.strokeStyle="rgba(160,220,255,.95)";
    ctx.lineWidth=Math.max(1.8,3*u);ctx.beginPath();
    ctx.arc(wx,wy,42*u,0,7);ctx.stroke();
    var rot=performance.now()/26000;
    for(var wsp=0;wsp<12;wsp++){
      var wa=wsp/12*Math.PI*2+rot;
      ctx.strokeStyle="rgba(160,220,255,.5)";
      ctx.lineWidth=Math.max(1,1.6*u);ctx.beginPath();
      ctx.moveTo(wx+3*u,wy-2*u);
      ctx.lineTo(wx+Math.cos(wa)*42*u,wy+Math.sin(wa)*42*u);
      ctx.stroke();
      ctx.fillStyle="#e8f6fc";ctx.beginPath();
      ctx.arc(wx+Math.cos(wa)*42*u,wy+Math.sin(wa)*42*u,
        4.6*u,0,7);ctx.fill();
      ctx.strokeStyle="#7cc4e8";ctx.lineWidth=Math.max(1,1.2*u);
      ctx.stroke();
    }
    ctx.fillStyle="#dfe9f2";ctx.beginPath();
    ctx.arc(wx+3*u,wy-2*u,6*u,0,7);ctx.fill();
    /* support legs to the podium */
    ctx.strokeStyle="#5c6a78";ctx.lineWidth=Math.max(1.6,3*u);
    ctx.lineCap="round";ctx.beginPath();
    ctx.moveTo(wx+3*u,wy-2*u);ctx.lineTo(ws[0]-20*u,ws[1]+16*u);
    ctx.moveTo(wx+3*u,wy-2*u);ctx.lineTo(ws[0]+24*u,ws[1]+16*u);
    ctx.stroke();
  }
  /* fountain lake opaque over any OSM footprint in the water */
  if(lvVisible(LV.lake.x,LV.lake.y,520)){
    lvPolyWorld(lvLakePts(),"rgba(20,96,126,.98)",
      "rgba(205,235,250,.7)",Math.max(1,1.6*sc));
    var lks=toScreen(LV.lake.x,LV.lake.y);
    var pulse2=0.75+0.25*Math.sin(performance.now()/900);
    for(var fj2=-3;fj2<=3;fj2++){
      ctx.strokeStyle="rgba(220,242,252,.85)";
      ctx.lineWidth=Math.max(1.1,1.9*u);ctx.lineCap="round";
      ctx.beginPath();
      ctx.arc(lks[0],lks[1]-fj2*13*u,
        (11+Math.abs(fj2)*4.4)*u*pulse2,
        Math.PI*1.1,Math.PI*1.9);ctx.stroke();
    }
  }
  /* generic neon pylons along the boulevard */
  LV.pylons.forEach(function(p){lvPylon(p,sc);});
  /* casino podium frontage accents: porte-cochere canopies +
     marquee bands at generic parcel mouths on the spine */
  [[-150,255],[30,150],[-165,55],[28,-55],[-215,-330],[25,-300]]
  .forEach(function(m,mi){
    if(!lvVisible(m[0],m[1],460))return;
    lvRectWorld(m[0],m[1],46,21,0.06,"#5c5142",
      "rgba(255,214,150,.65)",Math.max(1,1.4*sc));
    lvRectWorld(m[0],m[1],36,13,0.06,
      ["#8a5540","#4e5a68","#7a6a86"][mi%3],null);
  });
  /* generic tall tower far north: splayed legs, pod, needle */
  if(lvVisible(LV.strat.x,LV.strat.y,900)){
    var st=LV.strat,sts=toScreen(st.x,st.y);
    var sl=lvLean(st.h,sc);
    ctx.fillStyle="rgba(0,0,0,.32)";
    ctx.beginPath();
    ctx.ellipse(sts[0]+26*u,sts[1]+28*u,58*u,16*u,0.65,0,7);
    ctx.fill();
    var tx=sts[0]+sl[0]*0.45,ty=sts[1]+sl[1]*0.45;
    for(var li=0;li<3;li++){
      var la=li/3*Math.PI*2+0.5+camPhi;
      ctx.strokeStyle="rgba(40,36,44,.95)";
      ctx.lineWidth=Math.max(2,5*u);ctx.lineCap="round";
      ctx.beginPath();
      ctx.moveTo(sts[0]+Math.cos(la)*52*u,sts[1]+Math.sin(la)*52*u);
      ctx.lineTo(tx,ty);ctx.stroke();
      ctx.strokeStyle="rgba(255,214,150,.8)";
      ctx.lineWidth=Math.max(1.2,1.8*u);ctx.beginPath();
      ctx.moveTo(sts[0]+Math.cos(la)*52*u,sts[1]+Math.sin(la)*52*u);
      ctx.lineTo(tx,ty);ctx.stroke();
    }
    ctx.fillStyle="#39424e";ctx.beginPath();
    ctx.arc(tx,ty,30*u,0,7);ctx.fill();
    ctx.fillStyle="#4e5a68";ctx.beginPath();
    ctx.arc(tx-6*u,ty-6*u,20*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(255,226,170,.95)";
    ctx.lineWidth=Math.max(1.8,3*u);ctx.beginPath();
    ctx.arc(tx,ty,25*u,Math.PI*0.7,Math.PI*1.5);ctx.stroke();
    ctx.strokeStyle="#e8dcf8";ctx.lineWidth=Math.max(1.4,2.2*u);
    ctx.beginPath();ctx.moveTo(tx,ty-26*u);
    ctx.lineTo(tx,ty-46*u);ctx.stroke();
    ctx.fillStyle="#fff6da";ctx.beginPath();
    ctx.arc(tx,ty-48*u,3*u,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(tx,ty,4.6*u,0,7);ctx.fill();
  }
  /* downtown canopy vault far north */
  if(lvVisible(LV.fremont.x,LV.fremont.y,900)){
    var fr=LV.fremont;
    lvRectWorld(fr.x,fr.y,520,74,0,"#2c2438",
      "rgba(0,229,255,.75)",Math.max(1.2,2*sc));
    var cols=["#ff4081","#00e5ff","#ffea00","#e040fb","#69f0ae"];
    for(var fc=-240;fc<=240;fc+=40){
      lvRectWorld(fr.x+fc,fr.y,20,56,0,
        cols[Math.abs(fc/40)%cols.length],null);
    }
  }
  /* pyramid + beam, castle turrets, blank diamond south */
  if(lvVisible(LV.pyramid.x,LV.pyramid.y,900)){
    var py=LV.pyramid;
    lvPolyWorld([[py.x,py.y],[py.x+58,py.y+960],
      [py.x-58,py.y+960]],"rgba(255,246,200,.16)",null);
    lvPolyWorld([[py.x-150,py.y-118],[py.x+150,py.y-118],
      [py.x,py.y+150]],"#3a3230","rgba(240,214,170,.85)",
      Math.max(1.2,2.2*sc));
    lvPolyWorld([[py.x-150,py.y-118],[py.x,py.y+150],
      [py.x,py.y-118]],"rgba(255,226,170,.20)",null);
    var pys=toScreen(py.x,py.y+18);
    ctx.fillStyle="#fff6da";ctx.beginPath();
    ctx.arc(pys[0],pys[1],Math.max(2,4*u),0,7);ctx.fill();
  }
  if(lvVisible(LV.castle.x,LV.castle.y,760)){
    var ca=LV.castle;
    lvRectWorld(ca.x,ca.y,190,110,0.08,"#7a6a86",
      "rgba(240,230,250,.65)",Math.max(1,1.6*sc));
    [[-95,-55],[95,-55],[-95,55],[95,55],[0,-62],[0,62]]
    .forEach(function(o){
      var cs2=toScreen(ca.x+o[0],ca.y+o[1]);
      ctx.fillStyle="#8a7a9c";ctx.beginPath();
      ctx.arc(cs2[0],cs2[1],13*u,0,7);ctx.fill();
      ctx.strokeStyle="#e8dcf8";ctx.lineWidth=Math.max(1,1.4*u);
      ctx.stroke();
      ctx.fillStyle="#5c4a78";ctx.beginPath();
      ctx.arc(cs2[0]-3*u,cs2[1]-4*u,6*u,0,7);ctx.fill();
    });
  }
  if(lvVisible(LV.welcome.x,LV.welcome.y,620)){
    var we=LV.welcome;
    /* blank diamond in the median: form only, no copied art/text */
    lvPolyWorld([[we.x,we.y+52],[we.x+78,we.y],[we.x,we.y-52],
      [we.x-78,we.y]],"#f2ead8","#c0392b",Math.max(1.6,3*sc));
    var wes=toScreen(we.x,we.y);
    ctx.fillStyle="#ffd54f";ctx.beginPath();
    ctx.arc(wes[0],wes[1],Math.max(2,5*u),0,7);ctx.fill();
    ctx.strokeStyle="#c0392b";ctx.lineWidth=Math.max(1,1.4*u);
    ctx.stroke();
  }
}

/* ---- transit: monorail trains + Deuce double-decker + limo,
   render-only. Rotation is camPhi-ang (world y-flip). ---- */
function lvRoutePoints(street){
  var pts=[];
  EDGES.forEach(function(e){
    if(e.name!==street)return;
    pts.push(NODES[e.a]);pts.push(NODES[e.b]);
  });
  var key=street.indexOf("Boulevard")>=0?
    function(p){return p.y;}:
    function(p){return p.x;};
  pts.sort(function(p,q){return key(p)-key(q);});
  var out=[];
  pts.forEach(function(p){
    if(!out.length||Math.hypot(p.x-out[out.length-1].x,
      p.y-out[out.length-1].y)>4)out.push(p);
  });
  return out;
}
function lvPointAlong(rawPts,dist){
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
function lvFadeNear(x,y){
  if(!G||!G.player)return 0.96;
  var pd=Math.hypot(x-G.player.x,y-G.player.y);
  return pd<46?0.22+0.74*Math.max(0,(pd-24)/22):0.96;
}
function drawLasVegasGuideway(sc){
  /* Round-2 P0: the ground-layer guideway is buried under the
     extruded resort fabric, so the train read as flying over
     rooftops with no beam under it. Redraw the guideway in the
     transit layer (above buildings, below trains): cast shadow,
     concrete beam, purple band, piers with caps, station boxes.
     Elevated infrastructure must occlude roofs, not hide under. */
  var mono=lvCurve(LV.monorail,10);
  var shadow=mono.map(function(p){return [p[0]+7,p[1]-9];});
  lvLineWorld(shadow,"rgba(0,0,0,.42)",Math.max(2,10*sc));
  /* pier cross-bars first: ticks protruding both sides of the
     beam, so support reads even where the train covers it */
  mono.forEach(function(p,i){
    if(i%4||!lvVisible(p[0],p[1],240))return;
    var q=mono[Math.min(mono.length-1,i+1)];
    var dx=q[0]-p[0],dy=q[1]-p[1],dl=Math.hypot(dx,dy)||1;
    var nx=-dy/dl,ny=dx/dl;
    lvLineWorld([[p[0]-nx*8,p[1]-ny*8],[p[0]+nx*8,p[1]+ny*8]],
      "rgba(57,66,78,.95)",Math.max(1.6,2.6*sc));
  });
  lvLineWorld(mono,"#565e68",Math.max(2.4,8.6*sc));
  lvLineWorld(mono,"#9aa4ae",Math.max(1.8,6.2*sc));
  lvLineWorld(mono,"rgba(124,58,237,.95)",Math.max(1.1,1.7*sc));
  mono.forEach(function(p,i){
    if(i%4||!lvVisible(p[0],p[1],240))return;
    var s=toScreen(p[0],p[1]);
    ctx.fillStyle="rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(s[0]+7*sc,s[1]+9*sc,6*sc,2.6*sc,0.6,0,7);
    ctx.fill();
    ctx.fillStyle="#7d868f";
    ctx.beginPath();ctx.arc(s[0],s[1],Math.max(2,3.4*sc),0,7);
    ctx.fill();
    ctx.strokeStyle="#39424e";
    ctx.lineWidth=Math.max(1,1.2*sc);ctx.stroke();
    ctx.fillStyle="#c7ced6";
    ctx.beginPath();ctx.arc(s[0],s[1],Math.max(1.2,1.7*sc),0,7);
    ctx.fill();
  });
  LV.monoStations.forEach(function(st){
    if(!lvVisible(st[0],st[1],340))return;
    lvRectWorld(st[0]+7,st[1]-9,32,15,Math.PI/2,
      "rgba(0,0,0,.35)",null);
    lvRectWorld(st[0],st[1],30,13.5,Math.PI/2,"#39424e",
      "rgba(196,181,253,.95)",Math.max(1.2,1.8*sc));
    lvRectWorld(st[0],st[1],23,8,Math.PI/2,"#7c3aed",null);
    lvRectWorld(st[0],st[1],16,3.6,Math.PI/2,"#eef2f6",null);
  });
}
function drawLasVegasTransit(sc,nowMs){
  if(!isLasVegasTheme()||sc<0.5||typeof EDGES==="undefined")return;
  var t=(nowMs||performance.now())/1000;
  drawLasVegasGuideway(sc);
  /* monorail trains both directions on the east guideway:
     silver cars, purple band, no operator logo */
  [[300,1],[980,-1]].forEach(function(cfg){
    var pts=lvCurve(LV.monorail,10);
    var pos=lvPointAlong(pts,cfg[0]+t*26*cfg[1]);
    var ang=cfg[1]>0?pos.ang:pos.ang+Math.PI;
    if(!lvVisible(pos.x,pos.y,340))return;
    var s=toScreen(pos.x,pos.y);
    ctx.save();ctx.globalAlpha=lvFadeNear(pos.x,pos.y);
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
    ctx.scale(sc,sc);
    ctx.fillStyle="rgba(0,0,0,.38)";
    ctx.beginPath();ctx.ellipse(4,6,52,6.4,0,0,7);ctx.fill();
    for(var car=0;car<4;car++){
      var cx=-46+car*24;
      ctx.fillStyle="#dfe4ea";
      roundRect(cx,-5,22.5,10,2.4);ctx.fill();
      ctx.fillStyle="#7c3aed";
      ctx.fillRect(cx+0.6,-5,21.3,2.6);
      ctx.fillRect(cx+0.6,2.4,21.3,2.6);
      ctx.fillStyle="rgba(24,38,52,.92)";
      ctx.fillRect(cx+1.4,-1.5,19.7,3);
      ctx.fillStyle="#9aa4ae";
      ctx.fillRect(cx+6,-2.4,4.6,4.8);
      ctx.fillRect(cx+13,-2.4,4.6,4.8);
    }
    ctx.fillStyle="#39424e";
    roundRect(50,-3.8,4,7.6,1.6);ctx.fill();
    ctx.fillStyle="#fff7cc";
    ctx.beginPath();ctx.arc(53.2,-2,0.9,0,7);
    ctx.arc(53.2,2,0.9,0,7);ctx.fill();
    ctx.restore();
  });
  /* Deuce-style double-decker on the boulevard (generic RTC
     form: tall two-deck bus, teal/white, no logo) */
  var blvd=lvRoutePoints("South Las Vegas Boulevard");
  if(blvd.length>1){
    var pos2=lvPointAlong(blvd,180+t*10);
    var ang2=pos2.ang;
    var bx=pos2.x+Math.sin(ang2)*5,by=pos2.y-Math.cos(ang2)*5;
    if(lvVisible(bx,by,260)){
      var bs=toScreen(bx,by);
      ctx.save();ctx.globalAlpha=lvFadeNear(bx,by);
      ctx.translate(bs[0],bs[1]);ctx.rotate(camPhi-ang2);
      ctx.scale(sc,sc);
      ctx.fillStyle="rgba(0,0,0,.4)";
      ctx.beginPath();ctx.ellipse(3,4.6,20,6,0,0,7);ctx.fill();
      ctx.fillStyle="#0e7c86";
      roundRect(-18,-5.2,36,10.4,2.4);ctx.fill();
      ctx.fillStyle="#e8f6fc";
      roundRect(-16.5,-3.4,32,6.8,1.8);ctx.fill();
      ctx.fillStyle="rgba(24,38,52,.92)"; /* upper deck glass */
      ctx.fillRect(-15,-4.6,29,2);
      ctx.fillRect(-15,2.6,29,2);
      ctx.fillStyle="#0e7c86"; /* stair tower band */
      ctx.fillRect(8,-3.4,4,6.8);
      ctx.fillStyle="#facc15"; /* route board */
      ctx.fillRect(14.6,-3.6,3.4,7.2);
      ctx.fillStyle="#fff7cc";
      ctx.beginPath();ctx.arc(17.8,-2.8,0.9,0,7);
      ctx.arc(17.8,2.8,0.9,0,7);ctx.fill();
      ctx.restore();
    }
  }
  /* stretch limo on Flamingo: long black sedan, chrome band */
  var flam=lvRoutePoints("East Flamingo Road");
  if(flam.length>1){
    var pos3=lvPointAlong(flam,90+t*12);
    var ang3=pos3.ang;
    var lx=pos3.x+Math.sin(ang3)*4.6,ly=pos3.y-Math.cos(ang3)*4.6;
    if(lvVisible(lx,ly,240)){
      var ls2=toScreen(lx,ly);
      ctx.save();ctx.globalAlpha=lvFadeNear(lx,ly);
      ctx.translate(ls2[0],ls2[1]);ctx.rotate(camPhi-ang3);
      ctx.scale(sc,sc);
      ctx.fillStyle="rgba(0,0,0,.4)";
      ctx.beginPath();ctx.ellipse(2.6,3.6,17,4.6,0,0,7);ctx.fill();
      ctx.fillStyle="#101318";
      roundRect(-16,-4,32,8,2.6);ctx.fill();
      ctx.fillStyle="rgba(200,220,240,.85)";
      ctx.fillRect(-15,-4,30,1.1);ctx.fillRect(-15,2.9,30,1.1);
      ctx.fillStyle="#1c2431";
      roundRect(-9,-3.1,15,6.2,2);ctx.fill();
      ctx.fillStyle="rgba(150,200,240,.5)";
      ctx.fillRect(-8,-2.2,13,1.4);ctx.fillRect(-8,0.8,13,1.4);
      ctx.fillStyle="#fff7cc";
      ctx.beginPath();ctx.arc(15.6,-2.4,0.85,0,7);
      ctx.arc(15.6,2.4,0.85,0,7);ctx.fill();
      ctx.restore();
    }
  }
}

/* ---- US signs (MUTCD + Nevada supplement): SPEED LIMIT 35 mph
   regulatory, backlit green street-name box with block plaque,
   green guide sign, monorail flag, bus stop. Blades/signals/
   one-way/no-entry/STOP from shared furniture. ---- */
function lvSignAt(x,y,paint,u){
  var s=toScreen(x,y);
  if(s[0]<-120||s[0]>W+120||s[1]<-120||s[1]>H+120)return;
  ctx.save();ctx.translate(s[0],s[1]);paint(u);ctx.restore();
}
function paintSpeedLimit35(u){
  signPost(u,21*u);
  ctx.fillStyle="rgba(0,0,0,.4)";
  roundRect(-11*u+1.4*u,-17*u+1.8*u,22*u,34*u,2*u);ctx.fill();
  ctx.fillStyle="#f6f7f8";
  roundRect(-11*u,-17*u,22*u,34*u,2*u);ctx.fill();
  ctx.strokeStyle="#14181e";ctx.lineWidth=1.5*u;
  roundRect(-11*u,-17*u,22*u,34*u,2*u);ctx.stroke();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+(5.6*u)+"px system-ui";
  ctx.fillText("SPEED",0,-11.5*u);
  ctx.fillText("LIMIT",0,-5.8*u);
  ctx.font="900 "+(13.5*u)+"px system-ui";
  ctx.fillText("35",0,4.6*u);
  ctx.font="800 "+(5.2*u)+"px system-ui";
  ctx.fillText("MPH",0,12.8*u);
}
function paintLvNameBox(u,text,block){
  /* backlit street-name box on the mast arm: white on green,
     separate block-number plaque below (RTC/Clark County) */
  var w=Math.max(56*u,(text.length*6.6+20)*u),h=15*u;
  signPost(u,22*u);
  ctx.fillStyle="rgba(255,240,190,.28)"; /* backlit halo */
  roundRect(-w/2-3*u,-h/2-3*u,w+6*u,h+6*u,4*u);ctx.fill();
  ctx.fillStyle="#0d5c3f";
  roundRect(-w/2,-h/2,w,h,2.5*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.4*u;
  roundRect(-w/2+1.1*u,-h/2+1.1*u,w-2.2*u,h-2.2*u,1.8*u);
  ctx.stroke();
  ctx.fillStyle="#f4faf6";
  ctx.font="800 "+(9*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText(text,0,0.5*u);
  ctx.fillStyle="#0d5c3f";
  roundRect(-13*u,h/2+2*u,26*u,10*u,2*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.1*u;
  roundRect(-13*u,h/2+2*u,26*u,10*u,2*u);ctx.stroke();
  ctx.fillStyle="#f4faf6";
  ctx.font="800 "+(7*u)+"px system-ui";
  ctx.fillText(block,0,h/2+7.2*u);
}
function paintLvGuide(u,text){
  var w=Math.max(58*u,(text.length*6.8+26)*u),h=20*u;
  signPost(u,21*u);
  ctx.fillStyle="rgba(0,0,0,.4)";
  roundRect(-w/2+1.6*u,-h/2+2*u,w,h,2.5*u);ctx.fill();
  ctx.fillStyle="#0d5c3f";
  roundRect(-w/2,-h/2,w,h,2.5*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.3*u;
  roundRect(-w/2+1.1*u,-h/2+1.1*u,w-2.2*u,h-2.2*u,1.8*u);
  ctx.stroke();
  ctx.fillStyle="#f4faf6";
  ctx.font="800 "+(9.5*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText(text+" \u2192",0,0.5*u);
}
function paintMonorailFlag(u){
  signPost(u,19*u);
  ctx.fillStyle="#241243";
  roundRect(-9*u,-13*u,18*u,24*u,3*u);ctx.fill();
  ctx.strokeStyle="#c4b5fd";ctx.lineWidth=1.4*u;
  roundRect(-9*u,-13*u,18*u,24*u,3*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="900 "+(12*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("M",0,-4.5*u);
  ctx.fillStyle="#7c3aed";ctx.fillRect(-6*u,2.6*u,12*u,3*u);
  ctx.fillStyle="#e8dcf8";ctx.font="800 "+(4.6*u)+"px system-ui";
  ctx.fillText("MONO",0,8.6*u);
}
function paintLvBusStop(u){
  signPost(u,19*u);
  ctx.fillStyle="#0e7c86";
  roundRect(-9*u,-13*u,18*u,24*u,3*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.4*u;
  roundRect(-9*u,-13*u,18*u,24*u,3*u);ctx.stroke();
  ctx.fillStyle="#fff";
  roundRect(-6*u,-8*u,12*u,8*u,1.6*u);ctx.fill();
  ctx.fillStyle="#0e7c86";ctx.fillRect(-6*u,-4.4*u,12*u,1.8*u);
  ctx.fillStyle="#fff";ctx.font="900 "+(6.4*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("BUS",0,5.4*u);
}
/* ---- kerbside street detail (Seattle-parity furniture layer):
   date palms, xeriscape planters, bollards, twin-arm arterial lamps, shelters.
   Deterministic hash placement along graph edges, culled to the
   view, capped per frame; no shadowBlur, no gradients. Drawn in
   the signs pass (over buildings, under cone/cars) so it reads
   at gameplay and district zoom alike. ---- */
function lvCanopy(s,u,h){
  var pal=["#2e7d46", "#256b3a", "#3d8a52"];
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
function drawLasVegasStreetDetail(sc,viewR){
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
      if(lvOnGreen(x,y))continue;
      var s=toScreen(x,y);
      if(s[0]<-46||s[0]>W+46||s[1]<-46||s[1]>H+46)continue;
      budget--;
      if(h<0.46){ /* street tree */
      lvPalm(x,y,sc*0.62,e.i*7+Math.floor(d));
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
        ctx.fillStyle="#ffe2b0";ctx.beginPath();
        ctx.arc(arm[0],arm[1]-8.6*u,1.7*u,0,7);ctx.fill();
      }else if(h<0.74){ /* planter with shrubs */
        ctx.fillStyle="#4c4238";
        ctx.fillRect(s[0]-5.4*u,s[1]-2.2*u,10.8*u,4.4*u);
        for(var pi2=0;pi2<4;pi2++){
          ctx.fillStyle=pi2%2?"#256b3a":"#2e7d46";
          ctx.beginPath();
          ctx.arc(s[0]-4*u+pi2*2.7*u,s[1]-2.6*u,2.1*u,0,7);
          ctx.fill();}
      }else{
      if(h<0.55){ /* xeriscape planter: gravel + agave rosette */
        ctx.fillStyle="#8a7a5e";ctx.beginPath();
        ctx.ellipse(s[0],s[1],6*u,3.6*u,0,0,7);ctx.fill();
        ctx.strokeStyle="#4a8a6a";ctx.lineWidth=Math.max(1,0.9*u);
        for(var ai=0;ai<7;ai++){var aa=ai/7*Math.PI*2;
          ctx.beginPath();ctx.moveTo(s[0],s[1]);
          ctx.lineTo(s[0]+Math.cos(aa)*4.4*u,s[1]+Math.sin(aa)*3*u);
          ctx.stroke();}
      }else if(h<0.8){ /* bollard row */
        ctx.fillStyle="rgba(220,226,234,.95)";
        for(var bo=-1;bo<=1;bo++){ctx.beginPath();
          ctx.arc(s[0]+bo*4*u,s[1],1.3*u,0,7);ctx.fill();}
      }else{ /* news rack */
        ctx.fillStyle="#3a4a5a";
        ctx.fillRect(s[0]-3*u,s[1]-2.4*u,6*u,4.8*u);
        ctx.fillStyle="#ff4081";
        ctx.fillRect(s[0]-3*u,s[1]-2.4*u,6*u,1.4*u);
      }
      }
    }
  });
}
/* Boulevard median fence + bollards (jaywalk barrier) and
   resort-entry planters along the Strip spine near camera. */
function drawLasVegasLandmarkDetail(sc,viewR){
  var spine=lvCurve(LV.strip,10);
  for(var i=1;i<spine.length;i++){
    var a=spine[i-1],b=spine[i];
    if(Math.hypot((a[0]+b[0])/2-cam.x,(a[1]+b[1])/2-cam.y)>
      viewR+120)continue;
    lvLineWorld([a,b],"rgba(205,214,226,.5)",
      Math.max(1,1.1*sc));
    var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;
    for(var d=10;d<L;d+=17){
      var bx=a[0]+dx/L*d,by=a[1]+dy/L*d;
      var s=toScreen(bx,by);
      ctx.fillStyle="rgba(228,234,242,.95)";ctx.beginPath();
      ctx.arc(s[0],s[1],Math.max(1.2,1.15*sc),0,7);ctx.fill();
      if(Math.floor(d/17)%4===0){
        lvRectWorld(bx+24,by,20,6,Math.atan2(dy,dx),
          "#5a4c38","rgba(255,225,180,.4)",Math.max(1,sc*0.7));
        lvPalm(bx+24,by,sc*0.55,Math.floor(by));
      }
    }
  }
}
function drawLasVegasSigns(sc,viewR){
  if(!isLasVegasTheme()||typeof EDGES==="undefined")return;
  drawLasVegasStreetDetail(sc,viewR);
  drawLasVegasLandmarkDetail(sc,viewR);
  /* readable cull (Delhi R2 lesson): nothing below street
     scale, fewer signs, larger faces, never on lake/pool/green */
  if(sc<1.25)return;
  var u=Math.max(0.68,Math.min(0.95,sc/2.9));
  var guides=["I-15","AIRPORT","DOWNTOWN","CONVENTION"];
  var names={"South Las Vegas Boulevard":["LAS VEGAS BLVD","3600"],
    "East Flamingo Road":["FLAMINGO RD","100"],
    "Sands Avenue":["SANDS AVE","3300"],
    "Spring Mountain Road":["SPRING MTN RD","3200"],
    "East Harmon Avenue":["HARMON AVE","3700"],
    "Koval Lane":["KOVAL LN","3600"]};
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
      if(lvOnGreen(x,y))return;
      lvSignAt(x,y,paint,u);
    }
    if(e.name==="South Las Vegas Boulevard"&&e.i%3===0&&L>80)
      place(0.35,1,paintSpeedLimit35);
    if(major&&e.i%8===4&&L>110)
      place(0.55,-1,function(uu){
        paintLvGuide(uu,guides[e.i%guides.length]);});
    if(names[e.name]&&e.i%3===1&&L>90)
      place(0.5,1,function(uu){
        paintLvNameBox(uu,names[e.name][0],names[e.name][1]);});
    if(e.name==="Koval Lane"&&e.i%3===0&&L>80)
      place(0.45,-1,paintMonorailFlag);
    if(LV.busStreets.indexOf(e.name)>=0&&e.i%4===2&&L>80)
      place(0.7,-1,paintLvBusStop);
    if(major&&e.i%9===6&&L>100)place(0.62,1,paintParking);
  });
}

/* ---- validator / evidence info ---- */
function validateLasVegasAssets(){
  var errors=[];
  if(!currentMap||currentMap.id!=="las-vegas-strip")
    return {ok:false,errors:["not Las Vegas"]};
  if(!currentMap.introZoom)errors.push("introZoom off");
  if(LV.sphere.h!==112)errors.push("Sphere height not 112");
  if(LV.strat.h!==350)errors.push("tower height not 350");
  if(LV.sphere.x<=lvStripX(LV.sphere.y))
    errors.push("Sphere not east of the Strip");
  if(LV.lake.x>=lvStripX(LV.lake.y))
    errors.push("fountain lake not west of the Strip");
  if(LV.parisTower.x<=lvStripX(LV.parisTower.y))
    errors.push("tower replica not east opposite the lake");
  if(LV.wheel.x<=lvStripX(LV.wheel.y))
    errors.push("wheel not east of the Strip");
  if(LV.strat.y<1500)errors.push("tower not north backdrop");
  if(Math.hypot(LV.strat.x,LV.strat.y)<1500)
    errors.push("tower shrunk onto the graph");
  if(LV.fremont.y<=LV.strat.y)
    errors.push("downtown canopy not beyond the tower");
  if(LV.pyramid.y>-800||LV.welcome.y>-1000)
    errors.push("pyramid/welcome not south backdrop");
  LV.monorail.forEach(function(p){
    if(p[0]<=lvStripX(p[1]))
      errors.push("monorail guideway not east of the Strip");
  });
  var generic=["CASINO","HOTEL","SHOW","DINING","STARS"];
  LV.pylons.forEach(function(p){
    if(generic.indexOf(p.word)<0)
      errors.push("non-generic pylon word "+p.word);
  });
  if(!lvOnGreen(LV.lake.x,LV.lake.y))
    errors.push("sign cull misses the lake");
  if(lvOnGreen(lvStripX(0),0))
    errors.push("sign cull blocks the boulevard");
  var busPts=lvRoutePoints("South Las Vegas Boulevard");
  if(busPts.length<3)errors.push("bus route points "+busPts.length);
  var mb=Math.ceil(2800*0.22)*Math.ceil(5100*0.22)*4/1048576;
  if(mb>64)errors.push("backdrop over budget "+mb);
  /* Caption pill, honest screen space (round-2 P0: the old
     capY formula passed while the welcome diamond rendered
     under the pill). Reference 390x844: fit scale with the
     1.015 hold push, pill top at screen y740, anchor 422.
     Every southern landmark's south extent must clear the
     pill top by >=120m (~19px) of desert. */
  var fit=Math.min(390/LV.frame.w,844/LV.frame.h)*1.015;
  var capTopY=LV.frame.y-(740-422)/fit;
  [[LV.welcome,52],[LV.pyramid,118],[LV.castle,62],
   [LV.airport,60]].forEach(function(pair){
    if(pair[0].y-pair[1]<capTopY+120)
      errors.push("landmark under caption pill");
  });
  /* intro framing: tower north, pyramid south, sphere east */
  var fy1=LV.frame.y+LV.frame.h/2,fy0=LV.frame.y-LV.frame.h/2;
  if(LV.fremont.y+120>fy1)errors.push("canopy cropped by frame");
  if(LV.welcome.y-80<fy0)errors.push("welcome cropped by frame");
  var fx1=LV.frame.x+LV.frame.w/2;
  if(LV.sphere.x+LV.sphere.r>fx1)errors.push("Sphere cropped");
  return {ok:errors.length===0,errors:errors,
    busPoints:busPts.length,backdropMB:Math.round(mb*10)/10,
    frame:LV.frame,district:lvDistrict(lvStripX(0),0),
    stratFromGraphM:Math.round(Math.hypot(LV.strat.x,LV.strat.y))};
}
function lasVegasTransitPositions(nowMs){
  var t=(nowMs||performance.now())/1000,out=[];
  var mono=lvPointAlong(lvCurve(LV.monorail,10),300+t*26);
  out.push({kind:"monorail",x:Math.round(mono.x),
    y:Math.round(mono.y)});
  var pts=lvRoutePoints("South Las Vegas Boulevard");
  if(pts.length>1){
    var bus=lvPointAlong(pts,180+t*10);
    out.push({kind:"deuce",x:Math.round(bus.x),
      y:Math.round(bus.y)});
  }
  var flam=lvRoutePoints("East Flamingo Road");
  if(flam.length>1){
    var limo=lvPointAlong(flam,90+t*12);
    out.push({kind:"limo",x:Math.round(limo.x),
      y:Math.round(limo.y)});
  }
  return out;
}
function lasVegasInfo(){
  return {backdropReady:!!lvBackdrop,
    transit:lasVegasTransitPositions(),
    bake:{slices:lvBakeStats.slices,
      maxSliceMs:Math.round(lvBakeStats.maxSliceMs*10)/10,
      done:lvBakeStats.done,mb:lvBakeStats.mb,
      maxLabel:lvBakeStats.maxLabel||null},
    validate:validateLasVegasAssets()};
}
