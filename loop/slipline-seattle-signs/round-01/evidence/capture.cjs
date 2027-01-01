// Round-01 Seattle signs/signals/junctions evidence: contact sheets
// via the game's own SIGN_REGISTRY painters (__SLIPLINE__
// .streetFurniture) + 390x844 gameplay frames frozen at real
// junctions. Local only. Run: node capture.cjs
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
const CELLS = [
  {label:'blade 3RD AVE', kind:'blade', opt:{text:'3RD AVE'}},
  {label:'blade SPRING ST', kind:'blade', opt:{text:'SPRING ST'}},
  {label:'one-way', kind:'oneWay', opt:{}},
  {label:'do not enter', kind:'doNotEnter', opt:{}},
  {label:'stop', kind:'stop', opt:{}},
  {label:'yield', kind:'yield', opt:{}},
  {label:'turn only left', kind:'turnOnly', opt:{turn:'left'}},
  {label:'turn only right', kind:'turnOnly', opt:{turn:'right'}},
  {label:'parking', kind:'parking', opt:{}},
  {label:'bus stop', kind:'busStop', opt:{}},
  {label:'signal red', kind:'signal', opt:{state:'red'}},
  {label:'signal amber', kind:'signal', opt:{state:'amber'}},
  {label:'signal green', kind:'signal', opt:{state:'green'}},
  {label:'blade no text (far)', kind:'blade', opt:{text:''}},
  {label:'blade ALASKAN WAY', kind:'blade', opt:{text:'ALASKAN WAY'}},
];
function sheetScript() {
  return ({cells, cols, cellW, cellH, u, title}) => {
    const rows = Math.ceil(cells.length / cols), headH = 54;
    const c = document.createElement('canvas');
    c.width = cols * cellW; c.height = headH + rows * cellH;
    c.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#232830';
    document.body.appendChild(c);
    const g = c.getContext('2d');
    g.fillStyle = '#232830'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#f2f5f9'; g.font = '700 24px system-ui';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(title, 18, headH / 2);
    const saved = ctx;
    try {
      cells.forEach((cell, i) => {
        const cx = (i % cols) * cellW, cy = headH + Math.floor(i / cols) * cellH;
        g.fillStyle = i % 2 ? '#2b3038' : '#272c34';
        g.fillRect(cx + 3, cy + 3, cellW - 6, cellH - 6);
        // asphalt + kerb strip so faces judge against street tones
        g.fillStyle = '#31363f';
        g.fillRect(cx + 3, cy + cellH - 52, cellW - 6, 24);
        g.fillStyle = '#6b7178';
        g.fillRect(cx + 3, cy + cellH - 28, cellW - 6, 5);
        ctx = g;
        g.save();
        g.translate(cx + cellW / 2, cy + (cellH - 46) / 2);
        window.__SLIPLINE__.streetFurniture.drawSign(cell.kind,
          Object.assign({u}, cell.opt));
        g.restore();
        g.fillStyle = '#eef2f8';
        g.font = '700 ' + (cellW < 200 ? 13 : 17) + 'px system-ui';
        g.textAlign = 'center';
        g.fillText(cell.label, cx + cellW / 2, cy + cellH - 14);
      });
    } finally { ctx = saved; }
    return {w: c.width, h: c.height,
      validate: window.__SLIPLINE__.streetFurniture.validate()};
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
  }
  { // 01 large contact sheet
    const {ctx, page} = await newPage({width: 1500, height: 900});
    await openGame(page);
    report.sheetLarge = await page.evaluate(sheetScript(),
      {cells: CELLS, cols: 5, cellW: 300, cellH: 262, u: 2.6,
       title: 'Slipline Seattle street furniture — round-01'});
    await sleep(300);
    await shot(page, '01-contact-sheet-large.png');
    await ctx.close();
  }
  { // 02 gameplay-scale sheet, 390 wide
    const {ctx, page} = await newPage({width: 390, height: 844});
    await openGame(page);
    const info = await page.evaluate(sheetScript(),
      {cells: CELLS, cols: 3, cellW: 130, cellH: 132, u: 1.0,
       title: 'Signs @ gameplay scale'});
    report.sheet390 = {w: info.w, h: info.h};
    await page.setViewportSize({width: 390, height: Math.min(4000, info.h)});
    await sleep(300);
    await shot(page, '02-contact-sheet-390.png');
    await ctx.close();
  }
  { // 03-07 gameplay frames frozen at real junctions (390x844)
    const {ctx, page} = await newPage({width: 390, height: 844});
    await openGame(page);
    await page.waitForFunction(() => window.__SLIPLINE__.perf.bake.done,
      null, {timeout: 60000, polling: 500}).catch(() => {});
    await page.evaluate(() => window.__SLIPLINE__.startLevel(1));
    await sleep(600);
    const frames = [
      {name: '03-junction-3rd-spring-390.png', node: 13, back: 58, from: 20},
      {name: '04-buslane-3rd-ave-390.png', node: 48, back: 34, from: 13},
      {name: '05-alaskan-way-390.png', node: 66, back: 46, from: 65},
      {name: '06-oneway-spring-2nd-390.png', node: 12, back: 58, from: 11},
      {name: '07-stop-pike-2nd-390.png', node: 9, back: 54, from: 10},
    ];
    for (const fr of frames) {
      const info = await page.evaluate(({node, back, from: fromIdx}) => {
        const n = NODES[node];
        const from = NODES[fromIdx];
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
          street: EDGES[G.player.edge].name,
          validate: window.__SLIPLINE__.streetFurniture.validate().counts};
      }, fr);
      report[fr.name] = info;
      await sleep(250);
      await shot(page, fr.name);
    }
    report.perf = await page.evaluate(() => window.__SLIPLINE__.perf);
    await ctx.close();
  }
  await browser.close();
  server.close();
  fs.writeFileSync(path.join(out, 'capture-report.json'),
    JSON.stringify(report, null, 2));
  console.log(JSON.stringify({errors: report.errors,
    counts: report.sheetLarge.validate.counts,
    perf: report.perf}, null, 2));
})().catch(e => { console.error(e); process.exit(1); });
