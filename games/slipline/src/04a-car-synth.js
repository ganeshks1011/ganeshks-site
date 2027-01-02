"use strict";
/* =====================================================================
   MODULE 4a · CAR SYNTH — Ganesh's pasted TypeScript CarAudioEngine,
   adapted to plain JS and Slipline telemetry, blended with the real
   recorded samples from module 4. Loaded after 04, before 08: this
   module wraps updateAudio (call original, then apply synth + mode
   gains); the music lane in 08 wraps this wrapper in turn. Siren,
   crash, rev and music are untouched in every mode.

   Five persistent chains, created once when the AudioContext exists,
   modulated per frame from telemetry
   {speedNorm 0..1, rpm 800..7500, steer -1..1, slip 0..1,
    brake 0..1, absActive, duck}:
   1. Engine: sawtooth + triangle dual osc (fundamental
      32+rpmNorm*165 Hz, harmonic x2.01) through resonant lowpass
      Q2.2, cutoff 220+rpmNorm*1900, pasted gain 0.18+rpmNorm*0.25.
   2. Road noise: looping noise -> bandpass Q0.7,
      freq 280+speedNorm*950, pasted gain speedNorm*0.18 cap 0.26.
   3. Turning: turnLoad=|steer|*speedNorm, pitch droop
      1-turnLoad*0.04, filter droop x(1-turnLoad*0.18),
      stereo pan steer*0.35 capped +-0.5 (engine+road route
      through the panner; tyre chains stay centred).
   4. Drift: noise -> bandpass Q9,
      freq 1350+speedNorm*900+slip*450, pasted gain
      smoothstep(0.22,0.85,slip)*min(1,speedNorm*1.4)*0.28;
      whistle sine+triangle at screech*0.88 / screech*0.905
      (screech = drift bandpass centre) through bandpass Q4,
      pasted gain driftAmt*0.06.
   5. Brake: noise -> highpass 1100 -> highshelf 2600 +6dB,
      pasted gain brake*clamp(speedNorm*2.2,0.15,1)*0.14;
      ABS LFO sine 15Hz, pasted depth brake*0.09 when absActive
      (capped at 80% of the brake gain so the AM never inverts).

   Scale factors (CAR_SYNTH_SCALE) bring the pasted standalone
   levels under the existing mix: recorded sample base is
   ~0.05-0.15 and the existing synth engine gain ~0.016-0.044
   (pre-sfxGain), so the synth must not drown siren/samples.
   Engine x0.22 -> 0.040-0.095, road x0.18 -> max 0.032,
   drift x0.18 -> max 0.050, whistle x0.35 -> max 0.021,
   brake/ABS x0.20 -> max 0.028 / depth max 0.018.

   A/B modes (carAudioModeScales): blend (default) synth x0.55 +
   samples x0.7; synth x1.25 + samples x0; samples x0 + samples
   x1 (existing behaviour). Total engine level stays roughly
   constant: at full load samples-only ~0.15, blend
   ~0.7*0.15+0.55*0.095=0.16, synth-only ~1.25*0.095=0.12 plus
   road noise. ?audio=synth|samples|blend overrides the persisted
   choice at load; the pause-menu button cycles and persists.

   All parameter writes use setTargetAtTime (tc 0.04) — no zipper
   noise or clicks. Nodes are created once; the per-frame update
   writes into preallocated telemetry/params/scales objects and
   allocates nothing. Gear shifts need no code here: rpm comes
   from lastEngineParams, which already drops on each upshift.
   ===================================================================== */
var CAR_SYNTH_SCALE={engine:0.22,road:0.18,drift:0.18,
  whistle:0.35,brake:0.2,abs:0.2};
var CAR_AUDIO_MODES=["blend","synth","samples"];
function carClamp(v,lo,hi){return Math.max(lo,Math.min(hi,v));}
function carClamp01(v){return carClamp(v,0,1);}
function carSmoothstep(a,b,x){
  var t=carClamp01((x-a)/(b-a));return t*t*(3-2*t);
}
function carRound(v,dp){var m=Math.pow(10,dp);return Math.round(v*m)/m;}

