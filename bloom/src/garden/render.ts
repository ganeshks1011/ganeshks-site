// Pixi layers: grass, soil, crops, signs, decor composition.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { destroyPixiChildren } from "../core/pixiDestroy";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: any = cellCentre__raw;
import { PIXI as PIXI__raw } from "./pixi";
const PIXI: any = PIXI__raw;
import { CROPS as CROPS__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
import { seeded as seeded__raw } from "../core/format";
const seeded: any = seeded__raw;
import { cellType as cellType__raw } from "../state/land";
const cellType: any = cellType__raw;
import { createSpriteMaker as createSpriteMaker__raw } from "./components/SpriteFactory";
const createSpriteMaker: any = createSpriteMaker__raw;
import { createSoilPlot as createSoilPlot__raw } from "./components/SoilPlot";
const createSoilPlot: any = createSoilPlot__raw;
import { createCropSprite as createCropSprite__raw } from "./components/CropSprite";
const createCropSprite: any = createCropSprite__raw;
import { createFrontierPlot as createFrontierPlot__raw } from "./components/FrontierPlot";
const createFrontierPlot: any = createFrontierPlot__raw;
import { createGardenSign as createGardenSign__raw, measureGardenSignWidth as measureGardenSignWidth__raw } from "./components/GardenSign";
const createGardenSign: any = createGardenSign__raw;
const measureGardenSignWidth: any = measureGardenSignWidth__raw;
import { createBuySign as createBuySign__raw, measureBuySignWidth as measureBuySignWidth__raw } from "./components/BuySign";
import { sakuraPlacement } from "../systems";
const createBuySign: any = createBuySign__raw;
const measureBuySignWidth: any = measureBuySignWidth__raw;

export function registerGardenRender(ctx: BloomContext): void {
ctx.backdropParallax = function backdropParallax(){const dx=-(ctx.S.cam.x-ctx.homeCam.x)*ctx.S.cam.z,dy=-(ctx.S.cam.y-ctx.homeCam.y)*ctx.S.cam.z;
 ctx.parX=Math.max(-16,Math.min(16,dx*.04));ctx.parY=Math.max(-8,Math.min(6,dy*.03));
 return{parX: ctx.parX,parY: ctx.parY,dx,dy}};
ctx.computeDecor = function computeDecor(b?: any){const cx=(b.minX+b.maxX)/2;
 const dug=(ctx.S.digDecor||[]).map((item?: any)=>{
  const def=({ 'little-lantern':['lantern',28],'flower-patch':['flowers',44],
   'pebble-pile':['stones',50,0xffe2b8],'round-bush':['bush',50,0xffc9dc] } as any)[item.id];
  return def?[def[0],item.x,item.y,def[1],def[2]]:null}).filter(Boolean);
 const sakura=sakuraPlacement(b,ctx.S.cells.length);
 return [...dug,['stones',cx+13,b.minY-42,62],['lantern',cx+47,b.minY-68,34],['sakura_tree',sakura.x,sakura.y,sakura.width],['torii',cx,b.minY-70,82],
 ['bamboo',b.maxX-11,b.minY-56,96],['pond',b.maxX+30,b.minY+80,104],['lantern',b.minX-21,b.minY-4,38],
 ['bush',b.minX-37,Math.max(566,b.maxY+30),64],['flowers_bush',b.maxX-13,Math.max(700,b.maxY+140),60],
 ['flowers',b.minX-5,592,42],['rocks',cx+87,b.minY-26,46],['stones',b.maxX-39,Math.max(600,b.maxY+60),58],
 ['lantern',b.maxX+7,Math.max(656,b.maxY+110),42],
 ['stones',b.minX+3,Math.max(752,b.maxY+170),120],['bush',b.minX+77,Math.max(742,b.maxY+160),84]]};
ctx.decorList = function decorList(){return ctx.layoutCache().decor};
// Giant Sakura (PR-184): stage derived from plot count, no save field.
ctx.sakuraState = function sakuraState(){
 const p=sakuraPlacement(ctx.gardenBounds(),ctx.S.cells.length);
 return{stage:p.stage,step:p.step,plots:ctx.S.cells.length,
  x:p.x,y:p.y,width:p.width,height:p.height,
  canopyBottom:p.canopyBottom,trunkRx:p.trunkRx,trunkRy:p.trunkRy}};
ctx.beePos = function beePos(){const ripe=ctx.S.cells.filter((c?: any)=>c.stage==='ripe'&&(c.crop==='ajisai'||c.crop==='ichigo'));
 const t=Date.now()/900;let base: any;
 if(ripe.length>=2){const a=cellCentre(ripe[0]),b=cellCentre(ripe[1]),k=(Math.sin(t)+1)/2;
  base=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-112]}
 else if(ripe.length===1){const a=cellCentre(ripe[0]);base=[a[0]+Math.sin(t*2)*34,a[1]-112+Math.cos(t*3)*8]}
 else base=[195+Math.sin(t)*90,350+Math.cos(t*1.7)*22];
 ctx.bee.x=base[0];ctx.bee.y=base[1];return base};
ctx.sprite = function sprite(name?: any,w?: any){return ctx.spriteMaker(name,w)};
ctx.makeGrassTexture = function makeGrassTexture(){
 if(ctx.grassTex)return ctx.grassTex;
 const S2=256,cv2=(document.createElement('canvas') as any);cv2.width=S2;cv2.height=S2;
 const g=cv2.getContext('2d');g.fillStyle='#8b9a44';g.fillRect(0,0,S2,S2);
 const wrap=(fn?: any)=>{for(const ox of[-S2,0,S2])for(const oy of[-S2,0,S2])fn(ox,oy)};
 // soft colour patches (wrapped so the tile is seamless)
 const patchCols: any=['#7f9040','#96a44a','#a3ae52','#849843','#8fa248'];
 for(let i=0;i<46;i++){const x=seeded(i*7+1)*S2,y=seeded(i*7+2)*S2,r=22+seeded(i*7+3)*54;
  g.fillStyle=patchCols[i%patchCols.length];g.globalAlpha=.34;
  wrap((ox?: any,oy?: any)=>{g.beginPath();g.ellipse(x+ox,y+oy,r,r*.55,seeded(i)*3,0,7);g.fill()})}
 g.globalAlpha=1;
 // pixel tuft blades, wrapped
 const bladeCols: any=['#5d7742','#405535','#6e863a','#a9b75e','#c5c879','#7ba23f'];
 g.lineWidth=2;g.lineCap='round';
 for(let i=0;i<1100;i++){const x=seeded(i*3+11)*S2,y=seeded(i*3+12)*S2;
  const h=4+seeded(i*3+13)*7,lean=(seeded(i*5+1)-.5)*5;
  g.strokeStyle=bladeCols[i%bladeCols.length];g.globalAlpha=.5+seeded(i*9)*.5;
  wrap((ox?: any,oy?: any)=>{g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+lean,y+oy-h);g.stroke()})}
 g.globalAlpha=1;
 // tiny light flecks
 g.fillStyle='#d6da8a';
 for(let i=0;i<130;i++){const x=seeded(i*13+4)*S2,y=seeded(i*13+5)*S2;
  g.globalAlpha=.25+seeded(i)*.4;wrap((ox?: any,oy?: any)=>g.fillRect(x+ox,y+oy,2,2))}
 g.globalAlpha=1;
 ctx.grassTex=PIXI.Texture.from(cv2);return ctx.grassTex};
