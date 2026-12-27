// Build identity, favicon, service-worker registration.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";


export function registerRetention(ctx: BloomContext): void {
ctx.isStandalone = function isStandalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true};
ctx.requestPersistentStorage = async function requestPersistentStorage(){try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist()}catch(e: any){}};
ctx.nonce = function nonce(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)};
}

export function initRetention(ctx: BloomContext): BloomModule {
ctx.BLOOM_BUILD = 'b20261226-30';
(()=>{const h=location.hash;const set=(t?: any,d?: any)=>{document.title=t;
 (document.querySelector('meta[property="og:title"]') as any)?.setAttribute('content',t);
 (document.querySelector('meta[property="og:description"]') as any)?.setAttribute('content',d)};
 if(h.startsWith('#gift='))set('A seed for your garden: Bloom','A free seed for your garden. Plant it when you like.');
 else if(h.startsWith('#visit='))set('Visit my garden: Bloom','Come and see the garden. Leave pollen for a flower.');})();
ctx.listen(document, 'visibilitychange',()=>{const f=(document.getElementById('faviconSvg') as any);if(!f)return;
 f.href=document.hidden?'favicon-64.png':'favicon.svg?v=b20261226-30'});
window.__bloomBuild=ctx.BLOOM_BUILD;
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
 // A new service worker taking control means a new build is live: save, then
 // reload once so an open tab / resumed PWA never sits on stale UI.
 const hadController=!!navigator.serviceWorker.controller;let swReloading=false;
 ctx.listen(navigator.serviceWorker, 'controllerchange',()=>{
  if(!hadController||swReloading)return; // first install: nothing stale to replace
  const last=+(sessionStorage.getItem('bloom-sw-reload') as any)||0;
  if(Date.now()-last<8000)return; // loop breaker
  swReloading=true;try{sessionStorage.setItem('bloom-sw-reload',String(Date.now()))}catch(e: any){}
  try{ctx.save()}catch(e: any){}location.reload()});
 // updateViaCache:'none' bypasses the HTTP cache (GitHub Pages sends
 // max-age=600) for sw.js, so update checks always see the newest worker.
 const registerSW=()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then((reg?: any)=>{
  const check=()=>{reg.update().catch(()=>{})};check();
  ctx.listen(document, 'visibilitychange',()=>{if(!document.hidden)check()});
  ctx.listen(window, 'focus',check);
  ctx.listen(window, 'pageshow',(e?: any)=>{if(e.persisted)check()});
  setInterval(check,15*60*1000);
 }).catch(()=>{});
 if((window as any).requestIdleCallback)requestIdleCallback(registerSW,{timeout:4000});
 else setTimeout(registerSW,1500)}
  return { destroy: () => ctx.destroyListeners("pwa/retention") };
}
