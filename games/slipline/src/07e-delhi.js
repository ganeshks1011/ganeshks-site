"use strict";
/* =====================================================================
   MODULE 7e · DELHI CITY ASSETS (city 3/13, Toronto/Mumbai template)
   Original procedural art only: no police/operator logos or crests,
   no satellite tiles. Map geometry is the OSM-derived Connaught
   Place graph in 01a-city-maps.js (attribution in map data).
   Pattern (07c/07d): one module like this (constants in the map's
   metre frame, backdrop bake, river/metro, landmark scene, transit,
   signs, validator) plus small named hooks in 07-render.js and
   introZoom:true on the map object.
   Geography is stylised-compressed: CP graph at (385,108), Kartavya
   Path axis south with Rashtrapati/Parliament west and India Gate
   east, Red Fort + Old Delhi north-east, Yamuna east, Ring Road
   and Outer Ring Road loops, ridge west. India Gate is backdrop
   only, never inside CP (ASSETS-DELHI P0). Landmarks paint opaque
   at every zoom on their true site; no POI labels.
   ===================================================================== */
var DEL={
  cp:{x:385,y:108},
  indiaGate:{x:980,y:-620,h:42},canopy:{x:1085,y:-620},
  rashtrapati:{x:-520,y:-620},parliament:{x:-185,y:-560},
  redFort:{x:800,y:1280},
  /* frame bottom is fabric/Yamuna only so the DELHI caption pill
     never covers a landmark (Mumbai R2 lesson) */
  frame:{x:315,y:100,w:2150,h:4550},
  kartavyaY:-620,
  /* Yamuna west bank curve (y north): river east of this line */
  yamuna:[[1120,-2400],[1060,-1500],[1010,-700],[1030,0],
    [980,700],[930,1280],[960,1900],[1040,2600]],
  bridges:[[-350,1010],[420,1025],[1280,945],[1850,975]],
  ringRoad:{cx:250,cy:150,rx:760,ry:1420},
  outerRing:{cx:250,cy:150,rx:1010,ry:1980},
  /* metro render-only graph edges: Yellow N-S, Blue E-W over the
     Yamuna, Violet SE. Station dots along each edge. */
  metroYellow:[[385,2350],[385,1500],[385,700],[385,108],
    [360,-500],[300,-1200],[240,-2000]],
  metroBlue:[[-700,108],[-100,108],[385,108],[800,140],
    [1080,170],[1500,220]],
  metroViolet:[[385,108],[520,-350],[700,-800],[860,-1350],
    [980,-1950]],
  busStreets:["Janpath","Outer Circle","Baba Kharak Singh Marg"]
};
function isDelhiTheme(){
  return !!(currentTheme&&currentTheme.id==="delhi");
}
function delYamunaX(y){
  var c=DEL.yamuna;
  if(y<=c[0][1])return c[0][0];
  for(var i=1;i<c.length;i++){
    if(y<=c[i][1]){
      var t=(y-c[i-1][1])/(c[i][1]-c[i-1][1]);
      var s=0.5-0.5*Math.cos(t*Math.PI);
      return c[i-1][0]+(c[i][0]-c[i-1][0])*s;
    }
  }
  return c[c.length-1][0];
}
/* Signs never sit on Central Park green (Mumbai cull lesson). */
function delOnGreen(x,y){
  return Math.hypot(x-DEL.cp.x,y-DEL.cp.y)<86;
}
function delDistrict(x,y){
  if(Math.hypot(x-DEL.cp.x,y-DEL.cp.y)<330)return "cp";
  if(y>820&&x>250)return "oldDelhi";
  if(y<-260&&x<650)return "lutyens";
  if(x<-350)return "west";
  if(y<-900)return "south";
  return "residential";
}
function delArchetypeDistrict(x,y){
  var d=delDistrict(x,y);
  if(d==="cp")return "downtown";
  if(d==="lutyens")return "waterfront";
  if(d==="oldDelhi"||d==="west")return "pioneer";
  return "belltown";
}
function delVisible(x,y,pad){
  var s=toScreen(x,y);
  return s[0]>-pad&&s[0]<W+pad&&s[1]>-pad&&s[1]<H+pad;
}
function delPolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
}
function delLineWorld(pts,color,lw,dash){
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
function delRectWorld(cx,cy,w,h,ang,fill,stroke,lw){
  var c=Math.cos(ang||0),s=Math.sin(ang||0),pts=[];
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){
    pts.push([cx+(q[0]*w/2)*c-(q[1]*h/2)*s,
      cy+(q[0]*w/2)*s+(q[1]*h/2)*c]);
  });
  delPolyWorld(pts,fill,stroke,lw);
  return pts;
}
function delCurve(pts,steps){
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
function delEllipsePts(cx,cy,rx,ry,n){
  var pts=[];
  for(var i=0;i<=n;i++){
    var a=i/n*Math.PI*2;
    pts.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]);
  }
  return pts;
}

