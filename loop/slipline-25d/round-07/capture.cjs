// Slipline 2.5D round-07 evidence capture: headless Chromium, local
// static server, staged real-street frames (sim paused, camera snapped
// heading-forward), intro pins, draw-ms perf. OUT_DIR env selects dir.
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const repoRoot = path.join(__dirname, "..", "..", "..");
const out = process.env.OUT_DIR || path.join(__dirname, "evidence");
fs.mkdirSync(out, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(repoRoot, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); }
  });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function stage(page, opts) {
  return page.evaluate((o) => {
    // teleport player onto an edge whose name matches, near target xy
    let best = null;
    EDGES.forEach(e => {
      if (o.street && !(e.name || "").includes(o.street)) return;
      const a = NODES[e.a], b = NODES[e.b];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const d = Math.hypot(mx - o.x, my - o.y);
      if (!best || d < best.d) best = { e, d };
    });
    const e = best.e, p = G.player;
    let flip = o.flip;
    if (o.heading !== undefined) {
      const a = NODES[e.a], b = NODES[e.b];
      const hAB = Math.atan2(b.y - a.y, b.x - a.x);
      flip = Math.cos(hAB - o.heading) < 0;
    }
    p.from = flip ? e.b : e.a; p.to = flip ? e.a : e.b; p.edge = e.i !== undefined ? e.i : EDGES.indexOf(e);
    p.dist = Math.min(e.len * 0.55, e.len - 5);
    if (o.at) { const a2 = NODES[p.from], b2 = NODES[p.to];
      const dx2 = b2.x - a2.x, dy2 = b2.y - a2.y;
      p.dist = Math.max(4, Math.min(e.len - 4,
        ((o.at[0] - a2.x) * dx2 + (o.at[1] - a2.y) * dy2) / (e.len || 1))); }
    p.speed = 18;
    entityPos(p);
    p.visHeading = p.heading; p.slip = 0;
    cam.x = p.x; cam.y = p.y; camPhi = p.heading - Math.PI / 2;
    camZoom = 1; camOffX = 0; camOffY = 0;
    if (typeof introZoom !== "undefined") introZoom = null;
    document.body.classList.remove("intro-zoom", "intro-landing");
    const si = document.getElementById("swipeIntro"); if (si) si.classList.remove("on");
    const toast = document.getElementById("toast"); if (toast) toast.classList.remove("on");
    const ic = document.getElementById("introCard"); if (ic) ic.classList.remove("on");
    G.phase = "paused";
    updateHUD(); for (let i = 0; i < 6; i++) draw(); // settle composites like real play
    return { street: e.name, x: Math.round(p.x), y: Math.round(p.y), heading: +p.heading.toFixed(2) };
  }, opts);
}
async function perf(page, label) {
  const r = await page.evaluate(() => {
    const times = [];
    for (let i = 0; i < 50; i++) {
      const t0 = performance.now(); draw(); times.push(performance.now() - t0);
    }
    times.sort((a, b) => a - b);
    return { median: +times[25].toFixed(2), p90: +times[45].toFixed(2), min: +times[0].toFixed(2) };
  });
  console.log("perf", label, JSON.stringify(r));
  return r;
}

