import { COLORS } from "../config";
import { safeTopInset } from "../core";
import { CanvasViewBase } from "./viewBase";
import type { Layout, Rect } from "../core";
import type { GameSnapshot } from "../game";
import { streakGemMultiplier } from "../systems";
import { font, glassPanel } from "./text";

export interface HudProps {
  layout: Layout;
  snapshot: GameSnapshot;
  bestScore: number;
  dayStreak: number;
  muted: boolean;
}

// Canvas HUD, as in the original game. Exposes the mute button
// rect from the last draw so the app can hit-test presses.
export class HudView extends CanvasViewBase<HudProps> {
  muteRect: Rect | null = null;

  draw(ctx: CanvasRenderingContext2D, props: HudProps): void {
    const { layout, snapshot } = props;
    // The death card owns the screen; no duplicated HUD under it.
    if (snapshot.phase === "dead") {
      this.muteRect = null;
      return;
    }
    const top = 14 + safeTopInset(layout);
    // Glass best pill, top-left.
    ctx.font = font("800", 13);
    const bestText = `★ BEST ${props.bestScore}`;
    const bestW = ctx.measureText(bestText).width + 26;
    glassPanel(ctx, 12, top, bestW, 30, 15);
    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.white;
    ctx.fillText(bestText, 12 + bestW / 2, top + 20);
    if (props.dayStreak > 1) {
      const streakText = `DAY STREAK ${props.dayStreak}`;
      const streakW = ctx.measureText(streakText).width + 26;
      glassPanel(ctx, 12, top + 38, streakW, 30, 15);
      ctx.fillText(streakText, 12 + streakW / 2, top + 58);
    }

    if (snapshot.phase === "playing" || snapshot.phase === "dying") {
      // Shadow keeps the score stack readable when a gate pillar
      // passes behind it (reviewer P1, 2026-12-28).
      // No backdrop panel: it would hide an incoming gate tip.
      // A strong shadow keeps text readable over a pillar.
      // Glass score capsule: big number, gate chip inside.
      const scoreSize = Math.min(58, layout.w * 0.15);
      ctx.font = font("900", scoreSize);
      const scoreText = String(snapshot.score);
      const capsuleW = Math.max(132, ctx.measureText(scoreText).width + 64);
      const capsuleX = layout.w / 2 - capsuleW / 2;
      glassPanel(ctx, capsuleX, top, capsuleW, 92, 26);
      ctx.save();
      ctx.shadowColor = "rgba(0, 40, 60, 0.55)";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;
      ctx.textAlign = "center";
      ctx.fillStyle = COLORS.white;
      ctx.fillText(scoreText, layout.w / 2, top + 56);
      ctx.restore();

      ctx.font = font("800", 13);
      let line = `GATE ${snapshot.currentGate}`;
      if (snapshot.streak > 0) {
        line += `  ·  STREAK ${snapshot.streak}  ·  GEMS x${streakGemMultiplier(snapshot.streak)}`;
      }
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fillText(line, layout.w / 2, top + 80);

      if (snapshot.beatTarget !== null) {
        const beatText = snapshot.targetBeaten
          ? "TARGET BEATEN"
          : `BEAT ${snapshot.beatTarget}`;
        ctx.font = font("900", 13);
        const beatW = ctx.measureText(beatText).width + 30;
        glassPanel(ctx, layout.w / 2 - beatW / 2, top + 100, beatW, 28, 14,
          snapshot.targetBeaten ? "16, 90, 52" : "110, 78, 8");
        ctx.fillStyle = COLORS.white;
        ctx.fillText(beatText, layout.w / 2, top + 119);
      }
    }

    this.drawMuteButton(ctx, layout, top, props.muted);
  }

  private drawMuteButton(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    top: number,
    muted: boolean,
  ): void {
    const size = 40;
    const x = layout.w - size - 12;
    const y = layout.h - size - 34;
    void top;
    this.muteRect = { x, y, w: size, h: size };
    ctx.save();
    glassPanel(ctx, x, y, size, size, 14);
    ctx.fillStyle = COLORS.white;
    ctx.font = font("800", 20);
    ctx.textAlign = "center";
    ctx.fillText(muted ? "✕" : "♪", x + size / 2, y + size / 2 + 6);
    ctx.restore();
  }
}
