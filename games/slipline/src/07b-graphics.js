"use strict";
/* =====================================================================
   MODULE 6c · GRAPHICS TECHNIQUES (2D-canvas adaptations)
   Twelve renderer techniques, adapted to a top-down canvas game.
   What already existed stays where it lives (value-noise tiles,
   silhouette car shadows, wet roads/puddles/reflections, extruded
   facades with bevel gradients); this module adds the missing or
   weak ones and strengthens the rest, in four cheap passes:

     gfxGroundPass  after wet roads, UNDER buildings/cones/cars:
                    kerb contact AO (soft shadow + ambient occlusion),
                    planar wet reflection of car silhouettes.
     gfxWorldPass   after buildings/landmark/signs, UNDER rain
                    streaks, cone edge, EXIT and car bodies:
                    volumetric fog banks, emissive bloom halos.
     gfxCarFinish   inside drawCar, on the leaned body top:
                    fake normal-map flank shading, roughness-driven
                    specular width, clear-coat highlight band,
                    detailed vector panel/mirror/crease lines
                    (the 2D stand-in for a high-poly mesh).
     gfxPostPass    end of draw():
                    ACES split-tone grade + film grain as one
                    cached third-res alpha-tint overlay, and
                    peripheral motion-blur streaks. DOM HUD is
                    never touched; alpha is capped so cones/
                    EXIT/player readability is unchanged.

   Perf contract: no shadowBlur, no per-frame gradients except two
   cached-stop full-screen grade fills, every sprite/pattern baked
   once and reused, all counts capped and distance-culled.
   ?gfx=0 disables the whole module (A/B evidence + fallback).
   Reduced motion: fog holds still, motion streaks and grain
   jitter are off, siren bloom holds a steady colour.
   ===================================================================== */
var GFX={
  enabled:!(typeof location!=="undefined"&&
    /[?&]gfx=0(&|$)/.test(location.search||"")),
  sprites:{},tints:{},
  counts:{aoEdges:0,reflections:0,fogBanks:0,blooms:0,
    carFinishes:0,streaks:0,gradeFills:0,grain:0},
  frame:0
};
function gfxHash(n){ /* deterministic 0..1, same family as rainUnit */
  var x=Math.sin(n*127.1+311.7)*43758.5453;
  return x-Math.floor(x);
}
function gfxCanvas(w,h){
  var c=document.createElement("canvas");c.width=w;c.height=h;
  return c;
}
/* Baked radial sprite in one colour (bloom halo / fog puff base). */
function gfxGlowSprite(rgb){
  var key="glow:"+rgb;
  if(GFX.sprites[key])return GFX.sprites[key];
  var c=gfxCanvas(128,128),g=c.getContext("2d");
  var gr=g.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,"rgba("+rgb+",.85)");
  gr.addColorStop(0.35,"rgba("+rgb+",.38)");
  gr.addColorStop(1,"rgba("+rgb+",0)");
  g.fillStyle=gr;g.fillRect(0,0,128,128);
  GFX.sprites[key]=c;return c;
}
/* Fog bank: overlapping soft puffs of value-noise-ish placement,
   baked once; per frame it is one drawImage per bank. */
function gfxFogSprite(){
  if(GFX.sprites.fog)return GFX.sprites.fog;
  var c=gfxCanvas(256,256),g=c.getContext("2d");
  for(var i=0;i<46;i++){
    var x=28+gfxHash(i*3+1)*200,y=58+gfxHash(i*3+2)*140;
    var r=34+gfxHash(i*3+3)*72;
    var gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,"rgba(178,200,228,.16)");
    gr.addColorStop(1,"rgba(178,200,228,0)");
    g.fillStyle=gr;
    g.beginPath();g.arc(x,y,r,0,7);g.fill();
  }
  /* feather the tile edges so banks never show a rectangle */
  g.globalCompositeOperation="destination-in";
  var mask=g.createRadialGradient(128,128,40,128,128,128);
  mask.addColorStop(0,"rgba(0,0,0,1)");
  mask.addColorStop(1,"rgba(0,0,0,0)");
  g.fillStyle=mask;g.fillRect(0,0,256,256);
  GFX.sprites.fog=c;return c;
}
/* ACES grade + film grain in ONE cached third-res overlay:
   split-tone (warm highlights, cool shadows) with monochrome
   speckle baked in, composited once per frame source-over.
   Round 02 (reviewer P1): the round-01 overlay washed the frame
   (bright mid stop lifted every black). Soft-light lightens
   above 128 and darkens below, so the mid stop now sits at
   neutral, the shadow stop is deep saturated blue and the
   S-curve bottom is near-black: black point and saturation are
   restored while the warm/cool split stays. Third-res (was
   half) cuts the scaled-blend source pixels ~55%, and the
   composite is plain source-over alpha tint, not soft-light:
   blend modes force a dest-read + per-pixel math in software
   raster (post pass was the module's biggest cost, 6.4ms/draw
   in the round-02 probe); source-over takes the fast path.
   Alpha is baked into the stops: warm lift only at the top,
   deep blue darkening at the bottom, near-clear mid, so the
   black point is deepened, never lifted.
   Rebuilt only when the viewport size changes. */
