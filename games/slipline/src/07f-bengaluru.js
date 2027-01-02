"use strict";
/* =====================================================================
   MODULE 7f · BENGALURU CITY ASSETS (city 4/13, Delhi template)
   Original procedural art only: no police/operator logos or crests,
   no satellite tiles. Map geometry is the OSM-derived MG Road
   graph in 01a-city-maps.js (attribution in map data).
   Pattern (07c/07d/07e): one module like this (constants in the
   map's metre frame, backdrop bake, lakes/metro, landmark scene,
   transit, signs, validator) plus small named hooks in
   07-render.js and introZoom:true on the map object.
   Geography is stylised-compressed: MG Road graph at (120,-50),
   Cubbon Park + Vidhana Soudha west/north-west backdrop (never
   shrunk onto MG Road, ASSETS-BENGALURU P0), UB City generic
   tower south-west, Ulsoor Lake east, Lalbagh garden south,
   Hebbal/Sankey lakes north, Bellandur/Agara/Madiwala south-east.
   Purple Line viaduct rides the MG axis, Green Line runs west;
   both render-only. Landmarks paint opaque at every zoom on
   their true site; no POI labels, no target-ring domes.
   Player identity call (noted, ASSETS-BENGALURU sec.10): plain
   white app cab, yellow plates, no livery stripe, no roof sign;
   green-yellow autos stay NPC/sign identity, Delhi keeps the
   auto silhouette. Police: white Hoysala MPV, red/blue stripes.
   ===================================================================== */
var BEN={
  mg:{x:120,y:-50},
  vidhana:{x:-780,y:520,h:46},
  cubbon:{x:-440,y:430,rx:330,ry:240},
  highCourt:{x:-480,y:130},
  stadium:{x:-320,y:270},
  ubCity:{x:-410,y:-330},
  trinity:{x:540,y:-55},
  lalbagh:{x:-650,y:-1120,rx:300,ry:260},
  /* frame bottom is fabric only so the BENGALURU caption pill
     never covers a landmark or lake (Mumbai/Delhi lesson) */
  frame:{x:40,y:200,w:2100,h:4550},
  lakes:[
    {id:"ulsoor",x:880,y:190,rx:190,ry:145},
    {id:"hebbal",x:260,y:1780,rx:300,ry:170},
    {id:"sankey",x:-700,y:1280,rx:190,ry:140},
    {id:"bellandur",x:820,y:-1180,rx:240,ry:200},
    {id:"agara",x:900,y:-980,rx:150,ry:120},
    {id:"madiwala",x:520,y:-1240,rx:200,ry:140}],
  gardens:[
    {id:"cubbon",x:-440,y:430,rx:330,ry:240},
    {id:"lalbagh",x:-650,y:-1120,rx:300,ry:260},
    {id:"palace",x:-420,y:1580,rx:260,ry:200},
    {id:"iisc",x:-780,y:1680,rx:240,ry:220}],
  ringRoad:{cx:40,cy:150,rx:900,ry:1750},
  /* metro render-only graph edges: Purple E-W over MG Road,
     Green N-S through the west interchange. Station dots. */
  metroPurple:[[-1500,560],[-950,470],[-560,320],[-400,190],
    [-243,42],[0,-20],[250,-80],[494,-132],[850,-230],
    [1400,-380],[2100,-600]],
  metroGreen:[[-820,2200],[-900,1400],[-950,470],[-880,-250],
    [-800,-950],[-720,-1750],[-680,-2300]],
  mgViaduct:[[-430,190],[-243,42],[0,-20],[250,-80],[494,-132],
    [760,-205]],
  busStreets:["Mahatma Gandhi Road","Residency Road","Brigade Road"]
};
function isBengaluruTheme(){
  return !!(currentTheme&&currentTheme.id==="bengaluru");
}
function benInEllipse(x,y,e,pad){
  var rx=e.rx+(pad||0),ry=e.ry+(pad||0);
  var dx=(x-e.x)/rx,dy=(y-e.y)/ry;
  return dx*dx+dy*dy<1;
}
function benInLake(x,y,pad){
  return BEN.lakes.some(function(l){return benInEllipse(x,y,l,pad);});
}
function benInGarden(x,y,pad){
  return BEN.gardens.some(function(g){
    return benInEllipse(x,y,g,pad);});
}
/* Signs never sit on Cubbon/Lalbagh green (Mumbai cull lesson). */
function benOnGreen(x,y){
  return benInGarden(x,y,10)||benInLake(x,y,6);
}
function benDistrict(x,y){
  if(x<-300&&y>0)return "cubbon";
  if(Math.abs(y-(-0.23*x-22))<150)return "mg";
  if(x<-180&&y<-120)return "retail";
  if(y>120)return "cantonment";
  if(x>500&&y<-500)return "tech";
  if(y<-600)return "south";
  return "residential";
}
function benArchetypeDistrict(x,y){
  var d=benDistrict(x,y);
  if(d==="mg"||d==="retail"||d==="tech")return "downtown";
  if(d==="cubbon")return "waterfront";
  if(d==="cantonment")return "pioneer";
  return "belltown";
}
function benVisible(x,y,pad){
  var s=toScreen(x,y);
  return s[0]>-pad&&s[0]<W+pad&&s[1]>-pad&&s[1]<H+pad;
}
function benPolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
}
function benLineWorld(pts,color,lw,dash){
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
function benRectWorld(cx,cy,w,h,ang,fill,stroke,lw){
  var c=Math.cos(ang||0),s=Math.sin(ang||0),pts=[];
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){
    pts.push([cx+(q[0]*w/2)*c-(q[1]*h/2)*s,
      cy+(q[0]*w/2)*s+(q[1]*h/2)*c]);
  });
  benPolyWorld(pts,fill,stroke,lw);
  return pts;
}
function benCurve(pts,steps){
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
function benEllipsePts(cx,cy,rx,ry,n){
  var pts=[];
  for(var i=0;i<=n;i++){
    var a=i/n*Math.PI*2;
    pts.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]);
  }
  return pts;
}
/* Organic blob outline: radius wobbles by hash, never a stamped
   ellipse (backdrop organic lesson). */
function benBlobPts(e,seed){
  var pts=[],n=26;
  for(var i=0;i<n;i++){
    var a=i/n*Math.PI*2;
    var w=0.82+detailHash(seed+i*7,seed*3+i)*0.36;
    pts.push([e.x+Math.cos(a)*e.rx*w,e.y+Math.sin(a)*e.ry*w]);
  }
  return pts;
}

