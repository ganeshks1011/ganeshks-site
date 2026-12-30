import {
  DISTANCE_THEMES,
  paletteForLevel,
  parseHex,
  type Palette,
} from "../config";
import type { Heading, ModifierId, Segment, TurnTier, Vec } from "../core";
import { clamp, lerp } from "../core";
import type { GameSnapshot } from "../game";
import {
  createSpring,
  distancesBehind,
  framePosition,
  kickSpring,
  leanTargetForHeading,
  segmentPoint,
  slidingOffset,
  stepSpring,
  supportZones,
  wheelAngleDelta,
  type Spring,
} from "../systems";
import type { MascotState } from "../ui/mascot";
import riderRideUrl from "../assets/rider-ride.webp";

// Canvas isometric renderer. It reads a typed snapshot and owns
// only visual state: camera, particles, tyre track, palette
// easing, and the rider's presentation physics. Swapping this
// file for another renderer touches no game logic.
//
// v3 look (Ganesh pivot): realistic plush Cookie riding a teal
// scooter instead of a rolling ball. Sprite poses are generated
// from the Cookie reference and cut out to transparent WebP;
// the ride pose loads with the game, sad/celebrate poses and
// Matter.js (fall tumble only) lazy-load after first paint.
// Suspension, lean and wheel spin are spring integrators in
// systems/rider.ts. See plan/FRAMEWORK.md for the framework
// decision and bundle cost. Amber edge rails, strata sides,
// soft drop shadow, coloured decade skies with parallax ridges,
// a faint tyre track along the travelled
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
  scale: number;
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

type RiderPose = "ride" | "sad" | "celebrate";

// Pose sprite geometry, measured on the cutouts: wheel hub
// positions as fractions of sprite size, and the rotation that
// aligns the scooter's wheel axis with the isometric heading
// (up-right, -30 degrees) before mirroring for heading v.
const RIDER_POSES: Record<RiderPose, {
  aspect: number;
  alignRadians: number;
  frontHub: readonly [number, number];
  rearHub: readonly [number, number];
  anchorX: number;
  anchorY: number;
}> = {
  ride: {
    // Rear view: back to camera, facing travel, scarf trailing.
    // Mirrored for heading v; small lean toward heading.
    aspect: 560 / 384, alignRadians: 0.05,
    frontHub: [0.915, 0.72], rearHub: [0.28, 0.965],
    anchorX: 0.598, anchorY: 0.98,
  },
  sad: {
    aspect: 467 / 384, alignRadians: -0.2,
    frontHub: [0.867, 0.862], rearHub: [0.124, 0.813],
    anchorX: 0.5, anchorY: 0.92,
  },
  celebrate: {
    aspect: 488 / 384, alignRadians: -0.2,
    frontHub: [0.904, 0.879], rearHub: [0.146, 0.847],
    anchorX: 0.52, anchorY: 0.92,
  },
};

interface FallBody {
  x: number;
  y: number;
  angle: number;
  step: (dtSeconds: number) => void;
}

