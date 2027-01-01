// Unit tests for gameplay systems: market (ambient, PR-040), growth
// ceiling + dev-fast guard (PR-016/PR-017), dog deterrence scope
// (PR-042), request animal lookup (PR-043). One assert per test.
// Run: bun test tests/systems.unit.test.ts
import { describe, expect, test } from "bun:test";
import { readFileSync } from "fs";
import { CROPS } from "../src/plants/catalog";
import { animalByKind } from "../src/game/requests";
import {
  GROW_TIERS, MAX_GROW_MS, cappedGrowMs, growMsFor, isDevFastFlag,
  realGrowMs,
} from "../src/systems/growth";
import {
  MARKET_MS, marketOfferAt, marketPremiumFor, seedCostFor,
  sellPriceForCrop,
} from "../src/systems/market";
import { dogDetersPest, nibbleCut, pestWindow } from "../src/systems/pests";
import { addHearts, canFeed, canPet, petHit, sanitizePetName } from "../src/systems/pets";

const src = (path: string) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("growth ceiling (PR-016/PR-023)", () => {
  test("slowest tier is exactly two days", () => {
    expect(Math.max(...GROW_TIERS)).toBe(MAX_GROW_MS);
  });
  test("habitat slowdown never pushes growth past two days", () => {
    expect(cappedGrowMs(MAX_GROW_MS, 1.25)).toBe(MAX_GROW_MS);
  });
  test("habitat slowdown still applies below the ceiling", () => {
    expect(cappedGrowMs(24 * 3600e3, 1.15)).toBe(Math.round(24 * 3600e3 * 1.15));
  });
  test("every catalogue plant grows within two days at worst factor", () => {
    const worst = Math.max(...Object.values(CROPS).map(
      (crop) => growMsFor(crop, 1.25, false)));
    expect(worst).toBeLessThanOrEqual(MAX_GROW_MS);
  });
  test("every catalogue plant tier is at most two days", () => {
    const worst = Math.max(...Object.values(CROPS).map(realGrowMs));
    expect(worst).toBeLessThanOrEqual(MAX_GROW_MS);
  });
});

describe("dev-fast guard (PR-017)", () => {
  test("only the explicit local flag value enables dev-fast", () => {
    expect(isDevFastFlag("1")).toBe(true);
  });
  test("missing local flag does not enable dev-fast", () => {
    expect(isDevFastFlag(null)).toBe(false);
  });
  test("a shared-link value does not enable dev-fast", () => {
    expect(isDevFastFlag("fast")).toBe(false);
  });
  test("real growth ignores proto pace without the local flag", () => {
    expect(growMsFor(CROPS.ichigo, 1, false)).toBe(realGrowMs(CROPS.ichigo));
  });
  test("proto pace applies only when dev-fast is active", () => {
    expect(growMsFor(CROPS.ichigo, 1, true)).toBe(CROPS.ichigo.grow);
  });
  test("game code no longer branches on state.proto", () => {
    const game = ["src/game/actions.ts", "src/game/progression.ts",
      "src/game/requests.ts"].map(src).join("\n");
    expect(game.includes("S.proto")).toBe(false);
  });
});

describe("ambient market (PR-040/PR-018)", () => {
  const eligible = ["ichigo", "ajisai", "kabocha"];
  test("offer is deterministic for the same moment", () => {
    const now = MARKET_MS * 100 + 60e3;
    expect(marketOfferAt(now, eligible, () => true))
      .toEqual(marketOfferAt(now, eligible, () => true));
  });
  test("deal lasts 20-30 minutes inside the cycle", () => {
    const durations = new Set<number>();
    for (let win = 0; win < 500; win++) {
      const offer = marketOfferAt(win * MARKET_MS, eligible, () => true);
      if (offer) durations.add(offer.dur / 60e3);
    }
    expect(Math.min(...durations)).toBeGreaterThanOrEqual(20);
  });
  test("gap in the cycle has no offer and costs nothing", () => {
    const offer = marketOfferAt(MARKET_MS * 100, eligible, () => true)!;
    expect(marketOfferAt(offer.endsAt + 1, eligible, () => true)).toBeNull();
  });
  test("discount seed cost floors at one coin", () => {
    const offer = { crop: "wildflower", kind: "discount" as const, win: 0,
      startsAt: 0, endsAt: 1, dur: 1, pct: 40 };
    expect(seedCostFor("wildflower", offer)).toBe(1);
  });
  test("premium applies only to the deal crop", () => {
    const offer = { crop: "ichigo", kind: "premium" as const, win: 0,
      startsAt: 0, endsAt: 1, dur: 1, pct: 50 };
    expect(marketPremiumFor("ajisai", offer)).toBe(0);
  });
  test("premium sell price is base plus half, rounded", () => {
    const offer = { crop: "ichigo", kind: "premium" as const, win: 0,
      startsAt: 0, endsAt: 1, dur: 1, pct: 50 };
    expect(sellPriceForCrop("ichigo", offer))
      .toBe(Math.round(CROPS.ichigo.sell * 1.5));
  });
  test("market sheet shows no countdown", () => {
    expect(src("src/ui/marketSheet.ts").includes("marketCountdown")).toBe(false);
  });
  test("market sheet never marks the badge urgent", () => {
    expect(src("src/ui/marketSheet.ts").includes("urgent:false")).toBe(true);
  });
  test("market sheet constructs no notification", () => {
    expect(src("src/ui/marketSheet.ts").includes("new Notification")).toBe(false);
  });
  test("market sheet has no timer-pressure copy", () => {
    expect(/timer ends|Too late for this deal/.test(
      src("src/ui/marketSheet.ts"))).toBe(false);
  });
  test("daily grid grants no packet", () => {
    expect(src("src/ui/orderDaily.ts").includes("dailyDone")).toBe(false);
  });
});

