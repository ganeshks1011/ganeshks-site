export { netAccel, radiusForSize, stepOrb, tierForSize } from "./physics";
export {
  GateGenerator,
  gapFracForGate,
  gateGeometry,
  gateSpacing,
  gateWidth,
  gemPosition,
  generateGateSpecs,
  intervalForGate,
  scrollSpeed,
  speedFactorForGate,
} from "./gates";
export {
  gateClearance,
  gemTouched,
  isFatalClearance,
  pointRectDistance,
  tooFatPx,
} from "./collision";
export {
  gemPoints,
  grazeKind,
  grazePoints,
  streakGemMultiplier,
} from "./scoring";
export type { GrazeKind } from "./scoring";
export { decayShake, stepFloaters, stepParticles } from "./effects";
