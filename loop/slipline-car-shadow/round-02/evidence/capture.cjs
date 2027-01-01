// Car-shadow round-02 evidence (local only). Adapted from
// loop/slipline-25d-stability/round-03/evidence/capture.cjs.
// Usage: node capture.cjs before|after
// 390x844 headless, fresh local server process per run (restarted
// after edits, so no stale chunk). Shots per phase:
//  <phase>-seattle-gameplay-390.png + zoom crop on player+police
//  <phase>-chennai-auto.png / <phase>-dubai-supercar.png (menu preview)
//  <phase>-heading-000/045/090-390.png (world-locked shadow sweep)
let chromium;
try { ({chromium} = require('playwright')); }
catch { ({chromium} = require('/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const {execFileSync} = require('child_process');
const phase = process.argv[2];
if (!['before', 'after'].includes(phase)) { console.error('phase before|after'); process.exit(1); }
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
  const report = {phase, base, shots: [], errors: []};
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
  async function start(page, qs) {
    await page.goto(`${base}/games/slipline/?${qs}`);
    await page.waitForFunction(() => window.__SLIPLINE__ &&
      window.__SLIPLINE__.state.phase === 'playing', null,
      {timeout: 30000, polling: 500});
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, {timeout: 60000, polling: 500}).catch(() => {});
  }
  function crop(src, dst, box, scale) {
    execFileSync('python3', ['-c', `
from PIL import Image
im=Image.open(${JSON.stringify(path.join(out, src))})
c=im.crop(${JSON.stringify(box)})
c=c.resize((c.width*${scale},c.height*${scale}),Image.LANCZOS)
c.save(${JSON.stringify(path.join(out, dst))})`]);
    report.shots.push(dst); console.log('crop', dst);
  }

  // 1 Seattle gameplay: chase scenario, crop zoom on player+police
  let {ctx, page} = await newPage();
  await start(page, 'map=seattle-downtown&level=3&nointro=1&autostart=1');
  await page.evaluate(() => window.__SLIPLINE__.forceScenario('seen'));
  await sleep(700);
  const carPx = await page.evaluate(() => {
    const p = toScreen(G.player.x, G.player.y);
    const pol = G.police[0] ? toScreen(G.police[0].x, G.police[0].y) : p;
    return {player: p, police: pol};
  });
  report.carPx = carPx;
  await shot(page, `${phase}-seattle-gameplay-390.png`);
  const cx = Math.round((carPx.player[0] + carPx.police[0]) / 2);
  const cy = Math.round((carPx.player[1] + carPx.police[1]) / 2);
  const half = 105;
  const box = [Math.max(0, cx - half), Math.max(0, cy - half),
    Math.min(390, cx + half), Math.min(844, cy + half)];
  crop(`${phase}-seattle-gameplay-390.png`,
    `${phase}-seattle-cars-crop.png`, box, 2);
  await ctx.close();

  // 2 heading sweep, same centre, police parked far/hidden
  ({ctx, page} = await newPage());
  await start(page, 'map=seattle-downtown&level=1&nointro=1&autostart=1');
  await sleep(3000);
  await page.evaluate(() => { for (let i = 0; i < 30; i++)
    window.__SLIPLINE__.drawFrame(performance.now() + i * 16); });
  await sleep(600);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await sleep(200);
  const centre = await page.evaluate(() => {
    let far = 0, fd = -1;
    NODES.forEach((n, i) => { const d = Math.hypot(n.x - G.player.x,
      n.y - G.player.y); if (d > fd) { fd = d; far = i; } });
    G.police.forEach(p => { p.from = far; p.to = ADJ[far][0].to;
      p.edge = edgeBetween(p.from, p.to); p.dist = 0; entityPos(p);
      p.visible = false; p.eye = 0; p.inSight = false; p.seesNow = false; });
    G.popups = []; G.seenNow = false; G.searching = false;
    document.getElementById('toast').classList.remove('on');
    return window.__SLIPLINE__.state.playerPos;
  });
  for (const h of [0, 45, 90]) {
    await page.evaluate(([deg, c]) => {
      window.__SLIPLINE__.setView({phi: deg * Math.PI / 180 - Math.PI / 2,
        x: c.x, y: c.y, zoom: 1});
      window.__SLIPLINE__.drawFrame(performance.now());
    }, [h, centre]);
    await sleep(250);
    const name = `${phase}-heading-${String(h).padStart(3, '0')}-390.png`;
    await shot(page, name);
    crop(name, `${phase}-heading-${String(h).padStart(3, '0')}-crop.png`,
      [95, 322, 295, 522], 2);
  }
  await ctx.close();

  // 3 menu previews: Chennai auto, Dubai supercar, Seattle sedan
  ({ctx, page} = await newPage());
  await page.goto(`${base}/games/slipline/`);
  await page.waitForFunction(() => window.__SLIPLINE__, null,
    {timeout: 30000, polling: 500});
  for (const [id, label] of [['chennai-anna-salai', 'chennai-auto'],
      ['dubai-business-bay', 'dubai-supercar'],
      ['seattle-downtown', 'seattle-menu']]) {
    const data = await page.evaluate(cityId => {
      window.__SLIPLINE__.setCity(cityId);
      return {img: document.querySelector('#carPreviewCanvas').toDataURL('image/png'),
        name: document.querySelector('#carPreviewName').textContent};
    }, id);
    fs.writeFileSync(path.join(out, `${phase}-${label}.png`),
      Buffer.from(data.img.split(',')[1], 'base64'));
    report.shots.push(`${phase}-${label}.png (${data.name})`);
    console.log('car', id, data.name);
  }
  // player+police lineup at menu scale on asphalt tone
  const lineup = await page.evaluate(() => {
    window.__SLIPLINE__.setCity('seattle-downtown');
    const c = document.querySelector('#carPreviewCanvas');
    c.width = 390; c.height = 190;
    ctx = c.getContext('2d'); W = c.width; H = c.height;
    cam.x = 0; cam.y = 0; camPhi = -Math.PI / 2;
    ctx.fillStyle = '#3a4149'; ctx.fillRect(0, 0, W, H);
    const vs = viewScale();
    drawCar(0, 88 / vs, 0, 5.4, currentTheme.player, false, false, null, 'body', {});
    drawCar(0, -88 / vs, 0, 5.4, currentTheme.police, true, false, 'chase', 'body', {});
    ctx.fillStyle = '#e8eef6'; ctx.font = '900 15px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('PLAYER', W / 2 - 88, H - 14);
    ctx.fillText('POLICE', W / 2 + 88, H - 14);
    return c.toDataURL('image/png');
  });
  fs.writeFileSync(path.join(out, `${phase}-police-lineup.png`),
    Buffer.from(lineup.split(',')[1], 'base64'));
  report.shots.push(`${phase}-police-lineup.png`);
  await ctx.close();

  fs.writeFileSync(path.join(out, `capture-report-${phase}.json`),
    JSON.stringify(report, null, 1));
  console.log(JSON.stringify({errors: report.errors, shots: report.shots}, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
