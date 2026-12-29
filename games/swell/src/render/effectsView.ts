import { clamp } from "../core";
import { CanvasViewBase } from "./viewBase";
import type { Layout } from "../core";
import type { GameSnapshot } from "../game";
import { font } from "./text";

export interface EffectsProps {
  layout: Layout;
  snapshot: GameSnapshot;
}

// Particles are bubbles now: a translucent ring with a glint,
// tinted by whatever spawned them (skin flush, pearl, graze).
export class EffectsView extends CanvasViewBase<EffectsProps> {
  draw(ctx: CanvasRenderingContext2D, { layout, snapshot }: EffectsProps): void {
    for (const p of snapshot.particles) {
      const alpha = clamp(1 - p.age / p.life, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.globalAlpha = alpha * 0.35;
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.arc(
        p.x - p.radius * 0.35,
        p.y - p.radius * 0.35,
        Math.max(0.6, p.radius * 0.28),
        0, Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    ctx.save();
    ctx.shadowColor = "rgba(3, 24, 36, 0.85)";
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 1;
    for (const f of snapshot.floaters) {
      ctx.globalAlpha = clamp(1 - f.age / f.life, 0, 1);
      ctx.fillStyle = f.color;
      ctx.font = font("800", Math.min(17, f.size * layout.radiusScale));
      if (f.text.startsWith("+")) ctx.fillStyle = "#ffd166";
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
