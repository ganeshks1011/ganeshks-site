// Road/car scale round-02 evidence (local only).
// Usage: node capture.cjs
// 390x844 headless, fresh local static server per run (restarted after
// edits, so no stale chunk). Deterministic staging, sim paused via
// rAF stub, camera set, drawFrame settle. Staged police are patrol
// (visible/inSight/seesNow false) so no FOLLOW pill or eye marker
// crowds the bodies; the cone is the pale patrol state.
// Shots:
//  seattle-opposing-390 + crop  oncoming pass, police 9m ahead in the
//    opposite lane, heading flipped (taillights up, headlights down)
//  seattle-abreast-390 + crop   same centre/heading, passShift natural
//  seattle-tail-390 + crop      police 10m behind, same heading
//  seattle-crossing-390 + crop  perpendicular junction crossing, both
//    sim centres exactly on the junction node
//  seattle-contact-390 + crop   true contact: same centre/heading,
//    policePassShift forced to 0 in staging only, so drawn centres
//    coincide and only render order + player ring/outline separate them
//  seattle-gameplay-390         live chase scenario
//  seattle-nearmiss-390         same frame frozen with NEAR MISS popup
//  chennai-opposing-390 + crop  auto rickshaw, left-hand traffic
//  dubai-opposing-390 + crop    supercar, minor-class roads
//  dubai-abreast-390 + crop     supercar same-direction minor pass
//  menu-390
//  measurements.json / capture-report.json  px numbers, live constants
let chromium;
try { ({chromium} = require('playwright')); }
catch { ({chromium} = require('/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const {execFileSync} = require('child_process');
const repoRoot = path.join(__dirname, '..', '..', '..', '..');
const out = __dirname;
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(repoRoot, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200, {'Content-Type': types[path.extname(p)] || 'application/octet-stream'}); res.end(d); }
  });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({args: ['--no-sandbox', '--disable-dev-shm-usage']});
  const report = {shots: [], errors: []};
  async function newPage() {
    const ctx = await browser.newContext({viewport: {width: 390, height: 844},
      isMobile: true, hasTouch: true, deviceScaleFactor: 1,
      timezoneId: 'America/Los_Angeles', locale: 'en-US'});
    const page = await ctx.newPage();
    page.on('pageerror', e => report.errors.push(e.message));
    return {ctx, page};
  }
  async function shot(page, name) {
    await page.screenshot({timeout: 120000, animations: 'disabled',
      path: path.join(out, name)});
    report.shots.push(name); console.log('shot', name);
  }
  function crop(src, dst, box, scale) {
    execFileSync('python3', ['-c', `
from PIL import Image
im=Image.open(${JSON.stringify(path.join(out, src))})
c=im.crop(${JSON.stringify(box)})
c=c.resize((c.width*${scale},c.height*${scale}),Image.LANCZOS)
c.save(${JSON.stringify(path.join(out, dst))})`]);
    report.shots.push(dst); console.log('crop', dst);
  }
  async function start(page, qs) {
    await page.goto(`${base}/games/slipline/?${qs}`);
    await page.waitForFunction(() => window.__SLIPLINE__ &&
      window.__SLIPLINE__.state.phase === 'playing', null,
      {timeout: 30000, polling: 500});
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, {timeout: 60000, polling: 500}).catch(() => {});
    await sleep(1200);
  }
  // Stage player+police[0]; mode decides geometry (see header).
  async function stage(page, mode) {
    return page.evaluate(mode => {
      window.requestAnimationFrame = () => 0;
      let best = null;
      EDGES.forEach(e => { if (e.roadClass === 'major' &&
        (!best || e.len > best.len)) best = e; });
      if (!best) EDGES.forEach(e => { if (!best || e.len > best.len) best = e; });
      const a = NODES[best.a], b = NODES[best.b];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const h = Math.atan2(b.y - a.y, b.x - a.x);
      const p = G.player, pol = G.police[0];
      function place(ent, x, y, heading, from, to, edge, dist) {
        ent.x = x; ent.y = y; ent.heading = heading;
        ent.visHeading = heading; ent.visVel = 0; ent.slip = 0;
        ent.speed = 0; ent.from = from; ent.to = to; ent.edge = edge;
        ent.dist = dist; ent._laneOff = undefined;
      }
      let camX = mx, camY = my, camPhi = h - Math.PI / 2, note = '';
      if (mode === 'crossing') {
        // Junction node with the most perpendicular pair of incident
        // edges (prefer major); both centres exactly on the node.
        const incident = {};
        EDGES.forEach(e => {
          (incident[e.a] = incident[e.a] || []).push(e);
          (incident[e.b] = incident[e.b] || []).push(e);
        });
        let pick = null;
        Object.keys(incident).forEach(nid => {
          const n = +nid, es = incident[nid];
          if (es.length < 3) return;
          for (let i = 0; i < es.length; i++)
            for (let j = 0; j < es.length; j++) {
              if (i === j) continue;
              const o1 = es[i].a === n ? es[i].b : es[i].a;
              const o2 = es[j].a === n ? es[j].b : es[j].a;
              const h1 = Math.atan2(NODES[o1].y - NODES[n].y,
                NODES[o1].x - NODES[n].x);
              const h2 = Math.atan2(NODES[o2].y - NODES[n].y,
                NODES[o2].x - NODES[n].x);
              const err = Math.abs(Math.abs(angDiff(h2, h1)) - Math.PI / 2);
              const majorBonus = (es[i].roadClass === 'major' ? 0.2 : 0) +
                (es[j].roadClass === 'major' ? 0.2 : 0);
              const score = err - majorBonus;
              if (!pick || score < pick.score)
                pick = {score, n, e1: es[i], e2: es[j], o1, o2, h1, h2};
            }
        });
        const node = NODES[pick.n];
        place(p, node.x, node.y, pick.h1, pick.n, pick.o1, pick.e1.i, 0);
        place(pol, node.x, node.y, pick.h2, pick.n, pick.o2, pick.e2.i, 0);
        camX = node.x; camY = node.y; camPhi = pick.h1 - Math.PI / 2;
        note = 'junction node ' + pick.n + ', edges ' +
          pick.e1.name + ' x ' + pick.e2.name;
      } else {
        place(p, mx, my, h, best.a, best.b, best.i, best.len / 2);
        if (mode === 'opposing') // oncoming, 9m ahead, mid-pass
          place(pol, mx + Math.cos(h) * 9, my + Math.sin(h) * 9,
            h + Math.PI, best.b, best.a, best.i, best.len / 2 - 9);
        else if (mode === 'tail')
          place(pol, mx - Math.cos(h) * 10, my - Math.sin(h) * 10, h,
            best.a, best.b, best.i, best.len / 2 - 10);
        else // abreast / contact: exact centre overlap, same heading
          place(pol, mx, my, h, best.a, best.b, best.i, best.len / 2);
      }
      G.police.slice(1).forEach(q => { q.x = camX + 400; q.y = camY + 400;
        q.visible = false; q.seesNow = false; q.inSight = false; q.eye = 0; });
      pol.visible = false; pol.seesNow = false; pol.inSight = false;
      pol.eye = 0; pol.mode = 'patrol'; pol.following = false;
      G.popups = []; G.seenNow = false; G.searching = false; G.busted = 0;
      feel.arcX = 0; feel.arcY = 0; feel.smoke = []; feel.skids = [];
      document.getElementById('toast').classList.remove('on');
      window.__SLIPLINE__.setView({phi: camPhi, x: camX, y: camY, zoom: 1});
      // contact: defeat the pass shift (staging only) so the drawn
      // centres truly coincide; restored after the settle draws.
      const origShift = policePassShift;
      if (mode === 'contact') policePassShift = function () { return 0; };
      for (let i = 0; i < 40; i++)
        window.__SLIPLINE__.drawFrame(performance.now() + i * 16);
      const pLane = laneOffsetVec(p, p.heading);
      const polLane = laneOffsetVec(pol, pol.heading, policePassShift(pol));
      const pDrawn = toScreen(p.x + pLane[0], p.y + pLane[1]);
      const polDrawn = toScreen(pol.x + polLane[0], pol.y + polLane[1]);
      const info = {mode, edge: best.name, roadClass: best.roadClass,
        note,
        simCentreSepM: Math.round(Math.hypot(p.x - pol.x, p.y - pol.y) * 10) / 10,
        drawnCentreSepPx: Math.round(Math.hypot(
          pDrawn[0] - polDrawn[0], pDrawn[1] - polDrawn[1]) * 10) / 10,
        playerDrawnPx: pDrawn.slice(0, 2).map(v => Math.round(v)),
        policeDrawnPx: polDrawn.slice(0, 2).map(v => Math.round(v)),
        headingDiffDeg: Math.round(Math.abs(
          angDiff(pol.heading, p.heading)) * 180 / Math.PI),
        passShiftM: Math.round(policePassShift(pol) * 100) / 100,
        scale: Math.round(viewScale() * 1000) / 1000};
      policePassShift = origShift;
      return info;
    }, mode);
  }
  async function measure(page) {
    return page.evaluate(() => {
      const sc = viewScale(), L = ROAD_CAR;
      const px = m => Math.round(m * sc * 10) / 10;
      const pct = (w, lane) => Math.round(1000 * w / lane) / 10;
      // width multipliers mirror modelDims in drawCar (07-render.js)
      const wid = {player: L.carWid, police: L.carWid * L.policeWidMul,
        auto: L.carWid * 0.9, supercar: L.carWid * 1.02};
      const gap = (sep, w1, w2) => px(sep - (w1 + w2) / 2);
      return {viewport: [W, H], scalePxPerM: Math.round(sc * 1000) / 1000,
        source: 'live ROAD_CAR constants',
        major: {asphaltPx: px(L.major.asphalt), casingPx: px(L.major.casing),
          lanePx: px(L.major.lane), laneOffM: L.major.laneOff},
        minor: {asphaltPx: px(L.minor.asphalt), casingPx: px(L.minor.casing),
          lanePx: px(L.minor.lane), laneOffM: L.minor.laneOff},
        widthsPx: {player: px(wid.player), police: px(wid.police),
          auto: px(wid.auto), supercar: px(wid.supercar)},
        playerWidPct: {majorLane: pct(wid.player, L.major.lane),
          minorLane: pct(wid.player, L.minor.lane)},
        supercarWidPct: {majorLane: pct(wid.supercar, L.major.lane),
          minorLane: pct(wid.supercar, L.minor.lane)},
        autoWidPctMajorLane: pct(wid.auto, L.major.lane),
        opposingGapPx: {
          majorPlayerPolice: gap(2 * L.major.laneOff, wid.player, wid.police),
          minorPlayerPolice: gap(2 * L.minor.laneOff, wid.player, wid.police),
          minorDubaiSupercars: gap(2 * L.minor.laneOff, wid.supercar, wid.supercar),
          majorChennaiAutoPolice: gap(2 * L.major.laneOff, wid.auto, wid.police)},
        abreastGapPx: {passSepM: L.passSep,
          minorPlayerPolice: gap(L.passSep, wid.player, wid.police),
          minorDubaiSupercars: gap(L.passSep, wid.supercar, wid.supercar),
          majorPlayerPolice: gap(L.passSep, wid.player, wid.police)}};
    });
  }

  // 1 Seattle staged passes incl. crossing + true contact
  let {ctx, page} = await newPage();
  await start(page, 'map=seattle-downtown&level=2&nointro=1&autostart=1');
  report.measurements = await measure(page);
  for (const mode of ['opposing', 'abreast', 'tail', 'crossing', 'contact']) {
    report['seattle-' + mode] = await stage(page, mode);
    const name = `seattle-${mode}-390.png`;
    await shot(page, name);
    crop(name, `seattle-${mode}-crop.png`, [85, 312, 305, 532], 2);
  }
  await ctx.close();

  // 2 Seattle live gameplay + frozen NEAR MISS popup frame
  ({ctx, page} = await newPage());
  await start(page, 'map=seattle-downtown&level=3&nointro=1&autostart=1');
  await page.evaluate(() => window.__SLIPLINE__.forceScenario('seen'));
  await sleep(700);
  await shot(page, 'seattle-gameplay-390.png');
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    G.popups = [{x: G.player.x, y: G.player.y, at: G.time - 0.3,
      text: 'NEAR MISS +100', color: '#2dd4bf'}];
    document.getElementById('toast').classList.remove('on');
    window.__SLIPLINE__.drawFrame(performance.now());
  });
  await shot(page, 'seattle-nearmiss-390.png');
  await ctx.close();

  // 3 Chennai auto opposing + Dubai supercar opposing/abreast (minor)
  for (const [map, label, modes] of [
      ['chennai-anna-salai', 'chennai', ['opposing']],
      ['dubai-business-bay', 'dubai', ['opposing', 'abreast']]]) {
    ({ctx, page} = await newPage());
    await start(page, `map=${map}&level=2&nointro=1&autostart=1`);
    for (const mode of modes) {
      report[label + '-' + mode] = await stage(page, mode);
      const name = `${label}-${mode}-390.png`;
      await shot(page, name);
      crop(name, `${label}-${mode}-crop.png`, [85, 312, 305, 532], 2);
    }
    await ctx.close();
  }

  // 4 menu
  ({ctx, page} = await newPage());
  await page.goto(`${base}/games/slipline/`);
  await page.waitForFunction(() => window.__SLIPLINE__, null,
    {timeout: 30000, polling: 500});
  await sleep(2500);
  await shot(page, 'menu-390.png');
  await ctx.close();

  fs.writeFileSync(path.join(out, 'measurements.json'),
    JSON.stringify(report.measurements, null, 1));
  fs.writeFileSync(path.join(out, 'capture-report.json'),
    JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
