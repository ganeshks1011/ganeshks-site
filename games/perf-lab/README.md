# PERF LAB

Unlisted proof scene for `shared/three-perf` (noindex, not linked
from home/games pages). Sky-island zigzag road with the load
profile of VERGE: instanced islands/trees/clouds/gems, transparent
clouds + waterfalls, shadows, PMREM env reflections, pooled
particles.

Open https://ganeshks.com/games/perf-lab/ on a phone: HUD shows
fps / ms / draw calls / triangles / DPR / tier. AUTO lets the FPS
governor step cinematic → balanced → fast; C/B/F pin a tier; the
slider multiplies prop counts (stress) — draw calls stay flat
because everything repeatable is instanced.

Build: `npm run build` (Vite → `index.html` + `bundle/`, committed
for GitHub Pages). Gates: `npm test` (typecheck, kit unit tests,
build, build check, e2e at 390×844). Screenshots:
`node tests/screenshots.cjs <outDir>`.

Headless fps is SwiftShader software rendering (~1fps) and proves
nothing about a phone; the governor stepping to FAST headlessly is
the mechanism working. Real iPhone fps is the owed check.