/* Pure: telemetry -> every chain parameter. `out` is an optional
   preallocated object the frame loop reuses; gates call without. */
function carSynthParams(tel,out){
  var p=out||{};
  var speedNorm=carClamp01(tel.speedNorm||0);
  var rpm=carClamp(tel.rpm||820,800,7500);
  var rpmNorm=carClamp01((rpm-800)/(7500-800));
  var steer=carClamp(tel.steer||0,-1,1);
  var slip=carClamp01(tel.slip||0);
  var brake=carClamp01(tel.brake||0);
  var duckGain=tel.duck?0.6:1; /* matches sampleMix duck */
  var turnLoad=Math.abs(steer)*speedNorm;
  var pitchDroop=1-turnLoad*0.04;
  var filterDroop=1-turnLoad*0.18;
  var driftAmt=carSmoothstep(0.22,0.85,slip)*
    Math.min(1,speedNorm*1.4);
  var screechHz=1350+speedNorm*900+slip*450;
  var brakeGain=brake*carClamp(speedNorm*2.2,0.15,1)*0.14*
    CAR_SYNTH_SCALE.brake;
  p.speedNorm=carRound(speedNorm,4);
  p.rpmNorm=carRound(rpmNorm,4);
  p.turnLoad=carRound(turnLoad,4);
  p.pitchDroop=carRound(pitchDroop,4);
  p.filterDroop=carRound(filterDroop,4);
  p.pan=carRound(carClamp(steer*0.35,-0.5,0.5),4);
  p.engineFundHz=carRound((32+rpmNorm*165)*pitchDroop,1);
  p.engineHarmHz=carRound(p.engineFundHz*2.01,1);
  p.engineFilterHz=carRound((220+rpmNorm*1900)*filterDroop,1);
  p.engineQ=2.2;
  p.engineGain=carRound((0.18+rpmNorm*0.25)*
    CAR_SYNTH_SCALE.engine*duckGain,4);
  p.roadFreqHz=carRound(280+speedNorm*950,1);
  p.roadQ=0.7;
  p.roadGain=carRound(Math.min(0.26,speedNorm*0.18)*
    CAR_SYNTH_SCALE.road*duckGain,4);
  p.driftAmt=carRound(driftAmt,4);
  p.driftFreqHz=carRound(screechHz,1);
  p.driftQ=9;
  p.driftGain=carRound(driftAmt*0.28*CAR_SYNTH_SCALE.drift,4);
  p.whistleSineHz=carRound(screechHz*0.88,1);
  p.whistleTriHz=carRound(screechHz*0.905,1);
  p.whistleFreqHz=carRound(screechHz,1);
  p.whistleQ=4;
  p.whistleGain=carRound(driftAmt*0.06*CAR_SYNTH_SCALE.whistle,4);
  p.brakeGain=carRound(brakeGain,4);
  p.absRateHz=15;
  p.absDepth=carRound(tel.absActive?
    Math.min(brake*0.09*CAR_SYNTH_SCALE.abs,brakeGain*0.8):0,4);
  return p;
}

/* Pure: raw game state -> telemetry. Choices, honestly:
   - speedNorm = speed/37 (cruise top speed, m/s).
   - rpm passes through from engineParams (gear model, drops on
     upshift); clamped to the pasted 800..7500 range in params.
   - steer blends heading turn rate (primary: actual yaw,
     2.2 rad/s = full lock) with slip-angle sign (confirms drift
     direction): 0.65/0.35, clamped -1..1.
   - slip = |slipAngle|/0.45 (render slip angle rad; drift is
     |slip|>0.2 in the render feel code, so the smoothstep gate
     at 0.22 starts just past real drift onset).
   - brake from deceleration: clamp((-accel-6)/22). accel uses
     the same *30 frame assumption as updateAudio in module 4.
   - absActive is a proxy, not a gameplay system: hard braking
     (brake>0.65) while still fast (speed>14 m/s) and shedding
     speed fast (accel<-20). Slipline has no ABS model; this only
     pulses the brake noise like ABS judder under a panic stop. */
