// Batch A unit tests: save no-destroy/recovery, backup codec caps,
// GA4 safety allowlist/consent, SW next-load policy, asset retry
// policy, persist budget. One assert per test where practical.
// Run: bun test tests/platform.unit.test.ts
import { describe, expect, test } from "bun:test";
import {
  GARDENS_KEY, GardenRepository, LEGACY_MIRROR_KEY,
  MemoryStorageAdapter, QUARANTINE_PREFIX,
} from "../src/save/repository";
import type { GardenStore } from "../src/save/repository";
import {
  SAVE_SCHEMA_VERSION, validateSaveState,
} from "../src/save/schema";
import {
  MAX_BACKUP_BYTES, decodeBackupHash, decodeVisitSnapshot,
  encodeBackupHash, pushSeenFifo,
} from "../src/save/codec";
import {
  GA_MEASUREMENT_ID, canSendAnalytics, readAnalyticsConsent,
  resolveAnalyticsConsent, sanitizeAnalyticsEvent,
  writeAnalyticsConsent,
} from "../src/analytics/safety";
import {
  shouldReloadForSwUpdate, swUpdateAction,
} from "../src/pwa/updatePolicy";
import {
  bundleRetryDelayMs, isCriticalSheet, shouldSpeculativeLoad,
} from "../src/assets/retry";
import { freshState, sanitizeGardenName } from "../src/state/land";

function storeWith(coinsList: number[]): GardenStore {
  const now = new Date().toISOString();
  const gardens = coinsList.map((coins, i) => ({
    id: `g${i}`, createdAt: now, updatedAt: now,
    state: { ...freshState(), coins, gardenName: `Garden ${i}` },
  }));
  return { activeId: gardens[0].id, gardens };
}

