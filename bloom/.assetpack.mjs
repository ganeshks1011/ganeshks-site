// Bloom asset pipeline: raw-assets/ (source sprites, excluded from the
// deployed site) -> public/assets/ (generated; build.mjs copies it to
// the deploy root assets/). Folder tags: {m} = PixiJS manifest bundle,
// {tps} = packed texture atlas. Bundles: preload (core + first plant
// tier, critical) and gameplay (later plant tiers + animals, deferred
// after first frame).
import { pixiPipes } from "@assetpack/core/pixi";

/** @type {import('@assetpack/core').AssetPackConfig} */
const config = {
  entry: "./raw-assets",
  output: "./public/assets",
  cache: true,
  pipes: [
    ...pixiPipes({
      cacheBust: true,
      // Source sprites are already at display size; ship 1x plus a
      // 0.5x low tier so small/low-DPR phones download less.
      resolutions: { default: 1, low: 0.5 },
      compression: {
        png: true,
        webp: { quality: 90 },
        avif: { quality: 70 },
      },
      texturePacker: {
        texturePacker: {
          nameStyle: "short",
          removeFileExtension: true,
          // No trim/rotation: CSS icon slicing (iconHTML) and crop
          // base alignment depend on exact frame rectangles.
          allowTrim: false,
          allowRotation: false,
          padding: 2,
        },
      },
      manifest: { createShortcuts: true, trimExtensions: true },
    }),
  ],
};

export default config;
