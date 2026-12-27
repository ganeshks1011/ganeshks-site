// Component gallery: every small component isolated at mobile size,
// animated, with deterministic time for visual tests. Developer page,
// noindex, not linked from the game. Reduced motion stops animation.
import "../styles.css";
import "../ui/components.css";
import "./gallery.css";
import { Assets, PIXI } from "../garden/pixi";
import type { TextureRegistry } from "../garden/components/SpriteFactory";
import { createSpriteMaker } from "../garden/components/SpriteFactory";
import { createSoilPlot } from "../garden/components/SoilPlot";
import { createCropSprite } from "../garden/components/CropSprite";
import { createFrontierPlot } from "../garden/components/FrontierPlot";
import { createGardenSign, measureGardenSignWidth } from "../garden/components/GardenSign";
import { createBuySign, measureBuySignWidth } from "../garden/components/BuySign";
import { createWaterPlot } from "../garden/components/WaterPlot";
import { createDecorSprite } from "../garden/components/DecorSprite";
import { createPestWarning, drawProgressPetals } from "../garden/components/Indicator";
import {
  BASKET_HEIGHT, BASKET_WIDTH, BOY_SPRITE_HEIGHT, BOY_SPRITE_WIDTH,
  BASKET_OFFSET_X, CELEBRATE_ARM_WIDTH, CELEBRATE_HAND_SPAN,
  CELEBRATE_HAND_Y, FLY_CROP_WIDTH, createBoyView,
} from "../characters/components/Boy";
import { createAnimalView } from "../characters/components/Animal";
import type { AnimalKind } from "../characters/types";
import { ANIMALS } from "../characters/catalog";
import { BOY_ACTION_TIMING } from "../characters/boyAction";
import type { BoyPose } from "../characters/boyAction";
import { makePixelSprites } from "../characters/pixelSprites";
import { CROPS, PLANT_GROUPS, groupOf, displayName, isPerennial } from "../plants/catalog";
import { iconHTML } from "../assets/atlas";
import { cellCentre, CROP_BASE_Y } from "../geometry";
import type { Cell, CellType, Stage } from "../types";
import { createCoinPill } from "../ui/components/CoinPill";
import { createLevelBadge } from "../ui/components/LevelBadge";
import { createMarketBadge } from "../ui/components/MarketBadge";
import { createSeedButton } from "../ui/components/SeedButton";
import { createModeBelt } from "../ui/components/ModeBelt";
import type { BoyMode } from "../ui/components/ModeBelt";
import { createBulkButton } from "../ui/components/BulkButton";
import { createToast } from "../ui/components/Toast";
import { createBottomSheet } from "../ui/components/BottomSheet";
import { createSeedCard } from "../ui/components/SeedCard";
import { createSeedDetail } from "../ui/components/SeedDetail";
import { createSeedTray } from "../ui/components/SeedTray";
import { createMenuGrid } from "../ui/components/MenuGrid";
import { createZoomControls } from "../ui/components/ZoomControls";
import { GROW_LABELS } from "../systems/growth";
import { PEST_DEFS } from "../systems/pests";
import { encodeVisitSnapshot, decodeVisitSnapshot } from "../save/codec";
import { freshState } from "../state/land";

const params = new URLSearchParams(location.search);
const reduced = params.get("motion") === "reduce" ||
  matchMedia("(prefers-reduced-motion: reduce)").matches;
