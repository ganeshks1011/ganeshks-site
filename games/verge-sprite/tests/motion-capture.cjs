// VERGE Sprite live-motion evidence (round 04 P1 ghost): record a
// real turn on video (no freezeTurnArc), extract frames with
// ffmpeg, and log the in-page rAF sampler so cross-fade timing
// is proven by timestamps, not frozen dev state.
// Usage: node tests/motion-capture.cjs <outDir> <prefix>
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const { execFileSync } = require("child_process");
const repoRoot = path.join(__dirname, "..", "..", "..");
const outDir = process.argv[2] || "/tmp/verge-sprite-motion";
const prefix = process.argv[3] || "vs4";
fs.mkdirSync(outDir, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript",
  ".css": "text/css", ".webp": "image/webp", ".png": "image/png" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(repoRoot, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200, {
      "Content-Type": types[path.extname(p)]
        || "application/octet-stream" }); res.end(d); }
  });
});
(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  const videoDir = fs.mkdtempSync("/tmp/vs-motion-video-");
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true,
    recordVideo: { dir: videoDir, size: { width: 390, height: 844 } },
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(90000);
  await page.goto(`${base}/games/verge-sprite/?dev=1`);
  await page.waitForFunction(() => window.__vergeSprite,
    null, { timeout: 90000 });
  await page.waitForFunction(
    () => document.body.dataset.renderer3d === "ready",
    null, { timeout: 90000 }).catch(() => undefined);
  await page.evaluate(
    () => window.__vergeSprite.setPerfTier("balanced"));
  await page.tap("#stage", { position: { x: 195, y: 300 }, force: true });
  await page.waitForTimeout(1600);
  // Two live turns: to v, then back to u. Sampler records the
  // real cross-fade state every animation frame.
  for (const label of ["v", "u"]) {
    await page.evaluate(() => {
      window.__vergeSprite.placeAtCorner(-0.02);
      window.__motionSamples = [];
      const t0 = performance.now();
      const sample = () => {
        const turn = window.__vergeSprite.turn();
        const snap = window.__vergeSprite.snapshot();
        window.__motionSamples.push({
          tMs: Math.round(performance.now() - t0),
          heading: snap.heading,
          turnT: turn && +turn.turnT.toFixed(3),
          bankDeg: turn && +turn.bankDeg.toFixed(1),
          turnOpacity: turn && +turn.turnOpacity.toFixed(2),
          rideOpacity: turn && +turn.rideOpacity.toFixed(2),
        });
        if (performance.now() - t0 < 1000) {
          requestAnimationFrame(sample);
        }
      };
      requestAnimationFrame(sample);
    });
    console.log(`motion-${label} tap at video t approx`,
      Date.now());
    await page.evaluate(() => window.__vergeSprite.tap());
    await page.waitForTimeout(1300);
    const samples = await page.evaluate(
      () => window.__motionSamples);
    console.log(`motion-${label}-samples`,
      JSON.stringify(samples));
    fs.writeFileSync(
      path.join(outDir, `${prefix}-motion-${label}-samples.json`),
      JSON.stringify(samples, null, 1));
  }
  await page.waitForTimeout(400);
  const video = page.video();
  await ctx.close();
  const videoPath = await video.path();
  const dest = path.join(outDir, `${prefix}-motion-turns.webm`);
  fs.copyFileSync(videoPath, dest);
  console.log("video", dest, fs.statSync(dest).size);
  // Extract frames at 8fps for the contact sheet / gif.
  const framesDir = fs.mkdtempSync("/tmp/vs-motion-frames-");
  execFileSync("ffmpeg", ["-y", "-i", dest,
    "-vf", "fps=8,scale=260:-1",
    path.join(framesDir, "f%03d.png")], { stdio: "pipe" });
  const frames = fs.readdirSync(framesDir).sort();
  console.log("frames", frames.length, framesDir);
  fs.writeFileSync(path.join(outDir, ".motion-frames-dir"),
    framesDir);
  await browser.close();
  server.close();
})().catch((error) => { console.error(error); process.exit(1); });
