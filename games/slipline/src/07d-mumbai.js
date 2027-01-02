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
  frame:{x:-60,y:950,w:2100,h:4200},
  marineDrive:[[-545,-545],[-655,-320],[-705,-40],[-720,260],
    [-675,520],[-585,720]],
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
function mumWestX(y){
  if(y<-900)return -40+(y+900)*0.2;
  if(y<-450)return -620+(y+450)*-1.24;
  if(y<600)return -705-(y+450)*0.05;
  if(y<1600)return -760-(y-600)*0.07;
  if(y<2600)return -830+(y-1600)*0.09;
  return -740+(y-2600)*0.12;
}
function mumEastX(y){
  if(y<-900)return 210+(y+900)*0.1;
  if(y<-450)return 565+(y+450)*0.79;
  if(y<600)return 600+(y+450)*0.04;
  if(y<1600)return 642-(y-600)*0.13;
  if(y<2600)return 512-(y-1600)*0.16;
  return 352-(y-2600)*0.06;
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
var mumBakeStats={slices:0,maxSliceMs:0,done:false,mb:0};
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
  g.fillStyle="#3d3a33";g.fill();
  g.strokeStyle="rgba(230,215,170,.5)";g.lineWidth=3*k;g.stroke();
  yield "sea+land";
  /* district fabric blocks, tone by district */
  var roofs={fort:["#5d5347","#685c4e","#544a3f","#635243"],
    deco:["#756a58","#7f7460","#6a6050"],
    chawl:["#5a4c40","#645243","#50443a","#6a5947"],
    port:["#565c63","#60666d","#4c5258"],
    worli:["#596168","#646c73","#52585f"],
    bandra:["#626e77","#6c7881","#59636b"]};
  /* rotated fabric grid, tight blocks, muted tones: city grain,
     not a checkerboard */
  g.save();
  g.translate(X(-60),Y(720));g.rotate(0.1);
  for(var bx=-950;bx<950;bx+=38){
    for(var by=-2050;by<2050;by+=38){
      var wx=-60+bx*Math.cos(0.1)-by*Math.sin(0.1);
      var wy=720+bx*Math.sin(0.1)+by*Math.cos(0.1);
      if(wx<mumWestX(wy)+24||wx>mumEastX(wy)-24)continue;
      var hh=hash(bx,by);
      if(hh<0.06)continue;
      var pal=roofs[mumDistrict(wx,wy)]||roofs.fort;
      g.fillStyle=pal[Math.floor(hh*pal.length)%pal.length];
      g.globalAlpha=0.72;
      var bw=(31+hh*6)*k,bh=(29+hash(by,bx)*6)*k;
      g.fillRect(bx*k-bw/2,-by*k-bh/2,bw,bh);
      g.globalAlpha=1;
      g.fillStyle="rgba(255,214,150,"+(0.04+hh*0.07)+")";
      g.fillRect(bx*k-bw/4,-by*k-bh/4,bw/5,bh/5);
    }
    if((bx/38)%3===0)yield "fabric";
  }
  g.restore();
  /* maidans + gardens */
  [[-475,-115,150,300],[118,-264,110,110],[-330,2520,180,120],
   [-120,1500,220,160],[60,700,170,130]].forEach(function(p){
    g.fillStyle="#2c5234";
    g.beginPath();g.ellipse(X(p[0]),Y(p[1]),p[2]/2*k,p[3]/2*k,
      0,0,7);g.fill();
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
  yield "roads";
  yield "arterials";
  /* Marine Drive arc + Queen's Necklace lamps */
  var md=mumCurve(MUM.marineDrive,16);
  path(md);g.strokeStyle="#3a3f46";g.lineWidth=24*k;g.stroke();
  md.forEach(function(p,i){
    if(i%3)return;
    g.fillStyle="rgba(255,214,140,.95)";
    g.beginPath();g.arc(X(p[0]-16),Y(p[1]),2.6*k,0,7);g.fill();
  });
  /* Bandra-Worli Sea Link: deck over the sea, pylons + cables */
  var sl=mumCurve(MUM.seaLink,20);
  path(sl);g.strokeStyle="rgba(0,0,0,.35)";g.lineWidth=15*k;
  g.stroke();
  path(sl.map(function(p){return [p[0]+7,p[1]-9];}));
  g.strokeStyle="#c8ccd2";g.lineWidth=11*k;g.stroke();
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
    g.fillStyle=["#8a4a42","#3f6a8a","#7a8a4a","#9a7a3a"][si%4];
    g.fillRect(X(500+si*4),Y(500+si*95),70*k,34*k);
  }
  /* landmark plan depictions (in scene, never markers) */
  function disc(x,y,r,fill,stroke){
    g.beginPath();g.arc(X(x),Y(y),r*k,0,7);
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=2*k;g.stroke();}
  }
  /* Gateway arch plan + jetty; generic Taj dome west of it */
  g.fillStyle="#c9a86a";
  g.fillRect(X(MUM.gateway.x-34),Y(MUM.gateway.y+26),68*k,52*k);
  g.fillStyle="#0a2c44";
  g.fillRect(X(MUM.gateway.x-13),Y(MUM.gateway.y+20),26*k,40*k);
  disc(MUM.gateway.x,MUM.gateway.y,17,"#e0bc78","#8a6a34");
  [[-30,-22],[30,-22],[-30,22],[30,22]].forEach(function(o){
    disc(MUM.gateway.x+o[0],MUM.gateway.y+o[1],8,"#d8b06a",null);
  });
  g.fillStyle="#6a6258";
  g.fillRect(X(MUM.gateway.x+36),Y(MUM.gateway.y+8),90*k,16*k);
  disc(MUM.taj.x,MUM.taj.y,30,"#b8544a","#e8c9a0");
  disc(MUM.taj.x,MUM.taj.y,15,"#d88a7a",null);
  g.fillStyle="#8a7a68";
  g.fillRect(X(MUM.taj.x-78),Y(MUM.taj.y+22),52*k,44*k);
  g.fillRect(X(MUM.taj.x+28),Y(MUM.taj.y+22),52*k,44*k);
  /* CSMT shed + dome; Rajabai tower; Horniman ring */
  g.save();g.translate(X(MUM.csmt.x),Y(MUM.csmt.y));
  g.rotate(0.12);g.fillStyle="#7d6a52";
  g.fillRect(-42*k,-95*k,84*k,190*k);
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
  mumBakeStats={slices:0,maxSliceMs:0,done:false,mb:0};
  function slice(){
    if(job.cancelled||mumBakeJob!==job)return;
    var t0=performance.now();
    try{
      var r;
      do{var t1=performance.now();r=job.gen.next();
        var dt1=performance.now()-t1;
        if(dt1>mumBakeStats.maxSliceMs){
          mumBakeStats.maxSliceMs=dt1;
          mumBakeStats.maxLabel=r.value||"done";}
      }while(!r.done&&performance.now()-t0<8);
      mumBakeStats.slices++;
      if(r.done){mumBakeJob=null;mumBakeStats.done=true;return;}
    }catch(e){mumBakeJob=null;return;}
    setTimeout(slice,0);
  }
  slice();
  return mumBackdrop;
}
function freeMumbaiBackdrop(){
  if(mumBakeJob){mumBakeJob.cancelled=true;mumBakeJob=null;}
  if(mumBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(mumBackdrop.canvas);
    mumBackdrop=null;mumBakeStats.done=false;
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

/* ---- gameplay waterfront: harbour east, Back Bay + Marine
   Drive west, rail bands north. Crisp over the backdrop. ---- */
function drawMumbaiWaterfront(sc){
  if(!isMumbaiTheme()||sc<0.55)return;
  ctx.save();
  ctx.globalAlpha=topviewLod(sc).shoreDetail;
  var y0=cam.y-1000,y1=cam.y+1000,pts,far,y;
  /* harbour water east of the shore curve */
  pts=[];far=[];
  for(y=y0;y<=y1;y+=60){
    pts.push([mumEastX(y),y]);far.unshift([mumEastX(y)+1100,y]);
  }
  mumPolyWorld(pts.concat(far),"rgba(11,48,74,.97)",null);
  mumLineWorld(pts,"rgba(205,235,250,.5)",Math.max(1.2,1.8*sc));
  /* sea wall + promenade lamps along the harbour edge */
  var wall=pts.map(function(p){return [p[0]-14,p[1]];});
  mumLineWorld(wall,"#4a4640",Math.max(2,10*sc));
  /* Back Bay / Arabian Sea west */
  pts=[];far=[];
  for(y=y0;y<=y1;y+=60){
    pts.push([mumWestX(y),y]);far.unshift([mumWestX(y)-1100,y]);
  }
  mumPolyWorld(pts.concat(far),"rgba(13,54,82,.97)",null);
  mumLineWorld(pts,"rgba(205,235,250,.5)",Math.max(1.2,1.8*sc));
  /* Marine Drive arc + Queen's Necklace lamp string */
  var md=mumCurve(MUM.marineDrive,16);
  mumLineWorld(md,"#343a42",Math.max(2,20*sc));
  mumLineWorld(md,"rgba(240,244,250,.3)",Math.max(1,0.8*sc),
    [7*sc,8*sc]);
  md.forEach(function(p,i){
    if(i%2)return;
    var s=toScreen(p[0]-15,p[1]);
    if(s[0]<-30||s[0]>W+30||s[1]<-30||s[1]>H+30)return;
    ctx.fillStyle="rgba(255,214,140,.95)";
    ctx.beginPath();ctx.arc(s[0],s[1],Math.max(1.4,1.5*sc),0,7);
    ctx.fill();
    ctx.fillStyle="rgba(255,190,110,.18)";
    ctx.beginPath();ctx.arc(s[0],s[1],Math.max(3,5*sc),0,7);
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
function drawMumbaiScene(sc){
  if(!isMumbaiTheme())return;
  var u=Math.max(0.35,sc)*(sc<0.9?2.2:(sc<1.6?1.5:1.05));
  /* Oval Maidan green + art-deco row on its west edge */
  if(mumVisible(MUM.oval.x,MUM.oval.y,420)){
    var os=toScreen(MUM.oval.x,MUM.oval.y);
    ctx.save();ctx.translate(os[0],os[1]);ctx.rotate(camPhi);
    ctx.fillStyle="#2c5234";
    ctx.beginPath();ctx.ellipse(0,0,62*sc,140*sc,0,0,7);ctx.fill();
    ctx.strokeStyle="rgba(240,230,200,.4)";
    ctx.lineWidth=Math.max(1,sc);
    ctx.beginPath();ctx.ellipse(0,0,52*sc,128*sc,0,0,7);ctx.stroke();
    ctx.fillStyle="rgba(230,220,190,.55)"; /* cricket pitch */
    ctx.fillRect(-3*sc,-26*sc,6*sc,52*sc);
    ctx.restore();
    for(var di=0;di<6;di++){
      var dy=-240+di*88;
      mumRectWorld(MUM.oval.x-100,dy,40,58,0.06,
        di%2?"#9a8c72":"#a89a7e","rgba(90,70,50,.55)",
        Math.max(1,sc));
      mumRectWorld(MUM.oval.x-100,dy,27,42,0.06,null,
        "rgba(90,70,50,.4)",Math.max(1,sc*0.8));
    }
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
  /* CSMT: Gothic terminus, central dome, turrets, train shed.
     Generic massing only, no signage. */
  if(mumVisible(MUM.csmt.x,MUM.csmt.y,460)){
    mumRectWorld(MUM.csmt.x,MUM.csmt.y+34,62,142,0.12,"#5d5042",
      "rgba(240,230,210,.45)",Math.max(1,sc));
    for(var ui=-3;ui<=3;ui++)
      mumLineWorld([[MUM.csmt.x+ui*10,MUM.csmt.y-34],
        [MUM.csmt.x+ui*10+17,MUM.csmt.y+102]],
        "rgba(240,230,210,.32)",Math.max(1,0.9*sc));
    for(var ti=0;ti<7;ti++)
      mumLineWorld([[MUM.csmt.x-28+ti*3,MUM.csmt.y-24+ti*19],
        [MUM.csmt.x+30+ti*3,MUM.csmt.y-24+ti*19]],
        "rgba(30,24,18,.35)",Math.max(1,1.1*sc));
    mumRectWorld(MUM.csmt.x,MUM.csmt.y-58,86,36,0.12,"#7d6850",
      "rgba(250,240,220,.6)",Math.max(1,sc));
    var cs=toScreen(MUM.csmt.x,MUM.csmt.y-58);
    var cl=mumLean(42,sc);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(cs[0]+12*u,cs[1]+14*u,26*u,10*u,0.7,0,7);ctx.fill();
    var dg=ctx.createRadialGradient(cs[0]+cl[0]-8*u,cs[1]+cl[1]-8*u,
      3*u,cs[0]+cl[0],cs[1]+cl[1],20*u);
    dg.addColorStop(0,"#d8b890");dg.addColorStop(1,"#8a6a4a");
    ctx.fillStyle=dg;ctx.beginPath();
    ctx.arc(cs[0]+cl[0],cs[1]+cl[1],14*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(90,70,50,.6)";
    ctx.lineWidth=Math.max(1,u);
    [0.68,0.4].forEach(function(f){
      ctx.beginPath();
      ctx.arc(cs[0]+cl[0],cs[1]+cl[1],14*u*f,0,7);ctx.stroke();
    });
    [[-38,-72],[38,-72],[-38,-44],[38,-44]].forEach(function(o){
      var ts=toScreen(MUM.csmt.x+o[0],MUM.csmt.y+o[1]);
      ctx.fillStyle="#c9b490";
      ctx.beginPath();ctx.arc(ts[0],ts[1],5.5*u,0,7);ctx.fill();
      ctx.fillStyle="#7a5a3a";
      ctx.beginPath();ctx.moveTo(ts[0]-4*u,ts[1]-3*u);
      ctx.lineTo(ts[0]+4*u,ts[1]-3*u);ctx.lineTo(ts[0],ts[1]-11*u);
      ctx.closePath();ctx.fill();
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
  if(mumVisible(MUM.taj.x,MUM.taj.y,420)){
    mumRectWorld(MUM.taj.x-46,MUM.taj.y,42,54,0,"#6e6052",
      "rgba(240,225,200,.4)",Math.max(1,sc));
    mumRectWorld(MUM.taj.x+46,MUM.taj.y,42,54,0,"#6e6052",
      "rgba(240,225,200,.4)",Math.max(1,sc));
    var js=toScreen(MUM.taj.x,MUM.taj.y);
    var jl=mumLean(55,sc);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(js[0]+16*u,js[1]+18*u,34*u,13*u,0.7,0,7);ctx.fill();
    mumRectWorld(MUM.taj.x,MUM.taj.y,50,58,0,"#7d6e5c",
      "rgba(240,225,200,.5)",Math.max(1,sc));
    var jg=ctx.createRadialGradient(js[0]+jl[0]-10*u,
      js[1]+jl[1]-10*u,4*u,js[0]+jl[0],js[1]+jl[1],26*u);
    jg.addColorStop(0,"#e0a090");jg.addColorStop(0.6,"#b8544a");
    jg.addColorStop(1,"#7a342e");
    ctx.fillStyle=jg;ctx.beginPath();
    ctx.arc(js[0]+jl[0],js[1]+jl[1],18*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(255,220,190,.6)";
    ctx.lineWidth=Math.max(1,1.2*u);
    [0.7,0.42].forEach(function(f){
      ctx.beginPath();
      ctx.arc(js[0]+jl[0],js[1]+jl[1],18*u*f,0,7);ctx.stroke();
    });
    ctx.fillStyle="#f0d8b8";
    ctx.beginPath();
    ctx.arc(js[0]+jl[0],js[1]+jl[1]-18*u,2.4*u,0,7);ctx.fill();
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
  /* arch block: piers, opening, jali bands, dome, turrets */
  mumRectWorld(MUM.gateway.x,MUM.gateway.y,58,46,0,"#c9a86a",
    "rgba(90,64,32,.65)",Math.max(1,1.2*sc));
  mumRectWorld(MUM.gateway.x,MUM.gateway.y,24,36,0,"#2e2a24",
    "rgba(240,220,180,.55)",Math.max(1,sc));
  mumRectWorld(MUM.gateway.x,MUM.gateway.y,46,36,0,null,
    "rgba(90,64,32,.5)",Math.max(1,sc));
  var gg=ctx.createRadialGradient(gs[0]+gl[0]-7*u,gs[1]+gl[1]-7*u,
    3*u,gs[0]+gl[0],gs[1]+gl[1],18*u);
  gg.addColorStop(0,"#f0d098");gg.addColorStop(1,"#a87f42");
  ctx.fillStyle=gg;ctx.beginPath();
  ctx.arc(gs[0]+gl[0],gs[1]+gl[1],13.5*u,0,7);ctx.fill();
  ctx.strokeStyle="rgba(90,64,32,.6)";ctx.lineWidth=Math.max(1,u);
  [0.66,0.36].forEach(function(f){
    ctx.beginPath();
    ctx.arc(gs[0]+gl[0],gs[1]+gl[1],13.5*u*f,0,7);ctx.stroke();
  });
  [[-26,-20],[26,-20],[-26,20],[26,20]].forEach(function(o){
    var ts=toScreen(MUM.gateway.x+o[0],MUM.gateway.y+o[1]);
    ctx.fillStyle="#d8b06a";
    ctx.beginPath();ctx.arc(ts[0],ts[1],7*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(90,64,32,.6)";
    ctx.beginPath();ctx.arc(ts[0],ts[1],7*u,0,7);ctx.stroke();
    ctx.fillStyle="#a87f42";
    ctx.beginPath();ctx.arc(ts[0],ts[1],3*u,0,7);ctx.fill();
  });
  /* harbour steps west of the arch */
  for(var st=0;st<3;st++)
    mumLineWorld([[MUM.gateway.x-44-st*9,MUM.gateway.y-30],
      [MUM.gateway.x-44-st*9,MUM.gateway.y+30]],
      "rgba(230,215,180,.55)",Math.max(1,1.4*sc));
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

/* ---- IRC signs: Keep Left, GIVE WAY, 40, direction boards,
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
function paintDirectionBoard(u,label,arrow){
  signPost(u,20*u);
  var w=Math.max(44*u,(label.length*6.4+22)*u),h=15*u;
  ctx.fillStyle="#0d6e46";roundRect(-w/2,-h/2,w,h,2.5*u);
  ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.4*u;
  roundRect(-w/2+1.1*u,-h/2+1.1*u,w-2.2*u,h-2.2*u,1.8*u);
  ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+(8.6*u)+"px system-ui";
  ctx.fillText(label+" "+arrow,0,0.5*u);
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
function drawMumbaiSigns(sc,viewR){
  if(!isMumbaiTheme()||typeof EDGES==="undefined")return;
  var u=Math.max(0.72,Math.min(1.25,sc/2.813));
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>
      viewR+e.len/2)return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    var ux=dx/L,uy=dy/L,px=-uy,py=ux;
    var half=roadDims(e.roadClass).casing/2;
    var major=e.roadClass==="major";
    /* 40 km/h red-ring on arterials */
    if(major&&e.i%3===0&&L>70)
      mumSignAt(a.x+ux*L*0.3+px*(half-1),
        a.y+uy*L*0.3+py*(half-1),paintSpeed40,u);
    /* compulsory Keep Left at median/divided approaches */
    if(major&&e.i%4===1&&L>80)
      mumSignAt(a.x+ux*L*0.62-px*(half-1),
        a.y+uy*L*0.62-py*(half-1),paintKeepLeft,u);
    /* GIVE WAY where minor meets major */
    if(!major&&e.i%5===2&&L>60)
      mumSignAt(b.x-ux*18+px*(half-1),b.y-uy*18+py*(half-1),
        paintGiveWay,u);
    /* red bus-stop flags on bus streets */
    if(MUM.busStreets.indexOf(e.name)>=0&&e.i%2===0&&L>64)
      mumSignAt(a.x+ux*L*0.55-px*(half-1),
        a.y+uy*L*0.55-py*(half-1),paintBusFlag,u);
  });
  /* green direction boards at named junctions */
  [[172,-248,"Colaba","↓"],[66,-200,"CSMT","↑"],
   [-386,-135,"Marine Dr","←"],[362,321,"Churchgate","←"],
   [174,240,"Gateway","↓"]].forEach(function(bd){
    mumSignAt(bd[0]+18,bd[1]+14,function(uu){
      paintDirectionBoard(uu,bd[2],bd[3]);},u);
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
    bake:{slices:mumBakeStats.slices,
      maxSliceMs:Math.round(mumBakeStats.maxSliceMs*10)/10,
      done:mumBakeStats.done,mb:mumBakeStats.mb,
      maxLabel:mumBakeStats.maxLabel||null},
    validate:validateMumbaiAssets()};
}
