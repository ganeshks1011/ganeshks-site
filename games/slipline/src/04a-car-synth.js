"use strict";
/* =====================================================================
   MODULE 4a · CAR SYNTH — Ganesh's pasted TypeScript CarAudioEngine,
   adapted to plain JS and Slipline telemetry, blended with the real
   recorded samples from module 4. Loaded after 04, before 08: this
   module wraps updateAudio (call original, then apply synth + mode
   gains). Siren, crash, rev, city beds, rain and music are untouched
   in every mode. Round 2 (reviewer 6.5, four P1s + Ganesh steer):
   real-dt telemetry, session-only ?audio=, old synth layers gated by
   mode, drift scrape, V6 flyby traffic, rickshaw putt-putt in auto
   cities. All steer sounds are original synth recipes recreating the
   character of the references; no copied audio anywhere.

   Five pasted chains, created once when the AudioContext exists,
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
   4. Drift: noise -> bandpass Q9 screech + whistle sine/triangle,
      now REDUCED (screech x0.45, whistle x0.5 of round 1) so the
      scrape layer below dominates: a lunch-tray drift is plastic
      scraping/chattering + muted scrub, not a sustained squeal.
   5. Brake: noise -> highpass 1100 -> highshelf 2600 +6dB,
      pasted gain brake*clamp(speedNorm*2.2,0.15,1)*0.14;
      ABS LFO sine 15Hz, depth capped at 80% of the brake gain.
   6. Drift scrape (steer A): noise -> bandpass Q1.1 at
      520+speedNorm*380+slip*220 Hz (lower and far rougher than the
      Q9 screech), gain smoothstep(0.18,0.8,slip)*speedFactor*0.075,
      chatter AM sine LFO 11+slip*6 Hz at 55% depth. At full slip
      scrape 0.075 > screech 0.023 > whistle 0.011: scrape leads.
   7. Flyby traffic (steer B): nearest ambient car (07-render's
      ambientCars, read-only here) gets a throaty V6: saw + square
      sub through lowpass 700, fundamental 90..160 Hz by relative
      speed, doppler pitch ratio 1+closing*0.0045 (clamped
      0.86..1.14, >1 approaching, <1 receding), gain
      0.09/(1+(dist/16)^2) peaking at the pass, stylised pan sweep
      that flips sign through the pass. Round 3 (reviewer 7.8 P1):
      the hook is a pure state machine (flybyStep, gate-tested with
      scripted traffic). The engaged car is tracked by identity,
      so a nearer car cannot cut it off; actual velocity comes
      from position deltas stored in flyState, never heading x
      nominal cruise speed (holding/yielding cars move slower
      than nominal, so nominal velocity droned/phantomed).
      Engage only inside 70m with closing > 4 m/s (a receding or
      matched car never starts one); release into a 2.5s cooldown
      on EVERY exit: past 95m, despawn/recycle, duck/inactive,
      teleport, or quiet (|closing| < 1.5 and relative speed
      < 2.5 sustained 0.5s: matched alongside / both stopped;
      relative speed keeps the pass peak, where closing crosses
      zero at full relative speed, from being cut). Cooldown
      gates every engage, so switching to another nearest car
      cannot bypass it. Ducked silent while seen/chase, silent
      in menu/sim/muted like everything. Ambient traffic is not
      the player's car, so flyby plays in all A/B modes.
   8. Rickshaw putt-putt (steer C): auto cities (theme player
      shape "auto": Chennai, Delhi, Pondicherry; Bengaluru's white
      cab is a sedan and stays a car) replace the muscle-car
      character with a single-cylinder pulse train: saw at
      2*pulseHz + square at pulseHz (pulseHz = rpm/60 clamped
      15..60, the firing rate) through a bandpass buzz
      300..900 Hz, amplitude-modulated at pulseHz (base 55% +
      depth 45% of gain, so it chugs instead of droning), gain
      0.05..0.10 by rpm, ducked while seen.

   Scale factors (CAR_SYNTH_SCALE) bring the pasted standalone
   levels under the existing mix: recorded sample base is
   ~0.05-0.15 and the existing synth engine gain ~0.016-0.044
   (pre-sfxGain), so the synth must not drown siren/samples.
   Engine x0.22 -> 0.040-0.095, road x0.18 -> max 0.032,
   screech x0.18x0.45 -> max 0.023, whistle x0.35x0.5 -> max
   0.011, brake/ABS x0.20 -> max 0.028 / depth max 0.018.
   Drift, whistle, scrape and brake are ducked x0.6 while seen,
   same as engine/road (reviewer P2).

   A/B modes (carAudioMixFor): the OLD module-4 synth layers
   (engineGain, wind, scrub, intake, exhaust, drift, brake,
   brakeTone) are gated by mode after the original updateAudio
   runs, by re-issuing their targets from lastEngineParams scaled
   by mix.old (reading .value and scaling would compound decay
   frame over frame; recomputing the target does not). City beds,
   rain and siren are not gated.
   Car cities:  blend  synth x0.55 samples x0.7 old x0.35
                synth  synth x1.25 samples x0   old x0 (pasted
                       synth alone, clean A/B)
                samples synth x0   samples x1   old x1 (existing
                       behaviour: old synth faint under samples)
   Auto cities: the muscle samples and car synth engine are the
   wrong vehicle, so the rickshaw is primary in every mode:
                blend  rickshaw x1    samples x0.12 carEngine x0.15
                       old x0.35, road/scrape/brake synth x0.55
                synth  rickshaw x1.15 samples x0    carEngine x0
                       old x0, road/scrape/brake synth x1.25
                samples rickshaw x0.85 samples x0.15 carEngine x0
                       old x0.35, road/scrape/brake synth x0
   ?audio=synth|samples|blend overrides for the SESSION only and
   never writes localStorage; only the pause-menu button persists.

   Telemetry rates use real dt: performance.now delta clamped to
   [1/240, 0.1]s, accel and turnRate per second. Round 1 used a
   fixed *30 (module 4's assumption), which halved brake/steer at
   60Hz and quartered them at 120Hz. Module 4's own layers keep
   their *30 behaviour; only this module's telemetry is fixed.

   All parameter writes use setTargetAtTime (tc 0.04) — no zipper
   noise or clicks. Nodes are created once; the per-frame update
   writes into preallocated telemetry/params/mix objects and
   allocates nothing. Gear shifts need no code here: rpm comes
   from lastEngineParams, which already drops on each upshift.
   ===================================================================== */
