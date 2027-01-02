"use strict";
/* =====================================================================
   MODULE 4 · SIM CORE — state, movement, police AI, detection.
   Deterministic with a seeded RNG + fixed timestep; render-independent
   (the headless simulator runs this exact update()).
   ===================================================================== */
var canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
var W=0,H=0,DPR=1;
function resize(){
  DPR=Math.min(1.5,window.devicePixelRatio||1);
  W=window.innerWidth;H=window.innerHeight;
  canvas.width=W*DPR;canvas.height=H*DPR;
}
window.addEventListener("resize",resize);resize();

var save={unlocked:1,best:{}};
function saveKey(){return (currentMap&&currentMap.saveKey)||
  ("slipline-"+(currentMap?currentMap.id:"map"));}
function loadSave(){
  save={unlocked:1,best:{}};
  try{var s=JSON.parse(localStorage.getItem(saveKey())||"null");
    if(s&&s.unlocked)save=s;}catch(e){}
  autoTakeoverSeen=!!save.autoTakeoverSeen;
}
function persist(){try{localStorage.setItem(saveKey(),JSON.stringify(save));}catch(e){}}

var G=null; /* game state */
var autoMode=false; /* autoplay toggle state (menu + in-game) */
var autoTakeoverSeen=false; /* stored inside the existing save object */
var cam={x:0,y:0};
/* Car-facing-forward is the ONLY view (Ganesh, 2026-12-30: north-up
   makes navigation harder, removed entirely). The world rotates under
   the car; controls are always relative: up straight, left/right turn,
   down U-turn. camPhi is the eased screen rotation. A small compass
   shows north; it is not a mode. Any saved north-up choice from older
   builds is ignored. */
var camPhi=0;
var muted=false;
try{muted=localStorage.getItem("slipline-muted")==="1";}catch(e){}
var userGestured=false,AC=null,masterGain=null,engineOsc=null,engineGain=null;
var engineNodes=null,lastEngineParams=null,prevPlayerSpeed=0,prevPlayerHeading=0;
var sfxGain=null,sharedNoiseBuf=null;
var sfxVolume=0.85;
try{var _sv=parseFloat(localStorage.getItem("slipline-sfx-volume"));
  if(isFinite(_sv))sfxVolume=Math.max(0,Math.min(1,_sv));}catch(e){}
var sirenVoices=[];
/* Real recorded samples (licences in audio/CREDITS.md): muscle-car
   idle loop + steady drive loop crossfaded by RPM, real SS2000 siren
   loop, real tyre skid loop, crash + rev one-shots. Lazy-loaded after
   the first gesture; synth engine/siren remain the fallback until
   each buffer lands (and forever if fetch/decode fails). */
var SAMPLE_FILES={idle:"audio/engine-idle.wav?v=s20270101-19",
  drive:"audio/engine-drive.wav?v=s20270101-19",
  rev:"audio/engine-rev.mp3?v=s20270101-19",
  siren:"audio/siren.wav?v=s20270101-19",
  skid:"audio/skid.wav?v=s20270101-19",
  crash:"audio/crash.mp3?v=s20270101-19"};
var sampleBuffers={},sampleLoops={},samplesLoading=false;
function sampleReady(name){return !!sampleBuffers[name];}
/* Pure mix: idle dominates at rest, drive loop takes over with RPM;
   playbackRate tracks RPM so pitch rises through each gear and drops
   on upshift, exactly like engineParams. Gains are pre-sfxGain. */
function sampleMix(ep,speed,duck){
  var rpmFrac=Math.max(0,Math.min(1,(ep.rpm-820)/5380));
  var driveW=Math.max(0,Math.min(1,(rpmFrac-0.12)/0.45));
  /* speed floor: an upshift drops RPM, not the car — drive loop
     must not collapse back to idle timbre while accelerating */
  driveW=Math.max(driveW,Math.min(1,speed/34)*0.8);
  var base=(0.05+ep.load*0.075+Math.min(1,speed/34)*0.03)*(duck?0.6:1);
  return {
    idleGain:Math.round(base*Math.sqrt(Math.max(0,1-driveW*driveW))*1000)/1000,
    driveGain:Math.round(base*driveW*1000)/1000,
    idleRate:Math.round((0.82+rpmFrac*0.9)*100)/100,
    driveRate:Math.round((0.55+rpmFrac*0.75)*100)/100,
    skidGain:Math.round(Math.max(ep.driftGain*2.4,ep.brakeGain*2.2)*1000)/1000,
    skidRate:Math.round((0.85+Math.min(1,speed/30)*0.5)*100)/100
  };
}
function startSampleLoop(name){
  if(!AC||sampleLoops[name]||!sampleBuffers[name])return;
  var src=AC.createBufferSource();src.buffer=sampleBuffers[name];
  src.loop=true; /* WAV loops: baked crossfade, exact 0..duration */
  var g=AC.createGain();g.gain.value=0;
  src.connect(g);g.connect(sfxGain);src.start();
  sampleLoops[name]={src:src,gain:g};
}
function loadSamples(){
  if(!AC||samplesLoading||typeof fetch!=="function")return;
  samplesLoading=true;
  Object.keys(SAMPLE_FILES).forEach(function(name){
    fetch(SAMPLE_FILES[name]).then(function(r){
      if(!r.ok)throw new Error(r.status);return r.arrayBuffer();
    }).then(function(buf){
      return AC.decodeAudioData(buf);
    }).then(function(decoded){
      sampleBuffers[name]=decoded;
      if(name==="idle"||name==="drive"||name==="skid")startSampleLoop(name);
      if(name==="siren")sirenVoices.forEach(function(v){
        if(v.sampleSrc)return;
        var src=AC.createBufferSource();src.buffer=decoded;src.loop=true;
        src.connect(v.sampleGain);
        /* phase-offset second voice so two sirens do not sum coherently */
        src.start(0,sirenVoices.indexOf(v)*2.5%decoded.duration);
        v.sampleSrc=src;
      });
    }).catch(function(){/* synth fallback stays */});
  });
}
function playSample(name,scale,rate){
  if(!AC||!sampleBuffers[name]||muted||sfxVolume===0)return false;
  try{
    var src=AC.createBufferSource();src.buffer=sampleBuffers[name];
    src.playbackRate.value=rate||1;
    var g=AC.createGain();g.gain.value=Math.min(1,scale||1);
    src.connect(g);g.connect(sfxGain);src.start();
    return true;
  }catch(e){return false;}
}
/* iOS Safari parks the context in "interrupted" (call, Siri, route
   change, backgrounding, memory pressure during a city bake), not
   "suspended". Every resume check used to test ==="suspended", so
   once interrupted, no tap/swipe ever revived audio: Seattle (boot
   city, played first) sounded fine, later cities were silent for
   the rest of the session. One helper, every path goes through it. */
function audioNeedsResume(state){
  return state==="suspended"||state==="interrupted";
}
var lastAudioResumeAt=0;
function resumeAudio(force){
  if(!AC||!userGestured||document.hidden)return false;
  if(!audioNeedsResume(AC.state))return false;
  var now=Date.now();
  /* Throttle background attempts only: a real gesture is the one
     resume iOS honours, it must never be starved by the throttle. */
  if(!force&&now-lastAudioResumeAt<200)return false;
  lastAudioResumeAt=now;
  try{
    var r=AC.resume();
    if(r&&r.catch)r.catch(function(){});
  }catch(e){return false;}
  return true;
}
function ensureAudio(){
  if(!userGestured||AC)return AC;
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    var comp=AC.createDynamicsCompressor();
    comp.threshold.value=-18;comp.ratio.value=8;
    comp.connect(AC.destination);
    masterGain=AC.createGain();
    masterGain.gain.value=muted?0:0.9;
    masterGain.connect(comp);
    sfxGain=AC.createGain();sfxGain.gain.value=sfxVolume;
    sfxGain.connect(masterGain);
    /* Procedural engine (no samples: licence-clean, 0KB): fundamental
       + sub + harmonic oscillators through an exhaust lowpass, plus
       filtered-noise wind and tyre scrub. Nodes are created once and
       reused across restarts — nothing leaks per run. */
    var lp=AC.createBiquadFilter();lp.type="lowpass";lp.frequency.value=430;
    lp.Q.value=0.7;
    engineGain=AC.createGain();engineGain.gain.value=0;
    lp.connect(engineGain);engineGain.connect(sfxGain);
    function engOsc(type,freq,gainVal){
      var o=AC.createOscillator();o.type=type;o.frequency.value=freq;
      var g=AC.createGain();g.gain.value=gainVal;
      o.connect(g);g.connect(lp);o.start();
      return {osc:o,gain:g};
    }
    var noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);sharedNoiseBuf=noiseBuf;
    var nd=noiseBuf.getChannelData(0),seedN=22222;
    for(var ni=0;ni<nd.length;ni++){
      seedN=(seedN*16807)%2147483647;
      nd[ni]=(seedN/2147483647)*2-1;
    }
    function noiseVoice(filterType,freq,q){
      var src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;
      var f=AC.createBiquadFilter();f.type=filterType;f.frequency.value=freq;
      f.Q.value=q;
      var g=AC.createGain();g.gain.value=0;
      src.connect(f);f.connect(g);g.connect(sfxGain);src.start();
      return {src:src,filter:f,gain:g};
    }
    engineNodes={
      fund:engOsc("sawtooth",55,0.5),
      sub:engOsc("square",27.5,0.34),
      harm:engOsc("sawtooth",110,0.16),
      filter:lp,
      wind:noiseVoice("bandpass",700,0.6),
      scrub:noiseVoice("highpass",2400,0.8),
      /* rain: low body + high patter, gains from rainAudioGain */
      rainBody:noiseVoice("lowpass",820,0.4),
      rainPatter:noiseVoice("highpass",3400,0.5),
      intake:noiseVoice("bandpass",1150,1.1),
      exhaust:noiseVoice("lowpass",260,0.6),
      drift:noiseVoice("bandpass",1750,0.9),
      brake:noiseVoice("bandpass",2900,7),
      city:noiseVoice("lowpass",520,0.35),
      cityAir:noiseVoice("bandpass",2100,0.45)
    };
    /* brake squeal is a narrow resonant tone over filtered noise */
    var bq=AC.createOscillator();bq.type="sine";bq.frequency.value=2850;
    var bqg=AC.createGain();bqg.gain.value=0;
    bq.connect(bqg);bqg.connect(sfxGain);bq.start();
    engineNodes.brakeTone={osc:bq,gain:bqg};
    engineOsc=engineNodes.fund.osc;
    /* two siren voices max: nearest cops only, never noise soup */
    for(var i=0;i<2;i++){
      var osc=AC.createOscillator();osc.type="sine";osc.frequency.value=800;
      var g=AC.createGain();g.gain.value=0;
      var pan=AC.createStereoPanner?AC.createStereoPanner():null;
      var harm=AC.createOscillator();harm.type="triangle";harm.frequency.value=1600;
      var hg=AC.createGain();hg.gain.value=0;
      osc.connect(g);harm.connect(hg);hg.connect(g);
      var sampleGain=AC.createGain();sampleGain.gain.value=0;
      if(pan){g.connect(pan);sampleGain.connect(pan);pan.connect(sfxGain);}
      else{g.connect(sfxGain);sampleGain.connect(sfxGain);}
      osc.start();harm.start();
      sirenVoices.push({osc:osc,harm:harm,harmGain:hg,gain:g,pan:pan,
        sampleGain:sampleGain,sampleSrc:null,prevDist:null});
    }
    /* Recover the moment iOS interrupts us (if visible); the next
       gesture and the per-frame updateAudio attempt are backstops
       for when resume needs a user gesture. */
    AC.onstatechange=function(){resumeAudio();};
    loadSamples();
  }catch(e){
    /* half-built graph must not poison the retry on next gesture */
    AC=null;masterGain=null;sfxGain=null;engineGain=null;
    engineNodes=null;sirenVoices=[];sampleLoops={};
    samplesLoading=false;
  }
  return AC;
}
function beep(f,dur,type,vol){
  if(muted||(G&&G.sim)||!ensureAudio())return;
  try{
    resumeAudio(true);
    var o=AC.createOscillator(),g=AC.createGain();
    o.type=type||"sine";o.frequency.value=f;
    g.gain.setValueAtTime(vol||0.06,AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+(dur||0.12));
    o.connect(g);g.connect(sfxGain);o.start();o.stop(AC.currentTime+(dur||0.12));
    var h=AC.createOscillator(),hg=AC.createGain();h.type="sine";
    h.frequency.value=f*2;hg.gain.setValueAtTime((vol||0.06)*0.28,AC.currentTime);
    hg.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+(dur||0.12)*0.7);
    h.connect(hg);hg.connect(sfxGain);h.start();h.stop(AC.currentTime+(dur||0.12));
  }catch(e){}
}
/* ---- original synthesized SFX (Mixkit-style, no samples) ----
   Every sound below is generated in WebAudio from oscillators and
   a seeded noise buffer created in code. No audio files, no copied
   recordings, nothing to licence or exclude from an OSS pack.
   Recipes are layered like stock SFX: body + transient + tail. */
var SFX_RECIPES=["ignition","horn","brake","drift","crash","glass",
  "door","driveby","rain","city","radio","ui"];
var sfxPrev={phase:null,time:0,seen:false,hornAt:-99,crashAt:-99,
  radioAt:-99,cityAt:0};
