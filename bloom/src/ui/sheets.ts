// Sheet controller wiring, menu icons, garden name, install.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: any = cellCentre__raw;
import { frameOf as frameOf__raw, iconHTML as iconHTML__raw } from "../assets";
const frameOf: any = frameOf__raw;
const iconHTML: any = iconHTML__raw;
import { displayName as displayName__raw } from "../plants/catalog";
const displayName: any = displayName__raw;
import { escapeHTML as escapeHTML__raw } from "../core/format";
const escapeHTML: any = escapeHTML__raw;
import { DEFAULT_GARDEN_NAME as DEFAULT_GARDEN_NAME__raw, MAX_GARDEN_NAME as MAX_GARDEN_NAME__raw, cleanGardenNameInput as cleanGardenNameInput__raw, sanitizeGardenName as sanitizeGardenName__raw } from "../state/land";
const DEFAULT_GARDEN_NAME: any = DEFAULT_GARDEN_NAME__raw;
const MAX_GARDEN_NAME: any = MAX_GARDEN_NAME__raw;
const cleanGardenNameInput: any = cleanGardenNameInput__raw;
const sanitizeGardenName: any = sanitizeGardenName__raw;
import { textToB64Url as textToB64Url__raw } from "../save/codec";
const textToB64Url: any = textToB64Url__raw;
import { track as track__raw, trackScreen as trackScreen__raw } from "../systems/analytics";
const track: any = track__raw;
const trackScreen: any = trackScreen__raw;
import { SheetController as SheetController__raw } from "./components/BottomSheet";
const SheetController: any = SheetController__raw;
import { modalGuard } from "./modal";

