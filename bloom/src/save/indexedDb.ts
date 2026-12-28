// IndexedDB garden storage (OD-6, decided 2026-12-27).
//
// Primary store: one IndexedDB record per garden, plus meta
// (active id + garden order) and slots (undo/delete/quarantine).
// GardenRepository stays synchronous over an in-memory cache seeded
// before boot; every write through the cache is queued to IndexedDB
// as a per-garden diff in one transaction. localStorage is the
// migration source and the emergency fallback: legacy keys are
// removed only after IndexedDB writes read back verified, and any
// IndexedDB failure rewrites the whole cache to localStorage and
// surfaces the error instead of losing the garden.
import {
  GARDENS_KEY, LEGACY_MIRROR_KEY, LEGACY_V1_KEY, QUARANTINE_PREFIX,
} from "./repository";
import type {
  GardenEntry, GardenStore, StorageAdapter,
} from "./repository";

export const INDEXED_DB_NAME = "bloom-gardens";
export const INDEXED_DB_VERSION = 1;
export const STORAGE_SUMMARY_KEY = "bloom-storage-v1";
const SLOT_KEYS = [
  "bloom-undo", "bloom-undo-kind", "bloom-deleted-garden",
  "bloom-clear-undo",
];
const LEGACY_KEYS = [GARDENS_KEY, LEGACY_MIRROR_KEY, LEGACY_V1_KEY];
const OPEN_TIMEOUT_MS = 2000;

export type StorageBackend = "indexeddb" | "localstorage";

export interface GardenDatabaseSnapshot {
  gardens: unknown[];
  activeId: string | null;
  order: string[];
  updatedAt: string | null;
  slots: Record<string, string>;
}

export interface GardenDatabase {
  load(): Promise<GardenDatabaseSnapshot>;
  replaceStore(
    store: GardenStore, changedIds: string[], deletedIds: string[],
  ): Promise<void>;
  putSlot(key: string, value: string): Promise<void>;
  removeSlot(key: string): Promise<void>;
  close(): void;
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error
      ?? new Error("IndexedDB request failed"));
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error
      ?? new Error("IndexedDB transaction failed"));
    tx.onabort = () => reject(tx.error
      ?? new Error("IndexedDB transaction aborted"));
  });
}

/** Browser IndexedDB: gardens / meta / slots object stores. */
export class BrowserGardenDatabase implements GardenDatabase {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private open(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          reject(new Error("IndexedDB open timed out"));
        }
      }, OPEN_TIMEOUT_MS);
      const request = indexedDB.open(INDEXED_DB_NAME, INDEXED_DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("gardens")) {
          db.createObjectStore("gardens", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("meta")) {
          db.createObjectStore("meta", { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains("slots")) {
          db.createObjectStore("slots", { keyPath: "key" });
        }
      };
      request.onsuccess = () => {
        clearTimeout(timer);
        const db = request.result;
        db.onversionchange = () => db.close();
        if (settled) {
          db.close();
          return;
        }
        settled = true;
        resolve(db);
      };
      request.onerror = () => {
        clearTimeout(timer);
        if (!settled) {
          settled = true;
          reject(request.error ?? new Error("IndexedDB open failed"));
        }
      };
      request.onblocked = () => {
        clearTimeout(timer);
        if (!settled) {
          settled = true;
          reject(new Error("IndexedDB open blocked"));
        }
      };
    });
    // A failed open may succeed on a later boot; do not cache failure.
    this.dbPromise.catch(() => { this.dbPromise = null; });
    return this.dbPromise;
  }

  async load(): Promise<GardenDatabaseSnapshot> {
    const db = await this.open();
    const tx = db.transaction(["gardens", "meta", "slots"], "readonly");
    const [gardens, meta, slots] = await Promise.all([
      requestResult(tx.objectStore("gardens").getAll()),
      requestResult(tx.objectStore("meta").get("store")),
      requestResult(tx.objectStore("slots").getAll()),
    ]);
    await transactionDone(tx);
    const metaRecord = (meta ?? {}) as Record<string, unknown>;
    const slotMap: Record<string, string> = {};
    for (const slot of slots as Array<Record<string, unknown>>) {
      if (typeof slot?.key === "string"
        && typeof slot?.value === "string") {
        slotMap[slot.key] = slot.value;
      }
    }
    return {
      gardens: Array.isArray(gardens) ? gardens : [],
      activeId: typeof metaRecord.activeId === "string"
        ? metaRecord.activeId : null,
      order: Array.isArray(metaRecord.order)
        ? metaRecord.order.filter(
          (id): id is string => typeof id === "string")
        : [],
      updatedAt: typeof metaRecord.updatedAt === "string"
        ? metaRecord.updatedAt : null,
      slots: slotMap,
    };
  }

  async replaceStore(
    store: GardenStore, changedIds: string[], deletedIds: string[],
  ): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(["gardens", "meta"], "readwrite");
    const gardens = tx.objectStore("gardens");
    const changed = new Set(changedIds);
    for (const garden of store.gardens) {
      if (changed.has(garden.id)) gardens.put(garden);
    }
    for (const id of deletedIds) gardens.delete(id);
    tx.objectStore("meta").put({
      key: "store",
      activeId: store.activeId,
      order: store.gardens.map((garden) => garden.id),
      updatedAt: new Date().toISOString(),
    });
    await transactionDone(tx);
  }

  async putSlot(key: string, value: string): Promise<void> {
    const db = await this.open();
    const tx = db.transaction("slots", "readwrite");
    tx.objectStore("slots").put({ key, value });
    await transactionDone(tx);
  }

  async removeSlot(key: string): Promise<void> {
    const db = await this.open();
    const tx = db.transaction("slots", "readwrite");
    tx.objectStore("slots").delete(key);
    await transactionDone(tx);
  }

  close(): void {
    void this.dbPromise?.then((db) => db.close()).catch(() => {});
    this.dbPromise = null;
  }
}