function synthTone(freq,endFreq,at,dur,type,peak,pan){
  var o=AC.createOscillator(),g=AC.createGain();
  o.type=type||"sine";o.frequency.setValueAtTime(Math.max(20,freq),at);
  if(endFreq)o.frequency.exponentialRampToValueAtTime(
    Math.max(20,endFreq),at+dur);
  g.gain.setValueAtTime(0.0001,at);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002,peak),at+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
  o.connect(g);
  if(pan&&AC.createStereoPanner){var pn=AC.createStereoPanner();
    pn.pan.value=Math.max(-0.85,Math.min(0.85,pan));
    g.connect(pn);pn.connect(sfxGain);}else g.connect(sfxGain);
  o.start(at);o.stop(at+dur+0.03);
}
function synthNoise(at,dur,filterType,freq,endFreq,q,peak,pan){
  if(!sharedNoiseBuf)return;
  var src=AC.createBufferSource();src.buffer=sharedNoiseBuf;src.loop=true;
  src.playbackRate.value=0.85+Math.random()*0.3;
  var f=AC.createBiquadFilter();f.type=filterType;f.Q.value=q||0.7;
  f.frequency.setValueAtTime(freq,at);
  if(endFreq)f.frequency.exponentialRampToValueAtTime(endFreq,at+dur);
  var g=AC.createGain();
  g.gain.setValueAtTime(0.0001,at);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002,peak),at+0.015);
  g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
  src.connect(f);f.connect(g);
  if(pan&&AC.createStereoPanner){var pn=AC.createStereoPanner();
    pn.pan.value=Math.max(-0.85,Math.min(0.85,pan));
    g.connect(pn);pn.connect(sfxGain);}else g.connect(sfxGain);
  src.start(at,Math.random()*1.2);src.stop(at+dur+0.03);
}
function playSfx(name,scale,rate){
  if(muted||sfxVolume===0||document.hidden||(G&&G.sim)||!AC||!sfxGain)return false;
  scale=Math.max(0,Math.min(1.2,scale===undefined?1:scale));
  /* stock-SFX presence: one-shots sit above the engine bed */
  scale*=({horn:2.2,radio:2.4,city:2,ui:1.7,glass:1.8,door:1.35,
    ignition:1.6,driveby:1.9,crash:1.35,brake:1.6,drift:1.6,rain:1.4}[name]||1);
  rate=rate||1;
  /* real recordings first for crash + ignition rev */
  if(name==="crash"&&playSample("crash",Math.min(1,scale*0.62),rate))return true;
  if(name==="ignition"&&playSample("rev",Math.min(1,scale*0.28),rate))return true;
  try{
    resumeAudio();
    var t=AC.currentTime+0.01,i;
    if(name==="ignition"){
      for(i=0;i<5;i++)synthNoise(t+i*0.11,0.07,"bandpass",900,500,2,0.05*scale);
      synthTone(72*rate,150*rate,t+0.08,0.62,"sawtooth",0.055*scale);
      synthTone(36*rate,76*rate,t+0.08,0.62,"square",0.045*scale);
      synthNoise(t+0.5,0.45,"lowpass",420,900,0.6,0.07*scale);
      synthTone(165*rate,120*rate,t+0.55,0.4,"sawtooth",0.035*scale);
    }else if(name==="horn"){
      [370,466].forEach(function(f){
        synthTone(f*rate,f*rate*0.99,t,0.42,"square",0.045*scale);
        synthTone(f*2*rate,f*2*rate,t,0.36,"triangle",0.018*scale);});
      synthNoise(t,0.1,"bandpass",1500,900,1,0.015*scale);
    }else if(name==="brake"){
      synthTone(2750*rate,2350*rate,t,0.55,"sine",0.02*scale);
      synthNoise(t,0.55,"bandpass",2900,2400,6,0.025*scale);
    }else if(name==="drift"){
      synthNoise(t,0.7,"bandpass",900,2100,1.1,0.05*scale);
      synthNoise(t+0.08,0.55,"highpass",2600,3400,0.7,0.02*scale);
    }else if(name==="crash"){
      synthNoise(t,0.55,"lowpass",900,120,0.5,0.22*scale);
      synthTone(95,38,t,0.5,"sine",0.2*scale);
      synthNoise(t+0.02,0.28,"bandpass",1800,700,1.4,0.1*scale);
      for(i=0;i<4;i++)synthNoise(t+0.08+i*0.07,0.12,"bandpass",
        700+i*260,300,3,0.035*scale,(i%2?0.4:-0.4));
    }else if(name==="glass"){
      for(i=0;i<9;i++)synthTone((2600+Math.random()*3600)*rate,0,
        t+Math.random()*0.22,0.16+Math.random()*0.2,"sine",
        0.022*scale,Math.random()*1.2-0.6);
      synthNoise(t,0.25,"highpass",5200,7000,0.6,0.035*scale);
    }else if(name==="door"){
      synthTone(105,52,t,0.28,"sine",0.14*scale);
      synthNoise(t,0.16,"lowpass",650,180,0.7,0.11*scale);
      synthNoise(t+0.07,0.06,"bandpass",2100,1200,4,0.045*scale);
    }else if(name==="driveby"){
      synthNoise(t,1.5,"bandpass",420,1500,0.8,0.075*scale,-0.7);
      synthNoise(t+0.55,0.95,"bandpass",1500,380,0.8,0.06*scale,0.7);
      synthTone(110,62,t,1.4,"sawtooth",0.025*scale);
    }else if(name==="rain"){
      synthNoise(t,1.6,"lowpass",900,700,0.4,0.045*scale);
      synthNoise(t,1.6,"highpass",3600,3000,0.5,0.025*scale);
    }else if(name==="city"){
      synthNoise(t,2.2,"lowpass",480,380,0.35,0.04*scale);
      synthTone(392,392,t+0.5,0.28,"square",0.008*scale,-0.5);
      synthTone(330,330,t+1.25,0.24,"square",0.006*scale,0.55);
    }else if(name==="radio"){
      synthNoise(t,0.09,"bandpass",1500,1500,1.5,0.05*scale);
      synthTone(1320,1320,t+0.1,0.07,"sine",0.035*scale);
      synthNoise(t+0.2,0.42,"bandpass",1150,900,2.2,0.032*scale);
      for(i=0;i<3;i++)synthTone(620+i*90,560+i*70,t+0.24+i*0.13,
        0.08,"square",0.012*scale);
      synthTone(880,880,t+0.68,0.06,"sine",0.028*scale);
      synthNoise(t+0.76,0.08,"bandpass",1500,1500,1.5,0.04*scale);
    }else if(name==="ui"){
      synthTone(740*rate,980*rate,t,0.11,"sine",0.035*scale);
      synthTone(1480*rate,1960*rate,t,0.08,"sine",0.012*scale);
    }else return false;
    return true;
  }catch(e){return false;}
}
/* Pure bed levels for gates: beds sit under engine/siren and duck
   further while seen, so siren direction is never masked. */
function sfxBedGains(rainIntensity,duck,playing){
  if(!playing)return {rain:0,city:0,cityAir:0};
  var ri=Math.max(0,Math.min(1,rainIntensity||0));
  return {
    rain:Math.round(0.05*ri*(duck?0.45:1)*1000)/1000,
    city:Math.round(0.016*(duck?0.35:1)*1000)/1000,
    cityAir:Math.round(0.006*(duck?0.35:1)*1000)/1000
  };
}
function updateSfxBeds(playing,duck){
  if(!engineNodes)return;
  var ri=(typeof RAIN!=="undefined"&&RAIN)?RAIN.intensity:0;
  var gains=sfxBedGains(ri,duck,playing&&!muted);
  engineNodes.city.gain.gain.setTargetAtTime(gains.city,AC.currentTime,0.4);
  engineNodes.cityAir.gain.gain.setTargetAtTime(
    gains.cityAir,AC.currentTime,0.4);
  /* occasional distant city life, never during a chase duck */
  if(playing&&!duck&&G&&G.time>sfxPrev.cityAt){
    sfxPrev.cityAt=G.time+9+Math.random()*10;
    if(Math.random()<0.55)playSfx("city",0.55);
  }
}
/* Event one-shots from state transitions, observed in updateAudio
   so sim/AI/render code stays untouched. */
function sfxEvents(){
  if(!G||G.sim)return;
  var prev=sfxPrev;
  var restarted=G.phase==="playing"&&
    (prev.phase!=="playing"||G.time<prev.time-0.5);
  if(restarted){prev.radioAt=prev.hornAt=prev.crashAt=-99;prev.cityAt=0;
    playSfx("ignition",0.9);}
  if(G.phase==="escaped"&&prev.phase==="playing"){
    playSfx("driveby",1);
    setTimeout(function(){playSfx("door",0.8);},900);
  }
  if(G.phase==="busted"&&prev.phase==="playing"){
    playSfx("crash",0.8);playSfx("radio",0.7);
    setTimeout(function(){playSfx("door",1);},550);
  }
  if(G.phase==="playing"&&G.seenNow&&!prev.seen){
    if(G.time-prev.radioAt>4){
      prev.radioAt=G.time;playSfx("radio",0.75);
    }
    if(G.player.speed>8&&G.time-prev.hornAt>7){
      prev.hornAt=G.time;playSfx("horn",0.8,0.96+Math.random()*0.08);
    }
  }
  if(G.phase==="playing"&&G.seenNow&&G.time-prev.radioAt>11){
    prev.radioAt=G.time;playSfx("radio",0.45);
  }
  prev.phase=G.phase;prev.time=G.time;prev.seen=!!G.seenNow;
}
function setSfxVolume(v){
  sfxVolume=Math.max(0,Math.min(1,v));
  try{localStorage.setItem("slipline-sfx-volume",String(sfxVolume));}catch(e){}
  if(sfxGain&&AC)sfxGain.gain.setTargetAtTime(sfxVolume,AC.currentTime,0.03);
  var label="Effects: "+(sfxVolume===0?"off":
    sfxVolume<0.45?"low":sfxVolume<0.92?"med":"high");
  ["pauseSfxBtn"].forEach(function(id){
    var b=document.getElementById(id);
    if(b){b.textContent=label;
      b.setAttribute("aria-pressed",sfxVolume>0?"true":"false");}});
}
function cycleSfxVolume(){
  setSfxVolume(sfxVolume>0.92?0.85:sfxVolume>0.45?0.35:
    sfxVolume>0?0:1);
  if(sfxVolume>0)playSfx("ui",0.8);
}
try{
  var _psb=document.getElementById("pauseSoundBtn");
  if(_psb&&_psb.parentNode&&document.createElement){
    var _sfxb=document.createElement("button");
    _sfxb.id="pauseSfxBtn";_sfxb.type="button";
    _sfxb.setAttribute("aria-label","Sound effects volume");
    _sfxb.addEventListener("click",function(){cycleSfxVolume();});
    if(_psb.nextSibling)_psb.parentNode.insertBefore(_sfxb,_psb.nextSibling);
    else _psb.parentNode.appendChild(_sfxb);
  }
}catch(e){}
setSfxVolume(sfxVolume);
/* Siren character by city family: European two-tone, North American
   wail/yelp, Indian/Pacific fast wail. Frequencies still come from
   each city theme; this only shapes sweep + harmonic content. */
function sirenStyleFor(cityId){
  var id=String(cityId||"");
  if(/london|paris/.test(id))return {kind:"two-tone",harmonic:0.32};
  if(/mumbai|delhi|bengaluru|chennai|pondicherry|tokyo|sydney/.test(id))
    return {kind:"fast-wail",harmonic:0.2};
  if(/dubai/.test(id))return {kind:"yelp",harmonic:0.24};
  return {kind:"wail",harmonic:0.14};
}
function sirenFreqFor(style,siren,phase,yelp){
  var lo=siren.wailLowHz,hi=siren.wailHighHz;
  if(style.kind==="two-tone"&&!yelp)
    return (phase%1)<0.5?lo+(hi-lo)*0.18:lo+(hi-lo)*0.82;
  var sweep=0.5-0.5*Math.cos(phase*Math.PI*2);
  if(style.kind==="fast-wail")sweep=Math.pow(sweep,0.75);
  return lo+(hi-lo)*sweep;
}
/* Police visibility = siren audibility (Ganesh, 2026-12-30): a cop,
   its cone and its edge arrow render only within SIREN_RADIUS metres,
   fading in across the outer 40m — no pop. Siren gain reaches zero
   at exactly the same radius, so hear it => see it or its arrow;
   can't hear it => not shown. 230m exceeds the longest sight cone
   (178m), so detection can never start on a hidden cop; FOLLOW/CHASE
   cops are always visible+audible regardless of distance. Muting
   changes nothing visual. Render+audio only: sim/AI unchanged. */
/* Single answers (spec contradictions resolved):
   - Visibility: a cop renders (body, cone, badge, edge arrow) only
     within SIREN_RADIUS 230m — the same radius you can hear. FOLLOW/
     CHASE badges exist only inside it; beyond it, nothing is shown.
   - Chase speed: player 37 m/s x road-class mult; cop chase top =
     37 + level chaseBonus [-0.3,-0.15,0.05,0.1,0.35] (sawtooth),
     pursuer-capped, separation decay past 110m. One formula, TUNING.
   - Swipe timing: queue any time before the junction; last swipe
     wins; 150ms late accept at the committed junction; queue expires
     after run-to-junction + 0.85s; unavailable turn rejected at once
     with feedback, never carried to a later junction.
   - One-way U-turn: always allowed (escape valve); on one-way levels
     it is wrong-way driving — eye fills 2.5x faster. Police obey. */
var SIREN_RADIUS=230,SIREN_FADE=40;
function policeEngaged(pol){
  return pol.following||pol.mode==="chase"||pol.seesNow||pol.eye>0.02;
}
function policeAlpha(pol){
  if(!G||policeEngaged(pol))return 1;
  var d=Math.hypot(pol.x-G.player.x,pol.y-G.player.y);
  return Math.max(0,Math.min(1,(SIREN_RADIUS-d)/SIREN_FADE));
}
function sirenGainFor(pol){
  var d=(pol.distToPlayer!==undefined&&isFinite(pol.distToPlayer))?
    pol.distToPlayer:(G?Math.hypot(pol.x-G.player.x,pol.y-G.player.y):1e9);
  var base=pol.mode==="chase"?0.026:pol.visible?0.013:
    (pol.mode==="search"||pol.mode==="investigate")?0.01:0.007;
  var fall=Math.max(0,1-d/SIREN_RADIUS);
  if(policeEngaged(pol))fall=Math.max(0.25,fall);
  if(G&&G.sirenDuckUntil&&G.time<G.sirenDuckUntil)fall*=0.25; /* sirens fade as you slip away */
  return base*fall;
}
function setMuted(m){
  muted=!!m;
  try{localStorage.setItem("slipline-muted",muted?"1":"0");}catch(e){}
  if(masterGain&&AC)masterGain.gain.setTargetAtTime(muted?0:0.9,AC.currentTime,0.03);
  if(!muted)resumeAudio(true);
  var mb=document.getElementById("muteBtn");
  if(mb)mb.innerHTML=muted?"&#8709;":"&#9834;";
  var pb=document.getElementById("pauseSoundBtn");
  if(pb)pb.textContent="Sound: "+(muted?"off":"on");
  var msb=document.getElementById("menuSoundBtn");
  if(msb){msb.innerHTML=muted?"&#8709;":"&#9834;";
    msb.setAttribute("aria-pressed",muted?"false":"true");}
}
/* Engine model: speed -> gear -> RPM (drops on each upshift), load
   from acceleration, exhaust filter opens with RPM/load. Pure
   function so idle/accel/shift/top-speed values are testable without
   ears. Fundamental = firing frequency (rpm/60 * cylinders/2). */
