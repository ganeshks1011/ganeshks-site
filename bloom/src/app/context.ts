// Shared game context: the typed boundary every extracted module
// receives. State lives here (one garden session), modules register
// their functions on it, then init in original main.ts order. Every
// field declares an exact signature; the boundary is fully typed,
// with no untyped values left. Tightened features
// (characters/animalController, app/viewport, app/hashLinks,
// app/pixiBoot, ui/seedIcons, pwa/retention, ui/orderDaily,
// garden/camera, systems/ambient, characters/boyController,
// game/bulk, ui/toastMusic, input/gestures, ui/sheets,
// ui/seedPicker, ui/landSheet, game/progression, save/saveFile,
// save/sharePostcard, game/actions, ui/modeHud, ui/plantSheet,
// ui/marketSheet, app/debugSurface, systems/pestController,
// garden/render, save/gardensUi, garden/sceneSync, game/requests)
// declare exact signatures.

import type {
  AnimalConfig, AnimalKind, AnimalPresenceMap, AnimalRuntime,
  AnimalSpot, AttractionResult, CollisionBody, DecorItem,
  GardenBounds, Obstacle, SignRect,
  AnimalView, BoyActionKind, BoyActionTimeline, BoyDirection, BoyPose,
  BoyToolKind, BoyView, BoyVisitOptions, BoyVisitTask,
} from "../characters/index";
import type {
  Camera, Cell, CellType, CropDef, PlantCondition, PlantFamily,
  SaveState,
} from "../types";
import type { CellCoord, Point } from "../geometry";
import type {
  Application, Assets, Container, Graphics, Rectangle, Sprite, Text,
  Texture as PixiTexture, Ticker, TilingSprite,
} from "pixi.js";
import type {
  GardenEntry, GardenRepository, GardenStore, SaveRecovery,
  SaveError, PreparedGardenStorage,
} from "../save/index";
import type {
  BeeFlight, DigSpot, Harmony, MarketOffer, MysteryPacket, PestDef, PestKind,
  ProceduralMusic,
} from "../systems/index";
import type { BoyMode, ModeCounts, SheetController } from "../ui/index";
export type { BoyMode, ModeCounts };
import type { SaveEnvelope, VisitSnapshot } from "../save/index";
import type {
  CropAnimEntry, SpriteMaker, TextureRegistry,
} from "../garden/index";

/** The Pixi constructors garden/pixi re-exports, exposed on window
 *  for tests and the debug surface (app/viewport assigns it). */
export interface PixiNamespace {
  Application: typeof Application;
  Assets: typeof Assets;
  Container: typeof Container;
  Graphics: typeof Graphics;
  Rectangle: typeof Rectangle;
  Sprite: typeof Sprite;
  Text: typeof Text;
  Texture: typeof PixiTexture;
  TilingSprite: typeof TilingSprite;
}

/** Loading-screen API the inline index.html script installs. */
export interface BloomLoaderApi {
  set(progress: number, label?: string): void;
  finish(): void;
  fail(): void;
}

/** Smart-load summary app/pixiBoot publishes for tests. */
export interface SmartLoadState {
  critical: string[];
  bundles: string[];
  deferred: number;
  emptyPlots: boolean;
  playableAt: number;
  deferredDone?: boolean;
}

/** Test/debug surface app/debugSurface installs as window.__bloom.
 *  Its members are the context functions themselves, so the honest
 *  boundary type is a name-to-value record. */
export type BloomDebugSurface = Record<string, unknown>;

declare global {
  interface Window {
    PIXI: PixiNamespace; BloomLoader: BloomLoaderApi;
    __bloom: BloomDebugSurface; __bloomBuild: string;
    __bloomDev: boolean; __festivalActive: boolean;
    __needTiers: number[];
    __bloomTapAckAt?: number;
    __bloomSwUpdate?: string; __bloomStorage: PreparedGardenStorage;
    __pickerSyncMs: number; __pickerVisibleMs: number;
    __pixiReady: boolean;
    __pixiResize?: () => void; __bloomModules: string[];
    __plantTimer: ReturnType<typeof setInterval> | null;
    __smartLoad: SmartLoadState;
    qrcode?: QrCodeFactory;
  }
  interface Navigator { standalone?: boolean }
  var BloomLoader: BloomLoaderApi;
}

export interface BloomModule {
  destroy(): void;
}

export interface SafeBand {
  top: number; bottom: number; height: number; center: number;
}

export interface LayoutCache {
  cells: Cell[]; n: number; gid: string; digN: number;
  /** Portrait layout differs (decor/sign compression, b20), so a
   *  rotate must rebuild the cache even with the same cells. */
  portrait: boolean;
  /** Narrow portrait (<=370px) shifts cherry/lantern right. */
  narrow: boolean;
  bounds: GardenBounds; frontier: CellCoord; frontierPos: Point;
  nameSign: Point; decor: DecorItem[];
}