describe("no demand-cap penalty (PR-027/PR-015)", () => {
  test("demand value is the plain sell value", () => {
    expect(src("src/ui/marketSheet.ts"))
      .toContain("return ctx.sellValue(cell)};");
  });
  test("no capped-value discount remains", () => {
    expect(src("src/ui/marketSheet.ts").includes("sellValue(cell)*.8"))
      .toBe(false);
  });
  test("previewed sell price always clears seed cost plus one", () => {
    const worst = Math.min(...Object.keys(CROPS)
      .map((key) => sellPriceForCrop(key, null) - CROPS[key].cost));
    expect(worst).toBeGreaterThanOrEqual(1);
  });
  test("worst pest nibble still leaves the profit floor reachable", () => {
    expect(nibbleCut({ nibble: 3, nibbled: true })).toBe(30);
  });
});

describe("dog deterrence scope (PR-042/PR-033)", () => {
  const outcomes = (kind: "rodent" | "boar") => {
    const seen = new Set<boolean>();
    for (let win = 0; win < 40; win++)
      for (let col = 0; col < 10; col++)
        seen.add(dogDetersPest(kind, col, col % 4, win));
    return seen;
  };
  test("dog deters some rodent pressure", () => {
    expect(outcomes("rodent").has(true)).toBe(true);
  });
  test("rodents remain reachable despite the resident dog", () => {
    expect(outcomes("rodent").has(false)).toBe(true);
  });
  test("dog deters some boar pressure", () => {
    expect(outcomes("boar").has(true)).toBe(true);
  });
  test("boar remain reachable despite the resident dog", () => {
    expect(outcomes("boar").has(false)).toBe(true);
  });
  test("dog does not deter other pests", () => {
    expect(dogDetersPest("aphid", 0, 0, 0)).toBe(false);
  });
  test("coverage is stable inside one pest window", () => {
    const now = pestWindow(123456789) * 6 * 3600e3;
    expect(dogDetersPest("rodent", 3, 2, pestWindow(now + 60e3)))
      .toBe(dogDetersPest("rodent", 3, 2, pestWindow(now)));
  });
});

describe("request animals (PR-043)", () => {
  test("cat request reads the cat, not the dog", () => {
    expect(animalByKind("cat").kind).toBe("cat");
  });
  test("rabbit request reads the rabbit, not the tanuki", () => {
    expect(animalByKind("rabbit").kind).toBe("rabbit");
  });
  test("cat favourites include shiso", () => {
    expect(animalByKind("cat").fav).toContain("shiso");
  });
  test("rabbit favourites include leafy greens", () => {
    expect(animalByKind("rabbit").fav).toContain("mizuna");
  });
  test("requests use kind lookup, not catalogue indexes", () => {
    expect(/ANIMALS\[\d\]/.test(src("src/game/requests.ts"))).toBe(false);
  });
});

