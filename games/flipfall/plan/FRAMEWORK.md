# Framework research: FLIPFALL retrospective + reusable decision matrix

Researched 2026-12-28 at Ganesh's direction: "Not everything has to be
PixiJS - ask the agent to do a research for the ideal framework before
building." This file is the worked example of the root `AGENTS.md`
playbook rule (research before building, record in `plan/FRAMEWORK.md`).
Research only: no game code was changed for this document.

Versions and sizes below were checked against the sources cited on
2026-12-28. Bundle numbers are minified + gzip unless stated. Where a
number could not be verified from a primary or measured source, it is
labelled unverified.

## 1. FLIPFALL retrospective: was PixiJS ideal?

**Verdict: acceptable, not ideal. Keep it now; choose differently next
time for this genre.** FLIPFALL is a one-tap vector-shape arcade game:
a handful of rounded rectangles, circles, particles and stars, a DOM
HUD, no sprites, no tilemaps, no physics engine (custom gravity +
circle-rect collision in pure `systems/`), procedural WebAudio. Almost
nothing PixiJS is uniquely good at (batched sprite rendering, texture
atlases, filters, scene graph at scale) is exercised. What PixiJS
actually bought: a scene graph, ticker, DPR/resize handling, glow-ish
layered graphics, and consistency with Bloom's patterns. What it cost:
bundle size and a renderer abstraction over shapes Canvas 2D draws
natively.

### Measured cost (this repo, build f20261228-1)

- `games/flipfall/bundle/`: 628KB total on disk. Main chunk
  355,717 bytes raw / 109,167 gzip. All JS chunks gzip to ~182KB
  summed; a real device lazy-loads one renderer path, so first load
  is roughly 150KB gzip of JS plus ~2-3KB gzip CSS (estimate from
  chunk sizes measured 2026-12-28; WebGL path = main + WebGLRenderer
  + RenderTargetSystem + small shared chunks).
- The game's own source is 79.7KB of TypeScript total, of which
  `src/render/` (the Pixi layer) is 19.5KB and everything else
  (logic, UI, input, audio, save, config) is 60.3KB.
- Plain Canvas 2D equivalent estimate: same non-render modules plus a
  Canvas renderer of similar size to `src/render/`, minified and
  gzipped, lands around **15-25KB gzip total** (estimate, derived
  from source size; the original single-file FLIPFALL was a 24KB HTML
  file all-in). That is roughly **6-10x smaller first load** than the
  Pixi build, with zero dependency risk and no async renderer init.
- Phaser would have been worse for this game: Phaser 4.3.0's full
  minified build is 401KB gzip (369KB arcade-physics-only) per its
  own release notes, and FLIPFALL needs none of its physics, tilemaps,
  loader, tweens or audio. It also does not tree-shake meaningfully:
  importing one math helper produced the same 344KB gzip as a full
  game in a measured Vite build (Phaser 4.2.1).
- KAPLAY (3001.0.19, ~68-70KB gzip measured) and Excalibur (0.32,
  ~122-147KB gzip, still pre-1.0) sit between: real game structure
  for less than Pixi/Phaser, but both are still frameworks solving
  problems FLIPFALL does not have, and KAPLAY's stable line has had
  no release since June 2025 (v4000 still alpha).

### Why keep PixiJS for FLIPFALL anyway

- It is shipped, reviewed (7.3/10, no P0), tested (36 unit, 21/21
  e2e) and live. Rebuilding to save ~130KB gzip on a game with no
  traffic problem yet is churn, not engineering.
- The architecture already quarantines Pixi in `render/`; pure logic
  is framework-free, so a future renderer swap is a contained change
  if first-load ever measurably hurts (e.g. link-share traffic on
  slow connections).
- If FLIPFALL grows sprite characters, particles at scale, or shader
  effects, Pixi starts earning its weight without a rewrite.

### What would change the answer

Choose plain Canvas/DOM + TS next time when ALL of these hold (they
did here): vector shapes only, entity count in the dozens, custom
trivial physics, DOM HUD, procedural audio, share-link first load
matters. Choose Pixi when sprites/atlases/filters/entity count are
real. Choose Phaser when scenes + arcade/Matter physics + tilemaps +
loader are all needed at once and 370-400KB gzip is acceptable.

## 2. Decision matrix by genre (ganeshks projects)

