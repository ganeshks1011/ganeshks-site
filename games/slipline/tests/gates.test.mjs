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
  for(const id of ['menuGoal','menuChips','heroCard','mapRow','dailyChip',
      'startBtn','citySheet','cityList','levelGrid','shareBtn'])
    assert.ok(html.includes('id="'+id+'"'),id);
  assert.match(html,/Lose the police\. Reach/);
  assert.match(html,/Swipe to turn/);
  hooks.renderMenuMeta();
  // dynamic Start, collapsed Map row, zero-state hidden
  assert.match(elements.get('startBtn').textContent,/^(Start|Continue) .+ L1$/);
  assert.match(elements.get('mapRowProg').textContent,/^L1$/);
  assert.equal(elements.get('startSub').textContent,'');
  assert.match(elements.get('dailyChip').textContent,/Daily/);
  assert.ok(!/streak 0/.test(elements.get('dailyChip').textContent),
    'zero streak hidden');
  const txt=hooks.shareSlipText({escaped:true,level:3,rating:'A',score:1234,
    time:83,challenge:'SLP-20270101-SEATTLE-L3',seed:424242,
    mapId:'seattle-downtown',mapName:'Seattle'});
  assert.match(txt,/Escaped Seattle L3 \u00b7 grade A \u00b7 1234 pts \u00b7 1:23/);
  assert.match(txt,/Challenge SLP-20270101-SEATTLE-L3/);
  assert.match(txt,/ganeshks\.com\/games\/slipline\/\?map=seattle-downtown&level=3&seed=424242/);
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
  assert.match(html,/Break sight/);
  assert.match(html,/Garage hides/);
  const render=fs.readFileSync(path.join(root,'src/07-render.js'),'utf8');
  assert.ok(!render.includes('catch arc around the player'));
  assert.ok(!render.includes('_eyeMeters'));
  assert.ok(render.includes('ROADBLOCK'),'roadblock marker label');
  // HUD subtraction: EXIT OPEN/LOCKED said once (HUD exit pill),
  // state word once (status pill); canvas keeps shape/colour only.
  for(const label of ['EXIT LOCKED','EXIT OPEN','last known','GARAGE',
      'displaySpeed','_badges'])
    assert.ok(!render.includes(label),'deleted readout: '+label);
  assert.ok(!html.includes('id="compass"'),'no compass');
  assert.ok(!html.includes('statusSub'),'no status subline echo');
  const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
  assert.ok(css.includes('#timePill{display:none}'),'no HUD clock');
  assert.ok(css.includes('#bustedLabel{display:none}'),
    'catch bar is meter-only, state word lives in status pill');
  // Round-02: chip persistent in threat states, exit bearing legible,
  // bar direction encoded + present while BEING SEEN, FAST pills gone.
  assert.ok(!css.includes('body.seen-on #queueChip.default{display:none}'),
    'next-street chip never suppressed while seen/searching');
  assert.ok(!css.includes('#queueBar.yield{opacity:0'),
    'queue pill steps up instead of vanishing');
  assert.ok(css.includes('#hud:has(#statusPill.beingseen) #bustedWrap'),
    'catch bar present while BEING SEEN');
  assert.ok(css.includes('#hud:has(#statusPill.searching) #bustedFill'),
    'draining bar encoded teal, rising orange/red');
  assert.ok(css.includes('#bustedBar{height:15px;'),'catch bar >=14px');
  assert.ok(!render.includes('txt=major?"FAST":"HIDES"'),
    'FAST/HIDES road pills deleted');
  assert.ok(render.includes('G.phase==="paused")&&!introZoom'),
    'off-screen markers draw in held frames too');
  assert.ok(!render.includes('noLabel:!!G.seenNow'),
    'EXIT edge label kept while seen');
  assert.ok(!render.includes('setLineDash([3,8])'),'cone edge never dashed');
  // Cone loop: bright edge only on carriageways, street-plane only,
  // no fill/outline redrawn over rooftops (eye marker excepted).
  assert.ok(render.includes('coneRoadEdgeRuns'),
    'cone edge clipped to carriageway runs');
  assert.ok(render.includes('CONE_EDGE_ROAD_DIST=14'),
    'cone edge road-distance gate');
  assert.ok(!render.includes('_coneEdges'),
    'no post-buildings cone outline pass');
  assert.ok(render.includes('G._coneEyes'),
    'eye marker is the only post-buildings cone element');
  assert.ok(render.includes('"59,150,255"'),
    'patrol cone saturated blue, readable at the junction');
  assert.ok(render.includes('entry*2.2'),
    'cone entry emphasis on the boundary edge');
  // Cone round 2 (review P1s): apex stubs + wider lateral band to the
  // facade, junction-gap bridging, demoted rim, faded run ends, crisp
  // clip edge, deeper patrol blue with a wider white core.
  assert.ok(render.includes('CONE_APEX_STUB=18'),
    'apex stubs trace cop to lateral edge');
  assert.ok(render.includes('CONE_EDGE_LATERAL_DIST=22'),
    'lateral edge spans kerb to kerb past the carriageway band');
  assert.ok(render.includes('CONE_EDGE_BRIDGE=9'),
    'junction-mouth gaps bridged between same-side runs');
  assert.ok(render.includes('lateral?edgeWidth:2+entry'),
    'rim runs demoted below lateral weight');
  assert.ok(render.includes('faded(edgeRgb,lateral?1:0.6)'),
    'rim runs at 60% alpha, laterals full');
  assert.ok(render.includes('rgba("+coneCol+",.45)'),
    'crisp faint clip edge on the street-plane boundary');
  assert.ok(render.includes('"74,178,255"'),
    'patrol edge deepened toward fill blue');
  assert.ok(render.includes('lateral?1.8+entry*0.8:0.8'),
    'white core share widened so it survives at 390px');
  assert.ok(!render.includes('swept silhouette: grounds'),'no facade wedges');
  assert.ok(render.includes('1500/extent'),'canvas budget cap');
  const sim=fs.readFileSync(path.join(root,'src/06-sim-levels.js'),'utf8');
  assert.ok(sim.includes('G.threatState'),'one threat state surface');
  assert.ok(sim.includes('DRAINING'),'searching meter copy');
  const {hooks}=loadGame();
  assert.ok(hooks.perf&&hooks.perf.bake,'perf instrument exposed');
  assert.ok('freedMB' in hooks.perf.bake,'freeing instrument');
  /* perf round-01: bake slices <50ms, canvas <=64MB honest total */
  assert.ok(render.includes('torBackdrop')&&
    render.includes('ponBackdrop'),'canvas counts every backdrop');
  assert.ok('domMB' in hooks.perf.bake.canvas&&
    'spritesMB' in hooks.perf.bake.canvas,'canvas counts dom+sprites');
  assert.ok(hooks.perf.bake.canvas.totalMB<=64,'canvas budget');
  assert.ok(render.includes('rebakeDeadline'),
    'composite rebake frame-time budget');
  /* blockers-perf: grain bands are one tile row each (108 fixed
     slivers redrew the same tile row ~5x); Seattle plate shrunk,
     composite cap raised with the freed canvas, no shadowBlur */
  assert.ok(render.includes("Math.ceil(h/tw)"),"grain band tile-row cap");
  assert.ok(render.includes("k=0.46"),"seattle plate shrunk");
  assert.ok(render.includes("<=3400000"),"composite cap raised");
  assert.ok(!render.includes("ctx.shadowBlur"),"no shadowBlur in frame");
  assert.ok(render.includes("function cachedGrad"),"gradient cache");
  const gfx=fs.readFileSync(path.join(root,'src/07b-graphics.js'),'utf8');
  assert.ok(gfx.includes('fabricNearMemo'),'nearest-street memo');
  /* perf round-02: one bake driver/metrics for detail + all 14
     backdrops; step and slice recorded separately, string labels */
  assert.ok(render.includes('function runBakeJob')&&
    render.includes('function bakeSnapshot'),'unified bake driver');
  for(const f of ['07c-toronto','07d-mumbai','07e-delhi',
      '07f-bengaluru','07g-chennai','07h-lasvegas','07i-london',
      '07j-newyork','07k-tokyo','07l-paris','07m-sydney',
      '07n-dubai','07o-pondicherry']){
    const src=fs.readFileSync(path.join(root,'src',f+'.js'),'utf8');
    assert.ok(src.includes('runBakeJob(job,'),f+' unified driver');
    assert.ok(src.includes('bake:bakeSnapshot('),f+' unified metrics');
    assert.ok(!src.includes('dt1>'),f+' no single-step maxSliceMs');
  }
  const detailBake=hooks.perf.bake.detail;
  for(const k of ['slices','steps','maxSliceMs','maxSliceLabel',
      'maxStepMs','maxStepLabel','sliceP95Ms','stepP95Ms'])
    assert.ok(k in detailBake,'detail bake metric '+k);
  assert.ok(detailBake.maxSliceLabel===null||
    typeof detailBake.maxSliceLabel==='string','slice label string');
  assert.ok(detailBake.maxStepLabel===null||
    typeof detailBake.maxStepLabel==='string','step label string');
  assert.ok('vectorFallbacks' in hooks.perf.composite&&
    'staleBlits' in hooks.perf.composite,'composite fallback count');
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

test('vehicle registry fleet complete, Seattle patrol SUV',()=>{
  const {hooks,sandbox}=loadGame();
  const v=hooks.vehicles.validate();
  assert.equal(v.ok,true,JSON.stringify(v.errors));
  for(const key of ['sedan','coupe','convertible','hatch','wagon','suv',
    'crossover','pickup','van','bus','truck','ambulance','fireTruck',
    'limousine','taxiSedan','taxiSuv','taxiVan','taxiWagon','blackCab',
    'supercar','autoRickshaw','policeSedan','policeHatch','policeSuv',
    'policeVan','policeSupercar','cabSedan','torontoCab','kaaliMumbai',
    'whiteCab','parisTaxi','sydneyTaxi','vegasCab','tokyoTaxi',
    'autoChennai','autoPondicherry'])
    assert.ok(v.models.includes(key),key);
  assert.equal(typeof sandbox.drawTyre,'function');
  const sedan=hooks.vehicles.model('sedan');
  const patrol=hooks.vehicles.model('policeSuv');
  assert.ok(patrol.len>sedan.len&&patrol.wid>sedan.wid,
    'patrol SUV footprint larger than sedan');
  assert.ok(hooks.vehicles.model('bus').heightM>
    hooks.vehicles.model('suv').heightM,'height in metres orders fleet');
  const seattle=sandbox.THEME_REGISTRY.find(t=>t.id==='seattle');
  assert.equal(seattle.police.model,'policeSuv');
  assert.equal(seattle.police.shape,'suv');
  assert.equal(seattle.player.model,'cabSedan');
  for(const key of sandbox.AMBIENT_MODELS)
    assert.ok(!key.startsWith('police')&&!key.startsWith('taxi'),key);
  for(const key of sandbox.PARKED_MODELS)
    assert.ok(v.models.includes(key),key);
  // Round-02 P1-1: patrol SUV glasshouse longer/wider/deeper than sedan
  assert.ok(patrol.cab[1]>sedan.cab[1]&&patrol.cab[2]>sedan.cab[2],
    'patrol SUV glasshouse larger than sedan');
  assert.ok(patrol.ws>sedan.ws&&patrol.rg>sedan.rg,
    'patrol SUV windshield/rear glass deeper than sedan');
  assert.ok(patrol.heightM>sedan.heightM&&patrol.cabH>sedan.cabH,
    'patrol SUV taller than sedan');
  // Round-02 P1-2/P1-3: every plaque capped inside its roof panel/body
  for(const key of ['policeSedan','policeHatch','policeSuv','policeVan',
    'policeSupercar','taxiSedan','taxiSuv','taxiVan','taxiWagon',
    'blackCab','cabSedan','torontoCab','kaaliMumbai','whiteCab',
    'parisTaxi','sydneyTaxi','vegasCab','tokyoTaxi']){
    const pd=hooks.vehicles.plaque(key,2.813);
    assert.ok(pd.wid<=pd.roofPanelW*0.87,
      key+' plaque width '+pd.wid+' within roof panel '+pd.roofPanelW);
    assert.ok(pd.wid<pd.bodyW,key+' plaque narrower than body');
    if(key!=='policeSupercar')
      assert.ok(pd.len<=pd.roofL*0.95,
        key+' plaque length '+pd.len+' within roof run '+pd.roofL);
  }
  // Round-02 P1-6: dusk beam stronger than day, player strongest
  assert.ok(hooks.vehicles.beamAlpha(0.24,false,false)>
    hooks.vehicles.beamAlpha(0,false,false),'dusk beam > day beam');
  assert.ok(hooks.vehicles.beamAlpha(0,false,false)>
    hooks.vehicles.beamAlpha(0,true,false),'player beam > ambient');
  // Darker world (headlights shine): palette drops a value step in
  // satPal, facades cap below cream, beam throws harder; police
  // lettering is measured into in-body boxes (carWord), never
  // centred outside the body edge where half the word was cut.
  assert.ok(hooks.vehicles.beamAlpha(0,false,false)>=0.44,
    'player beam strengthened for darker asphalt');
  assert.ok(hooks.vehicles.beamAlpha(0,false,true)>=0.38,
    'police beam strengthened for darker asphalt');
  const lum=hex=>{const n=parseInt(hex.slice(1),16);
    return 0.299*((n>>16)&255)+0.587*((n>>8)&255)+0.114*(n&255);};
  for(const theme of sandbox.THEME_REGISTRY){
    sandbox.currentTheme=theme;
    const sat=sandbox.satPal();
    assert.ok(lum(sat.asphalt)<lum(theme.sat.asphalt)*0.75,
      theme.id+' asphalt darker: '+sat.asphalt);
    assert.ok(lum(sat.sidewalk)<lum(theme.sat.sidewalk)*0.85,
      theme.id+' sidewalk darker: '+sat.sidewalk);
    assert.ok(sat.roofs.every((r,i)=>lum(r)<lum(theme.sat.roofs[i])),
      theme.id+' roofs darker');
    assert.ok(/^#[0-9a-f]{6}$/.test(sat.asphalt),
      theme.id+' satPal stays hex for desatHex/shadeHex');
    const fc=sandbox.facadeColour({family:'concrete',hash:0.5},0.52,-0.86);
    const rgb=fc.match(/\d+/g).map(Number);
    assert.ok(rgb.every(v=>v<=198),
      theme.id+' lit facade under cream cap: '+fc);
  }
  sandbox.currentTheme=sandbox.THEME_REGISTRY[0];
  const renderSrc2=fs.readFileSync(path.join(root,
    'src/07-render.js'),'utf8');
  assert.ok(renderSrc2.includes('function carWord('),
    'measured lettering helper exists');
  assert.ok(!/translate\([^)]*by0-Wd|by0\+bandH\+Wd/.test(renderSrc2),
    'no flank word centred outside the body edge');
  assert.ok((renderSrc2.match(/carWord\("POLICE"/g)||[]).length>=8,
    'flank/hood/roof POLICE words all measured');
  // Round-02 P1-7 + round-03 P1-B: spawn rejects the forward
  // corridor outright (ambientSpawn), whose reach covers both
  // corridor fade radii, so no car pops in solid in the lane
  assert.ok(sandbox.AMBIENT_SPAWN_MIN>=150,
    'ambient spawn offscreen beyond frame edge');
  assert.equal(sandbox.AMBIENT_FADE_PLAYER,undefined,'no near-player fade');
  assert.ok(sandbox.AMBIENT_RECYCLE_DIST>250,'recycle far offscreen only');
  assert.ok(sandbox.AMBIENT_COUNT>=8,'ambient density raised');
  // Realism round-01 (Ganesh: tyres protruding too much): every
  // registry model sits flush to ~1px proud of the flank at
  // gameplay scale, thinner section, wheel read via arch cutout.
  for(const key of hooks.vehicles.keys){
    const t=hooks.vehicles.tyre(key,2.813);
    const isAuto=key.startsWith('auto');
    assert.ok(t.proud>0.3&&t.proud<=(isAuto?1.6:1.1),
      key+' tyre proud '+t.proud+'px at gameplay scale');
    assert.ok(t.thick<=t.bodyW*0.20,
      key+' tyre section '+t.thick+'px vs body '+t.bodyW+'px');
    assert.ok(t.out<0,key+' tyre centre inset under body: '+t.out);
  }
  for(const key of ['supercar','policeSupercar','autoRickshaw',
    'autoChennai','autoPondicherry']){
    const t=hooks.vehicles.tyre(key,2.813);
    assert.equal(t.narrow,true,key+' narrow tyre pass');
    assert.ok(t.len<=8.6,key+' tyre length pulled back: '+t.len);
  }
  // Realism round-02 P1s: long vehicles wider with readable
  // arches, beam pool strength, no floating plate/bumper ticks
  // (detail painters undo cabin lean), soft contact shadow.
  for(const key of ['bus','truck','fireTruck','limousine']){
    const m=hooks.vehicles.model(key);
    assert.ok(m.wid>=1.08,key+' long body widened: '+m.wid);
    const t=hooks.vehicles.tyre(key,2.813);
    assert.ok(t.proud<=1.1,key+' still flush: '+t.proud);
  }
  assert.ok(hooks.vehicles.beamAlpha(0,false,false)>=0.36,
    'headlight pool/beam reads at dusk');
  const renderSrc=fs.readFileSync(path.join(root,
    'src/07-render.js'),'utf8');
  assert.ok(renderSrc.includes('longBody?1.22:0.95'),
    'long-vehicle arch depth raised');
  assert.ok(renderSrc.includes('Math.min(2,Wd*0.07'),
    'cast shadow offset capped ~2px, no slab');
  // Realism round-03 P1-1/3: elliptical shadow, inset footprint,
  // no white glass band / chrome outline
  assert.ok(renderSrc.includes('elliptical gradient contact shadow'),
    'shadow is elliptical, no flat rear edge');
  assert.ok(renderSrc.includes('footL=L*0.965,footW=Wd*0.93'),
    'footprint inset inside top silhouette');
  assert.ok(renderSrc.includes('rgba(4,8,15,.86)'),
    'side/rear face graded to contact-shadow value');
  assert.ok(!renderSrc.includes('rgba(168,205,240,.20)'),
    'no pale full windscreen fill');
  assert.ok(renderSrc.includes('broken header reflection'),
    'windscreen header reflection broken, not full-width white');
  assert.ok(renderSrc.includes('carWheelRects(m,L,Wd).forEach'),
    'contact shadow darkest at tyre patches');
  assert.ok((renderSrc.match(/translate\(-cabLean\[0\],-cabLean\[1\]\)/g)||[]).length>=3,
    'plates/bumper in body-top frame, no floating nose ticks');
  assert.ok(!renderSrc.includes('rgba(235,246,255,.20)'),
    'no hard white glass slash');
  const gfxSrc=fs.readFileSync(path.join(root,
    'src/07b-graphics.js'),'utf8');
  assert.ok(gfxSrc.includes('rgba(150,170,196,.16)'),
    'chrome beltline toned below paint highlight, not white outline');
  assert.ok(gfxSrc.includes('alpha:0.20'),
    'wet body reflection faint smear, separable from spray');
  // Round-03 P1-B: civil paint deck — distinct, value spread,
  // no mauve / police slate / taxi yellow
  const paints=sandbox.AMBIENT_PAINT;
  assert.ok(paints.length>=10,'ambient paint deck size');
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const dist=(a,b)=>Math.hypot(...rgb(a).map((v,i)=>v-rgb(b)[i]));
  assert.equal(new Set(paints.map(p=>p.body)).size,paints.length,
    'ambient paints distinct');
  const lums=paints.map(p=>{const [r,g,b]=rgb(p.body);
    return 0.2126*r+0.7152*g+0.0722*b;});
  assert.ok(Math.max(...lums)-Math.min(...lums)>70,
    'ambient paint value spread '+(Math.max(...lums)-Math.min(...lums)));
  for(const p of paints){
    assert.ok(dist(p.body,'#72628a')>55,p.body+' not mauve');
    assert.ok(dist(p.body,'#cbd8ea')>70,p.body+' not police slate');
    assert.ok(dist(p.body,'#16202f')>70,p.body+' not police navy');
    assert.ok(dist(p.body,'#f7c948')>70,p.body+' not taxi yellow');
    assert.notEqual(p.roof,p.body,p.body+' roof tint differs');
  }
  // Round-03 P1-B: forward corridor fades, junction holds,
  // opposing passes clear (player at origin heading +x, 37m/s)
  const who={x:0,y:0,heading:0,speed:37};
  const crossIn=sandbox.ambientBlocker(
    {x:45,y:2,heading:Math.PI/2,speed:8},who);
  assert.equal(crossIn.inCorridor,true,'crossing car in corridor');
  assert.equal(crossIn.fade,false,'crossing blocker never fades');
  assert.equal(crossIn.clearJunction,true,'crossing blocker clears junction');
  const sameLane=sandbox.ambientBlocker(
    {x:70,y:1,heading:0,speed:8},who);
  assert.equal(sameLane.fade,false,'same-lane car never fades');
  assert.equal(sameLane.pullOver,true,'same-lane car pulls to kerb');
  const junctionHold=sandbox.ambientBlocker(
    {x:60,y:-30,heading:Math.PI/2,speed:8},who);
  assert.equal(junctionHold.inCorridor,false,'holder outside corridor');
  assert.equal(junctionHold.hold,true,'junction approach yields');
  assert.equal(junctionHold.fade,false,'holder stays visible solid');
  const opposing=sandbox.ambientBlocker(
    {x:40,y:0,heading:Math.PI,speed:8},who);
  assert.equal(opposing.fade,false,'opposing traffic passes clear');
  assert.equal(opposing.hold,false,'opposing traffic never holds');
  const farCross=sandbox.ambientBlocker(
    {x:120,y:0,heading:Math.PI/2,speed:8},who);
  assert.equal(farCross.fade,false,'far crossing traffic stays visible');
});

test('seattle street furniture registry + placement + signal cycle',()=>{
  const {hooks}=loadGame();
  hooks.loadMapById('seattle-downtown');
  const v=hooks.streetFurniture.validate();
  assert.equal(v.ok,true,JSON.stringify(v.errors));
  for(const kind of hooks.streetFurniture.keys)
    assert.ok(v.counts[kind]>0,kind+' placed');
  // visual cycle: both axes reach green, never both green together
  for(let t=0;t<26;t+=0.5){
    const a=hooks.streetFurniture.signalState(13,0,t);
    const b=hooks.streetFurniture.signalState(13,1,t);
    assert.ok(!(a==='green'&&b==='green'),'axes conflict at '+t);
    assert.ok(!(a==='amber'&&b!=='red'),'amber overlap at '+t);
  }
  // Toronto template city: shared furniture, Ontario layer in 07c
  hooks.loadMapById('toronto-downtown');
  const tf=hooks.streetFurniture.validate();
  assert.equal(tf.ok,true,JSON.stringify(tf.errors));
  for(const kind of ['blade','oneWay','doNotEnter','stop',
    'turnOnly','parking','signal'])
    assert.ok(tf.counts[kind]>0,'Toronto '+kind+' placed');
});

test('seattle top-view LOD bands, curved shoreline, canvas budget',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('seattle-downtown');
  const tv=hooks.topview();
  // LOD bands in order, hierarchy: minor never ahead of major,
  // markings absent at city scale and full at gameplay
  assert.equal(tv.lod.city.band,'city');
  assert.equal(tv.lod.district.band,'district');
  assert.equal(tv.lod.street.band,'street');
  assert.equal(tv.lod.gameplay.band,'gameplay');
  for(const band of Object.values(tv.lod)){
    assert.ok(band.roadMinor<=band.roadMajor+1e-9,'minor ahead of major');
    assert.ok(band.detail>=0&&band.detail<=1);
  }
  assert.equal(tv.lod.city.markings,0);
  assert.equal(tv.lod.city.roadMinor,0);
  assert.equal(tv.lod.gameplay.markings,1);
  assert.equal(tv.lod.gameplay.detail,1);
  assert.equal(tv.lod.gameplay.backdrop,0);
  // alphas continuous in scale: no pop step anywhere in the dive
  let prev=sandbox.topviewLod(0.15);
  for(let sc=0.16;sc<=2.82;sc+=0.01){
    const cur=sandbox.topviewLod(sc);
    for(const k of ['backdrop','detail','roadMajor','roadMinor',
        'roadWidth','streetLayer','topLayer','markings','shoreDetail'])
      assert.ok(Math.abs(cur[k]-prev[k])<0.08,
        k+' pops at sc '+sc.toFixed(2));
    prev=cur;
  }
  // shoreline curves (not a straight diagonal) and stays west of
  // every Alaskan Way node so piers/road anchoring holds
  assert.ok(tv.shoreCurvatureM>8,'shore curvature '+tv.shoreCurvatureM);
  assert.ok(tv.alaskanClearanceM>10,
    'Alaskan clearance '+tv.alaskanClearanceM);
  for(let i=1;i<tv.shore.length;i++)
    assert.ok(tv.shore[i].x<tv.shore[i-1].x+30,'shore sweeps west');
  // canvas budget: backdrop plate alone fits its share of 64MB
  assert.equal(tv.canvas.budgetMB,64);
  assert.ok(tv.estimatedBackdropMB<21,
    'backdrop MB '+tv.estimatedBackdropMB);
  assert.ok(tv.canvas.totalMB<=64,'resident MB '+tv.canvas.totalMB);
});

