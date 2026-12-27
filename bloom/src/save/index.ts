// Save/share/postcard boundary: compressed visit/backup codec.
// Validate at this boundary; never rename save fields without migration.
export {
  VISIT_STAGES, VISIT_TYPES, bytesToB64Url, b64UrlToBytes,
  textToB64Url, b64UrlToText, encodeVisitSnapshot, encodeVisitSnapshotV3,
  decodeVisitSnapshot, encodeBackupHash, decodeBackupHash,
} from "./codec";
export type { VisitSnapshot, VisitCell } from "./codec";
import type { SaveState } from "../types";
export type { SaveState };
export interface SaveEnvelope {
  app: string; kind: "bloom-save"; version: number; savedAt: string;
  gardenName: string; plots: number; coins: number; state: SaveState;
}

// Orchestration modules extracted from legacy main.ts (b20261226-30):
// register functions on BloomContext, init in order, destroy listeners.
export { registerSaveStore, initSaveStore } from "./store";
export { registerSharePostcard, initSharePostcard } from "./sharePostcard";
export { registerSaveFile, initSaveFile } from "./saveFile";
export { registerGardensUi, initGardensUi } from "./gardensUi";
