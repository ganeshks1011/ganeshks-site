// Round-03 evidence (final capped, local only): same lineups +
// police lineup, turn sweep, rebake pair with pixel-diff, chase,
// cones/roadblock, open EXIT. 390x844 headless, fresh local server
// process (= restarted after edits). npm-test.txt beside this file
// is the `npm test` run in games/slipline for this round.
let chromium;
try { ({chromium} = require('playwright')); }
catch { ({chromium} = require('/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const {execFileSync} = require('child_process');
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
  const report = {base, shots: [], errors: [],
  npmTest: (() => { try {
    const t = fs.readFileSync(path.join(out, 'npm-test.txt'), 'utf8');
    const m = t.match(/pass (\d+)[\s\S]*?fail (\d+)/);
    return {file: 'npm-test.txt', pass: m && +m[1], fail: m && +m[2]};
  } catch { return {file: 'npm-test.txt', missing: true}; } })(),
  coneClarification: 'GOAL criterion 2 "cones" = police sight cones ' +
    '(gameplay-chase-390) plus the roadblock obstacle ' +
    '(gameplay-cones-390 + crop). The game has no individual ' +
    'traffic-cone objects; the roadblock is a striped barricade ' +
    'with warning lights and a ROADBLOCK label.'};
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

  // 1 turn sweep, same centre, police hidden so bodies/labels separate
  let {ctx, page} = await newPage();
  await start(page, 'map=seattle-downtown&level=1&nointro=1&autostart=1');
  // settle: detail composites resident + crossfades done, so the
  // rebake pair measures scale-rebake shading, not detail arrival
  await sleep(3000);
  await page.evaluate(() => { for (let i = 0; i < 30; i++)
    window.__SLIPLINE__.drawFrame(performance.now() + i * 16); });
  await sleep(600);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await sleep(200); // loop frozen: nothing regenerates popups/police
  const centre = await page.evaluate(() => {
    // park police at the farthest node: cars separated in sweep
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
  report.centre = centre;
  for (const h of [0, 45, 90, 135]) {
    await page.evaluate(([deg, c]) => {
      window.__SLIPLINE__.setView({phi: deg * Math.PI / 180 - Math.PI / 2,
        x: c.x, y: c.y, zoom: 1});
    }, [h, centre]);
    await sleep(250);
    await shot(page, `turn-heading-${String(h).padStart(3, '0')}-390.png`);
  }
  await page.evaluate(c => {
    const H = window.__SLIPLINE__;
    H.setView({phi: 135 * Math.PI / 180 - Math.PI / 2, x: c.x, y: c.y, zoom: 1.55});
    for (let i = 0; i < 40; i++) H.drawFrame(performance.now() + i * 16);
    H.setView({phi: 135 * Math.PI / 180 - Math.PI / 2, x: c.x, y: c.y, zoom: 1});
    for (let i = 0; i < 40; i++) H.drawFrame(performance.now() + 1000 + i * 16);
  }, centre);
  await sleep(300);
  await shot(page, 'turn-heading-135-rebaked-390.png');
  report.perfAfterSweep = await page.evaluate(() => window.__SLIPLINE__.perf);
  await ctx.close();

  // pixel diff rebake pair (same method as round-01 review)
  const diff = execFileSync('python3', ['-c', `
from PIL import Image
import json
a=Image.open(${JSON.stringify(path.join(out,'turn-heading-135-390.png'))}).convert('RGB')
b=Image.open(${JSON.stringify(path.join(out,'turn-heading-135-rebaked-390.png'))}).convert('RGB')
pa,pb=list(a.getdata()),list(b.getdata()); n=len(pa)
anyd=sum(1 for x,y in zip(pa,pb) if x!=y)
big=sum(1 for x,y in zip(pa,pb) if max(abs(x[i]-y[i]) for i in range(3))>10)
print(json.dumps({"pixels":n,"anyDiffPct":round(100*anyd/n,3),
  "over10Pct":round(100*big/n,3)}))`]).toString();
  report.rebakePixelDiff = JSON.parse(diff);
  console.log('rebakePixelDiff', diff.trim());

  // 2 chase (cars separated), cones roadblock, open EXIT
  ({ctx, page} = await newPage());
  await start(page, 'map=seattle-downtown&level=3&nointro=1&autostart=1');
  await page.evaluate(() => window.__SLIPLINE__.forceScenario('seen'));
  await sleep(600);
  await shot(page, 'gameplay-chase-390.png');
  await ctx.close();

  ({ctx, page} = await newPage());
  await start(page, 'map=seattle-downtown&level=10&nointro=1&autostart=1');
  report.roadblocks = await page.evaluate(() => G.roadblocks.length);
  await page.evaluate(() => window.__SLIPLINE__.forceScenario('roadblock'));
  await sleep(600);
  await shot(page, 'gameplay-cones-390.png');
  execFileSync('python3', ['-c', `
from PIL import Image
im=Image.open(${JSON.stringify(path.join(out,'gameplay-cones-390.png'))})
im.crop((95,250,295,450)).resize((400,400),Image.NEAREST).save(
  ${JSON.stringify(path.join(out,'gameplay-cones-crop.png'))})`]);
  report.shots.push('gameplay-cones-crop.png (2x crop of cones frame)');
  await ctx.close();

  ({ctx, page} = await newPage());
  await start(page, 'map=seattle-downtown&level=3&nointro=1&autostart=1');
  await page.evaluate(() => {
    window.__SLIPLINE__.forceScenario('exit');
    G.exitLocked = false; G.seenNow = false;
    window.__SLIPLINE__.drawFrame(performance.now());
  });
  await sleep(400);
  await page.evaluate(() => { G.exitLocked = false;
    window.__SLIPLINE__.drawFrame(performance.now()); });
  await shot(page, 'gameplay-exit-open-390.png');
  await ctx.close();

  // 3 car lineups: same three + police lineup (player vs police)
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
  const police = await page.evaluate(() => {
    window.__SLIPLINE__.setCity('seattle-downtown');
    const c = document.querySelector('#carPreviewCanvas');
    c.width = 390; c.height = 190;
    ctx = c.getContext('2d'); W = c.width; H = c.height;
    cam.x = 0; cam.y = 0; camPhi = -Math.PI / 2;
    ctx.fillStyle = '#dfe6ee'; ctx.fillRect(0, 0, W, H);
    const vs = viewScale();
    drawCar(0, 88 / vs, 0, 5.4, currentTheme.player, false, false, null, 'body', {});
    drawCar(0, -88 / vs, 0, 5.4, currentTheme.police, true, false, 'chase', 'body', {});
    ctx.fillStyle = '#16202f'; ctx.font = '900 15px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('PLAYER', W / 2 - 88, H - 14);
    ctx.fillText('POLICE', W / 2 + 88, H - 14);
    return c.toDataURL('image/png');
  });
  fs.writeFileSync(path.join(out, 'car-police-lineup.png'),
    Buffer.from(police.split(',')[1], 'base64'));
  report.shots.push('car-police-lineup.png');
  console.log('car police lineup');
  await ctx.close();

  fs.writeFileSync(path.join(out, 'capture-report.json'),
    JSON.stringify(report, null, 1));
  console.log(JSON.stringify({errors: report.errors, shots: report.shots,
    rebakePixelDiff: report.rebakePixelDiff,
    roadblocks: report.roadblocks}, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
