# Flipfall architecture

One-tap gravity-flip game. Vite + TypeScript (strict) +
PixiJS v8, the same stack and module pattern as Bloom, scaled
to a small game. Source in `src/`; deploy output
(`index.html` + `bundle/`) is committed for GitHub Pages at
`games/flipfall/`. The old root `flipfall.html` is a redirect
stub preserving query + hash.

## Module map

| Module | Owns | Boundary |
| --- | --- | --- |
| `src/app/` | Bootstrap, frame loop, typed context, dev surface | `app/index.ts` |
| `src/config/` | Tuning, palettes, milestones, build tag | `config/index.ts` |
| `src/core/` | Types, layout, RNG, math, lifecycle bases | `core/index.ts` |
| `src/game/` | `GameController`: runtime state, phases, events | `game/index.ts` |
| `src/systems/` | Pure physics/collision/spawning/scoring | `systems/index.ts` |
| `src/render/` | Pixi scene graph, views, effects, palette easing | `render/index.ts` |
| `src/ui/` | DOM HUD, ready/game-over/pause panels, share | `ui/index.ts` |
| `src/input/` | Pointer/keyboard, pause-on-hidden | `input/index.ts` |
| `src/audio/` | Procedural WebAudio SFX | `audio/index.ts` |
| `src/save/` | Save schema + repository (legacy keys) | `save/index.ts` |
| `src/main.ts` | Bootstrap only | — |
| `src/styles.css` | HUD/panel styles | — |
| `src/index.html` | Vite entry page | — |

## Data flow

```text
input/ ──tap/pause/mute──> app/FlipfallApp ──> game/GameController
                              │  ▲                  │ update(dt)
                              │  └── GameEvent[] ───┘ (pure systems/)
                              ├──> render/ (reads snapshot, never mutates)
                              ├──> ui/ HUD + panels (props in)
                              ├──> audio/ synth, buzz
                              └──> save/ repository (best/games/muted)
```

- The controller owns all runtime state and emits typed
  events; `app/` translates events into effects, sound and
  HUD updates. Rendering reads a snapshot each frame.
- Pure logic (`systems/`, `core/`, `save/schema.ts`) has no
  DOM, Pixi, clock or storage access; RNG and `dt` are
  injected, so rules are deterministic under test. An arch
  unit test enforces this.
- Views compose a Pixi `Container` (`EntityViewBase`), reuse
  one `Graphics` cleared per frame, and destroy idempotently.
  DOM components extend `UIComponentBase`; listeners/timers
  are registered through the base and removed in `destroy()`.
- No `any` shims anywhere; one typed context boundary
  (`app/context.ts`).

## Extending

- New obstacle/orb type: add the pure rule in `systems/`
  (spawn plan + collision), state in `game/`, drawing in
  `render/entitiesView.ts`, tuning in `config/tuning.ts`,
  unit tests beside the rule.
- New screen/panel: a `ui/` component with props/events,
  wired in `app/bootstrap.ts`, screenshot-reviewed.
- New palette/milestone: `config/palettes.ts` only.

## Build output

```sh
npm install          # vite, typescript, pixi.js
npm run build        # vite -> dist/ -> index.html + bundle/
npm run check        # fail if committed output is stale
npm run typecheck    # tsc --noEmit (strict)
npm run test:unit    # bun test (pure logic + arch guardrails)
npm run test:e2e     # Playwright flow, both URLs (deploy gate)
```

Save compatibility: `flipfall:best/games/muted` in
localStorage, same keys and JSON format as the original
single-file game, validated on read. Origin-scoped storage
means the move to `games/flipfall/` keeps existing bests.