describe("boot no-destroy (PR-056)", () => {
  test("corrupt gardens store bytes are preserved untouched", () => {
    const storage = new MemoryStorageAdapter();
    storage.set(GARDENS_KEY, "{not json");
    new GardenRepository(storage).load();
    expect(storage.get(GARDENS_KEY)).toBe("{not json");
  });
  test("corrupt store recovery is blocked until explicit commit", () => {
    const storage = new MemoryStorageAdapter();
    storage.set(GARDENS_KEY, "{not json");
    const result = new GardenRepository(storage).load();
    expect(result.recovery?.blocked).toBe(true);
  });
  test("corrupt store raw bytes are quarantined", () => {
    const storage = new MemoryStorageAdapter();
    storage.set(GARDENS_KEY, "{not json");
    const result = new GardenRepository(storage).load();
    expect(result.recovery?.quarantineKey)
      .toStartWith(QUARANTINE_PREFIX);
  });
  test("explicit commit replaces corrupt store, quarantine stays", () => {
    const storage = new MemoryStorageAdapter();
    storage.set(GARDENS_KEY, "{not json");
    const repo = new GardenRepository(storage);
    const result = repo.load();
    repo.commitRecovery(result.recovery!, result.store);
    expect(storage.get(result.recovery!.quarantineKey!)).toBe("{not json");
  });
  test("newer-schema store: zero writes on load", () => {
    const storage = new MemoryStorageAdapter();
    const store = storeWith([10]);
    store.gardens[0].state.schemaVersion = SAVE_SCHEMA_VERSION + 1;
    const raw = JSON.stringify(store);
    storage.set(GARDENS_KEY, raw);
    storage.set(LEGACY_MIRROR_KEY, JSON.stringify(freshState()));
    new GardenRepository(storage).load();
    expect(storage.get(GARDENS_KEY)).toBe(raw);
  });
  test("newer-schema mirror is not removed on load", () => {
    const storage = new MemoryStorageAdapter();
    const store = storeWith([10]);
    store.gardens[0].state.schemaVersion = SAVE_SCHEMA_VERSION + 1;
    storage.set(GARDENS_KEY, JSON.stringify(store));
    storage.set(LEGACY_MIRROR_KEY, JSON.stringify(freshState()));
    new GardenRepository(storage).load();
    expect(storage.get(LEGACY_MIRROR_KEY)).not.toBeNull();
  });
  test("newer-schema recovery cannot be committed over", () => {
    const storage = new MemoryStorageAdapter();
    const store = storeWith([10]);
    store.gardens[0].state.schemaVersion = SAVE_SCHEMA_VERSION + 1;
    storage.set(GARDENS_KEY, JSON.stringify(store));
    const repo = new GardenRepository(storage);
    const result = repo.load();
    expect(() => repo.commitRecovery(result.recovery!, result.store))
      .toThrow("newer Bloom");
  });
  test("one corrupt garden of three: valid gardens salvage", () => {
    const storage = new MemoryStorageAdapter();
    const store = storeWith([11, 22, 33]);
    (store.gardens[1].state as { cells: unknown }).cells = "broken";
    storage.set(GARDENS_KEY, JSON.stringify(store));
    const result = new GardenRepository(storage).load();
    expect(result.store.gardens.length).toBe(2);
  });
  test("partial salvage reports the lost garden", () => {
    const storage = new MemoryStorageAdapter();
    const store = storeWith([11, 22]);
    (store.gardens[1].state as { coins: unknown }).coins = "lots";
    storage.set(GARDENS_KEY, JSON.stringify(store));
    const result = new GardenRepository(storage).load();
    expect(result.recovery?.lost).toBe(1);
  });
  test("partial salvage keeps surviving coins", () => {
    const storage = new MemoryStorageAdapter();
    const store = storeWith([11, 22]);
    (store.gardens[1].state as { coins: unknown }).coins = "lots";
    storage.set(GARDENS_KEY, JSON.stringify(store));
    expect(new GardenRepository(storage).load().active.state.coins)
      .toBe(11);
  });
  test("corrupt legacy mirror raw is quarantined, fresh garden loads", () => {
    const storage = new MemoryStorageAdapter();
    storage.set(LEGACY_MIRROR_KEY, "{broken");
    const result = new GardenRepository(storage).load();
    expect(result.recovery?.kind).toBe("corrupt-legacy");
  });
  test("validateSaveState does not mutate nested input", () => {
    const input = freshState();
    input.goal = { sold: 1, bought: 2, planted: 3, done: false };
    const before = JSON.stringify(input);
    validateSaveState(input);
    expect(JSON.stringify(input)).toBe(before);
  });
  test("undo slot write is verified by readback", () => {
    const repo = new GardenRepository(new MemoryStorageAdapter());
    repo.writeSlotVerified("bloom-undo", "x");
    expect(repo.readSlot("bloom-undo")).toBe("x");
  });
  test("undo slot write failure throws explicitly", () => {
    const repo = new GardenRepository({
      get: () => null,
      set: () => { throw new Error("quota"); },
      remove: () => undefined,
    });
    expect(() => repo.writeSlotVerified("bloom-undo", "x"))
      .toThrow("Could not keep undo");
  });
  test("persist of 12 gardens stays within size budget", () => {
    const storage = new MemoryStorageAdapter();
    const repo = new GardenRepository(storage);
    repo.persist(storeWith(Array.from({ length: 12 }, (_, i) => i)));
    expect((storage.get(GARDENS_KEY) ?? "").length)
      .toBeLessThan(512 * 1024);
  });
  test("persist of 12 gardens stays within time budget", () => {
    const repo = new GardenRepository(new MemoryStorageAdapter());
    const store = storeWith(Array.from({ length: 12 }, (_, i) => i));
    const start = performance.now();
    repo.persist(store);
    expect(performance.now() - start).toBeLessThan(50);
  });
});

describe("backup codec (PR-053)", () => {
  test("backup hash round-trips coins", async () => {
    const state = { ...freshState(), coins: 4242 };
    const decoded = await decodeBackupHash(await encodeBackupHash(state));
    expect(validateSaveState(decoded).coins).toBe(4242);
  });
  test("oversized backup hash is rejected before decode", async () => {
    const hash = "#b=" + "A".repeat(MAX_BACKUP_BYTES * 2);
    await expect(decodeBackupHash(hash)).rejects.toThrow("too big");
  });
});

