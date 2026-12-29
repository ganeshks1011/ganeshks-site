# VERGE third-party assets (CC0 only)

Rule: CC0 / public domain only. No attribution-required, no
NC/SA, no ripped game assets. Verified 2026-12-29.

## Sourced and evaluated in v13

| Asset | Source | License | Original | Optimized |
|---|---|---|---|---|
| Rock Face 01 (cliff mesh) | https://polyhaven.com/a/rock_face_01 | CC0 1.0 (Poly Haven: https://polyhaven.com/license) | 3.05 MB glTF 1K | `src/assets/cc0-cliff1.glb` 137,732 B |
| Rock Face 02 (cliff mesh) | https://polyhaven.com/a/rock_face_02 | CC0 1.0 | 3.53 MB glTF 1K | `src/assets/cc0-cliff2.glb` 158,944 B |
| Pine Sapling Small | https://polyhaven.com/a/pine_sapling_small | CC0 1.0 | 21.89 MB glTF 1K | `src/assets/cc0-pine.glb` 137,344 B |
| Rocks025 (slab PBR color+normal) | https://ambientcg.com/view?id=Rocks025 | CC0 1.0 (ambientCG license) | 8.7 MB 1K JPG zip | `cc0-rock-color.webp` 16,876 B + `cc0-rock-normal.webp` 13,192 B (256px) |

Council round 1 rejected the cliff/pine meshes in-game
(5.9/6.0/6.2 vs v12 6.5: ghost cliffs, green cap disc,
bonsai saplings). Meshes and GLTFLoader were removed before
ship; only the ambientCG slab PBR textures ship in v13
(+30,068 B). Optimized GLBs totalled 434,020 B and are
recorded above for a future composition-first retry.

Optimization: `@gltf-transform/cli optimize` with quantize
(no meshopt decoder needed), webp textures (cliffs 320/256px,
pine 128px), simplify ratio 0.2 cliffs / 0.006 pine with
error bounds recorded in REVIEW.md v13. Downloaded files were
inspected sandboxed (`run-sandboxed`) before integration.

## Searched, not used

- Poly Haven coastal_cliff_02/04: CC0 but 29/46 MB geometry;
  decimation to budget would destroy the scan detail that is
  the point. Rock faces are the same collection at 1/10 size.
- Poly Haven pine_tree_01 / fir_tree_01: CC0, 958/487 MB.
  Pine sapling is the usable member of the pine_forest set.
- Quaternius Stylized Nature MegaKit: CC0, glTF, but stylized
  low-poly; council already rejected that read in v12.
- Kenney / OpenGameArt / Mint.gg: no realistic cliff+pine set
  beating the Poly Haven scans at this budget; Mint precedent
  was a single hero creature, not environment kit.

## Hero 3D model search (2026-12-29, Ganesh steer)

| Asset | Source | License | Original | Optimized |
|---|---|---|---|---|
| Teddy Bear (seated plush) | https://mint.gg/free-3d-models/brown-teddy-bear | CC0 1.0, commercial, no attribution | 2,338,044 B, 18,436 tris | `src/assets/hero-teddy.glb` 116,252 B |
| Realistic Scooter | https://mint.gg/free-3d-models/modern-commuter-scooter | CC0 1.0, commercial, no attribution | 1,873,920 B, 18,280 tris | `src/assets/hero-scooter.glb` 165,320 B |

Optimization: gltf-transform quantize + webp 384px +
simplify 0.12 error 0.015; total hero 281,572 B. Recolored at load to
Cookie black/tan + teal scooter, scarf ribbon, tail light,
true yaw/lean transforms. Council autoplay A/B both
headings: model 3.0/4.0/3.5 vs sprite 6.5/7.5/6.5, round 2
after fixes model 4.0 vs sprite 7.2. Unanimous KEEP SPRITE:
bear featureless black mass, arms off bars, scooter pale
glassy, scarf ribbon. Model not shipped then; evidence
~/workspace/verge-review/v28/. Ganesh then said "Teddy and
Vespa is ok" (2026-12-29), superseding council: shipped
v28 with luminance-split recolor, arms-to-grips, scarf,
rim light, clearcoat teal, tail light.
Other candidates rejected: Sketchfab Vespa CC-BY (2.2M
tris / attribution + NoAI note), Meshopia Vespa CC0 138MB
850k tris, Kenney bear 134 tris low-poly, Quaternius
stylized + license ambiguity, Poly Haven no bear/scooter.
Next lever: custom textured/rigged hero or Mint generation
from Cookie reference (paid credits, Ganesh call).
