// Stubbed WebAudio graph: exercises ensureAudio/loadSamples/playSample/
// sampleEvents/updateAudio transitions without ears or a browser.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path';
const root=new URL('../../../../games/slipline/',import.meta.url).pathname;
const started=[]; // buffer-source starts, tagged by buffer name
function param(v=0){return {value:v,setValueAtTime(){},setTargetAtTime(x){this.value=x},
  exponentialRampToValueAtTime(){}};}
function node(extra={}){return Object.assign({connect(){},start(){},stop(){}},extra);}
class FakeAC{
  constructor(){this.currentTime=0;this.sampleRate=44100;this.state='running';
    this.destination=node();}
  createDynamicsCompressor(){return node({threshold:param(),ratio:param()});}
  createGain(){return node({gain:param()});}
  createBiquadFilter(){return node({type:'',frequency:param(),Q:param()});}
  createOscillator(){return node({type:'',frequency:param()});}
  createStereoPanner(){return node({pan:param()});}
  createBuffer(ch,len){return {getChannelData:()=>new Float32Array(len)};}
  createBufferSource(){const s=node({buffer:null,loop:false,playbackRate:param(1)});
    s.start=()=>started.push(s.buffer&&s.buffer.name);return s;}
  decodeAudioData(buf){return Promise.resolve({name:buf.name,duration:1});}
  resume(){this.state='running';} suspend(){this.state='suspended';}
}
const el=()=>({style:{},dataset:{},children:[],classList:{add(){},remove(){},toggle(){},contains:()=>false},
  addEventListener(){},appendChild(c){this.children.push(c);return c;},
  querySelector:()=>el(),querySelectorAll:()=>[],
  getBoundingClientRect:()=>({left:0,top:0,width:390,height:844}),
  getContext:()=>new Proxy({canvas:{width:390,height:844},measureText:()=>({width:10}),
    createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},
    {get:(t,k)=>k in t?t[k]:(()=>{}),set:()=>true}),
  setAttribute(){},getAttribute:()=>null,textContent:'',innerHTML:'',value:'',
  width:390,height:844});
const listeners={};
const sandbox={console,document:{getElementById:el,createElement:el,querySelector:()=>el(),querySelectorAll:()=>[],addEventListener(){},hidden:false,body:el()},
  window:null,localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},
  location:{search:''},navigator:{},innerWidth:390,innerHeight:844,devicePixelRatio:1,
  requestAnimationFrame:()=>0,matchMedia:()=>({matches:false,addEventListener(){}}),URLSearchParams,setTimeout:(f)=>{f();return 0;},clearTimeout(){},
  AudioContext:FakeAC,fetch:(url)=>Promise.resolve({ok:true,
    arrayBuffer:()=>Promise.resolve({name:path.basename(url,'.mp3')})})};
sandbox.window=sandbox;sandbox.globalThis=sandbox;
sandbox.addEventListener=(ev,f)=>{listeners[ev]=f;};
vm.createContext(sandbox);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const m of html.matchAll(/src="(src\/[^"?]+)/g))
  vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),sandbox,{filename:m[1]});
const run=(code)=>vm.runInContext(code,sandbox);
// gesture -> audio graph + lazy sample load
listeners['pointerdown']();
await new Promise(r=>setTimeout(r,50));
const loaded=run('Object.keys(sampleBuffers).sort().join(",")');
const loops=run('Object.keys(sampleLoops).sort().join(",")');
console.log('buffers:',loaded); console.log('loops:',loops);
// transitions: start -> ignition; seen -> horn; ram -> crash+glass; escape -> driveby+door
run(`G={phase:"playing",time:1,sim:false,seenNow:false,busted:0,police:[],
  player:{x:0,y:0,speed:20,heading:0,slip:0}};prevPlayerSpeed=20;updateAudio();`);
run(`G.time=2;G.seenNow=true;updateAudio();`);
run(`G.time=3;G.player.speed=6;updateAudio();`); // violent speed loss
run(`G.phase="escaped";updateAudio();`);
console.log('one-shots:',started.filter(Boolean).join(','));
// mute + sim guards
const before=started.length;
run(`setMuted(true);playSample("horn",1);setMuted(false);
     G.sim=true;playSample("horn",1);G.sim=false;`);
const mutedExtra=started.length-before;
console.log('muted/sim extra starts:',mutedExtra);
// bed gains through updateAudio while playing, rain on
run(`RAIN.intensity=0.85;G.phase="playing";G.time=9;G.seenNow=false;
     G.player.speed=18;prevPlayerSpeed=18;updateAudio();`);
console.log('rain bed gain:',run('sampleLoops.rain.gain.gain.value'),
            'city bed gain:',run('sampleLoops.city.gain.gain.value'));
const expect=['ignition','horn','crash','glass','driveby','door'];
const got=started.filter(Boolean);
const ok=loaded.split(',').length===8&&loops==='city,rain'&&
  expect.every(e=>got.includes(e))&&mutedExtra===0;
console.log(ok?'AUDIO-GRAPH PASS':'AUDIO-GRAPH FAIL');process.exit(ok?0:1);
