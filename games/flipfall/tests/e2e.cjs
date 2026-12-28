// Flipfall e2e: Playwright, mobile viewport, isolated profile.
// Serves the repo root so both /games/flipfall/ and the old
// /flipfall.html redirect are exercised. Exit 1 on any FAIL.
// Uses games/flipfall/node_modules playwright if present, else
// the workspace screenshot-tool install (same as Bloom).
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const repoRoot = path.join(__dirname, "..", "..", "..");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json" };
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
  const browser = await chromium.launch({ args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader"] });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));

  // Seed a legacy save as the old single-file game wrote it.
  await page.addInitScript(() => {
    if (!localStorage.getItem("flipfall:e2e-seeded")) {
      localStorage.setItem("flipfall:best", "7");
      localStorage.setItem("flipfall:games", "3");
      localStorage.setItem("flipfall:muted", "false");
      localStorage.setItem("flipfall:e2e-seeded", "1");
    }
  });

  // Old URL redirects, preserving query + hash, best survives.
  await page.goto(`${base}/flipfall.html?dev=1#keep`);
  await page.waitForFunction(() => window.__flipfall, { timeout: 30000 });
  check("old flipfall.html redirects to games/flipfall/",
    page.url().includes("/games/flipfall/"), page.url());
  check("redirect preserves query + hash",
    page.url().includes("dev=1") && page.url().includes("#keep"), page.url());
  let snap = await page.evaluate(() => window.__flipfall.snapshot());
  check("legacy best survives the move", snap.best === 7, JSON.stringify(snap));
  check("build tag present", /^f\d{8}-\d+$/.test(await page.evaluate(() => window.__flipfallBuild)));
  check("ready screen visible", await page.locator("#readyPanel").isVisible());
  check("no page errors on load", errs.length === 0, errs.join("; "));

  // Start via tap on the stage (not a button).
  await page.tap("#stage", { position: { x: 195, y: 700 } });
  await page.waitForFunction(() => window.__flipfall.snapshot().phase === "playing");
  snap = await page.evaluate(() => window.__flipfall.snapshot());
  check("tap starts the run", snap.phase === "playing" && snap.games === 4, JSON.stringify(snap));
  const gravityAfterStart = snap.gravity;

  // Flip via tap.
  await page.waitForTimeout(350);
  await page.tap("#stage", { position: { x: 195, y: 700 } });
  snap = await page.evaluate(() => window.__flipfall.snapshot());
  check("tap flips gravity", snap.gravity === -gravityAfterStart, JSON.stringify(snap));

  // Pause via keyboard, resume via button.
  await page.keyboard.press("KeyP");
  await page.waitForFunction(() => window.__flipfall.snapshot().phase === "paused");
  check("P pauses and shows pause card", await page.locator("#pausedPanel").isVisible());
  await page.tap("#resumeButton", { force: true });
  await page.waitForFunction(() => window.__flipfall.snapshot().phase === "playing");
  check("resume button resumes", true);

  // Pause on tab hidden.
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.waitForFunction(() => window.__flipfall.snapshot().phase === "paused");
  check("hidden tab auto-pauses", true);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: false, configurable: true });
  });
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => window.__flipfall.snapshot().phase === "playing");
  check("Esc resumes", true);

  // Score, die with a new best, game-over card, retry.
  await page.evaluate(() => { window.__flipfall.setScore(11); window.__flipfall.kill(); });
  await page.waitForFunction(() => window.__flipfall.snapshot().phase === "dead");
  await page.waitForSelector("#deadPanel:not(.is-hidden)", { timeout: 5000 });
  check("game-over card shows final score",
    (await page.locator("#finalScore").textContent()) === "11");
  check("new best badge shows", await page.locator("#newBestBadge").isVisible());
  snap = await page.evaluate(() => window.__flipfall.snapshot());
  check("best persisted", snap.best === 11, JSON.stringify(snap));
  await page.tap("#retryButton", { force: true });
  await page.waitForFunction(() => window.__flipfall.snapshot().phase === "playing");
  check("retry button starts a new run", true);

  // Mute persists across reload.
  await page.tap("#muteButton");
  snap = await page.evaluate(() => window.__flipfall.snapshot());
  check("mute toggles", snap.muted === true);
  await page.reload();
  await page.waitForFunction(() => window.__flipfall, { timeout: 30000 });
  snap = await page.evaluate(() => window.__flipfall.snapshot());
  check("mute + best persist across reload", snap.muted === true && snap.best === 11,
    JSON.stringify(snap));

  // Canonical path plays directly; touch targets are 44px.
  await page.goto(`${base}/games/flipfall/?dev=1`);
  await page.waitForFunction(() => window.__flipfall, { timeout: 30000 });
  const muteBox = await page.locator("#muteButton").boundingBox();
  check("mute target is 44px", muteBox.width >= 44 && muteBox.height >= 44,
    `${muteBox.width}x${muteBox.height}`);
  await page.tap("#startButton", { force: true });
  await page.waitForFunction(() => window.__flipfall.snapshot().phase === "playing");
  check("start button plays at canonical URL", true);
  check("no page errors overall", errs.length === 0, errs.join("; "));

  await browser.close();
  server.close();
  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} e2e checks passed`);
  process.exit(failed.length ? 1 : 0);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
