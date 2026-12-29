// input boundary.

// Orchestration modules extracted from legacy main.ts (b20261226-31):
// register functions on BloomContext, init in order, destroy listeners.
export { registerGestures, initGestures } from "./gestures";
export { isModeActionable, isThirsty, pickTapCell } from "./tapTarget";
export type { TapCell, TapHitKind, TapMode, TapPick } from "./tapTarget";