export class CanvasRenderer {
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
  private lastBall: Vec | null = null;
  private bank = { x: 0, y: 0 };
  private lean: Spring = createSpring(0);
  private suspension: Spring = createSpring(0);
  private squash: Spring = createSpring(0);
  private wheelAngle = 0;
  private riderState: MascotState = "encourage";
  private pose: RiderPose = "ride";
  private poseBlend = 1;
  private previousPose: RiderPose = "ride";
  private starPoseUntil = 0;
  private sprites = new Map<RiderPose, HTMLImageElement>();
  private fallBody: FallBody | null = null;
  private fallFallback: {
    x: number; y: number; vx: number; vy: number;
    angle: number; spin: number;
  } | null = null;
  private fallStarted = false;
  private matterLoading = false;
  private bubbleAnchor = { x: 0, y: 0 };
  private flagScreen: { x: number; y: number } | null = null;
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
    const ride = new Image();
    ride.src = riderRideUrl;
    this.sprites.set("ride", ride);
    this.resize();
    this.lazyLoadExtras();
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
    const playWidth = Math.min(width, width > 900 ? 760 : 520);
    this.baseScale = clamp(
      Math.min(playWidth * 0.15, height * (width > 900 ? 0.14 : 0.105)),
      46, width > 900 ? 118 : 90);
    this.scale = this.baseScale;
    this.cameraReady = false;
  }

  resetCamera(): void {
    this.cameraReady = false;
    this.particles = [];
    this.floaters = [];
    this.rings = [];
    this.lastBall = null;
    this.bank = { x: 0, y: 0 };
    this.lean = createSpring(0);
    this.suspension = createSpring(0);
    this.squash = createSpring(0);
    this.wheelAngle = 0;
    this.pose = "ride";
    this.riderState = "encourage";
    this.starPoseUntil = 0;
    this.previousPose = "ride";
    this.poseBlend = 1;
    this.fallBody = null;
    this.fallStarted = false;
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

  floatText(at: Vec, text: string, color: string,
    scale = 1): void {
    const family = text.split(" ")[0];
    this.floaters = this.floaters.filter(
      (floater) => floater.text.split(" ")[0] !== family);
    this.floaters.push({ at: { ...at }, text, life: 0, color, scale });
  }

  // Turn feedback at the rider: subtle ring, dust, banking lag
  // toward the old heading, lean and suspension springs. No labels.
  onTurn(tier: TurnTier, at: Vec, headingAfter: Heading,
    speed = 0): void {
    this.rings.push({ at: { ...at }, age: 0, tier });
    const oldDir = this.headingScreenDir(
      headingAfter === "u" ? "v" : "u");
    if (!this.reducedMotion) {
      const peak = 0.035 * this.scale;
      this.bank = { x: oldDir.x * peak, y: oldDir.y * peak };
      // vs3: kick hard enough that the fallback bank reads at
      // 390px, matching the 3D turn-sprite bank.
      this.lean = kickSpring(
        this.lean, leanTargetForHeading(headingAfter) * 16);
      this.suspension = kickSpring(this.suspension, 2.6);
      this.squash = kickSpring(this.squash, 1.4);
      const newDir = this.headingScreenDir(headingAfter);
      const kickPx = tier === "perfect" ? 3.5 : 2.5;
      this.kick = { x: newDir.x * kickPx, y: newDir.y * kickPx };
      if (tier === "perfect") this.zoom = 1.008;
    }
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

  setRiderState(state: MascotState): void {
    this.riderState = state;
  }

  debugPose(): { pose: RiderPose; texturePose: RiderPose | null } {
    return {
      pose: this.pose,
      texturePose: this.sprites.has(this.pose) ? this.pose : null,
    };
  }

  onStar(): void {
    this.starPoseUntil = this.ambientSeconds + 0.7;
    if (!this.reducedMotion) {
      this.suspension = kickSpring(this.suspension, -3.2);
    }
  }

  riderBubbleAnchor(): { x: number; y: number } {
    return this.bubbleAnchor;
  }

  // Sad/celebrate poses and Matter.js are not needed for first
  // paint: load them once the ready screen is up.
  private lazyLoadExtras(): void {
    const load = (): void => {
      void import("../assets/rider-sad.webp").then((module) => {
        const image = new Image();
        image.src = module.default;
        this.sprites.set("sad", image);
      }).catch(() => undefined);
      void import("../assets/rider-celebrate.webp").then((module) => {
        const image = new Image();
        image.src = module.default;
        this.sprites.set("celebrate", image);
      }).catch(() => undefined);
      void this.loadMatter();
    };
    const idleWindow = window as Window & {
      requestIdleCallback?: (
        callback: () => void, options?: { timeout: number },
      ) => void;
    };
    if (idleWindow.requestIdleCallback) {
      idleWindow.requestIdleCallback(load, { timeout: 2500 });
    } else {
      window.setTimeout(load, 600);
    }
  }

  private matterFactory: ((
    x: number, y: number, vx: number, vy: number,
    angularVelocity: number,
  ) => FallBody) | null = null;

  private async loadMatter(): Promise<void> {
    if (this.matterLoading || this.matterFactory) return;
    this.matterLoading = true;
    try {
      const Matter = (await import("matter-js")).default;
      this.matterFactory = (x, y, vx, vy, angularVelocity) => {
        const engine = Matter.Engine.create();
        engine.gravity.y = 1.6;
        const body = Matter.Bodies.rectangle(x, y, 64, 84, {
          frictionAir: 0.012,
        });
        Matter.Body.setVelocity(body, { x: vx / 60, y: vy / 60 });
        Matter.Body.setAngularVelocity(body, angularVelocity / 60);
        Matter.Composite.add(engine.world, body);
        return {
          get x() { return body.position.x; },
          get y() { return body.position.y; },
          get angle() { return body.angle; },
          step: (dtSeconds: number) => {
            Matter.Engine.update(
              engine, Math.min(dtSeconds, 1 / 30) * 1000);
          },
        };
      };
    } catch {
      // Fall falls back to the spring integrator below; the game
      // must never break because a lazy chunk failed.
      this.matterFactory = null;
    } finally {
      this.matterLoading = false;
    }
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

  private easePalette(
    level: number, dt: number, distanceMetres = 0,
  ): void {
    const target = toRgbPalette(paletteForLevel(level));
    // Distance theme parity: edge rails turn blue at 50m.
    const band = Math.floor(distanceMetres / 50);
    const theme = DISTANCE_THEMES[
      ((band % DISTANCE_THEMES.length)
        + DISTANCE_THEMES.length) % DISTANCE_THEMES.length]!;
    target.edgeLine = parseHex(theme.curbTop);
    target.ribbonSideNear = parseHex(theme.slabSide);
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
    this.easePalette(
      snapshot.difficultyLevel, dt, snapshot.distanceMetres);
    this.bank.x *= Math.exp(-stepDt / 0.055);
    this.bank.y *= Math.exp(-stepDt / 0.055);
    this.kick.x *= Math.exp(-stepDt / 0.14);
    this.kick.y *= Math.exp(-stepDt / 0.14);
    this.finishAge += stepDt;
    if (!this.reducedMotion && stepDt > 0) {
      this.lean = stepSpring(this.lean, 0, 52, 9.5, stepDt);
      this.suspension = stepSpring(
        this.suspension, 0, 110, 10, stepDt);
      this.squash = stepSpring(this.squash, 0, 130, 11, stepDt);
    }
    this.advanceRider(snapshot, stepDt);
    const ctx = this.context;
    this.drawBackground(ctx);
    this.drawTrack(ctx, snapshot);
    this.drawSeam(ctx, snapshot);
    this.drawRings(ctx, stepDt);
    this.drawRider(ctx, snapshot, stepDt);
    // Flag above the rider: pole/triangle/ring must never be
    // hidden behind the bear on the death screen (reviewer P0).
    this.drawFallFlag(ctx, snapshot);
    this.drawParticles(ctx, stepDt);
    // Floaters age on real time even while paused (vs3).
    this.drawFloaters(ctx, Math.min(dt, 0.05));
    this.drawLanternDark(ctx, snapshot);
  }

  private advanceRider(snapshot: GameSnapshot, dt: number): void {
    if (this.lastBall && dt > 0 && snapshot.phase === "playing") {
      const displacement = {
        u: snapshot.ball.u - this.lastBall.u,
        v: snapshot.ball.v - this.lastBall.v,
      };
      const distance = Math.hypot(displacement.u, displacement.v);
      if (distance > 0.0001 && distance < 1) {
        this.wheelAngle += wheelAngleDelta(
          snapshot.heading, distance, 0.13);
      }
    }
    this.lastBall = { ...snapshot.ball };
    // Pose selection with a short crossfade, never a pop.
    const wanted: RiderPose = snapshot.phase === "gameover"
      || snapshot.phase === "falling"
      ? "sad"
      : this.riderState === "celebrate"
        || this.ambientSeconds < this.starPoseUntil
        ? "celebrate"
        : "ride";
    if (wanted !== this.pose && this.sprites.has(wanted)) {
      this.previousPose = this.pose;
      this.pose = wanted;
      this.poseBlend = 0;
    }
    if (this.poseBlend < 1 && dt > 0) {
      this.poseBlend = Math.min(1, this.poseBlend + dt / 0.16);
    }
  }
  private drawBackground(ctx: CanvasRenderingContext2D): void {
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, css(this.palette.paperFar));
    gradient.addColorStop(0.55, css(mixColor(
      this.palette.paperFar, this.palette.paper, 0.55)));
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
      { horizon: 0.5, amp: 30, color: this.palette.ridgeFar, alpha: 0.32, drift: 0.02, seed: 1.7 },
      { horizon: 0.64, amp: 38, color: this.palette.ridgeFar, alpha: 0.42, drift: 0.05, seed: 4.1 },
      { horizon: 0.8, amp: 46, color: this.palette.ridgeNear, alpha: 0.5, drift: 0.09, seed: 8.3 },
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
      this.drawStars(ctx, snapshot, segment);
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
      ctx.lineWidth = chainIndex === 0 ? 1.4 : 1.8;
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
      ctx.translate(0, depth + 4);
      this.pathPolygon(ctx, polygon);
      ctx.shadowColor = "rgba(24,16,10,0.1)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "rgba(24,16,10,0.07)";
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
    if (segment.modifier === "wind") {
      // vs4: diagonal gust streaks toward the push side,
      // never transverse crosswalk bars.
      const push = Math.sign(segment.variant || 1);
      ctx.strokeStyle = "rgba(234,246,251,0.65)";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      for (let i = 0; i < 5; i += 1) {
        const along = segment.length * (0.16 + i * 0.17);
        const lane = -push * segment.width * 0.28
          + push * i * segment.width * 0.11;
        const a = this.mark(segment, along - 0.22,
          lane - push * 0.14);
        const b = this.mark(segment, along + 0.22,
          lane + push * 0.14);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    if (segment.modifier === "lantern") {
      const quad = [
        this.mark(segment, 0.3, -half + 0.04),
        this.mark(segment, segment.length - 0.3, -half + 0.04),
        this.mark(segment, segment.length - 0.3, half - 0.04),
        this.mark(segment, 0.3, half - 0.04),
      ];
      this.pathPolygon(ctx, quad);
      ctx.fillStyle = "rgba(8,6,18,0.45)";
      ctx.fill();
      ctx.strokeStyle = "rgba(242,193,78,0.9)";
      ctx.lineWidth = 2.4;
      for (const lane of [-half + 0.05, half - 0.05]) {
        const a = this.mark(segment, 0.3, lane);
        const b = this.mark(segment, segment.length - 0.3, lane);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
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
    snapshot: GameSnapshot,
    segment: Segment,
  ): void {
    // vs2: gems only on the next few corners, shrinking with
    // distance, so distant zigzags do not pile gold diamonds
    // on the judged corners (reviewer P1).
    const ahead = segment.index - snapshot.segmentIndex;
    if (ahead > 4) return;
    const gemScale = ahead <= 1 ? 1 : ahead === 2 ? 0.8
      : ahead === 3 ? 0.6 : 0.45;
    for (const star of segment.sparks) {
      if (star.taken) continue;
      const bob = this.reducedMotion
        ? 0
        : Math.sin(this.ambientSeconds * 3.2 + star.id) * 2.5;
      const p = this.mark(segment, star.along, star.lane);
      if (p.y < 96) continue;
      const lift = this.scale * 0.2;
      // Ground shadow so the star sits in the world.
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 2, this.scale * 0.09,
        this.scale * 0.04, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(20,14,8,0.28)";
      ctx.fill();
      const radius = this.scale * (star.corner ? 0.13 : 0.1)
        * gemScale;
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
    const ahead = segment.index - snapshot.segmentIndex;
    if (ahead < 0 || ahead > 3) return;
    const bob = this.reducedMotion
      ? 0
      : Math.sin(this.ambientSeconds * 2.6 + segment.index) * 2;
    // vs4 P0 parity: outside the outer curb (lane-), capped
    // 22px disc, fading out before it reaches the hero.
    const lane = -(segment.width / 2 + 0.26);
    const at = segmentPoint(segment, 0.65, lane);
    const ballDist = Math.hypot(
      at.u - snapshot.ball.u, at.v - snapshot.ball.v);
    const fade = clamp((ballDist - 0.55) / 0.8, 0, 1);
    if (fade <= 0.02) return;
    const entry = this.mark(segment, 0.65, lane);
    const x = entry.x;
    const y = entry.y - this.scale * 0.22 + bob;
    if (y < 104 || y > this.height + 30) return;
    ctx.save();
    ctx.globalAlpha = 0.92 * fade;
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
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
    // Own death: one flag planted on the missed corner centre,
    // never floating at the raw exit point past the ribbon tip.
    if ((snapshot.phase === "falling"
      || snapshot.phase === "gameover") && snapshot.fallAt) {
      const segment = snapshot.track.segments[snapshot.segmentIndex];
      let base = this.project(snapshot.fallAt);
      if (segment) {
        const frame = framePosition(segment, snapshot.fallAt);
        if (frame.along > segment.length - segment.width / 2) {
          base = this.mark(segment, segment.length, 0);
        }
      }
      ctx.beginPath();
      ctx.arc(base.x, base.y, 11, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,240,196,0.9)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      this.flagScreen = { x: base.x, y: base.y };
      this.drawFlag(ctx, base.x, base.y, css(this.palette.accent));
      return;
    }
    // Challenge links: flag where the challenger fell.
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
    const poleTop = y - this.scale * 1.1;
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

  // Tyre track along the travelled path: short, faint, ends
  // behind the scooter, and fades out completely once the
  // rider falls. In v2 it stayed drawn to the stopped ball and
  // read as a ruler tethering it to the fall flag (Ganesh
  // screenshot, 2026-12-28).
  private drawSeam(ctx: CanvasRenderingContext2D, snapshot: GameSnapshot): void {
    const path = snapshot.path;
    if (path.length < 2 || snapshot.phase === "ready"
      || snapshot.phase === "gameover") return;
    const seamAlpha = snapshot.phase === "falling"
      ? Math.max(0, 1 - snapshot.fallSeconds / 0.3)
      : 1;
    if (seamAlpha <= 0) return;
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
      if (behind[i]! > 0.85 || behind[i]! < 0.22) { started = false; continue; }
      const point = this.project(path[i]!);
      if (!started) {
        ctx.moveTo(point.x, point.y);
        started = true;
      } else {
        ctx.lineTo(point.x, point.y);
      }
    }
    ctx.strokeStyle = `rgba(18,12,8,${0.34 * seamAlpha})`;
    ctx.lineWidth = 3;
    ctx.shadowColor = `rgba(0,0,0,${0.25 * seamAlpha})`;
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

  private drawRider(
    ctx: CanvasRenderingContext2D,
    snapshot: GameSnapshot,
    dt: number,
  ): void {
    const ground = this.project(snapshot.ball);
    const ribbonWidth = snapshot.track.segments[
      snapshot.segmentIndex]?.width ?? 1.15;
    const widthFactor = clamp(ribbonWidth - 0.1, 0.72, 1.05);
    // Sprite width in px: the scooter spans about 1.55 tiles
    // along the heading, scaled down on narrow ribbon so the
    // edges stay judgeable.
    const spriteWidth = this.scale * 0.83 * widthFactor
      * (snapshot.phase === "complete" ? 1.3 : 1);
    const falling = snapshot.phase === "falling"
      || snapshot.phase === "gameover";

    // Contact dust while riding.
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

    // Shadow under the scooter at the true position. While
    // falling it stays at the exit point and fades as the rider
    // drops away, so the exit stays legible.
    const shadowGround = falling && snapshot.fallAt
      ? this.project(snapshot.fallAt)
      : ground;
    const shadowAlpha = falling
      ? 0.34 * Math.max(0, 1 - snapshot.fallSeconds / 0.55)
      : 0.34;
    if (shadowAlpha > 0.01) {
      const dir = this.headingScreenDir(snapshot.heading);
      ctx.fillStyle = `rgba(20,14,8,${shadowAlpha})`;
      for (const along of [-0.3, 0.3]) {
        ctx.beginPath();
        ctx.ellipse(
          shadowGround.x + dir.x * spriteWidth * along,
          shadowGround.y + dir.y * spriteWidth * along
            + spriteWidth * 0.05,
          spriteWidth * 0.17, spriteWidth * 0.07,
          snapshot.heading === "u" ? -0.5 : 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!falling) {
        ctx.beginPath();
        ctx.arc(ground.x, ground.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,240,196,0.95)";
        ctx.fill();
        ctx.strokeStyle = "rgba(42,33,24,0.8)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // Single fall flag, planted by drawFallFlag on the missed
    // corner. A second flag at the raw exit point floated in
    // the void past the ribbon tip (reviewer P0).

    // Ready tap ring under the scooter.
    if (snapshot.phase === "ready") {
      const phase = this.reducedMotion
        ? 0.35
        : (this.ambientSeconds % 1.6) / 1.6;
      ctx.beginPath();
      ctx.ellipse(ground.x, ground.y + 4,
        spriteWidth * (0.34 + phase * 0.22),
        spriteWidth * (0.13 + phase * 0.09), 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(232,147,12,${0.55 * (1 - phase)})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Rider centre: physics position is the contact patch.
    // Falling is a Matter.js rigid body seeded at the exit with
    // the heading velocity plus an outward push, so the rider
    // clearly leaves the ribbon into the void and tumbles; if
    // Matter has not lazy-loaded yet, a spring/gravity fallback
    // with the same trajectory shape is used.
    let centreX = ground.x + this.bank.x;
    let centreY = ground.y + this.bank.y;
    let fallAngle = 0;
    let fallAlpha = 1;
    if (falling && snapshot.fallAt) {
      const exit = this.project(snapshot.fallAt);
      if (!this.fallStarted) {
        this.fallStarted = true;
        const dir = this.headingScreenDir(snapshot.heading);
        const outward = snapshot.heading === "u"
          ? { x: ISO_Y * snapshot.fallSide, y: ISO_X * snapshot.fallSide }
          : { x: ISO_Y * snapshot.fallSide, y: -ISO_X * snapshot.fallSide };
        const vx = dir.x * this.scale * 1.9 + outward.x * 62;
        const vy = dir.y * this.scale * 1.9 + outward.y * 62 - 18;
        const spin = (snapshot.heading === "u" ? 1 : -1) * 2.4;
        this.fallBody = this.matterFactory
          ? this.matterFactory(exit.x, exit.y, vx, vy, spin)
          : null;
        this.fallFallback = {
          x: exit.x, y: exit.y, vx, vy, angle: 0, spin,
        };
      }
      if (this.fallBody) {
        // vs2: integrate only during the falling phase.
        // fallSeconds freezes in gameover, so the old
        // "< 0.9" test kept the hero flying off screen.
        if (dt > 0 && snapshot.phase === "falling") {
          this.fallBody.step(dt);
        }
        centreX = this.fallBody.x;
        centreY = this.fallBody.y;
        fallAngle = clamp(this.fallBody.angle, -0.9, 0.9);
      } else if (this.fallFallback) {
        const body = this.fallFallback;
        if (dt > 0 && snapshot.phase === "falling") {
          body.vy += 1500 * dt;
          body.x += body.vx * dt;
          body.y += body.vy * dt;
          body.angle += body.spin * dt;
        }
        centreX = body.x;
        centreY = body.y;
        fallAngle = clamp(body.angle, -0.9, 0.9);
      }
      // Settle: after the drop the sad rider rests in the void
      // below the edge instead of falling forever.
      const maxDrop = spriteWidth * 1.1;
      if (centreY > exit.y + maxDrop) centreY = exit.y + maxDrop;
      const maxDrift = spriteWidth * 0.9;
      centreX = clamp(
        centreX, exit.x - maxDrift, exit.x + maxDrift);
      fallAlpha = snapshot.phase === "gameover" ? 0.96 : 1;
    } else {
      this.fallStarted = false;
      this.fallBody = null;
      this.fallFallback = null;
    }

    const bob = this.reducedMotion ? 0
      : snapshot.phase === "ready"
        ? Math.sin(this.ambientSeconds * 2.2) * 2.5
        : snapshot.phase === "playing"
          ? Math.sin(this.ambientSeconds * 9) * 1.1
            + this.suspension.value * 3
          : 0;
    const leanAngle = this.reducedMotion ? 0
      : clamp(this.lean.value, -0.55, 0.55);
    const squashScale = this.reducedMotion ? 1
      : 1 + clamp(this.squash.value, -0.5, 0.5) * 0.03;
    const mirror = snapshot.heading === "v" ? -1 : 1;

    const drawPose = (pose: RiderPose, alpha: number): void => {
      const image = this.sprites.get(pose);
      if (!image || !image.complete || image.naturalWidth === 0) {
        return;
      }
      const meta = RIDER_POSES[pose];
      const width = spriteWidth * (pose === "ride" ? 0.78 : 1);
      const height = width * meta.aspect;
      ctx.save();
      ctx.globalAlpha = alpha * fallAlpha;
      ctx.translate(centreX, centreY + bob);
      ctx.rotate(fallAngle + leanAngle);
      ctx.scale(mirror * squashScale, 2 - squashScale);
      ctx.rotate(meta.alignRadians);
      ctx.drawImage(
        image,
        -meta.anchorX * width,
        -meta.anchorY * height,
        width,
        height,
      );
      // Wheel spin cue: rotating spokes over both hubs, angle
      // matched to ground speed with the correct sign per
      // heading (systems/rider.ts, unit-tested).
      if (snapshot.phase === "playing" && !this.reducedMotion) {
        for (const hub of [meta.frontHub, meta.rearHub]) {
          const hx = (hub[0] - meta.anchorX) * width;
          const hy = (hub[1] - meta.anchorY) * height;
          const wheelRadius = width * 0.085;
          ctx.save();
          ctx.translate(hx, hy);
          ctx.rotate(this.wheelAngle * mirror);
          ctx.strokeStyle = "rgba(240,240,235,0.5)";
          ctx.lineWidth = 1.6;
          for (let spoke = 0; spoke < 3; spoke += 1) {
            const angle = (spoke / 3) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(
              Math.cos(angle) * wheelRadius,
              Math.sin(angle) * wheelRadius);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      ctx.restore();
    };

    // No pose crossfade: blending two different bear poses read
    // as a translucent duplicate bear (reviewer P0). Pose swaps
    // are instant; springs carry the motion.
    drawPose(this.pose, 1);

    // Speech bubble anchor: above the bear's head, clamped by
    // the HUD so it never leaves the screen.
    let bubbleX = centreX;
    if (falling && this.flagScreen
      && Math.abs(this.flagScreen.x - centreX) < 190) {
      bubbleX = centreX
        + (centreX <= this.flagScreen.x ? -105 : 105);
    }
    this.bubbleAnchor = {
      x: bubbleX,
      y: centreY + bob - spriteWidth * 1.02,
    };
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
    this.floaters = this.floaters.filter((floater) => {
      floater.life += dt;
      if (floater.life > 0.95) return false;
      const p = this.project(floater.at);
      ctx.font = `800 ${Math.round(17 * floater.scale)}px `
        + "system-ui, sans-serif";
      // Clamp inside the frame with an 8px margin (vs3).
      const halfText = ctx.measureText(floater.text).width / 2;
      const x = clamp(p.x, halfText + 8,
        Math.max(halfText + 8, this.width - halfText - 8));
      ctx.globalAlpha = Math.min(1, 1.6 - floater.life / 0.95);
      ctx.fillStyle = floater.color;
      ctx.strokeStyle = "rgba(255,251,242,0.92)";
      ctx.lineWidth = 4;
      const y = p.y - this.scale * 0.55 - floater.life * 38;
      ctx.strokeText(floater.text, x, y);
      ctx.fillText(floater.text, x, y);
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
