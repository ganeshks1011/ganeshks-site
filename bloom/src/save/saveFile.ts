// Install, backup copy, save-file download/load/validate/undo.
// Validation/migrations centralized in schema.ts; storage via
// GardenRepository (store.ts). Errors are explicit and shown.
import type { BloomContext, BloomModule } from "../app/context";
import { escapeHTML } from "../core/format";
import { sanitizeGardenName } from "../state/land";
import { decodeBackupHash } from "./codec";
import { validateSaveState } from "./schema";
import { track } from "../systems/analytics";
import type { SaveState } from "../types";

export function registerSaveFile(ctx: BloomContext): void {
ctx.doInstall = async function doInstall(){ctx.requestPersistentStorage();
 if(ctx.isStandalone()){ctx.toast('Already saved','torii');return}
 if(ctx.installPrompt){ctx.installPrompt.prompt();const r=await ctx.installPrompt.userChoice;
  if(r.outcome==='accepted')ctx.toast('Saved','torii');
  ctx.installPrompt=null;ctx.closeSheets();return}
 ctx.toast('Share \u2192 Add to Home Screen','torii')};
ctx.copyBackup = async function copyBackup(){(document.getElementById('menuNote') as any).textContent='';
 const hash=await ctx.encodeBackupHash();
 track('backup_link',{compressed:hash.startsWith('#b='),url_length:hash.length});
 ctx.shareText(ctx.gardenName(),'Restore '+ctx.gardenName(),ctx.shareLink(hash),'Garden link copied. Keep it somewhere safe.')};
ctx.saveFileName = function saveFileName(){const slug=ctx.gardenName().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'garden';
 const d: any=new Date(),pad=(n?: any)=>String(n).padStart(2,'0');
 return 'bloom-'+slug+'-'+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'.bloom.json'};
ctx.saveEnvelope = function saveEnvelope(state?: any){return{app:'Bloom',kind:'bloom-save',version:3,savedAt:new Date().toISOString(),
 gardenName:ctx.gardenName(state),plots:state.cells.length,coins:state.coins,state}};
ctx.downloadSaveFile = async function downloadSaveFile(){if(ctx.visitMode){ctx.toast('Visiting '+ctx.gardenName(),'signpost');return}
 const text=JSON.stringify(ctx.saveEnvelope(ctx.S),null,2),name=ctx.saveFileName();
 const blob: any=new Blob([text],{type:'application/json'});
 try{const file: any=new File([blob],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/iPhone|iPad/.test(navigator.userAgent)){
   await navigator.share({files:[file],title:ctx.gardenName()});track('save_file',{method:'share'});return}}catch(e: any){
   if(e&&e.name==='AbortError')return}
 const url=URL.createObjectURL(blob),a=(document.createElement('a') as any);
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),4000);
 track('save_file',{method:'download'});ctx.toast('Save file ready','basket')};
ctx.loadError = function loadError(msg?: any){const e=(document.getElementById('loadError') as any);
 e.textContent=msg||'';e.classList.toggle('show',!!msg);
 if(msg){ctx.pendingLoad=null;(document.getElementById('loadPreview') as any).classList.remove('show');
  (document.getElementById('loadReplaceBtn') as any).disabled=true;
  (document.getElementById('loadNewBtn') as any).disabled=true}};
ctx.validateSaveState = (raw: unknown): SaveState => validateSaveState(raw);
ctx.parseSaveText = async function parseSaveText(text?: any){
 const t=String(text||'').trim();
 if(!t)throw new Error('Choose a file or paste a backup link.');
 if(t.length>2000000)throw new Error('That file is too big.');
 const visit=t.match(/#(?:v|visit)=[^\s"'<>]+/);
 const hash=t.match(/#(?:b|backup|save)=[^\s"'<>]+/);
 if(hash){const h=hash[0].startsWith('#save=')?'#backup='+hash[0].slice(6):hash[0];
  try{return{state:ctx.validateSaveState(await decodeBackupHash(h)),savedAt:null}}catch(e: any){
   if(e&&/Bloom|plot|coin|plant|garden/.test(e.message))throw e;
   throw new Error('That backup link did not open.')}}
 if(visit)throw new Error('That is a visit link, not a save. Ask for a backup link or save file.');
 let data: any;
 try{data=JSON.parse(t)}catch(e: any){
  try{return{state:ctx.validateSaveState(await decodeBackupHash('#backup='+t.replace(/\s+/g,''))),savedAt:null}}
  catch(e2: any){throw new Error('That file did not open. Use a Bloom save file or backup link.')}}
 if(data&&(data.kind==='bloom-save'||data.app==='Bloom')&&data.state)
  return{state:ctx.validateSaveState(data.state),savedAt:data.savedAt||null};
 const nested=data&&(data.state||data.save||data.garden);
 if(nested&&nested.cells)return{state:ctx.validateSaveState(nested),savedAt:data.savedAt||data.date||null};
 return{state:ctx.validateSaveState(data),savedAt:(data&&data.savedAt)||null}};
ctx.fmtSaveDate = function fmtSaveDate(v?: any){if(!v)return'Date not saved';const d: any=new Date(v);
 if(isNaN(d.getTime()))return'Date not saved';
 return d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})+' '+
  d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})};