function engineParams(speed,accel,turnRate,duck,eng){
  eng=eng||{cylinders:6,idleRpm:820,redlineRpm:6200,exhaustHz:420,roughness:0.5};
  var gearTops=[0,10,17,25,33,46],gear=1;
  while(gear<5&&speed>gearTops[gear])gear++;
  var lo=gearTops[gear-1],hi=gearTops[gear];
  var frac=Math.max(0,Math.min(1,(speed-lo)/Math.max(1,hi-lo)));
  var load=Math.max(0,Math.min(1,0.35+accel/14));
  var rpm=eng.idleRpm+(eng.redlineRpm-eng.idleRpm)*
    Math.pow(frac,0.82)*(0.72+0.28*load);
  if(speed<0.4)rpm=eng.idleRpm*(1+0.03*Math.sin(performance.now()/90));
  var freq=rpm/60*(eng.cylinders/2);
  return {
    gear:gear,rpm:Math.round(rpm),freq:Math.round(freq*10)/10,
    filterHz:Math.round(eng.exhaustHz+ (rpm-eng.idleRpm)*0.42+load*260),
    gain:Math.round((0.016+load*0.02+frac*0.008)*(duck?0.55:1)*1000)/1000,
    windGain:Math.round(Math.pow(Math.min(1,speed/34),2)*0.02*1000)/1000,
    scrubGain:Math.round(Math.max(0,Math.min(1,
      (Math.abs(turnRate)-0.55)*1.4))*Math.min(1,speed/22)*0.018*1000)/1000,
    driftGain:Math.round(Math.max(0,Math.min(1,
      (Math.abs(turnRate)-0.35)*1.1))*Math.min(1,speed/20)*0.03*1000)/1000,
    brakeGain:Math.round(Math.max(0,Math.min(1,(-accel-7)/18))*
      Math.min(1,speed/16)*0.022*1000)/1000,
    intakeGain:Math.round(load*Math.min(1,speed/24)*0.014*1000)/1000,
    exhaustGain:Math.round((0.008+load*0.02)*1000)/1000,
    load:Math.round(load*100)/100
  };
}
function updateAudioCore(){
  if(!AC||!engineGain)return;
  sfxEvents();
  var t=AC.currentTime;
  var active=!muted&&!document.hidden&&G&&G.phase==="playing"&&!G.sim;
  if(!active){
    engineGain.gain.setTargetAtTime(0,t,0.08);
    if(engineNodes){
      engineNodes.wind.gain.gain.setTargetAtTime(0,t,0.08);
      engineNodes.scrub.gain.gain.setTargetAtTime(0,t,0.05);
      ["intake","exhaust","drift","brake","city","cityAir"].forEach(
        function(k){engineNodes[k].gain.gain.setTargetAtTime(0,t,0.08);});
      engineNodes.brakeTone.gain.gain.setTargetAtTime(0,t,0.05);
      if(engineNodes.rainBody){
        engineNodes.rainBody.gain.gain.setTargetAtTime(0,t,0.1);
        engineNodes.rainPatter.gain.gain.setTargetAtTime(0,t,0.1);
      }
    }
    sirenVoices.forEach(function(v){v.gain.gain.setTargetAtTime(0,t,0.08);
      if(v.sampleGain)v.sampleGain.gain.setTargetAtTime(0,t,0.08);v.prevDist=null;});
    Object.keys(sampleLoops).forEach(function(k){
      sampleLoops[k].gain.gain.setTargetAtTime(0,t,0.08);});
    updateSfxBeds(false,false);
    return;
  }
  var p=G.player;
  var speedBefore=prevPlayerSpeed;
  var accel=(p.speed-prevPlayerSpeed)*30;
  var turnRate=angDiff(p.heading,prevPlayerHeading)*30;
  prevPlayerSpeed=p.speed;prevPlayerHeading=p.heading;
  var duck=G.seenNow||G.busted>0.35;
  var ep=engineParams(p.speed,accel,(p.slip||0)*5,duck,
    currentTheme&&currentTheme.engine);
  lastEngineParams=ep;
  if(engineNodes){
    engineNodes.fund.osc.frequency.setTargetAtTime(ep.freq,t,0.045);
    engineNodes.sub.osc.frequency.setTargetAtTime(ep.freq/2,t,0.045);
    engineNodes.harm.osc.frequency.setTargetAtTime(ep.freq*2.02,t,0.045);
    engineNodes.filter.frequency.setTargetAtTime(ep.filterHz,t,0.07);
    engineNodes.wind.gain.gain.setTargetAtTime(ep.windGain,t,0.15);
    engineNodes.wind.filter.frequency.setTargetAtTime(500+p.speed*26,t,0.15);
    engineNodes.scrub.gain.gain.setTargetAtTime(ep.scrubGain,t,0.05);
    engineNodes.intake.gain.gain.setTargetAtTime(ep.intakeGain,t,0.09);
    engineNodes.intake.filter.frequency.setTargetAtTime(
      650+ep.rpm*0.22,t,0.09);
    engineNodes.exhaust.gain.gain.setTargetAtTime(ep.exhaustGain,t,0.09);
    engineNodes.exhaust.filter.frequency.setTargetAtTime(
      180+ep.rpm*0.045,t,0.09);
    engineNodes.drift.gain.gain.setTargetAtTime(ep.driftGain,t,0.06);
    engineNodes.drift.filter.frequency.setTargetAtTime(
      1300+p.speed*45,t,0.08);
    engineNodes.brake.gain.gain.setTargetAtTime(ep.brakeGain,t,0.05);
    engineNodes.brakeTone.gain.gain.setTargetAtTime(ep.brakeGain*0.55,t,0.05);
    engineNodes.brakeTone.osc.frequency.setTargetAtTime(
      2550+Math.min(700,p.speed*14),t,0.08);
    if(engineNodes.rainBody&&typeof rainAudioGain==="function"){
      var rg=rainAudioGain(p.speed,duck);
      engineNodes.rainBody.gain.gain.setTargetAtTime(rg.body,t,0.25);
      engineNodes.rainPatter.gain.gain.setTargetAtTime(rg.patter,t,0.25);
      engineNodes.rainBody.filter.frequency.setTargetAtTime(
        700+rg.body*9000,t,0.3);
    }
  }
  /* recorded engine layers; synth drops to a faint sub layer once
     both loops are in, so the car sounds recorded, not synthesized */
  var sm=sampleMix(ep,p.speed,duck);
  var recorded=sampleReady("idle")||sampleReady("drive");
  if(sampleLoops.idle){
    sampleLoops.idle.gain.gain.setTargetAtTime(sm.idleGain,t,0.09);
    sampleLoops.idle.src.playbackRate.setTargetAtTime(sm.idleRate,t,0.06);
  }
  if(sampleLoops.drive){
    sampleLoops.drive.gain.gain.setTargetAtTime(sm.driveGain,t,0.09);
    sampleLoops.drive.src.playbackRate.setTargetAtTime(sm.driveRate,t,0.06);
  }
  if(sampleLoops.skid){
    sampleLoops.skid.gain.gain.setTargetAtTime(sm.skidGain,t,0.05);
    sampleLoops.skid.src.playbackRate.setTargetAtTime(sm.skidRate,t,0.08);
  }
  engineGain.gain.setTargetAtTime(ep.gain*(recorded?0.3:1),t,0.09);
  updateSfxBeds(true,duck);
  /* ram/crash thud: violent speed loss at pace, throttled */
  if(accel<-58&&speedBefore>11&&G.time-sfxPrev.crashAt>1.4){
    sfxPrev.crashAt=G.time;
    playSfx("crash",Math.min(1,speedBefore/26));
    playSfx("glass",0.55);
  }
  /* exhaust pops on lift-off / hard braking */
  feel.popCd-=1/30;
  if(accel<-16&&p.speed>17&&feel.popCd<=0){
    feel.popCd=0.22+Math.random()*0.25;
    try{
      var po=AC.createOscillator(),pg=AC.createGain();
      po.type="square";po.frequency.setValueAtTime(140+Math.random()*60,t);
      po.frequency.exponentialRampToValueAtTime(55,t+0.07);
      pg.gain.setValueAtTime(0.028,t);
      pg.gain.exponentialRampToValueAtTime(0.0001,t+0.08);
      po.connect(pg);pg.connect(sfxGain);po.start(t);po.stop(t+0.09);
    }catch(e){}
  }
  var siren=(currentTheme&&currentTheme.siren)||
    {wailLowHz:650,wailHighHz:1450,wailRateHz:0.16,yelpRateHz:2.6};
  var cands=G.police.filter(function(pol){
    return policeEngaged(pol)||pol.distToPlayer<SIREN_RADIUS;
  }).sort(function(a,b){
    return ((policeEngaged(b)?1:0)-(policeEngaged(a)?1:0))||
      a.distToPlayer-b.distToPlayer;}).slice(0,2);
  sirenVoices.forEach(function(v,i){
    var pol=cands[i];
    if(!pol){v.gain.gain.setTargetAtTime(0,t,0.1);
      if(v.sampleGain)v.sampleGain.gain.setTargetAtTime(0,t,0.1);
      v.prevDist=null;return;}
    var d=pol.distToPlayer;
    var closing=v.prevDist===null?0:(v.prevDist-d)*30;
    v.prevDist=d;
    var doppler=Math.max(0.92,Math.min(1.09,1+closing/320));
    var yelp=G.busted>0.55||d<42;
    var style=sirenStyleFor(currentMap&&currentMap.id);
    var rate=yelp||style.kind==="yelp"?siren.yelpRateHz:
      style.kind==="two-tone"?0.72:
      style.kind==="fast-wail"?siren.wailRateHz*1.7:siren.wailRateHz;
    var phase=(performance.now()/1000)*rate+i*0.37;
    var freq=sirenFreqFor(style,siren,phase,yelp)*doppler;
    v.osc.type=style.kind==="two-tone"?"triangle":"sine";
    v.osc.frequency.setTargetAtTime(freq,t,style.kind==="two-tone"?0.012:0.045);
    v.harm.frequency.setTargetAtTime(freq*2.01,t,0.045);
    v.harmGain.gain.setTargetAtTime(style.harmonic,t,0.1);
    var vol=sirenGainFor(pol)*(i===0?1:0.55);
    /* real SS2000 wail loop where the style is a wail; London/Paris
       two-tone keeps the synth (a wail recording cannot two-tone).
       Yelp = same recording cycled faster; doppler bends rate. */
    var useSample=!!v.sampleSrc&&style.kind!=="two-tone";
    if(v.sampleSrc){
      /* rate cap: yelp cycles faster in reality without pitch jump;
         a recording cannot, so keep pitch believable */
      var sRate=(yelp||style.kind==="yelp"?1.15:
        style.kind==="fast-wail"?1.2:1)*doppler;
      v.sampleSrc.playbackRate.setTargetAtTime(sRate,t,0.1);
      v.sampleGain.gain.setTargetAtTime(useSample?vol*3.5:0,t,0.12);
    }
    v.gain.gain.setTargetAtTime(useSample?0:vol,t,0.12);
    if(v.pan){
      var rel=Math.atan2(pol.y-p.y,pol.x-p.x)-p.heading;
      v.pan.pan.setTargetAtTime(Math.max(-0.85,Math.min(0.85,-Math.sin(rel))),t,0.1);
    }
  });
}
/* Guarded entry: frame() calls updateAudio() then queues the next
   rAF, so an audio exception would freeze the whole game. A layer
   failure is logged once and contained; engine/siren keep playing
   even if a later layer (car synth, music) breaks, and vice versa. */
var audioLayerErrorLogged={};
function guardAudioLayer(name,fn){
  try{fn();}catch(e){
    if(!audioLayerErrorLogged[name]){
      audioLayerErrorLogged[name]=true;
      if(typeof console!=="undefined"&&console.error)
        console.error("slipline audio layer failed: "+name,e);
    }
  }
}
function updateAudio(){
  if(!AC)return;
  /* Mid-chase interruption with no tap coming: try here too
     (throttled in resumeAudio; iOS may still wait for a gesture,
     which the handlers below then provide). */
  if(audioNeedsResume(AC.state))resumeAudio();
  guardAudioLayer("core",updateAudioCore);
}
["pointerdown","keydown","touchstart"].forEach(function(ev){
  window.addEventListener(ev,function(){
    userGestured=true;
    if(ensureAudio())resumeAudio(true);
  },{passive:true});
});
document.addEventListener("visibilitychange",function(){
  if(document.hidden&&G&&G.phase==="playing"&&!G.sim)togglePause();
  if(!AC)return;
  if(document.hidden){try{AC.suspend();}catch(e){}}
  else resumeAudio(true);
});
window.addEventListener("blur",function(){
  if(G&&G.phase==="playing"&&!G.sim)togglePause();
});

function makeEntity(from,to,speed){
  var ei=edgeBetween(from,to);
  return {from:from,to:to,edge:ei,dist:0,speed:speed||0,
    x:NODES[from].x,y:NODES[from].y,heading:bearing(from,to)};
}
function entityPos(e){
  var a=NODES[e.from],b=NODES[e.to],L=EDGES[e.edge].len,t=L?e.dist/L:0;
  e.x=a.x+(b.x-a.x)*t;e.y=a.y+(b.y-a.y)*t;
  if(e._hFrom!==e.from||e._hTo!==e.to){
    e._hFrom=e.from;e._hTo=e.to;
    if(e.from!==e.to)e.heading=Math.atan2(b.y-a.y,b.x-a.x);
  }
  return e;
}
/* Advance along roads; chooseNext(entity,node) returns next node or -1 to stop.
   onArrive(entity,node) may return false to halt (exit/busted). */
