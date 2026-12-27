// Buy-plot frontier choices + land sheet, zoom buttons.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: any = cellCentre__raw;
import { ATLAS_FILES as ATLAS_FILES__raw, frameOf as frameOf__raw, iconHTML as iconHTML__raw } from "../assets";
const ATLAS_FILES: any = ATLAS_FILES__raw;
const frameOf: any = frameOf__raw;
const iconHTML: any = iconHTML__raw;
import { CROPS as CROPS__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
import { seeded as seeded__raw } from "../core/format";
const seeded: any = seeded__raw;
import { EXPANSION as EXPANSION__raw, cellType as cellType__raw } from "../state/land";
const EXPANSION: any = EXPANSION__raw;
const cellType: any = cellType__raw;
import { updateZoomControls as updateZoomControls__raw } from "./components/ZoomControls";
const updateZoomControls: any = updateZoomControls__raw;

export function registerLandSheet(ctx: BloomContext): void {
ctx.frontierOptions = function frontierOptions(){const owned: any=new Set(ctx.S.cells.map((c?: any)=>c.col+','+c.row));const out: any=[];
 const adjacent=(f?: any)=>[[1,0],[-1,0],[0,1],[0,-1]]
  .some(([dc,dr]: any)=>owned.has((f[0]+dc)+','+(f[1]+dr)));
 for(const f of EXPANSION){
  if(!owned.has(f[0]+','+f[1])&&adjacent(f))out.push({col:f[0],row:f[1]});
  if(out.length===3)break}
 if(!out.length)out.push(ctx.frontierCell());
 return out};
ctx.landChoiceLabel = function landChoiceLabel(cell?: any){const b=ctx.gardenBounds(),c=cellCentre(cell),cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2;
 const dx=c[0]-cx,dy=c[1]-cy;return dy>Math.abs(dx)?(dx<-20?'Front-left':dx>20?'Front-right':'Front'):dx<-20?'Left':dx>20?'Right':'Back'};
ctx.landAdjacency = function landAdjacency(cell?: any){const nb=ctx.S.cells.filter((x?: any)=>Math.abs(x.col-cell.col)+Math.abs(x.row-cell.row)===1);
 const crops: any=[...new Set(nb.map((x?: any)=>x.crop).filter(Boolean).map((k?: any)=>CROPS[k].name))];
 const water=nb.some((x?: any)=>['pond','paddy','irrigation'].includes(cellType(x)));
 return (crops.length?'Beside '+crops.slice(0,2).join(' + '):'Beside open grass')+(water?' \u00b7 moist bonus':'')};
ctx.landArrow = function landArrow(cell?: any){const l=ctx.landChoiceLabel(cell);
 return ({'Front-left':'\u2199','Front':'\u2193','Front-right':'\u2198',
  'Left':'\u2190','Right':'\u2192','Back':'\u2191'} as any)[l]||'\u2193'};
ctx.landAtlasImg = function landAtlasImg(idx?: any){
 if(!ctx._landAtlasImgs[idx]){const im: any=new Image();im.src=ATLAS_FILES[idx];
  ctx._landAtlasImgs[idx]=im}
 return ctx._landAtlasImgs[idx]};
ctx.openLand = function openLand(){const lt=ctx.nextLandType(),p=ctx.price(),nm=ctx.nextMilestone();
 const kindName=lt==='pond'?'New pond':lt==='paddy'?'New paddy':lt==='irrigation'?'New channel':'New plot';
 (document.getElementById('landTitle') as any).textContent=kindName;
 const opts=ctx.frontierOptions();ctx.selectedLandChoice=opts[0];
 const all: any=[...ctx.S.cells,...opts];
 const minC=Math.min(...all.map((c?: any)=>c.col)),maxC=Math.max(...all.map((c?: any)=>c.col));
 const minR=Math.min(...all.map((c?: any)=>c.row)),maxR=Math.max(...all.map((c?: any)=>c.row));
 const spanX=(maxC-minC)+(maxR-minR)+2,spanY=((maxC-minC)+(maxR-minR))/2+2;
 const mapW=Math.min(340,window.innerWidth-72),dw=Math.min(78,mapW/spanX*2),dh=dw/2;
 const mapH=Math.max(120,spanY*dh+18);
 const pos=(c?: any)=>[mapW/2+((c.col-minC)-(c.row-minR))*dw/2-((maxC-minC)-(maxR-minR))*dw/4,
  Math.max(16,(mapH-spanY*dh)/2)+((c.col-minC)+(c.row-minR))*dh/2];
 const map=(document.getElementById('landMap') as any);
 map.style.width=mapW+'px';map.style.height=mapH+'px';map.innerHTML='';
 const cv=(document.createElement('canvas') as any);
 cv.width=mapW*2;cv.height=mapH*2;cv.setAttribute('aria-hidden','true');
 map.appendChild(cv);
 const drawPreview=()=>{
  const g=cv.getContext('2d');g.setTransform(2,0,0,2,0,0);
  const grad=g.createLinearGradient(0,0,0,mapH);
  grad.addColorStop(0,'#93a84e');grad.addColorStop(1,'#7ba23f');
  g.fillStyle=grad;g.fillRect(0,0,mapW,mapH);
  for(let i=0;i<260;i++){const x=seeded(i*3.7)*mapW,y=seeded(i*9.1)*mapH;
   g.fillStyle=i%3?'rgba(64,85,53,.35)':'rgba(198,216,138,.4)';
   g.fillRect(x,y,2,4)}
  const img=(idx?: any)=>ctx.landAtlasImg(idx);
  const drawFrame=(name?: any,x?: any,y?: any,w?: any,alpha?: any)=>{
   const f=frameOf(name);if(!f||f[0]<0)return;
   const im=img(f[0]);if(!im||!im.complete||!im.naturalWidth)return;
   const h=w*f[4]/f[3];g.save();if(alpha!=null)g.globalAlpha=alpha;
   g.imageSmoothingEnabled=false;
   g.drawImage(im,f[1],f[2],f[3],f[4],x-w/2,y-h,w,h);g.restore()};
  const diamond=(c?: any,fill?: any,stroke?: any,lw?: any)=>{
   const xy=pos(c);g.beginPath();
   g.moveTo(xy[0],xy[1]-dh/2);g.lineTo(xy[0]+dw/2,xy[1]);
   g.lineTo(xy[0],xy[1]+dh/2);g.lineTo(xy[0]-dw/2,xy[1]);g.closePath();
   if(fill){g.fillStyle=fill;g.fill()}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||2;g.stroke()}
   return xy};
  const sorted=[...ctx.S.cells].sort((a?: any,b?: any)=>(a.col+a.row)-(b.col+b.row));
  sorted.forEach((c?: any)=>{const ct=cellType(c),xy=pos(c);
   diamond(c,ct==='pond'?'#276c7b':ct==='paddy'?'#3d8ab5':'#765039',
    'rgba(73,49,38,.35)',1.5);
   g.save();g.beginPath();
   g.moveTo(xy[0],xy[1]-dh/2);g.lineTo(xy[0]+dw/2,xy[1]);
   g.lineTo(xy[0],xy[1]+dh/2);g.lineTo(xy[0]-dw/2,xy[1]);g.closePath();g.clip();
   if(ct==='soil'||ct==='irrigation')
    drawFrame(['soil_a','soil_b','soil_c','soil_d']
     [Math.floor(seeded(c.col*7+c.row*13)*4)%4],xy[0],xy[1]+dh/2,dw*1.02);
   if(ct==='pond')drawFrame('pond',xy[0],xy[1]+dh*.62,dw*.92);
   if(ct==='paddy'){drawFrame('paddy',xy[0],xy[1]+dh*.62,dw*.95);
    g.strokeStyle='rgba(126,200,227,.6)';g.lineWidth=2;
    for(let i=1;i<4;i++){g.beginPath();
     g.moveTo(xy[0]-dw/2,xy[1]-dh/2+i*dh/4);
     g.lineTo(xy[0]+dw/2,xy[1]-dh/2+i*dh/4);g.stroke()}}
   if(ct==='irrigation'){g.strokeStyle='#3d8ab5';g.lineWidth=Math.max(3,dw*.1);
    g.beginPath();g.moveTo(xy[0]-dw/2,xy[1]);g.lineTo(xy[0]+dw/2,xy[1]);g.stroke();
    g.strokeStyle='#9fd4ee';g.lineWidth=2;g.beginPath();
    g.moveTo(xy[0]-dw/2,xy[1]-2);g.lineTo(xy[0]+dw/2,xy[1]-2);g.stroke()}
   g.restore();
   if(c.crop){const spr=CROPS[c.crop].sprite;
    if(c.stage==='ripe')drawFrame(spr,xy[0],xy[1]+dh*.42,dw*.74);
    else if(c.stage==='young')drawFrame(spr,xy[0],xy[1]+dh*.4,dw*.52,.96);
    else if(c.stage==='resting')drawFrame(spr,xy[0],xy[1]+dh*.4,dw*.5,.55);
    else drawFrame('sakura_sprout',xy[0],xy[1]+dh*.36,dw*.34,.95)}
   else if(ct==='pond')drawFrame('lotus',xy[0],xy[1]+dh*.4,dw*.44,.95);
   else if(ct==='soil')drawFrame('sakura_sprout',xy[0],xy[1]+dh*.34,dw*.3,.9)});
  // frontier choices: glowing diamonds, selected one strongest
  opts.forEach((cell?: any,oi?: any)=>{const sel=cell===ctx.selectedLandChoice,xy=pos(cell);
   g.save();g.shadowColor='#e9b842';g.shadowBlur=sel?18:8;
   diamond(cell,sel?'rgba(233,184,66,.85)':'rgba(246,229,189,.45)',
    sel?'#fff8e6':'#e9b842',sel?3.5:2.5);g.restore();
   if(lt==='pond')drawFrame('lotus',xy[0],xy[1]+dh*.4,dw*.46,sel?1:.75);
   else if(lt==='paddy')drawFrame('rice',xy[0],xy[1]+dh*.42,dw*.46,sel?1:.75);
   else drawFrame('sakura_sprout',xy[0],xy[1]+dh*.36,dw*.36,sel?1:.75);
   const baseLabel=ctx.landChoiceLabel(cell);
   const dupN=opts.filter((o?: any)=>ctx.landChoiceLabel(o)===baseLabel).length;
   const dupI=opts.slice(0,oi).filter((o?: any)=>ctx.landChoiceLabel(o)===baseLabel).length;
   const label=ctx.landArrow(cell)+' '+baseLabel+(dupN>1?' '+(dupI+1):'');
   g.font='900 11px system-ui';const tw=g.measureText(label).width+14;
   const lx=Math.max(tw/2+2,Math.min(mapW-tw/2-2,
     xy[0]+(xy[0]<mapW/2?-18:18))),
    ly=Math.max(12,xy[1]-dh/2-10-(oi%2)*17);
   g.fillStyle=sel?'#c73e1d':'rgba(53,36,31,.82)';
   g.beginPath();g.roundRect(lx-tw/2,ly-10,tw,20,10);g.fill();
   g.fillStyle='#f6e5bd';g.textAlign='center';g.textBaseline='middle';
   g.fillText(label,lx,ly+1)});
 };
 const renderChoice=()=>{
  drawPreview();
  map.querySelectorAll('.landCell.cand').forEach((el?: any,i?: any)=>
   el.classList.toggle('sel',opts[i]===ctx.selectedLandChoice));
  const nb=ctx.S.cells.filter((x?: any)=>Math.abs(x.col-ctx.selectedLandChoice.col)+Math.abs(x.row-ctx.selectedLandChoice.row)===1);
  const chips: any=[];
  const seen: any=new Set();
  nb.forEach((x?: any)=>{if(x.crop&&!seen.has(x.crop)){seen.add(x.crop);
   chips.push('<span class="chip">'+iconHTML(CROPS[x.crop].sprite,20,true)+CROPS[x.crop].name+'</span>')}});
  if(nb.some((x?: any)=>['pond','paddy','irrigation'].includes(cellType(x))))
   chips.push('<span class="chip good">'+iconHTML('droplet',20,true)+'Moist \u2713</span>');
  if(!chips.length)chips.push('<span class="chip">'+iconHTML('tuft',20,true)+'Open grass</span>');
  if(nm)chips.push('<span class="chip">'+iconHTML(nm.icon||'kosumosu',20,true)+
   (nm.land===ctx.S.cells.length+1?('Unlocks '+nm.title)
    :(nm.title+' · '+(nm.land-ctx.S.cells.length)+' plots'))+'</span>');
  (document.getElementById('landChips') as any).innerHTML=chips.join('');
  const priceEl=(document.getElementById('landPrice') as any);
  priceEl.className='price'+(ctx.S.coins<p?' poor':'');
  priceEl.innerHTML=iconHTML('coin',34,true)+' '+p.toLocaleString();
  (document.getElementById('landDelta') as any).innerHTML=ctx.S.coins<p
   ?iconHTML('basket',18,true)+' Sell ripe first'
   :iconHTML('coin',16,true)+' '+ctx.S.coins.toLocaleString()+' \u2192 <b>'+(ctx.S.coins-p).toLocaleString()+'</b>';
  const buy=(document.getElementById('buyBtn') as any);
  buy.innerHTML=iconHTML(lt==='pond'?'pond':lt==='paddy'?'paddy':lt==='irrigation'?'droplet':'soil_a',26,true)+
   ' Buy \u00b7 '+iconHTML('coin',20,true)+' '+p;
  buy.disabled=ctx.S.coins<p;
  buy.setAttribute('aria-label','Buy '+ctx.landChoiceLabel(ctx.selectedLandChoice).toLowerCase()+
   ' plot for '+p+' coins, '+(ctx.S.coins<p?('need '+(p-ctx.S.coins)+' more'):((ctx.S.coins-p)+' left')))};
 opts.forEach((cell?: any)=>{const b=(document.createElement('button') as any);
  b.className='landCell cand';const xy=pos(cell);
  b.style.cssText='left:'+xy[0]+'px;top:'+xy[1]+'px;width:'+Math.max(44,dw)+'px;height:'+Math.max(44,dh+18)+'px';
  b.setAttribute('aria-label',ctx.landChoiceLabel(cell)+' plot, '+ctx.landAdjacency(cell));
  b.onclick=()=>{ctx.selectedLandChoice=cell;renderChoice();ctx.pluck(587)};map.appendChild(b)});
 // redraw once atlas images arrive (cached after first open)
 [0,1,2,3,4].forEach((i?: any)=>{const im=ctx.landAtlasImg(i);
  if(im&&!im.complete)ctx.listen(im, 'load',drawPreview,{once:true})});
 renderChoice();
 ctx.openSheet('landSheet')};
ctx.scheduleCamSave = function scheduleCamSave(){clearTimeout(ctx._camSaveTimer);ctx._camSaveTimer=setTimeout(()=>ctx.save(),500)};
ctx.syncZoomBtns = function syncZoomBtns(){const root=(document.getElementById('zoomBtns') as any);if(!root)return;
 updateZoomControls(root,{canZoomIn:ctx.S.cam.z<ctx.MAX_ZOOM-.001,canZoomOut:ctx.S.cam.z>ctx.minZoom()+.001})};
}