describe("P1 batch A gaps (PR-015/041)", () => {
  test("nibble cut is exactly 0/10/20/30 even for corrupt counters", async () => {
    const { nibbleLevel } = await import("../src/systems/pests");
    expect([nibbleLevel({ nibble: 2.7 }), nibbleLevel({ nibble: -1 }),
      nibbleLevel({ nibble: Number.NaN, nibbled: true }),
      nibbleLevel({ nibble: 99 })]).toEqual([2, 0, 1, 3]);
  });
  test("unknown pest kind is recognised as unknown", async () => {
    const { isPestKind } = await import("../src/systems/pests");
    expect([isPestKind("rodent"), isPestKind("dragon"),
      isPestKind(undefined)]).toEqual([true, false, false]);
  });
  test("profit floor clears cost for every plant, free seed included", async () => {
    const { profitFloorFor } = await import("../src/systems/market");
    const worst = Math.min(...Object.keys(CROPS)
      .map((key) => profitFloorFor(key) - CROPS[key].cost));
    expect(worst).toBeGreaterThanOrEqual(1);
  });
  test("buyLand validates the frontier choice before charging", () => {
    expect(src("src/game/actions.ts")).toContain("isBuyableFrontier");
  });
  test("level_up fires on a tier crossing buy", () => {
    expect(src("src/game/actions.ts")).toContain("track('level_up'");
  });
  test("Next rows route by kind, not label text", () => {
    const actions = src("src/game/actions.ts");
    expect(actions.includes("/request/.test(label)")).toBe(false);
    expect(actions).toContain("row.kind==='milestone'");
  });
  test("bulk planting includes resting plots", () => {
    expect(src("src/game/bulk.ts")).toContain("c.stage==='resting'");
  });
});

import { validateCatalogue } from "../src/plants/catalog";
import {
  companionFactor, companionNeighbours, evaluateCompanions,
  pairHeartsVisible,
} from "../src/systems/companions";
import type { Cell } from "../src/types";

const cell = (col: number, row: number, crop: string | null,
  stage: Cell["stage"] = "young", extra: Partial<Cell> = {}): Cell =>
  ({ col, row, crop, stage, watered: true, ...extra });

describe("companion hearts (PR-180)", () => {
  test("catalogue companion pairs are symmetric and valid", () => {
    expect(validateCatalogue().filter((e) => e.includes("companion"))).toEqual([]);
  });
  test("adjacent friendly pair is detected once", () => {
    const pairs = evaluateCompanions(
      [cell(0, 0, "ichigo"), cell(1, 0, "ajisai")], CROPS);
    expect(pairs.length).toBe(1);
  });
  test("diagonal neighbours do not pair", () => {
    expect(evaluateCompanions(
      [cell(0, 0, "ichigo"), cell(1, 1, "ajisai")], CROPS).length).toBe(0);
  });
  test("resting and empty neighbours do not pair", () => {
    expect(evaluateCompanions(
      [cell(0, 0, "ichigo"), cell(1, 0, "ajisai", "resting")], CROPS).length).toBe(0);
  });
  test("same species does not self-pair", () => {
    expect(evaluateCompanions(
      [cell(0, 0, "ichigo"), cell(1, 0, "ichigo")], CROPS).length).toBe(0);
  });
  test("solo planting factor is unchanged", () => {
    expect(companionFactor(0)).toBe(1);
  });
  test("one companion neighbour is +10% speed", () => {
    expect(companionFactor(1)).toBeCloseTo(1 / 1.1, 10);
  });
  test("bonus caps at +20% speed", () => {
    expect(companionFactor(4)).toBeCloseTo(1 / 1.2, 10);
  });
  test("companion neighbours counted for a new sowing", () => {
    const cells = [cell(0, 0, null, "empty"), cell(1, 0, "ajisai")];
    expect(companionNeighbours(cells[0], cells, CROPS, "ichigo").length).toBe(1);
  });
  test("hearts yield to a thirsty crop", () => {
    const pairs = evaluateCompanions(
      [cell(0, 0, "ichigo", "sprout", { watered: false }),
       cell(1, 0, "ajisai")], CROPS);
    expect(pairHeartsVisible(pairs[0])).toBe(false);
  });
  test("hearts show for a watered growing pair", () => {
    const pairs = evaluateCompanions(
      [cell(0, 0, "ichigo"), cell(1, 0, "ajisai")], CROPS);
    expect(pairHeartsVisible(pairs[0])).toBe(true);
  });
});


import { harmonyFor } from "../src/systems/harmony";
import { cellCentre } from "../src/geometry";

