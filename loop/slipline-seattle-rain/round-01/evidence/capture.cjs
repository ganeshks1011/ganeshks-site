// Round-01 Seattle rain evidence: contact sheets via the game's own
// rain painter (__SLIPLINE__.rain) + 390x844 dry vs rain of the same
// staged chase frame + reduced-motion + pause toggle. Local only.
// Run: node capture.cjs   OUT=/tmp/dir for a baseline run.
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
function sheetScript() {
  return ({cols, cellW, cellH, sc, title}) => {
    const api = window.__SLIPLINE__.rain;
    if (!api) return {error: 'no rain hook (baseline)'};
    const cells = api.kinds.map(k => ({kind: k, label: api.label(k)}));
    const rows = Math.ceil(cells.length / cols), headH = 54;
    const c = document.createElement('canvas');
    c.width = cols * cellW; c.height = headH + rows * cellH;
    c.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#1d242e';
    document.body.appendChild(c);
    const g = c.getContext('2d');
    g.fillStyle = '#1d242e'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#f2f5f9'; g.font = '700 ' + (cellW < 200 ? 16 : 24) + 'px system-ui';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(title, 18, headH / 2);
    const saved = ctx;
    try {
      cells.forEach((cell, i) => {
        const cx = (i % cols) * cellW, cy = headH + Math.floor(i / cols) * cellH;
        g.fillStyle = i % 2 ? '#232b36' : '#202833';
        g.fillRect(cx + 3, cy + 3, cellW - 6, cellH - 6);
        ctx = g;
        g.save();
        g.beginPath(); g.rect(cx + 3, cy + 3, cellW - 6, cellH - 34); g.clip();
        g.translate(cx + cellW / 2, cy + (cellH - 31) / 2);
        api.drawSample(cell.kind, {sc, w: cellW - 6, h: cellH - 34});
        g.restore();
        g.fillStyle = '#eef2f8';
        g.font = '700 ' + (cellW < 200 ? 12.5 : 17) + 'px system-ui';
        g.textAlign = 'center';
        g.fillText(cell.label, cx + cellW / 2, cy + cellH - 15);
      });
    } finally { ctx = saved; }
    return {w: c.width, h: c.height, kinds: api.kinds, state: api.state};
  };
}
// Stage one chase frame and hold it: police tailing in cone range,
// HUD in chase state, camera centred on the player facing forward.
function stageScript() {
  return () => {
    const api = window.__SLIPLINE__;
    api.forceScenario('seen');
    const p = G.player, pol = G.police[0];
    p.speed = 36; pol.speed = 35;
    p.visHeading = p.heading; pol.visHeading = pol.heading;
    G.phase = 'paused';
    cam.x = p.x; cam.y = p.y; camPhi = p.heading - Math.PI / 2;
    camZoom = 1; camOffX = 0; camOffY = 0; camBiasX = 0; camBiasY = 0;
    introZoom = null;
    for (const id of ['swipeIntro', 'introCard']) {
      const el = document.getElementById(id);
      if (el) el.classList.remove('on');
    }
    const cap = document.getElementById('introCaption');
    if (cap) cap.style.opacity = 0;
    const toast = document.getElementById('toast');
    if (toast) toast.classList.remove('on');
    draw(); updateHUD();
    return {street: api.state.street, status: api.state.status,
      coneStates: api.state.coneStates, busted: api.state.busted,
      playerSpeed: api.state.playerSpeed,
      policeDist: api.state.police[0] && api.state.police[0].dist};
  };
}
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({args: ['--no-sandbox', '--disable-dev-shm-usage']});
  const report = {base, shots: [], errors: []};
  async function newPage(viewport, extra) {
    const ctxp = await browser.newContext(Object.assign({
      viewport, isMobile: viewport.width <= 430,
      hasTouch: viewport.width <= 430, deviceScaleFactor: 1,
      timezoneId: 'America/Los_Angeles', locale: 'en-US'}, extra || {}));
    const page = await ctxp.newPage();
    page.on('pageerror', e => report.errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') report.errors.push(m.text()); });
    return {ctx: ctxp, page};
  }
  async function shot(page, name) {
    await page.screenshot({timeout: 120000, animations: 'disabled',
      path: path.join(out, name)});
    report.shots.push(name); console.log('shot', name);
  }
  async function openGame(page, query) {
    await page.goto(`${base}/games/slipline/${query || ''}`);
    await page.waitForFunction(() => window.__SLIPLINE__, null,
      {timeout: 30000, polling: 300});
    await page.evaluate(() => window.__SLIPLINE__.loadMapById('seattle-downtown'));
  }
  { // 01 large contact sheet
    const {ctx, page} = await newPage({width: 1500, height: 760});
    await openGame(page);
    report.sheetLarge = await page.evaluate(sheetScript(),
      {cols: 4, cellW: 375, cellH: 330, sc: 3.0,
       title: 'Slipline Seattle rain — round-01'});
    await sleep(300);
    await shot(page, '01-contact-sheet-large.png');
    await ctx.close();
  }
  { // 02 contact sheet at 390 wide (2 cols: samples stay legible)
    const {ctx, page} = await newPage({width: 390, height: 844});
    await openGame(page);
    const info = await page.evaluate(sheetScript(),
      {cols: 2, cellW: 195, cellH: 196, sc: 1.55,
       title: 'Rain @390'});
    report.sheet390 = info;
    if (info && info.h)
      await page.setViewportSize({width: 390, height: Math.min(4000, info.h)});
    await sleep(300);
    await shot(page, '02-contact-sheet-390.png');
    await ctx.close();
  }
  { // 03 dry vs 04 rain: identical staged chase, weather toggled
    const {ctx, page} = await newPage({width: 390, height: 844});
    await openGame(page, '?nointro=1');
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, {timeout: 90000, polling: 500}).catch(() => {});
    report.bakeWaitDone = true;
    await page.evaluate(() => window.__SLIPLINE__.startLevel(1));
    await sleep(700);
    await page.evaluate(() => { introZoom = null; });
    report.staged = await page.evaluate(stageScript());
    await sleep(500); // composites settle
    report.dry = await page.evaluate(() => {
      const api = window.__SLIPLINE__;
      if (api.rain) api.rain.setMode('off', {snap: true, persist: false});
      draw(); updateHUD();
      return api.rain ? api.rain.state : null;
    });
    await sleep(250);
    await shot(page, '03-dry-chase-390.png');
    report.rain = await page.evaluate(() => {
      const api = window.__SLIPLINE__;
      if (!api.rain) return null;
      api.rain.setMode('on', {snap: true, persist: false});
      api.rain.primeSpray();
      draw(); updateHUD();
      return api.rain.state;
    });
    await sleep(120);
    await page.evaluate(() => {
      const api = window.__SLIPLINE__;
      if (api.rain) api.rain.primeSpray();
      draw(); updateHUD();
    });
    await shot(page, '04-rain-chase-390.png');
    // seeded auto samples: same date+level must agree, cities differ
    report.autoSamples = await page.evaluate(() => {
      const api = window.__SLIPLINE__;
      if (!api.rain) return null;
      const rows = [];
      for (const date of ['2027-01-01', '2027-01-02', '2027-01-03',
          '2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07'])
        for (const level of [1, 3, 5])
          rows.push({date, level,
            seattle: api.rain.autoFor('seattle-downtown', level, date),
            toronto: api.rain.autoFor('toronto-downtown', level, date)});
      return rows;
    });
    report.audio = await page.evaluate(() => {
      const api = window.__SLIPLINE__;
      return {state: api.audioState.rain || null,
        gainDry: api.rain ? api.rain.audioGain(0, 36, false) : null,
        gainRain: api.rain ? api.rain.audioGain(0.85, 36, false) : null,
        gainDucked: api.rain ? api.rain.audioGain(0.85, 36, true) : null};
    });
    // 06 pause toggle: cycle auto -> on -> off -> auto, label follows
    report.toggle = await page.evaluate(() => {
      const api = window.__SLIPLINE__;
      const btn = document.getElementById('pauseRainBtn');
      if (!btn || !api.rain) return null;
      api.rain.setMode('auto', {persist: false});
      document.getElementById('pauseMenu').classList.add('on');
      const labels = [btn.textContent];
      for (let i = 0; i < 3; i++) { btn.click(); labels.push(btn.textContent); }
      return {labels, mode: api.rain.state.mode,
        stored: localStorage.getItem('slipline-rain')};
    });
    await sleep(250);
    await shot(page, '06-pause-rain-toggle-390.png');
    report.perf = await page.evaluate(() => window.__SLIPLINE__.perf);
    await ctx.close();
  }
  { // 05 reduced motion: same chase, rain on, motion calmed
    const {ctx, page} = await newPage({width: 390, height: 844},
      {reducedMotion: 'reduce'});
    await openGame(page, '?nointro=1');
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, {timeout: 90000, polling: 500}).catch(() => {});
    await page.evaluate(() => window.__SLIPLINE__.startLevel(1));
    await sleep(700);
    await page.evaluate(() => { introZoom = null; });
    await page.evaluate(stageScript());
    await sleep(500);
    report.reduced = await page.evaluate(() => {
      const api = window.__SLIPLINE__;
      if (!api.rain) return null;
      api.rain.setMode('on', {snap: true, persist: false});
      draw(); updateHUD();
      return api.rain.state;
    });
    await sleep(250);
    await shot(page, '05-rain-reduced-motion-390.png');
    await ctx.close();
  }
  await browser.close();
  server.close();
  fs.writeFileSync(path.join(out, 'capture-report.json'),
    JSON.stringify(report, null, 2));
  console.log(JSON.stringify({errors: report.errors, shots: report.shots,
    staged: report.staged,
    rain: report.rain && {mode: report.rain.mode,
      intensity: report.rain.intensity, counts: report.rain.counts,
      caps: report.rain.caps},
    reduced: report.reduced && {reducedMotion: report.reduced.reducedMotion,
      counts: report.reduced.counts, caps: report.reduced.caps},
    toggle: report.toggle}, null, 2));
})().catch(e => { console.error(e); process.exit(1); });
