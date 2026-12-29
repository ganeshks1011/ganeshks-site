// PERF LAB screenshots for the reviewer loop: 390x844 + desktop.
// Usage: node tests/screenshots.cjs [outDir]
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const repoRoot = path.join(__dirname, "..", "..", "..");
const outDir = process.argv[2] || "/tmp/perf-lab-shots";
fs.mkdirSync(outDir, { recursive: true });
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
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--no-sandbox", "--enable-unsafe-swiftshader"] });

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await mobile.newPage();
  await page.addInitScript(() =>
    localStorage.setItem("perfLabHintSeen", "1"));
  await page.goto(`${base}/games/perf-lab/`);
  await page.waitForFunction(() => window.__perfLab);
  await page.evaluate(() => window.__perfLab.setTier("balanced"));
  await page.waitForTimeout(2500);
  console.log("mobile balanced", JSON.stringify(
    await page.evaluate(() => window.__perfLab.stats())));
  await page.screenshot({ path: path.join(outDir, "mobile-balanced.png") });

  await page.evaluate(() => window.__perfLab.setTier("cinematic"));
  await page.evaluate(() => window.__perfLab.setStress(3));
  await page.waitForTimeout(1500);
  console.log("mobile cinematic stress3", JSON.stringify(
    await page.evaluate(() => window.__perfLab.stats())));
  await page.screenshot({ path: path.join(outDir, "mobile-cinematic-stress.png") });

  await page.evaluate(() => window.__perfLab.setTier("fast"));
  await page.waitForTimeout(1200);
  console.log("mobile fast", JSON.stringify(
    await page.evaluate(() => window.__perfLab.stats())));
  await page.screenshot({ path: path.join(outDir, "mobile-fast.png") });

  const desktop = await browser.newContext({
    viewport: { width: 1024, height: 640 },
  });
  const dpage = await desktop.newPage();
  await dpage.goto(`${base}/games/perf-lab/`);
  await dpage.waitForFunction(() => window.__perfLab);
  await dpage.evaluate(() => window.__perfLab.setTier("balanced"));
  await dpage.waitForTimeout(2500);
  console.log("desktop balanced", JSON.stringify(
    await dpage.evaluate(() => window.__perfLab.stats())));
  await dpage.screenshot({ path: path.join(outDir, "desktop-balanced.png") });

  await browser.close();
  server.close();
  console.log("shots in", outDir);
})();
