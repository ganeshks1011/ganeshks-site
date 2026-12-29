// Boy action timing, pose and visit-queue rules (PR-030/036/072).
// Pure and deterministic: time is injected as elapsed ms, no DOM,
// Pixi, clock or storage. The controller owns runtime; BoyView only
// renders the pose this module describes.
//
// Contact contract: a visit's state change belongs in `onContact`,
// which the controller fires exactly once when the tool reaches the
// crop (seed 180ms, stream 260ms, pluck 200ms) — never on tap and
// never at action start. Bulk callers mutate instantly by design
// and pass no options (theatre visits follow); single-action
// callers defer and must also pass `onDrop`, invoked if the visit
// is coalesced away (duplicate tap: do not apply), trimmed from a
// full queue, invalidated, or destroyed before
// contact, so a deferred mutation is never silently lost.

export type BoyActionKind = "plant" | "water" | "harvest" | "dig";

export interface BoyActionTiming {
  durationMs: number;
  contactMs: number;
}

/** PR-036/PR-072 targets. One source of truth for game + gallery. */
export const BOY_ACTION_TIMING: Readonly<Record<BoyActionKind, BoyActionTiming>> = {
  plant: { durationMs: 420, contactMs: 180 },
  water: { durationMs: 520, contactMs: 260 },
  harvest: { durationMs: 460, contactMs: 200 },
  // Dog Sniff Dig (PR-182): sow-arm family, slower two-beat dig;
  // reward lands at the 340ms trowel contact.
  dig: { durationMs: 680, contactMs: 340 },
};

export type BoyVisitDropReason =
  | "coalesced" | "queue-full" | "invalid" | "destroyed";

export interface BoyVisitOptions {
  /** State change, fired exactly once at tool contact. */
  onContact?: () => void;
  /** Re-checked at arrival and at contact; false drops the visit. */
  validate?: () => boolean;
  /** Visit will never reach contact; caller applies or cancels. */
  onDrop?: (reason: BoyVisitDropReason) => void;
  /** Fired once after the full action settles. */
  onComplete?: () => void;
  /** Point target on grass (dig spot): no owned cell required. */
  target?: { x: number; y: number };
  /** Where the boy stands for a point target. */
  stand?: { x: number; y: number };
}

export interface BoyVisitTask extends BoyVisitOptions {
  col: number;
  row: number;
  kind: BoyActionKind;
  crop: string | null;
  /** World centre of the target; set by the controller when the
   *  visit starts, before contact. */
  centre?: [number, number];
}

/** Retained visits including the active one (PR-030). */
export const BOY_QUEUE_CAP = 24;

export interface EnqueueResult {
  queue: BoyVisitTask[];
  dropped: BoyVisitTask[];
  coalesced: boolean;
  /** Duplicate visit absorbed by the retained one; notify onDrop. */
  coalescedTask: BoyVisitTask | null;
}

function sameVisit(a: BoyVisitTask, b: BoyVisitTask): boolean {
  return a.col === b.col && a.row === b.row && a.kind === b.kind;
}

/**
 * Queue a visit without ping-pong: a duplicate cell+kind coalesces
 * into the retained visit and is idempotent — the duplicate's
 * callbacks never chain, so a second tap on a ripe crop cannot pay
 * twice at contact. The duplicate is returned as coalescedTask for
 * the caller to notify via onDrop('coalesced'); callers must not
 * apply their mutation for that reason. Queue capped, oldest first.
 */
export function enqueueBoyVisit(
  queue: readonly BoyVisitTask[],
  active: BoyVisitTask | null,
  task: BoyVisitTask,
  cap: number = BOY_QUEUE_CAP,
): EnqueueResult {
  const existing = (active && sameVisit(active, task) ? active : null)
    ?? queue.find((queued) => sameVisit(queued, task));
  if (existing) {
    if (!existing.validate && task.validate) existing.validate = task.validate;
    return { queue: [...queue], dropped: [], coalesced: true,
      coalescedTask: task };
  }
  const next = [...queue, task];
  const dropped: BoyVisitTask[] = [];
  const retainedCap = Math.max(0, cap - (active ? 1 : 0));
  while (next.length > retainedCap) {
    const oldest = next.shift();
    if (oldest) dropped.push(oldest);
  }
  return { queue: next, dropped, coalesced: false, coalescedTask: null };
}

