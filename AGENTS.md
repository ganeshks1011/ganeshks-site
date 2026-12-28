# ganeshks-site — agent instructions (all projects)

These rules apply to **every project under ganeshks-site**.
A project's own `AGENTS.md` inherits this file and may add or
override rules for that project; where they conflict, the deeper
(project) file wins for that project. The user's word outranks both.

Do not refactor or disturb a project you were not asked to touch.
Stage files explicitly; never `git add -A` in this repo (unrelated
concurrent work lives here).

## Component / module pattern (all characters, components, modules)

Every feature is built the same way, in every project:

- `types.ts` — public contracts first. Inspect existing exports
  (catalogue, index, context, state) before adding new ones.
- Pure logic modules — deterministic rules with inputs injected
  (state, time `now`, bounds, callbacks). No DOM, no renderer, no
  clock, no storage inside pure logic.
- Runtime state is owned by a controller/factory instance
  (`createXController(deps)`), never hidden on catalogue entries,
  config objects or a shared context (`cfg._rt`, `ctx._cache` are
  banned). Static config stays static.
- Thin adapters wire the controller to the app context/shared
  boundary; adapters delegate, they do not re-implement logic.
- No `any` extraction shims: no `*__raw` aliases, no
  `const x: any = x__raw`, no barrel self-imports (`from "./"`).
  Type the public and internal contracts.
- Single evaluation: compute an expensive result once per update
  and pass it down; never re-derive it per consumer.
- Deduplicate geometry/math into named helpers with named
  constants; no magic numbers, no copy-pasted formulas.
- Dead branches are pruned or wired, never left always-false.
- Clean teardown: every listener, timer, cached frame and child
  view a component/controller creates is removed in `destroy()`.
  Reuse `Graphics.clear()` instead of `removeChildren()` leaks;
  destroy removed children, keep shared atlas textures.
- Geometry offsets are consistent (one centre constant, derived
  positions), sprites get explicit default positions, facing/scale
  flips happen exactly once (no double-flip), strict union types
  (`-1 | 1`) are normalized at the boundary.
- Preserve behaviour by default in refactors: balance numbers,
  save schema, pacing and grandfathering are out of bounds unless
  the user asks.

## Inheritance for domain/component hierarchy

Use TypeScript inheritance/subclasses for maintainability, with
composition inside renderer objects:

- Base classes own lifecycle: `ComponentBase` (update/render/
  destroy), `UIComponentBase` (element, listener/timer registries,
  destroy removes all), `EntityViewBase` (composes a Pixi
  `Container` view — never extend `Sprite`/`Container` for complex
  domain objects), `CharacterViewBase` (facing state, container
  never flipped), `ControllerBase` (timers/cleanups, destroy).
- Subclasses per domain object: `BoyView`, `DogView`, `CatView`,
  …; `SoilPlotView`, `CropSpriteView`, sign views; UI components
  (`SeedCard`, `BottomSheet`, `SeedDetail`, …). Factories dispatch
  polymorphically (record of constructors) instead of if/switch.
- Base classes know nothing of derivatives. Inheritance is for the
  domain/component hierarchy; composition is for renderer internals
  and injected dependencies.
- `destroy()` is idempotent everywhere.

## Save / state maintainability

- Typed state (`SaveState`) with an explicit schema version.
- One repository class owns persistence, with the storage adapter
  injected (IndexedDB per garden in Bloom with localStorage
  fallback, memory in tests).
- Validation and migrations are centralized in one schema module;
  every save entering the app (storage, file, link, undo) passes
  through it. Old saves are a compatibility contract: never rename
  or remove fields without a migration; unknown legacy fields
  round-trip.
- No scattered mutable state replacement: replace state through one
  entry point that normalizes and migrates.
- Explicit errors, never silent catches: named error types with
  player-readable messages; failures are logged and surfaced.
- Legacy storage keys are migrated, then removed only after the new
  store persists and reads back valid; if persisting fails, keep or
  rewrite the legacy copy as fallback and surface the error.

## Clean Code rules (full set)

- KISS. Boy scout rule: leave code cleaner than you found it.
  Fix root causes, not symptoms.
- Polymorphism over if/switch where it clarifies. Dependency
  injection over hidden globals. Law of Demeter: talk to friends,
  not strangers. Consistency: same pattern, same names, everywhere.
- Value objects for concepts (positions, facing, money, ids)
  instead of loose primitives where it clarifies.
- Names: intention-revealing, pronounceable, searchable; no
  encodings, no disinformation, no noise words.
- Functions: small, do one thing, one level of abstraction, no
  flag arguments, no hidden side effects, command-query separation
  (a function either does something or answers something), DRY.
