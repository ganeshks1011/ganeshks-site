# VERGE realism — round 04 independent review (evidence only)

Evidence reviewed: `evidence/mobile-heading-a.png`,
`evidence/mobile-heading-b.png` (780×1688), `evidence/desktop.png`
(2880×1800), `evidence/hero-closeup.png` (390×558). No code reviewed,
no live playthrough. Motion, lean/skid, falling, and game-over states
cannot be judged from this evidence.

## Score

**6.7/10 overall** (prior rounds: 6.1 → 6.6 → 6.7 → 6.7). Flat.
Round 03 predicted that another texture-only pass would move ≤0.1 and
that this should trigger a ceiling call. That is what happened. Every
named material is present; none is integrated. The hero still reads as
a textured cutout pasted onto a textured slab floating over a photo
ocean — three media, three light logics, one frame.

| Criterion | Score | Evidence |
|---|---:|---|
| Bear: plush fur, matte, tan paws, stitched seam | 6.0 | Matte speckle grain on head/back, tan hand and foot paws, white back stitching. Still noise, not pile: no strands, clumps, silhouette fuzz, or rim light. Ears are solid black blobs with no tan inner ear. Head, torso, arm, and leg merge into one black silhouette; the tan foot paw floats over the teal bodywork with no leg. |
| Scooter: glossy teal, chrome, seat, tyre, tail | 6.3 | Teal gloss bands and orange tail light read at mobile size. Chrome is a hairline handlebar glint plus a black lollipop mirror on a thin stalk. Tyres are featureless black: no tread, rim, hub, or sidewall; front wheel is a black sliver. No exhaust, plate, fork, or front fender. Seat is a small grey shape half-hidden behind the bear; tail light is a flat orange sticker with no bezel, lens, or glow. |
| Road: asphalt aggregate, worn dashes, edge, slab | 7.0 | Foreground mottling and cracks help; no gross tiling glare. Mid/far aggregate degenerates into a uniform grid of dark pockmarks. Surface is too blue and too smooth. Slab side reads as wood bark / chocolate plank, identical on every segment, with razor-sharp corners. |
| Flush edge, fall readable, road not blocked | 8.5 | Best part, and it holds. Thin flush edge, thick slab, sheer drop to ocean, clear road ahead in both headings and desktop. Nothing blocks the lane; gold diamonds float above the surface and do not occlude the path. |
| Both headings | 7.5 | Bear faces away/up-road in both; turn direction and corner proximity are readable, including heading B at the corner. No front/sad pose. |
| Desktop | 5.5 | Pillarboxed mobile column (~47% of width) with two hard vertical seams where the side ocean panels meet the play column; side water is at a different scale and blur. Readable, not intentional. |
| Hero/scene integration (light, shadow) | 5.0 | Only a soft diffuse ellipse, offset down-right of the scooter rather than anchored under either tyre. No directional contact shadow, no cast shadow on the asphalt, no light direction shared between hero, road, and ocean. The hero floats/pastes. This is the single largest realism tell at gameplay size. |

## What is missing / wrong in the evidence (3.3 points)

- **−1.0 Hero integration.** No contact shadow under the tyres, soft
  sprite edge against a hard-edged slab, and no shared light direction.
  The eye reads "sticker on a board" before it reads any texture.
- **−0.7 Scooter anatomy/materials.** Black side panel carries
  topographic/circuit squiggle lines — neither chrome, engine, nor
  bodywork, and the clearest "generated texture" tell in the closeup.
  Featureless tyres, hidden front wheel, lollipop mirror, flat tail
  sticker, detached-looking seat/rack.
- **−0.6 Bear material.** Speckle instead of plush pile; merged black
  masses; no tan inner ears; floating tan paw; white back stitching
  reads like a road dash printed on the bear and competes with the
  actual road dashes.
- **−0.5 Road/slab artificiality.** Perfect metallic-gold pinstripe
  around every edge reads as a picture frame, not worn paint. Bark-like
  slab sides, sharp corners, blue smooth asphalt, far-field pockmark
  grid. Dash paint is inconsistent: behind the scooter a dark groove
  with grey dashes, ahead of the corner bright white dashes with no
  groove — the paint system changes at the junction.
- **−0.5 Desktop framing.** Visible seams, mismatched ocean scale,
  half the frame is filler. Desktop is not a designed presentation.
- **Missing evidence:** falling/off-edge, lean into a turn, skid, any
  heading other than rear three-quarter, a full-resolution road
  closeup, and motion. Realism in motion remains unproven; stills at
  the two best headings are the ceiling of what can be claimed.

## P0 — blocks the 9/10 realism goal

None for playability/readability: road is unblocked, edge and fall are
readable in both headings, hero facing is correct. For the stated
realism goal, the blockers are structural, not tweaks:

