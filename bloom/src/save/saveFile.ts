// Install, backup copy, save-file download/load/validate/undo.
// Validation/migrations centralized in schema.ts; storage via
// GardenRepository (store.ts). Errors are explicit and shown.
import type { BloomContext, BloomModule, ParsedSave } from "../app/index";
import { escapeHTML } from "../core/format";
import { sanitizeGardenName } from "../state/index";
import { decodeBackupHash } from "./codec";
import { SAVE_SCHEMA_VERSION, validateSaveState } from "./schema";
import { trackSafely } from "../analytics/index";
import type { SaveState } from "../types";

/** Untrusted save-file JSON shape before schema validation. */
interface SaveFileData {
  kind?: string; app?: string; state?: unknown; save?: unknown;
  garden?: unknown; savedAt?: string; date?: string;
}

export function registerSaveFile(ctx: BloomContext): void {
ctx.doInstall = async function doInstall(){ctx.requestPersistentStorage();
 if(ctx.isStandalone()){ctx.toast('Already saved','torii');return}
 if(ctx.installPrompt){ctx.installPrompt.prompt();const r=await ctx.installPrompt.userChoice;
  if(r.outcome==='accepted')ctx.toast('Saved','torii');
  ctx.installPrompt=null;ctx.closeSheets();return}
 ctx.openSheet('installSheet')};
ctx.copyBackup = async function copyBackup(){(document.getElementById('menuNote') as HTMLElement).textContent='';
 const hash=await ctx.encodeBackupHash();
 trackSafely('backup_link',{compressed:hash.startsWith('#b='),url_length:hash.length});
 ctx.shareText(ctx.gardenName(),'Restore '+ctx.gardenName(),ctx.shareLink(hash),'Garden link copied. Keep it somewhere safe.')};
ctx.saveFileName = function saveFileName(){const slug=ctx.gardenName().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'garden';
 const d=new Date(),pad=(n: number)=>String(n).padStart(2,'0');
 return 'bloom-'+slug+'-'+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'.bloom.json'};
ctx.saveEnvelope = function saveEnvelope(state: SaveState){return{app:'Bloom',kind:'bloom-save',version:SAVE_SCHEMA_VERSION,savedAt:new Date().toISOString(),
 gardenName:ctx.gardenName(state),plots:state.cells.length,coins:state.coins,state}};
ctx.downloadSaveFile = async function downloadSaveFile(){if(ctx.visitMode){ctx.toast('Visiting '+ctx.gardenName(),'signpost');return}
 const text=JSON.stringify(ctx.saveEnvelope(ctx.S),null,2),name=ctx.saveFileName();
 const blob=new Blob([text],{type:'application/json'});
 try{const file=new File([blob],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/iPhone|iPad/.test(navigator.userAgent)){
   await navigator.share({files:[file],title:ctx.gardenName()});trackSafely('save_file',{method:'share'});return}}catch(e){
   if(e&&(e as {name?: string}).name==='AbortError')return}
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),4000);
 trackSafely('save_file',{method:'download'});ctx.toast('Save file ready','basket')};
ctx.loadError = function loadError(msg?: string){const e=(document.getElementById('loadError') as HTMLElement);
 e.textContent=msg||'';e.classList.toggle('show',!!msg);
 if(msg){ctx.pendingLoad=null;(document.getElementById('loadPreview') as HTMLElement).classList.remove('show');
  (document.getElementById('loadReplaceBtn') as HTMLButtonElement).disabled=true;
  (document.getElementById('loadNewBtn') as HTMLButtonElement).disabled=true}};
