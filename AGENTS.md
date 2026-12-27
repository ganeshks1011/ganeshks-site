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
  injected (localStorage in the game, memory in tests).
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