function gfxGradeOverlay(){
  var key="grade:"+W+"x"+H;
  if(GFX.sprites[key])return GFX.sprites[key];
  Object.keys(GFX.sprites).forEach(function(k){
    if(k.indexOf("grade:")===0)delete GFX.sprites[k];});
  var w=Math.max(2,Math.ceil(W/3)),h=Math.max(2,Math.ceil(H/3));
  var c=gfxCanvas(w,h),g=c.getContext("2d");
  var grade=g.createLinearGradient(0,0,0,h);
  grade.addColorStop(0,"rgba(255,170,90,.16)");
  grade.addColorStop(0.55,"rgba(120,135,160,.05)");
  grade.addColorStop(1,"rgba(10,24,64,.24)");
  g.fillStyle=grade;g.fillRect(0,0,w,h);
  /* contrast S-curve fake: lift the top, deepen the bottom */
  var curve=g.createLinearGradient(0,0,0,h);
  curve.addColorStop(0,"rgba(255,240,214,.08)");
  curve.addColorStop(0.5,"rgba(128,128,128,0)");
  curve.addColorStop(1,"rgba(2,5,14,.22)");
  g.fillStyle=curve;g.fillRect(0,0,w,h);
  /* film grain speckle (procedural noise) */
  var dots=Math.floor(w*h/30);
  for(var i=0;i<dots;i++){
    var v=gfxHash(i*7+5)>0.5?235:20;
    g.fillStyle="rgba("+v+","+v+","+v+","+
      (0.05+gfxHash(i*7+6)*0.13).toFixed(2)+")";
    g.fillRect(gfxHash(i*7+1)*w,gfxHash(i*7+2)*h,0.9,0.9);
  }
  GFX.sprites[key]=c;return c;
}
/* Tinted copy of a car silhouette shadow sprite, for the planar
   wet reflection. Baked once per model/size/colour, capped. */
function gfxTintedSilhouette(model,L,Wd,rgb){
  var sprite=carShadowSprite(model,L,Wd);
  var key=model.key+":"+sprite.Lb+"x"+sprite.Wb+":"+rgb;
  if(GFX.tints[key])return GFX.tints[key];
  if(Object.keys(GFX.tints).length>=24)GFX.tints={};
  var c=gfxCanvas(sprite.canvas.width,sprite.canvas.height);
  var g=c.getContext("2d");
  g.drawImage(sprite.canvas,0,0);
  g.globalCompositeOperation="source-in";
  g.fillStyle="rgb("+rgb+")";g.fillRect(0,0,c.width,c.height);
  var out={canvas:c,Lb:sprite.Lb,Wb:sprite.Wb};
  GFX.tints[key]=out;return out;
}
function gfxWet(){return (typeof RAIN!=="undefined")?RAIN.wet:0;}
function gfxNight(){return (G&&G.cfg&&G.cfg.night)||0;}

/* ---- ground pass: kerb AO + planar wet car reflections ---- */
function gfxGroundPass(sc,viewR){
  /* first pass of the frame resets every count, so a stubbed
     later pass reads 0 instead of last frame's numbers */
  GFX.counts={aoEdges:0,reflections:0,fogBanks:0,blooms:0,
    carFinishes:0,streaks:0,gradeFills:0,grain:0};
  if(!GFX.enabled||sc<0.8)return;
  /* Ambient occlusion where asphalt meets kerb: two batched
     strokes (wide/faint, narrow/darker) along both road edges =
     a penumbra, no shadowBlur. Junction discs already mask the
     overlap. This is the contact shadow that grounds the street
     canyon; building-base AO is in the baked detail layer. */
  var passes=[[2.6,0.07],[1.1,0.13]];
  for(var pi=0;pi<passes.length;pi++){
    ctx.strokeStyle="rgba(3,6,12,"+passes[pi][1]+")";
    ctx.lineWidth=Math.max(1,passes[pi][0]*sc);
    ctx.lineCap="round";ctx.beginPath();
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b];
      if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>
        viewR+e.len/2)return;
      var dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
      var eo=roadDims(e.roadClass).asphalt/2-0.7;
      var ox=-dy/len*eo,oy=dx/len*eo;
      for(var side=-1;side<=1;side+=2){
        var s1=toScreen(a.x+ox*side,a.y+oy*side);
        var s2=toScreen(b.x+ox*side,b.y+oy*side);
        ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
      }
      if(pi===0)GFX.counts.aoEdges++;
    });
    ctx.stroke();
  }
  /* Planar reflection (wet only): the car's own silhouette,
     tinted and smeared along its heading on the road plane,
     under buildings and cones so occlusion stays literal.
     Complements the existing puddle/streak reflections, which
     reflect lights but not the body. */
  var wet=gfxWet();
  if(!G||wet<0.08)return;
  var cars=[{ent:G.player,style:currentTheme.player,police:false,
    rgb:"255,205,110",alpha:0.20}]; /* r3: faint smear, separable from spray */
  G.police.forEach(function(pol){
    if(policeAlpha(pol)<=0.05)return;
    cars.push({ent:pol,style:currentTheme.police,police:true,
      rgb:"150,185,255",alpha:0.16,passShift:policePassShift(pol)});
  });
  ctx.save();ctx.globalCompositeOperation="lighter";
  cars.forEach(function(car){
    var ent=car.ent,heading=visHeadingFor(ent);
    var lane=laneOffsetVec(ent,heading,car.passShift||0);
    /* offset behind the car: a centred smear hides under the
       body; the visible reflection trails toward the viewer */
    var s=toScreen(ent.x+lane[0]-Math.cos(heading)*5.5,
      ent.y+lane[1]-Math.sin(heading)*5.5);
    if(s[0]<-160||s[0]>W+160||s[1]<-160||s[1]>H+160)return;
    var model=resolveModel(car.style,car.police);
    var L=ROAD_CAR.carLen*sc*model.len,Wd=ROAD_CAR.carWid*sc*model.wid;
    var tint=gfxTintedSilhouette(model,L,Wd,car.rgb);
    ctx.save();
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi-heading);
    /* smear backward along the heading, widened: a reflection
       stretched by rippled water, brightest at the tyres */
    ctx.scale(L/tint.Lb*1.34,Wd/tint.Wb*1.04);
    ctx.globalAlpha=car.alpha*wet;
    ctx.drawImage(tint.canvas,-tint.canvas.width/2,
      -tint.canvas.height/2);
    ctx.restore();
    GFX.counts.reflections++;
  });
  ctx.restore();
}

