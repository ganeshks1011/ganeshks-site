# Bloom

A small Japanese pixel-art garden game: plant, grow, sell, buy
another plot, unlock something new. Field only, day only, no
account, save lives on device, offline after first load.

Play: https://ganeshks.com/bloom/

## Stack

Vite + TypeScript (strict) + PixiJS v8 + AssetPack.

- `src/` — game source. `src/index.html` is the Vite entry,
  `src/main.ts` bootstrap/wiring only (~125 lines) over small
  feature modules sharing `src/app/context.ts` (`BloomContext`),
  `src/garden/pixi.ts` the tree-shaken PixiJS v8 imports
  (`manageImports:false`).
- `raw-assets/` — source sprites with AssetPack tags:
  `preload{m}` (core + first plant tier, critical) and
  `gameplay{m}` (later tiers + animals, deferred), each sheet a
  `{tps}` packed atlas.
- `.assetpack.mjs` — pixiPipes: cache-busted names, 1x + 0.5x
  resolutions, PNG + WebP + AVIF, PixiJS manifest bundles.
- Runtime loads `assets/manifest.json` via
  `Assets.init({manifest:'manifest.json', basePath:'assets/'})`,
  then `Assets.loadBundle('preload')` / `loadBundle('gameplay')`.

## Develop

```sh
npm install
npm run dev        # Vite + AssetPack watch on raw-assets/
```

## Build and deploy

```sh
node build.mjs          # AssetPack + Vite build -> deploy root
node build.mjs --check  # stale-output check
npm run ci              # every gate: arch, typecheck, build-check,
                        # discovery, unit, e2e, components, platform,
                        # visual-diff (advisory until baselines seeded)
npm run audit           # architecture ratchets (any/__raw/boundary/
                        # timers/deps/FOMO/gallery coverage)
npm run deploy:check    # deploy root == dist, SW tag + precache
npm run discovery       # per-level discovery audit (PR-164)
npm run test:unit       # bun unit tests (pure logic + core + arch)
npm run test:coverage   # unit tests with bun coverage report
npm run test:e2e        # per-module Playwright matrix (deploy gate)
npm run test:components # component gallery visual tests + screenshots
```

`build.mjs` runs AssetPack (`raw-assets/` -> `public/assets/`),
regenerates `src/assets/atlas.generated.ts` and
`src/pwa/precache.generated.ts` (never hand-edit those), runs
`vite build` to `dist/`, copies it to the deploy root
(`index.html`, `components.html`, `bundle/`, `assets/`) and bundles `sw.js`.
GitHub Pages serves this folder directly, so deploy output is
committed; `dist/`, `public/assets/` and `node_modules/` are not.

Deploy: `npm run bump-build -- bYYYYMMDD-N` (dry run; add
`--write`) updates the tag in `src/pwa/retention.ts`,
`src/save/sharePostcard.ts`, `src/index.html` and `src/sw.ts`
together, then rebuild, run `npm run ci`, commit only Bloom files
(staged explicitly), push, verify live.

## Rules for agents

Read [AGENTS.md](AGENTS.md) first — game invariants, frontend
agent architecture, clean-code/module hygiene, PixiJS v8
conventions, e2e-per-module and deploy gates. Module map and
asset pipeline: [ARCHITECTURE.md](ARCHITECTURE.md).

## Component gallery

`https://ganeshks.com/bloom/components.html` renders every small
component isolated and animated at mobile width (dev page, noindex):
HUD/dock/toast/sheet/seed tray/menu, garden components, an animated
crop state strip, every plant in every state by category, and
boy/animal state sheets. Screenshots from the visual tests land in
`tests/visual/`.