describe("adjacency harmony preview (2026-12-30)", () => {
  const empty = cell(0, 0, null, "empty");
  const base = { cell: empty, cropKey: "ichigo", catalogue: CROPS, decor: [] };
  test("plain tile is baseline: factor 1, no bonus shown", () => {
    const h = harmonyFor({ ...base, cells: [empty] });
    expect(h.factor).toBe(1); expect(h.speedPct).toBe(0);
  });
  test("companion neighbour previews +10% and sim factor matches", () => {
    const cells = [empty, cell(1, 0, "ajisai")];
    const h = harmonyFor({ ...base, cells });
    expect(h.speedPct).toBe(10);
    expect(h.factor).toBeCloseTo(1 / 1.1, 10);
    expect(h.sources).toContain("companion");
  });
  test("two companions cap at +20%", () => {
    const cells = [empty, cell(1, 0, "ajisai"), cell(0, 1, "ajisai")];
    expect(harmonyFor({ ...base, cells }).speedPct).toBe(20);
  });
  test("nearby lantern and pond decor add capped harmony", () => {
    const [cx, cy] = cellCentre(empty);
    const decor = [
      { name: "lantern", x: cx + 60, y: cy },
      { name: "pond", x: cx - 60, y: cy },
      { name: "torii", x: cx, y: cy - 60 },
    ];
    const h = harmonyFor({ ...base, cells: [empty], decor });
    expect(h.decorKinds.length).toBe(3);
    expect(h.speedPct).toBe(10); // decor cap, not 15
  });
  test("far decor gives nothing", () => {
    const h = harmonyFor({ ...base, cells: [empty],
      decor: [{ name: "lantern", x: 5000, y: 5000 }] });
    expect(h.speedPct).toBe(0);
  });
  test("habitat met is a bonus, unmet is baseline never slower", () => {
    expect(harmonyFor({ ...base, cells: [empty], habitatMet: true })
      .speedPct).toBe(10);
    const unmet = harmonyFor({ ...base, cells: [empty], habitatMet: false });
    expect(unmet.factor).toBe(1);
  });
  test("water neighbour speeds growth and is named as a source", () => {
    const cells = [empty, cell(1, 0, null, "empty", { type: "pond" })];
    const h = harmonyFor({ ...base, cells });
    expect(h.sources).toContain("water");
    expect(h.speedPct).toBe(28);
  });
  test("preview % always equals the sim factor", () => {
    const [cx, cy] = cellCentre(empty);
    const cells = [empty, cell(1, 0, "ajisai"),
      cell(0, 1, null, "empty", { type: "irrigation" })];
    const h = harmonyFor({ ...base, cells, habitatMet: true,
      decor: [{ name: "lantern", x: cx + 40, y: cy }] });
    expect(h.speedPct).toBe(Math.round((1 / h.factor - 1) * 100));
    expect(h.factor).toBeGreaterThanOrEqual(0.7);
  });
});


import { favourReward } from "../src/systems/favours";

describe("animal favours (2026-12-30)", () => {
  test("free-seed favour pays two seeds of the wanted plant", () => {
    expect(favourReward("Free lotus seeds", "lotus"))
      .toEqual({ kind: "seeds", plant: "lotus", count: 2 });
  });
  test("packet favour pays a seed packet", () => {
    expect(favourReward("seed packet", "shiso")).toEqual({ kind: "packet" });
  });
  test("no favour reward is coins-first for animal requests", () => {
    for (const [reward, plant] of [
      ["seed packet", "shiso"], ["Free lotus seeds", "lotus"],
      ["Free kaki seeds", "kaki"], ["Sakura Ajisai packet", "ajisai"],
    ] as const) {
      expect(favourReward(reward, plant).kind).not.toBe("coins");
    }
  });
});


import { guideStepFor } from "../src/systems/guide";

describe("guided first minute (2026-12-30)", () => {
  const fresh = { guideDone: 0, sold: 0, planted: 0, bought: 0,
    plots: 9, anyWatered: false };
  test("fresh garden starts at harvest", () => {
    expect(guideStepFor(fresh)).toBe("harvest");
  });
  test("after selling, plant", () => {
    expect(guideStepFor({ ...fresh, sold: 1 })).toBe("plant");
  });
  test("after planting, water", () => {
    expect(guideStepFor({ ...fresh, sold: 1, planted: 1 })).toBe("water");
  });
  test("after watering, done", () => {
    expect(guideStepFor({ ...fresh, sold: 1, planted: 1,
      anyWatered: true })).toBe("done");
  });
  test("existing save without the field never sees the guide", () => {
    expect(guideStepFor({ ...fresh, guideDone: undefined })).toBe("done");
  });
  test("skipped or finished guide never returns", () => {
    expect(guideStepFor({ ...fresh, guideDone: 1 })).toBe("done");
  });
  test("buying a plot ends the guide", () => {
    expect(guideStepFor({ ...fresh, bought: 1, plots: 10 })).toBe("done");
  });
});