let clockMs = 0;
let manualClock = params.has("t");
if (manualClock) clockMs = Number(params.get("t")) || 0;
const tickers: Array<(t: number) => void> = [];
function animate(fn: (t: number) => void): void {
  tickers.push(fn);
  fn(reduced && !manualClock ? 0 : clockMs);
}
function runClock(t: number): void {
  clockMs = t;
  for (const fn of tickers) fn(reduced && !manualClock ? 0 : t);
}
if (!reduced && !manualClock) {
  const start = performance.now();
  const loop = () => { runClock(performance.now() - start); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

const root = document.getElementById("gallery")!;
const log = (msg: string) => {
  const el = document.getElementById("galleryLog");
  if (el) el.textContent = msg;
};
function card(title: string, id: string): HTMLElement {
  const section = document.createElement("section");
  section.className = "card";
  section.dataset.galleryCard = id;
  section.innerHTML = `<h2>${title}</h2>`;
  root.appendChild(section);
  return section;
}
function row(parent: HTMLElement, dark = false): HTMLElement {
  const el = document.createElement("div");
  el.className = "row" + (dark ? " dark" : "");
  parent.appendChild(el);
  return el;
}
function note(parent: HTMLElement, text: string): void {
  const el = document.createElement("p");
  el.className = "note";
  el.textContent = text;
  parent.appendChild(el);
}

root.innerHTML = `<h1>Bloom components</h1>
<p class="sub">Animated visual tests · mobile width · ${reduced ? "reduced motion" : "motion on"}</p>
<p class="log" id="galleryLog" role="status"></p>`;

// ---------- UI components (DOM) ----------
function buildUI(): void {
  const hud = card("CoinPill · LevelBadge · MarketBadge", "hud");
  const hudRow = row(hud, true);
  const coins = createCoinPill({ coins: 60 });
  hudRow.appendChild(coins.element);
  const level = createLevelBadge(
    { level: 3, plots: 25, nextPlots: 36, seals: [true, true, false, false], progress: .45 },
    { onTap: () => log("LevelBadge tapped") },
  );
  hudRow.appendChild(level.element);
  const market = createMarketBadge(
    { sprite: CROPS.ichigo.sprite, kind: "discount", timeLeft: "12:34",
      ariaLabel: "Market: Ichigo seeds 40% off", urgent: false },
    { onTap: () => log("MarketBadge tapped") },
  );
  hudRow.appendChild(market.element);
  const premium = createMarketBadge(
    { sprite: CROPS.kabocha.sprite, kind: "premium", timeLeft: "2:59",
      ariaLabel: "Market: Kabocha ripe sells 50% more", urgent: true },
    { onTap: () => log("MarketBadge premium tapped") },
  );
  hudRow.appendChild(premium.element);
  animate((t) => {
    coins.update({ coins: 60 + Math.floor(t / 900) % 40 });
    market.update({ sprite: CROPS.ichigo.sprite, kind: "discount",
      timeLeft: "12:" + String(59 - Math.floor(t / 1000) % 60).padStart(2, "0"),
      ariaLabel: "Market: Ichigo seeds 40% off", urgent: false });
    premium.element.style.transform = reduced ? "" :
      `scale(${1 + Math.sin(t / 180) * .04})`;
  });

  const dock = card("SeedButton · ModeBelt · BulkButton · ZoomControls", "dock");
  const dockRow = row(dock, true);
  dockRow.appendChild(createSeedButton(
    { sprite: CROPS.ichigo.sprite, name: "Ichigo", costLabel: "12" },
    { onTap: () => log("SeedButton tapped") },
  ).element);
  let mode: BoyMode = "sow";
  const belt = createModeBelt(
    { mode, suggested: "water", counts: { sow: 3, water: 2, harvest: 1 },
      sowLabel: "Sow", waterLabel: "Water", harvestLabel: "Harvest",
      otherEmpty: { count: 1, kind: "pond" } },
    { onMode: (next) => { mode = next; log("Mode " + next);
      belt.update({ mode, suggested: "water", counts: { sow: 3, water: 2, harvest: 1 },
        sowLabel: "Sow", waterLabel: "Water", harvestLabel: "Harvest",
        otherEmpty: { count: 1, kind: "pond" } }); } },
  );
  dockRow.appendChild(belt.element);
  dockRow.appendChild(createBulkButton(
    { icon: "basket", label: "All", visible: true, ariaLabel: "Harvest all" },
    { onTap: () => log("BulkButton tapped") },
  ).element);
  const zoom = createZoomControls(
    { canZoomIn: true, canZoomOut: false },
    { onZoomIn: () => log("Zoom in"), onZoomOut: () => log("Zoom out") },
  );
  dockRow.appendChild(zoom.element);

  const toastCard = card("Toast", "toast");
  const toast = createToast({ text: "Ichigo ripe", icon: "ichigo", shown: true });
  toastCard.appendChild(toast.element);
  const toast2 = createToast({ text: "+24 coins", icon: "coin", shown: true });
  toastCard.appendChild(toast2.element);
  animate((t) => {
    const phase = Math.floor(t / 1600) % 2;
    toast.update({ text: "Ichigo ripe", icon: "ichigo", shown: phase === 0 });
    toast2.update({ text: "+24 coins", icon: "coin", shown: phase === 1 });
  });

  const sheetCard = card("BottomSheet", "sheet");
  const sheet = createBottomSheet(
    { title: "Seeds", open: true, bodyHTML: "<p class='note'>Sheet body. Tap close, then reopen.</p>" },
    { onClose: () => { sheet.element.classList.add("closed"); log("Sheet closed"); } },
  );
  sheet.element.classList.add("sheetDemo");
  sheetCard.appendChild(sheet.element);
  const reopen = document.createElement("button");
  reopen.className = "toggle";
  reopen.textContent = "Reopen sheet";
  reopen.onclick = () => { sheet.element.classList.remove("closed"); log("Sheet open"); };
  sheetCard.appendChild(reopen);

  const trayCard = card("SeedTray · SeedCard · SeedDetail", "seed-tray");
  const detail = createSeedDetail(
    { sprite: CROPS.ichigo.sprite, name: displayName("ichigo"),
      priceHTML: "12 → 34", metaHTML: "Ripe 3m", favourite: true,
      canAct: true, actionLabel: "Plant" },
    { onFavourite: () => log("Favourite toggled"),
      onAction: () => log("Plant tapped") },
  );
  trayCard.appendChild(detail.element);
  const tray = createSeedTray({ label: "Seeds" });
  tray.grid.classList.add("seedGrid");
  trayCard.appendChild(tray.element);
  for (const key of ["ichigo", "ajisai", "kabocha", "wildflower", "lotus", "rice", "sakura_crop", "mikan"]) {
    const crop = CROPS[key];
    if (!crop) continue;
    const seedCard = createSeedCard(
      { key, sprite: crop.sprite, ariaLabel: displayName(key),
        stateClass: "seedCard" + (key === "ichigo" ? " current" : ""),
        badgeTopLeftHTML: iconHTML("droplet", 15, true),
        metaHTML: iconHTML("coin", 12, true) + `<span>${crop.cost}→${crop.sell}</span>` },
      { onSelect: () => log("Seed " + key),
        onDetail: () => log("Seed detail " + key) },
    );
    tray.grid.appendChild(seedCard.element);
  }

  const menuCard = card("MenuGrid", "menu");
  const menu = createMenuGrid(
    { items: [
      { id: "gardens", labelHTML: iconHTML("torii", 26) + "Gardens" },
      { id: "postcard", labelHTML: iconHTML("sakura_sprout", 26) + "Postcard" },
      { id: "music", labelHTML: iconHTML("lantern", 26) + "Music" },
      { id: "save", labelHTML: iconHTML("signpost", 26) + "Save file" },
    ] },
    { onItem: (id) => log("Menu " + id) },
  );
  menu.element.classList.add("menuGrid");
  menuCard.appendChild(menu.element);

  const systems = card("Systems: growth · pests · save codec", "systems");
  note(systems, "Growth: " + GROW_LABELS.join(" · "));
  note(systems, "Pests: " + Object.values(PEST_DEFS).map((p) => p.name).join(" · "));
  const snapshot = {
    v: 4, name: "Gallery garden", n: "gallery", land: 9, species: 3,
    cells: freshState(0).cells.map((c) =>
      [c.col, c.row, c.crop, c.stage, "soil"] as [number, number, string | null, string, string]),
  };
  const encoded = encodeVisitSnapshot(snapshot);
  const decoded = decodeVisitSnapshot(encoded);
  note(systems, `Visit link payload ${encoded.length} chars · roundtrip ${decoded?.name === snapshot.name ? "ok" : "FAILED"}`);
}

// ---------- Pixi components ----------
const TEX: TextureRegistry = {};
let spriteMaker = createSpriteMaker(TEX);
const audit: Array<Record<string, unknown>> = [];
const STATES = [
  "empty", "seeded", "needs-water", "watered", "sprout", "young",
  "bud", "plant", "ripe", "resting", "pest", "market",
] as const;
type GalleryState = typeof STATES[number];
const STATE_LABELS: Record<GalleryState, string> = {
  empty: "Empty soil", seeded: "Seeded", "needs-water": "Needs water",
  watered: "Watered", sprout: "Sprout", young: "Young", bud: "Bud",
  plant: "Plant", ripe: "Ripe", resting: "Resting", pest: "Pest",
  market: "Market",
};
function habitatOf(key: string): CellType {
  const needs = CROPS[key].needs;
  return needs === "pond" || needs === "paddy" || needs === "irrigation"
    ? needs : "soil";
}
function makeCell(key: string, stage: Stage, watered: boolean): Cell {
  return {
    col: 0, row: 0, crop: stage === "empty" ? null : key, stage,
    plantedAt: 0, ripeAt: 0, watered,
    harvestsLeft: CROPS[key].harvests || 1,
  };
}
interface StateView {
  view: InstanceType<typeof PIXI.Container>;
  pulse: Array<{ view: InstanceType<typeof PIXI.Container>; base: number }>;
}
function makeStateView(key: string, state: GalleryState, simpleSoil = false): StateView {
  const crop = CROPS[key];
  const habitat = habitatOf(key);
  const view = new PIXI.Container();
  view.label = `state-${key}-${state}`;
  const pulse: StateView["pulse"] = [];
  const centre = cellCentre({ col: 0, row: 0 });
  const stage: Stage =
    state === "empty" || state === "seeded" ? "empty" :
    state === "needs-water" || state === "watered" || state === "sprout" ? "sprout" :
    state === "young" || state === "bud" || state === "plant" ? "young" :
    state === "resting" ? (isPerennial(key) ? "resting" : "empty") : "ripe";
  const cell = makeCell(key, stage, state !== "needs-water");
  if (simpleSoil) {
    // Contact sheets: plain habitat diamond (full SoilPlot detail is
    // in the state strip) so every plant/state stays fast to render.
    const diamond = new PIXI.Graphics();
    diamond.poly([0, -23, 46, 0, 0, 23, -46, 0])
      .fill(habitat === "pond" ? 0x276c7b : habitat === "paddy" ? 0x3d8ab5 :
        habitat === "irrigation" ? 0x5d8a6a : 0x765039)
      .stroke({ width: 2, color: 0x3d2817, alpha: .8 });
    if (habitat === "irrigation") {
      diamond.poly([-36, -5, 36, -5, 46, 0, 36, 5, -36, 5, -46, 0])
        .fill({ color: 0x9fd4ee, alpha: .9 });
    }
    view.addChild(diamond);
  } else {
    const soil = createSoilPlot(
      { cell, type: habitat, selected: false, sowHighlight: "none", fresh: false,
        emptyMarkerSprite: crop.sprite },
      spriteMaker,
    ).view;
    soil.position.set(-centre[0], -centre[1]);
    view.addChild(soil);
  }
  if (habitat === "pond" || habitat === "paddy") {
    const water = createWaterPlot(cell, habitat, spriteMaker).view;
    water.position.set(water.position.x - centre[0], water.position.y - centre[1]);
    view.addChild(water);
  }
  if (state === "seeded") {
    const seeds = new PIXI.Graphics();
    for (const [x, y] of [[-10, 6], [0, 10], [10, 6], [-5, 2], [5, 2]]) {
      seeds.circle(x, y, 2.6).fill(0xf6e5bd).stroke({ width: 1.2, color: 0x60443a });
    }
    view.addChild(seeds);
    pulse.push({ view: seeds, base: 1 });
  }
  let baseX = 0, baseY = CROP_BASE_Y;
  if (stage !== "empty") {
    const cropView = createCropSprite(
      { cell, crop, selected: state === "resting" },
      { makeSprite: spriteMaker,
        onAnim: (entry) => { if (entry.glow) pulse.push({ view: entry.glow, base: 1 }); },
        onProgressRing: (ring) => drawProgressPetals(ring, .45),
        onDroplet: (ring, droplet, base) => pulse.push({ view: ring, base: 1 }, { view: droplet, base }) },
    ).view;
    cropView.position.set(0, 0);
    const scale = state === "bud" ? 1.14 : state === "plant" ? 1.32 : 1;
    if (scale !== 1) {
      cropView.scale.set(scale);
      cropView.position.y = CROP_BASE_Y * (1 - scale);
    }
    view.addChild(cropView);
    const sprites = cropView.children.filter(
      (child) => child instanceof PIXI.Sprite,
    ) as Array<InstanceType<typeof PIXI.Sprite>>;
    const main = sprites.sort((a, b) => b.height - a.height)[0];
    if (main) {
      baseX = main.x * scale;
      baseY = cropView.position.y + main.y * scale;
    }
    if (state === "bud") {
      const buds = new PIXI.Graphics();
      for (const [x, y] of [[-14, -34], [0, -44], [14, -34]]) {
        buds.circle(x, y, 5).fill(0xf4a9c0).stroke({ width: 1.6, color: 0x964732 });
      }
      view.addChild(buds);
      pulse.push({ view: buds, base: 1 });
    }
    if (state === "watered") {
      const droplet = spriteMaker("droplet", 20);
      droplet.anchor.set(.5, .5);
      droplet.position.set(30, -18);
      const ring = new PIXI.Graphics();
      ring.position.set(30, -18);
      ring.circle(0, 0, 12).fill({ color: 0xfff8e6, alpha: .92 })
        .stroke({ width: 2.2, color: 0x276c7b });
      const check = new PIXI.Graphics();
      check.moveTo(24, -18).lineTo(28.5, -13.5).lineTo(37, -24)
        .stroke({ width: 3, color: 0x405535 });
      view.addChild(ring, droplet, check);
      pulse.push({ view: ring, base: 1 });
    }
    if (state === "pest") {
      const pest = spriteMaker("pest_aphid", 34);
      pest.position.set(18, 2);
      const warning = createPestWarning(1);
      warning.position.set(32, -34);
      view.addChild(pest, warning);
      pulse.push({ view: warning, base: 1 }, { view: pest, base: pest.scale.x });
    }
    if (state === "market") {
      const badge = new PIXI.Container();
      badge.position.set(14, -40);
      const bg = new PIXI.Graphics();
      bg.roundRect(-24, -13, 48, 26, 9).fill(0xe9b842)
        .stroke({ width: 2.4, color: 0x1f150f });
      const text = new PIXI.Text({
        text: "-40%",
        style: { fontFamily: "system-ui", fontSize: 13, fontWeight: "900", fill: 0x35241f },
      });
      text.anchor.set(.5);
      badge.addChild(bg, text);
      view.addChild(badge);
      pulse.push({ view: badge, base: 1 });
    }
  }
  audit.push({ key, state, habitat, stage, baseX, baseY });
  return { view, pulse };
}
const galleryApps: Array<InstanceType<typeof PIXI.Application>> = [];
async function makeCanvas(
  parent: HTMLElement, width: number, height: number, label: string,
): Promise<InstanceType<typeof PIXI.Application>> {
  const app = new PIXI.Application();
  await app.init({
    width, height, background: 0x8b9a44, antialias: true,
    resolution: Math.min(devicePixelRatio || 1, 2), autoDensity: true,
  });
  app.canvas.dataset.galleryCanvas = label;
  app.stage.sortableChildren = true;
  parent.appendChild(app.canvas);
  galleryApps.push(app);
  // Only render canvases on screen: many WebGL contexts otherwise.
  new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) app.ticker.start();
      else app.ticker.stop();
    }
  }, { rootMargin: "200px" }).observe(app.canvas);
  return app;
}
function label(text: string, x: number, y: number, size = 11): InstanceType<typeof PIXI.Text> {
  const view = new PIXI.Text({
    text,
    style: { fontFamily: "system-ui", fontSize: size, fontWeight: "900",
      fill: 0x35241f, stroke: { color: 0xf6e5bd, width: 3 } },
  });
  view.anchor.set(.5, 0);
  view.position.set(x, y);
  view.zIndex = 99999;
  return view;
}

