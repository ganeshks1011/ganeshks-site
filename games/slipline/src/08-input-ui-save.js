"use strict";
/* =====================================================================
   MODULE 7 · INPUT + UI + SAVE — swipe/keys/buttons/menus
   ===================================================================== */
var touchStart=null;
canvas.addEventListener("touchstart",function(e){
  e.preventDefault();
  var t=e.changedTouches[0];
  /* System gesture zones (screen edges / home bar): not game input. */
  if(t.clientX<18||t.clientX>window.innerWidth-18||
     t.clientY>window.innerHeight-26){touchStart=null;return;}
  touchStart={x:t.clientX,y:t.clientY};
},{passive:false});
canvas.addEventListener("touchmove",function(e){e.preventDefault();},{passive:false});
canvas.addEventListener("touchend",function(e){
  e.preventDefault();
  if(!touchStart)return;
  var t=e.changedTouches[0];
  var dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;
  touchStart=null;
  if(typeof introZoom!=="undefined"&&introZoom)return; /* no skip */
  if(Math.hypot(dx,dy)<24){dismissSwipeIntro();return;}
  queueSwipe(Math.atan2(-dy,dx));
},{passive:false});
var mouseStart=null;
canvas.addEventListener("mousedown",function(e){mouseStart={x:e.clientX,y:e.clientY};});
canvas.addEventListener("mouseup",function(e){
  if(!mouseStart)return;
  var dx=e.clientX-mouseStart.x,dy=e.clientY-mouseStart.y;mouseStart=null;
  if(typeof introZoom!=="undefined"&&introZoom)return; /* no skip */
  if(Math.hypot(dx,dy)<24){dismissSwipeIntro();return;}
  queueSwipe(Math.atan2(-dy,dx));
});
/* No arrow pad on any screen: swipe (touch/mouse drag) is the touch
   control, keyboard below is the desktop control. */
/* Keyboard: relative to the car, like swipe (up straight,
   left/right turn, down U-turn). Q/E and ,/. queue a relative
   left/right turn. Key repeat is ignored so holding a key cannot
   spam U-turns; a fresh press replaces the queue, which persists
   until the junction. */
function handleKey(e){
  if(typeof introZoom!=="undefined"&&introZoom)return false; /* no skip */
  var k=e.key;
  var dirs={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",
            a:"left",d:"right",w:"up",s:"down",
            A:"left",D:"right",W:"up",S:"down"};
  if(dirs[k]){
    e.preventDefault();
    if(!e.repeat)queueSwipe(dirs[k]);
    return true;
  }
  if(k==="q"||k==="Q"||k===","){
    e.preventDefault();
    if(!e.repeat)queueSwipe({relative:Math.PI/2});
    return true;
  }
  if(k==="e"||k==="E"||k==="."){
    e.preventDefault();
    if(!e.repeat)queueSwipe({relative:-Math.PI/2});
    return true;
  }
  if((k==="r"||k==="R"||k==="Enter")&&G&&(G.phase==="escaped"||G.phase==="busted")){
    e.preventDefault();startLevel(G.level);return true;
  }
  if(k===" "||k==="Escape"){
    /* Space must never re-trigger a focused Start/toggle button. */
    if(G&&(G.phase==="playing"||G.phase==="paused")){
      e.preventDefault();
      if(!e.repeat)togglePause();
      return true;
    }
    if(k==="Escape"&&G&&G.phase==="paused"){e.preventDefault();togglePause();return true;}
  }
  return false;
}
window.addEventListener("keydown",handleKey);
/* After any button activation, drop focus so Space/Enter/arrows drive
   the game, not the last-clicked menu control. */
document.addEventListener("click",function(e){
  var t=e.target;
  if(t&&t.tagName==="BUTTON"&&t.blur)t.blur();
});

/* ---- Map selector: the ONLY selection on the homepage. Picking a
   city picks its map, player car, police cars, siren and neon palette
   together (map.themeId). Progression is internal: Start continues at
   the player's current unlocked chase for that map; the homepage
   never shows levels. selectedLevel is a test/URL override only. ---- */
var selectedLevel=null;
function continueLevel(){
  if(selectedLevel)return Math.min(selectedLevel,LEVELS.length);
  var unlocked=Math.max(1,Math.min(save.unlocked||1,LEVELS.length));
  /* remembered level for this city, clamped to its unlocks */
  return Math.max(1,Math.min(unlocked,save.lastLevel||unlocked));
}
/* ---- menu meta: progress + daily challenge/streak (visible retention) ----
   The daily seed already drives every chase (dailySeedFor in 06);
   this only surfaces it. Streak counts manual escapes on consecutive
   local days; AUTO/sim runs never touch it (same rule as records). */
function dailyDateKey(d){
  return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+
    ("0"+d.getDate()).slice(-2);
}
function readDaily(){
  try{var s=JSON.parse(localStorage.getItem("slipline-daily")||"null");
    if(s&&typeof s.streak==="number")return s;}catch(e){}
  return {last:"",streak:0};
}
function nextDailyStreak(prev,today,yesterday){
  if(!prev||!prev.last)return 1;
  if(prev.last===today)return Math.max(1,prev.streak||1);
  if(prev.last===yesterday)return (prev.streak||0)+1;
  return 1;
}
function recordDailyEscape(){
  var now=new Date(),today=dailyDateKey(now);
  var y=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1);
  var prev=readDaily();
  var next={last:today,streak:nextDailyStreak(prev,today,dailyDateKey(y))};
  try{localStorage.setItem("slipline-daily",JSON.stringify(next));}catch(e){}
  return next;
}
function renderMenuMeta(){
  if(!currentMap||!LEVELS.length)return;
  var level=continueLevel(),cleared=Math.max(0,Math.min(100,
    (save.unlocked||1)-1));
  var startBtn=document.getElementById("startBtn");
  if(startBtn)startBtn.textContent=(cleared||level>1?"Continue ":"Start ")+
    (currentMap.shortLabel||currentMap.name)+" L"+level;
  var rowText=document.getElementById("mapRowText"),
      rowProg=document.getElementById("mapRowProg");
  if(rowText)rowText.textContent=currentMap.shortLabel||currentMap.name;
  if(rowProg)rowProg.textContent="L"+level+
    (cleared?" \u00b7 "+cleared+"/100":"");
  var sub=document.getElementById("startSub");
  if(sub){
    var ghost=(save.ghost&&save.ghost[level])||null;
    sub.textContent=ghost?
      "Ghost: your best L"+level+" escape ("+fmtTime(ghost.time)+") races you":"";
  }
  var chip=document.getElementById("dailyChip");
  if(chip){
    var d=dailyChallenge(),rec=readDaily(),
        done=rec.last===dailyDateKey(new Date());
    chip.textContent="\u2605 Daily \u00b7 "+d.mapName+" L"+d.level+
      (done?" \u00b7 escaped today":"")+
      (rec.streak>0?" \u00b7 streak "+rec.streak+
        (rec.streak===1?" day":" days"):"");
  }
  renderInstallBtn();
}
/* ---- share slip: Web Share, clipboard fallback, challenge code ---- */
function shareSlipText(r){
  r=r||(G?{escaped:G.phase==="escaped",level:G.level,
    rating:G.result?G.result.rating:null,score:G.score,time:G.time,
    challenge:G.challenge,mapId:currentMap?currentMap.id:"",
    seed:G.seedUsed,mapName:currentMap?currentMap.name:""}:null);
  if(!r)return "";
  var url="https://ganeshks.com/games/slipline/?map="+
    encodeURIComponent(r.mapId)+"&level="+r.level+
    (r.seed!==undefined&&r.seed!==null?"&seed="+r.seed:"");
  var head=r.escaped?"Escaped":"Busted";
  return "Slipline \u2014 "+head+" "+r.mapName+" L"+r.level+
    (r.escaped&&r.rating?" \u00b7 grade "+r.rating:"")+
    " \u00b7 "+r.score+" pts \u00b7 "+fmtTime(r.time)+
    "\nChallenge "+(r.challenge||"")+"\nBeat my slip: "+url;
}
function shareSlip(){
  var text=shareSlipText();if(!text)return false;
  var btn=document.getElementById("shareBtn");
  function done(msg){
    if(btn){btn.textContent=msg;
      setTimeout(function(){btn.textContent="Share";},1800);}
    toast(msg==="Copied"?"Slip copied \u2014 paste it anywhere":msg,1800,true);
  }
  if(typeof navigator!=="undefined"&&navigator.share){
    navigator.share({title:"Slipline slip",text:text}).then(
      function(){done("Shared");},
      function(e){if(!e||e.name!=="AbortError")copySlip(text,done);});
    return true;
  }
  return copySlip(text,done);
}
function copySlip(text,done){
  if(typeof navigator!=="undefined"&&navigator.clipboard&&
     navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(
      function(){done("Copied");},function(){done(text);});
    return true;
  }
  try{
    var ta=document.createElement("textarea");ta.value=text;
    document.body.appendChild(ta);ta.select();
    document.execCommand("copy");document.body.removeChild(ta);
    done("Copied");return true;
  }catch(e){done(text);return false;}
}


