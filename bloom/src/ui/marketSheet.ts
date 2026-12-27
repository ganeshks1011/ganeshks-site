// Market offer sync + deal sheet, demand/sell value maths.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: any = cellCentre__raw;
import { iconHTML as iconHTML__raw } from "../assets";
const iconHTML: any = iconHTML__raw;
import { CROPS as CROPS__raw, displayName as displayName__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
const displayName: any = displayName__raw;
import { priceFor as priceFor__raw } from "../state/land";
const priceFor: any = priceFor__raw;
import { marketOfferAt as marketOfferAt__raw, marketLeft as marketLeft__raw, fmtMarketLeft as fmtMarketLeft__raw, seedCostFor as seedCostFor__raw, marketPremiumFor as marketPremiumFor__raw, sellPriceForCrop as sellPriceForCrop__raw } from "../systems/market";
const marketOfferAt: any = marketOfferAt__raw;
const marketLeft: any = marketLeft__raw;
const fmtMarketLeft: any = fmtMarketLeft__raw;
const seedCostFor: any = seedCostFor__raw;
const marketPremiumFor: any = marketPremiumFor__raw;
const sellPriceForCrop: any = sellPriceForCrop__raw;
import { realGrowMs as realGrowMs__raw, growLabel as growLabel__raw } from "../systems/growth";
const realGrowMs: any = realGrowMs__raw;
const growLabel: any = growLabel__raw;
import { nibbleCut as nibbleCut__raw } from "../systems/pests";
const nibbleCut: any = nibbleCut__raw;
import { track as track__raw } from "../systems/analytics";
const track: any = track__raw;
import { updateMarketBadge as updateMarketBadge__raw } from "./components/MarketBadge";
const updateMarketBadge: any = updateMarketBadge__raw;

export function registerMarketSheet(ctx: BloomContext): void {
ctx.readyCount = function readyCount(){return ctx.S.cells.filter((c?: any)=>c.stage==='ripe'&&c.crop).length};
ctx.price = function price(){return priceFor(ctx.S.cells.length)};
ctx.demandCap = function demandCap(){return Math.max(20,ctx.S.cells.length)};
ctx.speciesCap = function speciesCap(){return Math.max(8,ctx.S.cells.length)};
ctx.demandValue = function demandValue(cell?: any){const today=new Date().toDateString();
 if(ctx.S.soldDay!==today){ctx.S.soldDay=today;ctx.S.soldCount=0;ctx.S.soldSpecies={}}
 const full=ctx.S.soldCount<ctx.demandCap()&&(ctx.S.soldSpecies[cell.crop]||0)<ctx.speciesCap();
 ctx.S.soldCount++;ctx.S.soldSpecies[cell.crop]=(ctx.S.soldSpecies[cell.crop]||0)+1;
 if(full)return ctx.sellValue(cell);
 return Math.max(CROPS[cell.crop].cost+1,Math.floor(ctx.sellValue(cell)*.8))};
ctx.bonusBreakdown = function bonusBreakdown(cell?: any){const c=CROPS[cell.crop],parts: any=[];
 const add=(n?: any,p?: any)=>parts.push([n,p]);
 if(cell.crop===ctx.featuredCrop())add('season',20);
 if(ctx.adjacentWater(cell))add('moist',20);
 const nb=ctx.neighbours(cell),species: any=new Set(nb.filter((x?: any)=>x.crop).map((x?: any)=>x.crop));
 if(ctx.S.cells.length>=10&&species.size>=2)add('bee',20);
 if(nb.some((x?: any)=>x.crop&&CROPS[x.crop].nitrogen))add('rich soil',20);
 if(c.shade&&nb.some((x?: any)=>x.crop&&CROPS[x.crop].tall))add('shade',15);
 if(new Set(ctx.S.cells.map((x?: any)=>x.crop).filter(Boolean)).size>=6)add('variety',10);
 if(ctx.S.cells.length>=57&&nb.some((x?: any)=>x.crop&&CROPS[x.crop].family===c.family))add('roots',10);
 if(cell.morningFine||cell.dawnBonus)add('morning',20);
 if(ctx.conditionMet(cell))add('bonus',15);
 if(c.cure&&cell.ripeSince&&Date.now()-cell.ripeSince>realGrowMs(c)*.5)add('cured',20);
 const total=Math.min(60,parts.reduce((s?: any,p?: any)=>s+p[1],0));
 return{parts,total}};
ctx.baseSellValue = function baseSellValue(cell?: any){const b=ctx.bonusBreakdown(cell);
 return Math.min(Math.round(CROPS[cell.crop].sell*(1+b.total/100)*(1+ctx.marketPremium(cell.crop)/100)),
  Math.round(CROPS[cell.crop].sell*2.1))};
ctx.sellValue = function sellValue(cell?: any){const base=ctx.baseSellValue(cell),cut=nibbleCut(cell);
 if(!cut)return base;
 const floor=Math.max(1,CROPS[cell.crop].cost+1); // never zero, always profit
 return Math.max(floor,Math.round(base*(1-cut/100)))};
ctx.marketOffer = function marketOffer(now?: any){now=now||Date.now();
 const key=ctx.S.cells.length+'|'+(ctx.S.grownEver||[]).length;
 if(key!==ctx._marketEligibleKey){ctx._marketEligibleKey=key;
  ctx._marketEligible=Object.keys(CROPS).filter((k?: any)=>!CROPS[k].special&&CROPS[k].cost>0&&ctx.isUnlocked(k)).sort()}
 return marketOfferAt(now,ctx._marketEligible,(crop?: any,endsAt?: any)=>ctx.S.cells.some((c?: any)=>c.crop===crop&&
  (c.stage==='ripe'||(c.ripeAt&&c.ripeAt<=endsAt))))};
ctx.seedCost = function seedCost(k?: any){return seedCostFor(k,ctx.marketOffer())};
ctx.marketPremium = function marketPremium(k?: any){return marketPremiumFor(k,ctx.marketOffer())};
ctx.sellPriceFor = function sellPriceFor(k?: any){return sellPriceForCrop(k,ctx.marketOffer())};
ctx.priceLine = function priceLine(k?: any){const c=CROPS[k],buy=ctx.seedCost(k),sell=ctx.sellPriceFor(k);
 return 'Seed '+iconHTML('coin',16,true)+' '+buy+' \u00b7 Sells '+
  iconHTML('basket',18,true)+' '+sell+(c.harvests>1?' each<br>'+c.harvests+' harvests \u00b7 '+(sell*c.harvests)+' in all':'')};
ctx.syncMarket = function syncMarket(){const o=ctx.marketOffer(),b=ctx._marketBtn||(ctx._marketBtn=(document.getElementById('marketBtn') as any));if(!b)return;
 if(!o){updateMarketBadge(b,null);return}
 if(ctx.marketWinSeen!==null&&ctx.marketWinSeen!==o.win){
  track('market_rotate',{crop:o.crop,kind:o.kind});
  if((localStorage.getItem('bloom-market-note') as any)==='on'&&'Notification' in window&&Notification.permission==='granted')
   try{new Notification('Bloom market',{body:CROPS[o.crop].name+(o.kind==='discount'?' seeds -40%':' ripe +50%')})}catch(e: any){}
  if(ctx.picker.classList.contains('open'))ctx.picker._refresh&&ctx.picker._refresh()}
 ctx.marketWinSeen=o.win;
 const leftTxt=fmtMarketLeft(marketLeft(o));
 const mAria='Market: '+CROPS[o.crop].name+
  (o.kind==='discount'?' seeds 40% off':' ripe sells 50% more')+
  ', seed '+ctx.seedCost(o.crop)+' coins, ripe sells '+ctx.sellPriceFor(o.crop)+
  ', '+leftTxt+' left';
 updateMarketBadge(b,{sprite:CROPS[o.crop].sprite,kind:o.kind,timeLeft:leftTxt,
  ariaLabel:mAria,urgent:marketLeft(o)<=3*60e3})};
ctx.idleStart = (fn?: any)=>(window as any).requestIdleCallback?requestIdleCallback(fn,{timeout:3000}):setTimeout(fn,1200);
ctx.showMarket = function showMarket(){const o=ctx.marketOffer();if(!o)return;const c=CROPS[o.crop];
 const arrow=o.kind==='discount'?'\u2193':'\u2191';
 const ripeN=ctx.S.cells.filter((x?: any)=>x.crop===o.crop&&x.stage==='ripe').length;
 const deal=(base?: any,now?: any)=>now!==base?'<s>'+base+'</s> \u2192 <b>'+now+'</b>':'<b>'+now+'</b>';
 const price=iconHTML('coin',20,true)+' '+deal(c.cost,ctx.seedCost(o.crop))+
  ' \u00b7 '+iconHTML('basket',20,true)+' '+deal(c.sell,ctx.sellPriceFor(o.crop))+
  (c.harvests>1?' \u00d7'+c.harvests+' = '+(ctx.sellPriceFor(o.crop)*c.harvests):'')+
  (ripeN?' \u00b7 '+ripeN+' ripe':'');
 const note=o.kind==='discount'?'Seeds cost less until the timer ends. Ripe in '+growLabel(c)+'.'
  :ripeN?ripeN+' ripe here. Sell before the timer ends.'
  :realGrowMs(c)<=marketLeft(o)?'No ripe '+c.name+' yet. Plant now, ripe in '+growLabel(c)+', before the deal ends.'
  :'No ripe '+c.name+' yet. Too late for this deal. Plant for next time.';
 (document.getElementById('marketBody') as any).innerHTML=
  '<div class="marketHero">'+iconHTML(c.sprite,64)+
  '<div><div class="mName">'+displayName(o.crop)+
  ' <span style="color:#c73e1d">'+arrow+' '+o.pct+'%</span></div>'+
  '<div class="mNote">'+note+'</div></div></div>'+
  '<div class="chipRow"><span class="chip">'+price+'</span>'+
  '<span class="chip">Ends in <span id="marketCountdown">'+
  fmtMarketLeft(marketLeft(o))+'</span></span></div>';
 const btn=(document.getElementById('marketActionBtn') as any);
 btn.innerHTML=o.kind==='discount'
  ?iconHTML('sakura_sprout',24,true)+' Plant \u00b7 '+iconHTML('coin',20,true)+' '+ctx.seedCost(o.crop)
  :ripeN?iconHTML('basket',24,true)+' Harvest \u00b7 '+ripeN
  :'No ripe '+c.name+' to sell';
 btn.disabled=o.kind==='premium'&&!ripeN;
 btn.style.opacity=btn.disabled?.55:1;
 btn.onclick=()=>{track('market_action',{crop:o.crop,kind:o.kind});
  if(o.kind==='discount'){ctx.closeSheets();ctx.armedSeed=o.crop;ctx.setCurrentSeed(o.crop);
   ctx.setBoyMode('sow',true);ctx.syncArmed();ctx.hint('Tap empty soil')}
  else{ctx.closeSheets();ctx.setBoyMode('harvest',true);
   const ripe=ctx.S.cells.filter((x?: any)=>x.crop===o.crop&&x.stage==='ripe');
   ripe.forEach((cell?: any)=>{const p=cellCentre(cell),sp=ctx.toScreen(p[0],p[1]);ctx.sell(cell,sp[0],sp[1])});
   ctx.frameGarden(true)}};
 ctx.openSheet('marketSheet')};
}

export function initMarketSheet(ctx: BloomContext): BloomModule {
ctx.selected = null;
ctx.armedSeed = null;
ctx.boyMode = 'harvest';
ctx.boyModeManual = false;
ctx.particles = [];
ctx.ripples = [];
ctx.reveal = null;
ctx.chain = {n:0,at:0};
ctx.bee = {x:0,y:0,t:0};
ctx.camTarget = null;
ctx._marketEligibleKey = '';
ctx._marketEligible = [];
ctx.marketWinSeen = null;
ctx._marketBtn = null;
ctx._marketCd = null;
ctx._marketSheetEl = null;
ctx.idleStart(()=>setInterval(()=>{if(!document.hidden)ctx.syncMarket()},1000));
(document.getElementById('marketBtn') as any).onclick=()=>{const o=ctx.marketOffer();if(!o)return;
 track('market_tap',{crop:o.crop,kind:o.kind});ctx.showMarket()};
setInterval(()=>{const e=ctx._marketCd&&ctx._marketCd.isConnected?ctx._marketCd:(ctx._marketCd=(document.getElementById('marketCountdown') as any));
 if(e&&(ctx._marketSheetEl||(ctx._marketSheetEl=(document.getElementById('marketSheet') as any))).classList.contains('open')){
  const o=ctx.marketOffer(),txt=fmtMarketLeft(marketLeft(o));if(e.textContent!==txt)e.textContent=txt}},1000);
  return { destroy: () => ctx.destroyListeners("ui/marketSheet") };
}
