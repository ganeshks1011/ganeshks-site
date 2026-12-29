import {
  BALL_RADIUS_TILES,
  paletteForLevel,
  parseHex,
  type Palette,
} from "../config";
import type { Heading, ModifierId, Segment, TurnTier, Vec } from "../core";
import { clamp, lerp } from "../core";
import type { GameSnapshot } from "../game";
import {
  CRUST_SPOTS,
  advanceRoll,
  distancesBehind,
  framePosition,
  identityRoll,
  projectSurfacePoint,
  segmentPoint,
  slidingOffset,
  supportZones,
  type Quat,
} from "../systems";

// Canvas isometric renderer. It reads a typed snapshot and owns
// only visual state: camera, particles, seam, palette easing,
// ball crust orientation, banking and squash. Swapping this file
// for another renderer touches no game logic.
//
// v2 look: no road markings. Amber edge rails, two-tone rust
// sides with strata, soft drop shadow, calm decade biomes with
// parallax ridge silhouettes, a scorch seam along the travelled
// path, and a ball whose crust actually rolls.

interface Particle {
  at: Vec;
  velocity: Vec;
  lift: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  alpha: number;
  dust: boolean;
}

interface Floater {
  at: Vec;
  text: string;
  life: number;
  color: string;
}

interface Ring {
  at: Vec;
  age: number;
  tier: TurnTier;
}

type Rgb = readonly [number, number, number];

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

