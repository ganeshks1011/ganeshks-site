import type { DirectionalLight, WebGLRenderer } from "three";
import { FpsGovernor, type GovernorOptions } from "./governor";
import { cappedPixelRatio, settingsFor } from "./tiers";
import type {
  FrameStats,
  QualityTierId,
  TierChange,
  TierSettings,
} from "./types";

// The rig wires the pure governor to a real renderer: it caps DPR,
// resizes shadow maps, and calls the game's onApply hook for the
// scene-specific toggles (transparency groups, post passes,
// particle/prop density, env intensity). The game owns its scene;
// the rig owns the numbers.

export interface PerfRigOptions {
  readonly renderer: WebGLRenderer;
  readonly initialTier?: QualityTierId;
  /** Start with the governor driving tier changes. Default true. */
  readonly auto?: boolean;
  readonly governor?: GovernorOptions;
  /** Scene-specific toggles, called on init and every tier change. */
  readonly onApply?: (settings: TierSettings) => void;
  readonly onTierChange?: (change: TierChange) => void;
}

const STATS_WINDOW_MS = 500;
// Shader compile + first texture uploads make early frames lie;
// the governor ignores the first second.
const GOVERNOR_WARMUP_MS = 1000;

export class PerfRig {
  private readonly renderer: WebGLRenderer;
  private readonly governor: FpsGovernor;
  private readonly onApply?: (settings: TierSettings) => void;
  private readonly onTierChange?: (change: TierChange) => void;
  private auto: boolean;
  private lastFrameAt: number | null = null;
  private framesInWindow = 0;
  private windowStartedAt: number | null = null;
  private fps = 0;
  private readonly createdAt = performance.now();

  constructor(options: PerfRigOptions) {
    this.renderer = options.renderer;
    this.governor = new FpsGovernor(
      options.initialTier ?? "balanced",
      options.governor,
    );
    this.auto = options.auto ?? true;
    this.onApply = options.onApply;
    this.onTierChange = options.onTierChange;
    this.applySettings(settingsFor(this.governor.currentTier));
  }

  get tier(): QualityTierId {
    return this.governor.currentTier;
  }

  get settings(): TierSettings {
    return settingsFor(this.governor.currentTier);
  }

  get isAuto(): boolean {
    return this.auto;
  }

  setAuto(auto: boolean): void {
    this.auto = auto;
  }

  /** Manual tier pick; also turns auto off unless told otherwise. */
  setTier(tier: QualityTierId, nowMs: number): void {
    const change = this.governor.setTier(tier, nowMs);
    if (change) this.handleChange(change);
  }

  /**
   * Call once per rendered frame, after renderer.render(), with a
   * monotonic timestamp. Feeds the governor and the FPS meter.
   */
  sampleFrame(nowMs: number): void {
    if (
      this.lastFrameAt !== null &&
      nowMs - this.createdAt > GOVERNOR_WARMUP_MS
    ) {
      const frameMs = nowMs - this.lastFrameAt;
      if (this.auto) {
        const change = this.governor.sample(frameMs, nowMs);
        if (change) this.handleChange(change);
      } else {
        this.governor.trackFrame(frameMs);
      }
    }
    this.lastFrameAt = nowMs;
    this.framesInWindow += 1;
    if (this.windowStartedAt === null) this.windowStartedAt = nowMs;
    const elapsed = nowMs - this.windowStartedAt;
    if (elapsed >= STATS_WINDOW_MS) {
      this.fps = (this.framesInWindow * 1000) / elapsed;
      this.framesInWindow = 0;
      this.windowStartedAt = nowMs;
    }
  }

  /** Snapshot for HUDs and budget checks (renderer.info counters). */
  stats(): FrameStats {
    const info = this.renderer.info;
    return {
      fps: Math.round(this.fps),
      frameMs: this.governor.smoothedFrameMs,
      drawCalls: info.render.calls,
      triangles: info.render.triangles,
      pixelRatio: this.renderer.getPixelRatio(),
      tier: this.tier,
    };
  }

  /** Re-apply DPR cap after a resize. */
  handleResize(width: number, height: number): void {
    this.renderer.setPixelRatio(
      cappedPixelRatio(window.devicePixelRatio, this.tier),
    );
    this.renderer.setSize(width, height);
  }

  private handleChange(change: TierChange): void {
    this.applySettings(settingsFor(change.to));
    this.onTierChange?.(change);
  }

  private applySettings(settings: TierSettings): void {
    this.renderer.setPixelRatio(
      cappedPixelRatio(window.devicePixelRatio, settings.id),
    );
    this.renderer.shadowMap.enabled = settings.shadowMapSize > 0;
    this.onApply?.(settings);
  }
}

/**
 * Resize a directional light's shadow map for a tier. The old map
 * must be disposed or Three keeps rendering at the old size.
 */
export function applyShadowTier(
  light: DirectionalLight,
  settings: TierSettings,
): void {
  light.castShadow = settings.shadowMapSize > 0;
  if (settings.shadowMapSize === 0) return;
  if (light.shadow.mapSize.x !== settings.shadowMapSize) {
    light.shadow.mapSize.set(settings.shadowMapSize, settings.shadowMapSize);
    light.shadow.map?.dispose();
    light.shadow.map = null;
  }
}
