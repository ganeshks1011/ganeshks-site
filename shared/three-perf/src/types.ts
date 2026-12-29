// Public contracts for the Three.js performance kit.
// Pure types only: no DOM, no renderer, no clock.

export type QualityTierId = "cinematic" | "balanced" | "fast";

export interface TierSettings {
  readonly id: QualityTierId;
  /** Hard cap on devicePixelRatio. Fill rate is the #1 phone cost. */
  readonly maxPixelRatio: number;
  /** Directional shadow map edge length in px; 0 disables shadows. */
  readonly shadowMapSize: number;
  /** Transparent layers (clouds, glass, waterfalls) allowed on. */
  readonly transparency: boolean;
  /** Full-screen post passes allowed (bloom, vignette, FXAA...). */
  readonly postProcessing: boolean;
  /** Environment-map reflection intensity multiplier. */
  readonly envIntensity: number;
  /** Fraction of pooled particles that may be alive, 0..1. */
  readonly particleScale: number;
  /** Fraction of decorative instanced props shown, 0..1. */
  readonly propScale: number;
}

export interface FrameStats {
  readonly fps: number;
  readonly frameMs: number;
  readonly drawCalls: number;
  readonly triangles: number;
  readonly pixelRatio: number;
  readonly tier: QualityTierId;
}

export interface PerfBudgets {
  readonly maxDrawCalls: number;
  readonly maxTriangles: number;
  readonly maxPixelRatio: number;
  readonly maxFrameMs: number;
}

export interface BudgetReport {
  readonly withinBudget: boolean;
  readonly violations: readonly string[];
}

export type TierChangeReason = "governor-down" | "governor-up" | "manual";

export interface TierChange {
  readonly from: QualityTierId;
  readonly to: QualityTierId;
  readonly reason: TierChangeReason;
}
