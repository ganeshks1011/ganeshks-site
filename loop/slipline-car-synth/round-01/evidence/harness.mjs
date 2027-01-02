/* Deterministic evidence for the car synth: param table across
   telemetry states + fake-AudioContext node-graph check.
   Run: node loop/slipline-car-synth/round-01/evidence/harness.mjs */
import {loadGame} from '../../../../games/slipline/tests/harness.mjs';

const {sandbox}=loadGame();
const states=[
  ['idle',        {speed:0, rpm:820,  slipAngle:0,    turnRate:0,    accel:0,   duck:false}],
  ['cruise 24m/s',{speed:24,rpm:4200, slipAngle:0,    turnRate:0,    accel:0,   duck:false}],
  ['redline',     {speed:37,rpm:7500, slipAngle:0,    turnRate:0,    accel:4,   duck:false}],
  ['hard turn',   {speed:28,rpm:5000, slipAngle:0.18, turnRate:1.8,  accel:0,   duck:false}],
  ['drift',       {speed:24,rpm:4500, slipAngle:0.45, turnRate:1.1,  accel:-2,  duck:false}],
  ['panic brake', {speed:24,rpm:3000, slipAngle:0,    turnRate:0,    accel:-30, duck:false}],
  ['seen duck',   {speed:30,rpm:5500, slipAngle:0,    turnRate:0.4,  accel:2,   duck:true}],
];
console.log('== telemetry -> carSynthParams ==');
for(const [name,input] of states){
  const tel=sandbox.carTelemetryFrom(input);
  const p=sandbox.carSynthParams(tel);
  console.log(name.padEnd(14),
    'tel',JSON.stringify(tel));
  console.log(' '.repeat(14),
    `eng ${p.engineFundHz}/${p.engineHarmHz}Hz lp${p.engineFilterHz}Q${p.engineQ} g${p.engineGain}`,
    `road ${p.roadFreqHz}Hz g${p.roadGain}`,
    `pan ${p.pan} droop ${p.pitchDroop}/${p.filterDroop}`,
    `drift ${p.driftFreqHz}Hz g${p.driftGain} whistle ${p.whistleSineHz}/${p.whistleTriHz} g${p.whistleGain}`,
    `brake g${p.brakeGain} absDepth ${p.absDepth}@${p.absRateHz}Hz`);
}
console.log('\n== A/B mode scales ==');
for(const m of ['blend','synth','samples'])
  console.log(m,JSON.stringify(sandbox.carAudioModeScales(m)),
    sandbox.carAudioModeLabel(m));
console.log('modeFrom query>stored>blend:',
  sandbox.carAudioModeFrom('?audio=synth','samples'),
  sandbox.carAudioModeFrom('','synth'),
  sandbox.carAudioModeFrom('?audio=loud','bogus'));

/* ---- fake AudioContext node-graph check ---- */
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
sandbox.AudioContext=FakeAC;
sandbox.userGestured=true;
sandbox.sfxPrev.phase='playing';sandbox.sfxPrev.time=0;
sandbox.G={phase:'playing',sim:false,time:1,seenNow:false,busted:0,
  player:{speed:24,heading:0,slip:0.45},police:[]};
sandbox.ensureAudio();
sandbox.updateAudio(); /* frame 1: creates synth, prev init */
sandbox.G.player.speed=23.2; /* accel=(23.2-24)*30=-24 panic */
sandbox.G.player.heading=0.04;
sandbox.updateAudio();
const cs=sandbox.carSynth;
console.log('\n== fake AudioContext graph ==');
console.log('carSynth created:',!!cs);
console.log('engine oscs:',cs.engSaw.type,cs.engSaw.frequency.value,
  '/',cs.engTri.type,cs.engTri.frequency.value,
  'filter',cs.engFilter.type,cs.engFilter.frequency.value,
  'Q',cs.engFilter.Q.value,'gain',cs.engGain.gain.value);
console.log('road filter',cs.roadFilter.type,cs.roadFilter.frequency.value,
  'Q',cs.roadFilter.Q.value,'gain',cs.roadGain.gain.value);
console.log('pan',cs.pan?cs.pan.pan.value:'(no panner)');
console.log('drift filter',cs.driftFilter.type,cs.driftFilter.frequency.value,
  'Q',cs.driftFilter.Q.value,'gain',cs.driftGain.gain.value);
console.log('whistle',cs.whistleSine.type,cs.whistleSine.frequency.value,
  '/',cs.whistleTri.type,cs.whistleTri.frequency.value,
  'gain',cs.whistleGain.gain.value);
console.log('brake gain',cs.brakeGain.gain.value,
  'abs lfo',cs.absLfo.type,cs.absLfo.frequency.value,
  'depth',cs.absDepth.gain.value);
console.log('master (blend synth scale)',cs.master.gain.value,
  'sample mode gain',sandbox.carSampleModeGain.gain.value);
const oscs=created.filter(n=>n.kind==='oscillator');
const filters=created.filter(n=>n.kind==='filter');
console.log('nodes created total:',created.length,
  'oscillators:',oscs.length,'filters:',filters.length,
  'all started:',oscs.every(n=>n.started));
/* sample loop rewire + synth mode zeroes samples */
const loopGain=node('gain');
sandbox.sampleLoops.idle={src:node('bufferSource'),gain:loopGain};
sandbox.setCarAudioMode('synth');
sandbox.updateAudio();
console.log('idle loop rewired through mode gain:',
  loopGain.disconnected===1&&
  loopGain.connectedTo[0]===sandbox.carSampleModeGain,
  'sample scale now',sandbox.carSampleModeGain.gain.value,
  'master now',cs.master.gain.value);
/* pause silence */
sandbox.G.phase='paused';
sandbox.updateAudio();
console.log('paused: master',cs.master.gain.value,
  'eng',cs.engGain.gain.value,'road',cs.roadGain.gain.value,
  'drift',cs.driftGain.gain.value,'brake',cs.brakeGain.gain.value,
  'absDepth',cs.absDepth.gain.value);
/* muted silence */
sandbox.G.phase='playing';sandbox.setMuted(true);
sandbox.updateAudio();
console.log('muted: master',cs.master.gain.value);
sandbox.setMuted(false);
/* nodes created once: more frames, no growth in synth graph */
const before=created.length;
const kindsBefore={};
for(const n of created)kindsBefore[n.kind]=(kindsBefore[n.kind]||0)+1;
/* silence the music scheduler (frozen fake clock would re-schedule
   steps every frame) so growth measures the synth wrapper only */
sandbox.musicVolume=0;sandbox.musicIntensity=0;
for(let i=0;i<30;i++){sandbox.AC.currentTime+=1/30;sandbox.updateAudio();}
const kindsAfter={};
for(const n of created)kindsAfter[n.kind]=(kindsAfter[n.kind]||0)+1;
console.log('nodes after 30 more frames:',created.length,
  '(growth',created.length-before+') kinds before/after:',
  JSON.stringify(kindsBefore),JSON.stringify(kindsAfter));
console.log('carSynth graph nodes are the same objects:',
  sandbox.carSynth===cs);
