// Round-02 Slipline poster capture: staged real gameplay, key-art scale.
// One recomposed waterfront poster. Variants here are geometry probes;
// the chosen staging is recorded in build-poster.py / evidence notes.
const { chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright");
const fs = require("fs");
const path = require("path");
const OUT = path.join(__dirname, "evidence");
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || "http://127.0.0.1:8947";

// from/to are node ids on the Seattle graph; dist = metres along edge.
// gapM = police centre behind taxi centre along the same edge.
// exitNode replaces G.exits so the in-world EXIT sits ahead of the taxi.
// camDX/camDY shift the camera centre in world metres from the taxi.
// carScale is key-art scale for taxi+police only (goal allows push scale).
const VARIANTS = [
  // Alaskan Way southbound, pure camera zoom, water west.
  { name: "probe-alaskan", from: 55, to: 66, dist: 62, gapM: 20.5,
    exitNode: 66, zoom: 4.55, carScale: 1.0, phi: -0.9, camDX: -2.63, camDY: -2.49 },
  { name: "probe-alaskan-steep", from: 55, to: 66, dist: 62, gapM: 20.5,
    exitNode: 66, zoom: 4.55, carScale: 1.0, phi: -0.45, camDX: -1.35, camDY: -6.0 },
  { name: "probe-alaskan-shallow", from: 55, to: 66, dist: 62, gapM: 20.5,
    exitNode: 66, zoom: 4.55, carScale: 1.0, phi: -1.2, camDX: -1.35, camDY: -6.0 },
  { name: "probe-alaskan-north", from: 55, to: 66, dist: 28, gapM: 20.5,
    exitNode: 66, zoom: 4.55, carScale: 1.0, phi: -0.9, camDX: -2.63, camDY: -2.49 },
  { name: "probe-alaskan-south", from: 66, to: 65, dist: 30, gapM: 20.5,
    exitNode: 65, zoom: 4.55, carScale: 1.0, phi: -0.9, camDX: -2.63, camDY: -2.49 },
  // 1st Ave southbound past the wheel, hybrid zoom + car scale.
  { name: "probe-first-south", from: 19, to: 1, dist: 52, gapM: 35,
    exitNode: 1, zoom: 2.6, carScale: 1.66, phi: -0.47, camDX: -18, camDY: 6 },
  // 1st Ave northbound, chase rotated to NE diagonal.
  { name: "probe-first-north", from: 1, to: 19, dist: 65, gapM: 35,
    exitNode: 19, zoom: 2.6, carScale: 1.66, phi: 1.58, camDX: -14, camDY: 0 },
  // University St eastbound, natural NE diagonal, wheel behind-left.
  { name: "probe-university", from: 19, to: 27, dist: 55, gapM: 35,
    exitNode: 27, zoom: 2.6, carScale: 1.66, phi: 0, camDX: -16, camDY: 4 },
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
    pol.mode = "chase"; pol.role = "tail";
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
    conePoints = function (q) { const pts = [];
      for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2;
        pts.push([q.x + Math.cos(a) * 2, q.y + Math.sin(a) * 2]); }
      return pts; };
    G.police.forEach((q) => { q.conePts = null; });
    if (v.carScale !== 1 && !window.__posterCarScale) {
      const orig = drawCar;
      drawCar = function (x, y, heading, sc, style, isPol, inter,
                          chasing, mode, opts) {
        const s = (opts && opts.ambient) ? sc : sc * window.__posterCarScale;
        return orig(x, y, heading, s, style, isPol, inter, chasing,
                    mode, opts);
      };
    }
    window.__posterCarScale = v.carScale;
    introZoom = null;
    document.body.classList.remove("intro-zoom", "intro-landing");
    cam.x = p.x + v.camDX; cam.y = p.y + v.camDY;
    camOffX = 0; camOffY = 0; camBiasX = 0; camBiasY = 0;
    camPhi = v.phi; camZoom = v.zoom;
    G.phase = "paused";
    draw();
    const scr = (x, y) => toScreen(x, y).slice(0, 2).map(Math.round);
    return {
      taxi: scr(p.x, p.y), police: scr(pol.x, pol.y),
      exit: scr(NODES[v.exitNode].x, NODES[v.exitNode].y),
      wheel: scr(-362, -18), sc: +viewScale().toFixed(2),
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
  // Freeze the frame loop: camPhi eases toward car-forward every rAF,
  // which would rotate the staged diagonal away before the screenshot.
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