interface StoreInfo {
  text: string;
  updatedAtMs: number;
  ids: string[];
  activeId: string | null;
}

function parseStoreInfo(text: string | null): StoreInfo | null {
  if (!text) return null;
  try {
    const raw = JSON.parse(text) as Record<string, unknown>;
    if (!Array.isArray(raw.gardens) || !raw.gardens.length) return null;
    const ids: string[] = [];
    let updatedAtMs = 0;
    for (const garden of raw.gardens as Array<Record<string, unknown>>) {
      if (typeof garden?.id !== "string") return null;
      ids.push(garden.id);
      const at = Date.parse(String(garden.updatedAt ?? ""));
      if (Number.isFinite(at)) updatedAtMs = Math.max(updatedAtMs, at);
    }
    return {
      text, updatedAtMs, ids,
      activeId: typeof raw.activeId === "string" ? raw.activeId : null,
    };
  } catch {
    return null;
  }
}

function snapshotStoreInfo(
  snapshot: GardenDatabaseSnapshot,
): StoreInfo | null {
  const byId = new Map<string, unknown>();
  for (const garden of snapshot.gardens) {
    const id = (garden as Record<string, unknown>)?.id;
    if (typeof id === "string") byId.set(id, garden);
  }
  if (!byId.size) return null;
  const ordered: unknown[] = [];
  for (const id of snapshot.order) {
    if (byId.has(id)) {
      ordered.push(byId.get(id));
      byId.delete(id);
    }
  }
  ordered.push(...byId.values());
  const activeId = snapshot.activeId
    && ordered.some(
      (garden) => (garden as Record<string, unknown>).id
        === snapshot.activeId)
    ? snapshot.activeId
    : (ordered[0] as Record<string, unknown>).id as string;
  const text = JSON.stringify({ activeId, gardens: ordered });
  const info = parseStoreInfo(text);
  if (!info) return null;
  const metaMs = Date.parse(snapshot.updatedAt ?? "");
  if (Number.isFinite(metaMs)) {
    info.updatedAtMs = Math.max(info.updatedAtMs, metaMs);
  }
  return info;
}

function hashText(text: string): string {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36);
}

function isSlotKey(key: string): boolean {
  return SLOT_KEYS.includes(key) || key.startsWith(QUARANTINE_PREFIX);
}

/**
 * Synchronous cache adapter over IndexedDB. GardenRepository reads
 * and writes this exactly like localStorage; durability is queued
 * behind it, with localStorage fallback on any IndexedDB failure.
 */