async function buildGardenComponents(): Promise<void> {
  const section = card("SoilPlot · CropSprite · FrontierPlot · Signs · Water · Decor", "garden");
  const app = await makeCanvas(section, 382, 330, "garden-components");
  const centre = cellCentre({ col: 0, row: 0 });
  const place = (view: InstanceType<typeof PIXI.Container>, x: number, y: number) => {
    view.position.set(view.position.x + x - centre[0], view.position.y + y - centre[1]);
    app.stage.addChild(view);
  };
  const empty = makeCell("ichigo", "empty", false);
  place(createSoilPlot({ cell: empty, type: "soil", selected: true,
    sowHighlight: "ok", fresh: false }, spriteMaker).view, 62, 58);
  const ripeCell = makeCell("ichigo", "ripe", true);
  place(createSoilPlot({ cell: ripeCell, type: "soil", selected: false,
    sowHighlight: "none", fresh: true }, spriteMaker).view, 160, 58);
  place(createCropSprite({ cell: ripeCell, crop: CROPS.ichigo, selected: true },
    { makeSprite: spriteMaker, onAnim: () => {}, onProgressRing: () => {},
      onDroplet: () => {} }).view, 160, 58);
  const pondCell = { ...makeCell("lotus", "ripe", true) };
  place(createSoilPlot({ cell: pondCell, type: "pond", selected: false,
    sowHighlight: "none", fresh: false }, spriteMaker).view, 258, 58);
  place(createWaterPlot(pondCell, "pond", spriteMaker).view, 258, 58);
  place(createCropSprite({ cell: pondCell, crop: CROPS.lotus, selected: false },
    { makeSprite: spriteMaker, onAnim: () => {}, onProgressRing: () => {},
      onDroplet: () => {} }).view, 258, 58);
  const frontier = createFrontierPlot(
    { cell: { col: 1, row: 0 }, owned: new Set(["0,0", "2,0", "1,1", "1,-1"]) },
    spriteMaker,
  ).view;
  const frontierCentre = cellCentre({ col: 1, row: 0 });
  frontier.position.set(338 - frontierCentre[0], 58 - frontierCentre[1]);
  app.stage.addChild(frontier);
  const paddyCell = { ...makeCell("rice", "young", true) };
  place(createSoilPlot({ cell: paddyCell, type: "paddy", selected: false,
    sowHighlight: "water", fresh: false }, spriteMaker).view, 62, 150);
  place(createWaterPlot(paddyCell, "paddy", spriteMaker).view, 62, 150);
  const channelCell = makeCell("wasabi", "empty", false);
  place(createSoilPlot({ cell: channelCell, type: "irrigation", selected: false,
    sowHighlight: "none", fresh: false }, spriteMaker).view, 160, 150);
  for (const [name, x, w] of [["torii", 248, 64], ["lantern", 308, 34], ["bamboo", 348, 52]] as const) {
    app.stage.addChild(createDecorSprite({ name, x, y: 176, width: w }, spriteMaker).view);
  }
  const signName = "My garden";
  app.stage.addChild(createGardenSign(
    { name: signName, x: 104, y: 262, width: measureGardenSignWidth(signName) },
    spriteMaker,
  ).view);
  app.stage.addChild(createBuySign(
    { label: "BUY PLOT", price: 55, affordable: true, x: 268, y: 224,
      width: measureBuySignWidth("BUY PLOT") },
  ).view);
  app.stage.addChild(createBuySign(
    { label: "BUY PLOT", price: 1810, affordable: false, x: 268, y: 300,
      width: measureBuySignWidth("BUY PLOT") },
  ).view);
  for (const [text, x, y] of [
    ["Soil", 62, 92], ["Crop", 160, 92], ["Pond", 258, 92], ["Frontier", 338, 92],
    ["Paddy", 62, 184], ["Channel", 160, 184], ["Decor", 300, 184],
    ["GardenSign", 104, 296], ["BuySign", 332, 268],
  ] as const) app.stage.addChild(label(text, x, y));
}

