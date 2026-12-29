// Bloom patch grid (a toy, no daily reward) + order/basket sheet.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { iconHTML as iconHTML__raw } from "../assets";
const iconHTML: typeof import("../assets").iconHTML = iconHTML__raw;
import { seeded as seeded__raw } from "../core/format";
const seeded: typeof import("../core/format").seeded = seeded__raw;
import { freshState as freshState__raw } from "../state/land";
const freshState: typeof import("../state/land").freshState = freshState__raw;
import { track as track__raw } from "../systems/analytics";
const track: typeof import("../systems/analytics").track = track__raw;

export function registerOrderDaily(ctx: BloomContext): void {
ctx.dailyBloom = function dailyBloom(i: number){if(ctx.dailyState[i])return;const q: number[]=[i];let n=0;
 while(q.length){const j=q.pop() as number;if(ctx.dailyState[j])continue;ctx.dailyState[j]=true;n++;
  const b=ctx.dailyGrid.children[j] as HTMLElement;setTimeout(()=>{b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="#f4a9c0" stroke="#964732" stroke-width="1.6"><ellipse cx="12" cy="6" rx="3.4" ry="4.4"/><ellipse cx="12" cy="18" rx="3.4" ry="4.4"/><ellipse cx="6" cy="12" rx="4.4" ry="3.4"/><ellipse cx="18" cy="12" rx="4.4" ry="3.4"/></g><circle cx="12" cy="12" r="3" fill="#e9b842" stroke="#964732" stroke-width="1.6"/></svg>';b.classList.add('bloomed');ctx.pluck(587+n*36)},ctx.reduced?0:n*70);
  const r=Math.floor(j/4),c=j%4;[[1,0],[-1,0],[0,1],[0,-1]].forEach((d: number[])=>{const nr=r+d[0],nc=c+d[1];
   if(nr>=0&&nr<3&&nc>=0&&nc<4&&seeded(j*7+nr*3+nc)>.35)q.push(nr*4+nc)})}
 if(ctx.dailyState.every(Boolean))setTimeout(()=>ctx.toast('Bloomed','flowers'),500)}; // garden toy only: no daily packet, no appointment (PR-018)
ctx.updateOrder = function updateOrder(){(document.getElementById('orderInfo') as HTMLElement).innerHTML=ctx.S.orderFilled
 ?'<span class="chip good">'+iconHTML('ichigo',20,true)+'Aiko: thanks</span>'
 :'<span class="chip">'+iconHTML('ichigo',20,true)+'Ichigo '+ctx.ripeIchigo().length+'/2</span>'+
  '<span class="chip">'+iconHTML('coin',20,true)+'52</span>'};
}

export function initOrderDaily(ctx: BloomContext): BloomModule {
ctx.dailyGrid = (document.getElementById('dailyGrid') as HTMLElement);
ctx.dailyState = new Array(12).fill(false);
for(let i=0;i<12;i++){const b=(document.createElement('button') as HTMLButtonElement);b.textContent='\u00b7';b.setAttribute('aria-label','Sleepy patch');b.onclick=()=>ctx.dailyBloom(i);ctx.dailyGrid.appendChild(b)}
(document.getElementById('shareBtn') as HTMLElement).onclick=()=>{const link=location.href.split('#')[0]+'#today';
 if(navigator.share)navigator.share({title:ctx.gardenName(),text:ctx.gardenName()+' today',url:link}).catch(()=>{});
 else if(navigator.clipboard)navigator.clipboard.writeText(link).then(()=>ctx.toast('Link copied','signpost')).catch(()=>ctx.toast('Copy failed','signpost'))};
(document.getElementById('fillBtn') as HTMLElement).onclick=()=>{if(ctx.S.orderFilled){ctx.toast('Already filled','basket');return}
 const r=ctx.ripeIchigo();if(r.length<2){ctx.toast('Ichigo '+r.length+'/2','ichigo');return}
 r.slice(0,2).forEach((c)=>ctx.harvestCell(c));ctx.S.coins+=52;ctx.S.ordersDone=(ctx.S.ordersDone||0)+1;ctx.S.orderFilled=false;
 ctx.coinPop(ctx.VW/2-30,ctx.VH*.55,'+52');ctx.burst(195,470,0xe9b842,10,true);ctx.toast('+52 \u00b7 Aiko happy','basket');ctx.pluck(1047);ctx.buzz(24);ctx.updateOrder();ctx.save();ctx.draw()};
(document.getElementById('backupBtn') as HTMLElement).onclick=async()=>{(document.getElementById('menuNote') as HTMLElement).textContent='';const hash=await ctx.encodeBackupHash();track('backup_link',{compressed:hash.startsWith('#b='),url_length:hash.length});ctx.shareText(ctx.gardenName(),'Restore '+ctx.gardenName(),ctx.shareLink(hash),'Garden link copied')};
if(false)(document.getElementById('backupBtn') as HTMLElement).onclick=()=>{const link=location.href.split('#')[0]+'#save='+btoa(unescape(encodeURIComponent(JSON.stringify(ctx.S))));
 if(navigator.clipboard)navigator.clipboard.writeText(link).then(()=>ctx.toast('Link copied','signpost'))};
ctx.resetArmed = false;
(document.getElementById('resetBtn') as HTMLElement).onclick=(e: MouseEvent)=>{
 if(!ctx.resetArmed){ctx.resetArmed=true;(e.target as HTMLElement).textContent='Erase this garden? Tap again';
  setTimeout(()=>{ctx.resetArmed=false;(e.target as HTMLElement).textContent='Start over'},4000);return}
 ctx.resetArmed=false;(e.target as HTMLElement).textContent='Start over';const keepName=ctx.gardenName();ctx.S=freshState();ctx.S.gardenName=keepName;ctx.armedSeed=null;ctx.pickerExpanded=false;
 ctx.save();ctx.syncGardenNameUI();ctx.closeSheets();ctx.frameGarden(false);ctx.syncCurrentSeed();ctx.syncArmed();ctx.draw();
 ctx.hint('Tap ripe crop');ctx.toast('Fresh garden','sakura_sprout')};
  return { destroy: () => ctx.destroyListeners("ui/orderDaily") };
}
