// Round-01 evidence capture: 390x844, headless Chromium (swiftshader).
// Screenshots + turn video + fps/bake timings. Run: node capture.cjs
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
const T0=Date.now(); const log=(...a)=>console.log(((Date.now()-T0)/1000).toFixed(1)+'s',...a);
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({args: ['--no-sandbox',
    '--disable-dev-shm-usage']}); /* canvas 2d only: swiftshader GL args made screenshots crawl */
  const report = {base, shots: [], errors: []};
  async function newPage(extra) {
    const ctx = await browser.newContext(Object.assign({
      viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true,
      deviceScaleFactor: 1, timezoneId: 'America/Los_Angeles',
      locale: 'en-US'}, extra || {}));
    const page = await ctx.newPage();
    page.on('pageerror', e => report.errors.push(e.message));
    await page.addInitScript(() => {
      window.__longTasks = [];
      try { new PerformanceObserver(l => {
        for (const e of l.getEntries()) window.__longTasks.push(Math.round(e.duration));
      }).observe({entryTypes: ['longtask']}); } catch (e) {}
    });
    return {ctx, page};
  }
  async function shot(page, name) {
    await page.screenshot({timeout: 120000, animations: 'disabled', path: path.join(out, name)});
    report.shots.push(name); log('shot', name);
  }
  const perf = page => page.evaluate(() => ({
    perf: window.__SLIPLINE__.perf, longTasks: window.__longTasks,
    state: window.__SLIPLINE__.state}));

  // 1 menu + bake timings (Seattle default by timezone)
  let {ctx, page} = await newPage();
  const t0 = Date.now();
  await page.goto(`${base}/games/slipline/`); log('goto menu');
  await page.waitForFunction(() => window.__SLIPLINE__, null, {timeout: 30000, polling: 500});
  report.menuInteractiveMs = Date.now() - t0;
  await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
    null, {timeout: 60000, polling: 500}).catch(() => {});
  report.menuBakeWaitMs = Date.now() - t0;
  await sleep(600);
  await shot(page, '01-menu-390.png');
  report.menu = await perf(page);

  // 2 car lineup: menu preview per city (player car, city = car)
  const cities = await page.evaluate(() => window.__SLIPLINE__.registry);
  fs.mkdirSync(path.join(out, 'cars'), {recursive: true});
  for (const c of cities) {
    if (fs.existsSync(path.join(out,'cars',c.id+'.png'))) { console.log('car cached',c.id); continue; }
    const data = await page.evaluate(id => {
      window.__SLIPLINE__.setCity(id);
      return {img: document.querySelector('#carPreviewCanvas').toDataURL('image/png'),
        name: document.querySelector('#carPreviewName').textContent};
    }, c.id);
    fs.writeFileSync(path.join(out, 'cars', c.id + '.png'),
      Buffer.from(data.img.split(',')[1], 'base64'));
    fs.writeFileSync(path.join(out, 'cars', c.id + '.txt'), data.name);
    console.log('car', c.id, data.name);
  }
  report.cities = cities.map(c => c.id);
  // city-switch bake: Tokyo then Las Vegas, timed to done
  for (const id of ['tokyo-ginza', 'las-vegas-strip', 'seattle-downtown']) {
    const s = Date.now();
    await page.evaluate(i => window.__SLIPLINE__.setCity(i), id);
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, {timeout: 60000, polling: 500}).catch(() => {});
    report['bake_' + id] = {wallWaitMs: Date.now() - s,
      ...(await page.evaluate(() => window.__SLIPLINE__.perf.bake))};
  }
  await ctx.close();

  // 3 teaching + chase states (fresh profile: swipe intro first run)
  ({ctx, page} = await newPage());
  await page.goto(`${base}/games/slipline/?map=seattle-downtown&level=1&nointro=1&autostart=1`);
  await page.waitForFunction(() => window.__SLIPLINE__ && window.__SLIPLINE__.state.phase === 'playing', null, {timeout: 30000, polling: 500});
  await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done, null, {timeout: 60000, polling: 500}).catch(() => {});
  await sleep(800);
  await shot(page, '02-teaching-swipe-390.png');
  await page.evaluate(() => window.__SLIPLINE__.forceScenario('beingseen'));
  await sleep(400);
  await shot(page, '03-beingseen-cone-follow-390.png');
  report.beingseen = await perf(page);
  await page.evaluate(() => { window.__SLIPLINE__.startLevel(3); window.__SLIPLINE__.forceScenario('seen'); });
  await sleep(400);
  await shot(page, '04-chase-cone-meter-390.png');
  report.chase = await perf(page);
  await page.evaluate(() => window.__SLIPLINE__.forceScenario('searching'));
  await sleep(400);
  await shot(page, '05-searching-question-390.png');
  await page.evaluate(() => window.__SLIPLINE__.forceScenario('garage'));
  await sleep(400);
  await shot(page, '06-garage-390.png');
  await page.evaluate(() => { window.__SLIPLINE__.startLevel(4); window.__SLIPLINE__.forceScenario('roadblock'); });
  await sleep(400);
  await shot(page, '06b-roadblock-390.png');
  await page.evaluate(() => window.__SLIPLINE__.forceScenario('exit'));
  await sleep(400);
  await shot(page, '06c-exit-390.png');
  // roadblock + exit markers: L4 autoplay stepped, screenshot when close
  await page.evaluate(() => {
    window.__SLIPLINE__.startLevel(4);
    window.__SLIPLINE__.setAutoplay(true);
  });
  await sleep(9000);
  await shot(page, '07-roadblock-exit-autoplay-390.png');
  report.autoplay9s = await perf(page);
  await ctx.close();

  // 4 result slip + share (autoplay stepped to completion, fast)
  ({ctx, page} = await newPage());
  await page.goto(`${base}/games/slipline/?map=seattle-downtown&level=1&nointro=1`);
  await page.waitForFunction(() => window.__SLIPLINE__, null, {timeout: 30000, polling: 500});
  await page.evaluate(() => {
    const h = window.__SLIPLINE__;
    h.startLevel(1); h.setAutoplay(true);
    for (let i = 0; i < 6000 && h.state.phase === 'playing'; i++) h.step(1 / 30);
    h.drawFrame(performance.now());
  });
  await sleep(700);
  await shot(page, '08-result-slip-share-390.png');
  report.result = await page.evaluate(() => ({
    state: window.__SLIPLINE__.state,
    shareText: window.__SLIPLINE__.shareSlipText(),
    shareVisible: !!document.querySelector('#shareBtn') &&
      document.querySelector('#shareBtn').offsetParent !== null}));
  await ctx.close();

  // 5 turn video: autoplay through junctions (buildings + cars rotate)
  const vdir = path.join(out, 'video-raw');
  fs.mkdirSync(vdir, {recursive: true});
  ({ctx, page} = await newPage({recordVideo: {dir: vdir, size: {width: 390, height: 844}}}));
  await page.goto(`${base}/games/slipline/?map=seattle-downtown&level=3&nointro=1&autostart=1&autoplay=1`);
  await page.waitForFunction(() => window.__SLIPLINE__ && window.__SLIPLINE__.state.phase === 'playing', null, {timeout: 30000, polling: 500});
  await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done, null, {timeout: 60000, polling: 500}).catch(() => {});
  await sleep(14000);
  report.turnVideo = await perf(page);
  await shot(page, '09-turn-end-390.png');
  await ctx.close();
  const vids = fs.readdirSync(vdir).filter(f => f.endsWith('.webm'));
  if (vids.length) fs.renameSync(path.join(vdir, vids[0]), path.join(out, 'turn-test.webm'));

  fs.writeFileSync(path.join(out, 'perf.json'), JSON.stringify(report, null, 1));
  console.log(JSON.stringify({errors: report.errors,
    menuBake: report.menu && report.menu.perf.bake,
    menuLongTasks: report.menu && report.menu.longTasks,
    turnFps: report.turnVideo && report.turnVideo.perf}, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
