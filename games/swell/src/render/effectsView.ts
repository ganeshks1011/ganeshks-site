import { clamp } from "../core";
import { CanvasViewBase } from "./viewBase";
import type { Layout } from "../core";
import type { GameSnapshot } from "../game";
import { font } from "./text";

export interface EffectsProps {
  layout: Layout;
  snapshot: GameSnapshot;
}

export class EffectsView extends CanvasViewBase<EffectsProps> {
  draw(ctx: CanvasRenderingContext2D, { layout, snapshot }: EffectsProps): void {
    for (const p of snapshot.particles) {
      ctx.globalAlpha = clamp(1 - p.age / p.life, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    for (const f of snapshot.floaters) {
      ctx.globalAlpha = clamp(1 - f.age / f.life, 0, 1);
      ctx.fillStyle = f.color;
      ctx.font = font("900", f.size * layout.radiusScale + 4);
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }
}