// One colour per modifier, matched by the ready legend chips:
// blue must never mean two different surprises.
const GLYPH_COLORS: Record<ModifierId, string> = {
  sparks: "#e8b34b",
  narrow: "#e06a4a",
  slick: "#5b9bd5",
  tempo: "#f0a832",
  crumbling: "#c49a6c",
  wind: "#cfe8f2",
  fork: "#d98a3d",
  sliding: "#2a9d8f",
  portal: "#9a8fe0",
  lantern: "#f2d06b",
};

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
  private rings: Ring[] = [];
  private reducedMotion: boolean;
  private ambientSeconds = 0;
  private roll: Quat = identityRoll();
  private lastBall: Vec | null = null;
  private bank = { x: 0, y: 0 };
  private tilt = 0;
  private squashAge = Infinity;
  private kick = { x: 0, y: 0 };
  private zoom = 1;
  private dustTimer = 0;
  private finishAge = Infinity;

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
    const playWidth = Math.min(width, 520);
    this.baseScale = clamp(
      Math.min(playWidth * 0.15, height * 0.105), 46, 90);
    this.scale = this.baseScale;
    this.cameraReady = false;
  }

  resetCamera(): void {
    this.cameraReady = false;
    this.particles = [];
    this.floaters = [];
    this.rings = [];
    this.roll = identityRoll();
    this.lastBall = null;
    this.bank = { x: 0, y: 0 };
    this.tilt = 0;
    this.squashAge = Infinity;
    this.kick = { x: 0, y: 0 };
    this.zoom = 1;
    this.finishAge = Infinity;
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
        lift: 26 + Math.random() * 30,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        color,
        size: 2 + Math.random() * 3,
        alpha: 1,
        dust: false,
      });
    }
  }

  floatText(at: Vec, text: string, color: string): void {
    this.floaters.push({ at: { ...at }, text, life: 0, color });
  }

  // Turn feedback at the ball: subtle ring, dust, banking lag
  // toward the old heading, tilt and squash. No labels.
  onTurn(tier: TurnTier, at: Vec, headingAfter: Heading): void {
    this.rings.push({ at: { ...at }, age: 0, tier });
    const oldDir = this.headingScreenDir(
      headingAfter === "u" ? "v" : "u");
    if (!this.reducedMotion) {
      const peak = 0.035 * this.scale;
      this.bank = { x: oldDir.x * peak, y: oldDir.y * peak };
      this.tilt = (headingAfter === "u" ? 1 : -1) * 0.22;
      const newDir = this.headingScreenDir(headingAfter);
      const kickPx = tier === "perfect" ? 3.5 : 2.5;
      this.kick = { x: newDir.x * kickPx, y: newDir.y * kickPx };
      if (tier === "perfect") this.zoom = 1.008;
    }
    this.squashAge = 0;
    const dustCount = this.reducedMotion ? 2 : 7;
    for (let i = 0; i < dustCount; i += 1) {
      this.particles.push({
        at: { ...at },
        velocity: {
          u: (Math.random() - 0.5) * 0.9,
          v: (Math.random() - 0.5) * 0.9,
        },
        lift: 6 + Math.random() * 12,
        life: 0,
        maxLife: 0.18 + Math.random() * 0.2,
        color: "#cbb59a",
        size: 3 + Math.random() * 4,
        alpha: 0.32,
        dust: true,
      });
    }
    if (tier === "perfect") this.burst(at, "#f2c14e", 8);
  }

  grazeSparks(at: Vec, side: number): void {
    const count = this.reducedMotion ? 1 : 4;
    for (let i = 0; i < count; i += 1) {
      this.particles.push({
        at: { ...at },
        velocity: {
          u: (Math.random() - 0.5) * 0.7 + side * 0.15,
          v: (Math.random() - 0.5) * 0.7 - side * 0.15,
        },
        lift: 30 + Math.random() * 36,
        life: 0,
        maxLife: 0.3 + Math.random() * 0.25,
        color: "#ffe9a8",
        size: 1.6 + Math.random() * 1.8,
        alpha: 0.95,
        dust: false,
      });
    }
  }

  onFinish(at: Vec): void {
    this.finishAge = 0;
    this.burst(at, "#f2c14e", 26);
    this.burst(at, "#2a9d8f", 14);
  }

  private headingScreenDir(heading: Heading): { x: number; y: number } {
    return heading === "u"
      ? { x: ISO_X, y: -ISO_Y }
      : { x: -ISO_X, y: -ISO_Y };
  }

  private project(point: Vec): { x: number; y: number } {
    return {
      x: this.camera.x + (point.u - point.v) * ISO_X * this.scale,
      y: this.camera.y - (point.u + point.v) * ISO_Y * this.scale,
    };
  }

  private updateCamera(snapshot: GameSnapshot, dt: number): void {
    const desktopReady = snapshot.phase === "ready" && this.width > 900;
    this.zoom += (1 - this.zoom) * (1 - Math.exp(-dt / 0.16));
    this.scale = (desktopReady ? this.baseScale * 0.92
      : snapshot.phase === "ready" ? this.baseScale * 1.06
      : this.baseScale * 0.9) * this.zoom;
    const ballScreen = {
      x: (snapshot.ball.u - snapshot.ball.v) * ISO_X * this.scale,
      y: -(snapshot.ball.u + snapshot.ball.v) * ISO_Y * this.scale,
    };
    const ready = snapshot.phase === "ready";
    const results = snapshot.phase === "gameover"
      || snapshot.phase === "complete" || snapshot.phase === "paused";
    // Ball just below centre travelling toward the top: anchor
    // 57% easing to 55% as levels rise and segments shorten, so
    // the route preview above stays generous.
    const levelT = clamp((snapshot.difficultyLevel - 1) / 99, 0, 1);
    const playAnchorY = lerp(0.57, 0.55, levelT);
    const ballX = desktopReady ? 0.54 : 0.5;
    const ballY = desktopReady ? 0.3
      : ready ? 0.5 : results ? 0.32 : playAnchorY;
    let lookX = 0;
    let lookY = 0;
    if (snapshot.phase === "playing" && !this.reducedMotion) {
      const dir = this.headingScreenDir(snapshot.heading);
      lookX = dir.x * 20;
      lookY = dir.y * 20;
      const segment = snapshot.track.segments[snapshot.segmentIndex];
      if (segment) {
        const corner = this.project(
          segmentPoint(segment, segment.length, 0));
        const ball = this.project(snapshot.ball);
        const dx = corner.x - ball.x;
        const dy = corner.y - ball.y;
        const length = Math.hypot(dx, dy) || 1;
        const pull = Math.min(10, length * 0.12);
        lookX += (dx / length) * pull;
        lookY += (dy / length) * pull;
      }
      const lookLength = Math.hypot(lookX, lookY);
      if (lookLength > 26) {
        lookX *= 26 / lookLength;
        lookY *= 26 / lookLength;
      }
    }
    const target = {
      x: this.width * ballX - ballScreen.x - lookX + this.kick.x,
      y: this.height * ballY - ballScreen.y - lookY + this.kick.y,
    };
    if (!this.cameraReady) {
      this.camera = target;
      this.cameraReady = true;
      return;
    }
    const tau = snapshot.phase === "playing" ? 0.16 : 0.22;
    const t = 1 - Math.exp(-dt / tau);
    this.camera.x = lerp(this.camera.x, target.x, t);
    this.camera.y = lerp(this.camera.y, target.y, t);
  }

  private easePalette(level: number, dt: number): void {
    const target = toRgbPalette(paletteForLevel(level));
    // About a one-second cross-fade at decade boundaries.
    const t = 1 - Math.exp(-dt / 0.34);
    for (const key of Object.keys(target) as Array<keyof Palette>) {
      this.palette[key] = mixColor(this.palette[key], target[key], t);
    }
  }

  draw(snapshot: GameSnapshot, dt: number, ambientSeconds = 0): void {
    this.ambientSeconds = ambientSeconds;
    const frozen = snapshot.phase === "paused";
    const stepDt = frozen ? 0 : dt;
    this.updateCamera(snapshot, Math.max(dt, 0.001));
    this.easePalette(snapshot.difficultyLevel, dt);
    this.bank.x *= Math.exp(-stepDt / 0.055);
    this.bank.y *= Math.exp(-stepDt / 0.055);
    this.tilt *= Math.exp(-stepDt / 0.09);
    this.kick.x *= Math.exp(-stepDt / 0.14);
    this.kick.y *= Math.exp(-stepDt / 0.14);
    this.squashAge += stepDt;
    this.finishAge += stepDt;
    this.advanceBallRoll(snapshot, stepDt);
    const ctx = this.context;
    this.drawBackground(ctx);
    this.drawTrack(ctx, snapshot);
    this.drawSeam(ctx, snapshot);
    this.drawRings(ctx, stepDt);
    this.drawBall(ctx, snapshot, stepDt);
    this.drawParticles(ctx, stepDt);
    this.drawFloaters(ctx, stepDt);
    this.drawLanternDark(ctx, snapshot);
  }

  private advanceBallRoll(snapshot: GameSnapshot, dt: number): void {
    if (this.lastBall && dt > 0
      && (snapshot.phase === "playing" || snapshot.phase === "falling")) {
      const displacement = {
        u: snapshot.ball.u - this.lastBall.u,
        v: snapshot.ball.v - this.lastBall.v,
      };
      const distance = Math.hypot(displacement.u, displacement.v);
      if (distance > 0.0001 && distance < 1) {
        const width = snapshot.track.segments[
          snapshot.segmentIndex]?.width ?? 1.15;
        const radiusTiles = BALL_RADIUS_TILES
          * clamp(width - 0.15, 0.67, 1) * 1.32;
        this.roll = advanceRoll(
          this.roll, displacement, radiusTiles,
          Math.max(snapshot.speed, distance / Math.max(dt, 0.001)));
      }
    }
    this.lastBall = { ...snapshot.ball };
  }

  private drawBackground(ctx: CanvasRenderingContext2D): void {
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, css(this.palette.paperFar));
    gradient.addColorStop(1, css(this.palette.paper));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
    if (this.width > 620) {
      // Soft vignette outside the stage column, no hard seams.
      const side = ctx.createLinearGradient(0, 0, this.width, 0);
      const dark = css(mixColor(
        this.palette.paperFar, this.palette.ink, 0.16), 0.55);
      const clear = css(this.palette.paperFar, 0);
      side.addColorStop(0, dark);
      side.addColorStop(0.32, clear);
      side.addColorStop(0.68, clear);
      side.addColorStop(1, dark);
      ctx.fillStyle = side;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    // Parallax ridge silhouettes: three calm layers drifting at
    // fractions of camera travel. They fill the desktop void and
    // give motion a reference without a dot grid.
    const layers = [
      { horizon: 0.58, amp: 26, color: this.palette.ridgeFar, alpha: 0.1, drift: 0.02, seed: 1.7 },
      { horizon: 0.7, amp: 34, color: this.palette.ridgeFar, alpha: 0.13, drift: 0.05, seed: 4.1 },
      { horizon: 0.84, amp: 42, color: this.palette.ridgeNear, alpha: 0.16, drift: 0.09, seed: 8.3 },
    ];
    for (const layer of layers) {
      const offset = this.camera.x * layer.drift
        + this.camera.y * layer.drift * 0.4;
      ctx.beginPath();
      ctx.moveTo(-4, this.height + 4);
      for (let x = -4; x <= this.width + 8; x += 16) {
        const t = (x + offset) / Math.max(320, this.width * 0.7);
        const y = this.height * layer.horizon
          - Math.abs(Math.sin(t * 2.1 + layer.seed)) * layer.amp
          - Math.sin(t * 5.3 + layer.seed * 2) * layer.amp * 0.28;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(this.width + 4, this.height + 4);
      ctx.closePath();
      ctx.fillStyle = css(layer.color, layer.alpha);
      ctx.fill();
    }
  }

  private zonePolygon(
    segment: Segment,
    zoneIndex: number,
    timeSeconds: number,
    extendEnd = false,
  ): Array<{ x: number; y: number }> {
    const left: Array<{ x: number; y: number }> = [];
    const right: Array<{ x: number; y: number }> = [];
    const steps = Math.max(2, Math.ceil(segment.length / 0.25));
    for (let i = 0; i <= steps; i += 1) {
      const along = (i / steps) * segment.length;
      const zones = supportZones(segment, along, timeSeconds);
      const zone = zones[Math.min(zoneIndex, zones.length - 1)]!;
      const overlap = i === 0 ? -0.035 : i === steps ? 0.035 : 0;
      const extension = (zone[1] - zone[0]) / 2;
      // No square extension past joints: extended rects overfill
      // the corner and flap beyond the union boundary. Corner
      // squares are drawn separately; only the start cap and the
      // final segment extend.
      // Extend backward by half width: fills the previous
      // corner square (union area) so a nearer top covers the
      // far segment surface it overlaps in projection, instead
      // of its rail slashing across that surface.
      const extended = along
        + (i === 0 ? -extension
          : i === steps && extendEnd ? extension : 0);
      left.push(this.project(segmentPoint(segment, extended + overlap, zone[0])));
      right.push(this.project(segmentPoint(segment, extended + overlap, zone[1])));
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
    // Shadows first, then walls, then tops: per-segment shadows
    // or walls painted over neighbouring tops create flaps and
    // notches at corners (reviewer round 2).
    for (let i = to; i >= from; i -= 1) {
      this.drawSegment(ctx, snapshot, segments[i]!, "shadow");
    }
    this.drawUnionWalls(ctx, snapshot, from, to);
    // Tops and their boundary rails interleaved far-to-near, so
    // a far segment's gold boundary never paints across a nearer
    // segment's surface where they overlap in screen space.
    for (let i = to; i >= from; i -= 1) {
      const segment = segments[i]!;
      this.drawSegment(ctx, snapshot, segment, "top");
      if (i < to) {
        const half = segment.width / 2;
        const end = segmentPoint(segment, segment.length, 0);
        const square = [
          { u: end.u - half, v: end.v - half },
          { u: end.u + half, v: end.v - half },
          { u: end.u + half, v: end.v + half },
          { u: end.u - half, v: end.v + half },
        ].map((point) => this.project(point));
        this.pathPolygon(ctx, square);
        ctx.fillStyle = css(mixColor(
          this.palette.ribbonTop, this.palette.ribbonTopFar, 0.22));
        ctx.fill();
      }
      this.drawModifierMarks(ctx, snapshot, segment);
      this.drawStars(ctx, segment);
    }
    // One continuous union-boundary stroke after all tops:
    // per-segment rails left gaps at outer corners and seams
    // across corner squares.
    this.drawRails(ctx, snapshot, from, to);
    // Badges above the rail layer: a rail slicing through a
    // badge reads as a rendering bug.
    for (let i = to; i >= from; i -= 1) {
      this.drawGlyph(ctx, snapshot, segments[i]!);
    }
    this.drawFinishArch(ctx, snapshot);
    this.drawFallFlag(ctx, snapshot);
  }

  // True union boundary chains. Lane sign pattern per segment
  // index is +--+ for chain A (opposite for B); joint points are
  // the inner/outer corners of the union, so gold trim exists
  // only on the outer boundary, never slashing a corner surface.
  private boundaryChains(
    snapshot: GameSnapshot,
    from: number,
    to: number,
  ): Array<Array<{ x: number; y: number }>> {
    const segments = snapshot.track.segments;
    // Chain A is the north-west boundary, B the south-east.
    // Lane sign alternates with heading; at v-to-u joints each
    // chain turns through a corner-square corner point, at
    // u-to-v joints the inner/outer points already coincide.
    const chains: Array<Array<{ x: number; y: number }>> = [[], []];
    for (let chain = 0; chain < 2; chain += 1) {
      const points = chains[chain]!;
      const first = segments[from]!;
      const firstHalf = first.width / 2;
      const firstSign = (first.heading === "u" ? 1 : -1)
        * (chain === 0 ? 1 : -1);
      points.push(this.mark(
        first, from === 0 ? -firstHalf : firstHalf,
        firstSign * firstHalf));
      for (let i = from; i <= to; i += 1) {
        const segment = segments[i]!;
        const half = segment.width / 2;
        const innerSign = segment.heading === "u" ? 1 : -1;
        const sign = innerSign * (chain === 0 ? 1 : -1);
        const slide = segment.modifier === "sliding"
          ? slidingOffset(segment, snapshot.timeSeconds) : 0;
        if (segment.modifier === "narrow") {
          points.push(this.mark(
            segment, segment.length / 2, sign * 0.325));
        }
        let lane = sign * half + slide;
        if (segment.modifier === "fork") {
          const zones = supportZones(
            segment, segment.length, snapshot.timeSeconds);
          lane = sign < 0 ? zones[0]![0] : zones[zones.length - 1]![1];
        }
        const endAlong = i === segments.length - 1
          ? segment.length + half
          : segment.length + (chain === 0 ? -half : half);
        points.push(this.mark(segment, endAlong, lane));
        const next = segments[i + 1];
        if (next && segment.heading === "v") {
          const centre = segmentPoint(segment, segment.length, 0);
          if (chain === 0) {
            points.push(this.project(
              { u: centre.u - half, v: centre.v + half }));
            points.push(this.project(
              { u: centre.u + half, v: centre.v + half }));
          } else {
            points.push(this.project(
              { u: centre.u + half, v: centre.v - half }));
          }
        }
      }
    }
    return chains;
  }

  private drawUnionWalls(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
    from: number,
    to: number,
  ): void {
    // Walls under the south-east boundary chain only, mitred at
    // its joint and corner points, plus the start cap wall.
    const depth = this.scale * 0.34;
    const chain = this.boundaryChains(snapshot, from, to)[1]!;
    for (let i = 0; i + 1 < chain.length; i += 1) {
      this.drawSideFace(
        ctx, [chain[i]!, chain[i + 1]!], depth,
        this.palette.ribbonSideNear, false);
    }
    if (from === 0) {
      const first = snapshot.track.segments[0]!;
      const half = first.width / 2;
      const a = this.mark(first, -half, -half);
      const b = this.mark(first, -half, half);
      this.drawSideFace(ctx, [a, b], depth,
        this.palette.ribbonSideNear, false);
    }
  }

  private drawRails(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
    from: number,
    to: number,
  ): void {
    const chains = this.boundaryChains(snapshot, from, to);
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // Where the track folds, a near arm's edge silhouettes
    // across the far arm's top behind it. Full-gold there
    // reads as a transverse bar across the path, a false tap
    // cue. Dim only the rail portions lying over a farther
    // segment's top surface (screen-space polygon test); the
    // silhouette against background stays full gold.
    const topPolygons = new Map<number,
      Array<Array<{ x: number; y: number }>>>();
    for (let i = from; i <= to; i += 1) {
      const segment = snapshot.track.segments[i]!;
      const zones = supportZones(
        segment, segment.length / 2, snapshot.timeSeconds).length;
      topPolygons.set(i, Array.from({ length: zones },
        (_, zone) => this.zonePolygon(
          segment, zone, snapshot.timeSeconds,
          i === snapshot.track.segments.length - 1)));
    }
    const overFarTop = (point: { x: number; y: number }): boolean => {
      const world = this.unproject(point);
      let owner = Infinity;
      for (let i = from; i <= to; i += 1) {
        const segment = snapshot.track.segments[i]!;
        const frame = framePosition(segment, world);
        const half = segment.width / 2;
        if (frame.along >= -half - 0.05
          && frame.along <= segment.length + half + 0.05
          && Math.abs(frame.lane) <= half + 0.12) {
          owner = Math.min(owner, i);
        }
      }
      for (let i = from; i <= to; i += 1) {
        if (i <= owner) continue;
        for (const polygon of topPolygons.get(i)!) {
          if (pointInPolygon(point, polygon)) return true;
        }
      }
      return false;
    };
    chains.forEach((chain, chainIndex) => {
      ctx.lineWidth = chainIndex === 0 ? 2.4 : 3;
      const baseAlpha = chainIndex === 0 ? 0.45 : 0.95;
      for (let i = 0; i + 1 < chain.length; i += 1) {
        const a = chain[i]!;
        const b = chain[i + 1]!;
        const steps = Math.max(1,
          Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6));
        for (let step = 0; step < steps; step += 1) {
          const t0 = step / steps;
          const t1 = (step + 1) / steps;
          const mid = {
            x: a.x + (b.x - a.x) * (t0 + t1) / 2,
            y: a.y + (b.y - a.y) * (t0 + t1) / 2,
          };
          ctx.strokeStyle = css(this.palette.edgeLine,
            overFarTop(mid) ? 0.22 : baseAlpha);
          ctx.beginPath();
          ctx.moveTo(a.x + (b.x - a.x) * t0, a.y + (b.y - a.y) * t0);
          ctx.lineTo(a.x + (b.x - a.x) * t1, a.y + (b.y - a.y) * t1);
          ctx.stroke();
        }
      }
    });
    const segments = snapshot.track.segments;
    ctx.strokeStyle = css(this.palette.edgeLine, 0.95);
    ctx.lineWidth = 3;
    if (from === 0) {
      ctx.beginPath();
      ctx.moveTo(chains[0]![0]!.x, chains[0]![0]!.y);
      ctx.lineTo(chains[1]![0]!.x, chains[1]![0]!.y);
      ctx.stroke();
    }
    if (to === segments.length - 1) {
      const a = chains[0]![chains[0]!.length - 1]!;
      const b = chains[1]![chains[1]!.length - 1]!;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
    const current = segments[snapshot.segmentIndex];
    if (current && snapshot.phase === "playing"
      && (snapshot.grazing || snapshot.edgeDistance < 0.2)) {
      const side = snapshot.grazeSide;
      let lane = side * current.width / 2;
      if (current.modifier === "sliding") {
        lane += slidingOffset(current, snapshot.timeSeconds);
      }
      // Short heat streak near the ball, offset inside the
      // trim: a full-segment glow hides the true edge.
      const ballAlong = framePosition(current, snapshot.ball).along;
      const heatLane = lane - side * 0.06;
      const a = this.mark(current,
        Math.max(0, ballAlong - 0.85), heatLane);
      const b = this.mark(current,
        Math.min(current.length, ballAlong + 0.3), heatLane);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = "rgba(255,243,196,0.98)";
      ctx.lineWidth = 3;
      ctx.shadowColor = "rgba(242,193,78,0.9)";
      ctx.shadowBlur = 6;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawSegment(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
    segment: Segment,
    phase: "shadow" | "top",
  ): void {
    const time = snapshot.timeSeconds;
    const depth = this.scale * 0.34;
    const zoneCount = supportZones(segment, segment.length / 2, time).length;
    const dimmed = segment.index === snapshot.segmentIndex + 1
      && snapshot.track.segments[snapshot.segmentIndex]?.modifier === "portal";
    for (let zone = 0; zone < zoneCount; zone += 1) {
      const polygon = this.zonePolygon(
        segment, zone, time,
        segment.index === snapshot.track.segments.length - 1);
      if (polygon.every((p) => p.y < -200 || p.y > this.height + 200)) {
        continue;
      }
      if (phase === "shadow") {
      ctx.save();
      ctx.translate(0, depth + 14);
      this.pathPolygon(ctx, polygon);
      ctx.shadowColor = "rgba(24,16,10,0.18)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "rgba(24,16,10,0.16)";
      ctx.fill();
      ctx.restore();
      continue;
      }
      // Flat top colour: overlapping corner extensions of
      // neighbouring segments must not double-draw a dark patch.
      this.pathPolygon(ctx, polygon);
      ctx.fillStyle = css(mixColor(
        this.palette.ribbonTop, this.palette.ribbonTopFar, 0.22),
        dimmed ? 0.5 : 1);
      ctx.fill();
      if (segment.modifier === "slick") {
        ctx.fillStyle = "rgba(186,230,253,0.28)";
        ctx.fill();
      }
      if (segment.modifier === "lantern") {
        ctx.fillStyle = "rgba(8,6,18,0.5)";
        ctx.fill();
      }
      if (segment.modifier === "fork" && zone === 1) {
        ctx.fillStyle = css(this.palette.accent, 0.24);
        ctx.fill();
      }
    }
  }

  private drawSideFace(
    ctx: CanvasRenderingContext2D,
    edge: Array<{ x: number; y: number }>,
    depth: number,
    color: Rgb,
    dimmed: boolean,
  ): void {
    if (edge.length < 2) return;
    ctx.beginPath();
    edge.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    for (let i = edge.length - 1; i >= 0; i -= 1) {
      ctx.lineTo(edge[i]!.x, edge[i]!.y + depth);
    }
    ctx.closePath();
    const gradient = ctx.createLinearGradient(
      0, edge[0]!.y, 0, edge[0]!.y + depth);
    gradient.addColorStop(0, css(color, dimmed ? 0.45 : 1));
    gradient.addColorStop(
      1, css(mixColor(color, [30, 18, 12], 0.38), dimmed ? 0.45 : 1));
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.lineWidth = 1.2;
    for (const fraction of [0.42, 0.72]) {
      ctx.beginPath();
      edge.forEach((point, index) => {
        const y = point.y + depth * fraction;
        if (index === 0) ctx.moveTo(point.x, y);
        else ctx.lineTo(point.x, y);
      });
      ctx.strokeStyle = css(
        mixColor(color, [30, 18, 12], 0.45), dimmed ? 0.3 : 0.4);
      ctx.stroke();
    }
    ctx.beginPath();
    edge.forEach((point, index) => {
      const y = point.y + 2.5;
      if (index === 0) ctx.moveTo(point.x, y);
      else ctx.lineTo(point.x, y);
    });
    ctx.strokeStyle = css(
      mixColor(color, [255, 230, 190], 0.35), dimmed ? 0.3 : 0.6);
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  private unproject(point: { x: number; y: number }): Vec {
    const diff = (point.x - this.camera.x) / (ISO_X * this.scale);
    const sum = -(point.y - this.camera.y) / (ISO_Y * this.scale);
    return { u: (sum + diff) / 2, v: (sum - diff) / 2 };
  }

  private mark(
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
    void snapshot;
    const half = segment.width / 2;
    if (segment.modifier === "slick") {
      // Faint diagonal sheen only; badge carries the meaning.
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      for (let along = 0.3; along < segment.length - 0.4; along += 0.95) {
        const band = [
          this.mark(segment, along, -half + 0.08),
          this.mark(segment, along + 0.3, -half + 0.08),
          this.mark(segment, along + 0.3 + half, half - 0.08),
          this.mark(segment, along + half, half - 0.08),
        ];
        this.pathPolygon(ctx, band);
        ctx.fill();
      }
    }
    if (segment.modifier === "portal") {
      this.drawPortalRing(ctx, segment, segment.length - 0.6);
    }
    if (segment.portalExit) {
      this.drawPortalRing(ctx, segment, 0.4);
    }
  }

  private drawPortalRing(
    ctx: CanvasRenderingContext2D,
    segment: Segment,
    along: number,
  ): void {
    const centre = this.mark(segment, along, 0);
    const pulse = this.reducedMotion
      ? 1
      : 1 + Math.sin(this.ambientSeconds * 4) * 0.08;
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

  private drawStars(
    ctx: CanvasRenderingContext2D,
    segment: Segment,
  ): void {
    for (const star of segment.sparks) {
      if (star.taken) continue;
      const bob = this.reducedMotion
        ? 0
        : Math.sin(this.ambientSeconds * 3.2 + star.id) * 2.5;
      const p = this.mark(segment, star.along, star.lane);
      const lift = this.scale * 0.2;
      // Ground shadow so the star sits in the world.
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 2, this.scale * 0.09,
        this.scale * 0.04, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(20,14,8,0.28)";
      ctx.fill();
      const radius = this.scale * (star.corner ? 0.21 : 0.16);
      ctx.save();
      ctx.translate(p.x, p.y - lift + bob);
      ctx.shadowColor = "rgba(242,193,78,0.85)";
      ctx.shadowBlur = star.corner ? 9 : 6;
      starPath(ctx, radius);
      ctx.fillStyle = star.corner ? "#f7d774" : "#eec25a";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(58,38,12,0.85)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (star.corner) {
        // Ring marks the 4-point corner star.
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(247,215,116,0.8)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      starPath(ctx, radius * 0.45);
      ctx.fillStyle = "rgba(255,251,242,0.95)";
      ctx.fill();
      ctx.restore();
    }
  }

  // Telegraph glyph above the modifier segment entry: shape plus
  // colour, subtle bob, readable before arrival.
  private drawGlyph(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
    segment: Segment,
  ): void {
    if (!segment.modifier) return;
    if (segment.index < snapshot.segmentIndex) return;
    const bob = this.reducedMotion
      ? 0
      : Math.sin(this.ambientSeconds * 2.6 + segment.index) * 2.5;
    const entry = this.mark(segment, Math.max(0.75, segment.length / 2), 0);
    const x = entry.x;
    const y = entry.y - this.scale * 0.3 + bob;
    if (y < -30 || y > this.height + 30) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(38,34,31,0.92)";
    ctx.fill();
    ctx.strokeStyle = "rgba(250,246,238,0.95)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = GLYPH_COLORS[segment.modifier];
    ctx.fillStyle = GLYPH_COLORS[segment.modifier];
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    drawGlyphShape(ctx, segment.modifier);
    ctx.restore();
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
    const left = this.mark(segment, snapshot.track.finishAlong, -half);
    const right = this.mark(segment, snapshot.track.finishAlong, half);
    const ignited = snapshot.phase === "complete";
    ctx.save();
    if (ignited) {
      ctx.shadowColor = "rgba(242,193,78,0.9)";
      ctx.shadowBlur = 16;
    }
    ctx.strokeStyle = ignited
      ? css(this.palette.edgeLine)
      : css(this.palette.ink);
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    for (const post of [left, right]) {
      ctx.beginPath();
      ctx.moveTo(post.x, post.y);
      ctx.lineTo(post.x, post.y - postHeight);
      ctx.stroke();
    }
    ctx.restore();
    // Chequered threshold strip across the ribbon at the arch.
    const stripCells = 6;
    for (let i = 0; i < stripCells; i += 1) {
      const lane0 = -half + (i / stripCells) * half * 2;
      const lane1 = -half + ((i + 1) / stripCells) * half * 2;
      const quad = [
        this.mark(segment, snapshot.track.finishAlong - 0.14, lane0),
        this.mark(segment, snapshot.track.finishAlong + 0.14, lane0),
        this.mark(segment, snapshot.track.finishAlong + 0.14, lane1),
        this.mark(segment, snapshot.track.finishAlong - 0.14, lane1),
      ];
      this.pathPolygon(ctx, quad);
      ctx.fillStyle = i % 2 === 0
        ? css(this.palette.ink, 0.85)
        : css(this.palette.paper, 0.9);
      ctx.fill();
    }
    const cells = 8;
    const sweep = ignited
      ? Math.floor(clamp(this.finishAge / 0.5, 0, 1) * cells)
      : -1;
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
      ctx.fillStyle = i <= sweep
        ? "#f2c14e"
        : i % 2 === 0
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
    const base = this.mark(segment, segment.length, 0);
    this.drawFlag(ctx, base.x, base.y, css(this.palette.accent));
  }

  private drawFlag(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
  ): void {
    const poleTop = y - this.scale * 0.85;
    ctx.strokeStyle = css(this.palette.ink);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, poleTop);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, poleTop);
    ctx.lineTo(x + 26, poleTop + 8);
    ctx.lineTo(x, poleTop + 17);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  // Scorch seam along the travelled contact path: glowing, at
  // most 3px, alpha capped, cooling behind the ball (faster past
  // level 50), flaring at Perfect knots, never ahead of the ball
  // and never over the edge rails' job of telling the truth.
  private drawSeam(ctx: CanvasRenderingContext2D, snapshot: GameSnapshot): void {
    const path = snapshot.path;
    if (path.length < 2 || snapshot.phase === "ready") return;
    const behind = distancesBehind(path);
    const fadeTiles = snapshot.difficultyLevel > 50 ? 7 : 13;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Short pale trail only; a long cooled seam competed with
    // the gold boundary (reviewer round 2).
    let started = false;
    ctx.beginPath();
    started = false;
    for (let i = 0; i < path.length; i += 1) {
      if (behind[i]! > 1.1) { started = false; continue; }
      const point = this.project(path[i]!);
      if (!started) {
        ctx.moveTo(point.x, point.y);
        started = true;
      } else {
        ctx.lineTo(point.x, point.y);
      }
    }
    ctx.strokeStyle = "rgba(255,243,196,0.6)";
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(242,193,78,0.55)";
    ctx.shadowBlur = 5;
    ctx.stroke();
    ctx.shadowBlur = 0;
    for (const knot of snapshot.knots) {
      const p = this.project(knot);
      const ball = this.project(snapshot.ball);
      const distancePx = Math.hypot(p.x - ball.x, p.y - ball.y);
      if (distancePx > fadeTiles * this.scale) continue;
      const alpha = 0.3
        * (1 - distancePx / (fadeTiles * this.scale));
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(242,193,78,${alpha})`;
      ctx.fill();
    }
    ctx.restore();
  }

  private drawRings(ctx: CanvasRenderingContext2D, dt: number): void {
    this.rings = this.rings.filter((ring) => {
      ring.age += dt;
      const duration = ring.tier === "perfect" ? 0.24 : 0.18;
      if (ring.age >= duration) return false;
      const t = ring.age / duration;
      const p = this.project(ring.at);
      const maxRadius = ring.tier === "perfect" ? 44
        : ring.tier === "clean" ? 28 : 18;
      const radius = lerp(12, maxRadius, t);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, radius, radius * 0.55, 0, 0, Math.PI * 2);
      ctx.strokeStyle = ring.tier === "edge"
        ? `rgba(160,140,120,${0.4 * (1 - t)})`
        : `rgba(255,240,196,${0.85 * (1 - t)})`;
      ctx.lineWidth = ring.tier === "perfect" ? 3 : 2;
      ctx.stroke();
      return true;
    });
  }

  private drawBall(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
    dt: number,
  ): void {
    const ground = this.project(snapshot.ball);
    const ribbonWidth = snapshot.track.segments[
      snapshot.segmentIndex]?.width ?? 1.15;
    const radius = BALL_RADIUS_TILES * this.scale
      * clamp(ribbonWidth - 0.15, 0.67, 1) * 1.32;
    const falling = snapshot.phase === "falling"
      || snapshot.phase === "gameover";
    const fallT = snapshot.fallSeconds;
    // Tip for about 80ms, then gravity. Horizontal velocity is
    // retained by the controller; the shadow stays at the exit.
    const drop = falling && fallT > 0.08
      ? 0.5 * 17 * (fallT - 0.08) ** 2 * this.scale
      : 0;
    const shrink = falling ? 1 - snapshot.fallProgress * 0.18 : 1;
    const alpha = falling ? 1 - snapshot.fallProgress * 0.25 : 1;
    const bob = snapshot.phase === "ready" && !this.reducedMotion
      ? Math.sin(this.ambientSeconds * 2.4) * 3
      : 0;

    // Contact dust while rolling.
    if (snapshot.phase === "playing" && dt > 0) {
      this.dustTimer -= dt;
      if (this.dustTimer <= 0) {
        this.dustTimer = 0.16;
        const dir = snapshot.heading === "u"
          ? { u: -0.12, v: 0 } : { u: 0, v: -0.12 };
        this.particles.push({
          at: {
            u: snapshot.ball.u + dir.u,
            v: snapshot.ball.v + dir.v,
          },
          velocity: { u: dir.u * 1.4, v: dir.v * 1.4 },
          lift: 4,
          life: 0,
          maxLife: 0.3,
          color: "#cbb59a",
          size: 3.2,
          alpha: 0.26,
          dust: true,
        });
      }
    }

    // Shadow at the true position (exit point while falling):
    // dark core plus soft outer, offset from the light, tightening
    // just after a turn.
    const shadowGround = falling && snapshot.fallAt
      ? this.project(snapshot.fallAt)
      : ground;
    const squashPulse = this.squashAmount();
    const tighten = 1 - 0.16 * Math.abs(squashPulse);
    const shadowAlpha = falling
      ? 0.38 * (1 - snapshot.fallProgress * 0.75)
      : 0.38;
    ctx.beginPath();
    ctx.ellipse(
      shadowGround.x + radius * 0.2, shadowGround.y + radius * 0.36,
      radius * 1.18 * tighten * shrink,
      radius * 0.44 * tighten * shrink, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(20,14,8,${shadowAlpha * 0.55})`;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(
      shadowGround.x + radius * 0.12, shadowGround.y + radius * 0.32,
      radius * 0.62 * tighten * shrink,
      radius * 0.3 * tighten * shrink, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(20,14,8,${shadowAlpha})`;
    ctx.fill();

    if (falling && snapshot.fallAt) {
      // Amber flag at the exit point, not a red X.
      const exit = this.project(snapshot.fallAt);
      ctx.beginPath();
      ctx.arc(exit.x, exit.y, 13, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,240,196,0.85)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      this.drawFlag(ctx, exit.x, exit.y, "#e8930c");
    }

    const bankScale = snapshot.grazing || falling ? 0 : 1;
    const centreX = ground.x + this.bank.x * bankScale;
    const centreY = ground.y - radius * 0.72 + drop + bob
      + this.bank.y * bankScale;

    // Ready tap ring around the ember.
    if (snapshot.phase === "ready") {
      const phase = this.reducedMotion
        ? 0.35
        : (this.ambientSeconds % 1.6) / 1.6;
      ctx.beginPath();
      ctx.ellipse(centreX, ground.y, radius * (1.25 + phase * 1.1),
        radius * (0.55 + phase * 0.5), 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(232,147,12,${0.55 * (1 - phase)})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Short motion smear behind the ball, replacing the old
    // dotted trail; the seam carries the longer history.
    if (snapshot.phase === "playing") {
      const dir = this.headingScreenDir(snapshot.heading);
      const tailX = centreX - dir.x * radius * 2.1;
      const tailY = centreY - dir.y * radius * 2.1;
      const smear = ctx.createLinearGradient(tailX, tailY, centreX, centreY);
      smear.addColorStop(0, "rgba(242,193,78,0)");
      smear.addColorStop(1, "rgba(242,193,78,0.22)");
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(centreX, centreY);
      ctx.strokeStyle = smear;
      ctx.lineWidth = radius * 0.95;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    // Contact glow, stronger while grazing.
    if (snapshot.phase === "playing") {
      ctx.beginPath();
      ctx.ellipse(ground.x, ground.y + radius * 0.18,
        radius * 1.05, radius * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = snapshot.grazing
        ? "rgba(255,233,168,0.4)"
        : "rgba(242,193,78,0.18)";
      ctx.fill();
    }

    const headingAngle = Math.atan2(
      this.headingScreenDir(snapshot.heading).y,
      this.headingScreenDir(snapshot.heading).x);
    const stretch = snapshot.phase === "playing"
      ? 0.01 + clamp((snapshot.speed - 2.6) / 1.9, 0, 1) * 0.03
      : 0;
    const squashScale = this.reducedMotion ? 0.5 : 1;
    const along = (1 + stretch + squashPulse * squashScale) * shrink;
    const across = (1 / (1 + stretch + squashPulse * squashScale))
      * shrink;
    const coyoteTip = snapshot.coyoteProgress * 0.38
      * (snapshot.fallSide >= 0 ? 1 : -1);
    const fallTip = falling
      ? clamp(fallT / 0.08, 0, 1) * 0.3
        * (snapshot.fallSide >= 0 ? 1 : -1)
      : 0;

    ctx.save();
    ctx.translate(centreX, centreY);
    ctx.rotate(this.tilt * 0.5 + coyoteTip + fallTip);
    ctx.rotate(headingAngle);
    ctx.scale(along, across);
    ctx.rotate(-headingAngle);

    // Sphere body.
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
    ctx.clip();

    // Rolling crust: spots and the molten seam, projected
    // orthographically, far side faded out.
    for (const spot of CRUST_SPOTS) {
      const projected = projectSurfacePoint(this.roll, spot.at);
      if (projected.depth < -0.15) continue;
      const fade = clamp((projected.depth + 0.15) / 0.5, 0, 1);
      const spotRadius = radius * spot.radius
        * (0.55 + 0.45 * Math.max(0, projected.depth));
      ctx.beginPath();
      ctx.ellipse(
        projected.x * radius, projected.y * radius,
        spotRadius * Math.max(0.3, projected.depth + 0.35),
        spotRadius, 0, 0, Math.PI * 2);
      ctx.fillStyle = spot.pale
        ? `rgba(255,244,214,${0.75 * fade * alpha})`
        : `rgba(74,36,12,${0.62 * fade * alpha})`;
      ctx.fill();
    }
    // Terminator crescent opposite the fixed highlight.
    const terminator = ctx.createRadialGradient(
      -radius * 0.42, -radius * 0.48, radius * 0.25,
      0, 0, radius * 1.08);
    terminator.addColorStop(0, "rgba(40,16,4,0)");
    terminator.addColorStop(0.62, "rgba(40,16,4,0)");
    terminator.addColorStop(1, `rgba(40,16,4,${0.42 * alpha})`);
    ctx.fillStyle = terminator;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

    // Fixed highlight: the light does not roll with the ball.
    ctx.beginPath();
    ctx.arc(-radius * 0.34, -radius * 0.38, radius * 0.19,
      0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${0.8 * alpha})`;
    ctx.fill();
    ctx.restore();
  }

  // Volume-preserving squash pulse: 1.08 along the heading at the
  // turn, spring recovery about 140ms, overshoot under 2%.
  private squashAmount(): number {
    if (this.squashAge > 0.45) return 0;
    return 0.08 * Math.exp(-this.squashAge / 0.05)
      * Math.cos(this.squashAge * 45);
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
      ctx.arc(
        p.x,
        p.y - this.scale * 0.16 - particle.life * particle.lift,
        particle.size * (particle.dust ? 1.6 - t * 0.6 : t) + 0.6,
        0, Math.PI * 2);
      ctx.fillStyle = particle.color;
      ctx.globalAlpha = particle.alpha * t;
      ctx.fill();
      ctx.globalAlpha = 1;
      return true;
    });
  }

  private drawFloaters(ctx: CanvasRenderingContext2D, dt: number): void {
    ctx.textAlign = "center";
    ctx.font = "800 16px system-ui, sans-serif";
    this.floaters = this.floaters.filter((floater) => {
      floater.life += dt;
      if (floater.life > 0.85) return false;
      const p = this.project(floater.at);
      ctx.globalAlpha = 1 - floater.life / 0.85;
      ctx.fillStyle = floater.color;
      ctx.fillText(
        floater.text, p.x, p.y - this.scale * 0.55 - floater.life * 38);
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

function pointInPolygon(
  point: { x: number; y: number },
  polygon: Array<{ x: number; y: number }>,
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i]!;
    const b = polygon[j]!;
    if ((a.y > point.y) !== (b.y > point.y)
      && point.x < (b.x - a.x) * (point.y - a.y) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

function starPath(ctx: CanvasRenderingContext2D, radius: number): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? radius : radius * 0.46;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawGlyphShape(
  ctx: CanvasRenderingContext2D,
  modifier: ModifierId,
): void {
  const s = 9;
  switch (modifier) {
    case "sparks":
      starPath(ctx, s);
      ctx.fill();
      break;
    case "narrow":
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.7);
      ctx.lineTo(-s * 0.25, 0);
      ctx.lineTo(-s, s * 0.7);
      ctx.moveTo(s, -s * 0.7);
      ctx.lineTo(s * 0.25, 0);
      ctx.lineTo(s, s * 0.7);
      ctx.stroke();
      break;
    case "slick":
      ctx.beginPath();
      for (const y of [-4, 1, 6]) {
        ctx.moveTo(-s, y);
        ctx.quadraticCurveTo(0, y - 4, s, y);
      }
      ctx.stroke();
      break;
    case "tempo":
      ctx.beginPath();
      for (const x of [-5, 2]) {
        ctx.moveTo(x, -s * 0.8);
        ctx.lineTo(x + 6, 0);
        ctx.lineTo(x, s * 0.8);
      }
      ctx.stroke();
      break;
    case "crumbling":
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.6);
      ctx.lineTo(-2, -1);
      ctx.lineTo(-5, s * 0.7);
      ctx.moveTo(-2, -1);
      ctx.lineTo(4, 2);
      ctx.lineTo(2, s * 0.8);
      ctx.moveTo(4, 2);
      ctx.lineTo(s, -s * 0.4);
      ctx.stroke();
      break;
    case "wind":
      ctx.beginPath();
      for (const y of [-5, 0, 5]) {
        ctx.moveTo(-s, y);
        ctx.lineTo(s * 0.5, y);
        ctx.lineTo(s * 0.5, y - 3);
      }
      ctx.stroke();
      break;
    case "fork":
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.lineTo(0, 0);
      ctx.lineTo(-s * 0.8, -s * 0.8);
      ctx.moveTo(0, 0);
      ctx.lineTo(s * 0.8, -s * 0.8);
      ctx.stroke();
      break;
    case "sliding":
      ctx.beginPath();
      ctx.moveTo(-s, 0);
      ctx.lineTo(s, 0);
      ctx.moveTo(-s, 0);
      ctx.lineTo(-s + 5, -4);
      ctx.moveTo(-s, 0);
      ctx.lineTo(-s + 5, 4);
      ctx.moveTo(s, 0);
      ctx.lineTo(s - 5, -4);
      ctx.moveTo(s, 0);
      ctx.lineTo(s - 5, 4);
      ctx.stroke();
      break;
    case "portal":
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.85, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case "lantern":
      ctx.beginPath();
      ctx.arc(0, 1, s * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(0, -s * 0.55);
      ctx.stroke();
      break;
  }
}
