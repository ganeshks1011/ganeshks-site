// Pest arrival/nibble/cure state and warning drawing.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: any = cellCentre__raw;
import { PIXI as PIXI__raw } from "../garden/pixi";
const PIXI: any = PIXI__raw;
import { CROPS as CROPS__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
import { PEST_DEFS as PEST_DEFS__raw, PEST_GAIT as PEST_GAIT__raw, isPestKind as isPestKind__raw, nibbleLevel as nibbleLevel__raw, pestHash as pestHash__raw, pestWindow as pestWindow__raw, dogDetersPest as dogDetersPest__raw } from "./pests";
import { MAX_GROW_MS as MAX_GROW_MS__raw } from "./growth";
const PEST_DEFS: any = PEST_DEFS__raw;
const PEST_GAIT: any = PEST_GAIT__raw;
const isPestKind: any = isPestKind__raw;
const nibbleLevel: any = nibbleLevel__raw;
const pestHash: any = pestHash__raw;
const pestWindow: any = pestWindow__raw;
const dogDetersPest: any = dogDetersPest__raw;
const MAX_GROW_MS: any = MAX_GROW_MS__raw;
import { ANIMALS as ANIMALS__raw } from "../characters/catalog";
const ANIMALS: any = ANIMALS__raw;
import { createPestWarning as createPestWarning__raw } from "../garden/components/Indicator";
const createPestWarning: any = createPestWarning__raw;
import { track as track__raw } from "./analytics";
const track: any = track__raw;

export function registerPestController(ctx: BloomContext): void {
ctx.animalPresent = function animalPresent(kind?: any){const cfg=ANIMALS.find((a?: any)=>a.kind===kind);
 return cfg?ctx.animalAttraction(cfg).present:false};
ctx.herbCount = function herbCount(){return ctx.S.cells.filter((c?: any)=>c.crop&&CROPS[c.crop]?.family==='herb').length};
ctx.pestFor = function pestFor(cell?: any){return isPestKind(cell?.pest)?cell.pest:null};
ctx.clearPest = function clearPest(cell?: any,why?: any){if(!cell?.pest)return false;const kind=cell.pest;
 if(!isPestKind(kind)){delete cell.pest;delete cell.pestSince;return false}
 delete cell.pest;delete cell.pestSince;
 // fix before harvest restores: scare = half back, water/deterrent = all back
 cell.nibble=why==='scare'?Math.floor(nibbleLevel(cell)/2):0;
 cell.nibbled=cell.nibble>0;
 track('pest_cleared',{pest:kind,how:why||'scare'});return true};
ctx.updatePests = function updatePests(now?: any){now=now||Date.now();
 // deterrents clear existing pests gently
 ctx.S.cells.forEach((cell?: any)=>{if(!cell.pest)return;
  // Unknown pest kind in a save: drop the pest, keep the nibble
  // level, never crash the garden (PR-041).
  if(!isPestKind(cell.pest)){delete cell.pest;delete cell.pestSince;return}
  if(ctx.PESTS[cell.pest].deter(cell,now)){ctx.clearPest(cell,'deterrent');return}
  // nibble deepens slowly: +1 level per 2h, cap 3 (30% off max)
  cell.nibble=Math.min(3,1+Math.floor((now-(cell.pestSince||now))/(2*3600e3)));
  cell.nibbled=cell.nibble>0});
 const active=ctx.S.cells.filter((c?: any)=>c.pest).length;if(active>=2)return active;
 const win=pestWindow(now);
 for(const cell of ctx.S.cells){
  if(ctx.S.cells.filter((c?: any)=>c.pest).length>=2)break;
  if(!cell.crop||cell.pest||cell.stage==='resting')continue;
  for(const kind in ctx.PESTS){const P=ctx.PESTS[kind];
   if(!P.test(cell)||P.deter(cell,now))continue;
   const h=pestHash('pest-'+win+'-'+cell.col+','+cell.row+'-'+kind);
   if(h%100<14){cell.pest=kind;cell.pestSince=now;cell.nibbled=true;cell.nibble=1;
    if(cell.stage!=='ripe'&&cell.ripeAt){cell.ripeAt+=Math.round((cell.ripeAt-now)*.1);if(cell.plantedAt)cell.ripeAt=Math.min(cell.ripeAt,cell.plantedAt+MAX_GROW_MS)}
    track('pest_arrived',{pest:kind,crop:cell.crop});
    ctx.toast(P.name+' \u00b7 tap crop',P.sprite);ctx.save();break}}}
 return ctx.S.cells.filter((c?: any)=>c.pest).length};
ctx.scarePest = function scarePest(cell?: any){if(!cell?.pest||!isPestKind(cell.pest))return false;const kind=cell.pest;
 const apply=()=>{if(cell.pest!==kind)return;ctx.clearPest(cell,'scare');
  ctx.toast(ctx.PESTS[kind].name+' scared','gardener');ctx.save();ctx.draw()};
 ctx.boyVisit(cell,'harvest',cell.crop,{
  validate:()=>cell.pest===kind,onContact:apply,
  onDrop:(reason?: string)=>{if(reason==='queue-full'
   ||reason==='destroyed')apply()}});
 return true};
ctx.drawPests = function drawPests(g?: any,now?: any){
 if(!ctx.L.pestSprites)ctx.L.pestSprites={};
 const seen: any=new Set();
 ctx.S.cells.forEach((cell?: any)=>{if(!cell.pest||!isPestKind(cell.pest))return;const key=cell.col+','+cell.row;seen.add(key);
  const P=ctx.PESTS[cell.pest],name=P.sprite;if(!ctx.TEX[name])return;
  let sp=ctx.L.pestSprites[key];
  if(!sp){sp=new PIXI.Sprite(ctx.TEX[name]);sp.anchor.set(.5,1);ctx.L.pestSprites[key]=sp;ctx.L.animals.addChild(sp)}
  if(sp.texture!==ctx.TEX[name])sp.texture=ctx.TEX[name];
  const c=cellCentre(cell),z=ctx.S.cam.z;
  const pg=PEST_GAIT[cell.pest]||PEST_GAIT.rodent;const bob=Math.abs(Math.sin(now*pg.rate+cell.col))*pg.bob*z;
  const[spx,spy]=ctx.toScreen(c[0]+34,c[1]+6);
  const w=(cell.pest==='boar'?52:cell.pest==='aphid'?34:42)*z;
  sp.visible=true;sp.scale.set(-w/ctx.TEX[name].width,w/ctx.TEX[name].height);
  sp.position.set(spx,spy-bob);
  // warning badge
  g.circle(spx,spy-w*.95,9*z).fill({color:0xe9b842,alpha:.95});
  g.circle(spx,spy-w*.95,9*z).stroke({width:2*z,color:0x1f150f,alpha:.9});
  if(!ctx.L.pestWarnings)ctx.L.pestWarnings={};
  let warn=ctx.L.pestWarnings[key];
  if(!warn){warn=createPestWarning(1);ctx.L.pestWarnings[key]=warn;ctx.L.animals.addChild(warn)}
  warn.visible=true;warn.scale.set(z);warn.position.set(spx,spy-w*.95);
  // yield pips: filled = remaining, hollow = nibbled away
  const lvl=nibbleLevel(cell);
  for(let i=0;i<3;i++){const px=spx+(i-1)*13*z,py=spy+10*z;
   if(i<3-lvl)g.circle(px,py,4.5*z).fill({color:0xe9b842,alpha:.95});
   else g.circle(px,py,4.5*z).stroke({width:2*z,color:0xe9b842,alpha:.9})}});
 for(const k in ctx.L.pestSprites)if(!seen.has(k))ctx.L.pestSprites[k].visible=false;
 if(ctx.L.pestWarnings)for(const k in ctx.L.pestWarnings)if(!seen.has(k))ctx.L.pestWarnings[k].visible=false;
 // ladybug helper when herbs present, scarecrow from 25 plots
 const helpers: any=[];
 if(ctx.herbCount()>=2)helpers.push('ladybug');
 if(ctx.S.cells.length>=25)helpers.push('scarecrow');
 helpers.forEach((name?: any,i?: any)=>{if(!ctx.TEX[name])return;const key='helper-'+name;seen.add(key);
  let sp=ctx.L.pestSprites[key];
  if(!sp){sp=new PIXI.Sprite(ctx.TEX[name]);sp.anchor.set(.5,1);ctx.L.pestSprites[key]=sp;ctx.L.animals.addChild(sp)}
  const b=ctx.gardenBounds();
  const base=name==='scarecrow'?{x:b.maxX+64,y:b.minY+30}
   :{x:(b.minX+b.maxX)/2+Math.cos(now/2400)*120,y:b.minY-26+Math.sin(now/1800)*16};
  const pos=ctx.resolveAnimalPos({kind:name},base,b,ctx.decorList());
  const[spx,spy]=ctx.toScreen(pos.x,pos.y);const w=(name==='scarecrow'?46:26)*ctx.S.cam.z;
  sp.visible=true;sp.scale.set(w/ctx.TEX[name].width,w/ctx.TEX[name].height);sp.position.set(spx,spy)})};
}

export function initPestController(ctx: BloomContext): BloomModule {
ctx.PESTS = {
 rodent:{...PEST_DEFS.rodent,test:(c?: any)=>['fruit','root'].includes(CROPS[c.crop]?.family)||['kabocha','satsumaimo'].includes(c.crop),
  deter:(cell?: any,now?: any)=>ctx.animalPresent('cat')||(ctx.animalPresent('dog')&&dogDetersPest('rodent',cell.col,cell.row,pestWindow(now||Date.now())))},
 aphid:{...PEST_DEFS.aphid,test:(c?: any)=>['leafy','herb','flower'].includes(CROPS[c.crop]?.family),
  deter:(cell?: any)=>ctx.neighbours(cell).some((x?: any)=>x.crop&&CROPS[x.crop]?.family==='herb')||ctx.herbCount()>=2},
 bird:{...PEST_DEFS.bird,test:(c?: any)=>c.stage==='ripe'&&['fruit','seed'].includes(CROPS[c.crop]?.family),
  deter:()=>ctx.animalPresent('deer')||ctx.S.cells.length>=25},
 snail:{...PEST_DEFS.snail,test:(c?: any)=>ctx.adjacentWater(c)&&['leafy','herb'].includes(CROPS[c.crop]?.family),
  deter:()=>ctx.animalPresent('frog')},
 boar:{...PEST_DEFS.boar,test:(c?: any)=>['kabocha','satsumaimo','jagaimo','daikon','gobou'].includes(c.crop),
  deter:(cell?: any,now?: any)=>ctx.animalPresent('tanuki')||ctx.S.cells.length>=18||(ctx.animalPresent('dog')&&dogDetersPest('boar',cell.col,cell.row,pestWindow(now||Date.now())))}};
ctx.idleStart(()=>setInterval(()=>{if(!document.hidden)ctx.updatePests()},60000));
  return { destroy: () => ctx.destroyListeners("systems/pestController") };
}
