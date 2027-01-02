// Round-03 Slipline poster capture: staged real gameplay, key-art scale.
// Round-2 review P0: Seattle place must read at 360px without text.
// Strategy: northbound Alaskan Way puts Elliott Bay + pier fingers in
// the top-right dead space (round 2 southbound put a roof slab there),
// EXIT ahead of the taxi on the same diagonal, cars kept at round-2
// scale (taxi ~202px, police ~222px) via zoom + carScale, gap in
// metres scaled so centre distance stays ~261px.
// Cartoon tells: taxi/police drawn with ambient opts (no player halo
// outline, no identity ring, softer headlight beam), ghost trace and
// queued-turn arrow suppressed in the staged frame only.
const { chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright");
const fs = require("fs");
const path = require("path");
const OUT = path.join(__dirname, "evidence");
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || "http://127.0.0.1:8947";

// phi = screen travel angle + world heading (screen = phi - heading).
// Alaskan northbound 66->55 heading 1.72; 1st Ave north 1->19 heading
// 2.13; Union west 44->62 heading -2.62.
const VARIANTS = [
  { name: "probe-north-a", from: 66, to: 55, dist: 77, gapM: 20.5,
    exitNode: 55, zoom: 4.55, carScale: 1.0, phi: 2.14, camDX: 0, camDY: 0 },
  { name: "probe-north-b", from: 66, to: 55, dist: 77, gapM: 20.5,
    exitNode: 55, zoom: 4.55, carScale: 1.0, phi: 2.02, camDX: 0, camDY: 0 },
  { name: "probe-north-c", from: 66, to: 55, dist: 70, gapM: 25.9,
    exitNode: 55, zoom: 3.6, carScale: 1.264, phi: 2.14, camDX: 0, camDY: 0 },
  { name: "probe-north-d", from: 66, to: 55, dist: 64, gapM: 31.1,
    exitNode: 55, zoom: 3.0, carScale: 1.517, phi: 2.14, camDX: 0, camDY: 0 },
  { name: "probe-first-north", from: 1, to: 19, dist: 62, gapM: 27.4,
    exitNode: 19, zoom: 3.4, carScale: 1.338, phi: 2.55, camDX: 0, camDY: 0 },
  { name: "probe-union-west", from: 44, to: 62, dist: 38, gapM: 27.4,
    exitNode: 62, zoom: 3.4, carScale: 1.338, phi: -2.20, camDX: 0, camDY: 0 },
  { name: "probe-north-e", from: 66, to: 55, dist: 64, gapM: 31.1,
    exitNode: 55, zoom: 3.0, carScale: 1.517, phi: 2.02, camDX: -6, camDY: 1 },
  { name: "probe-north-f", from: 66, to: 55, dist: 60, gapM: 34.6,
    exitNode: 55, zoom: 2.7, carScale: 1.685, phi: 2.02, camDX: -6, camDY: 1 },
  { name: "probe-north-g", from: 66, to: 55, dist: 66, gapM: 28.3,
    exitNode: 55, zoom: 3.3, carScale: 1.379, phi: 2.08, camDX: -4, camDY: 0.5 },
  { name: "probe-north-h", from: 66, to: 55, dist: 62, gapM: 32.2,
    exitNode: 55, zoom: 2.9, carScale: 1.569, phi: 2.04, camDX: 4, camDY: -3 },
  { name: "probe-north-i", from: 66, to: 55, dist: 62, gapM: 32.2,
    exitNode: 55, zoom: 2.9, carScale: 1.569, phi: 2.04, camDX: 8, camDY: -6 },
  // Final staging, filled in after probes (name: capture-waterfront-chase).
  { name: "capture-waterfront-chase", from: 66, to: 55, dist: 62, gapM: 32.2,
    exitNode: 55, zoom: 2.9, carScale: 1.569, phi: 2.04, camDX: 4, camDY: -3,
    shift: [-76, 10] },
];

async function stage(page, v) {
  return page.evaluate((v) => {
    document.querySelectorAll(
      "#hud,#toast,#controlCluster,#attrib,#menu,#pauseMenu,#introCard," +
      "#introCaption,#swipeIntro,#compass")
      .forEach((el) => { el.style.display = "none"; });
    const p = G.player, pol = G.police[0];
    const edge = edgeBetween(v.from, v.to);
    p.from = v.from; p.to = v.to; p.edge = edge; p.dist = v.dist;
    p.speed = 18; entityPos(p);
    pol.from = v.from; pol.to = v.to; pol.edge = edge;
    pol.dist = Math.max(0, v.dist - v.gapM); pol.speed = 19;
    entityPos(pol);
    pol.mode = "patrol"; // no cone-apex eye badge in poster pol.role = "tail";
    pol.visible = false; pol.inSight = false; pol.seesNow = false;
    pol.eye = 0; pol.slip = 0; p.slip = 0;
    p.visHeading = p.heading; p.visVel = 0;
    pol.visHeading = pol.heading; pol.visVel = 0;
    G.police.forEach((q, i) => {
      if (i > 0) { q.visible = false; q.mode = "search"; q.eye = 0;
        q.x = -99999; q.y = -99999; }
    });
    ambientCars.forEach((c) => { c.alpha = 0; });
    G.exits = [v.exitNode];
    G.exitLocked = false; G.seenNow = false; G.searching = false;
    G.lkp = null; G.lkpActive = false; G.busted = 0;
    G.ghostTrace = null; G.ghostPos = null;
    conePoints = function (q) { const pts = [];
      for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2;
        pts.push([q.x + Math.cos(a) * 2, q.y + Math.sin(a) * 2]); }
      return pts; };
    G.police.forEach((q) => { q.conePts = null; });
    // No queued-turn arrow / default-path dashed line in the poster.
    resolveQueue = function () { return null; };
    straightest = function () { return null; };
    if (!window.__posterDrawCar) {
      const orig = drawCar;
      drawCar = function (x, y, heading, sc, style, isPol, inter,
                          chasing, mode, opts) {
        const o = Object.assign({}, opts, { ambient: true, playerRing: false });
        const s = (opts && opts.ambient) ? sc : sc * window.__posterCarScale;
        return orig(x, y, heading, s, style, isPol, inter, chasing,
                    mode, o);
      };
      window.__posterDrawCar = true;
    }
    window.__posterCarScale = v.carScale;
    introZoom = null;
    document.body.classList.remove("intro-zoom", "intro-landing");
    cam.x = p.x + v.camDX; cam.y = p.y + v.camDY;
    camPhi = v.phi; camZoom = v.zoom;
    if (v.shift) { // exact screen-space shift via toScreen Jacobian
      const s0 = toScreen(cam.x, cam.y);
      const sx = toScreen(cam.x + 1, cam.y), sy = toScreen(cam.x, cam.y + 1);
      const ax = sx[0] - s0[0], ay = sx[1] - s0[1];
      const bx = sy[0] - s0[0], by = sy[1] - s0[1];
      const det = ax * by - ay * bx;
      // scene shift = -(cam delta mapped to screen)
      const dx = (-v.shift[0] * by + v.shift[1] * bx) / det;
      const dy = (v.shift[0] * ay - v.shift[1] * ax) / det;
      cam.x += dx; cam.y += dy;
    }
    camOffX = 0; camOffY = 0; camBiasX = 0; camBiasY = 0;
    G.phase = "paused";
    draw();
    const scr = (x, y) => toScreen(x, y).slice(0, 2).map(Math.round);
    return {
      taxi: scr(p.x, p.y), police: scr(pol.x, pol.y),
      exit: scr(NODES[v.exitNode].x, NODES[v.exitNode].y),
      wheel: scr(SEA.wheel.x, SEA.wheel.y),
      market: scr(SEA.market.x, SEA.market.y),
      colman: scr(SEA.colman.x, SEA.colman.y),
      shoreNear: scr(seaShoreX(p.y), p.y),
      sc: +viewScale().toFixed(2),
      heading: +p.heading.toFixed(2),
      taxiWorld: [Math.round(p.x), Math.round(p.y)],
    };
  }, v);
}

(async () => {
  const only = process.argv[2];
  const browser = await chromium.launch({
    args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  page.on("pageerror", (e) => console.log("PAGEERR", e.message));
  await page.goto(BASE + "/games/slipline/?map=seattle&level=5&scenario=seen");
  await page.waitForFunction(() => !introZoom && G && G.phase === "paused",
    null, { timeout: 60000 });
  await page.waitForTimeout(600);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.waitForTimeout(120);
  for (const v of VARIANTS) {
    if (only && v.name !== only) continue;
    const info = await stage(page, v);
    await page.waitForTimeout(60);
    await page.screenshot({ path: path.join(OUT, v.name + ".png") });
    console.log(v.name, JSON.stringify(info));
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
