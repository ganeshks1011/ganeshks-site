// Animal requests, first-cross surprise.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/index";
import { iconHTML } from "../assets";
import { CROPS } from "../plants/index";
import {
  ANIMALS, type AnimalConfig, type AnimalKind,
} from "../characters/index";
import { devFastActive, favourReward } from "../systems/index";

/** Look animals up by kind, never by catalogue index (PR-043): the
 *  Cat request once read the dog (no favourites) and the Rabbit
 *  request the tanuki, so neither could ever become ready. */
export function animalByKind(kind: AnimalKind): AnimalConfig {
  return ANIMALS.find((a) => a.kind === kind) as AnimalConfig;
}

export function registerRequests(ctx: BloomContext): void {
ctx.currentRequest = function currentRequest(){if(ctx.S.cells.length<10)return null;
 const raw=Number(ctx.S.requestIndex)||0,n=ctx.REQUESTS.length;
 return ctx.REQUESTS[((Math.floor(raw)%n)+n)%n]};
ctx.requestReady = function requestReady(){const r=ctx.currentRequest();return!!(r&&r.check())};
ctx.syncRequestBadge = function syncRequestBadge(){try{
 const ready=!ctx.visitMode&&ctx.requestReady();
 (document.getElementById('menuBtn') as HTMLElement).classList.toggle('reqReady',ready);
 (document.getElementById('requestBtn') as HTMLElement).classList.toggle('reqReady',ready);
 (document.getElementById('menuBtn') as HTMLElement).setAttribute('aria-label',
  ready?'Menu, request ready':'Menu')}catch(e: unknown){}};
ctx.checkRequest = function checkRequest(){ctx.syncRequestBadge();
 const r=ctx.currentRequest();if(!r||ctx.visitMode)return;
 if(ctx.requestReady()&&!ctx.S.requestReadyNoted){ctx.S.requestReadyNoted=1;ctx.save();
  ctx.toast(r.who+' request ready',r.icon)}};
ctx.showRequest = function showRequest(){const r=ctx.currentRequest();if(!r){ctx.toast('Buy a plot first','signpost');return}
 (document.getElementById('requestTitle') as HTMLElement).textContent=r.who+' request';
 (document.getElementById('requestIcon') as HTMLElement).innerHTML=iconHTML(r.icon||'gardener',72);
 (document.getElementById('requestInfo') as HTMLElement).textContent=r.text;
 const prog=r.prog?r.prog():null,pe=(document.getElementById('requestProgress') as HTMLElement);
 pe.textContent=prog?prog[0]+' of '+prog[1]:(r.hint||'');
 pe.style.display=(prog||r.hint)?'':'none';ctx.syncRequestBadge();
 (document.getElementById('requestReward') as HTMLElement).innerHTML='<span class="chip">'+
  iconHTML(r.reward.includes('coins')?'coin':'sakura_sprout',20,true)+r.reward+'</span>'+
  '<span class="chip">No deadline</span>';
 const b=(document.getElementById('requestDoneBtn') as HTMLButtonElement);b.disabled=!ctx.requestReady();
 b.innerHTML=ctx.requestReady()?iconHTML('basket',24,true)+' Collect':'Not ready';
 ctx.openSheet('requestSheet')};
// Animal favours (2026-12-30): the current request, when it comes
// from an animal, is a favour — the animal carries a bubble with
// the wanted plant, tapping it opens the pet sheet with the favour
// row, and fulfilling it pays free seeds, never coins-first. No
// expiry: the favour waits until the plant is growing or ripe.
ctx.favourFor = function favourFor(kind: string){
 const r=ctx.currentRequest();
 if(!r||r.kind!==kind||!r.plant)return null;
 return{plant:r.plant,ready:ctx.requestReady(),reward:r.reward}};
ctx.collectRequest = function collectRequest(){
 const r=ctx.currentRequest();if(!r||!ctx.requestReady())return false;
 const reward=favourReward(r.reward,r.plant);
 if(reward.kind==='seeds'){
  ctx.S.giftSeeds=ctx.S.giftSeeds||{};
  ctx.S.giftSeeds[reward.plant]=(ctx.S.giftSeeds[reward.plant]||0)+reward.count}
 else if(reward.kind==='coins')ctx.S.coins+=reward.amount;
 else ctx.S.packets=(ctx.S.packets||0)+1;
 ctx.S.requestIndex=(ctx.S.requestIndex||0)+1;
 ctx.S.requestReadyNoted=0;
 ctx.S.requestsDone=(ctx.S.requestsDone||0)+1;
 ctx.save();ctx.syncRequestBadge();ctx.closeSheets();
 ctx.toast('+ '+r.reward,r.icon);ctx.pluck(1047);ctx.draw();
 return true};
ctx.maybeFirstCross = function maybeFirstCross(cell){if(ctx.S.firstCross||cell.stage!=='ripe')return;
 const mate=ctx.neighbours(cell).find((x)=>x.stage==='ripe'&&x.crop&&x.crop!==cell.crop&&((CROPS[x.crop].family==='flower'&&CROPS[cell.crop as string].family==='flower')||[cell.crop,x.crop].sort().join('+')==='ajisai+ichigo'));
 if(mate){ctx.S.firstCross=1;ctx.S.packets=(ctx.S.packets||0)+1;ctx.save();
  setTimeout(()=>ctx.toast('Bee cross seeds','flowers'),700)}};
}