/* Homepage preview: the exact player car for the selected city,
   drawn by the same drawCar used in game (body pass only). */
function renderCarPreview(){
  var c=document.getElementById("carPreviewCanvas"),
      name=document.getElementById("carPreviewName");
  if(!c||!currentTheme||!currentTheme.player)return;
  name.textContent=currentTheme.player.name||"";
  var saved={ctx:ctx,W:W,H:H,camX:cam.x,camY:cam.y,camPhi:camPhi};
  try{
    ctx=c.getContext("2d");W=c.width;H=c.height;cam.x=0;cam.y=0;
    camPhi=-Math.PI/2;
    ctx.clearRect(0,0,W,H);
    drawCar(0,0,0,currentTheme.player.model==="supercar"?5.9:7.4,
      currentTheme.player,false,false,null,"body",{laneOff:0});
  }finally{
    ctx=saved.ctx;W=saved.W;H=saved.H;cam.x=saved.camX;cam.y=saved.camY;
    camPhi=saved.camPhi;
  }
}
/* ---- default city by location (lightweight, local only) ----
   Saved explicit choice always wins and is never overridden.
   First visit: timezone + locale region pick the nearest game
   city, no permission prompt. "Near me" asks geolocation only
   on tap; the result is stored locally, never sent anywhere,
   and denial falls back silently to the current selection. */
var CITY_CENTRES={
 "seattle-downtown":[47.6062,-122.3321],"toronto-downtown":[43.6532,-79.3832],
 "mumbai-fort":[19.076,72.8777],"delhi-cp":[28.6139,77.209],
 "bengaluru-mg":[12.9716,77.5946],"chennai-anna-salai":[13.0827,80.2707],
 "pondicherry-white-town":[11.934,79.83],"london-mayfair":[51.5074,-0.1278],
 "nyc-midtown":[40.7128,-74.006],"tokyo-ginza":[35.6717,139.7650],
 "paris-marais":[48.8566,2.3522],"sydney-cbd":[-33.8688,151.2093],
 "las-vegas-strip":[36.1699,-115.1398],"dubai-business-bay":[25.2048,55.2708]};
var TZ_CITY={
 "America/Los_Angeles":"seattle-downtown","America/Vancouver":"seattle-downtown",
 "America/Tijuana":"seattle-downtown","America/Anchorage":"seattle-downtown",
 "America/Toronto":"toronto-downtown","America/Montreal":"toronto-downtown",
 "America/Chicago":"toronto-downtown","America/Winnipeg":"toronto-downtown",
 "America/New_York":"nyc-midtown","America/Detroit":"nyc-midtown",
 "America/Las_Vegas":"las-vegas-strip","America/Phoenix":"las-vegas-strip",
 "America/Denver":"las-vegas-strip","America/Boise":"las-vegas-strip",
 "America/Mexico_City":"las-vegas-strip",
 "Asia/Kolkata":"mumbai-fort","Asia/Calcutta":"mumbai-fort",
 "Europe/London":"london-mayfair","Europe/Dublin":"london-mayfair",
 "Europe/Paris":"paris-marais","Europe/Berlin":"paris-marais",
 "Europe/Madrid":"paris-marais","Europe/Rome":"paris-marais",
 "Europe/Amsterdam":"paris-marais","Europe/Brussels":"paris-marais",
 "Asia/Tokyo":"tokyo-ginza","Asia/Osaka":"tokyo-ginza",
 "Australia/Sydney":"sydney-cbd","Australia/Melbourne":"sydney-cbd",
 "Australia/Brisbane":"sydney-cbd","Asia/Dubai":"dubai-business-bay"};
var REGION_CITY={GB:"london-mayfair",IE:"london-mayfair",FR:"paris-marais",
 JP:"tokyo-ginza",AU:"sydney-cbd",AE:"dubai-business-bay",
 CA:"toronto-downtown",IN:"mumbai-fort"};
function defaultCityForTimezone(tz,locale){
  if(tz&&TZ_CITY[tz])return TZ_CITY[tz];
  var region=locale?String(locale).split(/[-_]/)[1]:null;
  if(region&&REGION_CITY[region.toUpperCase()])
    return REGION_CITY[region.toUpperCase()];
  return MAP_REGISTRY[0].id;
}
function nearestCityId(lat,lon){
  var best=null,bestD=1e18;
  MAP_REGISTRY.forEach(function(m){
    var c=CITY_CENTRES[m.id];if(!c)return;
    var p=Math.PI/180,dLat=(lat-c[0])*p,dLon=(lon-c[1])*p;
    var a=Math.sin(dLat/2)*Math.sin(dLat/2)+
      Math.cos(lat*p)*Math.cos(c[0]*p)*Math.sin(dLon/2)*Math.sin(dLon/2);
    var d=2*6371*Math.asin(Math.sqrt(a));
    if(d<bestD){bestD=d;best=m.id;}
  });
  return best;
}
var cityWhy="";
function renderCityWhy(){
  var el=document.getElementById("cityWhy");
  if(el)el.textContent=cityWhy;
}
function requestNearMe(geo){
  geo=geo||(typeof navigator!=="undefined"&&navigator.geolocation);
  if(!geo||!geo.getCurrentPosition)return false;
  geo.getCurrentPosition(function(pos){
    var id=nearestCityId(pos.coords.latitude,pos.coords.longitude);
    if(id){cityWhy="Near you";setCity(id,true);renderCityWhy();}
  },function(){/* denial: fall back silently, keep current city */},
  {timeout:8000,maximumAge:600000});
  return true;
}
function renderCityButtons(){
  renderCarPreview();
  renderMenuMeta();
  var sheet=document.getElementById("citySheet");
  if(sheet&&sheet.classList&&sheet.classList.contains("on"))
    renderCitySheet();
}
function setCity(id,keepWhy){
  /* Explicit pick (pill tap or Near me): saved, and from now on
     it always overrides any location default. */
  if(!keepWhy)cityWhy="";
  try{localStorage.setItem("slipline-city",id);}catch(e){}
  if(currentMap&&currentMap.id===id){renderCityButtons();renderCityWhy();return currentMap;}
  var map=loadMapById(id); /* loadMap applies the city's own cars */
  selectedLevel=null;
  renderCityButtons();renderCityWhy();
  beep(660,0.06,"sine",0.03);
  return map;
}

/* ---- city picker + level selector + daily + install ----
   Homepage stays title + hero + chips + collapsed Map + Start.
   The sheet is secondary: vertical city list (level/progress per
   city), then L1-L100 for the picked city. Order: previous
   played city first, then nearest (timezone) default, then the
   rest. Unlocks and remembered level live in each city's save. */
var selectedSeed=null;
function citySaveFor(map){
  if(currentMap&&map.id===currentMap.id)return save;
  try{
    var s=JSON.parse(localStorage.getItem(
      map.saveKey||("slipline-"+map.id))||"null");
    if(s&&s.unlocked)return s;
  }catch(e){}
  return {unlocked:1,best:{}};
}
function cityLevelFor(map){
  var s=citySaveFor(map);
  var unlocked=Math.max(1,Math.min(100,s.unlocked||1));
  return Math.max(1,Math.min(unlocked,s.lastLevel||unlocked));
}
function playedCityId(){
  try{return localStorage.getItem("slipline-played-city");}catch(e){}
  return null;
}
function timezoneCityId(){
  var tz=null,locale=null;
  try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone;}catch(e){}
  try{locale=navigator.language;}catch(e){}
  return defaultCityForTimezone(tz,locale);
}
function cityOrder(){
  var first=[],seen={};
  [playedCityId(),timezoneCityId()].forEach(function(id){
    if(id&&!seen[id]){seen[id]=1;first.push(id);}
  });
  var byId={};
  MAP_REGISTRY.forEach(function(m){byId[m.id]=m;});
  var out=first.filter(function(id){return byId[id];})
    .map(function(id){return byId[id];});
  MAP_REGISTRY.forEach(function(m){if(!seen[m.id])out.push(m);});
  return out;
}
function openCitySheet(){
  renderCitySheet();
  document.getElementById("citySheet").classList.add("on");
}
function closeCitySheet(){
  document.getElementById("citySheet").classList.remove("on");
  renderCityButtons();
}
function renderCitySheet(){
  var list=document.getElementById("cityList");
  if(!list)return;
  list.innerHTML="";
  var played=playedCityId(),near=timezoneCityId();
  cityOrder().forEach(function(m){
    var s=citySaveFor(m),lvl=cityLevelFor(m);
    var cleared=Math.max(0,Math.min(100,(s.unlocked||1)-1));
    var b=document.createElement("button");
    b.type="button";
    b.className="cityRow"+(currentMap&&m.id===currentMap.id?" on":"");
    b.setAttribute("aria-pressed",
      currentMap&&m.id===currentMap.id?"true":"false");
    var tag=m.id===played?"Last played":
      m.id===near?"Nearest":"";
    b.innerHTML="<span class='cName'><b></b><span></span></span>"+
      "<span class='cBar'><i style='width:"+cleared+"%'></i></span>"+
      "<span class='cLvl'>L"+lvl+"</span>";
    b.querySelector("b").textContent=m.name;
    b.querySelector(".cName span").textContent=
      cleared+"/100 cleared"+(tag?" \u00b7 "+tag:"");
    b.addEventListener("click",function(){
      setCity(m.id);renderCitySheet();
    });
    list.appendChild(b);
  });
  renderLevelGrid();
}
function renderLevelGrid(){
  var grid=document.getElementById("levelGrid"),
      head=document.getElementById("levelHead");
  if(!grid||!currentMap)return;
  if(head)head.textContent=currentMap.name+" levels";
  grid.innerHTML="";
  var unlocked=Math.max(1,Math.min(100,save.unlocked||1));
  var current=continueLevel();
  for(var n=1;n<=100;n++){
    (function(n){
      var b=document.createElement("button");
      b.type="button";
      var cleared=n<unlocked||!!(save.best&&save.best[n]);
      b.className="lvlBtn"+(n===current?" on":cleared?" cleared":"");
      b.disabled=n>unlocked;
      b.innerHTML=n+
        (n>unlocked?"<small>\uD83D\uDD12</small>":
         n%10===0?"<small>BOSS</small>":
         cleared?"<small>\u2713</small>":"<small>&nbsp;</small>");
      b.setAttribute("aria-label","Level "+n+
        (n>unlocked?" locked":cleared?" cleared":""));
      b.addEventListener("click",function(){
        selectedLevel=n;selectedSeed=null;
        save.lastLevel=n;persist();
        closeCitySheet();renderMenuMeta();
      });
      grid.appendChild(b);
    })(n);
  }
}
/* Real daily: same fixed city + level + seed for everyone today,
   derived from the date alone. */
