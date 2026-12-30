# Round 12 proof — one Cookie, black fur, scooter smaller

Build: v20261230-42 (was v20261229-41). Builder only, no self-score.

## User P0s addressed
- Ganesh 2026-12-30 07:14 PST iPhone: "It looks like there are 2 cookies"
  + "make the scooter smaller than cookie". Higher-fidelity bear+scooter
  path chosen 07:13 PST.

## What changed (games/verge/src/render/hero3d.ts only + build tag)
- Deleted ALL procedural bear overlays: torso/pelvis/haunch/cheek/ear-cup
  sculpt, arm/leg limbs, hand/foot paws, finger wraps, claws, toe lines,
  crease wedges. The TRELLIS GLB is now the single Cookie silhouette.
- Cookie identity shader regrade: every non-tan, non-paint fragment above
  the seat maps to neutral near-black (baked luminance kept as pile
  shading); tan survives only where the baked texture is warm
  (muzzle/belly/paws/inner ears), saturated golden. Warm-brown guard-hair
  tips, fuzz halo, sheen and fur-shell colours neutralised to cool grey.
  Red knit scarf kept, resized for the grown neck.
- Bear-up / scooter-down on the one combined mesh: vertex deform,
  above-seat xz x1.16 / y x1.10, below-seat xz x0.80 / y x0.90
  (smoothstep across the seat line; fur shell deforms identically).
  Procedural scooter hardware (chrome mirrors/handlebar/forks, glossy
  teal cowls/fender, stitched seat, treaded tyres/hubs/spokes,
  floorboard, exhaust, tail light) moved into a subgroup scaled
  0.84/0.90/0.84 about ground origin. Cookie dominant, scooter
  clearly smaller in both headings (see closeups).
- Motion/camera/anchor/flush road/dynamic shadow untouched.
  Hero anchor from debugCamera: x 50.0%, y 63.9% (unchanged).
- og.jpg + assets/thumbs/gen2-verge.webp recropped from this build.

## HF regeneration blocker (exact)
`GET https://microsoft-trellis.hf.space/gradio_api/info` -> HTTP 503
"Your space is in error, check its status on hf.co" (2026-12-30).
No regeneration claimed; local shader/geometry route used instead.
Hero GLB unchanged: 415,816 bytes (< 600KB budget).

## Perf (balanced tier pinned, headless SwiftShader)
- Heading A: drawCalls 42, triangles 77,446, pixelRatio 1.5.
- Heading B: drawCalls 44, triangles 78,466, pixelRatio 1.5.
- Desktop: drawCalls 39. All <= 60 budget. fps not meaningful headless.

## Gates
- typecheck: pass. unit: 72 pass / 0 fail. build: pass.
  build --check: "build output up to date (v20261230-42)".
- e2e: FAILS at page.tap('#stage') 30s timeout after 6 PASS lines,
  twice. Verified pre-existing: same stall on unmodified HEAD (v41)
  in a clean worktree. Headless tap-stability flake, not an r12
  regression; still needs a green e2e run / real iPhone check.

## Evidence
- mobile-heading-a.png / mobile-heading-b.png: ?auto=1 ride, both
  headings (B via dev corner placement), 390x844 @2x, balanced.
- hero-closeup.png (heading A) / hero-closeup-b.png (heading B):
  one black bear, red scarf, scooter smaller than Cookie.
- desktop.png: 1280x800 autoplay, readable.
- game-over.png: falling/game-over card. Honest limitation: headless
  screenshot latency exceeds the fall, so the hero is already below
  frame; one-bear proof rests on the two heading closeups. Ganesh's
  iPhone game-over frame still needs his recheck.
