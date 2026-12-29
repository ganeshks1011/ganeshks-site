import { ControllerBase } from "../core";
import type { Layout, Rect } from "../core";
import type { GameSnapshot } from "../game";
import { BackgroundView } from "./backgroundView";
import { EffectsView } from "./effectsView";
import { GatesView } from "./gatesView";
import { HudView } from "./hudView";
import { PufferView } from "./pufferView";
import { ScreensView } from "./screensView";

export interface RenderProps {
  layout: Layout;
  snapshot: GameSnapshot;
  holding: boolean;
  bestScore: number;
  dayStreak: number;
  muted: boolean;
  copied: boolean;
}

// Canvas 2D renderer: composes the views in the original draw
// order (shake applies to the world, not the HUD). Views read
// the snapshot and never mutate it.
export class Renderer extends ControllerBase {
  private readonly background = new BackgroundView();
  private readonly gates = new GatesView();
  private readonly puffer = new PufferView();
  private readonly effects = new EffectsView();
  private readonly hud = new HudView();
  private readonly screens = new ScreensView();

  constructor(private readonly random: () => number) {
    super();
    this.onCleanup(() => {
      this.background.destroy();
      this.gates.destroy();
      this.puffer.destroy();
      this.effects.destroy();
      this.hud.destroy();
      this.screens.destroy();
    });
  }

  get muteRect(): Rect | null {
    return this.hud.muteRect;
  }

  get shareRect(): Rect | null {
    return this.screens.shareRect;
  }

  draw(ctx: CanvasRenderingContext2D, props: RenderProps): void {
    const { snapshot } = props;
    ctx.save();
    if (snapshot.shake > 0) {
      ctx.translate(
        (this.random() - 0.5) * snapshot.shake,
        (this.random() - 0.5) * snapshot.shake,
      );
    }
    this.background.draw(ctx, props);
    this.gates.draw(ctx, props);
    this.puffer.draw(ctx, props);
    this.effects.draw(ctx, props);
    ctx.restore();

    this.hud.draw(ctx, props);
    this.screens.draw(ctx, props);
  }
}
