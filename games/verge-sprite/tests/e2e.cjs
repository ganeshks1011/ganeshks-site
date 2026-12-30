// VERGE Sprite e2e: Playwright, mobile viewport, isolated profile.
// Serves the repo root so /games/verge-sprite/ is exercised as deployed.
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
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  const glbRequests = [];
  page.on("request", (r) => {
    if (r.url().endsWith(".glb")) glbRequests.push(r.url());
  });

  await page.goto(`${base}/games/verge-sprite/?dev=1`);
  await page.waitForFunction(() => window.__vergeSprite, null, { timeout: 90000 });
  let snap = await page.evaluate(() => window.__vergeSprite.snapshot());
  check("build tag present",
    /^vs\d{8}-\d+$/.test(await page.evaluate(() => window.__vergeSpriteBuild)));
  check("ready screen visible", await page.locator("#readyPanel").isVisible());
  check("starts in levels mode at level 1",
    snap.phase === "ready" && snap.mode === "levels" && snap.level === 1,
    JSON.stringify(snap));
  check("canonical url", await page.evaluate(() =>
    document.querySelector('link[rel="canonical"]').href
      === "https://ganeshks.com/games/verge-sprite/"));
  check("og:image present", await page.evaluate(() =>
    document.querySelector('meta[property="og:image"]')?.content
      === "https://ganeshks.com/games/verge-sprite/og.jpg"));
  check("no LV pill", await page.evaluate(() =>
    !document.getElementById("levelLabel")));
  check("noindex meta (unlisted clone)", await page.evaluate(() =>
    document.querySelector('meta[name="robots"]')?.content
      .includes("noindex")));
  check("no GLB hero requested", glbRequests.length === 0,
    glbRequests.join(" "));

  const readyWords = await page.evaluate(() =>
    document.getElementById("readyPanel").innerText
      .split(/\s+/).filter(Boolean));
  check("ready screen is a poster, at most 13 visible words",
    readyWords.length <= 13, readyWords.join(" "));

  // Tap starts; ball moves.
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "playing");
  const ballAtStart = await page.evaluate(
    () => window.__vergeSprite.snapshot().ball);
  await page.waitForTimeout(3200);
  snap = await page.evaluate(() => window.__vergeSprite.snapshot());
  check("tap starts and ball rolls",
    snap.ball.u > ballAtStart.u + 0.5, JSON.stringify(snap.ball));
  check("game counted in save", snap.gamesPlayed === 1);
  check("save key is verge-sprite:save, not verge:save",
    await page.evaluate(() =>
      localStorage.getItem("verge-sprite:save") !== null
      && localStorage.getItem("verge:save") === null));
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
    const s = window.__vergeSprite.snapshot();
    if (s.phase === "playing" && s.ball.u > 7.4) {
      document.getElementById("stage").dispatchEvent(
        new PointerEvent("pointerdown",
          { clientX: 195, clientY: 300, bubbles: true }));
      return true;
    }
    return false;
  }, null, { timeout: 90000 });
  snap = await page.evaluate(() => window.__vergeSprite.snapshot());
  check("tap turns the ball 90 degrees",
    snap.heading !== headingBefore && snap.turns === 1,
    JSON.stringify(snap));

  // Pause with P, resume with the button; resume must not turn.
  await page.keyboard.press("KeyP");
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "paused");
  check("P pauses and shows pause card",
    await page.locator("#pausedPanel").isVisible());
  const turnsAtPause = await page.evaluate(
    () => window.__vergeSprite.snapshot().turns);
  await page.tap("#resumeButton", { force: true });
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "playing");
  snap = await page.evaluate(() => window.__vergeSprite.snapshot());
  check("resume does not turn the ball", snap.turns === turnsAtPause);

  // Death, game over card, restart after the guard.
  await page.evaluate(() => window.__vergeSprite.forceFall());
  // Guard click inside the same poll that first sees
  // gameover: any Playwright roundtrip can outlast 700ms
  // of wall clock on a slow headless frame.
  await page.waitForFunction(() => {
    if (window.__vergeSprite.snapshot().phase !== "gameover") {
      return false;
    }
    document.getElementById("restartButton").click();
    return true;
  }, null, { timeout: 5000 });
  check("fall shows game over card",
    await page.locator("#gameOverPanel").isVisible());
  check("short run hides run trace",
    !(await page.locator("#runTrace").isVisible()));
  check("pause button hidden on game over (one icon state)",
    !(await page.locator("#pauseButton").isVisible()));
  check("sad pose shown on game over",
    (await page.evaluate(() => window.__vergeSprite.snapshot()))
      .riderPose === "sad");
  // vs2 house guard: death tap on Ride again inside ~700ms
  // of the card rising must not restart; after it, fast.
  await page.waitForTimeout(150);
  check("restart guard blocks death tap on Ride again",
    (await page.evaluate(() => window.__vergeSprite.snapshot()))
      .phase === "gameover");
  await page.waitForTimeout(800);
  await page.tap("#restartButton", { force: true });
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "playing");
  snap = await page.evaluate(() => window.__vergeSprite.snapshot());
  check("restart starts a fresh run", snap.turns === 0 && snap.score < 30,
    JSON.stringify(snap));
  // Regression (Ganesh 2026-12-29): Ride again after dying on
  // heading v left the sad texture mirrored for heading u.
  await page.waitForTimeout(600);
  snap = await page.evaluate(() => window.__vergeSprite.snapshot());
  check("ride again restores ride pose texture and heading u",
    snap.heading === "u" && snap.riderPose === "ride"
      && snap.riderTexturePose === "ride",
    JSON.stringify(snap));

  // Coyote rescue via dev hook, stepped on the game clock in
  // fixed increments: rAF polling misses the 52ms window when
  // a slow headless frame eats it whole.
  const coyote = await page.evaluate(() => window.__vergeSprite.coyoteRescue());
  check("coyote window tips instead of instant death",
    coyote.tipped, JSON.stringify(coyote));
  check("coyote rescue tap survives",
    coyote.phase === "playing", JSON.stringify(coyote));

  // Level complete unlocks the next level and persists.
  await page.evaluate(() => window.__vergeSprite.forceFinish());
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "complete",
    null, { timeout: 90000 });
  snap = await page.evaluate(() => window.__vergeSprite.snapshot());
  check("finishing level 1 unlocks level 2",
    snap.unlockedLevel === 2, JSON.stringify(snap));
  check("complete card visible",
    await page.locator("#completePanel").isVisible());
  check("complete distance is not 0m",
    snap.distanceMetres > 50, JSON.stringify(snap.distanceMetres));
  check("celebrate pose shown on complete",
    snap.riderPose === "celebrate", JSON.stringify(snap));
  check("score pill hidden on complete (no duplicate Best)",
    !(await page.locator("#scoreWrap").isVisible()));
  const share = await page.evaluate(
    () => window.__vergeSprite.sharePreview());
  check("share text and challenge url point at verge-sprite",
    !!share && share.url.startsWith(
      "https://ganeshks.com/games/verge-sprite/?")
      && share.text.includes(share.url)
      && !!share.cardDataUrl,
    JSON.stringify(share && { text: share.text, url: share.url }));
  check("complete dots filled to current level",
    await page.evaluate(() =>
      document.querySelectorAll("#levelDots .dot.is-filled").length === 1));
  await page.reload();
  await page.waitForFunction(() => window.__vergeSprite, null, { timeout: 90000 });
  snap = await page.evaluate(() => window.__vergeSprite.snapshot());
  check("unlock and best persist after reload",
    snap.unlockedLevel === 2 && snap.best > 0, JSON.stringify(snap));
  check("first-run hint seen persists", snap.seenHint === true);

  // Challenge link loads the identical seed, beat target and flag.
  await page.goto(
    `${base}/games/verge-sprite/?dev=1&l=37&s=TESTSEED&beat=412&d=23`);
  await page.waitForFunction(() => window.__vergeSprite, null, { timeout: 90000 });
  snap = await page.evaluate(() => window.__vergeSprite.snapshot());
  check("challenge link loads seed, level, beat and fall flag",
    snap.seed === "TESTSEED" && snap.level === 37
      && snap.beatScore === 412 && snap.fallTurnFlag === 23,
    JSON.stringify(snap));
  check("challenge line shows the target",
    (await page.locator("#challengeLine").textContent())
      .includes("Challenge")
    && (await page.locator("#bestLine").textContent()).includes("412"));

  // Daily mode from the ready screen.
  await page.goto(`${base}/games/verge-sprite/?dev=1`);
  await page.waitForFunction(() => window.__vergeSprite, null, { timeout: 90000 });
  await page.tap('[data-mode="daily"]', { force: true });
  snap = await page.evaluate(() => window.__vergeSprite.snapshot());
  check("daily mode loads a date seed",
    snap.mode === "daily" && snap.seed.startsWith("daily-"),
    JSON.stringify(snap));

  // Mascot thresholds via score injection (endless 100/200).
  await page.goto(`${base}/games/verge-sprite/?dev=1`);
  await page.waitForFunction(() => window.__vergeSprite, null, { timeout: 90000 });
  await page.tap('[data-mode="endless"]', { force: true });
  await page.tap("#stage", { position: { x: 195, y: 300 } });
  await page.evaluate(() => window.__vergeSprite.addScore(100));
  await page.waitForFunction(() =>
    document.body.dataset.riderState === "motivate");
  check("rider motivates at 100", true);
  await page.evaluate(() => window.__vergeSprite.addScore(101));
  await page.waitForFunction(() =>
    document.body.dataset.riderState === "celebrate");
  check("rider celebrates past 200",
    await page.locator("#mascotBubble").isVisible());

  // Perf kit gates: DPR caps exact at deviceScaleFactor 3,
  // balanced draw calls within the 100 budget, ?perf=1 HUD only
  // when asked for. Headless fps proves nothing; calls/DPR do.
  check("no perf HUD for players",
    await page.evaluate(() => !document.getElementById("perfHud")));
  const perfCtx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 3,
  });
  const perfPage = await perfCtx.newPage();
  perfPage.on("pageerror", (e) => errs.push(e.message));
  await perfPage.goto(`${base}/games/verge-sprite/?dev=1&perf=1`);
  await perfPage.waitForFunction(() => window.__vergeSprite,
    null, { timeout: 90000 });
  await perfPage.waitForFunction(
    () => document.body.dataset.renderer3d === "ready",
    null, { timeout: 90000 });
  // In-page dispatch: dsf3 SwiftShader frame time makes
  // Playwright's tap stability wait time out (known flake,
  // round-01 run 1); tap semantics are covered above.
  await perfPage.evaluate(() => {
    document.getElementById("stage").dispatchEvent(
      new PointerEvent("pointerdown",
        { clientX: 195, clientY: 300, bubbles: true }));
  });
  await perfPage.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "playing",
    null, { timeout: 90000 });
  await perfPage.waitForTimeout(1200);
  const initialPerf = await perfPage.evaluate(
    () => window.__vergeSprite.perf());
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
      (t) => window.__vergeSprite.setPerfTier(t), tier);
    await perfPage.waitForTimeout(700);
    const stats = await perfPage.evaluate(
      () => window.__vergeSprite.perf());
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
  autoPage.on("pageerror", (e) => errs.push(e.message));
  await page.close();
  await autoPage.bringToFront();
  await autoPage.goto(`${base}/games/verge-sprite/?dev=1&auto=1&s=auto-1`);
  await autoPage.waitForFunction(() => window.__vergeSprite,
    null, { timeout: 90000 });
  await autoPage.waitForFunction(
    () => window.__vergeSprite.snapshot().turns >= 2,
    null, { timeout: 90000 });
  snap = await autoPage.evaluate(() => window.__vergeSprite.snapshot());
  check("autoplay bot turns and survives corners",
    snap.phase === "playing" && snap.turns >= 2,
    JSON.stringify(snap));
  check("autoplay does not touch save or best",
    snap.gamesPlayed === 0 && snap.best === 0,
    JSON.stringify(snap));
  // Anchored camera (v27): hero contact patch locked on screen
  // through turns, no yaw/lateral screen shift.
  const camA = await autoPage.evaluate(() => window.__vergeSprite.camera());
  await autoPage.waitForTimeout(1500);
  const camB = await autoPage.evaluate(() => window.__vergeSprite.camera());
  check("hero anchored on screen, camera does not shift",
    camA && camB
      && Math.abs(camA.heroXPct - 50) < 0.5
      && Math.abs(camB.heroXPct - camA.heroXPct) < 0.5
      && Math.abs(camB.heroYPct - camA.heroYPct) < 0.5
      && camB.camYawDeg === 0 && camB.camLateral === 0,
    JSON.stringify({ camA, camB }));
  // vs5 contact anchoring: visible tyre patch on the road
  // centreline (dx ~0px) in straight play on BOTH headings.
  // Legacy centre-pivot placement read about -26px on heading
  // u and +26px on heading v at 390px wide.
  const contactSamples = await autoPage.evaluate(async () => {
    const rows = { u: [], v: [] };
    const deadline = performance.now() + 60000;
    while (performance.now() < deadline
      && (rows.u.length < 20 || rows.v.length < 20)) {
      const turn = window.__vergeSprite.turn();
      const snap = window.__vergeSprite.snapshot();
      if (turn && turn.contact && turn.turnT >= 1
        && snap.phase === "playing"
        && turn.contact.pose === "ride"
        && rows[turn.contact.heading].length < 60) {
        rows[turn.contact.heading].push(turn.contact);
      }
      await new Promise((r) => requestAnimationFrame(r));
    }
    const stats = {};
    for (const heading of ["u", "v"]) {
      const dx = rows[heading].map((r) => Math.abs(r.dxPx))
        .sort((a, b) => a - b);
      stats[heading] = {
        count: dx.length,
        p90DxPx: dx.length
          ? dx[Math.floor(dx.length * 0.9)] : null,
        maxDxPx: dx.length ? dx[dx.length - 1] : null,
        contactXPct: rows[heading][0]?.contactXPct ?? null,
        contactYPct: rows[heading][0]?.contactYPct ?? null,
      };
    }
    return stats;
  });
  check("tyre patch on centreline both headings (vs5)",
    contactSamples.u.count >= 20 && contactSamples.v.count >= 20
      && contactSamples.u.p90DxPx < 2
      && contactSamples.v.p90DxPx < 2
      && Math.abs(contactSamples.u.contactXPct - 50) < 0.5
      && Math.abs(contactSamples.v.contactXPct - 50) < 0.5,
    JSON.stringify(contactSamples));
  await autoPage.evaluate(() => window.__vergeSprite.forceFall());
  await autoPage.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "gameover",
    null, { timeout: 90000 });
  await autoPage.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "playing"
      && window.__vergeSprite.snapshot().turns === 0,
    null, { timeout: 90000 });
  await autoPage.waitForTimeout(600);
  snap = await autoPage.evaluate(() => window.__vergeSprite.snapshot());
  check("autoplay ride again restarts heading u, ride pose",
    snap.heading === "u" && snap.riderPose === "ride"
      && snap.riderTexturePose === "ride",
    JSON.stringify(snap));
  await autoCtx.close();

  // Desktop letterbox (v34, Ganesh wide screenshot): play
  // column capped at 3:4 centred, hero anchor on screen.
  const deskCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const deskPage = await deskCtx.newPage();
  deskPage.on("pageerror", (e) => errs.push(e.message));
  await deskPage.goto(`${base}/games/verge-sprite/?dev=1&auto=1&s=auto-1`);
  await deskPage.waitForFunction(() => window.__vergeSprite,
    null, { timeout: 90000 });
  await deskPage.waitForFunction(
    () => window.__vergeSprite.snapshot().turns >= 1,
    null, { timeout: 90000 });
  const desk = await deskPage.evaluate(() => {
    const app = document.getElementById("app")
      .getBoundingClientRect();
    return {
      appWidth: app.width, appLeft: app.left,
      cam: window.__vergeSprite.camera(),
    };
  });
  check("desktop letterbox column 3:4 centred",
    Math.abs(desk.appWidth - 675) < 2
      && Math.abs(desk.appLeft - (1440 - 675) / 2) < 2,
    JSON.stringify(desk));
  check("desktop hero anchor y ~64 like mobile",
    desk.cam && Math.abs(desk.cam.heroXPct - 50) < 1
      && Math.abs(desk.cam.heroYPct - 64) < 1.5,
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
