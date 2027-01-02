// Darker roads/buildings + police lettering capture, 390x844.
// Usage: OUT=evidence-before node capture.cjs
// BASE defaults to the local server for the tree under test.
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const fs = require("fs"), path = require("path");
const out = path.join(__dirname, process.env.OUT || "evidence-after");
fs.mkdirSync(out, { recursive: true });
const base = process.env.BASE || "http://127.0.0.1:8947";
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-gpu",
    "--disable-dev-shm-usage", "--js-flags=--max-old-space-size=1024"] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { window.__rafCb = null;
    window.requestAnimationFrame = cb => { window.__rafCb = cb; return 1; }; });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.goto(`${base}/index.html?cb=dark-${Date.now()}`);
  await page.waitForFunction(() => window.__SLIPLINE__, null, { timeout: 60000 });
  await sleep(2000);
  const report = { cities: {}, errs };
  for (const want of (process.env.SHEET_ONLY ? [] : ["seattle", "paris", "london"])) {
    const staged = await page.evaluate((want) => {
      const m = window.__SLIPLINE__.registry.find(r => r.id.includes(want));
      loadMapById(m.id); startLevel(3);
      if (typeof introZoom !== "undefined" && introZoom) {
        introZoom.t0 = performance.now() - 6000; stepIntroZoom(performance.now()); }
      return m.id;
    }, want);
    // wait for the chunked bake to finish, same state before/after
    await page.waitForFunction(() =>
      (typeof bakeStats !== "undefined" && bakeStats.done && detailCache) ||
      (typeof detailCache !== "undefined" && detailCache && !bakeJob),
      null, { timeout: 90000 }).catch(() => {});
    await sleep(600);
    const info = await page.evaluate((staged) => {
      let best = null;
      for (const e of EDGES) {
        const a = NODES[e.a], b = NODES[e.b];
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        let n = 0;
        for (const bd of BUILDINGS) {
          const cx = bd.cx !== undefined ? bd.cx : (bd.x || 0);
          const cy = bd.cy !== undefined ? bd.cy : (bd.y || 0);
          if (Math.hypot(cx - mx, cy - my) < 140) n++;
        }
        const score = n + Math.min(e.len, 200) / 50;
        if (!best || score > best.score) best = { e, score, n };
      }
      const e = best.e, p = G.player;
      p.from = e.a; p.to = e.b; p.edge = EDGES.indexOf(e);
      p.dist = Math.min(e.len * 0.55, Math.max(50, e.len - 5));
      p.speed = 18; entityPos(p); p.visHeading = p.heading; p.slip = 0;
      cam.x = p.x; cam.y = p.y; camPhi = p.heading - Math.PI / 2;
      camZoom = 1; camOffX = 0; camOffY = 0;
      if (typeof introZoom !== "undefined") introZoom = null;
      document.body.classList.remove("intro-zoom", "intro-landing");
      ["swipeIntro", "toast", "introCard"].forEach(id => {
        const el = document.getElementById(id); if (el) el.classList.remove("on"); });
      G.phase = "playing"; forceScenario("seen"); G.busted = 0.32;
      updateHUD();
      // settle per-draw composite rebake budgets to steady state
      for (let i = 0; i < 90; i++) draw();
      const times = [];
      for (let i = 0; i < 30; i++) { const t0 = performance.now(); draw(); times.push(performance.now() - t0); }
      times.sort((x, y) => x - y);
      return { map: staged, street: e.name, theme: currentTheme.id,
        nearby: best.n, drawMedianMs: +times[15].toFixed(2),
        bakeDone: !!(typeof bakeStats !== "undefined" && bakeStats.done),
        beamPlayer: beamAlpha(0, false, false),
        satRaw: currentTheme.sat, satUsed: satPal() };
    }, staged);
    await page.screenshot({ timeout: 120000, path: path.join(out, `${want}-gameplay-390.png`) });
    report.cities[want] = info;
    console.log(want, JSON.stringify(info));
  }
  // Police lettering contact sheet: every police model, big, on asphalt.
  const sheet = await page.evaluate(() => {
    const keys = window.__SLIPLINE__.vehicles.keys.filter(k => k.indexOf("police") === 0);
    const c = document.getElementById("game") || document.querySelector("canvas");
    const g = c.getContext("2d");
    // hide DOM overlays so the sheet is clean
    document.querySelectorAll("#hud,#toast,#menu,#introCard,#swipeIntro,#queueChip,#pad")
      .forEach(el => { el.style.display = "none"; });
    if (!G) startLevel(1);
    G.phase = "paused";
    const cols = 3, cellW = 130, cellH = 156;
    const rows = Math.ceil(keys.length / cols);
    // draw at CSS px: canvas backing is DPR-scaled; reset transform
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.fillStyle = "#23262c"; g.fillRect(0, 0, 390, 844);
    g.font = "800 13px system-ui"; g.textAlign = "left"; g.textBaseline = "middle";
    g.fillStyle = "#e8eef7"; g.fillText("POLICE LETTERING — all models", 10, 16);
    keys.forEach((k, i) => {
      const cx = (i % cols) * cellW + cellW / 2;
      const cy = 34 + Math.floor(i / cols) * cellH + cellH / 2;
      g.strokeStyle = "rgba(255,255,255,.14)"; g.lineWidth = 1;
      g.strokeRect((i % cols) * cellW + 4, 34 + Math.floor(i / cols) * cellH + 4, cellW - 8, cellH - 8);
      g.fillStyle = "#9fb0c6"; g.font = "700 10px system-ui"; g.textAlign = "center";
      g.fillText(k, cx, 34 + Math.floor(i / cols) * cellH + 14);
      // stage camera so drawCar lands at cell centre, heading up-screen
      cam.x = 0; cam.y = 0; camPhi = 0; camZoom = 1;
      camOffX = 0; camOffY = 0; camBiasX = 0; camBiasY = 0;
      const vs = viewScale();
      const wx = (cx - 195) / vs, wy = (422 - (cy + 10)) / vs;
      window.__SLIPLINE__.vehicles.draw(k, wx, wy, Math.PI / 2, 4.6, { mode: "body" });
    });
    return { keys, rows };
  });
  await sleep(300);
  await page.screenshot({ timeout: 120000, path: path.join(out, "police-lettering-sheet-390.png") });
  report.sheet = sheet;
  console.log("sheet", JSON.stringify(sheet));
  console.log("errs", JSON.stringify(errs));
  fs.writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
