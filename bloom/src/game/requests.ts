// Animal requests, first-cross surprise.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { iconHTML as iconHTML__raw } from "../assets";
const iconHTML: any = iconHTML__raw;
import { CROPS as CROPS__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
import { ANIMALS as ANIMALS__raw } from "../characters/catalog";
const ANIMALS: any = ANIMALS__raw;
import { devFastActive as devFastActive__raw } from "../systems/growth";
const devFastActive: any = devFastActive__raw;

/** Look animals up by kind, never by catalogue index (PR-043): the
 *  Cat request once read the dog (no favourites) and the Rabbit
 *  request the tanuki, so neither could ever become ready. */
export function animalByKind(kind: string): any {
  return ANIMALS.find((a: any) => a.kind === kind);
}

export function registerRequests(ctx: BloomContext): void {
ctx.currentRequest = function currentRequest(){if(ctx.S.cells.length<10)return null;
 const raw=Number(ctx.S.requestIndex)||0,n=ctx.REQUESTS.length;
 return ctx.REQUESTS[((Math.floor(raw)%n)+n)%n]};
ctx.requestReady = function requestReady(){const r=ctx.currentRequest();return!!(r&&r.check())};
ctx.syncRequestBadge = function syncRequestBadge(){try{
 const ready=!ctx.visitMode&&ctx.requestReady();
 (document.getElementById('menuBtn') as any).classList.toggle('reqReady',ready);
 (document.getElementById('requestBtn') as any).classList.toggle('reqReady',ready);
 (document.getElementById('menuBtn') as any).setAttribute('aria-label',
  ready?'Menu, request ready':'Menu')}catch(e: any){}};
ctx.checkRequest = function checkRequest(){ctx.syncRequestBadge();
 const r=ctx.currentRequest();if(!r||ctx.visitMode)return;
 if(ctx.requestReady()&&!ctx.S.requestReadyNoted){ctx.S.requestReadyNoted=1;ctx.save();
  ctx.toast(r.who+' request ready',r.icon)}};
ctx.showRequest = function showRequest(){const r=ctx.currentRequest();if(!r){ctx.toast('Buy a plot first','signpost');return}
 (document.getElementById('requestTitle') as any).textContent=r.who+' request';
 (document.getElementById('requestIcon') as any).innerHTML=iconHTML(r.icon||'gardener',72);
 (document.getElementById('requestInfo') as any).textContent=r.text;
 const prog=r.prog?r.prog():null,pe=(document.getElementById('requestProgress') as any);
 pe.textContent=prog?prog[0]+' of '+prog[1]:(r.hint||'');
 pe.style.display=(prog||r.hint)?'':'none';ctx.syncRequestBadge();
 (document.getElementById('requestReward') as any).innerHTML='<span class="chip">'+
  iconHTML(r.reward.includes('coins')?'coin':'sakura_sprout',20,true)+r.reward+'</span>'+
  '<span class="chip">No deadline</span>';
 const b=(document.getElementById('requestDoneBtn') as any);b.disabled=!ctx.requestReady();
 b.innerHTML=ctx.requestReady()?iconHTML('basket',24,true)+' Collect':'Not ready';
 ctx.openSheet('requestSheet')};
ctx.maybeFirstCross = function maybeFirstCross(cell?: any){if(ctx.S.firstCross||cell.stage!=='ripe')return;
 const mate=ctx.neighbours(cell).find((x?: any)=>x.stage==='ripe'&&x.crop&&x.crop!==cell.crop&&((CROPS[x.crop].family==='flower'&&CROPS[cell.crop].family==='flower')||[cell.crop,x.crop].sort().join('+')==='ajisai+ichigo'));
 if(mate){ctx.S.firstCross=1;ctx.S.packets=(ctx.S.packets||0)+1;ctx.save();
  setTimeout(()=>ctx.toast('Bee cross seeds','flowers'),700)}};
}

export function initRequests(ctx: BloomContext): BloomModule {
ctx.REQUESTS = [
 {who:'Boy',text:'Three different plants',icon:'gardener',reward:'seed packet',
  check:()=>new Set(ctx.S.cells.map((c?: any)=>c.crop).filter(Boolean)).size>=3,
  prog:()=>[Math.min(3,new Set(ctx.S.cells.map((c?: any)=>c.crop).filter(Boolean)).size),3]},
 {who:'Cat',text:'Shiso or two herbs',icon:'animal_cat_idle',reward:'seed packet',
  check:()=>ctx.animalAttraction(animalByKind('cat')).score>=2,
  prog:()=>[Math.min(2,ctx.animalAttraction(animalByKind('cat')).score),2]},
 {who:'Frog',text:'Lotus in pond',hint:'Pond tile, then a lotus seed',icon:'animal_frog_idle',reward:'25 coins',
  check:()=>ctx.S.cells.some((c?: any)=>c.crop==='lotus')},
 {who:'Tanuki',text:'Ripe kabocha',hint:'Kabocha or satsumaimo, left to ripen',icon:'animal_tanuki_idle',reward:'seed packet',
  check:()=>ctx.S.cells.some((c?: any)=>c.stage==='ripe'&&['kabocha','satsumaimo'].includes(c.crop))},
 {who:'Coati',text:'Ripe kaki or mikan',hint:'A kaki or mikan tree, left to ripen',icon:'animal_coati_idle',reward:'25 coins',
  check:()=>ctx.S.cells.some((c?: any)=>c.stage==='ripe'&&['kaki','mikan'].includes(c.crop))},
 {who:'Rabbit',text:'Two leafy greens',icon:'animal_rabbit_idle',reward:'seed packet',
  check:()=>ctx.animalAttraction(animalByKind('rabbit')).score>=2,
  prog:()=>[Math.min(2,ctx.animalAttraction(animalByKind('rabbit')).score),2]},
 {who:'Deer',text:'Sakura or ume blossom',hint:'Plant a sakura or ume tree',icon:'animal_deer_idle',reward:'seed packet',
  check:()=>ctx.S.cells.some((c?: any)=>['sakura_crop','sakura_pink','ume'].includes(c.crop))},
 {who:'Boy',text:'Fill every plot',icon:'gardener',reward:'seed packet',
  check:()=>!ctx.S.cells.some((c?: any)=>c.stage==='empty'),
  prog:()=>[ctx.S.cells.filter((c?: any)=>c.stage!=='empty').length,ctx.S.cells.length]},
 {who:'Cat',text:'Two ripe flowers together',hint:'Two different flowers, ripe side by side',icon:'animal_cat_idle',reward:'Sakura Ajisai packet',
  check:()=>ctx.S.cells.some((c?: any)=>c.stage==='ripe'&&CROPS[c.crop].family==='flower'&&ctx.neighbours(c).some((x?: any)=>x.stage==='ripe'&&x.crop!==c.crop&&CROPS[x.crop].family==='flower'))}];
(document.getElementById('requestBtn') as any).onclick=ctx.showRequest;
ctx.syncRequestBadge();
(document.getElementById('requestDoneBtn') as any).onclick=()=>{const r=ctx.currentRequest();if(!r||!ctx.requestReady())return;
 if(r.reward.includes('coins'))ctx.S.coins+=25;else ctx.S.packets=(ctx.S.packets||0)+1;
 ctx.S.requestIndex=(ctx.S.requestIndex||0)+1;ctx.S.requestReadyNoted=0;ctx.S.requestsDone=(ctx.S.requestsDone||0)+1;ctx.save();ctx.syncRequestBadge();ctx.closeSheets();
 ctx.toast('+ '+r.reward,r.icon);ctx.pluck(1047);ctx.draw()};
(document.getElementById('cureBtn') as any).onclick=()=>{const cell=ctx.plantSheetCell;if(!cell)return;cell.cureIntent=true;ctx.save();ctx.closeSheets();
 ctx.toast('Curing','kabocha');ctx.hint('Tomorrow: sweeter')};
(document.getElementById('crossBtn') as any).onclick=()=>{const cell=ctx.plantSheetCell;if(!cell)return;
 cell.crossAt=Date.now()+(devFastActive()?20000:30*60*1000);ctx.save();ctx.closeSheets();
 ctx.toast('Bee visiting','flowers');ctx.hint('Two flowers: bees')};
  return { destroy: () => ctx.destroyListeners("game/requests") };
}
