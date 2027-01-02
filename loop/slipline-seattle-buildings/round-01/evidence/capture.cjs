// Round-01 Seattle buildings evidence: contact sheets via the game's
// own archetype painter (__SLIPLINE__.buildings) + 390x844 gameplay
// frames frozen at real junctions. Local only. Run: node capture.cjs
// OUT=/tmp/dir for a baseline run without overwriting evidence.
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
    const api = window.__SLIPLINE__.buildings;
    if (!api) return {error: 'no buildings hook (baseline)'};
    const cells = api.keys.map(k => ({kind: k, label: api.label(k)}));
    const rows = Math.ceil(cells.length / cols), headH = 54;
    const c = document.createElement('canvas');
    c.width = cols * cellW; c.height = headH + rows * cellH;
    c.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#232830';
    document.body.appendChild(c);
    const g = c.getContext('2d');
    g.fillStyle = '#232830'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#f2f5f9'; g.font = '700 ' + (cellW < 200 ? 17 : 24) + 'px system-ui';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(title, 18, headH / 2);
    const saved = ctx;
    try {
      cells.forEach((cell, i) => {
        const cx = (i % cols) * cellW, cy = headH + Math.floor(i / cols) * cellH;
        g.fillStyle = i % 2 ? '#2b3038' : '#272c34';
        g.fillRect(cx + 3, cy + 3, cellW - 6, cellH - 6);
        // street + kerb at the cell foot: facades judge against road
        g.fillStyle = '#31363f';
        g.fillRect(cx + 3, cy + cellH - 58, cellW - 6, 30);
        g.fillStyle = '#6b7178';
        g.fillRect(cx + 3, cy + cellH - 30, cellW - 6, 5);
        g.strokeStyle = 'rgba(250,204,21,.5)'; g.lineWidth = 2;
        g.setLineDash([10, 8]); g.beginPath();
        g.moveTo(cx + 3, cy + cellH - 44);
        g.lineTo(cx + cellW - 3, cy + cellH - 44); g.stroke();
        g.setLineDash([]);
        ctx = g;
        g.save();
        g.translate(cx + cellW / 2, cy + (cellH - 52) / 2 - (cellW < 200 ? 10 : 0));
        api.drawSample(cell.kind, {sc});
        g.restore();
        g.fillStyle = '#eef2f8';
        g.font = '700 ' + (cellW < 200 ? 12 : 17) + 'px system-ui';
        g.textAlign = 'center';
        g.fillText(cell.label, cx + cellW / 2, cy + cellH - 14);
      });
    } finally { ctx = saved; }
    return {w: c.width, h: c.height, validate: api.validate()};
  };
}
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({args: ['--no-sandbox', '--disable-dev-shm-usage']});
  const report = {base, shots: [], errors: []};
  async function newPage(viewport) {
    const ctxp = await browser.newContext({
      viewport, isMobile: viewport.width <= 430,
      hasTouch: viewport.width <= 430, deviceScaleFactor: 1,
      timezoneId: 'America/Los_Angeles', locale: 'en-US'});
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
  async function openGame(page) {
    await page.goto(`${base}/games/slipline/`);
    await page.waitForFunction(() => window.__SLIPLINE__, null,
      {timeout: 30000, polling: 300});
    await page.evaluate(() => window.__SLIPLINE__.loadMapById('seattle-downtown'));
  }
  { // 01 large contact sheet
    const {ctx, page} = await newPage({width: 1500, height: 1100});
    await openGame(page);
    report.sheetLarge = await page.evaluate(sheetScript(),
      {cols: 4, cellW: 375, cellH: 330, sc: 3.2,
       title: 'Slipline Seattle building archetypes — round-01'});
    await sleep(300);
    await shot(page, '01-contact-sheet-large.png');
    await ctx.close();
  }
  { // 02 gameplay-scale sheet, 390 wide
    const {ctx, page} = await newPage({width: 390, height: 844});
    await openGame(page);
    const info = await page.evaluate(sheetScript(),
      {cols: 3, cellW: 130, cellH: 168, sc: 1.28,
       title: 'Archetypes @390'});
    report.sheet390 = info;
    if (info && info.h)
      await page.setViewportSize({width: 390, height: Math.min(4000, info.h)});
    await sleep(300);
    await shot(page, '02-contact-sheet-390.png');
    await ctx.close();
  }
  { // 03-06 gameplay frames frozen near district targets (390x844)
    const {ctx, page} = await newPage({width: 390, height: 844});
    await openGame(page);
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, {timeout: 90000, polling: 500}).catch(() => {});
    report.bakeWaitDone = true;
    report.buildings = await page.evaluate(() =>
      window.__SLIPLINE__.buildings
        ? window.__SLIPLINE__.buildings.validate() : null);
    await page.evaluate(() => window.__SLIPLINE__.startLevel(1));
    await sleep(600);
    await page.evaluate(() => { introZoom = null; });
    const frames = [
      {name: '03-downtown-retail-podium-390.png', tx: -60, ty: 120},
      {name: '04-pioneer-south-390.png', tx: -40, ty: -330},
      {name: '05-belltown-condo-hotel-390.png', tx: -120, ty: 330},
      {name: '06-waterfront-west-390.png', tx: -290, ty: 40},
    ];
    for (const fr of frames) {
      const info = await page.evaluate(({tx, ty}) => {
        // nearest junction to the district target, approached from
        // its longest neighbour edge so buildings line both sides
        let best = null, bd = 1e18;
        NODES.forEach((n, i) => {
          const d = Math.hypot(n.x - tx, n.y - ty);
          if (d < bd) { bd = d; best = i; }
        });
        const n = NODES[best];
        let from = null, bl = -1;
        EDGES.forEach(e => {
          const o = e.a === best ? e.b : (e.b === best ? e.a : null);
          if (o !== null && e.len > bl) { bl = e.len; from = o; }
        });
        const f = NODES[from];
        const dx = n.x - f.x, dy = n.y - f.y;
        const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        const back = Math.min(58, L * 0.55);
        const px = n.x - ux * back, py = n.y - uy * back;
        const heading = Math.atan2(uy, ux);
        G.phase = 'paused';
        G.player.x = px; G.player.y = py; G.player.heading = heading;
        G.player.visHeading = heading; G.player.speed = 0;
        G.police.forEach((pol, i) => { pol.x = px + 500 + i * 60; pol.y = py + 500; });
        cam.x = px; cam.y = py; camPhi = heading - Math.PI / 2;
        camZoom = 1; camOffX = 0; camOffY = 0; camBiasX = 0; camBiasY = 0;
        introZoom = null;
        const si = document.getElementById('swipeIntro');
        if (si) si.classList.remove('on');
        const ic = document.getElementById('introCard');
        if (ic) ic.classList.remove('on');
        const cap = document.getElementById('introCaption');
        if (cap) cap.style.opacity = 0;
        draw(); updateHUD();
        return {node: best, label: n.label, fromLabel: f.label,
          x: Math.round(px), y: Math.round(py),
          scale: window.__SLIPLINE__.view.scale};
      }, fr);
      report[fr.name] = info;
      await sleep(450); // composites settle
      await page.evaluate(() => { draw(); });
      await sleep(150);
      await shot(page, fr.name);
    }
    report.perf = await page.evaluate(() => window.__SLIPLINE__.perf);
    await ctx.close();
  }
  await browser.close();
  server.close();
  fs.writeFileSync(path.join(out, 'capture-report.json'),
    JSON.stringify(report, null, 2));
  console.log(JSON.stringify({errors: report.errors, shots: report.shots,
    buildings: report.buildings,
    sheetLarge: report.sheetLarge && report.sheetLarge.validate,
  }, null, 2));
})().catch(e => { console.error(e); process.exit(1); });
