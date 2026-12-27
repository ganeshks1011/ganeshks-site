// Gardens switcher UI, ripe reminder, gift/visit buttons.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { CROPS, displayName } from "../plants/catalog";
import { escapeHTML } from "../core/format";
import { MAX_GARDEN_NAME } from "../state/land";
import { textToB64Url } from "./codec";
import { trackSafely } from "../analytics/safety";

export function registerGardensUi(ctx: BloomContext): void {
const savedNote=(copy: string): string=>
 ctx.saveHealthy?copy:copy+' Not saved yet.';
const readDeletedGarden=(): any=>{
 try{const raw=JSON.parse(ctx.saveRepository.readSlot('bloom-deleted-garden')||'null');
  const g=raw&&raw.garden;
  if(!g||typeof g.id!=='string'||!g.state)return null;
  g.state=ctx.validateSaveState(g.state);
  return raw}catch(e: any){
  console.error('[bloom] deleted garden did not open',e);return null}};
ctx.drawGardenThumb = function drawGardenThumb(cv?: any,state?: any){
 const ctx=cv.getContext('2d'),W=cv.width,H=cv.height;
 ctx.fillStyle='#9dbb63';ctx.fillRect(0,0,W,H);
 const cells=state.cells||[];if(!cells.length)return;
 const pts=cells.map((c?: any)=>[(c.col-c.row)*24,(c.col+c.row)*12]);
 const xs=pts.map((p?: any)=>p[0]),ys=pts.map((p?: any)=>p[1]);
 const minX=Math.min(...xs)-24,maxX=Math.max(...xs)+24;
 const minY=Math.min(...ys)-12,maxY=Math.max(...ys)+12;
 const sc=Math.min(W/(maxX-minX),H/(maxY-minY))*.94;
 const ox=W/2-(minX+maxX)/2*sc,oy=H/2-(minY+maxY)/2*sc;
 cells.forEach((c?: any,i?: any)=>{const x=pts[i][0]*sc+ox,y=pts[i][1]*sc+oy,w=24*sc,h=12*sc;
  ctx.beginPath();ctx.moveTo(x,y-h);ctx.lineTo(x+w,y);ctx.lineTo(x,y+h);ctx.lineTo(x-w,y);
  ctx.closePath();
  ctx.fillStyle=c.type==='pond'||c.type==='paddy'?'#7fb3d9':
   c.type==='irrigation'?'#a8c8e0':'#8a6a48';ctx.fill();
  ctx.strokeStyle='#6e543a';ctx.lineWidth=1;ctx.stroke();
  if(c.crop){const crop=CROPS[c.crop];
   ctx.fillStyle=c.stage==='ripe'?'#e9b842':
    (crop&&ctx.FAMILY_COLORS[crop.family])||'#4e9a51';
   const r=Math.max(2,(c.stage==='ripe'?7:c.stage==='young'?5:3.5)*sc);
   ctx.beginPath();ctx.arc(x,y-h*.4,r,0,7);ctx.fill()}})};
ctx.renderGardens = function renderGardens(){
 const list=(document.getElementById('gardenList') as any);if(!list)return;
 const only=ctx.gardenStore.gardens.length<=1;
 list.innerHTML=ctx.gardenStore.gardens.map((g?: any)=>{
  const here=g.id===ctx.activeGardenId;
  const st=here&&!ctx.visitMode?ctx.S:g.state;
  const ripe=st.cells.filter((c?: any)=>c.stage==='ripe'&&c.crop).length;
  const confirming=ctx.pendingDeleteId===g.id;
  return '<div class="gardenRow'+(here?' active':'')+'">'+
   '<canvas class="gardenThumb" width="144" height="108" data-thumb="'+g.id+'"></canvas>'+
   '<div class="gardenMeta"><b>'+escapeHTML(ctx.gardenName(st))+'</b>'+
   '<span>'+st.cells.length+' plots \u00b7 '+st.coins.toLocaleString()+' coins'+
   (ripe?' \u00b7 '+ripe+' ripe':'')+'</span>'+
   (here?'<span class="gardenHere">You are here</span>':'')+'</div>'+
   '<div class="gardenActions">'+
   '<button data-act="open" data-id="'+g.id+'" class="primary"'+(here?' disabled':'')+'>'+
    (here?'Here':'Open')+'</button>'+
   '<button data-act="rename" data-id="'+g.id+'">Rename</button>'+
   '<button data-act="copy" data-id="'+g.id+'"'+
    (ctx.gardenStore.gardens.length>=ctx.MAX_GARDENS?' disabled':'')+'>Copy</button>'+
   '<button data-act="delete" data-id="'+g.id+'" class="'+
    (confirming?'confirm':'danger')+'"'+(only?' disabled':'')+'>'+
    (confirming?'Delete?':'Delete')+'</button>'+
   '</div></div>'}).join('');
 list.querySelectorAll('canvas[data-thumb]').forEach((cv?: any)=>{
  const g=ctx.gardenStore.gardens.find((x?: any)=>x.id===cv.dataset.thumb);
  if(g)ctx.drawGardenThumb(cv,
   g.id===ctx.activeGardenId&&!ctx.visitMode?ctx.S:g.state)});
 list.querySelectorAll('button[data-act]').forEach((b?: any)=>b.onclick=()=>{
  const id=b.dataset.id,act=b.dataset.act;
  if(act==='open')ctx.switchGarden(id);
  else if(act==='rename'){ctx.pendingDeleteId=null;ctx.openGardenName('gardens',id)}
  else if(act==='copy')ctx.duplicateGarden(id);
  else if(act==='delete'){
   if(ctx.pendingDeleteId!==id){ctx.pendingDeleteId=id;ctx.renderGardens();
    setTimeout(()=>{if(ctx.pendingDeleteId===id){ctx.pendingDeleteId=null;
     if((document.getElementById('gardensSheet') as any).classList.contains('open'))
      ctx.renderGardens()}},8000);return}
   ctx.deleteGarden(id)}});
 const nb=(document.getElementById('newGardenBtn') as any);
 nb.disabled=ctx.gardenStore.gardens.length>=ctx.MAX_GARDENS;
 nb.textContent=ctx.gardenStore.gardens.length>=ctx.MAX_GARDENS?
  ctx.MAX_GARDENS+' gardens is plenty':'New garden';
 const hasUndo=!!readDeletedGarden();
 (document.getElementById('undoDeleteBtn') as any).style.display=hasUndo?'block':'none';
 ctx.syncGardenNameUI()};
ctx.openGardens = function openGardens(source?: any){
 if(ctx.visitMode){ctx.toast('Visiting '+ctx.gardenName(),'signpost');return}
 ctx.pendingDeleteId=null;ctx.renderGardens();ctx.openSheet('gardensSheet');
 trackSafely('gardens_open',{source:source||'menu',count:ctx.gardenStore.gardens.length})};
ctx.switchGarden = function switchGarden(id?: any){
 if(id===ctx.activeGardenId)return;
 if(!ctx.activateGarden(id))return;
 ctx.pendingDeleteId=null;ctx.closeSheets();ctx.pluck(659);ctx.buzz(10);
 trackSafely('garden_switch',{count:ctx.gardenStore.gardens.length});
 ctx.toast(savedNote(ctx.gardenName()),'torii');ctx.hint('Tap ripe crop')};
ctx.duplicateGarden = function duplicateGarden(id?: any){
 const g=ctx.gardenStore.gardens.find((x?: any)=>x.id===id);if(!g)return;
 if(id===ctx.activeGardenId)ctx.save();
 const base=ctx.gardenName(g.state);
 const name=ctx.uniqueGardenName(
  [...base].slice(0,MAX_GARDEN_NAME-5).join('')+' copy');
 const nid=ctx.createGarden(ctx.cloneState(g.state),name,'duplicate');
 if(!nid)return;
 ctx.pendingDeleteId=null;ctx.closeSheets();
 trackSafely('garden_duplicate',{count:ctx.gardenStore.gardens.length});
 ctx.toast(savedNote(ctx.gardenName()+' ready'),'sakura_sprout')};
ctx.deleteGarden = function deleteGarden(id?: any){
 if(ctx.gardenStore.gardens.length<=1){ctx.toast('Keep one garden','signpost');return}
 const i=ctx.gardenStore.gardens.findIndex((g?: any)=>g.id===id);if(i<0)return;
 if(id===ctx.activeGardenId)ctx.save();
 const gone=ctx.gardenStore.gardens[i];
 try{ctx.saveRepository.writeSlotVerified('bloom-deleted-garden',
   JSON.stringify({garden:gone,index:i,wasActive:id===ctx.activeGardenId}))}
 catch(e: any){console.error('[bloom] delete undo snapshot failed',e);
  ctx.toast('Could not keep an undo copy, so nothing was deleted.','signpost');return}
 ctx.gardenStore.gardens.splice(i,1);ctx.gardenJson.delete(gone.id);
 const undoSaved=true;
 ctx.pendingDeleteId=null;
 if(id===ctx.activeGardenId){
  const next=ctx.gardenStore.gardens[Math.min(i,ctx.gardenStore.gardens.length-1)];
  ctx.activeGardenId=next.id;ctx.gardenStore.activeId=next.id;ctx.persistGardens();
  ctx.activateGarden(next.id,true)}
 else ctx.persistGardens();
 ctx.renderGardens();trackSafely('garden_delete',{count:ctx.gardenStore.gardens.length});
 ctx.toast(savedNote(ctx.gardenName(gone.state)+' deleted.'+
  (undoSaved?' Undo below.':'')),'signpost')};
ctx.undoDeleteGarden = function undoDeleteGarden(){
 const raw=readDeletedGarden();
 if(!raw){try{ctx.saveRepository.removeSlot('bloom-deleted-garden')}catch(e: any){console.error('[bloom] deleted-garden slot clear failed',e)}
  ctx.renderGardens();ctx.toast('Undo not available','signpost');return}
 if(ctx.gardenStore.gardens.some((g?: any)=>g.id===raw.garden.id)){
  try{ctx.saveRepository.removeSlot('bloom-deleted-garden')}catch(e: any){console.error('[bloom] deleted-garden slot clear failed',e)}
  ctx.renderGardens();ctx.toast('That garden is already here','signpost');return}
 if(ctx.gardenStore.gardens.length>=ctx.MAX_GARDENS){
  ctx.toast(ctx.MAX_GARDENS+' gardens is plenty','signpost');return}
 ctx.save();
 ctx.gardenJson.delete(raw.garden.id);
 raw.garden.state.gardenName=ctx.uniqueGardenName(ctx.gardenName(raw.garden.state));
 const at=Math.max(0,Math.min(Number.isInteger(raw.index)?raw.index:0,
  ctx.gardenStore.gardens.length));
 ctx.gardenStore.gardens.splice(at,0,raw.garden);
 try{ctx.saveRepository.removeSlot('bloom-deleted-garden')}catch(e: any){console.error('[bloom] deleted-garden slot clear failed',e)}
 ctx.persistGardens();
 if(raw.wasActive)ctx.activateGarden(raw.garden.id,true);
 ctx.renderGardens();trackSafely('garden_delete_undo',{count:ctx.gardenStore.gardens.length});
 ctx.toast(savedNote(ctx.gardenName(raw.garden.state)+' is back'),'torii')};
ctx.ripeReminder = async function ripeReminder(){if(!('Notification' in window)){
  ctx.toast('Notes unavailable here','droplet');return}
 const perm=await Notification.requestPermission();
 if(perm!=='granted'){ctx.toast('No note set','droplet');return}
 const next=ctx.S.cells.filter((c?: any)=>c.ripeAt&&c.stage!=='ripe').sort((a?: any,b?: any)=>a.ripeAt-b.ripeAt)[0];
 const at=next?.ripeAt ?? Date.now()+3600e3;ctx.S.ripeNoteAt=at;ctx.save();
 const delay=Math.max(1000,Math.min(at-Date.now(),2147483647));
 setTimeout(async()=>{try{const reg=await navigator.serviceWorker.ready;
   reg.showNotification('Bloom',{body:'Some crops are ripe.',icon:'icon-v2-192.png'})}
  catch(e: any){new Notification('Bloom',{body:'Some crops are ripe.'})}},delay);
 ctx.toast('Ripe note set','droplet')};
}