ctx.buildGrass = function buildGrass(){
 const g=ctx.L.grass;destroyPixiChildren(g);
 // Infinite seamless field: one tiling sprite, no diamond tiles, no seams, no island.
 const base: any=new PIXI.TilingSprite({texture:ctx.makeGrassTexture(),width:10000,height:8000});
 base.position.set(-4700,-3200);base.tileScale.set(.5);g.addChild(base);
 const gb=ctx.gardenBounds();
 for(let i=0;i<110;i++){const x=-760+seeded(i*3)*1900,y=-260+seeded(i*3+1)*2100;
  if(x>gb.minX-46&&x<gb.maxX+46&&y>gb.minY-96&&y<gb.maxY+46)continue;
  const sp=ctx.sprite(i%13===0?'flowers_purple':(i%9===0?'flowers':(i%3===0?'tuft':'tuft')),i%9===0?30:34+seeded(i*7)*12);
  sp.alpha=.88;sp.position.set(x,y);g.addChild(sp)}};
ctx.buildBackdrop = function buildBackdrop(){ctx.baseHorizon=0;ctx.horizonY=0};
ctx.soilGraphics = function soilGraphics(){
 const cont: any=new PIXI.Container();
 ctx.S.cells.forEach((cell?: any)=>{
  const ct=cellType(cell);
  const sowHighlight=(typeof ctx.boyMode!=='undefined'&&ctx.boyMode==='sow'&&cell.stage==='empty'&&!cell.crop)
   ?(ctx.canPlant(cell,ctx.sowSeedKey()).ok?'ok':(ct==='pond'||ct==='paddy')?'water':'none'):'none';
  cont.addChild(createSoilPlot({cell,type:ct,selected:ctx.selected!==null&&ctx.S.cells[ctx.selected]===cell,
   sowHighlight,fresh:!!(cell.freshUntil&&Date.now()<cell.freshUntil)},ctx.spriteMaker).view)});
 // BUY ghost last, exact frontier diamond, aligned with the sign post.
 cont.addChild(createFrontierPlot({cell:ctx.frontierCell(),
  owned:new Set(ctx.S.cells.map((c?: any)=>c.col+','+c.row))},ctx.spriteMaker).view);
 return cont};