function advance(e,dt,chooseNext,onArrive){
  var move=e.speed*dt,guard=0;
  while(move>0&&guard++<8){
    var L=EDGES[e.edge].len,remain=L-e.dist;
    if(move<remain){e.dist+=move;move=0;}
    else{
      move-=remain;
      var node=e.to,prevFrom=e.from,keepHeading=e.heading;
      e.from=node;e.dist=0;entityPos(e);
      e.heading=keepHeading; /* from===to here: atan2(0,0) would face east */
      if(onArrive&&onArrive(e,node)===false){e.dist=0;return;}
      var nxt=chooseNext(e,node,prevFrom);
      if(nxt<0||nxt===node){e.speed=0;e.to=node;return;}
      e.to=nxt;e.edge=edgeBetween(node,nxt);e.dist=0;
    }
  }
  entityPos(e);
}

/* ---- player turn choice ---- */
function outgoing(node,exclude){
  var opts=ADJ[node].filter(function(a){return a.to!==exclude;});
  /* one-way dead end on some maps: reversing out is the only move */
  if(!opts.length)opts=RADJ[node].slice();
  return opts;
}
function straightest(node,heading,exclude){
  var opts=outgoing(node,exclude);
  if(!opts.length)return node;
  var best=opts[0],bd=1e9;
  for(var i=0;i<opts.length;i++){
    var o=opts[i],d=Math.abs(angDiff(o.bearing,heading));
    if(d<bd){bd=d;best=o;}
  }
  return best.to;
}
/* Resolve a queued turn at the player's next junction.
   Human inputs carry an intent (straight/left/right/uturn, relative
   to the car): down ALWAYS U-turns, left/right take that side's road
   even at skewed junctions, up takes the straightest road. No road
   that way = null (rejected with feedback, no speed/queue loss).
   Autoplay/sim queue an exact road bearing with no intent and use
   nearest-road resolution. Ghost arrow, chip and junction execution
   all call this, so they always agree.
   Multiple exits on the same side: candidates are ordered nearest
   the swipe direction first; queueCycle (advanced by a repeated
   same-side swipe at the same junction, queueNode) picks the next
   one and wraps, so swipe/swipe/swipe alternates A/B/A. A cycle
   keyed to another node never applies here (late-swipe override,
   stale queue), so those paths keep nearest-road behaviour. */
function resolveQueue(nodeOverride,prevFromOverride){
  if(!G||G.queueDir===null)return null;
  var p=G.player;
  var node=(nodeOverride!==undefined)?nodeOverride:p.to;
  var prevFrom=(prevFromOverride!==undefined)?prevFromOverride:p.from;
  var opts=outgoing(node,prevFrom);
  if(G.queueIntent){
    if(G.queueIntent==="uturn")return {to:prevFrom,uturn:true};
    var cands=[];
    /* Order (single answer): lowest score, then lowest edge index —
       same input, same order, always. First swipe takes the road
       nearest the swipe direction (straight: straightest); repeated
       same-side swipes walk this list via queueCycle and wrap. */
    for(var ii=0;ii<opts.length;ii++){
      var oo=opts[ii],diff=angDiff(oo.bearing,p.heading);
      if(G.queueIntent==="left"&&diff<0.3)continue;
      if(G.queueIntent==="right"&&diff>-0.3)continue;
      if(G.queueIntent==="straight"&&Math.abs(diff)>1.35)continue;
      var score=(G.queueIntent==="straight")?Math.abs(diff):
        Math.abs(angDiff(oo.bearing,G.queueDir));
      cands.push({o:oo,score:score});
    }
    if(!cands.length)return null;
    cands.sort(function(a,b){
      return Math.abs(a.score-b.score)>1e-9?a.score-b.score:
        a.o.edge-b.o.edge;});
    var idx=(G.queueNode===node)?((G.queueCycle||0)%cands.length):0;
    return {to:cands[idx].o.to,uturn:false};
  }
  var best=null,bd=1e9,bestRaw=1e9;
  var wantTurn=Math.sin(angDiff(G.queueDir,p.heading));
  for(var i=0;i<opts.length;i++){
    var o=opts[i],raw=Math.abs(angDiff(o.bearing,G.queueDir));
    var side=Math.sin(angDiff(o.bearing,p.heading));
    var d=raw-0.34*wantTurn*side;
    if(d<bd){bd=d;best=o;bestRaw=raw;}
  }
  if(best&&bestRaw<1.31)return {to:best.to,uturn:false};
  if(Math.abs(angDiff(G.queueDir,p.heading))>2.0)
    return {to:prevFrom,uturn:true};
  return null;
}
/* Feint (the between-junctions decision): signal one way, then go
   the other while hunted. Units that committed to your first line
   keep that commitment and lose detection; the tail that can see
   you is not fooled. Shared by human swipes and the AUTO/sim
   driver, so the verb the game teaches is the verb sims measure. */
function applyFeint(){
  if(!G||G.noFeint||G.time<(G.feintCdUntil||0))return false;
  G.feintCdUntil=G.time+9;G.feints=(G.feints||0)+1;
  G.feintScore=(G.feintScore||0)+15; /* verb first, score faucet closed */
  G.police.forEach(function(pol){
    if(pol.seesNow)return; /* eyes on you: no feint */
    pol.eye=Math.max(0,pol.eye-0.3);
    if(pol.commitTarget!==null&&pol.commitTarget!==undefined){
      pol.commitUntil=Math.max(pol.commitUntil||0,G.time+4.0);
      pol.feintedUntil=G.time+3.2; /* committed unit drives the wrong line, hesitating */
    }
    pol.searchNode=null;
  });
  if(!G.sim)G.popups.push({x:G.player.x,y:G.player.y,at:G.time,
    text:"FEINT +15",color:"#c084fc"});
  toast("Feint \u2014 they took the bait",1100,true);
  beep(784,0.09,"sine",0.04);
  return true;
}
function queueSwipe(dir){
  if(!G||G.phase!=="playing")return;
  dismissIntro();dismissSwipeIntro(); /* first input clears intros */
  var angles={right:0,up:Math.PI/2,left:Math.PI,down:-Math.PI/2};
  var ang=(typeof dir==="number")?dir:
    (dir&&typeof dir==="object")?Math.PI/2+dir.relative:angles[dir];
  if(ang===undefined)return;
  /* Controls are always relative to the car (car-facing-forward view):
     screen up = straight, left/right = turn that way, down = U-turn.
     dir may be a cardinal name, a screen-space swipe angle, or
     {relative:offsetRad} (Q/E). */
  if(dir&&typeof dir==="object")ang=G.player.heading+dir.relative;
  else ang=G.player.heading+(ang-Math.PI/2);
  var tookOver=false;
  if(G.autoplay){
    setAutoplay(false);tookOver=true;
    G.assisted=true; /* AUTO touched this run: no human records */
    if(!autoTakeoverSeen){
      autoTakeoverSeen=true;save.autoTakeoverSeen=true;persist();
    }
  }
  var offset=angDiff(ang,G.player.heading);
  var intent=Math.abs(offset)>2.35?"uturn":offset>0.7?"left":
    offset<-0.7?"right":"straight";
  /* 150ms late accept: a swipe just after the junction committed
     still takes that junction's turn if the car can swing onto it
     (<=9m past the node). Later than that it queues for the next
     junction — never silently dropped, chip shows which. */
  if(G.lastJunction&&G.time-G.lastJunction.at<=TUNING.lateSwipeSec&&
     G.player.dist<=TUNING.lateSwipeMaxDist&&intent!=="straight"){
    var lj=G.lastJunction,saveQ=G.queueDir,saveI=G.queueIntent,
        saveC=G.queueCycle,saveN=G.queueNode;
    /* Late swipe takes that junction's nearest road that way; the
       alternate cycle belongs to the next junction's queue only. */
    G.queueDir=ang;G.queueIntent=intent;G.queueCycle=0;G.queueNode=null;
    var lr=resolveQueue(lj.node,lj.prevFrom);
    if(lr&&lr.to!==G.player.to){
      var travelled=G.player.dist;
      G.player.from=lj.node;G.player.to=lr.to;
      G.player.edge=edgeBetween(lj.node,lr.to);
      G.player.dist=Math.min(travelled,EDGES[G.player.edge].len*0.5);
      entityPos(G.player);
      if(lr.uturn){G.uTurns++;G.player.speed=Math.min(G.player.speed,TUNING.uTurnSpeed);}
      else G.player.speed=Math.min(G.player.speed,TUNING.turnSpeed);
      G.queueDir=null;G.queueIntent=null;G.queueCycle=0;G.queueNode=null;
      G.lastJunction=null;
      G.lateSwipes=(G.lateSwipes||0)+1;
      confirmToast(lr.uturn?"Late U-turn taken":"Late turn taken");
      updateQueueChip();return;
    }
    G.queueDir=saveQ;G.queueIntent=saveI;
    G.queueCycle=saveC;G.queueNode=saveN;
  }
  var prevQueue=G.queueDir,prevIntent=G.queueIntent,
      prevCycle=G.queueCycle||0,prevNode=G.queueNode;
  /* Feint (decision between junctions): queue one way, then swipe
     the opposite while hunted. Units that committed to your first
     line keep that commitment and lose a step of detection; the
     tail that can see you is not fooled. Cooldown stops farming. */
  if((prevIntent==="left"||prevIntent==="right")&&
     (intent==="left"||intent==="right")&&intent!==prevIntent&&
     (G.seenNow||G.searching)&&!tookOver)applyFeint();
  /* Same side again before the same junction: alternate between
     that side's exits. Keep the first swipe's direction so the
     candidate order stays stable while cycling; any other intent
     (opposite = feint, straight, U-turn) or a new junction resets. */
  var repeat=prevQueue!==null&&prevIntent===intent&&intent!=="uturn"&&
    prevNode===G.player.to;
  G.queueDir=repeat?prevQueue:ang;G.queueIntent=intent;
  G.queueCycle=repeat?prevCycle+1:0;G.queueNode=G.player.to;
  var r=resolveQueue();
  if(!r){G.queueDir=prevQueue;G.queueIntent=prevIntent;
    G.queueCycle=prevCycle;G.queueNode=prevNode;
    G.xFlash={node:G.player.to,t:G.time};toast("No road that way",700);beep(180,0.1,"square",0.04);}
  else{
    G.queueAt=G.time;G.queueDist=Math.hypot(NODES[G.player.to].x-G.player.x,NODES[G.player.to].y-G.player.y); /* buffer stamp */
    if(tookOver)confirmToast("You drive");
    beep(660,0.06,"sine",0.035);
    if(!tookOver){
      var tEl=document.getElementById("toast");
      if(tEl.classList.contains("small")){
        tEl.classList.remove("on");G.toastUntil=0;
      }
    }
  }
  updateQueueChip();
}
function refreshQueueBar(){
  var bar=document.getElementById("queueBar");
  var cue=document.getElementById("autoCue");
  var chip=document.getElementById("queueChip");
  var showCue=!!(G&&G.phase==="playing"&&G.autoplay);
  cue.classList.toggle("on",showCue);
  /* Full cue until the player has taken over once, then a small chip.
     A long street name collapses the cue to AUTO so the chip never
     truncates with an ellipsis at phone width. */
  var longChip=chip.classList.contains("on")&&chip.textContent.length>22;
  cue.classList.toggle("small",autoTakeoverSeen||longChip);
  cue.textContent=(autoTakeoverSeen||longChip)?"AUTO":"AUTO \u00b7 "+driveHint();
  bar.classList.toggle("on",showCue||chip.classList.contains("on"));
}
/* Chip-only street abbreviation so long names fit without ellipsis;
   full names stay on the map/results. */
function chipStreet(name){
  /* OSM class names are not streets (Tokyo reviewer P1):
     name the district lane instead of "residential". */
  var generic=String(name||"").trim().toLowerCase();
  if(/^(residential|tertiary|secondary|primary|unclassified|living_street)$/
     .test(generic)){
    /* per-class flavour so alternate-exit chips still differ */
    var kind={primary:"avenue",secondary:"street",
      tertiary:"back street",residential:"lane",
      unclassified:"alley",living_street:"walk"}[generic];
    if(currentMap&&currentMap.id==="tokyo-ginza")
      return "Ginza "+kind;
    if(currentMap&&currentMap.id==="sydney-cbd")
      return "CBD "+kind;
    if(currentMap&&currentMap.id==="dubai-business-bay")
      return "Business Bay "+kind;
    if(currentMap&&currentMap.id==="pondicherry-white-town")
      return "White Town "+kind;
    return kind==="lane"?"Side street":
      kind.charAt(0).toUpperCase()+kind.slice(1);
  }
  if(currentMap&&currentMap.id==="dubai-business-bay"&&
     typeof DUB!=="undefined"&&DUB.streetEn[name])
    return DUB.streetEn[name];
  if(currentMap&&currentMap.id==="pondicherry-white-town"&&
     typeof PON!=="undefined"&&PON.blades[name])
    return PON.blades[name];
  return name.replace(/ Street\b/g," St").replace(/ Avenue\b/g," Ave")
    .replace(/ Boulevard\b/g," Blvd").replace(/ Road\b/g," Rd")
    .replace(/ Drive\b/g," Dr");
}
function updateQueueChip(){
  if(G&&G.sim)return;
  var chip=document.getElementById("queueChip");
  /* Chip states the next turn in every live state, SEEN/CHASE
     included (and the frozen paused frame a chase can be held in):
     break-line-of-sight is when turn direction matters most. */
  var live=G&&(G.phase==="playing"||G.phase==="paused");
  var r=live?resolveQueue():null;
  if(r){
    var glyph,name;
    if(r.uturn){glyph="\u21A9";name="U-turn";}
    else{
      name=EDGES[edgeBetween(G.player.to,r.to)].name;
      var diff=angDiff(bearing(G.player.to,r.to),G.player.heading);
      glyph=diff>0.55?"\u21B0":diff<-0.55?"\u21B1":"\u2191";
    }
    chip.textContent=glyph+" "+chipStreet(name)+(r.uturn?"":(EDGES[edgeBetween(G.player.to,r.to)].roadClass==="major"?" \u00b7 fast":" \u00b7 hides"));
    chip.classList.add("on");chip.classList.remove("default");
  }else if(live){
    /* No input queued: name where the car goes by default (the
       straightest road, exactly what junction execution does),
       from frame one. Slate chip + dashed ghost; gold = queued. */
    var dn=straightest(G.player.to,G.player.heading,G.player.from);
    var dEdge=edgeBetween(G.player.to,dn);
    if(dEdge>=0){
      var dDiff=angDiff(bearing(G.player.to,dn),G.player.heading);
      var dGlyph=dDiff>0.55?"\u21B0":dDiff<-0.55?"\u21B1":"\u2191";
      chip.textContent=dGlyph+" "+chipStreet(EDGES[dEdge].name)+(EDGES[dEdge].roadClass==="major"?" \u00b7 fast":" \u00b7 hides");
      chip.classList.add("on");chip.classList.add("default");
    }else{chip.classList.remove("on");chip.classList.remove("default");}
  }else{chip.classList.remove("on");chip.classList.remove("default");}
  refreshQueueBar();
}

