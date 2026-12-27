// Scenes boundary: garden scene lifecycle (init, resize, destroy).
// One Pixi Application, async app.init, app.canvas appended once;
// world container (camera) and ui container (screen space) separate.
export type SceneId = "garden";
export interface Scene {
  init(): Promise<void>;
  resize(width: number, height: number): void;
  destroy(): void;
}
