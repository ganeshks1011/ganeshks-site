"use strict";
/* =====================================================================
   MODULE 7d · MUMBAI CITY ASSETS (city 2/13, Toronto template)
   Original procedural art only: no hotel/police/operator logos or
   crests, no satellite tiles. Map geometry is the OSM-derived
   Fort graph in 01a-city-maps.js (attribution in map data).
   Pattern (from 07c-toronto.js): one module like this (constants
   in the map's metre frame, backdrop bake, waterfront, landmark
   scene, transit, signs, validator) plus small named hooks in
   07-render.js and introZoom:true on the map object.
   Geography is stylised-compressed: Fort graph at origin, Colaba
   tip + Gateway/Taj SE backdrop, Marine Drive arc west, CSMT
   north, Worli + Bandra-Worli Sea Link + Bandra far north.
   No auto-rickshaws: they are barred south of Bandra/Sion.
   ===================================================================== */
var MUM={
  gateway:{x:402,y:-640,h:26},taj:{x:282,y:-715},
  csmt:{x:300,y:575},rajabai:{x:-545,y:-305,h:85},
  oval:{x:-475,y:-115},horniman:{x:118,y:-264},
  flora:{x:-72,y:-192},churchgate:{x:-445,y:195},
  worli:{x:-705,y:1520},bandra:{x:-330,y:2520},
  /* frame bottom sits south of the Colaba tip so the MUMBAI
     caption lands over water, never over Gateway/Taj (R2 P0) */
  frame:{x:-140,y:850,w:2050,h:4200},
  /* Marine Drive: Back Bay arc, ~22m east of the west shore,
     Nariman Point tip SE sweeping west then north (R2 P0) */
  marineDrive:[[-533,-520],[-613,-320],[-666,-40],[-686,260],
    [-703,520],[-718,720]],
  seaLink:[[-745,1480],[-905,1850],[-880,2200],[-680,2450],
    [-520,2580]],
  railCentral:[[300,575],[365,1150],[330,1800],[285,2500],
    [250,3250]],
  railWestern:[[-445,195],[-520,850],[-565,1550],[-500,2250],
    [-360,2900],[-300,3300]],
  busStreets:["Shahid Bhagat Singh Marg","Veer Nariman Road",
    "P D Mello Road"]
};
function isMumbaiTheme(){
  return !!(currentTheme&&currentTheme.id==="mumbai");
}
/* Shoreline curves in game metres (y north). West = Back Bay /
   Arabian Sea, east = harbour. Peninsula tapers to Colaba tip. */
/* Smooth coasts (R2 P0): cosine-interpolated control points, no
   piecewise-linear kinks at intro scale. West = Back Bay curve
   (Colaba tip, Nariman sweep, Worli bulge); east = harbour. */
function mumCoastX(ctrl,y){
  if(y<=ctrl[0][0])return ctrl[0][1];
  for(var i=1;i<ctrl.length;i++){
    if(y<=ctrl[i][0]){
      var t=(y-ctrl[i-1][0])/(ctrl[i][0]-ctrl[i-1][0]);
      var s=0.5-0.5*Math.cos(t*Math.PI);
      return ctrl[i-1][1]+(ctrl[i][1]-ctrl[i-1][1])*s;
    }
  }
  return ctrl[ctrl.length-1][1];
}
var MUM_WEST=[[-1400,-260],[-900,-60],[-700,-330],[-520,-556],
  [-250,-652],[0,-690],[400,-715],[800,-745],[1300,-792],
  [1800,-838],[2300,-812],[2800,-745],[3400,-680]];
var MUM_EAST=[[-1400,300],[-900,230],[-700,360],[-520,520],
  [-250,575],[0,600],[400,625],[800,610],[1300,555],
  [1800,480],[2300,400],[2800,340],[3400,300]];
