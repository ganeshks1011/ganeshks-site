import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// VERGE Sprite: Vite + TypeScript + plain Canvas 2D (forked from VERGE; sprite hero, no GLB).
// root is src/ (index.html entry); build output dist/ is copied to
// the deploy root (verge-sprite/) by build.mjs for GitHub Pages.
const here = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root: "src",
  resolve: {
    // shared/three-perf imports "three"; resolve it from this
    // game's node_modules so the kit stays dependency-free.
    alias: [
      { find: /^three$/, replacement:
        resolve(here, "node_modules/three") },
      { find: /^three\/addons\/(.*)$/, replacement:
        resolve(here, "node_modules/three/examples/jsm/$1") },
    ],
  },
  base: "./",
  publicDir: false,
  build: {
    target: "es2022",
    outDir: "../dist",
    emptyOutDir: true,
    assetsDir: "bundle",
    sourcemap: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        main: resolve(
          fileURLToPath(new URL(".", import.meta.url)),
          "src/index.html",
        ),
      },
    },
  },
});
