import { tierAbove, tierBelow } from "./tiers";
import type { QualityTierId, TierChange } from "./types";

// FPS governor: pure logic, time injected. Feed it every frame's
// duration; it returns a tier change when sustained frame time
// proves the current tier wrong for this device.
//
// Hysteresis is the point: stepping down needs a short bad streak,
// stepping back up needs a much longer good streak, and a cooldown
// after every change stops oscillation. A single hitch (shader
// compile, GC) must never flip quality.

export interface GovernorOptions {
  /** EMA frame time above this counts as a bad window. */
  readonly slowFrameMs?: number;
  /** EMA frame time below this counts as a good window. */
  readonly fastFrameMs?: number;
  /** Length of one evaluation window. */
  readonly windowMs?: number;
  /** Consecutive bad windows before stepping down. */
  readonly badWindowsToStepDown?: number;
  /** Consecutive good windows before stepping up. */
  readonly goodWindowsToStepUp?: number;
  /** Quiet period after any change. */
  readonly cooldownMs?: number;
}

const DEFAULTS: Required<GovernorOptions> = {
  slowFrameMs: 19, // below ~52fps sustained: too slow
  fastFrameMs: 12.5, // above ~80fps headroom: room to step up
  windowMs: 500,
  badWindowsToStepDown: 2, // 1s of sustained slowness
  goodWindowsToStepUp: 8, // 4s of sustained headroom
  cooldownMs: 3000,
};

const EMA_ALPHA = 0.08;
const MAX_FRAME_MS = 100;

export class FpsGovernor {
  private readonly options: Required<GovernorOptions>;
  private tier: QualityTierId;
  private emaFrameMs: number | null = null;
  private windowStartedAt: number | null = null;
  private badWindows = 0;
  private goodWindows = 0;
  private cooldownUntil = 0;

  constructor(initialTier: QualityTierId, options: GovernorOptions = {}) {
    this.tier = initialTier;
    this.options = { ...DEFAULTS, ...options };
  }

  get currentTier(): QualityTierId {
    return this.tier;
  }

  get smoothedFrameMs(): number {
    return this.emaFrameMs ?? 0;
  }

  /** Manual override: jump straight to a tier and reset streaks. */
  setTier(tier: QualityTierId, nowMs: number): TierChange | null {
    if (tier === this.tier) return null;
    const change: TierChange = { from: this.tier, to: tier, reason: "manual" };
    this.tier = tier;
    this.resetStreaks(nowMs);
    return change;
  }

  /**
   * Sample one rendered frame. Returns a tier change to apply, or
   * null. Call once per frame with the frame duration and a
   * monotonic timestamp (performance.now()).
   */
  /** Update the smoothed frame time without any tier decision. */
  trackFrame(frameMs: number): void {
    if (!Number.isFinite(frameMs) || frameMs <= 0) return;
    // Clamp hitches and tab-hidden gaps: one multi-second frame
    // must not poison the EMA and step quality down on resume.
    // Sustained 10fps still reads as 100ms and counts bad.
    const clamped = Math.min(frameMs, MAX_FRAME_MS);
    this.emaFrameMs =
      this.emaFrameMs === null
        ? clamped
        : this.emaFrameMs + EMA_ALPHA * (clamped - this.emaFrameMs);
  }

  sample(frameMs: number, nowMs: number): TierChange | null {
    if (!Number.isFinite(frameMs) || frameMs <= 0) return null;
    this.trackFrame(frameMs);

    if (this.windowStartedAt === null) {
      this.windowStartedAt = nowMs;
      return null;
    }
    if (nowMs - this.windowStartedAt < this.options.windowMs) return null;
    this.windowStartedAt = nowMs;
    if (nowMs < this.cooldownUntil) return null;

    return this.evaluateWindow(nowMs);
  }

  private evaluateWindow(nowMs: number): TierChange | null {
    const ema = this.emaFrameMs ?? 0;
    if (ema > this.options.slowFrameMs) {
      this.badWindows += 1;
      this.goodWindows = 0;
    } else if (ema < this.options.fastFrameMs) {
      this.goodWindows += 1;
      this.badWindows = 0;
    } else {
      // In the comfort band: hold tier, decay streaks.
      this.badWindows = 0;
      this.goodWindows = 0;
      return null;
    }

    if (this.badWindows >= this.options.badWindowsToStepDown) {
      const below = tierBelow(this.tier);
      if (below) return this.changeTier(below, "governor-down", nowMs);
      this.badWindows = 0;
    }
    if (this.goodWindows >= this.options.goodWindowsToStepUp) {
      const above = tierAbove(this.tier);
      if (above) return this.changeTier(above, "governor-up", nowMs);
      this.goodWindows = 0;
    }
    return null;
  }

  private changeTier(
    to: QualityTierId,
    reason: TierChange["reason"],
    nowMs: number,
  ): TierChange {
    const change: TierChange = { from: this.tier, to, reason };
    this.tier = to;
    this.resetStreaks(nowMs);
    return change;
  }

  private resetStreaks(nowMs: number): void {
    this.badWindows = 0;
    this.goodWindows = 0;
    this.cooldownUntil = nowMs + this.options.cooldownMs;
    this.windowStartedAt = nowMs;
  }
}
