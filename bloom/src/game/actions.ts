// Sell/plant/buy-land actions, goals, Next rows.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: any = cellCentre__raw;
import { iconHTML as iconHTML__raw } from "../assets";
const iconHTML: any = iconHTML__raw;
import { CROPS as CROPS__raw, isPerennial as isPerennial__raw, harvestsLeft as harvestsLeft__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
const isPerennial: any = isPerennial__raw;
const harvestsLeft: any = harvestsLeft__raw;
import { milestoneFor as milestoneFor__raw, MILESTONE_MAJOR as MILESTONE_MAJOR__raw } from "../state/milestones";
const milestoneFor: any = milestoneFor__raw;
const MILESTONE_MAJOR: any = MILESTONE_MAJOR__raw;
import { growLabel as growLabel__raw, growMsFor as growMsFor__raw, devFastActive as devFastActive__raw, MAX_GROW_MS as MAX_GROW_MS__raw } from "../systems/growth";
const growMsFor: any = growMsFor__raw;
const devFastActive: any = devFastActive__raw;
const MAX_GROW_MS: any = MAX_GROW_MS__raw;
const growLabel: any = growLabel__raw;
import { ANIMALS as ANIMALS__raw } from "../characters/catalog";
const ANIMALS: any = ANIMALS__raw;
import { PLUCK_SCALE as SCALE__raw } from "../systems/audio";
const SCALE: any = SCALE__raw;
import { track as track__raw } from "../systems/analytics";
import { companionFactor, companionNeighbours, sakuraPlacement, sakuraStep } from "../systems";
const track: any = track__raw;
import { isBuyableFrontier as isBuyableFrontier__raw, nextFrontierCell as nextFrontierCell__raw, gardenTierForPlots as gardenTierForPlots__raw } from "../state/land";
const isBuyableFrontier: any = isBuyableFrontier__raw;
const nextFrontierCell: any = nextFrontierCell__raw;
const gardenTierForPlots: any = gardenTierForPlots__raw;

export function registerGameActions(ctx: BloomContext): void {
// Deferred plants reserve coins/gift seeds until contact settles,
// so swipe-paint cannot schedule more than the player can pay for.
let pendingPlantSpend=0;
const pendingGiftSeeds=new Map<string,number>();
const pendingKeepsakeSeeds=new Map<string,number>();
const pendingPlantCells=new Set<string>();
const pendingHarvestCells=new Set<string>();
ctx.isHarvestPending=function isHarvestPending(cell?: any){
 return !!cell&&pendingHarvestCells.has(cell.col+','+cell.row)};
ctx.harvestPendingSig=function harvestPendingSig(){
 return [...pendingHarvestCells].sort().join(';')};
const PARTICLE_CAP=64; // hard cap, oldest dropped first (PR-098)
ctx.burst = function burst(wx?: any,wy?: any,col?: any,n?: any,fly?: any){if(ctx.reduced)n=Math.min(n,3);
 const room=Math.max(0,PARTICLE_CAP-n);
 if(ctx.particles.length>room)ctx.particles.splice(0,ctx.particles.length-room);
 for(let i=0;i<n;i++)ctx.particles.push({x:wx,y:wy,vx:(Math.random()-.5)*1.6,vy:-Math.random(),t:Date.now()+i*24,life:fly?430:650,col,r:fly?7:5,fly:!!fly})};
ctx.coinPop = function coinPop(sx?: any,sy?: any,txt?: any){const e=(document.createElement('div') as any);e.className='pop';e.textContent=txt;
 e.style.left=sx+'px';e.style.top=sy+'px';ctx.wrap.appendChild(e);
 requestAnimationFrame(()=>{e.style.left='52px';e.style.top='22px';e.style.opacity='0';e.style.transform='scale(.7)'});setTimeout(()=>e.remove(),480)};
ctx.goalTargets = function goalTargets(){const n=ctx.S.cells.length;return{sell:Math.min(8,3+Math.floor(n/18)),buy:n>=35?2:1,plant:Math.min(6,2+Math.floor(n/18))}};
ctx.checkGoal = function checkGoal(){const g=ctx.S.goal;const t=g.tier||0,gt=ctx.goalTargets();if(!g.done&&g.sold-(g.baseSold||0)>=gt.sell&&g.bought-(g.baseBought||0)>=gt.buy&&g.planted-(g.basePlanted||0)>=gt.plant){g.tier=t+1;g.baseSold=g.sold;g.baseBought=g.bought;g.basePlanted=g.planted;ctx.S.packets=(ctx.S.packets||0)+1;
 ctx.toast('+1','sakura_sprout','Seed packet');ctx.pluck(1047);ctx.buzz(30)}};
ctx.sell = function sell(...a: any[]){return ctx.withSaveBatch(()=>ctx.sellInner(...a))};
// Single harvest defers its mutation to boy tool contact
// (validate/onDrop below); bulk harvest (bulkBoy) is instant by
// design and documented in game/bulk.ts — theatre visits follow.
ctx.sellInner = function sellInner(cell?: any,sx?: any,sy?: any,atContact?: any){if(ctx.visitMode){ctx.toast('Visiting','lantern');return false}if(!cell||cell.stage!=='ripe'||!CROPS[cell.crop])return false;if(isPerennial(cell.crop)&&harvestsLeft(cell)<=0)return false;const cropKey=cell.crop;
 if(!ctx.bulkBoy&&!atContact){
  const cellKey=cell.col+','+cell.row;
  // Idempotent: a second tap while the boy is coming is acked by
  // the tap ring only — no second visit, no second payout.
  if(pendingHarvestCells.has(cellKey)){ctx.buzz(8);return true}
  pendingHarvestCells.add(cellKey);
  // Immediate feedback (PR-071): sound, burst and a pending ring
  // on the crop now; coins/stage still land at tool contact.
  ctx.buzz(8);ctx.pluck(880);
  const centre=cellCentre(cell);
  ctx.burst(centre[0],centre[1]-24,0xf8b500,5,false);ctx.draw();
  let settled=false;
  const settle=(apply: boolean)=>{if(settled)return;settled=true;
   pendingHarvestCells.delete(cellKey);ctx.draw();
   if(apply)ctx.sellInner(cell,sx,sy,true)};
  ctx.boyVisit(cell,'harvest',cropKey,{
   validate:()=>!ctx.visitMode&&cell.stage==='ripe'&&cell.crop===cropKey
    &&!(isPerennial(cell.crop)&&harvestsLeft(cell)<=0),
   onContact:()=>settle(true),
   // Queue-full/destroyed: apply now so the tap is never lost.
   // Coalesced/invalid: the retained visit owns the payout.
   onDrop:(reason?: string)=>settle(
    reason==='queue-full'||reason==='destroyed')});
  return true}
 const v=ctx.demandValue(cell),c=cellCentre(cell);
 const mysteryReveal=cell.mystery?CROPS[cropKey].name:null;
 if(mysteryReveal){ctx.S.grownEver=ctx.S.grownEver||[];
  if(!ctx.S.grownEver.includes(cropKey))ctx.S.grownEver.push(cropKey)}
 ctx.maybeFirstCross(cell);const now=Date.now();ctx.chain.n=(now-ctx.chain.at<2600)?ctx.chain.n+1:1;ctx.chain.at=now;
 ctx.S.coins+=v;ctx.S.goal.sold++;const outcome=ctx.harvestCell(cell);
 ctx.burst(c[0],c[1]-24,0xe9b842,7,true);ctx.burst(c[0],c[1]-18,0xf4a9c0,6,false);
 ctx.coinPop(sx,sy,'+'+v+(ctx.chain.n>1?' ×'+ctx.chain.n:''));ctx.pluck(SCALE[Math.min(ctx.chain.n-1,SCALE.length-1)]);ctx.buzz(14);
 const pill=(document.getElementById('coinPill') as any),rdy=(document.getElementById('ready') as any);
 pill.classList.remove('pulse');rdy.classList.remove('pulse');void pill.offsetWidth;pill.classList.add('pulse');rdy.classList.add('pulse');
 ctx.actionToast('harvested',1,v,
  mysteryReveal?('It was '+mysteryReveal+' \u00b7 +'+v+' coins')
  :ctx.chain.n>1?('\u00d7'+ctx.chain.n+' \u00b7 +'+v+' coins')
  :outcome==='regrowing'?('+'+v+' coins \u00b7 '+cell.harvestsLeft+' left')
  :outcome==='resting'?('+'+v+' coins \u00b7 finished harvesting'):('+'+v+' coins'));
 ctx.hint(ctx.S.coins>=ctx.price()?'Tap sign \u00b7 '+ctx.price():'Tap ripe crop');
 if(!ctx.bulkBoy&&ctx.readyCount()===0)ctx.maybeTomorrowCard();
 track('harvest',{crop:cropKey,value:v,chain:ctx.chain.n,outcome:outcome});ctx.checkGoal();ctx.checkRequest();ctx.updateAnimalPresence(Date.now(),true);if(ctx.festival.active)ctx.festivalSold();ctx.save();ctx.draw();return true};
ctx.clampRipeAt = function clampRipeAt(){const now=Date.now();let changed=false;
 ctx.S.cells.forEach((cell?: any)=>{if(cell.ripeAt&&cell.ripeAt>now+MAX_GROW_MS){
  cell.ripeAt=now+MAX_GROW_MS;changed=true}});
 if(changed)ctx.save();return changed};
// Next rows carry their kind so a tap lands on the thing the row
// names (PR-043) instead of guessing from the label text. The tuple
// form stays for debug/discovery callers.
const tomorrowRowObjects = function tomorrowRowObjects(){const growing=ctx.S.cells.filter((c?: any)=>c.stage==='sprout'||c.stage==='young');
 const ripeCells=ctx.S.cells.filter((c: {stage: string})=>c.stage==='ripe');
 const ripeNow=ripeCells.length;
 const soonCells=growing.filter((c: {ripeAt?: number})=>c.ripeAt&&c.ripeAt-Date.now()<3600e3);
 const soon=soonCells.length;
 const tom=growing.filter((c?: any)=>c.ripeAt&&c.ripeAt-Date.now()>=3600e3&&c.ripeAt-Date.now()<36*3600e3).length;
 const later=growing.length-soon-tom;const nm=ctx.nextMilestone();const rows: any=[];
 const coinValue=(cells: object[])=>cells.reduce((sum: number,c: object)=>sum+(ctx.sellValue?ctx.sellValue(c):0),0);
 if(ripeNow)rows.push({kind:'ripe',icon:'basket',label:'Harvest '+ripeNow+' ripe plant'+(ripeNow===1?'':'s'),
  detail:'Tap a ripe plant to sell it',reward:'Sell \u2248 +'+coinValue(ripeCells),count:ripeNow+' ready'});
 if(soon)rows.push({kind:'soon',icon:'sakura_sprout',label:soon+' plant'+(soon===1?'':'s')+' ripe soon',
  detail:'Ready within an hour',reward:'Sell \u2248 +'+coinValue(soonCells),count:soon+' soon'});
 if(tom)rows.push({kind:'tomorrow',icon:'sakura_sprout',label:tom+' ripe tomorrow',
  detail:'Come back tomorrow',reward:'Harvest then'});
 if(later)rows.push({kind:'growing',icon:'sakura_sprout',label:later+' growing',
  detail:'Water droplet plants to help them',reward:'Harvest later'});
 if(!growing.length&&!ripeNow)rows.push({kind:'plant',icon:'sakura_sprout',label:'Plant a seed',
  detail:'Wildflower is free',reward:'Start growing',progress:0});
 // Bee Pollen keepsake (PR-181): ignorable, never expires.
 if(!ctx.visitMode){const keeps=Object.entries(ctx.S.keepsakeSeeds||{})
   .filter(([,n])=>n>0);
  if(keeps.length)rows.push({kind:'keepsake',icon:CROPS[keeps[0][0]].sprite,
   label:'Free seeds',
   detail:'From a bee. Plant any time',
   reward:'\u00d7'+keeps.reduce((a,[,n])=>a+n,0),count:'\u00d7'+keeps.reduce((a,[,n])=>a+n,0)})}
 // Dog Sniff Dig (PR-182): mentioned once, waits patiently.
 if(!ctx.visitMode&&ctx.S.digSpot)rows.push({kind:'dig',icon:'dog_idle',
  label:'The dog found something',
  detail:'Tap the pawprints when you like',
  reward:'A little surprise'});
 // Mystery Seed Postbox (PR-183): mentioned once, waits patiently.
 if(!ctx.visitMode&&ctx.S.mysteryPacket)rows.push({kind:'mystery',
  icon:'sakura_sprout',label:'A seed packet arrived',
  detail:'Tap the postbox when you like',reward:'A little surprise'});
 // Visiting is read-only: no buy/collect rows for someone else's garden.
 if(!ctx.visitMode){const p=ctx.price(),have=ctx.S.coins,delta=Math.max(0,p-have);
  rows.push({kind:'plot',icon:'signpost',
   label:delta?'Buy 1 more plot':'Buy 1 plot',
   detail:delta?have+' of '+p+' coins \u00b7 '+delta+' more':'Ready \u00b7 '+(have-p)+' left after',
   reward:'Cost '+p,count:delta?have+'/'+p:'Ready',progress:Math.min(1,have/p)})}
 if(nm){const delta=nm.land-ctx.S.cells.length;
  rows.push({kind:'milestone',icon:nm.icon||'kosumosu',
   label:'Own '+nm.land+' plots',
   detail:delta+' more plot'+(delta===1?'':'s')+' \u00b7 '+ctx.S.cells.length+'/'+nm.land,
   reward:'Unlock: '+nm.title.replace(/ visitor$/,''),
   count:ctx.S.cells.length+'/'+nm.land,progress:Math.min(1,ctx.S.cells.length/nm.land)})}
 const npm=ctx.nextPlantMilestone();
 if(npm&&!(nm&&nm.title&&nm.title.includes(CROPS[npm].name))){
  const delta=Math.max(0,CROPS[npm].unlock-ctx.S.cells.length);
  rows.push({kind:'unlock',icon:CROPS[npm].sprite,
   label:'Unlock '+CROPS[npm].name,
   detail:delta?delta+' more plot'+(delta===1?'':'s')+' \u00b7 '+ctx.S.cells.length+'/'+CROPS[npm].unlock:ctx.unlockReason(npm),
   reward:'Seed: '+CROPS[npm].name,count:ctx.S.cells.length+'/'+CROPS[npm].unlock,progress:Math.min(1,ctx.S.cells.length/CROPS[npm].unlock)})}
 const curious=ANIMALS.map((cfg?: any)=>ctx.animalAttraction(cfg)).find((a?: any)=>a.state==='curious');
 if(curious)rows.push({kind:'animal',icon:'animal_'+curious.cfg.kind+'_idle',
  label:curious.cfg.name+' may come',detail:'Plant more of its favourite plants',
  reward:'Meet animal',progress:.6});
 const req=!ctx.visitMode&&ctx.currentRequest();
 if(req){const prog=req.prog?req.prog():null;
  rows.push({kind:'request',icon:req.icon||'gardener',
   label:req.who+' wants: '+req.text,
   detail:prog?prog[0]+' of '+prog[1]+' done':(req.hint||'No deadline'),
   reward:req.reward,progress:prog?Math.min(1,prog[0]/prog[1]):0})}
 return rows};
ctx.tomorrowRows = function tomorrowRows(){
 return tomorrowRowObjects().map((r?: any)=>[r.icon,r.label])};
ctx.tomorrowLines = function tomorrowLines(){return ctx.tomorrowRows().map((r?: any)=>r[1])};
ctx.showTomorrow = function showTomorrow(){ctx.syncGardenNameUI();const seen: any=new Set();
 const rows=tomorrowRowObjects().filter((r?: any)=>{if(seen.has(r.label))return false;seen.add(r.label);return true}).slice(0,5);
 (document.getElementById('tomorrowInfo') as any).innerHTML=
 rows.map((r?: any,i?: any)=>'<button class="tomRow" data-next="'+i+'" aria-label="'+r.label+(r.detail?', '+r.detail:'')+(r.reward?', reward '+r.reward:'')+'"><span class="tIcon">'+iconHTML(r.icon,28)+'</span><span class="tomText"><b>'+r.label+'</b>'+(r.detail?'<small>'+r.detail+'</small>':'')+(typeof r.progress==='number'?'<span class="tomBarRow"><span class="tomBar" aria-hidden="true"><i style="width:'+Math.round(r.progress*100)+'%"></i></span>'+(r.count?'<small class="tomCount">'+r.count+'</small>':'')+'</span>':'')+'</span>'+(r.reward?'<span class="tomReward'+(/^Cost /.test(r.reward)?' cost':'')+'">'+(/(\d|Cost)/.test(r.reward)?iconHTML('coin',16,true):'')+r.reward+'</span>':'')+'<span class="tomChev" aria-hidden="true">\u203a</span></button>').join('');
 (document.querySelectorAll('[data-next]') as any).forEach((btn?: any)=>btn.onclick=()=>{
  const row=rows[+btn.dataset.next];if(!row)return;ctx.closeSheets();
  // Re-resolve the target at tap time; a stale row is a graceful
  // no-op or lands on the current equivalent, never a wrong jump.
  if(row.kind==='keepsake'){ctx.showPicker(null);return}
  if(row.kind==='mystery'){if(ctx.S.mysteryPacket)ctx.openMysterySheet();return}
  if(row.kind==='dig'){const spot=ctx.S.digSpot;
   if(spot)ctx.jumpTo(spot.x,spot.y,Math.max(ctx.S.cam.z,.9));return}
  if(row.kind==='request'){if(ctx.currentRequest())ctx.showRequest();return}
  if(row.kind==='plot'){if(!ctx.visitMode)ctx.openLand();return}
  if(row.kind==='animal'){ctx.frameGarden(true);return}
  if(row.kind==='milestone'||row.kind==='unlock'){ctx.showLevel();return}
  const ripe=ctx.S.cells.find((c?: any)=>c.stage==='ripe');
  const growing=ctx.S.cells.find((c?: any)=>c.stage==='sprout'||c.stage==='young');
  const empty=ctx.S.cells.find((c?: any)=>c.stage==='empty'||c.stage==='resting');
  const cell=row.kind==='ripe'?ripe:row.kind==='plant'?empty:growing||ripe;
  if(cell){const c=cellCentre(cell);ctx.jumpTo(c[0],c[1],Math.max(ctx.S.cam.z,.9))}
  else ctx.showLevel()});
 ctx.openSheet('tomorrowSheet')};
ctx.tomorrowPicture = function tomorrowPicture(){return ctx.tomorrowLines().join(' ')};
ctx.maybeTomorrowCard = function maybeTomorrowCard(){const today=new Date().toDateString();
 if(ctx.S.tomorrowShown===today)return;ctx.S.tomorrowShown=today;ctx.save();
 setTimeout(()=>ctx.showDiscovery({title:'Goals',body:ctx.tomorrowLines().slice(0,2).join(' \u00b7 '),icon:'kosumosu',major:false}),900)};
ctx.plant = function plant(...a: any[]){return ctx.withSaveBatch(()=>ctx.plantInner(...a))};
// Single plant defers its mutation (coins, packet, cell) to boy
// tool contact; bulk plant (bulkBoy) is instant, see game/bulk.ts.
ctx.plantInner = function plantInner(cell?: any,cropKey?: any,silent?: any,atContact?: any,opts?: any){if(ctx.visitMode){if(!silent)ctx.toast('Visiting','lantern');return false}const c=CROPS[cropKey];if(cell.stage!=='empty'&&cell.stage!=='resting'){if(!silent){ctx.toast('Plot full','soil_a');ctx.buzz(20)}return false}
 if(!c){if(!silent)ctx.toast('Unknown seed');return false}
 // Mystery packet (PR-183): free, soil-only, may be next-tier
 // (locked) by design; identity stays hidden until young.
 const mysteryFree=!!opts?.mystery;
 const chk=mysteryFree
  ?((cell.type||'soil')==='soil'?{ok:true}:{ok:false,reason:'Needs soil'})
  :ctx.canPlant(cell,cropKey);
 if(!chk.ok){if(!silent)ctx.toast(chk.reason as string);return false}
 const keepsakeFree=!mysteryFree&&!!(ctx.S.keepsakeSeeds&&ctx.S.keepsakeSeeds[cropKey]>0);
 const giftFree=!mysteryFree&&!keepsakeFree&&!!(ctx.S.giftSeeds&&ctx.S.giftSeeds[cropKey]>0),cost=mysteryFree?0:ctx.seedCost(cropKey);if(ctx.S.coins<cost&&!giftFree&&!keepsakeFree){if(!silent){ctx.toast(c.name+' \u00b7 '+cost+' coins','coin');ctx.armedSeed='wildflower';ctx.setCurrentSeed('wildflower');ctx.syncArmed();ctx.buzz(20)}return false}
 if(cropKey==='sakura_ajisai'&&!(ctx.S.packets>0)){if(!silent)ctx.toast('No bee packet yet','flowers');return false}
 if(!ctx.bulkBoy&&!atContact){
  const cellKey=cell.col+','+cell.row;
  if(pendingPlantCells.has(cellKey))return true; // already coming
  const giftHeld=pendingGiftSeeds.get(cropKey)||0;
  const keepsakeHeld=pendingKeepsakeSeeds.get(cropKey)||0;
  const reserveKeepsake=keepsakeFree&&keepsakeHeld<(ctx.S.keepsakeSeeds?.[cropKey]||0);
  const reserveGift=!reserveKeepsake&&giftFree&&giftHeld<(ctx.S.giftSeeds[cropKey]||0);
  if(!reserveGift&&!reserveKeepsake&&ctx.S.coins-pendingPlantSpend<cost){
   if(!silent){ctx.toast(c.name+' \u00b7 '+cost+' coins','coin');ctx.buzz(20)}
   return false}
  pendingPlantCells.add(cellKey);
  if(reserveKeepsake)pendingKeepsakeSeeds.set(cropKey,keepsakeHeld+1);
  else if(reserveGift)pendingGiftSeeds.set(cropKey,giftHeld+1);
  else pendingPlantSpend+=cost;
  let settled=false;
  const settle=()=>{if(settled)return;settled=true;
   pendingPlantCells.delete(cellKey);
   if(reserveKeepsake)pendingKeepsakeSeeds.set(cropKey,
    Math.max(0,(pendingKeepsakeSeeds.get(cropKey)||1)-1));
   else if(reserveGift)pendingGiftSeeds.set(cropKey,
    Math.max(0,(pendingGiftSeeds.get(cropKey)||1)-1));
   else pendingPlantSpend=Math.max(0,pendingPlantSpend-cost);
   ctx.plantInner(cell,cropKey,silent,true,opts)};
  ctx.pluck(523);ctx.buzz(10);
  ctx.boyVisit(cell,'plant',cropKey,{
   validate:()=>!ctx.visitMode
    &&(cell.stage==='empty'||cell.stage==='resting')
    &&ctx.canPlant(cell,cropKey).ok
    &&(reserveGift||reserveKeepsake||ctx.S.coins>=cost
     ||!!(ctx.S.giftSeeds&&ctx.S.giftSeeds[cropKey]>0)
     ||!!(ctx.S.keepsakeSeeds&&ctx.S.keepsakeSeeds[cropKey]>0))
    &&(cropKey!=='sakura_ajisai'||ctx.S.packets>0),
   onContact:settle,onDrop:settle});
  return true}
 if(cropKey==='sakura_ajisai'&&!mysteryFree)ctx.S.packets--;
 if(keepsakeFree&&ctx.S.keepsakeSeeds)ctx.S.keepsakeSeeds[cropKey]--;else if(giftFree)ctx.S.giftSeeds[cropKey]--;else if(!mysteryFree)ctx.S.coins-=cost;
 // Mystery: no grownEver/recent/current-seed leak before reveal.
 if(!mysteryFree){ctx.S.grownEver=ctx.S.grownEver||[];if(!keepsakeFree&&!ctx.S.grownEver.includes(cropKey))ctx.S.grownEver.push(cropKey);ctx.S.recent=[cropKey,...(ctx.S.recent||[]).filter((x?: any)=>x!==cropKey)].slice(0,12);if(!silent)ctx.setCurrentSeed(cropKey)}
 cell.crop=cropKey;cell.stage='sprout';if(keepsakeFree)cell.variant=true;else delete cell.variant;
 if(mysteryFree)cell.mystery=true;else delete cell.mystery;cell.plantedAt=Date.now();cell.harvestsLeft=c.harvests;cell.harvestsUsed=0;delete cell.watered;delete cell.wateredAt;delete cell.morningFine;delete cell.dawnBonus;delete cell.ripeSince;
 const nb=ctx.neighbours(cell);let gf=(ctx.S.cells.length>=50?.85:1)*(ctx.isIrrigated(cell)?.78:1);
 if(nb.some((x?: any)=>x.crop&&CROPS[x.crop].nitrogen))gf*=.85;
 cell.habitatMet=ctx.SOFT_COND.includes(c.cond)?ctx.conditionMetFor(cell,cropKey):undefined;
 gf*=ctx.habitatFactor(cell,cropKey); // soft habitat: bonus/faster or slower, never fail
 // Companion Hearts (PR-180): +10% speed per friendly neighbour, cap +20%.
 const mates=companionNeighbours(cell,ctx.S.cells,CROPS,cropKey);
 gf*=companionFactor(mates.length);cell.compBonus=Math.min(2,mates.length);
 // The already-growing neighbour speeds up too, once per new pair.
 mates.forEach((m)=>{const applied=m.compBonus||0;
  if(applied<2&&m.ripeAt&&m.stage!=='ripe'){m.compBonus=applied+1;
   m.ripeAt=Date.now()+Math.max(1000,(m.ripeAt-Date.now())*companionFactor(applied+1)/companionFactor(applied))}});
 gf=Math.min(1.25,Math.max(.7,gf)); // growth bonus capped +30%
 cell.ripeAt=Date.now()+growMsFor(c,gf,devFastActive());ctx.S.goal.planted++;
 const p=cellCentre(cell);ctx.burst(p[0],p[1]-8,0x7ec8e3,5,false);ctx.burst(p[0],p[1]-14,0xa9b75e,5,false);
 if(!silent)ctx.actionToast('planted',1,0,c.name+' planted \u00b7 ripe '+growLabel(c));if(!ctx.bulkBoy&&!ctx.S.cells.some((x?: any)=>x.stage==='empty'||x.stage==='resting'))ctx.maybeTomorrowCard();
 if(!ctx.bulkBoy){track('plant',{crop:mysteryFree?'mystery':cropKey,cost:(giftFree||keepsakeFree||mysteryFree)?0:cost,plots:ctx.S.cells.length,market:ctx.marketOffer()&&(ctx.marketOffer() as NonNullable<ReturnType<BloomContext['marketOffer']>>).crop===cropKey?(ctx.marketOffer() as NonNullable<ReturnType<BloomContext['marketOffer']>>).kind:'none'});ctx.checkGoal();ctx.checkRequest();ctx.updateAnimalPresence(Date.now(),true);ctx.updatePests();ctx.save();ctx.draw()}return true};
ctx.buyLand = function buyLand(...a: any[]){return ctx.withSaveBatch(()=>ctx.buyLandInner(...a))};
ctx.buyLandInner = function buyLandInner(choice?: any){const p=ctx.price();if(ctx.S.coins<p){ctx.toast('Sell ripe first','basket');return false}
 // Exactly one adjacent, unowned frontier plot per buy (PR-012): a
 // stale or crafted choice falls back to the next frontier cell,
 // and an exhausted frontier charges nothing.
 const f=isBuyableFrontier(ctx.S.cells,choice)?choice:nextFrontierCell(ctx.S.cells);
 if(!f){ctx.toast('Garden is huge','signpost');return false}
 const plotsBefore=ctx.S.cells.length,lt=ctx.nextLandType();ctx.S.coins-=p;ctx.S.cells.push({col:f.col,row:f.row,crop:null,stage:'empty',type:lt,freshUntil:Date.now()+60000});ctx.S.frontier++;ctx.S.goal.bought++;
 ctx.reveal={col:f.col,row:f.row,t:Date.now()};
 if(ctx.S.coins<ctx.seedCost(ctx.S.currentSeed||'ichigo')){
  ctx.S.giftSeeds=ctx.S.giftSeeds||{};const gk=ctx.S.currentSeed||'ichigo';
  ctx.S.giftSeeds[gk]=(ctx.S.giftSeeds[gk]||0)+3;
  setTimeout(()=>ctx.toast('3 free seeds','sakura_sprout'),600)}track('buy_plot',{price:p,type:lt,plots:ctx.S.cells.length});
 const levelBefore=gardenTierForPlots(plotsBefore),levelAfter=gardenTierForPlots(ctx.S.cells.length);
 if(levelAfter>levelBefore){track('level_up',{level:levelAfter,plots:ctx.S.cells.length});
  if(typeof ctx.boyCelebrate==='function')ctx.boyCelebrate()}const c=cellCentre(f);
 ctx.burst(c[0],c[1]-20,0xf4a9c0,16,false);ctx.burst(c[0],c[1]-10,0xf6e5bd,10,false);
 ctx.pluck(659);setTimeout(()=>ctx.pluck(880),140);ctx.buzz(28);const nl=(document.getElementById('newLand') as any);nl.style.display='block';clearTimeout(nl._t);nl._t=setTimeout(()=>nl.style.display='none',1400);// Tier-crossing buys receipt the gain, not the next cost (PR-001).
 ctx.toast(levelAfter>levelBefore?'Level '+levelAfter+' \u00b7 '+ctx.S.cells.length+' plots':'Plot \u00b7 '+ctx.price(),'signpost');
 // Giant Sakura (PR-184): quiet stage-up, petal burst + short
 // toast after the buy receipt. No modal, no currency.
 if(sakuraStep(ctx.S.cells.length)>sakuraStep(plotsBefore)){
  const tree=sakuraPlacement(ctx.gardenBounds(),ctx.S.cells.length);
  ctx.burst(tree.x,tree.y-tree.height*.55,0xf4a9c9,18,false);
  ctx.burst(tree.x,tree.y-tree.height*.4,0xfff0f3,10,false);
  const words=ctx.S.cells.length>=100?'The sakura is giant':'The sakura grew';
  setTimeout(()=>ctx.toast(words,'sakura_sprout'),1300);
  track('sakura_grew',{plots:ctx.S.cells.length,stage:tree.stage})}
 ctx.hint('Tap new plot');ctx.frameGarden(true);ctx.checkGoal();
 const m=milestoneFor(ctx.S.cells.length);
 if(m)ctx.showDiscovery(m);
 ctx.updateAnimalPresence(Date.now(),true);
 if(ctx.S.cells.length===10&&!ctx.S.a2hsShown&&!(localStorage.getItem('bloom-a2hs') as any)&&!ctx.isStandalone()){ctx.S.a2hsShown=1;try{localStorage.setItem('bloom-a2hs','1')}catch(e: any){}ctx.save();const ask=()=>{if((document.getElementById('discovery') as any).classList.contains('show')||(document.querySelector('.sheet.open') as any)||ctx.picker.classList.contains('open')){setTimeout(ask,1800);return}ctx.openSheet('installSheet')};setTimeout(ask,2200)}
 if(ctx.S.cells.length%7===0)setTimeout(()=>{ctx.S.packets=(ctx.S.packets||0)+1;ctx.save();ctx.toast('+1','sakura_sprout','Seed packet')},2200);if([12,25,50,100].includes(ctx.S.cells.length))setTimeout(()=>ctx.toast('Save garden link','signpost'),3200);ctx.requestPersistentStorage()
 if(lt!=='soil'&&!MILESTONE_MAJOR[ctx.S.cells.length])
  setTimeout(()=>ctx.toast(lt==='pond'?'Pond: lotus here':lt==='paddy'?'Rice paddy: plant rice here':'Channel waters nearby soil',lt==='pond'?'pond':lt==='paddy'?'paddy':'droplet'),900);
 ctx.save();ctx.draw();return true};
}

export function initGameActions(ctx: BloomContext): BloomModule {

  return { destroy: () => ctx.destroyListeners("game/actions") };
}
