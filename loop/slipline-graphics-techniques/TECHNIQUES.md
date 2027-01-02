# 12 graphics techniques — disposition (round 02, P1 fixes)

Status key: applied = implemented as named; adapted = 2D-canvas
stand-in for the 3D technique; rejected = deliberately not done.
Perf cost is headless software-raster evidence (see GOAL.md);
counts are per frame at 390px Seattle chase, rain on.
Round-02 evidence (EXIT/motion/roughness/reflection frames,
fixed-scene perf probe): `round-02/evidence/README.md`.

| # | Technique | Status | Where | Visible effect | Perf cost |
|---|---|---|---|---|---|
| 1 | Soft shadows | adapted (existing + strengthened) | `carShadowSprite` penumbra sprite (07-render, pre-existing); kerb contact shadow in `gfxGroundPass` (07b) | Car cast/contact shadow with dissolving edge; soft dark fringe where asphalt meets kerb grounds the street canyon | 2 batched strokes over ~55 visible edges; no shadowBlur added |
| 2 | Procedural noise | applied (existing + grain) | `noiseTile` value-noise (07-render, pre-existing); film-grain speckle baked into grade overlay (07b) | Mottled ground/roofs/water; fine grain over the frame | Tiles baked once (0.25MB each, capped); grain rides the grade overlay, no extra fill |
| 3 | Normal maps (fake lighting) | adapted | Facade bevel gradients (pre-existing); `gfxCarFinish` flank shading gradient keyed to heading vs world-NW light (07b) | Car flanks brighten/shade as the car turns through the light; buildings keep bevel light | 1 clipped gradient fill per car (~12/frame) |
| 4 | Roughness (material spec variation) | adapted | `gfxGlossFor` per-model gloss (supercar .98 → bus .42) driving specular band width/strength (07b); wet-road sheen (07a, pre-existing) | Sports/police paint throws a tight bright spec; vans/buses a broad dim sheen | Same fills as clear coat; table lookup |
| 5 | High-poly mesh (detailed silhouettes) | adapted | MODEL_REGISTRY + OSM footprints (pre-existing); panel shut lines, bonnet creases, boot lip, mirror bumps in `gfxCarFinish` (07b) | Cars gain panel/mirror silhouette detail at gameplay size; roof plaque kept clean | ~4 batched strokes per car, gated L>38px |
| 6 | Ambient occlusion | adapted | Car contact AO (pre-existing sprite layer); kerb AO two-pass penumbra strokes in `gfxGroundPass` (07b); building-base shading in baked detail layer | Contact darkening at kerbs/wheels/building bases; streets read as a canyon, not flat paint | Shared strokes with #1 |
| 7 | Clear coat (car paint) | adapted | `gfxCarFinish` specular band + hot streak on decks/flanks, offset to light flank (07b) | Glossy highlight band along the body, strongest on taxi/police/sports paint | 2-3 clipped rect fills per car |
| 8 | Planar reflection (wet road/puddles) | adapted (existing + body) | Puddles/streaks/sheen (07a-rain, pre-existing); tinted car-silhouette reflection smeared on road plane in `gfxGroundPass` (07b) | Wet road reflects the car body itself (warm taxi, cool police), under buildings/cones | 1 drawImage per hero car (2/frame), tint sprites cached (cap 24); round 02: alpha .36/.30, trailed behind car, isolated on/off crop |
| 9 | Volumetric fog | adapted | `gfxWorldPass` world-anchored fog banks (110m cells, hashed, drifting) + distance haze (07b) | Soft fog banks drift over rooftops, thicker in rain/night, near-invisible dry (round 02: dry alpha a third, rain -40%); cone edge/EXIT/cars drawn after stay crisp | ≤6 drawImages of one baked 256px sprite + haze gradient in rain/night only; still under reduced motion |
| 10 | Motion blur | adapted (full-screen rejected) | Peripheral speed streaks in `gfxPostPass` (07b), extending existing streaks; feedback-buffer blur rejected: would smear cones/EXIT/HUD | Edge-of-screen streaks scale with speed; centre (player/cone/EXIT) untouched | ≤26 batched lines, speed>15 only; off under reduced motion |
| 11 | Emissive bloom | adapted | `gfxWorldPass` additive baked radial halos at headlights, sirens, EXIT (07b) | Warm headlight glow, red/blue siren halo, green/red exit glow under the signal graphics | 2-3 drawImages of cached 128px sprites, `lighter` |
| 12 | ACES tone mapping (colour grade) | adapted | `gfxGradeOverlay` cached third-res split-tone alpha tint (warm top, deep blue/black bottom) + grain, one source-over composite in `gfxPostPass` (07b); round 02 replaced soft-light, which lifted blacks and cost 6.4ms/draw | Filmic warm-top/cool-bottom grade, black point deepened not lifted; DOM HUD untouched | 1 scaled drawImage/frame, source-over fast path (post pass 1.85ms/draw in probe); overlay rebuilt on resize only |

Rejected outright: true normal/roughness texture maps, planar
reflection render targets, volumetric raymarching, feedback-buffer
motion blur, HDR/ACES shader pipeline — all need WebGL; the game is
2D canvas by design (bundle/perf). The adaptations above are the
canvas equivalents, each capped and cached.