/* ---- police ---- */
/* Distance from a node to the ahead part of the no-turn route. */
function routeCoverageDist(level,node){
  var route=level.straightRoute||[],best=1e9;
  for(var i=2;i<route.length;i++){
    var dx=NODES[node].x-NODES[route[i]].x,dy=NODES[node].y-NODES[route[i]].y;
    var d=Math.sqrt(dx*dx+dy*dy);
    if(d<best)best=d;
  }
  return best;
}
function pickSpawns(level,count){
  var start=NODES[level.start];
  var roadFromStart=exitDistances(level.start);
  var minDist=Math.max(level.spawnMinDist||TUNING.spawnMinDist,
    TUNING.startMinPoliceDist);
  var minRoad=Math.max(level.spawnMinRoadDist||TUNING.spawnMinRoadDist,
    TUNING.startMinBeatRoadDist);
  var cands=[];
  for(var ci=0;ci<NODES.length;ci++){
    var dx=NODES[ci].x-start.x,dy=NODES[ci].y-start.y;
    if(Math.sqrt(dx*dx+dy*dy)>=minDist&&roadFromStart[ci]>=minRoad&&
       ADJ[ci].length>=2&&level.exits.indexOf(ci)<0)cands.push(ci);
  }
  cands.sort(function(a,b){
    var da=(NODES[a].x-start.x)*(NODES[a].x-start.x)+
           (NODES[a].y-start.y)*(NODES[a].y-start.y);
    var db=(NODES[b].x-start.x)*(NODES[b].x-start.x)+
           (NODES[b].y-start.y)*(NODES[b].y-start.y);
    return da-db;
  });
  /* Seeded spawn sets, rejected and reseeded when the no-turn route
     reaches the exit with nobody covering that avenue. The coverage
     unit then guards the route itself (see startLevel). */
  var bestSet=null,bestCoverage=1e9;
  for(var attempt=0;attempt<24;attempt++){
    var chosen=[];
    if(cands.length){
      var pool=cands.slice(0,Math.min(3,cands.length));
      chosen.push(pool[Math.floor(rnd()*pool.length)]);
    }
    while(chosen.length<count&&cands.length){
      var best=-1,bs=-1e18;
      for(var k=0;k<cands.length;k++){
        var i=cands[k];
        if(chosen.indexOf(i)>=0)continue;
        var m=1e9;
        for(var c=0;c<chosen.length;c++){
          var sx=NODES[i].x-NODES[chosen[c]].x,sy=NODES[i].y-NODES[chosen[c]].y;
          m=Math.min(m,Math.sqrt(sx*sx+sy*sy));
        }
        var px=NODES[i].x-start.x,py=NODES[i].y-start.y;
        var dp=Math.sqrt(px*px+py*py);
        var score=(count<=3?Math.min(m,260):m)+Math.min(dp,420)*0.25+rnd()*70;
        if(level.coverageSpawn){
          var cov=routeCoverageDist(level,i);
          if(cov<TUNING.spawnCoverageDist)
            score+=190*(1-cov/TUNING.spawnCoverageDist);
        }
        if(score>bs){bs=score;best=i;}
      }
      if(best<0)break;
      chosen.push(best);
    }
    if(!level.coverageSpawn)return chosen;
    var coverage=1e9;
    chosen.forEach(function(i){
      coverage=Math.min(coverage,routeCoverageDist(level,i));});
    if(coverage<bestCoverage){bestCoverage=coverage;bestSet=chosen;}
    if(coverage<=TUNING.spawnCoverageDist)return chosen;
  }
  return bestSet||[];
}
function predictAheadNode(steps){
  var p=G.player,node=p.to,heading=p.heading,from=p.from;
  for(var s=0;s<steps;s++){
    var nxt=straightest(node,heading,from);
    heading=bearing(node,nxt);from=node;node=nxt;
  }
  return node;
}
/* Chase roles, reassigned a few times a second: the closest engaged cop
   tails, the interceptor cuts ahead, the rest flank via parallel streets
   instead of queueing on the identical route. Roles are visible in how
   the cars move; nothing teleports or sees through blocks. */
/* Perception parity: a cop knows the player's position ONLY while it
   currently sees them (in cone/hearing with line of sight, eye full or
   still filling). Otherwise it knows the radio last-known pin (or its
   own last sighting) plus age/uncertainty. Every targeting decision
   below goes through knownPos() so no rule can flank or intercept the
   player's true position through a building. */
function knownPos(pol){
  if(pol.following)return {x:G.player.x,y:G.player.y,heading:G.player.heading,seen:true};
  if(G.lkp&&G.lkpActive)return {x:G.lkp.x,y:G.lkp.y,heading:G.lkp.heading,seen:false};
  return {x:pol.lastSeenX,y:pol.lastSeenY,heading:pol.lastSeenHeading||pol.heading,seen:false};
}
function assignRoles(){
  if(G.time<(G.nextRoleAt||0))return;
  G.nextRoleAt=G.time+(G.cfg.roleIntervalSec||0.2);
  var engaged=[];
  G.police.forEach(function(pol){
    pol.role="patrol";
    if(pol.eye>=1||pol.visible||pol.mode==="chase"||
       pol.mode==="investigate"||(G.lkpActive&&pol.mode!=="patrol")||
       (pol.avenueTarget!==null&&pol.avenueTarget!==undefined&&
        G.time<pol.avenueUntil)){
      var kx,ky;
      if(pol.following){kx=G.player.x;ky=G.player.y;}
      else if(G.lkp&&G.lkpActive){kx=G.lkp.x;ky=G.lkp.y;}
      else{kx=pol.lastSeenX;ky=pol.lastSeenY;}
      pol._knownDist2=(pol.x-kx)*(pol.x-kx)+(pol.y-ky)*(pol.y-ky);
      engaged.push(pol);
    }
  });
  engaged.sort(function(a,b){return a._knownDist2-b._knownDist2;});
  var flankers=0,tailAssigned=false;
  engaged.forEach(function(pol){
    if(pol.following){
      /* A cop that can see you follows you from the first sighting,
         eye full or not. No flank/search wandering while LOS holds;
         the interceptor alone cuts to the junction ahead, everyone
         else tails your actual position. */
      pol.role=pol.interceptor?"interceptor":"tail";
      if(pol.role==="tail")tailAssigned=true;
    }
    else if(pol.avenueTarget!==null&&pol.avenueTarget!==undefined&&
       G.time<pol.avenueUntil)pol.role="interceptor";
    else if(pol.interceptor)pol.role="interceptor";
    else if(!tailAssigned){pol.role="tail";tailAssigned=true;}
    else if(flankers<2){pol.role="flank";flankers++;}
    else pol.role="search";
  });
}
function flankNode(pol){
  var k=knownPos(pol),side=pol.flankSide||1;
  var px=-Math.sin(k.heading)*side,py=Math.cos(k.heading)*side;
  var tx=k.x+Math.cos(k.heading)*70+px*100;
  var ty=k.y+Math.sin(k.heading)*70+py*100;
  var n=nearestNode(tx,ty);
  if(k.seen&&n===G.player.to)n=nearestNode(tx+px*70,ty+py*70);
  return n;
}
/* Interceptor prediction from the known position/heading only: seen ->
   the junction two ahead of the player; unseen -> two junctions ahead
   of the last-known pin along its heading. Turning breaks both. */
function interceptNode(pol){
  if(pol.following)return predictAheadNode(G.cfg.interceptSteps||2);
  var k=knownPos(pol),node=nearestNode(k.x,k.y),heading=k.heading,from=-1;
  for(var i=0;i<2;i++){
    var nxt=straightest(node,heading,from);
    heading=bearing(node,nxt);from=node;node=nxt;
  }
  return node;
}
/* Where a cop that just lost sight honestly goes: the junction ahead of
   the last place it actually saw you, along your last seen heading.
   It does NOT know which way you turned after the corner. */
function lastSeenTargetNode(pol){
  var n=nearestNode(pol.lastSeenX,pol.lastSeenY);
  var ahead=straightest(n,pol.lastSeenHeading||pol.heading,-1);
  return ahead===n?n:ahead;
}
/* Exit/route guards hold their post instead of abandoning it to search
   when the driver is predictable, heat is up, or the pin is near. */
function holdingGuard(pol){
  if(pol.guardNode===null||pol.guardNode===undefined||pol.following)return false;
  if(pol.avenueTarget!==null&&pol.avenueTarget!==undefined&&
     G.time<pol.avenueUntil)return false;
  var alert=G.avenueAlert&&G.time<G.avenueAlert.until;
  if(G.exits.indexOf(pol.guardNode)>=0){
    if(alert||G.straightStreak>=1)return true;
    if(G.heat>0){
      /* Hold only when known information puts the driver near this exit;
         otherwise the guard joins the heat sweep. */
      var kx=null,ky=null;
      if(G.lkp&&G.lkpActive){kx=G.lkp.x;ky=G.lkp.y;}
      else if(pol.lastSeenAt>0){kx=pol.lastSeenX;ky=pol.lastSeenY;}
      if(kx===null)return true;
      return Math.hypot(kx-NODES[pol.guardNode].x,
                        ky-NODES[pol.guardNode].y)<380;
    }
    return false;
  }
  return !!(alert||G.heat>=2);
}
function policeTargetNode(pol){
  var p=G.player;
  if(pol.avenueTarget!==null&&pol.avenueTarget!==undefined){
    /* Avenue assignment never steals a cop that is looking at you:
       the tail stays on you, other units cut ahead. */
    if(G.time<pol.avenueUntil&&(!pol.following||pol.interceptor)&&
       (pol.following||G.lkpActive||pol.eye>=1))
      return pol.avenueTarget;
    if(G.time>=pol.avenueUntil)pol.avenueTarget=null;
  }
  if(pol.following){
    /* Follow from first sighting: same steering as full chase, only
       the speed (suspicion, below player) and catch meter differ. */
    if(pol.edge===p.edge&&pol.from===p.from)return pol.to; /* tailing same road */
    if(pol.role==="interceptor")return interceptNode(pol);
    /* tail cop cuts to the junction after yours when you are about to
       reach yours, otherwise aims at your next junction */
    var dJ=EDGES[p.edge].len-p.dist;
    return dJ<35?predictAheadNode(1):p.to;
  }
  if(G.time<(pol.chaseUntil||0))return lastSeenTargetNode(pol);
  if(pol.eye>0.12&&G.time-pol.lastSeenAt<TUNING.investigateSec)return lastSeenTargetNode(pol);
  if(holdingGuard(pol)){
    /* Commit to the patrol node until arrival; flipping between patrol
       node and guard post mid-route caused oscillation U-turns. The
       radius is enforced when the patrol node is picked. */
    return pol.patrolNode;
  }
  /* L1 teaching rookie: until the first sighting it patrols toward the
     junction ahead of the player, so turning early cannot skip the
     encounter. Perception parity holds for the eye/cone itself: it
     still has to actually see you, slowly, and one turn escapes. */
  if(pol.scriptedRookie&&!G.everSeen&&G.level===1&&G.time>2.5)
    return predictAheadNode(1);
  /* Patrol sweep (encounter floor): a unit dispatched because no cop
     has been within siren range for a while drives to a junction
     ahead of the player. It knows a sweep sector, not your position:
     the cone still has to find you. */
  if(pol.sweepTarget!==null&&pol.sweepTarget!==undefined&&
     G.time<(pol.sweepUntil||0)&&!pol.following&&pol.eye<0.12&&
     !(G.lkp&&G.lkpActive))
    return pol.sweepTarget;
  var knows=G.lkp&&G.lkpActive;
  if(knows){
    if(pol.searchNode!==null&&pol.searchNode!==undefined)return pol.searchNode;
    if(pol.interceptor)return interceptNode(pol);
    if(pol.role==="flank")return flankNode(pol);
    return nearestNode(G.lkp.x,G.lkp.y);
  }
  return pol.patrolNode;
}
/* Mid-edge U-turn: junction-only steering meant a cop that saw you
   head-on, or crossing behind it, sailed to the next junction (up to
   ~150m) before it could turn — by then the eye had decayed and it
   drove away. Now a cop with a real sighting reverses on the spot
   (speed scrubbed to a sharp turn, visible swing) when the player is
   behind it AND reversing is genuinely the shorter road route to
   where it last saw you. Brief cone grazes (eye below followEyeMin)
   never flip a cop, and a cooldown stops dithering. Perception
   parity: target is the visible player or its own last sighting. */
function maybePoliceUTurn(pol){
  if(G.time<(pol.uturnCd||0))return false;
  var alerted=pol.seesNow||pol.mode==="chase"||
    (pol.following&&pol.eye>TUNING.followEyeMin)||
    (pol.mode==="investigate"&&pol.eye>0.35&&G.time-pol.lastSeenAt<1.2);
  if(!alerted)return false;
  var p=G.player;
  var tx=pol.following?p.x:pol.lastSeenX,ty=pol.following?p.y:pol.lastSeenY;
  var dx=tx-pol.x,dy=ty-pol.y,d=Math.hypot(dx,dy);
  if(d<16)return false;
  var dot=(dx*Math.cos(pol.heading)+dy*Math.sin(pol.heading))/d;
  if(dot>-0.3)return false; /* target ahead/side: junction choice handles it */
  var L=EDGES[pol.edge].len;
  if(pol.dist<TUNING.uturnMinEdgeDist||L-pol.dist<TUNING.uturnMinEdgeDist)
    return false; /* junction is right there */
  var targetNode=pol.following?p.to:lastSeenTargetNode(pol);
  var dTo=distToNode(targetNode);
  var fwd=(L-pol.dist)+dTo[pol.to],rev=pol.dist+dTo[pol.from];
  if(rev>fwd-TUNING.uturnRouteSaving)return false;
  var tmp=pol.from;pol.from=pol.to;pol.to=tmp;
  pol.dist=L-pol.dist;
  pol._hFrom=-99;entityPos(pol);
  pol.speed=Math.min(pol.speed,G.cfg.sharpTurnSpeed||TUNING.policeSharpTurnSpeed);
  pol.uturnCd=G.time+TUNING.uturnCooldownSec;
  pol.commitTarget=null;pol.searchNode=null;
  G.policeUturns=(G.policeUturns||0)+1;
  G.policeUturnBy=G.policeUturnBy||{};
  var uk=pol.mode+"/"+pol.role+"/midEdge";
  G.policeUturnBy[uk]=(G.policeUturnBy[uk]||0)+1;
  return true;
}
/* ---- pluggable police policy ----
   At each junction a cop's decision goes through a policy function:
     policy(perception) -> {to: nodeIndex, role: string} | null
   Perception parity is contractual: perception.player is non-null ONLY
   while this cop currently sees the player; otherwise the cop gets the
   radio last-known pin with age + uncertainty radius. A learned policy
   (tiny MLP, weights JSON, plain-JS inference at junctions only) plugs
   in here next round, masked to perception.candidates (legal edges),
   with automatic fallback to the rule policy on missing/NaN weights or
   an illegal choice. Inference must be deterministic (no RNG). */
