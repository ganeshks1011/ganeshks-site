import test from 'node:test'; import assert from 'node:assert';
import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
import {loadGame,scriptOrder} from './harness.mjs';
const root=path.join(import.meta.dirname,'..');
test('syntax + script order + version tag',()=>{
  const files=scriptOrder();
  assert.deepEqual(files,fs.readdirSync(path.join(root,'src')).sort().map(f=>'src/'+f));
  for(const f of files) execFileSync('node',['--check',path.join(root,f)]);
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const versions=new Set([...html.matchAll(/s20\d{6}-\d+/g)].map(m=>m[0]));
  assert.equal(versions.size,1);
});
test('maps and themes validate',()=>{
  const {hooks}=loadGame();
  const all=hooks.validateAllMaps();
  for(const r of all) assert.equal(r.ok,true,JSON.stringify(r));
});
test('direction matrix 40 rows + multi-exit alternation per map',()=>{
  const {hooks}=loadGame();
  const exempt=[];
  for(const m of hooks.registry){const id=m.id;
    hooks.loadMapById(id);
    const rows=hooks.directionMatrix();
    assert.equal(rows.rows.length,40,id); assert.equal(rows.ok,true,id);
    // Same-side repeat swipe/key alternates between that side's
    // exits and wraps (A/B/A for two exits); chip follows the pick.
    const alt=hooks.alternateMatrix();
    assert.equal(alt.ok,true,id);
    if(!alt.cases.length){exempt.push(id);continue;}
    const bySideForm={};
    for(const c of alt.cases){
      const tag=`${id} ${alt.junction} ${c.side}/${c.form}`;
      bySideForm[c.side+'/'+c.form]=c;
      if(c.form==='opposite-reset'){
        assert.notEqual(c.picks[1],c.picks[0],tag+' alternates');
        assert.equal(c.picks[3],c.picks[0],tag+' opposite resets cycle');
        continue;
      }
      assert.equal(c.picks.length,c.count+1,tag);
      assert.equal(new Set(c.picks.slice(0,c.count)).size,c.count,
        tag+' every exit reachable: '+c.picks);
      assert.equal(c.picks[c.count],c.picks[0],tag+' wraps to first');
      assert.notEqual(c.picks[1],c.picks[0],tag+' second swipe alternates');
      if(c.streets[1]!==c.streets[0])
        assert.notEqual(c.chips[1],c.chips[0],tag+' chip target changes');
      assert.equal(c.chips[c.count],c.chips[0],tag+' chip wraps');
    }
    for(const side of ['left','right','straight']){
      const swipe=bySideForm[side+'/swipe'];
      if(!swipe)continue;
      assert.deepEqual(bySideForm[side+'/key'].picks,swipe.picks,
        `${id} ${side} keyboard parity`);
      if(bySideForm[side+'/qe'])
        assert.deepEqual(bySideForm[side+'/qe'].picks,swipe.picks,
          `${id} ${side} Q/E parity`);
    }
  }
  // Every city must exercise alternation on a real junction
  // (NYC's grid qualifies via a two-exit straight fork).
  assert.deepEqual(exempt,[]);
});
test('sim deterministic + save isolation',()=>{
  const {hooks,store}=loadGame();
  const before=JSON.stringify([...store]);
  const a=hooks.simulate({level:1,runs:3,seed:42,driver:'autoplay'});
  const b=hooks.simulate({level:1,runs:3,seed:42,driver:'autoplay'});
  const strip=o=>JSON.stringify(o,(k,v)=>/model/i.test(k)?undefined:v);
  assert.equal(strip(a),strip(b));
  hooks.simulate({level:1,runs:2,seed:7,driver:'straight'});
  assert.equal(JSON.stringify([...store]),before,'sim must not write save');
});
test('default city by location: timezone, nearest, geolocation mock',()=>{
  const {hooks,store}=loadGame();
  assert.equal(hooks.defaultCityForTimezone('America/Los_Angeles','en-US'),'seattle-downtown');
  assert.equal(hooks.defaultCityForTimezone('America/Toronto','en-CA'),'toronto-downtown');
  assert.equal(hooks.defaultCityForTimezone('Asia/Kolkata','en-IN'),'mumbai-fort');
  assert.equal(hooks.defaultCityForTimezone('Europe/London','en-GB'),'london-mayfair');
  assert.equal(hooks.defaultCityForTimezone('America/New_York','en-US'),'nyc-midtown');
  assert.equal(hooks.defaultCityForTimezone('Asia/Tokyo','ja-JP'),'tokyo-ginza');
  assert.equal(hooks.defaultCityForTimezone('Europe/Paris','fr-FR'),'paris-marais');
  assert.equal(hooks.defaultCityForTimezone('Australia/Sydney','en-AU'),'sydney-cbd');
  assert.equal(hooks.defaultCityForTimezone('Asia/Dubai','ar-AE'),'dubai-business-bay');
  assert.equal(hooks.defaultCityForTimezone('America/Phoenix','en-US'),'las-vegas-strip');
  assert.equal(hooks.defaultCityForTimezone('Pacific/Auckland','en-GB'),'london-mayfair');
  // nearest by haversine, incl. Pondicherry vs Chennai (~150km apart)
  assert.equal(hooks.nearestCityId(11.934,79.83),'pondicherry-white-town');
  assert.equal(hooks.nearestCityId(13.08,80.27),'chennai-anna-salai');
  assert.equal(hooks.nearestCityId(47.61,-122.33),'seattle-downtown');
  // geolocation only via injected mock; success stores explicit choice
  const geo={getCurrentPosition:(ok)=>ok({coords:{latitude:11.94,longitude:79.81}})};
  assert.equal(hooks.requestNearMe(geo),true);
  assert.equal(hooks.mapId,'pondicherry-white-town');
  assert.equal(store.get('slipline-city'),'pondicherry-white-town');
  assert.equal(hooks.cityWhy,'Near you');
  // denial falls back silently, city unchanged
  const deny={getCurrentPosition:(ok,err)=>err({code:1})};
  hooks.requestNearMe(deny);
  assert.equal(hooks.mapId,'pondicherry-white-town');
  // explicit pill pick clears the why label and saves
  hooks.setCity('seattle-downtown');
  assert.equal(hooks.cityWhy,'');
  assert.equal(store.get('slipline-city'),'seattle-downtown');
});

