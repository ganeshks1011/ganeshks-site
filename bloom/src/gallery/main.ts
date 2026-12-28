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
import { createCompanionHearts } from "../garden/components/CompanionHearts";
import { createBeeView } from "../garden/components/BeeView";
import { createDigSpotView } from "../garden/components/DigSpotView";
import { createPostboxView, drawMysteryPacket, mysteryQuestion } from "../garden/components/PostboxView";
import { DIG_DECOR } from "../systems/digSpots";
import { createSakuraView } from "../garden/components/SakuraView";
import { sakuraHeight, sakuraStage, sakuraWidth } from "../systems/sakura";
import type { SakuraStage } from "../systems/sakura";
import { createDecorSprite } from "../garden/components/DecorSprite";
import {
  createDropletBadge, createHarvestPips, createPestWarning,
  createRipeGlow, drawProgressPetals,
} from "../garden/components/Indicator";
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
import { buildUICards } from "./uiCards";
import { createDogView } from "../characters/components/Dog";
import { cellCentre, CROP_BASE_Y } from "../geometry";
import type { Cell, CellType, Stage } from "../types";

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
  // Indicator factories in isolation (PR-093 gallery coverage).
  const dropletBadge = createDropletBadge(spriteMaker);
  dropletBadge.ring.position.set(320, 150);
  dropletBadge.droplet.position.set(320, 150);
  app.stage.addChild(dropletBadge.ring, dropletBadge.droplet);
  const glow = createRipeGlow();
  glow.position.set(320, 196);
  app.stage.addChild(glow);
  const pips = createHarvestPips(5, 3);
  pips.position.set(320, 216);
  app.stage.addChild(pips);
  for (const [text, x, y] of [
    ["Soil", 62, 92], ["Crop", 160, 92], ["Pond", 258, 92], ["Frontier", 338, 92],
    ["Paddy", 62, 184], ["Channel", 160, 184], ["Decor", 300, 184],
    ["GardenSign", 104, 296], ["BuySign", 332, 268], ["Indicators", 320, 238],
  ] as const) app.stage.addChild(label(text, x, y));
}

async function buildCompanions(): Promise<void> {
  const section = card("Companion Hearts: pair · broken · reduced · thirsty wins", "companions");
  const app = await makeCanvas(section, 382, 210, "companions");
  const centre = cellCentre({ col: 0, row: 0 });
  const plot = (key: string, stage: Stage, watered: boolean, x: number, y: number) => {
    const cell = makeCell(key, stage, watered);
    for (const view of [
      createSoilPlot({ cell, type: "soil", selected: false,
        sowHighlight: "none", fresh: false }, spriteMaker).view,
      createCropSprite({ cell, crop: CROPS[key], selected: false },
        { makeSprite: spriteMaker, onAnim: () => {}, onProgressRing: () => {},
          onDroplet: () => {} }).view,
    ]) {
      view.position.set(view.position.x + x - centre[0], view.position.y + y - centre[1]);
      app.stage.addChild(view);
    }
  };
  const states = [
    ["pair", false, true], ["broken pair", false, false],
    ["reduced motion", true, true], ["thirsty wins", false, false],
  ] as const;
  const hearts: Array<ReturnType<typeof createCompanionHearts>> = [];
  states.forEach(([name, reducedMotion, show], i) => {
    const x = 52 + i * 94;
    plot("ichigo", "young", name !== "thirsty wins", x - 24, 92);
    if (name === "broken pair") plot("kabocha", "empty", false, x + 24, 116);
    else plot("ajisai", "young", true, x + 24, 116);
    if (show) {
      const view = createCompanionHearts({ x, y: 62, reducedMotion, phase: i });
      app.stage.addChild(view.view);
      hearts.push(view);
    }
    if (name === "thirsty wins") {
      const badge = createDropletBadge(spriteMaker);
      badge.ring.position.set(x - 24 + 31, 92 - 14);
      badge.droplet.position.set(x - 24 + 31, 92 - 14);
      app.stage.addChild(badge.ring, badge.droplet);
    }
    app.stage.addChild(label(name, x, 168, 10));
  });
  app.stage.addChild(label("Ichigo + Ajisai · +10% faster", 191, 190, 10));
  animate((t) => hearts.forEach((view) => view.tick(t)));
}


