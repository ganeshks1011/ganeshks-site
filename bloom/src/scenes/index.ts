// Scenes boundary: garden scene lifecycle (init, resize, destroy).
export { GardenScene } from "./GardenScene";
export type { GardenSceneDeps } from "./GardenScene";
export type SceneId = "garden";
export interface Scene {
  init(): Promise<void>;
  resize(width: number, height: number): void;
  destroy(): void;
}