/* Police are always MODEL (Ganesh, 2026-12-30: selector removed).
   The rule policy remains only as the internal fallback when the
   model has no target or fails, and for offline A/B simulation.
   No UI anywhere chooses between them; any saved choice from older
   builds is ignored. See MODEL-VS-RULES.md. */
var DEFAULT_POLICE_MODE="model";
var policePolicyName=DEFAULT_POLICE_MODE;
/* Trained police MLP (27->32 tanh->1 per candidate edge), exact weights
   from the offline ES training run (8,734-byte JSON, perception parity,
   map-agnostic features; see MODEL-VS-RULES.md). Plain-JS inference at
   junction decisions only, legal candidates only. */
var MODEL_WEIGHTS={"format":"slipline-police-mlp-v1","input":27,"hidden":32,"features":["seen_now","has_target","target_age_norm","uncertainty_norm","euclid_to_target_norm","busted_meter","spotted","level_norm","is_interceptor","teammates_norm","speed_norm","search_phase","delta_graph_dist_target","graph_dist_next_target_norm","delta_graph_dist_exit","graph_dist_next_exit_norm","cos_turn","sin_turn","is_uturn","edge_len_norm","next_degree_norm","teammate_duplication","next_dist_nearest_teammate_norm","bearing_align_target","bearing_align_exit","delta_graph_dist_predicted","next_is_exit"],"activation":"tanh","W1":[[-0.04258,0.09754,0.19326,-0.27273,0.65588,-0.79969,0.04957,0.23663,0.10944,-0.10971,0.11035,-0.20273,-0.02954,-0.73892,-0.215,0.81971,-0.45877,-0.80033,-0.796,0.04944,0.09703,-0.07813,-0.75611,0.27788,-0.13071,-0.33928,-0.87151,-0.03837,-0.24005,0.03479,-0.06239,-0.07813],[-0.17572,0.28357,0.29246,0.02388,-0.5158,0.20522,0.34705,-0.09371,0.49708,-0.12387,-0.38043,-0.36263,-0.3284,-0.33705,-0.10916,-0.23986,-0.60662,0.33511,0.53443,-0.20699,-0.08448,0.46388,0.23958,-0.38052,0.52892,-0.2247,0.4399,-0.4147,0.29567,0.21624,0.68611,-0.71594],[-0.04732,-0.55255,-0.27123,0.78577,0.16638,-0.18679,-0.11718,-0.36858,-0.32667,-0.78574,-0.21087,-0.36794,-0.04382,0.48012,0.30904,-0.20206,-0.31648,-0.44097,-0.05522,0.41564,-0.12281,0.22628,0.53131,-0.38529,0.37129,0.61027,-0.28237,0.02314,-0.03181,0.70749,-0.41217,0.27172],[-0.69698,0.41231,-0.33944,0.11246,-0.16808,0.04603,-0.24387,1.14383,0.44157,-0.62686,-0.45199,0.72474,-0.36032,-0.67977,0.12836,-0.29042,-0.20979,-0.73978,0.31362,-0.27822,0.76276,-0.16558,-0.44808,-0.1861,0.28834,-0.11607,-0.51027,-0.35328,-0.20478,-0.33533,-1.09222,0.79134],[0.0626,0.65245,0.2256,-0.37409,-0.1781,-0.63322,0.31751,0.37953,0.24594,0.04498,-0.28944,0.7389,-0.2897,-0.00051,-0.15932,-0.63885,-0.76136,-0.89895,0.32429,0.0925,0.40524,-0.33445,0.15627,-0.22899,-0.29976,0.40262,-0.04625,-0.72586,-0.75331,-0.08998,0.44055,0.01602],[-0.61308,0.27523,0.60641,-0.30819,0.3242,-0.23012,-0.5129,0.41002,-0.57492,0.28324,0.33802,-0.11131,0.07239,0.58293,-0.20383,-0.43272,0.01981,0.08202,0.51288,-0.34494,0.15424,-0.62624,0.23678,0.44236,-0.6172,0.25633,0.27497,0.20736,0.18319,-0.0361,-0.31732,-0.30607],[0.54758,0.27239,0.64459,-0.48498,-0.15844,0.42738,0.17952,-0.03781,-0.89761,0.54332,-0.47281,0.05905,0.95473,0.85691,-0.12861,-0.30573,-0.29854,-0.62672,0.1978,-0.00766,0.05239,-0.6313,-0.12898,-0.08113,-0.1121,0.04817,-0.52688,-0.39305,-0.15879,-0.40291,-0.49729,-0.13994],[0.28763,-0.12079,-0.27097,-0.68803,0.14975,0.40125,0.49952,-0.04796,-0.05153,0.03191,0.70164,-0.28212,-0.20717,0.18622,-0.03002,-0.09619,-0.7926,0.41908,0.77818,0.06906,-0.14216,-0.16152,-0.1251,-0.31315,0.1996,-0.00505,-0.81541,0.20125,0.44873,-0.35798,-0.17398,-0.02562],[0.76541,-0.29868,0.65705,0.27642,0.62543,-0.10846,0.02766,-0.50106,-0.06509,0.05134,-0.393,-0.00213,0.24503,-0.10095,-0.22374,0.35683,0.41766,0.91571,-0.51604,0.55008,0.20478,-0.15804,-0.23086,0.44776,0.16152,0.56599,-0.35692,-0.06254,0.13255,0.15471,-0.40271,0.03951],[-0.38887,-0.04901,-0.13121,0.62522,0.07046,-0.05115,0.40491,-0.65696,-0.29051,-0.51701,-0.23994,-0.23138,0.35002,-0.20042,-0.09739,0.06369,0.01444,-0.08475,-0.64199,0.70224,0.46747,0.15486,-0.00331,0.19267,0.26249,0.64536,-0.16477,0.32919,0.2727,-0.73889,-0.46931,-0.08313],[0.35278,0.58564,0.00546,-0.35534,0.61688,-0.37162,0.08016,-0.41555,-0.11886,0.13439,0.54502,0.108,-0.06309,-0.12993,-0.25277,-0.08326,0.55776,0.31453,0.13865,0.75572,0.40142,0.3237,-0.03515,-0.72423,-0.46702,-0.00511,-0.24219,0.35093,0.07189,-0.36263,-0.0106,0.18072],[0.50927,-0.25906,-0.43873,0.41813,-0.12633,-0.27514,-0.04346,0.15251,0.33724,0.67184,0.10725,-0.18256,0.39388,-0.06959,0.01095,0.53409,-0.03984,0.18975,-0.02337,-0.49468,0.60934,0.09116,-0.22624,-0.33835,0.07346,-0.32281,-0.25562,-0.48903,0.11412,0.56707,-0.57636,0.38916],[0.18881,0.59391,0.2063,0.22343,0.1409,-0.1278,-0.24503,0.50278,-0.76024,-0.14809,-0.31781,0.12422,0.349,0.04974,-0.33637,-0.20539,0.08802,0.14094,-0.17608,-0.2883,-0.24735,0.12482,-0.24923,0.66837,0.75181,-0.09323,-0.07324,0.28406,-0.17817,-0.30996,0.36976,-0.47332],[-0.02971,-0.8862,-0.34023,-0.42526,0.12247,-0.03052,0.08105,0.83501,0.22618,0.01576,0.34158,0.34531,-0.39202,-0.47534,-0.50314,-0.24299,-0.75208,0.28623,-0.58966,-0.71167,-0.1966,0.59384,0.02803,-0.24854,-0.07182,-0.2454,0.94717,0.07543,0.45316,-0.18099,-0.4967,-0.62391],[-0.31804,0.42451,-0.80455,0.65487,0.15146,-0.56572,-0.2523,0.23593,-0.03349,0.01423,-0.13984,-0.88044,0.52406,-0.68567,-0.40475,0.10407,0.22234,-0.71203,-0.33884,0.27506,-0.26272,-0.41703,0.16672,-0.45861,0.42366,-0.13883,0.0128,-0.20467,0.1914,0.07385,0.31419,-0.71965],[-0.43052,0.4196,-0.27852,0.11292,0.32102,-0.07667,-0.1484,0.06378,-0.36762,-0.11627,-0.1398,-0.06555,-0.32856,-0.24813,0.11282,-0.08341,-0.06575,0.32426,0.31142,0.33892,-0.12589,0.06696,-0.55964,0.29544,0.93758,-0.37415,0.19319,-0.2541,0.35634,0.11788,-0.02051,-0.15601],[-0.90896,-0.41489,-0.26187,0.12176,0.56345,-0.13412,-0.73565,0.32797,0.39113,0.41917,0.44231,-0.26328,-0.01152,0.42746,0.75073,-0.09214,-0.39125,0.21229,-0.16378,0.25446,-0.13842,0.00111,0.22505,-0.50128,-0.00933,-0.16008,-0.51208,-0.82574,0.17763,0.13862,-0.0469,-0.11193],[0.41451,0.08037,-0.69705,-0.16513,0.48752,-0.00685,-0.00703,-0.18966,-0.10355,-0.07751,0.50199,0.00796,0.13659,-0.74737,0.48292,0.28396,-0.86117,0.55867,0.33166,-0.41228,-0.09634,0.16907,0.56017,-0.02981,0.21732,0.18217,-0.31053,0.58925,-0.48181,-0.76394,0.07124,-0.70672],[0.22287,0.14429,-0.06421,-0.4326,0.65366,0.87499,-0.27391,-0.3403,0.04295,-0.44266,-0.37932,0.15826,0.07557,-0.0091,0.299,-0.23341,-0.37409,0.14992,0.87429,-0.01847,0.79459,0.16526,0.4423,0.30675,0.02858,0.40084,0.65371,0.60589,-0.40116,0.5647,-0.69197,-0.18694],[-0.81405,-0.04938,-0.01184,-0.00059,-0.5556,-0.76525,0.50403,-0.41028,-0.3462,-0.14629,-0.15082,-0.15912,0.55606,-0.53012,-0.23153,0.17292,0.17943,-0.14636,-0.00575,-0.23695,-0.11343,0.35352,0.26863,0.36495,-0.1754,0.55922,0.25952,-0.03623,-0.01977,-0.18838,0.22554,-0.3924],[-0.01179,-0.58341,0.08668,-0.35752,0.92178,0.54961,0.28483,-0.41138,-0.13739,0.43565,0.11732,-0.49078,-0.67203,-0.55048,-0.84581,-0.29539,0.0572,-0.60479,-0.4882,-0.27097,0.16896,0.32749,0.41093,0.51342,0.67023,0.29043,-0.01924,0.36424,0.65819,0.42806,-0.62922,0.36333],[0.26139,0.42743,-0.4315,0.0939,-0.371,-0.07098,-0.62319,-0.08535,-0.18011,-0.348,0.35612,-0.32797,0.05663,0.48514,0.55834,0.21953,-0.06209,-0.20286,0.03168,-0.29043,0.24024,-0.03696,-0.30323,1.19747,0.32825,0.54781,0.02763,0.1255,0.06178,0.33746,0.56245,0.15348],[0.39817,0.19374,1.35543,0.60207,0.26236,0.51623,-0.24803,0.28661,0.28317,-0.03564,0.02759,-0.40229,0.27063,-0.04434,-0.17,-0.28541,0.31006,-0.81141,-0.50878,-0.43166,0.62859,0.43311,0.73927,-0.31295,-0.22173,0.01777,-0.55498,-0.74835,0.29929,0.48074,0.10413,-0.6794],[-0.64169,-0.19301,-0.15484,0.332,-0.7822,-0.3105,-0.21601,0.08387,0.75335,0.10007,-0.1972,0.53994,0.21021,0.50635,0.70929,0.13575,0.24934,-0.12481,-0.3995,-0.37489,-0.01602,-0.00324,0.83112,-0.04921,-0.53028,0.57548,0.67187,-0.55974,0.35625,-0.10471,-0.62705,0.57629],[0.29837,-0.37093,-0.14271,-0.16621,0.51852,0.16977,0.05778,-0.25198,-0.34863,0.13652,0.57809,-0.63926,-0.02087,0.35859,-0.53666,0.31242,0.40589,0.02917,0.35149,-1.1431,-0.495,0.2326,0.26612,0.36008,-0.37382,-0.11995,-0.19463,0.45132,0.26707,-0.08123,-0.2457,-0.52713],[0.38143,-0.24335,-0.04822,0.69524,-0.16674,0.43549,0.00733,-0.21396,0.79945,0.17705,-0.50461,0.14069,0.34338,-0.59103,-0.52983,0.06163,-0.49766,0.39073,0.2723,0.26722,-0.62857,0.45798,0.40287,-0.36532,-0.17703,-0.51904,-0.33314,0.28409,-0.1007,-0.9851,0.68886,0.00074],[1.03483,-0.21554,-0.43385,-0.15248,-0.00622,-0.09157,0.09742,-0.04641,-0.46989,0.19362,-0.10972,-0.04743,-0.45909,0.70521,-0.31716,0.42,-0.58107,-0.08549,-0.29403,0.42879,-0.86071,-0.0914,0.42035,0.37214,0.09646,-0.51338,0.46573,-0.66886,0.18831,1.14211,0.46744,0.10784]],"b1":[0.31607,-0.48753,-0.38805,0.10504,-0.34314,0.15212,0.24794,0.33472,0.43464,0.49984,-0.23499,-0.49833,0.53474,0.38797,-0.36607,-0.52777,0.01519,1.11409,0.19288,-0.65355,0.46437,0.14876,0.28342,0.37076,-0.42524,0.35081,0.28537,0.45877,0.34223,-0.03929,-0.32031,-0.62159],"W2":[-0.56012,-0.39273,0.19252,0.73246,0.53178,-0.06325,-0.07112,-0.3051,-0.28139,-0.11838,0.3651,-0.19499,0.08185,0.08106,0.29617,-0.09021,0.37929,-0.22858,0.27121,-0.67027,-0.57,-0.51892,0.34616,-0.84693,-0.29633,0.24743,-0.10958,-0.52847,-0.07815,-0.08466,-0.4866,-0.39571],"b2":0.14346,"version":"v2"};
function validModelWeights(w){
  if(!w||w.input!==27||!w.hidden||!Array.isArray(w.W1)||w.W1.length!==27||
     !Array.isArray(w.b1)||w.b1.length!==w.hidden||
     !Array.isArray(w.W2)||w.W2.length!==w.hidden||!isFinite(w.b2))return false;
  for(var i=0;i<27;i++){
    if(!Array.isArray(w.W1[i])||w.W1[i].length!==w.hidden)return false;
    for(var h=0;h<w.hidden;h++)if(!isFinite(w.W1[i][h]))return false;
  }
  for(var j=0;j<w.hidden;j++)if(!isFinite(w.b1[j])||!isFinite(w.W2[j]))return false;
  return true;
}
if(!validModelWeights(MODEL_WEIGHTS))MODEL_WEIGHTS=null;
function modelScoreRows(w,rows){
  var scores=new Array(rows.length);
  for(var r=0;r<rows.length;r++){
    var x=rows[r],score=w.b2;
    for(var h=0;h<w.hidden;h++){
      var sum=w.b1[h];
      for(var i=0;i<x.length;i++)sum+=x[i]*w.W1[i][h];
      score+=Math.tanh(sum)*w.W2[h];
    }
    scores[r]=score;
  }
  return scores;
}
/* What this cop may know about the driver, for the model features.
   Perception parity: player position ONLY while currently visible in
   this cop's cone; otherwise the fresher of its own last sighting and
   the radio last-known pin, with age. No target yet = patrol toward
   the nearest exit (hasTarget=0 marks the difference). */
