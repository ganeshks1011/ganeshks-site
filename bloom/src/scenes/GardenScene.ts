// Garden scene lifecycle: init -> resize -> destroy. The scene owns
// the Pixi application wiring; game state and DOM HUD stay outside.
export interface GardenSceneDeps {
  init: () => Promise<void>;
  resize: (width: number, height: number) => void;
  destroy?: () => void;
}
export class GardenScene {
  readonly id = "garden" as const;
  private started = false;
  constructor(private deps: GardenSceneDeps) {}
  async init(): Promise<void> {
    if (this.started) return;
    this.started = true;
    await this.deps.init();
  }
  resize(width: number, height: number): void {
    if (this.started) this.deps.resize(width, height);
  }
  destroy(): void {
    this.started = false;
    this.deps.destroy?.();
  }
  get running(): boolean { return this.started; }
}