async function buildStateStrip(): Promise<void> {
  const key = params.get("crop") && CROPS[params.get("crop")!] ? params.get("crop")! : "ichigo";
  const section = card(`Animated state strip · ${displayName(key)}`, "state-strip");
  const app = await makeCanvas(section, 382, 560, "state-strip");
  const pulses: Array<{ view: InstanceType<typeof PIXI.Container>; index: number; base: number }> = [];
  const positions: Array<[number, number]> = [];
  STATES.forEach((state, index) => {
    const col = index % 3, rowIndex = Math.floor(index / 3);
    const x = 64 + col * 127, y = 78 + rowIndex * 132;
    positions.push([x, y]);
    const stateView = makeStateView(key, state);
    stateView.view.position.set(x, y);
    stateView.view.scale.set(1.05);
    app.stage.addChild(stateView.view);
    app.stage.addChild(label(STATE_LABELS[state], x, y + 34, 12));
    for (const item of stateView.pulse) pulses.push({ ...item, index });
  });
  const highlight = new PIXI.Graphics();
  highlight.zIndex = 100000;
  app.stage.addChild(highlight);
  animate((t) => {
    const active = Math.floor(t / 700) % STATES.length;
    const [x, y] = positions[active];
    highlight.clear();
    highlight.roundRect(x - 58, y - 62, 116, 112, 16)
      .stroke({ width: 4, color: 0xffd76b, alpha: .95 });
    for (const item of pulses) {
      const scale = item.base * (item.index === active ? 1 + Math.sin(t / 140) * .12 : 1);
      item.view.scale.set(scale);
    }
  });
  note(section, "Same plot, same crop base in every state. Highlight walks the sequence.");
}

