import { defineConfig } from "vite";

// Bloom build: Vite bundles src/main.ts (strict TS) into the single
// self-contained page via build.mjs inlining. PixiJS stays a vendored
// same-origin asset (pixi.min.js) for offline/cache behaviour; do not
// add it to the bundle without re-measuring first load.
export default defineConfig({
  root: "src",
  build: {
    target: "es2022",
    sourcemap: false,
    assetsInlineLimit: 0,
  },
});
