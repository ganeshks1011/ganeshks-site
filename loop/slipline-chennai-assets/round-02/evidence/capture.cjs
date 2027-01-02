// Chennai round-02 evidence: 390x844 headless Chromium.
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
  await page.goto(`${base}/games/slipline/?map=chennai-anna-salai`);
  await page.waitForFunction(() => window.__SLIPLINE__,
    null, { timeout: 30000, polling: 300 });
  await page.waitForFunction(() =>
    window.__SLIPLINE__.chennai &&
    window.__SLIPLINE__.chennai.bake.done,
    null, { timeout: 30000, polling: 300 }).catch(() => {});
  await page.waitForFunction(() =>
    window.__SLIPLINE__.buildings.validate().baked,
    null, { timeout: 60000, polling: 500 }).catch(() => {});
  await sleep(700);
  await shot('01-menu-390.png');
  report.chennai = await page.evaluate(() =>
    window.__SLIPLINE__.chennai);
  report.furniture = await page.evaluate(() =>
    window.__SLIPLINE__.streetFurniture.validate());
  report.buildings = await page.evaluate(() =>
    window.__SLIPLINE__.buildings.validate());
  await page.click('#startBtn');
  // Freeze intro at exact p (round2 timing fix): stretch dur so
  // wall-clock drift during slow headless screenshots cannot
  // advance the dive past the labelled frame. Record p + scale.
  report.introFrames = [];
  async function introShot(pFrac, name) {
    await page.evaluate((pf) => {
      if (!introZoom) return;
      introZoom.dur = 500000;
      introZoom.t0 = performance.now() - pf * 500000;
    }, pFrac);
    await sleep(350);
    const info = await page.evaluate(() => ({
      p: introZoom ? (performance.now() - introZoom.t0) / introZoom.dur : null,
      camZoom, camX: Math.round(cam.x), camY: Math.round(cam.y),
      scale: Math.round(viewScale() * 1000) / 1000 }));
    report.introFrames.push({ name, targetP: pFrac, ...info });
    await shot(name);
  }
  await introShot(0.024, '02-intro-hold-390.png');
  await introShot(0.5, '03-intro-mid-390.png');
  await introShot(0.92, '04-intro-landing-390.png');
  await page.evaluate(() => {
    if (introZoom) { introZoom.dur = 5000;
      introZoom.t0 = performance.now() - 4900; }
  });
  await sleep(900);
  await page.evaluate(() => {
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  report.stateAfterIntro = await page.evaluate(() =>
    window.__SLIPLINE__.state);
  // gameplay: Anna Salai LIC + heritage + metro + signs
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: 60, y: 160, phi: 0, zoom: 0.62 });
  });
  await sleep(350); await shot('05-anna-salai-390.png');
  // Thousand Lights + Spencer south-west of LIC
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: -190, y: -30, phi: 0, zoom: 0.62 });
  });
  await sleep(350); await shot('06-thousand-lights-390.png');
  // Central + Ripon north-east backdrop
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: 620, y: 1840, phi: 0, zoom: 0.34 });
  });
  await sleep(350); await shot('07-central-ripon-390.png');
  // Marina arc + lighthouse on the sand
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: 980, y: -820, phi: 0, zoom: 0.5 });
  });
  await sleep(350); await shot('08-marina-lighthouse-390.png');
  // MRTS train framed on the train itself
  await page.evaluate(() => {
    const tr = window.__SLIPLINE__.chennai.transit
      .find(c => c.kind === 'mrts');
    window.__SLIPLINE__.setView({ x: tr.x, y: tr.y, phi: 0, zoom: 0.8 });
    return tr;
  });
  await sleep(120); await shot('09-mrts-390.png');
  // MTC bus framed on the bus itself
  await page.evaluate(() => {
    const bs = window.__SLIPLINE__.chennai.transit
      .find(c => c.kind === 'bus');
    if (bs) window.__SLIPLINE__.setView({ x: bs.x, y: bs.y, phi: 0, zoom: 0.8 });
    return bs;
  });
  await sleep(120); await shot('11-bus-390.png');
  // car + police: yellow-black auto, white GCP SUV
  await page.goto(`${base}/games/slipline/` +
    '?map=chennai-anna-salai&level=1&nointro=1&autostart=1');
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
    chennai: report.chennai, furniture: report.furniture,
    buildingsOk: report.buildings.ok,
    counts: report.buildings.counts }, null, 2));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
