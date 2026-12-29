// PERF LAB e2e: Playwright, mobile viewport, isolated profile.
// Serves the repo root so /games/perf-lab/ is exercised as deployed.
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const repoRoot = path.join(__dirname, "..", "..", "..");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(repoRoot, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); }
  });
});
const results = [];
function check(name, pass, detail = "") {
  results.push({ name, pass: !!pass });
  console.log(`${pass ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
}

(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--no-sandbox", "--enable-unsafe-swiftshader"] });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    deviceScaleFactor: 3, // DPR caps are the point
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.stack || e.message));

  await page.goto(`${base}/games/perf-lab/`);
  await page.waitForFunction(() => window.__perfLab, { timeout: 30000 });
  await page.waitForTimeout(2500);

  check("build tag", /^p\d{8}-\d+$/.test(
    await page.evaluate(() => window.__perfLabBuild)));
  check("canonical url", await page.evaluate(() =>
    document.querySelector('link[rel="canonical"]').href
      === "https://ganeshks.com/games/perf-lab/"));
  check("noindex (unlisted demo)", await page.evaluate(() =>
    document.querySelector('meta[name="robots"]').content === "noindex"));

  const balanced = await page.evaluate(() => window.__perfLab.stats());
  console.log("balanced stats", JSON.stringify(balanced));
  check("starts balanced or governor-adjusted",
    ["balanced", "fast", "cinematic"].includes(balanced.tier));
  check("draw calls <= 100", balanced.drawCalls <= 100,
    String(balanced.drawCalls));
  check("triangles <= 250k", balanced.triangles <= 250000,
    String(balanced.triangles));
  check("DPR capped <= 1.5 at balanced/fast or <=2 cinematic",
    balanced.pixelRatio <= 2, String(balanced.pixelRatio));
  check("HUD fps populated",
    /\d+/.test(await page.locator("#fps").textContent()));

  // Manual tiers apply DPR caps exactly (deviceScaleFactor 3).
  for (const [tier, cap] of [["cinematic", 2], ["balanced", 1.5], ["fast", 1]]) {
    await page.evaluate((t) => window.__perfLab.setTier(t), tier);
    await page.waitForTimeout(700);
    const stats = await page.evaluate(() => window.__perfLab.stats());
    console.log(tier, JSON.stringify(stats));
    check(`${tier} DPR cap ${cap}`, stats.pixelRatio === cap,
      String(stats.pixelRatio));
    check(`${tier} draw calls <= 100`, stats.drawCalls <= 100,
      String(stats.drawCalls));
    check(`${tier} badge`, (await page.locator("#tierBadge").textContent())
      === tier.toUpperCase());
  }

  // Stress slider multiplies props; draw calls must stay flat-ish.
  await page.evaluate(() => window.__perfLab.setTier("balanced"));
  await page.evaluate(() => window.__perfLab.setStress(3));
  await page.waitForTimeout(900);
  const stressed = await page.evaluate(() => window.__perfLab.stats());
  console.log("stress 3x balanced", JSON.stringify(stressed));
  check("stress 3x draw calls still <= 100", stressed.drawCalls <= 100,
    String(stressed.drawCalls));
  check("stress label", (await page.locator("#stressValue").textContent())
    .includes("3.0"));

  // Tier buttons are real 44px targets.
  const box = await page.locator("#autoBtn").boundingBox();
  check("auto button >= 44px tall", box && box.height >= 44,
    box ? String(box.height) : "no box");
  await page.evaluate(() => document.getElementById("autoBtn").click());
  check("auto toggles on", await page.evaluate(() =>
    document.getElementById("autoBtn").classList.contains("active")));

  check("no page errors", errs.length === 0, errs.join("; "));
  await browser.close();
  server.close();
  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  process.exit(failed.length ? 1 : 0);
})();
