// Seed tray build, groups, search/filter, drag-to-close.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "../app/context";
import { cellCentre as cellCentre__raw } from "../index";
const cellCentre: any = cellCentre__raw;
import { iconHTML as iconHTML__raw } from "../assets";
const iconHTML: any = iconHTML__raw;
import { CROPS as CROPS__raw, COND_SHORT as COND_SHORT__raw, COND_FILTER as COND_FILTER__raw, glossOf as glossOf__raw, displayName as displayName__raw, needsText as needsText__raw, badgeWordFor, PLANT_GROUPS as PLANT_GROUPS__raw, groupOf as groupOf__raw, groupLabel as groupLabel__raw, groupCounts as groupCounts__raw } from "../plants/catalog";
const CROPS: any = CROPS__raw;
const COND_SHORT: any = COND_SHORT__raw;
const COND_FILTER: any = COND_FILTER__raw;
const glossOf: any = glossOf__raw;
const displayName: any = displayName__raw;
const needsText: any = needsText__raw;
const PLANT_GROUPS: any = PLANT_GROUPS__raw;
const groupOf: any = groupOf__raw;
const groupLabel: any = groupLabel__raw;
const groupCounts: any = groupCounts__raw;
import { cellType as cellType__raw } from "../state/land";
const cellType: any = cellType__raw;
import { growLabel, trackScreen }
  from "../systems/index";
import { createSeedCard as createSeedCard__raw } from "./components/SeedCard";
const createSeedCard: any = createSeedCard__raw;
import { renderSeedDetail as renderSeedDetail__raw } from "./components/SeedDetail";
const renderSeedDetail: any = renderSeedDetail__raw;
import { createSeedTray as createSeedTray__raw } from "./components/SeedTray";
const createSeedTray: any = createSeedTray__raw;
import { modalGuard } from "./modal";
import { seedBadgeHTML } from "./seedIcons";

