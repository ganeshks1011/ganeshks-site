# AGENTS.md — `bloom/src/characters` Refactoring & Maintainability Guide

## Scope & Goal
Refactor `bloom/src/characters` (starting with `animalController.ts` and its sibling modules such as `catalog.ts` and `index.ts`) to remove extraction debt, restore strict TypeScript typing, separate pure game logic from runtime state and `BloomContext` wiring, and preserve existing runtime behavior unless an explicit bug fix is documented.

## Non-Negotiable Invariants
- **Preserve gameplay behavior by default:** Attraction scoring, pond/crop bonuses, sign clearance rules, gait cadence, and discovery/toast pacing must match current behavior unless a task explicitly asks to change mechanics.
- **No `any` extraction shims:** Remove `*__raw` aliases and `const x: any = x__raw` casts. Fix broken or ambiguous barrel imports (e.g., `"./"` -> explicit module path) and type all public/internal contracts.
- **No hidden state on catalog or context objects:** Do not mutate `cfg._rt` on static catalog configs or attach ad-hoc caches like `ctx._obsCache` directly onto `BloomContext`.
- **Clean teardown:** Every timer (`setTimeout`/`setInterval`), listener, and cached frame structure created by a controller must be tracked and cleared in `destroy()`.

## Target Module Architecture
Organize `src/characters/` around clear boundaries:
- `types.ts` — Domain types (`AnimalConfig`, `AnimalRuntime`, `AttractionResult`, `Obstacle`, `SignRect`, `AnimalSpot`, presence/activity unions).
- `attraction.ts` — Pure/semi-pure attraction scoring, transition detection, and meter text formatting (single attraction evaluation per animal per tick).
- `obstacles.ts` — Obstacle list construction with scoped cache invalidation, shared ellipse hit-testing, and unified sign-rect clearance (`inSignRect` / `pushOutOfSigns` sharing bounds math).
- `movement.ts` — Path sampling (`animalPosAt`), deterministic time injection (`now` parameter), and split step vs. read spot logic.
- `animalController.ts` — `createAnimalController(ctx)` factory owning `runtimeByKind: Map<string, AnimalRuntime>`, pending timers, and obstacle cache; `registerAnimalController(ctx)` as a thin compatibility adapter; `initAnimalController(ctx)` returning `{ destroy }`.
- `catalog.ts` & `index.ts` — Static definitions and explicit barrel exports (avoid circular re-export traps).

## Refactoring Rules for Agents
1. **Inspect before editing:** Confirm actual exports and signatures in `catalog.ts`, `index.ts`, `app/context.ts`, `state/land.ts`, `plants/catalog.ts`, and `systems/analytics.ts` before changing imports.
2. **Eliminate redundant per-tick work:** Compute `AttractionResult` once per animal per `updateAnimalPresence` call and reuse it for transition checks, `prevState`, and the returned map.
3. **Deduplicate geometry checks:** Extract `hitsEllipse` and a shared sign-box projection helper; keep escape-loop constants and footprint tables (`DECOR_FOOTPRINTS`) as named constants.
4. **Prune or explicitly wire dead branches:** Either remove dead flags (such as an always-`false` `friend` override) or explicitly document and connect them to `animalFriends` migration/persistence.
5. **Keep `ctx` adapters thin:** During incremental migration, have `ctx.*` methods delegate to the controller instance rather than duplicating logic.

## Verification Checklist
- Typecheck passes with `strict` / no implicit `any` on touched files.
- `resetRuntime()` / `destroy()` clears `runtimeByKind`, obstacle cache, pending discovery timers, and `ctx.destroyListeners("characters/animalController")`.
- Unit tests (where present) cover:
  - Attraction scoring (ripe vs. growing, pond bonus, `early` / `staying` / `curious` / `leaving` / `away` transitions).
  - Collision resolution around plots, water, `boy`, deer back-constraint, and sign rects without oscillation.
  - Determinism when passing an explicit `now` timestamp.
- Diff stays scoped to `src/characters/` (plus minimal type/wiring updates in `app/context.ts` if needed).

## Out-of-Bounds / Ask First
- Changing balance numbers (scores, radii, leave durations, discovery delays).
- Altering save-file schema or `migrateAnimalFriends` grandfathering rules.
- Broad rewrites of unrelated subsystems (`src/state`, `src/plants`, `src/systems`).

## Applied state (build b20261226-31)
- `types.ts`, `attraction.ts`, `obstacles.ts`, `movement.ts` extracted as above; `AnimalControllerImpl extends ControllerBase` owns `runtimeByKind`, discovery timers and `ObstacleCache`; `registerAnimalController` delegates to the single instance.
- Dead `friend` presence override pruned: meeting an animal is recorded in `animalFriends` (migration/grandfathering unchanged) but never overrides favourite-plant presence; dog always resident.
- Views are subclasses (`BoyView`, `AnimalView`, `DogView`/`CatView`/`CoatiView`/`FrogView`/`TanukiView`/`RabbitView`/`DeerView` via `CharacterViewBase`): composition inside `view`, facing normalised `-1|1` and applied once, reused Graphics (`clear()`), fly-crop positioned/destroyed, idempotent `destroy()`.
- This pattern generalises to all Bloom components/modules — see `../AGENTS.md` "Component / inheritance / Clean Code pattern".
- Batch C (2026-12-26, uncommitted): `boyAction.ts` pure timing/
  queue/pose rules (420/520/460, contacts 180/260/200, contact
  exactly once); `boyVisit` options `onContact/validate/onDrop/
  onComplete` — state change belongs in onContact, legacy callers
  still mutate first (wiring gap outside characters). Tool layer
  only while acting; north/south/blink/celebrate/sleep are BoyView
  overlays on the side-profile sprite (can-in-hand art gap stays).
  Animal-animal: peer footprints in resolve + separation steering
  in movement, present-kind snapshots in the controller.