export function initLandSheet(ctx: BloomContext): BloomModule {
ctx.selectedLandChoice = null;
ctx._landAtlasImgs = [];
(document.getElementById('buyBtn') as any);
(document.getElementById('buyBtn') as any).onclick=()=>{if(ctx.buyLand(ctx.selectedLandChoice))ctx.closeSheets()};
(document.getElementById('homeTorii') as any).innerHTML=iconHTML('torii',18);
(document.getElementById('leavePollenBtn') as any).innerHTML=iconHTML('flowers',22,true)+' Pollen';
(document.getElementById('returnGardenBtn') as any).innerHTML=iconHTML('torii',22,true)+' My garden';
(document.getElementById('tomorrowInstallBtn') as any).innerHTML=iconHTML('torii',22,true)+' Home';
(document.getElementById('tomorrowNotifyBtn') as any).innerHTML=iconHTML('droplet',22,true)+' Ripe';
(document.getElementById('homeBtn') as any).onclick=()=>{ctx.frameGarden(true);ctx.draw()};
{const zoomBy=(f?: any)=>{ctx.camTarget=null;const[wx,wy]=ctx.toWorld(ctx.VW/2,ctx.VH*.52);
  const nz=ctx.clampZoom(ctx.S.cam.z*f);ctx.S.cam.z=nz;ctx.S.cam.x=wx;ctx.S.cam.y=wy;ctx.clampCam();ctx.draw();ctx.syncZoomBtns();ctx.scheduleCamSave()};
 (document.getElementById('zoomInBtn') as any).onclick=()=>zoomBy(1.35);
 (document.getElementById('zoomOutBtn') as any).onclick=()=>zoomBy(1/1.35)}
ctx._zoomInBtn = null;
ctx._zoomOutBtn = null;
ctx._camSaveTimer = null;
(document.getElementById('ready') as any).onclick=()=>{const r=ctx.S.cells.find((c?: any)=>c.stage==='ripe');
 if(r){const c=cellCentre(r),sp=ctx.toScreen(c[0],c[1]);ctx.sell(r,sp[0],sp[1])}else ctx.frameGarden(true);
 ctx.hint('Tap ripe crop')};
(document.getElementById('harvestAllBtn') as any).onclick=ctx.bulkHarvest;
(document.getElementById('waterAllBtn') as any).onclick=ctx.bulkWater;
(document.getElementById('plantAllBtn') as any).onclick=ctx.bulkPlant;
(document.getElementById('beePlantBtn') as any).onclick=()=>{ctx.S.packets=(ctx.S.packets||0)+1;ctx.armedSeed='sakura_ajisai';ctx.setCurrentSeed('sakura_ajisai');ctx.syncArmed();ctx.save();ctx.closeSheets();ctx.hint('Tap empty soil')};
(document.getElementById('beeKeepBtn') as any).onclick=()=>{ctx.S.packets=(ctx.S.packets||0)+1;ctx.save();ctx.closeSheets();ctx.toast('Saved','sakura_sprout')};
  return { destroy: () => ctx.destroyListeners("ui/landSheet") };
}