ctx.validateSaveState = (raw: unknown): SaveState => validateSaveState(raw);
ctx.parseSaveText = async function parseSaveText(text?: string){
 const t=String(text||'').trim();
 if(!t)throw new Error('Choose a file or paste a backup link.');
 if(t.length>2000000)throw new Error('That file is too big.');
 const visit=t.match(/#(?:v|visit)=[^\s"'<>]+/);
 const hash=t.match(/#(?:b|backup|save)=[^\s"'<>]+/);
 if(hash){const h=hash[0].startsWith('#save=')?'#backup='+hash[0].slice(6):hash[0];
  try{return{state:ctx.validateSaveState(await decodeBackupHash(h)),savedAt:null}}catch(e){
   if(e&&/Bloom|plot|coin|plant|garden/.test((e as Error).message))throw e;
   throw new Error('That backup link did not open.')}}
 if(visit)throw new Error('That is a visit link, not a save. Ask for a backup link or save file.');
 let data: SaveFileData | null;
 try{data=JSON.parse(t)}catch{
  try{return{state:ctx.validateSaveState(await decodeBackupHash('#backup='+t.replace(/\s+/g,''))),savedAt:null}}
  catch{throw new Error('That file did not open. Use a Bloom save file or backup link.')}}
 if(data&&(data.kind==='bloom-save'||data.app==='Bloom')&&data.state)
  return{state:ctx.validateSaveState(data.state),savedAt:data.savedAt||null};
 const nested=(data&&(data.state||data.save||data.garden)) as {cells?: unknown} | null | undefined;
 if(data&&nested&&nested.cells)return{state:ctx.validateSaveState(nested),savedAt:data.savedAt||data.date||null};
 return{state:ctx.validateSaveState(data),savedAt:(data&&data.savedAt)||null}};
ctx.fmtSaveDate = function fmtSaveDate(v?: string | null){if(!v)return'Date not saved';const d=new Date(v);
 if(isNaN(d.getTime()))return'Date not saved';
 return d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})+' '+
  d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})};
ctx.showLoadPreview = function showLoadPreview(parsed: ParsedSave,source?: string){
 ctx.pendingLoad=parsed;ctx.loadError('');
 const st=parsed.state,crops=st.cells.filter(c=>c.crop).length;
 const pv=(document.getElementById('loadPreview') as HTMLElement);
 pv.innerHTML='<b>'+escapeHTML(ctx.gardenName(st))+'</b><div class="lpGrid"><span>'+st.cells.length+' plots</span><span>'+
  st.coins+' coins</span><span>'+crops+' planted</span></div><small>'+
  (parsed.savedAt?'Saved '+escapeHTML(ctx.fmtSaveDate(parsed.savedAt))+(source?' \u00b7 '+escapeHTML(source):'')
   :(source?'From '+escapeHTML(source):'No date saved'))+'</small><small>Replace '+escapeHTML(ctx.gardenName())+' (undo after), or load it as a new garden.</small>'+
  (ctx.gardenStore.gardens.length>=ctx.MAX_GARDENS?'<small>'+ctx.MAX_GARDENS+' gardens is plenty. Replace this garden, or delete one first.</small>':'');
 pv.classList.add('show');(document.getElementById('loadReplaceBtn') as HTMLButtonElement).disabled=false;
 (document.getElementById('loadNewBtn') as HTMLButtonElement).disabled=ctx.gardenStore.gardens.length>=ctx.MAX_GARDENS};
ctx.previewSaveText = async function previewSaveText(text?: string,source?: string){
 try{ctx.showLoadPreview(await ctx.parseSaveText(text),source);trackSafely('load_preview',{source:source||'paste'})}
 catch(e){ctx.loadError((e as Error).message||'That save did not open.');trackSafely('load_error',{})}};
ctx.previewSaveFile = async function previewSaveFile(file?: File | null){
 if(!file)return;
 if(file.size>2000000){ctx.loadError('That file is too big.');return}
 try{const parsed=await ctx.parseSaveText(await file.text());
  if(!parsed.savedAt&&file.lastModified)parsed.savedAt=new Date(file.lastModified).toISOString();
  ctx.showLoadPreview(parsed,file.name);trackSafely('load_preview',{source:'file'})}
 catch(e){ctx.loadError((e as Error).message||'That file did not open.');trackSafely('load_error',{})}};
ctx.applyLoadedState = function applyLoadedState(state: SaveState,undoKind?: string){
 ctx.replaceState(state);ctx.visitMode=false;ctx.ownGardenBackup=null;ctx.visitNonce=null;
 (document.getElementById('visitBar') as HTMLElement).style.display='none';
 ctx.runStateMigrations();
 ctx.S.cells.map(c=>c.crop).filter(Boolean).forEach(ctx.ensureCropAtlas);
 ctx.armedSeed=null;ctx.selected=null;ctx.save();ctx.frameGarden(false);ctx.syncCurrentSeed();ctx.syncGardenNameUI();ctx.syncArmed();ctx.draw();
 document.title=ctx.gardenName()+' · Bloom'};