test('seattle building archetypes registry + assignment',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('seattle-downtown');
  const v=hooks.buildings.validate();
  assert.equal(v.ok,true,JSON.stringify(v.errors));
  for(const id of ['retail','podium','parking','pioneer','condo',
    'hotel','theatre','construction','service','generic']){
    assert.ok(hooks.buildings.keys.includes(id),id);
    assert.ok(v.counts[id]>0,id+' assigned in Seattle: '+v.counts[id]);
  }
  assert.ok(v.maxProtrudePx<=20,'protrusion within composite pad');
  // semantic gates: culture POI -> theatre, never without one;
  // Pioneer district + low brick form -> pioneer reachable;
  // assignment deterministic for identical inputs
  const probe={seattle:true,levels:4,area:1600,district:'downtown',
    poiKind:'culture',poiDist:20,seed:0.5};
  assert.equal(hooks.buildings.assign(probe),'theatre');
  assert.notEqual(hooks.buildings.assign({...probe,poiKind:'food'}),
    'theatre');
  assert.equal(hooks.buildings.assign(probe),
    hooks.buildings.assign(probe));
  let pioneerSeen=false;
  for(let seed=0;seed<1;seed+=0.05)
    if(hooks.buildings.assign({seattle:true,levels:4,area:1200,
      district:'pioneer',poiKind:null,poiDist:999,seed})==='pioneer')
      pioneerSeen=true;
  assert.ok(pioneerSeen,'pioneer reachable in Pioneer district');
  // form gates: a tower never becomes retail/parking/theatre
  for(let seed=0;seed<1;seed+=0.1){
    const id=hooks.buildings.assign({seattle:true,levels:40,
      area:2000,district:'downtown',poiKind:'culture',poiDist:10,
      seed});
    assert.ok(!['retail','parking','theatre','pioneer','service']
      .includes(id),'tower gate '+id);
  }
  // Toronto template city: bank/condo/brick archetypes assigned,
  // Pioneer (Seattle-only) never leaks; other cities stay generic
  hooks.loadMapById('toronto-downtown');
  const tv=hooks.buildings.validate();
  assert.equal(tv.ok,true,JSON.stringify(tv.errors));
  for(const id of ['bankTower','glassCondo','brickWarehouse'])
    assert.ok(tv.counts[id]>0,id+' assigned in Toronto');
  assert.equal(tv.counts.pioneer,0,'pioneer stays in Seattle');
  assert.equal(hooks.buildings.assign({seattle:false,levels:3,
    area:900,district:'pioneer',poiKind:'culture',poiDist:5,
    seed:0.5}),'generic');
  hooks.loadMapById('chennai-anna-salai');
  const cv=hooks.buildings.validate();
  assert.equal(cv.ok,true,JSON.stringify(cv.errors));
  for(const id of ['annaSalaiSlab','indoSaracenic',
    'triplicaneHouse'])
    assert.ok(cv.counts[id]>0,id+' assigned in Chennai');
  for(const id of hooks.buildings.keys)
    if(!['generic','annaSalaiSlab','indoSaracenic',
      'triplicaneHouse'].includes(id))
      assert.equal(cv.counts[id],0,'Chennai leak '+id);
  // registry data complete: every archetype declares features
  for(const a of sandbox.BUILDING_ARCHETYPES){
    assert.ok(a.features&&a.sample&&a.accents.length,a.id);
    assert.ok(a.levels[0]<=a.levels[1]&&a.area[0]<=a.area[1],a.id);
  }
});

test('toronto template city: intro, landmarks, streetcar, signs',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('toronto-downtown');
  const tor=hooks.toronto;
  assert.equal(tor.validate.ok,true,
    JSON.stringify(tor.validate.errors));
  assert.ok(tor.validate.trackEdges>=18,'streetcar track edges');
  assert.ok(tor.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.TOR.cn.h,553,'CN Tower true height');
  assert.ok(sandbox.TOR.rogers.x<sandbox.TOR.cn.x,
    'Rogers Centre west of CN Tower');
  const map=sandbox.MAP_REGISTRY.find(m=>m.id==='toronto-downtown');
  assert.equal(map.introZoom,true,'5s whole-city intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // iconic cars: orange/green generic taxi, white red/blue police
  const theme=sandbox.THEME_REGISTRY.find(t=>t.id==='toronto');
  assert.equal(theme.player.body,'#f97316');
  assert.equal(theme.player.roof,'#16a34a');
  assert.equal(theme.player.label,'','no taxi company logo text');
  assert.equal(theme.police.body,'#f4f6f8');
  assert.deepEqual(theme.police.lightBar,['#dc2626','#2563eb']);
  // Ontario signs + streetcar painters exist in the Toronto module
  const src=fs.readFileSync(path.join(root,'src/07c-toronto.js'),
    'utf8');
  for(const needle of ['MAXIMUM','paintTransitFlag','PATH',
    'drawTorontoStreetcars','drawTorontoBackdrop','km/h'])
    assert.ok(src.includes(needle),needle);
  assert.ok(tor.streetcars.length>=2,'Flexity cars on King/Queen');
});

test('mumbai city: intro, landmarks, kaali-peeli, IRC, transit',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('mumbai-fort');
  const mum=hooks.mumbai;
  assert.equal(mum.validate.ok,true,
    JSON.stringify(mum.validate.errors));
  assert.ok(mum.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.MUM.gateway.h,26,'Gateway true height');
  assert.ok(sandbox.MUM.taj.x<sandbox.MUM.gateway.x,
    'generic Taj silhouette west of Gateway');
  assert.ok(sandbox.MUM.csmt.y>500,'CSMT north of Fort graph');
  const map=sandbox.MAP_REGISTRY.find(m=>m.id==='mumbai-fort');
  assert.equal(map.introZoom,true,'5s whole-city intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // kaali-peeli: black lower, yellow roof, sedan, 4-cyl, no logo
  const theme=sandbox.THEME_REGISTRY.find(t=>t.id==='mumbai');
  assert.equal(theme.player.body,'#141414');
  assert.equal(theme.player.roof,'#f7c948');
  assert.equal(theme.player.shape,'sedan');
  assert.equal(theme.player.label,'','no taxi company logo text');
  assert.equal(theme.engine.cylinders,4);
  assert.equal(theme.driveSide,'left');
  // Mumbai Police: white SUV, yellow/blue checkered + red, no crest
  assert.equal(theme.police.body,'#f8fafc');
  assert.equal(theme.police.pattern,'battenburg');
  assert.equal(theme.police.stripe,'#1d4ed8');
  assert.equal(theme.police.check,'#facc15','yellow/blue checker');
  assert.equal(theme.police.accentStripe,'#dc2626','red rule');
  assert.equal(theme.police.interceptor.accentStripe,'#dc2626');
  assert.deepEqual(theme.police.lightBar,['#dc2626','#2563eb']);
  // archetypes: deco/gothic/chawl/highrise assigned, no leaks
  const bv=hooks.buildings.validate();
  assert.equal(bv.ok,true,JSON.stringify(bv.errors));
  for(const id of ['artDeco','colonialGothic','chawl',
    'mumbaiHighrise'])
    assert.ok(bv.counts[id]>0,id+' assigned in Mumbai');
  assert.equal(bv.counts.bankTower,0,'Toronto archetype no leak');
  // shared furniture (blades/signals) + IRC layer in 07d
  const fv=hooks.streetFurniture.validate();
  assert.equal(fv.ok,true,JSON.stringify(fv.errors));
  const src=fs.readFileSync(path.join(root,'src/07d-mumbai.js'),
    'utf8');
  for(const needle of ['paintKeepLeft','paintGiveWay',
    'paintSpeed40','paintBusFlag','mumOnGreen',
    'drawMumbaiTransit','drawMumbaiBackdrop','seaLink',
    'marineDrive'])
    assert.ok(src.includes(needle),needle);
  assert.ok(!/autoRickshaw|autoChennai/.test(src),
    'no auto-rickshaws in Fort');
  assert.ok(mum.transit.length>=2,'train + bus render-only');
});

test('delhi city: intro, landmarks, auto, PCR, IRC, metro',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('delhi-cp');
  const del=hooks.delhi;
  assert.equal(del.validate.ok,true,
    JSON.stringify(del.validate.errors));
  assert.ok(del.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.DEL.indiaGate.h,42,'India Gate true height');
  assert.ok(del.validate.indiaGateFromCpM>700,
    'India Gate backdrop, never inside CP');
  assert.ok(sandbox.DEL.rashtrapati.x<sandbox.DEL.parliament.x,
    'Rashtrapati west of Parliament');
  assert.ok(sandbox.DEL.redFort.x<
    sandbox.delYamunaX(sandbox.DEL.redFort.y),
    'Red Fort west bank of Yamuna');
  const map=sandbox.MAP_REGISTRY.find(m=>m.id==='delhi-cp');
  assert.equal(map.introZoom,true,'5s whole-city intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // iconic green-yellow auto, 1-cyl, no logo
  const theme=sandbox.THEME_REGISTRY.find(t=>t.id==='delhi');
  assert.equal(theme.player.model,'autoDelhi');
  assert.equal(theme.player.body,'#16a34a','green lower');
  assert.equal(theme.player.roof,'#facc15','yellow canopy');
  assert.equal(theme.player.label,'','no operator logo text');
  assert.equal(theme.engine.cylinders,1,'auto single-cylinder');
  assert.equal(theme.driveSide,'left');
  // Delhi Police PCR MPV: white, red/blue stripes, no crest
  assert.equal(theme.police.model,'policeDelhiPcr');
  assert.equal(theme.police.body,'#f8fafc');
  assert.equal(theme.police.stripe,'#dc2626');
  assert.equal(theme.police.accentStripe,'#1d4ed8');
  assert.deepEqual(theme.police.lightBar,['#dc2626','#2563eb']);
  // archetypes: colonnade/lutyens/market assigned, no leaks
  const bv=hooks.buildings.validate();
  assert.equal(bv.ok,true,JSON.stringify(bv.errors));
  for(const id of ['cpColonnade','lutyensStone','delhiMarket'])
    assert.ok(bv.counts[id]>0,id+' assigned in Delhi');
  assert.equal(bv.counts.bankTower,0,'Toronto archetype no leak');
  assert.equal(bv.counts.artDeco,0,'Mumbai archetype no leak');
  // shared furniture + IRC layer in 07e, class-name blades culled
  const fv=hooks.streetFurniture.validate();
  assert.equal(fv.ok,true,JSON.stringify(fv.errors));
  assert.equal(sandbox.bladeTextFor('residential'),'');
  assert.equal(sandbox.bladeTextFor('tertiary'),'');
  const src=fs.readFileSync(path.join(root,'src/07e-delhi.js'),
    'utf8');
  for(const needle of ['paintNoParking','paintMetroFlag',
    'paintAutoFlag','delOnGreen','drawDelhiTransit',
    'drawDelhiBackdrop','metroBlue','ringRoad','yamuna'])
    assert.ok(src.includes(needle),needle);
  assert.ok(del.transit.length>=2,'metro + bus render-only');
});

test('bengaluru city: intro, lakes/gardens, landmarks, cab, Hoysala, IRC, metro',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('bengaluru-mg');
  const ben=hooks.bengaluru;
  assert.equal(ben.validate.ok,true,
    JSON.stringify(ben.validate.errors));
  assert.ok(ben.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.BEN.vidhana.h,46,'Vidhana true height');
  assert.ok(ben.validate.vidhanaFromMgM>700,
    'Vidhana backdrop, never shrunk onto MG Road');
  assert.ok(sandbox.BEN.vidhana.x<sandbox.BEN.cubbon.x,
    'Vidhana west of Cubbon Park');
  assert.ok(sandbox.BEN.ubCity.y<-200,'UB City generic SW');
  assert.ok(sandbox.BEN.lakes.length>=5,'lakes in top view');
  assert.ok(sandbox.BEN.gardens.length>=3,'gardens in top view');
  const map=sandbox.MAP_REGISTRY.find(m=>m.id==='bengaluru-mg');
  assert.equal(map.introZoom,true,'5s whole-city intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // identity call noted: plain white cab, yellow plates, no stripe
  const theme=sandbox.THEME_REGISTRY.find(t=>t.id==='bengaluru');
  assert.equal(theme.player.model,'whiteCab');
  assert.equal(theme.player.body,'#f8fafc');
  assert.equal(theme.player.stripe,'#f8fafc','no livery stripe');
  assert.equal(theme.player.accentStripe,'#f8fafc');
  assert.equal(theme.player.plate,'#facc15','yellow plate');
  assert.equal(theme.player.label,'','no operator logo text');
  assert.equal(theme.engine.cylinders,4);
  assert.equal(theme.driveSide,'left');
  // Bengaluru Police Hoysala MPV: white, red/blue, no crest/green
  assert.equal(theme.police.model,'policeBengaluruHoysala');
  assert.equal(theme.police.body,'#f8fafc');
  assert.equal(theme.police.stripe,'#dc2626');
  assert.equal(theme.police.accentStripe,'#1d4ed8');
  assert.deepEqual(theme.police.lightBar,['#dc2626','#2563eb']);
  // archetypes assigned, no leaks
  const bv=hooks.buildings.validate();
  assert.equal(bv.ok,true,JSON.stringify(bv.errors));
  for(const id of ['mgCommercial','cantonmentStone','shophousePg'])
    assert.ok(bv.counts[id]>0,id+' assigned in Bengaluru');
  assert.equal(bv.counts.bankTower,0,'Toronto archetype no leak');
  assert.equal(bv.counts.artDeco,0,'Mumbai archetype no leak');
  assert.equal(bv.counts.cpColonnade,0,'Delhi archetype no leak');
  // shared furniture + IRC layer in 07f, class-name blades culled
  const fv=hooks.streetFurniture.validate();
  assert.equal(fv.ok,true,JSON.stringify(fv.errors));
  assert.equal(sandbox.bladeTextFor('residential'),'');
  assert.equal(sandbox.bladeTextFor('living_street'),'');
  assert.equal(sandbox.bladeTextFor('Mahatma Gandhi Road'),'MG RD');
  const src=fs.readFileSync(path.join(root,'src/07f-bengaluru.js'),
    'utf8');
  for(const needle of ['paintBenDirection','paintKannadaGlyphBar',
    'paintBenMetroFlag','benOnGreen','drawBengaluruTransit',
    'drawBengaluruBackdrop','metroPurple','metroGreen','ulsoor',
    'lalbagh','vidhana','cubbon','ubCity'])
    assert.ok(src.includes(needle),needle);
  assert.ok(ben.transit.length>=3,'purple+green metro + bus');
});