ctx.showLoadPreview = function showLoadPreview(parsed?: any,source?: any){
 ctx.pendingLoad=parsed;ctx.loadError('');
 const st=parsed.state,crops=st.cells.filter((c?: any)=>c.crop).length;
 const pv=(document.getElementById('loadPreview') as any);
 pv.innerHTML='<b>'+escapeHTML(ctx.gardenName(st))+'</b><div class="lpGrid"><span>'+st.cells.length+' plots</span><span>'+
  st.coins+' coins</span><span>'+crops+' planted</span></div><small>'+
  (parsed.savedAt?'Saved '+escapeHTML(ctx.fmtSaveDate(parsed.savedAt))+(source?' \u00b7 '+escapeHTML(source):'')
   :(source?'From '+escapeHTML(source):'No date saved'))+'</small><small>Replace '+escapeHTML(ctx.gardenName())+' (undo after), or load it as a new garden.</small>';
 pv.classList.add('show');(document.getElementById('loadReplaceBtn') as any).disabled=false;
 (document.getElementById('loadNewBtn') as any).disabled=ctx.gardenStore.gardens.length>=ctx.MAX_GARDENS};
ctx.previewSaveText = async function previewSaveText(text?: any,source?: any){
 try{ctx.showLoadPreview(await ctx.parseSaveText(text),source);track('load_preview',{source:source||'paste'})}
 catch(e: any){ctx.loadError(e.message||'That save did not open.');track('load_error',{})}};
ctx.previewSaveFile = async function previewSaveFile(file?: any){
 if(!file)return;
 if(file.size>2000000){ctx.loadError('That file is too big.');return}
 try{const parsed=await ctx.parseSaveText(await file.text());
  if(!parsed.savedAt&&file.lastModified)parsed.savedAt=new Date(file.lastModified).toISOString();
  ctx.showLoadPreview(parsed,file.name);track('load_preview',{source:'file'})}
 catch(e: any){ctx.loadError(e.message||'That file did not open.');track('load_error',{})}};
ctx.applyLoadedState = function applyLoadedState(state?: any,undoKind?: any){
 ctx.replaceState(state);ctx.visitMode=false;ctx.ownGardenBackup=null;ctx.visitNonce=null;
 (document.getElementById('visitBar') as any).style.display='none';
 ctx.runStateMigrations();
 ctx.S.cells.map((c?: any)=>c.crop).filter(Boolean).forEach(ctx.ensureCropAtlas);
 ctx.armedSeed=null;ctx.selected=null;ctx.save();ctx.frameGarden(false);ctx.syncCurrentSeed();ctx.syncGardenNameUI();ctx.syncArmed();ctx.draw();
 document.title=ctx.gardenName()+' · Bloom'};
ctx.syncUndoLoadBtn = function syncUndoLoadBtn(){const b=(document.getElementById('undoLoadBtn') as any);if(!b)return;
 let has=false,kind='undo';try{has=!!(localStorage.getItem('bloom-undo') as any);
  kind=(localStorage.getItem('bloom-undo-kind') as any)||'undo'}catch(e: any){}
 b.style.display=has?'flex':'none';b.textContent=kind==='redo'?'Redo load':'Undo load'};
ctx.replaceWithPendingLoad = function replaceWithPendingLoad(){
 if(!ctx.pendingLoad)return;
 try{localStorage.setItem('bloom-undo',JSON.stringify({savedAt:new Date().toISOString(),state:ctx.S}));
  localStorage.setItem('bloom-undo-kind','undo')}catch(e: any){}
 const name=ctx.gardenName(ctx.pendingLoad.state);
 ctx.applyLoadedState(ctx.pendingLoad.state);ctx.pendingLoad=null;
 (document.getElementById('loadPaste') as any).value='';ctx.closeSheets();ctx.syncUndoLoadBtn();
 track('load_replace',{});ctx.toast(name+' loaded. Undo in Menu.','torii')};
