/* Deterministic evidence round 2: dt invariance, scrape vs screech,
   flyby curve, rickshaw vs car mix, fake-AudioContext graph with
   old-layer gating. Run:
   node loop/slipline-car-synth/round-02/evidence/harness.mjs */
import {loadGame} from '../../../../games/slipline/tests/harness.mjs';

const {sandbox,store}=loadGame('?audio=synth');
console.log('== P1.2 ?audio= session-only ==');
console.log('mode from ?audio=synth:',sandbox.carAudioMode,
  '| stored choice after load:',
  store.get('slipline-car-audio-mode'));
sandbox.setCarAudioMode('blend',true);
console.log('after button-path persist:',store.get('slipline-car-audio-mode'));

console.log('\n== P1.1 dt invariance (decel -30 m/s^2, turn 1.8 rad/s) ==');
for(const dt of [1/30,1/60,1/120]){
  const r=sandbox.carRatesFrom(24,0,24-30*dt,1.8*dt,dt);
  const tel=sandbox.carTelemetryFrom({speed:24,rpm:3000,slipAngle:0.2,
    turnRate:r.turnRate,accel:r.accel,duck:false});
  console.log('dt 1/'+Math.round(1/dt),
    'accel',r.accel,'turnRate',r.turnRate,
    'brake',tel.brake,'absActive',tel.absActive,'steer',tel.steer);
}
console.log('round-1 *30 math would read accel -30/-15/-7.5 at those rates');

console.log('\n== steer A scrape vs screech (speedNorm 0.8) ==');
for(const slip of [0,0.25,0.5,0.75,1]){
  const p=sandbox.carSynthParams({speedNorm:0.8,rpm:4500,steer:0.5,
    slip,brake:0,absActive:false});
  console.log('slip',slip,'scrape',p.scrapeGain,'@',p.scrapeFreqHz,
    'Hz Q'+p.scrapeQ,'chatter',p.chatterHz,'Hz depth',p.chatterDepth,
    '| screech',p.driftGain,'@',p.driftFreqHz,'Hz Q'+p.driftQ,
    '| whistle',p.whistleGain);
}

console.log('\n== steer B flyby curve (closing 18 -> -18, lateral 6m) ==');
for(const [rel,closing] of [[60,18],[40,18],[20,18],[0,0],[-20,-18],[-40,-18],[-60,-18]]){
  const f=sandbox.flybyParams(rel,closing,6,null,18);
  console.log('relDist',rel,'closing',closing,'gain',f.gain,
    'pitchRatio',f.pitchRatio,'fundHz',f.fundHz,'pan',f.pan);
}

console.log('\n== steer C rickshaw vs car ==');
for(const rpm of [980,1500,2400,3600,5200]){
  const r=sandbox.rickshawParams({rpm,duck:false});
  console.log('rpm',rpm,'pulseHz',r.pulseHz,'fundHz',r.fundHz,
    'buzzHz',r.buzzHz,'gain',r.gain,
    'am base/depth',r.amBaseFrac+'/'+r.amDepthFrac);
}
console.log('auto cities:',
  sandbox.THEME_REGISTRY.filter(t=>sandbox.isAutoCity(t))
    .map(t=>t.id).join(','));
for(const mode of ['blend','synth','samples']){
  console.log(mode,'car ',JSON.stringify(sandbox.carAudioMixFor(mode,false)));
  console.log(mode,'auto',JSON.stringify(sandbox.carAudioMixFor(mode,true)));
}

/* ---- fake AudioContext graph + old-layer gating ---- */
function param(v=0){return {value:v,calls:0,
  setTargetAtTime(x){this.value=x;this.calls++;},
  setValueAtTime(x){this.value=x;},
  exponentialRampToValueAtTime(x){this.value=x;},
  linearRampToValueAtTime(x){this.value=x;},cancelScheduledValues(){}};}
const created=[];
function node(kind){const n={kind,type:'',buffer:null,loop:false,
  gain:param(),frequency:param(),Q:param(),pan:param(),
  playbackRate:param(),connectedTo:[],disconnected:0,started:false,
  connect(d){this.connectedTo.push(d);},
  disconnect(){this.disconnected++;this.connectedTo=[];},
  start(){this.started=true;},stop(){}};created.push(n);return n;}
class FakeAC{
  constructor(){this.currentTime=1;this.sampleRate=48000;
    this.state='running';this.destination=node('destination');}
  createGain(){return node('gain');}
  createOscillator(){return node('oscillator');}
  createBiquadFilter(){return node('filter');}
  createBufferSource(){return node('bufferSource');}
  createStereoPanner(){return node('panner');}
  createDelay(){const n=node('delay');n.delayTime=param();return n;}
  createDynamicsCompressor(){const n=node('compressor');
    n.threshold=param();n.ratio=param();return n;}
  createBuffer(ch,len){return {duration:len/this.sampleRate,
    getChannelData:()=>new Float32Array(len)};}
  decodeAudioData(){return Promise.reject(new Error('fake'));}
  resume(){} suspend(){}
}
let nowMs=1000;
sandbox.performance={now:()=>nowMs};
sandbox.AudioContext=FakeAC;
sandbox.userGestured=true;
if(sandbox.sfxPrev){sandbox.sfxPrev.phase='playing';sandbox.sfxPrev.time=0;}
sandbox.G={phase:'playing',sim:false,time:1,seenNow:false,busted:0,
  player:{x:0,y:0,speed:24,heading:0,slip:0.45},police:[]};