export function registerSeedPicker(ctx: BloomContext): void {
ctx.openSeedPickerForCell = function openSeedPickerForCell(ci?: any){
 const cell=ctx.S.cells[ci],ct=cellType(cell);
 if(ct==='pond'){
  // koi still pay once a day, now when you come to plant the pond
  const today=new Date().toDateString();let koi=false;
  if(ctx.S.fishDay!==today){ctx.S.fishDay=today;ctx.S.coins+=15;koi=true;ctx.save()}
  ctx.picker._preset={group:'water',filter:'tile:pond',detail:'lotus',
   title:'Pond seeds',
   msg:'Pond plot. Lotus and water plants grow here.'+(koi?' Koi \u00b7 +15 today.':'')};
  if(koi){const c=cellCentre(cell);ctx.burst(c[0],c[1]-20,0x7ec8e3,10,true);ctx.pluck(880)}}
 else if(ct==='paddy')ctx.picker._preset={group:'water',filter:'tile:paddy',detail:'rice',
  title:'Rice paddy',msg:'Rice paddy. Plant rice here.'};
 else if(ct==='irrigation')ctx.picker._preset={group:'water',filter:'tile:irrigation',
  detail:Object.keys(CROPS).find((k?: any)=>CROPS[k].needs==='irrigation'&&ctx.isUnlocked(k))||'wasabi',
  // Channel is infrastructure, not a planting tile: irrigation
  // crops grow on soil beside it (PR-022), never on the channel.
  title:'Beside the channel',
  msg:'The channel waters soil beside it. Plant thirsty crops on soil next to the channel.'};
 else ctx.picker._preset=null;
 ctx.showPicker(ci)};
ctx.showPicker = function showPicker(ci?: any,sx?: any,sy?: any){const _t0=performance.now();ctx.closeSheets();ctx.selected=ci;
 const hintEl=(document.getElementById('hint') as any);clearTimeout(hintEl._t);hintEl.style.opacity=0;
 ctx.picker._cell=ci==null?null:ctx.S.cells[ci];trackScreen('seeds');
 if(!ctx.picker._built)ctx.buildPicker();
 ctx.picker._refresh();
 window.__pickerSyncMs=Math.round(performance.now()-_t0);
 requestAnimationFrame(()=>{window.__pickerVisibleMs=Math.round(performance.now()-_t0)})};
ctx.buildPicker = function buildPicker(){
 let cell: any=null;
 let keys=ctx.cropKeysForSheet();
 let unlocked=keys.filter((k?: any)=>ctx.isUnlocked(k));
 let nextLocked=keys.filter((k?: any)=>!ctx.isUnlocked(k));
 const expanded=true;ctx.pickerExpanded=true;
 const tabs: any=[['foryou','For you'],...PLANT_GROUPS.map(([g,label]: any)=>[g,label==='Vegetables'?'Veg':label])];
 const nm=ctx.nextMilestone();
 const nmTitle=nm?nm.title:'Grand Festival';
 const pct=nm?Math.min(100,Math.round(ctx.S.cells.length/nm.land*100)):100;
 ctx.picker.classList.toggle('short',!expanded);
 ctx.picker.innerHTML='<div class="handle"></div><div class="pickerHead"><b>Seeds</b><span class="pickerUnits">'+iconHTML('coin',14,true)+' cost \u2192 sell \u00b7 lock = plots</span><span class="headIcons">'+
  (expanded?'<button class="iconToggle searchToggle" type="button" aria-label="Search seeds">'+ctx.svgIcon('search',21)+'</button>'+
   '<button class="iconToggle filterToggle" type="button" aria-label="Filter seeds">'+ctx.svgIcon('filter',20)+'<span class="dot"></span></button>':'')+
  '<button class="pickerClose" aria-label="Close">×</button></span></div>'+
  (expanded
   ?'<div class="groupTabs" role="tablist">'+tabs.map(([g,label]: any)=>
     '<button class="groupTab'+(g===ctx.pickerGroup?' sel':'')+'" data-group="'+g+'" role="tab" aria-label="'+label+' seeds"><span class="icwrap">'+iconHTML(ctx.GROUP_ICON[g],24)+'</span><span class="tabLabel">'+label+'</span></button>').join('')+'</div>'+
    '<div class="pickerTools"><input class="seedSearch" placeholder="Search" aria-label="Search seeds">'+
    '<select class="seedFilter" aria-label="Filter seeds">'+
    '<option value="unlocked">Unlocked</option><option value="all">All</option>'+
    '<option value="fav">Favourites</option><option value="recent">Recent</option>'+
    '<option value="season">In season</option>'+
    '<optgroup label="Tile"><option value="tile:soil">Soil</option><option value="tile:pond">Pond</option>'+
    '<option value="tile:paddy">Paddy</option><option value="tile:irrigation">Beside channel</option></optgroup>'+
    '<optgroup label="Bonus">'+Object.keys(COND_FILTER).map((c?: any)=>'<option value="cond:'+c+'">'+COND_FILTER[c]+'</option>').join('')+'</optgroup>'+
    '</select></div>'
   :'')+
   '<div class="seedDetail" role="status"></div><div class="pickerMsg" role="status"></div>';
 ctx.picker.querySelector('.pickerClose').onclick=(ev?: any)=>{ev.stopPropagation();ctx.hidePicker();ctx.draw()};
 const grid=createSeedTray({label:'Seeds'}).grid;ctx.picker.appendChild(grid);
 // Pinned detail collapses to a Plant bar once browsing starts, so
 // the tray gets its rows back (reviewer b20261228-3 P1). Tapping
 // another card while collapsed updates the bar in place; Details
 // re-expands, Hide dismisses, reopening/tab change starts expanded.
 let detailCollapsed=false;
 let suppressCollapseUntil=0;
 const setDetailCollapsed=(next: boolean)=>{
  if(detailCollapsed===next)return;detailCollapsed=next;
  const d=ctx.picker.querySelector('.seedDetail');
  if(!d)return;d.classList.toggle('collapsed',next);
  const t=d.querySelector('.detailToggle');
  if(t){t.innerHTML=next?'Details \u2304':'\u2303';t.setAttribute('aria-label',next?'Show details':'Hide details');
   t.setAttribute('aria-expanded',next?'false':'true')}};
 grid.addEventListener('scroll',()=>{ctx.picker.classList.toggle('at-end',
  grid.scrollTop+grid.clientHeight>=grid.scrollHeight-24);
  if(grid.scrollTop>24&&Date.now()>suppressCollapseUntil)
   setDetailCollapsed(true)},{passive:true}); // 24px: For-you max scroll is ~48px
 const msg=ctx.picker.querySelector('.pickerMsg');
 const rank=(k?: any)=>cell?(ctx.canPlant(cell,k).ok?0:1):(CROPS[k].needs?1:0);
 const keepsakeOf=(k: string)=>Math.max(0,Math.floor(ctx.S.keepsakeSeeds?.[k]||0));
 const keepsakeKeys=()=>Object.keys(ctx.S.keepsakeSeeds||{}).filter((k)=>keepsakeOf(k)>0&&CROPS[k]);
 // Free seeds (dog dig PR-182, gifts): badge + tray priority so a
 // dug-up seed is findable, never a hidden inventory.
 const giftOf=(k: string)=>Math.max(0,Math.floor(ctx.S.giftSeeds?.[k]||0));
 const giftKeys=()=>Object.keys(ctx.S.giftSeeds||{}).filter((k)=>giftOf(k)>0&&CROPS[k]);
 let forYou=[...new Set([...keepsakeKeys(),...giftKeys(),ctx.S.currentSeed,ctx.featuredCrop(),...(ctx.S.favs||[]),...(ctx.S.recent||[]),
  ...unlocked.slice().sort((a?: any,b?: any)=>rank(a)-rank(b)),...nextLocked])]
  .filter((k?: any)=>CROPS[k]&&!CROPS[k].special)
  // Fill the Ready tray with the next unlocks (locked silhouettes
  // with their unlock line) so at least 12 cards show (PR-079).
  .slice(0,Math.max(16,unlocked.length));
 const plantable=(k?: any)=>(keepsakeOf(k)>0||(ctx.isUnlocked(k)&&ctx.S.coins>=CROPS[k].cost))&&(!cell||ctx.canPlant(cell,k).ok);
 let shortlist=[...new Set(['wildflower',ctx.S.currentSeed,ctx.featuredCrop(),'ichigo','ajisai','kabocha',...unlocked])]
  .filter((k?: any)=>CROPS[k]&&plantable(k)).slice(0,6);
 const grown: any=new Set(ctx.S.grownEver||[]);
 const showMsg=(text?: any,actionLabel?: any,action?: any)=>{msg.style.display='block';msg.textContent=text;
  if(actionLabel){const b=(document.createElement('button') as any);b.type='button';b.textContent=actionLabel;
   b.onclick=(ev?: any)=>{ev.stopPropagation();action()};msg.appendChild(b)}};
 keys.forEach((k?: any)=>{const c=CROPS[k],keep=keepsakeOf(k),isLocked=!ctx.isUnlocked(k)&&!keep;
  const chk=isLocked?{ok:false,locked:true,reason:ctx.unlockReason(k),toastReason:ctx.unlockReason(k)}
   :(cell?ctx.canPlant(cell,k):{ok:true});
  let b: any;
  const needs=needsText(c);
  const animal=ctx.attractionForCrop(k)[0];
  const ariaLabel=displayName(k)+', '+(c.cost?ctx.seedCost(k)+' coins':'free')+', sells '+ctx.sellPriceFor(k)+(c.harvests>1?' each, '+c.harvests+' harvests':'')+', ripe '+growLabel(c)+
   (needs?', '+needs.toLowerCase():'')+', '+COND_SHORT[c.cond].toLowerCase()+(c.harvests>1?', '+c.harvests+' harvests, then rests':'')+
   (animal?', '+animal.name+' loves it':'')+(keep?', keepsake seed, free, new colour':'')+(giftOf(k)?', free seed waiting':'')+(isLocked?', locked, unlocks at '+chk.reason:'')+
   (!chk.ok&&!isLocked?', '+chk.reason:'');
  const stateClass='seedCard'+(isLocked?' locked':(!chk.ok?' blocked':(ctx.S.coins<ctx.seedCost(k)&&!keep?' poor':'')))+(k===ctx.S.currentSeed?' current':'');
  const bonusHere=cell&&chk.ok&&ctx.conditionMetFor(cell,k);
  const metaHTML=(isLocked?iconHTML('lock',16,true)+'<span>'+c.unlock+' plots</span>'
     :(keep?'<span class="priceTxt"><s>'+ctx.seedCost(k)+'</s> 0\u2192'+ctx.sellPriceFor(k)+'</span>':iconHTML('coin',12,true)+'<span class="priceTxt">'+ctx.seedCost(k)+'\u2192'+ctx.sellPriceFor(k)+' \u00d7'+c.harvests+'</span>')+
      (bonusHere?'<span style="color:#405535">\u2713</span>':'')+
      (!chk.ok&&!isLocked?'<span class="needWord">'+(c.needs==='pond'?'pond':c.needs==='paddy'?'paddy':c.needs==='irrigation'?'channel':'soil')+'</span>':'')+
      (keep?'<span class="keepsakeBadge">\u00d7'+keep+' free</span>':'')+(!keep&&giftOf(k)?'<span class="giftBadge">\u00d7'+giftOf(k)+' free</span>':''));
  const showDetail=()=>{const d=ctx.picker.querySelector('.seedDetail');if(!d)return;
   ctx.picker.querySelectorAll('.seedCard').forEach((e?: any)=>e.classList.toggle('current',e.dataset.key===k));
   const fav=(ctx.S.favs||[]).includes(k);
   const chk=b._chk,isLocked=b._locked,cell=ctx.picker._cell;
   const keep=keepsakeOf(k);
   const canAct=!isLocked&&chk.ok&&(ctx.S.coins>=ctx.seedCost(k)||keep>0);
   const pred=isLocked?ctx.predecessors(k):[],grown=ctx.grownSet();
   // Locked CTA names the actual blocker (reviewer b20261228-4 P1):
   // bare "Grow" read as a disabled Plant button. Plot threshold
   // first (same precedence as unlockReason); once plots are met,
   // name the predecessor to grow instead.
   const missingPred=pred.find((x?: any)=>!grown.has(x));
   const plotsShort=isLocked&&ctx.S.cells.length<c.unlock;
   // Market badge on the card ("bonus"/"sale") explains itself in
   // the detail (reviewer b20261228-4 P2): premium sells +50%,
   // discount seeds cost 40% less (systems/market pct).
   const offer=ctx.marketOffer();
   const marketChip=!keep&&offer&&offer.crop===k
    ?'<span class="detailChip">'+iconHTML('coin',20,true)+' '+
     (offer.kind==='discount'?'Market sale \u00b7 seeds \u221240%'
      :'Market bonus \u00b7 sells +50%')+'</span>':'';
   renderSeedDetail(d,{sprite:c.sprite,name:displayName(k),collapsed:detailCollapsed,compactName:c.name.split(' ')[0],
    priceHTML:keep?'Free seed (normally '+ctx.seedCost(k)+' coins)<br>Sells for '+ctx.sellPriceFor(k)+' per harvest':ctx.priceLine(k),
    metaHTML:'Ready in '+growLabel(c)+'<span class="detailChips">'+
     (keep?'<span class="detailChip keepsakeChip">'+iconHTML(c.sprite,20,true)+'\u2192<span style="display:inline-block;filter:hue-rotate(45deg) saturate(1.5)">'+iconHTML(c.sprite,20,true)+'</span> Keepsake \u00d7'+keep+' \u00b7 free \u00b7 new colour</span>':'')+
     '<span class="detailChip">'+ctx.condIcon(c)+' '+badgeWordFor(c)+' \u00b7 faster here</span>'+
     marketChip+
     ((c.companions||[])[0]?'<span class="detailChip">'+iconHTML(CROPS[c.companions[0]].sprite,20,true)+' +10% with '+CROPS[c.companions[0]].name+'</span>':'')+
     (animal?'<span class="detailChip">'+iconHTML('animal_'+animal.kind+'_idle',20,true)+' Attracts '+animal.name.toLowerCase()+'</span>':'')+'</span>',
    extraHTML:(needs?'<br>'+needs:'')+
     (isLocked?'<br>'+iconHTML('lock',18,true)+' Unlocks: '+ctx.unlockReason(k).replace(displayName(k)+' \u00b7 ','').replace(CROPS[k].name+' \u00b7 ',''):'')+
     (!chk.ok&&!isLocked?' \u00b7 '+chk.reason:'')+
     (pred.length?'<br>'+pred.map((x?: any)=>'<span style="display:inline-block;vertical-align:-6px;'+(grown.has(x)?'':'filter:grayscale(1);opacity:.45')+'">'+iconHTML(CROPS[x].sprite,26)+'</span>'+(grown.has(x)?'\u2713':'')).join(' '):''),
    favourite:fav,canAct,
    actionLabel:canAct?(keep?'Plant free seed':cell&&cell.stage==='resting'&&cell.crop!==k?'Replace':'Plant on soil')
     :plotsShort?c.unlock+' plots to unlock'
     :isLocked?(missingPred?'Grow '+CROPS[missingPred].name:'See unlock')
     :!chk.ok?'Needs '+(c.needs==='pond'?'pond':c.needs==='paddy'?'paddy':c.needs==='irrigation'?'soil by channel':'soil')
     :'Need coins'},
   {onToggle:()=>{ // expanding shrinks the grid; scroll anchoring
     // would instantly re-collapse without this grace window
     if(detailCollapsed)suppressCollapseUntil=Date.now()+800;
     setDetailCollapsed(!detailCollapsed)},
    onFavourite:()=>{ctx.S.favs=ctx.S.favs||[];
     const i=ctx.S.favs.indexOf(k);i>=0?ctx.S.favs.splice(i,1):ctx.S.favs.push(k);ctx.save();showDetail()},
    onAction:()=>{
     if(canAct){b._plant();return}
     if(isLocked){const next=pred.find((x?: any)=>!grown.has(x)&&ctx.isUnlocked(x));
      if(next){const card=grid.querySelector('.seedCard[data-key="'+next+'"]');
       if(card){ctx.pickerGroup='foryou';applyFilter();card._showDetail();
        grid.scrollTo({top:Math.max(0,card.offsetTop-grid.clientHeight+120)});return}}
      ctx.hidePicker();ctx.showLevel();return}
     if(!chk.ok){ctx.toast(chk.reason);return}
     ctx.toast(c.name+' \u00b7 '+ctx.seedCost(k)+' coins','coin')}})};
  const plantSeed=()=>ctx.withSaveBatch(()=>{const cell=ctx.picker._cell;
   ctx.hidePicker();ctx.armedSeed=k;ctx.setCurrentSeed(k);ctx.setBoyMode('sow',true);ctx.syncArmed();
   if(cell){if(ctx.plant(cell,k))ctx.hint('Tap empty soil')}
   else ctx.hint('Tap empty soil')});
  const selectSeed=()=>{if(Date.now()-(ctx.picker._suppressClick||0)<350)return;
   const wasCurrent=ctx.picker.querySelector('.seedCard.current')?.dataset.key===k;
   showDetail();
   if(b._locked){ctx.toast(b._chk.toastReason);return}
   if(!b._chk.ok){ctx.toast(b._chk.reason);return}
   if(ctx.S.coins<c.cost&&!keepsakeOf(k)){ctx.toast(c.name+' \u00b7 '+c.cost+' coins','coin');return}
   if(wasCurrent)plantSeed()};
  b=createSeedCard({key:k,sprite:c.sprite,ariaLabel,stateClass,
   badgeHTML:seedBadgeHTML(c,badgeWordFor(c)),
   metaHTML},
  {onSelect:selectSeed,
   onDetail:()=>{ctx.picker._suppressClick=Date.now();showDetail()}}).button;
  b.dataset.group=groupOf(k);b._chk=chk;b._locked=isLocked;
  b._showDetail=showDetail;b._plant=plantSeed;
  grid.appendChild(b)});
 const empty=(document.createElement('div') as any);empty.className='pickerEmpty';empty.style.display='none';
 empty.innerHTML='No match<br><button type="button">Clear</button>';
 empty.querySelector('button').onclick=()=>{const q=ctx.picker.querySelector('.seedSearch'),f=ctx.picker.querySelector('.seedFilter');
  if(q)q.value='';if(f)f.value='unlocked';ctx.pickerGroup='foryou';
  ctx.picker.querySelectorAll('.iconToggle').forEach((t?: any)=>t.classList.remove('active','sel'));
  const tools=ctx.picker.querySelector('.pickerTools');if(tools)tools.classList.remove('show');
  applyFilter();
  const first=[...grid.querySelectorAll('.seedCard')]
   .find((card?: any)=>card.style.display!=='none');
  if(first)first._showDetail()};
 grid.appendChild(empty);
 const applyFilter=()=>{const searchEl=ctx.picker.querySelector('.seedSearch'),filterEl=ctx.picker.querySelector('.seedFilter');
  const q=searchEl?(searchEl.value||'').trim().toLowerCase():'';
  const f=filterEl?filterEl.value:'unlocked';
  ctx.picker.querySelectorAll('.groupTab').forEach((t?: any)=>{const sel=t.dataset.group===ctx.pickerGroup;
   t.classList.toggle('sel',sel);const av=sel?'true':'false';
   t.tabIndex=sel?0:-1;
   if(t.getAttribute('aria-selected')!==av)t.setAttribute('aria-selected',av)});
  let shown=0;
  grid.querySelectorAll('.seedCard').forEach((card?: any)=>{const k=card.dataset.key,c=CROPS[k];
   let show: any;
   if(!expanded)show=shortlist.includes(k);
   else{const inTab=(q||f.startsWith('tile:')||f.startsWith('cond:'))?true:(ctx.pickerGroup==='foryou'?forYou.includes(k):groupOf(k)===ctx.pickerGroup);
    const inFilter=(q&&f==='unlocked')||f==='all'||(f==='unlocked'&&(ctx.isUnlocked(k)||ctx.pickerGroup!=='foryou'||forYou.includes(k)))||
     (f==='fav'&&(ctx.S.favs||[]).includes(k))||(f==='recent'&&(ctx.S.recent||[]).includes(k))||
     (f==='season'&&(k===ctx.featuredCrop()||c.cond==='season'))||
     (f.startsWith('tile:')&&((c.needs||'soil')===f.slice(5)))||
     (f.startsWith('cond:')&&c.cond===f.slice(5));
    if(!card._hay)card._hay=(c.name+' '+glossOf(k)+' '+groupLabel(groupOf(k))+' '+c.family).toLowerCase();
    show=inTab&&inFilter&&(!q||card._hay.includes(q))}
   card.style.display=show?'':'none';if(show)shown++});
  empty.style.display=shown?'none':'';
  if(!shown)empty.firstChild.textContent=
   f==='fav'&&!q?'No favourites yet':'No match';
  const det=ctx.picker.querySelector('.seedDetail');
  if(det){det.style.display=shown?'':'none';
   if(shown)det.removeAttribute('aria-hidden');else det.setAttribute('aria-hidden','true')}
  if(expanded){grid.scrollTop=0;ctx.picker.classList.remove('at-end')}};
 const tabsEl=ctx.picker.querySelector('.groupTabs');
 if(tabsEl)ctx.listen(tabsEl, 'keydown',(ev?: any)=>{
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(ev.key))return;
  ev.preventDefault();
  const tabs: any=[...ctx.picker.querySelectorAll('.groupTab')];
  let i=tabs.findIndex((t?: any)=>t.dataset.group===ctx.pickerGroup);
  i=ev.key==='Home'?0:ev.key==='End'?tabs.length-1
   :(i+(ev.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
  tabs[i].click();tabs[i].focus()});
 ctx.picker.querySelectorAll('.groupTab').forEach((t?: any)=>t.onclick=(ev?: any)=>{ev.stopPropagation();
  ctx.pickerGroup=t.dataset.group;setDetailCollapsed(false);applyFilter();
  const first=[...grid.querySelectorAll('.seedCard')]
   .find((card?: any)=>card.style.display!=='none');
  if(first)first._showDetail()});
 const searchEl=ctx.picker.querySelector('.seedSearch'),filterEl=ctx.picker.querySelector('.seedFilter');
 const filterToggle=ctx.picker.querySelector('.filterToggle');
 const tools=ctx.picker.querySelector('.pickerTools');
 const searchToggle=ctx.picker.querySelector('.searchToggle');
 if(searchToggle)searchToggle.onclick=(ev?: any)=>{ev.stopPropagation();
  const show=!tools.classList.contains('show')||!searchEl.offsetParent;
  tools.classList.toggle('show',show);searchEl.style.display=show?'':'none';
  if(filterEl)filterEl.classList.remove('show');searchToggle.classList.toggle('sel',show);
  searchToggle.setAttribute('aria-pressed',show?'true':'false');
  if(show)setTimeout(()=>searchEl.focus({preventScroll:true}),60)};
 if(filterToggle&&filterEl)filterToggle.onclick=(ev?: any)=>{ev.stopPropagation();
  const show=!filterEl.classList.contains('show');
  tools.classList.toggle('show',show);filterEl.classList.toggle('show',show);
  searchEl.style.display='none';searchToggle.classList.remove('sel');
  searchToggle.setAttribute('aria-pressed','false');
  filterToggle.classList.toggle('sel',show);
  filterToggle.setAttribute('aria-pressed',show?'true':'false')};
 if(filterEl)ctx.listen(filterEl, 'change',()=>
  filterToggle.classList.toggle('active',filterEl.value!=='unlocked'));
 if(searchEl)ctx.listen(searchEl, 'input',()=>{
  if(searchToggle)searchToggle.classList.toggle('active',!!searchEl.value.trim());
  applyFilter()});
 if(filterEl)ctx.listen(filterEl, 'change',applyFilter);
 const more=ctx.picker.querySelector('.moreSeeds');
 if(more)more.onclick=(ev?: any)=>{ev.stopPropagation();ctx.pickerExpanded=true;ctx.S.catalogueSeen=1;ctx.save();ctx.showPicker(ctx.picker._cell?ctx.S.cells.indexOf(ctx.picker._cell):null,undefined,undefined)};
 ctx.picker._refresh=()=>{
  cell=ctx.picker._cell;
  keys=ctx.cropKeysForSheet();
  unlocked=keys.filter((k?: any)=>ctx.isUnlocked(k));
  nextLocked=keys.filter((k?: any)=>!ctx.isUnlocked(k));
  const ranks: any=new Map(unlocked.map((k?: any)=>[k,rank(k)]));
  forYou=[...new Set([...keepsakeKeys(),ctx.S.currentSeed,ctx.featuredCrop(),...(ctx.S.favs||[]),...(ctx.S.recent||[]),
   ...unlocked.slice().sort((a?: any,b?: any)=>ranks.get(a)-ranks.get(b)),...nextLocked])]
   .filter((k?: any)=>CROPS[k]&&!CROPS[k].special)
   .slice(0,Math.max(16,unlocked.length));
  shortlist=[...new Set(['wildflower',ctx.S.currentSeed,ctx.featuredCrop(),'ichigo','ajisai','kabocha',...unlocked])]
   .filter((k?: any)=>CROPS[k]&&plantable(k)).slice(0,6);
  const preset=ctx.picker._preset||null;ctx.picker._preset=null;
  if(preset){ctx.pickerGroup=preset.group;
   const fEl=ctx.picker.querySelector('.seedFilter'),tEl=ctx.picker.querySelector('.pickerTools');
   if(fEl)fEl.value=preset.filter;
   if(tEl){tEl.classList.add('show');
    const sEl=ctx.picker.querySelector('.seedSearch');if(sEl)sEl.style.display='none';
    if(fEl)fEl.classList.add('show')}
   const ft=ctx.picker.querySelector('.filterToggle');
   if(ft)ft.classList.add('active')}
  const head=ctx.picker.querySelector('.pickerHead b');
  if(head)head.textContent=preset&&preset.title?preset.title:'Seeds';
  msg.style.display='none';msg.textContent='';
  if(preset&&preset.msg)showMsg(preset.msg);
  const offer=ctx.marketOffer(),feat=ctx.featuredCrop();
  const seedOf=(k?: any)=>offer&&offer.kind==='discount'&&offer.crop===k?Math.max(1,Math.round(CROPS[k].cost*.6)):CROPS[k].cost;
  const sellOf=(k?: any)=>ctx.sellPriceFor(k);
  grid.querySelectorAll('.seedCard').forEach((b?: any)=>{const k=b.dataset.key,c=CROPS[k];
   const keep=keepsakeOf(k);
   const isLocked=!ctx.isUnlocked(k)&&!keep;
   const chk=isLocked?(()=>{const r=ctx.unlockReason(k);
     return{ok:false,locked:true,reason:r,toastReason:r}})()
    :(cell?ctx.canPlant(cell,k):{ok:true});
   b._chk=chk;b._locked=isLocked;
   const cls='seedCard'+(isLocked?' locked':(!chk.ok?' blocked':(ctx.S.coins<seedOf(k)&&!keep?' poor':'')))+(k===ctx.S.currentSeed?' current':'');
   if(b.className!==cls)b.className=cls;
   const needs=needsText(c);
   if(!('_animal' in b))b._animal=ctx.attractionForCrop(k)[0]||null;
   const animal=b._animal;
   const aria=displayName(k)+', '+(c.cost?seedOf(k)+' coins':'free')+', sells '+sellOf(k)+(c.harvests>1?' each, '+c.harvests+' harvests':'')+', ripe '+growLabel(c)+
    (needs?', '+needs.toLowerCase():'')+', '+COND_SHORT[c.cond].toLowerCase()+(c.harvests>1?', '+c.harvests+' harvests, then rests':'')+
    (animal?', '+animal.name+' loves it':'')+(keep?', keepsake seed, free, new colour':'')+(giftOf(k)?', free seed waiting':'')+(isLocked?', locked, unlocks at '+chk.reason:'')+
    (!chk.ok&&!isLocked?', '+chk.reason:'');
   if(b.getAttribute('aria-label')!==aria)b.setAttribute('aria-label',aria);
   const bonusHere=cell&&chk.ok&&ctx.conditionMetFor(cell,k);
   const meta=isLocked?iconHTML('lock',16,true)+'<span>'+c.unlock+' plots</span>'
    :(keep?'<span class="priceTxt"><s>'+seedOf(k)+'</s> 0\u2192'+sellOf(k)+'</span>':iconHTML('coin',12,true)+'<span class="priceTxt">'+seedOf(k)+'\u2192'+sellOf(k)+' \u00d7'+c.harvests+'</span>')+
     (bonusHere?'<span style="color:#405535">\u2713</span>':'')+
     (!chk.ok&&!isLocked?'<span class="needWord">'+(c.needs==='pond'?'pond':c.needs==='paddy'?'paddy':c.needs==='irrigation'?'channel':'soil')+'</span>':'')+
     (offer&&offer.crop===k?'<span class="marketBadge">'+(offer.kind==='discount'?'sale':'bonus')+'</span>':'')+
     (keep?'<span class="keepsakeBadge">\u00d7'+keep+' free</span>':'')+(!keep&&giftOf(k)?'<span class="giftBadge">\u00d7'+giftOf(k)+' free</span>':'');
   const mr=b._mr||(b._mr=b.querySelector('.metaRow'));
   if(mr&&mr._html!==meta){mr._html=meta;mr.innerHTML=meta}});
  setDetailCollapsed(false);
  applyFilter();
  const initCard=(preset&&preset.detail&&
    grid.querySelector('.seedCard[data-key="'+preset.detail+'"]'))||
   (keepsakeKeys()[0]&&
    grid.querySelector('.seedCard[data-key="'+keepsakeKeys()[0]+'"]'))||
   grid.querySelector('.seedCard[data-key="'+ctx.S.currentSeed+'"]')||
   grid.querySelector('.seedCard');
  if(initCard)initCard._showDetail();
  document.body.classList.add('picker-open');
  ctx.picker.classList.add('open');
  // Real dialog (PR-069): background inert, focus inside (selected
  // tab for keyboard users, close button otherwise), Escape and
  // focus return handled by the modal guard + sheets key owner.
  modalGuard.open(ctx.picker,document.body.classList.contains('kbd')
   ?ctx.picker.querySelector('.groupTab.sel')
   :ctx.picker.querySelector('.pickerClose'));
  if(cell)ctx.nudgeForSheet(ctx.selected);ctx.draw()};
 ctx.picker._built=true};
}

export function initSeedPicker(ctx: BloomContext): BloomModule {
ctx._showPicker = ctx.showPicker;
ctx.showPicker=function(){for(let i=1;i<=4;i++)ctx.loadAtlas(i);return ctx._showPicker.apply(null,arguments)};
{let dragY: any=null,dragFromGrid=false,lastY=0,lastAt=0,velocity=0;
 const start=(y?: any,e?: any)=>{dragY=y;lastY=y;lastAt=performance.now();velocity=0;dragFromGrid=!!(e.target.closest&&e.target.closest('.pickerGrid,.groupTabs,.pickerTools'))};
 const move=(y?: any)=>{if(dragY===null||dragFromGrid)return;const dy=Math.max(0,y-dragY);
  const now=performance.now();if(now>lastAt)velocity=(y-lastY)/(now-lastAt);lastY=y;lastAt=now;
  ctx.picker.style.transition='none';ctx.picker.style.transform='translateY('+dy+'px)'};
 const end=(y?: any)=>{if(dragY===null)return;const dy=y-dragY,fromGrid=dragFromGrid,flick=velocity>0.55&&dy>24;dragY=null;dragFromGrid=false;velocity=0;
  ctx.picker.style.transition='';ctx.picker.style.transform='';
  if(fromGrid)return;
  if(dy>10)ctx.picker._suppressClick=Date.now();
  // PR-079: close past 96px or on a downward flick; otherwise settle back.
  if(dy>96||flick){ctx.hidePicker();ctx.draw()}};
 ctx.listen(ctx.picker, 'touchstart',(e?: any)=>start(e.touches[0].clientY,e),{passive:true});
 ctx.listen(ctx.picker, 'touchmove',(e?: any)=>move(e.touches[0].clientY),{passive:true});
 ctx.listen(ctx.picker, 'touchend',(e?: any)=>end(e.changedTouches[0].clientY),{passive:true});
 ctx.listen(ctx.picker, 'touchcancel',()=>{dragY=null;dragFromGrid=false;velocity=0;ctx.picker.style.transition='';ctx.picker.style.transform=''});
 ctx.listen(ctx.picker, 'pointerdown',(e?: any)=>{if(e.pointerType!=='touch')start(e.clientY,e)});
 ctx.listen(ctx.picker, 'pointermove',(e?: any)=>{if(e.pointerType!=='touch')move(e.clientY)});
 ctx.listen(ctx.picker, 'pointerup',(e?: any)=>{if(e.pointerType!=='touch')end(e.clientY)});
 ctx.listen(ctx.picker, 'pointercancel',()=>{dragY=null;dragFromGrid=false;velocity=0;ctx.picker.style.transition='';ctx.picker.style.transform=''});
 // Mouse/pen drag-scrolls the seed grid (touch scrolls natively);
 // a drag past 8px suppresses the card click it ends on.
 let gridDrag: {grid: HTMLElement; y: number; top: number; moved: boolean}|null=null;
 ctx.listen(ctx.picker,'pointerdown',(e: PointerEvent)=>{if(e.pointerType==='touch')return;
  const grid=(e.target as HTMLElement).closest('.pickerGrid') as HTMLElement|null;if(!grid)return;
  gridDrag={grid,y:e.clientY,top:grid.scrollTop,moved:false}});
 ctx.listen(ctx.picker,'pointermove',(e: PointerEvent)=>{if(!gridDrag)return;
  const dy=e.clientY-gridDrag.y;
  if(Math.abs(dy)>8){gridDrag.moved=true;gridDrag.grid.classList.add('dragging')}
  if(gridDrag.moved)gridDrag.grid.scrollTop=gridDrag.top-dy});
 const endGrid=()=>{if(!gridDrag)return;
  if(gridDrag.moved)ctx.picker._suppressClick=Date.now();
  gridDrag.grid.classList.remove('dragging');gridDrag=null};
 ctx.listen(ctx.picker,'pointerup',endGrid);
 ctx.listen(ctx.picker,'pointercancel',endGrid)}
  return { destroy: () => ctx.destroyListeners("ui/seedPicker") };
}
