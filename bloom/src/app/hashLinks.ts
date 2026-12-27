// Gift/visit/pollen/backup hash-link handling.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "./context";
import { CROPS as CROPS__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
import { sanitizeGardenName as sanitizeGardenName__raw, freshState as freshState__raw } from "../state/land";
const sanitizeGardenName: any = sanitizeGardenName__raw;
const freshState: any = freshState__raw;
import { decodeVisitSnapshot as decodeVisitSnapshot__raw, decodeBackupHash as decodeBackupHash__raw, b64UrlToText as b64UrlToText__raw } from "../save/codec";
const decodeVisitSnapshot: any = decodeVisitSnapshot__raw;
const decodeBackupHash: any = decodeBackupHash__raw;
const b64UrlToText: any = b64UrlToText__raw;
import { track as track__raw } from "../systems/analytics";
const track: any = track__raw;

export function registerHashLinks(ctx: BloomContext): void {
ctx.handleHash = function handleHash(){const h=location.hash;const pull=(crops?: any)=>crops.forEach(ctx.ensureCropAtlas);
 if(h.startsWith('#gift=')){const raw=h.slice(6),parts=raw.split('.');
   const k=parts[0],id=parts[1]||'legacy-'+k;
   let sender='';try{sender=parts[2]?sanitizeGardenName(b64UrlToText(parts[2])):''}catch(e: any){}
   ctx.S.giftSeen=ctx.S.giftSeen||[];ctx.S.giftSeeds=ctx.S.giftSeeds||{};
   if(CROPS[k]&&!ctx.S.giftSeen.includes(id)){ctx.S.giftSeen.push(id);ctx.S.giftSeeds[k]=(ctx.S.giftSeeds[k]||0)+1;
    ctx.armedSeed=k;ctx.ensureCropAtlas(k);ctx.setCurrentSeed(k);ctx.save();ctx.syncArmed();ctx.frameGarden(false);
    ctx.toast(sender?'Gift from '+sender+': '+CROPS[k].name:'Gift: '+CROPS[k].name,CROPS[k].sprite)}
   else if(CROPS[k])ctx.toast('Gift already planted','sakura_sprout');
   history.replaceState(null,'',location.pathname+location.search)}
 else if(h.startsWith('#visit=')||h.startsWith('#v=')){try{
   const d=decodeVisitSnapshot(h.startsWith('#v=')?h.slice(3):h.slice(7));
   if(d&&Array.isArray(d.cells)&&d.cells.length){
    ctx.ownGardenBackup=JSON.parse(JSON.stringify(ctx.S));ctx.visitMode=true;ctx.visitNonce=d.n||'garden';
    const snap=freshState();snap.coins=0;snap.cells=d.cells.map((a?: any)=>({col:a[0],row:a[1],crop:a[2],stage:a[3]||'empty',type:a[4]||'soil'}));
    snap.gardenName=sanitizeGardenName(d.name);snap.currentSeed='ichigo';ctx.S=snap;pull(ctx.S.cells.map((c?: any)=>c.crop).filter(Boolean));ctx.frameGarden(false);ctx.syncCurrentSeed();ctx.draw();
    (document.getElementById('visitText') as any).textContent='Visiting '+ctx.gardenName();
    (document.getElementById('visitBar') as any).style.display='block';
    document.title='Visiting '+ctx.gardenName()+' \u00b7 Bloom';
    ctx.syncGardenNameUI();document.title='Visiting '+ctx.gardenName()+' \u00b7 Bloom';
    ctx.toast('Visiting '+ctx.gardenName(),'lantern')}
  }catch(e: any){ctx.toast('Link failed','signpost')}}
 else if(h.startsWith('#pollen=')){ctx.S.pollenSeen=ctx.S.pollenSeen||[];
   if(!ctx.S.pollenSeen.includes(h)){ctx.S.pollenSeen.push(h);ctx.S.packets=(ctx.S.packets||0)+1;ctx.S.pollenFlowers=(ctx.S.pollenFlowers||0)+1;
    ctx.toast('+1','sakura_sprout','Seed packet');ctx.save()}
   else ctx.toast('Pollen already here','flowers');
   history.replaceState(null,'',location.pathname+location.search)}
 else if(h.startsWith('#backup=')||h.startsWith('#b=')){(async()=>{try{const d=await decodeBackupHash(h);
   if(d&&d.cells){const id=ctx.createGarden(d,ctx.gardenName(d),'backup-link');
    if(id)ctx.toast(ctx.gardenName()+' restored as a new garden','torii');
    else{ctx.S=ctx.normalizeState(d);pull(ctx.S.cells.map((c?: any)=>c.crop).filter(Boolean));ctx.visitMode=false;
     ctx.migrateAnimalFriends(true);ctx.save();ctx.frameGarden(false);ctx.syncGardenNameUI();
     ctx.toast(ctx.gardenName()+' restored','torii')}}}catch(e: any){ctx.toast('Link failed','signpost')}})()}};
}

export function initHashLinks(ctx: BloomContext): BloomModule {
ctx.visitNonce = null;
(document.getElementById('leavePollenBtn') as any).onclick=()=>{
 ctx.shareText(ctx.gardenName()+' pollen','Pollen for '+ctx.gardenName(),ctx.shareLink('#pollen='+(ctx.visitNonce||'garden')+'.'+ctx.nonce()),'Pollen link copied')};
(document.getElementById('returnGardenBtn') as any).onclick=()=>{
 if(ctx.ownGardenBackup)ctx.S=ctx.ownGardenBackup;ctx.ownGardenBackup=null;ctx.visitMode=false;ctx.visitNonce=null;
 (document.getElementById('visitBar') as any).style.display='none';ctx.save();ctx.frameGarden(false);ctx.syncCurrentSeed();ctx.syncGardenNameUI();ctx.draw();
 ctx.toast(ctx.gardenName(),'torii')};
ctx.handleHash();
{const mb=(document.getElementById('marketNoteBtn') as any);
 const paint=()=>{const on=(localStorage.getItem('bloom-market-note') as any)==='on';
  mb.textContent='Market note '+(on?'On':'Off');
  mb.setAttribute('aria-pressed',on?'true':'false')};
 paint();mb.onclick=async()=>{const on=(localStorage.getItem('bloom-market-note') as any)==='on';
  if(!on&&'Notification' in window&&Notification.permission==='default')await Notification.requestPermission();
  localStorage.setItem('bloom-market-note',on?'off':'on');paint();
  track('market_note',{on:!on})}}
  return { destroy: () => ctx.destroyListeners("app/hashLinks") };
}