var CAR_SYNTH_SCALE={engine:0.22,road:0.18,drift:0.18,
  whistle:0.35,brake:0.2,abs:0.2,screechCut:0.45,whistleCut:0.5};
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
  var speedFactor=Math.min(1,speedNorm*1.4);
  var driftAmt=carSmoothstep(0.22,0.85,slip)*speedFactor;
  var scrapeAmt=carSmoothstep(0.18,0.8,slip)*speedFactor;
  var screechHz=1350+speedNorm*900+slip*450;
  var brakeGain=brake*carClamp(speedNorm*2.2,0.15,1)*0.14*
    CAR_SYNTH_SCALE.brake*duckGain;
  var scrapeGain=scrapeAmt*0.075*duckGain;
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
  p.driftGain=carRound(driftAmt*0.28*CAR_SYNTH_SCALE.drift*
    CAR_SYNTH_SCALE.screechCut*duckGain,4);
  p.whistleSineHz=carRound(screechHz*0.88,1);
  p.whistleTriHz=carRound(screechHz*0.905,1);
  p.whistleFreqHz=carRound(screechHz,1);
  p.whistleQ=4;
  p.whistleGain=carRound(driftAmt*0.06*CAR_SYNTH_SCALE.whistle*
    CAR_SYNTH_SCALE.whistleCut*duckGain,4);
  /* scrape: lower, broader, chattering; dominates the screech */
  p.scrapeAmt=carRound(scrapeAmt,4);
  p.scrapeFreqHz=carRound(520+speedNorm*380+slip*220,1);
  p.scrapeQ=1.1;
  p.scrapeGain=carRound(scrapeGain,4);
  p.chatterHz=carRound(11+slip*6,2);
  p.chatterDepth=carRound(scrapeGain*0.55,4);
  p.brakeGain=carRound(brakeGain,4);
  p.absRateHz=15;
  p.absDepth=carRound(tel.absActive?
    Math.min(brake*0.09*CAR_SYNTH_SCALE.abs*duckGain,
      brakeGain*0.8):0,4);
  return p;
}

/* Pure: per-second rates from frame deltas. dt is clamped so a
   hitch or a 240Hz panel cannot spike accel/turnRate; the same
   physical decel gives the same accel at any frame rate. */
function carRatesFrom(prevSpeed,prevHeading,speed,heading,dt,out){
  var r=out||{};
  var d=isFinite(dt)&&dt>0?carClamp(dt,1/240,0.1):0;
  r.dt=d;
  r.accel=d?carRound((speed-prevSpeed)/d,3):0;
  r.turnRate=d?carRound(angDiff(heading,prevHeading)/d,4):0;
  return r;
}