export function initRequests(ctx: BloomContext): BloomModule {
ctx.REQUESTS = [
 {who:'Boy',text:'Three different plants',icon:'gardener',reward:'seed packet',
  check:()=>new Set(ctx.S.cells.map((c)=>c.crop).filter(Boolean)).size>=3,
  prog:()=>[Math.min(3,new Set(ctx.S.cells.map((c)=>c.crop).filter(Boolean)).size),3]},
 {who:'Cat',kind:'cat',plant:'shiso',text:'Shiso or two herbs',icon:'animal_cat_idle',reward:'seed packet',
  check:()=>ctx.animalAttraction(animalByKind('cat')).score>=2,
  prog:()=>[Math.min(2,ctx.animalAttraction(animalByKind('cat')).score),2]},
 {who:'Frog',kind:'frog',plant:'lotus',text:'Lotus in pond',hint:'Pond tile, then a lotus seed',icon:'animal_frog_idle',reward:'Free lotus seeds',
  check:()=>ctx.S.cells.some((c)=>c.crop==='lotus')},
 {who:'Tanuki',kind:'tanuki',plant:'kabocha',text:'Ripe kabocha',hint:'Kabocha or satsumaimo, left to ripen',icon:'animal_tanuki_idle',reward:'seed packet',
  check:()=>ctx.S.cells.some((c)=>c.stage==='ripe'&&['kabocha','satsumaimo'].includes(c.crop as string))},
 {who:'Coati',kind:'coati',plant:'kaki',text:'Ripe kaki or mikan',hint:'A kaki or mikan tree, left to ripen',icon:'animal_coati_idle',reward:'Free kaki seeds',
  check:()=>ctx.S.cells.some((c)=>c.stage==='ripe'&&['kaki','mikan'].includes(c.crop as string))},
 {who:'Rabbit',kind:'rabbit',plant:'komatsuna',text:'Two leafy greens',icon:'animal_rabbit_idle',reward:'seed packet',
  check:()=>ctx.animalAttraction(animalByKind('rabbit')).score>=2,
  prog:()=>[Math.min(2,ctx.animalAttraction(animalByKind('rabbit')).score),2]},
 {who:'Deer',kind:'deer',plant:'sakura_crop',text:'Sakura or ume blossom',hint:'Plant a sakura or ume tree',icon:'animal_deer_idle',reward:'seed packet',
  check:()=>ctx.S.cells.some((c)=>['sakura_crop','sakura_pink','ume'].includes(c.crop as string))},
 {who:'Boy',text:'Fill every plot',icon:'gardener',reward:'seed packet',
  check:()=>!ctx.S.cells.some((c)=>c.stage==='empty'),
  prog:()=>[ctx.S.cells.filter((c)=>c.stage!=='empty').length,ctx.S.cells.length]},
 {who:'Cat',kind:'cat',plant:'ajisai',text:'Two ripe flowers together',hint:'Two different flowers, ripe side by side',icon:'animal_cat_idle',reward:'Sakura Ajisai packet',
  check:()=>ctx.S.cells.some((c)=>c.stage==='ripe'&&CROPS[c.crop as string].family==='flower'&&ctx.neighbours(c).some((x)=>x.stage==='ripe'&&x.crop!==c.crop&&CROPS[x.crop as string].family==='flower'))}];
(document.getElementById('requestBtn') as HTMLElement).onclick=ctx.showRequest;
ctx.syncRequestBadge();
(document.getElementById('requestDoneBtn') as HTMLElement).onclick=()=>ctx.collectRequest();
(document.getElementById('cureBtn') as HTMLElement).onclick=()=>{const cell=ctx.plantSheetCell;if(!cell)return;cell.cureIntent=true;ctx.save();ctx.closeSheets();
 ctx.toast('Curing','kabocha');ctx.hint('Tomorrow: sweeter')};
(document.getElementById('crossBtn') as HTMLElement).onclick=()=>{const cell=ctx.plantSheetCell;if(!cell)return;
 cell.crossAt=Date.now()+(devFastActive()?20000:30*60*1000);ctx.save();ctx.closeSheets();
 ctx.toast('Bee visiting','flowers');ctx.hint('Two flowers: bees')};
  return { destroy: () => ctx.destroyListeners("game/requests") };
}