| Genre | Default | Runner-up | Switch when | Key trade-off |
|---|---|---|---|---|
| Sprite-heavy 2D sim (Bloom-like) | PixiJS v8 + Vite + TS, DOM HUD | Phaser 4 | Tilemaps + built-in physics dominate and custom scene logic is thin | Pixi: best sprite batching/atlases, you build game structure. Phaser: structure included, ~400KB gzip, less renderer control |
| Vector arcade (FLIPFALL/SWELL-like) | Plain Canvas 2D/DOM + typed TS modules, Vite | PixiJS v8 | Sprites, filters, hundreds of entities, or shared renderer with a sibling game | Canvas: ~15-25KB gzip, full control, you write loop/resize/DPR. Pixi: ~150KB gzip first load for structure you mostly already wrote |
| Physics / platformer | Phaser 4 (Arcade or Matter built in) | Pixi/Canvas + Matter.js (~25KB gzip, stagnant since 2024) or Planck.js (~55KB gzip) | Deterministic/high-body-count sim: Rapier WASM (~1MB wasm raw; heavy, async init) | Phaser buys scenes/input/physics/tilemaps in one 370-400KB gzip package; BYO physics is lighter but you wire sync/debug yourself |
| 3D (Friends Versus Monsters-like) | Three.js vanilla + TS (WebGL renderer) | React Three Fiber if the surrounding app is already React; Babylon.js if editor/full-engine features are the product | Declarative scene composition inside a React app (R3F); physics/GUI/editor built in (Babylon, ~455KB gzip tree-shaken minimal scene, unverified for our use) | Three minimal scene ~135KB gzip; R3F+React+react-dom ~320KB gzip for the same scene (measured Nov 2026). Vanilla wins for games/tight loops |
| Word / puzzle / DOM-heavy | DOM + TS, no canvas framework; Canvas only for particles/celebration | Preact 11 (~5KB gzip) when component state gets complex | Grid/board animation becomes the game (then Canvas/Pixi for that surface only) | DOM gives accessibility, text layout, SEO-ish share pages for free; a game framework here is pure cost |
| Decision / tool apps (SpinShift-like) | DOM + TS; Preact 11 if stateful components multiply | Lit 3 (~5KB min+gzip, web components) | Needs React ecosystem components: React, accepting the size | Preact 11.3.0 is 4.93KiB min+gzip (Bundlephobia) with a React-like API; vanilla TS is 0KB and often enough |
| Idle / clicker | DOM + TS (+ Preact if panels multiply); Canvas/Pixi only for a lively scene layer | PixiJS if the scene becomes sprite-heavy | Offline progress + PWA install become core (service worker decision, separate from framework) | These games are numbers, timers and panels: DOM-shaped. Framework weight should go to save/migration rigour, not rendering |

Cross-cutting defaults regardless of winner (root playbook):
TypeScript strict, DOM HUD/panels where UI is DOM-shaped, procedural
WebAudio by default, framework imports confined to `render/` behind
one entry module, pure logic framework-free and unit-tested, save
keys treated as a compatibility contract.

## 3. Candidate comparison (checked 2026-12-28)

| Candidate | Current version | Bundle (min+gzip) | Physics/input/audio | TypeScript | Health | PWA/offline | Repo reuse cost |
|---|---|---|---|---|---|---|---|
| PixiJS | 8.24.0 (2026-12-18) | Full `pixi.min.js` ~249-255KB; tree-shaken sprite+text app ~166KB summed chunks, one renderer actually loads; FLIPFALL first load ~150KB | None built in (renderer only); events/ticker included; audio/physics BYO | First-class, bundled types | Very active; v8 line since Mar 2024, frequent releases, ~49k GitHub stars | BYO service worker; assets via Assets API | Already in Bloom + FLIPFALL; patterns documented |
| Phaser | 4.3.0 "Arrakis" (2026-12-10) | Full 401KB; arcade-only 369KB; effectively no tree-shaking (344KB for one helper, 4.2.1 measured) | All included: Arcade + Matter physics, input, audio, tilemaps, tweens, loader, scenes | Bundled definitions generated from JSDoc | Very active; v4 Apr 2026, 13+ years, large community; v3 tutorials still dominate search results (version drift risk) | BYO service worker | New patterns; nothing in repo uses it yet |
| Three.js | r188 / 0.188.0 (2026-12-21); r187 widely verified | Minimal lit scene ~135-136KB (WebGL); WebGPURenderer path ~230KB; whole-package Bundlephobia ~181-186KB | Renderer/scene graph only; physics/audio/input BYO (Rapier commonly paired) | Bundled types; monthly releases can break APIs (no semver) | Extremely active, huge community/downloads | BYO service worker | Friends Versus Monsters chapter 3 already uses Three/R3F |
| React Three Fiber | 9.8.2 (Nov 2026, with React 19.3.1) | Minimal scene ~320KB incl. React+react-dom vs ~135KB vanilla (measured) | Same as Three, declarative | First-class | Active; drei ecosystem large | BYO | Only pays off inside an already-React app; none here |
| Plain Canvas/DOM + TS | n/a (platform) | 0KB framework; FLIPFALL-equivalent whole game est. 15-25KB | All BYO, but for arcade scope that is a few hundred lines | Native | Platform; zero dependency risk | Easiest offline story (tiny precache) | SWELL + original FLIPFALL prove the pattern; module architecture carries over unchanged |
| Preact | 11.3.0 (2026-12-05) | 4.93KiB (Bundlephobia); core+hooks+JSX ~7KB measured | UI only | Bundled types, TS 5.1+ | Active; v11 stable Sep 2026; large downloads | BYO | New, but tiny; React-like API agents know well |
| Lit | 3.3.3 | ~5KB min+gzip (project claim) | UI web components only | First-class | Active, Google-backed | BYO | New; web-component model differs from repo DOM patterns |
| KAPLAY | 3001.0.19 stable (Jun 2025); v4000 alpha | ~68-70KB measured | Scenes/input/basic physics/audio included | Bundled types | Stable line quiet since Jun 2025; v4000 alpha breaking changes | BYO | New; jam/prototype speed, weaker long-term bet |
| Excalibur | 0.32.0 (pre-1.0) | ~122-147KB measured (varies by build) | Scenes/actors/collision/loader included | TS-first | Active but pre-1.0; breaking changes between minors | BYO | New; ECS style unlike repo patterns |

