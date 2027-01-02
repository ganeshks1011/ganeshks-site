// Slipline realism round-03 evidence (local only, no deploy).
// Usage: node capture.cjs [--prefix=baseline-]
// 390x844 headless, fresh local static server per run (no stale chunk).
// Sheets call the game's own drawCar (body pass) on an overlay canvas:
// nose up, laneOff pinned 0, asphalt ground. Gameplay shots are live
// staged Seattle chase frames, dry then rain.
let chromium;
try { ({chromium} = require('playwright')); }
catch { ({chromium} = require('/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const repoRoot = path.join(__dirname, '..', '..', '..', '..');
const out = __dirname;
const prefix = (process.argv.find(a => a.startsWith('--prefix=')) || '')
  .slice('--prefix='.length);
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css',
  '.json':'application/json','.webp':'image/webp','.png':'image/png',
  '.jpg':'image/jpeg','.gif':'image/gif','.md':'text/plain'};
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(repoRoot, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200,
      {'Content-Type': types[path.extname(p)] || 'application/octet-stream'});
      res.end(d); }
  });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch(
    {args: ['--no-sandbox', '--disable-dev-shm-usage']});
  const report = {prefix, shots: [], errors: []};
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
      path: path.join(out, prefix + name)});
    report.shots.push(prefix + name); console.log('shot', prefix + name);
  }
  async function start(page, qs) {
    await page.goto(`${base}/games/slipline/?${qs}`);
    await page.waitForFunction(() => window.__SLIPLINE__ &&
      window.__SLIPLINE__.state.phase === 'playing', null,
      {timeout: 30000, polling: 500});
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, {timeout: 60000, polling: 500}).catch(() => {});
    await sleep(1000);
  }
  // cells: [{themeId,police,label} | {model,label,steer,ambientPaint}]
  async function sheet(page, name, cells, cols, sc, cellH) {
    const rows = Math.ceil(cells.length / cols);
    const height = Math.min(844, rows * cellH + 34);
    await page.evaluate(({cells, cols, sc, cellH, height}) => {
      window.requestAnimationFrame = () => 0;
      document.querySelectorAll('.overlay,#hud,#toast,#attrib')
        .forEach(el => el.style.display = 'none');
      let cv = document.getElementById('sheet');
      if (!cv) { cv = document.createElement('canvas'); cv.id = 'sheet';
        cv.style.cssText = 'position:fixed;inset:0;z-index:99';
        document.body.appendChild(cv); }
      cv.width = 390; cv.height = 844; /* r3: no gameplay bleed below sheet */
      const g = cv.getContext('2d');
      // asphalt with aggregate speckle + lane dashes, not flat grey
      g.fillStyle = '#2b3038'; g.fillRect(0, 0, 390, 844);
      for (let i = 0; i < 2600; i++) {
        const x = (Math.sin(i * 127.1) * 43758.5453 % 1 + 1) % 1 * 390;
        const y = (Math.sin(i * 311.7) * 12543.123 % 1 + 1) % 1 * height;
        g.fillStyle = i % 3 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.16)';
        g.fillRect(x, y, 1.4, 1.4);
      }
      g.strokeStyle = 'rgba(240,244,250,.28)'; g.lineWidth = 2;
      g.setLineDash([14, 12]);
      for (let c = 1; c < cols; c++) {
        g.beginPath(); g.moveTo(390 * c / cols, 0);
        g.lineTo(390 * c / cols, height); g.stroke(); }
      g.setLineDash([]);
      const savedCtx = ctx, savedPhi = camPhi, savedTheme = currentTheme;
      const savedToScreen = toScreen;
      ctx = g; camPhi = 0;
      toScreen = (x, y) => [x, y];
      cells.forEach((cell, i) => {
        const cx = 390 * (i % cols + 0.5) / cols;
        const cy = 34 + cellH * (Math.floor(i / cols) + 0.56);
        let style, isPol;
        if (cell.parked) { style = {}; isPol = false; }
        else if (cell.model) {
          style = modelStyle(cell.model);
          if (cell.ambientPaint !== undefined) {
            const p = AMBIENT_PAINT[cell.ambientPaint % AMBIENT_PAINT.length];
            style.body = p.body; style.roof = p.roof; style.cabin = p.cabin;
          }
          isPol = cell.model.indexOf('police') === 0;
        } else {
          const theme = THEME_REGISTRY.find(t => t.id === cell.themeId);
          currentTheme = theme;
          style = cell.police ? theme.police : theme.player;
          isPol = !!cell.police;
        }
        if (cell.parked) {
          g.save(); g.translate(cx, cy); g.rotate(-Math.PI / 2);
          drawParkedVehicle(g, cell.parked, cell.paint || '#7a8899', sc);
          g.restore();
        } else {
          if (cell.lights) {
            const savedClip = buildingShadowClip;
            buildingShadowClip = () => {};
            drawCar(cx, cy, Math.PI / 2, sc, style, isPol,
              false, isPol ? 'chase' : false, 'lights',
              {laneOff: 0, ambient: !!cell.model && !isPol});
            buildingShadowClip = savedClip;
          }
          drawCar(cx, cy, Math.PI / 2, sc, style, isPol,
            false, isPol ? 'chase' : false, 'body',
            {laneOff: 0, playerRing: !isPol && !cell.model,
             ambient: !!cell.model && !isPol,
             steer: cell.steer || 0});
        }
        g.fillStyle = '#e8eef7'; g.font = '700 11px system-ui';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(cell.label, cx, 34 + cellH * Math.floor(i / cols) + 9);
      });
      ctx = savedCtx; camPhi = savedPhi; currentTheme = savedTheme;
      toScreen = savedToScreen;
    }, {cells, cols, sc, cellH, height});
    await sleep(150);
    await shot(page, name);
    await page.evaluate(() => {
      const cv = document.getElementById('sheet');
      if (cv) cv.remove();
      document.querySelectorAll('.overlay,#hud,#toast,#attrib')
        .forEach(el => el.style.display = '');
    });
  }

  let {ctx, page} = await newPage();
  await start(page, 'map=seattle-downtown&level=3&nointro=1&autostart=1&rain=off');
  const themes = await page.evaluate(() =>
    THEME_REGISTRY.map(t => ({id: t.id, region: t.region,
      playerModel: t.player.model || t.player.shape,
      policeModel: t.police.model || t.police.shape})));
  report.themes = themes;
  console.log('themes', themes.map(t => t.id).join(','));

  // Every city player + police, large (2 sheets of 7 cities).
  for (let half = 0; half < 2; half++) {
    const cells = [];
    themes.slice(half * 7, half * 7 + 7).forEach(t => {
      cells.push({themeId: t.id, label: t.region + ' player'});
      cells.push({themeId: t.id, police: true, label: t.region + ' police'});
    });
    await sheet(page, `cities-player-police-${half + 1}.png`, cells, 2, 4.6, 112);
  }
  // Traffic + registry models large, ambient paints on traffic types.
  const traffic = ['sedan','hatch','crossover','suv','wagon','pickup',
    'van','coupe','convertible','bus','truck','ambulance','fireTruck',
    'limousine'];
  await sheet(page, 'traffic-registry-models.png',
    traffic.map((m, i) => ({model: m, label: m,
      ambientPaint: i < 9 ? i : undefined})),
    2, 2.45, 112);
  // Long vehicles large: both axles' arches + roof seams judgeable.
  await sheet(page, 'long-vehicles.png',
    ['bus','truck','fireTruck','limousine'].map(m =>
      ({model: m, label: m, lights: true})), 2, 4.4, 300);
  // Parked cars (arch notches, flush tyres) labelled.
  await sheet(page, 'parked.png', [
    {parked: 'sedan', label: 'parked sedan', paint: '#7a8899'},
    {parked: 'suv', label: 'parked SUV', paint: '#5b7a52'},
    {parked: 'hatch', label: 'parked hatch', paint: '#3a6ea5'},
    {parked: 'pickup', label: 'parked pickup', paint: '#a85b2a'},
  ], 2, 3.4, 190);
  // Wheel close-ups: arch/inset/steering at large scale.
  await sheet(page, 'wheel-closeups.png', [
    {themeId: 'seattle', label: 'Seattle taxi + pool', lights: true},
    {themeId: 'seattle', police: true, label: 'Seattle police + pool', lights: true},
    {model: 'sedan', label: 'sedan steer', steer: 0.32, ambientPaint: 2},
    {model: 'suv', label: 'SUV steer', steer: -0.32, ambientPaint: 0},
    {themeId: 'dubai', label: 'Dubai supercar'},
    {themeId: 'chennai', label: 'Chennai auto'},
    {themeId: 'london', label: 'London black cab'},
    {model: 'pickup', label: 'pickup', ambientPaint: 4},
  ], 2, 6.4, 196);

  report.tyres = await page.evaluate(() => {
    const h = window.__SLIPLINE__;
    const out = {};
    for (const k of h.vehicles.keys) out[k] = h.vehicles.tyre(k, 2.813);
    return out;
  });
  report.graphics = await page.evaluate(() => window.__SLIPLINE__.graphics);

  // Seattle chase dry, then rain (live frames, HUD + cone + EXIT).
  await page.evaluate(() => window.__SLIPLINE__.forceScenario('seen'));
  await sleep(700);
  await shot(page, 'seattle-chase-390.png');
  report.stateDry = await page.evaluate(() => window.__SLIPLINE__.state);
  await page.evaluate(() => {
    window.__SLIPLINE__.rain.setMode('on', {snap: true, persist: false});
    window.__SLIPLINE__.forceScenario('seen');
  });
  await sleep(900);
  report.primedSpray = await page.evaluate(() => {
    const n = window.__SLIPLINE__.rain.primeSpray();
    draw(); /* sheet froze rAF: redraw so primed spray paints */
    return n;
  });
  await sleep(60);
  await shot(page, 'seattle-chase-rain-390.png');
  report.primedSpray2 = await page.evaluate(() => {
    const n = window.__SLIPLINE__.rain.primeSpray();
    draw();
    return n;
  });
  await sleep(60);
  await shot(page, 'rain-at-speed-spray-390.png');
  report.rainState = await page.evaluate(() =>
    window.__SLIPLINE__.rain.state);
  report.graphicsRain = await page.evaluate(() =>
    window.__SLIPLINE__.graphics);
  report.stateRain = await page.evaluate(() =>
    window.__SLIPLINE__.state);
  report.tests = process.env.SLIPLINE_TESTS || 'npm test: see BUILDER.md';
  await ctx.close();

  fs.writeFileSync(path.join(out, prefix + 'capture-report.json'),
    JSON.stringify(report, null, 2));
  const t = report.tyres;
  console.log('tyre sedan', JSON.stringify(t.sedan),
    'policeSuv', JSON.stringify(t.policeSuv),
    'supercar', JSON.stringify(t.supercar),
    'auto', JSON.stringify(t.autoRickshaw));
  console.log('errors', report.errors);
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
