// Toast aggregation, hint, buzz, procedural music wiring.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type {
  BloomContext, BloomModule, ToastActionKind, ToastAggregate,
} from "../app/context";
import { ProceduralMusic as ProceduralMusic__raw } from "../systems/audio";
const ProceduralMusic: typeof import("../systems/audio").ProceduralMusic = ProceduralMusic__raw;
import { updateToast as updateToast__raw, toastIconFor as toastIconFor__raw, toastPriority as toastPriority__raw } from "./components/Toast";
const updateToast: typeof import("./components/Toast").updateToast = updateToast__raw;
const toastIconFor: typeof import("./components/Toast").toastIconFor = toastIconFor__raw;
const toastPriority: typeof import("./components/Toast").toastPriority = toastPriority__raw;
import { startFirstHint, stopFirstHint } from "./firstHint";

/** Hint element carries its hide timer as an expando. */
type HintElement = HTMLElement & {
  _t?: ReturnType<typeof setTimeout>;
};

export function registerToastMusic(ctx: BloomContext): void {
ctx.toastIcon = function toastIcon(t: string){return toastIconFor(t)};
ctx.showToastNow = function showToastNow(t: string,icon?: string | null,aria?: string | null,holdMs?: number){
 if(ctx.toastSlot&&ctx.toastSlot.textContent===ctx.toastLastText)
  ctx.toastSlot.textContent='';
 ctx.toastSlot=null;
 const openSheet=document.querySelector<HTMLElement>('.sheet.open');
 if(openSheet){const slot=openSheet.querySelector<HTMLElement>('#menuNote')||openSheet.querySelector<HTMLElement>('.sheetFeedback');
  if(slot){slot.textContent=t;ctx.toastSlot=slot;
   openSheet.scrollTo({top:Math.max(0,slot.offsetTop-openSheet.clientHeight+120),behavior:'smooth'})}
  ctx.toastBusy=true;ctx.toastLastText=t;ctx.toastLastAt=Date.now();
  clearTimeout(ctx.toastHideTimer as ReturnType<typeof setTimeout>);ctx.toastHideTimer=setTimeout(ctx.hideToast,holdMs||2200);return}
 const e=(document.getElementById('toast') as HTMLElement);
 updateToast(e,{text:t,icon:icon||ctx.toastIcon(t),ariaLabel:aria||t,shown:true});
 ctx.toastBusy=true;
 ctx.toastLastText=t;ctx.toastLastAt=Date.now();
 (document.getElementById('hint') as HTMLElement).style.opacity=0 as unknown as string;
 clearTimeout(ctx.toastHideTimer as ReturnType<typeof setTimeout>);
 ctx.toastHideTimer=setTimeout(ctx.hideToast,holdMs||2200)};
ctx.hideToast = function hideToast(){
 const e=(document.getElementById('toast') as HTMLElement);
 e.classList.remove('show');ctx.toastBusy=false;ctx.toastAgg=null;ctx.toastLockUntil=0;
 // Sheet feedback is a toast home, not a permanent note: clear
 // the exact text this toast wrote so it cannot leak into the
 // next sheet open. Other writers' notes stay untouched.
 if(ctx.toastSlot&&ctx.toastSlot.textContent===ctx.toastLastText)
  ctx.toastSlot.textContent='';
 ctx.toastSlot=null};
ctx.aggText = function aggText(a: ToastAggregate){
 const total=a.planted+a.watered+a.harvested+a.ripe;
 if(total===1&&a.detail)return a.detail;
 const parts: string[]=[];
 if(a.planted)parts.push(a.planted+' planted');
 if(a.watered)parts.push(a.watered+' watered');
 if(a.harvested)parts.push(a.harvested+' harvested');
 if(a.ripe)parts.push(a.ripe+' ripe');
 if(a.coins)parts.push('+'+a.coins+' coins');
 return parts.join(' \u00b7 ')};
ctx.aggIcon = function aggIcon(a: ToastAggregate){
 return a.harvested?'basket':a.watered?'droplet':a.ripe&&!a.planted?'basket':'sakura_sprout'};
ctx.actionToast = function actionToast(kind: ToastActionKind,n?: number,coins?: number,detail?: string){
 const now=Date.now();
 if(!ctx.toastAgg||now-ctx.toastAgg.lastAt>2600||now-ctx.toastAgg.firstAt>5000)
  ctx.toastAgg={planted:0,watered:0,harvested:0,ripe:0,coins:0,detail:'',lastAt:now,firstAt:now};
 ctx.toastAgg[kind]+=n||1;ctx.toastAgg.coins+=coins||0;
 if(detail)ctx.toastAgg.detail=detail;
 ctx.toastAgg.lastAt=now;
 const text=ctx.aggText(ctx.toastAgg);
 if(now<ctx.toastLockUntil){
  // a high-priority toast is holding; show the aggregate right after,
  // still fresh, instead of queueing stale messages behind it
  clearTimeout(ctx.toastPendingTimer as ReturnType<typeof setTimeout>);
  ctx.toastPendingTimer=setTimeout(()=>{
   if(ctx.toastAgg&&Date.now()-ctx.toastAgg.lastAt<4000)
    ctx.showToastNow(ctx.aggText(ctx.toastAgg),ctx.aggIcon(ctx.toastAgg),null,2200);
   else ctx.toastAgg=null},ctx.toastLockUntil-now+30);
  return}
 ctx.showToastNow(text,ctx.aggIcon(ctx.toastAgg),null,2000)};
ctx.toast = function toast(t: string,icon?: string | null,aria?: string | null,opts?: {priority?: string}){
 const pri=(opts&&opts.priority)||toastPriority(t),now=Date.now();
 if(pri==='low'){if(document.body.classList.contains('sheet-open'))return;
  if(ctx.toastBusy&&now<ctx.toastLockUntil)return; // never interrupt, never queue stale
  if(ctx.toastAgg&&now-ctx.toastAgg.lastAt<2600){
   if(/ripe/i.test(t))ctx.actionToast('ripe',1,0,t);return} // animal notes drop, never fold as ripe
  if(ctx.toastBusy)return;
  ctx.toastAgg={planted:0,watered:0,harvested:0,ripe:1,coins:0,detail:t,lastAt:now,firstAt:now};
  ctx.showToastNow(t,icon,aria,2400);return}
 if(t===ctx.toastLastText&&now-ctx.toastLastAt<900&&ctx.toastBusy)return; // same note, already up
 clearTimeout(ctx.toastPendingTimer as ReturnType<typeof setTimeout>);
 if(pri==='high'){
  const agg=ctx.toastAgg&&now-ctx.toastAgg.lastAt<2600?ctx.toastAgg:null;
  ctx.toastAgg=null;ctx.toastLockUntil=now+1300;
  ctx.showToastNow(t,icon,aria,2600);
  if(agg){ctx.toastAgg=agg;clearTimeout(ctx.toastPendingTimer as ReturnType<typeof setTimeout>);
   ctx.toastPendingTimer=setTimeout(()=>{
    if(ctx.toastAgg===agg&&Date.now()-agg.lastAt<4000)
     ctx.showToastNow(ctx.aggText(agg),ctx.aggIcon(agg),null,2200);
    else if(ctx.toastAgg===agg)ctx.toastAgg=null},1330)}
  return}
 if(now<ctx.toastLockUntil){clearTimeout(ctx.toastPendingTimer as ReturnType<typeof setTimeout>);
  ctx.toastPendingTimer=setTimeout(()=>ctx.showToastNow(t,icon,aria,2200),ctx.toastLockUntil-now+30);return}
 ctx.toastAgg=null;ctx.toastLockUntil=0;
 ctx.showToastNow(t,icon,aria,2200)};
ctx.hint = function hint(t: string,queuedAt?: number){const e=(document.getElementById('hint') as HintElement),seq=++ctx.hintSeq;
 t=String(t).replace(/^Tap sign\b/,'Tap Buy plot sign');e.textContent=t;
 if(ctx.toastBusy){clearTimeout(e._t);const since=queuedAt||Date.now();
  e._t=setTimeout(()=>{if(seq===ctx.hintSeq&&Date.now()-since<2600)ctx.hint(t,since)},900);return}
 e.style.opacity=1 as unknown as string;clearTimeout(e._t);
 e._t=setTimeout(()=>{if(seq===ctx.hintSeq)e.style.opacity=0 as unknown as string},5200)};
ctx.clearToast = function clearToast(){clearTimeout(ctx.toastHideTimer as ReturnType<typeof setTimeout>);clearTimeout(ctx.toastPendingTimer as ReturnType<typeof setTimeout>);
 ctx.hideToast();ctx.hintSeq++;
 const e=(document.getElementById('hint') as HintElement);clearTimeout(e._t);e.style.opacity=0 as unknown as string};
ctx.buzz = function buzz(ms?: number){try{if(navigator.vibrate)navigator.vibrate(ms||12)}catch(e){}};
ctx.pluck = function pluck(f?: number){ctx.music.pluck(f)};
ctx.startMusic = function startMusic(){ctx.music.start()};
ctx.stopMusic = function stopMusic(){ctx.music.stop()};
ctx.syncMusicUI = function syncMusicUI(){const b=(document.getElementById('musicBtn') as HTMLElement | null);
 if(b){b.setAttribute('aria-pressed',ctx.musicOn?'true':'false');b.setAttribute('aria-label',ctx.musicOn?'Music on':'Music off');
  const sl=(document.getElementById('musicSlash') as HTMLElement | null);if(sl)sl.style.display=ctx.musicOn?'none':'';
  b.style.opacity=ctx.musicOn?'1':'.55'}
 const m=(document.getElementById('musicMenuBtn') as HTMLElement | null);
 if(m){const label=m.querySelector('.menuLabel');(label||m).textContent='Music \u00b7 '+(ctx.musicOn?'On':'Off');
  m.setAttribute('aria-pressed',ctx.musicOn?'true':'false')}};
ctx.setMusic = function setMusic(on: boolean){ctx.musicOn=on;ctx.music.setOn(on);
 ctx.syncMusicUI()};
}