ctx.cropContainer = function cropContainer(cell?: any){
 return createCropSprite({cell,crop:CROPS[cell.crop],
  selected:ctx.S.cells[ctx.selected]===cell,
  pendingHarvest:!!ctx.isHarvestPending?.(cell)},{makeSprite:ctx.spriteMaker,
  onAnim:(entry?: any)=>ctx.animCrops.push(entry),
  onProgressRing:(g?: any,c?: any)=>ctx.progressRings.push({g,cell:c}),
  onDroplet:(ring?: any,dr?: any,base?: any)=>ctx.dropletBadges.push([ring,dr,base])}).view};
ctx.nameSignPos = function nameSignPos(){return ctx.layoutCache().nameSign};
ctx.nameSignWidth = function nameSignWidth(){
 const name=ctx.gardenName();
 if(ctx._nameSignWidthCache.name===name)return ctx._nameSignWidthCache.w;
 const w=measureGardenSignWidth(name);
 ctx._nameSignWidthCache={name,w};return w};
ctx.nameSignAt = function nameSignAt(wx?: any,wy?: any){const p=ctx.nameSignWorld||ctx.nameSignPos(),bw=ctx.nameSignWidth()*ctx.nameSignScale;
 return Math.abs(wx-p[0])<=bw/2+14&&wy>=p[1]-58*ctx.nameSignScale&&wy<=p[1]+36*ctx.nameSignScale};
ctx.nameSignContainer = function nameSignContainer(){
 const p=ctx.nameSignPos();
 return createGardenSign({name:ctx.gardenName(),x:p[0],y:p[1],width:ctx.nameSignWidth()},ctx.spriteMaker).view};
ctx.signLabel = function signLabel(){const t=ctx.nextLandType();return 'Buy '+(t==='soil'?'plot':t)};
ctx.signWidth = function signWidth(){const label=ctx.signLabel();
 if(ctx._signWidthCache.label===label)return ctx._signWidthCache.w;
 const w=measureBuySignWidth(label);
 ctx._signWidthCache={label,w};return w};
ctx.signContainer = function signContainer(){
 const c=ctx.frontierPos();
 return createBuySign({label:ctx.signLabel(),price:ctx.price(),affordable:ctx.S.coins>=ctx.price(),
  x:c[0],y:c[1]+24,width:ctx.signWidth()}).view};
}

export function initGardenRender(ctx: BloomContext): BloomModule {
ctx.horizonY = 198;
ctx.baseHorizon = 198;
ctx.homeCam = {x:205,y:470};
ctx.parX = 0;
ctx.parY = 0;
ctx.BIOME_SOIL = [0x765039,0x765039,0x7a5a3a,0x6e5638,0x6b4f36,0x7d5c35,0x755234,0x68502f,0x5f4c2e];
ctx.app = null;
ctx.TEX = {};
ctx.backdropTex = null;
ctx.sceneSig = '';
ctx.decorSig = '';
ctx.animCrops = [];
ctx.progressRings = [];
ctx.L = {};
ctx.ambientDecor = [];
ctx.dropletBadges = [];
ctx.frameEMA = 16;
ctx.slowFrames = 0;
ctx.pixiReady = false;
ctx.spriteMaker = createSpriteMaker(ctx.TEX);
ctx.grassTex = null;
ctx._nameSignWidthCache = {name:null,w:168};
ctx.nameSignWorld = null;
ctx.buySignWorld = null;
ctx.nameSignScale = 1;
ctx.postboxWorld = null;
ctx.buySignScale = 1;
ctx._signWidthCache = {label:null,w:96};
  return { destroy: () => ctx.destroyListeners("garden/render") };
}
