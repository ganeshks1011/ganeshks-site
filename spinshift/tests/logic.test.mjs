import assert from "node:assert/strict";
import test from "node:test";
import {
  activeItems, bagItems, decisionPool, decisionResult, listFromNames,
  listFromPreset, normalizeLists, parsePaste, receiptText, roundProgress,
  seededPermutation,
} from "../src/logic.js";
import { buildShareLink, parseShareHash } from "../src/share.js";
import { createStore, migrateV1, migrateV2, normalizeState } from "../src/store.js";

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: key => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key),
  };
}

test("preset list is ready with active items", () => {
  const list = listFromPreset("tonight", "l1");
  assert.equal(activeItems(list).length, 8);
  assert.equal(list.mode, "pick");
});

test("bag excludes picked and out items", () => {
  const list = listFromNames("l1", "Names", ["Ana", "Ben", "Priya", "Sam"]);
  list.pickedIds = [list.items[0].id];
  list.items[1].out = true;
  assert.deepEqual(bagItems(list).map(i => i.name), ["Priya", "Sam"]);
  assert.deepEqual(roundProgress(list), { picked: 1, total: 3, left: 2 });
});

test("order and teams pools use all active items, ignoring bag", () => {
  const list = listFromNames("l1", "Names", ["Ana", "Ben", "Priya"]);
  list.pickedIds = [list.items[0].id];
  list.mode = "order";
  assert.equal(decisionPool(list).length, 3);
  list.mode = "teams";
  assert.equal(decisionPool(list).length, 3);
  list.mode = "pick";
  assert.equal(decisionPool(list).length, 2);
});

test("seeded permutation is a golden vector", () => {
  assert.deepEqual(seededPermutation(6, 42), [1, 3, 2, 4, 5, 0]);
});

test("pick result and veto result derive from seed", () => {
  const names = ["Ana", "Ben", "Priya", "Sam", "Jo", "Kim"];
  assert.equal(decisionResult(names, "pick", 2, 42, false).name, "Ben");
  const vetoed = decisionResult(names, "pick", 2, 42, true);
  assert.equal(vetoed.name, "Sam");
  assert.equal(vetoed.vetoedName, "Ben");
});

test("avoid name keeps new round from opening with last pick", () => {
  const names = ["Ana", "Ben", "Priya", "Sam", "Jo", "Kim"];
  assert.equal(decisionResult(names, "pick", 2, 42, false, "Ben").name, "Sam");
});

test("order result is a permutation and veto order differs", () => {
  const names = ["Ana", "Ben", "Priya", "Sam", "Jo"];
  const first = decisionResult(names, "order", 2, 7, false);
  const vetoed = decisionResult(names, "order", 2, 7, true);
  assert.deepEqual([...first.names].sort(), [...names].sort());
  assert.notDeepEqual(vetoed.names, first.names);
});

test("teams sizes differ by at most one for odd counts", () => {
  for (let n = 2; n <= 13; n++) {
    const names = Array.from({ length: n }, (_, i) => `P${i}`);
    for (const teamCount of [2, 3, 4]) {
      const { teams } = decisionResult(names, "teams", teamCount, 99, false);
      const sizes = teams.map(team => team.length);
      assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1, `${n} into ${teamCount}`);
      assert.equal(new Set(teams.flat()).size, n);
    }
  }
});

test("fair round picks each item exactly once", () => {
  const list = listFromNames("l1", "Names", ["Ana", "Ben", "Priya", "Sam"]);
  const picked = [];
  let seed = 1;
  while (bagItems(list).length) {
    const pool = bagItems(list);
    const result = decisionResult(pool.map(i => i.name), "pick", 2, seed++, false);
    picked.push(result.name);
    list.pickedIds.push(pool.find(i => i.name === result.name).id);
  }
  assert.deepEqual([...picked].sort(), ["Ana", "Ben", "Priya", "Sam"]);
});

test("paste import strips bullets and dedupes", () => {
  const { names, duplicates } = parsePaste("- Ana\n2. Ben\nana\n\n• Priya, Jr.\nSam");
  assert.deepEqual(names, ["Ana", "Ben", "Priya, Jr.", "Sam"]);
  assert.equal(duplicates, 1);
});

test("share link round-trips delimiter and unicode names", () => {
  const items = ["Ana | Ben", "José ~ Kim", "A+B", "Emoji night"];
  const link = buildShareLink("https://ganeshks.com", "/spinshift/", {
    name: "Friday?", items, mode: "teams", teamCount: 3, seed: 123456,
  });
  const parsed = parseShareHash(new URL(link).hash);
  assert.deepEqual(parsed.items, items);
  assert.equal(parsed.mode, "teams");
  assert.equal(parsed.teamCount, 3);
  assert.equal(parsed.seed, 123456);
});

test("tampered share link is rejected", () => {
  const link = buildShareLink("https://ganeshks.com", "/spinshift/", {
    name: "Names", items: ["Ana", "Ben"], mode: "pick", teamCount: 2, seed: 5,
  });
  const hash = new URL(link).hash;
  assert.equal(parseShareHash(hash.replace(/.$/, hash.endsWith("0") ? "1" : "0")), null);
});

