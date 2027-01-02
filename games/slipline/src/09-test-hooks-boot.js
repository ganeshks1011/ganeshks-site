"use strict";
/* =====================================================================
   MODULE 8 · TEST HOOKS + BOOT — headless sim, validator, URL params
   ===================================================================== */
window.__SLIPLINE__={
  get state(){
    if(!G)return {phase:"menu",level:continueLevel(),unlocked:save.unlocked,mapId:currentMap?currentMap.id:null,themeId:currentTheme?currentTheme.id:null};
    return {
      phase:G.phase,level:G.level,policeCount:G.police.length,
      playerNode:G.player.to,playerFrom:G.player.from,
      playerPos:{x:Math.round(G.player.x),y:Math.round(G.player.y)},
      playerSpeed:Math.round(G.player.speed*10)/10,
      playerHeading:G.player.heading,
      street:EDGES[G.player.edge].name,
      seen:G.seenNow,searching:G.searching,threatState:G.threatState||null,
      coneStates:G.police.map(function(pol){return pol.seesNow?"chase":
        (pol.visible||pol.inSight)?"follow":"patrol";}),
      meterLabel:document.getElementById("bustedLabel").textContent,
      introOn:document.getElementById("introCard").classList.contains("on")||
        document.getElementById("swipeIntro").classList.contains("on"),
      detection:Math.round((G.detection||0)*100)/100,
      exitRoadDist:Math.round(roadDistToExit()),
      queueChip:document.getElementById("queueChip").textContent,
      status:G.statusLabel||"CLEAR",
      busted:Math.round(G.busted*100)/100,
      bustCause:G.bustCause,bustCops:G.bustCops,exitLocked:!!G.exitLocked,
      escaped:G.phase==="escaped",queue:G.queueDir,
      autoplay:!!G.autoplay,junctions:G.junctions,autoQueuedNode:G.autoQueuedNode,autoHide:!!G.autoHide,
      spottedTime:Math.round(G.spottedTime*10)/10,
      exitLockLoops:G.exitLockLoops,uTurns:G.uTurns,
      exits:G.exits.slice(),time:Math.round(G.time*10)/10,
      score:G.score,closeCalls:G.closeCalls,spotted:G.spotted,
      driftScore:G.driftScore||0,nearMisses:G.nearMisses||0,
      threading:G.threading||0,threadScore:G.threadScore||0,
      bumpGrace:Math.round(Math.max(0,(G.bumpGraceUntil||0)-G.time)*100)/100,
      assisted:!!G.assisted,phaseLabel:G.phaseLabel,encounter:G.encounter,
      encounters:G.encounters||0,encounterEpisodes:G.encounterEpisodes||0,lostGuidance:!!G.lostGuidance,
      peakBusted:Math.round((G.peakBusted||0)*100)/100,
      firstEncounterAt:G.firstEncounterAt,firstPressureAt:G.firstPressureAt,feints:G.feints||0,
      challenge:G.challenge||null,ghost:!!G.ghostTrace,
      ghostPos:G.ghostPos||null,
      popups:(G.popups||[]).length,rating:G.result?G.result.rating:null,
      scoreParts:G.scoreParts||null,garageTaught:!!G.garageTaught,
      firstEverSeenAt:G.firstEverSeenAt,garages:(G.garages||[]).length,
      garageUses:G.garageUses||0,lateSwipes:G.lateSwipes||0,
      roadClass:EDGES[G.player.edge].roadClass,
      heat:G.heat,refinds:G.refinds,straightStreak:G.straightStreak,
      policeMode:policePolicyName,policeUturns:G.policeUturns||0,
      chaseCopSec:Math.round((G.chaseCopSec||0)*10)/10,
      seenCopSec:Math.round((G.seenCopSec||0)*10)/10,
      result:G.result?{escaped:G.result.escaped,autoplay:G.result.autoplay}:null,
      avenueResponses:G.avenueResponses,
      avenueAlert:G.avenueAlert?{node:G.avenueAlert.node,
        street:G.avenueAlert.street}:null,
      lkp:G.lkp?{x:Math.round(G.lkp.x),y:Math.round(G.lkp.y),age:Math.round((G.time-G.lkpAt)*10)/10}:null,
      police:G.police.map(function(pol){return {
        x:Math.round(pol.x),y:Math.round(pol.y),mode:pol.mode,role:pol.role,
        eye:Math.round(pol.eye*100)/100,interceptor:pol.interceptor,
        avenueTarget:pol.avenueTarget,
        dist:Math.round(Math.hypot(pol.x-G.player.x,pol.y-G.player.y))};})
    };
  },
  startLevel:startLevel,
  queueSwipe:queueSwipe,
  setAutoplay:setAutoplay,
  validateTheme:validateTheme,
  importMap:importMapObject,
  setCity:setCity,
  defaultCityForTimezone:defaultCityForTimezone,
  nearestCityId:nearestCityId,requestNearMe:requestNearMe,
  get cityWhy(){return cityWhy;},
  forceScenario:forceScenario,
  directionMatrix:directionMatrix,
  alternateMatrix:alternateMatrix,
  sirenRadius:SIREN_RADIUS,
  policeVisibility:function(){return G?G.police.map(function(pol){
    return {dist:Math.round(Math.hypot(pol.x-G.player.x,pol.y-G.player.y)),
      alpha:Math.round(policeAlpha(pol)*100)/100,mode:pol.mode,
      gain:Math.round(sirenGainFor(pol)*10000)/10000};}):[];},
  get themeId(){return currentTheme?currentTheme.id:null;},
  get audioState(){return {muted:muted,gestured:userGestured,
    ctx:AC?AC.state:"none",engine:lastEngineParams,
    engineParamsFor:function(speed,accel,turnRate,duck){
      return engineParams(speed,accel||0,turnRate||0,!!duck,
        currentTheme&&currentTheme.engine);},
    sirenGains:sirenVoices.map(function(v){return Math.round(v.gain.gain.value*1000)/1000;}),
    rain:engineNodes&&engineNodes.rainBody?
      {body:Math.round(engineNodes.rainBody.gain.gain.value*10000)/10000,
       patter:Math.round(engineNodes.rainPatter.gain.gain.value*10000)/10000}
      :null};},
  get policePolicy(){return policePolicyName;},
  get feel(){return G?{slip:Math.round((G.player.slip||0)*1000)/1000,
    zoom:Math.round(camZoom*1000)/1000,smoke:feel.smoke.length,
    skids:feel.skids.length,speedKmh:Math.round(G.player.speed*3.6),
    pitch:Math.round((G.player.feelPitch||0)*1000)/1000,
    combo:feel.combo,surge:Math.round(feel.surge*100)/100,
    arc:Math.round(Math.hypot(feel.arcX,feel.arcY)*100)/100,
    reduceMotion:reduceMotion}:null;},
  setModelWeights:function(w){MODEL_WEIGHTS=validModelWeights(w)?w:null;return !!MODEL_WEIGHTS;},
  get defaultPoliceMode(){return DEFAULT_POLICE_MODE;},
  perceptionSample:function(){
    if(!G||!G.police.length)return null;
    var pol=G.police[0];
    return buildPerception(pol,pol.to,pol.from,policeTargetNode(pol));
  },
  simulate:simulate,
  get perf(){return perfStats();},
  get graphics(){return typeof gfxStats==="function"?gfxStats():null;},
  get levels(){return LEVELS.map(function(L){return {
    level:L.index+1,police:L.police,boss:!!L.boss,
    reactionSec:L.reactionSec,coneRange:L.coneRange,
    mistakeRate:L.mistakeRate,headline:L.headline||null};});},
  get levelsInfo(){return LEVELS.slice(0,5).map(function(L){return {
    level:L.index+1,police:L.police,par:L.par,corridorDist:L.corridorDist,
    pressureNorm:Math.round((L.pressureNorm||1)*100)/100,
    bustRateMult:L.bustRateMult,singleCopFillCap:L.singleCopFillCap,
    bustDrainMult:L.bustDrainMult,encounterDist:L.encounterDist};});},
  simulateMap:simulateMap,
  validateMap:validateMap,validateAllMaps:validateAllMaps,
  loadMap:loadMap,
  loadMapById:loadMapById,
  registry:MAP_REGISTRY.map(function(m){return {id:m.id,name:m.name,shortLabel:m.shortLabel,themeId:m.themeId,saveKey:m.saveKey||('slipline-'+m.id)};}),
  get mapId(){return currentMap?currentMap.id:null;},
  get view(){var sc=viewScale();return {w:W,h:H,scale:Math.round(sc*1000)/1000,
    anchorY:anchorY(),carScreenY:G?Math.round(toScreen(G.player.x,G.player.y)[1]):null,
    forwardM:Math.round((H/2)/sc),behindM:Math.round((H/2)/sc),
    padPresent:!!document.getElementById("pad"),isTouch:IS_TOUCH,
    swipeIntro:document.getElementById("swipeIntro").classList.contains("on"),
    hudBarRight:Math.round(document.getElementById("hudBar").getBoundingClientRect().right)};},
  showSwipeIntro:showSwipeIntro,
  shareSlipText:shareSlipText,shareSlip:shareSlip,
  nextDailyStreak:nextDailyStreak,renderMenuMeta:renderMenuMeta,
  dailyChallenge:dailyChallenge,startDaily:startDaily,
  cityOrder:function(){return cityOrder().map(function(m){return m.id;});},
  cityLevelFor:function(id){
    var m=MAP_REGISTRY.filter(function(x){return x.id===id;})[0];
    return m?cityLevelFor(m):null;},
  continueLevel:continueLevel,openCitySheet:openCitySheet,
  installState:function(){return {standalone:isStandalone(),
    ios:isIOS(),promptReady:!!deferredInstallPrompt};},
  /* Scripted-manual driver for evidence video: planner suggests a
     bearing, harness queues it as a swipe (AUTO stays off). */
  suggestTurn:function(){
    if(!G)return null;
    var was=G.autoplay,wasAuto=autoMode;
    G.autoplay=true;G.autoNextPlan=0;autoPlan();
    var q=G.queueDir;G.autoplay=was;autoMode=wasAuto;
    return q;
  },
  step:function(dt){update(dt||1/30);},
  /* Evidence view control: freeze sim, set camera heading/centre,
     redraw. Heading-sweep frames prove world-locked extrusion. */
  setView:function(v){
    if(G)G.phase="paused";
    if(v&&typeof v.phi==="number")camPhi=v.phi;
    if(v&&typeof v.x==="number"){cam.x=v.x;cam.y=v.y;}
    if(v&&typeof v.zoom==="number")camZoom=v.zoom;
    draw();if(G)updateHUD();
    return {phi:camPhi,x:Math.round(cam.x),y:Math.round(cam.y),zoom:camZoom};
  },
  playerHeading:function(){return G?G.player.heading:null;},
  drawFrame:function(nowMs){updateFeel(nowMs||performance.now());draw();if(G)updateHUD();},
  /* Vehicle fleet evidence: registry keys/validation + the exact
     drawCar/modelStyle the game uses, for contact-sheet capture. */
  /* Seattle street furniture evidence: registry + placement counts +
     the exact sign painters the game uses, for contact-sheet capture. */
  topview:function(){return topviewInfo();},
  /* Toronto template-city assets: backdrop bake + validator. */
  get toronto(){return typeof torontoInfo==="function"?
    torontoInfo():null;},
  /* Mumbai assets: backdrop bake + validator. */
  get mumbai(){return typeof mumbaiInfo==="function"?
    mumbaiInfo():null;},
  /* Delhi assets: backdrop bake + validator. */
  get delhi(){return typeof delhiInfo==="function"?
    delhiInfo():null;},
  /* Bengaluru assets: backdrop bake + validator. */
  get bengaluru(){return typeof bengaluruInfo==="function"?
    bengaluruInfo():null;},
  /* Chennai assets: backdrop bake + validator. */
  get chennai(){return typeof chennaiInfo==="function"?
    chennaiInfo():null;},
  /* Las Vegas assets: backdrop bake + validator. */
  get lasvegas(){return typeof lasVegasInfo==="function"?
    lasVegasInfo():null;},
  get london(){return typeof londonInfo==="function"?
    londonInfo():null;},
  get newyork(){return typeof newYorkInfo==="function"?
    newYorkInfo():null;},
  get tokyo(){return typeof tokyoInfo==="function"?
    tokyoInfo():null;},
  get paris(){return typeof parisInfo==="function"?
    parisInfo():null;},
  get sydney(){return typeof sydneyInfo==="function"?sydneyInfo():null;},
  get dubai(){return typeof dubaiInfo==="function"?dubaiInfo():null;},
  get pondicherry(){return typeof pondicherryInfo==="function"?pondicherryInfo():null;},
  /* Seattle rain: weather state, seeded auto, caps/counts, the
     exact sample painter the contact sheet uses. */
  rain:{kinds:RAIN_SAMPLES.map(function(r){return r.id;}),
    label:function(id){var r=RAIN_SAMPLES.filter(function(x){
      return x.id===id;})[0];return r?r.label:id;},
    get state(){return rainState();},
    setMode:setRainMode,cycle:cycleRainMode,
    autoFor:autoRainFor,primeSpray:primeRainSpray,
    audioGain:rainAudioGainFor,
    drawSample:function(id,opt){return drawRainSample(id,opt);}},
  /* Seattle building archetypes: registry + assignment counts +
     the exact painter the game uses, for contact-sheet capture. */
  buildings:{keys:BUILDING_ARCHETYPES.map(function(a){return a.id;}),
    label:function(id){var a=ARCHETYPE_BY_ID[id];
      return a?a.label:id;},
    validate:function(){return validateBuildingArchetypes();},
    assign:function(inp){return assignBuildingArchetype(inp).id;},
    drawSample:function(id,opt){return drawArchetypeSample(id,opt);}},
  streetFurniture:{keys:Object.keys(SIGN_REGISTRY),
    validate:function(){return validateStreetFurniture();},
    signalState:signalStateAt,
    drawSign:function(kind,opt){
      var reg=SIGN_REGISTRY[kind];if(!reg)return false;
      reg.paint((opt&&opt.u)||2.2,opt||{});return true;}},
  vehicles:{keys:Object.keys(MODEL_REGISTRY),
    validate:function(){return validateModelRegistry();},
    style:function(k){return modelStyle(k);},
    model:function(k){var m=resolveModel({model:k},false);
      return {key:m.key,len:m.len,wid:m.wid,heightM:m.heightM,
        head:m.head,detail:m.detail||null,cab:m.cab,ws:m.ws,rg:m.rg,
        bodyH:m.bodyH,cabH:m.cabH};},
    plaque:function(k,sc){var m=resolveModel({model:k},false);
      var L=ROAD_CAR.carLen*(sc||2.813)*m.len,
        Wd=ROAD_CAR.carWid*(sc||2.813)*m.wid;
      var cabW=Wd*m.cab[2],
        roofL=Math.max(L*0.10,L*m.cab[1]-L*(m.ws+m.rg));
      var pd=roofPlaqueDims(m,L,Wd,cabW,roofL);
      return {len:Math.round(pd.len*10)/10,wid:Math.round(pd.wid*10)/10,
        roofPanelW:Math.round(pd.roofPanelW*10)/10,
        roofL:Math.round(roofL*10)/10,bodyW:Math.round(Wd*10)/10};},
    beamAlpha:beamAlpha,
    tyre:function(k,sc){var m=resolveModel({model:k},false);
      var L=ROAD_CAR.carLen*(sc||2.813)*m.len,
        Wd=ROAD_CAR.carWid*(sc||2.813)*m.wid;
      var d=tyreDims(m,L,Wd);
      return {thick:Math.round(d.thick*10)/10,
        len:Math.round(d.len*10)/10,out:Math.round(d.out*10)/10,
        proud:Math.round(d.proud*10)/10,narrow:d.narrow,
        bodyW:Math.round(Wd*10)/10};},
    ambientPaint:function(){return AMBIENT_PAINT.map(function(p){
      return p.body;});},
    draw:function(key,x,y,heading,sc,opts){
      var isPol=key.indexOf("police")===0;
      var style=modelStyle(key);
      if(isPol&&currentTheme&&key==="policeSuv"&&
         currentTheme.id==="seattle")style=currentTheme.police;
      drawCar(x,y,heading,sc,style,isPol,false,
        isPol?"chase":null,(opts&&opts.mode)||"body",
        Object.assign({laneOff:0,ambient:!isPol},opts||{}));
    },
    ambient:function(){return ambientTrafficState();}},
  contact:{trafficContact:trafficContact,
    applyTrafficContact:applyTrafficContact,
    shuntOutcome:shuntOutcome,applyShunt:applyShunt,
    bodiesContact:bodiesContact,bodyDims:bodyDims,
    policePassShift:policePassShift,
    policeSeparation:policeSeparation,
    drawOrder:function(){return policeDrawOrder().map(function(pol){
      return pol._stableId;});},
    ambientCars:function(){return ambientCars;},
    game:function(){return G;}}
};
(function(){
  var q=new URLSearchParams(location.search);
  if(q.get("map")){try{loadMapById(q.get("map"));}catch(e){console.error(e);}}
  var lv=parseInt(q.get("level")||"",10);
  if(lv>=1&&lv<=LEVELS.length)selectedLevel=lv;
  var seedParam=q.get("seed");
  if(seedParam!==null&&seedParam!==""&&isFinite(+seedParam))
    selectedSeed=+seedParam>>>0;
  renderMenuMeta();
  if(q.get("autoplay")==="1")autoMode=true;
  if(q.get("rainSeed"))RAIN.seedOverride=q.get("rainSeed");
  if(q.get("rain"))setRainMode(q.get("rain"),
    {snap:true,persist:false});
  renderCityButtons();updateAutoUI();
  if(q.get("autostart")==="1")startLevel(continueLevel());
  if(q.get("scenario")){
    if(!G)startLevel(continueLevel());
    setTimeout(function(){forceScenario(q.get("scenario"));},650);
  }
})();
