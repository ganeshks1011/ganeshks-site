# Slipline — Police Chase

Swipe at junctions. Lose the police. Reach the exit unseen.
Real street grids (OpenStreetMap) in Seattle, Toronto, Mumbai, Delhi, Bengaluru, Chennai, London, New York, Tokyo, Paris, Sydney, Las Vegas, Dubai and Pondicherry. Each city: matched player/police cars, driving side, road paint, landmark, citation slip jurisdiction.
No account, no monetisation. Map data © OpenStreetMap contributors.
Menu teaches the goal + swipe in one line and shows progress
(chase Lx/20) plus today's daily challenge code and escape streak;
the result slip has a Share button (Web Share, clipboard fallback)
carrying the challenge code and a `?map=&level=` link.

Version: s20270101-12

## Structure

Plain JavaScript, no build step. `index.html` is the shell (DOM +
meta); it loads `styles.css` and the modules in `src/` in order.
Modules share one global scope by design (the game was built as a
single-file Space, then split at its existing module boundaries
for the site; behaviour is unchanged).

| File | Owns |
|---|---|
| `src/00-prelude.js` | Touch/desktop detection, hint wording |
| `src/01-maps-themes.js` | Map data + registry, vehicle themes |
| `src/02-tuning.js` | TUNING: every pace/difficulty constant |
| `src/03-engine.js` | Graph building, map validation, LOS, Dijkstra |
| `src/04-sim-core.js` | State, movement, police AI, detection, catch |
| `src/05-autoplay.js` | Autoplay driver (same queued-turn input) |
| `src/06-sim-levels.js` | Level setup, results, update step |
| `src/07-render.js` | Camera, city, cones, cars, HUD markers |
| `src/07a-rain.js` | Seattle rain: weather toggle/auto seed, streaks, puddles, spray, reflections |
| `src/08-input-ui-save.js` | Swipe/keys/buttons, menus, save |
| `src/09-test-hooks-boot.js` | `window.__SLIPLINE__` sim hooks, URL params, boot |

## Add a map

A map is pure data: `{id, name, attribution, bounds, nodes, edges,
levels}` — see the header of `src/01-maps-themes.js` and
`validateMap` in `src/03-engine.js` (named errors, never a silent
broken game). Register it in the map registry; the engine has no
city constants. Themes (player car, police car, siren, palette)
are data in the same file, selected by city.

## Honest limits

- No TypeScript, no lint, no unit-test suite in this folder.
  Verification is headless sim batches via `__SLIPLINE__`
  (seeded, deterministic), direction-matrix checks, and
  screenshot/video review rounds. `node --check src/*.js`
  is the syntax gate.
- Render module is the largest file (~2.4k lines); sim is split
  across two files for historical reasons.
- Global-scope modules: load order in `index.html` matters.

## Structure council (2026-12-31, Muse subagents)

Scores: architecture 5/10, extensibility 7/10, performance 6.5/10,
maintainability 5/10, testability 5/10. Blunt summary: conceptual
decomposition is good (data-driven maps/themes, one TUNING object,
deterministic seeded sim, autoplay through the human input path),
physical decomposition is weak (global scope, cyclic dependencies,
god functions `draw`/`update`/`buildDetailLayers`, sim touching DOM).

Done in this deploy: split single file into `src/` modules +
`styles.css`; runnable gates `npm test` (syntax, script order,
version tag, map/theme validation, direction matrix 40 rows/map,
sim determinism, sim save-isolation); fixed sim writing player
records; `ADD_A_MAP.md` moved into repo.

Target structure (next refactor, gated by the tests above):
ES modules, no build step, data per city lazy-loaded, core/sim
free of DOM/audio/storage, no file >600 lines, no function >120.
Do not refactor without reproducing golden sim outputs.
