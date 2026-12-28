import { COLORS } from "../config";
import { CanvasViewBase } from "./viewBase";
import type { Layout } from "../core";
import type { GameSnapshot } from "../game";

export interface BackgroundProps {
  layout: Layout;
  snapshot: GameSnapshot;
}

export class BackgroundView extends CanvasViewBase<BackgroundProps> {
  draw(ctx: CanvasRenderingContext2D, { layout, snapshot }: BackgroundProps): void {
    const gradient = ctx.createLinearGradient(0, 0, 0, layout.h);
    gradient.addColorStop(0, COLORS.backgroundTop);
    gradient.addColorStop(0.55, COLORS.backgroundMid);
    gradient.addColorStop(1, COLORS.backgroundBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, layout.w, layout.h);

    ctx.fillStyle = COLORS.backgroundDots;
    const spacing = 48;
    for (let x = -snapshot.bgOffset; x < layout.w + spacing; x += spacing) {
      for (let y = spacing / 2; y < layout.h; y += spacing) {
        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Floor and ceiling are lethal; make that readable.
    ctx.fillStyle = COLORS.lethalEdge;
    ctx.fillRect(0, 0, layout.w, 3);
    ctx.fillRect(0, layout.h - 3, layout.w, 3);
  }
}
