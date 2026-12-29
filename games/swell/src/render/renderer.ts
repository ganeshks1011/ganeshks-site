import { ControllerBase } from "../core";
import type { Layout, Rect } from "../core";
import type { GameSnapshot } from "../game";
import { EffectsView } from "./effectsView";
import { HudView } from "./hudView";
import { ScreensView } from "./screensView";
import { World3D } from "./world";

export interface RenderProps {
  layout: Layout;
  snapshot: GameSnapshot;
  holding: boolean;
  bestScore: number;
  dayStreak: number;
  muted: boolean;
  copied: boolean;
}

// Two layers: the Three.js reef world on the WebGL canvas,
// HUD / screens / floaters on a transparent 2D overlay canvas.
// Views read the snapshot and never mutate it.
export class Renderer extends ControllerBase {
  private readonly world: World3D;
  private readonly effects = new EffectsView();
  private readonly hud = new HudView();
  private readonly screens = new ScreensView();

  constructor(
    glCanvas: HTMLCanvasElement,
    private readonly random: () => number,
  ) {
    super();
    this.world = new World3D(glCanvas);
    this.onCleanup(() => {
      this.world.dispose();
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

  resize(layout: Layout): void {
    this.world.resize(layout);
  }

  draw(ctx: CanvasRenderingContext2D, props: RenderProps): void {
    this.world.draw(props.layout, props.snapshot, props.holding, this.random);
    ctx.clearRect(0, 0, props.layout.w, props.layout.h);
    this.effects.draw(ctx, props);
    this.hud.draw(ctx, props);
    this.screens.draw(ctx, props);
  }
}
