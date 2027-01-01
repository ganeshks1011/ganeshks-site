// Pixi layers: grass, soil, crops, signs, decor composition.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type {
  BloomContext, BloomModule, GardenLayers,
} from "../app/index";
import { destroyPixiChildren } from "../core/pixiDestroy";
import { cellCentre } from "../index";
import { portraitRebalance } from "../geometry";
import { PIXI } from "./pixi";
import { CROPS } from "../plants/index";
import { seeded } from "../core/format";
import { cellType } from "../state/land";
import { createSpriteMaker } from "./components/SpriteFactory";
import { createSoilPlot } from "./components/SoilPlot";
import { createCropSprite } from "./components/CropSprite";
import { createFrontierPlot } from "./components/FrontierPlot";
import { createGardenSign, measureGardenSignWidth } from "./components/GardenSign";
import { createBuySign, measureBuySignWidth } from "./components/BuySign";
import {
  sakuraPlacement, SAKURA_PORTRAIT_EARLY_ANCHOR_DY,
  SAKURA_PORTRAIT_EARLY_DX, SAKURA_NARROW_PORTRAIT_DX,
  SAKURA_LANDSCAPE_EARLY_ANCHOR_DY, SAKURA_LANDSCAPE_EARLY_DX,
} from "../systems";

export function registerGardenRender(ctx: BloomContext): void {
ctx.backdropParallax = function backdropParallax(){const dx=-(ctx.S.cam.x-ctx.homeCam.x)*ctx.S.cam.z,dy=-(ctx.S.cam.y-ctx.homeCam.y)*ctx.S.cam.z;
 ctx.parX=Math.max(-16,Math.min(16,dx*.04));ctx.parY=Math.max(-8,Math.min(6,dy*.03));
 return{parX: ctx.parX,parY: ctx.parY,dx,dy}};
ctx.computeDecor = function computeDecor(b){const cx=(b.minX+b.maxX)/2;
 const dug=(ctx.S.digDecor||[]).map((item)=>{
  const def=({ 'little-lantern':['lantern',28],'flower-patch':['flowers',44],
   'pebble-pile':['stones',50,0xffe2b8],'round-bush':['bush',50,0xffc9dc] } as Record<string, readonly [string, number, number?]>)[item.id];
  return def?([def[0],item.x,item.y,def[1],def[2]] as const):null})
  .filter((d): d is NonNullable<typeof d> => d!==null);
 const portraitEarly=ctx.VH>ctx.VW&&ctx.S.cells.length<=18;
 const landscapeEarly=ctx.VH<=500&&ctx.VW>ctx.VH
  &&ctx.S.cells.length<=18;
 const rebalance=portraitRebalance(ctx.VW,ctx.VH,
  ctx.S.cells.length,b.maxX-b.minX);
 const sakura=sakuraPlacement(b,ctx.S.cells.length,
  portraitEarly?SAKURA_PORTRAIT_EARLY_ANCHOR_DY
   -rebalance.decorAnchorWorld
   :landscapeEarly?SAKURA_LANDSCAPE_EARLY_ANCHOR_DY:undefined,
  portraitEarly?(ctx.VW<=370?SAKURA_NARROW_PORTRAIT_DX
   :SAKURA_PORTRAIT_EARLY_DX)
   :landscapeEarly?SAKURA_LANDSCAPE_EARLY_DX:0);
 // Vertical spread (reviewer P1, fix2): portrait early gardens
 // raise the back-decor cluster 12 world px past b19 (b20 dropped
 // it 32 and left ~130px dead grass under the HUD). Landscape /
 // larger gardens keep b19 positions.
 // Bottom rebalance (b20270101-8): back decor anchors in screen
 // space while the garden moves down toward the dock, and grows
 // 1.05x; the +6 world px ground drop keeps decor tops anchored
 // near 92px despite the taller sprites.
 const backDy=portraitEarly?-12-rebalance.decorAnchorWorld+6:0;
 const foreDy=portraitEarly?-rebalance.downWorld:0;
 // Landscape hero (b20270101-2): at the 55%-width zoom the back
 // cluster cannot stack above the plots without clipping the
 // top edge, so it flanks the garden in the side grass at
 // reduced width: sakura left, bamboo right, lanterns/rocks
 // in the flank gaps.
 // Portrait and larger gardens keep the stacked cluster.
 if(landscapeEarly)return [...dug,
  // Landscape composition (b20270101-11): at the ~66%-width
  // zoom the flanks are ~102px each side of the diamond (plus
  // the 72px dock column), so decor shrinks ~18% and pulls in
  // to the perimeter: sakura left, bamboo+pond right, one
  // lantern by the sakura trunk, rocks/flowers in the bottom
  // corners. The old foreground row below the garden (bush/
  // stones at maxY+110..170) rendered off-screen or clipped
  // by the bottom dock, so it is gone in landscape; nothing
  // here crosses the screen edge, the top pills, or the dock.
  ['sakura_tree',sakura.x,sakura.y,sakura.width*.76],
  // No torii in landscape: every flank slot is taken and a
  // centre gate would hide behind the top crop / clip the top.
  ['bamboo',b.maxX+24,b.minY+74,42],
  ['pond',b.maxX+22,b.minY+96,48],
  ['lantern',b.minX-2,b.minY+94,18],
  ['flowers',b.minX-28,b.maxY-6,24],
  ['rocks',b.maxX+20,b.maxY-4,30]];
 // Portrait composition (b20270101-3): back-decor cluster
 // (stones/lantern/torii/bamboo/rocks) shrinks to 89% world
 // width; with the 86% garden cap that is ~15% smaller on
 // screen than b20270101-2, so the top band stops outweighing
 // the garden. Bottom rebalance (b20270101-8) grows decor
 // 1.05x from there (.89 -> .9345; sakura/pond/side lantern
 // 1.05x too, sakura nudged right so its canopy keeps the
 // >=16px margin) to fill the taller decor-to-garden span.
 // Foreground decor anchors in screen space (foreDy) so the
 // bottom corners stay put while the garden moves down; the
 // right flower cluster drops further at <=390 so the right
 // sign-to-dock quadrant is bridged like the left (reviewer
 // P1), landing just below the postbox, above the dock.
 const topDecorScale=portraitEarly?.9345:1;
 const sideDecorScale=portraitEarly?1.05:1;
 return [...dug,['stones',cx+13,b.minY-42+backDy,62*topDecorScale],['lantern',cx+47,b.minY-68+backDy,34*topDecorScale],['sakura_tree',sakura.x+(portraitEarly?2:0),sakura.y+(portraitEarly?5:0),sakura.width*sideDecorScale],['torii',cx,b.minY-70+backDy,82*topDecorScale],
 ['bamboo',b.maxX-(portraitEarly?37:11),b.minY-56+backDy,96*topDecorScale],
 // Early hero framing: pond/lantern tuck inward so neither clips
 // at the higher home zoom (pond right edge = maxX+38, inside the
 // maxX+50 portrait reserve; lantern left edge = minX-11).
 ['pond',b.maxX+(portraitEarly?-23.5:ctx.S.cells.length<=18?4:30),
  b.minY+(ctx.S.cells.length<=18?92:80),
  (ctx.S.cells.length<=18?68:104)*sideDecorScale],
 ['lantern',b.minX+(portraitEarly?(ctx.VW<=370?13:12):
   ctx.S.cells.length<=18?4:-21),b.minY-4,
  (ctx.S.cells.length<=18?30:38)*sideDecorScale],
 ['bush',b.minX-37,Math.max(566,b.maxY+30)+foreDy,64],['flowers_bush',b.maxX-13,Math.max(700,b.maxY+140)+foreDy+(portraitEarly?Math.max(0,(430-ctx.VW)*.75)/Math.min(1.36,ctx.VW*.86/Math.max(1,b.maxX-b.minX)):0),60],
 ['flowers',b.minX-5,592+foreDy,42],['rocks',cx+87,b.minY-26+backDy,46*topDecorScale],['stones',b.maxX-39,Math.max(600,b.maxY+60)+foreDy,58],
 ['lantern',b.maxX+7,Math.max(656,b.maxY+110)+foreDy,42],
 ['stones',b.minX+3,Math.max(752,b.maxY+170)+foreDy,120],['bush',b.minX+77,Math.max(742,b.maxY+160)+foreDy,84]]};
ctx.decorList = function decorList(){return ctx.layoutCache().decor};
// Giant Sakura (PR-184): stage derived from plot count, no save field.
ctx.sakuraState = function sakuraState(){
 const portraitEarly=ctx.VH>ctx.VW&&ctx.S.cells.length<=18;
 const landscapeEarly=ctx.VH<=500&&ctx.VW>ctx.VH
  &&ctx.S.cells.length<=18;
 const gb=ctx.gardenBounds();
 const p=sakuraPlacement(gb,ctx.S.cells.length,
  portraitEarly?SAKURA_PORTRAIT_EARLY_ANCHOR_DY
   -portraitRebalance(ctx.VW,ctx.VH,ctx.S.cells.length,
     gb.maxX-gb.minX).decorAnchorWorld
   :landscapeEarly?SAKURA_LANDSCAPE_EARLY_ANCHOR_DY:undefined,
  portraitEarly?(ctx.VW<=370?SAKURA_NARROW_PORTRAIT_DX
   :SAKURA_PORTRAIT_EARLY_DX)
   :landscapeEarly?SAKURA_LANDSCAPE_EARLY_DX:0);
 return{stage:p.stage,step:p.step,plots:ctx.S.cells.length,
  x:p.x,y:p.y,width:p.width,height:p.height,
  canopyBottom:p.canopyBottom,trunkRx:p.trunkRx,trunkRy:p.trunkRy}};
ctx.beePos = function beePos(){const ripe=ctx.S.cells.filter((c)=>c.stage==='ripe'&&(c.crop==='ajisai'||c.crop==='ichigo'));
 const t=Date.now()/900;let base: [number, number];
 if(ripe.length>=2){const a=cellCentre(ripe[0]),b=cellCentre(ripe[1]),k=(Math.sin(t)+1)/2;
  base=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-112]}
 else if(ripe.length===1){const a=cellCentre(ripe[0]);base=[a[0]+Math.sin(t*2)*34,a[1]-112+Math.cos(t*3)*8]}
 else base=[195+Math.sin(t)*90,350+Math.cos(t*1.7)*22];
 ctx.bee.x=base[0];ctx.bee.y=base[1];return base};
