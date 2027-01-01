// Entity build, scene sync, draw loop, Pixi ticker.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/index";
import { destroyPixiChildren } from "../core/pixiDestroy";
import { cellPoly, cellCentre, type Point } from "../index";
import { CROPS } from "../plants/index";
import { cellType } from "../state/land";
import { createWaterPlot } from "./components/WaterPlot";
import { createDecorSprite } from "./components/DecorSprite";
import { drawProgressPetals } from "./components/Indicator";
import { drawCompanionHearts } from "./components/CompanionHearts";
import { createDigSpotView, drawDigReveal } from "./components/DigSpotView";
import { createPostboxView } from "./components/PostboxView";
import { createSakuraView } from "./components/SakuraView";
import { sakuraStage } from "../systems";
import type { PostboxView } from "./components/PostboxView";
import type { DigSpotView } from "./components/DigSpotView";
import { evaluateCompanions, pairHeartsVisible, MAX_HEART_PAIRS_DRAWN } from "../systems";

let digSpotView: DigSpotView | null = null;
let postboxView: PostboxView | null = null;

export function registerSceneSync(ctx: BloomContext): void {
ctx.buildEntities = function buildEntities(){
 destroyPixiChildren(ctx.L.entities, new Set(ctx.boyCont ? [ctx.boyCont] : []));ctx.animCrops=[];ctx.progressRings=[];ctx.ambientDecor=[];ctx.dropletBadges=[];
 const _fp=ctx.frontierPos();
 const _np=ctx.nameSignPos();
 // Portrait-early sign row sits higher (b20270101-1); keep the
 // decor exclusion reaching the same world line as b19
 // (maxY+122) so the right lantern at maxY+110 stays hidden
 // behind the postbox.
 const signKeepOutBelow=ctx.VH>ctx.VW&&ctx.S.cells.length<=18?68:64;
 ctx.decorList().forEach(([name,x,y,w,tint])=>{
  if(name==='pond'&&ctx.S.cells.some((c)=>cellType(c)==='pond'))return;
  if(Math.abs(x-_fp[0])<ctx.signWidth()/2+54&&y>_fp[1]-6&&y<_fp[1]+150)return;
  if(Math.abs(x-_np[0])<ctx.nameSignWidth()/2+w*.4&&y>_np[1]-70&&y<_np[1]+signKeepOutBelow)return;
  // Giant Sakura (PR-184): stage sprite, not the atlas decor;
  // sway shrinks as the tree grows (a giant barely moves).
  if(name==='sakura_tree'){
   const tree=createSakuraView({x,y,stage:sakuraStage(ctx.S.cells.length),
    width:w,reducedMotion:!!ctx.reduced});
   ctx.L.entities.addChild(tree.view);
   ctx.ambientDecor.push({cont:tree.view,phase:1.3,amp:.006*72/w});
   return}
  const cont=createDecorSprite({name,x,y,width:w,tint},ctx.spriteMaker).view;
  ctx.L.entities.addChild(cont);
  if(name==='bamboo')ctx.ambientDecor.push({cont,phase:x*.01,amp:.012})});
 ctx.S.cells.forEach((cell)=>{const ct=cellType(cell);
  if(ct==='pond'||ct==='paddy')ctx.L.entities.addChild(createWaterPlot(cell,ct,ctx.spriteMaker).view);
  if(cell.stage!=='empty')ctx.L.entities.addChild(ctx.cropContainer(cell))});
 // Droplet badges ride above every crop sprite: a thirsty back
 // plot's badge must never hide behind a ripe front crop
 // (one primary indicator, always fully visible).
 ctx.dropletBadges.forEach(([r,d])=>{const p=r.parent;if(!p)return;
  const wx=p.position.x+r.position.x,wy=p.position.y+r.position.y;
  r.position.set(wx,wy);d.position.set(wx,wy);
  r.zIndex=89500;d.zIndex=89501;ctx.L.entities.addChild(r,d)});
 digSpotView=null;
 if(!ctx.visitMode&&ctx.S.digSpot){
  digSpotView=createDigSpotView({x:ctx.S.digSpot.x,y:ctx.S.digSpot.y,
   reducedMotion:!!ctx.reduced,
   digging:!!ctx.digSpotState?.().digging});
  ctx.L.entities.addChild(digSpotView.view)}
 // Mystery Seed Postbox (PR-183): beside the garden sign, on the
 // outer side away from the plots; renders in visits too (empty:
 // packet contents never enter a visit snapshot).
 {const np=ctx.nameSignPos(),b=ctx.gardenBounds();
  const dir=np[0]>=(b.minX+b.maxX)/2?1:-1;
  const px=np[0]+dir*(ctx.nameSignWidth()/2+(ctx.S.cells.length<=18?50:62)),py=np[1]+28;
  postboxView=createPostboxView({x:px,y:py,
   waiting:!ctx.visitMode&&!!ctx.S.mysteryPacket,
   reducedMotion:!!ctx.reduced});
  ctx.postboxWorld={x:px,y:py};
  ctx.L.entities.addChild(postboxView.view)}
 ctx.L.entities.addChild(ctx.nameSignContainer());ctx.L.entities.addChild(ctx.signContainer());ctx.ensureBoy()};
ctx.syncScene = function syncScene(force){
 if(!ctx.pixiReady)return;
 const sig=ctx.S.cells.map((c)=>[c.col,c.row,c.crop,c.stage,cellType(c),c.watered?1:0].join(':')).join('|')+
  '#'+ctx.selected+'#'+ctx.price()+'#'+ctx.gardenName()+'#'+(typeof ctx.armedSeed!=='undefined'?ctx.armedSeed:'')+
  '#'+(typeof ctx.boyMode!=='undefined'?ctx.boyMode:'')+'#'+(ctx.reveal?ctx.reveal.col+','+ctx.reveal.row:'')+
  '#pending:'+(ctx.harvestPendingSig?ctx.harvestPendingSig():'')+
  '#dig:'+(ctx.S.digSpot?ctx.S.digSpot.id+','+ctx.S.digSpot.x+','+ctx.S.digSpot.y:'')+
  '#digDecor:'+(ctx.S.digDecor?ctx.S.digDecor.length:0)+
  '#digging:'+(ctx.digSpotState?.().digging?1:0)+
  '#mystery:'+(ctx.S.mysteryPacket?ctx.S.mysteryPacket.id:'');
 if(force||sig!==ctx.sceneSig){ctx.sceneSig=sig;
  destroyPixiChildren(ctx.L.soil);ctx.L.soil.addChild(ctx.soilGraphics());ctx.buildEntities()}
 const dsig=ctx.S.cells.length+'#'+ctx.VW+'x'+ctx.VH;
 if(force||dsig!==ctx.decorSig){ctx.decorSig=dsig;ctx.buildGrass();ctx.buildEntities()}};
ctx.draw = function draw(){if(ctx.drawQueued)return;ctx.drawQueued=true;
 requestAnimationFrame(()=>{ctx.drawQueued=false;ctx.drawNow()})};
ctx.drawNow = function drawNow(){if(!ctx.VW)return;ctx.companionPairCount=evaluateCompanions(ctx.S.cells,CROPS).filter(pairHeartsVisible).length;ctx.syncScene(false);ctx.syncHUD();ctx.syncZoomBtns();
 // Pixi's ticker renders every frame; an explicit render here made every
 // action/camera frame render twice. Only render if the ticker is stopped.
 if(ctx.app&&ctx.pixiReady&&!ctx.app.ticker.started)ctx.app.renderer.render(ctx.app.stage)};
ctx.pixiTick = function pixiTick(ticker){
 const now=Date.now();ctx.syncScene(false);
 if(ctx.camTarget){const k=ctx.reduced?1:1-Math.exp(-Math.min(50,ticker.deltaMS||16.7)/70);
  ctx.S.cam.x+=(ctx.camTarget.x-ctx.S.cam.x)*k;ctx.S.cam.y+=(ctx.camTarget.y-ctx.S.cam.y)*k;
  ctx.S.cam.z+=(ctx.camTarget.z-ctx.S.cam.z)*k;
  if(Math.abs(ctx.camTarget.x-ctx.S.cam.x)<.6&&Math.abs(ctx.camTarget.y-ctx.S.cam.y)<.6&&
     Math.abs(ctx.camTarget.z-ctx.S.cam.z)<.005){ctx.S.cam={...ctx.camTarget};ctx.camTarget=null}}
 {const hb=(document.getElementById('homeBtn') as HTMLElement);const far=Math.hypot(ctx.S.cam.x-ctx.homeCam.x,ctx.S.cam.y-ctx.homeCam.y)*ctx.S.cam.z>70;const disp=(far||ctx.S.cells.length>=16)?'block':'none';if(hb.style.display!==disp)hb.style.display=disp;
  const ph=(document.getElementById('panHint') as HTMLElement);
  if(ph){if(ctx.panSeenCache===null){try{ctx.panSeenCache=!!localStorage.getItem('bloom-pan-seen')}catch(e: unknown){ctx.panSeenCache=false}}
   ph.classList.toggle('show',ctx.S.cells.length>=16&&!ctx.panSeenCache&&!ctx.toastBusy&&
    !document.body.classList.contains('picker-open')&&!document.body.classList.contains('sheet-open'))}}
 ctx.L.world.position.set(ctx.VW/2,ctx.VH*.52);ctx.L.world.pivot.set(ctx.S.cam.x,ctx.S.cam.y);
 ctx.L.world.scale.set(ctx.S.cam.z);ctx.updateBoy(ticker.deltaMS);
 // Signs keep a capped screen size and stay inside the safe band
 // (below HUD/toast, above bottom controls) at any zoom or pan.
 {const band=ctx.safeBand(),z=ctx.S.cam.z;
  const ns=ctx.L.entities.getChildByName&&ctx.L.entities.getChildByName('nameSign');
  if(ns){const bw=ctx.nameSignWidth()||150;
   // Early gardens cap the sign narrower so sign+postbox fit in
   // one row at hero zoom without covering each other. Portrait
   // caps 8px narrower again (b20270101-3) so the postbox can
   // keep the >=16px margin floor beside it; landscape keeps
   // the b20270101-2 cap exactly.
   const portraitEarlySign=ctx.VH>ctx.VW&&ctx.S.cells.length<=18;
   const landscapeEarlySign=ctx.VH<=500&&ctx.VW>ctx.VH
    &&ctx.S.cells.length<=18;
   // Landscape early caps narrower (b20270101-11) so the sign
   // hugs the slanted garden edge inside the flank instead of
   // stranding in the corner at the old 120px cap.
   const signCap=portraitEarlySign?(ctx.VW<380?104:112)
    :landscapeEarlySign?104
    :ctx.S.cells.length<=18?(ctx.VW<380?112:120):176;
   const sc=Math.max(84,Math.min(signCap,bw*z*.92))/(bw*z);ns.scale.set(sc);ctx.nameSignScale=sc;
   const home=ctx.nameSignPos();let x=home[0],y=home[1];
   // Landscape composition (b20270101-11): signs hug the
   // slanted lower edges at home framing (name sign below the
   // right edge, BUY below the left edge, both within ~20px
   // of the perimeter) instead of stranding in the corners;
   // the postbox pins to the right flank (below).
   const landscapeEarly=ctx.VH<=500&&ctx.VW>ctx.VH
    &&ctx.S.cells.length<=18;
   if(landscapeEarly){const p=ctx.toWorld(ctx.VW*.711,ctx.VH*.872);
    x=p[0];y=p[1]}
   let sp=ctx.toScreen(x,y-46*sc);
   if(sp[1]<band.top)y+=(band.top-sp[1])/z;
   sp=ctx.toScreen(x,y+30*sc);
   if(sp[1]>band.bottom)y-=(sp[1]-band.bottom)/z;
   sp=ctx.toScreen(x,y);
   const half=bw*sc*z/2;
   if(sp[0]-half<6)x+=(6-(sp[0]-half))/z;
   if(sp[0]+half>ctx.VW-6)x-=((sp[0]+half)-(ctx.VW-6))/z;
   ns.position.set(x,y);ctx.nameSignWorld=[x,y]}
  const bs=ctx.L.entities.getChildByName&&ctx.L.entities.getChildByName('buySign');
  if(bs){const bw=ctx.signWidth()||110;
   const landscapeBuy=ctx.VH<=500&&ctx.VW>ctx.VH
    &&ctx.S.cells.length<=18;
   const buyCap=landscapeBuy?104:124;
   const sc=Math.max(64,Math.min(buyCap,bw*z*.95))/(bw*z);bs.scale.set(sc);ctx.buySignScale=sc;
   const fp=ctx.frontierPos();
   const portraitEarly=ctx.VH>ctx.VW&&ctx.S.cells.length<=18;
   let x=fp[0],y=fp[1]+(portraitEarly?28:24);
   if(ctx.VH<=500&&ctx.VW>ctx.VH&&ctx.S.cells.length<=18){
    const p=ctx.toWorld(ctx.VW*.178,ctx.VH*.733);x=p[0];y=p[1]}
   let sp=ctx.toScreen(x,y+18*sc);
   if(sp[1]<band.top)y+=(band.top-sp[1])/z;
   sp=ctx.toScreen(x,y+68*sc);
   if(sp[1]>band.bottom)y-=(sp[1]-band.bottom)/z;
   sp=ctx.toScreen(x,y);
   const half=bw*sc*z/2;
   if(sp[0]-half<6)x+=(6-(sp[0]-half))/z;
   if(sp[0]+half>ctx.VW-6)x-=((sp[0]+half)-(ctx.VW-6))/z;
   bs.position.set(x,y);ctx.buySignWorld=[x,y]}}
 ctx.dropletBadges.forEach(([r,d,base])=>{const v=!document.body.classList.contains('first-hint')&&(ctx.boyMode==='water'||ctx.dropletBadges.length<=12||ctx.S.cam.z>=1.1);
  r.visible=v;d.visible=v;
  const sc=Math.max(.34,Math.min(1,.88/ctx.S.cam.z));r.scale.set(sc);d.scale.set(base*sc)});
 ctx.animCrops.forEach((a)=>{a.sp.alpha=ctx.boyMode==='sow'?.82:1;a.sp.y=a.baseY; // base pinned at plot centre +8 (PR-065)
  a.sp.rotation=ctx.reduced?0:Math.sin(now/900+a.phase)*.022; // sway by lean, never by lifting the base
  if(a.spark){a.spark.alpha=ctx.boyMode==='harvest'?1:.35;
   a.spark.rotation=ctx.reduced?0:Math.sin(now/700)*.4;
   const sc=ctx.reduced?1:1+Math.sin(now/420+a.phase)*.18;a.spark.scale.set(sc)}
  if(a.glow)a.glow.alpha=ctx.reduced?.85:.8+Math.sin(now/520+a.phase)*.15});
 ctx.ambientDecor.forEach((d)=>{d.cont.rotation=ctx.reduced?0:Math.sin(now/1400+d.phase)*d.amp});
 ctx.progressRings.forEach((ring)=>{const{g,cell}=ring;
  g.visible=!(cell.crop&&(cell.stage==='sprout'||cell.stage==='young')&&!cell.watered);
  if(!cell.ripeAt)return;
  const total=Math.max(1000,cell.ripeAt-(cell.plantedAt||cell.ripeAt-CROPS[cell.crop as string].grow)),k=Math.max(0,Math.min(1,1-(cell.ripeAt-now)/total));
  const petals=Math.min(5,Math.floor(k*5));
  if(ring.petals===petals)return;ring.petals=petals;
  drawProgressPetals(g,k)});
 // reveal gold trace
 ctx.L.fx.clear();
 if(ctx.reveal){const k=Math.min(1,(now-ctx.reveal.t)/650);
  if(k<1){const pts=cellPoly(ctx.reveal.col,ctx.reveal.row),per: Point[]=[];
   for(let e=0;e<4;e++){const a=pts[e],b=pts[(e+1)%4];
    for(let j=0;j<10;j++)per.push([a[0]+(b[0]-a[0])*j/10,a[1]+(b[1]-a[1])*j/10])}
   const part=per.slice(0,Math.max(2,Math.floor(per.length*k)));
   ctx.L.fx.poly(part.flat(),false).stroke({width:4,color:0xe9b842})}
  else ctx.reveal=null}
 // No mode grid (2026-12-28): exact tap targeting replaced the
 // yellow/blue diamond highlights. Only the single jump-to-next
 // focus target gets a subtle ring; droplet badges carry Water.
 if(ctx.boyMode==='sow'&&!ctx.visitMode){
  // Subtle empty-tile affordance (reviewer P0): pale mound + seed
  // hole drawn above neighbour foliage spill, no diamond grid.
  ctx.sowTargets().forEach((cell)=>{const c=cellCentre(cell);
   const focus=ctx.sowFocusKey===cell.col+','+cell.row;
   const pulse=ctx.reduced?1:.78+.22*Math.sin(now/600);
   // Dashed cream inset diamond, Plant-mode empty tiles only:
   // findable at device size, not a yellow grid.
   const inset=[[c[0],c[1]-17],[c[0]+34,c[1]],[c[0],c[1]+17],[c[0]-34,c[1]]];
   for(let e=0;e<4;e++){const a=inset[e],b=inset[(e+1)%4];
    for(let d=0;d<3;d++){const t0=d/3,t1=t0+.18;
     ctx.L.fx.moveTo(a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0)
      .lineTo(a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1)
      .stroke({width:4.4,color:0x4a3120,alpha:.55*pulse,cap:'round'});
     ctx.L.fx.moveTo(a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0)
      .lineTo(a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1)
      .stroke({width:2.6,color:0xfff6da,alpha:(focus?.95:.9)*pulse,cap:'round'})}}
   ctx.L.fx.ellipse(c[0],c[1]+2,18,9).fill({color:0xf6e5bd,alpha:focus?.65:.52});
   ctx.L.fx.ellipse(c[0],c[1]+2,7,3.5).fill({color:0x4a3120,alpha:.7});
   // Cream halo separates the sprout from green-on-green foliage.
   ctx.L.fx.ellipse(c[0],c[1]-9,19,14).fill({color:0xfff6da,alpha:.82*pulse}).stroke({width:2.4,color:0x4a3120,alpha:.65*pulse});
   // Ghost sprout: "plant here" without a grid or outline.
   ctx.L.fx.moveTo(c[0],c[1]+1).lineTo(c[0],c[1]-13)
    .stroke({width:3.6,color:0x2f5d1e,alpha:.95,cap:'round'});
   ctx.L.fx.poly([c[0],c[1]-13,c[0]-12,c[1]-22,c[0]-15,c[1]-11,c[0]-2,c[1]-8])
    .fill({color:0x3e7a26,alpha:.95});
   ctx.L.fx.poly([c[0],c[1]-14,c[0]+12,c[1]-23,c[0]+15,c[1]-12,c[0]+2,c[1]-9])
    .fill({color:0x4c8a2e,alpha:.95});
   if(focus)ctx.L.fx.ellipse(c[0],c[1],16,8).stroke({width:2,color:0xf6e5bd,alpha:.5})})}
 if(ctx.boyMode==='water'&&!ctx.visitMode&&ctx.waterFocusKey){
  const cell=ctx.thirstyTargets().find((c)=>ctx.waterFocusKey===c.col+','+c.row);
  if(cell){const c=cellCentre(cell);
   ctx.L.fx.circle(c[0]+31,c[1]-14,17).stroke({width:2,color:0x7ec8e3,alpha:.55})}}
 // Companion Hearts (PR-180): glow + hearts at shared edge, capped,
 // yielding to droplet/pest/ripe primary indicators.
 if(!ctx.visitMode){const pairs=evaluateCompanions(ctx.S.cells,CROPS)
   .filter(pairHeartsVisible).slice(0,MAX_HEART_PAIRS_DRAWN);
  ctx.companionPairCount=pairs.length;
  pairs.forEach((pair,i)=>{const a=cellCentre(pair.a),b=cellCentre(pair.b);
   drawCompanionHearts(ctx.L.fx,(a[0]+b[0])/2,(a[1]+b[1])/2-24,now,ctx.reduced,i)})}
 ctx.S.cells.forEach((cell)=>{if(!cell.pest)return;const c=cellCentre(cell);
  ctx.L.fx.ellipse(c[0],c[1],34,17).stroke({width:3.5,color:0xc73e1d,alpha:.9});
  ctx.L.fx.ellipse(c[0],c[1],40,20).stroke({width:2,color:0xe9b842,alpha:.8})});
 ctx.ripples=ctx.ripples.filter((r)=>now-r.t<700);
 ctx.ripples.forEach((r)=>{const k=(now-r.t)/700;
  ctx.L.fx.ellipse(r.x,r.y,8+k*34,4+k*17)
   .stroke({width:3,color:0x7ec8e3,alpha:.9*(1-k)});
  ctx.L.fx.ellipse(r.x,r.y,4+k*20,2+k*10)
   .stroke({width:2,color:0xfff8e6,alpha:.8*(1-k)})});
 // particles (screen space)
 ctx.particles=ctx.particles.filter((p)=>now-p.t<p.life);
 const pg=ctx.L.particles;pg.clear();
 ctx.particles.forEach((p)=>{const k=(now-p.t)/p.life;let sx: number,sy: number;
  if(p.fly){const[s0x,s0y]=ctx.toScreen(p.x,p.y);
   sx=s0x+(58-s0x)*k*k;sy=s0y+(34-s0y)*k*k-Math.sin(k*Math.PI)*36}
  else{[sx,sy]=ctx.toScreen(p.x+p.vx*k*60,p.y+p.vy*k*60-k*46)}
  pg.circle(sx,sy,p.r*(1-k*.4)).fill({color:p.col,alpha:1-k})});
 if(digSpotView)digSpotView.tick(now);
 // Postbox follows the sign's safe-band clamping, same scale.
 if(postboxView&&ctx.nameSignWorld){const ns=ctx.nameSignWorld;
  const sc=ctx.nameSignScale||1,b=ctx.gardenBounds();
  const dir=ns[0]>=(b.minX+b.maxX)/2?1:-1;
  let px=ns[0]+dir*(ctx.nameSignWidth()*sc/2+(ctx.S.cells.length<=18?50:62)*sc);let py=ns[1]+28*sc;
  // Landscape early (b20270101-11): postbox pins to the right
  // flank beside the pond, within ~15px of the upper-right
  // garden edge, instead of following the name sign into the
  // bottom-right corner (was ~139px from the perimeter).
  if(ctx.VH<=500&&ctx.VW>ctx.VH&&ctx.S.cells.length<=18){
   const p=ctx.toWorld(ctx.VW*.756,ctx.VH*.6);px=p[0];py=p[1]}
  // Keep the whole postbox (flag included) on screen at any pan.
  const spx=ctx.toScreen(px,py)[0];
  // Portrait margin floor (b20270101-3): centre pin leaves
  // >=16px between postbox edge and screen edge at 360/390.
  const edgeMargin=ctx.VH>ctx.VW&&ctx.S.cells.length<=18
   ?(ctx.VW>=380?45:42)
   :ctx.S.cells.length<=18?34:54;
  if(spx>ctx.VW-edgeMargin)px-=(spx-(ctx.VW-edgeMargin))/ctx.S.cam.z;
  if(spx<edgeMargin)px+=(edgeMargin-spx)/ctx.S.cam.z;
  postboxView.view.position.set(px,py);postboxView.view.scale.set(sc*.92);
  ctx.postboxWorld={x:px,y:py};postboxView.tick(now)}
 {const reveal=ctx.digSpotState?.().reveal;
  if(reveal&&!ctx.visitMode)
   drawDigReveal(ctx.L.fx,reveal.x,reveal.y,now,!!ctx.reduced)}
 ctx.syncHUD();ctx.applyAmbience(false);ctx.drawAmbient(now);
 // adaptive resolution: sustained slow frames -> step DPR down
 ctx.frameEMA=ctx.frameEMA*.95+ticker.elapsedMS*.05;
 if(ctx.frameEMA>22&&ctx.app!.renderer.resolution>1.25){if(++ctx.slowFrames>90){ctx.slowFrames=0;
   ctx.app!.renderer.resolution=Math.max(1.25,ctx.app!.renderer.resolution-.25);
   ctx.app!.renderer.resize(ctx.VW,ctx.VH)}}
 else ctx.slowFrames=Math.max(0,ctx.slowFrames-1)};
}

export function initSceneSync(ctx: BloomContext): BloomModule {
ctx.drawQueued = false;
  return { destroy: () => ctx.destroyListeners("garden/sceneSync") };
}
