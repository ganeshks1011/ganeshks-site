// VERGE e2e: Playwright, mobile viewport, isolated profile.
// Serves the repo root so /games/verge/ is exercised as deployed.
// Exit 1 on any FAIL. Uses the workspace screenshot-tool install
// (same as FLIPFALL and Bloom).
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const repoRoot = path.join(__dirname, "..", "..", "..");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json",
  ".webp": "image/webp" };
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
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  const page = await ctx.newPage();
  // SwiftShader frames block the main thread; tap actions
  // need longer than Playwright's 30s default (r12/r13 flake).
  page.setDefaultTimeout(90000);
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));

  await page.goto(`${base}/games/verge/?dev=1`);
  await page.waitForFunction(() => window.__verge, null, { timeout: 90000 });
  let snap = await page.evaluate(() => window.__verge.snapshot());
  check("build tag present",
    /^v\d{8}-\d+$/.test(await page.evaluate(() => window.__vergeBuild)));
  check("ready screen visible", await page.locator("#readyPanel").isVisible());
  check("starts in levels mode at level 1",
    snap.phase === "ready" && snap.mode === "levels" && snap.level === 1,
    JSON.stringify(snap));
  check("canonical url", await page.evaluate(() =>
    document.querySelector('link[rel="canonical"]').href
      === "https://ganeshks.com/games/verge/"));
  check("og:image present", await page.evaluate(() =>
    document.querySelector('meta[property="og:image"]')?.content
      === "https://ganeshks.com/games/verge/og.jpg"));
  check("no LV pill", await page.evaluate(() =>
    !document.getElementById("levelLabel")));
  check("AUTO toggle visible on ready, off by default",
    await page.locator("#autoButton").isVisible()
    && await page.evaluate(() =>
      document.getElementById("autoButton")
        .getAttribute("aria-pressed") === "false"
      && window.__verge.snapshot().autoplay === false));

  const readyWords = await page.evaluate(() =>
    document.getElementById("readyPanel").innerText
      .split(/\s+/).filter(Boolean));
  check("ready screen is a poster, at most 12 visible words",
    readyWords.length <= 12, readyWords.join(" "));

  // Tap starts; ball moves. force: SwiftShader frame time
  // makes Playwright's stability wait time out (r12 e2e red);
  // tap semantics still exercised for real.
  await page.tap("#stage",
    { position: { x: 195, y: 300 }, force: true });
  await page.waitForFunction(
    () => window.__verge.snapshot().phase === "playing");
  const ballAtStart = await page.evaluate(
    () => window.__verge.snapshot().ball);
  await page.waitForTimeout(3200);
  snap = await page.evaluate(() => window.__verge.snapshot());
  check("tap starts and ball rolls",
    snap.ball.u > ballAtStart.u + 0.5, JSON.stringify(snap.ball));
  check("game counted in save", snap.gamesPlayed === 1);
  check("distance metres in score pill",
    (await page.locator("#distancePlay").textContent()).endsWith("m")
    && snap.distanceMetres > 1, JSON.stringify(snap.distanceMetres));
  check("pause target at least 44px", await page.evaluate(() => {
    const r = document.getElementById("pauseButton")
      .getBoundingClientRect();
    return r.width >= 44 && r.height >= 44;
  }));
  check("score and best visible during play",
    await page.locator("#scoreWrap").isVisible()
    && (await page.locator("#bestPlay").textContent()).includes("Best"));

  // Turn near the first corner (v27 calm opening: 8 tiles in).
  // Poll ball position; headless frame rate makes wall-clock
  // waits unreliable.
  const headingBefore = snap.heading;
  // Dispatch in-page the moment the ball reaches the corner
  // window; Playwright tap latency spans several headless
  // frames and overshoots the corner.
  await page.waitForFunction(() => {
    const s = window.__verge.snapshot();
    if (s.phase === "playing" && s.ball.u > 7.4) {
      document.getElementById("stage").dispatchEvent(
        new PointerEvent("pointerdown",
          { clientX: 195, clientY: 300, bubbles: true }));
      return true;
    }
    return false;
  }, null, { timeout: 90000 });
  snap = await page.evaluate(() => window.__verge.snapshot());
  check("tap turns the ball 90 degrees",
    snap.heading !== headingBefore && snap.turns === 1,
    JSON.stringify(snap));

  // Pause with P, resume with the button; resume must not turn.
  await page.keyboard.press("KeyP");
  await page.waitForFunction(
    () => window.__verge.snapshot().phase === "paused");
  check("P pauses and shows pause card",
    await page.locator("#pausedPanel").isVisible());
  const turnsAtPause = await page.evaluate(
    () => window.__verge.snapshot().turns);
  await page.tap("#resumeButton", { force: true });
  await page.waitForFunction(
    () => window.__verge.snapshot().phase === "playing");
  snap = await page.evaluate(() => window.__verge.snapshot());
  check("resume does not turn the ball", snap.turns === turnsAtPause);

  // Death, game over card, restart after the guard.
  await page.evaluate(() => window.__verge.forceFall());
  await page.waitForFunction(
    () => window.__verge.snapshot().phase === "gameover",
    { timeout: 5000 });
  check("fall shows game over card",
    await page.locator("#gameOverPanel").isVisible());
  check("short run hides run trace",
    !(await page.locator("#runTrace").isVisible()));
  await page.waitForTimeout(800);
  await page.tap("#restartButton", { force: true });
  await page.waitForFunction(
    () => window.__verge.snapshot().phase === "playing");
  snap = await page.evaluate(() => window.__verge.snapshot());
  check("restart starts a fresh run", snap.turns === 0 && snap.score < 30,
    JSON.stringify(snap));
  // Regression (Ganesh 2026-12-29): Ride again after dying on
  // heading v left the sad texture mirrored for heading u.
  await page.waitForTimeout(600);
  snap = await page.evaluate(() => window.__verge.snapshot());
  check("ride again restores ride pose texture and heading u",
    snap.heading === "u" && snap.riderPose === "ride"
      && snap.riderTexturePose === "ride",
    JSON.stringify(snap));

  // Coyote rescue via dev hook, stepped on the game clock in
  // fixed increments: rAF polling misses the 52ms window when
  // a slow headless frame eats it whole.
  const coyote = await page.evaluate(() => window.__verge.coyoteRescue());
  check("coyote window tips instead of instant death",
    coyote.tipped, JSON.stringify(coyote));
  check("coyote rescue tap survives",
    coyote.phase === "playing", JSON.stringify(coyote));

  // Level complete unlocks the next level and persists.
  await page.evaluate(() => window.__verge.forceFinish());
  await page.waitForFunction(
    () => window.__verge.snapshot().phase === "complete",
    null, { timeout: 90000 });
  snap = await page.evaluate(() => window.__verge.snapshot());
  check("finishing level 1 unlocks level 2",
    snap.unlockedLevel === 2, JSON.stringify(snap));
  check("complete card visible",
    await page.locator("#completePanel").isVisible());
  check("complete dots filled to current level",
    await page.evaluate(() =>
      document.querySelectorAll("#levelDots .dot.is-filled").length === 1));
  await page.reload();
  await page.waitForFunction(() => window.__verge, null, { timeout: 90000 });
  snap = await page.evaluate(() => window.__verge.snapshot());
  check("unlock and best persist after reload",
    snap.unlockedLevel === 2 && snap.best > 0, JSON.stringify(snap));
  check("first-run hint seen persists", snap.seenHint === true);

  // Challenge link loads the identical seed, beat target and flag.
  await page.goto(
    `${base}/games/verge/?dev=1&l=37&s=TESTSEED&beat=412&d=23`);
  await page.waitForFunction(() => window.__verge, null, { timeout: 90000 });
  snap = await page.evaluate(() => window.__verge.snapshot());
  check("challenge link loads seed, level, beat and fall flag",
    snap.seed === "TESTSEED" && snap.level === 37
      && snap.beatScore === 412 && snap.fallTurnFlag === 23,
    JSON.stringify(snap));
  check("challenge line shows the target",
    (await page.locator("#challengeLine").textContent())
      .includes("Challenge")
    && (await page.locator("#bestLine").textContent()).includes("412"));

  // Daily mode from the ready screen.
  await page.goto(`${base}/games/verge/?dev=1`);
  await page.waitForFunction(() => window.__verge, null, { timeout: 90000 });
  await page.tap('[data-mode="daily"]', { force: true });
  snap = await page.evaluate(() => window.__verge.snapshot());
  check("daily mode loads a date seed",
    snap.mode === "daily" && snap.seed.startsWith("daily-"),
    JSON.stringify(snap));

  // Mascot thresholds via score injection (endless 100/200).
  await page.goto(`${base}/games/verge/?dev=1`);
  await page.waitForFunction(() => window.__verge, null, { timeout: 90000 });
  await page.tap('[data-mode="endless"]', { force: true });
  await page.tap("#stage",
    { position: { x: 195, y: 300 }, force: true });
  await page.evaluate(() => window.__verge.addScore(100));
  await page.waitForFunction(() =>
    document.body.dataset.riderState === "motivate");
  check("rider motivates at 100", true);
  await page.evaluate(() => window.__verge.addScore(101));
  await page.waitForFunction(() =>
    document.body.dataset.riderState === "celebrate");
  // Bubble shows for 3.2s then fades; headless polling
  // latency can miss the visible window entirely. The line
  // text persists after fade, so assert it was set.
  const bubbleLine = await page.evaluate(() =>
    document.getElementById("mascotBubble")?.textContent ?? "");
  check("rider celebrates past 200", bubbleLine.length > 0,
    bubbleLine);

  // Perf kit gates: DPR caps exact at deviceScaleFactor 3,
  // balanced draw calls within the 100 budget, ?perf=1 HUD only
  // when asked for. Headless fps proves nothing; calls/DPR do.
  check("no perf HUD for players",
    await page.evaluate(() => !document.getElementById("perfHud")));
  // Close the first context: two SwiftShader pages rendering
  // at once starve the perf page's renderer-ready signal.
  await ctx.close();
  const perfCtx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 3,
  });
  const perfPage = await perfCtx.newPage();
  perfPage.setDefaultTimeout(90000);
  perfPage.on("pageerror", (e) => errs.push(e.message));
  await perfPage.goto(`${base}/games/verge/?dev=1&perf=1`,
    { timeout: 180000 });
  await perfPage.waitForFunction(() => window.__verge,
    null, { timeout: 180000 });
  await perfPage.waitForFunction(
    () => document.body.dataset.renderer3d === "ready",
    null, { timeout: 180000 });
  // force: dsf3 SwiftShader frame time makes Playwright's
  // stability wait time out; tap semantics covered above.
  await perfPage.tap("#stage",
    { position: { x: 195, y: 300 }, force: true });
  await perfPage.waitForTimeout(1200);
  const initialPerf = await perfPage.evaluate(
    () => window.__verge.perf());
  check("perf rig auto from balanced (headless may step down)",
    initialPerf && initialPerf.auto === true
      && ["balanced", "fast"].includes(initialPerf.tier),
    JSON.stringify(initialPerf));
  check("perf HUD visible with ?perf=1",
    await perfPage.locator("#perfHud").isVisible());
  const tierExpect = [
    ["cinematic", 2], ["balanced", 1.5], ["fast", 1],
  ];
  for (const [tier, dpr] of tierExpect) {
    await perfPage.evaluate(
      (t) => window.__verge.setPerfTier(t), tier);
    await perfPage.waitForTimeout(700);
    const stats = await perfPage.evaluate(
      () => window.__verge.perf());
    console.log(`PERF ${tier}: ${JSON.stringify(stats)}`);
    check(`${tier} DPR cap exact at dsf3`,
      stats.tier === tier && stats.pixelRatio === dpr,
      JSON.stringify(stats));
    if (tier === "balanced") {
      check("balanced draw calls within 100 budget",
        stats.drawCalls > 0 && stats.drawCalls <= 100,
        `${stats.drawCalls} calls ${stats.triangles} tris`);
    }
  }
  await perfCtx.close();

  // Autoplay (?auto=1): bot starts, turns, survives corners,
  // never touches save/best, and Ride-agains itself after death
  // with correct restart direction.
  const autoCtx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true,
    hasTouch: true,
  });
  const autoPage = await autoCtx.newPage();
  autoPage.setDefaultTimeout(180000);
  autoPage.on("pageerror", (e) => errs.push(e.message));
  await autoPage.bringToFront();
  await autoPage.goto(`${base}/games/verge/?dev=1&auto=1&s=auto-1`);
  await autoPage.waitForFunction(() => window.__verge,
    null, { timeout: 180000 });
  // r18 survival assertion: seeded bot must still be alive
  // past 3 turns / 12m. The long-run proof (600m+, 170+
  // turns, gems) is the unit gate through the controller;
  // headless SwiftShader runs the game at a fraction of
  // real time, so this is the browser-wiring proof that
  // the same bot drives the real frame loop.
  await autoPage.waitForFunction(
    () => window.__verge.snapshot().turns >= 3
      && window.__verge.snapshot().distanceMetres >= 12,
    null, { timeout: 300000 });
  snap = await autoPage.evaluate(() => window.__verge.snapshot());
  check("autoplay survives 3+ turns and 12m+ in browser",
    snap.phase === "playing" && snap.turns >= 3
      && snap.distanceMetres >= 12
      && snap.autoplay === true,
    JSON.stringify(snap));
  check("AUTO toggle shows on during autoplay",
    await autoPage.evaluate(() =>
      document.getElementById("autoButton")
        .getAttribute("aria-pressed") === "true"));
  check("HUD controls do not overlap during play",
    await autoPage.evaluate(() => {
      const rect = (id) => document.getElementById(id)
        .getBoundingClientRect();
      const overlaps = (a, b) =>
        a.left < b.right && b.left < a.right
        && a.top < b.bottom && b.top < a.bottom;
      const score = rect("scoreWrap");
      return !overlaps(score, rect("autoButton"))
        && !overlaps(score, rect("pauseButton"))
        && !overlaps(rect("autoButton"), rect("pauseButton"))
        && score.right <= window.innerWidth;
    }));
  check("autoplay does not touch save or best",
    snap.gamesPlayed === 0 && snap.best === 0,
    JSON.stringify(snap));
  // Anchored camera (v27): hero contact patch locked on screen
  // through turns, no yaw/lateral screen shift.
  const camA = await autoPage.evaluate(() => window.__verge.camera());
  await autoPage.waitForTimeout(1500);
  const camB = await autoPage.evaluate(() => window.__verge.camera());
  check("hero anchored on screen, camera does not shift",
    camA && camB
      && Math.abs(camA.heroXPct - 50) < 0.5
      && Math.abs(camB.heroXPct - camA.heroXPct) < 0.5
      && Math.abs(camB.heroYPct - camA.heroYPct) < 0.5
      && camB.camYawDeg === 0 && camB.camLateral === 0,
    JSON.stringify({ camA, camB }));
  // Human tap takes over instantly; AUTO button hands back.
  await autoPage.evaluate(() => {
    document.getElementById("stage").dispatchEvent(
      new PointerEvent("pointerdown",
        { clientX: 195, clientY: 300, bubbles: true }));
  });
  snap = await autoPage.evaluate(() => window.__verge.snapshot());
  check("human tap takes over from autoplay instantly",
    snap.autoplay === false, JSON.stringify(snap));
  await autoPage.tap("#autoButton", { force: true });
  snap = await autoPage.evaluate(() => window.__verge.snapshot());
  check("AUTO toggle hands control back to the bot",
    snap.autoplay === true, JSON.stringify(snap));
  await autoPage.evaluate(() => window.__verge.forceFall());
  await autoPage.waitForFunction(
    () => window.__verge.snapshot().phase === "gameover",
    null, { timeout: 180000 });
  await autoPage.waitForFunction(
    () => window.__verge.snapshot().phase === "playing"
      && window.__verge.snapshot().turns === 0,
    null, { timeout: 180000 });
  await autoPage.waitForTimeout(600);
  snap = await autoPage.evaluate(() => window.__verge.snapshot());
  check("autoplay ride again restarts heading u, ride pose",
    snap.heading === "u" && snap.riderPose === "ride"
      && snap.riderTexturePose === "ride",
    JSON.stringify(snap));
  await autoCtx.close();

  // Desktop column (r11 widened from 3:4): play column
  // capped at 0.92 x height centred, hero anchor on screen.
  const deskCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const deskPage = await deskCtx.newPage();
  deskPage.setDefaultTimeout(180000);
  deskPage.on("pageerror", (e) => errs.push(e.message));
  await deskPage.goto(`${base}/games/verge/?dev=1&auto=1&s=auto-1`);
  await deskPage.waitForFunction(() => window.__verge,
    null, { timeout: 180000 });
  await deskPage.waitForFunction(
    () => window.__verge.snapshot().turns >= 1,
    null, { timeout: 180000 });
  const desk = await deskPage.evaluate(() => {
    const app = document.getElementById("app")
      .getBoundingClientRect();
    return {
      appWidth: app.width, appLeft: app.left,
      cam: window.__verge.camera(),
    };
  });
  check("desktop column 0.92 centred",
    Math.abs(desk.appWidth - 828) < 2
      && Math.abs(desk.appLeft - (1440 - 828) / 2) < 2,
    JSON.stringify(desk));
  check("desktop HUD score pill clear of AUTO and sound",
    await deskPage.evaluate(() => {
      const rect = (id) => document.getElementById(id)
        .getBoundingClientRect();
      const overlaps = (a, b) =>
        a.left < b.right && b.left < a.right
        && a.top < b.bottom && b.top < a.bottom;
      const score = rect("scoreWrap");
      const mute = document.getElementById("muteButton");
      return !overlaps(score, rect("autoButton"))
        && (mute.classList.contains("is-hidden")
          || !overlaps(score, rect("muteButton")));
    }));
  check("desktop hero anchor visible",
    desk.cam && Math.abs(desk.cam.heroXPct - 50) < 1
      && desk.cam.heroYPct > 50 && desk.cam.heroYPct < 80,
    JSON.stringify(desk.cam));
  await deskCtx.close();

  check("no page errors", errs.length === 0, errs.join("; "));

  await browser.close();
  server.close();
  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} e2e checks passed`);
  process.exit(failed.length ? 1 : 0);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
