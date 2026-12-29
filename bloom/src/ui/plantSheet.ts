// Plant detail sheet, clear/undo plot, watering action.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: any = cellCentre__raw;
import { iconHTML as iconHTML__raw } from "../assets";
const iconHTML: any = iconHTML__raw;
import { CROPS as CROPS__raw, COND_SHORT as COND_SHORT__raw, isPerennial as isPerennial__raw, harvestsLeft as harvestsLeft__raw, displayName as displayName__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
const COND_SHORT: any = COND_SHORT__raw;
const isPerennial: any = isPerennial__raw;
const harvestsLeft: any = harvestsLeft__raw;
const displayName: any = displayName__raw;
import { seeded as seeded__raw, fmtCountdown as fmtCountdown__raw } from "../core/format";
const seeded: any = seeded__raw;
const fmtCountdown: any = fmtCountdown__raw;
import { cellType as cellType__raw } from "../state/land";
const cellType: any = cellType__raw;
import { marketLeft as marketLeft__raw, fmtMarketLeft as fmtMarketLeft__raw } from "../systems/market";
const marketLeft: any = marketLeft__raw;
const fmtMarketLeft: any = fmtMarketLeft__raw;
import { realGrowMs as realGrowMs__raw } from "../systems/growth";
const realGrowMs: any = realGrowMs__raw;
import { nibbleLevel as nibbleLevel__raw, nibbleCut as nibbleCut__raw } from "../systems/pests";
const nibbleLevel: any = nibbleLevel__raw;
const nibbleCut: any = nibbleCut__raw;
import { track as track__raw } from "../systems/analytics";
import { companionNeighbours, COMPANION_BONUS_PER_NEIGHBOUR } from "../systems";
const track: any = track__raw;

export function registerPlantSheet(ctx: BloomContext): void {
ctx.growthProgress = function growthProgress(cell?: any){if(cell.stage==='ripe')return 1;
 const total=Math.max(1000,(cell.ripeAt||Date.now())-(cell.plantedAt||((cell.ripeAt||Date.now())-CROPS[cell.crop].grow)));
 return Math.max(0,Math.min(1,1-((cell.ripeAt||Date.now())-Date.now())/total))};
ctx.stageName = function stageName(cell?: any){if(cell.stage==='ripe')return 'Ripe';
 if(cell.stage==='resting')return 'Finished harvesting';
 if(cell.harvestsUsed>0)return 'Regrowing';
 const p=ctx.growthProgress(cell);return p<.33?'Sprout':p<.66?'Young':'Bud'};
ctx.renderPlantSheet = function renderPlantSheet(){const cell=ctx.plantSheetCell;if(!cell||!cell.crop)return;const c=CROPS[cell.crop];
 // Mystery sprout (PR-183): no name, sprite or identity chips
 // until young; then the name appears here first.
 const mysteryHidden=!!cell.mystery&&cell.stage==='sprout';
 (document.getElementById('plantIcon') as any).innerHTML=iconHTML(mysteryHidden?'sakura_sprout':c.sprite,64);
 (document.getElementById('plantName') as any).textContent=mysteryHidden?'Mystery seed':displayName(cell.crop);
 const bb=ctx.bonusBreakdown(cell),value=ctx.sellValue(cell);
 const remain=Math.max(0,(cell.ripeAt||Date.now())-Date.now());
 const chips: any=[];
 if(cell.stage!=='resting'&&cell.stage!=='ripe'){const when=fmtCountdown(remain,cell.ripeAt);
  chips.push(['sakura_sprout',when==='now'?'Ripe now':'Ripe '+when,0])}
 if(isPerennial(cell.crop)&&cell.stage!=='resting')chips.push(['basket',
  'Harvests '+'\u25cf'.repeat(harvestsLeft(cell))+
  '\u25cb'.repeat(Math.max(0,c.harvests-harvestsLeft(cell)))+
  ' '+harvestsLeft(cell)+' of '+c.harvests+' left',harvestsLeft(cell)>0?1:0]);
 if(!mysteryHidden)chips.push(['coin','Sells '+value+(isPerennial(cell.crop)?' each harvest':'')+(value>c.sell?' \u00b7 bonus price':''),value>c.sell?1:0]);
 if(!mysteryHidden){const o=ctx.marketOffer();if(o&&o.crop===cell.crop)chips.push(['coin',o.kind==='discount'?'Market: seeds cheaper':'Market: sells for more',1])}
 if(!mysteryHidden){const mates=companionNeighbours(cell,ctx.S.cells,CROPS);
  const mateKeys=[...new Set(mates.map((m)=>m.crop as string))];
  const pct=Math.round(COMPANION_BONUS_PER_NEIGHBOUR*Math.min(2,mates.length)*100);
  if(mates.length)chips.push([CROPS[mateKeys[0]].sprite,
   c.name+' + '+mateKeys.map((k)=>CROPS[k].name).join(' + ')+
   ' \u00b7 +'+pct+'% faster \u2713',1]);
  else if((c.companions||[])[0]){const mateKey=c.companions[0];
   chips.push([CROPS[mateKey].sprite,'Likes beside '+CROPS[mateKey].name+
    ' \u00b7 +'+Math.round(COMPANION_BONUS_PER_NEIGHBOUR*100)+'% faster',0])}}
 if(!mysteryHidden)chips.push([ctx.conditionMet(cell)?'flowers':'sakura_sprout',
  COND_SHORT[c.cond]+(ctx.conditionMet(cell)?' \u2713 +15%':''),ctx.conditionMet(cell)?1:0]);
 if(bb.total)chips.push(['coin',bb.parts.length===1
  ?'Bonus \u00b7 '+bb.parts[0][0]+' +'+bb.parts[0][1]+'%'
  :'Bonus +'+bb.total+'%',1]);
 if(c.ph)chips.push(['ajisai',['Blue','Purple','Pink'][Math.floor(seeded(cell.col*3+cell.row*7)*3)%3],0]);
 if((cell.pest||nibbleLevel(cell))&&ctx.sellValue(cell)<ctx.baseSellValue(cell))
  chips.push([cell.pest?ctx.PESTS[cell.pest].sprite:'coin',
   ctx.baseSellValue(cell)+' \u2192 '+ctx.sellValue(cell)+' \u00b7 -'+nibbleCut(cell)+'%',0]);
 if(cell.pest)chips.push([ctx.PESTS[cell.pest].sprite,
  ctx.PESTS[cell.pest].name+' \u00b7 water \u00b7 '+
  ctx.PESTS[cell.pest].fix.charAt(0).toLowerCase()+ctx.PESTS[cell.pest].fix.slice(1),0]);
 if(!mysteryHidden){const attCfg=ctx.attractionForCrop(cell.crop)[0];
 if(attCfg)chips.push(['animal_'+attCfg.kind+'_idle',
  ctx.animalMeterText(attCfg,ctx.animalAttraction(attCfg)),0]);}
 const pestChip=chips.findIndex((ch?: any)=>/water \u00b7/.test(ch[1]));
 if(pestChip>0)chips.unshift(chips.splice(pestChip,1)[0]);
 const shownChips=chips.slice(0,5);
 (document.getElementById('plantChips') as any).innerHTML=shownChips.map((ch?: any)=>
  '<span class="chip'+(ch[2]?' good':'')+(/beside/.test(ch[1])?' companion':'')+'">'+iconHTML(ch[0],20,true)+ch[1]+'</span>').join('');
 {const label=(mysteryHidden?'Mystery seed':displayName(cell.crop))+', '+shownChips.map((ch?: any)=>ch[1]).join(', ');
  const sheetEl=document.getElementById('plantSheet') as any;
  if(sheetEl.getAttribute('aria-label')!==label)sheetEl.setAttribute('aria-label',label)}
 const pill=(document.getElementById('plantStatus') as any);
 if(cell.watered&&cell.stage!=='ripe'){pill.style.display='flex';
  const pillHTML=iconHTML('droplet',18,true)+' Watered \u2713 \u00b7 ripe sooner';
  if(pill.innerHTML!==pillHTML)pill.innerHTML=pillHTML}
 else pill.style.display='none';
 (document.getElementById('growFill') as any).style.width=Math.round(ctx.growthProgress(cell)*100)+'%';
 const steps: any=['Sprout','Young','Bud','Ripe'],
  cur=cell.stage==='resting'?0:cell.harvestsUsed>0&&cell.stage!=='ripe'?2:steps.indexOf(ctx.stageName(cell));
 (document.getElementById('stageSteps') as any).innerHTML=steps.map((x?: any,i?: any)=>
  '<i class="'+(i<=cur?'on':'')+'"></i>').join('')+'<b>'+
  (cell.stage==='resting'?'Finished harvesting':steps[cur])+'</b>';
 (document.getElementById('stageSteps') as any).setAttribute('aria-label','Stage '+ctx.stageName(cell));
 let action: any=null;
 if(cell.pest)action=iconHTML('droplet',24,true)+' Water \u00b7 clears '+ctx.PESTS[cell.pest].name.toLowerCase();
 else if(cell.stage==='resting')action=iconHTML('sakura_sprout',24,true)+' Plant again \u00b7 '+iconHTML('coin',20,true)+' '+ctx.seedCost(cell.crop);
 else if(cell.stage==='ripe')action=iconHTML('basket',24,true)+' Sell \u00b7 '+iconHTML('coin',20,true)+' '+value;
 else if(!cell.watered){const saved=remain-Math.max(3000,remain*.55);
  action=iconHTML('droplet',24,true)+' Water \u00b7 saves '+fmtCountdown(saved).replace(/^in /,'')}
 const btn=(document.getElementById('plantActionBtn') as any);
 btn.style.display=action?'':'none';if(action)btn.innerHTML=action;btn.disabled=false;
 btn.setAttribute('aria-label',cell.pest?'Water, clears '+ctx.PESTS[cell.pest].name.toLowerCase():cell.stage==='resting'?'Plant again for '+ctx.seedCost(cell.crop)+' coins':cell.stage==='ripe'?'Sell for '+value+' coins':'Water, ripe sooner');
 const cureBtn=(document.getElementById('cureBtn') as any),crossBtn=(document.getElementById('crossBtn') as any);
 const chooseBtn=(document.getElementById('chooseSeedBtn') as any);
 const clearBtn=(document.getElementById('clearPlotBtn') as any);
 const typeName=({soil:'soil',pond:'pond',paddy:'paddy',irrigation:'channel'} as any)[cellType(cell)];
 clearBtn.style.display=cell.crop?'':'none';
 clearBtn.classList.toggle('armed',clearBtn.dataset.armed==='1');
 if(clearBtn.dataset.armed!=='1')clearBtn.textContent='Clear '+typeName;
 clearBtn.setAttribute('aria-label','Clear this '+typeName+' plot');
 clearBtn.onclick=()=>{
  if(clearBtn.dataset.armed!=='1'){clearBtn.dataset.armed='1';clearBtn.classList.add('armed');
   clearBtn.textContent='Clear plot? Tap again';
   setTimeout(()=>{delete clearBtn.dataset.armed;
    if(ctx.plantSheetCell===cell)ctx.renderPlantSheet()},4000);return}
  delete clearBtn.dataset.armed;ctx.clearPlot(cell)};
 chooseBtn.style.display=cell.stage==='resting'?'':'none';
 chooseBtn.innerHTML=iconHTML('sakura_sprout',22,true)+' Choose another seed';
 chooseBtn.setAttribute('aria-label','Choose another seed for this plot');
 chooseBtn.onclick=()=>{const ci=ctx.S.cells.indexOf(cell);
  ctx.picker._preset={group:'foryou',filter:'unlocked',detail:null,
   title:'Choose a seed',
   msg:'Finished harvesting. Pick a seed for this plot. Plant replaces the finished crop.'};
  ctx.showPicker(ci)};
 const canCure=cell.stage==='ripe'&&c.cure&&!(cell.ripeSince&&Date.now()-cell.ripeSince>realGrowMs(c)*.5);
 const crossMate=cell.stage==='ripe'&&ctx.neighbours(cell).find((x?: any)=>x.stage==='ripe'&&x.crop&&x.crop!==cell.crop&&((CROPS[x.crop].family==='flower'&&c.family==='flower')||[cell.crop,x.crop].sort().join('+')==='ajisai+ichigo'));
 cureBtn.style.display=canCure?'':'none';
 cureBtn.innerHTML=iconHTML('kabocha',22,true)+(cell.cureIntent?' Curing':' Cure \u00b7 ~'+Math.round(value*1.2));
 cureBtn.setAttribute('aria-label','Leave to cure, about '+Math.round(value*1.2)+' coins');
 crossBtn.style.display=crossMate?'':'none';
 crossBtn.innerHTML=crossMate?iconHTML('flowers',22,true)+(cell.crossAt?' Bee visiting':' Bee \u00b7 '+CROPS[crossMate.crop as string].name):'';
 if(crossMate)crossBtn.setAttribute('aria-label','Leave for bee, cross with '+CROPS[crossMate.crop as string].name)};
ctx.showPlant = function showPlant(cell?: any){ctx.plantSheetCell=cell;ctx.renderPlantSheet();ctx.openSheet('plantSheet');
 if(window.__plantTimer)clearInterval(window.__plantTimer);
 window.__plantTimer=setInterval(()=>{const sheet=document.getElementById('plantSheet') as any;
   if(!sheet.classList.contains('open')){
    clearInterval(window.__plantTimer);window.__plantTimer=null;return}
   // Live countdown without rebuilding buttons under the player's
   // finger or focus (PR-067): while focus is inside, only the
   // growth bar moves; the next blur tick re-renders in full.
   if(sheet.contains(document.activeElement)&&document.activeElement!==document.body){
    const cell=ctx.plantSheetCell;
    if(cell)(document.getElementById('growFill') as any).style.width=
     Math.round(ctx.growthProgress(cell)*100)+'%';return}
   ctx.renderPlantSheet()},1000)};
ctx.clearPlot = function clearPlot(cell?: any){
 const ci=ctx.S.cells.indexOf(cell);if(ci<0||!cell.crop)return;
 try{ctx.saveRepository.writeSlotVerified('bloom-clear-undo',
  JSON.stringify({gardenId:ctx.activeGardenId,col:cell.col,row:cell.row,at:Date.now(),index:ci,cell:JSON.parse(JSON.stringify(cell))}))}catch(e: any){console.error('[bloom] clear undo slot failed',e)}
 const type=cellType(cell);
 ctx.S.cells[ci]={col:cell.col,row:cell.row,crop:null,stage:'empty',type,prevCrop:cell.crop};
 ctx.selected=ci;ctx.save();ctx.syncModeUI();ctx.syncUndoClearBtn();ctx.closeSheets();
 ctx.setBoyMode('sow',true);ctx.hint(ctx.sowHintText());ctx.draw();
 ctx.toast('Plot cleared. Undo in Menu.','soil_a');ctx.buzz(14);
 track('clear_plot',{type})};
ctx.syncUndoClearBtn = function syncUndoClearBtn(){const b=(document.getElementById('undoClearBtn') as any);if(!b)return;
 let has=false;try{has=!!ctx.saveRepository.readSlot('bloom-clear-undo')}catch(e: any){}
 b.style.display=has?'flex':'none'};
ctx.undoClear = function undoClear(){
 let raw: any=null;try{raw=JSON.parse(ctx.saveRepository.readSlot('bloom-clear-undo')||'null')}catch(e: any){}
 if(!raw||!raw.cell||raw.gardenId!==ctx.activeGardenId||Date.now()-(raw.at||0)>86400000){try{ctx.saveRepository.removeSlot('bloom-clear-undo')}catch(e: any){}ctx.syncUndoClearBtn();return}
 const cur=ctx.S.cells.find((c?: any)=>c.col===raw.col&&c.row===raw.row);const idx=cur?ctx.S.cells.indexOf(cur):-1;
 if(!cur||cur.crop){ctx.toast('That plot is planted now','sakura_sprout');return}
 ctx.S.cells[idx]=raw.cell;
 try{ctx.saveRepository.removeSlot('bloom-clear-undo')}catch(e: any){}
 ctx.save();ctx.syncModeUI();ctx.syncUndoClearBtn();ctx.closeSheets();ctx.draw();
 ctx.toast(CROPS[raw.cell.crop].name+' is back','sakura_sprout');
 track('clear_plot_undo',{})};
ctx.waterCell = function waterCell(...a: any[]){return ctx.withSaveBatch(()=>ctx.waterCellInner(...a))};
// Single water (incl. pest wash) defers its mutation to boy tool
// contact; bulk water (bulkBoy) is instant, see ui/modeHud.ts.
ctx.waterCellInner = function waterCellInner(cell?: any,silent?: any,atContact?: any){
 if(!cell||(!cell.pest&&(!cell.crop||cell.stage==='ripe'||cell.stage==='resting'||cell.watered)))return false;
 if(!ctx.bulkBoy&&!atContact){ctx.pluck(740);ctx.buzz(8);
  const pestKind=cell.pest||null,cropKey=cell.crop;
  ctx.boyVisit(cell,'water',cropKey,{
   validate:()=>pestKind?cell.pest===pestKind
    :!!cell.crop&&cell.crop===cropKey&&cell.stage!=='ripe'
     &&cell.stage!=='resting'&&!cell.watered,
   onContact:()=>ctx.waterCellInner(cell,silent,true),
   onDrop:(reason?: string)=>{if(reason==='queue-full'
     ||reason==='destroyed')ctx.waterCellInner(cell,silent,true);
    else if(reason==='invalid'&&cell.stage==='ripe'&&cell.crop===cropKey){
     ctx.hint(CROPS[cropKey].name+' ripe \u00b7 tap to harvest');
     if(!silent)ctx.toast('Ripe already \u00b7 harvest it','basket');
     ctx.syncModeUI();ctx.draw()}}});
  return true}
 if(cell.pest){ctx.clearPest(cell,'water');if(!ctx.bulkBoy){ctx.toast('Recovered','droplet');ctx.save();ctx.draw()}return true}
 cell.watered=true;cell.wateredAt=Date.now();
 cell.ripeAt=Date.now()+Math.max(3000,(cell.ripeAt-Date.now())*.55);
 if(!ctx.bulkBoy){const p=cellCentre(cell);ctx.burst(p[0],p[1]-20,0x7ec8e3,9,false);
  if(!silent)ctx.actionToast('watered',1,0,(cell.mystery&&cell.stage==='sprout'?'Mystery seed':CROPS[cell.crop].name)+' watered');
  ctx.save();ctx.syncModeUI();ctx.draw()}return true};
}

export function initPlantSheet(ctx: BloomContext): BloomModule {
ctx.plantSheetCell = null;
(document.getElementById('undoClearBtn') as any).onclick=ctx.undoClear;
(document.getElementById('plantActionBtn') as any).onclick=()=>{const cell=ctx.plantSheetCell;if(!cell)return;
 ctx.closeSheets();
 if(cell.pest){ctx.waterCell(cell);ctx.showPlant(cell)}
 else if(cell.stage==='resting'){ctx.plant(cell,cell.crop)}
 else if(cell.stage==='ripe'){const p=cellCentre(cell),sp=ctx.toScreen(p[0],p[1]);ctx.sell(cell,sp[0],sp[1])}
 else if(cell.ripeAt&&!cell.watered){if(ctx.waterCell(cell))ctx.showPlant(cell)}};
  return { destroy: () => ctx.destroyListeners("ui/plantSheet") };
}
