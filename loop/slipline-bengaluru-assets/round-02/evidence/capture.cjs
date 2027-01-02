// Bengaluru round-02 evidence (intro seam feather/tone, same fix as Delhi): 390x844 headless Chromium.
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
    timezoneId: 'Asia/Kolkata', locale: 'en-IN' });
  const page = await ctx.newPage();
  page.on('pageerror', e => report.errors.push(e.message));
  async function shot(name) {
    await page.screenshot({ path: path.join(out, name) });
    report.shots.push(name); console.log('shot', name);
  }
  await page.goto(`${base}/games/slipline/?map=bengaluru-mg`);
  await page.waitForFunction(() => window.__SLIPLINE__,
    null, { timeout: 30000, polling: 300 });
  await page.waitForFunction(() =>
    window.__SLIPLINE__.bengaluru &&
    window.__SLIPLINE__.bengaluru.bake.done,
    null, { timeout: 30000, polling: 300 }).catch(() => {});
  await page.waitForFunction(() =>
    window.__SLIPLINE__.buildings.validate().baked,
    null, { timeout: 60000, polling: 500 }).catch(() => {});
  await sleep(700);
  await shot('01-menu-390.png');
  report.bengaluru = await page.evaluate(() =>
    window.__SLIPLINE__.bengaluru);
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
  // gameplay: MG Road viaduct/station/boulevard + signs
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: 120, y: -50, phi: 0, zoom: 0.62 });
  });
  await sleep(350); await shot('05-mg-road-390.png');
  // Vidhana Soudha + Cubbon Park west backdrop
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: -610, y: 470, phi: 0, zoom: 0.5 });
  });
  await sleep(350); await shot('06-vidhana-cubbon-390.png');
  // UB City generic + stadium
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: -390, y: -180, phi: 0, zoom: 0.42 });
  });
  await sleep(350); await shot('07-ub-stadium-390.png');
  // Lalbagh garden + glasshouse + lake south
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: -650, y: -1120, phi: 0, zoom: 0.5 });
  });
  await sleep(350); await shot('08-lalbagh-390.png');
  // purple metro train framed on the train itself
  await page.evaluate(() => {
    const tr = window.__SLIPLINE__.bengaluru.transit
      .find(c => c.kind === 'metroPurple');
    window.__SLIPLINE__.setView({ x: tr.x, y: tr.y, phi: 0, zoom: 0.8 });
    return tr;
  });
  await sleep(120); await shot('09-metro-390.png');
  // BMTC bus framed on the bus itself
  await page.evaluate(() => {
    const bs = window.__SLIPLINE__.bengaluru.transit
      .find(c => c.kind === 'bus');
    if (bs) window.__SLIPLINE__.setView({ x: bs.x, y: bs.y, phi: 0, zoom: 0.8 });
    return bs;
  });
  await sleep(120); await shot('11-bus-390.png');
  // car + police: plain white cab, white Hoysala MPV
  await page.goto(`${base}/games/slipline/` +
    '?map=bengaluru-mg&level=1&nointro=1&autostart=1');
  await page.waitForFunction(() => window.__SLIPLINE__,
    null, { timeout: 30000, polling: 300 });
  await sleep(600);
  await page.evaluate(() => {
    window.__SLIPLINE__.forceScenario('seen');
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  await sleep(500); await shot('10-car-police-390.png');
  report.perf = await page.evaluate(() => window.__SLIPLINE__.perf);
  fs.writeFileSync(path.join(out, 'report.json'),
    JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ errors: report.errors,
    bengaluru: report.bengaluru, furniture: report.furniture,
    buildingsOk: report.buildings.ok,
    counts: report.buildings.counts }, null, 2));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
