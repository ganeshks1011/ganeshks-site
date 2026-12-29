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
    // One line: score and distance. Puff meter below shows pop risk.
    let line = `${snapshot.score}  ·  ${snapshot.distanceM} m`;
    if (snapshot.beatTarget !== null) {
      line += snapshot.targetBeaten
        ? "  ·  TARGET BEATEN"
        : `  ·  BEAT ${snapshot.beatTarget}`;
    }
    ctx.font = font("800", 17);
    const capsuleW = Math.max(112, ctx.measureText(line).width + 36);
    const capsuleX = layout.w / 2 - capsuleW / 2;
    glassPanel(ctx, capsuleX, top, capsuleW, 42, 21, "4, 32, 48");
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
    const pulse = pulseAge < 0.28 ? 1 + 0.12 * (1 - pulseAge / 0.28) : 1;
    ctx.translate(layout.w / 2, top + 21);
    ctx.scale(pulse, pulse);
    ctx.fillText(line, 0, 6);
    ctx.restore();

    // Puff meter: teal to amber to red, tick at pop threshold.
    if (snapshot.phase === "playing") {
      const barW = 76;
      const barX = layout.w / 2 - barW / 2;
      const barY = top + 50;
      const size = snapshot.orb.size;
      ctx.save();
      ctx.fillStyle = "rgba(4,32,48,0.45)";
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 6, 3);
      ctx.fill();
      const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      grad.addColorStop(0, "#2dd4bf");
      grad.addColorStop(0.65, "#fbbf24");
      grad.addColorStop(1, "#ef4444");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(barX, barY, Math.max(6, barW * size), 6, 3);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fillRect(barX + barW * 0.92 - 1, barY - 2, 2, 10);
      ctx.restore();
    }
  }

  private drawMuteButton(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    top: number,
    muted: boolean,
  ): void {
    const size = 44;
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
