// London round-01 evidence: 390x844 headless Chromium.
// Run: node capture.cjs (serves repo root, writes PNGs + report)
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
  const report = { shots: [], errors: [], intro: {} };
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 1,
    timezoneId: 'Europe/London', locale: 'en-GB' });
  const page = await ctx.newPage();
  page.on('pageerror', e => report.errors.push(e.message));
  async function shot(name) {
    await page.screenshot({ path: path.join(out, name) });
    report.shots.push(name); console.log('shot', name);
  }
  async function view(x, y, zoom, name) {
    await page.evaluate(v => window.__SLIPLINE__.setView(v),
      { x, y, phi: 0, zoom });
    await sleep(350); await shot(name);
  }
  await page.goto(`${base}/games/slipline/?map=london-mayfair`);
  await page.waitForFunction(() => window.__SLIPLINE__,
    null, { timeout: 30000, polling: 300 });
  await page.waitForFunction(() =>
    window.__SLIPLINE__.london &&
    window.__SLIPLINE__.london.bake.done,
    null, { timeout: 30000, polling: 300 }).catch(() => {});
  await page.waitForFunction(() =>
    window.__SLIPLINE__.buildings.validate().baked,
    null, { timeout: 60000, polling: 500 }).catch(() => {});
  await sleep(700);
  await shot('01-menu-390.png');
  report.london = await page.evaluate(() =>
    window.__SLIPLINE__.london);
  report.furniture = await page.evaluate(() =>
    window.__SLIPLINE__.streetFurniture.validate());
  report.buildings = await page.evaluate(() =>
    window.__SLIPLINE__.buildings.validate());
  await page.click('#startBtn');
  for (const [key, ms, name] of [
    ['hold', 125, '02-intro-hold-390.png'],
    ['mid', 2500, '03-intro-mid-390.png'],
    ['landing', 4600, '04-intro-landing-390.png']]) {
    await page.evaluate(m => {
      if (introZoom) introZoom.t0 = performance.now() - m;
    }, ms);
    await sleep(220);
    report.intro[key] = await page.evaluate(() => ({
      p: introZoom ? Math.min(1,
        (performance.now() - introZoom.t0) / 5000) : null,
      scale: viewScale(), cam: { x: cam.x, y: cam.y } }));
    await shot(name);
  }
  await sleep(900);
  await page.evaluate(() => {
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  report.stateAfterIntro = await page.evaluate(() =>
    window.__SLIPLINE__.state);
  // Thames, Westminster clock tower, wheel south bank
  await view(-80, -980, 0.26, '05-thames-westminster-eye-390.png');
  // Tower Bridge, dome, shard east
  await view(900, -950, 0.26, '06-tower-bridge-east-390.png');
  // Piccadilly Circus + squares + terraces
  await view(60, -180, 0.62, '07-piccadilly-squares-390.png');
  // Oxford Circus signs/markings/tube
  await view(-218, 298, 0.8, '08-oxford-circus-signs-390.png');
  // street scale markings: zebra/box/kerbs
  await view(125, -262, 1.35, '09-street-markings-390.png');
  // red double-decker framed on the bus
  const bs = await page.evaluate(() => {
    const b = window.__SLIPLINE__.london.transit
      .find(c => c.kind === 'redBus');
    if (b) window.__SLIPLINE__.setView(
      { x: b.x, y: b.y, phi: 0, zoom: 1.1 });
    return b;
  });
  report.redBusAt = bs;
  await sleep(150); await shot('10-red-bus-390.png');
  // black cab + Met Battenburg police, seen scenario
  await page.goto(`${base}/games/slipline/` +
    '?map=london-mayfair&level=1&nointro=1&autostart=1');
  await page.waitForFunction(() => window.__SLIPLINE__,
    null, { timeout: 30000, polling: 300 });
  await sleep(600);
  await page.evaluate(() => {
    window.__SLIPLINE__.forceScenario('seen');
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  await sleep(500); await shot('11-car-police-390.png');
  report.perf = await page.evaluate(() => window.__SLIPLINE__.perf);
  fs.writeFileSync(path.join(out, 'report.json'),
    JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ errors: report.errors,
    intro: report.intro, london: report.london,
    furniture: report.furniture,
    buildingsOk: report.buildings.ok,
    counts: report.buildings.counts }, null, 2));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
