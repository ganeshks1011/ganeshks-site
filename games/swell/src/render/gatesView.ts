import { COLORS, TUNING } from "../config";
import { CanvasViewBase } from "./viewBase";
import type { Layout } from "../core";
import type { GameSnapshot } from "../game";
import { gateGeometry, gateWidth, gemPosition } from "../systems";

export interface GatesProps {
  layout: Layout;
  snapshot: GameSnapshot;
}

// Deterministic 0..1 hash so rock texture never flickers.
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// Gates are reef rock pillars: jagged stone, algae, coral
// polyps and seaweed, tipped with urchin spines at the gap.
// The gem is a pearl. Collision geometry is unchanged.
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
      this.drawPillar(ctx, layout, snapshot.time, gate.spec.number, gate.x, 0, geo.gapTop, true);
      this.drawPillar(
        ctx,
        layout,
        snapshot.time,
        gate.spec.number + 500,
        gate.x,
        geo.gapBottom,
        layout.h - geo.gapBottom,
        false,
      );

      if (gate.spec.hasGem && !gate.gemTaken) {
        this.drawPearl(ctx, layout, snapshot.time, gate.spec.number, gemPosition(gate, layout));
      }
    }
  }

  private drawPearl(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    time: number,
    seed: number,
    gem: { x: number; y: number },
  ): void {
    const pulse = 1 + Math.sin(time * 6 + seed) * 0.12;
    const r = 10 * layout.radiusScale * pulse;
    ctx.save();
    // Open shell under the pearl: collectible, not a light.
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(gem.x, gem.y + r * 0.75);
      ctx.rotate(side * 0.5);
      const shellGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.7);
      shellGrad.addColorStop(0, "#f6d9c8");
      shellGrad.addColorStop(0.7, "#d99a7e");
      shellGrad.addColorStop(1, "#a86a52");
      ctx.fillStyle = shellGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r * 1.55, Math.PI * 0.08, Math.PI * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(120, 70, 50, 0.55)";
      ctx.lineWidth = 1.2;
      for (let i = 1; i <= 4; i++) {
        const a = Math.PI * (0.15 + i * 0.17);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.shadowColor = "rgba(255, 220, 180, 0.9)";
    ctx.shadowBlur = 18;
    const pearl = ctx.createRadialGradient(
      gem.x - r * 0.35, gem.y - r * 0.4, r * 0.15,
      gem.x, gem.y, r,
    );
    pearl.addColorStop(0, "#ffffff");
    pearl.addColorStop(0.55, "#ffe9c9");
    pearl.addColorStop(0.85, "#f2c9a8");
    pearl.addColorStop(1, "#c98f6e");
    ctx.fillStyle = pearl;
    ctx.beginPath();
    ctx.arc(gem.x, gem.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath();
    ctx.arc(gem.x - r * 0.36, gem.y - r * 0.42, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    // Soft halo only: a collectible, not a hazard.
    const halo = ctx.createRadialGradient(gem.x, gem.y, r, gem.x, gem.y, r * 2);
    halo.addColorStop(0, "rgba(255, 226, 160, 0.11)");
    halo.addColorStop(1, "rgba(255, 226, 160, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(gem.x, gem.y, r * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawPillar(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    time: number,
    seed: number,
    x: number,
    y: number,
    height: number,
    tipAtBottom: boolean,
  ): void {
    if (height <= 0) return;
    const width = gateWidth(layout);
    const tipY = tipAtBottom ? y + height : y;
    const dir = tipAtBottom ? 1 : -1;
    // Rock body stops short; urchin teeth span the last stretch
    // and their tips land exactly on the collision boundary.
    const toothReach = 11 * layout.radiusScale;
    const bodyY = tipAtBottom ? y : y + toothReach;
    const bodyH = Math.max(0, height - toothReach);

    // Jagged rock silhouette, inset so the visual never claims
    // more than the collision rect.
    const step = 42;
    const leftEdge: Array<[number, number]> = [];
    const rightEdge: Array<[number, number]> = [];
    for (let yy = 0; yy <= bodyH; yy += step) {
      const seg = Math.round(yy / step);
      leftEdge.push([x + 2 + hash(seed + seg * 3) * 4, bodyY + yy]);
      rightEdge.push([x + width - 2 - hash(seed + seg * 5 + 1) * 4, bodyY + yy]);
    }
    leftEdge.push([x + 2, bodyY + bodyH]);
    rightEdge.push([x + width - 2, bodyY + bodyH]);

    const gradient = ctx.createLinearGradient(x, 0, x + width, 0);
    gradient.addColorStop(0, COLORS.pillarEdgeA);
    gradient.addColorStop(0.42, COLORS.pillarMid);
    gradient.addColorStop(0.72, "#3d5c55");
    gradient.addColorStop(1, COLORS.pillarEdgeB);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(leftEdge[0]?.[0] ?? x, bodyY);
    for (const [px, py] of leftEdge) ctx.lineTo(px, py);
    for (let i = rightEdge.length - 1; i >= 0; i--) {
      const point = rightEdge[i] as [number, number];
      ctx.lineTo(point[0], point[1]);
    }
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.clip();
    this.drawRockTexture(ctx, seed, x, bodyY, width, bodyH, tipAtBottom);
    ctx.fillStyle = "rgba(190, 225, 205, 0.16)";
    ctx.fillRect(x + 3, bodyY, 6, bodyH);
    // Sunlit rim on the gap-facing end: where death lives.
    const rim = ctx.createLinearGradient(0, tipY, 0, tipY - dir * 46);
    rim.addColorStop(0, "rgba(190, 240, 225, 0.4)");
    rim.addColorStop(1, "rgba(190, 240, 225, 0)");
    ctx.fillStyle = rim;
    ctx.fillRect(x, Math.min(tipY, tipY - dir * 46), width, 46);
    ctx.restore();

    ctx.strokeStyle = "rgba(16, 38, 42, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(leftEdge[0]?.[0] ?? x, bodyY);
    for (const [px, py] of leftEdge) ctx.lineTo(px, py);
    for (let i = rightEdge.length - 1; i >= 0; i--) {
      const point = rightEdge[i] as [number, number];
      ctx.lineTo(point[0], point[1]);
    }
    ctx.closePath();
    ctx.stroke();

    this.drawSeaweed(ctx, time, seed, x, width, bodyY, bodyH);
    this.drawUrchinSpines(ctx, seed, x, width, tipY, dir, toothReach);
  }

  private drawRockTexture(
    ctx: CanvasRenderingContext2D,
    seed: number,
    x: number,
    y: number,
    width: number,
    height: number,
    tipAtBottom: boolean,
  ): void {
    const rows = Math.max(2, Math.floor(height / 34));
    // Large rock shading slabs first: depth before detail.
    for (let i = 0; i < Math.max(2, rows - 1); i++) {
      const slabY = y + (i / Math.max(2, rows - 1)) * height;
      ctx.fillStyle = i % 2 === 0
        ? "rgba(190, 225, 205, 0.1)"
        : "rgba(8, 26, 30, 0.2)";
      ctx.beginPath();
      ctx.moveTo(x, slabY);
      ctx.lineTo(x + width, slabY + 18 + hash(seed + i * 3) * 22);
      ctx.lineTo(x + width, slabY + 52 + hash(seed + i * 5) * 26);
      ctx.lineTo(x, slabY + 34 + hash(seed + i * 7) * 20);
      ctx.closePath();
      ctx.fill();
    }
    // Speckles, cracks, algae patches, barnacles, coral polyps.
    for (let i = 0; i < rows; i++) {
      const px = x + 5 + hash(seed + i * 7) * (width - 10);
      const py = y + hash(seed + i * 11) * height;
      ctx.fillStyle = hash(seed + i) > 0.5
        ? "rgba(220, 240, 225, 0.13)"
        : "rgba(10, 30, 34, 0.22)";
      ctx.beginPath();
      ctx.ellipse(px, py, 2 + hash(seed + i * 13) * 5, 1.5 + hash(seed + i * 17) * 3.5, hash(seed + i) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < rows; i++) {
      const px = x + 6 + hash(seed + i * 19) * (width - 12);
      // Coral clusters near the tip and base, not confetti.
      const frac = i % 2 === 0
        ? (tipAtBottom ? 0.82 + hash(seed + i * 23) * 0.16 : hash(seed + i * 23) * 0.16)
        : hash(seed + i * 23);
      const py = y + frac * height;
      // Algae.
      ctx.fillStyle = "rgba(74, 148, 92, 0.35)";
      ctx.beginPath();
      ctx.ellipse(px, py, 7 + hash(seed + i * 29) * 8, 4 + hash(seed + i * 31) * 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Coral polyps: pink and orange dots in a cluster.
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = j % 2 === 0 ? "rgba(255, 138, 128, 0.65)" : "rgba(255, 178, 102, 0.65)";
        ctx.beginPath();
        ctx.arc(
          px + (hash(seed + i * 37 + j) - 0.5) * 16,
          py + (hash(seed + i * 41 + j) - 0.5) * 12,
          1.8 + hash(seed + j * 3 + i) * 1.8,
          0, Math.PI * 2,
        );
        ctx.fill();
      }
      // Barnacle ring.
      const bx = x + 8 + hash(seed + i * 43) * (width - 16);
      const by = y + hash(seed + i * 47) * height;
      ctx.fillStyle = "rgba(216, 199, 160, 0.55)";
      ctx.beginPath();
      ctx.arc(bx, by, 3 + hash(seed + i * 53) * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(30, 44, 44, 0.7)";
      ctx.beginPath();
      ctx.arc(bx, by, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cracks.
    ctx.strokeStyle = "rgba(12, 32, 36, 0.4)";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < Math.max(1, rows - 1); i++) {
      let px = x + 8 + hash(seed + i * 59) * (width - 16);
      let py = y + hash(seed + i * 61) * height * 0.8;
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let j = 0; j < 3; j++) {
        px += (hash(seed + i * 67 + j) - 0.5) * 14;
        py += 12 + hash(seed + i * 71 + j) * 16;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }

  private drawSeaweed(
    ctx: CanvasRenderingContext2D,
    time: number,
    seed: number,
    x: number,
    width: number,
    bodyY: number,
    bodyH: number,
  ): void {
    // Strands hug the pillar sides and trail in the current.
    // Nothing decorative extends into the gap.
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 1, bodyY - 6, width - 2, bodyH + 90);
    ctx.clip();
    ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const side = i % 2 === 0 ? 0 : 1;
      const anchorX = side === 0 ? x + 3 : x + width - 3;
      const anchorY = bodyY + hash(seed + i * 73) * bodyH;
      const length = 26 + hash(seed + i * 79) * 30;
      const sway = Math.sin(time * 1.7 + seed + i * 1.9) * 5;
      ctx.strokeStyle = i % 2 === 0
        ? "rgba(47, 125, 91, 0.5)"
        : "rgba(38, 104, 78, 0.5)";
      ctx.lineWidth = 3.4 - i * 0.3;
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.quadraticCurveTo(
        anchorX + (side === 0 ? -3 : 3) + sway * 0.4,
        anchorY + length * 0.55,
        anchorX + (side === 0 ? -5 : 5) + sway,
        anchorY + length,
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawUrchinSpines(
    ctx: CanvasRenderingContext2D,
    seed: number,
    x: number,
    width: number,
    tipY: number,
    dir: number,
    toothReach: number,
  ): void {
    // Pale bone teeth spanning the pillar width. Their tips end
    // exactly on the collision boundary: what you see is where
    // you pop.
    const baseY = tipY - dir * toothReach;
    const teeth = 5;
    for (let i = 0; i < teeth; i++) {
      const baseX = x + (width / teeth) * (i + 0.5);
      const lean = (hash(seed + i * 83) - 0.5) * 4;
      ctx.fillStyle = "#e8e0c8";
      ctx.strokeStyle = "rgba(20, 35, 30, 0.65)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(baseX - width / teeth / 2 + 1, baseY);
      ctx.lineTo(baseX + lean, tipY);
      ctx.lineTo(baseX + width / teeth / 2 - 1, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Dark urchin body line the teeth grow from.
    ctx.fillStyle = COLORS.spike;
    ctx.fillRect(x + 2, Math.min(baseY, baseY - dir * 5), width - 4, 5);
  }
}