/* ---- world pass: fog, bloom, ACES grade (world only) ---- */
function gfxWorldPass(sc,viewR,now){
  GFX.counts.fogBanks=0;GFX.counts.blooms=0;GFX.counts.gradeFills=0;
  if(!GFX.enabled||sc<0.55)return;
  /* Darker-world grade: one deep-blue wash over ground, roads,
     buildings, backdrop fabric and signs, BEFORE cone edge, EXIT
     and car bodies (drawn after this pass, untouched). Catches
     the city backdrop painters the satPal darkening cannot reach.
     Headlight pools/beams sit under it and were strengthened to
     compensate; the wash is what makes them shine. One fill, no
     shadowBlur, no blend mode. */
  ctx.fillStyle="rgba(4,8,18,.13)";
  ctx.fillRect(0,0,W,H);
  GFX.counts.gradeFills=1;
  var wet=gfxWet(),night=gfxNight();
  /* Volumetric fog: world-anchored banks (110m cells, hashed
     presence/offset) drifting slowly, over rooftops but under
     cone edge/EXIT/cars. Round 02 (reviewer P1): dry alpha cut
     to a third of round 01 (0.05 -> 0.017, a dry chase must not
     read foggier than before) and the wet/night terms cut 40%
     (rain total 0.16 -> 0.096). Reduced motion holds banks. */
  var fogAlpha=0.017+wet*0.079+night*0.036;
  var cell=110,drift=reduceMotion?0:now/1000;
  var cx0=Math.floor((cam.x-viewR)/cell),cx1=Math.ceil((cam.x+viewR)/cell);
  var cy0=Math.floor((cam.y-viewR)/cell),cy1=Math.ceil((cam.y+viewR)/cell);
  var fog=gfxFogSprite();
  fogCells:
  for(var gx=cx0;gx<=cx1;gx++)for(var gy=cy0;gy<=cy1;gy++){
    var seed=gx*57+gy*131;
    if(gfxHash(seed)<0.42)continue;
    var wx=(gx+0.2+gfxHash(seed+1)*0.6)*cell+
      Math.sin(drift*0.05+seed)*9;
    var wy=(gy+0.2+gfxHash(seed+2)*0.6)*cell+
      Math.cos(drift*0.04+seed*1.7)*7;
    var s=toScreen(wx,wy);
    var size=(165+gfxHash(seed+3)*115)*Math.min(1.25,sc/2.2);
    if(s[0]<-size||s[0]>W+size||s[1]<-size||s[1]>H+size)continue;
    ctx.save();
    ctx.globalAlpha=fogAlpha*(0.55+gfxHash(seed+4)*0.7);
    ctx.translate(s[0],s[1]);
    ctx.rotate(gfxHash(seed+5)*3.14);
    ctx.drawImage(fog,-size/2,-size*0.34,size,size*0.68);
    ctx.restore();
    GFX.counts.fogBanks++;
    if(GFX.counts.fogBanks>=6)break fogCells;
  }
  /* distance haze ahead (top of screen = direction of travel);
     rain/night only: dry it was a full-width gradient fill for
     a barely-there tint, so dry skips the fill entirely */
  if(wet>0.08||night>0.2){
    var haze=ctx.createLinearGradient(0,0,0,H*0.42);
    haze.addColorStop(0,"rgba(150,180,220,"+(fogAlpha*1.5).toFixed(3)+")");
    haze.addColorStop(1,"rgba(150,180,220,0)");
    ctx.fillStyle=haze;ctx.fillRect(0,0,W,H*0.42);
  }
  /* Emissive bloom: baked radial halos, additive, under the
     bodies/badges/EXIT label that carry the actual signal.
     Sources are the emissive things: headlights, sirens, exit. */
  if(G){
    ctx.save();ctx.globalCompositeOperation="lighter";
    function bloom(x,y,r,rgb,alpha){
      var s=toScreen(x,y);
      if(s[0]<-r||s[0]>W+r||s[1]<-r||s[1]>H+r)return;
      ctx.globalAlpha=alpha;
      ctx.drawImage(gfxGlowSprite(rgb),s[0]-r,s[1]-r,r*2,r*2);
      GFX.counts.blooms++;
    }
    var p=G.player,ph=visHeadingFor(p);
    var pLane=laneOffsetVec(p,ph);
    bloom(p.x+pLane[0]+Math.cos(ph)*9,p.y+pLane[1]+Math.sin(ph)*9,
      52*sc/2.8+18,"255,214,150",0.30+night*0.14);
    G.police.forEach(function(pol){
      if(policeAlpha(pol)<=0.05)return;
      var phase=reduceMotion?0.5:0.5+0.5*Math.sin(now/175);
      var lane=laneOffsetVec(pol,visHeadingFor(pol),
        policePassShift(pol));
      bloom(pol.x+lane[0],pol.y+lane[1],58*sc/2.8+20,
        phase>0.5?"255,84,84":"96,150,255",
        (pol.seesNow?0.42:0.30)+night*0.12);
    });
    (G.exits||[]).forEach(function(n){
      var node=NODES[n];if(!node)return;
      bloom(node.x,node.y,64,G.exitLocked?"255,90,90":"90,255,150",
        G.exitLocked?0.27:0.42);
    });
    ctx.restore();
  }
  /* ACES grade lives in the post pass as one cached overlay
     (see gfxGradeOverlay): soft-light at capped alpha, so cone
     edge/EXIT/player contrast is preserved, DOM HUD untouched. */
}