import {
  beeFlightPoint, keepsakeTotal, liveBlooms, planPollination,
  pollinationDayKey, variantTint,
} from "../src/systems/pollination";
import type { Cell } from "../src/types";

describe("bee pollen (PR-181)", () => {
  const bloom = (crop: string, col: number): Cell =>
    ({ col, row: 0, crop, stage: "ripe" });
  const twoBlooms = [bloom("ajisai", 0), bloom("kosumosu", 1)];
  const noon = new Date(2026, 11, 28, 12).getTime();

  test("two different ripe blooms plan a bee visit", () => {
    expect(planPollination(twoBlooms, CROPS, noon, undefined, "g1"))
      .not.toBeNull();
  });
  test("same garden and day gives the same offer (no reroll)", () => {
    const a = planPollination(twoBlooms, CROPS, noon, undefined, "g1");
    const b = planPollination(twoBlooms, CROPS, noon + 3600e3, undefined, "g1");
    expect(b?.variantOf).toBe(a?.variantOf);
  });
  test("variant is one parent, pollen colour from the other", () => {
    const event = planPollination(twoBlooms, CROPS, noon, undefined, "g1")!;
    const other = event.variantOf === "ajisai" ? "kosumosu" : "ajisai";
    expect(event.pollenColour).toBe(CROPS[other].colour);
  });
  test("daily cap: granted today means no second offer", () => {
    expect(planPollination(twoBlooms, CROPS, noon,
      pollinationDayKey(noon), "g1")).toBeNull();
  });
  test("clock moved backwards grants nothing extra", () => {
    expect(planPollination(twoBlooms, CROPS, noon, "2026-12-29", "g1"))
      .toBeNull();
  });
  test("one bloom live means no bee, no nagging", () => {
    expect(planPollination([bloom("ajisai", 0)], CROPS, noon,
      undefined, "g1")).toBeNull();
  });
  test("two blooms of one kind do not cross", () => {
    expect(planPollination([bloom("ajisai", 0), bloom("ajisai", 1)],
      CROPS, noon, undefined, "g1")).toBeNull();
  });
  test("unripe flowers are not blooms yet", () => {
    const young: Cell[] = [
      { col: 0, row: 0, crop: "ajisai", stage: "young" },
      bloom("kosumosu", 1),
    ];
    expect(liveBlooms(young, CROPS).length).toBe(1);
  });
  test("a locked plant can still be a keepsake parent", () => {
    const cells = [bloom("ajisai", 0), bloom("rainbow_ajisai", 1)];
    const event = planPollination(cells, CROPS, noon, undefined, "g1");
    expect(event).not.toBeNull();
  });
  test("flight arc rises between blooms and faces travel", () => {
    const mid = beeFlightPoint([0, 100], [200, 100], 0.5, false);
    expect(mid.x).toBe(100);
    expect(mid.facing).toBe(1);
  });
  test("reduced motion fades instead of flying", () => {
    const early = beeFlightPoint([0, 100], [200, 100], 0.25, true);
    expect(early.x).toBe(0);
  });
  test("variant tint differs from the parent colour", () => {
    expect(variantTint(CROPS.ajisai.colour!)).not.toBe(CROPS.ajisai.colour);
  });
  test("keepsake total ignores junk counts", () => {
    expect(keepsakeTotal({ ajisai: 2, kosumosu: -1 })).toBe(2);
  });
});

import {
  DIG_DECOR, digCandidates, digSpotDue, digSpotHit,
  digSpotStillValid, planDigSpot,
} from "../src/systems/digSpots";

