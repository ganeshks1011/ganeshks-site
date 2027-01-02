// Round 02 evidence: P1 fixes (fog/grade) + missing frames
// (EXIT locked/open, at-speed streaks, bus-vs-supercar roughness,
// isolated wet body reflection). 390x844, DSF 2, headless Chromium.
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require('/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const repoRoot = path.join(__dirname, '..', '..', '..', '..');
const out = __dirname;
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
const log = (...a) => console.log(...a);
const only = process.argv.slice(2);
const want = name => !only.length || only.some(o => name.includes(o));

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const report = { scenes: {}, errors: [] };

  async function open(query) {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
      deviceScaleFactor: 2, timezoneId: 'America/Los_Angeles', locale: 'en-US'
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => report.errors.push(query + ': ' + e.message));
    await page.goto(`${base}/games/slipline/?${query}`);
    await page.waitForFunction(() => window.__SLIPLINE__, null, { timeout: 30000, polling: 250 });
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, { timeout: 90000, polling: 500 }).catch(() => log('bake wait timeout', query));
    return { ctx, page };
  }
  const info = page => page.evaluate(() => ({
    state: window.__SLIPLINE__.state, view: window.__SLIPLINE__.view,
    rain: window.__SLIPLINE__.rain.state, gfx: window.__SLIPLINE__.graphics
  }));
  async function shot(page, name, clip, live) {
    const file = `${name}-390.png`;
    await page.screenshot({ timeout: 120000, path: path.join(out, file), clip: clip || undefined,
      animations: live ? 'allow' : 'disabled' });
    log('shot', file);
    return file;
  }

  // 1/2 chase dry + rain, same staging as round 01 (fog/grade A/B)
  for (const [name, q] of [
    ['chase-dry', 'autostart=1&nointro=1&rain=off&scenario=seen'],
    ['chase-rain', 'autostart=1&nointro=1&rain=on&scenario=seen']]) {
    if (!want(name)) continue;
    const { ctx, page } = await open(q);
    await sleep(name === 'chase-rain' ? 2500 : 1200);
    report.scenes[name] = { file: await shot(page, name), ...(await info(page)) };
    await ctx.close();
  }

  // 3 EXIT marker in frame, locked and open (bloom on, dry)
  for (const [name, q] of [
    ['exit-locked', 'autostart=1&nointro=1&rain=off&scenario=exitlocked'],
    ['exit-open', 'autostart=1&nointro=1&rain=off&scenario=exit']]) {
    if (!want(name)) continue;
    const { ctx, page } = await open(q);
    await sleep(1500);
    const i = await info(page);
    report.scenes[name] = { file: await shot(page, name), ...i };
    log(name, 'exitLocked', i.state.exitLocked, 'blooms', i.gfx.counts.blooms);
    await ctx.close();
  }

  // 4 at-speed frame: autoplay live, shoot only at speed >= 30 so
  // peripheral streaks are at full strength; centre stays clean.
  if (want('motion')) {
    const { ctx, page } = await open('autostart=1&nointro=1&rain=off&autoplay=1');
    let got = null;
    for (let t = 0; t < 90 && !got; t++) {
      await sleep(700);
      const s = await page.evaluate(() => ({
        phase: window.__SLIPLINE__.state.phase,
        speed: window.__SLIPLINE__.state.playerSpeed,
        streaks: window.__SLIPLINE__.graphics.counts.streaks }));
      if (s.phase === 'playing' && s.speed >= 30 && s.streaks > 0) got = s;
    }
    log('motion speed/streaks at trigger', JSON.stringify(got));
    const file = await shot(page, 'motion-streaks', null, true);
    const i = await info(page);
    report.scenes['motion-streaks'] = { file, trigger: got, ...i };
    log('motion after shot speed', i.state.playerSpeed, 'streaks', i.gfx.counts.streaks);
    await ctx.close();
  }

  // 5 roughness: bus vs supercar, SAME paint/heading/scale, so only
  // per-model gloss differs (bus .42 broad/dim, supercar .98 tight).
  if (want('roughness')) {
    const { ctx, page } = await open('autostart=1&nointro=1&rain=off');
    await sleep(800);
    const sheet = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 780; c.height = 1100;
      c.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:550px;z-index:99999;background:#232830';
      document.body.appendChild(c);
      const g = c.getContext('2d');
      g.fillStyle = '#232830'; g.fillRect(0, 0, 780, 1100);
      g.fillStyle = '#f2f5f9'; g.font = '700 30px system-ui';
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('Roughness: same paint, same light', 24, 40);
      const saved = { ctx, W, H, camX: cam.x, camY: cam.y, camPhi };
      const paint = { body: '#3a6ea5', cabin: '#16202f', roof: '#3a6ea5' };
      try {
        [['bus', 'bus: gloss 0.42, broad dim sheen', 300],
         ['supercar', 'supercar: gloss 0.98, tight hot streak', 790]
        ].forEach(([model, label, cy]) => {
          g.fillStyle = '#272c34'; g.fillRect(12, cy - 210, 756, 420);
          // heading at max lightSide (light from world NW),
          // camPhi matched so the body stays vertical in frame
          const heading = Math.atan2(0.78, 0.62);
          ctx = g; W = 0; H = 0; cam.x = 0; cam.y = 0;
          camPhi = heading - Math.PI / 2;
          g.save(); g.translate(390, cy);
          drawCar(0, 0, heading, 10.5, { model, ...paint }, false, false, null,
            'body', { ambient: false, laneOff: 0 });
          g.restore();
          g.fillStyle = '#eef2f8'; g.font = '700 27px system-ui';
          g.textAlign = 'center'; g.fillText(label, 390, cy + 185);
        });
      } finally {
        ctx = saved.ctx; W = saved.W; H = saved.H;
        cam.x = saved.camX; cam.y = saved.camY; camPhi = saved.camPhi;
      }
      return { glossBus: gfxGlossFor(resolveModel({ model: 'bus' }, false), false, false),
               glossSuper: gfxGlossFor(resolveModel({ model: 'supercar' }, false), false, false) };
    });
    const file = await shot(page, 'roughness-bus-vs-supercar',
      { x: 0, y: 0, width: 390, height: 550 });
    report.scenes['roughness-bus-vs-supercar'] = { file, ...sheet };
    log('roughness gloss', JSON.stringify(sheet));
    await ctx.close();
  }

  // 6 wet body reflection isolated: same frozen rain crop, reflection
  // on vs off (wet forced 0 inside gfxGroundPass only, so puddles,
  // wet road and kerb AO are identical in both frames).
  if (want('reflection')) {
    const { ctx, page } = await open('autostart=1&nointro=1&rain=on');
    await sleep(2000);
    await page.evaluate(() => {
      RAIN.wet = 1;
      G.police.forEach(pol => { pol.x += 600; pol.y += 600; });
      const p = G.player;
      window.__SLIPLINE__.setView({ zoom: 3.0,
        x: p.x - Math.cos(p.heading) * 7,
        y: p.y - Math.sin(p.heading) * 7 });
      draw();
    });
    await sleep(400);
    const clip = { x: 0, y: 190, width: 390, height: 470 };
    const onInfo = await info(page);
    const onFile = await shot(page, 'reflection-on', clip);
    await page.evaluate(() => {
      window.__origGround = gfxGroundPass;
      gfxGroundPass = function (sc, vr) {
        const w = RAIN.wet; RAIN.wet = 0;
        window.__origGround(sc, vr); RAIN.wet = w;
      };
      draw();
    });
    await sleep(300);
    const offInfo = await info(page);
    const offFile = await shot(page, 'reflection-off', clip);
    report.scenes['reflection-on'] = { file: onFile, ...onInfo };
    report.scenes['reflection-off'] = { file: offFile, ...offInfo };
    log('reflection counts on/off', onInfo.gfx.counts.reflections,
      offInfo.gfx.counts.reflections, 'wet', onInfo.rain.wet);
    await ctx.close();
  }

  // 7 live perf: autoplay + rain, rAF deltas 8s after bake (as round 01)
  if (want('perf')) {
    const { ctx, page } = await open('autostart=1&nointro=1&rain=on&autoplay=1');
    await sleep(2000);
    const perf = await page.evaluate(() => new Promise(resolve => {
      const deltas = []; let last = performance.now(); const t0 = last;
      function tick(now) {
        deltas.push(now - last); last = now;
        if (now - t0 < 8000) requestAnimationFrame(tick);
        else {
          const a = deltas.slice(1).sort((x, y) => x - y);
          const avg = a.reduce((s, v) => s + v, 0) / a.length;
          resolve({ frames: a.length, fps: Math.round(10000 / avg) / 10,
            frameMsAvg: Math.round(avg * 10) / 10,
            frameMsP50: Math.round(a[Math.floor(a.length * 0.5)] * 10) / 10,
            frameMsP95: Math.round(a[Math.floor(a.length * 0.95)] * 10) / 10,
            frameMsMax: Math.round(a[a.length - 1] * 10) / 10,
            gamePerf: window.__SLIPLINE__.perf,
            state: window.__SLIPLINE__.state,
            gfx: window.__SLIPLINE__.graphics });
        }
      }
      requestAnimationFrame(tick);
    }));
    report.perf = perf;
    log('perf fps', perf.fps, 'p50', perf.frameMsP50, 'p95', perf.frameMsP95,
      'drawMsAvg(cum)', perf.gamePerf.drawMsAvg,
      'bakeWallMs', perf.gamePerf.bake.wallMs,
      'bakeTotalMs', perf.gamePerf.bake.totalMs,
      'maxSliceMs', perf.gamePerf.bake.maxSliceMs,
      'canvasMB', perf.gamePerf.bake.canvasMB, 'speed', perf.state.playerSpeed);
    await ctx.close();
  }

  // merge so filtered re-runs keep earlier scenes
  try {
    const prev = JSON.parse(fs.readFileSync(path.join(out, 'capture.json'), 'utf8'));
    report.scenes = { ...prev.scenes, ...report.scenes };
    if (!report.perf && prev.perf) report.perf = prev.perf;
  } catch {}
  fs.writeFileSync(path.join(out, 'capture.json'), JSON.stringify(report, null, 1));
  await browser.close(); server.close();
  log('done errors', report.errors.length, report.errors);
})().catch(e => { console.error(e); process.exit(1); });
