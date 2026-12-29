import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));

// PERF LAB: Vite + TypeScript + vanilla Three.js (research verdict
// 2026-12-28). root is src/; build.mjs copies dist/ to the deploy
// root (index.html + bundle/) for GitHub Pages.
export default defineConfig({
  root: "src",
  base: "./",
  publicDir: false,
  resolve: {
    // shared/three-perf imports "three"; resolve it from this
    // game's node_modules so the kit stays dependency-free.
    alias: { three: resolve(here, "node_modules/three") },
  },
  build: {
    target: "es2022",
    outDir: "../dist",
    emptyOutDir: true,
    assetsDir: "bundle",
    sourcemap: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: { main: resolve(here, "src/index.html") },
    },
  },
});
