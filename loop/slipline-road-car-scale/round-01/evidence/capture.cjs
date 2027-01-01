// Road/car scale round-01 evidence (local only).
// Usage: node capture.cjs before|after
// 390x844 headless, fresh local static server per run (restarted after
// edits, so no stale chunk). Deterministic staging: entities placed on
// a chosen long major edge, sim paused, camera set, one drawFrame.
// Shots per phase:
//  <phase>-seattle-opposing-390.png   player+police abreast, opposite dirs
//  <phase>-seattle-abreast-390.png    same pos/heading (defect repro)
//  <phase>-seattle-tail-390.png       police 10m behind, same heading
//  <phase>-seattle-gameplay-390.png   normal chase scenario
//  <phase>-chennai-opposing-390.png   auto rickshaw city, opposing pass
//  <phase>-dubai-opposing-390.png     supercar city, opposing pass
//  <phase>-menu-390.png
//  measurements-<phase>.json          px numbers from live constants
let chromium;
try { ({chromium} = require('playwright')); }
catch { ({chromium} = require('/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const {execFileSync} = require('child_process');
const phase = process.argv[2];
if (!['before', 'after'].includes(phase)) { console.error('phase before|after'); process.exit(1); }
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
  const report = {phase, shots: [], errors: []};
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
  // Stage player+police[0] on the longest major edge; mode decides geometry.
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
      function place(ent, x, y, heading, from, to) {
        ent.x = x; ent.y = y; ent.heading = heading;
        ent.visHeading = heading; ent.visVel = 0; ent.slip = 0;
        ent.speed = 0; ent.from = from; ent.to = to; ent.edge = best.i;
        ent.dist = best.len / 2; ent._laneOff = undefined;
      }
      place(p, mx, my, h, best.a, best.b);
      if (mode === 'opposing')
        place(pol, mx, my, h + Math.PI, best.b, best.a);
      else if (mode === 'abreast')
        place(pol, mx, my, h, best.a, best.b);
      else // tail: 10m behind the player, same heading
        place(pol, mx - Math.cos(h) * 10, my - Math.sin(h) * 10, h,
          best.a, best.b);
      G.police.slice(1).forEach(q => { q.x = mx + 400; q.y = my + 400;
        q.visible = false; q.seesNow = false; q.inSight = false; q.eye = 0; });
      pol.visible = true; pol.seesNow = false; pol.inSight = false;
      pol.eye = 0; pol.mode = 'patrol';
      G.popups = []; G.seenNow = false; G.searching = false; G.busted = 0;
      feel.arcX = 0; feel.arcY = 0; feel.smoke = []; feel.skids = [];
      document.getElementById('toast').classList.remove('on');
      window.__SLIPLINE__.setView({phi: h - Math.PI / 2, x: mx, y: my, zoom: 1});
      // settle lane-offset smoothing + badge state over a few frames
      for (let i = 0; i < 40; i++)
        window.__SLIPLINE__.drawFrame(performance.now() + i * 16);
      return {edge: best.name, roadClass: best.roadClass, len: Math.round(best.len),
        playerPx: toScreen(p.x, p.y).slice(0, 2),
        policePx: toScreen(pol.x, pol.y).slice(0, 2),
        scale: viewScale()};
    }, mode);
  }
  async function measure(page) {
    return page.evaluate(() => {
      const sc = viewScale();
      const rc = (typeof ROAD_CAR !== 'undefined') ? ROAD_CAR : null;
      // legacy (before) constants read from s20270101-6 code:
      const L = rc || {carLen: 21, carWid: 10.6, policeLenMul: 1.1,
        policeWidMul: 1.12, laneOff: 1.4,
        major: {asphalt: 15.7, casing: 18.6, lane: 3.55},
        minor: {asphalt: 9.1, casing: 11.0, lane: 3.7}};
      const px = m => Math.round(m * sc * 10) / 10;
      return {viewport: [W, H], scalePxPerM: Math.round(sc * 1000) / 1000,
        source: rc ? 'live ROAD_CAR constants' : 'legacy constants in code',
        major: {asphaltPx: px(L.major.asphalt), casingPx: px(L.major.casing),
          lanePx: px(L.major.lane)},
        minor: {asphaltPx: px(L.minor.asphalt), casingPx: px(L.minor.casing),
          lanePx: px(L.minor.lane)},
        player: {widPx: px(L.carWid), lenPx: px(L.carLen),
          widPctMajorLane: Math.round(1000 * L.carWid / L.major.lane) / 10,
          widPctMinorLane: Math.round(1000 * L.carWid / L.minor.lane) / 10},
        police: {widPx: px(L.carWid * L.policeWidMul),
          lenPx: px(L.carLen * L.policeLenMul),
          widPctMajorLane: Math.round(1000 * L.carWid * L.policeWidMul / L.major.lane) / 10},
        laneOffM: L.laneOff !== undefined ? L.laneOff :
          {major: L.major.laneOff, minor: L.minor.laneOff},
        opposingCentreSepPx: px(2 * (L.laneOff !== undefined ? L.laneOff : L.major.laneOff)),
        opposingGapPx: px(2 * (L.laneOff !== undefined ? L.laneOff : L.major.laneOff)
          - (L.carWid + L.carWid * L.policeWidMul) / 2)};
    });
  }

  // 1 Seattle staged passes + measurements
  let {ctx, page} = await newPage();
  await start(page, 'map=seattle-downtown&level=2&nointro=1&autostart=1');
  report.measurements = await measure(page);
  for (const mode of ['opposing', 'abreast', 'tail']) {
    const info = await stage(page, mode);
    report[mode] = info;
    const name = `${phase}-seattle-${mode}-390.png`;
    await shot(page, name);
    crop(name, `${phase}-seattle-${mode}-crop.png`, [85, 312, 305, 532], 2);
  }
  await ctx.close();

  // 2 Seattle normal gameplay (chase scenario, live sim)
  ({ctx, page} = await newPage());
  await start(page, 'map=seattle-downtown&level=3&nointro=1&autostart=1');
  await page.evaluate(() => window.__SLIPLINE__.forceScenario('seen'));
  await sleep(700);
  await shot(page, `${phase}-seattle-gameplay-390.png`);
  await ctx.close();

  // 3 Chennai auto + Dubai supercar opposing passes
  for (const [map, label] of [['chennai-anna-salai', 'chennai'],
      ['dubai-business-bay', 'dubai']]) {
    ({ctx, page} = await newPage());
    await start(page, `map=${map}&level=2&nointro=1&autostart=1`);
    report[label] = await stage(page, 'opposing');
    const name = `${phase}-${label}-opposing-390.png`;
    await shot(page, name);
    crop(name, `${phase}-${label}-opposing-crop.png`, [85, 312, 305, 532], 2);
    await ctx.close();
  }

  // 4 menu
  ({ctx, page} = await newPage());
  await page.goto(`${base}/games/slipline/`);
  await page.waitForFunction(() => window.__SLIPLINE__, null,
    {timeout: 30000, polling: 500});
  await sleep(2500);
  await shot(page, `${phase}-menu-390.png`);
  await ctx.close();

  fs.writeFileSync(path.join(out, `measurements-${phase}.json`),
    JSON.stringify(report.measurements, null, 1));
  fs.writeFileSync(path.join(out, `capture-report-${phase}.json`),
    JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