export interface BoyActionStep {
  elapsedMs: number;
  /** True only on the step that crosses contact. */
  contact: boolean;
  done: boolean;
}

/**
 * One acting beat. `advance` clamps dt, fires contact exactly once
 * even when a frame jumps past the whole action, and reports done
 * at the PR-072 duration.
 */
export class BoyActionTimeline {
  readonly kind: BoyActionKind;
  private elapsed = 0;
  private contactFired = false;

  constructor(kind: BoyActionKind) {
    this.kind = kind;
  }

  get timing(): BoyActionTiming {
    return BOY_ACTION_TIMING[this.kind];
  }

  get elapsedMs(): number {
    return this.elapsed;
  }

  get contactDone(): boolean {
    return this.contactFired;
  }

  get done(): boolean {
    return this.elapsed >= this.timing.durationMs;
  }

  advance(dtMs: number): BoyActionStep {
    const dt = Number.isFinite(dtMs) ? Math.max(0, dtMs) : 0;
    this.elapsed = Math.min(this.timing.durationMs, this.elapsed + dt);
    const contact = !this.contactFired
      && this.elapsed >= this.timing.contactMs;
    if (contact) this.contactFired = true;
    return { elapsedMs: this.elapsed, contact, done: this.done };
  }
}

export type BoyDirection = "east" | "west" | "north" | "south";
export type BoyPose =
  | "idle" | "walk" | "walk-north" | "walk-south"
  | "acting" | "celebrate" | "sleep";

/** Mostly-vertical travel must beat horizontal by this margin. */
export const DIRECTION_HYSTERESIS = 0.35;

/**
 * Travel direction with hysteresis: north/south only when vertical
 * movement clearly dominates, so diagonals keep the side profile
 * instead of flickering between views.
 */
export function directionFromVector(
  dx: number,
  dy: number,
  previous: BoyDirection = "east",
): BoyDirection {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return previous;
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ax + ay < 0.001) return previous;
  if (ay > ax * (1 + DIRECTION_HYSTERESIS)) return dy < 0 ? "north" : "south";
  if (ax > ay * (1 + DIRECTION_HYSTERESIS)) return dx < 0 ? "west" : "east";
  // Diagonal band: keep a vertical view only if already in one.
  if (previous === "north" || previous === "south") {
    return dy < 0 ? "north" : "south";
  }
  return dx < 0 ? "west" : "east";
}

export const BLINK_MS = 120;
export const BLINK_MIN_PERIOD_MS = 3200;
export const BLINK_MAX_PERIOD_MS = 5000;

/**
 * Deterministic blink: 120ms closed once per 3.2–5.0s cycle.
 * Computed inside a repeating minute window so epoch timestamps
 * (Date.now()) stay O(1) — never iterate cycles from zero.
 */
export function blinkAt(nowMs: number): boolean {
  if (!Number.isFinite(nowMs) || nowMs < 0) return false;
  const windowMs = 60000;
  const t = nowMs % windowMs;
  let cycleStart = 0;
  for (let cycle = 0; cycleStart < windowMs; cycle++) {
    // Hash the cycle index to a stable period in [3200, 5000].
    const hash = Math.sin(cycle * 127.1 + 311.7) * 43758.5453;
    const fraction = hash - Math.floor(hash);
    const period = BLINK_MIN_PERIOD_MS
      + fraction * (BLINK_MAX_PERIOD_MS - BLINK_MIN_PERIOD_MS);
    if (t < cycleStart + period) {
      return t >= cycleStart + period - BLINK_MS;
    }
    cycleStart += period;
  }
  return false;
}

export const CELEBRATE_MS = 880;
export const CELEBRATE_HOP_PX = 16;

