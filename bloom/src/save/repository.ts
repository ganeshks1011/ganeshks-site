// Garden repository: the only module that reads/writes save storage.
// Storage is injected (StorageAdapter) so tests use memory storage and
// the game uses IndexedDB per garden with localStorage fallback
// (src/save/indexedDb.ts, OD-6). Errors are explicit SaveErrors, never
// silent catches: callers decide how to tell the player.
//
// No-destroy rule (PR-056): boot never overwrites stored gardens it
// could not read. A newer-schema store is refused with zero writes;
// a corrupt store is quarantined raw and saves stay blocked until
// the player explicitly commits a recovery garden; a partly corrupt
// store salvages its valid gardens after quarantining the raw bytes.
//
// bloom-v2 mirror: the legacy single-garden key. It is migrated into
// the gardens store on load and removed only after the gardens store
// persists and reads back fully valid. If persisting gardens ever
// fails, the mirror is written as the fallback copy and the error
// surfaces.
import { freshState } from "../state/index";
import type { SaveState } from "../types";
import {
  SAVE_SCHEMA_VERSION, SaveError, cloneSaveState, migrateSaveState,
  migrateV1Save, normalizeSaveState, schemaVersionOf,
} from "./schema";

export interface StorageAdapter {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
  keys?: () => string[];
}

export class LocalStorageAdapter implements StorageAdapter {
  get(key: string): string | null {
    return localStorage.getItem(key);
  }
  set(key: string, value: string): void {
    localStorage.setItem(key, value);
  }
  remove(key: string): void {
    localStorage.removeItem(key);
  }
  keys(): string[] {
    return Object.keys(localStorage);
  }
}

export class MemoryStorageAdapter implements StorageAdapter {
  private readonly data = new Map<string, string>();
  get(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  set(key: string, value: string): void {
    this.data.set(key, value);
  }
  remove(key: string): void {
    this.data.delete(key);
  }
  keys(): string[] {
    return [...this.data.keys()];
  }
}

export const GARDENS_KEY = "bloom-gardens-v1";
export const LEGACY_MIRROR_KEY = "bloom-v2";
export const LEGACY_V1_KEY = "bloom-sprites-v1";
export const MAX_GARDENS = 12;
export const QUARANTINE_PREFIX = "bloom-quarantine-";
const MAX_QUARANTINE_CHARS = 2_000_000;

export interface GardenEntry {
  id: string;
  createdAt: string;
  updatedAt: string;
  state: SaveState;
}

export interface GardenStore {
  activeId: string;
  gardens: GardenEntry[];
}

export type LoadSource = "gardens" | "bloom-v2" | "v1" | "fresh";

export type SaveRecoveryKind =
  | "newer-schema" | "corrupt-store" | "partial-salvage"
  | "corrupt-legacy";

export interface SaveRecovery {
  kind: SaveRecoveryKind;
  /** Player-readable explanation. */
  message: string;
  /** Raw stored bytes, preserved for download/recovery. */
  raw: string;
  quarantineKey: string | null;
  /** True while saves must not overwrite the preserved bytes. */
  blocked: boolean;
  salvaged: number;
  lost: number;
}

export interface LoadResult {
  store: GardenStore;
  active: GardenEntry;
  source: LoadSource;
  /** Non-fatal problems found while loading (corrupt copies etc.). */
  errors: SaveError[];
  recovery: SaveRecovery | null;
}

export function newGardenId(now = Date.now()): string {
  return "g" + now.toString(36)
    + Math.random().toString(36).slice(2, 8);
}

interface Salvage {
  store: GardenStore;
  lost: number;
}

export class GardenRepository {
  constructor(private readonly storage: StorageAdapter) {}

  load(): LoadResult {
    const errors: SaveError[] = [];
    const gardensText = this.safeGet(GARDENS_KEY, errors);
    if (gardensText) return this.loadGardensText(gardensText, errors);
    return this.loadLegacy(errors, null);
  }

  /** Persist the whole store; returns the exact bytes written. */
  persist(store: GardenStore): string {
    const text = JSON.stringify(store);
    try {
      this.storage.set(GARDENS_KEY, text);
      return text;
    } catch (cause) {
      throw new SaveError("storage", `Could not save gardens: ${messageOf(cause)}`);
    }
  }

  /**
   * Save the active garden state. On gardens-store failure, writes the
   * legacy mirror as fallback and rethrows so the caller can warn.
   */
  saveActive(store: GardenStore, activeId: string, state: SaveState): string {
    const entry = store.gardens.find((garden) => garden.id === activeId);
    const snapshot = cloneSaveState(state);
    if (entry) {
      entry.state = snapshot;
      entry.updatedAt = new Date().toISOString();
    }
    store.activeId = activeId;
    try {
      return this.persist(store);
    } catch (error) {
      try {
        this.storage.set(LEGACY_MIRROR_KEY, JSON.stringify(snapshot));
      } catch {
        // Mirror fallback also failed; original error still surfaces.
      }
      throw error;
    }
  }

