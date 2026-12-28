import { Application, Container } from "./pixi";
import type { Layout, Rng } from "../core";
import type { GameSnapshot } from "../game";
import { BackgroundView } from "./backgroundView";
import { EffectsView } from "./effectsView";
import { EntitiesView } from "./entitiesView";
import { PaletteState } from "./paletteState";
import { PlayerView } from "./playerView";
import { RailsView } from "./railsView";

const MAX_DPR = 2;

// Pixi scene graph: one Container per feature, back to front.
// Rendering reads the snapshot and never mutates game state.
export class GameRenderer {
  readonly effects: EffectsView;
  private readonly app = new Application();
  private readonly stage = new Container();
  private readonly background = new BackgroundView();
  private readonly rails = new RailsView();
  private readonly entities = new EntitiesView();
  private readonly player = new PlayerView();
  private readonly palette = new PaletteState(0);
  private destroyed = false;

  constructor(rng: Rng) {
    this.effects = new EffectsView(rng);
  }

  async init(host: HTMLElement, layout: Layout): Promise<void> {
    await this.app.init({
      width: layout.width,
      height: layout.height,
      backgroundAlpha: 0,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, MAX_DPR),
      autoDensity: true,
      manageImports: false,
    });
    this.app.canvas.setAttribute("aria-hidden", "true");
    host.appendChild(this.app.canvas);
    this.stage.addChild(
      this.background.container,
      this.rails.container,
      this.entities.container,
      this.player.container,
      this.effects.container,
    );
    this.app.stage.addChild(this.stage);
  }

  get ticker(): Application["ticker"] {
    return this.app.ticker;
  }

  resize(layout: Layout): void {
    this.app.renderer.resize(layout.width, layout.height);
  }

  setPalette(index: number, snap = false): void {
    if (snap) this.palette.snap(index);
    else this.palette.setIndex(index);
  }

  get paletteColors() {
    return this.palette.current;
  }

  render(layout: Layout, snapshot: GameSnapshot, dt: number, showHint: boolean): void {
    const palette = this.palette.update(dt);
    const offset = this.effects.update(dt);
    this.stage.position.set(offset.x, offset.y);
    this.background.render(layout, palette, snapshot.stars, snapshot.distance);
    this.rails.render(layout, palette);
    this.entities.render(layout, palette, snapshot.obstacles, snapshot.orbs);
    this.player.render(
      layout,
      palette,
      snapshot.player,
      snapshot.phase !== "dead",
      showHint,
    );
    this.effects.render();
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.background.destroy();
    this.rails.destroy();
    this.entities.destroy();
    this.player.destroy();
    this.effects.destroy();
    this.app.destroy(true, { children: true });
  }
}