/** Backdrop parallax offsets (garden/render backdropParallax). */
export interface BackdropParallax {
  parX: number; parY: number; dx: number; dy: number;
}

/** Swaying decor entry (garden/sceneSync fills, pixiTick animates). */
export interface AmbientDecorEntry {
  cont: Container; phase: number; amp: number;
}

/** Crop progress ring awaiting per-frame redraw (garden/render). */
export interface ProgressRing {
  g: Graphics; cell: Cell; petals?: number;
}

/** One expanding water ripple (input/gestures pushes, sceneSync
 *  animates and expires). */
export interface Ripple { x: number; y: number; t: number }

/** Thirst droplet badge: ring, droplet sprite, base scale. */
export type DropletBadge = [Graphics, Sprite, number];

/** Pixi scene layers (app/pixiBoot creates them, garden/render
 *  resets the holder before boot). Sprite maps are keyed by animal
 *  kind (animalSprites) and by cell key (pestSprites/pestWarnings). */
export interface GardenLayers {
  backdrop: Container;
  forest: Container;
  haze: Container;
  world: Container;
  grass: Container;
  soil: Container;
  entities: Container;
  fx: Graphics;
  particles: Graphics;
  ghost: Container;
  ambience: Graphics;
  ambient: Graphics;
  animals: Container;
  animalSprites: Partial<Record<AnimalKind, AnimalView>>;
  pestSprites: Record<string, Sprite>;
  grassMask: Graphics;
  pestWarnings: Record<string, Container>;
  favourBubble?: Container;
}

export interface FrameMetrics {
  cx: number; contentCy: number; band: SafeBand; fitZ: number; z: number;
}

export interface WorldPoint { x: number; y: number }

/** Boy runtime state (characters/boyController owns it). */
export interface BoyState {
  x: number; y: number; face: number; dirX: number; dirY: number;
  direction: BoyDirection; queue: BoyVisitTask[];
  task: BoyVisitTask | null; path: WorldPoint[];
  action: number; actionKind: BoyActionKind | null;
  actionElapsed: number; timeline: BoyActionTimeline | null;
  phase: number; visited: string[]; idleMs: number;
  celebrateMs: number; pendingCelebrate: boolean; pose: BoyPose;
  vx?: number; vy?: number; speed?: number; flyK?: number;
}

export type ToastActionKind = "planted" | "watered" | "harvested" | "ripe";

export interface ToastAggregate {
  planted: number; watered: number; harvested: number; ripe: number;
  coins: number; detail: string; lastAt: number; firstAt: number;
}

export interface FestivalState { active: boolean; target: number; sold: number }

export interface GesturePointer {
  x: number; y: number; cx: number; cy: number; moved: boolean;
  kind: string; mode: string; painted: Set<number>; harvested: number;
  batched?: boolean;
}

export interface GesturePinch {
  d: number; z: number; mx: number; my: number; w: Point;
}

/** Result of canPlant: ok, or why not (locked carries its reason). */
export interface PlantCheck {
  ok: boolean; locked?: boolean; reason?: string; toastReason?: string;
}

/** Next land milestone (state/milestones owns the content). */
export interface NextMilestone {
  title: string; major: boolean; land: number; body: string;
  icon: string; crop?: string;
}

/** Seed-picker preset: open on a group/filter/detail (pond, paddy,
 *  channel, resting-plot replace) with a title and message. */
export interface PickerPreset {
  group: string; filter: string; detail: string | null;
  title?: string; msg?: string;
}

/** The #picker element plus the state seedPicker hangs on it. */
export interface SeedPickerElement extends HTMLElement {
  _preset?: PickerPreset | null;
  _cell?: Cell | null;
  _built?: boolean;
  _refresh: () => void;
  _suppressClick?: number;
}

export interface SeedMetaRowElement extends HTMLElement {
  _html?: string;
}

/** A seed card button plus the check/handlers seedPicker hangs on it. */
export interface SeedCardElement extends HTMLButtonElement {
  _chk: PlantCheck;
  _locked: boolean;
  _showDetail: () => void;
  _plant: () => void;
  _hay?: string;
  _animal?: AnimalConfig | null;
  _mr?: SeedMetaRowElement | null;
}

/** Deferred beforeinstallprompt event (not in the DOM lib). */
export interface InstallPromptEvent extends Event {
  prompt: () => void;
  userChoice: Promise<{ outcome: string }>;
}

/** Animal request card (game/requests owns the list). */
export interface GardenRequest {
  who: string; text: string; hint?: string; icon: string;
  reward: string; check: () => boolean; prog?: () => number[];
  /** Animal favour (2026-12-30): asking animal + wanted plant. */
  kind?: string; plant?: string;
}

/** Discovery card (game/progression owns the queue; milestones and
 *  animal visits supply cards, crop/animal drive the action). */
