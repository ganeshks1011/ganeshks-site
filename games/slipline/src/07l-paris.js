"use strict";
/* =====================================================================
   MODULE 7l · PARIS CITY ASSETS (city 10/13, Tokyo template)
   Original procedural art only: no operator logos, no police
   crest, no brand cafe/shopfronts, no satellite tiles. Map
   geometry is the OSM-derived Le Marais graph in
   01a-city-maps.js (attribution in map data). Pattern
   (07c-07k): one module (constants in the map's metre frame,
   backdrop bake, Seine/quai ground, landmark scene, transit,
   French signs, validator) plus small named hooks in
   07-render.js and introZoom:true on the map.
   Geography is stylised-compressed, bearing-true, PORTRAIT
   frame from the start (London/NYC crop lessons): Marais graph
   at origin, Seine curve south with Ile de la Cite +
   Ile Saint-Louis, quais and bridges, generic Eiffel-form
   lattice (h330) south-west across the river, Arc-form arch
   (h50) + twelve-avenue star west, Louvre wings + glass
   pyramid west on the Rivoli axis, Notre-Dame twin towers
   south on the island, Sacre-Coeur-form white domes north,
   Pantheon/Invalides domes south, Bastille column east,
   Republique north-east. In-graph: Pompidou-form inside-out
   block (coloured pipes, escalator tube), Hotel de Ville
   steep slate pavilions, Place des Vosges red-brick square
   east edge, Seine quais + bouquiniste boxes south edge.
   Player: iconic dark sedan taxi, white roof sign (green free
   dot + tariff lights), French plate. Police: white hatch,
   thick blue band + thin red line, blue POLICE, blue bar
   only, generic text, no crest (brief: white/blue/red).
   French road language: passage pieton bands, shark teeth
   (cedez-le-passage), STOP, BUS couloir, green piste
   cyclable, 30 roundels, sens unique arrows, blue enamel
   street plaques, sens interdit, priorite a droite, metro
   Guimard-form entrance (green stems, orange lamps, generic
   METROPOLITAIN), km/h, right-hand traffic.
   Seam LOD feather wired from the start: 128m bake feather,
   ground/cell/apron/fabric tones matched to this plate.
   Landmarks opaque, screen-px capped (NYC round-2 lesson),
   recognisable in the intro hold, no labels, no target
   rings. Signs culled readable, never on Seine/islands/
   Vosges/Tuileries/Luxembourg.
   ===================================================================== */
var PAR={
  /* Seine centreline, west to east, compressed south */
  seine:[[-1500,-640],[-980,-570],[-540,-650],[-180,-565],
    [180,-625],[560,-545],[980,-625],[1500,-565]],
  ileCite:{x:-360,y:-608,rx:235,ry:60},
  ileSaintLouis:{x:275,y:-592,rx:195,ry:52},
  eiffel:{x:-780,y:-1280,h:330},
  arc:{x:-820,y:560,h:50},
  sacre:{x:-60,y:1420,h:83},
  notreDame:{x:-190,y:-600,h:69},
  louvre:{x:-770,y:-250,h:22},
  concorde:{x:-640,y:90},
  pantheon:{x:-140,y:-1180,h:83},
  invalides:{x:-620,y:-1030,h:107},
  bastille:{x:845,y:-300},
  republique:{x:645,y:765},
  vosges:{x:645,y:-195,rx:122,ry:108},
  pompidou:{x:-302,y:98,h:42},
  hotelDeVille:{x:-438,y:-288,h:50},
  saintJacques:{x:-625,y:-70,h:52},
  tuileries:{x:-715,y:-45,rx:165,ry:68},
  luxembourg:{x:-270,y:-1440,rx:225,ry:132},
  metroEntrances:[
    {x:-352,y:318},{x:-118,y:-172},{x:142,y:238},
    {x:398,y:-128},{x:-468,y:-168},{x:66,y:-408}],
  morris:[{x:-210,y:150},{x:96,y:-64},{x:300,y:120},
    {x:-64,y:-300}],
  wallace:[{x:-150,y:-40},{x:210,y:60},{x:-330,y:-360}],
  /* Portrait frame: Arc/Eiffel west to Bastille east,
     Sacre-Coeur north to Eiffel/Luxembourg south. Caption
     pill lands below the Eiffel (validator checks). */
  frame:{x:0,y:-100,w:2050,h:3900},
  busStreets:["Rue de Rivoli","Boulevard de Sébastopol",
    "Rue Saint-Antoine","Quai de l'Hôtel de Ville"],
  bikeStreets:["Rue de Rivoli","Rue Rambuteau",
    "Rue des Francs Bourgeois","Rue de Turenne"]
};
function isParisTheme(){
  return !!(currentTheme&&currentTheme.id==="paris");
}
function parSeineY(x){
  var s=PAR.seine;
  if(x<=s[0][0])return s[0][1];
  for(var i=1;i<s.length;i++){
    if(x<=s[i][0]){
      var f=(x-s[i-1][0])/(s[i][0]-s[i-1][0]);
      return s[i-1][1]+(s[i][1]-s[i-1][1])*f;
    }
  }
  return s[s.length-1][1];
}
function parInEllipse(x,y,e,pad){
  var rx=e.rx+(pad||0),ry=e.ry+(pad||0);
  var dx=(x-e.x)/rx,dy=(y-e.y)/ry;
  return dx*dx+dy*dy<1;
}
function parInSeine(x,y,pad){
  if(parInEllipse(x,y,PAR.ileCite,-4))return false;
  if(parInEllipse(x,y,PAR.ileSaintLouis,-4))return false;
  return Math.abs(y-parSeineY(x))<60+(pad||0);
}
/* Signs never sit on the Seine, islands, Vosges square or
   the great gardens (Mumbai cull lesson, Paris edition). */