async function buildPlantCategories(): Promise<void> {
  for (const [group, groupLabel] of PLANT_GROUPS) {
    const keys = Object.keys(CROPS).filter((key) => groupOf(key) === group);
    const section = card(`${groupLabel} · every plant, every state`, `plants-${group}`);
    const rowHeight = 58;
    const app = await makeCanvas(section, 382, 34 + keys.length * rowHeight, `plants-${group}`);
    STATES.forEach((state, index) => {
      app.stage.addChild(label(
        STATE_LABELS[state].replace("Needs water", "Thirsty").replace("Empty soil", "Soil"),
        92 + index * 24, 2, 7,
      ));
    });
    const pulses: Array<{ view: InstanceType<typeof PIXI.Container>; base: number }> = [];
    keys.forEach((key, rowIndex) => {
      const y = 58 + rowIndex * rowHeight;
      const name = label(displayName(key).split("·")[0].trim(), 38, y - 8, 8);
      name.anchor.set(.5, .5);
      app.stage.addChild(name);
      STATES.forEach((state, index) => {
        const stateView = makeStateView(key, state, true);
        stateView.view.position.set(92 + index * 24, y);
        stateView.view.scale.set(.24);
        app.stage.addChild(stateView.view);
        pulses.push(...stateView.pulse);
      });
    });
    const sweep = new PIXI.Graphics();
    sweep.zIndex = 100000;
    app.stage.addChild(sweep);
    animate((t) => {
      const active = Math.floor(t / 700) % STATES.length;
      sweep.clear();
      sweep.roundRect(92 + active * 24 - 12, 24, 24, keys.length * rowHeight + 8, 8)
        .stroke({ width: 2.5, color: 0xffd76b, alpha: .8 });
      const scale = 1 + Math.sin(t / 160) * .1;
      for (const item of pulses) item.view.scale.set(item.base * scale);
    });
  }
}

