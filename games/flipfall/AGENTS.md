# Flipfall — agent instructions

Flipfall is a one-tap gravity-flip arcade game at
ganeshks.com/games/flipfall/. Tap to flip between floor and
ceiling, dodge blocks, grab orbs, near-misses pay bonus.
No account, no monetization, save lives on device.
Inherits the repo-root `../../AGENTS.md` (module pattern,
clean code, reviewer loop); this file adds project specifics.

## Source layout and build

Stack, same as Bloom: **Vite + TypeScript (strict) + PixiJS v8**.
DOM HUD/panels over a Pixi stage; procedural WebAudio, no assets.

- Edit `src/`, never built output (`index.html`, `bundle/`,
  `dist/`). Built output is committed because GitHub Pages
  serves `games/flipfall/` directly; `dist/` and
  `node_modules/` are gitignored.
  - `src/index.html` — Vite entry page (HUD/panel DOM, meta).
  - `src/main.ts` — bootstrap/wiring only.
  - `src/app/` — `FlipfallApp` wiring + frame loop, typed
    `FlipfallContext`, `?dev=1` debug surface for tests.
  - `src/config/` — tuning numbers, palettes, milestones,
    build tag. Balance changes happen here only.
  - `src/core/` — shared types, layout, RNG, math, lifecycle
    bases (`ControllerBase`, `UIComponentBase`).
  - `src/game/` — `GameController` owns runtime state, emits
    typed `GameEvent`s; never touches DOM/Pixi/audio.
  - `src/systems/` — pure rules: physics, collision, spawn
    planning, scoring/streak. No DOM, Pixi, clock or storage;
    RNG and dt are injected. Unit-tested.
  - `src/render/` — Pixi views (`EntityViewBase` composes a
    `Container`, one reusable `Graphics` cleared per frame,
    idempotent `destroy()`), palette transitions, effects.
    Pixi imports only here, named imports via `render/pixi.ts`
    with `manageImports: false`, same as Bloom. No `@pixi/ui`,
    no `@pixi/sound`.
  - `src/ui/` — DOM HUD, panels, share. Props in, events out.
  - `src/input/` — pointer/keyboard parity, pause on hidden.
  - `src/audio/` — procedural synth SFX.
  - `src/save/` — schema + repository. Keys `flipfall:best`,
    `flipfall:games`, `flipfall:muted` are the original
    single-file game's: a compatibility contract. Never rename
    without a migration; validation is centralized in
    `save/schema.ts`.
- Build: `npm install` once, then `npm run build`
  (`node build.mjs`): Vite build to `dist/`, copied to the
  deploy root (`index.html` + `bundle/`). `npm run check`
  rebuilds and fails if committed output is stale vs `src/`,
  and verifies the old-URL redirect stub.
- Old URL: `../../flipfall.html` is a redirect stub to
  `games/flipfall/` preserving query + hash. Keep it working;
  share/canonical URL is https://ganeshks.com/games/flipfall/.
- Verify: `npm run typecheck` (zero errors),
  `npm run test:unit` (bun), `npm run build`, `npm run check`,
  `npm run test:e2e` (Playwright, isolated profile, both URLs;
  uses the workspace screenshot-tool install if playwright is
  not in local node_modules, same as Bloom). A failing check
  blocks deploy. `node tests/screenshots.cjs` captures review
  shots at 390x844 + desktop.
- Every deploy: bump the build tag (`fYYYYMMDD-N`) in
  `src/config/tuning.ts` (`BUILD_TAG`) and `src/index.html`
  (meta + footer) together, rebuild, run the gates, commit
  only Flipfall paths staged explicitly (never `git add -A`
  in this repo), push to `main`, verify live build tag + MD5
  at https://ganeshks.com/games/flipfall/ and that
  https://ganeshks.com/flipfall.html redirects there.
  Real-iPhone check is owed after feel/input changes;
  headless tests do not prove feel.

## Game invariants (do not regress)

- One tap is the whole game. No shop, levels, accounts.
- Player copy: what to tap, what happens. No em dashes.
- 44px touch targets, safe-area insets, SVG icons, no emoji.
- Pause on tab hidden/blur and P/Esc; resume tap never flips.
- Streak expires without a bonus (4s window, bar in HUD).
- Spawn fairness: gap-time floor and tall-block cap live in
  `systems/spawning.ts` and are unit-tested; keep them green.
- Palette shifts every 10 points, eased, neon-on-dark.
- `prefers-reduced-motion`: no shake, calmer particles/pulse.
- Desktop is a capped 560px playfield column, not stretched.
