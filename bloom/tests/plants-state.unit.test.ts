// Unit tests for the plant catalogue and land/state rules
// (PR-011..PR-016, PR-020..PR-024). One assert per test where practical.
// Run: bun test tests/plants-state.unit.test.ts
import { describe, expect, test } from "bun:test";
import {
  CROPS, cropKeysForSheet, displayName, glossOf, groupCounts,
  badgeWordFor, groupOf, harvestsFor, harvestsLeft, needsText,
  validateCatalogue,
} from "../src/plants/catalog";
import {
  EXPANSION, LEVEL_TIERS, freshState, gardenTierForPlots, priceFor,
} from "../src/state/land";
import { ATLAS_FRAMES } from "../src/assets/atlas.generated";
import { GROW_LABELS, GROW_TIERS, realGrowMs } from "../src/systems/growth";
import { initProgression, registerProgression } from "../src/game/progression";

describe("fresh garden (PR-011)", () => {
  const fresh = freshState(1_000_000);

  test("starts with 9 plots", () => {
    expect(fresh.cells.length).toBe(9);
  });

  test("starts with 60 coins", () => {
    expect(fresh.coins).toBe(60);
  });

  test("three ripe, three young, three empty", () => {
    const stages = fresh.cells.map((c) => c.stage).sort();
    expect(stages).toEqual([
      "empty", "empty", "empty", "ripe", "ripe", "ripe",
      "young", "young", "young",
    ]);
  });

  test("first plot is affordable before any sale", () => {
    expect(fresh.coins).toBeGreaterThanOrEqual(priceFor(9));
  });

  test("sell, buy, plant fits in the first session budget", () => {
    const ripeValue = fresh.cells
      .filter((c) => c.stage === "ripe" && c.crop)
      .reduce((sum, c) => sum + CROPS[c.crop as string].sell, 0);
    expect(fresh.coins + ripeValue)
      .toBeGreaterThanOrEqual(priceFor(9) + CROPS.ichigo.cost);
  });

  test("young crops ripen within 45-75 seconds", () => {
    const waits = fresh.cells
      .filter((c) => c.stage === "young")
      .map((c) => (c.ripeAt as number) - 1_000_000);
    expect(waits).toEqual([45_000, 60_000, 75_000]);
  });
});

describe("frontier expansion (PR-012)", () => {
  test("first buy is the front cell (2,3)", () => {
    expect(EXPANSION[0]).toEqual([2, 3]);
  });

  test("no duplicate expansion cells", () => {
    const keys = new Set(EXPANSION.map(([c, r]) => `${c},${r}`));
    expect(keys.size).toBe(EXPANSION.length);
  });

  test("every expansion cell touches the owned garden", () => {
    const owned = new Set<string>();
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) owned.add(`${col},${row}`);
    }
    let detached = 0;
    for (const [col, row] of EXPANSION) {
      const touches = [[1, 0], [-1, 0], [0, 1], [0, -1]]
        .some(([dc, dr]) => owned.has(`${col + dc},${row + dr}`));
      if (!touches) detached++;
      owned.add(`${col},${row}`);
    }
    expect(detached).toBe(0);
  });

  test("expansion continues well past 100 plots", () => {
    expect(EXPANSION.length).toBeGreaterThan(500);
  });

  test("plot prices at the measured tiers", () => {
    expect([priceFor(9), priceFor(99), priceFor(100)])
      .toEqual([40, 1785, 1810]);
  });
});

describe("levels (PR-013)", () => {
  test("tiers are the eight square milestones", () => {
    expect([...LEVEL_TIERS]).toEqual([9, 16, 25, 36, 49, 64, 81, 100]);
  });

  test("boundary plot counts map to levels", () => {
    const counts = [9, 15, 16, 24, 25, 35, 36, 48, 49, 63, 64, 80, 81, 99, 100, 101];
    expect(counts.map(gardenTierForPlots))
      .toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8]);
  });
});

