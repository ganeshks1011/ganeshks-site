// Bloom main game module. Built into index.html by build.mjs; edit here,
// not in index.html. Legacy single-file game logic migrated 2026-12-26:
// new code should be typed and split into modules (see AGENTS.md); this
// file keeps @ts-nocheck until its sections are typed incrementally.
// @ts-nocheck
import { ISO, gridPoint, cellPoly, cellCentre } from "./index";
import type { Cell, CropDef, SaveState } from "./index";
import { ATLAS_FILES, ATLAS_FRAMES, ATLAS_SIZES, PLANT_TIER, frameOf, iconHTML } from "./assets";
import { SPRITE_FACING, facingForVector, applyFacing, facingScaleX } from "./characters";
const cv=document.getElementById('c'),wrap=document.getElementById('wrap');

document.getElementById('coinIcon').innerHTML=iconHTML('coin',30);
let VW=390,VH=844,DPR=1,safeBandCache=null;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){DPR=Math.min(devicePixelRatio||1,2);VW=wrap.clientWidth;VH=wrap.clientHeight;safeBandCache=null;if(window.__pixiResize)window.__pixiResize();draw()}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,60));addEventListener('load',resize);
if(window.visualViewport)visualViewport.addEventListener('resize',resize);

const CROPS={
 wildflower:{name:'Wildflower',cost:0,sell:6,sprite:'flowers',time:'today',grow:20000,unlock:0,family:'flower',dayFlower:1},
 ichigo:{name:'Ichigo',cost:8,sell:20,sprite:'ichigo',time:'today',grow:30000,unlock:0,family:'fruit'},
 ajisai:{name:'Ajisai',cost:10,sell:24,sprite:'ajisai',time:'tomorrow',grow:45000,unlock:0,family:'flower',dayFlower:1,shade:1,ph:1},
 kabocha:{name:'Kabocha',cost:12,sell:32,sprite:'kabocha',time:'tomorrow',grow:60000,unlock:0,family:'veg',cure:1},
 edamame:{name:'Edamame',cost:14,sell:38,sprite:'edamame',time:'tomorrow',grow:70000,unlock:12,family:'legume',nitrogen:1},
 shiso:{name:'Shiso',cost:10,sell:28,sprite:'flowers',tint:0x9fd47a,time:'today',grow:40000,unlock:14,family:'herb',nitrogen:1,shade:1},
 kosumosu:{name:'Kosumosu',cost:16,sell:44,sprite:'kosumosu',time:'tomorrow',grow:80000,unlock:16,family:'flower',dayFlower:1},
 lotus:{name:'Lotus',cost:22,sell:64,sprite:'lotus',time:'tomorrow',grow:90000,unlock:18,needs:'pond',family:'water',morning:1,shade:1},
 mikan:{name:'Mikan',cost:24,sell:70,sprite:'mikan',time:'2 days',grow:110000,unlock:20,family:'fruit',cure:1},
 rice:{name:'Rice',cost:18,sell:52,sprite:'rice',time:'tomorrow',grow:85000,unlock:22,needs:'paddy',family:'grain'},
 yuzu:{name:'Yuzu',cost:32,sell:78,sprite:'yuzu',time:'2 days',grow:130000,unlock:25,family:'fruit'},
 kaki:{name:'Kaki',cost:36,sell:84,sprite:'mikan',tint:0xff9a3c,time:'2 days',grow:140000,unlock:28,family:'fruit',cure:1},
 tsubaki:{name:'Tsubaki',cost:34,sell:82,sprite:'flowers_purple',tint:0xe85d75,time:'2 days',grow:135000,unlock:30,family:'flower',dayFlower:1,shade:1},
 momiji:{name:'Momiji',cost:45,sell:123,sprite:'momiji',time:'3 days',grow:170000,unlock:35,family:'tree',tall:1},
 tea:{name:'Tea',cost:48,sell:123,sprite:'bush',tint:0xbfe3a0,time:'3 days',grow:175000,unlock:40,family:'herb',shade:1},
 moonflower:{name:'Shiro Kosumosu',cost:52,sell:104,sprite:'flowers_purple',tint:0xf6e5bd,time:'2 days',grow:150000,unlock:45,family:'flower',dayFlower:1},
 bamboo_crop:{name:'Bamboo',cost:60,sell:138,sprite:'bamboo',time:'3 days',grow:200000,unlock:50,needs:'irrigation',family:'tree',tall:1},
 sakura_crop:{name:'Sakura',cost:66,sell:147,sprite:'sakura_tree',time:'3 days',grow:210000,unlock:55,family:'tree',tall:1,dayFlower:1},
 pine:{name:'Pine',cost:72,sell:184,sprite:'bush',tint:0x5d8a5a,time:'4 days',grow:230000,unlock:60,family:'tree',tall:1},
 fuji:{name:'Fuji',cost:78,sell:159,sprite:'flowers_purple',tint:0xb79fe8,time:'3 days',grow:220000,unlock:65,family:'flower',dayFlower:1,shade:1},
 golden_ichigo:{name:'Golden Ichigo',cost:84,sell:144,sprite:'ichigo',tint:0xffd76b,time:'2 days',grow:160000,unlock:70,family:'fruit'},
 ume:{name:'Ume',cost:85,sell:197,sprite:'ume',time:'4 days',grow:240000,unlock:75,family:'tree',tall:1,dayFlower:1},
 rainbow_ajisai:{name:'Rainbow Ajisai',cost:95,sell:185,sprite:'ajisai',tint:0xf4a9c0,time:'3 days',grow:200000,unlock:85,family:'flower',dayFlower:1,shade:1,ph:1},
 sakura_ajisai:{name:'Sakura Ajisai',cost:0,sell:40,sprite:'ajisai',time:'today',grow:25000,special:true,unlock:0,family:'flower',dayFlower:1}};

// ---- plant catalog ----
// [key,name,family,form,colour,needs,cond] form drives procedural silhouette overlay.
const EXTRA_CROPS=[
['sakura_pink','Somei Sakura','tree','canopy',0xf4b8c9,'','pollinator'],['hanamizuki','Hanamizuki','tree','canopy',0xffffff,'','season'],
['tsutsuji','Tsutsuji Azalea','flower','petals5',0xe85d9a,'','shade'],['satsuki','Satsuki Azalea','flower','petals5',0xf28bb4,'','moist'],
['kiku','Kiku Chrysanthemum','flower','petals12',0xf8b500,'','season'],['himawari','Himawari Sunflower','flower','disc',0xffd23f,'','sun'],
['asagao','Asagao Morning Glory','flower','trumpet',0x6a7fd7,'','sun'],['fujibakama','Fujibakama','flower','cluster',0xb79fe8,'','pollinator'],
['higanbana','Higanbana','flower','spider',0xd74729,'','spacing'],['suisen','Suisen Daffodil','flower','trumpet',0xfff3b0,'','season'],
['tulip_jp','Tulip','flower','cup',0xe85d75,'','spacing'],['lily_yuri','Yuri Lily','flower','trumpet',0xffffff,'','shade'],
['iris_hanashobu','Hanashobu Iris','water','blade',0x7a5fd0,'pond','moist'],['suiren','Suiren Water Lily','water','pad',0xf4b8c9,'pond','moist'],
['gama','Gama Cattail','water','spike',0x8a5a2a,'pond','spacing'],['ashi','Ashi Reed','water','blade',0x7ba23f,'pond','nitrogen'],
['mizuna','Mizuna','veg','leaf',0x8fd47a,'','moist'],['komatsuna','Komatsuna','veg','leaf',0x5da85a,'','nitrogen'],
['hourensou','Hourensou Spinach','veg','leaf',0x3f8a4a,'','shade'],['daikon','Daikon Radish','veg','root',0xffffff,'','spacing'],
['ninjin','Ninjin Carrot','veg','root',0xf28c28,'','spacing'],['gobou','Gobou Burdock','veg','root',0x8a6a4a,'','nitrogen'],
['satsumaimo','Satsumaimo','veg','vine',0xb05a8a,'','sun'],['jagaimo','Jagaimo Potato','veg','mound',0xc9a86a,'','rotation'],
['tamanegi','Tamanegi Onion','veg','bulb',0xf0d9a8,'','spacing'],['ninniku','Ninniku Garlic','veg','bulb',0xffffff,'','rotation'],
['negi','Negi Spring Onion','veg','spike',0x7bc47a,'','companion'],['nira','Nira Chives','herb','spike',0x5da85a,'','companion'],
['nasu','Nasu Eggplant','veg','fruitoval',0x5a3a8a,'irrigation','moist'],['kyuri','Kyuri Cucumber','veg','vine',0x3f9a4a,'irrigation','moist'],
['tomato_jp','Tomato','veg','fruitround',0xe84a3a,'','sun'],['piman','Piman Pepper','veg','fruitoval',0x3fae5a,'','sun'],
['tougarashi','Tougarashi Chilli','veg','fruitoval',0xd74729,'','sun'],['okra','Okra','veg','spike',0x7bc47a,'','sun'],
['goya','Goya Bitter Melon','veg','vine',0x4a8a3a,'irrigation','shade'],['renkon','Renkon Lotus Root','water','pad',0xf0d9c9,'pond','moist'],
['kuwai','Kuwai Arrowhead','water','blade',0x9fd47a,'paddy','moist'],['makomo','Makomo','water','blade',0xa8c47a,'paddy','nitrogen'],
['azuki','Azuki Bean','legume','pod',0x8a3a3a,'','nitrogen'],['soramame','Soramame Broad Bean','legume','pod',0x9fd47a,'','nitrogen'],
['ingen','Ingen Green Bean','legume','vine',0x5da85a,'','companion'],['endou','Endou Pea','legume','vine',0xa8d47a,'','companion'],
['myouga','Myouga Ginger Bud','herb','spike',0xe85d9a,'','shade'],
['shouga','Shouga Ginger','herb','mound',0xf0d9a8,'','shade'],['wasabi','Wasabi','herb','leaf',0x7bc47a,'irrigation','moist'],
['mitsuba','Mitsuba','herb','leaf',0x8fd47a,'','shade'],['aojiso','Aojiso','herb','leaf',0x6ab47a,'','companion'],
['akajiso','Akajiso','herb','leaf',0xa83a5a,'','soilchem'],['sansho','Sansho Pepper','herb','cluster',0x5da85a,'','shade'],
['yomogi','Yomogi Mugwort','herb','leaf',0x9ab47a,'','spacing'],['biwa','Biwa Loquat','fruit','canopy',0xf2a83f,'','sun'],['nashi','Nashi Pear','fruit','canopy',0xe8dda8,'','pollinator'],
['ringo','Ringo Apple','fruit','canopy',0xe84a3a,'','pollinator'],['momo','Momo Peach','fruit','canopy',0xf4a9b8,'','pollinator'],
['sakuranbo','Sakuranbo Cherry','fruit','canopy',0xd73a5a,'','pollinator'],['budou','Budou Grape','fruit','vine',0x7a4a9a,'','sun'],
['ichijiku','Ichijiku Fig','fruit','canopy',0x8a5a7a,'','sun'],['zakuro','Zakuro Pomegranate','fruit','canopy',0xd74729,'','sun'],
['sudachi','Sudachi','fruit','canopy',0x9fd47a,'','moist'],['kabosu','Kabosu','fruit','canopy',0xa8d47a,'','moist'],
['amanatsu','Amanatsu','fruit','canopy',0xf8b500,'','sun'],['ginkgo','Ginkgo','tree','fan',0xf8d23f,'','spacing'],['keyaki','Keyaki Zelkova','tree','canopy',0x5da85a,'','spacing'],
['kusu','Kusu Camphor','tree','canopy',0x3f7a4a,'','shade'],['sugi','Sugi Cedar','tree','conifer',0x2f6a4a,'','spacing'],
['hinoki','Hinoki Cypress','tree','conifer',0x3a7a5a,'','moist'],['matsu','Matsu Pine','tree','conifer',0x2f5a3a,'','spacing'],
['take_shoot','Takenoko Bamboo Shoot','tree','spike',0xd9c98a,'irrigation','moist'],['wisteria_white','Shiro Fuji','flower','cascade',0xffffff,'','shade'],
['botan','Botan Peony','flower','petals12',0xe85d9a,'','spacing'],['shakuyaku','Shakuyaku Peony','flower','petals12',0xf28bb4,'','sun'],
['rindou','Rindou Gentian','flower','cup',0x4a5fd7,'','shade'],['kikyou','Kikyou Bellflower','flower','cup',0x7a6ad7,'','pollinator']];
const FORM_SPRITE={canopy:'sakura_tree',petals5:'flowers',petals12:'kosumosu',disc:'kosumosu',trumpet:'flowers_purple',
 cluster:'flowers',spider:'flowers',cup:'flowers_purple',blade:'rice',pad:'lotus',spike:'rice',leaf:'bush',
 root:'bush',vine:'bush',mound:'bush',bulb:'flowers',fruitoval:'kabocha',fruitround:'ichigo',pod:'edamame',
 fan:'momiji',conifer:'bamboo',cascade:'flowers_purple'};
const COND_TEXT={pollinator:'Likes diverse flower neighbours',season:'Loves its season',shade:'Likes shade beside tall plants',
 moist:'Likes moist soil beside water',sun:'Likes open sun, no tall neighbour',spacing:'Likes space, no same crop beside',
 nitrogen:'Feeds or follows nitrogen-rich soil',companion:'Likes a different-family neighbour',rotation:'Likes a different crop before it',
 soilchem:'Colour shifts with soil chemistry'};
EXTRA_CROPS.forEach((e,i)=>{
 const unlock=Math.min(98,10+Math.floor(i*88/EXTRA_CROPS.length));
 const cost=8+Math.floor(unlock*.75),grow=(35+unlock*2.2)*1000;
 CROPS[e[0]]={name:e[1],cost,sell:Math.round(cost*2.45),sprite:FORM_SPRITE[e[3]]||'flowers',tint:e[4],
  time:grow<70000?'today':grow<140000?'tomorrow':grow<200000?'2 days':'3 days',grow,unlock,
  family:e[2],form:e[3],colour:e[4],extra:1,needs:e[5]||undefined,cond:e[6],
  science:e[1]+': '+COND_TEXT[e[6]]+'.',
  dayFlower:e[2]==='flower'?1:undefined,tall:e[2]==='tree'?1:undefined,
  nitrogen:e[2]==='legume'?1:undefined,shade:e[6]==='shade'?1:undefined};
});
// Base crops get conditions too.
Object.entries(CROPS).forEach(([k,c],i)=>{if(!c.cond)c.cond=['pollinator','moist','shade','sun','spacing','nitrogen','season','companion'][i%8];
 if(!c.science)c.science=c.name+': '+COND_TEXT[c.cond]+'.';if(!c.form)c.form=c.family==='tree'?'canopy':c.family==='flower'?'petals5':'leaf';
 if(!c.colour)c.colour=c.tint||0xf4b8c9});
// Every plant has its own generated sprite (plant_<key> in atlas); no shared form/tint art.
Object.keys(CROPS).forEach(k=>{if(!CROPS[k].special){CROPS[k].sprite='plant_'+k;delete CROPS[k].tint}});
// Multi-harvest perennials: berries, fruit trees, herbs and trees regrow
// 3-5 times, then rest until replanted. Annuals harvest once.
// Economy: seed x2, per-harvest sell x0.7, regrow 40-60% of first grow.
function harvestsFor(k){const c=CROPS[k];if(!c||c.special)return 1;
 if(k==='ichigo'||k==='golden_ichigo')return 5;
 if(c.family==='fruit')return 4;
 if(c.family==='herb')return 3;
 if(c.family==='tree')return k==='bamboo_crop'?5:4;
 return 1}
Object.keys(CROPS).forEach(k=>{const c=CROPS[k],h=harvestsFor(k);c.harvests=h;
 if(h>1){c.perennial=1;c.regrowFrac=c.family==='herb'?.45:c.family==='tree'?.6:(k==='ichigo'||k==='golden_ichigo')?.4:.5;
  c.cost=Math.round(c.cost*2);c.sell=Math.round(c.sell*.7)}});
function isPerennial(k){return !!(CROPS[k]&&CROPS[k].harvests>1)}
function harvestsLeft(cell){if(!cell.crop||!isPerennial(cell.crop))return cell.crop?1:0;
 return cell.harvestsLeft==null?CROPS[cell.crop].harvests:cell.harvestsLeft}
function regrowMs(cell){const c=CROPS[cell.crop];
 return Math.round((S.proto?c.grow:realGrowMs(c))*c.regrowFrac*habitatFactor(cell))}
function migrateHarvests(){S.cells.forEach(c=>{if(!c.crop)return;
 if(isPerennial(c.crop)){if(c.harvestsLeft==null)c.harvestsLeft=CROPS[c.crop].harvests;
  if(c.harvestsUsed==null)c.harvestsUsed=CROPS[c.crop].harvests-c.harvestsLeft}
 else{delete c.harvestsLeft;delete c.harvestsUsed}})}
function harvestCell(cell){const k=cell.crop;
 delete cell.watered;delete cell.wateredAt;delete cell.morningFine;delete cell.ripeSince;
 delete cell.cureIntent;delete cell.crossAt;delete cell.crossDone;
 if(!isPerennial(k)){cell.crop=null;cell.stage='empty';delete cell.ripeAt;
  delete cell.harvestsLeft;delete cell.harvestsUsed;return 'annual'}
 cell.harvestsLeft=harvestsLeft(cell)-1;cell.harvestsUsed=(cell.harvestsUsed||0)+1;
 if(cell.harvestsLeft<=0){cell.stage='resting';delete cell.ripeAt;return 'resting'}
 cell.stage='young';cell.plantedAt=Date.now();cell.ripeAt=Date.now()+regrowMs(cell);
 return 'regrowing'}

// English glosses: Japanese charm, plain-English scanning + search both ways.
const GLOSS={wildflower:'Meadow flower',ichigo:'Strawberry',ajisai:'Hydrangea',kabocha:'Squash',edamame:'Soybeans',shiso:'Perilla',kosumosu:'Cosmos',lotus:'Lotus flower',mikan:'Mandarin',rice:'Rice grain',yuzu:'Citrus',kaki:'Persimmon',tsubaki:'Camellia',momiji:'Maple',tea:'Tea bush',moonflower:'White cosmos',bamboo_crop:'Bamboo grove',sakura_crop:'Cherry blossom',pine:'Pine tree',fuji:'Wisteria',golden_ichigo:'Golden strawberry',ume:'Plum blossom',rainbow_ajisai:'Rainbow hydrangea',sakura_ajisai:'Cherry hydrangea',sakura_pink:'Cherry blossom',hanamizuki:'Dogwood',fujibakama:'Thoroughwort',higanbana:'Spider lily',tulip_jp:'Tulip flower',mizuna:'Mustard greens',komatsuna:'Mustard spinach',satsumaimo:'Sweet potato',wasabi:'Japanese horseradish',mitsuba:'Japanese parsley',aojiso:'Green perilla',akajiso:'Red perilla',sudachi:'Citrus',kabosu:'Citrus',amanatsu:'Summer citrus',ginkgo:'Maidenhair tree',makomo:'Wild rice',wisteria_white:'White wisteria'};
function glossOf(k){const c=CROPS[k];if(GLOSS[k])return GLOSS[k];
 const parts=c.name.split(' ');return parts.length>1?parts.slice(1).join(' '):c.name}
function displayName(k){const c=CROPS[k],g=glossOf(k);
 return c.name.toLowerCase().includes(g.toLowerCase())?c.name:c.name+' \u00b7 '+g}
const COND_BONUS={pollinator:'beside 2+ different neighbours',season:'in its season',shade:'beside a tall plant',
 moist:'beside water',sun:'in open sun',spacing:'with space around it',nitrogen:'beside beans, in rich soil',
 companion:'beside a different family',rotation:'where a different crop grew',soilchem:'soil shifts its colour'};
const COND_SHORT={pollinator:'Likes variety',season:'Likes its season',shade:'Likes shade',
 moist:'Likes moist soil',sun:'Likes open sun',spacing:'Likes space',nitrogen:'Likes rich soil',
 companion:'Likes companions',rotation:'Likes new soil',soilchem:'Soil shifts colour'};
function cardName(k){const c=CROPS[k],g=glossOf(k);
 if(!c.name.toLowerCase().includes(g.toLowerCase()))return[c.name,g];
 const parts=c.name.split(' ');return parts.length>1?[parts[0],parts.slice(1).join(' ')]:[c.name,'']}
const COND_FILTER={pollinator:'Bees',season:'Season',shade:'Shade',moist:'Moist',sun:'Sun',
 spacing:'Space',nitrogen:'Rich soil',companion:'Companions',rotation:'New soil',soilchem:'Soil colour'};
function needsText(c){return c.needs==='pond'?'Needs pond':c.needs==='paddy'?'Needs rice paddy':
 c.needs==='irrigation'?'Needs irrigation':''}
function fmtWait(ms){if(ms<=90000)return 'in about '+Math.max(5,Math.round(ms/1000))+' seconds';
 if(ms<5400000)return 'in about '+Math.round(ms/60000)+' minutes';
 if(ms<129600000)return 'tomorrow morning';
 return 'in about '+Math.round(ms/86400000)+' days'}
function fmtCountdown(ms,ripeAt){if(ms<=0)return 'now';
 if(ms>129600000&&ripeAt){const d=new Date(ripeAt),tom=new Date();tom.setDate(tom.getDate()+1);
  const when=d.toDateString()===tom.toDateString()?'tomorrow':d.toLocaleDateString(undefined,{weekday:'long'});
  return when+' '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(' ','')}
 const sec=Math.ceil(ms/1000),h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),ss=sec%60;
 if(h)return 'in '+h+'h '+String(m).padStart(2,'0')+'m';
 if(m)return 'in '+m+'m '+String(ss).padStart(2,'0')+'s';
 return 'in '+ss+'s'}
function conditionMetFor(cell,key){const c=CROPS[key||cell.crop];if(!c)return false;if(!c)return false;const nb=neighbours(cell);
 switch(c.cond){
  case 'pollinator':return new Set(nb.filter(x=>x.crop).map(x=>x.crop)).size>=2;
  case 'season':return (key||cell.crop)===featuredCrop()||['spring','summer','autumn','winter'].indexOf(seasonNow())===([...Object.keys(CROPS)].indexOf(key||cell.crop)%4);
  case 'shade':return nb.some(x=>x.crop&&CROPS[x.crop].tall);
  case 'moist':return adjacentWater(cell);
  case 'sun':return !nb.some(x=>x.crop&&CROPS[x.crop].tall);
  case 'spacing':return !nb.some(x=>x.crop===(key||cell.crop));
  case 'nitrogen':return c.nitrogen||nb.some(x=>x.crop&&CROPS[x.crop].nitrogen);
  case 'companion':return nb.some(x=>x.crop&&CROPS[x.crop].family!==c.family);
  case 'rotation':return !nb.some(x=>x.crop&&CROPS[x.crop].family===c.family);
  case 'soilchem':return true;
  default:return false}}
function conditionMet(cell){return conditionMetFor(cell,cell.crop)}
// ---- habitat + plant milestones (council winner, LEVEL-HABITAT-COUNCIL-LOG.md) ----
// Hard habitat gates only its own plants. Soft shade/sun/moist/spacing:
// met = faster + sell bonus, unmet = slower, never fails.
const SOFT_COND=['shade','sun','moist','spacing'];
function habitatFactor(cell,key){const c=CROPS[key||cell.crop];
 if(!c||!SOFT_COND.includes(c.cond))return 1;
 return conditionMetFor(cell,key||cell.crop)?.9:1.15}
// Plant milestone: plots + grown 2 of 3 named previous-tier plants (album
// permanent), escape hatch distinct grown >= 60% of unlock, grandfathered
// saves keep everything already unlocked by plots at migration.
const PRED_CACHE={};
function predecessors(k){if(PRED_CACHE[k])return PRED_CACHE[k];
 const c=CROPS[k];if(!c||c.unlock<12)return PRED_CACHE[k]=[];
 const pool=Object.keys(CROPS).filter(x=>x!==k&&!CROPS[x].special&&CROPS[x].unlock<c.unlock
  &&(!CROPS[x].needs||CROPS[x].needs===c.needs));
 const same=pool.filter(x=>groupOf(x)===groupOf(k)).sort((a,b)=>CROPS[b].unlock-CROPS[a].unlock);
 const near=pool.filter(x=>groupOf(x)!==groupOf(k))
  .sort((a,b)=>((CROPS[b].unlock-(CROPS[b].extra?8:0))-(CROPS[a].unlock-(CROPS[a].extra?8:0))));
 return PRED_CACHE[k]=[...new Set([...same,...near])].slice(0,3)}
let _grownRef=null,_grownLen=-1,_grownCache=null;
function grownSet(){const a=S.grownEver||[];
 if(a!==_grownRef||a.length!==_grownLen){_grownRef=a;_grownLen=a.length;_grownCache=new Set(a)}
 return _grownCache}
function milestoneMet(k){const c=CROPS[k];if(!c||c.unlock<12)return true;
 if(S.grandfathered&&S.grandfathered.includes(k))return true;
 const g=grownSet();
 if(g.size>=Math.ceil(c.unlock*.6))return true; // cheap escape first
 const pred=predecessors(k);
 return pred.filter(x=>g.has(x)).length>=Math.min(2,pred.length)}
let _unlockKey='',_unlockCache={};
function isUnlocked(k){const c=CROPS[k];if(!c)return false;
 const key=S.cells.length+'|'+(S.grownEver||[]).length+'|'+(S.grandfathered||[]).length;
 if(key!==_unlockKey){_unlockKey=key;_unlockCache={}}
 if(k in _unlockCache)return _unlockCache[k];
 return _unlockCache[k]=S.cells.length>=c.unlock&&milestoneMet(k)}
function unlockReason(k){const c=CROPS[k];
 if(S.cells.length<c.unlock)return c.name+' \u00b7 '+c.unlock+' plots';
 const g=grownSet(),missing=predecessors(k).filter(x=>!g.has(x));
 return 'Grow '+missing.slice(0,2).map(x=>CROPS[x].name).join(' + ')}
function migrateMilestones(){if(S.milestoneV1)return;S.milestoneV1=1;
 S.grandfathered=Object.keys(CROPS).filter(k=>!CROPS[k].special&&S.cells.length>=CROPS[k].unlock)}
// Level = square-garden tier; seals are progress display, never a wall.
const LEVEL_TIERS=[9,16,25,36,49,64,81,100];
function gardenTier(){let lv=1;LEVEL_TIERS.forEach((t,i)=>{if(S.cells.length>=t)lv=i+1});return lv}
function levelSeals(){const lv=gardenTier(),next=LEVEL_TIERS[lv]||100;
 const habitats=new Set(S.cells.map(c=>cellType(c)).filter(t=>t!=='soil')).size;
 const animals=Object.values(S.animalFriends||{}).filter(a=>a&&a.met).length;
 return{lv,next,plots:S.cells.length,distinct:grownSet().size,habitats,animals,
  seals:[S.cells.length>=next,grownSet().size>=Math.ceil(next*.6),habitats>=Math.min(3,lv),animals>=Math.min(6,lv)]}}
function nextPlantMilestone(){return Object.keys(CROPS).filter(k=>!CROPS[k].special&&!isUnlocked(k))
 .sort((a,b)=>CROPS[a].unlock-CROPS[b].unlock)[0]||null}
const UNLOCKS=Object.entries(CROPS).filter(([,c])=>c.unlock>0).sort((a,b)=>a[1].unlock-b[1].unlock);
function gardenLevel(){return S.cells.length} // level = land owned; every level unlocks something
function nextUnlock(){return UNLOCKS.find(([,c])=>S.cells.length<c.unlock)}

// Every land level is an achievement: crop / tile / visitor / helper /
// relationship / science discovery / visual, rotating. Major = crop/tile.
const MILESTONE_MAJOR={12:'Edamame + irrigation channel',14:'Shiso',16:'Kosumosu',18:'Lotus + fish pond',20:'Mikan',22:'Rice + paddy',25:'Yuzu',28:'Kaki',30:'Tsubaki',35:'Momiji',40:'Tea',45:'Shiro Kosumosu',50:'Bamboo',55:'Sakura',60:'Pine',65:'Fuji',70:'Golden Ichigo',75:'Ume',85:'Rainbow Ajisai',100:'Grand Festival'};
const MILESTONE_MINOR={10:['Bee visitor','Different crops side by side sell for more.','kosumosu'],
11:['Garden cat','Plant herbs. Cat may visit.','animal_cat_idle'],
13:['Nitrogen roots','Beans feed neighbours.','edamame'],
15:['Frog visitor','Pond + lotus: frog visits.','animal_frog_idle'],
17:['Moist soil','Crops by water grow faster and sell for more.','droplet'],
19:['Market stall','You can sell more each day.','basket'],
21:['Sun and shade','Shade crops do better by tall plants.','bamboo'],
23:['Coati visitor','Ripe fruit: coati visits.','animal_coati_idle'],
24:['Tanuki visitor','Ripe kabocha: tanuki visits.','animal_tanuki_idle'],
26:['Photoperiod','The season crop sells for 20% more.','kosumosu'],
27:['Rabbit visitor','Leafy greens: rabbit visits.','animal_rabbit_idle'],
29:['Soil chemistry','Ajisai turns blue in acid soil, pink in alkaline.','ajisai'],
31:['Morning Fine','Day flowers sell for 20% more.','ajisai'],
32:['Cat gift','Cat brings seed packets.','sakura_sprout'],
33:['Stepping stones','Stones keep the paths dry.','stones'],
34:['Deer visitor','Blossom: deer visits.','animal_deer_idle'],
36:['Cat resident','Cat helps harvest.','animal_cat_idle'],
37:['Curing','Leave it ripe a while. It sells for more.','kabocha'],
38:['Koi','Koi in the pond now.','pond'],
39:['Shade cloth','Shade for soft leaves.','bamboo'],
41:['Butterfly visitor','Pale flowers draw butterflies.','moonflower'],
42:['Tanuki tracks','Footprints by the torii.','stones'],
43:['Garden lanterns','Lanterns line the paths.','lantern'],
44:['Cat and koi','Cat watches koi.','pond'],
46:['Butterfly visitor','More kinds of flowers, more butterflies.','flowers'],
47:['Biodiversity','6+ species: +10% sales.','flowers'],
48:['Well','Well keeps soil moist.','droplet'],
49:['Grandpa helper','Grandpa waters thirsty crops.','gardener'],
51:['Sprinkler','Watered plots grow faster.','droplet'],
52:['Bamboo shade','Bamboo shade for shade crops.','bamboo'],
53:['Songbird visitor','A songbird in the tallest tree.','momiji'],
54:['Tanuki friend','Tanuki leaves coins. He never steals.','animal_tanuki_idle'],
56:['Stone basin','A stone basin by the pond.','pond'],
57:['Mycorrhiza','Roots join up underground.','bush'],
58:['Cat on the stall','The cat brings in customers.','animal_cat_idle'],
59:['Drying rack','Kaki drying on the rack.','kaki'],
61:['Crane visitor','A crane by the quiet pond.','pond'],
62:['Garden viewing deck','A bench to sit and watch from.','lantern'],
63:['Root network','Roots share water underground.','bush'],
64:['Cat and tanuki','Cat and tanuki, getting along.','animal_cat_idle'],
66:['Sweet scent','Sweet flowers bring butterflies.','moonflower'],
67:['Bulk planting helper','Plant mix uses every crop you have.','sakura_sprout'],
68:['Visitors','More kinds of plants, more visitors.','flowers'],
69:['Rain chain','Rain runs down the chain to the soil.','droplet'],
70:['Golden Ichigo','Your garden bred this one.','ichigo'],
71:['Winter bloom','Blooms in winter.','tsubaki'],
72:['Kitten','Cat family grows.','animal_cat_idle'],
73:['Forest floor','Fallen leaves feed the soil.','momiji'],
74:['Village stall','Tanuki greets customers.','basket'],
76:['Tanuki resident','Tanuki helps planting.','animal_tanuki_idle'],
77:['Ume festival','Ume blossom, white as snow.','ume'],
78:['Bees and butterflies','Bees and butterflies everywhere.','kosumosu'],
79:['Golden koi','One koi has turned gold.','pond'],
80:['Torii trim','Golden torii trim.','torii'],
81:['Ancient pine','A very old pine.','pine'],
82:['Crane pair','Two cranes together.','pond'],
83:['Festival rehearsal','Lanterns up for the festival.','lantern'],
84:['Four seasons','A featured crop each season.','momiji'],
86:['Helpers grow','Helpers look after more rows.','gardener'],
87:['pH balance','Ajisai in every colour.','ajisai'],
88:['Dragonfly festival','Dragonflies over the pond.','droplet'],
89:['Deep mycorrhiza','Roots join across the garden.','bush'],
90:['Bamboo gate','A bamboo gate for new plots.','bamboo'],
91:['White tanuki','A white tanuki, just passing.','animal_tanuki_idle'],
92:['Three Friends of Winter','Pine, bamboo and ume, side by side.','ume'],
93:['Cat family complete','All the cats, one sunny stone.','animal_cat_idle'],
94:['Golden sprinkler','Water for every plot.','droplet'],
95:['Lotus festival','Lotus open all day.','lotus'],
96:['Biodiversity','Every visitor lives here now.','flowers'],
97:['Tea house','Tea, and a view of the garden.','torii'],
98:['Helpers all day','Helpers work the whole day.','gardener'],
99:['Garden plaque','A plaque for the garden gate.','signpost'],
100:['Grand Festival','Everyone is here.','sakura_tree']};
function milestoneFor(land){
 if(MILESTONE_MAJOR[land])return{title:MILESTONE_MAJOR[land],major:true,land:land,
  body:land===100?'Everyone is here.':(()=>{const e=Object.entries(CROPS).find(([,c])=>c.unlock===land);
   return e?'Seed '+e[1].cost+' \u00b7 ripe in '+growLabel(e[1])+' \u00b7 sells '+e[1].sell+'.':'Plant it, then sell it ripe.'})(),
  icon:(Object.values(CROPS).find(c=>c.unlock===land)||{}).sprite||'sakura_sprout',
  crop:(Object.entries(CROPS).find(([,c])=>c.unlock===land)||[])[0]};
 const m=MILESTONE_MINOR[land];if(!m)return null;
 return{title:m[0],land:land,body:m[1],icon:CROPS[m[2]]?CROPS[m[2]].sprite:m[2],major:false}}
function nextMilestone(){for(let l=S.cells.length+1;l<=100;l++){const m=milestoneFor(l);if(m)return{land:l,...m}}return null}
let discoveryQueue=[],discoveryTimer=null;
function showDiscovery(m){track('discovery',{title:String(m.title||'').slice(0,40),major:!!m.major});
 const el=document.getElementById('discovery');if(!el||!m)return;
 m.at=Date.now();
 if(!discoveryQueue.some(q=>q.title===m.title))discoveryQueue.push(m);
 if(discoveryQueue.length>3)discoveryQueue.splice(0,discoveryQueue.length-3);
 if(el.classList.contains('show'))return;
 const render=()=>{if(document.body.classList.contains('picker-open')){setTimeout(render,900);return}let cur=discoveryQueue.shift();
  while(cur&&!cur.major&&((cur.at&&Date.now()-cur.at>30000)||
   (cur.animal&&animalAttraction(ANIMALS.find(a=>a.kind===cur.animal)).state!=='staying')))
   cur=discoveryQueue.shift();
  if(!cur){el.classList.remove('show');el.innerHTML='';return}
  const predIcons=cur.crop&&!isUnlocked(cur.crop)?predecessors(cur.crop).map(x=>'<span style="display:inline-block;vertical-align:-6px;'+(grownSet().has(x)?'':'filter:grayscale(1);opacity:.45')+'">'+iconHTML(CROPS[x].sprite,30)+'</span>'+(grownSet().has(x)?'\u2713':'')).join(' '):'';
  el.innerHTML='<div class="dIcon">'+iconHTML(cur.icon,54)+'</div><div style="flex:1"><b>'+cur.title+'</b><p>'+cur.body+(predIcons?'<br>'+predIcons:'')+'</p></div>'+
   (cur.crop?'<button class="dBtn">'+(isUnlocked(cur.crop)?'Plant':'See unlock')+'</button>':'<button class="dBtn">Nice</button>');
  el.classList.add('show');pluck(cur.major?1047:880);buzz(cur.major?36:18);
  el.querySelector('.dBtn').onclick=ev=>{ev.stopPropagation();ev.preventDefault();
   suppressTapUntil=Date.now()+450;clearTimeout(discoveryTimer);
   if(cur.crop&&isUnlocked(cur.crop)){armedSeed=cur.crop;setCurrentSeed(cur.crop);setBoyMode('sow',true);syncArmed();hint(sowHintText());syncArmed()}
   else if(cur.crop){showPicker(null);
    const card=document.querySelector('#picker .seedCard[data-key="'+cur.crop+'"]');
    if(card)card._showDetail()}
   render()};
  clearTimeout(discoveryTimer);discoveryTimer=setTimeout(render,cur.major?5200:3600)};
 render()}
const SPECIAL_LAND={12:'irrigation',18:'pond',22:'paddy',30:'irrigation',45:'pond',60:'paddy',75:'irrigation',90:'pond'};
function nextLandType(){return SPECIAL_LAND[S.cells.length+1]||'soil'}
function cellType(cell){return cell.type||'soil'}
let _cellIdx=null,_cellIdxFor=null,_cellIdxLen=-1;
function cellIndex(){if(_cellIdxFor!==S.cells||_cellIdxLen!==S.cells.length){
  _cellIdx=new Map(S.cells.map((c,i)=>[c.col+','+c.row,i]));
  _cellIdxFor=S.cells;_cellIdxLen=S.cells.length}return _cellIdx}
function cellAtCoord(col,row){const i=cellIndex().get(col+','+row);
 return i===undefined?null:S.cells[i]}
function neighbours(cell){return[[1,0],[-1,0],[0,1],[0,-1]]
 .map(([dc,dr])=>cellAtCoord(cell.col+dc,cell.row+dr)).filter(Boolean)}
function adjacentWater(cell){return neighbours(cell)
 .some(c=>['pond','paddy','irrigation'].includes(cellType(c)))}
function isIrrigated(cell){return S.cells.length>=50||adjacentWater(cell)}
function canPlant(cell,key){const c=CROPS[key];
 if(!isUnlocked(key))return{ok:false,locked:true,reason:unlockReason(key)};
 if(c.needs==='pond')return cellType(cell)==='pond'?{ok:true}:{ok:false,reason:c.name+' needs pond'};
 if(c.needs==='paddy')return cellType(cell)==='paddy'?{ok:true}:{ok:false,reason:c.name+' needs a rice paddy'};
 if(c.needs==='irrigation')return(cellType(cell)==='soil'&&isIrrigated(cell))?{ok:true}:{ok:false,reason:c.name+' needs irrigation'};
 return cellType(cell)==='soil'?{ok:true}:{ok:false,reason:c.name+' needs soil'}}
function cropKeysForSheet(){return Object.keys(CROPS).filter(k=>!CROPS[k].special)
 .sort((a,b)=>CROPS[a].unlock-CROPS[b].unlock||CROPS[a].cost-CROPS[b].cost)}
// Plant groups: every plant exactly one group.
const PLANT_GROUPS=[['flower','Flowers'],['veg','Vegetables'],['fruit','Fruits'],['herb','Herbs'],['tree','Trees'],['water','Water']];
function groupOf(k){const f=CROPS[k].family;return f==='legume'?'veg':f==='grain'?'water':f}
function groupLabel(g){return (PLANT_GROUPS.find(x=>x[0]===g)||[])[1]||g}
function groupCounts(){const out={};PLANT_GROUPS.forEach(([g])=>out[g]=0);
 cropKeysForSheet().forEach(k=>out[groupOf(k)]++);return out}
function grownInGroup(g){const grown=new Set(S.grownEver||[]);
 return cropKeysForSheet().filter(k=>groupOf(k)===g&&grown.has(k)).length}
function seasonNow(){if(typeof S!=='undefined'&&S&&S.seasonPreview)return S.seasonPreview;
 const m=new Date().getMonth()+1;
 return m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter'}
function featuredCrop(){const f={spring:'ajisai',summer:'ichigo',autumn:'momiji',winter:'kabocha'}[seasonNow()];
 return(typeof S!=='undefined'&&S&&isUnlocked(f))?f:'ichigo'}
const FEATURED='ichigo';
// Land price (mechanics council): first patch scripted 40, then gentle quadratic.
// price(N owned)=round5(40+14(N-9)+0.06(N-9)^2): 55@10, 175@18, 1570@90.
function priceFor(n){if(n<=9)return 40;const d=n-9;return Math.round((40+14*d+0.06*d*d)/5)*5}
// Frontier extends the isometric diamond downhill/front first, in bands,
// forever. First buy is the front cell (2,3), sign below the bed.
const EXPANSION=(()=>{const rest=[];
 for(let row=0;row<60;row++)for(let col=0;col<60;col++){if(col<3&&row<3)continue;rest.push([col,row])}
 // Grow downhill/front first: each new band starts on the front (south)
 // edges nearest the diamond centre, then wraps to the sides and back.
 rest.sort((a,b)=>{const ba=Math.max(a[0],a[1]),bb=Math.max(b[0],b[1]);
  const ca=(a[0]===ba&&a[1]===ba)?1:0,cb=(b[0]===bb&&b[1]===bb)?1:0;
  return ba-bb||ca-cb||Math.abs(a[0]-a[1])-Math.abs(b[0]-b[1])||b[1]-a[1]});
 return rest})();
const FRONTIER=EXPANSION; // legacy name for v1 migration
const DEFAULT_GARDEN_NAME='My little garden',MAX_GARDEN_NAME=24;
function cleanGardenNameInput(v){
 return String(v||'').normalize('NFC')
  .replace(/[\u0000-\u001f\u007f]/g,' ')
  .replace(/[\u{1f000}-\u{1faff}\u{2600}-\u{27bf}\ufe0f\u200d]/gu,'')
  .replace(/[<>&"'`]/g,'').replace(/\s+/g,' ')
  .slice(0,MAX_GARDEN_NAME)}
function sanitizeGardenName(v){
 const n=cleanGardenNameInput(v).trim().replace(/^[\s.'-]+|[\s.'-]+$/g,'');
 return n||DEFAULT_GARDEN_NAME}
function gardenName(state){return sanitizeGardenName((state||S||{}).gardenName)}
function escapeHTML(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function freshState(){const now=Date.now();const mk=(c,r,crop,stage,dt)=>({col:c,row:r,crop,stage,plantedAt:now-(dt||0),ripeAt:dt?now+dt:undefined});
 return{gardenName:DEFAULT_GARDEN_NAME,coins:60,frontier:0,orderFilled:false,lastCrop:'ichigo',soldDay:'',soldCount:0,soldSpecies:{},goal:{sold:0,bought:0,planted:0,done:false},
 layout:'iso-v3',cam:{x:205,y:480,z:1},
 cells:[mk(0,0,'ichigo','ripe'),mk(1,0,'kabocha','ripe'),mk(2,0,'ajisai','ripe'),
 mk(0,1,'ichigo','young',45000),mk(1,1,'ajisai','young',60000),mk(2,1,null,'empty'),
 mk(0,2,null,'empty'),mk(1,2,'kabocha','young',75000),mk(2,2,null,'empty')]}}
let S;
try{const v2=JSON.parse(localStorage.getItem('bloom-v2'));if(v2&&v2.cells)S=v2;else{
 const v1=JSON.parse(localStorage.getItem('bloom-sprites-v1'));
 if(v1&&v1.cells){S=freshState();S.coins=v1.coins;S.frontier=v1.frontier||0;S.orderFilled=!!v1.orderFilled;
  v1.cells.forEach((c,i)=>{Object.assign(S.cells[i],c)});
  (v1.owned||[]).forEach(o=>{const f=FRONTIER[o.fi%FRONTIER.length];S.cells.push({col:f[0],row:f[1],crop:o.crop,stage:o.stage,ripeAt:o.ripeAt})});
 }else S=freshState()}}catch(e){S=freshState()}
// ---- multiple gardens: store of independent saves, one active ----
const GARDENS_KEY='bloom-gardens-v1',MAX_GARDENS=12;
let gardenStore=null,activeGardenId=null;
function newGardenId(){return 'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function cloneState(st){return JSON.parse(JSON.stringify(st))}
// Per-garden serialized cache: a save in one garden must not re-stringify
// every other garden. Keyed by updatedAt; the three in-place mutations
// (rename inactive, delete, undo-delete) delete their entry explicitly.
const gardenJson=new Map();
function gardenEntry(g){const hit=gardenJson.get(g.id);
 if(hit&&hit.updatedAt===g.updatedAt)return hit.json;
 const json=JSON.stringify(g);gardenJson.set(g.id,{updatedAt:g.updatedAt,json});return json}
function persistGardens(){try{localStorage.setItem(GARDENS_KEY,
 '{"activeId":'+JSON.stringify(gardenStore.activeId)+',"gardens":['+
 gardenStore.gardens.map(gardenEntry).join(',')+']}')}catch(e){}}
function activeGarden(){return gardenStore?gardenStore.gardens.find(g=>g.id===activeGardenId):null}
function normalizeState(st){st.gardenName=sanitizeGardenName(st.gardenName);
 if(!st.goal||typeof st.goal!=='object')st.goal={sold:0,bought:0,planted:0,done:false};
 const seen=new Set();st.cells=(st.cells||[]).filter(c=>{const k=c.col+','+c.row;
  if(seen.has(k))return false;seen.add(k);return true});
 st.frontier=Math.max(0,st.cells.length-9);st.proto=!!window.__bloomDev;
 st.lastCrop=st.lastCrop||'ichigo';st.currentSeed=st.currentSeed||st.lastCrop;
 st.soldDay=st.soldDay||'';st.soldCount=st.soldCount||0;st.soldSpecies=st.soldSpecies||{};
 st.grownEver=st.grownEver||[];
 st.cells.forEach(c=>{if(c.crop&&!st.grownEver.includes(c.crop))st.grownEver.push(c.crop)});
 if(st.layout!=='iso-v3'||!st.cam){st.layout='iso-v3';st.cam={x:205,y:480,z:1}}
 return st}
(function initGardens(){
 try{const raw=JSON.parse(localStorage.getItem(GARDENS_KEY));
  if(raw&&Array.isArray(raw.gardens)&&raw.gardens.length&&
   raw.gardens.every(g=>g&&g.id&&g.state&&Array.isArray(g.state.cells))){
   gardenStore=raw;
   activeGardenId=raw.gardens.some(g=>g.id===raw.activeId)?raw.activeId:raw.gardens[0].id;
   S=cloneState(activeGarden().state);return}}catch(e){}
 // migrate the existing single garden (bloom-v2 / v1 / fresh) as garden one
 const id=newGardenId(),now=new Date().toISOString();
 gardenStore={activeId:id,gardens:[{id,createdAt:now,updatedAt:now,state:cloneState(S)}]};
 activeGardenId=id;persistGardens()})();
S.gardenName=sanitizeGardenName(S.gardenName);
if(!S.goal)S.goal={sold:0,bought:0,planted:0,done:false};
{const seen=new Set();S.cells=S.cells.filter(c=>{const k=c.col+','+c.row;if(seen.has(k))return false;seen.add(k);return true});
 S.frontier=Math.max(0,S.cells.length-9);if((S.goal.tier||0)>10){S.goal={sold:0,bought:0,planted:0,tier:0,done:false}}S.goal.baseSold=S.goal.baseSold||0;S.goal.baseBought=S.goal.baseBought||0;S.goal.basePlanted=S.goal.basePlanted||0;delete S.timePreview;S.cells.forEach(c=>{if(c.dawnBonus){c.morningFine=true;delete c.dawnBonus}});migrateHarvests();migrateMilestones();S.proto=!!window.__bloomDev;try{clampRipeAt()}catch(e){}S.lastCrop=S.lastCrop||'ichigo';S.currentSeed=S.currentSeed||S.lastCrop||'ichigo';S.soldDay=S.soldDay||'';S.soldCount=S.soldCount||0;S.soldSpecies=S.soldSpecies||{};S.grownEver=S.grownEver||[];S.cells.forEach(c=>{if(c.crop&&!S.grownEver.includes(c.crop))S.grownEver.push(c.crop)});if(S.layout!=='iso-v3'){S.layout='iso-v3';S.cam={x:205,y:480,z:1}}}
let visitMode=false,ownGardenBackup=null;
let bulkDepth=0; // bulk ops save once at the end, not per cell
let saveDepth=0,saveDirty=false,panSeenCache=null;
// One action = one save: inner one-shot saves (checkRequest, setCurrentSeed,
// animal flags) defer to the outermost action instead of each rewriting
// byte-identical payloads. Garden switch/create are NOT batched: their
// outgoing save must land before S changes hands.
function withSaveBatch(fn){saveDepth++;try{return fn()}
 finally{saveDepth--;if(!saveDepth&&saveDirty){saveDirty=false;save()}}}
function save(){if(visitMode||bulkDepth)return;
 if(saveDepth){saveDirty=true;return}
 try{const str=JSON.stringify(S),g=activeGarden();
  if(g){g.state=JSON.parse(str);g.updatedAt=new Date().toISOString();
   if(Object.keys(g).length===4)gardenJson.set(g.id,{updatedAt:g.updatedAt,json:
    '{"id":'+JSON.stringify(g.id)+',"createdAt":'+JSON.stringify(g.createdAt)+
    ',"updatedAt":'+JSON.stringify(g.updatedAt)+',"state":'+str+'}'});
   gardenStore.activeId=activeGardenId;persistGardens()}
  localStorage.setItem('bloom-v2',str)}catch(e){}}
save(); // sync migrated/normalized active garden into the store + mirror
function activateGarden(id,skipSave){const g=gardenStore.gardens.find(x=>x.id===id);
 if(!g)return false;
 if(!skipSave&&!visitMode)save(); // current S belongs to the outgoing garden
 activeGardenId=id;gardenStore.activeId=id;
 S=normalizeState(cloneState(g.state));visitMode=false;ownGardenBackup=null;
 if(typeof visitNonce!=='undefined')visitNonce=null;
 document.getElementById('visitBar').style.display='none';
 try{migrateHarvests()}catch(e){}try{migrateMilestones()}catch(e){}
 try{migrateAnimalFriends(true)}catch(e){}try{clampRipeAt()}catch(e){}
 S.cells.map(c=>c.crop).filter(Boolean).forEach(ensureCropAtlas);
 armedSeed=null;selected=null;chain={n:0,at:0};particles=[];
 if(typeof boy!=='undefined'&&boy){boy.queue=[];boy.task=null;boy.path=[];boy.action=0;
  const h=boyHome();boy.x=h.x;boy.y=h.y}
 save();frameGarden(false);syncCurrentSeed();syncGardenNameUI();syncArmed();syncMarket();draw();
 document.title=gardenName()+' \u00b7 Bloom';return true}
function uniqueGardenName(base){const names=new Set(gardenStore.gardens.map(g=>gardenName(g.state)));
 let name=sanitizeGardenName(base);if(!names.has(name))return name;
 for(let i=2;i<99;i++){const cand=sanitizeGardenName(
   (name.slice(0,MAX_GARDEN_NAME-String(i).length-1)+' '+i).trim());
  if(!names.has(cand))return cand}return name}
function createGarden(state,name,source){
 if(gardenStore.gardens.length>=MAX_GARDENS){toast(MAX_GARDENS+' gardens is plenty','signpost');return null}
 if(!visitMode)save();
 const now=new Date().toISOString(),id=newGardenId();
 const st=state?cloneState(state):freshState();
 st.gardenName=uniqueGardenName(name||(state?st.gardenName:null)||
  ('Garden '+(gardenStore.gardens.length+1)));
 gardenStore.gardens.push({id,createdAt:now,updatedAt:now,state:normalizeState(st)});
 persistGardens();activateGarden(id,true);
 track('garden_create',{count:gardenStore.gardens.length,source:source||'new'});
 return id}
let selected=null,armedSeed=null,boyMode='harvest',boyModeManual=false,particles=[],ripples=[],reveal=null,chain={n:0,at:0},bee={x:0,y:0,t:0},camTarget=null;
function readyCount(){return S.cells.filter(c=>c.stage==='ripe'&&c.crop).length}
function price(){return priceFor(S.cells.length)}
function demandCap(){return Math.max(20,S.cells.length)} // one full-field harvest sells clean
function speciesCap(){return Math.max(8,S.cells.length)}
function demandValue(cell){const today=new Date().toDateString();
 if(S.soldDay!==today){S.soldDay=today;S.soldCount=0;S.soldSpecies={}}
 const full=S.soldCount<demandCap()&&(S.soldSpecies[cell.crop]||0)<speciesCap();
 S.soldCount++;S.soldSpecies[cell.crop]=(S.soldSpecies[cell.crop]||0)+1;
 if(full)return sellValue(cell);
 return Math.max(CROPS[cell.crop].cost+1,Math.floor(sellValue(cell)*.8))}
function bonusBreakdown(cell){const c=CROPS[cell.crop],parts=[];
 const add=(n,p)=>parts.push([n,p]);
 if(cell.crop===featuredCrop())add('season',20);
 if(adjacentWater(cell))add('moist',20);
 const nb=neighbours(cell),species=new Set(nb.filter(x=>x.crop).map(x=>x.crop));
 if(S.cells.length>=10&&species.size>=2)add('bee',20);
 if(nb.some(x=>x.crop&&CROPS[x.crop].nitrogen))add('rich soil',20);
 if(c.shade&&nb.some(x=>x.crop&&CROPS[x.crop].tall))add('shade',15);
 if(new Set(S.cells.map(x=>x.crop).filter(Boolean)).size>=6)add('variety',10);
 if(S.cells.length>=57&&nb.some(x=>x.crop&&CROPS[x.crop].family===c.family))add('roots',10);
 if(cell.morningFine||cell.dawnBonus)add('morning',20);
 if(conditionMet(cell))add('bonus',15);
 if(c.cure&&cell.ripeSince&&Date.now()-cell.ripeSince>realGrowMs(c)*.5)add('cured',20);
 const total=Math.min(60,parts.reduce((s,p)=>s+p[1],0));
 return{parts,total}}
function nibbleLevel(cell){return Math.max(0,Math.min(3,cell.nibble||(cell.nibbled?1:0)))}
function nibbleCut(cell){return nibbleLevel(cell)*10} // % off, cap 30
function baseSellValue(cell){const b=bonusBreakdown(cell);
 return Math.min(Math.round(CROPS[cell.crop].sell*(1+b.total/100)*(1+marketPremium(cell.crop)/100)),
  Math.round(CROPS[cell.crop].sell*2.1))}
function sellValue(cell){const base=baseSellValue(cell),cut=nibbleCut(cell);
 if(!cut)return base;
 const floor=Math.max(1,CROPS[cell.crop].cost+1); // never zero, always profit
 return Math.max(floor,Math.round(base*(1-cut/100)))}
/* Market: one plant at a time, 8h deterministic rotation (date+window
   hash, no server). Seed discount OR ripe premium, never a penalty:
   prices revert to base at expiry, missing it costs nothing. */
const MARKET_MS=45*60e3; // 45m cycle: 20-30m event + gap
function marketHash(n){let h=2166136261;const str='bloom-market-'+n;
 for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function marketOffer(now){now=now||Date.now();const win=Math.floor(now/MARKET_MS);
 const h=marketHash(win);
 const dur=(20+(h%11))*60e3; // 20-30 min, deterministic per window
 const startsAt=win*MARKET_MS,endsAt=startsAt+dur;
 if(now>=endsAt)return null; // rotation gap: base prices, no FOMO loss
 const ekey=win+'|'+S.cells.length+'|'+(S.grownEver||[]).length;
 if(marketOffer._k!==ekey){marketOffer._k=ekey;
  marketOffer._e=Object.keys(CROPS).filter(k=>!CROPS[k].special&&CROPS[k].cost>0&&isUnlocked(k)).sort()}
 const eligible=marketOffer._e;
 if(!eligible.length)return null;
 const crop=eligible[h%eligible.length];
 let kind=((h>>8)%2===0)?'discount':'premium';
 if(kind==='premium'&&typeof S!=='undefined'&&S.cells){
  const actionable=S.cells.some(c=>c.crop===crop&&
   (c.stage==='ripe'||(c.ripeAt&&c.ripeAt<=endsAt)));
  if(!actionable)kind='discount'}
 return{crop,kind,win,startsAt,endsAt,dur,
  pct:kind==='discount'?40:50}}
function marketLeft(o,now){return Math.max(0,(o?o.endsAt:0)-(now||Date.now()))}
function fmtMarketLeft(ms){const sec=Math.max(0,Math.ceil(ms/1000));
 return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
function seedCost(k){const c=CROPS[k];if(!c)return 0;const o=marketOffer();
 return(o&&o.kind==='discount'&&o.crop===k)?Math.max(1,Math.round(c.cost*.6)):c.cost}
function marketPremium(k){const o=marketOffer();
 return(o&&o.kind==='premium'&&o.crop===k)?50:0}
function sellPriceFor(k){const c=CROPS[k];if(!c)return 0;
 return Math.round(c.sell*(1+marketPremium(k)/100))}
function priceLine(k){const c=CROPS[k],buy=seedCost(k),sell=sellPriceFor(k);
 return 'Seed '+iconHTML('coin',16,true)+' '+buy+' \u00b7 Sells '+
  iconHTML('basket',18,true)+' '+sell+(c.harvests>1?' each<br>'+c.harvests+' harvests \u00b7 '+(sell*c.harvests)+' in all':'')}
let marketWinSeen=null;
let _marketBtn=null,_marketCd=null,_marketSheetEl=null;
function syncMarket(){const o=marketOffer(),b=_marketBtn||(_marketBtn=document.getElementById('marketBtn'));if(!b)return;
 if(!o){b.style.display='none';b.classList.remove('urgent');return}
 b.style.display='flex';b.classList.toggle('urgent',marketLeft(o)<=3*60e3);
 if(marketWinSeen!==null&&marketWinSeen!==o.win){
  track('market_rotate',{crop:o.crop,kind:o.kind});
  if(localStorage.getItem('bloom-market-note')==='on'&&'Notification' in window&&Notification.permission==='granted')
   try{new Notification('Bloom market',{body:CROPS[o.crop].name+(o.kind==='discount'?' seeds -40%':' ripe +50%')})}catch(e){}
  if(picker.classList.contains('open'))picker._refresh&&picker._refresh()}
 marketWinSeen=o.win;
 const arrow=o.kind==='discount'?'\u2193':'\u2191';
 const mKey=o.win+'|'+o.crop+'|'+o.kind;
 const leftTxt=fmtMarketLeft(marketLeft(o));
 if(b._mKey!==mKey){b._mKey=mKey;
  b.innerHTML=iconHTML(CROPS[o.crop].sprite,26,true)+
   '<span class="mDeal">'+(o.kind==='discount'?'\u2193 40%':'\u2191 50%')+'</span>'+
   '<span class="mTime">'+leftTxt+'</span>';b._mt=b.querySelector('.mTime')}
 else if(b._mt&&b._mt.textContent!==leftTxt)b._mt.textContent=leftTxt;
 const mAria='Market: '+CROPS[o.crop].name+
  (o.kind==='discount'?' seeds 40% off':' ripe sells 50% more')+
  ', seed '+seedCost(o.crop)+' coins, ripe sells '+sellPriceFor(o.crop)+
  ', '+leftTxt+' left';
 if(b._mAria!==mAria){b._mAria=mAria;b.setAttribute('aria-label',mAria);b.title=mAria}}
const idleStart=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:3000}):setTimeout(fn,1200);
idleStart(()=>setInterval(()=>{if(!document.hidden)syncMarket()},1000));
function showMarket(){const o=marketOffer();if(!o)return;const c=CROPS[o.crop];
 const arrow=o.kind==='discount'?'\u2193':'\u2191';
 const ripeN=S.cells.filter(x=>x.crop===o.crop&&x.stage==='ripe').length;
 const deal=(base,now)=>now!==base?'<s>'+base+'</s> \u2192 <b>'+now+'</b>':'<b>'+now+'</b>';
 const price=iconHTML('coin',20,true)+' '+deal(c.cost,seedCost(o.crop))+
  ' \u00b7 '+iconHTML('basket',20,true)+' '+deal(c.sell,sellPriceFor(o.crop))+
  (c.harvests>1?' \u00d7'+c.harvests+' = '+(sellPriceFor(o.crop)*c.harvests):'')+
  (ripeN?' \u00b7 '+ripeN+' ripe':'');
 const note=o.kind==='discount'?'Seeds cost less until the timer ends. Ripe in '+growLabel(c)+'.'
  :ripeN?ripeN+' ripe here. Sell before the timer ends.'
  :realGrowMs(c)<=marketLeft(o)?'No ripe '+c.name+' yet. Plant now, ripe in '+growLabel(c)+', before the deal ends.'
  :'No ripe '+c.name+' yet. Too late for this deal. Plant for next time.';
 document.getElementById('marketBody').innerHTML=
  '<div class="marketHero">'+iconHTML(c.sprite,64)+
  '<div><div class="mName">'+displayName(o.crop)+
  ' <span style="color:#c73e1d">'+arrow+' '+o.pct+'%</span></div>'+
  '<div class="mNote">'+note+'</div></div></div>'+
  '<div class="chipRow"><span class="chip">'+price+'</span>'+
  '<span class="chip">Ends in <span id="marketCountdown">'+
  fmtMarketLeft(marketLeft(o))+'</span></span></div>';
 const btn=document.getElementById('marketActionBtn');
 btn.innerHTML=o.kind==='discount'
  ?iconHTML('sakura_sprout',24,true)+' Plant \u00b7 '+iconHTML('coin',20,true)+' '+seedCost(o.crop)
  :ripeN?iconHTML('basket',24,true)+' Harvest \u00b7 '+ripeN
  :'No ripe '+c.name+' to sell';
 btn.disabled=o.kind==='premium'&&!ripeN;
 btn.style.opacity=btn.disabled?.55:1;
 btn.onclick=()=>{track('market_action',{crop:o.crop,kind:o.kind});
  if(o.kind==='discount'){closeSheets();armedSeed=o.crop;setCurrentSeed(o.crop);
   setBoyMode('sow',true);syncArmed();hint('Tap empty soil')}
  else{closeSheets();setBoyMode('harvest',true);
   const ripe=S.cells.filter(x=>x.crop===o.crop&&x.stage==='ripe');
   ripe.forEach(cell=>{const p=cellCentre(cell),sp=toScreen(p[0],p[1]);sell(cell,sp[0],sp[1])});
   frameGarden(true)}};
 openSheet('marketSheet')}
document.getElementById('marketBtn').onclick=()=>{const o=marketOffer();if(!o)return;
 track('market_tap',{crop:o.crop,kind:o.kind});showMarket()};
setInterval(()=>{const e=_marketCd&&_marketCd.isConnected?_marketCd:(_marketCd=document.getElementById('marketCountdown'));
 if(e&&(_marketSheetEl||(_marketSheetEl=document.getElementById('marketSheet'))).classList.contains('open')){
  const o=marketOffer(),txt=fmtMarketLeft(marketLeft(o));if(e.textContent!==txt)e.textContent=txt}},1000);
function ripeIchigo(){return S.cells.filter(c=>c.crop==='ichigo'&&c.stage==='ripe')}
function syncCurrentSeed(){let k=(typeof armedSeed!=='undefined'&&armedSeed&&CROPS[armedSeed])?armedSeed:(S.currentSeed||'ichigo');
 if(!CROPS[k]||!isUnlocked(k))k='ichigo';
 if(CROPS[k].cost>0&&S.coins<CROPS[k].cost&&!(S.giftSeeds&&S.giftSeeds[k]>0)){k='wildflower';
  if(typeof armedSeed!=='undefined'&&armedSeed&&armedSeed!=='wildflower')armedSeed='wildflower';
  if(!S.lowCoinToasted){S.lowCoinToasted=1;setTimeout(()=>toast('Wildflower is free','coin'),60)}}
 else if(S.coins>=20)S.lowCoinToasted=0;
 S.currentSeed=k;const c=CROPS[k];
 const b=document.getElementById('seedsBtn');
 const cost=(S.giftSeeds&&S.giftSeeds[k]>0)?'FREE':seedCost(k)?String(seedCost(k)):'FREE';
 b.innerHTML=iconHTML(c.sprite,38)+'<span class="costBadge">'+cost+'</span>';
 b.setAttribute('aria-label','Choose seed, '+c.name+', '+(cost==='FREE'?'free':cost+' coins'))}
function setCurrentSeed(k){S.currentSeed=k;S.lastCrop=k;syncCurrentSeed();save()}
// Sow badge counts only truly empty plots the current seed can go in:
// resting perennials, occupied plots and wrong-habitat plots never count.
function sowSeedKey(){return (typeof armedSeed!=='undefined'&&armedSeed&&CROPS[armedSeed])?
 armedSeed:(S.currentSeed||'ichigo')}
function sowTargets(key){key=key||sowSeedKey();
 return S.cells.filter(c=>c.stage==='empty'&&!c.crop&&canPlant(c,key).ok)}
function emptyByType(){const out={soil:0,pond:0,paddy:0,irrigation:0};
 S.cells.forEach(c=>{if(c.stage==='empty'&&!c.crop)out[cellType(c)]++});return out}
function sowOtherEmpty(){const key=sowSeedKey(),needs=CROPS[key].needs;
 const e=emptyByType();
 // the badge beside the main count: empty plots for the other habitat
 return needs==='pond'?{n:e.soil+e.irrigation,kind:'soil'}
  :{n:e.pond+e.paddy,kind:'pond'}}
function modeCounts(){let water=0,harvest=0,empty=0;
 for(const c of S.cells){if(c.stage==='empty'&&!c.crop)empty++;
  else if(c.crop&&c.stage==='ripe')harvest++;
  else if(c.crop&&(c.stage==='sprout'||c.stage==='young')&&!c.watered)water++}
 return{sow:sowTargets().length,water,harvest,empty}}
function thirstyTargets(){return S.cells.filter(c=>c.crop&&
 (c.stage==='sprout'||c.stage==='young')&&!c.watered)}
let sowFocusKey=null,waterFocusKey=null;
function jumpToNextThirsty(){
 const targets=thirstyTargets().slice()
  .sort((a,b)=>(a.row+a.col)-(b.row+b.col)||a.col-b.col);
 if(!targets.length){hint('All watered');buzz(12);return null}
 let i=targets.findIndex(c=>c.col+','+c.row===waterFocusKey);
 i=(i+1)%targets.length;
 const cell=targets[i];waterFocusKey=cell.col+','+cell.row;
 const c=cellCentre(cell);jumpTo(c[0],c[1],Math.max(S.cam.z,.95));
 hint('Thirsty '+CROPS[cell.crop].name+' \u00b7 '+(i+1)+' of '+targets.length+
  ' \u00b7 tap droplet to water');
 pluck(740);buzz(8);draw();return cell}
function bulkWater(){if(visitMode){toast('Visiting','lantern');return 0}
 const targets=thirstyTargets();if(!targets.length){toast('All watered','droplet');return 0}
 let n=0;bulkBoy=true;bulkDepth++;targets.forEach(cell=>{if(waterCell(cell,true))n++});
 bulkDepth--;bulkBoy=false;
 if(n){actionToast('watered',n,0,n+' watered');pluck(740);buzz(16);
  targets.slice(0,6).forEach(cell=>boyVisit(cell,'water'))}
 save();syncModeUI();draw();return n}
function sowHintText(){const key=sowSeedKey(),needs=CROPS[key].needs;
 if(!sowTargets(key).length){
  const other=sowOtherEmpty();
  if(other.n&&other.kind==='pond')return 'Empty pond \u00b7 tap it for water seeds';
  if(other.n)return 'Empty soil \u00b7 pick a soil seed';
  return 'No empty plots \u00b7 buy a plot'}
 return needs==='pond'?'Tap the pond':needs==='paddy'?'Tap the rice paddy':'Tap empty soil'}
function jumpToNextSowTarget(){
 const targets=sowTargets().slice().sort((a,b)=>(a.row+a.col)-(b.row+b.col)||a.col-b.col);
 if(!targets.length){hint(sowHintText());buzz(12);return null}
 let i=targets.findIndex(c=>c.col+','+c.row===sowFocusKey);
 i=(i+1)%targets.length;
 const cell=targets[i];sowFocusKey=cell.col+','+cell.row;
 const c=cellCentre(cell);jumpTo(c[0],c[1],Math.max(S.cam.z,.95));
 const kind=cellType(cell)==='pond'?'Empty pond':cellType(cell)==='paddy'?'Empty rice paddy':'Empty soil';
 hint(kind+' \u00b7 '+(i+1)+' of '+targets.length+' \u00b7 tap sow again for next');
 pluck(659);buzz(8);draw();return cell}
function suggestedMode(n){n=n||modeCounts();
 return n.harvest?'harvest':n.sow?'sow':n.water?'water':'sow'}
function syncModeUI(n){n=n||modeCounts();const sug=suggestedMode(n);
 const setA=(b,k,v)=>{if(b.getAttribute(k)!==v)b.setAttribute(k,v)};
 document.querySelectorAll('.modeBtn').forEach(b=>{const m=b.dataset.mode;
  b.classList.toggle('sel',m===boyMode);
  b.classList.toggle('suggested',m===sug&&m!==boyMode);
  setA(b,'aria-pressed',m===boyMode?'true':'false');
  const badge=b.querySelector('.badge'),bt=String(n[m]),bd=n[m]?'block':'none';
  if(badge.textContent!==bt)badge.textContent=bt;
  if(badge.style.display!==bd)badge.style.display=bd;
  if(m==='harvest')setA(b,'aria-label','Harvest, '+n.harvest+
   ' ripe crop'+(n.harvest===1?'':'s')+'. Tap again to find them');
  if(m==='water')setA(b,'aria-label','Water, '+n.water+
   ' thirsty crop'+(n.water===1?'':'s')+'. Tap again to find them');
  if(m==='sow'){const other=sowOtherEmpty(),pb=document.getElementById('badgeSowPond');
   if(pb){const pd=other.n?'flex':'none';
    if(pb.style.display!==pd)pb.style.display=pd;
    pb.classList.toggle('solo',!n.sow);
    const ph=iconHTML(other.kind==='pond'?'droplet':'sakura_sprout',15)+other.n;
    if(pb._html!==ph){pb._html=ph;pb.innerHTML=ph}}
   setA(b,'aria-label','Sow, '+n.sow+' empty '+
    (CROPS[sowSeedKey()].needs==='pond'?'pond':'soil')+' plot'+(n.sow===1?'':'s')+
    (other.n?', plus '+other.n+' empty '+other.kind+' plot'+(other.n===1?'':'s'):'')+
    '. Tap again to find them')}})}
function setBoyMode(mode,manual){if(mode!==boyMode)track('mode_change',{mode:mode,manual:!!manual});boyMode=mode;boyModeManual=!!manual;
 if(mode==='sow')armedSeed=S.currentSeed||armedSeed||'ichigo';
 syncModeUI();
 if(typeof drawBoyTool==='function'&&typeof boy!=='undefined'&&boy&&!boy.actionKind)
  drawBoyTool(mode==='sow'?'plant':mode,S.currentSeed)}
function syncArmed(n){if(armedSeed&&S.currentSeed!==armedSeed)syncCurrentSeed();syncModeUI(n)}
function syncLevelBtn(){const L=levelSeals(),b=document.getElementById('levelBtn');if(!b)return;
 const ln=document.getElementById('levelNum'),lt='Lv '+L.lv;
 if(ln.textContent!==lt)ln.textContent=lt;
 b.querySelectorAll('.petals i').forEach((el,i)=>el.classList.toggle('on',!!L.seals[i]));
 const tiers=[9,16,25,36,49,64,81,100],cur=tiers[L.lv-1]||9,next=tiers[L.lv]||100;
 const prog=L.lv>=8?1:Math.max(0,Math.min(1,(L.plots-cur)/(next-cur)));
 const bar=document.querySelector('#levelProg i'),bw=Math.round(prog*100)+'%';
 if(bar&&bar.style.width!==bw)bar.style.width=bw;
 const la='Level '+L.lv+', '+L.plots+' of '+next+' plots, tap for milestones';
 if(b.getAttribute('aria-label')!==la)b.setAttribute('aria-label',la)}
function showLevel(){syncLevelBtn();const L=levelSeals(),npm=nextPlantMilestone(),grown=grownSet();
 document.getElementById('levelTitle').textContent='Level '+L.lv;
 const seal=(icon,done,label)=>'<div class="seal'+(done?' done':'')+'" role="img" aria-label="'+label+(done?' done':'')+'">'+iconHTML(icon,34)+'<span class="'+(done?'ck':'todo')+'">'+(done?'\u2713':'\u25cb')+'</span><small>'+label+'</small></div>';
 const pred=npm?predecessors(npm):[];
 const plantGoal=Math.ceil(L.next*.6),habGoal=Math.min(3,L.lv),aniGoal=Math.min(6,L.lv);
 const capped=(cur,goal)=>Math.min(cur,goal)+'/'+goal;
 const predGated=npm&&S.cells.length>=CROPS[npm].unlock&&pred.some(x=>!grown.has(x));
 document.getElementById('levelBody').innerHTML=
  '<div class="stonePath">'+LEVEL_TIERS.map((t,i)=>'<div class="stone'+(i+1<L.lv?' done':i+1===L.lv?' cur':'')+'" role="img" aria-label="Level '+(i+1)+(i+1<L.lv?', done':i+1===L.lv?', current':'')+'">'+(i+1)+'</div>').join('')+'</div>'+
  '<div class="sealRow">'+
  seal('signpost',L.seals[0],capped(L.plots,L.next)+' plots')+seal('sakura_sprout',L.seals[1],capped(L.distinct,plantGoal)+' plants')+
  seal('pond',L.seals[2],capped(L.habitats,habGoal)+(habGoal===1?' habitat':' habitats'))+seal('animal_cat_idle',L.seals[3],capped(L.animals,aniGoal)+(aniGoal===1?' animal':' animals'))+'</div>'+
  (predGated?'<p class="predHint">Grow these first</p>':'')+
  (npm?'<div class="predRow"><div class="pred" aria-label="Next: '+CROPS[npm].name+'">'+iconHTML(CROPS[npm].sprite,44)+'<small>'+CROPS[npm].name+'</small></div>'+
   pred.map(x=>'<div class="pred'+(grown.has(x)?' done':'')+'" aria-label="'+CROPS[x].name+(grown.has(x)?' grown':'')+'"><span class="'+(grown.has(x)?'':'grey')+'">'+iconHTML(CROPS[x].sprite,40)+'</span>'+(grown.has(x)?'<span class="ck">\u2713</span>':'')+'<small>'+CROPS[x].name+'</small></div>').join('')+'</div>':'');
 openSheet('levelSheet');track('level_view',{level:L.lv})}
let hudSig='';function syncHUD(){syncLevelBtn();const mc=modeCounts(),ich=ripeIchigo().length;
 const sig=[S.coins,mc.harvest,S.cells.length,price(),S.goal.sold,S.goal.bought,S.goal.planted,S.goal.tier,ich,armedSeed,boyMode,mc.sow,mc.water,window.__festivalActive?1:0].join('|');if(sig===hudSig)return;hudSig=sig;syncRequestBadge();
 if(!boyModeManual){const sug=suggestedMode(mc);
  if(sug!==boyMode){boyMode=sug;try{if(boy&&!boy.actionKind)drawBoyTool(boyMode==='sow'?'plant':boyMode,S.currentSeed)}catch(e){}}}
 syncArmed(mc);const coinEl=document.getElementById('coins');
 coinEl.textContent=S.coins>=999500?(Math.round(S.coins/100000)/10).toFixed(1).replace('.0','')+'M':S.coins>=10000?Math.floor(S.coins/1000)+'k':S.coins>=1000?(Math.floor(S.coins/100)/10).toFixed(1).replace('.0','')+'k':S.coins;
 document.getElementById('coinPill').setAttribute('aria-label',S.coins+' coins');
 const r=mc.harvest,el=document.getElementById('ready');
 el.textContent='READY · '+r;el.style.display='none';
 if(r){const rc=S.cells.find(c=>c.stage==='ripe'),cc=cellCentre(rc),sp=toScreen(cc[0],cc[1]);
  el.style.left=Math.max(76,Math.min(VW-76,sp[0]))+'px';el.style.top=Math.max(150,Math.min(VH-190,sp[1]-58))+'px'}
 
 const g=S.goal;const gt=goalTargets();document.getElementById('goal').innerHTML=' GOAL '+(g.tier?''+g.tier+' ':'')+'<br>Sell '+Math.min(g.sold-(g.baseSold||0),gt.sell)+'/'+gt.sell+' Buy '+Math.min(g.bought-(g.baseBought||0),gt.buy)+'/'+gt.buy+' Plant '+Math.min(g.planted-(g.basePlanted||0),gt.plant)+'/'+gt.plant;
 document.getElementById('orderChip').innerHTML=S.orderFilled?' AIKO\'S ORDER<br>Thank you ':
  'AIKO '+Math.min(ich,2)+'/2<br>52 coins';
 if(S.cells.length>=18)document.getElementById('hint').style.opacity=0;
 {const h=document.getElementById('hint');
  if(h.textContent==='Tap ripe crop'&&!S.cells.some(c=>c.crop))h.textContent='Tap empty soil'}
 const hb=document.getElementById('harvestAllBtn'),pb=document.getElementById('plantAllBtn'),
  wb=document.getElementById('waterAllBtn');
 const thirsty=mc.water;
 const showHarvest=r>=6,showWater=!showHarvest&&thirsty>=6;
 const plan=(!showHarvest&&!showWater&&S.cells.length>=18&&mc.empty>=6)?bulkPlantPlan():[];
 const empty=plan.length;
 const showPlant=!showHarvest&&!showWater&&empty>=6&&S.cells.length>=18;
 if(wb){wb.style.display=showWater?'block':'none';
  if(showWater){wb.innerHTML=iconHTML('droplet',30)+'<span class="bulkAll">All</span>';
   wb.setAttribute('aria-label','Water all '+thirsty+' thirsty crops')}}
 hb.style.display=showHarvest?'block':'none';
 if(showHarvest){const swipe=r>6&&!window.__festivalActive;
  hb.innerHTML=iconHTML('basket',30)+'<span class="bulkAll">'+(swipe?'Swipe':'All')+'</span>';
  hb.setAttribute('aria-label',swipe
   ?'Harvest festival: tap to swipe '+r+' ripe crops, tap again to harvest all'
   :'Harvest all '+r+' ripe crops')}
 pb.style.display=showPlant?'block':'none';
 // Reserve the bulk slot: mode buttons must not jump when All appears.
 if(!showHarvest&&!showWater&&!showPlant){
  hb.style.display='block';hb.style.visibility='hidden';
  hb.setAttribute('aria-hidden','true');hb.tabIndex=-1}
 else{hb.style.visibility='';hb.removeAttribute('aria-hidden');hb.tabIndex=0}
 if(showPlant){pb.innerHTML=iconHTML('sakura_sprout',30)+'<span class="bulkAll">All</span>';
  pb.setAttribute('aria-label','Plant '+empty+' empty plots, about '+plan.reduce((t,[,k])=>t+seedCost(k),0)+' coins')}
 if(S.cells.length>=16)drawMinimap();
}
let toastBusy=false,toastAgg=null,toastLockUntil=0,toastHideTimer=null,
 toastPendingTimer=null,toastLastText='',toastLastAt=0;
function toastIcon(t){const x=String(t).toLowerCase();
 const animal=['coati','cat','frog','tanuki','rabbit','deer'].find(a=>x.includes(a));
 if(animal)return 'animal_'+animal+'_idle';
 if(/water|droplet|pond|koi|fish/.test(x))return 'droplet';
 if(/bee|pollen|flower|bloom/.test(x))return 'flowers';
 if(/sold|harvest|basket|festival|ripe/.test(x))return 'basket';
 if(/link|copied|visit|home screen/.test(x))return 'signpost';
 if(/plot|soil/.test(x))return 'soil_a';
 if(/seed|plant|sprout|packet/.test(x))return 'sakura_sprout';
 if(/coin|free|wildflower/.test(x))return 'coin';
 return 'sakura_sprout'}
// Toasts show immediately. Rapid actions fold into one updating toast
// (planted/watered/harvested/ripe + coins). Priority: high (errors,
// confirmations) replaces anything and holds briefly; normal replaces
// low; low (ripe notes) never interrupts and goes stale instead of queueing.
function toastPriority(t){
 if(/failed|did not|not a |no |keep one|plenty|wrong|too big|unavailable|already|full|needs|visiting|locked|undo|deleted|loaded|restored|copied|is back|replaces/i.test(t))
  return 'high';
 if(/ ripe$|ripe ·|curious|leaving|welcome back/i.test(t))return 'low';
 return 'normal'}
function showToastNow(t,icon,aria,holdMs){
 const e=document.getElementById('toast');
 e.innerHTML='<span class="tIcon">'+iconHTML(icon||toastIcon(t),24)+'</span><span>'+t+'</span>';
 e.setAttribute('aria-label',aria||t);e.classList.add('show');toastBusy=true;
 toastLastText=t;toastLastAt=Date.now();
 document.getElementById('hint').style.opacity=0;
 clearTimeout(toastHideTimer);
 toastHideTimer=setTimeout(hideToast,holdMs||1500)}
function hideToast(){
 const e=document.getElementById('toast');
 e.classList.remove('show');toastBusy=false;toastAgg=null;toastLockUntil=0}
function aggText(a){
 const total=a.planted+a.watered+a.harvested+a.ripe;
 if(total===1&&a.detail)return a.detail;
 const parts=[];
 if(a.planted)parts.push(a.planted+' planted');
 if(a.watered)parts.push(a.watered+' watered');
 if(a.harvested)parts.push(a.harvested+' harvested');
 if(a.ripe)parts.push(a.ripe+' ripe');
 if(a.coins)parts.push('+'+a.coins+' coins');
 return parts.join(' \u00b7 ')}
function aggIcon(a){
 return a.harvested?'basket':a.watered?'droplet':a.ripe&&!a.planted?'basket':'sakura_sprout'}
function actionToast(kind,n,coins,detail){
 const now=Date.now();
 if(!toastAgg||now-toastAgg.lastAt>2600||now-toastAgg.firstAt>5000)
  toastAgg={planted:0,watered:0,harvested:0,ripe:0,coins:0,detail:'',lastAt:now,firstAt:now};
 toastAgg[kind]+=n||1;toastAgg.coins+=coins||0;
 if(detail)toastAgg.detail=detail;
 toastAgg.lastAt=now;
 const text=aggText(toastAgg);
 if(now<toastLockUntil){
  // a high-priority toast is holding; show the aggregate right after,
  // still fresh, instead of queueing stale messages behind it
  clearTimeout(toastPendingTimer);
  toastPendingTimer=setTimeout(()=>{
   if(toastAgg&&Date.now()-toastAgg.lastAt<4000)
    showToastNow(aggText(toastAgg),aggIcon(toastAgg),null,1900);
   else toastAgg=null},toastLockUntil-now+30);
  return}
 showToastNow(text,aggIcon(toastAgg),null,1400)}
function toast(t,icon,aria,opts){
 const pri=(opts&&opts.priority)||toastPriority(t),now=Date.now();
 if(pri==='low'){
  if(toastBusy&&now<toastLockUntil)return; // never interrupt, never queue stale
  if(toastAgg&&now-toastAgg.lastAt<2600){
   if(/ripe/i.test(t))actionToast('ripe',1,0,t);return} // animal notes drop, never fold as ripe
  if(toastBusy)return;
  toastAgg={planted:0,watered:0,harvested:0,ripe:1,coins:0,detail:t,lastAt:now,firstAt:now};
  showToastNow(t,icon,aria,1800);return}
 if(t===toastLastText&&now-toastLastAt<900&&toastBusy)return; // same note, already up
 clearTimeout(toastPendingTimer);
 if(pri==='high'){
  const agg=toastAgg&&now-toastAgg.lastAt<2600?toastAgg:null;
  toastAgg=null;toastLockUntil=now+1300;
  showToastNow(t,icon,aria,1900);
  if(agg){toastAgg=agg;clearTimeout(toastPendingTimer);
   toastPendingTimer=setTimeout(()=>{
    if(toastAgg===agg&&Date.now()-agg.lastAt<5000)
     showToastNow(aggText(agg),aggIcon(agg),null,1900);
    else if(toastAgg===agg)toastAgg=null},1330)}
  return}
 if(now<toastLockUntil){clearTimeout(toastPendingTimer);
  toastPendingTimer=setTimeout(()=>showToastNow(t,icon,aria,1500),toastLockUntil-now+30);return}
 toastAgg=null;toastLockUntil=0;
 showToastNow(t,icon,aria,1500)}
let hintSeq=0;
function hint(t){const e=document.getElementById('hint'),seq=++hintSeq;e.textContent=t;
 if(toastBusy){clearTimeout(e._t);
  e._t=setTimeout(()=>{if(seq===hintSeq)hint(t)},900);return}
 e.style.opacity=1;clearTimeout(e._t);
 e._t=setTimeout(()=>{if(seq===hintSeq)e.style.opacity=0},5200)}
function clearToast(){clearTimeout(toastHideTimer);clearTimeout(toastPendingTimer);
 hideToast();hintSeq++;
 const e=document.getElementById('hint');clearTimeout(e._t);e.style.opacity=0}
function buzz(ms){try{if(navigator.vibrate)navigator.vibrate(ms||12)}catch(e){}}
let AC=null;const SCALE=[523,587,659,784,880,1047,1175,1319];
function pluck(f){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
 const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f||660;
 g.gain.setValueAtTime(.12,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.35);
 o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+.36)}catch(e){}}
// ---- original procedural Japanese garden music (no recorded track) ----
// Koto-like plucks on a yo pentatonic scale + breathy shakuhachi-like long
// tones, generated live with WebAudio. Starts only after a user tap.
let musicOn=true;try{musicOn=localStorage.getItem('bloom-music')!=='off'}catch(e){}
let musicStarted=false,musicTimer=null,musicStep=0,musicNextAt=0,musicMaster=null;
const KOTO=[293.66,329.63,392,440,493.88,587.33,659.25,783.99,880]; // D E G A B
const KOTO_PHRASE=[4,5,7,5,4,2,4,-1,3,4,5,4,2,1,2,-1,4,5,8,7,5,4,5,-1,2,1,0,1,2,-1,-1,-1];
function musicGraph(){AC=AC||new(window.AudioContext||window.webkitAudioContext)();
 if(musicMaster)return musicMaster;
 musicMaster=AC.createGain();musicMaster.gain.value=.16;
 const verb=AC.createConvolver(),len=AC.sampleRate*1.8,buf=AC.createBuffer(2,len,AC.sampleRate);
 for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
 verb.buffer=buf;const wet=AC.createGain();wet.gain.value=.35;
 musicMaster.connect(AC.destination);musicMaster.connect(verb);verb.connect(wet);wet.connect(AC.destination);
 return musicMaster}
function kotoNote(f,at,vol){const o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();
 o.type='triangle';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2;
 fl.type='lowpass';fl.frequency.setValueAtTime(3200,at);fl.frequency.exponentialRampToValueAtTime(700,at+.5);
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.008);
 g.gain.exponentialRampToValueAtTime(.0001,at+1.15);
 const g2=AC.createGain();g2.gain.value=.28;
 o.connect(fl);o2.connect(g2);g2.connect(fl);fl.connect(g);g.connect(musicGraph());
 o.start(at);o2.start(at);o.stop(at+1.2);o2.stop(at+1.2)}
function shakuhachiNote(f,at){const o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();
 o.type='sine';o.frequency.setValueAtTime(f*.985,at);o.frequency.linearRampToValueAtTime(f,at+.5);
 const vib=AC.createOscillator(),vg=AC.createGain();vib.frequency.value=4.6;vg.gain.value=f*.006;
 vib.connect(vg);vg.connect(o.frequency);
 fl.type='bandpass';fl.frequency.value=f*2;fl.Q.value=.7;
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.16,at+.55);
 g.gain.setValueAtTime(.16,at+1.7);g.gain.linearRampToValueAtTime(0,at+2.6);
 o.connect(fl);fl.connect(g);g.connect(musicGraph());
 o.start(at);vib.start(at);o.stop(at+2.7);vib.stop(at+2.7)}
function musicSchedule(){if(!musicOn||document.hidden)return;
 while(musicNextAt<AC.currentTime+.45){const at=Math.max(musicNextAt,AC.currentTime+.03);
  const idx=KOTO_PHRASE[musicStep%KOTO_PHRASE.length];
  if(idx>=0)kotoNote(KOTO[idx],at,.5);
  if(musicStep%16===0)shakuhachiNote(KOTO[0]/2*(musicStep%32===0?1:1.5),at);
  if(musicStep%8===4)kotoNote(KOTO[0]/2,at,.34); // soft bass string
  musicStep++;musicNextAt=at+.42}}
function startMusic(){if(!musicOn||document.hidden)return;
 try{musicGraph();if(AC.state==='suspended')AC.resume();
  if(!musicStarted){musicStarted=true;musicNextAt=AC.currentTime+.08}
  if(!musicTimer)musicTimer=setInterval(musicSchedule,180);musicSchedule()}catch(e){}}
function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null}
 if(AC&&AC.state==='running')AC.suspend()}
function syncMusicUI(){const b=document.getElementById('musicBtn');
 if(b){b.setAttribute('aria-pressed',musicOn?'true':'false');
  const sl=document.getElementById('musicSlash');if(sl)sl.style.display=musicOn?'none':'';
  b.style.opacity=musicOn?'1':'.55'}
 const m=document.getElementById('musicMenuBtn');
 if(m){m.textContent='Music '+(musicOn?'On':'Off');
  m.setAttribute('aria-pressed',musicOn?'true':'false')}}
function setMusic(on){musicOn=on;try{localStorage.setItem('bloom-music',on?'on':'off')}catch(e){}
 syncMusicUI();if(on)startMusic();else stopMusic();
 toast(on?'Music on':'Music off','lantern')}
document.addEventListener('pointerdown',()=>{document.body.classList.remove('kbd');if(musicOn&&!musicStarted)startMusic()},{once:false});
document.addEventListener('keydown',e=>{if(e.key==='Tab')document.body.classList.add('kbd')});
document.addEventListener('touchstart',()=>{if(musicOn&&!musicStarted)startMusic()},{passive:true});

// ---- true isometric geometry: 96x48 (2:1) diamond cells ----
// col steps down-right (+48,+24), row steps down-left (-48,+24), matching
// the paddy diamond. gridPoint is the top vertex of cell (col,row).
// ISO/gridPoint/cellPoly/cellCentre: src/geometry.ts (typed, unit-testable)
// Layout cache: bounds/frontier/decor/name sign are pure functions of the
// plot positions, which only change when a plot is bought (cells grows) or
// a different garden becomes active (new cells array / garden id).
let _layoutCache=null;
function computeFrontierCell(){const owned=new Set(S.cells.map(c=>c.col+','+c.row));
 // Edge-adjacent only: the ghost diamond must share an edge with the
 // garden, never hang off a corner (expansion order alone picks the
 // diagonal band cell first).
 const adjacent=f=>[[1,0],[-1,0],[0,1],[0,-1]]
  .some(([dc,dr])=>owned.has((f[0]+dc)+','+(f[1]+dr)));
 for(const f of EXPANSION)
  if(!owned.has(f[0]+','+f[1])&&adjacent(f))return{col:f[0],row:f[1]};
 for(const f of EXPANSION)if(!owned.has(f[0]+','+f[1]))return{col:f[0],row:f[1]};
 return{col:14,row:40}}
function layoutCache(){
 if(_layoutCache&&_layoutCache.cells===S.cells&&
    _layoutCache.n===S.cells.length&&_layoutCache.gid===activeGardenId)
  return _layoutCache;
 const frontier=computeFrontierCell();
 let pts=[];S.cells.forEach(c=>pts.push(...cellPoly(c.col,c.row)));
 pts.push(...cellPoly(frontier.col,frontier.row));
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const bounds={minX:Math.min(...xs),maxX:Math.max(...xs),
  minY:Math.min(...ys),maxY:Math.max(...ys)};
 const cx=(bounds.minX+bounds.maxX)/2,fp=cellCentre(frontier);
 // Front edge on the grass, opposite the BUY sign: never inside the plots,
 // never behind crops. Board top sits below the front plot tips.
 const side=fp[0]<=cx?1:-1;
 const nameSign=[cx+side*Math.max(118,(bounds.maxX-bounds.minX)*.30),
  bounds.maxY+58];
 _layoutCache={cells:S.cells,n:S.cells.length,gid:activeGardenId,bounds,
  frontier,frontierPos:fp,nameSign,decor:computeDecor(bounds)};
 return _layoutCache}
function gardenBounds(){return layoutCache().bounds}
function frontierCell(){return layoutCache().frontier}
function frontierPos(){return layoutCache().frontierPos}
function toScreen(x,y){return[(x-S.cam.x)*S.cam.z+VW/2,(y-S.cam.y)*S.cam.z+VH*.52]}
function toWorld(sx,sy){return[(sx-VW/2)/S.cam.z+S.cam.x,(sy-VH*.52)/S.cam.z+S.cam.y]}
const MAX_ZOOM=2.6;
function frameMetrics(){const b=gardenBounds();
 const early=S.cells.length<=18;
 // content: crop/decor tops to the front-edge name + BUY signs, so home
 // framing centres the whole garden in the band with no dead grass below.
 const np=nameSignPos(),fp=frontierPos();
 const contentLeft=Math.min(b.minX-66,np[0]-nameSignWidth()/2-8,fp[0]-signWidth()/2-8);
 const contentRight=Math.max(b.maxX+58,np[0]+nameSignWidth()/2+8,fp[0]+signWidth()/2+8);
 const cx=(contentLeft+contentRight)/2;
 const contentTop=b.minY-64;
 const contentBottom=Math.max(b.maxY+96,np[1]+34,fp[1]+96);
 const contentCy=(contentTop+contentBottom)/2;
 const w=(contentRight-contentLeft)+(early?36:64),h=contentBottom-contentTop;
 const band=safeBand();
 // Tablet/desktop: fill the width (bed larger, less empty grass).
 const zCap=VW>=700?1.7:1.28;
 const fill=S.cells.length<=18?1.08:1.18;
 const fitZ=Math.min(zCap,Math.min(VW/w*fill,band.height/h*1.06));
 const zFloor=S.cells.length>=64?.55:S.cells.length>=36?.48:0;
 const z=Math.min(zCap,Math.max(fitZ,zFloor));
 return{cx,contentCy,band,fitZ,z}}
// Zoom floor follows the home framing continuously (no tier jumps when a
// plot is bought): at minimum zoom the garden is still readable and the
// name/BUY signs stay apart.
function minZoom(){return frameMetrics().fitZ*.55}
function clampZoom(z){return Math.max(minZoom(),Math.min(MAX_ZOOM,z))}
function safeInset(name){try{return parseFloat(
 getComputedStyle(document.documentElement).getPropertyValue(name))||0}catch(e){return 0}}
// Visible band between HUD+toast (top) and bottom controls: the garden,
// name sign and BUY sign must all live inside it at home framing.
// Cached; resize() clears it (insets only change with the viewport).
function safeBand(){if(safeBandCache)return safeBandCache;
 const top=164+safeInset('--safe-top');
 const bottom=VH-80-safeInset('--safe-bottom');
 return safeBandCache={top,bottom,height:Math.max(220,bottom-top),center:(top+bottom)/2}}
function frameGarden(animate){const m=frameMetrics();
 const cy=m.contentCy-(m.band.center-VH*.52)/m.z;
 camTarget={x:m.cx,y:cy,z:m.z};homeCam={x:m.cx,y:cy,z:m.z};
 if(!animate||reduced){S.cam={...camTarget};camTarget=null}}

// ---- PixiJS renderer (WebGL): backdrop/forest/grass/soil/crops/landmarks/particles ----
let horizonY=198,baseHorizon=198,homeCam={x:205,y:470},parX=0,parY=0;
function backdropParallax(){const dx=-(S.cam.x-homeCam.x)*S.cam.z,dy=-(S.cam.y-homeCam.y)*S.cam.z;
 parX=Math.max(-16,Math.min(16,dx*.04));parY=Math.max(-8,Math.min(6,dy*.03));
 return{parX,parY,dx,dy}}
function seeded(n){let x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)}
function computeDecor(b){const cx=(b.minX+b.maxX)/2;
 return [['stones',cx+13,b.minY-42,62],['lantern',cx+47,b.minY-68,34],['sakura_tree',b.minX+17,b.minY-60,132],['torii',cx,b.minY-70,82],
 ['bamboo',b.maxX-11,b.minY-56,96],['pond',b.maxX+30,b.minY+80,104],['lantern',b.minX-21,b.minY-4,38],
 ['bush',b.minX-37,Math.max(566,b.maxY+30),64],['flowers_bush',b.maxX-13,Math.max(700,b.maxY+140),60],
 ['flowers',b.minX-5,592,42],['rocks',cx+87,b.minY-26,46],['stones',b.maxX-39,Math.max(600,b.maxY+60),58],
 ['lantern',b.maxX+7,Math.max(656,b.maxY+110),42],
 ['stones',b.minX+3,Math.max(752,b.maxY+170),120],['bush',b.minX+77,Math.max(742,b.maxY+160),84]]}
function decorList(){return layoutCache().decor}
function beePos(){const ripe=S.cells.filter(c=>c.stage==='ripe'&&(c.crop==='ajisai'||c.crop==='ichigo'));
 const t=Date.now()/900;let base;
 if(ripe.length>=2){const a=cellCentre(ripe[0]),b=cellCentre(ripe[1]),k=(Math.sin(t)+1)/2;
  base=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-112]}
 else if(ripe.length===1){const a=cellCentre(ripe[0]);base=[a[0]+Math.sin(t*2)*34,a[1]-112+Math.cos(t*3)*8]}
 else base=[195+Math.sin(t)*90,350+Math.cos(t*1.7)*22];
 bee.x=base[0];bee.y=base[1];return base}
const BIOME_SOIL=[0x765039,0x765039,0x7a5a3a,0x6e5638,0x6b4f36,0x7d5c35,0x755234,0x68502f,0x5f4c2e];
let app=null,TEX={},backdropTex=null,sceneSig='',decorSig='',animCrops=[],progressRings=[];
let L={};let ambientDecor=[],dropletBadges=[]; // layers
let frameEMA=16,slowFrames=0,pixiReady=false;
function sprite(name,w){if(!TEX[name])name=TEX['plant_'+name]?'plant_'+name:'flowers';
 const sp=new PIXI.Sprite(TEX[name]);const f=frameOf(name);
 sp.anchor.set(.5,1);sp.scale.set(w/f[3]);return sp}
let grassTex=null;
function makeGrassTexture(){
 if(grassTex)return grassTex;
 const S2=256,cv2=document.createElement('canvas');cv2.width=S2;cv2.height=S2;
 const g=cv2.getContext('2d');g.fillStyle='#8b9a44';g.fillRect(0,0,S2,S2);
 const wrap=fn=>{for(const ox of[-S2,0,S2])for(const oy of[-S2,0,S2])fn(ox,oy)};
 // soft colour patches (wrapped so the tile is seamless)
 const patchCols=['#7f9040','#96a44a','#a3ae52','#849843','#8fa248'];
 for(let i=0;i<46;i++){const x=seeded(i*7+1)*S2,y=seeded(i*7+2)*S2,r=22+seeded(i*7+3)*54;
  g.fillStyle=patchCols[i%patchCols.length];g.globalAlpha=.34;
  wrap((ox,oy)=>{g.beginPath();g.ellipse(x+ox,y+oy,r,r*.55,seeded(i)*3,0,7);g.fill()})}
 g.globalAlpha=1;
 // pixel tuft blades, wrapped
 const bladeCols=['#5d7742','#405535','#6e863a','#a9b75e','#c5c879','#7ba23f'];
 g.lineWidth=2;g.lineCap='round';
 for(let i=0;i<1100;i++){const x=seeded(i*3+11)*S2,y=seeded(i*3+12)*S2;
  const h=4+seeded(i*3+13)*7,lean=(seeded(i*5+1)-.5)*5;
  g.strokeStyle=bladeCols[i%bladeCols.length];g.globalAlpha=.5+seeded(i*9)*.5;
  wrap((ox,oy)=>{g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+lean,y+oy-h);g.stroke()})}
 g.globalAlpha=1;
 // tiny light flecks
 g.fillStyle='#d6da8a';
 for(let i=0;i<130;i++){const x=seeded(i*13+4)*S2,y=seeded(i*13+5)*S2;
  g.globalAlpha=.25+seeded(i)*.4;wrap((ox,oy)=>g.fillRect(x+ox,y+oy,2,2))}
 g.globalAlpha=1;
 grassTex=PIXI.Texture.from(cv2);return grassTex}
function buildGrass(){
 const g=L.grass;g.removeChildren();
 // Infinite seamless field: one tiling sprite, no diamond tiles, no seams, no island.
 const base=new PIXI.TilingSprite({texture:makeGrassTexture(),width:10000,height:8000});
 base.position.set(-4700,-3200);base.tileScale.set(.5);g.addChild(base);
 const gb=gardenBounds();
 for(let i=0;i<110;i++){const x=-760+seeded(i*3)*1900,y=-260+seeded(i*3+1)*2100;
  if(x>gb.minX-46&&x<gb.maxX+46&&y>gb.minY-96&&y<gb.maxY+46)continue;
  const sp=sprite(i%13===0?'flowers_purple':(i%9===0?'flowers':(i%3===0?'tuft':'tuft')),i%9===0?30:34+seeded(i*7)*12);
  sp.alpha=.88;sp.position.set(x,y);g.addChild(sp)}}
function buildBackdrop(){baseHorizon=0;horizonY=0} // field only: no sky/mountains/forest horizon
function soilGraphics(){
 const cont=new PIXI.Container();
 const g=new PIXI.Graphics();cont.addChild(g);
 const ov=new PIXI.Graphics(); // overlays drawn after soil sprites
 const f=frontierCell(),fp=cellPoly(f.col,f.row).flat();
 S.cells.forEach(cell=>{
  const pts=cellPoly(cell.col,cell.row),flat=pts.flat();
  const fresh=cell.freshUntil&&Date.now()<cell.freshUntil,ct=cellType(cell);
  g.poly(flat).fill(ct==='pond'?0x276c7b:ct==='paddy'?0x3d8ab5:
   fresh?0x986344:(BIOME_SOIL[Math.min(cell.row,BIOME_SOIL.length-1)]||0x765039));
  if(ct==='irrigation'){const c0=cellCentre(cell);
   // Channel band clipped to the diamond, over the soil sprite: a clean
   // water strip, not blue strokes peeking out from under the texture.
   ov.poly([c0[0]-36,c0[1]-6,c0[0]+36,c0[1]-6,c0[0]+48,c0[1],
    c0[0]+36,c0[1]+6,c0[0]-36,c0[1]+6,c0[0]-48,c0[1]])
    .fill({color:0x3d8ab5,alpha:.92});
   ov.poly([c0[0]-30,c0[1]-2.5,c0[0]+30,c0[1]-2.5,c0[0]+40,c0[1],
    c0[0]+30,c0[1]+2.5,c0[0]-30,c0[1]+2.5,c0[0]-40,c0[1]])
    .fill({color:0x9fd4ee,alpha:.9})}
  if(ct==='paddy'){
   // Flooded paddy: soft water sheen + earthen bund. Seedlings come from
   // the paddy sprite; no hand-drawn stroke scribble on top.
   for(let i=1;i<4;i++){const v=i/4,
    a=gridPoint(cell.col,cell.row+v),b=gridPoint(cell.col+1,cell.row+v);
    ov.moveTo(a[0]+10,a[1]).lineTo(b[0]-10,b[1])
     .stroke({width:3,color:0x9fd4ee,alpha:.4})}
   ov.poly(flat).stroke({width:5,color:0x986344,alpha:.9})}
  // checker tint so neighbouring plots read as separate diamonds, not one deck
  g.poly(flat).fill({color:(cell.col+cell.row)%2?0xf6e5bd:0x39251f,alpha:.15});
  const c=cellCentre(cell);
  if(ct==='soil'||ct==='irrigation'){
   const variant=['soil_a','soil_b','soil_c','soil_d'][Math.floor(seeded(cell.col*7+cell.row*13)*4)%4];
   const sp=sprite(variant,97);sp.anchor.set(.5,.5);sp.position.set(c[0],c[1]);
   if(fresh)sp.tint=0xffd9a8;
   cont.addChild(sp)}
  // tilled furrows + clods over the sprite: soil texture at any zoom.
  // Furrow lines run along the col axis, clipped by the diamond width.
  if(ct==='soil'||ct==='irrigation'){
   for(let i=1;i<5;i++){const t=i/5,
     ax=pts[0][0]+(pts[3][0]-pts[0][0])*t,ay=pts[0][1]+(pts[3][1]-pts[0][1])*t,
     bx=pts[1][0]+(pts[2][0]-pts[1][0])*t,by=pts[1][1]+(pts[2][1]-pts[1][1])*t,
     ix=(bx-ax)*.07,iy=(by-ay)*.07;
    ov.moveTo(ax+ix,ay+iy).lineTo(bx-ix,by-iy)
     .stroke({width:2.8,color:0x4a3120,alpha:.38});
    ov.moveTo(ax+ix,ay+iy+2.8).lineTo(bx-ix,by-iy+2.8)
     .stroke({width:1.4,color:0xc79a63,alpha:.32})}
   for(let i=0;i<14;i++){const a=seeded(cell.col*41+cell.row*7+i*3),
     b=seeded(cell.col*7+cell.row*43+i*5),dx=(a-.5)*72,dy=(b-.5)*30;
     if(Math.abs(dx)/46+Math.abs(dy)/23>0.92)continue;
     ov.ellipse(c[0]+dx,c[1]+dy,2.6+seeded(i+cell.col)*2.4,1.5)
      .fill({color:i%3?0x5d3d27:0xa97c4f,alpha:.5})}}
  g.poly(flat).stroke({width:3,color:0x3d2817,alpha:.8});
  ov.poly([c[0],c[1]-19,c[0]+38,c[1],c[0],c[1]+19,c[0]-38,c[1]])
   .stroke({width:1.2,color:0xf6e5bd,alpha:.16});
  if(selected!==null&&S.cells[selected]===cell)
   ov.poly(flat).stroke({width:3,color:0xe9b842,alpha:1});
  if(typeof boyMode!=='undefined'&&boyMode==='sow'&&cell.stage==='empty'&&!cell.crop){
   if(canPlant(cell,sowSeedKey()).ok)
    ov.poly(flat).stroke({width:3.5,color:0xffd76b,alpha:.95});
   else if(ct==='pond'||ct==='paddy')
    ov.poly(flat).stroke({width:3,color:0x7ec8e3,alpha:.9})}
  if(cell.stage==='empty'&&!cell.crop){
   if(ct==='pond'||ct==='paddy'){const mk=sprite(ct==='pond'?'lotus':'rice',30);
    mk.position.set(c[0],c[1]+7);mk.alpha=.8;cont.addChild(mk)}
   else{ // empty soil: a clear planting mound at the diamond centre
    ov.ellipse(c[0],c[1]+3,15,7).fill({color:0x8a5f3a,alpha:.85});
    ov.ellipse(c[0],c[1]+1,11,5).fill({color:0xa97c4f,alpha:.9});
    ov.circle(c[0],c[1],2.6).fill({color:0xf6e5bd,alpha:.95})}}
 });
 // BUY ghost last, exact frontier diamond, so its outline is never covered
 // by neighbouring soil sprites and stays aligned with the sign post.
 ov.poly(fp).fill({color:0x8a9a5a,alpha:.38});
 ov.poly(fp).fill({color:0x765039,alpha:.28});
 {const fc0=cellCentre(f);
  ov.poly([fc0[0],fc0[1]-17,fc0[0]+34,fc0[1],fc0[0],fc0[1]+17,fc0[0]-34,fc0[1]])
   .stroke({width:1.6,color:0xf6e5bd,alpha:.55});
  // highlight the edge shared with the garden so it reads as attached land
  const owned=new Set(S.cells.map(cc=>cc.col+','+cc.row));
  const edgeFor={'1,0':[1,2],'-1,0':[3,0],'0,1':[2,3],'0,-1':[0,1]};
  for(const k in edgeFor){const[dc,dr]=k.split(',').map(Number);
   if(!owned.has((f.col+dc)+','+(f.row+dr)))continue;
   const[a,b]=edgeFor[k];
   ov.moveTo(fp[a*2],fp[a*2+1]).lineTo(fp[b*2],fp[b*2+1])
    .stroke({width:6,color:0xffd76b,alpha:.95});break}}
 ov.poly(fp).stroke({width:3.5,color:0xf6e5bd,alpha:.98});
 ov.poly(fp).stroke({width:1.5,color:0xe9b842,alpha:.9});
 {const fc=cellCentre(f);
  fp.forEach(pt=>{const dx=fc[0]-pt[0],dy=fc[1]-pt[1],L2=Math.hypot(dx,dy)||1;
   ov.moveTo(pt[0]+dx/L2*4,pt[1]+dy/L2*4)
    .lineTo(pt[0]+dx/L2*16,pt[1]+dy/L2*16)
    .stroke({width:4,color:0xe9b842,alpha:.95})});
  const lk=sprite('lock',22);lk.anchor.set(.5,.5);
  lk.position.set(fc[0],fc[1]+2);lk.alpha=.85;cont.addChild(lk)}
 cont.addChild(ov);
 return cont}
function applyCropTint(sp,cell){const c=CROPS[cell.crop];
 if(c.ph){const k=Math.floor(seeded(cell.col*3+cell.row*7)*3)%3;
  sp.tint=[0x8fb4f0,0xffffff,0xf7b8c9][k]} // acid blue / neutral purple / alkaline pink
}

function formOverlay(cell,size){const c=CROPS[cell.crop],g=new PIXI.Graphics(),col=c.colour||0xf4b8c9;
 const n={petals5:5,petals12:12,disc:14,cluster:7,cascade:9}[c.form]||0;
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=size*.34;
  g.ellipse(Math.cos(a)*r,-size*.62+Math.sin(a)*r*.55,size*.12,size*.07).fill({color:col,alpha:.85})}
 if(c.form==='disc')g.circle(0,-size*.62,size*.20).fill(0x8a5a2a);
 if(c.form==='trumpet'||c.form==='cup')g.poly([-size*.22,-size*.85,size*.22,-size*.85,size*.10,-size*.45,-size*.10,-size*.45]).fill(col);
 if(c.form==='spider')for(let i=0;i<8;i++){const a=i/8*Math.PI;g.moveTo(0,-size*.6).lineTo(Math.cos(a)*size*.5,-size*.6-Math.sin(a)*size*.35).stroke({width:2.5,color:col})}
 if(c.form==='blade'||c.form==='spike')for(let i=-2;i<=2;i++)g.moveTo(i*6,8).quadraticCurveTo(i*9,-size*.6,i*13,-size*(.85+Math.abs(i)*.06)).stroke({width:3.5,color:col});
 if(c.form==='pad')g.ellipse(0,4,size*.52,size*.20).fill({color:0x3f9a5a,alpha:.95});
 if(c.form==='root'||c.form==='bulb')g.ellipse(0,6,size*.20,size*.30).fill(col);
 if(c.form==='fruitoval'||c.form==='fruitround'||c.form==='pod')for(let i=-1;i<=1;i++)g.ellipse(i*size*.28,-size*.28,size*.16,size*.24).fill(col);
 if(c.form==='fan')for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.35;g.circle(Math.cos(a)*size*.42,-size*.55+Math.sin(a)*size*.42,size*.15).fill(col)}
 if(c.form==='conifer')g.poly([0,-size*1.05,size*.42,-size*.25,-size*.42,-size*.25]).fill({color:col,alpha:.9});
 if(c.form==='canopy')for(let i=0;i<6;i++){const a=i/6*Math.PI*2;g.circle(Math.cos(a)*size*.34,-size*.78+Math.sin(a)*size*.20,size*.22).fill({color:col,alpha:.75})}
 if(c.form==='leaf'||c.form==='vine'||c.form==='mound')for(let i=0;i<6;i++){const a=i/6*Math.PI*2;g.ellipse(Math.cos(a)*size*.32,-size*.35+Math.sin(a)*size*.18,size*.20,size*.10).fill({color:col,alpha:.8})}
 return g}
function cropContainer(cell){
 const[cx,cy]=cellCentre(cell),cont=new PIXI.Container();
 cont.position.set(cx,cy);cont.zIndex=cy+24;
 if(cell.stage==='sprout'){const sd=seeded(cell.col*31+cell.row*17),fam=CROPS[cell.crop].family;
  const mini=sprite(CROPS[cell.crop].sprite,24+sd*8);mini.alpha=.85;mini.x=0;mini.y=8;
  if(sd>.5)mini.scale.x*=-1;applyCropTint(mini,cell);cont.addChild(mini);
  const sp=sprite('sakura_sprout',19+sd*11);sp.x=0;sp.y=8;
  sp.tint={fruit:0xcde8a8,flower:0xf6d3e0,veg:0xa8d47a,herb:0x8fd8b0,legume:0xe0eab0,tree:0xb0cc90,water:0xa8dce8,grain:0xe8dda8}[fam]||0xffffff;
  if(sd<=.5)sp.scale.x*=-1;cont.addChild(sp)}
 else if(cell.stage==='young'){const sd=seeded(cell.col*13+cell.row*29);
  const sp=sprite(CROPS[cell.crop].sprite,38+sd*10);sp.x=0;sp.y=8;sp.alpha=.92;sp.tint=0xdcebc8;if(sd>.5)sp.scale.x*=-1;applyCropTint(sp,cell);cont.addChild(sp);
  const ring=new PIXI.Graphics();ring.position.set(-29,13);ring.scale.set(.8);cont.addChild(ring);
  progressRings.push({g:ring,cell});animCrops.push({sp,baseY:8,phase:cell.col*1.7+cell.row,spark:null,glow:null})}
 else if(cell.stage==='resting'){
  const sp=sprite(CROPS[cell.crop].sprite,44);sp.y=8;sp.alpha=.55;sp.tint=0xb8c4a8;
  applyCropTint(sp,cell);cont.addChild(sp);
  const z=new PIXI.Text({text:'z z',style:{fontFamily:'system-ui',fontSize:13,fontWeight:'900',fill:0x5d7742}});
  z.anchor.set(.5);z.position.set(24,-26);cont.addChild(z)}
 else if(cell.stage==='ripe'){
  const glow=new PIXI.Graphics();
  glow.ellipse(0,8,26,9.5).fill({color:0xe9b842,alpha:.28});
  glow.ellipse(0,8,26,9.5).stroke({width:2.4,color:0xffd76b,alpha:.85});
  cont.addChild(glow);
  if(cell.crop==='sakura_ajisai'){const halo=new PIXI.Graphics();
   halo.circle(0,-28,30).fill({color:0xf4a9c0,alpha:.45});cont.addChild(halo)}
  const sp=sprite(CROPS[cell.crop].sprite,58);sp.y=8;applyCropTint(sp,cell);cont.addChild(sp);
  const spark=new PIXI.Graphics();
  spark.poly([0,-6,2,-2,6,0,2,2,0,6,-2,2,-6,0,-2,-2]).fill(0xf8b500);
  spark.position.set(-25,-32);spark.scale.set(.8);cont.addChild(spark);
  animCrops.push({sp,baseY:8,phase:cell.col,spark,glow})}
 if(cell.crop&&(cell.stage==='sprout'||cell.stage==='young')&&!cell.watered){
  const ring=new PIXI.Graphics();
  ring.position.set(31,-14); // badge scale in tick must not move its centre
  ring.circle(0,0,12.5).fill({color:0xfff8e6,alpha:.92})
   .stroke({width:2.2,color:0x276c7b,alpha:.95});
  cont.addChild(ring);
  const dr=sprite('droplet',19);dr.anchor.set(.5,.5);
  dr.position.set(31,-14);cont.addChild(dr);
  dropletBadges.push([ring,dr,dr.scale.x])}
 if(cell.crop&&isPerennial(cell.crop)&&S.cells[selected]===cell){ // pips only on the selected crop: one indicator at a time
  const total=CROPS[cell.crop].harvests,left=harvestsLeft(cell),pg=new PIXI.Graphics();
  for(let i=0;i<total;i++){const px=(i-(total-1)/2)*11;
   pg.circle(px,19,3.6).fill(i<left?0xe9b842:0x8a7558).stroke({width:1.5,color:0x35241f})}
  cont.addChild(pg)}
 return cont}
function nameSignPos(){return layoutCache().nameSign}
let _nameSignWidthCache={name:null,w:168};
function nameSignWidth(){
 const name=gardenName();
 if(_nameSignWidthCache.name===name)return _nameSignWidthCache.w;
 if(typeof PIXI==='undefined')return 168;
 const t=new PIXI.Text({text:name,style:{fontFamily:'system-ui',fontSize:16,fontWeight:'900'}});
 const w=Math.max(132,Math.min(168,Math.ceil(t.width)+44));t.destroy();
 _nameSignWidthCache={name,w};return w}
function nameSignAt(wx,wy){const p=nameSignWorld||nameSignPos(),bw=nameSignWidth()*nameSignScale;
 return Math.abs(wx-p[0])<=bw/2+14&&wy>=p[1]-58*nameSignScale&&wy<=p[1]+36*nameSignScale}
let nameSignWorld=null,buySignWorld=null,nameSignScale=1,buySignScale=1;
function nameSignContainer(){
 const p=nameSignPos(),bw=nameSignWidth(),cont=new PIXI.Container();
 cont.name='nameSign';cont._bw=bw;
 cont.position.set(p[0],p[1]);cont.zIndex=90000; // sign is UI: never behind crops
 const g=new PIXI.Graphics();
 g.ellipse(0,25,bw*.34,7).fill({color:0x39251f,alpha:.28});
 g.rect(-bw/2+16,-8,8,34).fill(0x60443a).stroke({width:2,color:0x35241f});
 g.rect(bw/2-24,-8,8,34).fill(0x60443a).stroke({width:2,color:0x35241f});
 g.roundRect(-bw/2,-46,bw,46,8).fill(0xb5814a).stroke({width:3,color:0x60443a});
 g.roundRect(-bw/2+5,-41,bw-10,36,6).fill(0xf3d9a4).stroke({width:2,color:0x8a5a2a});
 g.moveTo(-bw/2+8,-23).lineTo(bw/2-8,-23).stroke({width:1.5,color:0xd8b878});
 g.circle(-bw/2+13,-36,2.5).fill(0x60443a);g.circle(bw/2-13,-36,2.5).fill(0x60443a);
 g.circle(-bw/2+13,-10,2.5).fill(0x60443a);g.circle(bw/2-13,-10,2.5).fill(0x60443a);
 cont.addChild(g);
 const icon=sprite('sakura_sprout',24);icon.position.set(-bw/2+24,-6);cont.addChild(icon);
 const name=gardenName(),fs=name.length>18?12:name.length>13?14:16;
 const t=new PIXI.Text({text:name,style:{fontFamily:'system-ui',fontSize:fs,fontWeight:'900',
  fill:0x35241f,align:'center',wordWrap:true,breakWords:true,wordWrapWidth:bw-58,lineHeight:fs+2}});
 t.anchor.set(.5);t.position.set(14,-23);cont.addChild(t);
 return cont}
function signLabel(){return 'BUY '+(nextLandType()==='soil'?'PLOT':nextLandType().toUpperCase())}
let _signWidthCache={label:null,w:96};
function signWidth(){const label=signLabel();
 if(_signWidthCache.label===label)return _signWidthCache.w;
 if(typeof PIXI==='undefined')return Math.max(96,label.length*8+28);
 const t=new PIXI.Text({text:label,style:{fontFamily:'system-ui',fontSize:11,fontWeight:'900'}});
 const w=Math.max(96,Math.ceil(t.width)+28);t.destroy();
 _signWidthCache={label,w};return w}
function signContainer(){
 const c=frontierPos(),cont=new PIXI.Container();
 cont.name='buySign';
 // Board centred under the ghost diamond, post touching its front vertex.
 cont.position.set(c[0],c[1]+24);cont.zIndex=90001; // BUY sign likewise
 const bw=signWidth();cont._bw=bw;
 const g=new PIXI.Graphics();
 g.ellipse(0,16,26,7).fill({color:0x39251f,alpha:.28});
 g.moveTo(0,0).lineTo(0,30).stroke({width:6,color:0x60443a});
 g.roundRect(-bw/2,22,bw,46,8).fill(0xf3d9a4).stroke({width:3,color:0x7a4a21});
 g.circle(-24,55,9).fill(0xe9b842).stroke({width:2,color:0x8a5a12});
 cont.addChild(g);
 const t1=new PIXI.Text({text:signLabel(),style:{fontFamily:'system-ui',fontSize:11,fontWeight:'900',fill:0x964732}});
 t1.anchor.set(.5);t1.position.set(0,37);cont.addChild(t1);
 const afford=S.coins>=price();cont.alpha=afford?1:.62;
 const t2=new PIXI.Text({text:String(price()),style:{fontFamily:'system-ui',fontSize:20,fontWeight:'900',fill:afford?0x35241f:0x8a7558}});
 t2.anchor.set(0,.5);t2.position.set(-11,56);cont.addChild(t2);
 return cont}

// Universal character facing: src/characters (typed module).

// ---- gardener boy: walks to each plant/harvest (gameplay stays instant) ----
let boy=null,boyCont=null,boySprite=null,boyShadow=null,boyTool=null,boyToolKind=null,bulkBoy=false;
function boyHome(){const b=gardenBounds();return{x:b.minX-34,y:b.minY+96}}
function ensureBoy(){if(!pixiReady)return;
 if(!boy){const h=boyHome();boy={x:h.x,y:h.y,face:1,dirX:1,dirY:0,queue:[],task:null,path:[],action:0,actionKind:null,phase:0,visited:[]}}
 if(!boyCont){boyCont=new PIXI.Container();
  boyShadow=new PIXI.Graphics();boyShadow.ellipse(0,2,20,6).fill({color:0x1f2f29,alpha:.30});
  boySprite=sprite('gardener',49);boyTool=new PIXI.Container();boyCont.addChild(boyShadow,boySprite,boyTool)}
 if(boyCont.parent!==L.entities)L.entities.addChild(boyCont);
 boyCont.position.set(boy.x,boy.y);boyCont.zIndex=boy.y+34}
function pointInCell(x,y,cell,pad){const c=cellCentre(cell);
 return Math.abs(x-c[0])/(48+(pad||0))+Math.abs(y-c[1])/(24+(pad||0)/2)<1}
function boyStandPoint(cell){const c=cellCentre(cell);
 const offs=[[-74,12],[74,12],[-52,42],[52,42],[0,54],[-78,-6],[78,-6]];
 let best=null,bs=1e18;
 for(const[ox,oy]of offs){const x=c[0]+ox,y=c[1]+oy;let score=Math.hypot(x-boy.x,y-boy.y);
  for(const o of S.cells){if(o!==cell&&pointInCell(x,y,o,8))score+=420;
   if((cellType(o)==='pond'||cellType(o)==='paddy')&&pointInCell(x,y,o,26))score+=900}
  for(const[name,dx,dy,w]of decorList()){
   if(['sakura_tree','torii','bamboo','pond','paddy','lantern'].includes(name)&&
      Math.hypot(x-dx,y-dy)<w*.48)score+=520}
  const f=frontierPos();if(Math.abs(x-f[0])<signWidth()/2+44&&y>f[1]+6&&y<f[1]+120)score+=900;
  const np=nameSignPos();if(Math.abs(x-np[0])<nameSignWidth()/2+40&&y>np[1]-70&&y<np[1]+52)score+=900;
  for(const o of S.cells){if(o!==cell&&o.crop){const oc=cellCentre(o);
   if(Math.hypot(x-oc[0],y-(oc[1]-14))<44)score+=380}}
  if(score<bs){bs=score;best={x,y}}}
 return best}
function segHitsRect(a,b,r){for(let i=1;i<16;i++){const t=i/16,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
  if(x>r.x0&&x<r.x1&&y>r.y0&&y<r.y1)return true}return false}
function boyRoute(from,to){const b=gardenBounds();
 const rect={x0:b.minX-8,x1:b.maxX+8,y0:b.minY-8,y1:b.maxY+8};
 const inside=p=>p.x>rect.x0&&p.x<rect.x1&&p.y>rect.y0&&p.y<rect.y1;
 let pts=[];
 // Walk around the bed (front corners) instead of through the crops.
 if(!inside(from)&&segHitsRect(from,to,rect)){
  const corners=[{x:rect.x0-34,y:rect.y1+42},{x:rect.x1+34,y:rect.y1+42},
                 {x:rect.x0-34,y:rect.y0-26},{x:rect.x1+34,y:rect.y0-26}];
  corners.sort((p,q)=>(Math.hypot(p.x-from.x,p.y-from.y)+Math.hypot(to.x-p.x,to.y-p.y))-
                      (Math.hypot(q.x-from.x,q.y-from.y)+Math.hypot(to.x-q.x,to.y-q.y)));
  pts.push(corners[0]);
  // If the chosen corner is at the back, come down the same side to the front.
  if(corners[0].y<rect.y0)pts.push({x:corners[0].x,y:rect.y1+42});
 }
 pts.push(to);
 // Detour around pond/paddy cells and landmarks if a leg clips them.
 const obstacles=[];
 S.cells.forEach(o=>{if(cellType(o)==='pond'||cellType(o)==='paddy'){
  const c=cellCentre(o);obstacles.push({x:c[0],y:c[1],r:58})}});
 decorList().forEach(([name,x,y,w])=>{
  if(['sakura_tree','torii','bamboo','pond','paddy'].includes(name))
   obstacles.push({x,y:y-8,r:Math.max(34,w*.42)})});
 {const np=nameSignPos();obstacles.push({x:np[0],y:np[1]-10,r:Math.max(54,nameSignWidth()/2)})}
 for(let guard=0;guard<4;guard++){let changed=false;const out=[];let prev=from;
  for(const pt of pts){let detour=null;
   for(const o of obstacles){
    // distance from obstacle centre to segment prev->pt
    const vx=pt.x-prev.x,vy=pt.y-prev.y,L2=vx*vx+vy*vy||1;
    let t=((o.x-prev.x)*vx+(o.y-prev.y)*vy)/L2;t=Math.max(0,Math.min(1,t));
    const cx=prev.x+vx*t,cy=prev.y+vy*t;
    if(Math.hypot(o.x-cx,o.y-cy)<o.r&&Math.hypot(pt.x-o.x,pt.y-o.y)>o.r*.7){
     const len=Math.sqrt(L2),nx=-vy/len,ny=vx/len;
     const d1={x:o.x+nx*(o.r+16),y:o.y+ny*(o.r+16)+14};
     const d2={x:o.x-nx*(o.r+16),y:o.y-ny*(o.r+16)+14};
     detour=(Math.hypot(d1.x-prev.x,d1.y-prev.y)+Math.hypot(pt.x-d1.x,pt.y-d1.y)<
             Math.hypot(d2.x-prev.x,d2.y-prev.y)+Math.hypot(pt.x-d2.x,pt.y-d2.y))?d1:d2;
     break}}
   if(detour){out.push(detour);changed=true}
   out.push(pt);prev=pt}
  pts=out;if(!changed)break}
 return pts}

function drawBoyTool(kind,cropKey){if(!boyTool)return;boyTool.removeChildren();boyToolKind=kind;
 if(!kind)return;const g=new PIXI.Graphics();const fx=boy.face;
 if(kind==='plant'){ // seed packet in hand, sowing shake
  g.roundRect(fx*14-9,-46,18,24,3).fill(0xf6e5bd).stroke({width:2,color:0x7a4a21});
  g.rect(fx*14-9,-46,18,7).fill(0x7ba23f);
  g.circle(fx*14,-31,4).fill(0xe9b842);g.circle(fx*14-4,-27,2).fill(0x60443a);g.circle(fx*14+4,-27,2).fill(0x60443a);
  boyTool.addChild(g)}
 else if(kind==='water'){ // droplet stream from can toward plant
  for(let i=0;i<5;i++){const t=i/4;
   g.circle(fx*(24+t*26),-34+t*22+Math.sin(t*9)*2,2.6-t).fill({color:0x7ec8e3,alpha:.95-t*.3})}
  boyTool.addChild(g)}
 else if(kind==='harvest'){ // woven basket at feet, crop flies in (sprite added in update)
  g.poly([fx*18-23,-24,fx*18+23,-24,fx*18+16,4,fx*18-16,4]).fill(0xb5814a).stroke({width:2,color:0x7a4a21});
  g.moveTo(fx*16-15,-10).lineTo(fx*16+15,-10).stroke({width:2,color:0x8a5a2a});
  g.moveTo(fx*16-13,-4).lineTo(fx*16+13,-4).stroke({width:2,color:0x8a5a2a});
  g.moveTo(fx*16-6,-16).lineTo(fx*16-4,2).moveTo(fx*16+6,-16).lineTo(fx*16+4,2).stroke({width:2,color:0x8a5a2a});
  boyTool.addChild(g);
  if(cropKey&&CROPS[cropKey]){const sp=sprite(CROPS[cropKey].sprite,38);sp.name='flyCrop';boyTool.addChild(sp)}}
}
function boyVisit(cell,kind,cropKey){if(!cell)return;ensureBoy();if(!boy)return;
 // Coalesce a long queue: keep order, but never let it grow unbounded.
 if(boy.queue.length>24)boy.queue.splice(0,boy.queue.length-24);
 boy.queue.push({col:cell.col,row:cell.row,kind,crop:cropKey||cell.crop||S.currentSeed});boyStartNext();updateBoy(0)}
function boyStartNext(){if(!boy||boy.task||!boy.queue.length)return;
 const t=boy.queue.shift();boy.task=t;
 const cell=S.cells.find(c=>c.col===t.col&&c.row===t.row)||{col:t.col,row:t.row};
 const stand=boyStandPoint(cell);t.stand=stand;t.centre=cellCentre(cell);
 const dist=Math.hypot(stand.x-boy.x,stand.y-boy.y);
 if(reduced||S.cam.z<.32){boy.x=stand.x;boy.y=stand.y;boy.path=[]}
 else{if(dist>300){const a=Math.atan2(boy.y-stand.y,boy.x-stand.x);
   boy.x=stand.x+Math.cos(a)*150;boy.y=stand.y+Math.sin(a)*90}
  boy.path=boyRoute({x:boy.x,y:boy.y},stand)}
 boy.action=0;boy.actionKind=null}
function boyDoAction(){const t=boy.task;if(!t)return;
 boy.actionKind=t.kind;boy.action=t.kind==='harvest'?950:620;
 const adx=t.centre[0]-boy.x,ady=t.centre[1]-boy.y;
 applyFacing(boy,adx,ady,Math.max(6,Math.abs(ady)*.18));
 drawBoyTool(t.kind,t.crop);
 if(t.kind==='harvest')burst(t.centre[0],t.centre[1]-20,0xf4a9c0,6,false);
 else if(t.kind==='water')burst(t.centre[0],t.centre[1]-10,0x7ec8e3,10,false);
 else{burst(t.centre[0],t.centre[1]-8,0xe9b842,7,false); // seeds sown
      burst(t.centre[0],t.centre[1]-16,0xa9b75e,4,false)}
 boy.visited.push(t.kind+':'+t.col+','+t.row);if(boy.visited.length>60)boy.visited.shift()}
function updateBoy(dtMs){if(!pixiReady)return;ensureBoy();if(!boy||!boyCont)return;
 const dt=Math.min(120,dtMs||16)/1000;
 if(!boy.task)boyStartNext();
 let moving=false;
 boy.vx=boy.vx||0;boy.vy=boy.vy||0;
 if(boy.task&&boy.path.length){const target=boy.path[0];
  const dx=target.x-boy.x,dy=target.y-boy.y,dist=Math.hypot(dx,dy);
  const queued=boy.queue.length;
  const legBudget=queued>5?.30:queued>2?.42:.58;
  const maxSpeed=Math.max(420,Math.min(980,dist/legBudget))+queued*26;
  // arrive: ease off inside 90px so he decelerates into the plot, no sliding stop
  const want=dist>1?maxSpeed*Math.min(1,dist/90+.18):0;
  const dvx=dist>1?dx/dist*want:0,dvy=dist>1?dy/dist*want:0;
  // acceleration limit + turn anticipation: velocity chases desired, path curves
  const accel=2600*dt,ddx=dvx-boy.vx,ddy=dvy-boy.vy,dd=Math.hypot(ddx,ddy);
  if(dd>accel){boy.vx+=ddx/dd*accel;boy.vy+=ddy/dd*accel}
  else{boy.vx=dvx;boy.vy=dvy}
  boy.x+=boy.vx*dt;boy.y+=boy.vy*dt;
  const spd=Math.hypot(boy.vx,boy.vy);boy.speed=spd;
  if(dist<=7&&spd<260){boy.x=target.x;boy.y=target.y;boy.vx*=.35;boy.vy*=.35;boy.path.shift();
   if(!boy.path.length&&!boy.actionKind)boyDoAction()}
  else if(spd>24){moving=true;
   // face velocity, but anticipate the turn toward target when close
   const ax=boy.vx+(dist<70?dx*.9:0),ay=boy.vy+(dist<70?dy*.9:0);
   applyFacing(boy,ax,ay,Math.hypot(ax,ay)*.12);
   boy.phase+=spd*dt*.052}} // gait cadence syncs to speed
 else{boy.vx*=.82;boy.vy*=.82;boy.speed=Math.hypot(boy.vx,boy.vy);
  if(boy.speed>24){boy.x+=boy.vx*dt;boy.y+=boy.vy*dt;moving=true;boy.phase+=boy.speed*dt*.052}
  else if(boy.task&&!boy.actionKind)boyDoAction()}
 if(boy.action>0){boy.action-=dtMs;
  if(boy.action<=0){boy.task=null;boy.actionKind=null;drawBoyTool(boyMode==='sow'?'plant':boyMode,S.currentSeed);boyStartNext()}}
 // Walk bob + sway; plant/water leans in with the can, harvest bends to pick.
 const idle=!moving&&!boy.actionKind&&!reduced;
 const bob=moving&&!reduced?Math.abs(Math.sin(boy.phase))*(2.4+Math.min(3,(boy.speed||0)/320)):(idle?Math.sin(Date.now()/1100)*.8:0);
 let tilt=moving&&!reduced?Math.sin(boy.phase)*.06+(boy.vx||0)*.00012:(idle?Math.sin(Date.now()/1600)*.015:0),squash=idle?1+Math.sin(Date.now()/1100)*.012:1,lean=moving?Math.min(4,(boy.speed||0)*.006):0;
 if(boy.actionKind==='harvest'){const k=Math.sin(Math.min(1,(950-boy.action)/950)*Math.PI);
  squash=1-.16*k;tilt+=boy.face*.20*k;lean=5*k}
 else if(boy.actionKind){const k=Math.sin(Math.min(1,(620-boy.action)/620)*Math.PI);
  squash=1-.07*k;tilt+=boy.face*.13*k;lean=7*k}
 const leanX=lean*(boy.dirX||boy.face),leanY=lean*(boy.dirY||0)*.6;
 boyCont.position.set(boy.x+leanX,boy.y-bob+leanY);
 boyCont.zIndex=boy.y+34;
 boySprite.scale.x=Math.abs(boySprite.scale.x)*facingScaleX(boy.face,SPRITE_FACING.gardener);
 boySprite.scale.y=Math.abs(boySprite.scale.x)*squash;
 boySprite.rotation=tilt;
 boyShadow.scale.set(1-bob*.025,1-bob*.04);
 if(boyTool){ // tool weight: rotation lags velocity, settles after stop
  boy.toolLag=(boy.toolLag||0)+(((boy.vx||0)*-.00035)-(boy.toolLag||0))*.12;
  if(!boy.actionKind)boyTool.rotation=boy.toolLag+Math.sin(boy.phase)*.05}
 if(boyTool&&boy.actionKind){const total=boy.actionKind==='harvest'?950:620;
  const k=1-Math.max(0,boy.action)/total;
  boyTool.rotation=boy.actionKind==='plant'?Math.sin(k*Math.PI*6)*.28*boy.face:0;
  boyTool.y=boy.actionKind==='plant'?-Math.abs(Math.sin(k*Math.PI*6))*3:0;
  const fly=boyTool.getChildByName&&boyTool.getChildByName('flyCrop');
  if(fly&&boy.task){const sx=boy.task.centre[0]-boy.x,sy=boy.task.centre[1]-24-boy.y;
   const ex=boy.face*18,ey=-26,arc=Math.sin(k*Math.PI)*40;
   fly.position.set(sx+(ex-sx)*k,sy+(ey-sy)*k-arc);
   fly.scale.set(Math.abs(fly.scale.x)*(1-k*.35),Math.abs(fly.scale.x)*(1-k*.35))}}}

function buildEntities(){
 L.entities.removeChildren();animCrops=[];progressRings=[];ambientDecor=[];dropletBadges=[];
 const _fp=frontierPos();
 const _np=nameSignPos();
 decorList().forEach(([name,x,y,w])=>{
  if(name==='pond'&&S.cells.some(c=>cellType(c)==='pond'))return;
  if(Math.abs(x-_fp[0])<signWidth()/2+54&&y>_fp[1]-6&&y<_fp[1]+150)return;
  if(Math.abs(x-_np[0])<nameSignWidth()/2+w*.4&&y>_np[1]-70&&y<_np[1]+64)return;
  const cont=new PIXI.Container();cont.position.set(x,y);cont.zIndex=y;
  if(['sakura_tree','torii','bamboo','lantern'].includes(name)){
   const sh=new PIXI.Graphics();
   sh.ellipse(w*.06,-2,w*.40,Math.max(3,w*.10)).fill({color:0x1f2f29,alpha:.26});
   sh.ellipse(0,-6,w*.48,Math.max(4,w*.15)).fill({color:0xf6e5bd,alpha:.12});
   cont.addChild(sh)}
  cont.addChild(sprite(name,w));L.entities.addChild(cont);
  if(name==='bamboo')ambientDecor.push({cont,phase:x*.01,amp:.012});
  if(name==='sakura_tree')ambientDecor.push({cont,phase:1.3,amp:.006})});
 S.cells.forEach(cell=>{const ct=cellType(cell);
  if(ct==='pond'||ct==='paddy'){const c=cellCentre(cell),cont=new PIXI.Container();
   cont.position.set(c[0],c[1]);cont.zIndex=c[1]+10;
   const sp=sprite(ct,86);sp.y=20;cont.addChild(sp);L.entities.addChild(cont)}
  if(cell.stage!=='empty')L.entities.addChild(cropContainer(cell))});
 L.entities.addChild(nameSignContainer());L.entities.addChild(signContainer());ensureBoy()}
function syncScene(force){
 if(!pixiReady)return;
 const sig=S.cells.map(c=>[c.col,c.row,c.crop,c.stage,cellType(c),c.watered?1:0].join(':')).join('|')+
  '#'+selected+'#'+price()+'#'+gardenName()+'#'+(typeof armedSeed!=='undefined'?armedSeed:'')+
  '#'+(typeof boyMode!=='undefined'?boyMode:'')+'#'+(reveal?reveal.col+','+reveal.row:'');
 if(force||sig!==sceneSig){sceneSig=sig;
  L.soil.removeChildren();L.soil.addChild(soilGraphics());buildEntities()}
 const dsig=S.cells.length+'#'+VW+'x'+VH;
 if(force||dsig!==decorSig){decorSig=dsig;buildGrass();buildEntities()}}
let drawQueued=false;
function draw(){if(drawQueued)return;drawQueued=true;
 requestAnimationFrame(()=>{drawQueued=false;drawNow()})}
function drawNow(){if(!VW)return;syncScene(false);syncHUD();syncZoomBtns();
 // Pixi's ticker renders every frame; an explicit render here made every
 // action/camera frame render twice. Only render if the ticker is stopped.
 if(app&&pixiReady&&!app.ticker.started)app.renderer.render(app.stage)}
function pixiTick(ticker){
 const now=Date.now();syncScene(false);
 if(camTarget){S.cam.x+=(camTarget.x-S.cam.x)*.22;S.cam.y+=(camTarget.y-S.cam.y)*.22;
  S.cam.z+=(camTarget.z-S.cam.z)*.22;
  if(Math.abs(camTarget.x-S.cam.x)<.6&&Math.abs(camTarget.y-S.cam.y)<.6&&
     Math.abs(camTarget.z-S.cam.z)<.005){S.cam={...camTarget};camTarget=null}}
 horizonY=0;
 {const hb=document.getElementById('homeBtn');const far=Math.hypot(S.cam.x-homeCam.x,S.cam.y-homeCam.y)*S.cam.z>70;const disp=(far||S.cells.length>=16)?'block':'none';if(hb.style.display!==disp)hb.style.display=disp;
  const ph=document.getElementById('panHint');
  if(ph){if(panSeenCache===null){try{panSeenCache=!!localStorage.getItem('bloom-pan-seen')}catch(e){panSeenCache=false}}
   ph.classList.toggle('show',S.cells.length>=16&&!panSeenCache&&!toastBusy&&
    !document.body.classList.contains('picker-open')&&!document.body.classList.contains('sheet-open'))}}
 L.world.position.set(VW/2,VH*.52);L.world.pivot.set(S.cam.x,S.cam.y);
 L.world.scale.set(S.cam.z);updateBoy(ticker.deltaMS);
 // Signs keep a capped screen size and stay inside the safe band
 // (below HUD/toast, above bottom controls) at any zoom or pan.
 {const band=safeBand(),z=S.cam.z;
  const ns=L.entities.getChildByName&&L.entities.getChildByName('nameSign');
  if(ns){const bw=ns._bw||150;
   const sc=Math.max(84,Math.min(176,bw*z*.92))/(bw*z);ns.scale.set(sc);nameSignScale=sc;
   const home=nameSignPos();let x=home[0],y=home[1];
   let sp=toScreen(x,y-46*sc);
   if(sp[1]<band.top)y+=(band.top-sp[1])/z;
   sp=toScreen(x,y+30*sc);
   if(sp[1]>band.bottom)y-=(sp[1]-band.bottom)/z;
   sp=toScreen(x,y);
   const half=bw*sc*z/2;
   if(sp[0]-half<6)x+=(6-(sp[0]-half))/z;
   if(sp[0]+half>VW-6)x-=((sp[0]+half)-(VW-6))/z;
   ns.position.set(x,y);nameSignWorld=[x,y]}
  const bs=L.entities.getChildByName&&L.entities.getChildByName('buySign');
  if(bs){const bw=bs._bw||110;
   const sc=Math.max(64,Math.min(124,bw*z*.95))/(bw*z);bs.scale.set(sc);buySignScale=sc;
   const fp=frontierPos();let x=fp[0],y=fp[1]+24;
   let sp=toScreen(x,y+18*sc);
   if(sp[1]<band.top)y+=(band.top-sp[1])/z;
   sp=toScreen(x,y+68*sc);
   if(sp[1]>band.bottom)y-=(sp[1]-band.bottom)/z;
   sp=toScreen(x,y);
   const half=bw*sc*z/2;
   if(sp[0]-half<6)x+=(6-(sp[0]-half))/z;
   if(sp[0]+half>VW-6)x-=((sp[0]+half)-(VW-6))/z;
   bs.position.set(x,y);buySignWorld=[x,y]}}
 dropletBadges.forEach(([r,d,base])=>{const v=boyMode==='water'||dropletBadges.length<=12||S.cam.z>=1.1;
  r.visible=v;d.visible=v;
  const sc=Math.max(.34,Math.min(1,.88/S.cam.z));r.scale.set(sc);d.scale.set(base*sc)});
 animCrops.forEach(a=>{a.sp.y=a.baseY+(reduced?0:Math.sin(now/420+a.phase)*1.6);
  a.sp.rotation=reduced?0:Math.sin(now/900+a.phase)*.022; // crop sway, ripe sparkle stays loudest
  if(a.spark){a.spark.rotation=Math.sin(now/400)*.4;
   const sc=1+Math.sin(now/200+a.phase)*.25;a.spark.scale.set(sc)}
  if(a.glow)a.glow.alpha=.75+Math.sin(now/260+a.phase)*.25});
 ambientDecor.forEach(d=>{d.cont.rotation=reduced?0:Math.sin(now/1400+d.phase)*d.amp});
 progressRings.forEach(ring=>{const{g,cell}=ring;if(!cell.ripeAt)return;
  const total=Math.max(1000,cell.ripeAt-(cell.plantedAt||cell.ripeAt-CROPS[cell.crop].grow)),k=Math.max(0,Math.min(1,1-(cell.ripeAt-now)/total));
  const petals=Math.min(5,Math.floor(k*5));
  if(ring.petals===petals)return;ring.petals=petals;
  g.clear(); // five petals fill as the crop grows
  for(let i=0;i<5;i++){const a=-1.57+i*1.257,px=Math.cos(a)*7,py=Math.sin(a)*7;
   g.ellipse(px,py,4.6,3).fill({color:k>=(i+1)/5?0xf4a9c0:0x35241f,alpha:k>=(i+1)/5?.95:.45})}
  g.circle(0,0,2.6).fill({color:0xe9b842,alpha:.95})});
 // reveal gold trace
 L.fx.clear();
 if(reveal){const k=Math.min(1,(now-reveal.t)/650);
  if(k<1){const pts=cellPoly(reveal.col,reveal.row),per=[];
   for(let e=0;e<4;e++){const a=pts[e],b=pts[(e+1)%4];
    for(let j=0;j<10;j++)per.push([a[0]+(b[0]-a[0])*j/10,a[1]+(b[1]-a[1])*j/10])}
   const part=per.slice(0,Math.max(2,Math.floor(per.length*k)));
   L.fx.poly(part.flat(),false).stroke({width:4,color:0xe9b842})}
  else reveal=null}
 // sow mode: pulse the truly empty plots this seed can go in
 if(boyMode==='sow'&&!visitMode){
  const pulse=reduced?.85:.6+.35*Math.sin(now/280);
  sowTargets().forEach(cell=>{
   const focus=sowFocusKey===cell.col+','+cell.row;
   L.fx.poly(cellPoly(cell.col,cell.row).flat())
    .stroke({width:focus?5:3,color:0xffd76b,alpha:focus?1:pulse});
   if(focus){const c=cellCentre(cell);
    const r=reduced?16:16+4*Math.sin(now/280);
    L.fx.ellipse(c[0],c[1],r,r/2).stroke({width:3,color:0xf6e5bd,alpha:.95})}})}
 if(boyMode==='water'&&!visitMode){
  const pulse=reduced?.85:.6+.35*Math.sin(now/280);
  thirstyTargets().forEach(cell=>{
   const focus=waterFocusKey===cell.col+','+cell.row;
   L.fx.poly(cellPoly(cell.col,cell.row).flat())
    .stroke({width:focus?5:3,color:0x7ec8e3,alpha:focus?1:pulse});
   const c=cellCentre(cell);
   L.fx.circle(c[0]+31,c[1]-14,focus?17:15)
    .stroke({width:focus?4:2.5,color:0x276c7b,alpha:focus?1:pulse})})}
 S.cells.forEach(cell=>{if(!cell.pest)return;const c=cellCentre(cell);
  L.fx.ellipse(c[0],c[1],34,17).stroke({width:3.5,color:0xc73e1d,alpha:.9});
  L.fx.ellipse(c[0],c[1],40,20).stroke({width:2,color:0xe9b842,alpha:.8})});
 ripples=ripples.filter(r=>now-r.t<700);
 ripples.forEach(r=>{const k=(now-r.t)/700;
  L.fx.ellipse(r.x,r.y,8+k*34,4+k*17)
   .stroke({width:3,color:0x7ec8e3,alpha:.9*(1-k)});
  L.fx.ellipse(r.x,r.y,4+k*20,2+k*10)
   .stroke({width:2,color:0xfff8e6,alpha:.8*(1-k)})});
 // particles (screen space)
 particles=particles.filter(p=>now-p.t<p.life);
 const pg=L.particles;pg.clear();
 particles.forEach(p=>{const k=(now-p.t)/p.life;let sx,sy;
  if(p.fly){const[s0x,s0y]=toScreen(p.x,p.y);
   sx=s0x+(58-s0x)*k*k;sy=s0y+(34-s0y)*k*k-Math.sin(k*Math.PI)*36}
  else{[sx,sy]=toScreen(p.x+p.vx*k*60,p.y+p.vy*k*60-k*46)}
  pg.circle(sx,sy,p.r*(1-k*.4)).fill({color:p.col,alpha:1-k})});
 syncHUD();applyAmbience(false);drawAmbient(now);
 // adaptive resolution: sustained slow frames -> step DPR down
 frameEMA=frameEMA*.95+ticker.elapsedMS*.05;
 if(frameEMA>22&&app.renderer.resolution>1.25){if(++slowFrames>90){slowFrames=0;
   app.renderer.resolution=Math.max(1.25,app.renderer.resolution-.25);
   app.renderer.resize(VW,VH)}}
 else slowFrames=Math.max(0,slowFrames-1)}
function phaseNow(){return 'day'} // permanent daylight; no clock cycle
let ambienceSig='';
function morningFine(){let n=0;S.cells.forEach(c=>{if(c.crop&&CROPS[c.crop].dayFlower&&c.stage!=='empty'&&!c.morningFine){c.morningFine=true;n++}});
 if(n){toast('Morning Fine +20%','flowers');pluck(1047);
  S.cells.filter(c=>c.morningFine).slice(0,6).forEach(c=>{const p=cellCentre(c);burst(p[0],p[1]-26,0xf4a9c0,5,false)})}}
const dawnBloom=morningFine;
function applyAmbience(force){
 if(!pixiReady)return;
 const season=seasonNow(),sig='day|'+season+'|'+VW+'x'+VH;
 {const bd0=L.backdrop.getChildByLabel('bd');
  if(bd0){bd0.texture=backdropTex;bd0.tint=0xffffff}}
 if(!force&&sig===ambienceSig)return;ambienceSig=sig;
 // Gentle seasonal tint only, always in daylight.
 const seasonTint={spring:[0xf4a9c0,.05],summer:[0xfff2b0,.04],autumn:[0xd97a2e,.10],winter:[0xdfeaf5,.14]}[season];
 const g=L.ambience;g.clear();
 if(seasonTint[1])g.rect(0,0,VW,VH).fill({color:seasonTint[0],alpha:seasonTint[1]});
 if(L.glow){L.glow.destroy();L.glow=null}}
let ambientLast=0;function drawAmbient(now){
 if(now-ambientLast<33)return;ambientLast=now;
 const g=L.ambient;if(!g)return;g.clear();
 if(document.hidden)return;
 if(reduced){drawAnimals(g,0,gardenBounds(),decorList(),decorList().find(d=>d[0]==='pond'),null,null);return}
 const season=seasonNow(),slow=frameEMA>22?0.5:1; // adaptive particle caps
 const b=gardenBounds(),decor=decorList();
 const pondDecor=decor.find(d=>d[0]==='pond');
 const sakura=decor.find(d=>d[0]==='sakura_tree');
 const flowers=decor.find(d=>d[0]==='flowers_bush')||decor.find(d=>d[0]==='flowers');
 // 1) Koi + ripples: contained in pond decor and pond plots.
 const ponds=[];
 // Water centre is ~56px above decor anchor (sprite anchor bottom-centre);
 // koi orbit + body + ripples stay inside the water ellipse, never on stones.
 if(pondDecor)ponds.push([pondDecor[1],pondDecor[2]-56,24,10]);
 S.cells.filter(c=>cellType(c)==='pond').slice(0,3).forEach(c=>{const p=cellCentre(c);ponds.push([p[0],p[1],18,7])});
 ponds.forEach(([px,py,rad,radY],pi)=>{
  for(let i=0;i<3;i++){const a=now/(2600+i*700)+i*2.1+pi;
   const kx=px+Math.cos(a)*rad*.62,ky=py+Math.sin(a)*radY*.62;
   const[spx,spy]=toScreen(kx,ky),z=S.cam.z;
   g.ellipse(spx,spy,9*z,3.6*z).fill({color:i===1?0xf6e5bd:0xe8734a,alpha:.9});
   g.ellipse(spx+Math.cos(a-1.57)*8*z,spy+Math.sin(a-1.57)*3*z,4*z,2.4*z)/*tail trails behind travel tangent*/.fill({color:i===1?0xe8734a:0xf6e5bd,alpha:.85})}
  for(let i=0;i<2;i++){const k=((now/2400)+i*.5+pi*.37)%1;
   const[spx,spy]=toScreen(px+Math.sin(pi+i)*rad*.35,py+Math.cos(i*2)*radY*.35);
   g.ellipse(spx,spy,(4+k*rad*.55)*S.cam.z,(1.8+k*radY*.55)*S.cam.z)
    .stroke({width:1.4,color:0xffffff,alpha:.28*(1-k)})}});
 // 2) Sakura petals: sparse, from the tree, drifting along the top edge.
 if(sakura){const n=Math.round((season==='spring'?14:season==='winter'?0:6)*slow);
  for(let i=0;i<n;i++){const life=7000+seeded(i*7)*5000,k=((now+seeded(i*13)*life)%life)/life;
   const wx=sakura[1]-40+seeded(i*3)*90+k*130+Math.sin(now/650+i*2)*14;
   const wy=sakura[2]-118+k*150;
   const[spx,spy]=toScreen(wx,wy);
   g.ellipse(spx,spy,3.2,1.9).fill({color:0xf4b8c9,alpha:.34*(1-k*.6)})}}
 // 3) Grass wind: tuft blades around the margins, one shared wave.
 {const n=Math.round(24*slow);
  for(let i=0;i<n;i++){const side=i%4;let wx,wy;
   if(side===0){wx=b.minX-70+seeded(i*3)*(b.maxX-b.minX+140);wy=b.minY-46-seeded(i*5)*36}
   else if(side===1){wx=b.minX-70+seeded(i*3)*(b.maxX-b.minX+140);wy=b.maxY+44+seeded(i*5)*70}
   else if(side===2){wx=b.minX-52-seeded(i*5)*44;wy=b.minY+seeded(i*3)*(b.maxY-b.minY)}
   else{wx=b.maxX+52+seeded(i*5)*44;wy=b.minY+seeded(i*3)*(b.maxY-b.minY)}
   const lean=Math.sin(now/800+wx*.018+wy*.01)*4;
   const[spx,spy]=toScreen(wx,wy),z=S.cam.z;
   g.moveTo(spx,spy).quadraticCurveTo(spx+lean*z,spy-7*z,spx+(lean+2)*z,spy-13*z)
    .stroke({width:2,color:i%3?0x5d7742:0xa9b75e,alpha:.65})}}
 // 4) One butterfly over border flowers, never over plots.
 if(flowers){const a=now/5200;
  const wx=flowers[1]+Math.cos(a)*46,wy=flowers[2]-52+Math.sin(a*2.3)*13;
  const[spx,spy]=toScreen(wx,wy),flap=.45+Math.abs(Math.sin(now/130))*.55,z=S.cam.z;
  g.ellipse(spx-6*z*flap,spy-3*z,6*z*flap,4*z).fill({color:0xb79fe8,alpha:.9});
  g.ellipse(spx+6*z*flap,spy-3*z,6*z*flap,4*z).fill({color:0xf4a9c0,alpha:.9});
  g.ellipse(spx,spy,2*z,5*z).fill({color:0x35241f,alpha:.9})}
 drawAnimals(g,now,b,decor,pondDecor,sakura,flowers);
 if(season==='winter'){const n=Math.round(10*slow);for(let i=0;i<n;i++){
  const x=(seeded(i*3)*VW+now/70*(1+seeded(i)))%VW;
  const y=(seeded(i*11)*VH+now/34*(1+seeded(i*5)))%VH;
  g.circle(x,y,1.8).fill({color:0xffffff,alpha:.4})}}
}

// ---- animal residents/visitors: wander the grass edge, never block plots/taps ----
// Attraction: plot count is only the earliest an animal can visit. What you
// plant decides whether it comes. Favourite growing = curious (sniffs the
// grass edge); ripe favourite (or two growing) = stays near the favourite.
// Harvest it all and it wanders off gently; plant again and it returns.
// No punishment, no FOMO. Animals met under the old plot-only rule are
// grandfathered as friends who still drop by (see migrateAnimalFriends).
const ANIMALS=[
 {kind:'dog',name:'Dog',unlock:0,scale:1,pad:56,phase:.3,speed:24000,always:true,
  fav:[],favLabel:'the boy',love:'follows'},
 {kind:'cat',name:'Cat',unlock:11,scale:1,pad:64,phase:.1,speed:26000,
  fav:['shiso','aojiso','akajiso','mitsuba','yomogi','sansho','myouga'],
  favLabel:'shiso and garden herbs',love:'loves'},
 {kind:'coati',name:'Coati',unlock:23,scale:1.05,pad:78,phase:.42,speed:30000,
  fav:['kaki','mikan','biwa','momo','ringo','ichijiku','amanatsu','sakuranbo'],
  favLabel:'ripe kaki and sweet fruit',love:'loves ripe'},
 {kind:'frog',name:'Frog',unlock:15,scale:.8,pad:0,phase:.7,speed:16000,
  fav:['lotus','suiren','iris_hanashobu','renkon','gama','ashi'],
  favLabel:'lotus by the pond',love:'loves'},
 {kind:'tanuki',name:'Tanuki',unlock:24,scale:1,pad:70,phase:.25,speed:34000,
  fav:['kabocha','satsumaimo','jagaimo','daikon','gobou'],
  favLabel:'ripe kabocha and sweet potato',love:'loves ripe'},
 {kind:'rabbit',name:'Rabbit',unlock:27,scale:.9,pad:84,phase:.58,speed:22000,
  fav:['mizuna','komatsuna','hourensou','ninjin','daikon'],
  favLabel:'leafy greens and carrots',love:'loves'},
 {kind:'deer',name:'Deer',unlock:34,scale:1.5,pad:110,phase:.85,speed:42000,
  fav:['sakura_crop','sakura_pink','ume','hanamizuki','momiji'],
  favLabel:'sakura and ume blossom',love:'loves'}];
function migrateAnimalFriends(force){
 if(S.animalFriends&&!force)return;
 const prev=S.animalFriends||{};S.animalFriends=prev;
 // Preserve current residents: anyone already past the old plot unlock
 // has met that animal; it stays a friend and still drops by.
 ANIMALS.forEach(cfg=>{if(S.cells.length>=cfg.unlock&&!prev[cfg.kind])
  prev[cfg.kind]={met:1,friend:1,grandfathered:1}})}
migrateAnimalFriends();
function animalAttraction(cfg){
 const favCells=S.cells.filter(c=>c.crop&&cfg.fav.includes(c.crop));
 const ripe=favCells.filter(c=>c.stage==='ripe');
 const growing=favCells.filter(c=>c.stage!=='ripe');
 let score=ripe.length*2+growing.length;
 if(cfg.kind==='frog'&&S.cells.some(c=>cellType(c)==='pond'))score+=1;
 const anchorCell=ripe[0]||growing[0]||null;
 let anchor=null;
 if(anchorCell){const c=cellCentre(anchorCell),b=gardenBounds();
  let dx=c[0]-(b.minX+b.maxX)/2,dy=c[1]-(b.minY+b.maxY)/2;
  const m=Math.hypot(dx,dy);if(m<24){dx=0;dy=1}else{dx/=m;dy/=m}
  anchor={x:c[0]+dx*118,y:c[1]+dy*66+20,cell:anchorCell}}
 const friend=false; // only favourite plants bring animals now; dog always stays
 const rt=cfg._rt,leaving=!!(rt&&rt.leaveUntil&&Date.now()<rt.leaveUntil);
 let state;
 if(cfg.always)state='staying';
 else if(S.cells.length<cfg.unlock)state='early';
 else if(score>=2)state='staying';
 else if(score===1)state='curious';
 else if(leaving)state='leaving';
 else if(friend)state='friend';
 else state='away';
 return{cfg,score,ripe:ripe.length,growing:growing.length,anchor,anchorCell,friend,state,
  present:['staying','curious','leaving'].includes(state)}}
function attractionForCrop(key){return ANIMALS.filter(cfg=>cfg.fav.includes(key))}
function animalHintForCrop(key){const cfg=attractionForCrop(key)[0];if(!cfg)return '';
 return cfg.name}
function animalMeterText(cfg,att){
 if(att.state==='early')return cfg.name+' \u00b7 '+cfg.unlock+' plots';
 if(att.state==='staying')return cfg.name+' staying';
 if(att.state==='curious')return cfg.name+' curious';
 if(att.state==='leaving')return cfg.name+' leaving';
 if(att.state==='friend')return cfg.name+' visits';
 return cfg.name+' may visit'}
function updateAnimalPresence(now,announce){
 now=now||Date.now();const out={};
 for(const cfg of ANIMALS){
  const att=animalAttraction(cfg),rt=cfg._rt||(cfg._rt={t:cfg.phase,last:now,face:1,dirX:1,dirY:0});
  if(att.anchor)rt.lastAnchor=att.anchor;
  const prev=rt.prevState; // transitions, not just presence: curious -> staying is the meeting
  if(att.state!=='leaving'&&att.present)delete rt.leaveUntil;
  if(announce&&!visitMode&&prev!==undefined&&prev!==att.state){
   S.animalFriends=S.animalFriends||{};
   const rec=S.animalFriends[cfg.kind]||(S.animalFriends[cfg.kind]={});
   if(att.state==='staying'&&!rec.met){track('animal_visit',{animal:cfg.kind});rec.met=1;rec.friend=1;rec.visits=(rec.visits||0)+1;save();
    const fav=CROPS[att.anchorCell.crop].name.toLowerCase();
    setTimeout(()=>showDiscovery({title:cfg.name+'!',animal:cfg.kind,
     body:'Loves ripe '+fav+'. Stays nearby.',
     icon:cfg.kind==='dog'?'dog_idle':'animal_'+cfg.kind+'_idle',major:false}),650)}
   else if(att.state==='curious'&&!rec.curiousSeen){rec.curiousSeen=1;save();
    toast(cfg.name+' curious\u2026','animal_'+cfg.kind+'_idle')}
   else if(att.state==='away'&&['staying','curious'].includes(prev)&&!att.friend){
    rt.leaveUntil=now+15000; // gentle goodbye, not a vanishing act
    toast(cfg.name+' leaving','animal_'+cfg.kind+'_idle')}}
  rt.prevState=animalAttraction(cfg).state;
  out[cfg.kind]=animalAttraction(cfg)}
 return out}
// Animal collision: footprint ellipses vs plot diamonds, pond/paddy,
// landmarks, decor, sign and boy. Positions are pushed out along the
// ellipse gradient (steering around), iterated so corners settle clear.
let _obsCache={sig:'',list:[]};
function animalObstacles(b,decor){
 decor=decor||decorList();
 const sig=S.cells.map(c=>c.col+','+c.row+cellType(c)[0]).join(';')+'|'+
  decor.map(d=>d[0]+Math.round(d[1])+','+Math.round(d[2])).join(';');
 if(_obsCache.sig===sig)return _obsCache.list;
 const list=[];
 const addCell=c=>{const p=cellCentre(c),ty=cellType(c);
  list.push({x:p[0],y:p[1],rx:50,ry:25,kind:(ty==='pond'||ty==='paddy')?'water':'plot'})};
 S.cells.forEach(addCell);addCell(frontierCell());
 // Signs are rect obstacles in resolveAnimalPos (animalSignRects): an
 // ellipse at the board centre let feet stand below it while the body
 // still covered the board, since animals draw above the world layer.
 const DECOR_FP={sakura_tree:[36,12],torii:[38,12],bamboo:[32,12],lantern:[15,7],
  pond:[66,30],paddy:[84,38],fence:[46,14],bush:[32,12],flowers_bush:[30,12],
  stones:[26,10],rocks:[24,10],flowers:[18,8]};
 decor.forEach(([name,x,y,w])=>{const f=DECOR_FP[name];if(!f)return;
  list.push({x,y:name==='pond'?y+22:y,rx:f[0],ry:f[1],
   kind:(name==='pond'||name==='paddy')?'water':'decor'})});
 _obsCache={sig,list};return list}
function animalSignRects(){
 const fp=frontierPos(),bp=buySignWorld||[fp[0],fp[1]+24],
  np=nameSignWorld||nameSignPos();
 return[{kind:'buySign',x0:bp[0]-signWidth()/2-8,x1:bp[0]+signWidth()/2+8,
   y0:bp[1]+14,y1:bp[1]+76},
  {kind:'nameSign',x0:np[0]-nameSignWidth()/2-8,x1:np[0]+nameSignWidth()/2+8,
   y0:np[1]-54,y1:np[1]+32}]}
function inSignRect(cfg,x,y){
 const hw=27*(cfg.scale||1),bh=48*(cfg.scale||1);
 return animalSignRects().some(r=>x>r.x0-hw&&x<r.x1+hw&&y>r.y0&&y-bh<r.y1)}
function pushOutOfSigns(cfg,x,y){
 const hw=27*(cfg.scale||1),bh=48*(cfg.scale||1);
 for(const r of animalSignRects()){
  if(x<=r.x0-hw||x>=r.x1+hw||y<=r.y0||y-bh>=r.y1)continue;
  // Nearest clear spot: beside the board, or fully below it. Never up
  // onto the plots behind the sign.
  const opts=[[r.x0-hw,y],[r.x1+hw,y],[x,r.y1+bh]];
  opts.sort((a,b2)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b2[0]-x,b2[1]-y));
  x=opts[0][0];y=opts[0][1]}
 return[x,y]}
function resolveAnimalPos(cfg,pos,b,decor){
 const frx=18*(cfg.scale||1),fry=6.5*(cfg.scale||1);
 let{x,y}=pos;
 const obs=animalObstacles(b,decor).slice();
 if(boy)obs.push({x:boy.x,y:boy.y,rx:20,ry:8,kind:'boy'});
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
  const[px,py]=pushOutOfSigns(cfg,x,y);
  if(px!==x||py!==y){x=px;y=py;moved=true}
  if(!moved)break}
 // Dense plot ellipses can oscillate; escape outward from garden centre
 // until fully clear (guaranteed clear spot, still on grass).
 const cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2;
 for(let guard=0;guard<160;guard++){
  [x,y]=pushOutOfSigns(cfg,x,y);
  const hit=obs.find(o=>{if(cfg.kind==='frog'&&o.kind==='water')return false;
   const rx=o.rx+frx,ry=o.ry+fry,dx=x-o.x,dy=y-o.y;
   return (dx/rx)*(dx/rx)+(dy/ry)*(dy/ry)<1})||inSignRect(cfg,x,y);
  if(!hit)break;
  let dx=x-cx,dy=(y-cy)*1.6;const m=Math.hypot(dx,dy)||1;
  if(m<8){dx=0;dy=1}
  x+=dx/m*11;y+=dy/m*7}
 if(cfg.kind==='deer')y=Math.min(y,b.minY-78); // deer stays at the back
 return{x,y}}
function animalPosAt(cfg,t,b,pondDecor,decor){
 if(cfg.kind==='dog'){
  const follow=Math.floor(Date.now()/18000)%2===0&&typeof boy!=='undefined'&&boy;
  const base=follow?{x:boy.x-54,y:boy.y+26}
   :{x:(b.minX+b.maxX)/2+Math.cos(t*Math.PI*2)*90,
     y:b.maxY+64+Math.sin(t*Math.PI*2)*18};
  return resolveAnimalPos(cfg,base,b,decor)}
 const att=animalAttraction(cfg);
 const anchor=(att.state==='staying'&&att.anchor)?att.anchor:
  (att.state==='leaving'&&cfg._rt&&cfg._rt.lastAnchor)?cfg._rt.lastAnchor:null;
 if(anchor&&cfg.kind!=='frog'&&cfg.kind!=='deer'){const a=t*Math.PI*2*3,r=cfg.kind==='deer'?70:52;
  return resolveAnimalPos(cfg,{x:anchor.x+Math.cos(a)*r,y:anchor.y+Math.sin(a)*r*.38},b,decor)}
 if(cfg.kind==='frog'&&pondDecor){const a=t*Math.PI*2;
  return resolveAnimalPos(cfg,{x:pondDecor[1]+Math.cos(a)*74,y:pondDecor[2]+22+Math.sin(a)*20},b,decor)}
 if(cfg.kind==='deer'){const k=.5-.5*Math.cos(t*Math.PI*2);
  return resolveAnimalPos(cfg,{x:b.minX-40+k*(b.maxX-b.minX+80),y:b.minY-cfg.pad},b,decor)}
 // perimeter path around the plots, on grass only
 const x0=b.minX-cfg.pad,x1=b.maxX+cfg.pad,y0=b.minY-cfg.pad*.62,y1=b.maxY+cfg.pad*.72;
 const w=x1-x0,h=y1-y0,per=2*(w+h);let d=((t%1)+1)%1*per;
 let p;
 if(d<w)p={x:x0+d,y:y0};
 else if(d<w+h)p={x:x1,y:y0+(d-w)};
 else if(d<2*w+h)p={x:x1-(d-w-h),y:y1};
 else p={x:x0,y:y1-(d-2*w-h)};
 return resolveAnimalPos(cfg,p,b,decor)}
/* Species gait table: top speed, stride cadence, bob height, body lean,
   pause style. Pests use PEST_GAIT in drawPests. */
const GAIT={
 dog:{top:150,cadence:.13,bob:2.6,lean:.05,pause:'sniff'},
 cat:{top:105,cadence:.10,bob:1.4,lean:.03,pause:'groom'},
 coati:{top:115,cadence:.12,bob:2.0,lean:.06,pause:'sniff'},
 frog:{top:75,cadence:.16,bob:7.0,lean:.02,pause:'sit'},
 tanuki:{top:90,cadence:.09,bob:2.2,lean:.07,pause:'sniff'},
 rabbit:{top:135,cadence:.17,bob:8.0,lean:.04,pause:'graze'},
 deer:{top:95,cadence:.07,bob:2.8,lean:.03,pause:'look'}};
const PEST_GAIT={
 rodent:{bob:2.4,rate:1/140},aphid:{bob:.8,rate:1/90},bird:{bob:3.4,rate:1/200},
 snail:{bob:.5,rate:1/700},boar:{bob:2.8,rate:1/260}};
function animalSpot(cfg,now,b,pondDecor,decor){
 // state cycle: walk / sniff / idle / sleep, offset per animal.
 // Path time only advances while walking, so sniff/idle/sleep stay put and
 // retain last facing; walking faces travel velocity (universal rule).
 const cyc=Math.floor(now/6500+cfg.phase*17)%4;
 const state=reduced?'idle':['walk','sniff','idle','sleep'][cyc];
 const rt=cfg._rt||(cfg._rt={t:cfg.phase,last:now,face:1,dirX:1,dirY:0});
 const dt=Math.max(0,Math.min(250,now-rt.last));rt.last=now;
 let vx=0,vy=0;
 if(state==='walk'&&!reduced){
  rt.t=(rt.t+dt/cfg.speed)%1;
  const e=.0015,p1=animalPosAt(cfg,rt.t+e,b,pondDecor,decor),p0=animalPosAt(cfg,rt.t-e,b,pondDecor,decor);
  vx=p1.x-p0.x;vy=p1.y-p0.y;
  applyFacing(rt,vx,vy,Math.hypot(vx,vy)*.18)}
 const target=animalPosAt(cfg,rt.t,b,pondDecor,decor);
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
 const pos=resolveAnimalPos(cfg,rt.smooth,b,decor);let{x,y}=pos;
 rt.smooth={x,y};
 return{x,y,face:rt.face,dirX:rt.dirX,dirY:rt.dirY,vx,vy,state,speed:rt.speed||0,gait:rt.gait||0}}
/* Pests, kind ecology: nibble/delay/reduce, never destroy or kill.
   Deterrents are habitat + resident animals; boy tap scares, water
   recovers. Deterministic 6h windows, max 2 active, no FOMO. */
const PESTS={
 rodent:{name:'Rodent',sprite:'pest_rodent',test:c=>['fruit','root'].includes(CROPS[c.crop].family)||['kabocha','satsumaimo'].includes(c.crop),
  deter:()=>animalPresent('cat')||animalPresent('dog'),fix:'Cat or dog nearby'},
 aphid:{name:'Aphids',sprite:'pest_aphid',test:c=>['leafy','herb','flower'].includes(CROPS[c.crop].family),
  deter:(cell)=>neighbours(cell).some(x=>x.crop&&CROPS[x.crop].family==='herb')||herbCount()>=2,fix:'Herbs bring ladybugs'},
 bird:{name:'Bird',sprite:'pest_bird',test:c=>c.stage==='ripe'&&['fruit','seed'].includes(CROPS[c.crop].family),
  deter:()=>animalPresent('deer')||S.cells.length>=25,fix:'Scarecrow or deer'},
 snail:{name:'Snail',sprite:'pest_snail',test:c=>adjacentWater(c)&&['leafy','herb'].includes(CROPS[c.crop].family),
  deter:()=>animalPresent('frog'),fix:'Frog by the pond'},
 boar:{name:'Boar',sprite:'pest_boar',test:c=>['kabocha','satsumaimo','jagaimo','daikon','gobou'].includes(c.crop),
  deter:()=>animalPresent('tanuki')||animalPresent('dog')||S.cells.length>=18,fix:'Fence, tanuki or dog'}};
function animalPresent(kind){const cfg=ANIMALS.find(a=>a.kind===kind);
 return cfg?animalAttraction(cfg).present:false}
function herbCount(){return S.cells.filter(c=>c.crop&&CROPS[c.crop].family==='herb').length}
function pestHash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function pestFor(cell){return cell.pest||null}
function clearPest(cell,why){if(!cell.pest)return false;const kind=cell.pest;
 delete cell.pest;delete cell.pestSince;
 // fix before harvest restores: scare = half back, water/deterrent = all back
 cell.nibble=why==='scare'?Math.floor(nibbleLevel(cell)/2):0;
 cell.nibbled=cell.nibble>0;
 track('pest_cleared',{pest:kind,how:why||'scare'});return true}
function updatePests(now){now=now||Date.now();
 // deterrents clear existing pests gently
 S.cells.forEach(cell=>{if(!cell.pest)return;
  if(PESTS[cell.pest].deter(cell)){clearPest(cell,'deterrent');return}
  // nibble deepens slowly: +1 level per 2h, cap 3 (30% off max)
  cell.nibble=Math.min(3,1+Math.floor((now-(cell.pestSince||now))/(2*3600e3)));
  cell.nibbled=cell.nibble>0});
 const active=S.cells.filter(c=>c.pest).length;if(active>=2)return active;
 const win=Math.floor(now/(6*3600e3));
 for(const cell of S.cells){
  if(S.cells.filter(c=>c.pest).length>=2)break;
  if(!cell.crop||cell.pest||cell.stage==='resting')continue;
  for(const kind in PESTS){const P=PESTS[kind];
   if(!P.test(cell)||P.deter(cell))continue;
   const h=pestHash('pest-'+win+'-'+cell.col+','+cell.row+'-'+kind);
   if(h%100<14){cell.pest=kind;cell.pestSince=now;cell.nibbled=true;cell.nibble=1;
    if(cell.stage!=='ripe'&&cell.ripeAt)cell.ripeAt+=Math.round((cell.ripeAt-now)*.1);
    track('pest_arrived',{pest:kind,crop:cell.crop});
    toast(P.name+' \u00b7 tap crop',P.sprite);save();break}}}
 return S.cells.filter(c=>c.pest).length}
idleStart(()=>setInterval(()=>{if(!document.hidden)updatePests()},60000));
function scarePest(cell){if(!cell.pest)return false;const kind=cell.pest;
 boyVisit(cell,'harvest',cell.crop);clearPest(cell,'scare');
 toast(PESTS[kind].name+' scared','gardener');save();draw();return true}
function drawPests(g,now){
 if(!L.pestSprites)L.pestSprites={};
 const seen=new Set();
 S.cells.forEach(cell=>{if(!cell.pest)return;const key=cell.col+','+cell.row;seen.add(key);
  const P=PESTS[cell.pest],name=P.sprite;if(!TEX[name])return;
  let sp=L.pestSprites[key];
  if(!sp){sp=new PIXI.Sprite(TEX[name]);sp.anchor.set(.5,1);L.pestSprites[key]=sp;L.animals.addChild(sp)}
  if(sp.texture!==TEX[name])sp.texture=TEX[name];
  const c=cellCentre(cell),z=S.cam.z;
  const pg=PEST_GAIT[cell.pest]||PEST_GAIT.rodent;const bob=Math.abs(Math.sin(now*pg.rate+cell.col))*pg.bob*z;
  const[spx,spy]=toScreen(c[0]+34,c[1]+6);
  const w=(cell.pest==='boar'?52:cell.pest==='aphid'?34:42)*z;
  sp.visible=true;sp.scale.set(-w/TEX[name].width,w/TEX[name].height);
  sp.position.set(spx,spy-bob);
  // warning badge
  g.circle(spx,spy-w*.95,9*z).fill({color:0xe9b842,alpha:.95});
  g.circle(spx,spy-w*.95,9*z).stroke({width:2*z,color:0x1f150f,alpha:.9});
  const t=new PIXI.Text({text:'!',style:{fontFamily:'system-ui',fontSize:13*z,fontWeight:'900',fill:0x35241f}});
  t.anchor.set(.5);t.position.set(spx,spy-w*.95);L.animals.addChild(t);
  setTimeout(()=>{if(t.parent)t.parent.removeChild(t);t.destroy()},0);
  // yield pips: filled = remaining, hollow = nibbled away
  const lvl=nibbleLevel(cell);
  for(let i=0;i<3;i++){const px=spx+(i-1)*13*z,py=spy+10*z;
   if(i<3-lvl)g.circle(px,py,4.5*z).fill({color:0xe9b842,alpha:.95});
   else g.circle(px,py,4.5*z).stroke({width:2*z,color:0xe9b842,alpha:.9})}});
 for(const k in L.pestSprites)if(!seen.has(k))L.pestSprites[k].visible=false;
 // ladybug helper when herbs present, scarecrow from 25 plots
 const helpers=[];
 if(herbCount()>=2)helpers.push('ladybug');
 if(S.cells.length>=25)helpers.push('scarecrow');
 helpers.forEach((name,i)=>{if(!TEX[name])return;const key='helper-'+name;seen.add(key);
  let sp=L.pestSprites[key];
  if(!sp){sp=new PIXI.Sprite(TEX[name]);sp.anchor.set(.5,1);L.pestSprites[key]=sp;L.animals.addChild(sp)}
  const b=gardenBounds();
  const base=name==='scarecrow'?{x:b.maxX+64,y:b.minY+30}
   :{x:(b.minX+b.maxX)/2+Math.cos(now/2400)*120,y:b.minY-26+Math.sin(now/1800)*16};
  const pos=resolveAnimalPos({kind:name},base,b,decorList());
  const[spx,spy]=toScreen(pos.x,pos.y);const w=(name==='scarecrow'?46:26)*S.cam.z;
  sp.visible=true;sp.scale.set(w/TEX[name].width,w/TEX[name].height);sp.position.set(spx,spy)})}
function drawAnimals(g,now,b,decor,pondDecor,sakura,flowers){
 const z=S.cam.z;
 updateAnimalPresence(now,false);
 for(const cfg of ANIMALS){
  let sp=L.animalSprites&&L.animalSprites[cfg.kind];
  const hide=()=>{if(sp)sp.visible=false};
  if(!animalAttraction(cfg).present){hide();continue}
  if(cfg.kind==='frog'&&!pondDecor){hide();continue}
  const a=animalSpot(cfg,now,b,pondDecor,decor);
  const[spx,spy]=toScreen(a.x,a.y);
  if(spx<-110||spx>VW+110||spy<-110||spy>VH+110){hide();continue}
  const walk=a.state==='walk',sleep=a.state==='sleep',sniff=a.state==='sniff';
  const pose=sleep?'sleep':walk?(Math.floor(now/260+cfg.phase*9)%2?'walk2':'walk1'):'idle';
  const name=cfg.kind==='dog'?'dog_'+pose:'animal_'+cfg.kind+'_'+pose;
  if(!TEX[name]){hide();continue}
  if(!sp){sp=new PIXI.Sprite(TEX[name]);sp.anchor.set(.5,1);L.animalSprites[cfg.kind]=sp;L.animals.addChild(sp)}
  if(sp.texture!==TEX[name])sp.texture=TEX[name];
  const fr=ATLAS_FRAMES[name];
  const targetW=(cfg.kind==='deer'?54:cfg.kind==='frog'?36:48)*cfg.scale;
  const bob=a.speed>14?Math.abs(Math.sin(a.gait))*(GAIT[cfg.kind]||GAIT.cat).bob*z:(sleep?Math.sin(now/900)*.7*z:0);
  const squash=sniff?0.94:(a.speed>14?1+Math.sin(a.gait*2)*.035:1); // ear/tail bounce via squash sync
  sp.visible=true;
  sp.scale.set(facingScaleX(a.face,SPRITE_FACING['animal_'+cfg.kind])*targetW*z/fr[3],targetW*z/fr[3]*squash);
  sp.position.set(spx,spy+4*z-bob);
  sp.rotation=sniff?0.06*a.face:(a.speed>14?Math.sin(a.gait)*(GAIT[cfg.kind]||GAIT.cat).lean*a.face+a.vx*.0004:0);
  const u=z*cfg.scale;
  g.ellipse(spx,spy+4*z,targetW*z*.42,5.5*z).fill({color:0x1f2f29,alpha:.22});
  const nearBoy=boy&&Math.hypot(boy.x-a.x,boy.y-a.y)<95;
  if(sleep){const zz=1+Math.sin(now/700)*.15,top=spy-targetW*z*fr[4]/fr[3];
   g.circle(spx+20*a.face*z,top-4*z,3*zz*z).stroke({width:1.6*z,color:0x264653,alpha:.75});
   g.circle(spx+28*a.face*z,top-13*z,4.2*zz*z).stroke({width:1.6*z,color:0x264653,alpha:.55})}
  if(['cat','frog','deer','tanuki','dog'].includes(cfg.kind)){
   const sy=spy-(cfg.kind==='deer'?86:64)*u;
   g.poly([spx,sy-8*u,spx+7*u,sy-5*u,spx+7*u,sy+3*u,spx,sy+9*u,spx-7*u,sy+3*u,spx-7*u,sy-5*u])
    .fill({color:0x7ba23f,alpha:.92}).stroke({width:1.6*u,color:0x1f150f,alpha:.85});
   g.poly([spx-3.4*u,sy,spx-1*u,sy+3*u,spx+3.8*u,sy-3.4*u])
    .stroke({width:2*u,color:0xfff8e6,alpha:.95})}
  if(nearBoy&&!sleep){const hy=spy-(cfg.kind==='deer'?72:52)*u+Math.sin(now/300)*2;
   g.circle(spx-4*u,hy,4.4*u).fill({color:0xf28ba8,alpha:.95});
   g.circle(spx+4*u,hy,4.4*u).fill({color:0xf28ba8,alpha:.95});
   g.poly([spx-7.6*u,hy+2*u,spx+7.6*u,hy+2*u,spx,hy+11*u]).fill({color:0xf28ba8,alpha:.95})}
 }
 drawPests(g,now)}

let ghostCell=null;
function updateGhost(){
 if(!pixiReady||!L.ghost)return;
 L.ghost.removeChildren();
 if(!armedSeed||!ghostCell)return;
 const cell=S.cells[ghostCell];
 if(!cell||(cell.stage!=='empty'&&cell.stage!=='resting')||!canPlant(cell,armedSeed).ok)return;
 const c=cellCentre(cell),sp=sprite(CROPS[armedSeed].sprite,56);
 sp.alpha=.55;sp.position.set(c[0],c[1]+19);L.ghost.addChild(sp);
 const ring=new PIXI.Graphics();
 ring.poly(cellPoly(cell.col,cell.row).flat()).stroke({width:3,color:0xffffff,alpha:.8});
 L.ghost.addChild(ring);
 const nb=neighbours(cell).filter(x=>x.crop);
 const ac=CROPS[armedSeed];
 const label=ac.needs?needsText(ac):SOFT_COND.includes(ac.cond)
  ?(conditionMetFor(cell,armedSeed)?'\u2713 Bonus here':'Slower here')
  :conditionMetFor(cell,armedSeed)?'Bonus here':nb.length?('Beside '+[...new Set(nb.map(x=>CROPS[x.crop].name))].slice(0,2).join(' + ')):'Open soil';
 const t=new PIXI.Text({text:label,style:{fontFamily:'system-ui',fontSize:13,fontWeight:'900',fill:0x35241f,stroke:{color:0xf6e5bd,width:4}}});
 t.anchor.set(.5);t.position.set(c[0],c[1]-58);L.ghost.addChild(t)}
const atlasLoaded={},atlasLoading={};
function loadAtlas(idx){if(atlasLoaded[idx])return Promise.resolve(true);
 if(atlasLoading[idx])return atlasLoading[idx];
 atlasLoading[idx]=new Promise(res=>{const i=new Image();
  i.onload=()=>{atlasLoaded[idx]=i;
   if(window.PIXI){const base=PIXI.Texture.from(i);
    for(const k in ATLAS_FRAMES){const f=ATLAS_FRAMES[k];if(f[0]!==idx)continue;
     TEX[k]=new PIXI.Texture({source:base.source,frame:new PIXI.Rectangle(f[1],f[2],f[3],f[4])})}}
   if(pixiReady){decorSig='';sceneSig='';draw()}
   res(true)};
  i.onerror=()=>{delete atlasLoading[idx];res(false)};
  i.src=ATLAS_FILES[idx]});
 return atlasLoading[idx]}
function ensureCropAtlas(k){const t=PLANT_TIER[k];if(t!==undefined)loadAtlas(1+t)}
function neededTiers(){const need=new Set(window.__needTiers||[0]);
 S.cells.forEach(c=>{if(c.crop&&PLANT_TIER[c.crop]!==undefined)need.add(PLANT_TIER[c.crop])});
 if(S.currentSeed&&PLANT_TIER[S.currentSeed]!==undefined)need.add(PLANT_TIER[S.currentSeed]);
 if(typeof armedSeed!=='undefined'&&armedSeed&&PLANT_TIER[armedSeed]!==undefined)need.add(PLANT_TIER[armedSeed]);
 return[...need].sort()}
async function cacheDeferredAtlases(){ // atlases fetched before SW control miss the runtime cache; add them once
 try{if(!('caches' in window)||!navigator.serviceWorker||!navigator.serviceWorker.controller)return;
  const keys=await caches.keys(),name=keys.find(k=>k.startsWith('bloom-again-'));if(!name)return;
  const cache=await caches.open(name),have=new Set((await cache.keys()).map(r=>new URL(r.url).pathname.split('/').pop()));
  const want=ATLAS_FILES.filter(f=>!have.has(f));
  if(want.length)await cache.addAll(want)}catch(e){}}
function deferRest(){
 // After first playable frame: remaining plant tiers + animals, idle only.
 // Seed tray is predictive: warm it when there are empty plots to plant.
 const jobs=[];
 for(let i=1;i<=5;i++)if(!atlasLoaded[i])jobs.push(()=>loadAtlas(i));
 const empty=S.cells.some(c=>c.stage==='empty'||c.stage==='resting');
 if(empty)jobs.push(()=>{if(!picker._built)buildPicker()});
 window.__smartLoad={critical:['atlas-core.webp',...neededTiers().map(t=>'atlas-plants-'+t+'.webp')],
  deferred:jobs.length,emptyPlots:empty,playableAt:Math.round(performance.now())};
 const step=()=>{const j=jobs.shift();if(!j){window.__smartLoad.deferredDone=true;cacheDeferredAtlases();return}
  Promise.resolve(j()).then(()=>setTimeout(step,60))};
 if(window.requestIdleCallback)requestIdleCallback(step,{timeout:4000});
 else setTimeout(step,1200)}
/* Hand-drawn pixel sprites (dog + pests) from pixel maps, same chunky
   style as the atlas animals. Native facing: right. */
const PIXEL_MAPS={
dog_idle:{pal:{B:'#8a5a33',D:'#5d3a1e',W:'#f6e5bd',K:'#1f150f',R:'#c73e1d'},rows:[
'....................','....DD..............','...DBBD.....DD......','...DBBBD...DBBD.....',
'....BBBBBBBBBBBD....','...BWWBBBBBBBBB.....','...BWKBBBBBBBBD.....','....BBBBBRRRR.......',
'.....BBBBBBBB.......','.....BB....BB.......','.....BB....BB.......','....DDD....DDD......']},
dog_walk1:{pal:{B:'#8a5a33',D:'#5d3a1e',W:'#f6e5bd',K:'#1f150f',R:'#c73e1d'},rows:[
'....................','....DD..............','...DBBD.....DD......','...DBBBD...DBBD.....',
'....BBBBBBBBBBBD....','...BWWBBBBBBBBB.....','...BWKBBBBBBBBD.....','....BBBBBRRRR.......',
'.....BBBBBBBB.......','....BB......BB......','...BB........BB.....','..DDD........DDD....']},
dog_walk2:{pal:{B:'#8a5a33',D:'#5d3a1e',W:'#f6e5bd',K:'#1f150f',R:'#c73e1d'},rows:[
'....................','....DD..............','...DBBD.....DD......','...DBBBD...DBBD.....',
'....BBBBBBBBBBBD....','...BWWBBBBBBBBB.....','...BWKBBBBBBBBD.....','....BBBBBRRRR.......',
'.....BBBBBBBB.......','......BBBBBB........','.....BB....BB.......','....DDD....DDD......']},
dog_sleep:{pal:{B:'#8a5a33',D:'#5d3a1e',W:'#f6e5bd',K:'#1f150f',R:'#c73e1d'},rows:[
'....................','....................','....................','.....DDDDDD.........',
'...DDBBBBBBBDD......','..DBWWBBBBBBBBD.....','..DBWKBBBBBRRD......','...BBBBBBBBBB.......',
'....BBBBBBBB........','....................','....................','....................']},
pest_rodent:{pal:{G:'#8a8a92',D:'#5a5a62',P:'#f4a9c0',K:'#1f150f',W:'#fff8e6'},rows:[
'..............','..DD..........','.DGGD....PP...','.GGGGGGGGP....','GGKGGGGGGG....',
'.GGGGGGGGD....','..GG..GG......','..DD..DD......']},
pest_aphid:{pal:{G:'#7ba23f',D:'#405535',K:'#1f150f'},rows:[
'..........','.G..G..G..','GGGGGGGGG.','GKGKGKGKG.','.GGGGGGG..','..G.G.G...']},
pest_bird:{pal:{B:'#354b72',W:'#f6e5bd',O:'#e9b842',K:'#1f150f'},rows:[
'............','....BBB.....','...BKWBB....','..BBBBBBBO..','.BBBBBBB....','..WWWW......',
'...B.B......','..OO.OO.....']},
pest_snail:{pal:{S:'#c98a4b',D:'#8a5a33',G:'#a9b75e',K:'#1f150f'},rows:[
'............','...DDDD.....','..DSSSS D...'.replace(' ',''),'..DSKSSD.G..','...DDDD.GG..',
'.GGGGGGGGG..','............','............']},
pest_boar:{pal:{B:'#6b4a33',D:'#453022',P:'#f4a9c0',W:'#fff8e6',K:'#1f150f'},rows:[
'................','..DD......DD....','.DBBD....DBBD...','..BBBBBBBBBB....',
'.BBBBBBBBBBBW...','BBKBBBBBBBBPP...','.BBBBBBBBBB.....','..BB......BB....','..DD......DD....']},
ladybug:{pal:{R:'#c73e1d',K:'#1f150f'},rows:[
'........','.KRRK...','RRKRRR..','RKRKRR..','.RRRR...','..K.K...']},
scarecrow:{pal:{H:'#e9b842',B:'#354b72',W:'#8a5a33',K:'#1f150f'},rows:[
'....HHHH....','...HHHHHH...','.....WW.....','..BBBBBBBB..','.W.BBBBBB.W.','....BBBB....',
'.....WW.....','.....WW.....','....W..W....']}};
function makePixelSprites(){
 for(const name in PIXEL_MAPS){if(TEX[name])continue;const m=PIXEL_MAPS[name];
  const cv2=document.createElement('canvas');cv2.width=m.rows[0].length*6;cv2.height=m.rows.length*6;
  const g=cv2.getContext('2d');
  m.rows.forEach((row,y)=>{[...row].forEach((ch,x)=>{if(m.pal[ch]){g.fillStyle=m.pal[ch];g.fillRect(x*6,y*6,6,6)}})});
  TEX[name]=PIXI.Texture.from(cv2);
  ATLAS_FRAMES[name]=[-1,0,0,cv2.width,cv2.height]}}
async function initPixi(){
 // Critical path only: core atlas + plant tiers this save shows.
 const tiers=neededTiers();
 await Promise.all([loadAtlas(0),...tiers.map(t=>loadAtlas(1+t))]);
 window.BloomLoader&&BloomLoader.set(.62,'Growing…');
 app=new PIXI.Application();
 await app.init({canvas:cv,width:VW,height:VH,
  resolution:Math.min(devicePixelRatio||1,2),autoDensity:true,
  background:0x849b49,antialias:true,powerPreference:'high-performance'});
 window.BloomLoader&&BloomLoader.set(.8,'Growing…');
 // textures for atlases that arrived before PIXI existed
 for(const idx in atlasLoaded){const base=PIXI.Texture.from(atlasLoaded[idx]);
  for(const k in ATLAS_FRAMES){const f=ATLAS_FRAMES[k];if(f[0]!=idx)continue;
   TEX[k]=new PIXI.Texture({source:base.source,frame:new PIXI.Rectangle(f[1],f[2],f[3],f[4])})}}
 L.backdrop=new PIXI.Container();L.forest=new PIXI.Container();
 L.haze=new PIXI.Container();L.world=new PIXI.Container();
 L.grass=new PIXI.Container();L.soil=new PIXI.Container();
 L.entities=new PIXI.Container();L.entities.sortableChildren=true;
 L.fx=new PIXI.Graphics();L.particles=new PIXI.Graphics();
 L.ghost=new PIXI.Container();L.ambience=new PIXI.Graphics();L.ambient=new PIXI.Graphics();
 L.animals=new PIXI.Container();L.animalSprites={};L.pestSprites={};makePixelSprites();
 L.grassMask=new PIXI.Graphics();
 L.world.addChild(L.grass,L.soil,L.entities,L.ghost,L.fx);
 app.stage.addChild(L.world,L.ambience,L.ambient,L.animals,L.particles);
 pixiReady=true;window.__pixiReady=true;
 window.__pixiResize=()=>{if(!app)return;buildBackdrop();decorSig='';
  app.renderer.resize(VW,VH);syncScene(true)};
 buildBackdrop();syncScene(true);applyAmbience(true);
 app.ticker.add(pixiTick);
 window.BloomLoader&&BloomLoader.set(.92,'Growing…');
 drawNow();requestAnimationFrame(()=>requestAnimationFrame(()=>{
  window.BloomLoader&&BloomLoader.finish();deferRest()}))}
(function loadPixi(){
 loadAtlas(0);neededTiers().forEach(t=>loadAtlas(1+t));
 const fallback=()=>{location.href='index-canvas.html'+location.search};
 const trySrc=(src,next)=>{const sc=document.createElement('script');sc.src=src;
  sc.onload=()=>{window.BloomLoader&&BloomLoader.set(.38,'Growing…');initPixi().catch(e=>{console.error('pixi init failed',e&&e.message);fallback()})};sc.onerror=next;document.head.appendChild(sc)};
 // vendored same-origin first (cacheable, no CDN dependency), CDN second
 trySrc('pixi.min.js?v=b20261226-27',()=>trySrc(
  'https://cdn.jsdelivr.net/npm/pixi.js@8.2.6/dist/pixi.min.js',fallback));
 setTimeout(()=>{if(!pixiReady&&!window.PIXI)fallback()},10000)})();

setInterval(()=>{if(document.hidden)return;let changed=false;const now=Date.now();
 S.cells.forEach(c=>{if(c.stage==='sprout'&&c.ripeAt&&now>(c.plantedAt||c.ripeAt-CROPS[c.crop].grow)+(c.ripeAt-(c.plantedAt||c.ripeAt-CROPS[c.crop].grow))*.55){c.stage='young';changed=true}
  if((c.stage==='young'||c.stage==='sprout')&&c.ripeAt&&now>c.ripeAt){c.stage='ripe';c.ripeSince=now;if(CROPS[c.crop].dayFlower)c.morningFine=true;changed=true;toast(CROPS[c.crop].name+' ripe',CROPS[c.crop].sprite,null,{priority:'low'});pluck(880);updateAnimalPresence(now,true)}});
 S.cells.forEach(c=>{if(c.crossAt&&now>=c.crossAt&&!c.crossDone){c.crossDone=true;S.packets=(S.packets||0)+1;changed=true;toast('+1','sakura_sprout','Seed packet')}});if(changed){save();draw()}},500);

// ---- actions ----
function burst(wx,wy,col,n,fly){if(reduced)n=Math.min(n,3);
 if(particles.length>70)particles.splice(0,particles.length-70);
 for(let i=0;i<n;i++)particles.push({x:wx,y:wy,vx:(Math.random()-.5)*1.6,vy:-Math.random(),t:Date.now()+i*24,life:fly?430:650,col,r:fly?7:5,fly:!!fly})}
function coinPop(sx,sy,txt){const e=document.createElement('div');e.className='pop';e.textContent=txt;
 e.style.left=sx+'px';e.style.top=sy+'px';wrap.appendChild(e);
 requestAnimationFrame(()=>{e.style.left='52px';e.style.top='22px';e.style.opacity='0';e.style.transform='scale(.7)'});setTimeout(()=>e.remove(),480)}
function goalTargets(){const n=S.cells.length;return{sell:Math.min(8,3+Math.floor(n/18)),buy:n>=35?2:1,plant:Math.min(6,2+Math.floor(n/18))}}
function checkGoal(){const g=S.goal;const t=g.tier||0,gt=goalTargets();if(!g.done&&g.sold-(g.baseSold||0)>=gt.sell&&g.bought-(g.baseBought||0)>=gt.buy&&g.planted-(g.basePlanted||0)>=gt.plant){g.tier=t+1;g.baseSold=g.sold;g.baseBought=g.bought;g.basePlanted=g.planted;S.packets=(S.packets||0)+1;
 toast('+1','sakura_sprout','Seed packet');pluck(1047);buzz(30)}}
function sell(...a){return withSaveBatch(()=>sellInner(...a))}
function sellInner(cell,sx,sy){if(visitMode){toast('Visiting','lantern');return false}if(cell.stage!=='ripe')return false;if(isPerennial(cell.crop)&&harvestsLeft(cell)<=0)return false;const v=demandValue(cell),c=cellCentre(cell),cropKey=cell.crop;
 maybeFirstCross(cell);const now=Date.now();chain.n=(now-chain.at<2600)?chain.n+1:1;chain.at=now;
 S.coins+=v;S.goal.sold++;const outcome=harvestCell(cell);
 burst(c[0],c[1]-24,0xe9b842,7,true);burst(c[0],c[1]-18,0xf4a9c0,6,false);
 coinPop(sx,sy,'+'+v+(chain.n>1?' ×'+chain.n:''));pluck(SCALE[Math.min(chain.n-1,SCALE.length-1)]);buzz(14);
 const pill=document.getElementById('coinPill'),rdy=document.getElementById('ready');
 pill.classList.remove('pulse');rdy.classList.remove('pulse');void pill.offsetWidth;pill.classList.add('pulse');rdy.classList.add('pulse');
 actionToast('harvested',1,v,
  chain.n>1?('\u00d7'+chain.n+' \u00b7 +'+v+' coins')
  :outcome==='regrowing'?('+'+v+' coins \u00b7 '+cell.harvestsLeft+' left')
  :outcome==='resting'?('+'+v+' coins \u00b7 finished harvesting'):('+'+v+' coins'));
 hint(S.coins>=price()?'Tap sign \u00b7 '+price():'Tap ripe crop');
 if(!bulkBoy&&readyCount()===0)maybeTomorrowCard();
 track('harvest',{crop:cropKey,value:v,chain:chain.n,outcome:outcome});checkGoal();checkRequest();updateAnimalPresence(Date.now(),true);if(festival.active)festivalSold();if(!bulkBoy)boyVisit(cell,'harvest',cropKey);save();draw();return true}
/* Growth tiers by unlock: 10s,30s,1m,3m,10m,30m,1h,3h,6h,12h,1d,36h,2d */
const GROW_TIERS=[10e3,30e3,60e3,3*60e3,10*60e3,30*60e3,3600e3,3*3600e3,6*3600e3,12*3600e3,24*3600e3,36*3600e3,48*3600e3];
const GROW_LABELS=['10s','30s','1m','3m','10m','30m','1h','3h','6h','12h','1d','36h','2d'];
function growTier(c){const u=c.unlock||0;
 const th=[0,6,12,20,28,36,44,52,60,68,76,84,92];let i=0;
 th.forEach((t,j)=>{if(u>=t)i=j});return i}
function realGrowMs(c){return GROW_TIERS[growTier(c)]}
function growLabel(c){return GROW_LABELS[growTier(c)]}
function clampRipeAt(){const now=Date.now();let changed=false;
 S.cells.forEach(cell=>{if(cell.ripeAt&&cell.ripeAt>now+48*3600e3){
  cell.ripeAt=now+48*3600e3;changed=true}});
 if(changed)save();return changed}
function tomorrowRows(){const growing=S.cells.filter(c=>c.stage==='sprout'||c.stage==='young');
 const ripeNow=S.cells.filter(c=>c.stage==='ripe').length;
 const soon=growing.filter(c=>c.ripeAt&&c.ripeAt-Date.now()<3600e3).length;
 const tom=growing.filter(c=>c.ripeAt&&c.ripeAt-Date.now()>=3600e3&&c.ripeAt-Date.now()<36*3600e3).length;
 const later=growing.length-soon-tom;const nm=nextMilestone();const rows=[];
 if(ripeNow)rows.push(['basket',ripeNow+' ripe now']);
 if(soon)rows.push(['basket',soon+' soon']);
 if(tom)rows.push(['basket',tom+' tomorrow']);
 if(later)rows.push(['sakura_sprout',later+' growing']);
 if(!growing.length)rows.push(['sakura_sprout','Plant']);
 const p=price();rows.push(['signpost',S.coins>=p?'Plot \u00b7 '+p:'Plot \u00b7 '+S.coins+'/'+p]);
 if(nm)rows.push([nm.icon||'kosumosu',nm.title+' \u00b7 '+(nm.land-S.cells.length)+(nm.land-S.cells.length===1?' plot':' plots')]);
 const npm=nextPlantMilestone();
 if(npm&&!(nm&&nm.title&&nm.title.includes(CROPS[npm].name)))rows.push([CROPS[npm].sprite,unlockReason(npm)]);
 const curious=ANIMALS.map(cfg=>animalAttraction(cfg)).find(a=>a.state==='curious');
 if(curious)rows.push(['animal_'+curious.cfg.kind+'_idle',curious.cfg.name+' curious']);
 const req=currentRequest();if(req)rows.push([req.icon||'gardener',req.who+' request']);
 return rows}
function tomorrowLines(){return tomorrowRows().map(r=>r[1])}
function showTomorrow(){syncGardenNameUI();const seen=new Set();
 const rows=tomorrowRows().filter(r=>{if(seen.has(r[1]))return false;seen.add(r[1]);return true}).slice(0,5);
 document.getElementById('tomorrowInfo').innerHTML=
 rows.map((r,i)=>'<button class="tomRow" data-next="'+i+'" style="width:100%;text-align:left;cursor:pointer;font:inherit"><span class="tIcon">'+iconHTML(r[0],26)+'</span><span>'+r[1]+'</span><span style="margin-left:auto">\u203a</span></button>').join('');
 document.querySelectorAll('[data-next]').forEach(btn=>btn.onclick=()=>{
  const label=rows[+btn.dataset.next][1];closeSheets();
  if(/request/.test(label)){showRequest();return}
  if(/^Plot/.test(label)){openLand();return}
  if(/curious/.test(label)){frameGarden(true);return}
  const ripe=S.cells.find(c=>c.stage==='ripe');
  const growing=S.cells.find(c=>c.stage==='sprout'||c.stage==='young');
  const cell=/ripe/.test(label)?ripe:growing||ripe;
  if(cell){const c=cellCentre(cell);jumpTo(c[0],c[1],Math.max(S.cam.z,.9))}
  else showLevel()});
 openSheet('tomorrowSheet')}
function tomorrowPicture(){return tomorrowLines().join(' ')}
function maybeTomorrowCard(){const today=new Date().toDateString();
 if(S.tomorrowShown===today)return;S.tomorrowShown=today;save();
 setTimeout(()=>showDiscovery({title:'Next',body:tomorrowLines().slice(0,2).join(' \u00b7 '),icon:'kosumosu',major:false}),900)}
function plant(...a){return withSaveBatch(()=>plantInner(...a))}
function plantInner(cell,cropKey,silent){if(visitMode){if(!silent)toast('Visiting','lantern');return false}const c=CROPS[cropKey];if(cell.stage!=='empty'&&cell.stage!=='resting'){if(!silent){toast('Plot full','soil_a');buzz(20)}return false}
 const chk=canPlant(cell,cropKey);if(!chk.ok){if(!silent)toast(chk.reason);return false}
 const giftFree=!!(S.giftSeeds&&S.giftSeeds[cropKey]>0),cost=seedCost(cropKey);if(S.coins<cost&&!giftFree){if(!silent){toast(c.name+' \u00b7 '+cost+' coins','coin');armedSeed='wildflower';setCurrentSeed('wildflower');syncArmed();buzz(20)}return false}
 if(cropKey==='sakura_ajisai'){if(!(S.packets>0)){if(!silent)toast('No bee packet yet','flowers');return false}S.packets--}
 if(giftFree)S.giftSeeds[cropKey]--;else S.coins-=cost;S.grownEver=S.grownEver||[];if(!S.grownEver.includes(cropKey))S.grownEver.push(cropKey);S.recent=[cropKey,...(S.recent||[]).filter(x=>x!==cropKey)].slice(0,12);if(!silent)setCurrentSeed(cropKey);
 cell.crop=cropKey;cell.stage='sprout';cell.plantedAt=Date.now();cell.harvestsLeft=c.harvests;cell.harvestsUsed=0;delete cell.watered;delete cell.wateredAt;delete cell.morningFine;delete cell.dawnBonus;delete cell.ripeSince;
 const nb=neighbours(cell);let gf=(S.cells.length>=50?.85:1)*(isIrrigated(cell)?.78:1);
 if(nb.some(x=>x.crop&&CROPS[x.crop].nitrogen))gf*=.85;
 cell.habitatMet=SOFT_COND.includes(c.cond)?conditionMetFor(cell,cropKey):undefined;
 gf*=habitatFactor(cell,cropKey); // soft habitat: bonus/faster or slower, never fail
 gf=Math.min(1.25,Math.max(.7,gf)); // growth bonus capped +30%
 cell.ripeAt=Date.now()+(S.proto?c.grow*gf:realGrowMs(c)*gf);S.goal.planted++;
 const p=cellCentre(cell);burst(p[0],p[1]-8,0x7ec8e3,5,false);burst(p[0],p[1]-14,0xa9b75e,5,false);
 if(!bulkBoy){pluck(523);buzz(10);boyVisit(cell,'plant')}if(!silent)actionToast('planted',1,0,c.name+' planted \u00b7 ripe '+growLabel(c));if(!bulkBoy&&!S.cells.some(x=>x.stage==='empty'||x.stage==='resting'))maybeTomorrowCard();
 if(!bulkBoy){track('plant',{crop:cropKey,cost:giftFree?0:cost,plots:S.cells.length,market:marketOffer()&&marketOffer().crop===cropKey?marketOffer().kind:'none'});checkGoal();checkRequest();updateAnimalPresence(Date.now(),true);updatePests();save();draw()}return true}
function buyLand(...a){return withSaveBatch(()=>buyLandInner(...a))}
function buyLandInner(choice){const p=price();if(S.coins<p){toast('Sell ripe first','basket');return false}
 const f=(choice&&choice.col!==undefined)?choice:frontierCell(),lt=nextLandType();S.coins-=p;S.cells.push({col:f.col,row:f.row,crop:null,stage:'empty',type:lt,freshUntil:Date.now()+60000});S.frontier++;S.goal.bought++;
 reveal={col:f.col,row:f.row,t:Date.now()};
 if(S.coins<seedCost(S.currentSeed||'ichigo')){
  S.giftSeeds=S.giftSeeds||{};const gk=S.currentSeed||'ichigo';
  S.giftSeeds[gk]=(S.giftSeeds[gk]||0)+3;
  setTimeout(()=>toast('3 free seeds','sakura_sprout'),600)}track('buy_plot',{price:p,type:lt,plots:S.cells.length});const c=cellCentre(f);
 burst(c[0],c[1]-20,0xf4a9c0,16,false);burst(c[0],c[1]-10,0xf6e5bd,10,false);
 pluck(659);setTimeout(()=>pluck(880),140);buzz(28);const nl=document.getElementById('newLand');nl.style.display='block';clearTimeout(nl._t);nl._t=setTimeout(()=>nl.style.display='none',1400);toast('Plot \u00b7 '+price(),'signpost');
 hint('Tap new plot');frameGarden(true);checkGoal();
 const m=milestoneFor(S.cells.length);
 if(m)showDiscovery(m);
 updateAnimalPresence(Date.now(),true);
 if(S.cells.length===10&&!S.a2hsShown&&!localStorage.getItem('bloom-a2hs')&&!isStandalone()){S.a2hsShown=1;try{localStorage.setItem('bloom-a2hs','1')}catch(e){}save();const ask=()=>{if(document.getElementById('discovery').classList.contains('show')||document.querySelector('.sheet.open')||picker.classList.contains('open')){setTimeout(ask,1800);return}openSheet('installSheet')};setTimeout(ask,2200)}
 if(S.cells.length%7===0)setTimeout(()=>{S.packets=(S.packets||0)+1;save();toast('+1','sakura_sprout','Seed packet')},2200);if([12,25,50,100].includes(S.cells.length))setTimeout(()=>toast('Save garden link','signpost'),3200);requestPersistentStorage()
 if(lt!=='soil'&&!MILESTONE_MAJOR[S.cells.length])
  setTimeout(()=>toast(lt==='pond'?'Pond: lotus here':lt==='paddy'?'Rice paddy: plant rice here':'Channel: thirsty crops',lt==='pond'?'pond':lt==='paddy'?'paddy':'droplet'),900);
 save();draw();return true}

// ---- scale: bulk zones, jump, minimap ----
function bulkPlantPlan(){const empty=S.cells.filter(c=>c.stage==='empty'&&!c.crop);
 const mix=Object.keys(CROPS).filter(k=>!CROPS[k].special&&k!=='wildflower'&&isUnlocked(k))
  .sort((a,b)=>CROPS[a].unlock-CROPS[b].unlock);let coins=S.coins;const plan=[];
 const costOf=new Map(mix.map(k=>[k,seedCost(k)]));
 empty.forEach((cell,i)=>{const options=mix.filter(k=>canPlant(cell,k).ok&&coins>=costOf.get(k));
  const k=options.length?options[i%options.length]:(canPlant(cell,'wildflower').ok?'wildflower':null);
  if(k){plan.push([cell,k]);coins-=costOf.get(k)}});return plan}
function bulkPlantEstimate(){return bulkPlantPlan().reduce((t,[,k])=>t+seedCost(k),0)}
let festival={active:false,target:0,sold:0};
function festivalSold(){if(!festival.active)return;festival.sold++;const left=readyCount();
 const bar=document.getElementById('festivalBar');
 if(festival.sold>=festival.target||left===0){festival.active=false;window.__festivalActive=false;bar.style.display='none';
  toast('Festival done \u00b7 '+festival.sold,'basket');hint('Tap empty soil to plant')}
 else{bar.innerHTML=iconHTML('basket',24,true)+' Swipe ripe \u00b7 '+festival.sold+'/'+festival.target;bar.style.display='flex'}
 syncHUD()}
function bulkHarvest(){if(visitMode){toast('Visiting','lantern');return 0}
 const ripe=S.cells.filter(c=>c.stage==='ripe'&&c.crop);if(!ripe.length){toast('Nothing ripe','basket');return 0}
 if(!festival.active&&ripe.length>6){festival={active:true,target:Math.min(18,Math.max(12,Math.ceil(ripe.length/2))),sold:0};
  window.__festivalActive=true;
  const bar=document.getElementById('festivalBar');bar.innerHTML=iconHTML('basket',24,true)+' Swipe ripe \u00b7 0/'+festival.target;bar.style.display='flex';
  hint('Swipe ripe crops');frameGarden(true);syncHUD();return 0}
 festival.active=false;window.__festivalActive=false;document.getElementById('festivalBar').style.display='none';bulkBoy=true;bulkDepth++;
 let total=0,full=0;ripe.forEach(cell=>{const v=demandValue(cell);total+=v;
  if(S.soldCount<=demandCap())full++;harvestCell(cell);S.goal.sold++});
 S.coins+=total;const c=cellCentre(ripe[0]);burst(c[0],c[1]-24,0xe9b842,14,true);
 coinPop(VW/2-30,VH*.45,'+'+total);pluck(880);buzz(24);
 actionToast('harvested',ripe.length,total,ripe.length+' harvested \u00b7 +'+total+' coins');
 hint(S.coins>=price()?'Tap sign \u00b7 '+price():'Tap empty soil');
 checkGoal();checkRequest();updateAnimalPresence(Date.now(),true);bulkDepth--;bulkBoy=false;ripe.slice(0,6).forEach(c=>boyVisit(c,'harvest',c.crop));save();draw();return total}
function bulkPlant(){const plan=bulkPlantPlan();
 if(!plan.length){toast('No empty plots','soil_a');return 0}
 const empty=plan.map(([cell])=>cell);
 let n=0;bulkBoy=true;bulkDepth++;plan.forEach(([cell,k])=>{
  if(plant(cell,k,true))n++});bulkDepth--;
 if(n){bulkDepth++;checkGoal();checkRequest();updateAnimalPresence(Date.now(),true);updatePests();bulkDepth--}
 if(n){pluck(659);buzz(18);actionToast('planted',n,0,n+' planted')}
 else toast('Needs empty soil','soil_a');
 bulkBoy=false;if(n)boyVisit(empty[Math.floor(empty.length/2)],'plant');save();draw();return n}
let minimapSig='';
function drawMinimap(){const mc=document.getElementById('minimap');if(!mc)return;
 const sig=S.cells.length+'|'+readyCount();if(sig===minimapSig)return;minimapSig=sig;
 const g=mc.getContext('2d');g.clearRect(0,0,152,104);g.fillStyle='#405535';g.fillRect(0,0,152,104);
 const diffs=S.cells.map(c=>c.col-c.row),sums=S.cells.map(c=>c.col+c.row);
 const dMin=Math.min(...diffs),dMax=Math.max(...diffs),sMin=Math.min(...sums),sMax=Math.max(...sums);
 const sc=Math.min(132/Math.max(2,dMax-dMin+2),88/Math.max(2,(sMax-sMin+2)/2));
 const x0=76-((dMin+dMax)/2)*sc,y0=52-((sMin+sMax)/2)*sc/2-sc/2;
 const diamond=(col,row,fill,stroke)=>{const x=x0+(col-row)*sc,y=y0+(col+row)*sc/2;
  g.beginPath();g.moveTo(x,y);g.lineTo(x+sc,y+sc/2);g.lineTo(x,y+sc);g.lineTo(x-sc,y+sc/2);g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}};
 S.cells.forEach(c=>diamond(c.col,c.row,c.stage==='ripe'?'#e9b842':c.stage==='empty'?'#986344':'#7ba23f'));
 const f=frontierCell();diamond(f.col,f.row,null,'#f6e5bd')}
function jumpTo(x,y,z){camTarget={x,y,z:z||Math.max(S.cam.z,.62)};draw()}
// ---- sheets ----
const sheets=['marketSheet','landSheet','todaySheet','basketSheet','menuSheet','beeSheet','plantSheet','tomorrowSheet','installSheet','requestSheet','levelSheet','nameSheet','postcardSheet','loadSheet','gardensSheet'];
const sheetEls=sheets.map(id=>document.getElementById(id));
let sheetOpener=null;
function openSheet(id){if(typeof hidePicker==='function')hidePicker();
 const ae=document.activeElement;
 if(ae&&ae!==document.body&&!ae.closest('.sheet'))sheetOpener=ae;
 sheetEls.forEach((el,i)=>el.classList.toggle('open',sheets[i]===id));document.body.classList.add('sheet-open');
 const el=sheetEls[sheets.indexOf(id)];el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
 const title=el.querySelector('h3');
 if(title&&title.textContent)el.setAttribute('aria-label',title.textContent);
 const x=el.querySelector('[data-close]');
 if(x)[320,650,1050].forEach(ms=>setTimeout(()=>{
  if(el.classList.contains('open')&&!el.contains(document.activeElement))x.focus({preventScroll:true})},ms));
 trackScreen(id.replace('Sheet',''))}
document.addEventListener('keydown',e=>{
 const open=document.querySelector('.sheet.open');if(!open)return;
 if(e.key==='Escape'){closeSheets();return}
 if(e.key!=='Tab')return;
 const f=[...open.querySelectorAll('button,input,select,a[href],[tabindex]')]
  .filter(el=>el.offsetParent!==null&&el.tabIndex>=0&&!el.disabled);
 if(!f.length)return;
 const first=f[0],last=f[f.length-1];
 if(e.shiftKey&&(document.activeElement===first||!open.contains(document.activeElement))){e.preventDefault();last.focus({preventScroll:true})}
 else if(!e.shiftKey&&(document.activeElement===last||!open.contains(document.activeElement))){e.preventDefault();first.focus({preventScroll:true})}});
function closeSheets(){const wasOpen=sheetEls.some(el=>el.classList.contains('open'));
 sheetEls.forEach(el=>el.classList.remove('open'));document.body.classList.remove('sheet-open');selected=null;trackScreen('garden');if(window.__plantTimer){clearInterval(window.__plantTimer);window.__plantTimer=null}
 if(wasOpen&&sheetOpener&&sheetOpener.isConnected&&
    (!document.activeElement||document.activeElement===document.body||document.activeElement.closest('.sheet')))
  sheetOpener.focus({preventScroll:true});
 try{window.scrollTo(0,0);resize();if(S.cells.length<=18)frameGarden(false);draw()}catch(e){}}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeSheets);
function renderSeedGrid(){showPicker(null)} // Seeds button and soil tap share one compact bottom sheet
document.getElementById('seedsBtn').onclick=()=>{selected=null;showPicker(null)};
document.getElementById('modeSowIcon').innerHTML=iconHTML('sakura_sprout',32);
document.getElementById('modeWaterIcon').innerHTML=iconHTML('droplet',32);
document.getElementById('modeHarvestIcon').innerHTML=iconHTML('basket',32);
document.querySelectorAll('.modeBtn').forEach(b=>b.onclick=()=>{
 clearToast(); // a mode switch never inherits a stale toast or queued hint
 if(b.dataset.mode==='sow'&&boyMode==='sow'){jumpToNextSowTarget();return}
 if(b.dataset.mode==='water'&&boyMode==='water'){jumpToNextThirsty();return}
 setBoyMode(b.dataset.mode,true);pluck(659);buzz(8);
 if(b.dataset.mode==='sow'){sowFocusKey=null;hint(sowHintText());
  const targets=sowTargets();
  const anyVisible=targets.some(cell=>{const c=cellCentre(cell),sp=toScreen(c[0],c[1]);
   return sp[0]>40&&sp[0]<VW-40&&sp[1]>110&&sp[1]<VH-170});
  if(targets.length&&!anyVisible)jumpToNextSowTarget()}
 if(b.dataset.mode==='water'){waterFocusKey=null;
  const targets=thirstyTargets();
  hint(targets.length?'Tap thirsty crop \u00b7 '+targets.length:'All watered');
  const anyVisible=targets.some(cell=>{const c=cellCentre(cell),sp=toScreen(c[0],c[1]);
   return sp[0]>40&&sp[0]<VW-40&&sp[1]>110&&sp[1]<VH-170});
  if(targets.length&&!anyVisible)jumpToNextThirsty()}
 draw()});
const _bb=document.getElementById('basketBtn');if(_bb)_bb.onclick=()=>{updateOrder();openSheet('basketSheet')};
let menuIconsDone=false;
function menuIcon(name){const f=frameOf(name);
 const w=f&&f[4]>f[3]?Math.max(12,Math.round(26*f[3]/f[4])):26;
 return '<span class="mIcon">'+iconHTML(name,w)+'</span>'}
function fillMenuIcons(){if(menuIconsDone)return;menuIconsDone=true;
 document.querySelectorAll('#menuSheet [data-icon]').forEach(b=>{
  b.innerHTML=menuIcon(b.dataset.icon)+b.textContent});
 document.getElementById('installHero').innerHTML=iconHTML('torii',64);
 document.getElementById('beeRow').innerHTML=iconHTML('ajisai',36,true)+' \u00d7 '+iconHTML('ichigo',36,true)+
  ' \u2192 '+iconHTML('flowers_purple',36,true)+' Sakura Ajisai '+
  '<span class="chip">'+iconHTML('coin',18,true)+'40</span>'}
let gardenNameSource='menu',nameTargetId=null;
function syncGardenNameUI(){
 const name=gardenName(),btn=document.getElementById('gardenNameBtn');
 if(btn)btn.innerHTML=menuIcon('signpost')+'<span class="gName">Name · '+escapeHTML(name)+'</span>';
 const gb=document.getElementById('gardensBtn');
 if(gb&&typeof gardenStore!=='undefined'&&gardenStore)gb.innerHTML=
  menuIcon('sakura_tree')+'<span class="gName">Gardens \u00b7 '+
  gardenStore.gardens.length+'</span>';
 const mt=document.getElementById('menuTitle');if(mt)mt.textContent=name;
 const tt=document.getElementById('tomorrowTitle');if(tt)tt.textContent=name+' \u00b7 Next';
 const pt=document.getElementById('postcardTitle');if(pt)pt.textContent=name;
 if(!visitMode)document.title=name+' \u00b7 Bloom'}
function syncGardenNameCount(){
 const input=document.getElementById('gardenNameInput');
 document.getElementById('gardenNameCount').textContent=[...input.value].length+'/'+MAX_GARDEN_NAME}
function openGardenName(source,targetId){
 gardenNameSource=source||'menu';nameTargetId=targetId||null;
 if(visitMode){toast('Visiting '+gardenName(),'signpost');return}
 fillMenuIcons();
 document.getElementById('nameSignIcon').innerHTML=iconHTML('signpost',44);
 const input=document.getElementById('gardenNameInput');
 const target=nameTargetId?gardenStore.gardens.find(g=>g.id===nameTargetId):null;
 input.value=target?gardenName(target.state):gardenName();
 syncGardenNameCount();openSheet('nameSheet');
 track('garden_name_open',{source:gardenNameSource});
 setTimeout(()=>{try{input.focus({preventScroll:true});input.select()}catch(e){}},360)}
function saveGardenName(){
 const input=document.getElementById('gardenNameInput'),name=sanitizeGardenName(input.value);
 if(nameTargetId&&nameTargetId!==activeGardenId){
  const target=gardenStore.gardens.find(g=>g.id===nameTargetId);
  if(target){target.state.gardenName=name;target.updatedAt=new Date().toISOString();
   gardenJson.delete(target.id);persistGardens()}
  nameTargetId=null;renderGardens();openSheet('gardensSheet');
  toast(name,'signpost');pluck(784);buzz(12);
  track('garden_named',{source:gardenNameSource,length:[...name].length,
   is_default:name===DEFAULT_GARDEN_NAME});return}
 nameTargetId=null;
 const blankName=!input.value.trim();
 S.gardenName=name;save();syncGardenNameUI();
 if(gardenNameSource==='gardens'){renderGardens();openSheet('gardensSheet')}
 else closeSheets();
 draw();
 toast(blankName?'Name kept as '+name:name,'signpost');pluck(784);buzz(12);
 track('garden_named',{source:gardenNameSource,length:[...name].length,
  is_default:name===DEFAULT_GARDEN_NAME})}
document.getElementById('gardenNameBtn').onclick=()=>openGardenName('menu');
document.getElementById('gardenNameSave').onclick=saveGardenName;
document.getElementById('gardenNameDefault').onclick=()=>{
 const input=document.getElementById('gardenNameInput');
 input.value=DEFAULT_GARDEN_NAME;syncGardenNameCount();input.focus({preventScroll:true})};
document.getElementById('gardenNameInput').addEventListener('input',e=>{
 const clean=cleanGardenNameInput(e.target.value);
 if(clean!==e.target.value)e.target.value=clean;
 syncGardenNameCount()});
document.getElementById('gardenNameInput').addEventListener('keydown',e=>{
 if(e.key==='Enter'){e.preventDefault();saveGardenName()}});
document.getElementById('levelBtn').onclick=()=>{showLevel();pluck(659)};
document.getElementById('menuBtn').onclick=()=>{fillMenuIcons();syncTimeButtons();
 const rq=currentRequest();
 document.getElementById('requestBtn').innerHTML=
  menuIcon(rq?rq.icon:'animal_cat_idle')+'Request';
 document.getElementById('menuNote').textContent='';syncGardenNameUI();if(typeof syncUndoLoadBtn==='function')syncUndoLoadBtn();syncUndoClearBtn();syncRequestBadge();openSheet('menuSheet')};
document.getElementById('musicBtn').onclick=()=>setMusic(!musicOn);
document.getElementById('musicMenuBtn').onclick=()=>setMusic(!musicOn);
syncMusicUI();
let installPrompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;track('install_prompt',{})});addEventListener('appinstalled',()=>track('install',{}));
document.getElementById('installBtn').onclick=async()=>{
 if(installPrompt){installPrompt.prompt();const r=await installPrompt.userChoice;
  track('install_choice',{outcome:r.outcome});if(r.outcome==='accepted')toast('Saved','torii');installPrompt=null;return}
 toast('Share \u2192 Add to Home Screen','torii')};
document.getElementById('tomorrowBtn').onclick=showTomorrow;
document.getElementById('postcardBtn').onclick=()=>{toast('Making postcard','sakura_tree');postcard()};
document.getElementById('giftBtn').onclick=()=>{track('share',{kind:'gift'});const k=S.currentSeed||'ichigo';
 document.getElementById('menuNote').textContent='';
 shareText(gardenName()+' gift','A free '+displayName(k)+' seed from '+gardenName(),shareLink('#gift='+k+'.'+nonce()+'.'+textToB64Url(gardenName())),'Gift link copied')};
document.getElementById('visitBtn').onclick=()=>{track('share',{kind:'visit'});
 document.getElementById('menuNote').textContent='';
 shareText('Visit '+gardenName(),'Come and see '+gardenName()+'.',visitLink(),'Visit link copied')};
document.getElementById('requestBtn').onclick=()=>{const reqs=['Cat: Ajisai corner','Cat: three flowers','Cat: one golden crop','Cat: quiet water'];
 S.requestNote=reqs[S.cells.length%reqs.length];save();
 document.getElementById('menuNote').textContent=S.requestNote;toast('Cat request','animal_cat_idle')};
document.getElementById('notifyBtn').onclick=async()=>{if(!('Notification' in window)){
  toast('Notes unavailable here','droplet');return}
 const perm=await Notification.requestPermission();
 if(perm!=='granted'){toast('No note set','droplet');return}
 const next=S.cells.filter(c=>c.ripeAt).sort((a,b)=>a.ripeAt-b.ripeAt)[0];
 const delay=next?Math.max(1000,Math.min(next.ripeAt-Date.now(),2147483647)):3600e3;
 setTimeout(()=>new Notification('Bloom',{body:'Some crops are ripe.'}),delay);
 toast('Ripe note set','droplet')};
function syncTimeButtons(){const b=document.getElementById('seasonBtn');
 const v=S.seasonPreview?S.seasonPreview[0].toUpperCase()+S.seasonPreview.slice(1):'Auto';
 b.textContent='Season '+v;
 b.setAttribute('aria-label','Season preview, '+v+'. Tap to change')}
syncTimeButtons();
document.getElementById('seasonBtn').onclick=()=>{
 const order=[null,'spring','summer','autumn','winter'];
 S.seasonPreview=order[(order.indexOf(S.seasonPreview||null)+1)%order.length];
 save();syncTimeButtons();applyAmbience(true);draw()};
let plantSheetCell=null;
function growthProgress(cell){if(cell.stage==='ripe')return 1;
 const total=Math.max(1000,(cell.ripeAt||Date.now())-(cell.plantedAt||((cell.ripeAt||Date.now())-CROPS[cell.crop].grow)));
 return Math.max(0,Math.min(1,1-((cell.ripeAt||Date.now())-Date.now())/total))}
function stageName(cell){if(cell.stage==='ripe')return 'Ripe';
 if(cell.stage==='resting')return 'Finished harvesting';
 if(cell.harvestsUsed>0)return 'Regrowing';
 const p=growthProgress(cell);return p<.33?'Sprout':p<.66?'Young':'Bud'}
function renderPlantSheet(){const cell=plantSheetCell;if(!cell||!cell.crop)return;const c=CROPS[cell.crop];
 document.getElementById('plantIcon').innerHTML=iconHTML(c.sprite,64);
 document.getElementById('plantName').textContent=displayName(cell.crop);
 const bb=bonusBreakdown(cell),value=sellValue(cell);
 const remain=Math.max(0,(cell.ripeAt||Date.now())-Date.now());
 const chips=[];
 if(cell.stage!=='resting'&&cell.stage!=='ripe')chips.push(['sakura_sprout',fmtCountdown(remain,cell.ripeAt),0]);
 if(isPerennial(cell.crop)&&cell.stage!=='resting')chips.push(['basket',
  'Harvests '+'\u25cf'.repeat(harvestsLeft(cell))+
  '\u25cb'.repeat(Math.max(0,c.harvests-harvestsLeft(cell)))+
  ' '+harvestsLeft(cell)+' of '+c.harvests+' left',harvestsLeft(cell)>0?1:0]);
 chips.push(['coin','Sells '+value+(value>c.sell?' \u2605':'')+(isPerennial(cell.crop)?' each harvest':''),0]);
 {const o=marketOffer();if(o&&o.crop===cell.crop)chips.push(['coin',(o.kind==='discount'?'\u2193':'\u2191')+' '+fmtMarketLeft(marketLeft(o)),1])}
 chips.push([conditionMet(cell)?'flowers':'sakura_sprout',
  COND_SHORT[c.cond]+(conditionMet(cell)?' \u2713 +15%':''),conditionMet(cell)?1:0]);
 if(bb.total)chips.push(['coin',bb.parts.length===1
  ?'Bonus \u00b7 '+bb.parts[0][0]+' +'+bb.parts[0][1]+'%'
  :'Bonus +'+bb.total+'% ('+bb.parts.map(x=>x[0]+' +'+x[1]+'%').join(', ')+')',1]);
 if(c.ph)chips.push(['ajisai',['Blue','Purple','Pink'][Math.floor(seeded(cell.col*3+cell.row*7)*3)%3],0]);
 if((cell.pest||nibbleLevel(cell))&&sellValue(cell)<baseSellValue(cell))
  chips.push([cell.pest?PESTS[cell.pest].sprite:'coin',
   baseSellValue(cell)+' \u2192 '+sellValue(cell)+' \u00b7 -'+nibbleCut(cell)+'%',0]);
 if(cell.pest)chips.push([PESTS[cell.pest].sprite,
  PESTS[cell.pest].name+' \u00b7 water \u00b7 '+
  PESTS[cell.pest].fix.charAt(0).toLowerCase()+PESTS[cell.pest].fix.slice(1),0]);
 const attCfg=attractionForCrop(cell.crop)[0];
 if(attCfg)chips.push(['animal_'+attCfg.kind+'_idle',
  animalMeterText(attCfg,animalAttraction(attCfg)),0]);
 document.getElementById('plantChips').innerHTML=chips.map(ch=>
  '<span class="chip'+(ch[2]?' good':'')+'">'+iconHTML(ch[0],20,true)+ch[1]+'</span>').join('');
 document.getElementById('plantSheet').setAttribute('aria-label',displayName(cell.crop)+', '+chips.map(ch=>ch[1]).join(', '));
 const pill=document.getElementById('plantStatus');
 if(cell.watered&&cell.stage!=='ripe'){pill.style.display='flex';
  pill.innerHTML=iconHTML('droplet',18,true)+' Watered'+
   (cell.wateredAt?' \u00b7 '+new Date(cell.wateredAt).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):'')}
 else pill.style.display='none';
 document.getElementById('growFill').style.width=Math.round(growthProgress(cell)*100)+'%';
 const steps=['Sprout','Young','Bud','Ripe'],
  cur=cell.stage==='resting'?0:cell.harvestsUsed>0&&cell.stage!=='ripe'?2:steps.indexOf(stageName(cell));
 document.getElementById('stageSteps').innerHTML=steps.map((x,i)=>
  '<i class="'+(i<=cur?'on':'')+'"></i>').join('')+'<b>'+
  (cell.stage==='resting'?'Finished harvesting':steps[cur])+'</b>';
 document.getElementById('stageSteps').setAttribute('aria-label','Stage '+stageName(cell));
 let action=null;
 if(cell.pest)action=iconHTML('droplet',24,true)+' Water \u00b7 clears '+PESTS[cell.pest].name.toLowerCase();
 else if(cell.stage==='resting')action=iconHTML('sakura_sprout',24,true)+' Plant again \u00b7 '+iconHTML('coin',20,true)+' '+seedCost(cell.crop);
 else if(cell.stage==='ripe')action=iconHTML('basket',24,true)+' Sell \u00b7 '+iconHTML('coin',20,true)+' '+value;
 else if(!cell.watered){const saved=remain-Math.max(3000,remain*.55);
  action=iconHTML('droplet',24,true)+' Water \u00b7 saves '+fmtCountdown(saved).replace(/^in /,'')}
 const btn=document.getElementById('plantActionBtn');
 btn.style.display=action?'':'none';if(action)btn.innerHTML=action;btn.disabled=false;
 btn.setAttribute('aria-label',cell.pest?'Water, clears '+PESTS[cell.pest].name.toLowerCase():cell.stage==='resting'?'Plant again for '+seedCost(cell.crop)+' coins':cell.stage==='ripe'?'Sell for '+value+' coins':'Water, ripe sooner');
 const cureBtn=document.getElementById('cureBtn'),crossBtn=document.getElementById('crossBtn');
 const chooseBtn=document.getElementById('chooseSeedBtn');
 const clearBtn=document.getElementById('clearPlotBtn');
 const typeName={soil:'soil',pond:'pond',paddy:'paddy',irrigation:'channel'}[cellType(cell)];
 clearBtn.style.display=cell.crop?'':'none';
 if(clearBtn.dataset.armed!=='1')clearBtn.textContent='Clear '+typeName;
 clearBtn.setAttribute('aria-label','Clear this '+typeName+' plot');
 clearBtn.onclick=()=>{
  if(clearBtn.dataset.armed!=='1'){clearBtn.dataset.armed='1';
   clearBtn.textContent='Clear plot? Tap again';
   setTimeout(()=>{delete clearBtn.dataset.armed;
    if(plantSheetCell===cell)renderPlantSheet()},4000);return}
  delete clearBtn.dataset.armed;clearPlot(cell)};
 chooseBtn.style.display=cell.stage==='resting'?'':'none';
 chooseBtn.innerHTML=iconHTML('sakura_sprout',22,true)+' Choose another seed';
 chooseBtn.setAttribute('aria-label','Choose another seed for this plot');
 chooseBtn.onclick=()=>{const ci=S.cells.indexOf(cell);
  picker._preset={group:'foryou',filter:'unlocked',detail:null,
   title:'Choose a seed',
   msg:'Finished harvesting. Pick a seed for this plot. Plant replaces the finished crop.'};
  showPicker(ci)};
 const canCure=cell.stage==='ripe'&&c.cure&&!(cell.ripeSince&&Date.now()-cell.ripeSince>realGrowMs(c)*.5);
 const crossMate=cell.stage==='ripe'&&neighbours(cell).find(x=>x.stage==='ripe'&&x.crop&&x.crop!==cell.crop&&((CROPS[x.crop].family==='flower'&&c.family==='flower')||[cell.crop,x.crop].sort().join('+')==='ajisai+ichigo'));
 cureBtn.style.display=canCure?'':'none';
 cureBtn.innerHTML=iconHTML('kabocha',22,true)+(cell.cureIntent?' Curing':' Cure \u00b7 ~'+Math.round(value*1.2));
 cureBtn.setAttribute('aria-label','Leave to cure, about '+Math.round(value*1.2)+' coins');
 crossBtn.style.display=crossMate?'':'none';
 crossBtn.innerHTML=crossMate?iconHTML('flowers',22,true)+(cell.crossAt?' Bee visiting':' Bee \u00b7 '+CROPS[crossMate.crop].name):'';
 if(crossMate)crossBtn.setAttribute('aria-label','Leave for bee, cross with '+CROPS[crossMate.crop].name)}
function showPlant(cell){plantSheetCell=cell;renderPlantSheet();openSheet('plantSheet');
 if(window.__plantTimer)clearInterval(window.__plantTimer);
 window.__plantTimer=setInterval(()=>{if(!document.getElementById('plantSheet').classList.contains('open')){
   clearInterval(window.__plantTimer);window.__plantTimer=null;return}renderPlantSheet()},1000)}
function clearPlot(cell){
 const ci=S.cells.indexOf(cell);if(ci<0||!cell.crop)return;
 try{localStorage.setItem('bloom-clear-undo',
  JSON.stringify({index:ci,cell:JSON.parse(JSON.stringify(cell))}))}catch(e){}
 const type=cellType(cell);
 S.cells[ci]={col:cell.col,row:cell.row,crop:null,stage:'empty',type};
 selected=ci;save();syncModeUI();syncUndoClearBtn();closeSheets();
 setBoyMode('sow',true);hint(sowHintText());draw();
 toast('Plot cleared. Undo in Menu.','soil_a');buzz(14);
 track('clear_plot',{type})}
function syncUndoClearBtn(){const b=document.getElementById('undoClearBtn');if(!b)return;
 let has=false;try{has=!!localStorage.getItem('bloom-clear-undo')}catch(e){}
 b.style.display=has?'flex':'none'}
function undoClear(){
 let raw=null;try{raw=JSON.parse(localStorage.getItem('bloom-clear-undo'))}catch(e){}
 if(!raw||!raw.cell){syncUndoClearBtn();return}
 const cur=S.cells[raw.index];
 if(!cur||cur.crop){toast('That plot is planted now','sakura_sprout');return}
 S.cells[raw.index]=raw.cell;
 try{localStorage.removeItem('bloom-clear-undo')}catch(e){}
 save();syncModeUI();syncUndoClearBtn();closeSheets();draw();
 toast(CROPS[raw.cell.crop].name+' is back','sakura_sprout');
 track('clear_plot_undo',{})}
document.getElementById('undoClearBtn').onclick=undoClear;
function waterCell(...a){return withSaveBatch(()=>waterCellInner(...a))}
function waterCellInner(cell,silent){if(cell&&cell.pest){clearPest(cell,'water');if(!bulkBoy){toast('Recovered','droplet');save();draw()}return true}
 if(!cell||!cell.crop||cell.stage==='ripe'||cell.stage==='resting'||cell.watered)return false;
 cell.watered=true;cell.wateredAt=Date.now();
 cell.ripeAt=Date.now()+Math.max(3000,(cell.ripeAt-Date.now())*.55);
 if(!bulkBoy){const p=cellCentre(cell);burst(p[0],p[1]-20,0x7ec8e3,9,false);pluck(740);
  if(!silent)actionToast('watered',1,0,CROPS[cell.crop].name+' watered');
  boyVisit(cell,'water');save();syncModeUI();draw()}return true}
document.getElementById('plantActionBtn').onclick=()=>{const cell=plantSheetCell;if(!cell)return;
 closeSheets();
 if(cell.pest){waterCell(cell);showPlant(cell)}
 else if(cell.stage==='resting'){plant(cell,cell.crop)}
 else if(cell.stage==='ripe'){const p=cellCentre(cell),sp=toScreen(p[0],p[1]);sell(cell,sp[0],sp[1])}
 else if(cell.ripeAt&&!cell.watered){if(waterCell(cell))showPlant(cell)}};
let selectedLandChoice=null;
function frontierOptions(){const owned=new Set(S.cells.map(c=>c.col+','+c.row));const out=[];
 const adjacent=f=>[[1,0],[-1,0],[0,1],[0,-1]]
  .some(([dc,dr])=>owned.has((f[0]+dc)+','+(f[1]+dr)));
 for(const f of EXPANSION){
  if(!owned.has(f[0]+','+f[1])&&adjacent(f))out.push({col:f[0],row:f[1]});
  if(out.length===3)break}
 if(!out.length)out.push(frontierCell());
 return out}
function landChoiceLabel(cell){const b=gardenBounds(),c=cellCentre(cell),cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2;
 const dx=c[0]-cx,dy=c[1]-cy;return dy>Math.abs(dx)?(dx<-20?'Front-left':dx>20?'Front-right':'Front'):dx<-20?'Left':dx>20?'Right':'Back'}
function landAdjacency(cell){const nb=S.cells.filter(x=>Math.abs(x.col-cell.col)+Math.abs(x.row-cell.row)===1);
 const crops=[...new Set(nb.map(x=>x.crop).filter(Boolean).map(k=>CROPS[k].name))];
 const water=nb.some(x=>['pond','paddy','irrigation'].includes(cellType(x)));
 return (crops.length?'Beside '+crops.slice(0,2).join(' + '):'Beside open grass')+(water?' \u00b7 moist bonus':'')}
function landArrow(cell){const l=landChoiceLabel(cell);
 return {'Front-left':'\u2199','Front':'\u2193','Front-right':'\u2198',
  'Left':'\u2190','Right':'\u2192','Back':'\u2191'}[l]||'\u2193'}
const _landAtlasImgs=[];
function landAtlasImg(idx){
 if(!_landAtlasImgs[idx]){const im=new Image();im.src=ATLAS_FILES[idx];
  _landAtlasImgs[idx]=im}
 return _landAtlasImgs[idx]}
function openLand(){const lt=nextLandType(),p=price(),nm=nextMilestone();
 const kindName=lt==='pond'?'New pond':lt==='paddy'?'New paddy':lt==='irrigation'?'New channel':'New plot';
 document.getElementById('landTitle').textContent=kindName;
 const opts=frontierOptions();selectedLandChoice=opts[0];
 const all=[...S.cells,...opts];
 const minC=Math.min(...all.map(c=>c.col)),maxC=Math.max(...all.map(c=>c.col));
 const minR=Math.min(...all.map(c=>c.row)),maxR=Math.max(...all.map(c=>c.row));
 const spanX=(maxC-minC)+(maxR-minR)+2,spanY=((maxC-minC)+(maxR-minR))/2+2;
 const mapW=Math.min(340,window.innerWidth-72),dw=Math.min(78,mapW/spanX*2),dh=dw/2;
 const mapH=Math.max(120,spanY*dh+18);
 const pos=c=>[mapW/2+((c.col-minC)-(c.row-minR))*dw/2-((maxC-minC)-(maxR-minR))*dw/4,
  Math.max(16,(mapH-spanY*dh)/2)+((c.col-minC)+(c.row-minR))*dh/2];
 const map=document.getElementById('landMap');
 map.style.width=mapW+'px';map.style.height=mapH+'px';map.innerHTML='';
 const cv=document.createElement('canvas');
 cv.width=mapW*2;cv.height=mapH*2;cv.setAttribute('aria-hidden','true');
 map.appendChild(cv);
 const drawPreview=()=>{
  const g=cv.getContext('2d');g.setTransform(2,0,0,2,0,0);
  const grad=g.createLinearGradient(0,0,0,mapH);
  grad.addColorStop(0,'#93a84e');grad.addColorStop(1,'#7ba23f');
  g.fillStyle=grad;g.fillRect(0,0,mapW,mapH);
  for(let i=0;i<260;i++){const x=seeded(i*3.7)*mapW,y=seeded(i*9.1)*mapH;
   g.fillStyle=i%3?'rgba(64,85,53,.35)':'rgba(198,216,138,.4)';
   g.fillRect(x,y,2,4)}
  const img=idx=>landAtlasImg(idx);
  const drawFrame=(name,x,y,w,alpha)=>{
   const f=frameOf(name);if(!f||f[0]<0)return;
   const im=img(f[0]);if(!im||!im.complete||!im.naturalWidth)return;
   const h=w*f[4]/f[3];g.save();if(alpha!=null)g.globalAlpha=alpha;
   g.imageSmoothingEnabled=false;
   g.drawImage(im,f[1],f[2],f[3],f[4],x-w/2,y-h,w,h);g.restore()};
  const diamond=(c,fill,stroke,lw)=>{
   const xy=pos(c);g.beginPath();
   g.moveTo(xy[0],xy[1]-dh/2);g.lineTo(xy[0]+dw/2,xy[1]);
   g.lineTo(xy[0],xy[1]+dh/2);g.lineTo(xy[0]-dw/2,xy[1]);g.closePath();
   if(fill){g.fillStyle=fill;g.fill()}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||2;g.stroke()}
   return xy};
  const sorted=[...S.cells].sort((a,b)=>(a.col+a.row)-(b.col+b.row));
  sorted.forEach(c=>{const ct=cellType(c),xy=pos(c);
   diamond(c,ct==='pond'?'#276c7b':ct==='paddy'?'#3d8ab5':'#765039',
    'rgba(73,49,38,.35)',1.5);
   g.save();g.beginPath();
   g.moveTo(xy[0],xy[1]-dh/2);g.lineTo(xy[0]+dw/2,xy[1]);
   g.lineTo(xy[0],xy[1]+dh/2);g.lineTo(xy[0]-dw/2,xy[1]);g.closePath();g.clip();
   if(ct==='soil'||ct==='irrigation')
    drawFrame(['soil_a','soil_b','soil_c','soil_d']
     [Math.floor(seeded(c.col*7+c.row*13)*4)%4],xy[0],xy[1]+dh/2,dw*1.02);
   if(ct==='pond')drawFrame('pond',xy[0],xy[1]+dh*.62,dw*.92);
   if(ct==='paddy'){drawFrame('paddy',xy[0],xy[1]+dh*.62,dw*.95);
    g.strokeStyle='rgba(126,200,227,.6)';g.lineWidth=2;
    for(let i=1;i<4;i++){g.beginPath();
     g.moveTo(xy[0]-dw/2,xy[1]-dh/2+i*dh/4);
     g.lineTo(xy[0]+dw/2,xy[1]-dh/2+i*dh/4);g.stroke()}}
   if(ct==='irrigation'){g.strokeStyle='#3d8ab5';g.lineWidth=Math.max(3,dw*.1);
    g.beginPath();g.moveTo(xy[0]-dw/2,xy[1]);g.lineTo(xy[0]+dw/2,xy[1]);g.stroke();
    g.strokeStyle='#9fd4ee';g.lineWidth=2;g.beginPath();
    g.moveTo(xy[0]-dw/2,xy[1]-2);g.lineTo(xy[0]+dw/2,xy[1]-2);g.stroke()}
   g.restore();
   if(c.crop){const spr=CROPS[c.crop].sprite;
    if(c.stage==='ripe')drawFrame(spr,xy[0],xy[1]+dh*.42,dw*.74);
    else if(c.stage==='young')drawFrame(spr,xy[0],xy[1]+dh*.4,dw*.52,.96);
    else if(c.stage==='resting')drawFrame(spr,xy[0],xy[1]+dh*.4,dw*.5,.55);
    else drawFrame('sakura_sprout',xy[0],xy[1]+dh*.36,dw*.34,.95)}
   else if(ct==='pond')drawFrame('lotus',xy[0],xy[1]+dh*.4,dw*.44,.95);
   else if(ct==='soil')drawFrame('sakura_sprout',xy[0],xy[1]+dh*.34,dw*.3,.9)});
  // frontier choices: glowing diamonds, selected one strongest
  opts.forEach((cell,oi)=>{const sel=cell===selectedLandChoice,xy=pos(cell);
   g.save();g.shadowColor='#e9b842';g.shadowBlur=sel?18:8;
   diamond(cell,sel?'rgba(233,184,66,.85)':'rgba(246,229,189,.45)',
    sel?'#fff8e6':'#e9b842',sel?3.5:2.5);g.restore();
   if(lt==='pond')drawFrame('lotus',xy[0],xy[1]+dh*.4,dw*.46,sel?1:.75);
   else if(lt==='paddy')drawFrame('rice',xy[0],xy[1]+dh*.42,dw*.46,sel?1:.75);
   else drawFrame('sakura_sprout',xy[0],xy[1]+dh*.36,dw*.36,sel?1:.75);
   const baseLabel=landChoiceLabel(cell);
   const dupN=opts.filter(o=>landChoiceLabel(o)===baseLabel).length;
   const dupI=opts.slice(0,oi).filter(o=>landChoiceLabel(o)===baseLabel).length;
   const label=landArrow(cell)+' '+baseLabel+(dupN>1?' '+(dupI+1):'');
   g.font='900 11px system-ui';const tw=g.measureText(label).width+14;
   const lx=Math.max(tw/2+2,Math.min(mapW-tw/2-2,
     xy[0]+(xy[0]<mapW/2?-18:18))),
    ly=Math.max(12,xy[1]-dh/2-10-(oi%2)*17);
   g.fillStyle=sel?'#c73e1d':'rgba(53,36,31,.82)';
   g.beginPath();g.roundRect(lx-tw/2,ly-10,tw,20,10);g.fill();
   g.fillStyle='#f6e5bd';g.textAlign='center';g.textBaseline='middle';
   g.fillText(label,lx,ly+1)});
 };
 const renderChoice=()=>{
  drawPreview();
  map.querySelectorAll('.landCell.cand').forEach((el,i)=>
   el.classList.toggle('sel',opts[i]===selectedLandChoice));
  const nb=S.cells.filter(x=>Math.abs(x.col-selectedLandChoice.col)+Math.abs(x.row-selectedLandChoice.row)===1);
  const chips=[];
  const seen=new Set();
  nb.forEach(x=>{if(x.crop&&!seen.has(x.crop)){seen.add(x.crop);
   chips.push('<span class="chip">'+iconHTML(CROPS[x.crop].sprite,20,true)+CROPS[x.crop].name+'</span>')}});
  if(nb.some(x=>['pond','paddy','irrigation'].includes(cellType(x))))
   chips.push('<span class="chip good">'+iconHTML('droplet',20,true)+'Moist \u2713</span>');
  if(!chips.length)chips.push('<span class="chip">'+iconHTML('tuft',20,true)+'Open grass</span>');
  if(nm)chips.push('<span class="chip">'+iconHTML(nm.icon||'kosumosu',20,true)+
   (nm.land===S.cells.length+1?('Unlocks '+nm.title)
    :(nm.title+' · '+(nm.land-S.cells.length)+' plots'))+'</span>');
  document.getElementById('landChips').innerHTML=chips.join('');
  const priceEl=document.getElementById('landPrice');
  priceEl.className='price'+(S.coins<p?' poor':'');
  priceEl.innerHTML=iconHTML('coin',34,true)+' '+p.toLocaleString();
  document.getElementById('landDelta').innerHTML=S.coins<p
   ?iconHTML('basket',18,true)+' Sell ripe first'
   :iconHTML('coin',16,true)+' '+S.coins.toLocaleString()+' \u2192 <b>'+(S.coins-p).toLocaleString()+'</b>';
  const buy=document.getElementById('buyBtn');
  buy.innerHTML=iconHTML(lt==='pond'?'pond':lt==='paddy'?'paddy':lt==='irrigation'?'droplet':'soil_a',26,true)+
   ' Buy \u00b7 '+iconHTML('coin',20,true)+' '+p;
  buy.disabled=S.coins<p;
  buy.setAttribute('aria-label','Buy '+landChoiceLabel(selectedLandChoice).toLowerCase()+
   ' plot for '+p+' coins, '+(S.coins<p?('need '+(p-S.coins)+' more'):((S.coins-p)+' left')))};
 opts.forEach(cell=>{const b=document.createElement('button');
  b.className='landCell cand';const xy=pos(cell);
  b.style.cssText='left:'+xy[0]+'px;top:'+xy[1]+'px;width:'+Math.max(44,dw)+'px;height:'+Math.max(44,dh+18)+'px';
  b.setAttribute('aria-label',landChoiceLabel(cell)+' plot, '+landAdjacency(cell));
  b.onclick=()=>{selectedLandChoice=cell;renderChoice();pluck(587)};map.appendChild(b)});
 // redraw once atlas images arrive (cached after first open)
 [0,1,2,3,4].forEach(i=>{const im=landAtlasImg(i);
  if(im&&!im.complete)im.addEventListener('load',drawPreview,{once:true})});
 renderChoice();
 openSheet('landSheet')}

document.getElementById('buyBtn')
document.getElementById('buyBtn').onclick=()=>{if(buyLand(selectedLandChoice))closeSheets()};
document.getElementById('homeTorii').innerHTML=iconHTML('torii',18);
document.getElementById('leavePollenBtn').innerHTML=iconHTML('flowers',22,true)+' Pollen';
document.getElementById('returnGardenBtn').innerHTML=iconHTML('torii',22,true)+' My garden';
document.getElementById('tomorrowInstallBtn').innerHTML=iconHTML('torii',22,true)+' Home';
document.getElementById('tomorrowNotifyBtn').innerHTML=iconHTML('droplet',22,true)+' Ripe';
document.getElementById('homeBtn').onclick=()=>{frameGarden(true);draw()};
{const zoomBy=f=>{camTarget=null;const[wx,wy]=toWorld(VW/2,VH*.52);
  const nz=clampZoom(S.cam.z*f);S.cam.z=nz;S.cam.x=wx;S.cam.y=wy;clampCam();draw();syncZoomBtns();scheduleCamSave()};
 document.getElementById('zoomInBtn').onclick=()=>zoomBy(1.35);
 document.getElementById('zoomOutBtn').onclick=()=>zoomBy(1/1.35)}
let _zoomInBtn=null,_zoomOutBtn=null,_camSaveTimer=null;
function scheduleCamSave(){clearTimeout(_camSaveTimer);_camSaveTimer=setTimeout(()=>save(),500)}
function syncZoomBtns(){const zi=_zoomInBtn||(_zoomInBtn=document.getElementById('zoomInBtn')),
  zo=_zoomOutBtn||(_zoomOutBtn=document.getElementById('zoomOutBtn'));if(!zi||!zo)return;
 const atMax=S.cam.z>=MAX_ZOOM-.001,atMin=S.cam.z<=minZoom()+.001;
 if(zi.disabled!==atMax)zi.disabled=atMax;
 if(zo.disabled!==atMin)zo.disabled=atMin}
document.getElementById('ready').onclick=()=>{const r=S.cells.find(c=>c.stage==='ripe');
 if(r){const c=cellCentre(r),sp=toScreen(c[0],c[1]);sell(r,sp[0],sp[1])}else frameGarden(true);
 hint('Tap ripe crop')};
document.getElementById('harvestAllBtn').onclick=bulkHarvest;
document.getElementById('waterAllBtn').onclick=bulkWater;
document.getElementById('plantAllBtn').onclick=bulkPlant;
document.getElementById('beePlantBtn').onclick=()=>{S.packets=(S.packets||0)+1;armedSeed='sakura_ajisai';setCurrentSeed('sakura_ajisai');syncArmed();save();closeSheets();hint('Tap empty soil')};
document.getElementById('beeKeepBtn').onclick=()=>{S.packets=(S.packets||0)+1;save();closeSheets();toast('Saved','sakura_sprout')};
// daily cascade: flood-fill bloom
const dailyGrid=document.getElementById('dailyGrid');const dailyState=new Array(12).fill(false);
function dailyBloom(i){if(dailyState[i])return;const q=[i];let n=0;
 while(q.length){const j=q.pop();if(dailyState[j])continue;dailyState[j]=true;n++;
  const b=dailyGrid.children[j];setTimeout(()=>{b.textContent='\u273f';b.classList.add('bloomed');pluck(587+n*36)},reduced?0:n*70);
  const r=Math.floor(j/4),c=j%4;[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{const nr=r+d[0],nc=c+d[1];
   if(nr>=0&&nr<3&&nc>=0&&nc<4&&seeded(j*7+nr*3+nc)>.35)q.push(nr*4+nc)})}
 if(dailyState.every(Boolean)){const today=new Date().toDateString();if(S.dailyDone!==today){S.dailyDone=today;S.packets=(S.packets||0)+1;save();setTimeout(()=>toast('+1','sakura_sprout','Seed packet'),500)}else setTimeout(()=>toast('Already bloomed','flowers'),500)}}
for(let i=0;i<12;i++){const b=document.createElement('button');b.textContent='\u00b7';b.setAttribute('aria-label','Sleepy patch');b.onclick=()=>dailyBloom(i);dailyGrid.appendChild(b)}
document.getElementById('shareBtn').onclick=()=>{const link=location.href.split('#')[0]+'#today';
 if(navigator.share)navigator.share({title:gardenName(),text:gardenName()+' today',url:link}).catch(()=>{});
 else if(navigator.clipboard)navigator.clipboard.writeText(link).then(()=>toast('Link copied','signpost')).catch(()=>toast('Copy failed','signpost'))};
function updateOrder(){document.getElementById('orderInfo').innerHTML=S.orderFilled
 ?'<span class="chip good">'+iconHTML('ichigo',20,true)+'Aiko: thanks</span>'
 :'<span class="chip">'+iconHTML('ichigo',20,true)+'Ichigo '+ripeIchigo().length+'/2</span>'+
  '<span class="chip">'+iconHTML('coin',20,true)+'52</span>'}
document.getElementById('fillBtn').onclick=()=>{if(S.orderFilled){toast('Already filled','basket');return}
 const r=ripeIchigo();if(r.length<2){toast('Ichigo '+r.length+'/2','ichigo');return}
 r.slice(0,2).forEach(c=>harvestCell(c));S.coins+=52;S.ordersDone=(S.ordersDone||0)+1;S.orderFilled=false;
 coinPop(VW/2-30,VH*.55,'+52');burst(195,470,0xe9b842,10,true);toast('+52 \u00b7 Aiko happy','basket');pluck(1047);buzz(24);updateOrder();save();draw()};
document.getElementById('backupBtn').onclick=async()=>{document.getElementById('menuNote').textContent='';const hash=await encodeBackupHash();track('backup_link',{compressed:hash.startsWith('#b='),url_length:hash.length});shareText(gardenName(),'Restore '+gardenName(),shareLink(hash),'Garden link copied')};
if(false)document.getElementById('backupBtn').onclick=()=>{const link=location.href.split('#')[0]+'#save='+btoa(unescape(encodeURIComponent(JSON.stringify(S))));
 if(navigator.clipboard)navigator.clipboard.writeText(link).then(()=>toast('Link copied','signpost'))};
let resetArmed=false;document.getElementById('resetBtn').onclick=e=>{
 if(!resetArmed){resetArmed=true;e.target.textContent='Erase this garden? Tap again';
  setTimeout(()=>{resetArmed=false;e.target.textContent='Start over'},4000);return}
 resetArmed=false;e.target.textContent='Start over';const keepName=gardenName();S=freshState();S.gardenName=keepName;armedSeed=null;pickerExpanded=false;
 save();syncGardenNameUI();closeSheets();frameGarden(false);syncCurrentSeed();syncArmed();draw();
 hint('Tap ripe crop');toast('Fresh garden','sakura_sprout')};

// ---- seed bottom sheet (slides from bottom, never a popover) ----
const picker=document.getElementById('picker');
function hidePicker(){try{window.scrollTo(0,0)}catch(e){}picker.classList.remove('open');document.body.classList.remove('picker-open');picker.style.transform='';selected=null;ghostCell=null;picker.querySelectorAll('.seedCard.current').forEach(e=>e.classList.remove('current'));updateGhost()}
function animateCam(){if(!camTarget)return;drawNow();if(camTarget)requestAnimationFrame(animateCam)}
function nudgeForSheet(ci){
 // Keep selected soil AND the BUY LAND sign visible above the sheet.
 const sheetTop=VH-picker.offsetHeight-6;
 const sel=cellCentre(S.cells[ci]),sp=toScreen(sel[0],sel[1]);
 const fp=frontierPos(),fs=toScreen(fp[0],fp[1]);
 const zSign=Math.max(.55,Math.min(1.35,S.cam.z));
 let lowest=sp[1]+24*S.cam.z; // selected diamond bottom
 // only account for the sign if it is (or would be) in the visible band
 if(fs[1]+74*zSign>sheetTop-220)lowest=Math.max(lowest,fs[1]+74*zSign);
 let dy=lowest-sheetTop; // px the scene must move up
 if(sp[1]-dy<170)dy=Math.min(dy,sp[1]-170); // don't push soil under HUD
 if(Math.abs(dy)>2){camTarget={x:S.cam.x,
   y:Math.max(homeCam.y-240,Math.min(homeCam.y+160,S.cam.y+dy/S.cam.z)),z:S.cam.z};
  animateCam()}}
let pickerGroup='foryou',pickerExpanded=false;
const GROUP_ICON={foryou:'sakura_sprout',flower:'plant_ajisai',veg:'plant_kabocha',fruit:'plant_ichigo',herb:'plant_shiso',tree:'plant_sakura_crop',water:'plant_lotus'};
const COND_SVG={pollinator:'bee',season:'leaf',shade:'shade',moist:'drop',sun:'sun',spacing:'spacing',nitrogen:'bean',companion:'pair',rotation:'rotate',soilchem:'flask'};
const NEED_SVG={pond:'wave',paddy:'rice',irrigation:'channel'};
function svgIcon(n,size){size=size||20;const paths={
 sun:'<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="currentColor"/>',
 search:'<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 16l5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
 filter:'<path d="M4 5h16l-6.2 7.2V19l-3.6-2v-4.8L4 5z" fill="currentColor"/>',
 bee:'<ellipse cx="11" cy="14" rx="6" ry="7" fill="currentColor"/><path d="M7 10h8M6.5 14h9M8 18h6" stroke="#35241f" stroke-width="2"/><ellipse cx="17" cy="6" rx="5" ry="3.4" fill="currentColor" opacity=".55"/>',
 leaf:'<path d="M5 19C5 10 11 4 20 4c0 9-5 15-13 15l-2 1z" fill="currentColor"/><path d="M5 19C8 14 12 10 17 7" stroke="#35241f" stroke-width="1.8" fill="none"/>',
 shade:'<path d="M12 3a9 9 0 1 0 0 18z" fill="currentColor"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>',
 drop:'<path d="M12 3c3.5 4.6 6 8.2 6 11.4A6 6 0 0 1 6 14.4C6 11.2 8.5 7.6 12 3z" fill="currentColor"/>',
 spacing:'<circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
 bean:'<path d="M8 4c6 0 10 5 9 10-1 4-5 7-9 6S3 15 4 10 5 4 8 4z" fill="currentColor"/><circle cx="10" cy="10" r="2.2" fill="#35241f" opacity=".45"/>',
 pair:'<circle cx="8.5" cy="12" r="5.5" fill="currentColor" opacity=".65"/><circle cx="15.5" cy="12" r="5.5" fill="currentColor"/>',
 rotate:'<path d="M20 12a8 8 0 1 1-2.3-5.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M20 3v5h-5z" fill="currentColor"/>',
 flask:'<path d="M10 3h4M11 3v6l-5 9a2.4 2.4 0 0 0 2 3.6h8A2.4 2.4 0 0 0 18 18l-5-9V3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 15h8l2 3.4H6z" fill="currentColor"/>',
 wave:'<path d="M2 9c3-3 6-3 10 0s7 3 10 0M2 15c3-3 6-3 10 0s7 3 10 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
 rice:'<path d="M12 22V10M12 10C9 7 8 4 8 2M12 10c3-3 4-6 4-8M12 14C9 12 6 11 4 11M12 14c3-2 6-3 8-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 channel:'<path d="M3 20h18M5 20c2-4 4-6 7-6s5 2 7 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M12 3c2.4 3.2 4 5.6 4 7.8a4 4 0 0 1-8 0C8 8.6 9.6 6.2 12 3z" fill="currentColor"/>',
 grid:'<rect x="4" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor"/>'};
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true">'+paths[n]+'</svg>'}
function timeIcon(c){ // sun = today, moon = tomorrow, moon+n = n days
 const ms=realGrowMs(c);
 if(ms<=30*60e3)return '<span style="color:#d98a1f;line-height:0">'+svgIcon('sun',17)+'</span>';
 const d=ms>=36*3600e3?2:ms>=20*3600e3?1:0;
 return '<span style="color:#354b72;line-height:0;display:inline-flex;align-items:center;gap:1px">'+svgIcon('moon',15)+(d>0?'<b style="font-size:11px">'+d+'</b>':'')+'</span>'}
function condIcon(c){const col={pollinator:'#b07d1e',season:'#5d8a3a',shade:'#354b72',moist:'#276c7b',sun:'#d98a1f',spacing:'#627a3d',nitrogen:'#7a4a21',companion:'#964732',rotation:'#5d7742',soilchem:'#7a5fd0'}[c.cond]||'#405535';
 return '<span style="color:'+col+';line-height:0;display:inline-flex">'+svgIcon(COND_SVG[c.cond]||'leaf',17)+'</span>'}
function needIcon(c){return '<span style="color:#276c7b;line-height:0;display:inline-flex">'+svgIcon(NEED_SVG[c.needs]||'drop',17)+'</span>'}
function openSeedPickerForCell(ci){
 const cell=S.cells[ci],ct=cellType(cell);
 if(ct==='pond'){
  // koi still pay once a day, now when you come to plant the pond
  const today=new Date().toDateString();let koi=false;
  if(S.fishDay!==today){S.fishDay=today;S.coins+=15;koi=true;save()}
  picker._preset={group:'water',filter:'tile:pond',detail:'lotus',
   title:'Pond seeds',
   msg:'Pond plot. Lotus and water plants grow here.'+(koi?' Koi \u00b7 +15 today.':'')};
  if(koi){const c=cellCentre(cell);burst(c[0],c[1]-20,0x7ec8e3,10,true);pluck(880)}}
 else if(ct==='paddy')picker._preset={group:'water',filter:'tile:paddy',detail:'rice',
  title:'Rice paddy',msg:'Rice paddy. Plant rice here.'};
 else if(ct==='irrigation')picker._preset={group:'water',filter:'tile:irrigation',
  detail:Object.keys(CROPS).find(k=>CROPS[k].needs==='irrigation'&&isUnlocked(k))||'wasabi',
  title:'Channel seeds',
  msg:'Channel plot. Thirsty crops grow here. Soil crops beside it grow faster.'};
 else picker._preset=null;
 showPicker(ci)}
function showPicker(ci,sx,sy){const _t0=performance.now();closeSheets();selected=ci;
 const hintEl=document.getElementById('hint');clearTimeout(hintEl._t);hintEl.style.opacity=0;
 picker._cell=ci==null?null:S.cells[ci];trackScreen('seeds');
 if(!picker._built)buildPicker();
 picker._refresh();
 window.__pickerSyncMs=Math.round(performance.now()-_t0);
 requestAnimationFrame(()=>{window.__pickerVisibleMs=Math.round(performance.now()-_t0)})}
function buildPicker(){
 let cell=null;
 let keys=cropKeysForSheet();
 let unlocked=keys.filter(k=>isUnlocked(k));
 let nextLocked=keys.filter(k=>!isUnlocked(k)).slice(0,1);
 const expanded=true;pickerExpanded=true;
 const counts=groupCounts();
 const tabs=[['foryou','Ready'],...PLANT_GROUPS.map(([g,label])=>[g,label])];
 const nm=nextMilestone();
 const nmTitle=nm?nm.title:'Grand Festival';
 const pct=nm?Math.min(100,Math.round(S.cells.length/nm.land*100)):100;
 picker.classList.toggle('short',!expanded);
 picker.innerHTML='<div class="handle"></div><div class="pickerHead"><b>Seeds</b><span class="headIcons">'+
  (expanded?'<button class="iconToggle searchToggle" type="button" aria-label="Search seeds">'+svgIcon('search',21)+'</button>'+
   '<button class="iconToggle filterToggle" type="button" aria-label="Filter seeds">'+svgIcon('filter',20)+'<span class="dot"></span></button>':'')+
  '<button class="pickerClose" aria-label="Close">×</button></span></div>'+
  (expanded
   ?'<div class="groupTabs" role="tablist">'+tabs.map(([g,label])=>
     '<button class="groupTab'+(g===pickerGroup?' sel':'')+'" data-group="'+g+'" role="tab" aria-label="'+label+'" title="'+label+'"><span class="icwrap">'+iconHTML(GROUP_ICON[g],26)+'</span><span class="tabLabel">'+label+'</span></button>').join('')+'</div>'+
    '<div class="pickerTools"><input class="seedSearch" placeholder="Search" aria-label="Search seeds">'+
    '<select class="seedFilter" aria-label="Filter seeds">'+
    '<option value="unlocked">Unlocked</option><option value="all">All</option>'+
    '<option value="fav">Favourites</option><option value="recent">Recent</option>'+
    '<option value="season">In season</option>'+
    '<optgroup label="Tile"><option value="tile:soil">Soil</option><option value="tile:pond">Pond</option>'+
    '<option value="tile:paddy">Paddy</option><option value="tile:irrigation">Irrigation</option></optgroup>'+
    '<optgroup label="Bonus">'+Object.keys(COND_FILTER).map(c=>'<option value="cond:'+c+'">'+COND_FILTER[c]+'</option>').join('')+'</optgroup>'+
    '</select></div>'
   :'')+
  '<div class="seedDetail" role="status"></div><div class="pickerMsg" role="status"></div><div class="pickerGrid"></div>';
 picker.querySelector('.pickerClose').onclick=ev=>{ev.stopPropagation();hidePicker();draw()};
 const grid=picker.querySelector('.pickerGrid');
 const msg=picker.querySelector('.pickerMsg');
 const rank=k=>cell?(canPlant(cell,k).ok?0:1):(CROPS[k].needs?1:0);
 let forYou=[...new Set([S.currentSeed,featuredCrop(),...(S.favs||[]),...(S.recent||[]),
  ...unlocked.slice().sort((a,b)=>rank(a)-rank(b)),...nextLocked])].filter(k=>CROPS[k]&&!CROPS[k].special);
 const plantable=k=>isUnlocked(k)&&S.coins>=CROPS[k].cost&&(!cell||canPlant(cell,k).ok);
 let shortlist=[...new Set(['wildflower',S.currentSeed,featuredCrop(),'ichigo','ajisai','kabocha',...unlocked])]
  .filter(k=>CROPS[k]&&plantable(k)).slice(0,6);
 const grown=new Set(S.grownEver||[]);
 const showMsg=(text,actionLabel,action)=>{msg.style.display='block';msg.textContent=text;
  if(actionLabel){const b=document.createElement('button');b.type='button';b.textContent=actionLabel;
   b.onclick=ev=>{ev.stopPropagation();action()};msg.appendChild(b)}};
 keys.forEach(k=>{const c=CROPS[k],isLocked=!isUnlocked(k);
  const chk=isLocked?{ok:false,locked:true,reason:unlockReason(k),toastReason:unlockReason(k)}
   :(cell?canPlant(cell,k):{ok:true});
  const b=document.createElement('button');b.dataset.key=k;b.dataset.group=groupOf(k);b._chk=chk;b._locked=isLocked;
  const needs=needsText(c);
  const animal=attractionForCrop(k)[0];
  b.setAttribute('aria-label',displayName(k)+', '+(c.cost?seedCost(k)+' coins':'free')+', sells '+sellPriceFor(k)+(c.harvests>1?' each, '+c.harvests+' harvests, '+(sellPriceFor(k)*c.harvests)+' in all':'')+', ripe '+growLabel(c)+
   (needs?', '+needs.toLowerCase():'')+', '+COND_SHORT[c.cond].toLowerCase()+(c.harvests>1?', '+c.harvests+' harvests, then rests':'')+
   (animal?', '+animal.name+' loves it':'')+(isLocked?', locked, unlocks at '+chk.reason:'')+
   (!chk.ok&&!isLocked?', '+chk.reason:''));
  b.title=displayName(k);
  b.className='seedCard'+(isLocked?' locked':(!chk.ok?' locked':(S.coins<seedCost(k)?' poor':'')))+(k===S.currentSeed?' current':'');
  const bonusHere=cell&&chk.ok&&conditionMetFor(cell,k);
  b.innerHTML='<span class="badgeTL" aria-hidden="true">'+(needs?needIcon(c):condIcon(c))+'</span>'+
   (animal?'<span class="badgeTR" aria-hidden="true"><span class="icwrap">'+iconHTML('animal_'+animal.kind+'_idle',21)+'</span></span>':'')+
   '<span class="icwrap">'+iconHTML(c.sprite,56)+'</span>'+
   '<span class="metaRow">'+(isLocked?iconHTML('lock',15,true)+'<span>'+c.unlock+'</span>'
     :iconHTML('coin',12,true)+'<span class="priceTxt">'+seedCost(k)+'\u2192'+sellPriceFor(k)+'</span>'+timeIcon(c)+
      (k===featuredCrop()?'<span style="color:#9a5b0d">\u2605</span>':'')+
      (bonusHere?'<span style="color:#405535">\u2713</span>':'')+
      (!chk.ok&&!isLocked?'<span style="color:#c73e1d">\u2715</span>':''))+'</span>';
  let pressT=null;
  const showDetail=()=>{const d=picker.querySelector('.seedDetail');if(!d)return;
   picker.querySelectorAll('.seedCard').forEach(e=>e.classList.toggle('current',e.dataset.key===k));
   const fav=(S.favs||[]).includes(k);
   const chk=b._chk,isLocked=b._locked,cell=picker._cell;
   const canAct=!isLocked&&chk.ok&&S.coins>=seedCost(k);
   const pred=isLocked?predecessors(k):[],grown=grownSet();
   d.innerHTML='<span class="icwrap">'+iconHTML(c.sprite,52)+'</span><span class="dText"><b>'+displayName(k)+'</b><br>'+
    priceLine(k)+'<br>'+timeIcon(c)+' '+growLabel(c)+' '+condIcon(c)+' '+COND_SHORT[c.cond]+
    (needs?' '+needIcon(c):'')+(animal?' '+iconHTML('animal_'+animal.kind+'_idle',22,true):'')+
    (needs?'<br>'+needs:'')+
    (isLocked?'<br>'+iconHTML('lock',16,true)+' Unlocks: '+unlockReason(k).replace(displayName(k)+' \u00b7 ','').replace(CROPS[k].name+' \u00b7 ',''):'')+
    (!chk.ok&&!isLocked?' \u00b7 '+chk.reason:'')+
    (pred.length?'<br>'+pred.map(x=>'<span style="display:inline-block;vertical-align:-6px;'+(grown.has(x)?'':'filter:grayscale(1);opacity:.45')+'">'+iconHTML(CROPS[x].sprite,26)+'</span>'+(grown.has(x)?'\u2713':'')).join(' '):'')+'</span>'+
    '<button class="favBtn" type="button" aria-label="Favourite '+displayName(k)+'" aria-pressed="'+(fav?'true':'false')+'">'+(fav?'\u2665':'\u2661')+'</button>'+
    '<button class="plantBtn'+(canAct?'':' cant')+'" type="button">'+(canAct?(cell&&cell.stage==='resting'&&cell.crop!==k?'Replace':'Plant')
     :isLocked?(pred.find(x=>!grown.has(x))?'Grow':'See unlock')
     :!chk.ok?'Needs '+(c.needs==='pond'?'pond':c.needs==='paddy'?'paddy':c.needs==='irrigation'?'channel':'soil')
     :'Need coins')+'</button>';
   d.classList.add('show');
   d.querySelector('.favBtn').onclick=ev=>{ev.stopPropagation();S.favs=S.favs||[];
    const i=S.favs.indexOf(k);i>=0?S.favs.splice(i,1):S.favs.push(k);save();showDetail()};
   d.querySelector('.plantBtn').onclick=ev=>{ev.stopPropagation();
    if(canAct){b._plant();return}
    if(isLocked){const next=pred.find(x=>!grown.has(x)&&isUnlocked(x));
     if(next){const card=grid.querySelector('.seedCard[data-key="'+next+'"]');
      if(card){pickerGroup='foryou';applyFilter();card._showDetail();
       card.scrollIntoView({block:'nearest'});return}}
     hidePicker();showLevel();return}
    if(!chk.ok){toast(chk.reason);return}
    toast(c.name+' \u00b7 '+seedCost(k)+' coins','coin')}};
  b._showDetail=showDetail;
  b.addEventListener('pointerdown',()=>{clearTimeout(pressT);
   pressT=setTimeout(()=>{picker._suppressClick=Date.now();showDetail()},450)});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>clearTimeout(pressT)));
  b.oncontextmenu=ev=>{ev.preventDefault();showDetail()};
  b._plant=()=>withSaveBatch(()=>{const cell=picker._cell;
   hidePicker();armedSeed=k;setCurrentSeed(k);setBoyMode('sow',true);syncArmed();
   if(cell){if(plant(cell,k))hint('Tap empty soil')}
   else hint('Tap empty soil')});
  b.onclick=ev=>{ev.stopPropagation();if(Date.now()-(picker._suppressClick||0)<350)return;
   const wasCurrent=picker.querySelector('.seedCard.current')?.dataset.key===k;
   b._showDetail();
   if(b._locked){toast(b._chk.toastReason);return}
   if(!b._chk.ok){toast(b._chk.reason);return}
   if(S.coins<c.cost){toast(c.name+' \u00b7 '+c.cost+' coins','coin');return}
   if(wasCurrent)b._plant()};
  grid.appendChild(b)});
 const empty=document.createElement('div');empty.className='pickerEmpty';empty.style.display='none';
 empty.innerHTML='No match<br><button type="button">Clear</button>';
 empty.querySelector('button').onclick=()=>{const q=picker.querySelector('.seedSearch'),f=picker.querySelector('.seedFilter');
  if(q)q.value='';if(f)f.value='unlocked';pickerGroup='foryou';
  picker.querySelectorAll('.iconToggle').forEach(t=>t.classList.remove('active','sel'));
  const tools=picker.querySelector('.pickerTools');if(tools)tools.classList.remove('show');
  applyFilter();
  const first=[...grid.querySelectorAll('.seedCard')]
   .find(card=>card.style.display!=='none');
  if(first)first._showDetail()};
 grid.appendChild(empty);
 const applyFilter=()=>{const searchEl=picker.querySelector('.seedSearch'),filterEl=picker.querySelector('.seedFilter');
  const q=searchEl?(searchEl.value||'').trim().toLowerCase():'';
  const f=filterEl?filterEl.value:'unlocked';
  picker.querySelectorAll('.groupTab').forEach(t=>{const sel=t.dataset.group===pickerGroup;
   t.classList.toggle('sel',sel);const av=sel?'true':'false';
   t.tabIndex=sel?0:-1;
   if(t.getAttribute('aria-selected')!==av)t.setAttribute('aria-selected',av)});
  let shown=0;
  grid.querySelectorAll('.seedCard').forEach(card=>{const k=card.dataset.key,c=CROPS[k];
   let show;
   if(!expanded)show=shortlist.includes(k);
   else{const inTab=(q||f.startsWith('tile:')||f.startsWith('cond:'))?true:(pickerGroup==='foryou'?forYou.includes(k):groupOf(k)===pickerGroup);
    const inFilter=(q&&f==='unlocked')||f==='all'||(f==='unlocked'&&(isUnlocked(k)||pickerGroup!=='foryou'))||
     (f==='fav'&&(S.favs||[]).includes(k))||(f==='recent'&&(S.recent||[]).includes(k))||
     (f==='season'&&(k===featuredCrop()||c.cond==='season'))||
     (f.startsWith('tile:')&&((c.needs||'soil')===f.slice(5)))||
     (f.startsWith('cond:')&&c.cond===f.slice(5));
    if(!card._hay)card._hay=(c.name+' '+glossOf(k)+' '+groupLabel(groupOf(k))+' '+c.family).toLowerCase();
    show=inTab&&inFilter&&(!q||card._hay.includes(q))}
   card.style.display=show?'':'none';if(show)shown++});
  empty.style.display=shown?'none':'';
  if(!shown)empty.firstChild.textContent=
   f==='fav'&&!q?'No favourites yet':'No match';
  const det=picker.querySelector('.seedDetail');
  if(det){det.style.display=shown?'':'none';
   if(shown)det.removeAttribute('aria-hidden');else det.setAttribute('aria-hidden','true')}
  if(expanded)grid.scrollTop=0};
 const tabsEl=picker.querySelector('.groupTabs');
 if(tabsEl)tabsEl.addEventListener('keydown',ev=>{
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(ev.key))return;
  ev.preventDefault();
  const tabs=[...picker.querySelectorAll('.groupTab')];
  let i=tabs.findIndex(t=>t.dataset.group===pickerGroup);
  i=ev.key==='Home'?0:ev.key==='End'?tabs.length-1
   :(i+(ev.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
  tabs[i].click();tabs[i].focus()});
 picker.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'){ev.stopPropagation();hidePicker();draw();return}
  if(ev.key!=='Tab')return;
  const f=[...picker.querySelectorAll('button,input,select')]
   .filter(el=>el.offsetParent!==null&&el.tabIndex>=0&&!el.disabled);
  if(!f.length)return;
  const first=f[0],last=f[f.length-1];
  if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last.focus()}
  else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus()}});
 picker.querySelectorAll('.groupTab').forEach(t=>t.onclick=ev=>{ev.stopPropagation();
  pickerGroup=t.dataset.group;applyFilter();
  const first=[...grid.querySelectorAll('.seedCard')]
   .find(card=>card.style.display!=='none');
  if(first)first._showDetail()});
 const searchEl=picker.querySelector('.seedSearch'),filterEl=picker.querySelector('.seedFilter');
 const filterToggle=picker.querySelector('.filterToggle');
 const tools=picker.querySelector('.pickerTools');
 const searchToggle=picker.querySelector('.searchToggle');
 if(searchToggle)searchToggle.onclick=ev=>{ev.stopPropagation();
  const show=!tools.classList.contains('show')||!searchEl.offsetParent;
  tools.classList.toggle('show',show);searchEl.style.display=show?'':'none';
  if(filterEl)filterEl.classList.remove('show');searchToggle.classList.toggle('sel',show);
  searchToggle.setAttribute('aria-pressed',show?'true':'false');
  if(show)setTimeout(()=>searchEl.focus({preventScroll:true}),60)};
 if(filterToggle&&filterEl)filterToggle.onclick=ev=>{ev.stopPropagation();
  const show=!filterEl.classList.contains('show');
  tools.classList.toggle('show',show);filterEl.classList.toggle('show',show);
  searchEl.style.display='none';searchToggle.classList.remove('sel');
  searchToggle.setAttribute('aria-pressed','false');
  filterToggle.classList.toggle('sel',show);
  filterToggle.setAttribute('aria-pressed',show?'true':'false')};
 if(filterEl)filterEl.addEventListener('change',()=>
  filterToggle.classList.toggle('active',filterEl.value!=='unlocked'));
 if(searchEl)searchEl.addEventListener('input',()=>{
  if(searchToggle)searchToggle.classList.toggle('active',!!searchEl.value.trim());
  applyFilter()});
 if(filterEl)filterEl.addEventListener('change',applyFilter);
 const more=picker.querySelector('.moreSeeds');
 if(more)more.onclick=ev=>{ev.stopPropagation();pickerExpanded=true;S.catalogueSeen=1;save();showPicker(ci,sx,sy)};
 picker._refresh=()=>{
  cell=picker._cell;
  keys=cropKeysForSheet();
  unlocked=keys.filter(k=>isUnlocked(k));
  nextLocked=keys.filter(k=>!isUnlocked(k)).slice(0,1);
  const ranks=new Map(unlocked.map(k=>[k,rank(k)]));
  forYou=[...new Set([S.currentSeed,featuredCrop(),...(S.favs||[]),...(S.recent||[]),
   ...unlocked.slice().sort((a,b)=>ranks.get(a)-ranks.get(b)),...nextLocked])].filter(k=>CROPS[k]&&!CROPS[k].special);
  shortlist=[...new Set(['wildflower',S.currentSeed,featuredCrop(),'ichigo','ajisai','kabocha',...unlocked])]
   .filter(k=>CROPS[k]&&plantable(k)).slice(0,6);
  const preset=picker._preset||null;picker._preset=null;
  if(preset){pickerGroup=preset.group;
   const fEl=picker.querySelector('.seedFilter'),tEl=picker.querySelector('.pickerTools');
   if(fEl)fEl.value=preset.filter;
   if(tEl){tEl.classList.add('show');
    const sEl=picker.querySelector('.seedSearch');if(sEl)sEl.style.display='none';
    if(fEl)fEl.classList.add('show')}
   const ft=picker.querySelector('.filterToggle');
   if(ft)ft.classList.add('active')}
  const head=picker.querySelector('.pickerHead b');
  if(head)head.textContent=preset&&preset.title?preset.title:'Seeds';
  msg.style.display='none';msg.textContent='';
  if(preset&&preset.msg)showMsg(preset.msg);
  const offer=marketOffer(),feat=featuredCrop();
  const seedOf=k=>offer&&offer.kind==='discount'&&offer.crop===k?Math.max(1,Math.round(CROPS[k].cost*.6)):CROPS[k].cost;
  const sellOf=k=>Math.round(CROPS[k].sell*(offer&&offer.kind==='premium'&&offer.crop===k?1.5:1));
  grid.querySelectorAll('.seedCard').forEach(b=>{const k=b.dataset.key,c=CROPS[k];
   const isLocked=!isUnlocked(k);
   const chk=isLocked?(()=>{const r=unlockReason(k);
     return{ok:false,locked:true,reason:r,toastReason:r}})()
    :(cell?canPlant(cell,k):{ok:true});
   b._chk=chk;b._locked=isLocked;
   const cls='seedCard'+(isLocked?' locked':(!chk.ok?' locked':(S.coins<seedOf(k)?' poor':'')))+(k===S.currentSeed?' current':'');
   if(b.className!==cls)b.className=cls;
   const needs=needsText(c);
   if(!('_animal' in b))b._animal=attractionForCrop(k)[0]||null;
   const animal=b._animal;
   const aria=displayName(k)+', '+(c.cost?seedOf(k)+' coins':'free')+', sells '+sellOf(k)+(c.harvests>1?' each, '+c.harvests+' harvests, '+(sellOf(k)*c.harvests)+' in all':'')+', ripe '+growLabel(c)+
    (needs?', '+needs.toLowerCase():'')+', '+COND_SHORT[c.cond].toLowerCase()+(c.harvests>1?', '+c.harvests+' harvests, then rests':'')+
    (animal?', '+animal.name+' loves it':'')+(isLocked?', locked, unlocks at '+chk.reason:'')+
    (!chk.ok&&!isLocked?', '+chk.reason:'');
   if(b.getAttribute('aria-label')!==aria)b.setAttribute('aria-label',aria);
   const bonusHere=cell&&chk.ok&&conditionMetFor(cell,k);
   const meta=isLocked?iconHTML('lock',15,true)+'<span>'+c.unlock+'</span>'
    :iconHTML('coin',12,true)+'<span class="priceTxt">'+seedOf(k)+'\u2192'+sellOf(k)+'</span>'+timeIcon(c)+
     (k===feat?'<span style="color:#9a5b0d">\u2605</span>':'')+
     (bonusHere?'<span style="color:#405535">\u2713</span>':'')+
     (!chk.ok&&!isLocked?'<span style="color:#c73e1d">\u2715</span>':'')+
     (offer&&offer.crop===k?'<span class="marketBadge">'+(offer.kind==='discount'?'\u2193':'\u2191')+' '+fmtMarketLeft(marketLeft(offer))+'</span>':'');
   const mr=b._mr||(b._mr=b.querySelector('.metaRow'));
   if(mr&&mr._html!==meta){mr._html=meta;mr.innerHTML=meta}});
  applyFilter();
  const initCard=(preset&&preset.detail&&
    grid.querySelector('.seedCard[data-key="'+preset.detail+'"]'))||
   grid.querySelector('.seedCard[data-key="'+S.currentSeed+'"]')||
   grid.querySelector('.seedCard');
  if(initCard)initCard._showDetail();
  document.body.classList.add('picker-open');
  picker.classList.add('open');
  if(document.body.classList.contains('kbd')){
   const selTab=picker.querySelector('.groupTab.sel');
   if(selTab)setTimeout(()=>selTab.focus({preventScroll:true}),60)}
  if(cell)nudgeForSheet(selected);draw()};
 picker._built=true}
// Idle-warm the seed tray DOM after load so first tap only slides it up.
// Tray DOM warm is predictive (deferRest, empty plots only); opening the
// tray pulls any plant tiers not yet idle-loaded.
const _showPicker=showPicker;showPicker=function(){for(let i=1;i<=4;i++)loadAtlas(i);return _showPicker.apply(null,arguments)};
// Swipe down on handle/header to close; the grid itself scrolls (touch-action:pan-y).
{let dragY=null,dragFromGrid=false;
 const start=(y,e)=>{dragY=y;dragFromGrid=!!(e.target.closest&&e.target.closest('.pickerGrid,.groupTabs,.pickerTools'))};
 const move=y=>{if(dragY===null||dragFromGrid)return;const dy=Math.max(0,y-dragY);
  picker.style.transition='none';picker.style.transform='translateY('+dy+'px)'};
 const end=y=>{if(dragY===null)return;const dy=y-dragY,fromGrid=dragFromGrid;dragY=null;dragFromGrid=false;
  picker.style.transition='';picker.style.transform='';
  if(fromGrid)return;
  if(dy>10)picker._suppressClick=Date.now();if(dy>56){hidePicker();draw()}};
 picker.addEventListener('touchstart',e=>start(e.touches[0].clientY,e),{passive:true});
 picker.addEventListener('touchmove',e=>move(e.touches[0].clientY),{passive:true});
 picker.addEventListener('touchend',e=>end(e.changedTouches[0].clientY),{passive:true});
 picker.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')start(e.clientY,e)});
 picker.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')move(e.clientY)});
 picker.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')end(e.clientY)})}
// ---- input: iOS-robust touch, swipe harvest, drag-paint, pan ----
let ptr=null,pinch=null,lastGrassTap=0,lastGrassX=0,lastGrassY=0,suppressTapUntil=0;
function clampCam(){S.cam.z=clampZoom(S.cam.z);const b=gardenBounds(),z=S.cam.z;
 // Garden (plus front signs) must overlap the safe viewport, but every
 // plot stays reachable when zoomed in on a large garden.
 const loX=b.minX-VW/(2*z)+70,hiX=b.maxX+VW/(2*z)-70;
 S.cam.x=Math.max(loX,Math.min(hiX,S.cam.x));
 const loY=b.minY-(VH-120-VH*.52)/z,hiY=b.maxY+140+(VH*.52-120)/z;
 S.cam.y=Math.max(loY,Math.min(hiY,S.cam.y))}
function signAt(wx,wy,ci){const fp=frontierPos(),bp=buySignWorld||[fp[0],fp[1]+24];
 // A plot behind the sign wins unless the tap is on the sign board itself
 // (lower half), so pond/crop taps near the sign still open the plot.
 const top=ci!=null&&ci>=0?bp[1]+46*buySignScale:bp[1]+8*buySignScale;
 return Math.abs(wx-bp[0])<Math.max(58*buySignScale,signWidth()*buySignScale/2+10)&&wy>top&&wy<bp[1]+84*buySignScale}
function cellAt(wx,wy){
 // An exact empty plot wins over a neighbour's droplet floating over it,
 // so sow taps on empty soil/pond/paddy always reach that plot.
 {const dx0=wx-ISO.ox,dy0=wy-ISO.oy;
  const col0=Math.floor((dx0/ISO.hw+dy0/ISO.hh)/2),
   row0=Math.floor((dy0/ISO.hh-dx0/ISO.hw)/2);
  const exact0=S.cells.findIndex(c=>c.col===col0&&c.row===row0);
  if(exact0>=0&&!S.cells[exact0].crop)return exact0}
 // Thirsty droplet wins: tapping the droplet (or near it) hits that crop,
 // even though it floats over the plot behind. Water mode waters it,
 // other modes select the plant.
 for(let i=0;i<S.cells.length;i++){const c=S.cells[i];
  if(!c.crop||(c.stage!=='sprout'&&c.stage!=='young')||c.watered)continue;
  const p=cellCentre(c),ex=(wx-(p[0]+24))/32,ey=(wy-(p[1]-38))/36;
  if(ex*ex+ey*ey<=1)return i}
 // Pond/paddy water wins over neighbouring crop sprites that overlap it:
 // tapping the visible water must hit the water plot, not the reed beside it.
 for(let i=0;i<S.cells.length;i++){const c=S.cells[i],ct=cellType(c);
  if(ct!=='pond'&&ct!=='paddy')continue;
  const p=cellCentre(c),ex=(wx-p[0])/48,ey=(wy-(p[1]+2))/25;
  if(ex*ex+ey*ey<=1)return i}
 // Exact isometric inverse: col steps down-right, row steps down-left.
 const dx=wx-ISO.ox,dy=wy-ISO.oy;
 const col=Math.floor((dx/ISO.hw+dy/ISO.hh)/2),row=Math.floor((dy/ISO.hh-dx/ISO.hw)/2);
 const exact=S.cells.findIndex(c=>c.col===col&&c.row===row);
 if(exact>=0)return exact;
 // Crop sprites stand above their diamond: allow tapping the plant body.
 let best=-1,bd=1e9;S.cells.forEach((c,i)=>{if(c.stage==='empty')return;const p=cellCentre(c);
  const ex=wx-p[0],ey=wy-p[1];
  if(Math.abs(ex)<34&&ey>-78&&ey<24){const d=Math.hypot(ex,ey+24);if(d<bd){bd=d;best=i}}});
 return best}
function gestureStart(x,y,kind){const r=wrap.getBoundingClientRect(),sx=x-r.left,sy=y-r.top,[wx,wy]=toWorld(sx,sy);
 const ci=cellAt(wx,wy);let mode='pan';
 const bp0=beePos();
 if(signAt(wx,wy,ci))mode='tap';
 if(ci>=0&&S.cells[ci].stage==='ripe'&&boyMode==='harvest')mode='harvest';
 else if(ci>=0&&(S.cells[ci].stage==='empty'||S.cells[ci].stage==='resting')&&boyMode==='sow'&&canPlant(S.cells[ci],armedSeed||S.currentSeed).ok)mode='paint';
 else if(ci>=0&&S.cells[ci].crop&&S.cells[ci].stage!=='ripe'&&S.cells[ci].stage!=='resting'&&!S.cells[ci].watered&&boyMode==='water')mode='water';
 ptr={x,y,cx:S.cam.x,cy:S.cam.y,moved:false,kind,mode,painted:new Set(),harvested:0};
 if(mode==='harvest'||mode==='paint'||mode==='water'){ptr.batched=true;saveDepth++}
 if(mode==='harvest'){if(sell(S.cells[ci],sx,sy))ptr.harvested++}
 if(mode==='water'){if(waterCell(S.cells[ci],true))ptr.painted.add(ci)}
 if(mode==='paint'){armedSeed=armedSeed||S.currentSeed;if(plant(S.cells[ci],armedSeed,true))ptr.painted.add(ci);else if(S.coins<CROPS[armedSeed].cost){toast('Wildflower is free','coin');armedSeed='wildflower';setCurrentSeed('wildflower');syncArmed()}}}
function gestureMove(x,y){const r0=wrap.getBoundingClientRect();
 const[gwX,gwY]=toWorld(x-r0.left,y-r0.top);
 const gci=cellAt(gwX,gwY);if(gci!==ghostCell){ghostCell=gci>=0?gci:null;updateGhost()}
 if(!ptr)return;const dx=x-ptr.x,dy=y-ptr.y;
 if(Math.hypot(dx,dy)>18)ptr.moved=true;
 const r=wrap.getBoundingClientRect(),sx=x-r.left,sy=y-r.top,[wx,wy]=toWorld(sx,sy);
 if(ptr.mode==='harvest'){const ci=cellAt(wx,wy);
  if(ci>=0&&S.cells[ci].stage==='ripe'&&sell(S.cells[ci],sx,sy))ptr.harvested++;return}
 if(ptr.mode==='paint'){const ci=cellAt(wx,wy);
  if(ci>=0&&!ptr.painted.has(ci)&&plant(S.cells[ci],armedSeed||S.currentSeed,true)){ptr.painted.add(ci);pluck(523+ptr.painted.size*40)}return}
 if(ptr.mode==='water'){const ci=cellAt(wx,wy);
  if(ci>=0&&!ptr.painted.has(ci)&&waterCell(S.cells[ci],true)){ptr.painted.add(ci);pluck(740)}return}
 if(ptr.moved){camTarget=null;S.cam.x=ptr.cx-dx/S.cam.z;S.cam.y=ptr.cy-dy/S.cam.z;clampCam();
  if(!panSeenCache){panSeenCache=true;try{localStorage.setItem('bloom-pan-seen','1')}catch(e){}
   const ph=document.getElementById('panHint');if(ph)ph.classList.remove('show')}
  draw()}}
let lastTapAt=0,lastTapX=0,lastTapY=0;
function flushGestureBatch(p){if(p&&p.batched){p.batched=false;saveDepth--;if(!saveDepth&&saveDirty){saveDirty=false;save()}}}
function gestureEnd(x,y){ghostCell=null;updateGhost();if(!ptr)return;const p=ptr;ptr=null;const wasBatched=!!p.batched;flushGestureBatch(p);
 if(p.mode==='harvest'){if(p.harvested&&!wasBatched)save();return}
 if(p.mode==='paint'){if(p.painted.size)actionToast('planted',p.painted.size,0,p.painted.size+' '+CROPS[armedSeed||S.currentSeed].name+' planted');if(!wasBatched)save();draw();return}
 if(p.mode==='water'){if(p.painted.size)actionToast('watered',p.painted.size,0,p.painted.size+' watered');if(!wasBatched)save();draw();return}
 if(p.moved){lastGrassTap=0;hidePicker();scheduleCamSave();return}
 lastTapAt=Date.now();lastTapX=x;lastTapY=y;
 const r=wrap.getBoundingClientRect();withSaveBatch(()=>tap(x-r.left,y-r.top))}
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;gestureStart(e.clientX,e.clientY,'pointer')});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;
 if(!ptr&&armedSeed){const r=wrap.getBoundingClientRect();
  const[wx,wy]=toWorld(e.clientX-r.left,e.clientY-r.top);const ci=cellAt(wx,wy);
  ghostCell=ci>=0?ci:null;updateGhost()}
 gestureMove(e.clientX,e.clientY)});
cv.addEventListener('pointerup',e=>{if(e.pointerType==='touch')return;gestureEnd(e.clientX,e.clientY)});
cv.addEventListener('pointercancel',()=>{if(ptr&&ptr.kind==='pointer'){flushGestureBatch(ptr);ptr=null}});
cv.addEventListener('touchstart',e=>{e.preventDefault();
 if(e.touches.length===2){flushGestureBatch(ptr);ptr=null;const[a,b]=e.touches;const mx=(a.clientX+b.clientX)/2,my=(a.clientY+b.clientY)/2;const r=wrap.getBoundingClientRect();pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:S.cam.z,mx:mx-r.left,my:my-r.top,w:toWorld(mx-r.left,my-r.top)};return}
 const t=e.changedTouches[0];gestureStart(t.clientX,t.clientY,'touch')},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();
 if(pinch&&e.touches.length===2){const[a,b]=e.touches;const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  camTarget=null;const nz=clampZoom(pinch.z*d/Math.max(1,pinch.d));S.cam.z=nz;
  S.cam.x=pinch.w[0]-(pinch.mx-VW/2)/nz;S.cam.y=pinch.w[1]-(pinch.my-VH*.52)/nz;
  clampCam();draw();return}
 const t=e.changedTouches[0];gestureMove(t.clientX,t.clientY)},{passive:false});
cv.addEventListener('touchend',e=>{e.preventDefault();if(pinch){if(e.touches.length<2){pinch=null;save()}return}
 const t=e.changedTouches[0];gestureEnd(t.clientX,t.clientY)},{passive:false});
cv.addEventListener('touchcancel',()=>{pinch=null;if(ptr&&ptr.kind==='touch'){flushGestureBatch(ptr);ptr=null}},{passive:false});
cv.addEventListener('click',e=>{if(Date.now()-lastTapAt<800&&Math.hypot(e.clientX-lastTapX,e.clientY-lastTapY)<40)return;
 const r=wrap.getBoundingClientRect();withSaveBatch(()=>tap(e.clientX-r.left,e.clientY-r.top))});
cv.addEventListener('wheel',e=>{e.preventDefault();camTarget=null;
 const r=wrap.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;
 const[wx,wy]=toWorld(sx,sy);
 const nz=clampZoom(S.cam.z*Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0016));
 S.cam.z=nz;S.cam.x=wx-(sx-VW/2)/nz;S.cam.y=wy-(sy-VH*.52)/nz;
 clampCam();draw()},{passive:false});
function tap(sx,sy){if(Date.now()<suppressTapUntil)return;
 if(picker.classList.contains('open'))hidePicker(); // garden tap closes sheet and still acts
 closeSheets();const[wx,wy]=toWorld(sx,sy);
 if(nameSignAt(wx,wy)){lastGrassTap=0;openGardens('sign');return}
 const ci=cellAt(wx,wy);
 if(signAt(wx,wy,ci)){lastGrassTap=0;openLand();return}
 if(ci<0){const now=Date.now();
   if(now-lastGrassTap<550&&Math.hypot(sx-lastGrassX,sy-lastGrassY)<48){
    const homeZ=homeCam.z||S.cam.z,zoomed=S.cam.z>homeZ*1.15;
    const nz=zoomed?homeZ:clampZoom(Math.max(1.5,homeZ*1.9));
    const[wx0,wy0]=toWorld(sx,sy);camTarget=null;S.cam.z=nz;
    S.cam.x=wx0-(sx-VW/2)/nz;S.cam.y=wy0-(sy-VH*.52)/nz;
    if(zoomed){S.cam.x=homeCam.x;S.cam.y=homeCam.y}
    clampCam();draw();lastGrassTap=0}
   else{lastGrassTap=now;lastGrassX=sx;lastGrassY=sy}return}
 selected=ci;lastGrassTap=0;const cell=S.cells[ci];
 if(cellType(cell)==='pond'||cellType(cell)==='paddy'){
  const c=cellCentre(cell);
  ripples.push({x:c[0],y:c[1]+2,t:Date.now()});
  burst(c[0],c[1]-8,0x7ec8e3,9,true);pluck(cellType(cell)==='pond'?880:587);
  buzz(8);draw()}
 if(cell.pest&&scarePest(cell))return;
 if(cell.stage==='ripe'&&boyMode==='harvest'){sell(cell,sx,sy);return}
 if(cell.crop&&cell.stage==='ripe'&&boyMode==='water'){
  hint('Ripe \u00b7 tap basket to harvest');showPlant(cell);return}
 if(cell.crop&&cell.stage!=='ripe'&&cell.stage!=='resting'&&boyMode==='water'){
  if(cell.watered)showPlant(cell);else waterCell(cell);return}
 if(cell.stage==='resting'&&boyMode==='sow'&&cellType(cell)==='soil'){
  plant(cell,armedSeed||S.currentSeed);return}
 if(cell.stage==='empty'&&!cell.crop){
  const key=armedSeed||S.currentSeed;
  if(boyMode==='sow'&&canPlant(cell,key).ok){plant(cell,key);return}
  openSeedPickerForCell(ci);return}
 if(cell.stage==='ripe'||cell.stage==='young'||cell.stage==='sprout'||cell.stage==='resting'){showPlant(cell);return}
}
resize();frameGarden(false);syncCurrentSeed();syncGardenNameUI();syncHUD();setTimeout(()=>{const h=document.getElementById('hint');if(S.cells.length>=18&&h.textContent.startsWith('Tap ripe'))h.style.opacity=0},6000);let hiddenAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now();save();stopMusic()}
 else{if(musicOn&&musicStarted)startMusic();if(S.cells.length<=18)frameGarden(true);if(hiddenAt&&Date.now()-hiddenAt>600000)showTomorrow()}});addEventListener('focus',()=>{if(S.cells.length<=18&&S.cam.z<.7)frameGarden(true)});

function shareLink(hash){return location.origin+location.pathname+hash}
async function shareText(title,text,url,copied){if(navigator.share){try{await navigator.share({title,text,url});return}catch(e){}}
 if(navigator.clipboard){try{await navigator.clipboard.writeText(url);toast(copied||'Link copied');return}catch(e){}}
 toast('Copy failed. Try save a file instead','signpost')}

// Visit snapshot privacy: garden name + plot crop/stage/type only.
// Never coins, current seed, gifts, requests, analytics or the full save.
const VISIT_STAGES=['empty','sprout','young','ripe','resting'];
const VISIT_TYPES=['soil','pond','paddy','irrigation'];
function bytesToB64Url(bytes){let bin='';bytes.forEach(b=>bin+=String.fromCharCode(b));
 return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function b64UrlToBytes(str){const b64=str.replace(/-/g,'+').replace(/_/g,'/');
 const bin=atob(b64+'='.repeat((4-b64.length%4)%4));
 return Uint8Array.from(bin,c=>c.charCodeAt(0))}
function textToB64Url(text){return bytesToB64Url(new TextEncoder().encode(text))}
function b64UrlToText(str){return new TextDecoder().decode(b64UrlToBytes(str))}
function visitSnapshot(){return{v:4,name:gardenName(),n:nonce(),land:S.cells.length,
 cells:S.cells.map(c=>[c.col,c.row,c.crop,c.stage,cellType(c)]),
 species:[...new Set(S.cells.map(c=>c.crop).filter(Boolean))].length}}
function encodeVisitSnapshotV3(snap){
 const cropKeys=Object.keys(CROPS),bytes=[3];
 const nameBytes=new TextEncoder().encode(sanitizeGardenName(snap.name));
 bytes.push(nameBytes.length,...nameBytes);
 const nonceBytes=new TextEncoder().encode(String(snap.n||'garden').slice(0,24));
 bytes.push(nonceBytes.length,...nonceBytes);
 bytes.push((snap.cells.length>>8)&255,snap.cells.length&255);
 const varint=v=>{let x=v>=0?v*2:-v*2-1;do{let b=x&127;x>>=7;if(x)b|=128;bytes.push(b)}while(x)};
 snap.cells.forEach(a=>{varint(a[0]|0);varint(a[1]|0);
  bytes.push(a[2]?cropKeys.indexOf(a[2])+1:0);
  bytes.push(Math.max(0,VISIT_STAGES.indexOf(a[3]))*4+
   Math.max(0,VISIT_TYPES.indexOf(a[4]||'soil')))});
 return bytesToB64Url(Uint8Array.from(bytes))}
function visitSequence(){const seq=[];
 for(let row=0;row<3;row++)for(let col=0;col<3;col++)seq.push([col,row]);
 return seq.concat(EXPANSION)}
function encodeVisitSnapshot(snap){
 // v4 delta/procedural: owned-plot bitmap over the deterministic expansion
 // sequence + 12 bits per plot (crop 7, stage 3, type 2). Coordinates are
 // reconstructed, never sent. Falls back to v3 for out-of-sequence plots.
 const seq=visitSequence(),index=new Map(seq.map((c,i)=>[c[0]+','+c[1],i]));
 const byIndex=new Map();let max=-1;
 for(const a of snap.cells){const i=index.get(a[0]+','+a[1]);
  if(i===undefined||i>2000)return encodeVisitSnapshotV3(snap);
  byIndex.set(i,a);if(i>max)max=i}
 const cropKeys=Object.keys(CROPS),bytes=[4];
 const nameBytes=new TextEncoder().encode(sanitizeGardenName(snap.name));
 bytes.push(nameBytes.length,...nameBytes);
 const nonceBytes=new TextEncoder().encode(String(snap.n||'garden').slice(0,24));
 bytes.push(nonceBytes.length,...nonceBytes);
 let x=max;do{let b=x&127;x>>=7;if(x)b|=128;bytes.push(b)}while(x);
 const bitmap=new Uint8Array(Math.ceil((max+1)/8));
 byIndex.forEach((a,i)=>bitmap[i>>3]|=1<<(i&7));
 bytes.push(...bitmap);
 let acc=0,bits=0;
 const pushBits=(v,n)=>{acc|=v<<bits;bits+=n;
  while(bits>=8){bytes.push(acc&255);acc>>=8;bits-=8}};
 for(let i=0;i<=max;i++){const a=byIndex.get(i);if(!a)continue;
  pushBits(a[2]?cropKeys.indexOf(a[2])+1:0,7);
  pushBits(Math.max(0,VISIT_STAGES.indexOf(a[3])),3);
  pushBits(Math.max(0,VISIT_TYPES.indexOf(a[4]||'soil')),2)}
 if(bits)bytes.push(acc&255);
 return bytesToB64Url(Uint8Array.from(bytes))}
function decodeVisitSnapshot(encoded){
 try{const bytes=b64UrlToBytes(encoded);let i=0;
  const version=bytes[i++];
  if(version===4){
   const nameLen=bytes[i++];if(nameLen>96)throw new Error('name');
   const name=sanitizeGardenName(new TextDecoder().decode(bytes.slice(i,i+nameLen)));i+=nameLen;
   const nonceLen=bytes[i++];if(nonceLen>32)throw new Error('nonce');
   const n=new TextDecoder().decode(bytes.slice(i,i+nonceLen));i+=nonceLen;
   let max=0,shift=0,b;do{b=bytes[i++];if(b===undefined||shift>21)throw new Error('max');
    max|=(b&127)<<shift;shift+=7}while(b&128);
   if(max>2000)throw new Error('max');
   const bitmap=bytes.slice(i,i+Math.ceil((max+1)/8));i+=bitmap.length;
   const seq=visitSequence(),cropKeys=Object.keys(CROPS),cells=[];
   let acc=0,bits=0;
   const readBits=n=>{while(bits<n){const byte=bytes[i++];
     if(byte===undefined)throw new Error('bits');acc|=byte<<bits;bits+=8}
    const v=acc&((1<<n)-1);acc>>=n;bits-=n;return v};
   for(let idx=0;idx<=max;idx++){
    if(!(bitmap[idx>>3]&(1<<(idx&7))))continue;
    const cropIdx=readBits(7),stage=readBits(3),type=readBits(2);
    if(cropIdx>cropKeys.length)throw new Error('crop');
    cells.push([seq[idx][0],seq[idx][1],cropIdx?cropKeys[cropIdx-1]:null,
     VISIT_STAGES[stage]||'empty',VISIT_TYPES[type]||'soil'])}
   if(!cells.length)throw new Error('empty');
   return{v:4,name,n,land:cells.length,cells,
    species:new Set(cells.map(c=>c[2]).filter(Boolean)).size}}
  if(version!==3)throw new Error('version');
  const nameLen=bytes[i++];if(nameLen>96)throw new Error('name');
  const name=sanitizeGardenName(new TextDecoder().decode(bytes.slice(i,i+nameLen)));i+=nameLen;
  const nonceLen=bytes[i++];if(nonceLen>32)throw new Error('nonce');
  const n=new TextDecoder().decode(bytes.slice(i,i+nonceLen));i+=nonceLen;
  const count=(bytes[i++]<<8)|bytes[i++];if(!count||count>2000)throw new Error('count');
  const cropKeys=Object.keys(CROPS),cells=[];
  const varint=()=>{let x=0,shift=0,b;do{b=bytes[i++];if(b===undefined||shift>28)throw new Error('varint');
    x|=(b&127)<<shift;shift+=7}while(b&128);
   return x%2?-(x+1)/2:x/2};
  for(let k=0;k<count;k++){const col=varint(),row=varint(),cropIdx=bytes[i++],packed=bytes[i++];
   if(col<-64||col>512||row<-64||row>1024||cropIdx>cropKeys.length||packed===undefined)
    throw new Error('cell');
   cells.push([col,row,cropIdx?cropKeys[cropIdx-1]:null,
    VISIT_STAGES[Math.floor(packed/4)]||'empty',VISIT_TYPES[packed%4]||'soil'])}
  return{v:3,name,n,land:cells.length,cells,
   species:new Set(cells.map(c=>c[2]).filter(Boolean)).size}
 }catch(e){
  // Legacy #visit= JSON snapshots still open.
  const d=JSON.parse(decodeURIComponent(escape(atob(encoded))));
  if(!d||!Array.isArray(d.cells))throw e;
  d.name=sanitizeGardenName(d.name);return d}}
function visitLink(){return shareLink('#v='+encodeVisitSnapshot(visitSnapshot()))}
async function encodeBackupHash(state){
 const json=JSON.stringify(state||S);
 if(window.CompressionStream){
  try{const stream=new Blob([json]).stream()
    .pipeThrough(new CompressionStream('gzip'));
   const buf=await new Response(stream).arrayBuffer();
   return'#b='+bytesToB64Url(new Uint8Array(buf))}catch(e){}}
 return'#backup='+btoa(unescape(encodeURIComponent(json)))}
async function decodeBackupHash(hash){
 if(hash.startsWith('#b=')){
  const bytes=b64UrlToBytes(hash.slice(3));
  const stream=new Blob([bytes]).stream()
   .pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(stream).text())}
 return JSON.parse(decodeURIComponent(escape(atob(hash.slice(8)))))}
let qrLoadPromise=null;
function loadQrCode(){
 if(window.qrcode)return Promise.resolve(window.qrcode);
 if(qrLoadPromise)return qrLoadPromise;
 qrLoadPromise=new Promise((resolve,reject)=>{
  const sc=document.createElement('script');
  sc.src='qr.js?v=b20261226-27';sc.async=true;
  sc.onload=()=>window.qrcode?resolve(window.qrcode):reject(new Error('QR unavailable'));
  sc.onerror=()=>reject(new Error('QR unavailable'));
  document.head.appendChild(sc)});
 return qrLoadPromise}
function drawQrCode(g,url,x,y,size){
 if(!window.qrcode)return null;
 const qr=window.qrcode(0,'M');qr.addData(url,'Byte');qr.make();
 const count=qr.getModuleCount(),quiet=4,total=count+quiet*2;
 const scale=Math.max(1,Math.floor(size/total)),drawn=scale*total;
 const ox=x+Math.floor((size-drawn)/2),oy=y+Math.floor((size-drawn)/2);
 g.fillStyle='#ffffff';g.fillRect(ox,oy,drawn,drawn);
 g.fillStyle='#1f150f';
 for(let r=0;r<count;r++)for(let c=0;c<count;c++)
  if(qr.isDark(r,c))g.fillRect(ox+(c+quiet)*scale,oy+(r+quiet)*scale,scale,scale);
 return{modules:count,scale,drawn}}

let postcardState=null;
function postcard(){
 const name=gardenName(),url=visitLink(),cv2=document.createElement('canvas');
 cv2.width=1080;cv2.height=1350;const g=cv2.getContext('2d');
 g.fillStyle='#849b49';g.fillRect(0,0,1080,1350);
 const finish=()=>{ // show the drawn canvas at once; PNG encode can take
   // seconds on slow devices, so the share blob finishes in background
   const img=document.getElementById('postcardPreview');
   const old=document.getElementById('postcardCanvas');if(old)old.remove();
   cv2.id='postcardCanvas';cv2.setAttribute('role','img');
   cv2.setAttribute('aria-label','Garden postcard preview');
   img.style.display='none';img.parentNode.insertBefore(cv2,img);
   document.getElementById('postcardTitle').textContent=name;
   document.getElementById('postcardLinkText').textContent='Scan to visit · ganeshks.com/bloom';
  const shareBtn=document.getElementById('postcardShareBtn'),
   dlBtn=document.getElementById('postcardDownloadBtn');
  shareBtn.disabled=true;dlBtn.disabled=true;shareBtn.textContent='Making\u2026';dlBtn.textContent='Making\u2026'; // until the PNG blob lands
   openSheet('postcardSheet');
   track('postcard_preview',{qr:!!(postcardState&&postcardState.qrModules),
    qr_modules:postcardState?postcardState.qrModules||0:0,url_length:url.length});
   cv2.toBlob(b=>{if(!b)return;
    if(postcardState&&postcardState.objectUrl)URL.revokeObjectURL(postcardState.objectUrl);
    const objectUrl=URL.createObjectURL(b);
    postcardState={blob:b,objectUrl,visitUrl:url,name,qrModules:postcardState?postcardState.qrModules:0,scene:postcardState?postcardState.scene:null};
    shareBtn.disabled=false;dlBtn.disabled=false;shareBtn.textContent='Share';dlBtn.textContent='Download';
    img.src=objectUrl;img.style.display='';cv2.remove()},'image/png')};
 const drawCard=()=>{
  const b=gardenBounds(),decor=decorList();
  const pondDecor=decor.find(d=>d[0]==='pond');
  const boyPos=(typeof boy!=='undefined'&&boy)?{x:boy.x,y:boy.y,face:boy.face||1}
   :{...boyHome(),face:1};
  const present=ANIMALS.filter(cfg=>animalAttraction(cfg).present)
   .map(cfg=>{const pos=animalPosAt(cfg,(cfg._rt&&cfg._rt.t)||cfg.phase,b,pondDecor,decor);
    return{cfg,x:pos.x,y:pos.y,face:(cfg._rt&&cfg._rt.face)||1}});
  // Adaptive framing: garden hero, surroundings margin grows with garden
  // but caps so a 100-plot garden still fills the card.
  const gw=b.maxX-b.minX,gh=b.maxY-b.minY;
  const mX=Math.min(150,Math.max(95,gw*.30)),mT=Math.min(175,Math.max(135,gh*.45)),
   mB=Math.min(115,Math.max(85,gh*.28));
  let minX=b.minX-mX,maxX=b.maxX+mX,minY=b.minY-mT,maxY=b.maxY+mB;
  present.concat([boyPos]).forEach(a=>{minX=Math.min(minX,a.x-70);maxX=Math.max(maxX,a.x+70);
   minY=Math.min(minY,a.y-90);maxY=Math.max(maxY,a.y+40)});
  const scale=Math.min((1080-56)/(maxX-minX),(1010-44)/(maxY-minY));
  const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
  const X=x=>540+(x-cx)*scale,Y=y=>505+(y-cy)*scale;
  // Field: seeded patches, tufts, petals (same palette as in-game grass).
  g.fillStyle='#8b9a44';g.fillRect(0,0,1080,1010);
  const patchCols=['#7f9040','#96a44a','#a3ae52','#849843','#8fa248'];
  for(let i=0;i<90;i++){g.globalAlpha=.32;g.fillStyle=patchCols[i%5];
   g.beginPath();g.ellipse(seeded(i*7+1)*1080,seeded(i*7+2)*1010,
    40+seeded(i*7+3)*110,(40+seeded(i*7+3)*110)*.55,seeded(i)*3,0,7);g.fill()}
  g.globalAlpha=1;g.lineCap='round';
  const bladeCols=['#5d7742','#405535','#6e863a','#a9b75e','#c5c879','#7ba23f'];
  for(let i=0;i<850;i++){const x=seeded(i*3+11)*1080,y=seeded(i*3+12)*1010,
    h=5+seeded(i*3+13)*8,lean=(seeded(i*5+1)-.5)*9;
   g.strokeStyle=bladeCols[i%6];g.globalAlpha=.30+seeded(i*9)*.4;g.lineWidth=2.2;
   g.beginPath();g.moveTo(x,y);g.lineTo(x+lean,y-h);g.stroke()}
  g.globalAlpha=1;
  for(let i=0;i<26;i++){g.fillStyle=i%3?'#f4b8c9':'#f6e5bd';g.globalAlpha=.75;
   g.beginPath();g.ellipse(seeded(i*17+4)*1080,seeded(i*17+9)*1010,7,4,seeded(i*3)*3,0,7);g.fill()}
  g.globalAlpha=1;
  const drawSprite=(name,x,y,w,flip,alpha)=>{
   const f=frameOf(name);if(!f||f[0]<0||!atlasLoaded[f[0]])return false;
   const dw=w*scale,dh=dw*f[4]/f[3];
   g.save();if(alpha!=null)g.globalAlpha=alpha;
   g.translate(X(x),Y(y));if(flip)g.scale(-1,1);
   g.imageSmoothingEnabled=false;
   g.drawImage(atlasLoaded[f[0]],f[1],f[2],f[3],f[4],-dw/2,-dh,dw,dh);
   g.restore();return true};
  const shadow=(x,y,rx)=>{g.fillStyle='rgba(31,47,41,.28)';
   g.beginPath();g.ellipse(X(x),Y(y),rx*scale,rx*.28*scale,0,0,7);g.fill()};
  // Soil plots with textured variants, pond/paddy/irrigation overlays.
  const poly=pts=>{g.beginPath();pts.forEach((pt,i)=>{
   const px=X(pt[0]),py=Y(pt[1]);i?g.lineTo(px,py):g.moveTo(px,py)});g.closePath()};
  S.cells.forEach(cell=>{const pts=cellPoly(cell.col,cell.row),ct=cellType(cell),
    c=cellCentre(cell);
   poly(pts);
   g.fillStyle=ct==='pond'?'#276c7b':ct==='paddy'?'#4a7a5c':
    '#'+(BIOME_SOIL[Math.min(cell.row,BIOME_SOIL.length-1)]||0x765039).toString(16).padStart(6,'0');
   g.fill();
   if(ct==='soil'||ct==='irrigation'){
    const variant=['soil_a','soil_b','soil_c','soil_d']
     [Math.floor(seeded(cell.col*7+cell.row*13)*4)%4];
    const f=frameOf(variant);
    if(f&&atlasLoaded[f[0]]){const dw=97*scale,dh=dw*f[4]/f[3];
     g.imageSmoothingEnabled=false;
     g.drawImage(atlasLoaded[f[0]],f[1],f[2],f[3],f[4],X(c[0])-dw/2,Y(c[1])-dh/2,dw,dh)}}
   if(ct==='irrigation'){g.strokeStyle='#3d8ab5';g.lineWidth=11*scale;g.lineCap='round';
    g.beginPath();g.moveTo(X(pts[3][0]),Y(pts[3][1]));g.lineTo(X(pts[1][0]),Y(pts[1][1]));g.stroke();
    g.strokeStyle='#9fd4ee';g.lineWidth=4*scale;
    g.beginPath();g.moveTo(X(pts[3][0]),Y(pts[3][1]));g.lineTo(X(pts[1][0]),Y(pts[1][1]));g.stroke()}
   if(ct==='paddy'){g.strokeStyle='rgba(126,200,227,.55)';g.lineWidth=Math.max(1.5,3*scale);
    for(let i=1;i<5;i++){const v=i/5,a=gridPoint(cell.col,cell.row+v),
     bb=gridPoint(cell.col+1,cell.row+v);
     g.beginPath();g.moveTo(X(a[0]),Y(a[1]));g.lineTo(X(bb[0]),Y(bb[1]));g.stroke()}}
   poly(pts);g.strokeStyle='rgba(57,37,31,.35)';g.lineWidth=Math.max(1.5,2.4*scale);g.stroke();
   if(cell.stage==='empty'&&ct==='soil')drawSprite('sakura_sprout',c[0],c[1]+7,17,false,.95)});
  // Frontier ghost, no buy sign on a postcard.
  {const f=frontierCell();poly(cellPoly(f.col,f.row));
   g.fillStyle='rgba(246,229,189,.20)';g.fill();
   g.strokeStyle='rgba(246,229,189,.9)';g.lineWidth=3;g.setLineDash([10,8]);g.stroke();g.setLineDash([])}
  // Y-sorted entities: decor, crops, boy, animals, name sign.
  const ents=[];
  decor.forEach(([nm,x,y,w])=>ents.push({y,draw:()=>{
   shadow(x,y,w*.34);drawSprite(nm,x,y,w)}}));
  S.cells.forEach(cell=>{if(!cell.crop||!CROPS[cell.crop])return;const c=cellCentre(cell);
   ents.push({y:c[1]+24,draw:()=>{
    const spr=CROPS[cell.crop].sprite,sd=seeded(cell.col*31+cell.row*17);
    if(cell.stage==='ripe'){g.fillStyle='rgba(233,184,66,.38)';
     g.beginPath();g.ellipse(X(c[0]),Y(c[1]+16),28*scale,10.5*scale,0,0,7);g.fill();
     g.strokeStyle='rgba(255,215,107,.95)';g.lineWidth=Math.max(2,3*scale);g.stroke();
     drawSprite(spr,c[0],c[1]+19,58)}
    else if(cell.stage==='young')drawSprite(spr,c[0]+(sd-.5)*8,c[1]+16,38+sd*10,sd>.5,.94);
    else if(cell.stage==='resting')drawSprite(spr,c[0],c[1]+17,44,false,.6);
    else{drawSprite(spr,c[0]+(.5-sd)*16,c[1]+17,24+sd*8,sd>.5,.88);
     drawSprite('sakura_sprout',c[0]+(sd-.5)*12,c[1]+15,19+sd*11,sd<=.5)}}})});
  ents.push({y:boyPos.y+34,draw:()=>{shadow(boyPos.x,boyPos.y,20);
   drawSprite('gardener',boyPos.x,boyPos.y,54,boyPos.face<0)}});
  present.forEach(a=>ents.push({y:a.y+30,draw:()=>{
   const cfg=a.cfg,w=(cfg.kind==='deer'?54:cfg.kind==='frog'?36:48)*cfg.scale;
   shadow(a.x,a.y,w*.42);
   if(cfg.kind==='dog'){ // pixel-map sprite, drawn chunky like in game
    const m=PIXEL_MAPS.dog_idle,px=w*scale/m.rows[0].length;
    g.save();g.translate(X(a.x),Y(a.y));if(a.face<0)g.scale(-1,1);
    m.rows.forEach((row,ry)=>{[...row].forEach((ch,rx)=>{
     if(m.pal[ch]){g.fillStyle=m.pal[ch];
      g.fillRect(-w*scale/2+rx*px,-m.rows.length*px+ry*px,px+.5,px+.5)}})});
    g.restore()}
   else drawSprite('animal_'+cfg.kind+'_idle',a.x,a.y,w,a.face<0)}}));
  ents.push({y:nameSignPos()[1]+30,draw:()=>{
   const p=nameSignPos(),sx=X(p[0]),sy=Y(p[1]);
   const w=Math.max(165,Math.min(245,nameSignWidth()*scale*.95)),h=w*.34;
   g.fillStyle='rgba(57,37,31,.28)';
   g.beginPath();g.ellipse(sx,sy+h*.62,w*.34,h*.16,0,0,7);g.fill();
   g.fillStyle='#60443a';g.strokeStyle='#35241f';g.lineWidth=3;
   [-w/2+18,w/2-30].forEach(off=>{g.fillRect(sx+off,sy+h*.1,12,h*.62);
    g.strokeRect(sx+off,sy+h*.1,12,h*.62)});
   g.fillStyle='#b5814a';g.strokeStyle='#60443a';g.lineWidth=5;
   g.beginPath();g.roundRect(sx-w/2,sy-h,w,h,14);g.fill();g.stroke();
   g.fillStyle='#f3d9a4';g.strokeStyle='#8a5a2a';g.lineWidth=3;
   g.beginPath();g.roundRect(sx-w/2+9,sy-h+9,w-18,h-18,10);g.fill();g.stroke();
   drawSprite('sakura_sprout',p[0]-(w/2-34)/scale,p[1]+(h/2-6)/scale,34/scale);
   g.fillStyle='#35241f';g.textAlign='center';
   let fs=Math.round(h*.42);g.font='900 '+fs+'px system-ui';
   while(fs>20&&g.measureText(name).width>w-92){fs-=2;g.font='900 '+fs+'px system-ui'}
   g.fillText(name,sx+22,sy-h/2+fs*.36)}});
  ents.sort((p,q)=>p.y-q.y).forEach(e=>e.draw());
  // Footer: name, species, brand, QR corner.
  g.fillStyle='rgba(246,229,189,.97)';g.fillRect(0,1010,1080,340);
  g.fillStyle='#263b2c';g.textAlign='left';
  let fs=72;g.font='900 '+fs+'px system-ui';
  while(fs>34&&g.measureText(name).width>610){fs-=4;g.font='900 '+fs+'px system-ui'}
  g.fillText(name,64,1106);
  const species=[...new Set(S.cells.map(c=>c.crop).filter(k=>k&&CROPS[k]))].map(k=>CROPS[k].name);
  g.font='38px system-ui';g.fillText(species.slice(0,3).join(' \u00b7 '),64,1172);
  g.font='900 34px system-ui';g.fillStyle='#405535';
  g.fillText('Bloom \u00b7 a small garden',64,1236);
  g.font='900 36px system-ui';g.fillText('Scan to visit',64,1292);
  g.fillStyle='#ffffff';g.strokeStyle='#35241f';g.lineWidth=4;
  g.beginPath();g.roundRect(724,1032,292,292,18);g.fill();g.stroke();
  let qrInfo=null;
  try{qrInfo=drawQrCode(g,url,736,1044,268)}catch(e){}
  postcardState={qrModules:qrInfo?qrInfo.modules:0,visitUrl:url,name,
   scene:{scale:+scale.toFixed(3),plots:S.cells.length,decor:decor.length,
    animals:present.map(a=>a.cfg.kind),boy:true}};
  if(!qrInfo){g.fillStyle='#263b2c';g.textAlign='center';
   g.font='900 34px system-ui';g.fillText('Visit',870,1162);
   g.font='30px system-ui';g.fillText('ganeshks.com/bloom',870,1212)}
  finish()};
 // Deferred: QR encoder + only atlas tiers this garden shows.
 const loads=Promise.all([loadQrCode().catch(()=>null),
  ...[0,5,...neededTiers().map(t=>1+t)].map(loadAtlas)]);
 Promise.race([loads,new Promise(r=>setTimeout(r,4000))])
  .then(()=>{try{drawCard()}catch(e){try{finish()}catch(e2){}}})}
document.getElementById('postcardShareBtn').onclick=async()=>{
 if(!postcardState||!postcardState.blob)return;
 const f=new File([postcardState.blob],'bloom-postcard.png',{type:'image/png'});
 track('share',{kind:'postcard'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){
  try{await navigator.share({files:[f],title:postcardState.name,
   text:'Visit '+postcardState.name+' \u00b7 Bloom',url:postcardState.visitUrl});return}catch(e){}}
 shareText(postcardState.name,'Visit '+postcardState.name,postcardState.visitUrl,'Visit link copied')};
document.getElementById('postcardDownloadBtn').onclick=()=>{
 if(!postcardState||!postcardState.objectUrl)return;
 const a=document.createElement('a');a.href=postcardState.objectUrl;
 a.download='bloom-postcard.png';a.click();track('postcard_download',{});
 toast('Postcard saved','sakura_tree')};
document.getElementById('postcardCopyBtn').onclick=()=>{
 if(!postcardState||!postcardState.visitUrl)return;
 track('share',{kind:'postcard_visit_link'});
 shareText(postcardState.name,'Visit '+postcardState.name,
  postcardState.visitUrl,'Visit link copied')};

// ---- retention: install, requests, sharing, choices ----
function isStandalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
async function requestPersistentStorage(){try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist()}catch(e){}}
const BLOOM_BUILD='b20261226-27';
// Gift/visit links: social crawlers see static OG above (hash never reaches
// server); after load, retitle for the in-browser share sheet.
(()=>{const h=location.hash;const set=(t,d)=>{document.title=t;
 document.querySelector('meta[property="og:title"]')?.setAttribute('content',t);
 document.querySelector('meta[property="og:description"]')?.setAttribute('content',d)};
 if(h.startsWith('#gift='))set('A seed for your garden: Bloom','A free seed for your garden. Plant it when you like.');
 else if(h.startsWith('#visit='))set('Visit my garden: Bloom','Come and see the garden. Leave pollen for a flower.');})();
// Animated favicon pauses while tab hidden (static PNG), resumes on return.
document.addEventListener('visibilitychange',()=>{const f=document.getElementById('faviconSvg');if(!f)return;
 f.href=document.hidden?'favicon-64.png':'favicon.svg?v=b20261226-27'});window.__bloomBuild=BLOOM_BUILD;
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
 // A new service worker taking control means a new build is live: save, then
 // reload once so an open tab / resumed PWA never sits on stale UI.
 const hadController=!!navigator.serviceWorker.controller;let swReloading=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!hadController||swReloading)return; // first install: nothing stale to replace
  const last=+sessionStorage.getItem('bloom-sw-reload')||0;
  if(Date.now()-last<8000)return; // loop breaker
  swReloading=true;try{sessionStorage.setItem('bloom-sw-reload',String(Date.now()))}catch(e){}
  try{save()}catch(e){}location.reload()});
 // updateViaCache:'none' bypasses the HTTP cache (GitHub Pages sends
 // max-age=600) for sw.js, so update checks always see the newest worker.
 const registerSW=()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
  const check=()=>{reg.update().catch(()=>{})};check();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  addEventListener('focus',check);
  addEventListener('pageshow',e=>{if(e.persisted)check()});
  setInterval(check,15*60*1000);
 }).catch(()=>{});
 if(window.requestIdleCallback)requestIdleCallback(registerSW,{timeout:4000});
 else setTimeout(registerSW,1500)}
function nonce(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
const REQUESTS=[
 {who:'Boy',text:'Three different plants',icon:'gardener',reward:'seed packet',
  check:()=>new Set(S.cells.map(c=>c.crop).filter(Boolean)).size>=3,
  prog:()=>[Math.min(3,new Set(S.cells.map(c=>c.crop).filter(Boolean)).size),3]},
 {who:'Cat',text:'Shiso or two herbs',icon:'animal_cat_idle',reward:'seed packet',
  check:()=>animalAttraction(ANIMALS[0]).score>=2,
  prog:()=>[Math.min(2,animalAttraction(ANIMALS[0]).score),2]},
 {who:'Frog',text:'Lotus in pond',hint:'Pond tile, then a lotus seed',icon:'animal_frog_idle',reward:'25 coins',
  check:()=>S.cells.some(c=>c.crop==='lotus')},
 {who:'Tanuki',text:'Ripe kabocha',hint:'Kabocha or satsumaimo, left to ripen',icon:'animal_tanuki_idle',reward:'seed packet',
  check:()=>S.cells.some(c=>c.stage==='ripe'&&['kabocha','satsumaimo'].includes(c.crop))},
 {who:'Coati',text:'Ripe kaki or mikan',hint:'A kaki or mikan tree, left to ripen',icon:'animal_coati_idle',reward:'25 coins',
  check:()=>S.cells.some(c=>c.stage==='ripe'&&['kaki','mikan'].includes(c.crop))},
 {who:'Rabbit',text:'Two leafy greens',icon:'animal_rabbit_idle',reward:'seed packet',
  check:()=>animalAttraction(ANIMALS[4]).score>=2,
  prog:()=>[Math.min(2,animalAttraction(ANIMALS[4]).score),2]},
 {who:'Deer',text:'Sakura or ume blossom',hint:'Plant a sakura or ume tree',icon:'animal_deer_idle',reward:'seed packet',
  check:()=>S.cells.some(c=>['sakura_crop','sakura_pink','ume'].includes(c.crop))},
 {who:'Boy',text:'Fill every plot',icon:'gardener',reward:'seed packet',
  check:()=>!S.cells.some(c=>c.stage==='empty'),
  prog:()=>[S.cells.filter(c=>c.stage!=='empty').length,S.cells.length]},
 {who:'Cat',text:'Two ripe flowers together',hint:'Two different flowers, ripe side by side',icon:'animal_cat_idle',reward:'Sakura Ajisai packet',
  check:()=>S.cells.some(c=>c.stage==='ripe'&&CROPS[c.crop].family==='flower'&&neighbours(c).some(x=>x.stage==='ripe'&&x.crop!==c.crop&&CROPS[x.crop].family==='flower'))}];
function currentRequest(){if(S.cells.length<10)return null;return REQUESTS[(S.requestIndex||0)%REQUESTS.length]}
function requestReady(){const r=currentRequest();return!!(r&&r.check())}
function syncRequestBadge(){try{
 const ready=!visitMode&&requestReady();
 document.getElementById('menuBtn').classList.toggle('reqReady',ready);
 document.getElementById('requestBtn').classList.toggle('reqReady',ready);
 document.getElementById('menuBtn').setAttribute('aria-label',
  ready?'Menu, request ready':'Menu')}catch(e){}}
function checkRequest(){syncRequestBadge();
 const r=currentRequest();if(!r||visitMode)return;
 if(requestReady()&&!S.requestReadyNoted){S.requestReadyNoted=1;save();
  toast(r.who+' request ready',r.icon)}}
function showRequest(){const r=currentRequest();if(!r){toast('Buy a plot first','signpost');return}
 document.getElementById('requestTitle').textContent=r.who+' request';
 document.getElementById('requestIcon').innerHTML=iconHTML(r.icon||'gardener',72);
 document.getElementById('requestInfo').textContent=r.text;
 const prog=r.prog?r.prog():null,pe=document.getElementById('requestProgress');
 pe.textContent=prog?prog[0]+' of '+prog[1]:(r.hint||'');
 pe.style.display=(prog||r.hint)?'':'none';syncRequestBadge();
 document.getElementById('requestReward').innerHTML='<span class="chip">'+
  iconHTML(r.reward.includes('coins')?'coin':'sakura_sprout',20,true)+r.reward+'</span>'+
  '<span class="chip">No deadline</span>';
 const b=document.getElementById('requestDoneBtn');b.disabled=!requestReady();
 b.innerHTML=requestReady()?iconHTML('basket',24,true)+' Collect':'Not ready';
 openSheet('requestSheet')}
document.getElementById('requestBtn').onclick=showRequest;
syncRequestBadge();
document.getElementById('requestDoneBtn').onclick=()=>{const r=currentRequest();if(!r||!requestReady())return;
 if(r.reward.includes('coins'))S.coins+=25;else S.packets=(S.packets||0)+1;
 S.requestIndex=(S.requestIndex||0)+1;S.requestReadyNoted=0;S.requestsDone=(S.requestsDone||0)+1;save();syncRequestBadge();closeSheets();
 toast('+ '+r.reward,r.icon);pluck(1047);draw()};
function maybeFirstCross(cell){if(S.firstCross||cell.stage!=='ripe')return;
 const mate=neighbours(cell).find(x=>x.stage==='ripe'&&x.crop&&x.crop!==cell.crop&&((CROPS[x.crop].family==='flower'&&CROPS[cell.crop].family==='flower')||[cell.crop,x.crop].sort().join('+')==='ajisai+ichigo'));
 if(mate){S.firstCross=1;S.packets=(S.packets||0)+1;save();
  setTimeout(()=>toast('Bee cross seeds','flowers'),700)}}
document.getElementById('cureBtn').onclick=()=>{const cell=plantSheetCell;if(!cell)return;cell.cureIntent=true;save();closeSheets();
 toast('Curing','kabocha');hint('Tomorrow: sweeter')};
document.getElementById('crossBtn').onclick=()=>{const cell=plantSheetCell;if(!cell)return;
 cell.crossAt=Date.now()+(S.proto?20000:30*60*1000);save();closeSheets();
 toast('Bee visiting','flowers');hint('Two flowers: bees')};
async function doInstall(){requestPersistentStorage();
 if(isStandalone()){toast('Already saved','torii');return}
 if(installPrompt){installPrompt.prompt();const r=await installPrompt.userChoice;
  if(r.outcome==='accepted')toast('Saved','torii');
  installPrompt=null;closeSheets();return}
 toast('Share \u2192 Add to Home Screen','torii')}
document.getElementById('installBtn').onclick=doInstall;
document.getElementById('installNowBtn').onclick=doInstall;
document.getElementById('tomorrowInstallBtn').onclick=()=>openSheet('installSheet');
async function copyBackup(){document.getElementById('menuNote').textContent='';
 const hash=await encodeBackupHash();
 track('backup_link',{compressed:hash.startsWith('#b='),url_length:hash.length});
 shareText(gardenName(),'Restore '+gardenName(),shareLink(hash),'Garden link copied. Keep it somewhere safe.')}
document.getElementById('backupBtn').onclick=copyBackup;
document.getElementById('installBackupBtn').onclick=copyBackup;
// ---- save / load garden files (offline, no server) ----
let pendingLoad=null;
function saveFileName(){const slug=gardenName().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'garden';
 const d=new Date(),pad=n=>String(n).padStart(2,'0');
 return 'bloom-'+slug+'-'+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'.bloom.json'}
function saveEnvelope(state){return{app:'Bloom',kind:'bloom-save',version:1,savedAt:new Date().toISOString(),
 gardenName:gardenName(state),plots:state.cells.length,coins:state.coins,state}}
async function downloadSaveFile(){if(visitMode){toast('Visiting '+gardenName(),'signpost');return}
 const text=JSON.stringify(saveEnvelope(S),null,2),name=saveFileName();
 const blob=new Blob([text],{type:'application/json'});
 try{const file=new File([blob],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/iPhone|iPad/.test(navigator.userAgent)){
   await navigator.share({files:[file],title:gardenName()});track('save_file',{method:'share'});return}}catch(e){
   if(e&&e.name==='AbortError')return}
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),4000);
 track('save_file',{method:'download'});toast('Save file ready','basket')}
function loadError(msg){const e=document.getElementById('loadError');
 e.textContent=msg||'';e.classList.toggle('show',!!msg);
 if(msg){pendingLoad=null;document.getElementById('loadPreview').classList.remove('show');
  document.getElementById('loadReplaceBtn').disabled=true;
  document.getElementById('loadNewBtn').disabled=true}}
function validateSaveState(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('That is not a Bloom save.');
 if(!Array.isArray(raw.cells)||!raw.cells.length)throw new Error('No garden plots in that save.');
 if(raw.cells.length>1000)throw new Error('That garden is too big to load.');
 const coins=Number(raw.coins);
 if(!Number.isFinite(coins)||coins<0||coins>1e9)throw new Error('The coin count looks wrong.');
 const stages=['empty','sprout','young','ripe','resting'],types=['soil','pond','paddy','irrigation'];
 const seen=new Set(),cells=[];
 for(const c of raw.cells){
  if(!c||typeof c!=='object')throw new Error('One plot in that save looks wrong.');
  const col=Number(c.col),row=Number(c.row);
  if(!Number.isInteger(col)||!Number.isInteger(row)||Math.abs(col)>100||Math.abs(row)>100)
   throw new Error('One plot is in the wrong place.');
  const key=col+','+row;if(seen.has(key))continue;seen.add(key);
  const crop=c.crop||null;
  if(crop&&!CROPS[crop])throw new Error('That save has a plant this Bloom does not know.');
  const stage=stages.includes(c.stage)?c.stage:(crop?'young':'empty');
  const cell={...c,col,row,crop:crop||null,stage};
  if(cell.type&&!types.includes(cell.type))cell.type='soil';
  ['plantedAt','ripeAt','freshUntil'].forEach(k=>{if(cell[k]!=null&&!Number.isFinite(Number(cell[k])))delete cell[k];
   else if(cell[k]!=null)cell[k]=Number(cell[k])});
  cells.push(cell)}
 if(!cells.length)throw new Error('No garden plots in that save.');
 const state={...freshState(),...raw,cells,coins:Math.floor(coins)};
 state.gardenName=sanitizeGardenName(raw.gardenName);
 state.frontier=Math.max(0,cells.length-9);
 if(!state.goal||typeof state.goal!=='object')state.goal={sold:0,bought:0,planted:0,done:false};
 if(state.currentSeed&&!CROPS[state.currentSeed])state.currentSeed='ichigo';
 if(state.lastCrop&&!CROPS[state.lastCrop])state.lastCrop='ichigo';
 delete state.proto;return state}
async function parseSaveText(text){
 const t=String(text||'').trim();
 if(!t)throw new Error('Choose a file or paste a backup link.');
 if(t.length>2000000)throw new Error('That file is too big.');
 const visit=t.match(/#(?:v|visit)=[^\s"'<>]+/);
 const hash=t.match(/#(?:b|backup|save)=[^\s"'<>]+/);
 if(hash){const h=hash[0].startsWith('#save=')?'#backup='+hash[0].slice(6):hash[0];
  try{return{state:validateSaveState(await decodeBackupHash(h)),savedAt:null}}catch(e){
   if(e&&/Bloom|plot|coin|plant|garden/.test(e.message))throw e;
   throw new Error('That backup link did not open.')}}
 if(visit)throw new Error('That is a visit link, not a save. Ask for a backup link or save file.');
 let data;
 try{data=JSON.parse(t)}catch(e){
  try{return{state:validateSaveState(await decodeBackupHash('#backup='+t.replace(/\s+/g,''))),savedAt:null}}
  catch(e2){throw new Error('That file did not open. Use a Bloom save file or backup link.')}}
 if(data&&(data.kind==='bloom-save'||data.app==='Bloom')&&data.state)
  return{state:validateSaveState(data.state),savedAt:data.savedAt||null};
 const nested=data&&(data.state||data.save||data.garden);
 if(nested&&nested.cells)return{state:validateSaveState(nested),savedAt:data.savedAt||data.date||null};
 return{state:validateSaveState(data),savedAt:(data&&data.savedAt)||null}}
function fmtSaveDate(v){if(!v)return'Date not saved';const d=new Date(v);
 if(isNaN(d))return'Date not saved';
 return d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})+' '+
  d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}
function showLoadPreview(parsed,source){
 pendingLoad=parsed;loadError('');
 const st=parsed.state,crops=st.cells.filter(c=>c.crop).length;
 const pv=document.getElementById('loadPreview');
 pv.innerHTML='<b>'+escapeHTML(gardenName(st))+'</b><div class="lpGrid"><span>'+st.cells.length+' plots</span><span>'+
  st.coins+' coins</span><span>'+crops+' planted</span></div><small>'+
  (parsed.savedAt?'Saved '+escapeHTML(fmtSaveDate(parsed.savedAt))+(source?' \u00b7 '+escapeHTML(source):'')
   :(source?'From '+escapeHTML(source):'No date saved'))+'</small><small>Replace '+escapeHTML(gardenName())+' (undo after), or load it as a new garden.</small>';
 pv.classList.add('show');document.getElementById('loadReplaceBtn').disabled=false;
 document.getElementById('loadNewBtn').disabled=gardenStore.gardens.length>=MAX_GARDENS}
async function previewSaveText(text,source){
 try{showLoadPreview(await parseSaveText(text),source);track('load_preview',{source:source||'paste'})}
 catch(e){loadError(e.message||'That save did not open.');track('load_error',{})}}
async function previewSaveFile(file){
 if(!file)return;
 if(file.size>2000000){loadError('That file is too big.');return}
 try{const parsed=await parseSaveText(await file.text());
  if(!parsed.savedAt&&file.lastModified)parsed.savedAt=new Date(file.lastModified).toISOString();
  showLoadPreview(parsed,file.name);track('load_preview',{source:'file'})}
 catch(e){loadError(e.message||'That file did not open.');track('load_error',{})}}
function applyLoadedState(state,undoKind){
 S=state;visitMode=false;ownGardenBackup=null;visitNonce=null;
 document.getElementById('visitBar').style.display='none';
 S.proto=!!window.__bloomDev;
 try{migrateHarvests()}catch(e){}try{migrateMilestones()}catch(e){}
 try{migrateAnimalFriends(true)}catch(e){}try{clampRipeAt()}catch(e){}
 S.cells.map(c=>c.crop).filter(Boolean).forEach(ensureCropAtlas);
 armedSeed=null;selected=null;save();frameGarden(false);syncCurrentSeed();syncGardenNameUI();syncArmed();draw();
 document.title=gardenName()+' · Bloom'}
function syncUndoLoadBtn(){const b=document.getElementById('undoLoadBtn');if(!b)return;
 let has=false,kind='undo';try{has=!!localStorage.getItem('bloom-undo');
  kind=localStorage.getItem('bloom-undo-kind')||'undo'}catch(e){}
 b.style.display=has?'flex':'none';b.textContent=kind==='redo'?'Redo load':'Undo load'}
function replaceWithPendingLoad(){
 if(!pendingLoad)return;
 try{localStorage.setItem('bloom-undo',JSON.stringify({savedAt:new Date().toISOString(),state:S}));
  localStorage.setItem('bloom-undo-kind','undo')}catch(e){}
 const name=gardenName(pendingLoad.state);
 applyLoadedState(pendingLoad.state);pendingLoad=null;
 document.getElementById('loadPaste').value='';closeSheets();syncUndoLoadBtn();
 track('load_replace',{});toast(name+' loaded. Undo in Menu.','torii')}
function undoLoad(){
 let raw=null;try{raw=JSON.parse(localStorage.getItem('bloom-undo'))}catch(e){}
 if(!raw||!raw.state){syncUndoLoadBtn();return}
 let kind='undo';try{kind=localStorage.getItem('bloom-undo-kind')||'undo'}catch(e){}
 try{localStorage.setItem('bloom-undo',JSON.stringify({savedAt:new Date().toISOString(),state:S}));
  localStorage.setItem('bloom-undo-kind',kind==='undo'?'redo':'undo')}catch(e){}
 try{applyLoadedState(validateSaveState(raw.state))}catch(e){toast('Undo did not open','signpost');return}
 closeSheets();syncUndoLoadBtn();track('load_undo',{kind});
 toast(kind==='undo'?'Back to your garden':'Loaded again','torii')}
function openLoadSheet(){if(visitMode){toast('Visiting '+gardenName(),'signpost');return}
 pendingLoad=null;loadError('');document.getElementById('loadPreview').classList.remove('show');
 document.getElementById('loadReplaceBtn').disabled=true;
 document.getElementById('loadNewBtn').disabled=true;openSheet('loadSheet')}
document.getElementById('saveFileBtn').onclick=downloadSaveFile;
document.getElementById('loadFileBtn').onclick=openLoadSheet;
document.getElementById('undoLoadBtn').onclick=undoLoad;
document.getElementById('loadPickBtn').onclick=()=>document.getElementById('loadFileInput').click();
document.getElementById('loadFileInput').addEventListener('change',e=>{
 previewSaveFile(e.target.files&&e.target.files[0]);e.target.value=''});
document.getElementById('loadCancelBtn').onclick=()=>{pendingLoad=null;openSheet('menuSheet')};
document.getElementById('loadReplaceBtn').onclick=replaceWithPendingLoad;
let loadPasteTimer=null;
document.getElementById('loadPaste').addEventListener('input',e=>{
 clearTimeout(loadPasteTimer);const v=e.target.value;
 if(!v.trim()){pendingLoad=null;loadError('');
  document.getElementById('loadPreview').classList.remove('show');
  document.getElementById('loadReplaceBtn').disabled=true;
  document.getElementById('loadNewBtn').disabled=true;return}
 loadPasteTimer=setTimeout(()=>previewSaveText(v,'pasted link'),350)});
{const drop=document.getElementById('loadDrop');
 ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{
  e.preventDefault();drop.classList.add('drag')}));
 ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{
  e.preventDefault();drop.classList.remove('drag')}));
 drop.addEventListener('drop',e=>{const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
  if(f)previewSaveFile(f);else{const t=e.dataTransfer&&e.dataTransfer.getData('text');
   if(t)previewSaveText(t,'dropped link')}});
 addEventListener('dragover',e=>e.preventDefault());
 addEventListener('drop',e=>{e.preventDefault();
  const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
  if(f&&!document.getElementById('loadSheet').classList.contains('open')){openLoadSheet();previewSaveFile(f)}})}
syncUndoLoadBtn();
function loadAsNewGarden(){
 if(!pendingLoad)return;
 const name=gardenName(pendingLoad.state);
 const id=createGarden(pendingLoad.state,name,'load');
 if(!id)return;
 pendingLoad=null;document.getElementById('loadPaste').value='';closeSheets();
 track('load_new_garden',{count:gardenStore.gardens.length});
 toast(gardenName()+' loaded as a new garden','torii')}
document.getElementById('loadNewBtn').onclick=loadAsNewGarden;
// ---- garden switcher ----
let pendingDeleteId=null;
const FAMILY_COLORS={flower:'#e58bb1',vegetable:'#7ba23f',fruit:'#e2703a',herb:'#4e9a51',
 tree:'#5d8a4a',water:'#5b8fd6'};
function drawGardenThumb(cv,state){
 const ctx=cv.getContext('2d'),W=cv.width,H=cv.height;
 ctx.fillStyle='#9dbb63';ctx.fillRect(0,0,W,H);
 const cells=state.cells||[];if(!cells.length)return;
 const pts=cells.map(c=>[(c.col-c.row)*24,(c.col+c.row)*12]);
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const minX=Math.min(...xs)-24,maxX=Math.max(...xs)+24;
 const minY=Math.min(...ys)-12,maxY=Math.max(...ys)+12;
 const sc=Math.min(W/(maxX-minX),H/(maxY-minY))*.94;
 const ox=W/2-(minX+maxX)/2*sc,oy=H/2-(minY+maxY)/2*sc;
 cells.forEach((c,i)=>{const x=pts[i][0]*sc+ox,y=pts[i][1]*sc+oy,w=24*sc,h=12*sc;
  ctx.beginPath();ctx.moveTo(x,y-h);ctx.lineTo(x+w,y);ctx.lineTo(x,y+h);ctx.lineTo(x-w,y);
  ctx.closePath();
  ctx.fillStyle=c.type==='pond'||c.type==='paddy'?'#7fb3d9':
   c.type==='irrigation'?'#a8c8e0':'#8a6a48';ctx.fill();
  ctx.strokeStyle='#6e543a';ctx.lineWidth=1;ctx.stroke();
  if(c.crop){const crop=CROPS[c.crop];
   ctx.fillStyle=c.stage==='ripe'?'#e9b842':
    (crop&&FAMILY_COLORS[crop.family])||'#4e9a51';
   const r=Math.max(2,(c.stage==='ripe'?7:c.stage==='young'?5:3.5)*sc);
   ctx.beginPath();ctx.arc(x,y-h*.4,r,0,7);ctx.fill()}})}
function renderGardens(){
 const list=document.getElementById('gardenList');if(!list)return;
 const only=gardenStore.gardens.length<=1;
 list.innerHTML=gardenStore.gardens.map(g=>{
  const st=g.state,here=g.id===activeGardenId;
  const ripe=st.cells.filter(c=>c.stage==='ripe'&&c.crop).length;
  const confirming=pendingDeleteId===g.id;
  return '<div class="gardenRow'+(here?' active':'')+'">'+
   '<canvas class="gardenThumb" width="144" height="108" data-thumb="'+g.id+'"></canvas>'+
   '<div class="gardenMeta"><b>'+escapeHTML(gardenName(st))+'</b>'+
   '<span>'+st.cells.length+' plots \u00b7 '+st.coins.toLocaleString()+' coins'+
   (ripe?' \u00b7 '+ripe+' ripe':'')+'</span>'+
   (here?'<span class="gardenHere">You are here</span>':'')+'</div>'+
   '<div class="gardenActions">'+
   '<button data-act="open" data-id="'+g.id+'" class="primary"'+(here?' disabled':'')+'>'+
    (here?'Here':'Open')+'</button>'+
   '<button data-act="rename" data-id="'+g.id+'">Rename</button>'+
   '<button data-act="copy" data-id="'+g.id+'"'+
    (gardenStore.gardens.length>=MAX_GARDENS?' disabled':'')+'>Copy</button>'+
   '<button data-act="delete" data-id="'+g.id+'" class="'+
    (confirming?'confirm':'danger')+'"'+(only?' disabled':'')+'>'+
    (confirming?'Delete?':'Delete')+'</button>'+
   '</div></div>'}).join('');
 list.querySelectorAll('canvas[data-thumb]').forEach(cv=>{
  const g=gardenStore.gardens.find(x=>x.id===cv.dataset.thumb);
  if(g)drawGardenThumb(cv,g.state)});
 list.querySelectorAll('button[data-act]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.id,act=b.dataset.act;
  if(act==='open')switchGarden(id);
  else if(act==='rename'){pendingDeleteId=null;openGardenName('gardens',id)}
  else if(act==='copy')duplicateGarden(id);
  else if(act==='delete'){
   if(pendingDeleteId!==id){pendingDeleteId=id;renderGardens();
    setTimeout(()=>{if(pendingDeleteId===id){pendingDeleteId=null;
     if(document.getElementById('gardensSheet').classList.contains('open'))
      renderGardens()}},8000);return}
   deleteGarden(id)}});
 const nb=document.getElementById('newGardenBtn');
 nb.disabled=gardenStore.gardens.length>=MAX_GARDENS;
 nb.textContent=gardenStore.gardens.length>=MAX_GARDENS?
  MAX_GARDENS+' gardens is plenty':'New garden';
 let hasUndo=false;try{hasUndo=!!localStorage.getItem('bloom-deleted-garden')}catch(e){}
 document.getElementById('undoDeleteBtn').style.display=hasUndo?'block':'none';
 syncGardenNameUI()}
function openGardens(source){
 if(visitMode){toast('Visiting '+gardenName(),'signpost');return}
 pendingDeleteId=null;renderGardens();openSheet('gardensSheet');
 track('gardens_open',{source:source||'menu',count:gardenStore.gardens.length})}
function switchGarden(id){
 if(id===activeGardenId)return;
 if(!activateGarden(id))return;
 pendingDeleteId=null;closeSheets();pluck(659);buzz(10);
 track('garden_switch',{count:gardenStore.gardens.length});
 toast(gardenName(),'torii');hint('Tap ripe crop')}
function duplicateGarden(id){
 const g=gardenStore.gardens.find(x=>x.id===id);if(!g)return;
 if(id===activeGardenId)save();
 const base=gardenName(g.state);
 const name=uniqueGardenName(base.slice(0,MAX_GARDEN_NAME-5)+' copy');
 const nid=createGarden(cloneState(g.state),name,'duplicate');
 if(!nid)return;
 pendingDeleteId=null;closeSheets();
 track('garden_duplicate',{count:gardenStore.gardens.length});
 toast(gardenName()+' ready','sakura_sprout')}
function deleteGarden(id){
 if(gardenStore.gardens.length<=1){toast('Keep one garden','signpost');return}
 const i=gardenStore.gardens.findIndex(g=>g.id===id);if(i<0)return;
 if(id===activeGardenId)save();
 const gone=gardenStore.gardens.splice(i,1)[0];gardenJson.delete(gone.id);
 try{localStorage.setItem('bloom-deleted-garden',
  JSON.stringify({garden:gone,index:i,wasActive:id===activeGardenId}))}catch(e){}
 pendingDeleteId=null;
 if(id===activeGardenId){
  const next=gardenStore.gardens[Math.min(i,gardenStore.gardens.length-1)];
  activeGardenId=next.id;gardenStore.activeId=next.id;persistGardens();
  activateGarden(next.id,true)}
 else persistGardens();
 renderGardens();track('garden_delete',{count:gardenStore.gardens.length});
 toast(gardenName(gone.state)+' deleted. Undo below.','signpost')}
function undoDeleteGarden(){
 let raw=null;try{raw=JSON.parse(localStorage.getItem('bloom-deleted-garden'))}catch(e){}
 if(!raw||!raw.garden||!raw.garden.state){renderGardens();return}
 if(gardenStore.gardens.some(g=>g.id===raw.garden.id))return;
 if(gardenStore.gardens.length>=MAX_GARDENS){
  toast(MAX_GARDENS+' gardens is plenty','signpost');return}
 save();
 gardenJson.delete(raw.garden.id);
 gardenStore.gardens.splice(Math.min(raw.index||0,gardenStore.gardens.length),0,raw.garden);
 try{localStorage.removeItem('bloom-deleted-garden')}catch(e){}
 persistGardens();
 if(raw.wasActive)activateGarden(raw.garden.id,true);
 renderGardens();track('garden_delete_undo',{count:gardenStore.gardens.length});
 toast(gardenName(raw.garden.state)+' is back','torii')}
document.getElementById('gardensBtn').onclick=()=>openGardens('menu');
document.getElementById('newGardenBtn').onclick=()=>{
 const id=createGarden(null,null,'new');if(!id)return;
 pendingDeleteId=null;closeSheets();pluck(784);buzz(12);
 toast(gardenName()+' is ready. Rename it from the sign.','sakura_sprout');
 hint('Tap ripe crop')};
document.getElementById('undoDeleteBtn').onclick=undoDeleteGarden;

async function ripeReminder(){if(!('Notification' in window)){
  toast('Notes unavailable here','droplet');return}
 const perm=await Notification.requestPermission();
 if(perm!=='granted'){toast('No note set','droplet');return}
 const next=S.cells.filter(c=>c.ripeAt&&c.stage!=='ripe').sort((a,b)=>a.ripeAt-b.ripeAt)[0];
 const at=next?next.ripeAt:Date.now()+3600e3;S.ripeNoteAt=at;save();
 const delay=Math.max(1000,Math.min(at-Date.now(),2147483647));
 setTimeout(async()=>{try{const reg=await navigator.serviceWorker.ready;
   reg.showNotification('Bloom',{body:'Some crops are ripe.',icon:'icon-192.png'})}
  catch(e){new Notification('Bloom',{body:'Some crops are ripe.'})}},delay);
 toast('Ripe note set','droplet')}
document.getElementById('notifyBtn').onclick=ripeReminder;
document.getElementById('tomorrowNotifyBtn').onclick=ripeReminder;
if(S.ripeNoteAt&&S.ripeNoteAt<Date.now()&&'Notification' in window&&Notification.permission==='granted'){
 S.ripeNoteAt=0;save();setTimeout(()=>toast('Welcome back','basket'),800)}
document.getElementById('giftBtn').onclick=()=>{track('share',{kind:'gift'});const k=S.currentSeed||'ichigo';
 document.getElementById('menuNote').textContent='';
 shareText(gardenName()+' gift','A free '+displayName(k)+' seed from '+gardenName(),shareLink('#gift='+k+'.'+nonce()+'.'+textToB64Url(gardenName())),'Gift link copied')};
document.getElementById('visitBtn').onclick=()=>{track('share',{kind:'visit'});
 document.getElementById('menuNote').textContent='';
 shareText('Visit '+gardenName(),'Come and see '+gardenName()+'.',visitLink(),'Visit link copied')};
let visitNonce=null;
document.getElementById('leavePollenBtn').onclick=()=>{
 shareText(gardenName()+' pollen','Pollen for '+gardenName(),shareLink('#pollen='+(visitNonce||'garden')+'.'+nonce()),'Pollen link copied')};
document.getElementById('returnGardenBtn').onclick=()=>{
 if(ownGardenBackup)S=ownGardenBackup;ownGardenBackup=null;visitMode=false;visitNonce=null;
 document.getElementById('visitBar').style.display='none';save();frameGarden(false);syncCurrentSeed();syncGardenNameUI();draw();
 toast(gardenName(),'torii')};

function handleHash(){const h=location.hash;const pull=crops=>crops.forEach(ensureCropAtlas);
 if(h.startsWith('#gift=')){const raw=h.slice(6),parts=raw.split('.');
   const k=parts[0],id=parts[1]||'legacy-'+k;
   let sender='';try{sender=parts[2]?sanitizeGardenName(b64UrlToText(parts[2])):''}catch(e){}
   S.giftSeen=S.giftSeen||[];S.giftSeeds=S.giftSeeds||{};
   if(CROPS[k]&&!S.giftSeen.includes(id)){S.giftSeen.push(id);S.giftSeeds[k]=(S.giftSeeds[k]||0)+1;
    armedSeed=k;ensureCropAtlas(k);setCurrentSeed(k);save();syncArmed();frameGarden(false);
    toast(sender?'Gift from '+sender+': '+CROPS[k].name:'Gift: '+CROPS[k].name,CROPS[k].sprite)}
   else if(CROPS[k])toast('Gift already planted','sakura_sprout');
   history.replaceState(null,'',location.pathname+location.search)}
 else if(h.startsWith('#visit=')||h.startsWith('#v=')){try{
   const d=decodeVisitSnapshot(h.startsWith('#v=')?h.slice(3):h.slice(7));
   if(d&&Array.isArray(d.cells)&&d.cells.length){
    ownGardenBackup=JSON.parse(JSON.stringify(S));visitMode=true;visitNonce=d.n||'garden';
    const snap=freshState();snap.coins=0;snap.cells=d.cells.map(a=>({col:a[0],row:a[1],crop:a[2],stage:a[3]||'empty',type:a[4]||'soil'}));
    snap.gardenName=sanitizeGardenName(d.name);snap.currentSeed='ichigo';S=snap;pull(S.cells.map(c=>c.crop).filter(Boolean));frameGarden(false);syncCurrentSeed();draw();
    document.getElementById('visitText').textContent='Visiting '+gardenName();
    document.getElementById('visitBar').style.display='block';
    document.title='Visiting '+gardenName()+' \u00b7 Bloom';
    syncGardenNameUI();document.title='Visiting '+gardenName()+' \u00b7 Bloom';
    toast('Visiting '+gardenName(),'lantern')}
  }catch(e){toast('Link failed','signpost')}}
 else if(h.startsWith('#pollen=')){S.pollenSeen=S.pollenSeen||[];
   if(!S.pollenSeen.includes(h)){S.pollenSeen.push(h);S.packets=(S.packets||0)+1;S.pollenFlowers=(S.pollenFlowers||0)+1;
    toast('+1','sakura_sprout','Seed packet');save()}
   else toast('Pollen already here','flowers');
   history.replaceState(null,'',location.pathname+location.search)}
 else if(h.startsWith('#backup=')||h.startsWith('#b=')){(async()=>{try{const d=await decodeBackupHash(h);
   if(d&&d.cells){const id=createGarden(d,gardenName(d),'backup-link');
    if(id)toast(gardenName()+' restored as a new garden','torii');
    else{S=normalizeState(d);pull(S.cells.map(c=>c.crop).filter(Boolean));visitMode=false;
     migrateAnimalFriends(true);save();frameGarden(false);syncGardenNameUI();
     toast(gardenName()+' restored','torii')}}}catch(e){toast('Link failed','signpost')}})()}}
handleHash();
{const mb=document.getElementById('marketNoteBtn');
 const paint=()=>{const on=localStorage.getItem('bloom-market-note')==='on';
  mb.textContent='Market note '+(on?'On':'Off');
  mb.setAttribute('aria-pressed',on?'true':'false')};
 paint();mb.onclick=async()=>{const on=localStorage.getItem('bloom-market-note')==='on';
  if(!on&&'Notification' in window&&Notification.permission==='default')await Notification.requestPermission();
  localStorage.setItem('bloom-market-note',on?'off':'on');paint();
  track('market_note',{on:!on})}}
syncMarket();
window.__bloom={realGrowMs,growLabel,clampRipeAt,PESTS,updatePests,clearPest,scarePest,animalPresent,showMarket,marketOffer,seedCost,sellPriceFor,priceLine,marketPremium,fmtMarketLeft,syncMarket,get state(){return S},sell,buyLand,plant,harvestCell,harvestsFor,harvestsLeft,isPerennial,migrateHarvests,regrowMs,CROPS,isUnlocked,milestoneMet,predecessors,unlockReason,habitatFactor,levelSeals,gardenTier,showLevel,nextPlantMilestone,canPlant,conditionMetFor,openSheet,closeSheets,tap,cellCentre,cellPoly,gridPoint,cellAt,signAt,gardenBounds,frontierPos,frontierCell,toScreen,toWorld,frameGarden,price,priceFor,bulkHarvest,bulkPlant,demandCap,draw,drawNow,ANIMALS,animalSpot,animalPosAt,animalObstacles,animalSignRects,inSignRect,resolveAnimalPos,animalAttraction,attractionForCrop,animalHintForCrop,animalMeterText,updateAnimalPresence,migrateAnimalFriends,drawAmbient,SPRITE_FACING,facingForVector,applyFacing,facingScaleX,boyVisit,updateBoy,get boy(){return boy},get layers(){return L},
 setArmed(k){armedSeed=k},sowTargets,thirstyTargets,jumpToNextThirsty,bulkWater,waterCell,clearPlot,undoClear,sowOtherEmpty,emptyByType,modeCounts,jumpToNextSowTarget,openSeedPickerForCell,bulkPlantPlan,safeBand,cellAt,get nameSignWorld(){return nameSignWorld},get buySignWorld(){return buySignWorld},get sowFocusKey(){return sowFocusKey},toast,actionToast,clearToast,get toastState(){return{busy:toastBusy,agg:toastAgg,text:document.getElementById('toast').textContent,shown:document.getElementById('toast').classList.contains('show')}},showPicker,hidePicker,openLand,clampCam,decorList,backdropParallax,get pixi(){return app},get pixiReady(){return pixiReady},get atlasLoaded(){return Object.keys(atlasLoaded).map(Number)},loadAtlas,neededTiers,canPlant,CROPS,conditionMet,conditionMetFor,COND_TEXT,COND_BONUS,glossOf,displayName,fmtWait,bulkPlantEstimate,tomorrowLines,realGrowMs,tomorrowPicture,postcard,gardenLevel,nextUnlock,nextLandType,renderSeedGrid,showPlant,phaseNow,seasonNow,syncCurrentSeed,milestoneFor,nextMilestone,bonusBreakdown,sellValue,showDiscovery,dawnBloom,morningFine,get horizon(){return horizonY},get boy(){return boy},boyVisit,groupOf,groupCounts,grownInGroup,PLANT_GROUPS,setMusic,get frameEMA(){return frameEMA},get ambientDecor(){return ambientDecor.length},get musicOn(){return musicOn},get musicStarted(){return musicStarted},get homeCam(){return homeCam},currentRequest,requestReady,setBoyMode,syncModeUI,modeCounts,suggestedMode,waterCell,get boyMode(){return boyMode},showRequest,showTomorrow,frontierOptions,handleHash,gardenName,sanitizeGardenName,cleanGardenNameInput,openGardenName,saveGardenName,syncGardenNameUI,nameSignPos,nameSignAt,visitSnapshot,encodeVisitSnapshot,encodeVisitSnapshotV3,decodeVisitSnapshot,visitLink,encodeBackupHash,decodeBackupHash,saveEnvelope,parseSaveText,validateSaveState,previewSaveText,previewSaveFile,replaceWithPendingLoad,undoLoad,openLoadSheet,get pendingLoad(){return pendingLoad},get gardens(){return gardenStore.gardens},
 get activeGardenId(){return activeGardenId},MAX_GARDENS,createGarden,duplicateGarden,
 deleteGarden,undoDeleteGarden,switchGarden,openGardens,renderGardens,loadAsNewGarden,loadQrCode,get postcardState(){return postcardState},get festival(){return festival},get visitMode(){return visitMode},reset(){const keepName=gardenName();S=freshState();S.gardenName=keepName;armedSeed=null;pickerExpanded=false;save();frameGarden(false);syncCurrentSeed();syncGardenNameUI();syncArmed();hint('Tap ripe crop');draw()}};
if(location.search.includes('test=1')){
 const out=[];const ok=(n,c)=>out.push((c?'PASS':'FAIL')+' '+n);
 S=freshState();save();frameGarden(false);draw();
 ok('start 60 coins 3 ready',S.coins===60&&readyCount()===3);
 const fp0=frontierPos(),poly=cellPoly(3,1);
 ok('frontier iso diamond front',Math.abs((poly[1][0]-poly[0][0])-48)<.01&&Math.abs((poly[1][1]-poly[0][1])-24)<.01&&Math.abs((poly[3][0]-poly[0][0])+48)<.01&&fp0[1]>500);
 setBoyMode('water',true);const s0=toScreen(...cellCentre(S.cells[0]));tap(s0[0],s0[1]);
 ok('tap ripe shows plant sheet',document.getElementById('plantSheet').classList.contains('open')&&
  document.getElementById('plantName').textContent.includes('Ichigo'));
 document.getElementById('plantActionBtn').click();
 ok('sell ripe from plant sheet',S.coins>60&&S.cells[0].stage==='young'&&S.cells[0].harvestsLeft===4&&chain.n===1);
 ok('sell ripe direct chain',sell(S.cells[1],0,0)&&chain.n===2);
 const sf=toScreen(fp0[0],fp0[1]+40);tap(sf[0],sf[1]);
 ok('sign opens land sheet',document.getElementById('landSheet').classList.contains('open'));
 const before=S.cells.length,coinsBefore=S.coins;
 ok('buy land front cell',buyLand()&&S.cells.length===before+1&&S.cells[S.cells.length-1].col===2&&S.cells[S.cells.length-1].row===3&&price()===55);
 armedSeed='ichigo';const empty=S.cells.find(c=>c.stage==='empty');
 ok('drag-paint plant armed',plant(empty,'ichigo',true)&&empty.stage==='sprout');
 ok('goal/order chips',document.getElementById('goal').textContent.includes('Sell')&&document.getElementById('orderChip').textContent.includes('AIKO'));
 openSheet('beeSheet');ok('bee sheet',document.getElementById('beeSheet').classList.contains('open'));closeSheets();
 dailyBloom(0);ok('daily cascade blooms',dailyState.filter(Boolean).length>=1);
 const camx=S.cam.x;S.cam.x+=120;draw();ok('pan moves camera',S.cam.x!==camx);frameGarden(false);draw();
 ['todaySheet','basketSheet','menuSheet'].forEach(id=>{openSheet(id);
  ok('sheet '+id,document.getElementById(id).classList.contains('open'))});closeSheets();
 const saved=JSON.parse(localStorage.getItem('bloom-v2'));
 ok('save persisted v2',saved&&saved.cells.length===S.cells.length);
 const pre=document.createElement('pre');pre.id='test-results';
 pre.textContent=out.join('\n')+'\n'+out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' PASS';
 document.body.appendChild(pre);document.title='TESTS '+out.filter(x=>x.startsWith('PASS')).length+'/'+out.length;
 S=freshState();save();frameGarden(false);draw();
}