test('menu teaching, progress/daily, share slip',()=>{
  const {hooks,elements}=loadGame();
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  for(const id of ['menuGoal','menuHow','startSub','dailyLine','shareBtn'])
    assert.ok(html.includes('id="'+id+'"'),id);
  assert.match(html,/Lose the police\. Reach the/);
  assert.match(html,/Swipe .* at junctions to turn/);
  hooks.renderMenuMeta();
  assert.match(elements.get('startSub').textContent,/Chase L1\/20/);
  assert.match(elements.get('dailyLine').textContent,/Daily SLP-\d{8}-/);
  assert.match(elements.get('dailyLine').textContent,/streak 0 days/);
  assert.match(elements.get('dailyLine').textContent,/Ghost:/);
  const txt=hooks.shareSlipText({escaped:true,level:3,rating:'A',score:1234,
    time:83,challenge:'SLP-20270101-SEATTLE-L3',
    mapId:'seattle-downtown',mapName:'Seattle'});
  assert.match(txt,/Escaped Seattle L3 · grade A · 1234 pts · 1:23/);
  assert.match(txt,/Challenge SLP-20270101-SEATTLE-L3/);
  assert.match(txt,/ganeshks\.com\/games\/slipline\/\?map=seattle-downtown&level=3/);
  assert.equal(hooks.nextDailyStreak(null,'2027-01-01','2026-12-31'),1);
  assert.equal(hooks.nextDailyStreak({last:'2026-12-31',streak:2},'2027-01-01','2026-12-31'),3);
  assert.equal(hooks.nextDailyStreak({last:'2027-01-01',streak:3},'2027-01-01','2026-12-31'),3);
  assert.equal(hooks.nextDailyStreak({last:'2026-12-20',streak:9},'2027-01-01','2026-12-31'),1);
});

test('one threat meter + marker teaching + perf instrument',()=>{
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.ok(!html.includes('statusFill'),'no status fill meter');
  assert.ok(!html.includes('heatDots'),'no heat dot meter');
  assert.ok(html.includes('bustedFill'),'catch bar is the one meter');
  assert.match(html,/amber = being seen/);
  assert.match(html,/P garage hides you/);
  const render=fs.readFileSync(path.join(root,'src/07-render.js'),'utf8');
  assert.ok(!render.includes('catch arc around the player'));
  assert.ok(!render.includes('_eyeMeters'));
  for(const label of ['EXIT LOCKED','ROADBLOCK','last known','GARAGE'])
    assert.ok(render.includes(label),label);
  assert.ok(!render.includes('setLineDash([3,8])'),'cone edge never dashed');
  assert.ok(render.includes('ce.chase?4:3.6'),'cone outline >=3px solid');
  assert.ok(!render.includes('swept silhouette: grounds'),'no facade wedges');
  assert.ok(render.includes('1500/extent'),'canvas budget cap');
  const sim=fs.readFileSync(path.join(root,'src/06-sim-levels.js'),'utf8');
  assert.ok(sim.includes('G.threatState'),'one threat state surface');
  assert.ok(sim.includes('DRAINING'),'searching meter copy');
  const {hooks}=loadGame();
  assert.ok(hooks.perf&&hooks.perf.bake,'perf instrument exposed');
  assert.ok('freedMB' in hooks.perf.bake,'freeing instrument');
  assert.equal(typeof hooks.perf.fps,'object'); // null until frames run
});

test('city parity overrides reference real cities and levers',()=>{
  const {hooks,sandbox}=loadGame();
  const ids=new Set(hooks.registry.map(r=>r.id));
  const levers=new Set(['bustRateMult','bustDrainMult','singleCopFillCap',
    'chaseBonus','detectMult','losBreakBonus','exitUnlockSec',
    'encounterDist','coneRange','turnSpeed','pressureNorm',
    'pursuerCap','avenueSpeedMult']);
  for(const [id,levels] of Object.entries(sandbox.CITY_TUNING)){
    assert.ok(ids.has(id),id);
    assert.equal(levels.length,5,id);
    for(const t of levels)if(t)for(const k of Object.keys(t))
      assert.ok(levers.has(k),id+' '+k);
  }
});
