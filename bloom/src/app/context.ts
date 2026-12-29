// Shared game context: the typed boundary every extracted module
// receives. State lives here (one garden session), modules register
// their functions on it, then init in original main.ts order.
// Legacy values are explicitly `any` at this boundary until each
// feature's types are tightened; no implicit any anywhere. Tightened
// features (characters/animalController, app/viewport, app/hashLinks,
// app/pixiBoot, ui/seedIcons, pwa/retention, ui/orderDaily,
// garden/camera, systems/ambient) declare exact signatures.

import type {
  AnimalConfig, AnimalKind, AnimalPresenceMap, AnimalRuntime,
  AnimalSpot, AttractionResult, CollisionBody, DecorItem,
  GardenBounds, Obstacle, SignRect,
} from "../characters/types";
import type { Camera, Cell, CropDef, SaveState } from "../types";
import type { CellCoord, Point } from "../geometry";
import type { Graphics, Texture as PixiTexture } from "pixi.js";
import type {
  GardenEntry, GardenRepository, GardenStore, SaveRecovery,
} from "../save/repository";
import type { SaveError } from "../save/schema";
import type { PreparedGardenStorage } from "../save/indexedDb";
import type { BeeFlight, DigSpot, MysteryPacket } from "../systems/index";

declare global {
  interface Window {
    PIXI: any; BloomLoader: any; __bloom: any; __bloomBuild: string;
    __bloomDev: boolean; __festivalActive: any; __needTiers: any;
    __bloomSwUpdate?: string; __bloomStorage: PreparedGardenStorage;
    __pickerSyncMs: any; __pickerVisibleMs: any; __pixiReady: any;
    __pixiResize: any; __bloomModules: string[]; __plantTimer: any; __smartLoad: any; qrcode: any;
  }
  interface Navigator { standalone?: boolean }
  var BloomLoader: any;
}

export interface BloomModule {
  destroy(): void;
}

export interface SafeBand {
  top: number; bottom: number; height: number; center: number;
}

export interface LayoutCache {
  cells: Cell[]; n: number; gid: string; digN: number;
  bounds: GardenBounds; frontier: CellCoord; frontierPos: Point;
  nameSign: Point; decor: DecorItem[];
}

export interface FrameMetrics {
  cx: number; contentCy: number; band: SafeBand; fitZ: number; z: number;
}

