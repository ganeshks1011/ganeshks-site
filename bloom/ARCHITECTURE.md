# Bloom architecture

Bloom is a single-page PixiJS v8 garden game. Production stack:
Vite + TypeScript (strict) + PixiJS v8 + AssetPack. Source is
TypeScript in `src/`, source sprites in `raw-assets/`; build output
at the deploy root is `index.html` + `bundle/` (Vite JS/CSS) +
`assets/` (AssetPack manifest + atlases) + `sw.js`, committed for
GitHub Pages. Offline play, service-worker precache and the
on-device save format are contracts that refactors must not break.

## Module map

| Module | Owns | Boundary |
| --- | --- | --- |
| `src/app/` | Bootstrap, build identity, top-level wiring | `app/index.ts` |
| `src/game/` | Deterministic state, reducer-style actions | `game/index.ts` |
| `src/plants/` | Crop catalogue, unlocks, conditions, prices | `plants/index.ts` |
| `src/garden/` | Pixi rendering: soil, crops, decor, signs, fx; typed geometry | `garden/index.ts`, `geometry.ts` |
| `src/characters/` | Boy + animals: facing rule, movement, collision | `characters/index.ts` |
| `src/ui/` | HUD, bottom sheets, seed tray, toasts, menus | `ui/index.ts` |
| `src/market/` | One-plant market deals, pests + ecological deterrents | `market/index.ts` |
| `src/save/` | On-device save, multiple gardens, save file, share links, postcard QR | `save/index.ts` |
| `src/audio/` | Procedural Japanese music (WebAudio, no assets) | `audio/index.ts` |
| `src/analytics/` | Opt-out typed events, no PII, offline queue | `analytics/index.ts` |
| `src/pwa/` + `src/sw.ts` | Service worker, manifest, install, offline contract | `pwa/index.ts` |
| `src/assets/` | Atlas registry: generated frame coordinates, CSS icons | `assets/index.ts` |
| `src/garden/pixi.ts` | PixiJS v8 named imports, tree-shaken, manageImports off | — |
| `raw-assets/` | Source sprites, AssetPack `{m}` bundles + `{tps}` atlases | `.assetpack.mjs` |
| `src/types.ts` | Shared types; save shape is a compatibility contract | `src/index.ts` |
| `src/main.ts` | Bootstrap/wiring only (~125 lines): create context, register + init modules | `app/context.ts` |
| `src/input/` | Pointer/touch gestures, pan/pinch/tap hit testing | `input/index.ts` |
| `src/styles.css` | All styles (Vite CSS bundle) | — |
| `src/index.html` | Vite entry page: loader, HUD/sheet DOM | — |

Extracted and typed (build b20261226-29 component split):
`geometry.ts`, `types.ts`, `assets/atlas.ts`, `characters/facing.ts`,
`core/` (component contract, formatting), `plants/catalog.ts` (full
catalogue), `state/` (land, milestones), `systems/` (growth, market,
pests, audio, analytics), `save/codec.ts` (visit/backup encoding),
`characters/` (catalogue, pixel sprites, Boy/Animal/Dog views),
`garden/components/` (SoilPlot, CropSprite, FrontierPlot, GardenSign,
BuySign, WaterPlot, DecorSprite, Indicator, SpriteFactory),
`ui/components/` (CoinPill, LevelBadge, MarketBadge, SeedButton,
ModeBelt, BulkButton, Toast, BottomSheet/SheetController, SeedCard,
SeedDetail, SeedTray, MenuGrid, ZoomControls), `scenes/GardenScene.ts`.
Build b20261226-30 split the remaining legacy orchestration out of
`main.ts` (3,535 lines, `@ts-nocheck`) into 31 small modules, each
exporting `registerX(ctx)` / `initX(ctx): BloomModule` through its
feature `index.ts`: app/viewport, game/progression, save/store,
ui/marketSheet, ui/modeHud, ui/toastMusic, garden/camera,
garden/render, characters/boyController, garden/sceneSync,
systems/ambient, characters/animalController,
systems/pestController, characters/animalRender, app/pixiBoot,
game/actions, game/bulk, ui/sheets, ui/plantSheet, ui/landSheet,
ui/orderDaily, ui/seedIcons, ui/seedPicker, input/gestures,
save/sharePostcard, pwa/retention, game/requests, save/saveFile,
save/gardensUi, app/hashLinks, app/debugSurface. `main.ts` is now
bootstrap/wiring only; there is no `@ts-nocheck` in `src/` and
strict typecheck is zero. Modules share one `BloomContext`
(`src/app/context.ts`): register phase installs all functions
(hoisting equivalent), init phase runs in original order, so
behaviour/save/offline contracts are preserved. Context members
are fully typed at that boundary (zero `any`/`__raw` in `src/`
since 2026-12-29, arch-audit enforced); `destroy()` removes
listeners registered via `ctx.listen`. One pre-existing bug was fixed in passing: the seed
tray More button referenced undefined `ci/sx/sy`; it now reopens
for the picker's current cell.

