# three-perf — shared Three.js performance kit

Quality tiers, an FPS governor, budgets, instancing, pooled
particles, disposal and lifecycle guards for ganeshks.com 3D
games. TypeScript strict, no framework, `three` is a peer
dependency resolved by the consuming game.

Proof scene: https://ganeshks.com/games/perf-lab/ (unlisted).
Open it on a phone, push the stress slider, watch the governor
step tiers to hold frame rate.

## Decision record (2026-12-28)

Full research: `~/workspace/research_notes/3d-web-game-frameworks-20261229-0252/report.md`
(17 options compared). Verdict, accepted by Ganesh ("Ok - build it"):

1. **Stay on vanilla Three.js** (WebGLRenderer) for existing and
   next casual share-link games. Smallest bundle (~135–252KB gzip
   depending on basis), best AI-coding familiarity, zero migration.
2. **PlayCanvas code-only is #2** if a real engine (ECS, animation
   state graph, clustered lighting) is ever worth a ~0.5MB gzip
   floor and losing the editor advantage.
3. **Babylon.js + Havok** only for a larger game where integrated
   physics/animation/inspector beats load time. It will not be
   faster for the same scene.
4. Unity Web (~11.7MB empty) and Godot web (~6.7MB empty) are
   disqualified by download size for share links; Unreal web does
   not support iPhone Safari.
5. **No framework removes manual phone optimisation.** The
   bottlenecks are hardware: fill rate/DPR, transparency overdraw,
   shadow passes, post passes, draw calls, texture memory. This
   kit is that optimisation, packaged once instead of per game.

Budgets (research checklist §5): initial download ≤3MB target /
5MB max, JS gzip ≤600KB, draw calls ≤100, triangles ≤250k,
DPR ≤1.5 default, one 1024 shadow light, post ≤1 pass.

## API

```ts
import {
  PerfRig, applyShadowTier, evaluateBudget,
  createInstancedProps, setVisibleFraction,
  ParticlePool, disposeObject, disposeRenderer,
  prefersReducedMotion, watchVisibility, watchContextLoss,
} from "../../../shared/three-perf/src/index";
```

- `TIERS` / `settingsFor(tier)` — cinematic / balanced / fast
  settings: DPR cap (2 / 1.5 / 1), shadow map (2048 / 1024 / 512),
  transparency, post, env intensity, particle/prop density.
- `FpsGovernor` — pure logic, time injected. `sample(frameMs, now)`
  returns a tier change after sustained slow/fast windows, with
  hysteresis (1s bad to step down, 4s good to step up) and a 3s
  cooldown. One hitch never flips quality. Unit-tested.
- `PerfRig` — wires governor to a `WebGLRenderer`: caps DPR,
  toggles shadow map, calls your `onApply(settings)` for
  scene-owned toggles, `sampleFrame(now)` per frame,
  `stats()` → fps / frame ms / draw calls / triangles / DPR / tier
  from `renderer.info`, `setTier` / `setAuto` for manual override,
  `handleResize(w, h)`.
- `applyShadowTier(light, settings)` — resize a directional
  shadow map correctly (disposes the old map).
- `evaluateBudget(stats, budgets?)` — pure check against
  `DEFAULT_BUDGETS` (100 calls, 250k tris, DPR 1.5, 16.7ms).
  Use in HUDs and e2e gates.
- `createInstancedProps(geometry, material, transforms)` — one
  draw call for N props. `setVisibleFraction(mesh, f, allocated)`
  scales density per tier without reallocating.
- `ParticlePool` — one `Points` draw call, preallocated ring
  buffer, zero allocation per frame, `setAliveFraction` per tier.
- `disposeObject(root)` / `disposeRenderer(renderer, scene)` —
  GPU buffers are not freed by JS GC; dispose explicitly.
- `watchVisibility({onPause, onResume})`,
  `watchContextLoss(canvas, {onLost, onRestored})`,
  `prefersReducedMotion()` — lifecycle guards; each returns a
  cleanup function.

## Integrate into a game (VERGE / SWELL pattern)

1. Add to the game's `tsconfig.json` so the kit resolves `three`
   from the game's `node_modules`:
   `"paths": { "three": ["./node_modules/@types/three"] }`
   with `"baseUrl": "."`, and include
   `"../../shared/three-perf/src/**/*.ts"`.
2. Add to `vite.config.ts`:
   `resolve: { alias: { three: resolve(here, "node_modules/three") } }`.
3. Create the rig after the renderer, starting at `balanced`,
   auto on. In `onApply`, toggle your scene's transparent group,
   post passes, particle/prop density and env intensity;
   call `applyShadowTier(sun, settings)`.
4. Call `rig.sampleFrame(now)` after every `renderer.render()`,
   `rig.handleResize(w, h)` on resize, and pause the loop via
   `watchVisibility`. Handle `watchContextLoss` with a
   "restoring" overlay; rebuild render targets in `onRestored`.
5. Replace repeated prop meshes with `createInstancedProps`;
   replace per-frame particle objects with `ParticlePool`.
6. Gate it in e2e: balanced draw calls ≤100, DPR cap exact per
   tier, `evaluateBudget` green. See `games/perf-lab/tests/e2e.cjs`.

Worked example: `games/perf-lab/src/main.ts` + `src/scene.ts`
(~15 draw calls for the whole sky-island scene; stress 3× raises
triangles, not calls).

## Honest limits

- Headless SwiftShader fps proves nothing about a phone; it runs
  ~1fps here and the governor correctly steps to `fast`. Real
  iPhone frame rate is the test that counts.
- Antialiasing is fixed at renderer creation; tiers cannot toggle
  it without recreating the context. DPR cap is the lever instead.
- The kit does not compress textures. When a game ships real
  textures, add KTX2/Basis (÷4–8 GPU memory) per checklist §5.
