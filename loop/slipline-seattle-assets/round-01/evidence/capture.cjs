// Round-01 vehicles evidence: contact sheets (game's own drawCar via
// __SLIPLINE__.vehicles) + 390x844 Seattle gameplay. Local only.
// Run: node capture.cjs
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
const T0 = Date.now();
const log = (...a) => console.log(((Date.now()-T0)/1000).toFixed(1)+'s', ...a);

// Fleet order: traffic, service/emergency, taxi, police, city variants.
const FLEET = ['sedan','coupe','convertible','hatch','wagon','crossover',
  'suv','pickup','van','bus','truck','limousine',
  'ambulance','fireTruck','supercar','autoRickshaw','blackCab','taxiSedan',
  'taxiSuv','taxiVan','taxiWagon','policeSedan','policeHatch','policeSuv',
  'policeVan','policeSupercar','cabSedan','torontoCab','kaaliMumbai',
  'whiteCab','parisTaxi','sydneyTaxi','vegasCab','tokyoTaxi',
  'autoChennai','autoPondicherry'];

function sheetScript() {
  // Runs in page: builds a labelled contact sheet canvas using the
  // exact drawCar the game uses (body pass, ambient = no halo).
  return ({fleet, cols, cellW, cellH, sc, title}) => {
    const rows = Math.ceil(fleet.length / cols);
    const headH = 54;
    const c = document.createElement('canvas');
    c.id = 'vehicleSheet';
    c.width = cols * cellW; c.height = headH + rows * cellH;
    c.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#232830';
    document.body.appendChild(c);
    const g = c.getContext('2d');
    g.fillStyle = '#232830'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#f2f5f9'; g.font = '700 26px system-ui';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(title, 18, headH / 2);
    const saved = {ctx, W, H, camX: cam.x, camY: cam.y, camPhi};
    try {
      fleet.forEach((key, i) => {
        const cx = (i % cols) * cellW, cy = headH + Math.floor(i / cols) * cellH;
        // asphalt cell + lane dashes so scale/beam context reads
        g.fillStyle = i % 2 ? '#2b3038' : '#272c34';
        g.fillRect(cx + 3, cy + 3, cellW - 6, cellH - 6);
        g.strokeStyle = 'rgba(250,204,21,.35)'; g.lineWidth = 2;
        g.setLineDash([10, 9]); g.beginPath();
        g.moveTo(cx + cellW / 2, cy + 8);
        g.lineTo(cx + cellW / 2, cy + cellH - 34); g.stroke();
        g.setLineDash([]);
        ctx = g; W = 0; H = 0; cam.x = 0; cam.y = 0; camPhi = -Math.PI / 2;
        g.save(); g.translate(cx + cellW / 2, cy + (cellH - 30) / 2);
        const opts = {};
        if (key === 'cabSedan') opts.brake = true;
        if (key === 'sedan') { opts.steer = 0.3; opts.indicator = 'right'; }
        window.__SLIPLINE__.vehicles.draw(key, 0, 0, 0, sc, opts);
        g.restore();
        const m = window.__SLIPLINE__.vehicles.model(key);
        g.fillStyle = '#eef2f8';
        g.font = '700 ' + (cellW < 200 ? 13 : 17) + 'px system-ui';
        g.textAlign = 'center';
        g.fillText(cellW < 200 ? key : key + '  ' + m.heightM.toFixed(2) + 'm',
          cx + cellW / 2, cy + cellH - 16);
      });
    } finally {
      ctx = saved.ctx; W = saved.W; H = saved.H;
      cam.x = saved.camX; cam.y = saved.camY; camPhi = saved.camPhi;
    }
    return {w: c.width, h: c.height,
      validate: window.__SLIPLINE__.vehicles.validate()};
  };
}

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({args: ['--no-sandbox', '--disable-dev-shm-usage']});
  const report = {base, shots: [], errors: []};
  async function newPage(viewport, extra) {
    const ctxp = await browser.newContext(Object.assign({
      viewport, isMobile: viewport.width <= 430, hasTouch: viewport.width <= 430,
      deviceScaleFactor: 1, timezoneId: 'America/Los_Angeles',
      locale: 'en-US'}, extra || {}));
    const page = await ctxp.newPage();
    page.on('pageerror', e => report.errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') report.errors.push(m.text()); });
    return {ctx: ctxp, page};
  }
  async function shot(page, name, opts) {
    await page.screenshot(Object.assign(
      {timeout: 120000, animations: 'disabled', path: path.join(out, name)}, opts || {}));
    report.shots.push(name); log('shot', name);
  }

  // 1. Large contact sheet (full fleet, big enough to judge detail)
  {
    const {ctx, page} = await newPage({width: 1800, height: 1680});
    await page.goto(`${base}/games/slipline/`);
    await page.waitForFunction(() => window.__SLIPLINE__, null, {timeout: 30000, polling: 300});
    const info = await page.evaluate(sheetScript(),
      {fleet: FLEET, cols: 6, cellW: 300, cellH: 262, sc: 6.8,
       title: 'Slipline vehicle fleet — original procedural registry (36 models)'});
    report.sheetLarge = info; log('sheet large', JSON.stringify(info.validate.ok), info.w, info.h);
    await sleep(350);
    await shot(page, '01-contact-sheet-large.png');
    await ctx.close();
  }

  // 2. Fleet at gameplay scale, 390 wide (readability at phone size)
  {
    const {ctx, page} = await newPage({width: 390, height: 844});
    await page.goto(`${base}/games/slipline/`);
    await page.waitForFunction(() => window.__SLIPLINE__, null, {timeout: 30000, polling: 300});
    const info = await page.evaluate(sheetScript(),
      {fleet: FLEET, cols: 3, cellW: 130, cellH: 118, sc: 2.81,
       title: 'Fleet @ gameplay scale'});
    report.sheet390 = {w: info.w, h: info.h};
    await page.setViewportSize({width: 390, height: Math.min(4000, info.h)});
    await sleep(350);
    await shot(page, '02-contact-sheet-390.png');
    await ctx.close();
  }

  // 3. Seattle menu (player cab preview) + gameplay chase (patrol SUV)
  {
    const {ctx, page} = await newPage({width: 390, height: 844});
    await page.goto(`${base}/games/slipline/`);
    await page.waitForFunction(() => window.__SLIPLINE__, null, {timeout: 30000, polling: 300});
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, {timeout: 60000, polling: 500}).catch(() => {});
    await sleep(700);
    report.menu = await page.evaluate(() => ({
      theme: window.__SLIPLINE__.themeId, map: window.__SLIPLINE__.mapId}));
    await shot(page, '03-menu-seattle-390.png');
    await page.evaluate(() => {
      window.__SLIPLINE__.startLevel(1);
      window.__SLIPLINE__.setAutoplay(true);
    });
    await sleep(6500); // intro zoom dive (5s) + settle
    await shot(page, '04-gameplay-seattle-390.png');
    report.ambient1 = await page.evaluate(() => window.__SLIPLINE__.vehicles.ambient());
    await page.evaluate(() => window.__SLIPLINE__.forceScenario('seen'));
    await sleep(900);
    await shot(page, '05-gameplay-patrol-suv-chase-390.png');
    report.state = await page.evaluate(() => window.__SLIPLINE__.state);
    report.ambient2 = await page.evaluate(() => window.__SLIPLINE__.vehicles.ambient());
    // Staged ambient frame: place one ambient car 68m ahead on the
    // player's road (outside the 54m fade radius) and freeze, so the
    // reviewer can see registry traffic in gameplay. Labelled staged;
    // unstaged ambient state is in ambient1/2/3.
    await page.evaluate(() => {
      const st = window.__SLIPLINE__.state;
      const car = window.ambientCars[0];
      car.x = st.playerPos.x + Math.cos(st.playerHeading) * 68;
      car.y = st.playerPos.y + Math.sin(st.playerHeading) * 68;
      car.heading = st.playerHeading + Math.PI;
      car.alpha = 0.92;
      window.__SLIPLINE__.setView({});
    });
    await sleep(400);
    await shot(page, '06-gameplay-ambient-staged-390.png');
    report.ambient3 = await page.evaluate(() => window.__SLIPLINE__.vehicles.ambient());
    report.feel = await page.evaluate(() => window.__SLIPLINE__.feel);
    await ctx.close();
  }

  await browser.close(); server.close();
  fs.writeFileSync(path.join(out, 'capture-report.json'),
    JSON.stringify(report, null, 2));
  log('done errors=', report.errors.length, JSON.stringify(report.errors.slice(0, 5)));
  if (report.errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
