"use strict";
/* =====================================================================
   MODULE 7g · CHENNAI CITY ASSETS (city 5/13, Bengaluru template)
   Original procedural art only: no police/operator logos or crests,
   no satellite tiles. Map geometry is the OSM-derived Anna Salai
   graph in 01-maps-themes.js (attribution in map data).
   Pattern (07c-07f): one module like this (constants in the map's
   metre frame, backdrop bake, coast/metro, landmark scene, transit,
   signs, validator) plus small named hooks in 07-render.js and
   introZoom:true on the map object.
   Geography is stylised-compressed: Anna Salai graph at origin,
   Bay of Bengal + Marina Beach arc east, Chennai Central + Ripon
   Building north-east backdrop, Fort St George on the coast,
   Marina lighthouse south-east on the shore (never inland on
   Anna Salai, ASSETS-CHENNAI P0), Kapaleeshwarar gopuram south.
   In-graph: LIC slab, Thousand Lights domes/minarets, Spencer
   podium, Indo-Saracenic heritage frontage. MRTS elevated line
   rides the coast, Metro Blue follows Anna Salai, Metro Green
   runs west; all render-only. Landmarks paint opaque at every
   zoom on their true site; no POI labels, no target-ring domes.
   Player: yellow-black auto, black canopy (city zone colours).
   Police: Greater Chennai Police white SUV, red/blue accents,
   matte-black side wrap, generic 112 + Tamil glyph bar, no crest.
   Seam LOD feather is wired from the start (Delhi/Bengaluru
   rectangle lesson): detail-layer alpha cross-fade, 128m bake
   feather, ground/cell/apron/fabric tones matched to this plate.
   ===================================================================== */
var CHE={
  anna:{x:0,y:80},
  lic:{x:158,y:338,h:54},
  thousand:{x:-185,y:-82},
  spencer:{x:-138,y:28},
  heritage:{x:128,y:168},
  central:{x:760,y:1880},
  ripon:{x:480,y:1760},
  fort:{x:1080,y:1420},
  lighthouse:{x:1130,y:-820,h:46},
  kapalee:{x:620,y:-1260},
  /* frame bottom is fabric/sea only so the CHENNAI caption pill
     never covers a landmark (Mumbai/Delhi/Bengaluru lesson) */
  frame:{x:430,y:250,w:2550,h:4550},
  /* Marina shoreline arc, north harbour to south: the Bay of
     Bengal is east of this line, wide sand west of it */
  shore:[[960,2700],[1000,2050],[1100,1450],[1220,750],
    [1270,50],[1230,-650],[1150,-1350],[1070,-2050],[1030,-2700]],
  cooum:[[-1400,1500],[-700,1420],[-100,1500],[450,1380],
    [850,1280],[1120,1330]],
  parks:[
    {id:"marinaGreen",x:900,y:-250,rx:150,ry:420},
    {id:"islandGrounds",x:620,y:1180,rx:240,ry:180},
    {id:"semmozhi",x:-620,y:-520,rx:200,ry:150},
    {id:"guindy",x:-780,y:-1500,rx:340,ry:300}],
  /* MRTS elevated coastal line + Metro Blue (Anna Salai) +
     Metro Green (west), render-only graph edges */
  mrts:[[900,2400],[850,1550],[895,720],[955,0],[935,-820],
    [875,-1520],[815,-2250]],
  metroBlue:[[-1500,-1180],[-900,-660],[-559,-243],[-213,76],
    [67,303],[297,488],[520,860],[690,1320],[760,1880],
    [820,2450]],
  metroGreen:[[760,1880],[290,1500],[-210,1090],[-600,480],
    [-800,-220],[-950,-1020],[-1060,-1950]],
  busStreets:["Anna Salai (Mount Road)","Peters Road",
    "General Patters Road"]
};
function isChennaiTheme(){
  return !!(currentTheme&&currentTheme.id==="chennai");
}
function cheShoreX(y){
  var s=CHE.shore;
  if(y>=s[0][1])return s[0][0];
  for(var i=1;i<s.length;i++){
    if(y>=s[i][1]){
      var f=(y-s[i][1])/(s[i-1][1]-s[i][1]);
      return s[i][0]+(s[i-1][0]-s[i][0])*f;
    }
  }
  return s[s.length-1][0];
}
function cheInSea(x,y,pad){return x>cheShoreX(y)+(pad||0);}
function cheOnSand(x,y){
  var sx=cheShoreX(y);
  return x>sx-185&&x<=sx;
}
function cheInEllipse(x,y,e,pad){
  var rx=e.rx+(pad||0),ry=e.ry+(pad||0);
  var dx=(x-e.x)/rx,dy=(y-e.y)/ry;
  return dx*dx+dy*dy<1;
}
function cheInPark(x,y,pad){
  return CHE.parks.some(function(p){
    return cheInEllipse(x,y,p,pad);});
}
/* Signs never sit on Marina sand, the sea or park green
   (Mumbai cull lesson, Chennai coast edition). */
