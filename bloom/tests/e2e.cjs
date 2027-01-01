// Bloom per-module e2e matrix. Playwright, mobile viewport, isolated
// dev-fast garden. Exit 1 on any FAIL: this is the build/deploy gate.
// Local: npm run test:e2e   (uses bloom/node_modules playwright if
// present, else the workspace screenshot-tool install)
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const root = process.env.BLOOM_TEST_ROOT
  ? path.resolve(process.env.BLOOM_TEST_ROOT)
  : path.join(__dirname, "..");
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
  await ctx.grantPermissions(["clipboard-write", "clipboard-read"], { origin: base });
  const page = await ctx.newPage();
  const errs = []; page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { localStorage.clear();
    localStorage.setItem("bloom-a2hs", "1"); localStorage.setItem("bloom-music", "off");
    localStorage.setItem("bloom-dev", "1"); }); // explicit local dev flag (PR-017)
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

  // ux: anchored first-action hint on the fresh garden (PR-077)
  const firstHint = await page.waitForFunction(() => {
    const h = document.getElementById("firstHint");
    return h && h.classList.contains("show") && h.textContent;
  }, null, { timeout: 30000 }).then(h => h.jsonValue()).catch(() => "");
  const hintBox = await page.evaluate(() => {
    const h = document.getElementById("firstHint").getBoundingClientRect();
    const r = document.getElementById("firstRing").getBoundingClientRect();
    return { w: h.width, ringW: r.width, top: h.top, bottom: h.bottom,
      ringTop: r.top, left: h.left,
      tailX: parseFloat(document.getElementById("firstHint")
        .style.getPropertyValue("--tail-x")),
      ringCx: r.left + r.width / 2,
      marketHidden: getComputedStyle(document.getElementById("marketBtn")).visibility };
  });
  check("ui", "anchored first hint short", firstHint === "Tap to harvest", firstHint);
  check("ui", "first hint <=280px with ring, market quiet",
    hintBox.w <= 280 && hintBox.ringW >= 54 && hintBox.marketHidden === "hidden",
    JSON.stringify(hintBox));
  // b20: guide pill anchors just above the garden ring (the b19
  // top-grass pill read disconnected), tail aimed at ring centre.
  check("ui", "guide pill anchored above ring with tail at target",
    hintBox.top >= 230 && hintBox.top <= 330 &&
      hintBox.bottom < hintBox.ringTop &&
      Math.abs(hintBox.left + hintBox.tailX - hintBox.ringCx) <= 2,
    JSON.stringify(hintBox));
  // P0 (reviewer b28-2): first prompt never contradicts the tool.
  const firstMode = await page.evaluate(async () => {
    const out = {};
    const want = { water: /^$/, sow: /^$/,
      harvest: /^Tap to harvest$/ };
    for (const mode of ["water", "sow", "harvest"]) {
      document.querySelector(`.modeBtn[data-mode="${mode}"]`).click();
      // Poll, don't fixed-wait: swiftshader under load lags >350ms.
      for (let i = 0; i < 40; i++) {
        await new Promise(r => setTimeout(r, 100));
        out[mode] = document.getElementById("firstHint").textContent;
        if (want[mode].test(out[mode])) break;
      }
    }
    return out;
  });
  check("ui", "first prompt yields to manual tool, returns on Harvest (P0)",
    firstMode.water === "" && firstMode.sow === "" &&
    firstMode.harvest === "Tap to harvest",
    JSON.stringify(firstMode));
  // Guided first minute (2026-12-30): skip is one tap, harmony
  // preview factor is exposed and bonus-only on the fresh garden.
  const guideUi = await page.evaluate(() => {
    const B = window.__bloom;
    const empty = B.state.cells.find((c) => c.stage === "empty");
    const harmony = B.harmonyForCell(empty, "ichigo");
    const pill = document.getElementById("firstHint")
      .getBoundingClientRect();
    const skip = document.getElementById("guideSkip")
      .getBoundingClientRect();
    const chip = document.querySelector("#guideSkip .guideSkipChip")
      ?.getBoundingClientRect();
    const text = document.getElementById("firstHintText")
      .getBoundingClientRect();
    return {
      skipVisible: !document.getElementById("guideSkip").hidden,
      guideDone: B.state.guideDone,
      harmonyPct: harmony.speedPct,
      harmonyFactor: harmony.factor,
      skipInsidePill: skip.left >= pill.left && skip.right <= pill.right &&
        skip.top >= pill.top && skip.bottom <= pill.bottom,
      skipW: skip.width, skipH: skip.height,
      chipW: chip?.width ?? 0, chipH: chip?.height ?? 0,
      chipInsidePill: !!chip && chip.left >= pill.left &&
        chip.right <= pill.right && chip.top >= pill.top &&
        chip.bottom <= pill.bottom,
      pillH: pill.height,
      leftInset: text.left - pill.left,
      rightInset: chip ? pill.right - chip.right : -1,
      textChipGap: chip ? chip.left - text.right : -1,
      hintVisibility: getComputedStyle(document.getElementById("hint"))
        .visibility,
      hintOpacity: getComputedStyle(document.getElementById("hint"))
        .opacity,
    };
  });
  check("ui", "guide skip visible on fresh garden",
    guideUi.skipVisible && guideUi.guideDone === 0,
    JSON.stringify(guideUi));
  check("ui", "guide skip x on 36px chip in pill, 44px hit, insets",
    guideUi.skipInsidePill && guideUi.skipW >= 44 && guideUi.skipH >= 44 &&
    guideUi.chipInsidePill && guideUi.chipW >= 34 && guideUi.chipW <= 38 &&
    guideUi.chipH >= 34 && guideUi.chipH <= 38 &&
    // Fix2 compact portrait pill: 48px tall, 14px left inset.
    guideUi.pillH >= 46 && guideUi.pillH <= 54 &&
    guideUi.leftInset >= 12 && guideUi.leftInset <= 20 &&
    guideUi.rightInset >= 6 && guideUi.rightInset <= 10 &&
    guideUi.textChipGap >= 10 && guideUi.textChipGap <= 14,
    JSON.stringify(guideUi));
  // One cue at a time: no fading ghost of the generic hint pill
  // over the guide card (reviewer P1, b15 shot).
  check("ui", "generic hint fully hidden while guide up (one cue)",
    guideUi.hintVisibility === "hidden" && guideUi.hintOpacity === "0",
    JSON.stringify(guideUi));
  check("game", "harmony preview is bonus-only and exact",
    guideUi.harmonyPct > 0 && guideUi.harmonyFactor < 1 &&
    guideUi.harmonyPct ===
      Math.round((1 / guideUi.harmonyFactor - 1) * 100),
    JSON.stringify(guideUi));

  // clarity budgets (PR-143): garden is the hero at rest.
  const budgets = await page.evaluate(() => {
    const area = (el) => {
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return style.display === "none" || style.visibility === "hidden"
        ? 0 : r.width * r.height;
    };
    const chrome = area(document.querySelector(".hud"))
      + area(document.getElementById("bottom"));
    const words = [".hud", "#bottom", "#firstHint"]
      .map((sel) => document.querySelector(sel)?.innerText || "")
      .join(" ").split(/\s+/).filter(Boolean).length;
    return { chromeRatio: chrome / (innerWidth * innerHeight), words };
  });
  check("ui", "HUD+chrome <=25% of viewport at rest (PR-143)",
    budgets.chromeRatio <= 0.25, JSON.stringify(budgets));
  check("ui", "first-screen words <=24 labelled tools (PR-143)",
    budgets.words <= 24, `words=${budgets.words}`);
  // animation frame budget, headless only (PR-142): median rAF delta.
  // Device fps remains owed (PR-151); swiftshader is not a phone.
  // Best median of 3 windows: shared-CPU swiftshader cadence is
  // noisy under parallel load; device fps remains the real gate.
  const frameMs = await page.evaluate(async () => {
    const sample = () => new Promise((resolve) => {
      const deltas = []; let last = performance.now();
      const step = (now) => { deltas.push(now - last); last = now;
        if (deltas.length >= 90) { deltas.splice(0, 30);
          deltas.sort((a, b) => a - b);
          resolve(deltas[Math.floor(deltas.length / 2)]);
        } else requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    return Math.min(await sample(), await sample(), await sample());
  });
  check("ui", "swiftshader frame cadence regression guard <=350ms (PR-142, device fps owed)",
    frameMs <= 350, `median=${frameMs.toFixed(1)}ms`);

  // game: state, plant/water/harvest/buy loop in isolated garden
  const game = await page.evaluate(async () => {
    const B = window.__bloom, S = B.state, out = {};
    const waitIdle = async () => {
      for (let i = 0; i < 120 && (B.boy.task || B.boy.queue.length); i++)
        await new Promise(r => setTimeout(r, 100));
    };
    await waitIdle();
    out.cells = S.cells.length; out.coins0 = S.coins;
    const empty = S.cells.find(c => c.stage === "empty");
    const coinsAtPlant = S.coins;
    out.plantScheduled = empty ? B.plant(empty, "ichigo") : false;
    out.plantDeferred = !!empty && empty.stage === "empty"
      && S.coins === coinsAtPlant;
    await waitIdle();
    out.planted = !!empty && empty.stage === "sprout"
      && empty.crop === "ichigo" && S.coins < coinsAtPlant;
    // Water defers too: unwatered sprout stays dry until contact.
    out.waterScheduled = empty ? B.waterCell(empty, true) : false;
    out.waterDeferred = !!empty && !empty.watered;
    await waitIdle();
    out.watered = !!empty && !!empty.watered;
    // Pest + thirsty: one watering washes the pest AND waters, so a
    // pest arriving on a fresh sprout never eats the water tap.
    if (empty) { delete empty.watered; empty.pest = "rodent"; }
    out.pestWaterScheduled = empty ? B.waterCell(empty, true) : false;
    await waitIdle();
    out.pestWashedAndWatered = !!empty && !empty.pest && !!empty.watered;
    if (empty) { empty.stage = "ripe"; }
    const coinsBefore = S.coins;
    out.harvestScheduled = empty ? B.sell(empty) : false;
    out.harvestDeferred = !!empty && empty.stage === "ripe"
      && S.coins === coinsBefore;
    await waitIdle();
    out.harvested = !!empty && empty.stage !== "ripe";
    out.coinsUp = S.coins > coinsBefore;
    S.coins += 10000; const n0 = S.cells.length;
    out.bought = B.buyLand ? (B.buyLand(), S.cells.length > n0) : false;
    return out;
  });
  check("game", "starts with 9 plots", game.cells === 9, `cells=${game.cells}`);
  check("game", "plant mutation at boy contact, not on tap",
    game.plantScheduled && game.plantDeferred && game.planted, JSON.stringify(game));
  check("game", "water mutation at boy contact, not on tap",
    game.waterScheduled && game.waterDeferred && game.watered, JSON.stringify(game));
  check("game", "watering a pest crop washes pest and waters",
    game.pestWaterScheduled && game.pestWashedAndWatered, JSON.stringify(game));
  check("game", "harvest mutation at boy contact, earns coins",
    game.harvestScheduled && game.harvestDeferred && game.harvested
    && game.coinsUp, JSON.stringify(game));
  check("game", "buy plot expands garden", game.bought);

  // game: double-tap ripe Ichigo pays once, pending ring immediate
  const dbl = await page.evaluate(async () => {
    const B = window.__bloom, S = B.state, out = {};
    const waitIdle = async () => {
      for (let i = 0; i < 160 && (B.boy.task || B.boy.queue.length); i++)
        await new Promise(r => setTimeout(r, 100));
    };
    await waitIdle();
    const cell = S.cells[0];
    cell.crop = "ichigo"; cell.stage = "ripe";
    cell.harvestsLeft = 5; cell.harvestsUsed = 0; cell.watered = true;
    S.soldDay = new Date().toDateString(); S.soldCount = 99;
    S.soldSpecies = { ichigo: 99 };
    B.drawNow();
    out.expectedCoins = B.sellValue(cell); // exact payout incl. bonuses
    const coins0 = S.coins, ripe0 = S.cells.filter(c => c.stage === "ripe").length;
    out.first = B.sell(cell);
    out.pendingImmediate = B.isHarvestPending(cell);
    B.drawNow();
    out.ringDrawn = B.layers.entities.children.some(e =>
      e.children && e.children.some(k => k.label === "pendingHarvest"));
    out.second = B.sell(cell); // impatient second tap, boy en route
    out.coinsBeforeContact = S.coins === coins0;
    await waitIdle();
    out.coinsDelta = S.coins - coins0;
    out.ripeDelta = ripe0 - S.cells.filter(c => c.stage === "ripe").length;
    out.pendingCleared = !B.isHarvestPending(cell);
    out.stageAfter = cell.stage;
    return out;
  });
  check("game", "double-tap ripe crop: pending ring now, pays once at contact",
    dbl.first && dbl.second && dbl.pendingImmediate && dbl.ringDrawn
    && dbl.coinsBeforeContact && dbl.coinsDelta === dbl.expectedCoins
    && dbl.ripeDelta <= 1 && dbl.pendingCleared
    && dbl.stageAfter === "young", JSON.stringify(dbl));

  // game: Shiso unlocks at 14 plots with predecessors grown (mobile)
  const shiso = await page.evaluate(() => {
    const B = window.__bloom, S = B.state, out = {};
    const savedCells = S.cells, savedGrown = S.grownEver;
    S.grownEver = [...B.predecessors("shiso")];
    S.cells = savedCells.slice(0, 13);
    while (S.cells.length < 13) S.cells.push(
      { col: 20 + S.cells.length, row: 20, crop: null, stage: "empty" });
    out.lockedAt13 = !B.isUnlocked("shiso");
    out.reasonAt13 = B.unlockReason("shiso");
    S.cells.push({ col: 40, row: 20, crop: null, stage: "empty" });
    out.plots = S.cells.length;
    out.unlockedAt14 = B.isUnlocked("shiso");
    S.cells = savedCells; S.grownEver = savedGrown;
    return out;
  });
  check("game", "Shiso locked at 13 plots, unlocked at 14",
    shiso.lockedAt13 && shiso.plots === 14 && shiso.unlockedAt14
    && /14 plots/.test(shiso.reasonAt13), JSON.stringify(shiso));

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
  // Boy contact timing: deferred state change fires at tool contact
  // (sow 180ms into a 420ms beat), not on tap (PR-030/036/072).
  const contact = await page.evaluate(async () => {
    const B = window.__bloom, S = B.state;
    const waitIdle = async () => {
      for (let i = 0; i < 100 && (B.boy.task || B.boy.queue.length); i++)
        await new Promise(r => setTimeout(r, 100));
    };
    await waitIdle();
    const cell = S.cells[0];
    const out = { contacts: 0, contactAt: 0, completeAt: 0 };
    const t0 = performance.now();
    B.boyVisit(cell, "plant", "ichigo", {
      onContact: () => { out.contacts++; out.contactAt = performance.now() - t0; },
      onComplete: () => { out.completeAt = performance.now() - t0; },
    });
    out.immediate = out.contacts;
    for (let i = 0; i < 60 && !out.completeAt; i++)
      await new Promise(r => setTimeout(r, 100));
    out.poseAfter = B.boy.pose;
    out.actionAfter = B.boy.actionKind;
    return out;
  });
  check("characters", "boy state change at contact, not on tap",
    contact.immediate === 0 && contact.contacts === 1 && contact.contactAt >= 150,
    JSON.stringify(contact));
  check("characters", "sow beat settles after contact (420 total, headless-tolerant)",
    contact.completeAt - contact.contactAt >= 120 &&
    contact.completeAt - contact.contactAt <= 2000,
    JSON.stringify(contact));
  check("characters", "no tool/action after beat settles",
    contact.actionAfter === null, JSON.stringify(contact));
  // Animal-animal: resolve against a peer footprint (PR-034).
  const peer = await page.evaluate(() => {
    const B = window.__bloom;
    const cat = B.ANIMALS.find(a => a.kind === "cat");
    const bounds = B.gardenBounds();
    const dogAt = { kind: "dog", x: bounds.minX - 80, y: bounds.maxY + 80, scale: 1 };
    const pos = B.resolveAnimalPos(cat, { x: dogAt.x + 4, y: dogAt.y },
      bounds, [], [dogAt]);
    const rx = 36, ry = 13;
    const d = ((pos.x - dogAt.x) / rx) ** 2 + ((pos.y - dogAt.y) / ry) ** 2;
    return { pos, d };
  });
  check("characters", "animal-animal footprints do not overlap",
    peer.d >= 0.999, JSON.stringify(peer));

  // ui: HUD + seed sheet opens, ghost search/filter present
  await page.tap("#seedsBtn");
  await page.waitForFunction(() => document.getElementById("picker").contains(document.activeElement), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(300);
  const ui = await page.evaluate(() => ({
    picker: !!document.querySelector("#picker.open, #picker.show, .sheet.open"),
    cards: document.querySelectorAll(".seedCard").length,
    hud: !!document.getElementById("coinPill"),
  }));
  check("ui", "HUD present", ui.hud);
  check("ui", "seed tray opens with cards", ui.cards > 0, `cards=${ui.cards}`);
  const seedTitle = await page.evaluate(() =>
    [...document.querySelectorAll(".seedCard")]
      .every(c => !c.getAttribute("title")));
  check("ui", "seed cards carry no title-attribute name leak", seedTitle);
  // P1 ambiguity pass: visible labels and units everywhere.
  const p1 = await page.evaluate(() => {
    const txt = (sel) => document.querySelector(sel)?.textContent || "";
    return {
      tools: [...document.querySelectorAll("#bottom .toolLabel")]
        .map(e => e.textContent),
      units: txt(".pickerUnits"),
      detail: txt("#picker .seedDetail"),
      locked: txt("#picker .seedCard.locked .metaRow"),
      lockedDim: (() => { const ic = document.querySelector(
        "#picker .seedCard.locked > .icwrap");
        return ic ? { opacity: Number(getComputedStyle(ic).opacity),
          filter: getComputedStyle(ic).filter } : null; })(),
      badgeW: document.querySelector("#picker .seedCard .badgeTL")
        ?.getBoundingClientRect().width || 0,
      cardNames: [...document.querySelectorAll("#picker .seedCard")]
        .filter(c => c.style.display !== "none")
        .some(c => /Ichigo|Ajisai|Kabocha/.test(c.innerText)),
      tab: txt("#picker .groupTab.sel .tabLabel"),
      menuSvg: document.querySelectorAll("#menuSheet .menuSvg").length,
    };
  });
  check("ui", "toolbar buttons are labelled Seed/Plant/Water/Harvest",
    ["Seed", "Plant", "Water", "Harvest"]
      .every(t => p1.tools.includes(t)), JSON.stringify(p1.tools));
  // Content review 2026-12-28: icon-first tray, no legend or
  // economics words; coin/basket/lock/grid icons carry units,
  // aria labels carry the words.
  check("ui", "seed tray icon-first, no legend words",
    p1.units === "" && !/per harvest|cost|sell/.test(p1.detail) &&
    /^\d+$/.test(p1.locked.trim()),
    JSON.stringify(p1));
  check("ui", "locked seeds dimmed, badges legible, no card names",
    p1.lockedDim && p1.lockedDim.opacity <= 0.45 &&
    /grayscale\(1\)/.test(p1.lockedDim.filter) &&
    p1.badgeW >= 25 && !p1.cardNames,
    JSON.stringify(p1));
  // ux: seed tray geometry + modal behaviour (PR-069/PR-079)
  const tray = await page.evaluate(() => {
    const picker = document.getElementById("picker");
    const pr = picker.getBoundingClientRect();
    const full = [...document.querySelectorAll(".seedCard")]
      .filter(c => c.style.display !== "none")
      .filter(c => { const r = c.getBoundingClientRect();
        return r.top >= pr.top - 1 && r.bottom <= pr.bottom + 1; });
    return { full: full.length, pickerH: Math.round(pr.height),
      inert: document.getElementById("bottom").inert &&
        document.querySelector(".hud").inert,
      ariaModal: picker.getAttribute("aria-modal"),
      focusInside: picker.contains(document.activeElement) };
  });
  check("ui", "12 seed cards fully visible at 390x844", tray.full >= 12,
    JSON.stringify(tray));
  // Content review 2026-12-28: one glyph badge per card, no word
  // pill (aria carries it); detail collapses on scroll, Plant stays.
  const badges = await page.evaluate(() => {
    const cards = [...document.querySelectorAll("#picker .seedCard")]
      .filter(c => c.style.display !== "none");
    return {
      perCard: cards.map(c => c.querySelectorAll(".badgeTL,.badgeTR").length),
      words: cards.map(c => c.querySelector(".badgeWord")?.textContent || ""),
      badgeH: cards[0]?.querySelector(".badgeTL")?.getBoundingClientRect().height || 0,
    };
  });
  check("ui", "one glyph badge per seed card, no word pill",
    badges.perCard.every(n => n === 1) &&
    badges.words.every(w => w === "") && badges.badgeH >= 22,
    JSON.stringify(badges.words.slice(0, 8)) + ` h=${badges.badgeH}`);
  // Content review 2026-12-28: market badge is the % itself and
  // repeats in the detail chip when that seed is selected.
  // No badge this market window = nothing to explain (ambient deal).
  const bonusExplain = await page.evaluate(() => {
    const card = [...document.querySelectorAll("#picker .seedCard")]
      .find(c => c.style.display !== "none" &&
        c.querySelector(".marketBadge"));
    if (!card) return { badge: null, detail: "" };
    card._showDetail();
    return { badge: card.querySelector(".marketBadge").textContent,
      detail: document.querySelector("#picker .seedDetail").textContent };
  });
  check("ui", "market % badge repeats in detail",
    !bonusExplain.badge ||
    bonusExplain.detail.includes(bonusExplain.badge),
    JSON.stringify(bonusExplain));
  const expandedH = await page.evaluate(() =>
    document.querySelector("#picker .seedDetail").getBoundingClientRect().height);
  // For-you fits without scrolling now; browse a long tab instead.
  await page.tap('.groupTab[data-group="flower"]');
  await page.waitForTimeout(300);
  // Re-scroll while polling: one scrollTop write can land inside
  // the expand-suppress window or lag under load.
  await page.waitForFunction(() => {
    document.querySelector("#picker .pickerGrid").scrollTop = 300;
    return document.querySelector("#picker .seedDetail")
      .classList.contains("collapsed");
  }, null, { timeout: 6000 }).catch(() => {});
  const collapsed = await page.evaluate(() => {
    const d = document.querySelector("#picker .seedDetail");
    const plant = d.querySelector(".plantBtn").getBoundingClientRect();
    const picker = document.getElementById("picker").getBoundingClientRect();
    return { cls: d.classList.contains("collapsed"),
      h: Math.round(d.getBoundingClientRect().height),
      plantVisible: plant.top >= picker.top && plant.bottom <= picker.bottom
        && plant.height >= 44,
      toggle: d.querySelector(".detailToggle").textContent };
  });
  check("ui", "detail collapses on scroll, Plant CTA stays",
    collapsed.cls && collapsed.h <= 76 && collapsed.h < expandedH &&
    collapsed.plantVisible && /Details/.test(collapsed.toggle),
    JSON.stringify({ expandedH: Math.round(expandedH), ...collapsed }));
  await page.tap("#picker .seedDetail .detailToggle");
  await page.waitForTimeout(200);
  const reexpanded = await page.evaluate(() =>
    !document.querySelector("#picker .seedDetail").classList.contains("collapsed"));
  check("ui", "Details re-expands the pinned detail", reexpanded);
  // Reviewer b20261228-4 P1: locked CTA names the actual plot
  // threshold ("12 plots to unlock"), never bare "Grow", and the
  // collapsed bar keeps the name readable beside it.
  const lockedCta = await page.evaluate(() => {
    const card = [...document.querySelectorAll("#picker .seedCard.locked")]
      .find(c => c.style.display !== "none");
    if (!card) return null;
    card.click();
    const d = document.querySelector("#picker .seedDetail");
    const cta = d.querySelector(".plantBtn").textContent.trim();
    const meta = card.querySelector(".metaRow").textContent.trim();
    return { cta, meta };
  });
  await page.waitForFunction(() => {
    const grid = document.querySelector("#picker .pickerGrid");
    // Force a real scroll transition: assigning the same scrollTop
    // fires no scroll event, so the detail would never collapse.
    if (grid.scrollTop > 24) grid.scrollTop = 0;
    else grid.scrollTop = 300;
    return document.querySelector("#picker .seedDetail")
      .classList.contains("collapsed");
  }, null, { timeout: 6000 }).catch(() => {});
  const lockedBar = await page.evaluate(() => {
    const d = document.querySelector("#picker .seedDetail");
    const name = d.querySelector(".compactName");
    return { collapsed: d.classList.contains("collapsed"),
      h: Math.round(d.getBoundingClientRect().height),
      cta: d.querySelector(".plantBtn").textContent.trim(),
      name: name.textContent,
      nameTruncated: name.scrollWidth > name.clientWidth + 1 };
  });
  check("ui", "locked CTA shows actual plots-to-unlock threshold",
    !!lockedCta && /^\d+ plots to unlock$/.test(lockedCta.cta) &&
    lockedCta.cta.startsWith(lockedCta.meta.replace(/[^0-9]/g, "") + " plots") &&
    lockedBar.collapsed && lockedBar.cta === lockedCta.cta &&
    lockedBar.h <= 76 && !lockedBar.nameTruncated,
    JSON.stringify({ ...lockedCta, ...lockedBar }));
  // Focus must be inside at open (tray) and still inside after the
  // scroll/collapse interactions above; re-measure rather than
  // trusting the stale tray snapshot alone.
  const pickerFocusNow = await page.evaluate(() =>
    document.getElementById("picker").contains(document.activeElement));
  check("ui", "picker is modal: inert background, focus inside",
    tray.inert && tray.ariaModal === "true" && tray.focusInside &&
    pickerFocusNow,
    JSON.stringify({ ...tray, pickerFocusNow }));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(350);
  const pickerClosed = await page.evaluate(() => ({
    open: document.getElementById("picker").classList.contains("open"),
    inert: document.getElementById("bottom").inert,
    focus: document.activeElement && document.activeElement.id }));
  check("ui", "Escape closes picker, inert clears, focus returns",
    !pickerClosed.open && !pickerClosed.inert &&
    pickerClosed.focus === "seedsBtn", JSON.stringify(pickerClosed));
  const channel = await page.evaluate(() => {
    const B = window.__bloom, S = B.state;
    const cell = S.cells.find(c => c.stage === "empty");
    const keep = { ...cell };
    Object.assign(cell, { crop: null, stage: "empty", type: "irrigation" });
    B.openSeedPickerForCell(S.cells.indexOf(cell));
    const head = document.querySelector(".pickerHead b")?.textContent;
    const msg = document.querySelector(".pickerMsg")?.textContent || "";
    const filter = document.querySelector(".seedFilter")?.value;
    const keepGrown = S.grownEver;
    S.grownEver = Object.keys(B.CROPS);
    const pad = [];
    while (S.cells.length < 70) {
      const dummy = { col: 90 + pad.length, row: 90, crop: null,
        stage: "empty", type: "soil" };
      pad.push(dummy); S.cells.push(dummy);
    }
    const irrigationOnChannel = B.canPlant(cell, "wasabi");
    S.cells.length -= pad.length;
    S.grownEver = keepGrown;
    Object.assign(cell, keep);
    return { head, msg, filter, ok: irrigationOnChannel.ok,
      reason: irrigationOnChannel.reason };
  });
  check("ui", "channel preset: infrastructure, plant beside it",
    channel.head === "Beside the channel"
    && /beside it/.test(channel.msg) && /next to the channel/.test(channel.msg)
    && channel.filter === "tile:irrigation" && channel.ok === false
    && /soil by a channel/.test(channel.reason), JSON.stringify(channel));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(350);
  // sheet: inert + Tab trap + Escape + focus return
  await page.tap("#menuBtn");
  // Poll for focus to land inside, don't fixed-wait: under load the
  // swiftshader main thread starves focus timers/keydown handlers
  // (2026-12-31 0358b: focus still on body after 20 Tabs at load
  // 7.65; same check passed at load ~1.5). Final assert unchanged.
  await page.waitForFunction(() => document.getElementById("menuSheet")
    .contains(document.activeElement), null, { timeout: 10000 })
    .catch(() => {});
  for (let i = 0; i < 20; i++) await page.keyboard.press("Tab");
  await page.waitForFunction(() => document.getElementById("menuSheet")
    .contains(document.activeElement), null, { timeout: 5000 })
    .catch(() => {});
  const sheetTrap = await page.evaluate(() => ({
    open: document.getElementById("menuSheet").classList.contains("open"),
    inert: document.getElementById("bottom").inert,
    focusInside: document.getElementById("menuSheet")
      .contains(document.activeElement),
    focus: document.activeElement &&
      (document.activeElement.id ||
        String(document.activeElement.className)) }));
  check("ui", "sheet traps Tab with inert background",
    sheetTrap.open && sheetTrap.inert && sheetTrap.focusInside,
    JSON.stringify(sheetTrap));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(350);
  const sheetClosed = await page.evaluate(() => ({
    open: !!document.querySelector(".sheet.open"),
    inert: document.getElementById("bottom").inert,
    focus: document.activeElement && document.activeElement.id }));
  check("ui", "Escape closes sheet, focus returns to menu button",
    !sheetClosed.open && !sheetClosed.inert && sheetClosed.focus === "menuBtn",
    JSON.stringify(sheetClosed));
  // wrong tap: ripe crop in water mode, no modal, no state change.
  // Retry for up to ~2s: a discovery toast suppresses taps for
  // 450ms (progression), and one suppressed tap is correct player
  // behaviour, not a missing label. Diagnostics name any diversion
  // (pet/postbox/sign stealing the tile) if it still fails.
  const wrong = await page.evaluate(async () => {
    const B = window.__bloom, S = B.state;
    // No pest/droplet steal anywhere: a neighbour's pest badge can
    // cover this tile's centre and turn the tap into a scare.
    S.cells.forEach(c => { c.watered = true; delete c.pest; });
    B.setBoyMode("water", true); B.frameGarden(false); B.drawNow();
    // Pick a tile whose centre actually picks itself in the current
    // (grown, cumulative) garden instead of assuming cells[0].
    let cell = null, sp = null;
    for (let i = 0; i < S.cells.length && !cell; i++) {
      const c = B.cellCentre(S.cells[i]), p = B.toScreen(c[0], c[1]);
      if (p[0] < 60 || p[0] > 330 || p[1] < 150 || p[1] > 650) continue;
      const w = B.toWorld(p[0], p[1]);
      if (B.cellAt(w[0], w[1]) === i) { cell = S.cells[i]; sp = p; }
    }
    cell = cell || S.cells[0];
    cell.crop = "ichigo"; cell.stage = "ripe"; cell.watered = true;
    B.drawNow();
    const coins = S.coins;
    if (!sp) { const c = B.cellCentre(cell); sp = B.toScreen(c[0], c[1]); }
    const w = B.toWorld(sp[0], sp[1]);
    const diag = { mode: B.boyMode, sp: sp.map(Math.round),
      cellAt: B.cellAt(w[0], w[1]),
      petAt: B.petAt ? B.petAt(w[0], w[1]) : null,
      sign: !!B.signAt(w[0], w[1], 0), nameSign: !!B.nameSignAt(w[0], w[1]) };
    // One transient message: put a toast and the hint pill up
    // first (the reviewer shot had "All watered" over the label).
    B.clearToast();
    B.toast("All watered", "droplet");
    const hintEl = document.getElementById("hint");
    hintEl.textContent = "All watered";
    hintEl.style.opacity = "1";
    let label = "", shown = false;
    for (let i = 0; i < 20 && !shown; i++) {
      B.tap(sp[0], sp[1]);
      label = document.querySelector("#wrongTap .wrongWords").textContent;
      shown = document.getElementById("wrongTap").classList.contains("label");
      if (!shown) await new Promise(r => setTimeout(r, 100));
    }
    // Let the .3s opacity transitions settle; label holds 1.4s.
    await new Promise(r => setTimeout(r, 400));
    const labelStillShown =
      document.getElementById("wrongTap").classList.contains("label");
    const hintOpacity = getComputedStyle(hintEl).opacity;
    const toastOpacity =
      getComputedStyle(document.getElementById("toast")).opacity;
    // Symmetrically, a fresh toast dismisses the tile label.
    B.toast("Fresh note", "signpost");
    const labelAfterToast =
      document.getElementById("wrongTap").classList.contains("label");
    const toastShownAfter =
      document.getElementById("toast").classList.contains("show");
    const result = { coinsSame: S.coins === coins,
      sheet: !!document.querySelector(".sheet.open"),
      label, shown, ...diag, labelStillShown, hintOpacity,
      toastOpacity, labelAfterToast, toastShownAfter,
      toast: document.getElementById("toast").textContent };
    B.clearToast();
    B.hidePicker(); // a diverted tap may have opened it; don't leak
    return result;
  });
  check("ui", "wrong tap: outline label, no modal, no state change",
    wrong.coinsSame && !wrong.sheet && wrong.shown &&
    wrong.label.split(" ").length <= 5, JSON.stringify(wrong));
  check("ui", "wrong tap label alone: hint+toast suppressed, Harvest copy",
    wrong.labelStillShown && wrong.label === "Ripe · tap Harvest" &&
    wrong.hintOpacity === "0" && wrong.toastOpacity === "0" &&
    !wrong.labelAfterToast && wrong.toastShownAfter,
    JSON.stringify(wrong));
  // dense tap targeting (PR-071): ripe neighbours must not steal a
  // Plant tap on the empty tile beside them; Harvest body still wins
  // over the empty tile behind it.
  const denseTap = await page.evaluate(() => {
    const B = window.__bloom, S = B.state;
    const saved = JSON.stringify(S.cells);
    S.cells.forEach((c) => {
      const centre = c.col === 1 && c.row === 1;
      if (centre) { c.crop = null; c.stage = "empty"; c.watered = false; }
      else {
        c.crop = (c.col + c.row) % 2 ? "ajisai" : "ichigo";
        c.stage = "ripe"; c.watered = true;
      }
      delete c.pest;
    });
    B.setArmed("ajisai"); B.setBoyMode("sow", true);
    const centre = S.cells.find((c) => c.col === 1 && c.row === 1);
    const ci = S.cells.indexOf(centre), cc = B.cellCentre(centre);
    let plantWins = 0, total = 0;
    for (let dy = -20; dy <= 20; dy += 4)
      for (let dx = -44; dx <= 44; dx += 4) {
        if (Math.abs(dx) / 48 + Math.abs(dy) / 24 > 0.92) continue;
        total++;
        if (B.cellAt(cc[0] + dx, cc[1] + dy) === ci) plantWins++;
      }
    B.setBoyMode("harvest", true);
    const ripe = S.cells.find((c) => c.col === 1 && c.row === 0);
    const rc = B.cellCentre(ripe);
    const harvestCentre = B.cellAt(rc[0], rc[1]) === S.cells.indexOf(ripe);
    const bodyHit = B.cellAt(cc[0], cc[1] + 8);
    const harvestBody = bodyHit >= 0 && S.cells[bodyHit].stage === "ripe";
    S.cells = JSON.parse(saved); B.drawNow();
    return { plantWins, total, harvestCentre, harvestBody };
  });
  check("ui", "dense garden: Plant tap reaches empty tile, Harvest body wins",
    denseTap.plantWins === denseTap.total && denseTap.total > 100 &&
    denseTap.harvestCentre && denseTap.harvestBody,
    JSON.stringify(denseTap));
  // pan threshold: 6px drag is a tap, 12px drag pans (PR-071)
  const pan = await page.evaluate(() => {
    const B = window.__bloom, cv = document.getElementById("c");
    let pt = null;
    for (let y = 140; y < 620 && !pt; y += 20)
      for (let x = 30; x < 370; x += 20) {
        const w = B.toWorld(x, y);
        if (B.cellAt(w[0], w[1]) < 0 && !B.signAt(w[0], w[1], -1) &&
            !B.nameSignAt(w[0], w[1])) { pt = [x, y]; break; }
      }
    if (!pt) return { found: false };
    const drag = (dx) => {
      const before = { ...B.state.cam };
      const ev = (type, x) => cv.dispatchEvent(new PointerEvent(type,
        { clientX: x, clientY: pt[1], pointerType: "mouse", bubbles: true }));
      ev("pointerdown", pt[0]); ev("pointermove", pt[0] + dx);
      ev("pointerup", pt[0] + dx);
      return Math.hypot(B.state.cam.x - before.x, B.state.cam.y - before.y);
    };
    return { found: true, tapMove: drag(6), panMove: drag(12),
      ackAt: window.__bloomTapAckAt > 0 };
  });
  check("ui", "tap under 8px does not pan, 12px drag pans",
    pan.found && pan.tapMove === 0 && pan.panMove > 0 && pan.ackAt,
    JSON.stringify(pan));

  // market/pests: offer + pest APIs deterministic, no crash
  const market = await page.evaluate(() => {
    const B = window.__bloom;
    return { offer: typeof B.marketOffer === "function" ? !!B.marketOffer() || true : false,
      pests: B.PESTS ? Object.keys(B.PESTS).length : 0 };
  });
  check("market", "market offer API", market.offer);
  check("market", "pest catalogue present", market.pests >= 5, `pests=${market.pests}`);


  // systems batch B: ambient market, no demand penalty, dog scope,
  // request animals, daily toy, shared-link dev-fast guard
  const systems = await page.evaluate(async () => {
    const B = window.__bloom, S = B.state, out = {};
    B.syncMarket();
    const btn = document.getElementById("marketBtn");
    out.badgeCalm = !btn.classList.contains("urgent") &&
      !/\d+:\d\d/.test(btn.textContent) &&
      !/left/.test(btn.getAttribute("aria-label") || "");
    if (B.marketOffer()) {
      B.showMarket();
      const body = document.getElementById("marketBody").textContent;
      out.sheetCalm = !/Ends in|timer|Too late/.test(body) &&
        !document.getElementById("marketCountdown");
      B.closeSheets();
    } else out.sheetCalm = true; // gap: badge hidden, nothing owed
    const cell = S.cells[0];
    Object.assign(cell, { crop: "ichigo", stage: "ripe" });
    S.soldCount = 999; S.soldSpecies = { ichigo: 999 };
    const preview = B.sellValue(cell), coins0 = S.coins;
    B.sell(cell);
    for (let i = 0; i < 120 && (B.boy.task || B.boy.queue.length); i++)
      await new Promise(r => setTimeout(r, 100));
    out.noDemandPenalty = S.coins - coins0 === preview;
    const deterOutcomes = (kind) => {
      const seen = new Set();
      for (let w = 0; w < 40; w++)
        for (let col = 0; col < 10; col++)
          seen.add(B.PESTS[kind].deter({ col, row: col % 4 },
            Date.now() + w * 6 * 3600e3));
      return seen.has(true) && seen.has(false);
    };
    out.dogPartialRodent = deterOutcomes("rodent");
    out.dogPartialBoar = deterOutcomes("boar");
    while (S.cells.length < 10) S.cells.push(
      { col: S.cells.length, row: 9, crop: null, stage: "empty", type: "soil" });
    S.requestIndex = 1; // Cat: shiso or two herbs
    Object.assign(S.cells[0], { crop: "shiso", stage: "young" });
    Object.assign(S.cells[1], { crop: "aojiso", stage: "young" });
    out.catRequestReady = B.requestReady();
    out.catFavour = B.favourFor("cat");
    S.requestIndex = 5; // Rabbit: two leafy greens
    Object.assign(S.cells[0], { crop: "mizuna", stage: "young" });
    Object.assign(S.cells[1], { crop: "komatsuna", stage: "young" });
    out.rabbitRequestReady = B.requestReady();
    S.requestIndex = 0;
    const packets0 = S.packets || 0;
    for (let i = 0; i < 12; i++) B.dailyBloom(i);
    out.dailyNoPacket = (S.packets || 0) === packets0;
    return out;
  });
  check("market", "badge has no countdown or urgent pulse", systems.badgeCalm);
  check("market", "deal sheet has no countdown pressure", systems.sheetCalm);
  check("game", "no demand-cap penalty after heavy selling",
    systems.noDemandPenalty);
  check("market", "dog deters some rodents, rodents reachable",
    systems.dogPartialRodent);
  check("market", "dog deters some boar, boar reachable",
    systems.dogPartialBoar);
  check("game", "cat request can become ready", systems.catRequestReady);
  check("game", "cat favour names the wanted plant",
    systems.catFavour && systems.catFavour.plant === "shiso" &&
    systems.catFavour.ready === true,
    JSON.stringify(systems.catFavour));
  check("game", "rabbit request can become ready", systems.rabbitRequestReady);
  check("game", "daily patch grid grants no packet", systems.dailyNoPacket);

  // shared ?dev=fast link without the local flag: real growth only
  const sharedCtx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  const sharedPage = await sharedCtx.newPage();
  await sharedPage.goto(`${base}/index.html?dev=fast`,
    { waitUntil: "domcontentloaded" });
  await sharedPage.waitForFunction(() => window.__pixiReady
    && window.__bloom && window.__bloom.state, null, { timeout: 40000 });
  const sharedGrowMs = await sharedPage.evaluate(async () => {
    const B = window.__bloom;
    const empty = B.state.cells.find(c => c.stage === "empty");
    const before = Date.now();
    B.plant(empty, "ichigo");
    for (let i = 0; i < 300 && empty.stage === "empty"; i++)
      await new Promise(r => setTimeout(r, 100));
    return empty.ripeAt - empty.plantedAt; // contact delay excluded
  });
  check("game", "shared dev link cannot fast-grow a real garden",
    sharedGrowMs > 0 && sharedGrowMs <= 15000, `growMs=${sharedGrowMs}`);
  await sharedCtx.close();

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

  // cloud-test fixes: postcard draws (texture source, not boolean
  // atlas flag), preview+buttons fit sheet, pan clamp symmetric,
  // menu bottom unmasked, seed grid drag-scrolls, handle drags,
  // stale tutorial text cleared for screen readers.
  const cloud = await page.evaluate(async () => {
    const B = window.__bloom, out = {};
    // Hold PNG encode so the Making state is observable: exactly
    // one Making indicator, buttons keep their real labels.
    const origToBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (cb, ...a) {
      setTimeout(() => origToBlob.call(this, cb, ...a), 2500); };
    B.postcard();
    for (let i = 0; i < 80 &&
      !document.getElementById("postcardSheet").classList.contains("open"); i++)
      await new Promise(r => setTimeout(r, 100));
    out.makingTexts = ["postcardShareBtn", "postcardDownloadBtn",
      "postcardCopyBtn", "postcardLinkText"]
      .map(id => document.getElementById(id).textContent);
    out.makingCount = out.makingTexts
      .filter(t => /Making/.test(t)).length;
    out.shareWhileMaking = document.getElementById("postcardShareBtn")
      .disabled;
    HTMLCanvasElement.prototype.toBlob = origToBlob;
    // Headless swiftshader PNG encode of the 1080x1350 card is slow
    // and variable (probe 2026-12-31: blob at 15.3s first run, ~5.5s
    // after, incl. the 2.5s stub). Preview + share link are already
    // live by design; wait out the background encode, same assert.
    for (let i = 0; i < 240 && !(B.postcardState && B.postcardState.blob); i++)
      await new Promise(r => setTimeout(r, 100));
    const sheet = document.getElementById("postcardSheet");
    const prev = document.getElementById("postcardPreview");
    const btn = document.getElementById("postcardShareBtn");
    out.postcardBlob = !!(B.postcardState && B.postcardState.blob);
    out.postcardQr = B.postcardState.qrModules > 0;
    out.postcardText = document.getElementById("postcardLinkText").textContent;
    out.postcardTitle = document.getElementById("postcardTitle").textContent;
    document.getElementById("postcardCopyBtn").click();
    await new Promise(r=>setTimeout(r,300));
    out.copyBtn = document.getElementById("postcardCopyBtn").textContent;
    out.copyNote = document.getElementById("postcardLinkText").textContent;
    document.getElementById("installBtn").click(); await new Promise(r=>setTimeout(r,100));
    const installSheet = document.getElementById("installSheet");
    out.installNote = installSheet.textContent;
    out.installOpen = installSheet.classList.contains("open");
    out.installHeight = installSheet.getBoundingClientRect().height;
    out.installAddButton = !!installSheet.querySelector("#installNowBtn,.bigbtn");
    out.toastZ = Number(getComputedStyle(document.getElementById("toast")).zIndex);
    out.sheetZ = Number(getComputedStyle(sheet).zIndex);
    const hintEl = document.getElementById("hint");
    hintEl.textContent = "Tap thirsty crop \u00b7 1"; hintEl.style.opacity = 1;
    B.state.cells.forEach(c => { if (c.crop) c.watered = true; });
    // Hint is mode-aware: "All watered" only shows in water mode.
    // Earlier checks leave the boy in harvest mode, so set it here
    // instead of depending on check order.
    B.setBoyMode("water", true);
    B.drawNow();
    out.thirstyHint = hintEl.textContent;
    out.waterBadge = document.querySelector(".modeBtn[data-mode='water'] .badge").textContent;
    out.previewFits = prev.getBoundingClientRect().bottom <=
      sheet.getBoundingClientRect().bottom &&
      btn.getBoundingClientRect().bottom <=
      sheet.getBoundingClientRect().bottom + 1;
    // Toast feedback must not leak into the next sheet open.
    const feedback = sheet.querySelector(".sheetFeedback");
    if (feedback) feedback.textContent = "stale toast";
    B.closeSheets();
    B.openSheet("postcardSheet");
    out.feedbackCleared = !feedback || feedback.textContent === "";
    B.closeSheets();
    const cam = B.state.cam, b = B.gardenBounds();
    cam.x = -99999; cam.y = -99999; B.clampCam();
    const lo = { x: cam.x, y: cam.y };
    cam.x = 99999; cam.y = 99999; B.clampCam();
    out.panSymX = Math.abs((lo.x - b.minX) + (cam.x - b.maxX)) < 2 ||
      lo.x === cam.x;
    out.panRange = { lo, hi: { x: cam.x, y: cam.y }, b };
    B.frameGarden(false);
    document.getElementById("menuBtn").click();
    const menu = document.getElementById("menuSheet");
    out.menuMask = getComputedStyle(menu).maskImage;
    out.menuMaxH = parseFloat(getComputedStyle(menu).maxHeight);
    B.closeSheets();
    B.showPicker(null);
    await new Promise(r => setTimeout(r, 350));
    document.querySelector('.groupTab[data-group="flower"]')?.click();
    const seedFilter = document.querySelector(".seedFilter");
    if (seedFilter) { seedFilter.value = "all";
      seedFilter.dispatchEvent(new Event("change", { bubbles: true })); }
    await new Promise(r => setTimeout(r, 150));
    const tabs = document.querySelector(".groupTabs");
    out.tabsFit = tabs.scrollWidth <= tabs.clientWidth + 1;
    const grid = document.querySelector(".pickerGrid");
    out.gridMask = getComputedStyle(grid).maskImage;
    out.gridVisible = grid.getBoundingClientRect().height > 80 &&
      !!grid.querySelector(".seedCard");
    out.gridScrollable = grid.scrollHeight > grid.clientHeight;
    grid.scrollTop = 0;
    const gr = grid.getBoundingClientRect();
    const opts = { bubbles: true, pointerType: "mouse",
      clientX: gr.left + 60, clientY: gr.top + 160 };
    grid.dispatchEvent(new PointerEvent("pointerdown", opts));
    grid.dispatchEvent(new PointerEvent("pointermove",
      { ...opts, clientY: gr.top + 60 }));
    grid.dispatchEvent(new PointerEvent("pointerup",
      { ...opts, clientY: gr.top + 60 }));
    out.gridDragScrolled = grid.scrollTop > 50;
    const handle = document.querySelector("#picker .handle");
    out.handleH = handle.getBoundingClientRect().height;
    const hr = handle.getBoundingClientRect();
    const hopts = { bubbles: true, pointerType: "mouse",
      clientX: hr.left + hr.width / 2, clientY: hr.top + 10 };
    handle.dispatchEvent(new PointerEvent("pointerdown", hopts));
    handle.dispatchEvent(new PointerEvent("pointermove",
      { ...hopts, clientY: hr.top + 140 }));
    handle.dispatchEvent(new PointerEvent("pointerup",
      { ...hopts, clientY: hr.top + 140 }));
    await new Promise(r => setTimeout(r, 350));
    out.handleClosed = !document.getElementById("picker")
      .classList.contains("open");
    const fh = document.getElementById("firstHint");
    out.hintStale = fh.textContent === "" ||
      fh.getAttribute("aria-hidden") === "true" ||
      fh.classList.contains("show");
    return out;
  });
  check("save", "postcard generates blob + QR, preview fits sheet",
    cloud.postcardBlob && cloud.postcardQr && cloud.previewFits &&
    !/failed/.test(cloud.postcardText), JSON.stringify(cloud));
  check("ui", "postcard one Making, share link live, no toast leak",
    cloud.makingCount === 1 && cloud.shareWhileMaking === false &&
    cloud.feedbackCleared, JSON.stringify(cloud.makingTexts));
  check("ui", "pan clamp symmetric / pinned centre",
    cloud.panSymX, JSON.stringify(cloud.panRange));
  check("ui", "menu bottom unmasked, tall sheet",
    cloud.menuMask === "none" && cloud.menuMaxH > 700,
    `${cloud.menuMask} ${cloud.menuMaxH}`);
  check("ui", "seed grid drag-scrolls, handle 44px drag closes",
    cloud.gridScrollable && cloud.gridDragScrolled &&
    cloud.handleH >= 14 && cloud.handleClosed, JSON.stringify(cloud));
  check("ui", "iPhone b22 seed tabs fit, grid unmasked, copy confirms",
    cloud.tabsFit && cloud.gridMask === "none" && cloud.gridVisible &&
    /copied/.test(cloud.copyBtn) && /copied/.test(cloud.copyNote),
    JSON.stringify(cloud));
  check("ui", "tutorial hint not stale for screen readers",
    cloud.hintStale);
  check("ui", "iPhone b19 postcard/install/thirsty feedback visible",
    cloud.postcardTitle === "Postcard" &&
    /Share/.test(cloud.installNote) &&
    /Add to Home Screen/.test(cloud.installNote) &&
    cloud.installOpen && !cloud.installAddButton &&
    cloud.installHeight < 220 &&
    cloud.toastZ > cloud.sheetZ &&
    cloud.thirstyHint === "All watered" && cloud.waterBadge === "0",
    JSON.stringify(cloud));


  // OD-9: real drag-to-close on all sheets (menu sample + settle)
  const sheetDrag = await page.evaluate(async () => {
    const B = window.__bloom, out = { handles: 0, sheets: 0 };
    document.querySelectorAll(".sheet").forEach((el) => {
      out.sheets++;
      const h = el.querySelector(":scope > .handle");
      if (h && h.getBoundingClientRect().height >= 0) out.handles++;
    });
    const drag = async (id, dy) => {
      B.openSheet(id);
      await new Promise(r => setTimeout(r, 300));
      const el = document.getElementById(id);
      const h = el.querySelector(":scope > .handle");
      out[id + "HandleH"] = h.getBoundingClientRect().height;
      const r = h.getBoundingClientRect();
      const o = { bubbles: true, pointerType: "touch", pointerId: 7,
        clientX: r.left + r.width / 2, clientY: r.top + 20 };
      h.dispatchEvent(new PointerEvent("pointerdown", o));
      h.dispatchEvent(new PointerEvent("pointermove",
        { ...o, clientY: o.clientY + dy }));
      out[id + "Follows"] = el.style.transform.includes(dy + "px");
      await new Promise(r2 => setTimeout(r2, 160));
      h.dispatchEvent(new PointerEvent("pointerup",
        { ...o, clientY: o.clientY + dy }));
      await new Promise(r2 => setTimeout(r2, 300));
      return el.classList.contains("open");
    };
    out.menuSettles = await drag("menuSheet", 40);
    B.closeSheets();
    out.menuCloses = !(await drag("menuSheet", 130));
    out.howToCloses = !(await drag("howToSheet", 130));
    out.plantCloses = !(await drag("plantSheet", 130));
    return out;
  });
  check("ui", "all sheets handle + drag closes, short drag settles",
    sheetDrag.handles === sheetDrag.sheets && sheetDrag.sheets >= 15 &&
    sheetDrag.menuSheetHandleH >= 44 && sheetDrag.menuSheetFollows &&
    sheetDrag.menuSettles && sheetDrag.menuCloses &&
    sheetDrag.howToCloses && sheetDrag.plantCloses,
    JSON.stringify(sheetDrag));

  // Land sheet P1s: can't-afford delta shows balance + shortfall,
  // tapping a choice label pill selects that choice, candidate
  // targets >=44px, affordable delta shows balance -> after.
  const landPoor = await page.evaluate(async () => {
    const B = window.__bloom, S = B.state, out = { coins0: S.coins };
    B.closeSheets();
    await new Promise(r => setTimeout(r, 300));
    S.coins = 7;
    B.openLand();
    // Wait for the sheet slide-up to settle inside the viewport
    // before recording pill tap points (450ms is not enough
    // under load; taps below the fold select nothing).
    for (let i = 0; i < 300; i++) {
      const mr = document.getElementById("landMap")
        .getBoundingClientRect();
      const seg = document.querySelector("#landChoices .landChoice")
        .getBoundingClientRect();
      if (mr.top >= 0 && mr.bottom <= window.innerHeight &&
        seg.bottom <= window.innerHeight) break;
      await new Promise(r => setTimeout(r, 100));
    }
    out.price = Number(document.getElementById("landPrice")
      .textContent.replace(/[^0-9]/g, ""));
    out.delta = document.getElementById("landDelta")
      .textContent.trim().replace(/\s+/g, " ");
    out.buyDisabled = document.getElementById("buyBtn").disabled;
    out.buyText = document.getElementById("buyBtn")
      .textContent.trim().replace(/\s+/g, " ");
    out.buyBg = getComputedStyle(document.getElementById("buyBtn"))
      .backgroundColor;
    const map = document.getElementById("landMap");
    const mr = map.getBoundingClientRect();
    out.pills = [...map.querySelectorAll(".landCell.cand")].map(b => {
      const r = b.getBoundingClientRect();
      return { x: mr.left + map.clientLeft + Number(b.dataset.pillX),
        y: mr.top + map.clientTop + Number(b.dataset.pillY),
        w: r.width, h: r.height, label: b.dataset.label };
    });
    out.segs = [...document.querySelectorAll("#landChoices .landChoice")]
      .map(b => { const r = b.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2,
          w: r.width, h: r.height, text: b.textContent.trim(),
          pressed: b.getAttribute("aria-pressed") }; });
    out.moneyLabels = [...document.querySelectorAll(".landMoneyLabel")]
      .map(el => el.textContent.trim());
    out.chips = document.getElementById("landChips")
      .textContent.trim().replace(/\s+/g, " ");
    const chipEl = document.querySelector("#landChips .chip");
    out.chipH = chipEl ? chipEl.getBoundingClientRect().height : 0;
    out.chipBorder = chipEl
      ? getComputedStyle(chipEl).borderTopWidth : "";
    out.chipBeeSvg = !!document.querySelector("#landChips .chip svg");
    return out;
  });
  check("ui", "land poor delta shows balance and shortfall",
    landPoor.price > 7 && /(^|\s)7\s*$/.test(landPoor.delta) &&
    !landPoor.delta.includes("need") &&
    landPoor.buyDisabled &&
    landPoor.buyText.includes(
      "Need " + (landPoor.price - 7).toLocaleString() +
      " more coins") &&
    !landPoor.buyText.includes("Buy"),
    JSON.stringify(landPoor));
  const pillSelects = [];
  for (let i = 0; i < landPoor.pills.length; i++) {
    await page.touchscreen.tap(landPoor.pills[i].x, landPoor.pills[i].y);
    await page.waitForTimeout(200);
    pillSelects.push(await page.evaluate(() =>
      [...document.querySelectorAll("#landMap .landCell.cand")]
        .findIndex(b => b.classList.contains("sel"))));
  }
  check("ui", "tapping each land label pill selects that choice",
    landPoor.pills.length >= 2 &&
    pillSelects.every((sel, i) => sel === i),
    JSON.stringify({ pills: landPoor.pills, pillSelects }));
  check("ui", "land candidate targets at least 44px",
    landPoor.pills.length >= 2 &&
    landPoor.pills.every(p => p.w >= 44 && p.h >= 44),
    JSON.stringify(landPoor.pills));
  check("ui", "land segmented choices are 44px with one pressed",
    landPoor.segs.length === landPoor.pills.length &&
    landPoor.segs.every(s => s.h >= 44 && s.w >= 44) &&
    landPoor.segs.filter(s => s.pressed === "true").length === 1,
    JSON.stringify(landPoor.segs));
  check("ui", "land segmented order matches preview pill order",
    landPoor.segs.map(s => s.text.replace(/^\u2713\s*/, "")).join("|") ===
    [...landPoor.pills].sort((a, b) => a.x - b.x)
      .map(p => p.label).join("|"),
    JSON.stringify({ segs: landPoor.segs, pills: landPoor.pills }));
  const segTap = landPoor.segs[landPoor.segs.length - 1];
  await page.touchscreen.tap(segTap.x, segTap.y);
  await page.waitForTimeout(200);
  const segSelected = await page.evaluate(() =>
    [...document.querySelectorAll("#landChoices .landChoice")]
      .findIndex(b => b.getAttribute("aria-pressed") === "true"));
  check("ui", "tapping a segmented land choice selects it",
    segSelected === landPoor.segs.length - 1,
    JSON.stringify({ segTap, segSelected }));
  check("ui", "land price and balance carry plain labels",
    landPoor.moneyLabels.join("|") === "Price|You have",
    JSON.stringify(landPoor.moneyLabels));
  check("ui", "land unlock chip leads with its verb",
    !/Bee visitor/.test(landPoor.chips) ||
    /(This plot unlocks:|Unlocks in \d+ plots:)/.test(landPoor.chips),
    landPoor.chips);
  // Info chips stay flat tags under the touch floor (not tappable
  // looking); a bee unlock shows the bee glyph, not a flower.
  check("ui", "land chips are flat info tags, bee glyph for bee",
    landPoor.chipH > 0 && landPoor.chipH < 44 &&
    landPoor.chipBorder === "0px" &&
    (!/Bee visitor/.test(landPoor.chips) || landPoor.chipBeeSvg),
    JSON.stringify({ h: landPoor.chipH, border: landPoor.chipBorder,
      beeSvg: landPoor.chipBeeSvg, chips: landPoor.chips }));
  const landRich = await page.evaluate(async (coins0) => {
    const B = window.__bloom, S = B.state;
    const price = Number(document.getElementById("landPrice")
      .textContent.replace(/[^0-9]/g, ""));
    S.coins = price + 500;
    B.openLand();
    await new Promise(r => setTimeout(r, 450));
    const out = { price,
      delta: document.getElementById("landDelta")
        .textContent.trim().replace(/\s+/g, " "),
      buyDisabled: document.getElementById("buyBtn").disabled,
      buyText: document.getElementById("buyBtn")
        .textContent.trim().replace(/\s+/g, " "),
      buyBg: getComputedStyle(document.getElementById("buyBtn"))
        .backgroundColor,
      buyColor: getComputedStyle(document.getElementById("buyBtn"))
        .color };
    B.closeSheets();
    S.coins = coins0;
    await new Promise(r => setTimeout(r, 300));
    return out;
  }, landPoor.coins0);
  check("ui", "land affordable delta shows balance to after",
    landRich.delta.includes((landRich.price + 500).toLocaleString()) &&
    landRich.delta.includes("→") && landRich.delta.includes("500 left") &&
    !landRich.buyDisabled && landRich.buyText.includes("Buy"),
    JSON.stringify(landRich));
  // Buy CTA deep green (#2e5b34) with cream text; disabled
  // shortfall state is a plain line (transparent, no button fill).
  check("ui", "land Buy CTA is deep green, disabled stays muted",
    landRich.buyBg === "rgb(46, 91, 52)" &&
    landRich.buyColor === "rgb(246, 229, 189)" &&
    landPoor.buyBg === "rgba(0, 0, 0, 0)",
    JSON.stringify({ poorBg: landPoor.buyBg, richBg: landRich.buyBg,
      richColor: landRich.buyColor }));

  // P1: goals carry detail/reward/progress; level nouns + deltas
  const goalsLevel = await page.evaluate(async () => {
    window.__bloom.showTomorrow();
    await new Promise(r => setTimeout(r, 350));
    const rows = [...document.querySelectorAll(".tomRow")].map(r => ({
      text: r.textContent, reward: !!r.querySelector(".tomReward"),
      bar: !!r.querySelector(".tomBar i") }));
    window.__bloom.closeSheets();
    await new Promise(r => setTimeout(r, 350));
    document.getElementById("levelBtn").click();
    await new Promise(r => setTimeout(r, 350));
    const level = document.getElementById("levelSheet").textContent;
    window.__bloom.closeSheets();
    return { rows, level };
  });
  check("ui", "goals rows show detail, reward and progress",
    goalsLevel.rows.length >= 3 &&
    goalsLevel.rows.every(r => r.reward && r.text.length > 20) &&
    goalsLevel.rows.some(r => r.bar),
    JSON.stringify(goalsLevel.rows));
  check("ui", "level nouns with deltas and next seed",
    /Plots \d+\/\d+/.test(goalsLevel.level) &&
    /Plant kinds/.test(goalsLevel.level) &&
    /Water kinds/.test(goalsLevel.level) &&
    /Animals/.test(goalsLevel.level) &&
    /more/.test(goalsLevel.level) &&
    /Next seed unlocks at/.test(goalsLevel.level) &&
    !/Visitors|Grow kinds/.test(goalsLevel.level),
    goalsLevel.level);

  const maxLevel = await page.evaluate(async () => {
    const S = window.__bloom.state, saved = S.cells, base = { ...S.cells[0] };
    S.cells = [];
    for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++)
      S.cells.push({ ...base, col: x, row: y, crop: null, stage: "empty" });
    window.__bloom.showLevel();
    await new Promise(r => setTimeout(r, 350));
    const t = document.getElementById("levelSheet").textContent;
    window.__bloom.closeSheets(); S.cells = saved;
    return t;
  });
  check("ui", "max level truthful, no Level 9",
    /Top level/.test(maxLevel) && /Optional seals/.test(maxLevel) &&
    !/Level 9/.test(maxLevel), maxLevel);
  // PR-180 companion hearts: pair shows, sheet names mate, harvest breaks it
  const companions = await page.evaluate(async () => {
    const S = window.__bloom.state, saved = S.cells, base = { ...S.cells[0] };
    const now = Date.now();
    S.cells = [
      { ...base, col: 0, row: 0, crop: "ichigo", stage: "young", watered: true, plantedAt: now, ripeAt: now + 60000 },
      { ...base, col: 1, row: 0, crop: "ajisai", stage: "young", watered: true, plantedAt: now, ripeAt: now + 60000 },
      { ...base, col: 0, row: 1, crop: null, stage: "empty" },
      { ...base, col: 1, row: 1, crop: null, stage: "empty" },
    ];
    window.__bloom.drawNow();
    await new Promise(r => setTimeout(r, 400));
    const pairs = window.__bloom.companionPairCount;
    window.__bloom.showPlant(S.cells[0]);
    await new Promise(r => setTimeout(r, 300));
    const sheet = document.getElementById("plantSheet").textContent;
    const sheetEl = document.getElementById("plantSheet");
    const chipCols = getComputedStyle(
      document.getElementById("plantChips")).gridTemplateColumns
      .split(" ").length;
    const sheetH = sheetEl.getBoundingClientRect().height;
    const hudVis = getComputedStyle(
      document.querySelector(".hud")).visibility;
    window.__bloom.closeSheets();
    S.cells[1].crop = null; S.cells[1].stage = "empty";
    window.__bloom.drawNow();
    await new Promise(r => setTimeout(r, 400));
    const broken = window.__bloom.companionPairCount;
    S.cells = saved; window.__bloom.drawNow();
    return { pairs, sheet, broken, chipCols, sheetH, hudVis };
  });
  check("game", "companions:hearts-and-bonus pair, sheet, broken (PR-180)",
    companions.pairs === 1 && /Ichigo \+ Ajisai · \+10% faster/.test(companions.sheet) && /Ripe in/.test(companions.sheet) && !/★/.test(companions.sheet) &&
    companions.broken === 0, JSON.stringify(companions));
  check("ui", "plant sheet compact chips, HUD hidden behind sheet",
    companions.chipCols === 2 && companions.sheetH < 450 &&
    companions.hudVis === "hidden", JSON.stringify(companions));
  // PR-181 bee pollen: two blooms -> bee -> keepsake -> plant variant
  const pollen = await page.evaluate(async () => {
    const B = window.__bloom, S = B.state, saved = S.cells;
    const savedKeeps = S.keepsakeSeeds, savedDay = S.keepsakeDay;
    const base = { ...S.cells[0] }, now = Date.now(), coins0 = S.coins;
    S.cells = [
      { ...base, col: 0, row: 0, crop: "ajisai", stage: "ripe", watered: true },
      { ...base, col: 1, row: 0, crop: "kosumosu", stage: "ripe", watered: true },
      { ...base, col: 0, row: 1, crop: null, stage: "empty" },
      { ...base, col: 1, row: 1, crop: null, stage: "empty" },
    ];
    S.keepsakeSeeds = {}; delete S.keepsakeDay;
    B.checkPollination(now);
    const flying = B.pollination.flying;
    const variantOf = B.pollination.variantOf;
    // Harvest a bloom mid-flight: the seed is still granted.
    S.cells[0].crop = null; S.cells[0].stage = "empty";
    B.checkPollination(now + 10000);
    const granted = B.pollination.keepsakeSeeds[variantOf] === 1;
    B.checkPollination(now + 20000);
    const capped = !B.pollination.flying &&
      B.pollination.keepsakeSeeds[variantOf] === 1;
    // Next sheet names the waiting seed; ignoring it is fine.
    B.showTomorrow();
    await new Promise(r => setTimeout(r, 300));
    const nextRow = /Free seeds/.test(
      document.getElementById("tomorrowSheet").textContent);
    B.closeSheets();
    // Seed tray badge + detail chip.
    B.showPicker(2);
    await new Promise(r => setTimeout(r, 500));
    const card = document.querySelector(
      `.seedCard[data-key="${variantOf}"]`);
    const badge = !!card?.querySelector(".keepsakeBadge");
    card?._showDetail();
    await new Promise(r => setTimeout(r, 200));
    const chip = /Free seeds/.test(
      document.querySelector(".seedDetail")?.textContent || "");
    B.hidePicker();
    // Plant the keepsake: free, variant flag, consumed once.
    B.plant(S.cells[2], variantOf);
    for (let i = 0; i < 80 && S.cells[2].stage === "empty"; i++)
      await new Promise(r => setTimeout(r, 100));
    const planted = S.cells[2].crop === variantOf &&
      S.cells[2].variant === true;
    const consumed = (S.keepsakeSeeds[variantOf] || 0) === 0;
    const free = S.coins === coins0;
    S.cells = saved; S.keepsakeSeeds = savedKeeps;
    if (savedDay) S.keepsakeDay = savedDay; else delete S.keepsakeDay;
    B.drawNow();
    return { flying, variantOf, granted, capped, nextRow, badge, chip,
      planted, consumed, free };
  });
  check("game", "pollination:bee-variant-seed (PR-181)",
    pollen.flying && pollen.granted && pollen.capped && pollen.nextRow &&
    pollen.badge && pollen.chip && pollen.planted && pollen.consumed &&
    pollen.free, JSON.stringify(pollen));
  // PR-182 dog sniff dig: spot appears, waits 7 days, tap digs.
  const dig = await page.evaluate(async () => {
    const B = window.__bloom, S = B.state;
    const saved = { spot: S.digSpot, count: S.digCount,
      decor: S.digDecor, last: S.lastDigDay, sold: S.goal.sold,
      gift: { ...S.giftSeeds } };
    const now = Date.now();
    S.digSpot = null; S.digCount = 0; S.digDecor = [];
    delete S.lastDigDay; S.goal.sold = Math.max(1, S.goal.sold);
    B.checkDigSpot(now);
    const spot = B.digSpot.spot;
    const appeared = !!spot;
    // Ignore it for a week: same spot, no loss, no second spot.
    B.checkDigSpot(now + 7 * 86400e3);
    const waited = B.digSpot.spot?.id === spot?.id;
    B.showTomorrow();
    await new Promise(r => setTimeout(r, 300));
    const nextRow = /The dog found something/.test(
      document.getElementById("tomorrowSheet").textContent);
    B.closeSheets();
    // Tap the pawprints on screen; boy walks over and digs. Retry
    // the tap a few times (tapDigSpot is idempotent while digging):
    // one tap can be diverted/suppressed in the cumulative garden,
    // and a player would simply tap again.
    const giftBefore = { ...S.giftSeeds };
    const [sx, sy] = B.toScreen(spot.x, spot.y);
    const digDiag = { sp: [Math.round(sx), Math.round(sy)],
      cellAt: B.cellAt(spot.x, spot.y),
      boyQueue: B.boy.queue.length, boyTask: !!B.boy.task };
    for (let tapTry = 0; tapTry < 5 && B.digSpot.spot; tapTry++) {
      B.tap(sx, sy);
      for (let i = 0; i < 30 && B.digSpot.spot; i++)
        await new Promise(r => setTimeout(r, 100));
    }
    const dug = !B.digSpot.spot && B.digSpot.digCount === 1;
    const rewarded = spot.reward.kind === "decor"
      ? B.digSpot.digDecor.some(d => d.id === spot.reward.id)
      : (S.giftSeeds[spot.reward.id] || 0)
        === (giftBefore[spot.reward.id] || 0) + 1;
    // No second spot the same day.
    B.checkDigSpot(Date.now());
    const paced = !B.digSpot.spot;
    S.digSpot = saved.spot; S.digCount = saved.count;
    S.digDecor = saved.decor; S.goal.sold = saved.sold;
    S.giftSeeds = saved.gift;
    if (saved.last) S.lastDigDay = saved.last; else delete S.lastDigDay;
    B.drawNow();
    return { appeared, waited, nextRow, dug, rewarded, paced,
      reward: spot?.reward, ...digDiag };
  });
  check("game", "dig:dog-sniff-spot (PR-182)",
    dig.appeared && dig.waited && dig.nextRow && dig.dug &&
    dig.rewarded && dig.paced, JSON.stringify(dig));
  // PR-183 mystery seed postbox: arrive, wait, plant, reveal.
  const mystery = await page.evaluate(async () => {
    const B = window.__bloom, S = B.state;
    const saved = { packet: S.mysteryPacket, count: S.mysteryCount,
      last: S.mysteryLastPlantedAt, sold: S.goal.sold,
      cells: JSON.parse(JSON.stringify(S.cells)), coins: S.coins };
    const now = Date.now();
    S.mysteryPacket = null; S.mysteryCount = 0;
    delete S.mysteryLastPlantedAt;
    S.goal.sold = Math.max(1, S.goal.sold);
    B.checkMysterySeed(now);
    const packet = B.mysterySeed.packet;
    const appeared = !!packet && !B.CROPS[packet.plantId].needs;
    // Ignore it for a week: same packet, no reroll, no loss.
    B.checkMysterySeed(now + 7 * 86400e3);
    const waited = B.mysterySeed.packet?.id === packet?.id
      && B.mysterySeed.packet?.plantId === packet?.plantId;
    B.showTomorrow();
    await new Promise(r => setTimeout(r, 300));
    const nextRow = /A seed packet arrived/.test(
      document.getElementById("tomorrowSheet").textContent);
    B.closeSheets();
    // Visit snapshot never leaks packet contents: no mystery
    // field, and its cells are exactly the garden's own crops
    // (the packet plant may legitimately already grow here).
    const snapObj = B.visitSnapshot();
    const snap = JSON.stringify(snapObj);
    const noLeak = !snap.includes("mystery")
      && snapObj.cells.length === S.cells.length
      && snapObj.cells.every((c, i) => c[2] === S.cells[i].crop);
    // Tap the postbox: sheet opens, one Plant action.
    B.drawNow();
    const pb = B.mysterySeed.postbox;
    const [sx, sy] = B.toScreen(pb.x, pb.y - 40);
    B.tap(sx, sy);
    await new Promise(r => setTimeout(r, 300));
    const sheet = document.getElementById("mysterySheet");
    const sheetOpen = sheet.classList.contains("open")
      && /See what grows/.test(sheet.textContent)
      && !sheet.textContent.includes(B.CROPS[packet.plantId].name);
    document.getElementById("mysteryPlantBtn").click();
    let cell = null;
    for (let i = 0; i < 150 && !cell; i++) {
      await new Promise(r => setTimeout(r, 100));
      cell = S.cells.find(c => c.mystery);
    }
    const planted = !!cell && cell.crop === packet.plantId
      && cell.stage === "sprout" && !B.mysterySeed.packet
      && B.mysterySeed.mysteryCount === 1;
    // Guard every later step on cell: a starved boy queue must fail
    // this check, not crash the whole matrix and hide later checks.
    let sproutHidden = false, youngNamed = false, harvested = false;
    if (cell) {
      // Sprout sheet hides identity; young sheet names it.
      B.showPlant(cell);
      await new Promise(r => setTimeout(r, 200));
      sproutHidden = document.getElementById("plantName")
        .textContent === "Mystery seed";
      cell.stage = "young"; B.showPlant(cell);
      await new Promise(r => setTimeout(r, 200));
      youngNamed = document.getElementById("plantName")
        .textContent.includes(B.CROPS[packet.plantId].name);
      B.closeSheets();
      // Ripe harvest names the reveal and pays coins. Drain the
      // boy queue first: earlier checks leave tasks that starve
      // this harvest under load (isolated it lands in ~2s).
      for (let i = 0; i < 300 && (B.boy.task || B.boy.queue.length); i++)
        await new Promise(r => setTimeout(r, 100));
      cell.stage = "ripe"; cell.ripeAt = Date.now() - 1000;
      const coins0 = S.coins;
      B.sell(cell, 100, 100);
      // Perennial packet plants (ichigo, trees) regrow: crop stays,
      // stage leaves ripe. Annuals clear the cell. Either pays.
      for (let i = 0; i < 600 && cell.stage === "ripe"; i++)
        await new Promise(r => setTimeout(r, 100));
      harvested = cell.stage !== "ripe" && !cell.mystery
        && S.coins > coins0;
    }
    // Pacing: no new packet today, one two days later.
    B.checkMysterySeed(Date.now());
    const paced = !B.mysterySeed.packet;
    B.checkMysterySeed(Date.now() + 2 * 86400e3 + 1000);
    const nextArrived = B.mysterySeed.packet?.id === "mystery-1";
    S.mysteryPacket = saved.packet; S.mysteryCount = saved.count;
    if (saved.last) S.mysteryLastPlantedAt = saved.last;
    else delete S.mysteryLastPlantedAt;
    S.goal.sold = saved.sold; S.cells = saved.cells;
    S.coins = saved.coins;
    B.closeSheets(); B.drawNow();
    return { appeared, waited, nextRow, noLeak, sheetOpen, planted,
      sproutHidden, youngNamed, harvested, paced, nextArrived,
      plantId: packet?.plantId };
  });
  check("game", "mystery:postbox-seed (PR-183)",
    mystery.appeared && mystery.waited && mystery.nextRow
    && mystery.noLeak && mystery.sheetOpen && mystery.planted
    && mystery.sproutHidden && mystery.youngNamed
    && mystery.harvested && mystery.paced && mystery.nextArrived,
    JSON.stringify(mystery));
  // PR-188 pet animals: name, pet, feed, follow.
  const pet = await page.evaluate(async () => {
    const B = window.__bloom, S = B.state;
    const saved = JSON.parse(JSON.stringify(S.animalFriends || {}));
    S.animalFriends = S.animalFriends || {};
    delete S.animalFriends.dog;
    B.openPet("dog");
    await new Promise(r => setTimeout(r, 300));
    const sheet = document.getElementById("petSheet");
    const open = sheet.classList.contains("open");
    const intro = document.getElementById("petSheet").classList.contains("petIntroPulse")
      || localStorage.getItem("bloom-pet-intro-seen") === "1";
    const input = document.getElementById("petName");
    input.value = "Mochi";
    input.dispatchEvent(new Event("change", { bubbles: true }));
    document.getElementById("petPetBtn").click();
    document.getElementById("petFeedBtn").click();
    document.getElementById("petFollowBtn").click();
    await new Promise(r => setTimeout(r, 200));
    const st = B.pet;
    const fedDisabled = document.getElementById("petFeedBtn").disabled;
    const iconOnly = [...sheet.querySelectorAll(".petBtn")]
      .every(b => !b.textContent.trim());
    B.closeSheets();
    S.animalFriends = saved;
    return { open, intro, st, fedDisabled, iconOnly };
  });
  check("game", "pet:animals (PR-188)",
    pet.open && pet.intro && pet.iconOnly && pet.fedDisabled
    && pet.st.name === "Mochi" && pet.st.hearts === 3
    && pet.st.following && !pet.st.canFeed,
    JSON.stringify(pet));
  // PR-184 giant sakura: stage-up on buy, signs clear, cap held.
  const sakura = await page.evaluate(async () => {
    const B = window.__bloom, S = B.state;
    const saved = { cells: JSON.parse(JSON.stringify(S.cells)),
      coins: S.coins, goal: { ...S.goal } };
    const mk = (n) => {
      const cells = [];
      for (let row = 0; cells.length < n; row++)
        for (let col = 0; col <= row && cells.length < n; col++)
          cells.push({ col, row, crop: null, stage: "empty" });
      // Fill to a rectangle-ish garden the frontier can extend.
      return cells;
    };
    const grid = (w, h, drop) => {
      const cells = [];
      for (let row = 0; row < h; row++)
        for (let col = 0; col < w; col++)
          cells.push({ col, row, crop: null, stage: "empty" });
      return cells.slice(0, w * h - drop);
    };
    S.cells = grid(4, 4, 1); // 15 plots: sapling
    S.coins = 100000;
    B.drawNow();
    await new Promise(r => setTimeout(r, 300));
    const before = { ...B.sakura };
    const bought = B.buyLand(); // 16 plots: young
    let toast = "";
    for (let i = 0; i < 40; i++) {
      await new Promise(r => setTimeout(r, 100));
      toast = B.toastState.text;
      if (/sakura grew/i.test(toast)) break;
    }
    const young = { ...B.sakura };
    const treeView = B.layers.entities.getChildByLabel("sakura");
    const signView = B.layers.entities.getChildByLabel("nameSign");
    S.cells = grid(8, 8, 1); // 63 plots: full
    B.drawNow();
    await new Promise(r => setTimeout(r, 300));
    const full = { ...B.sakura };
    B.buyLand(); // 64 plots: giant
    await new Promise(r => setTimeout(r, 400));
    const giant = { ...B.sakura };
    const bounds = B.gardenBounds();
    const clear = giant.canopyBottom < bounds.minY
      && giant.y + giant.trunkRy < bounds.minY;
    S.cells = saved.cells; S.coins = saved.coins; S.goal = saved.goal;
    B.closeSheets(); B.drawNow();
    return { before, young, full, giant, bought, toast, clear,
      treeZ: treeView?.zIndex, signZ: signView?.zIndex,
      words: toast.trim().split(/\s+/).length };
  });
  check("game", "sakura:centrepiece-stages (PR-184)",
    sakura.before.stage === "sapling" && sakura.bought
    && sakura.young.stage === "young"
    && sakura.young.width > sakura.before.width
    && /sakura grew/i.test(sakura.toast) && sakura.words <= 6
    && sakura.full.stage === "full" && sakura.giant.stage === "giant"
    && sakura.giant.width > sakura.full.width && sakura.clear
    && sakura.signZ > sakura.treeZ,
    JSON.stringify(sakura));
  // P1 b20261228-6: HUD market chip value never truncates.
  const marketChip = await page.evaluate(() => {
    const B = window.__bloom, btn = document.getElementById("marketBtn");
    B.syncMarket();
    const live = btn.style.display !== "none" && btn.textContent.trim()
      ? { text: btn.textContent.trim(), w: btn.clientWidth,
          scrollW: btn.scrollWidth }
      : null;
    // Force both deal texts through the real chip CSS and measure.
    const forced = ["Seeds \u221240%", "Sell +50%"].map((text) => {
      btn.style.display = "flex";
      btn.innerHTML = '<span style="width:26px;height:26px;flex:0 0 auto"></span>' +
        `<span class="mDeal">${text}</span><span class="mTime"></span>`;
      const deal = btn.querySelector(".mDeal");
      return { text, chipW: btn.clientWidth, scrollW: btn.scrollWidth,
        dealW: deal.clientWidth, dealScrollW: deal.scrollWidth,
        right: btn.getBoundingClientRect().right, vw: innerWidth };
    });
    B.syncMarket();
    return { live, forced };
  });
  check("ui", "market chip value readable, never truncated (P1)",
    marketChip.forced.every(f => f.scrollW <= f.chipW + 1 &&
      f.dealScrollW <= f.dealW + 1 && f.right <= f.vw) &&
    (!marketChip.live || marketChip.live.scrollW <= marketChip.live.w + 1),
    JSON.stringify(marketChip));
  // Reviewer b28: prompt matches selected tool; postcard states sequence.
  const modePrompt = await page.evaluate(async () => {
    const out = {};
    for (const mode of ["water", "harvest", "sow"]) {
      document.querySelector(`.modeBtn[data-mode="${mode}"]`).click();
      await new Promise(r => setTimeout(r, 250));
      out[mode] = { hint: document.getElementById("hint").textContent,
        sel: document.querySelector(".modeBtn.sel")?.dataset.mode };
    }
    return out;
  });
  check("ui", "mode prompt matches selected tool",
    modePrompt.water.sel === "water" && /thirsty|All watered/.test(modePrompt.water.hint) &&
    modePrompt.harvest.sel === "harvest" && /ripe/.test(modePrompt.harvest.hint) &&
    modePrompt.sow.sel === "sow" && /soil|pond|paddy|channel|plots/.test(modePrompt.sow.hint),
    JSON.stringify(modePrompt));
  // PR-185: menu help is a visual explainer, not a text wall
  const help = await page.evaluate(async () => {
    document.getElementById("menuBtn").click();
    await new Promise(r => setTimeout(r, 350));
    document.getElementById("howToBtn").click();
    await new Promise(r => setTimeout(r, 350));
    const sheet = document.getElementById("howToSheet");
    const text = sheet.textContent;
    sheet.scrollTop = sheet.scrollHeight;
    // Sheet slide-in can lag under swiftshader load; wait for
    // the Back button to settle into the viewport.
    for (let i = 0; i < 50; i++) {
      const b = [...sheet.querySelectorAll(".bigbtn")].at(-1);
      if (b && b.getBoundingClientRect().bottom <= innerHeight + 2) break;
      await new Promise(r => setTimeout(r, 100));
    }
    return {
      open: sheet.classList.contains("open"),
      goal: /Plant, water,\s*harvest/.test(text),
      tools: sheet.querySelectorAll(".helpTool").length,
      loop: sheet.querySelectorAll(".helpLoop li b").length,
      grow: sheet.querySelectorAll(".helpGrow article").length,
      animals: sheet.querySelectorAll(".helpAnimalArt .helpSprite").length,
      legend: sheet.querySelectorAll("#glyphLegend > span").length,
      sprites: sheet.querySelectorAll(".helpSprite > span > span").length,
      emptyIcons: [...sheet.querySelectorAll("[data-icon]")]
        .filter(e => !e.innerHTML.trim()).length,
      emoji: /[\u{1F300}-\u{1FAFF}]/u.test(text),
      scrollable: sheet.scrollHeight > sheet.clientHeight,
      backVisible: [...sheet.querySelectorAll(".bigbtn")].at(-1).getBoundingClientRect().bottom <= innerHeight + 2,
      toolbar: [...sheet.querySelectorAll(".helpToolbar b")].map(e => e.textContent),
      replay: !!sheet.querySelector("#replayTipsBtn"),
      hudVis: getComputedStyle(document.querySelector(".hud")).visibility,
      legendClipped: [...sheet.querySelectorAll("#glyphLegend > span")]
        .filter(card => { const c = card.getBoundingClientRect();
          const i = card.querySelector(".legendIcon")?.getBoundingClientRect();
          return !i || i.left < c.left || i.right > c.right; }).length,
      sowLeak: /\bSow\b|visitor/i.test(text),
    };
  });
  check("ui", "help visual explainer goal/tools/animals/legend (PR-185)",
    help.open && help.goal && help.tools === 3 && help.loop === 0 &&
    help.grow === 3 && help.animals === 6 && help.legend >= 30 &&
    help.sprites >= 15 && help.emptyIcons === 0 && !help.emoji &&
    help.scrollable && help.backVisible &&
    help.toolbar.join(",") === "Seed,Plant,Water,Harvest" && help.hudVis === "hidden" &&
    help.replay && help.legendClipped === 0 && !help.sowLeak,
    JSON.stringify(help));
  const helpClose = await page.evaluate(async () => {
    window.__bloom.closeSheets();
    await new Promise(r => setTimeout(r, 450));
    const hud = document.querySelector(".hud").getBoundingClientRect();
    const wrap = document.getElementById("wrap").getBoundingClientRect();
    return { hudTop: hud.top, hudBottom: hud.bottom, wrapTop: wrap.top,
      wrapBottom: wrap.bottom, scrollY: window.scrollY,
      wrapScrollTop: document.getElementById("wrap").scrollTop,
      vvTop: window.visualViewport?.offsetTop || 0 };
  });
  check("ui", "help close keeps HUD in viewport",
    helpClose.hudTop >= -1 && helpClose.hudBottom <= 845 &&
    helpClose.wrapTop >= -1 && helpClose.scrollY === 0,
    JSON.stringify(helpClose));

  // PR-186 + guided first minute (2026-12-30): one intro at a time.
  // A fresh player gets the guide first and no tooltip stacks over
  // it; after skipping the guide the coins tooltip shows once,
  // persists across reload, and Help has the meanings. The init
  // script clears storage only on first navigation (sessionStorage
  // flag) so the reload below really tests persisted seen state —
  // clearing on every navigation made persistence untestable.
  const tipCtx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const tipPage = await tipCtx.newPage();
  await tipPage.addInitScript(() => {
    if (!sessionStorage.getItem("bloom-tip-test-init")) {
      sessionStorage.setItem("bloom-tip-test-init", "1");
      localStorage.clear();
      localStorage.setItem("bloom-music", "off");
    }
  });
  await tipPage.goto(`${base}/index.html`);
  await tipPage.waitForFunction(() => window.__pixiReady, { timeout: 40000 });
  const guideFirst = await tipPage.waitForFunction(() => {
    const hint = document.getElementById("firstHint");
    return hint && hint.classList.contains("show") && hint.textContent;
  }, null, { timeout: 30000 }).then(h => h.jsonValue()).catch(() => "");
  const tipDuringGuide = await tipPage.evaluate(() =>
    document.getElementById("tipPop").hidden);
  check("ui", "guide first, no tooltip stacked over it",
    guideFirst === "Tap to harvest" && tipDuringGuide,
    JSON.stringify({ guideFirst, tipDuringGuide }));
  await tipPage.evaluate(() => { const c = window.__bloom.state.cells
    .find(c => c.stage === "ripe"); window.__bloom.sell(c, 0, 0); });
  // Skip the guide (the player's one-tap exit); tooltips then flow.
  await tipPage.waitForFunction(() =>
    !document.getElementById("guideSkip").hidden,
    null, { timeout: 15000 }).catch(() => {});
  await tipPage.evaluate(() =>
    document.getElementById("guideSkip").click());
  const tip1 = await tipPage.waitForFunction(() => {
    const pop = document.getElementById("tipPop");
    return pop && !pop.hidden && pop.innerText;
  }, null, { timeout: 30000 }).then(h => h.jsonValue()).catch(() => "");
  const tipSkip = await tipPage.evaluate(() => {
    const pop = document.getElementById("tipPop").getBoundingClientRect();
    const skip = document.querySelector(".tipSkip")?.getBoundingClientRect();
    const target = document.getElementById("coinPill").getBoundingClientRect();
    const overlap = !(pop.bottom <= target.top || pop.top >= target.bottom ||
      pop.right <= target.left || pop.left >= target.right);
    return { text: document.querySelector(".tipSkip")?.textContent || "",
      popVisible: !document.getElementById("tipPop").hidden,
      inside: !!skip && skip.top >= pop.top && skip.bottom <= pop.bottom + 1 &&
        skip.left >= pop.left && skip.right <= pop.right + 1,
      inViewport: pop.top >= 0 && pop.bottom <= innerHeight &&
        pop.left >= 0 && pop.right <= innerWidth, overlap };
  });
  check("ui", "tip Skip sits inside the popup",
    /Skip/.test(tipSkip.text) && tipSkip.popVisible && tipSkip.inside &&
    tipSkip.inViewport && !tipSkip.overlap, JSON.stringify(tipSkip));
  await tipPage.evaluate(() => document.querySelector(".tipOk").click());
  await tipPage.waitForTimeout(900);
  const tipState = await tipPage.evaluate(() => ({
    seen: JSON.parse(localStorage.getItem("bloom-tips-v1") || "{}").seen || [],
    legend: document.querySelectorAll("#glyphLegend > span").length,
  }));
  await tipPage.reload();
  await tipPage.waitForFunction(() => window.__pixiReady, { timeout: 40000 });
  await tipPage.waitForTimeout(1500);
  const tipAfterReload = await tipPage.evaluate(() =>
    document.getElementById("tipPop")?.innerText || "");
  check("ui", "first-time tooltip once + persisted + Help legend (PR-186)",
    /Coins/.test(tip1) && tipState.seen.includes("coins") &&
    tipState.legend >= 30 && !/Coins\nSell ripe/.test(tipAfterReload),
    JSON.stringify({ tip1, tipState, tipAfterReload }));
  await tipCtx.close();

  // audio: toggle API present, starts muted in test
  const audio = await page.evaluate(() => typeof window.__bloom.setMusic === "function");
  check("audio", "music toggle API", audio);

  // PR-087 reduced motion: live toggle clears in-flight particles,
  // burst spawns 0, coin pop stays static; restoring brings burst back
  await page.evaluate(() => window.__bloom.burst(100, 100, 0xe9b842, 10, false));
  const particlesBefore = await page.evaluate(() => window.__bloom.particleCount);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => window.__bloom.reducedMotion === true,
    null, { timeout: 5000 });
  const reducedState = await page.evaluate(async () => {
    const cleared = window.__bloom.particleCount;
    window.__bloom.burst(100, 100, 0xe9b842, 10, false);
    const afterBurst = window.__bloom.particleCount;
    window.__bloom.coinPop(200, 300, "+17");
    await new Promise(r => requestAnimationFrame(() =>
      requestAnimationFrame(r)));
    const pop = document.querySelector(".coinPop");
    const hearts = document.getElementById("petHearts");
    return { cleared, afterBurst,
      heartsPosition: hearts ? getComputedStyle(hearts).position : null,
      popLeft: pop ? pop.style.left : null,
      popTop: pop ? pop.style.top : null,
      popText: pop ? pop.textContent : null };
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(() => window.__bloom.reducedMotion === false,
    null, { timeout: 5000 });
  const particlesRestored = await page.evaluate(() => {
    window.__bloom.burst(100, 100, 0xe9b842, 10, false);
    return window.__bloom.particleCount;
  });
  check("ui", "reduced motion: 0 particles, static coin pop (PR-087)",
    particlesBefore > 0 && reducedState.cleared === 0 &&
    reducedState.afterBurst === 0 &&
    reducedState.popLeft === "200px" && reducedState.popTop === "300px" &&
    reducedState.popText === "+17" && particlesRestored > 0 &&
    reducedState.heartsPosition !== "absolute",
    JSON.stringify({ particlesBefore, reducedState, particlesRestored }));

  // analytics: GA4 wired, allowlist + opt-out/GPC respected, GA stubbed local
  const analyticsCtx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  const analyticsPage = await analyticsCtx.newPage();
  const gaRequests = [];
  await analyticsPage.route("**googletagmanager.com/**", (route) => {
    gaRequests.push(route.request().url());
    route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
  });
  await analyticsPage.goto(`${base}/index.html`,
    { waitUntil: "domcontentloaded" });
  await analyticsPage.waitForFunction(() => window.__bloomAnalytics,
    null, { timeout: 20000 });
  const analytics = await analyticsPage.evaluate(() => {
    const A = window.__bloomAnalytics;
    A.track("garden_name_is_secret", { garden_name: "Secret" });
    A.track("share", { kind: "visit", garden_name: "Secret",
      title: "Visiting Secret", url: "https://x/#backup=abc",
      seconds: 99999 });
    A.track("heartbeat", { engagement_seconds: 30, session_seconds: 99999 });
    const added = A.events.slice(-1);
    return {
      debug: !!A, idOk: A.id === "G-6DCMK9BP98",
      queued: A.queue().length,
      droppedUnknown: added.map(e => e.name).join() === "share",
      shareClean: JSON.stringify(added[0]?.params || {})
        .indexOf("Secret") < 0,
      sessionCapped: !added.some(e => e.name === "heartbeat") && !("seconds" in (added[0]?.params || {})),
      marketNoteGone: !document.getElementById("marketNoteBtn"),
    };
  });
  const optOutCtx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  const optOutPage = await optOutCtx.newPage();
  const optOutGa = [];
  await optOutPage.route("**googletagmanager.com/**", (route) => {
    optOutGa.push(route.request().url()); route.abort();
  });
  await optOutPage.addInitScript(() => {
    localStorage.setItem("bloom-analytics", "off");
    Object.defineProperty(navigator, "globalPrivacyControl",
      { value: true });
  });
  await optOutPage.goto(`${base}/index.html`,
    { waitUntil: "domcontentloaded" });
  await optOutPage.waitForFunction(() => window.__bloomAnalytics,
    null, { timeout: 20000 });
  const optOutState = await optOutPage.evaluate(() => {
    window.__bloomAnalytics.track("plant", { crop: "ichigo" });
    return { optOut: window.__bloomAnalytics.optOut(),
      events: window.__bloomAnalytics.events.length,
      queue: window.__bloomAnalytics.queue().length };
  });
  await optOutCtx.close();
  check("analytics", "opt-out + GPC: no events, no GA load",
    optOutState.optOut && optOutState.events === 0 &&
    optOutState.queue === 0 && optOutGa.length === 0,
    JSON.stringify({ optOutState, optOutGa }));
  await analyticsCtx.close();
  check("analytics", "analytics surface present, GA id wired",
    analytics.debug && analytics.idOk && analytics.queued > 0,
    JSON.stringify(analytics));
  check("analytics", "inline transport allowlist drops name/title/url",
    analytics.droppedUnknown && analytics.shareClean, JSON.stringify(analytics));
  check("analytics", "heartbeat/session-length params dropped (PR-123)",
    analytics.sessionCapped, JSON.stringify(analytics));
  check("ui", "dead Market-note toggle removed", analytics.marketNoteGone);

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

  // 100-plot isolated playthrough: buy to 100, bulk plant/water/
  // harvest (bulk instant), save persists, mobile screenshot.
  const bigCtx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  const bigPage = await bigCtx.newPage();
  await bigPage.addInitScript(() => { localStorage.clear();
    localStorage.setItem("bloom-a2hs", "1");
    localStorage.setItem("bloom-music", "off");
    localStorage.setItem("bloom-dev", "1"); });
  await bigPage.goto(`${base}/index.html?dev=fast`);
  await bigPage.waitForFunction(() => window.__pixiReady && window.__bloom,
    { timeout: 40000 });
  const big = await bigPage.evaluate(async () => {
    const B = window.__bloom, S = B.state, out = {};
    S.coins = 10000000;
    let guard = 0;
    while (S.cells.length < 100 && guard++ < 200) {
      if (!B.buyLand()) break;
    }
    out.plots = S.cells.length;
    out.planted = B.bulkPlant();
    out.watered = B.bulkWater();
    S.cells.forEach(c => { if (c.crop) c.stage = "ripe"; });
    const coins0 = S.coins;
    B.bulkHarvest(); // may arm festival first
    out.harvestCoins = B.bulkHarvest();
    out.coinsUp = S.coins > coins0;
    out.ripeLeft = S.cells.filter(c => c.stage === "ripe").length;
    B.frameGarden(true); B.drawNow();
    const store = JSON.parse(window.__bloomStorage.get("bloom-gardens-v1"));
    out.savedPlots = store.gardens
      .find(g => g.id === store.activeId).state.cells.length;
    return out;
  });
  await bigPage.waitForTimeout(800);
  await bigPage.screenshot({ path: path.join(__dirname, "e2e-100plot-mobile.png") });
  check("game", "100-plot playthrough: buy/plant/water/harvest/save",
    big.plots >= 100 && big.planted > 0 && big.watered > 0
    && big.coinsUp && big.savedPlots >= 100, JSON.stringify(big));
  await bigCtx.close();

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
  await oldSavePage.evaluate(async () => {
    window.__bloom.state.coins = 4321;
    const state = JSON.parse(JSON.stringify(window.__bloom.state));
    delete state.schemaVersion;
    localStorage.clear();
    localStorage.setItem("bloom-v2", JSON.stringify(state));
    await new Promise(r => { const req = indexedDB.deleteDatabase("bloom-gardens");
      req.onsuccess = req.onerror = req.onblocked = () => r(); });
  });
  await oldSavePage.reload({ waitUntil: "domcontentloaded" });
  await oldSavePage.waitForFunction(() => window.__bloom && window.__bloom.state, null, { timeout: 20000 });
  await oldSavePage.waitForFunction(() => window.__bloom.state.coins === 4321,
    null, { timeout: 20000 });
  await oldSavePage.waitForFunction(() => !localStorage.getItem("bloom-v2")
    && window.__bloomStorage.backend === "indexeddb", null, { timeout: 20000 });
  const migrated = await oldSavePage.evaluate(() => ({
    coins: window.__bloom.state.coins,
    schema: window.__bloom.state.schemaVersion,
    mirror: localStorage.getItem("bloom-v2"),
    gardens: window.__bloomStorage.backend === "indexeddb" && !!localStorage.getItem("bloom-storage-v1"),
  }));
  check("save", "old bloom-v2 save migrates, mirror removed",
    migrated.coins === 4321 && migrated.schema === 3 &&
    migrated.mirror === null && migrated.gardens,
    JSON.stringify(migrated));
  await oldSaveCtx.close();

  // width matrix (PR-102): 360/430 load, no overflow, chrome visible.
  for (const width of [360, 430]) {
    const widthCtx = await browser.newContext({
      viewport: { width, height: 844 }, isMobile: true, hasTouch: true,
    });
    const widthPage = await widthCtx.newPage();
    await widthPage.addInitScript(() => { localStorage.clear();
      localStorage.setItem("bloom-a2hs", "1");
      localStorage.setItem("bloom-music", "off");
      localStorage.setItem("bloom-dev", "1"); });
    await widthPage.goto(`${base}/index.html?dev=fast`);
    const ready = await widthPage.waitForFunction(
      () => window.__pixiReady && window.__bloom, { timeout: 40000 },
    ).then(() => true).catch(() => false);
    // Let the first frames apply the camera transform so entity
    // getBounds() reports screen space, not world space.
    await widthPage.waitForTimeout(900);
    const layout = await widthPage.evaluate(() => {
      const dock = document.getElementById("bottom").getBoundingClientRect();
      const b = window.__bloom, gb = b.gardenBounds();
      const left = b.toScreen(gb.minX, gb.minY)[0];
      const right = b.toScreen(gb.maxX, gb.maxY)[0];
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        bottom: !!document.getElementById("bottom"),
        hud: !!document.querySelector(".hud"),
        signDockGap: Math.round(dock.top - b.safeBand().bottom),
        homeZ: b.homeCam && b.homeCam.z,
        boyScreenX: b.boy ? Math.round(b.toScreen(b.boy.x, b.boy.y)[0]) : null,
        gardenLeft: Math.round(left), gardenRight: Math.round(right),
        gardenWidthPct: Math.round((right - left) / innerWidth * 100),
        dockTop: Math.round(dock.top),
        entities: Object.fromEntries(b.layers.entities.children
          .filter(c => ["boy", "decor-pond", "postbox", "nameSign",
            "buySign", "sakura"].includes(c.label))
          .map(c => { const bb = c.getBounds();
            return [c.label, { left: Math.round(bb.x),
              right: Math.round(bb.x + bb.width),
              top: Math.round(bb.y),
              bottom: Math.round(bb.y + bb.height) }]; })),
      };
    });
    check("ui", `width ${width}: loads, no overflow, chrome present`,
      ready && layout.overflow <= 0 && layout.bottom && layout.hud,
      JSON.stringify(layout));
    check("ui", `width ${width}: signs clamp >=6px above dock`,
      layout.signDockGap >= 6, JSON.stringify(layout));
    // Portrait composition (b20270101-3, top band b20270101-7,
    // bottom rebalance b20270101-8): garden fills ~86% of width
    // at 360/430 so boy (hat included), pond, sakura and
    // postbox keep a >=16px margin floor; decor tops anchor
    // near 92px while the garden + sign row move down toward
    // the dock, so the sign row sits 72-96px above the dock at
    // both widths (was 153px at 360, 84px at 430) and the
    // sakura top lands 120-175px down.
    const ent = layout.entities;
    const signRowBottom = Math.max(ent.nameSign.bottom,
      ent.buySign.bottom, ent.postbox.bottom);
    check("ui", `width ${width}: early garden is hero, nothing clipped`,
      layout.homeZ >= width * 0.0027 &&
        layout.gardenWidthPct >= 85 && layout.gardenWidthPct <= 87 &&
        layout.gardenLeft >= 16 && layout.gardenRight <= width - 16 &&
        layout.boyScreenX >= 22 &&
        ent.boy.left >= 16 && ent["decor-pond"].right <= width - 16 &&
        ent.sakura.left >= 16 && ent.postbox.right <= width - 16 &&
        ent.postbox.left - ent.nameSign.right >= 2 &&
        layout.dockTop - signRowBottom >= 72 &&
        layout.dockTop - signRowBottom <= 96 &&
        ent.sakura.top >= 120 && ent.sakura.top <= 175,
      JSON.stringify(layout));
    await widthCtx.close();
  }

  // landscape (PR-080): 844x390 loads, no overflow, dock in viewport.
  const landCtx = await browser.newContext({
    viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
  });
  const landPage = await landCtx.newPage();
  await landPage.addInitScript(() => { localStorage.clear();
    localStorage.setItem("bloom-a2hs", "1");
    localStorage.setItem("bloom-music", "off");
    localStorage.setItem("bloom-dev", "1"); });
  await landPage.goto(`${base}/index.html?dev=fast`);
  const landReady = await landPage.waitForFunction(
    () => window.__pixiReady && window.__bloom, { timeout: 40000 },
  ).then(() => true).catch(() => false);
  const landLayout = await landPage.evaluate(() => {
    const dock = document.getElementById("bottom").getBoundingClientRect();
    return { overflow: document.documentElement.scrollWidth - innerWidth,
      dockIn: dock.left >= 0 && dock.right <= innerWidth &&
        dock.top >= 0 && dock.bottom <= innerHeight,
      hud: !!document.querySelector(".hud") };
  });
  check("ui", "landscape 844x390: loads, no overflow, dock in viewport (PR-080)",
    landReady && landLayout.overflow <= 0 && landLayout.dockIn && landLayout.hud,
    JSON.stringify(landLayout));
  const landDock = await landPage.evaluate(() => {
    const dock = document.getElementById("bottom").getBoundingClientRect();
    const btns = [...document.querySelectorAll(
      "#seedsBtn, #modeBelt .modeBtn")].map((b) => {
        const r = b.getBoundingClientRect();
        return { h: Math.round(r.height), inView: r.top >= 0 &&
          r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth };
      });
    return { dockH: Math.round(dock.height),
      dockW: Math.round(dock.width),
      dockRight: Math.round(dock.right), btns };
  });
  // Side dock (b20270101-11): right-edge column, 64px wide,
  // buttons >=44px, clear of the zoom buttons above it.
  check("ui", "landscape 844x390: side dock column, 4 buttons >=44px in viewport",
    landDock.dockW <= 72 && landDock.dockRight >= 844 - 16 &&
      landDock.btns.length === 4 &&
      landDock.btns.every((b) => b.h >= 44 && b.inView),
    JSON.stringify(landDock));
  await landPage.waitForTimeout(900);
  const landZoom = await landPage.evaluate(() => {
    const dock = document.getElementById("bottom").getBoundingClientRect();
    const b = window.__bloom, gb = b.gardenBounds();
    const left = b.toScreen(gb.minX, gb.minY)[0];
    const right = b.toScreen(gb.maxX, gb.maxY)[0];
    const ent = {};
    for (const c of b.layers.entities.children) {
      if (["boy", "decor-pond", "sakura", "decor-bamboo",
        "nameSign", "buySign", "postbox"].includes(c.label)) {
        const bb = c.getBounds();
        ent[c.label] = { left: Math.round(bb.x),
          right: Math.round(bb.x + bb.width),
          top: Math.round(bb.y),
          bottom: Math.round(bb.y + bb.height) };
      }
    }
    return {
      z: b.homeCam && b.homeCam.z,
      harvestFilter: getComputedStyle(document.querySelector(
        ".modeBtn[data-mode='harvest'] .modeIcon")).filter,
      signDockGap: Math.round(innerHeight - b.safeBand().bottom),
      gardenWidthPct: Math.round((right - left) / innerWidth * 100),
      dockTop: Math.round(dock.top),
      dockLeft: Math.round(dock.left), ent,
    };
  });
  check("ui", "landscape 844x390: home zoom >=0.68, harvest icon lifted",
    landZoom.z >= 0.68 && landZoom.harvestFilter !== "none",
    JSON.stringify(landZoom));
  // Landscape composition (b20270101-11): garden fills >=68%
  // of width, signs/postbox hug the garden and clear the
  // right-edge dock horizontally, boy/sakura keep >=8px from
  // the left edge, pond/bamboo clear the dock.
  const le = landZoom.ent;
  check("ui", "landscape 844x390: garden hero >=68%, signs clear side dock",
    landZoom.gardenWidthPct >= 68 &&
      le.buySign.right <= landZoom.dockLeft - 6 &&
      le.nameSign.right <= landZoom.dockLeft - 6 &&
      le.postbox.right <= landZoom.dockLeft - 6 &&
      le.boy.left >= 8 && le.sakura.left >= 8 &&
      le["decor-pond"].right <= landZoom.dockLeft &&
      le["decor-bamboo"].right <= landZoom.dockLeft &&
      le.postbox.right <= 844 - 8,
    JSON.stringify(landZoom));
  check("ui", "landscape 844x390: signs clamp >=6px above screen bottom",
    landZoom.signDockGap >= 6, JSON.stringify(landZoom));
  await landCtx.close();

  check("pwa", "offline reload playable", offline);
  await ctx.setOffline(false);

  await browser.close(); server.close();
  const failed = results.filter(r => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} PASS` +
    (failed.length ? ` — FAILED: ${failed.map(f => f.module + ":" + f.name).join(", ")}` : ""));
  if (failed.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