(async () => {
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-gpu",
    "--disable-dev-shm-usage", "--js-flags=--max-old-space-size=1024"],
    env: { ...process.env, TMPDIR: process.env.TMPDIR || "/tmp" } });
  const errs = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  // rAF stubbed + stepped manually (round-05 method): swiftshader
  // full-rate draw starves screenshot presentation otherwise.
  await ctx.addInitScript(() => { window.__rafCb = null; window.requestAnimationFrame = cb => { window.__rafCb = cb; return 1; }; });
  const page = await ctx.newPage();
  page.on("pageerror", e => errs.push(e.message));
  await page.goto(`${base}/games/slipline/`);
  await page.waitForFunction(() => window.__SLIPLINE__, null, { timeout: 60000 });
  await sleep(3500); // menu pre-warm bakes
  await page.evaluate(() => { draw(); });
  await page.screenshot({ timeout: 120000, path: path.join(out, "menu-390.png") });

  // Intro pins: start Seattle L1, pin introZoom clock at fractions.
  await page.evaluate(() => { startLevel(1); if (window.__rafCb) window.__rafCb(performance.now()); });
  await sleep(300);
  const introPerf = {};
  let introPrev = 0;
  for (const [name, frac] of [["intro-0s", 0.0], ["intro-1.5s", 0.3], ["intro-3s", 0.6], ["intro-4s", 0.8], ["intro-4.5s", 0.9], ["intro-5s", 0.999]]) {
    const ok = await page.evaluate(([from, f]) => {
      if (!introZoom) return false;
      // step through the dive in ~0.1s increments drawing each, as a
      // real 60fps dive would: detail rebakes spread over frames.
      for (let q = from; q <= f; q += 0.02) {
        introZoom.t0 = performance.now() - q * introZoom.dur;
        stepIntroZoom(performance.now()); draw();
      }
      introZoom.t0 = performance.now() - f * introZoom.dur;
      stepIntroZoom(performance.now()); draw();
      return { sc: +viewScale().toFixed(3), camPhi: +camPhi.toFixed(2) };
    }, [introPrev, frac]);
    introPrev = frac;
    console.log(name, JSON.stringify(ok));
    if (frac === 0.6) introPerf.mid = await perf(page, "intro-mid");
    await page.screenshot({ timeout: 120000, path: path.join(out, name + "-390.png") });
  }
  // land the intro, then stage downtown clear frame
  await page.evaluate(() => {
    if (introZoom) { introZoom.t0 = performance.now() - introZoom.dur - 10; stepIntroZoom(performance.now()); }
    G.phase = "paused"; draw();
  });
  console.log("downtown", JSON.stringify(await stage(page, { street: "5th Avenue", x: 85, y: 164 })));
  await page.screenshot({ timeout: 120000, path: path.join(out, "gameplay-downtown-390.png") });
  const perfDowntown = await perf(page, "downtown-clear");

  // waterfront: Alaskan Way near wheel/market
  console.log("waterfront", JSON.stringify(await stage(page, { street: "1st Avenue", x: -334, y: 91, heading: 2.19 })));
  await page.screenshot({ timeout: 120000, path: path.join(out, "gameplay-waterfront-390.png") });

  console.log("wheel", JSON.stringify(await stage(page, { street: "University Street", x: -281, y: 49, heading: -2.47, at: [-281, 49] })));
  await page.screenshot({ timeout: 120000, path: path.join(out, "gameplay-wheel-390.png") });
  // Needle is 643m from the nearest playable road (Seattle Center,
  // true position): gameplay frame is the northernmost street with
  // the sightline form-icon; landmark frame parks at gameplay zoom.
  console.log("needle-road", JSON.stringify(await stage(page, { street: "Pike Street", x: -309, y: 335, heading: Math.PI })));
  await page.evaluate(() => { G.phase = "playing"; draw(); });
  await page.screenshot({ timeout: 120000, path: path.join(out, "gameplay-needle-390.png") });
  await page.evaluate(() => { cam.x = SEA.needle.x; cam.y = SEA.needle.y; camPhi = 0; camZoom = 0.2; camOffX = 0; camOffY = 0; G.phase = "paused"; draw(); draw(); });
  await page.screenshot({ timeout: 120000, path: path.join(out, "landmark-needle-390.png") });

  console.log("tower", JSON.stringify(await stage(page, { x: -51, y: 283 })));
  await page.screenshot({ timeout: 120000, path: path.join(out, "gameplay-tower-390.png") });
  // wheel landmark: camera parked at gameplay zoom over the Great Wheel
  await page.evaluate(() => { cam.x = SEA.wheel.x; cam.y = SEA.wheel.y; camPhi = 0; camZoom = 1; camOffX = 0; camOffY = 0; G.phase = "paused"; draw(); draw(); });
  await page.screenshot({ timeout: 120000, path: path.join(out, "landmark-wheel-390.png") });

  // chase: L3, downtown, forced seen tail
  await page.evaluate(() => { startLevel(3); if (introZoom) { introZoom.t0 = performance.now() - 6000; stepIntroZoom(performance.now()); } });
  await sleep(200);
  console.log("chase-stage", JSON.stringify(await stage(page, { street: "4th Avenue", x: 40, y: -40 })));
  await page.evaluate(() => { G.phase = "playing"; forceScenario("seen"); G.busted = 0.32; document.getElementById("introCard").classList.remove("on"); updateHUD(); draw(); });
  await page.screenshot({ timeout: 120000, path: path.join(out, "gameplay-chase-390.png") });
  const perfChase = await perf(page, "chase-seen");

  // unseen cone frame
  await page.evaluate(() => { G.phase = "playing"; forceScenario("beingseen"); updateHUD(); draw(); });
  await page.screenshot({ timeout: 120000, path: path.join(out, "gameplay-unseen-cone-390.png") });

  // other cities: generic extrusion (NYC tall, Chennai low/fallback)
  const cityPerf = {};
  for (const [id, name] of [["nyc-midtown", "nyc"], ["chennai-anna-salai", "chennai"], ["tokyo-ginza", "tokyo"]]) {
    await page.evaluate((mid) => { loadMapById(mid); startLevel(1); if (typeof introZoom !== "undefined" && introZoom) { introZoom.t0 = performance.now() - 6000; stepIntroZoom(performance.now()); } }, id);
    await sleep(2500); // detail bake for the city
    console.log(name, JSON.stringify(await stage(page, { x: 0, y: 0 })));
    await page.screenshot({ timeout: 120000, path: path.join(out, `gameplay-${name}-390.png`) });
    cityPerf[name] = await perf(page, name);
  }

  // back to Seattle, desktop chase
  await page.evaluate(() => { loadMapById("seattle-downtown"); startLevel(3); if (introZoom) { introZoom.t0 = performance.now() - 6000; stepIntroZoom(performance.now()); } });
  await sleep(2500);
  const dctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await dctx.addInitScript(() => { window.__rafCb = null; window.requestAnimationFrame = cb => { window.__rafCb = cb; return 1; }; });
  const dpage = await dctx.newPage();
  dpage.on("pageerror", e => errs.push("desktop:" + e.message));
  await dpage.goto(`${base}/games/slipline/`);
  await dpage.waitForFunction(() => window.__SLIPLINE__, null, { timeout: 60000 });
  await sleep(3500);
  await dpage.evaluate(() => { startLevel(3); if (window.__rafCb) window.__rafCb(performance.now()); if (introZoom) { introZoom.t0 = performance.now() - 6000; stepIntroZoom(performance.now()); } });
  await sleep(200);
  console.log("desktop", JSON.stringify(await stage(dpage, { street: "4th Avenue", x: 40, y: -40 })));
  await dpage.evaluate(() => { G.phase = "playing"; forceScenario("seen"); G.busted = 0.32; document.getElementById("introCard").classList.remove("on"); updateHUD(); draw(); });
  await dpage.screenshot({ timeout: 120000, path: path.join(out, "gameplay-chase-desktop.png") });
  const perfDesktop = await perf(dpage, "desktop-chase");

  // turning perf: heading sweeps like a junction turn (composites rotate)
  const turning = await page.evaluate(() => {
    const phi0 = camPhi; draw(); draw(); draw();
    const times = [];
    for (let i = 0; i < 40; i++) {
      camPhi = phi0 + i * 0.028;
      const t0 = performance.now(); draw(); times.push(performance.now() - t0);
    }
    camPhi = phi0 + 20 * 0.028; draw();
    const sorted = times.slice().sort((a, b) => a - b);
    return { median: +sorted[20].toFixed(2), p90: +sorted[36].toFixed(2), max: +sorted[39].toFixed(2) };
  });
  console.log("turning", JSON.stringify(turning));
  await page.screenshot({ timeout: 120000, path: path.join(out, "gameplay-turning-390.png") });
  await page.evaluate(() => { camPhi = G.player.heading - Math.PI / 2; draw(); });
  // R7 P1-4: 3-frame mid-turn sequence IN MOTION (not staged): stage
  // on a street, queue a left swipe, step the real frame loop
  // (sim+feel+camera) in 33ms increments, screenshot through the arc.
  console.log("turn-seq-stage", JSON.stringify(await stage(page, { street: "4th Avenue", x: 40, y: -40 })));
  const turnSetup = await page.evaluate(() => {
    G.phase = "playing"; G.police.forEach(pol => { pol.x = -9000; pol.y = -9000; });
    document.getElementById("introCard").classList.remove("on");
    const p = G.player;
    p.speed = 20; p.visHeading = p.heading;
    queueSwipe("left");
    window.__turnT = performance.now(); lastT = window.__turnT;
    window.__turnH0 = p.heading; window.__turnEdge = p.edge;
    return { heading: +p.heading.toFixed(2), street: EDGES[p.edge].name, queue: G.queueIntent };
  });
  console.log("turn-seq", JSON.stringify(turnSetup));
  let turnShot = 0;
  for (let i = 0; i < 220 && turnShot < 3; i++) {
    const st = await page.evaluate(() => {
      window.__turnT += 33; frame(window.__turnT);
      const p = G.player;
      return { dh: +Math.abs(angDiff(p.visHeading, window.__turnH0)).toFixed(3),
        slip: +(p.slip || 0).toFixed(3), arc: +Math.hypot(feel.arcX, feel.arcY).toFixed(2),
        street: EDGES[p.edge].name, speed: +p.speed.toFixed(1),
        x: Math.round(p.x), y: Math.round(p.y), phase: G.phase };
    });
    console.log("turn-step", i, JSON.stringify(st));
    const marks = [0.3, 0.7, 1.1]; // visual-heading arc
    if (turnShot < 3 && st.dh >= marks[turnShot]) {
      turnShot++;
      await page.screenshot({ timeout: 120000, path: path.join(out, `gameplay-turning-seq${turnShot}-390.png`) });
    }
  }
  console.log("turn-seq-shots", turnShot);
  // iPhone proxy: 4x CPU throttle, settled + turning draw medians.
  // NOT a device fps number; a labelled proxy until Ganesh's phone.
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const proxySettled = await perf(page, "proxy4x-settled");
  const proxyTurning = await page.evaluate(() => {
    const phi0 = camPhi; const times = [];
    for (let i = 0; i < 24; i++) {
      camPhi = phi0 + i * 0.028;
      const t0 = performance.now(); draw(); times.push(performance.now() - t0);
    }
    camPhi = phi0; draw();
    times.sort((a, b) => a - b);
    return { median: +times[12].toFixed(2), p90: +times[21].toFixed(2) };
  });
  console.log("proxy4x-turning", JSON.stringify(proxyTurning));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });

  // bake + extrude stats (Seattle)
  console.log("ab-stage", JSON.stringify(await stage(page, { street: "4th Avenue", x: 40, y: -40 })));
  await page.evaluate(() => { G.phase = "playing"; forceScenario("seen"); G.busted = 0.32; updateHUD(); draw(); });
  // interleaved A/B on the chase frame: extrusion on vs off, same session
  const ab = await page.evaluate(() => {
    const batches = { on: [], off: [] };
    for (let round = 0; round < 4; round++) {
      for (const mode of ["on", "off"]) {
        EXTRUDE.off = mode === "off";
        draw(); // warm / settle cache state for this mode
        const t0 = performance.now();
        for (let i = 0; i < 15; i++) draw();
        batches[mode].push(+((performance.now() - t0) / 15).toFixed(1));
      }
    }
    EXTRUDE.off = false; draw();
    return batches;
  });
  console.log("ab", JSON.stringify(ab));
  const stats = await page.evaluate(() => {
    const s = { extrude: (detailCache && detailCache.extrudeStats) || null };
    detailCache = null;
    const t0 = performance.now(); buildDetailLayers(); s.bakeMs = Math.round(performance.now() - t0);
    s.extrudeAfterBake = (detailCache && detailCache.extrudeStats) || null;
    draw();
    s.afterDraw = (detailCache && detailCache.extrudeStats) || null;
    return s;
  });
  console.log("stats", JSON.stringify(stats));
  const report = { ab, perf: { downtown: perfDowntown, chase: perfChase, introMid: introPerf.mid, desktop: perfDesktop, cities: cityPerf, turning, proxy4x: { settled: proxySettled, turning: proxyTurning } }, stats, errs };
  fs.writeFileSync(path.join(out, "perf.json"), JSON.stringify(report, null, 2));
  console.log("errs", JSON.stringify(errs));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