## Component contract

Every small component: props/state in, events out, owns its view
(DOM element or Pixi `Container`), `destroy()` removes listeners,
no global mutation. Pure logic (catalogue, growth, market, pests,
land, codec, formatting) is separate from Pixi/DOM. DOM components
render into existing game elements via `updateX(root, props)` and
standalone via `createX(props, events)` for the gallery; class-based
styles live in `src/ui/components.css` mirroring the ID-scoped game
rules in `src/styles.css`.

## Component gallery (visual tests)

`src/components.html` + `src/gallery/main.ts` deploy to
`/bloom/components.html` (noindex, not linked from the game, gallery
chunk excluded from the player precache). It renders every component
isolated at mobile width, animated: HUD/dock/toast/sheet/seed tray/
menu, garden components, an animated crop state strip (empty soil,
seeded, needs water, watered, sprout, young, bud, plant, ripe,
resting, pest, market), every plant in every state grouped by
category with habitat soil/pond/paddy/channel, and boy/animal state
sheets. Bud/plant are visual sub-stages of young; persisted stages
are unchanged. Reduced motion stops animation; `?t=<ms>` pins a
deterministic animation clock and `window.__gallery.setTime(ms)`
steps frames for screenshots. `npm run test:components` asserts the
all-plants alignment audit (crop base x=0, y=8 every plant/stage),
interactions, animated frames, per-card screenshots in
`tests/visual/`, and no overflow at 360/390/430px.

## Dependency rules

- Import from a feature's `index.ts` boundary, never its internals.
- Dependencies point one way: `app` → features → `game`/`plants`/
  `types`/`geometry`. Rendering (`garden`, `ui`) reads state and
  never mutates it; actions flow through `game`.
- Pure logic (geometry, facing, catalogue maths, market/pest
  determinism) has no DOM, Pixi, storage or clock access; pass time
  and state in explicitly.
- Validate at boundaries: save files, share links and user input are
  parsed and validated in `save/` before touching state.
- No circular imports. Shared code moves to `types.ts`/`geometry.ts`
  only when two features truly share it (rule of three).
- Assets are data: atlas frames live in `assets/`, sprites are
  hand-drawn, no emoji anywhere in the game.

## Asset pipeline (AssetPack)

```text
raw-assets/
  preload{m}/            critical bundle (first playable frame)
    core{tps}/           soil, decor, boy, icons
    plants-0{tps}/       first plant tier
  gameplay{m}/           deferred bundle (idle after first frame)
    plants-1{tps}/ plants-2{tps}/ plants-3{tps}/ animals{tps}/
public/assets/           GENERATED by AssetPack (gitignored)
  manifest.json          PixiJS bundles: preload, gameplay
  preload/ gameplay/     atlases: AVIF/WebP/PNG x 1x/0.5x,
                         cache-busted hashed filenames
assets/                  deploy copy of public/assets (committed)
```

- `.assetpack.mjs`: pixiPipes with cacheBust, resolutions
  `{default:1, low:0.5}`, compression PNG + WebP q90 + AVIF q70,
  manifest shortcuts/trimExtensions. Packer trim and rotation are
  OFF so CSS icon slicing and crop base alignment keep exact frame
  rectangles.
- Runtime: `Assets.init({manifest:'manifest.json',
  basePath:'assets/'})`; `loadBundle('preload')` critical,
  `loadBundle('gameplay')` deferred. Pixi selects format/resolution
  per device. Sheet textures populate the `TEX` registry by frame
  name; `iconHTML` slices the generated 1x WebP sheet via
  `src/assets/atlas.generated.ts` (generated, never hand-edited).
- Vite plugin in `vite.config.ts`: AssetPack `watch()` in dev,
  `run()` on production build. `build.mjs` also runs AssetPack
  first so generated TS exists before Vite bundles.

## Build output

```sh
npm install             # vite, typescript, @assetpack/core, pixi.js
npm run dev             # Vite dev + AssetPack watch on raw-assets/
node build.mjs          # AssetPack + Vite -> dist/ -> deploy root
node build.mjs --check  # fail if generated/deployed output is stale
npm run typecheck       # tsc --noEmit (strict) + service worker
npm run test:e2e        # per-module Playwright matrix (deploy gate)
npm run test:components # component gallery visual matrix + screenshots
```

- `dist/`, `public/assets/`, `node_modules/`, `.assetpack/` are
  gitignored; deploy output (`index.html`, `components.html`, `bundle/`, `assets/`,
  `sw.js`) is committed because GitHub Pages serves `bloom/`.
- Service worker precache is generated (`src/pwa/
  precache.generated.ts`): Vite bundle + `assets/manifest.json` +
  preload sheets + favicon/manifest. Gameplay bundle runtime-caches
  when idle-loaded, so offline works after the first online visit.