ctx.undoLoad = function undoLoad(){
 let raw: any=null;try{raw=JSON.parse((localStorage.getItem('bloom-undo') as any))}catch(e: any){}
 if(!raw||!raw.state){ctx.syncUndoLoadBtn();return}
 let kind='undo';try{kind=(localStorage.getItem('bloom-undo-kind') as any)||'undo'}catch(e: any){}
 try{localStorage.setItem('bloom-undo',JSON.stringify({savedAt:new Date().toISOString(),state:ctx.S}));
  localStorage.setItem('bloom-undo-kind',kind==='undo'?'redo':'undo')}catch(e: any){}
 try{ctx.applyLoadedState(ctx.validateSaveState(raw.state))}catch(e: any){ctx.toast('Undo did not open','signpost');return}
 ctx.closeSheets();ctx.syncUndoLoadBtn();track('load_undo',{kind});
 ctx.toast(kind==='undo'?'Back to your garden':'Loaded again','torii')};
ctx.openLoadSheet = function openLoadSheet(){if(ctx.visitMode){ctx.toast('Visiting '+ctx.gardenName(),'signpost');return}
 ctx.pendingLoad=null;ctx.loadError('');(document.getElementById('loadPreview') as any).classList.remove('show');
 (document.getElementById('loadReplaceBtn') as any).disabled=true;
 (document.getElementById('loadNewBtn') as any).disabled=true;ctx.openSheet('loadSheet')};
ctx.loadAsNewGarden = function loadAsNewGarden(){
 if(!ctx.pendingLoad)return;
 const name=ctx.gardenName(ctx.pendingLoad.state);
 const id=ctx.createGarden(ctx.pendingLoad.state,name,'load');
 if(!id)return;
 ctx.pendingLoad=null;(document.getElementById('loadPaste') as any).value='';ctx.closeSheets();
 track('load_new_garden',{count:ctx.gardenStore.gardens.length});
 ctx.toast(ctx.gardenName()+' loaded as a new garden','torii')};
}

export function initSaveFile(ctx: BloomContext): BloomModule {
(document.getElementById('installBtn') as any).onclick=ctx.doInstall;
(document.getElementById('installNowBtn') as any).onclick=ctx.doInstall;
(document.getElementById('tomorrowInstallBtn') as any).onclick=()=>ctx.openSheet('installSheet');
(document.getElementById('backupBtn') as any).onclick=ctx.copyBackup;
(document.getElementById('installBackupBtn') as any).onclick=ctx.copyBackup;
ctx.pendingLoad = null;
(document.getElementById('saveFileBtn') as any).onclick=ctx.downloadSaveFile;
(document.getElementById('loadFileBtn') as any).onclick=ctx.openLoadSheet;
(document.getElementById('undoLoadBtn') as any).onclick=ctx.undoLoad;
(document.getElementById('loadPickBtn') as any).onclick=()=>(document.getElementById('loadFileInput') as any).click();
ctx.listen((document.getElementById('loadFileInput') as any), 'change',(e?: any)=>{
 ctx.previewSaveFile(e.target.files&&e.target.files[0]);e.target.value=''});
(document.getElementById('loadCancelBtn') as any).onclick=()=>{ctx.pendingLoad=null;ctx.openSheet('menuSheet')};
(document.getElementById('loadReplaceBtn') as any).onclick=ctx.replaceWithPendingLoad;
ctx.loadPasteTimer = null;
ctx.listen((document.getElementById('loadPaste') as any), 'input',(e?: any)=>{
 clearTimeout(ctx.loadPasteTimer);const v=e.target.value;
 if(!v.trim()){ctx.pendingLoad=null;ctx.loadError('');
  (document.getElementById('loadPreview') as any).classList.remove('show');
  (document.getElementById('loadReplaceBtn') as any).disabled=true;
  (document.getElementById('loadNewBtn') as any).disabled=true;return}
 ctx.loadPasteTimer=setTimeout(()=>ctx.previewSaveText(v,'pasted link'),350)});
{const drop=(document.getElementById('loadDrop') as any);
 ['dragenter','dragover'].forEach((ev?: any)=>ctx.listen(drop, ev,(e?: any)=>{
  e.preventDefault();drop.classList.add('drag')}));
 ['dragleave','drop'].forEach((ev?: any)=>ctx.listen(drop, ev,(e?: any)=>{
  e.preventDefault();drop.classList.remove('drag')}));
 ctx.listen(drop, 'drop',(e?: any)=>{const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
  if(f)ctx.previewSaveFile(f);else{const t=e.dataTransfer&&e.dataTransfer.getData('text');
   if(t)ctx.previewSaveText(t,'dropped link')}});
 ctx.listen(window, 'dragover',(e?: any)=>e.preventDefault());
 ctx.listen(window, 'drop',(e?: any)=>{e.preventDefault();
  const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
  if(f&&!(document.getElementById('loadSheet') as any).classList.contains('open')){ctx.openLoadSheet();ctx.previewSaveFile(f)}})}
ctx.syncUndoLoadBtn();
(document.getElementById('loadNewBtn') as any).onclick=ctx.loadAsNewGarden;
  return { destroy: () => ctx.destroyListeners("save/saveFile") };
}
