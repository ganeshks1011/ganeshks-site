// AssetPack atlas loading tiers + Pixi application init.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "./context";
import { ATLAS_FILES as ATLAS_FILES__raw, PLANT_TIER as PLANT_TIER__raw } from "../assets";
const ATLAS_FILES: any = ATLAS_FILES__raw;
const PLANT_TIER: any = PLANT_TIER__raw;
import { PIXI as PIXI__raw, Assets as Assets__raw } from "../garden/pixi";
const PIXI: any = PIXI__raw;
const Assets: any = Assets__raw;
import { CROPS as CROPS__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
import { makePixelSprites as makePixelSpritesInto__raw } from "../characters/pixelSprites";
const makePixelSpritesInto: any = makePixelSpritesInto__raw;
import { GardenScene as GardenScene__raw } from "../scenes/GardenScene";
const GardenScene: any = GardenScene__raw;

export function registerPixiBoot(ctx: BloomContext): void {
ctx.bundleForSheet = (idx?: any)=>idx<=1?'preload':'gameplay';
ctx.initAssets = function initAssets(){ // AssetPack manifest: preload + gameplay bundles
 if(!ctx.assetsReady)ctx.assetsReady=Assets.init({manifest:'manifest.json',basePath:'assets/'});
 return ctx.assetsReady};
ctx.loadAtlas = function loadAtlas(idx?: any){if(ctx.atlasLoaded[idx])return Promise.resolve(true);
 if(ctx.atlasLoading[idx])return ctx.atlasLoading[idx];
 ctx.atlasLoading[idx]=(async()=>{try{
   await ctx.initAssets();
   const bundle=await Assets.loadBundle(ctx.bundleForSheet(idx));
   for(const name of ctx.SHEET_NAMES){const sheet=bundle[name];if(!sheet||!sheet.textures)continue;
    const sheetIdx=ctx.SHEET_NAMES.indexOf(name);
    for(const k in sheet.textures)ctx.TEX[k]=sheet.textures[k];
    ctx.atlasLoaded[sheetIdx]=true}
   if(ctx.pixiReady){ctx.decorSig='';ctx.sceneSig='';ctx.draw()}
   return true}catch(e: any){console.error('atlas load failed',idx,e&&e.message);
   delete ctx.atlasLoading[idx];return false}})();
 return ctx.atlasLoading[idx]};
ctx.ensureCropAtlas = function ensureCropAtlas(k?: any){const t=PLANT_TIER[k];if(t!==undefined)ctx.loadAtlas(1+t)};
ctx.neededTiers = function neededTiers(){const need: any=new Set(window.__needTiers||[0]);
 ctx.S.cells.forEach((c?: any)=>{if(c.crop&&PLANT_TIER[c.crop]!==undefined)need.add(PLANT_TIER[c.crop])});
 if(ctx.S.currentSeed&&PLANT_TIER[ctx.S.currentSeed]!==undefined)need.add(PLANT_TIER[ctx.S.currentSeed]);
 if(typeof ctx.armedSeed!=='undefined'&&ctx.armedSeed&&PLANT_TIER[ctx.armedSeed]!==undefined)need.add(PLANT_TIER[ctx.armedSeed]);
 return[...need].sort()};
ctx.cacheDeferredAtlases = async function cacheDeferredAtlases(){ // atlases fetched before SW control miss the runtime cache; add them once
 try{if(!('caches' in window)||!navigator.serviceWorker||!navigator.serviceWorker.controller)return;
  const keys=await caches.keys(),name=keys.find((k?: any)=>k.startsWith('bloom-again-'));if(!name)return;
  const cache=await caches.open(name),have: any=new Set((await cache.keys()).map((r?: any)=>new URL(r.url).pathname.split('/').pop()));
  const want=ATLAS_FILES.filter((f?: any)=>!have.has(f.split('/').pop()));
  if(want.length)await cache.addAll(want)}catch(e: any){}};
ctx.deferRest = function deferRest(){
 // After first playable frame: remaining plant tiers + animals, idle only.
 // Seed tray is predictive: warm it when there are empty plots to plant.
 const jobs: any=[];
 for(let i=1;i<=5;i++)if(!ctx.atlasLoaded[i])jobs.push(()=>ctx.loadAtlas(i));
 const empty=ctx.S.cells.some((c?: any)=>c.stage==='empty'||c.stage==='resting');
 if(empty)jobs.push(()=>{if(!ctx.picker._built)ctx.buildPicker()});
 window.__smartLoad={critical:['assets/manifest.json','preload bundle'],bundles:['preload','gameplay'],
  deferred:jobs.length,emptyPlots:empty,playableAt:Math.round(performance.now())};
 const step=()=>{const j=jobs.shift();if(!j){window.__smartLoad.deferredDone=true;ctx.cacheDeferredAtlases();return}
  Promise.resolve(j()).then(()=>setTimeout(step,60))};
 if((window as any).requestIdleCallback)requestIdleCallback(step,{timeout:4000});
 else setTimeout(step,1200)};
ctx.makePixelSprites = function makePixelSprites(){makePixelSpritesInto(ctx.TEX)};
ctx.initPixi = async function initPixi(){
 // Critical path only: AssetPack preload bundle (core + first tier).
 await ctx.loadAtlas(0);
 window.BloomLoader&&BloomLoader.set(.62,'Growing…');
 ctx.app=new PIXI.Application();
 await ctx.app.init({canvas:ctx.cv,width:ctx.VW,height:ctx.VH,manageImports:false,
  resolution:Math.min(devicePixelRatio||1,2),autoDensity:true,
  background:0x849b49,antialias:true,powerPreference:'high-performance'});
 window.BloomLoader&&BloomLoader.set(.8,'Growing…');
 ctx.L.backdrop=new PIXI.Container();ctx.L.forest=new PIXI.Container();
 ctx.L.haze=new PIXI.Container();ctx.L.world=new PIXI.Container();
 ctx.L.grass=new PIXI.Container();ctx.L.soil=new PIXI.Container();
 ctx.L.entities=new PIXI.Container();ctx.L.entities.sortableChildren=true;
 ctx.L.fx=new PIXI.Graphics();ctx.L.particles=new PIXI.Graphics();
 ctx.L.ghost=new PIXI.Container();ctx.L.ambience=new PIXI.Graphics();ctx.L.ambient=new PIXI.Graphics();
 ctx.L.animals=new PIXI.Container();ctx.L.animalSprites={};ctx.L.pestSprites={};ctx.makePixelSprites();
 ctx.L.grassMask=new PIXI.Graphics();
 ctx.L.world.addChild(ctx.L.grass,ctx.L.soil,ctx.L.entities,ctx.L.ghost,ctx.L.fx);
 ctx.app.stage.addChild(ctx.L.world,ctx.L.ambience,ctx.L.ambient,ctx.L.animals,ctx.L.particles);
 ctx.pixiReady=true;window.__pixiReady=true;
 window.__pixiResize=()=>{if(!ctx.app)return;ctx.buildBackdrop();ctx.decorSig='';
  ctx.app.renderer.resize(ctx.VW,ctx.VH);ctx.syncScene(true)};
 ctx.buildBackdrop();ctx.syncScene(true);ctx.applyAmbience(true);
 ctx.app.ticker.add(ctx.pixiTick);
 window.BloomLoader&&BloomLoader.set(.92,'Growing…');
 ctx.drawNow();requestAnimationFrame(()=>requestAnimationFrame(()=>{
  window.BloomLoader&&BloomLoader.finish();ctx.deferRest()}))};
}

export function initPixiBoot(ctx: BloomContext): BloomModule {
ctx.atlasLoaded = {};
ctx.atlasLoading = {};
ctx.SHEET_NAMES = ['core','plants-0','plants-1','plants-2','plants-3','animals'];
ctx.assetsReady = null;
(function loadPixi(){
 // PixiJS v8 is bundled by Vite (tree-shaken named imports in
 // garden/pixi.ts); assets come from the AssetPack manifest.
 const fallback=()=>{location.href='index-canvas.html'+location.search};
 window.BloomLoader&&BloomLoader.set(.38,'Growing…');
 new GardenScene({init:ctx.initPixi,resize:()=>ctx.resize()}).init().catch((e?: any)=>{console.error('pixi init failed',e&&e.message);fallback()});
 setTimeout(()=>{if(!ctx.pixiReady)fallback()},15000)})();
setInterval(()=>{if(document.hidden)return;let changed=false;const now=Date.now();
 ctx.S.cells.forEach((c?: any)=>{if(c.stage==='sprout'&&c.ripeAt&&now>(c.plantedAt||c.ripeAt-CROPS[c.crop].grow)+(c.ripeAt-(c.plantedAt||c.ripeAt-CROPS[c.crop].grow))*.55){c.stage='young';changed=true}
  if((c.stage==='young'||c.stage==='sprout')&&c.ripeAt&&now>c.ripeAt){c.stage='ripe';c.ripeSince=now;if(CROPS[c.crop].dayFlower)c.morningFine=true;changed=true;ctx.toast(CROPS[c.crop].name+' ripe',CROPS[c.crop].sprite,null,{priority:'low'});ctx.pluck(880);ctx.updateAnimalPresence(now,true)}});
 ctx.S.cells.forEach((c?: any)=>{if(c.crossAt&&now>=c.crossAt&&!c.crossDone){c.crossDone=true;ctx.S.packets=(ctx.S.packets||0)+1;changed=true;ctx.toast('+1','sakura_sprout','Seed packet')}});if(changed){ctx.save();ctx.draw()}},500);
  return { destroy: () => ctx.destroyListeners("app/pixiBoot") };
}
