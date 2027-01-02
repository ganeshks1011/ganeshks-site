"use strict";
/* =====================================================================
   MODULE 7i · LONDON CITY ASSETS (city 7/13, Las Vegas template)
   Original procedural art only: no TfL roundel/Johnston, no Met
   crest, no royal cypher, no brand shopfronts, no satellite
   tiles. Map geometry is the OSM-derived Mayfair/Soho graph in
   01a-city-maps.js (attribution in map data). Pattern (07c-07h):
   one module like this (constants in the map's metre frame,
   backdrop bake, Thames/squares ground, landmark scene, transit,
   UK signs, validator) plus small named hooks in 07-render.js
   and introZoom:true on the map.
   Geography is stylised-compressed, bearing-true: Mayfair/Soho
   graph at origin, Thames band ~1km south with Westminster
   clock tower (generic form, h96) + palace river frontage on
   the north bank, observation wheel (h135) on the south bank
   opposite, twin-tower bridge far east, domed cathedral east,
   tapered shard south-east, palace + ceremonial axis south-
   west, Hyde/Green/St James's parks west/south-west, Regent's
   Park north. In-graph: garden squares (Cavendish/Soho/
   St James's), Piccadilly Circus curved quadrant + generic
   lit panels, Oxford Circus diagonal crossing, theatre
   marquees, tube entrances (generic red bar, never the
   roundel artwork).
   Player: iconic black cab, amber TAXI sign, UK plates (white
   front, yellow rear). Police: Met-style estate, half-
   Battenburg urban response / full-Battenburg traffic
   interceptor, rear yellow-orange chevrons, blue lights only,
   generic POLICE, no crest (ASSETS-LONDON sec.10).
   UK road language: zebra + Belisha beacons, yellow box,
   double yellow / double red kerb lines, bus lane, cycle lane
   + advanced stop line, give-way, 20 mph roundels, speedo mph.
   Seam LOD feather wired from the start (Delhi rectangle
   lesson): detail alpha cross-fade, 128m bake feather, ground/
   cell/apron/fabric tones matched to this plate. Landmarks
   opaque, recognisable in the intro hold (exaggeration taper,
   Chennai round-2 lesson), no labels, no target rings. Signs
   culled readable, never on squares/parks/Thames.
   ===================================================================== */
var LON={
  /* Thames centreline, west to east, compressed south */
  thames:[[-1750,-800],[-1200,-880],[-700,-960],[-260,-1010],
    [180,-1000],[620,-930],[980,-950],[1280,-1010],[1750,-940]],
  clockTower:{x:-285,y:-812,h:96},
  palace:{x:-120,y:-822},          /* river frontage east of tower */
  victoriaTower:{x:35,y:-818,h:99},
  eye:{x:95,y:-1175,h:135,r:66},
  towerBridge:{x:950,y:-985,h:65},
  stPauls:{x:680,y:-700,h:111},
  shard:{x:800,y:-1200,h:310},
  buckingham:{x:-880,y:-640},
  trafalgar:{x:-430,y:-575},
  btTower:{x:210,y:790,h:177},
  piccadillyCircus:{x:125,y:-262},
  oxfordCircus:{x:-218,y:298},
  squares:[
    {x:-405,y:348,rx:62,ry:52,name:"cavendish"},
    {x:255,y:238,rx:52,ry:46,name:"soho"},
    {x:122,y:-452,rx:66,ry:44,name:"stjames"},
    {x:-335,y:88,rx:54,ry:46,name:"hanover"},
    {x:185,y:58,rx:48,ry:42,name:"golden"},
    {x:-438,y:-252,rx:58,ry:50,name:"berkeley"},
    {x:-585,y:-185,rx:66,ry:56,name:"grosvenor"}],
  parks:[
    {x:-950,y:90,rx:330,ry:500,name:"hyde"},
    {x:-640,y:-400,rx:210,ry:170,name:"green"},
    {x:-545,y:-665,rx:230,ry:120,name:"stjamespark"},
    {x:-260,y:1010,rx:430,ry:260,name:"regents"},
    {x:520,y:-1230,rx:330,ry:150,name:"southbank"},
    {x:-420,y:1850,rx:430,ry:300,name:"hampstead"},
    {x:260,y:2050,rx:300,ry:220,name:"finsbury"},
    {x:-520,y:-1850,rx:360,ry:260,name:"battersea"},
    {x:420,y:-2050,rx:380,ry:280,name:"clapham"}],
  bridges:[-205,175,425,650,820,950],
  tubeEntrances:[
    {x:-218,y:298},{x:125,y:-262},{x:-362,y:288},
    {x:398,y:332},{x:-305,y:-405}],
  /* Frame (P1 crop/deadband fix): portrait ratio for 390x844
     (was 2700x3200 near-square: dead bands top/bottom, twin
     towers cropped right). Hyde west to twin-tower bridge
     east with margin, Hampstead north to Clapham south. */
  frame:{x:0,y:-120,w:2400,h:4700},
  redRoutes:["Oxford Street","Regent Street","Piccadilly",
    "Shaftesbury Avenue","Charing Cross Road",
    "Regent Street St James's","Coventry Street"],
  busStreets:["Oxford Street","Piccadilly","Regent Street",
    "Shaftesbury Avenue"]
};
function isLondonTheme(){
  return !!(currentTheme&&currentTheme.id==="london");
}
function lonThamesY(x){
  var s=LON.thames;
  if(x<=s[0][0])return s[0][1];
  for(var i=1;i<s.length;i++){
    if(x<=s[i][0]){
      var f=(x-s[i-1][0])/(s[i][0]-s[i-1][0]);
      return s[i-1][1]+(s[i][1]-s[i-1][1])*f;
    }
  }
  return s[s.length-1][1];
}
function lonInThames(x,y,pad){
  return Math.abs(y-lonThamesY(x))<88+(pad||0);
}
function lonInEllipse(x,y,e,pad){
  var rx=e.rx+(pad||0),ry=e.ry+(pad||0);
  var dx=(x-e.x)/rx,dy=(y-e.y)/ry;
  return dx*dx+dy*dy<1;
}
/* Signs never sit on garden squares, parks or the Thames
   (Mumbai cull lesson, London edition). */
