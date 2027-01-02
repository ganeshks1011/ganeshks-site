"use strict";
/* =====================================================================
   MODULE 7j · NEW YORK CITY ASSETS (city 8/13, London template)
   Original procedural art only: no billboard ads, no agency
   shield/patch, no transit logos, no satellite tiles. Map
   geometry is the OSM-derived Midtown graph in 01a-city-maps.js
   (attribution in map data). Pattern (07c-07i): one module like
   this (constants in the map's metre frame, backdrop bake,
   rivers/park/plaza ground, landmark scene, transit, US signs,
   validator) plus small named hooks in 07-render.js and
   introZoom:true on the map.
   Geography is stylised-compressed, bearing-true: Midtown graph
   (8th-Park, 34th-50th, Broadway diagonal) at origin, Hudson
   west with piers, East River east with Roosevelt Island and
   bridges, Central Park + reservoir north on the ~29-degree
   grid axis, harbour/Battery south. In-graph: Empire State
   generic setback tower (h381) at 5th/34th south edge, Times
   Square bowtie (Broadway/7th, generic lit panels, red steps),
   Herald Square, Bryant Park + library, Rockefeller slab;
   Chrysler crown (h319) + Grand Central east of Park, Flatiron
   wedge + One WTC + statue backdrop south.
   Player: iconic yellow medallion taxi SUV, checker flanks,
   roof TAXI, medallion disc. Police: NYPD-style white SUV,
   TWO blue stripes + blue POLICE lettering, red/blue bar,
   generic text only, no shield (ASSETS-NEW-YORK sec.10).
   US road language: one-way avenue lane paint, red bus lanes,
   green protected bike lane, ladder crosswalks, don't-block-
   the-box hatch, Park Ave median, Broadway plaza pavers,
   SPEED LIMIT 25 mph, speedo mph, right-hand traffic.
   Seam LOD feather wired from the start (Delhi rectangle
   lesson): detail alpha cross-fade, 128m bake feather, ground/
   cell/apron/fabric tones matched to this plate. Landmarks
   opaque, recognisable in the intro hold (exaggeration taper,
   Chennai round-2 lesson), no labels, no target rings. Signs
   culled readable, never on rivers/Central Park/plazas.
   ===================================================================== */
var NYC={
  /* river centrelines, north to south, compressed */
  hudson:[[-800,1800],[-880,1050],[-960,350],[-1000,-350],
    [-900,-1050],[-640,-1800]],
  eastRiver:[[960,1800],[1060,1050],[1100,350],[1030,-350],
    [880,-1000],[620,-1800]],
  empire:{x:10,y:-535,h:381},
  chrysler:{x:455,y:-330,h:319},
  grandCentral:{x:330,y:-285,h:48},
  rockefeller:{x:285,y:170,h:259},
  bryant:{x:75,y:-155,rx:98,ry:56,name:"bryant"},
  timesSquare:{x:-105,y:35,rx:86,ry:120,name:"times"},
  herald:{x:-255,y:-390,rx:72,ry:62,name:"herald"},
  flatiron:{x:-60,y:-980,h:87},
  oneWtc:{x:-430,y:-1420,h:541},
  statue:{x:-720,y:-1480,h:93},
  /* Central Park on the grid axis: centre + half length/width
     along avenue axis (0.49,0.87) / crosstown (0.88,-0.48) */
  centralPark:{x:520,y:980,halfLen:520,halfWid:238},
  reservoir:{x:610,y:1140,rx:132,ry:64},
  battery:{x:-180,y:-1520,rx:190,ry:120,name:"battery"},
  roosevelt:{x:1010,y:640,halfLen:230,halfWid:34},
  subwayEntrances:[
    {x:-148,y:-8},{x:-6,y:-86},{x:157,y:-176},
    {x:-291,y:72},{x:342,y:158},{x:-188,y:-418},
    {x:18,y:-228},{x:-138,y:118}],
  steamStacks:[{x:-210,y:96},{x:96,y:-64},{x:-64,y:-300},
    {x:238,y:38}],
  waterTowers:[{x:-330,y:150},{x:40,y:210},{x:300,y:-60},
    {x:-120,y:-210},{x:170,y:-350},{x:-380,y:-260}],
  /* Frame: Hudson west to East River/Queens east, Central Park
     north to harbour south. Caption pill lands below the frame
     (honest screen-space check in the validator). */
  frame:{x:60,y:-40,w:2550,h:4300},
  busStreets:["West 34th Street","West 42nd Street",
    "East 42nd Street","5th Avenue","6th Avenue",
    "Madison Avenue"],
  bikeStreets:["6th Avenue","7th Avenue","8th Avenue"],
  twoWay:["West 34th Street","West 42nd Street",
    "East 42nd Street","Park Avenue","Broadway"]
};
function isNewYorkTheme(){
  return !!(currentTheme&&currentTheme.id==="newyork");
}
function nycRiverX(line,y){
  if(y>=line[0][1])return line[0][0];
  for(var i=1;i<line.length;i++){
    if(y>=line[i][1]){
      var f=(line[i-1][1]-y)/(line[i-1][1]-line[i][1]);
      return line[i-1][0]+(line[i][0]-line[i-1][0])*f;
    }
  }
  return line[line.length-1][0];
}
function nycHudsonX(y){return nycRiverX(NYC.hudson,y);}
function nycEastX(y){return nycRiverX(NYC.eastRiver,y);}
function nycInHudson(x,y,pad){
  return Math.abs(x-nycHudsonX(y))<205+(pad||0);
}
function nycInEastRiver(x,y,pad){
  return Math.abs(x-nycEastX(y))<185+(pad||0);
}
function nycInEllipse(x,y,e,pad){
  var rx=e.rx+(pad||0),ry=e.ry+(pad||0);
  var dx=(x-e.x)/rx,dy=(y-e.y)/ry;
  return dx*dx+dy*dy<1;
}
/* rotated-rect test on the Manhattan grid axes */
function nycGridLocal(x,y,c){
  var dx=x-c.x,dy=y-c.y;
  return {along:dx*0.49+dy*0.87,across:dx*0.88-dy*0.48};
}
function nycInCentralPark(x,y,pad){
  var l=nycGridLocal(x,y,NYC.centralPark),p=pad||0;
  return Math.abs(l.along)<NYC.centralPark.halfLen+p&&
    Math.abs(l.across)<NYC.centralPark.halfWid+p;
}
function nycInRoosevelt(x,y,pad){
  var l=nycGridLocal(x,y,NYC.roosevelt),p=pad||0;
  return Math.abs(l.along)<NYC.roosevelt.halfLen+p&&
    Math.abs(l.across)<NYC.roosevelt.halfWid+p;
}
/* Signs never sit on rivers, Central Park or the plazas
   (Mumbai cull lesson, New York edition). */
