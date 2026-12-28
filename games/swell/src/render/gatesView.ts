import { COLORS, TUNING } from "../config";
import { CanvasViewBase } from "./viewBase";
import type { Layout } from "../core";
import type { GameSnapshot } from "../game";
import { gateGeometry, gateWidth, gemPosition } from "../systems";

export interface GatesProps {
  layout: Layout;
  snapshot: GameSnapshot;
}

export class GatesView extends CanvasViewBase<GatesProps> {
  draw(ctx: CanvasRenderingContext2D, { layout, snapshot }: GatesProps): void {
    for (const gate of snapshot.gates) {
      if (
        gate.x > layout.w + TUNING.gateCullMarginPx ||
        gate.x + gateWidth(layout) < -TUNING.gateCullMarginPx
      ) {
        continue;
      }
      const geo = gateGeometry(gate, layout);
      this.drawPillar(ctx, layout, gate.x, 0, geo.gapTop, true);
      this.drawPillar(
        ctx,
        layout,
        gate.x,
        geo.gapBottom,
        layout.h - geo.gapBottom,
        false,
      );

      if (gate.spec.hasGem && !gate.gemTaken) {
        const gem = gemPosition(gate, layout);
        const pulse = 1 + Math.sin(snapshot.time * 6 + gate.spec.number) * 0.14;
        const r = 9 * layout.radiusScale * pulse;
        ctx.save();
        ctx.shadowColor = COLORS.gem;
        ctx.shadowBlur = 16;
        ctx.fillStyle = COLORS.gem;
        ctx.beginPath();
        ctx.moveTo(gem.x, gem.y - r);
        ctx.lineTo(gem.x + r * 0.72, gem.y);
        ctx.lineTo(gem.x, gem.y + r);
        ctx.lineTo(gem.x - r * 0.72, gem.y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }

  private drawPillar(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    x: number,
    y: number,
    height: number,
    tipAtBottom: boolean,
  ): void {
    if (height <= 0) return;
    const width = gateWidth(layout);
    const gradient = ctx.createLinearGradient(x, 0, x + width, 0);
    gradient.addColorStop(0, COLORS.pillarEdgeA);
    gradient.addColorStop(0.5, COLORS.pillarMid);
    gradient.addColorStop(1, COLORS.pillarEdgeB);
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width, height);

    ctx.strokeStyle = COLORS.pillarStroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, width - 2, height - 2);

    // Spiked tip pointing into the gap.
    const tipY = tipAtBottom ? y + height : y;
    const dir = tipAtBottom ? 1 : -1;
    const spike = 12 * layout.radiusScale;
    ctx.fillStyle = COLORS.spike;
    ctx.beginPath();
    const teeth = 3;
    for (let i = 0; i < teeth; i++) {
      const tx = x + (width / teeth) * i;
      ctx.moveTo(tx, tipY);
      ctx.lineTo(tx + width / teeth / 2, tipY + dir * spike);
      ctx.lineTo(tx + width / teeth, tipY);
    }
    ctx.fill();
  }
}
