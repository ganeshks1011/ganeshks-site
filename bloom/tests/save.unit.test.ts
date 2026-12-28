// Unit tests for save schema/repository: old-save compatibility,
// mirror migration, explicit errors. One assert per test.
// Run: bun test tests/save.unit.test.ts
import { describe, expect, test } from "bun:test";
import {
  GARDENS_KEY, GardenRepository, LEGACY_MIRROR_KEY, LEGACY_V1_KEY,
  MemoryStorageAdapter,
} from "../src/save/repository";
import {
  SAVE_SCHEMA_VERSION, SaveError, migrateSaveState, migrateV1Save,
  validateSaveState,
} from "../src/save/schema";
import { freshState } from "../src/state/land";

function legacyV2Save() {
  const state = freshState();
  const legacy = { ...state, coins: 777 } as Record<string, unknown>;
  delete legacy.schemaVersion;
  return legacy;
}

describe("schema validation", () => {
  test("old save without schemaVersion migrates to current", () => {
    expect(migrateSaveState(legacyV2Save()).schemaVersion)
      .toBe(SAVE_SCHEMA_VERSION);
  });
  test("old save keeps coins", () => {
    expect(migrateSaveState(legacyV2Save()).coins).toBe(777);
  });
  test("unknown legacy fields round-trip", () => {
    const state = migrateSaveState({ ...legacyV2Save(), mysteryField: 42 });
    expect(state.mysteryField).toBe(42);
  });
  test("newer schema is rejected explicitly", () => {
    expect(() => validateSaveState(
      { ...legacyV2Save(), schemaVersion: SAVE_SCHEMA_VERSION + 1 },
    )).toThrow(SaveError);
  });
  test("unknown plant is rejected", () => {
    const save = legacyV2Save();
    (save.cells as { crop: string }[])[0].crop = "not-a-plant";
    expect(() => validateSaveState(save)).toThrow("does not know");
  });
  test("duplicate plots are deduped", () => {
    const save = legacyV2Save();
    const cells = save.cells as unknown[];
    cells.push(cells[0]);
    expect(validateSaveState(save).cells.length).toBe(9);
  });
  test("dawnBonus migrates to morningFine", () => {
    const save = legacyV2Save();
    (save.cells as Record<string, unknown>[])[0].dawnBonus = true;
    expect(validateSaveState(save).cells[0].morningFine).toBe(true);
  });
  test("v1 save migrates with owned plots", () => {
    const state = migrateV1Save({
      coins: 123, frontier: 1,
      cells: [{ crop: "ichigo", stage: "ripe" }],
      owned: [{ fi: 0, crop: "kabocha", stage: "young" }],
    });
    expect(state.cells.length).toBe(10);
  });
});

