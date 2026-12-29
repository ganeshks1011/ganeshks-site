import { TUNING } from "../config";
import { clamp, lerp } from "../core";
import { CanvasViewBase } from "./viewBase";
import type { Layout } from "../core";
import type { GameSnapshot } from "../game";
import { radiusForSize, tierForSize } from "../systems";
import { font } from "./text";

export interface PufferProps {
  layout: Layout;
  snapshot: GameSnapshot;
  holding: boolean;
}

// Skin tones as the fish inflates: calm olive, then gold, then
// a flushed warning red-orange at full puff. Interpolated by
// size so the flush is continuous, not a tier jump.
interface SkinStop {
  at: number;
  light: string;
  mid: string;
  dark: string;
  belly: string;
  spot: string;
}
const SKIN: SkinStop[] = [
  { at: 0, light: "#dfe8ae", mid: "#8a7a3f", dark: "#4c4426", belly: "#f2e3bd", spot: "#6b5a2e" },
  { at: 0.55, light: "#f0d894", mid: "#b7a15a", dark: "#6e5a28", belly: "#f6ead0", spot: "#7a6535" },
  { at: 0.8, light: "#eeb27e", mid: "#cf7a42", dark: "#7c4526", belly: "#fbe8c8", spot: "#8a5630" },
  { at: 1, light: "#e8a06a", mid: "#c65a3a", dark: "#74331f", belly: "#fbe3c2", spot: "#7e4028" },
];

// Fixed spot pattern in unit body space. Positions stretch with
// the body, so the skin visibly stretches as the fish inflates.
const SPOTS: Array<[number, number, number]> = [
  [-0.58, -0.5, 0.12], [-0.34, -0.66, 0.09], [-0.02, -0.6, 0.11],
  [0.3, -0.64, 0.08], [-0.74, -0.22, 0.09], [-0.46, -0.34, 0.13],
  [-0.12, -0.4, 0.09], [0.2, -0.42, 0.07], [-0.66, 0.02, 0.07],
  [-0.3, -0.1, 0.1], [0.02, -0.16, 0.08], [0.52, -0.44, 0.06],
  [-0.84, -0.44, 0.07], [-0.52, -0.68, 0.07],
];

function hexRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function mixHex(a: string, b: string, t: number): string {
  const ca = hexRgb(a);
  const cb = hexRgb(b);
  const c = ca.map((v, i) =>
    Math.round(lerp(v, cb[i] ?? v, t)).toString(16).padStart(2, "0"),
  );
  return `#${c[0]}${c[1]}${c[2]}`;
}

function skinFor(size: number): SkinStop {
  const s = clamp(size, 0, 1);
  let lo = SKIN[0] as SkinStop;
  let hi = SKIN[SKIN.length - 1] as SkinStop;
  for (let i = 0; i < SKIN.length - 1; i++) {
    const a = SKIN[i] as SkinStop;
    const b = SKIN[i + 1] as SkinStop;
    if (s >= a.at && s <= b.at) { lo = a; hi = b; break; }
  }
  const t = hi.at === lo.at ? 0 : (s - lo.at) / (hi.at - lo.at);
  return {
    at: s,
    light: mixHex(lo.light, hi.light, t),
    mid: mixHex(lo.mid, hi.mid, t),
    dark: mixHex(lo.dark, hi.dark, t),
    belly: mixHex(lo.belly, hi.belly, t),
    spot: mixHex(lo.spot, hi.spot, t),
  };
}

// Deterministic 0..1 hash so spines and texture never flicker.
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

interface Body {
  rx: number;
  ry: number;
  size: number;
  skin: SkinStop;
  time: number;
  inhaling: boolean;
}