export interface DiscoveryCard {
  title: string; body: string; icon: string; major: boolean;
  crop?: string; animal?: string; land?: number; at?: number;
}

/** Level seals summary (game/progression levelSeals). */
export interface LevelSeals {
  lv: number; next: number; plots: number; distinct: number;
  habitats: number; animals: number; seals: boolean[];
}

/** QR encoder factory from qr.js (save/sharePostcard loads it). */
export interface QrCode {
  addData(data: string, mode: string): void;
  make(): void;
  getModuleCount(): number;
  isDark(row: number, col: number): boolean;
}
export type QrCodeFactory = (typeNumber: number,
  errorCorrectionLevel: string) => QrCode;

/** Drawn QR geometry (save/sharePostcard drawQrCode). */
export interface QrDrawResult { modules: number; scale: number; drawn: number }

/** Postcard scene summary kept for share/debug (sharePostcard). */
export interface PostcardScene {
  scale: number; plots: number; decor: number; sakura: string;
  animals: string[]; boy: boolean;
}

/** In-flight postcard share state (save/sharePostcard owns it). */
export interface PostcardState {
  blob: Blob | null; objectUrl: string | null; visitUrl: string;
  name: string; qrModules: number; scene: PostcardScene | null;
  copied: boolean; making: boolean;
}

/** Parsed save awaiting load confirmation (save/saveFile). */
export interface ParsedSave { state: SaveState; savedAt: string | null }

/** One burst particle (game/actions burst owns creation). */
export interface Particle {
  x: number; y: number; vx: number; vy: number;
  t: number; life: number; col: number; r: number; fly: boolean;
}

/** Harvest chain counter (game/actions sellInner). */
export interface HarvestChain { n: number; at: number }

/** Freshly bought plot awaiting its gold trace (game/actions). */
export interface LandReveal { col: number; row: number; t: number }

/** Daily goal targets (game/actions goalTargets). */
export interface GoalTargets { sell: number; buy: number; plant: number }

/** One Next/Goals row (game/actions tomorrowRowObjects). */
export interface TomorrowRow {
  kind: string; icon: string; label: string;
  detail?: string; reward?: string; count?: string; progress?: number;
}

/** Planting options (mystery packet seed, game/actions plantInner). */
export interface PlantOptions { mystery?: boolean }

/** Sell bonus parts + capped total (ui/marketSheet bonusBreakdown). */
export interface BonusBreakdown {
  parts: [string, number][]; total: number;
}

/** Clear-plot undo record persisted in the save slot (ui/plantSheet). */
export interface ClearUndoRecord {
  gardenId?: string; col?: number; row?: number; at?: number;
  index?: number; cell?: Cell;
}

/** Pest definition plus its arrival/deterrent predicates
 *  (systems/pestController owns the table). */
export interface PestRuntime extends PestDef {
  test: (cell: Cell) => boolean;
  deter: (cell: Cell, now?: number) => boolean;
}

/** Pest table keyed by kind; string indexing covers save cells
 *  whose pest field is still an unvalidated string. */
export type PestTable = Record<PestKind, PestRuntime> &
  Record<string, PestRuntime>;

