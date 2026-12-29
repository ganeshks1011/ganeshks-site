// Share links, visit snapshot, QR + postcard rendering.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type {
  BloomContext, BloomModule, PostcardState, QrCodeFactory, QrDrawResult,
} from "../app/context";
import { gridPoint, cellPoly, cellCentre } from "../index";
import { frameOf } from "../assets";
import { CROPS } from "../plants/catalog";
import { seeded } from "../core/format";
import { cellType } from "../state/land";
import { ANIMALS } from "../characters/catalog";
import { encodeVisitSnapshot, encodeBackupHash, type VisitCell } from "./codec";
import { trackSafely } from "../analytics/safety";
import { sakuraPlacement } from "../systems";
import { drawSakuraCanvas } from "../garden";
import type { Point } from "../geometry";
import type { SaveState } from "../types";

/** Y-sorted postcard entity: draw order key + canvas painter. */
interface PostcardEntity { y: number; draw: () => void }

export function registerSharePostcard(ctx: BloomContext): void {
ctx.shareLink = function shareLink(hash?: string){return location.origin+location.pathname+hash};
ctx.shareText = async function shareText(title?: string,text?: string,url?: string,copied?: string){if(navigator.share){try{await navigator.share({title,text,url});return 'shared'}catch(e){if(e&&(e as {name?: string}).name==='AbortError')return 'aborted'}}
 if(navigator.clipboard){try{await navigator.clipboard.writeText(url as string);ctx.toast(copied||'Link copied',null,null,{priority:'high'});return 'copied'}catch{}}
 ctx.toast('Couldn\u2019t copy the link. Tap Copy garden link again.','signpost',null,{priority:'high'});return 'failed'};
ctx.visitSnapshot = function visitSnapshot(){return{v:4,name:ctx.gardenName(),n:ctx.nonce(),land:ctx.S.cells.length,
 cells:ctx.S.cells.map((c): VisitCell=>[c.col,c.row,c.crop,c.stage,cellType(c)]),
 species:[...new Set(ctx.S.cells.map(c=>c.crop).filter(Boolean))].length}};
ctx.visitLink = function visitLink(){return ctx.shareLink('#v='+encodeVisitSnapshot(ctx.visitSnapshot()))};
ctx.encodeBackupHash = async function encodeBackup(state?: SaveState){return encodeBackupHash(state||ctx.S)};
ctx.loadQrCode = function loadQrCode(){
 if(window.qrcode)return Promise.resolve(window.qrcode);
 if(ctx.qrLoadPromise)return ctx.qrLoadPromise;
 ctx.qrLoadPromise=new Promise<QrCodeFactory>((resolve,reject)=>{
  const sc=document.createElement('script');
  sc.src='qr.js?v=b20261228-18';sc.async=true;
  sc.onload=()=>{if(window.qrcode)resolve(window.qrcode);
   else{ctx.qrLoadPromise=null;sc.remove();reject(new Error('QR unavailable'))}};
  sc.onerror=()=>{ctx.qrLoadPromise=null;sc.remove();
   reject(new Error('QR unavailable'))};
  document.head.appendChild(sc)});
 return ctx.qrLoadPromise};
ctx.drawQrCode = function drawQrCode(g: CanvasRenderingContext2D,url: string,x: number,y: number,size: number){
 if(!window.qrcode)return null;
 const qr=window.qrcode(0,'M');qr.addData(url,'Byte');qr.make();
 const count=qr.getModuleCount(),quiet=4,total=count+quiet*2;
 const scale=Math.floor(size/total);if(scale<3)return null;
 const drawn=scale*total;
 const ox=x+Math.floor((size-drawn)/2),oy=y+Math.floor((size-drawn)/2);
 g.fillStyle='#ffffff';g.fillRect(ox,oy,drawn,drawn);
 g.fillStyle='#1f150f';
 for(let r=0;r<count;r++)for(let c=0;c<count;c++)
  if(qr.isDark(r,c))g.fillRect(ox+(c+quiet)*scale,oy+(r+quiet)*scale,scale,scale);
 return{modules:count,scale,drawn}};
let postcardSeq=0;
ctx.postcard = function postcard(){
 if(ctx.visitMode){ctx.toast('Visiting '+ctx.gardenName(),'signpost');return}
 const seq=++postcardSeq;
 const name=ctx.gardenName(),url=ctx.visitLink(),cv2=document.createElement('canvas');
 const prevObjectUrl=ctx.postcardState?ctx.postcardState.objectUrl:null;
 ctx.postcardState={blob:null,objectUrl:null,visitUrl:url,name,qrModules:0,scene:null,copied:false,making:true};
 const copyBtn0=document.getElementById('postcardCopyBtn');if(copyBtn0)copyBtn0.textContent='Copy garden link';
 cv2.width=1080;cv2.height=1350;const g=cv2.getContext('2d') as CanvasRenderingContext2D;
 g.fillStyle='#849b49';g.fillRect(0,0,1080,1350);
 const finish=(failed?: boolean)=>{ // show the drawn canvas at once; PNG encode can take
   // seconds on slow devices, so the share blob finishes in background
   const img=(document.getElementById('postcardPreview') as HTMLImageElement);
   const old=document.getElementById('postcardCanvas');if(old)old.remove();
   cv2.id='postcardCanvas';cv2.setAttribute('role','img');
   cv2.setAttribute('aria-label','Garden postcard preview: '+name);
   img.style.display='none';img.parentNode!.insertBefore(cv2,img);
   (document.getElementById('postcardTitle') as HTMLElement).textContent='Postcard';
   // One Making indicator only (the note); buttons keep their
   // real labels so the sheet never reads Making x3.
   (document.getElementById('postcardLinkText') as HTMLElement).textContent=failed?
    'Postcard failed. Share the visit link instead.':
    'Making image\u2026 link is ready';
  const shareBtn=(document.getElementById('postcardShareBtn') as HTMLButtonElement),
   dlBtn=(document.getElementById('postcardDownloadBtn') as HTMLButtonElement);
  if(failed){shareBtn.disabled=false;dlBtn.disabled=true;
   shareBtn.textContent='Share link';dlBtn.textContent='No image'}
  else{shareBtn.disabled=false;dlBtn.disabled=true;
   shareBtn.textContent='Share link';dlBtn.textContent='Save image'}
   if(failed&&ctx.postcardState)ctx.postcardState.making=false;
   ctx.openSheet('postcardSheet');
   trackSafely('postcard_preview',{qr:!!(ctx.postcardState&&ctx.postcardState.qrModules),
    qr_modules:ctx.postcardState?ctx.postcardState.qrModules||0:0,url_length:url.length});
   if(failed)return;
   cv2.toBlob(b=>{if(seq!==postcardSeq)return;
    if(!b){shareBtn.disabled=false;dlBtn.disabled=true;
     shareBtn.textContent='Share link';dlBtn.textContent='No image';
     if(ctx.postcardState)ctx.postcardState.making=false;
     (document.getElementById('postcardLinkText') as HTMLElement).textContent=
      ctx.postcardState&&ctx.postcardState.copied?
      '\u2713 Link copied \u00b7 image failed, share the link':
      'Postcard failed. Share the visit link instead.';return}
    if(prevObjectUrl)URL.revokeObjectURL(prevObjectUrl);
    const objectUrl=URL.createObjectURL(b);
    const wasCopied=!!(ctx.postcardState&&ctx.postcardState.copied);
    ctx.postcardState={blob:b,objectUrl,visitUrl:url,name,qrModules:ctx.postcardState?ctx.postcardState.qrModules:0,scene:ctx.postcardState?ctx.postcardState.scene:null,copied:wasCopied,making:false};
    document.getElementById('postcardLinkText')!.textContent=wasCopied?'\u2713 Link copied \u00b7 image ready':name+' \u00b7 Scan to visit';
    shareBtn.disabled=false;dlBtn.disabled=false;shareBtn.textContent='Share image';dlBtn.textContent='Save image';
    img.src=objectUrl;img.style.display='';cv2.remove()},'image/png')};
 const drawCard=()=>{
  const b=ctx.gardenBounds(),decor=ctx.decorList();
  const pondDecor=decor.find(d=>d[0]==='pond');
  const boyPos=(typeof ctx.boy!=='undefined'&&ctx.boy)?{x:ctx.boy.x,y:ctx.boy.y,face:ctx.boy.face||1}
   :{...ctx.boyHome(),face:1};
  const present=ANIMALS.filter(cfg=>ctx.animalAttraction(cfg).present)
   .map(cfg=>{const rt=ctx.animalRuntime(cfg.kind);const pos=ctx.animalPosAt(cfg,(rt&&rt.t)||cfg.phase,b,pondDecor,decor);
    return{cfg,x:pos.x,y:pos.y,face:(rt&&rt.face)||1}});
  // Adaptive framing: garden hero, surroundings margin grows with garden
  // but caps so a 100-plot garden still fills the card.
  const gw=b.maxX-b.minX,gh=b.maxY-b.minY;
  const mX=Math.min(150,Math.max(95,gw*.30)),mT=Math.min(175,Math.max(135,gh*.45)),
   mB=Math.min(115,Math.max(85,gh*.28));
  let minX=b.minX-mX,maxX=b.maxX+mX,minY=b.minY-mT,maxY=b.maxY+mB;
  // Giant Sakura at current stage (PR-184): frame the whole tree.
  const sakura=sakuraPlacement(b,ctx.S.cells.length);
  minX=Math.min(minX,sakura.x-sakura.width/2-8);
  minY=Math.min(minY,sakura.y-sakura.height-8);
  present.concat([boyPos] as typeof present).forEach(a=>{minX=Math.min(minX,a.x-70);maxX=Math.max(maxX,a.x+70);
   minY=Math.min(minY,a.y-90);maxY=Math.max(maxY,a.y+40)});
  const scale=Math.min((1080-56)/(maxX-minX),(1010-44)/(maxY-minY));
  const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
  const X=(x: number)=>540+(x-cx)*scale,Y=(y: number)=>505+(y-cy)*scale;
  // Field: seeded patches, tufts, petals (same palette as in-game grass).
  g.fillStyle='#8b9a44';g.fillRect(0,0,1080,1010);
  const patchCols: string[]=['#7f9040','#96a44a','#a3ae52','#849843','#8fa248'];
  for(let i=0;i<90;i++){g.globalAlpha=.32;g.fillStyle=patchCols[i%5];
   g.beginPath();g.ellipse(seeded(i*7+1)*1080,seeded(i*7+2)*1010,
    40+seeded(i*7+3)*110,(40+seeded(i*7+3)*110)*.55,seeded(i)*3,0,7);g.fill()}
  g.globalAlpha=1;g.lineCap='round';
  const bladeCols: string[]=['#5d7742','#405535','#6e863a','#a9b75e','#c5c879','#7ba23f'];
  for(let i=0;i<850;i++){const x=seeded(i*3+11)*1080,y=seeded(i*3+12)*1010,
    h=5+seeded(i*3+13)*8,lean=(seeded(i*5+1)-.5)*9;
   g.strokeStyle=bladeCols[i%6];g.globalAlpha=.30+seeded(i*9)*.4;g.lineWidth=2.2;
   g.beginPath();g.moveTo(x,y);g.lineTo(x+lean,y-h);g.stroke()}
  g.globalAlpha=1;
  for(let i=0;i<26;i++){g.fillStyle=i%3?'#f4b8c9':'#f6e5bd';g.globalAlpha=.75;
   g.beginPath();g.ellipse(seeded(i*17+4)*1080,seeded(i*17+9)*1010,7,4,seeded(i*3)*3,0,7);g.fill()}
  g.globalAlpha=1;
  const drawSprite=(name: string,x: number,y: number,w: number,flip?: boolean,alpha?: number)=>{
   // atlasLoaded is a boolean flag, not an image: draw from the Pixi
   // texture's source resource + frame rect (drawImage(true) threw
   // and failed the whole postcard).
   const tex=ctx.TEX[name]||ctx.TEX['plant_'+name];
   const resource=tex&&tex.source&&tex.source.resource;
   const fr=tex&&tex.frame;
   if(!resource||!fr)return false;
   const dw=w*scale,dh=dw*fr.height/fr.width;
   g.save();if(alpha!=null)g.globalAlpha=alpha;
   g.translate(X(x),Y(y));if(flip)g.scale(-1,1);
   g.imageSmoothingEnabled=false;
   try{g.drawImage(resource as CanvasImageSource,fr.x,fr.y,fr.width,fr.height,-dw/2,-dh,dw,dh)}
   catch{g.restore();return false}
   g.restore();return true};
  const shadow=(x: number,y: number,rx: number)=>{g.fillStyle='rgba(31,47,41,.28)';
   g.beginPath();g.ellipse(X(x),Y(y),rx*scale,rx*.28*scale,0,0,7);g.fill()};
  // Soil plots with textured variants, pond/paddy/irrigation overlays.
  const poly=(pts: readonly Point[])=>{g.beginPath();pts.forEach((pt,i)=>{
   const px=X(pt[0]),py=Y(pt[1]);i?g.lineTo(px,py):g.moveTo(px,py)});g.closePath()};
  ctx.S.cells.forEach(cell=>{const pts=cellPoly(cell.col,cell.row),ct=cellType(cell),
    c=cellCentre(cell);
   poly(pts);
   g.fillStyle=ct==='pond'?'#276c7b':ct==='paddy'?'#4a7a5c':
    '#'+(ctx.BIOME_SOIL[Math.min(cell.row,ctx.BIOME_SOIL.length-1)]||0x765039).toString(16).padStart(6,'0');
   g.fill();
   if(ct==='soil'||ct==='irrigation'){
    const variant=['soil_a','soil_b','soil_c','soil_d'][Math.floor(seeded(cell.col*7+cell.row*13)*4)%4];
    drawSprite(variant,c[0],c[1]+24,97)}
   if(ct==='irrigation'){g.strokeStyle='#3d8ab5';g.lineWidth=11*scale;g.lineCap='round';
    g.beginPath();g.moveTo(X(pts[3][0]),Y(pts[3][1]));g.lineTo(X(pts[1][0]),Y(pts[1][1]));g.stroke();
    g.strokeStyle='#9fd4ee';g.lineWidth=4*scale;
    g.beginPath();g.moveTo(X(pts[3][0]),Y(pts[3][1]));g.lineTo(X(pts[1][0]),Y(pts[1][1]));g.stroke()}
   if(ct==='paddy'){g.strokeStyle='rgba(126,200,227,.55)';g.lineWidth=Math.max(1.5,3*scale);
    for(let i=1;i<5;i++){const v=i/5,a=gridPoint(cell.col,cell.row+v),
     bb=gridPoint(cell.col+1,cell.row+v);
     g.beginPath();g.moveTo(X(a[0]),Y(a[1]));g.lineTo(X(bb[0]),Y(bb[1]));g.stroke()}}
   poly(pts);g.strokeStyle='rgba(57,37,31,.35)';g.lineWidth=Math.max(1.5,2.4*scale);g.stroke();
   if(cell.stage==='empty'&&ct==='soil')drawSprite('sakura_sprout',c[0],c[1]+7,17,false,.95)});
  // Frontier ghost, no buy sign on a postcard.
  {const f=ctx.frontierCell();poly(cellPoly(f.col,f.row));
   g.fillStyle='rgba(246,229,189,.20)';g.fill();
   g.strokeStyle='rgba(246,229,189,.9)';g.lineWidth=3;g.setLineDash([10,8]);g.stroke();g.setLineDash([])}
  // Y-sorted entities: decor, crops, boy, animals, name sign.
  const ents: PostcardEntity[]=[];
  decor.forEach(([nm,x,y,w])=>ents.push({y,draw:()=>{
   if(nm==='sakura_tree'){drawSakuraCanvas(g,X,Y,scale,x,y,sakura.stage,w);return}
   shadow(x,y,w*.34);drawSprite(nm,x,y,w)}}));
  ctx.S.cells.forEach(cell=>{if(!cell.crop||!CROPS[cell.crop])return;const c=cellCentre(cell);
   ents.push({y:c[1]+24,draw:()=>{
    const spr=CROPS[cell.crop as string].sprite,sd=seeded(cell.col*31+cell.row*17);
    if(cell.stage==='ripe'){g.fillStyle='rgba(233,184,66,.38)';
     g.beginPath();g.ellipse(X(c[0]),Y(c[1]+16),28*scale,10.5*scale,0,0,7);g.fill();
     g.strokeStyle='rgba(255,215,107,.95)';g.lineWidth=Math.max(2,3*scale);g.stroke();
     drawSprite(spr,c[0],c[1]+19,58)}
    else if(cell.stage==='young')drawSprite(spr,c[0]+(sd-.5)*8,c[1]+16,38+sd*10,sd>.5,.94);
    else if(cell.stage==='resting')drawSprite(spr,c[0],c[1]+17,44,false,.6);
    else{drawSprite(spr,c[0]+(.5-sd)*16,c[1]+17,24+sd*8,sd>.5,.88);
     drawSprite('sakura_sprout',c[0]+(sd-.5)*12,c[1]+15,19+sd*11,sd<=.5)}}})});
  ents.push({y:boyPos.y+34,draw:()=>{shadow(boyPos.x,boyPos.y,20);
   drawSprite('gardener',boyPos.x,boyPos.y,54,boyPos.face<0)}});
  present.forEach(a=>ents.push({y:a.y+30,draw:()=>{
   const cfg=a.cfg,w=(cfg.kind==='deer'?54:cfg.kind==='frog'?36:48)*cfg.scale;
   shadow(a.x,a.y,w*.42);
   drawSprite(cfg.kind==='dog'?'dog_idle':'animal_'+cfg.kind+'_idle',a.x,a.y,w,a.face<0)}}));
  ents.push({y:ctx.nameSignPos()[1]+30,draw:()=>{
   const p=ctx.nameSignPos(),sx=X(p[0]),sy=Y(p[1]);
   const w=Math.max(165,Math.min(245,ctx.nameSignWidth()*scale*.95)),h=w*.34;
   g.fillStyle='rgba(57,37,31,.28)';
   g.beginPath();g.ellipse(sx,sy+h*.62,w*.34,h*.16,0,0,7);g.fill();
   g.fillStyle='#60443a';g.strokeStyle='#35241f';g.lineWidth=3;
   [-w/2+18,w/2-30].forEach(off=>{g.fillRect(sx+off,sy+h*.1,12,h*.62);
    g.strokeRect(sx+off,sy+h*.1,12,h*.62)});
   g.fillStyle='#b5814a';g.strokeStyle='#60443a';g.lineWidth=5;
   g.beginPath();g.roundRect(sx-w/2,sy-h,w,h,14);g.fill();g.stroke();
   g.fillStyle='#f3d9a4';g.strokeStyle='#8a5a2a';g.lineWidth=3;
   g.beginPath();g.roundRect(sx-w/2+9,sy-h+9,w-18,h-18,10);g.fill();g.stroke();
   drawSprite('sakura_sprout',p[0]-(w/2-34)/scale,p[1]+(h/2-6)/scale,34/scale);
   g.fillStyle='#35241f';g.textAlign='center';
   let fs=Math.round(h*.42);g.font='900 '+fs+'px system-ui';
   while(fs>12&&g.measureText(name).width>w-92){fs-=2;g.font='900 '+fs+'px system-ui'}
   g.fillText(name,sx+22,sy-h/2+fs*.36)}});
  ents.sort((p,q)=>p.y-q.y).forEach(e=>e.draw());
  // Footer: name, species, brand, QR corner.
  g.fillStyle='rgba(246,229,189,.97)';g.fillRect(0,1010,1080,340);
  g.fillStyle='#263b2c';g.textAlign='left';
  let fs=72;g.font='900 '+fs+'px system-ui';
  while(fs>26&&g.measureText(name).width>610){fs-=4;g.font='900 '+fs+'px system-ui'}
  g.fillText(name,64,1106);
  const species=[...new Set(ctx.S.cells.map(c=>c.crop).filter((k): k is string=>!!k&&!!CROPS[k]))].map(k=>CROPS[k].name);
  const speciesLine=species.slice(0,3).join(' \u00b7 ');
  let sfs=38;g.font=sfs+'px system-ui';
  while(sfs>24&&g.measureText(speciesLine).width>610){sfs-=2;g.font=sfs+'px system-ui'}
  g.fillText(speciesLine,64,1172);
  g.font='900 34px system-ui';g.fillStyle='#405535';
  g.fillText('Bloom \u00b7 a small garden',64,1236);
  g.font='900 36px system-ui';g.fillText('Scan to visit',64,1292);
  g.fillStyle='#ffffff';g.strokeStyle='#35241f';g.lineWidth=4;
  g.beginPath();g.roundRect(724,1032,292,292,18);g.fill();g.stroke();
  let qrInfo: QrDrawResult | null=null;
  try{qrInfo=ctx.drawQrCode(g,url,736,1044,268)}catch{}
  ctx.postcardState={...ctx.postcardState,qrModules:qrInfo?qrInfo.modules:0,visitUrl:url,name,
   scene:{scale:+scale.toFixed(3),plots:ctx.S.cells.length,decor:decor.length,
    sakura:sakura.stage,
    animals:present.map(a=>a.cfg.kind),boy:true}} as PostcardState;
  if(!qrInfo){g.fillStyle='#263b2c';g.textAlign='center';
   g.font='900 34px system-ui';g.fillText('Visit',870,1162);
   g.font='30px system-ui';g.fillText('ganeshks.com/bloom',870,1212)}
  finish()};
 // Deferred: QR encoder + only atlas tiers this garden shows.
 const loads=Promise.all([ctx.loadQrCode().catch(()=>null),
  ...[0,5,...ctx.neededTiers().map(t=>1+t)].map(ctx.loadAtlas)]);
 Promise.race([loads,new Promise<void>(r=>{setTimeout(()=>r(),4000)})])
  .then(()=>{try{drawCard()}catch{try{finish(true)}catch{}}})};
}

