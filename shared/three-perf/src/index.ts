// three-perf: shared performance kit for ganeshks.com 3D games.
// See ../README.md for the decision record and integration steps.
export type {
  BudgetReport,
  FrameStats,
  PerfBudgets,
  QualityTierId,
  TierChange,
  TierChangeReason,
  TierSettings,
} from "./types";
export {
  DEFAULT_BUDGETS,
  TIER_ORDER,
  TIERS,
  cappedPixelRatio,
  settingsFor,
  tierAbove,
  tierBelow,
} from "./tiers";
export { FpsGovernor, type GovernorOptions } from "./governor";
export { evaluateBudget } from "./budget";
export {
  createInstancedProps,
  setVisibleFraction,
  type PropTransform,
} from "./instancing";
export { ParticlePool, type ParticlePoolOptions } from "./particles";
export { disposeObject, disposeRenderer } from "./disposal";
export {
  prefersReducedMotion,
  watchContextLoss,
  watchVisibility,
  type ContextLossHandlers,
  type LifecycleHandlers,
} from "./lifecycle";
export { PerfRig, applyShadowTier, type PerfRigOptions } from "./perf-rig";