function carTelemetryFrom(input,out){
  var t=out||{};
  var speed=Math.max(0,input.speed||0);
  var accel=input.accel||0;
  var slipAngle=input.slipAngle||0;
  var steerFromTurn=carClamp((input.turnRate||0)/2.2,-1,1);
  var steerFromSlip=carClamp(slipAngle/0.45,-1,1);
  t.speedNorm=carRound(carClamp01(speed/37),4);
  t.rpm=input.rpm||820;
  t.steer=carRound(carClamp(
    0.65*steerFromTurn+0.35*steerFromSlip,-1,1),4);
  t.slip=carRound(carClamp01(Math.abs(slipAngle)/0.45),4);
  t.brake=carRound(carClamp01((-accel-6)/22),4);
  t.absActive=t.brake>0.65&&speed>14&&accel<-20;
  t.duck=!!input.duck;
  return t;
}

/* Pure mode resolution: ?audio= wins at load, then the persisted
   pause-menu choice, then blend. Unknown values fall through. */
function carAudioModeFrom(search,stored){
  var q=null;
  try{q=new URLSearchParams(search||"").get("audio");}catch(e){}
  if(CAR_AUDIO_MODES.indexOf(q)>=0)return q;
  if(CAR_AUDIO_MODES.indexOf(stored)>=0)return stored;
  return "blend";
}
function carAudioModeScales(mode,out){
  var s=out||{};
  if(mode==="synth"){s.synth=1.25;s.samples=0;}
  else if(mode==="samples"){s.synth=0;s.samples=1;}
  else{s.synth=0.55;s.samples=0.7;}
  return s;
}
function carAudioModeLabel(mode){
  return "Car sound: "+(mode==="synth"?"Synth":
    mode==="samples"?"Samples":"Blend");
}
var carAudioMode="blend";
try{
  carAudioMode=carAudioModeFrom(
    typeof location!=="undefined"?location.search:"",
    localStorage.getItem("slipline-car-audio-mode"));
}catch(e){}
function setCarAudioMode(mode){
  if(CAR_AUDIO_MODES.indexOf(mode)<0)mode="blend";
  carAudioMode=mode;
  try{localStorage.setItem("slipline-car-audio-mode",mode);}catch(e){}
  var b=document.getElementById("pauseCarAudioBtn");
  if(b){b.textContent=carAudioModeLabel(mode);
    b.setAttribute("aria-label",
      "Car sound source, currently "+mode);}
}
function cycleCarAudioMode(){
  var i=CAR_AUDIO_MODES.indexOf(carAudioMode);
  setCarAudioMode(CAR_AUDIO_MODES[(i+1)%CAR_AUDIO_MODES.length]);
  if(typeof playSfx==="function")playSfx("ui",0.8);
}
/* Pause-menu button, injected like pauseSfxBtn in module 4
   (after it, so Sound / Effects / Car sound stay grouped). */
try{
  var _anchor=document.getElementById("pauseSfxBtn")||
    document.getElementById("pauseSoundBtn");
  if(_anchor&&_anchor.parentNode&&document.createElement){
    var _cab=document.createElement("button");
    _cab.id="pauseCarAudioBtn";_cab.type="button";
    _cab.addEventListener("click",function(){cycleCarAudioMode();});
    if(_anchor.nextSibling)
      _anchor.parentNode.insertBefore(_cab,_anchor.nextSibling);
    else _anchor.parentNode.appendChild(_cab);
  }
}catch(e){}
setCarAudioMode(carAudioMode);