ctx.syncUndoLoadBtn = function syncUndoLoadBtn(){const b=document.getElementById('undoLoadBtn');if(!b)return;
 let has=false,kind='undo';try{has=!!ctx.saveRepository.readSlot('bloom-undo');
  kind=ctx.saveRepository.readSlot('bloom-undo-kind')||'undo'}catch(e){
  console.error('[bloom] undo slot read failed',e)}
 b.style.display=has?'flex':'none';b.textContent=kind==='redo'?'Redo load':'Undo load'};
ctx.replaceWithPendingLoad = function replaceWithPendingLoad(){
 if(!ctx.pendingLoad)return;
 try{ctx.saveRepository.writeSlotVerified('bloom-undo',JSON.stringify({savedAt:new Date().toISOString(),state:ctx.S}));
  ctx.saveRepository.writeSlotVerified('bloom-undo-kind','undo')}catch(e){
  console.error('[bloom] undo snapshot failed',e);
  ctx.loadError('Could not keep an undo copy, so nothing was replaced. Export a save file first.');return}
 const name=ctx.gardenName(ctx.pendingLoad.state);
 ctx.applyLoadedState(ctx.pendingLoad.state);ctx.pendingLoad=null;
 (document.getElementById('loadPaste') as HTMLTextAreaElement).value='';ctx.closeSheets();ctx.syncUndoLoadBtn();
 trackSafely('load_replace',{});ctx.toast(name+' loaded. Undo in Menu.'+(ctx.saveHealthy?'':' Not saved yet.'),'torii')};
ctx.undoLoad = function undoLoad(){
 let raw: {state?: unknown} | null=null;try{raw=JSON.parse(ctx.saveRepository.readSlot('bloom-undo')||'null')}catch(e){
  console.error('[bloom] undo slot read failed',e)}
 if(!raw||!raw.state){ctx.syncUndoLoadBtn();return}
 let kind='undo';try{kind=ctx.saveRepository.readSlot('bloom-undo-kind')||'undo'}catch(e){
  console.error('[bloom] undo kind read failed',e)}
 try{ctx.saveRepository.writeSlotVerified('bloom-undo',JSON.stringify({savedAt:new Date().toISOString(),state:ctx.S}));
  ctx.saveRepository.writeSlotVerified('bloom-undo-kind',kind==='undo'?'redo':'undo')}catch(e){
  console.error('[bloom] undo swap failed',e);ctx.toast('Undo did not open','signpost');return}
 try{ctx.applyLoadedState(ctx.validateSaveState(raw.state))}catch(e){ctx.toast('Undo did not open','signpost');return}
 ctx.closeSheets();ctx.syncUndoLoadBtn();trackSafely('load_undo',{kind});
 ctx.toast(kind==='undo'?'Back to your garden':'Loaded again','torii')};
ctx.openLoadSheet = function openLoadSheet(){if(ctx.visitMode){ctx.toast('Visiting '+ctx.gardenName(),'signpost');return}
 ctx.pendingLoad=null;ctx.loadError('');(document.getElementById('loadPreview') as HTMLElement).classList.remove('show');
 (document.getElementById('loadReplaceBtn') as HTMLButtonElement).disabled=true;
 (document.getElementById('loadNewBtn') as HTMLButtonElement).disabled=true;ctx.openSheet('loadSheet')};
ctx.loadAsNewGarden = function loadAsNewGarden(){
 if(!ctx.pendingLoad)return;
 const name=ctx.gardenName(ctx.pendingLoad.state);
 const id=ctx.createGarden(ctx.pendingLoad.state,name,'load');
 if(!id)return;
 ctx.pendingLoad=null;(document.getElementById('loadPaste') as HTMLTextAreaElement).value='';ctx.closeSheets();
 trackSafely('load_new_garden',{count:ctx.gardenStore.gardens.length});
 ctx.toast(ctx.gardenName()+' loaded as a new garden'+(ctx.saveHealthy?'':' Not saved yet.'),'torii')};
}

