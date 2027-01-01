// Targeted recapture after clock/needle-backdrop + eviction tweaks:
// waterfront, landmark-needle, turning sequence (1-frame steps).
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const repoRoot = path.join(__dirname, "..", "..", "..");
const out = path.join(__dirname, "evidence");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(repoRoot, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); }
  });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function stage(page, opts) {
  return page.evaluate((o) => {
    let best = null;
    EDGES.forEach(e => {
      if (o.street && !(e.name || "").includes(o.street)) return;
      const a = NODES[e.a], b = NODES[e.b];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const d = Math.hypot(mx - o.x, my - o.y);
      if (!best || d < best.d) best = { e, d };
    });
    const e = best.e, p = G.player;
    let flip = o.flip;
    if (o.heading !== undefined) {
      const a = NODES[e.a], b = NODES[e.b];
      flip = Math.cos(Math.atan2(b.y - a.y, b.x - a.x) - o.heading) < 0;
    }
    p.from = flip ? e.b : e.a; p.to = flip ? e.a : e.b;
    p.edge = e.i !== undefined ? e.i : EDGES.indexOf(e);
    p.dist = Math.min(e.len * 0.55, e.len - 5);
    p.speed = 18; entityPos(p);
    p.visHeading = p.heading; p.slip = 0;
    cam.x = p.x; cam.y = p.y; camPhi = p.heading - Math.PI / 2;
    camZoom = 1; camOffX = 0; camOffY = 0;
    if (typeof introZoom !== "undefined") introZoom = null;
    document.body.classList.remove("intro-zoom", "intro-landing");
    ["swipeIntro", "toast", "introCard"].forEach(id => document.getElementById(id).classList.remove("on"));
    G.phase = "paused"; updateHUD();
    for (let i = 0; i < 6; i++) draw();
    return { street: e.name, x: Math.round(p.x), y: Math.round(p.y) };
  }, opts);
}
(async () => {
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
    env: { ...process.env, TMPDIR: process.env.TMPDIR || "/tmp" } });
  const errs = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { window.__rafCb = null; window.requestAnimationFrame = cb => { window.__rafCb = cb; return 1; }; });
  const page = await ctx.newPage();
  page.on("pageerror", e => errs.push(e.message));
  await page.goto(`${base}/games/slipline/`);
  await page.waitForFunction(() => window.__SLIPLINE__, null, { timeout: 60000 });
  await sleep(3500);
  await page.evaluate(() => { startLevel(1); if (window.__rafCb) window.__rafCb(performance.now());
    if (introZoom) { introZoom.t0 = performance.now() - 6000; stepIntroZoom(performance.now()); } });
  await sleep(300);
  console.log("waterfront", JSON.stringify(await stage(page, { street: "1st Avenue", x: -334, y: 91, heading: 2.19 })));
  await page.screenshot({ timeout: 120000, path: path.join(out, "gameplay-waterfront-390.png") });
  await page.evaluate(() => { cam.x = SEA.needle.x; cam.y = SEA.needle.y; camPhi = 0; camZoom = 0.2; camOffX = 0; camOffY = 0; G.phase = "paused"; draw(); draw(); });
  await page.screenshot({ timeout: 120000, path: path.join(out, "landmark-needle-390.png") });
  // turning sequence in motion, 1-frame steps, visual-heading marks
  await page.evaluate(() => { startLevel(3); if (introZoom) { introZoom.t0 = performance.now() - 6000; stepIntroZoom(performance.now()); } });
  await sleep(200);
  console.log("turn-stage", JSON.stringify(await stage(page, { street: "4th Avenue", x: 40, y: -40 })));
  console.log("turn-setup", JSON.stringify(await page.evaluate(() => {
    G.phase = "playing"; G.police.forEach(pol => { pol.x = -9000; pol.y = -9000; });
    document.getElementById("introCard").classList.remove("on");
    const p = G.player; p.speed = 20; p.visHeading = p.heading;
    queueSwipe("left");
    window.__turnT = performance.now(); lastT = window.__turnT;
    window.__turnH0 = p.heading;
    return { heading: +p.heading.toFixed(2), queue: G.queueIntent };
  })));
  let shot = 0; const marks = [0.3, 0.7, 1.1];
  for (let i = 0; i < 220 && shot < 3; i++) {
    const st = await page.evaluate(() => {
      window.__turnT += 33; frame(window.__turnT);
      const p = G.player;
      return { dvh: +Math.abs(angDiff(p.visHeading, window.__turnH0)).toFixed(3),
        slip: +(p.slip || 0).toFixed(3), arc: +Math.hypot(feel.arcX, feel.arcY).toFixed(2),
        street: EDGES[p.edge].name, speed: +p.speed.toFixed(1), phase: G.phase };
    });
    if (shot < 3 && st.dvh >= marks[shot]) {
      shot++; console.log("turn-shot", shot, JSON.stringify(st));
      await page.screenshot({ timeout: 120000, path: path.join(out, `gameplay-turning-seq${shot}-390.png`) });
    }
  }
  console.log("shots", shot, "errs", JSON.stringify(errs));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
