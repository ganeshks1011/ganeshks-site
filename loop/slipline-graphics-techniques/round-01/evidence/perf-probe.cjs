// Isolate per-pass raster cost: same live autoplay+rain session,
// disable one graphics pass at a time, measure rAF deltas 5s each.
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require('/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const repoRoot = path.join(__dirname, '..', '..', '..', '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(repoRoot, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); }
  });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true, deviceScaleFactor: 2,
    timezoneId: 'America/Los_Angeles', locale: 'en-US' });
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('ERR', e.message));
  await page.goto(`${base}/games/slipline/?autostart=1&nointro=1&rain=on&autoplay=1`);
  await page.waitForFunction(() => window.__SLIPLINE__, null, { timeout: 30000, polling: 250 });
  await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
    null, { timeout: 90000, polling: 500 }).catch(() => {});
  await sleep(2000);
  const measure = label => page.evaluate(label => new Promise(resolve => {
    const deltas = []; let last = performance.now(); const t0 = last;
    (function tick(now) {
      deltas.push(now - last); last = now;
      if (now - t0 < 5000) requestAnimationFrame(tick);
      else {
        const a = deltas.slice(1).sort((x, y) => x - y);
        resolve({ label, frames: a.length,
          p50: Math.round(a[Math.floor(a.length * 0.5)] * 10) / 10,
          p95: Math.round(a[Math.floor(a.length * 0.95)] * 10) / 10,
          gfx: window.__SLIPLINE__.graphics,
          speed: window.__SLIPLINE__.state.playerSpeed });
      }
    })(performance.now());
  }), label);
  const out = [];
  out.push(await measure('all-on'));
  await page.evaluate(() => { window.__savedPost = gfxPostPass; gfxPostPass = function () {}; });
  out.push(await measure('post-off (grain+streaks)'));
  await page.evaluate(() => { gfxPostPass = window.__savedPost; window.__savedWorld = gfxWorldPass; gfxWorldPass = function () {}; });
  out.push(await measure('world-off (fog+bloom+grade)'));
  await page.evaluate(() => { gfxWorldPass = window.__savedWorld; window.__savedGround = gfxGroundPass; gfxGroundPass = function () {}; });
  out.push(await measure('ground-off (AO+reflection)'));
  await page.evaluate(() => { gfxGroundPass = window.__savedGround; window.__savedCar = gfxCarFinish; gfxCarFinish = function () {}; });
  out.push(await measure('carfinish-off'));
  await page.evaluate(() => { gfxCarFinish = window.__savedCar; GFX.enabled = false; });
  out.push(await measure('all-off (gfx=0 equivalent)'));
  out.forEach(r => console.log(r.label, 'p50', r.p50, 'p95', r.p95, 'frames', r.frames, 'speed', r.speed, 'counts', JSON.stringify(r.gfx && r.gfx.counts)));
  fs.writeFileSync(path.join(__dirname, 'perf-probe.json'), JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