- Every deploy bumps the build tag (`bYYYYMMDD-N`) in
  `src/pwa/retention.ts`, `src/save/sharePostcard.ts`,
  `src/index.html` and `src/sw.ts` together, then rebuilds, runs
  typecheck + e2e, commits only Bloom files staged explicitly
  (never `git add -A`), pushes, and verifies live MD5 + SW build.
- No `@pixi/ui` (HTML HUD) and no `@pixi/sound` (procedural
  WebAudio music, no audio assets) until a real need appears.

## Invariants

- Save compatibility: never rename/remove save fields without a
  migration; existing gardens must load after every deploy.
- Offline after first load: garden, save, plant, harvest, music.
- Crop bases anchor to `cellCentre + CROP_BASE_Y` at every stage.
- Signs are UI: always readable, never behind crops. One primary
  indicator per crop at a time.
- No account, no monetization before traction, $0 infrastructure
  until real traffic earns otherwise.

## Component hierarchy + save repository (build b20261226-31)

Inheritance for the domain hierarchy, composition inside Pixi views
(repo-root `../AGENTS.md` + Bloom `AGENTS.md` have the full rules;
`src/characters/AGENTS.md` is the worked example):

```
Lifecycle (idempotent destroy)
├─ ComponentBase<Props>            update/render
│  ├─ UIComponentBase<Props>       element + listener/timer registries
│  │  ├─ SeedCard, BottomSheet, SeedDetail
│  └─ EntityViewBase<Props>        composes Pixi Container view
│     ├─ SoilPlotView, CropSpriteView, FrontierPlotView,
│     │  WaterPlotView, DecorSpriteView, GardenSignView, BuySignView
│     └─ CharacterViewBase<Props>  facing -1|1, container never flipped
│        ├─ BoyView                tools, basket, fly-crop
│        └─ AnimalView             Dog/Cat/Coati/Frog/Tanuki/Rabbit/Deer
└─ ControllerBase                  timers/cleanups, destroy
   └─ AnimalControllerImpl         runtime map, obstacle cache
```

Characters split: `types.ts` contracts, pure `attraction.ts` /
`obstacles.ts` / `movement.ts`, static `catalog.ts`, controller
factory owning runtime, thin ctx adapters, single attraction
evaluation per presence update.

Save: `SaveState.schemaVersion` = 3. `save/schema.ts` centralizes
validation + migrations (`SaveError`); `save/repository.ts`
(`GardenRepository`, injected `StorageAdapter`) is the only storage
reader/writer. `ctx.S` is typed; replace via `ctx.replaceState`.
Legacy `bloom-v2` migrates into `bloom-gardens-v1` and is removed
after verified persist/readback, rewritten as fallback on persist
failure. Unit tests: `npm run test:unit` (characters + save).

## Reviewer loop (UI/component quality gate)

All UI/component/sprite work passes an independent reviewer loop
(full rules: repo-root `../AGENTS.md`, Bloom `AGENTS.md`): capture
gallery state card + live mobile screenshot, send as image input
to a reviewer subagent that did not build it, blunt per-state
scores + exact P0/P1/P2 fixes, implement, recapture, re-review
until no P0 remains. External Gemini/ChatGPT review added for
major visual work when available; blocks disclosed, never faked.
Evidence (card, scores, disposition per point) goes in the
delivery report and a durable review file (boy:
`plan/tech/BOY-SPRITE-REVIEW.md`, rounds 4.8 → 6.6/10 after the
b20261227-7 clean-variant redraw). Unit/e2e/visual gates prove
behaviour; the reviewer loop proves it looks right.

## Quality gates (PR-090..110)

`npm run ci` (`scripts/ci-gates.mjs`) is the single gate list,
local == CI: arch, typecheck, build-check, discovery, unit, e2e,
components, platform, visual-diff. `scripts/arch-audit.mjs` holds
the ratchets: `any`/`__raw`/boundary-import/timer-site counts may
shrink, never grow; new modules start clean; dependency admission
(PR-092), no agent surface (PR-099), no FOMO copy (PR-143) and
gallery factory coverage (PR-093) are hard bans. Lower a baseline
in the same change that cleans a module. `scripts/deploy-check.mjs`
extends build freshness to bundle/assets/SW/precache (PR-101);
`scripts/bump-build.mjs` bumps the build tag in all four homes
(PR-106, dry-run by default). Visual baselines stay advisory
(`--allow-missing`) until a human reviews `tests/visual/` and
seeds them; then `--strict` is the gate (PR-103). Discovery per
level: `scripts/discovery-audit.ts` -> `plan/tech/DISCOVERY-AUDIT.md`
(PR-164). Proposal and playtest templates:
`plan/tech/PROPOSAL-TEMPLATE.md` (PR-165),
`plan/tech/PLAYTEST-RECORD-TEMPLATE.md` (PR-107/109/171, validated
by `scripts/playtest-record.mjs`). Gallery UI cards live in
`src/gallery/uiCards.ts`; Pixi cards in `src/gallery/main.ts`.
