// Capture review screenshots at real device width (390x844)
// plus one desktop width. Usage:
//   node tests/screenshots.cjs [outDir] [prefix]
// Default outDir: ~/workspace/swell-review
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os");
const repoRoot = path.join(__dirname, "..", "..", "..");
const outDir = process.argv[2] || path.join(os.homedir(), "workspace", "swell-review");
const prefix = process.argv[3] || "swell";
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
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-dev-shm-usage"] });

  async function scene(viewport, name, setup) {
    const ctx = await browser.newContext({
      viewport, isMobile: viewport.width < 600, hasTouch: true,
    });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      localStorage.setItem("swell.bestScore", "123");
      localStorage.setItem("swell.dayStreak", "3");
    });
    await page.goto(`${base}/games/swell/?dev=1&s=42&beat=50`);
    await page.waitForFunction(() => window.__swell, { timeout: 30000 });
    await page.waitForTimeout(600);
    if (setup) await setup(page);
    const file = path.join(outDir, `${prefix}-${name}.png`);
    await page.screenshot({ path: file });
    console.log(file);
    await ctx.close();
  }

  const mobile = { width: 390, height: 844 };
  await scene(mobile, "ready-390", null);
  await scene(mobile, "playing-390", async (page) => {
    await page.mouse.move(195, 600);
    await page.mouse.down();
    await page.waitForTimeout(650);
    await page.mouse.up();
    await page.waitForTimeout(700);
  });
  await scene(mobile, "gameover-390", async (page) => {
    await page.mouse.move(195, 600);
    await page.mouse.down();
    await page.waitForTimeout(800);
    await page.mouse.up();
    await page.evaluate(() => {
      window.__swell.setScore(87);
      window.__swell.kill();
    });
    await page.waitForFunction(
      () => window.__swell.snapshot().phase === "dead",
      { timeout: 5000 },
    );
    await page.waitForTimeout(300);
  });
  await scene({ width: 1280, height: 800 }, "ready-desktop", null);

  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