test('chennai city: intro, Marina arc, landmarks, auto, GCP SUV, IRC, MRTS/metro',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('chennai-anna-salai');
  const che=hooks.chennai;
  assert.equal(che.validate.ok,true,
    JSON.stringify(che.validate.errors));
  assert.ok(che.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.CHE.lic.h,54,'LIC true height');
  assert.equal(sandbox.CHE.lighthouse.h,46,'lighthouse height');
  assert.ok(sandbox.cheOnSand(sandbox.CHE.lighthouse.x,
    sandbox.CHE.lighthouse.y),'lighthouse on Marina sand');
  assert.ok(sandbox.cheInSea(sandbox.CHE.lighthouse.x+400,
    sandbox.CHE.lighthouse.y),'Bay of Bengal east of lighthouse');
  assert.ok(!sandbox.cheInSea(sandbox.CHE.anna.x,
    sandbox.CHE.anna.y),'Anna Salai graph on land');
  assert.ok(che.validate.centralFromAnnaM>1200,
    'Central backdrop, never shrunk onto Anna Salai');
  assert.ok(sandbox.CHE.ripon.x<sandbox.CHE.central.x,
    'Ripon west of Central');
  const map=sandbox.MAP_REGISTRY.find(
    m=>m.id==='chennai-anna-salai');
  assert.equal(map.introZoom,true,'5s whole-city intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // iconic yellow-black auto, black canopy
  const theme=sandbox.THEME_REGISTRY.find(t=>t.id==='chennai');
  assert.equal(theme.player.model,'autoChennai');
  assert.equal(theme.player.body,'#f7c948','yellow body');
  assert.equal(theme.player.roof,'#141414','black canopy');
  assert.equal(theme.player.cabin,'#141414');
  assert.equal(theme.player.plate,'#facc15','yellow plate');
  assert.equal(theme.engine.cylinders,3);
  assert.equal(theme.driveSide,'left');
  // Greater Chennai Police white SUV, red/blue, no crest
  assert.equal(theme.police.model,'policeChennaiSuv');
  assert.equal(theme.police.body,'#f8fafc');
  assert.equal(theme.police.stripe,'#dc2626');
  assert.equal(theme.police.accentStripe,'#1d4ed8');
  assert.deepEqual(theme.police.lightBar,['#dc2626','#2563eb']);
  // archetypes assigned, no leaks
  const bv=hooks.buildings.validate();
  assert.equal(bv.ok,true,JSON.stringify(bv.errors));
  for(const id of ['annaSalaiSlab','indoSaracenic',
    'triplicaneHouse'])
    assert.ok(bv.counts[id]>0,id+' assigned in Chennai');
  assert.equal(bv.counts.bankTower,0,'Toronto archetype no leak');
  assert.equal(bv.counts.artDeco,0,'Mumbai archetype no leak');
  assert.equal(bv.counts.cpColonnade,0,'Delhi archetype no leak');
  assert.equal(bv.counts.mgCommercial,0,
    'Bengaluru archetype no leak');
  // shared furniture + IRC layer in 07g, class blades culled
  const fv=hooks.streetFurniture.validate();
  assert.equal(fv.ok,true,JSON.stringify(fv.errors));
  assert.equal(sandbox.bladeTextFor('residential'),'');
  assert.equal(sandbox.bladeTextFor('Side street'),'');
  assert.equal(sandbox.bladeTextFor('Anna Salai (Mount Road)'),
    'ANNA SALAI');
  assert.equal(sandbox.bladeTextFor('Peters Road'),'PETERS RD');
  const src=fs.readFileSync(path.join(root,'src/07g-chennai.js'),
    'utf8');
  for(const needle of ['paintCheDirection','paintTamilGlyphBar',
    'paintCheMetroFlag','cheOnGreen','drawChennaiTransit',
    'drawChennaiBackdrop','mrts','metroBlue','metroGreen',
    'lighthouse','ripon','central','thousand','lic',
    // round2 P0: shaft lighthouse/minarets, never disc/eye
    'cheShaft','cheMinaret','trainshed','courtyard hollow'])
    assert.ok(src.includes(needle),needle);
  // seam LOD feather wired from the start, not a later fix
  const render=fs.readFileSync(path.join(root,
    'src/07-render.js'),'utf8');
  assert.ok(render.includes('var fade=190*lk'),
    '190m r3 seam feather includes Chennai');
  assert.ok(render.includes('isChennai?"#4a463c"'),
    'detail ground tone matched to Chennai backdrop land');
  assert.ok(che.transit.length>=3,'MRTS + metro + bus');
  // round2: intro frame tight enough landmarks read, not icons
  assert.ok(sandbox.CHE.frame.w<=2200&&sandbox.CHE.frame.h<=3900,
    'Chennai intro frame tightened round2');
});


test('las vegas city: intro, Strip desert, pylons, cab, LVMPD, mph, monorail',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('las-vegas-strip');
  const lv=hooks.lasvegas;
  assert.equal(lv.validate.ok,true,
    JSON.stringify(lv.validate.errors));
  assert.ok(lv.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.LV.sphere.h,112,'Sphere true height');
  assert.equal(sandbox.LV.strat.h,350,'tower true height');
  assert.ok(sandbox.LV.sphere.x>
    sandbox.lvStripX(sandbox.LV.sphere.y),
    'Sphere east of the Strip');
  assert.ok(sandbox.LV.lake.x<
    sandbox.lvStripX(sandbox.LV.lake.y),
    'fountain lake west at Flamingo');
  assert.ok(sandbox.LV.parisTower.x>
    sandbox.lvStripX(sandbox.LV.parisTower.y),
    'tower replica east opposite the lake');
  assert.ok(lv.validate.stratFromGraphM>1500,
    'tower backdrop, never shrunk onto the graph');
  assert.ok(sandbox.LV.fremont.y>sandbox.LV.strat.y,
    'downtown canopy beyond the tower');
  for(const p of sandbox.LV.monorail)
    assert.ok(p[0]>sandbox.lvStripX(p[1]),
      'monorail guideway east of the Strip');
  const generic=['CASINO','HOTEL','SHOW','DINING','STARS'];
  for(const p of sandbox.LV.pylons)
    assert.ok(generic.includes(p.word),
      'generic pylon word, no casino brand: '+p.word);
  const map=sandbox.MAP_REGISTRY.find(
    m=>m.id==='las-vegas-strip');
  assert.equal(map.introZoom,true,'5s whole-city intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // iconic yellow checker cab
  const theme=sandbox.THEME_REGISTRY.find(t=>t.id==='lasvegas');
  assert.equal(theme.player.model,'vegasCab');
  assert.equal(theme.player.body,'#f7c948','yellow body');
  assert.equal(theme.player.roof,'#f7c948');
  assert.equal(theme.engine.cylinders,8);
  assert.equal(theme.driveSide,'right');
  assert.equal(theme.units,'mph','US units');
  // LVMPD black-and-white SUV, white doors/roof, no gold
  assert.equal(theme.police.model,'policeVegasSuv');
  assert.equal(theme.police.body,'#111318','black body');
  assert.equal(theme.police.roof,'#f8fafc','white roof');
  assert.equal(theme.police.stripe,'#f8fafc','white doors');
  assert.equal(theme.police.accentStripe,'#dc2626');
  assert.deepEqual(theme.police.lightBar,['#dc2626','#2563eb']);
  assert.notEqual(theme.police.interceptor.stripe,'#facc15',
    'invented gold interceptor stripe dropped');
  // casino archetypes assigned, no leaks
  const bv=hooks.buildings.validate();
  assert.equal(bv.ok,true,JSON.stringify(bv.errors));
  for(const id of ['casinoPodium','resortTower','parkingGarage'])
    assert.ok(bv.counts[id]>0,id+' assigned in Las Vegas');
  assert.equal(bv.counts.bankTower,0,'Toronto archetype no leak');
  assert.equal(bv.counts.artDeco,0,'Mumbai archetype no leak');
  assert.equal(bv.counts.cpColonnade,0,'Delhi archetype no leak');
  assert.equal(bv.counts.mgCommercial,0,
    'Bengaluru archetype no leak');
  assert.equal(bv.counts.annaSalaiSlab,0,
    'Chennai archetype no leak');
  // shared furniture + US sign layer in 07h, resort drives culled
  const fv=hooks.streetFurniture.validate();
  assert.equal(fv.ok,true,JSON.stringify(fv.errors));
  assert.equal(sandbox.bladeTextFor('South Las Vegas Boulevard'),
    'S LAS VEGAS BLVD');
  assert.equal(sandbox.bladeTextFor('East Flamingo Road'),
    'FLAMINGO RD');
  assert.equal(sandbox.bladeTextFor('LINQ Lane'),'');
  assert.equal(sandbox.bladeTextFor('Buccaneer Boulevard'),'');
  const src=fs.readFileSync(path.join(root,'src/07h-lasvegas.js'),
    'utf8');
  for(const needle of ['paintSpeedLimit35','paintLvNameBox',
    'paintLvGuide','paintMonorailFlag','lvOnGreen','lvPylon',
    'drawLasVegasTransit','drawLasVegasBackdrop','monorail',
    'sphere','strat','pyramid','welcome','SPEED','MPH'])
    assert.ok(src.includes(needle),needle);
  // no casino brand names anywhere in the city module
  for(const brand of ['Bellagio','Caesars','Venetian','MGM',
    'Wynn','Luxor','Excalibur','Flamingo Hotel','Harrah',
    'Stratosphere','Paris Las Vegas','High Roller'])
    assert.ok(!src.includes(brand),'brand leak: '+brand);
  // seam LOD feather wired from the start, not a later fix
  const render=fs.readFileSync(path.join(root,
    'src/07-render.js'),'utf8');
  assert.ok(render.includes('var fade=190*lk'),
    '190m r3 seam feather includes Las Vegas');
  assert.ok(render.includes('isLasVegas?"#574c3c"'),
    'detail ground tone matched to Las Vegas backdrop desert');
  assert.ok(!render.includes('displaySpeed'),
    'speed dial deleted (HUD subtraction), mph theme data remains');
  assert.ok(lv.transit.length>=3,'monorail + Deuce + limo');
  // round-2 P0: caption frame + elevated guideway over fabric
  assert.equal(sandbox.LV.frame.y,460,
    'caption frame pulled south, landmarks clear pill');
  assert.ok(src.includes('drawLasVegasGuideway'),
    'guideway redrawn in transit layer above buildings');
  assert.ok(src.indexOf('function drawLasVegasTransit')<
    src.indexOf('drawLasVegasGuideway(sc);'),
    'guideway called from transit layer');
});

test('london city: intro, Thames, clock tower, wheel, twin towers, cab, Battenburg, UK signs mph',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('london-mayfair');
  const lon=hooks.london;
  assert.equal(lon.validate.ok,true,
    JSON.stringify(lon.validate.errors));
  assert.ok(lon.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.LON.clockTower.h,96,'clock tower true height');
  assert.equal(sandbox.LON.eye.h,135,'wheel true height');
  assert.equal(sandbox.LON.towerBridge.h,65,'twin towers true height');
  assert.equal(sandbox.LON.stPauls.h,111,'dome true height');
  assert.ok(sandbox.LON.clockTower.y>
    sandbox.lonThamesY(sandbox.LON.clockTower.x),
    'clock tower north bank');
  assert.ok(sandbox.LON.eye.y<
    sandbox.lonThamesY(sandbox.LON.eye.x),'wheel south bank');
  assert.ok(sandbox.LON.towerBridge.x>sandbox.LON.stPauls.x,
    'twin-tower bridge east of dome');
  assert.ok(lon.validate.westminsterFromGraphM>700,
    'Westminster backdrop, never shrunk onto the graph');
  assert.ok(sandbox.lonOnGreen(sandbox.LON.squares[0].x,
    sandbox.LON.squares[0].y),'signs culled on garden squares');
  assert.equal(sandbox.lonOnGreen(0,0),false,
    'sign cull does not block the graph');
  const map=sandbox.MAP_REGISTRY.find(
    m=>m.id==='london-mayfair');
  assert.equal(map.introZoom,true,'5s whole-city intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // iconic black cab, left-hand traffic, mph
  const theme=sandbox.THEME_REGISTRY.find(t=>t.id==='london');
  assert.equal(theme.player.model,'blackCab');
  assert.equal(theme.player.body,'#111111','black body');
  assert.equal(theme.player.roof,'#111111');
  assert.equal(theme.player.sign,'#ffb020','amber TAXI sign');
  assert.equal(theme.driveSide,'left');
  assert.equal(theme.units,'mph','UK units');
  // Met estate: half/full Battenburg painter, no double livery
  assert.equal(theme.police.model,'policeLondonEstate');
  assert.equal(theme.police.body,'#f8fafc','white body');
  assert.equal(theme.police.stripe,'#1d4ed8','Battenburg blue');
  assert.equal(theme.police.accentStripe,'#d9f021',
    'fluorescent yellow');
  assert.equal(theme.police.pattern,undefined,
    'no pattern flag double-livery');
  assert.deepEqual(theme.police.lightBar,['#2563eb','#2563eb'],
    'blue bar only');
  assert.equal(theme.police.interceptor.body,'#f8fafc');
  // terrace archetypes assigned, no leaks
  const bv=hooks.buildings.validate();
  assert.equal(bv.ok,true,JSON.stringify(bv.errors));
  for(const id of ['stuccoTerrace','stockBrickTerrace',
    'regentStone','sohoShopfront'])
    assert.ok(bv.counts[id]>0,id+' assigned in London');
  assert.equal(bv.counts.bankTower,0,'Toronto archetype no leak');
  assert.equal(bv.counts.artDeco,0,'Mumbai archetype no leak');
  assert.equal(bv.counts.cpColonnade,0,'Delhi archetype no leak');
  assert.equal(bv.counts.mgCommercial,0,
    'Bengaluru archetype no leak');
  assert.equal(bv.counts.annaSalaiSlab,0,
    'Chennai archetype no leak');
  assert.equal(bv.counts.casinoPodium,0,
    'Las Vegas archetype no leak');
  // shared furniture + UK sign layer, mews blades culled
  const fv=hooks.streetFurniture.validate();
  assert.equal(fv.ok,true,JSON.stringify(fv.errors));
  assert.equal(sandbox.bladeTextFor('Oxford Street'),'OXFORD ST');
  assert.equal(sandbox.bladeTextFor('Regent Street'),'REGENT ST');
  assert.equal(sandbox.bladeTextFor('Clarges Mews'),'');
  const src=fs.readFileSync(path.join(root,'src/07i-london.js'),
    'utf8');
  for(const needle of ['paintSpeed20','paintLonNameplate',
    'paintLonOneWay','paintLonGiveWay','paintLonBusStop',
    'paintLonTaxiRank','paintLonDirection','paintBelisha',
    'paintTubeEntrance','lonOnGreen','drawLondonTransit',
    'drawLondonBackdrop','drawLondonMarkings','thames',
    'clockTower','eye','towerBridge','BUS LANE','UNDERGROUND'])
    assert.ok(src.includes(needle),needle);
  // seam LOD feather + ground tone wired from the start
  const render=fs.readFileSync(path.join(root,
    'src/07-render.js'),'utf8');
  assert.ok(render.includes('var fade=190*lk'),
    '190m r3 seam feather includes London');
  assert.ok(render.includes('isLondon?"#45484c"'),
    'detail ground tone matched to London backdrop');
  assert.ok(render.includes('policeLondonEstate'),
    'Met estate model registered');
  assert.ok(lon.transit.length>=3,'red bus + black cab + tube');
  // P1 crop/deadband: portrait frame, heroes inside with margin
  assert.ok(Math.abs(sandbox.LON.frame.w/sandbox.LON.frame.h-
    390/844)<0.09,'portrait frame, no dead bands');
  const lfit=Math.min(390/sandbox.LON.frame.w,
    844/sandbox.LON.frame.h)*1.015;
  for(const [pt,r] of [[sandbox.LON.towerBridge,120],
    [sandbox.LON.buckingham,170],[sandbox.LON.shard,80],
    [sandbox.LON.eye,80]]){
    const sx=195+(pt.x-sandbox.LON.frame.x)*lfit;
    assert.ok(sx-r*lfit>=12&&sx+r*lfit<=378,
      'landmark uncropped x='+pt.x);
  }
  // P1 STOP: UK give-way, never the US STOP octagon
  assert.equal(fv.counts.stop||0,0,'no STOP octagons in London');
  assert.ok(fv.counts.yield>0,'give-way triangles placed');
});


test('new york city: intro, Manhattan rivers Central Park, Empire Chrysler, Times Square, medallion taxi, NYPD, US signs mph',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('nyc-midtown');
  const nyc=hooks.newyork;
  assert.equal(nyc.validate.ok,true,
    JSON.stringify(nyc.validate.errors));
  assert.ok(nyc.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.NYC.empire.h,381,'Empire true height');
  assert.equal(sandbox.NYC.chrysler.h,319,'Chrysler true height');
  assert.ok(sandbox.NYC.empire.y<-380,'Empire at south edge');
  assert.ok(sandbox.NYC.chrysler.x>sandbox.NYC.grandCentral.x,
    'Chrysler east of Grand Central / Park Ave');
  assert.ok(sandbox.nycHudsonX(0)<-476,'Hudson west of graph');
  assert.ok(sandbox.nycEastX(0)>504,'East River east of graph');
  assert.ok(sandbox.NYC.centralPark.y-
    sandbox.NYC.centralPark.halfLen*0.87>382,
    'Central Park north of graph');
  assert.ok(sandbox.nycOnGreen(sandbox.NYC.centralPark.x,
    sandbox.NYC.centralPark.y),'signs culled on Central Park');
  assert.ok(sandbox.nycOnGreen(sandbox.nycHudsonX(0),0),
    'signs culled on Hudson');
  assert.equal(sandbox.nycOnGreen(0,0),false,
    'sign cull does not block the graph');
  assert.ok(nyc.validate.broadwayPoints>=4,
    'Broadway diagonal route present');
  const map=sandbox.MAP_REGISTRY.find(m=>m.id==='nyc-midtown');
  assert.equal(map.introZoom,true,'5s whole-Manhattan intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // iconic yellow medallion taxi SUV, right-hand traffic, mph
  const theme=sandbox.THEME_REGISTRY.find(t=>t.id==='newyork');
  assert.equal(theme.player.model,'nycTaxiSuv');
  assert.equal(theme.player.body,'#f7c117','taxi yellow');
  assert.equal(theme.player.roof,'#f7c117');
  assert.equal(theme.driveSide,'right');
  assert.equal(theme.units,'mph','US units');
  // NYPD-style white SUV, two blue stripes, no shield/pattern
  assert.equal(theme.police.model,'policeNypdSuv');
  assert.equal(theme.police.body,'#f8fafc','white body');
  assert.equal(theme.police.stripe,'#1d4ed8','blue stripe');
  assert.equal(theme.police.accentStripe,'#1d4ed8',
    'second blue stripe, not red/green');
  assert.equal(theme.police.pattern,undefined,'no pattern flag');
  assert.deepEqual(theme.police.lightBar,['#dc2626','#2563eb'],
    'red/blue bar');
  assert.equal(theme.police.interceptor.body,'#f8fafc',
    'interceptor stays white/blue');
  // NYC archetypes assigned, no leaks
  const bv=hooks.buildings.validate();
  assert.equal(bv.ok,true,JSON.stringify(bv.errors));
  for(const id of ['decoSetback','brownstoneRow',
    'glassSkyscraper','broadwayTheatre'])
    assert.ok(bv.counts[id]>0,id+' assigned in New York');
  assert.equal(bv.counts.bankTower,0,'Toronto archetype no leak');
  assert.equal(bv.counts.artDeco,0,'Mumbai archetype no leak');
  assert.equal(bv.counts.cpColonnade,0,'Delhi archetype no leak');
  assert.equal(bv.counts.mgCommercial,0,
    'Bengaluru archetype no leak');
  assert.equal(bv.counts.annaSalaiSlab,0,
    'Chennai archetype no leak');
  assert.equal(bv.counts.casinoPodium,0,
    'Las Vegas archetype no leak');
  assert.equal(bv.counts.stuccoTerrace,0,
    'London archetype no leak');
  // shared furniture + US sign layer, NYC green blades
  const fv=hooks.streetFurniture.validate();
  assert.equal(fv.ok,true,JSON.stringify(fv.errors));
  assert.equal(sandbox.bladeTextFor('5th Avenue'),'5 AV');
  assert.equal(sandbox.bladeTextFor('8th Avenue'),'8 AV');
  assert.equal(sandbox.bladeTextFor('West 42nd Street'),'W 42 ST');
  assert.equal(sandbox.bladeTextFor('East 42nd Street'),'E 42 ST');
  assert.equal(sandbox.bladeTextFor('Broadway'),'BROADWAY');
  assert.equal(sandbox.bladeTextFor('Madison Avenue'),'MADISON AV');
  assert.equal(sandbox.bladeTextFor('Park Avenue'),'PARK AV');
  const src=fs.readFileSync(path.join(root,'src/07j-newyork.js'),
    'utf8');
  for(const needle of ['paintNycSpeedLimit','paintNycParkingStack',
    'paintNycBusLaneSign','paintNycSubwayEntrance',
    'paintNycTaxiStand','paintNycGuide','nycOnGreen',
    'drawNewYorkTransit','drawNewYorkBackdrop',
    'drawNewYorkMarkings','hudson','eastRiver','centralPark',
    'empire','chrysler','timesSquare','BUS ONLY','SUBWAY',
    'NO STANDING','SPEED','MPH'])
    assert.ok(src.includes(needle),needle);
  // seam LOD feather + ground tone wired from the start
  const render=fs.readFileSync(path.join(root,
    'src/07-render.js'),'utf8');
  assert.ok(render.includes('var fade=190*lk'),
    '190m r3 seam feather includes New York');
  assert.ok(render.includes('isNewYork?"#464a50"'),
    'detail ground tone matched to NYC backdrop');
  assert.ok(render.includes('policeNypdSuv'),
    'NYPD SUV model registered');
  assert.ok(render.includes('nycTaxiSuv'),
    'medallion taxi SUV model registered');
  assert.ok(nyc.transit.length>=4,
    'city bus + articulated + ambient taxi + livery');
  assert.ok(nyc.transit.some(v=>v.kind==='cityBus'),'city bus');
  assert.ok(nyc.transit.some(v=>v.kind==='articBus'),
    'articulated crosstown bus');
  // Round-3 P0 fixes (reviewer round-2 6.0): landmark
  // screen-px FLOOR raised (cap made towers vanish), filler
  // majority deco/glass, signs street-scale only
  assert.ok(sandbox.nycLandmarkScale(0.15)>=0.4,
    'Empire/Chrysler hold a footprint at intro hold');
  assert.ok(sandbox.nycLandmarkScale(0.55)>=0.75,
    'landmark floor at district zoom');
  assert.ok(sandbox.nycLandmarkScale(3)<=1.0,
    'landmark cap at street zoom');
  assert.ok(sandbox.NYC.frame.h>sandbox.NYC.frame.w,
    'portrait frame, statue clears caption');
  const fc=bv.fillerCounts||{};
  const fcTot=Object.values(fc).reduce((a,b)=>a+b,0);
  if(fcTot>0){
    assert.ok((fc.decoSetback||0)+(fc.glassSkyscraper||0)>
      fcTot/2,'filler majority deco/glass, not containers');
    assert.ok((fc.brownstoneRow||0)<fcTot*0.15,
      'brownstone filler under 15%');
  }
  assert.ok(src.includes('sc>=1.25'),
    'NYC junction sign stacks culled below street scale');
});