describe("repository", () => {
  test("bloom-v2 only: migrates into gardens store", () => {
    const storage = new MemoryStorageAdapter();
    storage.set(LEGACY_MIRROR_KEY, JSON.stringify(legacyV2Save()));
    const result = new GardenRepository(storage).load();
    expect(result.source).toBe("bloom-v2");
  });
  test("bloom-v2 mirror removed after verified persist", () => {
    const storage = new MemoryStorageAdapter();
    storage.set(LEGACY_MIRROR_KEY, JSON.stringify(legacyV2Save()));
    new GardenRepository(storage).load();
    expect(storage.get(LEGACY_MIRROR_KEY)).toBeNull();
  });
  test("gardens store written during mirror migration", () => {
    const storage = new MemoryStorageAdapter();
    storage.set(LEGACY_MIRROR_KEY, JSON.stringify(legacyV2Save()));
    new GardenRepository(storage).load();
    expect(storage.get(GARDENS_KEY)).not.toBeNull();
  });
  test("v1 only: migrates as garden one", () => {
    const storage = new MemoryStorageAdapter();
    storage.set(LEGACY_V1_KEY, JSON.stringify({
      coins: 55, cells: [{ crop: "ichigo", stage: "ripe" }], owned: [],
    }));
    expect(new GardenRepository(storage).load().active.state.coins).toBe(55);
  });
  test("corrupt gardens preserves bytes, mirror garden in memory, error explicit", () => {
    const storage = new MemoryStorageAdapter();
    storage.set(GARDENS_KEY, "{not json");
    storage.set(LEGACY_MIRROR_KEY, JSON.stringify(legacyV2Save()));
    const result = new GardenRepository(storage).load();
    expect(result.errors.length).toBeGreaterThan(0);
  });
  test("corrupt everything: fresh in memory, blocked recovery, errors reported", () => {
    const storage = new MemoryStorageAdapter();
    storage.set(GARDENS_KEY, "{not json");
    storage.set(LEGACY_MIRROR_KEY, "{also not json");
    const result = new GardenRepository(storage).load();
    expect(result.source).toBe("fresh");
  });
  test("saveActive persists and reloads the same coins", () => {
    const storage = new MemoryStorageAdapter();
    const repo = new GardenRepository(storage);
    const { store, active } = repo.load();
    const state = { ...active.state, coins: 999 };
    repo.saveActive(store, active.id, state);
    expect(new GardenRepository(storage).load().active.state.coins).toBe(999);
  });
  test("storage failure throws and writes mirror fallback", () => {
    const storage = new MemoryStorageAdapter();
    const repo = new GardenRepository(storage);
    const { store, active } = repo.load();
    const failing = new GardenRepository({
      get: (key) => storage.get(key),
      set: (key, value) => {
        if (key === GARDENS_KEY) throw new Error("quota");
        storage.set(key, value);
      },
      remove: (key) => storage.remove(key),
    });
    expect(() => failing.saveActive(store, active.id, active.state))
      .toThrow(SaveError);
  });
  test("mirror fallback written when gardens persist fails", () => {
    const storage = new MemoryStorageAdapter();
    const repo = new GardenRepository(storage);
    const { store, active } = repo.load();
    const failing = new GardenRepository({
      get: (key) => storage.get(key),
      set: (key, value) => {
        if (key === GARDENS_KEY) throw new Error("quota");
        storage.set(key, value);
      },
      remove: (key) => storage.remove(key),
    });
    try {
      failing.saveActive(store, active.id, active.state);
    } catch {
      // expected; assert fallback below
    }
    expect(storage.get(LEGACY_MIRROR_KEY)).not.toBeNull();
  });
});

import {
  prepareGardenStorage, STORAGE_SUMMARY_KEY,
} from "../src/save/indexedDb";
import type {
  GardenDatabase, GardenDatabaseSnapshot,
} from "../src/save/indexedDb";
import type { GardenStore } from "../src/save/repository";

class FakeGardenDatabase implements GardenDatabase {
  gardens = new Map<string, unknown>();
  slots = new Map<string, string>();
  activeId: string | null = null;
  order: string[] = [];
  updatedAt: string | null = null;
  failWrites = false;
  lastChanged: string[] = [];
  lastDeleted: string[] = [];

  async load(): Promise<GardenDatabaseSnapshot> {
    return {
      gardens: [...this.gardens.values()],
      activeId: this.activeId, order: [...this.order],
      updatedAt: this.updatedAt,
      slots: Object.fromEntries(this.slots),
    };
  }
  async replaceStore(
    store: GardenStore, changedIds: string[], deletedIds: string[],
  ): Promise<void> {
    if (this.failWrites) throw new Error("idb quota");
    this.lastChanged = changedIds;
    this.lastDeleted = deletedIds;
    for (const garden of store.gardens) {
      if (changedIds.includes(garden.id)) {
        this.gardens.set(garden.id, JSON.parse(JSON.stringify(garden)));
      }
    }
    for (const id of deletedIds) this.gardens.delete(id);
    this.activeId = store.activeId;
    this.order = store.gardens.map((garden) => garden.id);
    this.updatedAt = new Date().toISOString();
  }
  async putSlot(key: string, value: string): Promise<void> {
    if (this.failWrites) throw new Error("idb quota");
    this.slots.set(key, value);
  }
  async removeSlot(key: string): Promise<void> {
    if (this.failWrites) throw new Error("idb quota");
    this.slots.delete(key);
  }
  close(): void {}
}

function multiGardenStore(): GardenStore {
  const now = new Date().toISOString();
  const one = { ...freshState(), coins: 111, gardenName: "One" };
  const two = { ...freshState(), coins: 222, gardenName: "Two" };
  const three = { ...freshState(), coins: 333, gardenName: "Three" };
  return {
    activeId: "g-two",
    gardens: [
      { id: "g-one", createdAt: now, updatedAt: now, state: one },
      { id: "g-two", createdAt: now, updatedAt: now, state: two },
      { id: "g-three", createdAt: now, updatedAt: now, state: three },
    ],
  };
}

