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
