// Round 02 perf probe (reviewer P1-4 redo): FIXED scene and speed.
// One frozen rain chase (scenario=seen, phase pinned playing,
// player speed pinned 32, sim never stepped), draw() timed directly
// per config so rAF quantization cannot hide pass cost. One pass
// stubbed at a time from the all-on baseline (not cumulative), so
// each delta attributes to the named pass; counts are reset before
// a final draw per config, so labels match counts exactly.
// Interleaved 5-draw bursts x12 cycles per config, order rotated,
// 1px readback flush per burst (see evaluate).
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
  await page.goto(`${base}/games/slipline/?autostart=1&nointro=1&rain=on&scenario=seen`);
  await page.waitForFunction(() => window.__SLIPLINE__, null, { timeout: 30000, polling: 250 });
  await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
    null, { timeout: 90000, polling: 500 }).catch(() => {});
  await sleep(2500); // wet road fully in

  const result = await page.evaluate(() => {
    // Interleaved bursts: configs rotate every 5 draws so machine
    // load drift is shared, and a 1px readback after each burst
    // forces the software raster to flush inside that config's
    // time (tight-loop draw() alone only measures JS enqueue;
    // the flush stalls are the real cost, seen as avg >> p50).
    const SPEED = 32, BURST = 5, CYCLES = 12;
    const orig = { ground: gfxGroundPass, world: gfxWorldPass,
      post: gfxPostPass, car: gfxCarFinish };
    const configs = [
      ['all-on', () => {}],
      ['ground-off (kerb AO + body reflection)', () => { gfxGroundPass = function () {}; }],
      ['world-off (fog + bloom)', () => { gfxWorldPass = function () {}; }],
      ['carfinish-off (normal/roughness/clearcoat/detail)', () => { gfxCarFinish = function () {}; }],
      ['post-off (grade + grain + motion streaks)', () => { gfxPostPass = function () {}; }],
      ['all-off (gfx=0 equivalent)', () => { GFX.enabled = false; }],
    ];
    function restore() {
      gfxGroundPass = orig.ground; gfxWorldPass = orig.world;
      gfxPostPass = orig.post; gfxCarFinish = orig.car;
      GFX.enabled = true;
    }
    function pinScene() { G.phase = 'playing'; G.player.speed = SPEED; }
    const totals = {}; configs.forEach(([label]) => {
      totals[label] = { ms: 0, draws: 0, burstAvgs: [] }; });
    // warmup: sprites/JIT/raster caches
    restore(); pinScene();
    for (let i = 0; i < 10; i++) draw();
    ctx.getImageData(0, 0, 1, 1);
    for (let cycle = 0; cycle < CYCLES; cycle++) {
      const order = configs.map((_, i) => configs[(i + cycle) % configs.length]);
      for (const [label, apply] of order) {
        restore(); apply(); pinScene();
        const t0 = performance.now();
        for (let i = 0; i < BURST; i++) { pinScene(); draw(); }
        ctx.getImageData(0, 0, 1, 1); // flush raster into this config
        const ms = performance.now() - t0;
        totals[label].ms += ms; totals[label].draws += BURST;
        totals[label].burstAvgs.push(Math.round(ms / BURST * 100) / 100);
      }
    }
    const summary = configs.map(([label, apply]) => {
      restore(); apply();
      GFX.counts = { aoEdges: 0, reflections: 0, fogBanks: 0, blooms: 0,
        carFinishes: 0, streaks: 0, gradeFills: 0, grain: 0 };
      pinScene(); draw();
      const t = totals[label];
      const sorted = t.burstAvgs.slice().sort((a, b) => a - b);
      return { label, draws: t.draws,
        drawMsAvg: Math.round(t.ms / t.draws * 100) / 100,
        burstAvgMedian: sorted[Math.floor(sorted.length / 2)],
        burstAvgs: t.burstAvgs,
        counts: { ...GFX.counts }, speed: G.player.speed, phase: G.phase };
    });
    restore(); pinScene(); draw();
    const allOn = summary[0].drawMsAvg;
    summary.forEach(r => {
      r.deltaVsAllOnMs = Math.round((allOn - r.drawMsAvg) * 100) / 100;
    });
    return { scene: 'Seattle L1 scenario=seen, rain on, frozen sim, ' +
        'phase=playing, player speed pinned 32; interleaved 5-draw ' +
        'bursts x12 cycles, 1px readback flush per burst',
      viewport: '390x844 DSF2 headless software raster',
      gfx: window.__SLIPLINE__.graphics, summary };
  });

  result.summary.forEach(r => console.log(r.label,
    'drawMsAvg', r.drawMsAvg, 'burstMedian', r.burstAvgMedian,
    'saves vs all-on', r.deltaVsAllOnMs + 'ms',
    'speed', r.speed, 'counts', JSON.stringify(r.counts)));
  fs.writeFileSync(path.join(__dirname, 'perf-probe.json'),
    JSON.stringify(result, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
