// Boy navigation, tools, visit queue, movement update.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: any = cellCentre__raw;
import { SPRITE_FACING as SPRITE_FACING__raw, applyFacing as applyFacing__raw, facingScaleX as facingScaleX__raw } from "./";
const SPRITE_FACING: any = SPRITE_FACING__raw;
const applyFacing: any = applyFacing__raw;
const facingScaleX: any = facingScaleX__raw;
import { cellType as cellType__raw } from "../state/land";
const cellType: any = cellType__raw;
import { createBoyView as createBoyView__raw } from "./components/Boy";
const createBoyView: any = createBoyView__raw;

export function registerBoyController(ctx: BloomContext): void {
ctx.boyHome = function boyHome(){const b=ctx.gardenBounds();return{x:b.minX-34,y:b.minY+96}};
ctx.ensureBoy = function ensureBoy(){if(!ctx.pixiReady)return;
 if(!ctx.boy){const h=ctx.boyHome();ctx.boy={x:h.x,y:h.y,face:1,dirX:1,dirY:0,queue:[],task:null,path:[],action:0,actionKind:null,phase:0,visited:[]}}
 if(!ctx.boyView){ctx.boyView=createBoyView(ctx.spriteMaker);ctx.boyCont=ctx.boyView.view;
  ctx.boySprite=ctx.boyView.sprite;ctx.boyShadow=ctx.boyView.shadow;ctx.boyTool=ctx.boyView.tool}
 if(ctx.boyCont.parent!==ctx.L.entities)ctx.L.entities.addChild(ctx.boyCont);
 ctx.boyCont.position.set(ctx.boy.x,ctx.boy.y);ctx.boyCont.zIndex=ctx.boy.y+34};
ctx.pointInCell = function pointInCell(x?: any,y?: any,cell?: any,pad?: any){const c=cellCentre(cell);
 return Math.abs(x-c[0])/(48+(pad||0))+Math.abs(y-c[1])/(24+(pad||0)/2)<1};
ctx.boyStandPoint = function boyStandPoint(cell?: any){const c=cellCentre(cell);
 const offs: any=[[-74,12],[74,12],[-52,42],[52,42],[0,54],[-78,-6],[78,-6]];
 let best: any=null,bs=1e18;
 for(const[ox,oy]of offs){const x=c[0]+ox,y=c[1]+oy;let score=Math.hypot(x-ctx.boy.x,y-ctx.boy.y);
  for(const o of ctx.S.cells){if(o!==cell&&ctx.pointInCell(x,y,o,8))score+=420;
   if((cellType(o)==='pond'||cellType(o)==='paddy')&&ctx.pointInCell(x,y,o,26))score+=900}
  for(const[name,dx,dy,w]of ctx.decorList()){
   if(['sakura_tree','torii','bamboo','pond','paddy','lantern'].includes(name)&&
      Math.hypot(x-dx,y-dy)<w*.48)score+=520}
  const f=ctx.frontierPos();if(Math.abs(x-f[0])<ctx.signWidth()/2+44&&y>f[1]+6&&y<f[1]+120)score+=900;
  const np=ctx.nameSignPos();if(Math.abs(x-np[0])<ctx.nameSignWidth()/2+40&&y>np[1]-70&&y<np[1]+52)score+=900;
  for(const o of ctx.S.cells){if(o!==cell&&o.crop){const oc=cellCentre(o);
   if(Math.hypot(x-oc[0],y-(oc[1]-14))<44)score+=380}}
  if(score<bs){bs=score;best={x,y}}}
 return best};
ctx.segHitsRect = function segHitsRect(a?: any,b?: any,r?: any){for(let i=1;i<16;i++){const t=i/16,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
  if(x>r.x0&&x<r.x1&&y>r.y0&&y<r.y1)return true}return false};
ctx.boyRoute = function boyRoute(from?: any,to?: any){const b=ctx.gardenBounds();
 const rect: any={x0:b.minX-8,x1:b.maxX+8,y0:b.minY-8,y1:b.maxY+8};
 const inside=(p?: any)=>p.x>rect.x0&&p.x<rect.x1&&p.y>rect.y0&&p.y<rect.y1;
 let pts: any=[];
 // Walk around the bed (front corners) instead of through the crops.
 if(!inside(from)&&ctx.segHitsRect(from,to,rect)){
  const corners: any=[{x:rect.x0-34,y:rect.y1+42},{x:rect.x1+34,y:rect.y1+42},
                 {x:rect.x0-34,y:rect.y0-26},{x:rect.x1+34,y:rect.y0-26}];
  corners.sort((p?: any,q?: any)=>(Math.hypot(p.x-from.x,p.y-from.y)+Math.hypot(to.x-p.x,to.y-p.y))-
                      (Math.hypot(q.x-from.x,q.y-from.y)+Math.hypot(to.x-q.x,to.y-q.y)));
  pts.push(corners[0]);
  // If the chosen corner is at the back, come down the same side to the front.
  if(corners[0].y<rect.y0)pts.push({x:corners[0].x,y:rect.y1+42});
 }
 pts.push(to);
 // Detour around pond/paddy cells and landmarks if a leg clips them.
 const obstacles: any=[];
 ctx.S.cells.forEach((o?: any)=>{if(cellType(o)==='pond'||cellType(o)==='paddy'){
  const c=cellCentre(o);obstacles.push({x:c[0],y:c[1],r:58})}});
 ctx.decorList().forEach(([name,x,y,w]: any)=>{
  if(['sakura_tree','torii','bamboo','pond','paddy'].includes(name))
   obstacles.push({x,y:y-8,r:Math.max(34,w*.42)})});
 {const np=ctx.nameSignPos();obstacles.push({x:np[0],y:np[1]-10,r:Math.max(54,ctx.nameSignWidth()/2)})}
 for(let guard=0;guard<4;guard++){let changed=false;const out: any=[];let prev=from;
  for(const pt of pts){let detour: any=null;
   for(const o of obstacles){
    // distance from obstacle centre to segment prev->pt
    const vx=pt.x-prev.x,vy=pt.y-prev.y,L2=vx*vx+vy*vy||1;
    let t=((o.x-prev.x)*vx+(o.y-prev.y)*vy)/L2;t=Math.max(0,Math.min(1,t));
    const cx=prev.x+vx*t,cy=prev.y+vy*t;
    if(Math.hypot(o.x-cx,o.y-cy)<o.r&&Math.hypot(pt.x-o.x,pt.y-o.y)>o.r*.7){
     const len=Math.sqrt(L2),nx=-vy/len,ny=vx/len;
     const d1: any={x:o.x+nx*(o.r+16),y:o.y+ny*(o.r+16)+14};
     const d2: any={x:o.x-nx*(o.r+16),y:o.y-ny*(o.r+16)+14};
     detour=(Math.hypot(d1.x-prev.x,d1.y-prev.y)+Math.hypot(pt.x-d1.x,pt.y-d1.y)<
             Math.hypot(d2.x-prev.x,d2.y-prev.y)+Math.hypot(pt.x-d2.x,pt.y-d2.y))?d1:d2;
     break}}
   if(detour){out.push(detour);changed=true}
   out.push(pt);prev=pt}
  pts=out;if(!changed)break}
 return pts};
ctx.drawBoyTool = function drawBoyTool(kind?: any,cropKey?: any){if(!ctx.boyView)return;ctx.boyToolKind=kind;
 ctx.boyView.setTool(kind,ctx.boy?ctx.boy.face:1,cropKey)};
ctx.boyVisit = function boyVisit(cell?: any,kind?: any,cropKey?: any){if(!cell)return;ctx.ensureBoy();if(!ctx.boy)return;
 // Coalesce a long queue: keep order, but never let it grow unbounded.
 if(ctx.boy.queue.length>24)ctx.boy.queue.splice(0,ctx.boy.queue.length-24);
 ctx.boy.queue.push({col:cell.col,row:cell.row,kind,crop:cropKey||cell.crop||ctx.S.currentSeed});ctx.boyStartNext();ctx.updateBoy(0)};
ctx.boyStartNext = function boyStartNext(){if(!ctx.boy||ctx.boy.task||!ctx.boy.queue.length)return;
 const t=ctx.boy.queue.shift();ctx.boy.task=t;
 const cell=ctx.S.cells.find((c?: any)=>c.col===t.col&&c.row===t.row)||{col:t.col,row:t.row};
 const stand=ctx.boyStandPoint(cell);t.stand=stand;t.centre=cellCentre(cell);
 const dist=Math.hypot(stand.x-ctx.boy.x,stand.y-ctx.boy.y);
 if(ctx.reduced||ctx.S.cam.z<.32){ctx.boy.x=stand.x;ctx.boy.y=stand.y;ctx.boy.path=[]}
 else{if(dist>300){const a=Math.atan2(ctx.boy.y-stand.y,ctx.boy.x-stand.x);
   ctx.boy.x=stand.x+Math.cos(a)*150;ctx.boy.y=stand.y+Math.sin(a)*90}
  ctx.boy.path=ctx.boyRoute({x:ctx.boy.x,y:ctx.boy.y},stand)}
 ctx.boy.action=0;ctx.boy.actionKind=null};
ctx.boyDoAction = function boyDoAction(){const t=ctx.boy.task;if(!t)return;
 ctx.boy.actionKind=t.kind;ctx.boy.action=t.kind==='harvest'?950:620;
 const adx=t.centre[0]-ctx.boy.x,ady=t.centre[1]-ctx.boy.y;
 applyFacing(ctx.boy,adx,ady,Math.max(6,Math.abs(ady)*.18));
 ctx.drawBoyTool(t.kind,t.crop);
 if(t.kind==='harvest')ctx.burst(t.centre[0],t.centre[1]-20,0xf4a9c0,6,false);
 else if(t.kind==='water')ctx.burst(t.centre[0],t.centre[1]-10,0x7ec8e3,10,false);
 else{ctx.burst(t.centre[0],t.centre[1]-8,0xe9b842,7,false); // seeds sown
      ctx.burst(t.centre[0],t.centre[1]-16,0xa9b75e,4,false)}
 ctx.boy.visited.push(t.kind+':'+t.col+','+t.row);if(ctx.boy.visited.length>60)ctx.boy.visited.shift()};
ctx.updateBoy = function updateBoy(dtMs?: any){if(!ctx.pixiReady)return;ctx.ensureBoy();if(!ctx.boy||!ctx.boyCont)return;
 const dt=Math.min(120,dtMs||16)/1000;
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
   ctx.boy.phase+=spd*dt*.052}} // gait cadence syncs to speed
 else{ctx.boy.vx*=.82;ctx.boy.vy*=.82;ctx.boy.speed=Math.hypot(ctx.boy.vx,ctx.boy.vy);
  if(ctx.boy.speed>24){ctx.boy.x+=ctx.boy.vx*dt;ctx.boy.y+=ctx.boy.vy*dt;moving=true;ctx.boy.phase+=ctx.boy.speed*dt*.052}
  else if(ctx.boy.task&&!ctx.boy.actionKind)ctx.boyDoAction()}
 if(ctx.boy.action>0){ctx.boy.action-=dtMs;
  if(ctx.boy.action<=0){ctx.boy.task=null;ctx.boy.actionKind=null;ctx.drawBoyTool(ctx.boyMode==='sow'?'plant':ctx.boyMode,ctx.S.currentSeed);ctx.boyStartNext()}}
 // Walk bob + sway; plant/water leans in with the can, harvest bends to pick.
 const idle=!moving&&!ctx.boy.actionKind&&!ctx.reduced;
 const bob=moving&&!ctx.reduced?Math.abs(Math.sin(ctx.boy.phase))*(2.4+Math.min(3,(ctx.boy.speed||0)/320)):(idle?Math.sin(Date.now()/1100)*.8:0);
 let tilt=moving&&!ctx.reduced?Math.sin(ctx.boy.phase)*.06+(ctx.boy.vx||0)*.00012:(idle?Math.sin(Date.now()/1600)*.015:0),squash=idle?1+Math.sin(Date.now()/1100)*.012:1,lean=moving?Math.min(4,(ctx.boy.speed||0)*.006):0;
 if(ctx.boy.actionKind==='harvest'){const k=Math.sin(Math.min(1,(950-ctx.boy.action)/950)*Math.PI);
  squash=1-.16*k;tilt+=ctx.boy.face*.20*k;lean=5*k}
 else if(ctx.boy.actionKind){const k=Math.sin(Math.min(1,(620-ctx.boy.action)/620)*Math.PI);
  squash=1-.07*k;tilt+=ctx.boy.face*.13*k;lean=7*k}
 const leanX=lean*(ctx.boy.dirX||ctx.boy.face),leanY=lean*(ctx.boy.dirY||0)*.6;
 ctx.boyCont.position.set(ctx.boy.x+leanX,ctx.boy.y-bob+leanY);
 ctx.boyCont.zIndex=ctx.boy.y+34;
 ctx.boySprite.scale.x=Math.abs(ctx.boySprite.scale.x)*facingScaleX(ctx.boy.face,SPRITE_FACING.gardener);
 ctx.boySprite.scale.y=Math.abs(ctx.boySprite.scale.x)*squash;
 ctx.boySprite.rotation=tilt;
 ctx.boyShadow.scale.set(1-bob*.025,1-bob*.04);
 if(ctx.boyTool){ // tool weight: rotation lags velocity, settles after stop
  ctx.boy.toolLag=(ctx.boy.toolLag||0)+(((ctx.boy.vx||0)*-.00035)-(ctx.boy.toolLag||0))*.12;
  if(!ctx.boy.actionKind)ctx.boyTool.rotation=ctx.boy.toolLag+Math.sin(ctx.boy.phase)*.05}
 if(ctx.boyTool&&ctx.boy.actionKind){const total=ctx.boy.actionKind==='harvest'?950:620;
  const k=1-Math.max(0,ctx.boy.action)/total;
  ctx.boyTool.rotation=ctx.boy.actionKind==='plant'?Math.sin(k*Math.PI*6)*.28*ctx.boy.face:0;
  ctx.boyTool.y=ctx.boy.actionKind==='plant'?-Math.abs(Math.sin(k*Math.PI*6))*3:0;
  const fly=ctx.boyTool.getChildByName&&ctx.boyTool.getChildByName('flyCrop');
  if(fly&&ctx.boy.task){const sx=ctx.boy.task.centre[0]-ctx.boy.x,sy=ctx.boy.task.centre[1]-24-ctx.boy.y;
   const ex=ctx.boy.face*18,ey=-26,arc=Math.sin(k*Math.PI)*40;
   fly.position.set(sx+(ex-sx)*k,sy+(ey-sy)*k-arc);
   fly.scale.set(Math.abs(fly.scale.x)*(1-k*.35),Math.abs(fly.scale.x)*(1-k*.35))}}};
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
  return { destroy: () => ctx.destroyListeners("characters/boyController") };
}
