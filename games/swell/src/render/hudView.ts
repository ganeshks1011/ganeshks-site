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
  private lastScore = -1;
  private scorePulseAt = 0;

  draw(ctx: CanvasRenderingContext2D, props: HudProps): void {
    const { layout, snapshot } = props;
    // The death card owns the screen; no duplicated HUD under it.
    if (snapshot.phase === "dead") {
      this.muteRect = null;
      return;
    }
    const top = 14 + safeTopInset(layout);
    if (snapshot.phase === "playing" || snapshot.phase === "dying") {
      this.drawScoreCapsule(ctx, props, top);
      this.drawMuteButton(ctx, layout, top, props.muted);
      return;
    }
    // Glass best pill, top-left (ready screen).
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

    this.drawMuteButton(ctx, layout, top, props.muted);
  }

  private drawScoreCapsule(
    ctx: CanvasRenderingContext2D,
    props: HudProps,
    top: number,
  ): void {
    const { layout, snapshot } = props;
    {
      // Glass score capsule: big number, gate chip inside.
      const scoreSize = Math.min(58, layout.w * 0.15);
      ctx.font = font("900", scoreSize);
      const scoreText = String(snapshot.score);
      const capsuleW = Math.max(132, ctx.measureText(scoreText).width + 64);
      const capsuleX = layout.w / 2 - capsuleW / 2;
      glassPanel(ctx, capsuleX, top, capsuleW, 78, 24);
      ctx.save();
      ctx.shadowColor = "rgba(0, 40, 60, 0.55)";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;
      ctx.textAlign = "center";
      ctx.fillStyle = COLORS.white;
      if (snapshot.score !== this.lastScore) {
        this.lastScore = snapshot.score;
        this.scorePulseAt = snapshot.time;
      }
      const pulseAge = snapshot.time - this.scorePulseAt;
      const pulse = pulseAge < 0.28 ? 1 + 0.22 * (1 - pulseAge / 0.28) : 1;
      ctx.translate(layout.w / 2, top + 38);
      ctx.scale(pulse, pulse);
      ctx.fillText(scoreText, 0, 18);
      ctx.restore();

      ctx.font = font("800", 12);
      let line = `GATE ${snapshot.currentGate}`;
      if (snapshot.streak > 0) {
        line += `  ·  STREAK ${snapshot.streak}  ·  GEMS x${streakGemMultiplier(snapshot.streak)}`;
      } else if (snapshot.beatTarget !== null) {
        line += snapshot.targetBeaten
          ? "  ·  TARGET BEATEN"
          : `  ·  BEAT ${snapshot.beatTarget}`;
      }
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fillText(line, layout.w / 2, top + 68);
    }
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
    glassPanel(ctx, x, y, size, size, 14, "4, 34, 50");
    ctx.fillStyle = COLORS.white;
    ctx.font = font("800", 20);
    ctx.textAlign = "center";
    ctx.fillText(muted ? "✕" : "♪", x + size / 2, y + size / 2 + 6);
    ctx.restore();
  }
}