ctx.sprite = function sprite(name,w){return ctx.spriteMaker(name,w)};
ctx.makeGrassTexture = function makeGrassTexture(){
 if(ctx.grassTex)return ctx.grassTex;
 const S2=256,cv2=document.createElement('canvas');cv2.width=S2;cv2.height=S2;
 const g=cv2.getContext('2d')!;g.fillStyle='#8b9a44';g.fillRect(0,0,S2,S2);
 const wrap=(fn: (ox: number, oy: number) => void)=>{for(const ox of[-S2,0,S2])for(const oy of[-S2,0,S2])fn(ox,oy)};
 // soft colour patches (wrapped so the tile is seamless)
 const patchCols=['#7f9040','#96a44a','#a3ae52','#849843','#8fa248'];
 for(let i=0;i<46;i++){const x=seeded(i*7+1)*S2,y=seeded(i*7+2)*S2,r=22+seeded(i*7+3)*54;
  g.fillStyle=patchCols[i%patchCols.length];g.globalAlpha=.34;
  wrap((ox,oy)=>{g.beginPath();g.ellipse(x+ox,y+oy,r,r*.55,seeded(i)*3,0,7);g.fill()})}
 g.globalAlpha=1;
 // pixel tuft blades, wrapped
 const bladeCols=['#5d7742','#405535','#6e863a','#a9b75e','#c5c879','#7ba23f'];
 g.lineWidth=2;g.lineCap='round';
 for(let i=0;i<1100;i++){const x=seeded(i*3+11)*S2,y=seeded(i*3+12)*S2;
  const h=4+seeded(i*3+13)*7,lean=(seeded(i*5+1)-.5)*5;
  g.strokeStyle=bladeCols[i%bladeCols.length];g.globalAlpha=.5+seeded(i*9)*.5;
  wrap((ox,oy)=>{g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+lean,y+oy-h);g.stroke()})}
 g.globalAlpha=1;
 // tiny light flecks
 g.fillStyle='#d6da8a';
 for(let i=0;i<130;i++){const x=seeded(i*13+4)*S2,y=seeded(i*13+5)*S2;
  g.globalAlpha=.25+seeded(i)*.4;wrap((ox,oy)=>g.fillRect(x+ox,y+oy,2,2))}
 g.globalAlpha=1;
 ctx.grassTex=PIXI.Texture.from(cv2);return ctx.grassTex};
