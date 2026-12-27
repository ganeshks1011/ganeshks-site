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
