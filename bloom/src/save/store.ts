// Save load/migration, multiple-gardens store, persistence.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { FRONTIER as FRONTIER__raw, MAX_GARDEN_NAME as MAX_GARDEN_NAME__raw, sanitizeGardenName as sanitizeGardenName__raw, freshState as freshState__raw } from "../state/land";
const FRONTIER: any = FRONTIER__raw;
const MAX_GARDEN_NAME: any = MAX_GARDEN_NAME__raw;
const sanitizeGardenName: any = sanitizeGardenName__raw;
const freshState: any = freshState__raw;
import { track as track__raw } from "../systems/analytics";
const track: any = track__raw;

export function registerSaveStore(ctx: BloomContext): void {
ctx.newGardenId = function newGardenId(){return 'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)};
ctx.cloneState = function cloneState(st?: any){return JSON.parse(JSON.stringify(st))};
ctx.gardenEntry = function gardenEntry(g?: any){const hit=ctx.gardenJson.get(g.id);
 if(hit&&hit.updatedAt===g.updatedAt)return hit.json;
 const json=JSON.stringify(g);ctx.gardenJson.set(g.id,{updatedAt:g.updatedAt,json});return json};
ctx.persistGardens = function persistGardens(){try{localStorage.setItem(ctx.GARDENS_KEY,
 '{"activeId":'+JSON.stringify(ctx.gardenStore.activeId)+',"gardens":['+
 ctx.gardenStore.gardens.map(ctx.gardenEntry).join(',')+']}')}catch(e: any){}};
ctx.activeGarden = function activeGarden(){return ctx.gardenStore?ctx.gardenStore.gardens.find((g?: any)=>g.id===ctx.activeGardenId):null};
ctx.normalizeState = function normalizeState(st?: any){st.gardenName=sanitizeGardenName(st.gardenName);
 if(!st.goal||typeof st.goal!=='object')st.goal={sold:0,bought:0,planted:0,done:false};
 const seen: any=new Set();st.cells=(st.cells||[]).filter((c?: any)=>{const k=c.col+','+c.row;
  if(seen.has(k))return false;seen.add(k);return true});
 st.frontier=Math.max(0,st.cells.length-9);st.proto=!!window.__bloomDev;
 st.lastCrop=st.lastCrop||'ichigo';st.currentSeed=st.currentSeed||st.lastCrop;
 st.soldDay=st.soldDay||'';st.soldCount=st.soldCount||0;st.soldSpecies=st.soldSpecies||{};
 st.grownEver=st.grownEver||[];
 st.cells.forEach((c?: any)=>{if(c.crop&&!st.grownEver.includes(c.crop))st.grownEver.push(c.crop)});
 if(st.layout!=='iso-v3'||!st.cam){st.layout='iso-v3';st.cam={x:205,y:480,z:1}}
 return st};
ctx.withSaveBatch = function withSaveBatch(fn?: any){ctx.saveDepth++;try{return fn()}
 finally{ctx.saveDepth--;if(!ctx.saveDepth&&ctx.saveDirty){ctx.saveDirty=false;ctx.save()}}};
ctx.save = function save(){if(ctx.visitMode||ctx.bulkDepth)return;
 if(ctx.saveDepth){ctx.saveDirty=true;return}
 try{const str=JSON.stringify(ctx.S),g=ctx.activeGarden();
  if(g){g.state=JSON.parse(str);g.updatedAt=new Date().toISOString();
   if(Object.keys(g).length===4)ctx.gardenJson.set(g.id,{updatedAt:g.updatedAt,json:
    '{"id":'+JSON.stringify(g.id)+',"createdAt":'+JSON.stringify(g.createdAt)+
    ',"updatedAt":'+JSON.stringify(g.updatedAt)+',"state":'+str+'}'});
   ctx.gardenStore.activeId=ctx.activeGardenId;ctx.persistGardens()}
  localStorage.setItem('bloom-v2',str)}catch(e: any){}};
ctx.activateGarden = function activateGarden(id?: any,skipSave?: any){const g=ctx.gardenStore.gardens.find((x?: any)=>x.id===id);
 if(!g)return false;
 if(!skipSave&&!ctx.visitMode)ctx.save(); // current S belongs to the outgoing garden
 ctx.activeGardenId=id;ctx.gardenStore.activeId=id;
 ctx.S=ctx.normalizeState(ctx.cloneState(g.state));ctx.visitMode=false;ctx.ownGardenBackup=null;
 if(typeof ctx.visitNonce!=='undefined')ctx.visitNonce=null;
 (document.getElementById('visitBar') as any).style.display='none';
 try{ctx.migrateHarvests()}catch(e: any){}try{ctx.migrateMilestones()}catch(e: any){}
 try{ctx.migrateAnimalFriends(true)}catch(e: any){}try{ctx.clampRipeAt()}catch(e: any){}
 ctx.S.cells.map((c?: any)=>c.crop).filter(Boolean).forEach(ctx.ensureCropAtlas);
 ctx.armedSeed=null;ctx.selected=null;ctx.chain={n:0,at:0};ctx.particles=[];
 if(typeof ctx.boy!=='undefined'&&ctx.boy){ctx.boy.queue=[];ctx.boy.task=null;ctx.boy.path=[];ctx.boy.action=0;
  const h=ctx.boyHome();ctx.boy.x=h.x;ctx.boy.y=h.y}
 ctx.save();ctx.frameGarden(false);ctx.syncCurrentSeed();ctx.syncGardenNameUI();ctx.syncArmed();ctx.syncMarket();ctx.draw();
 document.title=ctx.gardenName()+' \u00b7 Bloom';return true};
ctx.uniqueGardenName = function uniqueGardenName(base?: any){const names: any=new Set(ctx.gardenStore.gardens.map((g?: any)=>ctx.gardenName(g.state)));
 let name=sanitizeGardenName(base);if(!names.has(name))return name;
 for(let i=2;i<99;i++){const cand=sanitizeGardenName(
   (name.slice(0,MAX_GARDEN_NAME-String(i).length-1)+' '+i).trim());
  if(!names.has(cand))return cand}return name};
ctx.createGarden = function createGarden(state?: any,name?: any,source?: any){
 if(ctx.gardenStore.gardens.length>=ctx.MAX_GARDENS){ctx.toast(ctx.MAX_GARDENS+' gardens is plenty','signpost');return null}
 if(!ctx.visitMode)ctx.save();
 const now=new Date().toISOString(),id=ctx.newGardenId();
 const st=state?ctx.cloneState(state):freshState();
 st.gardenName=ctx.uniqueGardenName(name||(state?st.gardenName:null)||
  ('Garden '+(ctx.gardenStore.gardens.length+1)));
 ctx.gardenStore.gardens.push({id,createdAt:now,updatedAt:now,state:ctx.normalizeState(st)});
 ctx.persistGardens();ctx.activateGarden(id,true);
 track('garden_create',{count:ctx.gardenStore.gardens.length,source:source||'new'});
 return id};
}

export function initSaveStore(ctx: BloomContext): BloomModule {
ctx.S = undefined;
try{const v2=JSON.parse((localStorage.getItem('bloom-v2') as any));if(v2&&v2.cells)ctx.S=v2;else{
 const v1=JSON.parse((localStorage.getItem('bloom-sprites-v1') as any));
 if(v1&&v1.cells){ctx.S=freshState();ctx.S.coins=v1.coins;ctx.S.frontier=v1.frontier||0;ctx.S.orderFilled=!!v1.orderFilled;
  v1.cells.forEach((c?: any,i?: any)=>{Object.assign(ctx.S.cells[i],c)});
  (v1.owned||[]).forEach((o?: any)=>{const f=FRONTIER[o.fi%FRONTIER.length];ctx.S.cells.push({col:f[0],row:f[1],crop:o.crop,stage:o.stage,ripeAt:o.ripeAt})});
 }else ctx.S=freshState()}}catch(e: any){ctx.S=freshState()}
ctx.GARDENS_KEY = 'bloom-gardens-v1';
ctx.MAX_GARDENS = 12;
ctx.gardenStore = null;
ctx.activeGardenId = null;
ctx.gardenJson = new Map();
(function initGardens(){
 try{const raw=JSON.parse((localStorage.getItem(ctx.GARDENS_KEY) as any));
  if(raw&&Array.isArray(raw.gardens)&&raw.gardens.length&&
   raw.gardens.every((g?: any)=>g&&g.id&&g.state&&Array.isArray(g.state.cells))){
   ctx.gardenStore=raw;
   ctx.activeGardenId=raw.gardens.some((g?: any)=>g.id===raw.activeId)?raw.activeId:raw.gardens[0].id;
   ctx.S=ctx.cloneState(ctx.activeGarden().state);return}}catch(e: any){}
 // migrate the existing single garden (bloom-v2 / v1 / fresh) as garden one
 const id=ctx.newGardenId(),now=new Date().toISOString();
 ctx.gardenStore={activeId:id,gardens:[{id,createdAt:now,updatedAt:now,state:ctx.cloneState(ctx.S)}]};
 ctx.activeGardenId=id;ctx.persistGardens()})();
ctx.S.gardenName=sanitizeGardenName(ctx.S.gardenName);
if(!ctx.S.goal)ctx.S.goal={sold:0,bought:0,planted:0,done:false};
{const seen: any=new Set();ctx.S.cells=ctx.S.cells.filter((c?: any)=>{const k=c.col+','+c.row;if(seen.has(k))return false;seen.add(k);return true});
 ctx.S.frontier=Math.max(0,ctx.S.cells.length-9);if((ctx.S.goal.tier||0)>10){ctx.S.goal={sold:0,bought:0,planted:0,tier:0,done:false}}ctx.S.goal.baseSold=ctx.S.goal.baseSold||0;ctx.S.goal.baseBought=ctx.S.goal.baseBought||0;ctx.S.goal.basePlanted=ctx.S.goal.basePlanted||0;delete ctx.S.timePreview;ctx.S.cells.forEach((c?: any)=>{if(c.dawnBonus){c.morningFine=true;delete c.dawnBonus}});ctx.migrateHarvests();ctx.migrateMilestones();ctx.S.proto=!!window.__bloomDev;try{ctx.clampRipeAt()}catch(e: any){}ctx.S.lastCrop=ctx.S.lastCrop||'ichigo';ctx.S.currentSeed=ctx.S.currentSeed||ctx.S.lastCrop||'ichigo';ctx.S.soldDay=ctx.S.soldDay||'';ctx.S.soldCount=ctx.S.soldCount||0;ctx.S.soldSpecies=ctx.S.soldSpecies||{};ctx.S.grownEver=ctx.S.grownEver||[];ctx.S.cells.forEach((c?: any)=>{if(c.crop&&!ctx.S.grownEver.includes(c.crop))ctx.S.grownEver.push(c.crop)});if(ctx.S.layout!=='iso-v3'){ctx.S.layout='iso-v3';ctx.S.cam={x:205,y:480,z:1}}}
ctx.visitMode = false;
ctx.ownGardenBackup = null;
ctx.bulkDepth = 0;
ctx.saveDepth = 0;
ctx.saveDirty = false;
ctx.panSeenCache = null;
ctx.save();
  return { destroy: () => ctx.destroyListeners("save/store") };
}