async function buildBeePollen(): Promise<void> {
  const section = card("Bee Pollen: hover · carry · deliver · reduced · variant", "bee-pollen");
  const app = await makeCanvas(section, 382, 300, "bee-pollen");
  const centre = cellCentre({ col: 0, row: 0 });
  const plot = (key: string, x: number, y: number, variant = false) => {
    const cell = makeCell(key, "ripe", true);
    if (variant) cell.variant = true;
    for (const view of [
      createSoilPlot({ cell, type: "soil", selected: false,
        sowHighlight: "none", fresh: false }, spriteMaker).view,
      createCropSprite({ cell, crop: CROPS[key], selected: false },
        { makeSprite: spriteMaker, onAnim: () => {}, onProgressRing: () => {},
          onDroplet: () => {} }).view,
    ]) {
      view.position.set(view.position.x + x - centre[0], view.position.y + y - centre[1]);
      app.stage.addChild(view);
    }
  };
  const bees: Array<ReturnType<typeof createBeeView>> = [];
  const states = [
    ["hover", false, 0.1, 0xf4a9c0], ["carry pollen", false, 0.5, 0x7a6ad7],
    ["deliver seed", false, 0.95, 0xe85d75], ["reduced motion", true, 0.1, 0xf8b500],
  ] as const;
  states.forEach(([name, reducedMotion, progress, colour], i) => {
    const x = 52 + i * 94;
    plot(i % 2 ? "kosumosu" : "ajisai", x, 118);
    const bee = createBeeView({ x, y: 52, facing: i % 2 ? -1 : 1,
      pollenColour: colour, reducedMotion, progress });
    bee.view.zIndex = 1000; // packet drops in front of the bloom
    app.stage.addChild(bee.view);
    bees.push(bee);
    app.stage.addChild(label(name, x, 168, 10));
  });
  // Parent vs keepsake variant, side by side at game size.
  plot("ajisai", 140, 248);
  plot("ajisai", 242, 248, true);
  app.stage.addChild(label("parent", 140, 278, 10));
  app.stage.addChild(label("keepsake variant", 242, 278, 10));
  animate((t) => bees.forEach((bee) => bee.tick(t)));
}

async function buildDigSpot(): Promise<void> {
  const section = card("Dog Sniff Dig", "dog-dig");
  const app = await makeCanvas(section, 382, 300, "dog-dig");
  const spots: Array<ReturnType<typeof createDigSpotView>> = [];
  const states = [
    ["waiting · pulse", false], ["reduced · no pulse", true],
  ] as const;
  states.forEach(([name, reducedMotion], i) => {
    const x = 58 + i * 118;
    const spot = createDigSpotView({ x, y: 84, reducedMotion });
    app.stage.addChild(spot.view);
    spots.push(spot);
    app.stage.addChild(label(name, x, 128, 10));
  });
  // Dog sits beside the waiting spot, nose toward the mound.
  const dog = createDogView(TEX, {
    pose: "idle", face: -1, scale: 1.35, x: 232, y: 116,
  });
  app.stage.addChild(dog.view);
  app.stage.addChild(label("dog waits", 232, 140, 10));
  // Boy dig pose, both facings, real action beat.
  const boys = ([1, -1] as const).map((face, i) => {
    const x = 282 + i * 62;
    const boy = createBoyView(spriteMaker);
    boy.view.position.set(x, 108);
    boy.setTool("dig", face);
    app.stage.addChild(boy.view);
    app.stage.addChild(label(face > 0 ? "dig east" : "dig west",
      x, 128, 10));
    return boy;
  });
  // Decor rewards at game size.
  DIG_DECOR.forEach((def, i) => {
    const x = 52 + i * 94;
    const decor = createDecorSprite(
      { name: def.sprite, x, y: 226, width: def.width,
        tint: def.tint }, spriteMaker);
    app.stage.addChild(decor.view);
    app.stage.addChild(label(def.id.replace("-", " "), x, 248, 10));
  });
  app.stage.addChild(label(
    "Tap the pawprints", 191, 276, 10));
  animate((t) => {
    spots.forEach((spot) => spot.tick(t));
    const timing = BOY_ACTION_TIMING.dig;
    const elapsed = t % (timing.durationMs + 700);
    boys.forEach((boy, i) => {
      boy.setActionProgress(Math.min(elapsed, timing.durationMs));
      // Same acting lean the game controller applies.
      boy.view.rotation = (i === 0 ? 1 : -1) * .12 * Math.sin(
        Math.min(1, elapsed / timing.durationMs) * Math.PI);
    });
  });
}

async function buildMysteryPostbox(): Promise<void> {
  const section = card("Mystery Seed Postbox", "mystery-postbox");
  const app = await makeCanvas(section, 382, 340, "mystery-postbox");
  const boxes: Array<ReturnType<typeof createPostboxView>> = [];
  const states = [
    ["empty postbox", false], ["packet waiting", true],
  ] as const;
  states.forEach(([name, waiting], i) => {
    const x = 64 + i * 118;
    const box = createPostboxView({ x, y: 118, waiting,
      reducedMotion: reduced });
    app.stage.addChild(box.view);
    boxes.push(box);
    app.stage.addChild(label(name, x, 142, 10));
  });
  // Sheet packet at sheet size: "?" only, never a plant name.
  const sheetG = new PIXI.Graphics();
  drawMysteryPacket(sheetG, 322, 74, 1.7, -.05);
  app.stage.addChild(sheetG);
  app.stage.addChild(mysteryQuestion(322, 74, 40));
  app.stage.addChild(label("packet (sheet)", 322, 142, 10));
  // Reveal: generic sprout, hinted young, full ripe.
  const centre = cellCentre({ col: 0, row: 0 });
  const reveal = [
    ["sprout — hidden", "sprout"], ["young — hint", "young"],
    ["ripe — known", "ripe"],
  ] as const;
  reveal.forEach(([name, stage], i) => {
    const x = 64 + i * 127;
    const cell = makeCell("kosumosu", stage, true);
    cell.mystery = true;
    for (const view of [
      createSoilPlot({ cell, type: "soil", selected: false,
        sowHighlight: "none", fresh: false }, spriteMaker).view,
      createCropSprite({ cell, crop: CROPS.kosumosu, selected: false },
        { makeSprite: spriteMaker, onAnim: () => {},
          onProgressRing: () => {}, onDroplet: () => {} }).view,
    ]) {
      view.position.set(view.position.x + x - centre[0],
        view.position.y + 238 - centre[1]);
      app.stage.addChild(view);
    }
    app.stage.addChild(label(name, x, 282, 10));
  });
  app.stage.addChild(label("Tap the postbox", 191, 316, 10));
  animate((t) => boxes.forEach((box) => box.tick(t)));
}

