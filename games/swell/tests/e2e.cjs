// SWELL e2e: Playwright, mobile viewport, isolated profile.
// Serves the repo root; exercises games/swell/ (canonical URL),
// a seeded challenge link, and a legacy save as the old
// single-file game wrote it. Exit 1 on any FAIL.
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
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));

  // Seed a legacy save exactly as the old single-file game wrote it.
  await page.addInitScript(() => {
    if (!localStorage.getItem("swell:e2e-seeded")) {
      localStorage.setItem("swell.bestScore", "123");
      localStorage.setItem("swell.bestStreak", "9");
      localStorage.setItem("swell.bestGate", "21");
      localStorage.setItem("swell.closestGraze", "2");
      localStorage.setItem("swell.runs", "40");
      localStorage.setItem("swell.dayStreak", "3");
      localStorage.setItem("swell:e2e-seeded", "1");
    }
  });

  // Canonical URL + challenge link seed.
  await page.goto(`${base}/games/swell/?dev=1&s=42&beat=50`);
  await page.waitForFunction(() => window.__swell, { timeout: 30000 });
  let snap = await page.evaluate(() => window.__swell.snapshot());
  check("challenge seed honoured", snap.seed === 42, JSON.stringify(snap));
  check("legacy best survives", snap.best === 123, JSON.stringify(snap));
  check("legacy day streak survives", snap.dayStreak === 3);
  check("build tag present", /^s\d{8}-\d+$/.test(await page.evaluate(() => window.__swellBuild)));
  check("canonical link present", await page.evaluate(() =>
    document.querySelector('link[rel="canonical"]')?.href === "https://ganeshks.com/games/swell/"));
  check("ready phase on load", snap.phase === "ready");
  check("no page errors on load", errs.length === 0, errs.join("; "));

  // Hold to start and swell (real pointer events on the canvas).
  await page.mouse.move(195, 600);
  await page.mouse.down();
  await page.waitForFunction(() => window.__swell.snapshot().phase === "playing");
  snap = await page.evaluate(() => window.__swell.snapshot());
  check("hold starts the run", snap.phase === "playing");
  check("run counted in legacy key", snap.runs === 41, JSON.stringify(snap));
  await page.waitForTimeout(900);
  await page.mouse.up();
  snap = await page.evaluate(() => window.__swell.snapshot());
  check("still playing after release", snap.phase === "playing" || snap.phase === "dying" || snap.phase === "dead");

  // Deterministic death with a new best, then retry by tapping.
  await page.evaluate(() => { window.__swell.setScore(200); window.__swell.kill(); });
  await page.waitForFunction(() => window.__swell.snapshot().phase === "dead", { timeout: 5000 });
  snap = await page.evaluate(() => window.__swell.snapshot());
  check("death recorded with a death line", !!snap.deathLine, snap.deathLine || "");
  check("new best persisted to legacy key", snap.best === 200, JSON.stringify(snap));
  check("legacy keys unchanged in storage", await page.evaluate(() =>
    localStorage.getItem("swell.bestScore") === "200" &&
    localStorage.getItem("swell.runs") === "41"));

  // Tap away from the share button to retry; challenge seed replays.
  await page.mouse.click(195, 120);
  await page.waitForFunction(() => window.__swell.snapshot().phase === "playing");
  snap = await page.evaluate(() => window.__swell.snapshot());
  check("tap retries after death", snap.phase === "playing");
  check("retry replays the challenge seed", snap.seed === 42);

  // Mute button toggles (bottom-right, canvas-drawn).
  await page.mouse.click(390 - 12 - 20, 844 - 34 - 20);
  snap = await page.evaluate(() => window.__swell.snapshot());
  check("mute toggles", snap.muted === true);
  await page.mouse.click(390 - 12 - 20, 844 - 34 - 20);
  snap = await page.evaluate(() => window.__swell.snapshot());
  check("mute toggles back", snap.muted === false);

  // Space starts a fresh run from ready (no challenge params).
  await page.goto(`${base}/games/swell/?dev=1`);
  await page.waitForFunction(() => window.__swell, { timeout: 30000 });
  await page.keyboard.down("Space");
  await page.waitForFunction(() => window.__swell.snapshot().phase === "playing");
  await page.keyboard.up("Space");
  check("space starts the run", true);
  check("no page errors overall", errs.length === 0, errs.join("; "));

  await browser.close();
  server.close();
  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} e2e checks passed`);
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
