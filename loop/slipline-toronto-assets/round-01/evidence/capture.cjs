// Toronto round-01 evidence: 390x844 headless Chromium.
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
  '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg' };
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
  // menu (Toronto backdrop should be the city behind the sheet)
  await page.goto(`${base}/games/slipline/?map=toronto-downtown`);
  await page.waitForFunction(() => window.__SLIPLINE__,
    null, { timeout: 30000, polling: 300 });
  await page.waitForFunction(() =>
    window.__SLIPLINE__.toronto &&
    window.__SLIPLINE__.toronto.bake.done,
    null, { timeout: 30000, polling: 300 }).catch(() => {});
  await sleep(700);
  await shot('01-menu-390.png');
  report.toronto = await page.evaluate(() =>
    window.__SLIPLINE__.toronto);
  report.furniture = await page.evaluate(() =>
    window.__SLIPLINE__.streetFurniture.validate());
  report.buildings = await page.evaluate(() =>
    window.__SLIPLINE__.buildings.validate());
  // 5s intro dive: hold, mid, landing
  await page.click('#startBtn');
  await sleep(450); await shot('02-intro-hold-390.png');
  await sleep(2100); await shot('03-intro-mid-390.png');
  await sleep(2100); await shot('04-intro-landing-390.png');
  await sleep(900);
  await page.evaluate(() => {
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  report.stateAfterIntro = await page.evaluate(() =>
    window.__SLIPLINE__.state);
  // gameplay: King/Bay financial + streetcar + signs
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: 369, y: -139, phi: 0, zoom: 1 });
  });
  await sleep(350); await shot('05-king-bay-390.png');
  // landmark: Front/John looking at CN + Rogers + Gardiner
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: -170, y: -650, phi: 0,
      zoom: 0.5 });
  });
  await sleep(350); await shot('06-cn-rogers-390.png');
  // Union + Royal York + PATH
  await page.evaluate(() => {
    window.__SLIPLINE__.setView({ x: 300, y: -380, phi: 0,
      zoom: 0.8 });
  });
  await sleep(350); await shot('07-union-390.png');
  // Queen streetcar + MAXIMUM sign (view follows the Flexity)
  await page.evaluate(() => {
    const car = window.__SLIPLINE__.toronto.streetcars
      .find(c => c.street.startsWith('Queen'));
    window.__SLIPLINE__.setView({ x: car.x, y: car.y, phi: 0,
      zoom: 1 });
  });
  await sleep(350); await shot('08-queen-streetcar-390.png');
  // car + police in gameplay: orange/green taxi, white red/blue SUV
  await page.goto(`${base}/games/slipline/` +
    '?map=toronto-downtown&level=1&nointro=1&autostart=1');
  await page.waitForFunction(() => window.__SLIPLINE__,
    null, { timeout: 30000, polling: 300 });
  await sleep(600);
  await page.evaluate(() => {
    window.__SLIPLINE__.forceScenario('seen');
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  await sleep(500); await shot('09-car-police-390.png');
  report.perf = await page.evaluate(() =>
    window.__SLIPLINE__.perf);
  fs.writeFileSync(path.join(out, 'report.json'),
    JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2).slice(0, 3000));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