test('tokyo city: intro, bay Sumida, Skytree Tower Shibuya, indigo taxi lantern, black-white police, Japanese signs kmh',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('tokyo-ginza');
  const tok=hooks.tokyo;
  assert.equal(tok.validate.ok,true,
    JSON.stringify(tok.validate.errors));
  assert.ok(tok.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.TOK.skytree.h,634,'skytree true height');
  assert.equal(sandbox.TOK.tokyoTower.h,333,'tower true height');
  assert.ok(sandbox.TOK.skytree.x>
    sandbox.tokSumidaX(sandbox.TOK.skytree.y),
    'skytree east of Sumida');
  assert.ok(sandbox.TOK.tokyoTower.x<-300&&
    sandbox.TOK.tokyoTower.y<-700,'tower south-west backdrop');
  assert.ok(sandbox.TOK.shibuya.x<=-600,'shibuya west');
  assert.ok(sandbox.tokInBay(600,-2400,0),'Tokyo Bay SE');
  assert.equal(sandbox.tokInBay(0,0,0),false,'graph not in bay');
  assert.ok(sandbox.tokOnGreen(sandbox.TOK.palace.x,
    sandbox.TOK.palace.y),'signs culled on palace green');
  assert.equal(sandbox.tokOnGreen(0,0),false,
    'sign cull does not block the graph');
  assert.ok(Math.abs(sandbox.TOK.frame.w/sandbox.TOK.frame.h-
    390/844)<0.09,'portrait frame, no dead bands');
  const map=sandbox.MAP_REGISTRY.find(m=>m.id==='tokyo-ginza');
  assert.equal(map.introZoom,true,'5s whole-city intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // one-way data repair: no generic class-name keys
  for(const bad of ['unclassified','residential','tertiary'])
    assert.equal(map.onewayStreets[bad],undefined,
      'generic oneway key removed: '+bad);
  // iconic indigo taxi, solid koiai, left-hand, km/h
  const theme=sandbox.THEME_REGISTRY.find(t=>t.id==='tokyo');
  assert.equal(theme.player.model,'tokyoTaxi');
  assert.equal(theme.player.body,'#2b3f8f','indigo koiai');
  assert.equal(theme.player.roof,'#2b3f8f');
  assert.equal(theme.player.stripe,'#2b3f8f','no fake stripe');
  assert.equal(theme.player.plate,'#16a34a','green plate');
  assert.equal(theme.driveSide,'left');
  assert.equal(theme.units,'kmh','Japan units');
  // accurate black-and-white police, red bar only
  assert.equal(theme.police.model,'policeTokyoSedan');
  assert.equal(theme.police.body,'#f8fafc','white upper');
  assert.equal(theme.police.roof,'#f8fafc','white roof');
  assert.equal(theme.police.stripe,'#111318','black lower');
  assert.equal(theme.police.pattern,undefined,'no pattern flag');
  assert.deepEqual(theme.police.lightBar,['#dc2626','#dc2626'],
    'red bar only');
  assert.equal(theme.police.interceptor.body,'#f8fafc',
    'interceptor stays marked two-tone');
  // Tokyo archetypes assigned, no leaks
  const bv=hooks.buildings.validate();
  assert.equal(bv.ok,true,JSON.stringify(bv.errors));
  for(const id of ['ginzaFlagship','deptStore','narrowSignage',
    'marunouchiTower'])
    assert.ok(bv.counts[id]>0,id+' assigned in Tokyo');
  assert.equal(bv.counts.bankTower,0,'Toronto archetype no leak');
  assert.equal(bv.counts.artDeco,0,'Mumbai archetype no leak');
  assert.equal(bv.counts.cpColonnade,0,'Delhi archetype no leak');
  assert.equal(bv.counts.mgCommercial,0,
    'Bengaluru archetype no leak');
  assert.equal(bv.counts.annaSalaiSlab,0,
    'Chennai archetype no leak');
  assert.equal(bv.counts.casinoPodium,0,
    'Las Vegas archetype no leak');
  assert.equal(bv.counts.stuccoTerrace,0,
    'London archetype no leak');
  assert.equal(bv.counts.decoSetback,0,
    'New York archetype no leak');
  // shared furniture + Japanese sign layer, blades JP+romaji
  const fv=hooks.streetFurniture.validate();
  assert.equal(fv.ok,true,JSON.stringify(fv.errors));
  assert.equal(fv.counts.stop||0,0,
    'no US STOP octagon in Tokyo');
  assert.ok(fv.counts.yield>0,'give-way/stop triangles placed');
  assert.equal(sandbox.bladeTextFor('昭和通り'),'昭和通り SHOWA');
  assert.equal(sandbox.bladeTextFor('unclassified'),'');
  const src=fs.readFileSync(path.join(root,'src/07k-tokyo.js'),
    'utf8');
  for(const needle of ['paintTokStop','paintTokOneWay',
    'paintTokNoEntry','paintTokSpeed','paintTokBusStop',
    'paintTokTaxiStand','paintTokSubway','paintTokKoban',
    'paintTokVending','paintTokGuide','tokOnGreen',
    'drawTokyoTransit','drawTokyoBackdrop','drawTokyoMarkings',
    'drawTokyoTrain','sumida','bayShore','skytree',
    'tokyoTower','shibuya','止まれ','空車','警視庁'])
    assert.ok(src.includes(needle)||
      fs.readFileSync(path.join(root,'src/07-render.js'),'utf8')
        .includes(needle),needle);
  const render=fs.readFileSync(path.join(root,
    'src/07-render.js'),'utf8');
  assert.ok(render.includes('var fade=190*lk'),
    '190m r3 seam feather includes Tokyo');
  assert.ok(render.includes('isTokyo?"#42464e"'),
    'detail ground tone matched to Tokyo backdrop');
  assert.ok(render.includes('policeTokyoSedan'),
    'Tokyo police sedan registered');
  assert.ok(tok.transit.length>=5,
    'trains + bus + taxi + kei + subway');
  assert.ok(tok.transit.some(v=>v.kind==='trainGreen'),
    'green-band train');
  assert.ok(tok.transit.some(v=>v.kind==='toeiBus'),'city bus');
  assert.ok(tok.transit.some(v=>v.kind==='keiCar'),'kei car');
  // round-3 reviewer P0s: backdrop footprints only, upright
  // scene towers at every scale, Ginza facades, chip naming
  assert.ok(src.includes('TRUE TOP-VIEW footprints only'),
    'backdrop towers are footprints, never fallen silhouettes');
  assert.ok(src.includes('upright scene tower at EVERY scale'),
    'scene towers upright at all scales');
  assert.ok(!src.includes('lodSmooth(sc,0.85,1.6)'),
    'tower crossfade gate removed');
  assert.ok(src.includes('flagship glass frontage band'),
    'Ginza dept store glass frontage');
  assert.ok(src.includes('never tennis court'),
    'roof garden not a green slab');
  assert.ok(sandbox.tokLandmarkScale(0.19)<=0.4,
    'intro landmark scale capped in screen px');
  assert.ok(sandbox.TOK.skytree.x-
    sandbox.tokSumidaX(sandbox.TOK.skytree.y)>=70,
    'skytree clear east of Sumida bank');
  assert.equal(sandbox.chipStreet('residential'),'Ginza lane',
    'generic OSM class never shown on chip');
  for(const needle of ['tokLandmarkScale','tripod base triangle',
    'scramble','signage fins'])
    assert.ok(src.includes(needle),needle);
});

test('paris city: intro, Seine Eiffel Arc, dark sedan white sign, white blue red police, French signs kmh',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('paris-marais');
  const par=hooks.paris;
  assert.equal(par.validate.ok,true,
    JSON.stringify(par.validate.errors));
  assert.ok(par.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.PAR.eiffel.h,330,'Eiffel true height');
  assert.equal(sandbox.PAR.arc.h,50,'Arc true height');
  assert.ok(sandbox.PAR.eiffel.x<-500&&sandbox.PAR.eiffel.y<-900,
    'Eiffel south-west backdrop');
  assert.ok(sandbox.PAR.arc.x<-600&&sandbox.PAR.arc.y>300,
    'Arc west backdrop');
  assert.ok(sandbox.parSeineY(0)<-500,'Seine south of graph');
  assert.ok(sandbox.parInSeine(0,sandbox.parSeineY(0),0),
    'Seine centreline in river');
  assert.equal(sandbox.parInSeine(0,0,0),false,
    'graph not in Seine');
  assert.ok(sandbox.parOnGreen(0,sandbox.parSeineY(0)),
    'signs culled on Seine');
  assert.ok(sandbox.parOnGreen(sandbox.PAR.vosges.x,
    sandbox.PAR.vosges.y),'signs culled on Place des Vosges');
  assert.equal(sandbox.parOnGreen(0,0),false,
    'sign cull does not block the graph');
  assert.ok(Math.abs(sandbox.PAR.frame.w/sandbox.PAR.frame.h-
    390/844)<0.09,'portrait frame, no dead bands');
  assert.ok(sandbox.parLandmarkScale(0.15)>=0.32,
    'landmarks hold a footprint at intro hold (R2 floor)');
  const map=sandbox.MAP_REGISTRY.find(m=>m.id==='paris-marais');
  assert.equal(map.introZoom,true,'5s whole-Paris intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // iconic dark sedan, white roof sign, right-hand, km/h
  const theme=sandbox.THEME_REGISTRY.find(t=>t.id==='paris');
  assert.equal(theme.player.model,'parisTaxi');
  assert.equal(theme.player.body,'#2e3442','dark sedan');
  assert.equal(theme.player.roof,'#2e3442');
  assert.equal(theme.player.stripe,'#2e3442','no fake stripe');
  assert.equal(theme.player.sign,'#f8fafc','white roof sign');
  assert.equal(theme.driveSide,'right');
  assert.equal(theme.units,'kmh','France units');
  assert.equal(theme.ground,'#5f5c55',
    'detail ground matched to backdrop, no seam');
  // Paris police white / thick blue / thin red, blue bar only
  assert.equal(theme.police.model,'policeParisHatch');
  assert.equal(theme.police.body,'#f8fafc','white body');
  assert.equal(theme.police.roof,'#f8fafc','white roof');
  assert.equal(theme.police.stripe,'#1d4ed8','blue band');
  assert.equal(theme.police.accentStripe,'#dc2626','red line');
  assert.equal(theme.police.pattern,undefined,'no pattern flag');
  assert.deepEqual(theme.police.lightBar,['#2563eb','#2563eb'],
    'blue bar only');
  assert.equal(theme.police.interceptor.body,'#f8fafc',
    'interceptor stays white/blue/red');
  // Haussmann/Marais archetypes assigned, no leaks
  const bv=hooks.buildings.validate();
  assert.equal(bv.ok,true,JSON.stringify(bv.errors));
  for(const id of ['haussmannImmeuble','hotelParticulier',
    'maraisStoneHouse','cafeFrontage'])
    assert.ok(bv.counts[id]>0,id+' assigned in Paris');
  for(const id of ['bankTower','artDeco','cpColonnade',
    'mgCommercial','annaSalaiSlab','casinoPodium',
    'stuccoTerrace','decoSetback','ginzaFlagship'])
    assert.equal(bv.counts[id],0,id+' no leak into Paris');
  // shared furniture + French sign layer, STOP octagon kept
  const fv=hooks.streetFurniture.validate();
  assert.equal(fv.ok,true,JSON.stringify(fv.errors));
  assert.ok(fv.counts.stop>0,'French STOP octagons placed');
  assert.equal(sandbox.bladeTextFor('Rue de Rivoli'),
    'RUE DE RIVOLI');
  assert.equal(sandbox.bladeTextFor('unclassified'),'');
  const src=fs.readFileSync(path.join(root,'src/07l-paris.js'),
    'utf8');
  for(const needle of ['paintParPlaque','paintParSensInterdit',
    'paintParSensUnique','paintParCedez','paintParStop',
    'paintParPriorite','paintParSpeed30','paintParParking',
    'paintParMetro','paintParGuide','paintParBusStop',
    'paintParTaxiStand','paintParMorris','paintParWallace',
    'parOnGreen','drawParisTransit','drawParisBackdrop',
    'drawParisMarkings','drawParisGround','seine','eiffel',
    'arc','pompidou','vosges','MÉTROPOLITAIN','BUS','STOP'])
    assert.ok(src.includes(needle),needle);
  const render=fs.readFileSync(path.join(root,
    'src/07-render.js'),'utf8');
  assert.ok(render.includes('var fade=190*lk'),
    '190m r3 seam feather includes Paris');
  assert.ok(render.includes('isParis?"#5f5c55"'),
    'detail ground tone matched to Paris backdrop');
  assert.ok(render.includes('policeParisHatch'),
    'Paris police hatch registered');
  assert.ok(par.transit.length>=5,
    'bus + taxi + scooter + van + bateau + metro');
  for(const kind of ['cityBus','darkTaxi','scooter','bateau',
    'metro'])
    assert.ok(par.transit.some(v=>v.kind===kind),kind);
});

test('sydney city: intro, harbour Opera shells Bridge, white sedan orange stripe, NSW police white blue check, AU signs kmh',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('sydney-cbd');
  const syd=hooks.sydney;
  assert.equal(syd.validate.ok,true,
    JSON.stringify(syd.validate.errors));
  assert.ok(syd.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.SYD.opera.h,67,'opera shells true height');
  assert.equal(sandbox.SYD.bridgeN.h,134,'bridge arch true height');
  assert.ok(sandbox.SYD.opera.x>300&&sandbox.SYD.opera.y>700,
    'opera north-east on Bennelong Point');
  assert.ok(sandbox.SYD.bridgeS.x<-300&&sandbox.SYD.bridgeS.y>500,
    'bridge north-west');
  assert.ok(sandbox.sydInWater(170,770),'Sydney Cove is water');
  assert.ok(sandbox.sydInWater(-905,-60),'Darling Harbour is water');
  assert.equal(sandbox.sydInWater(0,0),false,'graph not in harbour');
  assert.equal(sandbox.sydInWater(sandbox.SYD.opera.x,
    sandbox.SYD.opera.y),false,'opera point is land');
  assert.ok(sandbox.sydOnGreen(sandbox.SYD.hydePark.x,
    sandbox.SYD.hydePark.y),'signs culled on Hyde Park');
  assert.ok(sandbox.sydOnGreen(sandbox.SYD.georgeX,0),
    'signs culled on George St tram spine');
  assert.equal(sandbox.sydOnGreen(-160,-160),false,
    'sign cull does not block the graph');
  assert.ok(Math.abs(sandbox.SYD.frame.w/sandbox.SYD.frame.h-
    390/844)<0.09,'portrait frame, no dead bands');
  assert.ok(sandbox.sydLandmarkScale(0.19)<=0.36,
    'intro landmark scale capped in screen px');
  const map=sandbox.MAP_REGISTRY.find(m=>m.id==='sydney-cbd');
  assert.equal(map.introZoom,true,'5s whole-city intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // iconic white sedan, orange stripe, left-hand, km/h
  const theme=sandbox.THEME_REGISTRY.find(t=>t.id==='sydney');
  assert.equal(theme.player.model,'sydneyTaxi');
  assert.equal(theme.player.body,'#f8fafc','white sedan');
  assert.equal(theme.player.accentStripe,'#f97316','orange stripe');
  assert.equal(theme.player.plate,'#2563eb','blue plate');
  assert.equal(theme.driveSide,'left');
  assert.equal(theme.units,'kmh','Australia units');
  assert.equal(theme.ground,'#46524c','seam tone');
  // NSW police: white, blue check band, red/blue bar, no crest
  assert.equal(theme.police.model,'policeSydneySedan');
  assert.equal(theme.police.body,'#f8fafc','white police');
  assert.equal(theme.police.roof,'#f8fafc','white roof');
  assert.equal(theme.police.stripe,'#1d4ed8','blue check band');
  assert.equal(theme.police.pattern,undefined,'no pattern flag');
  assert.deepEqual(theme.police.lightBar,['#dc2626','#2563eb'],
    'red/blue bar');
  assert.equal(theme.police.interceptor.body,'#f8fafc',
    'interceptor stays white, not pale blue');
  assert.equal(sandbox.chipStreet('residential'),'CBD lane',
    'generic OSM class never shown on chip');
  // Sydney archetypes assigned, no leaks
  const bv=hooks.buildings.validate();
  assert.equal(bv.ok,true,JSON.stringify(bv.errors));
  for(const id of ['sandstoneHeritage','rocksWarehouse',
    'glassPodiumTower','harbourArcade'])
    assert.ok(bv.counts[id]>0,id+' assigned in Sydney');
  for(const id of ['bankTower','artDeco','cpColonnade',
    'mgCommercial','annaSalaiSlab','casinoPodium',
    'stuccoTerrace','decoSetback','ginzaFlagship',
    'haussmannImmeuble'])
    assert.equal(bv.counts[id],0,id+' no leak into Sydney');
  // shared furniture + AU sign layer, STOP octagon kept
  const fv=hooks.streetFurniture.validate();
  assert.equal(fv.ok,true,JSON.stringify(fv.errors));
  assert.ok(fv.counts.stop>0,'AU STOP octagons placed');
  assert.equal(sandbox.bladeTextFor('Macquarie Street'),
    'MACQUARIE ST');
  assert.equal(sandbox.bladeTextFor('unclassified'),'');
  const src=fs.readFileSync(path.join(root,'src/07m-sydney.js'),
    'utf8');
  for(const needle of ['paintSydStop','paintSydGiveWay',
    'paintSydNoEntry','paintSydOneWay','paintSydKeepLeft',
    'paintSydSpeed40','paintSydClearway','paintSydBusLane',
    'paintSydTramway','paintSydTaxiRank','paintSydGuide',
    'paintSydTourist','paintSydStation','paintSydFerry',
    'sydOnGreen','drawSydneyTransit','drawSydneyBackdrop',
    'drawSydneyMarkings','drawSydneyGround','drawSydneyFerry',
    'drawSydneyTram','opera','bridgeS','georgeX','BUS LANE',
    'GIVE','TRAMWAY'])
    assert.ok(src.includes(needle),needle);
  const render=fs.readFileSync(path.join(root,
    'src/07-render.js'),'utf8');
  assert.ok(render.includes('var fade=190*lk'),
    '190m r3 seam feather includes Sydney');
  assert.ok(render.includes('isSydney?"#46524c"'),
    'detail ground tone matched to Sydney backdrop');
  assert.ok(render.includes('policeSydneySedan'),
    'Sydney police sedan registered');
  // round-2 reviewer P0s: Opera joined to quay, Aus Square
  // footprint, Martin Place axis, no target rings/slabs
  for(const needle of ['causeway joins Bennelong Point',
    'tower footprint only','Martin Place pedestrian axis',
    'turret, not compass target','two halls + smaller western shell'])
    assert.ok(src.includes(needle),needle);
  assert.ok(!src.includes('54*u'), 'Aus Square target disc gone');
  assert.ok(syd.transit.length>=5,
    'ferry + tram + bus + taxi + ute + station');
  for(const kind of ['ferry','tram','cityBus','whiteTaxi','ute',
    'station'])
    assert.ok(syd.transit.some(v=>v.kind===kind),kind);
});