describe("dog sniff dig (PR-182)", () => {
  const garden = (n = 3): Cell[] => {
    const cells: Cell[] = [];
    for (let row = 0; row < n; row++)
      for (let col = 0; col < n; col++)
        cells.push({ col, row, crop: null, stage: "empty" });
    return cells;
  };
  const noon = new Date(2026, 11, 28, 12).getTime();
  const plan = (over: Partial<Parameters<typeof planDigSpot>[0]> = {}) =>
    planDigSpot({
      cells: garden(), frontier: { col: 2, row: 3 },
      unlockedSeeds: ["ichigo", "ajisai"], ownedDecorIds: [],
      digCount: 0, gardenSeed: "g1", now: noon, ...over,
    });

  test("spot sits on grass beside the garden, never a plot", () => {
    const spot = plan()!;
    expect(garden().some((c) => c.col === spot.col && c.row === spot.row))
      .toBe(false);
  });
  test("spot never takes the BUY frontier cell", () => {
    for (let digCount = 0; digCount < 12; digCount++) {
      const spot = plan({ digCount })!;
      expect([spot.col, spot.row]).not.toEqual([2, 3]);
    }
  });
  test("same garden and dig count gives the same spot (no reroll)", () => {
    expect(plan({ now: noon + 86400e3 * 7 })).toEqual(
      { ...plan(), foundDay: "2027-01-04" });
  });
  test("candidates exclude grass beside a pond plot", () => {
    const cells = garden();
    cells[8] = { ...cells[8], type: "pond" };
    const near = digCandidates(cells, null)
      .filter((c) => Math.abs(c.col - 2) + Math.abs(c.row - 2) === 1);
    expect(near).toEqual([]);
  });
  test("100-plot garden still finds a grass edge", () => {
    const spot = plan({ cells: garden(10), frontier: { col: 9, row: 10 } });
    expect(spot).not.toBeNull();
  });
  test("reward is decor or an unlocked seed, never coins/locked", () => {
    for (let digCount = 0; digCount < 16; digCount++) {
      const spot = plan({ digCount })!;
      if (spot.reward.kind === "seed")
        expect(["ichigo", "ajisai"]).toContain(spot.reward.id);
      else
        expect(DIG_DECOR.map((d) => d.id)).toContain(spot.reward.id);
    }
  });
  test("all decor owned falls back to a seed", () => {
    const spot = plan({
      ownedDecorIds: DIG_DECOR.map((d) => d.id),
    })!;
    expect(spot.reward.kind).toBe("seed");
  });
  test("no unlocked seed falls back to decor", () => {
    expect(plan({ unlockedSeeds: [] })!.reward.kind).toBe("decor");
  });
  test("first spot waits for the first sale", () => {
    expect(digSpotDue({ hasSpot: false, digCount: 0,
      lastDigDay: undefined, soldEver: false, now: noon })).toBe(false);
  });
  test("later spot is paced a real day after the last dig", () => {
    expect(digSpotDue({ hasSpot: false, digCount: 1,
      lastDigDay: "2026-12-28", soldEver: true, now: noon })).toBe(false);
    expect(digSpotDue({ hasSpot: false, digCount: 1,
      lastDigDay: "2026-12-27", soldEver: true, now: noon })).toBe(true);
  });
  test("clock moved backwards grants nothing extra", () => {
    expect(digSpotDue({ hasSpot: false, digCount: 1,
      lastDigDay: "2026-12-29", soldEver: true, now: noon })).toBe(false);
  });
  test("a waiting spot blocks a second spot forever", () => {
    expect(digSpotDue({ hasSpot: true, digCount: 3,
      lastDigDay: "2026-01-01", soldEver: true,
      now: noon + 86400e3 * 30 })).toBe(false);
  });
  test("spot bought over is no longer valid (dog re-sniffs)", () => {
    const spot = plan()!;
    const grown = [...garden(),
      { col: spot.col, row: spot.row, crop: null, stage: "empty" as const }];
    expect(digSpotStillValid(spot, grown, null)).toBe(false);
  });
  test("spot never sits under a sign (sign tap outranks dig)", () => {
    // Block the whole front band centre; spot must move clear.
    for (let digCount = 0; digCount < 12; digCount++) {
      const plain = plan({ digCount })!;
      const moved = plan({ digCount,
        blockedPoints: [[plain.x, plain.y]] })!;
      expect(Math.abs(moved.x - plain.x) > 118 ||
        moved.y < plain.y - 78 || moved.y > plain.y + 58).toBe(true);
    }
  });
  test("tap target is at least 44px on screen at low zoom", () => {
    const spot = plan()!;
    expect(digSpotHit(spot, spot.x + 40, spot.y, 0.5)).toBe(true);
    expect(digSpotHit(spot, spot.x + 90, spot.y, 0.5)).toBe(false);
  });
});

import {
  MYSTERY_PACING_MS, mysteryPacketDue, mysteryPools, mysteryReveal,
  planMysteryPacket, postboxHit,
} from "../src/systems/mysterySeed";

