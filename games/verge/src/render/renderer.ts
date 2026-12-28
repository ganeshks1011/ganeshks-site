import { BALL_RADIUS_TILES, paletteForLevel, type Palette } from "../config";
import type { Segment, Vec } from "../core";
import { clamp, lerp } from "../core";
import type { GameSnapshot } from "../game";
import { segmentPoint, supportZones } from "../systems";

// Canvas isometric renderer. It reads a typed snapshot and owns
// only visual state: camera, particles, trail, palette easing.
// Swapping this file for another renderer touches no game logic.

interface Particle {
  at: Vec;
  velocity: Vec;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface Floater {
  at: Vec;
  text: string;
  life: number;
  color: string;
}

type Rgb = readonly [number, number, number];

function parseHex(hex: string): Rgb {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function mixColor(from: Rgb, to: Rgb, t: number): Rgb {
  return [
    lerp(from[0], to[0], t),
    lerp(from[1], to[1], t),
    lerp(from[2], to[2], t),
  ];
}

function css(color: Rgb, alpha = 1): string {
  return `rgba(${Math.round(color[0])},${Math.round(color[1])},`
    + `${Math.round(color[2])},${alpha})`;
}

type PaletteRgb = { [Key in keyof Palette]: Rgb };

function toRgbPalette(palette: Palette): PaletteRgb {
  const entries = Object.entries(palette).map(
    ([key, value]) => [key, parseHex(value)] as const);
  return Object.fromEntries(entries) as PaletteRgb;
}

const ISO_X = 0.866;
const ISO_Y = 0.5;

export class Renderer {
  private context: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private scale = 72;
  private baseScale = 72;
  private camera = { x: 0, y: 0 };
  private cameraReady = false;
  private palette: PaletteRgb;
  private particles: Particle[] = [];
  private floaters: Floater[] = [];
  private trail: Vec[] = [];
  private reducedMotion: boolean;
  private ambientSeconds = 0;

  constructor(private canvas: HTMLCanvasElement) {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D is not available");
    this.context = context;
    this.palette = toRgbPalette(paletteForLevel(1));
    this.reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)").matches;
    this.resize();
  }

  resize(): void {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const width = rect?.width ?? window.innerWidth;
    const height = rect?.height ?? window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.context.setTransform(dpr, 0, 0, dpr, 0, 0);
    const playWidth = Math.min(width, 720);
    this.baseScale = clamp(
      Math.min(playWidth * 0.15, height * 0.105), 46, 90);
    this.scale = this.baseScale;
    this.cameraReady = false;
  }

  resetCamera(): void {
    this.cameraReady = false;
    this.trail = [];
    this.particles = [];
    this.floaters = [];
  }

  burst(at: Vec, color: string, count: number): void {
    if (this.reducedMotion) count = Math.ceil(count / 3);
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.6 + Math.random() * 1.6;
      this.particles.push({
        at: { ...at },
        velocity: {
          u: Math.cos(angle) * speed,
          v: Math.sin(angle) * speed,
        },
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        color,
        size: 2 + Math.random() * 3,
      });
    }
  }

  floatText(at: Vec, text: string, color: string): void {
    this.floaters.push({ at: { ...at }, text, life: 0, color });
  }

  private project(point: Vec): { x: number; y: number } {
    return {
      x: this.camera.x + (point.u - point.v) * ISO_X * this.scale,
      y: this.camera.y - (point.u + point.v) * ISO_Y * this.scale,
    };
  }

  private updateCamera(snapshot: GameSnapshot, dt: number): void {
    const desktopReady = snapshot.phase === "ready" && this.width > 900;
    this.scale = desktopReady ? this.baseScale * 0.78 : this.baseScale;
    const ballScreen = {
      x: (snapshot.ball.u - snapshot.ball.v) * ISO_X * this.scale,
      y: -(snapshot.ball.u + snapshot.ball.v) * ISO_Y * this.scale,
    };
    const ready = snapshot.phase === "ready";
    const results = snapshot.phase === "gameover"
      || snapshot.phase === "complete" || snapshot.phase === "paused";
    const ballX = desktopReady ? 0.56
      : ready ? 0.46 : this.width > 900 ? 0.5 : 0.5;
    const ballY = desktopReady ? 0.24
      : ready ? 0.33 : results ? 0.34 : 0.65;
    const target = {
      x: this.width * ballX - ballScreen.x,
      y: this.height * ballY - ballScreen.y,
    };
    if (!this.cameraReady) {
      this.camera = target;
      this.cameraReady = true;
      return;
    }
    const t = 1 - Math.exp(-dt * 7);
    this.camera.x = lerp(this.camera.x, target.x, t);
    this.camera.y = lerp(this.camera.y, target.y, t);
  }

