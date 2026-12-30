// Save/share/postcard boundary: compressed visit/backup codec.
// Validate at this boundary; never rename save fields without migration.
export {
  VISIT_STAGES, VISIT_TYPES, bytesToB64Url, b64UrlToBytes,
  textToB64Url, b64UrlToText, encodeVisitSnapshot, encodeVisitSnapshotV3,
  decodeVisitSnapshot, encodeBackupHash, decodeBackupHash,
  MAX_BACKUP_BYTES, pushSeenFifo,
} from "./codec";
export type { VisitSnapshot, VisitCell } from "./codec";
import type { SaveState } from "../types";
export type { SaveState };
export interface SaveEnvelope {
  app: string; kind: "bloom-save"; version: number; savedAt: string;
  gardenName: string; plots: number; coins: number; state: SaveState;
}

// Orchestration modules extracted from legacy main.ts (b20261226-31):
// register functions on BloomContext, init in order, destroy listeners.
export { registerSaveStore, initSaveStore } from "./store";
export { registerSharePostcard, initSharePostcard } from "./sharePostcard";
export { registerSaveFile, initSaveFile } from "./saveFile";
export { registerGardensUi, initGardensUi } from "./gardensUi";
export {
  SAVE_SCHEMA_VERSION, SaveError, validateSaveState, normalizeSaveState,
  migrateSaveState, migrateV1Save, schemaVersionOf, cloneSaveState,
} from "./schema";
export {
  GardenRepository, LocalStorageAdapter, MemoryStorageAdapter,
  GARDENS_KEY, LEGACY_MIRROR_KEY, LEGACY_V1_KEY, MAX_GARDENS,
  QUARANTINE_PREFIX,
} from "./repository";
export type {
  StorageAdapter, GardenEntry, GardenStore, LoadResult, LoadSource,
  SaveRecovery, SaveRecoveryKind,
} from "./repository";
export {
  BrowserGardenDatabase, PreparedGardenStorage, prepareGardenStorage,
  INDEXED_DB_NAME, INDEXED_DB_VERSION, STORAGE_SUMMARY_KEY,
} from "./indexedDb";
export type {
  GardenDatabase, GardenDatabaseSnapshot, StorageBackend,
} from "./indexedDb";