function nycOnGreen(x,y){
  if(nycInHudson(x,y,10)||nycInEastRiver(x,y,10))return true;
  if(nycInCentralPark(x,y,8))return true;
  if(nycInEllipse(x,y,NYC.bryant,8))return true;
  if(nycInEllipse(x,y,NYC.timesSquare,4))return true;
  if(nycInEllipse(x,y,NYC.herald,6))return true;
  if(nycInEllipse(x,y,NYC.battery,6))return true;
  return false;
}
function nycDistrict(x,y){
  if(nycInHudson(x,y,0)||nycInEastRiver(x,y,0))return "water";
  if(x<nycHudsonX(y)-205)return "newjersey";
  if(x>nycEastX(y)+185)return y>-500?"queens":"brooklyn";
  if(nycInCentralPark(x,y,0))return "centralpark";
  if(y>520){
    var l=nycGridLocal(x,y,NYC.centralPark);
    return l.across<0?"upperwest":"uppereast";
  }
  if(y<-750)return "downtown";
  if(x<-250)return y>-120?"theatre":"hudsonyards";
  if(x>255)return "murrayhill";
  return "midtown";
}
function nycArchetypeDistrict(x,y){
  return nycDistrict(x,y);
}
function nycVisible(x,y,pad){
  var s=toScreen(x,y);
  return s[0]>-pad&&s[0]<W+pad&&s[1]>-pad&&s[1]<H+pad;
}
function nycPolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
}
function nycLineWorld(pts,color,lw,dash){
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
function nycRectWorld(cx,cy,w,h,ang,fill,stroke,lw){
  var c=Math.cos(ang||0),s=Math.sin(ang||0),pts=[];
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){
    pts.push([cx+(q[0]*w/2)*c-(q[1]*h/2)*s,
      cy+(q[0]*w/2)*s+(q[1]*h/2)*c]);
  });
  nycPolyWorld(pts,fill,stroke,lw);
  return pts;
}
function nycCurve(pts,steps){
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
function nycBlobPts(e,seed){
  var pts=[],n=28;
  for(var i=0;i<n;i++){
    var a=i/n*Math.PI*2;
    var w=0.88+detailHash(seed+i*7,seed*3+i)*0.24;
    pts.push([e.x+Math.cos(a)*e.rx*w,e.y+Math.sin(a)*e.ry*w]);
  }
  return pts;
}
/* park polygon: rounded rect on the grid axes */
function nycParkPts(c,halfLen,halfWid){
  var pts=[],corners=[[1,1],[1,-1],[-1,-1],[-1,1]];
  corners.forEach(function(q){
    for(var i=0;i<=4;i++){
      var a=i/4*Math.PI/2;
      var along=q[0]*(halfLen-46)+q[0]*46*Math.sin(a);
      var across=q[1]*(halfWid-46)+q[1]*46*Math.cos(a);
      pts.push([c.x+along*0.49+across*0.88,
        c.y+along*0.87-across*0.48]);
    }
  });
  return pts;
}
function nycRiverPts(line,halfWidth){
  var pts=nycCurve(line,14);
  var east=pts.map(function(p){return [p[0]+halfWidth,p[1]];});
  var west=pts.map(function(p){return [p[0]-halfWidth,p[1]];})
    .reverse();
  return east.concat(west);
}
function nycPlaneTree(x,y,sc,seed){
  var s=toScreen(x,y);
  if(s[0]<-50||s[0]>W+50||s[1]<-50||s[1]>H+50)return;
  var u=Math.min(1.05,Math.max(0.42,sc)),h=detailHash(seed,x*0.1+y);
  ctx.fillStyle="rgba(0,0,0,.32)";
  ctx.beginPath();
  ctx.ellipse(s[0]+6*u,s[1]+4*u,13*u,4.4*u,0.6,0,7);ctx.fill();
  ctx.strokeStyle="rgba(52,44,36,.95)";
  ctx.lineWidth=Math.max(1.4,2.6*u);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(s[0],s[1]);
  ctx.lineTo(s[0]+2*u,s[1]-9*u);ctx.stroke();
  for(var i=0;i<6;i++){
    var a=i/6*Math.PI*2+h*2;
    var cx=s[0]+2*u+Math.cos(a)*8*u,cy=s[1]-12*u+Math.sin(a)*5*u;
    ctx.fillStyle=i%2?"rgba(38,84,46,.96)":"rgba(48,102,54,.96)";
    ctx.beginPath();
    ctx.ellipse(cx,cy,(5.5+h*6)*u,(4+h*3.4)*u,a,0,7);ctx.fill();
  }
  ctx.fillStyle="rgba(86,140,74,.85)";
  ctx.beginPath();
  ctx.ellipse(s[0]-2*u,s[1]-15*u,7*u,4.4*u,-0.5,0,7);ctx.fill();
}

/* ---- whole-Manhattan backdrop plate (bake once, LOD fade) ---- */
var nycBackdrop=null,nycBakeJob=null;
var nycBakeStats=newBakeStats();
function* buildNewYorkBackdropGen(){
  var minX=-1750,maxX=1750,minY=-1800,maxY=1800,k=0.22;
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
  /* city ground: blue-grey Manhattan tone, matched by the detail
     layer ground in 07-render (seam tone match) */
  var lg=g.createLinearGradient(0,0,c.width,c.height);
  lg.addColorStop(0,"#4c5056");lg.addColorStop(0.55,"#464a50");
  lg.addColorStop(1,"#393e45");
  g.fillStyle=lg;g.fillRect(0,0,c.width,c.height);
  yield "ground";
  for(var pi=0;pi<56;pi++){
    var ph=hash(pi*47,23),py2=-1750+ph*3500;
    var px2=-1700+hash(pi,67)*3400;
    g.fillStyle=ph>0.5?"rgba(160,152,138,.09)":
      "rgba(24,30,40,.15)";
    g.beginPath();
    g.ellipse(X(px2),Y(py2),(170+ph*300)*k,(110+ph*210)*k,
      ph*2.4,0,7);g.fill();
  }
  yield "tone patches";
  /* Central Park first: fabric never builds on it. Long green
     rectangle on the grid axis, reservoir, lawns, paths. */
  var cp=NYC.centralPark;
  path(nycParkPts(cp,cp.halfLen,cp.halfWid));g.closePath();
  g.fillStyle="rgba(38,88,50,.96)";g.fill();
  g.strokeStyle="rgba(210,198,168,.55)";g.lineWidth=4*k;
  g.stroke();
  path(nycParkPts(cp,cp.halfLen*0.86,cp.halfWid*0.78));
  g.closePath();g.fillStyle="rgba(50,108,60,.85)";g.fill();
  /* reservoir + ponds */
  g.save();g.translate(X(NYC.reservoir.x),Y(NYC.reservoir.y));
  g.rotate(0.5);
  g.fillStyle="#1d4a5e";g.beginPath();
  g.ellipse(0,0,NYC.reservoir.rx*k,NYC.reservoir.ry*k,0,0,7);
  g.fill();
  g.strokeStyle="rgba(210,225,235,.6)";g.lineWidth=3*k;g.stroke();
  g.restore();
  [[-260,-120,70,34],[180,-300,58,30],[-60,330,64,32]]
  .forEach(function(o){
    var px3=cp.x+o[0]*0.49+o[1]*0.88;
    var py3=cp.y+o[0]*0.87-o[1]*0.48;
    g.save();g.translate(X(px3),Y(py3));g.rotate(0.5);
    g.fillStyle="rgba(29,74,94,.95)";g.beginPath();
    g.ellipse(0,0,o[2]*k,o[3]*k,0,0,7);g.fill();g.restore();
  });
  for(var t=0;t<90;t++){
    var th=hash(t*13,7);
    var along=(th-0.5)*cp.halfLen*1.8;
    var across=(hash(t,31)-0.5)*cp.halfWid*1.7;
    var tx=cp.x+along*0.49+across*0.88;
    var ty=cp.y+along*0.87-across*0.48;
    if(!nycInCentralPark(tx,ty,-16))continue;
    g.fillStyle="rgba(26,62,34,.92)";
    g.beginPath();g.arc(X(tx),Y(ty),(9+th*13)*k,0,7);g.fill();
  }
  g.strokeStyle="rgba(205,192,160,.55)";g.lineWidth=7*k;
  g.beginPath();
  g.moveTo(X(cp.x-cp.halfLen*0.42),Y(cp.y-cp.halfLen*0.75));
  g.quadraticCurveTo(X(cp.x+60),Y(cp.y),
    X(cp.x+cp.halfLen*0.42),Y(cp.y+cp.halfLen*0.75));
  g.stroke();
  yield "central park";
  /* Bryant / Herald / Battery greens */
  [NYC.bryant,NYC.herald,NYC.battery].forEach(function(p,qi){
    path(nycBlobPts(p,31+qi*11));g.closePath();
    g.fillStyle="rgba(40,84,48,.94)";g.fill();
    g.strokeStyle="rgba(210,198,168,.5)";g.lineWidth=3*k;
    g.stroke();
    for(var t2=0;t2<14;t2++){
      var th2=hash(qi*91+t2*13,t2*7);
      var tx2=p.x+(th2-0.5)*p.rx*1.5;
      var ty2=p.y+(hash(t2,qi*31)-0.5)*p.ry*1.5;
      if(!nycInEllipse(tx2,ty2,p,-12))continue;
      g.fillStyle="rgba(28,66,36,.9)";
      g.beginPath();g.arc(X(tx2),Y(ty2),(8+th2*10)*k,0,7);
      g.fill();
    }
  });
  yield "plazas";
  /* district fabric: Manhattan long blocks on the grid angle,
     jittered pos/size, merged doubles, gaps; limestone midtown,
     brownstone upper/murray, warm theatre, glass downtown,
     muted New Jersey / Queens / Brooklyn. Organic, no checker.
     Never on rivers, park, plazas, landmark sites. */
  var roofs={midtown:["#6e6a62","#5f625f","#565b60","#7a756a"],
    theatre:["#77655a","#6a5a50","#5f564e","#6f6a66"],
    hudsonyards:["#687680","#5a6a74","#76828a","#4e5c66"],
    murrayhill:["#72605a","#65544c","#7d6a5c","#5f5048"],
    upperwest:["#7d7264","#6e6254","#655a4e","#7a7062"],
    uppereast:["#8a8072","#7a7062","#6e6456","#847a6a"],
    downtown:["#687e8e","#5a7282","#7a8c98","#4e6474"],
    newjersey:["#666a62","#5c6058","#72766c","#525850"],
    queens:["#6e6a60","#605c54","#7a7668","#56524c"],
    brooklyn:["#6e5c52","#605046","#7a685a","#54463e"],
    centralpark:["#2e5f38"],water:["#33565c"]};
  var clearings=[NYC.empire,NYC.chrysler,NYC.grandCentral,
    NYC.rockefeller,NYC.timesSquare,NYC.flatiron,NYC.oneWtc,
    NYC.statue];
  for(var bx=-1700;bx<1720;bx+=44){
    for(var by=-1740;by<1760;by+=44){
      if(((by+1740)/44)%2===0)yield "fabric"; /* perf r1 slice cap */
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var wx=bx+fabricRowShift(by,44)+(hh-0.5)*16,wy=by+(h2-0.5)*16; /* r3 row stagger */
      if(nycOnGreen(wx,wy))continue;
      if(hh<0.07)continue;
      var blocked=false;
      for(var ci=0;ci<clearings.length;ci++){
        if(Math.hypot(wx-clearings[ci].x,
           wy-clearings[ci].y)<145){blocked=true;break;}
      }
      if(blocked)continue;
      var dist=nycDistrict(wx,wy);
      if(dist==="water"||dist==="centralpark")continue;
      var far=(dist==="newjersey"||dist==="queens"||
        dist==="brooklyn");
      if(hh>0.94&&fabricInCanopy(wx,wy)){ /* street-tree cluster */
        fabricCanopyMass(g,X(wx),Y(wy),(11+h2*9)*k,hh);
        continue;
      }
      var pal=roofs[dist]||roofs.midtown;
      /* long block: length along crosstown axis */
      var bw=(38+h2*40+(hh>0.88?26:0))*k;
      var bh=(30+hh*22+(h2>0.9?16:0))*k;
      var fp=fabricParcelPlan(bx,by,44); /* blockers2 block plan */
      if(fp.skip)continue;
      bw*=fp.wMul;bh*=fp.hMul;wx+=fp.dx;wy+=fp.dy;
      g.save();
      if(fabricOnRoad(wx,wy))continue; /* r3: no parcel on a road */
      g.translate(X(wx),Y(wy));
      g.rotate(fabricStreetAngle(wx,wy,(far?0.12:0.5))); /* r3 street-aligned */
      g.globalAlpha=(far?0.45:0.7)+(h2-0.5)*0.04; /* same mean, narrow spread */
      g.fillStyle=fabricRoofPaint(pal,wx,wy,hh);
      g.fillRect(-bw/2,-bh/2,bw,bh);
      g.globalAlpha=1;
      g.strokeStyle="rgba(20,22,28,.5)";g.lineWidth=2*k;
      g.strokeRect(-bw/2,-bh/2,bw,bh);
      /* parapet ridge + water-tower dot read top-down */
      g.fillStyle="rgba(34,38,46,.5)";
      g.fillRect(-bw/2,-1.5*k,bw,3*k);
      if(hh>0.72){
        g.fillStyle="rgba(122,90,62,.95)";
        g.beginPath();
        g.arc((h2-0.5)*bw*0.6,(hh-0.5)*bh*0.5,5.5*k,0,7);
        g.fill();
        g.fillStyle="rgba(70,50,36,.95)";
        g.beginPath();
        g.arc((h2-0.5)*bw*0.6,(hh-0.5)*bh*0.5,2.2*k,0,7);
        g.fill();
      }
      if(hh>0.55){
        g.fillStyle="rgba(255,226,165,"+(0.02+0.035*fabricValue(wx,wy))+")";
        g.fillRect(-bw/4,-bh/4,bw/3.4,bh/3.4);
      }
      g.restore();
    }
    yield "fabric";
  }
  yield "fabric done";
  /* Hudson + East River + harbour: wide blue bands, piers,
     Roosevelt Island, bridges, boats. Top-view identity. */
  [[NYC.hudson,205],[NYC.eastRiver,185]].forEach(function(rv){
    path(nycRiverPts(rv[0],rv[1]+12));g.closePath();
    g.fillStyle="#12344a";g.fill();
    path(nycRiverPts(rv[0],rv[1]));g.closePath();
    var wg=g.createLinearGradient(X(rv[0][1][0]-200),0,
      X(rv[0][1][0]+200),0);
    wg.addColorStop(0,"#14344a");wg.addColorStop(0.5,"#1d4a5e");
    wg.addColorStop(1,"#17384a");
    g.fillStyle=wg;g.fill();
  });
  /* harbour south */
  path([[-1500,-1380],[-640,-1520],[-180,-1620],[420,-1560],
    [900,-1420],[1500,-1500],[1500,-1800],[-1500,-1800]]);
  g.closePath();g.fillStyle="#14344a";g.fill();
  /* shorelines + piers */
  [NYC.hudson,NYC.eastRiver].forEach(function(line,li){
    [1,-1].forEach(function(sd){
      var half=li===0?205:185;
      path(nycCurve(line,14).map(function(p){
        return [p[0]+sd*half,p[1]];}));
      g.strokeStyle="rgba(212,200,175,.6)";g.lineWidth=5*k;
      g.lineCap="round";g.stroke();
    });
  });
  for(var pr=0;pr<9;pr++){ /* Hudson piers jut west */
    var py4=760-pr*210,px4=nycHudsonX(py4)+205;
    rect(px4-52,py4,120,26,0.06,"#5c6066",
      "rgba(220,210,185,.55)");
    rect(px4-52,py4,96,14,0.06,"#454a50",null);
  }
  for(var pr2=0;pr2<6;pr2++){ /* East River piers */
    var py5=520-pr2*260,px5=nycEastX(py5)-185;
    rect(px5+44,py5,100,24,-0.04,"#5c6066",
      "rgba(220,210,185,.5)");
  }
  /* Roosevelt Island: long thin island in the East River */
  path(nycParkPts(NYC.roosevelt,NYC.roosevelt.halfLen,
    NYC.roosevelt.halfWid));g.closePath();
  g.fillStyle="#4a5a4c";g.fill();
  g.strokeStyle="rgba(212,200,175,.65)";g.lineWidth=3.4*k;
  g.stroke();
  for(var ri=0;ri<7;ri++){
    var ra=-180+ri*60;
    rect(NYC.roosevelt.x+ra*0.49,NYC.roosevelt.y+ra*0.87,
      34,20,-0.5,"#8a9284",null);
  }
  /* current streaks + boats */
  for(var bs=0;bs<26;bs++){
    var bh2=hash(bs*37,91),west=bs%2===0;
    var by3=-1500+bh2*3000;
    var bx2=(west?nycHudsonX(by3):nycEastX(by3))+
      (hash(bs,53)-0.5)*220;
    g.strokeStyle="rgba(180,220,240,.26)";g.lineWidth=2.4*k;
    g.beginPath();g.moveTo(X(bx2),Y(by3));
    g.lineTo(X(bx2+14),Y(by3+110+bh2*90));g.stroke();
    if(bs%3===0)rect(bx2+30,by3+40,13,56,0.08,"#d8dee4",
      "rgba(30,50,66,.7)");
  }
  /* bridges: GW NW, Queensboro E, Williamsburg/Manhattan/
     Brooklyn SE, Lincoln/Holland tunnel portals W */
  function bridge(x1,y1,x2,y2){
    path([[x1,y1],[x2,y2]]);
    g.strokeStyle="rgba(220,232,244,.85)";g.lineWidth=19*k;
    g.lineCap="round";g.stroke();
    path([[x1,y1],[x2,y2]]);
    g.strokeStyle="#3c4046";g.lineWidth=11*k;g.stroke();
    [0.3,0.7].forEach(function(f){
      disc(x1+(x2-x1)*f,y1+(y2-y1)*f,11,"#8a99a6",
        "rgba(240,248,255,.8)");
    });
  }
  bridge(-1420,1420,-640,1300);
  bridge(760,700,1420,560);
  bridge(720,-720,1420,-880);
  bridge(620,-1020,1320,-1180);
  bridge(540,-1240,1240,-1420);
  [[-760,120],[-720,-620]].forEach(function(tp){
    rect(tp[0],tp[1],70,44,0.1,"#4a4d52",
      "rgba(255,214,150,.7)");
    disc(tp[0],tp[1],13,"#14181e","rgba(255,214,150,.8)");
  });
  yield "rivers bridges";
  /* arterials: Broadway diagonal, 5th/Park avenues, 34th/42nd
     crosstown, West Side Hwy, FDR, park drives */
  var arterials=[
    [[-620,1520],[-330,760],[-105,35],[-255,-390],[-60,-980],
     [-330,-1420]],                       /* Broadway */
    [[760,1420],[430,760],[285,170],[10,-535],[-120,-1050]],
    [[980,1180],[650,520],[430,-40],[330,-285],[240,-760]],
    [[-900,-300],[-255,-390],[10,-535],[420,-700]], /* 34th-ish */
    [[-920,140],[-291,48],[-6,-109],[330,-285],[760,-430]],
    nycCurve(NYC.hudson,10).map(function(p){
      return [p[0]+238,p[1]];}),          /* West Side Hwy */
    nycCurve(NYC.eastRiver,10).map(function(p){
      return [p[0]-218,p[1]];})];         /* FDR */
  arterials.forEach(function(r){
    path(nycCurve(r,10));
    g.strokeStyle="rgba(255,196,110,.13)";g.lineWidth=52*k;
    g.lineJoin="round";g.stroke();
    path(nycCurve(r,10));
    g.strokeStyle="#33373d";g.lineWidth=22*k;g.stroke();
    path(nycCurve(r,10));
    g.strokeStyle="rgba(250,204,21,.4)";g.lineWidth=1.8*k;
    g.setLineDash([9*k,9*k]);g.stroke();g.setLineDash([]);
  });
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b],major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#43474e":"#3d4148";
      g.lineWidth=(major?11:7)*k;g.lineCap="round";g.stroke();
    });
  }
  yield "roads";
  /* landmark plans (in scene, never markers) */
  /* Empire generic: limestone setback tiers + mooring mast */
  var em=NYC.empire;
  rect(em.x,em.y,142,100,-0.5,"#524a40",
    "rgba(245,232,200,.9)");
  rect(em.x,em.y,111,77,-0.5,"#5d5347",null);
  rect(em.x,em.y,80,57,-0.5,"#6a6052",null);
  rect(em.x,em.y,51,38,-0.5,"#7a6e5c",
    "rgba(245,232,200,.9)");
  rect(em.x,em.y,30,30,-0.5,"#8d7f68",null); /* mast base */
  disc(em.x,em.y,6,"#fff6da",null);
  yield "empire";
  /* Chrysler generic: terraced crown arcs + spire */
  var ch=NYC.chrysler;
  rect(ch.x,ch.y,132,98,-0.5,"#54626c",
    "rgba(225,240,248,.9)");
  rect(ch.x,ch.y,102,76,-0.5,"#667680",null);
  [46,37,28,19].forEach(function(r,ai){
    disc(ch.x,ch.y,r,ai%2?"#7e909c":"#93a5b2",
      "rgba(238,246,252,.95)");
    g.strokeStyle="rgba(238,246,252,.95)";g.lineWidth=4*k;
    g.beginPath();g.arc(X(ch.x),Y(ch.y),r*k,0,7);g.stroke();
    g.strokeStyle="rgba(90,110,130,.8)";g.lineWidth=2*k;
    for(var sp2=0;sp2<8;sp2++){
      var sa=sp2/8*Math.PI*2+ai*0.3;
      g.beginPath();
      g.moveTo(X(ch.x+Math.cos(sa)*(r-7)),
        Y(ch.y+Math.sin(sa)*(r-7)));
      g.lineTo(X(ch.x+Math.cos(sa)*r),Y(ch.y+Math.sin(sa)*r));
      g.stroke();
    }
  });
  disc(ch.x,ch.y,7,"#eef4f8",null);
  disc(ch.x,ch.y,2.6,"#fff6da",null);
  /* Grand Central: trainshed + headhouse + Park Ave viaduct */
  var gc=NYC.grandCentral;
  rect(gc.x,gc.y,150,74,-0.5,"#8a9aa2",
    "rgba(232,240,244,.8)");
  for(var rib=0;rib<6;rib++)
    rect(gc.x-56+rib*22,gc.y,7,66,-0.5,
      "rgba(60,76,88,.55)",null);
  rect(gc.x-64,gc.y,44,84,-0.5,"#a89a82",
    "rgba(245,232,200,.8)");
  disc(gc.x-64,gc.y,10,"#e8dcc0",null);
  path([[gc.x+40,gc.y+30],[gc.x+150,gc.y+120],
    [gc.x+210,gc.y+210]]);
  g.strokeStyle="rgba(220,232,244,.6)";g.lineWidth=15*k;
  g.lineCap="round";g.stroke();
  /* Rockefeller slab + plaza */
  var rk=NYC.rockefeller;
  rect(rk.x,rk.y,104,46,-0.5,"#6e6a62",
    "rgba(238,233,218,.8)");
  rect(rk.x,rk.y,76,30,-0.5,"#7e7a72",null);
  rect(rk.x-86,rk.y-30,54,40,-0.5,"#7d8a94",null);
  yield "chrysler grand central";
  /* Times Square bowtie: diagonal plaza + lit panel canyon */
  var ts=NYC.timesSquare;
  /* R3 P0-2: twin plaza triangles spanning the Broadway
     diagonal, pale pavers; panels only on facing edges */
  [[[ts.x-78,ts.y+142],[ts.x+64,ts.y+104],[ts.x+6,ts.y+6]],
   [[ts.x+78,ts.y-142],[ts.x-64,ts.y-104],[ts.x-6,ts.y-6]]]
  .forEach(function(tri){
    path(tri);g.closePath();
    g.fillStyle="rgba(210,200,182,.96)";g.fill();
    g.strokeStyle="rgba(255,214,150,.9)";g.lineWidth=3.4*k;
    g.stroke();
  });
  path([[ts.x-84,ts.y+150],[ts.x+84,ts.y-150]]);
  g.strokeStyle="rgba(70,64,54,.95)";g.lineWidth=17*k;
  g.lineCap="round";g.stroke(); /* Broadway diagonal */
  path([[ts.x-84,ts.y+150],[ts.x+84,ts.y-150]]);
  g.strokeStyle="rgba(250,204,21,.8)";g.lineWidth=2.4*k;
  g.stroke();
  var panelCols=["#8e1245","#006064","#8f7214","#1e5636",
    "#8a3d12","#423365"];
  for(var pn=0;pn<8;pn++){
    var pf=pn/7,side=pn%2?1:-1;
    var px6=ts.x-64+pf*128+side*58,py6=ts.y+128-pf*256;
    rect(px6,py6,26,15,-0.5,panelCols[pn%panelCols.length],
      "rgba(20,24,32,.85)");
  }
  rect(ts.x+6,ts.y+86,58,32,-0.5,"#c62f2f",
    "rgba(255,220,220,.9)"); /* red steps, north apex */
  /* Herald Square bowtie south */
  var hs=NYC.herald;
  path([[hs.x-58,hs.y+66],[hs.x+48,hs.y+40],[hs.x+58,hs.y-60],
    [hs.x-40,hs.y-74]]);
  g.closePath();g.fillStyle="rgba(190,182,166,.9)";g.fill();
  g.strokeStyle="rgba(255,214,150,.7)";g.lineWidth=3*k;
  g.stroke();
  for(var pn2=0;pn2<6;pn2++)
    rect(hs.x-52+pn2*20,hs.y+58-(pn2%2)*116,26,16,-0.5,
      panelCols[(pn2+2)%panelCols.length],
      "rgba(20,24,32,.8)");
  /* Bryant Park lawn + library terrace */
  var bp=NYC.bryant;
  rect(bp.x,bp.y,150,76,-0.5,"rgba(50,108,60,.95)",
    "rgba(210,198,168,.7)");
  rect(bp.x+86,bp.y-40,66,52,-0.5,"#8d8172",
    "rgba(245,236,214,.85)");
  disc(bp.x+86,bp.y-40,11,"#e8dcc0",null);
  yield "times herald bryant";
  /* Flatiron wedge south */
  var fl=NYC.flatiron;
  path([[fl.x-16,fl.y+86],[fl.x+58,fl.y-62],[fl.x-58,fl.y-62]]);
  g.closePath();g.fillStyle="#a89a82";g.fill();
  g.strokeStyle="rgba(245,232,200,.9)";g.lineWidth=3*k;
  g.stroke();
  path([[fl.x-16,fl.y+86],[fl.x-4,fl.y-58],[fl.x-58,fl.y-62]]);
  g.closePath();g.fillStyle="rgba(210,196,168,.8)";g.fill();
  /* One WTC tapered square + spire, downtown */
  var ow=NYC.oneWtc;
  rect(ow.x,ow.y,104,104,0.2,"#7e97a8",
    "rgba(224,242,252,.9)");
  rect(ow.x,ow.y,72,72,0.2,"#93aebe",null);
  rect(ow.x,ow.y,42,42,0.2,"#b4c8d4",null);
  disc(ow.x,ow.y,6,"#fff6da",null);
  /* statue island far south-west harbour */
  var st=NYC.statue;
  disc(st.x,st.y,62,"#4a5a4c","rgba(212,200,175,.7)");
  disc(st.x,st.y,30,"#5f7a66",null);
  disc(st.x+8,st.y+10,9,"#9fd8c0","rgba(240,255,248,.9)");
  disc(st.x+22,st.y+26,4.4,"#ffd76a",null); /* torch */
  yield "flatiron wtc statue";
  nycBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  nycBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return nycBackdrop;
}
function scheduleNewYorkBackdrop(){
  if(nycBackdrop||nycBakeJob)return nycBackdrop;
  var job={gen:buildNewYorkBackdropGen(),cancelled:false};
  nycBakeJob=job;
  nycBakeStats=newBakeStats();
  runBakeJob(job,nycBakeStats,{budgetMs:6,startSync:true,
    isCurrent:function(){return nycBakeJob===job;},
    onDone:function(){nycBakeJob=null;},
    onError:function(){nycBakeJob=null;}});
  return nycBackdrop;
}
function freeNewYorkBackdrop(){
  if(nycBakeJob){nycBakeJob.cancelled=true;nycBakeJob=null;}
  if(nycBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(nycBackdrop.canvas);
    nycBackdrop=null;nycBakeStats=newBakeStats();
  }
}
function drawNewYorkBackdrop(){
  if(!isNewYorkTheme()){freeNewYorkBackdrop();return false;}
  var bd=nycBackdrop||scheduleNewYorkBackdrop();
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

/* ---- gameplay ground: rivers + piers, Central Park edge,
   Bryant/Times/Herald plazas, steam, water towers. Crisp over
   the backdrop. Render-only. ---- */
function drawNewYorkGround(sc){
  if(!isNewYorkTheme()||sc<0.4)return;
  ctx.save();
  ctx.globalAlpha=topviewLod(sc).shoreDetail; /* to9-intro: no 0.55 floor pop */
  /* rivers crisp: water, shoreline, piers, boats */
  [[NYC.hudson,205,-1],[NYC.eastRiver,185,1]].forEach(
  function(rv){
    if(!nycVisible(rv[0][2][0],0,2400))return;
    nycPolyWorld(nycRiverPts(rv[0],rv[1]+8),
      "rgba(18,52,74,.97)","rgba(212,200,175,.55)",
      Math.max(1,1.8*sc));
    nycPolyWorld(nycRiverPts(rv[0],rv[1]-14),
      "rgba(29,74,94,.95)",null);
    [rv[1],-rv[1]].forEach(function(off){
      nycLineWorld(nycCurve(rv[0],14).map(function(p){
        return [p[0]+off,p[1]];}),
        "rgba(255,214,150,.5)",Math.max(1,1.6*sc),
        [3*sc,14*sc]);
    });
  });
  var pulse=0.7+0.3*Math.sin(performance.now()/1100);
  for(var bs=0;bs<8;bs++){
    var west=bs%2===0,by=-1100+bs*300;
    var bx=(west?nycHudsonX(by):nycEastX(by))+(bs%3-1)*70;
    if(!nycVisible(bx,by,340))continue;
    nycRectWorld(bx,by,12,56,0.08,"#d8dee4",
      "rgba(30,50,66,.7)",Math.max(1,sc));
    nycRectWorld(bx,by+8,8,30,0.08,"#8a4a3c",null);
    var s=toScreen(bx,by-44);
    ctx.strokeStyle="rgba(200,232,248,"+(0.45*pulse)+")";
    ctx.lineWidth=Math.max(1,1.6*sc);ctx.lineCap="round";
    ctx.beginPath();
    ctx.arc(s[0],s[1],15*sc*pulse,Math.PI*0.15,Math.PI*0.85);
    ctx.stroke();
  }
  for(var pr=0;pr<9;pr++){
    var py=760-pr*210,px=nycHudsonX(py)+205;
    if(!nycVisible(px,py,420))continue;
    nycRectWorld(px-52,py,120,26,0.06,"#5c6066",
      "rgba(220,210,185,.6)",Math.max(1,1.4*sc));
    nycRectWorld(px-52,py,96,14,0.06,"#43484e",null);
  }
  /* Central Park crisp edge + reservoir + trees */
  var cp=NYC.centralPark;
  if(nycVisible(cp.x,cp.y,1500)){
    nycPolyWorld(nycParkPts(cp,cp.halfLen,cp.halfWid),
      "rgba(38,88,50,.97)","rgba(212,200,175,.65)",
      Math.max(1.4,2.4*sc));
    nycPolyWorld(nycParkPts(cp,cp.halfLen*0.86,cp.halfWid*0.78),
      "rgba(44,94,54,.9)",null);
    var rs=toScreen(NYC.reservoir.x,NYC.reservoir.y);
    ctx.save();ctx.translate(rs[0],rs[1]);ctx.rotate(camPhi+0.5);
    ctx.fillStyle="#1d4a5e";ctx.beginPath();
    ctx.ellipse(0,0,NYC.reservoir.rx*sc,NYC.reservoir.ry*sc,
      0,0,7);ctx.fill();
    ctx.strokeStyle="rgba(212,228,238,.65)";
    ctx.lineWidth=Math.max(1.2,2*sc);ctx.stroke();
    ctx.restore();
    for(var t=0;t<26;t++){
      var th=detailHash(t*13,7);
      var along=(th-0.5)*cp.halfLen*1.7;
      var across=(detailHash(t,31)-0.5)*cp.halfWid*1.6;
      var tx=cp.x+along*0.49+across*0.88;
      var ty=cp.y+along*0.87-across*0.48;
      if(nycVisible(tx,ty,300))nycPlaneTree(tx,ty,sc,t*7+3);
    }
  }
  /* Bryant Park lawn + paths + trees */
  var bp=NYC.bryant;
  if(nycVisible(bp.x,bp.y,520)){
    nycRectWorld(bp.x,bp.y,154,80,-0.5,"rgba(44,94,54,.96)",
      "rgba(212,200,168,.75)",Math.max(1.2,2*sc));
    nycLineWorld([[bp.x-66,bp.y+30],[bp.x+66,bp.y-30]],
      "rgba(214,202,172,.85)",Math.max(1.4,4.4*sc));
    nycLineWorld([[bp.x-30,bp.y-52],[bp.x+30,bp.y+52]],
      "rgba(214,202,172,.7)",Math.max(1.2,3.6*sc));
    for(var t2=0;t2<10;t2++){
      var ta=t2/10*Math.PI*2+1;
      nycPlaneTree(bp.x+Math.cos(ta)*62,bp.y+Math.sin(ta)*34,
        sc,t2*11+5);
    }
  }
  /* Times + Herald plaza pavers (Broadway diagonal bowties) */
  [[NYC.timesSquare,130],[NYC.herald,74]].forEach(function(pr3){
    var p=pr3[0],ext=pr3[1];
    if(!nycVisible(p.x,p.y,560))return;
    /* twin bowtie triangles (R3 P0-2) */
    nycPolyWorld([[p.x-78,p.y+ext],[p.x+64,p.y+ext*0.72],
      [p.x+6,p.y+6]],"rgba(212,202,184,.97)",
      "rgba(255,214,150,.85)",Math.max(1.2,2*sc));
    nycPolyWorld([[p.x+78,p.y-ext],[p.x-64,p.y-ext*0.72],
      [p.x-6,p.y-6]],"rgba(204,194,176,.97)",
      "rgba(255,214,150,.85)",Math.max(1.2,2*sc));
    for(var pv=-3;pv<=3;pv++)
      nycLineWorld([[p.x-58+pv*16,p.y+ext*0.8],
        [p.x-20+pv*16,p.y-ext*0.8]],
        "rgba(120,112,96,.4)",Math.max(1,1.2*sc));
    /* Broadway diagonal band through the bowtie */
    nycLineWorld([[p.x-64,p.y+ext],[p.x+64,p.y-ext]],
      "rgba(90,84,72,.85)",Math.max(2.4,13*sc));
    nycLineWorld([[p.x-64,p.y+ext],[p.x+64,p.y-ext]],
      "rgba(250,204,21,.75)",Math.max(1,1.8*sc),
      [5*sc,7*sc]);
    /* tables/planters dots + red steps at Times */
    for(var tb=0;tb<12;tb++){
      var th3=detailHash(tb*17,p.x);
      var s2=toScreen(p.x+(th3-0.5)*90,
        p.y+(detailHash(tb,p.y)-0.5)*ext*1.5);
      ctx.fillStyle=tb%3?"rgba(240,244,248,.9)":
        "rgba(46,100,56,.95)";
      ctx.beginPath();ctx.arc(s2[0],s2[1],
        Math.max(1.8,3.2*sc),0,7);ctx.fill();
    }
  });
  if(nycVisible(NYC.timesSquare.x,NYC.timesSquare.y,560)){
    var ts=NYC.timesSquare;
    for(var stp=0;stp<5;stp++)
      nycRectWorld(ts.x+8-stp*5,ts.y+96-stp*10,
        74-stp*10,12,-0.5,
        stp%2?"#a82424":"#c62f2f",
        "rgba(255,220,220,.7)",Math.max(1,1.2*sc));
  }
  /* steam stacks: orange/white vent + drifting plume */
  NYC.steamStacks.forEach(function(ss2,si){
    if(!nycVisible(ss2.x,ss2.y,360)||sc<0.9)return;
    var s3=toScreen(ss2.x,ss2.y);
    var drift=Math.sin(performance.now()/1600+si*2)*6*sc;
    for(var pf=0;pf<5;pf++){
      ctx.fillStyle="rgba(240,246,252,"+(0.34-pf*0.055)+")";
      ctx.beginPath();
      ctx.ellipse(s3[0]+drift*pf*0.6,s3[1]-(10+pf*9)*sc,
        (7+pf*4.5)*sc,(4.5+pf*2.6)*sc,-0.4,0,7);ctx.fill();
    }
    ctx.save();ctx.translate(s3[0],s3[1]);ctx.rotate(camPhi);
    for(var band=0;band<3;band++){
      ctx.fillStyle=band%2?"#f4f6f8":"#e86a17";
      ctx.fillRect(-4.4*sc,(-9+band*6)*sc,8.8*sc,6*sc);
    }
    ctx.strokeStyle="rgba(40,30,20,.8)";
    ctx.lineWidth=Math.max(1,sc);
    ctx.strokeRect(-4.4*sc,-9*sc,8.8*sc,18*sc);
    ctx.restore();
  });
  /* rooftop water towers: wooden barrel + conical cap */
  NYC.waterTowers.forEach(function(wt){
    if(!nycVisible(wt.x,wt.y,340)||sc<0.9)return;
    var s4=toScreen(wt.x,wt.y);
    ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();
    ctx.ellipse(s4[0]+7*sc,s4[1]+5*sc,13*sc,4.6*sc,0.6,0,7);
    ctx.fill();
    ctx.fillStyle="#8a6544";ctx.beginPath();
    ctx.arc(s4[0],s4[1],10.5*sc,0,7);ctx.fill();
    ctx.strokeStyle="rgba(70,50,36,.9)";
    ctx.lineWidth=Math.max(1.2,1.8*sc);ctx.stroke();
    ctx.fillStyle="#6e4f34";ctx.beginPath();
    ctx.arc(s4[0]-2*sc,s4[1]-2.4*sc,6.4*sc,0,7);ctx.fill();
    ctx.fillStyle="#4a3626";ctx.beginPath();
    ctx.arc(s4[0],s4[1],2.2*sc,0,7);ctx.fill();
    ctx.strokeStyle="rgba(70,50,36,.75)";
    ctx.lineWidth=Math.max(1,1.3*sc);
    for(var leg=0;leg<4;leg++){
      var la=leg/4*Math.PI*2+0.4;
      ctx.beginPath();
      ctx.moveTo(s4[0]+Math.cos(la)*8*sc,
        s4[1]+Math.sin(la)*8*sc);
      ctx.lineTo(s4[0]+Math.cos(la)*13*sc,
        s4[1]+Math.sin(la)*13*sc);ctx.stroke();
    }
  });
  ctx.restore();
}

/* ---- landmark scene (opaque, no labels/rings) ---- */
function nycLandmarkScale(sc){
  /* Round-2 P0-1: cap landmark footprint in SCREEN px. The old
     0.5 floor made Empire/Chrysler/Rockefeller 50-115px blank
     slabs at hold/district zoom, occluding the graph. Now the
     tower width tracks view scale: ~21px at hold (sc~0.15),
     ~60px at district (sc~0.55), capped 0.92 at street scale
     so towers never become icons/targets either. */
  /* R3: floor 0.42 (round-2 cap made towers vanish);
     Empire ~39px at hold, ~62px district, cap 1.0 street */
  return Math.min(1.0,Math.max(0.42,sc*1.5));
}
function nycTower(x,y,w,dep,h,ang,tiers){
  var sc=viewScale(),s=toScreen(x,y);
  var u=nycLandmarkScale(sc);
  if(s[0]<-520||s[0]>W+520||s[1]<-620||s[1]>H+620)return null;
  /* district loop: lean halved so setback tiers read as a
     top-view plan on their footprint, not a diagonal slab stack */
  var offX=h*0.07*u,offY=-h*0.12*u;
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi-(ang||0));
  ctx.fillStyle="rgba(0,0,0,.34)";
  ctx.beginPath();
  ctx.ellipse(offX*0.55,offY*0.35,(w*0.66)*u,(dep*0.46)*u,
    0.5,0,7);ctx.fill();
  /* south + east wall planes from base rect to top rect */
  var topF=tiers[tiers.length-1][0];
  var tw0=w*u,td0=dep*u,twT=w*topF*u,tdT=dep*topF*u;
  ctx.fillStyle=tiers[0][2]||tiers[0][1];
  ctx.beginPath();
  ctx.moveTo(-tw0/2,td0/2);ctx.lineTo(tw0/2,td0/2);
  ctx.lineTo(offX+twT/2,offY+tdT/2);
  ctx.lineTo(offX-twT/2,offY+tdT/2);
  ctx.closePath();ctx.fill();
  ctx.fillStyle=tiers[0][3]||tiers[0][1];
  ctx.beginPath();
  ctx.moveTo(tw0/2,-td0/2);ctx.lineTo(tw0/2,td0/2);
  ctx.lineTo(offX+twT/2,offY+tdT/2);
  ctx.lineTo(offX+twT/2,offY-tdT/2);
  ctx.closePath();ctx.fill();
  /* lit windows on the south wall */
  ctx.fillStyle="rgba(255,226,165,.4)";
  var cols=Math.max(3,Math.round(w/13));
  var rows=Math.max(2,Math.round(h/52));
  for(var wi=0;wi<cols;wi++)for(var wj=0;wj<rows;wj++){
    if(detailHash(x+wi*13,y+wj*7)<0.45)continue;
    var fx=-tw0/2+(wi+0.5)*tw0/cols;
    var fy=td0/2+((offY+tdT/2)-td0/2)*((wj+0.5)/rows);
    ctx.fillRect(fx+offX*((wj+0.5)/rows)-1.4*u,fy-1.8*u,
      2.8*u,3.6*u);
  }
  /* setback roof tiers in plan: chamfered Art Deco corners,
     limestone pier stripes, terrace paving on each setback */
  function tierPath(cx,cy,tw,td){
    var ch=Math.min(tw,td)*0.16;
    ctx.beginPath();
    ctx.moveTo(cx-tw/2+ch,cy-td/2);ctx.lineTo(cx+tw/2-ch,cy-td/2);
    ctx.lineTo(cx+tw/2,cy-td/2+ch);ctx.lineTo(cx+tw/2,cy+td/2-ch);
    ctx.lineTo(cx+tw/2-ch,cy+td/2);ctx.lineTo(cx-tw/2+ch,cy+td/2);
    ctx.lineTo(cx-tw/2,cy+td/2-ch);ctx.lineTo(cx-tw/2,cy-td/2+ch);
    ctx.closePath();
  }
  tiers.forEach(function(tr,ti){
    var f=tr[0],tf=tiers.length>1?ti/(tiers.length-1):1;
    var tw=w*f*u,td=dep*f*u;
    var cx=offX*tf,cy=offY*tf;
    ctx.fillStyle=tr[1];
    tierPath(cx,cy,tw,td);ctx.fill();
    ctx.strokeStyle="rgba(245,238,220,.85)";
    ctx.lineWidth=Math.max(1,1.5*u);
    tierPath(cx,cy,tw,td);ctx.stroke();
    /* pier stripes + lit window band on the south edge */
    ctx.save();tierPath(cx,cy,tw,td);ctx.clip();
    ctx.strokeStyle="rgba(52,46,38,.4)";
    ctx.lineWidth=Math.max(1,1.2*u);ctx.beginPath();
    for(var pier2=-4;pier2<=4;pier2++){
      ctx.moveTo(cx+pier2*tw/9,cy-td/2);
      ctx.lineTo(cx+pier2*tw/9,cy+td/2);
    }
    ctx.stroke();
    ctx.fillStyle="rgba(255,214,150,.32)";
    ctx.fillRect(cx-tw/2,cy+td/2-Math.max(2,3.4*u),tw,
      Math.max(2,3.4*u));
    ctx.fillStyle="rgba(255,255,255,.14)";
    ctx.fillRect(cx-tw/2,cy-td/2,tw,Math.max(1.6,2.6*u));
    ctx.restore();
    /* parapet inset + pier rhythm on edges only; no
       crosshair/target motif (R3 P0-2) */
    ctx.strokeStyle="rgba(40,36,30,.5)";
    ctx.lineWidth=Math.max(1,1.1*u);
    ctx.strokeRect(cx-tw*0.4,cy-td*0.4,tw*0.8,td*0.8);
    ctx.beginPath();
    for(var pier=-2;pier<=2;pier++){
      ctx.moveTo(cx+pier*tw/6,cy-td/2);
      ctx.lineTo(cx+pier*tw/6,cy-td*0.4);
      ctx.moveTo(cx+pier*tw/6,cy+td*0.4);
      ctx.lineTo(cx+pier*tw/6,cy+td/2);
    }
    ctx.stroke();
    /* roof plant + water-tower dot: never a blank lot */
    ctx.fillStyle="rgba(52,48,42,.8)";
    ctx.fillRect(cx-tw*0.2,cy-td*0.14,tw*0.24,td*0.2);
    ctx.fillStyle="rgba(122,90,62,.95)";
    ctx.beginPath();
    ctx.arc(cx+tw*0.26,cy+td*0.2,Math.max(1.4,3.2*u),0,7);
    ctx.fill();
  });
  ctx.restore();
  return {s:s,u:u,offX:offX,offY:offY};
}
function drawNewYorkScene(sc){
  if(!isNewYorkTheme())return;
  var em=NYC.empire;
  if(nycVisible(em.x,em.y,1500)){
    /* round-02 P1: +15% footprint, darker limestone tiers so
       chamfers/pier stripes survive the (halved) crown glow */
    var e=nycTower(em.x,em.y,120,87,em.h,-0.5,[
      [1,"#5d5347","#463f36","#524a40"],
      [0.78,"#6a6052","#524a40","#5d5548"],
      [0.56,"#6a6052","#524a40","#5d5548"],
      [0.36,"#7a6e5c","#5d5347","#6a6052"]]);
    if(e){ /* mooring mast + lit crown */
      var mx=e.s[0]+e.offX,my=e.s[1]+e.offY;
      ctx.strokeStyle="rgba(245,238,220,.95)";
      ctx.lineWidth=Math.max(1.6,2.6*e.u);ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(mx,my);
      ctx.lineTo(mx+4*e.u,my-30*e.u);ctx.stroke();
      ctx.fillStyle="#fff6da";ctx.beginPath();
      ctx.arc(mx+4*e.u,my-32*e.u,Math.max(2.2,4*e.u),0,7);
      ctx.fill();
      /* crown glow halved (round-02 P1: was washing the tiers
         into a lit wedding cake); terrace edge + mast carry it */
      var glow=ctx.createRadialGradient(mx,my-18*e.u,2,
        mx,my-18*e.u,32*e.u);
      glow.addColorStop(0,"rgba(255,214,150,.25)");
      glow.addColorStop(1,"rgba(255,214,150,0)");
      ctx.fillStyle=glow;ctx.beginPath();
      ctx.arc(mx,my-18*e.u,32*e.u,0,7);ctx.fill();
      /* mooring-mast cap trapezoid + lit crown band */
      ctx.fillStyle="#8d7f68";ctx.beginPath();
      ctx.moveTo(mx-13*e.u,my+6*e.u);
      ctx.lineTo(mx+13*e.u,my+6*e.u);
      ctx.lineTo(mx+6*e.u,my-16*e.u);
      ctx.lineTo(mx-6*e.u,my-16*e.u);
      ctx.closePath();ctx.fill();
      ctx.strokeStyle="rgba(255,214,150,.95)";
      ctx.lineWidth=Math.max(1.6,2.6*e.u);
      ctx.beginPath();
      ctx.moveTo(mx-20*e.u,my+10*e.u);
      ctx.lineTo(mx+20*e.u,my+10*e.u);ctx.stroke();
      drawLandmarkLabel(em.x,em.y,"EMPIRE STATE",sc,52);
    }
  }
  var ch=NYC.chrysler;
  if(nycVisible(ch.x,ch.y,1500)){
    var c2=nycTower(ch.x,ch.y,88,66,ch.h,-0.5,[
      [1,"#5f6c76","#46525c","#52606a"],
      [0.72,"#74848f","#57666f","#667680"]]);
    if(c2){ /* terraced crown arcs + spire */
      var cx=c2.s[0]+c2.offX,cy=c2.s[1]+c2.offY;
      [44,35,26,17].forEach(function(r,ai){
        /* filled terraced crown tiers (R3: stroke-only arcs
           read as ticks) */
        ctx.fillStyle=ai%2?"#7e909c":"#93a5b2";
        ctx.beginPath();
        ctx.ellipse(cx,cy-ai*8*c2.u,r*c2.u,r*0.68*c2.u,
          0,0,7);ctx.fill();
        ctx.strokeStyle="rgba(238,246,252,.95)";
        ctx.lineWidth=Math.max(1.4,2.6*c2.u);
        ctx.beginPath();
        ctx.ellipse(cx,cy-ai*8*c2.u,r*c2.u,r*0.68*c2.u,
          0,Math.PI*0.05,Math.PI*0.95);ctx.stroke();
        ctx.strokeStyle="rgba(90,110,130,.85)";
        ctx.lineWidth=Math.max(1,1.5*c2.u);
        for(var sp2=0;sp2<7;sp2++){
          var sa=Math.PI*(0.12+sp2*0.13);
          ctx.beginPath();
          ctx.moveTo(cx+Math.cos(sa)*(r-6)*c2.u,
            cy-ai*8*c2.u+Math.sin(sa)*(r-6)*0.68*c2.u);
          ctx.lineTo(cx+Math.cos(sa)*r*c2.u,
            cy-ai*8*c2.u+Math.sin(sa)*r*0.68*c2.u);
          ctx.stroke();
        }
      });
      ctx.strokeStyle="rgba(240,248,252,.98)";
      ctx.lineWidth=Math.max(1.4,2.2*c2.u);ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(cx,cy-24*c2.u);
      ctx.lineTo(cx+5*c2.u,cy-76*c2.u);ctx.stroke();
      ctx.fillStyle="#fff6da";ctx.beginPath();
      ctx.arc(cx+5*c2.u,cy-78*c2.u,Math.max(2,3.4*c2.u),0,7);
      ctx.fill();
    }
  }
  var rk=NYC.rockefeller;
  if(nycVisible(rk.x,rk.y,1300)){
    nycTower(rk.x,rk.y,76,38,rk.h,-0.5,[
      [1,"#6e6a62","#524f48","#605c54"],
      [0.74,"#7e7a72","#605c54","#6e6a62"]]);
    /* plaza + rink slab at its foot */
    nycRectWorld(rk.x-86,rk.y-30,58,42,-0.5,"#d8e4ea",
      "rgba(255,255,255,.85)",Math.max(1.2,1.8*sc));
    nycRectWorld(rk.x-86,rk.y-30,44,30,-0.5,"#eef4f8",null);
  }
  var gc=NYC.grandCentral;
  if(nycVisible(gc.x,gc.y,1100)){
    nycTower(gc.x,gc.y,96,50,gc.h,-0.5,[
      [1,"#667680","#4c5a62","#57666f"]]);
    /* headhouse frontage + clock disc + viaduct */
    nycRectWorld(gc.x-64,gc.y,46,86,-0.5,"#a89a82",
      "rgba(245,232,200,.85)",Math.max(1.2,1.8*sc));
    var gs=toScreen(gc.x-64,gc.y);
    ctx.fillStyle="#f4ecd8";ctx.beginPath();
    ctx.arc(gs[0],gs[1],Math.max(3,7*sc),0,7);ctx.fill();
    ctx.strokeStyle="rgba(80,66,44,.9)";
    ctx.lineWidth=Math.max(1.2,1.8*sc);ctx.stroke();
    ctx.beginPath();ctx.moveTo(gs[0],gs[1]);
    ctx.lineTo(gs[0]+4*sc,gs[1]-4*sc);ctx.stroke();
    nycLineWorld([[gc.x+40,gc.y+30],[gc.x+150,gc.y+120],
      [gc.x+210,gc.y+210]],"rgba(220,232,244,.75)",
      Math.max(2,9*sc));
    nycLineWorld([[gc.x+40,gc.y+30],[gc.x+150,gc.y+120],
      [gc.x+210,gc.y+210]],"#3c4046",Math.max(1.4,5.4*sc));
  }
  /* NYPL terrace east of Bryant Park */
  var bp=NYC.bryant;
  if(nycVisible(bp.x,bp.y,900)){
    nycTower(bp.x+86,bp.y-40,54,42,42,-0.5,[
      [1,"#8d8172","#6e6455","#7d7264"]]);
    /* library steps + columned facade edge facing the lawn */
    for(var lst=0;lst<3;lst++)
      nycRectWorld(bp.x+52-lst*7,bp.y-18+lst*4,12,64,-0.5,
        lst%2?"#7d7264":"#9c8f7a",null);
    nycLineWorld([[bp.x+44,bp.y+18],[bp.x+72,bp.y-52]],
      "rgba(245,238,220,.9)",Math.max(1.4,2.4*sc));
    var ls=toScreen(bp.x+52,bp.y-18);
    ctx.fillStyle="#9a9284"; /* lion plinths, generic */
    [[-14,0],[14,0]].forEach(function(o){
      ctx.beginPath();
      ctx.ellipse(ls[0]+o[0]*sc,ls[1]+o[1]*sc,
        Math.max(2.4,5*sc),Math.max(1.6,3*sc),0.4,0,7);
      ctx.fill();
    });
  }
  /* Times Square lit panel canyon (generic colours, no ads) */
  var ts=NYC.timesSquare;
  if(nycVisible(ts.x,ts.y,950)&&sc>1.05){ /* panels street-scale only (R3) */
    /* Round-2 P0-2: panels ride the bowtie building EDGES at
       capped screen size, muted; the plaza pavers + Broadway
       diagonal + red steps carry the read, not flat roof
       rectangles scattered over the square. */
    var panelCols=["#8e1245","#006064","#8f7214","#1e5636",
      "#8a3d12","#423365","#0d3f78","#7c1d1d"];
    var flick=0.86+0.14*Math.sin(performance.now()/420);
    var ps2=Math.min(sc*0.55,0.5);
    for(var pn=0;pn<10;pn++){
      var pf=pn/9,side=pn%2?1:-1;
      var px=ts.x-58+pf*116+side*54,py=ts.y+118-pf*236;
      var ps=toScreen(px,py);
      ctx.save();ctx.translate(ps[0],ps[1]);
      ctx.rotate(camPhi+0.5);
      ctx.fillStyle="rgba(16,20,28,.95)";
      ctx.fillRect(-19*ps2,-13*ps2,38*ps2,26*ps2);
      ctx.globalAlpha=flick;
      ctx.fillStyle=panelCols[pn%panelCols.length];
      ctx.fillRect(-16*ps2,-10*ps2,32*ps2,20*ps2);
      ctx.globalAlpha=1;
      ctx.fillStyle="rgba(255,255,255,.55)";
      ctx.fillRect(-16*ps2,-10*ps2,32*ps2,5*ps2);
      ctx.fillStyle="rgba(16,20,28,.5)";
      for(var bar=0;bar<3;bar++)
        ctx.fillRect(-13*ps2,(-3+bar*5)*ps2,
          (14+((pn+bar)%3)*5)*ps2,2.6*ps2);
      ctx.restore();
      var glow2=ctx.createRadialGradient(ps[0],ps[1],2,
        ps[0],ps[1],52*ps2);
      glow2.addColorStop(0,"rgba(255,230,180,.28)");
      glow2.addColorStop(1,"rgba(255,230,180,0)");
      ctx.fillStyle=glow2;ctx.beginPath();
      ctx.arc(ps[0],ps[1],52*ps2,0,7);ctx.fill();
    }
    /* ball-drop tower form, generic */
    nycTower(ts.x+66,ts.y-118,34,28,120,-0.5,[
      [1,"#5c6066","#43484e","#4c5056"]]);
    var bs2=toScreen(ts.x+66,ts.y-118);
    ctx.strokeStyle="rgba(240,246,252,.95)";
    ctx.lineWidth=Math.max(1.4,2.2*sc);ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(bs2[0],bs2[1]-30*sc);
    ctx.lineTo(bs2[0]+5*sc,bs2[1]-66*sc);ctx.stroke();
    ctx.fillStyle="#ffe9a8";ctx.beginPath();
    ctx.arc(bs2[0]+5*sc,bs2[1]-70*sc,Math.max(2.4,4.4*sc),
      0,7);ctx.fill();
  }
  /* Broadway theatre marquees on culture POIs (no show titles) */
  if(typeof POIS!=="undefined"&&sc>0.85){
    var shown=0;
    for(var pi=0;pi<POIS.length&&shown<8;pi++){
      var poi=POIS[pi];
      if(poi.kind!=="culture")continue;
      if(detailHash(poi.x,poi.y)<0.45)continue;
      if(!nycVisible(poi.x,poi.y,320))continue;
      shown++;
      var ms=toScreen(poi.x,poi.y);
      ctx.save();ctx.translate(ms[0],ms[1]);
      ctx.rotate(camPhi+0.5);
      ctx.fillStyle="rgba(120,24,36,.96)";
      ctx.fillRect(-17*sc,-7*sc,34*sc,14*sc);
      ctx.strokeStyle="rgba(255,214,150,.95)";
      ctx.lineWidth=Math.max(1.2,1.8*sc);
      ctx.strokeRect(-17*sc,-7*sc,34*sc,14*sc);
      ctx.fillStyle="#ffe9a8";
      for(var bulb=0;bulb<7;bulb++){
        ctx.beginPath();
        ctx.arc((-14+bulb*4.7)*sc,-7*sc,
          Math.max(1,1.5*sc),0,7);ctx.fill();
        ctx.beginPath();
        ctx.arc((-14+bulb*4.7)*sc,7*sc,
          Math.max(1,1.5*sc),0,7);ctx.fill();
      }
      ctx.fillStyle="rgba(255,246,220,.95)";
      ctx.fillRect(-11*sc,-2.4*sc,22*sc,4.8*sc);
      /* vertical blade */
      ctx.fillStyle="rgba(120,24,36,.96)";
      ctx.fillRect(15*sc,-20*sc,5.4*sc,26*sc);
      ctx.strokeStyle="rgba(255,214,150,.9)";
      ctx.strokeRect(15*sc,-20*sc,5.4*sc,26*sc);
      ctx.restore();
    }
  }
  var fl=NYC.flatiron;
  if(nycVisible(fl.x,fl.y,1500)){
    var fs=toScreen(fl.x,fl.y);
    var fu=nycLandmarkScale(sc);
    ctx.save();ctx.translate(fs[0],fs[1]);ctx.rotate(camPhi);
    ctx.fillStyle="rgba(0,0,0,.34)";ctx.beginPath();
    ctx.ellipse(16*fu,10*fu,62*fu,30*fu,0.5,0,7);ctx.fill();
    ctx.fillStyle="#6e6455";ctx.beginPath();
    ctx.moveTo(-16*fu,-86*fu);ctx.lineTo(58*fu,62*fu);
    ctx.lineTo(-4*fu,58*fu);ctx.closePath();ctx.fill();
    ctx.fillStyle="#7d7261";ctx.beginPath();
    ctx.moveTo(-16*fu,-86*fu);ctx.lineTo(-4*fu,58*fu);
    ctx.lineTo(-58*fu,62*fu);ctx.closePath();ctx.fill();
    ctx.fillStyle="rgba(255,226,165,.55)";
    for(var fw=0;fw<16;fw++){
      var ff=detailHash(fw*13,fl.x);
      ctx.fillRect((-34+ff*58)*fu,(-40+detailHash(fw,9)*76)*fu,
        3*fu,4*fu);
    }
    ctx.strokeStyle="rgba(245,232,200,.9)";
    ctx.lineWidth=Math.max(1.2,1.8*fu);
    ctx.beginPath();ctx.moveTo(-16*fu,-86*fu);
    ctx.lineTo(58*fu,62*fu);ctx.lineTo(-58*fu,62*fu);
    ctx.closePath();ctx.stroke();
    ctx.restore();
  }
  var ow=NYC.oneWtc;
  if(nycVisible(ow.x,ow.y,1700)){
    var o=nycTower(ow.x,ow.y,78,78,ow.h,0.2,[
      [1,"#7e97a8","#5f7c8e","#6c8798"],
      [0.68,"#93aebe","#748fa0","#829dae"],
      [0.4,"#b4c8d4","#8fa8b6","#a0b6c2"]]);
    if(o){
      var ox2=o.s[0]+o.offX,oy2=o.s[1]+o.offY;
      ctx.strokeStyle="rgba(240,248,252,.95)";
      ctx.lineWidth=Math.max(1.4,2.2*o.u);ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(ox2,oy2);
      ctx.lineTo(ox2+6*o.u,oy2-58*o.u);ctx.stroke();
      ctx.fillStyle="#fff6da";ctx.beginPath();
      ctx.arc(ox2+6*o.u,oy2-60*o.u,Math.max(2,3.6*o.u),0,7);
      ctx.fill();
    }
  }
  var st=NYC.statue;
  if(nycVisible(st.x,st.y,1700)){
    var ss=toScreen(st.x,st.y);
    var su=nycLandmarkScale(sc);
    ctx.fillStyle="#4a5a4c";ctx.beginPath();
    ctx.ellipse(ss[0],ss[1],62*su,44*su,0.4,0,7);ctx.fill();
    ctx.strokeStyle="rgba(212,200,175,.7)";
    ctx.lineWidth=Math.max(1.2,1.8*su);ctx.stroke();
    ctx.fillStyle="#8a9284";
    ctx.fillRect(ss[0]-9*su,ss[1]-6*su,18*su,18*su);
    ctx.fillStyle="#9fd8c0";ctx.beginPath();
    ctx.ellipse(ss[0],ss[1]-16*su,7*su,15*su,0,0,7);ctx.fill();
    ctx.strokeStyle="rgba(159,216,192,.95)";
    ctx.lineWidth=Math.max(1.6,2.6*su);ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(ss[0]+4*su,ss[1]-24*su);
    ctx.lineTo(ss[0]+15*su,ss[1]-40*su);ctx.stroke();
    ctx.fillStyle="#ffd76a";ctx.beginPath();
    ctx.arc(ss[0]+16*su,ss[1]-43*su,Math.max(2,3.6*su),0,7);
    ctx.fill();
  }
}

