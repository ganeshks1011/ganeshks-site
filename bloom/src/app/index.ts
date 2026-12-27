// App shell boundary: bootstrap, build identity, top-level wiring.
// Game orchestration still lives in ../main.ts (legacy, shrinking);
// components/systems/state/plants/garden/characters are extracted.
export const APP_NAME = "Bloom";
export type AppPhase = "loading" | "playing" | "visiting";
export { GardenScene } from "../scenes/GardenScene";