export function registerSheets(ctx: BloomContext): void {
ctx.openSheet = function openSheet(id?: any){if(typeof ctx.hidePicker==='function')ctx.hidePicker();ctx.sheetController.open(id)};
ctx.closeSheets = function closeSheets(){ctx.sheetController.close()};
ctx.renderSeedGrid = function renderSeedGrid(){ctx.showPicker(null)};
const MENU_SVG: Record<string,string> = {
 target:'<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="3.4" fill="currentColor"/>',
 book:'<path d="M5 4h13v16H5z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8 8h7M8 12h7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 download:'<path d="M12 4v10m0 0 5-5m-5 5-5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
 upload:'<path d="M12 15V5m0 0 5 5m-5-5-5 5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
 phone:'<rect x="7" y="3" width="10" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M10.5 18h3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
 bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15zM10 21h4" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
 music:'<path d="M9 18V6l10-2v11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.8" fill="currentColor"/><circle cx="16.5" cy="15" r="2.8" fill="currentColor"/>',
 leaf:'<path d="M5 19C5 10 11 4 20 4c0 9-5 15-13 15l-2 1z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><path d="M5 19C8 14 12 10 17 7" fill="none" stroke="currentColor" stroke-width="2"/>',
 chart:'<path d="M5 20V10M12 20V4M19 20v-7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
 pencil:'<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
 grid:'<rect x="4" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor"/>',
 postcard:'<rect x="3" y="6" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2.3"/><circle cx="8" cy="10.5" r="1.6" fill="currentColor"/><path d="M4 17l5-4 4 3 3-2 4 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
 envelope:'<rect x="3" y="6" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
 share:'<circle cx="6" cy="12" r="2.6" fill="currentColor"/><circle cx="17" cy="5.5" r="2.6" fill="currentColor"/><circle cx="17" cy="18.5" r="2.6" fill="currentColor"/><path d="M8.3 10.8 14.7 6.7M8.3 13.2l6.4 4.1" stroke="currentColor" stroke-width="2.2"/>'};
ctx.menuSvgIcon = function menuSvgIcon(name: string){
 return '<span class="mIcon menuSvg" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24">'+(MENU_SVG[name]||MENU_SVG.target)+'</svg></span>'};
ctx.menuIcon = function menuIcon(name?: any){const f=frameOf(name);
 const w=f&&f[4]>f[3]?Math.max(12,Math.round(26*f[3]/f[4])):26;
 return '<span class="mIcon">'+iconHTML(name,w)+'</span>'};
ctx.fillMenuIcons = function fillMenuIcons(){if(ctx.menuIconsDone)return;ctx.menuIconsDone=true;
 (document.querySelectorAll('#menuSheet [data-svg]') as any).forEach((b?: any)=>{
  if(!b.querySelector('.mIcon'))b.insertAdjacentHTML('afterbegin',ctx.menuSvgIcon(b.dataset.svg))});
 (document.querySelectorAll('#menuSheet [data-icon],#howToSheet [data-icon]') as any).forEach((b?: any)=>{
  const size=Number(b.dataset.iconSize||0);
  if(size){const art=document.createElement('span');art.innerHTML=iconHTML(b.dataset.icon,size);b.prepend(art)}
  else b.innerHTML=ctx.menuIcon(b.dataset.icon)+b.textContent});
 (document.getElementById('installHero') as any).innerHTML=iconHTML('torii',64);
 (document.getElementById('beeRow') as any).innerHTML=iconHTML('ajisai',36,true)+' \u00d7 '+iconHTML('ichigo',36,true)+
  ' \u2192 '+iconHTML('flowers_purple',36,true)+' Sakura Ajisai '+
  '<span class="chip">'+iconHTML('coin',18,true)+'40</span>'};
ctx.syncGardenNameUI = function syncGardenNameUI(){
 const name=ctx.gardenName(),btn=(document.getElementById('gardenNameBtn') as any);
 if(btn)btn.innerHTML=ctx.menuSvgIcon('pencil')+'<span class="gName">Rename garden</span>';
 const gb=(document.getElementById('gardensBtn') as any);
 if(gb&&typeof ctx.gardenStore!=='undefined'&&ctx.gardenStore)gb.innerHTML=
  ctx.menuSvgIcon('grid')+'<span class="gName">Switch garden'+(ctx.gardenStore.gardens.length>1?' ('+ctx.gardenStore.gardens.length+')':'')+'</span>';
 const mt=(document.getElementById('menuTitle') as any);if(mt)mt.textContent=name;
 const tt=(document.getElementById('tomorrowTitle') as any);if(tt)tt.textContent='Goals';
 const pt=(document.getElementById('postcardTitle') as any);if(pt)pt.textContent='Postcard';
 if(!ctx.visitMode)document.title=name+' \u00b7 Bloom'};
ctx.syncGardenNameCount = function syncGardenNameCount(){
 const input=(document.getElementById('gardenNameInput') as any);
 (document.getElementById('gardenNameCount') as any).textContent=[...input.value].length+'/'+MAX_GARDEN_NAME};
ctx.openGardenName = function openGardenName(source?: any,targetId?: any){
 ctx.gardenNameSource=source||'menu';ctx.nameTargetId=targetId||null;
 if(ctx.visitMode){ctx.toast('Visiting '+ctx.gardenName(),'signpost');return}
 ctx.fillMenuIcons();
 (document.getElementById('nameSignIcon') as any).innerHTML=iconHTML('signpost',44);
 const input=(document.getElementById('gardenNameInput') as any);
 const target=ctx.nameTargetId?ctx.gardenStore.gardens.find((g?: any)=>g.id===ctx.nameTargetId):null;
 input.value=target?ctx.gardenName(target.state):ctx.gardenName();
 ctx.syncGardenNameCount();ctx.openSheet('nameSheet');
 track('garden_name_open',{source:ctx.gardenNameSource});
 setTimeout(()=>{try{input.focus({preventScroll:true});input.select()}catch(e: any){}},360)};
ctx.saveGardenName = function saveGardenName(){
 const input=(document.getElementById('gardenNameInput') as any);
 // Rename uniquifies against every other garden (self excluded,
 // so keeping your own name never becomes "Name 2").
 const name=ctx.uniqueGardenName(sanitizeGardenName(input.value),
  ctx.nameTargetId||ctx.activeGardenId);
 if(ctx.nameTargetId&&ctx.nameTargetId!==ctx.activeGardenId){
  const target=ctx.gardenStore.gardens.find((g?: any)=>g.id===ctx.nameTargetId);
  if(target){target.state.gardenName=name;target.updatedAt=new Date().toISOString();
   ctx.gardenJson.delete(target.id);ctx.persistGardens()}
  ctx.nameTargetId=null;ctx.renderGardens();ctx.openSheet('gardensSheet');
  ctx.toast(name,'signpost');ctx.pluck(784);ctx.buzz(12);
  track('garden_named',{source:ctx.gardenNameSource,length:[...name].length,
   is_default:name===DEFAULT_GARDEN_NAME});return}
 ctx.nameTargetId=null;
 const blankName=!input.value.trim();
 ctx.S.gardenName=name;ctx.save();ctx.syncGardenNameUI();
 if(ctx.gardenNameSource==='gardens'){ctx.renderGardens();ctx.openSheet('gardensSheet')}
 else ctx.closeSheets();
 ctx.draw();
 ctx.toast(blankName?'Name kept as '+name:name,'signpost');ctx.pluck(784);ctx.buzz(12);
 track('garden_named',{source:ctx.gardenNameSource,length:[...name].length,
  is_default:name===DEFAULT_GARDEN_NAME})};
ctx.syncTimeButtons = function syncTimeButtons(){const b=(document.getElementById('seasonBtn') as any);
 const v=ctx.S.seasonPreview?ctx.S.seasonPreview[0].toUpperCase()+ctx.S.seasonPreview.slice(1):'Auto';
 const label=b.querySelector('.menuLabel');(label||b).textContent='Season look \u00b7 '+v;
 b.setAttribute('aria-label','Season preview, '+v+'. Tap to change')};
}

