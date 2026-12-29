import { COLORS } from "../config";
import { CanvasViewBase } from "./viewBase";
import type { Layout } from "../core";
import type { GameSnapshot } from "../game";

export interface BackgroundProps {
  layout: Layout;
  snapshot: GameSnapshot;
}

// Deterministic 0..1 hash so reef texture never flickers.
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// A sunlit reef: surface glow and god rays up top, a distant
// coral ridge drifting by, ambient bubbles and plankton, and
// readable lethal edges (surface foam above, sand below).
export class BackgroundView extends CanvasViewBase<BackgroundProps> {
  draw(ctx: CanvasRenderingContext2D, { layout, snapshot }: BackgroundProps): void {
    const { w, h } = layout;
    const time = snapshot.time;

    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, COLORS.backgroundTop);
    gradient.addColorStop(0.55, COLORS.backgroundMid);
    gradient.addColorStop(1, COLORS.backgroundBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    this.drawSurfaceGlow(ctx, layout, time);
    this.drawGodRays(ctx, layout, time);
    this.drawReefRidge(ctx, layout, time, 0.16, 11, "rgba(9, 62, 82, 0.55)");
    this.drawReefRidge(ctx, layout, time, 0.09, 23, "rgba(5, 40, 58, 0.75)");
    this.drawPlankton(ctx, layout, snapshot.bgOffset);
    this.drawAmbientBubbles(ctx, layout, time);
    this.drawLethalEdges(ctx, layout, time);

    // Vignette: the reef darkens toward the edges.
    const vignette = ctx.createRadialGradient(
      w / 2, h * 0.45, Math.min(w, h) * 0.42,
      w / 2, h * 0.5, Math.max(w, h) * 0.78,
    );
    vignette.addColorStop(0, "rgba(2, 18, 28, 0)");
    vignette.addColorStop(1, "rgba(2, 18, 28, 0.42)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  }

  private drawSurfaceGlow(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    time: number,
  ): void {
    const { w, h } = layout;
    const glow = ctx.createRadialGradient(
      w * 0.62, -h * 0.12, 10, w * 0.62, -h * 0.12, h * 0.75,
    );
    const shimmer = 0.3 + Math.sin(time * 0.9) * 0.05;
    glow.addColorStop(0, `rgba(190, 245, 235, ${shimmer})`);
    glow.addColorStop(1, "rgba(190, 245, 235, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h * 0.8);
  }

  private drawGodRays(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    time: number,
  ): void {
    const { w, h } = layout;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(time * 0.35 + i * 1.7) * w * 0.03;
      const topX = w * (0.08 + i * 0.26) + sway;
      const width = w * (0.16 + hash(i + 7) * 0.14);
      const slant = w * 0.16;
      const alpha = 0.026 + 0.02 * (0.5 + 0.5 * Math.sin(time * 0.6 + i * 2.3));
      // Feathered edges: clip to the slanted quad, fill with a
      // horizontal gradient that fades at both sides.
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(topX, 0);
      ctx.lineTo(topX + width, 0);
      ctx.lineTo(topX + width + slant, h * 0.85);
      ctx.lineTo(topX + slant, h * 0.85);
      ctx.closePath();
      ctx.clip();
      const ray = ctx.createLinearGradient(topX, 0, topX + width + slant, 0);
      ray.addColorStop(0, "rgba(200, 250, 240, 0)");
      ray.addColorStop(0.5, `rgba(200, 250, 240, ${alpha * 0.8})`);
      ray.addColorStop(1, "rgba(200, 250, 240, 0)");
      ctx.fillStyle = ray;
      ctx.fillRect(topX - slant, 0, width + slant * 2, h * 0.85);
      ctx.restore();
    }
    ctx.restore();
  }

  private drawReefRidge(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    time: number,
    heightFrac: number,
    seed: number,
    color: string,
  ): void {
    const { w, h } = layout;
    const period = 420;
    const drift = (time * (seed === 11 ? 13 : 26)) % period;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-period, h);
    for (let x = -period; x <= w + period; x += 14) {
      const px = x + drift;
      const ridge =
        Math.sin(px * 0.011 + seed) * 0.5 +
        Math.sin(px * 0.027 + seed * 2) * 0.32 +
        Math.sin(px * 0.061 + seed * 3) * 0.18;
      const y = h - h * heightFrac * (0.62 + ridge * 0.38);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w + period, h);
    ctx.closePath();
    ctx.fill();

    // Rock mounds on the ridge, not stick branches.
    for (let i = 0; i < 7; i++) {
      const baseX = ((hash(seed * 10 + i) * period * 2 - drift) % (w + period) + w + period) % (w + period) - period / 2;
      const baseY = h - h * heightFrac * (0.5 + hash(seed + i) * 0.35);
      const moundW = 34 + hash(seed + i * 3) * 54;
      const moundH = h * heightFrac * (0.35 + hash(seed + i * 5) * 0.5);
      ctx.beginPath();
      ctx.ellipse(baseX, baseY, moundW / 2, moundH, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawPlankton(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    bgOffset: number,
  ): void {
    ctx.fillStyle = COLORS.backgroundDots;
    const spacing = 48;
    for (let x = -bgOffset; x < layout.w + spacing; x += spacing) {
      for (let y = spacing / 2; y < layout.h; y += spacing) {
        if (hash(x * 13 + y * 7) > 0.62) continue;
        const jx = (hash(x * 3 + y) - 0.5) * 38;
        const jy = (hash(x + y * 7) - 0.5) * 38;
        ctx.beginPath();
        ctx.arc(x + jx, y + jy, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawAmbientBubbles(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    time: number,
  ): void {
    const { w, h } = layout;
    for (let i = 0; i < 22; i++) {
      const speed = 22 + hash(i + 31) * 38;
      const y = h - ((hash(i + 41) * h + time * speed) % (h + 30)) + 15;
      const x = hash(i + 53) * w + Math.sin(time * 1.6 + i * 2.4) * 7;
      const r = 1.6 + hash(i + 67) * 4.2;
      ctx.strokeStyle = "rgba(205, 245, 248, 0.28)";
      ctx.fillStyle = "rgba(190, 240, 245, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawLethalEdges(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    time: number,
  ): void {
    const { w, h } = layout;
    // Surface mirrors the floor: a dark jagged band with pale
    // teeth pointing down. Both edges kill, both look like it.
    ctx.fillStyle = "#16282c";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    for (let x = w; x >= 0; x -= 18) {
      ctx.lineTo(x, 14 + hash(x * 3 + 11) * 9);
      ctx.lineTo(x - 9, 6 + hash(x * 5 + 3) * 4);
    }
    ctx.closePath();
    ctx.fill();
    // Foam crest along the very top, under the rock lip.
    ctx.fillStyle = "rgba(235, 255, 252, 0.85)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    for (let x = w; x >= 0; x -= 16) {
      ctx.lineTo(x, 4 + Math.sin(x * 0.045 + time * 2.6) * 1.6 + hash(x) * 1.6);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e8e0c8";
    for (let x = 4; x < w; x += 36) {
      const toothH = 9 + hash(x * 7 + 2) * 7;
      ctx.beginPath();
      ctx.moveTo(x, 8);
      ctx.lineTo(x + 5, 8 + toothH);
      ctx.lineTo(x + 10, 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = COLORS.lethalEdge;
    ctx.fillRect(0, 24, w, 2);

    // Floor: jagged dark rock with pale teeth. Not a beach.
    ctx.fillStyle = "#16282c";
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 18) {
      ctx.lineTo(x, h - 14 - hash(x * 3 + 7) * 9);
      ctx.lineTo(x + 9, h - 6 - hash(x * 5 + 1) * 4);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e8e0c8";
    for (let x = 4; x < w; x += 36) {
      const toothH = 9 + hash(x * 7) * 7;
      ctx.beginPath();
      ctx.moveTo(x, h - 8);
      ctx.lineTo(x + 5, h - 8 - toothH);
      ctx.lineTo(x + 10, h - 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = COLORS.lethalEdge;
    ctx.fillRect(0, h - 24, w, 2);
  }
}