  /**
   * Explicit recovery commit: the player chose to keep playing with
   * the in-memory garden, so it may now replace the preserved raw
   * bytes (the quarantine copy, when written, stays). A newer-schema
   * store is never committed over: update Bloom instead.
   */
  commitRecovery(recovery: SaveRecovery, store: GardenStore): void {
    if (recovery.kind === "newer-schema") {
      throw new SaveError(
        "newer-schema",
        "That save is from a newer Bloom. Update Bloom first.",
      );
    }
    this.persist(store);
  }

  /** Undo/redo slots live behind the repository too (PR-057). */
  readSlot(key: string): string | null {
    try {
      return this.storage.get(key);
    } catch (cause) {
      throw new SaveError("storage", messageOf(cause));
    }
  }

  /** Write + readback, so the UI never promises an undo it cannot do. */
  writeSlotVerified(key: string, value: string): void {
    try {
      this.storage.set(key, value);
      if (this.storage.get(key) !== value) {
        throw new Error("slot did not read back");
      }
    } catch (cause) {
      throw new SaveError("storage", `Could not keep undo: ${messageOf(cause)}`);
    }
  }

  removeSlot(key: string): void {
    try {
      this.storage.remove(key);
    } catch (cause) {
      throw new SaveError("storage", messageOf(cause));
    }
  }

  private loadGardensText(text: string, errors: SaveError[]): LoadResult {
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch (error) {
      errors.push(asSaveError(error));
      return this.corruptStore(text, errors);
    }
    if (!isStoreShape(raw)) {
      errors.push(new SaveError("corrupt", "Saved gardens list looks wrong."));
      return this.corruptStore(text, errors);
    }
    if (raw.gardens.some(
      (garden) => schemaVersionOf(garden?.state) > SAVE_SCHEMA_VERSION,
    )) {
      // Zero writes: an older build must not touch a newer save.
      const error = new SaveError(
        "newer-schema",
        "That save is from a newer Bloom. Update Bloom first.",
      );
      errors.push(error);
      const fresh = singleGardenStore(normalizeSaveState(freshState()));
      return {
        store: fresh, active: fresh.gardens[0], source: "fresh", errors,
        recovery: {
          kind: "newer-schema", message: error.message, raw: text,
          quarantineKey: null, blocked: true, salvaged: 0,
          lost: raw.gardens.length,
        },
      };
    }
    const salvage = salvageStore(raw, errors);
    if (!salvage) return this.corruptStore(text, errors);
    const { store, lost } = salvage;
    const active = store.gardens.find(
      (garden) => garden.id === store.activeId,
    ) ?? store.gardens[0];
    store.activeId = active.id;
    active.state = normalizeSaveState(active.state);
    let recovery: SaveRecovery | null = null;
    if (lost > 0) {
      const quarantineKey = this.quarantine(text, errors);
      recovery = {
        kind: "partial-salvage",
        message: "One garden could not be opened. The others are safe.",
        raw: text, quarantineKey, blocked: quarantineKey === null,
        salvaged: store.gardens.length, lost,
      };
      if (!recovery.blocked) this.removeMirrorIfPersisted(store, errors);
    } else {
      this.removeMirrorIfPersisted(store, errors);
    }
    return { store, active, source: "gardens", errors, recovery };
  }

  private corruptStore(text: string, errors: SaveError[]): LoadResult {
    const quarantineKey = this.quarantine(text, errors);
    const legacy = this.readLegacyGarden(errors);
    const store = singleGardenStore(legacy.state);
    return {
      store, active: store.gardens[0], source: legacy.source, errors,
      recovery: {
        kind: "corrupt-store",
        message: "Your saved gardens could not be opened. "
          + "Nothing has been overwritten.",
        raw: text, quarantineKey, blocked: true, salvaged: 0, lost: 1,
      },
    };
  }

  private loadLegacy(
    errors: SaveError[],
    recovery: SaveRecovery | null,
  ): LoadResult {
    const legacy = this.readLegacyGarden(errors);
    const store = singleGardenStore(legacy.state);
    try {
      this.persist(store);
      this.removeMirrorIfPersisted(store, errors);
    } catch (error) {
      errors.push(asSaveError(error));
    }
    return {
      store, active: store.gardens[0], source: legacy.source, errors,
      recovery: recovery ?? legacy.recovery,
    };
  }

