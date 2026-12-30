// VERGE Sprite screenshots for the reviewer loop, round 05:
// sprite position fix (Ganesh: "The position looks incorrect
// for sprite"): tyre-patch contact vs road centreline logged
// in px on every capture (turn.contact), explicit playing
// shots on both headings, autoplay both-heading shots with a
// contact sampler. Round 04:
// glyph discs capped at the road edge (lantern/wind recapture
// with glyph screen geometry logged), thinner skid tyre mark,
// single-silhouette cross-fade sampler, perfect/graze streak
// points visible, smaller gems, distinct celebrate, ready
// arrows unclipped, diagonal wind gusts. Round 03 set:
// ready/playing, LIVE-MOTION turn sequence with timestamps +
// in-page rAF sampler (cross-fade timing proof, not frozen),
// lean + skid 3-frame turn arcs on both headings (dev
// freezeTurnArc), perfect/graze with nonzero score, paused
// (floater dedupe recapture), falling, game over, complete,
// share card + challenge landing, level 37/85/100 plus
// lantern/wind modifier tells, desktop.
// Usage: node tests/screenshots.cjs <outDir> <prefix>
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const repoRoot = path.join(__dirname, "..", "..", "..");
const outDir = process.argv[2] || "/tmp/verge-sprite-shots";
const prefix = process.argv[3] || "vs5";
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
    deviceScaleFactor: 1, // vs3: dsf2 SwiftShader shots took >10s each; 390x844 CSS px is the judged size
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(90000);
  const shot = async (name) => {
    await page.screenshot({ path: path.join(outDir, name) });
    console.log(name);
  };
  const gotoReady = async (query = "?dev=1") => {
    await page.goto(`${base}/games/verge-sprite/${query}`);
    await page.waitForFunction(() => window.__vergeSprite, null, { timeout: 90000 });
    await page.waitForFunction(
      () => document.body.dataset.renderer3d === "ready",
      null, { timeout: 90000 }).catch(() => undefined);
    await page.waitForTimeout(450);
    // Pin balanced: headless SwiftShader governor would step
    // to fast and hide the look the reviewer must judge.
    await page.evaluate(
      () => window.__vergeSprite.setPerfTier("balanced"));
    await page.waitForTimeout(250);
  };
  const logState = async (label) => {
    const state = await page.evaluate(() => ({
      snap: window.__vergeSprite.snapshot(),
      cam: window.__vergeSprite.camera(),
      turn: window.__vergeSprite.turn(),
    }));
    console.log(label, JSON.stringify({
      phase: state.snap.phase, heading: state.snap.heading,
      pose: state.snap.riderPose, speed: state.snap.speed,
      score: state.snap.score,
      bonusPoints: state.snap.bonusPoints,
      perfectStreak: state.snap.perfectStreak,
      segmentIndex: state.snap.segmentIndex,
      distance: state.snap.distanceMetres,
      cam: state.cam, turn: state.turn,
      contact: state.turn && state.turn.contact,
    }));
  };
  // One turn arc, frozen at three points of the real
  // cross-fade. Ball stays on the road at the corner.
  const turnArc = async (name, offset) => {
    await page.evaluate((off) => {
      window.__vergeSprite.placeAtCorner(off);
      window.__vergeSprite.tap();
      window.__vergeSprite.freezeTurnArc(0);
    }, offset);
    await page.waitForTimeout(300);
    await shot(`${prefix}-${name}-1-390.png`);
    await page.evaluate(() => window.__vergeSprite.freezeTurnArc(0.5));
    await page.waitForTimeout(300);
    await logState(name + "-mid");
    await shot(`${prefix}-${name}-2-390.png`);
    await page.evaluate(() => window.__vergeSprite.freezeTurnArc(1));
    await page.waitForTimeout(300);
    await shot(`${prefix}-${name}-3-390.png`);
    await page.evaluate(() => window.__vergeSprite.resumeTurnArc());
    await page.waitForTimeout(900);
    // Hero clear of the corner: skid arc mark revealed.
    await shot(`${prefix}-${name}-after-390.png`);
  };

  await gotoReady();
  await shot(`${prefix}-ready-390.png`);
  await page.tap("#stage", { position: { x: 195, y: 300 }, force: true });
  await page.waitForTimeout(1500);
  await logState("playing-u");
  await shot(`${prefix}-playing-390.png`);

  // LIVE-MOTION turn evidence (round-03 P0): no freeze. Place
  // at the corner, install an rAF sampler recording turn-arc
  // state every frame, tap for real, and screenshot the live
  // cross-fade at logged wall-clock timestamps.
  await page.evaluate(() => {
    window.__vergeSprite.placeAtCorner(-0.02);
    window.__motionSamples = [];
    const t0 = performance.now();
    const sample = () => {
      const turn = window.__vergeSprite.turn();
      const snap = window.__vergeSprite.snapshot();
      window.__motionSamples.push({
        tMs: Math.round(performance.now() - t0),
        heading: snap.heading, score: snap.score,
        turnT: turn && +turn.turnT.toFixed(3),
        bankDeg: turn && +turn.bankDeg.toFixed(1),
        turnOpacity: turn && +turn.turnOpacity.toFixed(2),
        rideOpacity: turn && +turn.rideOpacity.toFixed(2),
      });
      if (performance.now() - t0 < 900) {
        requestAnimationFrame(sample);
      }
    };
    requestAnimationFrame(sample);
  });
  await page.evaluate(() => window.__vergeSprite.tap());
  await page.waitForTimeout(1100);
  const motionSamples = await page.evaluate(
    () => window.__motionSamples);
  console.log("motion-samples", JSON.stringify(motionSamples));
  await shot(`${prefix}-motion-after-390.png`);
  await logState("after-motion");
  // Explicit straight-play shot on heading v (motion turn
  // landed there); playing-390 above is heading u. Contact
  // dx must read ~0px in both log lines (vs5).
  await page.waitForTimeout(700);
  await logState("playing-v");
  await shot(`${prefix}-playing-v-390.png`);

  // Motion turn landed on heading v, so the first frozen arc
  // turns to u, the second back to v.
  await turnArc("lean-u", -0.02);
  await page.waitForTimeout(500);
  await shot(`${prefix}-playing-turned-390.png`);
  await turnArc("lean-v", -0.02);

  // Skid arcs at L100: edge-tier turn at speed >= 3.45.
  // Place+tap+freeze atomically before the first corner, so
  // slow headless frames cannot fall first (round-03 fix).
  await gotoReady("?dev=1&l=100&s=level-100");
  await page.tap("#stage", { position: { x: 195, y: 300 }, force: true });
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().speed >= 3.5,
    null, { timeout: 60000 }).catch(() => undefined);
  await turnArc("skid-v", 0.45);
  await turnArc("skid-u", 0.45);

  // Perfect label at the rider.
  await gotoReady();
  await page.tap("#stage", { position: { x: 195, y: 300 }, force: true });
  // Ride long enough that the score pill is nonzero when the
  // Perfect label lands (round-02 P1: label at score 0).
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().score >= 2,
    null, { timeout: 90000 }).catch(() => undefined);
  console.log("perfect-score-before", JSON.stringify(
    await page.evaluate(
      () => window.__vergeSprite.snapshot().score)));
  // Two consecutive Perfects: second floater must read
  // "Perfect x2 +1" (round-03 P2 streak points visible).
  await page.evaluate(() => {
    window.__vergeSprite.placeAtCorner(-0.02);
    window.__vergeSprite.tap();
  });
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    window.__vergeSprite.placeAtCorner(-0.02);
    window.__vergeSprite.tap();
  });
  await page.waitForTimeout(160);
  await logState("perfect");
  await shot(`${prefix}-perfect-390.png`);
  await page.waitForTimeout(1200);
  console.log("perfect-score-after", JSON.stringify(
    await page.evaluate(
      () => window.__vergeSprite.snapshot().score)));

  // Graze label riding the edge band.
  await gotoReady();
  await page.tap("#stage", { position: { x: 195, y: 300 }, force: true });
  // Edge lane from the start of the long first segment, so a
  // full paid graze second lands before the first corner.
  await page.evaluate(() => window.__vergeSprite.setLane(0.7));
  // Wait for the paid graze second: floater "Graze +1".
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().bonusPoints >= 1,
    null, { timeout: 90000 }).catch(() => undefined);
  await page.waitForTimeout(120);
  await logState("graze");
  await shot(`${prefix}-graze-390.png`);

  await page.keyboard.press("KeyP");
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "paused");
  await page.waitForTimeout(300);
  await logState("paused");
  await shot(`${prefix}-paused-390.png`);
  await page.tap("#resumeButton", { force: true });
  await page.waitForTimeout(250);

  // Natural corner fall: road stays in frame.
  await page.evaluate(() => window.__vergeSprite.placeAtCorner(1.15));
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "falling",
    null, { timeout: 25000 }).catch(() => undefined);
  await page.waitForTimeout(250);
  await logState("falling");
  await shot(`${prefix}-falling-390.png`);
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "gameover");
  await page.waitForTimeout(1800);
  await logState("gameover");
  await shot(`${prefix}-gameover-390.png`);

  // Late tap at a corner, fall off (past half + grace).
  await gotoReady();
  await page.tap("#stage", { position: { x: 195, y: 300 }, force: true });
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    window.__vergeSprite.placeAtCorner(1.15);
    window.__vergeSprite.tap();
  });
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "gameover",
    null, { timeout: 25000 }).catch(() => undefined);
  await page.waitForTimeout(1800);
  await shot(`${prefix}-late-turn-gameover-390.png`);

  // Complete: celebrate pose + gate grounded + distance.
  await gotoReady();
  await page.tap("#stage", { position: { x: 195, y: 300 }, force: true });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    window.__vergeSprite.addScore(5);
    window.__vergeSprite.forceFinish();
  });
  await page.waitForFunction(
    () => window.__vergeSprite.snapshot().phase === "complete");
  await page.waitForTimeout(1800);
  await logState("complete");
  await shot(`${prefix}-complete-390.png`);

  // Share card + text, and the challenge landing it sends.
  const share = await page.evaluate(
    () => window.__vergeSprite.sharePreview());
  console.log("share", JSON.stringify(
    share && { text: share.text, url: share.url }));
  if (share && share.cardDataUrl) {
    const cardPage = await ctx.newPage();
    await cardPage.setViewportSize({ width: 1200, height: 630 });
    await cardPage.goto(share.cardDataUrl);
    await cardPage.waitForTimeout(300);
    await cardPage.screenshot(
      { path: path.join(outDir, `${prefix}-share-card.png`) });
    console.log(`${prefix}-share-card.png`);
    await cardPage.close();
    const params = new URL(share.url).search;
    await gotoReady(`?dev=1&${params.slice(1)}`);
    await shot(`${prefix}-challenge-landing-390.png`);
  }

  for (const level of [37, 85, 100]) {
    await gotoReady(`?dev=1&l=${level}&s=level-${level}`);
    await shot(`${prefix}-level${level}-ready-390.png`);
    await page.tap("#stage", { position: { x: 195, y: 300 }, force: true });
    await page.waitForTimeout(900);
    await shot(`${prefix}-level${level}-playing-390.png`);
  }

  // Modifier tells at L100 (round-02 P1): lantern segment 8,
  // wind segment 10 on the level-100 seed. Shots approaching
  // and inside each, glyph + marks visible before they bite.
  await gotoReady("?dev=1&l=100&s=level-100");
  await page.tap("#stage", { position: { x: 195, y: 300 }, force: true });
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__vergeSprite.placeAtSegment(7, 0.4));
  await page.waitForTimeout(250);
  await logState("lantern-ahead");
  await shot(`${prefix}-lantern-ahead-390.png`);
  await page.evaluate(() => window.__vergeSprite.placeAtSegment(8, 0.4));
  await page.waitForTimeout(650);
  await logState("lantern-inside");
  await shot(`${prefix}-lantern-inside-390.png`);
  await page.evaluate(() => window.__vergeSprite.placeAtSegment(9, 0.4));
  await page.waitForTimeout(250);
  await logState("wind-ahead");
  await shot(`${prefix}-wind-ahead-390.png`);
  await page.evaluate(() => window.__vergeSprite.placeAtSegment(10, 0.4));
  await page.waitForTimeout(350);
  await logState("wind-inside");
  await shot(`${prefix}-wind-inside-390.png`);

  // Autoplay both headings (vs5): bot plays unattended; sample
  // tyre-patch dx in straight play per heading and shoot one
  // frame per heading with the contact log beside it.
  await gotoReady("?dev=1&auto=1&s=auto-1");
  const autoShots = {};
  for (let i = 0; i < 240
    && !(autoShots.u && autoShots.v); i += 1) {
    const state = await page.evaluate(() => ({
      snap: window.__vergeSprite.snapshot(),
      turn: window.__vergeSprite.turn(),
    }));
    const heading = state.snap.heading;
    if (state.snap.phase === "playing"
      && state.turn && state.turn.turnT >= 1
      && state.turn.contact.pose === "ride"
      && !autoShots[heading]) {
      autoShots[heading] = state.turn.contact;
      console.log(`autoplay-${heading}`,
        JSON.stringify(state.turn.contact));
      await shot(`${prefix}-autoplay-${heading}-390.png`);
    }
    await page.waitForTimeout(250);
  }
  console.log("autoplay-contact", JSON.stringify(autoShots));

  const desktop = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const deskPage = await desktop.newPage();
  deskPage.setDefaultTimeout(90000);
  await deskPage.goto(`${base}/games/verge-sprite/?dev=1`);
  await deskPage.waitForFunction(() => window.__vergeSprite, null, { timeout: 90000 });
  await deskPage.waitForFunction(
    () => document.body.dataset.renderer3d === "ready",
    null, { timeout: 90000 }).catch(() => undefined);
  await deskPage.waitForTimeout(600);
  await deskPage.screenshot({
    path: path.join(outDir, `${prefix}-ready-desktop.png`) });
  console.log(`${prefix}-ready-desktop.png`);
  await deskPage.mouse.click(640, 300);
  await deskPage.waitForTimeout(1700);
  console.log("desktop-cam", JSON.stringify(await deskPage.evaluate(
    () => window.__vergeSprite.camera())));
  await deskPage.screenshot({
    path: path.join(outDir, `${prefix}-playing-desktop.png`) });
  console.log(`${prefix}-playing-desktop.png`);

  await browser.close();
  server.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