test("malformed hashes never throw and return null", () => {
  for (const hash of ["", "#", "#s=!!!.deadbeef", "#s=", "#m=", "#i=", "#%E0%A4%A", `#s=${"a".repeat(5000)}`]) {
    assert.equal(parseShareHash(hash), null, hash.slice(0, 24));
  }
});

test("oversized share is blocked, never truncated", () => {
  const items = Array.from({ length: 40 }, (_, i) => `Item number ${i} with a long name here`);
  assert.equal(buildShareLink("https://ganeshks.com", "/spinshift/", {
    name: "Long", items, mode: "pick", teamCount: 2, seed: 1,
  }), null);
});

test("legacy v2 and v1 links parse as generic lists", () => {
  const v2 = parseShareHash("#m=Tacos~30~c~k~beans~tortillas%7CPizza~30~o~k~~&d=2026-12-28");
  assert.deepEqual(v2.items, ["Tacos", "Pizza"]);
  assert.equal(v2.legacy, true);
  assert.deepEqual(parseShareHash("#i=chicken,rice,eggs&w=rice").items, ["chicken", "rice", "eggs"]);
});

test("v2 meals migrate to a saved list with history", () => {
  const state = migrateV2({
    version: 2,
    meals: [{ name: "Tacos" }, { name: "Pizza (order in)" }],
    history: [{ date: "2026-12-27", name: "Tacos" }],
  });
  assert.equal(state.lists[0].name, "My list");
  assert.deepEqual(state.lists[0].items.map(i => i.name), ["Tacos", "Pizza (order in)"]);
  assert.equal(state.history[0].result, "Tacos");
});

test("v1 pantry migrates with words kept", () => {
  const state = migrateV1(["chicken", "rice"], [{ date: "2026-12-23", dish: "Fried rice" }]);
  assert.deepEqual(state.lists[0].items.map(i => i.name), ["chicken", "rice"]);
  assert.equal(state.history[0].result, "Fried rice");
});

test("store migrates once and removes legacy keys after read-back", () => {
  const storage = memoryStorage({
    "spinshift-v2": JSON.stringify({ version: 2, meals: [{ name: "Tacos" }, { name: "Soup" }], history: [] }),
    "spinshift-items": JSON.stringify(["eggs"]),
  });
  const store = createStore(storage);
  assert.equal(store.load().lists.length, 1);
  assert.deepEqual(store.load().lists.map(l => l.name), ["My list"]);
  assert.equal(storage.getItem("spinshift-v2"), null);
  assert.equal(storage.getItem("spinshift-items"), null);
});

test("corrupt v3 recovers from v2 without losing data", () => {
  const storage = memoryStorage({
    "spinshift-v3": "{broken",
    "spinshift-v2": JSON.stringify({ version: 2, meals: [{ name: "Soup" }, { name: "Salad" }], history: [] }),
  });
  assert.deepEqual(createStore(storage).load().lists[0].items.map(i => i.name), ["Soup", "Salad"]);
});

test("future schema is never overwritten", () => {
  const future = JSON.stringify({ version: 99, lists: [] });
  const storage = memoryStorage({ "spinshift-v3": future });
  const store = createStore(storage);
  store.load();
  assert.equal(store.save({ version: 3 }), false);
  assert.equal(storage.getItem("spinshift-v3"), future);
});

test("empty saved lists do not resurrect presets", () => {
  const state = normalizeState({ version: 3, lists: [], activeListId: "", history: [] });
  assert.deepEqual(state.lists, []);
});

test("pending decision survives normalize (reload restore)", () => {
  const state = normalizeState({
    version: 3, lists: [], history: [],
    pending: {
      listId: "l1", listName: "Names", mode: "pick", teamCount: 2, seed: 42,
      poolNames: ["Ana", "Ben"], poolIds: ["a", "b"], avoidName: "",
      vetoUsed: true, stage: "decided", shared: false,
    },
  });
  assert.equal(state.pending.vetoUsed, true);
  assert.equal(state.pending.seed, 42);
});

test("normalize lists dedupes items and repairs picked ids", () => {
  const lists = normalizeLists([{
    id: "l1", name: "Names", mode: "bogus", teamCount: 9,
    items: [{ id: "a", name: "Ana" }, { id: "a", name: "ana" }, { id: "b", name: "Ben" }],
    pickedIds: ["a", "missing", "a"],
  }]);
  assert.equal(lists[0].items.length, 2);
  assert.equal(lists[0].mode, "pick");
  assert.deepEqual(lists[0].pickedIds, ["a"]);
});

test("receipt text names result, list, mode, veto", () => {
  const text = receiptText("Names", "pick", decisionResult(["Ana", "Ben"], "pick", 2, 3, true), true);
  assert.match(text, /SpinShift result:/);
  assert.match(text, /Veto used: Yes\./);
});
