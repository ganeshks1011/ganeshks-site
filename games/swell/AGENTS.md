# SWELL — agent instructions

SWELL is the one-thumb pufferfish arcade game at
ganeshks.com/games/swell/. Hold to inhale and puff up,
release to exhale and sink, thread seeded reef gates puffed
for points. No account, no monetization, save lives on
device. Listed on the home page and the Games page; keep
both listings (copy + thumbnail) in step with the game.
Inherits the repo-root `../../AGENTS.md` (module pattern,
clean code, reviewer loop); this file adds project specifics.

## Source layout and build

Stack: **Vite + TypeScript (strict), Three.js** (Ganesh
2026-12-28: infinite 3D underwater environment, reference
image in chat). OrthographicCamera with slight elevation for
crisp gate alignment; GLSL god rays + caustics, kelp sway in
the vertex shader, FogExp2 depth haze. HUD/screens on a 2D
overlay canvas. Procedural WebAudio (breath, chimes, thud),
generated photo textures in `assets/` (reef backdrop, puffer sprites) since the 2026-12-28 realism loop pivot; remaining geometry/textures procedural.
Bundle ~150KB gzip (Three.js), superseding the ~50KB
share-link budget in `plan/FRAMEWORK.md` by his direction.

- Edit `src/`, never built output (`index.html`, `bundle/`,
  `dist/`). Built output is committed because GitHub Pages
  serves `games/swell/` directly; `dist/` and `node_modules/`
  are gitignored.
  - `src/index.html` — Vite entry page (meta, canonical, og).
  - `src/main.ts` — bootstrap/wiring only.
  - `src/app/` — `SwellApp` wiring + frame loop, typed
    context, challenge-link parsing, `?dev=1` debug surface.
  - `src/config/` — tuning numbers, palettes, build tag.
    Balance changes happen here only.
  - `src/core/` — shared types, layout, RNG, math, lifecycle
    bases (`ControllerBase`, `CanvasViewBase`).
  - `src/game/` — `GameController` owns runtime state, emits
    typed `GameEvent`s; never touches DOM/canvas/audio.
  - `src/systems/` — pure rules: physics, gate generation,
    collision/clearance, scoring/graze, effects stepping. No
    DOM, canvas, clock or storage; RNG and dt are injected.
    Unit-tested, including golden seeded-gate values.
  - `src/render/` — Three.js world (`world.ts` scene/camera/
    lights, `environment.ts` seeded recycled chunks/layers,
    `obstacles.ts` pooled gate pillars with instanced spike
    tips and pearl, `puffer3d.ts` procedural fish,
    `textures.ts` procedural canvas textures/materials) plus
    2D overlay views (effects, HUD, screens) composing a
    `Renderer`; views read a snapshot and never mutate it.
    Collision geometry stays the seeded rectangle in
    `systems/`; visuals never widen it.
  - `src/ui/` — share text + share/clipboard flow.
  - `src/input/` — pointer/Space hold tracking; blur releases.
  - `src/audio/` — procedural synth SFX. Mute is in-memory
    only, as in the original game.
  - `src/save/` — schema + repository. Keys `swell.bestScore`,
    `swell.bestStreak`, `swell.bestGate`, `swell.closestGraze`,
    `swell.runs`, `swell.lastPlayedDate`, `swell.dayStreak`
    (plain integer/date strings) are the original single-file
    game's: a compatibility contract. Never rename without a
    migration; validation is centralized in `save/schema.ts`.
- Build: `npm install` once, then `npm run build`
  (`node build.mjs`): Vite build to `dist/`, copied to the
  deploy root (`index.html` + `bundle/`). `npm run check`
  rebuilds and fails if committed output is stale vs `src/`.
- Canonical/share URL is https://ganeshks.com/games/swell/;
  challenge links are `?s=<seed>&beat=<score>` and must replay
  the exact seeded gate sequence (golden-tested).
- Verify: `npm run typecheck` (zero errors),
  `npm run test:unit` (bun), `npm run build`, `npm run check`,
  `npm run test:e2e` (Playwright, isolated profile, legacy
  save + challenge seed; uses the workspace screenshot-tool
  install if playwright is not in local node_modules). A
  failing check blocks deploy. `node tests/screenshots.cjs`
  captures review shots at 390x844 + desktop.
- Every deploy: bump the build tag (`sYYYYMMDD-N`) in
  `src/config/tuning.ts` (`BUILD_TAG`) and `src/index.html`
  (meta) together, rebuild, run the gates, commit only SWELL
  paths staged explicitly (never `git add -A` in this repo),
  push to `main`, verify live build tag + MD5 at
  https://ganeshks.com/games/swell/. Real-iPhone check is owed
  after feel/input changes; headless tests do not prove feel.

## Game invariants (do not regress)

- Hold/release is the whole game. No shop, levels, accounts.
- Altitude and size are the same dial: tiny cannot climb
  (anti-camping in `systems/physics.ts`), fat scores and pops.
- Dec 23 retune stands: first gate ~1.6s of clear air, gates
  1-5 wide and near centre, gentle start, mastery ramp later
  (gap squeeze to 22%, speed cap x2.1, patterns from gate 16).
- Graze bands pay: CLOSE <=10px (+5), RAZOR <=4px (+15) with
  slow-mo; tiny-and-safe gate passes kill the streak.
- Seeded challenge links replay identically on any device;
  share text format is a contract.
- Player copy: what to hold, what happens. No em dashes in
  new copy (the legacy share line keeps its original dash).
- 44px touch targets where buttons exist, safe-area-aware HUD,
  no emoji icons.