/* ---- car finish: normal fake, roughness, clear coat, detail ---- */
function gfxGlossFor(model,isPolice,ambient){
  /* roughness stand-in: gloss 1 = tight bright specular (sports
     clear coat), low = broad dim sheen (matte van/bus/truck) */
  var base={supercar:0.98,policeSupercar:0.98,coupe:0.92,
    convertible:0.9,sedan:0.82,hatch:0.8,wagon:0.78,crossover:0.74,
    suv:0.7,policeSuv:0.78,pickup:0.62,auto:0.6,van:0.45,
    bus:0.42,truck:0.45}[model.key];
  if(base===undefined)base=isPolice?0.8:0.72;
  return ambient?base*0.75:base;
}
function gfxCarFinish(model,L,Wd,lean,heading,isPolice,ambient,sc){
  if(!GFX.enabled||L<26)return;
  GFX.counts.carFinishes++;
  var gloss=gfxGlossFor(model,isPolice,ambient);
  /* light comes from world NW (shadows cast SE, same rule as
     buildings/cars): which flank faces it depends on heading */
  var lightSide=Math.sin(heading)*0.78+Math.cos(heading)*0.62;
  ctx.save();
  ctx.translate(lean[0],lean[1]);
  carBodyPath(ctx,model,L,Wd);ctx.clip();
  /* fake normal map: cylindrical flank shading across the body,
     bright on the light flank, falling to shade opposite */
  var shade=ctx.createLinearGradient(0,-Wd/2,0,Wd/2);
  var hi="rgba(255,246,230,"+(0.14*gloss+0.04).toFixed(3)+")";
  var lo="rgba(4,8,16,0.26)";
  if(lightSide>=0){shade.addColorStop(0,hi);shade.addColorStop(0.45,"rgba(0,0,0,0)");shade.addColorStop(1,lo);}
  else{shade.addColorStop(0,lo);shade.addColorStop(0.55,"rgba(0,0,0,0)");shade.addColorStop(1,hi);}
  ctx.fillStyle=shade;ctx.fillRect(-L/2,-Wd/2,L,Wd);
  /* clear coat: a specular band along the centreline, offset
     toward the light flank; roughness sets its width/strength */
  var bandY=-lightSide*Wd*0.17;
  var bandW=Wd*(0.34-0.20*gloss);
  var coat=ctx.createLinearGradient(0,bandY-bandW,0,bandY+bandW);
  coat.addColorStop(0,"rgba(255,255,255,0)");
  coat.addColorStop(0.5,"rgba(255,252,244,"+
    (0.04+0.12*gloss).toFixed(3)+")");
  coat.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle=coat;
  /* decks get the full band; beside the cabin only the flanks,
     so the roof plaque (TAXI/POLICE) is never washed out */
  ctx.fillRect(-L*0.46,bandY-bandW,L*0.26,bandW*2);
  ctx.fillRect(L*0.20,bandY-bandW,L*0.26,bandW*2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-L*0.20,-Wd/2,L*0.40,Wd*0.20);
  ctx.rect(-L*0.20,Wd*0.30,L*0.40,Wd*0.20);
  ctx.clip();
  ctx.fillRect(-L*0.20,bandY-bandW,L*0.40,bandW*2);
  ctx.restore();
  /* hot streak: the tight core only a glossy coat throws,
     on the decks only (never across the roof plaque) */
  if(gloss>0.65){
    ctx.fillStyle="rgba(240,248,255,"+(0.08*gloss).toFixed(3)+")";
    var hotW=Math.max(1.1,Wd*0.035);
    ctx.fillRect(-L*0.42,bandY-hotW/2,L*0.20,hotW);
    ctx.fillRect(L*0.22,bandY-hotW/2,L*0.20,hotW);
  }
  /* detailed vector silhouette/panel work (high-poly stand-in):
     bonnet creases, door shut lines, boot lip. Kept off the
     roof plaque so TAXI/POLICE lettering stays clean. */
  if(L>38&&!model.auto){
    ctx.lineCap="round";
    var cab=model.cab||[-0.26,0.56,0.74];
    var cabRear=L*cab[0],cabFront=L*(cab[0]+cab[1]);
    ctx.strokeStyle="rgba(6,10,18,.34)";
    ctx.lineWidth=Math.max(0.8,L*0.012);
    ctx.beginPath();
    /* bonnet creases: headlight corners sweeping to windshield */
    [-1,1].forEach(function(sd){
      ctx.moveTo(L*0.46,sd*Wd*0.34);
      ctx.quadraticCurveTo(L*0.34,sd*Wd*0.40,cabFront,sd*Wd*0.36);
      /* door shut lines on both flanks */
      ctx.moveTo(cabFront-L*0.02,sd*Wd*0.47);
      ctx.lineTo(cabFront-L*0.02,sd*Wd*0.30);
      ctx.moveTo(cabRear+L*0.03,sd*Wd*0.47);
      ctx.lineTo(cabRear+L*0.03,sd*Wd*0.30);
    });
    /* boot lip across the rear deck */
    ctx.moveTo(-L*0.44,-Wd*0.30);ctx.lineTo(-L*0.44,Wd*0.30);
    ctx.stroke();
    /* crease highlight twin, offset toward the light */
    ctx.strokeStyle="rgba(240,246,255,"+(0.04*gloss).toFixed(3)+")";
    ctx.beginPath();
    [-1,1].forEach(function(sd){
      ctx.moveTo(L*0.46,sd*Wd*0.34-1.1);
      ctx.quadraticCurveTo(L*0.34,sd*Wd*0.40-1.1,cabFront,sd*Wd*0.36-1.1);
    });
    ctx.stroke();
  }
  /* Material trim (realism round-01): chrome beltline along the
     glasshouse base, black plastic rocker panels between the
     arches, dark grille with chrome slats and rear diffuser in
     the centre sections the lamps do not occupy. Mirrors are
     drawCar's single set; the duplicate protruding tabs that
     used to be painted here are gone. */
  if(L>30&&!model.auto){
    var cabM=model.cab||[-0.26,0.56,0.74];
    var cabRearM=L*cabM[0],cabFrontM=L*(cabM[0]+cabM[1]);
    var glassHalf=Wd*cabM[2]/2;
    /* r2 P1-4: chrome only as a toned beltline segment under
       the glasshouse, below paint highlight, never an outline */
    ctx.fillStyle="rgba(150,170,196,.16)"; /* r3 P1-3: chrome below paint highlight */
    [-1,1].forEach(function(sd){
      ctx.fillRect(cabRearM+L*0.02,sd*glassHalf-(sd<0?0.9:0),
        cabFrontM-cabRearM-L*0.04,0.9);});
    var rearAxle=model.axles[0][0]*L;
    var frontAxle=model.axles[model.axles.length-1][0]*L;
    ctx.fillStyle="rgba(12,16,22,.78)"; /* plastic rockers */
    [-1,1].forEach(function(sd){
      ctx.fillRect(rearAxle+L*0.075,
        sd<0?-Wd/2+0.7:Wd/2-0.7-Math.max(1.3,Wd*0.055),
        frontAxle-rearAxle-L*0.15,Math.max(1.3,Wd*0.055));});
    /* grille: dark aperture + chrome slats, centre nose */
    var grilleW=Math.max(2.2,L*0.032);
    ctx.fillStyle="rgba(8,12,18,.92)";
    roundRect(L/2-grilleW-0.6,-Wd*0.17,grilleW,Wd*0.34,1.4);
    ctx.fill();
    ctx.fillStyle="rgba(160,182,208,.18)";
    [-0.10,0,0.10].forEach(function(f){
      ctx.fillRect(L/2-grilleW-0.2,Wd*f-0.45,grilleW-0.8,0.9);});
    /* rear diffuser centre section */
    ctx.fillStyle="rgba(10,14,20,.85)";
    roundRect(-L/2+0.4,-Wd*0.15,Math.max(2,L*0.028),Wd*0.30,1.2);
    ctx.fill();
  }
  ctx.restore();
}