- Comments explain intent/why, never redundant what. No
  commented-out code. Explain yourself in code first.
- Structure: vertical separation of concepts, related concepts
  together, declare variables near use, dependent functions close,
  similar functions close, one concept per file/module, short lines.
- Objects/data structures: hide internals behind small interfaces,
  small objects, base classes know nothing of derivatives, prefer
  data abstraction/value objects where appropriate.
- Tests: one assert per test where practical; readable, fast,
  independent, repeatable, self-validating, timely (F.I.R.S.T.).
  Unit tests for pure logic, e2e per module, visual/component
  gallery tests for anything rendered. A failing check blocks deploy.
- Avoid the smells: rigidity, fragility, immobility, viscosity,
  needless complexity, needless repetition, opacity.

## Verification (every project, every change)

- Strict typecheck zero errors. Unit tests for pure rules.
- E2E per module/component; visual/component tests for rendered
  states (both facings, all states, animated where motion exists).
- Full playthrough/flow test in an isolated profile; the user's
  real save/data is never touched by tests.
- Build, deploy, verify live (content hash + version/build tag).
- Report honestly: what was verified, what remains, what needs a
  real-device check. Headless tests do not prove feel.

## Icons without text, reduce text, intro cards (Ganesh 2026-12-28)

- **Icons without text.** Controls are icons/sprites + numbers, no
  visible text labels, sublabels, legends, or explanatory paragraphs
  in the main UI. Meaning is carried by the icon, position, state,
  and number/unit glyphs (coin, clock, lock). Words live in aria
  labels for accessibility.