function dailyChallenge(date){
  var d=date||new Date();
  var key=dailyDateKey(d),h=2166136261,str="slipline-daily|"+key;
  for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
  h=h>>>0;
  var map=MAP_REGISTRY[h%MAP_REGISTRY.length];
  var level=1+((h>>>8)%40);
  var code="SLP-"+key.replace(/-/g,"")+"-"+
    map.shortLabel.toUpperCase()+"-L"+level;
  return {mapId:map.id,mapName:map.shortLabel||map.name,level:level,seed:h,code:code};
}
function startDaily(){
  var d=dailyChallenge();
  if(!currentMap||currentMap.id!==d.mapId)setCity(d.mapId,true);
  selectedLevel=d.level;
  beep(660,0.08);
  startLevel(d.level,{seed:d.seed,challenge:d.code,daily:true});
}
/* Install: Android prompt when offered, iOS instructions sheet.
   No account, no service worker. Hidden when already installed. */
var deferredInstallPrompt=null;
function isStandalone(){
  try{
    return (window.matchMedia&&
      window.matchMedia("(display-mode: standalone)").matches)||
      navigator.standalone===true;
  }catch(e){return false;}
}
function isIOS(){
  return /iPhone|iPad|iPod/.test(navigator.userAgent||"")||
    (navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
}
function renderInstallBtn(){
  var b=document.getElementById("installBtn");
  if(!b)return;
  b.style.display=(!isStandalone()&&(deferredInstallPrompt||isIOS()))?
    "":"none";
}
function promptInstall(){
  if(deferredInstallPrompt){
    deferredInstallPrompt.prompt();
    if(deferredInstallPrompt.userChoice)
      deferredInstallPrompt.userChoice.then(function(){
        deferredInstallPrompt=null;renderInstallBtn();
      });
    return true;
  }
  document.getElementById("installSheet").classList.add("on");
  return false;
}
if(typeof window!=="undefined"&&window.addEventListener){
  window.addEventListener("beforeinstallprompt",function(e){
    e.preventDefault();deferredInstallPrompt=e;renderInstallBtn();
  });
  window.addEventListener("appinstalled",function(){
    deferredInstallPrompt=null;renderInstallBtn();
  });
}
/* After finishing a level: one dismissible save prompt, once
   ever (localStorage), never nagging. */
function maybeAfterLevelPrompt(){
  var el=document.getElementById("afterLevelPrompt");
  if(!el)return;
  var seen=false;
  try{seen=localStorage.getItem("slipline-install-prompt-seen")==="1";}
  catch(e){}
  el.style.display=(!seen&&!isStandalone())?"flex":"none";
}
function dismissAfterLevelPrompt(){
  try{localStorage.setItem("slipline-install-prompt-seen","1");}catch(e){}
  var el=document.getElementById("afterLevelPrompt");
  if(el)el.style.display="none";
}

/* ---- level intro cards: one new thing per level, first time only ---- */
var LEVEL_INTROS=[
  {icon:"\u25ce",title:"Level 1 \u00b7 Rookies",
   text:"Sight cone = they can see you. Amber = spotted, red = run. Break sight to drain the bar. Green P hides you."},
  {icon:"?",title:"Level 2 \u00b7 Radio",
   text:"Sightings are radioed. The ? pin is your last known spot \u2014 they hunt there. Let it go stale, then slip away."},
  {icon:"\u25c6",title:"Level 3 \u00b7 Interceptor",
   text:"New: the orange-striped interceptor guesses the junction ahead. Feint it: swipe one way, then the other while hunted."},
  {icon:"\u25a6",title:"Level 4 \u00b7 Breather + roadblocks",
   text:"Breather: patrols ease off after Level 3. New: \u25a6 ROADBLOCK bars slow you hard, and a second exit \u2014 pick the exit they are not watching."},
  {icon:"\u2605",title:"Level 5 \u00b7 Elite unit",
   text:"New: elite police \u2014 faster reactions, radio and coordination, plus heat. Break sight, shed the meter."}
];
var introTimer=null;
function dismissIntro(){
  var card=document.getElementById("introCard");
  if(card)card.classList.remove("on");
  if(introTimer){clearTimeout(introTimer);introTimer=null;}
}
function maybeShowIntro(level){
  dismissIntro(); /* never carry a stale card into a new level */
  if(!G||G.sim||G.autoplay)return false;
  var key="slipline-intro-"+currentMap.id+"-"+level,seen=false;
  try{seen=localStorage.getItem(key)==="1";}catch(e){}
  if(seen)return false;
  try{localStorage.setItem(key,"1");}catch(e){}
  var intro=LEVEL_INTROS[level-1]||null;
  if(!intro&&LEVELS[level-1]&&LEVELS[level-1].headline){
    var hl=LEVELS[level-1].headline;
    var tips={6:"Arrows show the legal direction. Wrong way is allowed \u2014 but they notice fast.",
      11:"Cameras sweep fixed cones. Time the sweep, or break the cone. A full ring radios your pin.",
      16:"Duck into a green P garage to break the search. It cools down after use, and they will check it."};
    intro={icon:hl.indexOf("camera")>=0?"\u25ce":hl.indexOf("garage")>=0?"P":
      hl.indexOf("one-way")>=0?"\u2192":"\u2605",
      title:"Level "+level+" \u00b7 "+hl,text:tips[level]||LEVELS[level-1].desc};
  }
  if(!intro)return false;
  document.getElementById("introIcon").textContent=intro.icon;
  document.getElementById("introTitle").textContent=intro.title;
  document.getElementById("introText").textContent=intro.text+
    ((currentMap&&currentMap.stealthLeaning&&(level===3||level===4))?
      " Stealth streets here: sightings come later than other cities, but bite harder \u2014 unseen is the win.":"");
  var card=document.getElementById("introCard");
  card.classList.add("on");
  if(introTimer)clearTimeout(introTimer);
  introTimer=setTimeout(function(){card.classList.remove("on");},6500);
  return true;
}
document.getElementById("introCard").addEventListener("click",dismissIntro);

/* ---- swipe intro: first run only, persisted, replayable ---- */
var swipeIntroTimer=null;
function dismissSwipeIntro(){
  var el=document.getElementById("swipeIntro");
  if(!el||!el.classList.contains("on"))return;
  el.classList.remove("on");
  if(swipeIntroTimer){clearTimeout(swipeIntroTimer);swipeIntroTimer=null;}
  try{localStorage.setItem("slipline-swipe-intro-v1","1");}catch(e){}
}
function showSwipeIntro(){
  var el=document.getElementById("swipeIntro");
  if(!el)return false;
  /* Wording follows the screen in front of the player: phone width
     always teaches swipe (headless/desktop profiles at 390px must
     not leak "Arrow keys" onto a phone-shaped screen). */
  var phoneWidth=window.innerWidth<=700;
  if(!IS_TOUCH&&!phoneWidth){
    el.classList.add("keys");
    el.setAttribute("aria-label","Keyboard help. Click to dismiss");
    document.getElementById("siTitle").textContent="Arrow keys to turn";
    document.getElementById("siBody").innerHTML=
      "\u2190 / A left &nbsp;\u00b7&nbsp; right / D \u2192<br>"+
      "\u2193 / S U-turn &nbsp;\u00b7&nbsp; hunted? left then right = feint";
  }else{
    el.classList.remove("keys");
    el.setAttribute("aria-label","Swipe help. Tap to dismiss");
    document.getElementById("siTitle").textContent="Swipe to turn";
    document.getElementById("siBody").innerHTML=
      "\u2190 left &nbsp;\u00b7&nbsp; right \u2192 &nbsp;\u00b7&nbsp; \u2193 U-turn<br>"+
      "Swipe early, it queues. Hunted? Swipe both ways to feint.";
  }
  el.classList.add("on");
  if(swipeIntroTimer)clearTimeout(swipeIntroTimer);
  swipeIntroTimer=setTimeout(dismissSwipeIntro,5200);
  return true;
}
function maybeShowSwipeIntro(){
  if(!G||G.sim||G.autoplay)return false;
  var seen=false;
  try{seen=localStorage.getItem("slipline-swipe-intro-v1")==="1";}catch(e){}
  if(seen)return false;
  return showSwipeIntro();
}
(function(){
  var el=document.getElementById("swipeIntro"),st=null;
  el.addEventListener("touchstart",function(e){
    var t=e.changedTouches[0];st={x:t.clientX,y:t.clientY};
  },{passive:true});
  el.addEventListener("touchend",function(e){
    if(!st)return;
    var t=e.changedTouches[0],dx=t.clientX-st.x,dy=t.clientY-st.y;st=null;
    dismissSwipeIntro();
    if(Math.hypot(dx,dy)>=24&&G&&G.phase==="playing")
      queueSwipe(Math.atan2(-dy,dx));
  },{passive:true});
  el.addEventListener("click",dismissSwipeIntro);
  document.getElementById("howBtn").addEventListener("click",showSwipeIntro);
  document.getElementById("pauseHowBtn").addEventListener("click",showSwipeIntro);
function syncCamBtn(){
  var b=document.getElementById("pauseCamBtn");
  if(b)b.textContent="Camera: "+(camAnchorFrac>0.55?"lower (A/B)":"centred");
}
document.getElementById("pauseCamBtn").addEventListener("click",function(){
  camAnchorFrac=camAnchorFrac>0.55?0.5:0.62;
  try{localStorage.setItem("slipline-cam",String(camAnchorFrac));}catch(e){}
  syncCamBtn();
  toast(camAnchorFrac>0.55?"Camera lower \u2014 more road ahead":"Camera centred",1300,true);
});
syncCamBtn();
  if(!IS_TOUCH){
    document.getElementById("howBtn").setAttribute("aria-label","How to turn");
    document.getElementById("pauseHowBtn").textContent="How to turn";
  }
})();

/* ---- menu / buttons ---- */
(function(){
  var savedCity=null;
  try{savedCity=localStorage.getItem("slipline-played-city")||
    localStorage.getItem("slipline-city");}catch(e){}
  var bootMap=null;
  MAP_REGISTRY.forEach(function(m){if(m.id===savedCity)bootMap=m;});
  if(!bootMap){
    /* first visit: timezone/locale default, not saved as a choice */
    var tz=null,locale=null;
    try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone;}catch(e){}
    try{locale=navigator.language;}catch(e){}
    var defId=defaultCityForTimezone(tz,locale);
    MAP_REGISTRY.forEach(function(m){if(m.id===defId)bootMap=m;});
    bootMap=bootMap||MAP_REGISTRY[0];
    cityWhy="Your timezone default";
  }
  loadMap(bootMap);
})();
renderCityButtons();renderCityWhy();
(function(){
  var b=document.getElementById("nearMeBtn");
  if(b)b.addEventListener("click",function(){requestNearMe();});
})();
document.getElementById("startBtn").addEventListener("click",function(){
  beep(520,0.08);
  startLevel(continueLevel(),
    selectedSeed!==null?{seed:selectedSeed}:undefined);
});
document.getElementById("mapRow").addEventListener("click",openCitySheet);
document.getElementById("citySheetClose").addEventListener("click",closeCitySheet);
document.getElementById("dailyChip").addEventListener("click",startDaily);
document.getElementById("installBtn").addEventListener("click",promptInstall);
document.getElementById("installSheetClose").addEventListener("click",function(){
  document.getElementById("installSheet").classList.remove("on");
});
document.getElementById("afterLevelAdd").addEventListener("click",function(){
  dismissAfterLevelPrompt();promptInstall();
});
document.getElementById("afterLevelDismiss").addEventListener("click",
  dismissAfterLevelPrompt);