export interface BloomContext {
  cv: HTMLCanvasElement;
  wrap: HTMLElement;
  VW: number;
  VH: number;
  DPR: number;
  safeBandCache: SafeBand | null;
  reduced: boolean;
  resize: () => void;
  regrowMs: (cell: Cell) => number;
  migrateHarvests: () => void;
  harvestCell: (cell: Cell) => string;
  conditionMetFor: (cell: Cell, key: string | null | undefined) => boolean;
  conditionMet: (cell: Cell) => boolean;
  SOFT_COND: (PlantCondition | undefined)[];
  habitatFactor: (cell: Cell, key?: string | null) => number;
  /** Adjacency harmony preview == sim factor (systems/harmony). */
  harmonyForCell: (cell: Cell, key: string) => Harmony;
  PRED_CACHE: Record<string, string[]>;
  predecessors: (k: string) => string[];
  _grownRef: string[] | null;
  _grownLen: number;
  _grownCache: Set<string> | null;
  grownSet: () => Set<string>;
  milestoneMet: (k: string) => boolean;
  _unlockKey: string;
  _unlockCache: Record<string, boolean>;
  isUnlocked: (k: string) => boolean;
  unlockReason: (k: string) => string;
  migrateMilestones: () => void;
  gardenTier: () => number;
  levelSeals: () => LevelSeals;
  nextPlantMilestone: () => string | null;
  UNLOCKS: [string, CropDef][];
  gardenLevel: () => number;
  nextUnlock: () => [string, CropDef] | undefined;
  nextMilestone: () => NextMilestone | null;
  discoveryQueue: DiscoveryCard[];
  discoveryTimer: ReturnType<typeof setTimeout> | null;
  showDiscovery: (m: DiscoveryCard) => void;
  nextLandType: () => CellType;
  _cellIdx: Map<string, number> | null;
  _cellIdxFor: Cell[] | null;
  _cellIdxLen: number;
  cellIndex: () => Map<string, number>;
  cellAtCoord: (col: number, row: number) => Cell | null;
  neighbours: (cell: CellCoord) => Cell[];
  adjacentWater: (cell: CellCoord) => boolean;
  isIrrigated: (cell: CellCoord) => boolean;
  canPlant: (cell: { col: number; row: number;
      crop?: string | null; type?: Cell["type"] } | null | undefined,
    key: string | null | undefined) => PlantCheck;
  cropKeysForSheet: () => string[];
  grownInGroup: (g: string) => number;
  seasonNow: () => string;
  featuredCrop: () => string;
  FEATURED: string;
  gardenName: (state?: SaveState) => string;
  S: SaveState;
  saveRepository: GardenRepository;
  saveStorage: PreparedGardenStorage | null;
  saveStorageBackend: () => string;
  flushSaveStorage: () => Promise<void>;
  saveLoadErrors: SaveError[];
  saveRecovery: SaveRecovery | null;
  commitSaveRecovery: () => boolean;
  showSaveRecovery: () => void;
  assetRetryPending: () => boolean;
  replaceState: (state: SaveState) => SaveState;
  runStateMigrations: () => void;
  GARDENS_KEY: string;
  MAX_GARDENS: number;
  gardenStore: GardenStore;
  activeGardenId: string;
  newGardenId: () => string;
  cloneState: (state: SaveState) => SaveState;
  gardenJson: Map<string, string>;
  gardenEntry: (garden: GardenEntry) => string;
  persistGardens: () => boolean;
  saveHealthy: boolean;
  activeGarden: () => GardenEntry | null;
  normalizeState: (state: SaveState) => SaveState;
  visitMode: boolean;
  ownGardenBackup: SaveState | null;
  bulkDepth: number;
  saveDepth: number;
  saveDirty: boolean;
  panSeenCache: boolean | null;
  withSaveBatch: <T>(fn: () => T) => T;
  save: () => boolean;
  activateGarden: (id: string, skipSave?: boolean) => boolean;
  uniqueGardenName: (base?: string, excludeId?: string) => string;
  createGarden: (state?: SaveState, name?: string, source?: string) => string | null;
  selected: number | null;
  armedSeed: string | null;
  boyMode: BoyMode;
  companionPairCount: number;
  sakuraState: () => {
    stage: string; step: number; plots: number;
    x: number; y: number; width: number; height: number;
    canopyBottom: number; trunkRx: number; trunkRy: number;
  };
  boyModeManual: boolean;
  particles: Particle[];
  ripples: Ripple[];
  reveal: LandReveal | null;
  chain: HarvestChain;
  bee: { x: number; y: number; t: number };
  beeFlight: BeeFlight | null;
  keepsakeCount: (key: string) => number;
  checkPollination: (now?: number) => void;
  pollinationState: () => {
    flying: boolean; variantOf: string | null;
    keepsakeSeeds: Record<string, number>;
    keepsakeDay: string | null;
  };
  checkDigSpot: (now?: number) => void;
  tapDigSpot: () => boolean;
  checkMysterySeed: (now?: number) => void;
  tapPostbox: () => boolean;
  openMysterySheet: () => void;
  plantMysterySeed: () => boolean;
  postboxWorld: { x: number; y: number } | null;
  mysterySeedState: () => {
    packet: MysteryPacket | null;
    mysteryCount: number;
    planting: boolean;
    postbox: { x: number; y: number } | null;
  };
  digSpotState: () => {
    spot: DigSpot | null;
    digCount: number;
    digDecor: Array<{ id: string; x: number; y: number }>;
    digging: boolean;
    reveal: { x: number; y: number } | null;
  };
  camTarget: Camera | null;
  readyCount: () => number;
  price: () => number;
  demandCap: () => number;
  speciesCap: () => number;
  demandValue: (cell: Cell) => number;
  bonusBreakdown: (cell: Cell) => BonusBreakdown;
  baseSellValue: (cell: Cell) => number;
  sellValue: (cell: Cell) => number;
  _marketEligibleKey: string;
  _marketEligible: string[];
  marketOffer: (now?: number) => MarketOffer | null;
  seedCost: (k: string) => number;
  marketPremium: (k: string) => number;
  sellPriceFor: (k: string) => number;
  priceLine: (k: string) => string;
  marketWinSeen: number | null;
  _marketBtn: HTMLElement | null;
  _marketCd: unknown;
  _marketSheetEl: HTMLElement | null;
  syncMarket: () => void;
  idleStart: (fn: () => void) => number | ReturnType<typeof setTimeout>;
  showMarket: () => void;
  ripeIchigo: () => Cell[];
  syncCurrentSeed: () => void;
  setCurrentSeed: (k: string) => void;
  sowSeedKey: () => string;
  sowTargets: (key?: string) => Cell[];
  emptyByType: () => Record<CellType, number>;
  sowOtherEmpty: () => { n: number; kind: "pond" | "soil" };
  modeCounts: () => ModeCounts & { empty: number };
  thirstyTargets: () => Cell[];
  sowFocusKey: string | null;
  waterFocusKey: string | null;
  jumpToNextThirsty: () => Cell | null;
  bulkWater: () => number;
  sowHintText: () => string;
  modeHintText: (n?: { sow: number; water: number; harvest: number }) => string;
  jumpToNextSowTarget: () => Cell | null;
  suggestedMode: (n?: ModeCounts) => BoyMode;
  syncModeUI: (n?: ModeCounts) => void;
  setBoyMode: (mode: BoyMode, manual?: boolean) => void;
  syncArmed: (n?: ModeCounts) => void;
  syncLevelBtn: () => void;
  showLevel: () => void;
  hudSig: string;
  syncHUD: () => void;
  toastBusy: boolean;
  toastAgg: ToastAggregate | null;
  toastLockUntil: number;
  toastHideTimer: ReturnType<typeof setTimeout> | null;
  toastPendingTimer: ReturnType<typeof setTimeout> | null;
  toastLastText: string;
  toastLastAt: number;
  toastSlot: HTMLElement | null;
  toastIcon: (t: string) => string;
  showToastNow: (t: string, icon?: string | null, aria?: string | null,
    holdMs?: number) => void;
  hideToast: () => void;
  aggText: (a: ToastAggregate) => string;
  aggIcon: (a: ToastAggregate) => string;
  actionToast: (kind: ToastActionKind, n?: number, coins?: number,
    detail?: string) => void;
  toast: (t: string, icon?: string | null, aria?: string | null,
    opts?: { priority?: string }) => void;
  hintSeq: number;
  hint: (t: string, queuedAt?: number) => void;
  tipsSeen: () => string[];
  tipNow: () => string | null;
  clearToast: () => void;
  buzz: (ms?: number) => void;
  music: ProceduralMusic;
  musicOn: boolean;
  pluck: (f?: number) => void;
  startMusic: () => void;
  stopMusic: () => void;
  syncMusicUI: () => void;
  setMusic: (on: boolean) => void;
  _layoutCache: LayoutCache | null;
  computeFrontierCell: () => CellCoord;
  layoutCache: () => LayoutCache;
  gardenBounds: () => GardenBounds;
  frontierCell: () => CellCoord;
  frontierPos: () => Point;
  toScreen: (x: number, y: number) => Point;
  toWorld: (x: number, y: number) => Point;
  MAX_ZOOM: number;
  frameMetrics: () => FrameMetrics;
  minZoom: () => number;
  clampZoom: (z: number) => number;
  safeInset: (name: string) => number;
  safeBand: () => SafeBand;
  frameGarden: (animate?: boolean) => void;
  horizonY: number;
  baseHorizon: number;
  homeCam: { x: number; y: number; z?: number };
  parX: number;
  parY: number;
  backdropParallax: () => BackdropParallax;
  computeDecor: (bounds: GardenBounds) => DecorItem[];
  decorList: () => DecorItem[];
  beePos: () => Point;
  BIOME_SOIL: number[];
  app: Application | null;
  TEX: TextureRegistry;
  sceneSig: string;
  decorSig: string;
  animCrops: CropAnimEntry[];
  progressRings: ProgressRing[];
  L: GardenLayers;
  ambientDecor: AmbientDecorEntry[];
  dropletBadges: DropletBadge[];
  frameEMA: number;
  slowFrames: number;
  pixiReady: boolean;
  spriteMaker: SpriteMaker;
  sprite: SpriteMaker;
  grassTex: PixiTexture | null;
  makeGrassTexture: () => PixiTexture;
  buildGrass: () => void;
  buildBackdrop: () => void;
  soilGraphics: () => Container;
  cropContainer: (cell: Cell) => Container;
  nameSignPos: () => Point;
  _nameSignWidthCache: { name: string | null; w: number };
  nameSignWidth: () => number;
  nameSignAt: (wx: number, wy: number) => boolean;
  nameSignWorld: Point | null;
  buySignWorld: Point | null;
  nameSignScale: number;
  buySignScale: number;
  nameSignContainer: () => Container;
  signLabel: () => string;
  _signWidthCache: { label: string | null; w: number };
  signWidth: () => number;
  signContainer: () => Container;
  boy: BoyState | null;
  boyCont: BoyView["view"] | null;
  boySprite: BoyView["sprite"] | null;
  boyShadow: BoyView["shadow"] | null;
  boyTool: BoyView["tool"] | null;
  boyToolKind: BoyToolKind;
  bulkBoy: boolean;
  boyView: BoyView | null;
  boyHome: () => WorldPoint;
  ensureBoy: () => void;
  pointInCell: (x: number, y: number, cell: CellCoord,
    pad?: number) => boolean;
  boyStandPoint: (cell: CellCoord) => WorldPoint;
  segHitsRect: (a: WorldPoint, b: WorldPoint,
    r: { x0: number; x1: number; y0: number; y1: number }) => boolean;
  boyRoute: (from: WorldPoint, to: WorldPoint) => WorldPoint[];
  drawBoyTool: (kind: BoyActionKind | null,
    cropKey?: string | null) => void;
  boyVisit: (cell: (CellCoord & { crop?: string | null }) | null | undefined,
    kind: BoyActionKind, cropKey?: string | null,
    options?: BoyVisitOptions) =>
    { queued: number; coalesced: boolean; dropped: number };
  boyStartNext: () => void;
  boyDoAction: () => void;
  boyContact: () => void;
  boyCelebrate: () => void;
  updateBoy: (dtMs?: number) => void;
  buildEntities: () => void;
  syncScene: (force?: boolean) => void;
  drawQueued: boolean;
  draw: () => void;
  drawNow: () => void;
  pixiTick: (ticker: Ticker) => void;
  phaseNow: () => string;
  ambienceSig: string;
  morningFine: () => void;
  dawnBloom: () => void;
  applyAmbience: (force?: boolean) => void;
  ambientLast: number;
  drawAmbient: (now: number) => void;
  migrateAnimalFriends: (force?: boolean) => void;
  animalAttraction: (cfg: AnimalConfig, now?: number) => AttractionResult;
  attractionForCrop: (cropKey: string) => AnimalConfig[];
  animalHintForCrop: (cropKey: string) => string;
  animalMeterText: (cfg: AnimalConfig, att: AttractionResult) => string;
  updateAnimalPresence: (now?: number, announce?: boolean) => AnimalPresenceMap;
  animalObstacles: (bounds?: GardenBounds, decor?: readonly DecorItem[]) => Obstacle[];
  animalSignRects: () => SignRect[];
  inSignRect: (body: CollisionBody, x: number, y: number) => boolean;
  pushOutOfSigns: (body: CollisionBody, x: number, y: number) => [number, number];
  resolveAnimalPos: (body: CollisionBody, pos: { x: number; y: number },
    bounds: GardenBounds, decor?: readonly DecorItem[]) => { x: number; y: number };
  animalPosAt: (cfg: AnimalConfig, t: number, bounds: GardenBounds,
    pondDecor?: DecorItem | null, decor?: readonly DecorItem[]) => { x: number; y: number };
  animalSpot: (cfg: AnimalConfig, now: number, bounds: GardenBounds,
    pondDecor?: DecorItem | null, decor?: readonly DecorItem[]) => AnimalSpot;
  animalRuntime: (kind: AnimalKind) => AnimalRuntime | undefined;
  PESTS: PestTable;
  animalPresent: (kind?: AnimalKind) => boolean;
  herbCount: () => number;
  pestFor: (cell?: Cell | null) => PestKind | null;
  clearPest: (cell?: Cell | null, why?: string) => boolean;
  updatePests: (now?: number) => number;
  scarePest: (cell?: Cell | null) => boolean;
  drawPests: (g: Graphics, now: number) => void;
  drawAnimals: (g: Graphics, now: number, bounds: GardenBounds,
    decor: DecorItem[], pondDecor: DecorItem | null,
    sakura?: DecorItem | null, flowers?: DecorItem | null) => void;
  ghostCell: number | null;
  updateGhost: () => void;
  atlasLoaded: Record<number, boolean>;
  atlasLoading: Record<number, Promise<boolean> | undefined>;
  SHEET_NAMES: string[];
  bundleForSheet: (idx: number) => string;
  assetsReady: Promise<unknown> | null;
  initAssets: () => Promise<unknown> | null;
  loadAtlas: (idx: number) => Promise<boolean>;
  ensureCropAtlas: (k: string | null | undefined) => void;
  neededTiers: () => number[];
  cacheDeferredAtlases: () => Promise<void>;
  deferRest: () => void;
  makePixelSprites: () => void;
  initPixi: () => Promise<void>;
  burst: (wx: number, wy: number, col: number, n: number,
    fly?: boolean) => void;
  openPet: (kind: string) => void;
  petAt: (wx: number, wy: number) => string | null;
  petAction: (action: string) => boolean;
  petState: () => { kind: string; name: string; hearts: number;
    following: boolean; canFeed: boolean };
  coinPop: (sx: number, sy: number, txt: string) => void;
  goalTargets: () => GoalTargets;
  checkGoal: () => void;
  sell: (cell?: Cell | null, sx?: number, sy?: number) => boolean;
  isHarvestPending: (cell?: Cell | null) => boolean;
  harvestPendingSig: () => string;
  sellInner: (cell?: Cell | null, sx?: number, sy?: number,
    atContact?: boolean) => boolean;
  clampRipeAt: () => boolean;
  tomorrowRows: () => [string, string][];
  tomorrowLines: () => string[];
  showTomorrow: () => void;
  tomorrowPicture: () => string;
  maybeTomorrowCard: () => void;
  plant: (cell: Cell, cropKey: string | null | undefined,
    silent?: boolean) => boolean;
  plantInner: (cell: Cell, cropKey: string, silent?: boolean,
    atContact?: boolean, opts?: PlantOptions) => boolean;
  buyLand: (choice?: CellCoord | null) => boolean;
  buyLandInner: (choice?: CellCoord | null) => boolean;
  bulkPlantPlan: () => [Cell, string][];
  bulkPlantEstimate: () => number;
  festival: FestivalState;
  festivalSold: () => void;
  bulkHarvest: () => number;
  bulkPlant: () => number;
  minimapSig: string;
  drawMinimap: () => void;
  jumpTo: (x: number, y: number, z?: number) => void;
  sheets: string[];
  sheetEls: HTMLElement[];
  sheetController: SheetController;
  openSheet: (id: string) => void;
  closeSheets: () => void;
  renderSeedGrid: () => void;
  menuIconsDone: boolean;
  menuIcon: (name?: string) => string;
  menuSvgIcon: (name: string) => string;
  fillMenuIcons: () => void;
  gardenNameSource: string;
  nameTargetId: string | null;
  syncGardenNameUI: () => void;
  syncGardenNameCount: () => void;
  openGardenName: (source?: string, targetId?: string | null) => void;
  saveGardenName: () => void;
  installPrompt: InstallPromptEvent | null;
  syncTimeButtons: () => void;
  plantSheetCell: Cell | null;
  growthProgress: (cell: Cell) => number;
  stageName: (cell: Cell) => string;
  renderPlantSheet: () => void;
  showPlant: (cell: Cell) => void;
  clearPlot: (cell: Cell) => void;
  syncUndoClearBtn: () => void;
  undoClear: () => void;
  waterCell: (cell: Cell, silent?: boolean) => boolean;
  waterCellInner: (cell: Cell, silent?: boolean,
    atContact?: boolean) => boolean;
  selectedLandChoice: CellCoord | null;
  frontierOptions: () => CellCoord[];
  landChoiceLabel: (cell: CellCoord) => string;
  landAdjacency: (cell: CellCoord) => string;
  landArrow: (cell: CellCoord) => string;
  _landAtlasImgs: HTMLImageElement[];
  landAtlasImg: (idx: number) => HTMLImageElement;
  openLand: () => void;
  _zoomInBtn: HTMLElement | null;
  _zoomOutBtn: HTMLElement | null;
  _camSaveTimer: ReturnType<typeof setTimeout> | null;
  scheduleCamSave: () => void;
  syncZoomBtns: () => void;
  dailyGrid: HTMLElement;
  dailyState: boolean[];
  dailyBloom: (i: number) => void;
  updateOrder: () => void;
  resetArmed: boolean;
  picker: SeedPickerElement;
  hidePicker: () => void;
  animateCam: () => void;
  nudgeForSheet: (ci: number) => void;
  pickerGroup: string;
  pickerExpanded: boolean;
  GROUP_ICON: Record<string, string>;
  COND_SVG: Record<string, string>;
  NEED_SVG: Record<string, string>;
  svgIcon: (n: string, size?: number) => string;
  timeIcon: (c: CropDef) => string;
  condIcon: (c: CropDef, size?: number) => string;
  needIcon: (c: CropDef, size?: number) => string;
  openSeedPickerForCell: (ci: number) => void;
  showPicker: (ci: number | null, sx?: number, sy?: number) => void;
  buildPicker: () => void;
  _showPicker: (ci: number | null, sx?: number, sy?: number) => void;
  ptr: GesturePointer | null;
  pinch: GesturePinch | null;
  lastGrassTap: number;
  lastGrassX: number;
  lastGrassY: number;
  suppressTapUntil: number;
  clampCam: () => void;
  signAt: (wx: number, wy: number, ci?: number) => boolean;
  cellAt: (wx: number, wy: number) => number;
  gestureStart: (x: number, y: number, kind: string) => void;
  gestureMove: (x: number, y: number) => void;
  lastTapAt: number;
  lastTapX: number;
  lastTapY: number;
  flushGestureBatch: (p: GesturePointer | null) => void;
  gestureEnd: (x: number, y: number) => void;
  tap: (sx: number, sy: number) => void;
  hiddenAt: number;
  shareLink: (hash?: string) => string;
  shareText: (title?: string, text?: string, url?: string,
    copied?: string) => Promise<string>;
  visitSnapshot: () => VisitSnapshot;
  visitLink: () => string;
  encodeBackupHash: (state?: SaveState) => Promise<string>;
  qrLoadPromise: Promise<QrCodeFactory> | null;
  loadQrCode: () => Promise<QrCodeFactory>;
  drawQrCode: (g: CanvasRenderingContext2D, url: string, x: number,
    y: number, size: number) => QrDrawResult | null;
  postcardState: PostcardState | null;
  postcard: () => void;
  isStandalone: () => boolean;
  requestPersistentStorage: () => Promise<boolean>;
  BLOOM_BUILD: string;
  nonce: () => string;
  REQUESTS: GardenRequest[];
  currentRequest: () => GardenRequest | null;
  requestReady: () => boolean;
  syncRequestBadge: () => void;
  checkRequest: () => void;
  showRequest: () => void;
  /** Active favour for this animal kind, or null. */
  favourFor: (kind: string) =>
    { plant: string; ready: boolean; reward: string } | null;
  collectRequest: () => boolean;
  maybeFirstCross: (cell: Cell) => void;
  doInstall: () => Promise<void>;
  copyBackup: () => Promise<void>;
  pendingLoad: ParsedSave | null;
  saveFileName: () => string;
  saveEnvelope: (state: SaveState) => SaveEnvelope;
  downloadSaveFile: () => Promise<void>;
  loadError: (msg?: string) => void;
  validateSaveState: (raw: unknown) => SaveState;
  parseSaveText: (text?: string) => Promise<ParsedSave>;
  fmtSaveDate: (v?: string | null) => string;
  showLoadPreview: (parsed: ParsedSave, source?: string) => void;
  previewSaveText: (text?: string, source?: string) => Promise<void>;
  previewSaveFile: (file?: File | null) => Promise<void>;
  applyLoadedState: (state: SaveState, undoKind?: string) => void;
  syncUndoLoadBtn: () => void;
  replaceWithPendingLoad: () => void;
  undoLoad: () => void;
  openLoadSheet: () => void;
  loadPasteTimer: ReturnType<typeof setTimeout> | null;
  loadAsNewGarden: () => void;
  pendingDeleteId: string | null;
  FAMILY_COLORS: Record<PlantFamily, string>;
  drawGardenThumb: (cv: HTMLCanvasElement, state: SaveState) => void;
  renderGardens: () => void;
  openGardens: (source?: string) => void;
  switchGarden: (id: string) => void;
  duplicateGarden: (id: string) => void;
  deleteGarden: (id: string) => void;
  undoDeleteGarden: () => void;
  ripeReminder: () => Promise<void>;
  visitNonce: string | null;
  handleHash: () => void;
  listen: <E extends Event>(target: EventTarget, type: string,
    handler: (event: E) => void,
    options?: boolean | AddEventListenerOptions) => void;
  destroyListeners: (owner: string) => void;
}

