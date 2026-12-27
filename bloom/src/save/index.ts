// Save/share/postcard boundary: on-device save, multiple gardens,
// save-file export/import, compressed visit/backup links, postcard QR.
// Validate at this boundary; never rename save fields without migration.
import type { SaveState } from "../types";
export type { SaveState };
export interface SaveEnvelope {
  app: string;
  kind: "bloom-save";
  version: number;
  savedAt: string;
  gardenName: string;
  plots: number;
  coins: number;
  state: SaveState;
}
