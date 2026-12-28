// VERGE screenshots for the reviewer loop: ready, playing,
// paused, game over, level complete at 390x844, a high-level
// challenge scene, plus desktop. Output: ~/workspace/verge-review/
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

  await page.goto(`${base}/games/verge/?dev=1`);
  await page.waitForFunction(() => window.__verge);
  await page.waitForTimeout(500);
  await shot("01-ready-390.png");

  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(1300);
  await shot("02-playing-390.png");
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(600);
  await shot("03-playing-turned-390.png");

  let phase = await page.evaluate(
    () => window.__verge.snapshot().phase);
  if (phase !== "playing") {
    await page.waitForTimeout(900);
    await page.tap("#restartButton", { force: true });
    await page.waitForTimeout(500);
  }
  await page.keyboard.press("KeyP");
  await page.waitForFunction(
    () => window.__verge.snapshot().phase === "paused");
  await page.waitForTimeout(300);
  await shot("04-paused-390.png");
  await page.tap("#resumeButton", { force: true });
  await page.waitForTimeout(200);

  await page.evaluate(() => window.__verge.forceFall());
  await page.waitForFunction(
    () => window.__verge.snapshot().phase === "gameover");
  await page.waitForTimeout(300);
  await shot("05-gameover-390.png");

  await page.goto(`${base}/games/verge/?dev=1`);
  await page.waitForFunction(() => window.__verge);
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__verge.forceFinish());
  await page.waitForFunction(
    () => window.__verge.snapshot().phase === "complete");
  await page.waitForTimeout(400);
  await shot("06-complete-390.png");

  // High level scene: modifiers, decade palette, challenge flag.
  await page.goto(`${base}/games/verge/?dev=1&l=85&s=REVIEW85&beat=900&d=6`);
  await page.waitForFunction(() => window.__verge);
  await page.waitForTimeout(500);
  await shot("07-level85-ready-390.png");
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForTimeout(2600);
  await shot("08-level85-playing-390.png");

  const desktop = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const deskPage = await desktop.newPage();
  await deskPage.goto(`${base}/games/verge/?dev=1`);
  await deskPage.waitForFunction(() => window.__verge);
  await deskPage.waitForTimeout(500);
  await deskPage.screenshot({
    path: path.join(outDir, "09-ready-desktop.png") });
  console.log("09-ready-desktop.png");
  await deskPage.mouse.click(640, 300);
  await deskPage.waitForTimeout(1600);
  await deskPage.screenshot({
    path: path.join(outDir, "10-playing-desktop.png") });
  console.log("10-playing-desktop.png");

  await browser.close();
  server.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
