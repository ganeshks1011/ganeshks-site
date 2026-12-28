import { TUNING } from "../config";
import { clamp, range } from "../core";
import type { BlockSide, Layout, Obstacle, Orb, Rng } from "../core";

export interface SpawnInput {
  layout: Layout;
  score: number;
  elapsedSeconds: number;
  speed: number;
  previousSide: BlockSide | null;
  previousHeightRatio: number;
}

export interface SpawnPlan {
  obstacle: Obstacle;
  orbs: Orb[];
  nextGapPx: number;
  heightRatio: number;
}

// Pure spawn planning: same rng sequence in, same plan out.
// Fairness rules live here and are unit-tested:
// - gap time never drops below TUNING.gapTimeMin, so at max speed
//   there is always time to flip across the playfield and land;
// - a tall block caps the next opposite-side block's height;
// - orb arcs are clamped inside the rails, never clipping them.
export function planSpawn(rng: Rng, input: SpawnInput): SpawnPlan {
  const { layout } = input;
  const side: BlockSide = rng() < 0.5 ? "floor" : "ceil";
  const heightRatio = blockHeightRatio(rng, input, side);
  const obstacle: Obstacle = {
    x: layout.right + TUNING.spawnLeadPx,
    width: range(rng, TUNING.blockWidthMin, TUNING.blockWidthSpan) * layout.scale,
    height: layout.playHeight * heightRatio,
    side,
    passed: false,
  };
  const orbs = planOrbs(rng, layout, obstacle);
  const gapTime =
    Math.max(
      TUNING.gapTimeMin,
      TUNING.gapTimeStart - input.elapsedSeconds * TUNING.gapTimeDecay,
    ) * range(rng, TUNING.gapJitterMin, TUNING.gapJitterSpan);
  return { obstacle, orbs, nextGapPx: input.speed * gapTime, heightRatio };
}

function blockHeightRatio(
  rng: Rng,
  input: SpawnInput,
  side: BlockSide,
): number {
  const early = input.score < TUNING.earlyScore;
  let maxRatio: number = early ? TUNING.earlyMaxBlockRatio : TUNING.maxBlockRatio;
  const oppositeTall =
    input.previousSide !== null &&
    input.previousSide !== side &&
    input.previousHeightRatio > TUNING.tallBlockRatio;
  if (oppositeTall) maxRatio = Math.min(maxRatio, TUNING.oppositeCapRatio);
  return range(rng, TUNING.minBlockRatio, maxRatio - TUNING.minBlockRatio);
}

function planOrbs(rng: Rng, layout: Layout, obstacle: Obstacle): Orb[] {
  if (rng() > TUNING.orbChance) return [];
  const risky = rng() < TUNING.orbRiskyChance;
  const count =
    TUNING.orbCountMin + Math.floor(rng() * TUNING.orbCountSpan);
  const startX =
    obstacle.x + (risky ? -70 : 90) * layout.scale;
  const baseY = orbBaseY(layout, obstacle, risky);
  const arcDirection = obstacle.side === "floor" ? -1 : 1;
  const radius = TUNING.orbRadius * layout.scale;
  const orbs: Orb[] = [];
  for (let i = 0; i < count; i++) {
    const arc = Math.sin((i / (count - 1)) * Math.PI);
    const y = clamp(
      baseY + arc * arcDirection * TUNING.orbArcLift * layout.scale,
      layout.ceilY + radius + TUNING.orbEdgeMargin,
      layout.floorY - radius - TUNING.orbEdgeMargin,
    );
    const x = startX + i * TUNING.orbSpacing * layout.scale;
    // Exclusion zone: an orb never intersects its block's rect
    // expanded by orb radius + margin.
    const blockTop =
      obstacle.side === "floor" ? layout.floorY - obstacle.height : layout.ceilY;
    const clearance = radius + 8;
    if (
      x > obstacle.x - clearance &&
      x < obstacle.x + obstacle.width + clearance &&
      y > blockTop - clearance &&
      y < blockTop + obstacle.height + clearance
    ) {
      continue;
    }
    orbs.push({
      x,
      y,
      radius,
      taken: false,
      pulse: rng() * Math.PI * 2,
    });
  }
  return orbs;
}

function orbBaseY(layout: Layout, obstacle: Obstacle, risky: boolean): number {
  if (risky) {
    // Hug the block tip: grab them only by cutting it close.
    return obstacle.side === "floor"
      ? layout.floorY - obstacle.height - TUNING.orbRiskyOffset * layout.scale
      : layout.ceilY + obstacle.height + TUNING.orbRiskyOffset * layout.scale;
  }
  return obstacle.side === "floor"
    ? layout.ceilY + TUNING.orbSafeOffset * layout.scale
    : layout.floorY - TUNING.orbSafeOffset * layout.scale;
}
