// Animal sprite drawing + ghost-cell highlight. Presence is evaluated
// once per frame (updateAnimalPresence map) and reused per animal.
import type { BloomContext, BloomModule } from "../app/index";
import { destroyPixiChildren } from "../core/pixiDestroy";
import { cellCentre, cellPoly } from "../geometry";
import { ATLAS_FRAMES } from "../assets";
import { PIXI } from "../garden/index";
import { CROPS, needsText } from "../plants/index";
import { ANIMALS, GAIT } from "./catalog";
import { createAnimalView } from "./components/Animal";
import type { AnimalConfig, DecorItem, GardenBounds } from "./types";

export function registerAnimalRender(ctx: BloomContext): void {
ctx.drawAnimals = function drawAnimals(g: InstanceType<typeof PIXI.Graphics>,now: number,b: GardenBounds,decor: DecorItem[],pondDecor: DecorItem | null){
 const z=ctx.S.cam.z;
 const presence=ctx.updateAnimalPresence(now,false);
 for(const cfg of ANIMALS){
  let av=ctx.L.animalSprites&&ctx.L.animalSprites[cfg.kind];
  const hide=()=>{if(av)av.view.visible=false;
   if(ctx.L.favourBubble&&ctx.currentRequest()?.kind===cfg.kind)
    ctx.L.favourBubble.visible=false};
  if(!presence[cfg.kind].present){hide();continue}
  if(cfg.kind==='frog'&&!pondDecor){hide();continue}
  const a=ctx.animalSpot(cfg,now,b,pondDecor,decor);
  const[spx,spy]=ctx.toScreen(a.x,a.y);
  if(spx<-110||spx>ctx.VW+110||spy<-110||spy>ctx.VH+110){hide();continue}
  const walk=a.state==='walk',sleep=a.state==='sleep';
  const digSpot=!ctx.visitMode&&cfg.kind==='dog'?ctx.S.digSpot:null;
  const atDigSpot=!!digSpot&&Math.hypot(a.x-digSpot.x,a.y-digSpot.y)<78;
  const sniff=a.state==='sniff'||(atDigSpot&&a.speed<=14&&!sleep);
  const pose=sleep?'sleep':walk?(Math.floor(now/260+cfg.phase*9)%2?'walk2':'walk1'):'idle';
  const name=cfg.kind==='dog'?'dog_'+pose:'animal_'+cfg.kind+'_'+pose;
  if(!ctx.TEX[name]){hide();continue}
  const fr=ATLAS_FRAMES[name];
  const targetW=(cfg.kind==='deer'?54:cfg.kind==='frog'?36:cfg.kind==='dog'?62:48)*cfg.scale;
  // Landscape early (b20270101-11): cap the screen-space zoom
  // for animal width so the dog keeps his old screen size at
  // the ~68.6%-width garden zoom and stays clear of the edges.
  const az=ctx.VH<=500&&ctx.VW>ctx.VH&&ctx.S.cells.length<=18
   ?Math.min(z,1.35):z;
  // Reduced motion: no bob, squash or lean theatre (PR-035/036);
  // the animal still reaches its anchor via movement.ts.
  const bob=ctx.reduced?0:a.speed>14?Math.abs(Math.sin(a.gait))*(GAIT[cfg.kind]||GAIT.cat).bob*z:(sleep?Math.sin(now/900)*.7*z:0);
  const squash=ctx.reduced?1:sniff?0.94:(a.speed>14?1+Math.sin(a.gait*2)*.035:1);
  if(!av){av=createAnimalView(ctx.TEX,{kind:cfg.kind,pose,face:a.face,scale:cfg.scale,x:spx,y:spy});
   ctx.L.animalSprites[cfg.kind]=av;ctx.L.animals.addChild(av.view)}
  av.view.visible=true;
  const face=atDigSpot&&digSpot?(digSpot.x<a.x?-1:1):a.face;
  av.update({kind:cfg.kind,pose,face,scale:cfg.scale,x:spx,y:spy+4*z,
   bob,width:targetW*az,squash,
   lean:ctx.reduced?0:sniff?0.06:(a.speed>14?Math.sin(a.gait)*(GAIT[cfg.kind]||GAIT.cat).lean+a.vx*.0004*a.face:0)});
  const u=z*cfg.scale;
  g.ellipse(spx,spy+4*z,targetW*z*.42,5.5*z).fill({color:0x1f2f29,alpha:.22});
  const nearBoy=ctx.boy&&Math.hypot(ctx.boy.x-a.x,ctx.boy.y-a.y)<95;
  if(sleep){const zz=1+Math.sin(now/700)*.15,top=spy-targetW*z*fr[4]/fr[3];
   g.circle(spx+20*a.face*z,top-4*z,3*zz*z).stroke({width:1.6*z,color:0x264653,alpha:.75});
   g.circle(spx+28*a.face*z,top-13*z,4.2*zz*z).stroke({width:1.6*z,color:0x264653,alpha:.55})}
  if(['cat','frog','deer','tanuki','dog'].includes(cfg.kind)&&!atDigSpot){
   const sy=spy-(cfg.kind==='deer'?86:64)*u;
   g.poly([spx,sy-8*u,spx+7*u,sy-5*u,spx+7*u,sy+3*u,spx,sy+9*u,spx-7*u,sy+3*u,spx-7*u,sy-5*u])
    .fill({color:0x7ba23f,alpha:.92}).stroke({width:1.6*u,color:0x1f150f,alpha:.85});
   g.poly([spx-3.4*u,sy,spx-1*u,sy+3*u,spx+3.8*u,sy-3.4*u])
    .stroke({width:2*u,color:0xfff8e6,alpha:.95})}
  if(nearBoy&&!sleep&&!atDigSpot){const hy=spy-(cfg.kind==='deer'?72:52)*u+Math.sin(now/300)*2;
   g.circle(spx-4*u,hy,4.4*u).fill({color:0xf28ba8,alpha:.95});
   g.circle(spx+4*u,hy,4.4*u).fill({color:0xf28ba8,alpha:.95});
   g.poly([spx-7.6*u,hy+2*u,spx+7.6*u,hy+2*u,spx,hy+11*u]).fill({color:0xf28ba8,alpha:.95})}
 // Animal favour bubble: wanted plant over the asking animal.
 // Ready = pink ring + heart; waiting = calm cream. No timer.
 const favour=!ctx.visitMode&&ctx.favourFor?ctx.favourFor(cfg.kind):null;
 if(favour){
  const bx=spx+16*u,by=spy-(cfg.kind==='deer'?96:72)*u
   +(ctx.reduced?0:Math.sin(now/600)*2.4*u);
  g.circle(bx,by,20*u).fill({color:0xfff8e6,alpha:.96})
   .stroke({width:2.2*u,color:favour.ready?0xe85d8a:0xb49b78,alpha:.95});
  g.poly([bx-10*u,by+15*u,bx+2*u,by+18*u,bx-14*u,by+30*u])
   .fill({color:0xfff8e6,alpha:.96});
  if(!ctx.L.favourBubble||ctx.L.favourBubble.label!==favour.plant){
   if(ctx.L.favourBubble)ctx.L.favourBubble.destroy({children:true});
   const bubble=new PIXI.Container();bubble.label=favour.plant;
   const icon=ctx.sprite(CROPS[favour.plant].sprite,36);
   icon.position.set(0,15);bubble.addChild(icon);
   ctx.L.favourBubble=bubble;ctx.L.animals.addChild(bubble)}
  ctx.L.favourBubble.visible=true;
  ctx.L.favourBubble.position.set(bx,by);
  ctx.L.favourBubble.scale.set(u);
  if(favour.ready){
   g.circle(bx+15*u,by-15*u,8*u).fill({color:0xe85d8a});
   g.circle(bx+10.6*u,by-14.4*u,2.6*u).fill({color:0xffffff});
   g.circle(bx+15.4*u,by-14.4*u,2.6*u).fill({color:0xffffff});
   g.poly([bx+8.6*u,by-13*u,bx+17.4*u,by-13*u,bx+13*u,by-7.4*u])
    .fill({color:0xffffff})}
 }else if(ctx.L.favourBubble&&cfg.kind!==(ctx.currentRequest()?.kind)){
  ctx.L.favourBubble.visible=false}
 }
 ctx.drawPests(g,now)};
ctx.updateGhost = function updateGhost(){
 if(!ctx.pixiReady||!ctx.L.ghost)return;
 destroyPixiChildren(ctx.L.ghost);
 if(!ctx.armedSeed||!ctx.ghostCell)return;
 const cell=ctx.S.cells[ctx.ghostCell];
 if(!cell||(cell.stage!=='empty'&&cell.stage!=='resting')||!ctx.canPlant(cell,ctx.armedSeed).ok)return;
 const c=cellCentre(cell);
 // Ghost is a sprout, not the mature crop: identity lives in the
 // armed seed button, the tile shows what will actually appear.
 const sp=ctx.sprite('sakura_sprout',42);
 sp.alpha=.85;sp.position.set(c[0],c[1]+16);ctx.L.ghost.addChild(sp);
 const ring=new PIXI.Graphics();
 const poly=cellPoly(cell.col,cell.row);
 for(let i=0;i<4;i++){const a=poly[i],b=poly[(i+1)%4];
  for(let k=0;k<4;k++){const t0=k/4,t1=t0+.13;
   ring.moveTo(a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0)
    .lineTo(a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1)
    .stroke({width:3,color:0xffffff,alpha:.9})}}
 ctx.L.ghost.addChild(ring);
 // Adjacency harmony pill: glyphs + % only, no words. The % is the
 // exact sim factor (systems/harmony via ctx.harmonyForCell).
 const ac=CROPS[ctx.armedSeed];
 if(ac.needs){
  const t=new PIXI.Text({text:needsText(ac),style:{fontFamily:'system-ui',fontSize:13,fontWeight:'900',fill:0x35241f,stroke:{color:0xf6e5bd,width:4}}});
  t.anchor.set(.5);t.position.set(c[0],c[1]-58);ctx.L.ghost.addChild(t);return}
 const harmony=ctx.harmonyForCell(cell,ctx.armedSeed);
 if(harmony.speedPct<=0)return;
 // Contributing neighbours get a small heart so the rule is
 // learnable: these plants are why the pill is here.
 const marks=new PIXI.Graphics();
 const heartAt=(g:InstanceType<typeof PIXI.Graphics>,x:number,y:number,s:number)=>{
  g.circle(x-3.4*s,y-2*s,3.8*s).fill({color:0xe85d8a});
  g.circle(x+3.4*s,y-2*s,3.8*s).fill({color:0xe85d8a});
  g.poly([x-6.6*s,y,x+6.6*s,y,x,y+8.6*s]).fill({color:0xe85d8a})};
 ctx.neighbours(cell).forEach((n)=>{
  if(n.crop&&(ac.companions||[]).includes(n.crop)){
   const nc=cellCentre(n);heartAt(marks,nc[0],nc[1]-46,.8)}});
 ctx.L.ghost.addChild(marks);
 const kinds: string[]=[];
 for(let i=0;i<harmony.companionCount;i++)kinds.push('heart');
 if(harmony.sources.includes('decor'))kinds.push('petal');
 if(harmony.sources.includes('water'))kinds.push('drop');
 if(harmony.sources.includes('habitat')||harmony.sources.includes('nitrogen'))kinds.push('leaf');
 kinds.push('clock');
 const label='+'+harmony.speedPct+'%';
 const textW=label.length*9.5;
 const pillW=20+kinds.length*17+4+textW+10,pillH=32;
 const gy=c[1]-74,pillX=c[0]-pillW/2;
 const pill=new PIXI.Graphics();
 pill.roundRect(pillX+2,gy-pillH/2+3,pillW,pillH,16)
  .fill({color:0x35241f,alpha:.22});
 pill.roundRect(pillX,gy-pillH/2,pillW,pillH,16)
  .fill({color:0xfff0f3,alpha:.97}).stroke({width:2,color:0xb5526f,alpha:.8});
 // Caret + dotted stem tie the pill to its tile.
 pill.poly([c[0]-8,gy+pillH/2-2,c[0]+8,gy+pillH/2-2,c[0],gy+pillH/2+11])
  .fill({color:0xfff0f3}).stroke({width:2,color:0xb5526f,alpha:.8});
 for(let y=gy+pillH/2+15;y<c[1]-26;y+=8)
  pill.circle(c[0],y,2.4).fill({color:0xe85d8a,alpha:.95});
 ctx.L.ghost.addChild(pill);
 const glyphs=new PIXI.Graphics();
 let gx=pillX+20;
 const petal=(x:number)=>{for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5;
   glyphs.circle(x+Math.cos(a)*4.6,gy+Math.sin(a)*4.6,3.6).fill({color:0xe85d8a})}
  glyphs.circle(x,gy,2.8).fill({color:0xf6c453})};
 const drop=(x:number)=>{glyphs.circle(x,gy+2.6,4.8).fill({color:0x2f7fa8});
  glyphs.poly([x-4.4,gy+1.4,x+4.4,gy+1.4,x,gy-8]).fill({color:0x2f7fa8})};
 const leaf=(x:number)=>{glyphs.ellipse(x,gy,7.4,4.4).fill({color:0x5d8a3a});
  glyphs.moveTo(x-6,gy+2.6).lineTo(x+6,gy-2.6).stroke({width:1.6,color:0x2f4423})};
 const clock=(x:number)=>{glyphs.circle(x,gy,6.4)
   .stroke({width:2.2,color:0x35241f});
  glyphs.moveTo(x,gy).lineTo(x,gy-4).stroke({width:2,color:0x35241f});
  glyphs.moveTo(x,gy).lineTo(x+3.4,gy+1.6).stroke({width:2,color:0x35241f})};
 kinds.forEach((kind)=>{
  if(kind==='heart')heartAt(glyphs,gx,gy,1);
  else if(kind==='petal')petal(gx);
  else if(kind==='drop')drop(gx);
  else if(kind==='leaf')leaf(gx);
  else clock(gx);
  gx+=17});
 ctx.L.ghost.addChild(glyphs);
 const t=new PIXI.Text({text:label,style:{fontFamily:'system-ui',fontSize:15,fontWeight:'900',fill:0x35241f}});
 t.anchor.set(0,.5);t.position.set(gx-8,gy+1);ctx.L.ghost.addChild(t)};
}

export function initAnimalRender(ctx: BloomContext): BloomModule {
ctx.ghostCell = null;
  return { destroy: () => ctx.destroyListeners("characters/animalRender") };
}