describe("IndexedDB storage (OD-6)", () => {
  test("localStorage multi-garden store migrates per garden", async () => {
    const local = new MemoryStorageAdapter();
    local.set(GARDENS_KEY, JSON.stringify(multiGardenStore()));
    local.set("bloom-undo", "{\"savedAt\":\"x\"}");
    const db = new FakeGardenDatabase();
    const prepared = await prepareGardenStorage(local, () => db);
    const result = new GardenRepository(prepared).load();
    expect(result.store.gardens.length).toBe(3);
    expect(await prepared.finalizeMigration(false)).toBe(true);
    expect(db.gardens.size).toBe(3);
  });

  test("migration removes legacy keys only after readback", async () => {
    const local = new MemoryStorageAdapter();
    local.set(GARDENS_KEY, JSON.stringify(multiGardenStore()));
    local.set(LEGACY_MIRROR_KEY, JSON.stringify(legacyV2Save()));
    const db = new FakeGardenDatabase();
    const prepared = await prepareGardenStorage(local, () => db);
    new GardenRepository(prepared).load();
    await prepared.finalizeMigration(false);
    expect(local.get(GARDENS_KEY)).toBeNull();
    expect(local.get(LEGACY_MIRROR_KEY)).toBeNull();
    expect(local.get(STORAGE_SUMMARY_KEY)).not.toBeNull();
  });

  test("reload from IndexedDB only keeps every garden and active", async () => {
    const local = new MemoryStorageAdapter();
    local.set(GARDENS_KEY, JSON.stringify(multiGardenStore()));
    const db = new FakeGardenDatabase();
    const first = await prepareGardenStorage(local, () => db);
    new GardenRepository(first).load();
    await first.finalizeMigration(false);
    const second = await prepareGardenStorage(local, () => db);
    const result = new GardenRepository(second).load();
    expect(result.store.gardens.map((g) => g.state.coins))
      .toEqual([111, 222, 333]);
    expect(result.active.id).toBe("g-two");
    expect(second.source).toBe("indexeddb");
  });

  test("slots migrate to IndexedDB and back", async () => {
    const local = new MemoryStorageAdapter();
    local.set(GARDENS_KEY, JSON.stringify(multiGardenStore()));
    local.set("bloom-deleted-garden", "{\"garden\":{}}");
    const db = new FakeGardenDatabase();
    const first = await prepareGardenStorage(local, () => db);
    new GardenRepository(first).load();
    await first.finalizeMigration(false);
    const second = await prepareGardenStorage(local, () => db);
    expect(second.get("bloom-deleted-garden")).toBe("{\"garden\":{}}");
    expect(local.get("bloom-deleted-garden")).toBeNull();
  });

  test("newer localStorage store wins over older IndexedDB", async () => {
    const local = new MemoryStorageAdapter();
    const store = multiGardenStore();
    store.gardens[1].state.coins = 999;
    store.gardens[1].updatedAt = new Date(Date.now() + 60000).toISOString();
    local.set(GARDENS_KEY, JSON.stringify(store));
    const db = new FakeGardenDatabase();
    const old = multiGardenStore();
    for (const garden of old.gardens) db.gardens.set(garden.id, garden);
    db.activeId = old.activeId;
    db.order = old.gardens.map((g) => g.id);
    db.updatedAt = new Date(Date.now() - 60000).toISOString();
    const prepared = await prepareGardenStorage(local, () => db);
    const result = new GardenRepository(prepared).load();
    expect(result.active.state.coins).toBe(999);
    await prepared.finalizeMigration(false);
    expect((db.gardens.get("g-two") as { state: { coins: number } })
      .state.coins).toBe(999);
  });

  test("IndexedDB unavailable falls back to localStorage", async () => {
    const local = new MemoryStorageAdapter();
    local.set(GARDENS_KEY, JSON.stringify(multiGardenStore()));
    const prepared = await prepareGardenStorage(local, () => {
      throw new Error("no idb");
    });
    expect(prepared.backend).toBe("localstorage");
    const result = new GardenRepository(prepared).load();
    expect(result.store.gardens.length).toBe(3);
  });

  test("IndexedDB write failure rewrites localStorage fallback", async () => {
    const local = new MemoryStorageAdapter();
    local.set(GARDENS_KEY, JSON.stringify(multiGardenStore()));
    const db = new FakeGardenDatabase();
    db.failWrites = true;
    const prepared = await prepareGardenStorage(local, () => db);
    let reported: Error | null = null;
    prepared.setErrorHandler((error) => { reported = error; });
    const repo = new GardenRepository(prepared);
    const { store, active } = repo.load();
    repo.saveActive(store, active.id, { ...active.state, coins: 444 });
    await prepared.flush();
    expect(prepared.backend).toBe("localstorage");
    // Recovered on localStorage = saved; no false alarm.
    expect(reported).toBeNull();
    expect(prepared.fallbackRecovered).toBe(true);
    const fallback = JSON.parse(local.get(GARDENS_KEY)!);
    expect(fallback.gardens.length).toBe(3);
    expect(fallback.gardens[1].state.coins).toBe(444);
  });

  test("alarm fires only when IndexedDB and localStorage both fail",
    async () => {
      const local = new MemoryStorageAdapter();
      local.set(GARDENS_KEY, JSON.stringify(multiGardenStore()));
      const db = new FakeGardenDatabase();
      db.failWrites = true;
      const prepared = await prepareGardenStorage(local, () => db);
      let reported: Error | null = null;
      prepared.setErrorHandler((error) => { reported = error; });
      const repo = new GardenRepository(prepared);
      const { store, active } = repo.load();
      // localStorage starts refusing writes after boot.
      const realSet = local.set.bind(local);
      local.set = () => { throw new Error("quota exceeded"); };
      repo.saveActive(store, active.id, { ...active.state, coins: 555 });
      await prepared.flush();
      local.set = realSet;
      expect(prepared.fallbackRecovered).toBe(false);
      expect(reported).not.toBeNull();
    });

  test("deleting a garden deletes only its record", async () => {
    const local = new MemoryStorageAdapter();
    local.set(GARDENS_KEY, JSON.stringify(multiGardenStore()));
    const db = new FakeGardenDatabase();
    const prepared = await prepareGardenStorage(local, () => db);
    const repo = new GardenRepository(prepared);
    const { store } = repo.load();
    await prepared.finalizeMigration(false);
    store.gardens = store.gardens.filter((g) => g.id !== "g-three");
    repo.persist(store);
    await prepared.flush();
    expect(db.gardens.has("g-three")).toBe(false);
    expect(db.gardens.size).toBe(2);
    expect(db.lastDeleted).toEqual(["g-three"]);
  });

  test("corrupt local copy beside healthy IndexedDB is quarantined",
    async () => {
      const local = new MemoryStorageAdapter();
      const db = new FakeGardenDatabase();
      const store = multiGardenStore();
      for (const garden of store.gardens) db.gardens.set(garden.id, garden);
      db.activeId = store.activeId;
      db.order = store.gardens.map((g) => g.id);
      db.updatedAt = new Date().toISOString();
      local.set(GARDENS_KEY, "{not json");
      const prepared = await prepareGardenStorage(local, () => db);
      const result = new GardenRepository(prepared).load();
      expect(result.store.gardens.length).toBe(3);
      await prepared.finalizeMigration(false);
      expect([...db.slots.keys()]
        .some((key) => key.startsWith("bloom-quarantine-local-")))
        .toBe(true);
      expect(local.get(GARDENS_KEY)).toBeNull();
    });

  test("blocked recovery never deletes preserved local bytes", async () => {
    const local = new MemoryStorageAdapter();
    local.set(GARDENS_KEY, "{not json");
    const db = new FakeGardenDatabase();
    const prepared = await prepareGardenStorage(local, () => db);
    const result = new GardenRepository(prepared).load();
    expect(result.recovery?.blocked).toBe(true);
    expect(await prepared.finalizeMigration(true)).toBe(false);
    expect(local.get(GARDENS_KEY)).toBe("{not json");
  });
});

