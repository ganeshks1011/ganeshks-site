import { paletteForIndex } from "../config";
import type { Palette } from "../config";
import { clamp, lerpColor } from "../core";

const TRANSITION_SECONDS = 0.6;

// Smooth palette shifts: current colors ease toward the target
// palette instead of snapping every 10 points.
export class PaletteState {
  private from: Palette;
  private to: Palette;
  private t = 1;
  current: Palette;

  constructor(index: number) {
    this.from = paletteForIndex(index);
    this.to = this.from;
    this.current = this.from;
  }

  setIndex(index: number): void {
    const target = paletteForIndex(index);
    if (target === this.to) return;
    this.from = this.current;
    this.to = target;
    this.t = 0;
  }

  snap(index: number): void {
    this.from = paletteForIndex(index);
    this.to = this.from;
    this.current = this.from;
    this.t = 1;
  }

  update(dt: number): Palette {
    if (this.t < 1) {
      this.t = clamp(this.t + dt / TRANSITION_SECONDS, 0, 1);
      const eased = this.t * this.t * (3 - 2 * this.t);
      this.current = {
        a: lerpColor(this.from.a, this.to.a, eased),
        b: lerpColor(this.from.b, this.to.b, eased),
        bg1: lerpColor(this.from.bg1, this.to.bg1, eased),
        bg2: lerpColor(this.from.bg2, this.to.bg2, eased),
      };
    }
    return this.current;
  }
}
