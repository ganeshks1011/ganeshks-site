// Las Vegas round-01 evidence: 390x844 headless Chromium.
// Run: node capture.cjs  (serves repo root, writes PNGs + report.json)
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(
  '/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const repoRoot = path.join(__dirname, '..', '..', '..', '..');
const out = __dirname;
const types = { '.html': 'text/html', '.js': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json',
  '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(repoRoot, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else {
      res.writeHead(200, { 'Content-Type':
        types[path.extname(p)] || 'application/octet-stream' });
      res.end(d);
    }
  });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ['--no-sandbox',
    '--disable-dev-shm-usage'] });
  const report = { shots: [], errors: [] };
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 1,
    timezoneId: 'America/Los_Angeles', locale: 'en-US' });
  const page = await ctx.newPage();
  page.on('pageerror', e => report.errors.push(e.message));
  async function shot(name) {
    await page.screenshot({ path: path.join(out, name) });
    report.shots.push(name); console.log('shot', name);
  }
  await page.goto(`${base}/games/slipline/?map=las-vegas-strip`);
  await page.waitForFunction(() => window.__SLIPLINE__,
    null, { timeout: 30000, polling: 300 });
  await page.waitForFunction(() =>
    window.__SLIPLINE__.lasvegas &&
    window.__SLIPLINE__.lasvegas.bake.done,
    null, { timeout: 30000, polling: 300 }).catch(() => {});
  await page.waitForFunction(() =>
    window.__SLIPLINE__.buildings.validate().baked,
    null, { timeout: 60000, polling: 500 }).catch(() => {});
  await sleep(700);
  await shot('01-menu-390.png');
  report.lasvegas = await page.evaluate(() =>
    window.__SLIPLINE__.lasvegas);
  report.furniture = await page.evaluate(() =>
    window.__SLIPLINE__.streetFurniture.validate());
  report.buildings = await page.evaluate(() =>
    window.__SLIPLINE__.buildings.validate());
  await page.click('#startBtn');
  await page.evaluate(() => { if (introZoom) introZoom.t0 = performance.now() - 120; });
  await sleep(120); await shot('02-intro-hold-390.png');
  await page.evaluate(() => { if (introZoom) introZoom.t0 = performance.now() - 2500; });
  await sleep(250); await shot('03-intro-mid-390.png');
  await page.evaluate(() => { if (introZoom) introZoom.t0 = performance.now() - 4600; });
  await sleep(250); await shot('04-intro-landing-390.png');
  await sleep(900);
  await page.evaluate(() => {
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  report.stateAfterIntro = await page.evaluate(() =>
    window.__SLIPLINE__.state);
  // gameplay: Strip spine, pylons, median palms, signs
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: -60, y: 60, phi: 0, zoom: 0.62 });
  });
  await sleep(350); await shot('05-strip-pylons-390.png');
  // Sphere east at Sands + monorail guideway
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: 220, y: 300, phi: 0, zoom: 0.55 });
  });
  await sleep(350); await shot('06-sphere-390.png');
  // fountain lake west + tower replica east + pylons
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: -80, y: -210, phi: 0, zoom: 0.62 });
  });
  await sleep(350); await shot('07-lake-tower-390.png');
  // observation wheel + monorail train framed on the train
  const tr = await page.evaluate(() => {
    const t = window.__SLIPLINE__.lasvegas.transit
      .find(c => c.kind === 'monorail');
    window.__SLIPLINE__.setView({ x: t.x, y: t.y, phi: 0, zoom: 0.8 });
    return t;
  });
  report.monorailAt = tr;
  await sleep(120); await shot('08-monorail-390.png');
  // generic tall tower + downtown canopy north backdrop
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: -50, y: 2300, phi: 0, zoom: 0.2 });
  });
  await sleep(350); await shot('09-tower-north-390.png');
  // pyramid + beam + castle + blank diamond south backdrop
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: -120, y: -1150, phi: 0, zoom: 0.2 });
  });
  await sleep(350); await shot('10-pyramid-south-390.png');
  // Deuce double-decker framed on the bus
  const bs = await page.evaluate(() => {
    const b = window.__SLIPLINE__.lasvegas.transit
      .find(c => c.kind === 'deuce');
    if (b) window.__SLIPLINE__.setView({ x: b.x, y: b.y, phi: 0, zoom: 0.8 });
    return b;
  });
  report.deuceAt = bs;
  await sleep(120); await shot('11-deuce-390.png');
  // car + police: yellow checker cab, LVMPD black-and-white SUV
  await page.goto(`${base}/games/slipline/` +
    '?map=las-vegas-strip&level=1&nointro=1&autostart=1');
  await page.waitForFunction(() => window.__SLIPLINE__,
    null, { timeout: 30000, polling: 300 });
  await sleep(600);
  await page.evaluate(() => {
    window.__SLIPLINE__.forceScenario('seen');
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  await sleep(500); await shot('12-car-police-390.png');
  report.perf = await page.evaluate(() => window.__SLIPLINE__.perf);
  fs.writeFileSync(path.join(out, 'report.json'),
    JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ errors: report.errors,
    lasvegas: report.lasvegas, furniture: report.furniture,
    buildingsOk: report.buildings.ok,
    counts: report.buildings.counts }, null, 2));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