document.getElementById("retryBtn").addEventListener("click",function(){startLevel(G.level);});
document.getElementById("shareBtn").addEventListener("click",function(){shareSlip();});
document.getElementById("nextBtn").addEventListener("click",function(){startLevel(Math.min(LEVELS.length,G.level+1));});
function toMenu(){
  clearToast();
  G=null;
  document.getElementById("result").classList.remove("on");
  document.getElementById("pauseMenu").classList.remove("on");
  document.getElementById("hud").classList.remove("on");
  document.getElementById("controlCluster").classList.remove("on");
  selectedLevel=null;selectedSeed=null; /* Start continues progression */
  renderCityButtons();
  document.getElementById("menu").classList.add("on");
}
document.getElementById("skipBtn").addEventListener("click",function(){
  if(save.unlocked<G.level+1)save.unlocked=Math.min(LEVELS.length,G.level+1);
  persist();selectedLevel=null;toMenu();
});
document.getElementById("resultMenuBtn").addEventListener("click",toMenu);
document.getElementById("pauseMenuBtn").addEventListener("click",toMenu);
document.getElementById("pauseRestartBtn").addEventListener("click",function(){startLevel(G.level);});
function togglePause(){
  if(typeof introZoom!=="undefined"&&introZoom)return; /* no skip */
  if(!G||(G.phase!=="playing"&&G.phase!=="paused"))return;
  if(G.phase==="playing"){G.phase="paused";document.getElementById("pauseMenu").classList.add("on");}
  else{G.phase="playing";document.getElementById("pauseMenu").classList.remove("on");}
}
document.getElementById("pauseBtn").addEventListener("click",togglePause);
document.getElementById("resumeBtn").addEventListener("click",togglePause);
document.getElementById("pauseSoundBtn").addEventListener("click",function(){
  setMuted(!muted);if(!muted)beep(660,0.07,"sine",0.04);
});
setMuted(muted);
document.getElementById("pauseRainBtn").addEventListener("click",function(){
  var st=cycleRainMode();
  toast(st.mode==="on"?"Rain on \u2014 wet streets, same grip":
    st.mode==="off"?"Rain off":
    "Rain auto \u2014 seeded Seattle weather ("+st.targetLabel+")",
    1500,true);
});
syncRainBtn();
document.getElementById("autoBtn").addEventListener("click",function(){
  setAutoplay(!autoMode,true);
});
updateAutoUI();
window.addEventListener("resize",function(){refreshQueueBar();});

/* ---- open data (internal): map JSON import for tools/tests.
   No homepage UI: the Map selector above is the only selection, and
   a city's cars always match its streets. ---- */
function importMapObject(obj){
  var v=validateMap(obj);
  if(!v.ok){console.error("Map not loaded: "+v.errors.join("; "));return false;}
  try{
    loadMap(obj);
    selectedLevel=null;renderCityButtons();updateAutoUI();
    beep(760,0.08,"sine",0.04);
    return true;
  }catch(e){
    console.error("Map not loaded: "+e.message);return false;
  }
}

/* Headless seeded batch: same update() logic, fixed 1/30s step, no
   rendering. Drivers: autoplay (the AI), degraded (the AI planner
   degraded to a human: +0.75s reaction between replans, a seeded
   12% missed/late swipe and 7% wrong-way swipe per junction),
   straight (never swipes), random (uniform legal turn at each
   junction, separate RNG so police seeds stay paired across
   drivers). Restores prior state. */