/* Level-scaled skill constants (model loop spec, police-model.js).
   Levers drive/sense/coord default to level and are independently
   settable by the 7-lever level system. Shipped-game note: chase
   speed / radio / eye-fill are driven by the tuned per-level
   capability table (same lever families, values fitted to escape
   bands in the real game; the sim constants were harsher). The two
   model-input constants below are applied exactly as specified:
   LKP age pad (rookie radio) and search score noise, non-LOS only. */
function skillConstants(level,levers){
  levers=levers||{};
  var drive=levers.drive!==undefined?levers.drive:level;
  var sense=levers.sense!==undefined?levers.sense:level;
  var coord=levers.coord!==undefined?levers.coord:level;
  return {
    chaseSpeedBonus:0.8+0.4*drive,
    radioDelaySec:Math.max(0.3,2.2-0.4*coord),
    eyeFillMult:0.7+0.15*sense,
    lkpAgePadSec:Math.max(0,(5-sense)*1.5),
    searchNoiseSigma:Math.max(0,0.25*(5-drive)/4),
    featureInputs:[drive/5,sense/5,coord/5]
  };
}
function levelSkillLevers(){
  var lv=Math.min(G.level,5);
  if(G.cfg.levers)return {drive:lv,sense:lv,coord:lv};
  return {drive:lv,sense:lv,coord:lv};
}
function modelTarget(pol){
  var p=G.player;
  if(pol.visible)return {seen:true,hasTarget:true,x:p.x,y:p.y,node:p.to,
    heading:p.heading,age:0};
  var own=null,radio=null;
  if(pol.lastSeenAt>0)own={seen:false,hasTarget:true,x:pol.lastSeenX,
    y:pol.lastSeenY,node:nearestNode(pol.lastSeenX,pol.lastSeenY),
    heading:pol.lastSeenHeading||pol.heading,age:G.time-pol.lastSeenAt,
    at:pol.lastSeenAt};
  if(G.lkp&&G.lkpActive)radio={seen:false,hasTarget:true,x:G.lkp.x,y:G.lkp.y,
    node:nearestNode(G.lkp.x,G.lkp.y),heading:G.lkp.heading,
    age:G.time-G.lkpAt,at:G.lkpAt};
  if(own&&radio)return radio.at>own.at?radio:own;
  return own||radio||null;
}
function predictedNodeFrom(node,heading){
  var cur=node,h=heading;
  for(var i=0;i<2;i++){
    var nxt=straightest(cur,h,-1);
    if(nxt===cur)break;
    h=bearing(cur,nxt);cur=nxt;
  }
  return cur;
}
/* Exact 27-feature rows from the training sim, one per legal candidate. */
function modelFeatureRows(pol,node,prevFrom){
  var t=modelTarget(pol);
  var exitNode=G.exits[0],exitBest=1e18;
  G.exits.forEach(function(e){
    var d=distToNode(e)[node];if(d<exitBest){exitBest=d;exitNode=e;}});
  var tNode,tX,tY,age,hasTarget,seen;
  if(t){tNode=t.node;tX=t.x;tY=t.y;
    age=Math.min(t.age+(t.seen?0:
      skillConstants(Math.min(G.level,5),levelSkillLevers()).lkpAgePadSec),30);
    hasTarget=1;seen=t.seen?1:0;}
  else{tNode=exitNode;tX=NODES[exitNode].x;tY=NODES[exitNode].y;age=30;
    hasTarget=0;seen=0;}
  var pred=t?predictedNodeFrom(tNode,t.heading):tNode;
  var dTarget=distToNode(tNode),dExit=distToNode(exitNode),dPred=distToNode(pred);
  var teammates=G.police.filter(function(o){return o!==pol;});
  var euclidT=Math.hypot(pol.x-tX,pol.y-tY);
  var base=[seen,hasTarget,Math.min(age/15,1),Math.min(age*31/300,1),
    Math.min(euclidT/300,1),G.busted,G.seenNow?1:0,G.level/5,
    pol.interceptor?1:0,teammates.length/5,pol.speed/35,
    (hasTarget&&!seen&&age>2)?1:0];
  var candEdges=outgoing(node,prevFrom).slice();
  if(prevFrom>=0&&prevFrom!==node&&
     !candEdges.some(function(o){return o.to===prevFrom;})){
    var revEdge=edgeBetween(node,prevFrom);
    if(revEdge>=0)candEdges.push({to:prevFrom,edge:revEdge});
  }
  function clip2(v){return Math.max(-2,Math.min(2,v));}
  var rows=candEdges.map(function(o){
    var candDir=bearing(node,o.to);
    var dturn=angDiff(candDir,pol.heading);
    var dup=0,nearTeam=300;
    teammates.forEach(function(tm){
      if(tm.to===o.to||(tm.from===o.to&&tm.to===node))dup++;
      nearTeam=Math.min(nearTeam,
        Math.hypot(NODES[o.to].x-tm.x,NODES[o.to].y-tm.y));
    });
    var toT=Math.atan2(tY-NODES[node].y,tX-NODES[node].x);
    var toE=Math.atan2(NODES[exitNode].y-NODES[node].y,
                       NODES[exitNode].x-NODES[node].x);
    return base.concat([
      clip2((dTarget[o.to]-dTarget[node])/100),
      Math.min(dTarget[o.to]/400,2),
      clip2((dExit[o.to]-dExit[node])/100),
      Math.min(dExit[o.to]/400,2),
      Math.cos(dturn),Math.sin(dturn),
      Math.abs(dturn)>2.6?1:0,
      EDGES[o.edge].len/150,
      ADJ[o.to].length/4,
      Math.min(dup,2)/2,
      Math.min(nearTeam/200,1.5),
      Math.cos(angDiff(candDir,toT)),
      Math.cos(angDiff(candDir,toE)),
      clip2((dPred[o.to]-dPred[node])/100),
      G.exits.indexOf(o.to)>=0?1:0
    ]);
  });
  return {candidates:candEdges,rows:rows};
}
function modelPolicy(perception,pol,node,prevFrom){
  if(!MODEL_WEIGHTS)return null;
  var t0=(typeof performance!=="undefined"&&performance.now)?
    performance.now():0;
  var built=modelFeatureRows(pol,node,prevFrom);
  if(!built.candidates.length)return null;
  var scores=modelScoreRows(MODEL_WEIGHTS,built.rows);
  if(!pol.visible&&!pol.following){
    var sigma=skillConstants(Math.min(G.level,5),
      levelSkillLevers()).searchNoiseSigma;
    if(sigma>0)for(var si=0;si<scores.length;si++)
      scores[si]+=(rnd()*2-1)*sigma;
  }
  if(G.cfg.oneways&&!pol.following){
    built.candidates.forEach(function(o,i){
      if(wrongWay(o.edge,node,o.to))scores[i]=-1e9;});
  }
  if(pol.following){
    /* Same follow rule as RULE: while LOS holds (eye full or still
       filling) the model scores only pursuit edges — candidates that
       do not increase road distance to the player's next junction
       beyond a small tolerance. The network still ranks those edges;
       it just cannot choose to drive away from a car it can see. */
    var dTo=distToNode(G.player.to),bestD=1e18;
    built.candidates.forEach(function(o){
      if(dTo[o.to]<bestD)bestD=dTo[o.to];});
    built.candidates.forEach(function(o,i){
      if(dTo[o.to]>bestD+55)scores[i]=-1e9;});
  }
  var best=0;
  for(var i=1;i<scores.length;i++){
    if(!isFinite(scores[i]))return null; /* NaN weights -> RULE fallback */
    if(scores[i]>scores[best])best=i;
  }
  if(!isFinite(scores[best]))return null;
  if(G){G.modelDecisions=(G.modelDecisions||0)+1;
    if(t0)G.modelMs=(G.modelMs||0)+(performance.now()-t0);}
  return {to:built.candidates[best].to,role:pol.role};
}
function buildPerception(pol,node,prevFrom,target){
  var k=knownPos(pol);
  var targetDist=exitDistances(target);
  var exitDist=G.exits.map(function(e){return exitDistances(e);});
  var candEdges=outgoing(node,prevFrom).slice();
  if(prevFrom>=0&&prevFrom!==node&&
     !candEdges.some(function(o){return o.to===prevFrom;})){
    var revEdge=edgeBetween(node,prevFrom);
    if(revEdge>=0)candEdges.push({to:prevFrom,edge:revEdge});
  }
  var candidates=candEdges.map(function(o){
    var e=EDGES[o.edge],n=NODES[o.to];
    var teamCov=1e9;
    G.police.forEach(function(other){
      if(other!==pol)teamCov=Math.min(teamCov,
        Math.hypot(other.x-n.x,other.y-n.y));});
    var exitProx=1e9;
    exitDist.forEach(function(d){exitProx=Math.min(exitProx,d[o.to]);});
    return {to:o.to,edge:o.edge,street:e.name,roadClass:e.roadClass,
      bearing:bearing(node,o.to),
      headingChange:angDiff(bearing(node,o.to),pol.heading),
      distToTarget:targetDist[o.to],
      predictedAlignment:Math.cos(angDiff(bearing(node,o.to),k.heading)),
      teammateCoverage:teamCov,
      recentVisit:(pol.visitCounts&&pol.visitCounts[o.to])||0,
      exitProximity:exitProx};
  });
  return {
    self:{node:node,x:pol.x,y:pol.y,heading:pol.heading,speed:pol.speed,
      role:pol.role,interceptor:!!pol.interceptor,eye:pol.eye},
    seesPlayer:!!pol.following,
    player:pol.following?{x:G.player.x,y:G.player.y,
      heading:G.player.heading,speed:G.player.speed,nextNode:G.player.to}:null,
    lkp:(G.lkp&&G.lkpActive)?{x:G.lkp.x,y:G.lkp.y,heading:G.lkp.heading,
      age:G.time-G.lkpAt,
      uncertainty:Math.min(220,18+(G.time-G.lkpAt)*17)}:null,
    teammates:G.police.filter(function(o){return o!==pol;}).map(function(o){
      return {x:o.x,y:o.y,heading:o.heading,role:o.role};}),
    exits:G.exits.slice(),level:G.level,time:G.time,
    targetNode:target,candidates:candidates
  };
}
/* Rule policy: shortest road route to the role target, soft-avoiding
   roads teammates are already on so cops do not queue identically. */
