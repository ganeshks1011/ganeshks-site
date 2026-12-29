// Day ambience, petals/ripples/butterfly ambient drawing.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { Sprite } from "pixi.js";
import type { BloomContext, BloomModule } from "../app/context";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: typeof import("../index").cellCentre = cellCentre__raw;
import { CROPS as CROPS__raw } from "../plants/catalog";
const CROPS: typeof import("../plants/catalog").CROPS = CROPS__raw;
import { seeded as seeded__raw } from "../core/format";
const seeded: typeof import("../core/format").seeded = seeded__raw;
import { cellType as cellType__raw } from "../state/land";
import { beeFlightPoint } from "./pollination";
import { sakuraPetalCount } from "./sakura";
import { drawBee } from "../garden/index";
type DecorItem = ReturnType<BloomContext["decorList"]>[number];
const cellType: typeof import("../state/land").cellType = cellType__raw;

export function registerAmbient(ctx: BloomContext): void {
// Bee Pollen flight (PR-181): one bee above the blooms, drawn in
// screen space like the butterfly; never over signs (flight is
// between crop centres, well above the soil).
const drawBeeFlight = (g: Parameters<typeof drawBee>[0], now: number) => {
 const flight = ctx.beeFlight;
 if (!flight) return;
 const progress = Math.max(0, Math.min(1,
  (now - flight.startedAt) / flight.durationMs));
 const from = cellCentre(flight.event.from);
 const to = cellCentre(flight.event.to);
 const point = beeFlightPoint(from, to, progress, !!ctx.reduced);
 const [sx, sy] = ctx.toScreen(point.x, point.y);
 const [gx, gy] = ctx.toScreen(point.x, point.y + 52);
 g.ellipse(gx, gy, 16 * ctx.S.cam.z, 5 * ctx.S.cam.z)
  .fill({ color: 0x1f150f, alpha: .18 * point.alpha });
 drawBee(g, sx, sy, point.facing, flight.event.pollenColour,
  now, !!ctx.reduced, Math.max(1.05, ctx.S.cam.z * 1.3), point.alpha, progress);
};
ctx.phaseNow = function phaseNow(){return 'day'};
ctx.morningFine = function morningFine(){let n=0;ctx.S.cells.forEach((c)=>{if(c.crop&&CROPS[c.crop].dayFlower&&c.stage!=='empty'&&!c.morningFine){c.morningFine=true;n++}});
 if(n){ctx.toast('Morning Fine +20%','flowers');ctx.pluck(1047);
  ctx.S.cells.filter((c)=>c.morningFine).slice(0,6).forEach((c)=>{const p=cellCentre(c);ctx.burst(p[0],p[1]-26,0xf4a9c0,5,false)})}};
ctx.applyAmbience = function applyAmbience(force?: boolean){
 if(!ctx.pixiReady)return;
 const season=ctx.seasonNow(),sig='day|'+season+'|'+ctx.VW+'x'+ctx.VH;
 {const bd0=ctx.L.backdrop.getChildByLabel('bd');
  if(bd0){(bd0 as Sprite).texture=ctx.backdropTex!;bd0.tint=0xffffff}}
 if(!force&&sig===ctx.ambienceSig)return;ctx.ambienceSig=sig;
 // Gentle seasonal tint only, always in daylight.
 const seasonTint=({spring:[0xf4a9c0,.05],summer:[0xfff2b0,.04],autumn:[0xd97a2e,.10],winter:[0xdfeaf5,.14]} as Record<string, [number, number]>)[season];
 const g=ctx.L.ambience;g.clear();
 if(seasonTint[1])g.rect(0,0,ctx.VW,ctx.VH).fill({color:seasonTint[0],alpha:seasonTint[1]});
 if(ctx.L.glow){ctx.L.glow.destroy();ctx.L.glow=null}};
ctx.drawAmbient = function drawAmbient(now: number){
 if(now-ctx.ambientLast<33)return;ctx.ambientLast=now;
 const g=ctx.L.ambient;if(!g)return;g.clear();
 if(document.hidden)return;
 if(ctx.reduced){ctx.drawAnimals(g,0,ctx.gardenBounds(),ctx.decorList(),ctx.decorList().find((d)=>d[0]==='pond') as DecorItem | null,null,null);drawBeeFlight(g,now);return}
 const season=ctx.seasonNow(),slow=ctx.frameEMA>22?0.5:1; // adaptive particle caps
 const b=ctx.gardenBounds(),decor=ctx.decorList();
 const pondDecor=decor.find((d)=>d[0]==='pond') as DecorItem | null;
 const sakura=decor.find((d)=>d[0]==='sakura_tree');
 const flowers=decor.find((d)=>d[0]==='flowers_bush')||decor.find((d)=>d[0]==='flowers');
 // 1) Koi + ripples: contained in pond decor and pond plots.
 const ponds: [number, number, number, number][]=[];
 // Water centre is ~56px above decor anchor (sprite anchor bottom-centre);
 // koi orbit + body + ripples stay inside the water ellipse, never on stones.
 if(pondDecor)ponds.push([pondDecor[1],pondDecor[2]-56,24,10]);
 ctx.S.cells.filter((c)=>cellType(c)==='pond').slice(0,3).forEach((c)=>{const p=cellCentre(c);ponds.push([p[0],p[1],18,7])});
 ponds.forEach(([px,py,rad,radY],pi)=>{
  for(let i=0;i<3;i++){const a=now/(2600+i*700)+i*2.1+pi;
   const kx=px+Math.cos(a)*rad*.62,ky=py+Math.sin(a)*radY*.62;
   const[spx,spy]=ctx.toScreen(kx,ky),z=ctx.S.cam.z;
   g.ellipse(spx,spy,9*z,3.6*z).fill({color:i===1?0xf6e5bd:0xe8734a,alpha:.9});
   g.ellipse(spx+Math.cos(a-1.57)*8*z,spy+Math.sin(a-1.57)*3*z,4*z,2.4*z)/*tail trails behind travel tangent*/.fill({color:i===1?0xe8734a:0xf6e5bd,alpha:.85})}
  for(let i=0;i<2;i++){const k=((now/2400)+i*.5+pi*.37)%1;
   const[spx,spy]=ctx.toScreen(px+Math.sin(pi+i)*rad*.35,py+Math.cos(i*2)*radY*.35);
   g.ellipse(spx,spy,(4+k*rad*.55)*ctx.S.cam.z,(1.8+k*radY*.55)*ctx.S.cam.z)
    .stroke({width:1.4,color:0xffffff,alpha:.28*(1-k)})}});
 // 2) Sakura petals (PR-184): count scales with tree stage,
 // drift spans the canopy; reduced motion returns above.
 if(sakura){const n=sakuraPetalCount(ctx.S.cells.length,season,slow<1);
  const canopyW=sakura[3]||132;
  for(let i=0;i<n;i++){const life=7000+seeded(i*7)*5000,k=((now+seeded(i*13)*life)%life)/life;
   const wx=sakura[1]-canopyW*.45+seeded(i*3)*canopyW*.85+k*(120+seeded(i*7)*110)+Math.sin(now/650+i*2)*16;
   const wy=sakura[2]-canopyW*.8+seeded(i*11)*36+k*(130+seeded(i*5)*90);
   const[spx,spy]=ctx.toScreen(wx,wy);
   const pa=.55*(1-k*.5),ps=.65+seeded(i*17)*.8;
   g.ellipse(spx,spy,4.6*ps,2.8*ps).fill({color:0xdd6f97,alpha:pa*.85});
   g.ellipse(spx-.8*ps,spy-.7*ps,3.4*ps,2*ps).fill({color:0xf9cdd9,alpha:pa})}}
 // 3) Grass wind: tuft blades around the margins, one shared wave.
 {const n=Math.round(24*slow);
  for(let i=0;i<n;i++){const side=i%4;let wx: number,wy: number;
   if(side===0){wx=b.minX-70+seeded(i*3)*(b.maxX-b.minX+140);wy=b.minY-46-seeded(i*5)*36}
   else if(side===1){wx=b.minX-70+seeded(i*3)*(b.maxX-b.minX+140);wy=b.maxY+44+seeded(i*5)*70}
   else if(side===2){wx=b.minX-52-seeded(i*5)*44;wy=b.minY+seeded(i*3)*(b.maxY-b.minY)}
   else{wx=b.maxX+52+seeded(i*5)*44;wy=b.minY+seeded(i*3)*(b.maxY-b.minY)}
   const lean=Math.sin(now/800+wx*.018+wy*.01)*4;
   const[spx,spy]=ctx.toScreen(wx,wy),z=ctx.S.cam.z;
   g.moveTo(spx,spy).quadraticCurveTo(spx+lean*z,spy-7*z,spx+(lean+2)*z,spy-13*z)
    .stroke({width:2,color:i%3?0x5d7742:0xa9b75e,alpha:.65})}}
 // 4) One butterfly over border flowers, never over plots.
 if(flowers){const a=now/5200;
  const wx=flowers[1]+Math.cos(a)*46,wy=flowers[2]-52+Math.sin(a*2.3)*13;
  const[spx,spy]=ctx.toScreen(wx,wy),flap=.45+Math.abs(Math.sin(now/130))*.55,z=ctx.S.cam.z;
  g.ellipse(spx-6*z*flap,spy-3*z,6*z*flap,4*z).fill({color:0xb79fe8,alpha:.9});
  g.ellipse(spx+6*z*flap,spy-3*z,6*z*flap,4*z).fill({color:0xf4a9c0,alpha:.9});
  g.ellipse(spx,spy,2*z,5*z).fill({color:0x35241f,alpha:.9})}
 ctx.drawAnimals(g,now,b,decor,pondDecor,sakura,flowers);
 drawBeeFlight(g,now);
 if(season==='winter'){const n=Math.round(10*slow);for(let i=0;i<n;i++){
  const x=(seeded(i*3)*ctx.VW+now/70*(1+seeded(i)))%ctx.VW;
  const y=(seeded(i*11)*ctx.VH+now/34*(1+seeded(i*5)))%ctx.VH;
  g.circle(x,y,1.8).fill({color:0xffffff,alpha:.4})}}
};
}

export function initAmbient(ctx: BloomContext): BloomModule {
ctx.ambienceSig = '';
ctx.dawnBloom = ctx.morningFine;
ctx.ambientLast = 0;
  return { destroy: () => ctx.destroyListeners("systems/ambient") };
}