ctx.buildGrass = function buildGrass(){
 const g=ctx.L.grass;destroyPixiChildren(g);
 // Infinite seamless field: one tiling sprite, no diamond tiles, no seams, no island.
 const base=new PIXI.TilingSprite({texture:ctx.makeGrassTexture(),width:10000,height:8000});
 base.position.set(-4700,-3200);base.tileScale.set(.5);g.addChild(base);
 const gb=ctx.gardenBounds();
 for(let i=0;i<110;i++){const x=-760+seeded(i*3)*1900,y=-260+seeded(i*3+1)*2100;
  if(x>gb.minX-46&&x<gb.maxX+46&&y>gb.minY-96&&y<gb.maxY+46)continue;
  const sp=ctx.sprite(i%13===0?'flowers':(i%9===0?'flowers':(i%3===0?'tuft':'tuft')),i%9===0?30:34+seeded(i*7)*12);
  sp.alpha=.88;sp.position.set(x,y);g.addChild(sp)}};
ctx.buildBackdrop = function buildBackdrop(){ctx.baseHorizon=0;ctx.horizonY=0};
ctx.soilGraphics = function soilGraphics(){
 const cont=new PIXI.Container();
 const owned=new Set(ctx.S.cells.map((c)=>c.col+','+c.row));
 ctx.S.cells.forEach((cell)=>{
  const ct=cellType(cell);
  cont.addChild(createSoilPlot({cell,type:ct,selected:ctx.selected!==null&&ctx.S.cells[ctx.selected]===cell,
   fresh:!!(cell.freshUntil&&Date.now()<cell.freshUntil),
   openEdges:{ne:!owned.has(cell.col+','+(cell.row-1)),
    se:!owned.has((cell.col+1)+','+cell.row),
    sw:!owned.has(cell.col+','+(cell.row+1)),
    nw:!owned.has((cell.col-1)+','+cell.row)}},ctx.spriteMaker).view)});
 // BUY ghost last, exact frontier diamond, aligned with the sign post.
 cont.addChild(createFrontierPlot({cell:ctx.frontierCell(),
  owned:new Set(ctx.S.cells.map((c)=>c.col+','+c.row))},ctx.spriteMaker).view);
 return cont};
