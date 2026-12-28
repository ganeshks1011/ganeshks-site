// Bloom bootstrap/wiring only (build b20261226-30 refactor).
// Game logic lives in small feature modules (see ARCHITECTURE.md):
// each registers its functions on the shared BloomContext, then
// inits in the original main.ts order. Behaviour/save/offline
// contracts are preserved; main.ts owns no game rules.
import "./styles.css";
import "./ui/components.css";
import { createBloomContext, setContextOwner } from "./app/context";
import type { BloomContext, BloomModule } from "./app/context";
import { registerViewport, initViewport } from "./app/viewport";
import { registerProgression, initProgression } from "./game/progression";
import { registerSaveStore, initSaveStore } from "./save/store";
import { LocalStorageAdapter, prepareGardenStorage } from "./save/index";
import { registerMarketSheet, initMarketSheet } from "./ui/marketSheet";
import { registerModeHud, initModeHud } from "./ui/modeHud";
import { registerToastMusic, initToastMusic } from "./ui/toastMusic";
import { registerCamera, initCamera } from "./garden/camera";
import { registerGardenRender, initGardenRender } from "./garden/render";
import { registerBoyController, initBoyController } from "./characters/boyController";
import { registerSceneSync, initSceneSync } from "./garden/sceneSync";
import { registerAmbient, initAmbient } from "./systems/ambient";
import { registerAnimalController, initAnimalController } from "./characters/animalController";
import { registerPestController, initPestController } from "./systems/pestController";
import { registerAnimalRender, initAnimalRender } from "./characters/animalRender";
import { registerPixiBoot, initPixiBoot } from "./app/pixiBoot";
import { registerGameActions, initGameActions } from "./game/actions";
import { registerBulkActions, initBulkActions } from "./game/bulk";
import { registerSheets, initSheets } from "./ui/sheets";
import { registerPlantSheet, initPlantSheet } from "./ui/plantSheet";
import { registerLandSheet, initLandSheet } from "./ui/landSheet";
import { registerOrderDaily, initOrderDaily } from "./ui/orderDaily";
import { registerSeedIcons, initSeedIcons } from "./ui/seedIcons";
import { registerSeedPicker, initSeedPicker } from "./ui/seedPicker";
import { registerGestures, initGestures } from "./input/gestures";
import { registerSharePostcard, initSharePostcard } from "./save/sharePostcard";
import { registerRetention, initRetention } from "./pwa/retention";
import { registerRequests, initRequests } from "./game/requests";
import { registerPollination, initPollination, registerDigSpot, initDigSpot, registerMysterySeed, initMysterySeed, registerPets, initPets } from "./game/index";
import { registerSaveFile, initSaveFile } from "./save/saveFile";
import { registerGardensUi, initGardensUi } from "./save/gardensUi";
import { registerHashLinks, initHashLinks } from "./app/hashLinks";
import { registerDebugSurface, initDebugSurface } from "./app/debugSurface";
import { registerTooltips, initTooltips } from "./ui/index";

// OD-6: preload IndexedDB (one record per garden) before init so
// GardenRepository can stay synchronous over the seeded cache.
// Falls back to localStorage on any IndexedDB problem; the loader
// stays up while this resolves (2s open timeout inside).
const preparedStorage = await prepareGardenStorage(
  new LocalStorageAdapter());
(window as any).__bloomStorage = preparedStorage;

const ctx = createBloomContext();
const modules: BloomModule[] = [];
const moduleNames: string[] = [];

function initModule(
  name: string,
  init: (ctx: BloomContext) => BloomModule,
): BloomModule {
  setContextOwner(ctx, name);
  moduleNames.push(name);
  return init(ctx);
}

// Phase 1: register every module's functions (hoisting equivalent).
  registerViewport(ctx);
  registerProgression(ctx);
  registerSaveStore(ctx, preparedStorage);
  registerMarketSheet(ctx);
  registerModeHud(ctx);
  registerToastMusic(ctx);
  registerCamera(ctx);
  registerGardenRender(ctx);
  registerBoyController(ctx);
  registerSceneSync(ctx);
  registerAmbient(ctx);
  registerAnimalController(ctx);
  registerPestController(ctx);
  registerAnimalRender(ctx);
  registerPixiBoot(ctx);
  registerGameActions(ctx);
  registerBulkActions(ctx);
  registerSheets(ctx);
  registerPlantSheet(ctx);
  registerLandSheet(ctx);
  registerOrderDaily(ctx);
  registerSeedIcons(ctx);
  registerSeedPicker(ctx);
  registerGestures(ctx);
  registerSharePostcard(ctx);
  registerRetention(ctx);
  registerRequests(ctx);
  registerPollination(ctx);
  registerDigSpot(ctx);
  registerMysterySeed(ctx);
  registerPets(ctx);
  registerSaveFile(ctx);
  registerGardensUi(ctx);
  registerHashLinks(ctx);
  registerDebugSurface(ctx);
  registerTooltips(ctx);

// Phase 2: init in original order (state, DOM, listeners, Pixi).
  modules.push(initModule("app/viewport", initViewport));
  modules.push(initModule("game/progression", initProgression));
  modules.push(initModule("save/store", initSaveStore));
  modules.push(initModule("ui/marketSheet", initMarketSheet));
  modules.push(initModule("ui/modeHud", initModeHud));
  modules.push(initModule("ui/toastMusic", initToastMusic));
  modules.push(initModule("garden/camera", initCamera));
  modules.push(initModule("garden/render", initGardenRender));
  modules.push(initModule("characters/boyController", initBoyController));
  modules.push(initModule("garden/sceneSync", initSceneSync));
  modules.push(initModule("systems/ambient", initAmbient));
  modules.push(initModule("characters/animalController", initAnimalController));
  modules.push(initModule("systems/pestController", initPestController));
  modules.push(initModule("characters/animalRender", initAnimalRender));
  modules.push(initModule("app/pixiBoot", initPixiBoot));
  modules.push(initModule("game/actions", initGameActions));
  modules.push(initModule("game/bulk", initBulkActions));
  modules.push(initModule("ui/sheets", initSheets));
  modules.push(initModule("ui/plantSheet", initPlantSheet));
  modules.push(initModule("ui/landSheet", initLandSheet));
  modules.push(initModule("ui/orderDaily", initOrderDaily));
  modules.push(initModule("ui/seedIcons", initSeedIcons));
  modules.push(initModule("ui/seedPicker", initSeedPicker));
  modules.push(initModule("input/gestures", initGestures));
  modules.push(initModule("save/sharePostcard", initSharePostcard));
  modules.push(initModule("pwa/retention", initRetention));
  modules.push(initModule("game/requests", initRequests));
  modules.push(initModule("game/pollination", initPollination));
  modules.push(initModule("game/digSpot", initDigSpot));
  modules.push(initModule("game/mysterySeed", initMysterySeed));
  modules.push(initModule("game/pets", initPets));
  modules.push(initModule("save/saveFile", initSaveFile));
  modules.push(initModule("save/gardensUi", initGardensUi));
  modules.push(initModule("app/hashLinks", initHashLinks));
  modules.push(initModule("app/debugSurface", initDebugSurface));
  modules.push(initModule("ui/tooltips", initTooltips));

window.__bloomModules = moduleNames;
export function destroyBloom(): void {
  for (const m of [...modules].reverse()) m.destroy();
  modules.length = 0;
}
