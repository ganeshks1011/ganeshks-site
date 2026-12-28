import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// SWELL: Vite + TypeScript, plain Canvas 2D, no framework
// (see plan/FRAMEWORK.md). root is src/ (index.html entry);
// build output dist/ is copied to the deploy root (swell/)
// by build.mjs for GitHub Pages.
export default defineConfig({
  root: "src",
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