Mobile performance notes: for dozens of vector shapes, Canvas 2D and
Pixi both hold 60fps on modern phones; the differentiator is
first-load parse/download, where plain Canvas wins by ~6-10x.
Pixi/Phaser earn their weight at sprite counts and effects where GPU
batching matters. Three.js WebGL is the safe mobile default; the
WebGPU renderer adds ~94KB gzip (r188 measured) for gains most
ganeshks games will not feel. Phaser 4 has no WebGPU renderer
(WebGL + Canvas). PWA/offline is orthogonal: every candidate needs a
hand-rolled service worker, and smaller bundles precache cheaper;
repo default remains no SW without a measured offline need.

### Sources (accessed 2026-12-28)

- PixiJS versions (8.24.0 latest): https://pixijs.com/versions
- Phaser vs PixiJS measured bundles (phaser 4.2.1 / pixi 8.23.0,
  npm pack + gzip -9): https://appscale.blog/en/blog/phaser-vs-pixijs-2d-web-game-framework-comparison-2026
- Phaser tree-shaking measurement (344KB one helper; Pixi sprite+text
  166KB): https://www.indiecore.net/blog/phaser-tree-shaking-vs-pixijs-bundle-size/
- Phaser 4.3.0 size (401KB full / 369KB arcade, from release data):
  https://npm.io/package/phaser and
  https://venogame.com/en/phaser-4-3-arrakis-whats-new-upgrade-guide/
- Three.js r187/r188 sizes and R3F comparison (135KB vs 320KB
  minimal scene): https://appscale.blog/en/blog/react-three-fiber-vs-threejs-declarative-vs-imperative-3d-2026
  and https://prismetic-group.medium.com/three-js-webgl-or-webgpu-and-what-each-one-costs-c4368b6d1738
- Babylon minimal scene ~455KB: https://appscale.blog/en/blog/babylonjs-vs-threejs-3d-web-engine-comparison-2026
- Preact 11.3.0, 4.93KiB min+gzip: https://JavaScriptlibraries.com/package/preact/v/11.3.0
- KAPLAY/Excalibur versions and measured bundles:
  https://github.com/torbenkoehn/loop-engineer-game/blob/HEAD/docs/research/game/tech-stack.md
  and https://skillmd.com/skills/alterlab-ieu/game-web2d-specialist
- Matter/Planck/Rapier sizes and maintenance:
  https://github.com/Lets-Parley/Parley/issues/1501
- FLIPFALL bundle and source sizes: measured in this repo
  (`games/flipfall/bundle/`, `games/flipfall/src/`), 2026-12-28.

## 4. Pre-build framework research checklist

Run before writing game code; record answers in the project's
`plan/FRAMEWORK.md` (this file is the template):

1. **Genre in one line.** Sprites or vector or DOM or 3D? Entity
   count at peak? Tilemaps? Text/layout heavy?
2. **Systems needed.** Physics (none/custom/arcade/rigid-body/
   deterministic)? Input (tap/keys/gamepad/gestures)? Audio
   (procedural/files)? Scenes/loader/tweens, or trivial?
3. **First-load budget.** Who opens this and from where (share link
   on a phone = strict budget)? State the gzip ceiling up front.
4. **Candidates (at least 3, including "no framework").** For each:
   current version + release date, measured min+gzip bundle (build a
   minimal scene or cite a measured source; never quote memory),
   what is included vs BYO, TS support, maintenance health (last
   release, cadence), PWA/offline story, reuse of repo patterns.
5. **Mobile check.** Renderer path on iPhone Safari (WebGL/WebGPU/
   Canvas), DPR/resize behaviour, parse cost of the bundle.
6. **Verdict + flip conditions.** Winner, why it fits THIS genre,
   runner-up, and the concrete change that would make the runner-up
   win. State the bundle cost of the choice in the first report to
   Ganesh.
7. **Quarantine plan.** Framework imports confined to `render/`
   behind one entry; pure logic framework-free; save keys as a
   compatibility contract. If the choice ages badly, the swap is
   contained.
8. **Re-verify at build time.** Versions and sizes move monthly
   (Phaser 4.2.1 -> 4.3.0 grew ~57KB gzip in one release). The
   numbers in the plan are dated; re-check before committing to a
   major version.