async function buildCharacters(): Promise<void> {
  const boySection = card("Boy: idle · walk 4 dirs · sow · water · harvest · celebrate · sleep", "boy");
  const boyApp = await makeCanvas(boySection, 382, 300, "boy-states");
  const boyStates = [
    "idle", "walk east", "walk west", "walk north", "walk south",
    "sow", "water", "harvest", "celebrate", "sleep",
  ] as const;
  const boyPoseByState: Record<string, BoyPose> = {
    idle: "idle", "walk east": "walk", "walk west": "walk",
    "walk north": "walk-north", "walk south": "walk-south",
    sow: "acting", water: "acting", harvest: "acting",
    celebrate: "celebrate", sleep: "sleep",
  };
  const boyToolByState = {
    sow: "plant", water: "water", harvest: "harvest",
  } as const;
  const boys = boyStates.map((state, index) => {
    const col = index % 5, rowIndex = Math.floor(index / 5);
    const x = 42 + col * 74, y = 96 + rowIndex * 132;
    const boy = createBoyView(spriteMaker);
    boy.view.position.set(x, y);
    boyApp.stage.addChild(boy.view);
    boyApp.stage.addChild(label(state, x, y + 12, 10));
    const tool = boyToolByState[state as keyof typeof boyToolByState];
    if (tool) boy.setTool(tool, state === "sow" ? 1 : -1, "ichigo");
    return { boy, state, x, y };
  });
  animate((t) => {
    for (const item of boys) {
      const phase = t / 260;
      let dx = 0, dy = 0, bob = 0, face = 1, toolLean = 0;
      if (item.state === "idle") bob = Math.sin(t / 4400 * Math.PI * 2) * 1.5;
      if (item.state.startsWith("walk")) {
        bob = Math.abs(Math.sin(phase)) * (item.state === "walk north" ? 3 : 4);
        if (item.state === "walk east") dx = Math.sin(t / 900) * 14;
        if (item.state === "walk west") { dx = -Math.sin(t / 900) * 14; face = -1; }
        if (item.state === "walk north") dy = -Math.abs(Math.sin(t / 900)) * 12;
        if (item.state === "walk south") dy = Math.abs(Math.sin(t / 900)) * 12;
      }
      const tool = boyToolByState[item.state as keyof typeof boyToolByState];
      if (tool) {
        face = item.state === "sow" ? 1 : -1;
        // Cycle the real PR-072 beat: contact, then settle, then rest.
        const timing = BOY_ACTION_TIMING[tool];
        const elapsed = t % (timing.durationMs + 700);
        item.boy.setActionProgress(Math.min(elapsed, timing.durationMs));
        bob = Math.abs(Math.sin(Math.min(1, elapsed / timing.durationMs)
          * Math.PI)) * 3;
        // Same acting lean the game controller applies (face*.13).
        toolLean = face * .13 * Math.sin(
          Math.min(1, elapsed / timing.durationMs) * Math.PI);
      }
      item.boy.view.position.set(item.x + dx, item.y + dy - bob);
      item.boy.setFace(face);
      const pose = boyPoseByState[item.state];
      const frame = item.boy.updatePose(
        pose, pose === "celebrate" ? t % 1400 : t, t, reduced);
      item.boy.sprite.rotation = frame.tiltRad + toolLean
        + (item.state.startsWith("walk") ? Math.sin(phase) * .02 : 0);
    }
  });

  Object.defineProperty(window, "__galleryBoyTools", {
    configurable: true,
    get: () => boys.map(({ boy, state }) => ({
      state,
      tool: boy.getTool().kind,
      carryingCan: boy.carryingCan,
      variant: boy.spriteVariant,
      pose: boy.currentPose,
      blink: boy.isBlinking,
      face: boy.face,
      spriteScaleX: boy.sprite.scale.x,
      flyCrop: boy.getTool().flyCrop
        ? { x: boy.getTool().flyCrop!.x, y: boy.getTool().flyCrop!.y }
        : null,
      toolChildren: boy.tool.children.length,
      timing: BOY_ACTION_TIMING,
      proportions: {
        boyWidth: BOY_SPRITE_WIDTH, boyHeight: BOY_SPRITE_HEIGHT,
        basketWidth: BASKET_WIDTH, basketHeight: BASKET_HEIGHT,
        flyCropWidth: FLY_CROP_WIDTH,
        celebrateHandSpan: CELEBRATE_HAND_SPAN,
        celebrateHandY: CELEBRATE_HAND_Y,
        basketOffsetX: BASKET_OFFSET_X,
        celebrateArmWidth: CELEBRATE_ARM_WIDTH,
      },
    })),
  });
  const animalSection = card(
    "Animals: idle · walk · run · sniff · graze · sit · sleep · follow · attracted · deterrent · collision",
    "animals",
  );
  const kinds = ANIMALS.map((animal) => animal.kind);
  const animalApp = await makeCanvas(animalSection, 382, 44 + kinds.length * 66, "animal-states");
  const animalStates = [
    "idle", "walk", "run", "sniff", "graze", "sit", "sleep",
    "follow", "attracted", "deterrent", "collision",
  ] as const;
  animalStates.forEach((state, index) => {
    animalApp.stage.addChild(label(state, 86 + index * 27, 2, 7));
  });
  const views: Array<{
    view: ReturnType<typeof createAnimalView>; kind: AnimalKind;
    state: typeof animalStates[number]; x: number; y: number; scale: number;
  }> = [];
  kinds.forEach((kind, rowIndex) => {
    const y = 76 + rowIndex * 66;
    const name = label(kind, 34, y - 18, 10);
    animalApp.stage.addChild(name);
    const cfg = ANIMALS.find((animal) => animal.kind === kind)!;
    animalStates.forEach((state, index) => {
      const x = 86 + index * 27;
      const view = createAnimalView(TEX, {
        kind, pose: "idle", face: 1, scale: cfg.scale, x, y, width: 42 * cfg.scale,
      });
      animalApp.stage.addChild(view.view);
      views.push({ view, kind, state, x, y, scale: cfg.scale });
      if (state === "attracted") {
        const heart = new PIXI.Graphics();
        heart.circle(x - 4, y - 46, 4).fill(0xf28ba8);
        heart.circle(x + 4, y - 46, 4).fill(0xf28ba8);
        heart.poly([x - 7, y - 43, x + 7, y - 43, x, y - 34]).fill(0xf28ba8);
        animalApp.stage.addChild(heart);
      }
      if (state === "deterrent") {
        const shield = new PIXI.Graphics();
        shield.poly([x, y - 58, x + 9, y - 54, x + 9, y - 42, x, y - 34, x - 9, y - 42, x - 9, y - 54])
          .fill({ color: 0x7ba23f, alpha: .92 }).stroke({ width: 1.6, color: 0x1f150f });
        animalApp.stage.addChild(shield);
      }
      if (state === "collision") {
        const obstacle = spriteMaker("stones", 30);
        obstacle.position.set(x + 14, y);
        animalApp.stage.addChild(obstacle);
        const ring = new PIXI.Graphics();
        ring.ellipse(x, y + 2, 20, 7).stroke({ width: 2, color: 0xc73e1d, alpha: .8 });
        animalApp.stage.addChild(ring);
      }
      if (state === "follow") {
        const boy = createBoyView(spriteMaker);
        boy.view.position.set(x + 18, y + 2);
        boy.view.scale.set(.62);
        animalApp.stage.addChild(boy.view);
      }
    });
  });
  animate((t) => {
    for (const item of views) {
      const moving = ["walk", "run", "follow", "collision"].includes(item.state);
      const speed = item.state === "run" ? 150 : 300;
      const pose = item.state === "sleep" ? "sleep" :
        moving ? (Math.floor(t / speed) % 2 ? "walk2" : "walk1") : "idle";
      let dx = 0;
      if (item.state === "walk" || item.state === "follow") dx = Math.sin(t / 800) * 7;
      if (item.state === "run") dx = Math.sin(t / 420) * 9;
      if (item.state === "collision") dx = Math.min(6, Math.abs(Math.sin(t / 700)) * 9);
      const bob = moving ? Math.abs(Math.sin(t / speed)) * (item.state === "run" ? 5 : 3) :
        item.state === "sleep" ? Math.sin(t / 900) : 0;
      const lean = item.state === "sniff" || item.state === "graze" ? .14 :
        item.state === "sit" ? -.06 : moving ? Math.sin(t / speed) * .04 : 0;
      item.view.update({
        kind: item.kind, pose, face: dx < -6 ? -1 : 1, scale: item.scale,
        x: item.x + dx, y: item.y, bob, lean,
        width: 42 * item.scale,
        squash: item.state === "sit" ? .9 : 1,
      });
    }
  });
}

