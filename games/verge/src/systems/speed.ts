import { SPEED_FEEL } from "../config";
import { clamp, smoothstep } from "../core";
import type { TurnTier } from "../core";

// Speed feel, pure. The base speed table is the fairness contract;
// these factors only shape how speed arrives. Start ease gives
// the first turn more time, never less. The turn surge is one
// sine period: its distance integral over the full period is
// zero, so a surging run covers the same ground as a constant
// run (max deviation about 0.003 tile). A new turn replaces the
// surge; surges never stack.

export function startEaseFactor(elapsedSeconds: number): number {
  const t = smoothstep(elapsedSeconds / SPEED_FEEL.startEaseSeconds);
  return SPEED_FEEL.startEaseFrom
    + (1 - SPEED_FEEL.startEaseFrom) * t;
}

export function surgeFactor(
  tier: TurnTier | null,
  secondsSinceTurn: number,
): number {
  if (tier === null || tier === "clean") return 1;
  if (secondsSinceTurn < 0
    || secondsSinceTurn >= SPEED_FEEL.surgePeriodSeconds) return 1;
  const wave = Math.sin(
    (secondsSinceTurn / SPEED_FEEL.surgePeriodSeconds) * Math.PI * 2);
  const sign = tier === "perfect" ? 1 : -1;
  return 1 + sign * SPEED_FEEL.surgeAmplitude * wave;
}

// Distance covered by the surge alone over a window, in
// tile-equivalents at unit base speed. Zero over a full period.
export function surgeDistanceIntegral(
  tier: TurnTier,
  seconds: number,
): number {
  const period = SPEED_FEEL.surgePeriodSeconds;
  const sign = tier === "perfect" ? 1 : tier === "edge" ? -1 : 0;
  const t = clamp(seconds, 0, period);
  return sign * SPEED_FEEL.surgeAmplitude * (period / (Math.PI * 2))
    * (1 - Math.cos((t / period) * Math.PI * 2));
}

// Exponential approach for tempo pads: tau 70ms reaches about 95%
// of the new factor in 210ms, inside the 150-250ms ramp span.
export function rampFactor(
  current: number,
  target: number,
  dtSeconds: number,
): number {
  const t = 1 - Math.exp(-dtSeconds / SPEED_FEEL.tempoRampTauSeconds);
  return current + (target - current) * t;
}