/* Pure: raw game state -> telemetry. Choices, honestly:
   - speedNorm = speed/37 (cruise top speed, m/s).
   - rpm passes through from engineParams (gear model, drops on
     upshift); clamped to the pasted 800..7500 range in params.
   - steer blends heading turn rate (primary: actual yaw,
     2.2 rad/s = full lock) with slip-angle sign (confirms drift
     direction): 0.65/0.35, clamped -1..1.
   - slip = |slipAngle|/0.45 (render slip angle rad; drift is
     |slip|>0.2 rad in the render feel code, i.e. slipNorm 0.44;
     the screech smoothstep starts at 0.22 = 0.099 rad, so a faint
     screech begins in hard cornering and reaches ~30% at true
     drift onset — the scrape gate at 0.18 starts earlier still,
     like tray plastic touching down before the slide).
   - brake from deceleration: clamp((-accel-6)/22), accel in
     m/s^2 from real dt (carRatesFrom). Full playerBrake is
     44 m/s^2, so brake saturates well before max braking and
     ABS (accel<-20) fires at any refresh rate.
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

/* Pure: auto-rickshaw cities are exactly the themes whose player
   vehicle shape is "auto" (Chennai, Delhi, Pondicherry today).
   Bengaluru's white cab is shape "sedan" and stays a car. */
function isAutoCity(theme){
  return !!(theme&&theme.player&&theme.player.shape==="auto");
}
/* Pure: rickshaw putt-putt from telemetry. Single cylinder firing
   once per rev: pulseHz=rpm/60 clamped to the 15..60Hz chug band
   (rpm itself is clamped 900..3600 for the pulse; the buzz keeps
   rising with rpm to 900Hz). AM base/depth split is applied in
   the graph: gain param = gain*0.55, LFO depth = gain*0.45. */
function rickshawParams(tel,out){
  var p=out||{};
  var rpm=carClamp(tel.rpm||980,700,6600);
  var rpmNorm=carClamp01((rpm-900)/(5200-900));
  var pulseHz=carClamp(rpm,900,3600)/60;
  p.pulseHz=carRound(pulseHz,2);
  p.fundHz=carRound(pulseHz*2,1);
  p.buzzHz=carRound(300+rpmNorm*600,1);
  p.buzzQ=2.5;
  p.gain=carRound((0.05+rpmNorm*0.05)*(tel.duck?0.6:1),4);
  p.amBaseFrac=0.55;
  p.amDepthFrac=0.45;
  return p;
}
/* Pure: V6 flyby from relative geometry. relDist is signed
   longitudinal distance (ahead +, behind -), closingSpeed is
   radial approach speed (+ approaching, - receding), lateral is
   signed side offset. Gain peaks at the pass (relDist 0), pitch
   ratio is >1 approaching and <1 receding, pan flips sign
   through the pass (stylised front-to-back sweep). */
function flybyParams(relDist,closingSpeed,lateral,out,relSpeedIn){
  var p=out||{};
  var dist=Math.sqrt(relDist*relDist+lateral*lateral);
  /* fundamental follows total relative speed when the wrapper
     supplies it, so pitch does not dip at the pass where radial
     closing crosses zero; doppler ratio still uses closing */
  var relSpeed=carClamp(Math.abs(
    relSpeedIn===undefined?closingSpeed||0:relSpeedIn),0,40);
  var pitchRatio=carClamp(1+(closingSpeed||0)*0.0045,0.86,1.14);
  var side=lateral<0?-1:1;
  p.dist=carRound(dist,2);
  p.gain=carRound(0.09/(1+Math.pow(dist/16,2)),4);
  p.pitchRatio=carRound(pitchRatio,4);
  p.fundHz=carRound((90+relSpeed/40*70)*pitchRatio,1);
  p.filterHz=700;
  p.pan=carRound(carClamp(
    side*0.85*relDist/Math.sqrt(relDist*relDist+
      lateral*lateral+900),-0.85,0.85),4);
  return p;
}
/* Flyby hook state machine (round 3). Pure: cars/player/time are
   injected, state and out are caller-owned, nothing allocates,
   ambientCars entries are read (x/y/alpha) never written.
   One tracked car at a time: while engaged it is followed by
   identity wherever it goes; while idle the nearest car inside
   engage range is the candidate and needs one tracked frame
   before its actual velocity (position delta) is known, so a
   held/stopped car can never phantom-engage on nominal speed.
   Known limit: a nearer matched car stays the candidate and
   blocks a farther closing car until it leaves engage range;
   silence is the safe failure, and it can never cut an engaged
   flyby. */
