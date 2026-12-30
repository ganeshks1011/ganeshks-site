import { createRng, type Heading, type Track, type Vec } from "../core";
import { cornerOffset } from "./physics";

// Autoplay bot for screenshot evidence (?auto=1, Ganesh
// 2026-12-29). Human-like turn timing: each corner gets a
// seeded gaussian offset (sigma in seconds) around the ideal
// tap point, so runs look played, not perfect. Pure logic:
// snapshot in, tap decision out; bootstrap owns the clock.

export interface AutoplayView {
  heading: Heading;
  ball: Vec;
  segmentIndex: number;
  track: Track;
  speed: number;
  turns: number;
}

export const AUTOPLAY_SIGMA_SECONDS = 0.04;

export class AutoplayBot {
  private rng: () => number;
  private plannedTurn = -1;
  private targetOffsetTiles = 0;

  constructor(
    seed: string,
    private sigmaSeconds: number = AUTOPLAY_SIGMA_SECONDS,
  ) {
    this.rng = createRng(`autoplay:${seed}`);
  }

  private gaussian(): number {
    // Box-Muller on the seeded rng.
    const u = Math.max(this.rng(), 1e-9);
    const v = this.rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  /** True when the bot taps this frame. */
  shouldTap(view: AutoplayView): boolean {
    if (view.turns !== this.plannedTurn) {
      this.plannedTurn = view.turns;
      this.targetOffsetTiles =
        this.gaussian() * this.sigmaSeconds * Math.max(view.speed, 0.1);
    }
    let best: number | null = null;
    for (let i = view.segmentIndex - 1;
      i <= view.segmentIndex + 1; i += 1) {
      const candidate = view.track.segments[i];
      if (!candidate || candidate.heading !== view.heading) continue;
      const offset = cornerOffset(candidate, view.ball);
      if (best === null || Math.abs(offset) < Math.abs(best)) {
        best = offset;
      }
    }
    return best !== null && best >= this.targetOffsetTiles;
  }
}