test('dubai city: intro, canal Business Bay Burj needle, gold supercar, white green police supercar, Arabic English signs kmh',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('dubai-business-bay');
  const dub=hooks.dubai;
  assert.equal(dub.validate.ok,true,
    JSON.stringify(dub.validate.errors));
  assert.ok(dub.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.DUB.burj.h,828,'burj true height');
  assert.ok(sandbox.DUB.burj.x>150&&sandbox.DUB.burj.y>150,
    'burj NE in-graph true site');
  assert.ok(sandbox.dubInWater(sandbox.DUB.lake.x,
    sandbox.DUB.lake.y,0),'Burj Lake is water');
  assert.ok(sandbox.dubInWater(-110,-610,0),
    'canal centreline is water');
  assert.equal(sandbox.dubInWater(0,0,0),false,
    'graph not in canal');
  assert.ok(sandbox.dubOnGreen(sandbox.DUB.lake.x,
    sandbox.DUB.lake.y),'signs culled on lake');
  assert.ok(sandbox.dubOnGreen(sandbox.DUB.metroX,0),
    'signs culled on metro corridor');
  assert.equal(sandbox.dubOnGreen(0,0),false,
    'sign cull does not block the graph');
  assert.ok(Math.abs(sandbox.DUB.frame.w/sandbox.DUB.frame.h-
    390/844)<0.09,'portrait frame, no dead bands');
  assert.ok(sandbox.dubLandmarkScale(0.19)>=0.38,
    'landmark floor at hold, Burj does not vanish');
  const map=sandbox.MAP_REGISTRY.find(
    m=>m.id==='dubai-business-bay');
  assert.equal(map.introZoom,true,'5s whole-city intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // road class normalisation: primary/secondary -> major
  const majors=sandbox.EDGES.filter(
    e=>e.roadClass==='major').length;
  assert.ok(majors>=20,'arterials normalised to major: '+majors);
  assert.ok(sandbox.EDGES.every(e=>
    e.roadClass==='major'||e.roadClass==='minor'),
    'no OSM class leaks into engine');
  // gold supercar player, right-hand, km/h
  const theme=sandbox.THEME_REGISTRY.find(t=>t.id==='dubai');
  assert.equal(theme.player.model,'supercar');
  assert.equal(theme.player.body,'#e8b10e','gold supercar');
  assert.equal(theme.driveSide,'right');
  assert.equal(theme.units,'kmh','UAE units');
  assert.equal(theme.ground,'#62543f','seam tone');
  assert.equal(theme.signText,'BUSINESS BAY · CANAL',
    'sign text in-crop, not Sheikh Zayed Rd');
  // Dubai police white/green supercar, blue lights only
  assert.equal(theme.police.model,'policeSupercar');
  assert.equal(theme.police.body,'#f8fafc','white body');
  assert.equal(theme.police.roof,'#f8fafc','white roof');
  assert.equal(theme.police.stripe,'#047857','green swoosh');
  assert.deepEqual(theme.police.lightBar,
    ['#2563eb','#2563eb'],'blue lights only');
  assert.equal(theme.police.interceptor.body,'#f8fafc',
    'interceptor stays white/green');
  // bilingual names, never OSM class words
  assert.equal(sandbox.chipStreet('unclassified'),
    'Business Bay alley');
  assert.equal(sandbox.chipStreet('شارع المستقبل'),
    'Al Mustaqbal St');
  assert.equal(sandbox.bladeTextFor('شارع المستقبل'),
    'AL MUSTAQBAL ST');
  assert.equal(sandbox.bladeTextFor('unclassified'),'');
  // Dubai archetypes assigned, no leaks
  const bv=hooks.buildings.validate();
  assert.equal(bv.ok,true,JSON.stringify(bv.errors));
  for(const id of ['glassSupertall','sandPodiumTower',
    'whiteShellTower','mallPodium'])
    assert.ok(bv.counts[id]>0,id+' assigned in Dubai');
  for(const id of ['haussmannImmeuble','decoSetback',
    'sandstoneHeritage','ginzaFlagship','stuccoTerrace'])
    assert.equal(bv.counts[id],0,id+' no leak into Dubai');
  const fv=hooks.streetFurniture.validate();
  assert.equal(fv.ok,true,JSON.stringify(fv.errors));
  assert.ok(fv.counts.stop>0,'UAE STOP octagons placed');
  const src=fs.readFileSync(path.join(root,'src/07n-dubai.js'),
    'utf8');
  for(const needle of ['paintDubBlade','paintDubGuide',
    'paintDubSpeed60','paintDubStop','paintDubGiveWay',
    'paintDubNoEntry','paintDubMandatory','paintDubParking',
    'paintDubMetro','paintDubTaxiRank','paintDubCamera',
    'dubOnGreen','drawDubaiTransit','drawDubaiBackdrop',
    'drawDubaiMarkings','drawDubaiGround','burj','canal',
    'metroX','tolerance','BUS','TAXI','المترو'])
    assert.ok(src.includes(needle),needle);
  const render=fs.readFileSync(path.join(root,
    'src/07-render.js'),'utf8');
  assert.ok(render.includes('var fade=190*lk'),
    '190m r3 seam feather includes Dubai');
  assert.ok(render.includes('isDubai?"#62543f"'),
    'detail ground tone matched to Dubai backdrop');
  assert.ok(dub.transit.length>=5,
    'metro + abra + bus + taxi + suv + station');
  for(const kind of ['metro','abra','cityBus','creamTaxi',
    'suv','station'])
    assert.ok(dub.transit.some(v=>v.kind===kind),kind);
});

test('pondicherry city 13/13: intro, White Town grid Promenade lighthouse, yellow auto black canopy, Puducherry police white red, French Tamil blades kmh',()=>{
  const {hooks,sandbox}=loadGame();
  hooks.loadMapById('pondicherry-white-town');
  const pon=hooks.pondicherry;
  assert.equal(pon.validate.ok,true,
    JSON.stringify(pon.validate.errors));
  assert.ok(pon.validate.backdropMB<64,'backdrop canvas budget');
  assert.equal(sandbox.PON.lighthouse.h,29,'old lighthouse h');
  assert.ok(sandbox.PON.lighthouse.x>430&&
    sandbox.PON.lighthouse.x<sandbox.PON.seaX,
    'lighthouse true site on Goubert Avenue');
  assert.ok(sandbox.ponInSea(sandbox.PON.seaX+80,0,0),
    'Bay of Bengal east');
  assert.equal(sandbox.ponInSea(0,0,0),false,'grid not in sea');
  assert.ok(sandbox.ponOnGreen(sandbox.PON.seaX+80,0),
    'signs culled on sea');
  assert.ok(sandbox.ponOnGreen(sandbox.PON.bharathiPark.x,
    sandbox.PON.bharathiPark.y),'signs culled on park');
  assert.equal(sandbox.ponOnGreen(80,120),false,
    'sign cull does not block the grid');
  assert.equal(sandbox.ponDistrict(200,0),'whitetown');
  assert.equal(sandbox.ponDistrict(-300,0),'tamil');
  assert.ok(Math.abs(sandbox.PON.frame.w/sandbox.PON.frame.h-
    390/844)<0.09,'portrait frame, no dead bands');
  assert.ok(sandbox.ponLandmarkScale(0.19)>=0.36,
    'landmark floor at hold');
  const map=sandbox.MAP_REGISTRY.find(
    m=>m.id==='pondicherry-white-town');
  assert.equal(map.introZoom,true,'5s whole-city intro on');
  assert.ok(map.attribution.includes('OpenStreetMap'));
  // saturated yellow auto, black canopy, left-hand, km/h
  const theme=sandbox.THEME_REGISTRY.find(
    t=>t.id==='pondicherry');
  assert.equal(theme.player.model,'autoPondicherry');
  assert.equal(theme.player.body,'#f7c948','saturated yellow');
  assert.equal(theme.player.roof,'#141414','black canopy');
  assert.equal(theme.driveSide,'left');
  assert.equal(theme.units,'kmh','India units');
  assert.equal(theme.ground,'#57503f','seam tone');
  assert.equal(theme.signText,'WHITE TOWN · PROMENADE');
  // Puducherry police white Bolero, red lettering, no brown/teal
  assert.equal(theme.police.model,'policePondicherrySuv');
  assert.equal(theme.police.body,'#f8fafc','white body');
  assert.equal(theme.police.stripe,'#c0392b','red stripe');
  assert.deepEqual(theme.police.lightBar,
    ['#dc2626','#2563eb'],'red/blue bar');
  assert.equal(theme.police.interceptor.body,'#f8fafc');
  // French blades, never OSM class words
  assert.equal(sandbox.chipStreet('unclassified'),
    'White Town alley');
  assert.equal(sandbox.chipStreet('Dumas Street'),'Rue Dumas');
  assert.equal(sandbox.bladeTextFor('Dumas Street'),'RUE DUMAS');
  assert.equal(sandbox.bladeTextFor('unclassified'),'');
  // archetypes assigned, no leaks
  const bv=hooks.buildings.validate();
  assert.equal(bv.ok,true,JSON.stringify(bv.errors));
  for(const id of ['frenchVilla','francoTamilHouse',
    'cafeBoutique','colonialGovt'])
    assert.ok(bv.counts[id]>0,id+' assigned in Pondicherry');
  for(const id of ['haussmannImmeuble','ginzaFlagship',
    'glassSupertall','sandstoneHeritage'])
    assert.equal(bv.counts[id],0,id+' no leak into Pondicherry');
  const fv=hooks.streetFurniture.validate();
  assert.equal(fv.ok,true,JSON.stringify(fv.errors));
  const src=fs.readFileSync(
    path.join(root,'src/07o-pondicherry.js'),'utf8');
  for(const needle of ['paintPonBlade','paintPonDirection',
    'paintPonSpeed30','paintPonNoEntry','paintPonBarricade',
    'ponOnGreen','drawPondicherryTransit',
    'drawPondicherryBackdrop','drawPondicherryMarkings',
    'drawPondicherryGround','lighthouse','gandhi','canalX',
    'PUDUCHERRY POLICE','Rue Dumas','Rue Romain Rolland',
    'Goubert Avenue','BUS'])
    assert.ok(src.includes(needle),needle);
  const render=fs.readFileSync(path.join(root,
    'src/07-render.js'),'utf8');
  assert.ok(render.includes('var fade=190*lk'),
    '190m r3 seam feather includes Pondicherry');
  assert.ok(render.includes('isPondicherry?"#57503f"'),
    'detail ground tone matched to Pondicherry backdrop');
  assert.ok(render.includes('style.model==="autoPondicherry"'),
    'auto painter yellow/black branch, not Delhi green');
  assert.ok(pon.transit.length>=5,'bus share auto scooter');
  for(const kind of ['prtcBus','shareAuto','ambientAuto',
    'scooter','lighthouse'])
    assert.ok(pon.transit.some(v=>v.kind===kind),kind);
});

test('seattle rain: seeded auto, toggle, caps, audio, samples',()=>{
  const {hooks,store,elements}=loadGame();
  hooks.loadMapById('seattle-downtown');
  const rain=hooks.rain;
  assert.deepEqual(rain.kinds,['streaks','puddle','spray','sheen',
    'headlight','siren','cone','reduced']);
  for(const k of rain.kinds)assert.ok(rain.label(k).length>2,k);
  // auto is pure seeded weather: same map+level+date, same sky;
  // Seattle-only (other cities dry on auto at every seed)
  const a=rain.autoFor('seattle-downtown',3,'2027-01-04');
  assert.deepEqual(a,rain.autoFor('seattle-downtown',3,'2027-01-04'));
  for(let d=1;d<=28;d++){
    const date='2027-02-'+String(d).padStart(2,'0');
    assert.equal(rain.autoFor('toronto-downtown',1,date).intensity,0);
    assert.equal(rain.autoFor('mumbai-fort',5,date).label,'dry');
  }
  // distribution over a seeded year of Seattle L1 days stays sane:
  // mostly wet, sometimes dry, heavy is the rare tail
  const counts={dry:0,drizzle:0,rain:0,heavy:0};
  for(let i=0;i<365;i++){
    const d=new Date(2027,0,1+i);
    const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+
      '-'+String(d.getDate()).padStart(2,'0');
    counts[rain.autoFor('seattle-downtown',1,key).label]++;
  }
  assert.ok(counts.dry>40&&counts.dry<150,'dry days '+counts.dry);
  assert.ok(counts.drizzle+counts.rain>180,'wet days '+
    (counts.drizzle+counts.rain));
  assert.ok(counts.heavy>5&&counts.heavy<80,'heavy days '+counts.heavy);
  // toggle cycles auto -> on -> off -> auto and persists the choice
  rain.setMode('auto');
  assert.equal(rain.state.mode,'auto');
  assert.equal(rain.cycle().mode,'on');
  assert.equal(store.get('slipline-rain'),'on');
  assert.equal(elements.get('pauseRainBtn').textContent,'Rain: on');
  assert.equal(rain.cycle().mode,'off');
  assert.equal(rain.cycle().mode,'auto');
  // snapped on = steady rain + wet roads; snapped off = dry
  const on=rain.setMode('on',{snap:true,persist:false});
  assert.equal(on.intensity,0.85);assert.equal(on.wet,0.85);
  assert.equal(on.label,'rain');
  const off=rain.setMode('off',{snap:true,persist:false});
  assert.equal(off.intensity,0);assert.equal(off.wet,0);
  assert.equal(off.counts.spray,0);
  // caps: phone budgets bounded, spray pool finite, quality sheds
  const caps=rain.state.caps;
  assert.ok(caps.streaks>0&&caps.streaks<=150,'streak cap '+caps.streaks);
  assert.ok(caps.spray>0&&caps.spray<=176,'spray cap '+caps.spray);
  assert.ok(caps.puddles>0&&caps.puddles<=72,'puddle cap '+caps.puddles);
  assert.equal(caps.reducedMotion,false);
  // audio: silent dry, capped in rain, ducked while seen
  assert.deepEqual(rain.audioGain(0,36,false),{body:0,patter:0});
  const g=rain.audioGain(0.85,36,false);
  assert.ok(g.body>0.015&&g.body<=0.034,'rain body gain '+g.body);
  assert.ok(g.patter>0&&g.patter<=0.018,'rain patter gain '+g.patter);
  assert.ok(rain.audioGain(0.85,36,true).body<g.body,'ducked under siren');
  assert.ok(rain.audioGain(1,46,false).body<=0.034,'heavy still capped');
  // render layer order in source: reflections under cones, streaks
  // under cone edge, spray under badges (readability contract)
  const render=fs.readFileSync(path.join(root,'src/07-render.js'),'utf8');
  assert.ok(render.indexOf('drawWetReflections')<
    render.indexOf('G._coneEyes=[]'),'reflections under cones');
  assert.ok(render.indexOf('drawRainStreaks(sc,performance.now());\n  /* No cone fill')>0,
    'streaks under cone eye, no cone over rooftops');
  assert.ok(render.indexOf('drawTyreSpray')<
    render.indexOf('ONE threat meter'),'spray under badges');
  const rainSrc=fs.readFileSync(path.join(root,'src/07a-rain.js'),'utf8');
  assert.ok(rainSrc.includes('band=d.y<104'),'HUD band streak fade');
  assert.ok(rainSrc.includes('reduceMotion?20')||
    rainSrc.includes('streaks:20'),'reduced-motion streak cap');
  // Realism round-02 P1-2: spray/reflection visible at speed
  assert.ok(rainSrc.includes('0.30*RAIN.wet'),
    'spray alpha halved, road shows through (round-03 P1-2)');
  assert.ok(rainSrc.includes('r:0.95+Math.random()*0.8'),
    'spray particle radius halved');
  assert.ok(rainSrc.includes('src.speed>=10'),
    'spray fans counted for fast wet sources');
  assert.ok(rainSrc.includes('"255,220,160",0.38*a'),
    'headlight wet reflection streak visible');
});
test('recorded samples + synth SFX: licences, mix, beds, sirens, volume',()=>{
  assert.deepEqual(fs.readdirSync(path.join(root,'audio')).sort(),
    ['CREDITS.md','crash.mp3','engine-drive.wav','engine-idle.wav',
     'engine-rev.mp3','siren.wav','skid.wav']);
  const {sandbox,store}=loadGame();
  for(const name of ['ignition','horn','brake','drift','crash','glass',
    'door','driveby','rain','city','radio','ui'])
    assert.ok(sandbox.SFX_RECIPES.includes(name),name);
  assert.deepEqual(sandbox.sfxBedGains(0.85,false,false),{rain:0,city:0,cityAir:0});
  const dry=sandbox.sfxBedGains(0,false,true);
  assert.equal(dry.rain,0);assert.ok(dry.city>0&&dry.city<=0.02);
  const wet=sandbox.sfxBedGains(0.85,false,true);
  assert.ok(wet.rain>0&&wet.rain<=0.05);
  const ducked=sandbox.sfxBedGains(0.85,true,true);
  assert.ok(ducked.rain<wet.rain&&ducked.city<wet.city,'beds duck while seen');
  assert.equal(sandbox.sirenStyleFor('london-mayfair').kind,'two-tone');
  assert.equal(sandbox.sirenStyleFor('paris-marais').kind,'two-tone');
  assert.equal(sandbox.sirenStyleFor('chennai-anna-salai').kind,'fast-wail');
  assert.equal(sandbox.sirenStyleFor('dubai-business-bay').kind,'yelp');
  assert.equal(sandbox.sirenStyleFor('seattle-downtown').kind,'wail');
  const siren={wailLowHz:650,wailHighHz:1450};
  assert.ok(sandbox.sirenFreqFor({kind:'two-tone'},siren,0.1,false)<
    sandbox.sirenFreqFor({kind:'two-tone'},siren,0.6,false));
  const hard=sandbox.engineParams(24,-14,1.2,false);
  const cruise=sandbox.engineParams(24,0,0,false);
  assert.ok(hard.brakeGain>cruise.brakeGain&&hard.driftGain>cruise.driftGain);
  assert.ok(cruise.intakeGain>0&&hard.exhaustGain>0);
  sandbox.cycleSfxVolume();
  assert.equal(store.get('slipline-sfx-volume'),'0.35');
  sandbox.cycleSfxVolume();
  assert.equal(store.get('slipline-sfx-volume'),'0');
  const credits=fs.readFileSync(path.join(root,'audio/CREDITS.md'),'utf8');
  assert.match(credits,/CC0 1\.0/);assert.match(credits,/CC BY 3\.0/);
  assert.match(credits,/qubodup/);assert.match(credits,/535038/);
  const idle=sandbox.sampleMix(sandbox.engineParams(0,0,0,false),0,false);
  const fast=sandbox.sampleMix(sandbox.engineParams(30,10,0,false),30,false);
  assert.ok(idle.idleGain>idle.driveGain,'idle loop dominates at rest');
  assert.ok(fast.driveGain>fast.idleGain,'drive loop dominates at speed');
  assert.ok(fast.driveRate>idle.driveRate,'pitch rises with rpm');
  assert.ok(sandbox.sampleMix(sandbox.engineParams(30,10,0,true),30,true)
    .driveGain<fast.driveGain,'ducked while seen');
});

