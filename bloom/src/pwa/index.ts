// PWA/offline boundary: service worker (../sw.ts), manifest, install
// prompt, cache self-update. Offline after first load is a contract.
export const OFFLINE_CONTRACT =
  "garden, save, plant, harvest and music work offline after first load";

// Orchestration modules extracted from legacy main.ts (b20261226-31):
// register functions on BloomContext, init in order, destroy listeners.
export { registerRetention, initRetention } from "./retention";
export { shouldReloadForSwUpdate, swUpdateAction } from "./updatePolicy";
export type { SwUpdateAction } from "./updatePolicy";
