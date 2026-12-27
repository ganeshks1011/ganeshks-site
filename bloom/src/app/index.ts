// App shell boundary: bootstrap, build identity, top-level wiring.
// Implementation currently lives in ../main.ts (legacy); new shell
// code lands here and main.ts shrinks as sections move out.
export const APP_NAME = "Bloom";
export type AppPhase = "loading" | "playing" | "visiting";
