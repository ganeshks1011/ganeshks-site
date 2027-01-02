"use strict";
/* =====================================================================
   MODULE 6 · RENDERING — camera, map, cones, cars, HUD markers
   ===================================================================== */
/* Road/car scale (Ganesh 2027-01-01: police drawn directly over the
   player, player invisible except a sliver). One shared table for
   every city, all sizes in world metres: roads are two lanes wide,
   lane = half the asphalt, and the car body is ~60% of a major lane
   (was: car 10.6m wide on a 15.7m major road with 3.55m painted
   lanes and a 1.4m lane offset, so opposing centres sat 2.8m apart
   under 10.6-11.9m-wide bodies). Lane centres are offset per road
   class so opposing cars pass side-by-side with a gap; see
   policePassShift for the same-direction pass. Render only: sim
   positions, speeds and contact distances are untouched.
   Round 2: minor asphalt 20.6->22.4m and laneOff 5.0->5.85m (player
   77%->71% of the minor lane), supercar width mul 1.1->1.02 and
   passSep 10.6->11.6m, so the Dubai opposing body gap goes
   ~3.7px -> ~10.2px at 390px (~5px wheel-to-wheel; wheels protrude
   ~2.5px past the supercar body) and the minor abreast gap is
   ~9.9px; major dims unchanged (player 60% of the major lane).
   Player ring + light outline (drawCar) keep the taxi identifiable
   in true contact, drawn last over any police body. */
var ROAD_CAR={
 carLen:15.6,carWid:7.9,policeLenMul:1.04,policeWidMul:1.05,
 passSep:11.6, /* lateral centre separation while passing abreast */
 major:{casing:29.6,casing2:28.0,asphalt:26.4,inner:24.6,edge:12.3,
   lane:13.2,laneOff:6.0,corridor:27.6},
 minor:{casing:25.4,casing2:24.0,asphalt:22.4,inner:20.8,edge:10.4,
   lane:11.2,laneOff:5.85,corridor:23.6}
};
function roadDims(roadClass){
 return roadClass==="major"?ROAD_CAR.major:ROAD_CAR.minor;
}
function laneOffTarget(ent){
 if(!ent||ent.edge===undefined||!EDGES[ent.edge])
   return ROAD_CAR.major.laneOff;
 return roadDims(EDGES[ent.edge].roadClass).laneOff;
}
/* Same-direction pass: a police car pulling alongside (or ramming)
   in the player's lane shifts visually toward the adjacent lane so
   both bodies stay fully visible instead of centre-overlapping.
   Fades in as the longitudinal gap closes inside one car length;
   capped inside the road. Render only. */
function policePassShift(pol){
 if(!G)return 0;
 var p=G.player,h=pol.heading;
 if(Math.abs(angDiff(h,p.heading))>0.6){pol._passSide=0;return 0;}
 var dx=p.x-pol.x,dy=p.y-pol.y;
 var longitudinal=dx*Math.cos(h)+dy*Math.sin(h);
 var overlap=Math.max(0,Math.min(1,(20-Math.abs(longitudinal))/10));
 if(overlap<=0){pol._passSide=0;return 0;}
 overlap=overlap*overlap*(3-2*overlap);
 var laneSide=(currentTheme&&currentTheme.driveSide==="left")?-1:1;
 var lateral=(dx*Math.sin(h)-dy*Math.cos(h))*laneSide;
 if(Math.abs(lateral)>=ROAD_CAR.passSep){pol._passSide=0;return 0;}
 /* Overlap flicker fix: side chosen once per pass and held.
    sign(lateral) each frame teleported the cop across the
    player whenever lateral crossed 0. */
 if(!pol._passSide)
   pol._passSide=lateral<-1?-1:lateral>1?1:(pol.flankSide||1);
 var shift=(lateral-pol._passSide*ROAD_CAR.passSep)*overlap;
 var cap=laneOffTarget(pol)*2.0;
 return Math.max(-cap,Math.min(cap,shift));
}
/* Stable police draw order (player last in both passes, police
   by stable id, never array churn). Copy; G.police untouched. */
function policeDrawOrder(){
 G.police.forEach(function(pol,i){
   if(pol._stableId===undefined)pol._stableId=i;});
 return G.police.slice().sort(function(a,b){
   return a._stableId-b._stableId;});
}
/* Render-only body separation (blockers2): oriented, not radial.
   The old radial push capped centres at 10.5/11.5m under 16.2m-long
   bodies, so nose-to-tail police interpenetrated by half a car and
   read as one caterpillar. Now a pair must clear EITHER the
   longitudinal need (half lengths + gap) OR the lateral need
   (half widths + gap) in the car's own frame; aligned nose-to-tail
   pairs separate longitudinally (readable queue on the road),
   alongside pairs separate laterally. Player never moves; traffic
   moves fully vs player/police, half vs traffic; police half vs
   police. Contact mechanics keep un-separated drawn centres. */
function separationCentre(ent,kind){
  if(kind==="player")return playerDrawnCentre();
  if(kind==="police")
    return drawnCentre(ent,ent.heading||0,policePassShift(ent));
  return drawnCentre(ent,ent.heading||0,ent._yieldShift||0);
}
function separationDims(ent,kind){
  var d=kind==="player"?bodyDims(currentTheme.player,false)
    :kind==="police"?bodyDims(currentTheme.police,true)
    :bodyDims(ent.style,false);
  return [d.len,d.wid];
}
var separationCache={sig:"",map:null};
/* Joint relaxation: per-car pushes cancel in a nose-to-tail chain
   (middle car pushed equally both ways), so all offsets are solved
   together once per position signature and cached for the frame's
   lights/body/cone passes. Player never moves. */
function separationOffsets(){
  if(!G)return null;
  var ents=[{ent:G.player,kind:"player",
    c:separationCentre(G.player,"player"),
    d:separationDims(G.player,"player"),off:[0,0],fixed:true}];
  (G.police||[]).forEach(function(q){ents.push({ent:q,kind:"police",
    c:separationCentre(q,"police"),d:separationDims(q,"police"),
    off:[0,0]});});
  if(typeof ambientCars!=="undefined")ambientCars.forEach(function(q){
    if(q.alpha>0.3)ents.push({ent:q,kind:"ambient",
      c:separationCentre(q,"ambient"),
      d:separationDims(q,"ambient"),off:[0,0]});});
  var sig=ents.map(function(e){
    return e.kind[0]+Math.round(e.c[0]*2)+","+Math.round(e.c[1]*2)+
      ","+Math.round((e.ent.heading||0)*20);}).join("|");
  if(separationCache.sig===sig)return separationCache.map;
  for(var iter=0;iter<48;iter++){
    var moved=0;
    for(var i=0;i<ents.length;i++)for(var j=i+1;j<ents.length;j++){
      var A=ents[i],B=ents[j];
      var dx=(B.c[0]+B.off[0])-(A.c[0]+A.off[0]);
      var dy=(B.c[1]+B.off[1])-(A.c[1]+A.off[1]);
      var h=A.ent.heading||0,ch=Math.cos(h),sh=Math.sin(h);
      var u=dx*ch+dy*sh,v=-dx*sh+dy*ch;
      var needU=(A.d[0]+B.d[0])/2+0.8,needV=(A.d[1]+B.d[1])/2+0.8;
      if(Math.abs(u)>=needU||Math.abs(v)>=needV)continue;
      var penU=needU-Math.abs(u),penV=needV-Math.abs(v);
      var aligned=Math.abs(angDiff(A.ent.heading||0,
        B.ent.heading||0))<0.6;
      var push;
      if(aligned&&Math.abs(u)>Math.abs(v)*0.8)
        push=[ch*(u<0?-penU:penU),sh*(u<0?-penU:penU)];
      else if(penV<=penU)
        push=[-sh*(v<0?-penV:penV),ch*(v<0?-penV:penV)];
      else push=[ch*(u<0?-penU:penU),sh*(u<0?-penU:penU)];
      var shareA=A.fixed?0:(B.fixed?1:0.5);
      var shareB=B.fixed?0:(A.fixed?1:0.5);
      A.off[0]-=push[0]*shareA;A.off[1]-=push[1]*shareA;
      B.off[0]+=push[0]*shareB;B.off[1]+=push[1]*shareB;
      moved+=Math.abs(push[0])+Math.abs(push[1]);
    }
    if(moved<0.01)break;
  }
  var map=new Map();
  ents.forEach(function(e){
    var m=Math.hypot(e.off[0],e.off[1]),cap=44;
    if(m>cap){e.off[0]*=cap/m;e.off[1]*=cap/m;}
    map.set(e.ent,e.off);
  });
  separationCache={sig:sig,map:map};
  return map;
}
function bodySeparation(ent,kind){
  var map=separationOffsets();
  return (map&&map.get(ent))||[0,0];
}
function policeSeparation(pol){return bodySeparation(pol,"police");}
function trafficSeparation(car){return bodySeparation(car,"ambient");}
/* World offset from sim position to the drawn lane centre, for
   effects anchored to the body (skids, trail, landing ring). */
function laneOffsetVec(ent,heading,extra){
 var laneSide=(currentTheme&&currentTheme.driveSide==="left")?-1:1;
 var off=((ent&&ent._laneOff!==undefined)?ent._laneOff:
   laneOffTarget(ent))+(extra||0);
 return [Math.sin(heading)*off*laneSide,-Math.cos(heading)*off*laneSide];
}
/* City-block buildings: decorative blocks rotated to the map's street
   grid angle (map.buildingAngle), kept off-road by the same rule LOS uses. */
function buildBuildings(){
  var out=[],ang=(currentMap&&currentMap.buildingAngle)||0;
  var ca=Math.cos(ang),sa=Math.sin(ang),seed=7;
  function rndB(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  var b=currentMap.bounds,diag=Math.hypot(b.maxX-b.minX,b.maxY-b.minY);
  for(var u=-diag/2;u<diag/2;u+=36)for(var v=-diag/2;v<diag/2;v+=36){
    var x=(b.minX+b.maxX)/2+u*ca-v*sa,y=(b.minY+b.maxY)/2+u*sa+v*ca;
    if(x<b.minX-60||x>b.maxX+60||y<b.minY-60||y>b.maxY+60)continue;
    var dRoad=distToRoad(x,y);
    if(dRoad<33||dRoad>104)continue; /* blocks hug streets, clear of the wider casing, none float in water/void */
    out.push({x:x,y:y,w:20+rndB()*12,h:20+rndB()*12,s:rndB(),win:rndB()});
  }
  return out;
}
/* ---- 2.5D EXTRUSION (render only; sim/graph untouched) ----
   World-locked oblique: the roof plane shifts one fixed WORLD
   direction (north-east: +x east, +y north) by building height,
   facade quads fill base->roof, windows ride the facades. The
   screen shift is that world vector rotated by camPhi, so through
   a turn the whole scene rotates rigidly and facades never swim
   against their footprints (Ganesh playtest 2027-01-01: screen-
   locked lean + heading rebakes made buildings move weirdly when
   the car turned). North-up it is identical to the old up-right
   lean. Composites baked at any heading blit-rotate exactly, so
   heading change never rebakes.
   R2 (review P0-1): facade height is EXAGGERATED, specified in CSS px
   at gameplay scale (sc 2.81 on 390x844): low blocks (<=3 levels)
   10-12px, mid (6-8) 21-25px, towers (12+) 37-60px, so the height
   hierarchy reads in a still frame. Honest OSM metres gave a 10-15px
   shadow strip on everything. Lean ramps in early in the dive
   (full by sc 1.17) so the intro sells the tilt arriving; at city
   scale roofs sit on footprints. The road-corridor clip still wins
   over every facade, however tall. */
var EXTRUDE={leanXR:0.42,levelM:3.05,gameSc:2.813,off:false}; /* Ganesh 2027-01-01: 2.5D must be OBVIOUS at gameplay zoom, not a shadow strip */
function extrudeLeanF(sc){
  if(EXTRUDE.off)return 0;
  /* R4 P1: lean starts only once the detail layers are opaque
     (sc 0.52, handoff ends 0.82): at intro-1.5s (sc 0.41) the
     extruded cluster popped against backdrop fabric as scattered
     dominoes. Full by sc 1.05, so intro-3s (sc 1.01) still leans. */
  var t=Math.max(0,Math.min(1,(sc-0.52)/0.53));
  return t*t*(3-2*t);
}
function facadePxForLevels(levels){
  /* R4 P0-2: steeper mid/tower separation so 3 vs 12 levels read
     by wall alone: 3lv 16px, 5lv 22px, 8lv 32px, 12lv 48px,
     16lv 60px, 25lv 68px at gameplay scale. */
  var lv=Math.max(1,levels||1);
  return Math.min(56,10+72/(1+Math.exp(-(lv-9.5)/3.8))); /* 3lv 21px, 8lv 39px, 12lv+ 56px cap: obvious, roads readable */
}
/* World vector (wx east, wy north) -> screen px at magnitude h.
   Matches toScreen's rotation exactly, so a world-locked offset
   rotates rigidly with the map through any heading change. */
function worldDirToScreenPx(wx,wy,h){
  var c=Math.cos(camPhi),sn=Math.sin(camPhi);
  return [h*(wx*c+wy*sn),h*(wx*sn-wy*c)];
}
function extrudeShiftPx(facadePx,sc){
  /* sub-gameplay scales exaggerate (pow<1): at intro-3s sc 0.86 the
     shift is 0.43x gameplay, not 0.31x, so towers visibly lean
     mid-dive; gameplay scale itself is unchanged (ratio 1). */
  var f=extrudeLeanF(sc);
  var ratio=Math.min(1.15,Math.pow(sc/EXTRUDE.gameSc,0.72));
  var h=facadePx*ratio*f;
  return worldDirToScreenPx(EXTRUDE.leanXR,1,h);
}
function extrudeShiftForHeight(heightM,sc){
  return extrudeShiftPx(
    facadePxForLevels(heightM/EXTRUDE.levelM),sc);
}
/* FREE-DRIVE FEEL LAYER (render/audio only; graph movement, AI and
   tuning untouched). Visual heading is a spring chasing the true
   heading: through a junction the body lags, rear swings out (slip
   angle), then counter-steers and settles with slight overshoot.
   Smoke/skids spawn from slip; camera zooms/swings subtly with
   speed/slip. Nothing here writes gameplay state. */
var camZoom=1,camOffX=0,camOffY=0,camBiasX=0,camBiasY=0;
/* Seattle zoom intro (Ganesh: "Do a 5 sec zoom. Start with realistic
   top view. Update the map to match the view"). 5s, plays fully, no
   skip: hold the whole-city top view (Elliott Bay SW, diagonal
   downtown, Seattle Center NW, Lake Union NE), dive, settle on the
   car centred facing forward. Sim frozen throughout, HUD hidden,
   reduced-motion starts instantly. Seattle only for now. */
var introZoom=null,wasMenuOn=true;
/* Top-view zoom LOD bands (ASSETS-SEATTLE section 15): one table
   drives every cross-fade in the 5s dive so no layer, road class or
   marking pops at a hard scale gate and the playable rectangle never
   stamps itself onto the city fabric. Bands by view scale (px/m):
   city <0.38, district <0.95, street <1.9, gameplay >=1.9.
   Intro-continuity retune (to9-intro): bands overlap wide and start
   early, matched to dive timing (typical city sc: t0 0.19, t1.25
   0.31, t2.5 0.68, t3.75 1.51, t5 2.81). The old table left the
   first ~40% backdrop-only filler (detail/roads alpha 0 at t1.25)
   and minor streets absent at t2.5 (0.05), so mid-zoom was fabric
   blocks with no street network. Now at every scale some real
   structure is opaque and the next layer is already arriving:
   detail fabric + major roads fade in from city scale, minor roads
   through district, backdrop (landmarks + outside-graph fabric)
   only leaves across district->street while detail is opaque, so
   no empty band and no seam rectangle. Every city uses this table
   for backdrop/detail/top alphas; no per-city fork. Alphas are
   smoothsteps, continuous in sc; tests assert no step >0.08 and
   structure coverage at the five dive sample scales. */
function lodSmooth(sc,a,b){
  var t=Math.max(0,Math.min(1,(sc-a)/(b-a)));
  return t*t*(3-2*t);
}
function topviewLod(sc){
  return {
    band:sc<0.38?"city":sc<0.95?"district":sc<1.9?"street":"gameplay",
    backdrop:1-lodSmooth(sc,0.42,2.2),
    /* Round-02 P1 ghosting: backdrop stays whole OUTSIDE the
       detail graph (no void), but inside it the misaligned
       second fabric is suppressed while detail is resident:
       effective inside alpha = backdrop*(1-backdropSuppress),
       ~0.55 at district scale (was 0.92-0.94 double exposure),
       releasing as the backdrop itself leaves by gameplay. */
    backdropSuppress:0.42*lodSmooth(sc,0.22,0.65)*
      (1-lodSmooth(sc,1.25,1.9)),
    detail:lodSmooth(sc,0.18,0.66),
    /* Round-02 P1 overshoot: majors arrive early (continuity)
       but cap at 0.82 through district scale, reaching 1 only
       at street scale sc 1.2; width caps ~0.55 at sc 0.68-0.74
       and reaches 1 at sc 1.25. Roads no longer arrive harder
       (pure-black spaghetti, junction beads) than the fabric
       around them, then soften into asphalt. */
    roadMajor:0.82*lodSmooth(sc,0.18,0.6)+
      0.18*lodSmooth(sc,0.6,1.2),
    /* minors cap below majors the same way (never ahead) */
    roadMinor:0.85*lodSmooth(sc,0.34,1.0)+
      0.15*lodSmooth(sc,1.0,1.35),
    roadWidth:0.34+0.21*lodSmooth(sc,0.25,0.7)+
      0.45*lodSmooth(sc,0.7,1.25),
    arterial:1-lodSmooth(sc,0.4,1.05),
    shoreDetail:lodSmooth(sc,0.35,1.0),
    streetLayer:lodSmooth(sc,0.45,1.25),
    topLayer:lodSmooth(sc,0.45,1.05),
    markings:lodSmooth(sc,0.75,1.75)
  };
}
/* Round-02 P1 seam: road alpha tapers over the last ~60 screen
   px before the playable-graph edge, so no major/minor stub
   terminates hard where the detail rectangle ends (Tokyo/
   Paris t2.5, Seattle t1.25 cut ends). Full strength in the
   interior and from street scale (sc>=1.35, gameplay exact);
   the taper itself fades out across sc 1.05-1.35 so releasing
   it cannot pop. */
function introEdgeTaper(x,y,sc){
  if(!currentMap||!currentMap.bounds||sc>=1.35)return 1;
  var b=currentMap.bounds;
  var insideM=Math.min(x-b.minX,b.maxX-x,y-b.minY,b.maxY-y);
  var taperM=Math.min(120,60/Math.max(sc,0.2));
  var taper=lodSmooth(insideM,-10,taperM);
  return 1-(1-taper)*(1-lodSmooth(sc,1.05,1.35));
}
/* Feathered backdrop suppression inside the detail rectangle:
   a ground-value wash whose alpha rises 0 -> backdropSuppress
   across the same 190m band the baked detail layers feather
   over (bounds+170m margin), so suppression, detail fabric
   and backdrop all hand off in one aligned gradient instead
   of three edges. Outside the rectangle nothing is painted:
   outside-graph fabric keeps full backdrop alpha. Drawn after
   the backdrop, before detail ground; intro/district scales
   only (suppress is 0 at hold and gameplay). */
function drawBackdropInsideSuppression(sc){
  if(!G||!currentMap||!currentMap.bounds||!currentTheme)return;
  var suppress=topviewLod(sc).backdropSuppress;
  if(suppress<0.02)return;
  var b=currentMap.bounds,margin=170,featherM=190;
  var x0=b.minX-margin,x1=b.maxX+margin,
      y0=b.minY-margin,y1=b.maxY+margin;
  var c=Math.cos(camPhi),sn=Math.sin(camPhi);
  var cx=cam.x+camOffX+camBiasX,cy=cam.y+camOffY+camBiasY;
  ctx.save();
  ctx.setTransform(DPR*sc*c,DPR*sc*sn,DPR*sc*sn,-DPR*sc*c,
    DPR*(W/2-sc*(cx*c+cy*sn)),
    DPR*(anchorY()+sc*(-cx*sn+cy*c)));
  ctx.fillStyle=desatHex(satPal().ground,0.32,0.62);
  /* concentric insets, smoothstep alpha increments: cumulative
     alpha is the feather profile, no gradient-corner doubling */
  var steps=16,prev=0;
  for(var i=1;i<=steps;i++){
    var f=i/steps,cum=suppress*f*f*(3-2*f);
    ctx.globalAlpha=cum-prev;prev=cum;
    var inset=featherM*(1-f);
    ctx.fillRect(x0+inset,y0+inset,
      (x1-x0)-2*inset,(y1-y0)-2*inset);
  }
  ctx.restore();
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.globalAlpha=1;
}
function isSeattleTheme(){
  return !!(currentTheme&&currentTheme.id==="seattle");
}
function introFrameForMap(){
  if(currentTheme&&currentTheme.id==="seattle")return SEA.frame;
  if(typeof isTorontoTheme==="function"&&isTorontoTheme())
    return TOR.frame;
  if(typeof isMumbaiTheme==="function"&&isMumbaiTheme())
    return MUM.frame;
  if(typeof isDelhiTheme==="function"&&isDelhiTheme())
    return DEL.frame;
  if(typeof isBengaluruTheme==="function"&&isBengaluruTheme())
    return BEN.frame;
  if(typeof isChennaiTheme==="function"&&isChennaiTheme())
    return CHE.frame;
  if(typeof isLasVegasTheme==="function"&&isLasVegasTheme())
    return LV.frame;
  if(typeof isLondonTheme==="function"&&isLondonTheme())
    return LON.frame;
  if(typeof isNewYorkTheme==="function"&&isNewYorkTheme())
    return NYC.frame;
  if(typeof isTokyoTheme==="function"&&isTokyoTheme())
    return TOK.frame;
  if(typeof isParisTheme==="function"&&isParisTheme())
    return PAR.frame;
  if(typeof isSydneyTheme==="function"&&isSydneyTheme())
    return SYD.frame;
  if(typeof isDubaiTheme==="function"&&isDubaiTheme())
    return DUB.frame;
  if(typeof isPondicherryTheme==="function"&&
     isPondicherryTheme())return PON.frame;
  var b=(currentMap&&currentMap.bounds)||{minX:-400,minY:-500,maxX:400,maxY:500};
  /* whole city + waterfront strip, north-up top view */
  var padX=180,padY=120;
  return {x:(b.minX+b.maxX)/2+60,y:(b.minY+b.maxY)/2,
    w:(b.maxX-b.minX)+padX*2,h:(b.maxY-b.minY)+padY*2};
}
function beginIntroZoom(){
  var baseScale=Math.max(H/TUNING.cameraViewHeightM,
    W/TUNING.cameraViewWidthM);
  var fr=introFrameForMap();
  var fit=Math.min(W/fr.w,H/fr.h);
  introZoom={t0:performance.now(),dur:5000,
    fromX:fr.x,fromY:fr.y,
    fromZoom:Math.max(0.04,fit/baseScale),fromPhi:0};
  var cap0=document.getElementById("introCaption");
  if(cap0)cap0.textContent=((currentMap&&currentMap.shortLabel)||"").toUpperCase();
  cam.x=introZoom.fromX;cam.y=introZoom.fromY;
  camZoom=introZoom.fromZoom;camPhi=0;camOffX=0;camOffY=0;
  document.body.classList.add("intro-zoom");
  /* feel spring is frozen in the dive: seed visual headings or the
     cars render at NaN and vanish until landing */
  if(G){G.player.visHeading=G.player.heading;
    G.police.forEach(function(pol){pol.visHeading=pol.heading;});}
  var si=document.getElementById("swipeIntro");
  introZoom.swipeQueued=!!(si&&si.classList.contains("on"));
  if(isSeattleTheme())
    scheduleSeattleBackdrop(); /* chunked bake, started at menu */
  if(typeof isTorontoTheme==="function"&&isTorontoTheme())
    scheduleTorontoBackdrop();
  if(typeof isMumbaiTheme==="function"&&isMumbaiTheme())
    scheduleMumbaiBackdrop();
  if(typeof isDelhiTheme==="function"&&isDelhiTheme())
    scheduleDelhiBackdrop();
  if(typeof isBengaluruTheme==="function"&&isBengaluruTheme())
    scheduleBengaluruBackdrop();
  if(typeof isChennaiTheme==="function"&&isChennaiTheme())
    scheduleChennaiBackdrop();
  if(typeof isLasVegasTheme==="function"&&isLasVegasTheme())
    scheduleLasVegasBackdrop();
  if(typeof isLondonTheme==="function"&&isLondonTheme())
    scheduleLondonBackdrop();
  if(typeof isNewYorkTheme==="function"&&isNewYorkTheme())
    scheduleNewYorkBackdrop();
  if(typeof isTokyoTheme==="function"&&isTokyoTheme())
    scheduleTokyoBackdrop();
  if(typeof isParisTheme==="function"&&isParisTheme())
    scheduleParisBackdrop();
  if(typeof isSydneyTheme==="function"&&isSydneyTheme())
    scheduleSydneyBackdrop();
  if(typeof isDubaiTheme==="function"&&isDubaiTheme())
    scheduleDubaiBackdrop();
  if(typeof isPondicherryTheme==="function"&&
     isPondicherryTheme())schedulePondicherryBackdrop();
  try{buildDetailLayers();}catch(e){} /* no mid-dive bake jank */
  introZoom.t0=performance.now(); /* hold starts after the bake */
}
function stepIntroZoom(now){
  if(!introZoom||!G)return;
  var p=(now-introZoom.t0)/introZoom.dur;
  if(p>=1){
    cam.x=G.player.x;cam.y=G.player.y;camZoom=1;
    camPhi=G.player.heading-Math.PI/2;
    var swipeQueued=introZoom.swipeQueued;
    introZoom=null;
    document.body.classList.remove("intro-zoom");
    document.body.classList.remove("intro-landing");
    var cap2=document.getElementById("introCaption");
    if(cap2)cap2.style.opacity=0;
    /* swipe help was hidden for the dive: show it fresh on landing */
    if(swipeQueued&&typeof showSwipeIntro==="function")showSwipeIntro();
    return;
  }
  /* short hold (7%), then a constant-rate exponential dive: log-zoom
     moves linearly with time (tiny end easing only), position eases
     so the car stays the target. Total still 5000ms, no skip. */
  var q=Math.max(0,Math.min(1,(p-0.05)/0.95));
  var e=q*q*q*(q*(q*6-15)+10); /* smootherstep */
  /* R2: keep real motion in the last half-second (4.5s frame was
     identical to 5s). Log-zoom mostly linear = constant perceived
     dive rate right up to touchdown; position blends linear in so
     the car is still arriving, not parked, at 4.5s. */
  var ze=0.78*q+0.22*e;
  /* R4 P1-1: target lock. Position reaches the taxi by q~0.78 with
     an ease-out, so from p=0.45 the whole taxi ring stays inside the
     central 50% of frame width (R3 lost it off the right edge at
     p=0.6); a 4% linear tail keeps arrival motion to touchdown. */
  var u=Math.min(1,q/0.78);
  e=0.96*(1-(1-u)*(1-u))+0.04*q;
  var push=p<0.05?1+0.015*(p/0.05):1.015;
  cam.x=introZoom.fromX+(G.player.x-introZoom.fromX)*e;
  cam.y=introZoom.fromY+(G.player.y-introZoom.fromY)*e;
  camZoom=Math.exp(Math.log(introZoom.fromZoom*push)*(1-ze));
  /* HUD fades back in over the last 0.5s instead of popping */
  if(p>=0.8)document.body.classList.add("intro-landing"); /* R3 P2: HUD fully in before touchdown, not washed at 4.5s */
  /* SEATTLE caption: in during the hold, gone early in the dive */
  var cap=document.getElementById("introCaption");
  if(cap)cap.style.opacity=p>0.15?Math.max(0,0.95*(1-(p-0.15)/0.15)):0.95; /* R3: caption readable through hold */
  /* north-up city view rotates to car-forward spread over the dive */
  var pq=Math.max(0,Math.min(1,(p-0.12)/0.82));
  var pe=pq*pq*(3-2*pq);
  var targetPhi=G.player.heading-Math.PI/2;
  camPhi=introZoom.fromPhi+angDiff(targetPhi,introZoom.fromPhi)*pe;
}
var feel={smoke:[],skids:[],lastT:0,popCd:0,arcX:0,arcY:0,
  combo:0,comboT:0,driftT:0,inDrift:false,surge:0,
  lastJunctions:0,lastQueueAt:0};
/* Reduced-motion fallback: feel calms to near-static (no camera
   swing/zoom pulse, small slip cap, no smoke/arc/combo pop). */
var reduceMotion=!!(window.matchMedia&&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function feelSpring(e,dt,stiff,damp){
  if(e.visHeading===undefined){e.visHeading=e.heading;e.visVel=0;}
  if(dt>0){
    var steps=Math.max(1,Math.ceil(dt/0.016)),h=dt/steps;
    for(var i=0;i<steps;i++){
      e.visVel=(e.visVel||0)+
        (angDiff(e.heading,e.visHeading)*stiff-(e.visVel||0)*damp)*h;
      e.visHeading+=e.visVel*h;
    }
    /* cap visual lag: drift reads, car never goes fully sideways */
    var lag=angDiff(e.heading,e.visHeading);
    var lagCap=reduceMotion?0.16:0.52; /* R6 P1-4: angled, never across the kerb */
    if(Math.abs(lag)>lagCap)e.visHeading=e.heading-Math.sign(lag)*lagCap;
  }
  e.slip=angDiff(e.heading,e.visHeading);
  return e.slip;
}
/* R5 P1 desktop police: a teleported/spawned unit kept its old
   visHeading (body sideways, cone north). Lag beyond any real drift
   is stale state, not slip: snap it in render, sim untouched. */
function visHeadingFor(e){
  if(e.visHeading===undefined||Math.abs(angDiff(e.heading,e.visHeading))>0.85){
    e.visHeading=e.heading;e.visVel=0;e.slip=0;
  }
  return e.visHeading;
}
function updateFeel(now){
  var dt=feel.lastT?Math.max(0,Math.min(0.1,(now-feel.lastT)/1000)):0;
  feel.lastT=now;
  if(introZoom)return; /* intro owns the camera */
  if(!G||G.phase!=="playing"){camOffX*=0.9;camOffY*=0.9;
    feel.arcX*=0.85;feel.arcY*=0.85;return;}
  var p=G.player;
  feelSpring(p,dt,44,9.2); /* lag, swing out, counter-steer settle */
  G.police.forEach(function(pol){feelSpring(pol,dt,86,14);});
  updateAmbient(dt); /* render-only traffic dressing */
  /* Power-drift arc (Bezier-flavoured, render only): a queued turn
     eases the body up to 2m toward the inside of the corner on
     approach, then the slip spring swings the rear out and settles.
     True position/speed never move; offset stays inside the kerb. */
  var arcTX=0,arcTY=0;
  if(!reduceMotion){
    var qr=resolveQueue();
    if(qr&&!qr.uturn){
      var qDiff=angDiff(bearing(p.to,qr.to),p.heading);
      var dJ=Math.hypot(NODES[p.to].x-p.x,NODES[p.to].y-p.y);
      if(Math.abs(qDiff)>0.5&&dJ<30){
        var at=1-dJ/30,ae=at*at*(3-2*at);
        var aOff=Math.sign(qDiff)*Math.sin(ae*Math.PI*0.5)*0.7*Math.min(1,dJ/10); /* R6 P1-4: inside arc, fades at the junction so the centre stays on asphalt */
        arcTX=-Math.sin(p.heading)*aOff;
        arcTY=Math.cos(p.heading)*aOff;
      }
    }
  }
  feel.arcX+=(arcTX-feel.arcX)*Math.min(1,dt*6);
  feel.arcY+=(arcTY-feel.arcY)*Math.min(1,dt*6);
  /* Corner surge, visual only: a turn queued early (>=0.5s before
     the junction, the input-buffer window) earns a brief zoom/pitch
     pulse on exit. No speed change: fairness/tuning untouched. */
  if(G.queueDir!==null&&G.queueAt)feel.lastQueueAt=G.queueAt;
  if(G.junctions>feel.lastJunctions){
    if(!reduceMotion&&feel.lastQueueAt&&
       G.time-feel.lastQueueAt>=0.5&&Math.abs(p.slip)>0.1)
      feel.surge=1;
    feel.lastQueueAt=0;
  }
  feel.lastJunctions=G.junctions;
  feel.surge=Math.max(0,feel.surge-dt/0.7);
  /* Drift combo: score flavour only, no verb, no speed, no score
     change. Clean settled drifts chain within 4s. */
  if(Math.abs(p.slip)>0.2&&p.speed>16){feel.inDrift=true;feel.driftT+=dt;}
  else if(feel.inDrift&&Math.abs(p.slip)<0.08){
    if(feel.driftT>0.12)
      feel.combo=feel.comboT>0?Math.min(9,feel.combo+1):1;
    feel.comboT=4;feel.inDrift=false;feel.driftT=0;
  }
  feel.comboT=Math.max(0,feel.comboT-dt);
  if(feel.comboT===0)feel.combo=0;
  /* camera: speed zoom-out OFF (it hid the speed); only a whisper
     of surge pulse. Swing against the drift stays. */
  var zoomT=reduceMotion?1:1-feel.surge*0.03;
  camZoom+=(zoomT-camZoom)*Math.min(1,dt*2.2);
  var swing=reduceMotion?0:-p.slip*7;
  camOffX+=((-Math.sin(p.heading)*swing)-camOffX)*Math.min(1,dt*5);
  camOffY+=((Math.cos(p.heading)*swing)-camOffY)*Math.min(1,dt*5);
  /* Tyre marks from both rear contact patches (registry axle
     track + tyre width): player drift and hard braking, police
     drift. Render only; capped and fading. */
  function layTyreMarks(ent,style,isPolice,alpha,smoke){
    var m=resolveModel(style,isPolice);
    var lenM=ROAD_CAR.carLen*m.len,widM=ROAD_CAR.carWid*m.wid;
    var rear=m.axles[0];
    var laneVec=laneOffsetVec(ent,ent.heading);
    var rx=ent.x+laneVec[0]+Math.cos(ent.heading)*rear[0]*lenM,
        ry=ent.y+laneVec[1]+Math.sin(ent.heading)*rear[0]*lenM;
    var nx=-Math.sin(ent.heading),ny=Math.cos(ent.heading);
    var tdM=tyreDims(m,lenM,widM);
    var halfTrack=rear[1]*widM+tdM.out,
      markW=Math.max(0.3,tdM.thick*0.82);
    [-halfTrack,halfTrack].forEach(function(off){
      feel.skids.push({x1:rx+nx*off,y1:ry+ny*off,
        x2:rx+nx*off-Math.cos(ent.heading)*ent.speed*dt*1.4,
        y2:ry+ny*off-Math.sin(ent.heading)*ent.speed*dt*1.4,
        a:alpha,w:markW});
      if(smoke&&!reduceMotion&&feel.smoke.length<150)
        feel.smoke.push({x:rx+nx*off,y:ry+ny*off,
          vx:-Math.cos(ent.heading)*2.4+(Math.random()-0.5)*2.4,
          vy:-Math.sin(ent.heading)*2.4+(Math.random()-0.5)*2.4,
          r:2.6+Math.random()*2.2,a:0.52});
    });
    if(feel.skids.length>420)feel.skids.splice(0,feel.skids.length-420);
  }
  var pAccel=dt>0?(p.speed-
    (p.feelPrevSpeed===undefined?p.speed:p.feelPrevSpeed))/dt:0;
  if(dt>0&&p.speed>13&&Math.abs(p.slip)>0.11)
    layTyreMarks(p,currentTheme.player,false,0.8,true);
  else if(dt>0&&p.speed>16&&pAccel<-20)
    layTyreMarks(p,currentTheme.player,false,0.55,false);
  if(dt>0)G.police.forEach(function(pol){
    if(pol.speed>14&&Math.abs(pol.slip||0)>0.13)
      layTyreMarks(pol,currentTheme.police,true,0.55,false);
  });
  feel.skids.forEach(function(k){k.a-=dt*0.045;});
  feel.skids=feel.skids.filter(function(k){return k.a>0.02;});
  feel.smoke.forEach(function(m){
    m.x+=m.vx*dt;m.y+=m.vy*dt;m.r+=dt*8;m.a-=dt*0.38;
  });
  feel.smoke=feel.smoke.filter(function(m){return m.a>0.02;});
  /* body pitch from acceleration (visual squash only) */
  var accel=dt>0?(p.speed-(p.feelPrevSpeed===undefined?p.speed:p.feelPrevSpeed))/dt:0;
  p.feelPrevSpeed=p.speed;
  p.feelPitch=((p.feelPitch||0)+
    (Math.max(-0.045,Math.min(0.045,accel*0.0022))-(p.feelPitch||0))*
    Math.min(1,dt*7))+feel.surge*0.012;
}
function viewScale(){return Math.max(H/TUNING.cameraViewHeightM,
  W/TUNING.cameraViewWidthM)*camZoom;}
var camAnchorFrac=0.5; /* Ganesh: car middle. 0.62 = A/B test only */
try{if(localStorage.getItem("slipline-cam")==="0.62")camAnchorFrac=0.62;}catch(e){}
function anchorY(){return H*camAnchorFrac;}
/* Car in the middle of the screen, facing forward; the wider zoom
   above keeps two junctions ahead readable and police behind visible
   for almost the whole siren radius. */
/* Frame-constant memo: viewScale/cos/sin/anchorY were recomputed
   per toScreen call (thousands per frame). Keyed on every input,
   so values are bit-identical; only the recompute is gone. */
var toScreenMemo={};
function toScreen(x,y){
  var m=toScreenMemo;
  if(m.W!==W||m.H!==H||m.zoom!==camZoom||m.phi!==camPhi||
     m.frac!==camAnchorFrac){
    m.W=W;m.H=H;m.zoom=camZoom;m.phi=camPhi;m.frac=camAnchorFrac;
    m.sc=viewScale();m.c=Math.cos(camPhi);m.sn=Math.sin(camPhi);
    m.ay=anchorY();m.hw=W/2;
  }
  var sc=m.sc,dx=(x-cam.x-camOffX-camBiasX)*sc,
      dy=-(y-cam.y-camOffY-camBiasY)*sc;
  if(camPhi)return [m.hw+dx*m.c-dy*m.sn,m.ay+dx*m.sn+dy*m.c,sc];
  return [m.hw+dx,m.ay+dy,sc];
}
/* Building shadow clip for dynamic light (headlight pool/beam,
   underglow, taillight): light is CUT where a building blocks it.
   For each nearby footprint, the shadow hull (footprint + corners
   projected away from the light source) is punched out of the clip,
   so no glow reappears on the street behind a building. The caller
   saves/restores around the light draws. Buildings layer then draws
   over the top, giving a hard shadow edge at the facade. */
var shadowBoxCache={key:null,boxes:[]};
function buildingShadowClip(srcX,srcY,radiusM){
  var d=currentMap&&currentMap.details;
  if(!d||!d.buildings||!d.buildings.length)return;
  var key=currentMap.id;
  if(shadowBoxCache.key!==key){
    shadowBoxCache={key:key,boxes:d.buildings.map(function(bd){
      var flat=bd[0],x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
      for(var i=0;i+1<flat.length;i+=2){
        x0=Math.min(x0,flat[i]);x1=Math.max(x1,flat[i]);
        y0=Math.min(y0,flat[i+1]);y1=Math.max(y1,flat[i+1]);
      }
      return {flat:flat,cx:(x0+x1)/2,cy:(y0+y1)/2,
        r:Math.hypot(x1-x0,y1-y0)/2};
    })};
  }
  ctx.beginPath();
  ctx.rect(-60,-60,W+120,H+120);
  var any=false;
  shadowBoxCache.boxes.forEach(function(b){
    if(Math.hypot(b.cx-srcX,b.cy-srcY)>radiusM+b.r)return;
    var pts=[];
    for(var i=0;i+1<b.flat.length;i+=2){
      var vx=b.flat[i],vy=b.flat[i+1];
      pts.push([vx,vy]);
      var dx=vx-srcX,dy=vy-srcY,dl=Math.hypot(dx,dy)||1;
      var ext=Math.max(radiusM*1.9,dl+radiusM);
      pts.push([srcX+dx/dl*ext,srcY+dy/dl*ext]);
    }
    var hull=convexHull(pts);
    if(hull.length<3)return;
    hull.forEach(function(pt,i){
      var sp=toScreen(pt[0],pt[1]);
      if(i===0)ctx.moveTo(sp[0],sp[1]);else ctx.lineTo(sp[0],sp[1]);
    });
    ctx.closePath();any=true;
  });
  if(any)ctx.clip("evenodd");
}
function convexHull(pts){
  var p=pts.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});
  if(p.length<3)return p;
  function cross(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);}
  var lower=[],upper=[],i,t;
  for(i=0;i<p.length;i++){
    while(lower.length>=2&&cross(lower[lower.length-2],lower[lower.length-1],p[i])<=0)lower.pop();
    lower.push(p[i]);
  }
  for(i=p.length-1;i>=0;i--){
    while(upper.length>=2&&cross(upper[upper.length-2],upper[upper.length-1],p[i])<=0)upper.pop();
    upper.push(p[i]);
  }
  lower.pop();upper.pop();
  return lower.concat(upper);
}
/* ---- Car shadow: silhouette sprite, baked once per model/size ----
   The old single radial ellipse read fake (Ganesh 2027-01-01): a
   generic blob mostly hidden under the body, no contact grounding,
   no cast shape. Now the shadow is the car's own silhouette
   (body outline + protruding wheels) baked into a soft-alpha
   sprite: near-opaque fill + concentric round-join strokes of
   falling alpha give a penumbra gradient with no hard edge and
   no shadowBlur. Round-02: the sprite alpha IS the layer alpha
   (round-01 multiplied a .34 fill by layer alphas, so the cast
   landed at ~.04 on asphalt and the car floated). Per frame two
   drawImage layers: a short soft cast stepping south-east in
   WORLD space (same 0.78,-0.62 as the building cast shadow,
   offset ~12% of car width, alpha .26, scaled up so its edge
   dissolves), then tight contact AO at the footprint (alpha
   .42) darkening under body and wheels on every side, so the
   direction stays world-locked through turns while the shape
   follows the car. Cache is keyed by silhouette kind + size
   bucket, so menu preview and gameplay scales each bake once. */
function roundRectOn(g,x,y,w,h,r){
  r=Math.max(0,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));
  g.beginPath();
  g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
  g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
}
/* ---- Vehicle MODEL_REGISTRY: original procedural top-view models ----
   Every car the game (or a preview/contact sheet) draws resolves to
   one registry entry: parameterised proportions + detail painter,
   never traced or copied artwork. City taxis/police map onto base
   types with per-city dimension/detail overrides; extra types
   (pickup, van, bus, truck, ambulance, fire truck, convertible,
   limousine, police van) are registry/preview models until traffic
   uses them. Fractions are of car length L unless noted:
   len/wid  footprint multipliers on ROAD_CAR (overlap geometry)
   nose/rear half-width of the front/rear face, fraction of Wd
     (tapered nose narrower than the cabin: direction reads)
   taper/rearTaper  x where the flank starts curving to the face
   cab      [rear x, length, width fraction of Wd] glasshouse;
     hood = 0.5-(cab[0]+cab[1]), roof = cab[1]-ws-rg (~0.38 sedan)
   ws/rg    windshield / rear-glass run (raked trapezoid, wider
     at its base than at the roof edge)
   axles    [x, half-track fraction of Wd]; wheels tucked at the
     corners, partially visible, tread + hub hint
   bodyH/cabH 2.5D extrusion coefficients; shadowH cast length
   heightM  real height in metres: lean caps and shadow cast scale
     from it (sedan 1.45, SUV 1.85, bus/fire 3.1 extrude differently)
   head     wedge | round | bar | single headlight treatment
   detail   detail painter key in drawCar (livery/sign/bed/box...);
     every field above is consumed by drawCar, unknown detail is a
     validation error (validateModelRegistry)
   palette  preview colours when no city style supplies them */
var MODEL_REGISTRY={
 sedan:{len:1,wid:1,nose:.33,rear:.37,taper:.30,rearTaper:-.34,
  cab:[-.26,.56,.74],ws:.11,rg:.07,axles:[[-.34,.5],[.30,.5]],
  wheelL:.19,wheelT:.21,bodyH:3.6,cabH:3.0,shadowH:1,heightM:1.45,head:"wedge",
  shut:true,palette:{body:"#8d99a8",cabin:"#1c2431",roof:"#8d99a8"}},
 coupe:{base:"sedan",heightM:1.35,nose:.30,taper:.26,cab:[-.22,.48,.70],ws:.13,rg:.10,
  palette:{body:"#b03a3a",cabin:"#141a24",roof:"#b03a3a"}},
 convertible:{base:"coupe",detail:"convertible",cabH:2.2,heightM:1.30,
  palette:{body:"#2e7d6b",cabin:"#20242c",roof:"#20242c"}},
 hatch:{base:"sedan",heightM:1.50,rear:.42,rearTaper:-.40,cab:[-.38,.68,.78],rg:.09,
  palette:{body:"#3a6ea5",cabin:"#16202f",roof:"#3a6ea5"}},
 wagon:{base:"sedan",heightM:1.52,rear:.44,rearTaper:-.42,cab:[-.42,.72,.84],ws:.10,rg:.06,
  shadowH:1.12,palette:{body:"#5b7a52",cabin:"#16202f",roof:"#5b7a52"}},
 suv:{base:"sedan",len:1.08,wid:1.14,nose:.38,rear:.44,taper:.34,
  rearTaper:-.42,cab:[-.41,.72,.86],ws:.11,rg:.07,bodyH:3.8,cabH:3.6,
  shadowH:1.28,heightM:1.85,palette:{body:"#4a5568",cabin:"#141c28",roof:"#4a5568"}},
 crossover:{base:"suv",len:1.02,wid:1.08,heightM:1.68,cab:[-.38,.66,.82],
  palette:{body:"#6b7f6e",cabin:"#16202f",roof:"#6b7f6e"}},
 pickup:{base:"suv",heightM:1.92,len:1.18,wid:1.08,cab:[-.02,.34,.80],detail:"pickup",
  palette:{body:"#a85b2a",cabin:"#1c2431",roof:"#a85b2a"}},
 van:{base:"suv",heightM:2.10,len:1.28,wid:1.10,nose:.40,rear:.46,taper:.38,
  cab:[-.44,.82,.86],ws:.07,rg:.03,detail:"van",head:"bar",shut:false,
  palette:{body:"#c8ccd2",cabin:"#1c2431",roof:"#c8ccd2"}},
 bus:{base:"van",len:1.95,wid:1.30,nose:.42,rear:.47,taper:.42,
  cab:[-.47,.90,.88],ws:.05,rg:.02,axles:[[-.36,.5],[.36,.5]],
  detail:"bus",bodyH:4.6,cabH:3.6,shadowH:1.9,heightM:3.10,
  palette:{body:"#2a7f9e",cabin:"#16202f",roof:"#e8eef2"}},
 truck:{base:"van",len:1.72,wid:1.26,detail:"truck",bodyH:4.6,cabH:3.6,
  shadowH:1.85,heightM:3.00,palette:{body:"#d8dde2",cabin:"#1c2431",roof:"#d8dde2"}},
 ambulance:{base:"van",heightM:2.65,len:1.32,detail:"ambulance",
  palette:{body:"#f4f6f8",cabin:"#1c2431",roof:"#f4f6f8",
   stripe:"#dc2626",accentStripe:"#dc2626"}},
 fireTruck:{base:"truck",heightM:3.10,len:1.80,detail:"fire",
  palette:{body:"#c1272d",cabin:"#1c2431",roof:"#c1272d",
   stripe:"#f8fafc",accentStripe:"#f8fafc"}},
 limousine:{base:"sedan",heightM:1.50,len:1.45,wid:1.08,cab:[-.34,.62,.74],
  detail:"limo",palette:{body:"#15181e",cabin:"#0d1420",roof:"#15181e"}},
 taxiSedan:{base:"sedan",detail:"taxiSign",
  palette:{body:"#f7c948",cabin:"#1c2431",roof:"#f7c948",sign:"#f8fafc"}},
 taxiSuv:{base:"suv",detail:"taxiSuv",
  palette:{body:"#f7c948",cabin:"#1c2431",roof:"#f7c948",sign:"#f8fafc"}},
 /* NYC medallion taxi SUV: checker flanks, roof TAXI, hood
    medallion disc, generic only (ASSETS-NEW-YORK sec.10) */
 nycTaxiSuv:{base:"taxiSuv",len:1.06,wid:1.05,detail:"nycTaxi",
  palette:{body:"#f7c117",cabin:"#16222e",roof:"#f7c117",
   sign:"#f8fafc"}},
 taxiVan:{base:"van",detail:"taxiSign",
  palette:{body:"#f7c948",cabin:"#1c2431",roof:"#f7c948",sign:"#f8fafc"}},
 taxiWagon:{base:"wagon",detail:"taxiSign",
  palette:{body:"#f7c948",cabin:"#1c2431",roof:"#f7c948",sign:"#f8fafc"}},
 blackCab:{base:"sedan",len:.94,wid:1.12,nose:.30,rear:.40,taper:.20,
  rearTaper:-.30,cab:[-.34,.68,.86],ws:.07,rg:.05,bodyH:3.9,cabH:3.8,
  shadowH:1.24,heightM:1.82,head:"round",detail:"blackCab",
  palette:{body:"#111111",cabin:"#263445",roof:"#111111",sign:"#ffb020"}},
 supercar:{base:"sedan",len:1.16,wid:1.02,nose:.13,rear:.30,taper:.02,
  rearTaper:-.34,cab:[-.24,.50,.58],ws:.16,rg:.12,
  axles:[[-.34,.49],[.24,.40]],wheelT:.24,bodyH:2.7,cabH:2.0,
  shadowH:.62,heightM:1.15,detail:"supercar",shut:false,
  palette:{body:"#e8b10e",cabin:"#111827",roof:"#e8b10e"}},
 autoRickshaw:{base:"sedan",len:.86,wid:.90,auto:true,
  cab:[-.38,.58,.72],axles:[[-.34,.5]],wheelT:.24,bodyH:3.1,cabH:4.6,
  shadowH:1.2,heightM:1.75,head:"single",detail:"auto",shut:false,
  palette:{body:"#16a34a",cabin:"#14532d",roof:"#facc15"}},
 policeSedan:{base:"sedan",len:1.04,wid:1.05,detail:"police",
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#f8fafc",
   stripe:"#1d4ed8",accentStripe:"#dc2626",roofLabel:"POLICE",
   lightBar:["#dc2626","#2563eb"]}},
 policeHatch:{base:"hatch",len:1.04,wid:1.05,detail:"police",
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#d7e1ee",
   stripe:"#1d4ed8",accentStripe:"#facc15",pattern:"battenburg",
   roofLabel:"POLICE",lightBar:["#2563eb","#2563eb"]}},
 /* Patrol SUV (round-02 P1-1): longer/wider glasshouse than the
    generic SUV, deeper windshield + stepped rear glass, taller
    body/cabin extrusion, roof a slate tone under the white body
    so the glasshouse, not a pale slab, carries the SUV read. */
 policeSuv:{base:"suv",len:1.12,wid:1.20,heightM:1.92,detail:"police",
  cab:[-.43,.76,.88],ws:.13,rg:.09,bodyH:4.2,cabH:4.2,shadowH:1.35,
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#cbd8ea",
   stripe:"#1d4ed8",accentStripe:"#dc2626",roofLabel:"POLICE",
   lightBar:["#dc2626","#2563eb"]}},
 policeVan:{base:"van",detail:"police",
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#d7e1ee",
   stripe:"#1d4ed8",accentStripe:"#facc15",pattern:"battenburg",
   roofLabel:"POLICE",lightBar:["#2563eb","#2563eb"]}},
 /* Dubai police supercar: white + dark green, blue lights
    only, no crest (ASSETS-DUBAI sec.10) */
 policeSupercar:{base:"supercar",detail:"policeSuper",
  palette:{body:"#f8fafc",cabin:"#111827",roof:"#f8fafc",
   stripe:"#047857",accentStripe:"#065f46",roofLabel:"POLICE",
   lightBar:["#2563eb","#2563eb"]}},
 /* City variants: same base model, city dims + detail painter. */
 cabSedan:{base:"taxiSedan",len:1.02,detail:"cabSedan"},
 torontoCab:{base:"taxiSedan",len:1.02,detail:"torontoCab"},
 kaaliMumbai:{base:"taxiSedan",len:1.0,wid:.98,heightM:1.52,detail:"kaaliMumbai"},
 whiteCab:{base:"taxiSedan",detail:"whiteCab"},
 parisTaxi:{base:"taxiSedan",wid:.98,detail:"parisTaxi"},
 sydneyTaxi:{base:"taxiSedan",len:1.02,detail:"sydneyTaxi"},
 vegasCab:{base:"taxiSedan",len:1.06,wid:1.02,detail:"vegasCab"},
 tokyoTaxi:{base:"taxiWagon",len:.98,wid:1.08,heightM:1.75,
  detail:"tokyoTaxi",
  palette:{body:"#2b3f8f",cabin:"#16222e",roof:"#2b3f8f",
   sign:"#fef3c7"}},
 /* Tokyo police Crown-class sedan: accurate black-and-white
    two-tone (white upper incl. roof, black lower), red bar
    only, prefecture flank text, roof unit number, no crest
    (ASSETS-TOKYO sec.10) */
 policeTokyoSedan:{base:"sedan",len:1.08,wid:1.06,
  heightM:1.48,detail:"policeTokyo",
  cab:[-.42,.72,.84],ws:.12,rg:.08,bodyH:3.6,cabH:3.4,
  shadowH:1.2,
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#f8fafc",
   stripe:"#111318",accentStripe:"#111318",roofLabel:"POLICE",
   lightBar:["#dc2626","#dc2626"]}},
 autoChennai:{base:"autoRickshaw",detail:"auto"},
 /* Pondicherry auto: saturated yellow body/cowl, black
    canopy (ASSETS-PONDICHERRY sec.10 P0) */
 autoPondicherry:{base:"autoRickshaw",detail:"auto",
  palette:{body:"#f7c948",cabin:"#141414",roof:"#141414"}},
 /* Puducherry Police Bolero-class SUV: white, red POLICE
    lettering/stripes, red/blue bar, no crest, no invented
    brown/teal (ASSETS-PONDICHERRY sec.10) */
 policePondicherrySuv:{base:"suv",len:1.1,wid:1.16,
  heightM:1.78,detail:"policePondicherry",
  cab:[-.43,.76,.88],ws:.13,rg:.09,
  bodyH:4.2,cabH:4.2,shadowH:1.35,
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#eef2f7",
   stripe:"#c0392b",accentStripe:"#c0392b",
   roofLabel:"POLICE",lightBar:["#dc2626","#2563eb"]}},
 /* Delhi green-yellow auto: yellow canopy, green flanks (07e) */
 autoDelhi:{base:"autoRickshaw",detail:"autoDelhi",len:.74,wid:.80,
  palette:{body:"#16a34a",cabin:"#14532d",roof:"#facc15"}},
 /* Delhi Police PCR: white Ertiga-class MPV, red/blue stripes,
    generic text only, no crest (ASSETS-DELHI sec.10) */
 policeDelhiPcr:{base:"wagon",len:1.08,wid:1.08,heightM:1.70,
  detail:"policeDelhi",cab:[-.44,.74,.86],ws:.12,rg:.08,
  bodyH:4.0,cabH:4.0,shadowH:1.3,
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#eef2f7",
   stripe:"#dc2626",accentStripe:"#1d4ed8",roofLabel:"POLICE",
   lightBar:["#dc2626","#2563eb"]}},
 /* Bengaluru Hoysala: white Ertiga-class MPV, blue band + red
    rule, generic 112 + Kannada glyph bar, no crest (07f) */
 policeBengaluruHoysala:{base:"wagon",len:1.08,wid:1.08,
  heightM:1.70,detail:"policeBengaluru",cab:[-.44,.74,.86],
  ws:.12,rg:.08,bodyH:4.0,cabH:4.0,shadowH:1.3,
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#eef2f7",
   stripe:"#dc2626",accentStripe:"#1d4ed8",roofLabel:"POLICE",
   lightBar:["#dc2626","#2563eb"]}},
 /* Greater Chennai Police: white Innova/Creta-class SUV, red/blue
    accents, matte-black side wrap, generic 112 + Tamil glyph
    bar, no crest (07g) */
 policeChennaiSuv:{base:"suv",len:1.12,wid:1.18,
  heightM:1.78,detail:"policeChennai",cab:[-.43,.76,.88],
  ws:.13,rg:.09,bodyH:4.2,cabH:4.2,shadowH:1.35,
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#eef2f7",
   stripe:"#dc2626",accentStripe:"#1d4ed8",roofLabel:"POLICE",
   lightBar:["#dc2626","#2563eb"]}},
 /* LVMPD-style black-and-white: Ford PIU-class SUV, black hood/
    fenders/trunk, white doors + roof, generic POLICE, red/blue
    bar, no badge, no gold accent (ASSETS-LAS-VEGAS sec.10) */
 policeVegasSuv:{base:"suv",len:1.12,wid:1.18,
  heightM:1.80,detail:"policeVegas",cab:[-.43,.76,.88],
  ws:.13,rg:.09,bodyH:4.2,cabH:4.2,shadowH:1.35,
  palette:{body:"#111318",cabin:"#16202f",roof:"#f8fafc",
   stripe:"#f8fafc",accentStripe:"#dc2626",roofLabel:"POLICE",
   lightBar:["#dc2626","#2563eb"]}},
 /* Met-style estate: urban IRV half-Battenburg, traffic
    interceptor full-Battenburg (painter rows by interceptor
    flag), rear yellow-orange chevrons, blue bar only, generic
    POLICE, no crest (ASSETS-LONDON sec.10) */
 policeLondonEstate:{base:"wagon",len:1.1,wid:1.08,
  heightM:1.62,detail:"policeLondon",cab:[-.45,.76,.86],
  ws:.11,rg:.07,bodyH:4.0,cabH:3.9,shadowH:1.28,
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#eef2f7",
   stripe:"#1d4ed8",accentStripe:"#facc15",roofLabel:"POLICE",
   lightBar:["#2563eb","#2563eb"]}},
 /* NYPD-style marked SUV: white body, TWO blue stripes + blue
    POLICE lettering, red/blue bar, generic text only, no
    shield/patch (ASSETS-NEW-YORK sec.10) */
 policeNypdSuv:{base:"suv",len:1.12,wid:1.19,heightM:1.82,
  detail:"policeNypd",cab:[-.43,.76,.88],ws:.13,rg:.09,
  bodyH:4.2,cabH:4.2,shadowH:1.35,
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#f8fafc",
   stripe:"#1d4ed8",accentStripe:"#1d4ed8",roofLabel:"POLICE",
   lightBar:["#dc2626","#2563eb"]}},
 /* Paris police hatch: white body, thick blue band + thin
    red line, blue POLICE, blue bar only, generic text, no
    crest (brief white/blue/red; ASSETS-PARIS sec.10) */
 policeParisHatch:{base:"hatch",len:1.06,wid:1.08,
  heightM:1.52,detail:"policeParis",
  cab:[-.44,.74,.86],ws:.12,rg:.08,
  bodyH:3.8,cabH:3.8,shadowH:1.28,
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#f8fafc",
   stripe:"#1d4ed8",accentStripe:"#dc2626",roofLabel:"POLICE",
   lightBar:["#2563eb","#2563eb"]}},
 /* NSW-style police sedan: white body, blue/white chequered
    band abstraction + POLICE, red/blue bar, generic text,
    no crest/logotype (ASSETS-SYDNEY sec.10) */
 policeSydneySedan:{base:"sedan",len:1.08,wid:1.06,
  heightM:1.48,detail:"policeSydney",
  cab:[-.42,.72,.84],ws:.12,rg:.08,
  bodyH:3.6,cabH:3.4,shadowH:1.2,
  palette:{body:"#f8fafc",cabin:"#16202f",roof:"#f8fafc",
   stripe:"#1d4ed8",accentStripe:"#38bdf8",roofLabel:"POLICE",
   lightBar:["#dc2626","#2563eb"]}}
};
var MODEL_DETAIL_KEYS=["convertible","pickup","van","bus","truck",
 "ambulance","fire","limo","taxiSign","taxiSuv","blackCab","supercar",
 "auto","police","policeSuper","cabSedan","torontoCab","kaaliMumbai",
 "whiteCab","parisTaxi","sydneyTaxi","vegasCab","tokyoTaxi",
 "autoDelhi","policeDelhi","policeBengaluru","policeChennai",
 "policeVegas","policeLondon","nycTaxi","policeNypd",
 "policeTokyo","policeParis","policeSydney",
 "policePondicherry"];
function validateModelRegistry(){
  var errors=[];
  Object.keys(MODEL_REGISTRY).forEach(function(key){
    var m=resolveModel({model:key},false);
    ["len","wid","nose","rear","taper","rearTaper","ws","rg","wheelL",
     "wheelT","bodyH","cabH","shadowH","heightM"].forEach(function(f){
      if(!(typeof m[f]==="number"&&isFinite(m[f])&&m[f]>0)&&
         !(f==="rearTaper"&&m[f]<0))
        errors.push(key+"."+f+" must be a positive number");});
    if(!Array.isArray(m.cab)||m.cab.length!==3)
      errors.push(key+".cab must be [rearX,length,widthFrac]");
    else if(m.cab[1]-m.ws-m.rg<0.12)
      errors.push(key+" roof run cab-ws-rg too short");
    if(!Array.isArray(m.axles)||!m.axles.length)
      errors.push(key+".axles missing");
    if(["wedge","round","bar","single"].indexOf(m.head)<0)
      errors.push(key+".head unknown: "+m.head);
    if(m.detail&&MODEL_DETAIL_KEYS.indexOf(m.detail)<0)
      errors.push(key+".detail unknown painter: "+m.detail);
    if(key.indexOf("police")===0&&
       !(m.palette&&Array.isArray(m.palette.lightBar)))
      errors.push(key+" police model needs a light bar palette");
    if(key.indexOf("police")!==0&&m.palette&&m.palette.roofLabel==="POLICE")
      errors.push(key+" traffic model must not carry POLICE roof word");
  });
  return {ok:errors.length===0,errors:errors,
    models:Object.keys(MODEL_REGISTRY)};
}
var modelCache={},modelWarned={};
function resolveModel(style,isPolice){
  var key;
  if(style&&style.model&&!MODEL_REGISTRY[style.model]&&
     !modelWarned[style.model]){
    modelWarned[style.model]=true;
    console.error("Unknown vehicle model: "+style.model+
      " (registry: "+Object.keys(MODEL_REGISTRY).join(", ")+")");
  }
  if(style&&style.model&&MODEL_REGISTRY[style.model])key=style.model;
  else if(isPolice)key={sedan:"policeSedan",hatch:"policeHatch",
    suv:"policeSuv",cab:"policeSuv",wagon:"policeSuv",
    supercar:"policeSupercar"}[style&&style.shape]||"policeSedan";
  else key={sedan:"sedan",hatch:"hatch",suv:"suv",wagon:"wagon",
    cab:"blackCab",supercar:"supercar",auto:"autoRickshaw"}
    [style&&style.shape]||"sedan";
  if(modelCache[key])return modelCache[key];
  var chain=[],k=key;
  while(k&&MODEL_REGISTRY[k]){chain.unshift(MODEL_REGISTRY[k]);
    k=MODEL_REGISTRY[k].base;}
  var m={key:key};
  chain.forEach(function(e){for(var f in e)if(f!=="base")m[f]=e[f];});
  modelCache[key]=m;return m;
}
/* Preview style for a registry model (contact sheet / menu):
   palette colours + model key; city styles override per field. */
function modelStyle(key){
  var m=resolveModel({model:key},false),s={model:key};
  for(var f in (m.palette||{}))s[f]=m.palette[f];
  return s;
}
/* Body outline only (no wheels), car frame: +x nose, centred.
   Flanks stay full width over the axles, then curve to a narrower
   front face (nose) and slightly narrower rear face, so the front
   direction reads from the silhouette alone. */
function carBodyPath(g,m,L,Wd){
  g.beginPath();
  if(m.auto){
    g.moveTo(L/2,0);g.quadraticCurveTo(L*0.28,-Wd*0.34,-L*0.08,-Wd/2);
    g.lineTo(-L/2,-Wd*0.42);g.quadraticCurveTo(-L*0.56,0,-L/2,Wd*0.42);
    g.lineTo(-L*0.08,Wd/2);g.quadraticCurveTo(L*0.28,Wd*0.34,L/2,0);
    g.closePath();return;
  }
  var nose=Wd*m.nose,rear=Wd*m.rear;
  g.moveTo(L/2,-nose);
  g.quadraticCurveTo(L/2,-Wd/2,L*m.taper,-Wd/2);
  g.lineTo(L*m.rearTaper,-Wd/2);
  g.quadraticCurveTo(-L/2,-Wd/2,-L/2,-rear);
  g.lineTo(-L/2,rear);
  g.quadraticCurveTo(-L/2,Wd/2,L*m.rearTaper,Wd/2);
  g.lineTo(L*m.taper,Wd/2);
  g.quadraticCurveTo(L/2,Wd/2,L/2,nose);
  g.closePath();
}
/* Tyre size in one place (realism round-01, Ganesh: tyres
   protruded too much): every pass (ground, arch, shadow rects,
   parked, skid/spray anchors) uses these dims so they cannot
   stack into double tyres. The outer tyre face sits flush to
   ~0.8px proud of the flank at gameplay scale (was ~3.4px sedan,
   ~4.1px patrol SUV: white-ringed pills like outriggers). The
   wheel reads through the dark arch cutout drawn over the paint
   (drawWheelArches), not through protrusion. Auto rear wheels
   are genuinely exposed, so they keep a little more proud;
   supercar rears are wide but flush. */
function tyreDims(m,L,Wd){
  var isAuto=!!m.auto;
  var isSuper=m.key==="supercar"||m.key==="policeSupercar";
  var narrow=isAuto||isSuper;
  var thick=Wd*m.wheelT*(isAuto?0.66:isSuper?0.72:0.74);
  var len=L*m.wheelL*(narrow?0.84:0.94);
  var proud=Wd*(isAuto?0.062:0.034);
  /* out = tyre-centre offset from the widest axle's track point,
     solved so the outer face is exactly `proud` past the flank */
  var widest=Math.max.apply(null,m.axles.map(function(a){return a[1];}));
  var out=Wd/2+proud-Wd*widest-thick/2;
  var longBody=m.len>=1.4; /* bus/truck/fire/limo arches must
     read at gameplay scale, not merge into the flank (r2 P1-5) */
  return {thick:thick,len:len,out:out,narrow:narrow,proud:proud,
    archLen:len*(longBody?1.36:1.24),
    archDepth:thick*(isAuto?0.58:longBody?1.22:0.95),
    frontLen:L*0.15,frontThick:thick*0.9};
}
/* Local body half-width at car-frame x: flanks are full width
   over the axles, then curve to the narrower nose/rear faces.
   Arches hug this local flank (supercar front axle sits on the
   taper, auto rear on the rear curve), not the max width. */
function flankHalfAt(m,L,Wd,x){
  if(m.auto){
    if(x>L*0.10)return Wd*(0.5-0.34*Math.pow((x/L-0.10)/0.40,1.6));
    if(x<-L*0.30)return Wd*(0.5-0.08*Math.pow((-x/L-0.30)/0.20,1.5));
    return Wd/2;
  }
  if(x>L*m.taper){
    var tf=(x/L-m.taper)/(0.5-m.taper);
    return Wd/2-(Wd/2-Wd*m.nose)*tf*tf;
  }
  if(x<L*m.rearTaper){
    var tr=(m.rearTaper-x/L)/(m.rearTaper+0.5);
    return Wd/2-(Wd/2-Wd*m.rear)*tr*tr;
  }
  return Wd/2;
}
/* Ground-frame wheel rects [cx,cy,len,thick]: the contact patches
   the AO must darken under, matching the drawn axles. */
function carWheelRects(m,L,Wd){
  var d=tyreDims(m,L,Wd),out=[];
  m.axles.forEach(function(a){
    var cy=Wd*a[1]+d.out;
    out.push([L*a[0],-cy,d.len,d.thick],[L*a[0],cy,d.len,d.thick]);
  });
  if(m.auto)out.push([L*0.38,0,d.frontLen,d.frontThick]);
  return out;
}
var carShadowCache={};
function carShadowSprite(m,L,Wd){
  var Lb=Math.max(28,Math.round(L/10)*10);
  var Wb=Math.max(14,Math.round(Wd/L*Lb));
  var key=m.key+":"+Lb+"x"+Wb;
  if(carShadowCache[key])return carShadowCache[key];
  if(Object.keys(carShadowCache).length>=28)carShadowCache={};
  var blur=Math.max(4,Math.min(20,Lb*0.17));
  var pad=Math.ceil(blur)+3;
  var c=document.createElement("canvas");
  c.width=Lb+pad*2;c.height=Wb+pad*2;
  var g=c.getContext("2d");
  g.translate(c.width/2,c.height/2);
  g.lineJoin="round";g.lineCap="round";
  function silhouettePath(){
    carBodyPath(g,m,Lb,Wb);
    carWheelRects(m,Lb,Wb).forEach(function(w){
      var r=w[3]*0.42,x=w[0]-w[2]/2,y=w[1]-w[3]/2;
      g.moveTo(x+r,y);
      g.arcTo(x+w[2],y,x+w[2],y+w[3],r);
      g.arcTo(x+w[2],y+w[3],x,y+w[3],r);
      g.arcTo(x,y+w[3],x,y,r);
      g.arcTo(x,y,x+w[2],y,r);
      g.closePath();
    });
  }
  /* Penumbra: widest/faintest stroke first, alpha rising toward
     the silhouette, then the fill. Alpha is darkest at the
     footprint and falls to zero one blur width outside it. */
  var steps=10;
  for(var i=steps;i>=1;i--){
    var a=0.32*Math.pow(1-i/(steps+1),1.7);
    g.strokeStyle="rgba(5,8,14,"+a.toFixed(4)+")";
    g.lineWidth=blur*2*i/steps;
    silhouettePath();g.stroke();
  }
  g.fillStyle="rgba(5,8,14,.92)";
  silhouettePath();g.fill();
  var sprite={canvas:c,Lb:Lb,Wb:Wb};
  carShadowCache[key]=sprite;
  return sprite;
}
/* Body extrusion height in screen px (capped; narrow/low bodies
   thinner). Shared by the shadow contact offset and drawCar's
   side face so the two can never drift apart. */
function carBodyHeightPx(m,sc){
  var leanF=Math.max(0.35,extrudeLeanF(sc));
  /* Round-02 P1-1/P1-4: height must READ (sedan ~10px, patrol SUV
     ~13px at gameplay sc) but tall lean is capped at 12.5px so
     bus/truck/van side bands cannot become a second hull. The
     heightM factor does the ordering; bodyH keeps supercar low
     and box bodies tall within the cap. */
  var hScale=Math.pow((m.heightM||1.45)/1.45,0.85);
  var cap=Math.max(5,Math.min(9.5,(m.heightM||1.45)*6.2));
  if(m.auto)cap=Math.min(cap,6);
  return Math.min(cap,m.bodyH*sc*leanF*hScale);
}
function drawCarShadow(px,py,heading,m,L,Wd,leanPx){
  var dir=worldDirToScreenPx(0.78,-0.62,1);
  var dirLen=Math.hypot(dir[0],dir[1])||1;
  /* realism r3 P1-1: elliptical gradient contact shadow only.
     The silhouette sprite's flat rear edge stacked with the
     footprint edge and read as a rectangular slab behind the
     bumper however soft the penumbra; an ellipse has no flat
     edge to stack. Cast offset capped ~2px, darkest under the
     body, alpha to zero before the ellipse rim. */
  var maxOff=Math.min(2,Wd*0.07*m.shadowH*((m.heightM||1.45)/1.45));
  /* [cast fraction, peak alpha, radius scale, lean fraction] */
  var layers=[[1,0.22,1.10,0.15],[0,0.45,0.96,0.42]];
  layers.forEach(function(layer){
    ctx.save();
    ctx.translate(px+dir[0]/dirLen*maxOff*layer[0]+leanPx[0]*layer[3],
                  py+dir[1]/dirLen*maxOff*layer[0]+leanPx[1]*layer[3]);
    ctx.rotate(camPhi-heading);
    ctx.scale(1,(Wd*0.62)/(L*0.56));
    var grad=ctx.createRadialGradient(0,0,0,0,0,L*0.56*layer[2]);
    grad.addColorStop(0,"rgba(3,6,11,"+layer[1]+")");
    grad.addColorStop(0.62,"rgba(3,6,11,"+(layer[1]*0.72).toFixed(3)+")");
    grad.addColorStop(0.86,"rgba(3,6,11,"+(layer[1]*0.28).toFixed(3)+")");
    grad.addColorStop(1,"rgba(3,6,11,0)");
    ctx.fillStyle=grad;
    ctx.beginPath();ctx.arc(0,0,L*0.56*layer[2],0,7);ctx.fill();
    ctx.restore();
  });
  /* darkest at the four tyre contact patches (r2 P1-1):
     concentric soft ellipses, no hard edge, anchored to the
     same carWheelRects/tyreDims as the drawn wheels */
  ctx.save();
  ctx.translate(px+leanPx[0]*0.55,py+leanPx[1]*0.55);
  ctx.rotate(camPhi-heading);
  carWheelRects(m,L,Wd).forEach(function(w){
    [[1.65,0.08],[1.3,0.13],[1.0,0.20]].forEach(function(s){
      ctx.fillStyle="rgba(3,6,11,"+s[1]+")";
      ctx.beginPath();
      ctx.ellipse(w[0],w[1],w[2]*0.62*s[0],Math.max(2.2,w[3]*0.85*s[0]),
        0,0,7);ctx.fill();
    });
  });
  ctx.restore();
}
/* One tyre in car frame: near-black carcass, longitudinal tread
   ribs + transverse grooves, and an alloy rim band on the outer
   edge (the side face of the wheel, seen from above as a sliver
   inside the arch). No pale sidewall ring and no bright outer
   edge: that white outline was what made the old tyres read as
   protruding pills. side = -1/+1 flank, steer = front angle. */
function drawTyre(x,y,w,h,side,steer){
  ctx.save();
  ctx.translate(x+w/2,y+h/2);
  if(steer)ctx.rotate(steer);
  var r=Math.min(h*0.44,w*0.26);
  ctx.fillStyle="#14181f";
  roundRect(-w/2,-h/2,w,h,r);ctx.fill();
  /* tread: two longitudinal ribs + fine transverse grooves */
  ctx.save();roundRect(-w/2,-h/2,w,h,r);ctx.clip();
  ctx.strokeStyle="rgba(0,0,0,.55)";
  ctx.lineWidth=Math.max(0.6,h*0.10);
  ctx.beginPath();
  [-0.22,0.22].forEach(function(f){
    ctx.moveTo(-w/2,h*f);ctx.lineTo(w/2,h*f);});
  ctx.stroke();
  if(w>=7){
    ctx.strokeStyle="rgba(205,220,240,.10)";
    ctx.lineWidth=Math.max(0.6,h*0.07);
    var grooves=Math.max(3,Math.round(w/3.6));
    ctx.beginPath();
    for(var gi=1;gi<grooves;gi++){
      var gx=-w/2+w*gi/grooves;
      ctx.moveTo(gx,-h/2);
      ctx.lineTo(gx+(side<0?1:-1)*h*0.12,0);
      ctx.lineTo(gx,h/2);
    }
    ctx.stroke();
  }
  /* sidewall shoulder shading on the inner half */
  ctx.fillStyle="rgba(255,255,255,.05)";
  ctx.fillRect(-w/2,side<0?0:-h/2,w,h/2);
  ctx.restore();
  /* alloy rim band on the outer edge + spoke ticks + centre cap */
  var rimH=Math.max(1.2,h*0.46),rimW=w*0.62;
  var rimY=side<0?-h/2+0.35:h/2-0.35-rimH;
  /* alloy: mid-grey machined face, not a white pill */
  ctx.fillStyle="#93a5ba";
  roundRect(-rimW/2,rimY,rimW,rimH,rimH*0.42);ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.12)";ctx.lineWidth=0.8;
  roundRect(-w/2+0.7,-h/2+0.7,w-1.4,h-1.4,r);ctx.stroke();
  ctx.fillStyle="rgba(230,238,248,.55)";
  ctx.fillRect(-rimW/2+0.6,side<0?rimY+0.35:rimY+rimH-0.95,
    rimW-1.2,0.6);
  ctx.strokeStyle="rgba(18,24,34,.75)";
  ctx.lineWidth=Math.max(0.7,rimH*0.20);
  ctx.beginPath();
  [-0.30,-0.10,0.10,0.30].forEach(function(f){
    ctx.moveTo(w*f,rimY+0.4);ctx.lineTo(w*f,rimY+rimH-0.4);});
  ctx.stroke();
  ctx.fillStyle="#2a333f";
  ctx.beginPath();
  ctx.arc(0,rimY+rimH/2,Math.max(0.6,rimH*0.20),0,7);ctx.fill();
  ctx.restore();
}
/* Wheel arches over the painted body top (realism round-01):
   a dark cutout hugging the local flank at every axle, cutting
   through livery stripes, with the inset tyre + rim visible
   inside it and only a flush sliver outside the flank. Front
   tyres steer inside the fixed arch. This is the ONLY top tyre
   pass for every model (normal, auto, supercar, satellite):
   one arch + one tyre per corner, never stacked pills. */
function drawWheelArches(model,L,Wd,steerAng){
  var td=tyreDims(model,L,Wd);
  model.axles.forEach(function(a){
    [-1,1].forEach(function(side){
      var ax=L*a[0],flank=flankHalfAt(model,L,Wd,ax);
      var cy=side*(Wd*a[1]+td.out);
      var archY0=side<0?-flank-td.proud*0.55:flank-td.archDepth;
      var archH=td.archDepth+td.proud*0.55;
      ctx.fillStyle="rgba(4,6,9,.95)";
      roundRect(ax-td.archLen/2,archY0,td.archLen,archH,
        Math.min(archH*0.48,td.archLen*0.30));ctx.fill();
      /* arch lip: faint paint edge on the inner boundary */
      ctx.strokeStyle="rgba(235,244,255,.30)";
      ctx.lineWidth=0.8;
      ctx.beginPath();
      var lipY=side<0?archY0+archH-0.5:archY0+0.5;
      ctx.moveTo(ax-td.archLen*0.36,lipY);
      ctx.lineTo(ax+td.archLen*0.36,lipY);ctx.stroke();
      /* tyre inside the arch, clipped so steering corners
         never paint over the flank paint */
      ctx.save();
      ctx.beginPath();
      ctx.rect(ax-td.archLen/2-0.5,
        side<0?-flank-td.proud-1.2:flank-td.archDepth-0.5,
        td.archLen+1,td.archDepth+td.proud+1.7);
      ctx.clip();
      drawTyre(ax-td.len/2,cy-td.thick/2,td.len,td.thick,
        side,a[0]>0?steerAng:0);
      ctx.restore();
    });
  });
  if(model.auto){ /* single front wheel under its mudguard */
    drawTyre(L*0.38-td.frontLen/2,-td.frontThick/2,
      td.frontLen,td.frontThick,1,steerAng);
  }
}
/* Headlight beam strength by darkness (round-02 P1-6): the city is
   dusk-dark even at night=0, so the base beam must read on asphalt;
   dusk/night levels (cfg.night>0 from L11) throw it harder. Pure
   function of night so gates can assert dusk > day. */
function beamAlpha(night,ambient,isPolice){
  /* Darker-world pass: asphalt/buildings dropped a value step
     (WORLD_DARK in satPal + facadeColour), so the beam throws
     harder to stay the brightest thing on the street plane. */
  var base=ambient?0.30:isPolice?0.38:0.44;
  return Math.min(0.66,base*(1+Math.max(0,night||0)*1.9));
}
/* Roof plaque sizing (round-02 P1-2/P1-3): the word runs ALONG the
   roof length like a real roof marking, capped to 86% of the roof
   panel width across and to the roof run along, so no plaque can
   overhang the roof or clip at the body edge (policeSupercar read
   "OLIC"). Supercar roof run is too short for six letters, so its
   plaque extends over the rear deck, still inside the body width.
   Pure dims so gates can assert the caps for every model. */
function roofPlaqueDims(model,L,Wd,cabW,roofL){
  var roofPanelW=cabW*((model.heightM||1.45)>=1.8?0.54:0.64);
  var wid=Math.min(roofPanelW*0.86,Wd*0.44);
  var len=(model.key==="policeSupercar"||model.key==="supercar")?
    L*0.46:Math.min(roofL*0.94,L*0.60);
  return {len:len,wid:wid,roofPanelW:roofPanelW};
}
/* Police lettering fit (flank/hood/roof words): measure the word
   and shrink the font until it fits the box it is painted in, so
   no letter is ever cut by the body edge, the cabin or a stripe
   band. The old flank words were centred OUTSIDE the body edge
   (by0-Wd*0.05) at a fixed size: half the word hung off the car.
   Every police word now goes through here with a box that lies
   inside the body; halo (optional) keeps it readable over
   checker/stripe bands. Returns the font px used. */
function carWord(text,cx,cy,maxW,maxH,fill,halo,flip){
  var fs=Math.max(3.5,maxH);
  ctx.font="900 "+fs+"px system-ui";
  var tw=ctx.measureText(text).width;
  if(tw>maxW&&tw>0)fs*=maxW/tw;
  ctx.save();ctx.translate(cx,cy);
  if(flip)ctx.rotate(Math.PI);
  ctx.font="900 "+fs+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  if(halo){
    ctx.strokeStyle=halo;ctx.lineJoin="round";
    ctx.lineWidth=Math.max(1,fs*0.24);
    ctx.strokeText(text,0,0.5);
  }
  ctx.fillStyle=fill;ctx.fillText(text,0,0.5);
  ctx.restore();
  return fs;
}
/* Blockers-perf: per-frame gradient cache. Car light gradients are
   in car-local coords, so at gameplay zoom the same geometry/alpha
   recurs for every car every frame; creating 5-6 gradients + stops
   per car per frame was pure allocation. Keys quantize geometry to
   1px and alpha to 0.01 (<=1% alpha, sub-pixel geometry). */
var gradCache={},gradCacheCount=0;
function cachedGrad(key,make){
  var hit=gradCache[key];
  if(hit)return hit;
  if(gradCacheCount>384){gradCache={};gradCacheCount=0;}
  var g=make();gradCache[key]=g;gradCacheCount++;return g;
}
function drawCar(x,y,heading,sc,style,isPolice,interceptor,chasing,mode,opts){
 if(opts&&opts.ent&&(isPolice||opts.ambient)){
   var sep=isPolice?policeSeparation(opts.ent)
     :trafficSeparation(opts.ent);
   x+=sep[0];y+=sep[1];
 }
  /* R3 P1: a teleported/spawned unit can carry NaN visHeading until
     the feel spring runs; rotate(NaN) made the pursuer invisible
     (red ring + cone V only). Never render a NaN heading. */
  if(!isFinite(heading))heading=0;
  /* Visual lane offset: each car sits in its own lane (centre offset
     per road class, ROAD_CAR), so opposing cars pass side-by-side.
     Left-hand traffic cities drive on the left. The offset eases
     across a major/minor change instead of snapping at the junction;
     opts.laneOff pins it (menu preview), opts.passShift is the
     same-direction passing shift from policePassShift. */
  var laneSide=(currentTheme&&currentTheme.driveSide==="left")?-1:1;
  var laneOff;
  if(opts&&opts.laneOff!==undefined)laneOff=opts.laneOff;
  else if(opts&&opts.ent){
    var target=laneOffTarget(opts.ent);
    if(opts.ent._laneOff===undefined)opts.ent._laneOff=target;
    else if(mode==="body")
      opts.ent._laneOff+=(target-opts.ent._laneOff)*0.22;
    laneOff=opts.ent._laneOff;
  }else laneOff=ROAD_CAR.major.laneOff;
  laneOff+=(opts&&opts.passShift)||0;
  x+=Math.sin(heading)*laneOff*laneSide;
  y-=Math.cos(heading)*laneOff*laneSide;
  var s=toScreen(x,y),px=s[0],py=s[1];
  var slip=(opts&&opts.slip)||0;
  if(slip){ /* rear swing, capped inside the lane (R6 P1-4: the
     uncapped swing put the body over the kerb/tree line mid-turn) */
    var rr=camPhi-heading;
    var swing=Math.max(-1.1*sc,Math.min(1.1*sc,-slip*4.4*sc));
    px+=-Math.sin(rr)*swing;py+=Math.cos(rr)*swing;
  }
  var model=resolveModel(style,isPolice);
  var ambient=!!(opts&&opts.ambient); /* traffic dressing: no halo/glow identity */
  var isAuto=!!model.auto;
  var isSuper=model.key==="supercar"||model.key==="policeSupercar";
  var L=ROAD_CAR.carLen*sc*model.len,Wd=ROAD_CAR.carWid*sc*model.wid;
  if(mode!=="body"&&sc>0.55&&!(introZoom&&sc<1.6)){ /* R6 perf: no glow gradients in the dive. LIGHT PASS only: under buildings,
     shadow-cut. Skipped at satellite scale (glow blobs, not cars).
     The body pass (after buildings) must never redraw glow over roofs. */
  ctx.save();buildingShadowClip(x,y,44);
  /* wet reflection: faint elongated smear, ONLY on a wet road
     (it used to glow on dry asphalt too: arcade, not realism) */
  var wetF=(typeof RAIN!=="undefined")?RAIN.wet:0;
  if(mode!=="body"&&wetF>0.05){
    ctx.save();ctx.translate(px,py);ctx.rotate(camPhi-heading);
    var refl=cachedGrad("refl|"+Math.round(L)+"|"+Math.round(wetF*20),
      function(){
        var gr=ctx.createRadialGradient(-L*0.18,0,2,-L*0.18,0,19.5*sc*0.95);
        gr.addColorStop(0,"rgba(190,215,250,"+(0.26*wetF).toFixed(3)+")");
        gr.addColorStop(0.55,"rgba(190,215,250,"+(0.12*wetF).toFixed(3)+")");
        gr.addColorStop(1,"rgba(190,215,250,0)");return gr;});
    ctx.fillStyle=refl;ctx.scale(1.5,0.55);
    ctx.beginPath();ctx.arc(0,0,19.5*sc*0.95,0,7);ctx.fill();
    ctx.restore();
  }
  /* headlight pool on the asphalt ahead of the car */
  ctx.save();ctx.translate(px,py);ctx.rotate(camPhi-heading);
  var nightF=(G&&G.cfg&&G.cfg.night)||0;
  /* pool attached to the housings (r2 P1-3): centre just ahead
     of the nose, bright core fading forward, never a detached
     tick floating off the bumper */
  var pool=cachedGrad("pool|"+Math.round(L)+"|"+(isPolice?1:0)+"|"+
    Math.round(nightF*20),function(){
    var gr=ctx.createRadialGradient(L*0.84,0,2,L*0.84,0,L*1.05);
    gr.addColorStop(0,isPolice?"rgba(215,232,255,"+(0.40+nightF*0.32)+")":
      "rgba(255,232,170,"+(0.46+nightF*0.32)+")");
    gr.addColorStop(0.5,isPolice?"rgba(215,232,255,"+(0.20+nightF*0.16)+")":
      "rgba(255,232,170,"+(0.24+nightF*0.16)+")");
    gr.addColorStop(1,"rgba(255,232,170,0)");return gr;});
  ctx.fillStyle=pool;
  ctx.save();ctx.scale(1,0.55);
  ctx.beginPath();ctx.arc(L*0.84,0,L*1.05,0,7);ctx.fill();ctx.restore();
  ctx.restore();
  /* headlight beam: one shadow-cut trapezoid plus a bright core
     from each lamp, so the pair reads at gameplay size. Tall/long
     models throw a longer beam; ambient traffic is dimmer. */
  ctx.save();ctx.translate(px,py);ctx.rotate(camPhi-heading);
  var beamLen=(42+Math.max(0,(model.heightM||1.45)-1.45)*10)*sc*0.74;
  var beamA=beamAlpha(nightF,ambient,isPolice);
  var beam=cachedGrad("beam|"+Math.round(L)+"|"+Math.round(beamLen)+
    "|"+(isPolice?1:0)+"|"+Math.round(beamA*100),function(){
    var gr=ctx.createLinearGradient(L/2,0,L/2+beamLen,0);
    gr.addColorStop(0,isPolice?"rgba(220,235,255,"+beamA+")":
      "rgba(255,238,180,"+beamA+")");
    gr.addColorStop(1,"rgba(255,240,190,0)");return gr;});
  ctx.fillStyle=beam;
  ctx.beginPath();
  ctx.moveTo(L*0.44,-Wd*0.30);ctx.lineTo(L/2+beamLen,-Wd*0.92);
  ctx.lineTo(L/2+beamLen,Wd*0.92);ctx.lineTo(L*0.44,Wd*0.30);
  ctx.closePath();ctx.fill();
  var lampYs=model.head==="single"?[0]:[-Wd*0.30,Wd*0.30];
  lampYs.forEach(function(ly){
    var core=cachedGrad("core|"+Math.round(L)+"|"+Math.round(Wd)+"|"+
      Math.round(beamLen)+"|"+(ly<0?-1:ly>0?1:0)+"|"+
      Math.round(beamA*100),function(){
      var gr=ctx.createLinearGradient(L/2,ly,L/2+beamLen*0.72,ly*1.7);
      gr.addColorStop(0,"rgba(255,246,205,"+(beamA*0.95)+")");
      gr.addColorStop(1,"rgba(255,246,205,0)");return gr;});
    ctx.fillStyle=core;
    ctx.beginPath();
    ctx.moveTo(L/2,ly-Wd*0.07);
    ctx.lineTo(L/2+beamLen*0.72,ly*1.7-Wd*0.20);
    ctx.lineTo(L/2+beamLen*0.72,ly*1.7+Wd*0.20);
    ctx.lineTo(L/2,ly+Wd*0.07);
    ctx.closePath();ctx.fill();
  });
  ctx.restore();
  /* taillight glow */
  ctx.save();ctx.translate(px,py);ctx.rotate(camPhi-heading);
  var tail=cachedGrad("tail|"+Math.round(L)+"|"+Math.round(sc*20),
    function(){
      var gr=ctx.createRadialGradient(-L/2,0,0,-L/2,0,11*sc*0.62);
      gr.addColorStop(0,"rgba(255,64,64,.3)");
      gr.addColorStop(1,"rgba(255,64,64,0)");return gr;});
  ctx.fillStyle=tail;
  ctx.beginPath();ctx.arc(-L/2,0,11*sc*0.62,0,7);ctx.fill();
  ctx.restore();
  if(!ambient&&isPolice){ /* ambient/player: no identity underglow.
     Blockers-perf: the player branch built a fully transparent
     gradient and filled an arc with it every frame; skipping it is
     pixel-identical. */
  ctx.save();ctx.translate(px,py);ctx.rotate(camPhi-heading);
  /* underglow: red/blue wash for police only; player has no gold circle */
  var ugPh=Math.floor(performance.now()/(chasing?130:220))%2===0;
  /* London police is blue only: no red wash (ASSETS sec.12) */
  var blueOnly=style.model==="policeLondonEstate"||
    style.model==="policeParisHatch";
  var redOnly=style.model==="policeTokyoSedan";
  var ugCol=blueOnly?
    (ugPh?"rgba(59,130,246,.3)":"rgba(37,99,235,.18)"):
    redOnly?(ugPh?"rgba(239,68,68,.3)":"rgba(185,28,28,.18)"):
    (ugPh?"rgba(239,68,68,.19)":"rgba(59,130,246,.19)");
  var ug=cachedGrad("ug|"+Math.round(L)+"|"+ugCol,function(){
    var gr=ctx.createRadialGradient(0,0,2,0,0,L*0.78);
    gr.addColorStop(0,ugCol);gr.addColorStop(1,"rgba(0,0,0,0)");
    return gr;});
  ctx.fillStyle=ug;
  ctx.save();ctx.scale(1,0.62);
  ctx.beginPath();ctx.arc(0,0,L*0.78,0,7);ctx.fill();ctx.restore();
  ctx.restore();
  }
  ctx.restore(); /* shadow clip */
  }
  if(mode==="lights")return;
  /* Silhouette shadow (see carShadowSprite): contact AO under
     the footprint/wheels + world-SE cast, same rule every car. */
  drawCarShadow(px,py,heading,model,L,Wd,
    worldDirToScreenPx(EXTRUDE.leanXR,1,carBodyHeightPx(model,sc)));
  /* No player ring (Ganesh steer): outline + shadow only. */
  ctx.save();ctx.translate(px,py);ctx.rotate(camPhi-heading);
  /* body roll + pitch squash (feel only) */
  var squashX=1+((opts&&opts.pitch)||0),
      squashY=1-Math.min(0.09,Math.abs(slip)*0.14);
  ctx.scale(squashX,squashY);
  var body=(interceptor&&style.interceptor&&style.interceptor.body)||style.body;
  var stripe=(interceptor&&style.interceptor&&style.interceptor.stripe)||style.stripe;
  var accent=(interceptor&&style.interceptor&&style.interceptor.accentStripe)||
    style.accentStripe||stripe;
  /* body: tapered nose so direction reads instantly, glossy top light */
  function bodyPath(){carBodyPath(ctx,model,L,Wd);}
  /* 2.5D car (Ganesh steer): body + cabin extruded along the SAME
     world-locked lean as buildings, so car and city rotate rigidly
     together through turns (no swimming). Ground wheels + dark
     side-panel sweep stay at the footprint; the painted top
     (body, livery, cabin, roof sign) rides at the lean offset,
     cabin one step higher again. Heights by silhouette: auto
     tall cabin, supercar low, SUV/black cab upright. */
  var leanF2=Math.max(0.35,extrudeLeanF(sc));
  /* Round-02: body ~10px + cabin ~8px at gameplay sc 2.81 (was
     4.5+3.7px: flat sticker). Same world lean as buildings. */
  /* Lean magnitude is capped in screen px (round-02 P0): at the
     menu-preview scale (sc 6.2) the uncapped offset doubled and
     tore the cabin/body off the wheels. Gameplay (sc 2.81) is
     unchanged for the body, cabin slightly tighter/centred. */
  /* Round-03 P0: narrow bodies (auto/supercar) get a thinner
     side band: at the sedan cap the band was nearly as wide as
     the body and read as a second hull (Chennai/Dubai). */
  var bodyH=carBodyHeightPx(model,sc);
  /* Cabin lean cap scales with heightM (round-02 P1-1): sedan
     ~7px, patrol SUV ~8.2px, so the taller glasshouse extrudes
     visibly higher instead of every cabin capping at 6.5px. */
  var cabH=Math.min(isAuto?4.5:Math.min(8.6,3.2+(model.heightM||1.45)*2.6),
    model.cabH*sc*leanF2);
  function leanLocal(h){
    var sh=worldDirToScreenPx(EXTRUDE.leanXR,1,h);
    var a=heading-camPhi,ca=Math.cos(a),sa=Math.sin(a);
    /* undo the feel squash: lean is a world vector, slip/pitch
       must not shrink it along car axes mid-turn (swim) */
    return [(sh[0]*ca-sh[1]*sa)/squashX,
            (sh[0]*sa+sh[1]*ca)/squashY];
  }
  var carLean=leanLocal(bodyH),cabLean=leanLocal(cabH);
  if(bodyH>0.4){
    /* ONE coherent side face (round-02 P0): the ground footprint
       filled once in shaded body colour; the body top drawn over
       it at the lean offset leaves exactly one side band between
       them. The old 8-step alpha sweep read as stacked layers. */
    /* r3 P1-1: footprint inset inside the top silhouette so the
       exposed rear/flank band tapers with the body and its
       corners sit inside the bumper line, never a full-width
       rectangle past the rear bumper. */
    var footL=L*0.965,footW=Wd*0.93;
    function footPath(){carBodyPath(ctx,model,footL,footW);}
    ctx.fillStyle=body;footPath();ctx.fill();
    /* Shadowed side, graded toward the ground edge (round-02
       P0-2): the flat .58 shade left a uniform tan/grey slab
       east of the taxi/police that read as a pallet, not a
       side face. Darkening along -lean (toward the footprint
       edge, where contact AO pools) merges the band into the
       shadow. Narrow bodies stay lighter so the band reads as
       the body's side, not a dark-olive hull beside it. */
    var sideShade=ctx.createLinearGradient(0,0,
      -carLean[0]*1.6,-carLean[1]*1.6);
    /* Round-02 P1-4: side face stays a shaded body colour (mid
       value), clearly lighter than the soft cast shadow beyond
       it; the footprint edge stroke separates the two so the
       band reads as the car's side, never a trailer/slab. */
    if(isAuto||isSuper){
      sideShade.addColorStop(0,"rgba(4,8,15,.42)");
      sideShade.addColorStop(1,"rgba(4,8,15,.70)");
    }else{
      /* r3 P1-1: graded to near contact-shadow value at the
         ground edge (white body rear band ~.86 shade merges
         with the elliptical shadow); no footprint edge stroke,
         that hard outline was the rectangle's border. */
      sideShade.addColorStop(0,"rgba(4,8,15,.58)");
      sideShade.addColorStop(1,"rgba(4,8,15,.86)");
    }
    ctx.fillStyle=sideShade;footPath();ctx.fill();
    if(!isAuto&&!isSuper){
      /* Side-face detail (round-02 P1-4): window band + pillars +
         sill on both footprint flanks; the body top covers the
         inner part, leaving the exposed flank reading as the
         car's side (glass over paint), not a flat slab/trailer. */
      ctx.save();footPath();ctx.clip();
      [-1,1].forEach(function(sd){
        var bandH=footW*0.17;
        var bandY=sd<0?-footW/2+1.2:footW/2-1.2-bandH;
        ctx.fillStyle="rgba(12,20,32,.88)";
        ctx.fillRect(-L*0.36,bandY,L*0.68,bandH);
        ctx.fillStyle=body;
        [-0.14,0.06,0.24].forEach(function(f){
          ctx.fillRect(L*f,bandY,Math.max(1.4,L*0.022),bandH);});
        /* r3 P1-3: no white strip on the side glass band */
        ctx.fillStyle="rgba(6,10,16,.42)";
        ctx.fillRect(-L*0.44,sd<0?-footW/2+0.6:footW/2-2.0,L*0.88,1.4);
      });
      ctx.restore();
    }
    /* Wheels overlap the body-top edge with no gap: centred on
       the top edge (carLean frame), half tucked under the body
       top drawn next, half protruding. Ground-frame wheels were
       detached pills once the body leaned away from them. */
    /* Ground contact pass (realism round-01): inset tyres at
       the footprint, mostly covered by the body top drawn next;
       only the flush outer sliver + contact shadow show here.
       The arch pass on the body top carries the wheel read. */
    var td=tyreDims(model,L,Wd);
    var steerAng=Math.max(-0.34,Math.min(0.34,
      (opts&&typeof opts.steer==="number")?opts.steer:slip*0.55));
    model.axles.forEach(function(a){
      [-1,1].forEach(function(side){
        drawTyre(carLean[0]+L*a[0]-td.len/2,
          carLean[1]+side*(Wd*a[1]+td.out)-td.thick/2,td.len,td.thick,
          side,a[0]>0?steerAng:0);
      });
    });
    ctx.translate(carLean[0],carLean[1]);
  }
  /* centre highlight down hood/roof line, lit edge, shaded flank */
  var bodyGrad=ctx.createLinearGradient(0,-Wd/2,0,Wd/2);
  /* photographic paint: cylindrical flank falloff, lit crown,
     shaded lower flank (blockers2 materials) */
  bodyGrad.addColorStop(0,"rgba(255,255,255,.17)");
  bodyGrad.addColorStop(0.30,"rgba(255,255,255,.02)");
  bodyGrad.addColorStop(0.5,"rgba(255,255,255,.10)");
  bodyGrad.addColorStop(0.72,"rgba(0,0,0,.08)");
  bodyGrad.addColorStop(1,"rgba(0,0,0,.38)");
  ctx.fillStyle=body;bodyPath();ctx.fill();
  ctx.fillStyle=bodyGrad;bodyPath();ctx.fill();
  /* Player outline is the strongest on the street: with the player
     drawn last, the body stays identifiable even in contact. */
  if(!isPolice&&!ambient){ /* neutral halo: player contact ID only */
    ctx.strokeStyle="rgba(255,255,255,.9)";ctx.lineWidth=3.4;
    bodyPath();ctx.stroke();
  }
  ctx.strokeStyle=isPolice||ambient?"rgba(8,13,22,.9)":"rgba(46,28,0,.92)";
  ctx.lineWidth=ambient?1.6:isPolice?2:2.4;bodyPath();ctx.stroke();
  if(!isPolice&&["blackCab","parisTaxi","tokyoTaxi"].indexOf(style.model)>=0){
    ctx.strokeStyle="rgba(220,232,248,.75)";ctx.lineWidth=1.6;
    bodyPath();ctx.stroke();
  }
  /* clear coat: diagonal specular band clipped to the body */
  ctx.save();bodyPath();ctx.clip();
  var coat=ctx.createLinearGradient(-L/2,-Wd/2,L/2,Wd/2);
  coat.addColorStop(0,"rgba(255,255,255,0)");
  coat.addColorStop(0.42,"rgba(255,255,255,.15)");
  coat.addColorStop(0.58,"rgba(255,255,255,.03)");
  coat.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle=coat;ctx.fillRect(-L/2,-Wd/2,L,Wd);
  ctx.restore();
  /* bright rim on the lit side */
  ctx.strokeStyle="rgba(230,240,252,.07)";ctx.lineWidth=1;
  ctx.beginPath();
  ctx.moveTo(-L*0.30,-Wd/2+0.8);ctx.lineTo(L*0.10,-Wd/2+0.8);
  ctx.quadraticCurveTo(L/2-1,-Wd*0.44,L/2-0.8,-Wd*0.16);
  ctx.stroke();
  /* side stripes (livery), clipped to the tapered body */
  ctx.save();bodyPath();ctx.clip();
  /* Round-03 P0: no full-length side stripes on the auto or the
     player supercar: at narrow-body width they read as detached
     black bars down the flank (Dubai left-rear bar). */
  if(stripe&&!style.pattern&&!isAuto&&!(isSuper&&!isPolice)){
    ctx.fillStyle=stripe;
    ctx.fillRect(-L*0.46,-Wd/2+1.2,L*0.92,Math.max(2,Wd*(isPolice?0.17:0.08)));
    ctx.fillRect(-L*0.46,Wd/2-1.2-Math.max(2,Wd*(isPolice?0.17:0.08)),L*0.92,Math.max(2,Wd*(isPolice?0.17:0.08)));
    if(accent&&accent!==stripe){
      ctx.fillStyle=accent;
      ctx.fillRect(-L*0.46,-Wd/2+1.2+Math.max(2,Wd*0.17),L*0.92,1.6);
      ctx.fillRect(-L*0.46,Wd/2-2.8-Math.max(2,Wd*0.17),L*0.92,1.6);
    }
  }
  if(style.pattern){ /* check livery on white (R2 P0: white
       body stays visible, checker squares big enough to count
       at 390px, thin accent rule inside the band) */
    var sq=Wd*0.21,sqL=L*0.92/9;
    for(var ci2=0;ci2<9;ci2++)for(var cj=0;cj<2;cj++){
      ctx.fillStyle=(ci2+cj)%2?stripe:(style.check||accent);
      ctx.fillRect(-L*0.46+ci2*sqL,
        cj?Wd/2-Wd*0.06-sq:-Wd/2+Wd*0.06,sqL,sq);
    }
    ctx.fillStyle=accent;
    ctx.fillRect(-L*0.46,-Wd/2+Wd*0.06+sq,L*0.92,1.8);
    ctx.fillRect(-L*0.46,Wd/2-Wd*0.06-sq-1.8,L*0.92,1.8);
  }
  ctx.restore();
  /* door/hood/trunk shutlines + handles (registry shut flag):
     panel gaps read as a real car, not a painted slab. Clipped to
     the body, under the glasshouse. */
  if(model.shut&&L>26){
    ctx.save();bodyPath();ctx.clip();
    ctx.strokeStyle="rgba(8,12,20,.34)";
    ctx.lineWidth=Math.max(0.8,Wd*0.022);
    var shutXs=[L*0.30,L*0.02,-L*0.26];
    ctx.beginPath();
    shutXs.forEach(function(sx){
      ctx.moveTo(sx,-Wd/2+1.5);ctx.lineTo(sx,Wd/2-1.5);});
    ctx.stroke();
    ctx.fillStyle="rgba(8,12,20,.45)";
    [L*0.06,-L*0.22].forEach(function(hx){
      ctx.fillRect(hx,-Wd/2+Wd*0.10,L*0.055,Math.max(1.2,Wd*0.035));
      ctx.fillRect(hx,Wd/2-Wd*0.10-Math.max(1.2,Wd*0.035),
        L*0.055,Math.max(1.2,Wd*0.035));
    });
    ctx.restore();
  }
  /* Glasshouse from the registry: cab = [rearX,length,widthFrac],
     windshield run ws at the front, rear glass rg at the back, roof
     panel between them. Box bodies (van/bus/truck/ambulance/fire)
     keep glass only at the cab front; their detail painter roofs
     the box. Convertible is open: cockpit, no roof panel. */
  var cab=model.cab;
  var cabX=L*cab[0],cabL=L*cab[1],cabW=Wd*cab[2];
  var roofX=cabX+L*model.rg,roofL=Math.max(L*0.10,cabL-L*(model.ws+model.rg));
  var detail=model.detail||"";
  var boxBody=["van","bus","truck","ambulance","fire"].indexOf(detail)>=0;
  var openTop=detail==="convertible";
  if(cabH>0.4){
    /* Cabin wall: one shaded base silhouette, roof over it at the
       capped lean offset (same one-face rule as the body). The
       base stays centred on the body shell. */
    ctx.fillStyle=style.cabin;
    roundRect(cabX,-cabW/2,cabL,cabW,Wd*0.2);ctx.fill();
    ctx.fillStyle="rgba(4,8,15,.5)";
    roundRect(cabX,-cabW/2,cabL,cabW,Wd*0.2);ctx.fill();
    ctx.translate(cabLean[0],cabLean[1]);
  }
  /* glass: sky-reflecting gradient + diagonal reflection band +
     chrome window frame (blockers2 materials) */
  var glass=ctx.createLinearGradient(cabX,-cabW/2,cabX+cabL,cabW/2);
  glass.addColorStop(0,"#42607f");glass.addColorStop(0.38,style.cabin);
  glass.addColorStop(0.72,"#101c2c");glass.addColorStop(1,"#070d16");
  ctx.fillStyle=glass;
  roundRect(cabX,-cabW/2,cabL,cabW,Wd*0.2);ctx.fill();
  ctx.save();roundRect(cabX,-cabW/2,cabL,cabW,Wd*0.2);ctx.clip();
  ctx.fillStyle="rgba(195,225,255,.20)";
  ctx.beginPath();
  ctx.moveTo(cabX+cabL*0.18,-cabW/2);ctx.lineTo(cabX+cabL*0.52,-cabW/2);
  ctx.lineTo(cabX+cabL*0.30,cabW/2);ctx.lineTo(cabX+cabL*0.02,cabW/2);
  ctx.closePath();ctx.fill();
  ctx.fillStyle="rgba(230,244,255,.30)";
  ctx.beginPath();
  ctx.moveTo(cabX+cabL*0.58,-cabW/2);ctx.lineTo(cabX+cabL*0.66,-cabW/2);
  ctx.lineTo(cabX+cabL*0.44,cabW/2);ctx.lineTo(cabX+cabL*0.38,cabW/2);
  ctx.closePath();ctx.fill();
  ctx.restore();
  ctx.strokeStyle="rgba(205,222,242,.42)";ctx.lineWidth=1.2;
  roundRect(cabX,-cabW/2,cabL,cabW,Wd*0.2);ctx.stroke();
  if(openTop){
    /* open cockpit: dark tub, two seats with headrests, folded
       boot behind, windshield frame at the front edge only */
    ctx.fillStyle="#20242c";
    roundRect(cabX,-cabW/2,cabL,cabW,Wd*0.2);ctx.fill();
    ctx.fillStyle=body;
    roundRect(cabX,-cabW*0.46,cabL*0.20,cabW*0.92,Wd*0.12);ctx.fill();
    [-1,1].forEach(function(sd){
      ctx.fillStyle="#3a3f4a";
      roundRect(cabX+cabL*0.30,sd*cabW*0.24-cabW*0.17,
        cabL*0.34,cabW*0.34,Wd*0.10);ctx.fill();
      ctx.fillStyle="#565d6b";
      roundRect(cabX+cabL*0.30,sd*cabW*0.24-cabW*0.11,
        cabL*0.13,cabW*0.22,Wd*0.07);ctx.fill();
    });
    ctx.fillStyle="rgba(200,232,255,.55)";
    ctx.fillRect(cabX+cabL-L*model.ws,-cabW*0.42,L*model.ws*0.55,cabW*0.84);
  }else{
    /* Roof panel between rear glass and windshield. Tall models
       (SUV/van height) get a narrower panel so the side glass
       bands widen: the glasshouse, not the roof slab, is what
       reads as height at 390px (round-02 P1-1). */
    var roofHalfF=(isPolice&&style.pattern)?0.36:
      (model.heightM||1.45)>=1.8?0.27:0.32;
    ctx.fillStyle=style.roof||style.body;
    roundRect(roofX,-cabW*roofHalfF,roofL,cabW*roofHalfF*2,Wd*0.14);ctx.fill();
    ctx.fillStyle="rgba(235,242,252,.05)";
    roundRect(roofX,-cabW*roofHalfF,roofL,cabW*roofHalfF*0.8,Wd*0.12);ctx.fill();
    ctx.strokeStyle="rgba(8,13,22,.45)";ctx.lineWidth=0.9;
    roundRect(roofX,-cabW*roofHalfF,roofL,cabW*roofHalfF*2,Wd*0.14);ctx.stroke();
    if((model.heightM||0)>=1.8&&!boxBody){
      /* roof rails + crossbars: upright SUV/van cue that survives
         gameplay scale, drawn inside the roof panel edges */
      ctx.strokeStyle="rgba(10,16,26,.72)";
      ctx.lineWidth=Math.max(1.3,Wd*0.045);ctx.lineCap="round";
      [-1,1].forEach(function(sd){
        ctx.beginPath();
        ctx.moveTo(roofX+roofL*0.06,sd*cabW*(roofHalfF-0.045));
        ctx.lineTo(roofX+roofL*0.94,sd*cabW*(roofHalfF-0.045));
        ctx.stroke();});
      ctx.lineWidth=Math.max(1,Wd*0.032);
      [0.30,0.70].forEach(function(f){
        ctx.beginPath();
        ctx.moveTo(roofX+roofL*f,-cabW*(roofHalfF-0.045));
        ctx.lineTo(roofX+roofL*f,cabW*(roofHalfF-0.045));
        ctx.stroke();});
    }
    if(boxBody){
      /* box roof covers the glasshouse behind the cab front */
      ctx.fillStyle=style.roof||style.body;
      roundRect(cabX,-cabW/2,cabL-L*model.ws-L*0.04,cabW,Wd*0.10);ctx.fill();
      ctx.fillStyle="rgba(235,242,252,.06)";
      roundRect(cabX,-cabW/2,cabL-L*model.ws-L*0.04,cabW*0.36,Wd*0.10);ctx.fill();
    }
    /* windshield trapezoid: wider at its base than at the roof */
    ctx.fillStyle="rgba(92,132,178,.15)"; /* r3 P1-3: dark glass, no white band */
    ctx.beginPath();
    ctx.moveTo(roofX+roofL,-cabW*roofHalfF);
    ctx.lineTo(cabX+cabL,-cabW*0.47);
    ctx.lineTo(cabX+cabL,cabW*0.47);
    ctx.lineTo(roofX+roofL,cabW*roofHalfF);
    ctx.closePath();ctx.fill();
    /* r3 P1-3: broken header reflection, not a full-width
       white strip across the windscreen */
    ctx.fillStyle="rgba(205,228,250,.07)";
    ctx.fillRect(cabX+cabL-Math.max(1,L*0.012),-cabW*0.40,
      Math.max(1,L*0.012),cabW*0.34);
    ctx.fillRect(cabX+cabL-Math.max(1,L*0.012),cabW*0.10,
      Math.max(1,L*0.012),cabW*0.28);
    /* sky reflection streak across the windshield glass */
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(roofX+roofL,-cabW*roofHalfF);
    ctx.lineTo(cabX+cabL,-cabW*0.47);
    ctx.lineTo(cabX+cabL,cabW*0.47);
    ctx.lineTo(roofX+roofL,cabW*roofHalfF);
    ctx.closePath();ctx.clip();
    /* r2 P1-4: broken, low-alpha sky reflection, not a hard
       full-width white slash across the glass */
    ctx.strokeStyle="rgba(205,228,250,.05)";
    ctx.lineWidth=Math.max(1.2,L*0.022);ctx.lineCap="round";
    ctx.beginPath();
    ctx.moveTo(roofX+roofL+L*0.015,cabW*0.30);
    ctx.lineTo(roofX+roofL+L*0.055,cabW*0.02);
    ctx.moveTo(cabX+cabL-L*0.045,-cabW*0.10);
    ctx.lineTo(cabX+cabL-L*0.015,-cabW*0.30);ctx.stroke();
    ctx.restore();
    if(!boxBody){
      /* rear glass trapezoid + side glass pillars */
      ctx.fillStyle="rgba(100,145,195,.11)";
      ctx.beginPath();
      ctx.moveTo(cabX,-cabW*0.46);ctx.lineTo(roofX,-cabW*roofHalfF);
      ctx.lineTo(roofX,cabW*roofHalfF);ctx.lineTo(cabX,cabW*0.46);
      ctx.closePath();ctx.fill();
      if((model.heightM||0)>=1.8){
        /* stepped rear glass: dark vertical tailgate glass band
           at the cabin rear, the SUV silhouette cue from above */
        ctx.fillStyle="rgba(10,18,30,.78)";
        ctx.fillRect(cabX,-cabW*0.46,Math.max(1.6,L*0.028),cabW*0.92);
        ctx.fillStyle="rgba(170,210,245,.16)";
        ctx.fillRect(cabX+Math.max(1.6,L*0.028),-cabW*0.44,
          Math.max(1,L*0.014),cabW*0.88);
      }
      ctx.fillStyle=body;
      [0.34,0.62].forEach(function(f){
        var px2=roofX+roofL*f;
        ctx.fillRect(px2,-cabW/2,Math.max(1.2,L*0.02),cabW*0.10);
        ctx.fillRect(px2,cabW/2-cabW*0.10,Math.max(1.2,L*0.02),cabW*0.10);
      });
    }
  }
  /* mirrors scaled to body width (was fixed px): stalk + housing
     in body colour with a pale glass face. Not on the auto. */
  if(!isAuto){
    var mirW=Math.max(2.4,L*0.05),mirH=Math.max(1.6,Wd*0.068);
    var mirX=cabX+cabL-L*model.ws-mirW*0.4;
    [-1,1].forEach(function(sd){
      var my=sd<0?-cabW/2-mirH*0.82:cabW/2-mirH*0.18;
      ctx.fillStyle="rgba(8,12,20,.75)";
      ctx.fillRect(mirX+mirW*0.3,sd<0?-cabW/2-mirH*0.3:cabW/2-mirH*0.7,
        mirW*0.34,mirH*0.7);
      ctx.fillStyle="#141a22"; /* black plastic housing */
      roundRect(mirX,my,mirW,mirH,mirH*0.38);ctx.fill();
      ctx.fillStyle=body; /* painted cap on the outer face */
      ctx.fillRect(mirX+mirW*0.62,my+mirH*0.14,mirW*0.30,mirH*0.72);
      ctx.strokeStyle="rgba(8,13,22,.7)";ctx.lineWidth=0.8;
      roundRect(mirX,my,mirW,mirH,mirH*0.38);ctx.stroke();
      ctx.fillStyle="rgba(180,212,242,.38)"; /* r3: mirror glass, not white tick */
      ctx.fillRect(mirX+mirW*0.14,my+mirH*0.20,mirW*0.42,mirH*0.60);
    });
  }
  /* roof label, readable at phone size */
  var label=isPolice?style.roofLabel:style.label;
  if(label==="TAXI"){
    /* Upright stacked letters: readable with the car facing forward,
       never sideways. Each glyph counter-rotates to screen-up. */
    ctx.fillStyle="#f7c948";
    ctx.font="900 "+Math.max(7,Wd*0.36)+"px system-ui";
    ctx.textAlign="center";ctx.textBaseline="middle";
    for(var li=0;li<4;li++){
      ctx.save();
      ctx.translate(cabX+cabL*(0.2+li*0.2),0);
      ctx.rotate(-(camPhi-heading));
      ctx.fillText(label[li],0,0.5);
      ctx.restore();
    }
  }else if(label){
    /* Word along the roof length, plaque capped by roofPlaqueDims
       (round-02 P1-2/P1-3). Condensed horizontally so the whole
       word fits the plaque at gameplay size; contrast, not
       overhang, carries legibility. Plaque sits behind the light
       bar (bar at the windshield header) so neither clips the
       other; supercar plaque rides the rear deck. */
    var pd=roofPlaqueDims(model,L,Wd,cabW,roofL);
    var barFrontX=cabX+cabL-L*model.ws-3.1;
    var plaqueCx=isSuper?-L*0.17:
      Math.min(roofX+roofL/2,barFrontX-pd.len/2-2);
    plaqueCx=Math.max(cabX+pd.len/2-L*0.06,plaqueCx);
    /* never past either bumper: plaque stays inside the body */
    plaqueCx=Math.max(-L/2+pd.len/2+1,
      Math.min(L/2-pd.len/2-1,plaqueCx));
    ctx.save();ctx.translate(plaqueCx,0);
    ctx.fillStyle=isPolice?"rgba(248,250,252,.94)":"rgba(17,24,39,.88)";
    roundRect(-pd.len/2,-pd.wid/2,pd.len,pd.wid,2.5);ctx.fill();
    ctx.strokeStyle="rgba(8,13,22,.55)";ctx.lineWidth=0.8;
    roundRect(-pd.len/2,-pd.wid/2,pd.len,pd.wid,2.5);ctx.stroke();
    ctx.scale(0.82,1); /* condensed roof lettering */
    ctx.fillStyle=isPolice?"#16202f":"#f7c948";
    var lfs=Math.max(4.5,pd.wid*0.62);
    ctx.font="900 "+lfs+"px system-ui";
    var ltw=ctx.measureText(label).width*0.82;
    var lMax=pd.len-3;
    if(ltw>lMax){lfs*=lMax/ltw;ctx.font="900 "+lfs+"px system-ui";}
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(label,0,0.5);
    ctx.restore();
  }
  /* light bar */
  if(isPolice&&style.lightBar){
    var ph=Math.floor(performance.now()/
      (chasing==="chase"||chasing===true?95:chasing==="follow"?130:170))%2===0;
    var barX=cabX+cabL-L*model.ws-3.1; /* windshield header, clear of plaque */
    [[style.lightBar[0],-1,ph],[style.lightBar[1],1,!ph]].forEach(function(seg){
      ctx.globalAlpha=seg[2]?1:0.35;
      ctx.fillStyle=seg[0];
      roundRect(barX,seg[1]<0?-cabW*0.46:1.5,6.2,cabW*0.46-1.5,2.4);ctx.fill();
      ctx.strokeStyle="rgba(8,13,22,.85)";ctx.lineWidth=1.2;
      roundRect(barX,seg[1]<0?-cabW*0.46:1.5,6.2,cabW*0.46-1.5,2.4);ctx.stroke();
      if(seg[2]){
        /* tight glow: the old Wd*1.15 wash painted the whole
           roof pink/blue and swallowed the glasshouse (P1-1) */
        var glow=ctx.createRadialGradient(barX+2,seg[1]*cabW*0.2,0,
          barX+2,seg[1]*cabW*0.2,Wd*0.72);
        glow.addColorStop(0,seg[0]+"38");glow.addColorStop(1,seg[0]+"00");
        ctx.fillStyle=glow;
        ctx.beginPath();ctx.arc(barX+2,seg[1]*cabW*0.2,Wd*0.72,0,7);ctx.fill();
      }
      ctx.globalAlpha=1;
    });
    if(interceptor){ /* second bar: interceptor reads instantly */
      ctx.fillStyle=accent;
      roundRect(cabX+2,-cabW*0.42,3.6,cabW*0.84,1.8);ctx.fill();
    }
  }

  if(isPolice&&(model.key==="policeSuv"||model.key==="policeVan")){
    /* push bumper + skid plate: patrol SUV/van read at the nose.
       Body-top frame (undo cabin lean) or it floats as the
       black tick ahead of police noses (r2 P1-3). */
    ctx.save();ctx.translate(-cabLean[0],-cabLean[1]);
    ctx.fillStyle="rgba(10,14,22,.92)";
    roundRect(L/2-Math.max(2.4,L*0.035),-Wd*0.34,
      Math.max(2.4,L*0.035),Wd*0.68,1.6);ctx.fill();
    ctx.fillStyle="rgba(200,214,232,.55)";
    ctx.fillRect(L/2-Math.max(2.4,L*0.035),-Wd*0.10,
      Math.max(1.2,L*0.016),Wd*0.20);
    ctx.restore();
  }
  if(isPolice&&isSuper){
    ctx.fillStyle="#047857";
    ctx.beginPath();ctx.moveTo(-L/2,-Wd*0.3);ctx.quadraticCurveTo(0,-Wd*0.52,L*0.34,-Wd*0.2);
    ctx.lineTo(L*0.34,-Wd*0.02);ctx.quadraticCurveTo(0,-Wd*0.3,-L/2,-Wd*0.05);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(-L/2,Wd*0.3);ctx.quadraticCurveTo(0,Wd*0.52,L*0.34,Wd*0.2);
    ctx.lineTo(L*0.34,Wd*0.02);ctx.quadraticCurveTo(0,Wd*0.3,-L/2,Wd*0.05);ctx.closePath();ctx.fill();
    ctx.fillStyle="#111827";
    for(var v2=0;v2<3;v2++)ctx.fillRect(-L*0.44+v2*L*0.07,-Wd*0.26,2.4,Wd*0.52);
  }
  /* ---- unique player model details, readable at gameplay size ---- */
  if(!isPolice&&style.model){
    var signCol=style.sign||"#f7c948";
    function roofSign(x,w,h,col,txt){
      /* Round-02 P1-2: plaque along the roof length, capped to
         the roof panel (roofPlaqueDims); the old sign spanned
         past the body sides. Caller x/w only centres it. */
      var pd2=roofPlaqueDims(model,L,Wd,cabW,roofL);
      var pw=txt?pd2.len:Math.min(w,roofL*0.8);
      var ph=Math.min(h,pd2.wid);
      var cx=Math.max(roofX+pw/2,Math.min(roofX+roofL-pw/2,x+w/2));
      if(pw>=roofL*0.9)cx=roofX+roofL/2;
      ctx.fillStyle="rgba(0,0,0,.35)";
      roundRect(cx-pw/2+1,-ph/2+1,pw,ph,2);ctx.fill();
      ctx.fillStyle=col;roundRect(cx-pw/2,-ph/2,pw,ph,2);ctx.fill();
      ctx.strokeStyle="rgba(8,13,22,.5)";ctx.lineWidth=0.8;
      roundRect(cx-pw/2,-ph/2,pw,ph,2);ctx.stroke();
      if(txt){ctx.save();ctx.translate(cx,0);ctx.scale(0.86,1);
        ctx.fillStyle="#111827";
        var fs=Math.max(4.5,ph*0.66);ctx.font="900 "+fs+"px system-ui";
        var tw=ctx.measureText(txt).width*0.86;
        if(tw>pw-3){fs*=(pw-3)/tw;ctx.font="900 "+fs+"px system-ui";}
        ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(txt,0,0.5);ctx.restore();}
    }
    function checker(x0,x1,y,h){
      var n=8,cw=(x1-x0)/n;
      for(var i=0;i<n;i++){ctx.fillStyle=i%2?"#111827":"#f8fafc";
        ctx.fillRect(x0+i*cw,y,cw,h);}
    }
    function plate(col){
      /* r2 P1-3 root cause: detail painters run in the cabin-
         lean frame, so a plate at L/2 floated ahead of the
         body-top nose as a detached tick. Plates belong to
         the body top: undo the cabin lean. */
      ctx.save();ctx.translate(-cabLean[0],-cabLean[1]);
      ctx.fillStyle=col||"#f8fafc";
      ctx.fillRect(L/2-3,-Wd*0.2,3,Wd*0.4);
      ctx.fillRect(-L/2,-Wd*0.2,3,Wd*0.4);
      ctx.restore();}
    if(detail==="pickup"){
      /* open bed behind the cab: dark floor, ribs, arch humps */
      var bedX0=-L*0.485,bedX1=cabX-L*0.015;
      ctx.fillStyle="rgba(10,13,19,.88)";
      roundRect(bedX0,-Wd*0.40,bedX1-bedX0,Wd*0.80,Wd*0.06);ctx.fill();
      ctx.strokeStyle="rgba(190,205,225,.28)";ctx.lineWidth=1;
      ctx.beginPath();
      for(var rib=1;rib<6;rib++){
        var rx2=bedX0+(bedX1-bedX0)*rib/6;
        ctx.moveTo(rx2,-Wd*0.38);ctx.lineTo(rx2,Wd*0.38);}
      ctx.stroke();
      ctx.fillStyle=body;
      [-1,1].forEach(function(sd){
        ctx.beginPath();
        ctx.ellipse(L*model.axles[0][0],sd*Wd*0.36,L*0.075,Wd*0.085,0,0,7);
        ctx.fill();});
      ctx.fillStyle="rgba(8,12,20,.5)";
      ctx.fillRect(bedX0,-Wd*0.40,Math.max(1.6,L*0.02),Wd*0.80);
      plate(style.plate);
    }else if(detail==="van"||detail==="truck"||detail==="ambulance"||
             detail==="fire"||detail==="bus"){
      var boxX0=-L*0.485;
      var boxX1=detail==="truck"?L*0.10:
        detail==="bus"?cabX+cabL-L*model.ws-L*0.04:cabX+cabL*0.72;
      /* roof ribs / panel seams on the box */
      /* r2 P1-5: roof panel seams + longitudinal seams + vents
         at readable contrast; blank white slab roofs are gone */
      ctx.strokeStyle="rgba(8,12,20,.44)";ctx.lineWidth=1.2;
      ctx.beginPath();
      var ribs=detail==="bus"?9:6;
      for(var rb=1;rb<ribs;rb++){
        var bx2=boxX0+(boxX1-boxX0)*rb/ribs;
        ctx.moveTo(bx2,-cabW*0.46);ctx.lineTo(bx2,cabW*0.46);}
      [-0.24,0.24].forEach(function(f){
        ctx.moveTo(boxX0+L*0.02,cabW*f);
        ctx.lineTo(boxX1-L*0.02,cabW*f);});
      ctx.stroke();
      if(detail!=="bus"){
        ctx.fillStyle="rgba(30,40,54,.55)";
        [0.28,0.58].forEach(function(f){
          roundRect(boxX0+(boxX1-boxX0)*f,-cabW*0.13,
            (boxX1-boxX0)*0.13,cabW*0.26,Wd*0.05);ctx.fill();});
        ctx.fillStyle="rgba(235,242,252,.09)";
        [0.28,0.58].forEach(function(f){
          ctx.fillRect(boxX0+(boxX1-boxX0)*f+1.5,-cabW*0.13+1.5,
            (boxX1-boxX0)*0.13-3,1.6);});
      }
      ctx.strokeStyle="rgba(8,13,22,.45)";ctx.lineWidth=1.2;
      roundRect(boxX0,-cabW/2,boxX1-boxX0,cabW,Wd*0.08);ctx.stroke();
      if(detail==="truck"){
        /* cab distinct from the box: darker roof + side glass */
        ctx.fillStyle="rgba(22,32,47,.92)";
        ctx.fillRect(boxX1+Math.max(2,L*0.028),-cabW*0.46,
          L*0.16,cabW*0.16);
        ctx.fillRect(boxX1+Math.max(2,L*0.028),cabW*0.30,
          L*0.16,cabW*0.16);
      }
      /* rear door split */
      ctx.fillStyle="rgba(8,12,20,.55)";
      ctx.fillRect(boxX0,-Math.max(0.8,Wd*0.016),
        Math.max(1.8,L*0.022),Math.max(1.6,Wd*0.032));
      if(detail==="van"){
        /* sliding-door rail + side panel seam */
        ctx.fillStyle="rgba(8,12,20,.45)";
        ctx.fillRect(-L*0.30,-Wd/2+Wd*0.07,L*0.52,Math.max(1.2,Wd*0.03));
        ctx.fillRect(-L*0.30,Wd/2-Wd*0.10,L*0.52,Math.max(1.2,Wd*0.03));
      }else if(detail==="bus"){
        /* window band with pillars, roof AC pods, destination box */
        [-1,1].forEach(function(sd){
          var wy=sd<0?-Wd/2+Wd*0.035:Wd/2-Wd*0.035-Wd*0.16;
          ctx.fillStyle="rgba(16,26,40,.95)";
          ctx.fillRect(boxX0+L*0.02,wy,boxX1-boxX0-L*0.04,Wd*0.16);
          ctx.fillStyle=body;
          for(var pil=1;pil<8;pil++)
            ctx.fillRect(boxX0+(boxX1-boxX0)*pil/8,wy,
              Math.max(1.4,L*0.014),Wd*0.16);
        });
        ctx.fillStyle="rgba(232,238,242,.92)";
        [0.22,0.52].forEach(function(f){
          roundRect(boxX0+(boxX1-boxX0)*f,-cabW*0.20,
            (boxX1-boxX0)*0.20,cabW*0.40,Wd*0.06);ctx.fill();});
        ctx.fillStyle="#111827";
        ctx.fillRect(L/2-Math.max(2.6,L*0.03),-Wd*0.30,
          Math.max(2.6,L*0.03),Wd*0.60);
        ctx.fillStyle="#fbbf24";
        ctx.fillRect(L/2-Math.max(2.6,L*0.03),-Wd*0.22,
          Math.max(1.4,L*0.016),Wd*0.44);
      }else if(detail==="truck"){
        /* cab/box gap shadow + box corner posts */
        ctx.fillStyle="rgba(5,8,13,.75)";
        ctx.fillRect(boxX1,-Wd*0.46,Math.max(2,L*0.028),Wd*0.92);
        ctx.fillStyle="rgba(120,135,155,.8)";
        ctx.fillRect(boxX0,-Wd*0.46,Math.max(1.6,L*0.018),Wd*0.10);
        ctx.fillRect(boxX0,Wd*0.36,Math.max(1.6,L*0.018),Wd*0.10);
      }else if(detail==="ambulance"||detail==="fire"){
        var beaconPh=Math.floor(performance.now()/240)%2===0;
        [[-Wd*0.30,beaconPh,"#ef4444"],[Wd*0.30,!beaconPh,"#3b82f6"]]
        .forEach(function(bc){
          ctx.globalAlpha=bc[1]?1:0.35;ctx.fillStyle=bc[2];
          ctx.beginPath();
          ctx.arc(cabX+cabL*0.80,bc[0],Math.max(2.2,Wd*0.055),0,7);
          ctx.fill();ctx.globalAlpha=1;});
        if(detail==="ambulance"){
          /* generic medical cross on the box roof (no agency logo) */
          ctx.fillStyle="#dc2626";
          var ccx=boxX0+(boxX1-boxX0)*0.42,ccr=Wd*0.17;
          ctx.fillRect(ccx-ccr*0.32,-ccr,ccr*0.64,ccr*2);
          ctx.fillRect(ccx-ccr,-ccr*0.32,ccr*2,ccr*0.64);
        }else{
          /* roof ladder: rails + rungs, hose bed at the rear */
          ctx.strokeStyle="rgba(226,232,240,.92)";
          ctx.lineWidth=Math.max(1.6,Wd*0.035);
          ctx.beginPath();
          ctx.moveTo(boxX0+L*0.06,-Wd*0.13);
          ctx.lineTo(boxX1-L*0.02,-Wd*0.13);
          ctx.moveTo(boxX0+L*0.06,Wd*0.13);
          ctx.lineTo(boxX1-L*0.02,Wd*0.13);
          ctx.stroke();
          ctx.lineWidth=Math.max(1.2,Wd*0.026);
          ctx.beginPath();
          for(var rung=0;rung<10;rung++){
            var lx2=boxX0+L*0.08+(boxX1-boxX0-L*0.12)*rung/9;
            ctx.moveTo(lx2,-Wd*0.13);ctx.lineTo(lx2,Wd*0.13);}
          ctx.stroke();
          ctx.fillStyle="rgba(90,20,20,.85)";
          ctx.fillRect(boxX0,-Wd*0.34,L*0.055,Wd*0.68);
        }
      }
      plate(style.plate);
    }else if(detail==="limo"){
      /* long window band, toned chrome strip, partition + doors;
         roof panel seams + sunroof so the long roof is not a
         blank slab (r2 P1-5) */
      ctx.fillStyle="rgba(14,22,34,.85)";
      roundRect(cabX+cabL*0.18,-cabW*0.20,cabL*0.26,cabW*0.40,Wd*0.06);
      ctx.fill();
      ctx.strokeStyle="rgba(220,232,248,.30)";ctx.lineWidth=1.1;
      ctx.beginPath();
      [-0.30,-0.08,0.14].forEach(function(f){
        ctx.moveTo(L*f,-cabW*0.30);ctx.lineTo(L*f,cabW*0.30);});
      ctx.stroke();
      ctx.fillStyle="rgba(170,188,208,.42)";
      ctx.fillRect(-L*0.46,-Wd/2+Wd*0.06,L*0.92,Math.max(1.2,Wd*0.028));
      ctx.fillRect(-L*0.46,Wd/2-Wd*0.088,L*0.92,Math.max(1.2,Wd*0.028));
      ctx.strokeStyle="rgba(220,232,248,.5)";ctx.lineWidth=1.2;
      ctx.beginPath();
      [-0.18,0.02,0.22].forEach(function(f){
        ctx.moveTo(L*f,-cabW/2);ctx.lineTo(L*f,cabW/2);});
      ctx.stroke();
      plate(style.plate);
    }else if(detail==="taxiSign"){
      checker(-L*0.42,L*0.42,-Wd/2+1.2,Wd*0.13);
      checker(-L*0.42,L*0.42,Wd/2-1.2-Wd*0.13,Wd*0.13);
      roofSign(roofX+roofL*0.30,Math.min(roofL*0.40,Wd*0.34),Wd*0.34,
        style.sign||"#f8fafc","TAXI");
      plate(style.plate);
    }else if(detail==="convertible"){
      /* rear deck stripe over the folded boot */
      ctx.fillStyle="rgba(248,250,252,.85)";
      ctx.fillRect(-L*0.47,-Wd*0.07,L*0.20,Wd*0.14);
      plate(style.plate);
    }else if(style.model==="cabSedan"||style.model==="taxiSuv"||style.model==="vegasCab"||style.model==="nycTaxiSuv"){
      if(style.model!=="cabSedan"){
        checker(-L*0.42,L*0.42,-Wd/2+1.2,Wd*0.13);
        checker(-L*0.42,L*0.42,Wd/2-1.2-Wd*0.13,Wd*0.13);
      }
      roofSign(cabX+cabL*0.38,cabL*0.24,Wd*0.34,"#f8fafc","TAXI");
      if(style.model!=="cabSedan"){
        ctx.fillStyle="#111827";roundRect(cabX+cabL*0.05,-Wd*0.22,cabL*0.22,Wd*0.44,2);ctx.fill();
        ctx.fillStyle="#f8fafc";ctx.fillRect(cabX+cabL*0.09,-Wd*0.16,cabL*0.14,Wd*0.32);
      }
      if(style.model==="taxiSuv"||style.model==="nycTaxiSuv"){
        /* medallion disc on the hood: black ring, gold face */
        ctx.fillStyle="#111827";ctx.beginPath();
        ctx.arc(L*0.36,0,Wd*0.19,0,7);ctx.fill();
        ctx.fillStyle="#f7c117";ctx.beginPath();
        ctx.arc(L*0.36,0,Wd*0.145,0,7);ctx.fill();
        ctx.strokeStyle="#111827";ctx.lineWidth=Math.max(1,Wd*0.03);
        ctx.beginPath();ctx.arc(L*0.36,0,Wd*0.1,0,7);ctx.stroke();
        ctx.fillStyle="#111827";ctx.beginPath();
        ctx.arc(L*0.36,0,Wd*0.035,0,7);ctx.fill();
        if(style.model==="nycTaxiSuv"){
          /* door roundels, generic medallion read at 390px */
          [-1,1].forEach(function(sd2){
            ctx.fillStyle="#111827";ctx.beginPath();
            ctx.arc(-L*0.02,sd2*(Wd/2-Wd*0.11),Wd*0.085,0,7);
            ctx.fill();
            ctx.fillStyle="#f8fafc";ctx.beginPath();
            ctx.arc(-L*0.02,sd2*(Wd/2-Wd*0.11),Wd*0.055,0,7);
            ctx.fill();
          });
        }
      }
      plate(style.plate);
    }else if(style.model==="torontoCab"){
      ctx.fillStyle="#16a34a"; /* green roof panel, orange body dominates */
      ctx.fillRect(cabX+cabL*0.14,-cabW*0.38,cabL*0.66,cabW*0.76);
      ctx.fillStyle="#16a34a"; /* green hood + trunk, orange flanks */
      ctx.fillRect(L*0.34,-Wd*0.38,L*0.14,Wd*0.76);
      ctx.fillRect(-L*0.48,-Wd*0.38,L*0.14,Wd*0.76);
      roofSign(cabX+cabL*0.36,cabL*0.28,Wd*0.36,"#f8fafc","TAXI");
      plate(style.plate);
    }else if(style.model==="kaaliMumbai"){
      /* kaali-peeli: black bonnet/boot/doors, yellow roof and
         pillars only. Top view reads black nose+tail around a
         yellow cabin roof, never a yellow body. */
      /* R2 P0: black flanks dominate - wide black door bands,
         black bonnet/boot full width, yellow only as a narrow
         roof panel + pillar ticks, never a yellow body */
      ctx.fillStyle="#101010";
      ctx.fillRect(L*0.28,-Wd*0.46,L*0.21,Wd*0.92);
      ctx.fillRect(-L*0.49,-Wd*0.46,L*0.17,Wd*0.92);
      ctx.fillRect(-L*0.48,-Wd/2+0.6,L*0.96,Wd*0.24);
      ctx.fillRect(-L*0.48,Wd/2-0.6-Wd*0.24,L*0.96,Wd*0.24);
      ctx.fillStyle="#f7c948";
      ctx.fillRect(cabX+cabL*0.24,-cabW*0.22,cabL*0.52,cabW*0.44);
      ctx.fillStyle="rgba(247,201,72,.85)";
      ctx.fillRect(-L*0.46,-Wd/2+0.6,L*0.92,1.6);
      ctx.fillRect(-L*0.46,Wd/2-2.2,L*0.92,1.6);
      [0.12,0.86].forEach(function(f){
        ctx.fillRect(cabX+cabL*f,-cabW*0.44,cabL*0.045,cabW*0.14);
        ctx.fillRect(cabX+cabL*f,cabW*0.3,cabL*0.045,cabW*0.14);
      });
      roofSign(cabX+cabL*0.38,cabL*0.24,Wd*0.28,"#f7c948","TAXI");
      plate("#facc15");
    }else if(isAuto){
      /* Auto-rickshaw read (round-02 P0): boxy rear canopy over
         the bench, open driver saddle, handlebar, front cowl and
         mudguard over the single front wheel. No side bars. */
      var chennai=style.model==="autoChennai"||
        style.model==="autoPondicherry"; /* yellow/black */
      var delhiAuto=style.model==="autoDelhi";
      /* Round-03 P0: canopy narrower than the body and ending
         well behind the driver, so both rear wheels stand proud
         of it and the open saddle reads: canopy, driver, three
         wheels, no label needed. */
      /* Delhi: yellow canopy dominates top view, green lower
         flanks stay proud of it, black rear soft-top band */
      if(delhiAuto){
        ctx.fillStyle="#16a34a";
        ctx.fillRect(-L*0.49,-Wd/2+0.4,L*0.62,Wd*0.17);
        ctx.fillRect(-L*0.49,Wd/2-0.4-Wd*0.17,L*0.62,Wd*0.17);
      }
      ctx.fillStyle=chennai?"#141414":"#facc15"; /* canopy */
      roundRect(-L*0.49,-Wd*0.42,L*0.52,Wd*0.84,Wd*0.22);ctx.fill();
      ctx.strokeStyle=chennai?"#f7c948":"#14532d";ctx.lineWidth=Math.max(1.6,Wd*0.045);
      roundRect(-L*0.49,-Wd*0.42,L*0.52,Wd*0.84,Wd*0.22);ctx.stroke();
      ctx.fillStyle="rgba(255,255,255,.10)"; /* canopy top panel */
      roundRect(-L*0.43,-Wd*0.31,L*0.4,Wd*0.62,Wd*0.18);ctx.fill();
      ctx.strokeStyle="rgba(247,201,72,.55)"; /* canopy ribs */
      ctx.lineWidth=Math.max(1.4,Wd*0.035);ctx.beginPath();
      [-0.36,-0.22,-0.08].forEach(function(rx){
        ctx.moveTo(L*rx,-Wd*0.36);ctx.lineTo(L*rx,Wd*0.36);});
      ctx.stroke();
      if(delhiAuto){ /* black rear soft-top + meter hint */
        ctx.fillStyle="#14181e";
        roundRect(-L*0.49,-Wd*0.42,L*0.15,Wd*0.84,Wd*0.18);ctx.fill();
        ctx.fillStyle="#facc15";
        ctx.fillRect(-L*0.49,-Wd*0.1,L*0.045,Wd*0.2);
        ctx.fillStyle="#1f2937";
        ctx.fillRect(L*0.06,-Wd*0.3,L*0.05,Wd*0.16);
      }
      ctx.fillStyle=chennai?"#f7c948":"#14532d"; /* canopy trims */
      ctx.fillRect(-L*0.49,-Wd*0.36,L*0.05,Wd*0.72);
      ctx.fillRect(L*0.005,-Wd*0.38,L*0.028,Wd*0.76);
      /* driver: shoulders + head in the open saddle, clear of
         the canopy front edge */
      ctx.fillStyle="#1f2937";ctx.beginPath();
      ctx.ellipse(L*0.155,0,Wd*0.16,Wd*0.31,0,0,7);ctx.fill();
      ctx.fillStyle="#f2c49b";ctx.beginPath();
      ctx.arc(L*0.185,0,Wd*0.145,0,7);ctx.fill();
      ctx.strokeStyle="#111827";ctx.lineWidth=Math.max(1.6,Wd*0.05);
      ctx.beginPath(); /* hairline arc, not a filled cap */
      ctx.arc(L*0.185,0,Wd*0.145,Math.PI*0.6,Math.PI*1.4);ctx.stroke();
      /* handlebar ahead of the driver */
      ctx.strokeStyle="#111827";ctx.lineWidth=Math.max(1.6,Wd*0.05);
      ctx.beginPath();ctx.moveTo(L*0.29,-Wd*0.24);
      ctx.quadraticCurveTo(L*0.35,0,L*0.29,Wd*0.24);ctx.stroke();
      /* front cowl; the single wheel is redrawn over it below,
         tucked inside the nose tip, no plate bar across it */
      ctx.fillStyle=chennai?"#f7c948":"#16a34a";
      ctx.beginPath();ctx.ellipse(L*0.4,0,L*0.09,Wd*0.18,0,0,7);ctx.fill();
    }else if(style.model==="whiteCab"){
      /* Bengaluru app cab identity call: plain white, yellow
         plates, no livery stripe, no roof sign; phone-mount
         glow on the dash is the only cab cue */
      ctx.fillStyle="rgba(15,23,42,.85)";
      roundRect(cabX+cabL*0.78,-Wd*0.09,cabL*0.1,Wd*0.18,1.6);
      ctx.fill();
      ctx.fillStyle="rgba(125,211,252,.9)";
      ctx.fillRect(cabX+cabL*0.8,-Wd*0.06,cabL*0.06,Wd*0.12);
      plate("#facc15");
    }else if(style.model==="blackCab"){
      roofSign(cabX+cabL*0.66,cabL*0.22,Wd*0.34,"#ffb020","TAXI");
      ctx.fillStyle="rgba(248,250,252,.9)";
      [-1,1].forEach(function(d){ctx.beginPath();
        ctx.arc(L/2-3,d*Wd*0.32,2.6,0,7);ctx.fill();});
      ctx.fillStyle="#facc15"; /* UK yellow rear plate */
      ctx.fillRect(-L/2,-Wd*0.2,3,Wd*0.4);
      ctx.fillStyle="#f8fafc"; /* UK white front plate */
      ctx.fillRect(L/2-3,-Wd*0.18,3,Wd*0.36);
    }else if(style.model==="tokyoTaxi"){
      /* JPN-taxi wagon: solid koiai (no stripe), generic roof
         lantern (no company mark), red vacant sign in the
         windscreen, left sliding-door shutline, fender
         mirrors, green commercial plate */
      ctx.strokeStyle="rgba(220,232,248,.55)";ctx.lineWidth=1.4;
      ctx.beginPath();
      ctx.moveTo(cabX+cabL*0.08,Wd*0.42);
      ctx.lineTo(cabX+cabL*0.52,Wd*0.42);ctx.stroke();
      ctx.fillStyle="#fef3c7";
      roundRect(cabX+cabL*0.3,-Wd*0.2,cabL*0.34,Wd*0.4,Wd*0.1);
      ctx.fill();
      ctx.strokeStyle="rgba(90,64,0,.75)";ctx.lineWidth=1.2;
      roundRect(cabX+cabL*0.3,-Wd*0.2,cabL*0.34,Wd*0.4,Wd*0.1);
      ctx.stroke();
      ctx.fillStyle="#232a6b";
      ctx.font="900 "+Math.max(5,Wd*0.2)+"px system-ui";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText("空車",cabX+cabL*0.47,0);
      ctx.fillStyle="#dc2626";
      roundRect(cabX+cabL*0.82,-Wd*0.13,4,Wd*0.26,1.4);ctx.fill();
      ctx.fillStyle="#f8fafc";
      ctx.font="900 "+Math.max(4,Wd*0.11)+"px system-ui";
      ctx.save();ctx.translate(cabX+cabL*0.82+2,0);
      ctx.rotate(Math.PI/2);ctx.fillText("空車",0,0);ctx.restore();
      ctx.fillStyle="#111827";
      [-1,1].forEach(function(sd){
        ctx.beginPath();
        ctx.arc(L*0.42,sd*Wd*0.52,2.2,0,7);ctx.fill();});
      plate("#16a34a");
    }else if(style.model==="parisTaxi"){
      /* iconic dark sedan, white roof sign: TAXI + green free
         dot + tariff lights A/B/C, wing licence plate,
         French plate white with blue band */
      roofSign(cabX+cabL*0.28,cabL*0.46,Wd*0.48,"#f8fafc","TAXI");
      ctx.fillStyle="#22c55e";
      ctx.beginPath();ctx.arc(cabX+cabL*0.53,0,Wd*0.13,0,7);ctx.fill();
      ctx.strokeStyle="rgba(20,60,36,.85)";ctx.lineWidth=1.2;
      ctx.stroke();
      ["#f8fafc","#f97316","#2563eb"].forEach(function(c,i){
        ctx.fillStyle=c;ctx.beginPath();
        ctx.arc(cabX+cabL*0.28-3,(i-1)*Wd*0.24,1.9,0,7);ctx.fill();});
      ctx.fillStyle="#111827";ctx.fillRect(L*0.34,-Wd/2,5,3);
      ctx.fillStyle="#f8fafc";
      ctx.fillRect(-L/2,-Wd*0.16,3,Wd*0.32);
      ctx.fillRect(L/2-3,-Wd*0.16,3,Wd*0.32);
      ctx.fillStyle="#2563eb";
      ctx.fillRect(-L/2,-Wd*0.16,3,Wd*0.09);
      ctx.fillRect(L/2-3,-Wd*0.16,3,Wd*0.09);
    }else if(style.model==="sydneyTaxi"){
      /* iconic white sedan, orange stripe flanks, lit TAXI
         roof sign, blue plate (generic network cue) */
      ctx.fillStyle="#f97316";
      ctx.fillRect(-L*0.46,-Wd/2+Wd*0.05,L*0.92,Wd*0.08);
      ctx.fillRect(-L*0.46,Wd/2-Wd*0.13,L*0.92,Wd*0.08);
      roofSign(cabX+cabL*0.36,cabL*0.3,Wd*0.36,"#f8fafc","TAXI");
      ctx.fillStyle="#fbbf24"; /* lit available lamp */
      ctx.beginPath();ctx.arc(cabX+cabL*0.36,0,Wd*0.07,0,7);
      ctx.fill();
      plate("#2563eb");
    }else if(style.model==="supercar"){
      /* Round-03 P0: side intakes gone (they read as black bars
         down the flank); rear deck slats + a narrow inset wing
         carry the supercar read. No front plate bar on the nose. */
      ctx.fillStyle="rgba(17,24,39,.85)";
      for(var v=0;v<3;v++)ctx.fillRect(-L*0.4+v*L*0.065,-Wd*0.18,2.2,Wd*0.36);
      ctx.fillStyle="#111827"; /* rear wing, narrow and inset */
      roundRect(-L*0.485,-Wd*0.3,L*0.045,Wd*0.6,Wd*0.04);ctx.fill();
      ctx.fillStyle=style.plate||"#f8fafc"; /* rear plate only */
      ctx.fillRect(-L/2,-Wd*0.13,3,Wd*0.26);
    }
  }
  if(isPolice&&style.model==="policeDelhiPcr"){
    /* PCR flank bands over the glasshouse edge: red over blue on
       white, readable at gameplay scale, generic 112 on roof */
    [-1,1].forEach(function(sd){
      var by0=sd<0?-Wd/2+Wd*0.03:Wd/2-Wd*0.03-Wd*0.17;
      ctx.fillStyle="#f8fafc";
      ctx.fillRect(-L*0.46,by0-Math.max(1,Wd*0.02),L*0.92,
        Wd*0.17+Math.max(2,Wd*0.04));
      ctx.fillStyle="#dc2626";
      ctx.fillRect(-L*0.45,by0,L*0.9,Wd*0.085);
      ctx.fillStyle="#1d4ed8";
      ctx.fillRect(-L*0.45,by0+Wd*0.085,L*0.9,Wd*0.085);
    });
    /* white roof panel carries POLICE (flanks are bands only);
       112 on the rear deck, clear of the panel edge */
    ctx.fillStyle="#f8fafc";
    ctx.fillRect(-L*0.3,-Wd*0.28,L*0.5,Wd*0.56);
    carWord("POLICE",-L*0.05,0,L*0.42,Wd*0.2,"#1d4ed8",null,false);
    carWord("112",-L*0.4,0,L*0.16,Wd*0.18,"#1d4ed8",
      "rgba(248,250,252,.9)",false);
  }
  if(isPolice&&style.model==="policeBengaluruHoysala"){
    /* Hoysala flank: blue band over red rule on white, readable
       at gameplay scale; roof 112 + Kannada glyph bar, no crest */
    [-1,1].forEach(function(sd){
      var by0=sd<0?-Wd/2+Wd*0.03:Wd/2-Wd*0.03-Wd*0.17;
      ctx.fillStyle="#f8fafc";
      ctx.fillRect(-L*0.46,by0-Math.max(1,Wd*0.02),L*0.92,
        Wd*0.17+Math.max(2,Wd*0.04));
      ctx.fillStyle="#1d4ed8";
      ctx.fillRect(-L*0.45,by0,L*0.9,Wd*0.11);
      ctx.fillStyle="#dc2626";
      ctx.fillRect(-L*0.45,by0+Wd*0.11,L*0.9,Wd*0.06);
    });
    /* white roof panel carries POLICE (flanks are bands only);
       112 on the rear deck, clear of the panel edge */
    ctx.fillStyle="#f8fafc";
    ctx.fillRect(-L*0.3,-Wd*0.28,L*0.5,Wd*0.56);
    carWord("POLICE",-L*0.05,0,L*0.42,Wd*0.2,"#1d4ed8",null,false);
    carWord("112",-L*0.4,0,L*0.16,Wd*0.18,"#1d4ed8",
      "rgba(248,250,252,.9)",false);
    if(typeof paintKannadaGlyphBar==="function"){
      /* glyph bar on the hood, clear of the roof plaque, scaled
         to body width (was fixed px: wider than the car) */
      ctx.save();ctx.translate(L*0.30,0);
      ctx.scale(Wd*0.013,Wd*0.013);
      /* glyph bar in blue on the white roof */
      ctx.strokeStyle="#1d4ed8";ctx.lineWidth=2.2;
      ctx.lineCap="round";
      for(var gi=0;gi<5;gi++){
        var gx=-16+gi*7;
        ctx.beginPath();ctx.arc(gx+2,0,2,0.5,4.7);ctx.stroke();
        ctx.beginPath();ctx.moveTo(gx,2.6);
        ctx.lineTo(gx+4.4,2.6);ctx.stroke();
      }
      ctx.restore();
    }
  }
  if(isPolice&&style.model==="policeChennaiSuv"){
    /* Greater Chennai Police flank: white SUV, matte-black side
       wrap low, blue band over red rule, readable at gameplay
       scale; roof 112 + Tamil glyph bar, no crest */
    [-1,1].forEach(function(sd){
      var by0=sd<0?-Wd/2+Wd*0.03:Wd/2-Wd*0.03-Wd*0.2;
      ctx.fillStyle="#f8fafc";
      ctx.fillRect(-L*0.46,by0-Math.max(1,Wd*0.02),L*0.92,
        Wd*0.2+Math.max(2,Wd*0.04));
      ctx.fillStyle="#1d4ed8";
      ctx.fillRect(-L*0.45,by0,L*0.9,Wd*0.07);
      ctx.fillStyle="#dc2626";
      ctx.fillRect(-L*0.45,by0+Wd*0.07,L*0.9,Wd*0.045);
      ctx.fillStyle="#14181e"; /* matte-black wrap */
      ctx.fillRect(-L*0.45,by0+Wd*0.115,L*0.9,Wd*0.085);
    });
    /* white roof panel carries POLICE (flanks are bands only);
       112 on the rear deck, clear of the panel edge */
    ctx.fillStyle="#f8fafc";
    ctx.fillRect(-L*0.3,-Wd*0.28,L*0.5,Wd*0.56);
    carWord("POLICE",-L*0.05,0,L*0.42,Wd*0.2,"#1d4ed8",null,false);
    carWord("112",-L*0.4,0,L*0.16,Wd*0.18,"#1d4ed8",
      "rgba(248,250,252,.9)",false);
    ctx.save();ctx.translate(L*0.30,0);
    ctx.scale(Wd*0.013,Wd*0.013);
    ctx.strokeStyle="#1d4ed8";ctx.lineWidth=2.2;
    ctx.lineCap="round";
    for(var gi2=0;gi2<5;gi2++){
      var gx2=-16+gi2*7;
      ctx.beginPath();ctx.arc(gx2+1.8,-0.6,1.8,0.3,5.2);
      ctx.stroke();
      ctx.beginPath();ctx.moveTo(gx2+3.8,-2.4);
      ctx.lineTo(gx2+3.8,2.4);ctx.moveTo(gx2,2.4);
      ctx.lineTo(gx2+4.6,2.4);ctx.stroke();
    }
    ctx.restore();
  }
  if(isPolice&&style.model==="policeVegasSuv"){
    /* LVMPD black-and-white flank: black hood/fenders/trunk,
       white door panels mid-body, thin red rule, generic
       POLICE on the white door band; white roof. No badge,
       no gold (ASSETS-LAS-VEGAS sec.10). Post-glass paint. */
    [-1,1].forEach(function(sd){
      var by0=sd<0?-Wd/2+Wd*0.03:Wd/2-Wd*0.03-Wd*0.2;
      ctx.fillStyle="#111318"; /* black fenders fore/aft */
      ctx.fillRect(-L*0.47,by0-Math.max(1,Wd*0.02),L*0.94,
        Wd*0.2+Math.max(2,Wd*0.04));
      ctx.fillStyle="#f8fafc"; /* white doors */
      ctx.fillRect(-L*0.24,by0,L*0.46,Wd*0.2);
      ctx.fillStyle="#dc2626"; /* thin red rule under doors */
      ctx.fillRect(-L*0.24,by0+Wd*0.155,L*0.46,Wd*0.045);
      carWord("POLICE",-L*0.01,by0+Wd*0.078,L*0.34,Wd*0.13,
        "#111318",null,sd>0);
    });
    /* white roof panel with black unit number, generic */
    ctx.fillStyle="#f8fafc";
    ctx.fillRect(-L*0.3,-Wd*0.3,L*0.52,Wd*0.6);
    carWord("911",-L*0.15,0,L*0.3,Wd*0.24,"#111318",null,false);
  }
  if(isPolice&&style.model==="policeNypdSuv"){
    /* NYPD-style livery, accurate generic (ASSETS-NEW-YORK
       sec.10): white body, TWO blue side stripes, blue POLICE
       lettering over the stripes, roof unit number, red/blue
       bar from the registry palette. No shield or patch.
       Painted post-glass so stripes never hide under cabin. */
    [-1,1].forEach(function(sd){
      var bandH=Wd*0.25;
      var by0=sd<0?-Wd/2+Wd*0.02:Wd/2-Wd*0.02-bandH;
      ctx.fillStyle="#f8fafc";
      ctx.fillRect(-L*0.47,by0-Math.max(1,Wd*0.015),L*0.94,
        bandH+Math.max(2,Wd*0.03));
      ctx.fillStyle="#1d4ed8";
      ctx.fillRect(-L*0.47,by0+bandH*0.1,L*0.94,bandH*0.34);
      ctx.fillRect(-L*0.47,by0+bandH*0.58,L*0.94,bandH*0.34);
      /* word over the stripes, inside the band (was centred
         outside the body edge: half the word off the car) */
      carWord("POLICE",-L*0.03,by0+bandH/2,L*0.40,bandH*0.94,
        "#ffffff","rgba(29,78,216,.95)",sd>0);
    });
    /* white roof panel + generic unit number */
    ctx.fillStyle="#f8fafc";
    ctx.fillRect(-L*0.3,-Wd*0.3,L*0.52,Wd*0.6);
    carWord("1337",-L*0.15,0,L*0.3,Wd*0.22,"#1d4ed8",null,false);
    /* blue POLICE on the hood, measured to the tapered nose */
    carWord("POLICE",L*0.34,0,Wd*0.58,Wd*0.13,"#1d4ed8",
      "rgba(248,250,252,.85)",false);
  }
  if(isPolice&&style.model==="policeTokyoSedan"){
    /* Accurate two-tone: white upper half, black lower half.
       Top view reads as white body/roof with black flank bands
       low; prefecture text + POLICE on the white flank strip,
       roof unit number, red bar from palette. No crest. */
    [-1,1].forEach(function(sd){
      var bandH=Wd*0.2;
      var by0=sd<0?-Wd/2+Wd*0.02:Wd/2-Wd*0.02-bandH;
      ctx.fillStyle="#111318"; /* black lower half */
      ctx.fillRect(-L*0.47,by0,L*0.94,bandH);
      ctx.fillStyle="#f8fafc"; /* white upper strip */
      ctx.fillRect(-L*0.47,sd<0?by0+bandH:by0-Wd*0.09,
        L*0.94,Wd*0.09);
      carWord("警視庁 POLICE",-L*0.02,by0+bandH/2,L*0.46,
        bandH*0.94,"#ffffff","rgba(17,19,24,.9)",sd>0);
    });
    ctx.fillStyle="#f8fafc";
    ctx.fillRect(-L*0.3,-Wd*0.28,L*0.5,Wd*0.56);
    carWord("110",-L*0.15,0,L*0.3,Wd*0.22,"#111318",null,false);
    /* red front warning lights */
    ctx.fillStyle="#dc2626";
    ctx.beginPath();ctx.arc(L*0.46,-Wd*0.3,2.4,0,7);
    ctx.arc(L*0.46,Wd*0.3,2.4,0,7);ctx.fill();
  }
  if(isPolice&&style.model==="policeParisHatch"){
    /* White hatch, thick blue band + thin red line low,
       blue POLICE over the band, white roof unit number,
       blue bar from palette. No crest. Post-glass paint. */
    [-1,1].forEach(function(sd){
      var bandH=Wd*0.24;
      var by0=sd<0?-Wd/2+Wd*0.02:Wd/2-Wd*0.02-bandH;
      ctx.fillStyle="#f8fafc";
      ctx.fillRect(-L*0.47,by0-Math.max(1,Wd*0.015),L*0.94,
        bandH+Math.max(2,Wd*0.03));
      ctx.fillStyle="#1d4ed8"; /* thick blue band */
      ctx.fillRect(-L*0.47,by0+bandH*0.08,L*0.94,bandH*0.52);
      ctx.fillStyle="#dc2626"; /* thin red line */
      ctx.fillRect(-L*0.47,by0+bandH*0.68,L*0.94,bandH*0.2);
      carWord("POLICE",-L*0.03,by0+bandH*0.34,L*0.40,Wd*0.13,
        "#ffffff","rgba(29,78,216,.9)",sd>0);
    });
    ctx.fillStyle="#f8fafc";
    ctx.fillRect(-L*0.3,-Wd*0.28,L*0.5,Wd*0.56);
    carWord("17",-L*0.15,0,L*0.3,Wd*0.22,"#1d4ed8",null,false);
    ctx.fillStyle="#f8fafc";
    ctx.fillRect(-L/2,-Wd*0.14,3,Wd*0.28);
    ctx.fillStyle="#2563eb";
    ctx.fillRect(-L/2,-Wd*0.14,3,Wd*0.08);
  }
  if(isPolice&&style.model==="policeSydneySedan"){
    /* White sedan, blue/white chequered band (generic
       abstraction, no crest/logotype), POLICE over the band,
       white roof unit number, red/blue bar from palette. */
    [-1,1].forEach(function(sd){
      var bandH=Wd*0.22;
      var by0=sd<0?-Wd/2+Wd*0.02:Wd/2-Wd*0.02-bandH;
      ctx.fillStyle="#f8fafc";
      ctx.fillRect(-L*0.47,by0-Math.max(1,Wd*0.015),L*0.94,
        bandH+Math.max(2,Wd*0.03));
      var sqL=L*0.94/10,rowH=bandH/2;
      for(var r2=0;r2<2;r2++)for(var ci4=0;ci4<10;ci4++){
        ctx.fillStyle=(ci4+r2)%2?"#1d4ed8":"#f8fafc";
        ctx.fillRect(-L*0.47+ci4*sqL,by0+r2*rowH,sqL,rowH);
      }
      carWord("POLICE",-L*0.03,by0+bandH/2,L*0.40,bandH*0.96,
        "#123a7a","rgba(248,250,252,.95)",sd>0);
    });
    ctx.fillStyle="#f8fafc";
    ctx.fillRect(-L*0.3,-Wd*0.28,L*0.5,Wd*0.56);
    carWord("000",-L*0.15,0,L*0.3,Wd*0.22,"#1d4ed8",null,false);
    ctx.fillStyle="#f8fafc";
    ctx.fillRect(-L/2,-Wd*0.14,3,Wd*0.28);
    ctx.fillStyle="#14181e";
    ctx.fillRect(-L/2,-Wd*0.04,3,Wd*0.08);
  }
  if(isPolice&&style.model==="policePondicherrySuv"){
    /* White Bolero-class SUV, red POLICE flank lettering +
       red stripe, roof POLICE, red/blue bar from palette.
       No crest, no checker (unverified), no brown/teal. */
    [-1,1].forEach(function(sd){
      var bandH=Wd*0.2;
      var by0=sd<0?-Wd/2+Wd*0.025:Wd/2-Wd*0.025-bandH;
      ctx.fillStyle="#c0392b";
      ctx.fillRect(-L*0.47,by0,L*0.94,bandH);
      carWord("POLICE",-L*0.03,by0+bandH/2,L*0.40,bandH*0.92,
        "#ffffff","rgba(192,57,43,.95)",sd>0);
    });
    ctx.fillStyle="#f8fafc";
    ctx.fillRect(-L*0.3,-Wd*0.28,L*0.5,Wd*0.56);
    carWord("POLICE",-L*0.05,0,L*0.44,Wd*0.2,"#c0392b",null,false);
    ctx.fillStyle="#facc15"; /* PY-01 govt plate hint */
    ctx.fillRect(-L/2,-Wd*0.14,3,Wd*0.28);
  }
  if(isPolice&&style.model==="policeLondonEstate"){
    /* Met Battenburg, accurate split (ASSETS-LONDON sec.10):
       urban IRV = half-Battenburg (single row blue/fluorescent
       yellow), traffic interceptor = full-Battenburg (two
       rows, offset). Large POLICE flank word over the band,
       rear yellow-orange chevrons, reversed bonnet POLICE.
       Painted post-glass; theme carries no pattern flag, so
       the old double-stripe (body pattern + flank row) is gone. */
    var rows=interceptor?2:1;
    [-1,1].forEach(function(sd){
      var bandH=Wd*(rows===2?0.24:0.15);
      var by0=sd<0?-Wd/2+Wd*0.03:Wd/2-Wd*0.03-bandH;
      ctx.fillStyle="#f8fafc";
      ctx.fillRect(-L*0.46,by0-Math.max(1,Wd*0.02),L*0.92,
        bandH+Math.max(2,Wd*0.04));
      var sqL=L*0.9/8,rowH=bandH/rows;
      for(var r2=0;r2<rows;r2++)for(var ci4=0;ci4<8;ci4++){
        ctx.fillStyle=(ci4+r2)%2?"#1d4ed8":"#d9f021";
        ctx.fillRect(-L*0.45+ci4*sqL,by0+r2*rowH,sqL,rowH);
      }
      carWord("POLICE",-L*0.02,by0+bandH/2,L*0.40,
        bandH*(rows===2?0.96:1.05),"#16202f",
        "rgba(248,250,252,.95)",sd>0);
    });
    /* rear chevrons: fluorescent yellow / orange diagonal */
    ctx.save();
    ctx.beginPath();ctx.rect(-L/2,-Wd*0.44,L*0.09,Wd*0.88);
    ctx.clip();
    for(var ch=0;ch<6;ch++){
      ctx.fillStyle=ch%2?"#f97316":"#d9f021";
      ctx.beginPath();
      var cy0=-Wd*0.55+ch*Wd*0.19;
      ctx.moveTo(-L/2,cy0);ctx.lineTo(-L/2+L*0.09,cy0+Wd*0.1);
      ctx.lineTo(-L/2+L*0.09,cy0+Wd*0.19);
      ctx.lineTo(-L/2,cy0+Wd*0.09);ctx.closePath();ctx.fill();
    }
    ctx.restore();
    /* yellow rear plate over chevron centre */
    ctx.fillStyle="#facc15";
    ctx.fillRect(-L/2,-Wd*0.13,3,Wd*0.26);
    /* reversed bonnet POLICE (reads in mirrors ahead) */
    carWord("POLICE",L*0.34,0,Wd*0.58,Wd*0.13,"#1d4ed8",
      "rgba(248,250,252,.85)",true);
  }
  if(isPolice&&style.pattern){
    /* R2 P0: checker over the glasshouse flank edge - painted
       only on the body top it hid under the cabin (1px strip).
       White margin, countable blue/yellow squares, red rule. */
    var csqL=L*0.9/8,csqH=Wd*0.15;
    [-1,1].forEach(function(sd){
      var cy0=sd<0?-Wd/2+Wd*0.035:Wd/2-Wd*0.035-csqH;
      ctx.fillStyle="#f8fafc";
      ctx.fillRect(-L*0.46,cy0-Math.max(1,Wd*0.02),L*0.92,
        csqH+Math.max(2,Wd*0.04));
      for(var ci3=0;ci3<8;ci3++){
        ctx.fillStyle=ci3%2?stripe:(style.check||accent);
        ctx.fillRect(-L*0.45+ci3*csqL,cy0,csqL,csqH);
      }
      ctx.fillStyle=accent;
      ctx.fillRect(-L*0.45,sd<0?cy0+csqH:cy0-1.8,L*0.9,1.8);
    });
  }
  /* lights sit on the body top, not the cabin roof */
  if(cabH>0.4)ctx.translate(-cabLean[0],-cabLean[1]);
  /* Wheel arch pass for EVERY model (realism round-01): dark
     arch cutouts over paint/livery with the inset tyre inside,
     front wheels steering. Replaces the old auto/supercar top
     pills and the satellite flat pass. Auto keeps its mudguard
     band over the single front wheel. */
  var archSteer=Math.max(-0.34,Math.min(0.34,
    (opts&&typeof opts.steer==="number")?opts.steer:slip*0.55));
  drawWheelArches(model,L,Wd,archSteer);
  if(isAuto){
    ctx.fillStyle=body;
    ctx.beginPath();
    ctx.ellipse(L*0.34,0,L*0.035,Wd*0.11,0,0,7);ctx.fill();
  }
  /* Headlights by registry head type, inset on tapered noses
     (supercar/auto tips are narrower than the pair, which floated):
     wedge = swept quad, round = twin lamps, bar = full-width light
     bar with lamp segments, single = auto centre lamp. A pale DRL
     strip ties the pair together. */
  var hlInset=isSuper?L*0.33:L/2-Math.max(3.4,L*0.045);
  var hlY=isSuper?Wd*0.24:Wd*0.40;
  ctx.fillStyle="#fff6d8";
  if(model.head==="single"||isAuto){
    ctx.beginPath();
    ctx.arc(L*0.37,0,Math.max(1.8,Wd*0.07),0,7);ctx.fill();
    ctx.strokeStyle="rgba(255,246,216,.75)";ctx.lineWidth=1.2;
    ctx.beginPath();
    ctx.arc(L*0.37,0,Math.max(2.6,Wd*0.105),0,7);ctx.stroke();
  }else if(model.head==="round"){
    [-1,1].forEach(function(sd){
      ctx.beginPath();
      ctx.arc(L/2-Math.max(3,L*0.04),sd*Wd*0.32,
        Math.max(2.2,Wd*0.085),0,7);ctx.fill();
      ctx.fillStyle="rgba(255,255,255,.95)";
      ctx.beginPath();
      ctx.arc(L/2-Math.max(3,L*0.04),sd*Wd*0.32,
        Math.max(1.1,Wd*0.04),0,7);ctx.fill();
      ctx.fillStyle="#fff6d8";
    });
  }else if(model.head==="bar"){
    roundRect(hlInset,-Wd*0.42,Math.max(3.4,L*0.045),Wd*0.84,1.6);ctx.fill();
    ctx.fillStyle="rgba(20,28,40,.55)";
    [-0.21,0,0.21].forEach(function(f){
      ctx.fillRect(hlInset,Wd*f-0.8,Math.max(3.4,L*0.045),1.6);});
  }else{ /* wedge in a dark housing, bright projector core */
    [-1,1].forEach(function(sd){
      ctx.fillStyle="rgba(10,15,22,.92)";
      ctx.beginPath();
      ctx.moveTo(hlInset-1.2,sd*(hlY+1.2));
      ctx.lineTo(hlInset+Math.max(3.4,L*0.045)+0.8,sd*hlY*0.82);
      ctx.lineTo(hlInset+Math.max(3.4,L*0.045)+0.8,sd*(hlY-Wd*0.24-1.2));
      ctx.lineTo(hlInset-1.2,sd*(hlY-Wd*0.30-1.2));
      ctx.closePath();ctx.fill();
      ctx.fillStyle="#fff6d8";
      ctx.beginPath();
      ctx.moveTo(hlInset,sd*hlY);
      ctx.lineTo(hlInset+Math.max(3.4,L*0.045),sd*hlY*0.82);
      ctx.lineTo(hlInset+Math.max(3.4,L*0.045),sd*(hlY-Wd*0.24));
      ctx.lineTo(hlInset,sd*(hlY-Wd*0.30));
      ctx.closePath();ctx.fill();
      ctx.fillStyle="rgba(255,255,255,.95)";
      ctx.beginPath();
      ctx.arc(hlInset+Math.max(2,L*0.028),sd*(hlY-Wd*0.13),
        Math.max(1,Wd*0.038),0,7);ctx.fill();
    });
    ctx.fillStyle="rgba(220,240,255,.65)";
    ctx.fillRect(hlInset+Math.max(2.6,L*0.034),-hlY+Wd*0.05,
      Math.max(1.2,L*0.014),hlY*2-Wd*0.10);
  }
  /* Tail lights: pair, or vertical stacks on box bodies; brake
     brightens the pair and throws a red glow on the asphalt. */
  var braking=opts&&opts.brake;
  /* dark tail-light housings behind the lenses */
  ctx.fillStyle="rgba(10,14,20,.92)";
  var tlHY=isSuper?Wd*0.3:isAuto?Wd*0.38:Wd*0.42;
  roundRect(-L/2+(isSuper?0.7:0)-0.6,-tlHY-0.8,
    Math.max(3.2,L*0.04)+1.2,(isSuper||isAuto)?Wd*0.24+1.6:Wd*0.28+1.6,1.8);
  ctx.fill();
  roundRect(-L/2+(isSuper?0.7:0)-0.6,tlHY-((isSuper||isAuto)?Wd*0.24:Wd*0.28)-0.8,
    Math.max(3.2,L*0.04)+1.2,(isSuper||isAuto)?Wd*0.24+1.6:Wd*0.28+1.6,1.8);
  ctx.fill();
  ctx.fillStyle=braking?"#ff1f1f":"#e83a3a";
  var tlY=isSuper?Wd*0.3:isAuto?Wd*0.38:Wd*0.42,
      tlH=(isSuper||isAuto)?Wd*0.24:Wd*0.28;
  var tlX=-L/2+(isSuper?1.5:0),tlW=Math.max(3.2,L*0.04);
  roundRect(tlX,-tlY,tlW,tlH,1.4);ctx.fill();
  roundRect(tlX,tlY-tlH,tlW,tlH,1.4);ctx.fill();
  if(boxBody){ /* stack segments: amber over red over white */
    ctx.fillStyle="#ffb020";
    ctx.fillRect(tlX,-tlY,tlW,tlH*0.30);
    ctx.fillRect(tlX,tlY-tlH,tlW,tlH*0.30);
    ctx.fillStyle="rgba(248,250,252,.9)";
    ctx.fillRect(tlX,-tlY+tlH*0.72,tlW,tlH*0.28);
    ctx.fillRect(tlX,tlY-tlH*0.28,tlW,tlH*0.28);
  }else if(!isAuto){
    /* centre brake strip on the rear glass edge */
    ctx.fillStyle=braking?"#ff1f1f":"rgba(255,77,77,.75)";
    ctx.fillRect(cabX-Math.max(1.4,L*0.016),-cabW*0.20,
      Math.max(1.4,L*0.016),cabW*0.40);
  }
  if(braking){
    var bf=ctx.createRadialGradient(-L/2,0,0,-L/2,0,Wd*0.95);
    bf.addColorStop(0,"rgba(255,40,40,.50)");bf.addColorStop(1,"rgba(255,40,40,0)");
    ctx.fillStyle=bf;
    ctx.beginPath();ctx.arc(-L/2,0,Wd*0.95,0,7);ctx.fill();
  }
  if(opts&&opts.indicator&&Math.floor(performance.now()/380)%2===0){
    /* indicators front AND rear on the turning side */
    ctx.fillStyle="#ffb020";
    var indY=(opts.indicator==="left"?-1:1)*Wd*0.42;
    ctx.beginPath();ctx.arc(L/2-2.5,indY,2.6,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(-L/2+2.5,indY,2.6,0,7);ctx.fill();
  }
  /* graphics finish (07b): normal-fake flank shade, roughness
     specular, clear coat, panel detail — on the leaned body top */
  if(typeof gfxCarFinish==="function")
    /* ctx is already translated onto the leaned body top here;
       passing the lean again double-offset every crease/mirror */
    gfxCarFinish(model,L,Wd,[0,0],heading,isPolice,ambient,sc);
  ctx.restore();
}
/* Parked car baked from the same registry model as moving traffic
   (proportions, glasshouse, axles), at half hero scale so it stays
   background life clear of the driving lane. Muted paint, no beam,
   no sign, no light bar: never confused with player or police.
   Local frame: +x nose, units are bake px (k px per metre). */
var PARKED_MODELS=["sedan","sedan","hatch","wagon","crossover","suv",
  "pickup","van","coupe","sedan","hatch","suv"];
function drawParkedVehicle(t,modelKey,paint,k){
  var m=resolveModel({model:modelKey},false);
  var L=ROAD_CAR.carLen*m.len*0.5*k,Wd=ROAD_CAR.carWid*m.wid*0.5*k;
  t.fillStyle="rgba(0,0,0,.42)"; /* SE cast, bake space */
  t.save();t.translate(1.6,2.0);carBodyPath(t,m,L,Wd);t.fill();t.restore();
  /* wheels at registry axles, inset flush (same tyreDims as
     moving cars; parked cars were the last protruding pills) */
  var ptd=tyreDims(m,L,Wd);
  t.fillStyle="rgba(4,6,10,.95)";
  m.axles.forEach(function(a){
    [-1,1].forEach(function(sd){
      roundRectOn(t,L*a[0]-ptd.len/2,sd*(Wd*a[1]+ptd.out)-ptd.thick/2,
        ptd.len,ptd.thick,ptd.thick*0.42);t.fill();});
  });
  t.globalAlpha=0.94;t.fillStyle=paint;
  carBodyPath(t,m,L,Wd);t.fill();t.globalAlpha=1;
  /* arch notches over the paint at each axle */
  t.fillStyle="rgba(4,6,9,.92)";
  m.axles.forEach(function(a){
    [-1,1].forEach(function(sd){
      var flank=flankHalfAt(m,L,Wd,L*a[0]);
      var ay=sd<0?-flank-ptd.proud*0.4:flank-ptd.archDepth;
      roundRectOn(t,L*a[0]-ptd.archLen/2,ay,ptd.archLen,
        ptd.archDepth+ptd.proud*0.4,ptd.archDepth*0.45);t.fill();});
  });
  t.strokeStyle="rgba(6,10,16,.6)";t.lineWidth=Math.max(0.8,0.45*k);
  carBodyPath(t,m,L,Wd);t.stroke();
  var cabX=L*m.cab[0],cabL=L*m.cab[1],cabW=Wd*m.cab[2];
  if(m.detail==="pickup"){
    t.fillStyle="rgba(10,13,19,.85)";
    t.fillRect(-L*0.485,-Wd*0.38,cabX+L*0.47,Wd*0.76);
  }
  t.fillStyle="rgba(14,20,32,.92)"; /* glasshouse */
  roundRectOn(t,cabX,-cabW/2,cabL,cabW,Wd*0.18);t.fill();
  t.fillStyle=paint; /* roof between rear glass and windshield */
  var roofX=cabX+L*m.rg,roofL=Math.max(L*0.1,cabL-L*(m.ws+m.rg));
  if(m.detail==="van")roundRectOn(t,cabX,-cabW/2,cabL-L*m.ws,cabW,Wd*0.08);
  else roundRectOn(t,roofX,-cabW*0.38,roofL,cabW*0.76,Wd*0.12);
  t.fill();
  t.fillStyle="rgba(190,220,248,.38)"; /* windshield */
  t.fillRect(cabX+cabL-L*m.ws,-cabW*0.42,L*m.ws*0.7,cabW*0.84);
  t.fillStyle="rgba(255,240,200,.55)"; /* head/tail dots, lights off */
  t.fillRect(L/2-Math.max(1.4,L*0.04),-Wd*0.40,Math.max(1.4,L*0.04),Wd*0.22);
  t.fillRect(L/2-Math.max(1.4,L*0.04),Wd*0.18,Math.max(1.4,L*0.04),Wd*0.22);
  t.fillStyle="rgba(255,90,90,.5)";
  t.fillRect(-L/2,-Wd*0.40,Math.max(1.4,L*0.04),Wd*0.22);
  t.fillRect(-L/2,Wd*0.18,Math.max(1.4,L*0.04),Wd*0.22);
  return {lenM:ROAD_CAR.carLen*m.len*0.5,widM:ROAD_CAR.carWid*m.wid*0.5};
}
/* Ambient moving traffic: render-only dressing from the same
   registry. No sim entity, no collision, no cone/fairness effect.
   Cars cruise major edges via ADJ (one-way respected), fade out and
   respawn far away before they can reach the player or a pursuer,
   and never wear taxi yellow/sign or police livery. Seeded per
   map+level so evidence frames are reproducible. */
var AMBIENT_MODELS=["sedan","hatch","crossover","suv","wagon",
  "pickup","van","coupe","convertible","hatch"];
/* Muted CIVIL paints (round-03 P1-B): brick, sage, teal, sand,
   cream, maroon, burnt orange, forest, pale grey-green, brown,
   steel-teal, clay. No mauve, no police slate/navy, no taxi
   yellow, and a wide value spread (dark forest to cream) with a
   per-paint roof/cabin tint, so traffic never reads as identical
   pale-roof clones or as the patrol SUV at a glance. Assignment
   strides the deck (below) so the 10-car fleet is all-distinct. */
var AMBIENT_PAINT=[
  {body:"#a34a3c",roof:"#b85c4a",cabin:"#241a1c"},
  {body:"#5d7d4f",roof:"#6f915e",cabin:"#16211a"},
  {body:"#2f7d74",roof:"#3d9488",cabin:"#122622"},
  {body:"#ac9464",roof:"#bda678",cabin:"#2a2114"},
  {body:"#dcc7a0",roof:"#e8d6b4",cabin:"#2c2a24"},
  {body:"#7d3542",roof:"#8f4553",cabin:"#221418"},
  {body:"#b06a35",roof:"#c07c44",cabin:"#2a1c12"},
  {body:"#3d6248",roof:"#4d7357",cabin:"#101c14"},
  {body:"#9aa48f",roof:"#aeb8a2",cabin:"#22281f"},
  {body:"#6b4a33",roof:"#7d5a40",cabin:"#211710"},
  {body:"#4a8a84",roof:"#5a9c96",cabin:"#162426"},
  {body:"#c47a6a",roof:"#d18d7c",cabin:"#2c1d1a"}];
var ambientCars=[],ambientKey="",ambientSeed=1;
/* Traffic visibility (Ganesh 2027-01-01: "cars hide when I drive
   near them" — they did: fade radii 38m player / 82m same-lane).
   New rule: traffic NEVER fades or despawns in view. Spawn and
   recycle happen offscreen only (camera shows ~150m ahead, ~215m
   across at 390px); fade-in completes before entering frame.
   Same-lane traffic ahead pulls to the kerb and slows (brake
   lights) while the player render-shifts toward the centre line
   to overtake (playerPassShift); crossing traffic holds outside
   the corridor or accelerates clear if already in it; opposing
   traffic passes at lane offset. Render-only throughout. */
var AMBIENT_COUNT=14,AMBIENT_SPAWN_MIN=158,AMBIENT_SPAWN_POLICE_MIN=90,
  AMBIENT_RECYCLE_DIST=300,AMBIENT_RECYCLE_BEHIND=-175,
  AMBIENT_CORRIDOR_HALF=14,AMBIENT_CORRIDOR_FWD=110,
  AMBIENT_HOLD_FWD=110,AMBIENT_PULL_OVER_SHIFT=3.8,
  AMBIENT_PLAYER_PASS_SHIFT=-4.0;
function ambientBlocker(car,who){
  var dx=car.x-who.x,dy=car.y-who.y;
  var fwd=dx*Math.cos(who.heading)+dy*Math.sin(who.heading);
  var lat=-dx*Math.sin(who.heading)+dy*Math.cos(who.heading);
  var diff=Math.abs(angDiff(car.heading,who.heading));
  var out={fwd:fwd,lat:lat,dist:Math.hypot(dx,dy),diff:diff,
    fade:false,hold:false,pullOver:false,clearJunction:false,
    inCorridor:false};
  if(diff>2.45)return out; /* opposing lane: passes clear */
  out.inCorridor=fwd>-8&&fwd<AMBIENT_CORRIDOR_FWD&&
    Math.abs(lat)<=AMBIENT_CORRIDOR_HALF;
  if(out.inCorridor){
    /* stay solid: same-direction pulls to kerb, crossing clears */
    if(diff<0.6)out.pullOver=fwd>-14;
    else out.clearJunction=true;
    return out;
  }
  /* junction approach: crossing, outside the corridor, moving
     toward it, and due inside when the player gets there */
  if(diff>0.6&&fwd>8&&fwd<AMBIENT_HOLD_FWD&&
     Math.abs(lat)>AMBIENT_CORRIDOR_HALF){
    var latVel=-Math.cos(car.heading)*Math.sin(who.heading)+
      Math.sin(car.heading)*Math.cos(who.heading);
    var speed=Math.max(4,car.speed||8);
    if(lat*latVel<0&&Math.abs(latVel)>0.25){
      var tEnter=(Math.abs(lat)-AMBIENT_CORRIDOR_HALF)/
        (Math.abs(latVel)*speed);
      var tWho=fwd/Math.max(12,who.speed||37);
      out.hold=tEnter<4&&tEnter<tWho+1.2;
    }
  }
  return out;
}
function ambientRand(){
  ambientSeed=(ambientSeed*1103515245+12345)&0x7fffffff;
  return ambientSeed/0x7fffffff;
}
function ambientSpawn(car,initial){
  var fallback=null;
  for(var tries=0;tries<90;tries++){
    var e=EDGES[Math.floor(ambientRand()*EDGES.length)];
    if(!e||e.roadClass!=="major"||e.len<55)continue;
    var dir=ambientRand()<0.5?1:-1;
    if(e.oneway&&dir<0)continue;
    var from=dir>0?e.a:e.b,to=dir>0?e.b:e.a;
    var t=0.15+ambientRand()*0.7;
    var x=NODES[from].x+(NODES[to].x-NODES[from].x)*t;
    var y=NODES[from].y+(NODES[to].y-NODES[from].y)*t;
    if(G&&Math.hypot(x-G.player.x,y-G.player.y)<(initial?55:AMBIENT_SPAWN_MIN))continue;
    if(ambientCars.some(function(o){return o!==car&&o.alpha>0.1&&
      Math.hypot(x-o.x,y-o.y)<38;}))continue; /* no stacked clusters */
    if(G&&G.police.some(function(pol){
      return Math.hypot(x-pol.x,y-pol.y)<AMBIENT_SPAWN_POLICE_MIN;}))continue;
    var cand={edge:e.i,from:from,to:to,t:t*e.len,x:x,y:y,
      heading:Math.atan2(NODES[to].y-NODES[from].y,
        NODES[to].x-NODES[from].x),
      speed:6.5+ambientRand()*4};
    if(!G){fallback=cand;break;}
    /* never spawn solid in the player's forward corridor (P1-B) */
    if(ambientBlocker(cand,G.player).inCorridor)continue;
    /* offscreen band only: ahead beyond the 150m frame edge, or
       far to the side/behind, so fade-in is never seen */
    var dx=x-G.player.x,dy=y-G.player.y;
    var fwd=dx*Math.cos(G.player.heading)+dy*Math.sin(G.player.heading);
    var lat=-dx*Math.sin(G.player.heading)+dy*Math.cos(G.player.heading);
    if(initial&&fwd>=75&&fwd<=145&&Math.abs(lat)<=70){fallback=cand;break;}
    if(fwd>=158&&fwd<=240&&Math.abs(lat)<=90){fallback=cand;break;}
    if(!fallback&&Math.hypot(dx,dy)>=AMBIENT_SPAWN_MIN&&
       Math.hypot(dx,dy)<=290&&(fwd>150||Math.abs(lat)>120||fwd<-155))
      fallback=cand;
  }
  if(!fallback){car.alpha=0;return false;}
  car.edge=fallback.edge;car.from=fallback.from;car.to=fallback.to;
  car.t=fallback.t;car.x=fallback.x;car.y=fallback.y;
  car.heading=fallback.heading;car.speed=fallback.speed;
  car.alpha=initial?1:0;car._laneOff=undefined;car.holding=false;car._holdF=1;car._yieldShift=0;car.yielding=false;
  car._bumpCd=0;car._threadCd=0;car._threadArmed=false;car._freeUntil=0;
  return true;
}
/* ---- contact mechanics: traffic bump, shunt, threading ----
   Geometry is drawn centres (lane offset + pass/yield shift)
   with inset oriented body boxes, so mirrors/shadows and a
   clean pass with room to spare never count as contact. On a
   wide road the pass shifts separate bodies (clean pass); on
   a narrow road / blocked yield they cannot (actual contact). */
function drawnCentre(ent,heading,passShift){
  var v=laneOffsetVec(ent,heading,passShift||0);
  return [ent.x+v[0],ent.y+v[1]];
}
function bodyDims(style,isPolice){
  var m=resolveModel(style,isPolice);
  return {len:ROAD_CAR.carLen*m.len,wid:ROAD_CAR.carWid*m.wid};
}
function bodiesContact(a,ha,da,b,hb,db){
  var axes=[ha,ha+Math.PI/2,hb,hb+Math.PI/2];
  var dx=b[0]-a[0],dy=b[1]-a[1];
  for(var i=0;i<4;i++){
    var ux=Math.cos(axes[i]),uy=Math.sin(axes[i]);
    var ra=(da.len*0.46)*Math.abs(Math.cos(ha-axes[i]))+
           (da.wid*0.43)*Math.abs(Math.sin(ha-axes[i]));
    var rb=(db.len*0.46)*Math.abs(Math.cos(hb-axes[i]))+
           (db.wid*0.43)*Math.abs(Math.sin(hb-axes[i]));
    if(Math.abs(dx*ux+dy*uy)>ra+rb)return false;
  }
  return true;
}
function playerDrawnCentre(){
  return drawnCentre(G.player,G.player.heading,playerPassShift());
}
function trafficContact(car){
  var pc=playerDrawnCentre();
  var cc=drawnCentre(car,car.heading,car._yieldShift||0);
  var pd=bodyDims(currentTheme.player,false);
  var cd=bodyDims(car.style,false);
  var contact=bodiesContact(pc,G.player.heading,pd,cc,car.heading,cd);
  var dx=cc[0]-pc[0],dy=cc[1]-pc[1],p=G.player;
  var fwd=dx*Math.cos(p.heading)+dy*Math.sin(p.heading);
  var lat=-dx*Math.sin(p.heading)+dy*Math.cos(p.heading);
  return {contact:contact,centre:cc,fwd:fwd,lat:lat,
    gap:Math.abs(lat)-(pd.wid+cd.wid)*0.43};
}
function contactTax(slowCap,slowSec,meter){
  /* Predictable tax + anti-chain grace: one contact, one tax.
     Inside grace, further contacts move traffic/police aside
     but never re-tax the player. */
  if(G.time<(G.bumpGraceUntil||0))return false;
  G.bumpGraceUntil=G.time+TUNING.trafficBumpGraceSec;
  if(G.time>=G.slowUntil||slowCap<G.slowCap)G.slowCap=slowCap;
  G.slowUntil=Math.max(G.slowUntil,G.time+slowSec);
  G.player.speed=Math.min(G.player.speed,slowCap);
  G.busted=Math.min(1,G.busted+meter);
  G.shake=Math.max(G.shake||0,0.7);
  return true;
}
function applyTrafficContact(car){
  /* Returns "bump" | "yield" | "thread" | null. */
  if(!G.player||G.phase!=="playing"||car.alpha<0.5)return null;
  var hit=trafficContact(car),p=G.player;
  if(hit.contact){
    car._threadArmed=false;
    /* traffic always frees up: yielded aside + clearing */
    car.clearing=true;car.holding=false;
    car._freeUntil=G.time+1.4;
    car._yieldShift=Math.min(5.8,(car._yieldShift||0)+2.2);
    if(!G.seenNow)return "yield"; /* non-chase: no punishment */
    if(G.time<(car._bumpCd||0))return "yield";
    car._bumpCd=G.time+TUNING.trafficBumpCarCooldownSec;
    if(contactTax(TUNING.trafficBumpSlowCap,
        TUNING.trafficBumpSlowSec,TUNING.trafficBumpMeter)){
      if(!G.sim){toast("Traffic bump!",900);
        G.popups.push({x:p.x,y:p.y,at:G.time,
          text:"BUMP",color:"#fda4af"});}
      beep(140,0.18,"sawtooth",0.06);
      return "bump";
    }
    return "yield"; /* anti-chain grace absorbed it */
  }
  return trackThreading(car,hit);
}
function trackThreading(car,hit){
  /* Clean tight pass during a chase: armed alongside, paid when
     the pass completes with no contact. Points + meter relief.
     No boost, no lane change. */
  var p=G.player;
  if(!G.seenNow||p.speed<TUNING.threadMinSpeed){
    car._threadArmed=false;return null;
  }
  var sameDir=Math.cos(angDiff(car.heading,p.heading))>0.5;
  var tight=hit.gap>=0&&hit.gap<3.6;
  if(Math.abs(hit.fwd)<13&&tight)car._threadArmed=true;
  var done=sameDir?hit.fwd<-11:hit.fwd>11;
  if(car._threadArmed&&done){
    car._threadArmed=false;
    if(G.time<(car._threadCd||0))return null;
    if(G.time<(G.bumpGraceUntil||0))return null;
    car._threadCd=G.time+TUNING.threadCooldownSec;
    G.threadChain=G.time<(G.threadChainUntil||0)?
      Math.min(3,(G.threadChain||0)+1):1;
    G.threadChainUntil=G.time+TUNING.threadChainWindowSec;
    var pts=TUNING.threadPts*G.threadChain;
    G.threading=(G.threading||0)+1;
    G.threadScore=(G.threadScore||0)+pts;
    G.busted=Math.max(0,G.busted-TUNING.threadMeterRelief);
    if(!G.sim){toast("Threaded +"+pts,900,true);
      G.popups.push({x:p.x,y:p.y,at:G.time,
        text:"THREADED +"+pts,color:"#2dd4bf"});}
    beep(1174,0.09,"sine",0.045);
    return "thread";
  }
  if(Math.abs(hit.fwd)>26)car._threadArmed=false;
  return null;
}
function shuntOutcome(pol){
  var p=G.player;if(!p)return null;
  var pc=playerDrawnCentre();
  /* Lane centres, not pass-shifted: policePassShift is visual
     separation only; contact is lane geometry. A squeeze past
     in the same lane clips, an adjacent-lane pass is clean. */
  var cc=drawnCentre(pol,pol.heading,0);
  var pd=bodyDims(currentTheme.player,false);
  var cd=bodyDims(currentTheme.police,true);
  if(!bodiesContact(pc,p.heading,pd,cc,pol.heading,cd))return null;
  var dx=pc[0]-cc[0],dy=pc[1]-cc[1];
  var fwd=dx*Math.cos(pol.heading)+dy*Math.sin(pol.heading);
  var lat=-dx*Math.sin(pol.heading)+dy*Math.cos(pol.heading);
  var align=Math.cos(angDiff(pol.heading,p.heading));
  if(align<-0.35)return "head-on";
  /* Same-direction contact only counts as a shunt when the
     player is alongside/overtaking, never for a cop tailing
     dead astern: that stays the ram's job. */
  if(Math.abs(lat)<2.5||fwd<-11||fwd>11)return null;
  if(p.speed<pol.speed-2)return null;
  if(align>0.45&&fwd<-cd.len*0.10)return "rear-quarter";
  if(fwd>cd.len*0.18)return "head-on";
  return "side";
}
function applyShunt(pol){
  var outcome=shuntOutcome(pol);
  if(!outcome)return false;
  if(G.time<(pol._shuntCd||0))return true;
  pol._shuntCd=G.time+TUNING.shuntCooldownSec;
  var p=G.player;
  if(outcome==="rear-quarter"){
    pol.speed*=0.45;
    pol.shuntSlowUntil=G.time+TUNING.shuntPoliceSlowSec;
    if(!G.sim){toast("Shunted them!",1000,true);
      G.popups.push({x:pol.x,y:pol.y,at:G.time,
        text:"SHUNT",color:"#2dd4bf"});}
    beep(220,0.16,"sawtooth",0.05);
    return true;
  }
  if(outcome==="head-on"&&p.speed>10){
    if(contactTax(TUNING.shuntPlayerSlowCap,
        TUNING.shuntPlayerSlowSec,TUNING.shuntMeter)){
      pol.speed*=0.7;
      if(!G.sim)toast("Head-on!",1000);
      beep(110,0.22,"sawtooth",0.08);
    }
    return true;
  }
  pol.speed*=0.75; /* side: both scrub, no meter tax */
  if(G.time>=(G.bumpGraceUntil||0)){
    G.bumpGraceUntil=G.time+TUNING.trafficBumpGraceSec;
    p.speed=Math.min(p.speed,20);
  }
  return true;
}
function updateAmbient(dt){
  if(!G||!currentMap||!EDGES.length)return;
  var key=currentMap.id+"|"+G.level;
  if(key!==ambientKey){
    ambientKey=key;
    ambientSeed=987654321;
    for(var ci=0;ci<key.length;ci++)
      ambientSeed=(ambientSeed*31+key.charCodeAt(ci))&0x7fffffff;
    ambientCars=[];
    /* Stride the paint/model decks from a seeded offset (P1-B):
       10 cars, 10 distinct civil paints and a model mix, never a
       random run of identical mauve boxes. */
    var paintOff=Math.floor(ambientRand()*AMBIENT_PAINT.length);
    var modelOff=Math.floor(ambientRand()*AMBIENT_MODELS.length);
    for(var i=0;i<AMBIENT_COUNT;i++){
      var paint=AMBIENT_PAINT[(paintOff+i*5)%AMBIENT_PAINT.length];
      var car={model:AMBIENT_MODELS[(modelOff+i*3)%AMBIENT_MODELS.length],
        style:null,alpha:0,x:0,y:0,heading:0,edge:0,from:0,to:0,t:0,
        speed:8,holding:false,_holdF:1};
      car.style={model:car.model,body:paint.body,cabin:paint.cabin,
        roof:paint.roof};
      ambientCars.push(car);
      ambientSpawn(car,true);
    }
  }
  if(dt<=0)return;
  ambientCars.forEach(function(car){
    var e=EDGES[car.edge];
    if(!e){ambientSpawn(car);return;}
    var pDist=Math.hypot(car.x-G.player.x,car.y-G.player.y);
    /* P1-B: fade inside the player's forward corridor / junction
       box, hold (yield) outside it; opposing traffic passes in
       its own lane. Police get the same corridor fade so a
       pursuer never drives through a solid car either. */
    var block=ambientBlocker(car,G.player);
    /* recycle only far offscreen; alpha only ever fades IN */
    if(pDist>AMBIENT_RECYCLE_DIST||block.fwd<AMBIENT_RECYCLE_BEHIND){
      ambientSpawn(car);return;}
    car.alpha+=(1-car.alpha)*Math.min(1,dt*1.6);
    var policeBlock=G.police.map(function(pol){
      return ambientBlocker(car,pol);});
    car.yielding=!!block.pullOver||policeBlock.some(function(b){
      return b.pullOver;});
    car.clearing=!!block.clearJunction||policeBlock.some(function(b){
      return b.clearJunction;});
    var shiftTarget=car.yielding?AMBIENT_PULL_OVER_SHIFT:0;
    if(G.time<(car._freeUntil||0))shiftTarget=Math.max(shiftTarget,5.6);
    [G.player].concat(G.police).forEach(function(who){
      var d=Math.hypot(car.x-who.x,car.y-who.y);
      if(d<20&&Math.abs(angDiff(car.heading,who.heading))<2.45){
        car.clearing=true;
        if(d<14)shiftTarget=Math.max(shiftTarget,5.2);
      }
    });
    car._yieldShift=((car._yieldShift||0)+
      (shiftTarget-(car._yieldShift||0))*Math.min(1,dt*2.2));
    car.holding=!!block.hold;
    car._holdF+=(((car.holding)?0:1)-(car._holdF===undefined?1:car._holdF))*
      Math.min(1,dt*3.2);
    var remain=e.len-car.t;
    var spd=car.speed*(car.clearing?1:(remain<22?0.62:1))*car._holdF*
      (car.yielding?0.45:1)*(car.clearing?3:1);
    /* follow gap: never render interpenetrating another car */
    ambientCars.forEach(function(o){
      if(o===car||o.edge!==car.edge||o.from!==car.from)return;
      var gap=o.t-car.t;
      if(gap>0&&gap<24)spd=Math.min(spd,Math.max(0,(gap-18)*1.2));
    });
    car.t+=spd*dt;
    if(car.t>=e.len){
      var opts=(ADJ[car.to]||[]).filter(function(o){
        return o.edge!==car.edge;});
      if(!opts.length)opts=ADJ[car.to]||[];
      if(!opts.length){ambientSpawn(car);return;}
      var straight=opts.filter(function(o){
        return Math.abs(angDiff(o.bearing,car.heading))<1.25;});
      var pick=(straight.length?straight:opts)[
        Math.floor(ambientRand()*(straight.length?straight.length:opts.length))];
      car.from=car.to;car.to=pick.to;car.edge=pick.edge;car.t=0;
      e=EDGES[car.edge];
    }
    var a=NODES[car.from],b=NODES[car.to];
    var f=e.len?car.t/e.len:0;
    car.x=a.x+(b.x-a.x)*f;car.y=a.y+(b.y-a.y)*f;
    var want=Math.atan2(b.y-a.y,b.x-a.x);
    car.heading+=angDiff(want,car.heading)*Math.min(1,dt*3.2);
    applyTrafficContact(car);
  });
}
/* Player render-shift toward centre line when overtaking
   same-direction traffic that has pulled to the kerb. */
function playerPassShift(){
  if(!G)return 0;
  var best=0;
  ambientCars.forEach(function(car){
    var b=ambientBlocker(car,G.player);
    if(b.pullOver&&b.fwd>-16&&b.fwd<42)
      best=Math.min(best,AMBIENT_PLAYER_PASS_SHIFT*
        Math.max(0,Math.min(1,(42-Math.abs(b.fwd-8))/34)));
  });
  return best;
}
function drawAmbient(sc,mode){
  ambientCars.forEach(function(car){
    if(car.alpha<0.03)return;
    ctx.save();ctx.globalAlpha=car.alpha;
    drawCar(car.x,car.y,car.heading,sc,car.style,false,false,null,mode,
      {ambient:true,ent:car,brake:!!car.holding||!!car.yielding,passShift:car._yieldShift||0});
    ctx.restore();
  });
}
function ambientTrafficState(){
  var cars=ambientCars.map(function(c){
    var sp=(typeof W==="number"&&W>0)?toScreen(c.x,c.y):[0,0];
    var blk=G?ambientBlocker(c,G.player):null;
    return {model:c.model,paint:c.style?c.style.body:null,
      roof:c.style?c.style.roof:null,holding:!!c.holding,
      inCorridor:blk?blk.inCorridor:false,
      fwd:blk?Math.round(blk.fwd):null,lat:blk?Math.round(blk.lat):null,
      dist:G?Math.round(Math.hypot(c.x-G.player.x,c.y-G.player.y)):null,
      alpha:Math.round(c.alpha*100)/100,
      screen:[Math.round(sp[0]),Math.round(sp[1])],
      visible:c.alpha>0.5&&sp[0]>-30&&sp[0]<W+30&&sp[1]>-30&&sp[1]<H+30};
  });
  return {count:ambientCars.length,
    models:ambientCars.map(function(c){return c.model;}),
    minPlayerDist:G&&ambientCars.length?Math.round(Math.min.apply(null,
      ambientCars.map(function(c){
        return Math.hypot(c.x-G.player.x,c.y-G.player.y);}))):null,
    visible:cars.filter(function(c){return c.visible;}).length,
    cars:cars,
    alphas:ambientCars.map(function(c){return Math.round(c.alpha*100)/100;})};
}
function roundRect(x,y,w,h,r){roundRectOn(ctx,x,y,w,h,r);}
/* Off-screen markers: clamped inside the HUD/queue safe area, de-overlapped by
   priority (EXIT > CHASE > SEARCH > BLOCK > patrol), labels kept on screen. */
function drawEdgeMarkers(markers){
  var top=Math.max(132,((G&&G.hudH)||74)+58),bottom=H-118,left=66,right=W-66;
  var toastEl=document.getElementById("toast");
  if(toastEl&&toastEl.classList.contains("on"))top+=46; /* R5: banner vs pills stagger */
  if(bottom<top+44)bottom=top+44;
  if(right<left+44)right=left+44;
  markers.sort(function(a,b){return a.pri-b.pri||(a.dist||0)-(b.dist||0);});
  var placed=[],labelled=0;
  markers.forEach(function(m){
    var s=toScreen(m.x,m.y),px=s[0],py=s[1];
    if(px>36&&px<W-36&&py>top-22&&py<H-64)return; /* on screen already */
    /* Label budget: EXIT + 2 edge threats, words only where the
       direction alone is ambiguous (BLOCK/AHEAD/CUT-OFF/FLANK);
       police/exit markers are icon + distance. */
    if(labelled>=3&&m.pri>0)return;
    if(m.pri===0&&labelled>0&&markers.some(function(q){return q.pri===0&&q!==m&&(q.dist||0)<(m.dist||0);})){
      m.noLabel=true; /* second exit: arrow only, nearest exit labelled */
    }else labelled++;
    var cx=Math.max(left,Math.min(right,px)),cy=Math.max(top,Math.min(bottom,py));
    var onSide=(cx<=left+1||cx>=right-1);
    var cands=[[cx,cy]];
    for(var ring=1;ring<=9;ring++){
      var step=ring*36,vs=ring*28;
      if(onSide)cands.push([cx,cy+vs],[cx,cy-vs],[cx+step,cy],[cx-step,cy],
        [cx+step,cy+vs],[cx-step,cy+vs],[cx+step,cy-vs],[cx-step,cy-vs]);
      else cands.push([cx+step,cy],[cx-step,cy],[cx,cy+vs],[cx,cy-vs],
        [cx+step,cy+vs],[cx-step,cy+vs],[cx+step,cy-vs],[cx-step,cy-vs]);
    }
    var chosen=null;
    for(var ci=0;ci<cands.length&&!chosen;ci++){
      var tx=Math.max(left,Math.min(right,cands[ci][0]));
      var ty=Math.max(top,Math.min(bottom,cands[ci][1]));
      var clash=false;
      for(var pi=0;pi<placed.length;pi++){
        if(Math.abs(placed[pi][0]-tx)<126&&Math.abs(placed[pi][1]-ty)<70){clash=true;break;}
      }
      if(!clash)chosen=[tx,ty];
    }
    if(!chosen)chosen=[cx,cy];
    placed.push(chosen);
    cx=chosen[0];cy=chosen[1];
    ctx.save();ctx.globalAlpha=(m.alpha===undefined?1:m.alpha);
    var ang=Math.atan2(py-cy,px-cx);
    var size=m.size||14;
    if(m.pri===0){ /* backing disc: bearing survives signage clutter */
      ctx.fillStyle="rgba(7,11,18,.9)";
      ctx.beginPath();ctx.arc(cx,cy,size+6,0,7);ctx.fill();
      ctx.strokeStyle=m.color;ctx.lineWidth=1.8;ctx.stroke();
    }
    ctx.save();ctx.translate(cx,cy);
    ctx.save();ctx.rotate(ang);
    ctx.beginPath();
    if(m.shape==="diamond"){
      ctx.moveTo(size,0);ctx.lineTo(0,-size*0.72);
      ctx.lineTo(-size,0);ctx.lineTo(0,size*0.72);ctx.closePath();
    }else if(m.shape==="tick"){
      /* directional chevron tick for flank/interceptor arrivals */
      ctx.moveTo(size,0);ctx.lineTo(-size*0.7,-size*0.85);
      ctx.lineTo(-size*0.25,0);ctx.lineTo(-size*0.7,size*0.85);
      ctx.closePath();
    }else{
      ctx.moveTo(size,0);ctx.lineTo(-size*0.55,-size*0.62);
      ctx.lineTo(-size*0.22,0);ctx.lineTo(-size*0.55,size*0.62);ctx.closePath();
    }
    if(m.hollow){
      ctx.fillStyle="rgba(10,16,27,.72)";ctx.fill();
      ctx.strokeStyle=m.color;ctx.lineWidth=2.4;ctx.stroke();
    }else{
      ctx.fillStyle=m.color;ctx.fill();
      ctx.strokeStyle="rgba(0,0,0,.55)";ctx.lineWidth=1.6;ctx.stroke();
    }
    ctx.restore();
    if(m.badge){
      ctx.fillStyle="#fff";ctx.font="900 12px system-ui";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText(m.badge,0,-size-7);
    }
    ctx.restore();
    if(m.noLabel){ctx.restore();return;}
    /* label pill, clamped so the whole label stays on screen */
    var txt=m.iconOnly?Math.round(m.dist)+"m":
      (m.noDist?m.label:m.label+" "+Math.round(m.dist)+"m");
    ctx.font="800 12px system-ui";
    var tw=ctx.measureText(txt).width,pw=tw+18,ph=22;
    var lx=Math.max(pw/2+4,Math.min(W-pw/2-4,cx));
    var ly=Math.max(top+18,Math.min(H-56,cy+26));
    ctx.fillStyle="rgba(7,11,18,.9)";
    roundRect(lx-pw/2,ly-ph/2,pw,ph,10);ctx.fill();
    ctx.strokeStyle=m.color;ctx.lineWidth=1.5;
    roundRect(lx-pw/2,ly-ph/2,pw,ph,10);ctx.stroke();
    ctx.fillStyle="#fff";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(txt,lx,ly+0.5);
    ctx.restore();
  });
}

/* ---- real-OSM detail layer (map.details, baked by osm-to-map.py) ----
   Buildings/POIs/signals/lamps/trees/parks/water are real OpenStreetMap
   data. Where OSM is sparse (lamps/trees in both shipped cities),
   deterministic procedural fill along roads tops it up — the docs say
   which is which; nothing procedural is presented as surveyed.
   Static detail is pre-rendered once per map+theme to two offscreen
   layers (ground under roads, lamps/trees/signs above roads, both
   under cones/cars) so the chase stays at 60fps and readable. */
var detailCache=null,detailBuildScheduled=false,
  detailCacheAlleyCount=0;
/* Chunked bake (council P0: menu freeze): buildDetailLayersGen is a
   generator with slice boundaries between bake sections; the driver
   runs <=8ms slices between frames so menu/start never block on one
   long task. detailCache swaps in whole when done; until then the
   fallback roads/blocks render. Switching city cancels the job and
   frees its partial canvases. bakeStats is the fps/bake instrument
   evidence reads via __SLIPLINE__.perf. */
/* Unified bake driver + metrics (perf round-02). One driver for the
   detail bake, Seattle backdrop and all 13 city backdrops, so slice
   numbers mean the same thing in every city (round-01 mixed
   whole-slice ms for detail/Seattle/Toronto with single-step ms for
   the other 12 under one maxSliceMs name, and a yield label could be
   the generator's return object). Definitions:
   - step: one gen.next() call, i.e. the work between two yields.
     Most yields name the NEXT section (yield "noise tile";
     noiseTile(...)), so maxStepLabel is "prevYield -> yield".
   - slice: one driver tick, steps until the budget is spent.
     maxSliceLabel is the last yield reached in the worst slice.
   Labels are strings or null, never objects. slice/step p95 are
   computed once when the bake finishes. */
function newBakeStats(extra){
  var s={slices:0,steps:0,maxSliceMs:0,maxSliceLabel:null,
    maxStepMs:0,maxStepLabel:null,sliceP50Ms:0,sliceP95Ms:0,
    stepP50Ms:0,stepP95Ms:0,
    totalMs:0,wallMs:0,done:false,mb:0,
    _sliceTimes:[],_stepTimes:[]};
  if(extra)for(var k in extra)s[k]=extra[k];
  return s;
}
function bakeQuantile(times,f){
  if(!times.length)return 0;
  var a=times.slice().sort(function(u,v){return u-v;});
  return a[Math.min(a.length-1,Math.floor(f*a.length))];
}
function bakeSnapshot(s){
  function r1(v){return Math.round((v||0)*10)/10;}
  return {slices:s.slices,steps:s.steps,
    maxSliceMs:r1(s.maxSliceMs),
    maxSliceLabel:typeof s.maxSliceLabel==="string"?
      s.maxSliceLabel:null,
    maxLabel:typeof s.maxSliceLabel==="string"?s.maxSliceLabel:null,
    maxStepMs:r1(s.maxStepMs),
    maxStepLabel:typeof s.maxStepLabel==="string"?s.maxStepLabel:null,
    sliceP50Ms:r1(s.sliceP50Ms),sliceP95Ms:r1(s.sliceP95Ms),
    stepP50Ms:r1(s.stepP50Ms),stepP95Ms:r1(s.stepP95Ms),
    totalMs:Math.round(s.totalMs||0),wallMs:Math.round(s.wallMs||0),
    done:!!s.done,mb:s.mb||0};
}
function runBakeJob(job,stats,opts){
  if(!job.t0)job.t0=performance.now();
  function slice(){
    if(job.cancelled||!opts.isCurrent())return;
    var t0=performance.now();
    try{
      var r;
      do{
        var s0=performance.now();
        r=job.gen.next();
        var stepMs=performance.now()-s0;
        stats.steps++;stats._stepTimes.push(stepMs);
        var label=typeof r.value==="string"?r.value:null;
        if(stepMs>stats.maxStepMs){stats.maxStepMs=stepMs;
          stats.maxStepLabel=(job.lastLabel||"(start)")+" -> "+
            (label||"(done)");}
        if(label)job.lastLabel=label;
      }while(!r.done&&performance.now()-t0<opts.budgetMs);
      var ms=performance.now()-t0;
      stats.slices++;stats.totalMs+=ms;stats._sliceTimes.push(ms);
      if(ms>stats.maxSliceMs){stats.maxSliceMs=ms;
        stats.maxSliceLabel=job.lastLabel||null;}
      if(r.done){
        stats.done=true;stats.wallMs=performance.now()-job.t0;
        stats.sliceP50Ms=bakeQuantile(stats._sliceTimes,0.5);
        stats.sliceP95Ms=bakeQuantile(stats._sliceTimes,0.95);
        stats.stepP50Ms=bakeQuantile(stats._stepTimes,0.5);
        stats.stepP95Ms=bakeQuantile(stats._stepTimes,0.95);
        if(opts.onDone)opts.onDone();
        return;
      }
    }catch(e){if(opts.onError)opts.onError(e);return;}
    /* setTimeout slices: rAF starved the bake at low fps; a 0ms
       timer still yields to paint between slices. */
    if(typeof setTimeout!=="undefined")setTimeout(slice,0);
  }
  if(opts.startSync)slice();
  else if(typeof setTimeout!=="undefined")setTimeout(slice,0);
}
var bakeJob=null,bakeStats=newBakeStats({city:null,canvasMB:0,
  freedMB:0,switches:0});
/* Canvas budget (ASSETS section 15): <=64MB total resident decoded
   RGBA (w*h*4): detail layers + Seattle backdrop + noise tiles +
   building composites (incl. crossfade prev). detailCanvasMB is the
   detail-layer share; canvasBreakdownMB is the measured total perf
   evidence reads. Council measured ~110MB when only detail counted. */
var CANVAS_BUDGET_MB=64;
function canvasMBOf(c){return c?c.width*c.height*4/1048576:0;}
function detailCanvasMB(){
  if(!detailCache)return 0;
  var bytes=["ground","street","buildings","top","base"].reduce(
    function(a,k2){return a+canvasMBOf(detailCache[k2])*1048576;},0);
  return Math.round(bytes/104857.6)/10;
}
function compositeCanvasMB(){
  if(!detailCache)return 0;
  var bytes=0;
  ["extrude","filler"].forEach(function(k2){
    (detailCache[k2]||[]).forEach(function(en){
      if(en.cache){bytes+=en.cache.px*4;
        if(en.cache.prev)bytes+=en.cache.prev.px*4;}});});
  return Math.round(bytes/104857.6)/10;
}
function noiseCanvasMB(){
  var mb=0;
  if(typeof noiseTiles!=="undefined")
    for(var k2 in noiseTiles)mb+=canvasMBOf(noiseTiles[k2]);
  return Math.round(mb*10)/10;
}
/* Every city's backdrop plate, not just Seattle's: the old
   accounting reported backdropMB 0 for 13 cities and hid the DOM
   canvases + sprites, under-reporting resident canvas by ~8MB
   (perf round-01 census). totalMB is now the true resident sum
   the <=64MB budget is checked against. */
function backdropCanvasMB(){
  var backs=[typeof seaBackdrop!=="undefined"?seaBackdrop:null,
    typeof torBackdrop!=="undefined"?torBackdrop:null,
    typeof mumBackdrop!=="undefined"?mumBackdrop:null,
    typeof delBackdrop!=="undefined"?delBackdrop:null,
    typeof benBackdrop!=="undefined"?benBackdrop:null,
    typeof cheBackdrop!=="undefined"?cheBackdrop:null,
    typeof lvBackdrop!=="undefined"?lvBackdrop:null,
    typeof lonBackdrop!=="undefined"?lonBackdrop:null,
    typeof nycBackdrop!=="undefined"?nycBackdrop:null,
    typeof tokBackdrop!=="undefined"?tokBackdrop:null,
    typeof parBackdrop!=="undefined"?parBackdrop:null,
    typeof sydBackdrop!=="undefined"?sydBackdrop:null,
    typeof dubBackdrop!=="undefined"?dubBackdrop:null,
    typeof ponBackdrop!=="undefined"?ponBackdrop:null];
  var mb=0;
  backs.forEach(function(bd){if(bd&&bd.canvas)mb+=canvasMBOf(bd.canvas);});
  return Math.round(mb*10)/10;
}
function spriteCanvasMB(){
  var mb=0;
  if(typeof GFX!=="undefined"){
    for(var k2 in GFX.sprites)mb+=canvasMBOf(GFX.sprites[k2]);
    for(var k3 in GFX.tints)mb+=canvasMBOf(GFX.tints[k3]);
  }
  if(typeof carShadowCache!=="undefined")
    for(var k4 in carShadowCache){
      var sp=carShadowCache[k4];
      mb+=canvasMBOf(sp&&(sp.cv||sp));}
  return Math.round(mb*10)/10;
}
function domCanvasMB(){
  var mb=0;
  if(typeof document!=="undefined"&&document.querySelectorAll)
    document.querySelectorAll("canvas").forEach(function(c){
      mb+=canvasMBOf(c);});
  return Math.round(mb*10)/10;
}
function canvasBreakdownMB(){
  var detail=detailCanvasMB(),backdrop=backdropCanvasMB(),
      noise=noiseCanvasMB(),composites=compositeCanvasMB(),
      sprites=spriteCanvasMB(),dom=domCanvasMB();
  return {detailMB:detail,backdropMB:backdrop,noiseMB:noise,
    compositesMB:composites,spritesMB:sprites,domMB:dom,
    totalMB:Math.round((detail+backdrop+noise+composites+
      sprites+dom)*10)/10,
    budgetMB:CANVAS_BUDGET_MB};
}
function freeCanvas(c){
  if(c&&typeof c==="object"&&"width" in c&&"height" in c&&
     typeof c.getContext==="function"){c.width=0;c.height=0;}
}
function freeDetailCache(){
  var freed=detailCanvasMB();
  if(bakeJob){bakeJob.cancelled=true;
    (bakeJob.canvases||[]).forEach(function(c){
      freed+=c.width*c.height*4/1048576;freeCanvas(c);});
    bakeJob=null;}
  if(freed>0){bakeStats.freedMB=Math.round(
    ((bakeStats.freedMB||0)+freed)*10)/10;bakeStats.switches++;}
  if(!detailCache)return;
  ["ground","street","buildings","top","base"].forEach(function(k){
    freeCanvas(detailCache[k]);});
  ["extrude","filler"].forEach(function(k){
    (detailCache[k]||[]).forEach(function(en){
      if(en.cache){freeCanvas(en.cache.cv);
        if(en.cache.prev)freeCanvas(en.cache.prev.cv);
        en.cache=null;}});});
  detailCache=null;
}
function buildDetailLayers(){
  var d=currentMap&&currentMap.details;
  if(!d)return null;
  var key=currentMap.id+"|"+(currentTheme?currentTheme.id:"");
  if(detailCache&&detailCache.key===key)return detailCache;
  if(bakeJob&&bakeJob.key===key)return null; /* already baking */
  if(bakeJob)freeDetailCache(); /* stale city job: cancel + free */
  var job={key:key,gen:buildDetailLayersGen(),canvases:[],
    cancelled:false,t0:performance.now()};
  bakeJob=job;
  bakeStats=newBakeStats({city:currentMap.id,canvasMB:0,
    freedMB:bakeStats.freedMB||0,switches:bakeStats.switches||0});
  runBakeJob(job,bakeStats,{budgetMs:4,
    isCurrent:function(){return bakeJob===job;},
    onDone:function(){bakeJob=null;
      if(detailCache){detailCache.born=performance.now();
        bakeStats.canvasMB=detailCanvasMB();}},
    onError:function(){bakeJob=null;}});
  return null;
}
function scheduleDetailBuild(){
  if(detailBuildScheduled||typeof setTimeout==="undefined")return;
  detailBuildScheduled=true;
  setTimeout(function(){detailBuildScheduled=false;
    try{buildDetailLayers();}catch(e){}},40);
}
/* ---- R4 material pass: procedural value-noise texture ----
   Tileable multi-octave value noise, baked once per seed and drawn
   with overlay blending over roofs/ground/water/fabric. This is the
   satellite read: large tonal mottling + fine grain, no imagery. */
var noiseTiles={},noiseTileScratch=null;
function* noiseTileGen(seed,amp){
  var key=seed+"|"+amp;
  if(noiseTiles[key])return noiseTiles[key];
  var N=256,c=document.createElement("canvas");c.width=N;c.height=N;
  var tc=c.getContext("2d"),img=tc.createImageData(N,N);
  function lattice(gx,gy,per){
    var h=Math.sin(((gx%per)+per)%per*127.1+(((gy%per)+per)%per)*311.7+seed*74.7)*43758.5453;
    return h-Math.floor(h);
  }
  var oct=[[4,0.34],[8,0.26],[16,0.2],[32,0.12],[64,0.08]];
  /* precompute lattice grids: sin() per pixel per octave was the
     bake-time regression; grids are tiny and tile by construction */
  var grids=oct.map(function(o){
    var per=o[0],grid=[];
    for(var gy=0;gy<per;gy++)for(var gx=0;gx<per;gx++)
      grid.push(lattice(gx,gy,per));
    return grid;
  });
  /* Exact-output speed-up (perf round-01: one tile was the worst
     bake slice): per octave, the x-lerp of each lattice row is
     identical for every pixel row sharing iy, so cache top/bot
     rows per octave in reused scratch buffers (no per-tile
     allocation churn) with the SAME float expressions, combined
     with the same ty lerp. Pixels are bit-identical. */
  if(!noiseTileScratch){
    noiseTileScratch=oct.map(function(o){
      var per=o[0],ixOf=new Int16Array(N),txOf=new Float64Array(N);
      for(var x=0;x<N;x++){
        var fx=x/N*per,ix=Math.floor(fx),tx=fx-ix;
        ixOf[x]=ix;txOf[x]=tx*tx*(3-2*tx);
      }
      return {per:per,ixOf:ixOf,txOf:txOf,iy:-1,
        top:new Float64Array(N),bot:new Float64Array(N)};
    });
  }
  var data=img.data;
  for(var y=0;y<N;y++){
    if(y&&y%32===0)yield "noise tile rows"; /* blockers-perf: the
      256x256 pixel loop was one coarse bake step; 32-row slices
      keep step work bounded, pixels bit-identical */
    for(var oi=0;oi<oct.length;oi++){
      var sc2=noiseTileScratch[oi],per2=sc2.per,grid=grids[oi];
      var fy=y/N*per2,iy=Math.floor(fy),ty=fy-iy;
      sc2.ty=ty*ty*(3-2*ty);sc2.w=oct[oi][1];
      if(sc2.iy!==iy){
        sc2.iy=iy;
        var r0=(iy%per2)*per2,r1=((iy+1)%per2)*per2;
        for(var x2=0;x2<N;x2++){
          var ix2=sc2.ixOf[x2],tx2=sc2.txOf[x2];
          var a=grid[r0+(ix2%per2)],b=grid[r0+((ix2+1)%per2)];
          var cc=grid[r1+(ix2%per2)],dd=grid[r1+((ix2+1)%per2)];
          sc2.top[x2]=a+(b-a)*tx2;sc2.bot[x2]=cc+(dd-cc)*tx2;
        }
      }
    }
    for(var x3=0;x3<N;x3++){
      var v=0;
      for(var o2=0;o2<noiseTileScratch.length;o2++){
        var oy=noiseTileScratch[o2],top2=oy.top[x3];
        v+=oy.w*(top2+(oy.bot[x3]-top2)*oy.ty);
      }
      var g=Math.max(0,Math.min(255,Math.round(128+(v-0.5)*2*amp)));
      var idx=(y*N+x3)*4;
      data[idx]=g;data[idx+1]=g;data[idx+2]=g;data[idx+3]=255;
    }
  }
  noiseTileScratch.forEach(function(sc3){sc3.iy=-1;});
  tc.putImageData(img,0,0);
  noiseTiles[key]=c;
  /* budget: cap resident noise tiles (each 256x256 = 0.25MB) */
  var keys=Object.keys(noiseTiles);
  while(keys.length>14){var old=keys.shift();
    freeCanvas(noiseTiles[old]);delete noiseTiles[old];}
  return c;
}
/* Sync drain for non-generator callers (noiseOverlay): tiles are
   normally pre-baked by the bake generators, so this rarely runs. */
function noiseTile(seed,amp){
  var gen=noiseTileGen(seed,amp),r;
  do{r=gen.next();}while(!r.done);
  return r.value;
}
/* Draw noise over rect (user coords, k px per metre) at tileM metre
   tiles, world-aligned plus a per-surface offset so neighbours never
   share a phase. Caller clips when the surface is not a rectangle. */
function noiseOverlay(c,x,y,w,h,tileM,k,seed,amp,alpha,offX,offY){
  var tile=noiseTile(seed,amp),tw=Math.max(8,tileM*k);
  var ox=x-(((x+(offX||0)*k)%tw)+tw)%tw;
  var oy=y-(((y+(offY||0)*k)%tw)+tw)%tw;
  /* source-over grey noise at scaled alpha reads as overlay
     mottling and bakes far cheaper than overlay compositing on
     multi-megapixel canvases (measured, round 04) */
  c.save();c.globalAlpha=alpha*0.42;
  c.beginPath();c.rect(x,y,w,h);c.clip();
  for(var tx=ox;tx<x+w;tx+=tw)for(var ty=oy;ty<y+h;ty+=tw)
    c.drawImage(tile,tx,ty,tw+1,tw+1);
  c.restore();
}
/* Pike Place Market as form (R4 P1-3): five blocks split by cross
   aisles, three longitudinal volumes (west arcade, gabled ridge hall
   with raised monitors, east arcade), jogged sign segments with a
   clock, striped awnings, exhaust stacks, crowd dots in the aisles.
   Identity must survive deleting the words. Local coords: x along
   the market (-84..84m), y across (-25..25m, +y = 1st Ave side);
   caller translates/rotates, k = px per metre. */
/* Whole-canvas grain in horizontal bands, one bake slice each:
   a single overlay over a multi-megapixel canvas was a >50ms slice.
   Bands share offX/offY so the tile phase is seamless. */
function* noiseOverlayBands(c,x,y,w,h,tileM,k,seed,amp,alpha,offX,offY){
  /* Blockers-perf: 108 fixed bands were far thinner than one noise
     tile (band ~8-26px vs tile 90-180px), so every band redrew the
     same tile row clipped: ~5x drawImage overdraw in every bake.
     One tile row per band keeps each step a bounded raster strip
     with no redundant rows. Same pixels: bands tile the rect and
     share offX/offY phase. */
  var tw=Math.max(8,tileM*k);
  var bands=Math.max(12,Math.min(72,Math.ceil(h/tw))),bh=h/bands;
  for(var i=0;i<bands;i++){
    yield "grain band "+tileM;
    noiseOverlay(c,x,y+i*bh,w,bh+1,tileM,k,seed,amp,alpha,offX,offY);
  }
}
function drawPikeMarket(c,k,noClock){ /* R7 P2-4: backdrop copy carries no clock (double-clock peek) */
  function R(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x*k,y*k,w*k,h*k);}
  var blocks=[[-84,-58],[-54,-20],[-16,20],[24,56],[60,84]];
  var eastJog=[25,23.6,25.4,24.2,25];
  var westJog=[-25,-24,-25.4,-24.4,-25];
  R(-84+2.5,-25+3.5,168,50,"rgba(0,0,0,.5)"); /* ground shadow */
  [[-58,-54],[-20,-16],[20,24],[56,60]].forEach(function(gap){
    R(gap[0],-26,gap[1]-gap[0],52,"#2e2a26");
    for(var st=0;st<6;st++)
      R(gap[0]+0.4,-22+st*8,gap[1]-gap[0]-0.8,0.7,"rgba(220,205,180,.16)");
    for(var pd=0;pd<7;pd++){ /* crowd in the aisle */
      var ph=detailHash(gap[0]*3+pd*17,pd*7);
      c.fillStyle=["rgba(216,190,160,.85)","rgba(150,170,200,.85)",
        "rgba(190,120,110,.85)","rgba(170,200,170,.85)"][pd%4];
      c.beginPath();
      c.arc((gap[0]+1+ph*2.4)*k,(-20+ph*40)*k,Math.max(1,0.75*k),0,7);
      c.fill();
    }
  });
  blocks.forEach(function(bl,bi){
    var x0=bl[0],x1=bl[1],bw=x1-x0,bh2=detailHash(bi*23,5);
    var tone=["#5d4a38","#66523e","#594636","#614e3c","#574638"][bi];
    R(x0,westJog[bi],bw,16.5,tone); /* west arcade */
    R(x0,westJog[bi],bw,3.2,"rgba(255,222,185,.10)");
    R(x0,-11.5,bw,2.6,"rgba(0,0,0,.30)"); /* valley shadow */
    for(var sk=0;sk<Math.floor(bw/11);sk++){
      var sh=detailHash(bi*31+sk*13,9);
      if(sh<0.25)continue;
      var sx=x0+4+sk*11+sh*4;
      R(sx+0.5,-19.5+0.7,4.6,5.2,"rgba(0,0,0,.4)");
      R(sx,-19.5,4.6,5.2,sh>0.65?"rgba(170,205,232,.42)":"rgba(105,132,155,.34)");
      R(sx,-19.5,4.6,1.1,"rgba(235,246,255,.35)");
    }
    R(x0,-9.5,bw,9.5,"#6e5844"); /* ridge hall west slope */
    R(x0,0,bw,9.5,"#4c3d2f");    /* east slope, in shade */
    for(var seam=4;seam<bw-2;seam+=6.5){
      R(x0+seam,-9.5,0.45,19,"rgba(20,14,8,.28)");
      R(x0+seam+0.5,-9.5,0.35,19,"rgba(255,226,190,.10)");
    }
    R(x0,-0.55,bw,1.1,"rgba(255,232,200,.5)"); /* ridge cap */
    R(x0,0.55,bw,0.8,"rgba(0,0,0,.35)");
    var mx=x0+5+bh2*6; /* raised ridge monitors, irregular */
    while(mx<x1-9){
      var mw=5+detailHash(mx,bi)*6;
      R(mx+0.6,-3.4+0.8,mw,6.8,"rgba(0,0,0,.42)");
      R(mx,-3.4,mw,3.4,"#7d6a54");
      R(mx,0,mw,3.4,"#5c4c3a");
      R(mx+0.7,-2.6,mw-1.4,2.0,"rgba(175,212,238,.4)");
      R(mx,-0.4,mw,0.8,"rgba(255,236,205,.55)");
      mx+=mw+4+detailHash(bi,mx)*7;
    }
    R(x0,9.5,bw,eastJog[bi]-9.5,tone); /* east arcade */
    R(x0,9.5,bw,2.4,"rgba(0,0,0,.32)");
    R(x0,eastJog[bi]-1.6,bw,1.6,"rgba(255,224,190,.14)");
    for(var vt=0;vt<2;vt++){ /* exhaust stacks */
      var vh=detailHash(bi*17+vt*29,3);
      if(vh<0.3)continue;
      var vx=x0+6+vh*(bw-14);
      c.fillStyle="rgba(0,0,0,.45)";
      c.beginPath();c.arc((vx+0.7)*k,(14.5+0.9)*k,2.1*k,0,7);c.fill();
      c.fillStyle="#8a7c68";
      c.beginPath();c.arc(vx*k,14.5*k,2.1*k,0,7);c.fill();
      c.fillStyle="#4a4034";
      c.beginPath();c.arc(vx*k,14.5*k,1.15*k,0,7);c.fill();
    }
    R(x0,westJog[bi],1.1,eastJog[bi]-westJog[bi],"rgba(255,220,180,.13)");
    R(x1-1.1,westJog[bi],1.1,eastJog[bi]-westJog[bi],"rgba(0,0,0,.3)");
  });
  c.save();c.beginPath();c.rect(-84*k,-26*k,168*k,52*k);c.clip();
  noiseOverlay(c,-84*k,-26*k,168*k,52*k,74,k,7,52,0.5,13,7);
  noiseOverlay(c,-84*k,-26*k,168*k,52*k,27,k,8,44,0.34,5,19);
  c.restore();
  /* sign: three jogged segments following the east edge, letters on
     the centre segment only, clock disc at the south end */
  [[-60,-31,19.4],[-27,29,20.6],[33,61,19.7]].forEach(function(sg,si){
    R(sg[0]+0.6,sg[2]+0.8,sg[1]-sg[0],4.7,"rgba(0,0,0,.45)");
    R(sg[0],sg[2]-0.7,sg[1]-sg[0],6.1,"rgba(255,92,64,.15)");
    R(sg[0],sg[2],sg[1]-sg[0],4.7,si===1?"#c03c2a":"#a83424");
    R(sg[0],sg[2],sg[1]-sg[0],0.9,"rgba(255,210,190,.4)");
    for(var bulb=sg[0]+2;bulb<sg[1]-1;bulb+=4.2){
      c.fillStyle="rgba(255,226,170,.9)";
      c.beginPath();c.arc(bulb*k,(sg[2]+4.1)*k,Math.max(0.8,0.42*k),0,7);c.fill();
    }
  });
  c.fillStyle="rgba(255,238,226,.96)";
  c.font="900 "+(4.3*k)+"px system-ui";
  c.textAlign="center";c.textBaseline="middle";
  c.fillText("P I K E  P L A C E  M A R K E T",1*k,22.95*k);
  if(!noClock){ /* the clock, detail layer only */
  c.fillStyle="rgba(0,0,0,.45)";
  c.beginPath();c.arc(-56.5*k,22.6*k,3.5*k,0,7);c.fill(); /* R7 P2-4: clock inset from frame edge */
  c.fillStyle="#e8e2d4";
  c.beginPath();c.arc(-57.2*k,21.9*k,3.5*k,0,7);c.fill();
  c.strokeStyle="#7a2a1e";c.lineWidth=Math.max(1,0.7*k);
  c.beginPath();c.arc(-57.2*k,21.9*k,3.5*k,0,7);c.stroke();
  c.strokeStyle="#2a2420";c.lineWidth=Math.max(1,0.55*k);c.lineCap="round";
  c.beginPath();
  c.moveTo(-57.2*k,21.9*k);c.lineTo(-57.2*k,19.6*k);
  c.moveTo(-57.2*k,21.9*k);c.lineTo(-55.6*k,22.7*k);c.stroke();
  }
  blocks.forEach(function(bl,bi){ /* striped awnings */
    for(var aw=bl[0]+1;aw<bl[1]-6;aw+=7.4){
      var ah=detailHash(aw*1.7,bi);
      for(var stripe=0;stripe<3;stripe++)
        R(aw+stripe*2.2,eastJog[bi]+0.4,2.2,4.4,
          stripe%2?"rgba(178,168,150,.88)":
            (ah>0.5?"rgba(38,74,56,.9)":"rgba(104,56,48,.88)"));
      R(aw,eastJog[bi]+4.4,6.6,0.7,"rgba(0,0,0,.35)");
      if(ah>0.45)for(var ws=0;ws<3;ws++)
        R(aw+ws*2.2,westJog[bi]-4.6,2.2,4.2,
          ws%2?"rgba(170,162,146,.85)":"rgba(40,74,56,.9)");
    }
  });
  c.fillStyle="rgba(255,222,165,.85)"; /* string lights */
  for(var sl=-80;sl<82;sl+=5.2){
    if(detailHash(sl,4)<0.18)continue;
    c.beginPath();c.arc(sl*k,30.6*k,Math.max(0.8,0.5*k),0,7);c.fill();
  }
}
/* Finger pier as form (R4 P1-4): weathered timber deck with plank
   joints and fenders, shed set back from the deck edge with a gabled
   roof, or an open working deck; boats fully formed alongside.
   Local coords: x 0..len out into the water, y across the deck.
   k = px per metre (1 when the caller already scaled by view). */
function drawPier(c,len,wid,ph,k,detail){
  function R(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x*k,y*k,w*k,h*k);}
  var hw=wid/2;
  [-1,1].forEach(function(sd){ /* light falloff + reflections */
    var eg=c.createLinearGradient(0,(sd*hw)*k,0,(sd*(hw+13))*k);
    eg.addColorStop(0,"rgba(255,208,140,.16)");
    eg.addColorStop(1,"rgba(255,208,140,0)");
    c.fillStyle=eg;
    c.fillRect(0,Math.min(sd*hw,sd*(hw+13))*k,len*k,13*k);
    c.strokeStyle="rgba(255,214,150,.16)";c.lineWidth=Math.max(1,0.55*k);
    c.lineCap="round";
    for(var rs=0;rs<9;rs++){
      var rh=detailHash(ph*91+rs*17,sd*7);
      if(rh<0.3)continue;
      var rx=4+rh*(len-12),ry=sd*(hw+2.5+rh*7);
      c.beginPath();c.moveTo(rx*k,ry*k);
      c.lineTo((rx+3+rh*6)*k,(ry+sd*0.8)*k);c.stroke();
    }
  });
  R(2.2,-hw+3,len,wid,"rgba(2,10,20,.5)");
  R(0,-hw,len,wid,ph>0.5?"#4e4a42":"#554e40"); /* weathered deck */
  for(var band=0;band<7;band++){
    var bh3=detailHash(ph*57+band*13,band);
    R(0,-hw+band*wid/7,len,wid/7,
      bh3>0.5?"rgba(255,240,214,.05)":"rgba(0,0,0,.09)");
  }
  c.strokeStyle="rgba(16,14,10,.4)";c.lineWidth=Math.max(1,0.4*k);
  c.beginPath();
  for(var pl=-hw+2.2;pl<hw-1;pl+=2.2){c.moveTo(0,pl*k);c.lineTo(len*k,pl*k);}
  c.stroke();
  c.strokeStyle="rgba(16,14,10,.3)";
  c.beginPath();
  for(var jt=6;jt<len-3;jt+=9.5){
    var joff=(Math.floor(jt/9.5)%2)*wid/3;
    c.moveTo(jt*k,(-hw+joff)*k);c.lineTo(jt*k,(-hw+joff+wid/3)*k);
  }
  c.stroke();
  c.save();c.beginPath();c.rect(0,-hw*k,len*k,wid*k);c.clip();
  noiseOverlay(c,0,-hw*k,len*k,wid*k,58,k,11,50,0.42,ph*40,3);
  c.restore();
  for(var fd=3;fd<len-2;fd+=6.8){ /* fenders, tires, bollards */
    [-1,1].forEach(function(sd){
      R(fd-1.1,sd>0?hw-0.4:-hw-1.5,2.2,1.9,"rgba(14,16,18,.92)");
      c.strokeStyle="rgba(30,34,38,.95)";c.lineWidth=Math.max(1,0.8*k);
      c.beginPath();c.arc((fd+2.6)*k,(sd*(hw+0.9))*k,1.25*k,0,7);c.stroke();
      c.fillStyle="#2c3138";
      c.beginPath();c.arc(fd*k,(sd*(hw-1.7))*k,0.85*k,0,7);c.fill();
      c.fillStyle="rgba(210,225,240,.5)";
      c.beginPath();c.arc(fd*k,(sd*(hw-1.7))*k,0.4*k,0,7);c.fill();
    });
  }
  if(ph>0.16&&ph<0.86){ /* shed set back from deck edge */
    var sx0=7+ph*4,sx1=len-6-detailHash(ph,3)*5;
    var sw=wid-11.5,shw=sw/2;
    R(sx0+1.8,-shw+2.4,sx1-sx0,sw,"rgba(0,0,0,.45)");
    R(sx0,-shw,sx1-sx0,shw,ph>0.5?"#71685c":"#646e78");
    R(sx0,0,sx1-sx0,shw,ph>0.5?"#574f44":"#4c565f");
    for(var sm=sx0+4;sm<sx1-2;sm+=5.4){
      R(sm,-shw,0.4,sw,"rgba(18,22,28,.3)");
      R(sm+0.45,-shw,0.3,sw,"rgba(235,244,252,.09)");
    }
    R(sx0,-0.5,sx1-sx0,1,"rgba(240,248,255,.4)");
    var mx2=sx0+6; /* raised skylight monitors */
    while(mx2<sx1-10){
      var mw2=5.5+detailHash(mx2,ph*9)*5;
      R(mx2+0.5,-2.9+0.7,mw2,5.8,"rgba(0,0,0,.4)");
      R(mx2,-2.9,mw2,2.9,"rgba(168,204,232,.34)");
      R(mx2,0,mw2,2.9,"rgba(110,140,168,.3)");
      R(mx2,-0.35,mw2,0.7,"rgba(240,248,255,.5)");
      mx2+=mw2+5+detailHash(ph,mx2)*6;
    }
    for(var dr=0;dr<4;dr++){
      var dx2=sx0+5+dr*(sx1-sx0-12)/3;
      R(dx2,shw-0.4,5.4,1.6,"rgba(16,20,26,.85)");
      R(dx2,-shw-1.2,5.4,1.6,"rgba(16,20,26,.7)");
    }
    c.save();c.beginPath();c.rect(sx0*k,-shw*k,(sx1-sx0)*k,sw*k);c.clip();
    noiseOverlay(c,sx0*k,-shw*k,(sx1-sx0)*k,sw*k,52,k,12,46,0.4,ph*30,9);
    c.restore();
  }else{ /* open working deck: container stacks */
    var cols=["#7a4a3a","#3a5a72","#5a6e46","#8a6a3a","#6e4a5a"];
    for(var cn=0;cn<5;cn++){
      var ch4=detailHash(ph*71+cn*19,cn);
      if(ch4<0.22)continue;
      var cx2=8+cn*(len-20)/4,cy2=(ch4-0.5)*(wid-16);
      R(cx2+1.2,cy2-4+1.6,12.2,8,"rgba(0,0,0,.45)");
      R(cx2,cy2-4,12.2,8,cols[Math.floor(ch4*97)%5]);
      R(cx2,cy2-4,12.2,1.6,"rgba(255,255,255,.14)");
      for(var rib=1;rib<6;rib++)R(cx2+rib*2,cy2-4,0.35,8,"rgba(0,0,0,.3)");
    }
  }
  for(var cr=0;cr<6;cr++){ /* crates on the deck margin */
    var crh=detailHash(ph*83+cr*23,cr*3);
    if(crh<0.35)continue;
    var crx=4+crh*(len-12),cry=(cr%2?1:-1)*(hw-3.6);
    R(crx+0.5,cry-1.5+0.6,3,3,"rgba(0,0,0,.4)");
    R(crx,cry-1.5,3,3,crh>0.7?"#8a7350":"#6e6252");
    R(crx,cry-0.25,3,0.5,"rgba(0,0,0,.3)");
  }
  for(var lp=5;lp<len-3;lp+=13){ /* lamp posts */
    [-1,1].forEach(function(sd){
      var ly=sd*(hw-2.2);
      var pool=c.createRadialGradient(lp*k,ly*k,0,lp*k,ly*k,6.5*k);
      pool.addColorStop(0,"rgba(255,220,160,.20)");
      pool.addColorStop(1,"rgba(255,220,160,0)");
      c.fillStyle=pool;
      c.beginPath();c.arc(lp*k,ly*k,6.5*k,0,7);c.fill();
      c.fillStyle="rgba(255,234,190,.95)";
      c.beginPath();c.arc(lp*k,ly*k,Math.max(1,0.75*k),0,7);c.fill();
    });
  }
  c.fillStyle="rgba(255,120,100,.95)"; /* end beacon */
  c.beginPath();c.arc((len-1.6)*k,0,Math.max(1.1,1*k),0,7);c.fill();
  c.strokeStyle="rgba(205,230,248,.4)";c.lineWidth=Math.max(1,0.55*k);
  c.strokeRect(0,-hw*k,len*k,wid*k);
  if(!detail)return;
  [-1,1].forEach(function(bside){ /* boats, fully formed */
    var bh5=detailHash(ph*97,bside*13);
    if(bside<0&&bh5<0.55)return;
    if(bside>0&&bh5<0.18)return;
    var bl=19+bh5*15,bw2=5.6+bh5*2.2;
    var bx0=len*0.5-bl/2+(bh5-0.5)*10;
    var by0=bside*(hw+3.4);
    var sail=bh5>0.62;
    c.strokeStyle="rgba(200,232,252,.1)";c.lineWidth=Math.max(1,0.6*k);
    c.lineCap="round";
    c.beginPath();
    c.moveTo(bx0*k,(by0+bside*bw2*0.5)*k);
    c.lineTo((bx0-9)*k,(by0+bside*(bw2+3.2))*k);
    c.moveTo(bx0*k,(by0+bside*bw2*0.5)*k);
    c.lineTo((bx0-8)*k,(by0-bside*1.8)*k);
    c.stroke();
    c.strokeStyle="rgba(200,232,252,.1)";
    c.beginPath();
    c.moveTo((bx0-2)*k,(by0+bside*bw2*0.5)*k);
    c.lineTo((bx0-17)*k,(by0+bside*bw2*0.55)*k);c.stroke();
    function hull(off,fill){
      c.fillStyle=fill;c.beginPath();
      c.moveTo((bx0+off)*k,(by0+off)*k);
      c.lineTo((bx0+bl*0.72+off)*k,(by0+off)*k);
      c.quadraticCurveTo((bx0+bl+off)*k,(by0+bside*bw2*0.5+off)*k,
        (bx0+bl*0.72+off)*k,(by0+bside*bw2+off)*k);
      c.lineTo((bx0+bl*0.1+off)*k,(by0+bside*bw2+off)*k);
      c.quadraticCurveTo((bx0-bl*0.04+off)*k,(by0+bside*bw2*0.5+off)*k,
        (bx0+off)*k,(by0+off)*k);
      c.closePath();c.fill();
    }
    hull(1.5,"rgba(2,10,20,.5)");
    hull(0,sail?"rgba(132,150,168,.96)":"rgba(104,122,140,.96)");
    c.strokeStyle="rgba(18,32,46,.65)";c.lineWidth=Math.max(1,0.55*k);
    c.stroke();
    c.save();c.translate((bx0+bl*0.42)*k,(by0+bside*bw2*0.5)*k);
    c.fillStyle=sail?"rgba(150,166,182,.92)":"rgba(92,110,128,.95)";
    c.beginPath();c.ellipse(0,0,bl*0.34*k,bw2*0.34*k,0,0,7);c.fill();
    c.restore();
    if(sail){
      var mastX=bx0+bl*0.58,mastY=by0+bside*bw2*0.5;
      c.strokeStyle="rgba(230,240,248,.85)";c.lineWidth=Math.max(1,0.6*k);
      c.beginPath();c.moveTo(mastX*k,mastY*k);
      c.lineTo((bx0+bl*0.16)*k,mastY*k);c.stroke();
      c.strokeStyle="rgba(160,190,220,.4)";
      c.beginPath();c.moveTo(mastX*k,mastY*k);
      c.lineTo((bx0+bl*0.94)*k,mastY*k);c.stroke();
      R(bx0+bl*0.2,mastY-0.9,bl*0.36,1.8,"rgba(52,84,120,.9)");
      c.fillStyle="#eef4fa";
      c.beginPath();c.arc(mastX*k,mastY*k,Math.max(1,0.8*k),0,7);c.fill();
      R(bx0+bl*0.62,mastY-1.7,bl*0.2,3.4,"rgba(226,234,242,.95)");
    }else{
      R(bx0+bl*0.34,by0+bside*bw2*0.5-bw2*0.3,bl*0.3,bw2*0.6,"#31485e");
      R(bx0+bl*0.38,by0+bside*bw2*0.5-bw2*0.2,bl*0.22,bw2*0.4,"#48637e");
      c.fillStyle="rgba(255,224,170,.9)";
      for(var bw3=0;bw3<3;bw3++)
        c.fillRect((bx0+bl*0.4+bw3*bl*0.07)*k,
          (by0+bside*bw2*0.5-0.9)*k,1.7*k,1.8*k);
      c.fillStyle="#1c2836";
      c.beginPath();
      c.arc((bx0+bl*0.28)*k,(by0+bside*bw2*0.5)*k,1.1*k,0,7);c.fill();
    }
    c.strokeStyle="rgba(220,232,244,.4)";c.lineWidth=Math.max(1,0.45*k);
    c.beginPath();
    c.moveTo((bx0+3)*k,by0*k);c.lineTo((bx0+1)*k,(bside*hw)*k);
    c.moveTo((bx0+bl-4)*k,by0*k);c.lineTo((bx0+bl-2)*k,(bside*hw)*k);
    c.stroke();
  });
}

/* perf round-02: per-window/per-parapet rgba string concat in the
   building/fabric bake; alpha quantized to 1/200 and cached. */
var PARK_CAR_COLS=["#7c8794","#8a4a3c","#44546e","#b8bcc0"];
var alphaRgbaCache={};
function alphaRgba(rgb,a){
  var q=Math.round(a*200),key=rgb+"|"+q;
  var hit=alphaRgbaCache[key];
  if(hit)return hit;
  var out="rgba("+rgb+","+(q/200)+")";
  alphaRgbaCache[key]=out;return out;
}
function detailHash(x,y){
  var h=Math.sin(x*127.1+y*311.7)*43758.5453;
  return h-Math.floor(h);
}
/* Satellite-seeded material palette (hybrid approach): colours sampled
   from the look of aerial imagery per city climate; all art original
   procedural, no imagery tiles shipped. Dusk grade keeps neon/sirens.
   Darker-world pass (Ganesh: darker roads/buildings so headlights
   shine): every city's palette drops one value step here, in one
   place, instead of editing fourteen theme objects. Asphalt drops
   most, roofs/ground less (the bake already shades roofs), water
   barely. Hex in, hex out: desatHex/shadeHex parse hex. Cached per
   theme; the bake and the road pass read the same darkened values,
   and cone/EXIT/cars/HUD draw after, untouched. */
var WORLD_DARK={asphalt:0.62,sidewalk:0.72,ground:0.76,roofs:0.80,
  veg:0.85,water:0.92};
function darkHex(hex,f){
  var n=parseInt(hex.slice(1),16);
  function ch(v){var s=Math.round(v*f).toString(16);
    return s.length<2?"0"+s:s;}
  return "#"+ch((n>>16)&255)+ch((n>>8)&255)+ch(n&255);
}
var satPalCache={};
function satPal(){
  var raw=(currentTheme&&currentTheme.sat)||
    {ground:"#3a4148",asphalt:"#2b2f36",sidewalk:"#6b7178",veg:"#2e5d3a",
     water:"#0e2e42",roofs:["#6e6a63","#8a857c","#5d646c","#7a6a58"]};
  var key=(currentTheme&&currentTheme.id)||"default";
  if(satPalCache[key])return satPalCache[key];
  var out={ground:darkHex(raw.ground,WORLD_DARK.ground),
    asphalt:darkHex(raw.asphalt,WORLD_DARK.asphalt),
    sidewalk:darkHex(raw.sidewalk,WORLD_DARK.sidewalk),
    veg:darkHex(raw.veg,WORLD_DARK.veg),
    water:darkHex(raw.water,WORLD_DARK.water),
    roofs:(raw.roofs||[]).map(function(r){
      return darkHex(r,WORLD_DARK.roofs);})};
  satPalCache[key]=out;
  return out;
}
var hexMemo={},hexMemoCount=0;
/* perf round-02: bake callers pass continuous factors (fabricValue,
   hash tones), so the memo key was unique per call and the cache
   only churned. Quantizing to 1/128 (<=1 channel level) makes
   shadeHex/desatHex actually hit during fabric/building/tree bake. */
function quantFactor(f){return Math.round(f*128)/128;}
function shadeHex(hex,f){
  f=quantFactor(f);
  var mk="s"+hex+"|"+f;
  if(hexMemo[mk])return hexMemo[mk];
  var n=parseInt(hex.slice(1),16);
  var r=Math.min(255,Math.max(0,Math.round(((n>>16)&255)*f))),
      g=Math.min(255,Math.max(0,Math.round(((n>>8)&255)*f))),
      b=Math.min(255,Math.max(0,Math.round((n&255)*f)));
  var out="rgb("+r+","+g+","+b+")";
  if(hexMemoCount>4096){hexMemo={};hexMemoCount=0;}
  hexMemo[mk]=out;hexMemoCount++;return out;
}
/* Pull a hex colour toward its own grey: kills the sepia cast the
   warm lamp pools + tan palettes gave every city, keeps identity. */
function desatHex(hex,amt,f){
  amt=quantFactor(amt);f=quantFactor(f||1);
  var mk="d"+hex+"|"+amt+"|"+f;
  if(hexMemo[mk])return hexMemo[mk];
  var n=parseInt(hex.slice(1),16);
  var r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  var grey=0.299*r+0.587*g+0.114*b;
  function mix(v){return Math.min(255,Math.max(0,
    Math.round((v+(grey-v)*amt)*(f||1))));}
  var out="rgb("+mix(r)+","+mix(g)+","+mix(b)+")";
  if(hexMemoCount>4096){hexMemo={};hexMemoCount=0;}
  hexMemo[mk]=out;hexMemoCount++;return out;
}
function* buildDetailLayersGen(){
  var d=currentMap&&currentMap.details;
  if(!d)return null;
  var key=currentMap.id+"|"+(currentTheme?currentTheme.id:"");
  if(detailCache&&detailCache.key===key)return detailCache;
  /* R2 seam fix: margin 245 + 60m feather keeps the fade band
     entirely beyond the gameplay half-diagonal (~165m); the old
     175/205 combo faded detail layers inside the playable area,
     double-exposing backdrop fabric as a diagonal wedge. */
  var b=currentMap.bounds,margin=170;
  var minX=b.minX-margin,maxX=b.maxX+margin,minY=b.minY-margin,maxY=b.maxY+margin;
  /* Bake resolution reallocated (realism R1): buildings/top carry the
     detail the eye reads, so they bake at up to 1.85px/m (was 1.25,
     upscaled 2.2-3x on screen = the soft-slab look); ground/street
     stay soft under lamp light at <=1.0px/m. Total decoded memory
     stays at/below the old four equal layers. All drawing below uses
     k (=kHi) coordinates; lo contexts are transform-scaled down. */
  /* Round-02 canvas budget: <=32MB total detail canvases (was
     ~105MB). Hi layers cap 1500px, lo 850px; dynamic vector
     buildings/cars/cones stay crisp, baked ground/roofs are the
     soft underlay they always were at gameplay zoom. */
  var extent=Math.max(maxX-minX,maxY-minY);
  var k=Math.min(1.6,1500/extent);
  var kLo=Math.min(0.9,850/extent);
  function makeCanvas(kk){
    var c=document.createElement("canvas");
    c.width=Math.ceil((maxX-minX)*kk);c.height=Math.ceil((maxY-minY)*kk);
    if(bakeJob)bakeJob.canvases.push(c); /* freed if city switches mid-bake */
    return c;
  }
  /* Depth layers (Ganesh steer: light never lies over rooftops):
     ground (water/parks/void material) -> roads -> street (lamp pools,
     neon bleed, asphalt wear: light on the street plane) -> markings
     -> cone/headlight light -> buildings (occlude all light behind
     them) -> top (trees/parked/signals) -> cars/signals/HUD. */
  var ground=makeCanvas(kLo),street=makeCanvas(kLo),
      bld=makeCanvas(k),top=makeCanvas(k),base=makeCanvas(kLo);
  var isIndia=currentTheme&&currentTheme.driveSide==="left"; /* dense left-traffic cities */
  var g=ground.getContext("2d"),sctx=street.getContext("2d"),
      bctx=bld.getContext("2d"),t=top.getContext("2d"),
      basectx=base.getContext("2d");
  g.setTransform(kLo/k,0,0,kLo/k,0,0);
  sctx.setTransform(kLo/k,0,0,kLo/k,0,0);
  /* base layer (2.5D): drop shadows + filler + Pike Market at lo
     res. At full lean the extruded pass replaces the hi-res roof
     layer entirely, so the frame never pays for both roof paints. */
  basectx.setTransform(kLo/k,0,0,kLo/k,0,0);
  function X(x){return (x-minX)*k;} function Y(y){return (maxY-y)*k;}
  function poly(ctx,flat,fill,stroke,lw){
    ctx.beginPath();
    for(var i=0;i+1<flat.length;i+=2){
      if(i===0)ctx.moveTo(X(flat[i]),Y(flat[i+1]));
      else ctx.lineTo(X(flat[i]),Y(flat[i+1]));
    }
    ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
  }
  yield "Distantcity speckle faint warm windows"; /* bake slice boundary */
  /* Distant-city speckle: faint warm windows across the whole layer,
     covered wherever real buildings/roads/water sit on top, so map
     edges and sparse districts never read as empty void. */
  yield "Ground material to the frame edge cityb"; /* bake slice boundary */
  /* Ground material to the frame edge: city-block grain at real-
     building value, so sparse districts and map edges read as
     unlit city, never black void or blueprint. */
  var SAT=satPal();
  var isSeattle=currentTheme&&currentTheme.id==="seattle";
  var isToronto=currentTheme&&currentTheme.id==="toronto";
  var isMumbai=currentTheme&&currentTheme.id==="mumbai";
  var isDelhi=currentTheme&&currentTheme.id==="delhi";
  var isBengaluru=currentTheme&&currentTheme.id==="bengaluru";
  var isChennai=currentTheme&&currentTheme.id==="chennai";
  var isLasVegas=currentTheme&&currentTheme.id==="lasvegas";
  var isLondon=currentTheme&&currentTheme.id==="london";
  var isNewYork=currentTheme&&currentTheme.id==="newyork";
  var isTokyo=currentTheme&&currentTheme.id==="tokyo";
  var isParis=currentTheme&&currentTheme.id==="paris";
  var isSydney=currentTheme&&currentTheme.id==="sydney";
  var isDubai=currentTheme&&currentTheme.id==="dubai";
  var isPondicherry=currentTheme&&currentTheme.id==="pondicherry";
  var archCity=isSeattle?"seattle":(isToronto?"toronto":
    (isMumbai?"mumbai":(isDelhi?"delhi":
    (isBengaluru?"bengaluru":(isChennai?"chennai":
    (isLasVegas?"lasvegas":(isLondon?"london":
    (isNewYork?"newyork":
    (isTokyo?"tokyo":(isParis?"paris":(isSydney?"sydney":(isDubai?"dubai":(isPondicherry?"pondicherry":null)))))))))))));
  yield "R4 P01P03 baked fabric roofs get the sa"; /* bake slice boundary */
  /* R4 P0-1/P0-3: baked fabric roofs get the same material paint as
     extruded roofs (seam grid by material, mottling, parapet shadow
     + coping, clutter with shadows, SE wall strip with lit windows).
     Fabric was the flat slab in typical frames: ground-layer cells
     showing between sparse real footprints. Baked once, zero
     per-frame cost. Local frame: caller translated/rotated, units
     are metres*k, roof centred at (rx,ry) size rw x rh. */
  var fabricGradCache={},fabricGradCount=0;
  function fabricRoofGradient(g,tone,rw,rh){
    var bw2=Math.max(4,Math.round(rw/4)*4),
        bh2=Math.max(4,Math.round(rh/4)*4);
    var key=tone+"|"+bw2+"|"+bh2;
    var hit=fabricGradCache[key];
    if(hit)return hit;
    var grad=g.createLinearGradient(0,0,bw2,bh2);
    grad.addColorStop(0,tone);grad.addColorStop(1,"rgba(0,0,0,.17)");
    if(fabricGradCount>512){fabricGradCache={};fabricGradCount=0;}
    fabricGradCache[key]=grad;fabricGradCount++;
    return grad;
  }
  function fabricRoof(rx,ry,rw,rh,hash,tone,wallH,wx,wy){
    var x0=rx-rw/2,y0=ry-rh/2;
    if(wallH>0){
      g.fillStyle="rgba(46,58,76,.95)";
      g.fillRect(x0+wallH*0.45,y0+wallH*0.55,rw,rh);
      var wcols=Math.max(2,Math.floor(rw/(4.6*k)));
      for(var wc=0;wc<wcols;wc++){
        var wh=detailHash(rx+wc*13,ry-wc*7);
        if(wh<0.42)continue;
        g.fillStyle=alphaRgba("255,205,130",0.2+wh*0.34);
        g.fillRect(x0+(2+wc*4.6)*k,y0+rh+wallH*0.55-2.4*k,1.9*k,1.4*k);
      }
    }
    /* perf round-02: one gradient object per fabric roof was pure
       churn; cache by tone + 4px size bucket, drawn in roof-local
       coords (endpoint moves <=2px, invisible at bake scale). */
    g.fillStyle=tone;g.fillRect(x0,y0,rw,rh);
    g.save();g.translate(x0,y0);
    g.fillStyle=fabricRoofGradient(g,tone,rw,rh);
    g.fillRect(0,0,rw,rh);g.restore();
    g.save();g.beginPath();g.rect(x0,y0,rw,rh);g.clip();
    for(var pa=0;pa<4;pa++){
      var ph=detailHash(rx+pa*41,ry-pa*29);
      g.fillStyle=ph>0.5?"rgba(255,246,230,.05)":"rgba(4,8,16,.08)";
      g.beginPath();
      g.ellipse(x0+ph*rw,y0+detailHash(pa,rx)*rh,
        rw*(0.18+ph*0.2),rh*(0.16+ph*0.16),ph*3,0,7);g.fill();
    }
    /* green roof only inside a vegetation cluster, never a lone
       green slab among grey roofs (fabric coherence) */
    var mat=hash<0.38?"membrane":(hash<0.64?"metal":
      (hash<0.88||!(wx!==undefined&&fabricInCanopy(wx,wy))?
        "gravel":"green"));
    if(mat==="green"){
      g.fillStyle="rgba(22,52,32,.42)";g.fillRect(x0,y0,rw,rh);
      g.strokeStyle="rgba(14,36,20,.5)";g.lineWidth=Math.max(1,0.9*k);
      g.beginPath();
      for(var gy=y0+5*k;gy<y0+rh;gy+=5.4*k){g.moveTo(x0,gy);g.lineTo(x0+rw,gy);}
      g.stroke();
      g.fillStyle="rgba(198,180,142,.28)";
      g.fillRect(x0,ry-1.1*k,rw,2.2*k);
      g.strokeStyle="rgba(198,180,142,.42)";
      g.lineWidth=Math.max(1.4,2.2*k);g.lineCap="round";
      g.beginPath();g.moveTo(x0,y0+rh*0.78);
      g.quadraticCurveTo(rx,y0+rh*0.2,x0+rw,y0+rh*0.62);g.stroke();
      for(var sb=0;sb<11;sb++){
        var sh=detailHash(rx+sb*19,ry-sb*23);
        var scx=x0+(0.08+0.84*sh)*rw,scy=y0+(0.08+0.84*detailHash(sb,ry))*rh,sr=(2.6+sh*3.8)*k;
        g.fillStyle="rgba(0,0,0,.4)";g.beginPath();
        g.arc(scx+sr*0.3,scy+sr*0.38,sr*0.92,0,7);g.fill();
        g.fillStyle=sh>0.5?"rgba(58,112,70,.85)":"rgba(22,56,34,.9)";
        g.beginPath();g.arc(scx,scy,sr,0,7);g.fill();
        g.fillStyle="rgba(140,200,150,.24)";g.beginPath();
        g.arc(scx-sr*0.3,scy-sr*0.36,sr*0.42,0,7);g.fill();
      }
    }else if(mat==="metal"){
      g.strokeStyle="rgba(8,14,22,.4)";g.lineWidth=Math.max(1,0.8*k);
      g.beginPath();
      for(var mx=x0+2.6*k;mx<x0+rw;mx+=2.6*k){g.moveTo(mx,y0);g.lineTo(mx,y0+rh);}
      g.stroke();
      g.strokeStyle="rgba(228,240,252,.16)";g.beginPath();
      for(var mx2=x0+3.9*k;mx2<x0+rw;mx2+=5.2*k){g.moveTo(mx2,y0);g.lineTo(mx2,y0+rh);}
      g.stroke();
      g.strokeStyle="rgba(8,14,22,.22)";g.beginPath();
      for(var my=y0+11*k;my<y0+rh;my+=11*k){g.moveTo(x0,my);g.lineTo(x0+rw,my);}
      g.stroke();
    }else if(mat==="gravel"){
      for(var sp=0;sp<70;sp++){
        var sh2=detailHash(rx+sp*29,ry-sp*17);
        g.fillStyle=sh2>0.55?"rgba(240,246,252,.12)":"rgba(5,8,14,.16)";
        g.fillRect(x0+sh2*rw,y0+detailHash(sp,rx)*rh,
          Math.max(1,0.9*k),Math.max(1,0.8*k));
      }
      g.strokeStyle="rgba(8,12,20,.3)";g.lineWidth=Math.max(1,0.8*k);
      g.beginPath();
      for(var gx=x0+7.5*k;gx<x0+rw;gx+=7.5*k){g.moveTo(gx,y0);g.lineTo(gx,y0+rh);}
      for(var gy2=y0+9*k;gy2<y0+rh;gy2+=9*k){g.moveTo(x0,gy2);g.lineTo(x0+rw,gy2);}
      g.stroke();
    }else{
      var cell=12*k;
      for(var cx3=x0;cx3<x0+rw;cx3+=cell)for(var cy3=y0;cy3<y0+rh;cy3+=cell){
        var ch=detailHash(rx+cx3*0.7,ry+cy3*0.7);
        if(ch<0.45)continue;
        g.fillStyle=ch>0.72?"rgba(255,246,230,.06)":"rgba(4,8,16,.08)";
        g.fillRect(cx3,cy3,cell,cell);
      }
      g.strokeStyle="rgba(8,12,20,.38)";g.lineWidth=Math.max(1,0.8*k);
      g.beginPath();
      for(var sx=x0+4.6*k;sx<x0+rw;sx+=4.6*k){g.moveTo(sx,y0);g.lineTo(sx,y0+rh);}
      for(var sy=y0+6.2*k;sy<y0+rh;sy+=6.2*k){g.moveTo(x0,sy);g.lineTo(x0+rw,sy);}
      g.stroke();
    }
    var units=Math.max(rw>62*k?4:2,Math.min(8,Math.round(rw*rh/(k*k)/300))); /* R6 P1-5 */
    for(var ui=0;ui<units;ui++){
      var uh=detailHash(rx+ui*31,ry-ui*17);
      var ux=x0+rw*(0.14+0.72*detailHash(ui*7,rx));
      var uy=y0+rh*(0.14+0.72*detailHash(ry,ui*11));
      var uw=(3.4+uh*4.6)*k,uhh=(2.6+detailHash(ui,rx)*3.4)*k;
      g.fillStyle="rgba(4,7,13,.42)";
      g.fillRect(ux-uw/2+1.2*k,uy-uhh/2+1.6*k,uw,uhh);
      g.fillStyle=uh>0.72?"rgba(96,112,128,.95)":"rgba(66,76,90,.95)";
      g.fillRect(ux-uw/2,uy-uhh/2,uw,uhh);
      g.fillStyle="rgba(238,246,252,.22)";
      g.fillRect(ux-uw/2,uy-uhh/2,uw,Math.max(1,0.8*k));
      g.strokeStyle="rgba(4,7,13,.55)";g.lineWidth=1;
      g.strokeRect(ux-uw/2,uy-uhh/2,uw,uhh);
      if(uh>0.78){
        g.strokeStyle="rgba(224,238,250,.3)";g.beginPath();
        g.arc(ux,uy,Math.min(uw,uhh)*0.26,0,7);g.stroke();
      }else if(uh>0.45){ /* solar sheen / louvres instead of rings */
        g.fillStyle="rgba(70,110,150,.3)";
        g.fillRect(ux-uw*0.36,uy-uhh*0.32,uw*0.72,uhh*0.64);
        g.strokeStyle="rgba(180,220,250,.3)";g.lineWidth=1;g.beginPath();
        g.moveTo(ux,uy-uhh*0.32);g.lineTo(ux,uy+uhh*0.32);
        g.moveTo(ux-uw*0.36,uy);g.lineTo(ux+uw*0.36,uy);g.stroke();
      }
    }
    g.restore();
    g.strokeStyle="rgba(3,6,12,.5)";g.lineWidth=Math.max(1.6,2.2*k);
    g.strokeRect(x0+1.4*k,y0+1.4*k,rw-2.8*k,rh-2.8*k);
    g.strokeStyle="rgba(228,240,252,.24)";g.lineWidth=Math.max(1,0.9*k);
    g.strokeRect(x0+0.7*k,y0+0.7*k,rw-1.4*k,rh-1.4*k);
    g.strokeStyle="rgba(4,7,13,.72)";g.lineWidth=Math.max(1.2,1.3*k);
    g.strokeRect(x0,y0,rw,rh);
  }
  yield "R6 P11 groundplane lot treatment shared"; /* bake slice boundary */
  /* R6 P1-1: ground-plane lot treatment, shared by every fabric
     branch. Root cause of the NYC/Tokyo voids: cells intersecting a
     real footprint were painted plain alley fill (42x36m = ~118x101px
     CSS), and in dense cities that was nearly every cell, so the
     parking/park/plaza treatment never fired where it was needed.
     Now near-real cells get sub-lot treatments too: buildings and
     roads draw over them, so only the gaps show -- as lots, not void.
     Local frame: caller translated/rotated, w/h in px, centred. */
  function drawLot(cx,cy,w,h,hx,hy,seedOff){
    var fx=hx+(seedOff||0),fy=hy-(seedOff||0)*0.73;
    var x0=cx-w/2,y0=cy-h/2;
    /* Fabric coherence: lot kind from district fields (park only in
       vegetation clusters), mapped onto the branch thresholds below.
       Was per-parcel hash: parking/park/plaza/yard patchwork. */
    var kindSeed=detailHash(fx*1.7+3,fy*1.3+7);
    var kind=[0.17,0.46,0.7,0.91][fabricLotKind(fx,fy,kindSeed)];
    g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();
    if(kind<0.34){ /* surface parking: stalls + car specks */
      g.fillStyle="#2f343b";g.fillRect(x0,y0,w,h);
      g.fillStyle="rgba(255,244,220,.05)";
      g.fillRect(x0,y0,w,h*0.4);
      var stalls=Math.max(3,Math.min(7,Math.floor(w/(6.8*k))));
      g.strokeStyle="rgba(230,238,248,.15)";
      g.lineWidth=Math.max(1,0.7*k);g.beginPath();
      for(var pst=0;pst<=stalls;pst++){
        var px=x0+2*k+pst*(w-4*k)/stalls;
        g.moveTo(px,y0+1.5*k);g.lineTo(px,cy-2.6*k);
        g.moveTo(px,cy+2.6*k);g.lineTo(px,y0+h-1.5*k);
      }
      g.stroke();
      g.strokeStyle="rgba(250,204,21,.16)";g.beginPath();
      g.moveTo(x0+2*k,cy);g.lineTo(x0+w-2*k,cy);g.stroke();
      for(var pcar=0;pcar<stalls;pcar++){
        var pch=detailHash(fx+pcar*19,hy-pcar*7);
        if(pch<0.4)continue;
        var carW=Math.min(4.6*k,(w-4*k)/stalls-1.6*k),carH=Math.min(8*k,h*0.34);
        var carX=x0+2*k+(pcar+0.5)*(w-4*k)/stalls-carW/2;
        var carY=pch>0.7?cy+3.4*k:y0+2.2*k;
        g.fillStyle="rgba(4,7,13,.45)";
        g.fillRect(carX+0.8*k,carY+1*k,carW,carH);
        g.fillStyle=["#66707c","#71463c","#3d4a5e","#9aa0a6","#42584a","#5e5040"][pcar%6];
        g.fillRect(carX,carY,carW,carH);
        g.fillStyle="rgba(14,20,32,.85)";
        g.fillRect(carX+carW*0.18,carY+carH*0.24,carW*0.64,carH*0.42);
        g.fillStyle="rgba(240,246,252,.28)";
        g.fillRect(carX,carY,carW,Math.max(1,0.7*k));
      }
    }else if(kind<0.58){ /* pocket park: bounded block, path, canopy masses */
      /* r2 P1-4: inset + perimeter edge, so adjacent park parcels
         read as bounded blocks, never one amorphous green wash */
      g.fillStyle="#24382c";
      g.fillRect(x0+2.2*k,y0+2.2*k,w-4.4*k,h-4.4*k);
      g.strokeStyle="rgba(198,180,142,.42)";
      g.lineWidth=Math.max(1,1.6*k);
      g.strokeRect(x0+2.2*k,y0+2.2*k,w-4.4*k,h-4.4*k);
      g.fillStyle="rgba(64,92,64,.07)";
      g.fillRect(x0+2.2*k,y0+2.2*k,w*0.5,h*0.45);
      g.fillRect(cx,y0+h*0.55,w*0.45,h*0.4);
      g.strokeStyle="rgba(205,188,150,.34)";
      g.lineWidth=Math.max(1.6,2.6*k);g.lineCap="round";g.beginPath();
      g.moveTo(x0,cy+h*0.18);
      g.quadraticCurveTo(cx,cy-h*0.3,x0+w,cy+h*0.1);g.stroke();
      g.strokeStyle="rgba(170,154,118,.34)";
      g.lineWidth=Math.max(1.2,1.8*k);g.beginPath();
      g.moveTo(cx-w*0.18,y0);
      g.quadraticCurveTo(cx+w*0.14,cy,cx-w*0.06,y0+h);g.stroke();
      var crowns=Math.max(3,Math.round(w*h/(k*k)/160));
      for(var ptr=0;ptr<crowns;ptr++){
        var pth=detailHash(fx+ptr*17,hy-ptr*11);
        var tcx=x0+(0.1+0.8*pth)*w,tcy=y0+(0.1+0.8*detailHash(ptr,fy))*h;
        var tcr=(3.6+pth*3.8)*k;
        g.fillStyle="rgba(0,0,0,.46)";g.beginPath();
        g.arc(tcx+tcr*0.3,tcy+tcr*0.4,tcr*0.92,0,7);g.fill();
        g.fillStyle=pth>0.55?"rgba(44,72,50,.92)":"rgba(36,60,44,.92)";
        g.beginPath();g.arc(tcx,tcy,tcr,0,7);g.fill();
        g.fillStyle="rgba(72,102,74,.26)";g.beginPath();
        g.arc(tcx+tcr*0.34,tcy-tcr*0.22,tcr*0.58,0,7);g.fill();
        g.fillStyle="rgba(126,164,130,.08)";g.beginPath();
        g.arc(tcx-tcr*0.34,tcy-tcr*0.4,tcr*0.4,0,7);g.fill();
        if(pth>0.82){ /* lamp dot on the path */
          g.fillStyle="rgba(255,220,160,.9)";g.beginPath();
          g.arc(tcx+tcr*0.9,tcy+tcr*0.7,Math.max(1.1,0.9*k),0,7);g.fill();
        }
      }
    }else if(kind<0.82){ /* paved plaza: joints, planters, benches */
      g.fillStyle="#3a3f46";g.fillRect(x0,y0,w,h);
      g.fillStyle="rgba(255,244,220,.06)";g.fillRect(x0,y0,w,h*0.42);
      g.strokeStyle="rgba(10,14,20,.13)"; /* R7 P1-1: joints faint + wide, no tile grid */
      g.lineWidth=Math.max(1,0.6*k);g.beginPath();
      var pvPh=detailHash(fx,fy)*9*k;
      for(var pvx=x0+pvPh;pvx<x0+w;pvx+=11.5*k){g.moveTo(pvx,y0);g.lineTo(pvx,y0+h);}
      for(var pvy=y0+pvPh*0.7;pvy<y0+h;pvy+=11.5*k){g.moveTo(x0,pvy);g.lineTo(x0+w,pvy);}
      g.stroke();
      g.strokeStyle="rgba(220,232,248,.14)";g.beginPath();
      g.moveTo(x0,y0+h*0.5);g.lineTo(x0+w,y0+h*0.5);g.stroke();
      if(w>30*k&&h>24*k){ /* fountain disc, big plazas only */
        g.fillStyle="rgba(110,180,220,.38)";g.beginPath();
        g.arc(cx,cy,4.6*k,0,7);g.fill();
        g.strokeStyle="rgba(220,238,250,.5)";
        g.lineWidth=Math.max(1,0.9*k);g.beginPath();
        g.arc(cx,cy,4.6*k,0,7);g.stroke();
        g.strokeStyle="rgba(60,52,38,.45)";g.beginPath();
        g.arc(cx,cy,6.4*k,0,7);g.stroke();
      }
      /* R6: two hash-chosen planter corners, not a green grid */
      [[-0.36,-0.32],[0.36,-0.32],[-0.36,0.32],[0.36,0.32]].forEach(function(pl,pli){
        if(detailHash(fx+pli*31,fy-pli*17)<0.45)return;
        var plx=cx+pl[0]*w,ply=cy+pl[1]*h;
        g.fillStyle="rgba(4,7,13,.4)";
        g.fillRect(plx-3.2*k,ply-1.8*k,7*k,4.6*k);
        g.fillStyle="rgba(30,44,36,.92)";
        g.fillRect(plx-3.6*k,ply-2.4*k,7*k,4.6*k);
        g.fillStyle=pli%2?"rgba(32,58,42,.92)":"rgba(28,50,38,.92)";
        g.beginPath();g.arc(plx-1.6*k,ply,2.3*k,0,7);
        g.arc(plx+1.7*k,ply-0.4*k,2*k,0,7);g.fill();
        g.fillStyle="rgba(120,164,130,.09)";g.beginPath();
        g.arc(plx-2.2*k,ply-0.9*k,1.1*k,0,7);g.fill();
      });
      g.fillStyle="rgba(96,76,54,.9)"; /* bench strips */
      g.fillRect(cx-w*0.3,cy-h*0.44,w*0.2,1.5*k);
      g.fillRect(cx+w*0.12,cy+h*0.4,w*0.2,1.5*k);
    }else{ /* service yard: loading hatch, dumpsters, crates */
      g.fillStyle="#2f333a";g.fillRect(x0,y0,w,h);
      g.strokeStyle="rgba(250,204,21,.08)";
      g.lineWidth=Math.max(1,0.8*k);g.beginPath();
      for(var hz=-h;hz<w;hz+=10*k){
        g.moveTo(x0+hz,y0+h);g.lineTo(x0+hz+h*0.5,y0+h*0.5);
      }
      g.stroke();
      g.strokeStyle="rgba(10,14,20,.4)";g.beginPath();
      g.moveTo(x0,y0+h*0.5);g.lineTo(x0+w,y0+h*0.5);g.stroke();
      for(var db=0;db<2;db++){ /* R7 P1-1: halve yard repetition */
        var dbh=detailHash(fx+db*23,hy-db*13);
        var dbx=x0+(0.14+db*0.3)*w,dby=y0+(0.16+dbh*0.2)*h;
        g.fillStyle="rgba(4,7,13,.45)";
        g.fillRect(dbx+0.7*k,dby+0.9*k,6.4*k,3.6*k);
        g.fillStyle=db%2?"#2e4636":"#443c34";
        g.fillRect(dbx,dby,6.4*k,3.6*k);
        g.fillStyle="rgba(235,244,252,.2)";
        g.fillRect(dbx,dby,6.4*k,Math.max(1,0.8*k));
        g.strokeStyle="rgba(4,7,13,.55)";g.lineWidth=1;
        g.strokeRect(dbx,dby,6.4*k,3.6*k);
      }
      for(var cr=0;cr<2;cr++){
        var crh=detailHash(fx-cr*17,hy+cr*19);
        var crx=x0+(0.12+crh*0.72)*w,cry=y0+(0.62+detailHash(cr,fx)*0.24)*h;
        g.fillStyle="rgba(4,7,13,.4)";
        g.fillRect(crx+0.6*k,cry+0.8*k,4.2*k,3.4*k);
        g.fillStyle=cr%2?"#4c443a":"#423e38";
        g.fillRect(crx,cry,4.2*k,3.4*k);
        g.strokeStyle="rgba(20,14,8,.5)";g.lineWidth=1;
        g.strokeRect(crx,cry,4.2*k,3.4*k);
      }
    }
    g.restore(); /* R7 P1-1: no per-parcel border; parcels merge into fabric */
  }
  yield "R7 P11 detiling a cell near real footpr"; /* bake slice boundary */
  /* R7 P1-1 de-tiling: a cell near real footprints is split into
     1-3 irregular parcels (rarely 4 jittered quadrants), never a
     regular 2x2 sub-lot grid. Split lines jitter per cell, parcel
     kinds seed per parcel, borders dropped in drawLot, so adjacent
     same-kind parcels merge and no grid is countable at 390px.
     Local frame matches caller (translated/rotated, metres). */
  function drawParcels(cellW,cellH,bx,by,ca,sa,nearBoxes){
    var lh=detailHash(bx*0.91+7,by*1.13+3);
    var sx=(detailHash(bx+13,by-7)-0.5)*0.34; /* split offset -0.17..0.17 */
    var sy=(detailHash(by-11,bx+5)-0.5)*0.34;
    var rects; /* [cx,cy,w,h] in metres, centred on cell */
    if(lh<0.34)rects=[[0,0,cellW,cellH]]; /* merged parcel, 4x a sub-lot */
    else if(lh<0.64){ /* two parcels, jittered split */
      if(detailHash(bx-3,by+17)>0.5){
        var lw=cellW*(0.5+sx);
        rects=[[-cellW/2+lw/2,0,lw,cellH],[cellW/2-(cellW-lw)/2,0,cellW-lw,cellH]];
      }else{
        var th=cellH*(0.5+sy);
        rects=[[0,-cellH/2+th/2,cellW,th],[0,cellH/2-(cellH-th)/2,cellW,cellH-th]];
      }
    }else if(lh<0.86){ /* three: one half + two jittered quarters */
      var hw2=cellW*(0.44+sx),qh=cellH*(0.5+sy);
      rects=[[-cellW/2+hw2/2,0,hw2,cellH],
        [cellW/2-(cellW-hw2)/2,-cellH/2+qh/2,cellW-hw2,qh],
        [cellW/2-(cellW-hw2)/2,cellH/2-(cellH-qh)/2,cellW-hw2,cellH-qh]];
    }else{ /* four, but split lines off-centre both ways */
      var qw=cellW*(0.5+sx),qh2=cellH*(0.5+sy);
      rects=[[-cellW/2+qw/2,-cellH/2+qh2/2,qw,qh2],
        [cellW/2-(cellW-qw)/2,-cellH/2+qh2/2,cellW-qw,qh2],
        [-cellW/2+qw/2,cellH/2-(cellH-qh2)/2,qw,cellH-qh2],
        [cellW/2-(cellW-qw)/2,cellH/2-(cellH-qh2)/2,cellW-qw,cellH-qh2]];
    }
    rects.forEach(function(r,pi){
      var wx=bx+r[0]*ca-r[1]*sa,wy=by+r[0]*sa+r[1]*ca;
      for(var nb=0;nb<nearBoxes.length;nb++){
        var bb=nearBoxes[nb];
        if(wx>bb[0]+7&&wx<bb[2]-7&&wy>bb[1]+7&&wy<bb[3]-7)return;
      }
      drawLot(r[0]*k,r[1]*k,(r[2]+1.5)*k,(r[3]+1.5)*k,bx,by,pi*41+Math.round(lh*97));
    });
  }
    /* Delhi/Bengaluru ground base = backdrop land tone exactly, so
     the detail rectangle edge has no value step to seam against
     (was desat ground x0.68, ~20 levels darker than the plate). */
  g.fillStyle=isSeattle?"#353c45":isDelhi?"#48443a":
    isBengaluru?"#3c463c":isChennai?"#4a463c":
    isLasVegas?"#574c3c":isLondon?"#45484c":isNewYork?"#464a50":
    isTokyo?"#42464e":isParis?"#5f5c55":isSydney?"#46524c":isDubai?"#62543f":isPondicherry?"#57503f":
    desatHex(SAT.ground,0.32,0.68); /* Tokyo plate tone matched (seam) */
  g.fillRect(0,0,(maxX-minX)*k,(maxY-minY)*k);
  yield "R4 P15 ground material valuenoise mottl"; /* bake slice boundary */
  /* R4 P1-5 ground material: value-noise mottling at two scales,
     large tonal patches, pavement joint grid on the plat angle.
     Drawn under the fabric; visible in every alley, lot and gap so
     blocks sit IN a city instead of on a board. */
  yield* noiseTileGen(3,54);
  yield* noiseTileGen(4,46);
  yield* noiseTileGen(7,52);
  yield* noiseTileGen(8,44);
  yield* noiseTileGen(11,50);
  yield* noiseTileGen(12,46);
  yield* noiseTileGen(14,34);
  yield* noiseOverlayBands(g,0,0,(maxX-minX)*k,(maxY-minY)*k,165,k,3,54,0.74);
  yield* noiseOverlayBands(g,0,0,(maxX-minX)*k,(maxY-minY)*k,52,k,4,46,0.42,31,17);
  for(var gp2=0;gp2<110;gp2++){
    var gph=detailHash(gp2*37,11);
    var gpx=minX+gph*(maxX-minX),gpy=minY+detailHash(11,gp2*29)*(maxY-minY);
    g.fillStyle=gph>0.5?"rgba(255,244,220,.045)":"rgba(4,8,16,.09)";
    g.beginPath();
    g.ellipse(X(gpx),Y(gpy),(34+gph*80)*k,(24+gph*52)*k,gph*3,0,7);
    g.fill();
  }
  (function(){
    var jAng=(currentMap&&currentMap.buildingAngle)||0;
    g.save();
    g.translate(X((minX+maxX)/2),Y((minY+maxY)/2));g.rotate(-jAng);
    var jExt=Math.hypot(maxX-minX,maxY-minY)/2+60;
    g.strokeStyle="rgba(10,14,20,.12)";g.lineWidth=Math.max(1,0.55*k); /* R7 P1-1 */
    g.beginPath();
    for(var jx=-jExt;jx<jExt;jx+=9){g.moveTo(jx*k,-jExt*k);g.lineTo(jx*k,jExt*k);}
    for(var jy=-jExt;jy<jExt;jy+=9){g.moveTo(-jExt*k,jy*k);g.lineTo(jExt*k,jy*k);}
    g.stroke();
    g.strokeStyle="rgba(215,228,245,.05)";
    g.beginPath();
    for(var jx2=-jExt+4.5;jx2<jExt;jx2+=27){
      g.moveTo(jx2*k,-jExt*k);g.lineTo(jx2*k,jExt*k);}
    g.stroke();
    g.restore();
  })();
  yield "Realfootprint grid shared by both fabri"; /* bake slice boundary */
  /* Real-footprint grid shared by both fabric branches: cells that
     intersect a footprint get ground-plane lots, never fake roofs. */
  var realFabricGrid={};
  (d.buildings||[]).forEach(function(bd){
    var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(var i=0;i+1<bd[0].length;i+=2){
      x0=Math.min(x0,bd[0][i]);x1=Math.max(x1,bd[0][i]);
      y0=Math.min(y0,bd[0][i+1]);y1=Math.max(y1,bd[0][i+1]);
    }
    var bb3=[x0-9,y0-9,x1+9,y1+9];
    for(var gx3=Math.floor(bb3[0]/140);gx3<=Math.floor(bb3[2]/140);gx3++)
      for(var gy3=Math.floor(bb3[1]/140);gy3<=Math.floor(bb3[3]/140);gy3++){
        var kk3=gx3+","+gy3;
        (realFabricGrid[kk3]=realFabricGrid[kk3]||[]).push(bb3);
      }
  });
  function fabricNearBoxes(x,y){
    return realFabricGrid[Math.floor(x/140)+","+Math.floor(y/140)]||[];
  }
  function cellNearReal(x,y,hw,hh){
    var near=fabricNearBoxes(x,y);
    for(var i=0;i<near.length;i++){
      var b=near[i];
      if(x+hw>b[0]&&x-hw<b[2]&&y+hh>b[1]&&y-hh<b[3])return true;
    }
    return false;
  }
  if(isSeattle){
    /* Match the backdrop fabric exactly (diagonal plat, 68x58m blocks,
       same roof values) so the playable rectangle dissolves into the
       city around it instead of reading as a checkerboard patch. */
    /* Same lattice as the backdrop downtown fabric (62x53m centred
       60,-60, same hash) so the feather band double-exposes
       identical roofs instead of a checkerboard rectangle. */
    var diagA=0.555,ca2=Math.cos(diagA),sa2=Math.sin(diagA);
    var cxm=60,cym=-60,ext=Math.hypot(maxX-minX,maxY-minY)/2+160;
    for(var u2=-ext;u2<ext;u2+=62){
      yield "downtown fabric row";
      for(var v2=-ext,v2i=0;v2<ext;v2+=53,v2i++){
      yield "downtown fabric row";
      var bx=cxm+u2*ca2-v2*sa2,by=cym+u2*sa2+v2*ca2;
      if(bx<minX-80||bx>maxX+80||by<minY-80||by>maxY+80)continue;
      if(bx<seaShoreX(by)+26||seaInLake(bx,by))continue;
      var bh3=detailHash(bx*1.37,by*0.91);
      g.save();g.translate(X(bx),Y(by));g.rotate(-diagA);
      if(bh3<0.04){ /* vacant block: a use, never bare ground */
        drawLot(0,0,58*k,49*k,bx,by);g.restore();continue;
      }
      if(bh3>=0.19&&cellNearReal(bx,by,29,24)){
        /* R6 P1-4: no fabric roof where a real footprint sits (the
           dotted ghost rectangles on the turning plaza); the gaps
           around real buildings are lots/plazas at ground plane. */
        drawParcels(62,53,bx,by,ca2,sa2,fabricNearBoxes(bx,by)); /* R7 P1-1 */
        g.restore();continue;
      }
      if(bh3<0.09&&fabricInCanopy(bx,by)){ /* canopy mass lot, cluster core (r2) */
        g.save();g.beginPath();g.rect(-29*k,-24.5*k,58*k,49*k);g.clip(); /* R7 P2-2: crowns never spill over road */
        g.fillStyle="#1a3022";
        g.fillRect(-29*k,-24.5*k,58*k,49*k);
        g.strokeStyle="rgba(198,180,142,.38)";
        g.lineWidth=Math.max(1.4,2.4*k);g.lineCap="round";
        g.beginPath();g.moveTo(-29*k,10*k);
        g.quadraticCurveTo(0,-12*k,29*k,6*k);g.stroke();
        g.strokeStyle="rgba(160,144,112,.3)";g.lineWidth=Math.max(1,1.6*k);
        g.beginPath();g.moveTo(-6*k,-24.5*k);
        g.quadraticCurveTo(8*k,0,-2*k,24.5*k);g.stroke();
        for(var ti2=0;ti2<9;ti2++){
          var th3=detailHash(bx+ti2*17,by-ti2*11);
          var tcx=(th3-0.5)*52*k,tcy=(detailHash(by,ti2)-0.5)*42*k;
          var tcr=(3.6+th3*5.2)*k;
          g.fillStyle="rgba(0,0,0,.42)";g.beginPath();
          g.arc(tcx+tcr*0.28,tcy+tcr*0.36,tcr*0.94,0,7);g.fill();
          g.fillStyle=th3>0.6?"rgba(46,92,56,.97)":"rgba(28,60,38,.97)";
          g.beginPath();g.arc(tcx,tcy,tcr,0,7);g.fill();
          g.fillStyle="rgba(130,190,140,.2)";g.beginPath();
          g.arc(tcx-tcr*0.3,tcy-tcr*0.36,tcr*0.42,0,7);g.fill();
        }
        g.restore();g.restore();continue;
      }
      if(bh3>=0.09&&bh3<0.19){ /* surface parking: stalls + tiny cars */
        g.fillStyle="#2e343c";
        g.fillRect(-29*k,-24.5*k,58*k,49*k);
        g.strokeStyle="rgba(230,238,248,.22)";g.lineWidth=Math.max(1,0.8*k);
        for(var st2=0;st2<7;st2++){
          g.beginPath();
          g.moveTo((-28+st2*9.3)*k,-24*k);g.lineTo((-28+st2*9.3)*k,-8*k);
          g.moveTo((-28+st2*9.3)*k,8*k);g.lineTo((-28+st2*9.3)*k,24*k);
          g.stroke();
          var ch4=detailHash(bx+st2*19,by-st2*7);
          if(ch4>0.45){
            g.fillStyle=PARK_CAR_COLS[st2%4];
            g.fillRect((-26.5+st2*9.3)*k,(ch4>0.72?11:-21)*k,5.6*k,10*k);
          }
        }
        g.restore();continue;
      }
      var split2=bh3>0.34?1:2; /* r2 merged parcels, no 4-way split */
      var cells2=split2===1?[[0,0,1,1]]:
        [[-0.25,0,0.5,1],[0.25,0,0.5,1]];
      var towerF2=Math.max(0,1-Math.hypot(bx-40,by-40)/780);
      cells2.forEach(function(cell,ci){
        var ch3=detailHash(bx+ci*31,by-ci*23);
        var rw2=(62*cell[2]-8-ch3*8)*(0.8+detailHash(by+ci*7,bx)*0.38)*k,
            rh2=(53*cell[3]-8-ch3*7)*(0.8+detailHash(bx-ci*11,by)*0.38)*k;
        var rx2=(cell[0]*62+(detailHash(bx+ci,by)-0.5)*7)*k,
            ry2=(cell[1]*53+(detailHash(by-ci,bx)-0.5)*7)*k;
        var shOff2=(2+towerF2*towerF2*13*(0.4+ch3))*k;
        g.fillStyle="rgba(4,8,16,.42)";
        g.fillRect(rx2-rw2/2+shOff2,ry2-rh2/2+shOff2*1.25,rw2,rh2);
        var fabTone=(towerF2>0.35&&ch3>0.5)?
          desatHex("#4e708e",0.3,
            0.66+0.2*fabricValue(bx,by)+(ch3-0.5)*0.04):
          desatHex(fabricRoofHex(SAT.roofs,bx,by,ch3),
            0.42,0.46+0.14*fabricValue(bx,by)+(ch3-0.5)*0.03+
            towerF2*0.1); /* family + value by district (r2) */
        var nearPlay=bx>currentMap.bounds.minX-360&&bx<currentMap.bounds.maxX+360&&
          by>currentMap.bounds.minY-360&&by<currentMap.bounds.maxY+360;
        if(nearPlay){
          fabricRoof(rx2,ry2,rw2,rh2,ch3,fabTone,(2.2+towerF2*5+ch3*2.4)*k,bx,by);
        }else{
          g.fillStyle=fabTone;g.fillRect(rx2-rw2/2,ry2-rh2/2,rw2,rh2);
          g.strokeStyle="rgba(255,196,110,.16)";g.lineWidth=1;
          g.strokeRect(rx2-rw2/2,ry2-rh2/2,rw2,rh2);
        }
      });
      g.restore();
      }
    }
  }else{
  yield "Generic city fabric on the streetgrid a"; /* bake slice boundary */
  /* Generic city fabric on the street-grid angle: block cells with a
     roof, an SE wall strip and a contact shadow, so sparse districts
     (NYC west, Tokyo voids) read as city, never empty asphalt.
     R5 P0-2: fabric never draws a roof where a real footprint sits
     (the dotted ghost rectangles under Tokyo extrusion); there it
     is alley ground only. Empty cells become parking/plaza/park. */
  var fabAng=(currentMap&&currentMap.buildingAngle)||0;
  var fca=Math.cos(fabAng),fsa=Math.sin(fabAng);
  var fcx=(minX+maxX)/2,fcy=(minY+maxY)/2;
  var fext=Math.hypot(maxX-minX,maxY-minY)/2+60;
  for(var fu2=-fext;fu2<fext;fu2+=72){yield "fabric row"; /* r2 merged block cell */
   for(var fv2=-fext,fv2i=0;fv2<fext;fv2+=56,fv2i++){
    yield "fabric row"; /* perf r1 slice cap: every cell */
    var fbx=fcx+fu2*fca-fv2*fsa,fby=fcy+fu2*fsa+fv2*fca;
    if(fbx<minX-50||fbx>maxX+50||fby<minY-50||fby>maxY+50)continue;
    var gh=detailHash(fbx*0.37,fby*0.53);
    var nearReal=cellNearReal(fbx,fby,34,26);
    g.save();g.translate(X(fbx),Y(fby));g.rotate(-fabAng);
    /* Delhi/Bengaluru cell ground lifted to backdrop land value
       (x0.84 vs x0.48): the dark cell field was the rectangle. */
    /* Fabric coherence: the cell base is the street lattice (city
       asphalt, narrow tone), the block slab/roofs inset inside it,
       so streets read as continuous gaps between blocks. Every 6th
       column is a collector avenue: wider carriageway on its west
       edge, dashed centreline, tree row inside green clusters. */
    var collector=((Math.round(fu2/72)%6)+6)%6===0;
    g.fillStyle=desatHex(SAT.asphalt,0.25,
      0.84+0.05*fabricValue(fbx,fby));
    g.fillRect(-36*k,-28*k,72*k,56*k);
    if(collector&&!nearReal){
      g.fillStyle=desatHex(SAT.asphalt,0.2,0.68);
      g.fillRect(-36*k,-28*k,11*k,56*k);
      g.strokeStyle="rgba(245,242,232,.3)";
      g.lineWidth=Math.max(1,0.8*k);g.setLineDash([4*k,5*k]);
      g.beginPath();g.moveTo(-30.5*k,-28*k);
      g.lineTo(-30.5*k,28*k);g.stroke();g.setLineDash([]);
      if(fabricInCanopy(fbx,fby)){
        for(var ct2=-1;ct2<=1;ct2++){
          var cth=detailHash(fbx+ct2*13,fby-ct2*7);
          g.fillStyle="rgba(0,0,0,.4)";g.beginPath();
          g.arc(-22.8*k,ct2*18*k+1.2*k,(3.4+cth*1.8)*k,0,7);g.fill();
          g.fillStyle=cth>0.5?"rgba(48,84,54,.88)":"rgba(38,68,46,.88)";
          g.beginPath();
          g.arc(-23.6*k,ct2*18*k,(3.4+cth*1.8)*k,0,7);g.fill();
        }
      }
    }
    if(nearReal){
      /* R6 P1-1: sub-lot treatments in the gaps around real
         footprints (the void fix). Sublots centred deep inside a
         footprint are skipped: hidden paint is bake cost only. */
      drawParcels(72,56,fbx,fby,fca,fsa,fabricNearBoxes(fbx,fby)); /* r2 merged */
    }else if(gh<=0.16){
      drawLot(0,0,66*k,50*k,fbx,fby);
    }else if(gh>0.16){
      /* paved apron around the fabric roof: no bare cell corners */
      /* apron tone-matched per backdrop: Delhi warm dust,
         Bengaluru garden grey-green, never the blue-grey slab */
      g.fillStyle=isDelhi?(fabricField(fbx,fby,210,43)>0.5?"#4e483e":"#474136"):
        isBengaluru?(fabricField(fbx,fby,210,43)>0.5?"#434e42":"#3d483d"):
        isChennai?(fabricField(fbx,fby,210,43)>0.5?"#514c40":"#4a463c"):
        isLasVegas?(fabricField(fbx,fby,210,43)>0.5?"#605444":"#574c3c"):
        isLondon?(fabricField(fbx,fby,210,43)>0.5?"#4e5152":"#45484c"):
        isNewYork?(fabricField(fbx,fby,210,43)>0.5?"#50545a":"#464a50"):
        isTokyo?(fabricField(fbx,fby,210,43)>0.5?"#4c5058":"#42464e"):
        isParis?(fabricField(fbx,fby,210,43)>0.5?"#68655e":"#5f5c55"):
        isSydney?(fabricField(fbx,fby,210,43)>0.5?"#505c54":"#46524c"):
        isDubai?(fabricField(fbx,fby,210,43)>0.5?"#6e604a":"#62543f"):
        isPondicherry?(fabricField(fbx,fby,210,43)>0.5?"#655c4a":"#57503f"):
        isTokyo?(fabricField(fbx,fby,210,43)>0.5?"#2e3238":"#2a2e34"):
        (fabricField(fbx,fby,210,43)>0.5?"#383d44":"#343941"); /* R7 P1-1: dark apron */
      /* block slab inset from the street lattice (more on the
         collector side); parcels front the street, party-wall seam */
      var slabX0=collector?-22:-32,slabX1=32,slabY=23;
      g.fillRect(slabX0*k,-slabY*k,(slabX1-slabX0)*k,2*slabY*k);
      var roofHex=fabricRoofHex(SAT.roofs,fbx,fby,gh);
      var toneBase=(isDelhi||isBengaluru||isChennai||isLasVegas||isLondon||isNewYork||isTokyo||isParis||isSydney||isDubai||isPondicherry)?
        0.64+0.12*fabricValue(fbx,fby)+(gh-0.5)*0.03:
        0.52+0.12*fabricValue(fbx,fby)+(gh-0.5)*0.03;
        /* r2: value from district field, not per-cell hash */
      var fwall=(2.5+gh*gh*7)*k;
      var parcels=gh>0.45?2:1; /* two parcels, one family */
      for(var fp2=0;fp2<parcels;fp2++){
        var pw=(slabX1-slabX0-5-(parcels-1)*1.6)/parcels;
        var frw=pw*k,frh=(2*slabY-5)*k;
        var frx=(slabX0+2.5+pw/2+fp2*(pw+1.6))*k,fry=0;
        var ph2=detailHash(fbx+fp2*31,fby-fp2*17);
        g.fillStyle="rgba(4,8,16,.3)";
        g.fillRect(frx-frw/2+fwall*1.15+2.5*k,fry-frh/2+fwall*1.3+3*k,frw,frh);
        g.fillStyle="rgba(4,8,16,.5)";
        g.fillRect(frx-frw/2+fwall*0.8,fry-frh/2+fwall,frw,frh);
        fabricRoof(frx,fry,frw,frh,ph2,
          desatHex(roofHex,0.42,toneBase+(ph2-0.5)*0.03),
          fwall,fbx,fby);
      }
    }
    g.restore();
   }
  }
  }
  yield "fabric streets carry the grid no spe"; /* bake slice boundary */
  /* Fabric coherence: no axis-aligned grid overlay and no warm
     speckle dots over the fabric (double-grid moire + gameplay
     clutter). The street lattice above carries the grid; the grain
     pass below carries material. */
  function pointInFlat(x,y,flat){
    var inside=false;
    for(var i=0,j=flat.length-2;i<flat.length;j=i,i+=2){
      var xi=flat[i],yi=flat[i+1],xj=flat[j],yj=flat[j+1];
      if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))inside=!inside;
    }
    return inside;
  }
  yield "R4 grain over the fabric itself fabric"; /* bake slice boundary */
  /* R4: grain over the fabric itself (fabric roofs + lots + alleys
     share one material world with the real roofs above them) */
  yield* noiseTileGen(5,48);
  yield* noiseOverlayBands(g,0,0,(maxX-minX)*k,(maxY-minY)*k,96,k,5,48,0.36,47,23);
  yield "Water deep teal golden shore line spars"; /* bake slice boundary */
  /* Water: deep teal, golden shore line, sparse moonlit speckles
     clipped inside the polygon (reference: dark harbour, lit piers). */
  for(var wi2=0;wi2<(d.water||[]).length;wi2++){
    yield "water";
    var w=d.water[wi2];
    poly(g,w[0],SAT.water);
    g.save();
    g.beginPath();
    for(var i=0;i+1<w[0].length;i+=2){
      if(i===0)g.moveTo(X(w[0][i]),Y(w[0][i+1]));
      else g.lineTo(X(w[0][i]),Y(w[0][i+1]));
    }
    g.closePath();g.clip();
    var wx0=1e9,wx1=-1e9,wy0=1e9,wy1=-1e9;
    for(var j=0;j+1<w[0].length;j+=2){
      wx0=Math.min(wx0,w[0][j]);wx1=Math.max(wx1,w[0][j]);
      wy0=Math.min(wy0,w[0][j+1]);wy1=Math.max(wy1,w[0][j+1]);
    }
    for(var sx=wx0,sxi=0;sx<wx1;sx+=17,sxi++){
     if(sxi%4===3)yield "water speckle";
     for(var sy=wy0;sy<wy1;sy+=23){
      var sh=detailHash(sx,sy);
      if(sh<0.42)continue;
      /* gold city-light reflections mixed into the moonlit streaks */
      g.strokeStyle=sh>0.82?
        "rgba(255,196,110,"+(0.1+sh*0.16)+")":
        "rgba(150,205,240,"+(0.05+sh*0.13)+")";
      g.lineWidth=Math.max(1,0.9*k);g.lineCap="round";
      g.beginPath();
      g.moveTo(X(sx+sh*7),Y(sy));
      g.lineTo(X(sx+sh*7+4+sh*6),Y(sy));
      g.stroke();
    }
    }
    yield "water patches";
    /* R4 water material: large tonal patches + noise, clipped */
    for(var wp2=0;wp2<26;wp2++){
      var wph=detailHash(wx0+wp2*53,wy0-wp2*31);
      g.fillStyle=wph>0.5?"rgba(120,190,235,.06)":"rgba(2,14,30,.14)";
      g.beginPath();
      g.ellipse(X(wx0+wph*(wx1-wx0)),Y(wy0+detailHash(wp2,wx0)*(wy1-wy0)),
        (40+wph*90)*k,(22+wph*44)*k,wph*2.4,0,7);
      g.fill();
    }
    yield "water noise";
    noiseOverlay(g,X(wx0),Y(wy1),(wx1-wx0)*k,(wy1-wy0)*k,140,k,13,40,0.5);
    yield "water noise";
    noiseOverlay(g,X(wx0),Y(wy1),(wx1-wx0)*k,(wy1-wy0)*k,46,k,14,34,0.34,21,7);
    g.restore();
    poly(g,w[0],null,"rgba(150,210,240,.34)",Math.max(1.1,1.3*k));
    poly(g,w[0],null,"rgba(255,214,150,.14)",Math.max(1,2.4*k));
  }
  yield "Parks nearblack green treecanopy cluste"; /* bake slice boundary */
  /* Parks: near-black green, tree-canopy clusters, warm path lights.
     Quiet like the reference; never a flat bright slab. */
  for(var pki=0;pki<(d.parks||[]).length;pki++){
    yield "parks";
    var pk=d.parks[pki];
    poly(g,pk[0],desatHex(SAT.veg,0.46,0.24)); /* R6 P1-5: dark base so crowns separate */
    g.save();
    g.beginPath();
    for(var i=0;i+1<pk[0].length;i+=2){
      if(i===0)g.moveTo(X(pk[0][i]),Y(pk[0][i+1]));
      else g.lineTo(X(pk[0][i]),Y(pk[0][i+1]));
    }
    g.closePath();g.clip();
    var px0=1e9,px1=-1e9,py0=1e9,py1=-1e9;
    for(var j=0;j+1<pk[0].length;j+=2){
      px0=Math.min(px0,pk[0][j]);px1=Math.max(px1,pk[0][j]);
      py0=Math.min(py0,pk[0][j+1]);py1=Math.max(py1,pk[0][j+1]);
    }
    /* R3 P1: mowing stripes + a plaza disc so parks are places,
       not flat green slabs with noise */
    for(var ms=0;ms<14;ms++){
      if(ms%2)continue;
      g.fillStyle="rgba(190,230,190,.055)";
      g.fillRect(X(px0+ms*(px1-px0)/14),Y(py1),(px1-px0)/14*k,(py1-py0)*k);
    }
    /* R5 P1 plaza: paving rings + spokes + planters, not flat grey */
    var plzX=X((px0+px1)/2),plzY=Y((py0+py1)/2);
    var plzR=Math.min(16,(px1-px0)*0.16)*k,plzR2=Math.min(12,(py1-py0)*0.16)*k;
    g.fillStyle="rgba(150,138,112,.5)";
    g.beginPath();g.ellipse(plzX,plzY,plzR,plzR2,0.4,0,7);g.fill();
    g.save();g.beginPath();g.ellipse(plzX,plzY,plzR,plzR2,0.4,0,7);g.clip();
    g.strokeStyle="rgba(60,52,38,.4)";g.lineWidth=Math.max(1,0.7*k);
    [0.78,0.55,0.32].forEach(function(fr){
      g.beginPath();g.ellipse(plzX,plzY,plzR*fr,plzR2*fr,0.4,0,7);g.stroke();
    });
    g.beginPath();
    for(var spk=0;spk<8;spk++){
      var spa=spk/8*Math.PI*2;
      g.moveTo(plzX,plzY);
      g.lineTo(plzX+Math.cos(spa)*plzR,plzY+Math.sin(spa)*plzR2);
    }
    g.stroke();g.restore();
    g.strokeStyle="rgba(220,205,170,.35)";g.lineWidth=Math.max(1,1*k);
    g.beginPath();g.ellipse(plzX,plzY,plzR,plzR2,0.4,0,7);g.stroke();
    g.fillStyle="rgba(120,190,225,.45)";g.beginPath();
    g.ellipse(plzX,plzY,plzR*0.2,plzR2*0.2,0.4,0,7);g.fill();
    /* winding path with warm lamps, clipped inside the park */
    g.strokeStyle="rgba(120,104,74,.34)";g.lineWidth=Math.max(2,3.2*k);
    g.lineCap="round";g.beginPath();
    g.moveTo(X(px0),Y((py0+py1)/2));
    g.quadraticCurveTo(X((px0+px1)/2),Y(py0+(py1-py0)*0.22),
      X(px1),Y((py0+py1)/2));
    g.stroke();
    g.strokeStyle="rgba(70,92,64,.3)";g.lineWidth=Math.max(1.4,2*k);
    g.beginPath();
    g.moveTo(X((px0+px1)/2),Y(py0));
    g.quadraticCurveTo(X(px0+(px1-px0)*0.7),Y((py0+py1)/2),
      X((px0+px1)/2),Y(py1));
    g.stroke();
    /* R6 P1-5: spaced individual crowns with gaps/path showing,
       never a filled camouflage rectangle */
    for(var tx=px0,txi=0;tx<px1;tx+=9.6,txi++){
     yield "park canopy";
     for(var ty=py0;ty<py1;ty+=9.6){
      var th=detailHash(tx*1.7,ty*1.3);
      if(th<0.38)continue;
      var tr=(2.6+th*2.9)*k,cx2=X(tx+th*8),cy2=Y(ty+detailHash(ty,tx)*8);
      /* canopy cluster: shadow lobe, body, offset lobe, moonlit top */
      g.fillStyle="rgba(0,0,0,.4)";
      g.beginPath();g.arc(cx2+tr*0.22,cy2+tr*0.3,tr*0.92,0,7);g.fill();
      g.fillStyle=desatHex(SAT.veg,0.42,0.6+th*0.4);
      g.beginPath();g.arc(cx2,cy2,tr,0,7);g.fill();
      g.fillStyle=desatHex(SAT.veg,0.42,0.82);
      g.beginPath();g.arc(cx2+tr*0.42,cy2-tr*0.18,tr*0.62,0,7);g.fill();
      g.fillStyle=desatHex(SAT.veg,0.42,1.0);
      g.beginPath();g.arc(cx2-tr*0.3,cy2-tr*0.34,tr*0.52,0,7);g.fill();
      g.fillStyle="rgba(120,180,130,.13)";
      g.beginPath();g.arc(cx2-tr*0.42,cy2-tr*0.46,tr*0.26,0,7);g.fill();
      if(th>0.86){
        g.fillStyle="rgba(255,214,140,.85)";
        g.beginPath();g.arc(cx2+tr*0.7,cy2+tr*0.5,Math.max(1.2,1.1*k),0,7);g.fill();
      }
    }
    }
    g.restore();
    poly(g,pk[0],null,"rgba(110,175,125,.2)",Math.max(1,1.1*k));
  }
  if(isSeattle){
    /* Waterfront wedge between shore and Alaskan Way: promenade,
       lawn, path, tree clusters, lamps — never an empty slab. */
    function shoreBand(off0,off1,fill){
      g.beginPath();
      var started=false;
      for(var wy=-640;wy<=760;wy+=40){
        var wx=seaShoreX(wy)+off0;
        if(!started){g.moveTo(X(wx),Y(wy));started=true;}
        else g.lineTo(X(wx),Y(wy));
      }
      for(var wy2=760;wy2>=-640;wy2-=40)
        g.lineTo(X(seaShoreX(wy2)+off1),Y(wy2));
      g.closePath();g.fillStyle=fill;g.fill();
    }
    shoreBand(6,52,"#33383c");            /* shore apron base */
    shoreBand(15,25,"#243128");           /* planting, desaturated */
    shoreBand(6,13,"#4e524c");            /* promenade pavement, narrower */
    shoreBand(13,15,"rgba(255,214,150,.22)"); /* lit path edge */
    shoreBand(19,21.5,"#3a3e36");         /* walking path in the planting */
    shoreBand(5,6.2,"rgba(190,205,218,.5)"); /* shore rail */
    shoreBand(37,52,"#383d3a");           /* service strip by the road */
    /* planting beds broken into segments + pavement joints, so the
       waterfront never reads as one flat green band */
    for(var sb=-640;sb<760;sb+=34){
      var shb=detailHash(sb*1.7,3);
      g.fillStyle=shb>0.5?"rgba(20,34,24,.55)":"rgba(52,66,54,.4)";
      g.beginPath();
      g.moveTo(X(seaShoreX(sb)+16),Y(sb));
      g.lineTo(X(seaShoreX(sb+30)+16),Y(sb+30));
      g.lineTo(X(seaShoreX(sb+30)+24),Y(sb+30));
      g.lineTo(X(seaShoreX(sb)+24),Y(sb));
      g.closePath();g.fill();
      g.strokeStyle="rgba(16,20,24,.5)";g.lineWidth=Math.max(1,0.8*k);
      g.beginPath();
      g.moveTo(X(seaShoreX(sb)+6),Y(sb));
      g.lineTo(X(seaShoreX(sb)+17),Y(sb));g.stroke();
    }
    for(var ty3=-620;ty3<750;ty3+=26){
      var th4=detailHash(ty3*1.3,7);
      if(th4<0.25)continue;
      var tx3=seaShoreX(ty3)+19+th4*6;
      for(var lb2=0;lb2<4;lb2++){
        var lh2=detailHash(ty3+lb2*13,lb2*7);
        g.fillStyle=lb2?"rgba(30,58,38,.95)":"rgba(22,44,30,.95)";
        g.beginPath();
        g.arc(X(tx3+(lh2-0.5)*9),Y(ty3+(detailHash(lb2,ty3)-0.5)*12),
          (3.4+lh2*2.6)*k,0,7);g.fill();
      }
      if(th4>0.72){ /* promenade lamp */
        g.fillStyle="rgba(255,220,160,.9)";
        g.beginPath();g.arc(X(seaShoreX(ty3)+12),Y(ty3),Math.max(1.2,1.1*k),0,7);g.fill();
      }
    }
    /* riprap + foam softening the hard shoreline */
    g.strokeStyle="rgba(120,130,138,.5)";g.lineWidth=Math.max(1.4,2.6*k);
    g.beginPath();
    for(var sy3=-640;sy3<=760;sy3+=40){
      var sx3=seaShoreX(sy3)+3;
      if(sy3===-640)g.moveTo(X(sx3),Y(sy3));else g.lineTo(X(sx3),Y(sy3));
    }
    g.stroke();
    g.strokeStyle="rgba(190,225,245,.22)";g.lineWidth=Math.max(1,1.6*k);
    g.beginPath();
    for(var sy4=-640;sy4<=760;sy4+=40){
      var sx4=seaShoreX(sy4)-3.5;
      if(sy4===-640)g.moveTo(X(sx4),Y(sy4));else g.lineTo(X(sx4),Y(sy4));
    }
    g.stroke();
  }
  yield "Buildings deepblue nearblack rooftops a"; /* bake slice boundary */
  /* Buildings: deep-blue near-black rooftops (aerial-night reference).
     Parapet rim, inset roof panels, AC units, a rare helipad/skylight,
     and a dotted band of warm lit windows just inside the footprint
     edge, so facades glow without turning the roof into confetti.
     All pre-rendered once; the chase never pays for this detail. */
  var bAng=(currentMap&&currentMap.buildingAngle)||0;
  var helipadSpots=[];
  yield "25D extrude list real footprints roof s"; /* bake slice boundary */
  /* 2.5D extrude list: real footprints (roof sprites cropped after
     the corridor punch) + near-road filler boxes. Heights resolved
     once here; the per-frame pass only culls/sorts/draws. */
  var extrudeList=[],fillerList=[],fallbackCount=0;
  var nzLevels=(d.buildings||[]).map(function(bd){return bd[1]||0;})
    .filter(function(l){return l>0;}).sort(function(a,b){return a-b;});
  var medLevels=nzLevels.length?nzLevels[Math.floor(nzLevels.length/2)]:4;
  var mapCx=(currentMap.bounds.minX+currentMap.bounds.maxX)/2,
      mapCy=(currentMap.bounds.minY+currentMap.bounds.maxY)/2,
      mapDiag=Math.hypot(currentMap.bounds.maxX-currentMap.bounds.minX,
        currentMap.bounds.maxY-currentMap.bounds.minY)||1;
  function resolveLevels(rawLevels,area,cx,cy,hash){
    if(rawLevels>0)return rawLevels;
    fallbackCount++;
    var core=Math.max(0,1-Math.hypot(cx-mapCx,cy-mapCy)/(mapDiag*0.62));
    var est=2+Math.min(4,area/800)+core*core*medLevels*0.75+
      (hash-0.42)*medLevels*0.85;
    return Math.max(2,Math.min(Math.max(8,medLevels*1.6),Math.round(est)));
  }
  var buildingBoxes=(d.buildings||[]).map(function(bd){
    var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(var i=0;i+1<bd[0].length;i+=2){
      x0=Math.min(x0,bd[0][i]);x1=Math.max(x1,bd[0][i]);
      y0=Math.min(y0,bd[0][i+1]);y1=Math.max(y1,bd[0][i+1]);
    }
    return {box:[x0,y0,x1,y1],flat:bd[0]};
  });
  function insideBuilding(x,y,pad){
    pad=pad||0;
    for(var i=0;i<buildingBoxes.length;i++){
      var bb2=buildingBoxes[i].box;
      if(x<bb2[0]-pad||x>bb2[2]+pad||y<bb2[1]-pad||y>bb2[3]+pad)continue;
      if(pointInFlat(x,y,buildingBoxes[i].flat))return true;
    }
    return false;
  }
  yield "Lamps first facade bounce below needs l"; /* bake slice boundary */
  /* Lamps first: facade bounce (below) needs lamp direction, and the
     pools are shadow-cut by the same buildings they bounce off. */
  var lamps=(d.lamps||[]).slice();
  if(lamps.length<(isIndia?175:110)){
    EDGES.forEach(function(e){
      var a=NODES[e.a],bb=NODES[e.b],len=e.len;
      var steps=Math.floor(len/(isIndia?30:40));
      for(var si=1;si<=steps;si++){
        var f=si/(steps+1),side=(e.i+si)%2?1:-1;
        var dx=bb.x-a.x,dy=bb.y-a.y,L=Math.hypot(dx,dy)||1;
        var lampOff=roadDims(e.roadClass).casing/2+1.6;
        lamps.push([a.x+dx*f-dy/L*lampOff*side,a.y+dy*f+dx/L*lampOff*side]);
      }
    });
  }
  yield "Draw a baked light pool with building s"; /* bake slice boundary */
  /* Draw a baked light pool with building shadows CUT out: render to
     a temp tile, punch each nearby footprint's shadow hull (corners
     projected away from the source) with destination-out, then blit.
     Hard shadow edge at the facade; nothing glows behind a building. */
  /* perf round-02: a fresh canvas backing store per lamp/POI pool
     (hundreds per bake) was the lamp-pool allocation spike; reuse
     one tile, resized only when the radius class changes. */
  var poolTile=null;
  function shadowCutPool(lx,ly,radiusM,drawFn){
    var R=Math.ceil(radiusM*k)+2;
    if(!poolTile)poolTile=document.createElement("canvas");
    var tile=poolTile;
    if(tile.width!==R*2||tile.height!==R*2){
      tile.width=R*2;tile.height=R*2;
    }
    var tc=tile.getContext("2d");
    tc.setTransform(1,0,0,1,0,0);
    tc.globalCompositeOperation="source-over";
    tc.globalAlpha=1;
    tc.clearRect(0,0,tile.width,tile.height);
    drawFn(tc,R);
    tc.globalCompositeOperation="destination-out";
    tc.fillStyle="#000";
    (boxGrid[Math.floor(lx/140)+","+Math.floor(ly/140)]||[]).forEach(function(o){
      var bb2=o.box;
      if(lx<bb2[0]-radiusM-70||lx>bb2[2]+radiusM+70||
         ly<bb2[1]-radiusM-70||ly>bb2[3]+radiusM+70)return;
      var pts=[];
      for(var i=0;i+1<o.flat.length;i+=2){
        var vx=o.flat[i],vy=o.flat[i+1];
        pts.push([vx,vy]);
        var dx=vx-lx,dy=vy-ly,dl=Math.hypot(dx,dy)||1;
        var ext=Math.max(radiusM*1.9,dl+radiusM);
        pts.push([lx+dx/dl*ext,ly+dy/dl*ext]);
      }
      var hull=convexHull(pts);
      if(hull.length<3)return;
      tc.beginPath();
      hull.forEach(function(pt,i){
        var tx=R+(pt[0]-lx)*k,ty=R-(pt[1]-ly)*k;
        if(i===0)tc.moveTo(tx,ty);else tc.lineTo(tx,ty);
      });
      tc.closePath();
      /* 1-step penumbra: partial punch just outside the hard edge so
         buildings sit in the light instead of looking pasted on.
         Distance falloff lives in the pool gradient + facade bounce
         (bounce *= 1-d/62), so rims fade with lamp distance. */
      tc.save();tc.globalAlpha=0.45;tc.lineWidth=Math.max(2,3.2*k);
      tc.strokeStyle="#000";tc.stroke();tc.restore();
      tc.fill();
    });
    sctx.drawImage(tile,X(lx)-R,Y(ly)-R);
  }
  var lampCells={};
  lamps.forEach(function(l){
    var kk=Math.floor(l[0]/70)+","+Math.floor(l[1]/70);
    (lampCells[kk]=lampCells[kk]||[]).push(l);
  });
  function nearestLamp(x,y,maxD){
    var best=null,bd=maxD;
    var cx=Math.floor(x/70),cy=Math.floor(y/70);
    for(var gx=cx-1;gx<=cx+1;gx++)for(var gy=cy-1;gy<=cy+1;gy++){
      var list=lampCells[gx+","+gy]||[];
      for(var i=0;i<list.length;i++){
        var dd=Math.hypot(list[i][0]-x,list[i][1]-y);
        if(dd<bd){bd=dd;best=list[i];}
      }
    }
    return best?{x:best[0],y:best[1],d:bd}:null;
  }
  var boxGrid={};
  buildingBoxes.forEach(function(o){
    var x0=Math.floor((o.box[0]-90)/140),x1=Math.floor((o.box[2]+90)/140);
    var y0=Math.floor((o.box[1]-90)/140),y1=Math.floor((o.box[3]+90)/140);
    for(var gx=x0;gx<=x1;gx++)for(var gy=y0;gy<=y1;gy++){
      var kk=gx+","+gy;(boxGrid[kk]=boxGrid[kk]||[]).push(o);
    }
  });
  yield "Filler rooftops quiet procedural blocks"; /* bake slice boundary */
  /* Filler rooftops: quiet procedural blocks only where OSM has no
     footprint, off-road, outside parks/water — sparse districts
     (Chennai) get the same dense night-city read as downtown. */
  {
    var realBoxes=buildingBoxes.map(function(o){
      return [o.box[0]-5,o.box[1]-5,o.box[2]+5,o.box[3]+5];
    });
    /* spatial buckets so the one-time filler pass stays fast on
       city switch: real-building boxes + road edges by 140m cell */
    var boxCells={},edgeCells={};
    function cellKey(cx3,cy3){return cx3+","+cy3;}
    realBoxes.forEach(function(rb2){
      var cx0=Math.floor(rb2[0]/140),cx1=Math.floor(rb2[2]/140);
      var cy0=Math.floor(rb2[1]/140),cy1=Math.floor(rb2[3]/140);
      for(var gx2=cx0;gx2<=cx1;gx2++)for(var gy2=cy0;gy2<=cy1;gy2++){
        var kk=cellKey(gx2,gy2);
        (boxCells[kk]=boxCells[kk]||[]).push(rb2);
      }
    });
    EDGES.forEach(function(e){
      var a=NODES[e.a],b2=NODES[e.b];
      var x0=Math.min(a.x,b2.x)-320,x1=Math.max(a.x,b2.x)+320;
      var y0=Math.min(a.y,b2.y)-320,y1=Math.max(a.y,b2.y)+320;
      var cx0=Math.floor(x0/140),cx1=Math.floor(x1/140);
      var cy0=Math.floor(y0/140),cy1=Math.floor(y1/140);
      for(var gx2=cx0;gx2<=cx1;gx2++)for(var gy2=cy0;gy2<=cy1;gy2++){
        var kk=cellKey(gx2,gy2);
        (edgeCells[kk]=edgeCells[kk]||[]).push(e);
      }
    });
    function fastDistToRoad(x,y){
      var list=edgeCells[cellKey(Math.floor(x/140),Math.floor(y/140))]||[];
      if(!list.length)return 340; /* beyond bucket range: distant filler */
      var best2=1e18;
      for(var i=0;i<list.length;i++){
        var e=list[i],a=NODES[e.a],b2=NODES[e.b];
        var dx=b2.x-a.x,dy=b2.y-a.y,L2=dx*dx+dy*dy||1;
        var t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/L2));
        var ex=x-(a.x+dx*t),ey=y-(a.y+dy*t),d2=ex*ex+ey*ey;
        if(d2<best2){best2=d2;if(best2<900)break;}
      }
      return Math.sqrt(best2);
    }
    var ca2=Math.cos(bAng),sa2=Math.sin(bAng);
    var bb=currentMap.bounds,diag2=Math.hypot(bb.maxX-bb.minX,bb.maxY-bb.minY);
    var placedFiller={}; /* R3 P0-5: filler-vs-filler spacing hash */
    var fStep=(isDelhi||isBengaluru||isChennai)?40:(isIndia?36:42); /* r2 merged filler parcels */
    for(var fu=-diag2/2-340;fu<diag2/2+340;fu+=fStep){
      yield "filler row"; /* chunked bake: no 1s slice */
      for(var fv=-diag2/2-340,fvi=0;fv<diag2/2+340;fv+=fStep,fvi++){
      if(fvi%3===2)yield "filler row"; /* perf r1 slice cap */
      var fx=(bb.minX+bb.maxX)/2+fu*ca2-fv*sa2;
      var fy=(bb.minY+bb.maxY)/2+fu*sa2+fv*ca2;
      if(fx<bb.minX-225||fx>bb.maxX+225||fy<bb.minY-225||fy>bb.maxY+225)continue;
      var fh=detailHash(fx*1.31,fy*0.97);
      if(fh<(isIndia?0.002:0.03))continue;
      var dRoad2=fastDistToRoad(fx,fy);
      /* Low distant blocks to the frame edge (Chennai west, Toronto
         east of Yonge): never near a road (no LOS lie), fading with
         distance so far filler is ground texture, not fake towers. */
      if(dRoad2<36||dRoad2>(isIndia?540:470))continue;
      var blocked=false;
      var nearBoxes=boxCells[cellKey(Math.floor(fx/140),Math.floor(fy/140))]||[];
      /* R3 P0-5: rect-aware rejection (was centre-only, so filler
         slabs overlapped real footprints and each other = Tokyo
         dominoes). Filler half-extent ~11m + 4m breathing gap. */
      for(var bi=0;bi<nearBoxes.length;bi++){
        var rb2=nearBoxes[bi];
        if(fx>rb2[0]-20&&fx<rb2[2]+20&&fy>rb2[1]-20&&fy<rb2[3]+20){
          blocked=true;break;}
      }
      if(blocked)continue;
      var pfKey=Math.floor(fx/40)+","+Math.floor(fy/40);
      for(var pfx=-1;pfx<=1&&!blocked;pfx++)
        for(var pfy=-1;pfy<=1;pfy++){
          var pfList=placedFiller[(Math.floor(fx/40)+pfx)+","+
            (Math.floor(fy/40)+pfy)]||[];
          for(var pfi=0;pfi<pfList.length;pfi++)
            if(Math.hypot(pfList[pfi][0]-fx,pfList[pfi][1]-fy)<
               (isIndia?30:34)){blocked=true;break;}
        }
      if(blocked)continue;
      if(nearBoxes.length>14)continue; /* R5: dense real fabric needs no second skyline */
      (placedFiller[pfKey]=placedFiller[pfKey]||[]).push([fx,fy]);
      (d.parks||[]).forEach(function(pk){if(pointInFlat(fx,fy,pk[0]))blocked=true;});
      (d.water||[]).forEach(function(w){if(pointInFlat(fx,fy,w[0]))blocked=true;});
      if(currentMap&&currentMap.water&&currentMap.water.points){
        var wflat=[];currentMap.water.points.forEach(function(pt){wflat.push(pt[0],pt[1]);});
        if(pointInFlat(fx,fy,wflat))blocked=true; /* no filler in the bay */
      }
      if(blocked)continue;
      if(isSeattle&&fx<seaShoreX(fy)+46)continue; /* promenade, not filler */
      /* city green/water cull: filler never builds on palace/
         Hibiya/bay/Sumida (Tokyo) or squares/parks/Thames */
      if(isTokyo&&typeof tokOnGreen==="function"&&
         tokOnGreen(fx,fy))continue;
      if(isParis&&typeof parOnGreen==="function"&&
         parOnGreen(fx,fy))continue;
      if(isSydney&&typeof sydOnGreen==="function"&&
         sydOnGreen(fx,fy))continue;
      if(isDubai&&typeof dubOnGreen==="function"&&
         dubOnGreen(fx,fy))continue;
      if(isPondicherry&&typeof ponOnGreen==="function"&&
         ponOnGreen(fx,fy))continue;
      if(isLondon&&typeof lonOnGreen==="function"&&
         lonOnGreen(fx,fy))continue;
      /* R3: footprint smaller than the placement step (was wider
         than the 26m step, guaranteeing overlap) */
      var fw=((isIndia?27:30)+detailHash(fx*3,fy)*(isIndia?9:10))*k,
          fhh=((isIndia?25:27)+detailHash(fy,fx*3)*(isIndia?8:9))*k;
      /* r2: min dimension 25m (~16px district), typical ~30m */
      /* Same material as real rooftops: value range, parapet rim,
         soft SE shadow. No cross-lines, no bright outline — filler
         must not read as blueprint next to real buildings. */
      var fFade=dRoad2>240?Math.max(0.45,1-(dRoad2-240)/420):1;
      /* filler height: low near streets, taller toward the core;
         near-road filler also extrudes dynamically (screen lean) */
      var fCore=Math.max(0,1-Math.hypot(fx-mapCx,fy-mapCy)/(mapDiag*0.62));
      var fLevels=Math.max(2,Math.round(2+fh*3+
        fCore*fCore*(medLevels>15?6:4)));
      /* dense real fabric (Tokyo/NYC): filler stays low infill,
         never a second skyline stacked over the real one */
      if(nearBoxes.length>7)fLevels=Math.min(fLevels,4);
      var fRoof=fabricRoofHex(SAT.roofs,fx,fy,fh); /* district family */
      if(isDelhi&&typeof delDistrict==="function"){
        /* Delhi archetype fabric at mid-zoom: CP pale colonnade,
           Lutyens sandstone, market brick, old-Delhi warm dense */
        var fDist=delDistrict(fx,fy);
        var fPal=fDist==="cp"?["#d8d0bc","#cfc6b2","#e2dac6"]:
          fDist==="lutyens"?["#b98a5e","#a87f56","#c9a06a"]:
          fDist==="oldDelhi"?["#9a5a3a","#8a4a34","#a86a42"]:
          ["#a3947c","#9a8c74","#8d8070"];
        fRoof=fabricRoofHex(fPal,fx,fy,fh);
      }
      if(isBengaluru&&typeof benDistrict==="function"){
        /* Bengaluru archetype fabric at mid-zoom: MG pale
           commercial, Cubbon granite, retail warm, cantonment
           tile, tech glass-grey; canopy breaks the checker */
        var bDist=benDistrict(fx,fy);
        var bPal=bDist==="mg"?["#9aa092","#ada696","#8d9484"]:
          bDist==="cubbon"?["#8a8674","#968f7c","#7d7a6c"]:
          bDist==="retail"?["#a08e72","#94866e","#86765e"]:
          bDist==="cantonment"?["#96866e","#a08e72","#8a7a66"]:
          bDist==="tech"?["#7c8a92","#8d9aa2","#6e7c84"]:
          ["#8a8e7e","#94987f","#7e8272"];
        fRoof=fabricRoofHex(bPal,fx,fy,fh);
      }
      if(isChennai&&typeof cheDistrict==="function"){
        /* Chennai archetype fabric at mid-zoom: Anna Salai pale
           slab, Triplicane warm brick, Egmore stone, Royapettah
           tile, south grey-green; canopy breaks the checker */
        var cDist=cheDistrict(fx,fy);
        var cPal=cDist==="anna"?["#b5a58e","#a89a86","#9a8c74"]:
          cDist==="triplicane"?["#a8886c","#9a7a62","#8c6c54"]:
          cDist==="egmore"?["#b0a088","#a3947c","#94866e"]:
          cDist==="royapettah"?["#a08e72","#96866e","#86765e"]:
          cDist==="south"?["#9aa092","#8d9484","#7e887a"]:
          ["#a89a86","#9a8c74","#8d8070"];
        fRoof=fabricRoofHex(cPal,fx,fy,fh);
      }
      if(isLasVegas&&typeof lvDistrict==="function"){
        /* Las Vegas fabric at mid-zoom: Strip resort tan,
           east service pale, west freeway warm, north/south
           desert suburb; neon trim is scene-layer, not filler */
        var vDist=lvDistrict(fx,fy);
        var vPal=vDist==="strip"?["#c0b096","#b2a48e","#9a8f7e"]:
          vDist==="eastService"?["#b5a58e","#a89a86","#9a8c74"]:
          vDist==="westFreeway"?["#a08e72","#96866e","#86765e"]:
          vDist==="north"?["#b0a088","#a3947c","#94866e"]:
          ["#a89a86","#9a8c74","#8d8070"];
        fRoof=fabricRoofHex(vPal,fx,fy,fh);
      }
      if(isLondon&&typeof lonDistrict==="function"){
        /* London fabric at mid-zoom: Mayfair stucco cream,
           Soho stock brick, Regent stone, Oxford pale, slate */
        var lDist=lonDistrict(fx,fy);
        var lPal=lDist==="mayfair"?["#cbbfa4","#bfae92","#8a7f72"]:
          lDist==="soho"?["#9a7a5e","#8a6a52","#7a6a5c"]:
          lDist==="oxford"?["#b8ab90","#9c8f78","#857d74"]:
          lDist==="stjames"?["#c0b096","#a3947c","#857d74"]:
          ["#c4b89e","#a89a82","#857d74"];
        fRoof=fabricRoofHex(lPal,fx,fy,fh);
      }
      if(isTokyo&&typeof tokDistrict==="function"){
        var tdist=tokDistrict(fx,fy);
        var tLight=fabricValue(fx,fy)>0.5; /* r2 value district */
        fRoof=tdist==="ginza"?(tLight?"#7a7e84":"#626a72"):
          tdist==="marunouchi"?(tLight?"#6a7682":"#5c6a74"):
          tdist==="shibuya"||tdist==="shinjuku"?(tLight?"#6c727e":"#565e6a"):
          (tLight?"#767a80":"#5e646c");
      }
      if(isParis&&typeof parDistrict==="function"){
        /* Paris fabric: zinc mansard grey-blue over limestone,
           value variation, dormer/chimney read in backdrop */
        var pDist=parDistrict(fx,fy);
        var pPal=pDist==="marais"?["#6e767f","#5f666f","#7a828c"]:
          pDist==="haussmann"?["#7a828c","#6a727c","#868e98"]:
          pDist==="quai"?["#6c747e","#5e666f","#788089"]:
          ["#727a84","#646c76","#7e868f"];
        fRoof=fabricRoofHex(pPal,fx,fy,fh);
      }
      if(isSydney&&typeof sydDistrict==="function"){
        /* Sydney fabric: sandstone warm Rocks/Macquarie,
           glass CBD, harbour grey-green */
        var sDist=sydDistrict(fx,fy);
        var sPal=sDist==="rocks"?["#9a8464","#8a7452","#7a6a52"]:
          sDist==="macquarie"?["#a89474","#96866a","#857558"]:
          sDist==="martin"?["#a08c6c","#8f7c5e","#7d6c50"]:
          sDist==="quay"?["#8a7c66","#7a6e5a","#6e6252"]:
          ["#7a8288","#6a7278","#8a8d88"];
        fRoof=fabricRoofHex(sPal,fx,fy,fh);
      }
      if(isDubai&&typeof dubDistrict==="function"){
        /* Dubai fabric: glass downtown, sand/white Business
           Bay, pale boulevard podiums */
        var dDist=dubDistrict(fx,fy);
        var dPal=dDist==="downtown"?["#8d99a2","#7a8894","#a8b0b6"]:
          dDist==="boulevard"?["#b0a58e","#9aa6ae","#c8bca0"]:
          ["#a8b0b6","#c2b498","#d0c2a4"];
        fRoof=fabricRoofHex(dPal,fx,fy,fh);
      }
      if(isPondicherry&&typeof ponDistrict==="function"){
        /* Pondicherry fabric: yellow/white colonial White
           Town, warm Franco-Tamil west of the canal */
        var pDist2=ponDistrict(fx,fy);
        var pPal2=pDist2==="tamil"?["#c96f4a","#b98a4e","#a8763e"]:
          ["#e3b23c","#f2ead8","#d9a441","#efe3c2"];
        fRoof=fabricRoofHex(pPal2,fx,fy,fh);
      }
      if(isNewYork&&typeof nycDistrict==="function"){
        /* NYC fabric at mid-zoom: limestone midtown, warm
           theatre, brownstone murray/upper, glass hudson yards */
        var nDist=nycDistrict(fx,fy);
        /* Round-2 P0-3: desaturated grey/brown/blue-grey,
           variation in value not hue (was pastel containers) */
        var nPal=nDist==="theatre"?["#6e5c4e","#5f5044","#66584c"]:
          nDist==="murrayhill"?["#6a5548","#5c4a3e","#74604f"]:
          nDist==="hudsonyards"?["#5c6a74","#4e5c66","#687680"]:
          nDist==="downtown"?["#5c7282","#4e6474","#687e8e"]:
          ["#6a655c","#5c574f","#746e63"];
        fRoof=fabricRoofHex(nPal,fx,fy,fh);
      }
      if(dRoad2<270){
        var flDesat=isIndia?0.3:isNewYork?0.42:
          (currentTheme&&currentTheme.id==="seattle"?0.3:0.38);
        var flF=(isDelhi||isBengaluru||isChennai||isLasVegas||isLondon||isNewYork||isTokyo||isParis||isSydney||isDubai||isPondicherry)?
          0.68+0.1*fabricValue(fx,fy)+(fh-0.5)*0.03:
          0.56+0.1*fabricValue(fx,fy)+(fh-0.5)*0.03;
          /* r2: value from district field */
        var flEn=makeFillerEntry(fx,fy,fw/k,fhh/k,bAng,fh,fLevels,
          desatHex(fRoof,flDesat,flF),desatHex(fRoof,flDesat,flF*0.72),
          desatHex(fRoof,flDesat,Math.min(1.25,flF*1.18)));
        flEn.fade=fFade;
        var fSeed=detailHash(fx*3.1+17,fy*2.7-5);
        stampArchetype(flEn,assignBuildingArchetype({
          /* NYC round-2 P0-3: filler levels 2-8 gated deco
             (>=6) rare and glass (>=10) out entirely, so
             brownstone+theatre carpeted Midtown. Assign NYC
             filler as the midtown tower it infills. */
          city:archCity,levels:isNewYork?
            Math.max(fLevels,30):fLevels,area:flEn.area,
          district:isToronto?torArchetypeDistrict(fx,fy):
            (isMumbai?mumArchetypeDistrict(fx,fy):
            (isDelhi?delArchetypeDistrict(fx,fy):
            (isBengaluru?benArchetypeDistrict(fx,fy):
            (isChennai?cheArchetypeDistrict(fx,fy):
            (isLasVegas?lvArchetypeDistrict(fx,fy):
            (isLondon?lonArchetypeDistrict(fx,fy):
            (isNewYork?nycArchetypeDistrict(fx,fy):
            (isTokyo?tokArchetypeDistrict(fx,fy):
            (isParis?parArchetypeDistrict(fx,fy):
            (isSydney?sydArchetypeDistrict(fx,fy):
            (isDubai?dubArchetypeDistrict(fx,fy):
            (isPondicherry?ponArchetypeDistrict(fx,fy):
            seaDistrict(fx,fy))))))))))))),poiKind:null,poiDist:1e9,
          seed:fSeed}),fSeed);
        fillerList.push(flEn);
      }
      basectx.save();basectx.translate(X(fx),Y(fy));basectx.rotate(-bAng);
      basectx.globalAlpha=fFade;
      basectx.fillStyle="rgba(4,8,16,.46)";
      basectx.fillRect(-fw/2+(2+fLevels*0.9)*k,-fhh/2+(3+fLevels*1.2)*k,fw,fhh);
      basectx.fillStyle=isDelhi?"rgba(84,66,50,.92)":
        isBengaluru?"rgba(66,74,64,.92)":
        isChennai?"rgba(84,74,60,.92)":
        isLasVegas?"rgba(92,78,60,.92)":
        isLondon?"rgba(74,72,68,.92)":
        isNewYork?"rgba(66,70,76,.92)":
        isTokyo?"rgba(66,70,78,.92)":
        isParis?"rgba(95,92,85,.92)":
        isSydney?"rgba(70,82,76,.92)":
        isDubai?"rgba(110,96,74,.92)":
        isPondicherry?"rgba(110,92,60,.92)":
        "rgba(54,64,82,.92)"; /* SE wall plane (city warm) */
      basectx.fillRect(-fw/2+(1+fLevels*0.42)*k,-fhh/2+(1.4+fLevels*0.55)*k,fw,fhh);
      basectx.fillStyle=desatHex(fRoof,isIndia?0.3:(currentTheme&&currentTheme.id==="seattle"?0.3:0.38),
        (isDelhi||isBengaluru||isChennai||isLasVegas||isLondon||isNewYork||isTokyo||isParis||isSydney||isDubai||isPondicherry)?
        0.66+0.16*fabricValue(fx,fy)+(fh-0.5)*0.04:
        0.52+0.16*fabricValue(fx,fy)+(fh-0.5)*0.04);
      basectx.fillRect(-fw/2,-fhh/2,fw,fhh);
      basectx.fillStyle="rgba(190,215,250,.06)";
      basectx.fillRect(-fw/2,-fhh/2,fw,fhh*0.4);
      /* inset roof panel, solid, like real penthouse props */
      if(fh>0.42){ /* inset volume, position/size seeded per block */
        var fpx=(detailHash(fx*1.9,fy)-0.5)*fw*0.34;
        var fpy=(detailHash(fy*1.7,fx)-0.5)*fhh*0.34;
        var fpw=fw*(0.3+fh*0.3),fph=fhh*(0.26+detailHash(fx,fy*3)*0.3);
        basectx.fillStyle="rgba(4,7,13,.35)";
        basectx.fillRect(fpx-fpw/2+1.5*k,fpy-fph/2+2*k,fpw,fph);
        basectx.fillStyle=desatHex(fRoof,isIndia?0.28:0.38,
          0.86+0.12*fabricValue(fx,fy)+(fh-0.5)*0.04);
        basectx.fillRect(fpx-fpw/2,fpy-fph/2,fpw,fph);
        basectx.fillStyle="rgba(255,255,255,.08)";
        basectx.fillRect(fpx-fpw/2,fpy-fph/2,fpw,Math.max(1,1.2*k));
        if(fh>0.78){ /* small vent cylinder beside the volume */
          basectx.fillStyle="rgba(150,160,172,.9)";
          basectx.beginPath();
          basectx.arc(fpx+fpw*0.62,fpy+fph*0.3,Math.max(1.2,1.5*k),0,7);basectx.fill();
          basectx.fillStyle="rgba(30,38,48,.8)";
          basectx.beginPath();
          basectx.arc(fpx+fpw*0.62,fpy+fph*0.3,Math.max(0.7,0.8*k),0,7);basectx.fill();
        }
      }
      basectx.strokeStyle="rgba(4,7,13,.7)";basectx.lineWidth=Math.max(1.3,1.6*k);
      basectx.strokeRect(-fw/2,-fhh/2,fw,fhh);
      basectx.strokeStyle="rgba(170,200,240,.16)";basectx.lineWidth=Math.max(1,1.1*k);
      basectx.strokeRect(-fw/2,-fhh/2,fw,fhh);
      if(fh>(isIndia?0.24:0.38)){ /* low filler: two window rows + a side column,
                      inhabited read, never a lit rim */
        for(var fwr=0;fwr<2;fwr++)for(var fwi=0;fwi<5;fwi++){
          var fh2=detailHash(fx+fwi*13+fwr*7,fy-fwi*7-fwr*11);
          if(fh2<0.55)continue;
          basectx.fillStyle="rgba(255,205,130,"+(0.12+fh2*0.18)+")";
          basectx.fillRect(-fw/2+(3.5+fwi*4.2)*k,
            fhh/2-(3.8+fwr*2.8)*k,1.9*k,1.3*k);
        }
        for(var fwi2=0;fwi2<3;fwi2++){
          var fh3=detailHash(fx-fwi2*9,fy+fwi2*15);
          if(fh3<0.48)continue;
          basectx.fillStyle="rgba(255,205,130,"+(0.15+fh3*0.2)+")";
          basectx.fillRect(fw/2-3.6*k,-fhh/2+(3.5+fwi2*4.4)*k,1.6*k,2.4*k);
        }
      }
      /* bounce: warm rim on the filler side facing the nearest lamp,
         opposite sides stay dark */
      var nl=nearestLamp(fx,fy,58);
      if(nl){
        var ddx=(nl.x-fx)*k,ddy=-(nl.y-fy)*k;
        var ca3=Math.cos(bAng),sa3=Math.sin(bAng);
        var llx=ca3*ddx-sa3*ddy,lly=sa3*ddx+ca3*ddy;
        var bAlpha=0.2*(1-nl.d/58)*fFade;
        basectx.fillStyle="rgba(255,190,100,"+bAlpha+")";
        if(Math.abs(llx)>Math.abs(lly))
          basectx.fillRect(llx>0?fw/2-2.2*k:-fw/2,-fhh/2,2.2*k,fhh);
        else
          basectx.fillRect(-fw/2,lly>0?fhh/2-2.2*k:-fhh/2,fw,2.2*k);
      }
      basectx.restore();
    }
    } /* fu rows */
  }
  for(var bdi=0;bdi<(d.buildings||[]).length;bdi++){
    yield "buildings"; /* chunked bake */
    var bd=d.buildings[bdi];
    var flat=bd[0],levels=bd[1]||0;
    var cx=0,cy=0,n=flat.length/2;
    if(isSeattle){
      var tcx=0,tcy=0;
      for(var wi=0;wi+1<flat.length;wi+=2){tcx+=flat[wi];tcy+=flat[wi+1];}
      if(tcx/n<seaShoreX(tcy/n)+34)continue; /* pier shed: dynamic pier owns it (curved shore margin) */
    }
    var bx0=1e9,bx1=-1e9,by0=1e9,by1=-1e9;
    for(var i=0;i+1<flat.length;i+=2){
      cx+=flat[i];cy+=flat[i+1];
      bx0=Math.min(bx0,flat[i]);bx1=Math.max(bx1,flat[i]);
      by0=Math.min(by0,flat[i+1]);by1=Math.max(by1,flat[i+1]);
    }
    cx/=n;cy/=n;
    var bw=bx1-bx0,bh=by1-by0,h=detailHash(cx,cy);
    var levelsEff=resolveLevels(levels,bw*bh,cx,cy,h);
    /* footprint shape: slivers must not extrude (black sail P0-3).
       Width = 2*area/longest edge (triangle altitude); fill = area
       over bbox. Gated buildings draw as flat opaque roofs. */
    var fpArea=0,fpLong=0;
    for(var fai=0;fai+1<flat.length;fai+=2){
      var faj=(fai+2)%flat.length;
      fpArea+=flat[fai]*flat[faj+1]-flat[faj]*flat[fai+1];
      fpLong=Math.max(fpLong,Math.hypot(flat[faj]-flat[fai],
        flat[faj+1]-flat[fai+1]));
    }
    fpArea=Math.abs(fpArea/2);
    var fpWidth=fpLong?2*fpArea/fpLong:0;
    var fpFill=fpArea/Math.max(1,bw*bh);
    var flatOnly=fpArea<150||fpWidth<7.5||(fpFill<0.14&&fpArea<1200);
    var facadePx=flatOnly?0:Math.min(facadePxForLevels(levelsEff),
      Math.max(18,Math.min(bw,bh)*EXTRUDE.gameSc*1.05));
    var hVis=facadePx; /* shadow/exO scaling below reads facade px */
    var tall=Math.min(1,levelsEff/14);
    /* height drop shadow: baked offsets, consistent SE direction,
       offset grows with visual height (no shadowBlur anywhere);
       the buildings layer occludes cone/lamp light, so the shadow
       is cut by the same mass that casts it */
    var shX=2+Math.min(26,hVis*0.34),shY=3+Math.min(32,hVis*0.42);
    [[0.34,0.36],[0.67,0.23],[1,0.14]].forEach(function(st){
      basectx.save();basectx.translate(shX*st[0]*k,shY*st[0]*k);
      poly(basectx,flat,"rgba(4,8,16,"+st[1]+")");basectx.restore();
    });
    /* rooftop: cool near-black, per-building value/hue variation,
       diagonal gradient = faked bevel light (normal-map equivalent) */
    var warm=h>0.78?4:0;
    /* Chennai: lift roof value + warmth against the darker ground so
       roof-to-street separation matches downtown Seattle. */
    var tint=((currentTheme&&currentTheme.roofTint)||[0,0,0]).map(function(v){return v*2.6;});
    var roofBase=SAT.roofs[Math.floor(detailHash(cx*7,cy*3)*97)%SAT.roofs.length];
    var desat=isIndia?0.2:(currentTheme&&currentTheme.id==="seattle"?0.28:0.46);
    /* height shading: tall roofs catch more sky, low roofs sit dark */
    var roofF=0.5+h*0.26+tall*0.14;
    /* luminance cap: pale bases (white/tan roofs) must not blow out
       into blank slabs under the lamp grade */
    var rbN=parseInt(roofBase.slice(1),16);
    var rbLum=0.299*((rbN>>16)&255)+0.587*((rbN>>8)&255)+0.114*(rbN&255);
    if(rbLum>150)roofF*=0.64;else if(rbLum>122)roofF*=0.79; /* no blank beige slabs */
    if(bw*bh>2200&&rbLum>105)roofF*=0.86;
    /* Facade extrusion: the roof plane sits offset NW of the footprint
       base, SE/SW walls show as shaded planes with window ticks.
       Height from OSM levels, capped so towers never swallow streets
       (road corridor punch below trims any overhang). */
    var exO=0.8+Math.min(6,hVis*0.09),eyO=-(1+Math.min(7.5,hVis*0.11));
    if(levelsEff>=2)for(var fe=0;fe+1<flat.length;fe+=2){
      var fx1=flat[fe],fy1=flat[fe+1];
      var fx2=flat[(fe+2)%flat.length],fy2=flat[(fe+3)%flat.length];
      var fdx=fx2-fx1,fdy=fy2-fy1,flen=Math.hypot(fdx,fdy)||1;
      var fnx=fdy/flen,fny=-fdx/flen;
      var fmx=(fx1+fx2)/2,fmy=(fy1+fy2)/2;
      if((fmx+fnx-cx)*(fmx-cx)+(fmy+fny-cy)*(fmy-cy)<0){fnx=-fnx;fny=-fny;}
      var facing=(fnx*exO+fny*eyO)/(Math.hypot(exO,eyO)||1);
      if(facing<0.12||flen<6)continue;
      var southness=Math.max(0,-fny),eastness=Math.max(0,fnx);
      bctx.beginPath();
      bctx.moveTo(X(fx1),Y(fy1));bctx.lineTo(X(fx2),Y(fy2));
      bctx.lineTo(X(fx2+exO),Y(fy2+eyO));bctx.lineTo(X(fx1+exO),Y(fy1+eyO));
      bctx.closePath();
      bctx.fillStyle=isDelhi?(southness>eastness?
        "rgba(96,76,58,.92)":"rgba(70,58,46,.92)"):
        isBengaluru?(southness>eastness?
        "rgba(82,88,76,.92)":"rgba(58,66,60,.92)"):
        isChennai?(southness>eastness?
        "rgba(96,82,64,.92)":"rgba(70,60,48,.92)"):
        isLasVegas?(southness>eastness?
        "rgba(104,88,66,.92)":"rgba(76,64,50,.92)"):
        isLondon?(southness>eastness?
        "rgba(92,86,76,.92)":"rgba(64,66,70,.92)"):
        isNewYork?(southness>eastness?
        "rgba(96,86,74,.92)":"rgba(62,68,78,.92)"):
        isTokyo?(southness>eastness?
        "rgba(88,90,98,.92)":"rgba(58,64,76,.92)"):
        isParis?(southness>eastness?
        "rgba(104,94,80,.92)":"rgba(70,66,62,.92)"):
        isSydney?(southness>eastness?
        "rgba(112,98,78,.92)":"rgba(72,78,72,.92)"):
        isDubai?(southness>eastness?
        "rgba(150,134,106,.92)":"rgba(110,96,74,.92)"):
        isPondicherry?(southness>eastness?
        "rgba(190,150,80,.92)":"rgba(120,100,64,.92)"):
        (southness>eastness?
        "rgba(58,50,48,.92)":"rgba(34,42,56,.92)");
      bctx.fill();
      if(levelsEff>=4){ /* window ticks on the wall plane */
        var wsteps=Math.floor(flen/4.2);
        for(var wst2=0;wst2<wsteps;wst2++){
          var wf2=(wst2+0.5)/Math.max(1,wsteps);
          var wpx2=fx1+fdx*wf2,wpy2=fy1+fdy*wf2;
          for(var wrow=0;wrow<2;wrow++){
            var wt=0.34+wrow*0.34;
            var wh2=detailHash(wpx2*1.9+wrow*17,wpy2*1.5-wrow*11);
            if(wh2<0.42)continue;
            bctx.fillStyle=wh2>0.86?"rgba(190,224,255,.5)":
              alphaRgba("255,205,130",0.22+wh2*0.3);
            bctx.fillRect(X(wpx2+exO*wt)-1.1*k,Y(wpy2+eyO*wt)-0.7*k,
              2.2*k,1.4*k);
          }
        }
      }
    }
    /* extrude entry: edges with outward world normals precomputed */
    var exEdges=[];
    for(var ee=0;ee+1<flat.length;ee+=2){
      var ex1=flat[ee],ey1=flat[ee+1];
      var ex2=flat[(ee+2)%flat.length],ey2=flat[(ee+3)%flat.length];
      var edx=ex2-ex1,edy=ey2-ey1,elen=Math.hypot(edx,edy);
      if(elen<3)continue;
      var enx=edy/elen,eny=-edx/elen;
      var emx=(ex1+ex2)/2,emy=(ey1+ey2)/2;
      if((emx+enx-cx)*(emx-cx)+(emy+eny-cy)*(emy-cy)<0){enx=-enx;eny=-eny;}
      exEdges.push({x1:ex1,y1:ey1,x2:ex2,y2:ey2,nx:enx,ny:eny,len:elen});
    }
    var fam=buildingFamily(h,levelsEff,fpArea);
    var enGlass=fam.facade==="glass";
    exEdges.forEach(function(ed){
      ed.colour=facadeColourFor(fam.facade,h,ed.nx,ed.ny);
      ed.lit=facadeLit(ed.nx,ed.ny);
    });
    var enNew={flat:flat,cx:cx,cy:cy,bx0:bx0,bx1:bx1,by0:by0,by1:by1,
      levels:levelsEff,rawLevels:levels,facadePx:facadePx,hash:h,
      edges:exEdges,glass:enGlass,family:fam.facade,roofMat:fam.roof,
      flatOnly:flatOnly,area:fpArea,
      suppress:fpWidth<7.5||fpArea<150,
      roofFill:tintHex(desatHex(roofBase,desat,roofF),fam),
      roofDark:tintHex(desatHex(roofBase,desat,roofF*0.72),fam),
      roofLite:tintHex(desatHex(roofBase,desat,
        Math.min(1.25,roofF*1.18)),fam),
      cache:null};
    /* archetype from form + district + nearest POI kind (Seattle) */
    var archSeed=detailHash(cx*3.1+17,cy*2.7-5);
    var poiNear=(isSeattle||isToronto||isMumbai||isDelhi||
      isBengaluru||isChennai||isLasVegas||isLondon||isNewYork||isTokyo||isParis||isSydney||isDubai||isPondicherry)?nearestPoiKind(cx,cy):
      {kind:null,dist:1e9};
    stampArchetype(enNew,assignBuildingArchetype({
      city:archCity,levels:levelsEff,area:fpArea,
      district:isToronto?torArchetypeDistrict(cx,cy):
        (isMumbai?mumArchetypeDistrict(cx,cy):
        (isDelhi?delArchetypeDistrict(cx,cy):
        (isBengaluru?benArchetypeDistrict(cx,cy):
        (isChennai?cheArchetypeDistrict(cx,cy):
        (isLasVegas?lvArchetypeDistrict(cx,cy):
        (isLondon?lonArchetypeDistrict(cx,cy):
        (isNewYork?nycArchetypeDistrict(cx,cy):
        (isTokyo?tokArchetypeDistrict(cx,cy):
        (isParis?parArchetypeDistrict(cx,cy):
        (isSydney?sydArchetypeDistrict(cx,cy):
        (isDubai?dubArchetypeDistrict(cx,cy):
        (isPondicherry?ponArchetypeDistrict(cx,cy):
        seaDistrict(cx,cy))))))))))))),poiKind:poiNear.kind,
      poiDist:poiNear.dist,seed:archSeed}),archSeed);
    extrudeList.push(enNew);
    var roofGrad=bctx.createLinearGradient(X(bx0),Y(by1),X(bx1),Y(by0));
    roofGrad.addColorStop(0,desatHex(roofBase,desat,roofF*1.16));
    roofGrad.addColorStop(0.55,desatHex(roofBase,desat,roofF));
    roofGrad.addColorStop(1,desatHex(roofBase,desat,roofF*0.8));
    poly(bctx,flat,roofGrad);
    bctx.save();
    bctx.beginPath();
    for(var pi=0;pi+1<flat.length;pi+=2){
      if(pi===0)bctx.moveTo(X(flat[pi]),Y(flat[pi+1]));
      else bctx.lineTo(X(flat[pi]),Y(flat[pi+1]));
    }
    bctx.closePath();bctx.clip();
    yield "building stage";
    /* value-noise patches: large soft light/dark mottling so no roof
       is one flat slab (the satellite read is mostly this) */
    var patches2=Math.max(4,Math.min(14,Math.round(bw*bh/480)));
    for(var pa=0;pa<patches2;pa++){
      var ph3=detailHash(cx+pa*41,cy-pa*29);
      var pw2=(9+ph3*17)*k,phh=(7+detailHash(pa,cx)*13)*k;
      bctx.fillStyle=ph3>0.52?"rgba(255,255,255,.05)":"rgba(0,0,0,.08)";
      bctx.beginPath();
      bctx.ellipse(X(bx0+detailHash(pa*7,cy)*bw),Y(by0+detailHash(cx,pa*11)*bh),
        pw2,phh,ph3*3,0,7);
      bctx.fill();
    }
    /* R4 roof material: per-building noise phase (two scales) so no
       two roofs share a texture, plus ponding/stain weathering */
    yield "building stage";
    noiseOverlay(bctx,X(bx0),Y(by1),bw*k,bh*k,88,k,
      1+Math.floor(h*3),52,0.52,cx%61,cy%47);
    yield "building stage";
    noiseOverlay(bctx,X(bx0),Y(by1),bw*k,bh*k,30,k,
      21+Math.floor(h*3),44,0.36,cy%37,cx%29);
    yield "building stage";
    if(levels<=16&&bw*bh>500){
      var ponds=Math.floor(detailHash(cx*7,cy*3)*3.4);
      for(var pd2=0;pd2<ponds;pd2++){
        var pdh=detailHash(cx+pd2*43,cy-pd2*31);
        bctx.fillStyle="rgba(24,40,58,.34)"; /* ponded water */
        bctx.beginPath();
        bctx.ellipse(X(bx0+(0.2+pdh*0.6)*bw),
          Y(by0+(0.2+detailHash(pd2,cx)*0.6)*bh),
          (5+pdh*9)*k,(3.4+pdh*5)*k,pdh*3,0,7);
        bctx.fill();
        bctx.fillStyle="rgba(170,210,245,.10)";
        bctx.beginPath();
        bctx.ellipse(X(bx0+(0.2+pdh*0.6)*bw)-1.4*k,
          Y(by0+(0.2+detailHash(pd2,cx)*0.6)*bh)-1.2*k,
          (3+pdh*5)*k,(1.8+pdh*2.6)*k,pdh*3,0,7);
        bctx.fill();
      }
      for(var st3=0;st3<3;st3++){ /* rust/dirt streaks */
        var sth=detailHash(cx*3+st3*19,cy*5-st3*13);
        if(sth<0.45)continue;
        bctx.fillStyle=sth>0.8?"rgba(96,64,40,.16)":"rgba(8,12,18,.18)";
        bctx.save();
        bctx.translate(X(bx0+sth*bw),Y(by0+detailHash(st3,cy)*bh));
        bctx.rotate(sth*3.1);
        bctx.fillRect(-(4+sth*7)*k,-0.9*k,(8+sth*14)*k,1.8*k);
        bctx.restore();
      }
    }
    /* parapet: deep inner shadow band + pale cap line just inside,
       plus an SE inner shadow so the tray has a lit and a dark side */
    var parW=5.5+h*6.5; /* parapet depth varies per building */
    poly(bctx,flat,null,alphaRgba("0,0,0",0.34+h*0.2),Math.max(2.4,parW*k));
    bctx.save();bctx.translate(1.4*k,1.8*k);
    poly(bctx,flat,null,"rgba(0,0,0,.24)",Math.max(2,(parW*0.62)*k));
    bctx.restore();
    if(h>0.22) /* some roofs have no pale cap; some metal coping */
      poly(bctx,flat,null,h>0.82?"rgba(214,228,242,.34)":"rgba(230,238,248,.16)",
        Math.max(1,(h>0.82?2.8:1.9)*k));
    /* procedural grain: seeded speckle, matte roughness variation */
    var grainStep=Math.max(4.5,Math.sqrt(Math.max(60,bw*bh))/13);
    yield "building stage";
    for(var gx4=bx0;gx4<bx1;gx4+=grainStep)
      for(var gy4=by0;gy4<by1;gy4+=grainStep){
        var gh2=detailHash(gx4*1.9,gy4*1.4);
        if(gh2<0.4)continue;
        /* independent x/y jitter: shared offset tiled as diamonds */
        var gjx=detailHash(gy4*2.3,gx4*0.7)*grainStep*0.9;
        var gjy=detailHash(gx4*0.9,gy4*2.9)*grainStep*0.9;
        bctx.fillStyle=gh2>0.75?"rgba(255,255,255,.07)":"rgba(0,0,0,.13)";
        bctx.fillRect(X(gx4+gjx),Y(gy4+gjy),
          Math.max(1,(1+gh2*1.3)*k),Math.max(1,(0.8+gh2)*k));
      }
    yield "building stage";
    /* roof material by hash class: membrane seams / standing-seam
       metal / gravel (grain only) / panel grid / India tile rows.
       Feature scale is metres, like the reference aerials. */
    if(bw*bh>380){
      bctx.save();bctx.translate(X(cx),Y(cy));bctx.rotate(-bAng);
      var diag=Math.hypot(bw,bh);
      var mat=h<0.3?"membrane":(h<0.52?"seam":(h<0.68?"gravel":"panel"));
      if(levels>=12&&h>0.42)mat="glass";       /* tower curtain wall */
      else if(levels<=6&&h>0.84)mat="green";   /* planted roof */
      else if(bw*bh>1500&&levels<=10&&h>0.6&&h<=0.72)mat="solar";
      if(isIndia&&h>=0.58&&h<0.86)mat="tile";
      var seamStep=mat==="membrane"?12:(mat==="seam"?4.6:
        (mat==="tile"?2.3:(mat==="glass"?6:16)));
      if(mat==="glass"){ /* desaturated blue-grey curtain, weak sheen */
        var gg=bctx.createLinearGradient(-diag/2*k,-diag/2*k,diag/2*k,diag/2*k);
        gg.addColorStop(0,"rgba(78,98,118,.34)");
        gg.addColorStop(0.45,"rgba(52,70,92,.4)");
        gg.addColorStop(0.62,"rgba(112,138,162,.26)");
        gg.addColorStop(1,"rgba(46,60,78,.34)");
        bctx.fillStyle=gg;bctx.fillRect(-diag/2*k,-diag/2*k,diag*k,diag*k);
      }else if(mat==="green"){
        bctx.fillStyle="rgba(36,48,40,.26)";
        bctx.fillRect(-diag/2*k,-diag/2*k,diag*k,diag*k);
        for(var gp=0;gp<16;gp++){
          var gh3=detailHash(cx+gp*23,cy-gp*19);
          bctx.fillStyle=gh3>0.55?"rgba(46,58,48,.15)":"rgba(32,44,38,.18)";
          bctx.beginPath();
          bctx.arc((gh3-0.5)*bw*0.86*k,(detailHash(gp,cy)-0.5)*bh*0.86*k,
            (4+gh3*8)*k,0,7);bctx.fill();
        }
      }else if(mat==="solar"){ /* R6 P2-4: row pitch/panel size/phase
         vary per building; identical grids were the repetition tell */
        var solPitch=7.5+h*4,solPw=9+h*5,solPh=(h*11%1)*solPitch;
        for(var sr2=-diag/2+8-solPh;sr2<diag/2-8;sr2+=solPitch)
          for(var sc2=-diag/2+8-solPh*0.6;sc2<diag/2-8;sc2+=solPw+2.4){
            if(detailHash(sc2+cx,sr2+cy)<0.2+h*0.22)continue;
            bctx.fillStyle="rgba(30,54,88,.52)";
            bctx.fillRect(sc2*k,sr2*k,solPw*k,(solPitch-2.6)*k);
            bctx.fillStyle="rgba(150,200,245,.18)";
            bctx.fillRect(sc2*k,sr2*k,solPw*k,1.6*k);
          }
      }
      if(mat!=="gravel"&&mat!=="green"&&mat!=="solar"){
        bctx.strokeStyle=mat==="tile"?"rgba(40,18,10,.18)":
          (mat==="glass"?"rgba(14,30,52,.3)":"rgba(8,12,20,.21)");
        bctx.lineWidth=Math.max(1,0.7*k);
        var seamPhase=(h*7.3%1)*seamStep; /* per-building phase */
        bctx.beginPath();
        for(var gx=-diag/2-seamPhase;gx<diag/2;gx+=seamStep){
          bctx.moveTo(gx*k,-diag/2*k);bctx.lineTo(gx*k,diag/2*k);
        }
        if(mat==="membrane"||mat==="panel"||mat==="tile"||mat==="glass")
          for(var gy=-diag/2-seamPhase*0.7;gy<diag/2;gy+=seamStep*(mat==="tile"?2.6:1)){
            bctx.moveTo(-diag/2*k,gy*k);bctx.lineTo(diag/2*k,gy*k);
          }
        bctx.stroke();
        bctx.strokeStyle="rgba(255,255,255,.075)";
        bctx.beginPath();
        for(var gx2=-diag/2-seamPhase+seamStep/2;gx2<diag/2;gx2+=seamStep){
          bctx.moveTo(gx2*k,-diag/2*k);bctx.lineTo(gx2*k,diag/2*k);
        }
        bctx.stroke();
      }
      if(mat==="gravel"){ /* dense aggregate speckle */
        for(var gv=0;gv<Math.min(220,bw*bh/14);gv++){
          var gvh=detailHash(cx+gv*29,cy-gv*17);
          bctx.fillStyle=gvh>0.55?"rgba(235,240,248,.13)":"rgba(6,10,16,.2)";
          bctx.fillRect((gvh-0.5)*bw*0.92*k,
            (detailHash(gv,cy)-0.5)*bh*0.92*k,
            Math.max(1,0.9*k),Math.max(1,0.8*k));
        }
      }
      if(mat==="membrane"){ /* repair patches, tar seams */
        for(var rp4=0;rp4<4;rp4++){
          var rph2=detailHash(cx*5+rp4*37,cy*3-rp4*23);
          if(rph2<0.35)continue;
          bctx.fillStyle=rph2>0.7?"rgba(255,255,255,.07)":"rgba(5,8,14,.17)";
          bctx.fillRect((rph2-0.5)*bw*0.7*k,
            (detailHash(rp4,cx)-0.5)*bh*0.7*k,
            (7+rph2*10)*k,(5+rph2*7)*k);
        }
      }
      yield "building stage";
    /* terrace / setback volume / tower crown (R4 P1-6): big roofs
         get a second form, not just furniture on a slab */
      if(bw*bh>1500&&levels>=3){
        var terH=detailHash(cx*11,cy*7);
        var tw2=bw*(0.42+terH*0.24),th2=bh*(0.4+detailHash(cy,cx*3)*0.24);
        var tx2=(detailHash(cx*3,cy)-0.5)*Math.max(6,bw-tw2-14);
        var ty2=(detailHash(cy*3,cx)-0.5)*Math.max(6,bh-th2-14);
        if(levels>=30){ /* stepped crown + antenna (Columbia Center read) */
          [[1,0],[0.72,1],[0.46,2]].forEach(function(step){
            var sw2=tw2*step[0],sh3=th2*step[0];
            bctx.fillStyle="rgba(4,7,13,.4)";
            bctx.fillRect((tx2-sw2/2+2)*k,(ty2-sh3/2+2.6)*k,sw2*k,sh3*k);
            bctx.fillStyle=desatHex(roofBase,desat,roofF*(1.04+step[1]*0.09));
            bctx.fillRect((tx2-sw2/2)*k,(ty2-sh3/2)*k,sw2*k,sh3*k);
            bctx.strokeStyle="rgba(190,214,240,.28)";
            bctx.lineWidth=Math.max(1,1.2*k);
            bctx.strokeRect((tx2-sw2/2)*k,(ty2-sh3/2)*k,sw2*k,sh3*k);
            bctx.fillStyle="rgba(255,205,130,.5)";
            for(var cw=0;cw<Math.floor(sw2/4);cw++){
              if(detailHash(cw*7+step[1],cx)<0.5)continue;
              bctx.fillRect((tx2-sw2/2+2+cw*4)*k,(ty2+sh3/2-2.2)*k,1.8*k,1.3*k);
            }
          });
          bctx.strokeStyle="rgba(220,235,250,.75)";
          bctx.lineWidth=Math.max(1,0.8*k);
          bctx.beginPath();
          bctx.moveTo(tx2*k,ty2*k);bctx.lineTo((tx2+7)*k,(ty2+9)*k);bctx.stroke();
          bctx.fillStyle="rgba(255,90,80,.95)";
          bctx.beginPath();bctx.arc(tx2*k,ty2*k,Math.max(1.3,1.1*k),0,7);bctx.fill();
        }else if(terH>0.68){ /* planted terrace deck */
          bctx.fillStyle="rgba(4,7,13,.36)";
          bctx.fillRect((tx2-tw2/2+1.8)*k,(ty2-th2/2+2.4)*k,tw2*k,th2*k);
          bctx.fillStyle="#52463a";
          bctx.fillRect((tx2-tw2/2)*k,(ty2-th2/2)*k,tw2*k,th2*k);
          bctx.fillStyle="rgba(20,14,8,.35)";
          for(var plank=2;plank<tw2-1;plank+=2.6)
            bctx.fillRect((tx2-tw2/2+plank)*k,(ty2-th2/2)*k,0.4*k,th2*k);
          for(var pl2=0;pl2<7;pl2++){ /* planters + shrubs */
            var plh=detailHash(cx+pl2*31,cy-pl2*19);
            var plx=tx2-tw2/2+4+plh*(tw2-8),ply=ty2-th2/2+4+detailHash(pl2,cx)*(th2-8);
            bctx.fillStyle="#3e3428";
            bctx.fillRect((plx-2.6)*k,(ply-1.6)*k,5.2*k,3.2*k);
            bctx.fillStyle=plh>0.5?"rgba(52,92,56,.95)":"rgba(36,70,44,.95)";
            bctx.beginPath();bctx.arc(plx*k,ply*k,(2+plh*1.6)*k,0,7);bctx.fill();
          }
          bctx.strokeStyle="rgba(230,220,200,.3)";
          bctx.lineWidth=Math.max(1,0.9*k);
          bctx.strokeRect((tx2-tw2/2)*k,(ty2-th2/2)*k,tw2*k,th2*k);
        }else{ /* setback upper volume with window band */
          bctx.fillStyle="rgba(4,7,13,.4)";
          bctx.fillRect((tx2-tw2/2+2)*k,(ty2-th2/2+2.6)*k,tw2*k,th2*k);
          bctx.fillStyle=desatHex(roofBase,desat,roofF*1.1);
          bctx.fillRect((tx2-tw2/2)*k,(ty2-th2/2)*k,tw2*k,th2*k);
          noiseOverlay(bctx,(tx2-tw2/2)*k,(ty2-th2/2)*k,tw2*k,th2*k,
            64,k,17,48,0.42,cx%43,cy%31);
          bctx.strokeStyle="rgba(190,214,240,.24)";
          bctx.lineWidth=Math.max(1,1.3*k);
          bctx.strokeRect((tx2-tw2/2)*k,(ty2-th2/2)*k,tw2*k,th2*k);
          bctx.fillStyle="rgba(255,205,130,.55)";
          for(var sw3=0;sw3<Math.floor(tw2/3.8);sw3++){
            if(detailHash(sw3*11,cx+cy)<0.45)continue;
            bctx.fillRect((tx2-tw2/2+2+sw3*3.8)*k,(ty2+th2/2-2.4)*k,2*k,1.4*k);
          }
        }
      }
      yield "building stage";
      /* huge roofs subdivide into inset panels: form, not clutter */
      if(bw*bh>2200){
        for(var rp3=0;rp3<3;rp3++){
          var rph=detailHash(cx+rp3*53,cy-rp3*37);
          var rpw=bw*(0.3+rph*0.24)*k,rphh=bh*(0.3+detailHash(rp3,cx)*0.24)*k;
          var rpx=(detailHash(cx*1.7,rp3*23)-0.5)*Math.max(10,bw-44)*k;
          var rpy=(detailHash(cy*1.3,rp3*29)-0.5)*Math.max(10,bh-44)*k;
          bctx.fillStyle=rph>0.5?"rgba(255,255,255,.05)":"rgba(0,0,0,.1)";
          bctx.fillRect(rpx-rpw/2,rpy-rphh/2,rpw,rphh);
          bctx.strokeStyle="rgba(0,0,0,.3)";bctx.lineWidth=Math.max(1,1.6*k);
          bctx.strokeRect(rpx-rpw/2,rpy-rphh/2,rpw,rphh);
          bctx.strokeStyle="rgba(230,238,248,.12)";
          bctx.beginPath();
          bctx.moveTo(rpx-rpw/2,rpy-rphh/2);bctx.lineTo(rpx+rpw/2,rpy-rphh/2);
          bctx.stroke();
        }
      }
      yield "building stage";
      /* penthouse / AC props (R4 P1-6): count scaled to footprint,
         clustered near the core, bimodal sizes (big plant + small
         vents), fan cylinders and duct runs. No identical stamp. */
      var area=bw*bh;
      var units=area>5200?9:(area>3200?7:(area>1800?5:(area>950?3:
        (area>480?2:(area>300?1:0)))));
      units=Math.max(0,units+Math.floor(detailHash(cx*3,cy*7)*3)-1);
      if(detailHash(cx*13,cy*17)<0.14)units=0; /* some roofs bare */
      var coreX=(detailHash(cx*1.3,cy)-0.5)*Math.max(6,bw*0.36);
      var coreY=(detailHash(cy*1.1,cx)-0.5)*Math.max(6,bh*0.36);
      var unitPts=[];
      for(var ui=0;ui<units;ui++){
        if(ui%3===2)yield "building stage";
        var uh=detailHash(cx+ui*31,cy-ui*17);
        if(uh<0.1)continue;
        var spread=ui<2?0.16:0.42; /* first units hug the core */
        var ux=(coreX+(detailHash(cx*1.3,ui*19)-0.5)*bw*spread)*k;
        var uy=(coreY+(detailHash(cy*1.1,ui*13)-0.5)*bh*spread)*k;
        ux=Math.max(-bw*0.42*k,Math.min(bw*0.42*k,ux));
        uy=Math.max(-bh*0.42*k,Math.min(bh*0.42*k,uy));
        unitPts.push([ux,uy]);
        var big=uh>0.62;
        if(uh>0.86){ /* fan cylinder: concentric rings + blades */
          var fr=(2.2+uh*1.8)*k;
          bctx.fillStyle="rgba(4,7,13,.36)";
          bctx.beginPath();bctx.arc(ux+1.4*k,uy+1.8*k,fr,0,7);bctx.fill();
          bctx.fillStyle=desatHex("#8b939c",0.3,0.62+uh*0.2);
          bctx.beginPath();bctx.arc(ux,uy,fr,0,7);bctx.fill();
          bctx.strokeStyle="rgba(24,32,42,.55)";bctx.lineWidth=Math.max(1,0.7*k);
          [0.78,0.52].forEach(function(rr){
            bctx.beginPath();bctx.arc(ux,uy,fr*rr,0,7);bctx.stroke();});
          bctx.beginPath();
          for(var bl3=0;bl3<5;bl3++){
            var ba=bl3/5*Math.PI*2+uh*4;
            bctx.moveTo(ux,uy);
            bctx.lineTo(ux+Math.cos(ba)*fr*0.74,uy+Math.sin(ba)*fr*0.74);
          }
          bctx.stroke();
          bctx.fillStyle="rgba(240,248,255,.5)";
          bctx.beginPath();bctx.arc(ux-fr*0.3,uy-fr*0.34,fr*0.22,0,7);bctx.fill();
          continue;
        }
        var urot=(detailHash(ui*7,cx)-0.5)*0.14+
          (detailHash(cy,ui*3)>0.74?Math.PI/2:0);
        var uw=(big?5.5+uh*6:1.6+uh*2.6)*k;
        var uhh=(big?3.6+detailHash(ui,cx)*4.4:1.4+detailHash(ui,cx)*2)*k;
        bctx.save();bctx.translate(ux,uy);bctx.rotate(urot);
        bctx.fillStyle="rgba(4,7,13,.34)";
        bctx.fillRect(-uw/2+1.6*k,-uhh/2+2*k,uw,uhh);
        bctx.fillStyle=desatHex(uh>0.6?"#8a8478":"#767e88",0.34,0.5+uh*0.34);
        bctx.fillRect(-uw/2,-uhh/2,uw,uhh);
        if(big&&uh>0.74){ /* L-shaped plant: second wing */
          bctx.fillRect(-uw/2,uhh/2-uhh*0.34,uw*0.44,uhh*0.72);
          bctx.fillStyle="rgba(0,0,0,.18)";
          bctx.fillRect(-uw/2,uhh/2-uhh*0.34,uw*0.44,Math.max(1,1*k));
        }
        bctx.fillStyle="rgba(255,255,255,.09)";
        bctx.fillRect(-uw/2,-uhh/2,uw,Math.max(1,1.3*k));
        bctx.strokeStyle="rgba(180,205,240,.14)";
        bctx.lineWidth=Math.max(1,0.8*k);
        bctx.strokeRect(-uw/2,-uhh/2,uw,uhh);
        if(big){ /* louvre slats + pipe stub */
          bctx.fillStyle="rgba(18,24,34,.5)";
          for(var lv=0;lv<3;lv++)
            bctx.fillRect(-uw*0.32,-uhh*0.3+lv*uhh*0.24,uw*0.64,Math.max(1,0.7*k));
          bctx.beginPath();
          bctx.arc(uw*0.34,-uhh*0.24,Math.max(1,(0.7+uh*0.6)*k),0,7);bctx.fill();
        }
        bctx.restore();
      }
      /* duct run linking the core cluster */
      if(unitPts.length>2){
        bctx.strokeStyle="rgba(126,136,148,.45)";
        bctx.lineWidth=Math.max(1.1,1.25*k);bctx.lineCap="round";
        bctx.beginPath();
        bctx.moveTo(unitPts[0][0],unitPts[0][1]);
        for(var dp=1;dp<Math.min(4,unitPts.length);dp++){
          bctx.lineTo(unitPts[dp][0],unitPts[dp-1][1]); /* elbow */
          bctx.lineTo(unitPts[dp][0],unitPts[dp][1]);
        }
        bctx.stroke();
        bctx.strokeStyle="rgba(240,248,255,.22)";
        bctx.lineWidth=Math.max(1,0.6*k);
        bctx.beginPath();
        bctx.moveTo(unitPts[0][0],unitPts[0][1]-1*k);
        bctx.lineTo(unitPts[1][0],unitPts[0][1]-1*k);
        bctx.stroke();
      }
      bctx.restore();
    }
    yield "building stage";
    /* Facade band: ONLY street-facing edges (midpoint near a road),
       at most two. A dim wall plane inside the footprint edge with a
       clustered window grid, luminance-capped so it never competes
       with cones/cars. No dotted perimeter, no windows on the roof. */
    var streetEdges=[];
    for(var ei=0;ei+1<flat.length;ei+=2){
      var ex1=flat[ei],ey1=flat[ei+1];
      var ex2=flat[(ei+2)%flat.length],ey2=flat[(ei+3)%flat.length];
      var elen=Math.hypot(ex2-ex1,ey2-ey1);
      if(elen<12)continue;
      var emx=(ex1+ex2)/2,emy=(ey1+ey2)/2;
      var erd=distToRoad(emx,emy);
      if(erd<30)streetEdges.push({x1:ex1,y1:ey1,x2:ex2,y2:ey2,len:elen,rd:erd});
    }
    streetEdges.sort(function(u,v){return u.rd-v.rd;});
    streetEdges.slice(0,2).forEach(function(se){
      var edx=se.x2-se.x1,edy=se.y2-se.y1;
      var toCx=cx-(se.x1+se.x2)/2,toCy=cy-(se.y1+se.y2)/2;
      var toCl=Math.hypot(toCx,toCy)||1;
      var nx=toCx/toCl,ny=toCy/toCl,band=3.4+Math.min(3.6,levels*0.28);
      var midX=(se.x1+se.x2)/2,midY=(se.y1+se.y2)/2;
      /* Bounce by lamp direction: the facade side facing a lamp picks
         up a warm rim gradient; a side facing away stays dark. */
      var lamp=nearestLamp(midX,midY,62),bounce=0;
      if(lamp&&lamp.d>1){
        var facing=((lamp.x-midX)/lamp.d)*(-nx)+((lamp.y-midY)/lamp.d)*(-ny);
        bounce=Math.max(0,facing)*Math.max(0,1-lamp.d/62);
      }
      se.bounce=bounce;
      /* wall plane: cool blue-grey facade, NOT a brown trim strip.
         Warm windows on a cool wall read as a window grid. */
      bctx.beginPath();
      bctx.moveTo(X(se.x1),Y(se.y1));bctx.lineTo(X(se.x2),Y(se.y2));
      bctx.lineTo(X(se.x2+nx*band),Y(se.y2+ny*band));
      bctx.lineTo(X(se.x1+nx*band),Y(se.y1+ny*band));
      bctx.closePath();
      bctx.fillStyle=bounce>0.03?"rgba(52,52,66,.66)":"rgba(26,34,50,.66)";
      bctx.fill();
      if(bounce>0.03){
        var bg2=bctx.createLinearGradient(X(midX),Y(midY),
          X(midX+nx*band),Y(midY+ny*band));
        bg2.addColorStop(0,"rgba(255,190,100,"+(0.42*bounce)+")");
        bg2.addColorStop(0.55,"rgba(255,170,80,"+(0.16*bounce)+")");
        bg2.addColorStop(1,"rgba(255,170,80,0)");
        bctx.fillStyle=bg2;bctx.fill();
      }
      bctx.strokeStyle=bounce>0.03?
        "rgba(255,205,130,"+(0.25+0.5*bounce)+")":"rgba(175,200,238,.1)";
      bctx.lineWidth=Math.max(1,(bounce>0.03?1.5:0.9)*k);
      bctx.beginPath();
      bctx.moveTo(X(se.x1),Y(se.y1));bctx.lineTo(X(se.x2),Y(se.y2));
      bctx.stroke();
      /* window grid: 2 rows minimum (1 row reads as dotted trim),
         3 on tall blocks; larger panes, clustered, luminance-capped */
      if(bounce<=0.03)return; /* unlit wall: no dotted trim */
      var rows=levels>=10?3:2;
      var steps=Math.floor(se.len/3.7);
      /* one transform per facade edge; panes in local metres */
      bctx.save();
      bctx.translate(X(se.x1),Y(se.y1));
      bctx.rotate(Math.atan2(-edy,edx));
      bctx.scale(k,k);
      var inw=(nx*edx+ny*edy)/se.len; /* inward along-edge component */
      var iny=(nx*(-edy)+ny*edx)/se.len; /* inward normal (screen y flip) */
      for(var wr=0;wr<rows;wr++){
        var inset=1.15+wr*1.55;
        for(var wst=0;wst<steps;wst++){
          var wf=(wst+0.5)/steps;
          var wpx=se.x1+edx*wf+nx*inset,wpy=se.y1+edy*wf+ny*inset;
          var wh=detailHash(wpx*1.7+wr*13,wpy*1.3-wr*7);
          if(detailHash(Math.floor(wst/3)*7.1,se.x1+se.y1)<0.14)continue;
          if(wh<0.46)continue; /* dark window */
          var wAlpha=Math.min(0.3,(0.17+tall*0.1)*(0.55+wh*0.65)*(wr?0.8:1)*(1+0.4*(se.bounce||0)));
          bctx.fillStyle=wh>0.88?
            "rgba(190,224,255,"+wAlpha+")":
            "rgba(255,"+(196+Math.round(wh*26))+",118,"+wAlpha+")";
          bctx.fillRect(se.len*wf+inw*inset-1.1,
            -iny*inset-0.7,2.2,1.4);
        }
      }
      bctx.restore();
    });
    /* rare skylight (cyan) or helipad on big tall roofs: at most ONE
       helipad per city, and it is painted out on Level 1 (below). */
    if(h>0.994&&bw>34&&bh>34){
      var sw=Math.min(11,bw*0.26)*k,sh2=Math.min(8.5,bh*0.24)*k;
      bctx.save();bctx.translate(X(cx),Y(cy));bctx.rotate(-bAng);
      var sky=bctx.createLinearGradient(-sw/2,-sh2/2,sw/2,sh2/2);
      sky.addColorStop(0,"rgba(110,200,255,.17)");
      sky.addColorStop(1,"rgba(40,110,200,.1)");
      bctx.fillStyle=sky;
      bctx.fillRect(-sw/2,-sh2/2,sw,sh2);
      bctx.strokeStyle="rgba(190,230,255,.26)";bctx.lineWidth=Math.max(1,0.9*k);
      bctx.strokeRect(-sw/2,-sh2/2,sw,sh2);
      bctx.beginPath();
      bctx.moveTo(-sw/2,-sh2/2);bctx.lineTo(sw/2,sh2/2);
      bctx.moveTo(sw/2,-sh2/2);bctx.lineTo(-sw/2,sh2/2);
      bctx.stroke();
      bctx.restore();
    }
    bctx.restore();
    /* parapet rim: light top edge, dark base line, restrained */
    poly(bctx,flat,null,"rgba(4,7,13,.7)",Math.max(1.3,1.6*k));
    poly(bctx,flat,null,"rgba(190,212,240,"+(0.13+tall*0.1)+")",
      Math.max(1,1.1*k));
  }
  yield "R3 P05 overlap suppression OSM stacks p"; /* bake slice boundary */
  /* R3 P0-5: overlap suppression. OSM stacks podium/tower/duplicate
     footprints; extruding all of them is the Tokyo domino stack.
     A smaller footprint whose centre sits inside a larger one (or
     whose bbox mostly coincides) draws flat, under the winner. */
  for(var _ei=0;_ei<extrudeList.length;_ei++){
    yield "overlap suppression";
    var en=extrudeList[_ei];
    if(en.suppress||en.flatOnly)continue;
    for(var oi=0;oi<extrudeList.length;oi++){
      var other=extrudeList[oi];
      if(other===en||other.suppress||other.area<=en.area*1.25)continue;
      if(en.cx<other.bx0||en.cx>other.bx1||
         en.cy<other.by0||en.cy>other.by1)continue;
      if(pointInFlat(en.cx,en.cy,other.flat)){
        en.flatOnly=true;en.facadePx=0;break;
      }
    }
  }
  yield "Alley service strips Seattle archetypes"; /* bake slice */
  /* Alleys (loop 4): service strip along the rear edge (longest
     edge farthest from a road) of alley-flagged Seattle buildings:
     dark asphalt, centre drain, dumpsters, loading ticks. Painted
     on the base layer, which the road-corridor punch below cuts,
     so an alley can never paint over a drivable road; neighbour
     roofs/extrusions cover whatever overlaps them. */
  if(isSeattle){
    var alleyCount=0;
    for(var ali=0;ali<extrudeList.length&&alleyCount<70;ali++){
      var aen=extrudeList[ali];
      if(!aen.alley||aen.flatOnly||aen.suppress)continue;
      var rear=null,rearScore=-1;
      aen.edges.forEach(function(ed){
        if(ed.len<16)return;
        var mx=(ed.x1+ed.x2)/2+ed.nx*5,my=(ed.y1+ed.y2)/2+ed.ny*5;
        var rd=distToRoad(mx,my);
        if(rd<17)return; /* street edge, not an alley */
        var score=ed.len*Math.min(2,rd/30);
        if(score>rearScore){rearScore=score;rear=ed;}
      });
      if(!rear)continue;
      alleyCount++;
      var ax1=rear.x1+rear.nx*1.4,ay1=rear.y1+rear.ny*1.4;
      var ax2=rear.x2+rear.nx*1.4,ay2=rear.y2+rear.ny*1.4;
      var bx1=rear.x1+rear.nx*8.6,by1=rear.y1+rear.ny*8.6;
      var bx2=rear.x2+rear.nx*8.6,by2=rear.y2+rear.ny*8.6;
      basectx.beginPath();
      basectx.moveTo(X(ax1),Y(ay1));basectx.lineTo(X(ax2),Y(ay2));
      basectx.lineTo(X(bx2),Y(by2));basectx.lineTo(X(bx1),Y(by1));
      basectx.closePath();
      basectx.fillStyle="rgba(30,36,44,.96)";basectx.fill();
      basectx.strokeStyle="rgba(150,168,190,.28)";
      basectx.lineWidth=Math.max(1,0.8*k);basectx.beginPath();
      basectx.moveTo(X((ax1+bx1)/2),Y((ay1+by1)/2));
      basectx.lineTo(X((ax2+bx2)/2),Y((ay2+by2)/2));basectx.stroke();
      var bins=Math.max(1,Math.min(3,Math.floor(rear.len/16)));
      for(var abi=0;abi<bins;abi++){
        var af=0.18+0.64*(abi+detailHash(aen.cx+abi*17,aen.cy)*0.6)/bins;
        var dcx=rear.x1+(rear.x2-rear.x1)*af+rear.nx*3.4;
        var dcy=rear.y1+(rear.y2-rear.y1)*af+rear.ny*3.4;
        var dex=(rear.x2-rear.x1)/rear.len,dey=(rear.y2-rear.y1)/rear.len;
        basectx.beginPath();
        [[-2.6,-1.5],[2.6,-1.5],[2.6,1.5],[-2.6,1.5]].forEach(
          function(o,oi){
            var px=dcx+dex*o[0]+rear.nx*o[1];
            var py=dcy+dey*o[0]+rear.ny*o[1];
            if(oi===0)basectx.moveTo(X(px),Y(py));
            else basectx.lineTo(X(px),Y(py));
          });
        basectx.closePath();
        basectx.fillStyle="rgba(34,76,48,.97)";basectx.fill();
        basectx.strokeStyle="rgba(10,16,12,.8)";
        basectx.lineWidth=Math.max(1,0.7*k);basectx.stroke();
      }
      /* loading-door ticks on the wall line */
      basectx.strokeStyle="rgba(200,216,236,.4)";
      basectx.lineWidth=Math.max(1,1.1*k);basectx.beginPath();
      var ticks=Math.max(2,Math.min(6,Math.floor(rear.len/9)));
      for(var ati=0;ati<ticks;ati++){
        var tf=(ati+0.5)/ticks;
        var tx=rear.x1+(rear.x2-rear.x1)*tf;
        var ty=rear.y1+(rear.y2-rear.y1)*tf;
        basectx.moveTo(X(tx),Y(ty));
        basectx.lineTo(X(tx+rear.nx*2.2),Y(ty+rear.ny*2.2));
      }
      basectx.stroke();
    }
    detailCacheAlleyCount=alleyCount;
  }
  yield "R2 no roof sprites Roofs are opaque vec"; /* bake slice boundary */
  /* R2: no roof sprites. Roofs are opaque vector paint in the
     dynamic pass (crisp at any scale, no ghost underlay, no decoded
     sprite memory); facade+roof composites are cached per heading
     bucket at draw time instead. */
  yield "Asphalt wear street layer wheel tracks"; /* bake slice boundary */
  /* Asphalt wear (street layer): wheel tracks, patches, grain.
     World-anchored, baked once; paint drawn later stays readable. */
  for(var _ai=0;_ai<EDGES.length;_ai++){
    yield "asphalt wear";
    var e=EDGES[_ai];
    var a=NODES[e.a],bb=NODES[e.b];
    var dx=bb.x-a.x,dy=bb.y-a.y,L=Math.hypot(dx,dy)||1;
    var ux=dx/L,uy=dy/L,pxn=-uy,pyn=ux;
    [-3.1,3.1].forEach(function(off){
      sctx.strokeStyle="rgba(0,0,0,.16)";
      sctx.lineWidth=Math.max(1,1.7*k);sctx.lineCap="round";
      sctx.beginPath();
      sctx.moveTo(X(a.x+pxn*off+ux*9),Y(a.y+pyn*off+uy*9));
      sctx.lineTo(X(bb.x+pxn*off-ux*9),Y(bb.y+pyn*off-uy*9));
      sctx.stroke();
    });
    var patches=Math.floor(L/55);
    for(var pi2=0;pi2<patches;pi2++){
      var ph2=detailHash(e.i*17+pi2*29,pi2*7-e.i);
      if(ph2<0.45)continue;
      var pf=0.15+ph2*0.7,poff=(ph2-0.5)*7;
      sctx.save();
      sctx.translate(X(a.x+dx*pf+pxn*poff),Y(a.y+dy*pf+pyn*poff));
      sctx.rotate(Math.atan2(-uy,ux));
      sctx.fillStyle=ph2>0.75?"rgba(200,215,240,.045)":"rgba(0,0,0,.13)";
      sctx.fillRect(-(4+ph2*5)*k,-(1.6+ph2*1.6)*k,
        (8+ph2*10)*k,(3.2+ph2*3.2)*k);
      sctx.restore();
    }
  }
  yield "Lamp pools STREET layer under buildings"; /* bake slice boundary */
  /* Lamp pools: STREET layer under buildings AND shadow-cut, so light
     stops hard at a facade and never reappears behind the building.
     The facade facing the lamp carries the bounce (above). */
  for(var _li=0;_li<lamps.length;_li++){
    yield "lamp pool";
    var l=lamps[_li];
    if(isSeattle&&l[0]<seaShoreX(l[1])+10)continue;
    if(insideBuilding(l[0],l[1],1))continue;
    shadowCutPool(l[0],l[1],13.5,function(tc,R){
      var grad=tc.createRadialGradient(R,R,0,R,R,13.5*k);
      grad.addColorStop(0,"rgba(255,214,150,.15)");
      grad.addColorStop(0.45,"rgba(255,196,110,.055)");
      grad.addColorStop(1,"rgba(255,196,110,0)");
      tc.fillStyle=grad;
      tc.beginPath();tc.arc(R,R,13.5*k,0,7);tc.fill();
      tc.fillStyle="rgba(255,196,110,.07)";
      tc.fillRect(R-0.7*k,R,1.4*k,6*k);
    });
    sctx.fillStyle="#fff0c4";
    sctx.beginPath();sctx.arc(X(l[0]),Y(l[1]),Math.max(1.3,1.05*k),0,7);sctx.fill();
  }
  yield "trees real OSM first procedural fill if"; /* bake slice boundary */
  /* trees: real OSM first, procedural fill if sparse */
  var trees=(d.trees||[]).slice();
  if(trees.length<(isIndia?195:300)){
    EDGES.forEach(function(e){
      var a=NODES[e.a],bb=NODES[e.b];
      var dx=bb.x-a.x,dy=bb.y-a.y,L=Math.hypot(dx,dy)||1;
      var nTree=L>95?3:(L>55?2:1);
      for(var ti3=0;ti3<nTree;ti3++){
        if(detailHash(e.i*7+ti3*13,ti3)<0.3)continue;
        var f=(ti3+0.5)/nTree+(detailHash(e.i,ti3*7)-0.5)*0.14;
        var side=(e.i+ti3)%2?1:-1;
        var treeOff=roadDims(e.roadClass).casing/2+2.2;
        trees.push([a.x+dx*f-dy/L*treeOff*side,a.y+dy*f+dx/L*treeOff*side]);
      }
    });
  }
  for(var _ti=0;_ti<trees.length;_ti++){
    yield "trees";
    var tr=trees[_ti];
    if(isSeattle&&tr[0]<seaShoreX(tr[1])+16)continue;
    if(insideBuilding(tr[0],tr[1],6))continue;
    if(distToRoad(tr[0],tr[1])<13.2)continue; /* clear of wider casing */
    var _nearNode=false;
    for(var ni2=0;ni2<NODES.length;ni2++)
      if(Math.hypot(NODES[ni2].x-tr[0],NODES[ni2].y-tr[1])<16)
        {_nearNode=true;break;}
    if(_nearNode)continue;
    var th2=detailHash(tr[0],tr[1]);
    var tx=X(tr[0]),ty=Y(tr[1]),r=(3.4+th2*2.8)*k;
    /* R3 P1: canopy rides up-left of its trunk (same lean as the
       buildings) so trees stand in the 2.5D world, not decals */
    var gx=tx,gy=ty;tx-=r*0.22;ty-=r*0.3;
    /* planter pit: dark soil square the canopy sits in */
    t.fillStyle="rgba(26,22,18,.85)";
    t.fillRect(tx-2.5*k,ty-2.5*k,5*k,5*k);
    t.strokeStyle="rgba(190,205,220,.18)";t.lineWidth=Math.max(1,0.6*k);
    t.strokeRect(tx-2.5*k,ty-2.5*k,5*k,5*k);
    var tid=currentTheme?currentTheme.id:"";
    t.fillStyle="rgba(0,0,0,.4)";
    t.beginPath();t.ellipse(gx+r*0.42,gy+r*0.5,r*1.18,r*0.72,0.55,0,7);t.fill();
    /* trunk: short tapered post from planter to canopy underside */
    t.strokeStyle="rgba(58,42,30,.95)";t.lineCap="round";
    t.lineWidth=Math.max(1.4,1.5*k);
    t.beginPath();t.moveTo(gx,gy);t.lineTo(tx+r*0.1,ty+r*0.42);t.stroke();
    t.fillStyle="rgba(74,56,40,.95)";
    t.beginPath();t.arc(gx,gy,Math.max(1.2,1.1*k),0,7);t.fill();
    if(tid==="dubai"||tid==="lasvegas"||tid==="pondicherry"){ /* palm: radial fronds */
      t.strokeStyle=desatHex(satPal().veg,0.38,0.78);
      t.lineWidth=Math.max(1,1.15*k);t.lineCap="round";
      for(var fr=0;fr<8;fr++){
        var fa=fr/8*Math.PI*2+th2*2;
        t.beginPath();t.moveTo(tx,ty);
        t.quadraticCurveTo(tx+Math.cos(fa)*r*0.62,ty+Math.sin(fa)*r*0.62,
          tx+Math.cos(fa+0.35)*r*0.95,ty+Math.sin(fa+0.35)*r*0.95);
        t.stroke();
      }
      t.fillStyle=desatHex(satPal().veg,0.38,0.85);
      t.beginPath();t.arc(tx,ty,r*0.3,0,7);t.fill();
      if(tid==="pondicherry"&&th2>0.45){ /* bougainvillea spill */
        t.fillStyle="rgba(214,51,108,.85)";
        for(var bg=0;bg<7;bg++){
          var ba=bg/7*Math.PI*2+th2*3;
          t.beginPath();
          t.arc(tx+Math.cos(ba)*r*0.78,ty+Math.sin(ba)*r*0.78,
            Math.max(1,r*0.16),0,7);t.fill();
        }
      }
    }else{
      /* canopy cluster: 5 irregular lobes, dark base to lit NW top;
         conifer cities darker/tighter, Paris pollarded round */
      var conifer=(tid==="seattle"); /* Toronto: deciduous locust/linden */
      var baseF=conifer?0.33:(tid==="paris"?0.8:((tid==="sydney"||tid==="dubai")?0.95:0.64)); /* Sydney figs broad */
      for(var lb=0;lb<11;lb++){
        var lh=detailHash(tr[0]+lb*17,tr[1]-lb*13);
        var la=lh*Math.PI*2,ld=(lb===0?0:r*(0.3+lh*0.42));
        var lr=r*(lb===0?0.72:(0.3+lh*0.3));
        t.fillStyle=desatHex(satPal().veg,0.38,baseF+lh*0.5+(lb===0?0.12:0));
        t.beginPath();
        t.arc(tx+Math.cos(la)*ld,ty+Math.sin(la)*ld,lr,0,7);t.fill();
      }
      for(var sat=0;sat<3;sat++){ /* satellite lobes break the lollipop */
        var sah=detailHash(tr[0]+sat*29,tr[1]-sat*19);
        t.fillStyle=desatHex(satPal().veg,0.38,baseF+0.18+sah*0.3);
        t.beginPath();
        t.arc(tx+Math.cos(sah*6.28)*r*0.82,ty+Math.sin(sah*6.28)*r*0.82,
          r*(0.34+sah*0.22),0,7);t.fill();
      }
      t.strokeStyle="rgba(6,16,10,.26)";t.lineWidth=Math.max(1,0.9*k);
      t.beginPath();t.arc(tx,ty,r*0.94,0,7);t.stroke();
      t.fillStyle=desatHex(satPal().veg,0.38,baseF+0.64);
      t.beginPath();t.arc(tx-r*0.3,ty-r*0.36,r*0.4,0,7);t.fill();
      t.fillStyle="rgba(0,0,0,.34)"; /* dark underside crescent */
      t.beginPath();t.arc(tx+r*0.24,ty+r*0.34,r*0.52,0.2,2.6);t.fill();
      /* leaf speckle */
      for(var sp=0;sp<11;sp++){
        var sh3=detailHash(tr[0]*3+sp*7,tr[1]*2-sp*5);
        t.fillStyle=sh3>0.6?"rgba(190,230,180,.16)":"rgba(0,0,0,.2)";
        t.beginPath();
        t.arc(tx+(sh3-0.5)*r*1.5,ty+(detailHash(sp,tr[0])-0.5)*r*1.5,
          Math.max(1,0.9*k),0,7);t.fill();
      }
      if(tid==="tokyo"&&th2>0.82){ /* rare cherry speckle */
        t.fillStyle="rgba(255,183,213,.5)";
        for(var ch=0;ch<5;ch++){
          var chh=detailHash(tr[0]+ch*23,tr[1]+ch*9);
          t.beginPath();
          t.arc(tx+(chh-0.5)*r*1.4,ty+(detailHash(ch,tr[1])-0.5)*r*1.4,
            Math.max(1.1,1.2*k),0,7);t.fill();
        }
      }
      t.fillStyle="rgba(255,205,130,.2)";
      t.beginPath();t.arc(tx+r*0.46,ty+r*0.36,r*0.15,0,7);t.fill();
    }
  }
  yield "Parked cars at the curb tiny dim realsc"; /* bake slice boundary */
  /* Parked cars at the curb: tiny, dim, real-scale background life
     like the reference aerials. Under cones/cars, never confused
     with police (no light bar, no cone, muted paint). */
  /* parked: dark desaturated, lights off — moving traffic is
     full-colour with head/tail lights, classifiable at a glance */
  var parkedPaint=["#4a5058","#54423c","#3c4a40","#585c60","#323c4a",
    "#4c4438","#423c4c","#666a6e","#4a3232","#2e404c"];
  for(var _pi=0;_pi<EDGES.length;_pi++){
    yield "parked cars";
    var e=EDGES[_pi];
    var a=NODES[e.a],bb=NODES[e.b],len=e.len;
    if(len<46||e.roadClass!=="major")continue;
    var dx=bb.x-a.x,dy=bb.y-a.y,L=Math.hypot(dx,dy)||1;
    var ux=dx/L,uy=dy/L,pxn=-uy,pyn=ux;
    var slots=Math.floor(len/13);
    for(var si=1;si<slots;si++){
      var ph=detailHash(e.i*31+si*7,si*17-e.i);
      if(ph<0.46)continue;
      var side=ph>0.76?1:-1;
      var f=(si+0.5)/(slots+0.5);
      if(f<0.14||f>0.86)continue; /* keep junctions clear */
      var pModel=PARKED_MODELS[
        Math.floor(ph*997)%PARKED_MODELS.length];
      var pDims=resolveModel({model:pModel},false);
      /* inner edge clear of the driving lane, outer on the kerb */
      var poff=10.4+ROAD_CAR.carWid*pDims.wid*0.25;
      var cxp=a.x+dx*f+pxn*poff*side,cyp=a.y+dy*f+pyn*poff*side;
      t.save();t.translate(X(cxp),Y(cyp));
      t.rotate(Math.atan2(-uy,ux)+(side<0?Math.PI:0));
      drawParkedVehicle(t,pModel,
        parkedPaint[Math.floor(ph*97)%parkedPaint.length],k);
      t.restore();
    }
  }
  yield "POI storefronts neon bleed on the stree"; /* bake slice boundary */
  /* POI storefronts: neon bleed on the street layer, occluded by
     buildings like every other light. Rationed (hash gate), small,
     dim: a sign, never debris on a roof. */
  var neon=(currentTheme&&currentTheme.neon)||{};
  (d.pois||[]).forEach(function(poi){
    /* culture POIs are labelled in-world; a floating neon rect
       (Showbox pink) reads as debris, not a sign */
    if(isSeattle&&poi[2]==="culture")return;
    if(detailHash(poi[0]*1.3,poi[1]*0.9)<(currentTheme.id==="lasvegas"?0.05:0.25))return;
    var col=neon[poi[2]]||"#9fb0c6";
    var px=X(poi[0]),py=Y(poi[1]);
    if(distToRoad(poi[0],poi[1])>26)return; /* sign must front a road */
    shadowCutPool(poi[0],poi[1],currentTheme.id==="lasvegas"?13:9,function(tc,R){
      var glow=tc.createRadialGradient(R,R,0,R,R,7*k);
      glow.addColorStop(0,col+"55");
      glow.addColorStop(1,col+"00");
      tc.fillStyle=glow;
      tc.beginPath();tc.arc(R,R,7*k,0,7);tc.fill();
    });
    sctx.save();sctx.translate(px,py);sctx.rotate(-bAng);
    sctx.fillStyle="rgba(7,11,18,.9)";
    sctx.fillRect(-3.4*k,-1.5*k,6.8*k,3*k);
    sctx.fillStyle=col;
    sctx.globalAlpha=0.9;
    sctx.fillRect(-2.9*k,-0.9*k,5.8*k,1.8*k);
    sctx.globalAlpha=1;
    sctx.fillStyle="rgba(255,255,255,.55)";
    sctx.fillRect(-2.9*k,-0.9*k,5.8*k,0.45*k);
    sctx.restore();
  });
  yield "traffic signals visual only no gameplay"; /* bake slice boundary */
  /* traffic signals (visual only, no gameplay effect) */
  (d.signals||[]).forEach(function(sg){
    if(isSeattle)return; /* dynamic signal heads replace baked symbols */
    var sx=X(sg[0]),sy=Y(sg[1]);
    t.fillStyle="rgba(8,11,16,.85)";
    t.fillRect(sx-1.2*k,sy-3.6*k,2.4*k,7.2*k);
    ["#ef4444","#fbbf24","#4ade80"].forEach(function(col,i){
      t.fillStyle=col;t.globalAlpha=i===2?0.8:0.28;
      t.beginPath();t.arc(sx,sy+(-2.4+i*2.4)*k,Math.max(0.9,0.85*k),0,7);t.fill();
    });
    t.globalAlpha=1;
  });
  if(isSeattle){
    basectx.save();basectx.translate(X(SEA.market.x),Y(SEA.market.y));
    basectx.rotate(-0.555);
    drawPikeMarket(basectx,k);
    basectx.restore();
    bctx.save();bctx.translate(X(SEA.market.x),Y(SEA.market.y));
    bctx.rotate(-0.555);
    drawPikeMarket(bctx,k);
    bctx.restore();
  }
  yield "Road corridor punch Ganesh bug car over"; /* bake slice boundary */
  /* Road corridor punch (Ganesh bug: car over buildings): no
     building or tree may draw over a drivable road. Cut the road
     corridor out of the buildings/top layers; roads beneath show. */
  [basectx,bctx,t].forEach(function(lctx,li){
    lctx.save();lctx.globalCompositeOperation="destination-out";
    lctx.lineCap="round";lctx.lineJoin="round";
    EDGES.forEach(function(e){
      var a=NODES[e.a],b2=NODES[e.b];
      lctx.lineWidth=(roadDims(e.roadClass).corridor-(li===2?3:0))*k;
      lctx.beginPath();lctx.moveTo(X(a.x),Y(a.y));
      lctx.lineTo(X(b2.x),Y(b2.y));lctx.stroke();
    });
    NODES.forEach(function(n){
      lctx.beginPath();lctx.arc(X(n.x),Y(n.y),(li===2?10.5:13.4)*k,0,7);lctx.fill();
    });
    lctx.restore();
  });
  (function(){ /* feather EVERY layer edge into the backdrop: the
       playable rectangle must never show a hard cut at intro scale */
    [[g,kLo,ground],[sctx,kLo,street],[basectx,kLo,base],[bctx,k,bld],[t,k,top]]
    .forEach(function(layer){
      var lc=layer[0],lk=layer[1],cv=layer[2];
      /* R3 seam: feather 190m for every backdrop city (was
         96/128m of the 170m margin, Toronto/Mumbai/Seattle left
         at 96m). The band now cross-fades detail into backdrop
         over ~190m instead of stamping a rectangle edge at
         district scale; backdrop paint value is compressed to
         the detail mean in fabricRoofPaint, so the wider band
         blends texture, not two different values. */
      var fade=190*lk;
      var gw=cv.width,gh2=cv.height; /* LOD seam feather */
      lc.save();lc.setTransform(1,0,0,1,0,0);
      lc.globalCompositeOperation="destination-out";
      [[0,0,fade,0],[gw,0,gw-fade,0],[0,0,0,fade],[0,gh2,0,gh2-fade]]
      .forEach(function(e){
        var gr=lc.createLinearGradient(e[0],e[1],e[2],e[3]);
        /* smoothstep mask: remaining alpha eases 0->1, no kink
           at the old single 0.55 stop for the eye to catch */
        gr.addColorStop(0,"rgba(0,0,0,1)");
        gr.addColorStop(0.35,"rgba(0,0,0,.72)");
        gr.addColorStop(0.65,"rgba(0,0,0,.28)");
        gr.addColorStop(1,"rgba(0,0,0,0)");
        lc.fillStyle=gr;lc.fillRect(0,0,gw,gh2);
      });
      lc.restore();
    });
    if(isSeattle){
      /* buildings excluded: pier sheds + market keep their full
         footprint instead of a straight shore-line cut */
      [[g,kLo],[sctx,kLo],[t,k]].forEach(function(layer){
        var lc=layer[0],lk=layer[1];
        lc.save();lc.setTransform(1,0,0,1,0,0);
        lc.globalCompositeOperation="destination-out";
        lc.beginPath();
        /* sampled curved shore, same function as backdrop/gameplay */
        for(var sy2=minY;sy2<=maxY;sy2+=48){
          var gx=(seaShoreX(sy2)-8-minX)*lk,gy=(maxY-sy2)*lk;
          if(sy2===minY)lc.moveTo(gx,gy);else lc.lineTo(gx,gy);
        }
        lc.lineTo(0,0);lc.lineTo(0,lc.canvas.height);
        lc.closePath();lc.fillStyle="#000";lc.fill();
        lc.restore();
      });
    }
  })();
  yield "R5 P02 densityaware lean caps neighbour"; /* bake slice boundary */
  /* R5 P0-2 density-aware lean caps: neighbour gap decides how far
     a roof may travel. Tokyo towers leaned over neighbours/roads at
     the sparse-city cap (min-dim x0.68); dense blocks cap at x0.42
     with lean damped, road-cut footprints flatten further. */
  (function(){
    var all=extrudeList.concat(fillerList);
    var edgeGrid={};
    EDGES.forEach(function(e){
      var a=NODES[e.a],b=NODES[e.b];
      var x0=Math.floor((Math.min(a.x,b.x)-12)/90),
          x1=Math.floor((Math.max(a.x,b.x)+12)/90);
      var y0=Math.floor((Math.min(a.y,b.y)-12)/90),
          y1=Math.floor((Math.max(a.y,b.y)+12)/90);
      for(var gx=x0;gx<=x1;gx++)for(var gy=y0;gy<=y1;gy++){
        var kk=gx+","+gy;(edgeGrid[kk]=edgeGrid[kk]||[]).push(e);
      }
    });
    var grid={};
    all.forEach(function(en){
      var kk=Math.floor(en.cx/90)+","+Math.floor(en.cy/90);
      (grid[kk]=grid[kk]||[]).push(en);
    });
    all.forEach(function(en){
      var gap=1e9;
      var gx=Math.floor(en.cx/90),gy=Math.floor(en.cy/90);
      for(var ax=gx-1;ax<=gx+1;ax++)for(var ay=gy-1;ay<=gy+1;ay++){
        (grid[ax+","+ay]||[]).forEach(function(o){
          if(o===en)return;
          var dx=Math.max(o.bx0-en.bx1,en.bx0-o.bx1,0);
          var dy=Math.max(o.by0-en.by1,en.by0-o.by1,0);
          var gg=(dx===0&&dy===0)?0:Math.hypot(dx,dy);
          if(gg<gap)gap=gg;
        });
      }
      en.leanMul=1;
      var minDim=Math.min(en.bx1-en.bx0,en.by1-en.by0);
      /* Round-03 P1: cap the wall against the footprint's narrow
         dimension (0.62x, was 0.9x): a 50px wall on a 20m-wide
         roof is what threw triangular shards past its corners.
         Floor 20px keeps every wall inside the 20-56px goal. */
      var wallCap=Math.max(20,minDim*EXTRUDE.gameSc*0.62);
      if(!en.flatOnly)
        en.facadePx=Math.min(en.facadePx,wallCap);
      /* Round-02/03 P1: plain large roofs read flat beside tall
         small blocks when their levels are low. Floor the wall
         by footprint area (24-30px), never past the cap above,
         so height reads on plain roofs, not only tiled ones. */
      if(!en.flatOnly&&en.area>600&&minDim>11)
        en.facadePx=Math.max(en.facadePx,
          Math.min(wallCap,22+en.area/220,30));
      /* footprint cut by a road corridor: flatten, never slice.
         Edge buckets keep this O(nearby), not O(city) per vertex. */
      var roadCut=false;
      for(var vi=0;vi+1<en.flat.length&&!roadCut;vi+=2){
        var vx=en.flat[vi],vy=en.flat[vi+1];
        var nearE=edgeGrid[Math.floor(vx/90)+","+Math.floor(vy/90)]||[];
        for(var ei3=0;ei3<nearE.length;ei3++){
          var ee3=nearE[ei3],ea=NODES[ee3.a],eb=NODES[ee3.b];
          var edx3=eb.x-ea.x,edy3=eb.y-ea.y;
          var el2=edx3*edx3+edy3*edy3||1;
          var et=Math.max(0,Math.min(1,
            ((vx-ea.x)*edx3+(vy-ea.y)*edy3)/el2));
          if(Math.hypot(vx-(ea.x+edx3*et),vy-(ea.y+edy3*et))<5.2){
            roadCut=true;break;}
        }
      }
      /* roadCut no longer flattens: kerb clip trims, wall stays */
      en.densityGap=Math.round(gap);
    });
  })();
  detailCache={key:key,ground:ground,street:street,buildings:bld,top:top,base:base,
    helipads:helipadSpots,extrude:extrudeList,filler:fillerList,
    extrudeStats:{buildings:extrudeList.length,filler:fillerList.length,
      alleys:detailCacheAlleyCount,
      fallbackHeights:fallbackCount,medianLevels:medLevels,
      flatOnly:extrudeList.filter(function(en){return en.flatOnly;}).length,
      facadePx:{low:Math.round(facadePxForLevels(3)),
        mid:Math.round(facadePxForLevels(8)),
        tower:Math.round(facadePxForLevels(16)),
        max:Math.round(extrudeList.reduce(function(m,en){
          return Math.max(m,en.facadePx);},0))},
      spriteMB:0},
    minX:minX,maxY:maxY,k:k,kLo:kLo};
  return detailCache;
}
function drawDetailLayer(which,alphaMul){
  var key=currentMap&&currentMap.id+"|"+(currentTheme?currentTheme.id:"");
  if(!detailCache||detailCache.key!==key){
    /* First paint must not wait on the detail build (black void):
       render roads/blocks now, detail swaps in when ready. */
    scheduleDetailBuild();
    return false;
  }
  var layers=detailCache;
  var sc=viewScale();
  var k=(which==="ground"||which==="street"||which==="base")?layers.kLo:layers.k;
  var c=Math.cos(camPhi),sn=Math.sin(camPhi);
  var ox=layers.minX-cam.x-camOffX-camBiasX,oy=cam.y+camOffY+camBiasY-layers.maxY;
  /* static px -> screen px, honouring rotation + anchor */
  ctx.setTransform(DPR*sc/k*c,DPR*sc/k*sn,-DPR*sc/k*sn,DPR*sc/k*c,
    DPR*(W/2+sc*(ox*c-oy*sn)),DPR*(anchorY()+sc*(ox*sn+oy*c)));
  /* Crop to the visible source rect: blitting the whole 2000px map
     four times a frame was the frame-rate killer. Inverse-map the
     screen corners into layer px and draw only that window. */
  var img=layers[which];
  var corners=[[0,0],[W,0],[0,H],[W,H]],sx0=1e18,sy0=1e18,sx1=-1e18,sy1=-1e18;
  for(var ci=0;ci<4;ci++){
    var px=(corners[ci][0]-W/2)/sc,py=(corners[ci][1]-anchorY())/sc;
    var lx=(px*c+py*sn)-ox,ly=(-px*sn+py*c)-oy;
    sx0=Math.min(sx0,lx*k);sx1=Math.max(sx1,lx*k);
    sy0=Math.min(sy0,ly*k);sy1=Math.max(sy1,ly*k);
  }
  sx0=Math.max(0,Math.floor(sx0)-2);sy0=Math.max(0,Math.floor(sy0)-2);
  sx1=Math.min(img.width,Math.ceil(sx1)+2);
  sy1=Math.min(img.height,Math.ceil(sy1)+2);
  /* Seattle dive: detail layers cross-fade in as scale grows, so at
     city altitude the backdrop fabric is the city and the playable
     rectangle never appears; by street scale detail is opaque. */
  var layerAlpha=1;
  /* R3 P1-2: wider cross-fade band (was 0.32->1.17) so mid-dive
     the detail rectangle never sits at near-full opacity inside
     lighter backdrop fabric */
  if(sc<1.5&&currentTheme){
    /* LOD handoff, every city (to9-intro: Toronto/Mumbai were
       missing from this list and stamped the detail rectangle at
       full opacity over the backdrop from the intro hold):
       backdrop fabric is the city at hold scale, detail cross-fades
       in over it and is opaque by district scale (topviewLod.detail),
       backdrop still underneath outside the rectangle. No seam. */
    layerAlpha=topviewLod(sc).detail;
  }
  /* alphaMul<=1 multiplies; alphaMul>1 is a floor (1+floor): the
     baked roof layer must stay opaque under the opaque extruded
     pass or the dive double-exposes (R3 P0-4). */
  if(alphaMul!==undefined)
    layerAlpha=alphaMul>1?Math.max(layerAlpha,alphaMul-1)
      :layerAlpha*alphaMul;
  /* Bake crossfade: detail fades in over the readable fallback
     over 700ms instead of popping flat-black -> detailed. */
  if(layers.born){
    var fadeIn=Math.min(1,(performance.now()-layers.born)/700);
    layerAlpha*=fadeIn*fadeIn*(3-2*fadeIn);
  }
  if(sx1>sx0&&sy1>sy0&&layerAlpha>0.01){
    if(layerAlpha<1)ctx.globalAlpha=layerAlpha;
    ctx.drawImage(img,sx0,sy0,sx1-sx0,sy1-sy0,sx0,sy0,sx1-sx0,sy1-sy0);
    ctx.globalAlpha=1;
  }
  ctx.setTransform(DPR,0,0,DPR,0,0);
  return true;
}
/* ---- 2.5D dynamic pass ----
   Drawn after cones/lamp light (light stays occluded), inside the
   road-corridor clip: no roof or facade covers a drivable road or
   the car. Depth-sorted along the world lean axis. Roofs are opaque
   vector paint (R2: no translucent sprite, no ghost underlay); at
   gameplay scale each building's facade+roof composite is pre-baked
   once and blit-rotated rigidly through turns, so the per-frame cost is
   one blit per visible building instead of rotated alpha sprites +
   clipped facade fills + window rects. */
/* ---- Building archetypes (Seattle loop 4, ASSETS section 1) ----
   Registry/data-driven: an archetype is data (material family,
   level/area gates, district + nearest-POI-kind weights, feature
   flags, accent/sign colours, contact-sheet sample). Assignment is
   a pure seeded function done once at bake; facade/roof painters
   dispatch on feature flags. Semantic where map data exists
   (culture POI -> theatre, food/shop cluster -> retail, south
   downtown -> Pioneer brick), form gates elsewhere (parking =
   large + mid levels). Generic forms only: no copied names,
   logos or facades. Other cities assign "generic" and keep the
   existing facade exactly. ProtrudePx is the max facade-plane
   offset a feature paints; composite pad + cull margin cover it
   and the road-corridor clip still wins over every protrusion. */
var BUILDING_ARCHETYPES=[
 {id:"retail",label:"Retail block",family:null,levels:[1,5],
  area:[0,4200],weight:3.0,protrudePx:13,
  district:{downtown:1.3,belltown:1.2,waterfront:1.2,pioneer:0.8},
  poi:{food:2.2,shop:2.6},
  accents:["#0f766e","#b45309","#9f1239","#1d4ed8","#6d28d9"],
  features:{storefront:1,awning:1,blade:1,bandPx:11,warmP:0.1,alley:0.5},
  sample:{w:34,h:24,levels:3}},
 {id:"podium",label:"Mid-rise podium",family:null,levels:[5,14],
  area:[650,9000],weight:2.4,protrudePx:8,
  district:{downtown:1.4,belltown:1.1},
  poi:{food:1.3,shop:1.3},
  accents:["#0f766e","#b45309","#334155"],
  features:{storefront:1,podium:1,bandPx:13,warmP:0.09},
  sample:{w:44,h:34,levels:9}},
 {id:"parking",label:"Parking garage",family:"concrete",
  levels:[4,11],area:[1250,12000],weight:2.3,protrudePx:13,
  district:{downtown:1.2,pioneer:1.1},
  poi:{},
  accents:["#14509e"],
  features:{decks:1,ramp:1,entry:1,pBlade:1,roofDeck:1,bandPx:8,
    warmP:0.02},
  sample:{w:52,h:38,levels:6}},
 {id:"pioneer",label:"Pioneer brick",city:"seattle",family:"brick",levels:[2,8],
  area:[250,6000],weight:1.0,protrudePx:10,
  district:{pioneer:7,downtown:0.35,belltown:0.2,waterfront:0.5},
  poi:{food:1.4,shop:1.4},
  accents:["#7c2d12","#713f12","#14532d"],
  features:{storefront:1,awning:0.35,arch:1,cornice:1,fireEscape:1,
    bandPx:9,warmP:0.13,alley:0.6},
  sample:{w:36,h:28,levels:5}},
 {id:"condo",label:"Condo balconies",family:"concrete",
  levels:[6,22],area:[450,7000],weight:1.5,protrudePx:8,
  district:{belltown:2.1,waterfront:1.8,downtown:0.9,pioneer:0.4},
  poi:{},
  accents:["#0e7490","#a16207","#475569"],
  features:{balcony:1,storefront:0.5,bandPx:7,warmP:0.17},
  sample:{w:38,h:30,levels:12}},
 {id:"hotel",label:"Hotel canopy",family:"concrete",
  levels:[9,28],area:[750,9000],weight:1.05,protrudePx:17,
  district:{downtown:1.7,belltown:1.4,waterfront:1.2,pioneer:0.3},
  poi:{food:1.25},
  accents:["#92400e","#134e4a","#581c87"],
  features:{canopy:1,blade:1,lobby:1,bandPx:10,warmP:0.16},
  sample:{w:42,h:32,levels:14}},
 {id:"theatre",label:"Theatre marquee",family:"brick",
  levels:[2,12],area:[350,9000],weight:0.2,protrudePx:16,
  district:{downtown:1.5,belltown:1.2},
  poi:{culture:60},poiRequire:"culture",poiMaxDist:62,
  accents:["#9f1239","#7c2d12","#1e3a8a"],
  features:{marquee:1,blade:1,poster:1,bandPx:10,warmP:0.05},
  sample:{w:40,h:30,levels:4}},
 {id:"construction",label:"Construction + crane",family:"concrete",
  levels:[6,30],area:[900,12000],weight:0.5,protrudePx:9,
  district:{downtown:1.3,belltown:1.3},
  poi:{},
  accents:["#b45309"],
  features:{hoarding:1,plates:1,crane:1,bandPx:8,warmP:0.03},
  sample:{w:44,h:34,levels:10}},
 {id:"service",label:"Alley / service",family:"metal",
  levels:[1,6],area:[150,7000],weight:0.85,protrudePx:11,
  district:{pioneer:1.5,downtown:0.9},
  poi:{},
  accents:["#365314","#44403c"],
  features:{loading:1,dumpster:1,wallLight:1,bandPx:8,warmP:0.06,
    alley:1},
  sample:{w:38,h:28,levels:3}},
 {id:"bankTower",label:"Financial bank tower",city:"toronto",
  family:"glass",levels:[18,80],area:[500,9000],weight:2.6,
  protrudePx:8,district:{downtown:2.2,waterfront:0.7},poi:{},
  accents:["#334155","#7c2d12","#475569"],
  features:{lobby:1,bandPx:6.5,warmP:0.12},
  sample:{w:40,h:34,levels:42}},
 {id:"glassCondo",label:"Glass condo point tower",city:"toronto",
  family:"glass",levels:[14,75],area:[350,6500],weight:2.4,
  protrudePx:8,district:{downtown:1.5,waterfront:2.0,belltown:1.4},
  poi:{},accents:["#0e7490","#475569","#155e75"],
  features:{balcony:1,podium:1,storefront:0.5,bandPx:6,warmP:0.2},
  sample:{w:36,h:30,levels:34}},
 {id:"brickWarehouse",label:"Victorian brick warehouse",
  city:"toronto",family:"brick",levels:[2,7],area:[250,6000],
  weight:1.6,protrudePx:10,
  district:{pioneer:3.2,belltown:1.8,downtown:0.5},
  poi:{food:1.5,shop:1.5},
  accents:["#7c2d12","#713f12","#14532d"],
  features:{storefront:1,awning:0.4,cornice:1,bandPx:9,
    warmP:0.13,alley:0.5},
  sample:{w:36,h:28,levels:4}},
 {id:"artDeco",label:"Art Deco apartment",city:"mumbai",
  family:"concrete",levels:[3,9],area:[250,7000],weight:2.4,
  protrudePx:10,district:{waterfront:2.6,belltown:1.1},poi:{},
  accents:["#b8ab90","#c9bda2","#a89a7e"],
  features:{balcony:1,cornice:1,bandPx:9,warmP:0.16},
  sample:{w:40,h:30,levels:6}},
 {id:"colonialGothic",label:"Colonial Gothic stone",city:"mumbai",
  family:"concrete",levels:[2,8],area:[400,12000],weight:2.2,
  protrudePx:12,district:{downtown:2.4,pioneer:1.2},poi:{},
  accents:["#8d8070","#7a6f60","#9a8a72"],
  features:{cornice:1,podium:1,bandPx:10,warmP:0.1},
  sample:{w:48,h:34,levels:5}},
 {id:"chawl",label:"Chawl gallery block",city:"mumbai",
  family:"brick",levels:[2,6],area:[250,6000],weight:2.2,
  protrudePx:10,district:{pioneer:2.8,downtown:0.7},poi:{},
  accents:["#8a6552","#7d6a58","#96765a"],
  features:{balcony:1,awning:0.5,bandPx:8,warmP:0.2},
  sample:{w:44,h:26,levels:4}},
 {id:"mumbaiHighrise",label:"Mumbai highrise",city:"mumbai",
  family:"glass",levels:[6,45],area:[300,6000],weight:1.6,
  protrudePx:8,district:{belltown:2.0,waterfront:1.8,
  downtown:2.2},poi:{},
  accents:["#7e8a94","#94a0aa","#6a7a86"],
  features:{balcony:1,podium:1,bandPx:6.5,warmP:0.18},
  sample:{w:36,h:32,levels:24}},
 {id:"cpColonnade",label:"CP white colonnade",city:"delhi",
  family:"concrete",levels:[1,12],area:[80,16000],weight:2.6,
  protrudePx:11,district:{downtown:3.0,belltown:0.7},poi:{},
  accents:["#d8d0bc","#cfc6b2","#e2dac6"],
  features:{storefront:1,arch:1,cornice:1,bandPx:9,warmP:0.14},
  sample:{w:44,h:28,levels:3}},
 {id:"lutyensStone",label:"Lutyens sandstone block",city:"delhi",
  family:"concrete",levels:[1,14],area:[120,22000],weight:2.3,
  protrudePx:11,district:{waterfront:3.0,downtown:0.8},poi:{},
  accents:["#b98a5e","#a87f56","#c9a06a"],
  features:{cornice:1,podium:1,arch:0.6,bandPx:10,warmP:0.1},
  sample:{w:50,h:34,levels:4}},
 {id:"delhiMarket",label:"Delhi market block",city:"delhi",
  family:"brick",levels:[1,12],area:[60,14000],weight:2.2,
  protrudePx:11,district:{pioneer:2.8,belltown:1.4,downtown:0.6},
  poi:{food:1.6,shop:1.8},
  accents:["#9a5a3a","#8a4a34","#a86a42"],
  features:{storefront:1,awning:0.7,blade:0.7,bandPx:8,warmP:0.2,
    alley:0.5},
  sample:{w:40,h:28,levels:4}},
 {id:"mgCommercial",label:"MG Road commercial block",
  city:"bengaluru",family:"glass",levels:[1,20],area:[80,16000],
  weight:2.6,protrudePx:9,
  district:{downtown:3.0,belltown:0.7},poi:{},
  accents:["#7e96a4","#8d9aa2","#6e8a9c"],
  features:{storefront:1,podium:0.6,bandPx:7,warmP:0.16},
  sample:{w:42,h:30,levels:8}},
 {id:"cantonmentStone",label:"Cantonment stone block",
  city:"bengaluru",family:"concrete",levels:[1,12],
  area:[80,16000],weight:2.3,protrudePx:11,
  district:{waterfront:3.0,pioneer:1.4,downtown:0.6},poi:{},
  accents:["#968f7c","#8a8674","#a2987f"],
  features:{cornice:1,arch:0.6,bandPx:10,warmP:0.1},
  sample:{w:48,h:32,levels:4}},
 {id:"shophousePg",label:"Cross-road shophouse / PG block",
  city:"bengaluru",family:"brick",levels:[1,12],
  area:[60,14000],weight:2.2,protrudePx:10,
  district:{belltown:2.6,pioneer:1.6,downtown:0.7},
  poi:{food:1.6,shop:1.8},
  accents:["#94866e","#86765e","#a08e72"],
  features:{storefront:1,awning:0.6,balcony:0.7,bandPx:8,
    warmP:0.2,alley:0.5},
  sample:{w:40,h:28,levels:5}},
 {id:"annaSalaiSlab",label:"Anna Salai office slab / mall block",
  city:"chennai",family:"glass",levels:[1,20],area:[80,16000],
  weight:2.6,protrudePx:9,
  district:{downtown:3.0,belltown:0.7},poi:{},
  accents:["#8d99a2","#a8b4bc","#7e8a94"],
  features:{storefront:1,podium:0.6,bandPx:7,warmP:0.18},
  sample:{w:42,h:30,levels:9}},
 {id:"indoSaracenic",label:"Indo-Saracenic heritage block",
  city:"chennai",family:"concrete",levels:[1,12],
  area:[80,16000],weight:2.3,protrudePx:11,
  district:{waterfront:3.0,pioneer:1.4,downtown:0.6},poi:{},
  accents:["#a06850","#c9a888","#ddd5c2"],
  features:{cornice:1,arch:0.7,bandPx:10,warmP:0.12},
  sample:{w:48,h:32,levels:4}},
 {id:"triplicaneHouse",label:"Triplicane / Royapettah house block",
  city:"chennai",family:"brick",levels:[1,12],
  area:[60,14000],weight:2.2,protrudePx:10,
  district:{belltown:2.6,pioneer:1.6,downtown:0.7},
  poi:{food:1.6,shop:1.8},
  accents:["#a8886c","#96866e","#b0a088"],
  features:{storefront:1,awning:0.6,balcony:0.7,bandPx:8,
    warmP:0.22,alley:0.5},
  sample:{w:40,h:28,levels:4}},
 {id:"casinoPodium",label:"Casino podium / resort frontage",
  city:"lasvegas",family:"concrete",levels:[1,14],
  area:[80,30000],weight:3.0,protrudePx:11,
  district:{downtown:3.2,belltown:0.8},poi:{culture:1.8,hotel:1.6},
  accents:["#c0b096","#a06850","#7a6a86"],
  features:{podium:1,marquee:0.7,canopy:0.8,bandPx:10,warmP:0.2},
  sample:{w:56,h:36,levels:4}},
 {id:"resortTower",label:"Resort tower slab (generic)",
  city:"lasvegas",family:"glass",levels:[5,60],
  area:[80,20000],weight:2.6,protrudePx:9,
  district:{downtown:3.0,waterfront:1.0},poi:{hotel:1.8},
  accents:["#5c6a78","#8d99a2","#a06850"],
  features:{podium:0.6,bandPx:7,warmP:0.16},
  sample:{w:44,h:30,levels:24}},
 {id:"parkingGarage",label:"Parking garage megastructure",
  city:"lasvegas",family:"concrete",levels:[1,12],
  area:[200,30000],weight:2.2,protrudePx:8,
  district:{belltown:2.8,pioneer:1.6,downtown:0.6},poi:{},
  accents:["#9a8f7e","#8a7c66","#b2a48e"],
  features:{decks:1,bandPx:8,warmP:0.1},
  sample:{w:52,h:34,levels:7}},
 {id:"stuccoTerrace",label:"Georgian stucco terrace",
  city:"london",family:"concrete",levels:[1,12],
  area:[60,20000],weight:2.8,protrudePx:11,
  district:{mayfair:3.2,stjames:2.2,regent:1.2},
  poi:{hotel:1.6},
  accents:["#e3d9c2","#d8cbb0","#cbbfa4"],
  features:{arch:1,cornice:1,balcony:0.6,bandPx:9,warmP:0.1,
    alley:0.4},
  sample:{w:44,h:28,levels:5}},
 {id:"stockBrickTerrace",label:"London stock brick terrace",
  city:"london",family:"brick",levels:[1,12],
  area:[60,20000],weight:2.5,protrudePx:10,
  district:{soho:2.6,oxford:1.8,mayfair:1.2},
  poi:{food:1.4,shop:1.4},
  accents:["#b59a72","#a8895e","#9a7a5e"],
  features:{arch:0.8,cornice:0.7,storefront:0.7,bandPx:8.5,
    warmP:0.16,alley:0.5},
  sample:{w:42,h:28,levels:5}},
 {id:"regentStone",label:"Regent Street Portland stone block",
  city:"london",family:"concrete",levels:[2,14],
  area:[120,24000],weight:2.4,protrudePx:11,
  district:{regent:3.4,oxford:2.2,stjames:1.4},
  poi:{shop:1.8,hotel:1.6},
  accents:["#d8d0bc","#c9bfa6","#b8ab90"],
  features:{storefront:1,arch:1,cornice:1,canopy:0.5,bandPx:10,
    warmP:0.1},
  sample:{w:52,h:34,levels:6}},
 {id:"sohoShopfront",label:"Soho shopfront / theatre row",
  city:"london",family:"brick",levels:[1,10],
  area:[50,14000],weight:2.3,protrudePx:10,
  district:{soho:3.2,oxford:1.2},
  poi:{culture:2.2,food:1.8,shop:1.8},
  accents:["#8a5a44","#7a4a3a","#9a6a4e"],
  features:{storefront:1,awning:0.7,blade:0.7,marquee:0.45,
    bandPx:8,warmP:0.22,alley:0.5},
  sample:{w:40,h:26,levels:4}},
 {id:"decoSetback",label:"Art Deco limestone setback tower",
  city:"newyork",family:"concrete",levels:[6,130],
  area:[60,40000],weight:2.7,protrudePx:11,
  district:{midtown:3.0,murrayhill:2.0,downtown:1.6,
    theatre:1.3},
  poi:{hotel:1.6,culture:1.3},
  accents:["#aea28e","#9c9080","#c2b49c"],
  features:{arch:1,cornice:1,bandPx:10,warmP:0.1},
  sample:{w:48,h:34,levels:32}},
 {id:"brownstoneRow",label:"Brownstone / pre-war row",
  city:"newyork",family:"brick",levels:[1,26],
  area:[50,16000],weight:2.5,protrudePx:10,
  district:{murrayhill:3.4,upperwest:2.2,uppereast:2.2,
    theatre:1.2},
  poi:{food:1.3},
  accents:["#8a6552","#7d5a48","#96765a"],
  features:{arch:0.9,cornice:0.8,balcony:0.6,fireEscape:0.7,
    bandPx:8.5,warmP:0.16,alley:0.4},
  sample:{w:42,h:28,levels:6}},
 {id:"glassSkyscraper",label:"Glass curtain-wall skyscraper",
  city:"newyork",family:"glass",levels:[10,140],
  area:[60,40000],weight:2.5,protrudePx:9,
  district:{hudsonyards:3.2,downtown:2.6,midtown:1.9,
    theatre:1.2},
  poi:{hotel:1.5},
  accents:["#5c7484","#7e97a8","#93a5b2"],
  features:{podium:0.5,bandPx:7,warmP:0.14},
  sample:{w:46,h:32,levels:42}},
 {id:"broadwayTheatre",label:"Broadway theatre / marquee row",
  city:"newyork",family:"brick",levels:[1,40],
  area:[60,24000],weight:2.4,protrudePx:11,
  district:{theatre:3.8,midtown:1.7},
  poi:{culture:2.8,food:1.5},
  accents:["#8a5a44","#7a4a3a","#9a6a4e"],
  features:{storefront:1,awning:0.6,blade:0.8,marquee:0.8,
    bandPx:8.5,warmP:0.24,alley:0.4},
  sample:{w:44,h:28,levels:8}},
 {id:"ginzaFlagship",label:"Ginza flagship glass/stone block",
  city:"tokyo",family:"glass",levels:[4,20],
  area:[120,24000],weight:2.7,protrudePx:11,
  district:{ginza:3.2,kyobashi:1.8},
  poi:{shop:2.0,hotel:1.5},
  accents:["#8a99a6","#7e8a96","#9aa4ae"],
  features:{storefront:1,canopy:0.7,blade:0.6,bandPx:9,
    warmP:0.18},
  sample:{w:50,h:34,levels:12}},
 {id:"deptStore",label:"Department store podium block",
  city:"tokyo",family:"concrete",levels:[3,16],
  area:[300,30000],weight:2.4,protrudePx:11,
  district:{ginza:2.8,marunouchi:1.6},
  poi:{shop:2.4},
  accents:["#b3a284","#a89a82","#9a8c74"],
  features:{storefront:1,arch:0.7,canopy:0.8,marquee:0.4,
    bandPx:10,warmP:0.16},
  sample:{w:56,h:36,levels:9}},
 {id:"narrowSignage",label:"Narrow vertical-signage retail",
  city:"tokyo",family:"brick",levels:[1,14],
  area:[40,12000],weight:2.6,protrudePx:10,
  district:{ginza:2.6,yurakucho:2.2,kyobashi:1.6},
  poi:{food:2.0,culture:1.8,shop:1.6},
  accents:["#8a6a5a","#7a5c4e","#96765e"],
  features:{storefront:1,blade:1,awning:0.6,marquee:0.5,
    bandPx:8,warmP:0.26,alley:0.6},
  sample:{w:36,h:26,levels:7}},
 {id:"marunouchiTower",label:"Marunouchi podium + glass tower",
  city:"tokyo",family:"glass",levels:[8,40],
  area:[200,40000],weight:2.5,protrudePx:9,
  district:{marunouchi:3.4,yurakucho:1.8},
  poi:{hotel:1.6},
  accents:["#6a7682","#7e8894","#5c6a74"],
  features:{podium:0.8,arch:0.6,bandPx:8,warmP:0.12},
  sample:{w:50,h:36,levels:24}},
 {id:"haussmannImmeuble",label:"Haussmann limestone immeuble",
  city:"paris",family:"concrete",levels:[3,12],
  area:[80,24000],weight:3.0,protrudePx:11,
  district:{haussmann:3.4,quai:2.0,marais:1.1},poi:{hotel:1.5},
  accents:["#d8cbb0","#cbbc9e","#e2d6bc"],
  features:{arch:1,cornice:1,balcony:0.8,storefront:0.7,
    bandPx:9,warmP:0.14,alley:0.3},
  sample:{w:48,h:30,levels:6}},
 {id:"hotelParticulier",label:"Marais hotel particulier",
  city:"paris",family:"concrete",levels:[1,8],
  area:[80,24000],weight:2.7,protrudePx:11,
  district:{marais:3.4,quai:1.4},poi:{culture:1.8},
  accents:["#e0d4ba","#d2c2a2","#c9b896"],
  features:{arch:1,cornice:1,bandPx:10,warmP:0.12,alley:0.6},
  sample:{w:46,h:32,levels:3}},
 {id:"maraisStoneHouse",label:"Marais stone house / shop row",
  city:"paris",family:"brick",levels:[1,10],
  area:[40,16000],weight:2.6,protrudePx:10,
  district:{marais:3.0,quai:1.8,haussmann:1.0},
  poi:{food:1.7,shop:1.7},
  accents:["#c9b294","#b89c7c","#d4c2a4"],
  features:{arch:0.9,balcony:0.6,storefront:0.8,awning:0.5,
    bandPx:8.5,warmP:0.18,alley:0.5},
  sample:{w:40,h:28,levels:5}},
 {id:"cafeFrontage",label:"Cafe / zinc-mansard frontage",
  city:"paris",family:"concrete",levels:[1,10],
  area:[40,16000],weight:2.2,protrudePx:10,
  district:{haussmann:2.2,marais:2.0,quai:2.2},
  poi:{food:2.6,culture:1.8,shop:1.5},
  accents:["#7a2e2e","#2e4a3a","#8a6a3a"],
  features:{storefront:1,awning:0.9,blade:0.5,marquee:0.4,
    bandPx:8,warmP:0.24},
  sample:{w:42,h:28,levels:5}},
 {id:"sandstoneHeritage",label:"Hawkesbury sandstone heritage",
  city:"sydney",family:"concrete",levels:[2,16],
  area:[80,24000],weight:3.0,protrudePx:11,
  district:{macquarie:3.4,martin:2.6,rocks:2.0,quay:1.6},
  poi:{culture:1.7,hotel:1.4},
  accents:["#c9b088","#bfa47e","#d4ba94"],
  features:{arch:1,cornice:1,storefront:0.7,bandPx:9,
    warmP:0.16,alley:0.3},
  sample:{w:48,h:30,levels:6}},
 {id:"rocksWarehouse",label:"Rocks warehouse / pub",
  city:"sydney",family:"brick",levels:[1,8],
  area:[40,16000],weight:2.8,protrudePx:10,
  district:{rocks:3.6,quay:2.2,cbd:0.8},
  poi:{food:1.9,shop:1.5},
  accents:["#a87c52","#96714a","#b28a5e"],
  features:{arch:0.9,awning:0.8,blade:0.6,storefront:0.9,
    bandPx:8.5,warmP:0.22,alley:0.7},
  sample:{w:40,h:28,levels:4}},
 {id:"glassPodiumTower",label:"Glass tower + podium awning",
  city:"sydney",family:"glass",levels:[8,62],
  area:[200,40000],weight:2.6,protrudePx:9,
  district:{cbd:3.2,martin:2.0,macquarie:1.4},
  poi:{hotel:1.5},
  accents:["#6a8a9c","#7e9aac","#5c7c8e"],
  features:{podium:0.9,canopy:0.8,storefront:0.8,bandPx:8,
    warmP:0.12},
  sample:{w:50,h:36,levels:28}},
 {id:"harbourArcade",label:"Victorian arcade / cafe frontage",
  city:"sydney",family:"brick",levels:[2,12],
  area:[40,16000],weight:2.3,protrudePx:10,
  district:{cbd:2.4,martin:2.2,quay:1.8},
  poi:{food:2.4,shop:2.2,culture:1.6},
  accents:["#8a5a4a","#2e5a4a","#9a7a3a"],
  features:{arch:0.8,marquee:0.6,awning:0.9,blade:0.6,
    storefront:1,bandPx:8,warmP:0.24},
  sample:{w:42,h:28,levels:5}},
 {id:"glassSupertall",label:"Glass supertall tower",
  city:"dubai",family:"glass",levels:[8,163],
  area:[50,40000],weight:3.0,protrudePx:9,
  district:{downtown:3.4,businessbay:2.2,boulevard:1.6},
  poi:{hotel:1.6},
  accents:["#8d99a2","#a8bcc8","#7a8894"],
  features:{podium:0.8,canopy:0.7,storefront:0.6,bandPx:7,
    warmP:0.12},
  sample:{w:44,h:44,levels:52}},
 {id:"sandPodiumTower",label:"Sand-stone podium tower",
  city:"dubai",family:"concrete",levels:[2,72],
  area:[50,40000],weight:2.8,protrudePx:10,
  district:{businessbay:3.2,boulevard:2.4,downtown:1.8},
  poi:{hotel:1.5,food:1.3},
  accents:["#c2b498","#d0c2a4","#b0a58e"],
  features:{podium:0.9,canopy:0.8,arch:0.6,storefront:0.7,
    bandPx:8,warmP:0.14},
  sample:{w:52,h:38,levels:36}},
 {id:"whiteShellTower",label:"White shell / screen tower",
  city:"dubai",family:"concrete",levels:[3,80],
  area:[50,30000],weight:2.4,protrudePx:10,
  district:{businessbay:2.8,downtown:2.0,boulevard:1.4},
  poi:{culture:1.5},
  accents:["#e8e2d4","#ddd6c6","#f2ead8"],
  features:{arch:0.7,cornice:0.6,bandPx:8,warmP:0.1,
    alley:0.3},
  sample:{w:42,h:52,levels:30}},
 {id:"mallPodium",label:"Mall / souk podium",
  city:"dubai",family:"concrete",levels:[1,8],
  area:[140,60000],weight:1.2,protrudePx:11,
  district:{downtown:3.0,boulevard:2.2,businessbay:1.6},
  poi:{shop:2.4,food:2.0},
  accents:["#c2b498","#a8885e","#d0c2a4"],
  features:{podium:1,canopy:0.9,storefront:1,awning:0.6,
    bandPx:9,warmP:0.2},
  sample:{w:80,h:52,levels:5}},
 {id:"frenchVilla",label:"French villa / heritage house",
  city:"pondicherry",family:"concrete",levels:[1,4],
  area:[40,16000],weight:3.0,protrudePx:10,
  district:{whitetown:3.4,promenade:2.6,tamil:0.7},
  poi:{culture:1.6,hotel:1.5},
  accents:["#e3b23c","#f2ead8","#d9a441","#efe3c2"],
  features:{arch:0.9,balcony:0.8,cornice:0.7,awning:0.4,
    bandPx:8.5,warmP:0.2,alley:0.4},
  sample:{w:42,h:30,levels:2}},
 {id:"francoTamilHouse",label:"Franco-Tamil house",
  city:"pondicherry",family:"brick",levels:[1,4],
  area:[30,12000],weight:2.8,protrudePx:10,
  district:{tamil:3.6,whitetown:1.0},
  poi:{food:1.4},
  accents:["#c96f4a","#b98a4e","#a8763e"],
  features:{arch:0.7,awning:0.6,storefront:0.6,bandPx:8,
    warmP:0.24,alley:0.6},
  sample:{w:36,h:26,levels:2}},
 {id:"cafeBoutique",label:"Cafe / boutique conversion",
  city:"pondicherry",family:"concrete",levels:[1,4],
  area:[30,12000],weight:2.4,protrudePx:10,
  district:{whitetown:3.0,promenade:2.4,tamil:1.2},
  poi:{food:2.6,shop:2.2},
  accents:["#d6336c","#2e8a7a","#e3b23c"],
  features:{storefront:1,awning:0.9,blade:0.7,arch:0.5,
    bandPx:8,warmP:0.26},
  sample:{w:38,h:26,levels:2}},
 {id:"colonialGovt",label:"Colonial government block",
  city:"pondicherry",family:"concrete",levels:[1,5],
  area:[200,30000],weight:1.4,protrudePx:11,
  district:{whitetown:2.8,promenade:2.2},
  poi:{civic:2.2,culture:1.6},
  accents:["#f2ead8","#e3d3ae","#e3b23c"],
  features:{arch:0.8,cornice:0.9,balcony:0.5,bandPx:9,
    warmP:0.14},
  sample:{w:64,h:40,levels:3}},
 {id:"generic",label:"Office / generic",family:null,levels:[1,99],
  area:[0,99999],weight:1.55,protrudePx:0,
  district:{},poi:{},
  accents:["#334155"],
  features:{bandPx:7.5},
  sample:{w:40,h:32,levels:16}}
];
var ARCHETYPE_BY_ID={};
BUILDING_ARCHETYPES.forEach(function(a){ARCHETYPE_BY_ID[a.id]=a;});
var ARCHETYPE_MAX_PROTRUDE=BUILDING_ARCHETYPES.reduce(function(m,a){
  return Math.max(m,a.protrudePx||0);},0);
function seaDistrict(x,y){
  if(y<-240)return "pioneer"; /* Pioneer Sq / south downtown */
  if(x<-250)return "waterfront";
  if(y>230)return "belltown";
  return "downtown";
}
/* Pure assignment: same inputs, same archetype, any heading/frame.
   seed is a dedicated hash so the pick never correlates with the
   material-family hash. Non-Seattle always generic. */
/* perf round-02: scored candidates in reused parallel scratch
   arrays (was an array of {a,w} objects per building). Bake is
   single-threaded and this never recurses, so scratch is safe. */
var archScratchA=[],archScratchW=[];
function assignBuildingArchetype(inp){
  var city=inp.city||(inp.seattle?"seattle":null);
  if(!city)return ARCHETYPE_BY_ID.generic;
  var total=0,scoredN=0;
  for(var ai=0;ai<BUILDING_ARCHETYPES.length;ai++){
    var a=BUILDING_ARCHETYPES[ai];
    if(a.city&&a.city!==city)continue;
    /* Delhi R2: Seattle retail/service/condo archetypes leaked
       into CP fabric (blue-grey checker at mid-zoom); Delhi gets
       its three archetypes + generic only */
    if(city==="delhi"&&a.city!=="delhi"&&a.id!=="generic")continue;
    /* Bengaluru: own archetypes + generic only, no Seattle
       retail/service leak into MG fabric (Delhi R2 lesson) */
    if(city==="bengaluru"&&a.city!=="bengaluru"&&
       a.id!=="generic")continue;
    /* Chennai: own archetypes + generic only, no Seattle leak */
    if(city==="chennai"&&a.city!=="chennai"&&
       a.id!=="generic")continue;
    /* Las Vegas: casino archetypes + generic only, no Seattle
       retail/condo leak into Strip fabric */
    if(city==="lasvegas"&&a.city!=="lasvegas"&&
       a.id!=="generic")continue;
    if(city==="london"&&a.city!=="london"&&
       a.id!=="generic")continue;
    if(city==="newyork"&&a.city!=="newyork"&&
       a.id!=="generic")continue;
    if(city==="tokyo"&&a.city!=="tokyo"&&
       a.id!=="generic")continue;
    if(city==="paris"&&a.city!=="paris"&&
       a.id!=="generic")continue;
    if(city==="sydney"&&a.city!=="sydney"&&
       a.id!=="generic")continue;
    if(city==="dubai"&&a.city!=="dubai"&&
       a.id!=="generic")continue;
    if(city==="pondicherry"&&a.city!=="pondicherry"&&
       a.id!=="generic")continue;
    if(inp.levels<a.levels[0]||inp.levels>a.levels[1])continue;
    if(inp.area<a.area[0]||inp.area>a.area[1])continue;
    if(a.poiRequire&&(inp.poiKind!==a.poiRequire||
      inp.poiDist>(a.poiMaxDist||60)))continue;
    var w=a.weight;
    if(a.district[inp.district])w*=a.district[inp.district];
    if(inp.poiKind&&inp.poiDist<78&&a.poi[inp.poiKind])
      w*=a.poi[inp.poiKind];
    archScratchA[scoredN]=a;archScratchW[scoredN]=w;scoredN++;
    total+=w;
  }
  if(!scoredN)return ARCHETYPE_BY_ID.generic;
  var pick=(inp.seed||0)*total;
  for(var i=0;i<scoredN;i++){
    pick-=archScratchW[i];
    if(pick<=0)return archScratchA[i];
  }
  return archScratchA[scoredN-1];
}
function archetypeAccent(arch,hash){
  var list=arch.accents||["#334155"];
  return list[Math.floor(hash*list.length)%list.length];
}
/* Stamp archetype + accent + alley flag onto a bake entry. The
   material family follows the archetype where it declares one,
   else the existing hash family; roof material is untouched. */
function stampArchetype(en,arch,seed){
  en.archetype=arch.id;en.arch=arch;
  en.accent=archetypeAccent(arch,detailHash(en.cx*1.7+3,en.cy*1.3-7));
  var alleyP=arch.features.alley||0;
  en.alley=alleyP>=1||(alleyP>0&&seed<alleyP);
  if(arch.family&&en.family!==arch.family){
    en.family=arch.family;en.glass=arch.family==="glass";
    en.edges.forEach(function(ed){
      ed.colour=facadeColourFor(arch.family,en.hash,ed.nx,ed.ny);
    });
  }
  if(arch.city==="delhi"||arch.city==="bengaluru"||
     arch.city==="chennai"||arch.city==="lasvegas"||
     arch.city==="london"||arch.city==="newyork"||
     arch.city==="tokyo"||arch.city==="paris"||
     arch.city==="sydney"||arch.city==="dubai"||
     arch.city==="pondicherry"||
     (currentTheme&&(currentTheme.id==="delhi"||
      currentTheme.id==="bengaluru"||
      currentTheme.id==="chennai"||
      currentTheme.id==="lasvegas"||
      currentTheme.id==="london"||
      currentTheme.id==="newyork"||
      currentTheme.id==="tokyo"||
      currentTheme.id==="paris"||
      currentTheme.id==="sydney"||
      currentTheme.id==="dubai"||
      currentTheme.id==="pondicherry"))){
    /* Delhi R2 mid-zoom: no blue glass/metal roofs in CP fabric;
       warm sandstone/brick retint + gravel texture, facade
       recoloured even when family already matched */
    en.roofMat="gravel"; /* roof bases are already warm SAT/
       district palettes; a brick retint oversaturated them */
    en.edges.forEach(function(ed){
      ed.colour=facadeColourFor(arch.family||"concrete",en.hash,
        ed.nx,ed.ny);
    });
  }
  return en;
}
function validateBuildingArchetypes(){
  var errors=[],counts={},fillerCounts={};
  BUILDING_ARCHETYPES.forEach(function(a){
    counts[a.id]=0;fillerCounts[a.id]=0;
    if(!a.label||!a.features||!a.sample)errors.push(a.id+" incomplete");
    if(a.levels[0]>a.levels[1]||a.area[0]>a.area[1])
      errors.push(a.id+" bad gates");
    if((a.protrudePx||0)>20)errors.push(a.id+" protrusion over pad");
  });
  var seattle=isSeattleTheme();
  var toronto=typeof isTorontoTheme==="function"&&isTorontoTheme();
  var mumbai=typeof isMumbaiTheme==="function"&&isMumbaiTheme();
  var delhi=typeof isDelhiTheme==="function"&&isDelhiTheme();
  var bengaluru=typeof isBengaluruTheme==="function"&&
    isBengaluruTheme();
  var chennai=typeof isChennaiTheme==="function"&&
    isChennaiTheme();
  var lasvegas=typeof isLasVegasTheme==="function"&&
    isLasVegasTheme();
  var london=typeof isLondonTheme==="function"&&
    isLondonTheme();
  var newyork=typeof isNewYorkTheme==="function"&&
    isNewYorkTheme();
  var tokyo=typeof isTokyoTheme==="function"&&
    isTokyoTheme();
  var paris=typeof isParisTheme==="function"&&
    isParisTheme();
  var sydney=typeof isSydneyTheme==="function"&&
    isSydneyTheme();
  var dubai=typeof isDubaiTheme==="function"&&
    isDubaiTheme();
  var pondicherry=typeof isPondicherryTheme==="function"&&
    isPondicherryTheme();
  var archCityV=seattle?"seattle":(toronto?"toronto":
    (mumbai?"mumbai":(delhi?"delhi":
    (bengaluru?"bengaluru":(chennai?"chennai":
    (lasvegas?"lasvegas":(london?"london":
    (newyork?"newyork":
    (tokyo?"tokyo":(paris?"paris":(sydney?"sydney":(dubai?"dubai":(pondicherry?"pondicherry":null)))))))))))));
  var d=currentMap&&currentMap.details;
  var baked=detailCache&&detailCache.key===
    (currentMap&&currentMap.id)+"|"+(currentTheme?currentTheme.id:"");
  if(baked){
    detailCache.extrude.forEach(function(en){
      if(counts[en.archetype]!==undefined)counts[en.archetype]++;
      else errors.push("unknown archetype "+en.archetype);});
    detailCache.filler.forEach(function(en){
      if(fillerCounts[en.archetype]!==undefined)
        fillerCounts[en.archetype]++;});
  }else if(d&&d.buildings){
    /* Pre-bake (headless gates): assign from map data directly,
       raw levels or the median fallback the bake would resolve. */
    var nz=d.buildings.map(function(b){return b[1]||0;})
      .filter(function(l){return l>0;}).sort(function(x,y){return x-y;});
    var med=nz.length?nz[Math.floor(nz.length/2)]:4;
    d.buildings.forEach(function(bd){
      var flat=bd[0],cx=0,cy=0,n=flat.length/2,area=0;
      for(var i=0;i+1<flat.length;i+=2){
        cx+=flat[i];cy+=flat[i+1];
        var j=(i+2)%flat.length;
        area+=flat[i]*flat[j+1]-flat[j]*flat[i+1];
      }
      cx/=n;cy/=n;area=Math.abs(area/2);
      var poi=nearestPoiKind(cx,cy);
      var arch=assignBuildingArchetype({city:archCityV,
        levels:bd[1]>0?bd[1]:med,area:area,
        district:toronto?torArchetypeDistrict(cx,cy):
          (mumbai?mumArchetypeDistrict(cx,cy):
          (delhi?delArchetypeDistrict(cx,cy):
          (bengaluru?benArchetypeDistrict(cx,cy):
          (chennai?cheArchetypeDistrict(cx,cy):
          (lasvegas?lvArchetypeDistrict(cx,cy):
          (london?lonArchetypeDistrict(cx,cy):
          (newyork?nycArchetypeDistrict(cx,cy):
          (tokyo?tokArchetypeDistrict(cx,cy):
          (paris?parArchetypeDistrict(cx,cy):
          (sydney?sydArchetypeDistrict(cx,cy):
          (dubai?dubArchetypeDistrict(cx,cy):
          (pondicherry?ponArchetypeDistrict(cx,cy):
          seaDistrict(cx,cy))))))))))))),poiKind:poi.kind,
        poiDist:poi.dist,seed:detailHash(cx*3.1+17,cy*2.7-5)});
      counts[arch.id]++;
    });
  }
  if(seattle)BUILDING_ARCHETYPES.forEach(function(a){
    if(a.city&&a.city!=="seattle")return;
    if(counts[a.id]===0)errors.push(a.id+" never assigned in Seattle");
  });
  if(toronto){
    ["bankTower","glassCondo","brickWarehouse"].forEach(function(id){
      if(counts[id]===0)errors.push(id+" never assigned in Toronto");
    });
    if(counts.pioneer>0)errors.push("Pioneer archetype leaked to Toronto");
  }
  if(mumbai){
    ["artDeco","colonialGothic","chawl","mumbaiHighrise"]
    .forEach(function(id){
      if(counts[id]===0)errors.push(id+" never assigned in Mumbai");
    });
    if(counts.bankTower>0)errors.push("Toronto archetype leaked");
  }
  if(delhi){
    ["cpColonnade","lutyensStone","delhiMarket"]
    .forEach(function(id){
      if(counts[id]===0)errors.push(id+" never assigned in Delhi");
    });
    if(counts.bankTower>0)errors.push("Toronto archetype leaked");
    if(counts.artDeco>0)errors.push("Mumbai archetype leaked");
  }
  if(bengaluru){
    ["mgCommercial","cantonmentStone","shophousePg"]
    .forEach(function(id){
      if(counts[id]===0)errors.push(id+" never assigned in Bengaluru");
    });
    if(counts.bankTower>0)errors.push("Toronto archetype leaked");
    if(counts.artDeco>0)errors.push("Mumbai archetype leaked");
    if(counts.cpColonnade>0)errors.push("Delhi archetype leaked");
  }
  if(chennai){
    ["annaSalaiSlab","indoSaracenic","triplicaneHouse"]
    .forEach(function(id){
      if(counts[id]===0)errors.push(id+" never assigned in Chennai");
    });
    if(counts.bankTower>0)errors.push("Toronto archetype leaked");
    if(counts.artDeco>0)errors.push("Mumbai archetype leaked");
    if(counts.cpColonnade>0)errors.push("Delhi archetype leaked");
    if(counts.mgCommercial>0)errors.push("Bengaluru archetype leaked");
  }
  if(lasvegas){
    ["casinoPodium","resortTower","parkingGarage"]
    .forEach(function(id){
      if(counts[id]===0)errors.push(id+" never assigned in Las Vegas");
    });
    if(counts.bankTower>0)errors.push("Toronto archetype leaked");
    if(counts.artDeco>0)errors.push("Mumbai archetype leaked");
    if(counts.cpColonnade>0)errors.push("Delhi archetype leaked");
    if(counts.mgCommercial>0)errors.push("Bengaluru archetype leaked");
    if(counts.annaSalaiSlab>0)errors.push("Chennai archetype leaked");
  }
  if(london){
    ["stuccoTerrace","stockBrickTerrace","regentStone",
     "sohoShopfront"].forEach(function(id){
      if(counts[id]===0)errors.push(id+" never assigned in London");
    });
    if(counts.bankTower>0)errors.push("Toronto archetype leaked");
    if(counts.artDeco>0)errors.push("Mumbai archetype leaked");
    if(counts.cpColonnade>0)errors.push("Delhi archetype leaked");
    if(counts.mgCommercial>0)errors.push("Bengaluru archetype leaked");
    if(counts.annaSalaiSlab>0)errors.push("Chennai archetype leaked");
    if(counts.casinoPodium>0)errors.push("Las Vegas archetype leaked");
  }
  if(newyork){
    ["decoSetback","brownstoneRow","glassSkyscraper",
     "broadwayTheatre"].forEach(function(id){
      if(counts[id]===0)errors.push(id+" never assigned in New York");
    });
    if(counts.bankTower>0)errors.push("Toronto archetype leaked");
    if(counts.artDeco>0)errors.push("Mumbai archetype leaked");
    if(counts.cpColonnade>0)errors.push("Delhi archetype leaked");
    if(counts.mgCommercial>0)errors.push("Bengaluru archetype leaked");
    if(counts.annaSalaiSlab>0)errors.push("Chennai archetype leaked");
    if(counts.casinoPodium>0)errors.push("Las Vegas archetype leaked");
    if(counts.stuccoTerrace>0)errors.push("London archetype leaked");
  }
  if(tokyo){
    ["ginzaFlagship","deptStore","narrowSignage",
     "marunouchiTower"].forEach(function(id){
      if(counts[id]===0)errors.push(id+" never assigned in Tokyo");
    });
    if(counts.bankTower>0)errors.push("Toronto archetype leaked");
    if(counts.artDeco>0)errors.push("Mumbai archetype leaked");
    if(counts.cpColonnade>0)errors.push("Delhi archetype leaked");
    if(counts.mgCommercial>0)errors.push("Bengaluru archetype leaked");
    if(counts.annaSalaiSlab>0)errors.push("Chennai archetype leaked");
    if(counts.casinoPodium>0)errors.push("Las Vegas archetype leaked");
    if(counts.stuccoTerrace>0)errors.push("London archetype leaked");
    if(counts.decoSetback>0)errors.push("New York archetype leaked");
  }
  if(paris){
    ["haussmannImmeuble","hotelParticulier","maraisStoneHouse",
     "cafeFrontage"].forEach(function(id){
      if(counts[id]===0)errors.push(id+" never assigned in Paris");
    });
    if(counts.bankTower>0)errors.push("Toronto archetype leaked");
    if(counts.artDeco>0)errors.push("Mumbai archetype leaked");
    if(counts.cpColonnade>0)errors.push("Delhi archetype leaked");
    if(counts.mgCommercial>0)errors.push("Bengaluru archetype leaked");
    if(counts.annaSalaiSlab>0)errors.push("Chennai archetype leaked");
    if(counts.casinoPodium>0)errors.push("Las Vegas archetype leaked");
    if(counts.stuccoTerrace>0)errors.push("London archetype leaked");
    if(counts.decoSetback>0)errors.push("New York archetype leaked");
    if(counts.ginzaFlagship>0)errors.push("Tokyo archetype leaked");
  }
  if(sydney){
    ["sandstoneHeritage","rocksWarehouse","glassPodiumTower",
     "harbourArcade"].forEach(function(id){
      if(counts[id]===0)errors.push(id+" never assigned in Sydney");
    });
    if(counts.bankTower>0)errors.push("Toronto archetype leaked");
    if(counts.artDeco>0)errors.push("Mumbai archetype leaked");
    if(counts.cpColonnade>0)errors.push("Delhi archetype leaked");
    if(counts.mgCommercial>0)errors.push("Bengaluru archetype leaked");
    if(counts.annaSalaiSlab>0)errors.push("Chennai archetype leaked");
    if(counts.casinoPodium>0)errors.push("Las Vegas archetype leaked");
    if(counts.stuccoTerrace>0)errors.push("London archetype leaked");
    if(counts.decoSetback>0)errors.push("New York archetype leaked");
    if(counts.ginzaFlagship>0)errors.push("Tokyo archetype leaked");
    if(counts.haussmannImmeuble>0)errors.push("Paris archetype leaked");
  }
  if(dubai){
    ["glassSupertall","sandPodiumTower","whiteShellTower",
     "mallPodium"].forEach(function(id){
      if(counts[id]===0)errors.push(id+" never assigned in Dubai");
    });
    if(counts.haussmannImmeuble>0)errors.push("Paris archetype leaked");
    if(counts.decoSetback>0)errors.push("New York archetype leaked");
    if(counts.sandstoneHeritage>0)errors.push("Sydney archetype leaked");
  }
  if(pondicherry){
    ["frenchVilla","francoTamilHouse","cafeBoutique",
     "colonialGovt"].forEach(function(id){
      if(counts[id]===0)
        errors.push(id+" never assigned in Pondicherry");
    });
    if(counts.haussmannImmeuble>0)errors.push("Paris archetype leaked");
    if(counts.ginzaFlagship>0)errors.push("Tokyo archetype leaked");
    if(counts.glassSupertall>0)errors.push("Dubai archetype leaked");
    if(counts.sandstoneHeritage>0)errors.push("Sydney archetype leaked");
  }
  if(!seattle&&!toronto&&!mumbai&&!delhi&&!bengaluru&&!chennai&&!lasvegas&&!london&&!newyork&&!tokyo&&!paris&&!sydney&&!dubai&&!pondicherry&&counts.generic===0&&d&&d.buildings&&
     d.buildings.length)
    errors.push("non-archetype city must stay generic");
  /* determinism + gates on synthetic probes */
  var probe={seattle:true,levels:3,area:900,district:"pioneer",
    poiKind:"food",poiDist:30,seed:0.42};
  if(assignBuildingArchetype(probe)!==assignBuildingArchetype(probe))
    errors.push("assignment not deterministic");
  var th=assignBuildingArchetype({seattle:true,levels:4,area:1600,
    district:"downtown",poiKind:"culture",poiDist:20,seed:0.5});
  if(th.id!=="theatre")errors.push("culture POI must yield theatre");
  var th2=assignBuildingArchetype({seattle:true,levels:4,area:1600,
    district:"downtown",poiKind:"food",poiDist:20,seed:0.5});
  if(th2.id==="theatre")errors.push("theatre without culture POI");
  return {ok:errors.length===0,errors:errors,counts:counts,
    fillerCounts:fillerCounts,baked:!!baked,
    maxProtrudePx:ARCHETYPE_MAX_PROTRUDE};
}
function nearestPoiKind(x,y){
  var d=currentMap&&currentMap.details,best=null,bd=1e18;
  if(d&&d.pois)for(var i=0;i<d.pois.length;i++){
    var p=d.pois[i];
    var dist=Math.hypot(p[0]-x,p[1]-y);
    if(dist<bd){bd=dist;best=p[2];}
  }
  return {kind:best,dist:bd};
}
/* R3 P0-1/P0-2: per-building material families. Facade family and
   roof material are seeded once at bake and agree with each other
   (glass tower = dark membrane/metal roof, brick block = warm roof,
   low block may carry a planted roof), so neighbouring buildings
   differ in material, not just base tint. */
function buildingFamily(hash,levels,area){
  var h2=detailHash(hash*997+levels*13,area*0.01+7);
  var facade;
  if(levels>=12)facade=hash>0.3?"glass":"concrete";
  else if(levels>=7)facade=hash>0.65?"glass":(hash>0.28?"concrete":"brick");
  else facade=hash>0.62?"brick":(hash>0.3?"concrete":"metal");
  var roof;
  if(levels<=6&&h2>0.92)roof="green";
  else if(facade==="glass")roof=h2>0.5?"metal":"membrane";
  else if(facade==="metal")roof="metal";
  else roof=h2>0.55?"gravel":"membrane";
  return {facade:facade,roof:roof};
}
function tintHex(hex,fam){
  /* perf round-02: scalars + manual rgb() parse; was a regex match
     array and a multiplier array per call (3x per building). */
  var r,g,b,mr=1,mg=1,mb=1;
  if(hex[0]==="#"){
    var n=parseInt(hex.slice(1),16);
    r=(n>>16)&255;g=(n>>8)&255;b=n&255;
  }else{ /* desatHex returns rgb(r,g,b) */
    var c1=hex.indexOf(","),c2=hex.indexOf(",",c1+1);
    r=+hex.slice(4,c1);g=+hex.slice(c1+1,c2);
    b=+hex.slice(c2+1,hex.length-1);
  }
  if(fam.roof==="green"){mr=0.62;mg=0.9;mb=0.66;}
  else if(fam.facade==="glass"){mr=0.8;mg=0.94;mb=1.14;}
  else if(fam.facade==="brick"){mr=1.16;mg=0.92;mb=0.76;}
  else if(fam.facade==="metal"){mr=0.9;mg=1.0;mb=1.06;}
  function cl(v){return Math.max(0,Math.min(255,Math.round(v)));}
  return "rgb("+cl(r*mr)+","+cl(g*mg)+","+cl(b*mb)+")";
}
function facadeLit(nx,ny){
  /* sun from the south-east (world: +x east, +y north) */
  var dot=nx*0.52-ny*0.86;
  return Math.max(0,Math.min(1,(dot+0.35)/1.2));
}
/* perf round-02: base table + scratch entry hoisted; facadeColour
   runs per building edge and allocated both per call. */
var FACADE_BASE={glass:[60,82,106],brick:[124,87,70],
  concrete:[112,116,124],metal:[94,108,120]};
var facadeScratch={family:null,hash:0,glass:false};
function facadeColourFor(family,hash,nx,ny){
  facadeScratch.family=family;facadeScratch.hash=hash;
  facadeScratch.glass=family==="glass";
  return facadeColour(facadeScratch,nx,ny);
}
function facadeColour(en,nx,ny){
  var lit=facadeLit(nx,ny);
  var fam=en.family||(en.glass?"glass":
    (en.hash>0.66?"brick":(en.hash>0.33?"concrete":"metal")));
  var base=FACADE_BASE[fam];
  var fp=currentTheme&&currentTheme.facadePalette;
  if(fp&&fp.length&&fam!=="glass"){
    base=fp[Math.floor((en.hash===undefined?0.5:en.hash)*fp.length)%fp.length];
    if(typeof base==="string"){ /* London palette is hex strings */
      var bn=parseInt(base.slice(1),16);
      base=[(bn>>16)&255,(bn>>8)&255,bn&255];
    }
  }
  /* R3 P0-2: compressed shade range. Shadow walls lift to a readable
     blue-grey (never a black void), lit walls stop short of cream
     (the checkerboard terrace read). Darker-world pass: the whole
     facade drops to 0.68 so lit cream (Paris) sits under the
     headlight pool instead of competing with it; caps keep any
     wall from blowing back out to cream. */
  var shade=(fam==="glass"?0.55+0.62*lit:0.62+0.68*lit)*
    (0.9+((en.hash===undefined?0.5:en.hash))*0.2)*0.68; /* R6 P2-4: per-building facade tone; R5 shadow lift kept */
  var warmCity=currentTheme&&(currentTheme.id==="delhi"||
    currentTheme.id==="bengaluru"||
    currentTheme.id==="chennai"||
    currentTheme.id==="lasvegas"||
    currentTheme.id==="london"||
    currentTheme.id==="newyork"||
    currentTheme.id==="tokyo"||
    currentTheme.id==="paris");
  var r=base[0]*shade+lit*lit*20,
      g=base[1]*shade+lit*lit*10,
      b=base[2]*shade+lit*2+(1-lit)*(warmCity?6:22);
  return "rgb("+Math.round(Math.min(192,r))+","+
    Math.round(Math.min(192,g))+","+Math.round(Math.min(198,b))+")";
}
function makeFillerEntry(x,y,w,h,ang,hash,levels,roofFill,roofDark,roofLite){
  var ca=Math.cos(ang),sa=Math.sin(ang);
  var corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(function(sg){
    var lx=sg[0]*w/2,ly=sg[1]*h/2;
    return [x+lx*ca-ly*sa,y+lx*sa+ly*ca];
  });
  var flat=[],edges=[];
  corners.forEach(function(pt){flat.push(pt[0],pt[1]);});
  var fam=buildingFamily(hash,levels,w*h);
  for(var i=0;i<4;i++){
    var a=corners[i],b=corners[(i+1)%4];
    var dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
    var nx=dy/len,ny=-dx/len;
    var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
    if((mx+nx-x)*(mx-x)+(my+ny-y)*(my-y)<0){nx=-nx;ny=-ny;}
    var ed={x1:a[0],y1:a[1],x2:b[0],y2:b[1],nx:nx,ny:ny,len:len};
    ed.colour=facadeColourFor(fam.facade,hash,nx,ny);
    ed.lit=facadeLit(nx,ny);
    edges.push(ed);
  }
  function rgbOf(hex){ /* filler colours arrive as hex or rgb() */
    if(hex[0]==="#")return hex;
    var m=hex.match(/\d+/g);
    return "#"+m.slice(0,3).map(function(v){
      return ("0"+(+v).toString(16)).slice(-2);}).join("");
  }
  return {flat:flat,cx:x,cy:y,bx0:x-w/2-4,bx1:x+w/2+4,by0:y-h/2-4,
    by1:y+h/2+4,levels:levels,rawLevels:0,hash:hash,edges:edges,
    glass:fam.facade==="glass",family:fam.facade,roofMat:fam.roof,
    flatOnly:false,isFiller:true,w:w,h:h,ang:ang,fade:1,
    area:w*h,cache:null,
    roofFill:tintHex(rgbOf(roofFill),fam),
    roofDark:tintHex(rgbOf(roofDark),fam),
    roofLite:tintHex(rgbOf(roofLite),fam),
    /* Round-03 P1: filler walls floored at 20px like real
       buildings (was ~17px: plain filler roofs read flat) */
    facadePx:Math.max(20,Math.min(facadePxForLevels(levels)*0.95,
      Math.max(20,Math.min(w,h)*EXTRUDE.gameSc*0.62)))};
}
/* Contact-sheet sample: a synthetic entry at the origin painted by
   the exact drawBuildingVector the game uses, at a chosen scale.
   Camera state is saved/restored; nothing here touches the sim. */
function archetypeSampleEntry(id){
  var arch=ARCHETYPE_BY_ID[id]||ARCHETYPE_BY_ID.generic;
  var sm=arch.sample;
  var en=makeFillerEntry(0,0,sm.w,sm.h,0.58,0.37,sm.levels,
    "#5d646c","#3c434c","#7d8794");
  en.isFiller=false;
  stampArchetype(en,arch,0.37);
  return en;
}
function drawArchetypeSample(id,opt){
  var sc=(opt&&opt.sc)||EXTRUDE.gameSc;
  var en=archetypeSampleEntry(id);
  var saved={x:cam.x,y:cam.y,phi:camPhi,zoom:camZoom,
    ox:camOffX,oy:camOffY,bx:camBiasX,by:camBiasY};
  var baseScale=Math.max(H/TUNING.cameraViewHeightM,
    W/TUNING.cameraViewWidthM);
  cam.x=0;cam.y=0;camPhi=0;camZoom=sc/baseScale;
  camOffX=0;camOffY=0;camBiasX=0;camBiasY=0;
  var basePts=[];
  for(var i=0;i+1<en.flat.length;i+=2)
    basePts.push(toScreen(en.flat[i],en.flat[i+1]));
  var shift=extrudeShiftPx(en.facadePx,sc);
  ctx.save();
  ctx.translate(-W/2,-anchorY());
  drawBuildingVector(ctx,en,sc,shift,basePts,2);
  ctx.restore();
  cam.x=saved.x;cam.y=saved.y;camPhi=saved.phi;camZoom=saved.zoom;
  camOffX=saved.ox;camOffY=saved.oy;camBiasX=saved.bx;camBiasY=saved.by;
  return true;
}
function polyPath(g,pts,dx,dy){
  g.beginPath();
  pts.forEach(function(pt,i){
    if(i===0)g.moveTo(pt[0]+dx,pt[1]+dy);
    else g.lineTo(pt[0]+dx,pt[1]+dy);
  });
  g.closePath();
}
function insetPts(pts,cx,cy,frac,dx,dy){
  return pts.map(function(pt){
    return [pt[0]+(cx-pt[0])*frac+(dx||0),
            pt[1]+(cy-pt[1])*frac+(dy||0)];
  });
}
/* ---- Archetype facade/roof painters (loop 4) ----
   All paint is seeded by building centre + edge index and drawn in
   facade pane coordinates (wf along the edge, wt base->roof) plus
   a screen-space outward offset for protrusions (awning, blade,
   canopy, marquee, balcony). The outward vector is the facade's
   world normal rotated by camPhi, so protrusions rotate rigidly
   with the building through turns and never swim; the composite
   cache blits them like the rest of the building, inside the
   road-corridor clip. F is the per-facade paint context. */
function quadFill(g,pts,fill){
  g.beginPath();
  pts.forEach(function(p,i){
    if(i===0)g.moveTo(p[0],p[1]);else g.lineTo(p[0],p[1]);});
  g.closePath();g.fillStyle=fill;g.fill();
}
function dropVec(F,px){ /* projection-vertical drop, fixed px */
  var m=F.shiftMag||1;
  return [-F.shift[0]/m*px,-F.shift[1]/m*px];
}
function paneOut(F,wf,wt,depthPx){
  var p=F.pane(wf,wt);
  return [p[0]+F.out[0]*depthPx,p[1]+F.out[1]*depthPx];
}
function paintAwning(F){
  var g=F.g,u=F.u,depth=7*u;
  var segs=Math.max(2,Math.min(6,Math.floor(F.ed.len/9)));
  for(var i=0;i<segs;i++){
    var sh=detailHash(F.en.cx+F.ei*43+i*19,F.en.cy-i*31);
    if(sh<0.16)continue; /* a bay without an awning breaks the row */
    var wf0=i/segs+0.015,wf1=(i+1)/segs-0.015;
    var stripes=4;
    for(var s=0;s<stripes;s++){
      var sf0=wf0+(wf1-wf0)*s/stripes,sf1=wf0+(wf1-wf0)*(s+1)/stripes;
      quadFill(g,[F.pane(sf0,F.bandT),F.pane(sf1,F.bandT),
        paneOut(F,sf1,F.bandT*0.42,depth),
        paneOut(F,sf0,F.bandT*0.42,depth)],
        s%2?"rgba(238,232,216,.85)":F.accent+"d9");
    }
    /* valance: hanging front edge + shadow under the slope */
    quadFill(g,[paneOut(F,wf0,F.bandT*0.42,depth),
      paneOut(F,wf1,F.bandT*0.42,depth),
      paneOut(F,wf1,F.bandT*0.42,depth).map(function(v,vi){
        return v+dropVec(F,3.2*F.u)[vi];}),
      paneOut(F,wf0,F.bandT*0.42,depth).map(function(v,vi){
        return v+dropVec(F,3.2*F.u)[vi];})],
      "rgba(10,14,20,.55)");
    g.strokeStyle="rgba(255,240,210,.5)";g.lineWidth=1.1*u;
    g.beginPath();
    var v0=paneOut(F,wf0,F.bandT*0.42,depth),
        v1=paneOut(F,wf1,F.bandT*0.42,depth);
    g.moveTo(v0[0],v0[1]);g.lineTo(v1[0],v1[1]);g.stroke();
  }
}
function paintBladeSign(F,glyph,fill){
  var g=F.g,u=F.u;
  var side=detailHash(F.en.cx*2.3,F.en.cy*1.9)>0.5?0.18:0.82;
  var t0=Math.min(0.72,F.bandT+0.12),t1=Math.min(0.98,t0+0.42);
  var depth=15*u;
  var inner0=F.pane(side,t0),inner1=F.pane(side,t1);
  var outer0=paneOut(F,side,t0,depth),outer1=paneOut(F,side,t1,depth);
  /* support struts back to the facade */
  g.strokeStyle="rgba(12,16,22,.9)";g.lineWidth=1.6*u;g.beginPath();
  g.moveTo(inner0[0],inner0[1]);g.lineTo(outer0[0],outer0[1]);
  g.moveTo(inner1[0],inner1[1]);g.lineTo(outer1[0],outer1[1]);
  g.stroke();
  quadFill(g,[inner0,outer0,outer1,inner1],fill||F.accent);
  g.strokeStyle="rgba(255,246,225,.85)";g.lineWidth=1.2*u;
  g.beginPath();
  g.moveTo(outer0[0],outer0[1]);g.lineTo(outer1[0],outer1[1]);g.stroke();
  /* glyph centred on the fin: letter/shape only, never a brand */
  var cxp=(inner0[0]+outer1[0])/2,cyp=(inner0[1]+outer1[1])/2;
  g.fillStyle="rgba(255,250,235,.95)";
  g.strokeStyle="rgba(255,250,235,.95)";
  if(glyph==="P"||glyph==="H"){
    g.save();g.translate(cxp,cyp);
    g.rotate(Math.atan2(F.out[1],F.out[0])+Math.PI/2);
    g.font="900 "+Math.round(13*u)+"px system-ui";
    g.textAlign="center";g.textBaseline="middle";
    g.fillText(glyph,0,0);g.restore();
  }else if(glyph==="star"){
    g.beginPath();
    for(var i=0;i<10;i++){
      var ang=-Math.PI/2+i*Math.PI/5,rad=(i%2?2.2:5)*u;
      var px=cxp+Math.cos(ang)*rad,py=cyp+Math.sin(ang)*rad;
      if(i===0)g.moveTo(px,py);else g.lineTo(px,py);
    }
    g.closePath();g.fill();
  }else{ /* circle */
    g.beginPath();g.arc(cxp,cyp,4.2*u,0,7);g.fill();
  }
  /* small glow pool on the facade behind the fin, rationed */
  g.fillStyle="rgba(255,214,140,.13)";
  g.beginPath();g.arc(inner0[0],(inner0[1]+inner1[1])/2,9*u,0,7);
  g.fill();
}
function paintPodium(F){
  var g=F.g,u=F.u;
  /* podium cornice: strong lit line + shadow under it at band top */
  g.strokeStyle="rgba(255,238,205,.75)";g.lineWidth=2.4*u;
  g.beginPath();
  var p0=F.pane(0,F.bandT),p1=F.pane(1,F.bandT);
  g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]);g.stroke();
  g.strokeStyle="rgba(4,7,13,.55)";g.lineWidth=2*u;g.beginPath();
  var q0=F.pane(0,F.bandT-0.035),q1=F.pane(1,F.bandT-0.035);
  g.moveTo(q0[0],q0[1]);g.lineTo(q1[0],q1[1]);g.stroke();
  /* podium columns between shopfronts */
  var cols=Math.max(3,Math.min(9,Math.floor(F.ed.len/8)));
  g.strokeStyle="rgba(226,236,248,.4)";g.lineWidth=2.2*u;g.beginPath();
  for(var i=1;i<cols;i++){
    var c0=F.pane(i/cols,0),c1=F.pane(i/cols,F.bandT);
    g.moveTo(c0[0],c0[1]);g.lineTo(c1[0],c1[1]);
  }
  g.stroke();
}
function paintParkingFacade(F){
  var g=F.g,u=F.u,rows=F.rows;
  /* open decks: dark void band per floor, lit slab edge, columns,
     seeded parked-car silhouettes inside the void */
  for(var r=0;r<rows;r++){
    var t0=r/rows,t1=(r+1)/rows;
    if(t1<F.bandT)continue;
    var v0=Math.max(t0,F.bandT)+0.16/rows,v1=t1-0.1/rows;
    quadFill(g,[F.pane(0.01,v0),F.pane(0.99,v0),
      F.pane(0.99,v1),F.pane(0.01,v1)],"rgba(5,8,13,.82)");
    g.strokeStyle="rgba(214,228,244,.65)";g.lineWidth=1.8*u;
    g.beginPath();
    var s0=F.pane(0,t1-0.06/rows),s1=F.pane(1,t1-0.06/rows);
    g.moveTo(s0[0],s0[1]);g.lineTo(s1[0],s1[1]);g.stroke();
    var bays=Math.max(3,Math.min(10,Math.floor(F.ed.len/7)));
    for(var b=0;b<bays;b++){
      var ch=detailHash(F.en.cx+b*23+r*41,F.en.cy-b*17-r*29);
      if(ch<0.45)continue;
      var wf0=(b+0.14)/bays,wf1=(b+0.86)/bays;
      quadFill(g,[F.pane(wf0,v0+0.12/rows),F.pane(wf1,v0+0.12/rows),
        F.pane(wf1,v1-0.08/rows),F.pane(wf0,v1-0.08/rows)],
        ["rgba(120,134,150,.85)","rgba(140,90,76,.85)",
         "rgba(84,102,128,.85)","rgba(168,174,182,.85)"][b%4]);
    }
    g.strokeStyle="rgba(200,216,236,.4)";g.lineWidth=1.6*u;
    g.beginPath();
    for(var c=1;c<bays;c++){
      var c0=F.pane(c/bays,v0),c1=F.pane(c/bays,v1);
      g.moveTo(c0[0],c0[1]);g.lineTo(c1[0],c1[1]);
    }
    g.stroke();
  }
  if(!F.isPrimary)return;
  /* ramp: diagonal slab climbing one bay run on the primary face */
  var rt0=F.bandT+0.04,rt1=Math.min(0.96,rt0+2.1/rows);
  quadFill(g,[F.pane(0.56,rt0),F.pane(0.97,rt1),
    F.pane(0.97,rt1-0.09),F.pane(0.56,rt0-0.09)],
    "rgba(148,164,184,.9)");
  g.strokeStyle="rgba(250,204,21,.75)";g.lineWidth=1.4*u;
  g.beginPath();
  var r0=F.pane(0.56,rt0-0.045),r1=F.pane(0.97,rt1-0.045);
  g.moveTo(r0[0],r0[1]);g.lineTo(r1[0],r1[1]);g.stroke();
  /* entry throat: dark opening + clearance bar at the base */
  quadFill(g,[F.pane(0.4,0),F.pane(0.62,0),
    F.pane(0.62,F.bandT*0.92),F.pane(0.4,F.bandT*0.92)],
    "rgba(3,5,9,.94)");
  g.strokeStyle="rgba(250,204,21,.85)";g.lineWidth=2*u;g.beginPath();
  var e0=F.pane(0.4,F.bandT*0.92),e1=F.pane(0.62,F.bandT*0.92);
  g.moveTo(e0[0],e0[1]);g.lineTo(e1[0],e1[1]);g.stroke();
  paintBladeSign(F,"P","#14509e");
}
function paintPioneerExtras(F){
  var g=F.g,u=F.u;
  /* cornice: dentil ticks under a lit cap at the roofline */
  g.strokeStyle="rgba(255,230,195,.8)";g.lineWidth=2.6*u;g.beginPath();
  var p0=F.pane(0,0.985),p1=F.pane(1,0.985);
  g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]);g.stroke();
  var dentils=Math.max(6,Math.min(26,Math.floor(F.ed.len/2.2)));
  g.strokeStyle="rgba(20,12,8,.65)";g.lineWidth=1.4*u;g.beginPath();
  for(var i=0;i<=dentils;i++){
    var d0=F.pane(i/dentils,0.93),d1=F.pane(i/dentils,0.985);
    g.moveTo(d0[0],d0[1]);g.lineTo(d1[0],d1[1]);
  }
  g.stroke();
  if(!F.isPrimary||F.rows<3)return;
  /* fire escape: landings + zigzag stairs down the primary face */
  var wf=detailHash(F.en.cx*1.3,F.en.cy*2.1)>0.5?0.24:0.68;
  var ww=0.17;
  g.strokeStyle="rgba(196,212,228,.88)";g.lineWidth=1.9*u;
  for(var r=1;r<F.rows;r++){
    var t=r/F.rows;
    if(t<F.bandT+0.05)continue;
    var l0=paneOut(F,wf,t,4.5*u),l1=paneOut(F,wf+ww,t,4.5*u);
    g.beginPath();g.moveTo(l0[0],l0[1]);g.lineTo(l1[0],l1[1]);g.stroke();
    g.lineWidth=1.1*u;g.beginPath();
    for(var b=0;b<=5;b++){
      var bp=paneOut(F,wf+ww*b/5,t,4.5*u);
      g.moveTo(bp[0],bp[1]);
      g.lineTo(bp[0]-F.shift[0]*0.07,bp[1]-F.shift[1]*0.07);
    }
    g.stroke();g.lineWidth=1.7*u;
    if(r<F.rows-1){
      var up=(r+1)/F.rows;
      var sA=paneOut(F,r%2?wf:wf+ww,t,4.5*u);
      var sB=paneOut(F,r%2?wf+ww:wf,up,4.5*u);
      g.beginPath();g.moveTo(sA[0],sA[1]);g.lineTo(sB[0],sB[1]);
      g.stroke();
    }
  }
}
function paintBalconies(F){
  var g=F.g,u=F.u;
  for(var r=0;r<F.rows;r++){
    var t=(r+0.16)/F.rows;
    if(t<F.bandT+0.03)continue;
    for(var c=0;c<F.cols;c++){
      var sh=detailHash(F.en.cx+c*29+r*13,F.en.cy-c*7-r*37);
      if(sh<0.62)continue;
      var wf0=(c+0.08)/F.cols,wf1=(c+0.92)/F.cols;
      var depth=5*u;
      /* slab top + front rail, offset off the facade plane */
      quadFill(g,[F.pane(wf0,t),F.pane(wf1,t),
        paneOut(F,wf1,t,depth),paneOut(F,wf0,t,depth)],
        "rgba(122,136,152,.85)");
      g.strokeStyle="rgba(16,22,30,.85)";g.lineWidth=1.3*u;
      g.beginPath();
      var r0=paneOut(F,wf0,t,depth),r1=paneOut(F,wf1,t,depth);
      g.moveTo(r0[0],r0[1]);g.lineTo(r1[0],r1[1]);
      for(var b=1;b<4;b++){
        var bp=paneOut(F,wf0+(wf1-wf0)*b/4,t,depth);
        g.moveTo(bp[0],bp[1]);
        g.lineTo(bp[0]+F.shift[0]*0.055,bp[1]+F.shift[1]*0.055);
      }
      g.stroke();
      if(sh>0.97){ /* planter dot on a few balconies */
        var pp=paneOut(F,(wf0+wf1)/2,t,depth*0.6);
        g.fillStyle="rgba(52,110,64,.95)";g.beginPath();
        g.arc(pp[0],pp[1],2.4*u,0,7);g.fill();
      }
    }
  }
}
function paintHotelCanopy(F){
  var g=F.g,u=F.u;
  if(!F.isPrimary)return;
  var depth=14*u,wf0=0.3,wf1=0.7;
  /* porte-cochere: flat canopy slab off the lobby, warm underside */
  quadFill(g,[F.pane(wf0,F.bandT),F.pane(wf1,F.bandT),
    paneOut(F,wf1,F.bandT*0.72,depth),paneOut(F,wf0,F.bandT*0.72,depth)],
    F.accent);
  quadFill(g,[paneOut(F,wf0,F.bandT*0.72,depth),
    paneOut(F,wf1,F.bandT*0.72,depth),
    paneOut(F,wf1,F.bandT*0.72,depth).map(function(v,vi){
      return v+dropVec(F,4*F.u)[vi];}),
    paneOut(F,wf0,F.bandT*0.72,depth).map(function(v,vi){
      return v+dropVec(F,4*F.u)[vi];})],
    "rgba(255,196,110,.85)");
  /* columns at the canopy corners + lit lobby glass behind */
  g.strokeStyle="rgba(230,238,248,.8)";g.lineWidth=2*u;g.beginPath();
  [wf0+0.02,wf1-0.02].forEach(function(wf){
    var top=paneOut(F,wf,F.bandT*0.72,depth);
    var bot=paneOut(F,wf,0,depth);
    g.moveTo(top[0],top[1]);g.lineTo(bot[0],bot[1]);
  });
  g.stroke();
  quadFill(g,[F.pane(wf0+0.03,0.01),F.pane(wf1-0.03,0.01),
    F.pane(wf1-0.03,F.bandT*0.9),F.pane(wf0+0.03,F.bandT*0.9)],
    "rgba(255,205,130,.5)");
  paintBladeSign(F,"H");
}
function paintTheatreMarquee(F){
  var g=F.g,u=F.u;
  if(!F.isPrimary)return;
  var depth=12*u,wf0=0.18,wf1=0.82;
  /* marquee box over the entry: sloped top, lit face, bulb rows */
  quadFill(g,[F.pane(wf0,F.bandT+0.1),F.pane(wf1,F.bandT+0.1),
    paneOut(F,wf1,F.bandT,depth),paneOut(F,wf0,F.bandT,depth)],
    F.accent);
  var face0=paneOut(F,wf0,F.bandT,depth),face1=paneOut(F,wf1,F.bandT,depth);
  var dv=dropVec(F,12*u);
  quadFill(g,[face0,face1,
    [face1[0]+dv[0],face1[1]+dv[1]],
    [face0[0]+dv[0],face0[1]+dv[1]]],
    "rgba(255,244,214,.94)");
  var bulbs=Math.max(6,Math.min(16,Math.floor(F.ed.len/3.4)));
  g.fillStyle="rgba(255,176,66,.95)";
  for(var i=0;i<=bulbs;i++){
    var f=i/bulbs;
    var bx=face0[0]+(face1[0]-face0[0])*f,
        by=face0[1]+(face1[1]-face0[1])*f;
    g.beginPath();g.arc(bx,by,1.7*u,0,7);g.fill();
    g.beginPath();
    g.arc(bx+dv[0],by+dv[1],1.7*u,0,7);g.fill();
  }
  g.strokeStyle="rgba(60,30,20,.75)";g.lineWidth=2.4*u;g.beginPath();
  [0.3,0.5,0.7].forEach(function(f){
    var bx=face0[0]+(face1[0]-face0[0])*f+dv[0]*0.5;
    var by=face0[1]+(face1[1]-face0[1])*f+dv[1]*0.5;
    var ex=face0[0]+(face1[0]-face0[0])*(f+0.13)+dv[0]*0.5;
    var ey=face0[1]+(face1[1]-face0[1])*(f+0.13)+dv[1]*0.5;
    g.moveTo(bx,by);g.lineTo(ex,ey);
  });
  g.stroke();
  /* poster cases flanking the entry, lit rectangles, no artwork */
  [0.06,0.86].forEach(function(wf,pi){
    quadFill(g,[F.pane(wf,0.02),F.pane(wf+0.08,0.02),
      F.pane(wf+0.08,F.bandT*0.86),F.pane(wf,F.bandT*0.86)],
      pi?"rgba(170,220,255,.55)":"rgba(255,198,112,.55)");
    g.strokeStyle="rgba(255,246,225,.7)";g.lineWidth=1.2*u;
    g.beginPath();
    var a=F.pane(wf,0.02),b=F.pane(wf+0.08,F.bandT*0.86);
    g.rect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),
      Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));g.stroke();
  });
  paintBladeSign(F,"star");
}
function paintConstructionFacade(F){
  var g=F.g,u=F.u;
  /* hoarding at the base: panel seams + diagonal brace + stripe */
  quadFill(g,[F.pane(0,0),F.pane(1,0),F.pane(1,F.bandT),
    F.pane(0,F.bandT)],"rgba(70,84,98,.96)");
  var panels=Math.max(3,Math.min(10,Math.floor(F.ed.len/7)));
  g.strokeStyle="rgba(16,22,30,.7)";g.lineWidth=1.3*u;g.beginPath();
  for(var i=1;i<panels;i++){
    var p0=F.pane(i/panels,0),p1=F.pane(i/panels,F.bandT);
    g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]);
  }
  g.stroke();
  g.strokeStyle="rgba(250,204,21,.8)";g.lineWidth=2.2*u;g.beginPath();
  var s0=F.pane(0,F.bandT*0.88),s1=F.pane(1,F.bandT*0.88);
  g.moveTo(s0[0],s0[1]);g.lineTo(s1[0],s1[1]);g.stroke();
  /* unfinished upper floors: safety netting tint + plate edges +
     column stubs above the top plate */
  var netT=0.62;
  quadFill(g,[F.pane(0,netT),F.pane(1,netT),F.pane(1,1),F.pane(0,1)],
    "rgba(217,119,6,.2)");
  g.strokeStyle="rgba(226,236,248,.75)";g.lineWidth=2*u;g.beginPath();
  for(var r=Math.ceil(netT*F.rows);r<=F.rows;r++){
    var t=Math.min(1,r/F.rows);
    var a=F.pane(0,t),b=F.pane(1,t);
    g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);
  }
  g.stroke();
  g.strokeStyle="rgba(200,216,236,.65)";g.lineWidth=1.8*u;g.beginPath();
  for(var c=0;c<=F.cols;c+=2){
    var c0=F.pane(c/F.cols,netT),c1=F.pane(c/F.cols,1.04);
    g.moveTo(c0[0],c0[1]);g.lineTo(c1[0],c1[1]);
  }
  g.stroke();
}
function paintServiceFacade(F){
  var g=F.g,u=F.u;
  /* roller loading doors with shutter slats */
  var doors=Math.max(1,Math.min(3,Math.floor(F.ed.len/13)));
  for(var i=0;i<doors;i++){
    var wf0=(i+0.18)/doors,wf1=(i+0.72)/doors;
    quadFill(g,[F.pane(wf0,0),F.pane(wf1,0),
      F.pane(wf1,F.bandT*0.94),F.pane(wf0,F.bandT*0.94)],
      "rgba(96,110,126,.95)");
    g.strokeStyle="rgba(14,20,28,.65)";g.lineWidth=1.1*u;g.beginPath();
    for(var s=1;s<5;s++){
      var t=F.bandT*0.94*s/5;
      var a=F.pane(wf0,t),b=F.pane(wf1,t);
      g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);
    }
    g.stroke();
  }
  /* dumpsters against the wall + wall-light dots above them */
  var bins=Math.max(1,Math.min(3,Math.floor(F.ed.len/15)));
  for(var b2=0;b2<bins;b2++){
    var sh=detailHash(F.en.cx+b2*31+F.ei,F.en.cy-b2*19);
    var wf=0.12+0.76*(b2+sh*0.5)/bins;
    var depth=8*u;
    quadFill(g,[F.pane(wf-0.045,0.02),F.pane(wf+0.045,0.02),
      paneOut(F,wf+0.045,0.02,depth),paneOut(F,wf-0.045,0.02,depth)],
      "rgba(38,84,52,.97)");
    quadFill(g,[paneOut(F,wf-0.045,0.02,depth),
      paneOut(F,wf+0.045,0.02,depth),
      paneOut(F,wf+0.045,0.02,depth).map(function(v,vi){
        return v+dropVec(F,3.6*F.u)[vi];}),
      paneOut(F,wf-0.045,0.02,depth).map(function(v,vi){
        return v+dropVec(F,3.6*F.u)[vi];})],
      "rgba(24,54,34,.97)");
    var lamp=F.pane(wf,F.bandT*1.25);
    g.fillStyle="rgba(255,220,160,.9)";g.beginPath();
    g.arc(lamp[0],lamp[1],1.8*u,0,7);g.fill();
    g.fillStyle="rgba(255,214,140,.14)";g.beginPath();
    g.arc(lamp[0],lamp[1],6*u,0,7);g.fill();
  }
}
function paintArchRhythm(F){
  /* colonnade arches: repeated arch openings along the band,
     the CP/Lutyens read at mid-zoom where windows are sub-pixel */
  var g=F.g,u=F.u;
  var bays=Math.max(3,Math.min(10,Math.floor(F.ed.len/6)));
  for(var i=0;i<bays;i++){
    var wf0=(i+0.16)/bays,wf1=(i+0.84)/bays;
    var t0=F.bandT*0.08,t1=Math.min(0.96,F.bandT*1.55);
    quadFill(g,[F.pane(wf0,t0),F.pane(wf1,t0),
      F.pane(wf1,t1),F.pane(wf0,t1)],"rgba(24,18,12,.72)");
    var top=F.pane((wf0+wf1)/2,t1);
    g.fillStyle="rgba(24,18,12,.72)";
    g.beginPath();
    g.arc(top[0],top[1],Math.max(1.6,(wf1-wf0)*F.ed.len*F.sc*0.32),
      0,7);g.fill();
    g.strokeStyle="rgba(255,240,210,.55)";g.lineWidth=1.2*u;
    g.beginPath();
    var a0=F.pane(wf0,t0),a1=F.pane(wf0,t1),a2=F.pane(wf1,t1),
        a3=F.pane(wf1,t0);
    g.moveTo(a0[0],a0[1]);g.lineTo(a1[0],a1[1]);
    g.lineTo(a2[0],a2[1]);g.lineTo(a3[0],a3[1]);g.stroke();
  }
}
function paintArchetypeFacade(F){
  var feat=F.arch.features;
  if(!F.bandT)F.bandT=Math.min(0.42,(feat.bandPx||7.5)/F.shiftMag);
  /* filler fabric is background: no blade/marquee/canopy/P signs,
     awnings rationed so distant blocks never stripe-confetti */
  if(F.en.isFiller){
    if(feat.arch)paintArchRhythm(F);
    if(feat.awning&&detailHash(F.en.cx*1.9,F.en.cy*1.4)<
       ((F.arch.city==="delhi"||F.arch.city==="bengaluru"||
        F.arch.city==="chennai"||F.arch.city==="lasvegas"||
        F.arch.city==="london"||F.arch.city==="newyork"||
        F.arch.city==="tokyo"||
        F.arch.city==="paris"||
        F.arch.city==="sydney"||F.arch.city==="dubai")?
        0.12:0.3))
      paintAwning(F); /* filler: awning confetti rationed */
    if(feat.loading)paintServiceFacade(F);
    if(feat.cornice)paintPioneerExtras(F);
    return;
  }
  if(feat.arch&&(F.arch.city==="delhi"||
     F.arch.city==="bengaluru"||
     F.arch.city==="chennai"||
     F.arch.city==="lasvegas"||
     F.arch.city==="london"||
     F.arch.city==="newyork"||
     F.arch.city==="tokyo"||
        F.arch.city==="paris"))paintArchRhythm(F);
  if(feat.decks)paintParkingFacade(F);
  if(feat.podium)paintPodium(F);
  if(feat.cornice||feat.fireEscape)paintPioneerExtras(F);
  if(feat.balcony)paintBalconies(F);
  if(feat.canopy)paintHotelCanopy(F);
  if(feat.marquee)paintTheatreMarquee(F);
  if(feat.hoarding)paintConstructionFacade(F);
  if(feat.loading)paintServiceFacade(F);
  if(feat.awning&&(feat.awning>=1||
      detailHash(F.en.cx*1.9,F.en.cy*1.4)<feat.awning))
    paintAwning(F);
  if(feat.blade&&F.isPrimary&&!feat.canopy&&!feat.marquee)
    paintBladeSign(F,"circle");
}
/* Parking roof deck: stall rows + circulation arrows + ramp slab,
   painted in the world frame inside the roof clip. */
function paintParkingRoof(g,en,roofCx,roofCy,bwPx,bhPx){
  g.save();g.translate(roofCx,roofCy);
  g.rotate(camPhi-((currentMap&&currentMap.buildingAngle)||0));
  var w=bwPx*1.02,h=bhPx*1.02;
  g.fillStyle="rgba(52,60,70,.98)";g.fillRect(-w/2,-h/2,w,h);
  g.strokeStyle="rgba(230,238,248,.4)";g.lineWidth=1.3;
  var stalls=Math.max(4,Math.min(14,Math.floor(w/17)));
  g.beginPath();
  for(var i=0;i<=stalls;i++){
    var x=-w/2+4+i*(w-8)/stalls;
    g.moveTo(x,-h/2+3);g.lineTo(x,-h/2+h*0.3);
    g.moveTo(x,h/2-3);g.lineTo(x,h/2-h*0.3);
  }
  g.stroke();
  for(var c=0;c<stalls;c++){
    var ch=detailHash(en.cx+c*27,en.cy-c*13);
    if(ch<0.42)continue;
    var cw=(w-8)/stalls-4,top=ch>0.7;
    g.fillStyle=PARK_CAR_COLS[c%4];
    g.fillRect(-w/2+4+(c+0.5)*(w-8)/stalls-cw/2,
      top?-h/2+5:h/2-h*0.3+2,cw,h*0.24);
  }
  /* circulation arrows along the centre aisle */
  g.fillStyle="rgba(250,204,21,.65)";
  [-0.28,0,0.28].forEach(function(f){
    var ax=f*w;
    g.beginPath();
    g.moveTo(ax-9,-4);g.lineTo(ax+3,-4);g.lineTo(ax+3,-9);
    g.lineTo(ax+13,0);g.lineTo(ax+3,9);g.lineTo(ax+3,4);
    g.lineTo(ax-9,4);g.closePath();g.fill();
  });
  /* ramp slab down to the deck below, hatched edge */
  g.fillStyle="rgba(30,38,48,.95)";
  g.fillRect(w*0.18,-h*0.16,w*0.26,h*0.32);
  g.strokeStyle="rgba(250,204,21,.7)";g.lineWidth=1.6;
  g.strokeRect(w*0.18,-h*0.16,w*0.26,h*0.32);
  g.restore();
}
/* Construction roof: floor plate grid + core + material stacks,
   then the tower crane (mast extruded along the lean axis, jib in
   plan across the roof, counter-jib, trolley load, beacon). The
   jib stays inside the roof bbox so it never crosses a road. */
function paintConstructionRoof(g,en,roofCx,roofCy,bwPx,bhPx){
  g.save();g.translate(roofCx,roofCy);
  g.rotate(camPhi-((currentMap&&currentMap.buildingAngle)||0));
  var w=bwPx*0.94,h=bhPx*0.94;
  g.fillStyle="rgba(96,104,114,.96)";g.fillRect(-w/2,-h/2,w,h);
  g.strokeStyle="rgba(20,28,38,.55)";g.lineWidth=1.2;g.beginPath();
  for(var x=-w/2;x<=w/2;x+=Math.max(13,w/7)){
    g.moveTo(x,-h/2);g.lineTo(x,h/2);}
  for(var y=-h/2;y<=h/2;y+=Math.max(13,h/6)){
    g.moveTo(-w/2,y);g.lineTo(w/2,y);}
  g.stroke();
  g.fillStyle="rgba(70,80,94,.98)"; /* lift/stair core */
  g.fillRect(-w*0.14,-h*0.16,w*0.28,h*0.32);
  g.strokeStyle="rgba(226,236,248,.4)";
  g.strokeRect(-w*0.14,-h*0.16,w*0.28,h*0.32);
  for(var i=0;i<4;i++){ /* rebar/material stacks */
    var sh=detailHash(en.cx+i*37,en.cy-i*23);
    g.fillStyle=i%2?"rgba(146,96,58,.95)":"rgba(120,134,150,.95)";
    g.fillRect((sh-0.5)*w*0.78,(detailHash(i,en.cy)-0.5)*h*0.78,
      13+sh*12,7+sh*6);
  }
  g.restore();
}
function paintCrane(g,en,roofCx,roofCy,bwPx,bhPx,shift){
  var seed=detailHash(en.cx*2.7+9,en.cy*2.2-4);
  var ang=seed*Math.PI; /* jib bearing in world plan */
  var jibLen=Math.min(bwPx,bhPx)*0.8;
  var mastH=38; /* px along the lean (projection vertical) */
  var lean=worldDirToScreenPx(EXTRUDE.leanXR,1,mastH);
  var base=[roofCx+(seed-0.5)*bwPx*0.18,roofCy+(0.5-seed)*bhPx*0.18];
  var top=[base[0]+lean[0],base[1]+lean[1]];
  function plan(dx,dy){ /* world-plan offset -> screen */
    var c=Math.cos(camPhi),s=Math.sin(camPhi);
    return [dx*c-dy*s,dx*s+dy*c];
  }
  var jibDir=plan(Math.cos(ang),Math.sin(ang));
  var tip=[top[0]+jibDir[0]*jibLen,top[1]+jibDir[1]*jibLen];
  var counter=[top[0]-jibDir[0]*jibLen*0.42,
               top[1]-jibDir[1]*jibLen*0.42];
  var shadowOff=worldDirToScreenPx(0.78,-0.62,16);
  /* jib shadow on the plate, then mast lattice, then jib */
  g.strokeStyle="rgba(4,7,13,.4)";g.lineWidth=3;g.beginPath();
  g.moveTo(counter[0]+shadowOff[0],counter[1]+shadowOff[1]);
  g.lineTo(tip[0]+shadowOff[0],tip[1]+shadowOff[1]);g.stroke();
  g.strokeStyle="rgba(217,119,6,.95)";g.lineWidth=2.4;g.beginPath();
  g.moveTo(base[0]-4,base[1]);g.lineTo(top[0]-3,top[1]);
  g.moveTo(base[0]+4,base[1]);g.lineTo(top[0]+3,top[1]);g.stroke();
  g.lineWidth=1.1;g.beginPath();
  for(var i=1;i<6;i++){
    var f=i/6;
    var mx=base[0]+lean[0]*f,my=base[1]+lean[1]*f;
    g.moveTo(mx-4+ f,my);g.lineTo(mx+4-f,my);
  }
  g.stroke();
  g.strokeStyle="rgba(245,158,11,.98)";g.lineWidth=3.6;g.beginPath();
  g.moveTo(counter[0],counter[1]);g.lineTo(tip[0],tip[1]);g.stroke();
  /* tie bars from mast apex to jib tip / counter-jib */
  var apex=[top[0]+lean[0]*0.34,top[1]+lean[1]*0.34];
  g.strokeStyle="rgba(245,158,11,.8)";g.lineWidth=1.3;g.beginPath();
  g.moveTo(top[0],top[1]);g.lineTo(apex[0],apex[1]);
  g.moveTo(apex[0],apex[1]);g.lineTo(tip[0],tip[1]);
  g.moveTo(apex[0],apex[1]);g.lineTo(counter[0],counter[1]);
  g.stroke();
  /* counterweight block + trolley load hanging off the jib */
  g.fillStyle="rgba(60,70,84,.98)";
  g.fillRect(counter[0]-5,counter[1]-5,10,10);
  var trolley=[top[0]+jibDir[0]*jibLen*0.68,
               top[1]+jibDir[1]*jibLen*0.68];
  var drop=worldDirToScreenPx(EXTRUDE.leanXR,1,-17);
  g.strokeStyle="rgba(226,236,248,.75)";g.lineWidth=1.2;g.beginPath();
  g.moveTo(trolley[0],trolley[1]);
  g.lineTo(trolley[0]+drop[0],trolley[1]+drop[1]);g.stroke();
  g.fillStyle="rgba(146,96,58,.98)";
  g.fillRect(trolley[0]+drop[0]-7,trolley[1]+drop[1]-4,14,8);
  g.fillStyle="rgba(255,90,80,.95)";g.beginPath();
  g.arc(apex[0],apex[1],2.2,0,7);g.fill();
}
function drawBuildingVector(g,en,sc,shift,basePts,detail){
  var shiftMag=Math.hypot(shift[0],shift[1]);
  var rcx=0,rcy=0;
  basePts.forEach(function(pt){rcx+=pt[0];rcy+=pt[1];});
  rcx/=basePts.length;rcy/=basePts.length;
  var fam=en.family||"concrete",roofMat=en.roofMat||"membrane";
  if(!en.flatOnly&&shiftMag>2){
    /* R3 P0-3: cast shadow length + softness scale with facade
       height (two-step penumbra), so tall reads tall even where
       the facade itself is a thin strip. */
    /* cast shadow falls south-east in WORLD space (sun north-west
       of the lean), rotated with the map like the roof shift */
    var shNear=worldDirToScreenPx(0.78,-0.62,shiftMag*0.34+4);
    polyPath(g,basePts,shNear[0],shNear[1]);
    g.fillStyle="rgba(3,6,12,.19)";g.fill("evenodd");
    /* No swept silhouette: sweeping every edge of a concave
       footprint painted dark triangular wedges across streets
       (round-01 P0). Visible facades + roof below are the whole
       extrusion; the footprint itself is the baked base layer. */
  }
  /* visible facades: the walls the world-locked roof shift exposes
     (outward normal against the actual shift direction) */
  var leanDirX=shiftMag>0?shift[0]/shiftMag:0,
      leanDirY=shiftMag>0?shift[1]/shiftMag:-1;
  var c=Math.cos(camPhi),sn=Math.sin(camPhi);
  var facades=[];
  if(!en.flatOnly)en.edges.forEach(function(ed,ei){
    /* Round-03 P1 shard clamp: an edge shorter than ~half the
       wall height, or nearly parallel to the lean, sweeps a
       long thin triangle past the roof footprint instead of a
       wall. Both are dropped; the baked footprint + adjacent
       facades close the silhouette. */
    if(ed.len<4||ed.len*sc<shiftMag*0.55)return;
    var snx=(ed.nx*c+ed.ny*sn),sny=(ed.nx*sn-ed.ny*c);
    if(-(snx*leanDirX+sny*leanDirY)<0.16)return;
    var a=toScreen(ed.x1,ed.y1),b=toScreen(ed.x2,ed.y2);
    facades.push({ed:ed,ei:ei,a:a,b:b,out:[snx,sny],
      depth:(ed.x1+ed.x2)/2*EXTRUDE.leanXR+(ed.y1+ed.y2)/2});
  });
  /* world-locked painter order (far NE first): screen-Y sort
     flipped facade order mid-turn on concave footprints */
  facades.sort(function(u,v){return v.depth-u.depth;});
  var primaryEi=-1,primaryLen=0;
  facades.forEach(function(fc){
    if(fc.ed.len>primaryLen){primaryLen=fc.ed.len;primaryEi=fc.ei;}});
  var arch=en.arch||ARCHETYPE_BY_ID.generic,feat=arch.features;
  var winDark=[],winGrid=[],winWarm=[],winWarmSh=[],winCool=[],
      winArch=[];
  facades.forEach(function(fc){
    var a=fc.a,b=fc.b,lit=(fc.ed.lit===undefined?0.5:fc.ed.lit);
    function facadePath(t0,t1){
      g.beginPath();
      g.moveTo(a[0]+shift[0]*t0,a[1]+shift[1]*t0);
      g.lineTo(b[0]+shift[0]*t0,b[1]+shift[1]*t0);
      g.lineTo(b[0]+shift[0]*t1,b[1]+shift[1]*t1);
      g.lineTo(a[0]+shift[0]*t1,a[1]+shift[1]*t1);
      g.closePath();
    }
    facadePath(0,1);
    g.fillStyle=fc.ed.colour;g.fill();
    /* vertical gradient: street shade at the base, sky catch at the
       roofline. This gradient is what makes the plane read as a
       wall instead of a floor. (detail 0 dive paint skips it) */
    if(detail){
      var vg=g.createLinearGradient(a[0],a[1],
        a[0]+shift[0],a[1]+shift[1]);
      vg.addColorStop(0,"rgba(3,6,12,.34)");
      vg.addColorStop(0.45,"rgba(3,6,12,.04)");
      vg.addColorStop(1,"rgba(255,240,220,.1)");
      facadePath(0,1);g.fillStyle=vg;g.fill();
    }
    /* floor rows from real levels: height reads by count, not strip */
    var rows=Math.max(2,Math.min(14,Math.round(en.levels||3)));
    var cols=Math.max(1,Math.min(fam==="glass"?22:18,
      Math.floor(fc.ed.len/(fam==="glass"?1.9:2.3))));
    function pane(wf,wt){
      return [a[0]+(b[0]-a[0])*wf+shift[0]*wt,
              a[1]+(b[1]-a[1])*wf+shift[1]*wt];
    }
    /* ground-floor / storefront band where the facade meets the
       street: dark band, seeded lit shopfronts, a sign strip */
    var bandT=0;
    if(detail&&shiftMag>=15&&fc.ed.len>=11){
      bandT=Math.min(0.42,(feat.bandPx||7.5)/shiftMag);
      facadePath(0,bandT);
      g.fillStyle="rgba(7,11,18,.5)";g.fill();
      var segs=Math.max(2,Math.min(10,Math.floor(fc.ed.len/7)));
      for(var sg2=0;sg2<segs;sg2++){
        var sh5=detailHash(en.cx+fc.ei*41+sg2*17,en.cy-sg2*29);
        if(sh5<0.38)continue;
        var wf0=sg2/segs+0.012,wf1=(sg2+1)/segs-0.012;
        var q=[pane(wf0,bandT*0.16),pane(wf1,bandT*0.16),
               pane(wf1,bandT*0.8),pane(wf0,bandT*0.8)];
        g.beginPath();
        g.moveTo(q[0][0],q[0][1]);g.lineTo(q[1][0],q[1][1]);
        g.lineTo(q[2][0],q[2][1]);g.lineTo(q[3][0],q[3][1]);
        g.closePath();
        g.fillStyle=sh5>0.86?"rgba(170,220,255,.42)":
          "rgba(255,198,112,"+(0.3+sh5*0.28)+")";
        g.fill();
      }
      var signCol=["rgba(45,212,191,.55)","rgba(251,191,36,.5)",
        "rgba(248,113,113,.5)","rgba(147,197,253,.5)"]
        [Math.floor(detailHash(en.cx,en.cy+fc.ei)*4)%4];
      if(feat.storefront||feat.lobby||feat.marquee||feat.podium)
        signCol=en.accent||signCol;
      g.strokeStyle=signCol;
      g.lineWidth=feat.storefront?2.6:1.7;g.beginPath();
      g.moveTo(a[0]+shift[0]*bandT,a[1]+shift[1]*bandT);
      g.lineTo(b[0]+shift[0]*bandT,b[1]+shift[1]*bandT);g.stroke();
    }
    if(detail&&shiftMag>=11&&fc.ed.len>=8&&!feat.decks){
      /* floor-slab lines + vertical mullion rhythm + light piers:
         the verticals are what stop the facade lying flat */
      g.strokeStyle=lit>0.35?"rgba(6,10,18,.44)":"rgba(190,216,246,.3)";g.lineWidth=1.2;g.beginPath(); /* R5: floor lines read on shadow side too */
      for(var rb=1;rb<rows;rb++){
        var rt=rb/rows;
        if(rt<bandT)continue;
        g.moveTo(a[0]+shift[0]*rt,a[1]+shift[1]*rt);
        g.lineTo(b[0]+shift[0]*rt,b[1]+shift[1]*rt);
      }
      g.stroke();
      g.strokeStyle=fam==="glass"?"rgba(8,14,24,.5)":
        "rgba(6,10,18,.3)";
      g.lineWidth=1;g.beginPath();
      for(var mc=1;mc<cols;mc++){
        var p0=pane(mc/cols,bandT),p1=pane(mc/cols,1);
        g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]);
      }
      g.stroke();
      /* strong vertical piers every 2 bays: wall, not terrace */
      g.strokeStyle="rgba(232,242,252,.2)";g.lineWidth=2.6;g.beginPath();
      for(var pc=2;pc<cols;pc+=2){
        var q0=pane(pc/cols,bandT),q1=pane(pc/cols,1);
        g.moveTo(q0[0],q0[1]);g.lineTo(q1[0],q1[1]);
      }
      g.stroke();
      /* smaller punched windows, low lit ratio, grid on shadow
         sides too (never a black void) */
      var warmP=feat.warmP!==undefined?feat.warmP:
        (fam==="glass"?0.07:(fam==="brick"?0.11:
        (fam==="metal"?0.06:0.09)));
      var darkP=fam==="glass"?0.62:0.34;
      for(var row=0;row<rows;row++){
        var wt=(row+0.5)/rows;
        if(wt<bandT+0.4/rows)continue;
        var hh=0.3/rows;
        for(var col=0;col<cols;col++){
          var wf=(col+0.5)/cols,hw=0.25/cols;
          var wh=detailHash(en.cx+fc.ei*37+col*13+row*7,
            en.cy-fc.ei*23-col*5+row*11);
          var quad=[pane(wf-hw,wt-hh),pane(wf+hw,wt-hh),
                    pane(wf+hw,wt+hh),pane(wf-hw,wt+hh)];
          if(feat.arch&&wh<warmP+0.035+darkP){
            winArch.push({q:quad,warm:wh<warmP,lit:lit>0.35,
              top:pane(wf,wt+hh*1.9)});continue;}
          if(wh<warmP)(lit>0.35?winWarm:winWarmSh).push(quad);
          else if(wh<warmP+0.035)winCool.push(quad);
          else if(wh<warmP+0.035+darkP)
            (lit>0.35?winDark:winGrid).push(quad);
        }
      }
    }
    if(detail&&shiftMag>=13&&fc.ed.len>=10){
      paintArchetypeFacade({g:g,en:en,arch:arch,ed:fc.ed,ei:fc.ei,
        a:a,b:b,shift:shift,shiftMag:shiftMag,sc:sc,
        u:Math.max(0.55,Math.min(1.3,sc/EXTRUDE.gameSc)),
        pane:pane,bandT:bandT,rows:rows,cols:cols,lit:lit,
        out:fc.out,isPrimary:fc.ei===primaryEi,
        accent:en.accent||"#334155"});
    }
    /* corner edge highlight: the two facade planes separate */
    g.strokeStyle="rgba(235,244,252,.32)";g.lineWidth=1.4;
    g.beginPath();g.moveTo(a[0],a[1]);
    g.lineTo(a[0]+shift[0],a[1]+shift[1]);g.stroke();
    g.strokeStyle="rgba(4,7,13,.4)";
    g.beginPath();g.moveTo(b[0],b[1]);
    g.lineTo(b[0]+shift[0],b[1]+shift[1]);g.stroke();
    g.strokeStyle="rgba(4,7,13,.55)";g.lineWidth=2.2;
    g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
    g.strokeStyle="rgba(255,222,175,.38)";g.lineWidth=1.5;
    g.beginPath();
    g.moveTo(a[0]+shift[0],a[1]+shift[1]);
    g.lineTo(b[0]+shift[0],b[1]+shift[1]);g.stroke();
  });
  [[winDark,"rgba(10,17,28,.26)"],
   [winGrid,"rgba(185,214,244,.46)"],
   [winWarm,"rgba(255,209,140,.4)"],
   [winWarmSh,"rgba(255,205,130,.34)"],
   [winCool,"rgba(190,224,255,.5)"]].forEach(function(bucket){
    if(!bucket[0].length)return;
    g.fillStyle=bucket[1];g.beginPath();
    bucket[0].forEach(function(q){
      g.moveTo(q[0][0],q[0][1]);g.lineTo(q[1][0],q[1][1]);
      g.lineTo(q[2][0],q[2][1]);g.lineTo(q[3][0],q[3][1]);
      g.closePath();
    });
    g.fill();
  });
  winArch.forEach(function(w){
    g.beginPath();
    g.moveTo(w.q[0][0],w.q[0][1]);g.lineTo(w.q[1][0],w.q[1][1]);
    g.lineTo(w.q[2][0],w.q[2][1]);
    g.quadraticCurveTo(w.top[0],w.top[1],w.q[3][0],w.q[3][1]);
    g.closePath();
    g.fillStyle=w.warm?"rgba(255,209,140,.5)":
      (w.lit?"rgba(12,18,28,.5)":"rgba(185,214,244,.42)");
    g.fill();
    g.strokeStyle="rgba(255,230,195,.35)";g.lineWidth=1;g.stroke();
  });
  /* ---- roof: the dominant surface, detailed by area (R3 P0-1) ---- */
  var roofPts=basePts.map(function(pt){
    return [pt[0]+shift[0],pt[1]+shift[1]];});
  var roofCx=rcx+shift[0],roofCy=rcy+shift[1];
  var bwPx=(en.bx1-en.bx0)*sc,bhPx=(en.by1-en.by0)*sc;
  var roofPxArea=en.area*sc*sc;
  /* Roof detail is painted in the WORLD frame (map px: x east,
     y south, rotated by camPhi), never screen axes: a composite
     rebaked at a new heading (detail/scale change mid-turn) must
     paint the identical picture, or clutter/mottling jump. */
  var wc=Math.cos(camPhi),ws=Math.sin(camPhi);
  function wOff(ox,oy){
    return [roofCx+ox*wc-oy*ws,roofCy+ox*ws+oy*wc];
  }
  polyPath(g,roofPts,0,0);
  if(detail){
    var rgA=wOff(-bwPx*0.4,-bhPx*0.4),rgB=wOff(bwPx*0.4,bhPx*0.4);
    var rg=g.createLinearGradient(rgA[0],rgA[1],rgB[0],rgB[1]);
    rg.addColorStop(0,en.roofLite);rg.addColorStop(0.55,en.roofFill);
    rg.addColorStop(1,en.roofDark);
    g.fillStyle=rg;
  }else g.fillStyle=en.roofFill;
  g.fill("evenodd");
  if(!detail&&Math.max(bwPx,bhPx)>34){ /* R6: bake-scale gate; dive composites scale-blit up */
    /* R5 P0-1: detail-0 is a distance treatment, not a flat slab.
       Any roof big enough to read carries seams, mottling and a
       parapet, so zooming in never reduces perceived detail and
       the detail-1 upgrade only adds clutter/windows. */
    g.save();polyPath(g,roofPts,0,0);g.clip("evenodd");
    for(var pa0=0;pa0<5;pa0++){ /* R7 P1-2: mottling floor */
      var ph0=detailHash(en.cx+pa0*43,en.cy-pa0*31);
      var pc0=wOff((ph0-0.5)*bwPx*0.8,
        (detailHash(pa0,en.cx)-0.5)*bhPx*0.8);
      g.fillStyle=ph0>0.5?"rgba(255,246,230,.1)":"rgba(4,8,16,.16)";
      g.beginPath();
      g.ellipse(pc0[0],pc0[1],
        bwPx*(0.16+ph0*0.2),bhPx*(0.14+ph0*0.16),ph0*3+camPhi,0,7);
      g.fill();
    }
    var seamA0=camPhi-((currentMap&&currentMap.buildingAngle)||0);
    g.save();g.translate(roofCx,roofCy);g.rotate(seamA0);
    var ext0=Math.max(bwPx,bhPx)*0.78;
    var step0=Math.max(9,ext0/6);
    g.strokeStyle="rgba(8,12,20,.4)";g.lineWidth=1.1;g.beginPath();
    for(var sx0=-ext0;sx0<ext0;sx0+=step0){g.moveTo(sx0,-ext0);g.lineTo(sx0,ext0);}
    for(var sy0=-ext0;sy0<ext0;sy0+=step0*1.3){g.moveTo(-ext0,sy0);g.lineTo(ext0,sy0);}
    g.stroke();
    g.strokeStyle="rgba(228,240,252,.14)";g.beginPath();
    for(var sx1=-ext0+step0/2;sx1<ext0;sx1+=step0){g.moveTo(sx1,-ext0);g.lineTo(sx1,ext0);}
    g.stroke();g.restore();
    for(var u0=0;u0<5;u0++){ /* detail-0 clutter, capped vs roof (R7 P1-2 slab cap) */
      var uh0=detailHash(en.cx+u0*31,en.cy-u0*17);
      var uc0=wOff((uh0-0.5)*bwPx*0.62,
        (detailHash(u0,en.cy)-0.5)*bhPx*0.62);
      var uw0=Math.min(7+uh0*9,bwPx*0.18+3),uhh0=Math.min(5+detailHash(u0,en.cx)*7,bhPx*0.18+3);
      g.save();g.translate(uc0[0],uc0[1]);g.rotate(camPhi);
      g.fillStyle="rgba(4,7,13,.4)";g.fillRect(-uw0/2+2,-uhh0/2+2.6,uw0,uhh0);
      g.fillStyle=uh0>0.6?"rgba(70,82,96,.92)":"rgba(50,60,72,.92)";
      g.fillRect(-uw0/2,-uhh0/2,uw0,uhh0);
      g.fillStyle="rgba(238,246,252,.2)";
      g.fillRect(-uw0/2,-uhh0/2,uw0,1.6);
      g.restore();
    }
    polyPath(g,insetPts(roofPts,roofCx,roofCy,0.07),0,0);
    g.strokeStyle="rgba(3,6,12,.55)";g.lineWidth=3.2;g.stroke();
    polyPath(g,insetPts(roofPts,roofCx,roofCy,0.035),0,0);
    g.strokeStyle="rgba(230,242,252,.28)";g.lineWidth=1.3;g.stroke();
    g.restore();
  }
  if(detail&&en.area>110){
    g.save();polyPath(g,roofPts,0,0);g.clip("evenodd");
    /* within-roof value variation: soft mottling patches */
    var patches=Math.max(Math.max(bwPx,bhPx)>70?5:2,
      Math.min(detail>=2?9:5,Math.round(roofPxArea/8000))); /* R6 P1-5 */
    for(var pa2=0;pa2<patches;pa2++){
      var ph6=detailHash(en.cx+pa2*43,en.cy-pa2*31);
      var pc2=wOff((ph6-0.5)*bwPx*0.8,
        (detailHash(pa2,en.cx)-0.5)*bhPx*0.8);
      g.fillStyle=ph6>0.5?"rgba(255,246,230,.1)":"rgba(4,8,16,.16)";
      g.beginPath();
      g.ellipse(pc2[0],pc2[1],
        bwPx*(0.16+ph6*0.2),bhPx*(0.14+ph6*0.16),ph6*3+camPhi,0,7);
      g.fill();
    }
    /* material texture in the building's own grid direction */
    var seamAng=camPhi-((currentMap&&currentMap.buildingAngle)||0);
    g.save();g.translate(roofCx,roofCy);g.rotate(seamAng);
    var ext=Math.max(bwPx,bhPx)*0.78;
    if(roofMat==="green"){
      g.fillStyle="rgba(42,92,52,.3)";
      g.fillRect(-ext,-ext,ext*2,ext*2);
      g.strokeStyle="rgba(12,34,20,.72)";g.lineWidth=1.7;g.beginPath();
      for(var gy2=-ext;gy2<ext;gy2+=15){
        g.moveTo(-ext,gy2);g.lineTo(ext,gy2);}
      g.stroke();
      g.fillStyle="rgba(196,178,140,.2)"; /* gravel path cross */
      g.fillRect(-ext,-2,ext*2,4);g.fillRect(-2,-ext,4,ext*2);
      var shrubs=Math.min(detail>=2?64:34,
        Math.max(14,Math.round(roofPxArea/1100)));
      for(var sb2=0;sb2<shrubs;sb2++){
        var sh7=detailHash(en.cx+sb2*19,en.cy-sb2*23);
        g.fillStyle=sh7>0.5?"rgba(96,164,104,.5)":"rgba(30,72,42,.55)";
        g.beginPath();
        g.arc((sh7-0.5)*ext*1.7,(detailHash(sb2,en.cy)-0.5)*ext*1.7,
          2.4+sh7*3.4,0,7);g.fill();
      }
      /* R6 P1-5: shadowed canopy clusters with gaps on planted
         roofs, so green never reads as a flat colour block */
      var crowns2=Math.max(5,Math.min(14,Math.round(roofPxArea/3400))); /* R7 P1-2 */
      for(var cb2=0;cb2<crowns2;cb2++){
        var ch9=detailHash(en.cx+cb2*27,en.cy-cb2*19);
        var ccx2=(ch9-0.5)*ext*1.55,ccy2=(detailHash(cb2,en.cx)-0.5)*ext*1.55;
        var ccr=6+ch9*7;
        g.fillStyle="rgba(0,0,0,.42)";g.beginPath();
        g.arc(ccx2+ccr*0.3,ccy2+ccr*0.4,ccr*0.92,0,7);g.fill();
        g.fillStyle=ch9>0.5?"rgba(44,94,56,.96)":"rgba(26,62,38,.96)";
        g.beginPath();g.arc(ccx2,ccy2,ccr,0,7);g.fill();
        g.fillStyle="rgba(140,200,150,.3)";g.beginPath();
        g.arc(ccx2-ccr*0.34,ccy2-ccr*0.4,ccr*0.42,0,7);g.fill();
      }
    }else if(roofMat==="metal"){
      g.strokeStyle="rgba(8,14,22,.54)";g.lineWidth=1.2;g.beginPath();
      for(var mx2=-ext;mx2<ext;mx2+=7){
        g.moveTo(mx2,-ext);g.lineTo(mx2,ext);}
      g.stroke();
      g.strokeStyle="rgba(8,14,22,.13)";g.beginPath();
      for(var my2=-ext;my2<ext;my2+=30){
        g.moveTo(-ext,my2);g.lineTo(ext,my2);}
      g.stroke();
      g.strokeStyle="rgba(228,240,252,.18)";g.beginPath();
      for(var mx3=-ext+3.5;mx3<ext;mx3+=14){
        g.moveTo(mx3,-ext);g.lineTo(mx3,ext);}
      g.stroke();
    }else if(roofMat==="gravel"){
      var speck=Math.min(detail>=2?150:50,
        Math.round(roofPxArea/(detail>=2?620:1500)));
      for(var sp3=0;sp3<speck;sp3++){
        var sh8=detailHash(en.cx+sp3*29,en.cy-sp3*17);
        g.fillStyle=sh8>0.55?"rgba(240,246,252,.22)":"rgba(5,8,14,.28)";
        g.fillRect((sh8-0.5)*ext*1.85,
          (detailHash(sp3,en.cx)-0.5)*ext*1.85,2,1.7);
      }
      var delRoof=currentTheme&&(currentTheme.id==="delhi"||
        currentTheme.id==="bengaluru"||
        currentTheme.id==="chennai"||
        currentTheme.id==="lasvegas"||
        currentTheme.id==="london"||
        currentTheme.id==="newyork");
      g.strokeStyle=delRoof?"rgba(60,44,30,.18)":
        "rgba(8,12,20,.3)";g.lineWidth=1.1;g.beginPath();
      for(var gx3=-ext;gx3<ext;gx3+=(delRoof?34:21)){
        g.moveTo(gx3,-ext);g.lineTo(gx3,ext);}
      for(var gy3=-ext;gy3<ext;gy3+=(delRoof?38:25)){
        g.moveTo(-ext,gy3);g.lineTo(ext,gy3);}
      g.stroke();
    }else{ /* membrane: seam grid + patch value cells */
      var cell=34;
      for(var cx2=-ext;cx2<ext;cx2+=cell)
        for(var cy2=-ext;cy2<ext;cy2+=cell){
          var ch8=detailHash(en.cx+cx2*0.7,en.cy+cy2*0.7);
          if(ch8<0.52)continue;
          g.fillStyle=ch8>0.76?"rgba(255,246,230,.11)":
            "rgba(4,8,16,.14)";
          g.fillRect(cx2,cy2,cell,cell);
        }
      g.strokeStyle="rgba(8,12,20,.52)";g.lineWidth=1.15;g.beginPath();
      for(var sx2=-ext;sx2<ext;sx2+=13){
        g.moveTo(sx2,-ext);g.lineTo(sx2,ext);}
      for(var sy2=-ext;sy2<ext;sy2+=17){
        g.moveTo(-ext,sy2);g.lineTo(ext,sy2);}
      g.stroke();
    }
    g.restore();
    /* parapet inner shadow + coping light */
    var minDimPx=Math.max(18,Math.min(bwPx,bhPx));
    var parFrac=Math.max(0.03,Math.min(0.16,6/minDimPx));
    polyPath(g,insetPts(roofPts,roofCx,roofCy,parFrac),0,0);
    g.strokeStyle="rgba(3,6,12,.55)";g.lineWidth=3.6;g.stroke();
    polyPath(g,insetPts(roofPts,roofCx,roofCy,parFrac*0.45),0,0);
    g.strokeStyle="rgba(230,242,252,.28)";g.lineWidth=1.4;g.stroke();
    /* setback tiers on large footprints: podium massing, not slab */
    var tierSpread=1;
    if(en.area>1700){
      var tiers=en.area>4300?[0.22,0.44]:[0.24];
      tiers.forEach(function(tf,ti){
        var tPts=insetPts(roofPts,roofCx,roofCy,tf,
          shift[0]*(0.16+ti*0.14),shift[1]*(0.16+ti*0.14));
        polyPath(g,tPts,4.5*wc-5.5*ws,4.5*ws+5.5*wc); /* world SE */
        g.fillStyle="rgba(3,6,12,.3)";g.fill("evenodd");
        polyPath(g,tPts,0,0);
        g.fillStyle=en.roofFill;g.fill("evenodd");
        g.fillStyle=ti?"rgba(255,246,230,.07)":"rgba(255,246,230,.045)";
        g.fill("evenodd");
        g.strokeStyle="rgba(3,6,12,.5)";g.lineWidth=2;g.stroke();
        g.strokeStyle="rgba(225,238,250,.2)";g.lineWidth=1;
        polyPath(g,insetPts(tPts,roofCx,roofCy,0.05),0,0);g.stroke();
      });
      tierSpread=0.62;
    }
    /* clutter clusters, count by roof area, varied types with their
       own mini-extrusion (side face + top light + drop shadow) */
    /* R6 P1-5: any roof >~70px CSS gets clutter, no material
       exception (flat green/brown slabs beside detailed neighbours) */
    if(feat.roofDeck)paintParkingRoof(g,en,roofCx,roofCy,bwPx,bhPx);
    if(feat.crane)paintConstructionRoof(g,en,roofCx,roofCy,bwPx,bhPx);
    var units=(feat.roofDeck||feat.crane)?0:(detail>=2?
      Math.max(Math.max(bwPx,bhPx)>70?8:2,Math.min(15,Math.round(en.area/340))):
      Math.max(Math.max(bwPx,bhPx)>70?6:2,Math.min(9,Math.round(en.area/620)))); /* R7 P1-2 */
    var clusters=en.area>2600?3:(en.area>1200?2:1);
    function clutterBox(ux,uy,uw,uh,lift,topCol){
      g.fillStyle="rgba(4,7,13,.38)";
      g.fillRect(ux-uw/2+2.6,uy-uh/2+3.2,uw,uh);
      g.fillStyle="rgba(16,24,38,.92)"; /* side face */
      g.fillRect(ux-uw/2,uy-uh/2+lift,uw,uh);
      g.fillStyle=topCol;
      g.fillRect(ux-uw/2,uy-uh/2,uw,uh);
      g.fillStyle="rgba(235,244,252,.18)";
      g.fillRect(ux-uw/2,uy-uh/2,uw,Math.max(1,uh*0.2));
      g.strokeStyle="rgba(4,7,13,.5)";g.lineWidth=1;
      g.strokeRect(ux-uw/2,uy-uh/2,uw,uh);
    }
    var skylights=0;
    for(var ui=0;ui<units;ui++){
      var uh2=detailHash(en.cx+ui*31,en.cy-ui*17);
      var cl=ui%clusters;
      var ccx=(detailHash(en.cx+cl*53,ui)-0.5)*bwPx*0.62*tierSpread;
      var ccy=(detailHash(en.cy-cl*47,ui)-0.5)*bhPx*0.62*tierSpread;
      var uc=wOff(ccx+(uh2-0.5)*bwPx*0.34*tierSpread,
        ccy+(detailHash(en.cy,ui*11)-0.5)*bhPx*0.34*tierSpread);
      /* draw the unit in the world frame at local origin, so its
         box/shadow/slats rotate with the roof, not the screen */
      g.save();g.translate(uc[0],uc[1]);g.rotate(camPhi);
      var ux=0,uy=0;
      var us=Math.max(6,Math.min(32,
        Math.sqrt(en.area)*sc*(0.07+uh2*0.17)));
      /* R5 P2: wider clutter vocabulary, neighbours stop rhyming */
      var kind=uh2<0.34?"hvac":(uh2<0.47?"vent":
        (uh2<0.56?"skylight":(uh2<0.72?"bulkhead":
        (uh2<0.78?"solar":(uh2<0.815?"deck": /* R7 P2-1: deck rarer */
        (uh2<0.91?"cooling":(uh2<0.97?"duct":"tank")))))));
      if(kind==="skylight"&&++skylights>1)kind="solar";
      if(kind==="hvac"){
        clutterBox(ux,uy,us,us*0.72,3,en.roofDark);
        if(uh2<0.14){ /* fan ring on some units only */
          g.strokeStyle="rgba(220,235,250,.16)";g.lineWidth=1;
          g.beginPath();g.arc(ux,uy,us*0.22,0,7);g.stroke();
          g.fillStyle="rgba(220,235,250,.14)";
          g.beginPath();g.arc(ux,uy,us*0.07,0,7);g.fill();
        }else{ /* louvre slats */
          g.strokeStyle="rgba(8,13,22,.45)";g.lineWidth=1.1;g.beginPath();
          for(var lv=0;lv<3;lv++){
            g.moveTo(ux-us*0.36,uy-us*0.2+lv*us*0.2);
            g.lineTo(ux+us*0.36,uy-us*0.2+lv*us*0.2);
          }
          g.stroke();
        }
      }else if(kind==="vent"){
        g.fillStyle="rgba(4,7,13,.35)";
        g.beginPath();g.ellipse(ux+2.4,uy+3,us*0.3,us*0.22,0,0,7);
        g.fill();
        g.fillStyle="rgba(150,164,180,.95)";
        g.beginPath();g.ellipse(ux,uy,us*0.3,us*0.24,0,0,7);g.fill();
        g.fillStyle="rgba(30,40,54,.9)";
        g.beginPath();g.ellipse(ux,uy,us*0.17,us*0.13,0,0,7);g.fill();
        g.fillStyle="rgba(235,244,252,.35)";
        g.beginPath();
        g.ellipse(ux-us*0.1,uy-us*0.09,us*0.1,us*0.06,-0.5,0,7);
        g.fill();
      }else if(kind==="skylight"){
        clutterBox(ux,uy,us*0.82,us*0.5,2,"rgba(62,102,138,.88)");
        g.strokeStyle="rgba(215,240,255,.4)";g.lineWidth=1.4;
        g.beginPath();
        g.moveTo(ux-us*0.42,uy+us*0.2);g.lineTo(ux+us*0.1,uy-us*0.24);
        g.stroke();
        g.strokeStyle="rgba(10,20,34,.55)";g.lineWidth=1;
        g.beginPath();
        g.moveTo(ux,uy-us*0.33);g.lineTo(ux,uy+us*0.33);g.stroke();
      }else if(kind==="bulkhead"){
        clutterBox(ux,uy,us*1.05,us*0.8,5.5,en.roofLite);
        g.fillStyle="rgba(8,13,22,.75)"; /* door slit on side face */
        g.fillRect(ux-us*0.08,uy+us*0.4,us*0.16,5.5);
      }else if(kind==="solar"){ /* R6 P2-4: per-building rotation,
         aspect and cell count so neighbours never repeat the grid */
        var solRot=detailHash(en.cx+ui*7,en.cy+ui*3)>0.5;
        var solW=us*(1.0+uh2*0.5),solH=us*(0.58+detailHash(ui,en.cx)*0.34);
        g.save();g.translate(ux,uy);if(solRot)g.rotate(Math.PI/2);
        clutterBox(0,0,solW,solH,2.5,"rgba(38,62,88,.92)");
        var solCols=2+Math.floor(detailHash(en.cy,ui*13)*4);
        g.strokeStyle="rgba(150,200,245,.3)";g.lineWidth=1;g.beginPath();
        for(var sol=1;sol<solCols;sol++){
          g.moveTo(-solW/2+sol*solW/solCols,-solH/2);
          g.lineTo(-solW/2+sol*solW/solCols,solH/2);
        }
        g.moveTo(-solW/2,0);g.lineTo(solW/2,0);g.stroke();
        g.fillStyle="rgba(215,240,255,.22)";
        g.fillRect(-solW/2,-solH/2,solW,solH*0.22);
        g.restore();
      }else if(kind==="deck"){ /* R7 P2-1: varied terrace, never the same stamp */
        var deckH=detailHash(en.cx+ui*7,en.cy-ui*3);
        g.save();g.translate(ux,uy);
        if(deckH>0.55)g.rotate(Math.PI/2);
        clutterBox(0,0,us*(1.0+deckH*0.45),us*(0.72+deckH*0.3),2,
          deckH>0.5?"rgba(92,74,56,.94)":"rgba(104,88,66,.94)");
        g.strokeStyle="rgba(52,36,20,.5)";g.lineWidth=1;g.beginPath();
        var dplN=3+Math.floor(deckH*4);
        for(var dpl=1;dpl<dplN;dpl++){
          g.moveTo(-us*0.65,-us*0.47+dpl*us*0.94/dplN);
          g.lineTo(us*0.65,-us*0.47+dpl*us*0.94/dplN);
        }
        g.stroke();
        var plantN=deckH<0.33?1:(deckH<0.72?2:3);
        g.fillStyle="rgba(46,96,58,.95)";
        for(var dpt=0;dpt<plantN;dpt++){
          var dph=detailHash(ui*13+dpt,en.cx);
          g.beginPath();
          g.arc((dph-0.5)*us*0.95,(detailHash(dpt,en.cy)-0.5)*us*0.6,
            us*(0.11+dph*0.09),0,7);g.fill();
        }
        if(deckH>0.8){ /* pergola slats on some decks */
          g.strokeStyle="rgba(60,44,28,.65)";g.lineWidth=1.6;g.beginPath();
          for(var dpg=0;dpg<4;dpg++){
            g.moveTo(-us*0.6+dpg*us*0.4,-us*0.5);
            g.lineTo(-us*0.6+dpg*us*0.4,us*0.5);
          }
          g.stroke();
        }
        g.restore();
      }else if(kind==="cooling"){ /* round cooling tower, fan cross */
        g.fillStyle="rgba(4,7,13,.38)";g.beginPath();
        g.ellipse(ux+3,uy+4,us*0.46,us*0.38,0,0,7);g.fill();
        g.fillStyle="rgba(104,118,134,.97)";g.beginPath();
        g.arc(ux,uy,us*0.46,0,7);g.fill();
        g.strokeStyle="rgba(8,13,22,.55)";g.lineWidth=1.4;g.stroke();
        g.fillStyle="rgba(24,34,48,.95)";g.beginPath();
        g.arc(ux,uy,us*0.32,0,7);g.fill();
        g.strokeStyle="rgba(190,212,235,.5)";g.lineWidth=1.6;g.beginPath();
        g.moveTo(ux-us*0.3,uy);g.lineTo(ux+us*0.3,uy);
        g.moveTo(ux,uy-us*0.3);g.lineTo(ux,uy+us*0.3);g.stroke();
      }else if(kind==="duct"){
        /* straight duct run with joint bands + end cap: no L mark */
        g.strokeStyle="rgba(4,7,13,.4)";g.lineWidth=us*0.34;g.lineCap="round";
        g.beginPath();g.moveTo(ux-us*0.72+2,uy+3);g.lineTo(ux+us*0.72+2,uy+3);g.stroke();
        g.strokeStyle="rgba(126,140,156,.95)";g.lineWidth=us*0.3;
        g.beginPath();g.moveTo(ux-us*0.72,uy);g.lineTo(ux+us*0.72,uy);g.stroke();
        g.strokeStyle="rgba(235,244,252,.28)";g.lineWidth=1.4;
        g.beginPath();g.moveTo(ux-us*0.72,uy-us*0.1);
        g.lineTo(ux+us*0.72,uy-us*0.1);g.stroke();
        g.strokeStyle="rgba(8,13,22,.5)";g.lineWidth=1.6;g.beginPath();
        [-0.36,0,0.36].forEach(function(jf){
          g.moveTo(ux+us*jf,uy-us*0.16);g.lineTo(ux+us*jf,uy+us*0.16);
        });
        g.stroke();g.lineCap="butt";
      }else{ /* tank */
        g.fillStyle="rgba(4,7,13,.38)";
        g.beginPath();g.ellipse(ux+3,uy+4,us*0.42,us*0.34,0,0,7);
        g.fill();
        g.fillStyle="rgba(120,134,150,.95)";
        g.beginPath();g.arc(ux,uy,us*0.42,0,7);g.fill();
        g.strokeStyle="rgba(8,13,22,.5)";g.lineWidth=1.2;g.stroke();
        g.fillStyle="rgba(235,244,252,.3)";
        g.beginPath();
        g.arc(ux-us*0.14,uy-us*0.16,us*0.16,0,7);g.fill();
      }
      g.restore();
    }
    if(en.area>5200&&en.hash>0.93&&detail>=2){
      g.strokeStyle="rgba(240,248,255,.5)";g.lineWidth=2.4;
      g.beginPath();g.arc(roofCx,roofCy,
        Math.min(bwPx,bhPx)*0.26,0,7);g.stroke();
      g.fillStyle="rgba(240,248,255,.55)";
      g.font="900 "+Math.round(Math.min(bwPx,bhPx)*0.3)+"px system-ui";
      g.textAlign="center";g.textBaseline="middle";
      g.save();g.translate(roofCx,roofCy);g.rotate(camPhi);
      g.fillText("H",0,1);g.restore();
    }
    g.restore();
  }
  if(detail&&feat.crane&&en.area>110)
    paintCrane(g,en,roofCx,roofCy,bwPx,bhPx,shift);
  polyPath(g,roofPts,0,0);
  g.strokeStyle="rgba(4,7,13,.78)";g.lineWidth=2.2;g.stroke();
  g.strokeStyle="rgba(205,225,248,.3)";g.lineWidth=1;g.stroke();
}
function drawBeacon(en,shift,basePts){
  /* beacon only where a real tower carries it, and only near
     gameplay scale: full-size masts at intro zoom were red pins */
  if(en.levels<58||en.facadePx<60||viewScale()<1.6)return; /* R5: stray red pin on ordinary towers removed */
  var rcx=0,rcy=0;
  basePts.forEach(function(pt){rcx+=pt[0];rcy+=pt[1];});
  rcx=rcx/basePts.length+shift[0];rcy=rcy/basePts.length+shift[1];
  var pulse=0.55+0.45*Math.sin(performance.now()/700+en.hash*9);
  /* mast rises along the lean axis (the projection's vertical),
     not screen-up, so it stays glued to the roof through turns */
  var mast=worldDirToScreenPx(EXTRUDE.leanXR,1,11);
  ctx.strokeStyle="rgba(220,235,250,.6)";ctx.lineWidth=1.3;
  ctx.beginPath();ctx.moveTo(rcx,rcy);
  ctx.lineTo(rcx+mast[0],rcy+mast[1]);ctx.stroke();
  ctx.fillStyle="rgba(255,90,80,"+(0.55+0.4*pulse)+")";
  ctx.beginPath();ctx.arc(rcx+mast[0]*1.08,rcy+mast[1]*1.08,1.9,0,7);ctx.fill();
}
/* Composite cache: one canvas per visible building, baked at
   device px, blit-rotated rigidly through heading change (never
   rebaked for heading). Budget-capped, far composites evicted. */
/* perf round-02: count vector-fallback draws (composite cap /
   rebake budget refused a bake) so the cap's visual cost is
   measured, not guessed. Cumulative + last-frame, via perfStats. */
var compVectorFallbacks=0,compStaleBlits=0;
var compFallbacksLastFrame=0,compStaleLastFrame=0;
function drawBuildingCached(en,sc,shift,basePts,detail,cacheable){
  if(!cacheable){
    compVectorFallbacks++;
    drawBuildingVector(ctx,en,sc,shift,basePts,detail);
    drawBeacon(en,shift,basePts);
    return;
  }
  var cs=toScreen(en.cx,en.cy);
  /* Composites survive turning EXACTLY: extrusion is world-locked,
     so a composite baked at heading phi0 is a rigid picture of the
     building and blits rotated by phi-phi0 around its centre with
     no lean error at any angle. Heading change never rebakes (the
     old 0.12 rad rebake reset lean to screen-up in budgeted steps:
     buildings popped/swam through every turn). Rebake only for
     detail/scale changes, budgeted per frame. */
  var staleDetail=!!en.cache&&en.cache.detail!==detail;
  /* Round-02 P1 rebake pop: gameplay zoom only moves ~3% (surge),
     so a scale rebake mid-turn is pure shading pop. The band is
     wide (composites bake at up to 1.6x, a 1.55x blit is still
     ~1 device px per CSS px); rebakes that do happen crossfade. */
  var stale=!en.cache||staleDetail||
    sc/en.cache.sc<(introZoom?0.5:0.55)||
    sc/en.cache.sc>(introZoom?1.9:1.8); /* dive: bake once, scale-blit */
  /* R4 P0-1 root cause: dive-era detail-0 composites survived the
     landing at 5 rebakes/frame, so typical frames mixed detailed
     and flat roofs. Detail upgrades bypass the turn budget. */
  /* perf r1 frame budget: count caps alone allowed 15 composite
     bakes in one frame (draw p95 ~70-85ms headless). A 6ms bake
     deadline caps the spike; uncached buildings draw vector this
     frame (same paint) and bake next frame. At least one bake
     always runs so progress never stalls. */
  var bakeBudgetOk=(detailCache.frameBakes||0)===0||
    performance.now()<(detailCache.rebakeDeadline||0);
  if(stale&&bakeBudgetOk&&((detailCache.rebakeLeft||0)>0||
     (staleDetail&&(detailCache.detailRebakeLeft||0)>0))){
    var minX=1e9,minY=1e9,maxX=-1e9,maxY=-1e9;
    basePts.forEach(function(pt){
      minX=Math.min(minX,pt[0],pt[0]+shift[0]);
      maxX=Math.max(maxX,pt[0],pt[0]+shift[0]);
      minY=Math.min(minY,pt[1],pt[1]+shift[1]);
      maxY=Math.max(maxY,pt[1],pt[1]+shift[1]);
    });
    var shiftMag=Math.hypot(shift[0],shift[1]);
    /* pad covers the world-locked cast shadow in any heading */
    var pad=10+shiftMag*0.85+
      ((en.arch&&en.arch.protrudePx)||0)+
      (en.arch&&en.arch.features.crane?26:0);
    minX-=pad;minY-=pad;maxX+=pad;maxY+=pad;
    var bw=maxX-minX,bh=maxY-minY;
    /* R6 perf: composites bake at <=1.4x (was 1.6x, full DPR 2-3x
       before that): roofs carry no text so the slight softness is
       invisible at phone size, and each composite costs 23% fewer
       pixels so the cap below holds ~2.7x as many buildings.
       Blockers-perf: cap-full buildings redrew full vector paint
       every frame (Paris 19.7/frame, ~30k canvas ops/frame); the
       cap raise is funded by the Seattle plate shrink and every
       other city had >20MB of canvas headroom. Worst census stays
       under the 64MB budget (measured, round-01 evidence). */
    var compRes=Math.min(DPR,1.4);
    var px=Math.ceil(bw*compRes)*Math.ceil(bh*compRes);
    if(bw<=820&&bh<=820&&
       (detailCache.compPx||0)-(en.cache?en.cache.px:0)+px<=3400000){
      if(staleDetail&&(detailCache.detailRebakeLeft||0)>0)
        detailCache.detailRebakeLeft--;
      else detailCache.rebakeLeft--;
      if(en.cache)detailCache.compPx-=en.cache.px;
      else detailCache.compCount=(detailCache.compCount||0)+1;
      var cv=document.createElement("canvas");
      cv.width=Math.ceil(bw*compRes);cv.height=Math.ceil(bh*compRes);
      var g2=cv.getContext("2d");
      g2.setTransform(compRes,0,0,compRes,-minX*compRes,-minY*compRes);
      drawBuildingVector(g2,en,sc,shift,basePts,detail?(sc<1.6?1:2):0);
      var prevCache=en.cache; /* crossfade ANY rebake, not just detail */
      en.cache={cv:cv,ox:minX-cs[0],oy:minY-cs[1],w:bw,h:bh,
        sc:sc,px:px,phi:camPhi,detail:detail,
        prev:prevCache,born:performance.now()};
      detailCache.compPx=(detailCache.compPx||0)+px;
      detailCache.frameBakes=(detailCache.frameBakes||0)+1;
      stale=false;
    }
  }
  if(!en.cache){
    compVectorFallbacks++;
    drawBuildingVector(ctx,en,sc,shift,basePts,detail);
    drawBeacon(en,shift,basePts);
    return;
  }
  if(stale)compStaleBlits++; /* budget refused rebake: stale blit */
  function blitCache(cache,alpha){
    var r2=sc/cache.sc,d2=angDiff(camPhi,cache.phi);
    ctx.save();ctx.globalAlpha=alpha;
    if(Math.abs(d2)<0.0015){
      ctx.drawImage(cache.cv,cs[0]+cache.ox*r2,
        cs[1]+cache.oy*r2,cache.w*r2,cache.h*r2);
    }else{
      ctx.translate(cs[0],cs[1]);ctx.rotate(d2);
      ctx.drawImage(cache.cv,cache.ox*r2,cache.oy*r2,
        cache.w*r2,cache.h*r2);
    }
    ctx.restore();
  }
  /* R5 P0-1: detail-0 -> detail-1 crossfades over 220ms; no frame
     flips a roof from flat to detailed in one step. */
  var fadeIn=en.cache.prev?
    Math.min(1,(performance.now()-en.cache.born)/220):1;
  if(fadeIn<1)blitCache(en.cache.prev,1);
  blitCache(en.cache,fadeIn);
  if(fadeIn>=1&&en.cache.prev){
    freeCanvas(en.cache.prev.cv);en.cache.prev=null;}
  drawBeacon(en,shift,basePts);
}
var roadClipMidCache={key:null,mids:null};
function buildRoadClipPath(sc,viewR,invert,hwMul){
  ctx.beginPath();
  if(invert)ctx.rect(-60,-60,W+120,H+120);
  /* perf r1: edge midpoints cached per map (was recomputed with a
     hypot per edge per frame); squared-distance cull, same set */
  var midKey=currentMap?currentMap.id:"";
  if(roadClipMidCache.key!==midKey){
    roadClipMidCache={key:midKey,mids:EDGES.map(function(e){
      var a=NODES[e.a],b=NODES[e.b];
      return [(a.x+b.x)/2,(a.y+b.y)/2];})};
  }
  var mids=roadClipMidCache.mids;
  EDGES.forEach(function(e,ei){
    var a=NODES[e.a],b=NODES[e.b];
    var mdx=mids[ei][0]-cam.x,mdy=mids[ei][1]-cam.y;
    var mr=viewR+e.len/2;
    if(mdx*mdx+mdy*mdy>mr*mr)return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    var hw=roadDims(e.roadClass).corridor/2*(hwMul||1);
    var ox=-dy/L*hw,oy=dx/L*hw;
    var p1=toScreen(a.x+ox,a.y+oy),p2=toScreen(b.x+ox,b.y+oy),
        p3=toScreen(b.x-ox,b.y-oy),p4=toScreen(a.x-ox,a.y-oy);
    var mx=Math.min(p1[0],p2[0],p3[0],p4[0]),
        Mx=Math.max(p1[0],p2[0],p3[0],p4[0]),
        my=Math.min(p1[1],p2[1],p3[1],p4[1]),
        My=Math.max(p1[1],p2[1],p3[1],p4[1]);
    if(Mx<-30||mx>W+30||My<-30||my>H+30)return;
    ctx.moveTo(p1[0],p1[1]);ctx.lineTo(p2[0],p2[1]);
    ctx.lineTo(p3[0],p3[1]);ctx.lineTo(p4[0],p4[1]);ctx.closePath();
  });
  NODES.forEach(function(n){
    var ndx=n.x-cam.x,ndy=n.y-cam.y;
    if(ndx*ndx+ndy*ndy>viewR*viewR)return;
    var s=toScreen(n.x,n.y),r=13.4*sc;
    if(s[0]<-r-10||s[0]>W+r+10||s[1]<-r-10||s[1]>H+r+10)return;
    for(var oi=0;oi<8;oi++){
      var oa=oi/8*Math.PI*2;
      var px=s[0]+Math.cos(oa)*r,py=s[1]+Math.sin(oa)*r;
      if(oi===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();
  });
}
function drawBuildingsStack(sc){
  drawDetailLayer("base");
  var leanF=extrudeLeanF(sc);
  /* R3 P0-4: NO crossfade. The extruded pass is opaque and covers
     the baked footprint exactly (silhouette+facades+roof), so the
     baked layer stays opaque beneath it as the sliver/flat fallback
     and no frame ever shows two roof layers at partial alpha. */
  if(leanF<0.98)drawDetailLayer("buildings",1+Math.max(0,leanF));
  /* trees/parked/signals under extruded roofs: a shifted roof may
     cover a canopy, never the other way round (trees-on-roofs P1).
     Road corridor clip keeps roofs off parked cars/signals. */
  /* canopy/top layer resident from mid-dive in every city
     (to9-intro: Seattle waited to sc 1.15 and Toronto/Mumbai
     popped in hard at sc 1.1; treeless checker fabric mid-zoom).
     One continuous band, topviewLod.topLayer. */
  var topA=topviewLod(sc).topLayer;
  if(topA>0.02)drawDetailLayer("top",topA);
  drawExtrudedBuildings(sc);
}
function drawExtrudedBuildings(sc){
  if(!detailCache||!detailCache.extrude)return;
  var key=currentMap&&currentMap.id+"|"+(currentTheme?currentTheme.id:"");
  if(detailCache.key!==key)return;
  var leanF=extrudeLeanF(sc);
  if(leanF<=0.02)return; /* city scale: baked roofs are the city */
  var alpha=1; /* R3 P0-4: opaque from first lean, never a ghost */
  /* spatial grid (140m cells) built once per bake: per-frame work
     scales with what is on screen, not with city size (Tokyo filler
     alone is 3.5k entries) */
  if(!detailCache.grid){
    var grid={};
    function addToGrid(en){
      var x0=Math.floor((en.bx0-40)/140),x1=Math.floor((en.bx1+40)/140);
      var y0=Math.floor((en.by0-40)/140),y1=Math.floor((en.by1+40)/140);
      for(var gx=x0;gx<=x1;gx++)for(var gy=y0;gy<=y1;gy++){
        var kk=gx+","+gy;(grid[kk]=grid[kk]||[]).push(en);
      }
    }
    detailCache.extrude.forEach(addToGrid);
    detailCache.filler.forEach(addToGrid);
    detailCache.grid=grid;detailCache.compPx=0;detailCache.compCount=0;
  }
  /* R3 P0-6: composites rotate with the turn (see
     drawBuildingCached); rebakes are budgeted so no single frame
     pays for the whole skyline. Settled frames rebake nothing. */
  detailCache.rebakeLeft=introZoom?4:5; /* R6 perf: spread dive bakes */
  compFallbacksLastFrame=compVectorFallbacks;
  compStaleLastFrame=compStaleBlits;
  detailCache.frameBakes=0;
  detailCache.rebakeDeadline=performance.now()+6;
  detailCache.detailRebakeLeft=introZoom?(sc>1.55?40:(sc>1.1?18:8)):10; /* R7 P1-2: landing detail lands with the car */
  /* memory bound: drop composites far from the camera before the
     cap refuses a visible bake (turning sweep hit 14.2MB in R3) */
  if((detailCache.compPx||0)>2550000){ /* canvas budget eviction.
     Blockers-perf: evict radius was max(330m, view+140) while the
     gameplay half-diagonal is ~165m, so offscreen composites held
     the cap and visible buildings fell back to vector paint.
     view+90 keeps a turn's worth of margin, frees the rest. */
    var evictR=Math.hypot(W,H)/2/sc+90;
    var evict=function(list){list.forEach(function(en2){
      if(en2.cache&&Math.hypot(en2.cx-cam.x,en2.cy-cam.y)>evictR){
        detailCache.compPx-=en2.cache.px;
        detailCache.compCount--;
        freeCanvas(en2.cache.cv);
        if(en2.cache.prev)freeCanvas(en2.cache.prev.cv);
        en2.cache=null;
      }});};
    evict(detailCache.extrude);evict(detailCache.filler);
  }
  var viewR=Math.hypot(W,H)/2/sc+70;
  var vis=[],seen=new Set();
  var cx0=Math.floor((cam.x-viewR)/140),cx1=Math.floor((cam.x+viewR)/140);
  var cy0=Math.floor((cam.y-viewR)/140),cy1=Math.floor((cam.y+viewR)/140);
  for(var gx=cx0;gx<=cx1;gx++)for(var gy=cy0;gy<=cy1;gy++){
    var list=detailCache.grid[gx+","+gy]||[];
    for(var li=0;li<list.length;li++){
      var en=list[li];
      if(seen.has(en))continue;seen.add(en);
      var distC=Math.hypot(en.cx-cam.x,en.cy-cam.y);
      if(en.suppress)continue;
      if(en.isFiller&&(sc<(((typeof isDelhiTheme==="function"&&
          isDelhiTheme())||(typeof isBengaluruTheme==="function"&&
          isBengaluruTheme())||(typeof isChennaiTheme==="function"&&
          isChennaiTheme())||(typeof isLasVegasTheme==="function"&&
          isLasVegasTheme())||(typeof isLondonTheme==="function"&&
          isLondonTheme())||(typeof isNewYorkTheme==="function"&&
          isNewYorkTheme())||
          (typeof isParisTheme==="function"&&
          isParisTheme()))?0.85:1.15)||distC>230))continue;
      /* Sydney R2/Tokyo R3 P0: extruded filler resident from
         0.85 carpeted intro-mid in domino tiles and erased
         the street grid; both ride baked fabric until 1.15 */
      /* dive: baked filler fabric, real buildings lean;
         Delhi archetype filler resident from mid-dive */
      /* R3: every building leans in the dive (detail 0 paint);
         towers-only lean left low blocks as flat ghosts beside
         leaning towers. */
      if(distC>viewR+Math.hypot(en.bx1-en.bx0,en.by1-en.by0)/2)continue;
      var shift=en.flatOnly?[0,0]:extrudeShiftPx(en.facadePx*(en.leanMul||1),sc);
      if(!en.flatOnly&&Math.hypot(shift[0],shift[1])<2)continue;
      /* screen-bbox cull on the swept footprint */
      var corners=[[en.bx0,en.by0],[en.bx1,en.by0],
                   [en.bx1,en.by1],[en.bx0,en.by1]];
      var mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;
      corners.forEach(function(cn){
        var s=toScreen(cn[0],cn[1]);
        mnx=Math.min(mnx,s[0],s[0]+shift[0]);
        mxx=Math.max(mxx,s[0],s[0]+shift[0]);
        mny=Math.min(mny,s[1],s[1]+shift[1]);
        mxy=Math.max(mxy,s[1],s[1]+shift[1]);
      });
      if(mxx<-30||mnx>W+30||mxy<-30||mny>H+30)continue;
      /* detail range scales with the view (desktop frame edge is
         ~330m out; a fixed 230m cutoff flattened desktop, R2 P1) */
      /* R5 P0-1: detail resident before roofs reach readable size
         (sc 0.78, roof ~35px), not at sc 1.3 after the landing.
         Large roofs keep detail at any distance in frame. */
      var roofPx=Math.max(en.bx1-en.bx0,en.by1-en.by0)*sc;
      /* R6 perf: in the dive, sub-20px low blocks ride the baked
         layer (identical silhouette at that size), detail resident
         from 66px roofs; both restore seamlessly by landing */
      if(introZoom&&roofPx<20&&en.levels<8)continue;
      vis.push({en:en,shift:shift,
        depth:en.cx*EXTRUDE.leanXR+en.cy,
        detail:((sc>=1.3&&distC<Math.max(300,viewR*0.98))||
          (sc>=(introZoom?0.66:0.78)&&roofPx>(introZoom?
            (((typeof isDelhiTheme==="function"&&isDelhiTheme())||
              (typeof isBengaluruTheme==="function"&&
               isBengaluruTheme())||
              (typeof isChennaiTheme==="function"&&
               isChennaiTheme()))?
              26:40):58)))?1:0}); /* R7 P1-2; archetypes
              resident earlier in the dive */
    }
  }
  if(detailCache.extrudeStats){
    detailCache.extrudeStats.lastVis=vis.length;
    detailCache.extrudeStats.compMB=
      Math.round((detailCache.compPx||0)*4/104857.6)/10;
    detailCache.extrudeStats.compCount=detailCache.compCount||0;
  }
  if(!vis.length)return;
  /* Painter order along the world lean axis (far NE first, near
     SW last): invariant through heading change. Screen-Y sort
     flipped overlapping roofs/facades mid-turn (pop). */
  vis.sort(function(u,v){return v.depth-u.depth;});
  var cacheable=leanF>0.5; /* R5 P0-1: composites resident from mid-dive (sc~0.82), scale-blitted to landing, no detail pop */
  ctx.save();
  buildRoadClipPath(sc,viewR,true,1.02); /* roofs/facades stop at the kerb: no spill over road edges (round-02 P1) */
  ctx.clip("evenodd");
  ctx.globalAlpha=alpha;
  vis.forEach(function(v){
    var basePts=[];
    for(var i=0;i+1<v.en.flat.length;i+=2)
      basePts.push(toScreen(v.en.flat[i],v.en.flat[i+1]));
    drawBuildingCached(v.en,sc,v.shift,basePts,v.detail,cacheable);
  });
  ctx.restore();
}
/* POI name labels: readability over detail. Menu backdrop shows a few
   neon names; in gameplay only landmarks (culture) label, small and
   dim slate so they never compete with cones/badges, fading further
   during a pursuit, and never drawn near the player or a police car. */
function drawPoiLabels(sc,viewR){
  /* Mumbai R2 P0: no POI labels - landmarks read in-scene */
  if(typeof isMumbaiTheme==="function"&&isMumbaiTheme())return;
  if(typeof isDelhiTheme==="function"&&isDelhiTheme())return;
  if(typeof isBengaluruTheme==="function"&&isBengaluruTheme())
    return;
  if(typeof isChennaiTheme==="function"&&isChennaiTheme())
    return;
  /* Las Vegas: OSM POI names are casino brands; never label */
  if(typeof isLasVegasTheme==="function"&&isLasVegasTheme())
    return;
  if(typeof isLondonTheme==="function"&&isLondonTheme())
    return;
  if(typeof isNewYorkTheme==="function"&&isNewYorkTheme())
    return;
  if(typeof isTokyoTheme==="function"&&isTokyoTheme())
    return;
  if(typeof isParisTheme==="function"&&isParisTheme())
    return;
  if((typeof isSydneyTheme==="function"&&isSydneyTheme())||
     (typeof isDubaiTheme==="function"&&isDubaiTheme())||
     (typeof isPondicherryTheme==="function"&&
      isPondicherryTheme()))
    return; /* landmarks read in-scene, no POI labels */
  var d=currentMap&&currentMap.details;
  if(!d||!d.pois)return;
  if(!G||introZoom)return; /* menu/intro: no POI labels */
  var neon=(currentTheme&&currentTheme.neon)||{};
  var inGame=!!G;
  if(G&&(G.phase==="escaped"||G.phase==="busted"))return;
  var pursuit=inGame&&(G.seenNow||G.searching||G.busted>0.02||
    G.police.some(function(pol){return pol.following||pol.mode==="chase"||
      pol.visible||pol.eye>0.05;}));
  if(pursuit)return; /* no labels at all while hunted */
  var maxLabels=3;
  var cands=d.pois.filter(function(poi){
    if(inGame&&poi[2]!=="culture")return false;
    return Math.hypot(poi[0]-cam.x,poi[1]-cam.y)<viewR*0.72;
  }).sort(function(a,b){
    return Math.hypot(a[0]-cam.x,a[1]-cam.y)-
           Math.hypot(b[0]-cam.x,b[1]-cam.y);
  }).slice(0,14);
  var avoid=[];
  if(inGame){
    avoid.push(toScreen(G.player.x,G.player.y));
    G.police.forEach(function(pol){avoid.push(toScreen(pol.x,pol.y));});
  }
  var placed=[];
  ctx.font=inGame?"700 10px system-ui":"700 10px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.globalAlpha=0.96; /* R3 P1: was 0.5 over a 0.62 pill = grey-on-brown */
  cands.forEach(function(poi){
    if(placed.length>=maxLabels)return;
    var s=toScreen(poi[0],poi[1]);
    if(s[0]<44||s[0]>W-44||s[1]<((G&&G.hudH)||90)+16||s[1]>H-72)return;
    for(var i=0;i<placed.length;i++)
      if(Math.abs(placed[i][0]-s[0])<96&&Math.abs(placed[i][1]-s[1])<22)return;
    for(var j=0;j<avoid.length;j++)
      if(Math.hypot(avoid[j][0]-s[0],avoid[j][1]-s[1])<78)return;
    var lw=ctx.measureText(poi[3]).width+14;
    /* route dashes run up the screen centre: shift the pill aside
       instead of letting the arrow strike through the name (P1) */
    if(Math.abs(s[0]-W/2)<lw/2+14)
      s=[s[0]+(s[0]<W/2?-1:1)*(lw/2+22),s[1]];
    if(s[0]<lw/2+6||s[0]>W-lw/2-6)return;
    placed.push(s);
    var anchorS=toScreen(poi[0],poi[1]);
    ctx.strokeStyle="rgba(205,225,248,.4)";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(s[0],s[1]-5);
    ctx.lineTo(anchorS[0],anchorS[1]);ctx.stroke();
    ctx.fillStyle="rgba(205,225,248,.7)";
    ctx.beginPath();ctx.arc(anchorS[0],anchorS[1],2,0,7);ctx.fill();
    ctx.fillStyle="rgba(6,10,17,.84)";
    roundRect(s[0]-lw/2,s[1]-23,lw,18,9);ctx.fill();
    ctx.strokeStyle="rgba(205,225,248,.34)";ctx.lineWidth=1;
    roundRect(s[0]-lw/2,s[1]-23,lw,18,9);ctx.stroke();
    ctx.fillStyle="#eaf2fc";
    ctx.fillText(poi[3],s[0],s[1]-13.5);
  });
  ctx.globalAlpha=1;
}

/* District-zoom landmark label: quiet in-scene confirmation text
   under the plan form, district band only (fades out before street
   zoom, never in gameplay). No pill, pin, leader or legend: the
   silhouette carries identity, the word only confirms it. */
function drawLandmarkLabel(x,y,text,sc,dyPx){
  if(sc<0.3||sc>1.25)return;
  var s=toScreen(x,y);
  if(s[0]<30||s[0]>W-30||s[1]<40||s[1]>H-30)return;
  var fade=Math.min(1,(sc-0.3)/0.14,(1.25-sc)/0.2);
  ctx.save();
  ctx.globalAlpha=0.92*Math.max(0,fade);
  ctx.font="700 9.5px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";
  var lx=Math.max(52,Math.min(W-52,s[0])),ly=s[1]+(dyPx||34);
  ctx.strokeStyle="rgba(5,8,13,.82)";ctx.lineWidth=3;
  ctx.lineJoin="round";ctx.strokeText(text,lx,ly);
  ctx.fillStyle="rgba(243,238,226,.96)";
  ctx.fillText(text,lx,ly);
  ctx.restore();
}
/* Landmark silhouette: original procedural shapes, one per city,
   placed off-road (map.landmark from OSM graph analysis; Seattle/
   Toronto/Chennai use a bounds-corner plaza point). Recognisable
   in 3 seconds without the label; label is small confirmation. */
function drawLandmark(sc){
  var th=currentTheme;if(!th||!th.landmarkKind)return;
  if(typeof isTorontoTheme==="function"&&isTorontoTheme()){
    drawTorontoScene(sc);return; /* true form + true site */
  }
  if(typeof isMumbaiTheme==="function"&&isMumbaiTheme()){
    drawMumbaiScene(sc);return; /* Gateway/CSMT true sites */
  }
  if(typeof isDelhiTheme==="function"&&isDelhiTheme()){
    drawDelhiScene(sc);return; /* CP/India Gate true sites */
  }
  if(typeof isBengaluruTheme==="function"&&isBengaluruTheme()){
    drawBengaluruScene(sc);return; /* Vidhana/Cubbon/MG true sites */
  }
  if(typeof isChennaiTheme==="function"&&isChennaiTheme()){
    drawChennaiScene(sc);return; /* LIC/Central/Marina true sites */
  }
  if(typeof isLasVegasTheme==="function"&&isLasVegasTheme()){
    drawLasVegasScene(sc);return; /* Sphere/lake/tower/pylons */
  }
  if(typeof isLondonTheme==="function"&&isLondonTheme()){
    drawLondonScene(sc);return; /* Thames/wheel/twin towers */
  }
  if(typeof isNewYorkTheme==="function"&&isNewYorkTheme()){
    drawNewYorkScene(sc);return; /* Empire/Chrysler/Times Sq */
  }
  if(typeof isTokyoTheme==="function"&&isTokyoTheme()){
    drawTokyoScene(sc);return; /* Skytree/Tower/Shibuya true sites */
  }
  if(typeof isParisTheme==="function"&&isParisTheme()){
    drawParisScene(sc);return; /* Eiffel/Arc/Seine true sites */
  }
  if(typeof isSydneyTheme==="function"&&isSydneyTheme()){
    drawSydneyScene(sc);return; /* Opera shells/Bridge true sites */
  }
  if(typeof isDubaiTheme==="function"&&isDubaiTheme()){
    drawDubaiScene(sc);return; /* Burj needle true site */
  }
  if(typeof isPondicherryTheme==="function"&&
     isPondicherryTheme()){
    drawPondicherryScene(sc);return; /* lighthouse true site */
  }
  var lm=null;
  if(th.id==="seattle"){
    lm={x:SEA.needle.x,y:SEA.needle.y}; /* true position, Seattle Center */
  }else if(typeof LEVELS!=="undefined"&&LEVELS[0]&&NODES[LEVELS[0].start]){
    var sn=NODES[LEVELS[0].start];
    var hn=NODES[LEVELS[0].startTo]||sn;
    var hx=hn.x-sn.x,hy=hn.y-sn.y,hl=Math.hypot(hx,hy)||1;hx/=hl;hy/=hl;
    /* ahead + to the side of spawn heading: fully in frame, off road */
    lm={x:sn.x+hx*40-hy*40,y:sn.y+hy*40+hx*40};
  }else if(currentMap&&currentMap.landmark)lm=currentMap.landmark;
  /* Seattle scene landmarks (reference: depicted in-scene, no
     markers/labels): ferry on the water, Great Wheel + arena +
     stadium placed by bounds fraction, drawn under the main mark. */
  if(th.id==="seattle")drawSeattleScene(sc);
  var s=toScreen(lm.x,lm.y);
  if(s[0]<-200||s[0]>W+200||s[1]<-200||s[1]>H+200)return;
  /* Plan-view footprint, rotating with the world (camPhi), sized in
     metres like a real roof: u = px per metre at landmark scale.
     2.5D: the mark itself rides at its real height (same screen
     lean as buildings); shadow + plaza stay on the ground. */
  var u=Math.max(0.35,sc)*0.84,kind=th.landmarkKind;
  /* R5 P0-3: Needle is an intro identity asset: 2.5x at intro
     scale tapering to 1.35x in gameplay, readable saucer + legs */
  if(kind==="needle")u*=sc<0.9?2.5:(sc<1.6?1.95:1.35);
  var lmH={needle:184,cntower:553,tokyotower:240,burj:300,eiffel:180,
    bigben:96,lighthouse:60,sphere:112,gateway:42,indiagate:42,
    vidhana:46,opera:65,skyline:70}[kind]||40;
  var lmShift=extrudeShiftForHeight(lmH,sc);
  var lit={needle:"#a8d8f0",cntower:"#f0b0a8",gateway:"#f0d090",
    indiagate:"#f0c090",vidhana:"#c8e0a0",lighthouse:"#f5e3ae",
    bigben:"#f0d890",skyline:"#b8cdea",tokyotower:"#f0a8b0",
    eiffel:"#f0d090",opera:"#e8f2f8",sphere:"#e8a8e8",burj:"#f5e3ae"}[kind]||"#e8eef8";
  /* long SE shadow + plaza disc on the ground plane: offset grows
     with landmark height, the mark sits IN the city fabric */
  ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(camPhi);
  if(kind==="needle"){ /* R6 P2-1: softer two-step shadow, -30% */
    ctx.fillStyle="rgba(0,0,0,.05)";ctx.beginPath(); /* R7 P2-3 */
    ctx.ellipse(24*u,28*u,30*u,12*u,0.72,0,7);ctx.fill();
  }
  ctx.fillStyle=kind==="needle"?"rgba(0,0,0,.1)":"rgba(0,0,0,.26)"; /* R7 P2-3 */
  ctx.beginPath();
  if(kind==="needle") /* long cast shadow sells the height top-down */
    ctx.ellipse(22*u,26*u,25*u,9.5*u,0.72,0,7);
  else
    ctx.ellipse((8+Math.abs(lmShift[1])*0.22/u)*u,
      (10+Math.abs(lmShift[1])*0.3/u)*u,16*u,10*u,0.6,0,7);
  ctx.fill();
  ctx.fillStyle="rgba(24,32,42,.34)";
  ctx.beginPath();ctx.arc(0,0,16.5*u,0,7);ctx.fill();
  ctx.strokeStyle="rgba(200,215,235,.1)";ctx.lineWidth=Math.max(1,0.8*u);
  ctx.beginPath();ctx.arc(0,0,16.5*u,0,7);ctx.stroke();
  ctx.restore();
  ctx.save();ctx.translate(s[0]+lmShift[0],s[1]+lmShift[1]);
  ctx.rotate(camPhi);
  ctx.fillStyle="rgba(38,48,62,.95)";
  ctx.strokeStyle=lit;ctx.lineWidth=Math.max(1.1,0.9*u);
  function disc(r,fill){ctx.beginPath();ctx.arc(0,0,r*u,0,7);
    if(fill)ctx.fill();ctx.stroke();}
  function leg(x1,y1,x2,y2,w){
    ctx.strokeStyle="rgba(30,40,54,.95)";ctx.lineWidth=w*u;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(x1*u,y1*u);ctx.lineTo(x2*u,y2*u);ctx.stroke();
    ctx.strokeStyle=lit;ctx.lineWidth=Math.max(1,0.55*u);
    ctx.beginPath();ctx.moveTo(x1*u,y1*u);ctx.lineTo(x2*u,y2*u);ctx.stroke();
  }
  if(kind==="needle"||kind==="cntower"||kind==="tokyotower"){
    /* saucer at height: tripod legs run from ground feet (local
       plan feet minus the inverse-rotated lean) up to the rim,
       then rim, window band, hub, spire dot */
    var invX=(Math.cos(camPhi)*lmShift[0]+Math.sin(camPhi)*lmShift[1])/u,
        invY=(-Math.sin(camPhi)*lmShift[0]+Math.cos(camPhi)*lmShift[1])/u;
    var footR=kind==="needle"?23:17;
    for(var i=0;i<3;i++){
      var a=i/3*Math.PI*2+0.5;
      leg(Math.cos(a)*footR-invX,Math.sin(a)*footR-invY,
        Math.cos(a)*4,Math.sin(a)*4,kind==="needle"?3.1:3.2);
      if(kind==="needle"){ /* R6 P2-1: small elliptical pads, not drone feet */
        ctx.fillStyle="rgba(70,88,106,.98)";ctx.beginPath();
        ctx.ellipse((Math.cos(a)*footR-invX)*u,(Math.sin(a)*footR-invY)*u,
          2.3*u,1.5*u,a,0,7);ctx.fill();
        ctx.strokeStyle="rgba(190,214,240,.5)";ctx.lineWidth=1;ctx.stroke();
      }
    }
    disc(12.5,true);
    ctx.fillStyle="rgba(255,214,150,.75)";disc(10.6,false);
    if(kind==="needle"){ /* warm window band + mast + lit rim (R7 P2-3) */
      ctx.strokeStyle="rgba(255,205,140,.95)";ctx.lineWidth=Math.max(1.8,2.1*u);
      ctx.beginPath();ctx.arc(0,0,11.4*u,0,7);ctx.stroke();
      ctx.strokeStyle="rgba(255,226,170,.9)";ctx.lineWidth=Math.max(1.4,1.5*u);
      ctx.beginPath();ctx.arc(0,0,12.5*u,-2.4,-0.5);ctx.stroke(); /* SE warm rim */
      ctx.strokeStyle="rgba(190,228,255,.55)";
      ctx.beginPath();ctx.arc(0,0,12.5*u,0.7,2.2);ctx.stroke();
    }
    ctx.fillStyle="rgba(52,66,84,.95)";disc(8.6,true);
    ctx.strokeStyle=lit;
    for(var sp2=0;sp2<12;sp2++){
      var sa=sp2/12*Math.PI*2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(sa)*8.6*u,Math.sin(sa)*8.6*u);
      ctx.lineTo(Math.cos(sa)*12.5*u,Math.sin(sa)*12.5*u);ctx.stroke();
    }
    ctx.fillStyle="#f5e9c8";disc(2.6,true);
    ctx.fillStyle="#fff6da";
    ctx.beginPath();ctx.arc(0,0,Math.max(1.4,1.1*u),0,7);ctx.fill();
  }else if(kind==="burj"){
    /* three-petal Y footprint */
    for(var i2=0;i2<3;i2++){
      var a2=i2/3*Math.PI*2-Math.PI/2;
      ctx.save();ctx.rotate(a2);
      ctx.fillStyle="rgba(44,56,72,.95)";
      ctx.beginPath();
      ctx.moveTo(0,-3.4*u);ctx.lineTo(17*u,-1.4*u);
      ctx.lineTo(19*u,0);ctx.lineTo(17*u,1.4*u);ctx.lineTo(0,3.4*u);
      ctx.closePath();ctx.fill();ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle="#f5e9c8";disc(3,true);
  }else if(kind==="eiffel"){
    /* square plan: four legs, X braces, inner platform square */
    ctx.strokeRect(-14*u,-14*u,28*u,28*u);
    ctx.strokeRect(-8*u,-8*u,16*u,16*u);
    [[-14,-14],[14,-14],[14,14],[-14,14]].forEach(function(cn){
      leg(cn[0],cn[1],cn[0]*0.57,cn[1]*0.57,3.4);
      ctx.fillStyle="rgba(52,66,84,.95)";
      ctx.fillRect((cn[0]-2.6)*u,(cn[1]-2.6)*u,5.2*u,5.2*u);
      ctx.strokeRect((cn[0]-2.6)*u,(cn[1]-2.6)*u,5.2*u,5.2*u);
    });
    ctx.beginPath();
    ctx.moveTo(-8*u,-8*u);ctx.lineTo(8*u,8*u);
    ctx.moveTo(8*u,-8*u);ctx.lineTo(-8*u,8*u);ctx.stroke();
    ctx.fillStyle="#f5e9c8";disc(2.2,true);
  }else if(kind==="bigben"){
    ctx.fillRect(-7*u,-7*u,14*u,14*u);ctx.strokeRect(-7*u,-7*u,14*u,14*u);
    ctx.strokeRect(-10*u,-10*u,20*u,20*u);
    ctx.fillStyle="#ffe9a8";disc(4.6,true);
    ctx.strokeStyle="rgba(40,34,16,.9)";
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-3.6*u);
    ctx.moveTo(0,0);ctx.lineTo(2.6*u,1.4*u);ctx.stroke();
  }else if(kind==="opera"){
    /* shell fan in plan: nested arcs opening to the water side */
    for(var sh=0;sh<3;sh++){
      ctx.fillStyle="rgba("+(210-sh*22)+","+(222-sh*18)+","+(232-sh*14)+",.92)";
      ctx.beginPath();
      ctx.moveTo((-16+sh*4)*u,10*u);
      ctx.quadraticCurveTo((-13+sh*4)*u,(-15+sh*3)*u,(2+sh*4)*u,10*u);
      ctx.quadraticCurveTo((-7+sh*4)*u,(2+sh*2)*u,(-16+sh*4)*u,10*u);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
  }else if(kind==="sphere"){
    var grd=ctx.createRadialGradient(-6*u,-6*u,2,0,0,17*u);
    grd.addColorStop(0,"#ff9ec4");grd.addColorStop(0.55,"#8a5cff");
    grd.addColorStop(1,"#160a33");ctx.fillStyle=grd;
    ctx.globalAlpha=0.9;disc(16.5,true);ctx.globalAlpha=1;
    ctx.strokeStyle="rgba(255,255,255,.35)";
    [12,7].forEach(function(rr){disc(rr,false);});
    for(var dt2=0;dt2<16;dt2++){
      var da=dt2/16*Math.PI*2;
      ctx.fillStyle="rgba(255,255,255,.65)";
      ctx.beginPath();
      ctx.arc(Math.cos(da)*13.8*u,Math.sin(da)*13.8*u,
        Math.max(1,0.8*u),0,7);ctx.fill();
    }
  }else if(kind==="gateway"||kind==="indiagate"){
    /* arch in plan: two piers, span band, courtyard, dome circle */
    ctx.fillRect(-16*u,-6*u,9*u,12*u);ctx.strokeRect(-16*u,-6*u,9*u,12*u);
    ctx.fillRect(7*u,-6*u,9*u,12*u);ctx.strokeRect(7*u,-6*u,9*u,12*u);
    ctx.fillRect(-16*u,-9*u,32*u,5*u);ctx.strokeRect(-16*u,-9*u,32*u,5*u);
    ctx.fillRect(-16*u,4*u,32*u,5*u);ctx.strokeRect(-16*u,4*u,32*u,5*u);
    disc(5.2,true);
    ctx.fillStyle="#f5e9c8";disc(2,true);
  }else if(kind==="vidhana"){
    ctx.fillRect(-19*u,-8*u,38*u,16*u);ctx.strokeRect(-19*u,-8*u,38*u,16*u);
    ctx.strokeRect(-15*u,-5*u,30*u,10*u);
    for(var c2=-4;c2<=4;c2++){
      ctx.fillStyle="rgba(220,232,200,.8)";
      ctx.beginPath();ctx.arc(c2*4.2*u,-8*u,Math.max(1,0.9*u),0,7);ctx.fill();
      ctx.beginPath();ctx.arc(c2*4.2*u,8*u,Math.max(1,0.9*u),0,7);ctx.fill();
    }
    ctx.fillStyle="rgba(58,72,60,.95)";disc(6.4,true);
    ctx.fillStyle="#eef3d8";disc(2.4,true);
  }else if(kind==="lighthouse"){
    /* tower disc + rotating beam wedge in plan */
    var beamA=performance.now()/4200%(Math.PI*2);
    ctx.fillStyle="rgba(255,233,168,.16)";
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.arc(0,0,34*u,beamA-0.16,beamA+0.16);ctx.closePath();ctx.fill();
    disc(7.5,true);
    ctx.strokeStyle="rgba(180,60,50,.85)";disc(5.4,false);
    ctx.fillStyle="#fff3c4";disc(3,true);
  }else{ /* skyline: cluster of roof plans with parapets + HVAC */
    [[-15,-9,13,11],[-3,-14,11,15],[8,-8,12,10],[-11,3,14,10],[4,4,13,12]]
    .forEach(function(bd,bi){
      ctx.fillStyle="rgba("+(40+bi*5)+","+(52+bi*4)+","+(68+bi*3)+",.95)";
      ctx.fillRect(bd[0]*u,bd[1]*u,bd[2]*u,bd[3]*u);
      ctx.strokeRect(bd[0]*u,bd[1]*u,bd[2]*u,bd[3]*u);
      ctx.strokeRect((bd[0]+1.8)*u,(bd[1]+1.8)*u,(bd[2]-3.6)*u,(bd[3]-3.6)*u);
      ctx.fillStyle="rgba(255,214,150,.55)";
      ctx.fillRect((bd[0]+3)*u,(bd[1]+3)*u,3*u,2.2*u);
    });
  }
  ctx.restore();
}
/* =====================================================================
   SEATTLE MAP-MATCH BACKDROP (render only; graph/sim untouched)
   The playable graph is downtown (Alaskan Way to 7th, James to Pike).
   The realistic top view Ganesh pointed at is wider: Elliott Bay and
   its finger piers SW, the diagonal downtown grid, Denny Way seam,
   Seattle Center + Space Needle NW, Lake Union NE, I-5 east, the
   stadiums south. This layer bakes that city once, procedurally, in
   the map's own metre frame (x east, y north), anchored to the graph:
   the shoreline runs just west of the Alaskan Way nodes, the Great
   Wheel sits on its pier off Spring/Seneca, Pike Place west of 1st.
   Original art, no imagery. Landmarks at true relative positions;
   sizes slightly exaggerated so they read at intro scale.
   ===================================================================== */
var SEA={
  needle:{x:-455,y:985},arena:{x:-720,y:1180},
  memorial:{x:-270,y:1150},fountain:{x:-545,y:1125},
  wheel:{x:-362,y:-18},market:{x:-392,y:178}, /* west of 1st Ave at Union: in gameplay frame */
  lumen:{x:270,y:-1010},tmobile:{x:355,y:-1340},
  ferry:{x:-790,y:-150},ferry2:{x:-1010,y:640},
  colman:{x:-392,y:-215},aquarium:{x:-398,y:92},
  smith:{x:-118,y:-612},columbia:{x:-72,y:-208},
  library:{x:8,y:-362},kingSt:{x:332,y:-792},
  spheres:{x:218,y:452},westlake:{x:-98,y:428},
  /* intro frame: bay SW, downtown centre-right, centre NW, lake NE */
  frame:{x:-340,y:390,w:1750,h:3790}
};
/* Shoreline control points, south to north. Elliott Bay curves:
   the downtown reach bows west around the piers, then the shore
   sweeps NW past Seattle Center toward Magnolia. seaShoreX is a
   Hermite spline through the points (tangents from neighbours,
   clamped near the segment chord so it never crosses Alaskan Way),
   sampled densely by backdrop, detail cut and gameplay water so
   all three agree and no straight diagonal shows at gameplay. */
var SEA_SHORE=[[180,-1900],[60,-1450],[-40,-1080],[-170,-760],
  [-270,-470],[-305,-360],[-320,-260],[-342,-160],[-352,-60],
  [-382,30],[-398,120],[-440,225],[-472,330],[-535,445],
  [-588,560],[-762,880],[-1050,1350],[-1500,2050],[-1900,2600]];
function seaShoreX(y){
  var pts=SEA_SHORE;
  if(y<=pts[0][1])return pts[0][0];
  for(var i=1;i<pts.length;i++){
    if(y<=pts[i][1]){
      var a=pts[i-1],b=pts[i],dy=(b[1]-a[1])||1,f=(y-a[1])/dy;
      var pa=pts[Math.max(0,i-2)],nb=pts[Math.min(pts.length-1,i+1)];
      var ma=(b[0]-pa[0])/((b[1]-pa[1])||1)*dy;
      var mb=(nb[0]-a[0])/((nb[1]-a[1])||1)*dy;
      var f2=f*f,f3=f2*f;
      var x=(2*f3-3*f2+1)*a[0]+(f3-2*f2+f)*ma+
            (-2*f3+3*f2)*b[0]+(f3-f2)*mb;
      var lo=Math.min(a[0],b[0])-7,hi=Math.max(a[0],b[0])+7;
      return Math.max(lo,Math.min(hi,x));
    }
  }
  return pts[pts.length-1][0];
}
/* Sampled shore points [x+off,y] every stepM, south to north. */
function seaShorePts(off,stepM,y0,y1){
  var pts=[];
  for(var y=y0;y<=y1;y+=stepM)pts.push([seaShoreX(y)+off,y]);
  pts.push([seaShoreX(y1)+off,y1]);
  return pts;
}
function seaInLake(x,y){ /* Lake Union, curved south shore ~y1620 */
  if(y<1560)return false;
  var south=1620+Math.max(0,(x-420))*0.12-Math.max(0,(120-x))*0.55
    +Math.sin((x-80)/260)*26;
  return x>40&&x<1080&&y>south;
}
var seaBackdrop=null,seaBakeJob=null;
var seaBakeStats=newBakeStats();
/* Chunked backdrop bake (ASSETS section 15): generator with slice
   boundaries between districts/sections; driver runs <=8ms slices
   from the menu so neither menu nor intro start freezes on a
   synchronous whole-city paint. k=0.46px/m (blockers-perf: was
   0.58): intro fit is ~0.22px/m so the plate is still >2x
   supersampled where it is the city, backdrop alpha is 0 by
   gameplay scale, and resident canvas drops 20.44MB -> 12.86MB.
   The freed 7.6MB funds the larger building-composite cache
   below, which is where frame time actually went. */
function* buildSeattleBackdropGen(){
  var minX=-2000,maxX=1250,minY=-2050,maxY=2850,k=0.46;
  var c=document.createElement("canvas");
  c.width=Math.ceil((maxX-minX)*k);c.height=Math.ceil((maxY-minY)*k);
  var g=c.getContext("2d");
  function X(x){return (x-minX)*k;} function Y(y){return (maxY-y)*k;}
  function path(pts){g.beginPath();pts.forEach(function(p,i){
    if(i===0)g.moveTo(X(p[0]),Y(p[1]));else g.lineTo(X(p[0]),Y(p[1]));});}
  /* quadratic-through-midpoints: arterials and shore strokes curve */
  function smoothPath(pts){
    g.beginPath();
    if(pts.length<3){path(pts);return;}
    g.moveTo(X(pts[0][0]),Y(pts[0][1]));
    for(var i=1;i<pts.length-1;i++){
      var mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;
      g.quadraticCurveTo(X(pts[i][0]),Y(pts[i][1]),X(mx),Y(my));
    }
    var last=pts[pts.length-1];
    g.lineTo(X(last[0]),Y(last[1]));
  }
  function hash(x,y){return detailHash(x*1.37,y*0.91);}
  var SEA_CELL_ONE=[0,0,1,1],SEA_CELL_LEFT=[-0.25,0,0.5,1],
    SEA_CELL_RIGHT=[0.25,0,0.5,1];
  var roofs=["#5a626c","#6e767f","#7d7a72","#8a7a66","#97928a",
    "#4e6478","#8a5f4c","#66584a","#46525e","#aaa49a","#3d5a72"];
  /* land base: dark blue-grey city ground, greener NW (Queen Anne) */
  g.fillStyle="#353c45";g.fillRect(0,0,c.width,c.height); /* matches detail alley tone */
  var qg=g.createRadialGradient(X(-800),Y(1400),40,X(-800),Y(1400),900*k);
  qg.addColorStop(0,"rgba(46,74,52,.55)");qg.addColorStop(1,"rgba(46,74,52,0)");
  g.fillStyle=qg;g.fillRect(0,0,c.width,c.height);
  var dg=g.createRadialGradient(X(0),Y(0),40,X(0),Y(0),850*k);
  dg.addColorStop(0,"rgba(74,62,48,.4)");dg.addColorStop(1,"rgba(74,62,48,0)");
  g.fillStyle=dg;g.fillRect(0,0,c.width,c.height);

  /* ---- building fabric by district: rooftops fill the blocks,
     streets are the golden gaps between them (satellite read) ---- */
  function* fabric(cx,cy,w,h,ang,bw,bh,green,small,pal){
    var palRoofs=(pal&&pal.roofs)||roofs;
    var palTone=(pal&&pal.tone)||1;
    var ca=Math.cos(ang),sa=Math.sin(ang);
    /* downtown lattice stays exact (detail-layer alignment);
       every other district jitters so the fabric is not checkerboard */
    var jitter=!(bw===62&&cx===60&&cy===-60);
    for(var u=-w/2,rowI=0;u<w/2;u+=bw,rowI++){
      yield "fabric row"; /* perf r1: 2 columns was a >50ms slice */
      for(var v=-h/2,vi=0;v<h/2;v+=bh,vi++){
      if(vi%2===1)yield "fabric row";
      /* fabric coherence: blocks stay on the street lattice
         (was +-17% cell scatter, streets dissolved) */
      var ju=jitter?(hash(u*0.37+cx,v*0.41)-0.5)*bw*0.12:0;
      var jv=jitter?(hash(v*0.43,u*0.31+cy)-0.5)*bh*0.12:0;
      var x=cx+(u+ju)*ca-(v+jv)*sa,y=cy+(u+ju)*sa+(v+jv)*ca;
      if(x<seaShoreX(y)+26||seaInLake(x,y))continue;
      /* R4 P1-2 ghost source: non-downtown fabric under the downtown
         plat double-exposed through the detail cross-fade. Inside the
         plat only the downtown lattice (which the detail layer
         matches cell for cell) may draw. */
      if(jitter){
        var ddx=x-60,ddy=y+60;
        var du=ddx*Math.cos(0.555)+ddy*Math.sin(0.555);
        var dv=-ddx*Math.sin(0.555)+ddy*Math.cos(0.555);
        if(Math.abs(du)<860&&Math.abs(dv)<1010)continue;
      }
      if(Math.hypot(x-SEA.fountain.x,y-SEA.fountain.y)<150)continue;
      if(Math.hypot(x-SEA.lumen.x,y-SEA.lumen.y)<165)continue;
      if(Math.hypot(x-SEA.tmobile.x,y-SEA.tmobile.y)<165)continue;
      var hh=hash(x,y);
      if(hh<0.04)continue; /* vacant lot / plaza */
      g.save();g.translate(X(x),Y(y));g.rotate(-ang);
      if(hh>=green&&hh<green+0.1&&bw===62){ /* surface parking, matches detail */
        g.fillStyle="#2e343c";
        g.fillRect(-bw*k/2+2,-bh*k/2+2,bw*k-4,bh*k-4);
        g.strokeStyle="rgba(230,238,248,.22)";g.lineWidth=Math.max(1,0.8*k);
        for(var st2=0;st2<7;st2++){
          g.beginPath();
          g.moveTo((-28+st2*9.3)*k,-24*k);g.lineTo((-28+st2*9.3)*k,-8*k);
          g.moveTo((-28+st2*9.3)*k,8*k);g.lineTo((-28+st2*9.3)*k,24*k);
          g.stroke();
          var ch4=hash(x+st2*19,y-st2*7);
          if(ch4>0.45){
            g.fillStyle=PARK_CAR_COLS[st2%4];
            g.fillRect((-26.5+st2*9.3)*k,(ch4>0.72?11:-21)*k,5.6*k,10*k);
          }
        }
        g.restore();continue;
      }
      if(hh<green&&fabricInCanopy(x,y)){ /* canopy mass lot, cluster core (r2) */
        g.fillStyle="rgba(24,44,30,.92)";
        g.fillRect(-bw*k/2+2,-bh*k/2+2,bw*k-4,bh*k-4);
        g.strokeStyle="rgba(198,180,142,.34)";
        g.lineWidth=Math.max(1.2,2.2*k);g.lineCap="round";
        g.beginPath();g.moveTo(-bw*k/2,bh*k*0.24);
        g.quadraticCurveTo(0,-bh*k*0.26,bw*k/2,bh*k*0.14);g.stroke();
        for(var ti=0;ti<8;ti++){
          var th=hash(x+ti*17,y-ti*11);
          var bcx=(th-0.5)*bw*k*0.82,bcy=(hash(y,ti)-0.5)*bh*k*0.82;
          var bcr=(3.8+th*5.4)*k;
          g.fillStyle="rgba(0,0,0,.4)";g.beginPath();
          g.arc(bcx+bcr*0.28,bcy+bcr*0.36,bcr*0.94,0,7);g.fill();
          g.fillStyle=th>0.6?"rgba(46,92,56,.97)":"rgba(28,60,38,.97)";
          g.beginPath();g.arc(bcx,bcy,bcr,0,7);g.fill();
          g.fillStyle="rgba(130,190,140,.18)";g.beginPath();
          g.arc(bcx-bcr*0.3,bcy-bcr*0.36,bcr*0.42,0,7);g.fill();
        }
        g.restore();continue;
      }
      /* 1 big roof or 2-4 small ones per block */
      var split=hh>0.34?1:2; /* r2 merged parcels, matches detail */
      var towerF=Math.max(0,1-Math.hypot(x-40,y-40)/780); /* downtown core */
      /* perf round-02: indexed loop, no cells array/closure per cell */
      for(var ci=0;ci<split;ci++){
        var cell=split===1?SEA_CELL_ONE:
          (ci===0?SEA_CELL_LEFT:SEA_CELL_RIGHT);
        var ch=hash(x+ci*31,y-ci*23);
        /* R3 P1-2: jitter cell size/offset as well as tone, every
           district: a regular tile grid is the seam's tell */
        var rw=(bw*cell[2]-8-ch*8)*(0.8+hash(y+ci*7,x)*0.38)*k,
            rh=(bh*cell[3]-8-ch*7)*(0.8+hash(x-ci*11,y)*0.38)*k;
        var rx=(cell[0]*bw+(hash(x+ci,y)-0.5)*7)*k,
            ry=(cell[1]*bh+(hash(y-ci,x)-0.5)*7)*k;
        var shOff=(2+towerF*towerF*13*(0.4+ch))*k;
        g.fillStyle="rgba(4,8,16,.42)";
        g.fillRect(rx-rw/2+shOff,ry-rh/2+shOff*1.25,rw,rh);
        /* 2.5D wall plane: SE facade strip height-scaled by the
           downtown tower factor, roof drawn over its NW part */
        var wallH=Math.min(rh*0.42,(1.5+towerF*towerF*(7+ch*13))*k);
        g.fillStyle=towerF>0.35&&ch>0.5?"rgba(38,54,72,.95)":
          "rgba(52,46,44,.95)";
        g.fillRect(rx-rw/2+wallH*0.38,ry-rh/2+wallH,rw,rh);
        if(towerF>0.35&&ch>0.5){ /* glass tower roof, desaturated */
          g.fillStyle=desatHex("#4e708e",0.34,
            0.66+0.2*fabricValue(x,y)+(ch-0.5)*0.04);
        }else{
          g.fillStyle=desatHex(fabricRoofHex(palRoofs,x,y,ch),
            0.42,(0.46+0.14*fabricValue(x,y)+(ch-0.5)*0.03+
            towerF*0.1)*palTone); /* family + value by district */
        }
        g.fillRect(rx-rw/2,ry-rh/2,rw,rh);
        g.fillStyle="rgba(190,215,250,.09)";
        g.fillRect(rx-rw/2,ry-rh/2,rw,rh*0.38);
        g.fillStyle="rgba(0,0,0,.16)";
        g.fillRect(rx-rw/2,ry+rh*0.28,rw,rh*0.22);
        if(ch>0.55){ /* penthouse / AC block */
          g.fillStyle="rgba(10,14,20,.4)";
          g.fillRect(rx-rw*0.18,ry-rh*0.14,rw*0.36,rh*0.28);
          g.fillStyle="rgba(210,222,238,.14)";
          g.fillRect(rx-rw*0.18,ry-rh*0.14,rw*0.36,Math.max(1,1.4*k));
        }
        g.strokeStyle="rgba(8,12,20,.34)";g.lineWidth=1;g.beginPath();
        for(var bsm=rx-rw/2+rw/4;bsm<rx+rw/2-2;bsm+=rw/4){
          g.moveTo(bsm,ry-rh/2);g.lineTo(bsm,ry+rh/2);}
        for(var bsn=ry-rh/2+rh/3;bsn<ry+rh/2-2;bsn+=rh/3){
          g.moveTo(rx-rw/2,bsn);g.lineTo(rx+rw/2,bsn);}
        g.stroke();
        g.strokeStyle="rgba(10,14,20,.5)";g.lineWidth=1;
        g.strokeRect(rx-rw/2,ry-rh/2,rw,rh);
        g.strokeStyle="rgba(255,214,150,.1)";
        g.beginPath();g.moveTo(rx-rw/2,ry+rh/2);g.lineTo(rx+rw/2,ry+rh/2);
        g.stroke();
        /* warm window speckle on the street edges */
        for(var wi=0;wi<5;wi++){
          var wh=hash(x+wi*13+ci,y-wi*7);
          if(wh<0.55)continue;
          g.fillStyle="rgba(255,205,130,"+(0.16+wh*0.3)+")";
          g.fillRect(rx-rw/2+2+wh*(rw-4),ry+rh/2+wallH*0.4,1.6,1.4);
        }
      }
      g.restore();
      }
    }
  }
  var diag=0.555; /* downtown plat: avenues NW-SE, streets NE-SW */
  /* district fabric: palette/density per district, not uniform
     noise. Downtown keeps the shared palette exactly (detail-layer
     cell match); Belltown cooler, Queen Anne warm+green, S Lake
     Union glass-blue, Capitol Hill brick, SODO pale warehouses. */
  yield* fabric(-350,420,3300,4900,0,88,78,0.12,true,
    {roofs:["#5a626c","#6e767f","#7d7a72","#66584a","#46525e"],tone:0.92});
  yield* fabric(60,-60,1750,2050,diag,62,53,0.09,false); /* downtown */
  yield* fabric(-250,600,1050,520,diag,62,53,0.09,false,
    {roofs:["#5d6a76","#6e7a84","#7a7f7c","#8a7a66","#4e6478"],tone:1.0});
  yield* fabric(-680,1280,1250,1050,0,82,72,0.2,true,
    {roofs:["#8a7a66","#97928a","#7d6a58","#8a5f4c","#aaa49a"],tone:1.02});
  yield* fabric(300,1260,780,760,0,88,76,0.08,false,
    {roofs:["#4e6478","#3d5a72","#5d7286","#6e767f","#46525e"],tone:1.05});
  yield* fabric(920,760,820,1900,0,84,74,0.14,true,
    {roofs:["#8a5f4c","#7a5244","#8a7a66","#6e5a4c","#97928a"],tone:0.98});
  yield* fabric(210,-1050,1250,1050,0.06,104,88,0.05,false,
    {roofs:["#aaa49a","#97928a","#8a857c","#7d7a72","#b5b0a6"],tone:1.14});
  yield* fabric(-1050,1750,950,900,0.3,96,84,0.3,true,
    {roofs:["#6e767f","#7d7a72","#5d6a5e","#8a7a66"],tone:0.95});
  yield* fabric(430,2250,1150,760,0,84,74,0.16,true,
    {roofs:["#7d7a72","#8a7a66","#6e767f","#97928a"],tone:1.0});
  yield* fabric(-420,2280,1050,760,0,84,74,0.2,true,
    {roofs:["#8a7a66","#7d7a72","#97928a","#8a5f4c"],tone:1.0});

  /* ---- golden street grid over the fabric gaps ---- */
  function* gridLines(cx,cy,w,h,ang,bw,bh,alpha){
    var ca=Math.cos(ang),sa=Math.sin(ang);
    g.lineCap="round";
    function line(x1,y1,x2,y2,seed,collector){
      var lh=hash(seed,cx+cy);
      if(!collector&&lh<0.1)return; /* missing minors break moire */
      /* road hierarchy at city zoom: collectors read, minors whisper */
      var a=alpha*(collector?1.5:0.55)*(0.35+lh*0.75);
      /* segmented with gaps, like lit blocks between dark ones */
      var segs=5;
      for(var si3=0;si3<segs;si3++){
        var sh2=hash(seed+si3*31,si3*7);
        if(sh2<0.18)continue;
        var f0=si3/segs,f1=(si3+0.92)/segs;
        var gx1=x1+(x2-x1)*f0,gy1=y1+(y2-y1)*f0;
        var gx2=x1+(x2-x1)*f1,gy2=y1+(y2-y1)*f1;
        g.strokeStyle="rgba(255,196,120,"+(a*0.06)+")";
        g.lineWidth=Math.max(1,(collector?5.2:3.0)+lh*2.4)*k;
        g.beginPath();g.moveTo(X(gx1),Y(gy1));g.lineTo(X(gx2),Y(gy2));g.stroke();
        g.strokeStyle="rgba(255,220,165,"+(a*0.24)+")";
        g.lineWidth=Math.max(1,(0.9+lh*0.9)*k);
        g.beginPath();g.moveTo(X(gx1),Y(gy1));g.lineTo(X(gx2),Y(gy2));g.stroke();
      }
    }
    var li=0;
    for(var u=-w/2;u<=w/2;u+=bw,li++){
      if(li%2===0)yield "grid lines";
      line(cx+u*ca+(h/2)*sa,cy+u*sa-(h/2)*ca,
           cx+u*ca-(h/2)*sa,cy+u*sa+(h/2)*ca,u*1.7+3,li%3===0);
    }
    for(var v=-h/2;v<=h/2;v+=bh,li++){
      if(li%2===0)yield "grid lines";
      line(cx-(w/2)*ca-v*sa,cy-(w/2)*sa+v*ca,
           cx+(w/2)*ca-v*sa,cy+(w/2)*sa+v*ca,v*2.3+11,li%3===0);
    }
  }
  yield* gridLines(60,-60,1750,2050,diag,88,76,0.21);
  yield* gridLines(-250,600,1050,520,diag,92,78,0.32);
  yield* gridLines(-680,1280,1250,1050,0,82,72,0.36);
  yield* gridLines(300,1260,780,760,0,88,76,0.34);
  yield* gridLines(920,760,820,1900,0,84,74,0.36);
  yield* gridLines(210,-1050,1250,1050,0.06,104,88,0.32);
  yield* gridLines(-1050,1750,950,900,0.3,96,84,0.3);
  yield* gridLines(430,2250,1150,760,0,84,74,0.34);
  yield* gridLines(-420,2280,1050,760,0,84,74,0.34);

  /* prewarm noise tiles one per slice: first-use tile creation
     inside a fabric/building step was the >50ms slice overshoot */
  yield* noiseTileGen(3,54);
  yield* noiseTileGen(5,46);
  yield* noiseTileGen(9,62);
  yield* noiseTileGen(13,40);
  yield* noiseTileGen(23,36);
  /* R4: material grain over the whole fabric (confetti -> city) */
  yield* noiseOverlayBands(g,0,0,c.width,c.height,210,k,3,54,0.52);
  yield* noiseOverlayBands(g,0,0,c.width,c.height,57,k,5,46,0.3,47,23);
  /* R6 P2-5: large value-noise breakup so the fabric stops reading
     as a regular tile quilt in intro stills */
  yield* noiseOverlayBands(g,0,0,c.width,c.height,430,k,9,62,0.5,113,61);
  for(var qv=0;qv<46;qv++){
    var qh=hash(qv*67,13);
    g.fillStyle=qh>0.5?"rgba(255,240,214,.05)":"rgba(4,8,16,.09)";
    g.beginPath();
    g.ellipse(X(minX+qh*(maxX-minX)),Y(minY+hash(13,qv*41)*(maxY-minY)),
      (120+qh*260)*k,(80+qh*160)*k,qh*3,0,7);g.fill();
  }
  /* ---- Elliott Bay + Lake Union water over fabric ---- */
  function* waterPoly(pts){
    path(pts);g.closePath();
    var wg=g.createLinearGradient(X(-1900),0,X(-250),0);
    wg.addColorStop(0,"#06203a");wg.addColorStop(0.75,"#0a2f4e");
    wg.addColorStop(1,"#10405f");
    g.fillStyle=wg;g.fill();
    g.save();g.clip();
    for(var sx=minX,sxI=0;sx<maxX;sx+=19,sxI++){
      if(sxI%2===0)yield "water speckle";
      for(var sy=minY;sy<maxY;sy+=25){
      var sh=hash(sx,sy);
      if(sh<0.5)continue;
      var nearShore=Math.abs(sx-seaShoreX(sy))<190;
      g.strokeStyle=nearShore&&sh>0.72?
        "rgba(255,196,110,"+(0.1+sh*0.17)+")":
        "rgba(150,205,240,"+(0.04+sh*0.1)+")";
      g.lineWidth=Math.max(1,1.1*k);g.lineCap="round";
      var jy=sy+(sh-0.5)*17;
      g.beginPath();g.moveTo(X(sx+sh*9),Y(jy));
      g.lineTo(X(sx+sh*9+5+sh*8),Y(jy));g.stroke();
      }
    }
    /* R4 water: large tonal patches, noise, shore reflection columns */
    for(var wp3=0;wp3<70;wp3++){
      var wph2=hash(wp3*53,7);
      var wpx=minX+wph2*(maxX-minX),wpy=minY+hash(7,wp3*31)*(maxY-minY);
      g.fillStyle=wph2>0.5?"rgba(120,190,235,.055)":"rgba(2,14,30,.15)";
      g.beginPath();
      g.ellipse(X(wpx),Y(wpy),(60+wph2*150)*k,(30+wph2*70)*k,wph2*2.4,0,7);
      g.fill();
    }
    yield* noiseOverlayBands(g,0,0,c.width,c.height,230,k,13,40,0.5);
    g.lineCap="round";
    for(var ry=-1500;ry<1900;ry+=42){
      var rh2=hash(ry*1.7,19);
      if(rh2<0.3)continue;
      var shoreX=seaShoreX(ry);
      for(var seg3=0;seg3<5;seg3++){
        var segH=hash(ry+seg3*29,seg3);
        if(segH<0.35)continue;
        g.strokeStyle="rgba(255,206,140,"+(0.2*(1-seg3/5)).toFixed(3)+")";
        g.lineWidth=Math.max(1,1.5*k);
        var rx2=shoreX-14-seg3*26-segH*10;
        g.beginPath();g.moveTo(X(rx2),Y(ry+(segH-0.5)*16));
        g.lineTo(X(rx2-8-segH*9),Y(ry+(segH-0.5)*16+3));g.stroke();
      }
    }
    g.restore();
  }
  /* sampled curved shores (55m), never the raw control polygon */
  var bayPts=seaShorePts(0,55,minY,maxY).reverse()
    .concat([[minX,minY],[minX,maxY]]);
  yield* waterPoly(bayPts);
  var lakePts=[];
  for(var lx2=60;lx2<=1040;lx2+=70)
    lakePts.push([lx2,1620+Math.max(0,lx2-420)*0.12
      -Math.max(0,120-lx2)*0.55+Math.sin((lx2-80)/260)*26]);
  lakePts.push([1080,2050],[1080,2850],[120,2850],[40,2350],[40,1900]);
  yield* waterPoly(lakePts);
  /* Ship Canal: Lake Union to the bay, north of Queen Anne. Same
     water as the bay, lit banks, bridges crossing it. */
  function canalPath(){
    g.beginPath();g.moveTo(X(320),Y(2280));
    g.quadraticCurveTo(X(-480),Y(2080),X(-1420),Y(1920));
  }
  g.lineCap="round";
  canalPath();g.strokeStyle="rgba(255,205,130,.34)";
  g.lineWidth=38*k;g.stroke();
  canalPath();g.strokeStyle="#0d3656";g.lineWidth=30*k;g.stroke();
  canalPath();g.strokeStyle="rgba(150,205,240,.14)";
  g.lineWidth=12*k;g.stroke();
  [[-980,1998,0.32],[-330,2092,0.2],[150,2228,0.42]].forEach(function(br){
    g.save();g.translate(X(br[0]),Y(br[1]));g.rotate(br[2]);
    g.fillStyle="#5a646e";g.fillRect(-7*k,-30*k,14*k,60*k);
    g.fillStyle="rgba(255,220,160,.85)";
    g.fillRect(-7*k,-30*k,2.2*k,60*k);g.fillRect(4.8*k,-30*k,2.2*k,60*k);
    g.restore();
  });
  /* golden shore line + waterfront park strip, on the curve */
  yield "shore strokes";
  smoothPath(seaShorePts(0,55,minY,maxY));
  g.strokeStyle="rgba(255,205,130,.5)";g.lineWidth=Math.max(1.2,3*k);
  g.stroke();
  g.strokeStyle="rgba(64,110,72,.5)";g.lineWidth=Math.max(2,13*k);
  smoothPath(seaShorePts(24,55,minY,maxY));
  g.stroke();
  /* Alaskan Way / waterfront highway just inland of the piers */
  g.strokeStyle="rgba(70,80,92,.9)";g.lineWidth=Math.max(2,11*k);
  smoothPath(seaShorePts(44,55,-900,1150));
  g.stroke();
  g.strokeStyle="rgba(255,210,140,.4)";g.lineWidth=Math.max(1.2,2.4*k);
  smoothPath(seaShorePts(44,55,-900,1150));
  g.stroke();

  /* ---- finger piers + sheds, Pier 70 down to Colman Dock ---- */
  for(var py=520,pyI=0;py>=-540;py-=76,pyI++){
    yield "pier";
    var sx2=seaShoreX(py)-2;
    var ph3=hash(py,7);
    var len=py>-120&&py<40?96:54+ph3*40;
    var wid=24+hash(py,13)*10;
    var angP=Math.atan2(-0.42,-0.91)+(ph3-0.5)*0.07;
    g.save();g.translate(X(sx2),Y(py));g.rotate(-angP);
    drawPier(g,len,wid,ph3,k,false);
    g.restore();
  }
  /* marinas: dock fingers + boat speckle, Lake Union south/west */
  yield "marinas";
  for(var mx=140;mx<920;mx+=64){
    var my=1665+Math.max(0,mx-420)*0.12;
    g.fillStyle="rgba(70,80,92,.9)";
    g.fillRect(X(mx),Y(my+58),7*k,58*k);
    for(var bi=0;bi<8;bi++){
      var bh2=hash(mx+bi*9,my);
      g.fillStyle=bh2>0.6?"rgba(226,234,240,.85)":"rgba(160,180,200,.7)";
      g.fillRect(X(mx-14+bh2*30),Y(my+8+bi*7),5*k,2.6*k);
    }
  }

  /* ---- arterials: Denny seam, Mercer, Aurora, I-5 ---- */
  function arterial(pts,w,alpha){
    smoothPath(pts);g.strokeStyle="rgba(255,190,100,"+(alpha*0.4)+")";
    g.lineWidth=Math.max(1.4,w*k);g.lineCap="round";g.lineJoin="round";
    g.stroke();
    smoothPath(pts);g.strokeStyle="rgba(255,216,150,"+alpha+")";
    g.lineWidth=Math.max(1,w*0.34*k);g.stroke();
  }
  yield "arterials";
  /* hierarchy: arterials widest/brightest, collectors below them,
     minor grid whispering underneath (gridLines) */
  arterial([[-600,585],[-200,625],[220,665],[560,700]],12,0.22); /* Denny */
  arterial([[-760,1330],[-200,1385],[330,1420],[700,1460]],12,0.19); /* Mercer */
  arterial([[-60,640],[-45,1100],[-30,1560],[10,2050]],11,0.18); /* Aurora */
  arterial([[-180,620],[-60,200],[60,-300],[180,-800]],7,0.13); /* 5th/6th */
  arterial([[-260,640],[-120,980],[40,1400]],7,0.13); /* Westlake */
  arterial([[420,-700],[480,-1050],[520,-1450]],8,0.12); /* Rainier */
  /* I-5: grey band with headlight/taillight trails, east of downtown */
  var i5=[[430,-1500],[500,-800],[545,-250],[520,320],[555,900],
    [640,1500],[700,2200],[730,2850]];
  smoothPath(i5);g.strokeStyle="#31383f";g.lineWidth=40*k;
  g.lineCap="round";g.lineJoin="round";g.stroke();
  smoothPath(i5);g.strokeStyle="rgba(200,214,232,.14)";g.lineWidth=40*k*0.72;
  g.stroke();
  [[-9,"rgba(255,240,200,.8)"],[9,"rgba(255,90,80,.75)"]].forEach(function(lane){
    g.strokeStyle=lane[1];g.lineWidth=Math.max(1,2.6*k);
    g.setLineDash([11,15]);g.beginPath();
    i5.forEach(function(p,i){
      if(i===0)g.moveTo(X(p[0]+lane[0]),Y(p[1]));
      else g.lineTo(X(p[0]+lane[0]),Y(p[1]));
    });
    g.stroke();g.setLineDash([]);
  });

  /* ---- landmarks, plan view ---- */
  function disc(x,y,r,fill,stroke,lw){
    g.beginPath();g.arc(X(x),Y(y),r*k,0,7);
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||1.2;g.stroke();}
  }
  /* Seattle Center grounds + fountain green */
  disc(SEA.fountain.x,SEA.fountain.y,96,"rgba(30,54,38,.55)");
  disc(SEA.fountain.x,SEA.fountain.y,34,"rgba(44,82,50,.95)",
    "rgba(190,230,200,.35)");
  disc(SEA.fountain.x,SEA.fountain.y,11,"rgba(150,210,240,.8)");
  for(var sc3=0;sc3<46;sc3++){
    var sh5=hash(sc3*29,7),sa5=sh5*Math.PI*2,sr5=56+hash(7,sc3)*70;
    g.fillStyle=sh5>0.5?"rgba(40,78,48,.9)":"rgba(28,58,38,.9)";
    g.beginPath();
    g.arc(X(SEA.fountain.x+Math.cos(sa5)*sr5),
      Y(SEA.fountain.y+Math.sin(sa5)*sr5*0.82),(6+sh5*8)*k,0,7);g.fill();
  }
  yield "landmarks";
  /* Climate Pledge Arena: historic peaked roof, panel seams, glass
     band, plaza trees — a building in plan, not a blob */
  g.save();g.translate(X(SEA.arena.x),Y(SEA.arena.y));g.rotate(0.22);
  g.fillStyle="rgba(0,0,0,.45)";g.fillRect(-82*k+3,-58*k+4,164*k,116*k);
  g.fillStyle="#39434c"; /* plaza follows the roof footprint */
  g.beginPath();
  [[-88,-40],[-52,-64],[58,-60],[88,-22],[74,46],[-24,64],[-80,36]]
  .forEach(function(pp2,i2){
    if(i2===0)g.moveTo(pp2[0]*k,pp2[1]*k);
    else g.lineTo(pp2[0]*k,pp2[1]*k);
  });
  g.closePath();g.fill();
  g.strokeStyle="rgba(200,216,232,.28)";g.lineWidth=1;
  for(var pj=-3;pj<=3;pj++){ /* plaza paving joints */
    g.beginPath();g.moveTo(pj*24*k,-60*k);
    g.lineTo((pj*24+18)*k,60*k);g.stroke();
  }
  for(var pt2=0;pt2<14;pt2++){
    var ph4=hash(pt2*19,5);
    g.fillStyle="rgba(34,66,42,.95)";
    g.beginPath();
    g.arc((-80+ph4*160)*k,(pt2%2?-56:56)*k,(5+ph4*4)*k,0,7);g.fill();
  }
  yield "arena roof";
  var roofPts=[[-78,-26],[-40,-54],[44,-50],[78,-14],[62,38],[-20,54],[-70,28]];
  g.beginPath();
  roofPts.forEach(function(rp,i){
    if(i===0)g.moveTo(rp[0]*k,rp[1]*k);else g.lineTo(rp[0]*k,rp[1]*k);
  });
  g.closePath();g.fillStyle="#8b97a1";g.fill();
  g.save();g.clip();
  g.fillStyle="rgba(255,240,215,.2)";g.fillRect(-80*k,-56*k,160*k,44*k);
  g.fillStyle="rgba(30,44,58,.35)";g.fillRect(-80*k,16*k,160*k,42*k);
  g.strokeStyle="rgba(52,68,82,.75)";g.lineWidth=1.1;
  for(var seam=-60;seam<=60;seam+=17){
    g.beginPath();g.moveTo(seam*k,-56*k);g.lineTo((seam+14)*k,56*k);g.stroke();
  }
  g.strokeStyle="rgba(240,248,255,.65)";g.lineWidth=1.8;
  g.beginPath();g.moveTo(-78*k,-26*k);g.lineTo(4*k,-4*k);
  g.lineTo(78*k,-14*k);g.stroke();
  g.beginPath();g.moveTo(4*k,-4*k);g.lineTo(-20*k,54*k);g.stroke();
  g.restore();
  g.strokeStyle="rgba(40,56,70,.9)";g.lineWidth=1.4;
  g.beginPath();
  roofPts.forEach(function(rp,i){
    if(i===0)g.moveTo(rp[0]*k,rp[1]*k);else g.lineTo(rp[0]*k,rp[1]*k);
  });
  g.closePath();g.stroke();
  g.fillStyle="rgba(90,180,200,.75)";g.fillRect(-62*k,40*k,124*k,7*k);
  g.restore();
  yield "landmarks";
  /* Memorial Stadium plan: rounded grandstand bowl, curved tier
     rings, roof canopy arcs on the long sides, yard lines */
  g.save();g.translate(X(SEA.memorial.x),Y(SEA.memorial.y));g.rotate(-0.12);
  g.fillStyle="rgba(0,0,0,.45)";
  g.beginPath();g.roundRect(-80*k+4,-54*k+5,160*k,108*k,26*k);g.fill();
  g.fillStyle="#7e8a93";
  g.beginPath();g.roundRect(-80*k,-54*k,160*k,108*k,26*k);g.fill();
  for(var tier=0;tier<4;tier++){
    g.strokeStyle="rgba(40,52,64,"+(0.35+tier*0.14)+")";g.lineWidth=1.3;
    g.beginPath();
    g.roundRect((-80+tier*7)*k,(-54+tier*6)*k,
      (160-tier*14)*k,(108-tier*12)*k,(26-tier*4)*k);
    g.stroke();
  }
  [-1,1].forEach(function(sd){ /* canopy arcs + support ribs */
    g.strokeStyle="rgba(228,238,246,.85)";
    g.lineWidth=Math.max(1.6,5*k);g.lineCap="round";
    g.beginPath();
    g.ellipse(0,sd*8*k,72*k,44*k,0,
      sd>0?0.35:Math.PI+0.35,sd>0?Math.PI-0.35:Math.PI*2-0.35);
    g.stroke();
    g.strokeStyle="rgba(70,86,100,.8)";g.lineWidth=1;
    for(var rib=0;rib<9;rib++){
      var ra=(sd>0?0.4:Math.PI+0.4)+rib*(Math.PI-0.8)/8;
      g.beginPath();
      g.moveTo(Math.cos(ra)*64*k,Math.sin(ra)*38*k+sd*8*k);
      g.lineTo(Math.cos(ra)*76*k,Math.sin(ra)*48*k+sd*8*k);
      g.stroke();
    }
  });
  g.fillStyle="#264834";
  g.beginPath();g.roundRect(-52*k,-30*k,104*k,60*k,10*k);g.fill();
  g.strokeStyle="rgba(240,246,240,.65)";g.lineWidth=1;
  for(var yd=-4;yd<=4;yd++){
    g.beginPath();g.moveTo(yd*11*k,-30*k);g.lineTo(yd*11*k,30*k);g.stroke();
  }
  g.fillStyle="rgba(240,246,240,.8)";
  g.fillRect(-52*k,-30*k,9*k,60*k);g.fillRect(43*k,-30*k,9*k,60*k);
  g.restore();
  yield "landmarks";
  /* Space Needle from above: splayed legs to foot pads, muted saucer
     with a warm window band and offset shadow — architecture, no glyph */
  (function(){
    var x=SEA.needle.x,y=SEA.needle.y;
    g.fillStyle="rgba(0,0,0,.15)"; /* R7 P2-3: backdrop needle shadow halved */
    g.beginPath();g.ellipse(X(x+52),Y(y-58),62*k,24*k,0.72,0,7);g.fill();
    disc(x+30,y-34,44,"rgba(0,0,0,.07)");
    g.strokeStyle="#33424f";g.lineCap="round";
    for(var i=0;i<3;i++){
      var a=i/3*Math.PI*2+0.5;
      var fx=x+Math.cos(a)*94,fy=y+Math.sin(a)*94;
      g.lineWidth=Math.max(2,6.5*k);g.beginPath();
      g.moveTo(X(fx),Y(fy));g.lineTo(X(x+Math.cos(a)*16),Y(y+Math.sin(a)*16));
      g.stroke();
      disc(fx,fy,7,"#3d4c5a","rgba(170,200,228,.45)",1.2); /* R6 P2-1 */
    }
    /* saucer: muted roof disc, dim window band, small mast cap */
    disc(x,y,44,"#54687c","rgba(200,224,246,.65)",1.6);
    disc(x,y,35,null,"rgba(255,205,140,.8)",3.2);
    disc(x,y,26,"#5f7286","rgba(190,216,240,.45)",1.2);
    g.fillStyle="rgba(255,220,160,.65)";
    for(var wd=0;wd<14;wd++){
      var wa2=wd/14*Math.PI*2;
      g.beginPath();
      g.arc(X(x+Math.cos(wa2)*35),Y(y+Math.sin(wa2)*35),2,0,7);g.fill();
    }
    disc(x,y,7,"#c3d2de");
    disc(x,y,3.2,"#fff3d0");
    /* saucer mullions + leg cross-braces: structure, not a target */
    g.strokeStyle="rgba(160,195,225,.4)";g.lineWidth=1;
    for(var mu=0;mu<18;mu++){
      var ma=mu/18*Math.PI*2;
      g.beginPath();
      g.moveTo(X(x+Math.cos(ma)*26),Y(y+Math.sin(ma)*26));
      g.lineTo(X(x+Math.cos(ma)*44),Y(y+Math.sin(ma)*44));g.stroke();
    }
    g.strokeStyle="rgba(90,115,140,.55)";g.lineWidth=Math.max(1,1.6*k);
    for(var br2=0;br2<3;br2++){
      var ba1=br2/3*Math.PI*2+0.5,ba2=(br2+1)/3*Math.PI*2+0.5;
      g.beginPath();
      g.moveTo(X(x+Math.cos(ba1)*66),Y(y+Math.sin(ba1)*66));
      g.lineTo(X(x+Math.cos(ba2)*66),Y(y+Math.sin(ba2)*66));g.stroke();
    }
  })();
  yield "landmarks";
  g.save();g.translate(X(SEA.market.x),Y(SEA.market.y));g.rotate(-diag);
  drawPikeMarket(g,k,true);
  g.restore();
  yield "landmarks";
  /* Great Wheel on its pier: glowing ring (dynamic glow adds life) */
  disc(SEA.wheel.x,SEA.wheel.y,31,"rgba(255,205,130,.08)");
  disc(SEA.wheel.x,SEA.wheel.y,26,null,"rgba(205,230,248,.72)",2);
  disc(SEA.wheel.x,SEA.wheel.y,19,null,"rgba(160,198,228,.42)",1.2);
  g.strokeStyle="rgba(180,216,242,.28)";g.lineWidth=1;
  for(var ws2=0;ws2<8;ws2++){
    var wa=ws2/8*Math.PI*2;
    g.beginPath();g.moveTo(X(SEA.wheel.x),Y(SEA.wheel.y));
    g.lineTo(X(SEA.wheel.x+Math.cos(wa)*26),
      Y(SEA.wheel.y+Math.sin(wa)*26));g.stroke();
    disc(SEA.wheel.x+Math.cos(wa)*26,SEA.wheel.y+Math.sin(wa)*26,
      3.4,"rgba(255,220,160,.8)");
  }
  disc(SEA.wheel.x,SEA.wheel.y,4.5,"#dbe9f4");
  /* A-frame support legs down to the pier + gondola cabins */
  g.strokeStyle="rgba(190,218,242,.65)";g.lineWidth=Math.max(1.2,2.2*k);
  g.lineCap="round";
  [[-30,-34],[30,-34],[-30,34],[30,34]].forEach(function(foot){
    g.beginPath();
    g.moveTo(X(SEA.wheel.x),Y(SEA.wheel.y));
    g.lineTo(X(SEA.wheel.x+foot[0]),Y(SEA.wheel.y+foot[1]));g.stroke();
    disc(SEA.wheel.x+foot[0],SEA.wheel.y+foot[1],3.4,"rgba(70,88,106,.95)");
  });
  for(var gd=0;gd<16;gd++){
    var ga2=gd/16*Math.PI*2+0.2;
    g.fillStyle=gd%2?"rgba(255,214,150,.9)":"rgba(190,224,248,.9)";
    g.fillRect(X(SEA.wheel.x+Math.cos(ga2)*26)-2.2*k,
      Y(SEA.wheel.y+Math.sin(ga2)*26)-2.2*k,4.4*k,4.4*k);
  }
  yield "landmarks";
  /* Lumen Field: seating bowl, twin roof trusses, yard lines */
  g.save();g.translate(X(SEA.lumen.x),Y(SEA.lumen.y));g.rotate(0.14);
  g.fillStyle="rgba(0,0,0,.45)";
  g.beginPath();g.ellipse(4,5,116*k,88*k,0,0,7);g.fill();
  g.fillStyle="#78848e";
  g.beginPath();g.ellipse(0,0,116*k,88*k,0,0,7);g.fill();
  for(var tier2=0;tier2<4;tier2++){
    g.strokeStyle="rgba(38,50,62,"+(0.3+tier2*0.15)+")";g.lineWidth=1.4;
    g.beginPath();
    g.ellipse(0,0,(116-tier2*10)*k,(88-tier2*8)*k,0,0,7);g.stroke();
  }
  for(var seat=0;seat<260;seat++){ /* crowd speckle in the bowl */
    var seh=hash(seat*37,3),sea2=seh*Math.PI*2;
    var ser=0.68+hash(3,seat*29)*0.3;
    g.fillStyle=seh>0.6?"rgba(232,238,246,.35)":"rgba(20,30,44,.4)";
    g.fillRect(Math.cos(sea2)*116*ser*k,Math.sin(sea2)*88*ser*k,1.6,1.6);
  }
  g.fillStyle="#264834";
  g.beginPath();g.ellipse(0,0,76*k,50*k,0,0,7);g.fill();
  g.save();
  g.beginPath();g.ellipse(0,0,76*k,50*k,0,0,7);g.clip();
  g.strokeStyle="rgba(240,246,240,.6)";g.lineWidth=1;
  for(var yd2=-6;yd2<=6;yd2++){
    g.beginPath();g.moveTo(yd2*11*k,-52*k);g.lineTo(yd2*11*k,52*k);g.stroke();
  }
  g.restore();
  /* twin white roof arcs over the long sides */
  [-1,1].forEach(function(sd){
    g.strokeStyle="rgba(235,242,248,.9)";g.lineWidth=Math.max(2,7*k);
    g.beginPath();g.ellipse(0,sd*6*k,104*k,74*k,0,sd>0?0.25:Math.PI+0.25,
      sd>0?Math.PI-0.25:Math.PI*2-0.25);g.stroke();
    g.strokeStyle="rgba(120,140,160,.8)";g.lineWidth=1.1;
    for(var tr2=0;tr2<9;tr2++){
      var ta2=(sd>0?0.3:Math.PI+0.3)+tr2*(Math.PI-0.6)/8;
      g.beginPath();
      g.moveTo(Math.cos(ta2)*96*k,Math.sin(ta2)*66*k+sd*6*k);
      g.lineTo(Math.cos(ta2)*110*k,Math.sin(ta2)*80*k+sd*6*k);g.stroke();
    }
  });
  g.restore();
  yield "landmarks";
  /* T-Mobile Park: bowl, offset retractable roof panels, diamond */
  g.save();g.translate(X(SEA.tmobile.x),Y(SEA.tmobile.y));g.rotate(-0.2);
  g.fillStyle="rgba(0,0,0,.45)";
  g.beginPath();g.ellipse(4,5,108*k,84*k,0,0,7);g.fill();
  g.fillStyle="#6e7a84";
  g.beginPath();g.ellipse(0,0,108*k,84*k,0,0,7);g.fill();
  for(var tier3=0;tier3<3;tier3++){
    g.strokeStyle="rgba(38,50,62,"+(0.3+tier3*0.16)+")";g.lineWidth=1.4;
    g.beginPath();
    g.ellipse(0,0,(108-tier3*10)*k,(84-tier3*8)*k,0,0,7);g.stroke();
  }
  g.fillStyle="#2a5238";
  g.beginPath();g.ellipse(6*k,0,72*k,52*k,0,0,7);g.fill();
  /* infield diamond + foul lines */
  g.save();g.translate(-16*k,0);g.rotate(0.0);
  g.fillStyle="#9a7a52";
  g.beginPath();g.moveTo(0,-24*k);g.lineTo(24*k,0);g.lineTo(0,24*k);
  g.lineTo(-24*k,0);g.closePath();g.fill();
  g.fillStyle="#2a5238";
  g.beginPath();g.moveTo(0,-15*k);g.lineTo(15*k,0);g.lineTo(0,15*k);
  g.lineTo(-15*k,0);g.closePath();g.fill();
  g.strokeStyle="rgba(250,250,240,.75)";g.lineWidth=1.1;
  g.beginPath();g.moveTo(0,0);g.lineTo(62*k,-44*k);
  g.moveTo(0,0);g.lineTo(62*k,44*k);g.stroke();
  g.restore();
  /* retractable roof panels parked over the west bowl */
  for(var rp2=0;rp2<3;rp2++){
    g.fillStyle=rp2%2?"rgba(150,162,172,.92)":"rgba(128,140,150,.92)";
    g.beginPath();
    g.ellipse((-58+rp2*16)*k,0,26*k,(76-rp2*8)*k,0,Math.PI*0.62,Math.PI*1.38);
    g.lineTo((-58+rp2*16)*k,0);g.closePath();g.fill();
    g.strokeStyle="rgba(50,64,78,.7)";g.lineWidth=1;g.stroke();
  }
  g.restore();
  yield "landmarks";
  /* port container yard, SW SODO: aligned stacks in rows, gantry
     cranes on rails along the water */
  for(var row2=0;row2<8;row2++){
    yield "port yard";
    for(var col2=0;col2<4;col2++){
    var ch2=hash(row2*31+col2*7,3);
    if(ch2<0.2)continue;
    var cy2=-930-row2*58;
    g.save();
    g.translate(X(seaShoreX(cy2)+86+col2*66),Y(cy2));
    g.rotate(0.03);
    g.fillStyle=["#7a4a3a","#3a5a72","#5a6e46","#8a6a3a","#6e4a5a"][Math.floor(ch2*97)%5];
    g.globalAlpha=0.6;
    g.fillRect(-27*k,-9*k,54*k,18*k);
    g.fillStyle="rgba(255,255,255,.12)";
    g.fillRect(-27*k,-9*k,54*k,4*k);
    g.strokeStyle="rgba(10,14,20,.45)";g.lineWidth=1;
    for(var rib=1;rib<6;rib++){
      g.beginPath();g.moveTo((-27+rib*9)*k,-9*k);
      g.lineTo((-27+rib*9)*k,9*k);g.stroke();
    }
    g.restore();
    }
  }
  g.globalAlpha=1;
  [[-60,-920],[10,-1120],[70,-1320]].forEach(function(cr){
    g.save();g.translate(X(cr[0]),Y(cr[1]));g.rotate(0.5);
    g.strokeStyle="rgba(160,178,196,.5)";g.lineWidth=Math.max(1.2,2.4*k);
    g.strokeRect(-52*k,-16*k,104*k,32*k);
    g.beginPath();g.moveTo(-52*k,0);g.lineTo(52*k,0);g.stroke();
    g.fillStyle="rgba(200,216,232,.7)";
    [[-52,-16],[52,-16],[-52,16],[52,16]].forEach(function(lg){
      g.beginPath();g.arc(lg[0]*k,lg[1]*k,3.2*k,0,7);g.fill();
    });
    g.restore();
  });
  yield "landmarks";
  /* Washington ferry in plan: double-ended white hull, green stripe,
     open car decks at both ends, two window decks, soft wake */
  function ferry(fx,fy,heading,s){
    g.save();g.translate(X(fx),Y(fy));g.rotate(-heading);g.scale(s,s);
    g.strokeStyle="rgba(170,220,245,.3)";g.lineWidth=Math.max(1,2*k);
    g.beginPath();
    g.moveTo(-60*k,10*k);g.quadraticCurveTo(-110*k,20*k,-150*k,34*k);
    g.moveTo(-60*k,-10*k);g.quadraticCurveTo(-110*k,-20*k,-150*k,-34*k);
    g.stroke();
    g.strokeStyle="rgba(220,240,252,.4)";
    g.beginPath();g.moveTo(-62*k,0);g.lineTo(-128*k,0);g.stroke();
    g.fillStyle="rgba(0,0,0,.4)";
    g.beginPath();
    g.moveTo(-58*k,-13*k+3);g.lineTo(44*k,-13*k+3);g.lineTo(64*k,3);
    g.lineTo(44*k,13*k+3);g.lineTo(-58*k,13*k+3);g.closePath();g.fill();
    g.fillStyle="#dfe6ea";
    g.beginPath();
    g.moveTo(-58*k,-13*k);g.lineTo(44*k,-13*k);g.lineTo(64*k,0);
    g.lineTo(44*k,13*k);g.lineTo(-58*k,13*k);g.closePath();g.fill();
    g.fillStyle="#1d6b4a"; /* WSF green stripe */
    g.fillRect(-58*k,-13*k,102*k,3*k);g.fillRect(-58*k,10*k,102*k,3*k);
    /* open car decks, both ends */
    g.fillStyle="#2a343e";
    g.fillRect(-56*k,-8*k,16*k,16*k);g.fillRect(38*k,-8*k,16*k,16*k);
    g.fillStyle="rgba(255,220,160,.75)";
    for(var cd=0;cd<3;cd++){
      g.fillRect((-53+cd*5)*k,-5*k,3*k,2.4*k);
      g.fillRect((41+cd*5)*k,3*k,3*k,2.4*k);
    }
    /* superstructure: two decks of windows + funnel */
    g.fillStyle="#c9d4da";g.fillRect(-38*k,-10*k,74*k,20*k);
    g.fillStyle="#e8eef2";g.fillRect(-30*k,-7.5*k,58*k,15*k);
    g.fillStyle="#33566e";
    for(var wn=0;wn<11;wn++){
      g.fillRect((-34+wn*6.4)*k,-9.4*k,4*k,2.6*k);
      g.fillRect((-34+wn*6.4)*k,6.8*k,4*k,2.6*k);
    }
    g.fillStyle="rgba(255,214,150,.9)";
    for(var wn2=0;wn2<8;wn2++)g.fillRect((-26+wn2*6.8)*k,-2*k,4.4*k,3.6*k);
    g.fillStyle="#1d6b4a";g.fillRect(-4*k,-4*k,10*k,8*k);
    g.fillStyle="#10161e";g.fillRect(-4*k,-4*k,10*k,2.4*k);
    g.strokeStyle="rgba(30,50,66,.65)";g.lineWidth=1.1;
    g.beginPath();
    g.moveTo(-58*k,-13*k);g.lineTo(44*k,-13*k);g.lineTo(64*k,0);
    g.lineTo(44*k,13*k);g.lineTo(-58*k,13*k);g.closePath();g.stroke();
    g.restore();
  }
  yield "ferry";ferry(SEA.ferry.x,SEA.ferry.y,0.5,1);
  yield "ferry";ferry(SEA.ferry2.x,SEA.ferry2.y,0.9,0.72);
  /* sailboat wakes */
  [[-900,240],[-640,-520],[-1150,-260]].forEach(function(bp){
    g.strokeStyle="rgba(200,230,250,.5)";g.lineWidth=1.4;
    g.beginPath();g.moveTo(X(bp[0]),Y(bp[1]));
    g.lineTo(X(bp[0]-46),Y(bp[1]-30));g.stroke();
    disc(bp[0],bp[1],4,"rgba(240,248,255,.95)");
  });
  yield "landmark plan detail";
  /* ---- landmark plan detail (ASSETS section 15): depictions in
     scene at true-relative positions, never markers/labels ---- */
  function planBlock(x,y,w,h,ang,fill,stroke){
    g.save();g.translate(X(x),Y(y));g.rotate(ang);
    g.fillStyle="rgba(0,0,0,.42)";
    g.fillRect(-w*k/2+3,-h*k/2+4,w*k,h*k);
    g.fillStyle=fill;g.fillRect(-w*k/2,-h*k/2,w*k,h*k);
    /* roof material: parapet inset, panel seams, skylight dots,
       warm edge light on the south eave: a roof, never a slab */
    g.strokeStyle="rgba(12,18,26,.45)";g.lineWidth=1;
    g.strokeRect((-w/2+4)*k,(-h/2+4)*k,(w-8)*k,(h-8)*k);
    g.strokeStyle="rgba(255,240,214,.16)";
    for(var ps2=1;ps2<4;ps2++){
      g.beginPath();
      g.moveTo((-w/2+w*ps2/4)*k,(-h/2+4)*k);
      g.lineTo((-w/2+w*ps2/4)*k,(h/2-4)*k);g.stroke();
    }
    g.fillStyle="rgba(190,220,240,.5)";
    for(var sk2=0;sk2<3;sk2++)
      g.fillRect((-w/4+sk2*w/5)*k,-2.2*k,7*k,4.4*k);
    g.fillStyle="rgba(255,214,150,.35)";
    g.fillRect(-w*k/2,(h/2-2.4)*k,w*k,2.4*k);
    if(stroke){g.strokeStyle=stroke;g.lineWidth=1.1;
      g.strokeRect(-w*k/2,-h*k/2,w*k,h*k);}
    g.restore();
  }
  /* Colman Dock: long terminal shed on the pier, ferry slips with
     dolphins west, vehicle queue lanes striped inland */
  planBlock(SEA.colman.x,SEA.colman.y,150,44,1.18,"#7e8a93",
    "rgba(230,240,248,.5)");
  planBlock(SEA.colman.x+18,SEA.colman.y+6,110,26,1.18,"#5d6a76",null);
  [-46,0,46].forEach(function(off){
    disc(SEA.colman.x-88,SEA.colman.y+off*0.42,5,"#3d4c5a",
      "rgba(255,220,160,.7)",1.2);
  });
  g.save();g.translate(X(SEA.colman.x+86),Y(SEA.colman.y-14));
  g.rotate(1.18);
  g.fillStyle="#2e343c";g.fillRect(-52*k,-34*k,104*k,68*k);
  g.strokeStyle="rgba(240,246,252,.4)";g.lineWidth=1;
  for(var ql=-4;ql<=4;ql++){
    g.beginPath();g.moveTo(ql*12*k,-34*k);g.lineTo(ql*12*k,34*k);
    g.stroke();
    if(ql%2===0){g.fillStyle="rgba(255,214,150,.75)";
      g.fillRect(ql*12*k-2*k,-20*k+((ql*37)%29)*k,4*k,7*k);}
  }
  g.restore();
  yield "landmark plan";
  /* Pier 59 aquarium: shed + blue dome on the pier */
  planBlock(SEA.aquarium.x,SEA.aquarium.y,96,34,1.05,"#6e7a84",
    "rgba(200,230,248,.45)");
  disc(SEA.aquarium.x-16,SEA.aquarium.y+4,13,"#2c5a72",
    "rgba(150,205,235,.55)",1.2);
  disc(SEA.aquarium.x-16,SEA.aquarium.y+4,7,"#356b84",null);
  yield "landmark plan";
  /* Smith Tower: tiered square shaft, pyramidal crown, spire */
  [46,36,26].forEach(function(sz,ti){
    planBlock(SEA.smith.x+ti*3,SEA.smith.y-ti*3,sz,sz,0.55,
      ["#8a7a66","#97928a","#aaa49a"][ti],"rgba(20,26,36,.55)");
  });
  disc(SEA.smith.x+9,SEA.smith.y-9,4,"#e8e2d4");
  yield "landmark plan";
  /* Columbia Center: three stepped dark-glass tiers */
  planBlock(SEA.columbia.x,SEA.columbia.y,58,44,0.55,"#33424f",
    "rgba(170,205,235,.4)");
  planBlock(SEA.columbia.x+8,SEA.columbia.y+8,44,34,0.55,"#3d5064",
    "rgba(170,205,235,.45)");
  planBlock(SEA.columbia.x+15,SEA.columbia.y+15,30,24,0.55,"#4e6478",
    "rgba(200,228,250,.55)");
  yield "landmark plan";
  /* Central Library: offset stacked glass volumes, diagonal seams */
  g.save();g.translate(X(SEA.library.x),Y(SEA.library.y));g.rotate(0.55);
  [[-8,-6,64,40,"#3d5a72"],[6,4,52,34,"#4e708e"],[16,12,38,26,"#5d84a4"]]
  .forEach(function(vol){
    g.fillStyle="rgba(0,0,0,.4)";
    g.fillRect((vol[0]-vol[2]/2+3)*k,(vol[1]-vol[3]/2+4)*k,vol[2]*k,vol[3]*k);
    g.fillStyle=vol[4];
    g.fillRect((vol[0]-vol[2]/2)*k,(vol[1]-vol[3]/2)*k,vol[2]*k,vol[3]*k);
    g.strokeStyle="rgba(190,225,250,.4)";g.lineWidth=1;
    g.beginPath();
    g.moveTo((vol[0]-vol[2]/2)*k,(vol[1]+vol[3]/2)*k);
    g.lineTo((vol[0]+vol[2]/2)*k,(vol[1]-vol[3]/2)*k);g.stroke();
  });
  g.restore();
  yield "landmark plan";
  /* King Street Station: long train shed + clock tower */
  planBlock(SEA.kingSt.x,SEA.kingSt.y,120,34,0.14,"#6e5a4c",
    "rgba(240,230,210,.4)");
  planBlock(SEA.kingSt.x-52,SEA.kingSt.y+16,22,22,0.14,"#8a7a66",
    "rgba(240,230,210,.6)");
  disc(SEA.kingSt.x-52,SEA.kingSt.y+16,5,"#f2ead8");
  yield "landmark plan";
  /* Amazon Spheres: three glass domes with hex speckle */
  [[0,0,26],[34,14,19],[-30,18,16]].forEach(function(dome){
    disc(SEA.spheres.x+dome[0],SEA.spheres.y+dome[1],dome[2],
      "rgba(58,96,88,.8)","rgba(170,220,200,.4)",1.2);
    disc(SEA.spheres.x+dome[0],SEA.spheres.y+dome[1],dome[2]*0.55,
      "rgba(92,140,124,.42)",null);
  });
  yield "landmark plan";
  /* Monorail guideway Seattle Center -> Westlake + station canopies */
  g.lineCap="round";
  [[-4,"rgba(200,214,232,.38)"],[4,"rgba(200,214,232,.38)"]]
  .forEach(function(beam){
    g.strokeStyle=beam[1];g.lineWidth=Math.max(1.2,2.6*k);
    g.beginPath();
    g.moveTo(X(SEA.needle.x+30+beam[0]),Y(SEA.needle.y-40));
    g.quadraticCurveTo(X(-300+beam[0]),Y(700),
      X(SEA.westlake.x+beam[0]),Y(SEA.westlake.y));
    g.stroke();
  });
  planBlock(SEA.westlake.x,SEA.westlake.y,64,26,0.9,"#7e8a93",
    "rgba(255,220,160,.65)");
  planBlock(SEA.needle.x+36,SEA.needle.y-52,58,24,0.9,"#7e8a93",
    "rgba(255,220,160,.65)");
  /* Elliott Bay label, quiet, along the shore */
  g.save();g.translate(X(-1010),Y(-430));g.rotate(1.14);
  g.fillStyle="rgba(165,215,245,.3)";
  g.font="800 "+Math.max(9,29*k)+"px system-ui";
  g.textAlign="center";g.textBaseline="middle";
  g.fillText("E L L I O T T   B A Y",0,0);
  g.restore();

  g.save();g.translate(X(315),Y(1980));g.rotate(0.06);
  g.fillStyle="rgba(165,215,245,.3)";
  g.font="800 "+Math.max(9,30*k)+"px system-ui";
  g.textAlign="center";g.textBaseline="middle";
  g.fillText("L A K E   U N I O N",0,0);
  g.restore();

  yield* noiseOverlayBands(g,0,0,c.width,c.height,83,k,23,36,0.15,15,27);
  seaBackdrop={canvas:c,minX:minX,maxY:maxY,k:k,born:performance.now()};
  return seaBackdrop;
}
function scheduleSeattleBackdrop(){
  if(seaBackdrop||seaBakeJob)return seaBackdrop;
  var job={gen:buildSeattleBackdropGen(),cancelled:false,
    t0:performance.now()};
  seaBakeJob=job;
  seaBakeStats=newBakeStats();
  runBakeJob(job,seaBakeStats,{budgetMs:4,
    isCurrent:function(){return seaBakeJob===job;},
    onDone:function(){seaBakeJob=null;},
    onError:function(){seaBakeJob=null;}});
  return null;
}
function buildSeattleBackdrop(){
  return seaBackdrop||scheduleSeattleBackdrop();
}
function freeSeattleBackdrop(){
  if(seaBakeJob){seaBakeJob.cancelled=true;seaBakeJob=null;}
  if(seaBackdrop){freeCanvas(seaBackdrop.canvas);seaBackdrop=null;}
  /* perf r1: reset stats, else perf.maxSlice kept reporting
     Seattle's backdrop slice as every other city's max */
  seaBakeStats=newBakeStats();
}
function drawSeattleBackdrop(){
  if(!isSeattleTheme()){freeSeattleBackdrop();return false;}
  var bd=buildSeattleBackdrop();
  if(!bd)return false; /* chunked bake still running: fallback city */
  var sc=viewScale(),k=bd.k;
  var c=Math.cos(camPhi),sn=Math.sin(camPhi);
  var ox=bd.minX-cam.x-camOffX-camBiasX,oy=cam.y+camOffY+camBiasY-bd.maxY;
  ctx.setTransform(DPR*sc/k*c,DPR*sc/k*sn,-DPR*sc/k*sn,DPR*sc/k*c,
    DPR*(W/2+sc*(ox*c-oy*sn)),DPR*(anchorY()+sc*(ox*sn+oy*c)));
  var img=bd.canvas;
  var corners=[[0,0],[W,0],[0,H],[W,H]],sx0=1e18,sy0=1e18,sx1=-1e18,sy1=-1e18;
  for(var ci=0;ci<4;ci++){
    var px=(corners[ci][0]-W/2)/sc,py=(corners[ci][1]-anchorY())/sc;
    var lx=(px*c+py*sn)-ox,ly=(-px*sn+py*c)-oy;
    sx0=Math.min(sx0,lx*k);sx1=Math.max(sx1,lx*k);
    sy0=Math.min(sy0,ly*k);sy1=Math.max(sy1,ly*k);
  }
  sx0=Math.max(0,Math.floor(sx0)-2);sy0=Math.max(0,Math.floor(sy0)-2);
  sx1=Math.min(img.width,Math.ceil(sx1)+2);
  sy1=Math.min(img.height,Math.ceil(sy1)+2);
  /* LOD: backdrop is the city until detail is opaque (sc 0.9),
     then fades out by sc 1.6 under gameplay. Menu keeps it whole.
     Born fade: a bake finishing mid-dive never pops in. */
  var bdAlpha=G?topviewLod(sc).backdrop:1;
  if(bd.born){
    var bf=Math.min(1,(performance.now()-bd.born)/700);
    bdAlpha*=bf*bf*(3-2*bf);
  }
  if(sx1>sx0&&sy1>sy0&&bdAlpha>0.01){
    if(bdAlpha<1)ctx.globalAlpha=bdAlpha;
    ctx.drawImage(img,sx0,sy0,sx1-sx0,sy1-sy0,sx0,sy0,sx1-sx0,sy1-sy0);
    ctx.globalAlpha=1;
  }
  ctx.setTransform(DPR,0,0,DPR,0,0);
  return true;
}
/* Dynamic glow over the baked landmarks: wheel spokes turn, needle
   beacon pulses. True positions (SEA), metre-sized with px floors so
   they read in the intro and stay honest in gameplay. */
function drawSeattleWaterfront(sc){
  if(!currentTheme||currentTheme.id!=="seattle")return;
  /* Crisp waterfront at gameplay scale: the backdrop bake is an
     intro-scale image, so piers/shoreline redraw as vectors when
     close (same geometry as the bake, metre-true). */
  if(sc>0.35){ /* to9-intro: was sc>0.65, shoreDetail alpha
       already ~0.44 there = shoreline pop mid-dive */
    /* cross-fade with the backdrop bake (also hides its piers,
       which sit at bake rotation, under the water cover below) */
    ctx.save();
    ctx.globalAlpha=topviewLod(sc).shoreDetail;
    function shorePath(off){
      ctx.beginPath();var started=false;
      for(var wy=-700;wy<=820;wy+=16){
        var sp=toScreen(seaShoreX(wy)+off,wy);
        if(!started){ctx.moveTo(sp[0],sp[1]);started=true;}
        else ctx.lineTo(sp[0],sp[1]);
      }
    }
    ctx.lineCap="round";ctx.lineJoin="round";
    /* water cover west of the shore: backdrop piers (bake rotation)
       never peek out as disconnected trapezoids at gameplay zoom;
       shore light falloff is painted into the same pass */
    ctx.beginPath();
    for(var wy3=-760;wy3<=860;wy3+=20){
      var sp3=toScreen(seaShoreX(wy3)-2,wy3);
      if(wy3===-760)ctx.moveTo(sp3[0],sp3[1]);else ctx.lineTo(sp3[0],sp3[1]);
    }
    var far1=toScreen(-1500,860),far2=toScreen(-1500,-760);
    ctx.lineTo(far1[0],far1[1]);ctx.lineTo(far2[0],far2[1]);ctx.closePath();
    ctx.fillStyle="rgba(9,42,70,.96)";ctx.fill();
    /* R4 water material at gameplay scale: tonal patches, current
       lines and broken reflection columns west of the shore lights */
    ctx.save();ctx.clip();
    for(var wp4=0;wp4<34;wp4++){
      var wph3=detailHash(wp4*61,23);
      var wy5=-720+wph3*1520;
      var wx5=seaShoreX(wy5)-40-detailHash(23,wp4*41)*300;
      var wps=toScreen(wx5,wy5);
      if(wps[0]<-260||wps[0]>W+260||wps[1]<-260||wps[1]>H+260)continue;
      ctx.fillStyle=wph3>0.5?"rgba(125,195,240,.085)":"rgba(2,14,30,.2)";
      ctx.beginPath();
      ctx.ellipse(wps[0],wps[1],(55+wph3*105)*sc,(30+wph3*55)*sc,
        wph3*2.4+camPhi,0,7);
      ctx.fill();
    }
    [-95,-165,-250].forEach(function(off4,oi){
      ctx.strokeStyle="rgba(150,205,240,"+(0.07-oi*0.018)+")";
      ctx.lineWidth=Math.max(1,1.1*sc);ctx.lineCap="round";
      ctx.beginPath();
      for(var cy4=-700;cy4<=820;cy4+=60){
        var cps=toScreen(seaShoreX(cy4)+off4+Math.sin(cy4/170+oi)*14,cy4);
        if(cy4===-700)ctx.moveTo(cps[0],cps[1]);else ctx.lineTo(cps[0],cps[1]);
      }
      ctx.stroke();
    });
    ctx.lineCap="round";
    for(var ry2=-660;ry2<790;ry2+=36){
      var rh3=detailHash(ry2*1.9,31);
      if(rh3<0.25)continue;
      for(var sg4=0;sg4<6;sg4++){
        var sgh=detailHash(ry2+sg4*29,sg4*7);
        if(sgh<0.38)continue;
        var rx3=seaShoreX(ry2)-12-sg4*17-sgh*8;
        var rp1=toScreen(rx3,ry2+(sgh-0.5)*13);
        var rp2=toScreen(rx3-6-sgh*8,ry2+(sgh-0.5)*13+2.5);
        if(rp1[0]<-50||rp1[0]>W+50||rp1[1]<-50||rp1[1]>H+50)continue;
        ctx.strokeStyle="rgba(255,208,142,"+(0.34*(1-sg4/6)).toFixed(3)+")";
        ctx.lineWidth=Math.max(1,0.85*sc);
        ctx.beginPath();ctx.moveTo(rp1[0],rp1[1]);
        ctx.lineTo(rp2[0],rp2[1]);ctx.stroke();
      }
    }
    ctx.restore();
    for(var gl2=0;gl2<14;gl2++){
      shorePath(-4-gl2*2.6);
      ctx.strokeStyle="rgba(255,212,145,"+(0.028*(1-gl2/14)).toFixed(3)+")";
      ctx.lineWidth=6*sc;ctx.stroke();
    }
    /* water speckle streaks near shore */
    ctx.lineCap="round";
    for(var wy2=-680;wy2<800;wy2+=26){
      var wh2=detailHash(wy2*1.9,11);
      if(wh2<0.4)continue;
      var wx2=seaShoreX(wy2)-14-wh2*52;
      var wp1=toScreen(wx2,wy2),wp2=toScreen(wx2+2,wy2+4+wh2*6);
      if(wp1[0]<-40||wp1[0]>W+40||wp1[1]<-40||wp1[1]>H+40)continue;
      ctx.strokeStyle=wh2>0.78?"rgba(255,205,130,.2)":"rgba(150,205,240,.13)";
      ctx.lineWidth=Math.max(1,0.7*sc);
      ctx.beginPath();ctx.moveTo(wp1[0],wp1[1]);
      ctx.lineTo(wp2[0],wp2[1]);ctx.stroke();
    }
    /* furnished promenade: planting, path, pavement, rail */
    shorePath(20);ctx.strokeStyle="#243128";ctx.lineWidth=10*sc;ctx.stroke();
    shorePath(20.2);ctx.strokeStyle="#3a3e36";ctx.lineWidth=2.6*sc;ctx.stroke();
    shorePath(9.5);ctx.strokeStyle="#4e524c";ctx.lineWidth=7*sc;ctx.stroke();
    shorePath(13.6);ctx.strokeStyle="rgba(255,220,160,.2)";
    ctx.lineWidth=Math.max(1,1.1*sc);ctx.stroke();
    shorePath(5.6);ctx.strokeStyle="rgba(190,205,218,.3)";
    ctx.lineWidth=Math.max(1,1*sc);ctx.stroke();
    shorePath(2);ctx.strokeStyle="rgba(150,160,168,.65)";
    ctx.lineWidth=Math.max(1.4,2.6*sc);ctx.stroke();
    shorePath(-4);ctx.strokeStyle="rgba(205,235,250,.4)";
    ctx.lineWidth=Math.max(1,1.7*sc);ctx.stroke();
    /* planting beds with visible structure + pavement joints */
    for(var sb2=-660;sb2<780;sb2+=34){
      var bedH=detailHash(sb2*1.7,3);
      var c1=toScreen(seaShoreX(sb2)+16,sb2),c2=toScreen(seaShoreX(sb2+30)+16,sb2+30);
      var c3=toScreen(seaShoreX(sb2+30)+24,sb2+30),c4=toScreen(seaShoreX(sb2)+24,sb2);
      if(c1[0]<-120||c1[0]>W+120||c1[1]<-120||c1[1]>H+120)continue;
      ctx.fillStyle=bedH>0.5?"rgba(18,32,22,.6)":"rgba(48,64,50,.45)";
      ctx.beginPath();
      ctx.moveTo(c1[0],c1[1]);ctx.lineTo(c2[0],c2[1]);
      ctx.lineTo(c3[0],c3[1]);ctx.lineTo(c4[0],c4[1]);ctx.closePath();ctx.fill();
      ctx.strokeStyle="rgba(14,18,22,.55)";ctx.lineWidth=Math.max(1,0.8*sc);
      var j1=toScreen(seaShoreX(sb2)+6,sb2),j2=toScreen(seaShoreX(sb2)+13,sb2);
      ctx.beginPath();ctx.moveTo(j1[0],j1[1]);ctx.lineTo(j2[0],j2[1]);ctx.stroke();
    }
    /* lamp rhythm along the rail: pool + head every 36m */
    for(var ly=-648;ly<790;ly+=36){
      var lp2=toScreen(seaShoreX(ly)+9.5,ly);
      if(lp2[0]<-60||lp2[0]>W+60||lp2[1]<-60||lp2[1]>H+60)continue;
      var lpool=ctx.createRadialGradient(lp2[0],lp2[1],0,lp2[0],lp2[1],7*sc);
      lpool.addColorStop(0,"rgba(255,220,160,.2)");
      lpool.addColorStop(1,"rgba(255,220,160,0)");
      ctx.fillStyle=lpool;
      ctx.beginPath();ctx.arc(lp2[0],lp2[1],7*sc,0,7);ctx.fill();
      ctx.fillStyle="rgba(255,232,185,.95)";
      ctx.beginPath();ctx.arc(lp2[0],lp2[1],Math.max(1.4,1.05*sc),0,7);ctx.fill();
    }
    /* promenade trees + lamps, crisp */
    for(var ty=-660;ty<800;ty+=30){
      var th=detailHash(ty*1.3,7);
      if(th<0.3)continue;
      var tp=toScreen(seaShoreX(ty)+16.5+th*4.5,ty);
      if(tp[0]<-60||tp[0]>W+60||tp[1]<-60||tp[1]>H+60)continue;
      ctx.fillStyle="rgba(0,0,0,.46)"; /* canopy shadow, offset SE */
      ctx.beginPath();
      ctx.ellipse(tp[0]+3.4*sc,tp[1]+4.2*sc,6.2*sc,4.4*sc,0.6,0,7);ctx.fill();
      ctx.strokeStyle="rgba(52,38,26,.95)";ctx.lineCap="round";
      ctx.lineWidth=Math.max(1.6,1.1*sc);
      ctx.beginPath(); /* trunk from ground point to canopy underside */
      ctx.moveTo(tp[0]+1.8*sc,tp[1]+3.6*sc);
      ctx.lineTo(tp[0]-0.6*sc,tp[1]+0.8*sc);ctx.stroke();
      for(var lb=0;lb<7;lb++){
        var lh=detailHash(ty+lb*13,lb*7);
        ctx.fillStyle=lb%3===0?"rgba(52,96,60,.97)":
          (lb?"rgba(28,62,40,.97)":"rgba(20,46,30,.97)");
        ctx.beginPath();
        ctx.arc(tp[0]+(lh-0.5)*11*sc,tp[1]+(detailHash(lb,ty)-0.5)*11*sc,
          (2.6+lh*2.2)*sc,0,7);ctx.fill();
      }
      ctx.fillStyle="rgba(140,190,140,.2)"; /* lit NW top */
      ctx.beginPath();
      ctx.arc(tp[0]-2.4*sc,tp[1]-2.8*sc,3*sc,0,7);ctx.fill();
      if(th>0.74){
        var lp=toScreen(seaShoreX(ty)+12,ty);
        ctx.fillStyle="rgba(255,226,170,.95)";
        ctx.beginPath();ctx.arc(lp[0],lp[1],Math.max(1.4,1.1*sc),0,7);ctx.fill();
      }
    }
    /* finger piers with sheds, pilings, moored boats */
    for(var py=520;py>=-540;py-=76){
      var sx=seaShoreX(py)-2;
      var pp=toScreen(sx,py);
      if(pp[0]<-340||pp[0]>W+340||pp[1]<-340||pp[1]>H+340)continue;
      var ph=detailHash(py,7);
      var len=py>-120&&py<40?96:54+ph*40;
      var wid=24+detailHash(py,13)*10;
      ctx.save();ctx.translate(pp[0],pp[1]);
      ctx.rotate(camPhi+Math.atan2(0.42,-0.91)+(ph-0.5)*0.07);
      ctx.scale(sc,sc);
      drawPier(ctx,len,wid,ph,1,true);
      ctx.restore();
    }
    ctx.restore();
  }
}
function drawSeattleScene(sc){
  var u=Math.max(sc,0.14);
  var ws=toScreen(SEA.wheel.x,SEA.wheel.y);
  if(ws[0]>-190&&ws[0]<W+190&&ws[1]>-190&&ws[1]<H+190){
    /* R3 P1: the Wheel stands ON its pier. Deck first (planks, edge
       piles, grounded shadow clipped to the deck), then thick
       A-frame legs landing on the deck, double rim, spokes and
       hanging cabins with lit windows. Was: thin ring + dot cabins
       + legs in the water over a boat = map pictogram. */
    /* landmarks round-02: centred evidence showed a 26px wheel
       at district zoom (label-only identity); grow in the
       district band, gameplay cap unchanged */
    var wr=Math.min(21*u*(sc<0.9?2.1:1),54);
    var wShift=extrudeShiftForHeight(53,sc);
    var wx=ws[0]+wShift[0],wy=ws[1]+wShift[1];
    var deckAng=camPhi+Math.atan2(0.42,-0.91);
    var deckW=wr*3.1,deckH=wr*1.5;
    var deckCx=ws[0],deckCy=ws[1]+wr*0.52;
    ctx.save();ctx.translate(deckCx,deckCy);ctx.rotate(deckAng);
    ctx.fillStyle="rgba(3,8,16,.5)"; /* deck water shadow */
    ctx.fillRect(-deckW/2+5,-deckH/2+7,deckW,deckH);
    var deckGrad=ctx.createLinearGradient(0,-deckH/2,0,deckH/2);
    deckGrad.addColorStop(0,"#6d5f4e");deckGrad.addColorStop(1,"#4e4234");
    ctx.fillStyle=deckGrad;
    ctx.fillRect(-deckW/2,-deckH/2,deckW,deckH);
    ctx.strokeStyle="rgba(20,14,8,.4)";ctx.lineWidth=1;
    ctx.beginPath();
    for(var pl=-deckH/2+5;pl<deckH/2;pl+=5){
      ctx.moveTo(-deckW/2,pl);ctx.lineTo(deckW/2,pl);}
    ctx.stroke();
    /* R5 P1: deck gets fabricRoof material language: cross seams,
       mottling, edge coping, crates + lamps, not a brown plank slab */
    ctx.strokeStyle="rgba(20,14,8,.32)";ctx.lineWidth=1;ctx.beginPath();
    for(var dseam=-deckW/2+14;dseam<deckW/2;dseam+=17){
      ctx.moveTo(dseam,-deckH/2);ctx.lineTo(dseam,deckH/2);}
    ctx.stroke();
    for(var dmot=0;dmot<7;dmot++){
      var dmh=detailHash(dmot*31,7);
      ctx.fillStyle=dmh>0.5?"rgba(255,240,214,.07)":"rgba(4,8,16,.14)";
      ctx.beginPath();
      ctx.ellipse((dmh-0.5)*deckW*0.85,(detailHash(7,dmot)-0.5)*deckH*0.8,
        deckW*(0.08+dmh*0.1),deckH*(0.14+dmh*0.16),dmh*2,0,7);ctx.fill();
    }
    [[-0.4,-0.32],[0.38,-0.3],[-0.34,0.34],[0.42,0.3]].forEach(function(cr2,ci2){
      var crx=cr2[0]*deckW,cry=cr2[1]*deckH;
      ctx.fillStyle="rgba(4,7,13,.4)";ctx.fillRect(crx-6,cry-4,13,10);
      ctx.fillStyle=ci2%2?"#6e6252":"#7a5c42";ctx.fillRect(crx-7,cry-6,13,10);
      ctx.fillStyle="rgba(255,240,214,.16)";ctx.fillRect(crx-7,cry-6,13,2.4);
      ctx.strokeStyle="rgba(20,14,8,.5)";ctx.lineWidth=1;
      ctx.strokeRect(crx-7,cry-6,13,10);
    });
    ctx.strokeStyle="rgba(3,6,12,.55)";ctx.lineWidth=3;
    ctx.strokeRect(-deckW/2+2,-deckH/2+2,deckW-4,deckH-4);
    ctx.strokeStyle="rgba(235,220,190,.34)";ctx.lineWidth=1.6;
    ctx.strokeRect(-deckW/2,-deckH/2,deckW,deckH);
    ctx.fillStyle="rgba(24,20,16,.9)"; /* edge piles */
    for(var pile=-deckW/2+6;pile<deckW/2;pile+=13){
      ctx.beginPath();ctx.arc(pile,deckH/2+2,2.4,0,7);ctx.fill();
      ctx.beginPath();ctx.arc(pile,-deckH/2-2,2.4,0,7);ctx.fill();
    }
    /* height shadow grounded on the deck, offset SE by the lean */
    ctx.save();
    ctx.beginPath();ctx.rect(-deckW/2,-deckH/2,deckW,deckH);ctx.clip();
    ctx.fillStyle="rgba(5,8,14,.3)";
    ctx.beginPath();
    ctx.ellipse(Math.abs(wShift[1])*0.4,-deckH*0.08,
      wr*1.02,wr*0.3,0.25,0,7);ctx.fill();
    ctx.fillStyle="rgba(255,214,150,.13)"; /* deck light pool */
    ctx.beginPath();
    ctx.ellipse(0,0,wr*1.25,wr*0.52,0,0,7);ctx.fill();
    ctx.restore();
    ctx.restore();
    var halo=ctx.createRadialGradient(wx,wy,2,wx,wy,wr*1.7);
    halo.addColorStop(0,"rgba(255,214,150,.09)");
    halo.addColorStop(1,"rgba(255,214,150,0)");
    ctx.fillStyle=halo;
    ctx.beginPath();ctx.arc(wx,wy,wr*1.9,0,7);ctx.fill();
    /* A-frame legs + back stay, feet planted on the deck */
    var feet=[[-0.66,0.58],[0.66,0.58]];
    ctx.lineCap="round";
    feet.forEach(function(foot){
      var fx=ws[0]+foot[0]*wr,fy=ws[1]+foot[1]*wr;
      ctx.strokeStyle="rgba(10,18,28,.55)";
      ctx.lineWidth=Math.max(2.4,2.6*u);
      ctx.beginPath();ctx.moveTo(wx+2,wy+3);ctx.lineTo(fx+2,fy+3);
      ctx.stroke();
      ctx.strokeStyle="rgba(196,224,246,.88)";
      ctx.lineWidth=Math.max(1.8,1.9*u);
      ctx.beginPath();ctx.moveTo(wx,wy);ctx.lineTo(fx,fy);ctx.stroke();
      ctx.fillStyle="#2c3a48"; /* foot pad */
      ctx.beginPath();ctx.ellipse(fx,fy,wr*0.13,wr*0.07,0,0,7);
      ctx.fill();
      ctx.strokeStyle="rgba(220,238,252,.5)";ctx.lineWidth=1;ctx.stroke();
    });
    ctx.strokeStyle="rgba(170,205,235,.6)";
    ctx.lineWidth=Math.max(1.4,1.3*u);
    ctx.beginPath(); /* cross brace */
    ctx.moveTo(ws[0]-0.4*wr,ws[1]+0.34*wr);
    ctx.lineTo(ws[0]+0.4*wr,ws[1]+0.34*wr);ctx.stroke();
    ctx.beginPath(); /* back stay to the deck's far edge */
    ctx.moveTo(wx,wy);
    ctx.lineTo(ws[0]+0.12*wr,ws[1]-0.1*wr);ctx.stroke();
    /* double rim + spokes */
    ctx.strokeStyle="rgba(120,165,205,.55)";
    ctx.lineWidth=Math.max(1.4,1.5*u);
    ctx.beginPath();ctx.arc(wx,wy,wr*0.84,0,7);ctx.stroke();
    for(var i=0;i<12;i++){
      var a=i/12*Math.PI*2+performance.now()/30000;
      ctx.strokeStyle="rgba(185,220,248,.42)";
      ctx.lineWidth=Math.max(1,0.85*u);
      ctx.beginPath();ctx.moveTo(wx,wy);
      ctx.lineTo(wx+Math.cos(a)*wr,wy+Math.sin(a)*wr);ctx.stroke();
    }
    ctx.strokeStyle="rgba(16,28,42,.6)";
    ctx.lineWidth=Math.max(3,3.4*u);
    ctx.beginPath();ctx.arc(wx+1.5,wy+2,wr,0,7);ctx.stroke();
    ctx.strokeStyle="rgba(216,240,255,.92)";
    ctx.lineWidth=Math.max(2.2,2.4*u);
    ctx.beginPath();ctx.arc(wx,wy,wr,0,7);ctx.stroke();
    ctx.strokeStyle="rgba(255,220,160,.75)";
    ctx.lineWidth=Math.max(1,0.9*u);
    ctx.beginPath();ctx.arc(wx,wy,wr*0.965,0,7);ctx.stroke();
    /* cabins hang below their rim point, lit windows, dark roofs */
    var cabW=Math.max(4.5,wr*0.21),cabH=Math.max(5.5,wr*0.26);
    for(var ci=0;ci<12;ci++){
      var ca2=ci/12*Math.PI*2+performance.now()/30000;
      var px2=wx+Math.cos(ca2)*wr,py2=wy+Math.sin(ca2)*wr;
      ctx.strokeStyle="rgba(200,228,250,.7)";ctx.lineWidth=1.3;
      ctx.beginPath();ctx.moveTo(px2,py2);
      ctx.lineTo(px2,py2+cabH*0.34);ctx.stroke();
      ctx.fillStyle="rgba(5,9,16,.45)";
      roundRect(px2-cabW/2+1.6,py2+cabH*0.34+2,cabW,cabH,cabW*0.42);ctx.fill();
      ctx.fillStyle="#31445a";
      roundRect(px2-cabW/2,py2+cabH*0.34,cabW,cabH,cabW*0.42);ctx.fill();
      ctx.strokeStyle="rgba(10,18,28,.8)";ctx.lineWidth=1;
      roundRect(px2-cabW/2,py2+cabH*0.34,cabW,cabH,cabW*0.42);ctx.stroke();
      ctx.fillStyle="rgba(255,216,150,.95)";
      roundRect(px2-cabW*0.34,py2+cabH*0.52,cabW*0.68,cabH*0.42,1.6);
      ctx.fill();
      ctx.fillStyle="#1c2a3a"; /* cabin roof */
      roundRect(px2-cabW*0.56,py2+cabH*0.28,cabW*1.12,cabH*0.16,1.6);
      ctx.fill();
    }
    /* hub */
    ctx.fillStyle="#22344a";
    ctx.beginPath();ctx.arc(wx,wy,Math.max(3.4,wr*0.13),0,7);ctx.fill();
    ctx.strokeStyle="rgba(220,240,255,.85)";ctx.lineWidth=1.6;ctx.stroke();
    ctx.fillStyle="#ffe2ae";
    ctx.beginPath();ctx.arc(wx,wy,Math.max(1.6,wr*0.055),0,7);ctx.fill();
  }
  /* R4 P0-4: Pike Place sign redrawn over the buildings stack.
     Baked sign was cropped/hidden behind roofs+trees from 1st Ave;
     the sign is the identity payoff, so it draws last, unobscured,
     at its true east-edge position. */
  if(sc>0.8){
    var ms=toScreen(SEA.market.x,SEA.market.y);
    if(ms[0]>-280&&ms[0]<W+280&&ms[1]>-280&&ms[1]<H+280){
      ctx.save();ctx.translate(ms[0],ms[1]);
      ctx.rotate(camPhi-0.555);ctx.scale(sc,sc);
      [[-27,29,20.6]].forEach(function(sg,si){
        ctx.fillStyle="rgba(0,0,0,.5)";
        ctx.fillRect(sg[0]+0.7,sg[2]+1,sg[1]-sg[0],4.6);
        ctx.fillStyle="#c8402c";
        ctx.fillRect(sg[0],sg[2],sg[1]-sg[0],4.6);
        ctx.fillStyle="rgba(255,214,196,.45)";
        ctx.fillRect(sg[0],sg[2],sg[1]-sg[0],1);
        ctx.fillStyle="rgba(255,230,175,.95)";
        for(var bulb=sg[0]+2;bulb<sg[1]-1;bulb+=4.2){
          ctx.beginPath();ctx.arc(bulb,sg[2]+4.5,0.5,0,7);ctx.fill();
        }
      });
      ctx.fillStyle="rgba(255,240,228,.98)";
      ctx.font="900 4.6px system-ui";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText("P I K E  P L A C E  M A R K E T",1,22.9);
      ctx.fillStyle="rgba(0,0,0,.45)";
      ctx.beginPath();ctx.arc(-56.5,22.8,3.7,0,7);ctx.fill(); /* R7 P2-4: align with baked clock */
      ctx.fillStyle="#e8e2d4";
      ctx.beginPath();ctx.arc(-57.2,22.1,3.7,0,7);ctx.fill();
      ctx.strokeStyle="#7a2a1e";ctx.lineWidth=0.8;
      ctx.beginPath();ctx.arc(-57.2,22.1,3.7,0,7);ctx.stroke();
      ctx.strokeStyle="#2a2420";ctx.lineWidth=0.65;ctx.lineCap="round";
      ctx.beginPath();
      ctx.moveTo(-57.2,22.1);ctx.lineTo(-57.2,19.7);
      ctx.moveTo(-57.2,22.1);ctx.lineTo(-55.5,23);ctx.stroke();
      ctx.restore();
    }
  }
  drawLandmarkLabel(SEA.needle.x,SEA.needle.y,"SPACE NEEDLE",sc,58);
  drawLandmarkLabel(SEA.memorial.x,SEA.memorial.y,
    "MEMORIAL STADIUM",sc,44);
  drawLandmarkLabel(SEA.wheel.x,SEA.wheel.y,"GREAT WHEEL",sc,50);
  var ns=toScreen(SEA.needle.x,SEA.needle.y);
  if(ns[0]>-120&&ns[0]<W+120&&ns[1]>-120&&ns[1]<H+120){
    var pulse=0.5+0.5*Math.sin(performance.now()/900);
    var nh=ctx.createRadialGradient(ns[0],ns[1],1,ns[0],ns[1],30*u+8);
    nh.addColorStop(0,"rgba(190,230,255,"+(0.1+0.08*pulse)+")");
    nh.addColorStop(1,"rgba(190,230,255,0)");
    ctx.fillStyle=nh;
    ctx.beginPath();ctx.arc(ns[0],ns[1],30*u+8,0,7);ctx.fill();
  }
}
/* ---- R4 downtown identity (P1-7): form, not text ----
   Monorail guideway over 5th Avenue with a moving train, and
   sightline form-icons at the frame edge for the Wheel / Market /
   Needle / stadium when they are near but off-screen. Seattle in
   3s must not depend on the intro or on street-name chips. */
var MONORAIL=[[ -400,950],[-260,820],[-120,640],[-40,470],[-12,364],
  [36,242],[85,164],[115,89],[192,-10],[214,-84],[270,-138],
  [314,-231],[354,-272],[386,-315]];
function drawMonorail(sc){
  if(!currentTheme||currentTheme.id!=="seattle"||sc<0.8)return;
  var pts=MONORAIL;
  /* twin beams with SE shadow, pillars every ~28m */
  [-1.7,1.7].forEach(function(off){
    [true,false].forEach(function(shadow){
      ctx.strokeStyle=shadow?"rgba(3,6,12,.15)":"rgba(150,166,184,.19)"; /* R6 P2-3: road-marking luminance */
      ctx.lineWidth=Math.max(1,(shadow?1.1:0.65)*sc);
      ctx.lineCap="round";ctx.lineJoin="round";
      ctx.beginPath();
      var started=false;
      for(var i=0;i<pts.length-1;i++){
        var a=pts[i],b=pts[i+1];
        var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;
        var nx=-dy/L*off+(shadow?3.2:0),ny=dx/L*off+(shadow?-4:0);
        var s1=toScreen(a[0]+nx,a[1]+ny),s2=toScreen(b[0]+nx,b[1]+ny);
        if(s1[0]<-80||s1[0]>W+80||s1[1]<-80||s1[1]>H+80){
          if(s2[0]<-80||s2[0]>W+80||s2[1]<-80||s2[1]>H+80){
            started=false;continue;
          }
        }
        if(!started){ctx.moveTo(s1[0],s1[1]);started=true;}
        ctx.lineTo(s2[0],s2[1]);
      }
      ctx.stroke();
    });
  });
  var total=0,segs=[];
  for(var i2=0;i2<pts.length-1;i2++){
    var l2=Math.hypot(pts[i2+1][0]-pts[i2][0],pts[i2+1][1]-pts[i2][1]);
    segs.push(l2);total+=l2;
  }
  function pointAt(d){
    d=((d%total)+total)%total;
    for(var i3=0;i3<segs.length;i3++){
      if(d<=segs[i3]){
        var a=pts[i3],b=pts[i3+1],f=segs[i3]?d/segs[i3]:0;
        return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,
          Math.atan2(b[1]-a[1],b[0]-a[0])];
      }
      d-=segs[i3];
    }
    return [pts[0][0],pts[0][1],0];
  }
  for(var pd=14;pd<total;pd+=28){ /* pillars */
    var pp=pointAt(pd),ps=toScreen(pp[0],pp[1]);
    if(ps[0]<-40||ps[0]>W+40||ps[1]<-40||ps[1]>H+40)continue;
    ctx.fillStyle="rgba(3,6,12,.4)";
    ctx.beginPath();
    ctx.ellipse(ps[0]+3*sc,ps[1]+4*sc,3.4*sc,2.4*sc,0.6,0,7);ctx.fill();
    ctx.fillStyle="rgba(120,134,150,.9)";
    ctx.beginPath();ctx.arc(ps[0],ps[1],Math.max(1.2,1.5*sc),0,7);ctx.fill();
  }
  /* train: ping-pong along the guideway, red/blue by cycle */
  var cycle=performance.now()/1000*(reduceMotion?0:9); /* 9 m/s */
  var phase=(cycle%(total*2));
  var trainD=phase<total?phase:total*2-phase;
  var dirSign=phase<total?1:-1;
  var trainCol=Math.floor(cycle/(total*2))%2?"#3a6ea8":"#b03a34";
  for(var car=0;car<2;car++){
    var cp=pointAt(trainD-dirSign*car*19);
    var cs=toScreen(cp[0],cp[1]);
    if(cs[0]<-70||cs[0]>W+70||cs[1]<-70||cs[1]>H+70)continue;
    var ang=camPhi-cp[2]; /* world heading -> screen angle */
    if(dirSign<0)ang+=Math.PI;
    ctx.save();ctx.translate(cs[0],cs[1]);ctx.rotate(ang);ctx.scale(sc,sc);
    ctx.fillStyle="rgba(3,6,12,.45)";
    ctx.fillRect(-8.5+2.6,-2.1+3.4,17,4.2);
    ctx.fillStyle=trainCol;
    ctx.beginPath();
    ctx.moveTo(-8.5,-2.1);ctx.lineTo(5.5,-2.1);
    ctx.quadraticCurveTo(9.5,0,5.5,2.1);ctx.lineTo(-8.5,2.1);
    ctx.quadraticCurveTo(-9.8,0,-8.5,-2.1);ctx.closePath();ctx.fill();
    ctx.fillStyle="rgba(235,244,252,.92)"; /* roof stripe */
    ctx.fillRect(-7.6,-1.15,13.6,2.3);
    ctx.fillStyle="rgba(28,44,62,.9)"; /* window band */
    for(var wn3=0;wn3<5;wn3++)ctx.fillRect(-6.8+wn3*2.9,-0.85,2.1,1.7);
    ctx.fillStyle="rgba(255,240,200,.95)"; /* headlight */
    ctx.beginPath();ctx.arc(8.6,0,0.75,0,7);ctx.fill();
    ctx.restore();
  }
}
/* Sightline form-icons: nearest Seattle landmarks off-screen but
   within 850m, drawn as their plan silhouettes at the frame edge in
   the true direction. Clear state only; never fights a chase. */
function drawSeattleSightlines(){
  if(!currentTheme||currentTheme.id!=="seattle")return;
  if(!G||G.phase!=="playing"||introZoom||G.seenNow||G.searching)return;
  var marks=[
    {kind:"wheel",x:SEA.wheel.x,y:SEA.wheel.y},
    {kind:"market",x:SEA.market.x,y:SEA.market.y},
    {kind:"needle",x:SEA.needle.x,y:SEA.needle.y},
    {kind:"stadium",x:SEA.lumen.x,y:SEA.lumen.y}
  ].map(function(m){
    m.d=Math.hypot(m.x-G.player.x,m.y-G.player.y);
    m.s=toScreen(m.x,m.y);
    return m;
  }).filter(function(m){
    return m.d<850&&(m.s[0]<26||m.s[0]>W-26||m.s[1]<150||m.s[1]>H-70);
  }).sort(function(a,b){return a.d-b.d;}).slice(0,3);
  var sightPlaced=[];
  marks.forEach(function(m){
    /* Inset for icon+tick+label, below the HUD/catch bar. The
       compass/speedometer corner reserves are gone with them. */
    var ex=Math.max(42,Math.min(W-42,m.s[0]));
    var ey=Math.max(188,Math.min(H-110,m.s[1]));
    sightPlaced.forEach(function(q){
      if(Math.abs(q[0]-ex)<76&&Math.abs(q[1]-ey)<66)
        ey=Math.max(188,Math.min(H-110,ey+(ey<q[1]?-66:66)));
    });
    sightPlaced.push([ex,ey]);
    var fade=0.96; /* R7 P1-3: distance fade washed NEEDLE/STADIUM to illegible */
    ctx.save();ctx.translate(ex,ey);ctx.globalAlpha=fade;
    ctx.fillStyle="rgba(6,10,17,.82)";
    ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.fill();
    ctx.strokeStyle="rgba(190,214,240,.35)";ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.stroke();
    /* direction tick toward the landmark */
    var ta=Math.atan2(m.s[1]-ey,m.s[0]-ex);
    ctx.fillStyle="rgba(255,214,150,.9)";
    ctx.save();ctx.rotate(ta);
    ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(15,-3.4);ctx.lineTo(15,3.4);
    ctx.closePath();ctx.fill();ctx.restore();
    if(m.kind==="wheel"){
      ctx.strokeStyle="rgba(205,232,252,.95)";ctx.lineWidth=1.7;
      ctx.beginPath();ctx.arc(0,-1,9.5,0,7);ctx.stroke();
      ctx.lineWidth=1;
      for(var sp3=0;sp3<6;sp3++){
        var sa3=sp3/6*Math.PI*2;
        ctx.beginPath();ctx.moveTo(0,-1);
        ctx.lineTo(Math.cos(sa3)*9.5,-1+Math.sin(sa3)*9.5);ctx.stroke();
        ctx.fillStyle="rgba(255,220,160,.95)";
        ctx.beginPath();
        ctx.arc(Math.cos(sa3)*9.5,-1+Math.sin(sa3)*9.5,1.6,0,7);ctx.fill();
      }
      ctx.strokeStyle="rgba(190,218,242,.8)";
      ctx.beginPath();ctx.moveTo(0,-1);ctx.lineTo(-7,12);
      ctx.moveTo(0,-1);ctx.lineTo(7,12);ctx.stroke();
    }else if(m.kind==="needle"){
      ctx.strokeStyle="rgba(168,216,240,.85)";ctx.lineWidth=1.6;
      [[-10,11],[10,11],[0,13]].forEach(function(foot){
        ctx.beginPath();ctx.moveTo(0,-3);
        ctx.lineTo(foot[0],foot[1]);ctx.stroke();
      });
      ctx.fillStyle="rgba(76,92,108,.98)";
      ctx.beginPath();ctx.ellipse(0,-5,11,4.6,0,0,7);ctx.fill();
      ctx.strokeStyle="rgba(255,205,140,.8)";ctx.lineWidth=1.2;
      ctx.beginPath();ctx.ellipse(0,-5,11,4.6,0,0,Math.PI);ctx.stroke();
      ctx.strokeStyle="rgba(220,240,252,.9)";
      ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(0,-14);ctx.stroke();
      ctx.fillStyle="#fff3d0";
      ctx.beginPath();ctx.arc(0,-14.5,1.5,0,7);ctx.fill();
    }else if(m.kind==="market"){ /* R7 P1-3: sign band + awning + clock, readable */
      ctx.fillStyle="#c03c2a";ctx.fillRect(-12.5,-8,25,6.5); /* sign band */
      ctx.fillStyle="#fff3e0";
      for(var mb=0;mb<5;mb++)ctx.fillRect(-10+mb*4.6,-6.2,2.6,2.8); /* letter ticks */
      for(var ma=0;ma<6;ma++){ /* striped awning */
        ctx.fillStyle=ma%2?"#e8e2d4":"#2e5c42";
        ctx.fillRect(-12.5+ma*4.2,-1.5,4.2,5);
      }
      ctx.fillStyle="rgba(0,0,0,.35)";ctx.fillRect(-12.5,3.5,25,1.6);
      ctx.fillStyle="#f4ecd8"; /* clock */
      ctx.beginPath();ctx.arc(9.5,7.5,3.4,0,7);ctx.fill();
      ctx.strokeStyle="#7a2a1e";ctx.lineWidth=1.1;ctx.stroke();
      ctx.strokeStyle="#2a2420";ctx.beginPath();
      ctx.moveTo(9.5,7.5);ctx.lineTo(9.5,5.2);
      ctx.moveTo(9.5,7.5);ctx.lineTo(11.2,8.2);ctx.stroke();
    }else{ /* stadium bowl */
      ctx.fillStyle="rgba(120,132,142,.95)";
      ctx.beginPath();ctx.ellipse(0,0,12.5,9,0,0,7);ctx.fill();
      ctx.fillStyle="#264834";
      ctx.beginPath();ctx.ellipse(0,0,8.4,5.6,0,0,7);ctx.fill();
      ctx.strokeStyle="rgba(235,242,248,.9)";ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(0,1.5,11,7.6,0,0.25,Math.PI-0.25);ctx.stroke();
      ctx.beginPath();ctx.ellipse(0,-1.5,11,7.6,0,Math.PI+0.25,Math.PI*2-0.25);
      ctx.stroke();
    }
    /* R5 P0-3: label the sightline icon so the form is named */
    var lmLabel={wheel:"GREAT WHEEL",needle:"SPACE NEEDLE",
      market:"PIKE MARKET",stadium:"STADIUM"}[m.kind];
    if(lmLabel){
      ctx.font="900 9px system-ui"; /* R7 P1-3 */ctx.textAlign="center";
      ctx.textBaseline="middle";
      var llw=ctx.measureText(lmLabel).width+10;
      /* label flips/clamps inward: never clipped by the screen edge */
      var llx=Math.max(llw/2+12-ex,Math.min(W-llw/2-12-ex,0));
      ctx.fillStyle="rgba(4,7,12,.9)"; /* R7 P1-3: dark pill, white label */
      roundRect(llx-llw/2,20,llw,15,7.5);ctx.fill();
      ctx.strokeStyle="rgba(220,236,252,.55)";ctx.lineWidth=1;
      roundRect(llx-llw/2,20,llw,15,7.5);ctx.stroke();
      ctx.fillStyle="#ffffff";ctx.fillText(lmLabel,llx,28);
    }
    ctx.restore();
  });
}

/* =====================================================================
   Seattle street furniture: signs / signals / junctions (loop 2).
   Original procedural painters in a registry; placement is derived
   deterministically from the graph (NODES/EDGES/ADJ/ONEWAY) and the
   OSM signal points in map.details. Visual only: no sim, fairness,
   cone or HUD behaviour reads any of this. Seattle-gated so other
   cities keep their existing markings exactly.
   ===================================================================== */
/* Shared street-furniture system: Seattle first, Toronto is the
   template proof. City-specific signs layer on top (07c). */
function isSeattleFurniture(){
  return !!(currentMap&&(currentMap.id==="seattle-downtown"||
    currentMap.id==="toronto-downtown"||
    currentMap.id==="mumbai-fort"||
    currentMap.id==="delhi-cp"||
    currentMap.id==="bengaluru-mg"||
    currentMap.id==="chennai-anna-salai"||
    currentMap.id==="las-vegas-strip"||
    currentMap.id==="london-mayfair"||
    currentMap.id==="nyc-midtown"||
    currentMap.id==="tokyo-ginza"||
    currentMap.id==="paris-marais"||
    currentMap.id==="sydney-cbd"||
    currentMap.id==="dubai-business-bay"||
    currentMap.id==="pondicherry-white-town"));
}
function signHash(a,b){
  var h=Math.imul(a+1,374761393)^Math.imul(b+1,668265263)^0x5bf03635;
  h=Math.imul(h^(h>>>13),1274126177);
  return ((h^(h>>>16))>>>0)/4294967295;
}
function abbrevStreet(name){
  return String(name||"").toUpperCase()
    .replace(/\bAVENUE\b/,"AVE").replace(/\bSTREET\b/,"ST")
    .replace(/\bBOULEVARD\b/,"BLVD").replace(/\bWAY\b/,"WAY");
}
/* Per-city blade standard (template hook): Toronto blades are
   blue with mixed-case names ("King St W"); Seattle/Mumbai keep
   the uppercase form. Validator and placement share this. */
var TOR_BLADE_FILL="#104a8a";
function bladeTextFor(name){
  /* OSM class names are not street names (Delhi P0 data hygiene) */
  if(/^(residential|tertiary|secondary|primary|unclassified|living_street)$/i
     .test(String(name||"").trim()))return "";
  if(currentMap&&currentMap.id==="chennai-anna-salai"){
    /* short readable blades; Tamil glyph bar rides on top.
       "Side street" is an OSM class placeholder (21 edges),
       not a name: culled like residential/tertiary. */
    if(/^side street$/i.test(String(name||"").trim()))return "";
    return String(name||"")
      .replace(/Anna Salai \(Mount Road\)/,"Anna Salai")
      .replace(/\bRoad\b/,"Rd").replace(/\bStreet\b/,"St")
      .toUpperCase();
  }
  if(currentMap&&currentMap.id==="sydney-cbd"){
    /* AU blades: GEORGE ST / MACQUARIE ST uppercase */
    return String(name||"")
      .replace(/\bStreet\b/,"ST").replace(/\bRoad\b/,"RD")
      .replace(/\bPlace\b/,"PL").toUpperCase();
  }
  if(currentMap&&currentMap.id==="dubai-business-bay"){
    /* bilingual blades drawn by Dubai sign layer; shared
       blade carries English, class names blank */
    if(/^(residential|tertiary|secondary|primary|unclassified)$/
       .test(String(name||"")))return "";
    var en=(typeof DUB!=="undefined"&&DUB.streetEn[name])||name;
    return String(en||"").toUpperCase();
  }
  if(currentMap&&currentMap.id==="las-vegas-strip"){
    /* backlit-box arterials only; resort service drives are
       sign confetti (and some carry brand-ish names): culled */
    var lvNames={"South Las Vegas Boulevard":"S LAS VEGAS BLVD",
      "East Flamingo Road":"FLAMINGO RD",
      "Sands Avenue":"SANDS AVE",
      "Spring Mountain Road":"SPRING MTN RD",
      "East Harmon Avenue":"HARMON AVE",
      "Koval Lane":"KOVAL LN",
      "Sammy Davis Junior Drive":"SAMMY DAVIS JR",
      "Frank Sinatra Drive":"SINATRA DR",
      "Dean Martin Drive":"DEAN MARTIN DR",
      "West Twain Avenue":"TWAIN AVE"};
    return lvNames[String(name||"").trim()]||"";
  }
  if(currentMap&&currentMap.id==="london-mayfair"){
    /* Westminster nameplate capitals; mews/place service names
       are confetti at gameplay scale: culled blank */
    var nm=String(name||"").trim();
    if(/\b(Mews|Place|Hill|Yard|Court)$/.test(nm))return "";
    return nm.replace(/\bStreet\b/,"St")
      .replace(/\bRoad\b/,"Rd").replace(/\bAvenue\b/,"Ave")
      .replace(/\bSquare\b/,"Sq").toUpperCase();
  }
  if(currentMap&&currentMap.id==="tokyo-ginza"){
    var jp={"昭和通り":"昭和通り SHOWA","晴海通り":"晴海通り HARUMI",
      "鍛冶橋通り":"鍛冶橋通り KAJIBASHI","外堀通り":"外堀通り SOTOBORI",
      "大名小路":"大名小路 DAIMYO","丸の内仲通り":"仲通り NAKA-DORI",
      "みゆき通り":"みゆき通り MIYUKI","松屋通り":"松屋通り MATSUYA",
      "あづま通り":"あづま通り AZUMA","柳通り":"柳通り YANAGI",
      "木挽町通り":"木挽町通り KOBIKICHO"};
    return jp[String(name||"").trim()]||"";
  }
  if(currentMap&&currentMap.id==="paris-marais"){
    /* blue enamel plaques carry street names in 07l; shared
       blade only for the great axes, blank elsewhere */
    var fr={"Rue de Rivoli":"RUE DE RIVOLI",
      "Boulevard de Sébastopol":"BD DE SEBASTOPOL",
      "Rue de Turbigo":"RUE DE TURBIGO",
      "Rue Rambuteau":"RUE RAMBUTEAU",
      "Rue Saint-Antoine":"RUE SAINT-ANTOINE",
      "Rue de Turenne":"RUE DE TURENNE",
      "Boulevard Beaumarchais":"BD BEAUMARCHAIS",
      "Quai de l'Hôtel de Ville":"QUAI DE L'HOTEL DE VILLE"};
    return fr[String(name||"").trim()]||"";
  }
  if(currentMap&&currentMap.id==="pondicherry-white-town"){
    /* French enamel blades: Rue Dumas / Goubert Avenue;
       Tamil glyph bar rides in the city sign layer */
    var fr2=(typeof PON!=="undefined"&&PON.blades[name])||name;
    return String(fr2||"").toUpperCase();
  }
  if(currentMap&&currentMap.id==="nyc-midtown"){
    /* NYC green blades: 5 AV / W 42 ST / BROADWAY */
    var nn=String(name||"").trim();
    var av=nn.match(/^(\d+)(?:st|nd|rd|th) Avenue$/);
    if(av)return av[1]+" AV";
    if(nn==="Madison Avenue")return "MADISON AV";
    if(nn==="Park Avenue")return "PARK AV";
    if(nn==="Broadway")return "BROADWAY";
    var st=nn.match(/^(West|East) (\d+)(?:st|nd|rd|th) Street$/);
    if(st)return (st[1]==="West"?"W ":"E ")+st[2]+" ST";
    return abbrevStreet(nn);
  }
  if(currentMap&&currentMap.id==="bengaluru-mg"){
    /* short readable blades; Kannada glyph bar rides on top */
    return String(name||"")
      .replace(/Mahatma Gandhi Road/,"MG Road")
      .replace(/\bRoad\b/,"Rd").toUpperCase();
  }
  if(currentMap&&currentMap.id==="toronto-downtown"){
    return String(name||"")
      .replace(/\bAvenue\b/,"Ave").replace(/\bStreet\b/,"St")
      .replace(/\bBoulevard\b/,"Blvd")
      .replace(/\bWest\b/,"W").replace(/\bEast\b/,"E")
      .replace(/\bNorth\b/,"N").replace(/\bSouth\b/,"S");
  }
  return abbrevStreet(name);
}
/* Sign face painters. Caller translates to the sign centre in screen
   px and rotates; local +x is the sign's reading/arrow direction,
   local -y is up. Sizes are px at gameplay scale, scaled by `u`. */
function signPost(u,drop){
  ctx.strokeStyle="rgba(20,26,34,.92)";ctx.lineWidth=2.4*u;
  ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(0,drop*0.32);ctx.lineTo(0,drop);ctx.stroke();
  ctx.fillStyle="rgba(10,14,20,.55)";
  ctx.beginPath();ctx.ellipse(3*u,drop+1.5*u,6*u,2.2*u,0,0,7);ctx.fill();
}
function paintBlade(u,opt){
  var text=opt.text||"",w=Math.max(30*u,(text.length*5.7+12)*u),h=12.5*u;
  signPost(u,17*u);
  ctx.fillStyle="rgba(0,0,0,.4)";
  roundRect(-w/2+1.6*u,-h/2+2*u,w,h,2.5*u);ctx.fill();
  ctx.fillStyle=opt.fill||"#0d5c3f";
  roundRect(-w/2,-h/2,w,h,2.5*u);ctx.fill();
  if(opt.band){ctx.fillStyle=opt.band;
    ctx.fillRect(-w/2,-h/2,w,3*u);}
  if(opt.glyph&&typeof paintKannadaGlyphBar==="function"){
    ctx.save();ctx.translate(0,-h/2+2.6*u);ctx.scale(0.72,0.72);
    paintKannadaGlyphBar(u,w-16*u);ctx.restore();
  }
  if(opt.tamil&&typeof paintTamilGlyphBar==="function"){
    ctx.save();ctx.translate(0,-h/2+2.6*u);ctx.scale(0.72,0.72);
    paintTamilGlyphBar(u,w-16*u);ctx.restore();
  }
  ctx.strokeStyle=opt.stroke||"rgba(240,248,244,.92)";
  ctx.lineWidth=1.3*u;
  roundRect(-w/2+1.1*u,-h/2+1.1*u,w-2.2*u,h-2.2*u,1.8*u);ctx.stroke();
  if(text){
    ctx.fillStyle=opt.textCol||"#f4faf6";ctx.font="800 "+(8.6*u)+"px system-ui";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(text,0,0.5*u);
  }
}
function paintOneWay(u){
  var w=27*u,h=11.5*u;signPost(u,15*u);
  ctx.fillStyle="#f2f4f6";roundRect(-w/2,-h/2,w,h,2*u);ctx.fill();
  ctx.strokeStyle="#151a21";ctx.lineWidth=1.6*u;
  roundRect(-w/2,-h/2,w,h,2*u);ctx.stroke();
  ctx.fillStyle="#151a21";ctx.beginPath();
  ctx.moveTo(-11*u,-2.6*u);ctx.lineTo(3*u,-2.6*u);ctx.lineTo(3*u,-5.4*u);
  ctx.lineTo(12*u,0);ctx.lineTo(3*u,5.4*u);ctx.lineTo(3*u,2.6*u);
  ctx.lineTo(-11*u,2.6*u);ctx.closePath();ctx.fill();
}
function paintDoNotEnter(u){
  var r=10.5*u;signPost(u,16*u);
  ctx.fillStyle="#c62f2f";ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.8*u;
  ctx.beginPath();ctx.arc(0,0,r-1*u,0,7);ctx.stroke();
  ctx.fillStyle="#f6f7f8";ctx.fillRect(-7.5*u,-2.4*u,15*u,4.8*u);
}
function paintStop(u){
  var r=11*u;signPost(u,17*u);
  ctx.fillStyle="#c62f2f";ctx.beginPath();
  for(var i=0;i<8;i++){
    var a=Math.PI/8+i*Math.PI/4,x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.closePath();ctx.fill();
  ctx.strokeStyle="#f6f7f8";ctx.lineWidth=1.5*u;ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="900 "+(8.5*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("STOP",0,0.5*u);
}
function paintYield(u){
  var w=22*u,h=19.5*u;signPost(u,17*u);
  ctx.fillStyle="#f6f7f8";ctx.beginPath();
  ctx.moveTo(-w/2,-h/2);ctx.lineTo(w/2,-h/2);ctx.lineTo(0,h/2);
  ctx.closePath();ctx.fill();
  ctx.strokeStyle="#c62f2f";ctx.lineWidth=3.4*u;ctx.lineJoin="round";
  ctx.stroke();
}
function paintTurnOnly(u,opt){
  var s=20*u;signPost(u,17*u);
  ctx.fillStyle="#f2f4f6";roundRect(-s/2,-s/2,s,s,2.5*u);ctx.fill();
  ctx.strokeStyle="#151a21";ctx.lineWidth=1.6*u;
  roundRect(-s/2,-s/2,s,s,2.5*u);ctx.stroke();
  var dir=opt.turn==="left"?-1:1;
  ctx.strokeStyle="#151a21";ctx.lineWidth=3*u;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(-dir*1.5*u,6.5*u);
  ctx.quadraticCurveTo(-dir*1.5*u,-2*u,dir*4.5*u,-2.5*u);ctx.stroke();
  ctx.fillStyle="#151a21";ctx.beginPath();
  ctx.moveTo(dir*8*u,-2.5*u);ctx.lineTo(dir*2.5*u,-6*u);
  ctx.lineTo(dir*2.5*u,1*u);ctx.closePath();ctx.fill();
}
function paintParking(u){
  var s=18*u;signPost(u,17*u);
  ctx.fillStyle="#14509e";roundRect(-s/2,-s/2,s,s,2.5*u);ctx.fill();
  ctx.strokeStyle="#eef4fb";ctx.lineWidth=1.5*u;
  roundRect(-s/2+1*u,-s/2+1*u,s-2*u,s-2*u,2*u);ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="900 "+(13*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("P",0,0.5*u);
}
function paintBusStop(u){
  var w=19*u,h=24*u;signPost(u,19*u);
  ctx.fillStyle="#0e4d7a";roundRect(-w/2,-h/2,w,h,3*u);ctx.fill();
  ctx.strokeStyle="#e8f2fa";ctx.lineWidth=1.4*u;
  roundRect(-w/2+1*u,-h/2+1*u,w-2*u,h-2*u,2.4*u);ctx.stroke();
  /* original bus-front glyph */
  ctx.fillStyle="#f4f8fc";roundRect(-5.5*u,-8.5*u,11*u,10*u,2*u);ctx.fill();
  ctx.fillStyle="#0e4d7a";ctx.fillRect(-4.2*u,-7.2*u,8.4*u,3.6*u);
  ctx.beginPath();ctx.arc(-3.4*u,-0.6*u,1.5*u,0,7);
  ctx.arc(3.4*u,-0.6*u,1.5*u,0,7);ctx.fill();
  ctx.fillStyle="#fff";ctx.font="900 "+(7*u)+"px system-ui";
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("BUS",0,6.8*u);
}
function paintSignalHead(u,opt){
  if(opt&&opt.horizontal){
    /* Japanese horizontal head: red/amber/green left-to-right */
    var hw=29*u,hh=12.5*u;
    ctx.fillStyle="rgba(0,0,0,.42)";
    roundRect(-hw/2+1.6*u,-hh/2+2.2*u,hw,hh,3.4*u);ctx.fill();
    ctx.fillStyle="#141a21";
    roundRect(-hw/2,-hh/2,hw,hh,3.4*u);ctx.fill();
    ctx.strokeStyle="rgba(226,234,242,.5)";ctx.lineWidth=1.1*u;
    roundRect(-hw/2,-hh/2,hw,hh,3.4*u);ctx.stroke();
    [["red","#ef4444"],["amber","#fbbf24"],
     ["green","#4ade80"]].forEach(function(lamp,i){
      var x=(-9.2+i*9.2)*u,lit=opt.state===lamp[0];
      if(lit){
        ctx.fillStyle=lamp[1];ctx.globalAlpha*=0.28;
        ctx.beginPath();ctx.arc(x,0,7.6*u,0,7);ctx.fill();
        ctx.globalAlpha/=0.28;
      }
      ctx.fillStyle=lit?lamp[1]:"rgba(120,132,146,.34)";
      ctx.beginPath();ctx.arc(x,0,3.7*u,0,7);ctx.fill();
      if(lit){
        ctx.fillStyle="rgba(255,255,255,.75)";
        ctx.beginPath();ctx.arc(x-1.1*u,-1.1*u,1.15*u,0,7);
        ctx.fill();
      }
    });
    return;
  }
  var w=12.5*u,h=29*u;
  ctx.fillStyle="rgba(0,0,0,.42)";
  roundRect(-w/2+1.6*u,-h/2+2.2*u,w,h,3.4*u);ctx.fill();
  ctx.fillStyle="#141a21";roundRect(-w/2,-h/2,w,h,3.4*u);ctx.fill();
  ctx.strokeStyle="rgba(226,234,242,.5)";ctx.lineWidth=1.1*u;
  roundRect(-w/2,-h/2,w,h,3.4*u);ctx.stroke();
  var lamps=[["red","#ef4444"],["amber","#fbbf24"],["green","#4ade80"]];
  lamps.forEach(function(lamp,i){
    var y=(-9.2+i*9.2)*u;
    /* UK red+amber before green lights both lamps */
    var lit=opt.state===lamp[0]||
      (opt.state==="redamber"&&(lamp[0]==="red"||
      lamp[0]==="amber"));
    if(lit){
      ctx.fillStyle=lamp[1];ctx.globalAlpha*=0.28;
      ctx.beginPath();ctx.arc(0,y,7.6*u,0,7);ctx.fill();
      ctx.globalAlpha/=0.28;
    }
    ctx.fillStyle=lit?lamp[1]:"rgba(120,132,146,.34)";
    ctx.beginPath();ctx.arc(0,y,3.7*u,0,7);ctx.fill();
    if(lit){
      ctx.fillStyle="rgba(255,255,255,.75)";
      ctx.beginPath();ctx.arc(-1.1*u,y-1.1*u,1.15*u,0,7);ctx.fill();
    }
  });
}
var SIGN_REGISTRY={
  blade:{paint:paintBlade,upright:false},
  oneWay:{paint:paintOneWay,upright:false},
  doNotEnter:{paint:paintDoNotEnter,upright:true},
  stop:{paint:paintStop,upright:true},
  yield:{paint:paintYield,upright:true},
  turnOnly:{paint:paintTurnOnly,upright:false},
  parking:{paint:paintParking,upright:true},
  busStop:{paint:paintBusStop,upright:true},
  signal:{paint:paintSignalHead,upright:false}
};
/* Visual signal cycle: 26s, two street axes, 1s all-red between.
   Pure function of (node, axis, t) so evidence can pin R/A/G. */
function signalStateAt(nodeIdx,axis,tSec){
  var off=(nodeIdx*7.3)%26,t=((tSec+off)%26+26)%26;
  if(axis===0)return t<10?"green":t<12?"amber":"red";
  return t>=13&&t<23?"green":t>=23&&t<25?"amber":"red";
}
var furnitureCache=null;
function streetFurniture(){
  if(!isSeattleFurniture())return null;
  var key=currentMap.id+"|"+NODES.length+"|"+EDGES.length;
  if(furnitureCache&&furnitureCache.key===key)return furnitureCache;
  var incident=NODES.map(function(){return [];});
  EDGES.forEach(function(e){
    incident[e.a].push({edge:e.i,to:e.b});
    incident[e.b].push({edge:e.i,to:e.a});
  });
  var nodeDeg=incident.map(function(a){return a.length;});
  var osmSignals=(currentMap.details&&currentMap.details.signals)||[];
  var junctions=[],turnArrows={},counts={};
  function bump(kind){counts[kind]=(counts[kind]||0)+1;}
  NODES.forEach(function(n,ni){
    var arms=incident[ni].map(function(a){
      var e=EDGES[a.edge],o=NODES[a.to];
      var dx=o.x-n.x,dy=o.y-n.y,L=Math.hypot(dx,dy)||1;
      return {edge:a.edge,to:a.to,ux:dx/L,uy:dy/L,len:L,
        name:e.name,cls:e.roadClass,
        onewayDir:ONEWAY[a.edge]||0};
    });
    var deg=arms.length;
    var sigDist=1e9;
    osmSignals.forEach(function(sg){
      sigDist=Math.min(sigDist,Math.hypot(sg[0]-n.x,sg[1]-n.y));
    });
    /* Downtown degree>=3 junctions are signalised; the OSM point
       confirms most, the rest are graph-truncated corners.
       Delhi R2: CP ring merges are not all signalised (168 heads
       was confetti); OSM signal points + major-major only. */
    var delSig=currentMap&&(currentMap.id==="delhi-cp"||
      currentMap.id==="bengaluru-mg"||
      currentMap.id==="chennai-anna-salai"||
      currentMap.id==="las-vegas-strip"||
      currentMap.id==="london-mayfair"||
      currentMap.id==="nyc-midtown"||
      currentMap.id==="tokyo-ginza"||
      currentMap.id==="paris-marais"||
    currentMap.id==="sydney-cbd"||
    currentMap.id==="dubai-business-bay"||
    currentMap.id==="pondicherry-white-town");
    var majorArms=arms.filter(function(a){return a.cls==="major";})
      .length;
    var lonSig=currentMap&&(currentMap.id==="london-mayfair"||
      currentMap.id==="nyc-midtown"||
      currentMap.id==="tokyo-ginza"||
      currentMap.id==="paris-marais"||
    currentMap.id==="sydney-cbd"||
    currentMap.id==="dubai-business-bay");
    var signalised=lonSig?(deg>=3&&(sigDist<42||
      (deg>=4&&majorArms>=3))):delSig?(deg>=3&&(sigDist<70||
      (deg>=4&&majorArms>=3))):deg>=3;
    var sorted=arms.slice().sort(function(p,q){
      return Math.atan2(p.uy,p.ux)-Math.atan2(q.uy,q.ux);});
    /* principal axes for phase + junction box */
    var axis0=sorted.length?Math.atan2(sorted[0].uy,sorted[0].ux):0;
    arms.forEach(function(arm){
      var d=Math.abs(((Math.atan2(arm.uy,arm.ux)-axis0)%Math.PI+Math.PI)%Math.PI);
      arm.axis=(d<0.62||d>Math.PI-0.62)?0:1;
    });
    /* sidewalk corners: bisector point clearing both kerb lines */
    var corners=[];
    if(deg>=3)sorted.forEach(function(arm,i){
      var next=sorted[(i+1)%deg];
      var a1=Math.atan2(arm.uy,arm.ux),a2=Math.atan2(next.uy,next.ux);
      var sector=((a2-a1)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
      if(sector>Math.PI*1.05)return;
      var mid=a1+sector/2,bx=Math.cos(mid),by=Math.sin(mid);
      var dist=17;
      [arm,next].forEach(function(am){
        var need=(roadDims(am.cls).casing/2-0.6)/
          Math.max(0.34,Math.abs(bx*am.uy-by*am.ux));
        dist=Math.max(dist,need);
      });
      dist=Math.min(dist,37);
      corners.push({x:n.x+bx*dist,y:n.y+by*dist,bx:bx,by:by,
        dist:dist,sector:sector,armA:arm,armB:next});
    });
    var j={node:ni,x:n.x,y:n.y,deg:deg,arms:arms,corners:corners,
      signalised:signalised,osmSignalDist:Math.round(sigDist),
      blades:[],signals:[],signs:[]};
    if(deg>=3){
      /* paired street blades: avenue + street names from edge data */
      var names=[];
      arms.slice().sort(function(p,q){
        return (q.cls==="major")-(p.cls==="major");}).forEach(function(arm){
        if(arm.name&&names.indexOf(arm.name)<0)names.push(arm.name);
      });
      var corner=corners.slice().sort(function(p,q){
        var ps=Math.abs(p.sector-Math.PI/2)-(p.bx+p.by)*0.22;
        var qs=Math.abs(q.sector-Math.PI/2)-(q.bx+q.by)*0.22;
        return ps-qs;})[0];
      if(corner)names.slice(0,2).forEach(function(name,bi){
        var arm=arms.filter(function(a){return a.name===name;})[0];
        j.blades.push({x:corner.x+arm.ux*7.5,
          y:corner.y+arm.uy*7.5,
          ang:Math.atan2(arm.uy,arm.ux),text:bladeTextFor(name),
          street:name});
        bump("blade");
      });
      /* signal per approach: far-corner pole, mast arm, head over
         the far side facing the approach */
      if(signalised)arms.forEach(function(arm){
        var tx=-arm.ux,ty=-arm.uy,rx=-arm.uy,ry=arm.ux;
        var half=roadDims(arm.cls).casing/2;
        j.signals.push({
          poleX:n.x+tx*18.5+rx*(half-0.4),
          poleY:n.y+ty*18.5+ry*(half-0.4),
          headX:n.x+tx*9.5+rx*roadDims(arm.cls).laneOff,
          headY:n.y+ty*9.5+ry*roadDims(arm.cls).laneOff,
          travelAng:Math.atan2(ty,tx),axis:arm.axis,edge:arm.edge});
        bump("signal");
      });
      arms.forEach(function(arm){
        var tx=-arm.ux,ty=-arm.uy,rx=-arm.uy,ry=arm.ux;
        var half=roadDims(arm.cls).casing/2;
        var e=EDGES[arm.edge];
        /* one-way: sign on the exit arm, do-not-enter at the
           prohibited entry end; rationed by hash against clutter */
        if(arm.onewayDir){
          var avx=(NODES[e.b].x-NODES[e.a].x)/e.len*arm.onewayDir;
          var avy=(NODES[e.b].y-NODES[e.a].y)/e.len*arm.onewayDir;
          var exitsHere=avx*arm.ux+avy*arm.uy>0;
          if(exitsHere&&signHash(ni,arm.edge)<0.62){
            j.signs.push({kind:"oneWay",
              x:n.x+arm.ux*23+avy*(half-1.1),
              y:n.y+arm.uy*23-avx*(half-1.1),
              ang:Math.atan2(avy,avx)});
            bump("oneWay");
          }
          if(!exitsHere&&signHash(arm.edge,ni)<(arm.cls==="major"?0.55:0.3)){
            j.signs.push({kind:"doNotEnter",
              x:n.x+arm.ux*23+ry*(half-1.1),
              y:n.y+arm.uy*23-rx*(half-1.1),ang:0});
            bump("doNotEnter");
          }
        }
        /* turn-only only where one-way data removes the straight
           exit and leaves exactly one turn */
        var exits=(ADJ[ni]||[]).filter(function(o){
          return o.to!==arm.to&&!wrongWay(o.edge,ni,o.to);});
        var cats={straight:0,left:0,right:0};
        exits.forEach(function(o){
          var oArm=arms.filter(function(a){return a.to===o.to;})[0];
          if(!oArm)return;
          var diff=((Math.atan2(oArm.uy,oArm.ux)-Math.atan2(ty,tx)
            +Math.PI*3)%(Math.PI*2))-Math.PI;
          if(Math.abs(diff)<0.62)cats.straight++;
          else if(diff>0)cats.left++;else cats.right++;
        });
        if(!wrongWay(arm.edge,arm.to,ni)&&
           !cats.straight&&(cats.left===1)!==(cats.right===1)&&
           signHash(ni*3,arm.edge)<1){
          var turn=cats.left?"left":"right";
          j.signs.push({kind:"turnOnly",
            x:n.x+arm.ux*26+rx*(half-1.1),
            y:n.y+arm.uy*26+ry*(half-1.1),
            ang:Math.atan2(ty,tx),turn:turn});
          turnArrows[ni+":"+arm.edge]=turn;
          bump("turnOnly");
        }
        /* yield: minor pier-crossing arms meeting Alaskan Way */
        var meetsAlaskan=arms.some(function(a){
          return a.name==="Alaskan Way";});
        if(meetsAlaskan&&arm.name!=="Alaskan Way"){
          j.signs.push({kind:"yield",
            x:n.x+arm.ux*25+rx*(half-1.1),
            y:n.y+arm.uy*25+ry*(half-1.1),ang:0});
          bump("yield");
        }
      });
    }else if(deg===2){
      /* minor street ending at an avenue in the graph: stop sign
         on the minor approach */
      var minor=arms.filter(function(a){return a.cls!=="major";})[0];
      var major=arms.filter(function(a){return a.cls==="major";})[0];
      if(minor&&major&&minor.name!==major.name){
        var rx2=-minor.uy,ry2=minor.ux;
        var half2=roadDims(minor.cls).casing/2;
        /* UK/Japan: give-way triangle, never the US STOP
           octagon (London P1 STOP fix; Tokyo same rule) */
        var giveWayCity=currentMap&&
          (currentMap.id==="london-mayfair"||
           currentMap.id==="tokyo-ginza");
        j.signs.push({kind:giveWayCity?"yield":"stop",
          x:n.x+minor.ux*24+rx2*(half2-1.1),
          y:n.y+minor.uy*24+ry2*(half2-1.1),ang:0});
        j.stopEdge=minor.edge;
        bump(giveWayCity?"yield":"stop");
      }
    }
    junctions.push(j);
  });
  /* edge furniture: parking bays/P signs, bus stops, cross-sections */
  var edgeInfo=EDGES.map(function(e){
    var info={edge:e.i,parkingSide:0,busStop:null,
      busLane:e.name==="3rd Avenue",median:e.name==="Alaskan Way"};
    var a=NODES[e.a],b=NODES[e.b];
    var ux=(b.x-a.x)/e.len,uy=(b.y-a.y)/e.len;
    if(e.name==="3rd Avenue"&&signHash(e.i,11)<0.55){
      var side=signHash(e.i,12)<0.5?1:-1;
      info.busStop={x:a.x+ux*e.len*0.6-uy*side*13.8,
        y:a.y+uy*e.len*0.6+ux*side*13.8};
      bump("busStop");
    }else if(e.name==="Alaskan Way"&&signHash(e.i,13)<0.4){
      info.busStop={x:a.x+ux*e.len*0.55-uy*13.8,
        y:a.y+uy*e.len*0.55+ux*13.8};
      bump("busStop");
    }else if(e.name!=="3rd Avenue"&&e.name!=="Alaskan Way"&&
             e.len>62&&signHash(e.i,14)<0.42){
      info.parkingSide=signHash(e.i,15)<0.5?1:-1;
      var half=roadDims(e.roadClass).casing/2;
      info.parkingSign={x:a.x+ux*e.len*0.5-uy*info.parkingSide*(half-1.1),
        y:a.y+uy*e.len*0.5+ux*info.parkingSide*(half-1.1)};
      bump("parking");
    }
    return info;
  });
  furnitureCache={key:key,junctions:junctions,edgeInfo:edgeInfo,
    nodeDeg:nodeDeg,turnArrows:turnArrows,counts:counts};
  return furnitureCache;
}
function validateStreetFurniture(){
  var f=streetFurniture(),errors=[];
  if(!f)return {ok:false,errors:["no street furniture city"]};
  /* required kinds per city standard: Toronto transit flags and
     Ontario signs layer in 07c, yield/busStop are Seattle forms */
  var torF=currentMap&&(currentMap.id==="toronto-downtown"||
    currentMap.id==="mumbai-fort"||currentMap.id==="delhi-cp"||
    currentMap.id==="bengaluru-mg"||
    currentMap.id==="chennai-anna-salai"||
    currentMap.id==="las-vegas-strip"||
    currentMap.id==="london-mayfair"||
    currentMap.id==="nyc-midtown"||
      currentMap.id==="tokyo-ginza"||
    currentMap.id==="paris-marais"||
    currentMap.id==="sydney-cbd"||
    currentMap.id==="dubai-business-bay"||
    currentMap.id==="pondicherry-white-town");
  var giveWayF=currentMap&&
    (currentMap.id==="london-mayfair"||
     currentMap.id==="tokyo-ginza");
  Object.keys(SIGN_REGISTRY).forEach(function(kind){
    if(torF&&kind==="busStop")return;
    if(torF&&kind==="yield"&&!giveWayF)return;
    if(giveWayF&&kind==="stop")return;
    if(!f.counts[kind])errors.push("no placement: "+kind);
  });
  var streetNames={};
  EDGES.forEach(function(e){streetNames[bladeTextFor(e.name)]=1;});
  f.junctions.forEach(function(j){
    j.blades.forEach(function(bl){
      if(!streetNames[bl.text])errors.push("blade not from map: "+bl.text);
    });
    if(j.signals.length&&j.deg<3)errors.push("signal at deg<3 node "+j.node);
  });
  var states={};
  for(var t=0;t<26;t+=0.5){
    states[signalStateAt(13,0,t)]=1;states[signalStateAt(13,1,t)]=1;
  }
  ["red","amber","green"].forEach(function(s){
    if(!states[s])errors.push("signal cycle missing "+s);
  });
  return {ok:!errors.length,errors:errors,counts:f.counts,
    junctions:f.junctions.length};
}
/* ---- ground markings (Seattle) ---- */
function groundLine(x1,y1,x2,y2,color,lw){
  var s1=toScreen(x1,y1),s2=toScreen(x2,y2);
  ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap="butt";
  ctx.beginPath();ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);ctx.stroke();
}
function groundBand(a,b,ux,uy,offset,width,color,inset){
  var px=-uy,py=ux;
  var s1=toScreen(a.x+ux*inset+px*offset,a.y+uy*inset+py*offset);
  var s2=toScreen(b.x-ux*inset+px*offset,b.y-uy*inset+py*offset);
  ctx.strokeStyle=color;ctx.lineWidth=width*viewScale();
  ctx.lineCap="butt";ctx.beginPath();
  ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);ctx.stroke();
}
function groundArrow(cx,cy,ang,len,turn){
  var ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  ctx.fillStyle="rgba(238,244,250,.5)";
  if(!turn){
    var pts=[[cx+ux*len*0.5,cy+uy*len*0.5],
      [cx-ux*len*0.05+px*1.9,cy-uy*len*0.05+py*1.9],
      [cx-ux*len*0.05+px*0.75,cy-uy*len*0.05+py*0.75],
      [cx-ux*len*0.5+px*0.75,cy-uy*len*0.5+py*0.75],
      [cx-ux*len*0.5-px*0.75,cy-uy*len*0.5-py*0.75],
      [cx-ux*len*0.05-px*0.75,cy-uy*len*0.05-py*0.75],
      [cx-ux*len*0.05-px*1.9,cy-uy*len*0.05-py*1.9]];
    ctx.beginPath();
    pts.forEach(function(pt,i){
      var s=toScreen(pt[0],pt[1]);
      if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
    });
    ctx.closePath();ctx.fill();
    return;
  }
  var dir=turn==="left"?1:-1; /* world y north: left is +perp */
  var sc=viewScale();
  ctx.strokeStyle="rgba(238,244,250,.5)";ctx.lineWidth=1.5*sc;
  ctx.lineCap="round";ctx.beginPath();
  var p0=toScreen(cx-ux*len*0.5,cy-uy*len*0.5);
  var p1=toScreen(cx-ux*len*0.05,cy-uy*len*0.05);
  var p2=toScreen(cx+px*dir*len*0.42,cy+py*dir*len*0.42);
  ctx.moveTo(p0[0],p0[1]);
  ctx.quadraticCurveTo(p1[0],p1[1],p2[0],p2[1]);ctx.stroke();
  var hx=px*dir,hy=py*dir;
  var tip=[cx+hx*len*0.62,cy+hy*len*0.62];
  var base=[cx+hx*len*0.3,cy+hy*len*0.3];
  ctx.beginPath();
  [[tip[0],tip[1]],[base[0]+ux*1.8,base[1]+uy*1.8],
   [base[0]-ux*1.8,base[1]-uy*1.8]].forEach(function(pt,i){
    var s=toScreen(pt[0],pt[1]);
    if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
  });
  ctx.closePath();ctx.fill();
}
function drawSeattleMarkings(sc,viewR){
  /* London paint is UK: zebra/box/double kerbs, never the
     Seattle double-yellow centre or right-lane stop line */
  if(currentMap&&currentMap.id==="london-mayfair"&&
     typeof drawLondonMarkings==="function"){
    drawLondonMarkings(sc,viewR);return;
  }
  if(currentMap&&currentMap.id==="nyc-midtown"&&
     typeof drawNewYorkMarkings==="function"){
    drawNewYorkMarkings(sc,viewR);return;
  }
  if(currentMap&&currentMap.id==="tokyo-ginza"&&
     typeof drawTokyoMarkings==="function"){
    drawTokyoMarkings(sc,viewR);return;
  }
  if(currentMap&&currentMap.id==="paris-marais"&&
     typeof drawParisMarkings==="function"){
    drawParisMarkings(sc,viewR);return;
  }
  if(currentMap&&currentMap.id==="sydney-cbd"&&
     typeof drawSydneyMarkings==="function"){
    drawSydneyMarkings(sc,viewR);return;
  }
  if(currentMap&&currentMap.id==="dubai-business-bay"&&
     typeof drawDubaiMarkings==="function"){
    drawDubaiMarkings(sc,viewR);return;
  }
  if(currentMap&&currentMap.id==="pondicherry-white-town"&&
     typeof drawPondicherryMarkings==="function"){
    drawPondicherryMarkings(sc,viewR);return;
  }
  var f=streetFurniture();if(!f)return;
  var visible=function(x,y,r){
    return Math.hypot(x-cam.x,y-cam.y)<viewR+(r||0);};
  /* cross-section bands first: bus lanes, median, cycle, promenade */
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(!visible(e.mx,e.my,e.len/2))return;
    var ux=(b.x-a.x)/e.len,uy=(b.y-a.y)/e.len;
    var info=f.edgeInfo[e.i];
    if(info.busLane){
      [9.7,-9.7].forEach(function(off){
        groundBand(a,b,ux,uy,off,5.4,"rgba(154,62,44,.30)",17);
        groundBand(a,b,ux,uy,off>0?6.9:-6.9,0.5,
          "rgba(240,244,250,.34)",17);
      });
    }
    if(info.median){
      groundBand(a,b,ux,uy,0,3.4,"rgba(46,74,56,.92)",16);
      groundBand(a,b,ux,uy,0,0.7,"rgba(190,205,180,.5)",16);
      var west=(-uy)>0?1:-1; /* perp x component picks the bay side */
      groundBand(a,b,ux,uy,west*10.1,3.1,"rgba(34,96,64,.55)",16);
      groundBand(a,b,ux,uy,west*13.4,3.2,"rgba(196,200,196,.30)",16);
      groundBand(a,b,ux,uy,-west*11.8,2.6,"rgba(196,200,196,.20)",16);
    }
  });
  /* centre paint: double yellow two-way, white dashes one-way */
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(!visible(e.mx,e.my,e.len/2)||e.len<44)return;
    var ux=(b.x-a.x)/e.len,uy=(b.y-a.y)/e.len,px=-uy,py=ux;
    var info=f.edgeInfo[e.i];
    if(info.median)return;
    if(ONEWAY[e.i]||info.busLane){
      ctx.strokeStyle="rgba(238,244,250,.36)";
      ctx.lineWidth=Math.max(1,0.55*sc);ctx.lineCap="butt";
      ctx.setLineDash([6*sc,7*sc]);ctx.beginPath();
      var s1=toScreen(a.x+ux*19,a.y+uy*19);
      var s2=toScreen(b.x-ux*19,b.y-uy*19);
      ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);ctx.stroke();
      ctx.setLineDash([]);
    }else{
      [0.85,-0.85].forEach(function(off){
        groundLine(a.x+ux*19+px*off,a.y+uy*19+py*off,
          b.x-ux*19+px*off,b.y-uy*19+py*off,
          "rgba(250,204,21,.44)",Math.max(1,0.5*sc));
      });
    }
  });
  /* sidewalk corner wedges + kerb returns */
  f.junctions.forEach(function(j){
    if(j.deg<3||!visible(j.x,j.y,50))return;
    j.corners.forEach(function(c){
      function kerbPoint(arm){
        var side=(c.bx*(-arm.uy)+c.by*arm.ux)>0?1:-1;
        var half=roadDims(arm.cls).casing/2;
        var along=Math.max(15,c.dist*0.72);
        return [j.x+arm.ux*along-arm.uy*side*half,
                j.y+arm.uy*along+arm.ux*side*half];
      }
      var pA=kerbPoint(c.armA),pB=kerbPoint(c.armB);
      var sA=toScreen(pA[0],pA[1]),sB=toScreen(pB[0],pB[1]);
      var sC=toScreen(c.x-c.bx*1.6,c.y-c.by*1.6);
      ctx.fillStyle="rgba(168,176,184,.30)";
      ctx.beginPath();ctx.moveTo(sA[0],sA[1]);
      ctx.quadraticCurveTo(sC[0],sC[1],sB[0],sB[1]);
      var sJ=toScreen(j.x+c.bx*13.5,j.y+c.by*13.5);
      ctx.quadraticCurveTo(sJ[0],sJ[1],sA[0],sA[1]);
      ctx.closePath();ctx.fill();
      ctx.strokeStyle="rgba(226,232,238,.42)";
      ctx.lineWidth=Math.max(1,0.65*sc);ctx.beginPath();
      ctx.moveTo(sA[0],sA[1]);
      ctx.quadraticCurveTo(sC[0],sC[1],sB[0],sB[1]);ctx.stroke();
      /* tactile dots at the ramp */
      ctx.fillStyle="rgba(250,204,21,.4)";
      for(var di=-1;di<=1;di++){
        var ds=toScreen(c.x-c.bx*4.4-c.by*di*1.3,
                        c.y-c.by*4.4+c.bx*di*1.3);
        ctx.beginPath();ctx.arc(ds[0],ds[1],Math.max(1,0.42*sc),0,7);
        ctx.fill();
      }
    });
    /* junction box hatch at signalised major junctions */
    var hasMajor=j.arms.some(function(a){return a.cls==="major";});
    if(j.signalised&&hasMajor&&j.deg>=4){
      var a0=j.arms.filter(function(a){return a.axis===0;})[0];
      var a1=j.arms.filter(function(a){return a.axis===1;})[0];
      if(a0&&a1){
        var cornersBox=[[11,9],[11,-9],[-11,-9],[-11,9]].map(function(o){
          return [j.x+a0.ux*o[0]+a1.ux*o[1],j.y+a0.uy*o[0]+a1.uy*o[1]];
        });
        ctx.save();ctx.beginPath();
        cornersBox.forEach(function(pt,i){
          var s=toScreen(pt[0],pt[1]);
          if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
        });
        ctx.closePath();ctx.clip();
        ctx.strokeStyle="rgba(250,204,21,.17)";
        ctx.lineWidth=Math.max(1,0.7*sc);
        for(var hd=-20;hd<=20;hd+=4.6){
          var h1=toScreen(j.x+a0.ux*hd-a1.ux*16,j.y+a0.uy*hd-a1.uy*16);
          var h2=toScreen(j.x+a0.ux*(hd+16)+a1.ux*16,
                          j.y+a0.uy*(hd+16)+a1.uy*16);
          ctx.beginPath();ctx.moveTo(h1[0],h1[1]);
          ctx.lineTo(h2[0],h2[1]);ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle="rgba(250,204,21,.30)";
        ctx.lineWidth=Math.max(1,0.6*sc);ctx.beginPath();
        cornersBox.forEach(function(pt,i){
          var s=toScreen(pt[0],pt[1]);
          if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
        });
        ctx.closePath();ctx.stroke();
      }
    }
  });
  /* crosswalks, stop lines, yield teeth: by control and class */
  f.junctions.forEach(function(j){
    if(!visible(j.x,j.y,60))return;
    j.arms.forEach(function(arm){
      if(arm.len<48)return;
      var dims=roadDims(arm.cls);
      var crossAt=dims.casing/2+3.6;
      var px=-arm.uy,py=arm.ux;
      var yieldArm=j.signs.some(function(s){return s.kind==="yield";})&&
        arm.name!=="Alaskan Way"&&
        j.arms.some(function(a){return a.name==="Alaskan Way";});
      var stopArm=j.stopEdge===arm.edge;
      if(j.deg>=3||stopArm){
        if(j.signalised&&arm.cls==="major"){
          ctx.strokeStyle="rgba(240,244,250,.34)";
          ctx.lineWidth=0.85*sc;ctx.lineCap="butt";
          for(var st=-2;st<=2;st++){
            var cx=j.x+arm.ux*crossAt+px*st*dims.edge*0.36;
            var cy=j.y+arm.uy*crossAt+py*st*dims.edge*0.36;
            var q1=toScreen(cx-arm.ux*2.1,cy-arm.uy*2.1);
            var q2=toScreen(cx+arm.ux*2.1,cy+arm.uy*2.1);
            ctx.beginPath();ctx.moveTo(q1[0],q1[1]);
            ctx.lineTo(q2[0],q2[1]);ctx.stroke();
          }
        }else{
          [-2.2,2.2].forEach(function(off){
            groundLine(
              j.x+arm.ux*(crossAt+off)-px*dims.edge*0.92,
              j.y+arm.uy*(crossAt+off)-py*dims.edge*0.92,
              j.x+arm.ux*(crossAt+off)+px*dims.edge*0.92,
              j.y+arm.uy*(crossAt+off)+py*dims.edge*0.92,
              "rgba(240,244,250,.30)",Math.max(1,0.6*sc));
          });
        }
      }
      if(yieldArm){
        /* shark teeth across the approach lane */
        ctx.fillStyle="rgba(240,244,250,.55)";
        for(var ti=0;ti<4;ti++){
          var off2=1.6+ti*2.7;
          var bx=j.x+arm.ux*(crossAt+4.6)+px*off2;
          var by=j.y+arm.uy*(crossAt+4.6)+py*off2;
          ctx.beginPath();
          [[bx,by],[bx+arm.ux*2.4+px*1.05,by+arm.uy*2.4+py*1.05],
           [bx+px*2.1,by+py*2.1]].forEach(function(pt,i){
            var s=toScreen(pt[0],pt[1]);
            if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
          });
          ctx.closePath();ctx.fill();
        }
      }else if(j.signalised||stopArm){
        /* stop line across the approach (right-hand) lane only */
        var lx=j.x+arm.ux*(crossAt+3.4),ly=j.y+arm.uy*(crossAt+3.4);
        groundLine(lx+px*0.5,ly+py*0.5,
          lx+px*dims.edge*0.92,ly+py*dims.edge*0.92,
          "rgba(240,244,250,.42)",Math.max(1,0.75*sc));
      }
    });
  });
  /* direction arrows: repeated on one-way streets, approach arrows
     on two-way majors, curved where turn-only applies */
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(!visible(e.mx,e.my,e.len/2))return;
    var ux=(b.x-a.x)/e.len,uy=(b.y-a.y)/e.len;
    var lane=roadDims(e.roadClass).laneOff*0.9;
    if(ONEWAY[e.i]){
      var dir=ONEWAY[e.i],avx=ux*dir,avy=uy*dir;
      var rx=avy,ry=-avx;
      for(var d=36;d<e.len-26;d+=58){
        groundArrow(a.x+ux*d+rx*lane,a.y+uy*d+ry*lane,
          Math.atan2(avy,avx),8.5,null);
      }
    }else if(e.roadClass==="major"){
      [[a,ux,uy,e.a],[b,-ux,-uy,e.b]].forEach(function(end){
        var node=end[3];
        if(f.nodeDeg[node]<3)return;
        var tx=-end[1],ty=-end[2],rx2=-end[2],ry2=end[1];
        var turn=f.turnArrows[node+":"+e.i];
        groundArrow(end[0].x+end[1]*31+rx2*lane,
          end[0].y+end[2]*31+ry2*lane,Math.atan2(ty,tx),8.5,turn);
      });
    }
    /* turn arrows on one-way approaches too */
    [e.a,e.b].forEach(function(node){
      var turn=f.turnArrows[node+":"+e.i];
      if(!turn||!ONEWAY[e.i])return;
      var n=NODES[node],o=NODES[node===e.a?e.b:e.a];
      var dx=o.x-n.x,dy=o.y-n.y,L=Math.hypot(dx,dy)||1;
      var ax=dx/L,ay=dy/L,rx3=-ay,ry3=ax;
      groundArrow(n.x+ax*31+rx3*lane,n.y+ay*31+ry3*lane,
        Math.atan2(-ay,-ax),8.5,turn);
    });
  });
  /* BUS ONLY legends + diamonds on 3rd Ave */
  EDGES.forEach(function(e){
    if(!f.edgeInfo[e.i].busLane)return;
    var a=NODES[e.a],b=NODES[e.b];
    if(!visible(e.mx,e.my,e.len/2))return;
    var ux=(b.x-a.x)/e.len,uy=(b.y-a.y)/e.len;
    [1,-1].forEach(function(side){
      var tx=ux*side,ty=uy*side;
      var rx=ty,ry=-tx; /* right of travel */
      for(var d=44;d<e.len-30;d+=76){
        var cx=a.x+ux*d+rx*9.7,cy=a.y+uy*d+ry*9.7;
        var sp=toScreen(cx,cy);
        var rot=camPhi-Math.atan2(ty,tx);
        while(rot>Math.PI/2)rot-=Math.PI;
        while(rot<=-Math.PI/2)rot+=Math.PI;
        ctx.save();ctx.translate(sp[0],sp[1]);ctx.rotate(rot);
        ctx.fillStyle="rgba(244,248,252,.55)";
        ctx.font="900 "+Math.min(10.5,Math.max(8,3.7*sc))+"px system-ui";
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText("BUS ONLY",0,0);
        ctx.strokeStyle="rgba(244,248,252,.55)";
        ctx.lineWidth=Math.max(1,0.5*sc);
        var dw=3.1*sc,dh=1.7*sc,dx0=17*sc;
        ctx.beginPath();ctx.moveTo(dx0-dw,0);ctx.lineTo(dx0,-dh);
        ctx.lineTo(dx0+dw,0);ctx.lineTo(dx0,dh);ctx.closePath();
        ctx.stroke();ctx.restore();
      }
    });
  });
  /* parking bays + kerb paint */
  EDGES.forEach(function(e){
    var info=f.edgeInfo[e.i];
    if(!info.parkingSide)return;
    var a=NODES[e.a],b=NODES[e.b];
    if(!visible(e.mx,e.my,e.len/2))return;
    var ux=(b.x-a.x)/e.len,uy=(b.y-a.y)/e.len,px=-uy,py=ux;
    var side=info.parkingSide,dims=roadDims(e.roadClass);
    var outer=dims.edge-0.3,inner=dims.edge-3.6;
    groundLine(a.x+ux*21+px*side*inner,a.y+uy*21+py*side*inner,
      b.x-ux*21+px*side*inner,b.y-uy*21+py*side*inner,
      "rgba(238,244,250,.30)",Math.max(1,0.5*sc));
    for(var d=21;d<e.len-20;d+=7.6){
      groundLine(a.x+ux*d+px*side*inner,a.y+uy*d+py*side*inner,
        a.x+ux*d+px*side*outer,a.y+uy*d+py*side*outer,
        "rgba(238,244,250,.30)",Math.max(1,0.5*sc));
    }
    var kerbCol=signHash(e.i,21)<0.5?
      "rgba(240,244,250,.4)":"rgba(250,204,21,.42)";
    groundLine(a.x+ux*13+px*side*(dims.casing/2-0.4),
      a.y+uy*13+py*side*(dims.casing/2-0.4),
      b.x-ux*13+px*side*(dims.casing/2-0.4),
      b.y-uy*13+py*side*(dims.casing/2-0.4),
      kerbCol,Math.max(1,0.8*sc));
    [13,e.len-13].forEach(function(d0){
      groundLine(a.x+ux*(d0-6)+px*side*(dims.casing/2-0.4),
        a.y+uy*(d0-6)+py*side*(dims.casing/2-0.4),
        a.x+ux*(d0+6)+px*side*(dims.casing/2-0.4),
        a.y+uy*(d0+6)+py*side*(dims.casing/2-0.4),
        "rgba(220,60,50,.5)",Math.max(1,0.8*sc));
    });
  });
}
/* ---- physical signs + signals (after buildings, before cones) ---- */
function drawSeattleSigns(sc,viewR){
  var f=streetFurniture();if(!f||sc<1.05)return;
  var u=Math.max(0.55,Math.min(1.22,sc/2.813));
  /* Mumbai R2 P0 sign cull: smaller cap, shorter range, no
     blank green blades, nothing on the Horniman/Oval greens */
  var mumC=currentMap&&(currentMap.id==="mumbai-fort"||
    currentMap.id==="delhi-cp"||currentMap.id==="bengaluru-mg"||
    currentMap.id==="chennai-anna-salai"||
    currentMap.id==="las-vegas-strip"||
    currentMap.id==="london-mayfair"||
    currentMap.id==="nyc-midtown"||
      currentMap.id==="tokyo-ginza"||
      currentMap.id==="paris-marais"||
    currentMap.id==="sydney-cbd"||
    currentMap.id==="dubai-business-bay");
  var delC=currentMap&&(currentMap.id==="delhi-cp"||
    currentMap.id==="bengaluru-mg"||
    currentMap.id==="chennai-anna-salai"||
    currentMap.id==="las-vegas-strip"||
    currentMap.id==="london-mayfair"||
    currentMap.id==="nyc-midtown"||
      currentMap.id==="tokyo-ginza"||
      currentMap.id==="paris-marais"||
    currentMap.id==="sydney-cbd"||
    currentMap.id==="dubai-business-bay");
  if(mumC)u=Math.min(u,delC?0.95:0.84);
  var farScale=mumC?0.72:1;
  var fadeIn=Math.max(0,Math.min(1,(sc-1.15)/0.65));
  var focusX=G?G.player.x:cam.x,focusY=G?G.player.y:cam.y;
  var byDist=f.junctions.filter(function(j){return j.deg>=3;})
    .map(function(j){return {node:j.node,
      d:Math.hypot(j.x-focusX,j.y-focusY)};})
    .sort(function(p,q){return p.d-q.d;});
  var textNodes={};
  byDist.slice(0,delC?3:2).forEach(function(o){
    if(o.d<(delC?230:185))textNodes[o.node]=1;});
  var tSec=performance.now()/1000;
  function alphaFor(x,y,far){
    var d=Math.hypot(x-cam.x,y-cam.y);
    var a=fadeIn*Math.max(0,Math.min(1,(far-d)/70));
    var sp=toScreen(x,y);
    if(G&&sp[1]<112)a*=Math.max(0,Math.min(1,(sp[1]-76)/36));
    return a;
  }
  function drawSign(kind,x,y,ang,opt,far){
    if(mumC&&kind==="blade"&&!(opt&&opt.text))return;
    if(currentMap.id==="dubai-business-bay"&&kind==="blade")return;
    if(mumC&&typeof mumOnGreen==="function"&&mumOnGreen(x,y))return;
    if(currentMap.id==="delhi-cp"&&typeof delOnGreen==="function"&&
       delOnGreen(x,y))return;
    if(currentMap.id==="bengaluru-mg"&&
       typeof benOnGreen==="function"&&benOnGreen(x,y))return;
    if(currentMap.id==="chennai-anna-salai"&&
       typeof cheOnGreen==="function"&&cheOnGreen(x,y))return;
    if(currentMap.id==="las-vegas-strip"&&
       typeof lvOnGreen==="function"&&lvOnGreen(x,y))return;
    if(currentMap.id==="london-mayfair"&&
       typeof lonOnGreen==="function"&&lonOnGreen(x,y))return;
    if(currentMap.id==="nyc-midtown"&&
       typeof nycOnGreen==="function"&&nycOnGreen(x,y))return;
    if(currentMap.id==="tokyo-ginza"&&
       typeof tokOnGreen==="function"&&tokOnGreen(x,y))return;
    if(currentMap.id==="paris-marais"&&
       typeof parOnGreen==="function"&&parOnGreen(x,y))return;
    if(currentMap.id==="sydney-cbd"&&
       typeof sydOnGreen==="function"&&sydOnGreen(x,y))return;
    if(currentMap.id==="dubai-business-bay"&&
       typeof dubOnGreen==="function"&&dubOnGreen(x,y))return;
    var a=alphaFor(x,y,(far||225)*farScale);
    if(a<=0.02)return;
    var sp=toScreen(x,y);
    if(sp[0]<-70||sp[0]>W+70||sp[1]<-70||sp[1]>H+70)return;
    var reg=SIGN_REGISTRY[kind];
    var rot=0;
    if(!reg.upright){
      rot=camPhi-ang;
      if(kind==="blade"||kind==="signal"||kind==="turnOnly"){
        if(kind!=="blade")rot+=Math.PI/2;
        while(rot>Math.PI/2)rot-=Math.PI;
        while(rot<=-Math.PI/2)rot+=Math.PI;
      }
    }
    ctx.save();ctx.globalAlpha*=a;
    ctx.translate(sp[0],sp[1]);ctx.rotate(rot);
    reg.paint(u,opt||{});
    ctx.restore();
  }
  f.junctions.forEach(function(j){
    if(Math.hypot(j.x-cam.x,j.y-cam.y)>viewR+60)return;
    /* mast arms + poles under the heads */
    j.signals.forEach(function(sg){
      var a=alphaFor(sg.headX,sg.headY,275);
      if(a<=0.02)return;
      var p=toScreen(sg.poleX,sg.poleY),h=toScreen(sg.headX,sg.headY);
      ctx.save();ctx.globalAlpha*=a;
      ctx.strokeStyle="rgba(16,22,30,.88)";
      ctx.lineWidth=3.1*u;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(p[0]+2.5*u,p[1]+3.5*u);
      ctx.lineTo(h[0]+2.5*u,h[1]+3.5*u);ctx.stroke();
      ctx.strokeStyle="rgba(86,102,120,.95)";ctx.lineWidth=2.5*u;
      ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(h[0],h[1]);
      ctx.stroke();
      ctx.fillStyle="#232d38";
      ctx.beginPath();ctx.arc(p[0],p[1],4*u,0,7);ctx.fill();
      ctx.strokeStyle="rgba(220,232,244,.55)";ctx.lineWidth=1*u;
      ctx.beginPath();ctx.arc(p[0],p[1],4*u,0,7);ctx.stroke();
      ctx.restore();
      drawSign("signal",sg.headX,sg.headY,sg.travelAng,
        {state:(currentMap.id==="london-mayfair"&&
          typeof lonSignalStateAt==="function")?
          lonSignalStateAt(j.node,sg.axis,tSec):
          signalStateAt(j.node,sg.axis,tSec),
         horizontal:currentMap.id==="tokyo-ginza"},275);
    });
    j.blades.forEach(function(bl){
      var tor=currentMap&&currentMap.id==="toronto-downtown";
      var lon=currentMap&&currentMap.id==="london-mayfair";
      var nyc=currentMap&&currentMap.id==="nyc-midtown";
      var tok=currentMap&&currentMap.id==="tokyo-ginza";
      var par=currentMap&&currentMap.id==="paris-marais";
      var syd=currentMap&&currentMap.id==="sydney-cbd";
      var dub=currentMap&&currentMap.id==="dubai-business-bay";
      /* Delhi R2: blank blades are unreadable confetti; cull
         every blade that is not carrying text */
      if(delC&&!textNodes[j.node])return;
      drawSign("blade",bl.x,bl.y,bl.ang,
        {text:textNodes[j.node]?bl.text:"",
         glyph:currentMap.id==="bengaluru-mg",
         tamil:currentMap.id==="chennai-anna-salai",
         /* Westminster plate: white, black capitals */
         fill:dub?"#14532d":(syd?"#0f4c5c":(par?"#1d4ed8":(lon||tok)?"#f4f1e8":(tor?TOR_BLADE_FILL:
           (nyc?"#0d5c3f":(mumC?"#14509e":undefined))))),
         textCol:(par||syd||dub)?"#ffffff":((lon||tok)?"#14181e":undefined),
         stroke:dub?"#bfe3c8":(syd?"#bfe3ea":(par?"#1e5a46":((lon||tok)?"#22262c":undefined)))},265);
      /* IRC blue blades Delhi, blank class-name blades culled */
    });
    j.signs.forEach(function(s){
      drawSign(s.kind,s.x,s.y,s.ang,{turn:s.turn},225);
    });
  });
  f.edgeInfo.forEach(function(info){
    if(info.busStop)drawSign("busStop",info.busStop.x,info.busStop.y,0,{},235);
    if(info.parkingSign&&!mumC)drawSign("parking",
      info.parkingSign.x,info.parkingSign.y,0,{},225);
  });
}

/* Cone boundary runs that lie on a carriageway: the only places the
   bright edge is drawn. The two lateral edges (apex -> first/last ray)
   are the decision lines, so they use a wider band (22m, to the facade
   line) than rim runs (14m): a lateral crossing a junction mouth must
   span kerb to kerb even where it leaves the carriageway band, and its
   first 18m from the apex is always drawn as a stub so the eye can
   trace cop -> edge. Rim runs are context and are demoted at draw time.
   Short gaps (<=9m, ~25px at 390) between runs of the same side are
   bridged so a junction mouth does not break the line. The rest of
   the boundary gets only the faint crisp clip edge (see draw). Cached
   with the cone polygon, so this runs on the 0.12s cone refresh. */
var CONE_EDGE_ROAD_DIST=14,CONE_EDGE_LATERAL_DIST=22,CONE_EDGE_STEP=2.5,
    CONE_EDGE_BRIDGE=9,CONE_APEX_STUB=18;
function coneRoadEdgeRuns(pts){
  var runs=[],run=null;
  for(var i=0;i<pts.length;i++){
    var a=pts[i],b=pts[(i+1)%pts.length];
    var side=i===0?0:i===pts.length-1?1:-1; /* -1 = rim/occlusion */
    var band=side>=0?CONE_EDGE_LATERAL_DIST:CONE_EDGE_ROAD_DIST;
    var len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    var steps=Math.max(1,Math.ceil(len/CONE_EDGE_STEP));
    for(var s=0;s<steps;s++){
      var t0=s/steps,t1=(s+1)/steps,tm=(t0+t1)/2;
      var mx=a[0]+(b[0]-a[0])*tm,my=a[1]+(b[1]-a[1])*tm;
      /* Apex stub: distance along the lateral from the cop. */
      var fromApex=side===0?len*tm:side===1?len*(1-tm):1e9;
      if(fromApex<=CONE_APEX_STUB||distToRoad(mx,my)<=band){
        if(!run||run.side!==side){
          run={pts:[[a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0]],
            side:side,apexStart:side===0&&t0===0,apexEnd:false};
          runs.push(run);
        }
        run.pts.push([a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1]);
        if(side===1&&t1===1)run.apexEnd=true;
      }else run=null;
    }
  }
  /* Bridge junction-mouth gaps between runs of the same side. */
  for(var r=runs.length-2;r>=0;r--){
    var cur=runs[r],nxt=runs[r+1];
    if(cur.side!==nxt.side)continue;
    var ce=cur.pts[cur.pts.length-1],ns=nxt.pts[0];
    if(Math.hypot(ns[0]-ce[0],ns[1]-ce[1])<=CONE_EDGE_BRIDGE){
      cur.pts=cur.pts.concat(nxt.pts);
      cur.apexEnd=nxt.apexEnd;
      runs.splice(r+1,1);
    }
  }
  return runs;
}

function draw(){
  updateFeel(performance.now());
  if(typeof updateRain==="function")updateRain(performance.now());
  ctx.setTransform(DPR,0,0,DPR,0,0);
  var bgGround=satPal().ground;
  var bg=cachedGrad("bg|"+H+"|"+bgGround,function(){
    var gr=ctx.createLinearGradient(0,0,0,H);
    gr.addColorStop(0,desatHex(bgGround,0.32,0.72));
    gr.addColorStop(1,desatHex(bgGround,0.32,0.55));return gr;});
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  var sc=viewScale();
  var viewR=Math.hypot(W,H)/2/sc+80;
  /* R5 P1 wheel/HUD: when the Great Wheel is ahead, bias the camera
     along heading so its rim clears the HUD safe area (~92px)
     instead of cropping under the bar in its hero frame. */
  (function(){
    var tx=0,ty=0;
    if(G&&!introZoom&&currentTheme&&currentTheme.id==="seattle"&&
       (G.phase==="playing"||G.phase==="paused")){
      var wdx=SEA.wheel.x-G.player.x,wdy=SEA.wheel.y-G.player.y;
      var wd=Math.hypot(wdx,wdy);
      var fwd=wd?(wdx*Math.cos(G.player.heading)+
        wdy*Math.sin(G.player.heading))/wd:0;
      if(wd<320&&fwd>0.5){
        var ws0=toScreen(SEA.wheel.x,SEA.wheel.y);
        var wr0=Math.min(21*sc,54);
        var need=(134-(ws0[1]-wr0))/sc; /* rim+lean shift clears HUD */
        var cur=Math.hypot(camBiasX,camBiasY);
        var want=Math.max(0,Math.min(17,cur+need));
        tx=Math.cos(G.player.heading)*want;
        ty=Math.sin(G.player.heading)*want;
      }
    }
    camBiasX+=(tx-camBiasX)*0.4;camBiasY+=(ty-camBiasY)*0.4;
    if(Math.abs(camBiasX)<0.01)camBiasX=0;
    if(Math.abs(camBiasY)<0.01)camBiasY=0;
  })();
  /* camera shake on ram (render only) */
  if(G&&G.shake>0.02){
    ctx.translate((Math.random()-0.5)*7*G.shake,(Math.random()-0.5)*7*G.shake);
    G.shake*=0.86;
  }

  /* Seattle map-match backdrop: whole city under the playable graph */
  var hasBackdrop=drawSeattleBackdrop()||
    (typeof drawTorontoBackdrop==="function"&&
     drawTorontoBackdrop())||
    (typeof drawMumbaiBackdrop==="function"&&
     drawMumbaiBackdrop())||
    (typeof drawDelhiBackdrop==="function"&&
     drawDelhiBackdrop())||
    (typeof drawBengaluruBackdrop==="function"&&
     drawBengaluruBackdrop())||
    (typeof drawChennaiBackdrop==="function"&&
     drawChennaiBackdrop())||
    (typeof drawLasVegasBackdrop==="function"&&
     drawLasVegasBackdrop())||
    (typeof drawLondonBackdrop==="function"&&
     drawLondonBackdrop())||
    (typeof drawNewYorkBackdrop==="function"&&
     drawNewYorkBackdrop())||
    (typeof drawTokyoBackdrop==="function"&&
     drawTokyoBackdrop())||
    (typeof drawParisBackdrop==="function"&&
     drawParisBackdrop())||
    (typeof drawSydneyBackdrop==="function"&&
     drawSydneyBackdrop())||
    (typeof drawDubaiBackdrop==="function"&&
     drawDubaiBackdrop())||
    (typeof drawPondicherryBackdrop==="function"&&
     drawPondicherryBackdrop());
  if(hasBackdrop)drawBackdropInsideSuppression(sc);
  var hasDetails=drawDetailLayer("ground");
  /* water edge, if the map declares one (Seattle: in the backdrop) */
  if(currentMap&&currentMap.water&&!hasBackdrop&&!isSeattleTheme()){
    var wp=currentMap.water.points;
    ctx.beginPath();
    wp.forEach(function(pt,i){
      var s=toScreen(pt[0],pt[1]);
      if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
    });
    ctx.closePath();
    var wg=ctx.createLinearGradient(0,0,W*0.5,0);
    wg.addColorStop(0,"#071e30");wg.addColorStop(1,"#0d3049");
    ctx.fillStyle=wg;ctx.fill();
    ctx.strokeStyle="rgba(255,196,96,.45)";ctx.lineWidth=2;
    ctx.beginPath();
    var sh1=toScreen(wp[0][0],wp[0][1]),sh2=toScreen(wp[1][0],wp[1][1]);
    ctx.moveTo(sh1[0],sh1[1]);ctx.lineTo(sh2[0],sh2[1]);ctx.stroke();
    if(currentMap.water.label){
      var wDir=(wp[2]&&wp[2][0]>wp[0][0])?1:-1; /* bay east or west */
      var mid=toScreen((wp[0][0]+wp[1][0])/2+95*wDir,(wp[0][1]+wp[1][1])/2);
      if(mid[0]>-80&&mid[0]<W+80&&mid[1]>0&&mid[1]<H){
        ctx.save();ctx.translate(mid[0],mid[1]);
        var wRot=Math.atan2(sh2[1]-sh1[1],sh2[0]-sh1[0])+Math.PI/2;
        if(wRot>Math.PI/2)wRot-=Math.PI; /* label reads, never mirrored */
        if(wRot<-Math.PI/2)wRot+=Math.PI;
        ctx.rotate(wRot);
        ctx.fillStyle="rgba(165,215,245,.38)";
        ctx.font="800 12px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText(currentMap.water.label.split("").join("\u2009"),0,0);
        ctx.restore();
      }
    }
  }

  drawSeattleWaterfront(sc); /* crisp piers/shore under roads+cars */
  if(typeof drawTorontoWaterfront==="function")
    drawTorontoWaterfront(sc);
  if(typeof drawMumbaiWaterfront==="function")
    drawMumbaiWaterfront(sc);
  if(typeof drawDelhiWaterfront==="function")
    drawDelhiWaterfront(sc);
  if(typeof drawBengaluruWaterfront==="function")
    drawBengaluruWaterfront(sc);
  if(typeof drawChennaiWaterfront==="function")
    drawChennaiWaterfront(sc);
  if(typeof drawLasVegasGround==="function")
    drawLasVegasGround(sc);
  if(typeof drawLondonGround==="function")
    drawLondonGround(sc);
  if(typeof drawNewYorkGround==="function")
    drawNewYorkGround(sc);
  if(typeof drawTokyoGround==="function")
    drawTokyoGround(sc);
  if(typeof drawParisGround==="function")
    drawParisGround(sc);
  if(typeof drawSydneyGround==="function")
    drawSydneyGround(sc);
  if(typeof drawDubaiGround==="function")
    drawDubaiGround(sc);
  if(typeof drawPondicherryGround==="function")
    drawPondicherryGround(sc);
  /* buildings / blocks: real OSM footprints via the ground layer;
     procedural blocks only for maps without a detail layer */
  var bakeFade=detailCache&&detailCache.born?
    Math.min(1,(performance.now()-detailCache.born)/700):0;
  if(!hasDetails||bakeFade<1)BUILDINGS.forEach(function(b){
    if(Math.hypot(b.x-cam.x,b.y-cam.y)>viewR)return;
    var s=toScreen(b.x,b.y);
    ctx.save();ctx.globalAlpha=hasDetails?1-bakeFade:1;
    ctx.translate(s[0],s[1]);ctx.rotate(camPhi-((currentMap&&currentMap.buildingAngle)||0));
    var bw=b.w*sc,bh=b.h*sc;
    /* Readable fallback from frame 1: extruded wall + lit roof in
       the city palette, never flat-black rectangles. */
    var leanPx=Math.min(34,10+b.win*24)*Math.min(1,sc/2.2);
    ctx.fillStyle="rgba(0,0,0,.45)";
    ctx.fillRect(-bw/2+leanPx*0.7,-bh/2+leanPx*0.8,bw,bh);
    var ox2=leanPx*0.42,oy2=-leanPx;
    /* Delhi/Mumbai fallback fabric is warm sandstone, never the
       blue-grey Seattle wall (mid-dive bake-lag P0) */
    var warmFb=currentTheme&&currentTheme.facadePalette;
    ctx.fillStyle=warmFb?"rgb(96,76,58)":"rgb(46,58,76)";
    for(var lt2=0;lt2<=1;lt2+=0.25)
      ctx.fillRect(-bw/2+ox2*lt2,-bh/2+oy2*lt2,bw,bh);
    ctx.fillStyle="rgba(255,205,130,.5)"; /* lit windows on wall */
    for(var wi2=0;wi2<5;wi2++)
      if((b.win*7+wi2)%3<1.4)
        ctx.fillRect(-bw/2+4+wi2*bw/5,bh/2-4,3,2.4);
    var roofs=satPal().roofs||["#6e6a63"];
    ctx.fillStyle=desatHex(roofs[Math.floor(b.s*roofs.length)%roofs.length],0.25,0.95);
    ctx.fillRect(-bw/2+ox2,-bh/2+oy2,bw,bh);
    ctx.strokeStyle=warmFb?"rgba(240,224,196,.4)":
      "rgba(220,235,252,.4)";ctx.lineWidth=1.4;
    ctx.strokeRect(-bw/2+ox2,-bh/2+oy2,bw,bh);
    ctx.strokeStyle=warmFb?"rgba(60,44,30,.3)":
      "rgba(10,16,26,.35)";ctx.lineWidth=1;
    ctx.beginPath();
    ctx.moveTo(ox2,-bh/2+oy2);ctx.lineTo(ox2,bh/2+oy2);
    ctx.moveTo(-bw/2+ox2,oy2);ctx.lineTo(bw/2+ox2,oy2);ctx.stroke();
    if(b.win>0.6){
      ctx.fillStyle=warmFb?"rgba(150,124,96,.9)":
        "rgba(90,110,135,.9)";
      ctx.fillRect(-bw*0.18+ox2,-bh*0.14+oy2,bw*0.3,bh*0.24);
      ctx.strokeStyle="rgba(230,242,252,.4)";ctx.lineWidth=1;
      ctx.strokeRect(-bw*0.18+ox2,-bh*0.14+oy2,bw*0.3,bh*0.24);
    }
    ctx.restore();
  });

  /* roads: casing, asphalt, dashes */
  var lodSea=(isSeattleTheme()||
    (typeof isTorontoTheme==="function"&&isTorontoTheme())||
    (typeof isMumbaiTheme==="function"&&isMumbaiTheme())||
    (typeof isDelhiTheme==="function"&&isDelhiTheme())||
    (typeof isBengaluruTheme==="function"&&isBengaluruTheme())||
    (typeof isChennaiTheme==="function"&&isChennaiTheme())||
    (typeof isLasVegasTheme==="function"&&isLasVegasTheme())||
    (typeof isLondonTheme==="function"&&isLondonTheme())||
    (typeof isNewYorkTheme==="function"&&isNewYorkTheme())||
    (typeof isTokyoTheme==="function"&&isTokyoTheme())||
    (typeof isParisTheme==="function"&&isParisTheme())||
    (typeof isSydneyTheme==="function"&&isSydneyTheme())||
     (typeof isDubaiTheme==="function"&&isDubaiTheme())||
     (typeof isPondicherryTheme==="function"&&
      isPondicherryTheme()))?
    topviewLod(sc):null;
  function roadPass(width,color,dash,cls){
    ctx.strokeStyle=color;
    ctx.lineWidth=width*sc*(lodSea?lodSea.roadWidth:1);
    ctx.lineCap="round";ctx.lineJoin="round";
    if(dash)ctx.setLineDash([7*sc,8*sc]);else ctx.setLineDash([]);
    /* Round-02 P1 seam: at intro/district scale, stroke in
       alpha buckets of introEdgeTaper (edges chunked to <=35m
       so a boundary stub fades along its length, not whole).
       Street/gameplay scale keeps the single-path fast path. */
    if(lodSea&&sc<1.35){
      var baseAlpha=ctx.globalAlpha,buckets={};
      EDGES.forEach(function(e){
        if(cls&&(e.roadClass==="major")!==(cls==="major"))return;
        var a=NODES[e.a],b=NODES[e.b];
        if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>viewR+e.len/2)return;
        var chunks=Math.max(1,Math.ceil(e.len/35));
        for(var ci=0;ci<chunks;ci++){
          var t0=ci/chunks,t1=(ci+1)/chunks,tm=(t0+t1)/2;
          var taper=introEdgeTaper(a.x+(b.x-a.x)*tm,
            a.y+(b.y-a.y)*tm,sc);
          var bk=Math.round(taper*8);
          if(bk<=0)continue;
          var s1=toScreen(a.x+(b.x-a.x)*t0,a.y+(b.y-a.y)*t0);
          var s2=toScreen(a.x+(b.x-a.x)*t1,a.y+(b.y-a.y)*t1);
          (buckets[bk]=buckets[bk]||[]).push(s1,s2);
        }
      });
      Object.keys(buckets).forEach(function(bk){
        ctx.globalAlpha=baseAlpha*(+bk)/8;
        ctx.beginPath();
        var pts=buckets[bk];
        for(var pi=0;pi<pts.length;pi+=2){
          ctx.moveTo(pts[pi][0],pts[pi][1]);
          ctx.lineTo(pts[pi+1][0],pts[pi+1][1]);
        }
        ctx.stroke();
      });
      ctx.globalAlpha=baseAlpha;ctx.setLineDash([]);
      return;
    }
    ctx.beginPath();
    EDGES.forEach(function(e){
      if(cls&&(e.roadClass==="major")!==(cls==="major"))return;
      var a=NODES[e.a],b=NODES[e.b];
      if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>viewR+e.len/2)return;
      var s1=toScreen(a.x,a.y),s2=toScreen(b.x,b.y);
      ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
    });
    ctx.stroke();ctx.setLineDash([]);
  }
  /* Street canyon: warm sidewalk casing, near-black asphalt, light
     pooled on the street plane (street layer). No continuous gold
     edge: gold is rationed to player intent. Junction discs mask
     glow double-brightening where segments overlap. */
  /* Avenues read wide and lit (fast, exposed); narrow streets read
     tight and dim (slow, concealing) — the trade-off is visible
     before you commit to the turn. */
  /* Avenue: wide, warm-lit, bright casing. Narrow: tight, cool, dim.
     You can read fast-vs-hides from the asphalt before the chip. */
  var SATR=satPal();
  /* Road hierarchy by zoom band (topviewLod): city band shows
     backdrop arterials only; major graph fades in through district,
     minor through street, widths grow from lit-line to full casing.
     No alpha floor: the playable rectangle never stamps the fabric
     (baseline 1.5s frame showed the dark graph rectangle). */
  if(sc<1.05) /* satellite scale: lit streets, not a gold grid */
    roadPass(40,"rgba(255,196,120,"+(0.16*(1.05-sc)).toFixed(3)+")",false);
  ctx.globalAlpha=lodSea?lodSea.roadMajor:1;
  roadPass(ROAD_CAR.major.casing,desatHex(SATR.sidewalk,0.22,0.72),false,"major");
  roadPass(ROAD_CAR.major.casing2,desatHex(SATR.sidewalk,0.22,0.58),false,"major");
  roadPass(ROAD_CAR.major.asphalt,SATR.asphalt,false,"major");
  roadPass(ROAD_CAR.major.inner,shadeHex(SATR.asphalt,1.12),false,"major");
  ctx.globalAlpha=lodSea?lodSea.roadMinor:1;
  roadPass(ROAD_CAR.minor.casing,desatHex(SATR.sidewalk,0.22,0.7),false,"minor");
  roadPass(ROAD_CAR.minor.casing2,desatHex(SATR.sidewalk,0.22,0.6),false,"minor");
  roadPass(ROAD_CAR.minor.asphalt,SATR.asphalt,false,"minor");
  roadPass(ROAD_CAR.minor.inner,shadeHex(SATR.asphalt,1.1),false,"minor");
  /* junction fill only: same asphalt as the arms, no casing ring
     (rings at every node read as a game board from altitude) */
  ctx.fillStyle=shadeHex(satPal().asphalt,1.06);
  NODES.forEach(function(n){
    var ndx=n.x-cam.x,ndy=n.y-cam.y;
    if(ndx*ndx+ndy*ndy>viewR*viewR)return;
    /* junction discs taper with their roads at the graph edge
       (round-02 seam) and shrink with capped roadWidth, so
       they stop reading as beads on string at district scale */
    ctx.globalAlpha=(lodSea?lodSea.roadMajor:1)*
      (lodSea?introEdgeTaper(n.x,n.y,sc):1);
    var s=toScreen(n.x,n.y);
    ctx.beginPath();ctx.arc(s[0],s[1],
      11.6*sc*(lodSea?lodSea.roadWidth:1),0,7);ctx.fill();
  });
  ctx.globalAlpha=1;
  /* street light layer cross-fades in (was a hard sc 0.95 gate) */
  if(lodSea){if(lodSea.streetLayer>0.02)
    drawDetailLayer("street",lodSea.streetLayer);}
  else drawDetailLayer("street");
  /* edge lines: plain white paint, worn alpha */
  function edgeLines(color,lw){
    ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap="round";
    ctx.beginPath();
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>viewR+e.len/2)return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    var eo=roadDims(e.roadClass).edge;
    var ox=-dy/L*eo,oy=dx/L*eo;
    var trimA=0,trimB=0;
    if(isSeattleFurniture()){
      var ff=streetFurniture(),half=roadDims(e.roadClass).casing/2+3.6;
      trimA=ff.nodeDeg[e.a]>=3?half:3;
      trimB=ff.nodeDeg[e.b]>=3?half:3;
    }
    [1,-1].forEach(function(side){
      var s1=toScreen(a.x+dx/L*trimA+ox*side,a.y+dy/L*trimA+oy*side),
          s2=toScreen(b.x-dx/L*trimB+ox*side,b.y-dy/L*trimB+oy*side);
      ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
    });
    });
    ctx.stroke();
  }
  var markA=lodSea?lodSea.markings:(sc>0.55?1:0);
  if(markA>0.02){ctx.globalAlpha=markA;
    edgeLines("rgba(235,240,248,.2)",Math.max(1,0.7*sc));
    ctx.globalAlpha=1;}
  /* R4 ground fill at street scale: sidewalk joint ticks + curb
     highlight on avenue edges, so the pavement band has material */
  if(markA>0.02){ctx.globalAlpha=markA;
    ctx.strokeStyle="rgba(12,16,22,.35)";ctx.lineWidth=Math.max(1,0.5*sc);
    ctx.lineCap="butt";ctx.beginPath();
    EDGES.forEach(function(e){
      if(e.roadClass!=="major")return;
      var a=NODES[e.a],b=NODES[e.b];
      if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>viewR+e.len/2)return;
      var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
      var ux=dx/L,uy=dy/L,pxn=-uy,pyn=ux;
      for(var d=10;d<L-8;d+=11){
        [1,-1].forEach(function(side){
          var cx3=a.x+ux*d+pxn*14.0*side,cy3=a.y+uy*d+pyn*14.0*side;
          var s1=toScreen(cx3-pxn*0.8*side,cy3-pyn*0.8*side);
          var s2=toScreen(cx3+pxn*0.8*side,cy3+pyn*0.8*side);
          ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
        });
      }
    });
    ctx.stroke();ctx.globalAlpha=1;
  }
  /* No offset lane dashes: roads are two lanes (ROAD_CAR), so centre
     + edge paint are the lane markings and cars sit between them. */
  /* centre dashes: yellow Seattle/Toronto, white Chennai; trimmed
     19m short of each junction so corners have no yellow L traces */
  if(!isSeattleFurniture()){
  /* dashes ride the markings hierarchy (round-02 overshoot):
     full paint alpha at district scale made stub ends read
     harder than the roads carrying them */
  ctx.globalAlpha=lodSea?Math.max(lodSea.markings,
    lodSea.roadMinor*0.7):1;
  ctx.strokeStyle=(currentTheme&&currentTheme.paint)||"rgba(250,204,21,.42)";
  ctx.lineWidth=Math.max(1,0.55*sc);ctx.lineCap="butt";
  ctx.setLineDash([6*sc,7*sc]);
  ctx.beginPath();
  EDGES.forEach(function(e){
    var a=NODES[e.a],b=NODES[e.b];
    if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>viewR+e.len/2)return;
    var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    if(L<44)return;
    var ux=dx/L,uy=dy/L;
    var s1=toScreen(a.x+ux*19,a.y+uy*19),s2=toScreen(b.x-ux*19,b.y-uy*19);
    ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);
  });
  ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
  }
  /* continental crosswalks: longitudinal bars set back from the
     junction + a stop line, worn paint alpha */
  NODES.forEach(function(n,ni){
    if(isSeattleFurniture()||sc<0.85||(introZoom&&sc<1.7)||ADJ[ni].length<3||Math.hypot(n.x-cam.x,n.y-cam.y)>viewR)return;
    ADJ[ni].forEach(function(a){
      var o=NODES[a.to],dx=o.x-n.x,dy=o.y-n.y,L=Math.hypot(dx,dy)||1;
      if(L<48)return;
      var ux=dx/L,uy=dy/L,px=-uy,py=ux;
      var dims=roadDims(EDGES[a.edge].roadClass);
      var crossAt=dims.casing/2+3.4;
      ctx.strokeStyle="rgba(240,244,250,.24)";
      ctx.lineWidth=0.62*sc;ctx.lineCap="butt";
      for(var st=-2;st<=2;st++){
        var cx2=n.x+ux*crossAt+px*st*dims.edge*0.36,
            cy2=n.y+uy*crossAt+py*st*dims.edge*0.36;
        var s1=toScreen(cx2-ux*1.9,cy2-uy*1.9),s2=toScreen(cx2+ux*1.9,cy2+uy*1.9);
        ctx.beginPath();ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);ctx.stroke();
      }
      /* stop line across the approach lane */
      var lx=n.x+ux*(crossAt+3.2),ly=n.y+uy*(crossAt+3.2);
      var q1=toScreen(lx+px*0.4,ly+py*0.4),
          q2=toScreen(lx+px*dims.edge*0.92,ly+py*dims.edge*0.92);
      ctx.strokeStyle="rgba(240,244,250,.2)";ctx.lineWidth=0.55*sc;
      ctx.beginPath();ctx.moveTo(q1[0],q1[1]);ctx.lineTo(q2[0],q2[1]);ctx.stroke();
    });
  });
  if(isSeattleFurniture()&&markA>0.02){
    ctx.save();ctx.globalAlpha=markA;
    drawSeattleMarkings(sc,viewR);
    if(typeof drawTorontoTracks==="function")
      drawTorontoTracks(sc,viewR);
    ctx.restore();
  }
  /* wet road + puddles over the markings, under buildings/cones */
  if(typeof drawWetRoads==="function")
    drawWetRoads(sc,viewR,performance.now());
  /* graphics ground pass (07b): kerb AO + wet car reflections,
     under buildings/cones so occlusion stays literal */
  if(typeof gfxGroundPass==="function")gfxGroundPass(sc,viewR);

  ctx.globalAlpha=1;
  /* In-world street labels dropped: rotated text at speed is clutter;
     the queue chip names the next street upright. POI labels are
     drawn after buildings, gated off during any pursuit. */
  if(!G){ /* menu backdrop: slow pan over the selected city, wider
       than gameplay so streets (not slab rooftops) fill the middle,
       with the current chase's route drawn as the hero line. */
    camZoom+=(0.6-camZoom)*0.04;
    drawBuildingsStack(sc);
    if(typeof drawRainStreaks==="function")
      drawRainStreaks(sc,performance.now()); /* route line stays over rain */
    var mb=currentMap?currentMap.bounds:{minX:-300,maxX:300,minY:-300,maxY:300};
    cam.x=(mb.minX+mb.maxX)/2+Math.sin(performance.now()/9000)*80;
    cam.y=(mb.minY+mb.maxY)/2+Math.cos(performance.now()/11000)*95;
    var menuLv=LEVELS[Math.min(typeof continueLevel==="function"?continueLevel():1,LEVELS.length)-1];
    if(menuLv&&menuLv.corridorRoute&&menuLv.corridorRoute.length>1){
      ctx.save();
      ctx.lineCap="round";ctx.lineJoin="round";
      ctx.strokeStyle="rgba(255,157,46,.28)";ctx.lineWidth=9;
      ctx.beginPath();
      menuLv.corridorRoute.forEach(function(n,i){
        var s=toScreen(NODES[n].x,NODES[n].y);
        if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
      });
      ctx.stroke();
      ctx.strokeStyle="rgba(255,201,60,.9)";ctx.lineWidth=3.4;
      ctx.setLineDash([10,8]);ctx.lineDashOffset=-performance.now()/90;
      ctx.beginPath();
      menuLv.corridorRoute.forEach(function(n,i){
        var s=toScreen(NODES[n].x,NODES[n].y);
        if(i===0)ctx.moveTo(s[0],s[1]);else ctx.lineTo(s[0],s[1]);
      });
      ctx.stroke();ctx.setLineDash([]);
      var stS=toScreen(NODES[menuLv.start].x,NODES[menuLv.start].y);
      ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(stS[0],stS[1],5,0,7);ctx.fill();
      ctx.strokeStyle="rgba(255,255,255,.9)";ctx.lineWidth=2.4; /* no yellow circle, menu too */
      ctx.beginPath();ctx.arc(stS[0],stS[1],9,0,7);ctx.stroke();
      menuLv.exits.forEach(function(n){
        var s=toScreen(NODES[n].x,NODES[n].y);
        ctx.strokeStyle="#4ade80";ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(s[0],s[1],15,0,7);ctx.stroke();
        ctx.fillStyle="rgba(8,30,18,.88)";
        roundRect(s[0]-27,s[1]-38,54,20,10);ctx.fill();
        ctx.strokeStyle="rgba(74,222,128,.9)";ctx.lineWidth=1.6;
        roundRect(s[0]-27,s[1]-38,54,20,10);ctx.stroke();
        ctx.fillStyle="#bbf7d0";ctx.font="900 12px system-ui";
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText("EXIT",s[0],s[1]-27.5);
      });
      ctx.restore();
    }
    return;
  }
  if(camZoom<0.98&&G.phase==="playing"&&!introZoom)camZoom+=(1-camZoom)*0.08;
  var p=G.player;

  if(G&&G.cfg.night){
    ctx.fillStyle="rgba(6,10,28,"+(G.cfg.night*0.5).toFixed(3)+")";
    ctx.fillRect(0,0,W,H);
  }
  /* cinematic vignette: corners fall to near-black, centre stays clear */
  {
    var vgA=(currentTheme&&currentTheme.driveSide==="left")?0.16:0.2;
    var vg=cachedGrad("vg|"+W+"x"+H+"|"+vgA,function(){
      var gr=ctx.createRadialGradient(W/2,H*0.5,Math.min(W,H)*0.46,
        W/2,H*0.5,Math.max(W,H)*0.78);
      gr.addColorStop(0,"rgba(2,5,10,0)");
      gr.addColorStop(1,"rgba(2,5,10,"+vgA+")");return gr;});
    ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  }
  /* No status vignette: cone + badge + one catch bar carry danger;
     a red frame re-encoded the same fact (round-01 P1). */

  /* LIGHT PASS — everything that glows on the street plane, drawn
      BEFORE buildings so rooftops occlude it: sight cones,
     headlight pools/beams, underglow, police wash, taillight streaks.
     Signals (rings, badges, arrows) are drawn after buildings. */
  /* wet reflections under the cones: cone fill/edge always win */
  if(typeof drawWetReflections==="function")
    drawWetReflections(sc,performance.now());
  /* sight cones: raycast polygon that stops at city blocks (matches
     LOS), drawn ONLY on the street plane. Buildings occlude fill and
     edge alike; nothing of the cone is redrawn over rooftops. The
     eye markers collected here are the one post-buildings exception. */
  G._coneEyes=[];
  /* Cone-stack opacity (blockers2): overlapping cones used to sum
     to an opaque blob. Fill alpha scales 1/sqrt(stack) so 4 cones
     read like ~1; the crisp edge keeps full weight. */
  var coneStack=Math.max(1,G.police.filter(function(q){
    return policeAlpha(q)>0;}).length);
  var coneFillScale=Math.max(0.45,1/Math.sqrt(coneStack));
  G.police.forEach(function(pol){
    if(introZoom)return; /* clean top view: no cones in the dive */
    var pAlpha=policeAlpha(pol);
    if(pAlpha<=0)return;
    ctx.save();ctx.globalAlpha=pAlpha;
    if(!pol.conePts||!pol.coneEdgeRuns||
       G.time-(pol.coneT===undefined?-9:pol.coneT)>0.12||
       pol.coneRangeUsed!==effectiveConeRange()){
      pol.conePts=conePoints(pol);pol.coneT=G.time;
      pol.coneEdgeRuns=coneRoadEdgeRuns(pol.conePts);
      pol.coneRangeUsed=effectiveConeRange();
      pol.coneX=pol.x;pol.coneY=pol.y;
    }
    var sepC=policeSeparation(pol);
    var dx=pol.x-pol.coneX+sepC[0],dy=pol.y-pol.coneY+sepC[1];
    var coneScreen=pol.conePts.map(function(pt){return toScreen(pt[0]+dx,pt[1]+dy);});
    ctx.beginPath();
    /* Straight polygon, verbatim raycast: quadratic smoothing bulged
       the fill past the sight boundary as soft spikes between
       buildings. Crisp segments cap the fill at the facade line. */
    ctx.moveTo(coneScreen[0][0],coneScreen[0][1]);
    for(var ci=1;ci<coneScreen.length;ci++)
      ctx.lineTo(coneScreen[ci][0],coneScreen[ci][1]);
    ctx.closePath();
    /* Colour is the detection state, nothing else: blue patrol (not
       seen), amber the frame the player is in sight, red fully seen. */
    var coneState=pol.seesNow?"chase":
      (pol.visible||pol.inSight)?"follow":"patrol";
    var coneCol=coneState==="chase"?"239,68,68":
      coneState==="follow"?"251,191,36":"59,150,255";
    var apexLane=laneOffsetVec(pol,visHeadingFor(pol),
      policePassShift(pol));
    var apex=toScreen(pol.x+apexLane[0]+sepC[0],
      pol.y+apexLane[1]+sepC[1]);
    var coneGrad=ctx.createRadialGradient(apex[0],apex[1],6,
      apex[0],apex[1],effectiveConeRange()*sc);
    /* Fill readable at the far rim, where the junction decision is:
       patrol blue is saturated and the gradient no longer fades to
       zero. Capped so road markings stay readable through the cone
       in bright left-drive cities (Chennai was an opaque wash). */
    var brightCity=currentTheme&&currentTheme.driveSide==="left";
    var fillStops=coneState==="chase"?[0.34,0.27,0.2,0.13]:
      coneState==="follow"?[0.36,0.29,0.21,0.14]:[0.33,0.27,0.21,0.15];
    if(brightCity)fillStops=fillStops.map(function(v){return v*0.62;});
    fillStops=fillStops.map(function(v){return v*coneFillScale;});
    coneGrad.addColorStop(0,"rgba("+coneCol+","+fillStops[0]+")");
    coneGrad.addColorStop(0.5,"rgba("+coneCol+","+fillStops[1]+")");
    coneGrad.addColorStop(0.82,"rgba("+coneCol+","+fillStops[2]+")");
    coneGrad.addColorStop(1,"rgba("+coneCol+","+fillStops[3]+")");
    ctx.fillStyle=coneGrad;
    ctx.fill();
    /* Crisp clip edge on the whole street-plane boundary: in/out is
       exact even off-carriageway, where the fill alone was a soft
       wash. Thin and faint, still occluded by buildings — not the
       old solid outline over rooftops. Bright runs overdraw it. */
    ctx.lineJoin="round";ctx.lineCap="round";
    ctx.beginPath();
    ctx.moveTo(coneScreen[0][0],coneScreen[0][1]);
    for(var cj=1;cj<coneScreen.length;cj++)
      ctx.lineTo(coneScreen[cj][0],coneScreen[cj][1]);
    ctx.closePath();
    ctx.strokeStyle="rgba("+coneCol+",.45)";ctx.lineWidth=1.25;
    ctx.stroke();
    /* Patrol edge deepened toward the fill blue (was pale cyan, the
       weakest line on wet grey-blue road) and given a wider white
       core share so halo/colour/core survive at 390px. */
    var edgeRgb=coneState==="chase"?"248,113,113":
      coneState==="follow"?"251,191,36":"74,178,255";
    var coneEdge="rgba("+edgeRgb+",1)";
    /* Bright edge only where it crosses a carriageway: the line the
       player is about to cross at the junction ahead. Lateral runs
       (side>=0) at full weight; rim runs demoted to ~2px at 60% —
       the lateral line is the decision, the rim is context. Run ends
       fade over ~10-14px (round caps) so clipped runs look clipped,
       not painted; apex ends do not fade, they meet the cop. Entry
       emphasis: for 0.4s after the player enters sight the lateral
       edge thickens and whitens. */
    var entry=coneState==="follow"&&pol.seenFor!==undefined?
      Math.max(0,1-pol.seenFor/0.4):0;
    var edgeWidth=(coneState==="chase"?4:coneState==="follow"?3.8:3.9)+
      entry*2.2;
    pol.coneEdgeRuns.forEach(function(run){
      var lateral=run.side>=0;
      var runScreen=run.pts.map(function(pt){
        return toScreen(pt[0]+dx,pt[1]+dy);});
      var a0=runScreen[0],a1=runScreen[runScreen.length-1];
      var runLen=Math.max(1,Math.hypot(a1[0]-a0[0],a1[1]-a0[1]));
      var fade=Math.min(0.45,(lateral?10:14)/runLen);
      var faded=function(rgb,alpha){
        var g=ctx.createLinearGradient(a0[0],a0[1],a1[0],a1[1]);
        g.addColorStop(0,"rgba("+rgb+","+
          (run.apexStart?alpha:0)+")");
        g.addColorStop(fade,"rgba("+rgb+","+alpha+")");
        g.addColorStop(1-fade,"rgba("+rgb+","+alpha+")");
        g.addColorStop(1,"rgba("+rgb+","+
          (run.apexEnd?alpha:0)+")");
        return g;
      };
      var traceRun=function(){
        ctx.beginPath();
        ctx.moveTo(runScreen[0][0],runScreen[0][1]);
        for(var ri=1;ri<runScreen.length;ri++)
          ctx.lineTo(runScreen[ri][0],runScreen[ri][1]);
      };
      var w=lateral?edgeWidth:2+entry;
      traceRun();
      ctx.strokeStyle=faded("4,10,20",lateral?0.72:0.35);
      ctx.lineWidth=w+(lateral?3.5:2);ctx.stroke();
      traceRun();
      ctx.strokeStyle=faded(edgeRgb,lateral?1:0.6);
      ctx.lineWidth=w;ctx.stroke();
      traceRun();
      ctx.strokeStyle=faded("255,255,255",
        lateral?0.85:0.35);
      ctx.lineWidth=lateral?1.8+entry*0.8:0.8;ctx.stroke();
    });
    if(coneState!=="patrol")
      G._coneEyes.push({edge:coneEdge,apex:apex});
    /* apex glow ties the cone to its car */
    var apexGlow=ctx.createRadialGradient(apex[0],apex[1],0,apex[0],apex[1],26);
    apexGlow.addColorStop(0,"rgba("+coneCol+",.14)");
    apexGlow.addColorStop(0.55,"rgba("+coneCol+",.15)");
    apexGlow.addColorStop(1,"rgba("+coneCol+",0)");
    ctx.fillStyle=apexGlow;
    ctx.beginPath();ctx.arc(apex[0],apex[1],26,0,7);ctx.fill();
    /* Car off-screen but its cone on-screen: tick on the visible cone
       pointing back toward the car, so the danger has a direction. */
    var carS=toScreen(pol.x,pol.y);
    var carOff=carS[0]<-8||carS[0]>W+8||carS[1]<-8||carS[1]>H+8;
    if(carOff){
      var vis=coneScreen.slice(1).filter(function(s){
        return s[0]>6&&s[0]<W-6&&s[1]>6&&s[1]<H-6;
      });
      if(vis.length>=2){
        var cx=0,cy=0;
        vis.forEach(function(s){cx+=s[0];cy+=s[1];});
        cx/=vis.length;cy/=vis.length;
        cx=Math.max(26,Math.min(W-26,cx));
        cy=Math.max(((G.hudH)||104)+26,Math.min(H-96,cy));
        var tickAng=Math.atan2(carS[1]-cy,carS[0]-cx);
        ctx.save();ctx.translate(cx,cy);
        ctx.fillStyle="rgba(10,14,20,.82)";
        ctx.beginPath();ctx.arc(0,0,13,0,7);ctx.fill();
        ctx.strokeStyle=coneEdge;ctx.lineWidth=2;ctx.stroke();
        ctx.rotate(tickAng);ctx.fillStyle=coneEdge;
        ctx.beginPath();
        ctx.moveTo(7.5,0);ctx.lineTo(-4.5,-6.5);ctx.lineTo(-1.5,0);ctx.lineTo(-4.5,6.5);
        ctx.closePath();ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  });

  if(G.trail.length>1&&p.speed>17){
    ctx.lineCap="round";ctx.lineJoin="round";
    var trailFrom=Math.max(1,G.trail.length-8);
    for(var ti=trailFrom;ti<G.trail.length;ti++){
      var tp0=G.trail[ti-1],tp1=G.trail[ti];
      var tdx=tp1[0]-tp0[0],tdy=tp1[1]-tp0[1],tl=Math.hypot(tdx,tdy)||1;
      var tnx=-tdy/tl*1.7,tny=tdx/tl*1.7;
      var tLane=laneOffsetVec(p,Math.atan2(tdy,tdx));
      [-1,1].forEach(function(side){
        var ts1=toScreen(tp0[0]+tLane[0]+tnx*side,tp0[1]+tLane[1]+tny*side);
        var ts2=toScreen(tp1[0]+tLane[0]+tnx*side,tp1[1]+tLane[1]+tny*side);
        ctx.strokeStyle="rgba(255,70,60,"+(0.04+0.22*ti/G.trail.length)+")";
        ctx.lineWidth=(1+2.2*ti/G.trail.length)*sc*0.62;
        ctx.beginPath();ctx.moveTo(ts1[0],ts1[1]);ctx.lineTo(ts2[0],ts2[1]);ctx.stroke();
      });
    }
  }
  /* skid marks + tyre smoke on the street plane */
  ctx.lineCap="round";
  feel.skids.forEach(function(k){
    var a=toScreen(k.x1,k.y1),b2=toScreen(k.x2,k.y2);
    if(k.a>0.28&&!reduceMotion){ /* fresh skid glows on wet asphalt */
      ctx.strokeStyle="rgba(255,176,60,"+((k.a-0.28)*0.5)+")";
      ctx.lineWidth=1.15*sc;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b2[0],b2[1]);ctx.stroke();
    }
    ctx.strokeStyle="rgba(5,6,9,"+k.a+")";
    ctx.lineWidth=Math.max(1,(k.w||0.55)*sc);
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b2[0],b2[1]);ctx.stroke();
  });
  feel.smoke.forEach(function(m){
    var ms=toScreen(m.x,m.y);
    var mr=Math.max(0.1,m.r*sc);
    var mg=ctx.createRadialGradient(ms[0],ms[1],0,ms[0],ms[1],mr);
    mg.addColorStop(0,"rgba(205,215,228,"+m.a+")");
    mg.addColorStop(1,"rgba(205,215,228,0)");
    ctx.fillStyle=mg;
    ctx.beginPath();ctx.arc(ms[0],ms[1],mr,0,7);ctx.fill();
  });
  drawAmbient(sc,"lights");
  policeDrawOrder().forEach(function(pol){
    var pAlpha=policeAlpha(pol);
    if(pAlpha<=0)return;
    ctx.save();ctx.globalAlpha=pAlpha;
    drawCar(pol.x,pol.y,visHeadingFor(pol),
      sc,currentTheme.police,true,pol.interceptor,
      pol.mode==="chase"?"chase":pol.visible?"follow":null,"lights",
      {slip:pol.slip||0,ent:pol,passShift:policePassShift(pol)});
    ctx.restore();
  });
  drawCar(p.x+feel.arcX,p.y+feel.arcY,
    visHeadingFor(p),sc,
    currentTheme.player,false,false,null,"lights",
    {slip:p.slip||0,ent:p,passShift:playerPassShift()});
  /* BUILDINGS occlude every light above; then trees/parked/signals.
     2.5D extrusion rides on the baked layer, under cone eye/EXIT/cars. */
  drawBuildingsStack(sc);
  if(G.level===1&&detailCache&&detailCache.helipads){
    /* No helipad on Level 1: paint the one rationed pad back to roof. */
    detailCache.helipads.forEach(function(hp){
      var hs=toScreen(hp.x,hp.y);
      if(hs[0]<-60||hs[0]>W+60||hs[1]<-60||hs[1]>H+60)return;
      ctx.globalAlpha=0.88;ctx.fillStyle=hp.fill;
      ctx.beginPath();ctx.arc(hs[0],hs[1],hp.r*sc,0,7);ctx.fill();
      ctx.globalAlpha=1;
    });
  }
  drawLandmark(sc);
  drawMonorail(sc);
  if(typeof drawTorontoStreetcars==="function"&&!introZoom)
    drawTorontoStreetcars(sc,performance.now());
  if(typeof drawMumbaiTransit==="function"&&!introZoom)
    drawMumbaiTransit(sc,performance.now());
  if(typeof drawDelhiTransit==="function"&&!introZoom)
    drawDelhiTransit(sc,performance.now());
  if(typeof drawBengaluruTransit==="function"&&!introZoom)
    drawBengaluruTransit(sc,performance.now());
  if(typeof drawChennaiTransit==="function"&&!introZoom)
    drawChennaiTransit(sc,performance.now());
  if(typeof drawLasVegasTransit==="function"&&!introZoom)
    drawLasVegasTransit(sc,performance.now());
  if(typeof drawLondonTransit==="function"&&!introZoom)
    drawLondonTransit(sc,performance.now());
  if(typeof drawNewYorkTransit==="function"&&!introZoom)
    drawNewYorkTransit(sc,performance.now());
  if(typeof drawTokyoTransit==="function"&&!introZoom)
    drawTokyoTransit(sc,performance.now());
  if(typeof drawParisTransit==="function"&&!introZoom)
    drawParisTransit(sc,performance.now());
  if(typeof drawSydneyTransit==="function"&&!introZoom)
    drawSydneyTransit(sc,performance.now());
  if(typeof drawDubaiTransit==="function"&&!introZoom)
    drawDubaiTransit(sc,performance.now());
  if(typeof drawPondicherryTransit==="function"&&!introZoom)
    drawPondicherryTransit(sc,performance.now());
  if(isSeattleFurniture()&&!introZoom){
    drawSeattleSigns(sc,viewR);
    if(typeof drawTorontoSigns==="function")
      drawTorontoSigns(sc,viewR);
    if(typeof drawMumbaiSigns==="function")
      drawMumbaiSigns(sc,viewR);
    if(typeof drawDelhiSigns==="function")
      drawDelhiSigns(sc,viewR);
    if(typeof drawBengaluruSigns==="function")
      drawBengaluruSigns(sc,viewR);
    if(typeof drawChennaiSigns==="function")
      drawChennaiSigns(sc,viewR);
    if(typeof drawLasVegasSigns==="function")
      drawLasVegasSigns(sc,viewR);
    if(typeof drawLondonSigns==="function")
      drawLondonSigns(sc,viewR);
    if(typeof drawNewYorkSigns==="function")
      drawNewYorkSigns(sc,viewR);
    if(typeof drawTokyoSigns==="function")
      drawTokyoSigns(sc,viewR);
    if(typeof drawParisSigns==="function")
      drawParisSigns(sc,viewR);
    if(typeof drawSydneySigns==="function")
      drawSydneySigns(sc,viewR);
    if(typeof drawDubaiSigns==="function")
      drawDubaiSigns(sc,viewR);
    if(typeof drawPondicherrySigns==="function")
      drawPondicherrySigns(sc,viewR);
  }
  /* graphics world pass (07b): fog, emissive bloom, ACES grade of
     the world only — cone eye/EXIT/cars drawn after stay crisp */
  if(typeof gfxWorldPass==="function")
    gfxWorldPass(sc,viewR,performance.now());
  /* rain streaks over the world, under cone eye/EXIT/cars */
  if(typeof drawRainStreaks==="function")
    drawRainStreaks(sc,performance.now());
  /* No cone fill or outline over rooftops: the cone lives on the
     street plane and buildings occlude it. Only the eye marker at
     the apex is redrawn here, so being-seen locates the cop even
     nose-to-tail behind a building corner. */
  (G._coneEyes||[]).forEach(function(ce){
    var ex2=ce.apex[0],ey2=ce.apex[1]-36;
    ctx.save();
    ctx.fillStyle="rgba(7,11,18,.94)";
    ctx.beginPath();ctx.arc(ex2,ey2,13,0,7);ctx.fill();
    ctx.strokeStyle=ce.edge;ctx.lineWidth=2.2;ctx.stroke();
    ctx.fillStyle="#fff";
    ctx.beginPath();ctx.ellipse(ex2,ey2,7.6,4.9,0,0,7);ctx.fill();
    ctx.fillStyle="#111827";
    ctx.beginPath();ctx.arc(ex2,ey2,3,0,7);ctx.fill();
    ctx.restore();
  });
  G._coneEyes=[];
  if(introZoom){ /* landing marker: one soft ring, fading as we arrive */
    var pLane=laneOffsetVec(p,p.heading);
    var ps=toScreen(p.x+pLane[0],p.y+pLane[1]);
    var ip=Math.max(0,Math.min(1,(performance.now()-introZoom.t0)/introZoom.dur));
    var ringA=0.5*(1-Math.max(0,(ip-0.72)/0.28));
    if(ringA>0.02){
      var ringR=Math.min(26,Math.max(9,105*sc));
      ctx.strokeStyle="rgba(255,214,120,"+ringA+")";ctx.lineWidth=1.6;
      ctx.beginPath();ctx.arc(ps[0],ps[1],ringR,0,7);ctx.stroke();
    }
  }
  drawPoiLabels(sc,viewR);
  /* static grade: top haze (volumetric-fog fake) over the world,
     under every signal */
  {
    var hz=ctx.createLinearGradient(0,0,0,H*0.34);
    hz.addColorStop(0,"rgba(130,170,225,.035)");
    hz.addColorStop(1,"rgba(130,170,225,0)");
    ctx.fillStyle=hz;ctx.fillRect(0,0,W,H*0.34);
  }

  /* roadblocks */
  G.roadblocks.forEach(function(rb){
    if(rb.edge<0||introZoom)return;
    var e=EDGES[rb.edge],a=NODES[e.a],b=NODES[e.b];
    var mx=(a.x+b.x)/2,my=(a.y+b.y)/2,s=toScreen(mx,my);
    var ang=camPhi+Math.atan2(-(b.y-a.y),b.x-a.x);
    var active=G.time>=rb.activeAt;
    ctx.save();ctx.translate(s[0],s[1]);ctx.rotate(ang);
    ctx.globalAlpha=active?1:0.45;
    for(var i=0;i<5;i++){
      ctx.fillStyle=i%2?(currentTheme.roadblock||["#f97316","#f8fafc"])[1]:(currentTheme.roadblock||["#f97316","#f8fafc"])[0];
      ctx.fillRect(-2.2*sc,-8*sc+i*3.2*sc,4.4*sc,3.2*sc);
    }
    if(Math.floor(performance.now()/300)%2===0){
      ctx.fillStyle="#fbbf24";ctx.beginPath();ctx.arc(0,-9*sc,4,0,7);ctx.fill();
      ctx.beginPath();ctx.arc(0,9*sc,4,0,7);ctx.fill();
    }
    ctx.restore();ctx.globalAlpha=1;
    var rbTxt=active?"\u25a6 ROADBLOCK":
      "\u25a6 ROADBLOCK "+Math.ceil(rb.activeAt-G.time)+"s";
    ctx.font="900 10.5px system-ui";ctx.textAlign="center";
    ctx.textBaseline="middle";
    var rbW=ctx.measureText(rbTxt).width+14;
    ctx.fillStyle="rgba(12,7,3,.88)";
    roundRect(s[0]-rbW/2,s[1]-26,rbW,16,8);ctx.fill();
    ctx.strokeStyle="rgba(249,115,22,.85)";ctx.lineWidth=1.2;
    roundRect(s[0]-rbW/2,s[1]-26,rbW,16,8);ctx.stroke();
    ctx.fillStyle="#fdba74";ctx.fillText(rbTxt,s[0],s[1]-17.5);
  });

  /* interceptor cut-off telegraph: nearest unit only, so Toronto
     L4 density cannot stack CUT-OFF diamonds across the frame */
  var cutoffCop=null,cutoffD=1e18;
  G.police.forEach(function(pol){
    var avenue=pol.avenueTarget!==null&&pol.avenueTarget!==undefined&&
      G.time<pol.avenueUntil;
    if(!avenue&&(!pol.interceptor||!(pol.seesNow||(G.lkpActive&&pol.eye>0))))return;
    var cd=Math.hypot(pol.x-p.x,pol.y-p.y);
    if(cd<cutoffD){cutoffD=cd;cutoffCop=pol;}
  });
  G.police.forEach(function(pol){
    if(pol!==cutoffCop)return;
    var avenue=pol.avenueTarget!==null&&pol.avenueTarget!==undefined&&
      G.time<pol.avenueUntil;
    var tn=avenue?pol.avenueTarget:interceptNode(pol);
    var ts2=toScreen(NODES[tn].x,NODES[tn].y);
    if(ts2[0]<-40||ts2[0]>W+40||ts2[1]<-40||ts2[1]>H+40)return;
    ctx.save();ctx.translate(ts2[0],ts2[1]);ctx.rotate(Math.PI/4);
    ctx.strokeStyle="rgba(249,115,22,.95)";ctx.lineWidth=2.6;
    ctx.setLineDash([5,4]);ctx.strokeRect(-13,-13,26,26);ctx.setLineDash([]);
    ctx.restore();
    ctx.fillStyle="#fdba74";ctx.font="900 10px system-ui";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(avenue?"UNITS AHEAD":"CUT-OFF",ts2[0],ts2[1]-24);
  });

  /* your ghost: best manual escape line + a ghost car racing it at
     the same elapsed time (trace sampled every 0.8s), so the race is
     visible in play, not just result-card text. */
  if(G.ghostTrace&&G.ghostTrace.length>1&&(G.phase==="playing"||G.phase==="paused")){
    var gt=G.time/0.8,gi=Math.min(G.ghostTrace.length-2,Math.floor(gt)),
        gf=Math.max(0,Math.min(1,gt-gi));
    var ga=G.ghostTrace[gi],gb=G.ghostTrace[gi+1];
    var gp=[ga[0]+(gb[0]-ga[0])*gf,ga[1]+(gb[1]-ga[1])*gf],gn=gb;
    G.ghostPos={x:Math.round(gp[0]),y:Math.round(gp[1]),
      dist:Math.round(Math.hypot(gp[0]-p.x,gp[1]-p.y))};
    var gs2=toScreen(gp[0],gp[1]);
    if(gs2[0]>-30&&gs2[0]<W+30&&gs2[1]>-30&&gs2[1]<H+30){
      var gang2=camPhi+Math.atan2(-(gn[1]-gp[1]),gn[0]-gp[0]);
      ctx.save();ctx.translate(gs2[0],gs2[1]);ctx.rotate(gang2);
      ctx.globalAlpha=0.95;
      /* Blockers-perf: shadowBlur was the last one in the frame
         (forces a blur pass); layered translucent strokes read as
         the same teal glow at ghost size. */
      ctx.strokeStyle="rgba(45,212,191,.28)";ctx.lineWidth=7;
      roundRect(-12,-6.5,24,13,4);ctx.stroke();
      ctx.strokeStyle="rgba(45,212,191,.45)";ctx.lineWidth=4;
      roundRect(-12,-6.5,24,13,4);ctx.stroke();
      ctx.fillStyle="rgba(13,84,74,.82)";
      ctx.strokeStyle="#5eead4";ctx.lineWidth=2.2;
      roundRect(-12,-6.5,24,13,4);ctx.fill();ctx.stroke();
      ctx.fillStyle="rgba(204,251,241,.95)";
      roundRect(1,-4,6,8,2);ctx.fill();
      ctx.restore();
      ctx.font="900 9.5px system-ui";ctx.textAlign="center";
      ctx.strokeStyle="rgba(6,10,16,.92)";ctx.lineWidth=3.5;ctx.lineJoin="round";
      ctx.strokeText("GHOST",gs2[0],gs2[1]-17);
      ctx.fillStyle="#5eead4";ctx.fillText("GHOST",gs2[0],gs2[1]-17);
    }
  }
  /* your ghost line: best manual escape on this level, faint dashed */
  if(G.ghostTrace&&G.ghostTrace.length>1&&(G.phase==="playing"||G.phase==="paused")){
    ctx.save();ctx.strokeStyle="rgba(45,212,191,.55)";ctx.lineWidth=3.5;
    ctx.setLineDash([7,9]);ctx.lineCap="round";ctx.beginPath();
    var started=false;
    G.ghostTrace.forEach(function(pt){
      if(Math.hypot(pt[0]-p.x,pt[1]-p.y)>340){started=false;return;}
      var gs2=toScreen(pt[0],pt[1]);
      if(!started){ctx.moveTo(gs2[0],gs2[1]);started=true;}
      else ctx.lineTo(gs2[0],gs2[1]);
    });
    ctx.stroke();ctx.setLineDash([]);ctx.restore();
  }
  /* next junction + queued ghost arrow: shown while SEEN/CHASE
     (and in a held paused frame), not just in calm play */
  if((G.phase==="playing"||G.phase==="paused")&&!introZoom){
    var jn=NODES[p.to],js=toScreen(jn.x,jn.y);
    var dJ=Math.hypot(jn.x-p.x,jn.y-p.y);
    /* No yellow junction circle (Ganesh steer): ghost arrow only. */
    var r=resolveQueue(),isDefault=false;
    if(!r){
      /* Default path ghost: straightest road = what happens with
         no input. Dashed + dimmer than a queued (solid gold) turn,
         visible from frame one so the junction ring always states
         a direction. Render only; queue state untouched. */
      var dn2=straightest(p.to,p.heading,p.from);
      if(dn2!==undefined&&dn2!==null&&dn2!==p.to){r={to:dn2};isDefault=true;}
    }
    if(r){
      var tn=NODES[r.to];
      var dirx=tn.x-jn.x,diry=tn.y-jn.y,dl=Math.hypot(dirx,diry)||1;
      var ex=jn.x+dirx/dl*34,ey=jn.y+diry/dl*34,es=toScreen(ex,ey);
      ctx.save();
      if(isDefault)ctx.globalAlpha=0.62;
      else if(!reduceMotion){ /* neon confirmation of buffered turn */
        ctx.strokeStyle="rgba(255,170,30,"+
          (0.3+0.14*Math.sin(performance.now()/150))+")";
        ctx.lineWidth=10;ctx.lineCap="round";
        ctx.beginPath();ctx.moveTo(js[0],js[1]);ctx.lineTo(es[0],es[1]);ctx.stroke();
      }
      ctx.strokeStyle="rgba(20,14,2,.6)";ctx.lineWidth=8;ctx.lineCap="round";
      if(isDefault)ctx.setLineDash([9,7]);
      ctx.beginPath();ctx.moveTo(js[0],js[1]);ctx.lineTo(es[0],es[1]);ctx.stroke();
      ctx.strokeStyle=isDefault?"#d9e4f2":"#ffc93c";ctx.lineWidth=5;
      ctx.beginPath();ctx.moveTo(js[0],js[1]);ctx.lineTo(es[0],es[1]);ctx.stroke();
      ctx.setLineDash([]);
      if(!isDefault){
        ctx.strokeStyle="rgba(255,240,200,.85)";ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(js[0],js[1]);ctx.lineTo(es[0],es[1]);ctx.stroke();
      }
      var ang=camPhi+Math.atan2(-(ey-jn.y),ex-jn.x);
      ctx.translate(es[0],es[1]);ctx.rotate(ang);
      ctx.fillStyle=isDefault?"#d9e4f2":"#ffc93c";
      ctx.strokeStyle="rgba(20,14,2,.65)";ctx.lineWidth=2;ctx.lineJoin="round";
      ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-5,-9);ctx.lineTo(-2,0);ctx.lineTo(-5,9);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.restore();
    }
    /* Escape-vector cue: while seen/searching, mark the turn at the
       next junction that puts a block between you and the nearest
       engaged cop (teal chevron). Guidance, not autopilot. */
    if(G.seenNow||G.searching){
      var nearCop=null,nearD=1e18;
      G.police.forEach(function(pol){
        if(!policeEngaged(pol))return;
        var dd=Math.hypot(pol.x-p.x,pol.y-p.y);
        if(dd<nearD){nearD=dd;nearCop=pol;}
      });
      if(nearCop&&nearD<190){
        var opts=outgoing(p.to,p.from),cueTo=null;
        for(var oi=0;oi<opts.length;oi++){
          var on=NODES[opts[oi].to];
          var odx=on.x-jn.x,ody=on.y-jn.y,odl=Math.hypot(odx,ody)||1;
          var tx2=jn.x+odx/odl*52,ty2=jn.y+ody/odl*52;
          if(!losClear(nearCop.x,nearCop.y,tx2,ty2)){cueTo=opts[oi].to;break;}
        }
        if(cueTo!==null){
          var cn=NODES[cueTo],cdx=cn.x-jn.x,cdy=cn.y-jn.y,cdl=Math.hypot(cdx,cdy)||1;
          var cx3=jn.x+cdx/cdl*30,cy3=jn.y+cdy/cdl*30,cs=toScreen(cx3,cy3);
          var cang=camPhi+Math.atan2(-(cy3-jn.y),cx3-jn.x);
          ctx.save();ctx.translate(cs[0],cs[1]);ctx.rotate(cang);
          ctx.fillStyle="#2dd4bf";ctx.strokeStyle="rgba(2,20,18,.7)";ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-6,-10);ctx.lineTo(-2,0);ctx.lineTo(-6,10);
          ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
          /* R3 P1-5: chevron only. The catch bar already says
             break sight; the word was the eighth text element. */
        }
      }
    }
    /* FAST/HIDES road pills deleted (round-02 P1-9): a speed readout
       by another name, duplicating the chip's fast/hides vocabulary. */
    if(G.lostGuidance&&!G.exitLocked){
      var bestOpt=null,bestD=1e18;
      outgoing(p.to,p.from).forEach(function(o){
        var d=1e18;
        G.exits.forEach(function(ex){d=Math.min(d,exitDistances(ex)[o.to]);});
        if(d<bestD){bestD=d;bestOpt=o;}
      });
      if(bestOpt){
        var gn=NODES[bestOpt.to],gdx=gn.x-jn.x,gdy=gn.y-jn.y;
        var gdl=Math.hypot(gdx,gdy)||1;
        var gang=camPhi+Math.atan2(-gdy,gdx);
        for(var gi=0;gi<2;gi++){
          var gx=jn.x+gdx/gdl*(26+gi*17),gy=jn.y+gdy/gdl*(26+gi*17);
          var gs=toScreen(gx,gy);
          ctx.save();ctx.translate(gs[0],gs[1]);ctx.rotate(gang);
          ctx.globalAlpha=gi?0.55:0.95;
          ctx.fillStyle="#4ade80";ctx.strokeStyle="rgba(4,26,14,.8)";
          ctx.lineWidth=2;ctx.lineJoin="round";
          ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-5,-10);
          ctx.lineTo(-1,0);ctx.lineTo(-5,10);ctx.closePath();
          ctx.fill();ctx.stroke();ctx.restore();
        }
        /* chevrons alone: EXIT is labelled at its marker/pill */
      }
    }
    if(G.xFlash&&G.time-G.xFlash.t<0.7){
      var xn=NODES[G.xFlash.node],xs=toScreen(xn.x,xn.y);
      ctx.strokeStyle="#ef4444";ctx.lineWidth=5;ctx.lineCap="round";
      ctx.beginPath();
      ctx.moveTo(xs[0]-13,xs[1]-13);ctx.lineTo(xs[0]+13,xs[1]+13);
      ctx.moveTo(xs[0]+13,xs[1]-13);ctx.lineTo(xs[0]-13,xs[1]+13);
      ctx.stroke();
    }
  }

  /* one-way arrows on the road (L6+) */
  if(G&&G.cfg.oneways&&!isSeattleFurniture()){
    ctx.save();ctx.fillStyle="rgba(255,255,255,0.55)";
    EDGES.forEach(function(e){
      var dir=ONEWAY[e.i];if(!dir)return;
      var a=NODES[e.a],b=NODES[e.b];
      if(Math.hypot((a.x+b.x)/2-cam.x,(a.y+b.y)/2-cam.y)>620)return;
      var mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
      var ang=camPhi+Math.atan2(-(b.y-a.y)*dir,(b.x-a.x)*dir);
      var sp=toScreen(mx,my);
      ctx.save();ctx.translate(sp[0],sp[1]);ctx.rotate(ang);
      ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-6,-6);ctx.lineTo(-2,0);
      ctx.lineTo(-6,6);ctx.closePath();ctx.fill();ctx.restore();
    });
    ctx.restore();
  }
  /* traffic cameras: sweeping cone + fill ring */
  if(G&&G.cameras)G.cameras.forEach(function(cm){
    var sp=toScreen(cm.x,cm.y);
    if(sp.x<-160||sp.y<-160||sp.x>W+160||sp.y>H+160)return;
    var ang=(cm.angle||0)+camPhi;
    ctx.save();
    ctx.beginPath();ctx.moveTo(sp.x,sp.y);
    ctx.arc(sp.x,sp.y,98*viewScale(),ang-0.42,ang+0.42);ctx.closePath();
    ctx.fillStyle=cm.eye>0.05?"rgba(255,90,90,0.20)":"rgba(255,210,90,0.13)";
    ctx.fill();
    ctx.strokeStyle="rgba(255,210,90,0.35)";ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle="#20242c";
    ctx.beginPath();ctx.arc(sp.x,sp.y,9,0,7);ctx.fill();
    ctx.fillStyle="#ffd25a";ctx.font="700 8px Inter,system-ui,sans-serif";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("CAM",sp.x,sp.y);
    if(cm.eye>0.02){
      ctx.beginPath();ctx.arc(sp.x,sp.y,14,-Math.PI/2,
        -Math.PI/2+cm.eye*Math.PI*2);
      ctx.strokeStyle="#ff5a5a";ctx.lineWidth=3;ctx.stroke();
    }
    ctx.restore();
  });
  /* garage hide spots: a real place you can aim for, not a speck */
  if(G&&G.garages&&!introZoom)G.garages.forEach(function(gr){
    var sp=toScreen(gr.x,gr.y);
    if(sp[0]<-110||sp[1]<-110||sp[0]>W+110||sp[1]>H+110)return;
    if(sp[1]<((G.hudH)||90)+44)return; /* never clipped under HUD */
    var ready=G.time>=gr.cdUntil;
    var hunted=G.seenNow||G.searching;
    ctx.save();
    var garageRingR=TUNING.garageRadius*viewScale();
    ctx.beginPath();ctx.arc(sp[0],sp[1],garageRingR,0,7);
    ctx.fillStyle=ready?(hunted?"rgba(80,220,170,0.2)":"rgba(80,220,170,0.06)"):
      "rgba(120,130,140,0.05)";
    ctx.fill();
    ctx.strokeStyle=ready?(hunted?"rgba(80,220,170,0.9)":"rgba(80,220,170,0.42)"):
      "rgba(150,160,170,0.3)";
    ctx.lineWidth=2.4;ctx.setLineDash([7,5]);ctx.stroke();ctx.setLineDash([]);
    /* P sign on a post, readable at phone zoom; shrinks at
       district zoom so it never outranks landmarks (NYC R2) */
    var gScale=Math.max(0.32,Math.min(1,viewScale()/1.7)); /* district P shrink (Paris/NYC R) */
    var gBox=30*gScale;
    /* R2 (Tokyo reviewer): P sign on a post at the junction
       corner, offset NE of the ring, never covering the
       crossing itself; post line ties it to the hide spot. */
    var gx=sp[0]+(garageRingR*0.42+8*gScale);
    var gy=sp[1]-(garageRingR*0.42+8*gScale);
    ctx.strokeStyle=ready?"rgba(80,220,170,.75)":
      "rgba(150,160,170,.6)";
    ctx.lineWidth=2;ctx.setLineDash([4,4]);
    ctx.beginPath();ctx.moveTo(sp[0],sp[1]);
    ctx.lineTo(gx,gy);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=ready?"#0b3d2c":"#26303c";
    roundRect(gx-gBox/2,gy-gBox/2,gBox,gBox,7*gScale);
    ctx.fill();
    ctx.strokeStyle=ready?"#50dcaa":"#7d8b9a";ctx.lineWidth=2;
    roundRect(gx-gBox/2,gy-gBox/2,gBox,gBox,7*gScale);
    ctx.stroke();
    ctx.fillStyle=ready?"#a7f3d0":"#9aa6b2";
    ctx.font="900 "+Math.round(20*gScale)+"px system-ui,sans-serif";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("P",gx,gy);
    /* P sign alone: word label deleted, dim sign = cooling. */
    if(gr.hideTime>0.1&&ready){
      ctx.strokeStyle="#50dcaa";ctx.lineWidth=4;ctx.lineCap="round";
      ctx.beginPath();
      ctx.arc(sp[0],sp[1],24,-Math.PI/2,
        -Math.PI/2+Math.PI*2*Math.min(1,gr.hideTime/TUNING.garageHideSec));
      ctx.stroke();
    }
    ctx.restore();
  });

  /* cars: ambient traffic under police and player */
  drawAmbient(sc,"body");
  policeDrawOrder().forEach(function(pol){
    var pAlpha=policeAlpha(pol);
    if(pAlpha<=0)return;
    ctx.save();ctx.globalAlpha=pAlpha;
    /* visual heading eases into turns (render only, slight lean) */
    var polBrake=pol.prevRenderSpeed!==undefined&&
      pol.speed<pol.prevRenderSpeed-0.4;
    pol.prevRenderSpeed=pol.speed;
    drawCar(pol.x,pol.y,visHeadingFor(pol),sc,currentTheme.police,true,pol.interceptor,
      pol.mode==="chase"?"chase":pol.visible?"follow":null,"body",
      {brake:polBrake,slip:pol.slip||0,ent:pol,
       passShift:policePassShift(pol)});
    /* No badge word: cone colour/eye locate who sees you, the
       status pill carries the one state word, catch bar the meter. */
    ctx.restore();
  });
  var pBrake=p.prevRenderSpeed!==undefined&&p.speed<p.prevRenderSpeed-0.4;
  p.prevRenderSpeed=p.speed;
  drawCar(p.x+feel.arcX,p.y+feel.arcY,visHeadingFor(p),sc,currentTheme.player,false,false,null,"body",
    {brake:pBrake,slip:p.slip||0,pitch:p.feelPitch||0,ent:p,
     passShift:playerPassShift(),
     indicator:(G.queueIntent==="left"||G.queueIntent==="right")?
      G.queueIntent:null});
  /* tyre spray over the bodies, under badges/popups */
  if(typeof drawTyreSpray==="function")
    drawTyreSpray(sc,performance.now());
  /* Player drawn last, always on top: no police redraw over the
     taxi (that hid the player entirely in Ganesh's screenshot).
     Lane offset + policePassShift keep both bodies visible; the
     badge/cone still locate the pursuer nose-to-tail. */
  /* ONE threat meter: the HUD catch bar only. No player arc, no
     eye percentages, no status fill stacking the same fact. */
  /* FOLLOW/CHASE badge words deleted (HUD subtraction). */
  /* floating reward popups: the payoff is on screen, not in a log */
  if(G.popups&&G.popups.length){
    G.popups=G.popups.filter(function(pp){return G.time-pp.at<1.5;});
    G.popups.forEach(function(pp,ppi){
      var age=G.time-pp.at;
      if(age<0)return;
      var popLane=laneOffsetVec(p,p.heading);
      var ps3=toScreen(pp.x+popLane[0],pp.y+popLane[1]);
      var rise=reduceMotion?0:age*34;
      ctx.save();
      ctx.globalAlpha=age<0.15?age/0.15:Math.max(0,1-(age-0.9)/0.6);
      ctx.font="900 15px system-ui";ctx.textAlign="center";
      ctx.strokeStyle="rgba(6,10,16,.92)";ctx.lineWidth=4;ctx.lineJoin="round";
      /* Label sits fully beside the player: offset by half the text
         width plus body/ring clearance, clamped on screen, stacked
         upward when several popups share a moment. The old fixed
         64px offset let NEAR MISS +100 overlap the taxi. */
      var popHalf=ctx.measureText(pp.text).width/2;
      var popSide=ps3[0]<W/2?1:-1;
      var popX=ps3[0]+popSide*(popHalf+40);
      popX=Math.max(popHalf+6,Math.min(W-popHalf-6,popX));
      var popY=ps3[1]-42-rise-ppi*20;
      ctx.strokeText(pp.text,popX,popY);
      ctx.fillStyle=pp.color;ctx.fillText(pp.text,popX,popY);
      ctx.restore();
    });
  }
  /* faint speed streaks at the screen edges when moving fast */
  if(G.phase==="playing"&&p.speed>26){
    var sa=Math.min(0.22,(p.speed-26)/45),nowS=performance.now()/1000;
    ctx.strokeStyle="rgba(220,235,255,"+sa+")";ctx.lineWidth=1.6;ctx.lineCap="round";
    for(var si=0;si<16;si++){
      var seedS=(si*137.5)%1,side=si%2?1:-1;
      var prog=((nowS*(1.6+seedS)+seedS*7)%1);
      var sx=W/2+side*(W*0.34+seedS*W*0.13);
      var sy=prog*(H+160)-80;
      var len=24+seedS*36;
      ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx,sy+len);ctx.stroke();
    }
  }

  /* LKP pin + EXIT marker draw AFTER cars/signs (round-02 P1-8):
     a police car or P sign must never cover the exit or the pin. */
  /* LKP pin + uncertainty */
  if(G.lkp&&G.lkpActive&&!introZoom){
    var age=G.time-G.lkpAt,rad=Math.min(220,18+age*17);
    var ls=toScreen(G.lkp.x,G.lkp.y);
    ctx.strokeStyle="rgba(251,191,36,.34)";ctx.lineWidth=2;
    ctx.setLineDash([10,8]);
    ctx.beginPath();ctx.arc(ls[0],ls[1],rad*sc,0,7);ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle="#f59e0b";ctx.beginPath();ctx.arc(ls[0],ls[1],13,0,7);ctx.fill();
    ctx.strokeStyle="rgba(7,11,18,.9)";ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle="#191204";ctx.font="900 15px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("?",ls[0],ls[1]+1);
    /* Age only, in a backing pill so signage can never clip it:
       SEARCHING is said once, in the status pill. */
    var ageTxt=Math.floor(age)+"s";
    ctx.font="800 11px system-ui";
    var ageW=ctx.measureText(ageTxt).width+12;
    ctx.fillStyle="rgba(7,11,18,.9)";
    roundRect(ls[0]-ageW/2,ls[1]+17,ageW,17,8);ctx.fill();
    ctx.strokeStyle="rgba(251,191,36,.8)";ctx.lineWidth=1.2;
    roundRect(ls[0]-ageW/2,ls[1]+17,ageW,17,8);ctx.stroke();
    ctx.fillStyle="#fcd34d";ctx.fillText(ageTxt,ls[0],ls[1]+26);
  }

  /* EXIT: ONE signal. On screen this ring (diamond+X when locked);
     off screen the same marker becomes the edge arrow. Distance and
     OPEN/LOCKED live only in the HUD pill, said once. */
  G.exits.forEach(function(n){
    if(introZoom)return;
    var s=toScreen(NODES[n].x,NODES[n].y);
    if(s[0]<-50||s[0]>W+50||s[1]<-50||s[1]>H+50)return;
    var pulse=reduceMotion?1:1+Math.sin(performance.now()/260)*0.1;
    var locked=G.exitLocked;
    var er=Math.min(20,16*sc*0.62)*pulse; /* R5: X marker at HUD scale */
    ctx.strokeStyle=locked?"rgba(30,4,4,.88)":"rgba(4,24,12,.88)";
    ctx.lineWidth=8;
    ctx.beginPath();
    if(locked){
      ctx.moveTo(s[0],s[1]-er);ctx.lineTo(s[0]+er,s[1]);
      ctx.lineTo(s[0],s[1]+er);ctx.lineTo(s[0]-er,s[1]);ctx.closePath();
    }else ctx.arc(s[0],s[1],er,0,7);
    ctx.stroke();
    ctx.strokeStyle=locked?"#ef4444":"#4ade80";ctx.lineWidth=4;
    ctx.fillStyle=locked?"rgba(239,68,68,.18)":"rgba(74,222,128,.18)";
    ctx.beginPath();
    if(locked){
      ctx.moveTo(s[0],s[1]-er);ctx.lineTo(s[0]+er,s[1]);
      ctx.lineTo(s[0],s[1]+er);ctx.lineTo(s[0]-er,s[1]);ctx.closePath();
      ctx.fill();ctx.stroke();
      ctx.strokeStyle="#fecaca";ctx.lineWidth=3;ctx.lineCap="round";
      ctx.beginPath();
      ctx.moveTo(s[0]-er*0.36,s[1]-er*0.36);ctx.lineTo(s[0]+er*0.36,s[1]+er*0.36);
      ctx.moveTo(s[0]+er*0.36,s[1]-er*0.36);ctx.lineTo(s[0]-er*0.36,s[1]+er*0.36);
      ctx.stroke();
    }else{
      ctx.arc(s[0],s[1],er,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle="#bbf7d0";
      ctx.beginPath();ctx.arc(s[0],s[1],3.2,0,7);ctx.fill();
    }
    /* icon + word at the marker itself, first run decodable */
    var exTxt="\u25c6 EXIT"; /* locked reads from shape/colour */
    ctx.font="900 11.5px system-ui";ctx.textAlign="center";
    ctx.textBaseline="middle";
    var exW=ctx.measureText(exTxt).width+16,exY=s[1]+er+14;
    ctx.fillStyle="rgba(4,10,8,.88)";
    roundRect(s[0]-exW/2,exY-9,exW,18,9);ctx.fill();
    ctx.strokeStyle=locked?"rgba(248,113,113,.85)":"rgba(74,222,128,.85)";
    ctx.lineWidth=1.4;roundRect(s[0]-exW/2,exY-9,exW,18,9);ctx.stroke();
    ctx.fillStyle=locked?"#fca5a5":"#86efac";
    ctx.fillText(exTxt,s[0],exY+0.5);
  });

  /* off-screen arrows: patrol = grey hollow, search = amber, chase = solid red */
  if((G.phase==="playing"||G.phase==="paused")&&!introZoom){
    var markers=[];
    G.exits.forEach(function(n){
      markers.push({x:NODES[n].x,y:NODES[n].y,pri:0,size:20,
        shape:G.exitLocked?"diamond":null,
        color:G.exitLocked?"#ef4444":"#4ade80",
        /* no distance here: HUD exit pill already carries it */
        label:"EXIT",dist:roadDistToExitNode(n),
        /* distance lives only in the HUD pill; the EXIT label stays
           in every state so the bearing is legible while seen too */
        noDist:true});
    });
    if(G.avenueAlert&&G.time<G.avenueAlert.until){
      var an=NODES[G.avenueAlert.node];
      markers.push({x:an.x,y:an.y,pri:1,size:15,shape:"diamond",
        color:"#f97316",label:"AHEAD",
        dist:Math.hypot(an.x-p.x,an.y-p.y)});
    }
    G.police.forEach(function(pol){
      var d=Math.hypot(pol.x-p.x,pol.y-p.y);
      var pAlpha=policeAlpha(pol);
      if(pAlpha<=0)return;
      var engaged=pol.eye>0.25||G.lkpActive||pol.seesNow;
      if(pol.seesNow&&pol.role!=="interceptor")
        markers.push({x:pol.x,y:pol.y,pri:1,size:16,color:"#ef4444",
          label:"CHASE",badge:"!",dist:d,alpha:pAlpha,iconOnly:true});
      else if(engaged&&(pol.role==="interceptor"||pol.interceptor))
        markers.push({x:pol.x,y:pol.y,pri:1,size:15,shape:"tick",
          color:"#f97316",label:"CUT-OFF",dist:d,alpha:pAlpha});
      else if(engaged&&pol.role==="flank")
        markers.push({x:pol.x,y:pol.y,pri:2,size:14,shape:"tick",
          color:"#c084fc",label:"FLANK",dist:d,alpha:pAlpha});
      else if(pol.seesNow)
        markers.push({x:pol.x,y:pol.y,pri:1,size:16,color:"#ef4444",
          label:"CHASE",badge:"!",dist:d,alpha:pAlpha,iconOnly:true});
      else if(pol.visible||pol.inSight)
        markers.push({x:pol.x,y:pol.y,pri:2,size:14,color:"#f59e0b",
          label:"FOLLOW",badge:"!",dist:d,alpha:pAlpha,iconOnly:true});
      else if(pol.mode==="search"||pol.mode==="investigate")
        markers.push({x:pol.x,y:pol.y,pri:2,size:14,color:"#f59e0b",
          label:"SEARCH",badge:"?",dist:d,alpha:pAlpha,iconOnly:true});
      else if(!G.seenNow&&!G.searching)
        markers.push({x:pol.x,y:pol.y,pri:4,size:12,color:"#a8bdd6",
          label:"POLICE",hollow:true,dist:d,alpha:pAlpha,iconOnly:true});
    });
    G.roadblocks.forEach(function(rb){
      if(rb.edge<0)return;var e=EDGES[rb.edge];
      var mx=(NODES[e.a].x+NODES[e.b].x)/2,my=(NODES[e.a].y+NODES[e.b].y)/2;
      var d=Math.hypot(mx-p.x,my-p.y);
      if(d<320)markers.push({x:mx,y:my,pri:3,size:13,color:"#f97316",
        label:"BLOCK",dist:d});
    });
    if((G.seenNow||G.searching)&&G.garages){
      var bg=null,bd2=1e18;
      G.garages.forEach(function(gr){
        if(G.time<gr.cdUntil)return;
        var d=Math.hypot(gr.x-p.x,gr.y-p.y);
        if(d<bd2){bd2=d;bg=gr;}
      });
      if(bg&&bd2<420)markers.push({x:bg.x,y:bg.y,pri:2,size:14,
        color:"#34d399",label:"P",dist:bd2}); /* P + distance */
    }
    drawEdgeMarkers(markers);
  }
  drawSeattleSightlines();
  /* R5 P1 bottom pill: fade/shrink/shift when police or exit sits
     under it (bottom centre), so it never covers gameplay */
  (function(){
    var bar=document.getElementById("queueBar");
    if(!bar||!G)return;
    var cover=false;
    /* R6 P1-3: zone = pill's full rendered width + a police sprite
       half-diagonal each side, pill band +- sprite height. The old
       fixed 178px/158px box let the car sit on the pill's edge. */
    var pillHalf=Math.min(W/2,(bar.offsetWidth||240)/2)+40;
    var check=function(x,y){
      var sp=toScreen(x,y);
      if(sp[1]>H-112&&sp[1]<H+44&&Math.abs(sp[0]-W/2)<pillHalf)
        cover=true;
    };
    G.police.forEach(function(pol){check(pol.x,pol.y);});
    G.exits.forEach(function(n){check(NODES[n].x,NODES[n].y);});
    if(bar.classList.contains("yield")!==cover)
      bar.classList.toggle("yield",cover);
  })();
  /* graphics post pass (07b): peripheral motion streaks + film
     grain; DOM HUD untouched, centre readability untouched */
  if(typeof gfxPostPass==="function")gfxPostPass(performance.now());
  /* Speed dial deleted (HUD subtraction): speed reads from road
     motion, streaks and engine audio; SURGE popup still fires. */
}

/* ---- render loop ---- */
var lastT=performance.now();
/* fps/frame-time instrument: ring of last 240 frame intervals +
   update/draw cost, read via __SLIPLINE__.perf for evidence. */
var perfRing=[],perfDrawMs=0,perfUpdateMs=0,perfFrames=0;
/* Top-view map info/validation (ASSETS section 15): LOD bands,
   shoreline curvature + clearance from Alaskan Way nodes, canvas
   budget. Pure reads; safe before any bake finishes. */
function topviewInfo(){
  var shore=[];
  for(var y=-700;y<=820;y+=76)
    shore.push({y:y,x:Math.round(seaShoreX(y)*10)/10});
  /* curvature: max deviation of the spline from its chord over the
     downtown reach (straight diagonal would read ~0) */
  var y0=-260,y1=330,x0=seaShoreX(y0),x1=seaShoreX(y1),maxDev=0;
  for(var yy=y0;yy<=y1;yy+=15){
    var chord=x0+(x1-x0)*(yy-y0)/(y1-y0);
    maxDev=Math.max(maxDev,Math.abs(seaShoreX(yy)-chord));
  }
  var clearance=null;
  if(typeof EDGES!=="undefined"&&typeof NODES!=="undefined"){
    EDGES.forEach(function(e){
      if(!/Alaskan Way/.test(e.name||""))return;
      [e.a,e.b].forEach(function(ni){
        var n=NODES[ni],c=n.x-seaShoreX(n.y);
        if(clearance===null||c<clearance)clearance=c;
      });
    });
  }
  return {backdropReady:!!seaBackdrop,
    backdropBake:bakeSnapshot(seaBakeStats),
    lod:{city:topviewLod(0.22),district:topviewLod(0.65),
      street:topviewLod(1.4),gameplay:topviewLod(2.813)},
    shore:shore,shoreCurvatureM:Math.round(maxDev*10)/10,
    alaskanClearanceM:clearance===null?null:
      Math.round(clearance*10)/10,
    canvas:canvasBreakdownMB(),
    backdropK:seaBackdrop?seaBackdrop.k:0.46,
    estimatedBackdropMB:Math.round(
      Math.ceil(3250*0.46)*Math.ceil(4900*0.46)*4/104857.6)/10};
}
function perfStats(){
  var a=perfRing.slice().sort(function(u,v){return u-v;});
  function q(f){return a.length?Math.round(a[Math.min(a.length-1,
    Math.floor(f*a.length))]*10)/10:null;}
  var avg=a.length?a.reduce(function(x,y){return x+y;},0)/a.length:0;
  return {frames:perfFrames,fps:avg?Math.round(10000/avg)/10:null,
    frameMsAvg:Math.round(avg*10)/10,frameMsP50:q(0.5),
    frameMsP95:q(0.95),frameMsMax:q(1),
    drawMsAvg:perfFrames?Math.round(perfDrawMs/perfFrames*100)/100:null,
    updateMsAvg:perfFrames?Math.round(perfUpdateMs/perfFrames*100)/100:null,
    bake:{city:bakeStats.city,slices:bakeStats.slices,
      maxSliceMs:Math.round(Math.max(bakeStats.maxSliceMs,
        seaBakeStats.maxSliceMs)*10)/10,
      maxSliceLabel:(seaBakeStats.maxSliceMs>bakeStats.maxSliceMs?
        "backdrop:"+seaBakeStats.maxSliceLabel:
        bakeStats.maxSliceLabel)||null,
      detailMaxSliceMs:Math.round(bakeStats.maxSliceMs*10)/10,
      detail:bakeSnapshot(bakeStats),
      backdrop:Object.assign(bakeSnapshot(seaBakeStats),
        {ready:!!seaBackdrop}),
      totalMs:Math.round(bakeStats.totalMs),
      wallMs:Math.round(bakeStats.wallMs),done:bakeStats.done,
      canvas:canvasBreakdownMB(),
      canvasMB:canvasBreakdownMB().totalMB,
      freedMB:bakeStats.freedMB||0,
      switches:bakeStats.switches||0,
      detailCity:detailCache?detailCache.key:null},
    composite:{vectorFallbacks:compVectorFallbacks,
      staleBlits:compStaleBlits,
      fallbacksLastFrame:compVectorFallbacks-compFallbacksLastFrame,
      staleLastFrame:compStaleBlits-compStaleLastFrame,
      compPx:detailCache?detailCache.compPx||0:0,
      compCount:detailCache?detailCache.compCount||0:0},
    load:typeof loadStats!=="undefined"?loadStats:null,
    extrude:detailCache?detailCache.extrudeStats:null};
}
function frame(now){
  var rawDt=now-lastT;
  if(rawDt>0&&rawDt<1000){perfRing.push(rawDt);
    if(perfRing.length>240)perfRing.shift();}
  var dt=Math.max(0,Math.min(0.05,rawDt/1000));lastT=now;
  /* Homepage Start (menu -> playing) in Seattle triggers the zoom
     intro. Retry/next/pause-restart never retrigger it. */
  var menuEl=document.getElementById("menu");
  var menuOn=!!(menuEl&&menuEl.classList.contains("on"));
  if(wasMenuOn&&!menuOn&&G&&G.phase==="playing"&&!introZoom&&
     !reduceMotion&&currentMap&&currentMap.introZoom&&
     location.search.indexOf("nointro")<0)
    beginIntroZoom();
  wasMenuOn=menuOn;
  if(introZoom){
    stepIntroZoom(now); /* sim frozen: no time, no detection */
  }else{
    /* Ease the world rotation through turns: fast enough to keep the
       junction readable, never a snap. */
    var targetPhi=(G&&G.player)?G.player.heading-Math.PI/2:0;
    /* exponential ease + angular rate cap: a U-turn heading flip
       swings the world at a steady readable rate, never a snap */
    var phiStep=angDiff(targetPhi,camPhi)*Math.min(1,dt*3.6);
    var phiCap=2.6*dt;
    camPhi+=Math.max(-phiCap,Math.min(phiCap,phiStep));
    if(Math.abs(angDiff(targetPhi,camPhi))<0.0005)camPhi=targetPhi;
    var pu0=performance.now();update(dt);
    perfUpdateMs+=performance.now()-pu0;
  }
  var pd0=performance.now();draw();
  perfDrawMs+=performance.now()-pd0;perfFrames++;
  updateAudio();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

