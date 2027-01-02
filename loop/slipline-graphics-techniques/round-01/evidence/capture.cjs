// Graphics-techniques evidence: 390x844 headless Chromium.
// Usage: node capture.cjs <prefix>   (prefix = before | after)
// Same URLs/scenes for both prefixes so frames are comparable.
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require('/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const repoRoot = path.join(__dirname, '..', '..', '..', '..');
const out = __dirname;
const prefix = process.argv[2] || 'before';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(repoRoot, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); }
  });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(prefix, ...a);

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const report = { prefix, scenes: {}, errors: [] };

  async function scene(name, query, settleMs, clip) {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
      deviceScaleFactor: 2, timezoneId: 'America/Los_Angeles', locale: 'en-US'
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => report.errors.push(name + ': ' + e.message));
    await page.goto(`${base}/games/slipline/?${query}`);
    await page.waitForFunction(() => window.__SLIPLINE__, null, { timeout: 30000, polling: 250 });
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, { timeout: 90000, polling: 500 }).catch(() => log(name, 'bake wait timeout'));
    await sleep(settleMs);
    const info = await page.evaluate(() => ({
      state: window.__SLIPLINE__.state, view: window.__SLIPLINE__.view,
      rain: window.__SLIPLINE__.rain.state,
      canvasMB: window.__SLIPLINE__.perf.bake.canvas,
      gfx: window.__SLIPLINE__.graphics || null
    }));
    const file = `${prefix}-${name}-390.png`;
    await page.screenshot({ timeout: 120000, animations: 'disabled', path: path.join(out, file), clip });
    report.scenes[name] = { file, state: info.state, view: info.view, rain: info.rain, canvasMB: info.canvasMB, gfx: info.gfx };
    log('shot', file, 'phase', info.state.phase, 'speed', info.state.playerSpeed, 'rainWet', info.rain.wet);
    await ctx.close();
    return info;
  }

  // 1 Seattle chase, dry (scenario=seen stages police 42m behind, paused)
  await scene('chase-dry', 'autostart=1&nointro=1&rain=off&scenario=seen', 1200);
  // 2 same chase, rain on (wet road / puddles / reflections)
  await scene('chase-rain', 'autostart=1&nointro=1&rain=on&scenario=seen', 2500);
  // 3 close crop: zoomed paused view centred on the player area
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
      deviceScaleFactor: 2, timezoneId: 'America/Los_Angeles', locale: 'en-US'
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => report.errors.push('crop: ' + e.message));
    await page.goto(`${base}/games/slipline/?autostart=1&nointro=1&rain=on&scenario=seen`);
    await page.waitForFunction(() => window.__SLIPLINE__, null, { timeout: 30000, polling: 250 });
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, { timeout: 90000, polling: 500 }).catch(() => {});
    await sleep(1500);
    await page.evaluate(() => window.__SLIPLINE__.setView({ zoom: 2.1 }));
    await sleep(400);
    const file = `${prefix}-crop-car-building-390.png`;
    await page.screenshot({ timeout: 120000, animations: 'disabled', path: path.join(out, file),
      clip: { x: 0, y: 220, width: 390, height: 420 } });
    report.scenes.crop = { file };
    log('shot', file);
    await ctx.close();
  }
  // 4 live perf: autoplay + rain (worst case), measure rAF deltas 8s after bake
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
      deviceScaleFactor: 2, timezoneId: 'America/Los_Angeles', locale: 'en-US'
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => report.errors.push('perf: ' + e.message));
    await page.goto(`${base}/games/slipline/?autostart=1&nointro=1&rain=on&autoplay=1`);
    await page.waitForFunction(() => window.__SLIPLINE__, null, { timeout: 30000, polling: 250 });
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, { timeout: 90000, polling: 500 }).catch(() => {});
    await sleep(2000); // settle into chase speed
    const perf = await page.evaluate(() => new Promise(resolve => {
      const deltas = []; let last = performance.now(); const t0 = last;
      function tick(now) {
        deltas.push(now - last); last = now;
        if (now - t0 < 8000) requestAnimationFrame(tick);
        else {
          const a = deltas.slice(1).sort((x, y) => x - y);
          const avg = a.reduce((s, v) => s + v, 0) / a.length;
          resolve({
            frames: a.length, fps: Math.round(10000 / avg) / 10,
            frameMsAvg: Math.round(avg * 10) / 10,
            frameMsP50: Math.round(a[Math.floor(a.length * 0.5)] * 10) / 10,
            frameMsP95: Math.round(a[Math.floor(a.length * 0.95)] * 10) / 10,
            frameMsMax: Math.round(a[a.length - 1] * 10) / 10,
            gamePerf: window.__SLIPLINE__.perf,
            state: window.__SLIPLINE__.state,
            gfx: window.__SLIPLINE__.graphics || null
          });
        }
      }
      requestAnimationFrame(tick);
    }));
    report.perf = perf;
    log('perf fps', perf.fps, 'p50', perf.frameMsP50, 'p95', perf.frameMsP95,
      'drawMsAvg(cum)', perf.gamePerf.drawMsAvg, 'canvasMB', perf.gamePerf.bake.canvasMB,
      'speed', perf.state.playerSpeed);
    await ctx.close();
  }

  fs.writeFileSync(path.join(out, `perf-${prefix}.json`), JSON.stringify(report, null, 1));
  await browser.close(); server.close();
  log('done errors', report.errors.length, report.errors);
})().catch(e => { console.error(e); process.exit(1); });