function mumWestX(y){return mumCoastX(MUM_WEST,y);}
function mumEastX(y){return mumCoastX(MUM_EAST,y);}
/* Signs never sit on the Horniman/Oval greens (R2 P0 cull). */
function mumOnGreen(x,y){
  if(Math.hypot(x-MUM.horniman.x,y-MUM.horniman.y)<62)return true;
  var dx=(x-MUM.oval.x)/58,dy=(y-MUM.oval.y)/132;
  return dx*dx+dy*dy<1;
}
function mumDistrict(x,y){
  if(y>2300)return "bandra";
  if(y>1100)return "worli";
  if(x<-330&&y<800)return "deco";
  if(y>260)return "chawl";
  if(x>330)return "port";
  return "fort";
}
function mumArchetypeDistrict(x,y){
  var d=mumDistrict(x,y);
  if(d==="deco")return "waterfront";
  if(d==="chawl"||d==="port")return "pioneer";
  if(d==="bandra"||d==="worli")return "belltown";
  return "downtown";
}
function mumVisible(x,y,pad){
  var s=toScreen(x,y);
  return s[0]>-pad&&s[0]<W+pad&&s[1]>-pad&&s[1]<H+pad;
}
function mumPolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
}
function mumLineWorld(pts,color,lw,dash){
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
function mumRectWorld(cx,cy,w,h,ang,fill,stroke,lw){
  var c=Math.cos(ang||0),s=Math.sin(ang||0),pts=[];
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){
    pts.push([cx+(q[0]*w/2)*c-(q[1]*h/2)*s,
      cy+(q[0]*w/2)*s+(q[1]*h/2)*c]);
  });
  mumPolyWorld(pts,fill,stroke,lw);
  return pts;
}
function mumCurve(pts,steps){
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

/* ---- whole-city backdrop plate (bake once, LOD fade) ---- */
var mumBackdrop=null,mumBakeJob=null;
var mumBakeStats=newBakeStats();
function* buildMumbaiBackdropGen(){
  var minX=-1080,maxX=980,minY=-1280,maxY=3350,k=0.30;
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
  /* Arabian Sea + harbour */
  var wg=g.createLinearGradient(0,0,c.width,0);
  wg.addColorStop(0,"#0d3a56");wg.addColorStop(0.5,"#103f5c");
  wg.addColorStop(1,"#0a2c44");
  g.fillStyle=wg;g.fillRect(0,0,c.width,c.height);
  yield "sea";
  /* peninsula land */
  var land=[];
  for(var ly=minY;ly<=maxY;ly+=90)land.push([mumWestX(ly),ly]);
  for(var ry=maxY;ry>=minY;ry-=90)land.push([mumEastX(ry),ry]);
  path(land);g.closePath();
  var lg=g.createLinearGradient(0,0,c.width,c.height);
  lg.addColorStop(0,"#454036");lg.addColorStop(0.55,"#3d3a33");
  lg.addColorStop(1,"#37342e");
  g.fillStyle=lg;g.fill();
  g.strokeStyle="rgba(235,220,180,.65)";g.lineWidth=4*k;g.stroke();
  g.strokeStyle="rgba(160,215,245,.35)";g.lineWidth=9*k;g.stroke();
  yield "sea+land";
  /* soft district tone patches under the fabric (organic base,
     no flat slab / checker read at intro scale, R2 P0) */
  for(var pi=0;pi<46;pi++){
    var ph=hash(pi*53,19),py2=-1000+ph*4200;
    var px2=mumWestX(py2)+120+hash(pi,71)*
      Math.max(80,mumEastX(py2)-mumWestX(py2)-240);
    g.fillStyle=ph>0.5?"rgba(120,104,80,.13)":"rgba(52,58,66,.15)";
    g.beginPath();
    g.ellipse(X(px2),Y(py2),(150+ph*260)*k,(110+ph*200)*k,
      ph*2.4,0,7);g.fill();
  }
  yield "tone patches";
  /* district fabric blocks, tone by district */
  var roofs={fort:["#5d5347","#685c4e","#544a3f","#635243"],
    deco:["#756a58","#7f7460","#6a6050"],
    chawl:["#5d5347","#66584a","#574c40","#6a5c4c"],
    port:["#565c63","#60666d","#4c5258"],
    worli:["#5d5a52","#686258","#54504a"],
    bandra:["#625e54","#6c665a","#59554c"]};
  /* Organic fabric (R2 P0): jittered position/size/angle per
     block, district base angle, merged double-blocks and gaps.
     No aligned grid survives at intro scale. */
  var distAng={fort:0.1,deco:-0.42,chawl:0.24,port:0.02,
    worli:-0.18,bandra:0.3};
  for(var bx=-980;bx<900;bx+=40){ /* r2 merged parcels */
    for(var by=-1150;by<3300;by+=40){
      if(((by+1150)/40)%2===0)yield "fabric"; /* perf r1 slice cap */
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var wx=bx+fabricRowShift(by,40)+(hh-0.5)*13,wy=by+(h2-0.5)*13; /* r3 row stagger */
      if(wx<mumWestX(wy)+26||wx>mumEastX(wy)-26)continue;
      if(hh<0.035)continue; /* lanes / courtyards (R3: intro-mid void) */
      var dist=mumDistrict(wx,wy);
      var pal=roofs[dist]||roofs.fort;
      var bw=(32+h2*22+(hh>0.86?18:0))*k;
      var bh=(30+hh*20+(h2>0.88?16:0))*k;
      var fp=fabricParcelPlan(bx,by,40); /* blockers2 block plan */
      if(fp.skip)continue;
      bw*=fp.wMul;bh*=fp.hMul;wx+=fp.dx;wy+=fp.dy;
      g.save();
      if(fabricOnRoad(wx,wy))continue; /* r3: no parcel on a road */
      g.translate(X(wx),Y(wy));
      g.rotate(fabricStreetAngle(wx,wy,(distAng[dist]||0))); /* r3 street-aligned */
      g.globalAlpha=0.930+(h2-0.5)*0.04;
      g.fillStyle=fabricRoofPaint(pal,wx,wy,hh);
      g.fillRect(-bw/2,-bh/2,bw,bh);
      g.globalAlpha=1;
      if(hh>0.55){ /* lit roof patch, sparse */
        g.fillStyle="rgba(255,214,150,"+(0.02+0.035*fabricValue(wx,wy))+")";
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
  }
  /* maidans + gardens */
  [[-475,-115,118,258],[118,-264,104,104],[-330,2520,170,112],
   [-120,1500,205,148],[60,700,158,120]].forEach(function(p){
    /* r2 P1-4: bounded maidan, not a green wash: desaturated
       fill, hard edge, inner path ring, canopy masses inside */
    g.fillStyle="#2c4632";
    g.beginPath();g.ellipse(X(p[0]),Y(p[1]),p[2]/2*k,p[3]/2*k,
      0,0,7);g.fill();
    g.strokeStyle="rgba(214,198,160,.55)";g.lineWidth=Math.max(1,3*k);
    g.stroke();
    g.strokeStyle="rgba(198,180,142,.4)";g.lineWidth=Math.max(1,2.4*k);
    g.beginPath();g.ellipse(X(p[0]),Y(p[1]),p[2]*0.36*k,p[3]*0.36*k,
      0,0,7);g.stroke();
    for(var mt=0;mt<5;mt++){
      var mh=hash(p[0]+mt*37,p[1]-mt*23);
      fabricCanopyMass(g,X(p[0]+(mh-0.5)*p[2]*0.55),
        Y(p[1]+(hash(mt,p[0])-0.5)*p[3]*0.55),(13+mh*10)*k,mh);
    }
  });
  yield "maidans";
  /* rail bands: Western + Central + Harbour */
  [MUM.railWestern,MUM.railCentral,
   [[300,575],[470,900],[430,1500],[380,2200]]].forEach(function(r){
    path(mumCurve(r,10));g.strokeStyle="#26262c";
    g.lineWidth=20*k;g.lineCap="round";g.stroke();
    path(mumCurve(r,10));g.strokeStyle="rgba(210,190,230,.4)";
    g.lineWidth=1.8*k;g.stroke();
  });
  yield "rail";
  /* graph roads + arterials north */
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b],major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#45403a":"#3c3833";
      g.lineWidth=(major?24:17)*k;g.lineCap="round";g.stroke();
    });
  }
  [[[-300,-700],[-260,200],[-300,1200],[-240,2400],[-180,3250]],
   [[420,-500],[470,400],[420,1400],[330,2400],[280,3250]],
   [[-600,720],[-420,1100],[-560,1700],[-420,2400]]]
  .forEach(function(r){
    path(mumCurve(r,10));g.strokeStyle="#45403a";
    g.lineWidth=22*k;g.stroke();
    path(mumCurve(r,10));g.strokeStyle="rgba(240,240,230,.3)";
    g.lineWidth=1.6*k;g.setLineDash([8*k,8*k]);g.stroke();
    g.setLineDash([]);
  });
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
        if(mumOnGreen(tx,ty)||tx<mumWestX(ty)+24||tx>mumEastX(ty)-24)continue;
        var th=hash(tx,ty);
        g.fillStyle=th>0.5?"rgba(40,102,54,.92)":"rgba(30,84,44,.92)";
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
  yield "arterials";
  /* Marine Drive arc + Queen's Necklace: lit string is the
     intro identity, readable at whole-peninsula scale (R2 P0) */
  var md=mumCurve(MUM.marineDrive,16);
  path(md);g.strokeStyle="rgba(255,190,110,.28)";
  g.lineWidth=72*k;g.lineCap="round";g.stroke();
  path(md);g.strokeStyle="#565d66";g.lineWidth=24*k;g.stroke();
  path(md.map(function(p){return [p[0]-17,p[1]];}));
  g.strokeStyle="rgba(240,230,205,.75)";g.lineWidth=4*k;g.stroke();
  md.forEach(function(p,i){
    if(i%2)return;
    g.fillStyle="rgba(255,205,130,.30)";
    g.beginPath();g.arc(X(p[0]-15),Y(p[1]),17*k,0,7);g.fill();
    g.fillStyle="rgba(255,226,165,.98)";
    g.beginPath();g.arc(X(p[0]-15),Y(p[1]),5.2*k,0,7);g.fill();
  });
  /* Bandra-Worli Sea Link: deck over the sea, pylons + cables */
  var sl=mumCurve(MUM.seaLink,20);
  path(sl);g.strokeStyle="rgba(255,205,140,.24)";
  g.lineWidth=52*k;g.lineCap="round";g.stroke();
  path(sl);g.strokeStyle="rgba(0,0,0,.4)";g.lineWidth=17*k;
  g.stroke();
  path(sl.map(function(p){return [p[0]+7,p[1]-9];}));
  g.strokeStyle="#e6ebf0";g.lineWidth=17*k;g.stroke();
  sl.forEach(function(p,i){
    if(i%3)return;
    g.fillStyle="rgba(255,226,165,.95)";
    g.beginPath();g.arc(X(p[0]+7),Y(p[1]-9),5*k,0,7);g.fill();
  });
  [0.22,0.5,0.78].forEach(function(f){
    var p=sl[Math.floor(f*(sl.length-1))];
    g.strokeStyle="rgba(240,244,250,.85)";g.lineWidth=2*k;
    for(var ci=-4;ci<=4;ci++){
      if(!ci)continue;
      var q=sl[Math.max(0,Math.min(sl.length-1,
        Math.floor(f*(sl.length-1))+ci*3))];
      g.beginPath();g.moveTo(X(p[0]),Y(p[1]));
      g.lineTo(X(q[0]),Y(q[1]));g.stroke();
    }
    g.fillStyle="#e8ecf0";
    g.beginPath();g.arc(X(p[0]),Y(p[1]),5*k,0,7);g.fill();
  });
  yield "sea link";
  yield "marine drive";
  /* harbour boats + port sheds east */
  for(var bi=0;bi<26;bi++){
    var bh2=hash(bi*37,7),byy=-900+bh2*2600;
    var bxx=mumEastX(byy)+60+bh2*240;
    g.fillStyle="rgba(235,240,245,.8)";
    g.beginPath();g.ellipse(X(bxx),Y(byy),13*k,4.5*k,
      bh2*2,0,7);g.fill();
  }
  for(var si=0;si<8;si++){
    g.fillStyle=["#6a554c","#4c5a63","#5d6252","#6e6250"][si%4];
    g.globalAlpha=0.8;
    g.fillRect(X(505+si*3),Y(500+si*95),58*k,28*k);
    g.globalAlpha=1;
  }
  /* landmark plan depictions (in scene, never markers) */
  function disc(x,y,r,fill,stroke){
    g.beginPath();g.arc(X(x),Y(y),r*k,0,7);
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=2*k;g.stroke();}
  }
  /* Gateway arch plan + jetty; generic Taj dome west of it */
  g.fillStyle="#c9a86a";
  g.fillRect(X(MUM.gateway.x-36),Y(MUM.gateway.y+28),72*k,56*k);
  g.fillStyle="#171310"; /* arch opening: dark slot through E-W */
  g.fillRect(X(MUM.gateway.x-36),Y(MUM.gateway.y+12),72*k,24*k);
  disc(MUM.gateway.x,MUM.gateway.y,13,"#e8cc90","#8a6a34");
  [[-30,-22],[30,-22],[-30,22],[30,22]].forEach(function(o){
    disc(MUM.gateway.x+o[0],MUM.gateway.y+o[1],8,"#d8b06a",null);
  });
  g.fillStyle="#6a6258";
  g.fillRect(X(MUM.gateway.x+36),Y(MUM.gateway.y+8),90*k,16*k);
  /* Taj wings pale stone either side, dome centred between */
  g.fillStyle="#d6c6a8"; /* pale stone wings + window bands */
  g.fillRect(X(MUM.taj.x-88),Y(MUM.taj.y+26),56*k,52*k);
  g.fillRect(X(MUM.taj.x+32),Y(MUM.taj.y+26),56*k,52*k);
  g.fillStyle="rgba(52,42,32,.75)";
  [-88,32].forEach(function(ox){
    for(var wb=0;wb<3;wb++)
      g.fillRect(X(MUM.taj.x+ox+5),Y(MUM.taj.y+16-wb*15),46*k,5*k);
  });
  g.fillStyle="#cbb894";
  g.fillRect(X(MUM.taj.x-31),Y(MUM.taj.y+29),62*k,58*k);
  disc(MUM.taj.x,MUM.taj.y,21,"#e8dcc4","#a08c6e"); /* pale dome */
  disc(MUM.taj.x,MUM.taj.y,4,"#f4ecd8",null);
  /* CSMT shed + dome; Rajabai tower; Horniman ring */
  g.save();g.translate(X(MUM.csmt.x),Y(MUM.csmt.y));
  g.rotate(0.12);
  ["#6e5c46","#7d6a52","#97835f","#7d6a52","#6e5c46"]
  .forEach(function(band,bi){
    g.fillStyle=band;
    g.fillRect((-42+bi*16.8)*k,-95*k,16.8*k,190*k);});
  g.strokeStyle="rgba(240,230,210,.5)";g.lineWidth=2*k;
  for(var ui=-3;ui<=3;ui++){
    g.beginPath();g.moveTo(ui*12*k,-95*k);
    g.lineTo(ui*12*k,95*k);g.stroke();}
  g.restore();
  disc(MUM.csmt.x,MUM.csmt.y-70,24,"#9a7a5a","#e8d8b8");
  disc(MUM.rajabai.x,MUM.rajabai.y,13,"#c9b490","#8a7a5a");
  disc(MUM.horniman.x,MUM.horniman.y,52,null,
    "rgba(240,230,210,.65)");
  disc(MUM.horniman.x,MUM.horniman.y,10,"#9fd8e8",null);
  yield "gateway plan";
  /* Bandra + Worli skyline clusters */
  [[-330,2520],[-705,1520],[-560,-520]].forEach(function(cl){
    for(var ti=0;ti<14;ti++){
      var th=hash(cl[0]+ti*29,cl[1]+ti*17);
      var tx=cl[0]+(th-0.5)*300,ty=cl[1]+(hash(ti,cl[1])-0.5)*260;
      if(tx<mumWestX(ty)+30||tx>mumEastX(ty)-30)continue;
      g.fillStyle=th>0.5?"#aeb8c2":"#98a4ae";
      var tw=(24+th*22)*k;
      g.fillRect(X(tx)-tw/2,Y(ty)-tw/2,tw,tw*0.85);
    }
  });
  yield "landmarks";
  mumBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  mumBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return mumBackdrop;
}
function scheduleMumbaiBackdrop(){
  if(mumBackdrop||mumBakeJob)return mumBackdrop;
  var job={gen:buildMumbaiBackdropGen(),cancelled:false};
  mumBakeJob=job;
  mumBakeStats=newBakeStats();
  runBakeJob(job,mumBakeStats,{budgetMs:6,startSync:true,
    isCurrent:function(){return mumBakeJob===job;},
    onDone:function(){mumBakeJob=null;},
    onError:function(){mumBakeJob=null;}});
  return mumBackdrop;
}
function freeMumbaiBackdrop(){
  if(mumBakeJob){mumBakeJob.cancelled=true;mumBakeJob=null;}
  if(mumBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(mumBackdrop.canvas);
    mumBackdrop=null;mumBakeStats=newBakeStats();
  }
}
function drawMumbaiBackdrop(){
  if(!isMumbaiTheme()){freeMumbaiBackdrop();return false;}
  var bd=mumBackdrop||scheduleMumbaiBackdrop();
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
  /* R2 P0 intro-mid continuity: Mumbai backdrop fades across
     the whole dive (to gameplay scale), so the frame south of
     the graph is city fabric, never a dark void. */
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

/* ---- gameplay waterfront: harbour east, Back Bay + Marine
   Drive west, rail bands north. Crisp over the backdrop. ---- */
function drawMumbaiWaterfront(sc){
  if(!isMumbaiTheme()||sc<0.35)return; /* to9-intro: continuous shoreDetail entry */
  ctx.save();
  ctx.globalAlpha=topviewLod(sc).shoreDetail;
  var y0=cam.y-1000,y1=cam.y+1000,pts,far,y;
  /* harbour water east of the shore curve */
  pts=[];far=[];
  for(y=y0;y<=y1;y+=30){
    pts.push([mumEastX(y),y]);far.unshift([mumEastX(y)+1100,y]);
  }
  mumPolyWorld(pts.concat(far),"rgba(11,48,74,.97)",null);
  mumLineWorld(pts,"rgba(205,235,250,.5)",Math.max(1.2,1.8*sc));
  /* sea wall + promenade lamps along the harbour edge */
  var wall=pts.map(function(p){return [p[0]-14,p[1]];});
  mumLineWorld(wall,"#4a4640",Math.max(2,10*sc));
  /* Back Bay / Arabian Sea west */
  pts=[];far=[];
  for(y=y0;y<=y1;y+=30){
    pts.push([mumWestX(y),y]);far.unshift([mumWestX(y)-1100,y]);
  }
  mumPolyWorld(pts.concat(far),"rgba(13,54,82,.97)",null);
  mumLineWorld(pts,"rgba(205,235,250,.5)",Math.max(1.2,1.8*sc));
  /* Marine Drive arc + Queen's Necklace lamp string (R2: the
     arc itself is the subject - lit road, pale promenade on the
     bay side, art-deco row facing it on the land side) */
  var md=mumCurve(MUM.marineDrive,16);
  mumLineWorld(md,"rgba(255,190,110,.14)",Math.max(3,34*sc));
  mumLineWorld(md,"#454b54",Math.max(2,20*sc));
  mumLineWorld(md.map(function(p){return [p[0]-16,p[1]];}),
    "rgba(240,230,205,.8)",Math.max(1.5,3.4*sc));
  mumLineWorld(md,"rgba(240,244,250,.35)",Math.max(1,0.8*sc),
    [7*sc,8*sc]);
  md.forEach(function(p,i){
    if(i%2)return;
    var s=toScreen(p[0]-14,p[1]);
    if(s[0]<-30||s[0]>W+30||s[1]<-30||s[1]>H+30)return;
    ctx.fillStyle="rgba(255,190,110,.22)";
    ctx.beginPath();ctx.arc(s[0],s[1],Math.max(4,6.5*sc),0,7);
    ctx.fill();
    ctx.fillStyle="rgba(255,226,165,.98)";
    ctx.beginPath();ctx.arc(s[0],s[1],Math.max(1.8,1.9*sc),0,7);
    ctx.fill();
  });
  /* rail bands + sleepers (trains drawn in transit pass) */
  [MUM.railWestern,MUM.railCentral].forEach(function(r){
    var rp=mumCurve(r,14);
    mumLineWorld(rp,"#26262c",Math.max(2,17*sc));
    [-4.5,4.5].forEach(function(off){
      mumLineWorld(rp.map(function(p){return [p[0]+off,p[1]];}),
        "rgba(215,225,235,.55)",Math.max(1,0.6*sc));
    });
  });
  /* water speckle both sides */
  for(var wi=0;wi<36;wi++){
    var wh=detailHash(wi*37,23);
    var wy=y0+wh*(y1-y0);
    var wx=wi%2?mumEastX(wy)+40+wh*300:mumWestX(wy)-40-wh*300;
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
function mumLean(h,sc){
  return typeof extrudeShiftForHeight==="function"?
    extrudeShiftForHeight(h,sc):[0,-Math.min(56,h*0.12*sc)];
}
/* Pale dome with meridian ribs + finial. Never concentric
   rings: rings read as a target at 390px (R3 P0). */
function mumDome(x,y,r,light,dark){
  var g=ctx.createRadialGradient(x-r*0.45,y-r*0.45,r*0.12,x,y,r);
  g.addColorStop(0,light);g.addColorStop(1,dark);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
  ctx.strokeStyle="rgba(70,54,34,.65)";
  ctx.lineWidth=Math.max(1,r*0.07);
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();
  ctx.strokeStyle="rgba(70,54,34,.4)";
  for(var i=0;i<10;i++){
    var a=i/10*Math.PI*2;
    ctx.beginPath();
    ctx.moveTo(x+Math.cos(a)*r*0.22,y+Math.sin(a)*r*0.22);
    ctx.quadraticCurveTo(x+Math.cos(a+0.35)*r*0.62,
      y+Math.sin(a+0.35)*r*0.62,
      x+Math.cos(a)*r,y+Math.sin(a)*r);
    ctx.stroke();
  }
  ctx.fillStyle="#f4ecd8";
  ctx.beginPath();ctx.arc(x,y,r*0.16,0,7);ctx.fill();
  ctx.strokeStyle="rgba(70,54,34,.8)";
  ctx.beginPath();ctx.moveTo(x,y-r*0.16);
  ctx.lineTo(x,y-r*0.42);ctx.stroke();
}
/* Corner turret: stone drum + conical cap spokes + finial. */
function mumTurret(x,y,r){
  ctx.fillStyle="#d8b06a";
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
  ctx.strokeStyle="rgba(90,64,32,.7)";
  ctx.lineWidth=Math.max(1,r*0.14);
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();
  ctx.strokeStyle="rgba(90,64,32,.45)";
  for(var i=0;i<6;i++){
    var a=i/6*Math.PI*2+0.4;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);ctx.stroke();
  }
  ctx.fillStyle="#8a6a34";
  ctx.beginPath();ctx.arc(x,y,r*0.24,0,7);ctx.fill();
}
function drawMumbaiScene(sc){
  if(!isMumbaiTheme())return;
  ctx.globalAlpha=1; /* R3 P0: landmarks opaque, never wireframe */
  /* Marine Drive arc repainted over building clutter (R2 P0:
     the lit arc must read as an actual arc in gameplay frame) */
  if(sc>=0.55&&mumVisible(-660,80,900)){
    var md2=mumCurve(MUM.marineDrive,16);
    mumLineWorld(md2,"rgba(255,190,110,.16)",Math.max(3,36*sc));
    mumLineWorld(md2,"#4a5058",Math.max(2,20*sc));
    mumLineWorld(md2.map(function(p){return [p[0]-16,p[1]];}),
      "rgba(240,230,205,.85)",Math.max(1.5,3.6*sc));
    mumLineWorld(md2,"rgba(240,244,250,.4)",Math.max(1,0.8*sc),
      [7*sc,8*sc]);
    md2.forEach(function(p,i){
      if(i%2)return;
      var ls=toScreen(p[0]-14,p[1]);
      if(ls[0]<-30||ls[0]>W+30||ls[1]<-30||ls[1]>H+30)return;
      ctx.fillStyle="rgba(255,190,110,.25)";
      ctx.beginPath();ctx.arc(ls[0],ls[1],Math.max(4,6.5*sc),0,7);
      ctx.fill();
      ctx.fillStyle="rgba(255,226,165,.98)";
      ctx.beginPath();ctx.arc(ls[0],ls[1],Math.max(1.8,1.9*sc),0,7);
      ctx.fill();
    });
  }
  var u=Math.max(0.35,sc)*(sc<0.9?2.2:(sc<1.6?1.5:1.05));
  /* Oval Maidan green + art-deco row on its west edge */
  if(mumVisible(MUM.oval.x,MUM.oval.y,420)){
    var os=toScreen(MUM.oval.x,MUM.oval.y);
    ctx.save();ctx.translate(os[0],os[1]);ctx.rotate(camPhi);
    ctx.fillStyle="#2a4a30";
    ctx.beginPath();ctx.ellipse(0,0,50*sc,124*sc,0,0,7);ctx.fill();
    ctx.strokeStyle="rgba(240,230,200,.4)";
    ctx.lineWidth=Math.max(1,sc);
    ctx.beginPath();ctx.ellipse(0,0,41*sc,112*sc,0,0,7);ctx.stroke();
    ctx.fillStyle="rgba(230,220,190,.55)"; /* cricket pitch */
    ctx.fillRect(-3*sc,-26*sc,6*sc,52*sc);
    ctx.restore();
  }
  /* Rajabai Clock Tower: stone shaft + clock + spire, 85m */
  if(mumVisible(MUM.rajabai.x,MUM.rajabai.y,340)){
    var rs=toScreen(MUM.rajabai.x,MUM.rajabai.y);
    var rl=mumLean(MUM.rajabai.h,sc);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(rs[0]+14*u,rs[1]+16*u,20*u,8*u,0.7,0,7);ctx.fill();
    ctx.strokeStyle="rgba(201,180,144,.95)";ctx.lineCap="round";
    ctx.lineWidth=Math.max(2,4.5*u);
    ctx.beginPath();ctx.moveTo(rs[0],rs[1]);
    ctx.lineTo(rs[0]+rl[0],rs[1]+rl[1]);ctx.stroke();
    ctx.fillStyle="#c9b490";
    ctx.beginPath();ctx.arc(rs[0],rs[1],7*u,0,7);ctx.fill();
    var tx=rs[0]+rl[0],ty=rs[1]+rl[1];
    ctx.fillStyle="#e8dcc0";
    ctx.beginPath();ctx.arc(tx,ty,6.5*u,0,7);ctx.fill();
    ctx.strokeStyle="#5a4a34";ctx.lineWidth=Math.max(1,u);
    ctx.beginPath();ctx.arc(tx,ty,6.5*u,0,7);ctx.stroke();
    ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx,ty-4.5*u);
    ctx.moveTo(tx,ty);ctx.lineTo(tx+3.4*u,ty+1.6*u);ctx.stroke();
    ctx.fillStyle="#8a6a4a";
    ctx.beginPath();ctx.moveTo(tx-3*u,ty-5*u);
    ctx.lineTo(tx+3*u,ty-5*u);ctx.lineTo(tx,ty-13*u);
    ctx.closePath();ctx.fill();
  }
  /* Horniman Circle: neoclassical ring + garden + fountain */
  if(mumVisible(MUM.horniman.x,MUM.horniman.y,320)){
    var hs=toScreen(MUM.horniman.x,MUM.horniman.y);
    ctx.save();ctx.translate(hs[0],hs[1]);ctx.rotate(camPhi);
    ctx.strokeStyle="#968a72";ctx.lineWidth=Math.max(3,9*sc);
    ctx.beginPath();ctx.arc(0,0,50*sc,0,7);ctx.stroke();
    ctx.strokeStyle="rgba(250,240,220,.6)";
    ctx.lineWidth=Math.max(1,1.6*sc);
    ctx.beginPath();ctx.arc(0,0,57*sc,0,7);ctx.stroke();
    ctx.fillStyle="#2c5234";
    ctx.beginPath();ctx.arc(0,0,42*sc,0,7);ctx.fill();
    ctx.fillStyle="#9fd8e8";
    ctx.beginPath();ctx.arc(0,0,9*sc,0,7);ctx.fill();
    ctx.fillStyle="#eaf6fb";
    ctx.beginPath();ctx.arc(0,0,3.4*sc,0,7);ctx.fill();
    ctx.restore();
  }
  /* Flora Fountain: tiered disc on its island */
  if(mumVisible(MUM.flora.x,MUM.flora.y,220)){
    var fs=toScreen(MUM.flora.x,MUM.flora.y);
    ctx.fillStyle="#8a8074";
    ctx.beginPath();ctx.arc(fs[0],fs[1],13*sc,0,7);ctx.fill();
    ctx.fillStyle="#9fd8e8";
    ctx.beginPath();ctx.arc(fs[0],fs[1],9*sc,0,7);ctx.fill();
    ctx.fillStyle="#e8e2d4";
    ctx.beginPath();ctx.arc(fs[0],fs[1],4*sc,0,7);ctx.fill();
  }
  /* CSMT (R3 P0): opaque site plate suppressing fabric, solid
     ribbed shed roof (bands + transverse ribs + glazed strips),
     ribbed arched facade, pale ribbed dome (no target rings),
     train centred alongside the shed spanning its length. */
  if(mumVisible(MUM.csmt.x,MUM.csmt.y,480)){
    mumRectWorld(MUM.csmt.x+8,MUM.csmt.y+16,152,214,0.12,
      "#50463a",null); /* opaque site, no wireframe void */
    mumRectWorld(MUM.csmt.x+54,MUM.csmt.y+38,34,176,0.12,
      "#37312a",null); /* platform cutting east of shed */
    /* shed roof: five solid longitudinal bands, ridge centre */
    ["#5d4c38","#7d6a52","#a8906c","#7d6a52","#5d4c38"]
    .forEach(function(band,bi){
      mumRectWorld(MUM.csmt.x-24+bi*12,MUM.csmt.y+38,12.5,172,
        0.12,band,null);
    });
    mumRectWorld(MUM.csmt.x,MUM.csmt.y+38,62,172,0.12,null,
      "rgba(250,240,220,.6)",Math.max(1,1.2*sc));
    for(var ti=0;ti<12;ti++) /* transverse ribs */
      mumLineWorld([[MUM.csmt.x-30+ti*1.9,MUM.csmt.y-44+ti*15],
        [MUM.csmt.x+30+ti*1.9,MUM.csmt.y-44+ti*15]],
        "rgba(34,26,18,.55)",Math.max(1,1.3*sc));
    [-16,16].forEach(function(goff){ /* glazed strips */
      mumLineWorld([[MUM.csmt.x+goff,MUM.csmt.y-42],
        [MUM.csmt.x+goff+20,MUM.csmt.y+118]],
        "rgba(165,205,230,.45)",Math.max(1.4,3*sc));
    });
    mumLineWorld([[MUM.csmt.x,MUM.csmt.y-44],
      [MUM.csmt.x+20,MUM.csmt.y+120]],
      "rgba(255,248,224,.7)",Math.max(1.2,1.8*sc)); /* ridge */
    /* centred train: 6 EMU cars spanning the shed, cab ends */
    for(var tci=0;tci<6;tci++){
      var tcy=MUM.csmt.y-32+tci*28;
      mumRectWorld(MUM.csmt.x+54,tcy,14,26,0.12,"#f0eef6",
        "rgba(40,30,60,.7)",Math.max(1,sc*0.9));
      mumRectWorld(MUM.csmt.x+54,tcy,14,6,0.12,"#6a3fa0",null);
      mumRectWorld(MUM.csmt.x+54,tcy-8,10,4,0.12,
        "rgba(24,38,52,.95)",null);
      mumRectWorld(MUM.csmt.x+54,tcy+8,10,3,0.12,
        "rgba(24,38,52,.8)",null);
    }
    /* facade: ribbed pale stone, arched windows, gable */
    mumRectWorld(MUM.csmt.x,MUM.csmt.y-58,104,44,0.12,"#9a8264",
      "rgba(250,240,220,.7)",Math.max(1,1.2*sc));
    for(var ri=-6;ri<=6;ri++) /* facade ribs */
      mumLineWorld([[MUM.csmt.x+ri*8,MUM.csmt.y-78],
        [MUM.csmt.x+ri*8+5,MUM.csmt.y-38]],
        "rgba(60,46,30,.55)",Math.max(1,1.2*sc));
    mumPolyWorld([[MUM.csmt.x-30,MUM.csmt.y-80],
      [MUM.csmt.x+30,MUM.csmt.y-80],[MUM.csmt.x,MUM.csmt.y-98]],
      "#a8906c","rgba(250,240,220,.65)",Math.max(1,sc));
    for(var ai=-4;ai<=4;ai++){
      if(!ai)continue;
      var as=toScreen(MUM.csmt.x+ai*11,MUM.csmt.y-62);
      ctx.fillStyle="rgba(30,22,16,.95)";
      ctx.beginPath();
      ctx.ellipse(as[0],as[1],3.6*u,6*u,0,0,7);ctx.fill();
      ctx.strokeStyle="rgba(250,240,220,.8)";
      ctx.lineWidth=Math.max(1,0.9*u);ctx.stroke();
    }
    var cs=toScreen(MUM.csmt.x,MUM.csmt.y-58);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(cs[0]+12*u,cs[1]+14*u,26*u,10*u,0.7,0,7);ctx.fill();
    mumDome(cs[0],cs[1],12.5*u,"#e0c8a0","#8a6a4a");
    [[-48,-74],[48,-74],[-48,-42],[48,-42]].forEach(function(o){
      var ts=toScreen(MUM.csmt.x+o[0],MUM.csmt.y+o[1]);
      mumTurret(ts[0],ts[1],5.5*u);
    });
  }
  /* Bandra skyline + Sea Link pylons (backdrop, low zoom) */
  if(sc<1.4&&mumVisible(MUM.bandra.x,MUM.bandra.y,700)){
    for(var ti=0;ti<12;ti++){
      var th=detailHash(ti*29,41);
      mumRectWorld(MUM.bandra.x+(th-0.5)*420,
        MUM.bandra.y+(detailHash(ti,7)-0.5)*340,
        34+th*30,30+th*22,0.1,th>0.5?"#aeb8c2":"#98a4ae",
        "rgba(220,235,250,.4)",Math.max(1,sc));
    }
  }
  if(sc<1.6){
    var sl=mumCurve(MUM.seaLink,20);
    mumLineWorld(sl,"rgba(0,0,0,.35)",Math.max(2,13*sc));
    mumLineWorld(sl.map(function(p){return [p[0]+7,p[1]-9];}),
      "#c8ccd2",Math.max(2,10*sc));
    [0.22,0.5,0.78].forEach(function(f){
      var p=sl[Math.floor(f*(sl.length-1))];
      if(!mumVisible(p[0],p[1],500))return;
      ctx.strokeStyle="rgba(240,244,250,.8)";
      ctx.lineWidth=Math.max(1,sc);
      for(var ci=-4;ci<=4;ci++){
        if(!ci)continue;
        var q=sl[Math.max(0,Math.min(sl.length-1,
          Math.floor(f*(sl.length-1))+ci*3))];
        mumLineWorld([[p[0],p[1]],[q[0]+7,q[1]-9]],
          "rgba(240,244,250,.55)",Math.max(1,0.8*sc));
      }
      var ps=toScreen(p[0],p[1]);
      ctx.fillStyle="#e8ecf0";
      ctx.beginPath();ctx.arc(ps[0],ps[1],Math.max(2,4*sc),0,7);
      ctx.fill();
    });
  }
  /* Gateway of India: yellow-basalt arch, central dome, four
     turrets, harbour steps + jetty. 26m. Generic Taj dome
     silhouette opposite, no logo or name. */
  if(mumVisible(MUM.taj.x,MUM.taj.y,460)){
    /* Taj (R3 P0): pale stone wings with strong dark window
       bands, pale ribbed dome, corner turretlets. Generic
       silhouette only, no logo or name. */
    mumRectWorld(MUM.taj.x,MUM.taj.y,196,92,0,"#574e40",null);
    [-62,62].forEach(function(ox){
      mumRectWorld(MUM.taj.x+ox,MUM.taj.y,56,70,0,"#d6c6a8",
        "rgba(90,72,48,.65)",Math.max(1,1.2*sc));
      mumRectWorld(MUM.taj.x+ox,MUM.taj.y,44,58,0,"#e2d4b4",
        "rgba(90,72,48,.4)",Math.max(1,sc*0.8));
      for(var wi=-2;wi<=2;wi++){ /* window bands + lit ticks */
        mumRectWorld(MUM.taj.x+ox,MUM.taj.y+wi*13,40,4,0,
          "rgba(70,58,42,.8)",null);
        for(var tk=-3;tk<=3;tk++)
          mumRectWorld(MUM.taj.x+ox+tk*5.5,MUM.taj.y+wi*13,
            2,2.8,0,"rgba(255,226,175,.55)",null);
      }
    });
    var js=toScreen(MUM.taj.x,MUM.taj.y);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(js[0]+16*u,js[1]+18*u,36*u,13*u,0.7,0,7);ctx.fill();
    mumRectWorld(MUM.taj.x,MUM.taj.y,62,72,0,"#cbb894",
      "rgba(90,72,48,.65)",Math.max(1,1.2*sc));
    for(var wi2=-2;wi2<=2;wi2++)
      mumRectWorld(MUM.taj.x,MUM.taj.y+wi2*14,54,4,0,
        "rgba(70,58,42,.75)",null);
    mumDome(js[0],js[1],13*u,"#f0e6ce","#b09a76"); /* pale dome */
    [[-88,-32],[88,-32],[-88,32],[88,32]].forEach(function(o){
      var ts=toScreen(MUM.taj.x+o[0],MUM.taj.y+o[1]);
      mumTurret(ts[0],ts[1],4.6*u);
    });
  }
  if(!mumVisible(MUM.gateway.x,MUM.gateway.y,460))return;
  var gs=toScreen(MUM.gateway.x,MUM.gateway.y);
  var gl=mumLean(MUM.gateway.h,sc);
  ctx.fillStyle="rgba(0,0,0,.32)";
  ctx.beginPath();
  ctx.ellipse(gs[0]+18*u,gs[1]+20*u,42*u,15*u,0.7,0,7);ctx.fill();
  /* jetty + ferry boats east into the harbour */
  mumRectWorld(MUM.gateway.x+82,MUM.gateway.y,96,17,0,"#5c564c",
    "rgba(220,210,190,.5)",Math.max(1,sc));
  [[150,-34,0.4],[185,26,-0.3],[128,52,0.9]].forEach(function(b){
    var bs=toScreen(MUM.gateway.x+b[0],MUM.gateway.y+b[1]);
    ctx.save();ctx.translate(bs[0],bs[1]);ctx.rotate(camPhi+b[2]);
    ctx.fillStyle="#e8ecec";
    ctx.beginPath();ctx.ellipse(0,0,15*u,4.6*u,0,0,7);ctx.fill();
    ctx.fillStyle="#3f6a8a";ctx.fillRect(-8*u,-2.6*u,15*u,5.2*u);
    ctx.restore();
  });
  /* Gateway (R3 P0): dark arch opening slot through the block
     (harbour axis), jali piers either side, four corner
     turrets, small pale ribbed dome over the arch. The opening
     reads first, never a gold box with a target. */
  mumRectWorld(MUM.gateway.x,MUM.gateway.y,104,84,0,"#6a5f4c",
    null); /* plaza plate */
  mumRectWorld(MUM.gateway.x,MUM.gateway.y,72,56,0,"#c9a86a",
    "rgba(90,64,32,.75)",Math.max(1,1.4*sc));
  /* piers N/S of the opening with jali lattice dots */
  [-19,19].forEach(function(oy){
    mumRectWorld(MUM.gateway.x,MUM.gateway.y+oy,64,16,0,
      "#d8b878","rgba(90,64,32,.5)",Math.max(1,sc));
    for(var jx=-4;jx<=4;jx++)for(var jy=-1;jy<=1;jy++){
      var jp=toScreen(MUM.gateway.x+jx*7,MUM.gateway.y+oy+jy*4.5);
      ctx.fillStyle="rgba(70,50,26,.75)";
      ctx.beginPath();
      ctx.arc(jp[0],jp[1],Math.max(1,1.1*u),0,7);ctx.fill();
    }
  });
  /* the arch opening: dark through-slot, arched face lines */
  mumRectWorld(MUM.gateway.x,MUM.gateway.y,74,23,0,"#120e0a",
    "rgba(240,220,180,.85)",Math.max(1,1.4*sc));
  [-30,30].forEach(function(ox){
    var ap=toScreen(MUM.gateway.x+ox,MUM.gateway.y);
    ctx.strokeStyle="rgba(240,220,180,.9)";
    ctx.lineWidth=Math.max(1.2,1.6*u);
    ctx.beginPath();
    ctx.ellipse(ap[0],ap[1],4.2*u,9.5*u,camPhi,0,7);ctx.stroke();
  });
  mumDome(gs[0],gs[1],8.6*u,"#f0d8a4","#a87f42");
  [[-31,-23],[31,-23],[-31,23],[31,23]].forEach(function(o){
    var ts=toScreen(MUM.gateway.x+o[0],MUM.gateway.y+o[1]);
    mumTurret(ts[0],ts[1],6*u);
  });
  /* harbour steps west of the arch */
  for(var st=0;st<3;st++)
    mumLineWorld([[MUM.gateway.x-52-st*9,MUM.gateway.y-32],
      [MUM.gateway.x-52-st*9,MUM.gateway.y+32]],
      "rgba(230,215,180,.6)",Math.max(1,1.6*sc));
  /* round-03 P1 label policy: hero labelled, district only */
  drawLandmarkLabel(MUM.gateway.x,MUM.gateway.y,
    "GATEWAY OF INDIA",sc,60);
}

/* ---- transit: local trains + BEST-style bus, render-only ---- */
function mumRoutePoints(street){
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
function mumPointAlong(rawPts,dist){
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
function mumFadeNear(x,y){
  if(!G||!G.player)return 0.96;
  var pd=Math.hypot(x-G.player.x,y-G.player.y);
  return pd<46?0.22+0.74*Math.max(0,(pd-24)/22):0.96;
}
function drawMumbaiTransit(sc,nowMs){
  if(!isMumbaiTheme()||sc<0.5||typeof EDGES==="undefined")return;
  var t=(nowMs||performance.now())/1000;
  /* local trains: purple/white generic EMU, no operator logo */
  [[MUM.railCentral,0,1],[MUM.railCentral,1500,-1],
   [MUM.railWestern,700,1],[MUM.railWestern,2100,-1]]
  .forEach(function(cfg){
    var pts=mumCurve(cfg[0],14);
    var pos=mumPointAlong(pts,cfg[1]+t*26*cfg[2]);
    var ang=cfg[2]>0?pos.ang:pos.ang+Math.PI;
    if(!mumVisible(pos.x,pos.y,320))return;
    var s=toScreen(pos.x,pos.y);
    ctx.save();ctx.globalAlpha=mumFadeNear(pos.x,pos.y);
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi+ang);
    ctx.scale(sc,sc);
    ctx.fillStyle="rgba(0,0,0,.38)";
    ctx.beginPath();ctx.ellipse(4,5,72,6,0,0,7);ctx.fill();
    for(var car=0;car<6;car++){
      var cx=-66+car*22.5;
      ctx.fillStyle="#e8e6f0";
      roundRect(cx,-4.4,21,8.8,1.8);ctx.fill();
      ctx.fillStyle="#6a3fa0"; /* purple band, generic */
      ctx.fillRect(cx+0.6,-4.4,19.8,2.6);
      ctx.fillRect(cx+0.6,1.8,19.8,2.6);
      ctx.fillStyle="rgba(24,38,52,.92)";
      ctx.fillRect(cx+1.4,-1.3,18.2,2.6);
      ctx.fillStyle="#f5c542"; /* open doorway hints */
      ctx.fillRect(cx+5,-1.6,2.4,3.2);
      ctx.fillRect(cx+14,-1.6,2.4,3.2);
    }
    ctx.fillStyle="#4a2a78";
    roundRect(68,-4,4,8,1.6);ctx.fill();
    ctx.fillStyle="#fff7cc";
    ctx.beginPath();ctx.arc(71,-2.2,0.9,0,7);
    ctx.arc(71,2.2,0.9,0,7);ctx.fill();
    ctx.restore();
  });
  /* BEST-style red city bus on major streets, generic, no logo */
  [["Shahid Bhagat Singh Marg",0,1],
   ["Shahid Bhagat Singh Marg",520,-1],
   ["Veer Nariman Road",240,1],["P D Mello Road",120,-1]]
  .forEach(function(cfg){
    var pts=mumRoutePoints(cfg[0]);
    if(pts.length<2)return;
    var pos=mumPointAlong(pts,cfg[1]+t*11*cfg[2]);
    var ang=cfg[2]>0?pos.ang:pos.ang+Math.PI;
    /* left-hand traffic: offset to the left of travel */
    var x=pos.x+Math.sin(ang)*4.6,y=pos.y-Math.cos(ang)*4.6;
    if(!mumVisible(x,y,220))return;
    var s=toScreen(x,y);
    ctx.save();ctx.globalAlpha=mumFadeNear(x,y);
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi+ang);
    ctx.scale(sc,sc);
    ctx.fillStyle="rgba(0,0,0,.38)";
    ctx.beginPath();ctx.ellipse(3,4,19,5.6,0,0,7);ctx.fill();
    ctx.fillStyle="#c1272d"; /* solid red identity */
    roundRect(-17,-4.6,34,9.2,2.2);ctx.fill();
    ctx.fillStyle="#f3f4f6"; /* white roof band */
    roundRect(-15.5,-1.9,30,3.8,1.4);ctx.fill();
    ctx.fillStyle="rgba(24,38,52,.92)"; /* window bands */
    ctx.fillRect(-14.5,-4.1,27,1.7);
    ctx.fillRect(-14.5,2.4,27,1.7);
    ctx.fillStyle="#8a1a20";
    roundRect(14.6,-4.2,2.8,8.4,1.2);ctx.fill();
    ctx.fillStyle="#fff7cc";
    ctx.beginPath();ctx.arc(16.8,-2.6,0.85,0,7);
    ctx.arc(16.8,2.6,0.85,0,7);ctx.fill();
    ctx.fillStyle="#facc15"; /* commercial plate */
    ctx.fillRect(16.9,-1.1,1.1,2.2);
    ctx.restore();
  });
}

/* ---- IRC signs: Keep Left, GIVE WAY, 40,
   bus flags. Blades/signals/one-way/no-entry/STOP come from the
   shared furniture system. Shape/colour per IRC:67, generic. ---- */
function mumSignAt(x,y,paint,u){
  var s=toScreen(x,y);
  if(s[0]<-100||s[0]>W+100||s[1]<-100||s[1]>H+100)return;
  ctx.save();ctx.translate(s[0],s[1]);paint(u);ctx.restore();
}
function paintKeepLeft(u){
  signPost(u,17*u);
  ctx.fillStyle="#14509e";ctx.beginPath();
  ctx.arc(0,0,11*u,0,7);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.6*u;
  ctx.beginPath();ctx.arc(0,0,10*u,0,7);ctx.stroke();
  ctx.fillStyle="#fff";ctx.beginPath();
  ctx.moveTo(4.5*u,-6.5*u);ctx.lineTo(-4.5*u,3.5*u);
  ctx.lineTo(-0.5*u,3.5*u);ctx.lineTo(-0.5*u,7.5*u);
  ctx.lineTo(4.5*u,7.5*u);ctx.closePath();ctx.fill();
}
function paintGiveWay(u){
  signPost(u,17*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.moveTo(-11*u,-9*u);ctx.lineTo(11*u,-9*u);
  ctx.lineTo(0,10*u);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3.2*u;
  ctx.lineJoin="round";ctx.stroke();
}
function paintSpeed40(u){
  signPost(u,17*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.arc(0,0,11*u,0,7);ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3*u;
  ctx.beginPath();ctx.arc(0,0,9.4*u,0,7);ctx.stroke();
  ctx.fillStyle="#151a21";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(10.5*u)+"px system-ui";
  ctx.fillText("40",0,0.5*u);
}
function paintBusFlag(u){
  signPost(u,19*u);
  ctx.fillStyle="#c1272d";roundRect(-9*u,-13*u,18*u,24*u,3*u);
  ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.4*u;
  roundRect(-9*u,-13*u,18*u,24*u,3*u);ctx.stroke();
  ctx.fillStyle="#f6f7f8";roundRect(-5.5*u,-8.5*u,11*u,10*u,2*u);
  ctx.fill();
  ctx.fillStyle="#c1272d";ctx.fillRect(-4.2*u,-7.2*u,8.4*u,3.6*u);
  ctx.beginPath();ctx.arc(-3.2*u,0.2*u,1.4*u,0,7);
  ctx.arc(3.2*u,0.2*u,1.4*u,0,7);ctx.fill();
  ctx.fillStyle="#fff";ctx.font="900 "+(6*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("BUS",0,7.4*u);
}
/* ---- kerbside street detail (Seattle-parity furniture layer):
   rain-tree canopy, hawker/chai stalls, bollards, lamps, BEST-form shelters.
   Deterministic hash placement along graph edges, culled to the
   view, capped per frame; no shadowBlur, no gradients. Drawn in
   the signs pass (over buildings, under cone/cars) so it reads
   at gameplay and district zoom alike. ---- */
function mumCanopy(s,u,h){
  var pal=["#256b38", "#2f7d42", "#3d8a4c"];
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
function drawMumbaiStreetDetail(sc,viewR){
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
      if(mumOnGreen(x,y)||x<mumWestX(y)+18||x>mumEastX(y)-18)continue;
      var s=toScreen(x,y);
      if(s[0]<-46||s[0]>W+46||s[1]<-46||s[1]>H+46)continue;
      budget--;
      if(h<0.46){ /* street tree */
      mumCanopy(s,u,h);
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
        ctx.fillStyle="#ffcf8a";ctx.beginPath();
        ctx.arc(arm[0],arm[1]-8.6*u,1.7*u,0,7);ctx.fill();
      }else if(h<0.74){ /* planter with shrubs */
        ctx.fillStyle="#4c4238";
        ctx.fillRect(s[0]-5.4*u,s[1]-2.2*u,10.8*u,4.4*u);
        for(var pi2=0;pi2<4;pi2++){
          ctx.fillStyle=pi2%2?"#2f7d42":"#256b38";
          ctx.beginPath();
          ctx.arc(s[0]-4*u+pi2*2.7*u,s[1]-2.6*u,2.1*u,0,7);
          ctx.fill();}
      }else{
      if(h<0.52){ /* hawker/tea stall: striped awning + crates */
        ctx.fillStyle="rgba(0,0,0,.3)";ctx.beginPath();
        ctx.ellipse(s[0]+2*u,s[1]+2.4*u,6.4*u,3*u,0.4,0,7);ctx.fill();
        for(var si2=0;si2<4;si2++){
          ctx.fillStyle=si2%2?"#f2ead8":"#f59e0b";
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
/* Oval Maidan cricket pitch + boundary, Horniman garden ring:
   the greens read as used ground, not flat ellipses. */
function drawMumbaiLandmarkDetail(sc,viewR){
  var u=Math.max(0.6,Math.min(1.5,sc/1.9));
  if(mumVisible(MUM.oval.x,MUM.oval.y,460)){
    var o=MUM.oval,os=toScreen(o.x,o.y);
    ctx.strokeStyle="rgba(240,235,210,.5)";
    ctx.lineWidth=Math.max(1,1.4*sc);
    ctx.beginPath();
    ctx.ellipse(os[0],os[1],52*sc,118*sc,camPhi,0,7);ctx.stroke();
    mumRectWorld(o.x,o.y,9,64,0.1,"#c9b183",
      "rgba(90,70,44,.6)",Math.max(1,sc*0.8));
    [-26,26].forEach(function(off){
      mumLineWorld([[o.x-5,o.y+off],[o.x+5,o.y+off]],
        "rgba(255,250,235,.8)",Math.max(1,sc));
    });
    for(var ti=0;ti<10;ti++){
      var ta=ti/10*Math.PI*2;
      mumCanopy(toScreen(o.x+Math.cos(ta)*62,
        o.y+Math.sin(ta)*138),u,detailHash(ti,11));
    }
  }
  if(mumVisible(MUM.horniman.x,MUM.horniman.y,380)){
    var hg=MUM.horniman,hs=toScreen(hg.x,hg.y);
    ctx.strokeStyle="rgba(240,235,210,.55)";
    ctx.lineWidth=Math.max(1,2*sc);
    ctx.beginPath();ctx.arc(hs[0],hs[1],44*sc,0,7);ctx.stroke();
    ctx.beginPath();ctx.arc(hs[0],hs[1],20*sc,0,7);ctx.stroke();
    for(var ri=0;ri<4;ri++){
      var ra=ri*Math.PI/4+0.4;
      mumLineWorld([[hg.x-Math.cos(ra)*52,hg.y-Math.sin(ra)*52],
        [hg.x+Math.cos(ra)*52,hg.y+Math.sin(ra)*52]],
        "rgba(235,230,210,.35)",Math.max(1,1.6*sc));
    }
    ctx.fillStyle="rgba(159,216,232,.85)";ctx.beginPath();
    ctx.arc(hs[0],hs[1],7*sc,0,7);ctx.fill();
    for(var t2=0;t2<8;t2++){
      var th=detailHash(t2,23);
      mumCanopy(toScreen(hg.x+(th-0.5)*96,
        hg.y+(detailHash(23,t2)-0.5)*96),u,th);
    }
  }
}
function drawMumbaiSigns(sc,viewR){
  if(!isMumbaiTheme()||typeof EDGES==="undefined")return;
  drawMumbaiStreetDetail(sc,viewR);
  drawMumbaiLandmarkDetail(sc,viewR);
  /* R2 P0 sign cull: smaller cap, sparser, outside the kerb,
     never on a green or in the road, no green direction boards
     (they read as POI labels / blank slabs at 390px). */
  var u=Math.max(0.52,Math.min(0.86,sc/3.3));
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>
      viewR+e.len/2)return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    var ux=dx/L,uy=dy/L,px=-uy,py=ux;
    var off=roadDims(e.roadClass).casing/2+3.2; /* off-road */
    var major=e.roadClass==="major";
    function place(f,side,paint){
      var x=a.x+ux*L*f+px*side*off,y=a.y+uy*L*f+py*side*off;
      if(mumOnGreen(x,y))return;
      mumSignAt(x,y,paint,u);
    }
    if(major&&e.i%4===0&&L>80)place(0.3,1,paintSpeed40);
    if(major&&e.i%5===1&&L>90)place(0.62,-1,paintKeepLeft);
    if(!major&&e.i%7===2&&L>70)place(0.82,1,paintGiveWay);
    if(MUM.busStreets.indexOf(e.name)>=0&&e.i%3===0&&L>70)
      place(0.55,-1,paintBusFlag);
  });
}

/* ---- validator / evidence info ---- */
function validateMumbaiAssets(){
  var errors=[];
  if(!currentMap||currentMap.id!=="mumbai-fort")
    return {ok:false,errors:["not Mumbai"]};
  if(!currentMap.introZoom)errors.push("introZoom off");
  if(MUM.gateway.h!==26)errors.push("Gateway height not 26");
  if(Math.abs(MUM.gateway.x-mumEastX(MUM.gateway.y))>70)
    errors.push("Gateway not on harbour edge");
  if(MUM.taj.x>=MUM.gateway.x)errors.push("Taj not west of Gateway");
  if(MUM.csmt.y<500)errors.push("CSMT not north of graph");
  if(mumWestX(0)>-600)errors.push("Back Bay shore too east");
  if(mumEastX(0)<550)errors.push("harbour shore too west");
  var busPts=mumRoutePoints("Shahid Bhagat Singh Marg");
  if(busPts.length<4)errors.push("bus route points "+busPts.length);
  var mb=Math.ceil(2060*0.30)*Math.ceil(4630*0.30)*4/1048576;
  if(mb>64)errors.push("backdrop over budget "+mb);
  return {ok:errors.length===0,errors:errors,
    busPoints:busPts.length,backdropMB:Math.round(mb*10)/10,
    frame:MUM.frame,district:mumDistrict(0,-100),
    gatewayEastOfShoreM:Math.round(
      MUM.gateway.x-mumEastX(MUM.gateway.y))};
}
function mumbaiTransitPositions(nowMs){
  var t=(nowMs||performance.now())/1000,out=[];
  var train=mumPointAlong(mumCurve(MUM.railCentral,14),t*26);
  out.push({kind:"train",x:Math.round(train.x),
    y:Math.round(train.y)});
  var pts=mumRoutePoints("Shahid Bhagat Singh Marg");
  if(pts.length>1){
    var bus=mumPointAlong(pts,t*11);
    out.push({kind:"bus",x:Math.round(bus.x),y:Math.round(bus.y)});
  }
  return out;
}
function mumbaiInfo(){
  return {backdropReady:!!mumBackdrop,
    transit:mumbaiTransitPositions(),
    bake:bakeSnapshot(mumBakeStats),
    validate:validateMumbaiAssets()};
}
