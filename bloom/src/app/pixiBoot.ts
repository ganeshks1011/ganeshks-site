// AssetPack atlas loading tiers + Pixi application init.
// PR-085: bundle failure retries with backoff; critical (preload)
// failure halts boot with an in-place retry and the save untouched,
// never a half-broken garden. Deferred failure degrades quietly
// (missing textures hide/fallback in renderers) with one capped
// later retry. PR-083: needed tiers come from the live save, and
// speculative idle loads yield to data-saver / slow links.
import type { BloomContext, BloomModule } from "./context";
import {
  ATLAS_FILES, PLANT_TIER, bundleRetryDelayMs, isCriticalSheet,
  shouldSpeculativeLoad,
} from "../assets";
import { PIXI, Assets } from "../garden/pixi";
import { CROPS, displayName } from "../plants/catalog";
import { makePixelSprites as makePixelSpritesInto } from "../characters/pixelSprites";
import { GardenScene } from "../scenes/GardenScene";

const DEFERRED_RETRY_MS = 15000;

export function registerPixiBoot(ctx: BloomContext): void {
let criticalFailed = false;
let pixiInitStarted = false;
const deferredRetried = new Set<number>();
let deferredToastShown = false;
ctx.bundleForSheet = (idx: number)=>idx<=1?'preload':'gameplay';
ctx.initAssets = function initAssets(){ // AssetPack manifest: preload + gameplay bundles
 if(!ctx.assetsReady){
  ctx.assetsReady=Assets.init({manifest:'manifest.json',basePath:'assets/'})
   .catch((e: unknown)=>{
    // Failed manifest init poisons Pixi's resolver/loader caches;
    // reset so an in-place retry can actually re-fetch.
    ctx.assetsReady=null;Assets.reset();throw e})}
 return ctx.assetsReady};
ctx.loadAtlas = function loadAtlas(idx: number){
 if(ctx.atlasLoaded[idx])return Promise.resolve(true);
 if(ctx.atlasLoading[idx])return ctx.atlasLoading[idx] as Promise<boolean>;
 ctx.atlasLoading[idx]=(async()=>{
  for(let attempt=1;;attempt++){
   try{
    await ctx.initAssets();
    const bundle=await Assets.loadBundle(ctx.bundleForSheet(idx));
    for(const name of ctx.SHEET_NAMES){const sheet=bundle[name];
     if(!sheet||!sheet.textures)continue;
     const sheetIdx=ctx.SHEET_NAMES.indexOf(name);
     for(const k in sheet.textures)ctx.TEX[k]=sheet.textures[k];
     ctx.atlasLoaded[sheetIdx]=true}
    if(!ctx.atlasLoaded[idx])throw new Error('sheet missing: '+idx);
    if(ctx.pixiReady){ctx.decorSig='';ctx.sceneSig='';ctx.draw()}
    return true;
   }catch(e){
    console.error('atlas load failed',idx,'attempt',attempt,e&&(e as Error).message);
    const delay=bundleRetryDelayMs(attempt);
    if(delay===null){
     delete ctx.atlasLoading[idx];
     if(!isCriticalSheet(idx)&&!deferredRetried.has(idx)){
      deferredRetried.add(idx);
      setTimeout(()=>{void ctx.loadAtlas(idx)},DEFERRED_RETRY_MS);
      if(ctx.pixiReady&&!deferredToastShown){deferredToastShown=true;
       ctx.toast('Some garden art is still loading','signpost')}}
     return false}
    await new Promise((resolve)=>setTimeout(resolve,delay));
   }
  }})();
 return ctx.atlasLoading[idx] as Promise<boolean>};
ctx.ensureCropAtlas = function ensureCropAtlas(k?: string | null){const t=PLANT_TIER[k as string];if(t!==undefined)ctx.loadAtlas(1+t)};
ctx.neededTiers = function neededTiers(){
 const need=new Set<number>([0]);
 const add=(crop: string|null|undefined)=>{
  if(crop&&PLANT_TIER[crop]!==undefined)need.add(PLANT_TIER[crop])};
 ctx.S.cells.forEach((c)=>add(c.crop));
 add(ctx.S.currentSeed);add(ctx.armedSeed);
 return[...need].sort()};
let cacheFillRetried = false;
ctx.cacheDeferredAtlases = async function cacheDeferredAtlases(){
 // Cache the exact asset variants this device actually fetched
 // (AVIF/WebP/PNG, 1x/0.5x from performance entries), not the WebP
 // 1x set: offline must serve the variant Pixi will ask for, and
 // filling unused variants wastes quota and data (PR-082).
 try{if(!('caches' in window)||!navigator.serviceWorker)return;
  if(!navigator.serviceWorker.controller){
   // First visit: registration is idle-deferred, so the worker may
   // not control this page yet. Retry once it is active instead
   // of silently leaving deferred tiers uncached.
   if(!cacheFillRetried){cacheFillRetried=true;
    void navigator.serviceWorker.ready.then(()=>ctx.cacheDeferredAtlases())}
   return}
  const keys=await caches.keys();
  const name=keys.find((k)=>k==='bloom-again-'+ctx.BLOOM_BUILD)
   ??keys.find((k)=>k.startsWith('bloom-again-'));
  if(!name)return;
  const cache=await caches.open(name);
  const have=new Set((await cache.keys()).map((r)=>new URL(r.url).pathname));
  const fetched=new Set<string>();
  for(const entry of performance.getEntriesByType('resource')){
   const url=new URL(entry.name);
   if(url.origin===location.origin&&/\/(bundle|assets)\//.test(url.pathname))
    fetched.add(url.pathname)}
  // Fall back to the known atlas sheets if resource timing is empty.
  const want=(fetched.size?[...fetched]:ATLAS_FILES.map((f)=>new URL(f,location.href).pathname))
   .filter((path)=>!have.has(path));
  const results=await Promise.allSettled(want.map((path)=>cache.add(path)));
  results.forEach((r,i)=>{if(r.status==='rejected')
   console.error('atlas cache fill failed',want[i],r.reason)});
 }catch(e){console.error('atlas cache fill failed',e)}};
ctx.deferRest = function deferRest(){
 // After first playable frame: remaining plant tiers + animals, idle only.
 // Seed tray is predictive: warm it when there are empty plots to plant.
 const connection=(navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection;
 const speculative=shouldSpeculativeLoad({
  saveData:connection?.saveData,effectiveType:connection?.effectiveType});
 const jobs: Array<()=>unknown>=[];
 if(speculative)
  for(let i=1;i<=5;i++)if(!ctx.atlasLoaded[i])jobs.push(()=>ctx.loadAtlas(i));
 const empty=ctx.S.cells.some((c)=>c.stage==='empty'||c.stage==='resting');
 if(empty&&speculative)jobs.push(()=>{if(!ctx.picker._built)ctx.buildPicker()});
 window.__smartLoad={critical:['assets/manifest.json','preload bundle'],bundles:['preload','gameplay'],
  deferred:jobs.length,emptyPlots:empty,playableAt:Math.round(performance.now())};
 const step=()=>{const j=jobs.shift();if(!j){window.__smartLoad.deferredDone=true;ctx.cacheDeferredAtlases();return}
  Promise.resolve(j()).then(()=>setTimeout(step,60))};
 if((window as Window & {requestIdleCallback?: typeof requestIdleCallback}).requestIdleCallback)requestIdleCallback(step,{timeout:4000});
 else setTimeout(step,1200)};
ctx.assetRetryPending = ()=>criticalFailed;
ctx.makePixelSprites = function makePixelSprites(){makePixelSpritesInto(ctx.TEX)};
ctx.initPixi = async function initPixi(){
 if(pixiInitStarted)return;
 pixiInitStarted=true;
 // Critical path only: AssetPack preload bundle (core + first tier).
 const criticalOk=await ctx.loadAtlas(0);
 if(!criticalOk){
  // Halt boot: plain retry, save untouched, no half-broken garden.
  criticalFailed=true;pixiInitStarted=false;
  window.BloomLoader&&BloomLoader.fail();
  const label=document.getElementById('loadLabel');
  if(label)label.textContent="Couldn't load the garden art. Your garden is safe.";
  const retry=document.getElementById('loadRetry');
  if(retry)retry.onclick=()=>{criticalFailed=false;
   document.getElementById('loading')?.classList.remove('failed');
   void ctx.initPixi()};
  return}
 // Tiers this garden actually shows load now, not idle-later.
 for(const tier of ctx.neededTiers())
  if(tier>0)void ctx.loadAtlas(1+tier);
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
 new GardenScene({init:ctx.initPixi,resize:()=>ctx.resize()}).init().catch((e: unknown)=>{console.error('pixi init failed',e&&(e as Error).message);if(!ctx.assetRetryPending())fallback()});
 setTimeout(()=>{if(!ctx.pixiReady&&!ctx.assetRetryPending())fallback()},15000)})();
const growthTimer=setInterval(()=>{if(document.hidden)return;let changed=false;const now=Date.now();
 ctx.S.cells.forEach((c)=>{if(c.stage==='sprout'&&c.ripeAt&&now>(c.plantedAt||(c.ripeAt as number)-CROPS[c.crop as string].grow)+((c.ripeAt as number)-(c.plantedAt||(c.ripeAt as number)-CROPS[c.crop as string].grow))*.55){c.stage='young';changed=true}
  if((c.stage==='young'||c.stage==='sprout')&&c.ripeAt&&now>(c.ripeAt as number)){c.stage='ripe';c.ripeSince=now;if(CROPS[c.crop as string].dayFlower)c.morningFine=true;changed=true;ctx.toast(displayName(c.crop as string)+' ripe',CROPS[c.crop as string].sprite,null,{priority:'low'});ctx.pluck(880);ctx.updateAnimalPresence(now,true)}});
 ctx.S.cells.forEach((c)=>{if(c.crossAt&&now>=(c.crossAt as number)&&!c.crossDone){c.crossDone=true;ctx.S.packets=(ctx.S.packets||0)+1;changed=true;ctx.toast('+1','sakura_sprout','Seed packet')}});if(changed){ctx.save();ctx.draw()}},500);
  return { destroy: () => {
    clearInterval(growthTimer);
    ctx.destroyListeners("app/pixiBoot");
  } };
}
