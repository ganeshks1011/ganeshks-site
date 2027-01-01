// Round-03 vehicles evidence (P1-A tyres, P1-B ambient): contact
// sheets + 390x844 Seattle gameplay, game's own drawCar via
// __SLIPLINE__.vehicles. Local only. Run: node capture.cjs
let chromium;
try { ({chromium} = require('playwright')); }
catch { ({chromium} = require('/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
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
const T0 = Date.now();
const log = (...a) => console.log(((Date.now()-T0)/1000).toFixed(1)+'s', ...a);
const FLEET = ['sedan','coupe','convertible','hatch','wagon','crossover',
  'suv','pickup','van','bus','truck','limousine',
  'ambulance','fireTruck','supercar','autoRickshaw','blackCab','taxiSedan',
  'taxiSuv','taxiVan','taxiWagon','policeSedan','policeHatch','policeSuv',
  'policeVan','policeSupercar','cabSedan','torontoCab','kaaliMumbai',
  'whiteCab','parisTaxi','sydneyTaxi','vegasCab','tokyoTaxi',
  'autoChennai','autoPondicherry'];

function sheetScript() {
  return ({fleet, cols, cellW, cellH, sc, title}) => {
    const rows = Math.ceil(fleet.length / cols);
    const headH = 54;
    const c = document.createElement('canvas');
    c.id = 'vehicleSheet';
    c.width = cols * cellW; c.height = headH + rows * cellH;
    c.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#232830';
    document.body.appendChild(c);
    const g = c.getContext('2d');
    g.fillStyle = '#232830'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#f2f5f9'; g.font = '700 26px system-ui';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(title, 18, headH / 2);
    const saved = {ctx, W, H, camX: cam.x, camY: cam.y, camPhi};
    try {
      fleet.forEach((key, i) => {
        const cx = (i % cols) * cellW, cy = headH + Math.floor(i / cols) * cellH;
        g.fillStyle = i % 2 ? '#2b3038' : '#272c34';
        g.fillRect(cx + 3, cy + 3, cellW - 6, cellH - 6);
        g.strokeStyle = 'rgba(250,204,21,.35)'; g.lineWidth = 2;
        g.setLineDash([10, 9]); g.beginPath();
        g.moveTo(cx + cellW / 2, cy + 8);
        g.lineTo(cx + cellW / 2, cy + cellH - 34); g.stroke();
        g.setLineDash([]);
        ctx = g; W = 0; H = 0; cam.x = 0; cam.y = 0; camPhi = -Math.PI / 2;
        g.save(); g.translate(cx + cellW / 2, cy + (cellH - 30) / 2);
        const opts = {};
        if (key === 'cabSedan') opts.brake = true;
        if (key === 'sedan') { opts.steer = 0.3; opts.indicator = 'right'; }
        if (['sedan','cabSedan','policeSuv'].includes(key)) {
          const savedNight = (window.G && G.cfg) ? G.cfg.night : null;
          if (window.G && G.cfg) G.cfg.night = 0.24;
          const savedDetails = currentMap.details;
          currentMap.details = null;
          g.save(); g.beginPath();
          g.rect(cx - cellW / 2, cy - (cellH - 30) / 2, cellW, cellH - 30);
          g.clip();
          window.__SLIPLINE__.vehicles.draw(key, 0, 0, 0, sc,
            {mode: 'lights', ambient: false, laneOff: 0});
          g.restore();
          currentMap.details = savedDetails;
          if (window.G && G.cfg) G.cfg.night = savedNight;
        }
        window.__SLIPLINE__.vehicles.draw(key, 0, 0, 0, sc, opts);
        g.restore();
        const m = window.__SLIPLINE__.vehicles.model(key);
        g.fillStyle = '#eef2f8';
        g.font = '700 ' + (cellW < 200 ? 13 : 17) + 'px system-ui';
        g.textAlign = 'center';
        g.fillText(cellW < 200 ? key : key + '  ' + m.heightM.toFixed(2) + 'm',
          cx + cellW / 2, cy + cellH - 16);
      });
    } finally {
      ctx = saved.ctx; W = saved.W; H = saved.H;
      cam.x = saved.camX; cam.y = saved.camY; camPhi = saved.camPhi;
    }
    return {w: c.width, h: c.height,
      validate: window.__SLIPLINE__.vehicles.validate()};
  };
}

// 09 crop: hero tyres enlarged + supercar/auto pulled back +
// ambient civil paint lineup at gameplay scale (real AMBIENT_PAINT
// styles through drawCar, ambient pass).
function cropScript() {
  return () => {
    const c = document.createElement('canvas');
    c.width = 1440; c.height = 560;
    c.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#232830';
    document.body.appendChild(c);
    const g = c.getContext('2d');
    g.fillStyle = '#232830'; g.fillRect(0, 0, c.width, c.height);
    const saved = {ctx, W, H, camX: cam.x, camY: cam.y, camPhi};
    const panels = [
      {x: 0, w: 360, label: 'policeSuv tyres (value, not push)'},
      {x: 360, w: 360, label: 'policeSupercar (no tractor blocks)'},
      {x: 720, w: 360, label: 'autoChennai (three wheels, tucked)'},
      {x: 1080, w: 360, label: 'ambient civil paints @ gameplay'}];
    try {
      panels.forEach(p => {
        g.fillStyle = '#272c34'; g.fillRect(p.x + 3, 3, p.w - 6, 500);
        g.strokeStyle = 'rgba(250,204,21,.35)'; g.lineWidth = 2;
        g.setLineDash([10, 9]); g.beginPath();
        g.moveTo(p.x + p.w / 2, 8); g.lineTo(p.x + p.w / 2, 490); g.stroke();
        g.setLineDash([]);
        g.fillStyle = '#eef2f8'; g.font = '700 19px system-ui';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(p.label, p.x + p.w / 2, 530);
      });
      ctx = g; W = 0; H = 0; cam.x = 0; cam.y = 0; camPhi = -Math.PI / 2;
      const drawAt = (key, cx, cy, sc, opts) => {
        g.save(); g.translate(cx, cy);
        window.__SLIPLINE__.vehicles.draw(key, 0, 0, 0, sc, opts || {});
        g.restore();
      };
      drawAt('policeSuv', 180, 250, 6.8);
      drawAt('policeSupercar', 540, 250, 6.8);
      drawAt('autoChennai', 900, 250, 6.8);
      // ambient lineup: stride the real paint deck like updateAmbient
      const models = ['sedan','hatch','crossover','suv','wagon','pickup'];
      models.forEach((model, i) => {
        const paint = AMBIENT_PAINT[(i * 5) % AMBIENT_PAINT.length];
        const style = {model, body: paint.body, cabin: paint.cabin, roof: paint.roof};
        g.save(); g.translate(1080 + 90 + (i % 2) * 180, 90 + Math.floor(i / 2) * 165);
        drawCar(0, 0, 0, 2.81, style, false, false, null, 'body',
          {ambient: true, laneOff: 0});
        g.restore();
        g.fillStyle = '#c9d4e2'; g.font = '600 15px system-ui';
        g.textAlign = 'center';
        g.fillText(model + ' ' + paint.body, 1080 + 90 + (i % 2) * 180,
          90 + Math.floor(i / 2) * 165 + 62);
      });
    } finally {
      ctx = saved.ctx; W = saved.W; H = saved.H;
      cam.x = saved.camX; cam.y = saved.camY; camPhi = saved.camPhi;
    }
    return {
      tyres: ['sedan','cabSedan','policeSuv','supercar','policeSupercar',
        'autoRickshaw','autoChennai'].map(k =>
        ({key: k, ...window.__SLIPLINE__.vehicles.tyre(k, 2.813)})),
      ambientPaint: window.__SLIPLINE__.vehicles.ambientPaint()};
  };
}

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({args: ['--no-sandbox', '--disable-dev-shm-usage']});
  const report = {base, shots: [], errors: []};
  async function newPage(viewport) {
    const ctxp = await browser.newContext({
      viewport, isMobile: viewport.width <= 430,
      hasTouch: viewport.width <= 430, deviceScaleFactor: 1,
      timezoneId: 'America/Los_Angeles', locale: 'en-US'});
    const page = await ctxp.newPage();
    page.on('pageerror', e => report.errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') report.errors.push(m.text()); });
    return {ctx: ctxp, page};
  }
  async function shot(page, name) {
    await page.screenshot({timeout: 120000, animations: 'disabled',
      path: path.join(out, name)});
    report.shots.push(name); log('shot', name);
  }
  async function openGame(page) {
    await page.goto(`${base}/games/slipline/`);
    await page.waitForFunction(() => window.__SLIPLINE__, null,
      {timeout: 30000, polling: 300});
  }

  { // 01 large contact sheet
    const {ctx, page} = await newPage({width: 1800, height: 1680});
    await openGame(page);
    report.sheetLarge = await page.evaluate(sheetScript(),
      {fleet: FLEET, cols: 6, cellW: 300, cellH: 262, sc: 6.8,
       title: 'Slipline vehicle fleet — round-03 tyres (36 models)'});
    await sleep(350);
    await shot(page, '01-contact-sheet-large.png');
    await ctx.close();
  }
  { // 02 gameplay-scale sheet, 390 wide
    const {ctx, page} = await newPage({width: 390, height: 844});
    await openGame(page);
    const info = await page.evaluate(sheetScript(),
      {fleet: FLEET, cols: 3, cellW: 130, cellH: 118, sc: 2.81,
       title: 'Fleet @ gameplay scale'});
    report.sheet390 = {w: info.w, h: info.h};
    await page.setViewportSize({width: 390, height: Math.min(4000, info.h)});
    await sleep(350);
    await shot(page, '02-contact-sheet-390.png');
    await ctx.close();
  }
  { // 09 crop: tyres + ambient paints
    const {ctx, page} = await newPage({width: 1440, height: 560});
    await openGame(page);
    report.crop = await page.evaluate(cropScript());
    log('tyres', JSON.stringify(report.crop.tyres));
    await sleep(350);
    await shot(page, '09-crop-tyres-ambient-paints.png');
    await ctx.close();
  }
  { // 04/05 gameplay + 06 unstaged ambient sampling
    const {ctx, page} = await newPage({width: 390, height: 844});
    await openGame(page);
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, {timeout: 60000, polling: 500}).catch(() => {});
    await page.evaluate(() => {
      window.__SLIPLINE__.startLevel(1);
      window.__SLIPLINE__.setAutoplay(true);
    });
    await sleep(6500);
    await shot(page, '04-gameplay-seattle-390.png');
    report.ambient1 = await page.evaluate(
      () => window.__SLIPLINE__.vehicles.ambient());
    await page.evaluate(() => window.__SLIPLINE__.forceScenario('seen'));
    await sleep(900);
    await shot(page, '05-gameplay-patrol-suv-chase-390.png');
    report.state = await page.evaluate(() => window.__SLIPLINE__.state);
    report.ambient2 = await page.evaluate(
      () => window.__SLIPLINE__.vehicles.ambient());
    // Unstaged ambient: sample; a SOLID car (alpha>0.85) inside
    // the forward corridor within 70m is a P1-B violation.
    await page.evaluate(() => {
      window.__SLIPLINE__.startLevel(1);
      window.__SLIPLINE__.setAutoplay(true);
    });
    await sleep(6500);
    report.ambientSamples = [];
    report.solidCorridorViolations = 0;
    report.holdingSeen = 0;
    let ambientShot = false;
    for (let i = 0; i < 30 && !ambientShot; i++) {
      const a = await page.evaluate(() => ({
        ambient: window.__SLIPLINE__.vehicles.ambient(),
        phase: window.__SLIPLINE__.state.phase,
        time: window.__SLIPLINE__.state.time}));
      const violations = a.ambient.cars.filter(c =>
        c.alpha > 0.85 && c.inCorridor && c.fwd < 70).length;
      report.solidCorridorViolations += violations;
      report.holdingSeen += a.ambient.cars.filter(c => c.holding).length;
      report.ambientSamples.push({time: a.time, phase: a.phase,
        visible: a.ambient.visible, minDist: a.ambient.minPlayerDist,
        paints: a.ambient.cars.map(c => c.paint),
        cars: a.ambient.cars.filter(c => c.visible || c.holding)});
      log('ambient sample', i, 'visible', a.ambient.visible,
        'minDist', a.ambient.minPlayerDist, 'violations', violations,
        a.phase);
      const framed = a.ambient.cars.some(c => c.visible && c.alpha > 0.7 &&
        c.screen[0] > 45 && c.screen[0] < 345 &&
        c.screen[1] > 150 && c.screen[1] < 700);
      if (framed && a.phase === 'playing') {
        await shot(page, '06-gameplay-ambient-unstaged-390.png');
        report.ambientUnstaged = a;
        ambientShot = true;
      } else await sleep(1500);
    }
    if (!ambientShot) {
      await shot(page, '06-gameplay-ambient-unstaged-390.png');
      report.ambientUnstaged = report.ambientSamples.at(-1);
    }
    await ctx.close();
  }

  await browser.close(); server.close();
  fs.writeFileSync(path.join(out, 'capture-report.json'),
    JSON.stringify(report, null, 2));
  log('done errors=', report.errors.length,
    JSON.stringify(report.errors.slice(0, 5)),
    'violations=', report.solidCorridorViolations);
  if (report.errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