/* ---- persistent node graph (created once, lazily) ---- */
var carSynth=null,carSampleModeGain=null;
var carWired={idle:false,drive:false,skid:false};
var CAR_SAMPLE_LOOPS=["idle","drive","skid"];
function ensureCarSynth(){
  if(carSynth||!AC||!sfxGain||!sharedNoiseBuf)return carSynth;
  try{
    var master=AC.createGain();master.gain.value=0;
    master.connect(sfxGain);
    var pan=AC.createStereoPanner?AC.createStereoPanner():null;
    if(pan)pan.connect(master);
    var carBody=pan||master; /* engine+road pan with steering */
    function osc(type,freq,gainVal,dest){
      var o=AC.createOscillator();o.type=type;o.frequency.value=freq;
      var g=AC.createGain();g.gain.value=gainVal;
      o.connect(g);g.connect(dest);o.start();
      return o;
    }
    function filter(type,freq,q){
      var f=AC.createBiquadFilter();f.type=type;
      f.frequency.value=freq;f.Q.value=q;return f;
    }
    function noiseChain(filters,dest){
      var src=AC.createBufferSource();src.buffer=sharedNoiseBuf;
      src.loop=true;
      var head=src;
      for(var i=0;i<filters.length;i++){
        head.connect(filters[i]);head=filters[i];
      }
      var g=AC.createGain();g.gain.value=0;
      head.connect(g);g.connect(dest||master);src.start();
      return {src:src,gain:g};
    }
    /* 1. engine: saw+triangle -> resonant lowpass -> gain -> pan */
    var engFilter=filter("lowpass",220,2.2);
    var engGain=AC.createGain();engGain.gain.value=0;
    engFilter.connect(engGain);engGain.connect(carBody);
    var engSaw=osc("sawtooth",32,0.75,engFilter);
    var engTri=osc("triangle",64,0.5,engFilter);
    /* 2. road noise -> bandpass -> gain -> pan */
    var roadFilter=filter("bandpass",280,0.7);
    var road=noiseChain([roadFilter],carBody);
    /* 4. drift noise + whistle */
    var driftFilter=filter("bandpass",1350,9);
    var drift=noiseChain([driftFilter]);
    var whistleFilter=filter("bandpass",1350,4);
    var whistleGain=AC.createGain();whistleGain.gain.value=0;
    whistleFilter.connect(whistleGain);whistleGain.connect(master);
    var whistleSine=osc("sine",1188,0.6,whistleFilter);
    var whistleTri=osc("triangle",1222,0.4,whistleFilter);
    /* 5. brake noise + ABS LFO on its gain */
    var brakeHp=filter("highpass",1100,0.7);
    var brakeShelf=filter("highshelf",2600,0.7);
    brakeShelf.gain.value=6;
    var brake=noiseChain([brakeHp,brakeShelf]);
    var absLfo=AC.createOscillator();absLfo.type="sine";
    absLfo.frequency.value=15;
    var absDepth=AC.createGain();absDepth.gain.value=0;
    absLfo.connect(absDepth);absDepth.connect(brake.gain.gain);
    absLfo.start();
    /* recorded idle/drive/skid loops get re-routed through this
       mode gain once they load, so A/B scaling needs no per-frame
       gain recompute. Siren sample voices are not routed here. */
    carSampleModeGain=AC.createGain();
    carSampleModeGain.gain.value=
      carAudioModeScales(carAudioMode).samples;
    carSampleModeGain.connect(sfxGain);
    carSynth={master:master,pan:pan,
      engSaw:engSaw,engTri:engTri,engFilter:engFilter,
      engGain:engGain,roadFilter:roadFilter,roadGain:road.gain,
      driftFilter:driftFilter,driftGain:drift.gain,
      whistleSine:whistleSine,whistleTri:whistleTri,
      whistleFilter:whistleFilter,whistleGain:whistleGain,
      brakeGain:brake.gain,absLfo:absLfo,absDepth:absDepth};
  }catch(e){carSynth=null;}
  return carSynth;
}
function wireSampleModeGains(){
  for(var i=0;i<CAR_SAMPLE_LOOPS.length;i++){
    var name=CAR_SAMPLE_LOOPS[i];
    if(sampleLoops[name]&&!carWired[name]){
      try{
        sampleLoops[name].gain.disconnect();
        sampleLoops[name].gain.connect(carSampleModeGain);
        carWired[name]=true;
      }catch(e){}
    }
  }
}
var CAR_SYNTH_TC=0.04;
function applyCarSynth(p,active,scales,t){
  var n=carSynth,tc=CAR_SYNTH_TC;
  n.master.gain.setTargetAtTime(active?scales.synth:0,t,tc);
  carSampleModeGain.gain.setTargetAtTime(scales.samples,t,tc);
  if(!active){
    n.engGain.gain.setTargetAtTime(0,t,tc);
    n.roadGain.gain.setTargetAtTime(0,t,tc);
    n.driftGain.gain.setTargetAtTime(0,t,tc);
    n.whistleGain.gain.setTargetAtTime(0,t,tc);
    n.brakeGain.gain.setTargetAtTime(0,t,tc);
    n.absDepth.gain.setTargetAtTime(0,t,tc);
    if(n.pan)n.pan.pan.setTargetAtTime(0,t,tc);
    return;
  }
  n.engSaw.frequency.setTargetAtTime(p.engineFundHz,t,tc);
  n.engTri.frequency.setTargetAtTime(p.engineHarmHz,t,tc);
  n.engFilter.frequency.setTargetAtTime(p.engineFilterHz,t,tc);
  n.engFilter.Q.setTargetAtTime(p.engineQ,t,tc);
  n.engGain.gain.setTargetAtTime(p.engineGain,t,tc);
  n.roadFilter.frequency.setTargetAtTime(p.roadFreqHz,t,tc);
  n.roadFilter.Q.setTargetAtTime(p.roadQ,t,tc);
  n.roadGain.gain.setTargetAtTime(p.roadGain,t,tc);
  if(n.pan)n.pan.pan.setTargetAtTime(p.pan,t,tc);
  n.driftFilter.frequency.setTargetAtTime(p.driftFreqHz,t,tc);
  n.driftFilter.Q.setTargetAtTime(p.driftQ,t,tc);
  n.driftGain.gain.setTargetAtTime(p.driftGain,t,tc);
  n.whistleSine.frequency.setTargetAtTime(p.whistleSineHz,t,tc);
  n.whistleTri.frequency.setTargetAtTime(p.whistleTriHz,t,tc);
  n.whistleFilter.frequency.setTargetAtTime(p.whistleFreqHz,t,tc);
  n.whistleFilter.Q.setTargetAtTime(p.whistleQ,t,tc);
  n.whistleGain.gain.setTargetAtTime(p.whistleGain,t,tc);
  n.brakeGain.gain.setTargetAtTime(p.brakeGain,t,tc);
  n.absLfo.frequency.setTargetAtTime(p.absRateHz,t,tc);
  n.absDepth.gain.setTargetAtTime(p.absDepth,t,tc);
}
/* Preallocated frame state: update allocates nothing. Own prev
   speed/heading because module 4 already consumed its pair. */
