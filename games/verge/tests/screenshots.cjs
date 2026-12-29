// VERGE v2 screenshots for the reviewer loop: ready, playing,
// perfect ring, graze, paused, game over, complete at 390x844,
// level 37/85/100 scenes, plus desktop.
// Output: ~/workspace/verge-review/ with v2- prefix.
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const repoRoot = path.join(__dirname, "..", "..", "..");
const outDir = "/home/hatch/workspace/verge-review";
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
    await page.goto(`${base}/games/verge/${query}`);
    await page.waitForFunction(() => window.__verge);
    await page.waitForTimeout(450);
  };

  await gotoReady();
  await shot("v2-ready-390.png");

  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(1500);
  await shot("v2-playing-390.png");
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(700);
  await shot("v2-playing-turned-390.png");

  // Perfect ring at the ball, captured inside its 240ms life.
  await gotoReady();
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    window.__verge.placeAtCorner(-0.02);
    window.__verge.tap();
  });
  await page.waitForTimeout(90);
  await shot("v2-perfect-390.png");

  // Graze: ride the edge band, rail heats.
  await gotoReady();
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(200);
  await page.evaluate(() => window.__verge.setLane(0.48));
  await page.waitForTimeout(420);
  await shot("v2-graze-390.png");

  await page.keyboard.press("KeyP");
  await page.waitForFunction(
    () => window.__verge.snapshot().phase === "paused");
  await page.waitForTimeout(300);
  await shot("v2-paused-390.png");
  await page.tap("#resumeButton", { force: true });
  await page.waitForTimeout(250);

  await page.evaluate(() => window.__verge.forceFall());
  await page.waitForFunction(
    () => window.__verge.snapshot().phase === "gameover");
  await page.waitForTimeout(1150);
  await shot("v2-gameover-390.png");

  await gotoReady();
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    for (let i = 0; i < 3; i += 1) {
      window.__verge.placeAtCorner(-0.02);
      window.__verge.tap();
    }
    window.__verge.addScore(41);
    window.__verge.forceFinish();
  });
  await page.waitForFunction(
    () => window.__verge.snapshot().phase === "complete");
  await page.waitForTimeout(1150);
  await shot("v2-complete-390.png");

  for (const level of [37, 85, 100]) {
    await gotoReady(`?dev=1&l=${level}&s=level-${level}`);
    await shot(`v2-level${level}-ready-390.png`);
    await page.tap("#stage", { position: { x: 195, y: 300 } });
    // Capture before the first corner: at L100 speed the ball
    // reaches it in about 1.4s and an unturned capture is a
    // death frame, not playing.
    await page.waitForTimeout(900);
    await shot(`v2-level${level}-playing-390.png`);
  }

  const desktop = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const deskPage = await desktop.newPage();
  await deskPage.goto(`${base}/games/verge/?dev=1`);
  await deskPage.waitForFunction(() => window.__verge);
  await deskPage.waitForTimeout(500);
  await deskPage.screenshot({
    path: path.join(outDir, "v2-ready-desktop.png") });
  console.log("v2-ready-desktop.png");
  await deskPage.mouse.click(640, 300);
  await deskPage.waitForTimeout(1700);
  await deskPage.screenshot({
    path: path.join(outDir, "v2-playing-desktop.png") });
  console.log("v2-playing-desktop.png");

  await browser.close();
  server.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
