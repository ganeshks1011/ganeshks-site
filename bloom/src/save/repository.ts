// Garden repository: the only module that reads/writes save storage.
// Storage is injected (StorageAdapter) so tests use memory storage and
// the game uses localStorage. Errors are explicit SaveErrors, never
// silent catches: callers decide how to tell the player.
//
// bloom-v2 mirror: the legacy single-garden key. It is migrated into
// the gardens store on load and removed only after the gardens store
// persists and reads back valid. If persisting gardens ever fails,
// the mirror is written as the fallback copy and the error surfaces.
import { freshState } from "../state/land";
import type { SaveState } from "../types";
import {
  SaveError, cloneSaveState, migrateSaveState, migrateV1Save,
  normalizeSaveState,
} from "./schema";

export interface StorageAdapter {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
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
}

export const GARDENS_KEY = "bloom-gardens-v1";
export const LEGACY_MIRROR_KEY = "bloom-v2";
export const LEGACY_V1_KEY = "bloom-sprites-v1";
export const MAX_GARDENS = 12;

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

export interface LoadResult {
  store: GardenStore;
  active: GardenEntry;
  source: LoadSource;
  /** Non-fatal problems found while loading (corrupt copies etc.). */
  errors: SaveError[];
}

export function newGardenId(now = Date.now()): string {
  return "g" + now.toString(36)
    + Math.random().toString(36).slice(2, 8);
}

export class GardenRepository {
  private readonly entryJson = new Map<
    string, { updatedAt: string; json: string }
  >();

  constructor(private readonly storage: StorageAdapter) {}

  load(): LoadResult {
    const errors: SaveError[] = [];
    const existing = this.readGardensStore(errors);
    if (existing) {
      const active = existing.gardens.find(
        (garden) => garden.id === existing.activeId,
      ) ?? existing.gardens[0];
      existing.activeId = active.id;
      active.state = normalizeSaveState(active.state);
      this.removeMirrorIfPersisted(existing, errors);
      return { store: existing, active, source: "gardens", errors };
    }
    const legacy = this.readLegacyGarden(errors);
    const now = new Date().toISOString();
    const entry: GardenEntry = {
      id: newGardenId(),
      createdAt: now,
      updatedAt: now,
      state: legacy.state,
    };
    const store: GardenStore = { activeId: entry.id, gardens: [entry] };
    try {
      this.persist(store);
      this.removeMirrorIfPersisted(store, errors);
    } catch (error) {
      errors.push(asSaveError(error));
    }
    return { store, active: entry, source: legacy.source, errors };
  }

  /** Persist the whole store; throws SaveError on storage failure. */
  persist(store: GardenStore): void {
    const text = `{"activeId":${JSON.stringify(store.activeId)},"gardens":[`
      + store.gardens.map((garden) => this.entryJsonFor(garden)).join(",")
      + "]}";
    try {
      this.storage.set(GARDENS_KEY, text);
    } catch (cause) {
      throw new SaveError("storage", `Could not save gardens: ${messageOf(cause)}`);
    }
  }

  /**
   * Save the active garden state. On gardens-store failure, writes the
   * legacy mirror as fallback and rethrows so the caller can warn.
   */
  saveActive(store: GardenStore, activeId: string, state: SaveState): void {
    const entry = store.gardens.find((garden) => garden.id === activeId);
    const snapshot = cloneSaveState(state);
    if (entry) {
      entry.state = snapshot;
      entry.updatedAt = new Date().toISOString();
      this.entryJson.set(entry.id, {
        updatedAt: entry.updatedAt,
        json: JSON.stringify(entry),
      });
    }
    store.activeId = activeId;
    try {
      this.persist(store);
    } catch (error) {
      try {
        this.storage.set(LEGACY_MIRROR_KEY, JSON.stringify(snapshot));
      } catch {
        // Mirror fallback also failed; original error still surfaces.
      }
      throw error;
    }
  }

  private entryJsonFor(garden: GardenEntry): string {
    const hit = this.entryJson.get(garden.id);
    if (hit && hit.updatedAt === garden.updatedAt) return hit.json;
    const json = JSON.stringify(garden);
    this.entryJson.set(garden.id, { updatedAt: garden.updatedAt, json });
    return json;
  }

  private readGardensStore(errors: SaveError[]): GardenStore | null {
    const text = this.safeGet(GARDENS_KEY, errors);
    if (!text) return null;
    try {
      const raw: unknown = JSON.parse(text);
      if (!isGardenStore(raw)) {
        throw new SaveError("corrupt", "Saved gardens list looks wrong.");
      }
      for (const garden of raw.gardens) {
        garden.state = migrateSaveState(garden.state);
      }
      return raw;
    } catch (error) {
      errors.push(asSaveError(error));
      return null;
    }
  }

  private readLegacyGarden(
    errors: SaveError[],
  ): { state: SaveState; source: LoadSource } {
    const mirror = this.safeGet(LEGACY_MIRROR_KEY, errors);
    if (mirror) {
      try {
        return { state: migrateSaveState(JSON.parse(mirror)), source: "bloom-v2" };
      } catch (error) {
        errors.push(asSaveError(error));
      }
    }
    const v1 = this.safeGet(LEGACY_V1_KEY, errors);
    if (v1) {
      try {
        return { state: migrateV1Save(JSON.parse(v1)), source: "v1" };
      } catch (error) {
        errors.push(asSaveError(error));
      }
    }
    return { state: normalizeSaveState(freshState()), source: "fresh" };
  }

  /**
   * Remove the legacy mirror only after the gardens store is safely
   * persisted and reads back as a valid store.
   */
  private removeMirrorIfPersisted(
    store: GardenStore,
    errors: SaveError[],
  ): void {
    if (!this.safeGet(LEGACY_MIRROR_KEY, errors)) return;
    try {
      this.persist(store);
      const readback = this.storage.get(GARDENS_KEY);
      if (!readback || !isGardenStore(JSON.parse(readback))) {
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

function isGardenStore(raw: unknown): raw is GardenStore {
  if (typeof raw !== "object" || raw === null) return false;
  const store = raw as Partial<GardenStore>;
  return Array.isArray(store.gardens) && store.gardens.length > 0
    && store.gardens.every((garden) =>
      Boolean(garden?.id) && Boolean(garden?.state)
      && Array.isArray(garden.state.cells));
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function asSaveError(error: unknown): SaveError {
  return error instanceof SaveError
    ? error
    : new SaveError("corrupt", messageOf(error));
}
