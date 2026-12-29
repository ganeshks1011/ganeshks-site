import { describe, expect, test } from "bun:test";
import { FpsGovernor } from "../src/governor";
import { evaluateBudget } from "../src/budget";
import {
  TIERS,
  cappedPixelRatio,
  tierAbove,
  tierBelow,
} from "../src/tiers";
import type { FrameStats, TierChange } from "../src/types";

/** Feed frames at a fixed duration; return every tier change. */
function runFrames(
  governor: FpsGovernor,
  frameMs: number,
  seconds: number,
  startAt = 0,
): { changes: TierChange[]; endedAt: number } {
  const changes: TierChange[] = [];
  let now = startAt;
  const frames = Math.floor((seconds * 1000) / frameMs);
  for (let i = 0; i < frames; i += 1) {
    now += frameMs;
    const change = governor.sample(frameMs, now);
    if (change) changes.push(change);
  }
  return { changes, endedAt: now };
}

describe("tiers", () => {
  test("balanced caps DPR at 1.5", () => {
    expect(TIERS.balanced.maxPixelRatio).toBe(1.5);
  });

  test("fast caps DPR at 1", () => {
    expect(TIERS.fast.maxPixelRatio).toBe(1);
  });

  test("cappedPixelRatio clamps a DPR 3 phone", () => {
    expect(cappedPixelRatio(3, "balanced")).toBe(1.5);
  });

  test("cappedPixelRatio never goes below 1", () => {
    expect(cappedPixelRatio(0.5, "fast")).toBe(1);
  });

  test("ladder walks one step at a time", () => {
    expect(tierBelow("cinematic")).toBe("balanced");
    expect(tierBelow("balanced")).toBe("fast");
    expect(tierBelow("fast")).toBeNull();
    expect(tierAbove("fast")).toBe("balanced");
    expect(tierAbove("cinematic")).toBeNull();
  });

  test("fast tier disables transparency and post", () => {
    expect(TIERS.fast.transparency).toBe(false);
    expect(TIERS.fast.postProcessing).toBe(false);
  });
});

describe("FpsGovernor", () => {
  test("holds tier at a steady 60fps", () => {
    const governor = new FpsGovernor("balanced");
    const { changes } = runFrames(governor, 16.7, 10);
    expect(changes).toEqual([]);
    expect(governor.currentTier).toBe("balanced");
  });

  test("steps down after sustained slow frames", () => {
    const governor = new FpsGovernor("balanced");
    const { changes } = runFrames(governor, 33, 4);
    expect(changes.length).toBeGreaterThanOrEqual(1);
    expect(changes[0]).toEqual({
      from: "balanced",
      to: "fast",
      reason: "governor-down",
    });
  });

  test("a single hitch never flips quality", () => {
    const governor = new FpsGovernor("balanced");
    let now = 0;
    const changes: TierChange[] = [];
    for (let i = 0; i < 600; i += 1) {
      const frameMs = i === 300 ? 250 : 16.7; // one big hitch
      now += frameMs;
      const change = governor.sample(frameMs, now);
      if (change) changes.push(change);
    }
    expect(changes).toEqual([]);
  });

  test("steps up only after long sustained headroom", () => {
    const governor = new FpsGovernor("fast");
    const short = runFrames(governor, 8, 2);
    expect(short.changes).toEqual([]);
    const long = runFrames(governor, 8, 8, short.endedAt);
    expect(long.changes[0]?.to).toBe("balanced");
    expect(long.changes[0]?.reason).toBe("governor-up");
  });

  test("cooldown prevents immediate re-flip after a change", () => {
    const governor = new FpsGovernor("cinematic");
    // Very slow: would step down twice without cooldown.
    const { changes } = runFrames(governor, 50, 3.5);
    expect(changes.length).toBe(1);
  });

  test("never steps below fast", () => {
    const governor = new FpsGovernor("fast");
    const { changes } = runFrames(governor, 50, 10);
    expect(changes).toEqual([]);
    expect(governor.currentTier).toBe("fast");
  });

  test("manual setTier jumps and reports", () => {
    const governor = new FpsGovernor("balanced");
    expect(governor.setTier("cinematic", 1000)).toEqual({
      from: "balanced",
      to: "cinematic",
      reason: "manual",
    });
    expect(governor.setTier("cinematic", 2000)).toBeNull();
  });

  test("tab-hidden gap does not poison the EMA", () => {
    const governor = new FpsGovernor("balanced");
    governor.trackFrame(16);
    governor.trackFrame(5000);
    expect(governor.smoothedFrameMs).toBeLessThan(30);
  });

  test("ignores invalid frame samples", () => {
    const governor = new FpsGovernor("balanced");
    expect(governor.sample(0, 100)).toBeNull();
    expect(governor.sample(Number.NaN, 200)).toBeNull();
  });
});

describe("evaluateBudget", () => {
  const healthy: FrameStats = {
    fps: 60,
    frameMs: 16,
    drawCalls: 42,
    triangles: 90_000,
    pixelRatio: 1.5,
    tier: "balanced",
  };

  test("healthy stats pass", () => {
    expect(evaluateBudget(healthy).withinBudget).toBe(true);
  });

  test("draw calls over 100 fail", () => {
    const report = evaluateBudget({ ...healthy, drawCalls: 140 });
    expect(report.withinBudget).toBe(false);
    expect(report.violations[0]).toContain("draw calls");
  });

  test("DPR over cap fails", () => {
    const report = evaluateBudget({ ...healthy, pixelRatio: 3 });
    expect(report.violations.some((v) => v.includes("pixel ratio"))).toBe(
      true,
    );
  });
});
