// Slipline 3D e2e: serve repo, mobile viewport, play with AUTO, screenshots.
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const repoRoot = path.join(__dirname, "..", "..", "..");
const shots = process.env.SHOTS_DIR || path.join(__dirname, "..", "shots");
fs.mkdirSync(shots, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(repoRoot, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); }
  });
});
let failures = 0;
const check = (name, pass, detail = "") => { console.log(`${pass ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`); if (!pass) failures++; };
(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(`${base}/games/slipline-3d/?fps=1`, { timeout: 120000, waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__SLIP3D__, null, { timeout: 180000 });
  await page.evaluate(() => window.__SLIP3D__.scene.setPixelRatio(0.38)); // swiftshader budget
  await page.waitForTimeout(2600);
  await page.screenshot({ timeout: 240000, path: path.join(shots, "home-390.png") });
  check("home title", await page.locator("#home h1").isVisible());
  await page.evaluate(() => window.__SLIP3D__.setAuto(true));
  await page.click("#startBtn", { force: true, timeout: 60000 });
  await page.waitForTimeout(1100);
  await page.screenshot({ timeout: 240000, path: path.join(shots, "intro-zoom-390.png") });
  await page.waitForFunction(() => window.__SLIP3D__.game.phase === "playing", null, { timeout: 180000 });
  const phase = await page.evaluate(() => window.__SLIP3D__.game.phase);
  check("intro zoom ends in play", phase === "playing", phase);
  await page.screenshot({ timeout: 240000, path: path.join(shots, "play-390.png") });
  const heading0 = await page.evaluate(() => window.__SLIP3D__.game.player.heading);
  await page.evaluate(() => { window.__SLIP3D__.setAuto(false); window.__SLIP3D__.setSteer(-1); });
  await page.waitForFunction((h0) =>
    Math.abs(window.__SLIP3D__.game.player.heading - h0) > 0.05 ||
    window.__SLIP3D__.game.phase !== "playing", heading0, { timeout: 120000 });
  const heading1 = await page.evaluate(() => window.__SLIP3D__.game.player.heading);
  check("hold-left steers continuously (no swipe)", Math.abs(heading1 - heading0) > 0.05, `${heading0.toFixed(2)}->${heading1.toFixed(2)}`);
  await page.evaluate(() => window.__SLIP3D__.setSteer(0));
  check("isometric camera default", await page.evaluate(() =>
    window.__SLIP3D__.scene.camMode === "iso" && window.__SLIP3D__.scene.camera.isOrthographicCamera));
  await page.waitForFunction(() => window.__SLIP3D__.game.player.speed * 3.6 > 40 ||
    window.__SLIP3D__.game.phase !== "playing", null, { timeout: 180000 });
  await page.screenshot({ timeout: 240000, path: path.join(shots, "chase-390.png") });
  const state = await page.evaluate(() => ({
    phase: window.__SLIP3D__.game.phase,
    speed: Math.round(window.__SLIP3D__.game.player.speed * 3.6),
    fps: window.__SLIP3D__.scene.fps,
    police: window.__SLIP3D__.game.police.length,
    traffic: window.__SLIP3D__.game.traffic.length,
  }));
  console.log("state", JSON.stringify(state));
  check("car moving or finished", state.speed > 20 || state.phase !== "playing", `${state.speed}km/h ${state.phase}`);
  check("police + traffic present", state.police >= 2 && state.traffic >= 20);
  const mirror = await page.evaluate(() => ({
    frame: document.getElementById("mirrorFrame").style.display,
    enabled: window.__SLIP3D__.scene.mirrorEnabled,
    drawCalls: window.__SLIP3D__.scene.drawCalls,
  }));
  console.log("mirror", JSON.stringify(mirror));
  check("rear-view mirror enabled, frame conditional on threat", mirror.enabled && ["block", "none"].includes(mirror.frame));
  check("draw calls reported", mirror.drawCalls > 50 && mirror.drawCalls < 420, String(mirror.drawCalls));
  // staged mirror proof: exact cop distances, readable unclipped framing
  for (const dist of [94, 20]) {
    await page.evaluate((d) => window.__SLIP3D__.stageMirror(d), dist);
    await page.waitForFunction((d) => {
      const info = window.__SLIP3D__.mirrorInfo();
      return info.frame === "block" && Math.round(info.dist) === d;
    }, dist, { timeout: 180000 });
    const info = await page.evaluate(() => window.__SLIP3D__.mirrorInfo());
    console.log(`mirror-${dist}m`, JSON.stringify(info));
    check(`mirror cop at ${dist}m framed readable`,
      info.frame === "block" && Math.round(info.dist) === dist
      && info.estHeightPx >= 64 && info.estHeightPx < 84
      && info.estWidthPx > 58 && info.estWidthPx < 110
      && !/[\u25c0\u25b6]/.test(info.queue),
      `${Math.round(info.estWidthPx)}x${Math.round(info.estHeightPx)}px fov ${info.fovDeg.toFixed(1)}`);
    check(`turn pill screen arrow present (${dist}m)`,
      info.queueDeg !== null && ["left", "right", "none"].includes(info.queueHold),
      `${info.queue} deg=${info.queueDeg} hold=${info.queueHold}`);
  }
  await page.evaluate(() => window.__SLIP3D__.stagePlay());
  await page.waitForFunction(() =>
    window.__SLIP3D__.mirrorInfo().frame === "none", null, { timeout: 180000 });
  check("mirror hidden when clear",
    await page.evaluate(() => window.__SLIP3D__.mirrorInfo().frame === "none"));
  await page.evaluate(() => window.__SLIP3D__.unfreeze());
  await page.click("#mirrorBtn", { force: true });
  await page.waitForTimeout(600);
  check("mirror toggle off", await page.evaluate(() => !window.__SLIP3D__.scene.mirrorEnabled));
  await page.click("#mirrorBtn", { force: true });
  check("no page errors", errs.length === 0, errs.join("; "));
  const desk = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  desk.on("pageerror", (e) => errs.push(e.message));
  await desk.goto(`${base}/games/slipline-3d/`, { timeout: 120000, waitUntil: "domcontentloaded" });
  await desk.waitForFunction(() => window.__SLIP3D__, null, { timeout: 180000 });
  await desk.waitForTimeout(2000);
  await desk.evaluate(() => { window.__SLIP3D__.scene.setPixelRatio(0.4); window.__SLIP3D__.setAuto(true); });
  await desk.click("#startBtn", { force: true, timeout: 60000 });
  await desk.waitForFunction(() => window.__SLIP3D__.game.phase === "playing", null, { timeout: 180000 });
  await desk.waitForTimeout(2000);
  await desk.screenshot({ timeout: 240000, path: path.join(shots, "play-desktop.png") });
  check("desktop no errors", errs.length === 0, errs.join("; "));
  await browser.close(); server.close();
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