function simulate(opts){
  opts=opts||{};
  var level=Math.min(LEVELS.length,Math.max(1,opts.level||1));
  var runs=Math.min(500,Math.max(1,opts.runs||30));
  var seed=(opts.seed===undefined?1:opts.seed)>>>0;
  var timeout=opts.timeout||180;
  var driver=["autoplay","degraded","straight","random","bad","losbreak","provoke"].indexOf(opts.driver)>=0?
    opts.driver:"autoplay";
  var prevPolicy=policePolicyName;
  if(opts.policeMode==="rule"||opts.policeMode==="model")
    setPolicePolicy(opts.policeMode);
  var dt=opts.dt||1/30;
  var prevG=G,prevAuto=autoMode,results=[];
  for(var i=0;i<runs;i++){
    var runSeed=(seed+i*7919)>>>0;
    startLevel(level,{autoplay:driver==="autoplay"||driver==="losbreak"||
        driver==="degraded",
      driver:driver,seed:runSeed,sim:true,noFeint:!!opts.noFeint,
      replanSec:0.9+(opts.inputDelaySec||
        (driver==="degraded"?0.75:0))});
    var driverRng=mulberry32((runSeed^0x9e3779b9)>>>0);
    var guard=0,lastJunction=-1,degradedJunction=-1;
    while(G.phase==="playing"&&G.time<timeout&&guard++<timeout/dt+60){
      if(driver==="degraded"&&G.queueDir!==null&&
         G.junctions!==degradedJunction){
        /* One human error roll per junction, on the first queued
           turn for it: miss it (the planner may still re-queue
           late on a long edge) or swipe the wrong way. */
        degradedJunction=G.junctions;
        var err=driverRng();
        if(err<0.12){
          G.queueDir=null;G.queueIntent=null;G.queueCycle=0;
          G.queueNode=null;G.autoQueuedNode=null;
          G.autoNextPlan=G.time+0.9;
        }else if(err<0.19){
          G.queueDir+=(driverRng()<0.5?-1:1)*1.35;
          G.autoQueuedNode=null;
        }
      }
      if(driver==="random"&&G.queueDir===null&&G.junctions!==lastJunction){
        lastJunction=G.junctions;
        var opts2=outgoing(G.player.to,G.player.from);
        if(opts2.length){
          var pick=opts2[Math.floor(driverRng()*opts2.length)];
          G.queueDir=pick.bearing;G.queueIntent=null;G.queueCycle=0;G.queueNode=null;
        }
      }
      if(driver==="provoke"&&G.everSeen&&!G.autoplay)G.autoplay=true;
      if((driver==="bad"||(driver==="provoke"&&!G.everSeen))&&
         G.queueDir===null&&G.junctions!==lastJunction){
        /* Bad driver: straightest road, slight exit bias, never breaks
           line of sight on purpose (same definition as training sim). */
        lastJunction=G.junctions;
        var opts3=outgoing(G.player.to,G.player.from),bestB=null,bc=1e18;
        opts3.forEach(function(o){
          var dExit=1e18;
          G.exits.forEach(function(e){
            dExit=Math.min(dExit,distToNode(e)[o.to]);});
          var cost=Math.abs(angDiff(o.bearing,G.player.heading))*120+
            dExit*0.25;
          if(cost<bc){bc=cost;bestB=o;}
        });
        if(bestB)G.queueDir=bestB.bearing;G.queueIntent=null;G.queueCycle=0;G.queueNode=null;
      }
      update(dt);
    }
    function roundMap(m){
      var out={};
      for(var k in m)out[k]=Math.round(m[k]*100)/100;
      return out;
    }
    results.push({
      outcome:G.phase==="escaped"?"escaped":G.phase==="busted"?"busted":"timeout",
      time:Math.round(G.time*10)/10,junctions:G.junctions,
      spottedTime:Math.round(G.spottedTime*10)/10,
      closeCalls:G.closeCalls,exitLockLoops:G.exitLockLoops,uTurns:G.uTurns,
      spotted:G.spotted,refinds:G.refinds,heat:G.heat,
      policeUturns:G.policeUturns||0,policeUturnBy:G.policeUturnBy||{},
      losCopSec:Math.round((G.losCopSec||0)*10)/10,
      seenCopSec:Math.round((G.seenCopSec||0)*10)/10,
      chaseCopSec:Math.round((G.chaseCopSec||0)*10)/10,
      followCopSec:Math.round((G.followCopSec||0)*10)/10,
      losCopSec2:Math.round((G.losCopSec||0)*10)/10,
      modelDecisions:G.modelDecisions||0,
      modelMs:Math.round((G.modelMs||0)*100)/100,
      avenueResponses:G.avenueResponses,lostThem:G.lostThem||0,surges:G.surges||0,
      driftScore:G.driftScore||0,nearMisses:G.nearMisses||0,
      garageUses:G.garageUses||0,encounters:G.encounters||0,encounterEpisodes:G.encounterEpisodes||0,sweeps:G.sweeps||0,
      firstEncounterAt:G.firstEncounterAt,firstPressureAt:G.firstPressureAt,
      threatSec:Math.round((G.threatSec||0)*10)/10,
      feints:G.feints||0,
      firstSeenAt:G.firstEverSeenAt,
      roadMajorSec:Math.round((G.roadClassTime?G.roadClassTime.major:0)*10)/10,
      roadMinorSec:Math.round((G.roadClassTime?G.roadClassTime.minor:0)*10)/10,camAnchor:camAnchorFrac,bustByRole:G.bustByRole,bustCause:G.bustCause,peakBusted:Math.round((G.peakBusted||0)*100)/100,
      losByRole:roundMap(G.losByRole),
      catchFillByRole:roundMap(G.catchFillByRole),
      grade:G.result?G.result.rating:null,
      gradeManual:(function(){ /* grade as if driven manually (no AUTO cap) */
        if(G.phase!=="escaped")return null;
        var r=G.time/G.cfg.par;
        return (G.spotted===0&&r<0.8)?"S":r<1.0?"A":r<1.45?"B":"C";})(),
      par:G.cfg.par,
      score:G.score
    });
  }
  G=prevG;autoMode=prevAuto;setPolicePolicy(prevPolicy);
  if(G){
    document.getElementById("menu").classList.remove("on");
    document.getElementById("result").classList.remove("on");
    document.getElementById("hud").classList.add("on");
    document.getElementById("controlCluster").classList.add("on");
    updateAutoUI();updateQueueChip();updateHUD();
  }else{
    document.getElementById("hud").classList.remove("on");
    document.getElementById("controlCluster").classList.remove("on");
    document.getElementById("result").classList.remove("on");
    document.getElementById("pauseMenu").classList.remove("on");
    updateAutoUI();
    document.getElementById("menu").classList.add("on");
  }
  function pct(k){return Math.round(1000*results.filter(function(r){
    return r.outcome===k;}).length/results.length)/10;}
  function quantile(arr,q){
    if(!arr.length)return null;
    var s=arr.slice().sort(function(a,b){return a-b;});
    return Math.round(s[Math.min(s.length-1,Math.floor(q*s.length))]*10)/10;
  }
  function median(arr){
    if(!arr.length)return null;
    var s=arr.slice().sort(function(a,b){return a-b;});
    return Math.round((s.length%2?s[(s.length-1)/2]:
      (s[s.length/2-1]+s[s.length/2])/2)*10)/10;
  }
  function perRun(key){
    return Math.round(100*results.reduce(function(a,r){
      return a+(r[key]||0);},0)/runs)/100;
  }
  function sumMap(key){
    var out={};
    results.forEach(function(r){
      for(var k in r[key])out[k]=(out[k]||0)+r[key][k];
    });
    for(var k2 in out)out[k2]=Math.round(out[k2]/runs*100)/100;
    return out;
  }
  var esc=results.filter(function(r){return r.outcome==="escaped";});
  var spottedRuns=results.filter(function(r){return r.spotted>0;});
  var bustByRole={};
  results.forEach(function(r){
    if(r.outcome==="busted"&&r.bustByRole)
      bustByRole[r.bustByRole]=(bustByRole[r.bustByRole]||0)+1;
  });
  var totTime=results.reduce(function(a,r){return a+r.time;},0);
  var totJ=results.reduce(function(a,r){return a+r.junctions;},0);
  var totSpot=results.reduce(function(a,r){return a+r.spottedTime;},0);
  return {level:level,driver:driver,policeMode:policePolicyName===prevPolicy&&
      (opts.policeMode==="rule"||opts.policeMode==="model")?opts.policeMode:prevPolicy,
    runs:runs,seed:seed,timeout:timeout,
    results:results,
    aggregate:{
      escapePct:pct("escaped"),bustedPct:pct("busted"),timeoutPct:pct("timeout"),
      medianEscapeTime:median(esc.map(function(r){return r.time;})),
      medianCatchTime:median(results.filter(function(r){
        return r.outcome==="busted";}).map(function(r){return r.time;})),
      medianTime:median(results.map(function(r){return r.time;})),
      p90Time:quantile(results.map(function(r){return r.time;}),0.9),
      junctionsPerMin:totTime?Math.round(600*totJ/totTime)/10:0,
      spottedSharePct:totTime?Math.round(1000*totSpot/totTime)/10:0,
      spottedRunsPct:Math.round(1000*spottedRuns.length/runs)/10,
      spottedBustedPct:spottedRuns.length?Math.round(1000*
        spottedRuns.filter(function(r){return r.outcome==="busted";}).length/
        spottedRuns.length)/10:null,
      spottedEscapedPct:spottedRuns.length?Math.round(1000*
        spottedRuns.filter(function(r){return r.outcome==="escaped";}).length/
        spottedRuns.length)/10:null,
      driftScorePerRun:perRun("driftScore"),
      nearMissesPerRun:perRun("nearMisses"),
      garageUsesPerRun:perRun("garageUses"),
      encountersPerRun:perRun("encounters"),
      encounterEpisodesPerRun:perRun("encounterEpisodes"),sweepsPerRun:perRun("sweeps"),
      firstEncounterMedian:median(results.filter(function(r){
        return r.firstEncounterAt>=0;}).map(function(r){return r.firstEncounterAt;})),
      firstEncounter8Pct:Math.round(1000*results.filter(function(r){
        return r.firstEncounterAt>=0&&r.firstEncounterAt<8;}).length/runs)/10,
      firstPressureMedian:median(results.filter(function(r){
        return r.firstPressureAt>=0;}).map(function(r){return r.firstPressureAt;})),
      firstPressure8Pct:Math.round(1000*results.filter(function(r){
        return r.firstPressureAt>=0&&r.firstPressureAt<8;}).length/runs)/10,
      pressureRunsPct:Math.round(1000*results.filter(function(r){
        return r.firstPressureAt>=0;}).length/runs)/10,
      peakBustedMedianSpotted:(function(){
        if(!spottedRuns.length)return null;
        var s=spottedRuns.map(function(r){return r.peakBusted;})
          .sort(function(a,b){return a-b;});
        var m=s.length%2?s[(s.length-1)/2]:(s[s.length/2-1]+s[s.length/2])/2;
        return Math.round(m*100)/100;})(),
      peakBustedP75Spotted:quantile(spottedRuns.map(function(r){return r.peakBusted;}),0.75),
      peak20SpottedPct:spottedRuns.length?Math.round(1000*spottedRuns.filter(function(r){
        return r.peakBusted>=0.2;}).length/spottedRuns.length)/10:null,
      peak40SpottedPct:spottedRuns.length?Math.round(1000*spottedRuns.filter(function(r){
        return r.peakBusted>=0.4;}).length/spottedRuns.length)/10:null,
      threatSecPerRun:perRun("threatSec"),feintsPerRun:perRun("feints"),
      firstSeenMedian:median(results.filter(function(r){
        return r.firstSeenAt>0;}).map(function(r){return r.firstSeenAt;})),
      firstSeenSharePct:Math.round(1000*results.filter(function(r){
        return r.firstSeenAt>0&&r.firstSeenAt<16;}).length/runs)/10,
      refindsPerRun:perRun("refinds"),
      avenueResponsesPerRun:perRun("avenueResponses"),
      heat2Pct:Math.round(1000*results.filter(function(r){
        return r.heat>=2;}).length/runs)/10,
      losSecPerRunByRole:sumMap("losByRole"),
      catchFillPerRunByRole:sumMap("catchFillByRole"),
      bustsByRole:bustByRole,
      gradeCounts:(function(){var c={S:0,A:0,B:0,C:0};
        results.forEach(function(r){if(r.gradeManual)c[r.gradeManual]++;});
        return c;})(),
      gradeMedian:(function(){
        var order={S:0,A:1,B:2,C:3};
        var gs=results.filter(function(r){return r.gradeManual;})
          .map(function(r){return order[r.gradeManual];}).sort(function(a,b){return a-b;});
        if(!gs.length)return null;
        return ["S","A","B","C"][gs[Math.floor(gs.length/2)]];})(),
      par:results.length?results[0].par:null,
      closeCallsPerRun:perRun("closeCalls"),
      exitLockLoopsPerRun:perRun("exitLockLoops"),
      uTurnsPerRun:perRun("uTurns"),
      policeUturnsPerRun:perRun("policeUturns"),
      chaseSecPerRun:perRun("chaseCopSec"),
      followSecPerRun:perRun("followCopSec"),
      chasePctOfSeen:(function(){
        var seen=results.reduce(function(a,r){return a+r.seenCopSec;},0);
        var chase=results.reduce(function(a,r){return a+r.chaseCopSec;},0);
        return seen?Math.round(1000*chase/seen)/10:null;})(),
      chasePctOfLos:(function(){
        var los=results.reduce(function(a,r){return a+r.losCopSec;},0);
        var chase=results.reduce(function(a,r){return a+r.chaseCopSec;},0);
        return los?Math.round(1000*chase/los)/10:null;})(),
      modelDecisionsPerRun:perRun("modelDecisions"),
      modelUsPerDecision:(function(){
        var dec=results.reduce(function(a,r){return a+r.modelDecisions;},0);
        var ms=results.reduce(function(a,r){return a+r.modelMs;},0);
        return dec?Math.round(10000*ms/dec)/10:null;})()
    }};
}


/* Run headless autoplay on ANY map object in the documented format,
   with zero engine changes. Restores the previously loaded map. */
function simulateMap(mapData,opts){
  opts=opts||{};
  var v=validateMap(mapData);
  if(!v.ok)return {ok:false,errors:v.errors};
  var prevMap=currentMap,prevG=G;
  loadMap(mapData);
  var result=simulate({level:(opts.levelIndex||0)+1,runs:opts.runs||30,
    seed:opts.seed,timeout:opts.timeout,driver:opts.driver,
    policeMode:opts.policeMode});
  result.ok=true;result.mapId=mapData.id;
  loadMap(prevMap);G=prevG;
  if(G){updateAutoUI();updateQueueChip();updateHUD();}
  else{updateAutoUI();
    document.getElementById("menu").classList.add("on");}
  return result;
}


/* Direction matrix (test hook): at a real 4-way junction, for each of
   the 4 approach headings, feed every input form (swipe angle,
   keyboard cardinal, Q/E relative) through the real queueSwipe ->
   resolveQueue path and report the executed turn + chip text. The
   ghost arrow and junction execution use the same resolveQueue, so
   chip/ghost/executed agree by construction; this proves the mapping.
   Restores prior game state. */
function directionMatrix(){
  var node=-1,bestReg=1e9;
  for(var i=0;i<NODES.length;i++){
    if(ADJ[i].length!==4)continue;
    var bs=ADJ[i].map(function(a){return a.bearing;}).sort(function(a,b){return a-b;});
    var reg=0;
    for(var k=0;k<4;k++){var gap=bs[(k+1)%4]-bs[k];if(gap<0)gap+=Math.PI*2;
      reg+=Math.abs(gap-Math.PI/2);}
    if(reg<bestReg){bestReg=reg;node=i;}
  }
  if(node<0)for(var i2=0;i2<NODES.length;i2++)if(ADJ[i2].length>=4){node=i2;break;}
  if(node<0)return {ok:false,error:"no 4-way junction"};
  var prevG=G,prevAuto=autoMode,rows=[];
  var approaches=ADJ[node].slice(0,4).map(function(a){return a.to;});
  var inputs=[
    ["swipe-up",Math.PI/2],["swipe-left",Math.PI],
    ["swipe-right",0],["swipe-down",-Math.PI/2],
    ["key-up","up"],["key-left","left"],
    ["key-right","right"],["key-down","down"],
    ["Q-left",{relative:Math.PI/2}],["E-right",{relative:-Math.PI/2}]
  ];
  approaches.forEach(function(prevFrom){
    var heading=bearing(prevFrom,node);
    inputs.forEach(function(inp){
      G={phase:"playing",autoplay:false,sim:false,time:0,queueDir:null,
         queueIntent:null,queueCycle:0,queueNode:null,
         xFlash:null,toastUntil:0,
         player:{from:prevFrom,to:node,edge:edgeBetween(prevFrom,node),
                 dist:0,speed:20,heading:heading,
                 x:NODES[prevFrom].x,y:NODES[prevFrom].y}};
      autoMode=false;
      queueSwipe(inp[1]);
      var r=resolveQueue(),turn="rejected",street="";
      if(r&&r.uturn){turn="uturn";street="U-turn";}
      else if(r){
        var diff=angDiff(bearing(node,r.to),heading);
        turn=diff>0.55?"left":diff<-0.55?"right":"straight";
        street=EDGES[edgeBetween(node,r.to)].name;
      }
      rows.push({headingDeg:Math.round(heading*180/Math.PI),
        input:inp[0],turn:turn,street:street,
        chip:document.getElementById("queueChip").textContent});
    });
  });
  G=prevG;autoMode=prevAuto;updateQueueChip();updateAutoUI();
  return {ok:true,mapId:currentMap.id,junction:NODES[node].label,rows:rows};
}

/* Multi-exit alternation (test hook): at the real junction approach
   with the most sides offering 2+ exits, swipe/key the same side
   count+1 times through queueSwipe -> resolveQueue and report picks
   + chip text each time (A/B/.../A wrap), plus an opposite-side
   reset probe. Cities with no such junction return no cases.
   Restores prior game state. */
