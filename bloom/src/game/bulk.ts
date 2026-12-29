// Bulk plant/harvest festival, minimap, camera jump.
// Bulk mutations are INSTANT by design (bulkBoy): one tap tends many
// plots, so per-plot contact deferral would strand coins/state for
// minutes. Boy theatre visits (<=6) follow the instant mutation.
// Single plant/water/harvest defer to contact instead (PR-072).
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: typeof import("../index").cellCentre = cellCentre__raw;
import { iconHTML as iconHTML__raw } from "../assets";
const iconHTML: typeof import("../assets").iconHTML = iconHTML__raw;
import { CROPS as CROPS__raw } from "../plants/catalog";
const CROPS: typeof import("../plants/catalog").CROPS = CROPS__raw;

export function registerBulkActions(ctx: BloomContext): void {
ctx.bulkPlantPlan = function bulkPlantPlan(){
 // Resting perennial plots are plantable too (PR-024/PR-032); bulk
 // must not forget them while single planting accepts them.
 const empty=ctx.S.cells.filter((c)=>(c.stage==='empty'&&!c.crop)||c.stage==='resting');
 const mix=Object.keys(CROPS).filter((k)=>!CROPS[k].special&&k!=='wildflower'&&ctx.isUnlocked(k))
  .sort((a,b)=>CROPS[a].unlock-CROPS[b].unlock);let coins=ctx.S.coins;const plan: [typeof empty[number], string][]=[];
 const costOf=new Map(mix.map((k)=>[k,ctx.seedCost(k) as number]));
 empty.forEach((cell,i)=>{const options=mix.filter((k)=>ctx.canPlant(cell,k).ok&&coins>=costOf.get(k)!);
  const k=options.length?options[i%options.length]:(ctx.canPlant(cell,'wildflower').ok?'wildflower':null);
  if(k){plan.push([cell,k]);coins-=costOf.get(k)!}});return plan};
ctx.bulkPlantEstimate = function bulkPlantEstimate(){return ctx.bulkPlantPlan().reduce((t,[,k])=>t+ctx.seedCost(k),0)};
ctx.festivalSold = function festivalSold(){if(!ctx.festival.active)return;ctx.festival.sold++;const left=ctx.readyCount();
 const bar=(document.getElementById('festivalBar') as HTMLElement);
 if(ctx.festival.sold>=ctx.festival.target||left===0){ctx.festival.active=false;window.__festivalActive=false;bar.style.display='none';
  ctx.toast('Festival done \u00b7 '+ctx.festival.sold,'basket');ctx.hint('Tap empty soil to plant')}
 else{bar.innerHTML=iconHTML('basket',24,true)+' Swipe ripe \u00b7 '+ctx.festival.sold+'/'+ctx.festival.target;bar.style.display='flex'}
 ctx.syncHUD()};
ctx.bulkHarvest = function bulkHarvest(){if(ctx.visitMode){ctx.toast('Visiting','lantern');return 0}
 const ripe=ctx.S.cells.filter((c)=>c.stage==='ripe'&&c.crop);if(!ripe.length){ctx.toast('Nothing ripe','basket');return 0}
 if(!ctx.festival.active&&ripe.length>6){ctx.festival={active:true,target:Math.min(18,Math.max(12,Math.ceil(ripe.length/2))),sold:0};
  window.__festivalActive=true;
  const bar=(document.getElementById('festivalBar') as HTMLElement);bar.innerHTML=iconHTML('basket',24,true)+' Swipe ripe \u00b7 0/'+ctx.festival.target;bar.style.display='flex';
  ctx.hint('Swipe ripe crops');ctx.frameGarden(true);ctx.syncHUD();return 0}
 ctx.festival.active=false;window.__festivalActive=false;(document.getElementById('festivalBar') as HTMLElement).style.display='none';ctx.bulkBoy=true;ctx.bulkDepth++;
 let total=0;const visits=ripe.slice(0,6).map((cell): [typeof cell, string | null]=>[cell,cell.crop]);
 ripe.forEach((cell)=>{total+=ctx.demandValue(cell);
  ctx.harvestCell(cell);ctx.S.goal.sold++});
 ctx.S.coins+=total;const c=cellCentre(ripe[0]);ctx.burst(c[0],c[1]-24,0xe9b842,14,true);
 ctx.coinPop(ctx.VW/2-30,ctx.VH*.45,'+'+total);ctx.pluck(880);ctx.buzz(24);
 ctx.actionToast('harvested',ripe.length,total,ripe.length+' harvested \u00b7 +'+total+' coins');
 ctx.hint(ctx.S.coins>=ctx.price()?'Tap sign \u00b7 '+ctx.price():'Tap empty soil');
 ctx.checkGoal();ctx.checkRequest();ctx.updateAnimalPresence(Date.now(),true);ctx.bulkDepth--;ctx.bulkBoy=false;visits.forEach(([c,crop])=>ctx.boyVisit(c,'harvest',crop));ctx.save();ctx.draw();return total};
ctx.bulkPlant = function bulkPlant(){if(ctx.visitMode){ctx.toast('Visiting','lantern');return 0}
 const plan=ctx.bulkPlantPlan();
 if(!plan.length){ctx.toast('No empty plots','soil_a');return 0}
 const empty=plan.map(([cell])=>cell);
 let n=0;ctx.bulkBoy=true;ctx.bulkDepth++;plan.forEach(([cell,k])=>{
  if(ctx.plant(cell,k,true))n++});ctx.bulkDepth--;
 if(n){ctx.bulkDepth++;ctx.checkGoal();ctx.checkRequest();ctx.updateAnimalPresence(Date.now(),true);ctx.updatePests();ctx.bulkDepth--}
 if(n){ctx.pluck(659);ctx.buzz(18);ctx.actionToast('planted',n,0,n+' planted')}
 else ctx.toast('Needs empty soil','soil_a');
 ctx.bulkBoy=false;if(n)ctx.boyVisit(empty[Math.floor(empty.length/2)],'plant');ctx.save();ctx.draw();return n};
ctx.drawMinimap = function drawMinimap(){const mc=(document.getElementById('minimap') as HTMLCanvasElement | null);if(!mc)return;
 const sig=ctx.S.cells.length+'|'+ctx.readyCount();if(sig===ctx.minimapSig)return;ctx.minimapSig=sig;
 const g=mc.getContext('2d')!;g.clearRect(0,0,152,104);g.fillStyle='#405535';g.fillRect(0,0,152,104);
 const diffs=ctx.S.cells.map((c)=>c.col-c.row),sums=ctx.S.cells.map((c)=>c.col+c.row);
 const dMin=Math.min(...diffs),dMax=Math.max(...diffs),sMin=Math.min(...sums),sMax=Math.max(...sums);
 const sc=Math.min(132/Math.max(2,dMax-dMin+2),88/Math.max(2,(sMax-sMin+2)/2));
 const x0=76-((dMin+dMax)/2)*sc,y0=52-((sMin+sMax)/2)*sc/2-sc/2;
 const diamond=(col: number,row: number,fill: string | null,stroke?: string)=>{const x=x0+(col-row)*sc,y=y0+(col+row)*sc/2;
  g.beginPath();g.moveTo(x,y);g.lineTo(x+sc,y+sc/2);g.lineTo(x,y+sc);g.lineTo(x-sc,y+sc/2);g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}};
 ctx.S.cells.forEach((c)=>diamond(c.col,c.row,c.stage==='ripe'?'#e9b842':c.stage==='empty'?'#986344':'#7ba23f'));
 const f=ctx.frontierCell();diamond(f.col,f.row,null,'#f6e5bd')};
ctx.jumpTo = function jumpTo(x: number,y: number,z?: number){ctx.camTarget={x,y,z:z||Math.max(ctx.S.cam.z,.62)};ctx.draw()};
}

export function initBulkActions(ctx: BloomContext): BloomModule {
ctx.festival = {active:false,target:0,sold:0};
ctx.minimapSig = '';
  return { destroy: () => ctx.destroyListeners("game/bulk") };
}
