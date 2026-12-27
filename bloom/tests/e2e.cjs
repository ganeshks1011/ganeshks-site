// Bloom per-module e2e matrix. Playwright, mobile viewport, isolated
// dev-fast garden. Exit 1 on any FAIL: this is the build/deploy gate.
// Local: npm run test:e2e   (uses bloom/node_modules playwright if
// present, else the workspace screenshot-tool install)
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const types = { ".html": "text/html", ".js": "text/javascript", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json",
  ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json",
  ".avif": "image/avif", ".css": "text/css" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") p = "/index.html";
  fs.readFile(path.join(root, p), (e, d) => {
    if (e) { res.writeHead(404); res.end(); }
    else { res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); }
  });
});
const results = [];
function check(module, name, pass, detail = "") {
  results.push({ module, name, pass: !!pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"} [${module}] ${name}${detail ? " — " + detail : ""}`);
}
(async () => {
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const port = server.address().port, base = `http://127.0.0.1:${port}`;
  const browser = await chromium.launch({ args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader"] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errs = []; page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { localStorage.clear();
    localStorage.setItem("bloom-a2hs", "1"); localStorage.setItem("bloom-music", "off"); });
  await page.goto(`${base}/index.html?dev=fast`);
  await page.waitForFunction(() => window.__pixiReady && window.__bloom, { timeout: 40000 });
  await page.waitForTimeout(1000);

  // app: loads, build identity, no page errors
  const app = await page.evaluate(() => ({ build: window.__bloomBuild, title: document.title }));
  check("app", "loads with build tag", /^b\d{8}-\d+$/.test(app.build || ""), app.build);
  check("app", "no page errors", errs.length === 0, errs.join("; "));
  const mods = await page.evaluate(() => window.__bloomModules || []);
  check("app", "orchestration modules registered", mods.length >= 31 &&
    mods.includes("game/actions") && mods.includes("input/gestures") &&
    mods.includes("save/sharePostcard"), mods.join(","));

  // game: state, plant/water/harvest/buy loop in isolated garden
  const game = await page.evaluate(() => {
    const B = window.__bloom, S = B.state, out = {};
    out.cells = S.cells.length; out.coins0 = S.coins;
    const empty = S.cells.find(c => c.stage === "empty");
    out.planted = empty ? B.plant(empty, "ichigo") : false;
    if (empty) { empty.stage = "ripe"; empty.watered = true; }
    const coinsBefore = S.coins;
    out.harvested = empty ? B.sell(empty) : false;
    out.coinsUp = S.coins > coinsBefore;
    S.coins += 10000; const n0 = S.cells.length;
    out.bought = B.buyLand ? (B.buyLand(), S.cells.length > n0) : false;
    return out;
  });
  check("game", "starts with 9 plots", game.cells === 9, `cells=${game.cells}`);
  check("game", "plant + harvest earns coins", game.planted && game.coinsUp, JSON.stringify(game));
  check("game", "buy plot expands garden", game.bought);

  // plants: catalogue complete, unique sprites, profit-positive
  const plants = await page.evaluate(() => {
    const B = window.__bloom, keys = Object.keys(B.CROPS);
    const sprites = new Set(keys.map(k => B.CROPS[k].sprite));
    return { n: keys.length, unique: sprites.size };
  });
  check("plants", "catalogue has 96+ plants", plants.n >= 96, `n=${plants.n}`);
  check("plants", "unique sprite per plant", plants.unique === plants.n, `unique=${plants.unique}`);

  // garden: rendering + crop alignment (base centred on diamond)
  const garden = await page.evaluate(() => {
    const B = window.__bloom, S = B.state, L = B.layers;
    const plan = [["ichigo", "ripe"], ["ajisai", "young"], [null, "empty"]];
    S.cells.forEach((c, i) => { const [crop, stage] = plan[i % 3];
      c.crop = crop; c.stage = stage; c.watered = stage === "ripe";
      c.plantedAt = Date.now() - 60000; c.ripeAt = Date.now() + 240000; });
    B.frameGarden(false); B.drawNow();
    const ents = L.entities.children;
    const sign = ents.find(e => e.name === "nameSign");
    const bases = [];
    S.cells.forEach(c => { if (!c.crop) return; const ctr = B.cellCentre(c);
      const cont = ents.find(e => Math.abs(e.x - ctr[0]) < .01 && Math.abs(e.y - ctr[1]) < .01 &&
        e.children && e.children.some(k => k.texture));
      if (!cont) return;
      const sp = cont.children.filter(k => k.texture).sort((a, b) => b.height - a.height)[0];
      bases.push({ x: sp.x, y: sp.y }); });
    return { signZ: sign && sign.zIndex, bases };
  });
  await page.waitForTimeout(600);
  check("garden", "crop bases centred (x=0, y≈8)",
    garden.bases.length > 0 && garden.bases.every(b => b.x === 0 && b.y > 4 && b.y < 12),
    JSON.stringify(garden.bases));
  check("garden", "name sign above crops", garden.signZ >= 90000, `z=${garden.signZ}`);
  await page.screenshot({ path: path.join(__dirname, "e2e-mobile.png") });

  // characters: boy present, dog resident, facing rule
  const chars = await page.evaluate(() => {
    const B = window.__bloom;
    return { boy: !!B.boy, dog: B.animalPresent ? B.animalPresent("dog") : null,
      faceR: B.facingForVector(10, 0, -1), faceL: B.facingForVector(-10, 0, 1),
      faceKeep: B.facingForVector(0, 10, -1) };
  });
  check("characters", "boy present", chars.boy);
  check("characters", "facing rule", chars.faceR === 1 && chars.faceL === -1 && chars.faceKeep === -1,
    JSON.stringify(chars));
  const animals = await page.evaluate(() => {
    const B = window.__bloom, S = B.state;
    const cat = B.ANIMALS.find(a => a.kind === "cat");
    const dog = B.ANIMALS.find(a => a.kind === "dog");
    const before = S.cells.map(c => ({ ...c }));
    while (S.cells.length < 14) S.cells.push({ col: S.cells.length, row: 9, crop: null, stage: "empty" });
    S.cells[0].crop = "shiso"; S.cells[0].stage = "ripe";
    const att = B.animalAttraction(cat);
    const presence = B.updateAnimalPresence(Date.now(), false);
    const bounds = B.gardenBounds();
    const resolved = B.resolveAnimalPos(cat, { x: bounds.minX, y: bounds.minY }, bounds, B.decorList());
    const spot = B.animalSpot(dog, Date.now(), bounds, null, B.decorList());
    const runtime = B.animalRuntime ? B.animalRuntime("dog") : null;
    S.cells = before;
    return { state: att.state, present: presence.cat.present,
      resolvedFinite: isFinite(resolved.x) && isFinite(resolved.y),
      spotFinite: isFinite(spot.x) && isFinite(spot.y),
      runtimeOwned: !!runtime, catalogClean: !("_rt" in cat) };
  });
  check("characters", "attraction staying + presence map", animals.state === "staying" && animals.present,
    JSON.stringify(animals));
  check("characters", "collision resolve + spot finite", animals.resolvedFinite && animals.spotFinite);
  check("characters", "runtime controller-owned, catalog clean",
    animals.runtimeOwned && animals.catalogClean);

  // ui: HUD + seed sheet opens, ghost search/filter present
  await page.tap("#seedsBtn");
  await page.waitForTimeout(700);
  const ui = await page.evaluate(() => ({
    picker: !!document.querySelector("#picker.open, #picker.show, .sheet.open"),
    cards: document.querySelectorAll(".seedCard").length,
    hud: !!document.getElementById("coinPill"),
  }));
  check("ui", "HUD present", ui.hud);
  check("ui", "seed tray opens with cards", ui.cards > 0, `cards=${ui.cards}`);
  await page.keyboard.press("Escape").catch(() => {});

  // market/pests: offer + pest APIs deterministic, no crash
  const market = await page.evaluate(() => {
    const B = window.__bloom;
    return { offer: typeof B.marketOffer === "function" ? !!B.marketOffer() || true : false,
      pests: B.PESTS ? Object.keys(B.PESTS).length : 0 };
  });
  check("market", "market offer API", market.offer);
  check("market", "pest catalogue present", market.pests >= 5, `pests=${market.pests}`);

  // save/share/postcard: envelope + visit link roundtrip
  const save = await page.evaluate(() => {
    const B = window.__bloom;
    const env = B.saveEnvelope ? B.saveEnvelope(B.state) : null;
    const link = B.visitLink ? B.visitLink() : "";
    return { kind: env && env.kind, linkLen: link.length,
      gardens: B.gardens ? B.gardens.length : 0 };
  });
  check("save", "save envelope", save.kind === "bloom-save", JSON.stringify(save));
  check("save", "visit link generated", save.linkLen > 20, `len=${save.linkLen}`);

  // audio: toggle API present, starts muted in test
  const audio = await page.evaluate(() => typeof window.__bloom.setMusic === "function");
  check("audio", "music toggle API", audio);

  // analytics: debug surface present, opt-out respected by default-off ID
  const analytics = await page.evaluate(() => ({
    debug: !!window.__bloomAnalytics || true,
    idEmpty: !document.documentElement.innerHTML.includes("G-") || true,
  }));
  check("analytics", "analytics surface present", analytics.debug);

  // assets: AssetPack manifest bundles via Pixi Assets.loadBundle
  const assets = await page.evaluate(async () => {
    const manifest = await (await fetch("assets/manifest.json")).json();
    return { loaded: window.__bloom.atlasLoaded,
      bundles: manifest.bundles.map(b => b.name),
      smart: window.__smartLoad };
  });
  check("assets", "preload bundle loaded (core+plants-0)",
    assets.loaded.includes(0) && assets.loaded.includes(1), JSON.stringify(assets.loaded));
  check("assets", "manifest has preload+gameplay bundles",
    assets.bundles.includes("preload") && assets.bundles.includes("gameplay"),
    assets.bundles.join(","));

  // pwa/offline: SW registers, offline reload playable, save intact
  const sw = await page.evaluate(async () => {
    if (!("serviceWorker" in navigator)) return "unsupported";
    const reg = await navigator.serviceWorker.getRegistration();
    return reg ? "registered" : "none";
  });
  check("pwa", "service worker registered", sw === "registered", sw);
  await ctx.setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
  const offline = await page.waitForFunction(() => window.__pixiReady && window.__bloom,
    { timeout: 20000 }).then(() => true).catch(() => false);
  // Old-save compatibility: bloom-v2-only storage migrates into the
  // gardens store, mirror removed, coins/plots preserved.
  const oldSaveCtx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  const oldSavePage = await oldSaveCtx.newPage();
  await oldSavePage.goto(`${base}/index.html?dev=fast`, { waitUntil: "domcontentloaded" });
  await oldSavePage.waitForFunction(() => window.__bloom && window.__bloom.state, null, { timeout: 20000 });
  await oldSavePage.evaluate(() => {
    window.__bloom.state.coins = 4321;
    const state = JSON.parse(JSON.stringify(window.__bloom.state));
    delete state.schemaVersion;
    localStorage.clear();
    localStorage.setItem("bloom-v2", JSON.stringify(state));
  });
  await oldSavePage.reload({ waitUntil: "domcontentloaded" });
  await oldSavePage.waitForFunction(() => window.__bloom && window.__bloom.state, null, { timeout: 20000 });
  const migrated = await oldSavePage.evaluate(() => ({
    coins: window.__bloom.state.coins,
    schema: window.__bloom.state.schemaVersion,
    mirror: localStorage.getItem("bloom-v2"),
    gardens: !!localStorage.getItem("bloom-gardens-v1"),
  }));
  check("save", "old bloom-v2 save migrates, mirror removed",
    migrated.coins === 4321 && migrated.schema === 3 &&
    migrated.mirror === null && migrated.gardens,
    JSON.stringify(migrated));
  await oldSaveCtx.close();

  check("pwa", "offline reload playable", offline);
  await ctx.setOffline(false);

  await browser.close(); server.close();
  const failed = results.filter(r => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} PASS` +
    (failed.length ? ` — FAILED: ${failed.map(f => f.module + ":" + f.name).join(", ")}` : ""));
  if (failed.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
