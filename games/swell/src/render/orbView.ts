import { COLORS, TIER_COLORS, TUNING } from "../config";
import { clamp } from "../core";
import { CanvasViewBase } from "./viewBase";
import type { Layout } from "../core";
import { orbColor } from "../game";
import type { GameSnapshot } from "../game";
import { radiusForSize, tierForSize } from "../systems";
import { font } from "./text";

export interface OrbProps {
  layout: Layout;
  snapshot: GameSnapshot;
  holding: boolean;
}

export class OrbView extends CanvasViewBase<OrbProps> {
  draw(ctx: CanvasRenderingContext2D, { layout, snapshot, holding }: OrbProps): void {
    if (snapshot.phase === "dying" || snapshot.phase === "dead") return;
    const orb = snapshot.orb;
    const radius = radiusForSize(orb.size, layout.radiusScale);
    const tier = tierForSize(orb.size);

    // Squash and stretch from velocity and size change.
    const stretch =
      clamp(orb.vy / (TUNING.maxVy * layout.unit), -1, 1) * 0.16;
    const squashX =
      1 - stretch * 0.55 + (holding && snapshot.phase === "playing" ? 0.05 : 0);
    const squashY = 1 + stretch;

    ctx.save();
    ctx.translate(layout.orbX, orb.y);
    ctx.scale(squashX, squashY);
    ctx.shadowColor = orbColor(orb.size);
    ctx.shadowBlur = 24 + tier * 5;
    const gradient = ctx.createRadialGradient(
      -radius * 0.35,
      -radius * 0.35,
      radius * 0.15,
      0,
      0,
      radius,
    );
    gradient.addColorStop(0, COLORS.white);
    gradient.addColorStop(0.45, orbColor(orb.size));
    gradient.addColorStop(1, TIER_COLORS[Math.min(4, tier)] ?? COLORS.white);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Eyes look toward travel; panic grows with tier.
    const eyeOffset = radius * 0.34;
    const eyeY =
      -radius * 0.12 +
      clamp(orb.vy / (TUNING.maxVy * layout.unit), -1, 1) * radius * 0.14;
    const eyeR = Math.max(2.4, radius * (tier >= 4 ? 0.13 : 0.1));
    ctx.fillStyle = COLORS.orbEye;
    ctx.beginPath();
    ctx.arc(eyeOffset * 0.55, eyeY, eyeR, 0, Math.PI * 2);
    ctx.arc(eyeOffset * 1.35, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (snapshot.phase === "playing" && tier >= 2) {
      ctx.fillStyle = orbColor(orb.size);
      ctx.font = font("800", 15 * layout.radiusScale + 4);
      ctx.textAlign = "center";
      ctx.fillText(`x${tier}`, layout.orbX, orb.y + radius + 22);
    }
  }
}