var carPrev={speed:0,heading:0,init:false};
var carTelInput={speed:0,rpm:820,slipAngle:0,turnRate:0,
  accel:0,duck:false};
var carTel={speedNorm:0,rpm:820,steer:0,slip:0,brake:0,
  absActive:false,duck:false};
var carParams={};
var carScales={synth:0.55,samples:0.7};
var _updateAudioNoCarSynth=updateAudio;
updateAudio=function(){
  _updateAudioNoCarSynth();
  if(!AC||!sfxGain)return;
  if(!ensureCarSynth())return;
  wireSampleModeGains();
  carAudioModeScales(carAudioMode,carScales);
  var active=!muted&&!document.hidden&&G&&
    G.phase==="playing"&&!G.sim;
  var t=AC.currentTime;
  if(!active){
    carPrev.init=false;
    applyCarSynth(null,false,carScales,t);
    return;
  }
  var p=G.player;
  var accel=carPrev.init?(p.speed-carPrev.speed)*30:0;
  var turnRate=carPrev.init?
    angDiff(p.heading,carPrev.heading)*30:0;
  carPrev.speed=p.speed;carPrev.heading=p.heading;
  carPrev.init=true;
  carTelInput.speed=p.speed;
  carTelInput.rpm=lastEngineParams?lastEngineParams.rpm:820;
  carTelInput.slipAngle=p.slip||0;
  carTelInput.turnRate=turnRate;
  carTelInput.accel=accel;
  carTelInput.duck=!!(G.seenNow||G.busted>0.35);
  carTelemetryFrom(carTelInput,carTel);
  carSynthParams(carTel,carParams);
  applyCarSynth(carParams,true,carScales,t);
};