describe("mystery seed postbox (PR-183)", () => {
  const pools = mysteryPools(CROPS, 9,
    (key) => CROPS[key].unlock <= 9);
  const plan = (count: number, seed = "garden-a") =>
    planMysteryPacket({ gardenSeed: seed, mysteryCount: count,
      pools, now: 1000 });

  test("same garden seed and count plan the same packet", () => {
    expect(plan(0)).toEqual(plan(0));
  });
  test("packet id carries the count, never a plant name", () => {
    expect(plan(2)?.id).toBe("mystery-2");
  });
  test("contents come from unlocked-or-next-tier soil plants", () => {
    const allowed = new Set([...pools.unlockedSoil,
      ...pools.nextTierSoil]);
    for (let count = 0; count < 40; count++) {
      expect(allowed.has(plan(count)!.plantId)).toBe(true);
    }
  });
  test("habitat restriction: no pond, paddy or channel plants", () => {
    for (let count = 0; count < 40; count++) {
      expect(CROPS[plan(count)!.plantId].needs).toBeUndefined();
    }
  });
  test("next tier is the first unlock above the garden size", () => {
    const unlocks = pools.nextTierSoil.map((k) => CROPS[k].unlock);
    expect(Math.min(...unlocks)).toBeGreaterThan(9);
    expect(new Set(unlocks).size).toBe(1);
  });
  test("empty pools plan no packet", () => {
    expect(planMysteryPacket({ gardenSeed: "g", mysteryCount: 0,
      pools: { unlockedSoil: [], nextTierSoil: [] }, now: 0 }))
      .toBeNull();
  });
  test("first packet waits for a first sale", () => {
    expect(mysteryPacketDue({ hasPacket: false, mysteryCount: 0,
      lastPlantedAt: undefined, soldEver: false, now: 0 })).toBe(false);
  });
  test("first packet arrives after a first sale", () => {
    expect(mysteryPacketDue({ hasPacket: false, mysteryCount: 0,
      lastPlantedAt: undefined, soldEver: true, now: 0 })).toBe(true);
  });
  test("a waiting packet blocks a second one forever", () => {
    expect(mysteryPacketDue({ hasPacket: true, mysteryCount: 1,
      lastPlantedAt: 0, soldEver: true,
      now: 365 * 86400e3 })).toBe(false);
  });
  test("next packet is paced two real days after planting", () => {
    expect(mysteryPacketDue({ hasPacket: false, mysteryCount: 1,
      lastPlantedAt: 1000, soldEver: true,
      now: 1000 + MYSTERY_PACING_MS - 1 })).toBe(false);
  });
  test("packet is due exactly two days after planting", () => {
    expect(mysteryPacketDue({ hasPacket: false, mysteryCount: 1,
      lastPlantedAt: 1000, soldEver: true,
      now: 1000 + MYSTERY_PACING_MS })).toBe(true);
  });
  test("clock moved backwards grants nothing extra", () => {
    expect(mysteryPacketDue({ hasPacket: false, mysteryCount: 1,
      lastPlantedAt: 1000, soldEver: true, now: 0 })).toBe(false);
  });
  test("reveal: sprout hidden, young hint, ripe known", () => {
    expect([mysteryReveal("sprout"), mysteryReveal("young"),
      mysteryReveal("ripe")]).toEqual(["hidden", "hint", "known"]);
  });
  test("postbox tap target is at least 44px at low zoom", () => {
    expect(postboxHit({ x: 100, y: 100 }, 100 + 22 / 0.5, 86, 0.5))
      .toBe(true);
  });
});

describe("pet animals (PR-188)", () => {
  test("name keeps letters and spaces only", () => {
    expect(sanitizePetName("  Mochi!! 2 ")).toBe("Mochi");
  });
  test("feed is once a day", () => {
    const now = new Date(2026, 11, 28, 10).getTime();
    expect(canFeed({ fedDay: "2026-12-28" }, now)).toBe(false);
  });
  test("pet has a short cooldown", () => {
    expect(canPet({ pettedAt: 1000 }, 2000)).toBe(false);
  });
  test("hearts cap", () => {
    const rec = { hearts: 98 };
    expect(addHearts(rec, 5)).toBe(99);
  });
  test("tap hit grows when zoomed out", () => {
    expect(petHit({ x: 0, y: 0 }, 60, -18, 0.4)).toBe(true);
  });
});

import {
  SAKURA_GROWTH_PLOTS, SAKURA_PALETTE, SAKURA_SPRITES, SAKURA_WIDTHS,
  SAKURA_PORTRAIT_EARLY_ANCHOR_DY,
  sakuraPetalCount, sakuraPlacement, sakuraPlacementValid,
  sakuraRestSpot, sakuraStage, sakuraStep, sakuraWidth,
} from "../src/systems/sakura";
import { cellPoly } from "../src/geometry";
import { EXPANSION, nextFrontierCell } from "../src/state/land";

