import { EDGE_GRACE_TILES } from "../config";
import type { Segment, Track, Vec } from "../core";
import { supportZones } from "./modifiers";

// Support physics. The ribbon is the union of segment rectangles
// in uv space. The ball is supported while its centre is inside
// that union, expanded by a small grace so a near-edge ride tips
// off exactly where the player sees it tip. Lane offset persists
// through turns because position is continuous: turning early or
// late is what sets the next lane. That is the game.

export interface FramePosition {
  along: number;
  lane: number;
}

export function framePosition(segment: Segment, point: Vec): FramePosition {
  if (segment.heading === "u") {
    return {
      along: point.u - segment.start.u,
      lane: point.v - segment.start.v,
    };
  }
  return {
    along: point.v - segment.start.v,
    lane: point.u - segment.start.u,
  };
}

export interface Support {
  supported: boolean;
  segment: Segment | null;
  along: number;
  lane: number;
  // Distance to the nearest true edge; negative past the edge.
  edgeDistance: number;
}

const NO_SUPPORT: Support = {
  supported: false,
  segment: null,
  along: 0,
  lane: 0,
  edgeDistance: -1,
};

export function supportAt(
  track: Track,
  point: Vec,
  timeSeconds: number,
  nearSegmentIndex: number,
  graceTiles: number = EDGE_GRACE_TILES,
): Support {
  let best: Support = NO_SUPPORT;
  const from = Math.max(0, nearSegmentIndex - 2);
  const to = Math.min(track.segments.length - 1, nearSegmentIndex + 3);
  for (let i = from; i <= to; i += 1) {
    const segment = track.segments[i]!;
    const frame = framePosition(segment, point);
    if (frame.along < -graceTiles || frame.along > segment.length + graceTiles) {
      continue;
    }
    for (const [zoneMin, zoneMax] of supportZones(
      segment, frame.along, timeSeconds)) {
      const edgeDistance = Math.min(
        frame.lane - zoneMin,
        zoneMax - frame.lane,
      );
      if (edgeDistance >= -graceTiles && edgeDistance > best.edgeDistance) {
        best = {
          supported: true,
          segment,
          along: frame.along,
          lane: frame.lane,
          edgeDistance,
        };
      }
    }
  }
  return best;
}

// Signed offset from the corner at the end of this segment, in
// tiles: negative is early, positive is late. Turn quality and
// the early/late death feedback both read this.
export function cornerOffset(segment: Segment, point: Vec): number {
  return framePosition(segment, point).along - segment.length;
}