export function initSharePostcard(ctx: BloomContext): BloomModule {
ctx.qrLoadPromise = null;
ctx.postcardState = null;
// Postcard confirmations live in the sheet (button + note) only:
// a toast here leaks into the sheet feedback slot and duplicates
// the note, so copy/share fallback never toasts.
const copyVisitLink=async()=>{
 if(!ctx.postcardState||!ctx.postcardState.visitUrl)return;
 const btn=document.getElementById('postcardCopyBtn') as HTMLElement;
 const note=document.getElementById('postcardLinkText') as HTMLElement;
 btn.textContent='Copying\u2026';
 let copied=false;
 try{await navigator.clipboard.writeText(ctx.postcardState.visitUrl);copied=true}catch{
  const ta=document.createElement('textarea');ta.value=ctx.postcardState.visitUrl;
  ta.readOnly=true;ta.style.position='fixed';ta.style.top='0';ta.style.opacity='0';
  (btn.closest('.sheet')||document.body).appendChild(ta);ta.focus({preventScroll:true});
  ta.select();ta.setSelectionRange(0,ta.value.length);
  try{copied=document.execCommand('copy')}catch{copied=false}ta.remove();
  btn.focus({preventScroll:true})}
 ctx.postcardState.copied=copied;
 btn.textContent=copied?'\u2713 Link copied':'Copy garden link';
 // Button already says copied; note carries only the image state.
 note.textContent=copied?(ctx.postcardState.making?
   'Making image\u2026':
   '\u2713 Visit link copied \u00b7 '+ctx.postcardState.name):
  'Couldn\u2019t copy the link \u00b7 tap Copy garden link again'};
const shareVisitLink=async()=>{
 if(!ctx.postcardState||!ctx.postcardState.visitUrl)return;
 trackSafely('share',{kind:'postcard_visit_link'});
 if(navigator.share){
  try{await navigator.share({title:ctx.postcardState.name,
   text:'Visit '+ctx.postcardState.name,url:ctx.postcardState.visitUrl});return}
  catch(e){if(e instanceof DOMException&&e.name==='AbortError')return}}
 await copyVisitLink()};
(document.getElementById('postcardShareBtn') as HTMLElement).onclick=async()=>{
 if(!ctx.postcardState||!ctx.postcardState.visitUrl)return;
 if(!ctx.postcardState.blob){await shareVisitLink();return}
 const f=new File([ctx.postcardState.blob],'bloom-postcard.png',{type:'image/png'});
 trackSafely('share',{kind:'postcard'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){
  try{await navigator.share({files:[f],title:ctx.postcardState.name,
   text:'Visit '+ctx.postcardState.name+' \u00b7 Bloom',url:ctx.postcardState.visitUrl});return}catch(e){if(e&&(e as {name?: string}).name==='AbortError')return}}
 await shareVisitLink()};
(document.getElementById('postcardDownloadBtn') as HTMLElement).onclick=()=>{
 if(!ctx.postcardState||!ctx.postcardState.objectUrl)return;
 const a=document.createElement('a');a.href=ctx.postcardState.objectUrl;
 a.download='bloom-postcard.png';a.click();trackSafely('postcard_download',{});
 (document.getElementById('postcardLinkText') as HTMLElement).textContent=
  '\u2713 Postcard saved'};
(document.getElementById('postcardCopyBtn') as HTMLElement).onclick=async()=>{
 if(!ctx.postcardState||!ctx.postcardState.visitUrl)return;
 trackSafely('share',{kind:'postcard_visit_link'});
 await copyVisitLink()};
  return { destroy: () => ctx.destroyListeners("save/sharePostcard") };
}