/* ambient car 30m ahead, same heading, slower: closing ~16 m/s */
sandbox.ambientCars=[{x:30,y:6,heading:0,speed:8,alpha:1}];
sandbox.ensureAudio();
sandbox.updateAudio(); /* frame 1: creates synth, prev init */
nowMs+=1000/60;
sandbox.G.player.speed=23.5; /* -30 m/s^2 at 60Hz: panic brake */
sandbox.G.player.heading=0.03;
sandbox.updateAudio();
const cs=sandbox.carSynth;
console.log('\n== fake AudioContext graph (blend, drift+panic, 60Hz) ==');
console.log('carSynth created:',!!cs,'master',cs.master.gain.value,
  'sample mode gain',sandbox.carSampleModeGain.gain.value);
console.log('engine gain',cs.engGain.gain.value,
  'road',cs.roadGain.gain.value,'pan',cs.pan.pan.value);
console.log('scrape gain',cs.scrapeGain.gain.value,
  '@',cs.scrapeFilter.frequency.value,'Hz Q',cs.scrapeFilter.Q.value,
  'chatter',cs.chatterOsc.frequency.value,'Hz depth',
  cs.chatterDepth.gain.value);
console.log('screech gain',cs.driftGain.gain.value,
  'whistle',cs.whistleGain.gain.value,
  'brake',cs.brakeGain.gain.value,'absDepth',cs.absDepth.gain.value,
  '@',cs.absLfo.frequency.value,'Hz');
console.log('flyby gain',cs.flyGain.gain.value,
  'fund',cs.flySaw.frequency.value,'sub',cs.flySub.frequency.value,
  'pan',cs.flyPan.pan.value);
console.log('rickshaw gain (car city, must be 0)',cs.rickGain.gain.value);
const ep=sandbox.lastEngineParams;
console.log('old layers blend x0.35: engineGain',
  sandbox.engineGain.gain.value,'vs ep.gain',ep.gain,
  '| old drift',sandbox.engineNodes.drift.gain.gain.value,
  'vs ep.driftGain',ep.driftGain,
  '| old brakeTone',sandbox.engineNodes.brakeTone.gain.gain.value);
sandbox.setCarAudioMode('synth',true);
nowMs+=1000/60;sandbox.updateAudio();
console.log('old layers synth x0: engineGain',
  sandbox.engineGain.gain.value,
  'wind',sandbox.engineNodes.wind.gain.gain.value,
  'scrub',sandbox.engineNodes.scrub.gain.gain.value,
  'intake',sandbox.engineNodes.intake.gain.gain.value,
  'exhaust',sandbox.engineNodes.exhaust.gain.gain.value,
  'drift',sandbox.engineNodes.drift.gain.gain.value,
  'brake',sandbox.engineNodes.brake.gain.gain.value,
  'brakeTone',sandbox.engineNodes.brakeTone.gain.gain.value,
  '| sample scale',sandbox.carSampleModeGain.gain.value);
sandbox.setCarAudioMode('samples',true);
nowMs+=1000/60;sandbox.updateAudio();
console.log('old layers samples x1: old drift',
  sandbox.engineNodes.drift.gain.gain.value,'vs ep.driftGain',
  sandbox.lastEngineParams.driftGain,
  '| synth scrape',cs.scrapeGain.gain.value,
  'sample scale',sandbox.carSampleModeGain.gain.value);
/* auto city: rickshaw primary */
sandbox.currentTheme=sandbox.THEME_REGISTRY.find(t=>t.id==='chennai');
sandbox.setCarAudioMode('blend',true);
nowMs+=1000/60;sandbox.updateAudio();
console.log('chennai blend: rickshaw base gain',cs.rickGain.gain.value,
  'am depth',cs.rickAmDepth.gain.value,
  'am rate',cs.rickAmOsc.frequency.value,'Hz',
  'saw',cs.rickSaw.frequency.value,'square',cs.rickSquare.frequency.value,
  'buzz',cs.rickFilter.frequency.value,'Hz',
  '| car engine gain',cs.engGain.gain.value,
  'sample scale',sandbox.carSampleModeGain.gain.value);
/* seen: flyby silent, drift chains ducked */
sandbox.currentTheme=sandbox.THEME_REGISTRY.find(t=>t.id==='seattle')||
  sandbox.THEME_REGISTRY[0];
sandbox.G.seenNow=true;
nowMs+=1000/60;sandbox.updateAudio();
console.log('seen: flyby gain',cs.flyGain.gain.value,
  'scrape (ducked)',cs.scrapeGain.gain.value);
/* pause + muted silence */
sandbox.G.seenNow=false;sandbox.G.phase='paused';
sandbox.updateAudio();
console.log('paused: master',cs.master.gain.value,
  'eng',cs.engGain.gain.value,'scrape',cs.scrapeGain.gain.value,
  'flyby',cs.flyGain.gain.value,'rickshaw',cs.rickGain.gain.value);
sandbox.G.phase='playing';sandbox.setMuted(true);
sandbox.updateAudio();
console.log('muted: master',cs.master.gain.value);
sandbox.setMuted(false);
const before=created.length;
if('musicVolume' in sandbox){sandbox.musicVolume=0;sandbox.musicIntensity=0;}
for(let i=0;i<30;i++){nowMs+=1000/60;
  sandbox.AC.currentTime+=1/60;sandbox.updateAudio();}
console.log('nodes created total:',created.length,
  'growth over 30 frames:',created.length-before,
  '(module-4 one-shots may add; synth graph same objects:',
  sandbox.carSynth===cs,')');
