import { test } from "node:test";
import assert from "node:assert/strict";
import {
  STARTER_MEALS, eligibleMeals, localDateKey, mealsFromLegacyPantry,
  mergedNeeds, pickIndex, planWeek,
} from "../src/logic.js";
import { buildShareLink, parseShareHash } from "../src/share.js";
import { createStore, migrateLegacy, normalizeState } from "../src/store.js";

const anyFilter = { maxMinutes: null, mode: "either", kidSafe: false, useUp: "" };
const historyOf = names => names.map((name, i) => ({ date: `2026-12-2${7 - i}`, mealId: "", name }));

test("filter respects time, mode, and kid-safe", () => {
  const { meals } = eligibleMeals(STARTER_MEALS,
    { maxMinutes: 15, mode: "cook", kidSafe: true, useUp: "" }, []);
  assert.ok(meals.length > 0);
  assert.ok(meals.every(m => m.minutes <= 15 && m.mode === "cook" && m.kidSafe));
});

test("last three nights are excluded when the pool allows", () => {
  const recent = STARTER_MEALS.slice(0, 3).map(m => m.name);
  const { meals } = eligibleMeals(STARTER_MEALS, anyFilter, historyOf(recent));
  assert.ok(meals.every(m => !recent.includes(m.name)));
});

test("no-repeat relaxes instead of emptying the wheel", () => {
  const small = STARTER_MEALS.slice(0, 3);
  const { meals } = eligibleMeals(small, anyFilter, historyOf(small.map(m => m.name)));
  assert.ok(meals.length >= 1);
});

test("vetoed meal never returns tonight", () => {
  const vetoed = STARTER_MEALS[0];
  const { meals } = eligibleMeals(STARTER_MEALS, anyFilter, [], [vetoed.id]);
  assert.ok(!meals.some(m => m.id === vetoed.id));
});

test("use-up narrows to meals that use the item", () => {
  const { meals, useUpApplied } = eligibleMeals(STARTER_MEALS,
    { ...anyFilter, useUp: "spinach" }, []);
  assert.equal(useUpApplied, true);
  assert.ok(meals.every(m => m.uses.includes("spinach")));
});

test("use-up with no match falls back to the full pool", () => {
  const { meals, useUpApplied } = eligibleMeals(STARTER_MEALS,
    { ...anyFilter, useUp: "kale" }, []);
  assert.equal(useUpApplied, false);
  assert.ok(meals.length > 3);
});

test("pickIndex stays in range at the edges", () => {
  assert.equal(pickIndex(6, () => 0), 0);
  assert.equal(pickIndex(6, () => 0.999999), 5);
  assert.equal(pickIndex(6, () => 1), 5);
});

test("week plan gives four distinct meals", () => {
  let seed = 0.13;
  const random = () => { seed = (seed * 7.3) % 1; return seed; };
  const plan = planWeek(STARTER_MEALS, [], random);
  assert.equal(plan.length, 4);
  assert.equal(new Set(plan.map(m => m.id)).size, 4);
});

test("merged needs dedupes and sorts", () => {
  const needs = mergedNeeds([{ needs: ["rice", "eggs"] }, { needs: ["eggs", "beans"] }]);
  assert.deepEqual(needs, ["beans", "eggs", "rice"]);
});

test("local date key uses local calendar fields", () => {
  assert.equal(localDateKey(new Date(2026, 11, 28, 23, 30)), "2026-12-28");
});

test("legacy pantry items become meals, unknown items kept", () => {
  const meals = mealsFromLegacyPantry(["chicken", "kale"]);
  assert.equal(meals[0].name, "Lemon chicken traybake");
  assert.equal(meals[1].name, "Kale skillet");
  assert.deepEqual(meals[1].uses, ["kale"]);
});

test("share link round-trips meals and verdict", () => {
  const link = buildShareLink("https://ganeshks.com", "/spinshift/", STARTER_MEALS, "Tacos", "2026-12-28");
  const parsed = parseShareHash(link.slice(link.indexOf("#")));
  assert.equal(parsed.verdict, "Tacos");
  assert.equal(parsed.date, "2026-12-28");
  assert.ok(parsed.meals.some(m => m.name === "Tacos" && m.kidSafe));
});

test("malformed hashes return null and never throw", () => {
  for (const hash of ["#i=%E0%A4%A", "#m=%%%", "#", "", "#v=%", "#m=a|b"]) {
    assert.equal(parseShareHash(hash), null, hash);
  }
});

test("legacy challenge hash parses without overwriting anything", () => {
  const parsed = parseShareHash("#i=chicken,rice,eggs&w=chicken&d=2026-12-24");
  assert.equal(parsed.legacy, true);
  assert.equal(parsed.verdict, "chicken");
  assert.deepEqual(parsed.legacyWords, ["chicken", "rice", "eggs"]);
});

test("migration preserves pantry and history", () => {
  const state = migrateLegacy(["chicken", "rice", "eggs"],
    [{ date: "2026-12-27", item: "chicken", dish: "Chicken tacos" }]);
  assert.ok(state.meals.some(m => m.name === "Lemon chicken traybake"));
  assert.equal(state.history[0].name, "Chicken tacos");
});

test("corrupt saved state is rejected, not crashed on", () => {
  assert.equal(normalizeState({ version: 2, meals: "nope", history: [null, 4] }).meals.length >= 3, true);
  assert.equal(normalizeState(null), null);
  assert.equal(normalizeState({ version: 1 }), null);
});

test("store migrates legacy keys and removes them after v2 verifies", () => {
  const data = new Map([
    ["spinshift-items", JSON.stringify(["tofu", "rice", "beans"])],
    ["spinshift-history", JSON.stringify([{ date: "2026-12-27", item: "tofu", dish: "Tofu curry" }])],
  ]);
  const storage = {
    getItem: k => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
    removeItem: k => data.delete(k),
  };
  const state = createStore(storage).load();
  assert.ok(state.meals.some(m => m.name === "Tofu curry"));
  assert.equal(data.has("spinshift-items"), false);
  assert.ok(data.has("spinshift-v2"));
});
