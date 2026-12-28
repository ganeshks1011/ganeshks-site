// Core unit tests (PR-094/095/098/104): formatting, lifecycle
// teardown, interval registries, facing normalisation.
import { describe, expect, test } from "bun:test";
import {
  escapeHTML, fmtCountdown, fmtWait, formatCoins, seeded,
} from "../src/core/format";
import {
  ComponentBase, ControllerBase, Lifecycle, normalizeFace,
} from "../src/core/base";

describe("format", () => {
  test("escapeHTML escapes all five characters", () => {
    expect(escapeHTML(`<a href="x">'&`))
      .toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;");
  });
  test("seeded is deterministic and in [0,1)", () => {
    expect(seeded(42)).toBe(seeded(42));
    expect(seeded(42)).toBeGreaterThanOrEqual(0);
    expect(seeded(42)).toBeLessThan(1);
  });
  test("formatCoins thresholds", () => {
    expect(formatCoins(999)).toBe("999");
    expect(formatCoins(1500)).toBe("1.5k");
    expect(formatCoins(10_000)).toBe("10k");
    expect(formatCoins(1_200_000)).toBe("1.2M");
  });
  test("fmtWait bands", () => {
    expect(fmtWait(1000)).toBe("in about 5 seconds");
    expect(fmtWait(30_000)).toBe("in about 30 seconds");
    expect(fmtWait(600_000)).toBe("in about 10 minutes");
    expect(fmtWait(3_600_000 * 5)).toBe("tomorrow morning");
    expect(fmtWait(86_400_000 * 3)).toBe("in about 3 days");
  });
  test("fmtCountdown bands", () => {
    expect(fmtCountdown(0)).toBe("now");
    expect(fmtCountdown(45_000)).toBe("in 45s");
    expect(fmtCountdown(125_000)).toBe("in 2m 05s");
    expect(fmtCountdown(3_725_000)).toBe("in 1h 02m");
  });
  test("fmtCountdown tomorrow uses injected now", () => {
    const now = new Date(2026, 11, 27, 10, 0).getTime();
    const ripeAt = new Date(2026, 11, 28, 9, 30).getTime();
    expect(fmtCountdown(40 * 3_600_000, ripeAt, now)).toContain("tomorrow");
  });
});

class Probe extends Lifecycle {
  destroys = 0;
  protected onDestroy(): void { this.destroys++; }
}

describe("lifecycle", () => {
  test("destroy is idempotent", () => {
    const probe = new Probe();
    probe.destroy();
    probe.destroy();
    expect(probe.destroys).toBe(1);
    expect(probe.isDestroyed).toBe(true);
  });
  test("normalizeFace is -1|1 only", () => {
    expect(normalizeFace(-0.2)).toBe(-1);
    expect(normalizeFace(0)).toBe(1);
    expect(normalizeFace(7)).toBe(1);
  });
});

class ProbeComponent extends ComponentBase<{ n: number }> {
  renders: number[] = [];
  constructor() { super({ n: 0 }); }
  protected render(props: { n: number }): void { this.renders.push(props.n); }
  protected onDestroy(): void {}
}

describe("component base", () => {
  test("update renders, update after destroy is a no-op", () => {
    const component = new ProbeComponent();
    component.update({ n: 1 });
    component.destroy();
    component.update({ n: 2 });
    expect(component.renders).toEqual([1]);
  });
});

class ProbeController extends ControllerBase {
  ticks = 0;
  cleaned: string[] = [];
  start(): void {
    this.scheduleInterval(() => { this.ticks++; }, 5);
    this.schedule(() => { this.ticks += 100; }, 5);
  }
  addCleanup(name: string, fail = false): void {
    this.trackCleanup(() => {
      this.cleaned.push(name);
      if (fail) throw new Error(name);
    });
  }
  protected onDestroy(): void { this.cleaned.push("destroy"); }
}

describe("controller base", () => {
  test("destroy clears interval and timeout", async () => {
    const controller = new ProbeController();
    controller.start();
    controller.destroy();
    await new Promise((resolve) => setTimeout(resolve, 25));
    expect(controller.ticks).toBe(0);
  });
  test("every cleanup runs even when one throws", () => {
    const controller = new ProbeController();
    controller.addCleanup("a", true);
    controller.addCleanup("b");
    expect(() => controller.destroy()).toThrow("a");
    expect(controller.cleaned).toEqual(["a", "b", "destroy"]);
  });
  test("destroy is idempotent after a throwing cleanup", () => {
    const controller = new ProbeController();
    controller.addCleanup("a", true);
    expect(() => controller.destroy()).toThrow();
    expect(() => controller.destroy()).not.toThrow();
  });
});

import { TIPS, parseSeen, nextTip } from "../src/ui/tooltips";
describe("first-time tooltips (PR-186)", () => {
  test("parseSeen keeps only known tip ids", () => {
    expect([...parseSeen('{"seen":["coins","nope",7]}')]).toEqual(["coins"]);
  });
  test("parseSeen survives corrupt storage", () => {
    expect(parseSeen("{bad").size).toBe(0);
  });
  test("nextTip skips seen and hidden controls", () => {
    const seen = new Set([TIPS[0].id]);
    expect(nextTip(seen, () => true)?.id).toBe(TIPS[1].id);
    expect(nextTip(new Set(TIPS.map((t) => t.id)), () => true)).toBeNull();
  });
  test("every tip body is short", () => {
    expect(TIPS.every((t) => t.body.split(" ").length <= 11)).toBe(true);
  });
});