describe("giant sakura (PR-184)", () => {
  test("sapling is present in the first 9-plot garden", () => {
    expect(sakuraStage(9)).toBe("sapling");
  });
  test("stage thresholds at 16 / 36 / 64 plots", () => {
    expect([15, 16, 35, 36, 63, 64].map(sakuraStage)).toEqual(
      ["sapling", "young", "young", "full", "full", "giant"]);
  });
  test("growth steps land on 16 / 36 / 64 / 100", () => {
    expect(SAKURA_GROWTH_PLOTS.map((n) => sakuraStep(n)))
      .toEqual([1, 2, 3, 4]);
  });
  test("stage and width are monotonic to 200 plots", () => {
    const widths = Array.from({ length: 201 }, (_, n) => sakuraWidth(n));
    expect(widths.every((w, i) => i === 0 || w >= widths[i - 1]))
      .toBe(true);
  });
  test("sapling does not dominate the first screen", () => {
    expect(SAKURA_WIDTHS[0]).toBeLessThanOrEqual(80);
  });
  test("four unique sprite maps, rectangular, palette-only", () => {
    const maps = Object.values(SAKURA_SPRITES);
    expect(new Set(maps.map((m) => m.join("/"))).size).toBe(4);
    for (const rows of maps) {
      for (const row of rows) {
        expect(row.length).toBe(rows[0].length);
        for (const ch of row) {
          expect(ch === "." || ch in SAKURA_PALETTE).toBe(true);
        }
      }
    }
  });
  test("placement valid through frontier expansion to 144 plots", () => {
    const cells = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) cells.push({ col, row });
    }
    let valid = true;
    while (cells.length <= 144) {
      const frontier = nextFrontierCell(cells);
      const pts = [...cells, ...(frontier ? [frontier] : [])]
        .flatMap((c) => cellPoly(c.col, c.row));
      const bounds = {
        minX: Math.min(...pts.map((p) => p[0])),
        maxX: Math.max(...pts.map((p) => p[0])),
        minY: Math.min(...pts.map((p) => p[1])),
        maxY: Math.max(...pts.map((p) => p[1])),
      };
      const cx = (bounds.minX + bounds.maxX) / 2;
      const signs = [
        // Name sign: front edge. Buy sign: frontier centre + 24.
        { x0: cx - 90, x1: cx + 90,
          y0: bounds.maxY + 4, y1: bounds.maxY + 92 },
      ];
      if (frontier) {
        const c = cellPoly(frontier.col, frontier.row);
        const fx = (c[0][0] + c[2][0]) / 2;
        const fy = (c[0][1] + c[2][1]) / 2 + 24;
        signs.push({ x0: fx - 62, x1: fx + 62, y0: fy - 50, y1: fy + 70 });
      }
      const placement = sakuraPlacement(bounds, cells.length);
      if (!sakuraPlacementValid(placement, bounds, signs)) valid = false;
      if (!frontier) break;
      cells.push(frontier);
    }
    expect(cells.length).toBeGreaterThan(144);
    expect(valid).toBe(true);
    void EXPANSION;
  });
  test("portrait-early anchor roots 12px higher, still valid", () => {
    const bounds = { minX: 61, maxX: 349, minY: 390, maxY: 558 };
    const tree = sakuraPlacement(bounds, 9,
      SAKURA_PORTRAIT_EARLY_ANCHOR_DY);
    expect(tree.y).toBe(sakuraPlacement(bounds, 9).y - 12);
    expect(sakuraPlacementValid(tree, bounds)).toBe(true);
  });
  test("rest spot sits under canopy, clear of the trunk", () => {
    const bounds = { minX: 0, maxX: 900, minY: 390, maxY: 870 };
    const tree = sakuraPlacement(bounds, 100);
    for (const phase of [0, 0.25, 0.5, 0.75, 1]) {
      const spot = sakuraRestSpot(tree, phase);
      expect(Math.abs(spot.x - tree.x)).toBeLessThanOrEqual(tree.width / 2);
      expect(Math.abs(spot.x - tree.x)).toBeGreaterThan(tree.trunkRx);
      expect(spot.y).toBeLessThan(bounds.minY);
    }
  });
  test("petals scale with stage, off in winter, halved when slow", () => {
    expect(sakuraPetalCount(100, "spring", false))
      .toBeGreaterThan(sakuraPetalCount(9, "spring", false));
    expect(sakuraPetalCount(100, "winter", false)).toBe(0);
    expect(sakuraPetalCount(100, "spring", true))
      .toBeLessThan(sakuraPetalCount(100, "spring", false));
  });
});
