// Animal attraction, presence, collision, spots/gait.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: any = cellCentre__raw;
import { applyFacing as applyFacing__raw } from "./";
const applyFacing: any = applyFacing__raw;
import { CROPS as CROPS__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
import { cellType as cellType__raw } from "../state/land";
const cellType: any = cellType__raw;
import { ANIMALS as ANIMALS__raw, GAIT as GAIT__raw } from "./catalog";
const ANIMALS: any = ANIMALS__raw;
const GAIT: any = GAIT__raw;
import { track as track__raw } from "../systems/analytics";
const track: any = track__raw;

export function registerAnimalController(ctx: BloomContext): void {
ctx.migrateAnimalFriends = function migrateAnimalFriends(force?: any){
 if(ctx.S.animalFriends&&!force)return;
 const prev=ctx.S.animalFriends||{};ctx.S.animalFriends=prev;
 // Preserve current residents: anyone already past the old plot unlock
 // has met that animal; it stays a friend and still drops by.
 ANIMALS.forEach((cfg?: any)=>{if(ctx.S.cells.length>=cfg.unlock&&!prev[cfg.kind])
  prev[cfg.kind]={met:1,friend:1,grandfathered:1}})};
ctx.animalAttraction = function animalAttraction(cfg?: any){
 const favCells=ctx.S.cells.filter((c?: any)=>c.crop&&cfg.fav.includes(c.crop));
 const ripe=favCells.filter((c?: any)=>c.stage==='ripe');
 const growing=favCells.filter((c?: any)=>c.stage!=='ripe');
 let score=ripe.length*2+growing.length;
 if(cfg.kind==='frog'&&ctx.S.cells.some((c?: any)=>cellType(c)==='pond'))score+=1;
 const anchorCell=ripe[0]||growing[0]||null;
 let anchor: any=null;
 if(anchorCell){const c=cellCentre(anchorCell),b=ctx.gardenBounds();
  let dx=c[0]-(b.minX+b.maxX)/2,dy=c[1]-(b.minY+b.maxY)/2;
  const m=Math.hypot(dx,dy);if(m<24){dx=0;dy=1}else{dx/=m;dy/=m}
  anchor={x:c[0]+dx*118,y:c[1]+dy*66+20,cell:anchorCell}}
 const friend=false; // only favourite plants bring animals now; dog always stays
 const rt=cfg._rt,leaving=!!(rt&&rt.leaveUntil&&Date.now()<rt.leaveUntil);
 let state: any;
 if(cfg.always)state='staying';
 else if(ctx.S.cells.length<cfg.unlock)state='early';
 else if(score>=2)state='staying';
 else if(score===1)state='curious';
 else if(leaving)state='leaving';
 else if(friend)state='friend';
 else state='away';
 return{cfg,score,ripe:ripe.length,growing:growing.length,anchor,anchorCell,friend,state,
  present:['staying','curious','leaving'].includes(state)}};
ctx.attractionForCrop = function attractionForCrop(key?: any){return ANIMALS.filter((cfg?: any)=>cfg.fav.includes(key))};
ctx.animalHintForCrop = function animalHintForCrop(key?: any){const cfg=ctx.attractionForCrop(key)[0];if(!cfg)return '';
 return cfg.name};
ctx.animalMeterText = function animalMeterText(cfg?: any,att?: any){
 if(att.state==='early')return cfg.name+' \u00b7 '+cfg.unlock+' plots';
 if(att.state==='staying')return cfg.name+' staying';
 if(att.state==='curious')return cfg.name+' curious';
 if(att.state==='leaving')return cfg.name+' leaving';
 if(att.state==='friend')return cfg.name+' visits';
 return cfg.name+' may visit'};
ctx.updateAnimalPresence = function updateAnimalPresence(now?: any,announce?: any){
 now=now||Date.now();const out: any={};
 for(const cfg of ANIMALS){
  const att=ctx.animalAttraction(cfg),rt=cfg._rt||(cfg._rt={t:cfg.phase,last:now,face:1,dirX:1,dirY:0});
  if(att.anchor)rt.lastAnchor=att.anchor;
  const prev=rt.prevState; // transitions, not just presence: curious -> staying is the meeting
  if(att.state!=='leaving'&&att.present)delete rt.leaveUntil;
  if(announce&&!ctx.visitMode&&prev!==undefined&&prev!==att.state){
   ctx.S.animalFriends=ctx.S.animalFriends||{};
   const rec=ctx.S.animalFriends[cfg.kind]||(ctx.S.animalFriends[cfg.kind]={});
   if(att.state==='staying'&&!rec.met){track('animal_visit',{animal:cfg.kind});rec.met=1;rec.friend=1;rec.visits=(rec.visits||0)+1;ctx.save();
    const fav=CROPS[att.anchorCell.crop].name.toLowerCase();
    setTimeout(()=>ctx.showDiscovery({title:cfg.name+'!',animal:cfg.kind,
     body:'Loves ripe '+fav+'. Stays nearby.',
     icon:cfg.kind==='dog'?'dog_idle':'animal_'+cfg.kind+'_idle',major:false}),650)}
   else if(att.state==='curious'&&!rec.curiousSeen){rec.curiousSeen=1;ctx.save();
    ctx.toast(cfg.name+' curious\u2026','animal_'+cfg.kind+'_idle')}
   else if(att.state==='away'&&['staying','curious'].includes(prev)&&!att.friend){
    rt.leaveUntil=now+15000; // gentle goodbye, not a vanishing act
    ctx.toast(cfg.name+' leaving','animal_'+cfg.kind+'_idle')}}
  rt.prevState=ctx.animalAttraction(cfg).state;
  out[cfg.kind]=ctx.animalAttraction(cfg)}
 return out};
ctx.animalObstacles = function animalObstacles(b?: any,decor?: any){
 decor=decor||ctx.decorList();
 const sig=ctx.S.cells.map((c?: any)=>c.col+','+c.row+cellType(c)[0]).join(';')+'|'+
  decor.map((d?: any)=>d[0]+Math.round(d[1])+','+Math.round(d[2])).join(';');
 if(ctx._obsCache.sig===sig)return ctx._obsCache.list;
 const list: any=[];
 const addCell=(c?: any)=>{const p=cellCentre(c),ty=cellType(c);
  list.push({x:p[0],y:p[1],rx:50,ry:25,kind:(ty==='pond'||ty==='paddy')?'water':'plot'})};
 ctx.S.cells.forEach(addCell);addCell(ctx.frontierCell());
 // Signs are rect obstacles in resolveAnimalPos (animalSignRects): an
 // ellipse at the board centre let feet stand below it while the body
 // still covered the board, since animals draw above the world layer.
 const DECOR_FP: any={sakura_tree:[36,12],torii:[38,12],bamboo:[32,12],lantern:[15,7],
  pond:[66,30],paddy:[84,38],fence:[46,14],bush:[32,12],flowers_bush:[30,12],
  stones:[26,10],rocks:[24,10],flowers:[18,8]};
 decor.forEach(([name,x,y,w]: any)=>{const f=DECOR_FP[name];if(!f)return;
  list.push({x,y:name==='pond'?y+22:y,rx:f[0],ry:f[1],
   kind:(name==='pond'||name==='paddy')?'water':'decor'})});
 ctx._obsCache={sig,list};return list};
ctx.animalSignRects = function animalSignRects(){
 const fp=ctx.frontierPos(),bp=ctx.buySignWorld||[fp[0],fp[1]+24],
  np=ctx.nameSignWorld||ctx.nameSignPos();
 return[{kind:'buySign',x0:bp[0]-ctx.signWidth()/2-8,x1:bp[0]+ctx.signWidth()/2+8,
   y0:bp[1]+14,y1:bp[1]+76},
  {kind:'nameSign',x0:np[0]-ctx.nameSignWidth()/2-8,x1:np[0]+ctx.nameSignWidth()/2+8,
   y0:np[1]-54,y1:np[1]+32}]};
ctx.inSignRect = function inSignRect(cfg?: any,x?: any,y?: any){
 const hw=27*(cfg.scale||1),bh=48*(cfg.scale||1);
 return ctx.animalSignRects().some((r?: any)=>x>r.x0-hw&&x<r.x1+hw&&y>r.y0&&y-bh<r.y1)};
ctx.pushOutOfSigns = function pushOutOfSigns(cfg?: any,x?: any,y?: any){
 const hw=27*(cfg.scale||1),bh=48*(cfg.scale||1);
 for(const r of ctx.animalSignRects()){
  if(x<=r.x0-hw||x>=r.x1+hw||y<=r.y0||y-bh>=r.y1)continue;
  // Nearest clear spot: beside the board, or fully below it. Never up
  // onto the plots behind the sign.
  const opts: any=[[r.x0-hw,y],[r.x1+hw,y],[x,r.y1+bh]];
  opts.sort((a?: any,b2?: any)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b2[0]-x,b2[1]-y));
  x=opts[0][0];y=opts[0][1]}
 return[x,y]};
ctx.resolveAnimalPos = function resolveAnimalPos(cfg?: any,pos?: any,b?: any,decor?: any){
 const frx=18*(cfg.scale||1),fry=6.5*(cfg.scale||1);
 let{x,y}=pos;
 const obs=ctx.animalObstacles(b,decor).slice();
 if(ctx.boy)obs.push({x:ctx.boy.x,y:ctx.boy.y,rx:20,ry:8,kind:'boy'});
 for(let pass=0;pass<4;pass++){
  let moved=false;
  for(const o of obs){
   if(cfg.kind==='frog'&&o.kind==='water')continue; // frog lives at pond edge
   const rx=o.rx+frx,ry=o.ry+fry,dx=x-o.x,dy=y-o.y;
   const d=(dx/rx)*(dx/rx)+(dy/ry)*(dy/ry);
   if(d<1){
    if(d<1e-6){y=o.y+ry;moved=true;continue}
    const k=1/Math.sqrt(d);
    x=o.x+dx*k;y=o.y+dy*k;moved=true}}
  const[px,py]=ctx.pushOutOfSigns(cfg,x,y);
  if(px!==x||py!==y){x=px;y=py;moved=true}
  if(!moved)break}
 // Dense plot ellipses can oscillate; escape outward from garden centre
 // until fully clear (guaranteed clear spot, still on grass).
 const cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2;
 for(let guard=0;guard<160;guard++){
  [x,y]=ctx.pushOutOfSigns(cfg,x,y);
  const hit=obs.find((o?: any)=>{if(cfg.kind==='frog'&&o.kind==='water')return false;
   const rx=o.rx+frx,ry=o.ry+fry,dx=x-o.x,dy=y-o.y;
   return (dx/rx)*(dx/rx)+(dy/ry)*(dy/ry)<1})||ctx.inSignRect(cfg,x,y);
  if(!hit)break;
  let dx=x-cx,dy=(y-cy)*1.6;const m=Math.hypot(dx,dy)||1;
  if(m<8){dx=0;dy=1}
  x+=dx/m*11;y+=dy/m*7}
 if(cfg.kind==='deer')y=Math.min(y,b.minY-78); // deer stays at the back
 return{x,y}};
ctx.animalPosAt = function animalPosAt(cfg?: any,t?: any,b?: any,pondDecor?: any,decor?: any){
 if(cfg.kind==='dog'){
  const follow=Math.floor(Date.now()/18000)%2===0&&typeof ctx.boy!=='undefined'&&ctx.boy;
  const base=follow?{x:ctx.boy.x-54,y:ctx.boy.y+26}
   :{x:(b.minX+b.maxX)/2+Math.cos(t*Math.PI*2)*90,
     y:b.maxY+64+Math.sin(t*Math.PI*2)*18};
  return ctx.resolveAnimalPos(cfg,base,b,decor)}
 const att=ctx.animalAttraction(cfg);
 const anchor=(att.state==='staying'&&att.anchor)?att.anchor:
  (att.state==='leaving'&&cfg._rt&&cfg._rt.lastAnchor)?cfg._rt.lastAnchor:null;
 if(anchor&&cfg.kind!=='frog'&&cfg.kind!=='deer'){const a=t*Math.PI*2*3,r=cfg.kind==='deer'?70:52;
  return ctx.resolveAnimalPos(cfg,{x:anchor.x+Math.cos(a)*r,y:anchor.y+Math.sin(a)*r*.38},b,decor)}
 if(cfg.kind==='frog'&&pondDecor){const a=t*Math.PI*2;
  return ctx.resolveAnimalPos(cfg,{x:pondDecor[1]+Math.cos(a)*74,y:pondDecor[2]+22+Math.sin(a)*20},b,decor)}
 if(cfg.kind==='deer'){const k=.5-.5*Math.cos(t*Math.PI*2);
  return ctx.resolveAnimalPos(cfg,{x:b.minX-40+k*(b.maxX-b.minX+80),y:b.minY-cfg.pad},b,decor)}
 // perimeter path around the plots, on grass only
 const x0=b.minX-cfg.pad,x1=b.maxX+cfg.pad,y0=b.minY-cfg.pad*.62,y1=b.maxY+cfg.pad*.72;
 const w=x1-x0,h=y1-y0,per=2*(w+h);let d=((t%1)+1)%1*per;
 let p: any;
 if(d<w)p={x:x0+d,y:y0};
 else if(d<w+h)p={x:x1,y:y0+(d-w)};
 else if(d<2*w+h)p={x:x1-(d-w-h),y:y1};
 else p={x:x0,y:y1-(d-2*w-h)};
 return ctx.resolveAnimalPos(cfg,p,b,decor)};
ctx.animalSpot = function animalSpot(cfg?: any,now?: any,b?: any,pondDecor?: any,decor?: any){
 // state cycle: walk / sniff / idle / sleep, offset per animal.
 // Path time only advances while walking, so sniff/idle/sleep stay put and
 // retain last facing; walking faces travel velocity (universal rule).
 const cyc=Math.floor(now/6500+cfg.phase*17)%4;
 const state=ctx.reduced?'idle':['walk','sniff','idle','sleep'][cyc];
 const rt=cfg._rt||(cfg._rt={t:cfg.phase,last:now,face:1,dirX:1,dirY:0});
 const dt=Math.max(0,Math.min(250,now-rt.last));rt.last=now;
 let vx=0,vy=0;
 if(state==='walk'&&!ctx.reduced){
  rt.t=(rt.t+dt/cfg.speed)%1;
  const e=.0015,p1=ctx.animalPosAt(cfg,rt.t+e,b,pondDecor,decor),p0=ctx.animalPosAt(cfg,rt.t-e,b,pondDecor,decor);
  vx=p1.x-p0.x;vy=p1.y-p0.y;
  applyFacing(rt,vx,vy,Math.hypot(vx,vy)*.18)}
 const target=ctx.animalPosAt(cfg,rt.t,b,pondDecor,decor);
 if(!rt.smooth)rt.smooth={x:target.x,y:target.y};
 rt.vx=rt.vx||0;rt.vy=rt.vy||0;
 {const dx=target.x-rt.smooth.x,dy=target.y-rt.smooth.y,d=Math.hypot(dx,dy);
  const top=(GAIT[cfg.kind]||GAIT.cat).top;
  // dog follow lag: lower accel when following boy, trails then catches up
  const accel=(cfg.kind==='dog'?300:420)*dt/1000;
  const want=state==='walk'?top*Math.min(1,d/70+.15):0;
  const dvx=d>1?dx/d*want:0,dvy=d>1?dy/d*want:0;
  const ddx=dvx-rt.vx,ddy=dvy-rt.vy,dd=Math.hypot(ddx,ddy);
  if(dd>accel){rt.vx+=ddx/dd*accel;rt.vy+=ddy/dd*accel}else{rt.vx=dvx;rt.vy=dvy}
  rt.smooth.x+=rt.vx*dt/1000;rt.smooth.y+=rt.vy*dt/1000;
  rt.speed=Math.hypot(rt.vx,rt.vy);rt.gait=(rt.gait||0)+rt.speed*dt/1000*(GAIT[cfg.kind]||GAIT.cat).cadence;
  if(rt.speed>14)applyFacing(rt,rt.vx,rt.vy,rt.speed*.14);
  vx=rt.vx;vy=rt.vy}
 const pos=ctx.resolveAnimalPos(cfg,rt.smooth,b,decor);let{x,y}=pos;
 rt.smooth={x,y};
 return{x,y,face:rt.face,dirX:rt.dirX,dirY:rt.dirY,vx,vy,state,speed:rt.speed||0,gait:rt.gait||0}};
}

export function initAnimalController(ctx: BloomContext): BloomModule {
ctx.migrateAnimalFriends();
ctx._obsCache = {sig:'',list:[]};
  return { destroy: () => ctx.destroyListeners("characters/animalController") };
}