// The player: a pufferfish. Slim and olive when small, round,
// spiny and flushed when puffed. Hold = inhale (mouth open,
// water and bubbles stream in); release = exhale (pursed lips,
// bubbles blow out). The hitbox stays the old circle: the body
// ellipse never exceeds it by more than the translucent fins.
export class PufferView extends CanvasViewBase<PufferProps> {
  draw(ctx: CanvasRenderingContext2D, { layout, snapshot, holding }: PufferProps): void {
    if (snapshot.phase === "dying" || snapshot.phase === "dead") return;
    const orb = snapshot.orb;
    const radius =
      radiusForSize(orb.size, layout.radiusScale) *
      (snapshot.phase === "ready" ? 2.05 : 1);
    const tier = tierForSize(orb.size);
    const size = clamp(orb.size, 0, 1);
    // Ready screen breathes on its own; in play the thumb is
    // the breath.
    const inhaling =
      snapshot.phase === "ready"
        ? Math.cos(snapshot.time * 2.2) > 0
        : holding;
    const body: Body = {
      rx: radius * lerp(1.32, 0.8, size),
      ry: radius * lerp(0.8, 0.78, size),
      size,
      skin: skinFor(size),
      time: snapshot.time,
      inhaling,
    };

    // Pitch with vertical velocity, like a fish steering.
    const pitch =
      clamp(orb.vy / (TUNING.maxVy * layout.unit), -1, 1) * 0.38;

    ctx.save();
    ctx.translate(
      snapshot.phase === "ready" ? layout.w / 2 : layout.orbX,
      orb.y + (snapshot.phase === "ready" ? layout.h * 0.045 : 0),
    );
    ctx.rotate(pitch);
    this.drawBreathBubbles(ctx, body);
    this.drawTailFin(ctx, body);
    this.drawBackFins(ctx, body);
    this.drawSpines(ctx, body);
    this.drawBody(ctx, body);
    this.drawPectoralFin(ctx, body);
    this.drawFace(ctx, body, tier);
    ctx.restore();

    if (snapshot.phase === "playing" && tier >= 2) {
      const label = `x${tier}`;
      ctx.save();
      ctx.font = font("800", 15 * layout.radiusScale + 4);
      const labelW = ctx.measureText(label).width + 18;
      const labelY = orb.y + radius + 10;
      ctx.fillStyle = "rgba(4, 32, 42, 0.62)";
      ctx.beginPath();
      ctx.roundRect(layout.orbX - labelW / 2, labelY, labelW, 24, 12);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(label, layout.orbX, labelY + 17);
      ctx.restore();
    }
  }

  private drawBody(ctx: CanvasRenderingContext2D, b: Body): void {
    const { rx, ry, skin } = b;
    ctx.save();
    ctx.shadowColor = "rgba(3, 30, 44, 0.55)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    const gradient = ctx.createRadialGradient(
      -rx * 0.35, -ry * 0.55, ry * 0.15,
      0, 0, rx * 1.25,
    );
    gradient.addColorStop(0, skin.light);
    gradient.addColorStop(0.45, skin.mid);
    gradient.addColorStop(1, skin.dark);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Everything below is clipped to the body silhouette.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();

    // Pale belly, feathered edge, rising as the fish puffs.
    const bellyY = ry * lerp(1.05, 0.85, b.size);
    const belly = ctx.createRadialGradient(
      rx * 0.05, bellyY, ry * 0.08, rx * 0.05, bellyY, rx * 0.82,
    );
    const bc = hexRgb(skin.belly);
    belly.addColorStop(0, `rgba(${bc[0]},${bc[1]},${bc[2]},0.82)`);
    belly.addColorStop(0.68, `rgba(${bc[0]},${bc[1]},${bc[2]},0.38)`);
    belly.addColorStop(1, `rgba(${bc[0]},${bc[1]},${bc[2]},0)`);
    ctx.fillStyle = belly;
    ctx.fillRect(-rx, -ry, rx * 2, ry * 2);

