// Isometric layout cache, frontier, camera framing/zoom maths.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/index";
import { portraitRebalance, type Point } from "../geometry";
type GardenBounds = ReturnType<BloomContext["gardenBounds"]>;
import { cellPoly, cellCentre } from "../index";
import { EXPANSION } from "../state/land";
import {
  sakuraPlacement, SAKURA_PORTRAIT_EARLY_ANCHOR_DY,
  SAKURA_PORTRAIT_EARLY_DX, SAKURA_NARROW_PORTRAIT_DX,
  SAKURA_LANDSCAPE_EARLY_ANCHOR_DY, SAKURA_LANDSCAPE_EARLY_DX,
} from "../systems";

export function registerCamera(ctx: BloomContext): void {
ctx.computeFrontierCell = function computeFrontierCell(){const owned=new Set(ctx.S.cells.map((c)=>c.col+','+c.row));
 // Edge-adjacent only: the ghost diamond must share an edge with the
 // garden, never hang off a corner (expansion order alone picks the
 // diagonal band cell first).
 const adjacent=(f: [number, number])=>[[1,0],[-1,0],[0,1],[0,-1]]
  .some(([dc,dr])=>owned.has((f[0]+dc)+','+(f[1]+dr)));
 for(const f of EXPANSION)
  if(!owned.has(f[0]+','+f[1])&&adjacent(f))return{col:f[0],row:f[1]};
 for(const f of EXPANSION)if(!owned.has(f[0]+','+f[1]))return{col:f[0],row:f[1]};
 return{col:14,row:40}};
ctx.layoutCache = function layoutCache(){
 const digN=ctx.S.digDecor?ctx.S.digDecor.length:0;
 const portrait=ctx.VH>ctx.VW;
 const narrow=portrait&&ctx.VW<=370;
 if(ctx._layoutCache&&ctx._layoutCache.cells===ctx.S.cells&&
    ctx._layoutCache.n===ctx.S.cells.length&&ctx._layoutCache.gid===ctx.activeGardenId&&
    ctx._layoutCache.digN===digN&&ctx._layoutCache.portrait===portrait&&
    ctx._layoutCache.narrow===narrow)
  return ctx._layoutCache;
 const frontier=ctx.computeFrontierCell();
 let pts: Point[]=[];ctx.S.cells.forEach((c)=>pts.push(...cellPoly(c.col,c.row)));
 pts.push(...cellPoly(frontier.col,frontier.row));
 const xs=pts.map((p)=>p[0]),ys=pts.map((p)=>p[1]);
 const bounds: GardenBounds={minX:Math.min(...xs),maxX:Math.max(...xs),
  minY:Math.min(...ys),maxY:Math.max(...ys)};
 const cx=(bounds.minX+bounds.maxX)/2,fp=cellCentre(frontier);
 // Front edge on the grass, opposite the BUY sign: never inside the plots,
 // never behind crops. Board top sits below the front plot tips.
 const side=fp[0]<=cx?1:-1;
 const portraitEarly=portrait&&ctx.S.cells.length<=18;
 // Early gardens: sign sits closer to centre so the sign+postbox
 // row still fits beside the BUY sign at the hero home zoom;
 // portrait early pulls it 6 world px further in so the postbox
 // keeps its gap at the 90% width cap (b20270101-1).
 const earlySignOffset=portraitEarly?58:64;
 const signOffset=ctx.S.cells.length<=18?earlySignOffset
  :Math.max(118,(bounds.maxX-bounds.minX)*.30);
 // Portrait early: sign row sits directly under the locked plot
 // (reviewer slice 1, b20270101-1), not spread toward the dock;
 // the postbox follows the sign in sceneSync. Other layouts
 // keep maxY+58.
 const nameSign: Point=[cx+side*signOffset,
  bounds.maxY+(portraitEarly?54:58)];
 ctx._layoutCache={cells:ctx.S.cells,n:ctx.S.cells.length,gid:ctx.activeGardenId,digN,portrait,narrow,bounds,
  frontier,frontierPos:fp,nameSign,decor:ctx.computeDecor(bounds)};
 return ctx._layoutCache};
ctx.gardenBounds = function gardenBounds(){return ctx.layoutCache().bounds};
ctx.frontierCell = function frontierCell(){return ctx.layoutCache().frontier};
ctx.frontierPos = function frontierPos(){return ctx.layoutCache().frontierPos};
ctx.toScreen = function toScreen(x: number,y: number){return[(x-ctx.S.cam.x)*ctx.S.cam.z+ctx.VW/2,(y-ctx.S.cam.y)*ctx.S.cam.z+ctx.VH*.52]};
ctx.toWorld = function toWorld(sx: number,sy: number){return[(sx-ctx.VW/2)/ctx.S.cam.z+ctx.S.cam.x,(sy-ctx.VH*.52)/ctx.S.cam.z+ctx.S.cam.y]};
ctx.frameMetrics = function frameMetrics(){const b=ctx.gardenBounds();
 const early=ctx.S.cells.length<=18;
 // content: crop/decor tops to the front-edge name + BUY signs, so home
 // framing centres the whole garden in the band with no dead grass below.
 const np=ctx.nameSignPos(),fp=ctx.frontierPos();
 const earlyPortrait=early&&ctx.VH>ctx.VW;
 // Postbox sits beside the name sign (PR-183); frame it too.
 const landscapeEarly=early&&ctx.VH<=500&&ctx.VW>ctx.VH;
 const rebalance=portraitRebalance(ctx.VW,ctx.VH,
  ctx.S.cells.length,b.maxX-b.minX);
 // Framing uses the unanchored sakura: the decor anchor in
 // computeDecor must not feed back into centredCy, or the
 // garden would move down twice (measured +26px overshoot).
 const sakura=sakuraPlacement(b,ctx.S.cells.length,
  earlyPortrait?SAKURA_PORTRAIT_EARLY_ANCHOR_DY
   :landscapeEarly?SAKURA_LANDSCAPE_EARLY_ANCHOR_DY:undefined,
  earlyPortrait?(ctx.VW<=370?SAKURA_NARROW_PORTRAIT_DX
   :SAKURA_PORTRAIT_EARLY_DX)
   :landscapeEarly?SAKURA_LANDSCAPE_EARLY_DX:0);
 // Early gardens frame on the real decor extents (boy/lantern left,
 // pond right): signs and postbox clamp into the safe band in
 // screen space (sceneSync), so reserving phantom room for them
 // only shrank the garden and pushed it off-centre. Larger gardens
 // keep the original reserves.
 // Hero pass 2 (portrait): reserves shrink to the tucked-in boy
 // (home minX+10) and pond (right edge maxX+38) so the garden
 // itself can fill ~80% of the width; landscape keeps b18 framing.
 // Fix2: boy/pond/bamboo tuck inward (render/boyHome), so the
 // reserves shrink and the content centre moves toward the bed
 // centre; that recentring is what buys the 83% width cap below
 // while keeping boy/pond margins >=12px.
 // b20270101-1: reserves trim symmetrically (20/30 -> 12/22) so
 // the content centre is unchanged but the width fit no longer
 // binds below the 90% garden-width cap.
 const earlyLeftReserve=earlyPortrait?12:44;
 const earlyRightReserve=earlyPortrait?22:74;
 const contentLeft=early?Math.min(b.minX-earlyLeftReserve,
   sakura.x-sakura.width/2-6)
  :Math.min(b.minX-66,np[0]-ctx.nameSignWidth()/2-104,
   fp[0]-ctx.signWidth()/2-8,sakura.x-sakura.width/2-6);
 const contentRight=early?b.maxX+earlyRightReserve
  :Math.max(b.maxX+58,np[0]+ctx.nameSignWidth()/2+104,
   fp[0]+ctx.signWidth()/2+8);
 // Vertical spread (fix2): portrait-early content extents follow
 // the raised back decor and lowered sign row, so the taller
 // cluster stays centred between HUD and dock instead of
 // drifting; dead bands above decor / below signs shrink.
 const contentTop=Math.min(b.minY-(earlyPortrait?76:64),
  sakura.y-sakura.height-6);
 const contentBottom=Math.max(b.maxY+(earlyPortrait?92:96),
  np[1]+34,fp[1]+96);
 // Portrait early gardens shift up a little so foreground decor
 // clears the dock instead of dead grass pooling below the signs.
 const earlyPortraitLift=earlyPortrait?12:0;
 const centredCy=(contentTop+contentBottom)/2+earlyPortraitLift;
 const w=(contentRight-contentLeft)+(early?36:64),h=contentBottom-contentTop;
 const band=ctx.safeBand();
 // Tablet/desktop: fill the width (bed larger, less empty grass).
 // Portrait early phones may zoom past 1.28 so a 430px screen
 // reaches the same 90% garden width as 360/390 (b20270101-1).
 const zCap=landscapeEarly?2.1:ctx.VW>=700?1.7:earlyPortrait?1.36:1.28;
 // Early gardens are the hero (reviewer P1): hero pass 2 zooms
 // portrait ~1.17x past b18 (fill 1.118 on the trimmed reserves,
 // home zoom 0.93 -> 1.09 at 390px) so the 9-plot garden fills
 // ~80% of portrait width with boy, lantern, pond and signs on
 // screen; short landscape stays height-bound, larger gardens
 // unchanged. The garden-width cap below tapers the zoom as the
 // bed widens (13-18 plots) so boy/pond margins never clip.
 // Fix2 restores width past b19 (cap 78.5% -> 83%) by tucking
 // boy/pond/bamboo inward and recentring (reserves above), not
 // by shrinking margins: boy/pond stay >=12px from the edges.
 const earlyFill=earlyPortrait?1.118:1.054;
 const fill=early?earlyFill:1.18;
 // Portrait composition (b20270101-3): garden fills 86% of
 // the width (was 90% in b20270101-1) so boy hat, pond,
 // sakura, lantern and postbox keep a >=16px margin floor
 // at 360/390/430 instead of reading near-clipping at 5-10px.
 const heroGardenWidthCap=earlyPortrait
  ?ctx.VW*.86/(b.maxX-b.minX):Infinity;
 // Short landscape (844x390): height fit alone shrinks the garden to
 // z~0.57 vs portrait 0.76, leaving empty grass either side. Boost the
 // height fit 1.3x, still capped by the width fit; signs clamp into
 // the safe band at any zoom (sceneSync), plots stay in frame.
 const shortLandscape=ctx.VH<=500&&ctx.VW>ctx.VH;
 // Landscape composition (b20270101-11): the dock moves to the
 // right edge (styles.css), so the garden can use the full
 // height. Crops render 0.8x in landscape early (render.ts),
 // putting crop tops ~20 world px above the diamond (measured
 // 17.6px at z=1.95); the span crop-top to garden-bottom then
 // caps zoom at z~2.01 at 844x390, i.e. ~68.6% of the width
 // with 6px top/bottom margins. Signs hug the slanted edges and
 // back decor flanks the garden (sceneSync/render), so neither
 // needs vertical reserve here.
 const landscapeFitZ=landscapeEarly?Math.min(zCap,
  ctx.VW*.69/(b.maxX-b.minX),
  (ctx.VH-12)/((b.maxY-b.minY)+20)):Infinity;
 const fitZ=landscapeEarly?landscapeFitZ
  :Math.min(zCap,heroGardenWidthCap,Math.min(ctx.VW/w*fill,
  band.height/h*1.06*(shortLandscape?1.3:1)));
 const zFloor=ctx.S.cells.length>=64?.55:ctx.S.cells.length>=36?.48:0;
 const z=Math.min(zCap,Math.max(fitZ,zFloor));
 // Landscape early: centre the garden in the width left of the
 // 72px right-edge dock column, not the full viewport.
 const cx=landscapeEarly?(b.minX+b.maxX)/2+36/z
  :(contentLeft+contentRight)/2;
 // Portrait top dead band (b20270101-7, reviewer P1): the
 // b20270101-3 framing left ~106px of dead grass between the
 // HUD (bottom ~58px) and the back-decor tops at 390x844.
 // Shift the whole cluster up 72px at <=390 (58px past the
 // centred position, replacing the old 14px drop), clamped
 // so decor tops never rise above 92px: at 430 the cluster
 // already fills the height, so it only moves up ~22px and
 // bamboo/sakura stay clear of the HUD. No zoom change:
 // scaling 1.08x would break the >=16px side-margin floor
 // (decor margins are ~17px at the 86% width cap).
 // Landscape and larger gardens are untouched.
 // Back-decor tops (bamboo/torii) sit ~206 world px above
 // the diamond top (measured at 360/390/430, all agreeing);
 // the old 228 estimate put them ~22 world px higher than
 // they render, so the earlier anchor never engaged and
 // the dead band stayed. With the true extent the floor
 // clamp lands decor tops at 92px at 390/430 and 115px at
 // 360 (shift cap), i.e. up 72/22/72px from b20270101-6.
 const decorTopWorld=b.minY-206;
 const centredDecorTop=band.center+(decorTopWorld-centredCy)*z;
 const PORTRAIT_DECOR_TOP_FLOOR_PX=92;
 const PORTRAIT_TOP_SHIFT_MAX_PX=58;
 const topCropShiftPx=earlyPortrait
  ?Math.min(PORTRAIT_TOP_SHIFT_MAX_PX,
    Math.max(0,centredDecorTop-PORTRAIT_DECOR_TOP_FLOOR_PX)):0;
 // Landscape early: centre the crop-top-to-garden-bottom span
 // (20 world px above the diamond to its bottom tip) in the
 // full viewport height; the side dock needs no bottom reserve.
 // contentCy maps to band.center in frameGarden, so offset by
 // that difference.
 const landscapeCy=landscapeEarly
  ?(b.minY-20+b.maxY)/2+(band.center-ctx.VH/2)/z:0;
 // Bottom rebalance (b20270101-8): garden + diamond + sign row
 // move down toward the dock (52px at 390, 68px at 360, 0 at
 // 430 which already sat at an 84px sign-to-dock gap), while
 // back/foreground decor anchors in screen space in
 // computeDecor, so decor tops stay ~92px and the top band
 // stays closed. Crops render 1.15x and decor 1.05x in
 // portrait early (render/CropSprite) to fill the taller
 // decor-to-garden span. Landscape/larger gardens untouched.
 const contentCy=landscapeEarly?landscapeCy
  :centredCy+(topCropShiftPx-rebalance.downPx)/z;
 return{cx,contentCy,band,fitZ,z}};
ctx.minZoom = function minZoom(){return ctx.frameMetrics().fitZ*.55};
ctx.clampZoom = function clampZoom(z: number){return Math.max(ctx.minZoom(),Math.min(ctx.MAX_ZOOM,z))};
ctx.safeInset = function safeInset(name: string){try{return parseFloat(
 getComputedStyle(document.documentElement).getPropertyValue(name))||0}catch(e){return 0}};
ctx.safeBand = function safeBand(){if(ctx.safeBandCache)return ctx.safeBandCache;
 // Signs clamp at least 6px above the dock top, never into it.
 // Dock geometry (styles.css): portrait 80px tall + 12px bottom
 // margin; short landscape compact 48px + 6px (max-height:500px),
 // with a 44px HUD, so the top inset shrinks there too.
 const short=ctx.VH<=500;
 const top=(short?96:164)+ctx.safeInset('--safe-top');
 // Landscape early: dock is a right-edge column (b20270101-11),
 // so signs may clamp to 6px above the screen bottom instead
 // of reserving a bottom-dock band. Larger gardens keep the
 // old reserve (their framing still assumes it).
 const sideDock=short&&ctx.VW>ctx.VH&&ctx.S.cells.length<=18;
 const bottom=ctx.VH-(sideDock?6:short?60:98)
  -ctx.safeInset('--safe-bottom');
 return ctx.safeBandCache={top,bottom,height:Math.max(220,bottom-top),center:(top+bottom)/2}};
ctx.frameGarden = function frameGarden(animate?: boolean){const m=ctx.frameMetrics();
 const cy=m.contentCy-(m.band.center-ctx.VH*.52)/m.z;
 ctx.camTarget={x:m.cx,y:cy,z:m.z};ctx.homeCam={x:m.cx,y:cy,z:m.z};
 if(!animate||ctx.reduced){ctx.S.cam={...ctx.camTarget};ctx.camTarget=null}};
}

export function initCamera(ctx: BloomContext): BloomModule {
ctx._layoutCache = null;
ctx.MAX_ZOOM = 2.6;
  return { destroy: () => ctx.destroyListeners("garden/camera") };
}
