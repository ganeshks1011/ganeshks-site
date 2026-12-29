# Framework research: VERGE (2026-12-28)

Rule (root `AGENTS.md` playbook): research the ideal framework
before building, record the choice here, state the bundle cost up
front. First-load budget for a share-link phone game: under
~50KB gzip.

## What this game needs

Isometric vector ribbon (dozens of polygons, no sprites, no
tilemaps), custom trivial physics (constant velocity, 90 degree
toggle, rectangle support tests), DOM HUD and panels, procedural
WebAudio, seeded generation, instant load from a shared link on a
phone. Entity count is in the dozens. Nothing needs a scene
graph, a physics engine, or WebGL.

## Candidates compared

Bundle numbers are the measured figures researched 2026-12-28 in
`games/flipfall/plan/FRAMEWORK.md` (minified + gzip unless
stated); they were not re-measured for this file.

| Candidate | First load (gzip) | Fit for VERGE |
|---|---:|---|
| Plain Canvas 2D + TypeScript + Vite | Whole game est. 15-25KB | Vector polygons are what Canvas 2D draws natively. Full control of isometric projection, DPR and resize. Zero dependency risk, no async renderer init. We write the loop and camera, a few hundred lines. |
| PixiJS v8 | ~150KB (FLIPFALL measured) | Sprite batching, atlases and filters VERGE never uses. Right for Bloom, acceptable for FLIPFALL, 6-10x the first load here for structure we mostly write anyway. |
| Phaser 4 | ~370-400KB, no meaningful tree-shaking | Scenes, arcade/Matter physics, tilemaps, loader: none needed. Worst bundle for this genre. |
| Three.js | ~135KB minimal lit scene | Real 3D would buy true isometric depth, but the ribbon is flat-shaded polygons; Canvas fake-isometric reads the same at phone size for a tenth of the load. |
| KAPLAY | ~68-70KB | Real game structure, but still solves problems VERGE does not have, and the stable line has been quiet since June 2025. |

## Decision

**Plain Canvas 2D + TypeScript strict + Vite. No game
framework.** Extensibility comes from the module architecture,
not a library: pure logic in `systems/` (track generation,
physics, scoring; no DOM, canvas, clock or storage), a
segment-modifier registry so each surprise is one registered
module with generate/physics/render hooks, the renderer isolated
in `render/` behind a typed state snapshot so it can be swapped
later, DOM HUD in `ui/`, procedural audio, schema-validated
save. Adding a surprise is one registry entry plus its render
case; adding a mode is a generation policy, not a rewrite.

## What would change the answer

- Sprite characters, texture atlases, filters, or hundreds of
  entities: PixiJS.
- Tilemaps plus built-in physics dominating thin custom logic:
  Phaser, accepting ~400KB gzip.
- True 3D camera moves or lighting as the product: Three.js
  vanilla.
- A measured offline/PWA need: a service worker decision,
  separate from framework; the tiny bundle precaches cheaply.

## v3 update (2026-12-28, Ganesh steer)

Ganesh: "make the animation realistic. with good physics. use
some framework", after pivoting the ball to a realistic plush
Cookie riding a scooter. The v1/v2 plain-Canvas rationale is
superseded where it conflicts; candidates re-weighed for sprite
character animation + presentation physics:

| Candidate | Cost (gzip) | Verdict |
|---|---:|---|
| PixiJS v8 | ~150KB measured in FLIPFALL | Rejected: rewriting the 1,500-line Canvas isometric renderer for one sprite character buys batching/filters we do not need at 5x the current first load. |
| Phaser | ~370-400KB | Rejected: scenes/tilemaps/arcade physics unused; deterministic core must stay custom anyway. |
| GSAP core | ~27KB | Rejected: tweening/easing only; physics plugins are club-only. Springs are 40 lines of integrator we control and unit-test. |
| Rive/Spine | runtime + asset pipeline | Rejected: needs rigged vector character; our character is a photographic plush sprite, no rig exists. |
| Matter.js 0.20 | 27.7KB lazy chunk | **Chosen for the fall tumble only**: rigid body with gravity, air friction and angular velocity, seeded from heading velocity at the exit point. Lazy-loaded after first paint with a spring/gravity fallback, so first load does not pay for it. |
| Custom spring integrator | ~1KB | **Chosen for suspension/lean/squash/wheel spin** (`systems/rider.ts`, pure, unit-tested): spring-damper with overshoot, substepped at 240Hz. |

Deterministic gameplay core is untouched: tap judgement, lane,
scoring, seeds and fairness never read presentation physics.

Bundle v3: first load about 66KB gzip (HTML 2.5 + CSS 3.4 +
JS 26 + ride sprite 34.4). Lazy after idle: Matter 27.7KB +
sad/celebrate sprites 71.7KB. Sprites are generated from the
Cookie reference photo, cut out to transparent WebP 384px wide
(ride 34.4KB, sad 33.3KB, celebrate 38.4KB).

## v3 3D update (2026-12-28 17:36 PST, Ganesh steer)

Ganesh: "3d UI. with animated backgrounds". This is the
revisit trigger named above (true 3D camera/lighting as the
product), so the framework question reopens and settles:

| Candidate | Cost (gzip) | Verdict |
|---|---:|---|
| Three.js 0.180 vanilla | 141.8KB lazy chunk (tree-shaken, measured in build) | **Chosen**: true extruded ribbon geometry (clean solid corner joins), soft shadow maps, fog, animated biome backgrounds. Genre default for 3D. Lazy-loaded after first paint; Canvas renderer paints instantly and remains the WebGL-failure fallback, never blank. |
| PixiJS pseudo-3D | ~150KB | Rejected: same cost as Three, still fake geometry; corner joins and shadows stay hand-drawn illusions. |

Scene: extruded union-outline ribbon with bevel, gold tube
rails, directional shadow map (1024, pixel ratio capped 2,
1.5 on weak devices), fog depth cueing, iso-like camera with
the rider just below centre heading up. Animated backgrounds
per biome: shader sky gradient with shimmer, drifting cloud
sprites, mountain ring, floating pollen, sun glow; colours
ease per level; reduced-motion freezes background animation.
Rider is the realistic plush sprite as a billboard in the 3D
scene (a generated 3D model of Cookie was not quality-safe);
lean/suspension/squash springs and the fall tumble carry over,
fall now a 3D rigid integrator (gravity + angular velocity,
equivalent to the Matter presentation; Matter remains only in
the Canvas fallback path). HUD/cards/bubble stay DOM.

Bundle: first load unchanged about 67KB gzip (Canvas paints
first). Lazy after idle: Three.js chunk 141.8KB gzip +
sad/celebrate sprites. Mechanics, fairness, scoring, seeds
unchanged; both renderers read the same snapshot.
