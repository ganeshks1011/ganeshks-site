import { describe, expect, test } from "bun:test";
import { createTrack, AutoplayBot } from "../src/systems";
import type { AutoplayView } from "../src/systems";

// Autoplay bot: deterministic seeded timing, taps near corners.

function view(ballU: number, turns = 0): AutoplayView {
  const { track } = createTrack("endless", 1, "auto-test");
  return {
    heading: "u",
    ball: { u: ballU, v: 0 },
    segmentIndex: 0,
    track,
    speed: 2.8,
    turns,
  };
}

describe("autoplay bot", () => {
  test("does not tap far from the first corner", () => {
    const bot = new AutoplayBot("auto-1");
    expect(bot.shouldTap(view(0))).toBe(false);
  });

  test("taps at or just past the corner", () => {
    const bot = new AutoplayBot("auto-1");
    const first = view(0).track.segments[0]!;
    expect(bot.shouldTap(view(first.length + 0.5))).toBe(true);
  });

  test("same seed plans the same tap point", () => {
    const first = view(0).track.segments[0]!;
    const tapPoint = (seed: string): number => {
      const bot = new AutoplayBot(seed);
      for (let u = 0; u < first.length + 1; u += 0.01) {
        if (bot.shouldTap(view(u))) return u;
      }
      return Infinity;
    };
    expect(tapPoint("auto-1")).toBe(tapPoint("auto-1"));
  });
});
