# SWELL architecture

One-thumb hold/release bubble game. Vite + TypeScript
(strict), plain Canvas 2D, no framework (decision record:
`plan/FRAMEWORK.md`). Source in `src/`; deploy output
(`index.html` + `bundle/`) is committed for GitHub Pages at
`games/swell/`. Refactored 2026-12-28 from the original
single-file game (1,347 lines) with behaviour and balance
preserved; see `plan/REVIEW.md` for the reviewer loop record.

## Module map

| Module | Owns | Boundary |
| --- | --- | --- |
| `src/app/` | Bootstrap, frame loop, typed context, challenge parsing, dev surface | `app/index.ts` |
| `src/config/` | Tuning, palettes, build tag | `config/index.ts` |
| `src/core/` | Types, layout, RNG, math, lifecycle bases | `core/index.ts` |
| `src/game/` | `GameController`: runtime state, phases, events | `game/index.ts` |
| `src/systems/` | Pure physics/gates/collision/scoring/effects | `systems/index.ts` |
| `src/render/` | Canvas views: background, gates, orb, effects, HUD, screens | `render/index.ts` |
| `src/ui/` | Share text, share/clipboard flow | `ui/index.ts` |
| `src/input/` | Pointer/Space hold tracking | `input/index.ts` |
| `src/audio/` | Procedural WebAudio SFX | `audio/index.ts` |
| `src/save/` | Save schema + repository (legacy keys) | `save/index.ts` |
| `src/main.ts` | Bootstrap only | — |
| `src/styles.css` | Full-bleed canvas styles | — |
| `src/index.html` | Vite entry page | — |

## Data flow

```text
input/ ──press/hold──> app/SwellApp ──> game/GameController
                            │  ▲               │ update(dt, holding)
                            │  └── GameEvent[] ┘ (pure systems/)
                            ├──> render/ (reads snapshot, never mutates)
                            ├──> audio/ synth
                            └──> save/ repository (swell.* keys)
```

- The controller owns all runtime state and emits typed
  events; `app/` translates events into sound, persistence
  and HUD state. Rendering reads a snapshot each frame.
- Pure logic (`systems/`, `core/`, `save/schema.ts`) has no
  DOM, canvas, clock or storage access; RNG and `dt` are
  injected, so rules are deterministic under test. An arch
  unit test enforces this, including "no framework imports".
- Views extend `CanvasViewBase`, compose inside `Renderer`,
  and destroy idempotently. The HUD/screens views expose the
  mute/share hit rects from their last draw; the app
  hit-tests presses so those taps never register as holds.
- No `any` shims anywhere; one typed context boundary
  (`app/context.ts`).

## Compatibility contracts

- Save keys/formats: `swell.bestScore` etc., plain integer
  strings, validated on read, proven in e2e by seeding a
  legacy save.
- Challenge links: `?s=<seed>&beat=<score>`; the seeded gate
  generator's RNG call order is golden-tested against the
  pre-refactor game.
- Share text format, death-line copy, tuning numbers,
  palettes: unchanged from the single-file game.

## Extending

- New gate pattern/obstacle: pure rule in `systems/gates.ts`
  (mind the RNG call order for existing seeds: append new
  randomness after existing draws, or version the seed),
  state in `game/`, drawing in `render/gatesView.ts`, tuning
  in `config/tuning.ts`, unit tests beside the rule.
- New screen/panel: a `render/` view with props in, wired in
  `app/bootstrap.ts`, screenshot-reviewed.
- New palette/tier colour: `config/palettes.ts` only.
- Sprites/filters/entity growth: revisit `plan/FRAMEWORK.md`;
  a Pixi renderer would slot into `render/` behind the same
  snapshot contract.

## Build output

```sh
npm install          # vite, typescript (no runtime deps)
npm run build        # vite -> dist/ -> index.html + bundle/
npm run check        # fail if committed output is stale
npm run typecheck    # tsc --noEmit (strict)
npm run test:unit    # bun test (pure logic + arch guardrails)
npm run test:e2e     # Playwright flow (deploy gate)
```
