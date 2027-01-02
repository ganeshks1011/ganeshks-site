// Toronto round-02 P1-fix evidence: 390x844 headless Chromium.
// Run: node capture.cjs (serves repo root, writes PNGs+report.json)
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
    timezoneId: 'America/Toronto', locale: 'en-CA' });
  const page = await ctx.newPage();
  page.on('pageerror', e => report.errors.push(e.message));
  async function shot(name) {
    await page.screenshot({ path: path.join(out, name) });
    report.shots.push(name); console.log('shot', name);
  }
  async function view(v) {
    await page.evaluate((vv) => {
      window.__SLIPLINE__.setView(vv);
      document.getElementById('swipeIntro').classList.remove('on');
      document.getElementById('introCard').classList.remove('on');
    }, v);
    await sleep(320);
  }
  await page.goto(`${base}/games/slipline/?map=toronto-downtown`);
  await page.waitForFunction(() => window.__SLIPLINE__,
    null, { timeout: 30000, polling: 300 });
  await page.waitForFunction(() =>
    window.__SLIPLINE__.toronto &&
    window.__SLIPLINE__.toronto.bake.done,
    null, { timeout: 30000, polling: 300 }).catch(() => {});
  await sleep(600);
  report.toronto = await page.evaluate(() =>
    window.__SLIPLINE__.toronto);
  report.furniture = await page.evaluate(() =>
    window.__SLIPLINE__.streetFurniture.validate());
  // intro hold: backdrop checker variance + harbourfront fabric
  await page.click('#startBtn');
  await page.evaluate(() => { introZoom.t0 = performance.now() - 200; });
  await sleep(150); await shot('01-intro-hold-390.png');
  await sleep(5200);
  await page.evaluate(() => {
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  // streetcars on rails at gameplay zoom, north-up
  for (const [name, street] of [['02-king-streetcar-390.png',
      'King Street West'],
    ['03-queen-streetcar-390.png', 'Queen Street West']]) {
    const car = await page.evaluate((st) =>
      window.__SLIPLINE__.toronto.streetcars
        .find(c => c.street === st), street);
    await view({ x: car.x, y: car.y, phi: 0, zoom: 1 });
    await shot(name);
  }
  // City Hall + Royal York at gameplay zoom (were vanishing)
  await view({ x: 168, y: 150, phi: 0, zoom: 1 });
  await shot('04-city-hall-gameplay-390.png');
  await view({ x: 200, y: -358, phi: 0, zoom: 1 });
  await shot('05-royal-york-gameplay-390.png');
  // Union trainshed/headhouse/rail fan
  await view({ x: 340, y: -460, phi: 0, zoom: 0.72 });
  await shot('06-union-390.png');
  // CN pale concrete pod + Rogers + harbourfront fill
  await view({ x: -160, y: -700, phi: 0, zoom: 0.72 });
  await shot('07-cn-harbourfront-390.png');
  await view({ x: 60, y: -820, phi: 0, zoom: 0.6 });
  await shot('08-harbourfront-390.png');
  // blue mixed-case blades at King/Bay gameplay
  await view({ x: 369, y: -139, phi: 0, zoom: 1 });
  await shot('09-king-bay-blades-390.png');
  // blade text renders at the player's nearest junctions
  const pp = await page.evaluate(() => {
    const st = window.__SLIPLINE__.state;
    return { x: st.playerPos.x, y: st.playerPos.y };
  });
  await view({ x: pp.x, y: pp.y, phi: 0, zoom: 1 });
  await shot('10-blades-player-390.png');
  report.perf = await page.evaluate(() =>
    window.__SLIPLINE__.perf);
  fs.writeFileSync(path.join(out, 'report.json'),
    JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ errors: report.errors,
    validate: report.toronto.validate,
    streetcars: report.toronto.streetcars,
    furniture: report.furniture }, null, 2));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