test('background music intensity, ducking, volume, licence note',()=>{
  const {sandbox,store}=loadGame();
  assert.equal(sandbox.musicIntensityFor('menu',false,0,0,false),0.28);
  assert.ok(sandbox.musicIntensityFor('playing',false,0,20,false)>
    sandbox.musicIntensityFor('menu',false,0,0,false),'driving > menu');
  assert.ok(sandbox.musicIntensityFor('playing',true,0.5,30,false)>
    sandbox.musicIntensityFor('playing',false,0,30,false),'chase > driving');
  assert.equal(sandbox.musicIntensityFor('playing',true,1,37,true),0,
    'sim silent');
  assert.ok(sandbox.musicGainFor(1,1,true)<
    sandbox.musicGainFor(1,1,false),'ducked while seen');
  assert.equal(sandbox.musicGainFor(1,0,false),0,'volume off = silent');
  assert.ok(sandbox.musicGainFor(1,1,false)<=0.08,'music gain capped');
  assert.ok(sandbox.musicIntensityFor('playing',false,0,20,false,'searching')>0.7,'searching holds tension');
  assert.ok(sandbox.musicGainFor(0.95,0.7,true)>sandbox.musicGainFor(0.6,0.7,false),'chase louder than cruise');
  sandbox.cycleMusicVolume();
  assert.equal(store.get('slipline-music-volume'),'0.35','cycle goes down first');
  sandbox.cycleMusicVolume();
  assert.equal(store.get('slipline-music-volume'),'0');
  const doc=fs.readFileSync(path.join(root,'MUSIC.md'),'utf8');
  assert.match(doc,/Mixkit stock music — REJECTED/);
  assert.match(doc,/not permitted to use Mixkit music in CDs, DVDs, Video/);
  assert.match(doc,/original composition/);
  const src=fs.readFileSync(path.join(root,'src/08-input-ui-save.js'),'utf8');
  assert.ok(!src.includes('mixkit.co/free-stock-music'),'no Mixkit music file');
});

test('car synth params: idle vs redline, drift gate, brake/ABS, bounds',()=>{
  const {sandbox}=loadGame();
  const idle=sandbox.carSynthParams(
    {speedNorm:0,rpm:820,steer:0,slip:0,brake:0,absActive:false});
  const red=sandbox.carSynthParams(
    {speedNorm:1,rpm:7500,steer:0,slip:0,brake:0,absActive:false});
  assert.ok(idle.engineFundHz>32&&idle.engineFundHz<40,'idle fundamental');
  assert.equal(red.engineFundHz,197,'redline fundamental 32+165');
  assert.ok(Math.abs(red.engineHarmHz-red.engineFundHz*2.01)<0.2);
  assert.equal(red.engineFilterHz,2120,'redline cutoff 220+1900');
  assert.equal(red.engineQ,2.2);
  assert.ok(red.engineGain>idle.engineGain,'engine gain rises with rpm');
  assert.ok(red.engineGain<=0.1,'engine gain scaled under sample base');
  assert.equal(idle.roadGain,0,'no road noise at rest');
  assert.ok(red.roadGain>0&&red.roadGain<=0.05,'road gain capped');
  assert.equal(red.roadFreqHz,1230,'road bandpass 280+950');
  /* drift gate: below smoothstep start silent, full slip audible */
  const grip=sandbox.carSynthParams(
    {speedNorm:0.8,rpm:4000,steer:0,slip:0.1,brake:0,absActive:false});
  const drift=sandbox.carSynthParams(
    {speedNorm:0.8,rpm:4000,steer:0,slip:1,brake:0,absActive:false});
  assert.equal(grip.driftGain,0,'drift silent below gate');
  assert.equal(grip.whistleGain,0,'whistle silent below gate');
  assert.ok(drift.driftGain>0.01&&drift.driftGain<=0.03,'screech reduced under scrape');
  assert.ok(drift.whistleGain>0&&drift.whistleGain<=0.025);
  assert.equal(drift.driftQ,9);assert.equal(drift.whistleQ,4);
  assert.ok(Math.abs(drift.whistleSineHz-drift.driftFreqHz*0.88)<0.2);
  assert.ok(Math.abs(drift.whistleTriHz-drift.driftFreqHz*0.905)<0.2);
  /* brake + ABS */
  const coast=sandbox.carSynthParams(
    {speedNorm:0.8,rpm:4000,steer:0,slip:0,brake:0,absActive:false});
  const panic=sandbox.carSynthParams(
    {speedNorm:0.8,rpm:4000,steer:0,slip:0,brake:1,absActive:true});
  const noAbs=sandbox.carSynthParams(
    {speedNorm:0.8,rpm:4000,steer:0,slip:0,brake:1,absActive:false});
  assert.equal(coast.brakeGain,0);
  assert.ok(panic.brakeGain>0&&panic.brakeGain<=0.03,'brake capped');
  assert.equal(panic.absRateHz,15,'ABS LFO 15Hz');
  assert.ok(panic.absDepth>0&&panic.absDepth<=panic.brakeGain*0.8+0.0001,
    'ABS depth never inverts brake gain');
  assert.equal(noAbs.absDepth,0,'no ABS depth without absActive');
  /* turning: pan + droop bounds */
  const left=sandbox.carSynthParams(
    {speedNorm:1,rpm:5000,steer:-1,slip:0,brake:0,absActive:false});
  const right=sandbox.carSynthParams(
    {speedNorm:1,rpm:5000,steer:1,slip:0,brake:0,absActive:false});
  const straight=sandbox.carSynthParams(
    {speedNorm:1,rpm:5000,steer:0,slip:0,brake:0,absActive:false});
  assert.equal(left.pan,-0.35);assert.equal(right.pan,0.35);
  assert.ok(Math.abs(left.pan)<=0.5&&Math.abs(right.pan)<=0.5);
  assert.equal(left.pitchDroop,0.96,'full turnLoad pitch droop');
  assert.equal(left.filterDroop,0.82,'full turnLoad filter droop');
  assert.ok(left.engineFundHz<straight.engineFundHz,'pitch droops in turn');
  assert.ok(left.engineFilterHz<straight.engineFilterHz,'filter droops');
  assert.equal(straight.pan,0);
  /* duck while seen matches sampleMix factor */
  const ducked=sandbox.carSynthParams(
    {speedNorm:1,rpm:7500,steer:0,slip:0,brake:0,absActive:false,duck:true});
  assert.ok(Math.abs(ducked.engineGain-red.engineGain*0.6)<0.001);
  /* out-of-range telemetry clamps, gains stay capped */
  const wild=sandbox.carSynthParams(
    {speedNorm:9,rpm:99999,steer:9,slip:9,brake:9,absActive:true});
  assert.ok(wild.engineGain<=0.1&&wild.roadGain<=0.05&&
    wild.driftGain<=0.06&&wild.brakeGain<=0.03&&
    Math.abs(wild.pan)<=0.5,'all gains capped under wild telemetry');
});
test('car telemetry mapping + audio A/B mode parsing',()=>{
  const {sandbox,store}=loadGame();
  const rest=sandbox.carTelemetryFrom(
    {speed:0,rpm:820,slipAngle:0,turnRate:0,accel:0,duck:false});
  assert.deepEqual(
    {s:rest.speedNorm,steer:rest.steer,slip:rest.slip,
     brake:rest.brake,abs:rest.absActive},
    {s:0,steer:0,slip:0,brake:0,abs:false});
  const cruise=sandbox.carTelemetryFrom(
    {speed:37,rpm:5000,slipAngle:0,turnRate:0,accel:0,duck:false});
  assert.equal(cruise.speedNorm,1,'37 m/s = full speedNorm');
  const drift=sandbox.carTelemetryFrom(
    {speed:24,rpm:4500,slipAngle:0.45,turnRate:1.1,accel:0,duck:false});
  assert.equal(drift.slip,1,'0.45 rad slip = full slip');
  assert.ok(drift.steer>0.5&&drift.steer<=1,'steer blends yaw+slip');
  const panic=sandbox.carTelemetryFrom(
    {speed:24,rpm:3000,slipAngle:0,turnRate:0,accel:-30,duck:true});
  assert.equal(panic.brake,1);assert.equal(panic.absActive,true);
  assert.equal(panic.duck,true);
  const gentle=sandbox.carTelemetryFrom(
    {speed:24,rpm:3000,slipAngle:0,turnRate:0,accel:-10,duck:false});
  assert.ok(gentle.brake>0&&gentle.brake<0.65);
  assert.equal(gentle.absActive,false,'gentle decel is not ABS');
  const slowStop=sandbox.carTelemetryFrom(
    {speed:8,rpm:1500,slipAngle:0,turnRate:0,accel:-30,duck:false});
  assert.equal(slowStop.absActive,false,'hard stop at low speed, no ABS');
  /* mode parsing: query > stored > blend, junk falls through */
  assert.equal(sandbox.carAudioModeFrom('?audio=synth','samples'),'synth');
  assert.equal(sandbox.carAudioModeFrom('?audio=samples',null),'samples');
  assert.equal(sandbox.carAudioModeFrom('','synth'),'synth');
  assert.equal(sandbox.carAudioModeFrom('?audio=loud','bogus'),'blend');
  assert.equal(sandbox.carAudioModeFrom(null,null),'blend');
  assert.deepEqual(sandbox.carAudioModeScales('blend'),
    {synth:0.55,samples:0.7,old:0.35,carEngine:1,rickshaw:0});
  assert.deepEqual(sandbox.carAudioModeScales('synth'),
    {synth:1.25,samples:0,old:0,carEngine:1,rickshaw:0});
  assert.deepEqual(sandbox.carAudioModeScales('samples'),
    {synth:0,samples:1,old:1,carEngine:1,rickshaw:0});
  assert.equal(sandbox.carAudioModeLabel('blend'),'Car sound: Blend');
  /* default blend, button cycle persists */
  assert.equal(sandbox.carAudioMode,'blend');
  sandbox.cycleCarAudioMode();
  assert.equal(sandbox.carAudioMode,'synth');
  assert.equal(store.get('slipline-car-audio-mode'),'synth');
  sandbox.cycleCarAudioMode();
  assert.equal(sandbox.carAudioMode,'samples');
  sandbox.cycleCarAudioMode();
  assert.equal(sandbox.carAudioMode,'blend');
  /* query override at load is session-only: never persisted */
  const q=loadGame('?audio=samples');
  assert.equal(q.sandbox.carAudioMode,'samples');
  assert.equal(q.store.get('slipline-car-audio-mode'),undefined,
    '?audio= must not write localStorage');
  q.sandbox.setCarAudioMode('synth',false);
  assert.equal(q.store.get('slipline-car-audio-mode'),undefined,
    'non-persist set leaves saved choice untouched');
  q.sandbox.setCarAudioMode('synth',true);
  assert.equal(q.store.get('slipline-car-audio-mode'),'synth',
    'button path persists');
});

test('car synth round2: dt invariance, scrape, flyby, rickshaw, old-layer mix',()=>{
  const {sandbox}=loadGame();
  /* P1.1 same physical decel/turn at 30/60/120Hz -> same telemetry */
  const decel=-30,turn=1.8; /* m/s^2, rad/s */
  const tels=[1/30,1/60,1/120].map(dt=>{
    const r=sandbox.carRatesFrom(24,0,24+decel*dt,turn*dt,dt);
    assert.ok(Math.abs(r.accel-decel)<0.01,'accel per second at dt '+dt);
    assert.ok(Math.abs(r.turnRate-turn)<0.001,'turnRate per second');
    return sandbox.carTelemetryFrom({speed:24,rpm:3000,slipAngle:0.2,
      turnRate:r.turnRate,accel:r.accel,duck:false});
  });
  for(const t of tels){
    assert.equal(t.brake,1,'panic brake saturates at any frame rate');
    assert.equal(t.absActive,true,'ABS proxy fires at any frame rate');
    assert.equal(t.steer,tels[0].steer,'steer frame-rate invariant');
  }
  /* hitch clamp: a 1s stall cannot spike accel past the 0.1s clamp */
  const hitch=sandbox.carRatesFrom(24,0,20,0,1);
  assert.equal(hitch.dt,0.1);assert.equal(hitch.accel,-40);
  assert.equal(sandbox.carRatesFrom(24,0,20,0,0).accel,0);
  /* steer A: scrape dominates screech/whistle, silent straight */
  const straight=sandbox.carSynthParams(
    {speedNorm:0.8,rpm:4000,steer:0,slip:0,brake:0,absActive:false});
  assert.equal(straight.scrapeGain,0,'scrape silent straight');
  assert.equal(straight.chatterDepth,0);
  const slide=sandbox.carSynthParams(
    {speedNorm:0.8,rpm:4500,steer:0.5,slip:1,brake:0,absActive:false});
  assert.ok(slide.scrapeGain>slide.driftGain*2,
    'scrape dominates screech at full slip');
  assert.ok(slide.scrapeGain>slide.whistleGain*3,
    'scrape dominates whistle');
  assert.ok(slide.scrapeGain<=0.08,'scrape capped');
  assert.ok(slide.scrapeFreqHz<slide.driftFreqHz,
    'scrape band lower than screech');
  assert.ok(slide.scrapeQ<slide.driftQ,'scrape rougher (lower Q)');
  assert.ok(slide.chatterHz>=11&&slide.chatterHz<=17,
    'chatter LFO in 11-17Hz');
  assert.ok(slide.chatterDepth>0&&
    slide.chatterDepth<slide.scrapeGain,'chatter AM never inverts');
  const midSlide=sandbox.carSynthParams(
    {speedNorm:0.8,rpm:4500,steer:0.5,slip:0.5,brake:0,absActive:false});
  assert.ok(midSlide.chatterHz<slide.chatterHz,
    'chatter rate rises with slip');
  /* duck while seen covers drift/scrape/whistle/brake (P2) */
  const seen=sandbox.carSynthParams(
    {speedNorm:0.8,rpm:4500,steer:0.5,slip:1,brake:1,
     absActive:true,duck:true});
  const unseen=sandbox.carSynthParams(
    {speedNorm:0.8,rpm:4500,steer:0.5,slip:1,brake:1,
     absActive:true,duck:false});
  for(const k of ['driftGain','whistleGain','scrapeGain','brakeGain'])
    assert.ok(Math.abs(seen[k]-unseen[k]*0.6)<0.001,k+' ducked x0.6');
  /* steer B: flyby doppler/gain/pan curve */
  const approach=sandbox.flybyParams(40,18,6);
  const pass=sandbox.flybyParams(0,0,6);
  const recede=sandbox.flybyParams(-40,-18,6);
  assert.ok(approach.pitchRatio>1,'pitch up approaching');
  assert.ok(recede.pitchRatio<1,'pitch drops receding');
  assert.ok(pass.gain>approach.gain&&pass.gain>recede.gain,
    'gain peaks at the pass');
  assert.ok(pass.gain<=0.09,'flyby gain capped');
  assert.ok(approach.pan>0&&recede.pan<0,'pan sign flips through pass');
  assert.equal(pass.pan,0,'pan centred at the pass');
  const slow=sandbox.flybyParams(30,4,6);
  const fast=sandbox.flybyParams(30,36,6);
  assert.ok(fast.fundHz>slow.fundHz,'V6 fundamental rises with rel speed');
  assert.ok(slow.fundHz>=85&&fast.fundHz<=180,'fundamental in V6 band');
  const far=sandbox.flybyParams(90,10,6);
  assert.ok(far.gain<0.01,'far traffic is faint');
  /* steer C: rickshaw pulse scales with rpm, auto-city detection */
  const rIdle=sandbox.rickshawParams({rpm:1100,duck:false});
  const rRev=sandbox.rickshawParams({rpm:3600,duck:false});
  assert.ok(Math.abs(rIdle.pulseHz-1100/60)<0.1,'pulse = rpm/60');
  assert.equal(rRev.pulseHz,60,'pulse clamped to 60Hz chug ceiling');
  assert.ok(rRev.pulseHz>rIdle.pulseHz,'pulse rate scales with rpm');
  assert.ok(rRev.buzzHz>rIdle.buzzHz&&rRev.buzzHz<=900);
  assert.ok(rIdle.buzzHz>=300,'buzz band 300-900Hz');
  assert.ok(rRev.gain>rIdle.gain&&rRev.gain<=0.1,'rickshaw gain capped');
  assert.ok(rIdle.amBaseFrac+rIdle.amDepthFrac<=1,'AM never inverts');
  const autos=sandbox.THEME_REGISTRY
    .filter(t=>sandbox.isAutoCity(t)).map(t=>t.id).sort();
  assert.deepEqual(autos,['chennai','delhi','pondicherry'],
    'auto cities are Chennai/Delhi/Pondicherry');
  const bengaluru=sandbox.THEME_REGISTRY.find(t=>t.id==='bengaluru');
  assert.equal(sandbox.isAutoCity(bengaluru),false,
    'Bengaluru white cab stays a car');
  assert.equal(sandbox.isAutoCity(null),false);
  /* auto mix: rickshaw primary, muscle samples faint, car engine off */
  assert.deepEqual(sandbox.carAudioMixFor('blend',true),
    {synth:0.55,samples:0.12,old:0.35,carEngine:0.15,rickshaw:1});
  assert.deepEqual(sandbox.carAudioMixFor('synth',true),
    {synth:1.25,samples:0,old:0,carEngine:0,rickshaw:1.15});
  assert.deepEqual(sandbox.carAudioMixFor('samples',true),
    {synth:0,samples:0.15,old:0.35,carEngine:0,rickshaw:0.85});
  /* P1.4 old layers: synth off, blend reduced, samples existing */
  assert.equal(sandbox.carAudioMixFor('synth',false).old,0);
  assert.equal(sandbox.carAudioMixFor('blend',false).old,0.35);
  assert.equal(sandbox.carAudioMixFor('samples',false).old,1);
});

