# Bloom architecture and quality gates

Product view of the engineering shape. The binding rules are in
[../AGENTS.md](../AGENTS.md), the root
[../../AGENTS.md](../../AGENTS.md) for all ganeshks projects, and
[../ARCHITECTURE.md](../ARCHITECTURE.md) for the module map. If this
file and those disagree, those win and this file gets fixed.

## Stack

- Vite + TypeScript strict + PixiJS v8 + AssetPack.
- Source in `bloom/src/`, source sprites in `bloom/raw-assets/`.
  Build output at the deploy root is committed because GitHub Pages
  serves `bloom/` directly. Never edit built output.
- AssetPack bundles: `preload` critical (core plus first plant tier),
  `gameplay` deferred (later tiers plus animals). PNG, WebP and AVIF,
  1x and 0.5x, cache-busted names, manifest loading through Pixi
  Assets. Packer trim and rotation stay off so icon slicing and crop
  alignment keep exact frames.
- No `@pixi/ui` (HTML HUD) and no `@pixi/sound` (procedural WebAudio
  music, no audio assets) until a real need appears. No unused deps.
- No backend, no account, scale-to-zero, $0 until traffic earns more.

## Component shape

Every small component is separately testable:

```text
src/
  core/          base classes, geometry, constants, formatting
  state/         pure game state, land, milestones
  plants/        catalogue, unlocks, prices, conditions
  garden/components/   SoilPlot, CropSprite, FrontierPlot, signs,
                       pond, paddy, indicators, decor
  characters/    types, attraction, obstacles, movement, controllers,
                 Boy and animal views
  ui/components/ CoinPill, LevelBadge, MarketBadge, ModeBelt,
                 SeedCard, SeedTray, BottomSheet, Toast, Menu, zoom
  systems/       growth, market, pests, audio, analytics, ambient
  save/          schema, repository, codec, share, postcard, file
  scenes/        GardenScene lifecycle
  app/           bootstrap, context, hash links, wiring
  main.ts        bootstrap only, about 125 lines at build 30
tests/           e2e matrix, component visual matrix, unit tests
```

Contract everywhere: typed props in, events out, own view, `destroy()`
removes listeners and timers, no global mutation. Pure logic has no
DOM, Pixi, storage or clock; time and state are passed in.

## Inheritance and clean code

Ganesh's direction, recorded 2026-12-26:

- TypeScript inheritance for the domain and component hierarchy:
  base classes own lifecycle, subclasses are the domain objects
  (Boy, Dog, Cat and other animals; soil, crop and sign views; UI
  components). Factories dispatch polymorphically instead of long
  if or switch chains.
- Composition inside renderer objects: a domain class owns a Pixi
  Container view. Do not extend Pixi Sprite or Container for complex
  objects. Base classes know nothing about derivatives.
- Clean Code as the working standard: KISS, boy scout rule, root
  cause fixes, polymorphism over branching where it clarifies,
  dependency injection, Law of Demeter, consistent naming,
  intention-revealing pronounceable searchable names, named constants
  instead of magic numbers, small functions that do one thing, no
  flag arguments, no hidden side effects, comments for why not what,
  no commented-out code, small objects, value objects where they
  clarify, tests readable fast independent repeatable with one assert
  per test where practical.
- No `any` extraction shims, no raw aliases, no hidden runtime state
  on catalogue or context objects, no dead always-false branches.
  Compute an expensive result once per update and pass it down.
- Frontend agent architecture rules also live in AGENTS.md for any
  future agent-facing surface: deterministic backend front door,
  typed streaming events, deterministic client state, scoped context,
  viewport matched to loop, three-tier tool rendering, human approval
  before mutating calls, cancel and inspect controls, trace ids,
  isolated transport and reducer modules. Bloom itself has no agent
  endpoint today; these rules bind anything added later.

## Save and state maintainability

How it works at build 30: on-device `localStorage` JSON.
`bloom-gardens-v1` holds all gardens plus the active garden id;
`bloom-v2` mirrors the active garden for compatibility; undo and
deleted-garden backups use separate keys. Save files export the same
state as `.bloom.json`; share and backup links compress it into the
URL. Clearing browser site data deletes the garden unless exported.

Maintainability target, planned or in flight after build 30:

- Typed `SaveState` with an explicit schema version.
- One repository class owns persistence, storage adapter injected
  (localStorage in game, memory in tests).
- Validation and migrations centralized in one schema module. Every
  save entering the app, from storage, file, link or undo, passes
  through it.
- Old saves are a compatibility contract. Never rename or remove
  fields without a migration; unknown legacy fields round-trip.
- State replaced through one entry point that normalizes and
  migrates. No scattered mutable replacement.
- Explicit named errors with player-readable messages. No silent
  catches. If persisting fails, keep a fallback copy and surface it.
- Legacy keys migrated, then removed only after the new store
  persists and reads back valid.

## Quality gates

A change ships only when all of these pass:

1. `npm run typecheck` zero errors, strict, no `@ts-nocheck`.
2. `node build.mjs --check` clean; generated files regenerated, never
   hand-edited.
3. `npm run test:e2e` per-module matrix green: app, game, plants,
   garden alignment and sign depth, characters, UI, market, save,
   audio, analytics, assets, PWA and offline reload. Mobile viewport,
   isolated dev-fast garden, real save never touched.
4. `npm run test:components` visual matrix green: component gallery
   at `/bloom/components.html` (noindex, dev only), every component
   isolated and animated, crop state strip from empty soil to ripe
   and resting, every plant in every state by category and habitat,
   boy and animal state sheets, alignment audit, no overflow at
   360, 390 and 430px, reduced motion respected.
5. Unit tests for pure logic: attraction transitions, collision and
   sign clearance, deterministic time injection, save schema and
   migrations, market and pest determinism.
6. Full playthrough in an isolated profile to 100 plots with no page
   errors before deploy.
7. Deploy: bump build tag everywhere it lives, rebuild, commit only
   Bloom files staged explicitly, push, verify live content hash and
   service worker build.
8. Real-iPhone check after renderer, asset, input or PWA changes.
   Headless tests do not prove feel, and reports must say so.

New module or component means a new e2e or visual check in the same
change, named for the behaviour it pins down.

## Performance budget

- First playable frame loads garden, save, HUD, ripe crops, boy and
  current seed before catalogue, animals, music, menu and share code.
- Seed sheet opens fast; target tap-to-visible under 100ms.
- No per-frame allocations in the ticker path; reuse Graphics with
  `clear()`, pool where needed, destroy removed children, keep shared
  atlas textures.
- Bulk actions batch saves; one save per action, not per plot.
- Offline after first load: garden, save, plant, harvest, music.
