import {
  FIRST_SEGMENT_TILES,
  MODIFIER,
  START_PAD_TILES,
} from "../config";
import type {
  Heading,
  Mode,
  ModifierId,
  Rng,
  Segment,
  Spark,
  Track,
  Vec,
} from "../core";
import { createRng } from "../core";
import { difficultyAt, endlessLevelAtTurns, turnsForLevel } from "./levels";
import {
  eligibleModifiers,
  isHardModifier,
  modifierChance,
  type ModifierDefinition,
} from "./modifiers";

// Track generation. Pure: seed and mode in, segments out. Fairness
// rules enforced here and unit-tested:
// - first turn 5 tiles in (about 1.9s at level 1 speed)
// - no modifier in the first three segments
// - no two hard modifiers adjacent
// - the segment after a hard modifier is at least 3 tiles
// - no two minimum-length segments in a row
// - a portal reserves its exit segment two ahead, kept plain

const MIN_SEGMENTS_AHEAD = 24;
let nextSparkId = 1;

export function otherHeading(heading: Heading): Heading {
  return heading === "u" ? "v" : "u";
}

export function headingVector(heading: Heading): Vec {
  return heading === "u" ? { u: 1, v: 0 } : { u: 0, v: 1 };
}

export function segmentEnd(segment: Segment): Vec {
  const dir = headingVector(segment.heading);
  return {
    u: segment.start.u + dir.u * segment.length,
    v: segment.start.v + dir.v * segment.length,
  };
}

export function segmentPoint(
  segment: Segment,
  along: number,
  lane: number,
): Vec {
  if (segment.heading === "u") {
    return { u: segment.start.u + along, v: segment.start.v + lane };
  }
  return { u: segment.start.u + lane, v: segment.start.v + along };
}

interface GeneratorState {
  rng: Rng;
  mode: Mode;
  level: number;
  segments: Segment[];
  reservedPlain: Set<number>;
}

function levelForSegment(state: GeneratorState, index: number): number {
  if (state.mode === "levels") return state.level;
  return endlessLevelAtTurns(index);
}

function pickModifier(
  state: GeneratorState,
  index: number,
  level: number,
): ModifierId | null {
  if (index < 3 || state.reservedPlain.has(index)) return null;
  const previous = state.segments[index - 1];
  if (state.rng() > modifierChance(level)) return null;
  const pool = eligibleModifiers(level).filter((entry) => {
    if (isHardModifier(previous?.modifier ?? null) && entry.hard) {
      return false;
    }
    if (entry.id === "portal" && state.mode === "levels") {
      const total = turnsForLevel(state.level) + 1;
      if (index + 3 >= total) return false;
    }
    return true;
  });
  if (pool.length === 0) return null;
  return weightedPick(state.rng, pool);
}

function weightedPick(rng: Rng, pool: ModifierDefinition[]): ModifierId {
  const total = pool.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = rng() * total;
  for (const entry of pool) {
    roll -= entry.weight;
    if (roll <= 0) return entry.id;
  }
  return pool[pool.length - 1]!.id;
}

function variantFor(rng: Rng, modifier: ModifierId | null): number {
  switch (modifier) {
    case "tempo":
      return rng() < 0.6
        ? MODIFIER.tempoFastFactor
        : MODIFIER.tempoSlowFactor;
    case "wind":
    case "fork":
    case "sparks":
      return rng() < 0.5 ? -1 : 1;
    case "sliding":
      return rng() * Math.PI * 2;
    default:
      return 0;
  }
}

function sparkLine(
  segmentIndex: number,
  centreAlong: number,
  lane: number,
  count: number,
): Spark[] {
  const sparks: Spark[] = [];
  for (let i = 0; i < count; i += 1) {
    sparks.push({
      id: nextSparkId++,
      segmentIndex,
      along: centreAlong + (i - (count - 1) / 2) * 0.55,
      lane,
      taken: false,
    });
  }
  return sparks;
}