export interface BloomContext {
  cv: HTMLCanvasElement;
  wrap: HTMLElement;
  VW: number;
  VH: number;
  DPR: number;
  safeBandCache: SafeBand | null;
  reduced: boolean;
  resize: () => void;
  regrowMs: (...args: any[]) => any;
  migrateHarvests: (...args: any[]) => any;
  harvestCell: (cell: Cell) => string;
  conditionMetFor: (...args: any[]) => any;
  conditionMet: (...args: any[]) => any;
  SOFT_COND: any;
  habitatFactor: (...args: any[]) => any;
  PRED_CACHE: any;
  predecessors: (...args: any[]) => any;
  _grownRef: any;
  _grownLen: any;
  _grownCache: any;
  grownSet: (...args: any[]) => any;
  milestoneMet: (...args: any[]) => any;
  _unlockKey: any;
  _unlockCache: any;
  isUnlocked: (...args: any[]) => any;
  unlockReason: (...args: any[]) => any;
  migrateMilestones: (...args: any[]) => any;
  gardenTier: (...args: any[]) => any;
  levelSeals: (...args: any[]) => any;
  nextPlantMilestone: (...args: any[]) => any;
  UNLOCKS: any;
  gardenLevel: (...args: any[]) => any;
  nextUnlock: (...args: any[]) => any;
  nextMilestone: (...args: any[]) => any;
  discoveryQueue: any;
  discoveryTimer: any;
  showDiscovery: (...args: any[]) => any;
  nextLandType: (...args: any[]) => any;
  _cellIdx: any;
  _cellIdxFor: any;
  _cellIdxLen: any;
  cellIndex: (...args: any[]) => any;
  cellAtCoord: (...args: any[]) => any;
  neighbours: (...args: any[]) => any;
  adjacentWater: (...args: any[]) => any;
  isIrrigated: (...args: any[]) => any;
  canPlant: (...args: any[]) => any;
  cropKeysForSheet: (...args: any[]) => any;
  grownInGroup: (...args: any[]) => any;
  seasonNow: () => string;
  featuredCrop: (...args: any[]) => any;
  FEATURED: any;
  gardenName: (state?: SaveState) => string;
  S: SaveState;
  saveRepository: GardenRepository;
  saveStorage: any;
  saveStorageBackend: () => string;
  flushSaveStorage: () => Promise<void>;
  saveLoadErrors: SaveError[];
  saveRecovery: SaveRecovery | null;
  commitSaveRecovery: () => boolean;
  showSaveRecovery: () => void;
  assetRetryPending: () => boolean;
  replaceState: (state: SaveState) => SaveState;
  runStateMigrations: () => void;
  GARDENS_KEY: any;
  MAX_GARDENS: any;
  gardenStore: GardenStore;
  activeGardenId: string;
  newGardenId: () => string;
  cloneState: (state: SaveState) => SaveState;
  gardenJson: any;
  gardenEntry: (garden: GardenEntry) => string;
  persistGardens: () => boolean;
  saveHealthy: boolean;
  activeGarden: () => GardenEntry | null;
  normalizeState: (state: SaveState) => SaveState;
  visitMode: boolean;
  ownGardenBackup: SaveState | null;
  bulkDepth: any;
  saveDepth: any;
  saveDirty: any;
  panSeenCache: any;
  withSaveBatch: <T>(fn: () => T) => T;
  save: () => boolean;
  activateGarden: (id: string, skipSave?: boolean) => boolean;
  uniqueGardenName: (base?: string, excludeId?: string) => string;
  createGarden: (state?: SaveState, name?: string, source?: string) => string | null;
  selected: any;
  armedSeed: any;
  boyMode: any;
  companionPairCount: number;
  sakuraState: () => {
    stage: string; step: number; plots: number;
    x: number; y: number; width: number; height: number;
    canopyBottom: number; trunkRx: number; trunkRy: number;
  };
  boyModeManual: any;
  particles: any;
  ripples: any;
  reveal: any;
  chain: any;
  bee: any;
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
  readyCount: (...args: any[]) => any;
  price: (...args: any[]) => any;
  demandCap: (...args: any[]) => any;
  speciesCap: (...args: any[]) => any;
  demandValue: (...args: any[]) => any;
  bonusBreakdown: (...args: any[]) => any;
  baseSellValue: (...args: any[]) => any;
  sellValue: (...args: any[]) => any;
  _marketEligibleKey: any;
  _marketEligible: any;
  marketOffer: (...args: any[]) => any;
  seedCost: (...args: any[]) => any;
  marketPremium: (...args: any[]) => any;
  sellPriceFor: (...args: any[]) => any;
  priceLine: (...args: any[]) => any;
  marketWinSeen: any;
  _marketBtn: any;
  _marketCd: any;
  _marketSheetEl: any;
  syncMarket: (...args: any[]) => any;
  idleStart: any;
  showMarket: (...args: any[]) => any;
  ripeIchigo: () => Cell[];
  syncCurrentSeed: (...args: any[]) => any;
  setCurrentSeed: (...args: any[]) => any;
  sowSeedKey: (...args: any[]) => any;
  sowTargets: (...args: any[]) => any;
  emptyByType: (...args: any[]) => any;
  sowOtherEmpty: (...args: any[]) => any;
  modeCounts: (...args: any[]) => any;
  thirstyTargets: (...args: any[]) => any;
  sowFocusKey: any;
  waterFocusKey: any;
  jumpToNextThirsty: (...args: any[]) => any;
  bulkWater: (...args: any[]) => any;
  sowHintText: (...args: any[]) => any;
  modeHintText: (n?: { sow: number; water: number; harvest: number }) => string;
  jumpToNextSowTarget: (...args: any[]) => any;
  suggestedMode: (...args: any[]) => any;
  syncModeUI: (...args: any[]) => any;
  setBoyMode: (...args: any[]) => any;
  syncArmed: (...args: any[]) => any;
  syncLevelBtn: (...args: any[]) => any;
  showLevel: (...args: any[]) => any;
  hudSig: any;
  syncHUD: (...args: any[]) => any;
  toastBusy: any;
  toastAgg: any;
  toastLockUntil: any;
  toastHideTimer: any;
  toastPendingTimer: any;
  toastLastText: any;
  toastLastAt: any;
  toastSlot: HTMLElement | null;
  toastIcon: (...args: any[]) => any;
  showToastNow: (...args: any[]) => any;
  hideToast: (...args: any[]) => any;
  aggText: (...args: any[]) => any;
  aggIcon: (...args: any[]) => any;
  actionToast: (...args: any[]) => any;
  toast: (...args: any[]) => any;
  hintSeq: any;
  hint: (...args: any[]) => any;
  tipsSeen: () => string[];
  tipNow: () => string | null;
  clearToast: (...args: any[]) => any;
  buzz: (...args: any[]) => any;
  music: any;
  musicOn: any;
  pluck: (...args: any[]) => any;
  startMusic: (...args: any[]) => any;
  stopMusic: (...args: any[]) => any;
  syncMusicUI: (...args: any[]) => any;
  setMusic: (...args: any[]) => any;
  _layoutCache: LayoutCache | null;
  computeFrontierCell: (...args: any[]) => any;
  layoutCache: () => LayoutCache;
  gardenBounds: () => GardenBounds;
  frontierCell: (...args: any[]) => any;
  frontierPos: () => Point;
  toScreen: (...args: any[]) => any;
  toWorld: (...args: any[]) => any;
  MAX_ZOOM: number;
  frameMetrics: () => FrameMetrics;
  minZoom: () => number;
  clampZoom: (z: number) => number;
  safeInset: (name: string) => number;
  safeBand: () => SafeBand;
  frameGarden: (animate?: boolean) => void;
  horizonY: any;
  baseHorizon: any;
  homeCam: { x: number; y: number; z?: number };
  parX: any;
  parY: any;
  backdropParallax: (...args: any[]) => any;
  computeDecor: (...args: any[]) => any;
  decorList: () => DecorItem[];
  beePos: (...args: any[]) => any;
  BIOME_SOIL: any;
  app: any;
  TEX: any;
  backdropTex: PixiTexture | null;
  sceneSig: any;
  decorSig: any;
  animCrops: any;
  progressRings: any;
  L: any;
  ambientDecor: any;
  dropletBadges: any;
  frameEMA: number;
  slowFrames: any;
  pixiReady: boolean;
  spriteMaker: any;
  sprite: (...args: any[]) => any;
  grassTex: any;
  makeGrassTexture: (...args: any[]) => any;
  buildGrass: (...args: any[]) => any;
  buildBackdrop: (...args: any[]) => any;
  soilGraphics: (...args: any[]) => any;
  cropContainer: (...args: any[]) => any;
  nameSignPos: () => Point;
  _nameSignWidthCache: any;
  nameSignWidth: () => number;
  nameSignAt: (...args: any[]) => any;
  nameSignWorld: any;
  buySignWorld: any;
  nameSignScale: any;
  buySignScale: any;
  nameSignContainer: (...args: any[]) => any;
  signLabel: (...args: any[]) => any;
  _signWidthCache: any;
  signWidth: () => number;
  signContainer: (...args: any[]) => any;
  boy: any;
  boyCont: any;
  boySprite: any;
  boyShadow: any;
  boyTool: any;
  boyToolKind: any;
  bulkBoy: any;
  boyView: any;
  boyHome: (...args: any[]) => any;
  ensureBoy: (...args: any[]) => any;
  pointInCell: (...args: any[]) => any;
  boyStandPoint: (...args: any[]) => any;
  segHitsRect: (...args: any[]) => any;
  boyRoute: (...args: any[]) => any;
  drawBoyTool: (...args: any[]) => any;
  boyVisit: (...args: any[]) => any;
  boyStartNext: (...args: any[]) => any;
  boyDoAction: (...args: any[]) => any;
  boyContact: (...args: any[]) => any;
  boyCelebrate: (...args: any[]) => any;
  updateBoy: (...args: any[]) => any;
  buildEntities: (...args: any[]) => any;
  syncScene: (...args: any[]) => any;
  drawQueued: any;
  draw: (...args: any[]) => any;
  drawNow: (...args: any[]) => any;
  pixiTick: (...args: any[]) => any;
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
  PESTS: any;
  animalPresent: (...args: any[]) => any;
  herbCount: (...args: any[]) => any;
  pestFor: (...args: any[]) => any;
  clearPest: (...args: any[]) => any;
  updatePests: (...args: any[]) => any;
  scarePest: (...args: any[]) => any;
  drawPests: (...args: any[]) => any;
  drawAnimals: (g: Graphics, now: number, bounds: GardenBounds,
    decor: DecorItem[], pondDecor: DecorItem | null,
    sakura?: DecorItem | null, flowers?: DecorItem | null) => void;
  ghostCell: any;
  updateGhost: (...args: any[]) => any;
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
  burst: (...args: any[]) => any;
  openPet: (kind: string) => void;
  petAt: (wx: number, wy: number) => string | null;
  petAction: (action: string) => boolean;
  petState: () => { kind: string; name: string; hearts: number;
    following: boolean; canFeed: boolean };
  coinPop: (...args: any[]) => any;
  goalTargets: (...args: any[]) => any;
  checkGoal: (...args: any[]) => any;
  sell: (...args: any[]) => any;
  isHarvestPending: (...args: any[]) => any;
  harvestPendingSig: (...args: any[]) => any;
  sellInner: (...args: any[]) => any;
  clampRipeAt: (...args: any[]) => any;
  tomorrowRows: (...args: any[]) => any;
  tomorrowLines: (...args: any[]) => any;
  showTomorrow: (...args: any[]) => any;
  tomorrowPicture: (...args: any[]) => any;
  maybeTomorrowCard: (...args: any[]) => any;
  plant: (...args: any[]) => any;
  plantInner: (...args: any[]) => any;
  buyLand: (...args: any[]) => any;
  buyLandInner: (...args: any[]) => any;
  bulkPlantPlan: (...args: any[]) => any;
  bulkPlantEstimate: (...args: any[]) => any;
  festival: any;
  festivalSold: (...args: any[]) => any;
  bulkHarvest: (...args: any[]) => any;
  bulkPlant: (...args: any[]) => any;
  minimapSig: any;
  drawMinimap: (...args: any[]) => any;
  jumpTo: (...args: any[]) => any;
  sheets: any;
  sheetEls: any;
  sheetController: any;
  openSheet: (...args: any[]) => any;
  closeSheets: (...args: any[]) => any;
  renderSeedGrid: (...args: any[]) => any;
  _bb: any;
  menuIconsDone: any;
  menuIcon: (...args: any[]) => any;
  menuSvgIcon: (name: string) => string;
  fillMenuIcons: (...args: any[]) => any;
  gardenNameSource: any;
  nameTargetId: any;
  syncGardenNameUI: (...args: any[]) => any;
  syncGardenNameCount: (...args: any[]) => any;
  openGardenName: (...args: any[]) => any;
  saveGardenName: (...args: any[]) => any;
  installPrompt: any;
  syncTimeButtons: (...args: any[]) => any;
  plantSheetCell: any;
  growthProgress: (...args: any[]) => any;
  stageName: (...args: any[]) => any;
  renderPlantSheet: (...args: any[]) => any;
  showPlant: (...args: any[]) => any;
  clearPlot: (...args: any[]) => any;
  syncUndoClearBtn: (...args: any[]) => any;
  undoClear: (...args: any[]) => any;
  waterCell: (...args: any[]) => any;
  waterCellInner: (...args: any[]) => any;
  selectedLandChoice: any;
  frontierOptions: (...args: any[]) => any;
  landChoiceLabel: (...args: any[]) => any;
  landAdjacency: (...args: any[]) => any;
  landArrow: (...args: any[]) => any;
  _landAtlasImgs: any;
  landAtlasImg: (...args: any[]) => any;
  openLand: (...args: any[]) => any;
  _zoomInBtn: any;
  _zoomOutBtn: any;
  _camSaveTimer: any;
  scheduleCamSave: (...args: any[]) => any;
  syncZoomBtns: (...args: any[]) => any;
  dailyGrid: HTMLElement;
  dailyState: boolean[];
  dailyBloom: (i: number) => void;
  updateOrder: () => void;
  resetArmed: boolean;
  picker: any;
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
  openSeedPickerForCell: (...args: any[]) => any;
  showPicker: (...args: any[]) => any;
  buildPicker: (...args: any[]) => any;
  _showPicker: any;
  ptr: any;
  pinch: any;
  lastGrassTap: any;
  lastGrassX: any;
  lastGrassY: any;
  suppressTapUntil: any;
  clampCam: (...args: any[]) => any;
  signAt: (...args: any[]) => any;
  cellAt: (...args: any[]) => any;
  gestureStart: (...args: any[]) => any;
  gestureMove: (...args: any[]) => any;
  lastTapAt: any;
  lastTapX: any;
  lastTapY: any;
  flushGestureBatch: (...args: any[]) => any;
  gestureEnd: (...args: any[]) => any;
  tap: (...args: any[]) => any;
  hiddenAt: any;
  shareLink: (hash?: string) => string;
  shareText: (title?: string, text?: string, url?: string,
    copied?: string) => Promise<string>;
  visitSnapshot: (...args: any[]) => any;
  visitLink: (...args: any[]) => any;
  encodeBackupHash: (state?: SaveState) => Promise<string>;
  qrLoadPromise: any;
  loadQrCode: (...args: any[]) => any;
  drawQrCode: (...args: any[]) => any;
  postcardState: any;
  postcard: (...args: any[]) => any;
  isStandalone: () => boolean;
  requestPersistentStorage: () => Promise<boolean>;
  BLOOM_BUILD: string;
  nonce: () => string;
  REQUESTS: any;
  currentRequest: (...args: any[]) => any;
  requestReady: (...args: any[]) => any;
  syncRequestBadge: (...args: any[]) => any;
  checkRequest: (...args: any[]) => any;
  showRequest: (...args: any[]) => any;
  maybeFirstCross: (...args: any[]) => any;
  doInstall: (...args: any[]) => any;
  copyBackup: (...args: any[]) => any;
  pendingLoad: any;
  saveFileName: (...args: any[]) => any;
  saveEnvelope: (...args: any[]) => any;
  downloadSaveFile: (...args: any[]) => any;
  loadError: (...args: any[]) => any;
  validateSaveState: (raw: unknown) => SaveState;
  parseSaveText: (...args: any[]) => any;
  fmtSaveDate: (...args: any[]) => any;
  showLoadPreview: (...args: any[]) => any;
  previewSaveText: (...args: any[]) => any;
  previewSaveFile: (...args: any[]) => any;
  applyLoadedState: (...args: any[]) => any;
  syncUndoLoadBtn: (...args: any[]) => any;
  replaceWithPendingLoad: (...args: any[]) => any;
  undoLoad: (...args: any[]) => any;
  openLoadSheet: (...args: any[]) => any;
  loadPasteTimer: any;
  loadAsNewGarden: (...args: any[]) => any;
  pendingDeleteId: any;
  FAMILY_COLORS: any;
  drawGardenThumb: (...args: any[]) => any;
  renderGardens: (...args: any[]) => any;
  openGardens: (...args: any[]) => any;
  switchGarden: (...args: any[]) => any;
  duplicateGarden: (...args: any[]) => any;
  deleteGarden: (...args: any[]) => any;
  undoDeleteGarden: (...args: any[]) => any;
  ripeReminder: (...args: any[]) => any;
  visitNonce: string | null;
  handleHash: () => void;
  listen: (target: any, type: string, handler: any, options?: any) => void;
  destroyListeners: (owner: string) => void;
}

export function createBloomContext(): BloomContext {
  const listeners: Array<{ owner: string; target: any; type: string; handler: any; options?: any }> = [];
  let currentOwner = "app";
  const ctx = {
    listen(target: any, type: string, handler: any, options?: any): void {
      listeners.push({ owner: currentOwner, target, type, handler, options });
      target.addEventListener(type, handler, options);
    },
    destroyListeners(owner: string): void {
      for (let i = listeners.length - 1; i >= 0; i--) {
        if (listeners[i].owner !== owner) continue;
        const l = listeners.splice(i, 1)[0];
        try { l.target.removeEventListener(l.type, l.handler, l.options); } catch { /* already gone */ }
      }
    },
    __setOwner(owner: string): void { currentOwner = owner; },
  };
  return ctx as unknown as BloomContext;
}

export function setContextOwner(ctx: BloomContext, owner: string): void {
  (ctx as any).__setOwner(owner);
}