/** One listener registered through ctx.listen, kept for destroy().
 *  The handler's event type is erased to never at rest: every
 *  handler accepts its own event subtype, and removal only needs
 *  the function identity. */
interface RegisteredListener {
  owner: string;
  target: EventTarget;
  type: string;
  handler: (event: never) => void;
  options?: boolean | AddEventListenerOptions;
}

/** The context plus its owner switch, which only module wiring
 *  (main.ts via setContextOwner) may call. */
interface OwnedBloomContext extends BloomContext {
  __setOwner(owner: string): void;
}

export function createBloomContext(): BloomContext {
  const listeners: RegisteredListener[] = [];
  let currentOwner = "app";
  // Only the listener registry exists at construction; every other
  // BloomContext member is assigned by a register* function in
  // main.ts phase 1, before any init reads it. Naming the picked
  // subset keeps that contract checked instead of cast through
  // unknown.
  const ctx: Partial<OwnedBloomContext> & Pick<OwnedBloomContext,
    "listen" | "destroyListeners" | "__setOwner"> = {
    listen<E extends Event>(target: EventTarget, type: string,
        handler: (event: E) => void,
        options?: boolean | AddEventListenerOptions): void {
      listeners.push({ owner: currentOwner, target, type, handler, options });
      target.addEventListener(type, handler as (event: Event) => void, options);
    },
    destroyListeners(owner: string): void {
      for (let i = listeners.length - 1; i >= 0; i--) {
        if (listeners[i].owner !== owner) continue;
        const l = listeners.splice(i, 1)[0];
        try { l.target.removeEventListener(l.type, l.handler as (event: Event) => void, l.options); } catch { /* already gone */ }
      }
    },
    __setOwner(owner: string): void { currentOwner = owner; },
  };
  return ctx as BloomContext;
}

export function setContextOwner(ctx: BloomContext, owner: string): void {
  (ctx as OwnedBloomContext).__setOwner(owner);
}