const CLEAR_DATA_COPY = "Your gardens live in this browser. "
  + "Clearing site data deletes them. "
  + "Keep a save file or backup link somewhere safe. "
  + "Each save file holds one garden.";

function addClearDataWarning(sheetId: string): void {
  const sheet = document.getElementById(sheetId);
  if (!sheet || sheet.querySelector("[data-clear-data-warning]")) return;
  const note = document.createElement("p");
  note.dataset.clearDataWarning = "true";
  note.textContent = CLEAR_DATA_COPY;
  note.style.cssText = "font-size:13px;line-height:1.45;margin:12px 0 0";
  const anchor = sheetId === "menuSheet"
    ? document.getElementById("menuNote") : null;
  if (anchor?.parentElement === sheet) sheet.insertBefore(note, anchor);
  else sheet.appendChild(note);
}

export function initSaveFile(ctx: BloomContext): BloomModule {
addClearDataWarning("menuSheet");
addClearDataWarning("loadSheet");
(document.getElementById('installBtn') as HTMLElement).onclick=ctx.doInstall;
(document.getElementById('backupBtn') as HTMLElement).onclick=ctx.copyBackup;
ctx.pendingLoad = null;
(document.getElementById('saveFileBtn') as HTMLElement).onclick=ctx.downloadSaveFile;
(document.getElementById('loadFileBtn') as HTMLElement).onclick=ctx.openLoadSheet;
(document.getElementById('undoLoadBtn') as HTMLElement).onclick=ctx.undoLoad;
(document.getElementById('loadPickBtn') as HTMLElement).onclick=()=>(document.getElementById('loadFileInput') as HTMLInputElement).click();
ctx.listen(document.getElementById('loadFileInput') as HTMLInputElement, 'change',(e: Event)=>{
 const input=e.target as HTMLInputElement;
 ctx.previewSaveFile(input.files&&input.files[0]);input.value=''});
(document.getElementById('loadCancelBtn') as HTMLElement).onclick=()=>{ctx.pendingLoad=null;ctx.openSheet('menuSheet')};
(document.getElementById('loadReplaceBtn') as HTMLElement).onclick=ctx.replaceWithPendingLoad;
ctx.loadPasteTimer = null;
ctx.listen(document.getElementById('loadPaste') as HTMLTextAreaElement, 'input',(e: Event)=>{
 clearTimeout(ctx.loadPasteTimer ?? undefined);const v=(e.target as HTMLTextAreaElement).value;
 if(!v.trim()){ctx.pendingLoad=null;ctx.loadError('');
  (document.getElementById('loadPreview') as HTMLElement).classList.remove('show');
  (document.getElementById('loadReplaceBtn') as HTMLButtonElement).disabled=true;
  (document.getElementById('loadNewBtn') as HTMLButtonElement).disabled=true;return}
 ctx.loadPasteTimer=setTimeout(()=>ctx.previewSaveText(v,'pasted link'),350)});
{const drop=(document.getElementById('loadDrop') as HTMLElement);
 ['dragenter','dragover'].forEach(ev=>ctx.listen(drop, ev,(e: DragEvent)=>{
  e.preventDefault();drop.classList.add('drag')}));
 ['dragleave','drop'].forEach(ev=>ctx.listen(drop, ev,(e: DragEvent)=>{
  e.preventDefault();drop.classList.remove('drag')}));
 ctx.listen(drop, 'drop',(e: DragEvent)=>{const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
  if(f)ctx.previewSaveFile(f);else{const t=e.dataTransfer&&e.dataTransfer.getData('text');
   if(t)ctx.previewSaveText(t,'dropped link')}});
 ctx.listen(window, 'dragover',(e: DragEvent)=>e.preventDefault());
 ctx.listen(window, 'drop',(e: DragEvent)=>{e.preventDefault();
  const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
  if(f&&!(document.getElementById('loadSheet') as HTMLElement).classList.contains('open')){ctx.openLoadSheet();ctx.previewSaveFile(f)}})}
ctx.syncUndoLoadBtn();
(document.getElementById('loadNewBtn') as HTMLElement).onclick=ctx.loadAsNewGarden;
  return { destroy: () => ctx.destroyListeners("save/saveFile") };
}