/* ---- post pass: grain + peripheral motion blur ---- */
function gfxPostPass(now){
  GFX.counts.streaks=0;GFX.counts.grain=0;
  if(!GFX.enabled||!G||introZoom)return;
  GFX.frame++;
  /* motion blur, adapted: full-screen feedback blur would smear
     cones/EXIT/HUD, so blur lives at the periphery only —
     speed streaks in the outer thirds, centre (player, cone
     edge, EXIT) untouched. Off under reduced motion. */
  var speed=G.player.speed;
  if(!reduceMotion&&G.phase==="playing"&&speed>15){
    var f=Math.min(1,(speed-15)/26);
    ctx.save();
    ctx.lineCap="round";
    for(var i=0;i<26;i++){
      var seed=i*31+Math.floor(now/46)*7;
      var side=i%2?1:-1;
      var x=W/2+side*(W*0.32+gfxHash(seed)*W*0.16);
      var y=gfxHash(seed+1)*(H+140)-70;
      var len=(30+gfxHash(seed+2)*70)*f+12;
      ctx.strokeStyle="rgba(214,232,255,"+
        (0.08+0.15*f*gfxHash(seed+3)).toFixed(3)+")";
      ctx.lineWidth=1.6+gfxHash(seed+4)*1.8;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+len);ctx.stroke();
      GFX.counts.streaks++;
    }
    ctx.restore();
  }
  /* ACES tone mapping + film grain: one cached third-res
     split-tone/speckle overlay, source-over alpha tint (see
     gfxGradeOverlay for why not soft-light), alpha baked low
     so signals keep their contrast. Grain jitters by a few
     px per frame (static under reduced motion). */
  var overlay=gfxGradeOverlay();
  ctx.save();
  if(reduceMotion)ctx.drawImage(overlay,0,0,W,H);
  else{
    var ox=(gfxHash(GFX.frame*3)-0.5)*7;
    var oy=(gfxHash(GFX.frame*3+1)-0.5)*7;
    ctx.drawImage(overlay,ox-4,oy-4,W+8,H+8);
  }
  ctx.restore();
  GFX.counts.grain=1;GFX.counts.gradeFills=1;
}
function gfxStats(){
  var mb=0;
  Object.keys(GFX.sprites).forEach(function(k){
    var c=GFX.sprites[k];mb+=c.width*c.height*4/1048576;});
  Object.keys(GFX.tints).forEach(function(k){
    var c=GFX.tints[k].canvas;mb+=c.width*c.height*4/1048576;});
  return {enabled:GFX.enabled,counts:Object.assign({},GFX.counts),
    spriteMB:Math.round(mb*1000)/1000,
    sprites:Object.keys(GFX.sprites).length,
    tints:Object.keys(GFX.tints).length,reduceMotion:!!reduceMotion};
}

/* =====================================================================
   DISTRICT FABRIC COHERENCE (to9 fabric loop, round 01)
   Root cause of the confetti read: every fabric cell independently
   hashed its roof hue, lot kind, rotation and tree dot, so neighbours
   jumped yellow/white/terracotta/green with no street or block logic.
   Fix is spatial, not a new palette: roof family, lot kind, vegetation
   and tilt are sampled from low-frequency value-noise fields (one
   district = one family, parcels vary only in value), while each city
   keeps its own palette. Pure + deterministic; bake-time only, zero
   per-frame cost. detailHash is defined in 07-render (loaded first). */
var FABRIC_ROOF_FIELD_M=240;   /* roof-family district size */
var FABRIC_GREEN_FIELD_M=300;  /* vegetation cluster size */
var FABRIC_LOT_FIELD_M=210;    /* lot-kind district size */
var FABRIC_VALUE_FIELD_M=280;  /* roof value district size (r2) */
function fabricField(x,y,scaleM,salt){
  var gx=x/scaleM,gy=y/scaleM;
  var ix=Math.floor(gx),iy=Math.floor(gy);
  var fx=gx-ix,fy=gy-iy;
  var sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
  var a=detailHash(ix*57+salt,iy*57-salt);
  var b=detailHash((ix+1)*57+salt,iy*57-salt);
  var c=detailHash(ix*57+salt,(iy+1)*57-salt);
  var d=detailHash((ix+1)*57+salt,(iy+1)*57-salt);
  return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy;
}
/* Roof family from the district field: neighbours share a family,
   a rare parcel (seed>0.96) takes the next family as an accent.
   Per-parcel variation stays in the caller's value/tone jitter. */