    // Spots fade as the skin stretches thin.
    ctx.fillStyle = skin.spot;
    for (const [sx, sy, sr] of SPOTS) {
      ctx.globalAlpha = lerp(0.42, 0.26, b.size);
      ctx.beginPath();
      ctx.ellipse(sx * rx, sy * ry, sr * rx, sr * ry * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Wet sheen from the surface light, top-left.
    const sheen = ctx.createRadialGradient(
      -rx * 0.4, -ry * 0.65, 2, -rx * 0.4, -ry * 0.65, rx * 0.95,
    );
    sheen.addColorStop(0, "rgba(255,255,255,0.5)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0.12)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(-rx, -ry, rx * 2, ry * 2);

    // Gill slit behind the eye; it flares while inhaling.
    ctx.strokeStyle = "rgba(40, 34, 18, 0.4)";
    ctx.lineWidth = Math.max(1.4, ry * 0.045);
    ctx.beginPath();
    ctx.arc(rx * 0.08, ry * 0.05, ry * (b.inhaling ? 0.62 : 0.55), -0.9, 0.9);
    ctx.stroke();
    ctx.restore();

    // Rim light along the back.
    ctx.strokeStyle = "rgba(220, 250, 245, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx - 1, ry - 1, 0, Math.PI * 1.08, Math.PI * 1.72);
    ctx.stroke();
  }

  private drawSpines(ctx: CanvasRenderingContext2D, b: Body): void {
    // Spines lie flat when slim and stand up as the fish puffs:
    // the clearest possible read of how fat you are.
    const length = b.ry * (0.05 + 0.26 * Math.pow(b.size, 1.2));
    const count = 30;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + hash(i) * 0.12;
      // Keep the face clear of spines.
      const deg = ((angle * 180) / Math.PI + 360) % 360;
      if (deg < 52 || deg > 308) continue;
      const bx = Math.cos(angle) * b.rx * 0.96;
      const by = Math.sin(angle) * b.ry * 0.96;
      const len = length * (0.75 + hash(i + 50) * 0.5);
      const tx = bx + Math.cos(angle) * len;
      const ty = by + Math.sin(angle) * len;
      const px = Math.cos(angle + Math.PI / 2) * b.ry * 0.06;
      const py = Math.sin(angle + Math.PI / 2) * b.ry * 0.06;
      ctx.fillStyle = b.skin.dark;
      ctx.beginPath();
      ctx.moveTo(bx - px, by - py);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx + px, by + py);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(250, 244, 214, 0.9)";
      ctx.beginPath();
      ctx.arc(tx, ty, Math.max(0.8, b.ry * 0.022), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawTailFin(ctx: CanvasRenderingContext2D, b: Body): void {
    const wag = Math.sin(b.time * (b.inhaling ? 7 : 11)) * 0.28;
    ctx.save();
    ctx.translate(-b.rx * 0.92, 0);
    ctx.rotate(wag);
    ctx.fillStyle = "rgba(240, 196, 110, 0.55)";
    ctx.strokeStyle = "rgba(140, 96, 40, 0.45)";
    ctx.lineWidth = 1;
    const fl = b.rx * lerp(0.58, 0.42, b.size);
    const fh = b.ry * lerp(0.85, 0.6, b.size);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-fl * 0.7, -fh, -fl, -fh * 0.82);
    ctx.quadraticCurveTo(-fl * 0.78, 0, -fl, fh * 0.82);
    ctx.quadraticCurveTo(-fl * 0.7, fh, 0, 0);
    ctx.fill();
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-fl * 0.94, (fh * 0.8 * i) / 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawBackFins(ctx: CanvasRenderingContext2D, b: Body): void {
    // Small dorsal and anal fins near the tail, fluttering.
    const flutter = Math.sin(b.time * 14) * 0.18;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(-b.rx * 0.55, side * b.ry * 0.82);
      ctx.rotate(side * (0.5 + flutter));
      ctx.fillStyle = "rgba(240, 196, 110, 0.5)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-b.rx * 0.34, side * b.ry * 0.3, -b.rx * 0.5, side * b.ry * 0.08);
      ctx.quadraticCurveTo(-b.rx * 0.26, side * b.ry * 0.02, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawPectoralFin(ctx: CanvasRenderingContext2D, b: Body): void {
    // The little side fin never stops rowing.
    const row = Math.sin(b.time * 16) * 0.55;
    ctx.save();
    ctx.translate(b.rx * 0.02, b.ry * 0.3);
    ctx.rotate(0.7 + row);
    ctx.fillStyle = "rgba(214, 164, 74, 0.5)";
    ctx.strokeStyle = "rgba(140, 96, 40, 0.4)";
    ctx.lineWidth = 1;
    const fl = b.rx * 0.56;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(fl * 0.5, -fl * 0.62, fl, -fl * 0.18);
    ctx.quadraticCurveTo(fl * 0.62, fl * 0.5, 0, 0);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(fl * (0.75 + i * 0.1), fl * (-0.22 + i * 0.18));
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawFace(ctx: CanvasRenderingContext2D, b: Body, tier: number): void {
    const { rx, ry } = b;

    // Eye: golden iris, glossy highlight, panic at high tier.
    const eyeX = rx * 0.44;
    const eyeY = -ry * 0.3;
    const eyeR = Math.max(3.4, ry * lerp(0.27, 0.23, b.size));
    ctx.fillStyle = "#f7f2df";
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();
    const iris = ctx.createRadialGradient(eyeX, eyeY, 1, eyeX, eyeY, eyeR * 0.78);
    iris.addColorStop(0, "#8a5a1e");
    iris.addColorStop(0.7, "#c98f2e");
    iris.addColorStop(1, "#5e3c12");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.arc(eyeX + eyeR * 0.12, eyeY, eyeR * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#171106";
    ctx.beginPath();
    ctx.arc(
      eyeX + eyeR * 0.18,
      eyeY,
      eyeR * (tier >= 4 ? 0.3 : 0.42),
      0, Math.PI * 2,
    );
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath();
    ctx.arc(eyeX - eyeR * 0.18, eyeY - eyeR * 0.34, eyeR * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eyeX + eyeR * 0.34, eyeY + eyeR * 0.3, eyeR * 0.11, 0, Math.PI * 2);
    ctx.fill();
    // Brow ridge over the eye.
    ctx.strokeStyle = "rgba(60, 48, 20, 0.45)";
    ctx.lineWidth = Math.max(1.4, ry * 0.05);
    ctx.beginPath();
    ctx.arc(eyeX, eyeY - eyeR * 0.25, eyeR * 1.08, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Nostrils.
    ctx.fillStyle = "rgba(60, 48, 20, 0.55)";
    for (const dy of [-0.05, 0.03]) {
      ctx.beginPath();
      ctx.arc(rx * 0.78, ry * dy, Math.max(0.9, ry * 0.03), 0, Math.PI * 2);
      ctx.fill();
    }

    // Beak mouth: open O while inhaling, pursed while exhaling.
    const mouthX = rx * 0.84;
    const mouthY = ry * 0.18;
    if (b.inhaling) {
      // Bulged cheeks: the whole face is sucking water in.
      ctx.fillStyle = b.skin.light;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.ellipse(rx * 0.55, ry * 0.3, rx * 0.34, ry * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      const open = ry * lerp(0.24, 0.32, b.size);
      ctx.fillStyle = "#3a1f1a";
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY, open * 0.8, open, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f6ead0";
      ctx.lineWidth = Math.max(2.2, ry * 0.09);
      ctx.stroke();
      ctx.strokeStyle = b.skin.dark;
      ctx.lineWidth = Math.max(1.2, ry * 0.04);
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY, open * 0.8 + 2, open + 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 170, 150, 0.8)";
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY + open * 0.45, open * 0.42, open * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = b.skin.dark;
      ctx.lineWidth = Math.max(1.8, ry * 0.07);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(mouthX - ry * 0.06, mouthY, ry * 0.11, -1.1, 1.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(mouthX + ry * 0.02, mouthY - ry * 0.09);
      ctx.lineTo(mouthX + ry * 0.1, mouthY);
      ctx.lineTo(mouthX + ry * 0.02, mouthY + ry * 0.09);
      ctx.stroke();
    }

    // Flushed cheek when fully puffed.
    if (b.size > 0.65) {
      ctx.fillStyle = `rgba(255, 110, 80, ${(b.size - 0.65) * 0.9})`;
      ctx.beginPath();
      ctx.ellipse(rx * 0.52, ry * 0.18, rx * 0.2, ry * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawBreathBubbles(ctx: CanvasRenderingContext2D, b: Body): void {
    // Inhale: bubbles stream into the mouth. Exhale: bubbles
    // blow out and rise. This is the breath, made visible.
    const mouthX = b.rx * 0.9;
    const mouthY = b.ry * 0.18;
    if (b.inhaling) {
      // Tapered stream lines pulled into the mouth: direction
      // reads even in a still frame.
      ctx.lineCap = "round";
      for (const dy of [-0.55, 0, 0.55]) {
        const phase = (b.time * 1.6 + Math.abs(dy)) % 1;
        const reach = b.ry * (0.85 - phase * 0.35);
        for (let seg = 0; seg < 2; seg++) {
          const t0 = seg / 2;
          const t1 = (seg + 1) / 2;
          ctx.strokeStyle = `rgba(215, 248, 250, ${0.18 + t0 * 0.4})`;
          ctx.lineWidth = 1.6 + t0 * 1.1;
          ctx.beginPath();
          ctx.moveTo(
            mouthX + reach * (1 - t0) + b.ry * 0.18,
            mouthY + dy * b.ry * (1.05 - t0 * 0.85),
          );
          ctx.quadraticCurveTo(
            mouthX + reach * (1 - (t0 + t1) / 2) + b.ry * 0.18,
            mouthY + dy * b.ry * (1.05 - ((t0 + t1) / 2) * 0.85),
            mouthX + reach * (1 - t1) + b.ry * 0.18,
            mouthY + dy * b.ry * (1.05 - t1 * 0.85),
          );
          ctx.stroke();
        }
      }
    }
    const count = b.inhaling ? 4 : 6;
    for (let i = 0; i < count; i++) {
      const t = (b.time * (b.inhaling ? 1.5 : 0.9) + i / count) % 1;
      let x: number;
      let y: number;
      let r: number;
      if (b.inhaling) {
        x = mouthX + (1 - t) * b.rx * 0.95;
        y = mouthY + Math.sin(t * 9 + i * 2.1) * b.ry * 0.3 * (1 - t);
        r = b.ry * 0.055 * (1 - t * 0.5);
      } else {
        x = mouthX + t * b.rx * 1.15;
        y = mouthY - t * t * b.ry * 1.15 + Math.sin(t * 7 + i * 1.7) * b.ry * 0.1;
        r = b.ry * (0.05 + t * 0.09);
      }
      const alpha = b.inhaling ? 0.15 + t * 0.45 : (1 - t) * 0.8;
      ctx.strokeStyle = `rgba(215, 248, 250, ${alpha})`;
      ctx.fillStyle = `rgba(190, 240, 245, ${alpha * 0.22})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.beginPath();
      ctx.arc(x - r * 0.35, y - r * 0.35, Math.max(0.6, r * 0.28), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
