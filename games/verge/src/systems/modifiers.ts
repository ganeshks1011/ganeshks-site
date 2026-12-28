import { MODIFIER } from "../config";
import type { ModifierId, Segment } from "../core";
import { clamp, smoothstep } from "../core";

// Segment modifier registry. Each surprise is one entry here with
// its unlock level, generation weight and physics hooks. Adding a
// surprise is one entry in this file plus its render case in
// render/renderer.ts; generation, fairness rules and physics pick
// it up from the registry. No modifier adds a second input, and
// every modifier is visible on the ridge before the ball reaches
// it: telegraphed, never a hidden death.

export interface ModifierDefinition {
  id: ModifierId;
  unlockLevel: number;
  weight: number;
  // Hard modifiers may not sit next to another hard modifier, and
  // the segment after one is at least 3 tiles long.
  hard: boolean;
  label: string;
  rule: string;
}

export const MODIFIER_REGISTRY: readonly ModifierDefinition[] = [
  { id: "sparks", unlockLevel: 3, weight: 10, hard: false, label: "Edge sparks", rule: "teal sparks sit near the edge" },
  { id: "narrow", unlockLevel: 8, weight: 7, hard: true, label: "Narrow spine", rule: "the ridge pinches narrow" },
  { id: "slick", unlockLevel: 15, weight: 6, hard: true, label: "Slick stone", rule: "pale stone drifts after a turn" },
  { id: "tempo", unlockLevel: 22, weight: 6, hard: false, label: "Tempo pads", rule: "chevrons change your speed" },
  { id: "crumbling", unlockLevel: 30, weight: 5, hard: false, label: "Crumbling ridge", rule: "cracked ridge sheds behind you" },
  { id: "wind", unlockLevel: 40, weight: 5, hard: true, label: "Wind gust", rule: "arrows push you sideways" },
  { id: "fork", unlockLevel: 50, weight: 5, hard: true, label: "Fork", rule: "wide safe side, narrow spark side" },
  { id: "sliding", unlockLevel: 60, weight: 4, hard: true, label: "Sliding bridge", rule: "the bridge slides side to side" },
  { id: "portal", unlockLevel: 72, weight: 3, hard: true, label: "Portal pair", rule: "rings jump you ahead" },
  { id: "lantern", unlockLevel: 85, weight: 4, hard: false, label: "Lantern dark", rule: "dark stretch, edges glow" },
];

export function modifierDefinition(id: ModifierId): ModifierDefinition {
  return MODIFIER_REGISTRY.find((entry) => entry.id === id)!;
}

export function eligibleModifiers(level: number): ModifierDefinition[] {
  return MODIFIER_REGISTRY.filter((entry) => level >= entry.unlockLevel);
}

// Lane intervals [min, max] that support the ball on this segment
// at this point along it. Normal segments support the full width.
// Narrow tapers in and out. Fork splits into a wide safe side and
// a narrow spark branch with an unsupported gap between them; the
// gap opens gradually so the choice is read, not sprung. Sliding
// shifts the whole interval sideways on its cycle.
export function supportZones(
  segment: Segment,
  along: number,
  timeSeconds: number,
): Array<readonly [number, number]> {
  const half = segment.width / 2;
  if (segment.modifier === "narrow") {
    const taper = Math.min(
      smoothstep(along / 0.9),
      smoothstep((segment.length - along) / 0.9),
    );
    const width = segment.width
      - (segment.width - MODIFIER.narrowWidthTiles) * taper;
    return [[-width / 2, width / 2]];
  }
  if (segment.modifier === "fork") {
    const side = segment.variant >= 0 ? 1 : -1;
    const gapOpen = smoothstep((along - 0.7) / 0.8)
      * smoothstep((segment.length - along) / 0.8);
    const gapInner = 0.06 * gapOpen;
    const gapOuter = 0.38 * gapOpen;
    const branchOuter = half + 0.42 * gapOpen;
    if (side > 0) {
      return [[-half, gapInner], [gapOuter, branchOuter]];
    }
    return [[-branchOuter, -gapOuter], [-gapInner, half]];
  }
  if (segment.modifier === "sliding") {
    const offset = slidingOffset(segment, timeSeconds);
    return [[-half + offset, half + offset]];
  }
  return [[-half, half]];
}

export function slidingOffset(segment: Segment, timeSeconds: number): number {
  const phase = segment.variant;
  const angle = (timeSeconds / MODIFIER.slidingPeriodSeconds) * Math.PI * 2
    + phase;
  return Math.sin(angle) * MODIFIER.slidingAmplitudeTiles;
}

export function speedFactor(segment: Segment | null): number {
  if (segment?.modifier === "tempo") return segment.variant;
  return 1;
}

// Lateral push in tiles per second, signed along the lane axis.
export function lateralPush(segment: Segment | null): number {
  if (segment?.modifier === "wind") {
    return Math.sign(segment.variant || 1)
      * MODIFIER.windPushTilesPerSecond;
  }
  return 0;
}

export function isHardModifier(id: ModifierId | null): boolean {
  return id !== null && modifierDefinition(id).hard;
}

export function modifierChance(level: number): number {
  // Surprises get denser as levels rise; from level 95 they
  // combine often, still bound by the adjacency fairness rules.
  return clamp(0.14 + (level / 100) * 0.34, 0.14, 0.48);
}