ctx.cropContainer = function cropContainer(cell){
 return createCropSprite({cell,crop:CROPS[cell.crop as string],
  // Bottom rebalance (b20270101-8): portrait-early crops 1.15x
  // so the garden reads as hero in the taller frame; landscape
  // and larger gardens keep their size.
  // Landscape early crops 0.8x (b20270101-11): crop tops sit
  // ~20 world px above the diamond instead of ~33, which is
  // what lets the garden zoom to ~68.6% of the width without
  // clipping the top crop or the frontier tip.
  scale:ctx.VH>ctx.VW&&ctx.S.cells.length<=18?1.15
   :ctx.VH<=500&&ctx.VW>ctx.VH&&ctx.S.cells.length<=18?.8:1,
  selected:ctx.S.cells[ctx.selected as number]===cell,
  pendingHarvest:!!ctx.isHarvestPending?.(cell)},{makeSprite:ctx.spriteMaker,
  onAnim:(entry)=>ctx.animCrops.push(entry),
  onProgressRing:(g,c)=>ctx.progressRings.push({g,cell:c}),
  onDroplet:(ring,dr,base)=>ctx.dropletBadges.push([ring,dr,base])}).view};
ctx.nameSignPos = function nameSignPos(){return ctx.layoutCache().nameSign};
ctx.nameSignWidth = function nameSignWidth(){
 const name=ctx.gardenName();
 if(ctx._nameSignWidthCache.name===name)return ctx._nameSignWidthCache.w;
 const w=measureGardenSignWidth(name);
 ctx._nameSignWidthCache={name,w};return w};
ctx.nameSignAt = function nameSignAt(wx,wy){const p=ctx.nameSignWorld||ctx.nameSignPos(),bw=ctx.nameSignWidth()*ctx.nameSignScale;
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
 // Portrait early: BUY sign sits directly under the locked
 // plot with the raised sign row (b20270101-1).
 const portraitEarly=ctx.VH>ctx.VW&&ctx.S.cells.length<=18;
 return createBuySign({label:ctx.signLabel(),price:ctx.price(),affordable:ctx.S.coins>=ctx.price(),
  x:c[0],y:c[1]+(portraitEarly?28:24),width:ctx.signWidth()}).view};
}

export function initGardenRender(ctx: BloomContext): BloomModule {
ctx.horizonY = 198;
ctx.baseHorizon = 198;
ctx.homeCam = {x:205,y:470};
ctx.parX = 0;
ctx.parY = 0;
ctx.BIOME_SOIL = [0xa07754,0xa07754,0xa37c54,0x9c7a54,0x9b7653,0xa47e52,0xa07851,0x99774f,0x94754e];
ctx.app = null;
ctx.TEX = {};
ctx.sceneSig = '';
ctx.decorSig = '';
ctx.animCrops = [];
ctx.progressRings = [];
ctx.L = {} as GardenLayers;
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