describe("catalogue (PR-020/PR-021)", () => {
  test("validator reports no errors", () => {
    expect(validateCatalogue()).toEqual([]);
  });

  test("six groups with the measured sizes", () => {
    expect(groupCounts()).toEqual({
      flower: 22, veg: 24, fruit: 16, herb: 11, tree: 14, water: 9,
    });
  });

  test("seed sheet excludes the special plant", () => {
    expect(cropKeysForSheet()).not.toContain("sakura_ajisai");
  });

  test("every sheet plant has a unique sprite in the atlas", () => {
    const missing = cropKeysForSheet()
      .filter((k) => !ATLAS_FRAMES[CROPS[k].sprite]);
    expect(missing).toEqual([]);
  });

  test("groupOf is total over the sheet", () => {
    const groups = new Set(["flower", "veg", "fruit", "herb", "tree", "water"]);
    expect(cropKeysForSheet().every((k) => groups.has(groupOf(k)))).toBe(true);
  });

  test("compound names render Name · Gloss once", () => {
    expect(displayName("tsutsuji")).toBe("Tsutsuji · Azalea");
  });

  test("gloss already in the name is not repeated", () => {
    expect(displayName("suiren")).toBe("Suiren · Water Lily");
  });

  test("plain names gain their gloss", () => {
    expect(displayName("ichigo")).toBe("Ichigo · Strawberry");
  });

  test("only the loanword allowlist has gloss equal to name", () => {
    const equal = cropKeysForSheet()
      .filter((k) => glossOf(k) === CROPS[k].name);
    expect(equal.sort()).toEqual(["okra", "tomato_jp"]);
  });

  test("lifetime sell exceeds seed cost for every sheet plant", () => {
    const losing = cropKeysForSheet()
      .filter((k) => CROPS[k].sell * harvestsFor(k) <= CROPS[k].cost);
    expect(losing).toEqual([]);
  });
});

describe("habitats (PR-022)", () => {
  test("rice needs a paddy", () => {
    expect(CROPS.rice.needs).toBe("paddy");
  });

  test("edamame grows on normal soil", () => {
    expect(CROPS.edamame.needs).toBeUndefined();
  });

  test("hard needs are pond, paddy, or channel only", () => {
    const needs = new Set(
      Object.values(CROPS).map((c) => c.needs).filter(Boolean),
    );
    expect([...needs].sort()).toEqual(["irrigation", "paddy", "pond"]);
  });

  test("player copy says channel, never irrigation", () => {
    expect(needsText(CROPS.wasabi)).toBe("Needs channel nearby");
  });
});

describe("perennials (PR-024)", () => {
  test("41 perennials harvest 3-5 times", () => {
    const totals = cropKeysForSheet()
      .map(harvestsFor).filter((h) => h > 1);
    expect(totals.length).toBe(41);
    expect(Math.min(...totals)).toBe(3);
    expect(Math.max(...totals)).toBe(5);
  });

  test("missing counter defaults to the full total", () => {
    expect(harvestsLeft({ crop: "ichigo" })).toBe(5);
  });

  test("corrupt counter above the total is clamped", () => {
    expect(harvestsLeft({ crop: "ichigo", harvestsLeft: 99 })).toBe(5);
  });

  test("corrupt negative counter is clamped to resting", () => {
    expect(harvestsLeft({ crop: "ichigo", harvestsLeft: -2 })).toBe(0);
  });

  test("annuals report one harvest", () => {
    expect(harvestsLeft({ crop: "kabocha", harvestsLeft: 0 })).toBe(1);
  });
});

describe("growth tiers (PR-016)", () => {
  test("13 named tiers from 10 seconds to 2 days", () => {
    expect(GROW_TIERS.length).toBe(13);
    expect(GROW_TIERS[0]).toBe(10_000);
    expect(GROW_TIERS[12]).toBe(48 * 3600_000);
    expect(GROW_LABELS.length).toBe(13);
  });

  test("every plant maps inside the tier bounds", () => {
    const outside = cropKeysForSheet().filter((k) => {
      const ms = realGrowMs(CROPS[k]);
      return ms < 10_000 || ms > 48 * 3600_000;
    });
    expect(outside).toEqual([]);
  });

  test("later unlocks never grow faster than earlier ones", () => {
    const byUnlock = cropKeysForSheet()
      .sort((a, b) => CROPS[a].unlock - CROPS[b].unlock)
      .map((k) => realGrowMs(CROPS[k]));
    const monotonic = byUnlock.every(
      (ms, i) => i === 0 || ms >= byUnlock[i - 1],
    );
    expect(monotonic).toBe(true);
  });
});