function fabricRoofIndex(palLen,x,y,seed){
  if(palLen<=1)return 0;
  var f=fabricField(x,y,FABRIC_ROOF_FIELD_M,17);
  var idx=Math.min(palLen-1,Math.floor(f*palLen));
  if(seed>0.96)idx=(idx+1)%palLen;
  return idx;
}
function fabricRoofHex(pal,x,y,seed){
  return pal[fabricRoofIndex(pal.length,x,y,seed)];
}
/* Round 02 (review P1-2): value was the new checkerboard. Family
   agreed, but per-parcel alpha/lit-patch/tone hashes alternated
   light/dark neighbours (waffle). Value now comes from its own
   low-frequency field; the per-parcel seed may move it by at most
   +-1.5%, so neighbour value delta is capped by the field gradient
   (~0.16 over 280m), not by a hash. */
function fabricValue(x,y){
  return fabricField(x,y,FABRIC_VALUE_FIELD_M,97);
}
function fabricValueMul(x,y,seed){
  return 0.92+0.16*fabricValue(x,y)+((seed||0.5)-0.5)*0.03;
}
/* Roof paint (r3 seam + palette): round 02 pulled every family
   38% to its palette mean at full value, so backdrop tiles sat
   ~30 RGB above the darker detail layer (the visible seam) and
   Delhi/Bengaluru/Chennai/London converged on one washed
   brown-grey. Now value is compressed toward the detail mean
   (bright stucco/zinc palettes come down to detail value, dark
   palettes barely move) while chroma is pushed AWAY from the
   palette mean, so city identity is carried by hue at matched
   value. Neighbour value delta stays field-capped (r2 gate). */
var FABRIC_SEAM_VALUE=68;   /* detail-layer mean the backdrop meets */
var FABRIC_VALUE_KEEP=0.36; /* share of palette value kept vs seam */
var FABRIC_CHROMA=1.3;      /* hue separation restored, not pulled */
var fabricPalMeanCache=(typeof WeakMap!=="undefined")?
  new WeakMap():null;
function fabricRoofPaint(pal,x,y,seed){
  var hex=fabricRoofHex(pal,x,y,seed);
  var n=parseInt(hex.slice(1),16);
  var r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  /* perf r1: palette mean was re-parsed per parcel; cache by
     palette identity, exact same mean values */
  var mean=fabricPalMeanCache&&fabricPalMeanCache.get(pal);
  if(!mean){
    var mr0=0,mg0=0,mb0=0;
    for(var i=0;i<pal.length;i++){
      var m=parseInt(pal[i].slice(1),16);
      mr0+=(m>>16)&255;mg0+=(m>>8)&255;mb0+=m&255;
    }
    mean=[mr0/pal.length,mg0/pal.length,mb0/pal.length];
    if(fabricPalMeanCache)fabricPalMeanCache.set(pal,mean);
  }
  var mr=mean[0],mg=mean[1],mb=mean[2];
  var mul=fabricValueMul(x,y,seed);
  function ch(v,mean){
    var hue=mean+(v-mean)*FABRIC_CHROMA;
    var seam=FABRIC_SEAM_VALUE+(hue-FABRIC_SEAM_VALUE)*FABRIC_VALUE_KEEP;
    return Math.min(255,Math.max(0,Math.round(seam*mul)));
  }
  return "rgb("+ch(r,mr)+","+ch(g,mg)+","+ch(b,mb)+")";
}
/* Round 02 (review P1-3): vegetation as canopy MASSES, not dots.
   One call = 3 overlapping desaturated lobes + a soft highlight,
   radius in caller px. Callers gate on fabricInCanopy (cluster
   core only) and fire rarely, so green reads as a few large
   masses tied to park districts, never isolated specks. */
function fabricInCanopy(x,y){return fabricGreen(x,y)>0.62;}
function fabricCanopyMass(g,cx,cy,r,seed){
  var lobes=[[0,0,1],[-0.55,0.28,0.72],[0.52,-0.3,0.66]];
  g.fillStyle="rgba(52,84,58,.62)";
  g.beginPath();
  for(var i=0;i<lobes.length;i++){
    var a=seed*6.28+i*2.1;
    g.moveTo(cx+Math.cos(a)*r*0.3+r*lobes[i][2],
      cy+Math.sin(a)*r*0.3);
    g.arc(cx+Math.cos(a)*r*0.3+lobes[i][0]*r*0.4,
      cy+Math.sin(a)*r*0.3+lobes[i][1]*r*0.4,
      r*lobes[i][2],0,7);
  }
  g.fill();
  g.fillStyle="rgba(126,164,126,.20)";
  g.beginPath();g.arc(cx-r*0.28,cy-r*0.3,r*0.42,0,7);g.fill();
}
function fabricGreen(x,y){
  return fabricField(x,y,FABRIC_GREEN_FIELD_M,71);
}
/* Lot kind, clustered: 0 parking, 1 park, 2 plaza, 3 service yard.
   Parks only inside vegetation clusters; the rest follow their own
   district field, so a block reads as one use, not patchwork. */
function fabricLotKind(x,y,seed){
  if(fabricGreen(x,y)>0.64&&seed<0.62)return 1;
  var f=fabricField(x,y,FABRIC_LOT_FIELD_M,43);
  return f<0.42?0:(f<0.72?2:3);
}
/* Tilt from a field, not per block: a whole street leans together
   by at most ~2 degrees, so block edges stay street-parallel. */
