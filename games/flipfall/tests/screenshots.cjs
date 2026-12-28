// Capture review screenshots at real device width (390x844)
// plus one desktop width. Usage:
//   node tests/screenshots.cjs [outDir] [prefix]
// Default outDir: ~/workspace/flipfall-review
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os");
const repoRoot = path.join(__dirname, "..", "..", "..");
const outDir = process.argv[2] || path.join(os.homedir(), "workspace", "flipfall-review");
const prefix = process.argv[3] || "flipfall";
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(repoRoot, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); }
  });
});

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader"] });

  async function scene(viewport, name, setup) {
    const ctx = await browser.newContext({ viewport, isMobile: viewport.width < 600, hasTouch: true });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      localStorage.setItem("flipfall:best", "17");
      localStorage.setItem("flipfall:games", "23");
      localStorage.setItem("flipfall:muted", "false");
    });
    await page.goto(`${base}/games/flipfall/?dev=1`);
    await page.waitForFunction(() => window.__flipfall, { timeout: 30000 });
    await page.waitForTimeout(700);
    if (setup) await setup(page);
    const file = path.join(outDir, `${prefix}-${name}.png`);
    await page.screenshot({ path: file });
    console.log(file);
    await ctx.close();
  }

  const mobile = { width: 390, height: 844 };
  await scene(mobile, "ready-390", null);
  await scene(mobile, "playing-390", async (page) => {
    await page.evaluate(() => {
      window.__flipfall.start();
      window.__flipfall.setScore(12);
      window.__flipfall.setStreak(3);
      window.__flipfall.placeObstacle(120, "floor", 0.34);
      window.__flipfall.placeObstacle(300, "ceil", 0.28);
      window.__flipfall.placeOrbArc(150, 0.3);
    });
    await page.waitForTimeout(450);
  });
  await scene(mobile, "paused-390", async (page) => {
    await page.evaluate(() => {
      window.__flipfall.start();
      window.__flipfall.setScore(12);
      window.__flipfall.setStreak(3);
      window.__flipfall.placeObstacle(140, "floor", 0.34);
      window.__flipfall.pause();
    });
    await page.waitForTimeout(400);
  });
  await scene(mobile, "gameover-390", async (page) => {
    await page.evaluate(() => {
      window.__flipfall.start();
      window.__flipfall.setScore(19);
      window.__flipfall.kill();
    });
    await page.waitForSelector("#deadPanel:not(.is-hidden)", { timeout: 5000 });
    await page.waitForTimeout(350);
  });
  await scene({ width: 1280, height: 800 }, "ready-desktop", null);
  await scene({ width: 1280, height: 800 }, "playing-desktop", async (page) => {
    await page.evaluate(() => {
      window.__flipfall.start();
      window.__flipfall.setScore(12);
      window.__flipfall.setStreak(3);
      window.__flipfall.placeObstacle(150, "floor", 0.34);
      window.__flipfall.placeObstacle(340, "ceil", 0.28);
      window.__flipfall.placeOrbArc(180, 0.3);
    });
    await page.waitForTimeout(450);
  });

  await browser.close();
  server.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
