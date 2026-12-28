// Bloom component gallery visual e2e: every component isolated,
// animated frames at deterministic times, all-plants state audit,
// boy/animal states, reduced motion, mobile widths. Screenshots land
// in tests/visual/ (gitignored) for human review.
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const root = process.env.BLOOM_TEST_ROOT
  ? path.resolve(process.env.BLOOM_TEST_ROOT)
  : path.join(__dirname, "..");
const visualDir = path.join(__dirname, "visual");
fs.mkdirSync(visualDir, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json",
  ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json",
  ".avif": "image/avif", ".css": "text/css" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") p = "/components.html";
  fs.readFile(path.join(root, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); }
  });
});
const results = [];
function check(module, name, pass, detail = "") {
  results.push({ module, name, pass: !!pass });
  console.log(`${pass ? "PASS" : "FAIL"} [${module}] ${name}${detail ? " — " + detail : ""}`);
}
const WATCHDOG_MS = 300000;
const watchdog = setTimeout(() => {
  console.error(`FAIL [gallery] watchdog: no finish in ${WATCHDOG_MS}ms`);
  process.exit(1);
}, WATCHDOG_MS);
watchdog.unref();
(async () => {
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
    // Gallery holds 14 Pixi canvases; default context budget
    // loses the last cards under swiftshader.
    "--enable-unsafe-swiftshader", "--max-active-webgl-contexts=32"] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  page.setDefaultNavigationTimeout(60000);
  const errs = []; page.on("pageerror", e => errs.push(e.message));
  await page.goto(`${base}/components.html?t=0`);
  await page.waitForFunction(() => window.__gallery && window.__gallery.ready, null, { timeout: 90000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.__gallery.pause());
  check("gallery", "loads, no page errors", errs.length === 0, errs.join("; "));

  const data = await page.evaluate(() => ({
    plants: window.__gallery.plants, states: window.__gallery.states,
    groups: window.__gallery.groups, audit: window.__gallery.audit,
    cards: [...document.querySelectorAll("[data-gallery-card]")].map(e => e.dataset.galleryCard),
    canvases: [...document.querySelectorAll("canvas")].map(c => c.dataset.galleryCanvas),
    overflow: document.documentElement.scrollWidth - innerWidth,
  }));
  check("gallery", "component cards present",
    ["hud", "dock", "toast", "sheet", "seed-tray", "menu", "systems", "garden",
     "state-strip", "boy", "animals", "companions", "bee-pollen", "dog-dig", "mystery-postbox", "giant-sakura"].every(id => data.cards.includes(id)),
    data.cards.join(","));
  check("gallery", "category contact sheets present",
    data.groups.every(g => data.cards.includes("plants-" + g)), data.groups.join(","));
  check("gallery", "no horizontal overflow at 390", data.overflow <= 0, "overflow=" + data.overflow);
  check("gallery", "companions section early (visible, not buried)",
    data.cards.indexOf("companions") >= 0 && data.cards.indexOf("companions") < 8,
    data.cards.join(","));
  const dockClip = await page.evaluate(() => {
    const card = document.querySelector('[data-gallery-card="dock"]');
    const cr = card.getBoundingClientRect();
    return [...card.querySelectorAll(".modeBtn,.bloom-seed-button,.bloom-bulk-button")]
      .map(b => { const r = b.getBoundingClientRect();
        return { t: b.textContent.trim().slice(0, 12), left: r.left - cr.left,
          right: cr.right - r.right, h: r.height }; });
  });
  check("gallery", "dock ModeBelt buttons unclipped at 390",
    dockClip.every(b => b.left >= -1 && b.right >= -1 && b.h >= 64),
    JSON.stringify(dockClip));
  // Reviewer b20261228-3: gallery dock + seed tray representative.
  const representative = await page.evaluate(() => {
    const dock = document.querySelector('[data-gallery-card="dock"] .row');
    const dockTops = [...dock.children].map(e =>
      Math.round(e.getBoundingClientRect().top));
    const tray = document.querySelector('[data-gallery-card="seed-tray"]');
    const cards = [...tray.querySelectorAll(".seedCard")];
    return {
      dockOneRow: Math.max(...dockTops) - Math.min(...dockTops) <= 2,
      words: cards.map(c => c.querySelector(".badgeWord")?.textContent || ""),
      locked: cards.filter(c => c.classList.contains("locked")).length,
      current: cards.filter(c => c.classList.contains("current")).length,
      collapsed: !!tray.querySelector(".seedDetail.collapsed .plantBtn"),
      expanded: !!tray.querySelector(".seedDetail:not(.collapsed) .plantBtn"),
    };
  });
  check("gallery", "dock one row, seed tray representative states",
    representative.dockOneRow && representative.locked >= 3 &&
    representative.current === 1 && representative.collapsed &&
    representative.expanded &&
    representative.words.every(w => w === ""),
    JSON.stringify(representative));

  // All plants x all states alignment audit (actual component views).
  const expected = data.plants.length * data.states.length;
  const categoryAudit = data.audit.filter(a => a.key && data.plants.includes(a.key));
  const perPlant = {};
  for (const entry of categoryAudit) {
    perPlant[entry.key] = perPlant[entry.key] || new Set();
    perPlant[entry.key].add(entry.state);
  }
  const missing = data.plants.filter(k => !perPlant[k] || perPlant[k].size < data.states.length);
  check("plants", "every plant has every state", missing.length === 0,
    `plants=${data.plants.length} states=${data.states.length} missing=${missing.join(",")}`);
  const misaligned = categoryAudit.filter(a =>
    a.stage !== "empty" && (Math.abs(a.baseX) > 0.6 || Math.abs(a.baseY - 8) > 0.6));
  check("plants", "crop bases aligned x=0 y=8 every plant/stage",
    misaligned.length === 0, JSON.stringify(misaligned.slice(0, 5)));
  const habitats = new Set(categoryAudit.map(a => a.habitat));
  check("plants", "habitats soil/pond/paddy/channel covered",
    ["soil", "pond", "paddy", "irrigation"].every(h => habitats.has(h)),
    [...habitats].join(","));
  check("plants", "audit rows cover strip + categories", data.audit.length >= expected,
    `rows=${data.audit.length} expected>=${expected}`);

  // Interactions: mode belt, seed card, menu, sheet.
  await page.locator('[data-component="ModeBelt"] .modeBtn').nth(1).click();
  let logText = await page.locator("#galleryLog").textContent();
  check("ui", "mode belt event", logText.includes("Mode water"), logText);
  await page.locator(".seedCard").first().click();
  logText = await page.locator("#galleryLog").textContent();
  check("ui", "seed card event", logText.includes("Seed"), logText);
  await page.locator(".menuGrid button").first().click();
  logText = await page.locator("#galleryLog").textContent();
  check("ui", "menu event", logText.includes("Menu"), logText);

  // Animated frames: state strip at deterministic times must differ.
  async function shot(locator, file) {
    // Viewport slices (full-page capture hangs on many WebGL canvases).
    const top = await locator.evaluate(e => {
      const y = e.getBoundingClientRect().top + scrollY;
      scrollTo(0, y); return y;
    });
    await page.waitForTimeout(200);
    const box = await locator.boundingBox();
    const slices = Math.ceil(box.height / 800);
    let first = null;
    for (let i = 0; i < slices; i++) {
      await page.evaluate(y => scrollTo(0, y), top + i * 800);
      await page.waitForTimeout(250);
      await page.evaluate(() => { window.__gallery.renderAll(); window.__gallery.pause(); });
      await page.waitForTimeout(100);
      const height = Math.min(800, box.height - i * 800);
      const target = slices === 1 ? file : file.replace(".png", `-part${i}.png`);
      const sliceBox = await locator.boundingBox();
      const buffer = await page.screenshot({
        timeout: 30000,
        path: target,
        clip: { x: sliceBox.x, y: Math.max(0, sliceBox.y + i * 800),
          width: sliceBox.width, height },
      });
      if (!first) first = buffer;
    }
    return first;
  }
  const strip = page.locator('[data-gallery-card="state-strip"]');
  await strip.evaluate(e => e.scrollIntoView());
  const frameBuffers = [];
  for (const [i, t] of [0, 700, 1400, 2100].entries()) {
    await page.evaluate((ms) => { window.__gallery.setTime(ms); window.__gallery.pause(); }, t);
    await page.waitForTimeout(250);
    const file = path.join(visualDir, `state-strip-frame-${i}.png`);
    const buffer = await shot(strip, file);
    frameBuffers.push(buffer);
  }
  const distinct = new Set(frameBuffers.map(b => b.length)).size;
  check("animation", "state strip frames animate", distinct >= 3,
    "sizes=" + frameBuffers.map(b => b.length).join(","));
  check("animation", "state strip screenshot nonblank", frameBuffers[0].length > 20000,
    "bytes=" + frameBuffers[0].length);

  // Screenshot every card (contact sheets included).
  for (const id of data.cards) {
    console.log(`.. screenshot card ${id}`);
    const locator = page.locator(`[data-gallery-card="${id}"]`);
    await shot(locator, path.join(visualDir, `card-${id}.png`));
  }
  const shotIds = new Set(fs.readdirSync(visualDir)
    .filter(f => f.startsWith("card-"))
    .map(f => f.replace(/^card-/, "").replace(/-part\d+/, "").replace(/\.png$/, "")));
  check("visual", "screenshot per component card",
    data.cards.every(id => shotIds.has(id)), [...shotIds].join(","));

  // Boy tools both faces: sprite flip sign matches face, fly-crop
  // rests above basket on the facing side, one reused Graphics.
  const boyTools = await page.evaluate(() => window.__galleryBoyTools || []);
  const sow = boyTools.find(b => b.state === "sow");
  const water = boyTools.find(b => b.state === "water");
  const harvest = boyTools.find(b => b.state === "harvest");
  check("visual", "boy sow tool face +1", !!sow && sow.tool === "plant" && sow.face === 1 && sow.spriteScaleX > 0,
    JSON.stringify(sow));
  check("visual", "boy water tool face -1 no double-flip",
    !!water && water.tool === "water" && water.face === -1 && water.spriteScaleX < 0,
    JSON.stringify(water));
  check("visual", "boy harvest basket fly-crop positioned",
    !!harvest && harvest.tool === "harvest" && harvest.face === -1 &&
    harvest.flyCrop && harvest.flyCrop.x === -9 && harvest.flyCrop.y === -26,
    JSON.stringify(harvest));
  check("visual", "boy basket and celebrate proportionate",
    harvest?.proportions?.basketWidth <= harvest?.proportions?.boyWidth * .6 &&
    harvest?.proportions?.basketHeight <= harvest?.proportions?.boyHeight * .3 &&
    harvest?.proportions?.flyCropWidth <= harvest?.proportions?.basketWidth &&
    harvest?.proportions?.celebrateHandSpan <= harvest?.proportions?.boyWidth * .8 &&
    harvest?.proportions?.celebrateHandY >= -54 && harvest?.proportions?.celebrateHandY <= -48 &&
    harvest?.proportions?.basketOffsetX <= 10 &&
    harvest?.proportions?.flyCropWidth <= 13.5 &&
    harvest?.proportions?.celebrateArmWidth >= 5 &&
    harvest?.proportions?.celebrateArmWidth <= 5.8,
    JSON.stringify(harvest?.proportions));
  check("visual", "boy tool reuses one Graphics",
    boyTools.filter(b => b.tool).every(b => b.toolChildren <= 2),
    JSON.stringify(boyTools.filter(b => b.tool)));
  // Pose matrix: clean sprite variants, no tool layer, no tool layer
  // outside acting, PR-072 timing table exposed (PR-036).
  const poseOf = (state) => boyTools.find(b => b.state === state);
  check("visual", "boy north/south poses",
    poseOf("walk north")?.pose === "walk-north" &&
    poseOf("walk south")?.pose === "walk-south",
    JSON.stringify(boyTools.map(b => [b.state, b.pose])));
  check("visual", "boy clean sprite variants per state",
    poseOf("idle")?.variant?.startsWith("gardener-idle") &&
    poseOf("walk east")?.variant?.startsWith("gardener-walk") &&
    poseOf("walk north")?.variant?.startsWith("gardener-north") &&
    poseOf("walk south")?.variant?.startsWith("gardener-south") &&
    poseOf("sow")?.variant === "gardener-sow" &&
    poseOf("water")?.variant === "gardener" &&
    poseOf("harvest")?.variant === "gardener-empty" &&
    poseOf("celebrate")?.variant === "gardener-celebrate" &&
    poseOf("sleep")?.variant === "gardener-sleep",
    JSON.stringify(boyTools.map(b => [b.state, b.variant])));
  check("visual", "can only while watering, empty hands otherwise",
    boyTools.every(b => b.carryingCan === (b.state === "water")),
    JSON.stringify(boyTools.map(b => [b.state, b.carryingCan])));
  check("visual", "boy celebrate/sleep poses, no tool layer",
    poseOf("celebrate")?.pose === "celebrate" &&
    poseOf("sleep")?.pose === "sleep" &&
    ["idle", "walk east", "walk west", "walk north", "walk south",
     "celebrate", "sleep"].every(s => poseOf(s)?.tool === null),
    JSON.stringify(boyTools.map(b => [b.state, b.tool])));
  check("visual", "boy action timing 420/520/460 contacts 180/260/200",
    poseOf("sow")?.timing?.plant?.durationMs === 420 &&
    poseOf("sow")?.timing?.plant?.contactMs === 180 &&
    poseOf("water")?.timing?.water?.durationMs === 520 &&
    poseOf("water")?.timing?.water?.contactMs === 260 &&
    poseOf("harvest")?.timing?.harvest?.durationMs === 460 &&
    poseOf("harvest")?.timing?.harvest?.contactMs === 200,
    JSON.stringify(poseOf("sow")?.timing));

  // Boy + animal canvases nonblank.
  for (const id of ["boy", "animals", "garden"]) {
    const file = path.join(visualDir, `card-${id}.png`);
    check("visual", `${id} canvas rendered`, fs.statSync(file).size > 15000,
      "bytes=" + fs.statSync(file).size);
  }

  // Resident dog factory, both facings (PR-093 gallery coverage).
  const dog = await page.evaluate(() => window.__galleryDog || []);
  check("visual", "resident dog rendered face +1 and -1",
    dog.length === 2 && dog[0].face === 1 && dog[1].face === -1
      && dog.every((d) => !d.destroyed), JSON.stringify(dog));

  // Mobile widths + landscape (PR-102/109).
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(300);
  const landscapeOverflow = await page.evaluate(() =>
    document.documentElement.scrollWidth - innerWidth);
  check("visual", "no overflow at 844x390 landscape",
    landscapeOverflow <= 0, "overflow=" + landscapeOverflow);
  for (const width of [360, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - innerWidth);
    check("visual", `no overflow at ${width}`, overflow <= 0, "overflow=" + overflow);
  }
  await page.close();

  // Reduced motion: static, still ready.
  const reducedPage = await ctx.newPage();
  reducedPage.setDefaultTimeout(20000);
  reducedPage.setDefaultNavigationTimeout(60000);
  await reducedPage.goto(`${base}/components.html?motion=reduce`);
  await reducedPage.waitForFunction(() => window.__gallery && window.__gallery.ready, null, { timeout: 90000 });
  const reduced = await reducedPage.evaluate(() => window.__gallery.reduced);
  check("animation", "reduced motion respected", reduced === true);
  await reducedPage.close();

  const failed = results.filter(r => !r.pass);
  console.log(`${results.length - failed.length}/${results.length} PASS`);
  await browser.close(); server.close();
  process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); })
  .finally(() => { try { server.close(); } catch {} });
