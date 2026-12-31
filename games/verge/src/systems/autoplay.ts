import { EDGE_GRACE_TILES } from "../config";
import type { Heading, Segment, Track, Vec } from "../core";
import { cornerOffset, framePosition } from "./physics";

// Autoplay bot (Ganesh 2026-12-30: "implement autoplay that
// turns at right time so agent can play"). The v22 bot used
// human-like gaussian timing (sigma 40ms); audit showed the
// lane random-walked every corner and a late tap after an
// early turn outran the coyote window (deaths at 23m/54m on
// seeded runs). This bot turns at the right time instead:
// the tap lands exactly where the corner centreline crosses,
// so the lane on the next segment resets to zero every turn
// and never accumulates. It aims off-centre only for gems
// the centreline would miss (fork branch, star line), and
// never after slick stone, whose drift would carry the aim
// into the fork gap or off the edge. Pure logic: snapshot
// in, tap decision out; bootstrap owns the clock.

export interface AutoplayView {
  heading: Heading;
  ball: Vec;
  segmentIndex: number;
  track: Track;
  speed: number;
  turns: number;
}

// Lane kept inside the painted edge when aiming at the fork
// branch, so one simulation step of tap overshoot at tempo
// speed still lands on the branch, not past it.
const FORK_EDGE_MARGIN_TILES = 0.06;
const STAR_LINE_EDGE_MARGIN_TILES = 0.18;
// A late tap (positive target lane) is only supported while
// approaching if the current lane is near centre: the next
// segment's rectangle then carries the rider past the corner.
// Riding a negative lane, support ends at the segment end,
// so a late aim falls in the corner notch before its tap
// point. Cap the tap inside the edge grace instead; the
// star line is still within collect radius from there, and
// the fork safe side still carries the rider.
const OFF_CENTRE_LANE_TILES = 0.04;
const SIMULATION_STEP_SECONDS = 1 / 120;

// The corner the rider is aiming at: nearest segment end
// along the current heading, past the last corner tapped.
// Support may still sit on the previous segment after an
// early turn, so this is not always the segment under the
// ball; without the last-tapped guard the previous-previous
// segment end (one lane-width behind) reads as a corner
// already reached and the bot turns straight back.
function cornerSegment(
  view: AutoplayView,
  lastTappedCornerIndex: number,
): Segment | null {
  let best: Segment | null = null;
  let bestDistance = Infinity;
  for (let i = view.segmentIndex - 1;
    i <= view.segmentIndex + 1; i += 1) {
    const candidate = view.track.segments[i];
    if (!candidate || candidate.heading !== view.heading) continue;
    if (candidate.index <= lastTappedCornerIndex) continue;
    const distance = Math.abs(cornerOffset(candidate, view.ball));
    if (distance < bestDistance) {
      bestDistance = distance;
      best = candidate;
    }
  }
  return best;
}

// Lane to hold on the segment after the corner. Turning at
// corner offset x sets that lane to x, so the target lane
// is also the tap point. Centreline (0) unless gems sit
// where the centreline cannot reach them.
function targetLane(corner: Segment, next: Segment | undefined): number {
  if (!next || corner.modifier === "slick") return 0;
  const half = next.width / 2;
  if (next.modifier === "fork") {
    const side = Math.sign(next.variant || 1);
    return side * (half - FORK_EDGE_MARGIN_TILES);
  }
  if (next.modifier === "sparks") {
    // A corner star on the same segment pays more than the
    // star line and sits on the centreline; stay centred.
    if (next.sparks.some((star) => star.corner)) return 0;
    const starLane = next.sparks[0]?.lane ?? 0;
    const limit = half - STAR_LINE_EDGE_MARGIN_TILES;
    return Math.max(-limit, Math.min(limit, starLane));
  }
  return 0;
}

export class AutoplayBot {
  private lastTappedCornerIndex = -1;

  /** True when the bot taps this frame. */
  shouldTap(view: AutoplayView): boolean {
    // A fresh run restarts segment indices; forget the old
    // run's corners so its first corner can be tapped.
    if (view.segmentIndex + 1 < this.lastTappedCornerIndex) {
      this.lastTappedCornerIndex = -1;
    }
    const corner = cornerSegment(view, this.lastTappedCornerIndex);
    if (!corner) return false;
    const next = view.track.segments[corner.index + 1];
    let target = targetLane(corner, next);
    const lane = framePosition(corner, view.ball).lane;
    if (lane < -OFF_CENTRE_LANE_TILES) {
      const latestSafeTap = EDGE_GRACE_TILES
        - view.speed * SIMULATION_STEP_SECONDS;
      target = Math.min(target, latestSafeTap);
    }
    if (cornerOffset(corner, view.ball) < target) return false;
    this.lastTappedCornerIndex = corner.index;
    return true;
  }
}
