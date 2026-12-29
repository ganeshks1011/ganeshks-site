# VERGE plan to 9+ per aspect (2026-12-29)

Ganesh: "run an llm council loop to get 9+ for all aspects";
"If you can't reach 9 with current assets come up with plan to
change assets / approach". No money spent without his approval.

## Baseline council v30 (independent judges, autoplay frames)

| Aspect | v30 | Ceiling current assets | Gap driver |
|---|---:|---:|---|
| UI/visual | 6.4 | ~7.5 | flat hero on photo water, far braid |
| Gameplay/feel | 6.7 | ~7.8 | known mechanic, mastery invisible |
| Physics/motion | 7.3 | ~8.0 | static GLB, no articulation |
| Hero realism | 4.7 | ~5.5 | unrigged CC0 teddy, cape body |
| Palette | 6.8 | ~8.0 | ocean/road coherence |
| Performance | 7.0 | ~8.5 | no device fps proof |
| Virality/share | 4.0 | ~7.5 | broken OG, text-only share |
| Mobile UX | 7.5 | ~8.5 | HUD hierarchy, safe areas |

v31 shipped fixes: Best 0 hidden, nearer fog, stronger
contact shadow, recomposed OG card, share image card with
stakes text. Rescore in LOOP-LOG.

## Options ranked

### 1. Custom Cookie image-to-3D (Mint or similar) — recommended
Generate rigged/textured Cookie-on-Vespa from the approved
reference render (black fur, tan muzzle/belly/paws/inner ears,
teal Vespa, scarf) as ONE hero asset with separable wheels.
- Cost: paid credits, estimate $10-50 for several generations
  (verify current Mint pricing before spending; NOT approved).
- Time: half day generation + integration + council rounds.
- Expected: hero 4.7 -> 7.5-8.5, physics 7.3 -> 8.5 (wheel
  spin, handlebar steer), UI +0.5, virality +1 (face/identity).
- Risks: generation quality variance, rig quality, licence
  terms of generated output, file size. Mitigate: generate
  3-4 candidates, council A/B before integrating, keep GLB
  under 500KB optimized, sprite fallback stays.

### 2. Commissioned model (Fiverr/Blender artist)
- Cost: $150-600 typical for rigged low-poly character+vehicle.
- Time: 3-10 days with revisions.
- Expected: hero -> 8.5-9 if brief is exact (rear three-quarter
  readability, tan accents from behind, scarf cloth, separable
  wheels/bars, <30k tris, PBR webp textures).
- Risks: cost, style mismatch, licence/ownership contract,
  iteration latency. Best quality ceiling, slowest.

### 3. Multi-pose sprite return (photoreal renders)
Return to generated sprite set (rear-left/right, lean, skid,
fall, sad, celebrate) at retina resolution, cross-faded.
Council scored sprite realism 7.2 vs GLB 4.0 earlier.
- Cost: $0 (existing image generation), half day.
- Expected: hero 4.7 -> 7.0, UI +0.5. Physics capped ~7.5
  (no true yaw/wheel spin), Ganesh chose 3D teddy ("ok",
  larger) so this reverses his steer; only with his word.
- Risks: mirror pop, pose discontinuity (seen v24).

### 4. Environment rebuild (enclosed world)
Layered 3D cliffs/pines/waterfalls with PBR, or generated
parallax plates matched to anchored camera. Prior attempts
(procedural sculpted, CC0 scanned meshes, backdrop plates)
all regressed council scores vs decluttered ocean.
- Cost: $0-30 assets, 1-2 days.
- Expected: UI 6.4 -> 7.5 at best; clutter risk Ganesh
  already rejected once. Not recommended before hero fix.

### 5. Engine/render approach change
Stay vanilla Three.js (framework research verdict). Gains are
in assets and proof, not engine: KTX2 textures, instancing
already done, draw calls ~54 balanced. PlayCanvas/Babylon
would not raise any aspect score by themselves.
- Performance to 9 needs real iPhone fps capture (60fps
  sustained, governor tier log), not a rewrite.

## Per-aspect unlock to 9

- UI/visual 9: custom hero (1 or 2) + palette coherence pass
  + far-road treatment. Ceiling ~7.5 without hero change.
- Gameplay 9: mastery made visible (perfect streak meter,
  near-miss feedback), daily ritual, difficulty curve proven
  by human playtests. Mechanic novelty caps ~8.5.
- Physics 9: rigged hero with wheel spin, counter-steer,
  suspension, scarf cloth sim; device frame recording proof.
- Hero 9: commissioned model (2) only; generated (1) ~8.5.
- Palette 9: art-directed grade + theme bands tested
  colour-blind + device OLED check. Reachable ~8.5 free.
- Performance 9: iPhone 60fps proof + bundle <1MB first load
  (lazy hero/sprites), governor log. Reachable with proof.
- Virality 9: daily ritual artifact + Cookie face as brand +
  share image (v31) + streaks. Concept novelty caps ~7.5-8.
- Mobile UX 9: safe-area/HUD polish + haptics + reduced
  motion audit + real-device pass. Reachable ~8.5-9 free.

## Decision options for Ganesh

A. Approve Mint generation credits (est. $10-50): hero jump.
B. Commission model ($150-600): highest ceiling, slowest.
C. Free path: palette/UX/perf proof/share ritual, accept
   hero ~5.5 and overall ~7.5 ceiling.
D. Sprite return (free, reverses 3D steer): hero ~7.0.