async function buildGiantSakura(): Promise<void> {
  const section = card("Giant Sakura: sapling · young · full · giant", "giant-sakura");
  const app = await makeCanvas(section, 382, 830, "giant-sakura");
  // Game widths (sapling 72 .. giant@100 248), ground lines
  // stacked so every stage reads at real size on mobile width.
  const stages: Array<[SakuraStage, number, number, number, string]> = [
    ["sapling", 9, 80, 140, "sapling · 9 plots"],
    ["young", 16, 255, 140, "young · 16 plots"],
    ["full", 36, 191, 362, "full · 36 plots"],
    ["giant", 100, 191, 622, "giant · 100 plots"],
  ];
  for (const [stage, plots, x, groundY, name] of stages) {
    const width = sakuraWidth(plots);
    const tree = createSakuraView({ x, y: groundY, stage, width,
      reducedMotion: reduced });
    app.stage.addChild(tree.view);
    app.stage.addChild(label(name, x, groundY + 8, 10));
    void sakuraHeight(plots);
    void sakuraStage(plots);
  }
  // Sign + indicator in front of the giant: both stay readable,
  // canopy never covers them (depth + reserved strip, PR-184).
  const sign = createGardenSign({ name: "My little garden",
    x: 191, y: 706, width: measureGardenSignWidth("My little garden") },
    spriteMaker);
  sign.view.zIndex = 90000;
  app.stage.addChild(sign.view);
  const badge = createDropletBadge(spriteMaker);
  badge.ring.position.set(316, 596);
  badge.droplet.position.set(316, 596);
  badge.ring.zIndex = 89500;
  badge.droplet.zIndex = 89501;
  app.stage.addChild(badge.ring, badge.droplet);
  app.stage.addChild(label("sign + indicator stay clear", 191, 762, 10));
  app.stage.addChild(label("The sakura grew", 191, 786, 12));
  note(section, "Derived from plot count, no save field. "
    + "Animals rest in the shade when idle.");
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
  const animalApp = await makeCanvas(animalSection, 382, 44 + (kinds.length + 1) * 66, "animal-states");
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
  // Resident dog through its own factory (PR-093 gallery coverage):
  // always present, follows the boy, both facings.
  const dogCfg = ANIMALS.find((animal) => animal.kind === "dog")!;
  const dogY = 76 + kinds.length * 66;
  animalApp.stage.addChild(label("dog (resident)", 34, dogY - 18, 10));
  const residentDogs = [1, -1].map((face, index) => {
    const dog = createDogView(TEX, {
      pose: "idle", face: face as -1 | 1,
      scale: dogCfg.scale, x: 120 + index * 90, y: dogY,
      width: 42 * dogCfg.scale,
    });
    animalApp.stage.addChild(dog.view);
    animalApp.stage.addChild(label(face === 1 ? "face +1" : "face -1",
      120 + index * 90, dogY + 8, 9));
    return dog;
  });
  Object.defineProperty(window, "__galleryDog", {
    configurable: true,
    get: () => residentDogs.map((dog) => ({
      face: dog.face, destroyed: dog.isDestroyed,
    })),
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

// Many gallery canvases share the browser WebGL context budget;
// a lost context must not crash rendering the rest.
function renderGalleryApps(): void {
  for (const app of galleryApps) {
    try {
      const gl = (app.renderer as unknown as {
        gl?: WebGLRenderingContext }).gl;
      if (gl?.isContextLost()) continue;
      app.renderer.render(app.stage);
    } catch { /* lost context: skip this card */ }
  }
}

async function boot(): Promise<void> {
  buildUICards({ card, row, note, animate, log, reduced });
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
  await buildCompanions(); // early: new-feature section must not bury under plant sheets
  await buildBeePollen();
  await buildDigSpot();
  await buildMysteryPostbox();
  await buildGiantSakura();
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
      renderGalleryApps(); },
    pause: () => { for (const app of galleryApps) app.ticker.stop(); },
    renderAll: () => { renderGalleryApps(); },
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
