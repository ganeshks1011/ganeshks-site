// Pointer/touch gestures, pan/pinch/tap hit testing.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { ISO as ISO__raw, cellCentre as cellCentre__raw } from "../index";
const ISO: any = ISO__raw;
const cellCentre: any = cellCentre__raw;
import { CROPS as CROPS__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
import { cellType as cellType__raw } from "../state/land";
const cellType: any = cellType__raw;
import { dismissFirstHint } from "../ui/firstHint";
import { showTapAck, showWrongTap } from "../ui/tapFeedback";
import { digSpotHit, postboxHit } from "../systems/index";

// PR-071: a tap becomes a pan only after 8px of movement.
const PAN_THRESHOLD_PX = 8;

// What the last cellAt() hit, for sign-vs-pest/droplet priority.
let lastHitKind: "pest" | "droplet" | "crop" | "soil" | "decor" = "decor";

let camFadeTimer = 0;
function camMoving(): void {
  document.body.classList.add("cam-moving");
  window.clearTimeout(camFadeTimer);
  camFadeTimer = window.setTimeout(
    () => document.body.classList.remove("cam-moving"), 120);
}
export function registerGestures(ctx: BloomContext): void {
ctx.clampCam = function clampCam(){ctx.S.cam.z=ctx.clampZoom(ctx.S.cam.z);const b=ctx.gardenBounds(),z=ctx.S.cam.z;
 // Symmetric 70px overlap on every side. When the whole garden fits,
 // lo>hi: pin to the interval midpoint instead of one edge (the old
 // Math.max(lo,Math.min(hi,x)) pinned small gardens to lo, so pan
 // felt asymmetric/stuck).
 const clampRange=(v:number,lo:number,hi:number)=>lo>hi?(lo+hi)/2:Math.max(lo,Math.min(hi,v));
 ctx.S.cam.x=clampRange(ctx.S.cam.x,b.minX-ctx.VW/(2*z)+70,b.maxX+ctx.VW/(2*z)-70);
 ctx.S.cam.y=clampRange(ctx.S.cam.y,b.minY+70-(ctx.VH*.48)/z,b.maxY-70+(ctx.VH*.52)/z)};
ctx.signAt = function signAt(wx?: any,wy?: any,ci?: any){const fp=ctx.frontierPos(),bp=ctx.buySignWorld||[fp[0],fp[1]+24];
 // A plot behind the sign wins unless the tap is on the sign board itself
 // (lower half), so pond/crop taps near the sign still open the plot.
 const top=ci!=null&&ci>=0?bp[1]+46*ctx.buySignScale:bp[1]+8*ctx.buySignScale;
 return Math.abs(wx-bp[0])<Math.max(58*ctx.buySignScale,ctx.signWidth()*ctx.buySignScale/2+10)&&wy>top&&wy<bp[1]+84*ctx.buySignScale};
ctx.cellAt = function cellAt(wx?: any,wy?: any){
 // Overlap priority (PR-071): pest or droplet, then sign (checked in
 // tap(), which yields to a pest/droplet hit), then crop, then soil,
 // then decor (grass: double-tap zoom). The exact soil diamond beats
 // a neighbour crop's lower sprite spill so a visible-soil tap always
 // plants there; the crop's upper body still wins over soil behind.
 const zoom=ctx.S.cam.z||1;
 // Pest first: sprite sits right of the crop, warning badge above.
 for(let i=0;i<ctx.S.cells.length;i++){const c=ctx.S.cells[i];
  if(!c.pest)continue;
  const p=cellCentre(c),rx=Math.max(30,24/zoom),ry=Math.max(36,24/zoom);
  const ex=(wx-(p[0]+32))/rx,ey=(wy-(p[1]-14))/ry;
  if(ex*ex+ey*ey<=1){lastHitKind='pest';return i}}
 // Thirsty droplet badge at (31,-14), 44px screen target. Only
 // while badges are actually drawn (sceneSync hides them when
 // there are many and the player is not watering): an invisible
 // droplet must not steal the tap.
 const dropletVisible=ctx.boyMode==='water'||zoom>=1.1||
  ctx.S.cells.filter((c?: any)=>c.crop&&(c.stage==='sprout'||c.stage==='young')&&!c.watered).length<=12;
 for(let i=0;dropletVisible&&i<ctx.S.cells.length;i++){const c=ctx.S.cells[i];
  if(!c.crop||(c.stage!=='sprout'&&c.stage!=='young')||c.watered)continue;
  const p=cellCentre(c),r=Math.max(17,22/zoom);
  const ex=(wx-(p[0]+31))/r,ey=(wy-(p[1]-14))/r;
  if(ex*ex+ey*ey<=1){lastHitKind='droplet';return i}}
 // Crop upper body above the soil line wins over the plot behind.
 {let best=-1,bd=1e9;ctx.S.cells.forEach((c?: any,i?: any)=>{
   if(c.stage==='empty'||!c.crop)return;const p=cellCentre(c);
   const ex=wx-p[0],ey=wy-p[1];
   if(Math.abs(ex)<30&&ey<-20&&ey>-78){const d=Math.hypot(ex,ey+24);
    if(d<bd){bd=d;best=i}}});
  if(best>=0){lastHitKind='crop';return best}}
 // Pond/paddy water wins over neighbouring crop sprites that overlap it:
 // tapping the visible water must hit the water plot, not the reed beside it.
 for(let i=0;i<ctx.S.cells.length;i++){const c=ctx.S.cells[i],ct=cellType(c);
  if(ct!=='pond'&&ct!=='paddy')continue;
  const p=cellCentre(c),ex=(wx-p[0])/48,ey=(wy-(p[1]+2))/25;
  if(ex*ex+ey*ey<=1){lastHitKind=c.crop?'crop':'soil';return i}}
 // Exact isometric inverse: col steps down-right, row steps down-left.
 const dx=wx-ISO.ox,dy=wy-ISO.oy;
 const col=Math.floor((dx/ISO.hw+dy/ISO.hh)/2),row=Math.floor((dy/ISO.hh-dx/ISO.hw)/2);
 const exact=ctx.S.cells.findIndex((c?: any)=>c.col===col&&c.row===row);
 if(exact>=0){lastHitKind=ctx.S.cells[exact].crop?'crop':'soil';return exact}
 // Crop sprites stand above their diamond: allow tapping the plant body.
 let best=-1,bd=1e9;ctx.S.cells.forEach((c?: any,i?: any)=>{if(c.stage==='empty')return;const p=cellCentre(c);
  const ex=wx-p[0],ey=wy-p[1];
  if(Math.abs(ex)<34&&ey>-78&&ey<24){const d=Math.hypot(ex,ey+24);if(d<bd){bd=d;best=i}}});
 lastHitKind=best>=0?'crop':'decor';
 return best};
ctx.gestureStart = function gestureStart(x?: any,y?: any,kind?: any){const r=ctx.wrap.getBoundingClientRect(),sx=x-r.left,sy=y-r.top,[wx,wy]=ctx.toWorld(sx,sy);
 // Acknowledgement within the same frame as the press (PR-071
 // 50ms target); the ring shows even if the press becomes a pan.
 showTapAck(sx,sy);(window as any).__bloomTapAckAt=performance.now();
 const ci=ctx.cellAt(wx,wy);let mode='pan';
 const bp0=ctx.beePos();
 // Sign board outranks the crop/soil behind it (PR-071), unless the
 // press is on a pest or droplet, which outrank the sign.
 const urgentHit=lastHitKind==='pest'||lastHitKind==='droplet';
 if(!urgentHit&&ctx.signAt(wx,wy,ci))mode='tap';
 else if(ci>=0&&ctx.S.cells[ci].stage==='ripe'&&ctx.boyMode==='harvest')mode='harvest';
 else if(ci>=0&&(ctx.S.cells[ci].stage==='empty'||ctx.S.cells[ci].stage==='resting')&&ctx.boyMode==='sow'&&ctx.canPlant(ctx.S.cells[ci],ctx.armedSeed||ctx.S.currentSeed).ok)mode='paint';
 else if(ci>=0&&ctx.S.cells[ci].crop&&ctx.S.cells[ci].stage!=='ripe'&&ctx.S.cells[ci].stage!=='resting'&&!ctx.S.cells[ci].watered&&ctx.boyMode==='water')mode='water';
 ctx.ptr={x,y,cx:ctx.S.cam.x,cy:ctx.S.cam.y,moved:false,kind,mode,painted:new Set(),harvested:0};
 if(mode==='harvest'||mode==='paint'||mode==='water'){ctx.ptr.batched=true;ctx.saveDepth++}
 if(mode==='harvest'){dismissFirstHint();ctx.ptr.painted.add(ci);if(ctx.sell(ctx.S.cells[ci],sx,sy))ctx.ptr.harvested++}
 if(mode==='water'){if(ctx.waterCell(ctx.S.cells[ci],true))ctx.ptr.painted.add(ci)}
 if(mode==='paint'){ctx.armedSeed=ctx.armedSeed||ctx.S.currentSeed;if(ctx.plant(ctx.S.cells[ci],ctx.armedSeed,true))ctx.ptr.painted.add(ci);else if(ctx.S.coins<CROPS[ctx.armedSeed].cost){ctx.toast('Wildflower is free','coin');ctx.armedSeed='wildflower';ctx.setCurrentSeed('wildflower');ctx.syncArmed()}}};
ctx.gestureMove = function gestureMove(x?: any,y?: any){const r0=ctx.wrap.getBoundingClientRect();
 const[gwX,gwY]=ctx.toWorld(x-r0.left,y-r0.top);
 const gci=ctx.cellAt(gwX,gwY);if(gci!==ctx.ghostCell){ctx.ghostCell=gci>=0?gci:null;ctx.updateGhost()}
 if(!ctx.ptr)return;const dx=x-ctx.ptr.x,dy=y-ctx.ptr.y;
 if(Math.hypot(dx,dy)>PAN_THRESHOLD_PX)ctx.ptr.moved=true;
 const r=ctx.wrap.getBoundingClientRect(),sx=x-r.left,sy=y-r.top,[wx,wy]=ctx.toWorld(sx,sy);
 if(ctx.ptr.mode==='harvest'){const ci=ctx.cellAt(wx,wy);
  if(ci>=0&&!ctx.ptr.painted.has(ci)&&ctx.S.cells[ci].stage==='ripe'){
   ctx.ptr.painted.add(ci);
   if(ctx.sell(ctx.S.cells[ci],sx,sy))ctx.ptr.harvested++}return}
 if(ctx.ptr.mode==='paint'){const ci=ctx.cellAt(wx,wy);
  if(ci>=0&&!ctx.ptr.painted.has(ci)&&ctx.plant(ctx.S.cells[ci],ctx.armedSeed||ctx.S.currentSeed,true)){ctx.ptr.painted.add(ci);ctx.pluck(523+ctx.ptr.painted.size*40)}return}
 if(ctx.ptr.mode==='water'){const ci=ctx.cellAt(wx,wy);
  if(ci>=0&&!ctx.ptr.painted.has(ci)&&ctx.waterCell(ctx.S.cells[ci],true)){ctx.ptr.painted.add(ci);ctx.pluck(740)}return}
 if(ctx.ptr.moved){camMoving();ctx.camTarget=null;ctx.S.cam.x=ctx.ptr.cx-dx/ctx.S.cam.z;ctx.S.cam.y=ctx.ptr.cy-dy/ctx.S.cam.z;ctx.clampCam();
  if(!ctx.panSeenCache){ctx.panSeenCache=true;try{localStorage.setItem('bloom-pan-seen','1')}catch(e: any){}
   const ph=(document.getElementById('panHint') as any);if(ph)ph.classList.remove('show')}
  ctx.draw()}};
ctx.flushGestureBatch = function flushGestureBatch(p?: any){if(p&&p.batched){p.batched=false;ctx.saveDepth--;if(!ctx.saveDepth&&ctx.saveDirty){ctx.saveDirty=false;ctx.save()}}};
ctx.gestureEnd = function gestureEnd(x?: any,y?: any){ctx.ghostCell=null;ctx.updateGhost();if(!ctx.ptr)return;const p=ctx.ptr;ctx.ptr=null;const wasBatched=!!p.batched;ctx.flushGestureBatch(p);
 if(p.mode==='harvest'){if(p.harvested&&!wasBatched)ctx.save();return}
 if(p.mode==='paint'){if(p.painted.size)ctx.actionToast('planted',p.painted.size,0,p.painted.size+' '+CROPS[ctx.armedSeed||ctx.S.currentSeed].name+' planted');if(!wasBatched)ctx.save();ctx.draw();return}
 if(p.mode==='water'){if(p.painted.size)ctx.actionToast('watered',p.painted.size,0,p.painted.size+' watered');if(!wasBatched)ctx.save();ctx.draw();return}
 if(p.moved){ctx.lastGrassTap=0;ctx.hidePicker();ctx.scheduleCamSave();return}
 ctx.lastTapAt=Date.now();ctx.lastTapX=x;ctx.lastTapY=y;
 const r=ctx.wrap.getBoundingClientRect();ctx.withSaveBatch(()=>ctx.tap(x-r.left,y-r.top))};
ctx.tap = function tap(sx?: any,sy?: any){if(Date.now()<ctx.suppressTapUntil)return;
 if(ctx.picker.classList.contains('open'))ctx.hidePicker(); // garden tap closes sheet and still acts
 ctx.closeSheets();const[wx,wy]=ctx.toWorld(sx,sy);
 const ci=ctx.cellAt(wx,wy);
 // Pest/droplet outrank signs where they overlap (PR-071).
 const urgentHit=lastHitKind==='pest'||lastHitKind==='droplet';
 if(!urgentHit&&ctx.nameSignAt(wx,wy)){ctx.lastGrassTap=0;ctx.openGardens('sign');return}
 if(!urgentHit&&ctx.signAt(wx,wy,ci)){ctx.lastGrassTap=0;ctx.openLand();return}
 // Dog Sniff Dig (PR-182): pawprints outrank grass/decor, never
 // a sign or crop. The spot waits; tapping sends the boy to dig.
 // Mystery Seed Postbox (PR-183): beside the garden sign, never
 // over a crop; tapping opens the packet sheet (or honest empty).
 const petKind=!urgentHit&&ctx.petAt?ctx.petAt(wx,wy):null;
 if(petKind){ctx.lastGrassTap=0;ctx.openPet(petKind);return}
 if(!ctx.visitMode&&ctx.postboxWorld&&
    postboxHit(ctx.postboxWorld,wx,wy,ctx.S.cam.z)){
  ctx.lastGrassTap=0;ctx.tapPostbox();return}
 if(ci<0&&!ctx.visitMode&&ctx.S.digSpot&&
    digSpotHit(ctx.S.digSpot,wx,wy,ctx.S.cam.z)){
  ctx.lastGrassTap=0;ctx.tapDigSpot();return}
 if(ci<0){const now=Date.now();
   if(now-ctx.lastGrassTap<550&&Math.hypot(sx-ctx.lastGrassX,sy-ctx.lastGrassY)<48){
    const homeZ=ctx.homeCam.z||ctx.S.cam.z,intendedZ=ctx.camTarget?ctx.camTarget.z:ctx.S.cam.z,zoomed=intendedZ>homeZ*1.15;
    const nz=zoomed?homeZ:ctx.clampZoom(Math.max(1.5,homeZ*1.9));
    const[wx0,wy0]=ctx.toWorld(sx,sy);
    const target=zoomed?{x:ctx.homeCam.x,y:ctx.homeCam.y,z:nz}
     :{x:wx0-(sx-ctx.VW/2)/nz,y:wy0-(sy-ctx.VH*.52)/nz,z:nz};
    if(ctx.reduced){ctx.S.cam={...target};ctx.camTarget=null;ctx.clampCam()}
    else ctx.camTarget=target;
    ctx.draw();ctx.lastGrassTap=0}
   else{ctx.lastGrassTap=now;ctx.lastGrassX=sx;ctx.lastGrassY=sy}return}
 ctx.selected=ci;ctx.lastGrassTap=0;const cell=ctx.S.cells[ci];
 if(cellType(cell)==='pond'||cellType(cell)==='paddy'){
  const c=cellCentre(cell);
  ctx.ripples.push({x:c[0],y:c[1]+2,t:Date.now()});
  ctx.burst(c[0],c[1]-8,0x7ec8e3,9,true);ctx.pluck(cellType(cell)==='pond'?880:587);
  ctx.buzz(8);ctx.draw()}
 if(cell.pest&&ctx.scarePest(cell))return;
 if(cell.stage==='ripe'&&ctx.boyMode==='harvest'){dismissFirstHint();ctx.sell(cell,sx,sy);return}
 if(cell.crop&&cell.stage==='ripe'&&ctx.boyMode==='sow'){
  showWrongTap(sx,sy,'Ripe \u00b7 tap the basket');ctx.buzz(8);return}
 if(cell.crop&&cell.stage==='ripe'&&ctx.boyMode==='water'){
  // Wrong tap (PR-071): no state change, no modal, five words max.
  showWrongTap(sx,sy,'Ripe \u00b7 tap the basket');ctx.buzz(8);return}
 if(cell.crop&&cell.stage!=='ripe'&&cell.stage!=='resting'&&ctx.boyMode==='water'){
  if(cell.watered){showWrongTap(sx,sy,'Already watered');ctx.buzz(8)}
  else ctx.waterCell(cell);return}
 if(cell.stage==='resting'&&ctx.boyMode==='sow'&&cellType(cell)==='soil'){
  ctx.plant(cell,ctx.armedSeed||ctx.S.currentSeed);return}
 if(cell.stage==='empty'&&!cell.crop){
  const key=ctx.armedSeed||ctx.S.currentSeed;
  if(ctx.boyMode==='sow'){
   const check=ctx.canPlant(cell,key);
   if(check.ok){ctx.plant(cell,key);return}
   // Wrong habitat for the armed seed: say so in place (PR-071)
   // instead of opening the picker over the garden.
   const needs=CROPS[key].needs;
   showWrongTap(sx,sy,needs==='pond'?'Needs a pond'
    :needs==='paddy'?'Needs a rice paddy'
    :needs==='irrigation'?'Soil by a channel':'Needs soil');
   ctx.buzz(8);return}
  ctx.openSeedPickerForCell(ci);return}
 if(cell.stage==='ripe'||cell.stage==='young'||cell.stage==='sprout'||cell.stage==='resting'){ctx.showPlant(cell);return}
};
}

export function initGestures(ctx: BloomContext): BloomModule {
ctx.ptr = null;
ctx.pinch = null;
ctx.lastGrassTap = 0;
ctx.lastGrassX = 0;
ctx.lastGrassY = 0;
ctx.suppressTapUntil = 0;
ctx.lastTapAt = 0;
ctx.lastTapX = 0;
ctx.lastTapY = 0;
ctx.listen(ctx.cv, 'pointerdown',(e?: any)=>{if(e.pointerType==='touch')return;ctx.gestureStart(e.clientX,e.clientY,'pointer')});
ctx.listen(ctx.cv, 'pointermove',(e?: any)=>{if(e.pointerType==='touch')return;
 if(!ctx.ptr&&ctx.armedSeed){const r=ctx.wrap.getBoundingClientRect();
  const[wx,wy]=ctx.toWorld(e.clientX-r.left,e.clientY-r.top);const ci=ctx.cellAt(wx,wy);
  ctx.ghostCell=ci>=0?ci:null;ctx.updateGhost()}
 ctx.gestureMove(e.clientX,e.clientY)});
ctx.listen(ctx.cv, 'pointerup',(e?: any)=>{if(e.pointerType==='touch')return;ctx.gestureEnd(e.clientX,e.clientY)});
ctx.listen(ctx.cv, 'pointercancel',()=>{if(ctx.ptr&&ctx.ptr.kind==='pointer'){ctx.flushGestureBatch(ctx.ptr);ctx.ptr=null}});
ctx.listen(ctx.cv, 'touchstart',(e?: any)=>{e.preventDefault();
 if(e.touches.length===2){ctx.flushGestureBatch(ctx.ptr);ctx.ptr=null;const[a,b]=e.touches;const mx=(a.clientX+b.clientX)/2,my=(a.clientY+b.clientY)/2;const r=ctx.wrap.getBoundingClientRect();ctx.pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:ctx.S.cam.z,mx:mx-r.left,my:my-r.top,w:ctx.toWorld(mx-r.left,my-r.top)};return}
 const t=e.changedTouches[0];ctx.gestureStart(t.clientX,t.clientY,'touch')},{passive:false});
ctx.listen(ctx.cv, 'touchmove',(e?: any)=>{e.preventDefault();
 if(ctx.pinch&&e.touches.length===2){const[a,b]=e.touches;const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  camMoving();ctx.camTarget=null;const nz=ctx.clampZoom(ctx.pinch.z*d/Math.max(1,ctx.pinch.d));ctx.S.cam.z=nz;
  const r=ctx.wrap.getBoundingClientRect();
  const cmx=(a.clientX+b.clientX)/2-r.left,cmy=(a.clientY+b.clientY)/2-r.top;
  ctx.S.cam.x=ctx.pinch.w[0]-(cmx-ctx.VW/2)/nz;ctx.S.cam.y=ctx.pinch.w[1]-(cmy-ctx.VH*.52)/nz;
  ctx.clampCam();ctx.draw();return}
 const t=e.changedTouches[0];ctx.gestureMove(t.clientX,t.clientY)},{passive:false});
ctx.listen(ctx.cv, 'touchend',(e?: any)=>{e.preventDefault();if(ctx.pinch){if(e.touches.length<2){ctx.pinch=null;ctx.save()}return}
 const t=e.changedTouches[0];ctx.gestureEnd(t.clientX,t.clientY)},{passive:false});
ctx.listen(ctx.cv, 'touchcancel',()=>{ctx.pinch=null;if(ctx.ptr&&ctx.ptr.kind==='touch'){ctx.flushGestureBatch(ctx.ptr);ctx.ptr=null}},{passive:false});
ctx.listen(ctx.cv, 'click',(e?: any)=>{if(Date.now()-ctx.lastTapAt<800&&Math.hypot(e.clientX-ctx.lastTapX,e.clientY-ctx.lastTapY)<40)return;
 const r=ctx.wrap.getBoundingClientRect();ctx.withSaveBatch(()=>ctx.tap(e.clientX-r.left,e.clientY-r.top))});
ctx.listen(ctx.cv, 'keydown',(e?: any)=>{
 const step=64/ctx.S.cam.z;let used=true;
 if(e.key==='ArrowLeft')ctx.S.cam.x-=step;
 else if(e.key==='ArrowRight')ctx.S.cam.x+=step;
 else if(e.key==='ArrowUp')ctx.S.cam.y-=step;
 else if(e.key==='ArrowDown')ctx.S.cam.y+=step;
 else if(e.key==='+'||e.key==='=')ctx.S.cam.z=ctx.clampZoom(ctx.S.cam.z*1.35);
 else if(e.key==='-'||e.key==='_')ctx.S.cam.z=ctx.clampZoom(ctx.S.cam.z/1.35);
 else if(e.key==='1')ctx.setBoyMode('sow',true);
 else if(e.key==='2')ctx.setBoyMode('water',true);
 else if(e.key==='3')ctx.setBoyMode('harvest',true);
 else if(e.key==='h'||e.key==='H')ctx.frameGarden(true);
 else used=false;
 if(used){e.preventDefault();ctx.camTarget=null;ctx.clampCam();ctx.draw();ctx.syncModeUI()}});
ctx.listen(ctx.cv, 'wheel',(e?: any)=>{e.preventDefault();ctx.camTarget=null;
 const r=ctx.wrap.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;
 const[wx,wy]=ctx.toWorld(sx,sy);
 const nz=ctx.clampZoom(ctx.S.cam.z*Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0016));
 ctx.S.cam.z=nz;ctx.S.cam.x=wx-(sx-ctx.VW/2)/nz;ctx.S.cam.y=wy-(sy-ctx.VH*.52)/nz;
 ctx.clampCam();ctx.draw()},{passive:false});
ctx.resize();
ctx.frameGarden(false);
ctx.syncCurrentSeed();
ctx.syncGardenNameUI();
ctx.syncHUD();
setTimeout(()=>{const h=(document.getElementById('hint') as any);if(ctx.S.cells.length>=18&&h.textContent.startsWith('Tap ripe'))h.style.opacity=0},6000);
ctx.hiddenAt = 0;
ctx.listen(document, 'visibilitychange',()=>{if(document.hidden){ctx.hiddenAt=Date.now();ctx.save();ctx.stopMusic()}
 else{if(ctx.musicOn&&ctx.music.started)ctx.startMusic();if(ctx.S.cells.length<=18)ctx.frameGarden(true);if(ctx.hiddenAt&&Date.now()-ctx.hiddenAt>600000)ctx.showTomorrow()}});
ctx.listen(window, 'focus',()=>{if(ctx.S.cells.length<=18&&ctx.S.cam.z<.7)ctx.frameGarden(true)});
  return { destroy: () => ctx.destroyListeners("input/gestures") };
}