describe("unlocks (PR-014)", () => {
  function progression(plots: number, grownEver: string[] = []) {
    const ctx: Record<string, unknown> = {
      destroyListeners: () => {},
      S: {
        cells: Array.from({ length: plots }, (_, i) => ({
          col: i % 10, row: Math.floor(i / 10), crop: null, stage: "empty",
        })),
        grownEver,
        grandfathered: [],
      },
    };
    registerProgression(ctx as never);
    initProgression(ctx as never);
    return ctx as Record<string, (...args: never[]) => unknown>;
  }

  test("starter plants are unlocked in a fresh garden", () => {
    const ctx = progression(9);
    expect(ctx.isUnlocked("ichigo" as never)).toBe(true);
  });

  test("edamame stays locked below its plot threshold", () => {
    const ctx = progression(9);
    expect(ctx.isUnlocked("edamame" as never)).toBe(false);
  });

  test("lock reason names the plot threshold first", () => {
    const ctx = progression(9);
    expect(ctx.unlockReason("edamame" as never)).toBe("Edamame · 12 plots");
  });

  test("predecessors unlock earlier than the plant they gate", () => {
    const ctx = progression(9);
    const preds = ctx.predecessors("bamboo_crop" as never) as string[];
    expect(preds.every((p) => CROPS[p].unlock < CROPS.bamboo_crop.unlock))
      .toBe(true);
  });

  test("predecessor lists are pinned for base unlocks", () => {
    const ctx = progression(9);
    expect(ctx.predecessors("edamame" as never))
      .toEqual(["kabocha", "hanamizuki", "sakura_pink"]);
    expect(ctx.predecessors("lotus" as never))
      .toEqual(["kosumosu", "shiso", "edamame"]);
    expect(ctx.predecessors("rainbow_ajisai" as never))
      .toEqual(["fuji", "moonflower", "tsubaki"]);
  });

  test("growing breadth unlocks the whole sheet at 100 plots", () => {
    const grown = Object.keys(CROPS).slice(0, 60);
    const ctx = progression(100, grown);
    const locked = cropKeysForSheet()
      .filter((k) => !ctx.isUnlocked(k as never));
    expect(locked).toEqual([]);
  });

  test("rice plants only on a paddy", () => {
    const ctx = progression(100, Object.keys(CROPS).slice(0, 60));
    const types = ["soil", "pond", "paddy", "irrigation"];
    const allowed = types.filter(
      (type) => (ctx.canPlant(
        { col: 0, row: 0, type } as never, "rice" as never,
      ) as { ok: boolean }).ok,
    );
    expect(allowed).toEqual(["paddy"]);
  });

  test("edamame plants on soil, not on a pond", () => {
    const ctx = progression(100, Object.keys(CROPS).slice(0, 60));
    const soil = ctx.canPlant(
      { col: 0, row: 0, type: "soil" } as never, "edamame" as never,
    ) as { ok: boolean };
    const pond = ctx.canPlant(
      { col: 0, row: 0, type: "pond" } as never, "edamame" as never,
    ) as { ok: boolean };
    expect([soil.ok, pond.ok]).toEqual([true, false]);
  });
});

