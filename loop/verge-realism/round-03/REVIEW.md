# VERGE realism — round 03 independent review (evidence only)

Evidence reviewed: `evidence/mobile-heading-a.png`, `evidence/mobile-heading-b.png`
(780×1688), `evidence/desktop.png` (2880×1800), `evidence/hero-closeup.png`
(390×558). No code reviewed, no live playthrough. Motion, lean/skid, falling,
and game-over states cannot be judged from this evidence.

## Score

**6.7/10 overall** (prior rounds: 6.1 → 6.6 → 6.7). The +0.1 is texture
presence, not integration. This is plateauing: every named material is now
*present*, but the hero still reads as a textured cutout pasted onto a 3D
road, not as an object lit by the same scene.

| Criterion | Score | Evidence |
|---|---|---|
| Plush fur | 6.0 | Grain/noise on head and back, but no fur strands, clumps, or rim light; ears are solid black blobs with no tan inner ear; head, torso, arm, and leg merge into one black silhouette. |
| Glossy teal scooter, chrome, seat, tyre, tail | 6.5 | Teal gloss highlights and an orange tail light read at mobile size. Chrome is one thin handlebar glint; seat is a small grey shape half-hidden behind the bear; tyres are featureless black (no tread, rim, hub, spokes); no exhaust, plate, fork, or front fender. |
| Asphalt aggregate, dashes, edge, slab | 7.0 | Foreground mottling/cracks help. Mid/far aggregate degenerates into a uniform grid of dark pockmarks; surface is too blue and too smooth; slab side reads as wood bark, not rock/concrete. |
| Flush edge, fall readable, road not blocked | 8.0 | Best part. Thin flush edge line, thick slab, sheer drop to ocean, clear road ahead in both headings. Nothing blocks the lane; gold diamonds float above the surface and do not occlude the path. |
| Both headings | 7.5 | Bear faces away/up-road in both; turn direction and corner proximity are readable, including heading B near the corner. No front/sad pose. |
| Desktop | 5.5 | Pillarboxed mobile column (~47% of width) with visible vertical seams where the side ocean panels meet the play column; side water is at a different scale. Readable, not intentional. |
| Hero/scene integration (light, shadow) | 5.5 | Only a soft diffuse ellipse under the scooter; no directional contact shadow under either tyre, no shadow cast on the asphalt, no light direction shared with the road/ocean. The hero floats slightly. |

## What is missing / wrong in the evidence

- **Fur is noise, not plush.** At closeup the coat is uniform speckle. No
  longer guard hairs at the silhouette edge, no seam/pile direction, no
  tan muzzle/belly/paw separation except one tan paw oval that floats over
  the teal bodywork. The white dashed stitch line down the back reads like
  a road marking printed on the bear.
- **Scooter side panel pattern.** The black panel carries topographic /
  circuit-like squiggle lines. That is neither chrome, engine, nor bodywork
  and is the single most "generated texture" tell in the closeup.
- **Scooter anatomy is muddy.** Rear rack/seat shape looks detached behind
  the bear; mirror is a black lollipop on a hairline stalk; front wheel is
  mostly a black sliver; tail light is a flat orange sticker with no bezel,
  lens, or glow.
- **Dash paint is inconsistent.** Behind the scooter the centre line is a
  dark groove with grey dashes; ahead of the corner the dashes are bright
  white with no groove. The paint system changes at the junction.
- **Edge trim is arcade gold.** A perfect metallic-gold pinstripe around
  every slab edge reads as a picture frame, not worn road paint. Slab
  corners are razor sharp with stretched bark texture.
- **Desktop seams.** Two hard vertical lines flank the play column and the
  ocean texture scale jumps across them.
- **Missing evidence:** falling/off-edge state, lean into a turn, skid,
  any heading other than rear three-quarter, full-resolution road closeup
  (the hero closeup is a soft 390px crop), and motion. Realism in motion
  is unproven.

## P0 — blocks shipping

- None for playability/readability: road is unblocked, edge and fall are
  readable in both headings, hero facing is correct. This does **not**
  meet a 9/10 realism bar; see P1.

## P1 — fix before calling realism done

1. **Ground the hero.** Add a directional contact shadow anchored under
   both tyres (darker, tighter than the current ellipse, offset consistent
   with road lighting) plus a soft cast shadow on the asphalt. This is the
   cheapest large realism gain available.
2. **Replace speckle with plush.** Silhouette-edge fur breakup, pile
   direction, tan inner ears, and value separation between head/arm/leg
   (rim light on one side). Tone the white back stitching down or remove
   it; it competes with the road dashes.
3. **Fix the scooter panel and details.** Remove the squiggle pattern;
   add rim/hub and tread suggestion on the rear tyre, an exhaust, chrome
   trim highlights (2–3px at 390px width) on rack/trim, a defined seat
   shape the bear visibly sits on, and a bezelled tail light.
4. **One dash paint system.** Same dash colour, width, and wear on every
   segment, continuous through corners; kill the dark groove or apply it
   everywhere.
5. **De-arcade the edge/slab.** Worn off-white/yellow edge paint instead
   of metallic gold; slab side greyer, less bark-like, with corner wear;
   reduce far-field aggregate pockmark contrast and vary its scale so the
   repeat grid disappears.
6. **Desktop framing.** Either widen the camera to use the width or make
   the side panels seamless with the play column (same ocean scale, no
   vertical seam). Do not ship the current pillarbox as "desktop".

## P2 — polish

- Mirror needs a chrome rim/glass glint; handlebar grips and brake lever
  are invisible.
- Red scarf is a flat ribbon with a hard edge; add fold shading and a
  softer trailing edge.
- Ocean repeat is visible at desktop scale; horizon fog washes the far
  road to the same value as the sky, weakening depth.
- Gold diamonds have a black edge artifact on their lower point in
  heading A; clean the sprite edge.
- HUD is clean and does not fight the scene; leave it.

## Verdict: ITERATE

Not SHIP at a 9/10 realism goal, and not yet CEILING — but close to the
texture-only ceiling. Rounds went 6.1 → 6.6 → 6.7; more noise/aggregate
tweaks will land at ~6.8 and stop. The break, if 9 is genuinely required,
is not another texture pass: it is a hero rendered/lit to match the scene
(true 3D hero or high-resolution multi-pose renders with matched light
direction, real contact shadow, and material separation for fur vs gloss
vs chrome) plus PBR-style road/slab variation. Do the P1 list first —
items 1, 3, and 4 are cheap and should buy ~+0.4 — then re-capture with
fall/lean/motion evidence. If the next round moves ≤0.1 again, declare
CEILING at ~6.8 for the sprite-over-plate approach and make the
hero-replacement call explicitly.