/* ---- transit + ambient traffic (render-only, right-hand) ---- */
function nycRoutePoints(name){
  var pts=[];
  if(typeof EDGES==="undefined")return pts;
  EDGES.forEach(function(e){
    if(e.name!==name)return;
    var a=NODES[e.a],b=NODES[e.b];
    if(e.oneway<0){var t=a;a=b;b=t;}
    pts.push({x:a.x,y:a.y});pts.push({x:b.x,y:b.y});
  });
  return pts;
}
function nycTransitState(){
  var t=(typeof performance!=="undefined"?
    performance.now():0)/1000;
  var routes=[
    {kind:"cityBus",pts:nycRoutePoints("5th Avenue"),
      speed:8.5,phase:0.2},
    {kind:"articBus",pts:nycRoutePoints("West 34th Street")
      .concat(nycRoutePoints("West 42nd Street")),
      speed:7.5,phase:0.55},
    {kind:"yellowTaxi",pts:nycRoutePoints("Broadway"),
      speed:10,phase:0.35},
    {kind:"blackLivery",pts:nycRoutePoints("6th Avenue"),
      speed:11,phase:0.7},
    {kind:"deliveryVan",pts:nycRoutePoints("8th Avenue"),
      speed:9,phase:0.1}];
  return routes.map(function(r){
    if(r.pts.length<2)return {kind:r.kind,x:0,y:0,ang:0};
    var segs=[],total=0;
    for(var i=0;i<r.pts.length-1;i++){
      var d=Math.hypot(r.pts[i+1].x-r.pts[i].x,
        r.pts[i+1].y-r.pts[i].y);
      segs.push(d);total+=d;
    }
    var dist=((t*r.speed/total+r.phase)%1)*total;
    var j=0;
    while(j<segs.length-1&&dist>segs[j]){dist-=segs[j];j++;}
    var a=r.pts[j],b=r.pts[j+1],f=segs[j]?dist/segs[j]:0;
    var ang=Math.atan2(b.y-a.y,b.x-a.x);
    /* right-hand traffic: offset to the right of travel */
    var off=7.5;
    return {kind:r.kind,
      x:a.x+(b.x-a.x)*f+Math.sin(ang)*off,
      y:a.y+(b.y-a.y)*f-Math.cos(ang)*off,ang:ang};
  });
}
function drawNewYorkTransit(sc){
  if(!isNewYorkTheme()||sc<0.85)return;
  nycTransitState().forEach(function(v){
    var s=toScreen(v.x,v.y);
    if(s[0]<-180||s[0]>W+180||s[1]<-180||s[1]>H+180)return;
    var alpha=1;
    if(G&&G.player){
      var pd=Math.hypot(v.x-G.player.x,v.y-G.player.y);
      if(pd<64)alpha=Math.max(0.12,(pd-26)/38);
    }
    ctx.save();ctx.globalAlpha=alpha;
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi-v.ang);
    ctx.scale(sc,sc);
    ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();
    ctx.ellipse(4,4,26,10,0,0,7);ctx.fill();
    if(v.kind==="cityBus"||v.kind==="articBus"){
      /* blue/white generic city bus, no agency logo */
      var len=v.kind==="articBus"?58:42;
      ctx.fillStyle="#f2f5f8";
      ctx.beginPath();ctx.roundRect(-len/2,-8.6,len,17.2,4);
      ctx.fill();
      ctx.strokeStyle="rgba(20,40,70,.85)";ctx.lineWidth=1.4;
      ctx.stroke();
      ctx.fillStyle="#14509e";
      ctx.fillRect(-len/2+2,-8.6,len-4,4.4);
      ctx.fillRect(-len/2+2,4.2,len-4,4.4);
      ctx.fillStyle="#16222e";
      ctx.fillRect(len/2-7,-6.4,5.4,12.8);
      for(var wi=0;wi<Math.floor(len/8);wi++)
        ctx.fillRect(-len/2+4+wi*8,-6.2,6,3.4);
      ctx.fillStyle="#c9d2da";
      ctx.fillRect(-len/2+6,-3.4,len*0.42,6.8);
      ctx.fillRect(2,-3.4,len*0.3,6.8);
      if(v.kind==="articBus"){
        ctx.fillStyle="#2c3138";
        ctx.fillRect(-2.6,-8.6,5.2,17.2);
        ctx.strokeStyle="rgba(200,212,224,.7)";
        ctx.lineWidth=1;
        for(var bel=0;bel<3;bel++){
          ctx.beginPath();
          ctx.moveTo(-1.6+bel*1.6,-8.6);
          ctx.lineTo(-1.6+bel*1.6,8.6);ctx.stroke();
        }
      }
      ctx.fillStyle="#ffb300";
      ctx.fillRect(len/2-1.6,-5,1.6,3);
      ctx.fillRect(len/2-1.6,2,1.6,3);
      ctx.fillStyle="#14181e";
      [[-len/2+8,-8.6],[-len/2+8,8.6],[len/2-9,-8.6],
       [len/2-9,8.6]].forEach(function(wp){
        ctx.beginPath();ctx.arc(wp[0],wp[1],3.4,0,7);ctx.fill();
      });
    }else if(v.kind==="yellowTaxi"){
      /* ambient yellow taxi: checker, blank roof sign (player
         SUV keeps TAXI + medallion identity) */
      ctx.fillStyle="#f7c117";
      ctx.beginPath();ctx.roundRect(-17,-8,34,16,5);ctx.fill();
      ctx.strokeStyle="rgba(90,64,0,.85)";ctx.lineWidth=1.3;
      ctx.stroke();
      ctx.fillStyle="#16222e";
      ctx.beginPath();ctx.roundRect(-8,-6.4,15,12.8,3);ctx.fill();
      ctx.fillStyle="#f7c117";
      ctx.beginPath();ctx.roundRect(-5,-4.8,9,9.6,2);ctx.fill();
      [-8,6.4].forEach(function(cy){
        for(var ci=0;ci<8;ci++){
          ctx.fillStyle=ci%2?"#14181e":"#f8f8f8";
          ctx.fillRect(-15+ci*3.8,cy,3.8,1.7);
        }
      });
      ctx.fillStyle="#f8f8f8";
      ctx.beginPath();ctx.roundRect(-3.4,-2.6,6.8,5.2,1.2);
      ctx.fill();
      ctx.strokeStyle="rgba(90,64,0,.7)";ctx.lineWidth=0.9;
      ctx.stroke();
    }else if(v.kind==="blackLivery"){
      ctx.fillStyle="#171a1f";
      ctx.beginPath();ctx.roundRect(-18,-8.4,36,16.8,5);
      ctx.fill();
      ctx.strokeStyle="rgba(190,200,212,.65)";ctx.lineWidth=1.2;
      ctx.stroke();
      ctx.fillStyle="#0d141c";
      ctx.beginPath();ctx.roundRect(-9,-6.6,17,13.2,3);ctx.fill();
      ctx.fillStyle="rgba(150,190,220,.35)";
      ctx.fillRect(5,-5.6,3.4,11.2);
      ctx.fillStyle="#e8eef4";
      ctx.fillRect(16.4,-5.4,1.6,3);ctx.fillRect(16.4,2.4,1.6,3);
    }else{ /* delivery van, generic white box */
      ctx.fillStyle="#eef1f4";
      ctx.beginPath();ctx.roundRect(-19,-8.6,38,17.2,3);
      ctx.fill();
      ctx.strokeStyle="rgba(70,80,92,.8)";ctx.lineWidth=1.3;
      ctx.stroke();
      ctx.fillStyle="#c9d2da";
      ctx.fillRect(-18,-7,24,14);
      ctx.strokeStyle="rgba(70,80,92,.5)";ctx.lineWidth=1;
      for(var rib=0;rib<4;rib++){
        ctx.beginPath();
        ctx.moveTo(-14+rib*6,-7);ctx.lineTo(-14+rib*6,7);
        ctx.stroke();
      }
      ctx.fillStyle="#16222e";
      ctx.fillRect(10,-6.6,7,13.2);
      ctx.fillStyle="#8a99a6";
      ctx.fillRect(6,-7.4,4,14.8);
    }
    ctx.restore();
  });
}