export function initGardensUi(ctx: BloomContext): BloomModule {
ctx.pendingDeleteId = null;
ctx.FAMILY_COLORS = {flower:'#e58bb1',vegetable:'#7ba23f',fruit:'#e2703a',herb:'#4e9a51',
 tree:'#5d8a4a',water:'#5b8fd6'};
(document.getElementById('gardensBtn') as any).onclick=()=>ctx.openGardens('menu');
(document.getElementById('newGardenBtn') as any).onclick=()=>{
 const id=ctx.createGarden(undefined,undefined,'new');if(!id)return;
 ctx.pendingDeleteId=null;ctx.closeSheets();ctx.pluck(784);ctx.buzz(12);
 ctx.toast(ctx.gardenName()+' is ready. Rename it from the sign.'+(ctx.saveHealthy?'':' Not saved yet.'),'sakura_sprout');
 ctx.hint('Tap ripe crop')};
(document.getElementById('undoDeleteBtn') as any).onclick=ctx.undoDeleteGarden;
(document.getElementById('notifyBtn') as any).onclick=ctx.ripeReminder;
(document.getElementById('tomorrowNotifyBtn') as any).onclick=ctx.ripeReminder;
if(ctx.S.ripeNoteAt&&ctx.S.ripeNoteAt<Date.now()&&'Notification' in window&&Notification.permission==='granted'){
 ctx.S.ripeNoteAt=0;ctx.save();setTimeout(()=>ctx.toast('Welcome back','basket'),800)}
(document.getElementById('giftBtn') as any).onclick=()=>{
 if(ctx.visitMode){ctx.toast('Visiting '+ctx.gardenName(),'signpost');return}
 trackSafely('share',{kind:'gift'});const k=ctx.S.currentSeed||'ichigo';
 (document.getElementById('menuNote') as any).textContent='';
 ctx.shareText(ctx.gardenName()+' gift','A free '+displayName(k)+' seed from '+ctx.gardenName(),ctx.shareLink('#gift='+k+'.'+ctx.nonce()+'.'+textToB64Url(ctx.gardenName())),'Gift link copied')};
(document.getElementById('visitBtn') as any).onclick=()=>{
 if(ctx.visitMode){ctx.toast('Visiting '+ctx.gardenName(),'signpost');return}
 trackSafely('share',{kind:'visit'});
 (document.getElementById('menuNote') as any).textContent='';
 ctx.shareText('Visit '+ctx.gardenName(),'Come and see '+ctx.gardenName()+'.',ctx.visitLink(),'Visit link copied')};
  return { destroy: () => ctx.destroyListeners("save/gardensUi") };
}