function lonOnGreen(x,y){
  if(lonInThames(x,y,10))return true;
  for(var i=0;i<LON.squares.length;i++)
    if(lonInEllipse(x,y,LON.squares[i],8))return true;
  for(var j=0;j<LON.parks.length;j++)
    if(lonInEllipse(x,y,LON.parks[j],6))return true;
  return false;
}
function lonDistrict(x,y){
  if(lonInThames(x,y,0))return "thames";
  if(y<-300)return "stjames";
  if(y>255)return "oxford";
  if(x>70)return "soho";
  if(x<-330)return "mayfair";
  return "regent";
}
function lonArchetypeDistrict(x,y){
  return lonDistrict(x,y);
}
function lonVisible(x,y,pad){
  var s=toScreen(x,y);
  return s[0]>-pad&&s[0]<W+pad&&s[1]>-pad&&s[1]<H+pad;
}
function lonPolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
}
function lonLineWorld(pts,color,lw,dash){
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
function lonRectWorld(cx,cy,w,h,ang,fill,stroke,lw){
  var c=Math.cos(ang||0),s=Math.sin(ang||0),pts=[];
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){
    pts.push([cx+(q[0]*w/2)*c-(q[1]*h/2)*s,
      cy+(q[0]*w/2)*s+(q[1]*h/2)*c]);
  });
  lonPolyWorld(pts,fill,stroke,lw);
  return pts;
}
function lonCurve(pts,steps){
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
function lonBlobPts(e,seed){
  var pts=[],n=28;
  for(var i=0;i<n;i++){
    var a=i/n*Math.PI*2;
    var w=0.88+detailHash(seed+i*7,seed*3+i)*0.24;
    pts.push([e.x+Math.cos(a)*e.rx*w,e.y+Math.sin(a)*e.ry*w]);
  }
  return pts;
}
function lonThamesPts(halfWidth){
  var top=lonCurve(LON.thames,14).map(function(p){
    return [p[0],p[1]+halfWidth];});
  var bot=lonCurve(LON.thames,14).map(function(p){
    return [p[0],p[1]-halfWidth];}).reverse();
  return top.concat(bot);
}
function lonPlaneTree(x,y,sc,seed){
  var s=toScreen(x,y);
  if(s[0]<-50||s[0]>W+50||s[1]<-50||s[1]>H+50)return;
  var u=Math.max(0.5,sc),h=detailHash(seed,x*0.1+y);
  ctx.fillStyle="rgba(0,0,0,.32)";
  ctx.beginPath();
  ctx.ellipse(s[0]+6*u,s[1]+4*u,13*u,4.4*u,0.6,0,7);ctx.fill();
  ctx.strokeStyle="rgba(52,44,36,.95)";
  ctx.lineWidth=Math.max(1.4,2.6*u);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(s[0],s[1]);
  ctx.lineTo(s[0]+2*u,s[1]-9*u);ctx.stroke();
  /* pollarded plane canopy: broad, lobed, dark green */
  for(var i=0;i<6;i++){
    var a=i/6*Math.PI*2+h*2;
    var cx=s[0]+2*u+Math.cos(a)*8*u,cy=s[1]-12*u+Math.sin(a)*5*u;
    ctx.fillStyle=i%2?"rgba(38,84,46,.96)":"rgba(48,102,54,.96)";
    ctx.beginPath();
    ctx.ellipse(cx,cy,(8+h*3)*u,6*u,a,0,7);ctx.fill();
  }
  ctx.fillStyle="rgba(86,140,74,.85)";
  ctx.beginPath();
  ctx.ellipse(s[0]-2*u,s[1]-15*u,7*u,4.4*u,-0.5,0,7);ctx.fill();
}

/* ---- whole-city backdrop plate (bake once, LOD fade) ---- */
var lonBackdrop=null,lonBakeJob=null;
var lonBakeStats=newBakeStats();
function* buildLondonBackdropGen(){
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
  /* city ground: grey-green London tone, matched by the detail
     layer ground in 07-render (seam tone match) */
  var lg=g.createLinearGradient(0,0,c.width,c.height);
  lg.addColorStop(0,"#4a4d4a");lg.addColorStop(0.55,"#45484c");
  lg.addColorStop(1,"#40434a");
  g.fillStyle=lg;g.fillRect(0,0,c.width,c.height);
  yield "ground";
  for(var pi=0;pi<56;pi++){
    var ph=hash(pi*47,23),py2=-2700+ph*5200;
    var px2=-1450+hash(pi,67)*2900;
    g.fillStyle=ph>0.5?"rgba(150,142,124,.10)":
      "rgba(30,34,40,.14)";
    g.beginPath();
    g.ellipse(X(px2),Y(py2),(170+ph*300)*k,(110+ph*210)*k,
      ph*2.4,0,7);g.fill();
  }
  yield "tone patches";
  /* parks + garden squares first: fabric never builds on them */
  LON.parks.forEach(function(p,qi){
    path(lonBlobPts(p,31+qi*11));g.closePath();
    /* round-03 P1: desaturated sage, path grid + denser trees
       so no park (South Bank below the Eye) is a green slab */
    g.fillStyle="rgba(54,90,60,.92)";g.fill();
    path(lonBlobPts({x:p.x,y:p.y,rx:p.rx*0.72,ry:p.ry*0.72},
      47+qi*7));g.closePath();
    g.fillStyle="rgba(68,106,68,.8)";g.fill();
    g.save();path(lonBlobPts(p,31+qi*11));g.closePath();g.clip();
    g.strokeStyle="rgba(196,186,158,.55)";g.lineWidth=6*k;
    [-0.45,0,0.45].forEach(function(f){
      g.beginPath();g.moveTo(X(p.x-p.rx),Y(p.y+f*p.ry));
      g.lineTo(X(p.x+p.rx),Y(p.y+f*p.ry*0.7));g.stroke();
      g.beginPath();g.moveTo(X(p.x+f*p.rx),Y(p.y-p.ry));
      g.lineTo(X(p.x+f*p.rx*0.7),Y(p.y+p.ry));g.stroke();
    });
    g.restore();
    /* park paths + tree dots */
    for(var t=0;t<48;t++){
      var th=hash(qi*91+t*13,t*7);
      var tx=p.x+(th-0.5)*p.rx*1.5;
      var ty=p.y+(hash(t,qi*31)-0.5)*p.ry*1.5;
      if(!lonInEllipse(tx,ty,p,-14))continue;
      g.fillStyle="rgba(28,66,36,.9)";
      g.beginPath();g.arc(X(tx),Y(ty),(9+th*12)*k,0,7);g.fill();
    }
    g.strokeStyle="rgba(196,186,158,.5)";g.lineWidth=7*k;
    g.beginPath();
    g.moveTo(X(p.x-p.rx*0.8),Y(p.y-p.ry*0.3));
    g.quadraticCurveTo(X(p.x),Y(p.y+p.ry*0.25),
      X(p.x+p.rx*0.8),Y(p.y-p.ry*0.2));g.stroke();
  });
  yield "parks";
  /* district fabric: Georgian terrace rows. Jittered pos/size/
     angle, merged doubles, gaps; stucco cream west, stock-brick
     yellow-brown, Soho brick east, slate roofs. Organic, no
     checker. Never on Thames, parks, squares, landmark sites. */
  var roofs={mayfair:["#cbbfa4","#bfae92","#8a7f72","#6f6a66"],
    soho:["#9a7a5e","#8a6a52","#7a6a5c","#6f6a66"],
    regent:["#c4b89e","#a89a82","#857d74","#5c6066"],
    oxford:["#b8ab90","#9c8f78","#7a6a5c","#6f6a66"],
    stjames:["#c0b096","#a3947c","#857d74","#5c6066"],
    thames:["#8d99a2","#7a8894"]};
  var distAng={mayfair:-0.12,soho:0.18,regent:-0.3,oxford:0.06,
    stjames:-0.2,thames:0};
  var clearings=[LON.clockTower,LON.eye,LON.towerBridge,
    LON.stPauls,LON.shard,LON.buckingham,LON.trafalgar,
    LON.btTower,LON.piccadillyCircus];
  for(var bx=-1460;bx<1480;bx+=46){
    for(var by=-2760;by<2560;by+=46){
      if(((by+2760)/46)%2===0)yield "fabric"; /* perf r1 slice cap */
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var wx=bx+fabricRowShift(by,46)+(hh-0.5)*17,wy=by+(h2-0.5)*17; /* r3 row stagger */
      if(lonInThames(wx,wy,26))continue;
      if(lonOnGreen(wx,wy))continue;
      if(hh<0.08)continue;
      var blocked=false;
      for(var ci=0;ci<clearings.length;ci++){
        if(Math.hypot(wx-clearings[ci].x,
           wy-clearings[ci].y)<150){blocked=true;break;}
      }
      if(blocked)continue;
      var dist=lonDistrict(wx,wy);
      if(hh>0.92&&fabricInCanopy(wx,wy)){ /* square/park canopy cluster */
        fabricCanopyMass(g,X(wx),Y(wy),(11+h2*9)*k,hh);
        continue;
      }
      var pal=roofs[dist]||roofs.regent;
      var bw=(32+h2*34+(hh>0.9?22:0))*k;
      var bh=(30+hh*28+(h2>0.9?18:0))*k;
      var fp=fabricParcelPlan(bx,by,46); /* blockers2 block plan */
      if(fp.skip)continue;
      bw*=fp.wMul;bh*=fp.hMul;wx+=fp.dx;wy+=fp.dy;
      g.save();
      if(fabricOnRoad(wx,wy))continue; /* r3: no parcel on a road */
      g.translate(X(wx),Y(wy));
      g.rotate(fabricStreetAngle(wx,wy,(distAng[dist]||0))); /* r3 street-aligned */
      g.globalAlpha=0.450+(h2-0.5)*0.04;
      g.fillStyle=fabricRoofPaint(pal,wx,wy,hh);
      g.fillRect(-bw/2,-bh/2,bw,bh);
      g.globalAlpha=1;
      /* mansard ridge + chimney ticks read top-down */
      g.fillStyle="rgba(40,44,52,.55)";
      g.fillRect(-bw/2,-1.6*k,bw,3.2*k);
      if(hh>0.55){
        g.fillStyle="rgba(255,226,165,"+(0.02+0.035*fabricValue(wx,wy))+")";
        g.fillRect(-bw/4,-bh/4,bw/3.4,bh/3.4);
      }
      g.restore();
    }
    yield "fabric";
  }
  yield "fabric done";
  /* Thames: wide grey-green band, embankment walls, bridges,
     boats. The top-view identity south of the graph. */
  path(lonThamesPts(96));g.closePath();
  g.fillStyle="#17384a";g.fill();
  path(lonThamesPts(84));g.closePath();
  var wg=g.createLinearGradient(0,Y(-820),0,Y(-1180));
  wg.addColorStop(0,"#1d4a5e");wg.addColorStop(0.5,"#1a4256");
  wg.addColorStop(1,"#14344a");
  g.fillStyle=wg;g.fill();
  [88,-88].forEach(function(off){
    path(lonCurve(LON.thames,14).map(function(p){
      return [p[0],p[1]+off];}));
    g.strokeStyle="rgba(210,200,175,.65)";g.lineWidth=5*k;
    g.lineCap="round";g.stroke();
    path(lonCurve(LON.thames,14).map(function(p){
      return [p[0],p[1]+off*0.92];}));
    g.strokeStyle="rgba(255,214,150,.35)";g.lineWidth=2*k;
    g.stroke();
  });
  /* current streaks + moored boats */
  for(var bs=0;bs<22;bs++){
    var bh2=hash(bs*37,91),bx2=-1500+bh2*3000;
    var by3=lonThamesY(bx2)+(hash(bs,53)-0.5)*110;
    g.strokeStyle="rgba(180,220,240,.28)";g.lineWidth=2.4*k;
    g.beginPath();g.moveTo(X(bx2),Y(by3));
    g.lineTo(X(bx2+90+bh2*120),Y(by3+8));g.stroke();
    if(bs%3===0)rect(bx2+40,by3+34,52,11,0.06,"#d8dee4",
      "rgba(30,50,66,.7)");
  }
  LON.bridges.forEach(function(bx3){
    var cy=lonThamesY(bx3);
    rect(bx3,cy,30,230,0,"#4a4d52","rgba(220,210,185,.55)");
    rect(bx3,cy,17,230,0,"#35383c",null);
    [-70,70].forEach(function(dy){
      disc(bx3,cy+dy,9,"#6a6e74","rgba(240,230,200,.6)");
    });
  });
  yield "thames bridges";
  /* arterials: Oxford/Regent/Piccadilly/Shaftesbury/Charing
     Cross/Bond spines, Mall axis, embankment roads */
  var arterials=[
    [[-900,330],[500,300]],               /* Oxford St */
    [[-300,760],[-218,298],[-170,54],[-120,-300],[60,-560]],
    [[-760,-330],[125,-262],[430,-300]],  /* Piccadilly */
    [[430,330],[300,-40],[125,-262]],     /* Charing X/Shaftesbury */
    [[-430,420],[-390,-60],[-300,-400]],  /* Bond/Berkeley */
    [[-880,-640],[-430,-575],[-260,-700]],/* Mall */
    [[-1400,-760],[1400,-760]],          /* north embankment-ish */
    [[-260,760],[-420,1850],[-300,2500]],
    [[180,-1180],[420,-2050],[300,-2650]],
    [[-700,-1180],[-520,-1850],[-650,-2600]]];
  arterials.forEach(function(r){
    path(lonCurve(r,10));
    g.strokeStyle="rgba(255,196,110,.13)";g.lineWidth=52*k;
    g.lineJoin="round";g.stroke();
    path(lonCurve(r,10));
    g.strokeStyle="#3a3d42";g.lineWidth=22*k;g.stroke();
    path(lonCurve(r,10));
    g.strokeStyle="rgba(240,240,230,.35)";g.lineWidth=1.8*k;
    g.setLineDash([9*k,9*k]);g.stroke();g.setLineDash([]);
  });
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b],major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#45484e":"#404347";
      g.lineWidth=(major?11:7)*k;g.lineCap="round";g.stroke();
    });
  }
  yield "roads";
  /* garden squares: railed lawn, cross paths, plane trees,
     statue plinth. In-graph squares land on the graph loops. */
  LON.squares.forEach(function(sq,si){
    path(lonBlobPts(sq,71+si*9));g.closePath();
    g.fillStyle="rgba(46,100,56,.95)";g.fill();
    g.strokeStyle="rgba(24,28,32,.9)";g.lineWidth=3.4*k;g.stroke();
    g.strokeStyle="rgba(210,198,168,.75)";g.lineWidth=6*k;
    g.beginPath();g.moveTo(X(sq.x-sq.rx*0.85),Y(sq.y));
    g.lineTo(X(sq.x+sq.rx*0.85),Y(sq.y));g.stroke();
    g.beginPath();g.moveTo(X(sq.x),Y(sq.y-sq.ry*0.85));
    g.lineTo(X(sq.x),Y(sq.y+sq.ry*0.85));g.stroke();
    for(var t2=0;t2<10;t2++){
      var ta=t2/10*Math.PI*2+si;
      disc(sq.x+Math.cos(ta)*sq.rx*0.68,
        sq.y+Math.sin(ta)*sq.ry*0.68,10,"rgba(30,72,40,.95)",null);
    }
    disc(sq.x,sq.y,8,"#cfc6b2","rgba(60,54,44,.8)");
  });
  yield "squares";
  /* landmark plans (in scene, never markers) */
  /* palace river frontage: long facade, pinnacle row, towers */
  rect(LON.palace.x,LON.palace.y,300,44,0.03,"#8a7a5c",
    "rgba(240,220,170,.75)");
  rect(LON.palace.x,LON.palace.y+8,284,26,0.03,"#a08a64",null);
  for(var pn=0;pn<12;pn++)
    disc(LON.palace.x-132+pn*24,LON.palace.y+24,5,
      "#c9b183","rgba(90,74,50,.8)");
  rect(LON.victoriaTower.x,LON.victoriaTower.y,44,44,0.03,
    "#7d6c50","rgba(240,220,170,.8)");
  disc(LON.victoriaTower.x,LON.victoriaTower.y,9,"#e8d9ae",null);
  /* generic clock tower: square shaft, clock disc, spire */
  var ct=LON.clockTower;
  rect(ct.x,ct.y,38,38,0.03,"#6e5f48","rgba(245,225,175,.9)");
  rect(ct.x,ct.y,28,28,0.03,"#8a7a5c",null);
  disc(ct.x,ct.y,11,"#f5efdc","rgba(90,74,50,.9)");
  g.strokeStyle="#3a3226";g.lineWidth=2.6*k;g.lineCap="round";
  g.beginPath();g.moveTo(X(ct.x),Y(ct.y));
  g.lineTo(X(ct.x),Y(ct.y+11));g.moveTo(X(ct.x),Y(ct.y));
  g.lineTo(X(ct.x+8),Y(ct.y-4));g.stroke();
  disc(ct.x,ct.y,3.4,"#3a3226",null);
  yield "westminster";
  /* observation wheel bake: upright wheel matching the scene
     painter and the Seattle/Vegas wheel convention (round-03
     P1 standardise: one wheel form everywhere, capsules on
     the rim; the plan ellipse sprayed detached capsule dots) */
  var ey=LON.eye;
  g.strokeStyle="rgba(170,225,255,.95)";g.lineWidth=4.4*k;
  g.beginPath();g.arc(X(ey.x),Y(ey.y),58*k,0,7);g.stroke();
  g.strokeStyle="rgba(170,225,255,.45)";g.lineWidth=2.4*k;
  g.beginPath();g.arc(X(ey.x),Y(ey.y),48*k,0,7);g.stroke();
  for(var wsp=0;wsp<12;wsp++){
    var wa=wsp/12*Math.PI*2+0.26;
    var wx2=ey.x+Math.cos(wa)*58,wy2=ey.y+Math.sin(wa)*58;
    path([[ey.x,ey.y],[wx2,wy2]]);
    g.strokeStyle="rgba(170,225,255,.5)";g.lineWidth=2.6*k;
    g.stroke();
    disc(wx2,wy2,7,"#eaf6fc","#7cc4e8");
  }
  disc(ey.x,ey.y,8,"#dfe9f2",null);
  [[-46,-52],[52,-52]].forEach(function(o){
    path([[ey.x,ey.y],[ey.x+o[0],ey.y+o[1]]]);
    g.strokeStyle="rgba(200,220,235,.85)";g.lineWidth=5*k;
    g.lineCap="round";g.stroke();
  });
  /* twin-tower bridge east: towers, walkways, chains */
  var tb=LON.towerBridge;
  [-78,78].forEach(function(dy){
    rect(tb.x,tb.y+dy,46,46,0,"#7d8a94",
      "rgba(220,235,245,.85)");
    rect(tb.x,tb.y+dy,30,30,0,"#93a5b2",null);
    disc(tb.x,tb.y+dy,8,"#dfe9f2",null);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){
      disc(tb.x+q[0]*20,tb.y+dy+q[1]*20,6,"#5c6a74",
        "rgba(220,235,245,.7)");
    });
  });
  [-13,13].forEach(function(dx){
    rect(tb.x+dx,tb.y,11,150,0,"#a8bcc8",
      "rgba(70,90,105,.8)");
  });
  rect(tb.x,tb.y,30,120,0,"#3c4046",null);
  [-1,1].forEach(function(sd){
    g.strokeStyle="rgba(190,215,230,.8)";g.lineWidth=3.4*k;
    g.beginPath();
    g.moveTo(X(tb.x-14),Y(tb.y+sd*78));
    g.quadraticCurveTo(X(tb.x-58),Y(tb.y+sd*150),
      X(tb.x-24),Y(tb.y+sd*215));g.stroke();
    g.beginPath();
    g.moveTo(X(tb.x+14),Y(tb.y+sd*78));
    g.quadraticCurveTo(X(tb.x+58),Y(tb.y+sd*150),
      X(tb.x+24),Y(tb.y+sd*215));g.stroke();
  });
  yield "eye tower bridge";
  /* domed cathedral east: dome, lantern, nave cross, towers */
  var sp=LON.stPauls;
  rect(sp.x,sp.y,190,52,0.05,"#9a958a","rgba(235,230,215,.7)");
  rect(sp.x-58,sp.y,70,86,0.05,"#a8a296",null);
  disc(sp.x+8,sp.y,44,"#5c6a72","rgba(235,240,245,.9)");
  disc(sp.x+2,sp.y+7,30,"#6e7f88",null);
  disc(sp.x+8,sp.y,10,"#d8dee2",null);
  disc(sp.x+8,sp.y,3.6,"#f5e9c8",null);
  [-30,30].forEach(function(dy){
    rect(sp.x-102,sp.y+dy,30,30,0.05,"#8a857a",
      "rgba(235,230,215,.75)");
  });
  /* tapered shard south-east: triangular facet plan */
  var sh=LON.shard;
  path([[sh.x-52,sh.y-58],[sh.x+58,sh.y-40],[sh.x+6,sh.y+72]]);
  g.closePath();g.fillStyle="#7e97a8";g.fill();
  g.strokeStyle="rgba(220,240,250,.85)";g.lineWidth=3*k;g.stroke();
  path([[sh.x+6,sh.y+72],[sh.x+6,sh.y-46],[sh.x-52,sh.y-58]]);
  g.closePath();g.fillStyle="rgba(210,235,248,.35)";g.fill();
  disc(sh.x+6,sh.y+58,5,"#fff6da",null);
  /* palace + memorial + ceremonial axis south-west */
  var bk=LON.buckingham;
  rect(bk.x,bk.y,250,58,-0.08,"#a89a82","rgba(240,232,210,.75)");
  rect(bk.x-128,bk.y+34,58,120,-0.08,"#9a8c74",null);
  rect(bk.x+128,bk.y+34,58,120,-0.08,"#9a8c74",null);
  disc(bk.x+185,bk.y+18,17,"#d8cfb8","rgba(120,104,76,.8)");
  disc(bk.x+185,bk.y+18,6,"#f5e9c8",null);
  var tf=LON.trafalgar;
  disc(tf.x,tf.y,34,"#8a929c","rgba(230,238,245,.7)");
  disc(tf.x,tf.y,11,"#cfd8e0",null);
  disc(tf.x,tf.y,4,"#fff6da",null);
  /* BT tower north: tapered cylinder + antenna */
  var bt=LON.btTower;
  disc(bt.x,bt.y,30,"#7a8894","rgba(225,238,248,.85)");
  disc(bt.x-5,bt.y+6,19,"#93a5b2",null);
  disc(bt.x,bt.y,5,"#eef4f8",null);
  yield "dome shard palace";
  lonBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  lonBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return lonBackdrop;
}
function scheduleLondonBackdrop(){
  if(lonBackdrop||lonBakeJob)return lonBackdrop;
  var job={gen:buildLondonBackdropGen(),cancelled:false};
  lonBakeJob=job;
  lonBakeStats=newBakeStats();
  runBakeJob(job,lonBakeStats,{budgetMs:6,startSync:true,
    isCurrent:function(){return lonBakeJob===job;},
    onDone:function(){lonBakeJob=null;},
    onError:function(){lonBakeJob=null;}});
  return lonBackdrop;
}
function freeLondonBackdrop(){
  if(lonBakeJob){lonBakeJob.cancelled=true;lonBakeJob=null;}
  if(lonBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(lonBackdrop.canvas);
    lonBackdrop=null;lonBakeStats=newBakeStats();
  }
}
function drawLondonBackdrop(){
  if(!isLondonTheme()){freeLondonBackdrop();return false;}
  var bd=lonBackdrop||scheduleLondonBackdrop();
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

/* ---- gameplay ground: Thames + bridges, garden squares,
   Piccadilly/Oxford Circus dressing, theatre marquees.
   Crisp over the backdrop. Render-only. ---- */
function drawLondonGround(sc){
  if(!isLondonTheme()||sc<0.35)return; /* to9-intro: continuous shoreDetail entry */
  ctx.save();
  ctx.globalAlpha=topviewLod(sc).shoreDetail; /* to9-intro: no 0.55 floor pop */
  /* Thames crisp: water, embankment walls, lamp string */
  if(lonVisible(0,-980,1900)){
    lonPolyWorld(lonThamesPts(92),"rgba(23,56,74,.97)",
      "rgba(210,200,175,.6)",Math.max(1,1.8*sc));
    lonPolyWorld(lonThamesPts(80),"rgba(29,74,94,.95)",null);
    [88,-88].forEach(function(off){
      lonLineWorld(lonCurve(LON.thames,14).map(function(p){
        return [p[0],p[1]+off];}),
        "rgba(255,214,150,.55)",Math.max(1,1.6*sc),
        [3*sc,14*sc]);
    });
    var pulse=0.7+0.3*Math.sin(performance.now()/1100);
    for(var bs=0;bs<9;bs++){
      var bx=-1250+bs*300+detailHash(bs,7)*90;
      var by=lonThamesY(bx)+(bs%2?34:-30);
      if(!lonVisible(bx,by,320))continue;
      lonRectWorld(bx,by,54,11,0.05,"#d8dee4",
        "rgba(30,50,66,.7)",Math.max(1,sc));
      lonRectWorld(bx-8,by,26,7,0.05,"#8a4a3c",null);
      var s=toScreen(bx+34,by);
      ctx.strokeStyle="rgba(200,232,248,"+(0.5*pulse)+")";
      ctx.lineWidth=Math.max(1,1.6*sc);ctx.lineCap="round";
      ctx.beginPath();
      ctx.arc(s[0],s[1],16*sc*pulse,Math.PI*1.15,Math.PI*1.85);
      ctx.stroke();
    }
    LON.bridges.forEach(function(bx2){
      if(!lonVisible(bx2,lonThamesY(bx2),420))return;
      var cy=lonThamesY(bx2);
      lonRectWorld(bx2,cy,30,232,0,"#4a4d52",
        "rgba(220,210,185,.6)",Math.max(1,1.4*sc));
      lonRectWorld(bx2,cy,17,232,0,"#33363a",null);
      [-1,1].forEach(function(sd){
        lonLineWorld([[bx2+sd*11,cy-112],[bx2+sd*11,cy+112]],
          "rgba(255,224,170,.75)",Math.max(1,1.4*sc),
          [2.4*sc,9*sc]);
      });
    });
  }
  /* garden squares: lawn, paths, railings, plane trees */
  LON.squares.forEach(function(sq,si){
    if(!lonVisible(sq.x,sq.y,420))return;
    lonPolyWorld(lonBlobPts(sq,71+si*9),
      "rgba(46,100,56,.96)","rgba(18,22,26,.95)",
      Math.max(1.4,2.6*sc));
    lonLineWorld([[sq.x-sq.rx*0.85,sq.y],[sq.x+sq.rx*0.85,sq.y]],
      "rgba(214,202,172,.85)",Math.max(1.4,4.6*sc));
    lonLineWorld([[sq.x,sq.y-sq.ry*0.85],[sq.x,sq.y+sq.ry*0.85]],
      "rgba(214,202,172,.85)",Math.max(1.4,4.6*sc));
    for(var t=0;t<10;t++){
      var ta=t/10*Math.PI*2+si;
      lonPlaneTree(sq.x+Math.cos(ta)*sq.rx*0.68,
        sq.y+Math.sin(ta)*sq.ry*0.68,sc,si*31+t*7);
    }
    var cs=toScreen(sq.x,sq.y);
    ctx.fillStyle="#cfc6b2";
    ctx.beginPath();ctx.arc(cs[0],cs[1],
      Math.max(2,5*sc),0,7);ctx.fill();
    ctx.strokeStyle="rgba(60,54,44,.85)";
    ctx.lineWidth=Math.max(1,1.2*sc);ctx.stroke();
  });
  /* Piccadilly Circus: curved quadrant facade + generic lit
     panels (no brand copy), Eros-type fountain plinth */
  var pc=LON.piccadillyCircus;
  if(lonVisible(pc.x,pc.y,520)){
    var ps=toScreen(pc.x,pc.y);
    var cols=["#ff4081","#00e5ff","#ffea00","#69f0ae","#ff9100"];
    for(var qi=0;qi<5;qi++){
      var qa=-2.5+qi*0.42;
      var qx=ps[0]+Math.cos(qa)*64*sc,qy=ps[1]+Math.sin(qa)*64*sc;
      ctx.save();ctx.translate(qx,qy);ctx.rotate(qa+Math.PI/2);
      ctx.fillStyle="#2a2e36";
      roundRect(-17*sc,-11*sc,34*sc,22*sc,3*sc);ctx.fill();
      ctx.fillStyle=cols[qi];ctx.globalAlpha=0.82;
      roundRect(-14*sc,-8*sc,28*sc,16*sc,2*sc);ctx.fill();
      ctx.globalAlpha=1;
      ctx.fillStyle="rgba(255,255,255,.75)";
      for(var bd=0;bd<4;bd++)
        ctx.fillRect((-11+bd*6)*sc,-5*sc,3.4*sc,10*sc);
      ctx.restore();
    }
    ctx.fillStyle="#cfd8e0";
    ctx.beginPath();ctx.arc(ps[0],ps[1],Math.max(2.4,6*sc),0,7);
    ctx.fill();
    ctx.strokeStyle="rgba(90,110,130,.9)";
    ctx.lineWidth=Math.max(1,1.4*sc);ctx.stroke();
    ctx.strokeStyle="rgba(240,220,170,.95)";
    ctx.lineWidth=Math.max(1.4,2*sc);ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(ps[0],ps[1]);
    ctx.lineTo(ps[0]+7*sc,ps[1]-11*sc);ctx.stroke();
  }
  /* Oxford Circus: diagonal crossing stripes */
  var oc=LON.oxfordCircus;
  if(lonVisible(oc.x,oc.y,460)&&sc>0.8){
    [[-1,-1],[1,1],[-1,1],[1,-1]].forEach(function(q){
      lonLineWorld([[oc.x+q[0]*34,oc.y+q[1]*26],
        [oc.x-q[0]*34,oc.y-q[1]*26]],
        "rgba(240,244,250,.5)",Math.max(1.4,3.4*sc),
        [5*sc,4*sc]);
    });
  }
  ctx.restore();
}

/* ---- landmark scene (true form, true site, opaque, no labels).
   Exaggeration taper: u floor 0.52 at intro scale so the clock
   tower / wheel / twin towers read in the hold, cap 1.35 at
   gameplay (Chennai round-2 lesson). ---- */
function lonLean(h,sc){
  return typeof extrudeShiftForHeight==="function"?
    extrudeShiftForHeight(h,sc):[0,-Math.min(56,h*0.12*sc)];
}
function drawLondonScene(sc){
  if(!isLondonTheme())return;
  var u=Math.min(1.35,Math.max(0.52,sc*2.4));
  /* palace frontage + Victoria tower */
  if(lonVisible(LON.palace.x,LON.palace.y,900)){
    /* Palace in plan: pitched roof ridges, courtyard gaps,
       pinnacle rows on both eaves, buttress teeth to the river */
    lonRectWorld(LON.palace.x,LON.palace.y,306,48,0.03,
      "#8a7a5c","rgba(245,225,175,.85)",Math.max(1.2,2*sc));
    lonRectWorld(LON.palace.x,LON.palace.y+9,288,27,0.03,
      "#a8936c",null);
    lonLineWorld([[LON.palace.x-146,LON.palace.y+9],
      [LON.palace.x+146,LON.palace.y+9]],
      "rgba(70,58,40,.85)",Math.max(1.2,2.2*sc)); /* ridge */
    [-96,-32,32,96].forEach(function(off){ /* courtyards */
      lonRectWorld(LON.palace.x+off,LON.palace.y+9,34,17,0.03,
        "rgba(64,72,60,.92)","rgba(245,225,175,.55)",
        Math.max(1,1.3*sc));
    });
    for(var pn=0;pn<12;pn++){
      [26,-8].forEach(function(dy){
        var pp=toScreen(LON.palace.x-132+pn*24,LON.palace.y+dy);
        ctx.fillStyle="#e3cf9e";ctx.beginPath();
        ctx.arc(pp[0],pp[1],Math.max(1.6,3.4*u),0,7);ctx.fill();
      });
      lonRectWorld(LON.palace.x-132+pn*24,LON.palace.y-26,7,10,
        0.03,"#7d6c50",null); /* river buttresses */
    }
    drawLandmarkLabel(LON.palace.x,LON.palace.y,"WESTMINSTER",sc,40);
    lonRectWorld(LON.victoriaTower.x,LON.victoriaTower.y,48,48,
      0.03,"#7d6c50","rgba(245,225,175,.9)",Math.max(1.2,2*sc));
    var vs=toScreen(LON.victoriaTower.x,LON.victoriaTower.y);
    ctx.fillStyle="#f0e2b8";ctx.beginPath();
    ctx.arc(vs[0],vs[1],Math.max(2.4,6*u),0,7);ctx.fill();
  }
  /* generic clock tower: buttressed square shaft, clock disc
     with hands, spire cap. Form only, no copied detail. */
  if(lonVisible(LON.clockTower.x,LON.clockTower.y,900)){
    var ct=LON.clockTower,cs=toScreen(ct.x,ct.y);
    var lean=lonLean(ct.h,sc);
    ctx.fillStyle="rgba(0,0,0,.34)";
    ctx.beginPath();
    ctx.ellipse(cs[0]+24*u,cs[1]+22*u,42*u,13*u,0.65,0,7);
    ctx.fill();
    var tx=cs[0]+lean[0]*0.45,ty=cs[1]+lean[1]*0.45;
    ctx.save();ctx.translate(tx,ty);ctx.rotate(camPhi);
    ctx.fillStyle="#6e5f48";
    ctx.strokeStyle="rgba(245,225,175,.95)";
    ctx.lineWidth=Math.max(1.6,2.6*u);
    /* proportionate shaft plan (~36px at district, was 73px) */
    roundRect(-18*u,-18*u,36*u,36*u,3*u);ctx.fill();ctx.stroke();
    ctx.fillStyle="#8a7a5c";
    roundRect(-13*u,-13*u,26*u,26*u,2*u);ctx.fill();
    [[-18,-18],[18,-18],[-18,18],[18,18]].forEach(function(q){
      ctx.fillStyle="#5c4f3a";ctx.beginPath();
      ctx.arc(q[0]*u,q[1]*u,4.4*u,0,7);ctx.fill();
      ctx.strokeStyle="rgba(245,225,175,.8)";
      ctx.lineWidth=Math.max(1,1.4*u);ctx.stroke();
    });
    /* spire: pyramid facets to a finial */
    ctx.fillStyle="rgba(52,58,66,.95)";
    ctx.beginPath();
    ctx.moveTo(-11*u,-11*u);ctx.lineTo(11*u,-11*u);
    ctx.lineTo(0,0);ctx.closePath();ctx.fill();
    ctx.fillStyle="rgba(90,102,114,.9)";
    ctx.beginPath();
    ctx.moveTo(11*u,-11*u);ctx.lineTo(11*u,11*u);
    ctx.lineTo(0,0);ctx.closePath();ctx.fill();
    /* clock disc over the spire base: white face, black hands */
    ctx.fillStyle="#f7f1de";ctx.beginPath();
    ctx.arc(0,0,10.5*u,0,7);ctx.fill();
    ctx.strokeStyle="#4a3f2c";ctx.lineWidth=Math.max(1.8,2.8*u);
    ctx.stroke();
    for(var tk=0;tk<12;tk++){
      var ta2=tk/12*Math.PI*2;
      ctx.strokeStyle="#4a3f2c";ctx.lineWidth=Math.max(1,1.5*u);
      ctx.beginPath();
      ctx.moveTo(Math.cos(ta2)*8.2*u,Math.sin(ta2)*8.2*u);
      ctx.lineTo(Math.cos(ta2)*9.6*u,Math.sin(ta2)*9.6*u);
      ctx.stroke();
    }
    ctx.strokeStyle="#241e14";ctx.lineCap="round";
    ctx.lineWidth=Math.max(1.8,2.8*u);ctx.beginPath();
    ctx.moveTo(0,0);ctx.lineTo(0,-7*u);ctx.stroke();
    ctx.lineWidth=Math.max(1.4,2*u);ctx.beginPath();
    ctx.moveTo(0,0);ctx.lineTo(5*u,2.4*u);ctx.stroke();
    ctx.fillStyle="#241e14";ctx.beginPath();
    ctx.arc(0,0,2.2*u,0,7);ctx.fill();
    ctx.restore();
  }
  /* observation wheel upright, capsules on the rim: the one
     wheel convention (Seattle Great Wheel + Vegas wheel are
     face-on; round-03 P1 standardises the Eye to match, tall-
     landmark form like the towers). A-frame feet on the bank,
     boarding platform. Was: plan ellipse with capsule dots
     computed axis-aligned while the rim rotated with camPhi,
     so capsules detached into two rows over the bridge. */
  if(lonVisible(LON.eye.x,LON.eye.y,950)){
    var ey=LON.eye,es=toScreen(ey.x,ey.y);
    var el=lonLean(ey.h,sc);
    ctx.fillStyle="rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(es[0]+16*u,es[1]+20*u,46*u,12*u,0.65,0,7);
    ctx.fill();
    var ex=es[0]+el[0]*0.3,eyy=es[1]+el[1]*0.3;
    var rot=performance.now()/34000;
    /* boarding platform on the bank */
    ctx.save();ctx.translate(es[0],es[1]+30*u);ctx.rotate(camPhi);
    ctx.fillStyle="rgba(90,104,116,.95)";
    ctx.beginPath();ctx.roundRect(-34*u,-8*u,68*u,16*u,6*u);ctx.fill();
    ctx.strokeStyle="rgba(210,228,240,.8)";
    ctx.lineWidth=Math.max(1,1.4*u);ctx.stroke();
    ctx.restore();
    /* A-frame legs hub -> bank feet */
    ctx.strokeStyle="rgba(210,228,240,.95)";
    ctx.lineWidth=Math.max(2,3.2*u);ctx.lineCap="round";
    ctx.beginPath();
    ctx.moveTo(ex,eyy);ctx.lineTo(es[0]-36*u,es[1]+34*u);
    ctx.moveTo(ex,eyy);ctx.lineTo(es[0]+40*u,es[1]+34*u);
    ctx.stroke();
    /* rim circle + spokes, capsules ON the rim */
    var eyeR=40*u;
    ctx.strokeStyle="rgba(175,228,255,.4)";
    ctx.lineWidth=Math.max(1,1.5*u);ctx.beginPath();
    ctx.arc(ex,eyy,eyeR*0.84,0,7);ctx.stroke();
    for(var wsp=0;wsp<12;wsp++){
      var wa=wsp/12*Math.PI*2+rot;
      var px=ex+Math.cos(wa)*eyeR,py=eyy+Math.sin(wa)*eyeR;
      ctx.strokeStyle="rgba(175,228,255,.5)";
      ctx.lineWidth=Math.max(1,1.6*u);ctx.beginPath();
      ctx.moveTo(ex,eyy);ctx.lineTo(px,py);ctx.stroke();
    }
    ctx.strokeStyle="rgba(175,228,255,.98)";
    ctx.lineWidth=Math.max(2,3.4*u);ctx.beginPath();
    ctx.arc(ex,eyy,eyeR,0,7);ctx.stroke();
    for(var wsp2=0;wsp2<12;wsp2++){
      var wa2=wsp2/12*Math.PI*2+rot;
      var px2=ex+Math.cos(wa2)*eyeR,py2=eyy+Math.sin(wa2)*eyeR;
      ctx.fillStyle="#eaf6fc";ctx.beginPath();
      ctx.ellipse(px2,py2,5.4*u,4.2*u,0,0,7);ctx.fill();
      ctx.strokeStyle="#7cc4e8";
      ctx.lineWidth=Math.max(1,1.3*u);ctx.stroke();
    }
    ctx.fillStyle="#dfe9f2";ctx.beginPath();
    ctx.arc(ex,eyy,6*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(140,190,220,.9)";
    ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
    drawLandmarkLabel(ey.x,ey.y,"LONDON EYE",sc,72);
  }
  /* twin-tower bridge: towers, high walkways, chains, decks */
  if(lonVisible(LON.towerBridge.x,LON.towerBridge.y,950)){
    var tb=LON.towerBridge;
    [-1,1].forEach(function(sd){
      gChain(sd);
    });
    function gChain(sd){
      var pts1=[],pts2=[];
      for(var i=0;i<=10;i++){
        var f=i/10;
        var sag=Math.sin(f*Math.PI)*34;
        pts1.push([tb.x-16-sag,tb.y+sd*(80+f*140)]);
        pts2.push([tb.x+16+sag,tb.y+sd*(80+f*140)]);
      }
      lonLineWorld(pts1,"rgba(195,220,235,.85)",
        Math.max(1.6,2.8*u));
      lonLineWorld(pts2,"rgba(195,220,235,.85)",
        Math.max(1.6,2.8*u));
    }
    lonRectWorld(tb.x,tb.y,32,300,0,"#3c4046",
      "rgba(220,235,245,.5)",Math.max(1,1.6*sc));
    [-14,14].forEach(function(dx){
      lonRectWorld(tb.x+dx,tb.y,12,158,0,"#aebfca",
        "rgba(70,90,105,.85)",Math.max(1,1.4*sc));
    });
    [-80,80].forEach(function(dy){
      var ts=toScreen(tb.x,tb.y+dy);
      ctx.save();ctx.translate(ts[0],ts[1]);ctx.rotate(camPhi);
      ctx.fillStyle="#7d8a94";
      ctx.strokeStyle="rgba(225,240,248,.95)";
      ctx.lineWidth=Math.max(1.6,2.4*u);
      roundRect(-25*u,-25*u,50*u,50*u,4*u);ctx.fill();ctx.stroke();
      ctx.fillStyle="#93a5b2";
      roundRect(-16*u,-16*u,32*u,32*u,3*u);ctx.fill();
      [[-25,-25],[25,-25],[-25,25],[25,25]].forEach(function(q){
        ctx.fillStyle="#5c6a74";ctx.beginPath();
        ctx.arc(q[0]*u,q[1]*u,6*u,0,7);ctx.fill();
        ctx.strokeStyle="rgba(225,240,248,.8)";
        ctx.lineWidth=Math.max(1,1.3*u);ctx.stroke();
      });
      /* pointed cap facets + finial */
      ctx.fillStyle="rgba(70,84,96,.95)";
      ctx.beginPath();ctx.moveTo(-14*u,-14*u);
      ctx.lineTo(14*u,-14*u);ctx.lineTo(0,0);ctx.closePath();
      ctx.fill();
      ctx.fillStyle="rgba(120,140,154,.9)";
      ctx.beginPath();ctx.moveTo(14*u,-14*u);
      ctx.lineTo(14*u,14*u);ctx.lineTo(0,0);ctx.closePath();
      ctx.fill();
      ctx.fillStyle="#eef4f8";ctx.beginPath();
      ctx.arc(0,0,3.4*u,0,7);ctx.fill();
      ctx.restore();
    });
  }
  /* domed cathedral + tapered shard + palace/column/BT */
  if(lonVisible(LON.stPauls.x,LON.stPauls.y,850)){
    var sp=LON.stPauls,ss=toScreen(sp.x,sp.y);
    lonRectWorld(sp.x,sp.y,196,54,0.05,"#9a958a",
      "rgba(238,233,218,.75)",Math.max(1.2,1.8*sc));
    lonRectWorld(sp.x-60,sp.y,74,90,0.05,"#a8a296",null);
    [-32,32].forEach(function(dy){
      lonRectWorld(sp.x-106,sp.y+dy,32,32,0.05,"#8a857a",
        "rgba(238,233,218,.8)",Math.max(1,1.4*sc));
    });
    ctx.fillStyle="#5c6a72";ctx.beginPath();
    ctx.arc(ss[0]+8*u,ss[1],40*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(238,243,248,.95)";
    ctx.lineWidth=Math.max(1.8,2.6*u);ctx.stroke();
    ctx.fillStyle="#71828c";ctx.beginPath();
    ctx.arc(ss[0]+2*u,ss[1]-7*u,27*u,0,7);ctx.fill();
    ctx.fillStyle="#d8dee2";ctx.beginPath();
    ctx.arc(ss[0]+8*u,ss[1],10*u,0,7);ctx.fill();
    ctx.fillStyle="#f5e9c8";ctx.beginPath();
    ctx.arc(ss[0]+8*u,ss[1],3.8*u,0,7);ctx.fill();
  }
  if(lonVisible(LON.shard.x,LON.shard.y,850)){
    var sh=LON.shard;
    lonPolyWorld([[sh.x-56,sh.y-62],[sh.x+62,sh.y-42],
      [sh.x+6,sh.y+78]],"#7e97a8","rgba(224,242,252,.9)",
      Math.max(1.4,2.2*sc));
    lonPolyWorld([[sh.x+6,sh.y+78],[sh.x+6,sh.y-50],
      [sh.x-56,sh.y-62]],"rgba(214,238,250,.38)",null);
    lonLineWorld([[sh.x+6,sh.y+78],[sh.x+34,sh.y-46]],
      "rgba(224,242,252,.7)",Math.max(1.2,1.8*u));
    var shs=toScreen(sh.x+6,sh.y+62);
    ctx.fillStyle="#fff6da";ctx.beginPath();
    ctx.arc(shs[0],shs[1],Math.max(2,3.6*u),0,7);ctx.fill();
  }
  if(lonVisible(LON.buckingham.x,LON.buckingham.y,850)){
    var bk=LON.buckingham;
    lonRectWorld(bk.x,bk.y,256,60,-0.08,"#a89a82",
      "rgba(242,234,212,.8)",Math.max(1.2,1.8*sc));
    lonRectWorld(bk.x-132,bk.y+36,60,124,-0.08,"#9a8c74",null);
    lonRectWorld(bk.x+132,bk.y+36,60,124,-0.08,"#9a8c74",null);
    var ms=toScreen(bk.x+190,bk.y+18);
    ctx.fillStyle="#d8cfb8";ctx.beginPath();
    ctx.arc(ms[0],ms[1],Math.max(3,9*u),0,7);ctx.fill();
    ctx.fillStyle="#f5e9c8";ctx.beginPath();
    ctx.arc(ms[0],ms[1],Math.max(1.8,3.4*u),0,7);ctx.fill();
  }
  if(lonVisible(LON.trafalgar.x,LON.trafalgar.y,700)){
    var tf=toScreen(LON.trafalgar.x,LON.trafalgar.y);
    ctx.fillStyle="#8a929c";ctx.beginPath();
    ctx.arc(tf[0],tf[1],Math.max(4,15*u),0,7);ctx.fill();
    ctx.strokeStyle="rgba(232,240,247,.8)";
    ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
    ctx.fillStyle="#d3dce4";ctx.beginPath();
    ctx.arc(tf[0],tf[1],Math.max(2.4,6*u),0,7);ctx.fill();
    ctx.fillStyle="#fff6da";ctx.beginPath();
    ctx.arc(tf[0],tf[1],Math.max(1.6,2.6*u),0,7);ctx.fill();
  }
  if(lonVisible(LON.btTower.x,LON.btTower.y,750)){
    var bt=toScreen(LON.btTower.x,LON.btTower.y);
    ctx.fillStyle="#7a8894";ctx.beginPath();
    ctx.arc(bt[0],bt[1],Math.max(4,17*u),0,7);ctx.fill();
    ctx.strokeStyle="rgba(228,240,250,.9)";
    ctx.lineWidth=Math.max(1.4,2*u);ctx.stroke();
    ctx.fillStyle="#9db0bd";ctx.beginPath();
    ctx.arc(bt[0]-4*u,bt[1]-5*u,Math.max(2.6,10*u),0,7);ctx.fill();
    ctx.strokeStyle="#eef4f8";ctx.lineWidth=Math.max(1.4,2*u);
    ctx.lineCap="round";ctx.beginPath();
    ctx.moveTo(bt[0],bt[1]);ctx.lineTo(bt[0],bt[1]-24*u);
    ctx.stroke();
  }
  /* theatre marquees from culture POIs (Shaftesbury Ave) */
  if(sc>0.9&&currentMap&&currentMap.details&&
     currentMap.details.pois){
    var mcols=["#ff4081","#ffea00","#00e5ff","#ff9100"];
    currentMap.details.pois.forEach(function(poi,pi){
      if(poi[2]!=="culture"||pi%4)return;
      if(!lonVisible(poi[0],poi[1],300))return;
      var s=toScreen(poi[0],poi[1]);
      ctx.save();ctx.translate(s[0],s[1]);
      ctx.rotate(camPhi-0.3);
      var mw=Math.min(30,11*sc),mh=Math.min(11,4.2*sc);
      ctx.fillStyle="#241a20";
      roundRect(-mw/2,-mh/2,mw,mh,2);ctx.fill();
      ctx.strokeStyle=mcols[pi%mcols.length];
      ctx.lineWidth=1.4;
      roundRect(-mw/2,-mh/2,mw,mh,2);ctx.stroke();
      ctx.fillStyle="#fff3d6";
      for(var b=0;b<5;b++){
        ctx.beginPath();
        ctx.arc(-mw/2+4+b*(mw-8)/4,0,1.1,0,7);
        ctx.fill();
      }
      ctx.restore();
    });
  }
}

/* ---- transit: red double-decker, ambient black cab, white
   van. Render-only, left-hand lane offset. Rotation camPhi-ang. */
function lonRoutePoints(street){
  var pts=[];
  EDGES.forEach(function(e){
    if(e.name!==street)return;
    pts.push(NODES[e.a]);pts.push(NODES[e.b]);
  });
  var spanX=0,spanY=0;
  pts.forEach(function(p){
    spanX=Math.max(spanX,Math.abs(p.x-(pts[0]?pts[0].x:0)));
    spanY=Math.max(spanY,Math.abs(p.y-(pts[0]?pts[0].y:0)));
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
function lonPointAlong(rawPts,dist){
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
function lonFadeNear(x,y){
  if(!G||!G.player)return 0.96;
  var pd=Math.hypot(x-G.player.x,y-G.player.y);
  return pd<46?0.22+0.74*Math.max(0,(pd-24)/22):0.96;
}
/* left-hand traffic: offset to the left of travel direction */
function lonLanePos(pos,ang,off){
  return {x:pos.x-Math.sin(ang)*off,y:pos.y+Math.cos(ang)*off};
}
function drawLondonBus(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=lonFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.42)";
  ctx.beginPath();ctx.ellipse(3,5,21,6.4,0,0,7);ctx.fill();
  /* generic red double-decker: two window decks, white roof
     band, route board, no operator livery copy */
  ctx.fillStyle="#b91c1c";
  roundRect(-19,-5.6,38,11.2,2.6);ctx.fill();
  ctx.strokeStyle="rgba(60,8,8,.85)";ctx.lineWidth=0.8;
  roundRect(-19,-5.6,38,11.2,2.6);ctx.stroke();
  ctx.fillStyle="#f3f4f6";
  roundRect(-17.5,-3.6,35,7.2,1.8);ctx.fill();
  ctx.fillStyle="rgba(24,38,52,.94)"; /* upper deck glass */
  ctx.fillRect(-16,-5,30,2.1);
  ctx.fillRect(-16,2.9,30,2.1);
  ctx.fillStyle="#b91c1c"; /* between-decks band + stair tower */
  ctx.fillRect(-16,-2.9,30,5.8);
  ctx.fillStyle="rgba(24,38,52,.9)"; /* lower deck glass */
  ctx.fillRect(-15,-1.9,24,1.5);
  ctx.fillRect(-15,0.5,24,1.5);
  ctx.fillStyle="#d42a24"; /* red roof between glass decks */
  roundRect(-13,-2.6,24,5.2,1.6);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.85)";
  ctx.fillRect(-12,-0.7,22,1.4);
  ctx.fillStyle="#111827"; /* destination board */
  ctx.fillRect(15.2,-3.8,3.4,7.6);
  ctx.fillStyle="#facc15";
  ctx.fillRect(15.8,-2.6,2.2,5.2);
  ctx.fillStyle="#fff7cc";
  ctx.beginPath();ctx.arc(18.6,-3.4,0.95,0,7);
  ctx.arc(18.6,3.4,0.95,0,7);ctx.fill();
  ctx.fillStyle="#facc15"; /* yellow rear plate */
  ctx.fillRect(-19.4,-2,1.4,4);
  ctx.restore();
}
function drawLondonAmbientCab(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=lonFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.4)";
  ctx.beginPath();ctx.ellipse(2.4,3.8,11,4.6,0,0,7);ctx.fill();
  ctx.fillStyle="#111111";
  roundRect(-10,-4.4,20,8.8,3);ctx.fill();
  ctx.strokeStyle="rgba(220,232,248,.7)";ctx.lineWidth=0.7;
  roundRect(-10,-4.4,20,8.8,3);ctx.stroke();
  ctx.fillStyle="#263445";
  roundRect(-5.5,-3.6,10,7.2,2.4);ctx.fill();
  ctx.fillStyle="#111111";
  roundRect(-4,-2.9,7.4,5.8,1.8);ctx.fill();
  ctx.fillStyle="#ffb020"; /* lit TAXI sign */
  roundRect(1.6,-2.2,4.6,4.4,1);ctx.fill();
  ctx.fillStyle="#111827";ctx.font="900 2.9px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("TAXI",3.9,0.1);
  ctx.fillStyle="#fff6d8";
  ctx.beginPath();ctx.arc(9.2,-2.9,1.15,0,7);
  ctx.arc(9.2,2.9,1.15,0,7);ctx.fill();
  ctx.fillStyle="#facc15"; /* yellow rear plate */
  ctx.fillRect(-10.5,-1.9,1.3,3.8);
  ctx.restore();
}
function drawLondonTransit(sc,nowMs){
  if(!isLondonTheme()||sc<0.5||typeof EDGES==="undefined")return;
  var t=(nowMs||performance.now())/1000;
  var oxford=lonRoutePoints("Oxford Street");
  if(oxford.length>1){
    var p1=lonPointAlong(oxford,140+t*9);
    var q1=lonLanePos(p1,p1.ang,5.2);
    if(lonVisible(q1.x,q1.y,300))
      drawLondonBus(q1.x,q1.y,p1.ang,sc);
    var p1b=lonPointAlong(oxford,520-t*9);
    var ang1b=p1b.ang+Math.PI;
    var q1b=lonLanePos(p1b,ang1b,5.2);
    if(lonVisible(q1b.x,q1b.y,300))
      drawLondonBus(q1b.x,q1b.y,ang1b,sc);
  }
  var picc=lonRoutePoints("Piccadilly");
  if(picc.length>1){
    var p2=lonPointAlong(picc,90+t*8);
    var q2=lonLanePos(p2,p2.ang,5.2);
    if(lonVisible(q2.x,q2.y,300))
      drawLondonBus(q2.x,q2.y,p2.ang,sc);
  }
  var regent=lonRoutePoints("Regent Street");
  if(regent.length>1){
    var p3=lonPointAlong(regent,200+t*11);
    var q3=lonLanePos(p3,p3.ang,4.8);
    if(lonVisible(q3.x,q3.y,280))
      drawLondonAmbientCab(q3.x,q3.y,p3.ang,sc);
    var p3b=lonPointAlong(regent,640-t*10);
    var ang3b=p3b.ang+Math.PI;
    var q3b=lonLanePos(p3b,ang3b,4.8);
    if(lonVisible(q3b.x,q3b.y,280))
      drawLondonAmbientCab(q3b.x,q3b.y,ang3b,sc);
  }
  var dean=lonRoutePoints("Dean Street");
  if(dean.length>1){
    var p4=lonPointAlong(dean,120+t*7);
    var q4=lonLanePos(p4,p4.ang,4.6);
    if(lonVisible(q4.x,q4.y,280)){
      var s=toScreen(q4.x,q4.y);
      ctx.save();ctx.globalAlpha=lonFadeNear(q4.x,q4.y);
      ctx.translate(s[0],s[1]);ctx.rotate(camPhi-p4.ang);
      ctx.scale(sc,sc);
      ctx.fillStyle="rgba(0,0,0,.4)";
      ctx.beginPath();ctx.ellipse(2.6,3.8,12,4.8,0,0,7);ctx.fill();
      ctx.fillStyle="#e8eaed"; /* white van, Soho delivery */
      roundRect(-11,-4.4,22,8.8,2);ctx.fill();
      ctx.fillStyle="#c9ced6";
      roundRect(-10,-3.6,13,7.2,1.4);ctx.fill();
      ctx.fillStyle="#263445";
      roundRect(4.4,-3.7,5.4,7.4,1.6);ctx.fill();
      ctx.fillStyle="#facc15";
      ctx.fillRect(-11.5,-1.9,1.3,3.8);
      ctx.restore();
    }
  }
}

/* ---- UK markings (Highway Code): replaces the shared Seattle
   paint for London (double-yellow centre + continental bars +
   right-lane stop line are all wrong here). Zebra + zig-zags,
   yellow box, double yellow/red kerbs, bus/cycle lanes, ASL,
   give-way, left-lane stop lines, 20 roundels. ---- */
function drawLondonMarkings(sc,viewR){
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
    var red=LON.redRoutes.indexOf(e.name)>=0;
    var bus=LON.busStreets.indexOf(e.name)>=0;
    /* centre: white hazard dashes (never double yellow) */
    if(!ONEWAY[e.i]){
      ctx.strokeStyle="rgba(240,244,250,.42)";
      ctx.lineWidth=Math.max(1,0.55*sc);ctx.lineCap="butt";
      ctx.setLineDash([5*sc,6*sc]);ctx.beginPath();
      var s1=toScreen(a.x+ux*18,a.y+uy*18);
      var s2=toScreen(b.x-ux*18,b.y-uy*18);
      ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);ctx.stroke();
      ctx.setLineDash([]);
    }
    /* kerb lines: double red on red routes, double yellow
       elsewhere (no waiting), both sides */
    [-1,1].forEach(function(sd){
      [0.7,1.7].forEach(function(inset){
        var off=sd*(dims.casing/2-inset);
        groundLine(a.x+ux*15+px*off,a.y+uy*15+py*off,
          b.x-ux*15+px*off,b.y-uy*15+py*off,
          red?"rgba(220,50,45,.5)":"rgba(250,204,21,.34)",
          Math.max(1,0.62*sc));
      });
    });
    /* bus lane: thick white line + BUS LANE legend, left side
       of each travel direction on bus streets */
    if(bus&&e.len>90){
      [1,-1].forEach(function(sd){
        var off2=sd*(dims.edge-3.4);
        groundLine(a.x+ux*20+px*off2,a.y+uy*20+py*off2,
          b.x-ux*20+px*off2,b.y-uy*20+py*off2,
          "rgba(240,244,250,.55)",Math.max(1.4,0.9*sc));
      });
      if(e.i%2===0){
        var cx=a.x+ux*e.len*0.5-px*(dims.edge-1.7);
        var cy=a.y+uy*e.len*0.5-py*(dims.edge-1.7);
        var sp=toScreen(cx,cy);
        var rot=camPhi-Math.atan2(uy,ux);
        while(rot>Math.PI/2)rot-=Math.PI;
        while(rot<=-Math.PI/2)rot+=Math.PI;
        ctx.save();ctx.translate(sp[0],sp[1]);ctx.rotate(rot);
        ctx.fillStyle="rgba(244,248,252,.6)";
        ctx.font="900 "+Math.min(10.5,Math.max(8,3.6*sc))+
          "px system-ui";
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText("BUS LANE",0,0);
        ctx.restore();
      }
    }
    /* cycle lane on majors: green band + white edge line */
    if(e.roadClass==="major"&&!bus&&e.len>80){
      [1,-1].forEach(function(sd){
        var off3=sd*(dims.edge-1.8);
        groundLine(a.x+ux*18+px*off3,a.y+uy*18+py*off3,
          b.x-ux*18+px*off3,b.y-uy*18+py*off3,
          "rgba(46,140,80,.4)",Math.max(1.6,2.6*sc));
      });
    }
    /* direction arrows on one-way streets, left lane */
    if(ONEWAY[e.i]){
      var dir=ONEWAY[e.i],avx=ux*dir,avy=uy*dir;
      var rx=-avy,ry=avx; /* left of travel */
      var lane=dims.laneOff*0.9;
      for(var d=38;d<e.len-26;d+=60){
        groundArrow(a.x+ux*d+rx*lane,a.y+uy*d+ry*lane,
          Math.atan2(avy,avx),8.5,null);
      }
    }
    /* 20 roundel road marking, rationed */
    if(e.roadClass==="minor"&&e.i%7===3&&e.len>90){
      var mx=a.x+ux*e.len*0.5,my=a.y+uy*e.len*0.5;
      var ms=toScreen(mx,my);
      ctx.save();ctx.translate(ms[0],ms[1]);
      ctx.rotate(camPhi-Math.atan2(uy,ux));
      ctx.strokeStyle="rgba(220,50,45,.75)";
      ctx.lineWidth=Math.max(1.6,1.1*sc);ctx.beginPath();
      ctx.arc(0,0,4.6*sc,0,7);ctx.stroke();
      ctx.fillStyle="rgba(244,248,252,.8)";
      ctx.font="900 "+(4.6*sc)+"px system-ui";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText("20",0,0.4*sc);
      ctx.restore();
    }
  });
  /* junctions: yellow box, zebra/give-way/stop by control */
  f.junctions.forEach(function(j){
    if(j.deg<3||!visible(j.x,j.y,70))return;
    var hasMajor=j.arms.some(function(a){return a.cls==="major";});
    if(j.signalised&&hasMajor&&j.deg>=4){
      var a0=j.arms.filter(function(a){return a.axis===0;})[0];
      var a1=j.arms.filter(function(a){return a.axis===1;})[0];
      if(a0&&a1){
        var box=[[11,9],[11,-9],[-11,-9],[-11,9]].map(
        function(o){
          return [j.x+a0.ux*o[0]+a1.ux*o[1],
            j.y+a0.uy*o[0]+a1.uy*o[1]];
        });
        ctx.save();ctx.beginPath();
        box.forEach(function(pt,i){
          var s=toScreen(pt[0],pt[1]);
          if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
        });
        ctx.closePath();ctx.clip();
        ctx.strokeStyle="rgba(250,204,21,.34)";
        ctx.lineWidth=Math.max(1,0.75*sc);
        for(var hd=-22;hd<=22;hd+=4.4){
          var h1=toScreen(j.x+a0.ux*hd-a1.ux*16,
            j.y+a0.uy*hd-a1.uy*16);
          var h2=toScreen(j.x+a0.ux*(hd+16)+a1.ux*16,
            j.y+a0.uy*(hd+16)+a1.uy*16);
          ctx.beginPath();ctx.moveTo(h1[0],h1[1]);
          ctx.lineTo(h2[0],h2[1]);ctx.stroke();
          var h3=toScreen(j.x+a0.ux*hd+a1.ux*16,
            j.y+a0.uy*hd+a1.uy*16);
          var h4=toScreen(j.x+a0.ux*(hd+16)-a1.ux*16,
            j.y+a0.uy*(hd+16)-a1.uy*16);
          ctx.beginPath();ctx.moveTo(h3[0],h3[1]);
          ctx.lineTo(h4[0],h4[1]);ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle="rgba(250,204,21,.55)";
        ctx.lineWidth=Math.max(1.2,0.8*sc);ctx.beginPath();
        box.forEach(function(pt,i){
          var s=toScreen(pt[0],pt[1]);
          if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
        });
        ctx.closePath();ctx.stroke();
      }
    }
    j.arms.forEach(function(arm){
      if(arm.len<52)return;
      var dims=roadDims(arm.cls);
      var crossAt=dims.casing/2+3.8;
      var px=-arm.uy,py=arm.ux;
      var zebra=!j.signalised&&arm.cls==="major"&&
        signHash(j.node,arm.edge)<0.6;
      if(zebra){
        /* zebra: longitudinal white stripes + zig-zag approach */
        ctx.strokeStyle="rgba(245,248,252,.72)";
        ctx.lineWidth=1.15*sc;ctx.lineCap="butt";
        for(var st=-3;st<=3;st++){
          var cx=j.x+arm.ux*crossAt+px*st*dims.edge*0.27;
          var cy=j.y+arm.uy*crossAt+py*st*dims.edge*0.27;
          var q1=toScreen(cx-arm.ux*3.1,cy-arm.uy*3.1);
          var q2=toScreen(cx+arm.ux*3.1,cy+arm.uy*3.1);
          ctx.beginPath();ctx.moveTo(q1[0],q1[1]);
          ctx.lineTo(q2[0],q2[1]);ctx.stroke();
        }
        [-1,1].forEach(function(sd){
          ctx.strokeStyle="rgba(245,248,252,.5)";
          ctx.lineWidth=Math.max(1,0.6*sc);ctx.beginPath();
          for(var zz=0;zz<=6;zz++){
            var d0=crossAt+5+zz*3.4;
            var off=sd*(dims.edge*0.82)+(zz%2?sd*1.6:-sd*1.6);
            var zp=toScreen(j.x+arm.ux*d0+px*off,
              j.y+arm.uy*d0+py*off);
            if(zz===0)ctx.moveTo(zp[0],zp[1]);
            else ctx.lineTo(zp[0],zp[1]);
          }
          ctx.stroke();
        });
        return;
      }
      if(j.signalised){
        /* pedestrian crossing bars + ASL green box + stop line
           across the LEFT (approach) lane only */
        ctx.strokeStyle="rgba(240,244,250,.4)";
        ctx.lineWidth=0.85*sc;ctx.lineCap="butt";
        for(var st2=-2;st2<=2;st2++){
          var cx2=j.x+arm.ux*crossAt+px*st2*dims.edge*0.36;
          var cy2=j.y+arm.uy*crossAt+py*st2*dims.edge*0.36;
          var r1=toScreen(cx2-arm.ux*2.1,cy2-arm.uy*2.1);
          var r2=toScreen(cx2+arm.ux*2.1,cy2+arm.uy*2.1);
          ctx.beginPath();ctx.moveTo(r1[0],r1[1]);
          ctx.lineTo(r2[0],r2[1]);ctx.stroke();
        }
        var lx=j.x+arm.ux*(crossAt+6.4),ly=j.y+arm.uy*(crossAt+6.4);
        /* approach travels toward the junction (-arm dir); its
           left lane is the +perp side in world frame */
        groundLine(lx,ly,lx+px*dims.edge*0.92,
          ly+py*dims.edge*0.92,
          "rgba(240,244,250,.62)",Math.max(1.2,0.85*sc));
        if(arm.cls==="major"){
          var ax=j.x+arm.ux*(crossAt+4.2),ay=j.y+arm.uy*(crossAt+4.2);
          lonRectWorld(ax+px*dims.edge*0.46,ay+py*dims.edge*0.46,
            4.2,dims.edge*0.92,Math.atan2(arm.uy,arm.ux),
            "rgba(46,140,80,.42)","rgba(240,244,250,.5)",
            Math.max(1,0.6*sc));
        }
      }else if(arm.cls==="minor"&&hasMajor){
        /* give way: double broken line + triangle, left lane */
        [0,1.9].forEach(function(dd){
          var gx=j.x+arm.ux*(crossAt+3.6+dd);
          var gy=j.y+arm.uy*(crossAt+3.6+dd);
          ctx.strokeStyle="rgba(240,244,250,.6)";
          ctx.lineWidth=Math.max(1.1,0.75*sc);ctx.lineCap="butt";
          ctx.setLineDash([2.6*sc,2.2*sc]);ctx.beginPath();
          var g1=toScreen(gx,gy);
          var g2=toScreen(gx+px*dims.edge*0.92,
            gy+py*dims.edge*0.92);
          ctx.moveTo(g1[0],g1[1]);ctx.lineTo(g2[0],g2[1]);
          ctx.stroke();ctx.setLineDash([]);
        });
        var tx=j.x+arm.ux*(crossAt+10)+px*dims.laneOff;
        var ty=j.y+arm.uy*(crossAt+10)+py*dims.laneOff;
        lonPolyWorld([[tx-arm.ux*3.4,ty-arm.uy*3.4],
          [tx+arm.ux*2.6+px*2.4,ty+arm.uy*2.6+py*2.4],
          [tx+arm.ux*2.6-px*2.4,ty+arm.uy*2.6-py*2.4]],
          "rgba(240,244,250,.55)",null);
      }
    });
  });
}

/* ---- UK signs (Highway Code): 20 mph roundel, Westminster
   nameplate (white, black capitals, red W1), blue one-way,
   give-way triangle, bus stop flag, taxi rank, green/white
   direction fingerpost, Belisha beacons, tube entrance.
   Blades/signals/no-entry from shared furniture, culled. ---- */
function lonSignalStateAt(nodeIdx,axis,tSec){
  /* UK cycle: red, red+amber, green, amber (visual only) */
  var off=(nodeIdx*7.3)%26,t=((tSec+off)%26+26)%26;
  if(axis===0)
    return t<9?"green":t<11?"amber":t<12?"red":
      t<13?"redamber":"red";
  var u=(t+13)%26;
  return u<9?"green":u<11?"amber":u<12?"red":
    u<13?"redamber":"red";
}
function lonSignAt(x,y,paint,u){
  var s=toScreen(x,y);
  if(s[0]<-130||s[0]>W+130||s[1]<-130||s[1]>H+130)return;
  ctx.save();ctx.translate(s[0],s[1]);paint(u);ctx.restore();
}
function paintSpeed20(u){
  signPost(u,20*u);
  ctx.fillStyle="rgba(0,0,0,.4)";ctx.beginPath();
  ctx.arc(1.4*u,1.8*u,13*u,0,7);ctx.fill();
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.arc(0,0,13*u,0,7);ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=4.2*u;ctx.beginPath();
  ctx.arc(0,0,10.6*u,0,7);ctx.stroke();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(12.5*u)+"px system-ui";
  ctx.fillText("20",0,0.6*u);
}
function paintLonNameplate(u,text){
  /* white plate, black capitals, red postal district */
  var w=Math.max(58*u,(text.length*6.4+34)*u),h=17*u;
  signPost(u,20*u);
  ctx.fillStyle="rgba(0,0,0,.42)";
  roundRect(-w/2+1.6*u,-h/2+2*u,w,h,2*u);ctx.fill();
  ctx.fillStyle="#f4f1e8";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#22262c";ctx.lineWidth=1.3*u;
  roundRect(-w/2,-h/2,w,h,2*u);ctx.stroke();
  ctx.fillStyle="#14181e";ctx.textAlign="left";
  ctx.textBaseline="middle";
  ctx.font="800 "+(8.6*u)+"px system-ui";
  ctx.fillText(text,-w/2+7*u,-1.6*u);
  ctx.fillStyle="#c62f2f";
  ctx.font="900 "+(8.6*u)+"px system-ui";
  ctx.textAlign="right";
  ctx.fillText("W1",w/2-6*u,-1.6*u);
  ctx.fillStyle="rgba(20,24,30,.72)";
  ctx.font="700 "+(4.6*u)+"px system-ui";
  ctx.textAlign="left";
  ctx.fillText("CITY OF WESTMINSTER",-w/2+7*u,5.4*u);
}
function paintLonOneWay(u){
  var w=28*u,h=13*u;signPost(u,16*u);
  ctx.fillStyle="#14509e";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.3*u;
  roundRect(-w/2+1*u,-h/2+1*u,w-2*u,h-2*u,1.6*u);ctx.stroke();
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.moveTo(-11*u,-2.8*u);ctx.lineTo(3*u,-2.8*u);
  ctx.lineTo(3*u,-5.8*u);ctx.lineTo(12*u,0);
  ctx.lineTo(3*u,5.8*u);ctx.lineTo(3*u,2.8*u);
  ctx.lineTo(-11*u,2.8*u);ctx.closePath();ctx.fill();
}
function paintLonGiveWay(u){
  signPost(u,17*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.moveTo(-11*u,-9*u);ctx.lineTo(11*u,-9*u);
  ctx.lineTo(0,10*u);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3.6*u;
  ctx.lineJoin="round";ctx.stroke();
}
function paintLonBusStop(u){
  signPost(u,20*u);
  ctx.fillStyle="#f4f1e8";
  roundRect(-10*u,-15*u,20*u,28*u,2.4*u);ctx.fill();
  ctx.strokeStyle="#22262c";ctx.lineWidth=1.2*u;
  roundRect(-10*u,-15*u,20*u,28*u,2.4*u);ctx.stroke();
  ctx.fillStyle="#c62f2f"; /* generic red bar, no roundel art */
  ctx.fillRect(-10*u,-9*u,20*u,7*u);
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(6.4*u)+"px system-ui";
  ctx.fillText("BUS",0,-5.4*u);
  ctx.fillStyle="#14181e";
  ctx.font="900 "+(7.4*u)+"px system-ui";
  ctx.fillText("STOP",0,3.4*u);
  ctx.fillStyle="rgba(20,24,30,.7)";
  ctx.font="700 "+(4.4*u)+"px system-ui";
  ctx.fillText("towards",0,9.4*u);
}
function paintLonTaxiRank(u){
  signPost(u,19*u);
  ctx.fillStyle="#14181e";
  roundRect(-11*u,-13*u,22*u,24*u,2.4*u);ctx.fill();
  ctx.strokeStyle="#ffb020";ctx.lineWidth=1.4*u;
  roundRect(-11*u,-13*u,22*u,24*u,2.4*u);ctx.stroke();
  ctx.fillStyle="#ffb020";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(8.6*u)+"px system-ui";
  ctx.fillText("TAXI",0,-5*u);
  ctx.fillStyle="#f4f1e8";
  ctx.font="800 "+(6.2*u)+"px system-ui";
  ctx.fillText("RANK",0,3.6*u);
}
function paintLonDirection(u,text){
  var w=Math.max(62*u,(text.length*6.6+30)*u),h=19*u;
  signPost(u,21*u);
  ctx.fillStyle="rgba(0,0,0,.42)";
  roundRect(-w/2+1.6*u,-h/2+2*u,w,h,2.4*u);ctx.fill();
  ctx.fillStyle="#0d5c3f"; /* green primary-route direction */
  roundRect(-w/2,-h/2,w,h,2.4*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.3*u;
  roundRect(-w/2+1.1*u,-h/2+1.1*u,w-2.2*u,h-2.2*u,1.8*u);
  ctx.stroke();
  ctx.fillStyle="#f4faf6";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+(9*u)+"px system-ui";
  ctx.fillText(text+" \u2192",0,0.5*u);
}
function paintBelisha(u,phase){
  /* striped pole + flashing amber globe */
  ctx.strokeStyle="#14181e";ctx.lineWidth=3.4*u;
  ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(0,16*u);ctx.lineTo(0,-8*u);ctx.stroke();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=3.4*u;
  ctx.setLineDash([4*u,4*u]);ctx.beginPath();
  ctx.moveTo(0,16*u);ctx.lineTo(0,-8*u);ctx.stroke();
  ctx.setLineDash([]);
  var on=phase%2===0;
  if(on){
    ctx.fillStyle="rgba(255,176,32,.34)";ctx.beginPath();
    ctx.arc(0,-14*u,13*u,0,7);ctx.fill();
  }
  ctx.fillStyle=on?"#ffb020":"#8a6420";ctx.beginPath();
  ctx.arc(0,-14*u,7*u,0,7);ctx.fill();
  ctx.strokeStyle="rgba(60,40,8,.85)";ctx.lineWidth=1.2*u;
  ctx.stroke();
  ctx.fillStyle="rgba(255,255,255,.8)";ctx.beginPath();
  ctx.arc(-2.2*u,-16.4*u,2*u,0,7);ctx.fill();
}
function paintTubeEntrance(u){
  /* generic evocation only: red bar + word, stair slot.
     The roundel artwork is licensed IP, never reproduced. */
  signPost(u,20*u);
  ctx.fillStyle="#1c2026";
  roundRect(-16*u,-14*u,32*u,17*u,2.4*u);ctx.fill();
  ctx.fillStyle="#c62f2f";
  ctx.fillRect(-16*u,-8.5*u,32*u,7.5*u);
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(5.6*u)+"px system-ui";
  ctx.fillText("UNDERGROUND",0,-4.6*u);
  ctx.fillStyle="rgba(220,232,244,.85)";
  ctx.font="800 "+(4.6*u)+"px system-ui";
  ctx.fillText("station",0,1.8*u);
}
function drawLondonSigns(sc,viewR){
  if(!isLondonTheme()||typeof EDGES==="undefined")return;
  /* readable cull: nothing below street scale, fewer signs,
     larger faces, never on squares/parks/Thames */
  if(sc<1.25)return;
  var u=Math.max(0.68,Math.min(0.95,sc/2.9));
  var guides=["Piccadilly","Oxford Circus","Westminster",
    "Bond Street"];
  var names={"Oxford Street":"OXFORD ST",
    "Regent Street":"REGENT ST","Piccadilly":"PICCADILLY",
    "Shaftesbury Avenue":"SHAFTESBURY AVE",
    "New Bond Street":"NEW BOND ST","Dean Street":"DEAN ST",
    "Wardour Street":"WARDOUR ST","Greek Street":"GREEK ST",
    "Berwick Street":"BERWICK ST","Jermyn Street":"JERMYN ST",
    "Brook Street":"BROOK ST","Curzon Street":"CURZON ST"};
  var phase=Math.floor(performance.now()/620);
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
      if(lonOnGreen(x,y))return;
      lonSignAt(x,y,paint,u);
    }
    if(e.roadClass==="minor"&&e.i%9===4&&L>90)
      place(0.35,1,paintSpeed20);
    if(major&&e.i%13===5&&L>110)
      place(0.55,-1,function(uu){
        paintLonDirection(uu,guides[e.i%guides.length]);});
    if(names[e.name]&&e.i%4===1&&L>90)
      place(0.5,1,function(uu){
        paintLonNameplate(uu,names[e.name]);});
    if(LON.busStreets.indexOf(e.name)>=0&&e.i%5===2&&L>80)
      place(0.72,-1,paintLonBusStop);
    if((e.name==="Berkeley Street"||e.name==="Jermyn Street")&&
       e.i%3===0&&L>70)
      place(0.45,1,paintLonTaxiRank);
    if(ONEWAY[e.i]&&e.i%6===3&&L>90)
      place(0.4,-1,paintLonOneWay);
    if(!major&&e.i%11===6&&L>90)
      place(0.62,1,paintLonGiveWay);
    if(major&&e.i%13===8&&L>100)place(0.66,1,paintParking);
  });
  /* Belisha beacons at zebra junctions (same hash as markings) */
  var f=typeof streetFurniture==="function"?streetFurniture():null;
  if(f)f.junctions.forEach(function(j){
    if(j.deg<3||j.signalised)return;
    if(Math.hypot(j.x-cam.x,j.y-cam.y)>viewR+40)return;
    j.arms.forEach(function(arm){
      if(arm.cls!=="major"||arm.len<52)return;
      if(signHash(j.node,arm.edge)>=0.6)return;
      var dims=roadDims(arm.cls);
      var crossAt=dims.casing/2+3.8;
      var px=-arm.uy,py=arm.ux;
      [-1,1].forEach(function(sd){
        var x=j.x+arm.ux*crossAt+px*sd*(dims.edge+1.6);
        var y=j.y+arm.uy*crossAt+py*sd*(dims.edge+1.6);
        if(lonOnGreen(x,y))return;
        lonSignAt(x,y,function(uu){
          paintBelisha(uu,phase+(sd>0?1:0));},u);
      });
    });
  });
  /* tube entrances at true station corners */
  LON.tubeEntrances.forEach(function(te){
    if(Math.hypot(te.x-cam.x,te.y-cam.y)>viewR+40)return;
    lonSignAt(te.x,te.y,paintTubeEntrance,u);
  });
}

/* ---- validator / evidence info ---- */
function validateLondonAssets(){
  var errors=[];
  if(!currentMap||currentMap.id!=="london-mayfair")
    return {ok:false,errors:["not London"]};
  if(!currentMap.introZoom)errors.push("introZoom off");
  if(LON.clockTower.h!==96)errors.push("clock tower height not 96");
  if(LON.eye.h!==135)errors.push("wheel height not 135");
  if(LON.towerBridge.h!==65)errors.push("twin towers height not 65");
  if(LON.stPauls.h!==111)errors.push("dome height not 111");
  if(!lonInThames(0,lonThamesY(0),0))
    errors.push("Thames centreline not in Thames");
  if(lonInThames(0,0,0))errors.push("graph centre in Thames");
  if(LON.clockTower.y<lonThamesY(LON.clockTower.x))
    errors.push("clock tower not on north bank");
  if(LON.eye.y>lonThamesY(LON.eye.x))
    errors.push("wheel not on south bank");
  if(LON.towerBridge.x<LON.stPauls.x)
    errors.push("twin-tower bridge not east of dome");
  if(Math.hypot(LON.clockTower.x,LON.clockTower.y)<700)
    errors.push("Westminster shrunk onto the graph");
  if(!lonOnGreen(LON.squares[0].x,LON.squares[0].y))
    errors.push("sign cull misses garden square");
  if(lonOnGreen(0,0))errors.push("sign cull blocks the graph");
  var busPts=lonRoutePoints("Oxford Street");
  if(busPts.length<3)errors.push("bus route points "+busPts.length);
  var mb=Math.ceil(3000*0.22)*Math.ceil(5400*0.22)*4/1048576;
  if(mb>64)errors.push("backdrop over budget "+mb);
  /* Caption pill, honest screen space (Vegas round-2 P0):
     reference 390x844, fit scale with 1.015 hold push, pill
     top screen y740, anchor 422. Southern landmarks clear it. */
  var fit=Math.min(390/LON.frame.w,844/LON.frame.h)*1.015;
  var capTopY=LON.frame.y-(740-422)/fit;
  [[LON.eye,70],[LON.shard,70],[LON.towerBridge,120]].forEach(
  function(pair){
    if(pair[0].y-pair[1]<capTopY+120)
      errors.push("landmark under caption pill");
  });
  var fy1=LON.frame.y+LON.frame.h/2,fy0=LON.frame.y-LON.frame.h/2;
  [[LON.towerBridge,120],[LON.buckingham,170],[LON.shard,80],
   [LON.stPauls,120],[LON.eye,80],[LON.clockTower,60],
   [LON.btTower,50]].forEach(function(pair){
    var sx=195+(pair[0].x-LON.frame.x)*fit;
    if(sx-pair[1]*fit<12||sx+pair[1]*fit>378)
      errors.push("landmark cropped x="+pair[0].x);
    if(pair[0].y-pair[1]<fy0||pair[0].y+pair[1]>fy1)
      errors.push("landmark cropped y="+pair[0].y);
  });
  var visH=844/fit;
  if(Math.abs(LON.frame.w/LON.frame.h-390/844)>0.09)
    errors.push("frame ratio deadband");
  if(LON.frame.y-visH/2<-2800||LON.frame.y+visH/2>2600)
    errors.push("backdrop does not cover portrait height");
  return {ok:errors.length===0,errors:errors,
    busPoints:busPts.length,backdropMB:Math.round(mb*10)/10,
    frame:LON.frame,district:lonDistrict(0,0),
    westminsterFromGraphM:Math.round(
      Math.hypot(LON.clockTower.x,LON.clockTower.y))};
}
function londonTransitPositions(nowMs){
  var t=(nowMs||performance.now())/1000,out=[];
  var oxford=lonRoutePoints("Oxford Street");
  if(oxford.length>1){
    var p=lonPointAlong(oxford,140+t*9);
    out.push({kind:"redBus",x:Math.round(p.x),
      y:Math.round(p.y)});
  }
  var regent=lonRoutePoints("Regent Street");
  if(regent.length>1){
    var p2=lonPointAlong(regent,200+t*11);
    out.push({kind:"blackCab",x:Math.round(p2.x),
      y:Math.round(p2.y)});
  }
  var picc=lonRoutePoints("Piccadilly");
  if(picc.length>1){
    var p3=lonPointAlong(picc,90+t*8);
    out.push({kind:"redBusPiccadilly",x:Math.round(p3.x),
      y:Math.round(p3.y)});
  }
  out.push({kind:"tube",x:LON.tubeEntrances[0].x,
    y:LON.tubeEntrances[0].y});
  return out;
}
function londonInfo(){
  return {backdropReady:!!lonBackdrop,
    transit:londonTransitPositions(),
    bake:bakeSnapshot(lonBakeStats),
    validate:validateLondonAssets()};
}