async function boot(): Promise<void> {
  buildUI();
  await Assets.init({ manifest: "manifest.json", basePath: "assets/" });
  const preload = await Assets.loadBundle("preload");
  const gameplay = await Assets.loadBundle("gameplay");
  for (const bundle of [preload, gameplay]) {
    for (const name in bundle) {
      const sheet = bundle[name];
      if (sheet?.textures) for (const key in sheet.textures) TEX[key] = sheet.textures[key];
    }
  }
  makePixelSprites(TEX);
  spriteMaker = createSpriteMaker(TEX);
  await buildGardenComponents();
  await buildStateStrip();
  await buildPlantCategories();
  await buildCharacters();
  const done = document.createElement("p");
  done.className = "note";
  done.id = "galleryReady";
  done.textContent = "Gallery ready";
  root.appendChild(done);
  (window as unknown as { __gallery: unknown }).__gallery = {
    ready: true, reduced, audit, states: STATES,
    plants: Object.keys(CROPS), groups: PLANT_GROUPS.map(([group]) => group),
    setTime: (t: number) => { manualClock = true; runClock(t);
      for (const app of galleryApps) app.renderer.render(app.stage); },
    pause: () => { for (const app of galleryApps) app.ticker.stop(); },
    renderAll: () => { for (const app of galleryApps) app.renderer.render(app.stage); },
  };
  runClock(clockMs);
}
boot().catch((error) => {
  log("Gallery failed: " + (error?.message || error));
  console.error(error);
  // Surface failure to the visual test instead of a bare timeout.
  (window as unknown as { __gallery: unknown }).__gallery = {
    ready: false, error: String(error?.message || error),
  };
});
