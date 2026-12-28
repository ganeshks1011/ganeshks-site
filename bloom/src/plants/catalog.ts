// Plant catalogue: data + pure naming/grouping rules. No game state,
// DOM, Pixi, storage or clock. Every plant has a unique sprite.
import type { Cell, CellType, CropDef, PlantCondition, PlantFamily } from "../types";

const CROPS: Record<string, CropDef> = {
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
type ExtraCrop = [key: string, name: string, family: PlantFamily, form: string, colour: number, needs: string, cond: PlantCondition];
const EXTRA_CROPS: ExtraCrop[] = [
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
const FORM_SPRITE: Record<string, string> = {canopy:'sakura_tree',petals5:'flowers',petals12:'kosumosu',disc:'kosumosu',trumpet:'flowers_purple',
 cluster:'flowers',spider:'flowers',cup:'flowers_purple',blade:'rice',pad:'lotus',spike:'rice',leaf:'bush',
 root:'bush',vine:'bush',mound:'bush',bulb:'flowers',fruitoval:'kabocha',fruitround:'ichigo',pod:'edamame',
 fan:'momiji',conifer:'bamboo',cascade:'flowers_purple'};
export const COND_TEXT: Record<PlantCondition, string> = {pollinator:'Likes diverse flower neighbours',season:'Loves its season',shade:'Likes shade beside tall plants',
 moist:'Likes moist soil beside water',sun:'Likes open sun, no tall neighbour',spacing:'Likes space, no same crop beside',
 nitrogen:'Feeds or follows nitrogen-rich soil',companion:'Likes a different-family neighbour',rotation:'Likes a different crop before it',
 soilchem:'Colour shifts with soil chemistry'};
EXTRA_CROPS.forEach((e,i)=>{
 const unlock=Math.min(98,10+Math.floor(i*88/EXTRA_CROPS.length));
 const cost=8+Math.floor(unlock*.75),grow=(35+unlock*2.2)*1000;
 CROPS[e[0]]={name:e[1],cost,sell:Math.round(cost*2.45),sprite:FORM_SPRITE[e[3]]||'flowers',tint:e[4],
  time:grow<70000?'today':grow<140000?'tomorrow':grow<200000?'2 days':'3 days',grow,unlock,
  family:e[2],form:e[3],colour:e[4],extra:1,needs:(e[5]||undefined) as CellType|undefined,cond:e[6],
  science:e[1]+': '+COND_TEXT[e[6]]+'.',
  dayFlower:e[2]==='flower'?1:undefined,tall:e[2]==='tree'?1:undefined,
  nitrogen:e[2]==='legume'?1:undefined,shade:e[6]==='shade'?1:undefined};
});
// Base crops get conditions too.
Object.entries(CROPS).forEach(([k,c],i)=>{if(!c.cond)c.cond=(['pollinator','moist','shade','sun','spacing','nitrogen','season' ,'companion'] as PlantCondition[])[i%8];
 if(!c.science)c.science=c.name+': '+COND_TEXT[c.cond]+'.';if(!c.form)c.form=c.family==='tree'?'canopy':c.family==='flower'?'petals5':'leaf';
 if(!c.colour)c.colour=c.tint||0xf4b8c9});
// Every plant has its own generated sprite (plant_<key> in atlas); no shared form/tint art.
Object.keys(CROPS).forEach(k=>{if(!CROPS[k].special){CROPS[k].sprite='plant_'+k;delete CROPS[k].tint}});

// Companion Hearts pairs (PR-180): friendly neighbours, symmetric by
// construction and validated below. Early pairs use starter plants so
// the first garden can discover hearts by sight.
export const COMPANION_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["ichigo", "ajisai"], ["ichigo", "kosumosu"], ["kabocha", "edamame"],
  ["kabocha", "ingen"], ["negi", "ninjin"], ["nira", "tomato_jp"],
  ["endou", "ninjin"], ["aojiso", "tomato_jp"], ["shiso", "nasu"],
  ["himawari", "kyuri"], ["mitsuba", "ninjin"], ["lotus", "suiren"],
  ["ashi", "gama"], ["rice", "kuwai"], ["sakura_pink", "tsutsuji"],
  ["mikan", "yuzu"],
];
COMPANION_PAIRS.forEach(([a, b]) => {
  (CROPS[a].companions = CROPS[a].companions || []).push(b);
  (CROPS[b].companions = CROPS[b].companions || []).push(a);
});
// Multi-harvest perennials: berries, fruit trees, herbs and trees regrow
// 3-5 times, then rest until replanted. Annuals harvest once.
// Economy: seed x2, per-harvest sell x0.7, regrow 40-60% of first grow.
export function harvestsFor(k: string): number{const c=CROPS[k];if(!c||c.special)return 1;
 if(k==='ichigo'||k==='golden_ichigo')return 5;
 if(c.family==='fruit')return 4;
 if(c.family==='herb')return 3;
 if(c.family==='tree')return k==='bamboo_crop'?5:4;
 return 1}
Object.keys(CROPS).forEach(k=>{const c=CROPS[k],h=harvestsFor(k);c.harvests=h;
 if(h>1){c.perennial=1;c.regrowFrac=(c.family==='herb'?.45:c.family==='tree'?.6:(k==='ichigo'||k==='golden_ichigo')?.4:.5);
  c.cost=Math.round(c.cost*2);c.sell=Math.round(c.sell*.7)}});
export function isPerennial(k: string): boolean{return !!(CROPS[k]&&(CROPS[k].harvests||1)>1)}
export function harvestsLeft(cell: Pick<Cell, "crop" | "harvestsLeft">): number{if(!cell.crop||!isPerennial(cell.crop))return cell.crop?1:0;
 const total=CROPS[cell.crop].harvests||1;
 if(cell.harvestsLeft==null||!Number.isFinite(cell.harvestsLeft))return total;
 return Math.max(0,Math.min(total,Math.floor(cell.harvestsLeft)))}
const GLOSS: Record<string, string> = {wildflower:'Meadow flower',ichigo:'Strawberry',ajisai:'Hydrangea',kabocha:'Squash',edamame:'Soybeans',shiso:'Perilla',kosumosu:'Cosmos',lotus:'Lotus flower',mikan:'Mandarin',rice:'Rice grain',yuzu:'Citrus',kaki:'Persimmon',tsubaki:'Camellia',momiji:'Maple',tea:'Tea bush',moonflower:'White cosmos',bamboo_crop:'Bamboo grove',sakura_crop:'Cherry blossom',pine:'Pine tree',fuji:'Wisteria',golden_ichigo:'Golden strawberry',ume:'Plum blossom',rainbow_ajisai:'Rainbow hydrangea',sakura_ajisai:'Cherry hydrangea',sakura_pink:'Cherry blossom',hanamizuki:'Dogwood',fujibakama:'Thoroughwort',higanbana:'Spider lily',tulip_jp:'Tulip flower',mizuna:'Mustard greens',komatsuna:'Mustard spinach',satsumaimo:'Sweet potato',wasabi:'Japanese horseradish',mitsuba:'Japanese parsley',aojiso:'Green perilla',akajiso:'Red perilla',sudachi:'Citrus',kabosu:'Citrus',amanatsu:'Summer citrus',ginkgo:'Maidenhair tree',makomo:'Wild rice',wisteria_white:'White wisteria'};
export function glossOf(k: string): string{const c=CROPS[k];if(GLOSS[k])return GLOSS[k];
 const parts=c.name.split(' ');return parts.length>1?parts.slice(1).join(' '):c.name}
export function displayName(k: string): string{const c=CROPS[k],g=glossOf(k);
 if(g.toLowerCase()===c.name.toLowerCase())return c.name;
 // Compound catalogue names already carry the gloss ("Tsutsuji Azalea"):
 // split it out so the player reads "Tsutsuji · Azalea" exactly once.
 const suffix=' '+g;
 const head=c.name.toLowerCase().endsWith(suffix.toLowerCase())
  ?c.name.slice(0,-suffix.length):c.name;
 return head+' \u00b7 '+g}
export const COND_BONUS: Record<PlantCondition, string> = {pollinator:'beside 2+ different neighbours',season:'in its season',shade:'beside a tall plant',
 moist:'beside water',sun:'in open sun',spacing:'with space around it',nitrogen:'beside beans, in rich soil',
 companion:'beside a different family',rotation:'where a different crop grew',soilchem:'soil shifts its colour'};
export const COND_SHORT: Record<PlantCondition, string> = {pollinator:'Likes variety',season:'Likes its season',shade:'Likes shade',
 moist:'Likes moist soil',sun:'Likes open sun',spacing:'Likes space',nitrogen:'Likes rich soil',
 companion:'Likes companions',rotation:'Likes new soil',soilchem:'Soil shifts colour'};
export function cardName(k: string): [string, string]{const c=CROPS[k],g=glossOf(k);
 if(!c.name.toLowerCase().includes(g.toLowerCase()))return[c.name,g];
 const parts=c.name.split(' ');return parts.length>1?[parts[0],parts.slice(1).join(' ')]:[c.name,'']}
export const COND_FILTER: Record<PlantCondition, string> = {pollinator:'Bees',season:'Season',shade:'Shade',moist:'Moist',sun:'Sun',
 spacing:'Space',nitrogen:'Rich soil',companion:'Companions',rotation:'New soil',soilchem:'Soil colour'};
export function needsText(c: CropDef): string{return c.needs==='pond'?'Needs pond':c.needs==='paddy'?'Needs rice paddy':
 c.needs==='irrigation'?'Needs channel nearby':''}
/** One short word on the seed-card badge pill, beside its glyph, so
 *  the badge decodes itself at card size (reviewer b20261228-3 P1:
 *  twin corner glyphs were illegible). Needs win over condition:
 *  where it can grow matters before where it grows faster. */
export const COND_BADGE_WORD: Record<PlantCondition, string> = {pollinator:'bees',season:'season',shade:'shade',
 moist:'moist',sun:'sun',spacing:'space',nitrogen:'rich',companion:'pair',rotation:'new soil',soilchem:'colour'};
export function badgeWordFor(c: CropDef): string{
 return c.needs==='pond'?'pond':c.needs==='paddy'?'paddy':
  c.needs==='irrigation'?'channel':COND_BADGE_WORD[c.cond as PlantCondition]}
/** How each soft condition may be described to the player (PR-023):
 *  `science` lines may state the real mechanism, `game-rule` lines
 *  must stay a plain preference, never a causal science claim. */
export const COND_CLAIM: Record<PlantCondition, "science" | "game-rule"> = {
  pollinator: "science", season: "science", shade: "science",
  moist: "science", sun: "science", spacing: "science",
  nitrogen: "science", companion: "game-rule", rotation: "science",
  soilchem: "science",
};
/** Lowercase search haystack for one plant (PR-026): Japanese name,
 *  gloss, family/group, condition and habitat words, plus any
 *  favourite-animal names the caller supplies. Pure; the tray owns
 *  matching and ranking. */
export function plantSearchText(key: string, animalNames: readonly string[] = []): string {
  const c = CROPS[key];
  if (!c) return "";
  return [key, c.name, glossOf(key), displayName(key), c.family,
    groupLabel(groupOf(key)), c.cond ? COND_TEXT[c.cond] : "",
    c.cond ? COND_SHORT[c.cond] : "", c.cond ? COND_FILTER[c.cond] : "",
    needsText(c), c.needs || "", ...animalNames]
    .join(" ").toLowerCase();
}

export { CROPS };
export const PLANT_GROUPS = [["flower", "Flowers"], ["veg", "Vegetables"], ["fruit", "Fruits"], ["herb", "Herbs"], ["tree", "Trees"], ["water", "Water"]] as const;
export type PlantGroup = typeof PLANT_GROUPS[number][0];
export function groupOf(key: string): PlantGroup {
  const family = CROPS[key].family;
  return family === "legume" ? "veg" : family === "grain" ? "water" : family;
}
export function groupLabel(group: string): string {
  return PLANT_GROUPS.find(([g]) => g === group)?.[1] || group;
}
export function cropKeysForSheet(): string[] {
  return Object.keys(CROPS).filter((k) => !CROPS[k].special)
    .sort((a, b) => CROPS[a].unlock - CROPS[b].unlock || CROPS[a].cost - CROPS[b].cost);
}
export function groupCounts(): Record<PlantGroup, number> {
  const out = Object.fromEntries(PLANT_GROUPS.map(([g]) => [g, 0])) as Record<PlantGroup, number>;
  cropKeysForSheet().forEach((k) => out[groupOf(k)]++);
  return out;
}

// Catalogue invariants (PR-020/PR-021), checked by unit tests. Returns
// one error string per violation; an empty list means the catalogue
// is internally consistent. Sprite presence in the atlas is checked
// by tests, which may import the generated frame table.
// Tomato and okra are loanwords whose gloss equals the name
// (OD-021a allowlist); every other plant renders "Name · Gloss".
const GLOSS_EQUALS_NAME = new Set(["tomato_jp", "okra"]);
export function validateCatalogue(): string[] {
  const errors: string[] = [];
  const sprites = new Map<string, string>();
  const groups = new Set<string>(PLANT_GROUPS.map(([g]) => g));
  for (const [key, crop] of Object.entries(CROPS)) {
    const prior = sprites.get(crop.sprite);
    if (prior) errors.push(`${key}: sprite ${crop.sprite} shared with ${prior}`);
    sprites.set(crop.sprite, key);
    if (!groups.has(groupOf(key))) errors.push(`${key}: group ${groupOf(key)} unknown`);
    if (crop.needs && !["pond", "paddy", "irrigation"].includes(crop.needs)) {
      errors.push(`${key}: needs ${crop.needs} unknown`);
    }
    if (!crop.cond || !(crop.cond in COND_TEXT)) {
      errors.push(`${key}: condition ${crop.cond} unknown`);
    }
    if (!Number.isInteger(crop.cost) || crop.cost < 0) {
      errors.push(`${key}: cost ${crop.cost} not a non-negative integer`);
    }
    if (!Number.isInteger(crop.sell) || crop.sell < 0) {
      errors.push(`${key}: sell ${crop.sell} not a non-negative integer`);
    }
    if (!crop.special && crop.sell * harvestsFor(key) <= crop.cost) {
      errors.push(`${key}: lifetime sell does not exceed seed cost`);
    }
    if (!crop.name?.trim()) errors.push(`${key}: empty name`);
    if (!glossOf(key)) errors.push(`${key}: empty gloss`);
    if (!GLOSS_EQUALS_NAME.has(key)
      && glossOf(key).toLowerCase() === crop.name.toLowerCase()) {
      errors.push(`${key}: gloss equals name outside the allowlist`);
    }
    if (!Number.isInteger(crop.unlock) || crop.unlock < 0
      || crop.unlock > 100) {
      errors.push(`${key}: unlock ${crop.unlock} outside 0-100 plots`);
    }
    if (!crop.science?.trim()) errors.push(`${key}: empty science line`);
    if (crop.harvests !== harvestsFor(key)) {
      errors.push(`${key}: harvests field disagrees with harvestsFor`);
    }
    if (crop.cond && !(crop.cond in COND_CLAIM)) {
      errors.push(`${key}: condition ${crop.cond} has no claim class`);
    }
    if (!GLOSS_EQUALS_NAME.has(key) && !displayName(key).includes(" \u00b7 ")) {
      errors.push(`${key}: display name lacks Name \u00b7 Gloss separation`);
    }
    const harvests = harvestsFor(key);
    if (harvests !== 1 && (harvests < 3 || harvests > 5)) {
      errors.push(`${key}: harvests ${harvests} outside 1 or 3-5`);
    }
    if (harvests > 1 && !(crop.regrowFrac && crop.regrowFrac > 0 && crop.regrowFrac < 1)) {
      errors.push(`${key}: perennial without a regrow fraction`);
    }
  }
  for (const [key, crop] of Object.entries(CROPS)) {
    for (const mate of crop.companions || []) {
      if (mate === key) errors.push(`${key}: companion is itself`);
      if (!CROPS[mate]) errors.push(`${key}: companion ${mate} unknown`);
      else if (!CROPS[mate].companions?.includes(key)) {
        errors.push(`${key}: companion ${mate} not symmetric`);
      }
    }
  }
  for (const key of cropKeysForSheet()) {
    if (CROPS[key].special) errors.push(`${key}: special plant in seed sheet`);
  }
  return errors;
}
