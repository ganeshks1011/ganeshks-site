// Boy navigation, tools, visit queue, movement update.
import type { BloomContext, BloomModule, WorldPoint } from "../app/index";
import { cellCentre } from "../geometry";
import type { CellCoord } from "../geometry";
import { applyFacing } from "./facing";
import { cellType } from "../state/index";
import { createBoyView } from "./components/Boy";
import {
  BOY_ACTION_TIMING, BoyActionTimeline, CELEBRATE_MS, directionFromVector,
  enqueueBoyVisit, toolPoseAt,
} from "./boyAction";
import type {
  BoyActionKind, BoyPose, BoyVisitOptions, BoyVisitTask,
} from "./boyAction";

/** Idle this long with no task, the boy dozes (PR-035/036). */
export const BOY_SLEEP_AFTER_MS = 25000;

export function registerBoyController(ctx: BloomContext): void {
// Home spot at the left tip of the plots. Early gardens tuck him
// to minX+10 so the whole boy (hat included) stays on screen at
// the hero-pass-2 portrait zoom; larger gardens keep minX-14.
ctx.boyHome = function boyHome(){const b=ctx.gardenBounds();
 // Portrait early: tucked to minX+21 so the hat keeps >=8px
 // from the left edge at the 90% garden-width cap
 // (b20270101-1); landscape early keeps minX+10.
 const portraitEarly=ctx.VH>ctx.VW&&ctx.S.cells.length<=18;
 // Landscape early (b20270101-11): home shifts right so the
 // dog following at boy-54 stays on screen at the ~66% zoom
 // instead of clipping the left edge.
 const landscapeEarly=ctx.VH<=500&&ctx.VW>ctx.VH
  &&ctx.S.cells.length<=18;
 return{x:b.minX+(portraitEarly?21:landscapeEarly?32
   :ctx.S.cells.length<=18?10:-14),
  y:b.minY+96}};
ctx.ensureBoy = function ensureBoy(){if(!ctx.pixiReady)return;
 if(!ctx.boy){const h=ctx.boyHome();ctx.boy={x:h.x,y:h.y,face:1,dirX:1,dirY:0,direction:'east',queue:[],task:null,path:[],action:0,actionKind:null,actionElapsed:0,timeline:null,phase:0,visited:[],idleMs:0,celebrateMs:-1,pendingCelebrate:false,pose:'idle'}}
 if(!ctx.boyView){ctx.boyView=createBoyView(ctx.spriteMaker);ctx.boyCont=ctx.boyView.view;
  ctx.boySprite=ctx.boyView.sprite;ctx.boyShadow=ctx.boyView.shadow;ctx.boyTool=ctx.boyView.tool}
 if(ctx.boyCont!.parent!==ctx.L.entities)ctx.L.entities.addChild(ctx.boyCont!);
 ctx.boyCont!.position.set(ctx.boy.x,ctx.boy.y);ctx.boyCont!.zIndex=ctx.boy.y+34};
ctx.pointInCell = function pointInCell(x: number,y: number,cell: CellCoord,pad?: number){const c=cellCentre(cell);
 return Math.abs(x-c[0])/(48+(pad||0))+Math.abs(y-c[1])/(24+(pad||0)/2)<1};
ctx.boyStandPoint = function boyStandPoint(cell: CellCoord){const c=cellCentre(cell);
 const offs: [number, number][]=[[-74,12],[74,12],[-52,42],[52,42],[0,54],[-78,-6],[78,-6]];
 let best: WorldPoint | null=null,bs=1e18,fallback: WorldPoint | null=null,fs=1e18;
 for(const[ox,oy]of offs){const x=c[0]+ox,y=c[1]+oy;let score=Math.hypot(x-ctx.boy!.x,y-ctx.boy!.y);
  // Hard reject: never stand inside another plot, pond/paddy,
  // landmark decor or a sign rect when any candidate is clear.
  let blocked=false;
  for(const o of ctx.S.cells){if(o!==cell&&ctx.pointInCell(x,y,o,8)){score+=420;blocked=true}
   if((cellType(o)==='pond'||cellType(o)==='paddy')&&ctx.pointInCell(x,y,o,26)){score+=900;blocked=true}}
  for(const[name,dx,dy,w]of ctx.decorList()){
   if(['sakura_tree','torii','bamboo','pond','paddy','lantern'].includes(name)&&
      Math.hypot(x-dx,y-dy)<w*.48){score+=520;blocked=true}}
  const f=ctx.frontierPos();if(Math.abs(x-f[0])<ctx.signWidth()/2+44&&y>f[1]+6&&y<f[1]+120){score+=900;blocked=true}
  const np=ctx.nameSignPos();if(Math.abs(x-np[0])<ctx.nameSignWidth()/2+40&&y>np[1]-70&&y<np[1]+52){score+=900;blocked=true}
  for(const o of ctx.S.cells){if(o!==cell&&o.crop){const oc=cellCentre(o);
   if(Math.hypot(x-oc[0],y-(oc[1]-14))<44)score+=380}}
  if(score<fs){fs=score;fallback={x,y}}
  if(!blocked&&score<bs){bs=score;best={x,y}}}
 return (best||fallback) as WorldPoint};
ctx.segHitsRect = function segHitsRect(a: WorldPoint,b: WorldPoint,r: {x0: number;x1: number;y0: number;y1: number}){for(let i=1;i<16;i++){const t=i/16,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
  if(x>r.x0&&x<r.x1&&y>r.y0&&y<r.y1)return true}return false};
ctx.boyRoute = function boyRoute(from: WorldPoint,to: WorldPoint){const b=ctx.gardenBounds();
 const rect={x0:b.minX-8,x1:b.maxX+8,y0:b.minY-8,y1:b.maxY+8};
 const inside=(p: WorldPoint)=>p.x>rect.x0&&p.x<rect.x1&&p.y>rect.y0&&p.y<rect.y1;
 let pts: WorldPoint[]=[];
 // Walk around the bed (front corners) instead of through the crops.
 if(!inside(from)&&ctx.segHitsRect(from,to,rect)){
  const corners: WorldPoint[]=[{x:rect.x0-34,y:rect.y1+42},{x:rect.x1+34,y:rect.y1+42},
                 {x:rect.x0-34,y:rect.y0-26},{x:rect.x1+34,y:rect.y0-26}];
  corners.sort((p,q)=>(Math.hypot(p.x-from.x,p.y-from.y)+Math.hypot(to.x-p.x,to.y-p.y))-
                      (Math.hypot(q.x-from.x,q.y-from.y)+Math.hypot(to.x-q.x,to.y-q.y)));
  pts.push(corners[0]);
  // If the chosen corner is at the back, come down the same side to the front.
  if(corners[0].y<rect.y0)pts.push({x:corners[0].x,y:rect.y1+42});
 }
 pts.push(to);
 // Detour around pond/paddy cells and landmarks if a leg clips them.
 const obstacles: {x: number;y: number;r: number}[]=[];
 ctx.S.cells.forEach((o)=>{if(cellType(o)==='pond'||cellType(o)==='paddy'){
  const c=cellCentre(o);obstacles.push({x:c[0],y:c[1],r:58})}});
 ctx.decorList().forEach(([name,x,y,w])=>{
  if(['sakura_tree','torii','bamboo','pond','paddy'].includes(name))
   obstacles.push({x,y:y-8,r:Math.max(34,w*.42)})});
 {const np=ctx.nameSignPos();
  // Early sign sits closer to the bed; a half-width obstacle
  // circle would swallow front-row stand points and loop the boy.
  const signR=ctx.S.cells.length<=18?54:Math.max(54,ctx.nameSignWidth()/2);
  obstacles.push({x:np[0],y:np[1]-10,r:signR})}
 for(let guard=0;guard<4;guard++){let changed=false;const out: WorldPoint[]=[];let prev=from;
  for(const pt of pts){let detour: WorldPoint | null=null;
   for(const o of obstacles){
    // distance from obstacle centre to segment prev->pt
    const vx=pt.x-prev.x,vy=pt.y-prev.y,L2=vx*vx+vy*vy||1;
    let t=((o.x-prev.x)*vx+(o.y-prev.y)*vy)/L2;t=Math.max(0,Math.min(1,t));
    const cx=prev.x+vx*t,cy=prev.y+vy*t;
    if(Math.hypot(o.x-cx,o.y-cy)<o.r&&Math.hypot(pt.x-o.x,pt.y-o.y)>o.r*.7){
     const len=Math.sqrt(L2),nx=-vy/len,ny=vx/len;
     const d1: WorldPoint={x:o.x+nx*(o.r+16),y:o.y+ny*(o.r+16)+14};
     const d2: WorldPoint={x:o.x-nx*(o.r+16),y:o.y-ny*(o.r+16)+14};
     detour=(Math.hypot(d1.x-prev.x,d1.y-prev.y)+Math.hypot(pt.x-d1.x,pt.y-d1.y)<
             Math.hypot(d2.x-prev.x,d2.y-prev.y)+Math.hypot(pt.x-d2.x,pt.y-d2.y))?d1:d2;
     break}}
   if(detour){out.push(detour);changed=true}
   out.push(pt);prev=pt}
  pts=out;if(!changed)break}
 return pts};
ctx.drawBoyTool = function drawBoyTool(kind: BoyActionKind | null,cropKey?: string | null){if(!ctx.boyView)return;
 // Tools appear only for their action (PR-036): idle/walk/celebrate/
 // sleep show no packet, stream or basket, whatever mode is armed.
 const acting=ctx.boy&&ctx.boy.actionKind;
 const shown=kind&&acting===kind?kind:null;
 ctx.boyToolKind=shown;
 ctx.boyView.setTool(shown,ctx.boy?ctx.boy.face:1,cropKey as string | undefined)};
ctx.boyCelebrate = function boyCelebrate(){ctx.ensureBoy();if(!ctx.boy)return;
 if(ctx.boy.task||ctx.boy.queue.length)ctx.boy.pendingCelebrate=true;
 else{ctx.boy.celebrateMs=0;ctx.boy.idleMs=0}};
ctx.boyVisit = function boyVisit(cell: (CellCoord & {crop?: string | null}) | null | undefined,kind: BoyActionKind,cropKey?: string | null,options?: BoyVisitOptions){
 if(!cell)return{queued:0,coalesced:false,dropped:0};
 ctx.ensureBoy();if(!ctx.boy)return{queued:0,coalesced:false,dropped:0};
 ctx.boy.idleMs=0;ctx.boy.celebrateMs=-1; // a tap wakes / interrupts
 const task: BoyVisitTask={col:cell.col,row:cell.row,kind,
  crop:(cropKey||cell.crop||ctx.S.currentSeed) as string | null,...options};
 const result=enqueueBoyVisit(ctx.boy.queue,ctx.boy.task,task);
 ctx.boy.queue=result.queue;
 for(const dropped of result.dropped)dropped.onDrop?.('queue-full');
 result.coalescedTask?.onDrop?.('coalesced');
 ctx.boyStartNext();ctx.updateBoy(0);
 return{queued:ctx.boy.queue.length+(ctx.boy.task?1:0),
  coalesced:result.coalesced,dropped:result.dropped.length}};
ctx.boyStartNext = function boyStartNext(){if(!ctx.boy||ctx.boy.task||!ctx.boy.queue.length)return;
 const t=ctx.boy.queue.shift()!;
 const cell=ctx.S.cells.find((c)=>c.col===t.col&&c.row===t.row);
 // A cell deleted en route drops silently: no walk, tool or burst
 // on empty coordinates (PR-030). Point targets (dig spot on
 // grass, PR-182) carry their own centre + stand point instead.
 if(!cell&&!t.target){t.onDrop?.('invalid');ctx.boyStartNext();return}
 ctx.boy.task=t;
 const stand=t.stand??ctx.boyStandPoint(cell as CellCoord);t.stand=stand;
 t.centre=t.target?[t.target.x,t.target.y]:cellCentre(cell as {col:number;row:number});
 const dist=Math.hypot(stand.x-ctx.boy.x,stand.y-ctx.boy.y);
 if(ctx.reduced||ctx.S.cam.z<.32){ctx.boy.x=stand.x;ctx.boy.y=stand.y;ctx.boy.path=[];
  // Snap still faces the target, never the previous plot.
  const c=t.centre!;applyFacing(ctx.boy,c[0]-stand.x,c[1]-stand.y,
   Math.max(6,Math.abs(c[1]-stand.y)*.18));
  ctx.boy.direction=directionFromVector(c[0]-stand.x,c[1]-stand.y,ctx.boy.direction)}
 else{if(dist>300){const a=Math.atan2(ctx.boy.y-stand.y,ctx.boy.x-stand.x);
   ctx.boy.x=stand.x+Math.cos(a)*150;ctx.boy.y=stand.y+Math.sin(a)*90}
  ctx.boy.path=ctx.boyRoute({x:ctx.boy.x,y:ctx.boy.y},stand)}
 ctx.boy.action=0;ctx.boy.actionKind=null;ctx.boy.actionElapsed=0;ctx.boy.timeline=null};
ctx.boyContact = function boyContact(){const t=ctx.boy!.task;if(!t)return;
 if(t.validate&&!t.validate()){ctx.boy!.task=null;ctx.boy!.actionKind=null;
  ctx.boy!.action=0;ctx.boy!.timeline=null;ctx.drawBoyTool(null);
  t.onDrop?.('invalid');ctx.boyStartNext();return}
 // State change lands here, at tool contact (PR-072), with the burst.
 if(t.kind==='dig')ctx.burst(t.centre![0],t.centre![1]-6,0x9c7448,8,false);
 else if(t.kind==='harvest')ctx.burst(t.centre![0],t.centre![1]-20,0xf4a9c0,6,false);
 else if(t.kind==='water')ctx.burst(t.centre![0],t.centre![1]-10,0x7ec8e3,10,false);
 else{ctx.burst(t.centre![0],t.centre![1]-8,0xe9b842,7,false);
      ctx.burst(t.centre![0],t.centre![1]-16,0xa9b75e,4,false)}
 ctx.boy!.visited.push(t.kind+':'+t.col+','+t.row);
 if(ctx.boy!.visited.length>60)ctx.boy!.visited.shift();
 try{t.onContact?.()}catch(error){console.error('boy onContact failed',error)}};
ctx.boyDoAction = function boyDoAction(){const t=ctx.boy!.task;if(!t)return;
 if(t.validate&&!t.validate()){ctx.boy!.task=null;
  t.onDrop?.('invalid');ctx.boyStartNext();return}
 ctx.boy!.actionKind=t.kind;
 ctx.boy!.timeline=new BoyActionTimeline(t.kind);
 ctx.boy!.actionElapsed=0;
 ctx.boy!.action=BOY_ACTION_TIMING[t.kind as keyof typeof BOY_ACTION_TIMING].durationMs;
 const adx=t.centre![0]-ctx.boy!.x,ady=t.centre![1]-ctx.boy!.y;
 applyFacing(ctx.boy!,adx,ady,Math.max(6,Math.abs(ady)*.18));
 ctx.boy!.direction=directionFromVector(adx,ady,ctx.boy!.direction);
 ctx.boy!.flyK=0;
 ctx.drawBoyTool(t.kind,t.crop);
 ctx.boyView?.setActionProgress(0)};
ctx.updateBoy = function updateBoy(dtMs?: number){if(!ctx.pixiReady)return;ctx.ensureBoy();if(!ctx.boy||!ctx.boyCont)return;
 const dt=Math.max(0,Math.min(120,dtMs==null?16:dtMs))/1000;
 if(!ctx.boy.task)ctx.boyStartNext();
 let moving=false;
 ctx.boy.vx=ctx.boy.vx||0;ctx.boy.vy=ctx.boy.vy||0;
 if(ctx.boy.task&&ctx.boy.path.length){const target=ctx.boy.path[0];
  const dx=target.x-ctx.boy.x,dy=target.y-ctx.boy.y,dist=Math.hypot(dx,dy);
  const queued=ctx.boy.queue.length;
  const legBudget=queued>5?.30:queued>2?.42:.58;
  const maxSpeed=Math.max(420,Math.min(980,dist/legBudget))+queued*26;
  // arrive: ease off inside 90px so he decelerates into the plot, no sliding stop
  const want=dist>1?maxSpeed*Math.min(1,dist/90+.18):0;
  const dvx=dist>1?dx/dist*want:0,dvy=dist>1?dy/dist*want:0;
  // acceleration limit + turn anticipation: velocity chases desired, path curves
  const accel=2600*dt,ddx=dvx-ctx.boy.vx,ddy=dvy-ctx.boy.vy,dd=Math.hypot(ddx,ddy);
  if(dd>accel){ctx.boy.vx+=ddx/dd*accel;ctx.boy.vy+=ddy/dd*accel}
  else{ctx.boy.vx=dvx;ctx.boy.vy=dvy}
  ctx.boy.x+=ctx.boy.vx*dt;ctx.boy.y+=ctx.boy.vy*dt;
  const spd=Math.hypot(ctx.boy.vx,ctx.boy.vy);ctx.boy.speed=spd;
  if(dist<=7&&spd<260){ctx.boy.x=target.x;ctx.boy.y=target.y;ctx.boy.vx*=.35;ctx.boy.vy*=.35;ctx.boy.path.shift();
   if(!ctx.boy.path.length&&!ctx.boy.actionKind)ctx.boyDoAction()}
  else if(spd>24){moving=true;
   // face velocity, but anticipate the turn toward target when close
   const ax=ctx.boy.vx+(dist<70?dx*.9:0),ay=ctx.boy.vy+(dist<70?dy*.9:0);
   applyFacing(ctx.boy,ax,ay,Math.hypot(ax,ay)*.12);
   ctx.boy.direction=directionFromVector(ax,ay,ctx.boy.direction);
   ctx.boy.phase+=spd*dt*.052}} // gait cadence syncs to speed
 else{ctx.boy.vx*=.82;ctx.boy.vy*=.82;ctx.boy.speed=Math.hypot(ctx.boy.vx,ctx.boy.vy);
  if(ctx.boy.speed>24){ctx.boy.x+=ctx.boy.vx*dt;ctx.boy.y+=ctx.boy.vy*dt;moving=true;ctx.boy.phase+=ctx.boy.speed*dt*.052}
  else if(ctx.boy.task&&!ctx.boy.actionKind)ctx.boyDoAction()}
 // Acting beat: contact fires once at the PR-072 contact ms,
 // state change + burst there, never on tap or at action start.
 if(ctx.boy.timeline&&ctx.boy.actionKind){
  const actingTask=ctx.boy.task;
  // Wall-clock beat: a long frame fires contact once, then settles.
  const step=ctx.boy.timeline.advance(dt*1000);
  ctx.boy.actionElapsed=step.elapsedMs;
  ctx.boy.action=Math.max(0,ctx.boy.timeline.timing.durationMs-step.elapsedMs);
  ctx.boyView!.setActionProgress(step.elapsedMs);
  if(step.contact)ctx.boyContact();
  if(step.done&&ctx.boy.task===actingTask){const doneTask=ctx.boy.task;
   ctx.boy.task=null;ctx.boy.actionKind=null;ctx.boy.timeline=null;
   ctx.boy.action=0;ctx.drawBoyTool(null);
   try{doneTask!.onComplete?.()}catch(error){
    console.error('boy onComplete failed',error)}
   ctx.boyStartNext();
   if(!ctx.boy.task&&ctx.boy.pendingCelebrate){
    ctx.boy.pendingCelebrate=false;ctx.boy.celebrateMs=0}}}
 // Idle / celebrate / sleep state (PR-035/036).
 const nowMs=Date.now();
 if(moving||ctx.boy.task)ctx.boy.idleMs=0;
 else if(ctx.boy.celebrateMs<0)ctx.boy.idleMs+=dt*1000;
 if(ctx.boy.celebrateMs>=0){
  ctx.boy.celebrateMs+=dt*1000;
  if(ctx.boy.celebrateMs>=CELEBRATE_MS)ctx.boy.celebrateMs=-1}
 const pose: BoyPose=ctx.boy.actionKind?'acting'
  :ctx.boy.celebrateMs>=0?'celebrate'
  :!moving&&!ctx.boy.task&&ctx.boy.idleMs>=BOY_SLEEP_AFTER_MS?'sleep'
  :moving&&ctx.boy.direction==='north'?'walk-north'
  :moving&&ctx.boy.direction==='south'?'walk-south'
  :moving?'walk':'idle';
 ctx.boy.pose=pose;
 const poseElapsed=pose==='celebrate'?ctx.boy.celebrateMs
  :pose==='sleep'?ctx.boy.idleMs-BOY_SLEEP_AFTER_MS:nowMs;
 const frame=ctx.boyView!.updatePose(pose,poseElapsed,nowMs,!!ctx.reduced);
 // Bob: walk 4px (north 3px), idle breath +-1.5px/4400ms,
 // sleep breath +-1px/5650ms; reduced motion none (PR-036).
 const bob=ctx.reduced?0
  :moving?Math.abs(Math.sin(ctx.boy.phase))*(pose==='walk-north'?3:4)
  :pose==='sleep'?Math.sin(nowMs/5650*Math.PI*2)
  :pose==='idle'?Math.sin(nowMs/4400*Math.PI*2)*1.5:0;
 let tilt=moving&&!ctx.reduced
   ?Math.sin(ctx.boy.phase)*.06+(ctx.boy.vx||0)*.00012:0;
 let squash=frame.squash,lean=moving?Math.min(4,(ctx.boy.speed||0)*.006):0;
 if(ctx.boy.actionKind){
  const total=BOY_ACTION_TIMING[ctx.boy.actionKind as keyof typeof BOY_ACTION_TIMING].durationMs;
  const k=Math.sin(Math.min(1,ctx.boy.actionElapsed/total)*Math.PI);
  if(ctx.boy.actionKind==='harvest'){squash*=1-.16*k;tilt+=ctx.boy.face*.20*k;lean=5*k}
  else{squash*=1-.07*k;tilt+=ctx.boy.face*.13*k;lean=7*k}}
 tilt+=frame.tiltRad;
 const leanX=lean*(ctx.boy.dirX||ctx.boy.face),leanY=lean*(ctx.boy.dirY||0)*.6;
 ctx.boyCont.position.set(ctx.boy.x+leanX,ctx.boy.y-bob+leanY);
 // Landscape early boy 0.82x (b20270101-11) so he keeps his
 // pre-zoom screen height at the ~68.6%-width framing.
 const boyScale=ctx.VH<=500&&ctx.VW>ctx.VH
  &&ctx.S.cells.length<=18?.82:1;
 ctx.boyCont.scale.set(boyScale);
 ctx.boyCont.zIndex=ctx.boy.y+34;
 ctx.boyView!.setFace(ctx.boy.face);
 ctx.boySprite!.scale.y=Math.abs(ctx.boySprite!.scale.x)*squash;
 ctx.boySprite!.rotation=tilt;
 const shadowScale=(1-bob*.025)*(1-frame.hopPx/16*.2);
 ctx.boyShadow!.scale.set(shadowScale,shadowScale*(1-bob*.015));
 if(ctx.boy.actionKind==='harvest'&&ctx.boy.task){
  const fly=ctx.boyView!.getTool().flyCrop;
  if(fly){const k=toolPoseAt('harvest',ctx.boy.actionElapsed).flyT;
   const sx=ctx.boy.task.centre![0]-ctx.boy.x,sy=ctx.boy.task.centre![1]-24-ctx.boy.y;
   const ex=ctx.boy.face*12,ey=-24,arc=Math.sin(k*Math.PI)*40;
   fly.position.set(sx+(ex-sx)*k,sy+(ey-sy)*k-arc);
   const base=Math.abs(fly.scale.x)/(1-(ctx.boy.flyK||0)*.2);
   ctx.boy.flyK=k;
   fly.scale.set(base*(1-k*.2),base*(1-k*.2))}}};
}

export function initBoyController(ctx: BloomContext): BloomModule {
ctx.boy = null;
ctx.boyCont = null;
ctx.boySprite = null;
ctx.boyShadow = null;
ctx.boyTool = null;
ctx.boyToolKind = null;
ctx.bulkBoy = false;
ctx.boyView = null;
  return { destroy: () => {
    // Deferred mutations must not vanish with the controller.
    if (ctx.boy) {
      ctx.boy.task?.onDrop?.("destroyed");
      for (const queued of ctx.boy.queue ?? []) queued.onDrop?.("destroyed");
      ctx.boy.queue = []; ctx.boy.task = null; ctx.boy.timeline = null;
    }
    ctx.boyView?.destroy(); ctx.boyView = null;
    ctx.destroyListeners("characters/boyController"); } };
}
