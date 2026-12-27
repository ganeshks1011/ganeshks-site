# Bloom — agent instructions

Bloom is a Japanese pixel-art garden game at ganeshks.com/bloom.
One loop: plant → grow → sell → buy plot → unlock something new.
Field only, day only, no emoji (hand-drawn sprites), no account,
save lives on device, offline after first load.

## Source layout and build

- Edit `src/`, never the built `index.html` / `sw.js`.
  - `src/main.ts` — game logic + PixiJS renderer (legacy single file,
    `@ts-nocheck`; type and split sections incrementally, behaviour first).
  - `src/geometry.ts` — typed isometric geometry. Crop sprite bases
    anchor to `cellCentre` + `CROP_BASE_Y` (8) at every stage; no
    per-stage random x jitter.
  - `src/types.ts` — shared types. The save shape is a compatibility
    contract: never rename/remove save fields without a migration.
  - `src/styles.css`, `src/index.template.html`, `src/sw.ts`.
- Build: `node build.mjs` (requires `bun` on PATH for TS bundling).
  Output is a single self-contained `index.html` (inline CSS/JS) plus
  `sw.js`, so service-worker precache and offline play are unchanged.
- Verify the build is current: `node build.mjs --check`.
- Typecheck typed modules: `npm run typecheck` (needs `npm install`).
- Every deploy: bump the build tag (`bYYYYMMDD-N`) in `src/main.ts`,
  `src/sw.ts` and the template together, rebuild, then commit only
  Bloom files, staged explicitly (never `git add -A` in this repo).
- Verify before deploy: mobile-viewport (390×844) screenshot, full
  playthrough 9→100 plots in an isolated dev-fast garden
  (`?dev=fast`), offline reload, and that an existing save loads.

## Game invariants (do not regress)

- Player copy: what to tap, what happens, when to come back. Never
  mention catalogue/system counts to the player. Seed cards carry no
  plant-name text; the unique sprite is the identity.
- Icon-first controls, minimal text, 44px touch targets, bottom
  sheets over popovers. Garden is the hero; UI must not dominate.
- Boy navigates to the plant, faces travel/target, distinct
  sow/water/harvest tools. Animals come for favourite plants; the dog
  is always resident. Animals never walk over objects.
- Signs (garden name, BUY) are UI: always readable, never behind
  crops. One primary indicator per crop at a time.
- No monetization before traction, no account needed to play.
  Prototype-fast is developer-only, never for real players.
- Scale to zero / $0 until real traffic earns otherwise; no backend
  for short links without measured need (client encoding first).

## Frontend agent architecture rules (Ganesh, 2026-12-26)

- Decouple UI rendering from agent orchestration; browser clients
  never call raw LLM/agent invoke endpoints directly. Route through a
  deterministic backend/API gateway enforcing auth, rate limits and
  business rules.
- Consume typed agent lifecycle events (token deltas, tool
  start/end, state patches, errors) over structured transport, not
  monolithic responses.
- Deterministic client state via reducers/stores; async tools,
  retries and out-of-order chunks must not corrupt the view.
- Pass minimal explicit client context (route, selected IDs,
  permissions), never the full DOM or global store.
- Match the viewport to the loop, not a default chat sidebar: ReAct
  dual-pane reasoning + tool inspector; RAG claims + citations;
  CodeAct workspace + output/diff; multi-agent handoff/status +
  artifacts.
- Three-tier tool rendering: deterministic components for known
  workflows; schema-validated generative UI for dynamic structured
  output; sandbox open-ended generated views.
- Human-in-the-loop approval gate with exact inputs before mutating,
  external, billing or destructive tool calls.
- Always expose cancel, raw tool input/output inspection, and
  rollback/retry.
- Propagate `thread_id`/`trace_id` on every agent request.
- Isolate transport clients, stream parsers, tool-UI registries and
  reducers in modules with explicit exports; no duplicated plumbing
  in components.

## Project Context & Engineering Standards

### Frontend agent architecture

- Decouple UI rendering from agent orchestration. Browser clients
  never call raw LLM/agent invoke endpoints directly; route through a
  deterministic backend/API gateway enforcing auth, rate limits and
  business rules.
- Consume typed agent lifecycle events (token deltas, tool
  start/end, state patches, errors) over structured transport, not
  monolithic responses.
- Deterministic client state via reducers/stores; async tools,
  retries and out-of-order chunks must not corrupt the view.
- Pass minimal explicit client context (route, selected IDs,
  permissions), never the full DOM or global store.
- Match the viewport to the loop, not a default chat sidebar: ReAct
  dual-pane reasoning + tool inspector; RAG claims + citations;
  CodeAct workspace + output/diff; multi-agent handoff/status +
  artifacts.
