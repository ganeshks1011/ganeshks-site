// Las Vegas round-02 P0 evidence: caption frame + monorail
// guideway, 390x844 headless Chromium. Run: node capture.cjs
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
  await sleep(500);
  report.lasvegas = await page.evaluate(() =>
    window.__SLIPLINE__.lasvegas);
  await page.click('#startBtn');
  await page.evaluate(() => {
    if (introZoom) introZoom.t0 = performance.now() - 125;
  });
  await sleep(220);
  report.hold = await page.evaluate(() => ({
    p: introZoom ? Math.min(1,
      (performance.now() - introZoom.t0) / 5000) : null,
    scale: viewScale(), cam: { x: cam.x, y: cam.y },
    frame: LV.frame }));
  await shot('01-intro-hold-390.png');
  await sleep(5200);
  await page.evaluate(() => {
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  const tr = await page.evaluate(() => {
    const t = window.__SLIPLINE__.lasvegas.transit
      .find(c => c.kind === 'monorail');
    window.__SLIPLINE__.setView({ x: t.x, y: t.y, phi: 0, zoom: 0.8 });
    return t;
  });
  report.monorailAt = tr;
  await sleep(150); await shot('02-monorail-guideway-390.png');
  fs.writeFileSync(path.join(out, 'report.json'),
    JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ errors: report.errors,
    hold: report.hold, validate: report.lasvegas.validate },
    null, 2));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
