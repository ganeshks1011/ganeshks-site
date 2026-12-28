# Framework research: SWELL refactor (2026-12-28)

Researched before writing game code, per Ganesh's Dec 28 rule:
"Not everything has to be PixiJS - ask the agent to do a research
for the ideal framework before building." FLIPFALL's
`games/flipfall/plan/FRAMEWORK.md` (same day) is the worked
example and its genre defaults are treated as hypotheses,
re-verified below for SWELL specifically.

## The game, in one line

One-thumb hold/release vector arcade: hold to swell and rise,
release to shrink and sink, thread seeded gates fat for points.
Canvas-drawn shapes only (orb with eyes, spiked pillars, gem
diamonds, particles, floaters), custom trivial physics (gravity
vs buoyancy, circle-to-rect clearance), procedural WebAudio,
canvas HUD/panels, seeded challenge links (`?s=&beat=`), plain
localStorage saves. Peak entity count: a handful of gates, one
orb, dozens of particles. No sprites, no tilemaps, no scenes,
no asset loading, no physics engine.

## First-load budget (stated before choosing)

Share-link phone game: **under ~50KB gzip total first load**
(root playbook). The current single file is 40,745 bytes raw,
12,429 bytes gzip, all-in. Any choice that makes first load
several times larger than today needs a capability SWELL
actually uses. None of the framework candidates offers one.

## Candidates compared (checked 2026-12-28)

| Candidate | Version | Bundle (min+gzip) | Physics/input/audio | TS | Health | Offline | Repo reuse |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Plain Canvas 2D + DOM + TypeScript (no framework) | platform | 0KB framework; whole game est. 12-20KB gzip (estimate from the 12.4KB gzip single file; typed modules minify to a similar size) | All BYO, but SWELL already has all of it working in canvas: pointer/space input, procedural synth, custom physics | Native, strict | Platform; zero dependency risk | Easiest: tiny precache if a SW ever earns its place | Original SWELL + FLIPFALL prove the pattern; module architecture carries over unchanged |
| PixiJS | 8.24.0 (2026-12-18) | Full `pixi.min.js` ~249-255KB; tree-shaken working app ~150-171KB first load (measured in this repo: FLIPFALL first load ~150KB gzip) | Renderer only; physics/audio/input BYO (ticker + events included) | First-class | Very active, v8 since Mar 2024 | BYO service worker | Bloom + FLIPFALL patterns documented; consistency is a plus, not a decision |
| Phaser | 4.3.0 "Arrakis" (2026-12-10) | Full build 401KB gzip; arcade-physics-only 369KB (Phaser's own figures); effectively no tree-shaking | All included: Arcade + Matter physics, input, audio, tilemaps, tweens, loader, scenes | Bundled definitions | Very active, 13+ years; v4 (Apr 2026) means most online examples are v3 (version drift risk) | BYO service worker | Nothing in repo uses it; new patterns to learn and maintain |
| KAPLAY | 3001.0.19 stable (Jun 2025); v4000 alpha | ~68-70KB gzip measured (188KB min) | Scenes/input/basic physics/audio included | Bundled types | Stable line quiet since Jun 2025; v4000 alpha breaks APIs; weaker long-term bet | BYO | New; jam-speed API, global-ish component model unlike repo patterns |

Sources (accessed 2026-12-28):

- PixiJS 8.24.0 and measured sizes: FLIPFALL research same day
  (`games/flipfall/plan/FRAMEWORK.md`, measured in this repo:
  FLIPFALL bundle 628KB on disk, ~150KB gzip first load), plus
  https://appscale.blog/en/blog/phaser-vs-pixijs-2d-web-game-framework-comparison-2026
  (npm pack + gzip -9: pixi.min.js 8.23.0 = 255,277 bytes gzip;
  phaser.min.js 4.2.1 = 352,455 bytes gzip) and
  https://www.indiecore.net/blog/phaser-tree-shaking-vs-pixijs-bundle-size/
  (Pixi sprite+text Vite build 166KB gzip summed chunks).
- Phaser 4.3.0, 401KB full / 369KB arcade gzip, released
  2026-12-10: https://github.com/phaserjs/phaser/ (README size
  table) and https://npm.io/package/phaser.
- KAPLAY 3001.0.19 stable, ~68KB gzip minimal build, v4000
  alpha, stable line since Jun 2025:
  https://www.claudepluginhub.com/skills/alterlab-ieu/gameforge/game-web2d-specialist
  (versions checked against npm registry 2026-11-05) and
  https://elestia.ai/opensource/2d-graphics/kaplay/.
- SWELL current size: measured in this repo 2026-12-28
  (`games/swell/index.html`, 40,745 raw / 12,429 gzip).

## Verdict

**No framework. Plain Canvas 2D + typed TypeScript modules,
Vite build.** This is a behaviour-preserving refactor of a game
that already renders exactly what it needs in Canvas 2D; the
maintainability win comes from module boundaries, types and
tests, not from a renderer. Every framework candidate busts
the 50KB budget by 1.4x (KAPLAY) to 8x (Phaser) to buy
capabilities SWELL does not use: sprite batching/atlases
(Pixi), scenes/tilemaps/physics engines (Phaser, KAPLAY).
Canvas 2D holds 60fps easily at this entity count on modern
phones, including iPhone Safari; the differentiator is
first-load download and parse, where plain canvas wins by
roughly an order of magnitude. Procedural audio and
pointer/space input stay hand-rolled, as today. Offline/PWA
is orthogonal (every candidate needs a hand-rolled service
worker; repo default is no SW without a measured need), and a
~15KB bundle is the cheapest possible precache if that changes.

Runner-up: PixiJS v8, for repo consistency with Bloom/FLIPFALL
and GPU headroom. It loses on bundle alone: ~10x the first
load for a scene graph over shapes Canvas draws natively, plus
async renderer init the current game does not have.

## What would change the answer

- Sprite characters, texture atlases, filters/shader effects,
  or hundreds of simultaneous entities become real: PixiJS,
  confined to `render/` (the pure systems/controller split
  makes that swap contained).
- Scenes + tilemaps + a real physics engine all needed at
  once, and ~370-400KB gzip acceptable: Phaser.
- A throwaway jam prototype where build speed beats bundle
  and longevity: KAPLAY stable, pinned.
- DOM-heavy screens (menus, shops, text layout) grow around
  the canvas: DOM + TS panels beside the canvas (already the
  playbook pattern), Preact only if component state multiplies.

## Quarantine plan

Canvas access is confined to `render/` (views take a
`CanvasRenderingContext2D` and a snapshot; they never mutate
game state). `systems/`, `core/`, `save/schema.ts` are pure:
no DOM, canvas, clock or storage; RNG and dt are injected.
`game/` controller owns runtime state and emits typed events;
it touches no DOM/render/audio. Save keys (`swell.*`) and the
challenge link format (`?s=&beat=`) are compatibility
contracts, preserved exactly.
