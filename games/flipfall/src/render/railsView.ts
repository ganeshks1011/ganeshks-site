import { FillGradient } from "./pixi";
import type { Palette } from "../config";
import type { Layout } from "../core";
import { EntityViewBase } from "./viewBase";

const RAIL_HEIGHT = 8;
const GLOW_LAYERS: ReadonlyArray<{ grow: number; alpha: number }> = [
  { grow: 14, alpha: 0.05 },
  { grow: 8, alpha: 0.09 },
  { grow: 3, alpha: 0.16 },
];

// Floor and ceiling rails with layered glow (no filters: cheap
// and mobile-safe).
export class RailsView extends EntityViewBase {
  constructor() {
    super();
  }

  render(layout: Layout, palette: Palette): void {
    const g = this.graphics;
    g.clear();
    const gradient = new FillGradient(layout.left, 0, layout.right, 0);
    gradient.addColorStop(0, palette.a);
    gradient.addColorStop(1, palette.b);
    for (const railY of [layout.ceilY - RAIL_HEIGHT, layout.floorY]) {
      for (const layer of GLOW_LAYERS) {
        g.roundRect(
          layout.left,
          railY - layer.grow / 2,
          layout.playWidth,
          RAIL_HEIGHT + layer.grow,
          (RAIL_HEIGHT + layer.grow) / 2,
        ).fill({ color: palette.a, alpha: layer.alpha });
      }
      g.roundRect(layout.left, railY, layout.playWidth, RAIL_HEIGHT, 4).fill(gradient);
      g.roundRect(layout.left, railY, layout.playWidth, 2.5, 1.25).fill({
        color: 0xffffff,
        alpha: 0.75,
      });
    }
  }
}
