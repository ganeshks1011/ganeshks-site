# Bloom architecture

Bloom is a single-page PixiJS garden game. Source is TypeScript in
`src/`; build output is one self-contained `index.html` (inline CSS
and JS) plus `sw.js`, so offline play, service-worker precache and
the on-device save format do not change when source is refactored.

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
| `src/assets/` | Atlas registry: frame coordinates, smart loading tiers | `assets/index.ts` |
| `src/types.ts` | Shared types; save shape is a compatibility contract | `src/index.ts` |
| `src/main.ts` | Legacy game logic not yet split (typed incrementally) | — |
| `src/styles.css` | All styles (inlined at build) | — |
| `src/index.template.html` | Page shell with build placeholders | — |

Extracted and typed today: `geometry.ts`, `types.ts`,
`assets/atlas.ts`, `characters/facing.ts`. Feature `index.ts`
boundaries define the contracts; `main.ts` sections move behind them
as they are touched, behaviour preserved each step.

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

## Build output

```sh
node build.mjs          # src/ -> index.html + sw.js (needs bun)
node build.mjs --check  # fail if output is stale
npm run typecheck       # tsc --noEmit over src/**/*.ts
npm run test:e2e        # Playwright mobile e2e matrix (fail gate)
```

- Output stays a single page: CSS and bundled JS inline, atlases and
  `pixi.min.js` as versioned same-origin assets (`?v=<build>`).
- Every deploy bumps the build tag (`bYYYYMMDD-N`) in `src/main.ts`,
  `src/sw.ts` and the template together, then rebuilds.
- Commit only Bloom files, staged explicitly. Never `git add -A`
  in this repo.

## Invariants

- Save compatibility: never rename/remove save fields without a
  migration; existing gardens must load after every deploy.
- Offline after first load: garden, save, plant, harvest, music.
- Crop bases anchor to `cellCentre + CROP_BASE_Y` at every stage.
- Signs are UI: always readable, never behind crops. One primary
  indicator per crop at a time.
- No account, no monetization before traction, $0 infrastructure
  until real traffic earns otherwise.