/* ---- US markings: one-way lane paint, red bus lanes, green
   bike lane, ladder crosswalks, don't-block-the-box, Park Ave
   median, Broadway plaza pavers, sidewalk sheds ---- */
function drawNewYorkMarkings(sc){
  if(!isNewYorkTheme()||sc<0.35)return; /* to9-intro: continuous shoreDetail entry */
  var ms=Math.min(sc,1.45);
  var lod=topviewLod(sc);
  ctx.save();
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    var mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    var s=toScreen(mx,my);
    if(s[0]<-420||s[0]>W+420||s[1]<-420||s[1]>H+420)return;
    var dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(len<8)return;
    var ux=dx/len,uy=dy/len,nx=-uy,ny=ux;
    var major=e.roadClass==="major";
    var hw=major?13:8.5;
    function pt(f,off){
      return [a.x+dx*f+nx*off,a.y+dy*f+ny*off];
    }
    var isBus=NYC.busStreets.indexOf(e.name)>=0;
    var isBike=NYC.bikeStreets.indexOf(e.name)>=0;
    var twoWay=NYC.twoWay.indexOf(e.name)>=0||e.oneway===0;
    /* red bus lane on the right of travel (both sides two-way) */
    if(isBus&&sc>0.7){
      var sides=twoWay?[-1,1]:[e.oneway<0?1:-1];
      sides.forEach(function(sd){
        var off=sd*(hw-3.4);
        nycLineWorld([pt(0.04,off),pt(0.96,off)],
          "rgba(168,44,44,.52)",Math.max(2,4.2*ms));
        nycLineWorld([pt(0.04,off-sd*3.2),pt(0.96,off-sd*3.2)],
          "rgba(248,248,248,.85)",Math.max(1,1.4*sc));
      });
      if(sc>1.5&&len>90){
        var bp2=pt(0.5,(twoWay?-1:(e.oneway<0?1:-1))*(hw-3.4));
        var bs=toScreen(bp2[0],bp2[1]);
        ctx.save();ctx.translate(bs[0],bs[1]);
        ctx.rotate(camPhi-Math.atan2(dy,dx));
        ctx.fillStyle="rgba(255,255,255,.92)";
        ctx.font="700 "+Math.max(7,7.5*ms)+"px system-ui";
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText("BUS ONLY",0,0);
        ctx.restore();
      }
    }
    /* protected green bike lane, one side */
    if(isBike&&sc>0.8&&!isBus){
      var boff=(e.oneway<0?1:-1)*(hw-1.8);
      nycLineWorld([pt(0.03,boff),pt(0.97,boff)],
        "rgba(34,120,62,.8)",Math.max(1.6,3.4*ms));
      nycLineWorld([pt(0.03,boff+(e.oneway<0?-2.4:2.4)),
        pt(0.97,boff+(e.oneway<0?-2.4:2.4))],
        "rgba(248,248,248,.8)",Math.max(1,1.2*sc));
    }
    /* lane paint: double yellow two-way, white dashes one-way */
    if(major){
      if(twoWay){
        [-1.1,1.1].forEach(function(off2){
          nycLineWorld([pt(0.03,off2),pt(0.97,off2)],
            "rgba(250,204,21,.9)",Math.max(1.2,1.7*sc));
        });
      }else{
        [-hw/2,0,hw/2].forEach(function(off3,li){
          if(isBus&&li===2)return;
          nycLineWorld([pt(0.03,off3),pt(0.97,off3)],
            "rgba(248,248,248,.55)",Math.max(1,1.3*sc),
            [4*sc,5*sc]);
        });
      }
    }
    /* Park Avenue planted median */
    if(e.name==="Park Avenue"&&sc>0.7){
      nycLineWorld([pt(0.02,0),pt(0.98,0)],
        "rgba(44,96,54,.95)",Math.max(3,6.4*ms));
      nycLineWorld([pt(0.02,0),pt(0.98,0)],
        "rgba(212,200,168,.8)",Math.max(1,1.4*sc),
        [2*sc,16*sc]);
      for(var mt=0.12;mt<0.95;mt+=0.16){
        var mp=pt(mt,0);
        if(sc>1)nycPlaneTree(mp[0],mp[1],sc*0.8,mt*97);
      }
    }
    /* Broadway plaza pavers near the bowties */
    if(e.name==="Broadway"&&sc>0.8){
      nycLineWorld([pt(0.05,0),pt(0.95,0)],
        "rgba(198,190,174,.55)",Math.max(3,10*sc));
      nycLineWorld([pt(0.05,0),pt(0.95,0)],
        "rgba(120,112,96,.5)",Math.max(1,1.4*sc),
        [6*sc,6*sc]);
    }
    /* sidewalk shed (scaffold) on rationed theatre/midtown
       edges: green-white striped strip at the kerb */
    if(sc>1&&major&&detailHash(e.a*31,e.b*17)>0.78){
      var sd2=detailHash(e.b,e.a)>0.5?1:-1;
      var soff=sd2*(hw+3.4);
      nycLineWorld([pt(0.12,soff),pt(0.88,soff)],
        "rgba(34,102,64,.9)",Math.max(2.4,5*sc));
      nycLineWorld([pt(0.12,soff),pt(0.88,soff)],
        "rgba(240,246,240,.85)",Math.max(1,1.6*sc),
        [5*sc,5*sc]);
    }
    /* one-way arrows repeated along avenues */
    if(sc>0.95&&major&&!twoWay&&len>60){
      var dir=e.oneway<0?-1:1;
      [0.3,0.7].forEach(function(f){
        var ap=pt(f,0),as=toScreen(ap[0],ap[1]);
        ctx.save();ctx.translate(as[0],as[1]);
        ctx.rotate(camPhi-Math.atan2(dy*dir,dx*dir));
        ctx.fillStyle="rgba(248,248,248,.85)";
        ctx.beginPath();
        ctx.moveTo(8*ms,0);ctx.lineTo(-2*ms,-4.2*ms);
        ctx.lineTo(-2*ms,-1.7*ms);ctx.lineTo(-8*ms,-1.7*ms);
        ctx.lineTo(-8*ms,1.7*ms);ctx.lineTo(-2*ms,1.7*ms);
        ctx.lineTo(-2*ms,4.2*ms);ctx.closePath();ctx.fill();
        ctx.restore();
      });
    }
  });
  /* don't-block-the-box hatch + ladder crosswalks at major
     junctions, stop bars on approaches */
  if(sc>0.85){
    var seen={};
    EDGES.forEach(function(e){
      if(e.roadClass!=="major")return;
      [e.a,e.b].forEach(function(ni){
        if(seen[ni])return;seen[ni]=true;
        var n=NODES[ni],s=toScreen(n.x,n.y);
        if(s[0]<-160||s[0]>W+160||s[1]<-160||s[1]>H+160)return;
        var deg=0;
        EDGES.forEach(function(e2){
          if(e2.a===ni||e2.b===ni)deg++;
        });
        if(deg<3)return;
        ctx.save();ctx.translate(s[0],s[1]);
        ctx.rotate(camPhi-0.5);
        ctx.strokeStyle="rgba(250,204,21,.3)";
        ctx.lineWidth=Math.max(1,1.2*sc);
        ctx.strokeRect(-14*ms,-14*ms,28*ms,28*ms);
        ctx.beginPath();
        for(var hx=-2;hx<=2;hx++){
          ctx.moveTo((hx*8-12)*ms,14*ms);
          ctx.lineTo((hx*8+12)*ms,-14*ms);
        }
        ctx.stroke();
        ctx.restore();
        /* ladder crosswalk on the north approach */
        var cp2=[n.x+0.49*24,n.y+0.87*24];
        var cs=toScreen(cp2[0],cp2[1]);
        ctx.save();ctx.translate(cs[0],cs[1]);
        ctx.rotate(camPhi-0.5);
        ctx.fillStyle="rgba(248,248,248,.88)";
        for(var bar=0;bar<5;bar++)
          ctx.fillRect((-14+bar*7)*ms,-4.2*ms,4*ms,8.4*ms);
        ctx.restore();
      });
    });
  }
  ctx.globalAlpha=1;
  ctx.restore();
}