var FLYBY_ENGAGE_DIST=70,FLYBY_RELEASE_DIST=95;
var FLYBY_ENGAGE_CLOSING=4,FLYBY_COOLDOWN_MS=2500;
var FLYBY_QUIET_CLOSING=1.5,FLYBY_QUIET_REL_SPEED=2.5;
var FLYBY_QUIET_MS=500,FLYBY_MAX_DT=0.5,FLYBY_MAX_SPEED=60;
function flybyStateNew(){
  return {car:null,engaged:false,coolUntilMs:0,quietSinceMs:-1,
    prevX:0,prevY:0,prevPX:0,prevPY:0,prevMs:0,hasPrev:false,
    vx:0,vy:0,pvx:0,pvy:0,hasVel:false};
}
/* Every engaged exit goes through here: cooldown always starts,
   so no exit path (duck, despawn, switch, quiet, range) can be
   followed by an instant re-engage on another car. Releasing a
   mere candidate (never sounded) starts no cooldown. */
function flybyRelease(state,nowMs){
  if(state.engaged)state.coolUntilMs=nowMs+FLYBY_COOLDOWN_MS;
  state.car=null;state.engaged=false;state.quietSinceMs=-1;
  state.hasPrev=false;state.hasVel=false;
}
function flybyTrack(state,car,playerX,playerY,nowMs){
  state.car=car;state.prevX=car.x;state.prevY=car.y;
  state.prevPX=playerX;state.prevPY=playerY;
  state.prevMs=nowMs;state.hasPrev=true;state.hasVel=false;
  state.quietSinceMs=-1;
}
function flybyStep(state,cars,playerX,playerY,playerHeading,
    nowMs,audible,out){
  var p=out||{};
  p.gain=0;p.closing=0;
  if(!audible||!cars||!cars.length){
    flybyRelease(state,nowMs);return p;
  }
  var car=null,dx=0,dy=0,dist=0,i,c;
  if(state.engaged){
    for(i=0;i<cars.length;i++)
      if(cars[i]===state.car){car=cars[i];break;}
    if(!car||(car.alpha!==undefined&&car.alpha<0.3)){
      flybyRelease(state,nowMs);return p; /* despawn/recycle */
    }
  }else{
    var bestDist=FLYBY_ENGAGE_DIST;
    for(i=0;i<cars.length;i++){
      c=cars[i];
      if(!c||(c.alpha!==undefined&&c.alpha<0.3))continue;
      dx=c.x-playerX;dy=c.y-playerY;
      dist=Math.sqrt(dx*dx+dy*dy);
      if(dist<bestDist){bestDist=dist;car=c;}
    }
    if(!car){ /* no candidate: forget tracking, no cooldown */
      state.car=null;state.hasPrev=false;state.hasVel=false;
      return p;
    }
    if(car!==state.car||!state.hasPrev){
      flybyTrack(state,car,playerX,playerY,nowMs);
      return p; /* velocity unknown until the next frame */
    }
  }
  dx=car.x-playerX;dy=car.y-playerY;
  dist=Math.sqrt(dx*dx+dy*dy);
  var dt=(nowMs-state.prevMs)/1000;
  if(dt>FLYBY_MAX_DT){ /* hitch/pause: deltas are not velocity */
    if(state.engaged)flybyRelease(state,nowMs);
    else flybyTrack(state,car,playerX,playerY,nowMs);
    return p;
  }
  if(dt>0){
    var rawVx=(car.x-state.prevX)/dt;
    var rawVy=(car.y-state.prevY)/dt;
    var rawPVx=(playerX-state.prevPX)/dt;
    var rawPVy=(playerY-state.prevPY)/dt;
    if(Math.sqrt(rawVx*rawVx+rawVy*rawVy)>FLYBY_MAX_SPEED||
        Math.sqrt(rawPVx*rawPVx+rawPVy*rawPVy)>FLYBY_MAX_SPEED){
      /* recycled ambient object / player respawn teleport */
      if(state.engaged)flybyRelease(state,nowMs);
      else flybyTrack(state,car,playerX,playerY,nowMs);
      return p;
    }
    var blend=state.hasVel?Math.min(1,dt*8):1;
    state.vx+=(rawVx-state.vx)*blend;
    state.vy+=(rawVy-state.vy)*blend;
    state.pvx+=(rawPVx-state.pvx)*blend;
    state.pvy+=(rawPVy-state.pvy)*blend;
    state.hasVel=true;
    state.prevX=car.x;state.prevY=car.y;
    state.prevPX=playerX;state.prevPY=playerY;
    state.prevMs=nowMs;
  }else if(!state.hasVel)return p;
  var rvx=state.vx-state.pvx,rvy=state.vy-state.pvy;
  var relSpeed=Math.sqrt(rvx*rvx+rvy*rvy);
  var closing=dist>0.01?-(dx*rvx+dy*rvy)/dist:0;
  p.closing=carRound(closing,2);
  if(state.engaged){
    if(dist>=FLYBY_RELEASE_DIST){
      flybyRelease(state,nowMs);return p;
    }
    if(Math.abs(closing)<FLYBY_QUIET_CLOSING&&
        relSpeed<FLYBY_QUIET_REL_SPEED){
      if(state.quietSinceMs<0)state.quietSinceMs=nowMs;
      else if(nowMs-state.quietSinceMs>=FLYBY_QUIET_MS){
        flybyRelease(state,nowMs);return p; /* matched/stopped */
      }
    }else state.quietSinceMs=-1;
  }else{
    if(nowMs<state.coolUntilMs)return p; /* cooldown, any car */
    if(dist>=FLYBY_ENGAGE_DIST||closing<=FLYBY_ENGAGE_CLOSING)
      return p; /* engage only on a real approach */
    state.engaged=true;state.quietSinceMs=-1;
  }
  var fwd=dx*Math.cos(playerHeading)+dy*Math.sin(playerHeading);
  var lat=-dx*Math.sin(playerHeading)+dy*Math.cos(playerHeading);
  flybyParams(fwd,closing,lat,p,relSpeed);
  p.closing=carRound(closing,2);
  /* taper through the quiet window so a matched car fades out
     instead of droning at full gain then cutting at release */
  if(state.quietSinceMs>=0)
    p.gain=carRound(p.gain*Math.max(0,
      1-(nowMs-state.quietSinceMs)/FLYBY_QUIET_MS),4);
  return p;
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
/* Pure mix per mode and vehicle kind. synth scales the pasted
   chains, samples the recorded loops, old the module-4 synth
   layers, carEngine the pasted engine chain alone (auto cities
   mute it under the rickshaw), rickshaw the putt-putt chain. */
function carAudioMixFor(mode,isAuto,out){
  var s=out||{};
  if(isAuto){
    if(mode==="synth"){s.synth=1.25;s.samples=0;s.old=0;
      s.carEngine=0;s.rickshaw=1.15;}
    else if(mode==="samples"){s.synth=0;s.samples=0.15;s.old=0.35;
      s.carEngine=0;s.rickshaw=0.85;}
    else{s.synth=0.55;s.samples=0.12;s.old=0.35;
      s.carEngine=0.15;s.rickshaw=1;}
  }else{
    if(mode==="synth"){s.synth=1.25;s.samples=0;s.old=0;
      s.carEngine=1;s.rickshaw=0;}
    else if(mode==="samples"){s.synth=0;s.samples=1;s.old=1;
      s.carEngine=1;s.rickshaw=0;}
    else{s.synth=0.55;s.samples=0.7;s.old=0.35;
      s.carEngine=1;s.rickshaw=0;}
  }
  return s;
}
function carAudioModeScales(mode,out){
  return carAudioMixFor(mode,false,out);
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
/* Label refresh and persistence are split: the ?audio= override
   at load refreshes the label only, so a shared link can never
   overwrite the player's saved choice. Only the button persists. */
function refreshCarAudioLabel(){
  var b=document.getElementById("pauseCarAudioBtn");
  if(b){b.textContent=carAudioModeLabel(carAudioMode);
    b.setAttribute("aria-label",
      "Car sound source, currently "+carAudioMode);}
}
function setCarAudioMode(mode,persist){
  if(CAR_AUDIO_MODES.indexOf(mode)<0)mode="blend";
  carAudioMode=mode;
  if(persist){
    try{localStorage.setItem("slipline-car-audio-mode",mode);}catch(e){}
  }
  refreshCarAudioLabel();
}
function cycleCarAudioMode(){
  var i=CAR_AUDIO_MODES.indexOf(carAudioMode);
  setCarAudioMode(CAR_AUDIO_MODES[(i+1)%CAR_AUDIO_MODES.length],true);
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
refreshCarAudioLabel();

/* ---- persistent node graph (created once, lazily) ---- */
var carSynth=null,carSampleModeGain=null,carSynthFailed=false;
var carWired={idle:false,drive:false,skid:false};
var CAR_SAMPLE_LOOPS=["idle","drive","skid"];
function ensureCarSynth(){
  if(carSynth||carSynthFailed||!AC||!sfxGain||!sharedNoiseBuf)
    return carSynth;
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
    function lfo(rate,destParam){
      var o=AC.createOscillator();o.type="sine";
      o.frequency.value=rate;
      var g=AC.createGain();g.gain.value=0;
      o.connect(g);g.connect(destParam);o.start();
      return {osc:o,depth:g};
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
    /* 4. drift screech noise + whistle (reduced under scrape) */
    var driftFilter=filter("bandpass",1350,9);
    var drift=noiseChain([driftFilter]);
    var whistleFilter=filter("bandpass",1350,4);
    var whistleGain=AC.createGain();whistleGain.gain.value=0;
    whistleFilter.connect(whistleGain);whistleGain.connect(master);
    var whistleSine=osc("sine",1188,0.6,whistleFilter);
    var whistleTri=osc("triangle",1222,0.4,whistleFilter);
    /* 6. scrape: broad low bandpass + chatter AM */
    var scrapeFilter=filter("bandpass",700,1.1);
    var scrape=noiseChain([scrapeFilter]);
    var chatter=lfo(13,scrape.gain.gain);
    /* 5. brake noise + ABS LFO on its gain */
    var brakeHp=filter("highpass",1100,0.7);
    var brakeShelf=filter("highshelf",2600,0.7);
    brakeShelf.gain.value=6;
    var brake=noiseChain([brakeHp,brakeShelf]);
    var abs=lfo(15,brake.gain.gain);
    /* 7. flyby V6: saw + square sub -> lowpass -> gain -> pan */
    var flyPan=AC.createStereoPanner?AC.createStereoPanner():null;
    if(flyPan)flyPan.connect(master);
    var flyFilter=filter("lowpass",700,0.9);
    var flyGain=AC.createGain();flyGain.gain.value=0;
    flyFilter.connect(flyGain);flyGain.connect(flyPan||master);
    var flySaw=osc("sawtooth",110,0.7,flyFilter);
    var flySub=osc("square",55,0.5,flyFilter);
    /* 8. rickshaw: saw + square pulse -> buzz bandpass -> AM gain */
    var rickFilter=filter("bandpass",450,2.5);
    var rickGain=AC.createGain();rickGain.gain.value=0;
    rickFilter.connect(rickGain);rickGain.connect(master);
    var rickSaw=osc("sawtooth",36,0.65,rickFilter);
    var rickSquare=osc("square",18,0.55,rickFilter);
    var rickAm=lfo(18,rickGain.gain);
    /* recorded idle/drive/skid loops get re-routed through this
       mode gain once they load, so A/B scaling needs no per-frame
       gain recompute. Siren sample voices are not routed here. */
    carSampleModeGain=AC.createGain();
    carSampleModeGain.gain.value=
      carAudioMixFor(carAudioMode,
        isAutoCity(typeof currentTheme!=="undefined"?
          currentTheme:null)).samples;
    carSampleModeGain.connect(sfxGain);
    carSynth={master:master,pan:pan,
      engSaw:engSaw,engTri:engTri,engFilter:engFilter,
      engGain:engGain,roadFilter:roadFilter,roadGain:road.gain,
      driftFilter:driftFilter,driftGain:drift.gain,
      whistleSine:whistleSine,whistleTri:whistleTri,
      whistleFilter:whistleFilter,whistleGain:whistleGain,
      scrapeFilter:scrapeFilter,scrapeGain:scrape.gain,
      chatterOsc:chatter.osc,chatterDepth:chatter.depth,
      brakeGain:brake.gain,absLfo:abs.osc,absDepth:abs.depth,
      flySaw:flySaw,flySub:flySub,flyFilter:flyFilter,
      flyGain:flyGain,flyPan:flyPan,
      rickSaw:rickSaw,rickSquare:rickSquare,
      rickFilter:rickFilter,rickGain:rickGain,
      rickAmOsc:rickAm.osc,rickAmDepth:rickAm.depth};
  }catch(e){carSynth=null;carSynthFailed=true;}
  return carSynth;
}
function wireSampleModeGains(){
  for(var i=0;i<CAR_SAMPLE_LOOPS.length;i++){
    var name=CAR_SAMPLE_LOOPS[i];
    if(sampleLoops[name]&&!carWired[name]){
      try{
        /* loops ran straight into sfxGain at 1x; start the mode
           gain at 1 so the rewire ramps to the mode scale via
           setTargetAtTime instead of stepping (one click, once) */
        if(!carWired.idle&&!carWired.drive&&!carWired.skid)
          carSampleModeGain.gain.value=1;
        sampleLoops[name].gain.disconnect();
        sampleLoops[name].gain.connect(carSampleModeGain);
        carWired[name]=true;
      }catch(e){}
    }
  }
}
/* Gate module 4's old synth car layers by mode. The original
   updateAudio already issued unscaled targets from
   lastEngineParams; re-issue the same targets scaled by mix.old.
   City beds, rain and siren keep their original targets. */
function gateOldSynthLayers(mix,t){
  if(!engineNodes||!lastEngineParams)return;
  var ep=lastEngineParams,old=mix.old,tc=CAR_SYNTH_TC;
  var recorded=sampleReady("idle")||sampleReady("drive");
  if(engineGain)engineGain.gain.setTargetAtTime(
    ep.gain*(recorded?0.3:1)*old,t,tc);
  engineNodes.wind.gain.gain.setTargetAtTime(ep.windGain*old,t,tc);
  engineNodes.scrub.gain.gain.setTargetAtTime(ep.scrubGain*old,t,tc);
  engineNodes.intake.gain.gain.setTargetAtTime(
    ep.intakeGain*old,t,tc);
  engineNodes.exhaust.gain.gain.setTargetAtTime(
    ep.exhaustGain*old,t,tc);
  engineNodes.drift.gain.gain.setTargetAtTime(ep.driftGain*old,t,tc);
  engineNodes.brake.gain.gain.setTargetAtTime(ep.brakeGain*old,t,tc);
  engineNodes.brakeTone.gain.gain.setTargetAtTime(
    ep.brakeGain*0.55*old,t,tc);
}
var CAR_SYNTH_TC=0.04;
function applyCarSynth(p,active,mix,t,rick,fly){
  var n=carSynth,tc=CAR_SYNTH_TC;
  n.master.gain.setTargetAtTime(active?1:0,t,tc);
  carSampleModeGain.gain.setTargetAtTime(mix.samples,t,tc);
  if(!active){
    n.engGain.gain.setTargetAtTime(0,t,tc);
    n.roadGain.gain.setTargetAtTime(0,t,tc);
    n.driftGain.gain.setTargetAtTime(0,t,tc);
    n.whistleGain.gain.setTargetAtTime(0,t,tc);
    n.scrapeGain.gain.setTargetAtTime(0,t,tc);
    n.chatterDepth.gain.setTargetAtTime(0,t,tc);
    n.brakeGain.gain.setTargetAtTime(0,t,tc);
    n.absDepth.gain.setTargetAtTime(0,t,tc);
    n.flyGain.gain.setTargetAtTime(0,t,tc);
    n.rickGain.gain.setTargetAtTime(0,t,tc);
    n.rickAmDepth.gain.setTargetAtTime(0,t,tc);
    if(n.pan)n.pan.pan.setTargetAtTime(0,t,tc);
    if(n.flyPan)n.flyPan.pan.setTargetAtTime(0,t,tc);
    return;
  }
  var s=mix.synth;
  n.engSaw.frequency.setTargetAtTime(p.engineFundHz,t,tc);
  n.engTri.frequency.setTargetAtTime(p.engineHarmHz,t,tc);
  n.engFilter.frequency.setTargetAtTime(p.engineFilterHz,t,tc);
  n.engFilter.Q.setTargetAtTime(p.engineQ,t,tc);
  n.engGain.gain.setTargetAtTime(p.engineGain*s*mix.carEngine,t,tc);
  n.roadFilter.frequency.setTargetAtTime(p.roadFreqHz,t,tc);
  n.roadFilter.Q.setTargetAtTime(p.roadQ,t,tc);
  n.roadGain.gain.setTargetAtTime(p.roadGain*s,t,tc);
  if(n.pan)n.pan.pan.setTargetAtTime(p.pan,t,tc);
  n.driftFilter.frequency.setTargetAtTime(p.driftFreqHz,t,tc);
  n.driftFilter.Q.setTargetAtTime(p.driftQ,t,tc);
  n.driftGain.gain.setTargetAtTime(p.driftGain*s,t,tc);
  n.whistleSine.frequency.setTargetAtTime(p.whistleSineHz,t,tc);
  n.whistleTri.frequency.setTargetAtTime(p.whistleTriHz,t,tc);
  n.whistleFilter.frequency.setTargetAtTime(p.whistleFreqHz,t,tc);
  n.whistleFilter.Q.setTargetAtTime(p.whistleQ,t,tc);
  n.whistleGain.gain.setTargetAtTime(p.whistleGain*s,t,tc);
  n.scrapeFilter.frequency.setTargetAtTime(p.scrapeFreqHz,t,tc);
  n.scrapeFilter.Q.setTargetAtTime(p.scrapeQ,t,tc);
  n.scrapeGain.gain.setTargetAtTime(p.scrapeGain*s,t,tc);
  n.chatterOsc.frequency.setTargetAtTime(p.chatterHz,t,tc);
  n.chatterDepth.gain.setTargetAtTime(p.chatterDepth*s,t,tc);
  n.brakeGain.gain.setTargetAtTime(p.brakeGain*s,t,tc);
  n.absLfo.frequency.setTargetAtTime(p.absRateHz,t,tc);
  n.absDepth.gain.setTargetAtTime(p.absDepth*s,t,tc);
  /* rickshaw: AM base + depth so the gain chugs at pulseHz */
  n.rickSaw.frequency.setTargetAtTime(rick.fundHz,t,tc);
  n.rickSquare.frequency.setTargetAtTime(rick.pulseHz,t,tc);
  n.rickFilter.frequency.setTargetAtTime(rick.buzzHz,t,tc);
  n.rickFilter.Q.setTargetAtTime(rick.buzzQ,t,tc);
  n.rickGain.gain.setTargetAtTime(
    rick.gain*mix.rickshaw*rick.amBaseFrac,t,tc);
  n.rickAmOsc.frequency.setTargetAtTime(rick.pulseHz,t,tc);
  n.rickAmDepth.gain.setTargetAtTime(
    rick.gain*mix.rickshaw*rick.amDepthFrac,t,tc);
  /* flyby: ambient traffic, all modes, already duck-gated */
  n.flySaw.frequency.setTargetAtTime(fly.fundHz,t,tc);
  n.flySub.frequency.setTargetAtTime(fly.fundHz/2,t,tc);
  n.flyFilter.frequency.setTargetAtTime(fly.filterHz,t,tc);
  n.flyGain.gain.setTargetAtTime(fly.gain,t,tc);
  if(n.flyPan)n.flyPan.pan.setTargetAtTime(fly.pan,t,tc);
}
/* Preallocated frame state: update allocates nothing. Own prev
   speed/heading/time because module 4 already consumed its pair. */
var carPrev={speed:0,heading:0,timeMs:0,init:false};
var carRates={dt:0,accel:0,turnRate:0};
var carTelInput={speed:0,rpm:820,slipAngle:0,turnRate:0,
  accel:0,duck:false};
var carTel={speedNorm:0,rpm:820,steer:0,slip:0,brake:0,
  absActive:false,duck:false};
var carParams={},rickParams={},flyParams={gain:0,fundHz:110,
  filterHz:700,pan:0};
var carMix={synth:0.55,samples:0.7,old:0.35,carEngine:1,rickshaw:0};
var flyState=flybyStateNew();
var _updateAudioNoCarSynth=updateAudio;
function updateCarSynthAudio(){
  if(!AC||!sfxGain)return;
  if(!ensureCarSynth())return;
  wireSampleModeGains();
  var auto=isAutoCity(typeof currentTheme!=="undefined"?
    currentTheme:null);
  carAudioMixFor(carAudioMode,auto,carMix);
  var active=!muted&&!document.hidden&&G&&
    G.phase==="playing"&&!G.sim;
  var t=AC.currentTime;
  if(!active){
    carPrev.init=false;
    flybyRelease(flyState,performance.now());
    applyCarSynth(null,false,carMix,t,null,null);
    return;
  }
  gateOldSynthLayers(carMix,t);
  var p=G.player;
  var nowMs=performance.now();
  if(carPrev.init){
    carRatesFrom(carPrev.speed,carPrev.heading,p.speed,p.heading,
      (nowMs-carPrev.timeMs)/1000,carRates);
  }else{carRates.accel=0;carRates.turnRate=0;}
  carPrev.speed=p.speed;carPrev.heading=p.heading;
  carPrev.timeMs=nowMs;carPrev.init=true;
  var duck=!!(G.seenNow||G.busted>0.35);
  carTelInput.speed=p.speed;
  carTelInput.rpm=lastEngineParams?lastEngineParams.rpm:820;
  carTelInput.slipAngle=p.slip||0;
  carTelInput.turnRate=carRates.turnRate;
  carTelInput.accel=carRates.accel;
  carTelInput.duck=duck;
  carTelemetryFrom(carTelInput,carTel);
  carSynthParams(carTel,carParams);
  rickshawParams(carTel,rickParams);
  /* flyby hook: pure state machine above (identity tracking,
     actual velocity from position deltas, release + cooldown on
     every exit). Silent while seen so the siren owns the chase;
     duck goes through flybyStep so it releases with cooldown. */
  flybyStep(flyState,
    typeof ambientCars!=="undefined"?ambientCars:null,
    p.x,p.y,p.heading,nowMs,!duck,flyParams);
  applyCarSynth(carParams,true,carMix,t,rickParams,flyParams);
}
updateAudio=function(){
  _updateAudioNoCarSynth();
  guardAudioLayer("car-synth",updateCarSynthAudio);
};