  private easePalette(level: number, dt: number): void {
    const target = toRgbPalette(paletteForLevel(level));
    const t = 1 - Math.exp(-dt * 2.2);
    for (const key of Object.keys(target) as Array<keyof Palette>) {
      this.palette[key] = mixColor(this.palette[key], target[key], t);
    }
  }

  draw(snapshot: GameSnapshot, dt: number, ambientSeconds = 0): void {
    this.ambientSeconds = ambientSeconds;
    this.updateCamera(snapshot, dt);
    this.easePalette(snapshot.difficultyLevel, dt);
    const ctx = this.context;
    this.drawBackground(ctx);
    this.drawTrack(ctx, snapshot);
    this.drawTrail(ctx);
    this.drawBall(ctx, snapshot);
    this.drawParticles(ctx, dt);
    this.drawFloaters(ctx, dt);
    this.drawLanternDark(ctx, snapshot);
  }

  private drawBackground(ctx: CanvasRenderingContext2D): void {
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, css(this.palette.paperFar));
    gradient.addColorStop(1, css(this.palette.paper));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);

    // Faint isometric contour dots, fixed to the world so motion
    // reads against them.
    ctx.fillStyle = css(this.palette.ink, 0.07);
    const step = this.scale;
    const offsetX = ((this.camera.x % step) + step) % step;
    const offsetY = ((this.camera.y % (step / 2)) + step / 2) % (step / 2);
    for (let x = offsetX - step; x < this.width + step; x += step) {
      for (let y = offsetY - step; y < this.height + step; y += step / 2) {
        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private zonePolygon(
    segment: Segment,
    zoneIndex: number,
    timeSeconds: number,
  ): Array<{ x: number; y: number }> {
    const left: Array<{ x: number; y: number }> = [];
    const right: Array<{ x: number; y: number }> = [];
    const steps = Math.max(2, Math.ceil(segment.length / 0.25));
    // Mitred joints: end points shift along by -lane so adjacent
    // segments share one diagonal cut and the ribbon reads as a
    // single continuous ridge, not butted planks. Fork zones keep
    // square ends because the branch rejoins on its own line.
    const mitre = segment.modifier !== "fork" && segment.index > 0;
    for (let i = 0; i <= steps; i += 1) {
      const along = (i / steps) * segment.length;
      const zones = supportZones(segment, along, timeSeconds);
      const zone = zones[Math.min(zoneIndex, zones.length - 1)]!;
      // Slight overlap into the neighbour kills hairline seams.
      const overlap = i === 0 ? -0.035 : i === steps ? 0.035 : 0;
      // Full square extension past each joint: neighbouring tops
      // overlap the corner square, so the union edge is the true
      // edge and side faces meet under the outer corner. A mitre
      // cut leaves a horizontal flap past the side face.
      const extension = (zone[1] - zone[0]) / 2;
      const extended = mitre
        ? along + (i === 0 ? -extension : i === steps ? extension : 0)
        : along;
      const leftAlong = extended + overlap;
      const rightAlong = extended + overlap;
      left.push(this.project(segmentPoint(segment, leftAlong, zone[0])));
      right.push(this.project(segmentPoint(segment, rightAlong, zone[1])));
    }
    return [...left, ...right.reverse()];
  }

  private pathPolygon(
    ctx: CanvasRenderingContext2D,
    points: Array<{ x: number; y: number }>,
  ): void {
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.closePath();
  }

  private drawTrack(ctx: CanvasRenderingContext2D, snapshot: GameSnapshot): void {
    const segments = snapshot.track.segments;
    const from = Math.max(0, snapshot.segmentIndex - 4);
    const to = Math.min(segments.length - 1, snapshot.segmentIndex + 16);
    for (let i = to; i >= from; i -= 1) {
      this.drawSegment(ctx, snapshot, segments[i]!);
    }
    this.drawFinishArch(ctx, snapshot);
    this.drawFallFlag(ctx, snapshot);
  }

  private drawSegment(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
    segment: Segment,
  ): void {
    const time = snapshot.timeSeconds;
    const depth = this.scale * 0.34;
    const zoneCount = supportZones(segment, segment.length / 2, time).length;
    const dimmed = segment.index === snapshot.segmentIndex + 1
      && snapshot.track.segments[snapshot.segmentIndex]?.modifier === "portal";

    for (let zone = 0; zone < zoneCount; zone += 1) {
      const polygon = this.zonePolygon(segment, zone, time);
      if (polygon.every((p) => p.y < -160 || p.y > this.height + 160)) {
        continue;
      }
      // Near side face: the zoneMin edge extruded down.
      const steps = Math.max(2, Math.ceil(segment.length / 0.25));
      const nearEdge = polygon.slice(0, steps + 1);
      ctx.beginPath();
      nearEdge.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      for (let i = nearEdge.length - 1; i >= 0; i -= 1) {
        ctx.lineTo(nearEdge[i]!.x, nearEdge[i]!.y + depth);
      }
      ctx.closePath();
      ctx.fillStyle = css(
        segment.heading === "u"
          ? this.palette.ribbonSideNear
          : this.palette.ribbonSideFar,
        dimmed ? 0.45 : 1,
      );
      ctx.fill();

      // East face of v-heading segments: the side under the
      // outer corner, without which the mitred top corner
      // floats past the side face like a flap.
      if (segment.heading === "v") {
        const cornerPoints = Math.ceil(
          (segment.width / 2 + 0.6) / 0.25) + 1;
        const farEdge = polygon.slice(steps + 1).reverse()
          .slice(0, cornerPoints);
        ctx.beginPath();
        farEdge.forEach((point, index) => {
          if (index === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        for (let i = farEdge.length - 1; i >= 0; i -= 1) {
          ctx.lineTo(farEdge[i]!.x, farEdge[i]!.y + depth);
        }
        ctx.closePath();
        ctx.fillStyle = css(
          this.palette.ribbonSideNear, dimmed ? 0.45 : 1);
        ctx.fill();
      }

      // Start cap face, only where the ridge actually begins.
      if (segment.index === 0) {
      const capA = polygon[0]!;
      const capB = polygon[polygon.length - 1]!;
      ctx.beginPath();
      ctx.moveTo(capA.x, capA.y);
      ctx.lineTo(capB.x, capB.y);
      ctx.lineTo(capB.x, capB.y + depth);
      ctx.lineTo(capA.x, capA.y + depth);
      ctx.closePath();
      ctx.fillStyle = css(
        segment.heading === "u"
          ? this.palette.ribbonSideFar
          : this.palette.ribbonSideNear,
        dimmed ? 0.45 : 1,
      );
      ctx.fill();
      }

      // Top face.
      this.pathPolygon(ctx, polygon);
      ctx.fillStyle = css(this.palette.ribbonTop, dimmed ? 0.5 : 1);
      ctx.fill();
      if (segment.modifier === "slick") {
        ctx.fillStyle = "rgba(186,230,253,0.5)";
        ctx.fill();
      }
      if (segment.modifier === "lantern") {
        ctx.fillStyle = "rgba(8,6,18,0.45)";
        ctx.fill();
      }
      if (segment.modifier === "fork" && zone === 1) {
        ctx.fillStyle = css(this.palette.accent, 0.28);
        ctx.fill();
      }
      ctx.strokeStyle = css(this.palette.edgeLine, 0.85);
      ctx.lineWidth = 2.2;
      const edgeSteps = Math.max(2, Math.ceil(segment.length / 0.25));
      const nearPoints = polygon.slice(0, edgeSteps + 1);
      const farPoints = polygon.slice(edgeSteps + 1).reverse();
      for (const rawEdge of [nearPoints, farPoints]) {
        // Trim the square extension past each joint so the edge
        // line never overshoots the corner into the air.
        const trim = (segment.width / 2 + 0.24) * this.scale;
        const edge: Array<{ x: number; y: number }> = [];
        let travelled = 0;
        for (let i = 0; i < rawEdge.length; i += 1) {
          const point = rawEdge[i]!;
          if (i > 0) {
            const previous = rawEdge[i - 1]!;
            travelled += Math.hypot(
              point.x - previous.x, point.y - previous.y);
          }
          if (travelled >= trim) edge.push(point);
        }
        let remaining = 0;
        const trimmed: Array<{ x: number; y: number }> = [];
        for (let i = edge.length - 1; i >= 0; i -= 1) {
          const point = edge[i]!;
          if (i < edge.length - 1) {
            const next = edge[i + 1]!;
            remaining += Math.hypot(
              point.x - next.x, point.y - next.y);
          }
          if (remaining >= trim) trimmed.unshift(point);
        }
        const edgeLine = trimmed.length >= 2 ? trimmed : edge;
        ctx.beginPath();
        edgeLine.forEach((point, index) => {
          if (index === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
      }
    }

    this.drawCentreLine(ctx, segment);
    this.drawModifierMarks(ctx, snapshot, segment);
    this.drawSparks(ctx, snapshot, segment);
  }

  // Faint graze bands near both edges: where the points are.
  // No centre line; the centre is safe and poor, so nothing
  // invites the player to follow it.
  private drawCentreLine(
    ctx: CanvasRenderingContext2D,
    segment: Segment,
  ): void {
    const half = segment.width / 2;
    // Translucent amber strip from graze line to edge: the zone
    // that pays, visible at speed.
    for (const side of [-1, 1]) {
      const inner = side * (half - 0.22);
      const outer = side * half;
      const strip = [
        this.project(segmentPoint(segment, 0.16, inner)),
        this.project(segmentPoint(segment, segment.length - 0.16, inner)),
        this.project(segmentPoint(segment, segment.length - 0.16, outer)),
        this.project(segmentPoint(segment, 0.16, outer)),
      ];
      this.pathPolygon(ctx, strip);
      ctx.fillStyle = "rgba(245,158,11,0.16)";
      ctx.fill();
    }
    ctx.strokeStyle = css(this.palette.edgeLine, 0.7);
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 5]);
    for (const lane of [-(half - 0.22), half - 0.22]) {
      const a = this.project(segmentPoint(segment, 0.16, lane));
      const b = this.project(
        segmentPoint(segment, segment.length - 0.16, lane));
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  private mark(
    ctx: CanvasRenderingContext2D,
    segment: Segment,
    along: number,
    lane: number,
  ): { x: number; y: number } {
    return this.project(segmentPoint(segment, along, lane));
  }

  private drawModifierMarks(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
    segment: Segment,
  ): void {
    const time = snapshot.timeSeconds;
    const half = segment.width / 2;
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";

    if (segment.modifier === "tempo") {
      const fast = segment.variant > 1;
      ctx.strokeStyle = fast
        ? css(this.palette.edgeLine, 0.95)
        : css(this.palette.spark, 0.95);
      const count = Math.floor(segment.length / 0.8);
      for (let i = 0; i < count; i += 1) {
        const along = 0.55 + i * 0.8;
        const tip = this.mark(ctx, segment, along + 0.22, 0);
        const left = this.mark(ctx, segment, along - 0.12, -half * 0.55);
        const right = this.mark(ctx, segment, along - 0.12, half * 0.55);
        ctx.beginPath();
        ctx.moveTo(left.x, left.y);
        ctx.lineTo(tip.x, tip.y);
        ctx.lineTo(right.x, right.y);
        ctx.stroke();
      }
    }

    if (segment.modifier === "wind") {
      const side = Math.sign(segment.variant || 1);
      const drift = this.reducedMotion ? 0 : (time * 0.7) % 0.5;
      ctx.strokeStyle = "rgba(224,242,254,0.9)";
      for (let i = 0; i < 3; i += 1) {
        const along = 0.7 + i * (segment.length - 1.2) / 2;
        const fromLane = -side * half * 0.7 + side * drift * 0.4;
        const a = this.mark(ctx, segment, along, fromLane);
        const b = this.mark(ctx, segment, along, side * half * 0.75);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        const head = this.mark(ctx, segment, along - 0.16, side * half * 0.45);
        const head2 = this.mark(ctx, segment, along + 0.16, side * half * 0.45);
        ctx.beginPath();
        ctx.moveTo(head.x, head.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(head2.x, head2.y);
        ctx.stroke();
      }
    }

    if (segment.modifier === "slick") {
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 1.6;
      for (const lane of [-half * 0.45, 0, half * 0.45]) {
        const a = this.mark(ctx, segment, 0.3, lane);
        const b = this.mark(ctx, segment, segment.length - 0.3, lane);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    if (segment.modifier === "narrow") {
      ctx.strokeStyle = css(this.palette.accent, 0.95);
      ctx.lineWidth = 3;
      for (const lane of [-0.36, 0.36]) {
        const a = this.mark(ctx, segment, 0.9, lane);
        const b = this.mark(ctx, segment, segment.length - 0.9, lane);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    if (segment.modifier === "crumbling") {
      ctx.strokeStyle = "rgba(246,239,227,0.85)";
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 5; i += 1) {
        const along = 0.5 + (i / 5) * (segment.length - 1);
        const jitter = ((segment.index * 37 + i * 17) % 10) / 10 - 0.5;
        const a = this.mark(ctx, segment, along, jitter * half);
        const b = this.mark(
          ctx, segment, along + 0.35, -jitter * half * 0.8);
        const c = this.mark(ctx, segment, along + 0.6, jitter * half * 0.4);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.stroke();
      }
      // Chunks already shed behind the ball.
      if (segment.index <= snapshot.segmentIndex) {
        ctx.fillStyle = css(this.palette.ribbonSideNear, 0.8);
        for (let i = 0; i < 4; i += 1) {
          const along = 0.4 + i * 0.8;
          const p = this.mark(ctx, segment, along, -half - 0.12);
          const drop = 10 + ((segment.index + i * 13) % 18);
          ctx.fillRect(p.x - 4, p.y + drop, 8, 5);
        }
      }
    }

    if (segment.modifier === "sliding") {
      ctx.strokeStyle = css(this.palette.spark, 0.9);
      ctx.lineWidth = 2.2;
      const mid = segment.length / 2;
      for (const side of [-1, 1]) {
        const a = this.mark(ctx, segment, mid, side * half * 0.35);
        const b = this.mark(ctx, segment, mid, side * (half + 0.28));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    if (segment.modifier === "portal") {
      this.drawPortalRing(
        ctx, segment, segment.length - 0.6, this.ambientSeconds);
    }
    if (segment.portalExit) {
      this.drawPortalRing(ctx, segment, 0.4, this.ambientSeconds);
    }

    if (segment.modifier === "lantern") {
      ctx.strokeStyle = css(this.palette.edgeLine, 0.95);
      ctx.lineWidth = 2.6;
      for (const lane of [-half, half]) {
        const a = this.mark(ctx, segment, 0, lane);
        const b = this.mark(ctx, segment, segment.length, lane);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  private drawPortalRing(
    ctx: CanvasRenderingContext2D,
    segment: Segment,
    along: number,
    time: number,
  ): void {
    const centre = this.mark(ctx, segment, along, 0);
    const pulse = this.reducedMotion
      ? 1
      : 1 + Math.sin(time * 4) * 0.08;
    const radiusX = this.scale * 0.34 * pulse;
    const radiusY = this.scale * 0.2 * pulse;
    ctx.beginPath();
    ctx.ellipse(centre.x, centre.y - this.scale * 0.22,
      radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.strokeStyle = css(this.palette.spark, 0.95);
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(centre.x, centre.y - this.scale * 0.22,
      radiusX * 0.62, radiusY * 0.62, 0, 0, Math.PI * 2);
    ctx.strokeStyle = css(this.palette.edgeLine, 0.9);
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  private drawSparks(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
    segment: Segment,
  ): void {
    for (const spark of segment.sparks) {
      if (spark.taken) continue;
      const bob = this.reducedMotion
        ? 0
        : Math.sin(this.ambientSeconds * 3.4 + spark.id) * 3;
      const p = this.mark(ctx, segment, spark.along, spark.lane);
      const size = this.scale * 0.17;
      ctx.save();
      ctx.translate(p.x, p.y - this.scale * 0.2 + bob);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = css(this.palette.spark);
      ctx.shadowColor = css(this.palette.spark, 0.8);
      ctx.shadowBlur = 10;
      ctx.fillRect(-size / 2, -size / 2, size, size);
      ctx.restore();
    }
  }

  private drawFinishArch(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
  ): void {
    if (snapshot.mode !== "levels") return;
    const segment = snapshot.track.segments[
      snapshot.track.finishSegmentIndex];
    if (!segment) return;
    const half = segment.width / 2 - 0.04;
    const postHeight = this.scale * 1.05;
    const left = this.mark(ctx, segment, snapshot.track.finishAlong, -half);
    const right = this.mark(ctx, segment, snapshot.track.finishAlong, half);
    ctx.strokeStyle = css(this.palette.ink);
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    for (const post of [left, right]) {
      ctx.beginPath();
      ctx.moveTo(post.x, post.y);
      ctx.lineTo(post.x, post.y - postHeight);
      ctx.stroke();
    }
    // Chequered banner between the post tops.
    const cells = 8;
    for (let i = 0; i < cells; i += 1) {
      const t0 = i / cells;
      const t1 = (i + 1) / cells;
      const x0 = lerp(left.x, right.x, t0);
      const y0 = lerp(left.y, right.y, t0) - postHeight;
      const x1 = lerp(left.x, right.x, t1);
      const y1 = lerp(left.y, right.y, t1) - postHeight;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x1, y1 + 13);
      ctx.lineTo(x0, y0 + 13);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0
        ? css(this.palette.ink)
        : css(this.palette.paper);
      ctx.fill();
    }
  }

  private drawFallFlag(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
  ): void {
    if (snapshot.fallTurnFlag === null || snapshot.fallTurnFlag < 1) return;
    const segment = snapshot.track.segments[snapshot.fallTurnFlag - 1];
    if (!segment) return;
    const base = this.mark(ctx, segment, segment.length, 0);
    const poleTop = base.y - this.scale * 0.85;
    ctx.strokeStyle = css(this.palette.ink);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(base.x, poleTop);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(base.x, poleTop);
    ctx.lineTo(base.x + 26, poleTop + 8);
    ctx.lineTo(base.x, poleTop + 17);
    ctx.closePath();
    ctx.fillStyle = css(this.palette.accent);
    ctx.fill();
  }

  private drawTrail(ctx: CanvasRenderingContext2D): void {
    this.trail.forEach((point, index) => {
      const p = this.project(point);
      const t = index / Math.max(1, this.trail.length);
      ctx.beginPath();
      ctx.arc(p.x, p.y - this.scale * 0.1, 1.8 + t * 3.8, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(251,191,36," + (0.12 + t * 0.42) + ")";
      ctx.fill();
    });
  }

  private drawBall(ctx: CanvasRenderingContext2D, snapshot: GameSnapshot): void {
    const last = this.trail[this.trail.length - 1];
    if (!last || Math.hypot(
      last.u - snapshot.ball.u, last.v - snapshot.ball.v) > 0.09) {
      this.trail.push({ ...snapshot.ball });
      if (this.trail.length > 26) this.trail.shift();
    }

    const ground = this.project(snapshot.ball);
    const ribbonWidth = snapshot.track.segments[
      snapshot.segmentIndex]?.width ?? 1.15;
    const radius = BALL_RADIUS_TILES * this.scale
      * clamp(ribbonWidth - 0.15, 0.67, 1) * 1.32;
    const falling = snapshot.phase === "falling"
      || snapshot.phase === "gameover";
    const drop = falling
      ? snapshot.fallProgress * snapshot.fallProgress * 240
      : 0;
    const shrink = falling ? 1 - snapshot.fallProgress * 0.3 : 1;
    const alpha = falling ? 1 - snapshot.fallProgress * 0.2 : 1;
    const bob = snapshot.phase === "ready" && !this.reducedMotion
      ? Math.sin(this.ambientSeconds * 2.4) * 3
      : 0;

    // Shadow stays on the ribbon while the ball falls away.
    ctx.beginPath();
    ctx.ellipse(ground.x, ground.y + radius * 0.32,
      radius * 0.95 * shrink, radius * 0.36 * shrink, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(20,14,8,${0.32 * alpha})`;
    ctx.fill();

    if (falling) {
      // Ghost ember frozen at the exit point, plus a pulsing ring.
      // It persists under the results sheet so the player can see
      // exactly where the ridge ended for them.
      const pulse = this.reducedMotion
        ? 15
        : 14 + Math.sin(this.ambientSeconds * 5) * 2.5;
      ctx.beginPath();
      ctx.arc(ground.x, ground.y - radius * 0.72, radius * 0.92,
        0, Math.PI * 2);
      ctx.fillStyle = css(this.palette.ball, 0.55);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ground.x, ground.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,251,242,0.95)";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ground.x, ground.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ground.x - 6, ground.y - 6);
      ctx.lineTo(ground.x + 6, ground.y + 6);
      ctx.moveTo(ground.x + 6, ground.y - 6);
      ctx.lineTo(ground.x - 6, ground.y + 6);
      ctx.stroke();
    }
    if (snapshot.grazing && snapshot.phase === "playing") {
      ctx.beginPath();
      ctx.arc(ground.x, ground.y - radius * 0.72, radius * 1.45,
        0, Math.PI * 2);
      ctx.strokeStyle = "rgba(251,191,36,0.85)";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    const centreY = ground.y - radius * 0.72 + drop + bob;
    const lean = snapshot.lean;
    ctx.save();
    ctx.translate(ground.x, centreY);
    ctx.rotate(lean * 0.16);
    ctx.scale(
      (1 + Math.abs(lean) * 0.14) * shrink,
      (1 - Math.abs(lean) * 0.1) * shrink,
    );
    const gradient = ctx.createRadialGradient(
      -radius * 0.35, -radius * 0.4, radius * 0.15,
      0, 0, radius * 1.15);
    gradient.addColorStop(0, css(this.palette.ballHot, alpha));
    gradient.addColorStop(0.55, css(this.palette.ball, alpha));
    gradient.addColorStop(1, css(this.palette.accent, alpha));
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-radius * 0.34, -radius * 0.38, radius * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${0.75 * alpha})`;
    ctx.fill();
    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, dt: number): void {
    this.particles = this.particles.filter((particle) => {
      particle.life += dt;
      if (particle.life >= particle.maxLife) return false;
      particle.at.u += particle.velocity.u * dt;
      particle.at.v += particle.velocity.v * dt;
      const p = this.project(particle.at);
      const t = 1 - particle.life / particle.maxLife;
      ctx.beginPath();
      ctx.arc(p.x, p.y - this.scale * 0.18 - particle.life * 36,
        particle.size * t + 0.6, 0, Math.PI * 2);
      ctx.fillStyle = particle.color;
      ctx.globalAlpha = t;
      ctx.fill();
      ctx.globalAlpha = 1;
      return true;
    });
  }

  private drawFloaters(ctx: CanvasRenderingContext2D, dt: number): void {
    ctx.textAlign = "center";
    ctx.font = "800 17px system-ui, sans-serif";
    this.floaters = this.floaters.filter((floater) => {
      floater.life += dt;
      if (floater.life > 0.9) return false;
      const p = this.project(floater.at);
      ctx.globalAlpha = 1 - floater.life / 0.9;
      ctx.fillStyle = floater.color;
      ctx.fillText(
        floater.text, p.x, p.y - this.scale * 0.55 - floater.life * 42);
      ctx.globalAlpha = 1;
      return true;
    });
  }

  private drawLanternDark(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
  ): void {
    const current = snapshot.track.segments[snapshot.segmentIndex];
    const next = snapshot.track.segments[snapshot.segmentIndex + 1];
    if (current?.modifier !== "lantern" && next?.modifier !== "lantern") {
      return;
    }
    const ball = this.project(snapshot.ball);
    const gradient = ctx.createRadialGradient(
      ball.x, ball.y, this.scale * 1.1,
      ball.x, ball.y, this.scale * 4.6);
    gradient.addColorStop(0, "rgba(8,6,18,0)");
    gradient.addColorStop(1, "rgba(8,6,18,0.72)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
  }
}