function rulePolicy(perception,pol,node,prevFrom){
  var penalties=new Float64Array(EDGES.length);
  for(var bk in G.blockedEdges)penalties[bk]=G.blockedEdges[bk];
  G.police.forEach(function(other){
    if(other!==pol&&!penalties[other.edge])penalties[other.edge]=55;
  });
  if(G.cfg.oneways)EDGES.forEach(function(e){
    /* police obey one-ways: wrong-way edges are near-impassable in
       route planning (they may still tail you down one if you are
       visibly on it — following outranks traffic law) */
    if(ONEWAY[e.i]&&!pol.following)penalties[e.i]=Math.max(penalties[e.i]||0,900);
  });
  /* Commitment hysteresis: reversing back the way you came costs 650m
     of route unless the target really is behind you or you can see the
     driver close. Stops the U-turn dithering a moving target causes. */
  if(prevFrom>=0&&prevFrom!==node&&perception.targetNode!==prevFrom){
    var revEdge=edgeBetween(node,prevFrom);
    /* It saw you go that way (or just lost you mid-follow): reversing
       is honest pursuit, not dithering. */
    var seesClose=pol.following||pol.mode==="chase"||
      (pol.mode==="investigate"&&pol.eye>0.3);
    if(revEdge>=0&&!penalties[revEdge])
      penalties[revEdge]=seesClose?25:650;
  }
  var path=shortestPath(node,perception.targetNode,penalties);
  if(path&&path.length>1)return {to:path[1],role:perception.self.role};
  return null;
}
var POLICE_POLICIES={rule:rulePolicy,model:modelPolicy};
/* Internal only (simulation A/B + fallback tests); no UI calls this. */
function setPolicePolicy(name){
  policePolicyName=POLICE_POLICIES[name]?name:"model";
  return policePolicyName;
}
function policeChoose(pol,node,prevFrom){
  /* MODEL decides junctions from perception alone once it has a
     target (sighting, chase, search pin) — same speeds, cones, radio
     and catch rules; only the junction choice differs. With no
     target at all it patrols its assigned sector like RULE: the
     network was trained with exit-as-default-target and otherwise
     camps the exit, which made L1 unescapable as the default mode.
     Any model failure falls through to the full RULE path below. */
  var modelEngaged=pol.following||pol.mode==="chase"||
    pol.mode==="investigate"||(G.lkp&&G.lkpActive)||pol.eye>0.12||
    (pol.avenueTarget!==null&&pol.avenueTarget!==undefined&&
     G.time<pol.avenueUntil);
  if(policePolicyName==="model"&&MODEL_WEIGHTS&&modelEngaged){
    var mChoice=null;
    try{mChoice=modelPolicy(null,pol,node,prevFrom);}catch(e){mChoice=null;}
    if(mChoice&&isFinite(mChoice.to)&&
       (mChoice.to===prevFrom||
        outgoing(node,prevFrom).some(function(o){return o.to===mChoice.to;}))){
      if(mChoice.to===prevFrom&&prevFrom!==node&&G){
        G.policeUturns=(G.policeUturns||0)+1;
        G.policeUturnBy=G.policeUturnBy||{};
        var mk=pol.mode+"/"+pol.role;G.policeUturnBy[mk]=(G.policeUturnBy[mk]||0)+1;}
      var mTurn=Math.abs(angDiff(bearing(node,mChoice.to),pol.heading));
      if(mTurn>2.4)pol.speed=Math.min(pol.speed,G.cfg.sharpTurnSpeed||TUNING.policeSharpTurnSpeed);
      else if(mTurn>0.6)pol.speed=Math.min(pol.speed,TUNING.policeTurnSpeed);
      pol.visitCounts=pol.visitCounts||{};
      pol.visitCounts[mChoice.to]=(pol.visitCounts[mChoice.to]||0)+1;
      return mChoice.to;
    }
  }
  var target=policeTargetNode(pol);
  /* Target commitment: a cop that just committed to a junction keeps
     that commitment briefly instead of flip-flopping as the pin moves,
     unless it can see the driver (follow-from-sighting outranks any
     patrol commitment) or has an avenue assignment. */
  if(!pol.following&&pol.mode!=="chase"&&pol.mode!=="investigate"&&
     (pol.avenueTarget===null||pol.avenueTarget===undefined)&&
     pol.commitTarget!==null&&pol.commitTarget!==undefined&&
     pol.commitTarget!==node&&G.time<(pol.commitUntil||0)&&
     target!==pol.commitTarget){
    target=pol.commitTarget;
  }else if(target!==node){
    pol.commitTarget=target;pol.commitUntil=G.time+2.6;
  }
  /* Head-on interceptor that just passed you U-turns to tail instead of
     sailing on to a cut-off you already beat. */
  if(pol.following&&prevFrom>=0&&prevFrom!==node&&
     (pol.interceptor||pol.avenueTarget!==null&&pol.avenueTarget!==undefined)&&
     Math.abs(angDiff(pol.heading,G.player.heading))>2.2&&
     Math.hypot(pol.x-G.player.x,pol.y-G.player.y)<60)
    target=prevFrom;
  if(node===target){
    if(pol.following||pol.mode==="chase"||pol.mode==="investigate"){
      /* Arrived at the junction the player is heading for (head-on
         intercept): keep driving at the player down their street
         instead of picking a patrol node and driving away. */
      target=pol.following?(G.player.to===node?G.player.from:G.player.to)
        :lastSeenTargetNode(pol);
      if(target===node)target=straightest(node,pol.heading,prevFrom);
    }
    /* arrived: avenue unit holds the junction area; others fan out */
    else if(pol.avenueTarget===node&&G.time<pol.avenueUntil){
      target=pickAroundNode(node);
    }else if(holdingGuard(pol)){
      pol.patrolNode=pickGuardPatrol(pol);
      target=pol.patrolNode;
    }else if(G.lkp&&G.lkpActive&&!(pol.eye>=1)){
      pol.searchNode=pickSearchNode(pol);
      target=pol.searchNode;
    }else{
      pol.patrolNode=(pol.guardNode!==null&&pol.guardNode!==undefined)?
        pickGuardPatrol(pol):pickPatrolNode(node,pol);
      target=pol.patrolNode;
    }
    if(node===target)return straightest(node,pol.heading,prevFrom);
  }
  /* Rule policy needs only target+role; full perception is built only
     for a non-rule policy, keeping junction decisions cheap. */
  var useModel=policePolicyName==="model"&&modelEngaged;
  var perception=useModel?buildPerception(pol,node,prevFrom,target):
    {targetNode:target,self:{role:pol.role}};
  var choice=null;
  try{choice=useModel?modelPolicy(perception,pol,node,prevFrom):
    rulePolicy(perception,pol,node,prevFrom);}
  catch(e){choice=null;}
  function isLegal(c){
    return c&&isFinite(c.to)&&(c.to===prevFrom||
      outgoing(node,prevFrom).some(function(o){return o.to===c.to;}));
  }
  var legal=isLegal(choice);
  if(!legal&&useModel){
    try{choice=rulePolicy(perception,pol,node,prevFrom);}catch(e){choice=null;}
    legal=isLegal(choice);
  }
  if(legal){
    /* Structured mistakes (skill lever): a non-engaged cop sometimes
       takes a wrong branch at a junction — visible, exploitable,
       rarer as levels rise. Never while following/chasing. */
    if(G.cfg.mistakeRate&&!pol.following&&pol.mode!=="chase"&&
       rnd()<G.cfg.mistakeRate){
      var alts=outgoing(node,prevFrom).filter(function(o){
        return o.to!==choice.to&&
          !(G.cfg.oneways&&wrongWay(o.edge,node,o.to));});
      if(alts.length){
        choice={to:alts[Math.floor(rnd()*alts.length)].to,role:choice.role};
        G.policeMistakes=(G.policeMistakes||0)+1;
      }
    }
    if(choice.to===prevFrom&&prevFrom!==node&&G){
      G.policeUturns=(G.policeUturns||0)+1;
      G.policeUturnBy=G.policeUturnBy||{};
      var uk=pol.mode+"/"+pol.role+"/"+(target===prevFrom?"tgtBack":target===node?"tgtHere":"tgtOther")+"/"+(pol.guardNode!==null&&pol.guardNode!==undefined?"guard":"noguard");G.policeUturnBy[uk]=(G.policeUturnBy[uk]||0)+1;}
    if(choice.role)pol.role=choice.role;
    var turn=Math.abs(angDiff(bearing(node,choice.to),pol.heading));
    if(turn>2.4)pol.speed=Math.min(pol.speed,G.cfg.sharpTurnSpeed||TUNING.policeSharpTurnSpeed);
    else if(turn>0.6)pol.speed=Math.min(pol.speed,TUNING.policeTurnSpeed);
    pol.visitCounts=pol.visitCounts||{};
    pol.visitCounts[choice.to]=(pol.visitCounts[choice.to]||0)+1;
    return choice.to;
  }
  return straightest(node,pol.heading,prevFrom);
}
function pickPatrolNode(fromNode,pol){
  /* Corridor sector patrol: loop junctions around the sector anchor
     until heat/search takes over. */
  var heatNow=(typeof G!=="undefined"&&G)?G.heat||0:0;
  if(pol&&pol.sectorNode!==null&&pol.sectorNode!==undefined&&!heatNow&&
     !(G&&G.lkpActive)){
    var anchor=NODES[pol.sectorNode],sBest=-1,sBs=-1e9;
    for(var st=0;st<36;st++){
      var si=Math.floor(rnd()*NODES.length);
      if(ADJ[si].length<2||si===fromNode)continue;
      var ad=Math.hypot(NODES[si].x-anchor.x,NODES[si].y-anchor.y);
      if(ad<50||ad>190)continue;
      var dFrom2=Math.hypot(NODES[si].x-NODES[fromNode].x,
                            NODES[si].y-NODES[fromNode].y);
      if(dFrom2<70)continue;
      var sScore=rnd()*90-Math.abs(ad-120)*0.5;
      if(sScore>sBs){sBs=sScore;sBest=si;}
    }
    if(sBest>=0)return sBest;
  }
  var b=currentMap.bounds,cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2;
  var sector=(pol&&pol.patrolSector)||0,sectors=(pol&&pol.patrolSectors)||1;
  var sectorAng=-Math.PI+2*Math.PI*(sector+0.5)/sectors;
  var heat=(typeof G!=="undefined"&&G)?G.heat||0:0;
  if(heat)sectorAng+=Math.floor(G.time/22)*0.9;
  var best=-1,bs=-1e9;
  for(var tries=0;tries<36;tries++){
    var i=Math.floor(rnd()*NODES.length);
    if(ADJ[i].length<2)continue;
    var dFrom=Math.hypot(NODES[i].x-NODES[fromNode].x,NODES[i].y-NODES[fromNode].y);
    if(dFrom<(heat?180:230))continue;
    var ang=Math.atan2(NODES[i].y-cy,NODES[i].x-cx);
    var score=rnd()*120-Math.abs(angDiff(ang,sectorAng))*(heat?55:150);
    if((heat||(pol&&pol.patrolBiasExit))&&G.exits){
      /* Heat: patrol sectors contract toward exit approaches and sweep
         a ring around the last-known area instead of roaming far. */
      var dExit=1e9;
      G.exits.forEach(function(ex){
        dExit=Math.min(dExit,Math.hypot(NODES[i].x-NODES[ex].x,
                                       NODES[i].y-NODES[ex].y));});
      if(dExit<320)score+=(320-dExit)*(heat>=2?1.15:0.7);
      var cx2=null,cy2=null;
      if(G.lkp&&G.lkpActive&&G.time-G.lkpAt<=18){cx2=G.lkp.x;cy2=G.lkp.y;}
      else if(pol&&pol.lastSeenAt>0){cx2=pol.lastSeenX;cy2=pol.lastSeenY;}
      if(cx2!==null){
        var dCentre=Math.hypot(NODES[i].x-cx2,NODES[i].y-cy2);
        score-=Math.abs(dCentre-190)*(heat>=2?0.85:0.45);
        var cAng=Math.atan2(NODES[i].y-cy2,NODES[i].x-cx2);
        score-=Math.abs(angDiff(cAng,sectorAng))*(heat>=2?90:45);
      }
      score-=dFrom*0.18;
    }
    if(score>bs){bs=score;best=i;}
  }
  return best>=0?best:nearestNode(-NODES[fromNode].x,-NODES[fromNode].y);
}
function pickAroundNode(center){
  var g=NODES[center];
  for(var tries=0;tries<24;tries++){
    var i=Math.floor(rnd()*NODES.length);
    var d=Math.hypot(NODES[i].x-g.x,NODES[i].y-g.y);
    if(ADJ[i].length>=2&&d>45&&d<125)return i;
  }
  return center;
}
function pickGuardPatrol(pol){
  if(pol.guardPatrolNodes&&pol.guardPatrolNodes.length>2){
    var curIdx=pol.guardPatrolNodes.indexOf(pol.to);
    pol.guardLoopIdx=curIdx>=0?(curIdx+1)%pol.guardPatrolNodes.length:
      ((pol.guardLoopIdx||0)+1)%pol.guardPatrolNodes.length;
    return pol.guardPatrolNodes[pol.guardLoopIdx];
  }
  var g=NODES[pol.guardNode];
  var heat=(typeof G!=="undefined"&&G)?G.heat||0:0;
  var maxD=Math.min(heat>=2?105:heat>=1?130:150,pol.guardRadius||999);
  for(var tries=0;tries<24;tries++){
    var i=Math.floor(rnd()*NODES.length);
    var d=Math.hypot(NODES[i].x-g.x,NODES[i].y-g.y);
    if(ADJ[i].length>=2&&d>55&&d<maxD)return i;
  }
  return pol.guardNode;
}
function pickSearchNode(pol){
  var lkp=G.lkp,best=null,bs=-1e9;
  var fanout=(G.cfg.searchFanout||1)*(1+(G.heat||0)*0.12);
  var uncertainty=Math.min(260,18+(G.time-G.lkpAt)*17)*fanout;
  var lkpNode=nearestNode(lkp.x,lkp.y);
  var fromLkp=exitDistances(lkpNode);
  var fromCop=exitDistances(pol.to);
  var exitDists=G.exits.map(function(e){return exitDistances(e);});
  G.searchBonusCache=G.searchBonusCache||{};
  var exitBonus=G.searchBonusCache[lkpNode];
  if(!exitBonus){
    exitBonus=new Float64Array(NODES.length);
    for(var bi=0;bi<NODES.length;bi++)
      exitDists.forEach(function(ed){
        if(fromLkp[bi]+ed[bi]<ed[lkpNode]+45)exitBonus[bi]+=95;
      });
    G.searchBonusCache[lkpNode]=exitBonus;
  }
  for(var i=0;i<NODES.length;i++){
    var d=Math.hypot(NODES[i].x-lkp.x,NODES[i].y-lkp.y);
    if(d<45||d>uncertainty+110*fanout||ADJ[i].length<2)continue;
    var dir=Math.atan2(NODES[i].y-lkp.y,NODES[i].x-lkp.x);
    var score=rnd()*36+Math.cos(angDiff(dir,lkp.heading))*85-d*0.18;
    score+=exitBonus[i]; /* likely route from pin toward an exit */
    score-=fromCop[i]*0.3; /* check reachable junctions first */
    /* fan out: do not check the same junction as a teammate */
    G.police.forEach(function(other){
      if(other!==pol&&other.searchNode!==null&&other.searchNode!==undefined){
        var od=Math.hypot(NODES[i].x-NODES[other.searchNode].x,
                          NODES[i].y-NODES[other.searchNode].y);
        if(od<95*fanout)score-=170;
      }
    });
    if(pol.visitCounts&&pol.visitCounts[i])score-=pol.visitCounts[i]*28;
    if(pol.searchNode===i)score-=220;
    if(score>bs){bs=score;best=i;}
  }
  return best===null?nearestNode(lkp.x,lkp.y):best;
}

