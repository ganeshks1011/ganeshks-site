# Goal: Seattle 2.5D extruded buildings break the 8.3 flat top-down ceiling toward 9+/10

Ganesh approved the 2.5D extrusion lever (round-04 Seattle realism
review: CEILING 8.3/10, flat top-down procedural canvas; lever to 9 is
2.5D extrusion or baked aerial texture). Baseline live s20261231-16.

Criteria: realism (extruded massing, facade light/shadow, window rows,
roof parapet/inset, height shadows), identity (recognisable Seattle
3s, Needle/Wheel height), readability (cones/EXIT/car/police glanceable
390px, road corridor never covered), intro (5s whole-city dive to car,
no skip, smooth).

Constraints: render-only (sim/graph/tuning untouched); heading-up car
facing forward with buildings leaning one consistent screen direction;
depth sort so signals stay readable; road-corridor clip preserved;
phone fps (pre-baked layers/sprites, measured draw ms); generic
extrusion for other cities where safe, Seattle priority. Loop first,
deploy after (no commit/deploy until the loop verdict).

| Round | Score | P0/P1 | Summary | Commit |
|---|---|---|---|---|
| 01 | 8.0 | - | screen-space oblique extrusion: OSM levels + deterministic fallback heights, facade quads (S/E warm, N/W shadow) with window rows, shifted baked roof sprites + parapet/inset, height drop shadows, corridor clip, depth sort, Needle/Wheel height | - |
| 02 | 8.4 | P0 roofs/walls | exaggerated facade px (low 13 / tower 37-62), opaque vector roofs (sprites deleted), sliver gate/suppress, silhouette grounding, rotated ground fabric, composite cache + grid cull (A/B ~parity vs +75% R1), cone-edge corridor clip, window grid, earlier intro lean; roofs empty slabs, shadow facades black voids | - |
| 03 | 8.6 | P0 roofs/walls | s20261231-19: intro ghost gone, police NaN-heading fixed, cone in corridor, Wheel seated; blank slab roofs + navy/checkerboard walls still dominate | - |
| 04 | 8.8 | P0 intro/Tokyo/Needle | s20261231-20: fabric roofs (seams/mottling/parapet/clutter), facades read as height, Pike legible, Wheel in frame; intro LOD pop, Tokyo toppling, Needle unrecognisable | - |
| 05 | 8.9 | P1 dense cities/markers | s20261231-21: intro LOD pop gone, shadow facades read, Needle legible; NYC/Tokyo ground voids, edge-marker clipping, bottom-pill yield | - |
| 06 | 9.0 | P1 tiling/intro/markers | s20261231-22: voids filled, clipping + pill fixed; ground patchwork tiling, intro-4.5s flat slabs, marker contrast | - |
| 07 | 9.2 | none (P2 only) | s20261231-23 PASS visual: generic ground tiling fixed, intro landing slabs fixed, marker contrast fixed, turning seq proof; P2 planter regularity + flattest roofs; device fps still unproven | this deploy |