test('car synth round3: flyby hook state machine, scripted traffic',()=>{
  const {sandbox}=loadGame();
  /* Player heading 0 (+x ahead), 100ms frames, positions scripted;
     nominal speed/heading fields are present but must be ignored:
     velocity comes from position deltas only. */
  const step=(st,cars,px,py,now,audible=true)=>
    sandbox.flybyStep(st,cars,px,py,0,now,audible,{});
  const car=(x,y)=>({x,y,alpha:1,heading:Math.PI,speed:8});

  /* 1. approach -> pass -> recede -> release past 95m + cooldown */
  {
    const st=sandbox.flybyStateNew(); const a=car(60,6);
    let peak=0,approachPitch=0,recedePitch=0,recedeGain=0;
    let firstGain=null,engagedAt=null,releasedAt=null;
    for(let f=0;f<=95;f++){
      const now=f*100; a.x=60-1.8*f; /* actual vx -18 m/s */
      const out=step(st,[a],0,0,now);
      if(f===0)firstGain=out.gain;
      if(st.engaged&&engagedAt===null)engagedAt=now;
      if(st.engaged)peak=Math.max(peak,out.gain);
      if(a.x>30&&st.engaged)approachPitch=out.pitchRatio;
      if(a.x<-30&&a.x>-50){recedePitch=out.pitchRatio;
        recedeGain=out.gain;
        assert.equal(st.engaged,true,'still engaged receding');}
      if(engagedAt!==null&&!st.engaged&&releasedAt===null)
        releasedAt=now;
    }
    assert.equal(firstGain,0,'no engage before velocity is known');
    assert.ok(engagedAt!==null&&engagedAt<=200,'engages on approach');
    assert.ok(peak>0.07,'gain peaks at the pass: '+peak);
    assert.ok(approachPitch>1,'pitch up approaching');
    assert.ok(recedePitch<1&&recedeGain>0,
      'doppler drop + tail while receding');
    assert.ok(releasedAt!==null,'releases past 95m');
    assert.equal(st.coolUntilMs,releasedAt+2500,
      'range release starts cooldown');
  }

  /* 2. matched speed alongside must release (no indefinite drone),
     and the cooldown then blocks an immediate re-engage */
  {
    const st=sandbox.flybyStateNew(); const a=car(50,6);
    let px=0,matchedAt=null,releasedAt=null,wasEngaged=false;
    let matchedGain=null,taperGain=null;
    for(let f=0;f<=80;f++){
      const now=f*100;
      if(f>0){px+=1.2; /* player 12 m/s */
        a.x+=(matchedAt===null?0.2:1.2);} /* car 2, then matched 12 */
      if(matchedAt===null&&a.x-px<=6)matchedAt=now;
      const out=step(st,[a],px,0,now);
      if(st.engaged)wasEngaged=true;
      if(matchedAt!==null&&matchedGain===null)matchedGain=out.gain;
      if(matchedAt!==null&&now>=matchedAt+300&&taperGain===null)
        taperGain=out.gain;
      if(matchedAt!==null&&wasEngaged&&!st.engaged&&
          releasedAt===null){
        releasedAt=now;
        assert.equal(out.gain,0,'gain zero on matched release');
      }
    }
    assert.equal(wasEngaged,true,'engaged while closing');
    assert.ok(matchedAt!==null&&releasedAt!==null,
      'matched alongside releases');
    assert.ok(releasedAt-matchedAt<=1000,
      'release within 1s of matching, took '+
      (releasedAt-matchedAt)+'ms');
    assert.equal(st.coolUntilMs,releasedAt+2500,
      'quiet release starts cooldown');
    assert.ok(matchedGain>0&&taperGain<matchedGain,
      'gain tapers through quiet window: '+matchedGain+
      ' -> '+taperGain);
  }

  /* 3. both stopped / held car: nominal speed 8, actual ~0,
     never a phantom flyby */
  for(const drift of [0,-0.1]){ /* 0 and 1 m/s actual closing */
    const st=sandbox.flybyStateNew(); const a=car(25,0);
    for(let f=0;f<=30;f++){
      a.x=25+drift*f;
      const out=step(st,[a],0,0,f*100);
      assert.equal(out.gain,0,'no phantom gain, drift '+drift);
      assert.equal(st.engaged,false,'never engages, drift '+drift);
    }
  }
  /* receding car never starts a flyby either (closing > 4 only) */
  {
    const st=sandbox.flybyStateNew(); const a=car(30,6);
    for(let f=0;f<=10;f++){
      a.x=30+1.8*f; /* actual vx +18, closing -18 */
      assert.equal(step(st,[a],0,0,f*100).gain,0,'receding silent');
      assert.equal(st.engaged,false);
    }
  }

  /* 4. despawn exit + switch during cooldown: another closing car
     cannot bypass the 2.5s cooldown, engages only after it */
  {
    const st=sandbox.flybyStateNew(); const a=car(60,6);
    for(let f=0;f<=4;f++){a.x=60-1.8*f;step(st,[a],0,0,f*100);}
    assert.equal(st.engaged,true,'engaged before despawn');
    const gone=step(st,[],0,0,500); /* despawn */
    assert.equal(gone.gain,0);assert.equal(st.engaged,false);
    assert.equal(st.coolUntilMs,3000,'despawn starts cooldown');
    const b=car(60,6); let engagedAt=null;
    for(let f=6;f<=40;f++){
      const now=f*100; b.x=60-1.8*(f-6); /* closing 18 throughout */
      const out=step(st,[b],0,0,now);
      if(now<3000){
        assert.equal(out.gain,0,'cooldown blocks switch at '+now);
        assert.equal(st.engaged,false);
      }
      if(st.engaged&&engagedAt===null)engagedAt=now;
    }
    assert.ok(engagedAt!==null&&engagedAt>=3000,
      'engages after cooldown, at '+engagedAt);
  }
  /* duck (seen) exit also releases with cooldown */
  {
    const st=sandbox.flybyStateNew(); const a=car(60,6);
    for(let f=0;f<=4;f++){a.x=60-1.8*f;step(st,[a],0,0,f*100);}
    assert.equal(st.engaged,true);
    assert.equal(step(st,[a],0,0,500,false).gain,0,'duck silent');
    assert.equal(st.engaged,false,'duck releases');
    assert.equal(st.coolUntilMs,3000,'duck starts cooldown');
    a.x=60-1.8*6;
    assert.equal(step(st,[a],0,0,600).gain,0,
      'no instant re-engage after duck');
    assert.equal(st.engaged,false);
  }

  /* 5. nearer matched car must not cut an engaged flyby */
  {
    const st=sandbox.flybyStateNew();
    const a=car(60,6),b=car(0,8); /* b nearer, stopped/matched */
    let sawB=false;
    for(let f=0;f<=95;f++){
      a.x=60-1.8*f;
      const cars=a.x<45?[b,a]:[a]; /* b appears nearer mid-flyby */
      if(cars.length>1)sawB=true;
      const out=step(st,cars,0,0,f*100);
      if(sawB&&Math.hypot(a.x,a.y)<95){
        assert.equal(st.car,a,'engaged car tracked by identity');
        assert.equal(st.engaged,true,'nearer car does not cut');
        assert.ok(out.gain>0,'gain holds through nearer car');
      }
    }
    assert.equal(st.engaged,false,'releases only past 95m');
  }

  /* 6. recycle (alpha reset) and teleport exits release+cooldown */
  for(const mode of ['alpha','teleport']){
    const st=sandbox.flybyStateNew(); const a=car(60,6);
    for(let f=0;f<=4;f++){a.x=60-1.8*f;step(st,[a],0,0,f*100);}
    assert.equal(st.engaged,true,mode+': engaged first');
    if(mode==='alpha')a.alpha=0; else a.x=-200;
    assert.equal(step(st,[a],0,0,500).gain,0,mode+' silent');
    assert.equal(st.engaged,false,mode+' releases');
    assert.equal(st.coolUntilMs,3000,mode+' starts cooldown');
  }
});

test('police never start too close (all cities, L1-L20)',()=>{
  const {hooks}=loadGame();
  for(const m of hooks.registry){
    hooks.loadMapById(m.id);
    for(let lv=1;lv<=20;lv++){
      for(const seed of [1,42,2027]){
        hooks.startLevel(lv,{seed,sim:true});
        const s=hooks.state;
        assert.ok(s.police.length>0,`${m.id} L${lv} has police`);
        for(const p of s.police)
          assert.ok(p.dist>=270,
            `${m.id} L${lv} seed${seed} police ${p.dist}m from player at start`);
        // No instant sighting: eye stays zero through spawn grace.
        for(let t=0;t<105;t++)hooks.step(1/30);
        for(const p of hooks.state.police)
          assert.equal(p.eye,0,`${m.id} L${lv} seed${seed} eye in grace`);
      }
    }
  }
});

test('landmark plan forms at district zoom (to9 loop 3)',()=>{
  const read=f=>fs.readFileSync(path.join(root,f),'utf8');
  const render=read('src/07-render.js');
  // shared quiet label, district band only, no marker/legend
  assert.ok(render.includes('function drawLandmarkLabel'));
  assert.ok(render.includes('sc<0.3||sc>1.25'),
    'labels district band only, never gameplay');
  for(const label of ['SPACE NEEDLE','MEMORIAL STADIUM','GREAT WHEEL'])
    assert.ok(render.includes(label),label);
  assert.ok(render.includes('rounded grandstand bowl'),
    'Memorial is a bowl plan, not a slab rectangle');
  assert.ok(render.includes('roof material: parapet inset'),
    'plan blocks carry roof material, never blank slabs');
  const paris=read('src/07l-paris.js');
  assert.ok(paris.includes('TRUE TOP-VIEW plan'),'Eiffel plan form');
  assert.ok(paris.includes('EIFFEL TOWER'));
  assert.ok(!paris.includes('splayed legs: feet'),
    'Eiffel elevation silhouette gone');
  const sydney=read('src/07m-sydney.js');
  assert.ok(sydney.includes('stepped harbour-point podium'));
  assert.ok(sydney.includes('OPERA HOUSE'));
  const nyc=read('src/07j-newyork.js');
  assert.ok(nyc.includes('chamfered Art Deco corners'));
  assert.ok(nyc.includes('EMPIRE STATE'));
  const london=read('src/07i-london.js');
  assert.ok(london.includes('Palace in plan'));
  assert.ok(london.includes('WESTMINSTER'));
  assert.ok(london.includes('LONDON EYE'));
  assert.ok(london.includes('capsules ON the rim'),
    'Eye capsules ride the rim, never detached dots');
  const dubai=read('src/07n-dubai.js');
  assert.ok(dubai.includes('three-petal'));
  assert.ok(dubai.includes('BURJ KHALIFA'));
  assert.ok(!dubai.includes('tapered needle tiers, spiral setback'),
    'Burj elevation triangle gone');
  // round-02 P1s: identity without the label, no dominant slab
  assert.ok(paris.includes('converging apron paths'),
    'Eiffel apron paths funnel to the piers');
  assert.ok(paris.includes('sc*1.72'),
    'Eiffel plan grown at district zoom');
  assert.ok(paris.includes('no green slabs'),
    'Paris gardens desaturated with a path grid');
  assert.ok(dubai.includes('three offset roof volumes'),
    'Dubai mall split, not one slab');
  assert.ok(dubai.includes('skylight clusters'),
    'mall skylights are clusters, not full-width stripes');
  assert.ok(nyc.includes('crown glow halved'),
    'Empire glow no longer washes out the tiers');
  assert.ok(nyc.includes('nycTower(em.x,em.y,120,87'),
    'Empire footprint +15%');
  // other-8 sample: worst same-pattern slabs fixed
  const pondy=read('src/07o-pondicherry.js');
  assert.ok(pondy.includes('lighthouse 1836 in plan'),
    'Pondicherry lighthouse is a plan form');
  assert.ok(!pondy.includes('striped tower, lamp room, beam'),
    'lighthouse elevation pictogram gone');
  const delhi=read('src/07e-delhi.js');
  assert.ok(delhi.includes('gate grown ~1.55x'),
    'India Gate readable at district zoom');
  const toronto=read('src/07c-toronto.js');
  assert.ok(toronto.includes('pod/feet grow at district'),
    'CN Tower not dwarfed by the dome at district zoom');
  // round-03 final cap P1s: Tokyo/Chennai identity, Delhi arch,
  // Pondicherry beam, Eye/Wheel convention, labels everywhere
  const tokyo=read('src/07k-tokyo.js');
  assert.ok(tokyo.includes('pale Ginza apron'),'Ginza hero apron');
  assert.ok(tokyo.includes('clock grown in the district band'));
  assert.ok(tokyo.includes('"GINZA"')&&tokyo.includes('"SKYTREE"')
    &&tokyo.includes('"TOKYO TOWER"'),'Tokyo labels');
  const chennai=read('src/07g-chennai.js');
  assert.ok(chennai.includes('LIC grown in the district band'));
  assert.ok(chennai.includes('domes/minarets grown'));
  assert.ok(chennai.includes('"LIC BUILDING"')
    &&chennai.includes('"THOUSAND LIGHTS"'),'Chennai labels');
  assert.ok(delhi.includes('arch curve in plan'),
    'India Gate arch reads, not a dumbbell');
  assert.ok(delhi.includes('"INDIA GATE"'),'Delhi label');
  assert.ok(pondy.includes('beam fixed seaward'),
    'lighthouse beam visible in frame');
  assert.ok(pondy.includes('"LIGHTHOUSE"'),'Pondicherry label');
  assert.ok(london.includes('one wheel form everywhere'),
    'Eye/Wheel convention standardised');
  assert.ok(london.includes('desaturated sage, path grid'),
    'South Bank park is not a green slab');
  // label policy: every one of the 14 cities labels its hero
  for(const [f,label] of [['src/07c-toronto.js','CN TOWER'],
    ['src/07d-mumbai.js','GATEWAY OF INDIA'],
    ['src/07f-bengaluru.js','VIDHANA SOUDHA'],
    ['src/07h-lasvegas.js','SPHERE']])
    assert.ok(read(f).includes('"'+label+'"'),label+' label');
});

test('audio survives iOS interruption + every city has live engine/siren/music paths',()=>{
  const {sandbox,hooks}=loadGame();
  // Root cause of "Seattle OK, other cities silent": iOS parks the
  // context in "interrupted", and resume checks only knew
  // "suspended", so no tap ever revived it after the first city.
  assert.equal(sandbox.audioNeedsResume('interrupted'),true);
  assert.equal(sandbox.audioNeedsResume('suspended'),true);
  assert.equal(sandbox.audioNeedsResume('running'),false);
  assert.equal(sandbox.audioNeedsResume('closed'),false);
  sandbox.userGestured=true;
  let resumes=0;
  sandbox.AC={state:'interrupted',
    resume(){resumes++;this.state='running';return Promise.resolve();}};
  assert.equal(sandbox.resumeAudio(true),true,'gesture revives interrupted ctx');
  assert.equal(sandbox.AC.state,'running');
  assert.equal(sandbox.resumeAudio(true),false,'running ctx left alone');
  assert.equal(resumes,1);
  sandbox.AC=null;
  // One broken audio layer must not kill the others or frame().
  let ran=false;
  sandbox.guardAudioLayer('gate-throw',()=>{throw new Error('boom');});
  sandbox.guardAudioLayer('gate-ok',()=>{ran=true;});
  assert.equal(ran,true,'layer after a throwing layer still runs');
  // Per city: engine params, siren style/freq and blend mix all
  // produce nonzero audible paths (rickshaw cities included).
  assert.equal(hooks.registry.length,14);
  for(const m of hooks.registry){
    const theme=sandbox.themeById(m.themeId);
    assert.ok(theme&&theme.engine&&theme.siren,m.id+' theme audio');
    const ep=sandbox.engineParams(20,4,0.2,true,theme.engine);
    assert.ok(ep.gain>0&&ep.freq>0,m.id+' engine gain/freq');
    const style=sandbox.sirenStyleFor(m.id);
    assert.ok(['wail','fast-wail','two-tone','yelp'].includes(style.kind),
      m.id+' siren style '+style.kind);
    const f=sandbox.sirenFreqFor(style,theme.siren,0.3,false);
    assert.ok(f>=theme.siren.wailLowHz&&f<=theme.siren.wailHighHz,
      m.id+' siren freq in range');
    const mix=sandbox.carAudioMixFor('blend',sandbox.isAutoCity(theme));
    const enginePath=mix.synth*mix.carEngine+mix.samples+mix.old+mix.rickshaw;
    assert.ok(enginePath>0,m.id+' blend engine path nonzero');
    assert.ok(sandbox.musicGainFor(
      sandbox.musicIntensityFor('playing',true,0.5,25,false),0.7,true)>0,
      m.id+' music path nonzero');
  }
});

test('district fabric coherence: neighbours share roof family + lot kind',()=>{
  const {sandbox}=loadGame('');
  const stats=sandbox.fabricStats();
  // Random per-cell picks score ~1/6=0.167; district fields must
  // keep most neighbours in the same family/use (confetti gate).
  assert.ok(stats.roofNeighbourSame>0.62,
    'roof neighbour agreement '+stats.roofNeighbourSame);
  assert.ok(stats.lotNeighbourSame>0.68,
    'lot neighbour agreement '+stats.lotNeighbourSame);
  // Round 02 P1-2: value smoothing gate. Neighbour value delta is
  // capped by the 280m value field, not a per-parcel hash (the
  // waffle). Random tone hashes scored mean ~0.1+.
  assert.ok(stats.valueDeltaMean<0.02,
    'value neighbour delta mean '+stats.valueDeltaMean);
  assert.ok(stats.valueDeltaP95<0.04,
    'value neighbour delta p95 '+stats.valueDeltaP95);
  assert.ok(stats.valueDeltaMax<0.075,
    'value neighbour delta max '+stats.valueDeltaMax);
  // Parks only inside vegetation cluster cores; canopy masses
  // only there too (P1-3/P1-4: no isolated dots, no green wash).
  for(let x=-900;x<900;x+=37)for(let y=-900;y<900;y+=37){
    if(sandbox.fabricLotKind(x,y,0.1)===1)
      assert.ok(sandbox.fabricGreen(x,y)>0.64,'park outside green core');
    if(sandbox.fabricInCanopy(x,y))
      assert.ok(sandbox.fabricGreen(x,y)>0.62,'canopy outside green core');
  }
  // Round 03 P1-1/P1-3 seam + palette: bright and dark backdrop
  // palettes land near one seam value (detail mean), warm vs cool
  // keep hue separation (identity by hue, not washed value).
  assert.ok(stats.seamValueDelta<34,
    'backdrop seam value delta '+stats.seamValueDelta);
  assert.ok(stats.brightMean<118&&stats.darkMean>58,
    'seam means bright '+stats.brightMean+' dark '+stats.darkMean);
  assert.ok(stats.hueSeparation>26,
    'warm/cool hue separation '+stats.hueSeparation);
  // Round 03 P1-2 street alignment: near a street the parcel
  // orientation follows it; on the carriageway it is suppressed;
  // far from the graph the district fallback carries.
  const {hooks,sandbox:sb2}=loadGame('');
  hooks.loadMapById('seattle-downtown');
  const e=sb2.EDGES.reduce((m,x)=>x.len>m.len?x:m,sb2.EDGES[0]);
  const a=sb2.NODES[e.a],b=sb2.NODES[e.b];
  const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  const streetAng=Math.atan2(b.y-a.y,b.x-a.x);
  const px=-(b.y-a.y)/e.len,py=(b.x-a.x)/e.len;
  const nearAng=sb2.fabricStreetAngle(mx+px*40,my+py*40,0);
  const orientDiff=Math.abs(Math.sin(nearAng-(-streetAng)));
  assert.ok(orientDiff<0.22,'parcel not street-aligned '+orientDiff);
  assert.equal(sb2.fabricOnRoad(mx,my),true,'parcel on road kept');
  assert.equal(sb2.fabricOnRoad(mx+px*55,my+py*55),false,
    'parcel beside road suppressed');
  assert.ok(Math.abs(sb2.fabricStreetAngle(9000,9000,0.3)-0.3)<=0.035,
    'far parcel lost district fallback');
  assert.ok(Math.abs(sb2.fabricRowShift(460,46))<=46*0.43,
    'row stagger unbounded');
  // Tilt is street-parallel: bounded and locally smooth.
  for(let x=-900;x<900;x+=53)for(let y=-900;y<900;y+=53){
    const a=sandbox.fabricAngleJitter(x,y);
    assert.ok(Math.abs(a)<=0.035,'tilt bound '+a);
    assert.ok(Math.abs(a-sandbox.fabricAngleJitter(x+42,y))<0.02,
      'tilt neighbour jump');
  }
});