/* ---- US signs: SPEED LIMIT 25 MPH, parking-regulation stack,
   NO STANDING, bus-lane sign, subway entrance green globes,
   taxi stand, guide signs. Green blades ride the shared
   furniture (bladeTextFor NYC). Culled readable: street scale
   only, rationed by hash, never on rivers/park/plazas. ---- */
function paintNycSpeedLimit(x,y,sc){
  var s=toScreen(x,y),u=sc;
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi);
  ctx.fillStyle="rgba(0,0,0,.35)";
  ctx.beginPath();ctx.ellipse(3*u,4*u,10*u,3.4*u,0.5,0,7);
  ctx.fill();
  ctx.strokeStyle="rgba(90,96,104,.95)";
  ctx.lineWidth=Math.max(1.4,2*u);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-9*u);ctx.stroke();
  ctx.fillStyle="#f8f8f8";
  ctx.beginPath();ctx.roundRect(-11*u,-36*u,22*u,28*u,2.4*u);
  ctx.fill();
  ctx.strokeStyle="#14181e";ctx.lineWidth=Math.max(1.4,2*u);
  ctx.stroke();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="700 "+Math.max(5,5.4*u)+"px system-ui";
  ctx.fillText("SPEED",0,-30*u);
  ctx.fillText("LIMIT",0,-24*u);
  ctx.font="800 "+Math.max(10,12*u)+"px system-ui";
  ctx.fillText("25",0,-15.5*u);
  ctx.font="700 "+Math.max(4.4,4.6*u)+"px system-ui";
  ctx.fillText("MPH",0,-9.6*u);
  ctx.restore();
}
function paintNycParkingStack(x,y,sc,variant){
  var s=toScreen(x,y),u=sc;
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi);
  ctx.fillStyle="rgba(0,0,0,.35)";
  ctx.beginPath();ctx.ellipse(3*u,4*u,10*u,3.4*u,0.5,0,7);
  ctx.fill();
  ctx.strokeStyle="rgba(90,96,104,.95)";
  ctx.lineWidth=Math.max(1.4,2*u);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-8*u);ctx.stroke();
  var plates=variant===0?
    [{t:"NO STANDING",c:"#b22222"},
     {t:"8 AM-6 PM",c:"#14181e"},
     {t:"EXCEPT SUNDAY",c:"#14181e"}]:
    variant===1?
    [{t:"NO STOPPING",c:"#b22222"},
     {t:"ANY TIME",c:"#14181e"}]:
    [{t:"1 HOUR PARKING",c:"#0d5c3f"},
     {t:"9 AM-7 PM",c:"#14181e"},
     {t:"COMMERCIAL",c:"#14181e"}];
  plates.forEach(function(pl,pi){
    var py=-40*u+pi*10.4*u;
    ctx.fillStyle="#f8f8f8";
    ctx.beginPath();ctx.roundRect(-14*u,py,28*u,9.6*u,1.6*u);
    ctx.fill();
    ctx.strokeStyle=pl.c;ctx.lineWidth=Math.max(1.2,1.7*u);
    ctx.stroke();
    ctx.fillStyle=pl.c;ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.font="800 "+Math.max(4.6,5*u)+"px system-ui";
    ctx.fillText(pl.t,0,py+5*u);
  });
  ctx.restore();
}
function paintNycBusLaneSign(x,y,sc){
  var s=toScreen(x,y),u=sc;
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi);
  ctx.strokeStyle="rgba(90,96,104,.95)";
  ctx.lineWidth=Math.max(1.4,2*u);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-9*u);ctx.stroke();
  ctx.fillStyle="#f8f8f8";
  ctx.beginPath();ctx.roundRect(-12*u,-38*u,24*u,30*u,2.4*u);
  ctx.fill();
  ctx.strokeStyle="#b22222";ctx.lineWidth=Math.max(1.4,2*u);
  ctx.stroke();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+Math.max(5.4,6*u)+"px system-ui";
  ctx.fillText("BUS",0,-32*u);
  ctx.fillText("LANE",0,-25.4*u);
  ctx.fillStyle="#b22222";
  ctx.font="800 "+Math.max(5,5.4*u)+"px system-ui";
  ctx.fillText("ONLY",0,-18.4*u);
  ctx.fillStyle="#14181e";
  ctx.font="700 "+Math.max(4.2,4.4*u)+"px system-ui";
  ctx.fillText("7-10 AM",0,-12.4*u);
  ctx.restore();
}
function paintNycSubwayEntrance(x,y,sc){
  var s=toScreen(x,y),u=sc;
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi-0.5);
  /* stair slot with steps */
  ctx.fillStyle="#14181e";
  ctx.beginPath();ctx.roundRect(-16*u,-6*u,32*u,12*u,2*u);
  ctx.fill();
  ctx.strokeStyle="rgba(200,212,224,.85)";
  ctx.lineWidth=Math.max(1.2,1.7*u);ctx.stroke();
  ctx.strokeStyle="rgba(140,155,170,.8)";
  ctx.lineWidth=Math.max(1,1.3*u);
  for(var stp=0;stp<5;stp++){
    ctx.beginPath();
    ctx.moveTo((-12+stp*6)*u,-5*u);
    ctx.lineTo((-12+stp*6)*u,5*u);ctx.stroke();
  }
  /* railings */
  ctx.strokeStyle="rgba(30,90,56,.95)";
  ctx.lineWidth=Math.max(1.6,2.4*u);ctx.lineCap="round";
  [-8,8].forEach(function(ry){
    ctx.beginPath();ctx.moveTo(-17*u,ry*u);
    ctx.lineTo(17*u,ry*u);ctx.stroke();
    for(var post=0;post<5;post++){
      ctx.beginPath();
      ctx.moveTo((-15+post*7.5)*u,ry*u);
      ctx.lineTo((-15+post*7.5)*u,(ry+(ry<0?3:-3))*u);
      ctx.stroke();
    }
  });
  ctx.restore();
  /* green globe lamps + SUBWAY sign (generic, no bullets logo) */
  var glow=0.75+0.25*Math.sin(performance.now()/900+x);
  [-19,19].forEach(function(off){
    var gs=toScreen(x+off*0.88,y-off*0.48);
    ctx.strokeStyle="rgba(30,60,44,.95)";
    ctx.lineWidth=Math.max(1.4,2*u);ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(gs[0],gs[1]);
    ctx.lineTo(gs[0],gs[1]-13*u);ctx.stroke();
    var gg=ctx.createRadialGradient(gs[0],gs[1]-16*u,1,
      gs[0],gs[1]-16*u,15*u);
    gg.addColorStop(0,"rgba(140,255,190,"+(0.65*glow)+")");
    gg.addColorStop(1,"rgba(140,255,190,0)");
    ctx.fillStyle=gg;ctx.beginPath();
    ctx.arc(gs[0],gs[1]-16*u,15*u,0,7);ctx.fill();
    ctx.fillStyle="#1e9e5a";ctx.beginPath();
    ctx.arc(gs[0],gs[1]-16*u,Math.max(3,5*u),0,7);ctx.fill();
    ctx.fillStyle="rgba(220,255,235,.9)";ctx.beginPath();
    ctx.arc(gs[0]-1.2*u,gs[1]-17.4*u,Math.max(1,1.5*u),0,7);
    ctx.fill();
  });
  var ss2=toScreen(x,y);
  ctx.save();ctx.translate(ss2[0],ss2[1]-24*u);ctx.rotate(camPhi);
  ctx.fillStyle="#14181e";
  ctx.beginPath();ctx.roundRect(-17*u,-6*u,34*u,12*u,2*u);
  ctx.fill();
  ctx.strokeStyle="rgba(240,246,252,.9)";
  ctx.lineWidth=Math.max(1.2,1.6*u);ctx.stroke();
  ctx.fillStyle="#f8f8f8";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+Math.max(6,6.6*u)+"px system-ui";
  ctx.fillText("SUBWAY",0,0.4*u);
  /* generic coloured route discs */
  ["#ee352e","#0039a6","#00933c","#ff6319"].forEach(
  function(col,di){
    ctx.fillStyle=col;ctx.beginPath();
    ctx.arc((-12+di*8)*u,9.4*u,Math.max(1.8,2.8*u),0,7);
    ctx.fill();
  });
  ctx.restore();
}
function paintNycTaxiStand(x,y,sc){
  var s=toScreen(x,y),u=sc;
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi);
  ctx.strokeStyle="rgba(90,96,104,.95)";
  ctx.lineWidth=Math.max(1.4,2*u);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-9*u);ctx.stroke();
  ctx.fillStyle="#f7c117";
  ctx.beginPath();ctx.roundRect(-13*u,-34*u,26*u,26*u,2.4*u);
  ctx.fill();
  ctx.strokeStyle="#14181e";ctx.lineWidth=Math.max(1.4,2*u);
  ctx.stroke();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+Math.max(6.4,7*u)+"px system-ui";
  ctx.fillText("TAXI",0,-26*u);
  ctx.font="800 "+Math.max(5.4,5.8*u)+"px system-ui";
  ctx.fillText("STAND",0,-18*u);
  for(var ci=0;ci<6;ci++){
    ctx.fillStyle=ci%2?"#14181e":"#f8f8f8";
    ctx.fillRect((-11+ci*3.7)*u,-13.4*u,3.7*u,3*u);
  }
  ctx.restore();
}
function paintNycGuide(x,y,sc,label){
  var s=toScreen(x,y),u=sc;
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi);
  ctx.strokeStyle="rgba(90,96,104,.95)";
  ctx.lineWidth=Math.max(1.6,2.4*u);
  [-14,14].forEach(function(off){
    ctx.beginPath();ctx.moveTo(off*u,0);
    ctx.lineTo(off*u,-10*u);ctx.stroke();
  });
  ctx.fillStyle="#0d5c3f";
  ctx.beginPath();ctx.roundRect(-26*u,-36*u,52*u,27*u,3*u);
  ctx.fill();
  ctx.strokeStyle="#f8f8f8";ctx.lineWidth=Math.max(1.4,2*u);
  ctx.stroke();
  ctx.fillStyle="#f8f8f8";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+Math.max(6.6,7.4*u)+"px system-ui";
  ctx.fillText(label,0,-26*u);
  ctx.font="700 "+Math.max(5.6,6*u)+"px system-ui";
  ctx.fillText("EXIT ONLY",0,-17*u);
  ctx.restore();
}
function drawNewYorkSigns(sc,viewR){
  /* Round-2 P1-5: street scale only; district zoom was sign
     confetti (parking stacks at every junction). */
  if(!isNewYorkTheme()||sc<0.55)return;
  var u=Math.min(0.98,Math.max(0.55,sc/2.6));
  var placed=0;
  /* R3: subway globes visible at district zoom (Bryant frame);
     junction sign stacks stay street-scale only */
  if(sc>=1.25)EDGES.forEach(function(e,ei){
    if(placed>=8)return;
    if(e.roadClass!=="major")return;
    var a=NODES[e.a],b=NODES[e.b];
    var mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    var s=toScreen(mx,my);
    if(s[0]<-220||s[0]>W+220||s[1]<-220||s[1]>H+220)return;
    var dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(len<40)return;
    var nx=-dy/len,ny=dx/len;
    var side=detailHash(ei*7,3)>0.5?1:-1;
    var px=mx+nx*side*17,py=my+ny*side*17;
    if(nycOnGreen(px,py))return;
    var h=detailHash(ei*13,nycDistrict(mx,my).length);
    if(h<0.52)return;
    placed++;
    if(NYC.busStreets.indexOf(e.name)>=0&&h>0.72)
      paintNycBusLaneSign(px,py,u);
    else if(h>0.86)paintNycSpeedLimit(px,py,u);
    else paintNycParkingStack(px,py,u,
      Math.floor(h*10)%3);
  });
  NYC.subwayEntrances.forEach(function(se){
    var s=toScreen(se.x,se.y);
    if(s[0]<-240||s[0]>W+240||s[1]<-240||s[1]>H+240)return;
    paintNycSubwayEntrance(se.x,se.y,u);
  });
  [[-120,64],[196,-150]].forEach(function(tp){
    var s=toScreen(tp[0],tp[1]);
    if(s[0]<-200||s[0]>W+200||s[1]<-200||s[1]>H+200)return;
    paintNycTaxiStand(tp[0],tp[1],u);
  });
  [[-420,-120,"LINCOLN TUNNEL"],[392,-210,"FDR DRIVE"],
   [-360,-330,"HOLLAND TUNNEL"]].forEach(function(gd){
    var s=toScreen(gd[0],gd[1]);
    if(s[0]<-260||s[0]>W+260||s[1]<-260||s[1]>H+260)return;
    paintNycGuide(gd[0],gd[1],u,gd[2]);
  });
}

