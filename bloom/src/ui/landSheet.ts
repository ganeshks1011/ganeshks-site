// Buy-plot frontier choices + land sheet, zoom buttons.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/index";
import type { CellCoord } from "../geometry";
import { cellCentre } from "../index";
import { ATLAS_FILES, frameOf, iconHTML } from "../assets";
import { CROPS } from "../plants/index";
import { seeded } from "../core/format";
import { EXPANSION, cellType } from "../state/index";
import { updateZoomControls } from "./components/ZoomControls";

export function registerLandSheet(ctx: BloomContext): void {
ctx.frontierOptions = function frontierOptions(){const owned=new Set(ctx.S.cells.map((c)=>c.col+','+c.row));const out: CellCoord[]=[];
 const adjacent=(f: [number, number])=>[[1,0],[-1,0],[0,1],[0,-1]]
  .some(([dc,dr])=>owned.has((f[0]+dc)+','+(f[1]+dr)));
 for(const f of EXPANSION){
  if(!owned.has(f[0]+','+f[1])&&adjacent(f))out.push({col:f[0],row:f[1]});
  if(out.length===3)break}
 if(!out.length)out.push(ctx.frontierCell());
 return out};
ctx.landChoiceLabel = function landChoiceLabel(cell: CellCoord){const b=ctx.gardenBounds(),c=cellCentre(cell),cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2;
 const dx=c[0]-cx,dy=c[1]-cy;return dy>Math.abs(dx)?(dx<-20?'Front-left':dx>20?'Front-right':'Front'):dx<-20?'Left':dx>20?'Right':'Back'};
ctx.landAdjacency = function landAdjacency(cell: CellCoord){const nb=ctx.S.cells.filter((x)=>Math.abs(x.col-cell.col)+Math.abs(x.row-cell.row)===1);
 const crops=[...new Set(nb.map((x)=>x.crop).filter(Boolean).map((k)=>CROPS[k as string].name))];
 const water=nb.some((x)=>['pond','paddy','irrigation'].includes(cellType(x)));
 return (crops.length?'Beside '+crops.slice(0,2).join(' + '):'Beside open grass')+(water?' \u00b7 moist bonus':'')};
ctx.landArrow = function landArrow(cell: CellCoord){const l=ctx.landChoiceLabel(cell);
 return ({'Front-left':'\u2199','Front':'\u2193','Front-right':'\u2198',
  'Left':'\u2190','Right':'\u2192','Back':'\u2191'} as Record<string, string>)[l]||'\u2193'};
ctx.landAtlasImg = function landAtlasImg(idx: number){
 if(!ctx._landAtlasImgs[idx]){const im=new Image();im.src=ATLAS_FILES[idx];
  ctx._landAtlasImgs[idx]=im}
 return ctx._landAtlasImgs[idx]};
ctx.openLand = function openLand(){const lt=ctx.nextLandType(),p=ctx.price(),nm=ctx.nextMilestone();
 const kindName=lt==='pond'?'New pond':lt==='paddy'?'New paddy':lt==='irrigation'?'New channel':'New plot';
 (document.getElementById('landTitle') as HTMLElement).textContent=kindName;
 const opts=ctx.frontierOptions();ctx.selectedLandChoice=opts[0];
 const all: CellCoord[]=[...ctx.S.cells,...opts];
 const minC=Math.min(...all.map((c)=>c.col)),maxC=Math.max(...all.map((c)=>c.col));
 const minR=Math.min(...all.map((c)=>c.row)),maxR=Math.max(...all.map((c)=>c.row));
 const spanX=(maxC-minC)+(maxR-minR)+2,spanY=((maxC-minC)+(maxR-minR))/2+2;
 // Preview fills the sheet width and tiles run larger: at the old
 // 318px/78px cap the garden sat small in a dead green frame.
 const mapW=Math.min(352,window.innerWidth-38),dw=Math.min(92,mapW/spanX*2),dh=dw/2;
 const mapH=Math.max(108,spanY*dh+4);
 const rawPos=(c: CellCoord): [number, number]=>[mapW/2+((c.col-minC)-(c.row-minR))*dw/2-((maxC-minC)-(maxR-minR))*dw/4,
  Math.max(16,(mapH-spanY*dh)/2)+((c.col-minC)+(c.row-minR))*dh/2];
 // Centre the actual owned+frontier extent in the card: frontier
 // tiles cluster on one side, so span-based placement left a dead
 // green void opposite them (reviewer P1).
 const extent=all.map(rawPos);
 const shiftX=mapW/2-(Math.min(...extent.map((e)=>e[0]))+
  Math.max(...extent.map((e)=>e[0])))/2;
 const shiftY=mapH/2-(Math.min(...extent.map((e)=>e[1]))+
  Math.max(...extent.map((e)=>e[1])))/2;
 const pos=(c: CellCoord): [number, number]=>{
  const xy=rawPos(c);return [xy[0]+shiftX,xy[1]+shiftY]};
 const map=(document.getElementById('landMap') as HTMLElement);
 map.style.width=mapW+'px';map.style.height=mapH+'px';map.innerHTML='';
 const cv=document.createElement('canvas');
 cv.width=mapW*2;cv.height=mapH*2;cv.setAttribute('aria-hidden','true');
 map.appendChild(cv);
 // Label pill placement is fixed per open: compute once, share it
 // between canvas drawing and the tappable choice buttons.
 const LABEL_H=32,LABEL_FONT='900 13px system-ui';
 // Selected pill is deep green (same family as the Buy CTA);
 // cream text on it is 6.33:1, pinned in contrast.unit.test.ts.
 const SELECTED_PILL='#2e5b34',PILL_TEXT='#f6e5bd';
 type LandLabel={text: string;x: number;y: number;w: number};
 const labels: LandLabel[]=[];
 {const g=cv.getContext('2d') as CanvasRenderingContext2D;
  g.font=LABEL_FONT;
  const centres=opts.map((cell)=>pos(cell));
  opts.forEach((cell,oi)=>{const xy=centres[oi];
   const baseLabel=ctx.landChoiceLabel(cell);
   const dupN=opts.filter((o)=>ctx.landChoiceLabel(o)===baseLabel).length;
   const dupI=opts.slice(0,oi).filter((o)=>ctx.landChoiceLabel(o)===baseLabel).length;
   const text=baseLabel+(dupN>1?' '+(dupI+1):'');
   // Reserve room for the selected check so pill width never jumps.
   const w=g.measureText('\u2713 '+text).width+20;
   const x=Math.max(w/2+2,Math.min(mapW-w/2-2,
     xy[0]+(xy[0]<mapW/2?-18:18)));
   const y=Math.max(18,xy[1]-dh/2-16-(oi%2)*24);
   labels.push({text,x,y,w})});
  const clampX=(l: LandLabel)=>
   Math.max(l.w/2+2,Math.min(mapW-l.w/2-2,l.x));
  // Resolve in passes: lift a pill clear of pills placed before it,
  // and shift it sideways (within the map) so it never covers
  // another choice's tile centre / leader endpoint (reviewer P1).
  for(let pass=0;pass<4;pass++)labels.forEach((label,oi)=>{
   while(labels.slice(0,oi).some((l)=>
     Math.abs(l.x-label.x)<(l.w+label.w)/2+4&&
     Math.abs(l.y-label.y)<LABEL_H+2)&&label.y>18)label.y-=LABEL_H+2;
   centres.forEach((c,ci)=>{if(ci===oi)return;
    if(Math.abs(c[0]-label.x)<label.w/2+9&&
     Math.abs(c[1]-label.y)<LABEL_H/2+9){
     const away=label.x>=c[0]?c[0]+label.w/2+9:c[0]-label.w/2-9;
     label.x=away;label.x=clampX(label);
     if(Math.abs(c[0]-label.x)<label.w/2+9){
      label.x=c[0]-(away-c[0]);label.x=clampX(label)}}})})}
 const drawPreview=()=>{
  const g=cv.getContext('2d') as CanvasRenderingContext2D;g.setTransform(2,0,0,2,0,0);
  const grad=g.createLinearGradient(0,0,0,mapH);
  grad.addColorStop(0,'#93a84e');grad.addColorStop(1,'#7ba23f');
  g.fillStyle=grad;g.fillRect(0,0,mapW,mapH);
  for(let i=0;i<260;i++){const x=seeded(i*3.7)*mapW,y=seeded(i*9.1)*mapH;
   g.fillStyle=i%3?'rgba(64,85,53,.35)':'rgba(198,216,138,.4)';
   g.fillRect(x,y,2,4)}
  const img=(idx: number)=>ctx.landAtlasImg(idx);
  const drawFrame=(name: string,x: number,y: number,w: number,alpha?: number)=>{
   const f=frameOf(name);if(!f||f[0]<0)return;
   const im=img(f[0]);if(!im||!im.complete||!im.naturalWidth)return;
   const h=w*f[4]/f[3];g.save();if(alpha!=null)g.globalAlpha=alpha;
   g.imageSmoothingEnabled=false;
   g.drawImage(im,f[1],f[2],f[3],f[4],x-w/2,y-h,w,h);g.restore()};
  const diamond=(c: CellCoord,fill: string,stroke: string,lw?: number)=>{
   const xy=pos(c);g.beginPath();
   g.moveTo(xy[0],xy[1]-dh/2);g.lineTo(xy[0]+dw/2,xy[1]);
   g.lineTo(xy[0],xy[1]+dh/2);g.lineTo(xy[0]-dw/2,xy[1]);g.closePath();
   if(fill){g.fillStyle=fill;g.fill()}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||2;g.stroke()}
   return xy};
  const sorted=[...ctx.S.cells].sort((a,b)=>(a.col+a.row)-(b.col+b.row));
  sorted.forEach((c)=>{const ct=cellType(c),xy=pos(c);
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
   if(c.crop){const spr=CROPS[c.crop as string].sprite;
    if(c.stage==='ripe')drawFrame(spr,xy[0],xy[1]+dh*.42,dw*.74);
    else if(c.stage==='young')drawFrame(spr,xy[0],xy[1]+dh*.4,dw*.52,.96);
    else if(c.stage==='resting')drawFrame(spr,xy[0],xy[1]+dh*.4,dw*.5,.55);
    else drawFrame('sakura_sprout',xy[0],xy[1]+dh*.36,dw*.34,.95)}
   else if(ct==='pond')drawFrame('lotus',xy[0],xy[1]+dh*.4,dw*.44,.95);
   else if(ct==='soil')drawFrame('sakura_sprout',xy[0],xy[1]+dh*.34,dw*.3,.9)});
  // frontier choices: glowing diamonds, selected one strongest;
  // labels in a second pass so no tile/sprite paints over a pill
  opts.forEach((cell)=>{const sel=cell===ctx.selectedLandChoice,xy=pos(cell);
   g.save();g.shadowColor='#e9b842';g.shadowBlur=sel?18:8;
   diamond(cell,sel?'rgba(233,184,66,.95)':'rgba(233,184,66,.45)',
    sel?'#fff8e6':'rgba(233,184,66,.8)',sel?4:2);g.restore();
   // Dashed inner diamond marks the tile as unowned; no sprout on
   // soil choices (it read as already planted). Water types keep
   // their identifying preview sprite.
   g.save();g.strokeStyle=sel?'#fff8e6':'rgba(255,248,230,.85)';
   g.lineWidth=2.5;g.setLineDash([5,4]);g.beginPath();
   g.moveTo(xy[0],xy[1]-dh*.4);g.lineTo(xy[0]+dw*.4,xy[1]);
   g.lineTo(xy[0],xy[1]+dh*.4);g.lineTo(xy[0]-dw*.4,xy[1]);
   g.closePath();g.stroke();g.restore();
   if(lt==='pond')drawFrame('lotus',xy[0],xy[1]+dh*.4,dw*.46,sel?1:.75);
   else if(lt==='paddy')drawFrame('rice',xy[0],xy[1]+dh*.42,dw*.46,sel?1:.75);
   else if(lt==='irrigation')
    drawFrame('droplet',xy[0],xy[1]+dh*.4,dw*.4,sel?1:.8)});
  opts.forEach((cell,oi)=>{const sel=cell===ctx.selectedLandChoice,xy=pos(cell);
   const label=labels[oi],tw=label.w,lx=label.x,ly=label.y;
   // Cream-outlined leader line + ring at the tile centre tie the
   // pill to its tile even when placement moved it (reviewer P1).
   const pill=sel?SELECTED_PILL:'rgba(53,36,31,.82)';
   g.lineCap='round';
   g.strokeStyle='rgba(255,248,230,.9)';g.lineWidth=5;
   g.beginPath();g.moveTo(lx,ly+LABEL_H/2);g.lineTo(xy[0],xy[1]);g.stroke();
   g.strokeStyle=pill;g.lineWidth=2.5;
   g.beginPath();g.moveTo(lx,ly+LABEL_H/2);g.lineTo(xy[0],xy[1]);g.stroke();
   g.fillStyle=sel?SELECTED_PILL:'rgba(255,248,230,.92)';
   g.beginPath();g.arc(xy[0],xy[1],10,0,Math.PI*2);g.fill();
   g.strokeStyle=pill;g.lineWidth=2.5;
   g.beginPath();g.arc(xy[0],xy[1],10,0,Math.PI*2);g.stroke();
   if(sel){g.strokeStyle=PILL_TEXT;g.lineWidth=2.5;g.beginPath();
    g.moveTo(xy[0]-4.5,xy[1]);g.lineTo(xy[0]-1.5,xy[1]+3.5);
    g.lineTo(xy[0]+4.5,xy[1]-3.5);g.stroke()}
   g.font=LABEL_FONT;g.fillStyle=pill;
   g.beginPath();g.roundRect(lx-tw/2,ly-LABEL_H/2,tw,LABEL_H,16);g.fill();
   g.strokeStyle='rgba(255,248,230,.95)';g.lineWidth=2;g.stroke();
   g.fillStyle=PILL_TEXT;g.textAlign='center';g.textBaseline='middle';
   g.fillText((sel?'\u2713 ':'')+label.text,lx,ly+1)});
 };
 // Segmented choice row under the preview: the obvious 44px
 // selector, mirroring the on-map pills (reviewer P1).
 const segBtns: HTMLButtonElement[]=[];
 const renderChoice=()=>{
  drawPreview();
  map.querySelectorAll('.landCell.cand').forEach((el,i)=>
   el.classList.toggle('sel',opts[i]===ctx.selectedLandChoice));
  segBtns.forEach((b,i)=>{const sel=opts[i]===ctx.selectedLandChoice;
   b.classList.toggle('sel',sel);
   b.setAttribute('aria-pressed',String(sel));
   b.textContent=(sel?'\u2713 ':'')+labels[i].text});
  const nb=ctx.S.cells.filter((x)=>Math.abs(x.col-(ctx.selectedLandChoice as CellCoord).col)+Math.abs(x.row-(ctx.selectedLandChoice as CellCoord).row)===1);
  const chips: string[]=[];
  const seen=new Set<string>();
  nb.forEach((x)=>{if(x.crop&&!seen.has(x.crop)){seen.add(x.crop);
   chips.push('<span class="chip">'+iconHTML(CROPS[x.crop as string].sprite,20,true)+CROPS[x.crop as string].name+'</span>')}});
  if(nb.some((x)=>['pond','paddy','irrigation'].includes(cellType(x))))
   chips.push('<span class="chip good">'+iconHTML('droplet',20,true)+'Moist \u2713</span>');
  // Verb first: a bare title ("Bee visitor") read as happening
  // now, not as the unlock this plot leads to (reviewer P2).
  // Bee milestones carry a flower sprite in the data; the chip
  // shows the bee glyph instead (it read as flowers, reviewer P2).
  const nmIcon=nm&&/\bbee/i.test(nm.title)
   ?'<span style="color:#b07d1e;line-height:0;display:inline-flex">'+
    ctx.svgIcon('bee',32)+'</span>'
   :iconHTML((nm&&nm.icon)||'kosumosu',20,true);
  if(nm)chips.push('<span class="chip">'+nmIcon+
   (nm.land===ctx.S.cells.length+1?('This plot unlocks: '+nm.title)
    :('Unlocks in '+(nm.land-ctx.S.cells.length)+' plots: '+nm.title))+'</span>');
  (document.getElementById('landChips') as HTMLElement).innerHTML=chips.join('');
  const priceEl=(document.getElementById('landPrice') as HTMLElement);
  priceEl.className='price'+(ctx.S.coins<p?' poor':'');
  priceEl.innerHTML=iconHTML('coin',24,true)+' '+p.toLocaleString();
  const poor=ctx.S.coins<p;
  const deltaEl=(document.getElementById('landDelta') as HTMLElement);
  deltaEl.className='delta'+(poor?' poor':'');
  deltaEl.innerHTML=poor
   ?iconHTML('coin',20,true)+' <b>'+ctx.S.coins.toLocaleString()+'</b>'
   :iconHTML('coin',20,true)+' <b>'+ctx.S.coins.toLocaleString()+
    '</b> <span class="deltaArrow">\u2192</span> <b>'+
    (ctx.S.coins-p).toLocaleString()+' left</b>';
  const buy=(document.getElementById('buyBtn') as HTMLButtonElement);
  // Disabled Buy states the shortfall instead of repeating the price.
  buy.innerHTML=poor
   ?iconHTML('coin',20,true)+' Need '+(p-ctx.S.coins).toLocaleString()+' more coins'
   :'Buy '+ctx.landChoiceLabel(ctx.selectedLandChoice as CellCoord)+
    ' \u00b7 '+iconHTML('coin',20,true)+' '+p;
  buy.disabled=ctx.S.coins<p;
  buy.setAttribute('aria-label','Buy '+ctx.landChoiceLabel(ctx.selectedLandChoice as CellCoord).toLowerCase()+
   ' plot for '+p+' coins, '+(ctx.S.coins<p?('need '+(p-ctx.S.coins)+' more coins'):((ctx.S.coins-p)+' left')))};
 // Union button rects can overlap a neighbour's pill, so a pointer
 // tap resolves to the pill (then tile) actually under the point.
 const choiceAt=(ev: MouseEvent,fallback: CellCoord): CellCoord=>{
  if(!ev.detail)return fallback; // keyboard activation: own choice
  const r=map.getBoundingClientRect();
  const mx=ev.clientX-r.left-map.clientLeft;
  const my=ev.clientY-r.top-map.clientTop;
  const pill=opts.findIndex((_c,i)=>
   Math.abs(mx-labels[i].x)<=labels[i].w/2&&
   Math.abs(my-labels[i].y)<=LABEL_H/2);
  if(pill>=0)return opts[pill];
  const tile=opts.findIndex((c)=>{const xy=pos(c);
   return Math.abs(mx-xy[0])<=Math.max(44,dw)/2&&
    Math.abs(my-xy[1])<=Math.max(44,dh+18)/2});
  return tile>=0?opts[tile]:fallback};
 opts.forEach((cell,oi)=>{const b=document.createElement('button');
  b.className='landCell cand';const xy=pos(cell),label=labels[oi];
  // Tap target covers the tile and its label pill (reviewer P1).
  const tileW=Math.max(44,dw),tileH=Math.max(44,dh+18);
  const left=Math.min(xy[0]-tileW/2,label.x-label.w/2);
  const right=Math.max(xy[0]+tileW/2,label.x+label.w/2);
  const top=Math.min(xy[1]-tileH/2,label.y-LABEL_H/2);
  const bottom=Math.max(xy[1]+tileH/2,label.y+LABEL_H/2);
  b.style.cssText='left:'+((left+right)/2)+'px;top:'+((top+bottom)/2)+
   'px;width:'+Math.max(44,right-left)+'px;height:'+
   Math.max(44,bottom-top)+'px';
  b.dataset.pillX=String(label.x);b.dataset.pillY=String(label.y);
  b.dataset.label=label.text;
  b.setAttribute('aria-label',ctx.landChoiceLabel(cell)+' plot, '+ctx.landAdjacency(cell));
  b.onclick=(ev)=>{ctx.selectedLandChoice=choiceAt(ev,cell);
   renderChoice();ctx.pluck(587)};map.appendChild(b);
  const seg=document.createElement('button');
  seg.type='button';seg.className='landChoice';
  seg.setAttribute('aria-label',
   ctx.landChoiceLabel(cell)+' plot, '+ctx.landAdjacency(cell));
  seg.onclick=()=>{ctx.selectedLandChoice=cell;
   renderChoice();ctx.pluck(587)};
  segBtns.push(seg)});
 // Segmented row reads in the same left-to-right order as the
 // preview pills, not frontier-discovery order (reviewer P1).
 // segBtns stays option-indexed for renderChoice; only the DOM
 // order is sorted by pill x.
 const segOrder=opts.map((_c,i)=>i)
  .sort((a,b)=>labels[a].x-labels[b].x);
 (document.getElementById('landChoices') as HTMLElement)
  .replaceChildren(...segOrder.map((i)=>segBtns[i]));
 // redraw once atlas images arrive (cached after first open)
 [0,1,2,3,4].forEach((i)=>{const im=ctx.landAtlasImg(i);
  if(im&&!im.complete)ctx.listen(im, 'load',drawPreview,{once:true})});
 renderChoice();
 ctx.openSheet('landSheet')};
