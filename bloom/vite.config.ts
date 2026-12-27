import { defineConfig, type Plugin } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { AssetPack } from "@assetpack/core";
// @ts-expect-error plain-JS config shared with build.mjs
import assetPackConfig from "./.assetpack.mjs";

// AssetPack inside Vite: watch + regenerate manifest/atlases on
// raw-assets changes in dev; one full run before production build.
function assetpackPlugin(): Plugin {
  let command: "build" | "serve" = "serve";
  return {
    name: "vite-plugin-assetpack",
    configResolved(resolved) {
      command = resolved.command;
    },
    async buildStart() {
      if (command === "serve") {
        const ap = new AssetPack(assetPackConfig);
        void ap.watch();
      } else {
        await new AssetPack(assetPackConfig).run();
      }
    },
  };
}

// Bloom: Vite + TypeScript + PixiJS v8 + AssetPack.
// root is src/ (index.html entry); public/ holds AssetPack output
// (public/assets) copied verbatim; build output dist/ is copied to
// the deploy root (bloom/) by build.mjs for GitHub Pages.
export default defineConfig({
  root: "src",
  base: "./",
  publicDir: "../public",
  plugins: [assetpackPlugin()],
  build: {
    target: "es2022",
    outDir: "../dist",
    emptyOutDir: true,
    assetsDir: "bundle",
    sourcemap: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        main: resolve(fileURLToPath(new URL(".", import.meta.url)), "src/index.html"),
        components: resolve(fileURLToPath(new URL(".", import.meta.url)), "src/components.html"),
      },
    },
  },
});