- Three-tier tool rendering: deterministic components for known
  workflows; schema-validated generative UI for dynamic structured
  output; sandbox open-ended generated views.
- Human-in-the-loop approval gate with exact inputs before mutating,
  external, billing or destructive tool calls.
- Always expose cancel, raw tool input/output inspection, and
  rollback/retry.
- Propagate `thread_id`/`trace_id` on every agent request.
- Isolate transport clients, stream parsers, tool-UI registries and
  reducers in modules with explicit exports; no duplicated plumbing
  in components.

### Clean code and module hygiene

- Single Responsibility Principle: one module, one reason to change.
  Split by feature/domain, not by technical layer alone.
- Descriptive, pronounceable names; replace magic numbers with named
  constants; no flag arguments (split the function instead).
- Small, pure functions where possible: same input, same output, no
  hidden side effects. Push side effects to the edges.
- DRY with the rule of three: tolerate duplication twice; extract on
  the third occurrence, not before.
- Colocate by feature: a feature's code, styles, types and tests live
  together; shared code moves up only when truly shared.
- Every module/feature exposes a public boundary via `index.ts`;
  import from the boundary, never reach into internals.
- Validate at boundaries: parse and validate external input (save
  files, links, network, user input) where it enters; trust typed
  data inside.
- Explicit errors: fail loudly with named, actionable errors; never
  swallow exceptions or return silent nulls for failure paths.
- Code over comments: explain yourself in code; comments state why,
  not what. No commented-out code, no redundant comments.
- Keep lines short, separate concepts vertically, one assert per
  test, tests named for the behaviour they pin down.
- Apply incrementally in Bloom: new/extracted modules in `src/` are
  typed, small and boundary-exported; `src/main.ts` legacy sections
  get typed and split as they are touched, behaviour preserved.

## PixiJS v8 + TypeScript guidelines

Follow these verbatim for all Bloom rendering code:

- Vite + strict TypeScript. `tsconfig` strict mode on; typecheck
  must pass with zero errors for typed modules. Legacy `main.ts`
  sections are typed incrementally as they move into modules; no new
  untyped code.
- Structure: `src/core` (pure geometry/types/constants),
  `src/scenes` (scene lifecycle), `src/entities` (boy, animals,
  crops as composed views), `src/systems` (market, pests, growth,
  audio, analytics), `src/ui` (HUD, sheets), `src/state`
  (deterministic state/reducer), `src/main.ts` (bootstrap only as
  sections move out). Feature modules keep `index.ts` boundaries.
- Dependency rules: `main` → `scenes`/`ui` → `entities`/`systems` →
  `state` → `core`. Core depends on nothing. Rendering reads state,
  never mutates it. No circular imports; import from `index.ts`
  boundaries, never internals.
- PixiJS v8 Application: create with `new Application()`, then
  `await app.init({...})` (async init), append `app.canvas` once.
  Never use the v7 synchronous constructor options or `app.view`.
- v8 Graphics API: build paths then `fill()` / `stroke()` with
  style objects (`g.poly(points).fill({ color, alpha })`,
  `g.ellipse(...).stroke({ width, color, alpha })`). No v7
  `beginFill`/`lineStyle`/`drawRect`/`drawCircle`.
- Assets: load through the Assets system / atlas registry
  (`src/assets`), smart-loaded by tier; textures are shared and
  reference-counted by the atlas, never created per entity per frame.
- Ticker: one `app.ticker` callback drives camera, boy, animals and
  ambient fx. No `setInterval` rendering, no per-frame allocations
  in the tick path (reuse Graphics, arrays and point objects; clear
  and redraw pooled Graphics instead of creating new ones).
- Events: v8 `eventMode` (`'static'`, `'dynamic'`, `'none'`) and
  `hitArea` for interactive objects; no v7 `interactive = true`.
  Prefer one canvas-level pointer handler with explicit hit testing
  for plots/signs so touch targets stay honest.
- Composition over inheritance: each entity view is a `Container`
  composed of sprite/graphics children; view state (position, scale,
  facing) derives from game state, never the reverse.
- Scene lifecycle: `init()` → `resize(w, h)` → `destroy()`. Destroy
  removes ticker callbacks, listeners, children and textures the
  scene owns; teardown must leave no orphaned handlers or GPU
  resources. World container (camera transform) and UI container
  (screen space) stay separate; HUD DOM stays outside Pixi.
- Texture safety: never destroy a texture still referenced by a
  sprite or atlas; dispose only textures the scene created, after
  removing their sprites. Guard missing frames with a fallback
  sprite, never a crash.
- Typecheck zero: `npm run typecheck` clean before deploy, together
  with `node build.mjs --check` and `npm run test:e2e`.
