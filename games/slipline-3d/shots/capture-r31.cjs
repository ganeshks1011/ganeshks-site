// Staged chase/traffic capture via test hooks (natural chase unreachable at 2fps swiftshader).
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const repoRoot = path.join(__dirname, "..", "..", "..");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(repoRoot, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); }
  });
});
(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader", "--disable-dev-shm-usage"] });
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })).newPage();
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`${base}/games/slipline-3d/?noaudio=1`);
  await page.waitForFunction(() => window.__SLIP3D__, null, { timeout: 60000 });
  await page.evaluate(() => { window.__SLIP3D__.scene.setPixelRatio(0.38); window.__SLIP3D__.setAuto(true); });
  await page.waitForTimeout(2500);
  await page.screenshot({ timeout: 240000, path: path.join(__dirname, "r31-home-390.png") }); console.log("home done");
  await page.click("#startBtn", { force: true });
  await page.waitForTimeout(350);
  await page.screenshot({ timeout: 240000, path: path.join(__dirname, "r31-intro-early-390.png") }); console.log("intro early done");
  await page.waitForTimeout(900);
  await page.screenshot({ timeout: 240000, path: path.join(__dirname, "r31-intro-late-390.png") }); console.log("intro late done");
  await page.waitForFunction(() => window.__SLIP3D__.game.phase === "playing", null, { timeout: 180000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ timeout: 240000, path: path.join(__dirname, "r31-play-390.png") });
  console.log("play done");
  // stage: player mid-edge at speed, cop 28m behind same edge, traffic 35m ahead adjacent lane, spotted
  const staged = await page.evaluate(() => {
    const h = window.__SLIP3D__, g = h.game, p = g.player;
    h.scene.introT = 1; g.phase = "playing";
    p.dist = Math.min(p.len * 0.45, p.len - 80); p.speed = 34;
    const place = (a, delta) => { a.from = p.from; a.to = p.to; a.len = p.len; a.heading = p.heading;
      a.dist = Math.max(0, Math.min(p.len - 2, p.dist + delta)); a.street = p.street; };
    place(g.police[0], -22); g.police[0].speed = 35; g.police[0].mode = "chase"; g.police[0].sees = true;
    place(g.police[1], -42); g.police[1].speed = 35; g.police[1].mode = "chase"; g.police[1].sees = true;
    place(g.traffic[0], 38); g.traffic[0].lane = -1; g.traffic[0].speed = 15;
    place(g.traffic[1], 70); g.traffic[1].lane = 1; g.traffic[1].speed = 15;
    place(g.traffic[2], 105); g.traffic[2].lane = 0; g.traffic[2].speed = 15;
    g.spotted = true; g.eye = 1; g.bust = 0.35; g.message = "SPOTTED";
    h.scene.camHeading = p.heading;
    return { len: Math.round(p.len), dist: Math.round(p.dist), street: p.street };
  });
  console.log("staged", JSON.stringify(staged));
  await page.waitForTimeout(2500);
  await page.screenshot({ timeout: 240000, path: path.join(__dirname, "r31-chase-staged-390.png") });
  console.log("chase state", JSON.stringify(await page.evaluate(() => {
    const h = window.__SLIP3D__, g = h.game, p = g.player;
    return { phase: g.phase, kmh: Math.round(p.speed * 3.6), spotted: g.spotted,
      policeDist: Math.round(Math.min(...g.police.map((c) => Math.hypot(p.x - c.x, p.y - c.y)))),
      trafficDist: Math.round(Math.min(...g.traffic.map((c) => Math.hypot(p.x - c.x, p.y - c.y)))),
      drawCalls: h.scene.drawCalls, mirror: h.scene.mirrorEnabled,
      mirrorFrame: document.getElementById("mirrorFrame").style.display };
  })), "errs", errs);
  await browser.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });