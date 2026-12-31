// Build identity, favicon, service-worker registration.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/index";
import { swUpdateAction } from "./updatePolicy";


export function registerRetention(ctx: BloomContext): void {
ctx.isStandalone = function isStandalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true};
ctx.requestPersistentStorage = async function requestPersistentStorage(){
 try{
  if(navigator.storage&&navigator.storage.persisted
   &&await navigator.storage.persisted())return true;
  if(navigator.storage&&navigator.storage.persist)
   return await navigator.storage.persist();
 }catch(e){console.error('[bloom] persistent storage request failed',e)}
 return false};
ctx.nonce = function nonce(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)};
}

export function initRetention(ctx: BloomContext): BloomModule {
ctx.BLOOM_BUILD = 'b20261231-12';
(()=>{const h=location.hash;const set=(t: string,d: string)=>{document.title=t;
 (document.querySelector('meta[property="og:title"]') as HTMLMetaElement | null)?.setAttribute('content',t);
 (document.querySelector('meta[property="og:description"]') as HTMLMetaElement | null)?.setAttribute('content',d)};
 if(h.startsWith('#gift='))set('A seed for your garden: Bloom','A free seed for your garden. Plant it when you like.');
 else if(h.startsWith('#visit=')||h.startsWith('#v='))set('Visit my garden: Bloom','Come and see the garden. Leave pollen for a flower.');})();
ctx.listen(document, 'visibilitychange',()=>{const f=(document.getElementById('faviconSvg') as HTMLLinkElement | null);if(!f)return;
 f.href=document.hidden?'favicon-64.png':'favicon.svg?v=b20261231-12'});
window.__bloomBuild=ctx.BLOOM_BUILD;
let swCheckTimer: ReturnType<typeof setInterval>|undefined;
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
 // PR-081: a new build applies on the NEXT load, never mid-session.
 // The waiting worker activates once old clients close; this page
 // keeps playing the build it loaded with. No forced reload.
 const hadController=!!navigator.serviceWorker.controller;
 const noteUpdate=(event: 'controllerchange'|'updatefound')=>{
  if(swUpdateAction(event,hadController)==='next-load')
   window.__bloomSwUpdate='next-load'};
 ctx.listen(navigator.serviceWorker,'controllerchange',
  ()=>noteUpdate('controllerchange'));
 // updateViaCache:'none' bypasses the HTTP cache (GitHub Pages sends
 // max-age=600) for sw.js, so update checks always see the newest worker.
 const registerSW=()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then((reg: ServiceWorkerRegistration)=>{
  if(reg.waiting&&hadController)noteUpdate('updatefound');
  ctx.listen(reg,'updatefound',()=>noteUpdate('updatefound'));
  const check=()=>{reg.update().catch((e)=>{
   console.error('[bloom] service worker update check failed',e)})};check();
  ctx.listen(document,'visibilitychange',()=>{if(!document.hidden)check()});
  ctx.listen(window,'focus',check);
  ctx.listen(window,'pageshow',(e: PageTransitionEvent)=>{if(e.persisted)check()});
  swCheckTimer=setInterval(check,15*60*1000);
 }).catch((e)=>{console.error('[bloom] service worker register failed',e)});
 if((window as Window & {requestIdleCallback?: typeof requestIdleCallback}).requestIdleCallback)requestIdleCallback(registerSW,{timeout:4000});
 else setTimeout(registerSW,1500)}
  return { destroy: () => {
    if (swCheckTimer) clearInterval(swCheckTimer);
    ctx.destroyListeners("pwa/retention");
  } };
}
