// Round-01 evidence: 390x844 headless Chromium, local server (fresh
// process = restarted server after edits). Turn sweep at one centre
// (composites baked at spawn heading, then blit-rotated), a forced
// scale-rebake frame at 135deg, chase, EXIT, per-city car previews.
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
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({args: ['--no-sandbox', '--disable-dev-shm-usage']});
  const report = {base, shots: [], errors: []};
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

  // 1 turn sweep, same centre, headings 0/45/90/135
  let {ctx, page} = await newPage();
  await page.goto(`${base}/games/slipline/?map=seattle-downtown&level=1&nointro=1&autostart=1`);
  await page.waitForFunction(() => window.__SLIPLINE__ &&
    window.__SLIPLINE__.state.phase === 'playing', null,
    {timeout: 30000, polling: 500});
  await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
    null, {timeout: 60000, polling: 500}).catch(() => {});
  await sleep(1200); // composites resident at spawn heading
  const centre = await page.evaluate(() =>
    window.__SLIPLINE__.state.playerPos);
  // frame() eases camPhi back to player heading every rAF, which
  // would undo setView before the screenshot: freeze the loop and
  // draw each sweep frame manually.
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await sleep(120);
  report.centre = centre;
  for (const h of [0, 45, 90, 135]) {
    await page.evaluate(([deg, c]) => {
      window.__SLIPLINE__.setView({phi: deg * Math.PI / 180 - Math.PI / 2,
        x: c.x, y: c.y, zoom: 1});
    }, [h, centre]);
    await sleep(250);
    await shot(page, `turn-heading-${String(h).padStart(3, '0')}-390.png`);
  }
  // forced rebake at 135deg: zoom past stale band, pump frames so
  // budgeted rebakes land, then back to zoom 1 and pump again.
  // Roof clutter/mottling must paint identically (world frame).
  await page.evaluate(c => {
    const H = window.__SLIPLINE__;
    H.setView({phi: 135 * Math.PI / 180 - Math.PI / 2, x: c.x, y: c.y, zoom: 1.55});
    for (let i = 0; i < 40; i++) H.drawFrame(performance.now() + i * 16);
    H.setView({phi: 135 * Math.PI / 180 - Math.PI / 2, x: c.x, y: c.y, zoom: 1});
    for (let i = 0; i < 40; i++) H.drawFrame(performance.now() + 1000 + i * 16);
  }, centre);
  await sleep(300);
  await shot(page, 'turn-heading-135-rebaked-390.png');
  report.perfAfterSweep = await page.evaluate(() =>
    window.__SLIPLINE__.perf);
  await ctx.close();

  // 2 gameplay chase (police 2.5D + cone) and EXIT readability
  ({ctx, page} = await newPage());
  await page.goto(`${base}/games/slipline/?map=seattle-downtown&level=3&nointro=1&autostart=1`);
  await page.waitForFunction(() => window.__SLIPLINE__ &&
    window.__SLIPLINE__.state.phase === 'playing', null,
    {timeout: 30000, polling: 500});
  await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
    null, {timeout: 60000, polling: 500}).catch(() => {});
  await page.evaluate(() => window.__SLIPLINE__.forceScenario('seen'));
  await sleep(600);
  await shot(page, 'gameplay-chase-390.png');
  await page.evaluate(() => window.__SLIPLINE__.forceScenario('exit'));
  await sleep(600);
  await shot(page, 'gameplay-exit-390.png');
  await ctx.close();

  // 3 car lineup: Seattle cab, Chennai auto, Dubai supercar previews
  ({ctx, page} = await newPage());
  await page.goto(`${base}/games/slipline/`);
  await page.waitForFunction(() => window.__SLIPLINE__, null,
    {timeout: 30000, polling: 500});
  for (const id of ['seattle-downtown', 'chennai-anna-salai', 'dubai-business-bay']) {
    const data = await page.evaluate(cityId => {
      window.__SLIPLINE__.setCity(cityId);
      return {img: document.querySelector('#carPreviewCanvas').toDataURL('image/png'),
        name: document.querySelector('#carPreviewName').textContent};
    }, id);
    fs.writeFileSync(path.join(out, `car-${id}.png`),
      Buffer.from(data.img.split(',')[1], 'base64'));
    report.shots.push(`car-${id}.png (${data.name})`);
    console.log('car', id, data.name);
  }
  await ctx.close();

  fs.writeFileSync(path.join(out, 'capture-report.json'),
    JSON.stringify(report, null, 1));
  console.log(JSON.stringify({errors: report.errors, shots: report.shots}, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
