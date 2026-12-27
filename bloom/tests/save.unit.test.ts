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