/* ---- whole-city backdrop plate (bake once, LOD fade) ---- */
var benBackdrop=null,benBakeJob=null;
var benBakeStats={slices:0,maxSliceMs:0,done:false,mb:0};
function* buildBengaluruBackdropGen(){
  var minX=-1250,maxX=1350,minY=-2350,maxY=2750,k=0.26;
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
  /* garden-city land base: deep green-grey, cooler than Delhi */
  var lg=g.createLinearGradient(0,0,c.width,c.height);
  lg.addColorStop(0,"#3f4a3e");lg.addColorStop(0.55,"#3a443a");
  lg.addColorStop(1,"#333d34");
  g.fillStyle=lg;g.fillRect(0,0,c.width,c.height);
  yield "land";
  /* soft district tone patches (organic base, no flat slab) */
  for(var pi=0;pi<52;pi++){
    var ph=hash(pi*47,23),py2=-2200+ph*4700;
    var px2=-1100+hash(pi,67)*2200;
    if(benInLake(px2,py2,40))continue;
    g.fillStyle=ph>0.5?"rgba(110,125,95,.13)":"rgba(40,58,46,.16)";
    g.beginPath();
    g.ellipse(X(px2),Y(py2),(170+ph*300)*k,(120+ph*220)*k,
      ph*2.4,0,7);g.fill();
  }
  yield "tone patches";
  /* gardens first: big green masses are Bengaluru identity at
     city scale, under the fabric */
  BEN.gardens.forEach(function(gr,gi){
    path(benBlobPts(gr,gi*13+5));g.closePath();
    g.fillStyle="rgba(34,76,44,.78)";g.fill();
    path(benBlobPts({x:gr.x,y:gr.y,rx:gr.rx*0.72,ry:gr.ry*0.72},
      gi*29+7));g.closePath();
    g.fillStyle="rgba(44,94,54,.65)";g.fill();
  });
  yield "gardens";
  /* district fabric: jittered pos/size/angle, merged doubles,
     gaps; tone by district. Rain-tree canopy dots throughout:
     canopy is district fabric here, not decoration. */
  var roofs={mg:["#8d9484","#9aa092","#7e887a"],
    retail:["#94866e","#a08e72","#86765e"],
    cubbon:["#7d7a6c","#8a8674","#6e6c60"],
    cantonment:["#8a7a66","#96866e","#7c6e5c"],
    tech:["#6e7c84","#7c8a92","#626e76"],
    south:["#7c7e72","#888a7c","#6e7064"],
    residential:["#7e8272","#8a8e7e","#71755f","#94987f"]};
  var distAng={mg:-0.23,retail:0.35,cubbon:0.1,cantonment:-0.15,
    tech:0.45,south:0.2,residential:-0.35};
  for(var bx=-1200;bx<1300;bx+=33){
    for(var by=-2300;by<2700;by+=33){
      if(((by+2300)/33)%6===0)yield "fabric"; /* slice budget */
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var wx=bx+(hh-0.5)*56,wy=by+(h2-0.5)*56;
      if(benInLake(wx,wy,26)||benInGarden(wx,wy,6))continue;
      if(hh<0.07)continue;
      if(Math.hypot(wx-BEN.mg.x,wy-BEN.mg.y)<230)continue;
      if(Math.hypot(wx-BEN.vidhana.x,wy-BEN.vidhana.y)<170)continue;
      var dist=benDistrict(wx,wy);
      /* broad rain-tree canopy breaks the roof checker */
      if(hh>0.66||(dist==="cantonment"&&hh>0.5)){
        g.fillStyle=hh>0.9?"rgba(70,130,76,.72)":
          "rgba(42,92,52,.72)";
        g.beginPath();g.arc(X(wx),Y(wy),(8+h2*9)*k,0,7);g.fill();
        g.fillStyle="rgba(140,200,140,.35)";
        g.beginPath();
        g.arc(X(wx-4),Y(wy+4),(4+h2*5)*k,0,7);g.fill();
        if(hh<0.8)continue;
      }
      var pal=roofs[dist]||roofs.residential;
      var bw=(15+h2*27+(hh>0.88?20:0))*k;
      var bh=(13+hh*25+(h2>0.9?18:0))*k;
      g.save();
      g.translate(X(wx),Y(wy));
      g.rotate((distAng[dist]||0)+(hh-0.5)*0.6);
      g.globalAlpha=0.68+h2*0.28;
      g.fillStyle=pal[Math.floor(hh*pal.length*3)%pal.length];
      g.fillRect(-bw/2,-bh/2,bw,bh);
      g.globalAlpha=1;
      if(hh>0.58){
        g.fillStyle="rgba(255,226,165,"+(0.05+hh*0.08)+")";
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
    yield "fabric"; /* every column: slice budget */
  }
  yield "fabric done";
  /* lakes: green shore ring, deep water, lit promenade ticks */
  BEN.lakes.forEach(function(lk,li){
    path(benBlobPts({x:lk.x,y:lk.y,rx:lk.rx*1.14,ry:lk.ry*1.14},
      li*17+3));g.closePath();
    g.fillStyle="#2c5238";g.fill();
    path(benBlobPts(lk,li*17+3));g.closePath();
    var wg=g.createLinearGradient(X(lk.x-lk.rx),0,X(lk.x+lk.rx),0);
    wg.addColorStop(0,"#17506e");wg.addColorStop(1,"#0e3852");
    g.fillStyle=wg;g.fill();
    path(benBlobPts(lk,li*17+3));g.closePath();
    g.strokeStyle="rgba(205,235,250,.45)";g.lineWidth=3*k;
    g.stroke();
    for(var li2=0;li2<10;li2++){
      var la=li2/10*Math.PI*2+li;
      g.fillStyle="rgba(255,226,165,.85)";
      g.beginPath();
      g.arc(X(lk.x+Math.cos(la)*lk.rx*1.08),
        Y(lk.y+Math.sin(la)*lk.ry*1.08),4*k,0,7);g.fill();
    }
  });
  yield "lakes";
  /* Cubbon Park detail: curved paths + canopy clusters */
  var cub=BEN.cubbon;
  for(var cp3=0;cp3<5;cp3++){
    var cpa=cp3/5*Math.PI*2+0.4;
    path([[cub.x+Math.cos(cpa)*40,cub.y+Math.sin(cpa)*30],
      [cub.x+Math.cos(cpa+0.5)*cub.rx*0.55,
       cub.y+Math.sin(cpa+0.5)*cub.ry*0.55],
      [cub.x+Math.cos(cpa)*cub.rx*0.92,
       cub.y+Math.sin(cpa)*cub.ry*0.92]]);
    g.strokeStyle="rgba(222,208,175,.5)";g.lineWidth=7*k;
    g.lineCap="round";g.stroke();
  }
  for(var ct=0;ct<90;ct++){
    var cth=hash(ct*31,17),cta=cth*Math.PI*2;
    var ctr=Math.sqrt(hash(ct,41));
    disc(cub.x+Math.cos(cta)*ctr*cub.rx*0.9,
      cub.y+Math.sin(cta)*ctr*cub.ry*0.9,13+cth*12,
      cth>0.5?"rgba(46,104,58,.95)":"rgba(36,86,48,.95)",null);
  }
  /* Lalbagh: lake inside the garden + glasshouse vault */
  var lal=BEN.lalbagh;
  path(benBlobPts({x:lal.x+120,y:lal.y+90,rx:110,ry:80},71));
  g.closePath();g.fillStyle="#14425e";g.fill();
  g.save();g.translate(X(lal.x-40),Y(lal.y-30));g.rotate(0.3);
  g.fillStyle="#bfe0d8";g.fillRect(-70*k,-22*k,140*k,44*k);
  g.strokeStyle="rgba(60,90,84,.8)";g.lineWidth=2*k;
  for(var gr2=-60;gr2<=60;gr2+=20){
    g.beginPath();g.moveTo(gr2*k,-22*k);g.lineTo(gr2*k,22*k);
    g.stroke();}
  g.strokeRect(-70*k,-22*k,140*k,44*k);g.restore();
  for(var lt=0;lt<60;lt++){
    var lth=hash(lt*37,23),lta=lth*Math.PI*2;
    var ltr=Math.sqrt(hash(lt,53));
    disc(lal.x+Math.cos(lta)*ltr*lal.rx*0.88,
      lal.y+Math.sin(lta)*ltr*lal.ry*0.88,12+lth*11,
      lth>0.5?"rgba(50,110,62,.95)":"rgba(38,90,50,.95)",null);
  }
  yield "park detail";
  /* Outer Ring Road lit loop */
  var rr=BEN.ringRoad,rrPts=benEllipsePts(rr.cx,rr.cy,rr.rx,rr.ry,72);
  path(rrPts);g.strokeStyle="rgba(255,190,110,.15)";
  g.lineWidth=56*k;g.lineJoin="round";g.stroke();
  path(rrPts);g.strokeStyle="#4e524c";g.lineWidth=24*k;g.stroke();
  path(rrPts);g.strokeStyle="rgba(240,240,230,.35)";
  g.lineWidth=1.6*k;g.setLineDash([9*k,9*k]);g.stroke();
  g.setLineDash([]);
  rrPts.forEach(function(p,i){
    if(i%3)return;
    g.fillStyle="rgba(255,226,165,.9)";
    g.beginPath();g.arc(X(p[0]),Y(p[1]),4.2*k,0,7);g.fill();
  });
  yield "ring road";
  /* arterials + graph roads */
  [[[120,-50],[500,-700],[820,-1420]],
   [[-950,470],[-500,900],[-100,1500],[260,2100]],
   [[-950,470],[-1400,300]],
   [[494,-132],[900,60],[1250,220]],
   [[-410,-330],[-650,-1250],[-700,-2100]],
   [[-860,520],[-1100,1100],[-1250,1900]]]
  .forEach(function(r){
    path(benCurve(r,12));g.strokeStyle="#4c514b";
    g.lineWidth=22*k;g.lineCap="round";g.stroke();
    path(benCurve(r,12));g.strokeStyle="rgba(240,240,230,.3)";
    g.lineWidth=1.6*k;g.setLineDash([8*k,8*k]);g.stroke();
    g.setLineDash([]);
  });
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b],major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#565b52":"#494f47";
      g.lineWidth=(major?25:18)*k;g.lineCap="round";g.stroke();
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
        if(benOnGreen(tx,ty))continue;
        var th=hash(tx,ty);
        g.fillStyle=th>0.5?"rgba(42,116,58,.94)":"rgba(30,94,46,.94)";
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
  /* metro graph edges (render-only) + station dots */
  [[BEN.metroPurple,"#7b3fa0"],[BEN.metroGreen,"#1f9d55"]]
  .forEach(function(ml){
    var pts=benCurve(ml[0],10);
    path(pts);g.strokeStyle="rgba(0,0,0,.45)";
    g.lineWidth=13*k;g.lineCap="round";g.stroke();
    path(pts);g.strokeStyle=ml[1];g.lineWidth=6.5*k;g.stroke();
    pts.forEach(function(p,i){
      if(i%4)return;
      disc(p[0],p[1],11,"#eef2f6",ml[1]);
    });
  });
  disc(-950,470,17,"#ffffff","#22262e"); /* interchange */
  yield "metro edges";
  /* landmark plans (in scene, never markers) */
  /* Vidhana Soudha: granite block, quadrangle courtyards, east
     porch + steps facing Cubbon, single central dome on drum.
     No concentric target rings, no emblem copy. */
  var vs=BEN.vidhana;
  g.fillStyle="#3d5a40";
  g.fillRect(X(vs.x-150),Y(vs.y+95),300*k,190*k); /* grounds */
  g.fillStyle="#8d8574";
  g.fillRect(X(vs.x-95),Y(vs.y+48),190*k,96*k);
  g.strokeStyle="rgba(240,230,210,.55)";g.lineWidth=2*k;
  g.strokeRect(X(vs.x-95),Y(vs.y+48),190*k,96*k);
  [[-52,26],[52,26],[-52,-26],[52,-26]].forEach(function(o){
    g.fillStyle="#2f5c3a";
    g.fillRect(X(vs.x+o[0]-30),Y(vs.y+o[1]+15),60*k,30*k);
  });
  g.fillStyle="#a2987f";
  g.fillRect(X(vs.x-34),Y(vs.y+30),68*k,60*k);
  disc(vs.x,vs.y,27,"#7a6a58","#e8d8b8");
  disc(vs.x-6,vs.y+6,15,"#9a8870",null);
  for(var vc=0;vc<12;vc++){ /* 12-column east porch */
    disc(vs.x+104,vs.y-44+vc*8,3.4,"#e8dcc4",null);
  }
  [112,122,132].forEach(function(off){ /* steps east */
    g.fillStyle="rgba(222,208,175,.75)";
    g.fillRect(X(vs.x+off),Y(vs.y+34),5*k,68*k);
  });
  [[-95,-48],[95,-48],[-95,48],[95,48]].forEach(function(o){
    disc(vs.x+o[0],vs.y+o[1],8,"#c9b896","#e8d8b8");
  });
  /* High Court red massing, south Cubbon edge, generic */
  var hc=BEN.highCourt;
  g.fillStyle="#8a4636";
  g.fillRect(X(hc.x-70),Y(hc.y+30),140*k,60*k);
  g.strokeStyle="rgba(240,200,170,.6)";g.lineWidth=2*k;
  g.strokeRect(X(hc.x-70),Y(hc.y+30),140*k,60*k);
  disc(hc.x,hc.y,15,"#a85a44","#e8c9a0");
  /* stadium oval bowl NW of MG, pitch + floodlights */
  var st=BEN.stadium;
  g.beginPath();g.ellipse(X(st.x),Y(st.y),105*k,78*k,0.25,0,7);
  g.fillStyle="#6e7c84";g.fill();
  g.beginPath();g.ellipse(X(st.x),Y(st.y),82*k,58*k,0.25,0,7);
  g.fillStyle="#2e6b3e";g.fill();
  g.save();g.translate(X(st.x),Y(st.y));g.rotate(-0.25);
  g.fillStyle="#d8c9a0";g.fillRect(-6*k,-26*k,12*k,52*k);
  g.restore();
  [[-105,-60],[105,-60],[-105,60],[105,60]].forEach(function(o){
    disc(st.x+o[0],st.y+o[1],6,"#f4f8fc",null);
  });
  /* UB City generic glass tower + podium SW of MG */
  var ub=BEN.ubCity;
  g.fillStyle="#5c6a72";
  g.fillRect(X(ub.x-52),Y(ub.y+34),104*k,68*k);
  g.fillStyle="#7e96a4";
  g.fillRect(X(ub.x-24),Y(ub.y+24),48*k,48*k);
  g.strokeStyle="rgba(230,244,252,.7)";g.lineWidth=2*k;
  g.strokeRect(X(ub.x-24),Y(ub.y+24),48*k,48*k);
  disc(ub.x+36,ub.y-18,13,null,"rgba(240,248,252,.8)");
  yield "landmark plans";
  /* skyline clusters: MG/UB, east tech, south, north */
  [[-250,-250],[1050,-500],[-500,-1850],[450,1250]]
  .forEach(function(cl){
    for(var ti=0;ti<12;ti++){
      var th=hash(cl[0]+ti*31,cl[1]+ti*19);
      var tx=cl[0]+(th-0.5)*340,ty=cl[1]+(hash(ti,cl[1])-0.5)*300;
      if(benInLake(tx,ty,30)||benInGarden(tx,ty,10))continue;
      g.fillStyle=th>0.5?"#8d9aa2":"#7c8a92";
      var tw=(26+th*24)*k;
      g.fillRect(X(tx)-tw/2,Y(ty)-tw/2,tw,tw*0.85);
    }
  });
  yield "skyline";
  benBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  benBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return benBackdrop;
}
function scheduleBengaluruBackdrop(){
  if(benBackdrop||benBakeJob)return benBackdrop;
  var job={gen:buildBengaluruBackdropGen(),cancelled:false};
  benBakeJob=job;
  benBakeStats={slices:0,maxSliceMs:0,done:false,mb:0};
  function slice(){
    if(job.cancelled||benBakeJob!==job)return;
    var t0=performance.now();
    try{
      var r;
      do{var t1=performance.now();r=job.gen.next();
        var dt1=performance.now()-t1;
        if(dt1>benBakeStats.maxSliceMs){
          benBakeStats.maxSliceMs=dt1;
          benBakeStats.maxLabel=r.value||"done";}
      }while(!r.done&&performance.now()-t0<8);
      benBakeStats.slices++;
      if(r.done){benBakeJob=null;benBakeStats.done=true;return;}
    }catch(e){benBakeJob=null;return;}
    setTimeout(slice,0);
  }
  slice();
  return benBackdrop;
}
function freeBengaluruBackdrop(){
  if(benBakeJob){benBakeJob.cancelled=true;benBakeJob=null;}
  if(benBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(benBackdrop.canvas);
    benBackdrop=null;benBakeStats.done=false;
  }
}
function drawBengaluruBackdrop(){
  if(!isBengaluruTheme()){freeBengaluruBackdrop();return false;}
  var bd=benBackdrop||scheduleBengaluruBackdrop();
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

/* ---- gameplay lakes + metro viaduct: crisp over the backdrop.
   Opaque subject lines; shore detail fades only at city scale.
   Metro is render-only: no sim, cone or fairness reads it. ---- */
function drawBengaluruWaterfront(sc){
  if(!isBengaluruTheme()||sc<0.4)return;
  ctx.save();
  ctx.globalAlpha=Math.max(0.55,topviewLod(sc).shoreDetail);
  BEN.lakes.forEach(function(lk,li){
    if(!benVisible(lk.x,lk.y,lk.rx+220))return;
    benPolyWorld(benBlobPts({x:lk.x,y:lk.y,rx:lk.rx*1.14,
      ry:lk.ry*1.14},li*17+3),"rgba(44,82,56,.95)",null);
    benPolyWorld(benBlobPts(lk,li*17+3),"rgba(18,66,94,.97)",
      "rgba(205,235,250,.5)",Math.max(1.2,1.8*sc));
  });
  /* Purple/Green viaduct edges + station boxes */
  [[BEN.metroPurple,"#7b3fa0"],[BEN.metroGreen,"#1f9d55"]]
  .forEach(function(ml){
    var mp=benCurve(ml[0],10);
    benLineWorld(mp,"rgba(0,0,0,.45)",Math.max(1.6,11*sc));
    benLineWorld(mp,"rgba(150,158,166,.9)",Math.max(1.2,7*sc));
    benLineWorld(mp,ml[1],Math.max(1.2,3.4*sc));
    mp.forEach(function(p,i){
      if(i%4)return;
      if(!benVisible(p[0],p[1],180))return;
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
function benLean(h,sc){
  return typeof extrudeShiftForHeight==="function"?
    extrudeShiftForHeight(h,sc):[0,-Math.min(56,h*0.12*sc)];
}
function benCanopyCluster(cx,cy,rx,ry,count,seed,sc){
  for(var i=0;i<count;i++){
    var h=detailHash(seed+i*17,seed*3+i);
    var a=h*Math.PI*2,r=Math.sqrt(detailHash(i,seed+9));
    var x=cx+Math.cos(a)*r*rx,y=cy+Math.sin(a)*r*ry;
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
function drawBengaluruScene(sc){
  if(!isBengaluruTheme())return;
  var u=Math.max(0.35,sc)*(sc<0.9?2.2:(sc<1.6?1.5:1.05));
  /* MG Road: boulevard band south of the viaduct, station boxes
     (MG Road + Trinity), viaduct piers. Deck itself rides in the
     waterfront pass under roads so it never hides the cab. */
  if(benVisible(BEN.mg.x,BEN.mg.y,900)){
    var blvd=BEN.mgViaduct.map(function(p){
      return [p[0]-5,p[1]-24];});
    benLineWorld(blvd,"rgba(46,90,56,.92)",Math.max(2,10*sc));
    benLineWorld(blvd,"rgba(222,208,175,.4)",
      Math.max(1,2.4*sc),[10*sc,8*sc]);
    for(var bt=0;bt<26;bt++){ /* boulevard rain trees + benches */
      var bf=bt/25,seg=Math.min(4,Math.floor(bf*5));
      var sf=bf*5-seg;
      var a=BEN.mgViaduct[seg],b=BEN.mgViaduct[seg+1];
      var tx=a[0]+(b[0]-a[0])*sf-5,ty=a[1]+(b[1]-a[1])*sf-24;
      var ts=toScreen(tx,ty);
      if(ts[0]<-40||ts[0]>W+40||ts[1]<-40||ts[1]>H+40)continue;
      ctx.fillStyle="rgba(0,0,0,.3)";
      ctx.beginPath();ctx.arc(ts[0]+2*sc,ts[1]+3*sc,5.5*sc,0,7);
      ctx.fill();
      ctx.fillStyle="#2a6238";
      ctx.beginPath();ctx.arc(ts[0],ts[1],5.5*sc,0,7);ctx.fill();
      ctx.fillStyle="rgba(150,210,150,.4)";
      ctx.beginPath();
      ctx.arc(ts[0]-2*sc,ts[1]-2*sc,2.8*sc,0,7);ctx.fill();
      if(bt%2===0){
        ctx.fillStyle="#cbbfa4";
        ctx.fillRect(ts[0]+9*sc,ts[1]-1.4*sc,7*sc,2.8*sc);
      }
    }
    /* viaduct piers along the MG median */
    for(var pp=0;pp<20;pp++){
      var pf=pp/19,pseg=Math.min(4,Math.floor(pf*5));
      var psf=pf*5-pseg;
      var pa=BEN.mgViaduct[pseg],pb=BEN.mgViaduct[pseg+1];
      var px=pa[0]+(pb[0]-pa[0])*psf,py=pa[1]+(pb[1]-pa[1])*psf;
      var ps=toScreen(px,py);
      if(ps[0]<-30||ps[0]>W+30||ps[1]<-30||ps[1]>H+30)continue;
      ctx.fillStyle="rgba(0,0,0,.35)";
      ctx.beginPath();
      ctx.ellipse(ps[0]+4*sc,ps[1]+5*sc,7*sc,3.4*sc,0.6,0,7);
      ctx.fill();
      ctx.fillStyle="#9aa2aa";
      ctx.beginPath();ctx.arc(ps[0],ps[1],Math.max(1.8,3.2*sc),0,7);
      ctx.fill();
      ctx.strokeStyle="#7b3fa0";ctx.lineWidth=Math.max(1,1.4*sc);
      ctx.stroke();
    }
    /* station boxes: long roof, purple band, entrance totems */
    [[60,-35],[430,-120]].forEach(function(stn){
      benRectWorld(stn[0],stn[1],78,15,-0.23,"#7d868f",
        "rgba(240,244,248,.65)",Math.max(1,sc));
      benRectWorld(stn[0],stn[1],70,9,-0.23,"#9aa2aa",null);
      for(var sr=-30;sr<=30;sr+=10)
        benLineWorld([[stn[0]+sr,stn[1]-sr*0.23-6],
          [stn[0]+sr,stn[1]-sr*0.23+6]],
          "rgba(60,70,80,.5)",Math.max(1,1.1*sc));
      benLineWorld([[stn[0]-42,stn[1]+10],[stn[0]+42,stn[1]-9]],
        "#7b3fa0",Math.max(1.6,3.4*sc));
      [-30,0,30].forEach(function(off){
        var es=toScreen(stn[0]+off,stn[1]-off*0.23-16);
        ctx.fillStyle="#7b3fa0";
        ctx.beginPath();
        ctx.arc(es[0],es[1],Math.max(1.8,2.6*sc),0,7);ctx.fill();
        ctx.fillStyle="#fff";
        ctx.font="900 "+Math.max(5,4.6*sc)+"px system-ui";
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText("M",es[0],es[1]+0.5);
      });
    });
  }
  /* Cubbon Park west: organic canopy mass, curved paths,
     High Court red massing on the south edge. No rings. */
  if(benVisible(BEN.cubbon.x,BEN.cubbon.y,760)){
    benPolyWorld(benBlobPts(BEN.cubbon,5),"#274e30",
      "rgba(222,208,175,.35)",Math.max(1,sc));
    for(var cp4=0;cp4<5;cp4++){
      var ca=cp4/5*Math.PI*2+0.4,pts=[];
      for(var ci=0;ci<=8;ci++){
        var cf=ci/8;
        pts.push([BEN.cubbon.x+Math.cos(ca+cf*0.5)*cf*
          BEN.cubbon.rx*0.92,
          BEN.cubbon.y+Math.sin(ca+cf*0.5)*cf*BEN.cubbon.ry*0.92]);
      }
      benLineWorld(pts,"rgba(222,208,175,.5)",
        Math.max(1.2,4.4*sc));
    }
    benCanopyCluster(BEN.cubbon.x,BEN.cubbon.y,
      BEN.cubbon.rx*0.9,BEN.cubbon.ry*0.9,90,31,sc);
    var hc=BEN.highCourt;
    benRectWorld(hc.x,hc.y,150,64,0,"#7a3b2e",
      "rgba(240,200,170,.55)",Math.max(1,sc));
    benRectWorld(hc.x,hc.y,132,48,0,"#8a4636",null);
    for(var hw=-6;hw<=6;hw++)
      benLineWorld([[hc.x+hw*11,hc.y-20],[hc.x+hw*11,hc.y+20]],
        "rgba(60,28,20,.45)",Math.max(1,1.1*sc));
    var hs=toScreen(hc.x,hc.y);
    var hg=ctx.createRadialGradient(hs[0]-4*u,hs[1]-4*u,2*u,
      hs[0],hs[1],12*u);
    hg.addColorStop(0,"#c97a5e");hg.addColorStop(1,"#7a3b2e");
    ctx.fillStyle=hg;ctx.beginPath();
    ctx.arc(hs[0],hs[1],9*u,0,7);ctx.fill();
  }
  /* stadium oval NW of MG */
  if(benVisible(BEN.stadium.x,BEN.stadium.y,520)){
    var st=BEN.stadium,ss=toScreen(st.x,st.y);
    ctx.save();ctx.translate(ss[0],ss[1]);ctx.rotate(camPhi+0.25);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();ctx.ellipse(8*sc,10*sc,108*sc,80*sc,0,0,7);
    ctx.fill();
    ctx.fillStyle="#66727c";
    ctx.beginPath();ctx.ellipse(0,0,105*sc,78*sc,0,0,7);ctx.fill();
    ctx.fillStyle="#7e8c96";
    ctx.beginPath();ctx.ellipse(0,0,94*sc,68*sc,0,0,7);ctx.fill();
    ctx.fillStyle="#2e6b3e";
    ctx.beginPath();ctx.ellipse(0,0,80*sc,56*sc,0,0,7);ctx.fill();
    ctx.fillStyle="#d8c9a0";
    ctx.fillRect(-6*sc,-26*sc,12*sc,52*sc);
    ctx.restore();
    [[-105,-60],[105,-60],[-105,60],[105,60]].forEach(function(o){
      var fs=toScreen(st.x+o[0],st.y+o[1]);
      ctx.fillStyle="#f4f8fc";
      ctx.beginPath();
      ctx.arc(fs[0],fs[1],Math.max(2,4*sc),0,7);ctx.fill();
    });
  }
  /* Vidhana Soudha west backdrop: granite quadrangles, east
     12-column porch + steps, single dome on drum. Recognisable
     plan, never a target: one dome, offset highlight, no rings. */
  if(benVisible(BEN.vidhana.x,BEN.vidhana.y,640)){
    var vs=BEN.vidhana,vss=toScreen(vs.x,vs.y);
    benRectWorld(vs.x,vs.y,320,200,0,"#33543a",null);
    benCanopyCluster(vs.x-120,vs.y,60,84,22,47,sc);
    benCanopyCluster(vs.x+128,vs.y,44,84,16,53,sc);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(vss[0]+16*u,vss[1]+18*u,52*u,14*u,0.7,0,7);
    ctx.fill();
    benRectWorld(vs.x,vs.y,196,100,0,"#7d7462",
      "rgba(240,230,210,.55)",Math.max(1,1.2*sc));
    benRectWorld(vs.x,vs.y,182,88,0,"#8d8574",null);
    [[-54,27],[54,27],[-54,-27],[54,-27]].forEach(function(o){
      benRectWorld(vs.x+o[0],vs.y+o[1],62,32,0,"#2f5c3a",null);
      benRectWorld(vs.x+o[0],vs.y+o[1],50,22,0,"#356842",null);
    });
    benRectWorld(vs.x,vs.y,72,64,0,"#a2987f",
      "rgba(240,230,210,.6)",Math.max(1,sc));
    benRectWorld(vs.x,vs.y,54,48,0,"#b0a488",null);
    /* east porch: column row + steps toward Cubbon */
    for(var vc2=0;vc2<12;vc2++){
      var cs2=toScreen(vs.x+106,vs.y-44+vc2*8);
      ctx.fillStyle="#e8dcc4";
      ctx.beginPath();
      ctx.arc(cs2[0],cs2[1],Math.max(1.6,2.6*sc),0,7);ctx.fill();
    }
    [114,124,134].forEach(function(off){
      benRectWorld(vs.x+off,vs.y,6,72,0,
        "rgba(222,208,175,.8)",null);
    });
    [[-98,-50],[98,-50],[-98,50],[98,50]].forEach(function(o){
      var ws2=toScreen(vs.x+o[0],vs.y+o[1]);
      ctx.fillStyle="#c9b896";
      ctx.beginPath();
      ctx.arc(ws2[0],ws2[1],Math.max(2.2,5.5*sc),0,7);ctx.fill();
      ctx.strokeStyle="#8a7a5c";ctx.lineWidth=Math.max(1,sc);
      ctx.stroke();
    });
    var vl=benLean(BEN.vidhana.h,sc);
    var vdx=vss[0]+vl[0]*0.3,vdy=vss[1]+vl[1]*0.3;
    ctx.fillStyle="#6d5f4e"; /* drum */
    ctx.beginPath();ctx.arc(vdx,vdy,14*u,0,7);ctx.fill();
    var vg=ctx.createRadialGradient(vdx-7*u,vdy-7*u,3*u,
      vdx,vdy,20*u);
    vg.addColorStop(0,"#b8a888");vg.addColorStop(0.6,"#8d7c66");
    vg.addColorStop(1,"#5f5040");
    ctx.fillStyle=vg;ctx.beginPath();
    ctx.arc(vdx,vdy,11.5*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(255,240,210,.55)";
    ctx.lineWidth=Math.max(1,1.3*u);ctx.lineCap="round";
    ctx.beginPath(); /* single highlight arc, not a ring */
    ctx.arc(vdx,vdy,8*u,Math.PI*0.95,Math.PI*1.55);ctx.stroke();
    ctx.fillStyle="#f0d8b8"; /* finial, generic */
    ctx.beginPath();ctx.arc(vdx,vdy-12*u,2*u,0,7);ctx.fill();
  }
  /* UB City generic: podium, glass tower, helipad. No logo. */
  if(benVisible(BEN.ubCity.x,BEN.ubCity.y,520)){
    var ub=BEN.ubCity,us=toScreen(ub.x,ub.y);
    ctx.fillStyle="rgba(0,0,0,.32)";
    ctx.beginPath();
    ctx.ellipse(us[0]+14*u,us[1]+16*u,40*u,12*u,0.7,0,7);
    ctx.fill();
    benRectWorld(ub.x,ub.y,112,74,0.12,"#4e5a62",
      "rgba(230,244,252,.45)",Math.max(1,sc));
    benRectWorld(ub.x,ub.y,100,62,0.12,"#5c6a72",null);
    var ul=benLean(120,sc);
    var ux=us[0]+ul[0]*0.35,uy=us[1]+ul[1]*0.35;
    ctx.save();ctx.translate(ux,uy);ctx.rotate(camPhi+0.12);
    ctx.fillStyle="#33424e";
    ctx.fillRect(-25*u,-25*u,50*u,50*u);
    ctx.fillStyle="#6e8a9c";
    ctx.fillRect(-22*u,-22*u,44*u,44*u);
    ctx.strokeStyle="rgba(20,34,44,.55)";
    ctx.lineWidth=Math.max(1,1.1*u);
    for(var gi=-16;gi<=16;gi+=8){
      ctx.beginPath();ctx.moveTo(gi*u,-22*u);
      ctx.lineTo(gi*u,22*u);ctx.stroke();
      ctx.beginPath();ctx.moveTo(-22*u,gi*u);
      ctx.lineTo(22*u,gi*u);ctx.stroke();
    }
    ctx.fillStyle="rgba(190,224,255,.35)";
    ctx.fillRect(-22*u,-22*u,44*u,13*u);
    ctx.restore();
    var hp=toScreen(ub.x+38,ub.y-20);
    ctx.strokeStyle="rgba(240,248,252,.85)";
    ctx.lineWidth=Math.max(1.2,1.8*sc);
    ctx.beginPath();ctx.arc(hp[0],hp[1],Math.max(4,11*sc),0,7);
    ctx.stroke();
    ctx.fillStyle="#f4f8fc";
    ctx.font="900 "+Math.max(6,9*sc)+"px system-ui";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("H",hp[0],hp[1]+0.5);
  }
  /* Lalbagh south: canopy, lake, glasshouse vault */
  if(benVisible(BEN.lalbagh.x,BEN.lalbagh.y,760)){
    benPolyWorld(benBlobPts(BEN.lalbagh,19),"#274e30",
      "rgba(222,208,175,.35)",Math.max(1,sc));
    benPolyWorld(benBlobPts({x:BEN.lalbagh.x+120,
      y:BEN.lalbagh.y+90,rx:110,ry:80},71),
      "rgba(18,66,94,.97)","rgba(205,235,250,.45)",
      Math.max(1,1.4*sc));
    benCanopyCluster(BEN.lalbagh.x,BEN.lalbagh.y,
      BEN.lalbagh.rx*0.88,BEN.lalbagh.ry*0.88,70,61,sc);
    benRectWorld(BEN.lalbagh.x-40,BEN.lalbagh.y-30,132,42,0.3,
      "#8fb8ac","rgba(60,90,84,.85)",Math.max(1,sc));
    benLineWorld([[BEN.lalbagh.x-102,BEN.lalbagh.y-49],
      [BEN.lalbagh.x+22,BEN.lalbagh.y-11]],
      "rgba(240,250,246,.7)",Math.max(1.2,2*sc));
    for(var gr3=-60;gr3<=60;gr3+=20){
      var gx=BEN.lalbagh.x-40+gr3*Math.cos(0.3);
      var gy=BEN.lalbagh.y-30+gr3*Math.sin(0.3);
      benLineWorld([[gx-24*Math.sin(0.3),gy+24*Math.cos(0.3)],
        [gx+24*Math.sin(0.3),gy-24*Math.cos(0.3)]],
        "rgba(60,90,84,.65)",Math.max(1,1.2*sc));
    }
  }
}

/* ---- transit: metro trains + BMTC buses, render-only ---- */
function benRoutePoints(street){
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
function benPointAlong(rawPts,dist){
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
function benFadeNear(x,y){
  if(!G||!G.player)return 0.96;
  var pd=Math.hypot(x-G.player.x,y-G.player.y);
  return pd<46?0.22+0.74*Math.max(0,(pd-24)/22):0.96;
}
function drawBengaluruTransit(sc,nowMs){
  if(!isBengaluruTheme()||sc<0.5||typeof EDGES==="undefined")return;
  var t=(nowMs||performance.now())/1000;
  /* metro trains: silver generic EMU, line-colour band, no logo.
     Purple on the MG viaduct, Green on the west line. */
  [[BEN.mgViaduct,"#7b3fa0",120,1],
   [[[-900,1400],[-950,470],[-880,-250],[-800,-950]],
    "#1f9d55",300,-1]]
  .forEach(function(cfg){
    var pts=benCurve(cfg[0],10);
    var pos=benPointAlong(pts,cfg[2]+t*30*cfg[3]);
    var ang=cfg[3]>0?pos.ang:pos.ang+Math.PI;
    if(!benVisible(pos.x,pos.y,340))return;
    var s=toScreen(pos.x,pos.y);
    ctx.save();ctx.globalAlpha=benFadeNear(pos.x,pos.y);
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi+ang);
    ctx.scale(sc,sc);
    ctx.fillStyle="rgba(0,0,0,.38)";
    ctx.beginPath();ctx.ellipse(4,6,76,7,0,0,7);ctx.fill();
    ctx.fillStyle="rgba(90,96,104,.95)"; /* viaduct pillars */
    for(var vp=-66;vp<=66;vp+=22)ctx.fillRect(vp-1.6,-7,3.2,14);
    for(var car=0;car<6;car++){
      var cx=-70+car*23.5;
      ctx.fillStyle="#dfe4ea";
      roundRect(cx,-5.2,22,10.4,2);ctx.fill();
      ctx.fillStyle=cfg[1];
      ctx.fillRect(cx+0.6,-5.2,20.8,2.8);
      ctx.fillRect(cx+0.6,2.4,20.8,2.8);
      ctx.fillStyle="rgba(24,38,52,.92)";
      ctx.fillRect(cx+1.4,-1.6,19.2,3.2);
      ctx.fillStyle="#9aa4ae"; /* roof AC pods */
      ctx.fillRect(cx+5,-2.6,5,5.2);ctx.fillRect(cx+13,-2.6,5,5.2);
    }
    ctx.fillStyle="#39424e";
    roundRect(72,-4,4,8,1.6);ctx.fill();
    ctx.fillStyle="#fff7cc";
    ctx.beginPath();ctx.arc(75,-2.2,0.9,0,7);
    ctx.arc(75,2.2,0.9,0,7);ctx.fill();
    ctx.restore();
  });
  /* BMTC buses, generic current liveries: blue/white ordinary,
     light-blue Vajra AC. No operator logo text. */
  [["Mahatma Gandhi Road",0,1,"#1d4ed8","#f3f4f6"],
   ["Residency Road",260,-1,"#38b6d8","#e8f6fc"],
   ["Brigade Road",140,1,"#1d4ed8","#f3f4f6"]]
  .forEach(function(cfg){
    var pts=benRoutePoints(cfg[0]);
    if(pts.length<2)return;
    var pos=benPointAlong(pts,cfg[1]+t*11*cfg[2]);
    var ang=cfg[2]>0?pos.ang:pos.ang+Math.PI;
    var x=pos.x+Math.sin(ang)*4.6,y=pos.y-Math.cos(ang)*4.6;
    if(!benVisible(x,y,220))return;
    var s=toScreen(x,y);
    ctx.save();ctx.globalAlpha=benFadeNear(x,y);
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi+ang);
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
    ctx.fillStyle="#fff7cc";
    ctx.beginPath();ctx.arc(16.8,-2.6,0.85,0,7);
    ctx.arc(16.8,2.6,0.85,0,7);ctx.fill();
    ctx.fillStyle="#facc15";
    ctx.fillRect(16.9,-1.1,1.1,2.2);
    ctx.restore();
  });
}

/* ---- IRC signs: direction boards (English + Kannada glyph
   bar, generic strokes, never fake-translated), purple metro
   flag. Keep Left / GIVE WAY / 40 / bus / auto / no-parking
   painters are shared from 07d/07e; blades/signals/one-way/
   no-entry/STOP from shared furniture. IRC:67 shapes. ---- */
function benSignAt(x,y,paint,u){
  var s=toScreen(x,y);
  if(s[0]<-110||s[0]>W+110||s[1]<-110||s[1]>H+110)return;
  ctx.save();ctx.translate(s[0],s[1]);paint(u);ctx.restore();
}
/* Kannada-look glyph bar: abstract rounded strokes suggesting
   the script line on bilingual boards, not real text. */
function paintKannadaGlyphBar(u,w){
  ctx.strokeStyle="rgba(244,250,246,.92)";
  ctx.lineWidth=1.5*u;ctx.lineCap="round";
  var n=Math.max(4,Math.floor(w/(7*u)));
  for(var i=0;i<n;i++){
    var gx=-w/2+4*u+i*7*u;
    ctx.beginPath();
    ctx.arc(gx+2*u,0,2*u,Math.PI*0.15,Math.PI*1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx,2.6*u);ctx.lineTo(gx+4.4*u,2.6*u);ctx.stroke();
  }
}
function paintBenDirection(u,text){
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
  paintKannadaGlyphBar(u,w-18*u);ctx.restore();
  ctx.fillStyle="#f4faf6";
  ctx.font="800 "+(8.4*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText(text+" \u2192",0,4.6*u);
}
function paintBenMetroFlag(u){
  signPost(u,19*u);
  ctx.fillStyle="#3b1d5e";roundRect(-9*u,-13*u,18*u,24*u,3*u);
  ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.4*u;
  roundRect(-9*u,-13*u,18*u,24*u,3*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="900 "+(13*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("M",0,-4*u);
  ctx.fillStyle="#7b3fa0";ctx.fillRect(-6*u,3.4*u,12*u,2.6*u);
  ctx.fillStyle="#1f9d55";ctx.fillRect(-6*u,6.6*u,12*u,2.6*u);
}
/* ---- kerbside street detail (Seattle-parity furniture layer):
   rain-tree umbrella canopy with jacaranda/gulmohar accents, flower/tea stalls, planters, LED lamps.
   Deterministic hash placement along graph edges, culled to the
   view, capped per frame; no shadowBlur, no gradients. Drawn in
   the signs pass (over buildings, under cone/cars) so it reads
   at gameplay and district zoom alike. ---- */
function benCanopy(s,u,h){
  var pal=["#2a7a42", "#358a4c", "#7a5aa8"];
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
function drawBengaluruStreetDetail(sc,viewR){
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
      if(benOnGreen(x,y))continue;
      var s=toScreen(x,y);
      if(s[0]<-46||s[0]>W+46||s[1]<-46||s[1]>H+46)continue;
      budget--;
      if(h<0.46){ /* street tree */
      benCanopy(s,u,h);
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
        ctx.fillStyle="#eaf4ff";ctx.beginPath();
        ctx.arc(arm[0],arm[1]-8.6*u,1.7*u,0,7);ctx.fill();
      }else if(h<0.74){ /* planter with shrubs */
        ctx.fillStyle="#4c4238";
        ctx.fillRect(s[0]-5.4*u,s[1]-2.2*u,10.8*u,4.4*u);
        for(var pi2=0;pi2<4;pi2++){
          ctx.fillStyle=pi2%2?"#358a4c":"#2a7a42";
          ctx.beginPath();
          ctx.arc(s[0]-4*u+pi2*2.7*u,s[1]-2.6*u,2.1*u,0,7);
          ctx.fill();}
      }else{
      if(h<0.52){ /* hawker/tea stall: striped awning + crates */
        ctx.fillStyle="rgba(0,0,0,.3)";ctx.beginPath();
        ctx.ellipse(s[0]+2*u,s[1]+2.4*u,6.4*u,3*u,0.4,0,7);ctx.fill();
        for(var si2=0;si2<4;si2++){
          ctx.fillStyle=si2%2?"#f2ead8":"#d64541";
          ctx.fillRect(s[0]-6*u+si2*3*u,s[1]-4*u,3*u,8*u);}
        ctx.strokeStyle="rgba(60,44,30,.7)";
        ctx.lineWidth=Math.max(1,0.7*u);
        ctx.strokeRect(s[0]-6*u,s[1]-4*u,12*u,8*u);
        ctx.fillStyle="#7a5a38";
        ctx.fillRect(s[0]+6.6*u,s[1]-2*u,3*u,3*u);
        ctx.fillRect(s[0]+6.6*u,s[1]+1.4*u,3*u,3*u);
      }else if(h<0.78){ /* bollard row */
        ctx.fillStyle="rgba(228,232,238,.95)";
        for(var bo3=-1;bo3<=1;bo3++){ctx.beginPath();
          ctx.arc(s[0]+bo3*4*u,s[1],1.3*u,0,7);ctx.fill();
          ctx.fillStyle="rgba(40,40,44,.9)";
          ctx.beginPath();ctx.arc(s[0]+bo3*4*u,s[1],0.6*u,0,7);
          ctx.fill();ctx.fillStyle="rgba(228,232,238,.95)";}
      }else{ /* red post box (generic) */
        ctx.fillStyle="#b03030";
        ctx.fillRect(s[0]-2.2*u,s[1]-3*u,4.4*u,6*u);
        ctx.fillStyle="rgba(255,255,255,.85)";
        ctx.fillRect(s[0]-1.6*u,s[1]-2*u,3.2*u,1.1*u);
      }
      }
    }
  });
}
/* Cubbon edge canopy + paths and MG boulevard planters:
   Bengaluru green mass reaches the gameplay frame. */
function drawBengaluruLandmarkDetail(sc,viewR){
  var u=Math.max(0.6,Math.min(1.5,sc/1.9));
  if(benVisible(BEN.cubbon.x+180,BEN.cubbon.y-120,720)){
    for(var ti=0;ti<26;ti++){
      var th=detailHash(ti*7,41),th2=detailHash(41,ti*7);
      var tx=BEN.cubbon.x+(th-0.5)*BEN.cubbon.rx*1.7;
      var ty=BEN.cubbon.y+(th2-0.5)*BEN.cubbon.ry*1.7;
      if(!benInGarden(tx,ty,-14))continue;
      benCanopy(toScreen(tx,ty),u*1.25,th);
    }
    benLineWorld([[BEN.cubbon.x-260,BEN.cubbon.y-140],
      [BEN.cubbon.x+40,BEN.cubbon.y+30],
      [BEN.cubbon.x+280,BEN.cubbon.y+150]],
      "rgba(238,230,205,.42)",Math.max(1,2.4*sc));
    benLineWorld([[BEN.cubbon.x-120,BEN.cubbon.y+190],
      [BEN.cubbon.x+90,BEN.cubbon.y-40],
      [BEN.cubbon.x+300,BEN.cubbon.y-170]],
      "rgba(238,230,205,.34)",Math.max(1,2.2*sc));
  }
  if(benVisible(BEN.mg.x,BEN.mg.y,560)){
    for(var pi=-5;pi<=5;pi++){
      if(!pi)continue;
      var px=BEN.mg.x+pi*52,py=BEN.mg.y-pi*13-34;
      benRectWorld(px,py,30,7,-0.24,"#3d5a3a",
        "rgba(220,235,205,.4)",Math.max(1,sc*0.7));
      benCanopy(toScreen(px,py),u*0.8,detailHash(pi,53));
    }
  }
}
function drawBengaluruSigns(sc,viewR){
  if(!isBengaluruTheme()||typeof EDGES==="undefined")return;
  drawBengaluruStreetDetail(sc,viewR);
  drawBengaluruLandmarkDetail(sc,viewR);
  /* readable cull (Delhi R2 lesson): nothing below street
     scale, fewer signs, larger faces, never on park green */
  if(sc<1.25)return;
  var u=Math.max(0.68,Math.min(0.95,sc/2.9));
  var boards=["MG ROAD","CUBBON PARK","ULSOOR","BRIGADE RD"];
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
      if(benOnGreen(x,y))return;
      benSignAt(x,y,paint,u);
    }
    if(major&&e.i%5===0&&L>90)place(0.3,1,paintSpeed40);
    if(major&&e.i%7===1&&L>100)place(0.62,-1,paintKeepLeft);
    if(!major&&e.i%9===2&&L>80)place(0.82,1,paintGiveWay);
    if(major&&e.i%9===3&&L>100)place(0.45,1,paintNoParking);
    if(BEN.busStreets.indexOf(e.name)>=0&&e.i%4===0&&L>80)
      place(0.55,-1,paintBusFlag);
    if(e.name==="Mahatma Gandhi Road"&&e.i%3===0&&L>70)
      place(0.5,1,paintBenMetroFlag);
    if(e.name==="Brigade Road"&&e.i%3===0&&L>70)
      place(0.7,1,paintAutoFlag);
    if(major&&e.i%8===5&&L>110)
      place(0.4,-1,function(uu){
        paintBenDirection(uu,boards[e.i%boards.length]);});
  });
}

/* ---- validator / evidence info ---- */
function validateBengaluruAssets(){
  var errors=[];
  if(!currentMap||currentMap.id!=="bengaluru-mg")
    return {ok:false,errors:["not Bengaluru"]};
  if(!currentMap.introZoom)errors.push("introZoom off");
  if(BEN.vidhana.h!==46)errors.push("Vidhana height not 46");
  if(BEN.vidhana.x>=BEN.cubbon.x)
    errors.push("Vidhana not west of Cubbon");
  if(BEN.cubbon.x>=BEN.mg.x)
    errors.push("Cubbon not west of MG graph");
  if(Math.hypot(BEN.vidhana.x-BEN.mg.x,
     BEN.vidhana.y-BEN.mg.y)<700)
    errors.push("Vidhana shrunk onto MG Road");
  if(BEN.ubCity.x>-200||BEN.ubCity.y>-200)
    errors.push("UB City not south-west of MG");
  var ulsoor=BEN.lakes[0],hebbal=BEN.lakes[1];
  if(ulsoor.x<700)errors.push("Ulsoor not east");
  if(hebbal.y<1400)errors.push("Hebbal not north");
  if(BEN.lalbagh.y>-900)errors.push("Lalbagh not south");
  if(!benOnGreen(BEN.cubbon.x,BEN.cubbon.y))
    errors.push("sign cull misses Cubbon green");
  if(benOnGreen(BEN.mg.x,BEN.mg.y))
    errors.push("sign cull blocks MG Road");
  var busPts=benRoutePoints("Mahatma Gandhi Road");
  if(busPts.length<3)errors.push("bus route points "+busPts.length);
  var mb=Math.ceil(2600*0.26)*Math.ceil(5100*0.26)*4/1048576;
  if(mb>64)errors.push("backdrop over budget "+mb);
  /* caption pill (bottom ~54px) lands on fabric, not landmarks */
  var capY=BEN.frame.y-1650; /* caption pill top in world m */
  if(BEN.lalbagh.y-BEN.lalbagh.ry<capY)
    errors.push("Lalbagh under caption pill");
  BEN.lakes.forEach(function(lk){
    if(lk.y-lk.ry<capY)errors.push(lk.id+" under caption pill");
  });
  /* intro framing: Vidhana west + Ulsoor east inside frame */
  var fx0=BEN.frame.x-BEN.frame.w/2,fx1=BEN.frame.x+BEN.frame.w/2;
  if(BEN.vidhana.x-110<fx0||ulsoor.x+ulsoor.rx>fx1)
    errors.push("Vidhana/Ulsoor cropped by intro frame");
  var fy1=BEN.frame.y+BEN.frame.h/2;
  if(hebbal.y+hebbal.ry>fy1)
    errors.push("Hebbal cropped by intro frame");
  return {ok:errors.length===0,errors:errors,
    busPoints:busPts.length,backdropMB:Math.round(mb*10)/10,
    frame:BEN.frame,district:benDistrict(BEN.mg.x,BEN.mg.y),
    vidhanaFromMgM:Math.round(Math.hypot(
      BEN.vidhana.x-BEN.mg.x,BEN.vidhana.y-BEN.mg.y))};
}
function bengaluruTransitPositions(nowMs){
  var t=(nowMs||performance.now())/1000,out=[];
  var train=benPointAlong(benCurve(BEN.mgViaduct,10),120+t*30);
  out.push({kind:"metroPurple",x:Math.round(train.x),
    y:Math.round(train.y)});
  var green=benPointAlong(benCurve(
    [[-900,1400],[-950,470],[-880,-250],[-800,-950]],10),
    300-t*30);
  out.push({kind:"metroGreen",x:Math.round(green.x),
    y:Math.round(green.y)});
  var pts=benRoutePoints("Mahatma Gandhi Road");
  if(pts.length>1){
    var bus=benPointAlong(pts,t*11);
    out.push({kind:"bus",x:Math.round(bus.x),y:Math.round(bus.y)});
  }
  return out;
}
function bengaluruInfo(){
  return {backdropReady:!!benBackdrop,
    transit:bengaluruTransitPositions(),
    bake:{slices:benBakeStats.slices,
      maxSliceMs:Math.round(benBakeStats.maxSliceMs*10)/10,
      done:benBakeStats.done,mb:benBakeStats.mb,
      maxLabel:benBakeStats.maxLabel||null},
    validate:validateBengaluruAssets()};
}