export class PreparedGardenStorage implements StorageAdapter {
  backend: StorageBackend;
  readonly source: "indexeddb" | "localstorage" | "fresh";
  readonly errors: Error[] = [];
  lastSummaryText: string | null = null;
  private readonly cache = new Map<string, string>();
  private readonly gardenHashes = new Map<string, string>();
  private chain: Promise<void> = Promise.resolve();
  private pendingStore: GardenStore | null = null;
  private storeScheduled = false;
  private errorHandler: ((error: Error) => void) | null = null;
  private fallbackReported = false;
  /** True when IndexedDB failed but localStorage holds the garden:
   *  degraded, saved, and NOT a player-facing alarm. */
  fallbackRecovered = false;

  constructor(
    private readonly local: StorageAdapter,
    private readonly database: GardenDatabase | null,
    seed: Map<string, string>,
    source: PreparedGardenStorage["source"],
    private readonly dirtySlots: string[] = [],
  ) {
    this.backend = database ? "indexeddb" : "localstorage";
    this.source = source;
    for (const [key, value] of seed) this.cache.set(key, value);
    const info = parseStoreInfo(this.cache.get(GARDENS_KEY) ?? null);
    if (info && source === "indexeddb") {
      const store = JSON.parse(info.text) as GardenStore;
      for (const garden of store.gardens) {
        this.gardenHashes.set(garden.id, hashText(JSON.stringify(garden)));
      }
    }
  }

  setErrorHandler(handler: (error: Error) => void): void {
    this.errorHandler = handler;
  }

  get(key: string): string | null {
    if (this.backend === "localstorage") return this.local.get(key);
    return this.cache.get(key) ?? null;
  }

  set(key: string, value: string): void {
    if (this.backend === "localstorage") {
      this.local.set(key, value);
      this.cache.set(key, value);
      if (key === GARDENS_KEY) this.writeSummary(value);
      return;
    }
    this.cache.set(key, value);
    if (key === GARDENS_KEY) {
      this.writeSummary(value);
      const info = parseStoreInfo(value);
      if (info) this.enqueueStore(JSON.parse(value) as GardenStore);
      else this.enqueueSlot(key, value);
      return;
    }
    if (key === LEGACY_MIRROR_KEY) {
      // Emergency mirror: keep it in localStorage, where a fallback
      // boot will find it even if IndexedDB is gone.
      try { this.local.set(key, value); } catch { /* surfaced by caller */ }
      return;
    }
    if (isSlotKey(key)) this.enqueueSlot(key, value);
  }

  remove(key: string): void {
    if (this.backend === "localstorage") {
      this.local.remove(key);
      this.cache.delete(key);
      return;
    }
    this.cache.delete(key);
    if (isSlotKey(key)) this.enqueueSlotRemoval(key);
    if (key === LEGACY_MIRROR_KEY) {
      try { this.local.remove(key); } catch { /* best effort */ }
    }
  }

  keys(): string[] {
    return this.backend === "localstorage"
      ? (this.local.keys?.() ?? [])
      : [...this.cache.keys()];
  }

  /** Wait for every queued IndexedDB write to land. */
  async flush(): Promise<void> {
    for (const key of this.dirtySlots.splice(0)) {
      const value = this.cache.get(key);
      if (value !== undefined) this.enqueueSlot(key, value);
    }
    await this.chain;
  }

  /**
   * After boot load/save: verify IndexedDB holds every garden and
   * slot, then remove legacy localStorage keys. Blocked recovery
   * (corrupt/newer save) never deletes the preserved bytes.
   */
  async finalizeMigration(recoveryBlocked: boolean): Promise<boolean> {
    if (!this.database || this.backend !== "indexeddb"
      || recoveryBlocked) {
      return false;
    }
    try {
      // Persist the loaded store once so migration is verified even
      // when boot made no other write.
      const text = this.cache.get(GARDENS_KEY);
      const info = parseStoreInfo(text ?? null);
      if (info) this.enqueueStore(JSON.parse(info.text) as GardenStore);
      await this.flush();
      if (this.backend !== "indexeddb") return false;
      const snapshot = await this.database.load();
      const stored = snapshotStoreInfo(snapshot);
      if (!info || !stored
        || stored.ids.join(",") !== info.ids.join(",")
        || stored.activeId !== info.activeId) {
        throw new Error("IndexedDB gardens did not read back");
      }
      for (const [key, value] of this.cache) {
        if (isSlotKey(key) && snapshot.slots[key] !== value) {
          throw new Error(`IndexedDB slot ${key} did not read back`);
        }
      }
      for (const key of [...LEGACY_KEYS, ...SLOT_KEYS]) {
        try { this.local.remove(key); } catch { /* keep playing */ }
      }
      for (const key of this.local.keys?.() ?? []) {
        if (key.startsWith(QUARANTINE_PREFIX)) {
          try { this.local.remove(key); } catch { /* keep playing */ }
        }
      }
      if (text) this.writeSummary(text);
      return true;
    } catch (error) {
      this.fallBack(error);
      return false;
    }
  }