1. **Sprite hero over slab/photo plate.** A flat, soft-edged,
   independently lit hero cannot share light, shadow, or material
   response with a hard 3D slab and a photographic ocean. No amount of
   speckle, aggregate, or pinstripe tuning closes that gap; four rounds
   (6.1 → 6.6 → 6.7 → 6.7) demonstrate it empirically.
2. **No grounding.** Without a contact/cast shadow anchored to the
   tyres, the hero does not occupy the road. This alone caps the read
   below 7.5 regardless of texture quality.

## P1 — major realism losses (fixable, but only within the ceiling)

1. Anchor a darker, tighter contact shadow under both tyres plus a soft
   directional cast shadow consistent with road lighting. Cheapest
   remaining gain; buys readability of contact, not true integration.
2. Remove the scooter side-panel squiggle pattern; plain glossy teal
   with panel seams, rim/hub/tread suggestion on the rear tyre, a
   visible front wheel/fork, chrome with dark/light reflective contrast
   on mirror and bar, bezelled tail light, seat the bear visibly sits on.
3. Replace bear speckle with plush reads: silhouette-edge fur breakup,
   pile direction, tan inner ears, value/rim separation between
   head/arm/leg, a leg connecting the foot paw, toned-down back stitch.
4. One dash paint system: same colour, width, and wear on every
   segment, continuous through corners; kill the dark groove or apply
   it everywhere.
5. De-arcade the edge/slab: worn off-white/yellow edge paint instead of
   metallic gold; greyer, less bark-like slab strata with corner wear;
   reduce far-field pockmark contrast and vary its scale.
6. Desktop: widen the camera to use the width, or make side panels
   seamless with the play column (same ocean scale, no vertical seam).

Expected value of the full P1 list: ~+0.2–0.4, landing at ~6.9–7.1.
It does not reach 8, let alone 9.

## P2 — polish

- Red scarf is a flat ribbon with a hard edge; add fold shading and a
  softer trailing edge.
- Mirror needs a chrome rim/glass glint; handlebar grips and brake
  lever are invisible.
- Ocean repeat is visible at desktop scale; horizon fog washes the far
  road to the same value as the sky, weakening depth.
- Gold diamonds carry a dark edge artifact on their lower point;
  clean the sprite edge.
- HUD is clean and does not fight the scene; leave it.

## Passes to preserve

- Road not blocked in either heading or desktop; next turns readable.
- Flush edge, no wall/barrier, fall height readable from slab + ocean.
- No gross asphalt tiling repeat or glare.
- Matte black bear with tan paws and visible seam at gameplay size.
- Glossy teal scooter colour and tail light read instantly.

## Verdict: CEILING

**Ceiling named:** sprite-hero-over-textured-slab-over-photo-ocean,
~6.7–7.1/10 for realism. The approach has plateaued across three
rounds (6.6 → 6.7 → 6.7); further texture passes will shuffle defects,
not remove them. This is not SHIP at a 9/10 realism bar, and another
ITERATE of the same kind is not an honest recommendation.

Options to break the ceiling, in order of realism gained per unit of
risk:

1. **Redefine and ship (recommended if 9 was aspirational).** Accept
   6.7 as a stylized diorama: textured, readable, road unblocked. Do
   the cheap P1 items 1, 4, and 6 (grounding, dash consistency,
   desktop seams), re-capture once, and close the loop. Cost: small.
   Ceiling becomes the target instead of the failure.
2. **True 3D hero (only route to 8.5–9).** Sculpted bear + scooter as
   real geometry with material separation (matte plush vs gloss paint
   vs chrome vs rubber), scene-matched lighting, and a real dynamic
   contact/cast shadow on a PBR-varied road/slab. This is a hero
   replacement project, not a texture pass: modelling, rigging/lean
   poses, perf budget at DPR1.5, and bundle size all need explicit
   sign-off before starting.
3. **Pre-rendered multi-pose hero (intermediate, ~7.5–8).** Render the
   bear/scooter from a 3D source at the exact camera/light of the
   scene, multiple headings/lean poses, high resolution, with baked
   contact shadow and matched edge hardness. Cheaper than runtime 3D
   and keeps perf, but heading coverage is finite and motion blending
   between poses can reintroduce the cutout read.
4. **Environment-first upgrade (does not break the ceiling alone).**
   PBR road/slab with bevelled corners, worn edge paint, and a
   continuous ocean/horizon. Worth doing only alongside option 2 or 3;
   on its own it makes the slab prettier and the pasted hero more
   obvious by contrast.

Decision needed from Ganesh: ship the diorama at ~6.7 (option 1), or
fund a hero replacement (option 2 or 3). Continuing texture-only
rounds is the one option the evidence rules out.