export function initToastMusic(ctx: BloomContext): BloomModule {
ctx.toastBusy = false;
ctx.toastAgg = null;
ctx.toastLockUntil = 0;
ctx.toastHideTimer = null;
ctx.toastPendingTimer = null;
ctx.toastLastText = '';
ctx.toastLastAt = 0;
ctx.toastSlot = null;
ctx.hintSeq = 0;
ctx.music = new ProceduralMusic();
ctx.musicOn = ctx.music.on;
ctx.listen(document, 'pointerdown',()=>{document.body.classList.remove('kbd');if(ctx.musicOn&&!ctx.music.started)ctx.startMusic()},{once:false});
ctx.listen(document, 'keydown',(e: KeyboardEvent)=>{if(e.key==='Tab')document.body.classList.add('kbd')});
ctx.listen(document, 'touchstart',()=>{if(ctx.musicOn&&!ctx.music.started)ctx.startMusic()},{passive:true});
{const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
  const apply=()=>{ctx.reduced=mq.matches;document.body.classList.toggle('reduced-motion',mq.matches)};
  apply();if(mq.addEventListener)mq.addEventListener('change',apply)}
startFirstHint(ctx);
  return { destroy: () => { stopFirstHint(); ctx.destroyListeners("ui/toastMusic"); } };
}