ctx.scheduleCamSave = function scheduleCamSave(){clearTimeout(ctx._camSaveTimer as ReturnType<typeof setTimeout>);ctx._camSaveTimer=setTimeout(()=>ctx.save(),500)};
ctx.syncZoomBtns = function syncZoomBtns(){const root=(document.getElementById('zoomBtns') as HTMLElement);if(!root)return;
 updateZoomControls(root,{canZoomIn:ctx.S.cam.z<ctx.MAX_ZOOM-.001,canZoomOut:ctx.S.cam.z>ctx.minZoom()+.001})};
}

export function initLandSheet(ctx: BloomContext): BloomModule {
ctx.selectedLandChoice = null;
ctx._landAtlasImgs = [];
(document.getElementById('buyBtn') as HTMLElement);
(document.getElementById('buyBtn') as HTMLElement).onclick=()=>{if(ctx.buyLand(ctx.selectedLandChoice))ctx.closeSheets()};
(document.getElementById('homeTorii') as HTMLElement).innerHTML=iconHTML('torii',18);
(document.getElementById('leavePollenBtn') as HTMLElement).innerHTML=iconHTML('flowers',22,true)+' Pollen';
(document.getElementById('returnGardenBtn') as HTMLElement).innerHTML=iconHTML('torii',22,true)+' My garden';
(document.getElementById('homeBtn') as HTMLElement).onclick=()=>{ctx.frameGarden(true);ctx.draw()};
{const zoomBy=(f: number)=>{ctx.camTarget=null;const[wx,wy]=ctx.toWorld(ctx.VW/2,ctx.VH*.52);
  const nz=ctx.clampZoom(ctx.S.cam.z*f);ctx.S.cam.z=nz;ctx.S.cam.x=wx;ctx.S.cam.y=wy;ctx.clampCam();ctx.draw();ctx.syncZoomBtns();ctx.scheduleCamSave()};
 (document.getElementById('zoomInBtn') as HTMLElement).onclick=()=>zoomBy(1.35);
 (document.getElementById('zoomOutBtn') as HTMLElement).onclick=()=>zoomBy(1/1.35)}
ctx._zoomInBtn = null;
ctx._zoomOutBtn = null;
ctx._camSaveTimer = null;
(document.getElementById('ready') as HTMLElement).onclick=()=>{const r=ctx.S.cells.find((c)=>c.stage==='ripe');
 if(r){const c=cellCentre(r),sp=ctx.toScreen(c[0],c[1]);ctx.sell(r,sp[0],sp[1])}else ctx.frameGarden(true);
 ctx.hint('Tap ripe crop')};
(document.getElementById('harvestAllBtn') as HTMLElement).onclick=ctx.bulkHarvest;
(document.getElementById('waterAllBtn') as HTMLElement).onclick=ctx.bulkWater;
(document.getElementById('plantAllBtn') as HTMLElement).onclick=ctx.bulkPlant;
(document.getElementById('beePlantBtn') as HTMLElement).onclick=()=>{ctx.S.packets=(ctx.S.packets||0)+1;ctx.armedSeed='sakura_ajisai';ctx.setCurrentSeed('sakura_ajisai');ctx.syncArmed();ctx.save();ctx.closeSheets();ctx.hint('Tap empty soil')};
(document.getElementById('beeKeepBtn') as HTMLElement).onclick=()=>{ctx.S.packets=(ctx.S.packets||0)+1;ctx.save();ctx.closeSheets();ctx.toast('Saved','sakura_sprout')};
  return { destroy: () => ctx.destroyListeners("ui/landSheet") };
}