function decorateSparks(segment: Segment): void {
  const half = segment.width / 2;
  if (segment.modifier === "sparks") {
    const lane = Math.sign(segment.variant || 1) * (half - 0.16);
    segment.sparks = sparkLine(
      segment.index, segment.length / 2, lane, 3);
  } else if (segment.modifier === "fork") {
    const side = Math.sign(segment.variant || 1);
    segment.sparks = sparkLine(
      segment.index, segment.length / 2, side * (half + 0.2), 4);
  } else if (segment.portalExit) {
    segment.sparks = sparkLine(segment.index, 1.4, 0, 3);
  }
}

function appendSegment(state: GeneratorState): Segment {
  const index = state.segments.length;
  const level = levelForSegment(state, index);
  const difficulty = difficultyAt(level);
  const previous = state.segments[index - 1];

  let length: number;
  if (index === 0) {
    length = START_PAD_TILES + FIRST_SEGMENT_TILES;
  } else {
    length = difficulty.segmentMinTiles
      + state.rng()
        * (difficulty.segmentMaxTiles - difficulty.segmentMinTiles);
    const previousWasShort = previous !== undefined
      && previous.length < difficulty.segmentMinTiles + 0.35;
    if (previousWasShort) {
      length = Math.max(length, difficulty.segmentMinTiles + 0.8);
    }
    if (isHardModifier(previous?.modifier ?? null)) {
      length = Math.max(length, 3);
    }
  }

  const modifier = index === 0
    ? null
    : pickModifier(state, index, level);
  if (modifier === "portal") {
    state.reservedPlain.add(index + 1);
    state.reservedPlain.add(index + 2);
  }
  const portalExit = state.segments[index - 2]?.modifier === "portal";

  const start: Vec = index === 0
    ? { u: -START_PAD_TILES, v: 0 }
    : segmentEnd(previous!);
  const segment: Segment = {
    index,
    heading: index % 2 === 0 ? "u" : "v",
    start,
    length,
    width: difficulty.widthTiles,
    modifier,
    variant: modifier === "portal" ? index + 2 : variantFor(state.rng, modifier),
    portalExit,
    sparks: [],
  };
  decorateSparks(segment);
  state.segments.push(segment);
  return segment;
}

export function createTrack(
  mode: Mode,
  level: number,
  seed: string,
): { track: Track; extend: (count: number) => void } {
  const state: GeneratorState = {
    rng: createRng(`${mode}:${level}:${seed}`),
    mode,
    level,
    segments: [],
    reservedPlain: new Set(),
  };

  let totalTurns: number;
  let finishSegmentIndex = -1;
  let finishAlong = 0;

  if (mode === "levels") {
    totalTurns = turnsForLevel(level);
    // totalTurns corners means totalTurns + 1 segments; the last
    // one carries the finish arch.
    for (let i = 0; i <= totalTurns; i += 1) appendSegment(state);
    const last = state.segments[state.segments.length - 1]!;
    last.modifier = null;
    last.sparks = [];
    last.length = Math.max(last.length, 4.5);
    finishSegmentIndex = last.index;
    finishAlong = last.length - 1.2;
  } else {
    totalTurns = 0;
    for (let i = 0; i < MIN_SEGMENTS_AHEAD; i += 1) appendSegment(state);
  }

  const track: Track = {
    seed,
    mode,
    level,
    segments: state.segments,
    totalTurns,
    finishSegmentIndex,
    finishAlong,
  };

  const extend = (count: number): void => {
    if (mode === "levels") return;
    for (let i = 0; i < count; i += 1) appendSegment(state);
  };

  return { track, extend };
}

export function ensureSegmentsAhead(
  track: Track,
  extend: (count: number) => void,
  currentSegmentIndex: number,
): void {
  if (track.mode === "levels") return;
  const ahead = track.segments.length - currentSegmentIndex;
  if (ahead < MIN_SEGMENTS_AHEAD) extend(MIN_SEGMENTS_AHEAD - ahead + 8);
}