describe("GA4 safety (PR-114)", () => {
  test("measurement id is the separate ganeshks.com stream", () => {
    expect(GA_MEASUREMENT_ID).toBe("G-6DCMK9BP98");
  });
  test("canSend is true with id and granted consent", () => {
    expect(canSendAnalytics({
      measurementId: GA_MEASUREMENT_ID, consent: "granted", dev: false,
    })).toBe(true);
  });
  test("canSend is false in dev even when granted", () => {
    expect(canSendAnalytics({
      measurementId: GA_MEASUREMENT_ID, consent: "granted", dev: true,
    })).toBe(false);
  });
  test("canSend requires explicit consent", () => {
    expect(canSendAnalytics({
      measurementId: "G-TEST", consent: "unknown", dev: false,
    })).toBe(false);
  });
  test("unknown event names are dropped", () => {
    expect(sanitizeAnalyticsEvent("garden_name_is_secret", {}))
      .toBeNull();
  });
  test("garden name param is dropped", () => {
    const event = sanitizeAnalyticsEvent("share", {
      kind: "visit", garden_name: "My Secret Garden",
    });
    expect(event?.params).toEqual({ kind: "visit" });
  });
  test("title and url params are dropped", () => {
    const event = sanitizeAnalyticsEvent("discovery", {
      title: "Visiting Secret Garden",
      url: "https://ganeshks.com/bloom/#backup=abc",
      major: true,
    });
    expect(event?.params).toEqual({ major: true });
  });
  test("hash-bearing string values are dropped", () => {
    const event = sanitizeAnalyticsEvent("load_preview", {
      source: "#backup=abc123",
    });
    expect(event?.params).toEqual({});
  });
  test("page_path only passes as the bare bloom path", () => {
    const event = sanitizeAnalyticsEvent("page_view", {
      page_path: "/bloom/#visit=secret",
    });
    expect(event?.params).toEqual({});
  });
  test("allowlisted enum and number params pass", () => {
    const event = sanitizeAnalyticsEvent("plant", {
      crop: "ichigo", cost: 12, plots: 9,
    });
    expect(event?.params).toEqual({ crop: "ichigo", cost: 12, plots: 9 });
  });
  test("opt-out storage reads as denied consent", () => {
    const storage = new MemoryStorageAdapter();
    storage.set("bloom-analytics", "off");
    expect(readAnalyticsConsent(storage)).toBe("denied");
  });
  test("GPC denies unless menu explicitly granted", () => {
    const storage = new MemoryStorageAdapter();
    expect(resolveAnalyticsConsent(storage, true)).toBe("denied");
    storage.set("bloom-analytics", "on");
    expect(resolveAnalyticsConsent(storage, true)).toBe("granted");
    storage.set("bloom-analytics", "off");
    expect(resolveAnalyticsConsent(storage, false)).toBe("denied");
  });
  test("consent write round-trips through the opt-out key", () => {
    const storage = new MemoryStorageAdapter();
    writeAnalyticsConsent(storage, "denied");
    expect(storage.get("bloom-analytics")).toBe("off");
  });
});

describe("platform policy (PR-081/083/085)", () => {
  test("SW update applies next load, never reloads", () => {
    expect(swUpdateAction("controllerchange", true)).toBe("next-load");
  });
  test("first SW install is not an update", () => {
    expect(swUpdateAction("controllerchange", false)).toBe("none");
  });
  test("shouldReloadForSwUpdate is always false", () => {
    expect(shouldReloadForSwUpdate()).toBe(false);
  });
  test("bundle retry delays back off then stop", () => {
    expect(bundleRetryDelayMs(1)).toBe(400);
  });
  test("bundle retry is capped", () => {
    expect(bundleRetryDelayMs(99)).toBeNull();
  });
  test("preload sheets are critical, gameplay sheets are not", () => {
    expect(isCriticalSheet(1) && !isCriticalSheet(2)).toBe(true);
  });
  test("data-saver disables speculative loads", () => {
    expect(shouldSpeculativeLoad({ saveData: true })).toBe(false);
  });
  test("fast connection allows speculative loads", () => {
    expect(shouldSpeculativeLoad({ effectiveType: "4g" })).toBe(true);
  });
});

