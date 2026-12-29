// App shell boundary: bootstrap, build identity, top-level wiring.
// Game orchestration still lives in ../main.ts (legacy, shrinking);
// components/systems/state/plants/garden/characters are extracted.
export const APP_NAME = "Bloom";
export type AppPhase = "loading" | "playing" | "visiting";
export { GardenScene } from "../scenes/GardenScene";

// Orchestration modules extracted from legacy main.ts (b20261226-31):
// register functions on BloomContext, init in order, destroy listeners.
export { registerViewport, initViewport } from "./viewport";
export { registerPixiBoot, initPixiBoot } from "./pixiBoot";
export { registerHashLinks, initHashLinks } from "./hashLinks";
export { registerDebugSurface, initDebugSurface } from "./debugSurface";
export { createBloomContext, setContextOwner } from "./context";
export type {
  BloomContext, BloomModule, GardenLayers, DiscoveryCard,
  SeedCardElement, PlantOptions, TomorrowRow, BoyMode, ModeCounts,
  ClearUndoRecord, SeedPickerElement, PlantCheck,
  SeedMetaRowElement, InstallPromptEvent, ToastActionKind,
  ToastAggregate, ParsedSave, PostcardState, QrCodeFactory,
  QrDrawResult, WorldPoint,
} from "./context";