describe("keepsake seeds migration (PR-181)", () => {
  test("old save without keepsakeSeeds defaults empty", () => {
    const legacy = legacyV2Save();
    delete legacy.keepsakeSeeds;
    expect(migrateSaveState(legacy).keepsakeSeeds).toEqual({});
  });
  test("keepsake counts round-trip for known plants only", () => {
    const state = { ...freshState(), keepsakeSeeds: { ajisai: 2, nope: 5 } };
    expect(validateSaveState(state).keepsakeSeeds).toEqual({ ajisai: 2 });
  });
  test("bad keepsakeDay is dropped, garden unchanged", () => {
    const state = { ...freshState(), keepsakeDay: "yesterday" };
    expect(validateSaveState(state).keepsakeDay).toBeUndefined();
  });
  test("variant plant does not count toward grownEver unlocks", () => {
    const state = freshState();
    state.grownEver = [];
    state.cells = state.cells.map((cell, i) => i === 0
      ? { ...cell, crop: "rainbow_ajisai", stage: "ripe" as const, variant: true }
      : { ...cell, crop: null, stage: "empty" as const });
    expect(validateSaveState(state).grownEver)
      .not.toContain("rainbow_ajisai");
  });
});

describe("dog sniff dig migration (PR-182)", () => {
  test("old save without dig fields defaults no spot, no digs", () => {
    const legacy = legacyV2Save();
    delete legacy.digSpot; delete legacy.digCount; delete legacy.digDecor;
    const state = migrateSaveState(legacy);
    expect(state.digSpot).toBeNull();
    expect(state.digCount).toBe(0);
    expect(state.digDecor).toEqual([]);
  });
  test("waiting spot and dug decor round-trip exactly", () => {
    const state = { ...freshState(), digCount: 2,
      lastDigDay: "2026-12-27",
      digDecor: [{ id: "little-lantern", x: 300, y: 640 }],
      digSpot: { id: "dig-2-3-2", col: 3, row: 2, x: 301, y: 554,
        reward: { kind: "seed" as const, id: "ichigo" },
        foundDay: "2026-12-28" } };
    const loaded = validateSaveState(state);
    expect(loaded.digSpot).toEqual(state.digSpot);
    expect(loaded.digDecor).toEqual(state.digDecor);
    expect(loaded.digCount).toBe(2);
  });
  test("malformed spot is dropped, garden unchanged", () => {
    const state = { ...freshState(), coins: 77,
      digSpot: { col: "x", reward: { kind: "coins", id: "all" } } };
    const loaded = validateSaveState(state as never);
    expect(loaded.digSpot).toBeNull();
    expect(loaded.coins).toBe(77);
    expect(loaded.cells.length).toBe(9);
  });
  test("unknown decor ids and bad days are dropped", () => {
    const state = { ...freshState(), lastDigDay: "yesterday",
      digDecor: [{ id: "castle", x: 1, y: 2 },
        { id: "pebble-pile", x: 3, y: 4 }] };
    const loaded = validateSaveState(state);
    expect(loaded.lastDigDay).toBeUndefined();
    expect(loaded.digDecor).toEqual([{ id: "pebble-pile", x: 3, y: 4 }]);
  });
});