function alternateMatrix(){
  var best=null;
  for(var n=0;n<NODES.length;n++){
    for(var ai=0;ai<RADJ[n].length;ai++){
      var prev=RADJ[n][ai].to,heading=bearing(prev,n);
      var counts={left:0,right:0,straight:0};
      outgoing(n,prev).forEach(function(o){
        var d=angDiff(o.bearing,heading);
        if(d>0.3)counts.left++;
        if(d<-0.3)counts.right++;
        if(Math.abs(d)<=1.35)counts.straight++;
      });
      var score=(counts.left>=2?4:0)+(counts.right>=2?4:0)+
        (counts.straight>=2?1:0)+
        Math.min(counts.left,3)+Math.min(counts.right,3);
      if((counts.left>=2||counts.right>=2||counts.straight>=2)&&
         (!best||score>best.score))
        best={node:n,prevFrom:prev,heading:heading,counts:counts,score:score};
    }
  }
  if(!best)return {ok:true,mapId:currentMap.id,junction:null,cases:[]};
  var prevG=G,prevAuto=autoMode,cases=[];
  var forms={
    left:[["swipe",Math.PI],["key","left"],["qe",{relative:Math.PI/2}]],
    right:[["swipe",0],["key","right"],["qe",{relative:-Math.PI/2}]],
    straight:[["swipe",Math.PI/2],["key","up"]]};
  function freshG(){
    G={phase:"playing",autoplay:false,sim:false,time:0,queueDir:null,
       queueIntent:null,queueCycle:0,queueNode:null,
       xFlash:null,toastUntil:0,
       player:{from:best.prevFrom,to:best.node,
               edge:edgeBetween(best.prevFrom,best.node),
               dist:0,speed:20,heading:best.heading,
               x:NODES[best.prevFrom].x,y:NODES[best.prevFrom].y}};
    autoMode=false;
  }
  ["left","right","straight"].forEach(function(side){
    var count=best.counts[side];
    if(count<2)return;
    forms[side].forEach(function(form){
      freshG();
      var picks=[],chips=[],streets=[];
      for(var k=0;k<=count;k++){
        queueSwipe(form[1]);
        var r=resolveQueue();
        picks.push(r?r.to:-1);
        streets.push(r?EDGES[edgeBetween(best.node,r.to)].name:"");
        chips.push(document.getElementById("queueChip").textContent);
      }
      cases.push({side:side,form:form[0],count:count,picks:picks,
                  chips:chips,streets:streets});
    });
    var opp=side==="left"?"right":side==="right"?"left":null;
    if(opp&&best.counts[opp]>=1){
      freshG();
      var seq=[side,side,opp,side],rpicks=[];
      seq.forEach(function(s){
        queueSwipe(s);
        var r=resolveQueue();rpicks.push(r?r.to:-1);
      });
      cases.push({side:side,form:"opposite-reset",count:count,
                  picks:rpicks,chips:[],streets:[]});
    }
  });
  G=prevG;autoMode=prevAuto;updateQueueChip();updateAutoUI();
  return {ok:true,mapId:currentMap.id,junction:NODES[best.node].label,
          counts:best.counts,cases:cases};
}

/* Hidden seeded scenario for screenshots/tests: forces a readable
   SEEN / BEING SEEN / SEARCHING state, then freezes the frame.
   Not reachable from any player-visible control. */
function forceScenario(name){
  if(!G)startLevel(continueLevel());
  var pol=G.police[0],p=G.player;
  document.getElementById("toast").classList.remove("on");
  if(name==="seen"||name==="beingseen"){
    if(p.dist>=44){
      pol.from=p.from;pol.to=p.to;pol.edge=p.edge;pol.dist=p.dist-42;
    }else{
      var backOpts=RADJ[p.from].filter(function(o){return o.to!==p.to;});
      var back=backOpts.length?backOpts[0]:{to:p.to,edge:p.edge};
      pol.from=back.to;pol.to=p.from;pol.edge=back.edge;
      pol.dist=Math.max(0,EDGES[back.edge].len-(44-p.dist));
    }
    pol.speed=p.speed;entityPos(pol);
    pol.eye=name==="seen"?1:0.62;
    pol.visible=true;pol.inSight=true;pol.seesNow=name==="seen";
    G.threatState=name==="seen"?"chase":"follow";
    pol.lastSeenAt=G.time;pol.lastSeenX=p.x;pol.lastSeenY=p.y;
    pol.lastSeenHeading=p.heading;
    pol.mode=name==="seen"?"chase":"investigate";pol.role="tail";
    G.seenNow=name==="seen";G.exitLocked=name==="seen";G.searching=false;
    if(name==="seen")G.busted=Math.max(G.busted,0.78);
  }else if(name==="searching"){
    G.seenNow=false;G.exitLocked=false;G.searching=true;
    G.lkp={x:p.x-Math.cos(p.heading)*55,y:p.y-Math.sin(p.heading)*55,heading:p.heading};
    G.lkpActive=true;G.lkpAt=G.time-4;G.searchUntil=G.time+30;
    pol.eye=0.4;pol.visible=false;pol.inSight=false;
    pol.seesNow=false;pol.mode="search";
    G.busted=Math.max(G.busted,0.44);G.threatState="searching";
    pol.searchNode=nearestNode(p.x,p.y);
  }
  if(name==="drift"){
    /* Queued early turn, stepped into the corner: slip, smoke, skids,
       combo pill and popup all live in this frame. */
    G.phase="playing";
    queueSwipe("left");
    for(var di=0;di<240;di++){update(1/30);
      if(Math.abs(G.player.slip||0)>0.34&&di>20)break;}
    updateFeel(performance.now()+16);
    G.phase="paused";updateHUD();updateQueueChip();refreshQueueBar();draw();
    return name;
  }
  if(name==="garage"){
    var gr=G.garages&&G.garages[0];
    if(gr){
      p.from=gr.node;p.to=ADJ[gr.node][0].to;
      p.edge=edgeBetween(p.from,p.to);p.dist=18;entityPos(p);
      cam.x=p.x;cam.y=p.y;camPhi=p.heading-Math.PI/2;
      G.searching=true;G.exitLocked=true;G.busted=Math.max(G.busted,0.34);
      pol.mode="search";pol.eye=0.4;
    }
    G.phase="paused";updateHUD();updateQueueChip();refreshQueueBar();draw();
    return name;
  }
  if(name==="lost"){
    G.time=Math.max(G.time,G.cfg.par*1.7);
    G.bestExitDist=120;G.lostGuidance=true;G.exitLocked=false;
    G.phase="paused";updateHUD();updateQueueChip();refreshQueueBar();draw();
    return name;
  }
  if(name==="exitlocked"){G.exitLocked=true;name="exit";}
  if(name==="roadblock"||name==="exit"){
    /* stage the marker itself: player parked a street away, paused */
    var target=name==="roadblock"&&G.roadblocks.length?
      {x:(NODES[G.roadblocks[0].a].x+NODES[G.roadblocks[0].b].x)/2,
       y:(NODES[G.roadblocks[0].a].y+NODES[G.roadblocks[0].b].y)/2}:
      NODES[G.exits[0]];
    if(name==="roadblock"&&G.roadblocks.length)
      G.roadblocks[0].activeAt=0;
    var near=nearestNode(target.x,target.y);
    p.from=near;p.to=ADJ[near][0].to;
    p.edge=edgeBetween(p.from,p.to);p.dist=30;entityPos(p);
    cam.x=(p.x+target.x)/2;cam.y=(p.y+target.y)/2;
    camPhi=p.heading-Math.PI/2;
    G.phase="paused";updateHUD();updateQueueChip();refreshQueueBar();draw();
    return name;
  }
  if(name==="hud-worst"){
    /* Every HUD element at once at 390px: SEEN + EXIT LOCKED + catch
       bar + heat + drift combo + queued turn + edge markers. */
    forceScenario("seen");
    G.heat=2;G.busted=0.86;feel.combo=4;feel.comboT=3;
    G.queueDir=p.heading+Math.PI/2;G.queueIntent="left";G.queueCycle=0;G.queueNode=p.to;G.queueAt=G.time;
    G.phase="paused";updateHUD();updateQueueChip();refreshQueueBar();draw();
    return name;
  }
  G.phase="paused";
  updateHUD();updateQueueChip();refreshQueueBar();draw();
  return name;
}


/* =====================================================================
   BACKGROUND MUSIC — original adaptive loop "Night Grid".
   Licence research (2027-01-01, see MUSIC.md): Mixkit stock MUSIC
   forbids video-game use outright, so it is not used here (their SFX
   licence is separate). Pixabay music is game-legal inside a larger
   work but carries standalone-distribution and Content ID risk; CC0
   game tracks exist (OpenGameArt/Kenney) but are chiptune/jingles or
   multi-MB. An original WebAudio composition is royalty-free by
   construction: 0 KB download, no attribution owed, and stems can
   follow chase intensity — menu pad/bass, driving hats/arp, chase
   kick/snare/lead — which a single licensed track cannot do.
   Starts only after a user gesture (ensureAudio gate), obeys the
   existing Sound mute, plus its own persisted Music volume cycle in
   the pause menu. Sirens/engine stay on top: music is ducked while
   seen and hard-capped well under the siren mix.
   ===================================================================== */