export function initSheets(ctx: BloomContext): BloomModule {
ctx.sheets = ['marketSheet','landSheet','todaySheet','basketSheet','menuSheet','beeSheet','plantSheet','tomorrowSheet','installSheet','requestSheet','levelSheet','nameSheet','postcardSheet','loadSheet','gardensSheet','howToSheet'];
ctx.sheetEls = ctx.sheets.map((id?: any)=>(document.getElementById(id) as any));
ctx.sheetController = new SheetController(ctx.sheetEls,
 (id?: any)=>trackScreen(id.replace('Sheet','')),
 ()=>{ctx.selected=null;trackScreen('garden');
  if(window.__plantTimer){clearInterval(window.__plantTimer);window.__plantTimer=null}
  try{window.scrollTo(0,0);(document.activeElement as HTMLElement)?.blur?.();ctx.resize();requestAnimationFrame(()=>{window.scrollTo(0,0);(document.activeElement as HTMLElement)?.blur?.();ctx.resize();ctx.draw()});if(ctx.S.cells.length<=18)ctx.frameGarden(false);ctx.draw()}catch(e: any){}});
// Note the tapped control before its click handler opens a dialog,
// so focus can return to it even when touch never focused it.
ctx.listen(document, 'click',(e?: any)=>{
 const control=e.target&&e.target.closest&&
  e.target.closest('button,a[href],input,select,[tabindex]');
 modalGuard.noteOpener(control&&!control.closest('.sheet,#picker')
  ?control:null)},true);
// One keyboard owner for every modal (PR-069/PR-087): Escape closes
// the topmost dialog (picker before sheets), Tab stays trapped
// inside it. Background inert + focus return live in modal.ts.
ctx.listen(document, 'keydown',(e?: any)=>{
 const pickerOpen=ctx.picker&&ctx.picker.classList.contains('open');
 const open=pickerOpen?ctx.picker:(document.querySelector('.sheet.open') as any);
 if(!open)return;
 if(e.key==='Escape'){e.preventDefault();
  if(pickerOpen){ctx.hidePicker();ctx.draw()}else ctx.closeSheets();return}
 modalGuard.trapTab(e,open)});
(document.querySelectorAll('[data-close]') as any).forEach((b?: any)=>b.onclick=ctx.closeSheets);
(document.getElementById('seedsBtn') as any).onclick=()=>{ctx.selected=null;ctx.showPicker(null)};
(document.getElementById('modeSowIcon') as any).innerHTML=iconHTML('sakura_sprout',32);
(document.getElementById('modeWaterIcon') as any).innerHTML=iconHTML('droplet',32);
(document.getElementById('modeHarvestIcon') as any).innerHTML=iconHTML('basket',32);
(document.querySelectorAll('.modeBtn') as any).forEach((b?: any)=>b.onclick=()=>{
 ctx.clearToast(); // a mode switch never inherits a stale toast or queued hint
 if(b.dataset.mode==='sow'&&ctx.boyMode==='sow'){ctx.jumpToNextSowTarget();return}
 if(b.dataset.mode==='water'&&ctx.boyMode==='water'){ctx.jumpToNextThirsty();return}
 ctx.setBoyMode(b.dataset.mode,true);ctx.pluck(659);ctx.buzz(8);
 if(b.dataset.mode==='sow'){ctx.sowFocusKey=null;ctx.hint(ctx.sowHintText());
  const targets=ctx.sowTargets();
  const anyVisible=targets.some((cell?: any)=>{const c=cellCentre(cell),sp=ctx.toScreen(c[0],c[1]);
   return sp[0]>40&&sp[0]<ctx.VW-40&&sp[1]>110&&sp[1]<ctx.VH-170});
  if(targets.length&&!anyVisible)ctx.jumpToNextSowTarget()}
 if(b.dataset.mode==='water'){ctx.waterFocusKey=null;
  const targets=ctx.thirstyTargets();
  ctx.hint(targets.length?'Tap thirsty crop \u00b7 '+targets.length:'All watered');
  const anyVisible=targets.some((cell?: any)=>{const c=cellCentre(cell),sp=ctx.toScreen(c[0],c[1]);
   return sp[0]>40&&sp[0]<ctx.VW-40&&sp[1]>110&&sp[1]<ctx.VH-170});
  if(targets.length&&!anyVisible)ctx.jumpToNextThirsty()}
 ctx.draw()});
ctx._bb = (document.getElementById('basketBtn') as any);
if(ctx._bb)ctx._bb.onclick=()=>{ctx.updateOrder();ctx.openSheet('basketSheet')};
ctx.menuIconsDone = false;
ctx.gardenNameSource = 'menu';
ctx.nameTargetId = null;
(document.getElementById('gardenNameBtn') as any).onclick=()=>ctx.openGardenName('menu');
(document.getElementById('gardenNameSave') as any).onclick=ctx.saveGardenName;
(document.getElementById('gardenNameDefault') as any).onclick=()=>{
 const input=(document.getElementById('gardenNameInput') as any);
 input.value=DEFAULT_GARDEN_NAME;ctx.syncGardenNameCount();input.focus({preventScroll:true})};
ctx.listen((document.getElementById('gardenNameInput') as any), 'input',(e?: any)=>{
 const clean=cleanGardenNameInput(e.target.value);
 if(clean!==e.target.value)e.target.value=clean;
 ctx.syncGardenNameCount()});
ctx.listen((document.getElementById('gardenNameInput') as any), 'keydown',(e?: any)=>{
 if(e.key==='Enter'){e.preventDefault();ctx.saveGardenName()}});
(document.getElementById('levelBtn') as any).onclick=()=>{ctx.showLevel();ctx.pluck(659)};
(document.getElementById('menuBtn') as any).onclick=()=>{ctx.fillMenuIcons();ctx.syncTimeButtons();
 const rq=ctx.currentRequest();
 (document.getElementById('requestBtn') as any).innerHTML=
  ctx.menuIcon(rq?rq.icon:'animal_cat_idle')+'Animal wants';
 (document.getElementById('menuNote') as any).textContent='';ctx.syncGardenNameUI();if(typeof ctx.syncUndoLoadBtn==='function')ctx.syncUndoLoadBtn();ctx.syncUndoClearBtn();ctx.syncRequestBadge();ctx.openSheet('menuSheet')};
(document.getElementById('musicBtn') as any).onclick=()=>ctx.setMusic(!ctx.musicOn);
(document.getElementById('musicMenuBtn') as any).onclick=()=>ctx.setMusic(!ctx.musicOn);
ctx.syncMusicUI();
ctx.installPrompt = null;
ctx.listen(window, 'beforeinstallprompt',(e?: any)=>{e.preventDefault();ctx.installPrompt=e;track('install_prompt',{})});
ctx.listen(window, 'appinstalled',()=>track('install',{}));
(document.getElementById('installBtn') as any).onclick=async()=>{
 if(ctx.installPrompt){ctx.installPrompt.prompt();const r=await ctx.installPrompt.userChoice;
  track('install_choice',{outcome:r.outcome});if(r.outcome==='accepted')ctx.toast('Saved','torii');ctx.installPrompt=null;return}
 ctx.toast('Share \u2192 Add to Home Screen','torii')};
(document.getElementById('tomorrowBtn') as any).onclick=ctx.showTomorrow;
(document.getElementById('howToBtn') as any).onclick=()=>{ctx.fillMenuIcons();ctx.openSheet('howToSheet')};
{const help=document.getElementById('howToSheet') as any;
 const syncChevron=()=>{if(!help)return;
  help.classList.toggle('at-end',help.scrollTop+help.clientHeight>=help.scrollHeight-24)};
 if(help){ctx.listen(help,'scroll',syncChevron,{passive:true});
  new MutationObserver(syncChevron).observe(help,{attributes:true,attributeFilter:['class']});
  requestAnimationFrame(syncChevron)}}
(document.getElementById('postcardBtn') as any).onclick=()=>{ctx.toast('Making postcard','sakura_tree');ctx.postcard()};
(document.getElementById('giftBtn') as any).onclick=()=>{track('share',{kind:'gift'});const k=ctx.S.currentSeed||'ichigo';
 (document.getElementById('menuNote') as any).textContent='';
 ctx.shareText(ctx.gardenName()+' gift','A free '+displayName(k)+' seed from '+ctx.gardenName(),ctx.shareLink('#gift='+k+'.'+ctx.nonce()+'.'+textToB64Url(ctx.gardenName())),'Gift link copied')};
(document.getElementById('visitBtn') as any).onclick=()=>{track('share',{kind:'visit'});
 (document.getElementById('menuNote') as any).textContent='';
 ctx.shareText('Visit '+ctx.gardenName(),'Come and see '+ctx.gardenName()+'.',ctx.visitLink(),'Visit link copied')};
(document.getElementById('requestBtn') as any).onclick=()=>{const reqs: any=['Cat: Ajisai corner','Cat: three flowers','Cat: one golden crop','Cat: quiet water'];
 ctx.S.requestNote=reqs[ctx.S.cells.length%reqs.length];ctx.save();
 (document.getElementById('menuNote') as any).textContent=ctx.S.requestNote;ctx.toast('Cat request','animal_cat_idle')};
(document.getElementById('notifyBtn') as any).onclick=async()=>{if(!('Notification' in window)){
  ctx.toast('Notes unavailable here','droplet');return}
 const perm=await Notification.requestPermission();
 if(perm!=='granted'){ctx.toast('No note set','droplet');return}
 const next=ctx.S.cells.filter((c?: any)=>c.ripeAt).sort((a?: any,b?: any)=>a.ripeAt-b.ripeAt)[0];
 const delay=next?.ripeAt?Math.max(1000,Math.min(next.ripeAt-Date.now(),2147483647)):3600e3;
 setTimeout(()=>new Notification('Bloom',{body:'Some crops are ripe.'}),delay);
 ctx.toast('Ripe note set','droplet')};
ctx.syncTimeButtons();
(document.getElementById('seasonBtn') as any).onclick=()=>{
 const order: any=[null,'spring','summer','autumn','winter'];
 ctx.S.seasonPreview=order[(order.indexOf(ctx.S.seasonPreview||null)+1)%order.length];
 ctx.save();ctx.syncTimeButtons();ctx.applyAmbience(true);ctx.draw()};
  return { destroy: () => ctx.destroyListeners("ui/sheets") };
}