/** Two 16px hops over 880ms; 0 outside the celebration. */
export function celebrateHopPx(elapsedMs: number, reducedMotion: boolean): number {
  if (reducedMotion || elapsedMs < 0 || elapsedMs >= CELEBRATE_MS) return 0;
  const hopMs = CELEBRATE_MS / 2;
  return Math.sin((elapsedMs % hopMs) / hopMs * Math.PI) * CELEBRATE_HOP_PX;
}

export const SLEEP_Z_PERIOD_MS = 2400;
export const SLEEP_Z_RISE_PX = 6;

export interface SleepZ { risePx: number; alpha: number }

/** "z z" rises 6px and fades over a 2400ms loop (PR-036). */
export function sleepZAt(elapsedMs: number, reducedMotion: boolean): SleepZ {
  if (reducedMotion) return { risePx: 0, alpha: 0.85 };
  const t = ((elapsedMs % SLEEP_Z_PERIOD_MS) + SLEEP_Z_PERIOD_MS)
    % SLEEP_Z_PERIOD_MS / SLEEP_Z_PERIOD_MS;
  return { risePx: t * SLEEP_Z_RISE_PX, alpha: 0.9 * (1 - t) + 0.1 };
}

export interface ToolPose {
  /** Packet shake offset, ±2px only inside 120–300ms. */
  packetShakeX: number;
  /** Packet raise/settle offset (negative = raised). */
  packetLiftY: number;
  /** Water stream visible only 200–440ms. */
  streamVisible: boolean;
  /** Can tilt toward the crop, radians, sign applied by facing. */
  canTiltRad: number;
  /** Fly-crop progress 0 at pluck contact, 1 landed by 420ms. */
  flyT: number;
  /** Trowel tilt toward the mound, radians (dig only). */
  trowelTiltRad: number;
  /** Trowel lift offset, negative = raised (dig only). */
  trowelLiftY: number;
}

const FLY_LAND_MS = 420;
const STREAM_START_MS = 200;
const STREAM_END_MS = 440;
const PACKET_RAISE_END_MS = 120;
const PACKET_SHAKE_END_MS = 300;

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/** PR-036 tool keyframes for one acting beat. */
export function toolPoseAt(kind: BoyActionKind, elapsedMs: number): ToolPose {
  const t = Math.max(0, elapsedMs);
  const shaking = kind === "plant"
    && t >= PACKET_RAISE_END_MS && t <= PACKET_SHAKE_END_MS;
  const packetLiftY = kind !== "plant" ? 0
    : t < PACKET_RAISE_END_MS ? -6 * (t / PACKET_RAISE_END_MS)
    : t <= PACKET_SHAKE_END_MS ? -6
    : -6 * (1 - clamp01((t - PACKET_SHAKE_END_MS)
        / (BOY_ACTION_TIMING.plant.durationMs - PACKET_SHAKE_END_MS)));
  return {
    packetShakeX: shaking
      ? Math.sin((t - PACKET_RAISE_END_MS) / 30 * Math.PI) * 2 : 0,
    packetLiftY,
    streamVisible: kind === "water"
      && t >= STREAM_START_MS && t <= STREAM_END_MS,
    canTiltRad: kind === "water"
      ? 0.31 * Math.sin(clamp01(t / BOY_ACTION_TIMING.water.durationMs) * Math.PI)
      : 0,
    flyT: kind === "harvest"
      ? clamp01((t - BOY_ACTION_TIMING.harvest.contactMs)
          / (FLY_LAND_MS - BOY_ACTION_TIMING.harvest.contactMs))
      : 0,
    // Two dig beats: raise, strike at contact, lift with soil.
    trowelTiltRad: kind === "dig"
      ? 0.5 * Math.sin(clamp01(
          t / BOY_ACTION_TIMING.dig.durationMs) * Math.PI * 2)
      : 0,
    trowelLiftY: kind === "dig"
      ? -7 * Math.abs(Math.sin(clamp01(
          t / BOY_ACTION_TIMING.dig.durationMs) * Math.PI * 2))
      : 0,
  };
}
