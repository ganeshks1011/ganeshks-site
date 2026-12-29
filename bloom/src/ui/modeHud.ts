// Current seed, sow/water/harvest modes, HUD + level sync.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: any = cellCentre__raw;
import { iconHTML as iconHTML__raw } from "../assets";
const iconHTML: any = iconHTML__raw;
import { CROPS as CROPS__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
import { LEVEL_TIERS as LEVEL_TIERS__raw, cellType as cellType__raw } from "../state/land";
const LEVEL_TIERS: any = LEVEL_TIERS__raw;
const cellType: any = cellType__raw;
import { track as track__raw } from "../systems/analytics";
const track: any = track__raw;
import { updateCoinPill as updateCoinPill__raw } from "./components/CoinPill";
const updateCoinPill: any = updateCoinPill__raw;
import { updateLevelBadge as updateLevelBadge__raw } from "./components/LevelBadge";
const updateLevelBadge: any = updateLevelBadge__raw;
import { updateSeedButton as updateSeedButton__raw } from "./components/SeedButton";
const updateSeedButton: any = updateSeedButton__raw;
import { updateModeBelt as updateModeBelt__raw } from "./components/ModeBelt";
const updateModeBelt: any = updateModeBelt__raw;
import { updateBulkButton as updateBulkButton__raw } from "./components/BulkButton";
const updateBulkButton: any = updateBulkButton__raw;

export function registerModeHud(ctx: BloomContext): void {
ctx.ripeIchigo = function ripeIchigo(){return ctx.S.cells.filter((c?: any)=>c.crop==='ichigo'&&c.stage==='ripe')};
ctx.syncCurrentSeed = function syncCurrentSeed(){let k=(typeof ctx.armedSeed!=='undefined'&&ctx.armedSeed&&CROPS[ctx.armedSeed])?ctx.armedSeed:(ctx.S.currentSeed||'ichigo');
 if(!CROPS[k]||!ctx.isUnlocked(k))k='ichigo';
 if(CROPS[k].cost>0&&ctx.S.coins<CROPS[k].cost&&!(ctx.S.giftSeeds&&ctx.S.giftSeeds[k]>0)){k='wildflower';
  if(typeof ctx.armedSeed!=='undefined'&&ctx.armedSeed&&ctx.armedSeed!=='wildflower')ctx.armedSeed='wildflower';
  if(!ctx.S.lowCoinToasted){ctx.S.lowCoinToasted=1;setTimeout(()=>ctx.toast('Wildflower is free','coin'),60)}}
 else if(ctx.S.coins>=20)ctx.S.lowCoinToasted=0;
 ctx.S.currentSeed=k;const c=CROPS[k];
 const b=(document.getElementById('seedsBtn') as any);
 const cost=(ctx.S.giftSeeds&&ctx.S.giftSeeds[k]>0)?'FREE':ctx.seedCost(k)?String(ctx.seedCost(k)):'FREE';
 updateSeedButton(b,{sprite:c.sprite,name:c.name,costLabel:cost})};
ctx.setCurrentSeed = function setCurrentSeed(k?: any){ctx.S.currentSeed=k;ctx.S.lastCrop=k;ctx.syncCurrentSeed();ctx.save()};
ctx.sowSeedKey = function sowSeedKey(){return (typeof ctx.armedSeed!=='undefined'&&ctx.armedSeed&&CROPS[ctx.armedSeed])?
 ctx.armedSeed:(ctx.S.currentSeed||'ichigo')};
ctx.sowTargets = function sowTargets(key?: any){key=key||ctx.sowSeedKey();
 return ctx.S.cells.filter((c?: any)=>((c.stage==='empty'&&!c.crop)||c.stage==='resting')&&ctx.canPlant(c,key).ok)};
ctx.emptyByType = function emptyByType(){const out: any={soil:0,pond:0,paddy:0,irrigation:0};
 ctx.S.cells.forEach((c?: any)=>{if(c.stage==='empty'&&!c.crop)out[cellType(c)]++});return out};
ctx.sowOtherEmpty = function sowOtherEmpty(){const key=ctx.sowSeedKey(),needs=CROPS[key].needs;
 const e=ctx.emptyByType();
 // the badge beside the main count: empty plots for the other habitat
 return needs==='pond'?{n:e.soil+e.irrigation,kind:'soil'}
  :{n:e.pond+e.paddy,kind:'pond'}};
ctx.modeCounts = function modeCounts(){let water=0,harvest=0,empty=0;
 for(const c of ctx.S.cells){if(c.stage==='empty'&&!c.crop)empty++;
  else if(c.crop&&c.stage==='ripe')harvest++;
  else if(c.crop&&(c.stage==='sprout'||c.stage==='young')&&!c.watered)water++}
 return{sow:ctx.sowTargets().length,water,harvest,empty}};
ctx.thirstyTargets = function thirstyTargets(){return ctx.S.cells.filter((c?: any)=>c.crop&&
 (c.stage==='sprout'||c.stage==='young')&&!c.watered)};
ctx.jumpToNextThirsty = function jumpToNextThirsty(){
 const targets=ctx.thirstyTargets().slice()
  .sort((a?: any,b?: any)=>(a.row+a.col)-(b.row+b.col)||a.col-b.col);
 if(!targets.length){ctx.hint('All watered');ctx.buzz(12);return null}
 let i=targets.findIndex((c?: any)=>c.col+','+c.row===ctx.waterFocusKey);
 i=(i+1)%targets.length;
 const cell=targets[i];ctx.waterFocusKey=cell.col+','+cell.row;
 const c=cellCentre(cell);ctx.jumpTo(c[0],c[1],Math.max(ctx.S.cam.z,.95));
 ctx.hint('Thirsty '+CROPS[cell.crop as string].name+' \u00b7 tap droplet');
 ctx.pluck(740);ctx.buzz(8);ctx.draw();return cell};
// Bulk water is instant by design (bulkBoy), theatre visits after;
// single water defers to boy contact. See game/bulk.ts.
ctx.bulkWater = function bulkWater(){if(ctx.visitMode){ctx.toast('Visiting','lantern');return 0}
 const targets=ctx.thirstyTargets();if(!targets.length){ctx.toast('All watered','droplet');return 0}
 let n=0;ctx.bulkBoy=true;ctx.bulkDepth++;targets.forEach((cell?: any)=>{if(ctx.waterCell(cell,true))n++});
 ctx.bulkDepth--;ctx.bulkBoy=false;
 if(n){ctx.actionToast('watered',n,0,n+' watered');ctx.pluck(740);ctx.buzz(16);
  targets.slice(0,6).forEach((cell?: any)=>ctx.boyVisit(cell,'water'))}
 ctx.save();ctx.syncModeUI();ctx.draw();return n};
ctx.sowHintText = function sowHintText(){const key=ctx.sowSeedKey(),needs=CROPS[key].needs;
 if(!ctx.sowTargets(key).length){
  const other=ctx.sowOtherEmpty();
  if(other.n&&other.kind==='pond')return 'Empty pond \u00b7 tap it for water seeds';
  if(other.n)return 'Empty soil \u00b7 pick a soil seed';
  return 'No empty plots \u00b7 buy a plot'}
 return needs==='pond'?'Tap the pond':needs==='paddy'?'Tap the rice paddy':needs==='irrigation'?'Tap soil by the channel':'Tap empty soil'};
ctx.jumpToNextSowTarget = function jumpToNextSowTarget(){
 const targets=ctx.sowTargets().slice().sort((a?: any,b?: any)=>(a.row+a.col)-(b.row+b.col)||a.col-b.col);
 if(!targets.length){ctx.hint(ctx.sowHintText());ctx.buzz(12);return null}
 let i=targets.findIndex((c?: any)=>c.col+','+c.row===ctx.sowFocusKey);
 i=(i+1)%targets.length;
 const cell=targets[i];ctx.sowFocusKey=cell.col+','+cell.row;
 const c=cellCentre(cell);ctx.jumpTo(c[0],c[1],Math.max(ctx.S.cam.z,.95));
 const kind=cellType(cell)==='pond'?'Empty pond':cellType(cell)==='paddy'?'Empty rice paddy':'Empty soil';
 ctx.hint(kind+' \u00b7 tap to plant');
 ctx.pluck(659);ctx.buzz(8);ctx.draw();return cell};
ctx.modeHintText = function modeHintText(n?: { sow: number; water: number; harvest: number }){const counts=n||ctx.modeCounts();
 if(ctx.boyMode==='water')return counts.water?'Tap thirsty crop \u00b7 '+counts.water:'All watered';
 if(ctx.boyMode==='harvest')return counts.harvest?'Tap ripe crop \u00b7 '+counts.harvest:'Nothing ripe yet';
 return ctx.sowHintText()};
ctx.suggestedMode = function suggestedMode(n?: any){n=n||ctx.modeCounts();
 return n.harvest?'harvest':n.sow?'sow':n.water?'water':'sow'};
ctx.syncModeUI = function syncModeUI(n?: any){n=n||ctx.modeCounts();const sug=ctx.suggestedMode(n);
 const other=ctx.sowOtherEmpty();
 updateModeBelt((document.getElementById('modeBelt') as any),{mode:ctx.boyMode,suggested:sug,counts:n,
  sowLabel:'Plant'+(sug==='sow'&&ctx.boyMode!=='sow'?', suggested':'')+', '+n.sow+' empty '+(CROPS[ctx.sowSeedKey()].needs==='pond'?'pond':'soil')+
   ' plot'+(n.sow===1?'':'s')+(other.n?', plus '+other.n+' empty '+other.kind+
   ' plot'+(other.n===1?'':'s'):'')+'. Tap again to find them',
  waterLabel:'Water'+(sug==='water'&&ctx.boyMode!=='water'?', suggested':'')+', '+n.water+' thirsty crop'+(n.water===1?'':'s')+'. Tap again to find them',
  harvestLabel:'Harvest'+(sug==='harvest'&&ctx.boyMode!=='harvest'?', suggested':'')+', '+n.harvest+' ripe crop'+(n.harvest===1?'':'s')+'. Tap again to find them',
  otherEmpty:{count:other.n,kind:other.kind}})};
ctx.setBoyMode = function setBoyMode(mode?: any,manual?: any){if(mode!==ctx.boyMode)track('mode_change',{mode:mode,manual:!!manual});ctx.boyMode=mode;ctx.boyModeManual=!!manual;
 if(mode==='sow')ctx.armedSeed=ctx.S.currentSeed||ctx.armedSeed||'ichigo';
 ctx.syncModeUI();
 if(typeof ctx.drawBoyTool==='function'&&typeof ctx.boy!=='undefined'&&ctx.boy&&!ctx.boy.actionKind)
  ctx.drawBoyTool(mode==='sow'?'plant':mode,ctx.S.currentSeed)};
ctx.syncArmed = function syncArmed(n?: any){if(ctx.armedSeed&&ctx.S.currentSeed!==ctx.armedSeed)ctx.syncCurrentSeed();ctx.syncModeUI(n)};
ctx.syncLevelBtn = function syncLevelBtn(){const L=ctx.levelSeals(),b=(document.getElementById('levelBtn') as any);if(!b)return;
 const tiers=LEVEL_TIERS,cur=tiers[L.lv-1]||9,next=tiers[L.lv]||100;
 const prog=L.lv>=8?1:Math.max(0,Math.min(1,(L.plots-cur)/(next-cur)));
 b.setAttribute('aria-label','Level '+L.lv+', '+L.plots+' plots');
 updateLevelBadge(b,{level:L.lv,plots:L.plots,nextPlots:next,seals:L.seals,progress:prog})};
const pondSeedName=function(){const k=Object.keys(CROPS).filter((x: string)=>CROPS[x].needs==='pond').sort((a: string,b: string)=>CROPS[a].unlock-CROPS[b].unlock)[0];
 return k?CROPS[k].name+' ('+CROPS[k].unlock+' plots)':'pond seed'};
ctx.showLevel = function showLevel(){ctx.syncLevelBtn();const L=ctx.levelSeals(),npm=ctx.nextPlantMilestone(),grown=ctx.grownSet();
 (document.getElementById('levelTitle') as any).textContent='Level '+L.lv;
 const seal=(icon?: any,done?: any,label?: any)=>'<div class="seal'+(done?' done':'')+'" role="img" aria-label="'+label+(done?' done':'')+'">'+iconHTML(icon,34)+'<span class="'+(done?'ck':'todo')+'">'+(done?'\u2713':'\u25cb')+'</span><small>'+label+'</small></div>';
 const pred=npm?ctx.predecessors(npm):[];
 const plantGoal=Math.ceil(L.next*.6),habGoal=Math.min(3,L.lv),aniGoal=Math.min(6,L.lv);
 const capped=(cur?: any,goal?: any)=>Math.min(cur,goal)+'/'+goal;
 const predGated=npm&&ctx.S.cells.length>=CROPS[npm].unlock&&pred.some((x?: any)=>!grown.has(x));
 (document.getElementById('levelBody') as any).innerHTML=
  '<p class="predHint">'+(L.lv>=8?'Top level \u00b7 garden keeps growing':'Level '+(L.lv+1)+' at '+L.next+' plots')+'</p><p class="predHint">Optional seals · do not affect level</p><div class="stonePath">'+LEVEL_TIERS.map((t?: any,i?: any)=>'<div class="stone'+(i+1<L.lv?' done':i+1===L.lv?' cur':'')+'" role="img" aria-label="Level '+(i+1)+(i+1<L.lv?', done':i+1===L.lv?', current':'')+'">'+(i+1)+'</div>').join('')+'</div>'+
  '<div class="sealRow">'+
  seal('signpost',L.seals[0],L.lv>=8?'Plots '+L.plots+'<br>Expand anytime':'Plots '+capped(L.plots,L.next)+'<br>'+(L.plots<L.next?'Buy '+(L.next-L.plots)+' more':'Done'))+
  seal('sakura_sprout',L.seals[1],'Plant kinds '+capped(L.distinct,plantGoal)+'<br>'+(L.distinct<plantGoal?(L.lv>=8?'Still open':'Plant '+(plantGoal-L.distinct)+' new kinds'):'Done'))+
  seal('pond',L.seals[2],'Water kinds '+capped(L.habitats,habGoal)+'<br>'+(L.habitats<habGoal?(L.lv>=8?'Still open':'Plant pond crop: '+pondSeedName()):'Done'))+
  seal('animal_cat_idle',L.seals[3],'Animals '+capped(L.animals,aniGoal)+'<br>'+(L.animals<aniGoal?(L.lv>=8?'Still open':'Attract '+(aniGoal-L.animals)+' more'):'Done'))+'</div>'+
  (predGated?'<p class="predHint">Grow these first</p>':'')+
  (npm?'<div class="predRow"><div class="pred" aria-label="Next seed '+CROPS[npm].name+'">'+iconHTML(CROPS[npm].sprite,44)+'<small>'+(CROPS[npm].unlock>L.plots?'Next seed unlocks at '+CROPS[npm].unlock+' plots: '+CROPS[npm].name+'<br>'+(CROPS[npm].unlock-L.plots)+' more plots ('+L.plots+'/'+CROPS[npm].unlock+')':'Grow these to unlock '+CROPS[npm].name)+'</small></div>'+
   pred.map((x?: any)=>'<div class="pred'+(grown.has(x)?' done':'')+'" aria-label="'+CROPS[x].name+(grown.has(x)?' grown':'')+'"><span class="'+(grown.has(x)?'':'grey')+'">'+iconHTML(CROPS[x].sprite,40)+'</span>'+(grown.has(x)?'<span class="ck">\u2713</span>':'')+'<small>'+CROPS[x].name+'</small></div>').join('')+'</div>':'');
 ctx.openSheet('levelSheet');track('level_view',{level:L.lv})};
ctx.syncHUD = function syncHUD(){ctx.syncLevelBtn();const mc=ctx.modeCounts(),ich=ctx.ripeIchigo().length;
 {const h=(document.getElementById('hint') as any);const t=h?h.textContent:'';
  // Generic mode prompts always match the selected tool + counts;
  // specific prompts (Thirsty X, Empty soil \u00b7 tap to plant) stay.
  if(/^(Tap thirsty crop|Tap ripe crop|Tap empty soil|Tap the pond|Tap the rice paddy|Tap soil by the channel|All watered|Nothing ripe yet|No empty plots|Empty pond \u00b7 tap it|Empty soil \u00b7 pick)/.test(t)){
   const next=ctx.modeHintText(mc);
   if(t!==next)ctx.hint(next)}}
 const sig=[ctx.S.coins,mc.harvest,ctx.S.cells.length,ctx.price(),ctx.S.goal.sold,ctx.S.goal.bought,ctx.S.goal.planted,ctx.S.goal.tier,ich,ctx.armedSeed,ctx.boyMode,mc.sow,mc.water,window.__festivalActive?1:0].join('|');if(sig===ctx.hudSig)return;ctx.hudSig=sig;ctx.syncRequestBadge();
 if(!ctx.boyModeManual){const sug=ctx.suggestedMode(mc);
  if(sug!==ctx.boyMode){ctx.boyMode=sug;try{if(ctx.boy&&!ctx.boy.actionKind)ctx.drawBoyTool(ctx.boyMode==='sow'?'plant':ctx.boyMode,ctx.S.currentSeed)}catch(e: any){}
   // Auto-switch must not leave the previous tool's prompt up (P0).
   const h=(document.getElementById('hint') as any);
   if(h&&/^(Tap thirsty crop|Tap ripe crop|Tap empty soil|Tap the pond|Tap the rice paddy|Tap soil by the channel|All watered|Nothing ripe yet|No empty plots|Empty pond \u00b7 tap it|Empty soil \u00b7 pick)/.test(h.textContent))
    ctx.hint(ctx.modeHintText(mc))}}
 ctx.syncArmed(mc);
 updateCoinPill((document.getElementById('coinPill') as any),{coins:ctx.S.coins});
 const r=mc.harvest,el=(document.getElementById('ready') as any);
 el.textContent='READY · '+r;el.style.display='none';
 if(r){const rc=ctx.S.cells.find((c?: any)=>c.stage==='ripe'),cc=cellCentre(rc),sp=ctx.toScreen(cc[0],cc[1]);
  el.style.left=Math.max(76,Math.min(ctx.VW-76,sp[0]))+'px';el.style.top=Math.max(150,Math.min(ctx.VH-190,sp[1]-58))+'px'}
 
 const g=ctx.S.goal;const gt=ctx.goalTargets();(document.getElementById('goal') as any).innerHTML=' GOAL '+(g.tier?''+g.tier+' ':'')+'<br>Sell '+Math.min(g.sold-(g.baseSold||0),gt.sell)+'/'+gt.sell+' Buy '+Math.min(g.bought-(g.baseBought||0),gt.buy)+'/'+gt.buy+' Plant '+Math.min(g.planted-(g.basePlanted||0),gt.plant)+'/'+gt.plant;
 (document.getElementById('orderChip') as any).innerHTML=ctx.S.orderFilled?' AIKO\'S ORDER<br>Thank you ':
  'AIKO '+Math.min(ich,2)+'/2<br>52 coins';
 if(ctx.S.cells.length>=18)(document.getElementById('hint') as any).style.opacity=0;
 {const h=(document.getElementById('hint') as any);
  if(h.textContent==='Tap ripe crop'&&!ctx.S.cells.some((c?: any)=>c.crop))h.textContent='Tap empty soil'}
 const hb=(document.getElementById('harvestAllBtn') as any),pb=(document.getElementById('plantAllBtn') as any),
  wb=(document.getElementById('waterAllBtn') as any);
 const thirsty=mc.water;
 const showHarvest=r>=6,showWater=!showHarvest&&thirsty>=6;
 const plan=(!showHarvest&&!showWater&&ctx.S.cells.length>=18&&mc.empty>=6)?ctx.bulkPlantPlan():[];
 const empty=plan.length;
 const showPlant=!showHarvest&&!showWater&&empty>=6&&ctx.S.cells.length>=18;
 if(wb)updateBulkButton(wb,{icon:'droplet',label:'All',visible:showWater,
  ariaLabel:'Water all '+thirsty+' thirsty crops'});
 const swipe=r>6&&!window.__festivalActive;
 // Reserve the bulk slot: mode buttons must not jump when All appears.
 updateBulkButton(hb,{icon:'basket',label:swipe?'Swipe':'All',visible:showHarvest,
  reserved:!showHarvest&&!showWater&&!showPlant,
  ariaLabel:swipe?'Harvest festival: tap to swipe '+r+' ripe crops, tap again to harvest all'
   :'Harvest all '+r+' ripe crops'});
 updateBulkButton(pb,{icon:'sakura_sprout',label:'All',visible:showPlant,
  ariaLabel:'Plant '+empty+' empty plots, about '+plan.reduce((t: any,[,k]: any)=>t+ctx.seedCost(k),0)+' coins'});
 if(ctx.S.cells.length>=16)ctx.drawMinimap();
};
}

export function initModeHud(ctx: BloomContext): BloomModule {
ctx.sowFocusKey = null;
ctx.waterFocusKey = null;
ctx.hudSig = '';
  return { destroy: () => ctx.destroyListeners("ui/modeHud") };
}