function fabricAngleJitter(x,y){
  return (fabricField(x,y,260,29)-0.5)*0.07;
}
/* Round 03 street alignment (review P1-2): backdrop rows were an
   axis-aligned lattice under diagonal arterials, parcels sliced by
   roads they do not front. Near the playable graph a parcel now
   takes the nearest street's orientation (blended to the district
   angle with distance, orientation modulo pi) and parcels centred
   on a carriageway are suppressed. Far from the graph the district
   angle + field tilt carries, as before. Bake-time only; the edge
   buckets rebuild once per map. Angles are bake angles (canvas y
   south), so a world street angle negates. */
var fabricEdgeCache={key:null,buckets:null};
function fabricEdgeBuckets(){
  var key=(typeof currentMap!=="undefined"&&currentMap&&currentMap.id)||"";
  if(fabricEdgeCache.key===key&&fabricEdgeCache.buckets)
    return fabricEdgeCache.buckets;
  var buckets={};
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b];if(!a||!b)return;
      /* perf: geometry precomputed once per map; the per-cell
         nearest-street scan was re-deriving it for every parcel */
      var seg={ax:a.x,ay:a.y,dx:b.x-a.x,dy:b.y-a.y,
        angle:Math.atan2(b.y-a.y,b.x-a.x)};
      seg.l2=seg.dx*seg.dx+seg.dy*seg.dy||1;
      var x0=Math.floor((Math.min(a.x,b.x)-1250)/170),
          x1=Math.floor((Math.max(a.x,b.x)+1250)/170);
      var y0=Math.floor((Math.min(a.y,b.y)-1250)/170),
          y1=Math.floor((Math.max(a.y,b.y)+1250)/170);
      for(var gx=x0;gx<=x1;gx++)for(var gy=y0;gy<=y1;gy++){
        var kk=gx+","+gy;(buckets[kk]=buckets[kk]||[]).push(seg);
      }
    });
  }
  fabricEdgeCache={key:key,buckets:buckets};
  return buckets;
}
/* 1-entry memo: fabricOnRoad + fabricStreetAngle ask the same
   (x,y) back to back for every fabric parcel (bake hot path).
   Exact same result object values; no visual change. */
var fabricNearMemo={key:null,x:0,y:0,val:null};
function fabricNearestStreet(x,y){
  var mkey=(typeof currentMap!=="undefined"&&currentMap&&
    currentMap.id)||"";
  if(fabricNearMemo.key===mkey&&fabricNearMemo.x===x&&
     fabricNearMemo.y===y)return fabricNearMemo.val;
  var near=fabricEdgeBuckets()[Math.floor(x/170)+","+Math.floor(y/170)]||[];
  var best=null,bestD=1e18;
  for(var i=0;i<near.length;i++){
    var e=near[i];
    var t=Math.max(0,Math.min(1,((x-e.ax)*e.dx+(y-e.ay)*e.dy)/e.l2));
    var d=Math.hypot(x-(e.ax+e.dx*t),y-(e.ay+e.dy*t));
    if(d<bestD){bestD=d;best=e;}
  }
  var val=best?{dist:bestD,angle:best.angle}:null;
  fabricNearMemo={key:mkey,x:x,y:y,val:val};
  return val;
}
function fabricOrientBlend(a,b,w){ /* orientations modulo pi */
  var x=Math.cos(2*a)*(1-w)+Math.cos(2*b)*w;
  var y=Math.sin(2*a)*(1-w)+Math.sin(2*b)*w;
  return Math.atan2(y,x)/2;
}
function fabricStreetAngle(x,y,fallback){
  var base=(fallback||0)+fabricAngleJitter(x,y);
  var near=fabricNearestStreet(x,y);
  if(!near)return base;
  /* District frame half-height is ~680m, so street orientation
     must reach the far bands the seam lived in, not stop at the
     graph edge: full alignment on the street, easing to a
     district/street compromise ~900m out. */
  var t=Math.max(0,Math.min(1,1-near.dist/900));
  var w=0.45+0.5*(t*t*(3-2*t));
  return fabricOrientBlend(base,-near.angle,w);
}
function fabricOnRoad(x,y){
  var near=fabricNearestStreet(x,y);
  return !!(near&&near.dist<15);
}
/* Row stagger: whole backdrop rows shift by a hashed fraction of
   the step, so columns never line up into graph paper; block
   length varies along the row via the existing size hashes. */
function fabricRowShift(rowCoord,step){
  var row=Math.round(rowCoord/step);
  return (detailHash(row*31,913)-0.5)*step*0.85;
}
/* Blockers2 structural fabric (review P1-1): far band was uniform
   squares in rows. Parcels now follow a block plan, deterministic
   from cell indices (bake-time only):
   - merge: ~16% of cells start a double-length block (wMul ~1.85,
     centre shifted half a cell); the next cell is skipped, so
     block length varies along the row instead of tiling.
   - split: ~14% are half parcels offset to one side, leaving an
     alley gap the eye reads as a side street.
   - secondary street lattice: hashed row/column bands every
     4-6 cells shrink parcels toward one frontage (hMul/wMul
     ~0.55 + offset), leaving a continuous ~18m street gap the
     parcels front, in both axes.
   - singles vary 0.72-1.18 in length, 0.8-1.12 in depth.
   Seam: merged/split/street parcels break the size regularity
   that made the detail/backdrop boundary traceable by texture. */