describe("P1 batch A gaps (PR-012/013/021/023/024)", () => {
  const fresh = freshState(1_000_000);
  test("frontier choice must be unowned and edge-adjacent", async () => {
    const { isBuyableFrontier, nextFrontierCell } =
      await import("../src/state/land");
    expect(isBuyableFrontier(fresh.cells, { col: 2, row: 3 })).toBe(true);
    expect(isBuyableFrontier(fresh.cells, { col: 0, row: 0 })).toBe(false);
    expect(isBuyableFrontier(fresh.cells, { col: 3, row: 3 })).toBe(false);
    expect(nextFrontierCell(fresh.cells)).toEqual({ col: 2, row: 3 });
  });
  test("level progress is full at and past 100 plots", async () => {
    const { levelProgressForPlots } = await import("../src/state/land");
    expect([levelProgressForPlots(9), levelProgressForPlots(100),
      levelProgressForPlots(150)]).toEqual([0, 1, 1]);
  });
  test("search text carries gloss, condition and habitat words", async () => {
    const { plantSearchText } = await import("../src/plants/catalog");
    expect(plantSearchText("lotus", ["Frog"])).toContain("frog");
    expect(plantSearchText("lotus")).toContain("pond");
    expect(plantSearchText("ichigo")).toContain("strawberry");
  });
  function progressionWith(cells: unknown[]) {
    const ctx: Record<string, unknown> = {
      destroyListeners: () => {},
      S: { cells, grownEver: [], grandfathered: [] },
    };
    registerProgression(ctx as never);
    initProgression(ctx as never);
    return ctx as Record<string, (...args: never[]) => unknown>;
  }
  const cell = (col: number, row: number, crop: string | null,
    stage = "young", extra: Record<string, unknown> = {}) =>
    ({ col, row, crop, stage, ...extra });
  test("soilchem never bonuses", () => {
    const cells = [cell(0, 0, "akajiso", "ripe")];
    const ctx = progressionWith(cells);
    expect(ctx.conditionMetFor(cells[0] as never, "akajiso" as never))
      .toBe(false);
  });
  test("pollinator needs diverse flower neighbours, not any crops", () => {
    const cells = [cell(1, 1, "sakura_pink"), cell(0, 1, "kabocha"),
      cell(2, 1, "edamame")];
    const ctx = progressionWith(cells);
    expect(ctx.conditionMetFor(cells[0] as never, "sakura_pink" as never))
      .toBe(false);
  });
  test("rotation reads the previous crop on the plot", () => {
    const rotated = cell(0, 0, null, "empty", { prevCrop: "ajisai" });
    const same = cell(1, 0, null, "empty", { prevCrop: "daikon" });
    const ctx = progressionWith([rotated, same]);
    expect(ctx.conditionMetFor(rotated as never, "jagaimo" as never))
      .toBe(true);
    expect(ctx.conditionMetFor(same as never, "jagaimo" as never))
      .toBe(false);
  });
  test("migrateHarvests restores the counter invariant", () => {
    const cells = [cell(0, 0, "ichigo", "young",
      { harvestsLeft: 99, harvestsUsed: -94 })];
    const ctx = progressionWith(cells);
    ctx.migrateHarvests();
    expect([cells[0].harvestsLeft, cells[0].harvestsUsed]).toEqual([5, 0]);
  });
  test("unknown seed cannot plant and does not crash", () => {
    const ctx = progressionWith([cell(0, 0, null, "empty")]);
    const result = ctx.canPlant(
      { col: 0, row: 0 } as never, "nope" as never) as { ok: boolean };
    expect(result.ok).toBe(false);
  });
});

describe("seed badge word (reviewer b20261228-3 P1)", () => {
  test("every crop badge word is short enough for the pill", () => {
    const words = Object.values(CROPS).map((c) => badgeWordFor(c));
    expect(words.every((w) => w.length >= 3 && w.length <= 8)).toBe(true);
  });
  test("needs win over condition on the badge", () => {
    expect(badgeWordFor(CROPS.lotus)).toBe("pond");
    expect(badgeWordFor(CROPS.rice)).toBe("paddy");
    expect(badgeWordFor(CROPS.wasabi)).toBe("channel");
  });
  test("condition word decodes the glyph", () => {
    expect(badgeWordFor(CROPS.ichigo)).toBe("moist");
    expect(badgeWordFor(CROPS.kabocha)).toBe("sun");
  });
});
