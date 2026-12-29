import { COLORS } from "../config";
import { CanvasViewBase } from "./viewBase";
import type { Layout, Rect } from "../core";
import type { GameSnapshot } from "../game";
import { font, glassPanel, roundRectPath, wrapText } from "./text";

export interface ScreensProps {
  layout: Layout;
  snapshot: GameSnapshot;
  bestScore: number;
  copied: boolean;
}

// Ready screen and death card, canvas-drawn as in the original.
// Exposes the share button rect from the last death-card draw.
export class ScreensView extends CanvasViewBase<ScreensProps> {
  shareRect: Rect | null = null;

  draw(ctx: CanvasRenderingContext2D, props: ScreensProps): void {
    if (props.snapshot.phase === "ready") this.drawReady(ctx, props);
    if (props.snapshot.phase === "dead") this.drawDeathCard(ctx, props);
  }

  private drawReady(ctx: CanvasRenderingContext2D, props: ScreensProps): void {
    const { layout, snapshot } = props;
    const cx = layout.w / 2;
    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.white;
    ctx.font = font("900", Math.min(72, layout.w * 0.19));
    ctx.fillText("SWELL", cx, layout.h * 0.2);

    ctx.font = font("700", Math.min(18, layout.w * 0.045 + 4));
    ctx.fillStyle = COLORS.textSoft;
    ctx.fillText("Hold to rise. Release to sink.", cx, layout.h * 0.2 + 40);
    ctx.fillStyle = COLORS.gem;
    ctx.fillText("Puffed up scores. Puffed up pops.", cx, layout.h * 0.2 + 68);

    if (snapshot.beatTarget !== null) {
      const beatText = `BEAT ${snapshot.beatTarget}`;
      ctx.font = font("900", 15);
      const beatW = ctx.measureText(beatText).width + 34;
      glassPanel(ctx, cx - beatW / 2, layout.h * 0.2 + 86, beatW, 32, 16, "110, 78, 8");
      ctx.fillStyle = COLORS.white;
      ctx.fillText(beatText, cx, layout.h * 0.2 + 107);
    }

    const pulse = 1 + Math.sin(snapshot.time * 5) * 0.07;
    glassPanel(ctx, cx - 92, layout.h * 0.74 - 46, 184, 64, 32);
    ctx.save();
    ctx.translate(cx, layout.h * 0.74);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = COLORS.accentCyan;
    ctx.font = font("900", Math.min(44, layout.w * 0.12));
    ctx.fillText("HOLD", 0, 0);
    ctx.restore();

    ctx.fillStyle = COLORS.textGhost;
    ctx.font = font("600", 14);
    ctx.fillText("touch, mouse, or space", cx, layout.h * 0.74 + 34);
  }

  private drawDeathCard(
    ctx: CanvasRenderingContext2D,
    props: ScreensProps,
  ): void {
    const { layout, snapshot } = props;
    if (!snapshot.death) return;
    const cardW = Math.min(layout.w - 36, 380);
    const cardH = 396;
    const x = (layout.w - cardW) / 2;
    const y = Math.max(14, (layout.h - cardH) / 2);
    const cardScale = Math.min(1, (layout.h - 28) / cardH);

    ctx.fillStyle = COLORS.cardDim;
    ctx.fillRect(0, 0, layout.w, layout.h);

    ctx.save();
    ctx.translate(layout.w / 2, y + cardH / 2);
    ctx.scale(cardScale, cardScale);
    ctx.translate(-layout.w / 2, -(y + cardH / 2));
    ctx.save();
    glassPanel(ctx, x, y, cardW, cardH, 28, "5, 38, 56");

    const cx = layout.w / 2;
    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.accentPink;
    ctx.font = font("900", 34);
    ctx.fillText("POP!", cx, y + 48);

    ctx.fillStyle = COLORS.white;
    ctx.font = font("900", 64);
    ctx.fillText(String(snapshot.score), cx, y + 112);

    if (snapshot.isNewBest) {
      ctx.fillStyle = COLORS.gem;
      ctx.font = font("900", 16);
      ctx.fillText("NEW BEST", cx, y + 138);
    } else {
      ctx.fillStyle = COLORS.textFaint;
      ctx.font = font("700", 15);
      ctx.fillText(`BEST ${props.bestScore}`, cx, y + 138);
    }

    ctx.fillStyle = COLORS.white;
    ctx.font = font("700", Math.min(16, cardW * 0.045));
    wrapText(ctx, snapshot.death.line, cx, y + 168, cardW - 40, 21);

    const graze =
      snapshot.closestGrazeRun === null
        ? "NONE"
        : `${snapshot.closestGrazeRun}px`;
    const stats: Array<[string, string]> = [
      ["Gate", String(snapshot.death.gate)],
      ["Max tier", `x${snapshot.maxTier}`],
      ["Best streak", String(snapshot.bestStreakRun)],
      ["Closest graze", graze],
    ];
    const colW = (cardW - 48) / 2;
    stats.forEach(([label, value], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      glassPanel(ctx, x + 20 + col * colW, y + 190 + row * 58, colW - 8, 52, 14);
      const sx = x + 24 + col * colW + colW / 2 - 4;
      const sy = y + 210 + row * 58;
      ctx.fillStyle = "rgba(255,255,255,0.78)";
      ctx.font = font("700", 12);
      ctx.fillText(label.toUpperCase(), sx, sy);
      ctx.fillStyle = COLORS.white;
      ctx.font = font("900", 24);
      ctx.fillText(value, sx, sy + 28);
    });

    const buttonW = cardW - 64;
    const buttonH = 52;
    const buttonX = cx - buttonW / 2;
    const buttonY = y + cardH - 84;
    this.shareRect = {
      x: cx + (buttonX - cx) * cardScale,
      y: y + cardH / 2 + (buttonY - (y + cardH / 2)) * cardScale,
      w: buttonW * cardScale,
      h: buttonH * cardScale,
    };
    const btnGrad = ctx.createLinearGradient(buttonX, buttonY, buttonX, buttonY + buttonH);
    btnGrad.addColorStop(0, "#ffe08a");
    btnGrad.addColorStop(0.5, "#ffc94d");
    btnGrad.addColorStop(1, "#f5a623");
    ctx.save();
    ctx.shadowColor = "rgba(245, 166, 35, 0.55)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = btnGrad;
    roundRectPath(ctx, buttonX, buttonY, buttonW, buttonH, 18);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
    ctx.lineWidth = 1.4;
    roundRectPath(ctx, buttonX + 0.7, buttonY + 0.7, buttonW - 1.4, buttonH - 1.4, 18);
    ctx.stroke();
    ctx.fillStyle = COLORS.buttonText;
    ctx.font = font("900", 19);
    ctx.fillText(
      props.copied ? "COPIED. SEND IT." : "SHARE CHALLENGE",
      cx,
      buttonY + 34,
    );

    glassPanel(ctx, cx - 86, y + cardH - 38, 172, 30, 15);
    ctx.fillStyle = COLORS.white;
    ctx.font = font("800", 14);
    ctx.fillText("Tap elsewhere to retry", cx, y + cardH - 18);
    ctx.restore();
    ctx.restore();
  }
}