  close(): void {
    this.database?.close();
  }

  private writeSummary(storeText: string): void {
    try {
      const store = JSON.parse(storeText) as GardenStore;
      const active = store.gardens.find(
        (garden) => garden.id === store.activeId) ?? store.gardens[0];
      const crops = new Set<string>();
      for (const cell of active?.state.cells ?? []) {
        if (cell.crop) crops.add(cell.crop);
      }
      if (active?.state.currentSeed) crops.add(active.state.currentSeed);
      const summary = JSON.stringify({
        backend: this.backend,
        activeId: store.activeId,
        gardenCount: store.gardens.length,
        crops: [...crops],
        revision: hashText(storeText),
        updatedAt: new Date().toISOString(),
      });
      this.lastSummaryText = summary;
      this.local.set(STORAGE_SUMMARY_KEY, summary);
    } catch {
      // Summary only feeds smart-load/multi-tab hints; never block saves.
    }
  }

  private enqueueStore(store: GardenStore): void {
    this.pendingStore = store;
    if (this.storeScheduled) return;
    this.storeScheduled = true;
    this.chain = this.chain.then(async () => {
      this.storeScheduled = false;
      while (this.pendingStore && this.backend === "indexeddb") {
        const next = this.pendingStore;
        this.pendingStore = null;
        const changed: string[] = [];
        const nextHashes = new Map<string, string>();
        for (const garden of next.gardens) {
          const hash = hashText(JSON.stringify(garden));
          nextHashes.set(garden.id, hash);
          if (this.gardenHashes.get(garden.id) !== hash) {
            changed.push(garden.id);
          }
        }
        const deleted = [...this.gardenHashes.keys()]
          .filter((id) => !nextHashes.has(id));
        await this.database?.replaceStore(next, changed, deleted);
        this.gardenHashes.clear();
        for (const [id, hash] of nextHashes) {
          this.gardenHashes.set(id, hash);
        }
      }
    }).catch((error: unknown) => this.fallBack(error));
  }

  private enqueueSlot(key: string, value: string): void {
    this.chain = this.chain.then(async () => {
      if (this.backend === "indexeddb") {
        await this.database?.putSlot(key, value);
      }
    }).catch((error: unknown) => this.fallBack(error));
  }

  private enqueueSlotRemoval(key: string): void {
    this.chain = this.chain.then(async () => {
      if (this.backend === "indexeddb") {
        await this.database?.removeSlot(key);
      }
    }).catch((error: unknown) => this.fallBack(error));
  }

  /**
   * IndexedDB failed: rewrite everything to localStorage. The
   * player alarm fires ONLY when that rewrite also fails (real
   * save failure). A recovered fallback is saved state on the
   * other store; warning "progress may be lost" then is a false
   * alarm (desktop retest b20261228-6: toast shown, state had
   * persisted across reload). Diagnostics stay in `errors` +
   * `fallbackRecovered` for support/debug surfaces.
   */
  private fallBack(cause: unknown): void {
    if (this.backend === "localstorage") return;
    this.backend = "localstorage";
    const error = cause instanceof Error
      ? cause : new Error(String(cause));
    this.errors.push(error);
    console.error("[bloom] IndexedDB storage failed, using localStorage",
      error);
    let recovered = true;
    try {
      for (const [key, value] of this.cache) {
        if (key === GARDENS_KEY || isSlotKey(key)) {
          this.local.set(key, value);
        }
      }
      const text = this.cache.get(GARDENS_KEY);
      if (text) this.writeSummary(text);
    } catch (localError) {
      recovered = false;
      this.errors.push(localError instanceof Error
        ? localError : new Error(String(localError)));
    }
    this.fallbackRecovered = recovered;
    if (!recovered && !this.fallbackReported) {
      this.fallbackReported = true;
      this.errorHandler?.(error);
    }
  }
}

