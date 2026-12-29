// Gift/visit/pollen/backup hash-link handling.
// A backup link never restores on open (PR-053 P0): it clears the
// hash first, then routes through the Load preview so the player
// chooses Replace / Load as new / Keep mine. At the garden cap,
// Load-as-new stays disabled; nothing is ever overwritten silently.
import type { BloomContext, BloomModule } from "./context";
import { CROPS } from "../plants/catalog";
import { sanitizeGardenName, freshState } from "../state/land";
import {
  decodeVisitSnapshot, decodeBackupHash, b64UrlToText, pushSeenFifo,
} from "../save/codec";
import { trackSafely } from "../analytics/safety";
import type { Cell } from "../types";

function clearHash(): void {
  history.replaceState(null, "", location.pathname + location.search);
}

export function registerHashLinks(ctx: BloomContext): void {
ctx.handleHash = function handleHash(){const h=location.hash;const pull=(crops: string[])=>crops.forEach(ctx.ensureCropAtlas);
 if(h.startsWith('#gift=')){const raw=h.slice(6),parts=raw.split('.');
   const k=parts[0],id=(parts[1]||'legacy-'+k).slice(0,64);
   let sender='';try{sender=parts[2]?sanitizeGardenName(b64UrlToText(parts[2])):''}catch(e){console.error('[bloom] gift sender unreadable',e)}
   ctx.S.giftSeen=ctx.S.giftSeen||[];ctx.S.giftSeeds=ctx.S.giftSeeds||{};
   if(CROPS[k]&&!ctx.S.giftSeen.includes(id)){ctx.S.giftSeen=pushSeenFifo(ctx.S.giftSeen,id);ctx.S.giftSeeds[k]=(ctx.S.giftSeeds[k]||0)+1;
    ctx.armedSeed=k;ctx.ensureCropAtlas(k);ctx.setCurrentSeed(k);ctx.save();ctx.syncArmed();ctx.frameGarden(false);
    ctx.toast(sender?'Gift from '+sender+': '+CROPS[k].name:'Gift: '+CROPS[k].name,CROPS[k].sprite)}
   else if(CROPS[k])ctx.toast('Gift already planted','sakura_sprout');
   history.replaceState(null,'',location.pathname+location.search)}
 else if(h.startsWith('#visit=')||h.startsWith('#v=')){try{
   const d=decodeVisitSnapshot(h.startsWith('#v=')?h.slice(3):h.slice(7));
   if(d&&Array.isArray(d.cells)&&d.cells.length){
    ctx.ownGardenBackup=JSON.parse(JSON.stringify(ctx.S));ctx.visitMode=true;ctx.visitNonce=d.n||'garden';
    const snap=freshState();snap.coins=0;snap.cells=d.cells.map((a): Cell=>({col:a[0],row:a[1],crop:a[2],stage:(a[3]||'empty') as Cell['stage'],type:(a[4]||'soil') as Cell['type']}));
    snap.gardenName=sanitizeGardenName(d.name);snap.currentSeed='ichigo';ctx.S=snap;pull(ctx.S.cells.map((c)=>c.crop).filter((c): c is string=>Boolean(c)));ctx.frameGarden(false);ctx.syncCurrentSeed();ctx.draw();
    (document.getElementById('visitText') as HTMLElement).textContent='Visiting '+ctx.gardenName();
    (document.getElementById('visitBar') as HTMLElement).style.display='block';
    document.title='Visiting '+ctx.gardenName()+' \u00b7 Bloom';
    ctx.syncGardenNameUI();document.title='Visiting '+ctx.gardenName()+' \u00b7 Bloom';
    ctx.toast('Visiting '+ctx.gardenName(),'lantern')}
  }catch(e){ctx.toast('Link failed','signpost')}}
 else if(h.startsWith('#pollen=')){ctx.S.pollenSeen=ctx.S.pollenSeen||[];
   // Cap the stored id: a crafted link must not bloat the save.
   const pollenId=h.slice(0,128);
   if(!ctx.S.pollenSeen.includes(pollenId)){ctx.S.pollenSeen=pushSeenFifo(ctx.S.pollenSeen,pollenId);ctx.S.packets=(ctx.S.packets||0)+1;ctx.S.pollenFlowers=(ctx.S.pollenFlowers||0)+1;
    ctx.toast('+1','sakura_sprout','Seed packet');ctx.save()}
   else ctx.toast('Pollen already here','flowers');
   history.replaceState(null,'',location.pathname+location.search)}
 else if(h.startsWith('#backup=')||h.startsWith('#b=')){
   clearHash(); // reload must never re-import this link
   (async()=>{try{
     const state=ctx.validateSaveState(await decodeBackupHash(h));
     ctx.openLoadSheet();
     ctx.showLoadPreview({state,savedAt:null},'backup link');
     trackSafely('load_preview',{source:'backup-link'});
   }catch(e){console.error('[bloom] backup link failed',e);
     ctx.toast('That backup link did not open.','signpost')}})()}};
}

export function initHashLinks(ctx: BloomContext): BloomModule {
ctx.visitNonce = null;
(document.getElementById('leavePollenBtn') as HTMLElement).onclick=()=>{
 ctx.shareText(ctx.gardenName()+' pollen','Pollen for '+ctx.gardenName(),ctx.shareLink('#pollen='+(ctx.visitNonce||'garden')+'.'+ctx.nonce()),'Pollen link copied')};
(document.getElementById('returnGardenBtn') as HTMLElement).onclick=()=>{
 if(ctx.ownGardenBackup)ctx.S=ctx.ownGardenBackup;ctx.ownGardenBackup=null;ctx.visitMode=false;ctx.visitNonce=null;
 if(location.hash.startsWith('#visit=')||location.hash.startsWith('#v='))clearHash();
 (document.getElementById('visitBar') as HTMLElement).style.display='none';ctx.save();ctx.frameGarden(false);ctx.syncCurrentSeed();ctx.syncGardenNameUI();ctx.draw();
 ctx.toast(ctx.gardenName(),'torii')};
ctx.handleHash();
  return { destroy: () => ctx.destroyListeners("app/hashLinks") };
}