var MUSIC_BPM=112,MUSIC_STEPS=64; /* 4 bars of 16ths, D minor */
var MUSIC_ROOTS=[38,38,34,36]; /* D2 D2 Bb1 C2, one root per bar */
var MUSIC_CHORDS=[[62,65,69],[62,65,69],[58,62,65],[60,64,67]];
var MUSIC_ARP=[74,77,81,77,74,77,81,84,74,77,81,77,74,72,69,72];
var musicVolume=0.7;
try{var mv=parseFloat(localStorage.getItem("slipline-music-volume"));
  if(isFinite(mv))musicVolume=Math.max(0,Math.min(1,mv));}catch(e){}
var musicNodes=null,musicStep=0,musicNextAt=0,musicIntensity=0;
var musicLayerIntensity=0.28; /* latched per bar, no layer flicker */
/* Pure intensity for gates: menu calm, driving mid, seen/chase full,
   result screens settle, pause nearly silent. */
function musicIntensityFor(phase,seen,busted,speed,sim,threat){
  if(sim)return 0;
  if(!phase||phase==="menu")return 0.28;
  if(phase==="paused")return 0.14;
  if(phase==="escaped")return 0.34;
  if(phase==="busted")return 0.16;
  var base=0.46+Math.min(1,(speed||0)/37)*0.14;
  if(threat==="follow")base=Math.max(base,0.68);
  if(threat==="searching")base=Math.max(base,0.72);
  if(seen||threat==="chase")base=Math.max(base,0.78);
  return Math.round(Math.min(1,base+Math.max(0,busted||0)*0.3)*100)/100;
}
function musicGainFor(intensity,volume,duck){
  return Math.round(0.08*Math.max(0,Math.min(1,intensity))*
    Math.max(0,Math.min(1,volume))*(duck?0.8:1)*10000)/10000;
}
function setMusicVolume(v){
  musicVolume=Math.max(0,Math.min(1,v));
  try{localStorage.setItem("slipline-music-volume",String(musicVolume));}catch(e){}
  var label="Music: "+(musicVolume===0?"off":
    musicVolume<0.45?"low":musicVolume<0.85?"med":"high");
  ["pauseMusicBtn","menuMusicBtn"].forEach(function(id){
    var b=document.getElementById(id);
    if(b){b.textContent=label;
      b.setAttribute("aria-pressed",musicVolume>0?"true":"false");}});
}
function cycleMusicVolume(){
  /* cycle downward first: too loud -> quieter, never louder */
  setMusicVolume(musicVolume>0.85?0.7:musicVolume>0.45?0.35:
    musicVolume>0?0:1);
}
function ensureMusic(){
  if(musicNodes||!AC||!masterGain)return musicNodes;
  try{
    var gain=AC.createGain();gain.gain.value=0;
    var lp=AC.createBiquadFilter();lp.type="lowpass";
    lp.frequency.value=3200;lp.Q.value=0.4;
    gain.connect(lp);lp.connect(masterGain);
    /* dotted-eighth echo for the arp, feedback capped low */
    var delay=AC.createDelay(1);delay.delayTime.value=60/MUSIC_BPM*0.75;
    var fb=AC.createGain();fb.gain.value=0.32;
    var wet=AC.createGain();wet.gain.value=0.35;
    delay.connect(fb);fb.connect(delay);delay.connect(wet);wet.connect(gain);
    musicNodes={gain:gain,filter:lp,delay:delay};
    musicStep=0;musicNextAt=AC.currentTime+0.06;
  }catch(e){musicNodes=null;}
  return musicNodes;
}
function musicNote(midi,at,dur,type,vol,echo){
  var o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.value=440*Math.pow(2,(midi-69)/12);
  g.gain.setValueAtTime(0,at);
  g.gain.linearRampToValueAtTime(vol,at+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
  o.connect(g);g.connect(musicNodes.gain);
  if(echo)g.connect(musicNodes.delay);
  o.start(at);o.stop(at+dur+0.05);
}
function musicNoise(at,dur,filterType,freq,vol){
  var len=Math.max(1,Math.floor(AC.sampleRate*dur));
  var buf=AC.createBuffer(1,len,AC.sampleRate);
  var d=buf.getChannelData(0),seed=987654321;
  for(var i=0;i<len;i++){seed=(seed*16807)%2147483647;
    d[i]=((seed/2147483647)*2-1)*(1-i/len);}
  var src=AC.createBufferSource();src.buffer=buf;
  var f=AC.createBiquadFilter();f.type=filterType;f.frequency.value=freq;
  var g=AC.createGain();g.gain.value=vol;
  src.connect(f);f.connect(g);g.connect(musicNodes.gain);src.start(at);
}
function scheduleMusicStep(step,at,intensity){
  var bar=Math.floor(step/16)%4,s16=step%16,beat=60/MUSIC_BPM;
  /* pad chord at bar start — always, this is the menu bed */
  if(s16===0)MUSIC_CHORDS[bar].forEach(function(m){
    musicNote(m,at,beat*4.2,"triangle",0.16,false);});
  /* bass pulse: menu sparse, driving eighth notes */
  if(s16%4===0||(intensity>0.4&&s16%2===0))
    musicNote(MUSIC_ROOTS[bar]+(s16===14?12:0),at,beat*0.42,
      "sawtooth",0.34,false);
  /* arp enters once driving */
  if(intensity>0.38&&s16%2===0)
    musicNote(MUSIC_ARP[s16]+(bar===2?-4:bar===3?-2:0),at,beat*0.5,
      "square",0.07,true);
  /* hats + kick/snare are the chase layer */
  if(intensity>0.55&&s16%2===1)
    musicNoise(at,0.04,"highpass",7000,0.12);
  if(intensity>0.68){
    if(s16%4===0)musicNote(36,at,0.16,"sine",0.9,false);
    if(s16===4||s16===12)musicNoise(at,0.12,"bandpass",1800,0.4);
    if(s16===0||s16===7||s16===10)
      musicNote(MUSIC_ARP[s16]+12,at,beat*0.8,"sawtooth",0.05,true);
  }
}
function updateMusic(){
  if(!AC||!userGestured)return;
  var phase=G?G.phase:"menu";
  var seen=!!(G&&G.seenNow),busted=G?G.busted:0;
  var speed=G&&G.player?G.player.speed:0;
  var target=(muted||musicVolume===0||document.hidden||(G&&G.sim))?0:
    musicIntensityFor(phase,seen,busted,speed,G&&G.sim,
      G?G.threatState:null);
  musicIntensity+=(target-musicIntensity)*0.04;
  if(!ensureMusic())return;
  var duck=phase==="playing"&&(seen||busted>0.35);
  musicNodes.gain.gain.setTargetAtTime(
    musicGainFor(musicIntensity,musicVolume,duck),AC.currentTime,0.25);
  musicNodes.filter.frequency.setTargetAtTime(
    1400+musicIntensity*3400,AC.currentTime,0.3);
  if(musicIntensity<0.02&&target===0){musicNextAt=AC.currentTime+0.06;return;}
  var stepDur=60/MUSIC_BPM/4;
  if(musicNextAt<AC.currentTime-0.1)musicNextAt=AC.currentTime+0.03;
  while(musicNextAt<AC.currentTime+0.18){
    if(musicStep%16===0)musicLayerIntensity=musicIntensity;
    scheduleMusicStep(musicStep,musicNextAt,musicLayerIntensity);
    musicStep=(musicStep+1)%MUSIC_STEPS;
    musicNextAt+=stepDur;
  }
}
var _updateAudioNoMusic=updateAudio;
updateAudio=function(){
  _updateAudioNoMusic();
  guardAudioLayer("music",updateMusic);
};
/* Pause-menu Music volume button, injected so the menu markup and
   its other lanes stay untouched. */
try{
  var _psb=document.getElementById("pauseSoundBtn");
  if(_psb&&_psb.parentNode&&document.createElement){
    var _pmb=document.createElement("button");
    _pmb.id="pauseMusicBtn";_pmb.type="button";
    _pmb.addEventListener("click",function(){cycleMusicVolume();});
    if(_psb.nextSibling)_psb.parentNode.insertBefore(_pmb,_psb.nextSibling);
    else _psb.parentNode.appendChild(_pmb);
  }
  var _menu=document.getElementById("menu");
  if(_menu&&document.createElement){
    var _mmb=document.createElement("button");
    _mmb.id="menuMusicBtn";_mmb.type="button";
    _mmb.setAttribute("aria-label","Background music volume");
    _mmb.style.cssText="position:absolute;z-index:12;min-height:38px;"+
      "border-radius:999px;padding:0 14px;font-size:13px;font-weight:800;"+
      "top:calc(env(safe-area-inset-top,0px) + 14px);"+
      "left:calc(env(safe-area-inset-left,0px) + 14px)";
    _mmb.addEventListener("click",function(){cycleMusicVolume();});
    _menu.appendChild(_mmb);
  }
}catch(e){}
setMusicVolume(musicVolume);