/* ---- validator / evidence ---- */
function validateNewYorkAssets(){
  var errors=[];
  var map=(typeof MAP_REGISTRY!=="undefined"&&
    MAP_REGISTRY.filter(function(m){
      return m.id==="nyc-midtown";})[0])||
    (typeof currentMap!=="undefined"?currentMap:null);
  if(!map||!map.introZoom)errors.push("nyc introZoom off");
  if(NYC.empire.h!==381)errors.push("empire h381");
  if(NYC.chrysler.h!==319)errors.push("chrysler h319");
  if(!(NYC.empire.y<-380))errors.push("empire south edge");
  if(!(NYC.chrysler.x>NYC.grandCentral.x))
    errors.push("chrysler east of grand central");
  if(!(nycHudsonX(0)<-476))errors.push("hudson west of graph");
  if(!(nycEastX(0)>504))errors.push("east river east of graph");
  if(!(NYC.centralPark.y-NYC.centralPark.halfLen*0.87>382))
    errors.push("central park north of graph");
  if(!nycInCentralPark(NYC.centralPark.x,NYC.centralPark.y,0))
    errors.push("central park centre test");
  if(nycInCentralPark(0,0,0))errors.push("graph not in park");
  if(!nycOnGreen(NYC.centralPark.x,NYC.centralPark.y))
    errors.push("sign cull central park");
  if(!nycOnGreen(nycHudsonX(0),0))errors.push("sign cull hudson");
  if(!nycOnGreen(nycEastX(0),0))
    errors.push("sign cull east river");
  if(nycOnGreen(0,0))errors.push("sign cull graph centre");
  if(Math.hypot(NYC.timesSquare.x-(-105),
     NYC.timesSquare.y-35)>40)
    errors.push("times square on broadway");
  var busPts=nycRoutePoints("5th Avenue").length+
    nycRoutePoints("West 34th Street").length;
  if(busPts<4)errors.push("bus route points "+busPts);
  var taxiPts=nycRoutePoints("Broadway").length;
  if(taxiPts<4)errors.push("broadway taxi route "+taxiPts);
  var mb=nycBakeStats.mb||Math.round(
    Math.ceil(3500*0.22)*Math.ceil(3600*0.22)*4/104857.6)/10;
  if(mb>=64)errors.push("backdrop MB "+mb);
  /* caption pill screen-space: frame bottom (harbour/statue)
     must clear the pill band on a 390x844 screen */
  var fr=NYC.frame,fit=Math.min(390/fr.w,844/fr.h);
  var pillTop=844-150;
  var statueScreenY=844/2+(fr.y-NYC.statue.y)*fit;
  if(statueScreenY>pillTop)
    errors.push("statue under caption pill");
  var parkNorthY=NYC.centralPark.y+
    NYC.centralPark.halfLen*0.87;
  var parkScreenY=844/2-(parkNorthY-fr.y)*fit;
  if(parkScreenY<8)errors.push("central park cropped north");
  var hudScreenX=390/2+(nycHudsonX(0)-205-fr.x)*fit;
  var eastScreenX=390/2+(nycEastX(0)+185-fr.x)*fit;
  if(hudScreenX<0||eastScreenX>390)
    errors.push("rivers cropped by frame");
  return {ok:errors.length===0,errors:errors,
    busPoints:busPts,broadwayPoints:taxiPts,backdropMB:mb,
    frame:fr,district:nycDistrict(0,0),
    empireFromGraphM:Math.round(Math.abs(NYC.empire.y)),
    statueScreenY:Math.round(statueScreenY),
    parkScreenY:Math.round(parkScreenY)};
}
function newYorkInfo(){
  return {backdropReady:!!nycBackdrop,
    transit:nycTransitState().map(function(v){
      return {kind:v.kind,x:Math.round(v.x),y:Math.round(v.y)};
    }),
    bake:bakeSnapshot(nycBakeStats),
    validate:validateNewYorkAssets()};
}
