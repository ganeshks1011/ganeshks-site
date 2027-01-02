// Round-01 Seattle top-view evidence: real 5s intro dive frames at
// 0/1.5/3/5s (390x844, Start click, sim frozen by intro) + gameplay
// shoreline/downtown frames + bake/canvas/LOD measurement.
// Local only. Run: node capture.cjs   (OUT=/tmp/x for baseline)
let chromium;
try { ({chromium} = require('playwright')); }
catch { ({chromium} = require('/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const repoRoot = path.join(__dirname, '..', '..', '..', '..');
const out = process.env.OUT || __dirname;
fs.mkdirSync(out, {recursive: true});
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
  const report = {base, shots: [], errors: [], intro: []};
  const ctxp = await browser.newContext({
    viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true,
    deviceScaleFactor: 2, timezoneId: 'America/Los_Angeles', locale: 'en-US'});
  const page = await ctxp.newPage();
  page.on('pageerror', e => report.errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') report.errors.push(m.text()); });
  async function shot(name) {
    await page.screenshot({timeout: 120000, animations: 'disabled',
      path: path.join(out, name)});
    report.shots.push(name); console.log('shot', name);
  }
  const tLoad = Date.now();
  await page.goto(`${base}/games/slipline/`);
  await page.waitForFunction(() => window.__SLIPLINE__, null,
    {timeout: 30000, polling: 200});
  report.mapId = await page.evaluate(() => window.__SLIPLINE__.mapId);
  // menu dwell: detail + backdrop bakes run here, not in the dive
  await page.waitForFunction(() =>
    window.__SLIPLINE__.perf.bake.done &&
    (!window.__SLIPLINE__.topview || window.__SLIPLINE__.topview().backdropReady),
    null, {timeout: 90000, polling: 400}).catch(() => {});
  report.menuBakeWaitMs = Date.now() - tLoad;
  report.perfAtMenu = await page.evaluate(() => window.__SLIPLINE__.perf);
  report.canvasAtMenu = await page.evaluate(() => {
    const mb = c => c ? Math.round(c.width * c.height * 4 / 104857.6) / 10 : 0;
    const layers = {};
    if (typeof detailCache !== 'undefined' && detailCache)
      for (const k of ['ground','street','buildings','top','base'])
        layers[k] = {w: detailCache[k].width, h: detailCache[k].height,
          mb: mb(detailCache[k])};
    let comp = 0, compN = 0;
    if (typeof detailCache !== 'undefined' && detailCache)
      for (const k of ['extrude','filler'])
        for (const en of (detailCache[k] || []))
          if (en.cache) { comp += en.cache.px * 4; compN++; }
    let noise = 0;
    if (typeof noiseTiles !== 'undefined')
      for (const k in noiseTiles) noise += mb(noiseTiles[k]);
    return {layers,
      backdrop: (typeof seaBackdrop !== 'undefined' && seaBackdrop)
        ? {w: seaBackdrop.canvas.width, h: seaBackdrop.canvas.height,
           k: seaBackdrop.k, mb: mb(seaBackdrop.canvas)} : null,
      compositesMB: Math.round(comp / 104857.6) / 10, composites: compN,
      noiseMB: Math.round(noise * 10) / 10,
      topview: window.__SLIPLINE__.topview
        ? window.__SLIPLINE__.topview() : null};
  });
  // Intro frames staged at exact dive times: clamp the intro clock
  // (stepIntroZoom wrapper) so screenshots land on 0/1.5/3/5s of the
  // real dive curve; dive duration itself measured unstaged below.
  await page.evaluate(() => {
    window.__introClampMs = null;
    const orig = stepIntroZoom;
    stepIntroZoom = function(now) {
      if (window.__introClampMs !== null && introZoom)
        now = introZoom.t0 + window.__introClampMs;
      orig(now);
    };
  });
  await page.click('#startBtn');
  await page.waitForFunction(() =>
    typeof introZoom !== 'undefined' && introZoom, null,
    {timeout: 15000, polling: 50});
  const targets = [
    {t: 0, name: '01-intro-0s-390.png'},
    {t: 1500, name: '02-intro-1.5s-390.png'},
    {t: 3000, name: '03-intro-3s-390.png'},
    {t: 4990, name: '04-intro-5s-landing-390.png'},
  ];
  for (const tg of targets) {
    await page.evaluate((t) => { window.__introClampMs = t; }, tg.t);
    await sleep(350); // clamped frame settles, composites resident
    const info = await page.evaluate(() => ({
      introMs: introZoom ? Math.round(performance.now() - introZoom.t0) : null,
      clampedMs: window.__introClampMs,
      scale: window.__SLIPLINE__.view.scale,
      zoom: Math.round(camZoom * 1000) / 1000,
      cam: {x: Math.round(cam.x), y: Math.round(cam.y)},
      phase: window.__SLIPLINE__.state.phase,
    }));
    report.intro.push({targetMs: tg.t, staged: true, ...info});
    await shot(tg.name);
  }
  await page.evaluate(() => { window.__introClampMs = null; });
  await page.waitForFunction(() => !introZoom, null,
    {timeout: 20000, polling: 100});
  await sleep(400);
  // dismiss swipe help like a player tap so gameplay frames are clean
  await page.evaluate(() => {
    const si = document.getElementById('swipeIntro');
    if (si && si.classList.contains('on')) si.click();
    const ic = document.getElementById('introCard');
    if (ic && ic.classList.contains('on')) ic.click();
  });
  await sleep(300);
  // gameplay frames frozen at real junctions (390x844)
  const frames = [
    {name: '05-gameplay-alaskan-shoreline-390.png', node: 66, back: 46, from: 65},
    {name: '06-gameplay-downtown-390.png', node: 13, back: 58, from: 20},
  ];
  for (const fr of frames) {
    const info = await page.evaluate(({node, back, from: fromIdx}) => {
      const n = NODES[node], from = NODES[fromIdx];
      const dx = n.x - from.x, dy = n.y - from.y;
      const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      const px = n.x - ux * back, py = n.y - uy * back;
      const heading = Math.atan2(uy, ux);
      G.phase = 'paused';
      G.player.x = px; G.player.y = py; G.player.heading = heading;
      G.player.speed = 0;
      G.police.forEach((pol, i) => { pol.x = px + 400 + i * 60; pol.y = py + 400; });
      cam.x = px; cam.y = py; camPhi = heading - Math.PI / 2;
      camZoom = 1; camOffX = 0; camOffY = 0; camBiasX = 0; camBiasY = 0;
      introZoom = null;
      draw(); updateHUD();
      return {nodeLabel: n.label, fromLabel: from.label,
        scale: window.__SLIPLINE__.view.scale};
    }, fr);
    report[fr.name] = info;
    await sleep(300);
    await shot(fr.name);
  }
  report.perfFinal = await page.evaluate(() => window.__SLIPLINE__.perf);
  report.canvasFinal = await page.evaluate(() =>
    window.__SLIPLINE__.topview ? window.__SLIPLINE__.topview() : null);
  // unstaged dive duration: reload, menu bake, Start, time to landing
  await page.reload();
  await page.waitForFunction(() => window.__SLIPLINE__, null,
    {timeout: 30000, polling: 200});
  await page.waitForFunction(() =>
    window.__SLIPLINE__.perf.bake.done &&
    window.__SLIPLINE__.topview().backdropReady,
    null, {timeout: 90000, polling: 400}).catch(() => {});
  const tClick = Date.now();
  await page.click('#startBtn');
  await page.waitForFunction(() =>
    typeof introZoom !== 'undefined' && introZoom, null,
    {timeout: 15000, polling: 30});
  const tIntroStart = Date.now();
  await page.waitForFunction(() => !introZoom, null,
    {timeout: 20000, polling: 50});
  report.realDiveMs = Date.now() - tIntroStart;
  report.realDiveClickToLandMs = Date.now() - tClick;
  await ctxp.close();
  await browser.close();
  server.close();
  fs.writeFileSync(path.join(out, 'capture-report.json'),
    JSON.stringify(report, null, 2));
  console.log(JSON.stringify({errors: report.errors, mapId: report.mapId,
    menuBakeWaitMs: report.menuBakeWaitMs, intro: report.intro,
    canvasAtMenu: report.canvasAtMenu,
    perfFinal: report.perfFinal, realDiveMs: report.realDiveMs}, null, 2));
})().catch(e => { console.error(e); process.exit(1); });
