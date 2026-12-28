import { FillGradient } from "./pixi";
import type { Palette } from "../config";
import { mixColor } from "../core";
import type { Layout, Star } from "../core";
import { EntityViewBase } from "./viewBase";

const GRID_SPACING = 56;
const GRID_DOT_RADIUS = 1.6;
const ZONE_ALPHA = 0.05;
const FRAME_ALPHA = 0.4;

// Background gradient, parallax stars, scrolling dot grid inside
// the playfield column, ceiling/floor zones and the column frame.
export class BackgroundView extends EntityViewBase {
  constructor() {
    super();
  }

  render(layout: Layout, palette: Palette, stars: readonly Star[], distance: number): void {
    const g = this.graphics;
    g.clear();

    const bg = new FillGradient(0, 0, 0, layout.height);
    bg.addColorStop(0, palette.bg2);
    bg.addColorStop(0.5, palette.bg1);
    bg.addColorStop(1, palette.bg2);
    g.rect(0, 0, layout.width, layout.height).fill(bg);

    // Dim the area outside the playfield column on desktop.
    if (layout.left > 0) {
      g.rect(0, 0, layout.left, layout.height).fill({ color: 0x000000, alpha: 0.38 });
      g.rect(layout.right, 0, layout.width - layout.right, layout.height).fill({
        color: 0x000000,
        alpha: 0.38,
      });
      g.moveTo(layout.left, 0).lineTo(layout.left, layout.height)
        .stroke({ width: 1, color: palette.a, alpha: FRAME_ALPHA });
      g.moveTo(layout.right, 0).lineTo(layout.right, layout.height)
        .stroke({ width: 1, color: palette.a, alpha: FRAME_ALPHA });
    }

    for (const star of stars) {
      g.circle(star.x, star.y, star.radius).fill({
        color: 0xffffff,
        alpha: 0.1 + star.layer * 0.38,
      });
    }

    // Scrolling dot grid gives speed a visible reference.
    const offset = -(distance % GRID_SPACING);
    const dotColor = mixColor(palette.a, "#ffffff", 0.35);
    for (let x = layout.left + offset; x < layout.right; x += GRID_SPACING) {
      if (x < layout.left + 4) continue;
      for (let y = layout.ceilY + GRID_SPACING; y < layout.floorY; y += GRID_SPACING) {
        g.circle(x, y, GRID_DOT_RADIUS).fill({ color: dotColor, alpha: 0.09 });
      }
    }

    // Ceiling and floor zones beyond the rails.
    g.rect(layout.left, 0, layout.playWidth, layout.ceilY).fill({
      color: 0xffffff,
      alpha: ZONE_ALPHA,
    });
    g.rect(layout.left, layout.floorY, layout.playWidth, layout.height - layout.floorY).fill({
      color: 0xffffff,
      alpha: ZONE_ALPHA,
    });
  }
}
