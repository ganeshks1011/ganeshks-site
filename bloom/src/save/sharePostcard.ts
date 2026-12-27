// Share links, visit snapshot, QR + postcard rendering.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { gridPoint as gridPoint__raw, cellPoly as cellPoly__raw, cellCentre as cellCentre__raw } from "../index";
const gridPoint: any = gridPoint__raw;
const cellPoly: any = cellPoly__raw;
const cellCentre: any = cellCentre__raw;
import { frameOf as frameOf__raw } from "../assets";
const frameOf: any = frameOf__raw;
import { CROPS as CROPS__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
import { seeded as seeded__raw } from "../core/format";
const seeded: any = seeded__raw;
import { cellType as cellType__raw } from "../state/land";
const cellType: any = cellType__raw;
import { ANIMALS as ANIMALS__raw } from "../characters/catalog";
const ANIMALS: any = ANIMALS__raw;
import { encodeVisitSnapshot as encodeVisitSnapshot__raw, encodeBackupHash as encodeBackupHashState__raw } from "./codec";
const encodeVisitSnapshot: any = encodeVisitSnapshot__raw;
const encodeBackupHashState: any = encodeBackupHashState__raw;
import { PIXEL_MAPS as PIXEL_MAPS__raw } from "../characters/pixelSprites";
const PIXEL_MAPS: any = PIXEL_MAPS__raw;
import { track as track__raw } from "../systems/analytics";
const track: any = track__raw;

export function registerSharePostcard(ctx: BloomContext): void {
ctx.shareLink = function shareLink(hash?: any){return location.origin+location.pathname+hash};
ctx.shareText = async function shareText(title?: any,text?: any,url?: any,copied?: any){if(navigator.share){try{await navigator.share({title,text,url});return}catch(e: any){}}
 if(navigator.clipboard){try{await navigator.clipboard.writeText(url);ctx.toast(copied||'Link copied');return}catch(e: any){}}
 ctx.toast('Copy failed. Try save a file instead','signpost')};
ctx.visitSnapshot = function visitSnapshot(){return{v:4,name:ctx.gardenName(),n:ctx.nonce(),land:ctx.S.cells.length,
 cells:ctx.S.cells.map((c?: any)=>[c.col,c.row,c.crop,c.stage,cellType(c)]),
 species:[...new Set(ctx.S.cells.map((c?: any)=>c.crop).filter(Boolean))].length}};
ctx.visitLink = function visitLink(){return ctx.shareLink('#v='+encodeVisitSnapshot(ctx.visitSnapshot()))};
ctx.encodeBackupHash = async function encodeBackupHash(state?: any){return encodeBackupHashState(state||ctx.S)};
ctx.loadQrCode = function loadQrCode(){
 if(window.qrcode)return Promise.resolve(window.qrcode);
 if(ctx.qrLoadPromise)return ctx.qrLoadPromise;
 ctx.qrLoadPromise=new Promise((resolve?: any,reject?: any)=>{
  const sc=(document.createElement('script') as any);
  sc.src='qr.js?v=b20261226-30';sc.async=true;
  sc.onload=()=>window.qrcode?resolve(window.qrcode):reject(new Error('QR unavailable'));
  sc.onerror=()=>reject(new Error('QR unavailable'));
  document.head.appendChild(sc)});
 return ctx.qrLoadPromise};
ctx.drawQrCode = function drawQrCode(g?: any,url?: any,x?: any,y?: any,size?: any){
 if(!window.qrcode)return null;
 const qr=window.qrcode(0,'M');qr.addData(url,'Byte');qr.make();
 const count=qr.getModuleCount(),quiet=4,total=count+quiet*2;
 const scale=Math.max(1,Math.floor(size/total)),drawn=scale*total;
 const ox=x+Math.floor((size-drawn)/2),oy=y+Math.floor((size-drawn)/2);
 g.fillStyle='#ffffff';g.fillRect(ox,oy,drawn,drawn);
 g.fillStyle='#1f150f';
 for(let r=0;r<count;r++)for(let c=0;c<count;c++)
  if(qr.isDark(r,c))g.fillRect(ox+(c+quiet)*scale,oy+(r+quiet)*scale,scale,scale);
 return{modules:count,scale,drawn}};
ctx.postcard = function postcard(){
 const name=ctx.gardenName(),url=ctx.visitLink(),cv2=(document.createElement('canvas') as any);
 cv2.width=1080;cv2.height=1350;const g=cv2.getContext('2d');
 g.fillStyle='#849b49';g.fillRect(0,0,1080,1350);
 const finish=()=>{ // show the drawn canvas at once; PNG encode can take
   // seconds on slow devices, so the share blob finishes in background
   const img=(document.getElementById('postcardPreview') as any);
   const old=(document.getElementById('postcardCanvas') as any);if(old)old.remove();
   cv2.id='postcardCanvas';cv2.setAttribute('role','img');
   cv2.setAttribute('aria-label','Garden postcard preview');
   img.style.display='none';img.parentNode.insertBefore(cv2,img);
   (document.getElementById('postcardTitle') as any).textContent=name;
   (document.getElementById('postcardLinkText') as any).textContent='Scan to visit · ganeshks.com/bloom';
  const shareBtn=(document.getElementById('postcardShareBtn') as any),
   dlBtn=(document.getElementById('postcardDownloadBtn') as any);
  shareBtn.disabled=true;dlBtn.disabled=true;shareBtn.textContent='Making\u2026';dlBtn.textContent='Making\u2026'; // until the PNG blob lands
   ctx.openSheet('postcardSheet');
   track('postcard_preview',{qr:!!(ctx.postcardState&&ctx.postcardState.qrModules),
    qr_modules:ctx.postcardState?ctx.postcardState.qrModules||0:0,url_length:url.length});
   cv2.toBlob((b?: any)=>{if(!b)return;
    if(ctx.postcardState&&ctx.postcardState.objectUrl)URL.revokeObjectURL(ctx.postcardState.objectUrl);
    const objectUrl=URL.createObjectURL(b);
    ctx.postcardState={blob:b,objectUrl,visitUrl:url,name,qrModules:ctx.postcardState?ctx.postcardState.qrModules:0,scene:ctx.postcardState?ctx.postcardState.scene:null};
    shareBtn.disabled=false;dlBtn.disabled=false;shareBtn.textContent='Share';dlBtn.textContent='Download';
    img.src=objectUrl;img.style.display='';cv2.remove()},'image/png')};
 const drawCard=()=>{
  const b=ctx.gardenBounds(),decor=ctx.decorList();
  const pondDecor=decor.find((d?: any)=>d[0]==='pond');
  const boyPos=(typeof ctx.boy!=='undefined'&&ctx.boy)?{x:ctx.boy.x,y:ctx.boy.y,face:ctx.boy.face||1}
   :{...ctx.boyHome(),face:1};
  const present=ANIMALS.filter((cfg?: any)=>ctx.animalAttraction(cfg).present)
   .map((cfg?: any)=>{const pos=ctx.animalPosAt(cfg,(cfg._rt&&cfg._rt.t)||cfg.phase,b,pondDecor,decor);
    return{cfg,x:pos.x,y:pos.y,face:(cfg._rt&&cfg._rt.face)||1}});
  // Adaptive framing: garden hero, surroundings margin grows with garden
  // but caps so a 100-plot garden still fills the card.
  const gw=b.maxX-b.minX,gh=b.maxY-b.minY;
  const mX=Math.min(150,Math.max(95,gw*.30)),mT=Math.min(175,Math.max(135,gh*.45)),
   mB=Math.min(115,Math.max(85,gh*.28));
  let minX=b.minX-mX,maxX=b.maxX+mX,minY=b.minY-mT,maxY=b.maxY+mB;
  present.concat([boyPos]).forEach((a?: any)=>{minX=Math.min(minX,a.x-70);maxX=Math.max(maxX,a.x+70);
   minY=Math.min(minY,a.y-90);maxY=Math.max(maxY,a.y+40)});
  const scale=Math.min((1080-56)/(maxX-minX),(1010-44)/(maxY-minY));
  const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
  const X=(x?: any)=>540+(x-cx)*scale,Y=(y?: any)=>505+(y-cy)*scale;
  // Field: seeded patches, tufts, petals (same palette as in-game grass).
  g.fillStyle='#8b9a44';g.fillRect(0,0,1080,1010);
  const patchCols: any=['#7f9040','#96a44a','#a3ae52','#849843','#8fa248'];
  for(let i=0;i<90;i++){g.globalAlpha=.32;g.fillStyle=patchCols[i%5];
   g.beginPath();g.ellipse(seeded(i*7+1)*1080,seeded(i*7+2)*1010,
    40+seeded(i*7+3)*110,(40+seeded(i*7+3)*110)*.55,seeded(i)*3,0,7);g.fill()}
  g.globalAlpha=1;g.lineCap='round';
  const bladeCols: any=['#5d7742','#405535','#6e863a','#a9b75e','#c5c879','#7ba23f'];
  for(let i=0;i<850;i++){const x=seeded(i*3+11)*1080,y=seeded(i*3+12)*1010,
    h=5+seeded(i*3+13)*8,lean=(seeded(i*5+1)-.5)*9;
   g.strokeStyle=bladeCols[i%6];g.globalAlpha=.30+seeded(i*9)*.4;g.lineWidth=2.2;
   g.beginPath();g.moveTo(x,y);g.lineTo(x+lean,y-h);g.stroke()}
  g.globalAlpha=1;
  for(let i=0;i<26;i++){g.fillStyle=i%3?'#f4b8c9':'#f6e5bd';g.globalAlpha=.75;
   g.beginPath();g.ellipse(seeded(i*17+4)*1080,seeded(i*17+9)*1010,7,4,seeded(i*3)*3,0,7);g.fill()}
  g.globalAlpha=1;
  const drawSprite=(name?: any,x?: any,y?: any,w?: any,flip?: any,alpha?: any)=>{
   const f=frameOf(name);if(!f||f[0]<0||!ctx.atlasLoaded[f[0]])return false;
   const dw=w*scale,dh=dw*f[4]/f[3];
   g.save();if(alpha!=null)g.globalAlpha=alpha;
   g.translate(X(x),Y(y));if(flip)g.scale(-1,1);
   g.imageSmoothingEnabled=false;
   g.drawImage(ctx.atlasLoaded[f[0]],f[1],f[2],f[3],f[4],-dw/2,-dh,dw,dh);
   g.restore();return true};
  const shadow=(x?: any,y?: any,rx?: any)=>{g.fillStyle='rgba(31,47,41,.28)';
   g.beginPath();g.ellipse(X(x),Y(y),rx*scale,rx*.28*scale,0,0,7);g.fill()};
  // Soil plots with textured variants, pond/paddy/irrigation overlays.
  const poly=(pts?: any)=>{g.beginPath();pts.forEach((pt?: any,i?: any)=>{
   const px=X(pt[0]),py=Y(pt[1]);i?g.lineTo(px,py):g.moveTo(px,py)});g.closePath()};
  ctx.S.cells.forEach((cell?: any)=>{const pts=cellPoly(cell.col,cell.row),ct=cellType(cell),
    c=cellCentre(cell);
   poly(pts);
   g.fillStyle=ct==='pond'?'#276c7b':ct==='paddy'?'#4a7a5c':
    '#'+(ctx.BIOME_SOIL[Math.min(cell.row,ctx.BIOME_SOIL.length-1)]||0x765039).toString(16).padStart(6,'0');
   g.fill();
   if(ct==='soil'||ct==='irrigation'){
    const variant=['soil_a','soil_b','soil_c','soil_d']
     [Math.floor(seeded(cell.col*7+cell.row*13)*4)%4];
    const f=frameOf(variant);
    if(f&&ctx.atlasLoaded[f[0]]){const dw=97*scale,dh=dw*f[4]/f[3];
     g.imageSmoothingEnabled=false;
     g.drawImage(ctx.atlasLoaded[f[0]],f[1],f[2],f[3],f[4],X(c[0])-dw/2,Y(c[1])-dh/2,dw,dh)}}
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
  const ents: any=[];
  decor.forEach(([nm,x,y,w]: any)=>ents.push({y,draw:()=>{
   shadow(x,y,w*.34);drawSprite(nm,x,y,w)}}));
  ctx.S.cells.forEach((cell?: any)=>{if(!cell.crop||!CROPS[cell.crop])return;const c=cellCentre(cell);
   ents.push({y:c[1]+24,draw:()=>{
    const spr=CROPS[cell.crop].sprite,sd=seeded(cell.col*31+cell.row*17);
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
  present.forEach((a?: any)=>ents.push({y:a.y+30,draw:()=>{
   const cfg=a.cfg,w=(cfg.kind==='deer'?54:cfg.kind==='frog'?36:48)*cfg.scale;
   shadow(a.x,a.y,w*.42);
   if(cfg.kind==='dog'){ // pixel-map sprite, drawn chunky like in game
    const m=PIXEL_MAPS.dog_idle,px=w*scale/m.rows[0].length;
    g.save();g.translate(X(a.x),Y(a.y));if(a.face<0)g.scale(-1,1);
    m.rows.forEach((row?: any,ry?: any)=>{[...row].forEach((ch?: any,rx?: any)=>{
     if(m.pal[ch]){g.fillStyle=m.pal[ch];
      g.fillRect(-w*scale/2+rx*px,-m.rows.length*px+ry*px,px+.5,px+.5)}})});
    g.restore()}
   else drawSprite('animal_'+cfg.kind+'_idle',a.x,a.y,w,a.face<0)}}));
  ents.push({y:ctx.nameSignPos()[1]+30,draw:()=>{
   const p=ctx.nameSignPos(),sx=X(p[0]),sy=Y(p[1]);
   const w=Math.max(165,Math.min(245,ctx.nameSignWidth()*scale*.95)),h=w*.34;
   g.fillStyle='rgba(57,37,31,.28)';
   g.beginPath();g.ellipse(sx,sy+h*.62,w*.34,h*.16,0,0,7);g.fill();
   g.fillStyle='#60443a';g.strokeStyle='#35241f';g.lineWidth=3;
   [-w/2+18,w/2-30].forEach((off?: any)=>{g.fillRect(sx+off,sy+h*.1,12,h*.62);
    g.strokeRect(sx+off,sy+h*.1,12,h*.62)});
   g.fillStyle='#b5814a';g.strokeStyle='#60443a';g.lineWidth=5;
   g.beginPath();g.roundRect(sx-w/2,sy-h,w,h,14);g.fill();g.stroke();
   g.fillStyle='#f3d9a4';g.strokeStyle='#8a5a2a';g.lineWidth=3;
   g.beginPath();g.roundRect(sx-w/2+9,sy-h+9,w-18,h-18,10);g.fill();g.stroke();
   drawSprite('sakura_sprout',p[0]-(w/2-34)/scale,p[1]+(h/2-6)/scale,34/scale);
   g.fillStyle='#35241f';g.textAlign='center';
   let fs=Math.round(h*.42);g.font='900 '+fs+'px system-ui';
   while(fs>20&&g.measureText(name).width>w-92){fs-=2;g.font='900 '+fs+'px system-ui'}
   g.fillText(name,sx+22,sy-h/2+fs*.36)}});
  ents.sort((p?: any,q?: any)=>p.y-q.y).forEach((e?: any)=>e.draw());
  // Footer: name, species, brand, QR corner.
  g.fillStyle='rgba(246,229,189,.97)';g.fillRect(0,1010,1080,340);
  g.fillStyle='#263b2c';g.textAlign='left';
  let fs=72;g.font='900 '+fs+'px system-ui';
  while(fs>34&&g.measureText(name).width>610){fs-=4;g.font='900 '+fs+'px system-ui'}
  g.fillText(name,64,1106);
  const species=[...new Set(ctx.S.cells.map((c?: any)=>c.crop).filter((k?: any)=>k&&CROPS[k]))].map((k?: any)=>CROPS[k].name);
  g.font='38px system-ui';g.fillText(species.slice(0,3).join(' \u00b7 '),64,1172);
  g.font='900 34px system-ui';g.fillStyle='#405535';
  g.fillText('Bloom \u00b7 a small garden',64,1236);
  g.font='900 36px system-ui';g.fillText('Scan to visit',64,1292);
  g.fillStyle='#ffffff';g.strokeStyle='#35241f';g.lineWidth=4;
  g.beginPath();g.roundRect(724,1032,292,292,18);g.fill();g.stroke();
  let qrInfo: any=null;
  try{qrInfo=ctx.drawQrCode(g,url,736,1044,268)}catch(e: any){}
  ctx.postcardState={qrModules:qrInfo?qrInfo.modules:0,visitUrl:url,name,
   scene:{scale:+scale.toFixed(3),plots:ctx.S.cells.length,decor:decor.length,
    animals:present.map((a?: any)=>a.cfg.kind),boy:true}};
  if(!qrInfo){g.fillStyle='#263b2c';g.textAlign='center';
   g.font='900 34px system-ui';g.fillText('Visit',870,1162);
   g.font='30px system-ui';g.fillText('ganeshks.com/bloom',870,1212)}
  finish()};
 // Deferred: QR encoder + only atlas tiers this garden shows.
 const loads=Promise.all([ctx.loadQrCode().catch(()=>null),
  ...[0,5,...ctx.neededTiers().map((t?: any)=>1+t)].map(ctx.loadAtlas)]);
 Promise.race([loads,new Promise((r?: any)=>setTimeout(r,4000))])
  .then(()=>{try{drawCard()}catch(e: any){try{finish()}catch(e2: any){}}})};
}

export function initSharePostcard(ctx: BloomContext): BloomModule {
ctx.qrLoadPromise = null;
ctx.postcardState = null;
(document.getElementById('postcardShareBtn') as any).onclick=async()=>{
 if(!ctx.postcardState||!ctx.postcardState.blob)return;
 const f: any=new File([ctx.postcardState.blob],'bloom-postcard.png',{type:'image/png'});
 track('share',{kind:'postcard'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){
  try{await navigator.share({files:[f],title:ctx.postcardState.name,
   text:'Visit '+ctx.postcardState.name+' \u00b7 Bloom',url:ctx.postcardState.visitUrl});return}catch(e: any){}}
 ctx.shareText(ctx.postcardState.name,'Visit '+ctx.postcardState.name,ctx.postcardState.visitUrl,'Visit link copied')};
(document.getElementById('postcardDownloadBtn') as any).onclick=()=>{
 if(!ctx.postcardState||!ctx.postcardState.objectUrl)return;
 const a=(document.createElement('a') as any);a.href=ctx.postcardState.objectUrl;
 a.download='bloom-postcard.png';a.click();track('postcard_download',{});
 ctx.toast('Postcard saved','sakura_tree')};
(document.getElementById('postcardCopyBtn') as any).onclick=()=>{
 if(!ctx.postcardState||!ctx.postcardState.visitUrl)return;
 track('share',{kind:'postcard_visit_link'});
 ctx.shareText(ctx.postcardState.name,'Visit '+ctx.postcardState.name,
  ctx.postcardState.visitUrl,'Visit link copied')};
  return { destroy: () => ctx.destroyListeners("save/sharePostcard") };
}