function fabricParcelPlan(bx,by,step){
  var col=Math.round(bx/step),row=Math.round(by/step);
  var h=detailHash(col*73+11,row*149-7);
  var h2=detailHash(col*31-5,row*97+23);
  /* merged-into previous cell? */
  var prevH=detailHash((col-1)*73+11,row*149-7);
  var streetRow=detailHash(row*57,421)<0.2;
  var streetCol=detailHash(col*57,733)<0.16;
  if(prevH<0.16&&!streetRow)
    return {skip:true,wMul:0,hMul:0,dx:0,dy:0,kind:"merged-away"};
  var plan={skip:false,wMul:0.72+h2*0.46,hMul:0.8+h*0.32,
    dx:0,dy:0,kind:"single"};
  if(h<0.16&&!streetRow){
    plan.kind="merge";plan.wMul=1.72+h2*0.3;plan.dx=step*0.44;
  }else if(h<0.3){
    plan.kind="split";plan.wMul=0.5+h2*0.14;
    plan.dx=-step*(0.18+h2*0.1);
  }
  if(streetRow){plan.kind+=" street-row";plan.hMul*=0.55;
    plan.dy=-step*0.2;}
  if(streetCol){plan.kind+=" street-col";plan.wMul*=0.62;
    plan.dx-=step*0.16;}
  return plan;
}
/* Evidence metric: neighbour agreement on a 42m parcel grid.
   Random per-cell picks score ~1/palLen; coherent fabric >> that. */
function fabricStats(){
  var palLen=6,roofSame=0,roofPairs=0,lotSame=0,lotPairs=0;
  var valDeltas=[];
  for(var gx=-840;gx<840;gx+=42)for(var gy=-840;gy<840;gy+=42){
    var seed=detailHash(gx,gy);
    var r0=fabricRoofIndex(palLen,gx,gy,seed);
    var r1=fabricRoofIndex(palLen,gx+42,gy,detailHash(gx+42,gy));
    var r2=fabricRoofIndex(palLen,gx,gy+42,detailHash(gx,gy+42));
    roofPairs+=2;roofSame+=(r0===r1)+(r0===r2);
    var l0=fabricLotKind(gx,gy,seed);
    lotPairs+=2;
    lotSame+=(l0===fabricLotKind(gx+42,gy,detailHash(gx+42,gy)))+
      (l0===fabricLotKind(gx,gy+42,detailHash(gx,gy+42)));
    var v0=fabricValueMul(gx,gy,seed);
    valDeltas.push(Math.abs(v0-
      fabricValueMul(gx+42,gy,detailHash(gx+42,gy))));
    valDeltas.push(Math.abs(v0-
      fabricValueMul(gx,gy+42,detailHash(gx,gy+42))));
  }
  valDeltas.sort(function(a,b){return a-b;});
  var valMean=valDeltas.reduce(function(s,v){return s+v;},0)/
    valDeltas.length;
  /* r3 seam/palette metrics: a bright stucco palette and a dark
     palette must land near the same seam value (detail mean),
     while warm vs cool palettes keep hue separation. */
  function paintMean(pal){
    var s=[0,0,0],n=0;
    for(var px=-420;px<420;px+=60)for(var py=-420;py<420;py+=60){
      var rgb=fabricRoofPaint(pal,px,py,0.5).match(/\d+/g);
      s[0]+= +rgb[0];s[1]+= +rgb[1];s[2]+= +rgb[2];n++;
    }
    return [s[0]/n,s[1]/n,s[2]/n];
  }
  var bright=paintMean(["#cbbfa4","#bfae92","#8a7f72"]);
  var dark=paintMean(["#5d5347","#685c4e","#544a3f"]);
  var warm=paintMean(["#c96f4a","#b98a4e","#a8763e"]);
  var cool=paintMean(["#7d8590","#6e767f","#8a929c"]);
  /* block-plan metrics: width spread + kind shares on the same grid */
  var planKinds={merge:0,split:0,street:0,skip:0,single:0},planN=0;
  var widths=[];
  for(var px2=-840;px2<840;px2+=46)for(var py2=-840;py2<840;py2+=46){
    var fp=fabricParcelPlan(px2,py2,46);planN++;
    if(fp.skip){planKinds.skip++;continue;}
    widths.push(fp.wMul);
    if(fp.kind.indexOf("merge")===0)planKinds.merge++;
    else if(fp.kind.indexOf("split")===0)planKinds.split++;
    else planKinds.single++;
    if(fp.kind.indexOf("street")>=0)planKinds.street++;
  }
  var wMean=widths.reduce(function(a,v){return a+v;},0)/widths.length;
  var wSd=Math.sqrt(widths.reduce(function(a,v){
    return a+(v-wMean)*(v-wMean);},0)/widths.length);
  function lum(c){return 0.299*c[0]+0.587*c[1]+0.114*c[2];}
  return {seamValueDelta:Math.round(Math.abs(lum(bright)-lum(dark))*10)/10,
    brightMean:Math.round(lum(bright)*10)/10,
    darkMean:Math.round(lum(dark)*10)/10,
    hueSeparation:Math.round(Math.hypot(warm[0]-cool[0],
      warm[1]-cool[1],warm[2]-cool[2])*10)/10,
    roofNeighbourSame:Math.round(roofSame/roofPairs*1000)/1000,
    lotNeighbourSame:Math.round(lotSame/lotPairs*1000)/1000,
    valueDeltaMean:Math.round(valMean*10000)/10000,
    valueDeltaP95:Math.round(
      valDeltas[Math.floor(valDeltas.length*0.95)]*10000)/10000,
    valueDeltaMax:Math.round(
      valDeltas[valDeltas.length-1]*10000)/10000,
    planWidthCV:Math.round(wSd/wMean*1000)/1000,
    planMergeFrac:Math.round(planKinds.merge/planN*1000)/1000,
    planSplitFrac:Math.round(planKinds.split/planN*1000)/1000,
    planStreetFrac:Math.round(planKinds.street/planN*1000)/1000,
    planSkipFrac:Math.round(planKinds.skip/planN*1000)/1000,
    randomBaseline:Math.round(1/palLen*1000)/1000};
}