function readLocalSeed(local: StorageAdapter): Map<string, string> {
  const seed = new Map<string, string>();
  const keys = new Set([...LEGACY_KEYS, ...SLOT_KEYS]);
  for (const key of local.keys?.() ?? []) {
    if (key.startsWith(QUARANTINE_PREFIX)) keys.add(key);
  }
  for (const key of keys) {
    try {
      const value = local.get(key);
      if (value !== null) seed.set(key, value);
    } catch {
      // Unreadable localStorage: IndexedDB/fresh path decides.
    }
  }
  return seed;
}

/**
 * Boot preparation: load IndexedDB (per-garden records) and local
 * legacy keys, pick the newer store, seed the synchronous cache.
 * Any IndexedDB problem falls back to plain localStorage behaviour.
 */
export async function prepareGardenStorage(
  local: StorageAdapter,
  createDatabase: () => GardenDatabase
    = () => new BrowserGardenDatabase(),
): Promise<PreparedGardenStorage> {
  const localSeed = readLocalSeed(local);
  let database: GardenDatabase | null = null;
  let snapshot: GardenDatabaseSnapshot | null = null;
  try {
    database = createDatabase();
    snapshot = await database.load();
  } catch (error) {
    console.error("[bloom] IndexedDB unavailable, using localStorage",
      error);
    database?.close();
    const prepared = new PreparedGardenStorage(
      local, null, localSeed,
      localSeed.size ? "localstorage" : "fresh");
    prepared.errors.push(
      error instanceof Error ? error : new Error(String(error)));
    return prepared;
  }

  const idbInfo = snapshotStoreInfo(snapshot);
  const localInfo = parseStoreInfo(localSeed.get(GARDENS_KEY) ?? null);
  const seed = new Map<string, string>();
  const dirtySlots: string[] = [];
  let source: PreparedGardenStorage["source"] = "fresh";

  if (idbInfo && (!localInfo
    || idbInfo.updatedAtMs >= localInfo.updatedAtMs)) {
    source = "indexeddb";
    seed.set(GARDENS_KEY, idbInfo.text);
    for (const [key, value] of Object.entries(snapshot.slots)) {
      seed.set(key, value);
    }
    // Local slots present after migration mean a fallback/old-build
    // write: they win over IndexedDB slots and migrate back in.
    for (const [key, value] of localSeed) {
      if (isSlotKey(key) && seed.get(key) !== value) {
        seed.set(key, value);
        dirtySlots.push(key);
      }
    }
    const localText = localSeed.get(GARDENS_KEY);
    if (localText && !localInfo) {
      // Corrupt local copy beside healthy IndexedDB: quarantine it
      // in IndexedDB before finalize removes the local key.
      const key = QUARANTINE_PREFIX + "local-"
        + new Date().toISOString().slice(0, 10).replace(/-/g, "");
      if (!seed.has(key)) {
        seed.set(key, localText.slice(0, 2_000_000));
        dirtySlots.push(key);
      }
    }
    if (localSeed.has(LEGACY_MIRROR_KEY)) {
      seed.set(LEGACY_MIRROR_KEY, localSeed.get(LEGACY_MIRROR_KEY)!);
    }
  } else if (localSeed.size) {
    source = "localstorage";
    for (const [key, value] of localSeed) seed.set(key, value);
    // IndexedDB slots fill gaps the local copy does not have.
    for (const [key, value] of Object.entries(snapshot.slots)) {
      if (!seed.has(key)) seed.set(key, value);
    }
  } else {
    for (const [key, value] of Object.entries(snapshot.slots)) {
      seed.set(key, value);
    }
  }
  for (const [key, value] of seed) {
    if (isSlotKey(key) && snapshot.slots[key] !== value
      && !dirtySlots.includes(key)) {
      dirtySlots.push(key);
    }
  }
  return new PreparedGardenStorage(
    local, database, seed, source, dirtySlots);
}

export type { GardenEntry };