test('intro zoom LOD continuity: no empty mid-zoom, shared table, no skip',()=>{
  const {hooks,sandbox}=loadGame();
  const lod=sandbox.topviewLod;
  // Dive sample scales (typical city t=0,1.25,2.5,3.75,5): real
  // structure present at every frame, next layer already arriving.
  assert.ok(lod(0.19).backdrop>0.99,'hold: backdrop city whole');
  assert.ok(lod(0.31).detail>=0.15&&lod(0.31).roadMajor>=0.15,
    't1.25 fabric+major roads arriving, not backdrop filler only');
  // Round-02 P1 overshoot: majors capped through district scale
  // (alpha 0.75-0.85, width ~0.55 at sc 0.68-0.74), full by
  // street scale; detail/minors/canopy still resident at t2.5.
  assert.ok(lod(0.68).detail>=0.99&&
    lod(0.68).roadMajor>=0.75&&lod(0.68).roadMajor<=0.85&&
    lod(0.74).roadMajor<=0.86&&
    lod(0.68).roadWidth>=0.5&&lod(0.68).roadWidth<=0.6&&
    lod(0.74).roadWidth<=0.62&&
    lod(0.68).roadMinor>=0.4&&lod(0.68).topLayer>=0.3,
    't2.5 detail resident, majors capped not black spaghetti');
  assert.ok(lod(1.2).roadMajor>=0.99&&lod(1.25).roadWidth>=0.99,
    'majors full alpha/width by street scale');
  // Round-02 P1 ghosting: backdrop whole outside the graph,
  // suppressed inside it at district scale (effective ~0.5-0.65
  // at sc 0.68-0.74, was 0.92-0.94 double exposure).
  for(const sc of [0.68,0.74]){
    const inside=lod(sc).backdrop*(1-lod(sc).backdropSuppress);
    assert.ok(inside>=0.5&&inside<=0.65,
      'backdrop inside detail sc '+sc+': '+inside);
    assert.ok(lod(sc).backdrop>=0.9,
      'backdrop outside graph thinned at sc '+sc);
  }
  assert.equal(lod(0.19).backdropSuppress<0.02,true,
    'suppression at hold scale');
  assert.equal(lod(2.81).backdropSuppress,0);
  // Round-02 P1 seam: road taper at the graph edge (Toronto,
  // the ex-fork city), full in the interior and at gameplay.
  hooks.loadMapById('toronto-downtown');
  const tb=sandbox.currentMap.bounds;
  const taper=sandbox.introEdgeTaper;
  assert.ok(taper(tb.minX,(tb.minY+tb.maxY)/2,0.94)<0.15,
    'road stub hard at graph edge');
  assert.ok(taper(tb.minX+60/0.94,(tb.minY+tb.maxY)/2,0.94)>0.85,
    'road still tapered 60px inside edge');
  assert.equal(taper((tb.minX+tb.maxX)/2,(tb.minY+tb.maxY)/2,0.68),1);
  assert.equal(taper(tb.minX,(tb.minY+tb.maxY)/2,2.81),1,
    'taper leaks into gameplay');
  assert.ok(lod(1.51).backdrop>0.15&&lod(1.51).backdrop<0.5&&
    lod(1.51).markings>=0.75,
    't3.75 backdrop leaving, outside-graph fabric not void/ghost');
  assert.equal(lod(2.81).backdrop,0);
  assert.equal(lod(2.81).detail,1);
  assert.equal(lod(2.81).roadMajor,1);
  assert.equal(lod(2.81).roadWidth,1);
  // No empty band anywhere in the dive: fabric coverage and road
  // hierarchy coverage never dip (overlap, not hand-off gaps).
  // Road floor is the round-02 major cap (0.82), not opaque.
  let prevLod=lod(0.15);
  for(let sc=0.15;sc<=2.82;sc+=0.01){
    const l=lod(sc);
    assert.ok(Math.max(l.backdrop,l.detail)>=0.9,
      'fabric gap at sc '+sc.toFixed(2));
    assert.ok(Math.max(l.roadMajor,l.arterial)>=0.8,
      'road gap at sc '+sc.toFixed(2));
    assert.ok(l.roadMinor<=l.roadMajor+1e-9,'minor ahead of major');
    assert.ok(Math.abs(l.backdropSuppress-
      prevLod.backdropSuppress)<0.08,
      'backdropSuppress pops at sc '+sc.toFixed(2));
    prevLod=l;
  }
  // One shared LOD table for every city: no per-city backdrop fork,
  // no shore-alpha floor pop, detail cross-fade not theme-list gated
  // (Toronto/Mumbai stamped opaque before to9-intro).
  const src=fs.readdirSync(path.join(root,'src'))
    .map(f=>fs.readFileSync(path.join(root,'src',f),'utf8')).join('\n');
  assert.ok(!src.includes('1-lodSmooth(sc,1.35,2.75)'),
    'per-city backdrop LOD fork remains');
  assert.ok(!src.includes('Math.max(0.55,topviewLod'),
    'shore alpha floor pop remains');
  assert.ok(src.includes('if(sc<1.5&&currentTheme)'),
    'detail cross-fade must cover every city');
  // Round-02 seam/ghosting wiring is shared, not per-city:
  // feathered inside-suppression after every backdrop, road
  // taper in the shared road pass + junction discs.
  assert.ok(src.includes('drawBackdropInsideSuppression(sc)'),
    'backdrop inside-suppression not wired');
  assert.ok((src.match(/introEdgeTaper\(/g)||[]).length>=3,
    'road edge taper not wired in road pass + junctions');
  // 5s, no tap skip: duration fixed, input guards stay in place.
  assert.ok(src.includes('dur:5000'),'intro duration changed');
  const input=fs.readFileSync(
    path.join(root,'src','08-input-ui-save.js'),'utf8');
  assert.ok((input.match(/introZoom.*no skip/g)||[]).length>=4,
    'no-skip input guards removed');
});
test('human tuning: degraded driver deterministic, meter multipliers clamped',()=>{
  const {hooks,sandbox}=loadGame();
  const a=hooks.simulate({level:1,runs:3,seed:42,driver:'degraded'});
  const b=hooks.simulate({level:1,runs:3,seed:42,driver:'degraded'});
  assert.equal(a.driver,'degraded');
  const strip=o=>JSON.stringify(o,(k,v)=>/model/i.test(k)?undefined:v);
  assert.equal(strip(a),strip(b),'degraded sim must be seeded-deterministic');
  // Multiplier clamp: no city/level data may push the catch meter
  // outside TUNING bounds (old L1/L2 bustRateMult 3-4.5, cap 0.45).
  for(const m of hooks.registry){
    hooks.loadMapById(m.id);
    for(const lv of hooks.levelsInfo){
      assert.ok(lv.bustRateMult>=sandbox.TUNING.bustRateMultMin&&
        lv.bustRateMult<=sandbox.TUNING.bustRateMultMax,
        `${m.id} L${lv.level} bustRateMult ${lv.bustRateMult} unclamped`);
      assert.ok(lv.singleCopFillCap>=sandbox.TUNING.singleCopFillCapMin&&
        lv.singleCopFillCap<=sandbox.TUNING.singleCopFillCapMax,
        `${m.id} L${lv.level} singleCopFillCap ${lv.singleCopFillCap} unclamped`);
      assert.ok(lv.bustDrainMult>=sandbox.TUNING.bustDrainMultMin&&
        lv.bustDrainMult<=sandbox.TUNING.bustDrainMultMax,
        `${m.id} L${lv.level} bustDrainMult ${lv.bustDrainMult} unclamped`);
    }
  }
});

test('contact: traffic bump vs clean pass vs chase vs non-chase',()=>{
  const {hooks}=loadGame();
  hooks.startLevel(1);
  const G=hooks.contact.game(),p=G.player;
  G.phase='playing';G.time=10;G.sim=true;
  p.x=0;p.y=0;p.heading=0;p.speed=37;p._laneOff=6;
  const mkCar=(x,y,heading=0)=>({x,y,heading,alpha:1,style:{shape:'sedan'},
    _laneOff:6,_yieldShift:0,speed:8,clearing:false,holding:true});
  // clean pass: centres 11.6m apart, no contact, no tax in chase
  G.seenNow=true;G.busted=0.2;G.slowUntil=0;G.bumpGraceUntil=0;
  let car=mkCar(0,11.6);
  assert.equal(hooks.contact.trafficContact(car).contact,false);
  assert.equal(hooks.contact.applyTrafficContact(car),null);
  assert.equal(p.speed,37);assert.equal(G.busted,0.2);
  // actual contact during chase: slow + meter damage, traffic frees
  car=mkCar(0,0);
  assert.equal(hooks.contact.trafficContact(car).contact,true);
  assert.equal(hooks.contact.applyTrafficContact(car),'bump');
  assert.equal(p.speed,16);assert.ok(Math.abs(G.busted-0.25)<1e-9);
  assert.ok(car._freeUntil>G.time&&car.clearing);
  // anti-chain grace: second contact inside window, no re-tax
  p.speed=37;const car2=mkCar(0,0);
  assert.equal(hooks.contact.applyTrafficContact(car2),'yield');
  assert.equal(p.speed,37);assert.ok(Math.abs(G.busted-0.25)<1e-9);
  // non-chase contact: yield only, never punishment
  G.seenNow=false;G.bumpGraceUntil=0;G.slowUntil=0;p.speed=37;
  const car3=mkCar(0,0);
  assert.equal(hooks.contact.applyTrafficContact(car3),'yield');
  assert.equal(p.speed,37);assert.ok(Math.abs(G.busted-0.25)<1e-9);
  assert.ok(car3._freeUntil>G.time);
});

test('contact: shunt rear-quarter vs head-on, threading reward',()=>{
  const {hooks}=loadGame();
  hooks.startLevel(1);
  const G=hooks.contact.game(),p=G.player;
  G.phase='playing';G.time=20;G.sim=true;G.seenNow=true;
  p.x=-8;p.y=4;p.heading=0;p.speed=37;p._laneOff=6;
  G.busted=0.3;G.slowUntil=0;G.bumpGraceUntil=0;
  // clip police rear quarter: police slowed, player free
  const pol={x:0,y:0,heading:0,speed:30,_laneOff:6,flankSide:1};
  assert.equal(hooks.contact.shuntOutcome(pol),'rear-quarter');
  assert.equal(hooks.contact.applyShunt(pol),true);
  assert.ok(pol.speed<14&&pol.shuntSlowUntil>G.time);
  assert.equal(p.speed,37);assert.equal(G.busted,0.3);
  // dead-astern tail is not a shunt (ram keeps that job)
  p.x=-9;p.y=0;
  const tail={x:0,y:0,heading:0,speed:38,_laneOff:6,flankSide:1};
  assert.equal(hooks.contact.shuntOutcome(tail),null);
  // head-on contact costs the player
  p.x=0;p.y=0;p.speed=37;
  const head={x:0,y:-12,heading:Math.PI,speed:30,_laneOff:6,flankSide:1};
  assert.equal(hooks.contact.shuntOutcome(head),'head-on');
  assert.equal(hooks.contact.applyShunt(head),true);
  assert.equal(p.speed,15);assert.ok(G.busted>0.3);
  // threading: clean tight pass in chase pays once, no contact
  G.bumpGraceUntil=0;G.busted=0.3;p.x=0;p.y=0;p.heading=0;p.speed=37;
  const car={x:0,y:8.5,heading:0,alpha:1,style:{shape:'sedan'},
    _laneOff:6,_yieldShift:0,speed:8};
  assert.equal(hooks.contact.trafficContact(car).contact,false);
  assert.equal(hooks.contact.applyTrafficContact(car),null); // armed
  car.x=-12; // pass complete
  assert.equal(hooks.contact.applyTrafficContact(car),'thread');
  assert.equal(G.threading,1);assert.equal(G.threadScore,150);
  assert.ok(G.busted<0.3);
  // contact pass never also claims threading
  const carB={x:0,y:0,heading:0,alpha:1,style:{shape:'sedan'},
    _laneOff:6,_yieldShift:0,speed:8,_threadArmed:true};
  G.bumpGraceUntil=0;
  assert.equal(hooks.contact.applyTrafficContact(carB),'bump');
  assert.equal(G.threading,1);
});

test('overlap: stable pass side, draw order, separation',()=>{
  const {hooks}=loadGame();
  hooks.startLevel(1);
  const G=hooks.contact.game(),p=G.player;
  p.x=0;p.y=0;p.heading=0;p._laneOff=6;
  const pol={x:0,y:0.5,heading:0,speed:30,_laneOff:6,flankSide:1,
    edge:p.edge};
  const s1=hooks.contact.policePassShift(pol);
  pol.y=-0.5; // lateral crosses zero mid-pass: side must hold
  const s2=hooks.contact.policePassShift(pol);
  assert.ok(Math.sign(s1)===Math.sign(s2)&&Math.abs(s1-s2)<2,
    `pass side held ${s1} -> ${s2}`);
  // stable draw order by id, array order churn does not reorder
  G.police=[{x:0,y:0},{x:5,y:0},{x:9,y:0}];
  assert.deepEqual(hooks.contact.drawOrder(),[0,1,2]);
  G.police.reverse();
  assert.deepEqual(hooks.contact.drawOrder(),[0,1,2]);
  // separation pushes stacked police apart, player never moved
  G.police=[{x:0,y:0,_stableId:0},{x:0,y:0,_stableId:1}];
  const sep=hooks.contact.policeSeparation(G.police[0]);
  assert.ok(Math.hypot(sep[0],sep[1])>0.5,'stacked police separate');
  assert.equal(p.x,0);assert.equal(p.y,0);
  const render=fs.readFileSync(path.join(root,'src/07-render.js'),'utf8');
  assert.match(render,/policeDrawOrder\(\)\.forEach/);
  assert.ok(!/nitro|laneSwap|lane-swap/i.test(render),'no nitro/lane-swap');
});

test('levels L1-L100 per city, scaling caps, unlock isolation',()=>{
  const {hooks,store}=loadGame();
  for(const m of hooks.registry){
    hooks.loadMapById(m.id);
    assert.equal(hooks.levels.length,100,m.id);
  }
  hooks.loadMapById('seattle-downtown');
  const lv=hooks.levels;
  assert.equal(lv[99].boss,true,'L100 boss');
  assert.equal(lv[29].boss,true,'L30 boss');
  for(const l of lv){
    assert.ok(l.police>=1&&l.police<=6,'count capped '+l.police);
  }
  const l21=lv[20],l50=lv[49],l100=lv[99];
  assert.ok(l100.reactionSec>=0.13&&l100.reactionSec<l21.reactionSec);
  assert.ok(l100.coneRange<=165&&l100.coneRange>l21.coneRange);
  assert.ok(l100.mistakeRate>=0.025);
  assert.ok(l50.headline&&l100.headline);
  // sawtooth: district opener breathes vs previous test level
  assert.ok(lv[25].reactionSec>lv[24].reactionSec,
    'L26 opener easier reaction than L25 test');
  // unlock + remembered level persist per city, no leak
  const keyOf=id=>hooks.registry.find(m=>m.id===id).saveKey;
  store.set(keyOf('seattle-downtown'),
    JSON.stringify({unlocked:42,best:{},lastLevel:17}));
  store.set(keyOf('tokyo-ginza'),
    JSON.stringify({unlocked:3,best:{},lastLevel:2}));
  assert.equal(hooks.cityLevelFor('tokyo-ginza'),2);
  hooks.loadMapById('seattle-downtown');
  assert.equal(hooks.cityLevelFor('seattle-downtown'),17);
  assert.equal(hooks.continueLevel(),17);
});

test('city picker order, daily fixed, install + slip gates',()=>{
  const {hooks,store}=loadGame();
  // previous played wins first in picker order
  store.set('slipline-played-city','paris-marais');
  assert.equal(hooks.cityOrder()[0],'paris-marais');
  assert.equal(new Set(hooks.cityOrder()).size,hooks.registry.length);
  // daily is date-fixed: same city/level/seed every call that day
  const d1=hooks.dailyChallenge(new Date(2027,0,2));
  const d2=hooks.dailyChallenge(new Date(2027,0,2,23,59));
  assert.deepEqual(d1,d2);
  assert.ok(d1.level>=1&&d1.level<=40);
  assert.ok(hooks.registry.some(m=>m.id===d1.mapId));
  const d3=hooks.dailyChallenge(new Date(2027,0,3));
  assert.notEqual(d3.code,d1.code);
  // PWA: manifest + icons, no service worker, no account
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.match(html,/rel="manifest"/);
  assert.match(html,/apple-touch-icon/);
  assert.ok(!/serviceWorker/.test(html),'no SW in html');
  const manifest=JSON.parse(fs.readFileSync(
    path.join(root,'manifest.webmanifest'),'utf8'));
  assert.equal(manifest.display,'standalone');
  assert.ok(manifest.icons.length>=3);
  for(const icon of manifest.icons)
    assert.ok(fs.existsSync(path.join(root,icon.src)),icon.src);
  const ui=fs.readFileSync(path.join(root,'src/08-input-ui-save.js'),'utf8');
  assert.match(ui,/beforeinstallprompt/);
  assert.match(ui,/slipline-install-prompt-seen/);
  assert.ok(!/serviceWorker\\.register/.test(ui),'no SW registration');
  // busted slip: dvh + safe-area + sticky buttons + auto-scroll
  const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
  assert.match(css,/100dvh/);
  assert.match(css,/#result \.btnRow\{position:sticky/);
  const sim=fs.readFileSync(path.join(root,'src/06-sim-levels.js'),'utf8');
  assert.ok(sim.includes('scrollIntoView({block:"end"})'));
});

test('blockers2: fabric plan, oriented separation, toast, Sydney',()=>{
  const {hooks,sandbox,elements}=loadGame('');
  const stats=sandbox.fabricStats();
  // structural far band: merged/split/street parcels + width spread
  assert.ok(stats.planWidthCV>0.3,'plan width CV '+stats.planWidthCV);
  assert.ok(stats.planMergeFrac>0.07&&stats.planSplitFrac>0.07,
    'merge/split shares '+stats.planMergeFrac+'/'+stats.planSplitFrac);
  assert.ok(stats.planStreetFrac>0.1,'street lattice '+stats.planStreetFrac);
  const plan=sandbox.fabricParcelPlan(460,460,46);
  assert.ok(plan.wMul>0&&plan.hMul>0,'plan dims');
  // Sydney L2/L4 overrides exist (were full-pressure defaults)
  const syd=sandbox.CITY_TUNING['sydney-cbd'];
  assert.ok(syd[1]&&syd[1].bustRateMult<0.5,'Sydney L2 eased');
  assert.ok(syd[3]&&syd[3].bustRateMult<0.5,'Sydney L4 eased');
  // oriented separation: nose-to-tail police clear longitudinally
  hooks.loadMapById('seattle-downtown');hooks.startLevel(3);
  const G=sandbox.G,p=G.player;
  p.x=0;p.y=0;p.heading=0;p._laneOff=6;
  G.police=[0,1,2,3].map(i=>({x:-6-i*5,y:0,heading:0,speed:28,
    _laneOff:6,_stableId:i,edge:p.edge,flankSide:1}));
  sandbox.ambientCars.forEach(c=>c.alpha=0);
  const pts=G.police.map(q=>{
    const v=sandbox.laneOffsetVec(q,q.heading,
      sandbox.policePassShift(q));
    const s=sandbox.policeSeparation(q);
    return [q.x+v[0]+s[0],q.y+v[1]+s[1]];
  });
  const pc=sandbox.playerDrawnCentre();
  const all=[pc,...pts];
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
    const u=Math.abs(all[i][0]-all[j][0]);
    const v=Math.abs(all[i][1]-all[j][1]);
    assert.ok(u>=16.5||v>=8.6,
      `bodies interpenetrate pair ${i}/${j} u=${u.toFixed(1)} v=${v.toFixed(1)}`);
  }
  // stale toast: startLevel clears a toast left on by previous run
  const toastEl=elements.get('toast');
  sandbox.toast('Traffic bump!',900);
  hooks.startLevel(3);
  assert.equal(sandbox.G.toastUntil,0,'toastUntil reset');
  // cone stack opacity + homepage/level-grid fixes are in source
  const render=fs.readFileSync(path.join(root,'src/07-render.js'),'utf8');
  assert.match(render,/coneFillScale/);
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.ok(!/heroCard">[\s\S]{0,300}carPreview/.test(html),
    'car preview still inside hero');
  const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
  assert.match(css,/\.lvlBtn:disabled\{opacity:\.62/);
});