  private readLegacyGarden(errors: SaveError[]): {
    state: SaveState; source: LoadSource; recovery: SaveRecovery | null;
  } {
    const mirror = this.safeGet(LEGACY_MIRROR_KEY, errors);
    if (mirror) {
      try {
        return {
          state: migrateSaveState(JSON.parse(mirror)),
          source: "bloom-v2", recovery: null,
        };
      } catch (error) {
        errors.push(asSaveError(error));
        return {
          state: normalizeSaveState(freshState()), source: "fresh",
          recovery: this.legacyRecovery(mirror, errors),
        };
      }
    }
    const v1 = this.safeGet(LEGACY_V1_KEY, errors);
    if (v1) {
      try {
        return { state: migrateV1Save(JSON.parse(v1)), source: "v1", recovery: null };
      } catch (error) {
        errors.push(asSaveError(error));
        return {
          state: normalizeSaveState(freshState()), source: "fresh",
          recovery: this.legacyRecovery(v1, errors),
        };
      }
    }
    return {
      state: normalizeSaveState(freshState()), source: "fresh",
      recovery: null,
    };
  }

  private legacyRecovery(
    raw: string,
    errors: SaveError[],
  ): SaveRecovery {
    return {
      kind: "corrupt-legacy",
      message: "An old saved garden could not be opened. "
        + "Its raw backup is kept on this device.",
      raw, quarantineKey: this.quarantine(raw, errors),
      blocked: false, salvaged: 0, lost: 1,
    };
  }

  /** Copy raw bytes aside once; never overwrite a different copy. */
  private quarantine(raw: string, errors: SaveError[]): string | null {
    const capped = raw.slice(0, MAX_QUARANTINE_CHARS);
    const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    for (let suffix = 1; suffix <= 9; suffix++) {
      const key = QUARANTINE_PREFIX + day + (suffix > 1 ? `-${suffix}` : "");
      try {
        const existing = this.storage.get(key);
        if (existing === capped) return key;
        if (existing !== null) continue;
        this.storage.set(key, capped);
        if (this.storage.get(key) === capped) return key;
      } catch (error) {
        errors.push(asSaveError(error));
        return null;
      }
    }
    return null;
  }

  /**
   * Remove the legacy mirror only after the gardens store is safely
   * persisted and every garden reads back fully valid.
   */
  private removeMirrorIfPersisted(
    store: GardenStore,
    errors: SaveError[],
  ): void {
    if (!this.safeGet(LEGACY_MIRROR_KEY, errors)) return;
    try {
      this.persist(store);
      const readback = this.storage.get(GARDENS_KEY);
      const parsed: unknown = readback ? JSON.parse(readback) : null;
      if (!isStoreShape(parsed) || !salvageStore(parsed, [])) {
        throw new SaveError("corrupt", "Gardens store did not read back.");
      }
      this.storage.remove(LEGACY_MIRROR_KEY);
    } catch (error) {
      errors.push(asSaveError(error));
    }
  }

  private safeGet(key: string, errors: SaveError[]): string | null {
    try {
      return this.storage.get(key);
    } catch (error) {
      errors.push(asSaveError(error));
      return null;
    }
  }
}

function singleGardenStore(state: SaveState): GardenStore {
  const now = new Date().toISOString();
  const entry: GardenEntry = {
    id: newGardenId(), createdAt: now, updatedAt: now, state,
  };
  return { activeId: entry.id, gardens: [entry] };
}

interface RawStore {
  activeId?: unknown;
  gardens: Array<Partial<GardenEntry> | null>;
}

function isStoreShape(raw: unknown): raw is RawStore {
  if (typeof raw !== "object" || raw === null) return false;
  const store = raw as Partial<RawStore>;
  return Array.isArray(store.gardens) && store.gardens.length > 0;
}

/** Validate every garden; keep the valid ones, count the lost. */
function salvageStore(raw: RawStore, errors: SaveError[]): Salvage | null {
  const gardens: GardenEntry[] = [];
  const seen = new Set<string>();
  let lost = 0;
  for (const entry of raw.gardens) {
    try {
      if (!entry || typeof entry.id !== "string" || !entry.id
        || seen.has(entry.id)) {
        throw new SaveError("corrupt", "One saved garden looks wrong.");
      }
      const state = migrateSaveState(entry.state);
      seen.add(entry.id);
      const now = new Date().toISOString();
      gardens.push({
        id: entry.id,
        createdAt: typeof entry.createdAt === "string" ? entry.createdAt : now,
        updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : now,
        state,
      });
    } catch (error) {
      lost++;
      errors.push(asSaveError(error));
    }
  }
  if (!gardens.length) return null;
  const activeId = typeof raw.activeId === "string"
    && gardens.some((garden) => garden.id === raw.activeId)
    ? raw.activeId : gardens[0].id;
  return { store: { activeId, gardens }, lost };
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function asSaveError(error: unknown): SaveError {
  return error instanceof SaveError
    ? error
    : new SaveError("corrupt", messageOf(error));
}