- **Reduce text everywhere.** Default to deleting copy. Any visible
  word must earn its place: money/state/destructive actions that
  icons cannot make unambiguous, and player-named content (garden
  name). Plain short words when text is unavoidable (e.g. "Free
  seeds", not jargon like "keepsake variant").
- **Intro cards, first time only.** Introduce each action with a
  one-time intro card/tooltip the first time the user meets it:
  icon + what to tap + what happens, dismissible, never shown again
  (persist seen state; replay available from Help). After the intro
  card, the control stays icon-only. Meanings also live in the Help
  article for later reference.
- No welcome wall: garden/content first, intro cards in context at
  the moment of first use, one at a time, never blocking the first
  action longer than a tap to dismiss.
- Reviewer loop checks this: count visible words per screen;
  flag any label an icon + intro card could replace.

## Reviewer loop (ALL UI / component work, Ganesh 2026-12-27)

Mandatory for every UI, component, sprite, layout, copy-visible or
visual change in every ganeshks project. Tests passing is not a
visual pass: the builder has blind spots (the Bloom boy sprite
passed unit/e2e/visual gates while carrying ghost limbs, flat
overlays and missing legs that an outside reviewer caught at once).

1. **Build, then capture.** When code is done / UI is built, before
   calling it done or deploying as final, capture the actual
   rendered result: screenshot(s) at real device width (mobile
   first, e.g. 390x844) and, for components/sprites, a state card
   showing every state/direction/variant labelled, animated where
   motion exists. Capture what the user sees, not a mockup.
2. **Send to an independent reviewer subagent.** Spawn a reviewer
   that did not build the work, with the screenshot/card as image
   input (not a text description). Ask for blunt feedback:
   score /10 overall and per state/screen, what is broken or
   unreadable at real size, exact fixes (px/ms/copy where
   applicable), priority P0 (blocks) / P1 / P2, redraw vs tweak.
   No encouragement, no builder defence in the prompt; give the
   reviewer the goal and constraints only.
3. **Implement the fixes.** Apply every P0 and P1 fix, or record
   in the report why a fix is wrong/rejected with evidence
   (measured px, user rule). Never silently skip a reviewer point.
4. **Re-review loop.** Recapture and send back to a reviewer
   (same or fresh) for rescore. Repeat implement → recapture →
   re-review until **no P0 remains** and remaining P1s are fixed
   or explicitly accepted. A score alone never passes; the
   checklist of defects must be empty at P0.
5. **External review when available.** For major visual work
   (sprites, first screens, redesigns), also upload the
   screenshot/card to Gemini and/or ChatGPT for independent
   feedback when available, and fold in concrete fixes. If an
   external reviewer is blocked (upload limit, sign-in), say so
   plainly in the report; never silently substitute or claim it
   ran. External scores are noisy: trust defect lists over scores,
   and verify px claims against the code before shrinking/growing
   anything past readability.
6. **Evidence in the report.** Every UI/component delivery report
   includes: the screenshot/card, reviewer score(s) before/after,
   P0/P1 list with disposition per point (fixed / rejected+why),
   external review status, and what still needs a real-device
   check. Save durable reviews beside the work (e.g. Bloom:
   `plan/tech/BOY-SPRITE-REVIEW.md`).
7. **Scope.** Applies to new UI, changed UI, components, sprites,
   icons, sheets, HUD, postcards/share images and visual copy.
   Pure logic with no rendered change is exempt; if in doubt,
   capture and review. The reviewer never edits code; the builder
   never reviews their own screenshot as the only check.

## New game / app playbook (learned from FLIPFALL, 2026-12-28)

Reusable recipe when Ganesh asks to build, fine-tune, refactor
or move a game/app on ganeshks.com. FLIPFALL
(`games/flipfall/`, build f20261228-1) is the worked example;
Bloom is the large-scale version of the same pattern.

### Stack and location defaults

- **Research the ideal framework BEFORE building. Not
  everything has to be PixiJS** (Ganesh, 2026-12-28).
  PixiJS was right for Bloom (sprite-heavy garden) and
  acceptable for FLIPFALL, but consistency with Bloom is one
  factor, never the decision. Before writing game code, the
  agent researches candidates for THIS game's genre and
  records the choice in the project (`plan/FRAMEWORK.md`):
  what was compared, sources checked, why the winner fits,
  what would change the answer. Candidates by need, for
  example: PixiJS (2D sprites/scene graph), Phaser (full 2D
  game framework: physics, scenes, input), Three.js /
  React Three Fiber (3D), plain Canvas/DOM + TypeScript
  (tiny arcade, word/UI-heavy games, smallest bundle),
  a UI framework (decision/tool apps). Judge on: genre fit
  (sprites vs vector vs DOM vs 3D), physics/input/audio
  needs, bundle size and first-load on a phone, mobile
  performance, extensibility, offline/PWA needs, maintenance
  and community health, and reuse of existing repo patterns.
  State the bundle cost of the choice up front (FLIPFALL on
  PixiJS: ~628KB total, main chunk 355KB / 109KB gzip; a
  plain-canvas build would be a fraction of that). A
  throwaway prototype may stay single-file; a kept game gets
  a researched framework decision, which may legitimately be
  "no framework, typed modules only" if the research says so.
  Whatever wins: TypeScript strict, DOM HUD/panels where UI
  is DOM-shaped, procedural WebAudio by default, framework
  imports confined to `render/` (named imports via one
  `render/<framework>.ts` entry, tree-shaken), pure logic
  framework-free so the renderer can be swapped later.
  Starting defaults by genre are in
  `games/flipfall/plan/FRAMEWORK.md` section 2 (researched
  2026-12-28: sprite sim -> PixiJS, vector arcade -> plain
  Canvas/DOM+TS, physics/platformer -> Phaser, 3D -> vanilla
  Three.js, word/DOM games and tool apps -> DOM+TS/Preact);
  treat them as hypotheses to re-verify, and state a
  first-load gzip budget before choosing (share-link phone
  games: aim under ~50KB gzip unless sprites/3D justify
  more).
- Canonical home for a game is `games/<slug>/`
  (e.g. `games/swell/`, `games/flipfall/`), never a root
  `<slug>.html`. Share URL, `og:url` and canonical all point
  at `https://ganeshks.com/games/<slug>/`.
- Moving a game: the old URL becomes a redirect stub (meta
  refresh + JS `location.replace` preserving query + hash +
  canonical link + plain anchor fallback). Existing shares
  keep working; never just delete the old path. Fix relative
  links for the new depth (`../../index.html`,
  `../../games.html`) and verify assets/favicon resolve.
- Link sweep on every move/rename: grep the repo (excluding
  `bloom/`, `node_modules/`, `.git/`, built output) for the
  old path; update `index.html`, `projects.html`,
  `games.html`, `sitemap.xml`, `llms.txt` where present.
  External links (Substack posts, social) update only AFTER
  the new URL is verified live, so nothing points at a dead
  page in the gap; the redirect covers the gap. Editing a
  published Substack post: change link text AND href, use
  "Update now", never re-send email to subscribers, verify
  on the public post that the old URL is gone (check captions
  too). Concurrent lanes edit this repo: re-check
  `git status`/`git diff` before editing shared pages and
  stage only your hunks.

### Architecture, scaled to the game

- Feature modules behind explicit `index.ts` boundaries:
  `config/` (all tuning numbers, palettes, milestones, build
  tag; balance changes happen here only), `core/` (types,
  layout, RNG, lifecycle bases), `systems/` (pure rules:
  physics, collision, spawn planning, scoring; no DOM, Pixi,
  clock or storage; RNG and dt injected; unit-tested),
  `game/` (controller owns runtime state, emits typed events,
  touches no DOM/Pixi/audio), `render/` (Pixi views:
  `EntityViewBase` composes a `Container`, one reusable
  `Graphics` cleared per frame, idempotent `destroy()`),
  `ui/` (DOM HUD/panels, props in / events out), `input/`
  (pointer/keyboard parity, pause on hidden), `audio/`
  (procedural synth), `save/` (schema + repository, central
  validation), `app/` (wiring + typed context, bootstrap
  only in `main.ts`). No `any` shims; an arch test enforces
  the boundaries. Scale the module count to the game:
  extensible, not bloated.
- Save keys are a compatibility contract. localStorage is
  origin-scoped, so a path move preserves saves IF keys and
  format stay identical. Validate on read, never rename
  without a migration, and prove it in e2e by seeding a
  legacy save on the old path and reading it on the new one.
- Preserve behaviour/balance by default in a refactor: core
  loop, tuning numbers, palettes, milestones, share text.
  Every deliberate gameplay change is named in the report.

### Build and deploy

- Edit `src/` only, never built output. Built output
  (`index.html` + `bundle/`) is committed because GitHub
  Pages serves the folder directly; `dist/` and
  `node_modules/` are gitignored. `build.mjs` builds
  Vite -> `dist/` -> deploy root; `--check` rebuilds and
  fails if committed output is stale vs `src/`, and verifies
  any redirect stub. No service worker by default (stale-
  cache traps); add one only for a measured offline need.
- Bump the build tag (`<letter>YYYYMMDD-N`) in every place it
  lives (config + entry HTML meta/footer) together, rebuild,
  run gates, stage only the project's paths explicitly
  (never `git add -A`; unrelated lanes live in this repo),
  push to `main`, verify live build tag + MD5 at the
  canonical URL and that the old URL redirects. Pages can
  lag; retry before claiming live, and say
  pushed-but-not-yet-live plainly if it is.

### "Like a real game" UI checklist

- Ready screen teaches in one glance (FLIPFALL: 3 how-to
  rows); icons over text, first-time intro cards for new
  actions, player copy says what to tap and what happens.
  No em dashes, no emoji icons (SVG), 44px touch targets,
  safe-area insets, visible focus states, aria-live for
  score/game-over, `prefers-reduced-motion` respected
  (no shake, calmer pulse/particles).
- HUD hierarchy: score hero, best/streak/milestone quiet;
  nothing overlaps at 390px. Game-over is a card (score,
  new-best + previous best, run stats, Retry/Share as real
  buttons), pause is a card with score. Dim+blur overlays.
  Footer/build tag only where it does not fight gameplay.
- Pause on tab hidden/blur + P/Esc + HUD button; the resume
  tap must never trigger the game action. Retry has a guard
  delay (~700ms) so the death tap cannot restart; share and
  retry cannot double-trigger. Pointer and keyboard parity.
- Desktop is intentional: capped playfield column with side
  context, not stretched mobile. Palette/theme shifts ease,
  never snap. Player/obstacle/pickup readability at 390px
  wide is the bar; solid readable shapes over placeholder
  marks.

### Gameplay fine-tune audit (check every game)

- Streaks/combos expire without a bonus (visible timer);
  increment-only streaks are a bug.
- Spawn fairness at max speed: gap-time floor, a tall
  obstacle caps the next opposite one; unit-test it.
- Pickups clamped inside the playfield and excluded from
  obstacle rects; risk/reward placement is deliberate.
- Resize recomputes entity sizes, clamps the player, shifts
  entities/background; score/streak never overlap on small
  screens; buttons are 44px and cannot double-fire.

### Gates and evidence

- `typecheck` zero errors; unit tests for pure logic
  (seeded RNG determinism, fairness, scoring, save
  migration); e2e in an isolated profile covering both old
  and new URLs, legacy save, start/action/pause paths,
  persistence, canonical URL, no page errors. A failing
  check blocks deploy. Keep a screenshots script capturing
  ready/playing/paused/game-over at 390x844 + desktop.
- Reviewer loop per above; save scores and P0/P1
  dispositions in the project (`plan/REVIEW.md`). FLIPFALL
  went 5/10 -> 6.5 -> 7.3, no P0. If external
  Gemini/ChatGPT review is blocked, say so plainly.
- Honest remainders always: feel, tap latency, safe areas
  and audio unlock need Ganesh's real iPhone. Headless
  tests do not prove feel.