/* ---- whole-city backdrop plate (bake once, LOD fade) ---- */
var delBackdrop=null,delBakeJob=null;
var delBakeStats={slices:0,maxSliceMs:0,done:false,mb:0};
function* buildDelhiBackdropGen(){
  var minX=-950,maxX=1650,minY=-2450,maxY=2650,k=0.26;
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
  /* dry warm land base, paler than Mumbai (dust haze read) */
  var lg=g.createLinearGradient(0,0,c.width,c.height);
  lg.addColorStop(0,"#4a463c");lg.addColorStop(0.55,"#454138");
  lg.addColorStop(1,"#3d3a33");
  g.fillStyle=lg;g.fillRect(0,0,c.width,c.height);
  yield "land";
  /* soft district tone patches (organic base, no flat slab) */
  for(var pi=0;pi<52;pi++){
    var ph=hash(pi*47,23),py2=-2200+ph*4600;
    var px2=-800+hash(pi,67)*1700;
    if(px2>delYamunaX(py2)-60)continue;
    g.fillStyle=ph>0.5?"rgba(128,110,82,.13)":"rgba(54,62,58,.15)";
    g.beginPath();
    g.ellipse(X(px2),Y(py2),(170+ph*300)*k,(120+ph*220)*k,
      ph*2.4,0,7);g.fill();
  }
  yield "tone patches";
  /* Lutyens green south + ridge west + gardens: big green masses
     are Delhi identity at city scale, under the fabric */
  [[80,-760,980,520],[-620,500,340,2100],[-80,-1500,760,520],
   [620,1750,520,420],[-450,1650,560,460]].forEach(function(p){
    g.fillStyle="rgba(38,74,44,.55)";
    g.beginPath();g.ellipse(X(p[0]),Y(p[1]),p[2]/2*k,p[3]/2*k,
      0.2,0,7);g.fill();
  });
  yield "greens";
  /* district fabric: jittered pos/size/angle, merged doubles,
     gaps; tone by district. No aligned grid at intro scale. */
  var roofs={cp:["#8d8474","#9a9180","#7e7666"],
    lutyens:["#6d6a58","#77735f","#625f4f"],
    oldDelhi:["#6a5747","#74604d","#5f4e3f","#7a6852"],
    west:["#5f5a50","#686258","#565149"],
    south:["#656056","#6e685c","#5b564c"],
    residential:["#605b51","#696359","#57534a","#71695c"]};
  var distAng={cp:0.3,lutyens:0.05,oldDelhi:0.5,west:-0.2,
    south:0.15,residential:-0.35};
  for(var bx=-900;bx<1100;bx+=36){
    for(var by=-2350;by<2600;by+=36){
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var wx=bx+(hh-0.5)*48,wy=by+(h2-0.5)*48;
      if(wx>delYamunaX(wy)-30)continue;
      if(hh<0.1)continue;
      if(Math.hypot(wx-DEL.cp.x,wy-DEL.cp.y)<250)continue;
      if(Math.abs(wy-DEL.kartavyaY)<95&&wx>-650&&wx<1150)continue;
      var dist=delDistrict(wx,wy);
      if(dist==="lutyens"&&hh<0.45)continue; /* bungalow green */
      var pal=roofs[dist]||roofs.residential;
      var bw=(20+h2*32+(hh>0.86?24:0))*k;
      var bh=(18+hh*30+(h2>0.88?22:0))*k;
      g.save();
      g.translate(X(wx),Y(wy));
      g.rotate((distAng[dist]||0)+(hh-0.5)*0.6);
      g.globalAlpha=0.5+h2*0.42;
      g.fillStyle=pal[Math.floor(hh*pal.length*3)%pal.length];
      g.fillRect(-bw/2,-bh/2,bw,bh);
      g.globalAlpha=1;
      if(hh>0.58){
        g.fillStyle="rgba(255,214,150,"+(0.05+hh*0.08)+")";
        g.fillRect(-bw/4,-bh/4,bw/3.4,bh/3.4);
      }
      g.restore();
    }
    yield "fabric"; /* every column: slice budget */
  }
  yield "fabric done";
  /* Yamuna: floodplain green, river band, lit bridges */
  var flood=[],river=[];
  for(var fy=minY;fy<=maxY;fy+=90){
    flood.push([delYamunaX(fy)-55,fy]);
    river.push([delYamunaX(fy),fy]);
  }
  var floodFar=flood.map(function(p){return [p[0]+620,p[1]];})
    .reverse();
  path(flood.concat(floodFar));g.closePath();
  g.fillStyle="#2c4a34";g.fill();
  var riverFar=river.map(function(p){return [p[0]+300,p[1]];})
    .reverse();
  path(river.concat(riverFar));g.closePath();
  var wg=g.createLinearGradient(X(900),0,X(1500),0);
  wg.addColorStop(0,"#14425e");wg.addColorStop(1,"#0d3049");
  g.fillStyle=wg;g.fill();
  path(river);g.strokeStyle="rgba(205,235,250,.5)";
  g.lineWidth=3.4*k;g.stroke();
  DEL.bridges.forEach(function(br){
    var bx2=delYamunaX(br[0]);
    path([[bx2-190,br[0]],[bx2+330,br[0]+26]]);
    g.strokeStyle="rgba(0,0,0,.4)";g.lineWidth=20*k;
    g.lineCap="round";g.stroke();
    path([[bx2-190,br[0]+9],[bx2+330,br[0]+35]]);
    g.strokeStyle="#c9ccd2";g.lineWidth=15*k;g.stroke();
    for(var li=0;li<9;li++){
      g.fillStyle="rgba(255,226,165,.95)";
      g.beginPath();
      g.arc(X(bx2-160+li*58),Y(br[0]+12+li*3),4.6*k,0,7);g.fill();
    }
  });
  yield "yamuna";
  /* Kartavya Path lawns + canals: green axis Rashtrapati->India
     Gate, the south identity stripe */
  g.fillStyle="#2e5a38";
  g.fillRect(X(-640),Y(DEL.kartavyaY+88),1780*k,176*k);
  g.fillStyle="#356842";
  g.fillRect(X(-640),Y(DEL.kartavyaY+52),1780*k,104*k);
  [-34,34].forEach(function(off){
    path([[-620,DEL.kartavyaY+off],[1120,DEL.kartavyaY+off]]);
    g.strokeStyle="rgba(120,190,220,.65)";g.lineWidth=9*k;
    g.stroke();
  });
  path([[-640,DEL.kartavyaY],[1140,DEL.kartavyaY]]);
  g.strokeStyle="#565049";g.lineWidth=30*k;g.lineCap="round";
  g.stroke();
  path([[-640,DEL.kartavyaY],[1140,DEL.kartavyaY]]);
  g.strokeStyle="rgba(240,240,230,.4)";g.lineWidth=1.8*k;
  g.setLineDash([10*k,10*k]);g.stroke();g.setLineDash([]);
  yield "kartavya";
  /* Ring Road + Outer Ring Road lit loops */
  [DEL.outerRing,DEL.ringRoad].forEach(function(rr,ri){
    var pts=delEllipsePts(rr.cx,rr.cy,rr.rx,rr.ry,72);
    path(pts);g.strokeStyle="rgba(255,190,110,.16)";
    g.lineWidth=(ri?64:48)*k;g.lineJoin="round";g.stroke();
    path(pts);g.strokeStyle=ri?"#59524a":"#4e4a44";
    g.lineWidth=(ri?26:20)*k;g.stroke();
    path(pts);g.strokeStyle="rgba(240,240,230,.35)";
    g.lineWidth=1.6*k;g.setLineDash([9*k,9*k]);g.stroke();
    g.setLineDash([]);
    pts.forEach(function(p,i){
      if(i%3)return;
      g.fillStyle="rgba(255,226,165,.9)";
      g.beginPath();g.arc(X(p[0]),Y(p[1]),4.2*k,0,7);g.fill();
    });
  });
  yield "ring roads";
  /* arterials + graph roads */
  [[[-700,-1900],[-300,-900],[100,0],[300,900],[520,1900]],
   [[-800,1500],[-200,900],[385,400],[700,-200],[900,-1100]],
   [[385,108],[360,-500],[300,-1200]],
   [[-650,-620],[-200,-300],[385,108],[700,600]]]
  .forEach(function(r){
    path(delCurve(r,12));g.strokeStyle="#4e4a44";
    g.lineWidth=22*k;g.lineCap="round";g.stroke();
    path(delCurve(r,12));g.strokeStyle="rgba(240,240,230,.3)";
    g.lineWidth=1.6*k;g.setLineDash([8*k,8*k]);g.stroke();
    g.setLineDash([]);
  });
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b],major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#554f47":"#49453f";
      g.lineWidth=(major?25:18)*k;g.lineCap="round";g.stroke();
    });
  }
  yield "roads";
  /* Connaught Place circles: three concentric rings + radials +
     Central Park. The rings are the top-view identity. */
  disc(DEL.cp.x,DEL.cp.y,246,"#5d574c",null);
  [232,168,104].forEach(function(r){
    disc(DEL.cp.x,DEL.cp.y,r,null,"#6a6357");
    g.beginPath();g.arc(X(DEL.cp.x),Y(DEL.cp.y),r*k,0,7);
    g.strokeStyle="#3f3c36";g.lineWidth=24*k;g.stroke();
    g.beginPath();g.arc(X(DEL.cp.x),Y(DEL.cp.y),r*k,0,7);
    g.strokeStyle="rgba(240,240,230,.4)";g.lineWidth=1.6*k;
    g.setLineDash([8*k,8*k]);g.stroke();g.setLineDash([]);
  });
  /* white colonnade block bands between the rings */
  [200,136].forEach(function(r){
    g.beginPath();g.arc(X(DEL.cp.x),Y(DEL.cp.y),r*k,0,7);
    g.strokeStyle="#cfc6b2";g.lineWidth=30*k;g.stroke();
    g.beginPath();g.arc(X(DEL.cp.x),Y(DEL.cp.y),r*k,0,7);
    g.strokeStyle="rgba(90,80,64,.55)";g.lineWidth=2*k;g.stroke();
  });
  for(var ra=0;ra<7;ra++){
    var ang=ra/7*Math.PI*2+0.42;
    path([[DEL.cp.x+Math.cos(ang)*80,DEL.cp.y+Math.sin(ang)*80],
      [DEL.cp.x+Math.cos(ang)*330,DEL.cp.y+Math.sin(ang)*330]]);
    g.strokeStyle="#4a463f";g.lineWidth=24*k;g.lineCap="round";
    g.stroke();
  }
  disc(DEL.cp.x,DEL.cp.y,80,"#2f5c3a","rgba(240,230,200,.5)");
  disc(DEL.cp.x,DEL.cp.y,52,null,"rgba(240,230,200,.4)");
  disc(DEL.cp.x,DEL.cp.y,13,"#9fd8e8",null);
  yield "cp circles";
  /* metro graph edges (render-only) + station dots */
  [[DEL.metroYellow,"#f2c230"],[DEL.metroBlue,"#3a7bd5"],
   [DEL.metroViolet,"#8a5fc0"]].forEach(function(ml){
    var pts=delCurve(ml[0],10);
    path(pts);g.strokeStyle="rgba(0,0,0,.45)";
    g.lineWidth=13*k;g.lineCap="round";g.stroke();
    path(pts);g.strokeStyle=ml[1];g.lineWidth=6.5*k;g.stroke();
    pts.forEach(function(p,i){
      if(i%4)return;
      disc(p[0],p[1],11,"#eef2f6",ml[1]);
    });
  });
  disc(DEL.cp.x,DEL.cp.y,17,"#ffffff","#22262e");
  yield "metro edges";
  /* landmark plans (in scene, never markers) */
  /* India Gate: sandstone arch block, opening, NO dome, hexagon */
  var ig=DEL.indiaGate;
  g.fillStyle="#6a6357";
  g.beginPath();
  for(var hi=0;hi<6;hi++){
    var ha=hi/6*Math.PI*2+0.26;
    var hx=X(ig.x+Math.cos(ha)*105),hy=Y(ig.y+Math.sin(ha)*105);
    if(hi===0)g.moveTo(hx,hy);else g.lineTo(hx,hy);
  }
  g.closePath();g.fill();
  g.fillStyle="#b98a5e";
  g.fillRect(X(ig.x-42),Y(ig.y+30),84*k,60*k);
  g.fillStyle="#241c14";
  g.fillRect(X(ig.x-17),Y(ig.y+24),34*k,48*k);
  g.strokeStyle="#e8c9a0";g.lineWidth=2.4*k;
  g.strokeRect(X(ig.x-42),Y(ig.y+30),84*k,60*k);
  disc(DEL.canopy.x,DEL.canopy.y,26,"#a87f56","#e8c9a0");
  disc(DEL.canopy.x,DEL.canopy.y,12,"#c9a06a",null);
  /* Rashtrapati: wings + central dome (generic silhouette) */
  var rp=DEL.rashtrapati;
  g.fillStyle="#9a8a74";
  g.fillRect(X(rp.x-120),Y(rp.y+52),240*k,104*k);
  g.fillStyle="#8a7a64";
  g.fillRect(X(rp.x-58),Y(rp.y+62),116*k,124*k);
  disc(rp.x,rp.y,40,"#a8503f","#e8c9a0");
  disc(rp.x,rp.y,20,"#c97a66",null);
  /* Parliament: circular colonnade ring + small dome (generic) */
  var pa=DEL.parliament;
  disc(pa.x,pa.y,72,"#8d7c66","rgba(240,230,210,.65)");
  disc(pa.x,pa.y,52,"#6d5f4e",null);
  disc(pa.x,pa.y,24,"#9a7a5a","#e8d8b8");
  /* Red Fort: red sandstone walls, bastions, gate (generic) */
  var rf=DEL.redFort;
  g.fillStyle="#7a3b2e";
  g.fillRect(X(rf.x-130),Y(rf.y+95),260*k,190*k);
  g.fillStyle="#8a4636";
  g.fillRect(X(rf.x-112),Y(rf.y+78),224*k,156*k);
  g.strokeStyle="#d89a7a";g.lineWidth=3*k;
  g.strokeRect(X(rf.x-130),Y(rf.y+95),260*k,190*k);
  [[-130,-95],[130,-95],[-130,95],[130,95],[0,-95],[0,95]]
  .forEach(function(o){disc(rf.x+o[0],rf.y+o[1],20,"#9a5240",
    "#e0aa88");});
  g.fillStyle="#5d2c22";
  g.fillRect(X(rf.x-22),Y(rf.y-78),44*k,34*k);
  g.fillStyle="rgba(46,90,56,.8)";
  g.fillRect(X(rf.x-90),Y(rf.y+55),180*k,70*k);
  yield "landmark plans";
  /* skyline clusters: CP outer towers, south + north-west */
  [[640,420],[-420,1850],[120,-1650],[-620,-1250]]
  .forEach(function(cl){
    for(var ti=0;ti<12;ti++){
      var th=hash(cl[0]+ti*31,cl[1]+ti*19);
      var tx=cl[0]+(th-0.5)*340,ty=cl[1]+(hash(ti,cl[1])-0.5)*300;
      if(tx>delYamunaX(ty)-40)continue;
      g.fillStyle=th>0.5?"#a8b2ba":"#939ea8";
      var tw=(26+th*24)*k;
      g.fillRect(X(tx)-tw/2,Y(ty)-tw/2,tw,tw*0.85);
    }
  });
  yield "skyline";
  delBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  delBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return delBackdrop;
}
function scheduleDelhiBackdrop(){
  if(delBackdrop||delBakeJob)return delBackdrop;
  var job={gen:buildDelhiBackdropGen(),cancelled:false};
  delBakeJob=job;
  delBakeStats={slices:0,maxSliceMs:0,done:false,mb:0};
  function slice(){
    if(job.cancelled||delBakeJob!==job)return;
    var t0=performance.now();
    try{
      var r;
      do{var t1=performance.now();r=job.gen.next();
        var dt1=performance.now()-t1;
        if(dt1>delBakeStats.maxSliceMs){
          delBakeStats.maxSliceMs=dt1;
          delBakeStats.maxLabel=r.value||"done";}
      }while(!r.done&&performance.now()-t0<8);
      delBakeStats.slices++;
      if(r.done){delBakeJob=null;delBakeStats.done=true;return;}
    }catch(e){delBakeJob=null;return;}
    setTimeout(slice,0);
  }
  slice();
  return delBackdrop;
}
function freeDelhiBackdrop(){
  if(delBakeJob){delBakeJob.cancelled=true;delBakeJob=null;}
  if(delBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(delBackdrop.canvas);
    delBackdrop=null;delBakeStats.done=false;
  }
}
function drawDelhiBackdrop(){
  if(!isDelhiTheme()){freeDelhiBackdrop();return false;}
  var bd=delBackdrop||scheduleDelhiBackdrop();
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
     to gameplay scale, never a dark void south of the graph */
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

/* ---- gameplay river + metro viaduct: crisp over the backdrop.
   Opaque subject lines; shore detail fades only at city scale. ---- */
function drawDelhiWaterfront(sc){
  if(!isDelhiTheme()||sc<0.4)return;
  ctx.save();
  ctx.globalAlpha=Math.max(0.55,topviewLod(sc).shoreDetail);
  var y0=cam.y-1100,y1=cam.y+1100,pts=[],far=[],y;
  for(y=y0;y<=y1;y+=36){
    pts.push([delYamunaX(y),y]);
    far.unshift([delYamunaX(y)+620,y]);
  }
  delPolyWorld(pts.concat(far),"rgba(16,58,84,.97)",null);
  delLineWorld(pts,"rgba(205,235,250,.5)",Math.max(1.2,1.8*sc));
  delLineWorld(pts.map(function(p){return [p[0]-26,p[1]];}),
    "rgba(52,96,62,.9)",Math.max(2,26*sc)); /* floodplain */
  /* metro viaduct edges east/north (elevated), station boxes */
  [[DEL.metroBlue,"#3a7bd5"],[DEL.metroYellow,"#f2c230"],
   [DEL.metroViolet,"#8a5fc0"]].forEach(function(ml){
    var mp=delCurve(ml[0],10);
    /* CP metro is underground: thin dashed edge through the
       centre, elevated viaduct only outside it */
    for(var si2=1;si2<mp.length;si2++){
      var mx2=(mp[si2][0]+mp[si2-1][0])/2,
          my2=(mp[si2][1]+mp[si2-1][1])/2;
      var under=Math.hypot(mx2-DEL.cp.x,my2-DEL.cp.y)<300;
      delLineWorld([mp[si2-1],mp[si2]],
        under?"rgba(0,0,0,.3)":"rgba(0,0,0,.45)",
        Math.max(1.4,(under?5:11)*sc),under?[6*sc,6*sc]:null);
      delLineWorld([mp[si2-1],mp[si2]],ml[1],
        Math.max(1.2,(under?2.2:4.6)*sc),under?[6*sc,6*sc]:null);
    }
    mp.forEach(function(p,i){
      if(i%4)return;
      if(Math.hypot(p[0]-DEL.cp.x,p[1]-DEL.cp.y)<240)return;
      if(!delVisible(p[0],p[1],160))return;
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
function delLean(h,sc){
  return typeof extrudeShiftForHeight==="function"?
    extrudeShiftForHeight(h,sc):[0,-Math.min(56,h*0.12*sc)];
}
function drawDelhiScene(sc){
  if(!isDelhiTheme())return;
  var u=Math.max(0.35,sc)*(sc<0.9?2.2:(sc<1.6?1.5:1.05));
  /* Connaught Place: Central Park + white colonnade ring bands
     with arch ticks, gaps at the radials, metro entrances.
     Opaque over generic fabric at the true site, every zoom. */
  if(delVisible(DEL.cp.x,DEL.cp.y,620)){
    var cs=toScreen(DEL.cp.x,DEL.cp.y);
    ctx.save();ctx.translate(cs[0],cs[1]);ctx.rotate(camPhi);
    [200,136].forEach(function(r){
      ctx.strokeStyle="#b3a98f";
      ctx.lineWidth=Math.max(3,23*sc);
      ctx.beginPath();ctx.arc(0,0,r*sc,0,7);ctx.stroke();
      ctx.strokeStyle="rgba(90,80,64,.6)";
      ctx.lineWidth=Math.max(1,1.6*sc);
      [r-14,r+14].forEach(function(rr){
        ctx.beginPath();ctx.arc(0,0,rr*sc,0,7);ctx.stroke();
      });
      /* colonnade arch rhythm on the inner face */
      ctx.strokeStyle="rgba(70,60,46,.75)";
      ctx.lineWidth=Math.max(1,1.3*sc);
      for(var ai=0;ai<56;ai++){
        var aa=ai/56*Math.PI*2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(aa)*(r-12)*sc,Math.sin(aa)*(r-12)*sc);
        ctx.lineTo(Math.cos(aa)*(r-4)*sc,Math.sin(aa)*(r-4)*sc);
        ctx.stroke();
      }
      /* roof segmentation: block joints across the band */
      ctx.strokeStyle="rgba(70,60,46,.55)";
      ctx.lineWidth=Math.max(1,1.2*sc);
      for(var ji=0;ji<36;ji++){
        var ja=ji/36*Math.PI*2+0.05;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ja)*(r-11)*sc,Math.sin(ja)*(r-11)*sc);
        ctx.lineTo(Math.cos(ja)*(r+11)*sc,Math.sin(ja)*(r+11)*sc);
        ctx.stroke();
      }
      /* shopfront glow ticks */
      ctx.fillStyle="rgba(255,205,130,.8)";
      for(var gi=0;gi<28;gi++){
        var ga=gi/28*Math.PI*2+0.11;
        ctx.beginPath();
        ctx.arc(Math.cos(ga)*(r-15)*sc,Math.sin(ga)*(r-15)*sc,
          Math.max(1.2,1.7*sc),0,7);ctx.fill();
      }
    });
    /* Central Park green, paths, fountain, flag pole (pole only) */
    ctx.fillStyle="#2f5c3a";
    ctx.beginPath();ctx.arc(0,0,80*sc,0,7);ctx.fill();
    ctx.strokeStyle="rgba(240,230,200,.45)";
    ctx.lineWidth=Math.max(1,1.4*sc);
    [62,40].forEach(function(r){
      ctx.beginPath();ctx.arc(0,0,r*sc,0,7);ctx.stroke();
    });
    for(var pa2=0;pa2<6;pa2++){
      var pang=pa2/6*Math.PI*2;
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.lineTo(Math.cos(pang)*78*sc,Math.sin(pang)*78*sc);
      ctx.stroke();
    }
    ctx.fillStyle="#9fd8e8";
    ctx.beginPath();ctx.arc(0,0,11*sc,0,7);ctx.fill();
    ctx.fillStyle="#eaf6fb";
    ctx.beginPath();ctx.arc(0,0,4*sc,0,7);ctx.fill();
    ctx.fillStyle="#e8e2d4";
    ctx.beginPath();ctx.arc(26*sc,-20*sc,Math.max(1.6,2.2*sc),0,7);
    ctx.fill();
    ctx.restore();
    /* Rajiv Chowk metro entrances: generic stair headhouses */
    for(var mi=0;mi<8;mi++){
      var ma=mi/8*Math.PI*2+0.2;
      var mx=DEL.cp.x+Math.cos(ma)*96,my=DEL.cp.y+Math.sin(ma)*96;
      delRectWorld(mx,my,17,11,ma,"#7d7668",
        "rgba(240,235,220,.7)",Math.max(1,sc));
      var ms=toScreen(mx,my);
      ctx.fillStyle="#f2c230";
      ctx.beginPath();ctx.arc(ms[0],ms[1],Math.max(2,2.6*sc),0,7);
      ctx.fill();
    }
  }
  /* Kartavya Path lawns strip (south axis, opaque) */
  if(delVisible(250,DEL.kartavyaY,900)){
    delRectWorld(250,DEL.kartavyaY,1780,150,0,"#2e5a38",null);
    delRectWorld(250,DEL.kartavyaY,1780,96,0,"#356842",null);
    [-34,34].forEach(function(off){
      delLineWorld([[-620,DEL.kartavyaY+off],
        [1120,DEL.kartavyaY+off]],
        "rgba(120,190,220,.7)",Math.max(1.5,7*sc));
    });
    delLineWorld([[-640,DEL.kartavyaY],[1140,DEL.kartavyaY]],
      "#565049",Math.max(2,26*sc));
    delLineWorld([[-640,DEL.kartavyaY],[1140,DEL.kartavyaY]],
      "rgba(240,240,230,.45)",Math.max(1,1.4*sc),[8*sc,8*sc]);
  }
  /* India Gate: red/buff sandstone arch, stepped piers, NO dome
     (canopy separate east), hexagon plaza. 42m, backdrop site. */
  if(delVisible(DEL.indiaGate.x,DEL.indiaGate.y,560)){
    var ig=DEL.indiaGate,gs=toScreen(ig.x,ig.y);
    var hex=[];
    for(var hi=0;hi<6;hi++){
      var ha=hi/6*Math.PI*2+0.26;
      hex.push([ig.x+Math.cos(ha)*78,ig.y+Math.sin(ha)*78]);
    }
    delPolyWorld(hex,"#4a5a44","rgba(240,230,210,.4)",
      Math.max(1,sc));
    ctx.fillStyle="rgba(0,0,0,.32)";
    ctx.beginPath();
    ctx.ellipse(gs[0]+20*u,gs[1]+22*u,46*u,16*u,0.7,0,7);ctx.fill();
    delRectWorld(ig.x,ig.y,92,64,0,"#b98a5e",
      "rgba(90,58,34,.7)",Math.max(1,1.2*sc));
    delRectWorld(ig.x,ig.y,62,42,0,null,
      "rgba(90,58,34,.5)",Math.max(1,sc));
    delRectWorld(ig.x,ig.y,36,54,0,"#241c14",
      "rgba(240,220,180,.75)",Math.max(1,1.2*sc));
    delRectWorld(ig.x,ig.y,17,36,0,null,
      "rgba(240,220,180,.45)",Math.max(1,sc*0.8));
    [-30,30].forEach(function(ox){
      delRectWorld(ig.x+ox,ig.y,13,58,0,"#a87a52",
        "rgba(90,58,34,.6)",Math.max(1,sc));
    });
    /* canopy east: small dome on pillars, separate from arch */
    var ks=toScreen(DEL.canopy.x,DEL.canopy.y);
    ctx.fillStyle="#8a6a48";
    ctx.beginPath();ctx.arc(ks[0],ks[1],13*u,0,7);ctx.fill();
    var kg=ctx.createRadialGradient(ks[0]-5*u,ks[1]-5*u,3*u,
      ks[0],ks[1],14*u);
    kg.addColorStop(0,"#d8b890");kg.addColorStop(1,"#8a6a4a");
    ctx.fillStyle=kg;ctx.beginPath();
    ctx.arc(ks[0],ks[1],10*u,0,7);ctx.fill();
  }
  /* Rashtrapati Bhavan generic: long wings, central dome */
  if(delVisible(DEL.rashtrapati.x,DEL.rashtrapati.y,620)){
    var rp=DEL.rashtrapati,rs=toScreen(rp.x,rp.y);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(rs[0]+18*u,rs[1]+20*u,52*u,15*u,0.7,0,7);ctx.fill();
    delRectWorld(rp.x,rp.y,238,96,0,"#9a8a74",
      "rgba(240,230,210,.55)",Math.max(1,sc));
    delRectWorld(rp.x,rp.y,110,118,0,"#8a7a64",
      "rgba(240,230,210,.5)",Math.max(1,sc));
    for(var wi=-5;wi<=5;wi++){
      if(!wi)continue;
      delLineWorld([[rp.x+wi*20,rp.y-40],[rp.x+wi*20,rp.y+40]],
        "rgba(52,42,32,.5)",Math.max(1,1.1*sc));
    }
    var rl=delLean(55,sc);
    var rdx=rs[0]+rl[0]*0.3,rdy=rs[1]+rl[1]*0.3;
    var rg=ctx.createRadialGradient(rdx-8*u,rdy-8*u,4*u,rdx,rdy,24*u);
    rg.addColorStop(0,"#d89a84");rg.addColorStop(0.6,"#a8503f");
    rg.addColorStop(1,"#74322a");
    ctx.fillStyle=rg;ctx.beginPath();
    ctx.arc(rdx,rdy,15*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(255,220,190,.6)";
    ctx.lineWidth=Math.max(1,1.2*u);
    [0.7,0.42].forEach(function(f){
      ctx.beginPath();ctx.arc(rdx,rdy,15*u*f,0,7);ctx.stroke();
    });
    ctx.fillStyle="#f0d8b8";
    ctx.beginPath();ctx.arc(rdx,rdy-15*u,2.2*u,0,7);ctx.fill();
  }
  /* Parliament generic: circular colonnade ring, small dome */
  if(delVisible(DEL.parliament.x,DEL.parliament.y,520)){
    var pa3=DEL.parliament,ps=toScreen(pa3.x,pa3.y);
    ctx.save();ctx.translate(ps[0],ps[1]);ctx.rotate(camPhi);
    ctx.strokeStyle="#96846a";ctx.lineWidth=Math.max(3,17*sc);
    ctx.beginPath();ctx.arc(0,0,62*sc,0,7);ctx.stroke();
    ctx.strokeStyle="rgba(250,240,220,.6)";
    ctx.lineWidth=Math.max(1,1.6*sc);
    [72,52].forEach(function(r){
      ctx.beginPath();ctx.arc(0,0,r*sc,0,7);ctx.stroke();
    });
    ctx.fillStyle="#5d5042";
    ctx.beginPath();ctx.arc(0,0,50*sc,0,7);ctx.fill();
    ctx.strokeStyle="rgba(240,230,210,.55)";
    ctx.lineWidth=Math.max(1,1.2*sc);
    for(var ci=0;ci<40;ci++){
      var ca=ci/40*Math.PI*2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ca)*54*sc,Math.sin(ca)*54*sc);
      ctx.lineTo(Math.cos(ca)*70*sc,Math.sin(ca)*70*sc);
      ctx.stroke();
    }
    ctx.fillStyle="#3d5a40";
    ctx.beginPath();ctx.arc(0,0,34*sc,0,7);ctx.fill();
    ctx.restore();
    var pl=delLean(32,sc);
    var pdx=ps[0]+pl[0]*0.3,pdy=ps[1]+pl[1]*0.3;
    var pg=ctx.createRadialGradient(pdx-6*u,pdy-6*u,3*u,pdx,pdy,16*u);
    pg.addColorStop(0,"#d8b890");pg.addColorStop(1,"#8a6a4a");
    ctx.fillStyle=pg;ctx.beginPath();
    ctx.arc(pdx,pdy,10*u,0,7);ctx.fill();
  }
  /* Red Fort generic: red sandstone walls, bastions, gate, lawns */
  if(delVisible(DEL.redFort.x,DEL.redFort.y,640)){
    var rf=DEL.redFort;
    delRectWorld(rf.x,rf.y,262,192,0,"#7a3b2e",
      "rgba(240,200,170,.55)",Math.max(1,1.2*sc));
    delRectWorld(rf.x,rf.y,226,158,0,"#8a4636",
      "rgba(240,200,170,.4)",Math.max(1,sc));
    delRectWorld(rf.x-38,rf.y+10,120,96,0,"rgba(46,90,56,.9)",null);
    [52,78].forEach(function(ox){
      delRectWorld(rf.x+ox,rf.y+34,34,52,0,"#c9a888",
        "rgba(90,50,36,.6)",Math.max(1,sc));
      delRectWorld(rf.x+ox,rf.y-34,34,44,0,"#b89878",
        "rgba(90,50,36,.6)",Math.max(1,sc));
    });
    delLineWorld([[rf.x-100,rf.y],[rf.x+100,rf.y]],
      "rgba(240,220,190,.5)",Math.max(1,2.4*sc));
    delLineWorld([[rf.x,rf.y-80],[rf.x,rf.y+80]],
      "rgba(240,220,190,.4)",Math.max(1,2*sc));
    for(var bi=-4;bi<=4;bi++){
      delLineWorld([[rf.x+bi*28,rf.y-92],[rf.x+bi*28,rf.y-74]],
        "rgba(60,28,20,.6)",Math.max(1,1.2*sc));
    }
    [[-131,-96],[131,-96],[-131,96],[131,96],[0,-96],[0,96]]
    .forEach(function(o){
      var bs=toScreen(rf.x+o[0],rf.y+o[1]);
      ctx.fillStyle="#9a5240";
      ctx.beginPath();ctx.arc(bs[0],bs[1],Math.max(3,17*sc),0,7);
      ctx.fill();
      ctx.strokeStyle="rgba(240,200,170,.6)";
      ctx.lineWidth=Math.max(1,sc);ctx.stroke();
      ctx.fillStyle="#c97a5e";
      ctx.beginPath();ctx.arc(bs[0],bs[1],Math.max(1.6,8*sc),0,7);
      ctx.fill();
    });
    delRectWorld(rf.x,rf.y-96,46,30,0,"#5d2c22",
      "rgba(240,200,170,.6)",Math.max(1,sc));
  }
}

/* ---- transit: metro trains + DTC/cluster buses, render-only ---- */
function delRoutePoints(street){
  var pts=[];
  EDGES.forEach(function(e){
    if(e.name!==street)return;
    pts.push(NODES[e.a]);pts.push(NODES[e.b]);
  });
  pts.sort(function(p,q){return p.y-q.y;});
  var out=[];
  pts.forEach(function(p){
    if(!out.length||Math.hypot(p.x-out[out.length-1].x,
      p.y-out[out.length-1].y)>4)out.push(p);
  });
  return out;
}
function delPointAlong(rawPts,dist){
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
function delFadeNear(x,y){
  if(!G||!G.player)return 0.96;
  var pd=Math.hypot(x-G.player.x,y-G.player.y);
  return pd<46?0.22+0.74*Math.max(0,(pd-24)/22):0.96;
}
function drawDelhiTransit(sc,nowMs){
  if(!isDelhiTheme()||sc<0.5||typeof EDGES==="undefined")return;
  var t=(nowMs||performance.now())/1000;
  /* metro trains: silver generic EMU, line-colour band, no logo */
  /* elevated stretches only: Blue east of CP, Yellow north,
     Violet south-east; CP itself is underground */
  [[[[700,128],[1080,170],[1500,220]],"#3a7bd5",80,1],
   [[[385,2350],[385,1500],[385,820]],"#f2c230",300,-1],
   [[[620,-560],[860,-1350],[980,-1950]],"#8a5fc0",200,1]]
  .forEach(function(cfg){
    var pts=delCurve(cfg[0],10);
    var pos=delPointAlong(pts,cfg[2]+t*30*cfg[3]);
    var ang=cfg[3]>0?pos.ang:pos.ang+Math.PI;
    if(!delVisible(pos.x,pos.y,340))return;
    var s=toScreen(pos.x,pos.y);
    ctx.save();ctx.globalAlpha=delFadeNear(pos.x,pos.y);
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi+ang);
    ctx.scale(sc,sc);
    ctx.fillStyle="rgba(0,0,0,.38)";
    ctx.beginPath();ctx.ellipse(4,5,76,6,0,0,7);ctx.fill();
    for(var car=0;car<6;car++){
      var cx=-70+car*23.5;
      ctx.fillStyle="#dfe4ea";
      roundRect(cx,-4.4,22,8.8,1.8);ctx.fill();
      ctx.fillStyle=cfg[1];
      ctx.fillRect(cx+0.6,-4.4,20.8,2.4);
      ctx.fillRect(cx+0.6,2,20.8,2.4);
      ctx.fillStyle="rgba(24,38,52,.92)";
      ctx.fillRect(cx+1.4,-1.3,19.2,2.6);
    }
    ctx.fillStyle="#39424e";
    roundRect(72,-4,4,8,1.6);ctx.fill();
    ctx.fillStyle="#fff7cc";
    ctx.beginPath();ctx.arc(75,-2.2,0.9,0,7);
    ctx.arc(75,2.2,0.9,0,7);ctx.fill();
    ctx.restore();
  });
  /* city buses: green DTC-style + orange cluster, generic */
  [["Janpath",0,1,"#2e8a4a"],["Outer Circle",420,-1,"#e07a1f"],
   ["Baba Kharak Singh Marg",200,1,"#2e8a4a"]]
  .forEach(function(cfg){
    var pts=delRoutePoints(cfg[0]);
    if(pts.length<2)return;
    var pos=delPointAlong(pts,cfg[1]+t*11*cfg[2]);
    var ang=cfg[2]>0?pos.ang:pos.ang+Math.PI;
    var x=pos.x+Math.sin(ang)*4.6,y=pos.y-Math.cos(ang)*4.6;
    if(!delVisible(x,y,220))return;
    var s=toScreen(x,y);
    ctx.save();ctx.globalAlpha=delFadeNear(x,y);
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi+ang);
    ctx.scale(sc,sc);
    ctx.fillStyle="rgba(0,0,0,.38)";
    ctx.beginPath();ctx.ellipse(3,4,19,5.6,0,0,7);ctx.fill();
    ctx.fillStyle=cfg[3];
    roundRect(-17,-4.6,34,9.2,2.2);ctx.fill();
    ctx.fillStyle="#f3f4f6";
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

/* ---- IRC signs: No Parking, metro/auto flags. Keep Left /
   GIVE WAY / 40 / bus flag painters are shared from 07d;
   blades/signals/one-way/no-entry/STOP from shared furniture.
   Shape/colour per IRC:67, generic, no agency logos. ---- */
function delSignAt(x,y,paint,u){
  var s=toScreen(x,y);
  if(s[0]<-100||s[0]>W+100||s[1]<-100||s[1]>H+100)return;
  ctx.save();ctx.translate(s[0],s[1]);paint(u);ctx.restore();
}
function paintNoParking(u){
  signPost(u,17*u);
  ctx.fillStyle="#14509e";ctx.beginPath();
  ctx.arc(0,0,11*u,0,7);ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3*u;
  ctx.beginPath();ctx.arc(0,0,9.6*u,0,7);ctx.stroke();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=2.6*u;
  ctx.beginPath();ctx.moveTo(-6.8*u,6.8*u);
  ctx.lineTo(6.8*u,-6.8*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="900 "+(10*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("P",0,0.5*u);
}
function paintMetroFlag(u){
  signPost(u,19*u);
  ctx.fillStyle="#14509e";roundRect(-9*u,-13*u,18*u,24*u,3*u);
  ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.4*u;
  roundRect(-9*u,-13*u,18*u,24*u,3*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="900 "+(13*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("M",0,-4*u);
  ctx.fillStyle="#f2c230";ctx.fillRect(-6*u,3.4*u,12*u,2.6*u);
  ctx.fillStyle="#3a7bd5";ctx.fillRect(-6*u,6.6*u,12*u,2.6*u);
}
function paintAutoFlag(u){
  signPost(u,19*u);
  ctx.fillStyle="#14532d";roundRect(-10*u,-12*u,20*u,22*u,3*u);
  ctx.fill();
  ctx.strokeStyle="#facc15";ctx.lineWidth=1.4*u;
  roundRect(-10*u,-12*u,20*u,22*u,3*u);ctx.stroke();
  ctx.fillStyle="#facc15";
  roundRect(-6*u,-8*u,12*u,8*u,3*u);ctx.fill();
  ctx.fillStyle="#14532d";ctx.fillRect(-6*u,-2.4*u,12*u,2.4*u);
  ctx.fillStyle="#fff";ctx.font="900 "+(5.6*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("AUTO",0,5.6*u);
}
function drawDelhiSigns(sc,viewR){
  if(!isDelhiTheme()||typeof EDGES==="undefined")return;
  /* sign cull: smaller cap, sparser, outside the kerb, never on
     Central Park green or in the road, no green direction boards */
  var u=Math.max(0.52,Math.min(0.86,sc/3.3));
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
      if(delOnGreen(x,y))return;
      delSignAt(x,y,paint,u);
    }
    if(major&&e.i%5===0&&L>80)place(0.3,1,paintSpeed40);
    if(major&&e.i%7===1&&L>90)place(0.62,-1,paintKeepLeft);
    if(!major&&e.i%9===2&&L>70)place(0.82,1,paintGiveWay);
    if(major&&e.i%11===3&&L>90)place(0.45,1,paintNoParking);
    if(DEL.busStreets.indexOf(e.name)>=0&&e.i%4===0&&L>70)
      place(0.55,-1,paintBusFlag);
    if((e.name==="Inner Circle"||e.name==="Outer Circle")&&
       e.i%3===0&&L>60)place(0.5,1,paintMetroFlag);
    if(e.name==="Janpath"&&e.i%2===0&&L>70)
      place(0.7,1,paintAutoFlag);
  });
}

/* ---- validator / evidence info ---- */
function validateDelhiAssets(){
  var errors=[];
  if(!currentMap||currentMap.id!=="delhi-cp")
    return {ok:false,errors:["not Delhi"]};
  if(!currentMap.introZoom)errors.push("introZoom off");
  if(DEL.indiaGate.h!==42)errors.push("India Gate height not 42");
  if(Math.hypot(DEL.indiaGate.x-DEL.cp.x,
     DEL.indiaGate.y-DEL.cp.y)<700)
    errors.push("India Gate inside CP");
  if(DEL.rashtrapati.x>=DEL.parliament.x)
    errors.push("Rashtrapati not west of Parliament");
  if(DEL.parliament.x>=DEL.cp.x)
    errors.push("Parliament not west of CP");
  if(DEL.redFort.x>delYamunaX(DEL.redFort.y))
    errors.push("Red Fort east of Yamuna");
  if(DEL.redFort.y<900)errors.push("Red Fort not NE");
  if(delYamunaX(0)<900)errors.push("Yamuna too west");
  var busPts=delRoutePoints("Janpath");
  if(busPts.length<3)errors.push("bus route points "+busPts.length);
  var mb=Math.ceil(2600*0.26)*Math.ceil(5100*0.26)*4/1048576;
  if(mb>64)errors.push("backdrop over budget "+mb);
  /* caption pill (bottom ~54px) lands on fabric, not landmarks */
  var capY=DEL.frame.y-DEL.frame.h/2+300;
  if(DEL.indiaGate.y<capY||DEL.rashtrapati.y<capY)
    errors.push("landmark under caption pill");
  return {ok:errors.length===0,errors:errors,
    busPoints:busPts.length,backdropMB:Math.round(mb*10)/10,
    frame:DEL.frame,district:delDistrict(DEL.cp.x,DEL.cp.y),
    indiaGateFromCpM:Math.round(Math.hypot(
      DEL.indiaGate.x-DEL.cp.x,DEL.indiaGate.y-DEL.cp.y))};
}
function delhiTransitPositions(nowMs){
  var t=(nowMs||performance.now())/1000,out=[];
  var train=delPointAlong(delCurve(
    [[700,128],[1080,170],[1500,220]],10),80+t*30);
  out.push({kind:"metro",x:Math.round(train.x),
    y:Math.round(train.y)});
  var pts=delRoutePoints("Janpath");
  if(pts.length>1){
    var bus=delPointAlong(pts,t*11);
    out.push({kind:"bus",x:Math.round(bus.x),y:Math.round(bus.y)});
  }
  return out;
}
function delhiInfo(){
  return {backdropReady:!!delBackdrop,
    transit:delhiTransitPositions(),
    bake:{slices:delBakeStats.slices,
      maxSliceMs:Math.round(delBakeStats.maxSliceMs*10)/10,
      done:delBakeStats.done,mb:delBakeStats.mb,
      maxLabel:delBakeStats.maxLabel||null},
    validate:validateDelhiAssets()};
}
