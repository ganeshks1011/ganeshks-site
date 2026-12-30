// VERGE Sprite screenshots for the reviewer loop: ready, playing,
// perfect ring, graze, paused, game over, complete at 390x844,
// level 37/85/100 scenes, plus desktop.
// Usage: node tests/screenshots.cjs <outDir> <prefix>
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const repoRoot = path.join(__dirname, "..", "..", "..");
const outDir = process.argv[2] || "/tmp/verge-sprite-shots";
const prefix = process.argv[3] || "vs1";
fs.mkdirSync(outDir, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp" };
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
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await ctx.newPage();
  const shot = async (name) => {
    await page.screenshot({ path: path.join(outDir, name) });
    console.log(name);
  };
  const gotoReady = async (query = "?dev=1") => {
    await page.goto(`${base}/games/verge-sprite/${query}`);
    await page.waitForFunction(() => window.__vergeSprite);
    await page.waitForFunction(
      () => document.body.dataset.renderer3d === "ready",
      null, { timeout: 15000 }).catch(() => undefined);
    await page.waitForTimeout(450);
    // Pin balanced: headless SwiftShader runs ~1fps and the
    // governor correctly steps to fast, which would hide the
    // balanced look the reviewer must judge.
    await page.evaluate(
      () => window.__vergeSprite.setPerfTier("balanced"));
    await page.waitForTimeout(250);
  };

  await gotoReady();
  await shot(`${prefix}-ready-390.png`);
  await page.waitForTimeout(2600);
  await shot(`${prefix}-bg-t2-390.png`);

  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(1500);
  await shot(`${prefix}-playing-390.png`);
  // Turn at the corner so the capture is on the outgoing
  // up-left segment, not a falling frame.
  await page.evaluate(() => {
    window.__vergeSprite.placeAtCorner(-0.02);
    window.__vergeSprite.tap();
  });
  await page.waitForTimeout(550);
  await shot(`${prefix}-playing-turned-390.png`);

  // Fast skid turn at L85 speed (above the 3.15 threshold):
  // smoke, skid marks, yaw overshoot.
  await gotoReady("?dev=1&l=85&s=level-85");
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  // Keep the rider alive while start-ease speed builds past
  // the skid threshold, then turn at the corner.
  for (let i = 0; i < 6; i += 1) {
    await page.waitForTimeout(550);
    await page.evaluate(() => window.__vergeSprite.placeAtCorner(-2.2));
  }
  await page.evaluate(() => {
    window.__vergeSprite.placeAtCorner(-0.02);
    window.__vergeSprite.tap();
  });
  await page.waitForTimeout(180);
  await shot(`${prefix}-skid-1-390.png`);
  await page.waitForTimeout(260);
  await shot(`${prefix}-skid-2-390.png`);
  await page.waitForTimeout(420);
  await shot(`${prefix}-skid-3-390.png`);

  // Perfect ring at the ball, captured inside its 240ms life.
  await gotoReady();
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    window.__vergeSprite.placeAtCorner(-0.02);
    window.__vergeSprite.tap();
  });
  await page.waitForTimeout(90);
  await shot(`${prefix}-perfect-390.png`);

  // Graze: ride the edge band, rail heats.
  await gotoReady();
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(200);
  await page.evaluate(() => window.__vergeSprite.setLane(0.48));
  await page.waitForTimeout(420);
  await shot(`${prefix}-graze-390.png`);

  await page.keyboard.press("KeyP");
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "paused");
  await page.waitForTimeout(300);
  await shot(`${prefix}-paused-390.png`);
  await page.tap("#resumeButton", { force: true });
  await page.waitForTimeout(250);

  await page.evaluate(() => window.__vergeSprite.forceFall());
  await page.waitForTimeout(220);
  await shot(`${prefix}-falling-390.png`);
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "gameover");
  await page.waitForTimeout(1150);
  await shot(`${prefix}-gameover-390.png`);

  // Ganesh screenshot scenario: tap late at a corner, fall off.
  await gotoReady();
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    window.__vergeSprite.placeAtCorner(0.72);
  });
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "gameover",
    null, { timeout: 25000 }).catch(() => undefined);
  await page.waitForTimeout(1400);
  await shot(`${prefix}-late-turn-gameover-390.png`);

  await gotoReady();
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    for (let i = 0; i < 3; i += 1) {
      window.__vergeSprite.placeAtCorner(-0.02);
      window.__vergeSprite.tap();
    }
    window.__vergeSprite.addScore(41);
    window.__vergeSprite.forceFinish();
  });
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "complete");
  await page.waitForTimeout(1150);
  await shot(`${prefix}-complete-390.png`);

  for (const level of [37, 85, 100]) {
    await gotoReady(`?dev=1&l=${level}&s=level-${level}`);
    await shot(`${prefix}-level${level}-ready-390.png`);
    await page.tap("#stage", { position: { x: 195, y: 300 } });
    // Capture before the first corner: at L100 speed the ball
    // reaches it in about 1.4s and an unturned capture is a
    // death frame, not playing.
    await page.waitForTimeout(900);
    await shot(`${prefix}-level${level}-playing-390.png`);
  }

  // Perf HUD (?perf=1) playing, and fast tier look.
  await gotoReady("?dev=1&perf=1");
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(1500);
  await shot(`${prefix}-perf-390.png`);
  await page.evaluate(() => window.__vergeSprite.setPerfTier("fast"));
  await page.waitForTimeout(700);
  await shot(`${prefix}-fast-390.png`);
  await page.evaluate(() => window.__vergeSprite.setPerfTier("cinematic"));
  await page.waitForTimeout(700);
  await shot(`${prefix}-cinematic-390.png`);

  const desktop = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const deskPage = await desktop.newPage();
  await deskPage.goto(`${base}/games/verge-sprite/?dev=1`);
  await deskPage.waitForFunction(() => window.__vergeSprite);
  await deskPage.waitForTimeout(500);
  await deskPage.screenshot({
    path: path.join(outDir, `${prefix}-ready-desktop.png`) });
  console.log(`${prefix}-ready-desktop.png`);
  await deskPage.mouse.click(640, 300);
  await deskPage.waitForTimeout(1700);
  await deskPage.screenshot({
    path: path.join(outDir, `${prefix}-playing-desktop.png`) });
  console.log(`${prefix}-playing-desktop.png`);

  await browser.close();
  server.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