function parOnGreen(x,y){
  if(parInSeine(x,y,10))return true;
  if(parInEllipse(x,y,PAR.ileCite,4))return true;
  if(parInEllipse(x,y,PAR.ileSaintLouis,4))return true;
  if(parInEllipse(x,y,PAR.vosges,6))return true;
  if(parInEllipse(x,y,PAR.tuileries,6))return true;
  if(parInEllipse(x,y,PAR.luxembourg,6))return true;
  return false;
}
function parDistrict(x,y){
  if(parInSeine(x,y,0))return "seine";
  if(parInEllipse(x,y,PAR.ileCite,0)||
     parInEllipse(x,y,PAR.ileSaintLouis,0))return "ile";
  if(y>1080)return "montmartre";
  if(y<-820)return x<-450?"invalides":"latin";
  if(x>610)return y>420?"republique":"bastille";
  if(x<-560)return y>260?"etoile":"louvre";
  if(y<-380)return "quai";
  if(x<-260||y>330)return "haussmann";
  return "marais";
}
function parArchetypeDistrict(x,y){
  var d=parDistrict(x,y);
  if(d==="marais"||d==="haussmann"||d==="quai")return d;
  if(d==="ile"||d==="latin")return "marais";
  return "haussmann";
}
function parVisible(x,y,pad){
  var s=toScreen(x,y);
  return s[0]>-pad&&s[0]<W+pad&&s[1]>-pad&&s[1]<H+pad;
}
function parPolyWorld(pts,fill,stroke,lw){
  ctx.beginPath();
  pts.forEach(function(p,i){
    var s=toScreen(p[0],p[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
}
function parLineWorld(pts,color,lw,dash){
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
function parRectWorld(cx,cy,w,h,ang,fill,stroke,lw){
  var c=Math.cos(ang||0),s=Math.sin(ang||0),pts=[];
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){
    pts.push([cx+(q[0]*w/2)*c-(q[1]*h/2)*s,
      cy+(q[0]*w/2)*s+(q[1]*h/2)*c]);
  });
  parPolyWorld(pts,fill,stroke,lw);
  return pts;
}
function parCurve(pts,steps){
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
function parBlobPts(e,seed){
  var pts=[],n=28;
  for(var i=0;i<n;i++){
    var a=i/n*Math.PI*2;
    var w=0.88+detailHash(seed+i*7,seed*3+i)*0.24;
    pts.push([e.x+Math.cos(a)*e.rx*w,e.y+Math.sin(a)*e.ry*w]);
  }
  return pts;
}
function parSeinePts(halfWidth){
  var pts=parCurve(PAR.seine,14);
  var north=pts.map(function(p){return [p[0],p[1]+halfWidth];});
  var south=pts.map(function(p){return [p[0],p[1]-halfWidth];})
    .reverse();
  return north.concat(south);
}
/* pollarded plane tree: round clipped canopy, Paris signature */
function parPlaneTree(x,y,sc,seed){
  var s=toScreen(x,y);
  if(s[0]<-50||s[0]>W+50||s[1]<-50||s[1]>H+50)return;
  var u=Math.min(1,Math.max(0.42,sc)),h=detailHash(seed,x*0.1+y);
  ctx.fillStyle="rgba(0,0,0,.32)";
  ctx.beginPath();
  ctx.ellipse(s[0]+5*u,s[1]+3.6*u,11*u,4*u,0.6,0,7);ctx.fill();
  ctx.strokeStyle="rgba(52,44,36,.95)";
  ctx.lineWidth=Math.max(1.4,2.4*u);ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(s[0],s[1]);
  ctx.lineTo(s[0]+1.4*u,s[1]-8*u);ctx.stroke();
  for(var i=0;i<6;i++){
    var a=i/6*Math.PI*2+h*2;
    var cx=s[0]+1.4*u+Math.cos(a)*6.4*u;
    var cy=s[1]-10.5*u+Math.sin(a)*4*u;
    ctx.fillStyle=i%2?"rgba(36,88,48,.96)":"rgba(46,104,56,.96)";
    ctx.beginPath();
    ctx.ellipse(cx,cy,(6+h*3.4)*u,(4.6+h*2)*u,a,0,7);ctx.fill();
  }
  ctx.fillStyle="rgba(90,144,78,.85)";
  ctx.beginPath();
  ctx.ellipse(s[0]-1.6*u,s[1]-13*u,5.6*u,3.6*u,-0.5,0,7);
  ctx.fill();
}

/* ---- whole-city backdrop plate (bake once, LOD fade) ---- */
var parBackdrop=null,parBakeJob=null;
var parBakeStats=newBakeStats();
function* buildParisBackdropGen(){
  var minX=-1300,maxX=1300,minY=-2300,maxY=2300,k=0.22;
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
  /* city ground: warm zinc/limestone tone, matched by the
     detail layer ground in 07-render (seam tone match) */
  var lg=g.createLinearGradient(0,0,c.width,c.height);
  lg.addColorStop(0,"#66635c");lg.addColorStop(0.55,"#5f5c55");
  lg.addColorStop(1,"#55524c");
  g.fillStyle=lg;g.fillRect(0,0,c.width,c.height);
  yield "ground";
  for(var pi=0;pi<56;pi++){
    var ph=hash(pi*47,23),py2=-2050+ph*4100;
    var px2=-1250+hash(pi,67)*2500;
    if(parInSeine(px2,py2,0))continue;
    g.fillStyle=ph>0.5?"rgba(178,164,142,.09)":
      "rgba(26,28,36,.14)";
    g.beginPath();
    g.ellipse(X(px2),Y(py2),(170+ph*300)*k,(110+ph*210)*k,
      ph*2.4,0,7);g.fill();
  }
  yield "tone patches";
  /* great gardens first: fabric never builds on them */
  [PAR.vosges,PAR.tuileries,PAR.luxembourg].forEach(
  function(p,qi){
    /* round-02 P1: desaturated sage + gravel path grid + denser
       tree dots, so the great gardens stop reading as flat
       green slabs louder than the landmarks */
    path(parBlobPts(p,31+qi*11));g.closePath();
    g.fillStyle="rgba(58,92,62,.95)";g.fill();
    g.strokeStyle="rgba(216,204,176,.55)";g.lineWidth=3.4*k;
    g.stroke();
    path(parBlobPts({x:p.x,y:p.y,rx:p.rx*0.68,ry:p.ry*0.68},
      47+qi*7));g.closePath();
    g.fillStyle="rgba(72,106,72,.85)";g.fill();
    /* gravel path grid: cross + parallels, chord-clipped */
    g.strokeStyle="rgba(216,204,176,.55)";g.lineWidth=5*k;
    g.beginPath();
    [-0.66,-0.33,0,0.33,0.66].forEach(function(off){
      var chord=Math.sqrt(1-off*off)*0.92;
      g.moveTo(X(p.x-p.rx*chord),Y(p.y+off*p.ry));
      g.lineTo(X(p.x+p.rx*chord),Y(p.y+off*p.ry));
      g.moveTo(X(p.x+off*p.rx),Y(p.y-p.ry*chord));
      g.lineTo(X(p.x+off*p.rx),Y(p.y+p.ry*chord));
    });
    g.stroke();
    for(var t=0;t<44;t++){
      var th=hash(qi*91+t*13,t*7);
      var tx=p.x+(th-0.5)*p.rx*1.5;
      var ty=p.y+(hash(t,qi*31)-0.5)*p.ry*1.5;
      if(!parInEllipse(tx,ty,p,-14))continue;
      g.fillStyle="rgba(28,66,36,.92)";
      g.beginPath();g.arc(X(tx),Y(ty),(8+th*11)*k,0,7);g.fill();
    }
  });
  /* Montmartre hill green under the white domes */
  path(parBlobPts({x:PAR.sacre.x,y:PAR.sacre.y-60,rx:300,ry:190},
    71));g.closePath();
  g.fillStyle="rgba(44,96,54,.9)";g.fill();
  yield "gardens";
  /* district fabric: zinc mansard roofs (silver-grey planes,
     ridge + dormer rhythm + chimney pots), limestone walls.
     Organic jitter, never on Seine/islands/gardens/landmarks. */
  var roofs={marais:["#7d8590","#6e767f","#8a929c","#626a74"],
    haussmann:["#8a929c","#7a828c","#969ea8","#6a727c"],
    quai:["#7a828c","#6c747e","#868e98","#5e666f"],
    louvre:["#8d949e","#7c848e","#9aa2ac","#6c747e"],
    etoile:["#8a929c","#7a828c","#969ea8","#6a727c"],
    montmartre:["#7d8590","#6e767f","#8a929c","#626a74"],
    latin:["#767e88","#686f79","#828a94","#5a626c"],
    invalides:["#7a828c","#6c747e","#868e98","#5e666f"],
    bastille:["#7d8590","#6e767f","#8a929c","#626a74"],
    republique:["#7a828c","#6c747e","#868e98","#5e666f"],
    ile:["#7d8590","#6e767f","#8a929c","#626a74"],
    seine:["#7d8590"]};
  var distAng={marais:-0.35,haussmann:-0.15,quai:0.05,
    louvre:0.1,etoile:0.45,montmartre:0.25,latin:-0.2,
    invalides:0.15,bastille:-0.3,republique:0.35,ile:0.05,
    seine:0};
  var clearings=[PAR.eiffel,PAR.arc,PAR.sacre,PAR.notreDame,
    PAR.louvre,PAR.pantheon,PAR.invalides,PAR.bastille,
    PAR.republique,PAR.vosges,PAR.pompidou,PAR.hotelDeVille,
    PAR.saintJacques,PAR.concorde];
  for(var bx=-1260;bx<1280;bx+=44){
    for(var by=-2100;by<2120;by+=44){
      if(((by+2100)/44)%2===0)yield "fabric"; /* perf r1 slice cap */
      var hh=hash(bx,by),h2=hash(by*1.7,bx*0.6);
      var wx=bx+fabricRowShift(by,44)+(hh-0.5)*16,wy=by+(h2-0.5)*16; /* r3 row stagger */
      if(parOnGreen(wx,wy))continue;
      if(hh<0.07)continue;
      var blocked=false;
      for(var ci=0;ci<clearings.length;ci++){
        if(Math.hypot(wx-clearings[ci].x,
           wy-clearings[ci].y)<140){blocked=true;break;}
      }
      if(blocked)continue;
      var dist=parDistrict(wx,wy);
      if(dist==="seine")continue;
      if(hh>0.94&&fabricInCanopy(wx,wy)){ /* street-tree cluster */
        fabricCanopyMass(g,X(wx),Y(wy),(11+h2*9)*k,hh);
        continue;
      }
      var pal=roofs[dist]||roofs.marais;
      var bw=(34+h2*36+(hh>0.88?24:0))*k;
      var bh=(30+hh*24+(h2>0.9?16:0))*k;
      var fp=fabricParcelPlan(bx,by,44); /* blockers2 block plan */
      if(fp.skip)continue;
      bw*=fp.wMul;bh*=fp.hMul;wx+=fp.dx;wy+=fp.dy;
      g.save();
      if(fabricOnRoad(wx,wy))continue; /* r3: no parcel on a road */
      g.translate(X(wx),Y(wy));
      g.rotate(fabricStreetAngle(wx,wy,(distAng[dist]||0))); /* r3 street-aligned */
      g.globalAlpha=0.770+(h2-0.5)*0.04;
      g.fillStyle=fabricRoofPaint(pal,wx,wy,hh);
      g.fillRect(-bw/2,-bh/2,bw,bh);
      g.globalAlpha=1;
      /* cream limestone parapet edge on every block (R2 P0-3) */
      g.strokeStyle="rgba(232,220,192,.55)";
      g.lineWidth=2.2*k;g.strokeRect(-bw/2,-bh/2,bw,bh);
      /* mansard ridge + dormer ticks + chimney pots */
      g.fillStyle="rgba(40,44,52,.55)";
      g.fillRect(-bw/2,-1.6*k,bw,3.2*k);
      g.fillStyle="rgba(228,232,238,.5)";
      for(var dm=0;dm<4;dm++)
        g.fillRect(-bw/2+(dm+0.5)*bw/4-1.4*k,bh*0.22,
          2.8*k,3.4*k);
      if(hh>0.66){
        g.fillStyle="rgba(150,104,78,.95)";
        g.fillRect(bw*0.28,-bh*0.32,5*k,5*k);
        g.fillRect(bw*0.38,-bh*0.32,5*k,5*k);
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
  /* Seine: wide blue-green band, stone quais, islands,
     bridges, peniches. Top-view identity. */
  path(parSeinePts(72));g.closePath();
  g.fillStyle="#12384a";g.fill();
  path(parSeinePts(60));g.closePath();
  var wg=g.createLinearGradient(0,Y(-460),0,Y(-760));
  wg.addColorStop(0,"#17475e");wg.addColorStop(0.5,"#1d5268");
  wg.addColorStop(1,"#143c50");
  g.fillStyle=wg;g.fill();
  [64,-64].forEach(function(off){
    path(parCurve(PAR.seine,14).map(function(p){
      return [p[0],p[1]+off];}));
    g.strokeStyle="rgba(218,206,182,.65)";g.lineWidth=5*k;
    g.lineCap="round";g.stroke();
    path(parCurve(PAR.seine,14).map(function(p){
      return [p[0],p[1]+off*1.22];}));
    g.strokeStyle="rgba(255,214,150,.4)";g.lineWidth=2*k;
    g.stroke();
  });
  /* islands: stone tip, fabric, trees */
  [PAR.ileCite,PAR.ileSaintLouis].forEach(function(ile,ii){
    path(parBlobPts(ile,53+ii*13));g.closePath();
    g.fillStyle="#5a554c";g.fill();
    g.strokeStyle="rgba(218,206,182,.75)";g.lineWidth=3.4*k;
    g.stroke();
    for(var ib=0;ib<12;ib++){
      var ih=hash(ib*37+ii*91,17);
      var ix=ile.x+(ih-0.5)*ile.rx*1.5;
      var iy=ile.y+(hash(ib,29+ii)-0.5)*ile.ry*1.2;
      if(!parInEllipse(ix,iy,ile,-16))continue;
      if(Math.hypot(ix-PAR.notreDame.x,iy-PAR.notreDame.y)<90)
        continue;
      rect(ix,iy,34+ih*36,22+ih*20,ih*0.5,
        ib%3?"#7d8590":"#8a929c",null);
    }
    for(var it=0;it<8;it++){
      var ta=it/8*Math.PI*2;
      disc(ile.x+Math.cos(ta)*ile.rx*0.82,
        ile.y+Math.sin(ta)*ile.ry*0.82,9,"rgba(46,104,56,.9)",
        null);
    }
  });
  /* bridges: Neuf, au Change, Louis-Philippe, Marie,
     Tournelle, Alma, Iena (to the Eiffel) */
  [-560,-360,-150,90,330,600,-720].forEach(function(bx2){
    var by3=parSeineY(bx2);
    rect(bx2,by3,30,190,0.04,"#5c6066",
      "rgba(224,214,192,.6)");
    rect(bx2,by3,16,190,0.04,"#3a3d42",null);
    [-52,52].forEach(function(off){
      disc(bx2,by3+off,9,"#8a99a6","rgba(240,248,255,.8)");
    });
  });
  /* peniches + current streaks */
  for(var bs=0;bs<14;bs++){
    var bh2=hash(bs*37,91),bx3=-1150+bh2*2300;
    var by4=parSeineY(bx3)+(bs%2?26:-26);
    if(parInEllipse(bx3,by4,PAR.ileCite,16)||
       parInEllipse(bx3,by4,PAR.ileSaintLouis,16))continue;
    rect(bx3,by4,74,15,0.03,bs%3?"#3c4652":"#5c4a3c",
      "rgba(224,214,192,.65)");
    rect(bx3-12,by4,30,9,0.03,"#d8dee4",null);
    g.strokeStyle="rgba(180,220,240,.26)";g.lineWidth=2.4*k;
    g.beginPath();g.moveTo(X(bx3+52),Y(by4));
    g.lineTo(X(bx3+150+bh2*90),Y(by4+4));g.stroke();
  }
  yield "seine bridges";
  /* arterials: Rivoli-Champs axis to the Arc, Sebastopol,
     Saint-Antoine to Bastille, quais, radials, peripherique */
  var arterials=[
    [[845,-300],[420,-330],[0,-260],[-438,-288],[-640,90],
     [-820,560]],                          /* historic axis */
    [[-365,900],[-365,465],[-352,120],[-368,-180],
     [-400,-470]],                         /* Sebastopol */
    [[430,900],[430,463],[448,120],[452,-290],[500,-470]],
    [[-1150,-470],[-640,-440],[0,-455],[640,-430],
     [1150,-470]],                         /* north quai */
    [[-1150,-820],[-620,-800],[0,-830],[640,-790],
     [1150,-820]],                         /* south quai */
    [[645,765],[430,560],[118,452]],       /* Republique */
    [[-60,1420],[-160,900],[-300,520]],    /* to Montmartre */
    [[-780,-1280],[-700,-900],[-640,-500]]];/* to Eiffel */
  arterials.forEach(function(r){
    path(parCurve(r,10));
    g.strokeStyle="rgba(255,196,110,.12)";g.lineWidth=50*k;
    g.lineJoin="round";g.stroke();
    path(parCurve(r,10));
    g.strokeStyle="#38352f";g.lineWidth=21*k;g.stroke();
    path(parCurve(r,10));
    g.strokeStyle="rgba(245,242,232,.35)";g.lineWidth=1.8*k;
    g.setLineDash([9*k,9*k]);g.stroke();g.setLineDash([]);
  });
  /* Arc star: twelve avenues */
  for(var av=0;av<12;av++){
    var aa=av/12*Math.PI*2+0.26;
    path([[PAR.arc.x,PAR.arc.y],
      [PAR.arc.x+Math.cos(aa)*430,PAR.arc.y+Math.sin(aa)*430]]);
    g.strokeStyle="#38352f";g.lineWidth=17*k;
    g.lineCap="round";g.stroke();
    g.strokeStyle="rgba(255,214,150,.35)";g.lineWidth=2*k;
    g.stroke();
  }
  disc(PAR.arc.x,PAR.arc.y,86,"#45413a",
    "rgba(224,214,192,.6)");
  /* Republique + Bastille radials */
  [PAR.republique,PAR.bastille].forEach(function(pl){
    for(var rv=0;rv<7;rv++){
      var ra=rv/7*Math.PI*2+0.4;
      path([[pl.x,pl.y],
        [pl.x+Math.cos(ra)*330,pl.y+Math.sin(ra)*330]]);
      g.strokeStyle="#3a3731";g.lineWidth=14*k;
      g.lineCap="round";g.stroke();
    }
    disc(pl.x,pl.y,62,"#45413a","rgba(224,214,192,.55)");
  });
  /* peripherique ring hint */
  g.strokeStyle="rgba(220,228,238,.34)";g.lineWidth=15*k;
  g.beginPath();
  g.ellipse(X(0),Y(0),1180*k,1960*k,0,0,7);g.stroke();
  g.strokeStyle="rgba(56,53,47,.9)";g.lineWidth=9*k;
  g.beginPath();
  g.ellipse(X(0),Y(0),1180*k,1960*k,0,0,7);g.stroke();
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b],major=e.roadClass==="major";
      path([[a.x,a.y],[b.x,b.y]]);
      g.strokeStyle=major?"#4a463f":"#423f39";
      g.lineWidth=(major?11:7)*k;g.lineCap="round";g.stroke();
    });
  }
  yield "roads radials";
  /* landmark plans (in scene, never markers) */
  /* Eiffel-form bake: same top-view plan as the scene painter
     (125m square, corner piers, platform squares), so backdrop
     and scene agree at district zoom: no elevation ghost legs */
  var ef=PAR.eiffel;
  path([[ef.x,ef.y],[ef.x+300,ef.y-210],[ef.x+330,ef.y-130],
    [ef.x+62,ef.y+30]]);g.closePath();
  g.fillStyle="rgba(20,16,12,.3)";g.fill();
  rect(ef.x,ef.y,152,152,0.12,"rgba(214,200,168,.92)",
    "rgba(120,104,78,.8)"); /* pale gravel apron */
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){
    path([[ef.x+q[0]*22,ef.y+q[1]*22],
      [ef.x+q[0]*70,ef.y+q[1]*70]]);
    g.strokeStyle="#33261a";g.lineWidth=15*k;g.lineCap="round";
    g.stroke();
    rect(ef.x+q[0]*70,ef.y+q[1]*70,23,23,0.12,"#33261a",
      "rgba(245,232,205,.9)");
  });
  rect(ef.x,ef.y,96,96,0.12,"rgba(96,68,44,.94)",
    "rgba(255,240,210,.9)");
  rect(ef.x,ef.y,54,54,0.12,"rgba(116,84,54,.96)",
    "rgba(255,240,210,.9)");
  disc(ef.x,ef.y,11,"#241a10","rgba(255,226,170,.95)");
  disc(ef.x,ef.y,3.6,"#fff6da",null);
  /* Champ de Mars tapered lawn south-east */
  path([[ef.x+96,ef.y-96],[ef.x+300,ef.y-150],
    [ef.x+330,ef.y-40],[ef.x+120,ef.y-6]]);
  g.closePath();g.fillStyle="rgba(58,96,64,.88)";g.fill();
  g.strokeStyle="rgba(216,204,176,.55)";g.lineWidth=2.4*k;
  g.stroke();
  /* Champ de Mars gravel paths + tree rows (bake match) */
  g.strokeStyle="rgba(216,204,176,.6)";g.lineWidth=4*k;
  g.beginPath();
  g.moveTo(X(ef.x+108),Y(ef.y-52));g.lineTo(X(ef.x+318),Y(ef.y-92));
  g.moveTo(X(ef.x+150),Y(ef.y-88));g.lineTo(X(ef.x+190),Y(ef.y-22));
  g.moveTo(X(ef.x+230),Y(ef.y-112));g.lineTo(X(ef.x+262),Y(ef.y-34));
  g.stroke();
  for(var ct=0;ct<16;ct++){
    var cth=hash(ct*29,7);
    disc(ef.x+130+cth*180,ef.y-40-hash(ct,13)*80,9+cth*6,
      "rgba(40,78,46,.92)",null);
  }
  yield "eiffel";
  /* Arc-form: block with arch slot + attic */
  var ar=PAR.arc;
  rect(ar.x,ar.y,104,64,-0.62,"#9a8c74",
    "rgba(245,236,214,.9)");
  rect(ar.x,ar.y,84,46,-0.62,"#aea088",null);
  rect(ar.x,ar.y,58,17,-0.62,"#2c2a26",null); /* arch slot */
  rect(ar.x,ar.y,30,30,-0.62,"#c2b49c",null);
  /* Louvre wings + glass pyramid */
  var lv=PAR.louvre;
  rect(lv.x,lv.y+120,64,300,0.06,"#8d8172",
    "rgba(245,236,214,.8)");
  rect(lv.x,lv.y-120,64,300,0.06,"#8d8172",
    "rgba(245,236,214,.8)");
  rect(lv.x-90,lv.y,120,64,0.06,"#7d7264",null);
  /* courtyard gravel + slate pavilion roofs (R2 P0-2) */
  rect(lv.x+8,lv.y,150,190,0.06,"rgba(216,204,176,.85)",null);
  [-150,-90,-30,30,90,150].forEach(function(off){
    rect(lv.x,lv.y+off,72,44,0.06,"#4e5866",
      "rgba(245,236,214,.8)");
  });
  path([[lv.x+70,lv.y+52],[lv.x+122,lv.y],[lv.x+70,lv.y-52],
    [lv.x+18,lv.y]]);g.closePath();
  g.fillStyle="rgba(140,190,215,.92)";g.fill();
  g.strokeStyle="rgba(240,250,255,.95)";g.lineWidth=3*k;
  g.stroke();
  path([[lv.x+70,lv.y+52],[lv.x+70,lv.y-52]]);
  g.strokeStyle="rgba(240,250,255,.6)";g.lineWidth=2*k;g.stroke();
  /* Notre-Dame: twin towers, nave, spire, buttresses */
  var nd=PAR.notreDame;
  rect(nd.x+70,nd.y,190,74,0.03,"#8d8172",
    "rgba(245,236,214,.9)");
  rect(nd.x+70,nd.y,150,48,0.03,"#6e767f",null);
  [-26,26].forEach(function(off){
    rect(nd.x-38,nd.y+off,44,44,0.03,"#9c8f7a",
      "rgba(245,236,214,.95)");
    rect(nd.x-38,nd.y+off,16,26,0.03,"#3a352c",null);
  });
  disc(nd.x+52,nd.y,13,"#5e666f","rgba(245,236,214,.9)");
  disc(nd.x+52,nd.y,4,"#fff6da",null); /* spire */
  for(var bt=0;bt<5;bt++){
    rect(nd.x+16+bt*34,nd.y+48,12,26,0.5,"#7d7264",null);
    rect(nd.x+16+bt*34,nd.y-48,12,26,-0.5,"#7d7264",null);
  }
  yield "arc louvre notre-dame";
  /* Sacre-Coeur-form white domes */
  var sc2=PAR.sacre;
  rect(sc2.x,sc2.y,150,84,0.1,"#e8e2d4",
    "rgba(255,252,244,.95)");
  [[0,26,34],[-58,-6,22],[58,-6,22],[-30,44,16],[30,44,16]]
  .forEach(function(dm){
    disc(sc2.x+dm[0],sc2.y+dm[1],dm[2],"#f4efe2",
      "rgba(190,180,160,.9)");
    for(var rb=0;rb<6;rb++){
      var ra2=rb/6*Math.PI*2;
      path([[sc2.x+dm[0],sc2.y+dm[1]],
        [sc2.x+dm[0]+Math.cos(ra2)*dm[2],
         sc2.y+dm[1]+Math.sin(ra2)*dm[2]]]);
      g.strokeStyle="rgba(190,180,160,.85)";
      g.lineWidth=2.4*k;g.stroke();
    }
  });
  disc(sc2.x,sc2.y+26,5,"#fff6da",null);
  /* Pantheon + Invalides domes */
  [[PAR.pantheon,"#7d8590"],[PAR.invalides,"#a8885e"]]
  .forEach(function(pr){
    var dm2=pr[0];
    rect(dm2.x,dm2.y,120,84,0.08,"#8d8172",
      "rgba(245,236,214,.85)");
    disc(dm2.x,dm2.y,30,pr[1],"rgba(245,236,214,.95)");
    for(var rb2=0;rb2<8;rb2++){
      var ra3=rb2/8*Math.PI*2;
      path([[dm2.x,dm2.y],
        [dm2.x+Math.cos(ra3)*30,dm2.y+Math.sin(ra3)*30]]);
      g.strokeStyle="rgba(40,36,30,.55)";g.lineWidth=2.6*k;
      g.stroke();
    }
    disc(dm2.x,dm2.y,6,"#fff6da",null);
  });
  /* Bastille column + Republique statue + Saint-Jacques */
  disc(PAR.bastille.x,PAR.bastille.y,17,"#7a828c",
    "rgba(245,236,214,.95)");
  disc(PAR.bastille.x,PAR.bastille.y,6,"#c9a86a",null);
  disc(PAR.republique.x,PAR.republique.y,20,"#6e7a72",
    "rgba(245,236,214,.9)");
  disc(PAR.republique.x,PAR.republique.y,7,"#9fd8c0",null);
  rect(PAR.saintJacques.x,PAR.saintJacques.y,40,40,0.2,
    "#8d8172","rgba(245,236,214,.9)");
  disc(PAR.saintJacques.x,PAR.saintJacques.y,10,"#c2b49c",null);
  disc(PAR.concorde.x,PAR.concorde.y,14,"#c2b49c",
    "rgba(245,236,214,.9)"); /* obelisk */
  yield "domes columns";
  /* in-graph heroes: Pompidou pipes, Hotel de Ville
     pavilions, Vosges pavilion ring */
  var pm=PAR.pompidou;
  rect(pm.x,pm.y,132,82,-0.32,"#c8ced4",
    "rgba(235,240,246,.95)");
  rect(pm.x,pm.y,112,62,-0.32,"#d8dde2",null);
  /* R2 P0-2: pipes as parallel tubes along roof EDGES on a
     pale roof, muted; never a full rainbow fill */
  ["#33507e","#3a6b4e","#8a6d2a","#7e3232"].forEach(
  function(col,ci){
    var eo=ci<2?-34+ci*9:25+(ci-2)*9;
    path([[pm.x-62,pm.y+eo+16],[pm.x+62,pm.y+eo-16]]);
    g.strokeStyle=col;g.lineWidth=6*k;g.lineCap="round";
    g.stroke();
  });
  for(var tr2=0;tr2<7;tr2++)
    rect(pm.x-54+tr2*18,pm.y+14-tr2*4.6,5,58,-0.32,
      "rgba(90,100,112,.65)",null);
  path([[pm.x-70,pm.y+52],[pm.x+70,pm.y-58]]);
  g.strokeStyle="rgba(235,245,252,.95)";g.lineWidth=9*k;
  g.stroke(); /* escalator tube */
  var hv=PAR.hotelDeVille;
  rect(hv.x,hv.y,150,76,0.12,"#9c8f7a",
    "rgba(245,236,214,.9)");
  [-52,0,52].forEach(function(off){
    rect(hv.x+off,hv.y,40,52,0.12,"#454f5c",
      "rgba(235,240,246,.9)");
    rect(hv.x+off,hv.y,24,34,0.12,"#5a6672",null);
    disc(hv.x+off,hv.y,4,"#fff6da",null);
  });
  rect(hv.x,hv.y-78,170,44,0.12,"rgba(216,204,176,.9)",
    null); /* parvis */
  var vg=PAR.vosges;
  for(var vp=0;vp<14;vp++){
    var va=vp/14*Math.PI*2;
    rect(vg.x+Math.cos(va)*(vg.rx+26),
      vg.y+Math.sin(va)*(vg.ry+26),52,34,va,
      vp%2?"#8a5a44":"#7a4e3a","rgba(245,232,205,.8)");
  }
  yield "heroes";
  parBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,
    born:performance.now()};
  parBakeStats.mb=Math.round(c.width*c.height*4/104857.6)/10;
  return parBackdrop;
}
function scheduleParisBackdrop(){
  if(parBackdrop||parBakeJob)return parBackdrop;
  var job={gen:buildParisBackdropGen(),cancelled:false};
  parBakeJob=job;
  parBakeStats=newBakeStats();
  runBakeJob(job,parBakeStats,{budgetMs:6,startSync:true,
    isCurrent:function(){return parBakeJob===job;},
    onDone:function(){parBakeJob=null;},
    onError:function(){parBakeJob=null;}});
  return parBackdrop;
}
function freeParisBackdrop(){
  if(parBakeJob){parBakeJob.cancelled=true;parBakeJob=null;}
  if(parBackdrop){
    if(typeof freeCanvas==="function")freeCanvas(parBackdrop.canvas);
    parBackdrop=null;parBakeStats=newBakeStats();
  }
}
function drawParisBackdrop(){
  if(!isParisTheme()){freeParisBackdrop();return false;}
  var bd=parBackdrop||scheduleParisBackdrop();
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

/* ---- gameplay ground: Seine + quais + bridges + peniches,
   Vosges/Tuileries/Luxembourg gardens, bouquiniste boxes,
   cafe terraces. Crisp over the backdrop. Render-only. ---- */
function drawParisGround(sc){
  if(!isParisTheme()||sc<0.4)return;
  ctx.save();
  ctx.globalAlpha=topviewLod(sc).shoreDetail; /* to9-intro: no 0.55 floor pop */
  if(parVisible(0,-600,1900)){
    parPolyWorld(parSeinePts(70),"rgba(18,56,74,.97)",
      "rgba(218,206,182,.55)",Math.max(1,1.8*sc));
    parPolyWorld(parSeinePts(57),"rgba(29,82,104,.95)",null);
    [64,-64].forEach(function(off){
      parLineWorld(parCurve(PAR.seine,14).map(function(p){
        return [p[0],p[1]+off];}),
        "rgba(255,214,150,.5)",Math.max(1,1.6*sc),
        [3*sc,14*sc]);
    });
    /* islands crisp */
    [PAR.ileCite,PAR.ileSaintLouis].forEach(function(ile,ii){
      parPolyWorld(parBlobPts(ile,53+ii*13),
        "rgba(90,85,76,.97)","rgba(218,206,182,.7)",
        Math.max(1.2,2*sc));
    });
    /* bridges + peniches */
    [-560,-360,-150,90,330,600].forEach(function(bx){
      var by=parSeineY(bx);
      if(!parVisible(bx,by,420))return;
      parRectWorld(bx,by,30,192,0.04,"#5c6066",
        "rgba(224,214,192,.65)",Math.max(1,1.4*sc));
      parRectWorld(bx,by,16,192,0.04,"#3a3d42",null);
    });
    var pulse=0.7+0.3*Math.sin(performance.now()/1100);
    for(var bs=0;bs<8;bs++){
      var bx2=-900+bs*260,by2=parSeineY(bx2)+(bs%2?26:-26);
      if(!parVisible(bx2,by2,360))continue;
      if(parInEllipse(bx2,by2,PAR.ileCite,18)||
         parInEllipse(bx2,by2,PAR.ileSaintLouis,18))continue;
      parRectWorld(bx2,by2,76,15,0.03,
        bs%3?"#3c4652":"#5c4a3c","rgba(224,214,192,.7)",
        Math.max(1,1.2*sc));
      parRectWorld(bx2-12,by2,30,9,0.03,"#d8dee4",null);
      var s=toScreen(bx2+52,by2);
      ctx.strokeStyle="rgba(200,232,248,"+(0.45*pulse)+")";
      ctx.lineWidth=Math.max(1,1.6*sc);ctx.lineCap="round";
      ctx.beginPath();
      ctx.arc(s[0],s[1],15*sc*pulse,Math.PI*1.15,Math.PI*1.85);
      ctx.stroke();
    }
    /* bouquiniste green boxes on the north quai parapet */
    if(sc>0.85)for(var bq=0;bq<16;bq++){
      var qx=-560+bq*72,qy=parSeineY(qx)+70;
      if(!parVisible(qx,qy,300))continue;
      parRectWorld(qx,qy,26,10,0.03,
        bq%3?"#1e5c3a":"#2a6e46","rgba(220,240,225,.7)",
        Math.max(1,1.1*sc));
      parRectWorld(qx,qy,18,5,0.03,"#d8c9a8",null);
    }
    /* quai plane trees */
    if(sc>0.7)for(var qt=0;qt<14;qt++){
      var tx=-620+qt*96,ty=parSeineY(tx)+92;
      if(parVisible(tx,ty,300))parPlaneTree(tx,ty,sc,qt*7+3);
    }
  }
  /* gardens crisp: desaturated sage lawn, gravel path grid,
     pollarded rows + canopy dots (round-02 P1: no green slabs) */
  [PAR.vosges,PAR.tuileries,PAR.luxembourg].forEach(
  function(p,qi){
    if(!parVisible(p.x,p.y,900))return;
    parPolyWorld(parBlobPts(p,31+qi*11),
      "rgba(58,92,62,.97)","rgba(218,206,182,.65)",
      Math.max(1.2,2.2*sc));
    parPolyWorld(parBlobPts({x:p.x,y:p.y,rx:p.rx*0.68,
      ry:p.ry*0.68},47+qi*7),"rgba(72,106,72,.9)",null);
    [-0.66,-0.33,0,0.33,0.66].forEach(function(off){
      var chord=Math.sqrt(1-off*off)*0.92;
      var main=off===0;
      parLineWorld([[p.x-p.rx*chord,p.y+off*p.ry],
        [p.x+p.rx*chord,p.y+off*p.ry]],
        main?"rgba(222,210,184,.9)":"rgba(216,204,176,.55)",
        Math.max(1.1,(main?5:3.2)*sc));
      parLineWorld([[p.x+off*p.rx,p.y-p.ry*chord],
        [p.x+off*p.rx,p.y+p.ry*chord]],
        main?"rgba(222,210,184,.85)":"rgba(216,204,176,.5)",
        Math.max(1.1,(main?4.4:3)*sc));
    });
    for(var t=0;t<10;t++){
      var ta=t/10*Math.PI*2+qi;
      parPlaneTree(p.x+Math.cos(ta)*p.rx*0.62,
        p.y+Math.sin(ta)*p.ry*0.62,sc,qi*31+t*7);
    }
    for(var cd=0;cd<36;cd++){
      var ch2=detailHash(qi*91+cd*13,cd*7);
      var cx2=p.x+(ch2-0.5)*p.rx*1.6;
      var cy2=p.y+(detailHash(cd,qi*31)-0.5)*p.ry*1.6;
      if(!parInEllipse(cx2,cy2,p,-16))continue;
      var cs3=toScreen(cx2,cy2);
      ctx.fillStyle=cd%2?"rgba(42,80,48,.95)":
        "rgba(84,122,80,.95)";
      ctx.beginPath();
      ctx.arc(cs3[0],cs3[1],Math.max(2,(6+ch2*7)*sc),0,7);
      ctx.fill();
    }
  });
  ctx.restore();
}

/* ---- landmark scene (true form, true site, opaque, no
   labels). Screen-px cap from NYC round 2: u tracks view
   scale, floor 0.2 at hold, cap 0.92 at street. ---- */
function parLandmarkScale(sc){
  /* R2: floor raised (reviewer: landmarks vanished at hold);
     Eiffel gets its own larger scale below */
  return Math.min(0.98,Math.max(0.34,sc*1.15));
}
function drawParisScene(sc){
  if(!isParisTheme())return;
  var u=parLandmarkScale(sc);
  /* Eiffel-form in TRUE TOP-VIEW plan (district loop): square
     footprint, four lattice corner piers, X-braced legs converging
     to two platform squares and the spire point, dark bronze on a
     pale gravel apron, Champ de Mars tapered trapezoid with paths.
     Round-02 P1: ~112px wide at district sc 0.62 (was ~80px,
     label-only identity); gameplay cap barely moves. */
  if(parVisible(PAR.eiffel.x,PAR.eiffel.y,1100)){
    var ef=PAR.eiffel,es=toScreen(ef.x,ef.y);
    var eu=Math.min(1.18,Math.max(0.72,sc*1.72));
    /* long shadow SE from the plan square */
    ctx.fillStyle="rgba(12,10,8,.24)";ctx.beginPath();
    ctx.moveTo(es[0]-44*eu,es[1]+44*eu);
    ctx.lineTo(es[0]+118*eu,es[1]+92*eu);
    ctx.lineTo(es[0]+142*eu,es[1]+58*eu);
    ctx.lineTo(es[0]+44*eu,es[1]-44*eu);
    ctx.closePath();ctx.fill();
    /* Champ de Mars: tapered lawn SE with gravel paths + trees */
    ctx.save();ctx.translate(es[0]+92*eu,es[1]+64*eu);
    ctx.rotate(0.5);
    ctx.fillStyle="rgba(58,96,64,.92)";ctx.beginPath();
    ctx.moveTo(-64*eu,-13*eu);ctx.lineTo(58*eu,-24*eu);
    ctx.lineTo(66*eu,20*eu);ctx.lineTo(-52*eu,16*eu);
    ctx.closePath();ctx.fill();
    ctx.strokeStyle="rgba(216,204,176,.75)";
    ctx.lineWidth=Math.max(1.1,1.6*eu);ctx.stroke();
    /* gravel path grid across the lawn panels */
    ctx.strokeStyle="rgba(226,214,188,.6)";
    ctx.lineWidth=Math.max(1,2.2*eu);ctx.beginPath();
    ctx.moveTo(-60*eu,0);ctx.lineTo(62*eu,-2*eu);
    ctx.moveTo(-34*eu,-17*eu);ctx.lineTo(-26*eu,16*eu);
    ctx.moveTo(2*eu,-20*eu);ctx.lineTo(8*eu,18*eu);
    ctx.moveTo(36*eu,-22*eu);ctx.lineTo(40*eu,19*eu);
    ctx.stroke();
    for(var tr2=0;tr2<14;tr2++){
      var th2=detailHash(tr2*17,3);
      ctx.fillStyle=th2>0.5?"rgba(34,84,44,.95)":"rgba(58,122,66,.95)";
      ctx.beginPath();
      ctx.arc((-52+th2*108)*eu,((tr2%2)?-11:9)*eu,
        Math.max(2,4.2*eu),0,7);ctx.fill();
    }
    ctx.restore();
    ctx.save();ctx.translate(es[0],es[1]);ctx.rotate(camPhi+0.12);
    /* pale gravel apron under the square: dark bronze reads on it */
    ctx.fillStyle="rgba(214,200,168,.95)";
    ctx.beginPath();ctx.roundRect(-52*eu,-52*eu,104*eu,104*eu,10*eu);
    ctx.fill();
    ctx.strokeStyle="rgba(120,104,78,.85)";
    ctx.lineWidth=Math.max(1.1,1.6*eu);ctx.stroke();
    /* converging apron paths: edges + corners funnel to the piers */
    ctx.strokeStyle="rgba(140,118,88,.75)";ctx.lineCap="round";
    ctx.lineWidth=Math.max(1.2,2.4*eu);ctx.beginPath();
    [[-52,0],[52,0],[0,-52],[0,52],[-52,-52],[52,-52],
     [52,52],[-52,52]].forEach(function(ep){
      ctx.moveTo(ep[0]*eu,ep[1]*eu);
      ctx.lineTo(ep[0]*0.42*eu,ep[1]*0.42*eu);
    });
    ctx.stroke();
    /* platform squares (first + second floor in plan) */
    [[38,"rgba(96,68,44,.97)"],[21,"rgba(116,84,54,.98)"]]
    .forEach(function(pl){
      ctx.fillStyle=pl[1];
      ctx.fillRect(-pl[0]*eu,-pl[0]*eu,pl[0]*2*eu,pl[0]*2*eu);
      ctx.strokeStyle="rgba(255,240,210,.9)";
      ctx.lineWidth=Math.max(1.1,1.7*eu);
      ctx.strokeRect(-pl[0]*eu,-pl[0]*eu,pl[0]*2*eu,pl[0]*2*eu);
    });
    /* X braces corner-to-platform + lattice cross lines */
    ctx.strokeStyle="rgba(40,28,18,.97)";ctx.lineCap="round";
    ctx.lineWidth=Math.max(1.8,3.4*eu);ctx.beginPath();
    [[-44,-44],[44,-44],[44,44],[-44,44]].forEach(function(cn){
      ctx.moveTo(cn[0]*eu,cn[1]*eu);
      ctx.lineTo(cn[0]*0.3*eu,cn[1]*0.3*eu);
    });
    ctx.moveTo(-38*eu,-38*eu);ctx.lineTo(38*eu,38*eu);
    ctx.moveTo(38*eu,-38*eu);ctx.lineTo(-38*eu,38*eu);
    ctx.stroke();
    ctx.strokeStyle="rgba(52,38,24,.8)";
    ctx.lineWidth=Math.max(1,1.6*eu);ctx.beginPath();
    for(var lat=-3;lat<=3;lat++){
      ctx.moveTo(lat*12*eu,-44*eu);ctx.lineTo(lat*12*eu,44*eu);
      ctx.moveTo(-44*eu,lat*12*eu);ctx.lineTo(44*eu,lat*12*eu);
    }
    ctx.stroke();
    /* four corner piers: bronze pads with lattice caps */
    [[-44,-44],[44,-44],[44,44],[-44,44]].forEach(function(cn){
      ctx.fillStyle="#2e2114";
      ctx.beginPath();
      ctx.roundRect((cn[0]-10)*eu,(cn[1]-10)*eu,20*eu,20*eu,3*eu);
      ctx.fill();
      ctx.strokeStyle="rgba(255,240,210,.92)";
      ctx.lineWidth=Math.max(1.1,1.6*eu);ctx.stroke();
      ctx.strokeStyle="rgba(220,186,140,.85)";
      ctx.lineWidth=Math.max(1,1.3*eu);ctx.beginPath();
      ctx.moveTo((cn[0]-7.5)*eu,(cn[1]-7.5)*eu);
      ctx.lineTo((cn[0]+7.5)*eu,(cn[1]+7.5)*eu);
      ctx.moveTo((cn[0]+7.5)*eu,(cn[1]-7.5)*eu);
      ctx.lineTo((cn[0]-7.5)*eu,(cn[1]+7.5)*eu);ctx.stroke();
    });
    /* spire point + beacon at the plan centre */
    ctx.fillStyle="#33261a";ctx.beginPath();
    ctx.arc(0,0,7*eu,0,7);ctx.fill();
    ctx.strokeStyle="rgba(255,226,170,.95)";
    ctx.lineWidth=Math.max(1.2,1.8*eu);ctx.stroke();
    ctx.fillStyle="#fff6da";ctx.beginPath();
    ctx.arc(0,0,Math.max(1.8,2.8*eu),0,7);ctx.fill();
    ctx.restore();
    drawLandmarkLabel(ef.x,ef.y,"EIFFEL TOWER",sc,74);
  }
  /* Arc-form arch + star west */
  if(parVisible(PAR.arc.x,PAR.arc.y,1000)){
    var ar=PAR.arc;
    for(var av=0;av<12;av++){
      var aa=av/12*Math.PI*2+0.26;
      parLineWorld([[ar.x,ar.y],
        [ar.x+Math.cos(aa)*300,ar.y+Math.sin(aa)*300]],
        "rgba(56,53,47,.9)",Math.max(2,15*sc));
      parLineWorld([[ar.x,ar.y],
        [ar.x+Math.cos(aa)*300,ar.y+Math.sin(aa)*300]],
        "rgba(255,214,150,.4)",Math.max(1,1.8*sc),
        [5*sc,8*sc]);
    }
    var as=toScreen(ar.x,ar.y);
    ctx.fillStyle="rgba(0,0,0,.34)";ctx.beginPath();
    ctx.ellipse(as[0]+16*u,as[1]+12*u,44*u,13*u,0.6,0,7);
    ctx.fill();
    ctx.save();ctx.translate(as[0],as[1]);
    ctx.rotate(camPhi+0.62);
    ctx.fillStyle="#8d8172";
    ctx.fillRect(-46*u,-30*u,92*u,60*u);
    ctx.strokeStyle="rgba(245,236,214,.92)";
    ctx.lineWidth=Math.max(1.4,2*u);
    ctx.strokeRect(-46*u,-30*u,92*u,60*u);
    ctx.fillStyle="#9c8f7a";
    ctx.fillRect(-38*u,-23*u,76*u,46*u);
    ctx.fillStyle="#2c2a26"; /* arch slot through */
    ctx.fillRect(-27*u,-8*u,54*u,16*u);
    ctx.strokeStyle="rgba(245,236,214,.85)";
    ctx.strokeRect(-27*u,-8*u,54*u,16*u);
    ctx.fillStyle="#c2b49c";
    ctx.fillRect(-13*u,-13*u,26*u,26*u);
    ctx.strokeRect(-13*u,-13*u,26*u,26*u);
    /* relief panels */
    ctx.fillStyle="rgba(90,80,64,.7)";
    [[-34,-18],[22,-18],[-34,8],[22,8]].forEach(function(o){
      ctx.fillRect(o[0]*u,o[1]*u,12*u,10*u);
    });
    ctx.restore();
  }
  /* Notre-Dame twin towers + nave + spire */
  if(parVisible(PAR.notreDame.x,PAR.notreDame.y,900)){
    var nd=PAR.notreDame;
    parRectWorld(nd.x+70,nd.y,190,74,0.03,"#7d7264",
      "rgba(245,236,214,.9)",Math.max(1.2,1.8*sc));
    parRectWorld(nd.x+70,nd.y,150,48,0.03,"#5e666f",null);
    [-26,26].forEach(function(off){
      parRectWorld(nd.x-38,nd.y+off,46,46,0.03,"#8d8172",
        "rgba(245,236,214,.95)",Math.max(1.2,1.8*sc));
      var ts=toScreen(nd.x-38,nd.y+off);
      ctx.fillStyle="#332e26";
      ctx.fillRect(ts[0]-3*u,ts[1]-9*u,6*u,18*u);
      ctx.strokeStyle="rgba(245,236,214,.9)";
      ctx.lineWidth=Math.max(1.1,1.5*u);
      ctx.strokeRect(ts[0]-3*u,ts[1]-9*u,6*u,18*u);
    });
    var nds=toScreen(nd.x+52,nd.y);
    ctx.strokeStyle="#e8dcc0";ctx.lineWidth=Math.max(1.6,2.4*u);
    ctx.lineCap="round";ctx.beginPath();
    ctx.moveTo(nds[0],nds[1]);
    ctx.lineTo(nds[0]+4*u,nds[1]-34*u);ctx.stroke();
    ctx.fillStyle="#fff6da";ctx.beginPath();
    ctx.arc(nds[0]+4*u,nds[1]-37*u,Math.max(1.8,3*u),0,7);
    ctx.fill();
    for(var bt=0;bt<5;bt++){
      parRectWorld(nd.x+16+bt*34,nd.y+48,12,26,0.5,
        "#6e6455",null);
      parRectWorld(nd.x+16+bt*34,nd.y-48,12,26,-0.5,
        "#6e6455",null);
    }
  }
  /* Louvre wings + glass pyramid */
  if(parVisible(PAR.louvre.x,PAR.louvre.y,950)){
    var lv=PAR.louvre;
    parRectWorld(lv.x,lv.y+120,64,300,0.06,"#7d7264",
      "rgba(245,236,214,.85)",Math.max(1.2,1.8*sc));
    parRectWorld(lv.x,lv.y-120,64,300,0.06,"#7d7264",
      "rgba(245,236,214,.85)",Math.max(1.2,1.8*sc));
    parRectWorld(lv.x-90,lv.y,120,64,0.06,"#6e6455",null);
    parRectWorld(lv.x+8,lv.y,150,190,0.06,
      "rgba(216,204,176,.9)",null); /* courtyard */
    [-150,-90,-30,30,90,150].forEach(function(off){
      parRectWorld(lv.x,lv.y+off,72,44,0.06,"#454f5c",
        "rgba(245,236,214,.85)",Math.max(1,1.4*sc));
    });
    parPolyWorld([[lv.x+70,lv.y+54],[lv.x+124,lv.y],
      [lv.x+70,lv.y-54],[lv.x+16,lv.y]],
      "rgba(140,190,215,.94)","rgba(240,250,255,.95)",
      Math.max(1.3,2*sc));
    parLineWorld([[lv.x+70,lv.y+54],[lv.x+70,lv.y-54]],
      "rgba(240,250,255,.65)",Math.max(1,1.4*sc));
    parLineWorld([[lv.x+16,lv.y],[lv.x+124,lv.y]],
      "rgba(240,250,255,.45)",Math.max(1,1.2*sc));
  }
  /* Sacre-Coeur-form white domes north */
  if(parVisible(PAR.sacre.x,PAR.sacre.y,950)){
    var sac=PAR.sacre;
    parRectWorld(sac.x,sac.y,152,86,0.1,"#d8d2c2",
      "rgba(255,252,244,.95)",Math.max(1.2,1.8*sc));
    [[0,26,34],[-58,-6,22],[58,-6,22],[-30,44,16],[30,44,16]]
    .forEach(function(dm){
      var ds=toScreen(sac.x+dm[0],sac.y+dm[1]);
      ctx.fillStyle="#f4efe2";ctx.beginPath();
      ctx.arc(ds[0],ds[1],dm[2]*u,0,7);ctx.fill();
      ctx.strokeStyle="rgba(190,180,160,.92)";
      ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
      ctx.strokeStyle="rgba(190,180,160,.9)";
      ctx.lineWidth=Math.max(1,1.4*u);
      for(var rb=0;rb<6;rb++){
        var ra=rb/6*Math.PI*2;
        ctx.beginPath();ctx.moveTo(ds[0],ds[1]);
        ctx.lineTo(ds[0]+Math.cos(ra)*dm[2]*u,
          ds[1]+Math.sin(ra)*dm[2]*u);ctx.stroke();
      }
    });
    var sps=toScreen(sac.x,sac.y+26);
    ctx.strokeStyle="#e8dcc0";ctx.lineWidth=Math.max(1.5,2.2*u);
    ctx.lineCap="round";ctx.beginPath();
    ctx.moveTo(sps[0],sps[1]);
    ctx.lineTo(sps[0]+3*u,sps[1]-30*u);ctx.stroke();
  }
  /* Pantheon + Invalides domes */
  [[PAR.pantheon,"#6e767f"],[PAR.invalides,"#a8885e"]]
  .forEach(function(pr){
    var dm2=pr[0];
    if(!parVisible(dm2.x,dm2.y,850))return;
    parRectWorld(dm2.x,dm2.y,122,86,0.08,"#7d7264",
      "rgba(245,236,214,.88)",Math.max(1.2,1.8*sc));
    parRectWorld(dm2.x,dm2.y,96,60,0.08,"#6b6257",
      "rgba(245,236,214,.5)",Math.max(1,1.4*sc));
    var ds2=toScreen(dm2.x,dm2.y);
    ctx.fillStyle=pr[1];ctx.beginPath();
    ctx.arc(ds2[0],ds2[1],27*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(245,236,214,.95)";
    ctx.lineWidth=Math.max(1.3,1.9*u);ctx.stroke();
    ctx.strokeStyle="rgba(40,36,30,.6)";
    ctx.lineWidth=Math.max(1,1.5*u);
    for(var rb2=0;rb2<8;rb2++){
      var ra2=rb2/8*Math.PI*2;
      ctx.beginPath();ctx.moveTo(ds2[0],ds2[1]);
      ctx.lineTo(ds2[0]+Math.cos(ra2)*27*u,
        ds2[1]+Math.sin(ra2)*27*u);ctx.stroke();
    }
    ctx.strokeStyle="#fff6da";ctx.lineWidth=Math.max(1.5,2.2*u);
    ctx.lineCap="round";ctx.beginPath();
    ctx.moveTo(ds2[0],ds2[1]);
    ctx.lineTo(ds2[0]+3*u,ds2[1]-28*u);ctx.stroke();
  });
  /* Bastille column, Republique, Saint-Jacques, obelisk */
  [[PAR.bastille,"#7a828c"],[PAR.republique,"#6e7a72"]]
  .forEach(function(pr){
    if(!parVisible(pr[0].x,pr[0].y,800))return;
    var cs2=toScreen(pr[0].x,pr[0].y);
    ctx.fillStyle="rgba(69,65,58,.95)";ctx.beginPath();
    ctx.arc(cs2[0],cs2[1],52*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(224,214,192,.6)";
    ctx.lineWidth=Math.max(1.2,1.8*u);ctx.stroke();
    ctx.fillStyle=pr[1];ctx.beginPath();
    ctx.arc(cs2[0],cs2[1],15*u,0,7);ctx.fill();
    ctx.strokeStyle="rgba(245,236,214,.95)";ctx.stroke();
    ctx.strokeStyle="#e8dcc0";ctx.lineWidth=Math.max(1.6,2.4*u);
    ctx.lineCap="round";ctx.beginPath();
    ctx.moveTo(cs2[0],cs2[1]);
    ctx.lineTo(cs2[0]+3*u,cs2[1]-36*u);ctx.stroke();
    ctx.fillStyle="#c9a86a";ctx.beginPath();
    ctx.arc(cs2[0]+3*u,cs2[1]-39*u,Math.max(1.8,3.2*u),0,7);
    ctx.fill();
  });
  if(parVisible(PAR.saintJacques.x,PAR.saintJacques.y,750)){
    parRectWorld(PAR.saintJacques.x,PAR.saintJacques.y,42,42,
      0.2,"#7d7264","rgba(245,236,214,.92)",
      Math.max(1.2,1.8*sc));
    var sjs=toScreen(PAR.saintJacques.x,PAR.saintJacques.y);
    ctx.strokeStyle="#e8dcc0";ctx.lineWidth=Math.max(1.5,2.2*u);
    ctx.lineCap="round";ctx.beginPath();
    ctx.moveTo(sjs[0],sjs[1]);
    ctx.lineTo(sjs[0]+3*u,sjs[1]-30*u);ctx.stroke();
  }
  /* in-graph: Pompidou-form pipes + escalator tube.
     R2 P0-2: pale roof, muted tubes along edges only. */
  if(parVisible(PAR.pompidou.x,PAR.pompidou.y,800)){
    var pm=PAR.pompidou;
    parRectWorld(pm.x-96,pm.y+16,52,100,-0.32,
      "rgba(190,176,150,.85)",null); /* sloping plaza */
    parRectWorld(pm.x,pm.y,132,82,-0.32,"#b9c0c8",
      "rgba(235,240,246,.95)",Math.max(1.2,1.8*sc));
    parRectWorld(pm.x,pm.y,112,62,-0.32,"#ccd2d9",null);
    ["#33507e","#3a6b4e","#8a6d2a","#7e3232"].forEach(
    function(col,ci){
      var eo=ci<2?-34+ci*9:25+(ci-2)*9;
      parLineWorld([[pm.x-62,pm.y+eo+16],
        [pm.x+62,pm.y+eo-16]],col,Math.max(1.8,3.4*sc));
    });
    for(var tr2=0;tr2<7;tr2++)
      parLineWorld([[pm.x-54+tr2*18,pm.y+32-tr2*4.6],
        [pm.x-54+tr2*18,pm.y-26-tr2*4.6]],
        "rgba(90,100,112,.65)",Math.max(1,1.6*sc));
    parLineWorld([[pm.x-64,pm.y+46],[pm.x+64,pm.y-50]],
      "rgba(235,245,252,.96)",Math.max(2.4,7*sc));
    parLineWorld([[pm.x-64,pm.y+46],[pm.x+64,pm.y-50]],
      "rgba(90,110,130,.85)",Math.max(1,2*sc),
      [6*sc,6*sc]);
  }
  /* Hotel de Ville steep slate pavilions + parvis.
     R2 P0-2: pavilion roofs are rectangles with ridges,
     never power-button circles; capped footprint. */
  if(parVisible(PAR.hotelDeVille.x,PAR.hotelDeVille.y,800)){
    var hv=PAR.hotelDeVille;
    parRectWorld(hv.x,hv.y-72,156,42,0.12,
      "rgba(216,204,176,.92)",null); /* parvis */
    parRectWorld(hv.x,hv.y,136,70,0.12,"#7d7264",
      "rgba(245,236,214,.95)",Math.max(1.2,1.8*sc));
    parRectWorld(hv.x,hv.y,104,44,0.12,
      "rgba(216,204,176,.75)",null); /* courtyard */
    [-48,0,48].forEach(function(off){
      parRectWorld(hv.x+off,hv.y,38,52,0.12,"#454f5c",
        "rgba(235,240,246,.92)",Math.max(1.1,1.6*sc));
      parRectWorld(hv.x+off,hv.y,22,34,0.12,"#5a6672",null);
      parLineWorld([[hv.x+off-14,hv.y+20],
        [hv.x+off+14,hv.y-20]],"rgba(245,236,214,.85)",
        Math.max(1,1.6*sc));
      var ps=toScreen(hv.x+off,hv.y);
      ctx.strokeStyle="#e8dcc0";
      ctx.lineWidth=Math.max(1.3,2*u);ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(ps[0],ps[1]);
      ctx.lineTo(ps[0]+2*u,ps[1]-20*u);ctx.stroke();
      ctx.fillStyle="#fff6da";ctx.beginPath();
      ctx.arc(ps[0]+2*u,ps[1]-22*u,Math.max(1.6,2.6*u),0,7);
      ctx.fill();
    });
    /* facade window rhythm, two rows */
    [-28,-38].forEach(function(off){
      parLineWorld([[hv.x-62,hv.y+off],[hv.x+62,hv.y+off-14]],
        "rgba(255,226,165,.8)",Math.max(1.2,2.2*sc),
        [4*sc,7*sc]);
    });
  }
  /* Place des Vosges pavilion ring */
  if(parVisible(PAR.vosges.x,PAR.vosges.y,850)){
    var vg=PAR.vosges;
    for(var vp=0;vp<14;vp++){
      var va=vp/14*Math.PI*2;
      parRectWorld(vg.x+Math.cos(va)*(vg.rx+27),
        vg.y+Math.sin(va)*(vg.ry+27),54,35,va,
        vp%2?"#7a4e3a":"#6a4232","rgba(245,232,205,.85)",
        Math.max(1,1.5*sc));
      parRectWorld(vg.x+Math.cos(va)*(vg.rx+27),
        vg.y+Math.sin(va)*(vg.ry+27),40,22,va,
        "#4e5866",null); /* slate roofs */
    }
  }
  /* cafe terraces from food POIs: awning + tables, generic */
  if(sc>0.9&&currentMap&&currentMap.details&&
     currentMap.details.pois){
    var shown=0;
    currentMap.details.pois.forEach(function(poi,pi){
      if(shown>=8||pi%4)return;
      if(!parVisible(poi[0],poi[1],300))return;
      shown++;
      var s=toScreen(poi[0],poi[1]);
      ctx.save();ctx.translate(s[0],s[1]);
      ctx.rotate(camPhi-0.35);
      var aw=Math.min(34,13*sc),ah=Math.min(12,5*sc);
      ctx.fillStyle=pi%8?"rgba(122,32,44,.96)":
        "rgba(30,92,58,.96)";
      roundRect(-aw/2,-ah/2,aw,ah,2);ctx.fill();
      ctx.strokeStyle="rgba(245,236,214,.9)";ctx.lineWidth=1.3;
      roundRect(-aw/2,-ah/2,aw,ah,2);ctx.stroke();
      ctx.fillStyle="rgba(245,242,232,.92)";
      for(var tb=0;tb<4;tb++){
        ctx.beginPath();
        ctx.arc(-aw/2+5+tb*(aw-10)/3,ah*0.95,1.9,0,7);
        ctx.fill();
      }
      ctx.restore();
    });
  }
}

/* ---- transit + ambient traffic (render-only, right-hand):
   white/green-teal city bus, ambient dark taxi white sign,
   scooter swarm, white van, bateau on the Seine. ---- */
function parRoutePoints(street){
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
function parPointAlong(rawPts,dist){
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
function parFadeNear(x,y){
  if(!G||!G.player)return 0.96;
  var pd=Math.hypot(x-G.player.x,y-G.player.y);
  return pd<46?0.22+0.74*Math.max(0,(pd-24)/22):0.96;
}
function parLanePos(pos,ang,off){
  /* right-hand traffic: offset to the right of travel */
  return {x:pos.x+Math.sin(ang)*off,y:pos.y-Math.cos(ang)*off};
}
function drawParisBus(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=parFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.42)";
  ctx.beginPath();ctx.ellipse(3,5,24,7,0,0,7);ctx.fill();
  /* white/green-teal generic city bus, no operator logo */
  ctx.fillStyle="#eef2f0";
  roundRect(-22,-6.2,44,12.4,2.8);ctx.fill();
  ctx.strokeStyle="rgba(20,70,60,.85)";ctx.lineWidth=0.8;
  roundRect(-22,-6.2,44,12.4,2.8);ctx.stroke();
  ctx.fillStyle="#0e7c6b";
  ctx.fillRect(-22,-6.2,44,3.6);
  ctx.fillRect(-22,2.6,44,3.6);
  ctx.fillStyle="rgba(24,38,52,.94)";
  ctx.fillRect(-20,-2.4,34,2);
  ctx.fillRect(-20,0.6,34,2);
  ctx.fillStyle="#dfe6e2";
  roundRect(-15,-3,26,6,1.6);ctx.fill();
  ctx.fillStyle="#111827";
  ctx.fillRect(17.8,-4.4,3.6,8.8);
  ctx.fillStyle="#facc15";
  ctx.fillRect(18.6,-3,2,6);
  ctx.fillStyle="#fff7cc";
  ctx.beginPath();ctx.arc(21.6,-3.8,1.05,0,7);
  ctx.arc(21.6,3.8,1.05,0,7);ctx.fill();
  ctx.fillStyle="#f8fafc"; /* French plate, blue band */
  ctx.fillRect(-22.6,-2.2,1.5,4.4);
  ctx.fillStyle="#2563eb";
  ctx.fillRect(-22.6,-2.2,1.5,1.1);
  ctx.restore();
}
function drawParisAmbientTaxi(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=parFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.4)";
  ctx.beginPath();ctx.ellipse(2.4,3.8,12,5,0,0,7);ctx.fill();
  ctx.fillStyle="#2e3442"; /* dark sedan, any-colour taxi */
  roundRect(-11,-4.8,22,9.6,3.2);ctx.fill();
  ctx.strokeStyle="rgba(220,232,248,.7)";ctx.lineWidth=0.7;
  roundRect(-11,-4.8,22,9.6,3.2);ctx.stroke();
  ctx.fillStyle="#111827";
  roundRect(-6.4,-4,11.6,8,2.4);ctx.fill();
  ctx.fillStyle="#2e3442";
  roundRect(-4.8,-3.2,8.4,6.4,1.8);ctx.fill();
  /* white roof sign, green free dot */
  ctx.fillStyle="#f8fafc";
  roundRect(-2.4,-2.8,7.6,5.6,1.4);ctx.fill();
  ctx.strokeStyle="rgba(40,44,52,.75)";ctx.lineWidth=0.7;
  roundRect(-2.4,-2.8,7.6,5.6,1.4);ctx.stroke();
  ctx.fillStyle="#22c55e";
  ctx.beginPath();ctx.arc(3.6,0,1.5,0,7);ctx.fill();
  ctx.fillStyle="#14181e";
  ctx.font="900 3.4px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("TAXI",0.2,0);
  ctx.fillStyle="#fff6d8";
  ctx.beginPath();ctx.arc(10.4,-3.2,1.15,0,7);
  ctx.arc(10.4,3.2,1.15,0,7);ctx.fill();
  ctx.fillStyle="#f8fafc";
  ctx.fillRect(-11.6,-2,1.4,4);
  ctx.fillStyle="#2563eb";
  ctx.fillRect(-11.6,-2,1.4,1);
  ctx.restore();
}
function drawParisScooter(x,y,ang,sc,col){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=parFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.38)";
  ctx.beginPath();ctx.ellipse(1.6,2.6,6.4,2.8,0.4,0,7);
  ctx.fill();
  /* scooter + rider + top box: Paris identity */
  ctx.fillStyle=col||"#374151";
  roundRect(-5.4,-1.9,10.8,3.8,1.8);ctx.fill();
  ctx.strokeStyle="rgba(10,14,20,.85)";ctx.lineWidth=0.6;
  roundRect(-5.4,-1.9,10.8,3.8,1.8);ctx.stroke();
  ctx.fillStyle="#111827";
  ctx.beginPath();ctx.arc(5.2,0,1.7,0,7);
  ctx.arc(-5,0,1.7,0,7);ctx.fill();
  ctx.fillStyle="#1c2431"; /* rider torso + helmet */
  ctx.beginPath();ctx.ellipse(-0.6,0,3.2,2.2,0,0,7);ctx.fill();
  ctx.fillStyle="#e8eef4";
  ctx.beginPath();ctx.arc(1.8,0,1.9,0,7);ctx.fill();
  ctx.fillStyle="#2c3138"; /* top box */
  roundRect(-7.6,-2.2,3.4,4.4,1);ctx.fill();
  ctx.fillStyle="#fff6d8";
  ctx.beginPath();ctx.arc(6.2,0,1,0,7);ctx.fill();
  ctx.restore();
}
function drawParisVan(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=parFadeNear(x,y);
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.4)";
  ctx.beginPath();ctx.ellipse(2.6,4,13,5.4,0,0,7);ctx.fill();
  ctx.fillStyle="#eef1f4";
  roundRect(-12.4,-5.2,24.8,10.4,2.4);ctx.fill();
  ctx.strokeStyle="rgba(70,80,92,.8)";ctx.lineWidth=0.7;
  roundRect(-12.4,-5.2,24.8,10.4,2.4);ctx.stroke();
  ctx.fillStyle="#c9d2da";
  ctx.fillRect(-11.6,-4.2,15,8.4);
  ctx.fillStyle="#16222e";
  ctx.fillRect(6.4,-4,4.6,8);
  ctx.fillStyle="#f8fafc";
  ctx.fillRect(-13,-2.2,1.4,4.4);
  ctx.fillStyle="#2563eb";
  ctx.fillRect(-13,-2.2,1.4,1.1);
  ctx.restore();
}
function drawParisBateau(x,y,ang,sc){
  var s=toScreen(x,y);
  ctx.save();ctx.globalAlpha=0.96;
  ctx.translate(s[0],s[1]);ctx.rotate(camPhi-ang);
  ctx.scale(sc,sc);
  ctx.fillStyle="rgba(0,0,0,.35)";
  ctx.beginPath();ctx.ellipse(4,6,40,8,0,0,7);ctx.fill();
  /* glass-top bateau, generic, no operator name */
  ctx.fillStyle="#2c3a46";
  roundRect(-38,-7,76,14,6);ctx.fill();
  ctx.strokeStyle="rgba(224,214,192,.8)";ctx.lineWidth=0.9;
  roundRect(-38,-7,76,14,6);ctx.stroke();
  ctx.fillStyle="rgba(150,200,225,.85)";
  roundRect(-26,-5,48,10,4);ctx.fill();
  ctx.strokeStyle="rgba(240,250,255,.7)";ctx.lineWidth=0.7;
  for(var rib=-3;rib<=3;rib++){
    ctx.beginPath();ctx.moveTo(rib*7-2,-5);
    ctx.lineTo(rib*7-2,5);ctx.stroke();
  }
  ctx.fillStyle="#f4f1e8";
  roundRect(24,-4.6,10,9.2,2);ctx.fill();
  ctx.fillStyle="#ffd76a";
  ctx.beginPath();ctx.arc(37,0,1.6,0,7);ctx.fill();
  ctx.restore();
}
function parisTransitPositions(nowMs){
  var t=(nowMs||performance.now())/1000,out=[];
  var rivoli=parRoutePoints("Rue de Rivoli");
  if(rivoli.length>1){
    var p=parPointAlong(rivoli,140+t*9);
    out.push({kind:"cityBus",x:Math.round(p.x),
      y:Math.round(p.y)});
    var p2=parPointAlong(rivoli,560-t*11);
    out.push({kind:"darkTaxi",x:Math.round(p2.x),
      y:Math.round(p2.y)});
  }
  var seb=parRoutePoints("Boulevard de Sébastopol");
  if(seb.length>1){
    var p3=parPointAlong(seb,180+t*10);
    out.push({kind:"cityBus",x:Math.round(p3.x),
      y:Math.round(p3.y)});
    var p4=parPointAlong(seb,620-t*13);
    out.push({kind:"scooter",x:Math.round(p4.x),
      y:Math.round(p4.y)});
  }
  var ant=parRoutePoints("Rue Saint-Antoine");
  if(ant.length>1){
    var p5=parPointAlong(ant,90+t*10);
    out.push({kind:"whiteVan",x:Math.round(p5.x),
      y:Math.round(p5.y)});
  }
  var bx=-700+((t*14)%1400);
  out.push({kind:"bateau",x:Math.round(bx),
    y:Math.round(parSeineY(bx)+18)});
  out.push({kind:"metro",x:PAR.metroEntrances[0].x,
    y:PAR.metroEntrances[0].y});
  return out;
}
function drawParisTransit(sc,nowMs){
  if(!isParisTheme()||sc<0.45)return;
  var t=(nowMs||performance.now())/1000;
  /* bateau on the Seine, eastbound then westbound lane */
  var bx=-760+((t*15)%1520);
  if(parVisible(bx,parSeineY(bx),460))
    drawParisBateau(bx,parSeineY(bx)+20,0,sc);
  var bx2=760-((t*12+500)%1520);
  if(parVisible(bx2,parSeineY(bx2),460))
    drawParisBateau(bx2,parSeineY(bx2)-22,Math.PI,sc);
  if(typeof EDGES==="undefined"||sc<0.35)return; /* to9-intro: continuous shoreDetail entry */
  var rivoli=parRoutePoints("Rue de Rivoli");
  if(rivoli.length>1){
    var p1=parPointAlong(rivoli,140+t*9);
    var q1=parLanePos(p1,p1.ang,5.2);
    if(parVisible(q1.x,q1.y,300))
      drawParisBus(q1.x,q1.y,p1.ang,sc);
    var p1b=parPointAlong(rivoli,560-t*11);
    var a1b=p1b.ang+Math.PI;
    var q1b=parLanePos(p1b,a1b,4.8);
    if(parVisible(q1b.x,q1b.y,280))
      drawParisAmbientTaxi(q1b.x,q1b.y,a1b,sc);
  }
  var seb=parRoutePoints("Boulevard de Sébastopol");
  if(seb.length>1){
    var p2=parPointAlong(seb,180+t*10);
    var q2=parLanePos(p2,p2.ang,5.2);
    if(parVisible(q2.x,q2.y,300))
      drawParisBus(q2.x,q2.y,p2.ang,sc);
    /* scooter pair filtering past */
    [0,26].forEach(function(off,si){
      var p2b=parPointAlong(seb,620-t*13+off);
      var a2b=p2b.ang+Math.PI;
      var q2b=parLanePos(p2b,a2b,3.4+si*1.6);
      if(parVisible(q2b.x,q2b.y,260))
        drawParisScooter(q2b.x,q2b.y,a2b,sc,
          si?"#7a2e35":"#374151");
    });
  }
  var ant=parRoutePoints("Rue Saint-Antoine");
  if(ant.length>1){
    var p3=parPointAlong(ant,90+t*10);
    var q3=parLanePos(p3,p3.ang,5);
    if(parVisible(q3.x,q3.y,280))
      drawParisVan(q3.x,q3.y,p3.ang,sc);
  }
}

/* ---- French markings: passage pieton bands, shark teeth
   (cedez-le-passage), STOP line + legend, BUS couloir,
   green piste cyclable, 30 roundels, sens unique arrows,
   blue parking bays. Replaces Seattle paint. ---- */
function drawParisMarkings(sc,viewR){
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
    var major=e.roadClass==="major";
    /* white broken centre on two-way streets */
    if(!ONEWAY[e.i]){
      ctx.strokeStyle="rgba(245,242,232,.5)";
      ctx.lineWidth=Math.max(1,0.6*sc);ctx.lineCap="butt";
      ctx.setLineDash([5*sc,6*sc]);ctx.beginPath();
      var s1=toScreen(a.x+ux*18,a.y+uy*18);
      var s2=toScreen(b.x-ux*18,b.y-uy*18);
      ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
      ctx.stroke();ctx.setLineDash([]);
    }
    /* BUS couloir: solid line + BUS legend, right of travel */
    if(PAR.busStreets.indexOf(e.name)>=0&&e.len>90){
      var dir=ONEWAY[e.i]||1;
      var rx=-uy*dir,ry=ux*dir;
      var off=dims.casing/2-2.6;
      groundLine(a.x+ux*16+rx*off,a.y+uy*16+ry*off,
        b.x-ux*16+rx*off,b.y-uy*16+ry*off,
        "rgba(245,242,232,.75)",Math.max(1.2,0.8*sc));
      if(sc>1.2){
        var mx=a.x+ux*e.len*0.5+rx*(off-2.2);
        var my=a.y+uy*e.len*0.5+ry*(off-2.2);
        var ms=toScreen(mx,my);
        ctx.save();ctx.translate(ms[0],ms[1]);
        ctx.rotate(camPhi-Math.atan2(uy*dir,ux*dir));
        ctx.fillStyle="rgba(245,242,232,.88)";
        ctx.font="900 "+Math.min(12,Math.max(8,4*sc))+
          "px system-ui";
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText("BUS",0,0);
        ctx.restore();
      }
    }
    /* green piste cyclable on named streets */
    if(PAR.bikeStreets.indexOf(e.name)>=0&&e.len>80){
      [1,-1].forEach(function(sd){
        var off2=sd*(dims.edge-1.6);
        groundLine(a.x+ux*18+px*off2,a.y+uy*18+py*off2,
          b.x-ux*18+px*off2,b.y-uy*18+py*off2,
          "rgba(34,140,74,.5)",Math.max(1.6,2.6*sc));
      });
    }
    /* blue parking bays on minor streets, rationed */
    if(!major&&e.i%3===0&&e.len>90&&sc>1){
      var boff=dims.casing/2-1.4;
      groundLine(a.x+ux*20+px*boff,a.y+uy*20+py*boff,
        b.x-ux*20+px*boff,b.y-uy*20+py*boff,
        "rgba(37,99,235,.55)",Math.max(1.2,0.9*sc));
    }
    /* sens unique arrows in the right lane */
    if(ONEWAY[e.i]){
      var dir2=ONEWAY[e.i],avx=ux*dir2,avy=uy*dir2;
      var rx2=avy,ry2=-avx;
      var lane=dims.laneOff*0.9;
      for(var d=38;d<e.len-26;d+=60){
        groundArrow(a.x+ux*d+rx2*lane,a.y+uy*d+ry2*lane,
          Math.atan2(avy,avx),8.5,null);
      }
    }
    /* 30 roundel road paint, rationed on majors */
    if(major&&e.i%6===2&&e.len>110&&sc>0.9){
      var cx2=a.x+ux*e.len*0.5,cy2=a.y+uy*e.len*0.5;
      var cs=toScreen(cx2,cy2);
      ctx.save();ctx.translate(cs[0],cs[1]);
      ctx.rotate(camPhi-Math.atan2(uy,ux));
      ctx.strokeStyle="rgba(198,47,47,.85)";
      ctx.lineWidth=Math.max(1.6,1.4*sc);
      ctx.beginPath();ctx.arc(0,0,7*sc,0,7);ctx.stroke();
      ctx.fillStyle="rgba(245,242,232,.92)";
      ctx.font="900 "+Math.min(13,Math.max(8,5.4*sc))+
        "px system-ui";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText("30",0,0.5);
      ctx.restore();
    }
  });
  /* junctions: passage pieton + shark teeth / STOP */
  f.junctions.forEach(function(j){
    if(j.deg<3||!visible(j.x,j.y,70))return;
    var hasMajor=j.arms.some(function(a){return a.cls==="major";});
    j.arms.forEach(function(arm){
      if(arm.len<52)return;
      var dims=roadDims(arm.cls);
      var crossAt=dims.casing/2+3.8;
      var px=-arm.uy,py=arm.ux;
      if(j.signalised||arm.cls==="major"){
        /* passage pieton: broad white bands, full width */
        ctx.strokeStyle="rgba(245,242,232,.72)";
        ctx.lineWidth=2.2*sc;ctx.lineCap="butt";
        for(var st=-3;st<=3;st++){
          var cx=j.x+arm.ux*crossAt+px*st*dims.edge*0.27;
          var cy=j.y+arm.uy*crossAt+py*st*dims.edge*0.27;
          var q1=toScreen(cx-arm.ux*3.4,cy-arm.uy*3.4);
          var q2=toScreen(cx+arm.ux*3.4,cy+arm.uy*3.4);
          ctx.beginPath();ctx.moveTo(q1[0],q1[1]);
          ctx.lineTo(q2[0],q2[1]);ctx.stroke();
        }
        /* stop line across the RIGHT approach lane */
        var lx=j.x+arm.ux*(crossAt+6.2);
        var ly=j.y+arm.uy*(crossAt+6.2);
        groundLine(lx,ly,lx-px*dims.edge*0.92,
          ly-py*dims.edge*0.92,
          "rgba(245,242,232,.68)",Math.max(1.2,0.9*sc));
      }else if(arm.cls==="minor"&&hasMajor){
        /* shark teeth (dents de requin): cedez-le-passage */
        var gx=j.x+arm.ux*(crossAt+5);
        var gy=j.y+arm.uy*(crossAt+5);
        ctx.fillStyle="rgba(245,242,232,.85)";
        for(var tooth=0;tooth<4;tooth++){
          var tf=(tooth+0.5)/4;
          var tx=gx-px*dims.edge*0.92*tf;
          var ty=gy-py*dims.edge*0.92*tf;
          var t1=toScreen(tx,ty);
          var t2=toScreen(tx+px*2.6,ty+py*2.6);
          var t3=toScreen(tx+arm.ux*3.4-px*1.3,
            ty+arm.uy*3.4-py*1.3);
          ctx.beginPath();
          ctx.moveTo(t1[0],t1[1]);ctx.lineTo(t2[0],t2[1]);
          ctx.lineTo(t3[0],t3[1]);ctx.closePath();ctx.fill();
        }
        if(sc>1.35){
          var sx2=j.x+arm.ux*(crossAt+11)-px*dims.laneOff;
          var sy2=j.y+arm.uy*(crossAt+11)-py*dims.laneOff;
          var ss=toScreen(sx2,sy2);
          ctx.save();ctx.translate(ss[0],ss[1]);
          ctx.rotate(camPhi-Math.atan2(-arm.uy,-arm.ux));
          ctx.fillStyle="rgba(245,242,232,.75)";
          ctx.font="900 "+Math.min(11,Math.max(8,3.8*sc))+
            "px system-ui";
          ctx.textAlign="center";ctx.textBaseline="middle";
          ctx.fillText("STOP",0,0);
          ctx.restore();
        }
      }
    });
  });
}

/* ---- French signs: blue enamel plaque, sens interdit (B1),
   sens unique (C12), cedez-le-passage (AB3), STOP (AB4),
   priorite a droite (AB1), 30 limit (B14), parking (C1a),
   metro Guimard-form entrance, direction fingerposts, bus
   stop, taxi station, Morris column, Wallace fountain.
   Blades/signals from shared furniture, culled readable. ---- */
function parSignAt(x,y,paint,u){
  var s=toScreen(x,y);
  if(s[0]<-140||s[0]>W+140||s[1]<-140||s[1]>H+140)return;
  ctx.save();ctx.translate(s[0],s[1]);paint(u);ctx.restore();
}
function paintParPlaque(u,text){
  var w=Math.max(52*u,(text.length*5.4+18)*u),h=17*u;
  signPost(u,19*u);
  ctx.fillStyle="#1d4e89"; /* blue enamel, green frame */
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#1e5c3a";ctx.lineWidth=2*u;
  roundRect(-w/2+1*u,-h/2+1*u,w-2*u,h-2*u,1.6*u);ctx.stroke();
  ctx.strokeStyle="rgba(248,250,252,.85)";ctx.lineWidth=0.9*u;
  roundRect(-w/2+2.6*u,-h/2+2.6*u,w-5.2*u,h-5.2*u,1.2*u);
  ctx.stroke();
  ctx.fillStyle="#f8fafc";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+(7.6*u)+"px system-ui";
  ctx.fillText(text,0,0.5*u);
}
function paintParSensInterdit(u){
  signPost(u,18*u);
  ctx.fillStyle="#c62f2f";ctx.beginPath();
  ctx.arc(0,0,12*u,0,7);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.6*u;ctx.stroke();
  ctx.fillStyle="#f6f7f8";
  ctx.fillRect(-8.4*u,-2.7*u,16.8*u,5.4*u);
}
function paintParSensUnique(u){
  var w=27*u,h=16*u;signPost(u,17*u);
  ctx.fillStyle="#14509e";
  roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.3*u;
  roundRect(-w/2+1*u,-h/2+1*u,w-2*u,h-2*u,1.6*u);ctx.stroke();
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.moveTo(-11*u,-3*u);ctx.lineTo(3*u,-3*u);
  ctx.lineTo(3*u,-6.4*u);ctx.lineTo(12*u,0);
  ctx.lineTo(3*u,6.4*u);ctx.lineTo(3*u,3*u);
  ctx.lineTo(-11*u,3*u);ctx.closePath();ctx.fill();
}
function paintParCedez(u){
  signPost(u,19*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.moveTo(-13*u,-10*u);ctx.lineTo(13*u,-10*u);
  ctx.lineTo(0,12*u);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3.4*u;
  ctx.lineJoin="round";ctx.stroke();
}
function paintParStop(u){
  signPost(u,19*u);
  ctx.fillStyle="#c62f2f";ctx.beginPath();
  for(var i=0;i<8;i++){
    var a=i/8*Math.PI*2+Math.PI/8;
    var px=Math.cos(a)*13*u,py=Math.sin(a)*13*u;
    if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
  }
  ctx.closePath();ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.6*u;ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(8.4*u)+"px system-ui";
  ctx.fillText("STOP",0,0.5*u);
}
function paintParPriorite(u){
  signPost(u,19*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.moveTo(0,-13*u);ctx.lineTo(12*u,9*u);
  ctx.lineTo(-12*u,9*u);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3*u;
  ctx.lineJoin="round";ctx.stroke();
  ctx.strokeStyle="#14181e";ctx.lineWidth=2.4*u;
  ctx.lineCap="round";
  ctx.beginPath();
  ctx.moveTo(-5*u,-4*u);ctx.lineTo(5*u,5*u);
  ctx.moveTo(5*u,-4*u);ctx.lineTo(-5*u,5*u);ctx.stroke();
}
function paintParSpeed30(u){
  signPost(u,20*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.arc(0,0,13*u,0,7);ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=4.2*u;ctx.beginPath();
  ctx.arc(0,0,10.6*u,0,7);ctx.stroke();
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(12*u)+"px system-ui";
  ctx.fillText("30",0,0.6*u);
}
function paintParParking(u){
  signPost(u,19*u);
  ctx.fillStyle="#14509e";
  roundRect(-11*u,-11*u,22*u,22*u,2.4*u);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.4*u;
  roundRect(-11*u,-11*u,22*u,22*u,2.4*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(15*u)+"px system-ui";
  ctx.fillText("P",0,0.6*u);
}
function paintParMetro(u){
  /* Guimard-form entrance: green cast-iron stems, orange
     lamps, generic METROPOLITAIN lettering, stair slot.
     Evocation only, no traced design, no operator logo. */
  ctx.fillStyle="rgba(0,0,0,.35)";
  ctx.beginPath();ctx.ellipse(2*u,13*u,20*u,4.6*u,0.4,0,7);
  ctx.fill();
  ctx.fillStyle="#14181e";
  roundRect(-17*u,4*u,34*u,10*u,2*u);ctx.fill();
  ctx.strokeStyle="rgba(200,212,224,.8)";ctx.lineWidth=1.1*u;
  roundRect(-17*u,4*u,34*u,10*u,2*u);ctx.stroke();
  ctx.strokeStyle="rgba(140,155,170,.85)";ctx.lineWidth=1*u;
  for(var stp=0;stp<5;stp++){
    ctx.beginPath();
    ctx.moveTo((-12+stp*6)*u,5*u);
    ctx.lineTo((-12+stp*6)*u,13*u);ctx.stroke();
  }
  [-19,19].forEach(function(off){
    ctx.strokeStyle="#1e5c3a";ctx.lineWidth=2.6*u;
    ctx.lineCap="round";
    ctx.beginPath();
    ctx.moveTo(off*u,12*u);
    ctx.quadraticCurveTo(off*1.12*u,-6*u,off*0.72*u,-15*u);
    ctx.stroke();
    var gg=ctx.createRadialGradient(off*0.72*u,-17*u,1,
      off*0.72*u,-17*u,14*u);
    gg.addColorStop(0,"rgba(255,170,80,.65)");
    gg.addColorStop(1,"rgba(255,170,80,0)");
    ctx.fillStyle=gg;ctx.beginPath();
    ctx.arc(off*0.72*u,-17*u,14*u,0,7);ctx.fill();
    ctx.fillStyle="#f59e0b";ctx.beginPath();
    ctx.arc(off*0.72*u,-17*u,3.8*u,0,7);ctx.fill();
    ctx.fillStyle="rgba(255,240,214,.95)";ctx.beginPath();
    ctx.arc(off*0.72*u-1.1*u,-18.2*u,1.4*u,0,7);ctx.fill();
  });
  ctx.fillStyle="#1e5c3a";
  roundRect(-24*u,-13*u,48*u,11*u,3*u);ctx.fill();
  ctx.strokeStyle="rgba(240,246,240,.9)";ctx.lineWidth=1.2*u;
  roundRect(-24*u,-13*u,48*u,11*u,3*u);ctx.stroke();
  ctx.fillStyle="#f4f1e8";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(6.8*u)+"px system-ui";
  ctx.fillText("MÉTROPOLITAIN",0,-7.2*u);
}
function paintParGuide(u,text){
  var w=Math.max(62*u,(text.length*6.4+30)*u),h=18*u;
  signPost(u,21*u);
  ctx.fillStyle="rgba(0,0,0,.42)";
  roundRect(-w/2+1.6*u,-h/2+2*u,w,h,2.4*u);ctx.fill();
  ctx.fillStyle="#f4f1e8";
  roundRect(-w/2,-h/2,w,h,2.4*u);ctx.fill();
  ctx.strokeStyle="#1e5c3a";ctx.lineWidth=1.6*u;
  roundRect(-w/2,-h/2,w,h,2.4*u);ctx.stroke();
  ctx.fillStyle="#14509e";
  ctx.fillRect(-w/2,-h/2,w,4.4*u);
  ctx.fillStyle="#14181e";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="800 "+(8.6*u)+"px system-ui";
  ctx.fillText(text+" \u2192",0,2.4*u);
}
function paintParBusStop(u){
  signPost(u,21*u);
  ctx.fillStyle="#f4f1e8";
  roundRect(-11*u,-16*u,22*u,30*u,2.4*u);ctx.fill();
  ctx.strokeStyle="#22262c";ctx.lineWidth=1.2*u;
  roundRect(-11*u,-16*u,22*u,30*u,2.4*u);ctx.stroke();
  ctx.fillStyle="#0e7c6b";
  ctx.fillRect(-11*u,-16*u,22*u,9*u);
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(7.4*u)+"px system-ui";
  ctx.fillText("BUS",0,-11.4*u);
  ctx.fillStyle="#14181e";
  ctx.font="900 "+(6.4*u)+"px system-ui";
  ctx.fillText("ARRÊT",0,0.6*u);
  ctx.fillStyle="rgba(20,24,30,.7)";
  ctx.font="700 "+(4.6*u)+"px system-ui";
  ctx.fillText("BUS STOP",0,8.6*u);
}
function paintParTaxiStand(u){
  signPost(u,20*u);
  ctx.fillStyle="#1d4e89";
  roundRect(-13*u,-14*u,26*u,26*u,2.4*u);ctx.fill();
  ctx.strokeStyle="#f4f1e8";ctx.lineWidth=1.4*u;
  roundRect(-13*u,-14*u,26*u,26*u,2.4*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.font="900 "+(9*u)+"px system-ui";
  ctx.fillText("TAXI",0,-4.6*u);
  ctx.font="800 "+(5.6*u)+"px system-ui";
  ctx.fillText("STATION",0,4.2*u);
}
function paintParMorris(u){
  /* colonne Morris: green advertising column, domed cap,
     original poster art only */
  ctx.fillStyle="rgba(0,0,0,.35)";
  ctx.beginPath();ctx.ellipse(2*u,12*u,13*u,4*u,0.4,0,7);
  ctx.fill();
  ctx.fillStyle="#1e5c3a";
  roundRect(-9*u,-12*u,18*u,24*u,2*u);ctx.fill();
  ctx.strokeStyle="rgba(10,40,26,.9)";ctx.lineWidth=1.1*u;
  roundRect(-9*u,-12*u,18*u,24*u,2*u);ctx.stroke();
  ctx.fillStyle="#f4e8d0";
  ctx.fillRect(-6.6*u,-8*u,13.2*u,15*u);
  ctx.fillStyle="#c62f2f";
  ctx.fillRect(-6.6*u,-8*u,13.2*u,4.4*u);
  ctx.fillStyle="#14509e";
  ctx.beginPath();ctx.arc(0,2.4*u,3.6*u,0,7);ctx.fill();
  ctx.fillStyle="#2a6e46";ctx.beginPath();
  ctx.ellipse(0,-12*u,10*u,4.6*u,0,Math.PI,0);ctx.fill();
  ctx.fillStyle="#c9a86a";ctx.beginPath();
  ctx.arc(0,-17*u,2*u,0,7);ctx.fill();
}
function paintParWallace(u){
  /* fontaine Wallace evocation: green dome, four figures */
  ctx.fillStyle="rgba(0,0,0,.35)";
  ctx.beginPath();ctx.ellipse(2*u,11*u,12*u,3.8*u,0.4,0,7);
  ctx.fill();
  ctx.strokeStyle="#1e5c3a";ctx.lineWidth=2.4*u;
  ctx.lineCap="round";
  [-7,-2.4,2.4,7].forEach(function(off){
    ctx.beginPath();ctx.moveTo(off*u,10*u);
    ctx.lineTo(off*0.7*u,-6*u);ctx.stroke();
  });
  ctx.fillStyle="#2a6e46";ctx.beginPath();
  ctx.ellipse(0,-7*u,10.5*u,5*u,0,Math.PI,0);ctx.fill();
  ctx.strokeStyle="rgba(220,240,225,.85)";ctx.lineWidth=1.1*u;
  ctx.stroke();
  ctx.fillStyle="#c9a86a";ctx.beginPath();
  ctx.arc(0,-13*u,2.2*u,0,7);ctx.fill();
  ctx.fillStyle="rgba(150,200,225,.8)";
  ctx.beginPath();ctx.ellipse(0,10*u,8*u,2.4*u,0,0,7);ctx.fill();
}
function drawParisSigns(sc,viewR){
  if(!isParisTheme()||typeof EDGES==="undefined")return;
  if(sc<1.25)return; /* street scale only, no confetti */
  var u=Math.max(0.68,Math.min(0.95,sc/2.9));
  var guides=["Bastille","République","Châtelet","Notre-Dame"];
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
      if(parOnGreen(x,y))return;
      parSignAt(x,y,paint,u);
    }
    if(e.i%11===4&&L>90&&e.name)
      place(0.3,1,function(uu){
        paintParPlaque(uu,e.name.toUpperCase()
          .replace("BOULEVARD","BD").replace("RUE ","R. "));});
    if(e.roadClass==="minor"&&e.i%9===4&&L>90)
      place(0.35,-1,paintParSpeed30);
    if(major&&e.i%13===5&&L>110)
      place(0.55,-1,function(uu){
        paintParGuide(uu,guides[e.i%guides.length]);});
    if(PAR.busStreets.indexOf(e.name)>=0&&e.i%5===2&&L>80)
      place(0.72,-1,paintParBusStop);
    if((e.name==="Rue de Rivoli"||
        e.name==="Boulevard de Sébastopol")&&e.i%4===0&&L>70)
      place(0.45,1,paintParTaxiStand);
    if(ONEWAY[e.i]&&e.i%6===3&&L>90)
      place(0.4,-1,paintParSensUnique);
    if(ONEWAY[e.i]&&e.i%8===5&&L>90)
      place(0.78,1,paintParSensInterdit);
    if(!major&&e.i%11===6&&L>90)
      place(0.62,1,paintParCedez);
    if(!major&&e.i%13===7&&L>90)
      place(0.5,-1,paintParPriorite);
    if(major&&e.i%13===8&&L>100)
      place(0.66,1,paintParParking);
    if(!major&&e.i%17===9&&L>90)
      place(0.58,-1,paintParStop);
  });
  PAR.metroEntrances.forEach(function(me){
    if(Math.hypot(me.x-cam.x,me.y-cam.y)>viewR+40)return;
    parSignAt(me.x,me.y,paintParMetro,u);
  });
  PAR.morris.forEach(function(mc){
    if(Math.hypot(mc.x-cam.x,mc.y-cam.y)>viewR+40)return;
    parSignAt(mc.x,mc.y,paintParMorris,u);
  });
  PAR.wallace.forEach(function(wf){
    if(Math.hypot(wf.x-cam.x,wf.y-cam.y)>viewR+40)return;
    parSignAt(wf.x,wf.y,paintParWallace,u);
  });
}

/* ---- validator / evidence info ---- */
function validateParisAssets(){
  var errors=[];
  if(!currentMap||currentMap.id!=="paris-marais")
    return {ok:false,errors:["not Paris"]};
  if(!currentMap.introZoom)errors.push("introZoom off");
  if(PAR.eiffel.h!==330)errors.push("eiffel height not 330");
  if(PAR.arc.h!==50)errors.push("arc height not 50");
  if(!(PAR.eiffel.x<-500&&PAR.eiffel.y<-900))
    errors.push("eiffel not south-west backdrop");
  if(!(PAR.arc.x<-600&&PAR.arc.y>300))
    errors.push("arc not west backdrop");
  if(!(parSeineY(0)<-500))errors.push("seine not south of graph");
  if(!parInSeine(0,parSeineY(0),0))
    errors.push("seine centreline not in river");
  if(parInSeine(0,0,0))errors.push("graph centre in Seine");
  if(!parOnGreen(0,parSeineY(0)))
    errors.push("sign cull misses Seine");
  if(!parOnGreen(PAR.vosges.x,PAR.vosges.y))
    errors.push("sign cull misses Vosges");
  if(parOnGreen(0,0))errors.push("sign cull blocks the graph");
  if(!(PAR.pompidou.x>-420&&PAR.pompidou.x<-180))
    errors.push("pompidou not in-graph west");
  if(!(PAR.hotelDeVille.y<-200&&PAR.hotelDeVille.x<-340))
    errors.push("hotel de ville not south-west in-graph");
  var busPts=parRoutePoints("Rue de Rivoli");
  if(busPts.length<3)errors.push("bus route points "+busPts.length);
  var mb=Math.ceil(2600*0.22)*Math.ceil(4600*0.22)*4/1048576;
  if(mb>64)errors.push("backdrop over budget "+mb);
  /* Caption pill honest screen space + crop (London/NYC
     lessons): portrait ratio, heroes inside 12..378px at
     390 wide, Eiffel clears the pill (top y740, anchor 422). */
  var fit=Math.min(390/PAR.frame.w,844/PAR.frame.h)*1.015;
  var eiffelScreenY=422+(PAR.frame.y-PAR.eiffel.y)*fit;
  if(eiffelScreenY>716)
    errors.push("eiffel under caption pill");
  var fy1=PAR.frame.y+PAR.frame.h/2;
  var fy0=PAR.frame.y-PAR.frame.h/2;
  [[PAR.eiffel,120],[PAR.arc,110],[PAR.sacre,110],
   [PAR.bastille,90],[PAR.republique,90],[PAR.louvre,90],
   [PAR.pantheon,90],[PAR.invalides,90]
  ].forEach(function(pair){
    var sx=195+(pair[0].x-PAR.frame.x)*fit;
    if(sx-pair[1]*fit<12||sx+pair[1]*fit>378)
      errors.push("landmark cropped x="+pair[0].x);
    if(pair[0].y-pair[1]<fy0||pair[0].y+pair[1]>fy1)
      errors.push("landmark cropped y="+pair[0].y);
  });
  if(Math.abs(PAR.frame.w/PAR.frame.h-390/844)>0.09)
    errors.push("frame ratio deadband");
  var visH=844/fit;
  if(PAR.frame.y-visH/2<-2300||PAR.frame.y+visH/2>2300)
    errors.push("backdrop does not cover portrait height");
  return {ok:errors.length===0,errors:errors,
    busPoints:busPts.length,backdropMB:Math.round(mb*10)/10,
    frame:PAR.frame,district:parDistrict(0,0),
    eiffelFromGraphM:Math.round(
      Math.hypot(PAR.eiffel.x,PAR.eiffel.y)),
    eiffelScreenY:Math.round(eiffelScreenY)};
}
function parisInfo(){
  return {backdropReady:!!parBackdrop,
    transit:parisTransitPositions(),
    bake:bakeSnapshot(parBakeStats),
    validate:validateParisAssets()};
}
