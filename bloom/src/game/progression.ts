// Habitat conditions, plant milestones, levels, discovery cards.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type {
  BloomContext, BloomModule, DiscoveryCard, SeedCardElement,
} from "../app/index";
import type { Cell, CropDef, SaveState } from "../types";
import { iconHTML } from "../assets";
import { CROPS, isPerennial, harvestsLeft, groupOf } from "../plants/index";
import { sanitizeGardenName, LEVEL_TIERS, SPECIAL_LAND, cellType, gardenTierForPlots } from "../state/index";
import { nextMilestoneFor } from "../state/index";
import { ANIMALS } from "../characters/catalog";
import {
  growMsFor, devFastActive, harmonyFor,
  track,
} from "../systems/index";

export function registerProgression(ctx: BloomContext): void {
ctx.regrowMs = function regrowMs(cell: Cell){const c=CROPS[cell.crop as string];
 if(!c)return 0;
 return growMsFor(c,(c.regrowFrac||1)*ctx.harmonyForCell(cell,cell.crop as string).factor,devFastActive())};
ctx.migrateHarvests = function migrateHarvests(){ctx.S.cells.forEach((c)=>{if(!c.crop)return;
 // Counters are an invariant (PR-024): left clamped to 0..total and
 // used always total-left, whatever a legacy/corrupt save carried.
 if(isPerennial(c.crop as string)){const total=CROPS[c.crop as string].harvests as number;
  c.harvestsLeft=harvestsLeft(c);c.harvestsUsed=total-c.harvestsLeft}
 else{delete c.harvestsLeft;delete c.harvestsUsed}})};
ctx.harvestCell = function harvestCell(cell: Cell){const k=cell.crop as string;
 delete cell.mystery; // PR-183: revealed by ripe/harvest
 delete cell.watered;delete cell.wateredAt;delete cell.morningFine;delete cell.ripeSince;
 delete cell.cureIntent;delete cell.crossAt;delete cell.crossDone;delete cell.compBonus;
 if(!isPerennial(k)){cell.prevCrop=k;cell.crop=null;cell.stage='empty';delete cell.ripeAt;delete cell.variant;
  delete cell.harvestsLeft;delete cell.harvestsUsed;return 'annual'}
 cell.harvestsLeft=Math.max(0,harvestsLeft(cell)-1);
 cell.harvestsUsed=(CROPS[k].harvests as number)-cell.harvestsLeft;
 if(cell.harvestsLeft<=0){cell.stage='resting';delete cell.ripeAt;return 'resting'}
 cell.stage='young';cell.plantedAt=Date.now();cell.ripeAt=Date.now()+ctx.regrowMs(cell);
 return 'regrowing'};
ctx.conditionMetFor = function conditionMetFor(cell: Cell,key: string | null | undefined){const c=CROPS[(key||cell.crop) as string];if(!c||!cell)return false;const nb=ctx.neighbours(cell);
 switch(c.cond){
  // Copy promises diverse FLOWER neighbours (PR-023 honest claims).
  case 'pollinator':return new Set(nb.filter((x)=>x.crop&&CROPS[x.crop]?.family==='flower').map((x)=>x.crop)).size>=2;
  case 'season':return (key||cell.crop)===ctx.featuredCrop()||['spring','summer','autumn','winter'].indexOf(ctx.seasonNow())===([...Object.keys(CROPS)].indexOf((key||cell.crop) as string)%4);
  case 'shade':return nb.some((x)=>x.crop&&CROPS[x.crop]?.tall);
  case 'moist':return ctx.adjacentWater(cell);
  case 'sun':return !nb.some((x)=>x.crop&&CROPS[x.crop]?.tall);
  case 'spacing':return !nb.some((x)=>x.crop===(key||cell.crop));
  case 'nitrogen':return (c.nitrogen||nb.some((x)=>x.crop&&CROPS[x.crop]?.nitrogen)) as boolean;
  case 'companion':return nb.some((x)=>x.crop&&CROPS[x.crop]&&CROPS[x.crop].family!==c.family);
  // Rotation tests what the copy claims: a different crop grew here
  // before (prevCrop, set at harvest), not today's neighbours.
  case 'rotation':{const prev=cell.prevCrop&&CROPS[cell.prevCrop as string];
   return !!prev&&(prev as CropDef).family!==c.family}
  // Soil chemistry shifts colour only; it never pays a bonus.
  case 'soilchem':return false;
  default:return false}};
ctx.conditionMet = function conditionMet(cell: Cell){return ctx.conditionMetFor(cell,cell.crop)};
ctx.habitatFactor = function habitatFactor(cell: Cell,key?: string | null){const c=CROPS[(key||cell.crop) as string];
 if(!c||!ctx.SOFT_COND.includes(c.cond))return 1;
 // Bonus only (2026-12-30): a plain tile grows at baseline, never
 // slower. Harmony preview and sim share systems/harmony.
 return ctx.conditionMetFor(cell,key||cell.crop)?1/1.1:1};
ctx.harmonyForCell = function harmonyForCell(cell: Cell,key: string){
 const c=CROPS[key];
 return harmonyFor({cell,cropKey:key,cells:ctx.S.cells,catalogue:CROPS,
  decor:ctx.decorList().map(([name,x,y])=>({name,x,y})),
  habitatMet:!!c&&ctx.SOFT_COND.includes(c.cond)
   ?ctx.conditionMetFor(cell,key):undefined})};
ctx.predecessors = function predecessors(k: string){if(ctx.PRED_CACHE[k])return ctx.PRED_CACHE[k];
 const c=CROPS[k];if(!c||c.unlock<12)return ctx.PRED_CACHE[k]=[];
 const pool=Object.keys(CROPS).filter((x)=>x!==k&&!CROPS[x].special&&CROPS[x].unlock<c.unlock
  &&(!CROPS[x].needs||CROPS[x].needs===c.needs));
 const same=pool.filter((x)=>groupOf(x)===groupOf(k)).sort((a,b)=>CROPS[b].unlock-CROPS[a].unlock);
 const near=pool.filter((x)=>groupOf(x)!==groupOf(k))
  .sort((a,b)=>((CROPS[b].unlock-(CROPS[b].extra?8:0))-(CROPS[a].unlock-(CROPS[a].extra?8:0))));
 return ctx.PRED_CACHE[k]=[...new Set([...same,...near])].slice(0,3)};
ctx.grownSet = function grownSet(){const a=ctx.S.grownEver||[];
 if(a!==ctx._grownRef||a.length!==ctx._grownLen){ctx._grownRef=a;ctx._grownLen=a.length;ctx._grownCache=new Set(a)}
 return ctx._grownCache as Set<string>};
ctx.milestoneMet = function milestoneMet(k: string){const c=CROPS[k];if(!c||c.unlock<12)return true;
 if(ctx.S.grandfathered&&ctx.S.grandfathered.includes(k))return true;
 const g=ctx.grownSet();
 if(g.size>=Math.ceil(c.unlock*.6))return true; // cheap escape first
 const pred=ctx.predecessors(k);
 return pred.filter((x)=>g.has(x)).length>=Math.min(2,pred.length)};
ctx.isUnlocked = function isUnlocked(k: string){const c=CROPS[k];if(!c)return false;
 const key=ctx.S.cells.length+'|'+(ctx.S.grownEver||[]).length+'|'+(ctx.S.grandfathered||[]).length;
 if(key!==ctx._unlockKey){ctx._unlockKey=key;ctx._unlockCache={}}
 if(k in ctx._unlockCache)return ctx._unlockCache[k];
 return ctx._unlockCache[k]=ctx.S.cells.length>=c.unlock&&ctx.milestoneMet(k)};
ctx.unlockReason = function unlockReason(k: string){const c=CROPS[k];if(!c)return 'Unknown seed';
 if(ctx.S.cells.length<c.unlock)return c.name+' \u00b7 '+c.unlock+' plots';
 const g=ctx.grownSet(),missing=ctx.predecessors(k).filter((x)=>!g.has(x));
 return 'Grow '+missing.slice(0,2).map((x)=>CROPS[x].name).join(' + ')};
ctx.migrateMilestones = function migrateMilestones(){if(ctx.S.milestoneV1)return;ctx.S.milestoneV1=1;
 ctx.S.grandfathered=Object.keys(CROPS).filter((k)=>!CROPS[k].special&&ctx.S.cells.length>=CROPS[k].unlock)};
ctx.gardenTier = function gardenTier(){return gardenTierForPlots(ctx.S.cells.length)};
ctx.levelSeals = function levelSeals(){const lv=ctx.gardenTier(),next=LEVEL_TIERS[lv]||100;
 const habitats=new Set(ctx.S.cells.map((c)=>cellType(c)).filter((t)=>t!=='soil')).size;
 const animals=Object.values(ctx.S.animalFriends||{}).filter((a)=>a&&a.met).length;
 return{lv,next,plots:ctx.S.cells.length,distinct:ctx.grownSet().size,habitats,animals,
  seals:[ctx.S.cells.length>=next,ctx.grownSet().size>=Math.ceil(next*.6),habitats>=Math.min(3,lv),animals>=Math.min(6,lv)]}};
ctx.nextPlantMilestone = function nextPlantMilestone(){return Object.keys(CROPS).filter((k)=>!CROPS[k].special&&!ctx.isUnlocked(k))
 .sort((a,b)=>CROPS[a].unlock-CROPS[b].unlock)[0]||null};
ctx.gardenLevel = function gardenLevel(){return ctx.S.cells.length};
ctx.nextUnlock = function nextUnlock(){return ctx.UNLOCKS.find(([,c])=>ctx.S.cells.length<c.unlock)};
ctx.nextMilestone = function nextMilestone(){return nextMilestoneFor(ctx.S.cells.length)};
ctx.showDiscovery = function showDiscovery(m: DiscoveryCard){track('discovery',{title:String(m.title||'').slice(0,40),major:!!m.major});
 const el=(document.getElementById('discovery') as HTMLElement);if(!el||!m)return;
 m.at=Date.now();
 if(!ctx.discoveryQueue.some((q)=>q.title===m.title))ctx.discoveryQueue.push(m);
 if(ctx.discoveryQueue.length>3)ctx.discoveryQueue.splice(0,ctx.discoveryQueue.length-3);
 if(el.classList.contains('show'))return;
 const render=()=>{if(document.body.classList.contains('picker-open')){setTimeout(render,900);return}let cur=ctx.discoveryQueue.shift();
  while(cur&&!cur.major&&((cur.at&&Date.now()-cur.at>30000)||
   (cur.animal&&ctx.animalAttraction(ANIMALS.find((a)=>a.kind===(cur as DiscoveryCard).animal) as (typeof ANIMALS)[number]).state!=='staying')))
   cur=ctx.discoveryQueue.shift();
  if(!cur){el.classList.remove('show');el.innerHTML='';return}
  const predIcons=cur.crop&&!ctx.isUnlocked(cur.crop)?ctx.predecessors(cur.crop as string).map((x)=>'<span style="display:inline-block;vertical-align:-6px;'+(ctx.grownSet().has(x)?'':'filter:grayscale(1);opacity:.45')+'">'+iconHTML(CROPS[x].sprite,30)+'</span>'+(ctx.grownSet().has(x)?'\u2713':'')).join(' '):'';
  el.innerHTML='<div class="dIcon">'+iconHTML(cur.icon,54)+'</div><div style="flex:1"><b>'+cur.title+'</b><p>'+cur.body+(predIcons?'<br>'+predIcons:'')+'</p></div>'+
   (cur.crop?'<button class="dBtn">'+(ctx.isUnlocked(cur.crop)?'Plant':'See unlock')+'</button>':'<button class="dBtn">Nice</button>');
  el.classList.add('show');ctx.pluck(cur.major?1047:880);ctx.buzz(cur.major?36:18);
  (el.querySelector('.dBtn') as HTMLElement).onclick=(ev: MouseEvent)=>{ev.stopPropagation();ev.preventDefault();
   ctx.suppressTapUntil=Date.now()+450;clearTimeout(ctx.discoveryTimer as ReturnType<typeof setTimeout>);
   if(cur.crop&&ctx.isUnlocked(cur.crop)){ctx.armedSeed=cur.crop;ctx.setCurrentSeed(cur.crop);ctx.setBoyMode('sow',true);ctx.syncArmed();ctx.hint(ctx.sowHintText());ctx.syncArmed()}
   else if(cur.crop){ctx.showPicker(null);
    const card=(document.querySelector('#picker .seedCard[data-key="'+cur.crop+'"]') as SeedCardElement | null);
    if(card)card._showDetail()}
   render()};
  clearTimeout(ctx.discoveryTimer as ReturnType<typeof setTimeout>);ctx.discoveryTimer=setTimeout(render,cur.major?5200:3600)};
 render()};
ctx.nextLandType = function nextLandType(){return SPECIAL_LAND[ctx.S.cells.length+1]||'soil'};
ctx.cellIndex = function cellIndex(){if(ctx._cellIdxFor!==ctx.S.cells||ctx._cellIdxLen!==ctx.S.cells.length){
  ctx._cellIdx=new Map(ctx.S.cells.map((c,i): [string, number]=>[c.col+','+c.row,i]));
  ctx._cellIdxFor=ctx.S.cells;ctx._cellIdxLen=ctx.S.cells.length}return ctx._cellIdx as Map<string, number>};
ctx.cellAtCoord = function cellAtCoord(col: number,row: number){const i=ctx.cellIndex().get(col+','+row);
 return i===undefined?null:ctx.S.cells[i]};
ctx.neighbours = function neighbours(cell: { col: number; row: number }){return([[1,0],[-1,0],[0,1],[0,-1]] as [number, number][])
 .map(([dc,dr])=>ctx.cellAtCoord(cell.col+dc,cell.row+dr)).filter((c): c is Cell=>c!==null)};
ctx.adjacentWater = function adjacentWater(cell: { col: number; row: number }){return ctx.neighbours(cell)
 .some((c)=>['pond','paddy','irrigation'].includes(cellType(c)))};
ctx.isIrrigated = function isIrrigated(cell: { col: number; row: number }){return ctx.S.cells.length>=50||ctx.adjacentWater(cell)};
ctx.canPlant = function canPlant(cell: { col: number; row: number; crop?: string | null; type?: Cell["type"] } | null | undefined,key: string | null | undefined){const c=CROPS[key as string];
 if(!c||!cell)return{ok:false,reason:'Unknown seed'};
 // A keepsake seed plants even while its parent is locked
 // (PR-181); it never unlocks the catalogue entry.
 if(!ctx.isUnlocked(key as string)&&!((ctx.S.keepsakeSeeds?.[key as string]||0)>0))
  return{ok:false,locked:true,reason:ctx.unlockReason(key as string)};
 if(c.needs==='pond')return cellType(cell)==='pond'?{ok:true}:{ok:false,reason:c.name+' needs pond'};
 if(c.needs==='paddy')return cellType(cell)==='paddy'?{ok:true}:{ok:false,reason:c.name+' needs a rice paddy'};
 if(c.needs==='irrigation')return(cellType(cell)==='soil'&&ctx.isIrrigated(cell))?{ok:true}:{ok:false,reason:c.name+' needs soil by a channel'};
 return cellType(cell)==='soil'?{ok:true}:{ok:false,reason:c.name+' needs soil'}};
ctx.cropKeysForSheet = function cropKeysForSheet(){return Object.keys(CROPS).filter((k)=>!CROPS[k].special)
 .sort((a,b)=>CROPS[a].unlock-CROPS[b].unlock||CROPS[a].cost-CROPS[b].cost)};
ctx.grownInGroup = function grownInGroup(g: string){const grown=new Set(ctx.S.grownEver||[]);
 return ctx.cropKeysForSheet().filter((k)=>groupOf(k)===g&&grown.has(k)).length};
ctx.seasonNow = function seasonNow(){if(typeof ctx.S!=='undefined'&&ctx.S&&ctx.S.seasonPreview)return ctx.S.seasonPreview;
 const m=new Date().getMonth()+1;
 return m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter'};
ctx.featuredCrop = function featuredCrop(){const f=({spring:'ajisai',summer:'ichigo',autumn:'momiji',winter:'kabocha'} as Record<string, string>)[ctx.seasonNow()];
 return(typeof ctx.S!=='undefined'&&ctx.S&&ctx.isUnlocked(f))?f:'ichigo'};
ctx.gardenName = function gardenName(state?: SaveState){return sanitizeGardenName(((state||ctx.S||{}) as SaveState).gardenName)};
}

export function initProgression(ctx: BloomContext): BloomModule {
ctx.SOFT_COND = ['shade','sun','moist','spacing'];
ctx.PRED_CACHE = {};
ctx._grownRef = null;
ctx._grownLen = -1;
ctx._grownCache = null;
ctx._unlockKey = '';
ctx._unlockCache = {};
ctx.UNLOCKS = Object.entries(CROPS).filter(([,c])=>c.unlock>0).sort((a,b)=>a[1].unlock-b[1].unlock);
ctx.discoveryQueue = [];
ctx.discoveryTimer = null;
ctx._cellIdx = null;
ctx._cellIdxFor = null;
ctx._cellIdxLen = -1;
ctx.FEATURED = 'ichigo';
  return { destroy: () => ctx.destroyListeners("game/progression") };
}
