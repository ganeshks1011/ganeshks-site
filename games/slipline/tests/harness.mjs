import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
export function scriptOrder(){
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  return [...html.matchAll(/src="(src\/[^"?]+)/g)].map(m=>m[1]);
}
function element(id){
  const el={id,children:[],style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains:()=>false},
    addEventListener(){},removeEventListener(){},appendChild(c){this.children.push(c);return c},
    querySelector:()=>element('q'),querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:390,height:844}),
    getContext:()=>ctx(),setAttribute(){},getAttribute:()=>null,textContent:'',innerHTML:'',value:'',width:390,height:844};
  return el;
}
function ctx(){return new Proxy({canvas:{width:390,height:844},measureText:()=>({width:10}),
  createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},
  {get:(t,k)=>k in t?t[k]:(()=>{}),set:()=>true});}
export function loadGame(search=''){
  const store=new Map(); const elements=new Map();
  const document={getElementById:id=>{if(!elements.has(id))elements.set(id,element(id));return elements.get(id)},
    querySelector:()=>element('q'),querySelectorAll:()=>[],createElement:()=>element('c'),
    addEventListener(){},body:element('body'),documentElement:element('html')};
  const sandbox={console,document,location:{search,href:'http://localhost/games/slipline/'+search},
    localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
    matchMedia:()=>({matches:false,addEventListener(){}}),innerWidth:390,innerHeight:844,devicePixelRatio:1,
    screen:{width:390,height:844},navigator:{},performance:{now:()=>0},
    requestAnimationFrame:()=>0,cancelAnimationFrame(){},setTimeout:()=>0,clearTimeout(){},
    setInterval:()=>0,clearInterval(){},URLSearchParams,Touch:undefined,TouchEvent:undefined,
    AudioContext:undefined,webkitAudioContext:undefined};
  sandbox.window=sandbox; sandbox.globalThis=sandbox;
  sandbox.addEventListener=()=>{}; sandbox.removeEventListener=()=>{};
  vm.createContext(sandbox);
  for(const f of scriptOrder()) vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),sandbox,{filename:f});
  return {hooks:sandbox.__SLIPLINE__,store,elements,sandbox};
}