function cheOnGreen(x,y){
  return cheInSea(x,y,-160)||cheInPark(x,y,10);
}
function cheDistrict(x,y){
  /* Anna Salai diagonal band: line through (-430,-104)-(297,488) */
  var dAnna=Math.abs(0.63*(x+430)-0.78*(y+104));
  if(dAnna<170&&y>-420&&y<760)return "anna";
  if(x>330&&y<420)return "triplicane";
  if(y>900)return "egmore";
  if(x<-260)return "royapettah";
  if(y<-620)return "south";
  return "residential";
}
function cheArchetypeDistrict(x,y){
  var d=cheDistrict(x,y);
  if(d==="anna")return "downtown";
  if(d==="egmore")return "waterfront";
  if(d==="royapettah")return "pioneer";
  return "belltown";
}
function cheVisible(x,y,pad){
  var s=toScreen(x,y);
  return s[0]>-pad&&s[0]<W+pad&&s[1]>-pad&&s[1]<H+pad;
}
function chePolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
}
function cheLineWorld(pts,color,lw,dash){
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
function cheRectWorld(cx,cy,w,h,ang,fill,stroke,lw){
  var c=Math.cos(ang||0),s=Math.sin(ang||0),pts=[];
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){
    pts.push([cx+(q[0]*w/2)*c-(q[1]*h/2)*s,
      cy+(q[0]*w/2)*s+(q[1]*h/2)*c]);
  });
  chePolyWorld(pts,fill,stroke,lw);
  return pts;
}
function cheCurve(pts,steps){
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
function cheBlobPts(e,seed){
  var pts=[],n=26;
  for(var i=0;i<n;i++){
    var a=i/n*Math.PI*2;
    var w=0.82+detailHash(seed+i*7,seed*3+i)*0.36;
    pts.push([e.x+Math.cos(a)*e.rx*w,e.y+Math.sin(a)*e.ry*w]);
  }
  return pts;
}

/* ---- whole-city backdrop plate (bake once, LOD fade) ---- */
var cheBackdrop=null,cheBakeJob=null;
var cheBakeStats={slices:0,maxSliceMs:0,done:false,mb:0};
function* buildChennaiBackdropGen(){
  var minX=-1150,maxX=2150,minY=-2450,maxY=2850,k=0.24;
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
  /* coastal land base: warm dust grey, matched by the detail
     layer ground tone in 07-render (seam tone match) */
  var lg=g.createLinearGradient(0,0,c.width,c.height);
  lg.addColorStop(0,"#4e4a3e");lg.addColorStop(0.55,"#4a463c");
  lg.addColorStop(1,"#443f36");
  g.fillStyle=lg;g.fillRect(0,0,c.width,c.height);
  yield "land";
  for(var pi=0;pi<52;pi++){
    var ph=hash(pi*47,23),py2=-2300+ph*5000;
    var px2=-1050+hash(pi,67)*2000;
    if(cheInSea(px2,py2,-60))continue;
    g.fillStyle=ph>0.5?"rgba(150,132,100,.13)":"rgba(52,64,50,.15)";
    g.beginPath();
    g.ellipse(X(px2),Y(py2),(170+ph*300)*k,(120+ph*220)*k,
      ph*2.4,0,7);g.fill();
  }
  yield "tone patches";
  /* parks: Marina green, Island Grounds, Semmozhi, Guindy */
  CHE.parks.forEach(function(gr,gi){
    path(cheBlobPts(gr,gi*13+5));g.closePath();
    g.fillStyle="rgba(38,82,48,.75)";g.fill();
    path(cheBlobPts({x:gr.x,y:gr.y,rx:gr.rx*0.72,ry:gr.ry*0.72},
      gi*29+7));g.closePath();
    g.fillStyle="rgba(48,100,58,.6)";g.fill();
  });
  yield "parks";
  /* district fabric: jittered pos/size/angle, merged doubles,
     gaps; tone by district. Rain-tree canopy dots throughout.
     Never in the sea, on Marina sand, or over landmark sites. */
  var roofs={anna:["#a89a86","#b5a58e","#9a8c74"],
    triplicane:["#9a7a62","#a8886c","#8c6c54"],
    egmore:["#a3947c","#b0a088","#94866e"],
    royapettah:["#96866e","#a08e72","#86765e"],
    south:["#8d9484","#9aa092","#7e887a"],
    residential:["#9a8c74","#a89a86","#8d8070","#b0a088"]};
  var distAng={anna:0.99,triplicane:0.15,egmore:-0.2,
    royapettah:0.4,south:-0.35,residential:0.65};
  var clearings=[CHE.central,CHE.ripon,CHE.fort,CHE.lighthouse,
    CHE.kapalee,CHE.lic,CHE.thousand];
  for(var bx=-1100;bx<1250;bx+=33){
    for(var by=-2400;by<2800;by+=33){
      if(((by+2400)/33)%6===0)yield "fabric";
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var wx=bx+(hh-0.5)*56,wy=by+(h2-0.5)*56;
      if(cheInSea(wx,wy,-170)||cheInPark(wx,wy,6))continue;
      if(hh<0.07)continue;
      if(Math.hypot(wx-CHE.anna.x,wy-CHE.anna.y)<250)continue;
      var blocked=false;
      for(var ci=0;ci<clearings.length;ci++){
        if(Math.hypot(wx-clearings[ci].x,
           wy-clearings[ci].y)<165){blocked=true;break;}
      }
      if(blocked)continue;
      var dist=cheDistrict(wx,wy);
      if(hh>0.68||(dist==="south"&&hh>0.52)){
        g.fillStyle=hh>0.9?"rgba(76,138,80,.7)":
          "rgba(46,98,56,.7)";
        g.beginPath();g.arc(X(wx),Y(wy),(8+h2*9)*k,0,7);g.fill();
        g.fillStyle="rgba(150,210,150,.32)";
        g.beginPath();
        g.arc(X(wx-4),Y(wy+4),(4+h2*5)*k,0,7);g.fill();
        if(hh<0.82)continue;
      }
      var pal=roofs[dist]||roofs.residential;
      var bw=(15+h2*27+(hh>0.88?20:0))*k;
      var bh=(13+hh*25+(h2>0.9?18:0))*k;
      g.save();
      g.translate(X(wx),Y(wy));
      g.rotate((distAng[dist]||0)+(hh-0.5)*0.6);
      g.globalAlpha=0.36+h2*0.4;
      g.fillStyle=pal[Math.floor(hh*pal.length*3)%pal.length];
      g.fillRect(-bw/2,-bh/2,bw,bh);
      g.globalAlpha=1;
      if(hh>0.58){
        g.fillStyle="rgba(255,226,165,"+(0.05+hh*0.08)+")";
        g.fillRect(-bw/4,-bh/4,bw/3.4,bh/3.4);
      }
      g.restore();
    }
    yield "fabric";
  }
  yield "fabric done";
  /* Cooum river to the sea at the Fort */
  var cooum=cheCurve(CHE.cooum,14);
  path(cooum);g.strokeStyle="#2c5238";g.lineWidth=44*k;
  g.lineCap="round";g.stroke();
  path(cooum);g.strokeStyle="#14425e";g.lineWidth=30*k;g.stroke();
  path(cooum);g.strokeStyle="rgba(205,235,250,.35)";
  g.lineWidth=2*k;g.stroke();
  yield "cooum";
  /* Marina sand band + Bay of Bengal: the arc is the identity.
     Sand first (wide, pale), then sea east of the shore line,
     foam ticks along the waterline, promenade lamps west. */
  var shore=cheCurve(CHE.shore,16);
  var sandPts=shore.map(function(p){return [p[0]-185,p[1]];})
    .concat(shore.slice().reverse());
  path(sandPts);g.closePath();
  var sg=g.createLinearGradient(X(850),0,X(1300),0);
  sg.addColorStop(0,"#8a7a5c");sg.addColorStop(1,"#c9b088");
  g.fillStyle=sg;g.fill();
  var seaPts=shore.concat([[maxX+200,-2700],[maxX+200,2900]]);
  path(seaPts);g.closePath();
  var wg=g.createLinearGradient(X(950),0,X(2150),0);
  wg.addColorStop(0,"#17506e");wg.addColorStop(0.5,"#0f3d5c");
  wg.addColorStop(1,"#0a2c46");
  g.fillStyle=wg;g.fill();
  path(shore);g.strokeStyle="rgba(220,242,252,.75)";
  g.lineWidth=4*k;g.lineJoin="round";g.stroke();
  shore.forEach(function(p,i){
    if(i%2)return;
    g.fillStyle="rgba(235,248,255,.55)";
    g.beginPath();
    g.ellipse(X(p[0]+26),Y(p[1]),(30+hash(i,7)*36)*k,5*k,0.5,0,7);
    g.fill();
    g.fillStyle="rgba(255,226,165,.9)"; /* promenade lamps */
    g.beginPath();g.arc(X(p[0]-205),Y(p[1]),4.2*k,0,7);g.fill();
  });
  yield "marina arc";
  /* arterials: Anna Salai diagonal, Kamarajar promenade arc,
     Poonamallee west, GST south-west, ECR south-east */
  [[[-1500,-1180],[-559,-243],[67,303],[297,488],[690,1320],
    [760,1880]],
   [[-300,1900],[-900,1500],[-1400,1200]],
   [[-559,-243],[-950,-900],[-1300,-1700]],
   [[620,-1260],[500,-1900],[420,-2600]]]
  .forEach(function(r){
    path(cheCurve(r,12));g.strokeStyle="#55504a";
    g.lineWidth=24*k;g.lineCap="round";g.stroke();
    path(cheCurve(r,12));g.strokeStyle="rgba(240,240,230,.3)";
    g.lineWidth=1.6*k;g.setLineDash([8*k,8*k]);g.stroke();
    g.setLineDash([]);
  });
  var prom=shore.map(function(p){return [p[0]-225,p[1]];});
  path(prom);g.strokeStyle="rgba(255,190,110,.16)";
  g.lineWidth=54*k;g.lineJoin="round";g.stroke();
  path(prom);g.strokeStyle="#55504a";g.lineWidth=24*k;g.stroke();
  path(prom);g.strokeStyle="rgba(240,240,230,.35)";
  g.lineWidth=1.6*k;g.setLineDash([9*k,9*k]);g.stroke();
  g.setLineDash([]);
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b],major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#5c574e":"#4e4a42";
      g.lineWidth=(major?25:18)*k;g.lineCap="round";g.stroke();
    });
  }
  yield "roads";
  /* MRTS + metro graph edges (render-only) + station dots */
  [[CHE.mrts,"#2e8b57"],[CHE.metroBlue,"#1d6fb8"],
   [CHE.metroGreen,"#1f9d55"]]
  .forEach(function(ml){
    var pts=cheCurve(ml[0],10);
    path(pts);g.strokeStyle="rgba(0,0,0,.45)";
    g.lineWidth=13*k;g.lineCap="round";g.stroke();
    path(pts);g.strokeStyle=ml[1];g.lineWidth=6.5*k;g.stroke();
    pts.forEach(function(p,i){
      if(i%4)return;
      disc(p[0],p[1],11,"#eef2f6",ml[1]);
    });
  });
  disc(CHE.central.x,CHE.central.y,17,"#ffffff","#22262e");
  yield "transit edges";
  /* landmark plans (in scene, never markers) */
  /* Chennai Central: long red-brick headhouse, clock tower,
     trainshed roof arcs behind, platform lines east */
  var ce=CHE.central;
  g.fillStyle="#6e4636";
  g.fillRect(X(ce.x-130),Y(ce.y+42),260*k,84*k);
  g.fillStyle="#8a5540";
  g.fillRect(X(ce.x-118),Y(ce.y+34),236*k,68*k);
  g.strokeStyle="rgba(240,214,190,.6)";g.lineWidth=2*k;
  g.strokeRect(X(ce.x-118),Y(ce.y+34),236*k,68*k);
  for(var cw=-100;cw<=100;cw+=20){
    g.fillStyle="rgba(52,30,22,.55)";
    g.fillRect(X(ce.x+cw),Y(ce.y+26),9*k,52*k);
  }
  g.fillStyle="#a06850"; /* clock tower block, centre */
  g.fillRect(X(ce.x-24),Y(ce.y+30),48*k,60*k);
  disc(ce.x,ce.y,13,"#f2e8d8","#6e4636");
  g.strokeStyle="#3a2a22";g.lineWidth=2.4*k;g.lineCap="round";
  g.beginPath();g.moveTo(X(ce.x),Y(ce.y));
  g.lineTo(X(ce.x),Y(ce.y+9));g.moveTo(X(ce.x),Y(ce.y));
  g.lineTo(X(ce.x+7),Y(ce.y-3));g.stroke();
  [[-88,-46],[88,-46],[-88,46],[88,46]].forEach(function(o){
    disc(ce.x+o[0],ce.y+o[1],10,"#c9a888","#e8d8b8");
  });
  for(var tp=0;tp<5;tp++){ /* platform lines north */
    g.strokeStyle="rgba(220,230,240,.5)";g.lineWidth=3*k;
    g.beginPath();
    g.moveTo(X(ce.x-90+tp*45),Y(ce.y+52));
    g.lineTo(X(ce.x-70+tp*45),Y(ce.y+210));g.stroke();
  }
  /* Ripon Building: white Indo-Saracenic block west of Central,
     central clock tower, corner domes, courtyard */
  var rp=CHE.ripon;
  g.fillStyle="#3d5a40";
  g.fillRect(X(rp.x-120),Y(rp.y+80),240*k,160*k);
  g.fillStyle="#ddd5c2";
  g.fillRect(X(rp.x-92),Y(rp.y+46),184*k,92*k);
  g.strokeStyle="rgba(120,104,80,.7)";g.lineWidth=2*k;
  g.strokeRect(X(rp.x-92),Y(rp.y+46),184*k,92*k);
  g.fillStyle="#2f5c3a";
  g.fillRect(X(rp.x-46),Y(rp.y+24),92*k,48*k);
  g.fillStyle="#efe8d8";
  g.fillRect(X(rp.x-20),Y(rp.y+26),40*k,52*k);
  disc(rp.x,rp.y,12,"#f8f2e2","#8a7a5c");
  g.strokeStyle="#4a3d2c";g.lineWidth=2.2*k;
  g.beginPath();g.moveTo(X(rp.x),Y(rp.y));
  g.lineTo(X(rp.x),Y(rp.y+8));g.moveTo(X(rp.x),Y(rp.y));
  g.lineTo(X(rp.x-6),Y(rp.y-3));g.stroke();
  [[-92,-46],[92,-46],[-92,46],[92,46]].forEach(function(o){
    disc(rp.x+o[0],rp.y+o[1],11,"#cbb896","#e8d8b8");
  });
  yield "central ripon";
  /* Fort St George: star-fort walls on the coast, bastions,
     parade green inside. Plan form, no emblem. */
  var ft=CHE.fort,fortPts=[];
  for(var fi=0;fi<10;fi++){
    var fa=fi/10*Math.PI*2+0.3;
    var fr=fi%2?118:152;
    fortPts.push([ft.x+Math.cos(fa)*fr,ft.y+Math.sin(fa)*fr*0.82]);
  }
  path(fortPts);g.closePath();
  g.fillStyle="#7a6c58";g.fill();
  g.strokeStyle="rgba(240,230,210,.65)";g.lineWidth=3*k;g.stroke();
  path(fortPts.map(function(p){
    return [ft.x+(p[0]-ft.x)*0.78,ft.y+(p[1]-ft.y)*0.78];}));
  g.closePath();g.fillStyle="#356842";g.fill();
  g.fillStyle="#ddd5c2";
  g.fillRect(X(ft.x-52),Y(ft.y+22),104*k,44*k);
  disc(ft.x,ft.y,10,"#efe8d8","#8a7a5c");
  /* Marina lighthouse: tower on the sand, red band arc on the
     seaward side, lamp room, faint beam wedge over the Bay.
     One band, offset highlight: never concentric target rings. */
  var lh=CHE.lighthouse;
  g.fillStyle="rgba(255,240,190,.16)";
  g.beginPath();g.moveTo(X(lh.x),Y(lh.y));
  g.lineTo(X(lh.x+520),Y(lh.y+150));
  g.lineTo(X(lh.x+520),Y(lh.y-150));g.closePath();g.fill();
  disc(lh.x,lh.y,24,"#e8e2d4","#8a7a5c");
  g.strokeStyle="#c0392b";g.lineWidth=11*k;g.lineCap="round";
  g.beginPath();g.arc(X(lh.x),Y(lh.y),16*k,-0.85,0.85);g.stroke();
  disc(lh.x-5,lh.y+6,10,"#f4efe2",null);
  disc(lh.x-3,lh.y+3,5,"#ffe9a8",null);
  /* LIC slab plan on Anna Salai + Thousand Lights domes */
  var lic=CHE.lic;
  g.save();g.translate(X(lic.x),Y(lic.y));g.rotate(-0.99);
  g.fillStyle="#8d99a2";g.fillRect(-72*k,-17*k,144*k,34*k);
  g.fillStyle="#a8b4bc";g.fillRect(-64*k,-12*k,128*k,24*k);
  g.strokeStyle="rgba(40,54,66,.6)";g.lineWidth=2*k;
  for(var lw2=-56;lw2<=56;lw2+=14){
    g.beginPath();g.moveTo(lw2*k,-12*k);
    g.lineTo(lw2*k,12*k);g.stroke();}
  g.restore();
  var th=CHE.thousand;
  g.fillStyle="#ddd5c2";
  g.fillRect(X(th.x-58),Y(th.y+40),116*k,80*k);
  [[0,0,17],[-34,20,11],[34,20,11],[-34,-20,11],[34,-20,11]]
  .forEach(function(o){disc(th.x+o[0],th.y+o[1],o[2],
    "#efe8d8","#b8a888");});
  [[-66,0],[66,0]].forEach(function(o){
    disc(th.x+o[0],th.y+o[1],8,"#f4efe2","#b8a888");});
  /* Kapaleeshwarar gopuram south: stepped pyramid plan,
     coloured tiers offset toward the tank, tank east */
  var kp=CHE.kapalee;
  path(cheBlobPts({x:kp.x+150,y:kp.y,rx:90,ry:70},83));
  g.closePath();g.fillStyle="#14425e";g.fill();
  ["#8a5540","#a06850","#b87a58","#c98a62","#d89a6e"]
  .forEach(function(col,ti){
    var tw=(118-ti*20)*k,thh=(74-ti*13)*k;
    g.fillStyle=col;
    g.fillRect(X(kp.x)-tw/2+ti*3*k,Y(kp.y)-thh/2,tw,thh);
  });
  yield "landmark plans";
  /* skyline clusters: Anna Salai, Egmore, south, west */
  [[-350,-500],[250,1150],[-650,-1150],[150,-1550]]
  .forEach(function(cl){
    for(var ti2=0;ti2<12;ti2++){
      var th2=hash(cl[0]+ti2*31,cl[1]+ti2*19);
      var tx=cl[0]+(th2-0.5)*340,ty=cl[1]+(hash(ti2,cl[1])-0.5)*300;
      if(cheInSea(tx,ty,-170)||cheInPark(tx,ty,10))continue;
      g.fillStyle=th2>0.5?"#9aa4aa":"#8d99a2";
      var tw2=(26+th2*24)*k;
      g.fillRect(X(tx)-tw2/2,Y(ty)-tw2/2,tw2,tw2*0.85);
    }
  });
  yield "skyline";
  cheBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  cheBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return cheBackdrop;
}
function scheduleChennaiBackdrop(){
  if(cheBackdrop||cheBakeJob)return cheBackdrop;
  var job={gen:buildChennaiBackdropGen(),cancelled:false};
  cheBakeJob=job;
  cheBakeStats={slices:0,maxSliceMs:0,done:false,mb:0};
  function slice(){
    if(job.cancelled||cheBakeJob!==job)return;
    var t0=performance.now();
    try{
      var r;
      do{var t1=performance.now();r=job.gen.next();
        var dt1=performance.now()-t1;
        if(dt1>cheBakeStats.maxSliceMs){
          cheBakeStats.maxSliceMs=dt1;
          cheBakeStats.maxLabel=r.value||"done";}
      }while(!r.done&&performance.now()-t0<8);
      cheBakeStats.slices++;
      if(r.done){cheBakeJob=null;cheBakeStats.done=true;return;}
    }catch(e){cheBakeJob=null;return;}
    setTimeout(slice,0);
  }
  slice();
  return cheBackdrop;
}
function freeChennaiBackdrop(){
  if(cheBakeJob){cheBakeJob.cancelled=true;cheBakeJob=null;}
  if(cheBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(cheBackdrop.canvas);
    cheBackdrop=null;cheBakeStats.done=false;
  }
}
function drawChennaiBackdrop(){
  if(!isChennaiTheme()){freeChennaiBackdrop();return false;}
  var bd=cheBackdrop||scheduleChennaiBackdrop();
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

/* ---- gameplay coast + transit lines: crisp over the backdrop.
   Opaque subject lines; shore detail fades only at city scale.
   MRTS/metro render-only: no sim, cone or fairness reads them. */
function drawChennaiWaterfront(sc){
  if(!isChennaiTheme()||sc<0.4)return;
  ctx.save();
  ctx.globalAlpha=Math.max(0.55,topviewLod(sc).shoreDetail);
  var shore=cheCurve(CHE.shore,16);
  /* Marina sand + Bay of Bengal east of the arc */
  var sandPts=shore.map(function(p){return [p[0]-185,p[1]];})
    .concat(shore.slice().reverse());
  chePolyWorld(sandPts,"rgba(201,176,136,.96)",null);
  var seaPts=shore.concat([[2400,-2700],[2400,2900]]);
  chePolyWorld(seaPts,"rgba(15,61,92,.97)",null);
  cheLineWorld(shore,"rgba(220,242,252,.8)",
    Math.max(1.4,3.4*sc));
  var prom=shore.map(function(p){return [p[0]-225,p[1]];});
  cheLineWorld(prom,"rgba(85,80,74,.95)",Math.max(2,17*sc));
  cheLineWorld(prom,"rgba(240,240,230,.4)",
    Math.max(1,1.8*sc),[10*sc,9*sc]);
  prom.forEach(function(p,i){
    if(i%3||!cheVisible(p[0],p[1],160))return;
    var s=toScreen(p[0]+20,p[1]);
    ctx.fillStyle="rgba(255,226,165,.95)";
    ctx.beginPath();ctx.arc(s[0],s[1],Math.max(1.8,3.4*sc),0,7);
    ctx.fill();
  });
  /* Cooum river */
  cheLineWorld(cheCurve(CHE.cooum,14),"rgba(44,82,56,.95)",
    Math.max(2,34*sc));
  cheLineWorld(cheCurve(CHE.cooum,14),"rgba(20,66,94,.97)",
    Math.max(1.6,23*sc));
  /* MRTS elevated + Metro Blue/Green edges + station boxes */
  [[CHE.mrts,"#2e8b57"],[CHE.metroBlue,"#1d6fb8"],
   [CHE.metroGreen,"#1f9d55"]]
  .forEach(function(ml){
    var mp=cheCurve(ml[0],10);
    cheLineWorld(mp,"rgba(0,0,0,.45)",Math.max(1.6,11*sc));
    cheLineWorld(mp,"rgba(150,158,166,.9)",Math.max(1.2,7*sc));
    cheLineWorld(mp,ml[1],Math.max(1.2,3.4*sc));
    mp.forEach(function(p,i){
      if(i%4||!cheVisible(p[0],p[1],180))return;
      var s=toScreen(p[0],p[1]);
      ctx.fillStyle="#eef2f6";
      ctx.beginPath();ctx.arc(s[0],s[1],Math.max(2.4,5*sc),0,7);
      ctx.fill();
      ctx.strokeStyle=ml[1];ctx.lineWidth=Math.max(1,1.6*sc);
      ctx.stroke();
    });
  });
  ctx.restore();
}

/* ---- landmark scene (true form, true site, opaque, no labels) ---- */
function cheLean(h,sc){
  return typeof extrudeShiftForHeight==="function"?
    extrudeShiftForHeight(h,sc):[0,-Math.min(56,h*0.12*sc)];
}
function cheCanopyCluster(cx,cy,rx,ry,count,seed,sc){
  for(var i=0;i<count;i++){
    var h=detailHash(seed+i*17,seed*3+i);
    var a=h*Math.PI*2,r=Math.sqrt(detailHash(i,seed+9));
    var x=cx+Math.cos(a)*r*rx,y=cy+Math.sin(a)*r*ry;
    if(cheInSea(x,y,-150))continue;
    var s=toScreen(x,y);
    if(s[0]<-50||s[0]>W+50||s[1]<-50||s[1]>H+50)continue;
    var cr=(7+h*6)*sc;
    ctx.fillStyle="rgba(0,0,0,.32)";
    ctx.beginPath();ctx.arc(s[0]+cr*0.3,s[1]+cr*0.36,cr,0,7);
    ctx.fill();
    ctx.fillStyle=h>0.5?"#2e6b3e":"#265c34";
    ctx.beginPath();ctx.arc(s[0],s[1],cr,0,7);ctx.fill();
    ctx.fillStyle="rgba(150,210,150,.38)";
    ctx.beginPath();
    ctx.arc(s[0]-cr*0.32,s[1]-cr*0.36,cr*0.52,0,7);ctx.fill();
  }
}
function cheDome(x,y,r,u,base,hi){
  var s=toScreen(x,y);
  ctx.fillStyle=base;ctx.beginPath();
  ctx.arc(s[0],s[1],r*u,0,7);ctx.fill();
  var gr=ctx.createRadialGradient(s[0]-r*0.35*u,s[1]-r*0.35*u,
    r*0.2*u,s[0],s[1],r*1.15*u);
  gr.addColorStop(0,hi);gr.addColorStop(1,base);
  ctx.fillStyle=gr;ctx.beginPath();
  ctx.arc(s[0],s[1],r*0.82*u,0,7);ctx.fill();
  ctx.strokeStyle="rgba(255,246,224,.5)";
  ctx.lineWidth=Math.max(1,1.2*u);ctx.lineCap="round";
  ctx.beginPath(); /* single highlight arc, never a ring */
  ctx.arc(s[0],s[1],r*0.58*u,Math.PI*0.95,Math.PI*1.55);
  ctx.stroke();
  ctx.fillStyle="#f0d8b8";
  ctx.beginPath();ctx.arc(s[0],s[1]-r*0.92*u,1.7*u,0,7);ctx.fill();
}
function drawChennaiScene(sc){
  if(!isChennaiTheme())return;
  var u=Math.max(0.35,sc)*(sc<0.9?2.2:(sc<1.6?1.5:1.05));
  /* LIC Building: long slab on the Anna Salai diagonal, ribbon
     windows, rooftop sign band with generic ticks, no logo */
  if(cheVisible(CHE.lic.x,CHE.lic.y,560)){
    var lic=CHE.lic,ls=toScreen(lic.x,lic.y);
    ctx.fillStyle="rgba(0,0,0,.32)";
    ctx.beginPath();
    ctx.ellipse(ls[0]+16*u,ls[1]+18*u,46*u,13*u,0.7,0,7);
    ctx.fill();
    cheRectWorld(lic.x,lic.y,108,30,0.99,"#6e7c86",
      "rgba(230,244,252,.5)",Math.max(1,sc));
    cheRectWorld(lic.x,lic.y,98,22,0.99,"#8d99a2",null);
    for(var lw3=-42;lw3<=42;lw3+=10){
      var wx=lic.x+lw3*Math.cos(0.99),wy=lic.y+lw3*Math.sin(0.99);
      cheLineWorld([[wx-9*Math.sin(0.99),wy+9*Math.cos(0.99)],
        [wx+9*Math.sin(0.99),wy-9*Math.cos(0.99)]],
        "rgba(36,50,62,.55)",Math.max(1,1.4*sc));
    }
    cheLineWorld([[lic.x-42*Math.cos(0.99),lic.y-42*Math.sin(0.99)],
      [lic.x+42*Math.cos(0.99),lic.y+42*Math.sin(0.99)]],
      "rgba(240,248,252,.75)",Math.max(1.6,3*sc));
    var ll=cheLean(CHE.lic.h,sc);
    ctx.fillStyle="#39424e"; /* sign band, generic ticks only */
    ctx.save();ctx.translate(ls[0]+ll[0]*0.3,ls[1]+ll[1]*0.3);
    ctx.rotate(camPhi-0.99);
    ctx.fillRect(-26*u,-4.5*u,52*u,9*u);
    ctx.fillStyle="#f4f8fc";
    for(var lt=0;lt<7;lt++)ctx.fillRect((-22+lt*7)*u,-2.4*u,
      4*u,4.8*u);
    ctx.restore();
  }
  /* Thousand Lights: courtyard, five domes, twin minarets.
     Depiction in scene, no label. */
  if(cheVisible(CHE.thousand.x,CHE.thousand.y,560)){
    var th=CHE.thousand;
    cheRectWorld(th.x,th.y,96,68,0.2,"#cfc4ae",
      "rgba(120,104,80,.6)",Math.max(1,sc));
    cheRectWorld(th.x,th.y,86,58,0.2,"#ddd5c2",null);
    cheRectWorld(th.x,th.y,58,38,0.2,"#e8e0cc",null);
    cheRectWorld(th.x,th.y+24,70,10,0.2,"#356842",null);
    cheRectWorld(th.x,th.y,80,52,0.2,null,
      "rgba(120,104,80,.55)",Math.max(1,1.4*sc));
    for(var tw3=-36;tw3<=36;tw3+=12){
      var txx=th.x+tw3*Math.cos(0.2)+26*Math.sin(0.2);
      var tyy=th.y+tw3*Math.sin(0.2)-26*Math.cos(0.2);
      var ts2=toScreen(txx,tyy);
      ctx.fillStyle="rgba(90,76,56,.75)";ctx.beginPath();
      ctx.arc(ts2[0],ts2[1],Math.max(1.4,2.6*sc),0,7);ctx.fill();
    }
    [[0,0,10],[-27,16,6.5],[27,16,6.5],[-27,-16,6.5],
     [27,-16,6.5]].forEach(function(o){
      cheDome(th.x+o[0],th.y+o[1],o[2],u,"#b8a888","#f4efe2");
    });
    [-54,54].forEach(function(off){
      var ms=toScreen(th.x+off,th.y);
      ctx.fillStyle="rgba(0,0,0,.3)";
      ctx.beginPath();
      ctx.ellipse(ms[0]+5*u,ms[1]+7*u,8*u,3*u,0.7,0,7);ctx.fill();
      ctx.fillStyle="#efe8d8";ctx.beginPath();
      ctx.arc(ms[0],ms[1],6.5*u,0,7);ctx.fill();
      ctx.strokeStyle="#b8a888";ctx.lineWidth=Math.max(1,1.2*u);
      ctx.stroke();
      ctx.fillStyle="#8a7a5c";ctx.beginPath();
      ctx.arc(ms[0],ms[1]-8*u,2.2*u,0,7);ctx.fill();
    });
  }
  /* Spencer Plaza podium: deep box, atrium skylight grid,
     porte-cochere throat. Generic mall massing, no brand. */
  if(cheVisible(CHE.spencer.x,CHE.spencer.y,520)){
    var sp=CHE.spencer;
    cheRectWorld(sp.x,sp.y,84,58,0.35,"#5c5548",
      "rgba(240,230,210,.45)",Math.max(1,sc));
    cheRectWorld(sp.x,sp.y,74,48,0.35,"#7a6c58",null);
    cheRectWorld(sp.x,sp.y,46,28,0.35,"#9fc4c8",
      "rgba(60,90,94,.8)",Math.max(1,sc));
    for(var sg2=-18;sg2<=18;sg2+=9){
      var gx=sp.x+sg2*Math.cos(0.35),gy=sp.y+sg2*Math.sin(0.35);
      cheLineWorld([[gx-13*Math.sin(0.35),gy+13*Math.cos(0.35)],
        [gx+13*Math.sin(0.35),gy-13*Math.cos(0.35)]],
        "rgba(60,90,94,.65)",Math.max(1,1.2*sc));
    }
    for(var spg=0;spg<20;spg++){
      var spx=sp.x+(detailHash(spg,21)-0.5)*66*Math.cos(0.35)
        -(detailHash(spg,27)-0.5)*42*Math.sin(0.35);
      var spy=sp.y+(detailHash(spg,21)-0.5)*66*Math.sin(0.35)
        +(detailHash(spg,27)-0.5)*42*Math.cos(0.35);
      var sps=toScreen(spx,spy);
      ctx.fillStyle="rgba(30,26,20,.35)";ctx.beginPath();
      ctx.arc(sps[0],sps[1],Math.max(1,1.8*sc),0,7);ctx.fill();
    }
    cheRectWorld(sp.x-44,sp.y-26,34,12,0.35,"#4e463c",null);
  }
  /* Indo-Saracenic heritage frontage: red/cream stone, domes
     and finials in plan, arched verandah band */
  if(cheVisible(CHE.heritage.x,CHE.heritage.y,520)){
    var he=CHE.heritage;
    cheRectWorld(he.x,he.y,76,40,0.99,"#8a5540",
      "rgba(240,214,190,.55)",Math.max(1,sc));
    cheRectWorld(he.x,he.y,66,31,0.99,"#a06850",null);
    for(var hw3=-28;hw3<=28;hw3+=9){
      var hwx=he.x+hw3*Math.cos(0.99),hwy=he.y+hw3*Math.sin(0.99);
      cheLineWorld([[hwx-13*Math.sin(0.99),hwy+13*Math.cos(0.99)],
        [hwx+13*Math.sin(0.99),hwy-13*Math.cos(0.99)]],
        "rgba(52,30,22,.45)",Math.max(1,1.3*sc));
    }
    for(var ha=-30;ha<=30;ha+=10){
      var hx=he.x+ha*Math.cos(0.99)+14*Math.sin(0.99);
      var hy=he.y+ha*Math.sin(0.99)-14*Math.cos(0.99);
      var hs=toScreen(hx,hy);
      ctx.fillStyle="rgba(52,30,22,.7)";ctx.beginPath();
      ctx.arc(hs[0],hs[1],Math.max(1.6,3*sc),0,7);ctx.fill();
    }
    cheRectWorld(he.x,he.y,54,22,0.99,"#b87a58",null);
    for(var hg2=0;hg2<26;hg2++){
      var hgx=he.x+(detailHash(hg2,7)-0.5)*58*Math.cos(0.99)
        -(detailHash(hg2,13)-0.5)*24*Math.sin(0.99);
      var hgy=he.y+(detailHash(hg2,7)-0.5)*58*Math.sin(0.99)
        +(detailHash(hg2,13)-0.5)*24*Math.cos(0.99);
      var hgs=toScreen(hgx,hgy);
      ctx.fillStyle="rgba(52,30,22,.35)";ctx.beginPath();
      ctx.arc(hgs[0],hgs[1],Math.max(1,1.8*sc),0,7);ctx.fill();
    }
    cheDome(he.x,he.y,8.5,u,"#7a4636","#c98a62");
    [[-34,0],[34,0]].forEach(function(o){
      cheDome(he.x+o[0]*Math.cos(0.99),he.y+o[0]*Math.sin(0.99),
        5,u,"#7a4636","#c98a62");
    });
  }
  /* Chennai Central north-east: red-brick headhouse, clock
     tower with readable clock face, corner domes, platforms */
  if(cheVisible(CHE.central.x,CHE.central.y,760)){
    var ce=CHE.central,cs2=toScreen(ce.x,ce.y);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(cs2[0]+18*u,cs2[1]+20*u,58*u,15*u,0.7,0,7);
    ctx.fill();
    cheRectWorld(ce.x,ce.y,268,90,0,"#6e4636",
      "rgba(240,214,190,.55)",Math.max(1,1.2*sc));
    cheRectWorld(ce.x,ce.y,248,74,0,"#8a5540",null);
    for(var cw2=-108;cw2<=108;cw2+=18)
      cheLineWorld([[ce.x+cw2,ce.y-30],[ce.x+cw2,ce.y+30]],
        "rgba(52,30,22,.5)",Math.max(1,1.6*sc));
    cheRectWorld(ce.x,ce.y,52,66,0,"#a06850",
      "rgba(240,214,190,.65)",Math.max(1,sc));
    var cl=cheLean(42,sc);
    var cdx=cs2[0]+cl[0]*0.3,cdy=cs2[1]+cl[1]*0.3;
    ctx.fillStyle="#f2e8d8";ctx.beginPath();
    ctx.arc(cdx,cdy,8*u,0,7);ctx.fill();
    ctx.strokeStyle="#6e4636";ctx.lineWidth=Math.max(1.2,1.8*u);
    ctx.stroke();
    ctx.strokeStyle="#3a2a22";ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(cdx,cdy);
    ctx.lineTo(cdx,cdy-5.5*u);ctx.moveTo(cdx,cdy);
    ctx.lineTo(cdx+4*u,cdy+1.8*u);ctx.stroke();
    [[-112,-40],[112,-40],[-112,40],[112,40]].forEach(
    function(o){
      cheDome(ce.x+o[0],ce.y+o[1],6,u,"#7a4636","#c9a888");
    });
    for(var tp2=0;tp2<5;tp2++)
      cheLineWorld([[ce.x-96+tp2*48,ce.y+56],
        [ce.x-76+tp2*48,ce.y+224]],
        "rgba(220,230,240,.55)",Math.max(1.2,3*sc));
  }
  /* Ripon Building west of Central: white block, courtyard,
     clock tower, corner domes, grounds canopy */
  if(cheVisible(CHE.ripon.x,CHE.ripon.y,700)){
    var rp=CHE.ripon;
    cheRectWorld(rp.x,rp.y,252,168,0,"#33543a",null);
    cheCanopyCluster(rp.x-96,rp.y,44,72,18,47,sc);
    cheCanopyCluster(rp.x+100,rp.y,40,72,14,53,sc);
    cheRectWorld(rp.x,rp.y,192,98,0,"#cfc4ae",
      "rgba(120,104,80,.65)",Math.max(1,1.2*sc));
    cheRectWorld(rp.x,rp.y,178,84,0,"#ddd5c2",null);
    cheRectWorld(rp.x,rp.y,96,50,0,"#2f5c3a",null);
    cheRectWorld(rp.x,rp.y,44,58,0,"#efe8d8",
      "rgba(120,104,80,.6)",Math.max(1,sc));
    var rs=toScreen(rp.x,rp.y),rl=cheLean(40,sc);
    var rdx=rs[0]+rl[0]*0.3,rdy=rs[1]+rl[1]*0.3;
    ctx.fillStyle="#f8f2e2";ctx.beginPath();
    ctx.arc(rdx,rdy,7.5*u,0,7);ctx.fill();
    ctx.strokeStyle="#8a7a5c";ctx.lineWidth=Math.max(1.2,1.8*u);
    ctx.stroke();
    ctx.strokeStyle="#4a3d2c";ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(rdx,rdy);
    ctx.lineTo(rdx,rdy-5*u);ctx.moveTo(rdx,rdy);
    ctx.lineTo(rdx-3.6*u,rdy+1.6*u);ctx.stroke();
    [[-96,-49],[96,-49],[-96,49],[96,49]].forEach(function(o){
      cheDome(rp.x+o[0],rp.y+o[1],6.5,u,"#b8a888","#f4efe2");
    });
  }
  /* Fort St George: star walls, bastions, parade green */
  if(cheVisible(CHE.fort.x,CHE.fort.y,700)){
    var ft=CHE.fort,fortPts=[];
    for(var fi2=0;fi2<10;fi2++){
      var fa2=fi2/10*Math.PI*2+0.3,fr2=fi2%2?122:158;
      fortPts.push([ft.x+Math.cos(fa2)*fr2,
        ft.y+Math.sin(fa2)*fr2*0.82]);
    }
    chePolyWorld(fortPts,"#6e6050","rgba(240,230,210,.65)",
      Math.max(1.2,2.4*sc));
    chePolyWorld(fortPts.map(function(p){
      return [ft.x+(p[0]-ft.x)*0.78,ft.y+(p[1]-ft.y)*0.78];}),
      "#2f5c3a",null);
    cheRectWorld(ft.x,ft.y,110,48,0.1,"#ddd5c2",
      "rgba(120,104,80,.6)",Math.max(1,sc));
    cheDome(ft.x,ft.y,8.5,u,"#b8a888","#f4efe2");
    cheCanopyCluster(ft.x,ft.y+70,110,36,20,67,sc);
  }
  /* Marina lighthouse on the sand: tapered tower, red seaward
     band, gallery + lamp, beam wedge over the Bay. No rings. */
  if(cheVisible(CHE.lighthouse.x,CHE.lighthouse.y,760)){
    var lh=CHE.lighthouse,lhs=toScreen(lh.x,lh.y);
    chePolyWorld([[lh.x,lh.y],[lh.x+560,lh.y+170],
      [lh.x+560,lh.y-170]],"rgba(255,240,190,.14)",null);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(lhs[0]+12*u,lhs[1]+14*u,20*u,7*u,0.7,0,7);
    ctx.fill();
    ctx.fillStyle="#d8d0be";ctx.beginPath();
    ctx.arc(lhs[0],lhs[1],12*u,0,7);ctx.fill();
    ctx.save();ctx.beginPath();
    ctx.arc(lhs[0],lhs[1],12*u,0,7);ctx.clip();
    ctx.fillStyle="#c0392b"; /* straight red band, seaward */
    ctx.fillRect(lhs[0]+3.5*u,lhs[1]-12*u,8.5*u,24*u);
    ctx.fillStyle="rgba(255,255,255,.35)";
    ctx.fillRect(lhs[0]-10*u,lhs[1]-12*u,5*u,24*u);
    ctx.restore();
    ctx.strokeStyle="rgba(90,76,56,.7)";
    ctx.lineWidth=Math.max(1,1.3*u);ctx.beginPath();
    ctx.arc(lhs[0],lhs[1],12*u,Math.PI*0.65,Math.PI*1.45);
    ctx.stroke();
    var lhl=cheLean(CHE.lighthouse.h,sc);
    var ldx=lhs[0]+lhl[0]*0.35,ldy=lhs[1]+lhl[1]*0.35;
    ctx.fillStyle="#39424e";ctx.beginPath();
    ctx.arc(ldx,ldy,4*u,0,7);ctx.fill();
    ctx.fillStyle="#ffe9a8";ctx.beginPath();
    ctx.arc(ldx-1*u,ldy-1*u,2*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(240,248,252,.8)";
    ctx.lineWidth=Math.max(1,1.4*u);ctx.beginPath();
    ctx.arc(ldx,ldy,6*u,Math.PI*0.9,Math.PI*1.6);ctx.stroke();
  }
  /* Kapaleeshwarar gopuram south: stepped coloured tiers,
     temple tank east. Depiction only, no label. */
  if(cheVisible(CHE.kapalee.x,CHE.kapalee.y,640)){
    var kp=CHE.kapalee;
    chePolyWorld(cheBlobPts({x:kp.x+158,y:kp.y,rx:94,ry:72},83),
      "rgba(20,66,94,.97)","rgba(205,235,250,.45)",
      Math.max(1,1.4*sc));
    ["#7a4636","#8a5540","#a06850","#b87a58","#c98a62"]
    .forEach(function(col,ti){
      cheRectWorld(kp.x+ti*4,kp.y,124-ti*21,78-ti*13,0,col,
        ti===0?"rgba(240,214,190,.5)":null,Math.max(1,sc));
    });
    for(var ks=-44;ks<=44;ks+=11)
      cheLineWorld([[kp.x+ks,kp.y-34],[kp.x+ks,kp.y+34]],
        "rgba(52,30,22,.4)",Math.max(1,1.2*sc));
    cheCanopyCluster(kp.x-96,kp.y,44,64,16,71,sc);
  }
  /* Marina green + Island Grounds canopy masses */
  CHE.parks.forEach(function(gr,gi){
    if(!cheVisible(gr.x,gr.y,gr.rx+420))return;
    chePolyWorld(cheBlobPts(gr,gi*13+5),"rgba(39,78,48,.92)",
      "rgba(222,208,175,.3)",Math.max(1,sc));
    cheCanopyCluster(gr.x,gr.y,gr.rx*0.88,gr.ry*0.88,42,
      31+gi*17,sc);
  });
}

/* ---- transit: MRTS + metro trains + MTC buses, render-only ---- */
function cheRoutePoints(street){
  var pts=[];
  EDGES.forEach(function(e){
    if(e.name!==street)return;
    pts.push(NODES[e.a]);pts.push(NODES[e.b]);
  });
  /* order along the street axis: Anna Salai runs NE-SW, Peters
     E-W, General Patters N-S (x-sort bent the Anna bus across
     the road in round-01 evidence) */
  var key=street.indexOf("Anna")===0?
    function(p){return p.x+p.y;}:
    street.indexOf("General")===0?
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
function chePointAlong(rawPts,dist){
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
function cheFadeNear(x,y){
  if(!G||!G.player)return 0.96;
  var pd=Math.hypot(x-G.player.x,y-G.player.y);
  return pd<46?0.22+0.74*Math.max(0,(pd-24)/22):0.96;
}
function drawChennaiTransit(sc,nowMs){
  if(!isChennaiTheme()||sc<0.5||typeof EDGES==="undefined")return;
  var t=(nowMs||performance.now())/1000;
  /* MRTS EMU on the coastal elevated line (green/cream generic)
     + Metro Blue train on Anna Salai (silver, blue band) */
  [[CHE.mrts,"#2e8b57","#e8e0c8",420,1],
   [[[-559,-243],[-213,76],[67,303],[297,488],[520,860]],
    "#1d6fb8","#dfe4ea",180,1]]
  .forEach(function(cfg){
    var pts=cheCurve(cfg[0],10);
    var pos=chePointAlong(pts,cfg[3]+t*30*cfg[4]);
    var ang=cfg[4]>0?pos.ang:pos.ang+Math.PI;
    if(!cheVisible(pos.x,pos.y,340))return;
    var s=toScreen(pos.x,pos.y);
    ctx.save();ctx.globalAlpha=cheFadeNear(pos.x,pos.y);
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
    ctx.scale(sc,sc);
    ctx.fillStyle="rgba(0,0,0,.38)";
    ctx.beginPath();ctx.ellipse(4,6,76,7,0,0,7);ctx.fill();
    ctx.fillStyle="rgba(90,96,104,.95)";
    for(var vp=-66;vp<=66;vp+=22)ctx.fillRect(vp-1.6,-7,3.2,14);
    for(var car=0;car<6;car++){
      var cx=-70+car*23.5;
      ctx.fillStyle=cfg[2];
      roundRect(cx,-5.2,22,10.4,2);ctx.fill();
      ctx.fillStyle=cfg[1];
      ctx.fillRect(cx+0.6,-5.2,20.8,2.8);
      ctx.fillRect(cx+0.6,2.4,20.8,2.8);
      ctx.fillStyle="rgba(24,38,52,.92)";
      ctx.fillRect(cx+1.4,-1.6,19.2,3.2);
      ctx.fillStyle="#9aa4ae";
      ctx.fillRect(cx+5,-2.6,5,5.2);ctx.fillRect(cx+13,-2.6,5,5.2);
    }
    ctx.fillStyle="#39424e";
    roundRect(72,-4,4,8,1.6);ctx.fill();
    ctx.fillStyle="#fff7cc";
    ctx.beginPath();ctx.arc(75,-2.2,0.9,0,7);
    ctx.arc(75,2.2,0.9,0,7);ctx.fill();
    ctx.restore();
  });
  /* MTC buses, generic mixed fleet: green/cream legacy with
     white ordinary board, blue/white deluxe (blue board),
     blue electric (green express board). No operator logo. */
  [["Anna Salai (Mount Road)",0,1,"#2e7d46","#e8e0c8","#f8fafc"],
   ["Peters Road",260,-1,"#1d4ed8","#f3f4f6","#1d4ed8"],
   ["General Patters Road",140,1,"#38b6d8","#e8f6fc","#16a34a"]]
  .forEach(function(cfg){
    var pts=cheRoutePoints(cfg[0]);
    if(pts.length<2)return;
    var pos=chePointAlong(pts,cfg[1]+t*11*cfg[2]);
    var ang=cfg[2]>0?pos.ang:pos.ang+Math.PI;
    var x=pos.x+Math.sin(ang)*4.6,y=pos.y-Math.cos(ang)*4.6;
    if(!cheVisible(x,y,220))return;
    var s=toScreen(x,y);
    ctx.save();ctx.globalAlpha=cheFadeNear(x,y);
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
    ctx.scale(sc,sc);
    ctx.fillStyle="rgba(0,0,0,.38)";
    ctx.beginPath();ctx.ellipse(3,4,19,5.6,0,0,7);ctx.fill();
    ctx.fillStyle=cfg[3];
    roundRect(-17,-4.6,34,9.2,2.2);ctx.fill();
    ctx.fillStyle=cfg[4];
    roundRect(-15.5,-1.9,30,3.8,1.4);ctx.fill();
    ctx.fillStyle="rgba(24,38,52,.92)";
    ctx.fillRect(-14.5,-4.1,27,1.7);
    ctx.fillRect(-14.5,2.4,27,1.7);
    ctx.fillStyle=cfg[5]; /* route board colour by service */
    ctx.fillRect(12.5,-3.4,4.2,6.8);
    ctx.fillStyle="#fff7cc";
    ctx.beginPath();ctx.arc(16.8,-2.6,0.85,0,7);
    ctx.arc(16.8,2.6,0.85,0,7);ctx.fill();
    ctx.fillStyle="#facc15";
    ctx.fillRect(16.9,-1.1,1.1,2.2);
    ctx.restore();
  });
}

/* ---- IRC signs: direction boards (English + Tamil glyph bar,
   generic strokes, never fake-translated), blue metro flag,
   MRTS flag. Keep Left / GIVE WAY / 40 / bus / auto /
   no-parking painters shared from 07d/07e; blades/signals/
   one-way/no-entry/STOP from shared furniture. IRC:67. ---- */
function cheSignAt(x,y,paint,u){
  var s=toScreen(x,y);
  if(s[0]<-110||s[0]>W+110||s[1]<-110||s[1]>H+110)return;
  ctx.save();ctx.translate(s[0],s[1]);paint(u);ctx.restore();
}
/* Tamil-look glyph bar: abstract loop-and-stem strokes
   suggesting the script line on bilingual boards, not text. */
function paintTamilGlyphBar(u,w){
  ctx.strokeStyle="rgba(244,250,246,.92)";
  ctx.lineWidth=1.5*u;ctx.lineCap="round";
  var n=Math.max(4,Math.floor(w/(7*u)));
  for(var i=0;i<n;i++){
    var gx=-w/2+4*u+i*7*u;
    ctx.beginPath();
    ctx.arc(gx+1.8*u,-0.6*u,1.8*u,Math.PI*0.1,Math.PI*1.65);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx+3.8*u,-2.4*u);ctx.lineTo(gx+3.8*u,2.4*u);
    ctx.moveTo(gx,2.4*u);ctx.lineTo(gx+4.6*u,2.4*u);ctx.stroke();
  }
}
function paintCheDirection(u,text){
  var w=Math.max(52*u,(text.length*6.4+22)*u),h=21*u;
  signPost(u,20*u);
  ctx.fillStyle="rgba(0,0,0,.4)";
  roundRect(-w/2+1.6*u,-h/2+2*u,w,h,2.5*u);ctx.fill();
  ctx.fillStyle="#14509e";
  roundRect(-w/2,-h/2,w,h,2.5*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.3*u;
  roundRect(-w/2+1.1*u,-h/2+1.1*u,w-2.2*u,h-2.2*u,1.8*u);
  ctx.stroke();
  ctx.save();ctx.translate(0,-5.2*u);
  paintTamilGlyphBar(u,w-18*u);ctx.restore();
  ctx.fillStyle="#f4faf6";
  ctx.font="800 "+(8.4*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText(text+" \u2192",0,4.6*u);
}
function paintCheMetroFlag(u){
  signPost(u,19*u);
  ctx.fillStyle="#0d3a63";roundRect(-9*u,-13*u,18*u,24*u,3*u);
  ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.4*u;
  roundRect(-9*u,-13*u,18*u,24*u,3*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="900 "+(13*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("M",0,-4*u);
  ctx.fillStyle="#1d6fb8";ctx.fillRect(-6*u,3.4*u,12*u,2.6*u);
  ctx.fillStyle="#1f9d55";ctx.fillRect(-6*u,6.6*u,12*u,2.6*u);
}
function drawChennaiSigns(sc,viewR){
  if(!isChennaiTheme()||typeof EDGES==="undefined")return;
  /* readable cull (Delhi R2 lesson): nothing below street
     scale, fewer signs, larger faces, never on sand/sea/green */
  if(sc<1.25)return;
  var u=Math.max(0.68,Math.min(0.95,sc/2.9));
  var boards=["MARINA","EGMORE","T. NAGAR","AIRPORT"];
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
      if(cheOnGreen(x,y))return;
      cheSignAt(x,y,paint,u);
    }
    if(major&&e.i%7===0&&L>90)place(0.3,1,paintSpeed40);
    if(major&&e.i%9===1&&L>100)place(0.62,-1,paintKeepLeft);
    if(!major&&e.i%13===2&&L>80)place(0.82,1,paintGiveWay);
    if(major&&e.i%13===3&&L>100)place(0.45,1,paintNoParking);
    if(CHE.busStreets.indexOf(e.name)>=0&&e.i%6===0&&L>80)
      place(0.55,-1,paintBusFlag);
    if(e.name==="Anna Salai (Mount Road)"&&e.i%3===0&&L>70)
      place(0.5,1,paintCheMetroFlag);
    if(e.name==="Whites Road"&&e.i%3===0&&L>70)
      place(0.7,1,paintAutoFlag);
    if(major&&e.i%11===5&&L>110)
      place(0.4,-1,function(uu){
        paintCheDirection(uu,boards[e.i%boards.length]);});
  });
}

/* ---- validator / evidence info ---- */
function validateChennaiAssets(){
  var errors=[];
  if(!currentMap||currentMap.id!=="chennai-anna-salai")
    return {ok:false,errors:["not Chennai"]};
  if(!currentMap.introZoom)errors.push("introZoom off");
  if(CHE.lic.h!==54)errors.push("LIC height not 54");
  if(CHE.lighthouse.h!==46)errors.push("lighthouse height not 46");
  if(!cheOnSand(CHE.lighthouse.x,CHE.lighthouse.y))
    errors.push("lighthouse not on Marina sand");
  if(cheInSea(CHE.anna.x,CHE.anna.y))
    errors.push("Anna Salai graph in the sea");
  if(CHE.central.y<1500||CHE.central.x<500)
    errors.push("Central not north-east backdrop");
  if(CHE.ripon.x>=CHE.central.x)
    errors.push("Ripon not west of Central");
  if(Math.hypot(CHE.central.x-CHE.anna.x,
     CHE.central.y-CHE.anna.y)<1200)
    errors.push("Central shrunk onto Anna Salai");
  if(CHE.thousand.x>=CHE.lic.x||CHE.thousand.y>=CHE.lic.y)
    errors.push("Thousand Lights not south-west of LIC");
  if(CHE.fort.x<900)errors.push("Fort not on the coast");
  if(!cheOnGreen(CHE.lighthouse.x+300,CHE.lighthouse.y))
    errors.push("sign cull misses the sea");
  if(cheOnGreen(CHE.anna.x,CHE.anna.y))
    errors.push("sign cull blocks Anna Salai");
  var busPts=cheRoutePoints("Anna Salai (Mount Road)");
  if(busPts.length<3)errors.push("bus route points "+busPts.length);
  var mb=Math.ceil(3300*0.24)*Math.ceil(5300*0.24)*4/1048576;
  if(mb>64)errors.push("backdrop over budget "+mb);
  /* caption pill (bottom ~54px) lands on fabric/sea only */
  var capY=CHE.frame.y-1650;
  [CHE.lighthouse,CHE.kapalee,CHE.central,CHE.ripon]
  .forEach(function(lm){
    if(lm.y<capY)errors.push("landmark under caption pill");
  });
  /* intro framing: graph west + Bay east + Central north */
  var fx0=CHE.frame.x-CHE.frame.w/2,fx1=CHE.frame.x+CHE.frame.w/2;
  if(fx0>-700)errors.push("graph cropped west by intro frame");
  if(fx1<cheShoreX(0)+250)
    errors.push("Bay of Bengal cropped by intro frame");
  var fy1=CHE.frame.y+CHE.frame.h/2;
  if(CHE.central.y+220>fy1)
    errors.push("Central cropped by intro frame");
  return {ok:errors.length===0,errors:errors,
    busPoints:busPts.length,backdropMB:Math.round(mb*10)/10,
    frame:CHE.frame,district:cheDistrict(CHE.anna.x,CHE.anna.y),
    centralFromAnnaM:Math.round(Math.hypot(
      CHE.central.x-CHE.anna.x,CHE.central.y-CHE.anna.y))};
}
function chennaiTransitPositions(nowMs){
  var t=(nowMs||performance.now())/1000,out=[];
  var mrts=chePointAlong(cheCurve(CHE.mrts,10),420+t*30);
  out.push({kind:"mrts",x:Math.round(mrts.x),
    y:Math.round(mrts.y)});
  var metro=chePointAlong(cheCurve(
    [[-559,-243],[-213,76],[67,303],[297,488],[520,860]],10),
    180+t*30);
  out.push({kind:"metroBlue",x:Math.round(metro.x),
    y:Math.round(metro.y)});
  var pts=cheRoutePoints("Anna Salai (Mount Road)");
  if(pts.length>1){
    var bus=chePointAlong(pts,t*11);
    out.push({kind:"bus",x:Math.round(bus.x),y:Math.round(bus.y)});
  }
  return out;
}
function chennaiInfo(){
  return {backdropReady:!!cheBackdrop,
    transit:chennaiTransitPositions(),
    bake:{slices:cheBakeStats.slices,
      maxSliceMs:Math.round(cheBakeStats.maxSliceMs*10)/10,
      done:cheBakeStats.done,mb:cheBakeStats.mb,
      maxLabel:cheBakeStats.maxLabel||null},
    validate:validateChennaiAssets()};
}