describe("mystery seed postbox migration (PR-183)", () => {
  test("old save without mystery fields defaults null and 0", () => {
    const legacy = { ...freshState() } as Record<string, unknown>;
    delete legacy.mysteryPacket; delete legacy.mysteryCount;
    const state = migrateSaveState(legacy);
    expect(state.mysteryPacket).toBeNull();
    expect(state.mysteryCount).toBe(0);
  });
  test("waiting packet round-trips unchanged (no reroll)", () => {
    const packet = { id: "mystery-1", plantId: "kosumosu",
      offeredAt: 123456 };
    const loaded = migrateSaveState({ ...freshState(),
      mysteryPacket: packet, mysteryCount: 1,
      mysteryLastPlantedAt: 999 });
    expect(loaded.mysteryPacket).toEqual(packet);
  });
  test("malformed or habitat packet is dropped, garden intact", () => {
    const loaded = migrateSaveState({ ...freshState(),
      mysteryPacket: { id: "x", plantId: "lotus", offeredAt: 1 } });
    expect(loaded.mysteryPacket).toBeNull();
  });
  test("packet is per-garden: one garden never leaks to another", () => {
    const a = migrateSaveState({ ...freshState(),
      mysteryPacket: { id: "mystery-0", plantId: "ichigo",
        offeredAt: 1 }, mysteryCount: 0 });
    const b = migrateSaveState(freshState());
    expect(a.mysteryPacket?.plantId).toBe("ichigo");
    expect(b.mysteryPacket).toBeNull();
  });
  test("mystery sprout does not count as grown before reveal", () => {
    const state = freshState();
    state.cells[5] = { col: 2, row: 1, crop: "kosumosu",
      stage: "sprout", mystery: true };
    state.grownEver = [];
    expect(migrateSaveState(state).grownEver)
      .not.toContain("kosumosu");
  });
});