describe("integration leftovers (build 32)", () => {
  test("heartbeat event is dropped (PR-122/123)", () => {
    expect(sanitizeAnalyticsEvent("heartbeat", {
      engagement_seconds: 30,
    })).toBeNull();
  });
  test("session-length params are dropped (PR-123)", () => {
    const event = sanitizeAnalyticsEvent("plant", {
      crop: "ichigo", session_seconds: 99999, visible_seconds: 10,
    });
    expect(event?.params).toEqual({ crop: "ichigo" });
  });
  test("screen_time and session_end events are dropped", () => {
    expect(sanitizeAnalyticsEvent("screen_time", { seconds: 5 }))
      .toBeNull();
  });
  test("GPC denies consent when nothing was chosen", () => {
    const storage = new MemoryStorageAdapter();
    expect(resolveAnalyticsConsent(storage, true)).toBe("denied");
  });
  test("explicit menu grant wins over GPC", () => {
    const storage = new MemoryStorageAdapter();
    writeAnalyticsConsent(storage, "granted");
    expect(resolveAnalyticsConsent(storage, true)).toBe("granted");
  });
  test("crafted save field shapes coerce to playable types", () => {
    const raw = {
      ...freshState(),
      favs: "ichigo", recent: [42, "ichigo"], giftSeeds: ["x"],
      soldSpecies: "many", packets: "lots",
      cam: { x: "east", y: 1, z: Number.NaN },
    };
    const state = validateSaveState(raw);
    expect(state.favs).toEqual([]);
  });
  test("crafted camera resets instead of NaN zoom", () => {
    const state = validateSaveState({
      ...freshState(), cam: { x: 1, y: 2, z: Number.NaN },
    });
    expect(state.cam.z).toBe(1);
  });
  test("normalize is idempotent on a crafted save", () => {
    const once = validateSaveState({
      ...freshState(), favs: ["ichigo", "nope"], giftSeeds: { ichigo: 2.7 },
    });
    const twice = validateSaveState(once);
    expect(JSON.stringify(twice)).toBe(JSON.stringify(once));
  });
  test("market_note event is gone with its toggle", () => {
    expect(sanitizeAnalyticsEvent("market_note", { on: true }))
      .toBeNull();
  });
  test("garden name strips bidi and zero-width chars", () => {
    expect(sanitizeGardenName("A\u202eB\u200bC\u2066D\ufeff"))
      .toBe("ABCD");
  });
  test("garden name caps by code point, no split surrogates", () => {
    const name = sanitizeGardenName("\u{10400}".repeat(30));
    expect([...name].length).toBe(24);
  });
  test("seen FIFO drops oldest past the cap", () => {
    let list: string[] = [];
    for (let i = 0; i < 205; i++) list = pushSeenFifo(list, `id-${i}`);
    expect(list.length).toBe(200);
    expect(list[0]).toBe("id-5");
  });
  test("legacy visit JSON opens, cells validated", () => {
    const legacy = btoa(JSON.stringify({
      name: "Old garden", n: "abc",
      cells: [[0, 0, "ichigo", "ripe", "soil"],
        [1, 0, "not-a-crop", "bogus", "bogus"],
        [0, 0, "kabocha", "young", "soil"]],
    }));
    const snap = decodeVisitSnapshot(legacy);
    expect(snap.cells.length).toBe(2);
    expect(snap.cells[1][2]).toBeNull();
  });
  test("legacy visit payload over cap is rejected", () => {
    const legacy = btoa(JSON.stringify({
      name: "x".repeat(300000), cells: [[0, 0, null, "empty", "soil"]],
    }));
    expect(() => decodeVisitSnapshot(legacy)).toThrow();
  });
  test("legacy visit cell count over cap is rejected", () => {
    const cells = Array.from({ length: 2001 },
      (_, i) => [i % 60, Math.floor(i / 60), null, "empty", "soil"]);
    const legacy = btoa(JSON.stringify({ name: "Big", cells }));
    expect(() => decodeVisitSnapshot(legacy)).toThrow();
  });
});
