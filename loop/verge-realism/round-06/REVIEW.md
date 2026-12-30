# VERGE realism — round 06 independent review

**Score: 6.4/10**
**Verdict: ITERATE**

Evidence reviewed only: `hero-closeup.png`, `mobile-heading-a.png`,
`mobile-heading-b.png`, `autoplay-390.png`, `desktop.png`.

The hero is now credibly a true-3D plush bear on a glossy scooter, and it
holds together in both headings. The road does not: it reads as a flat
grey ribbon on a uniform brown cake-slab, and desktop is a portrait
column pasted between two seamed ocean panels. Those two things, not
the bear, cap the score. Nothing here is at a hard ceiling — the worst
defects are surface and framing work, so this is ITERATE, not CEILING,
and it is not SHIP while the P0s stand.

## Criterion check

| Criterion | Score | What the evidence shows |
|---|---:|---|
| Plush bear | 7.5 | Fuzzy brown volume, round ears, back seam stitching, tan paw/foot, scarf. Fur is surface noise, not silhouette fuzz; no inner-ear read from behind. |
| Glossy scooter: chrome / seat / tread / tail | 7.0 | Teal body has real gloss and panel shading; black stitched seat, chunky tread, red tail light all read. Chrome barely exists — mirror and exhaust are tiny pale slivers, not reflective metal. |
| Asphalt: aggregate / worn dashes / chips / strata / sheen | 5.0 | Sparse uniform white pin-dots, not aggregate. Dashes are crisp and metronome-regular, not worn or chipped. No cracks, patches, tar seams, or sheen variation. Side face is uniform brown noise, not layered strata. |
| Flush edge | 6.0 | Top surface meets the side without a lip or gap, which is good. But the edge is a razor-straight 90° slab corner everywhere, including turn mitres, so it reads cut foam, not road over rock. |
| Road not blocked | 8.5 | Lane ahead is clear in both headings and autoplay. Deduction: some gems float off the road edge over water (`mobile-heading-b.png` left, `mobile-heading-a.png` mid-frame), which visually pulls the line off-road. |
| True-3D hero + scene lighting | 7.0 | Bear, scooter, scarf trail, mirror side and shadow all flip correctly between headings — genuinely 3D, not a sprite. Lighting is soft and directionally consistent, but flat: no rim, weak contact darkening, shadow is a soft blob that partly detaches from the wheels. |
| Headings + desktop | 5.0 | Both mobile headings are readable and correctly oriented. Desktop fails: see P0-1. |

## P0 — blocks ship

- **P0-1 Desktop is broken framing, not a desktop layout.**
  `desktop.png` is the portrait game centred in roughly half the width,
  flanked by enlarged ocean panels with hard vertical seams. Floating
  island fragments are sliced in half exactly at both seams, which reads
  as a rendering bug. Hero is small, half the screen is dead texture.
  Fix: widen the actual scene/camera for desktop, or make the side
  treatment seamless and keep props fully inside or outside the seam.
  Half-cut islands must not ship.
- **P0-2 Road surface is flat texture, not asphalt.**
  At closeup range the surface is smooth blue-grey with evenly scattered
  white specks. No aggregate relief, no chips, no cracks, no patching,
  no worn-through dash paint, no sheen change at grazing angle. The
  dashes behind the scooter in `hero-closeup.png` sit on a darker
  ghost stripe that does not match the dashes ahead, so the centre line
  looks double-printed. This is the largest realism gap in frame.
- **P0-3 Slab edge reads as cake, not strata.**
  The side face is one uniform thickness of mottled brown with no
  horizontal layering, no variation at corners, and identical depth on
  every segment to the horizon. Combined with knife-sharp corners and a
  visible diagonal mitre seam at the turn in `mobile-heading-b.png`, the
  road reads as extruded board floating on water. Needs layered strata,
  edge breakup/chamfer variation, and corner treatment that hides the
  segment join.
- **P0-4 Rider contact points are mushy.**
  In `hero-closeup.png` the near leg is a black mass merging into seat
  and rear tyre, the tan foot floats beside the bodywork rather than
  resting on a floorboard, and the paw-to-grip contact is not readable;
  the handlebar/front assembly is thin and partly lost behind the arm.
  A realistic hero cannot have floating feet and merged limbs at
  closeup range.

## P1 — should fix this loop

- **P1-1 Scarf is a stiff flat ribbon.** It trails in the right
  direction in both headings but has no folds, thickness variation, or
  fabric shading; the neck wrap is a smooth torus. It is the least
  "plush/textured" element on the hero.
- **P1-2 Fur stops at the texture.** Head and ear silhouettes are
  perfectly smooth; plush needs at least a broken/softened rim or
  sheen shift at the silhouette, especially against bright water.
- **P1-3 Chrome does not read as chrome.** Mirror face is flat cyan,
  exhaust is a small grey tube. No bright specular streak or environment
  reflection anywhere on the scooter, so "chrome" is currently absent
  as a material.
- **P1-4 Tyre tread is oversized.** Knobs read tractor/motocross, not
  scooter; sidewalls have no lettering, rim, or hub detail, so wheels
  are black toothed discs at gameplay size.
- **P1-5 Tail light is a flat red disc.** No lens depth, reflector
  facets, housing, or light spill on the bodywork/road behind.
- **P1-6 Repetition is visible at distance.** Identical dash spacing,
  identical slab depth and identical side texture repeat segment after
  segment into the fog; the zigzag reads stamped, not built.
- **P1-7 Ocean artefacts.** Texture repeat is visible in the desktop
  side panels, and `mobile-heading-b.png` shows a concentric ripple
  ring right of the road that reads as a shader artefact, not water.
- **P1-8 Gems float off-line.** Several collectibles sit over the edge
  or over water with no shadow anchoring them to the road, weakening
  the "road is the path" read.

## P2 — polish

- **P2-1** Seat stitching renders as a row of pale dots floating on the
  seat edge rather than thread in a seam.
- **P2-2** HUD pills are plain white with no material relationship to
  the scene; acceptable, but they flatten the realism the scene earns.
- **P2-3** Distant road segments wash into fog with no aerial-perspective
  colour shift on the side faces; far slabs stay as saturated as near ones.
- **P2-4** No small debris, edge stones, or wear where tyres actually
  run; the travelled line is as clean as the margins.
- **P2-5** Bear's far arm/paw disappears behind the torso in heading A;
  a sliver of far-side limb would sell the 3D pose.

## Bottom line

Bear and scooter: close, held back by contact points, chrome, and the
scarf. Road: the weak half of the goal — surface, dashes, and slab edge
all need a realism pass, not a tweak. Desktop: fix the seams and
half-cut islands before anything else, it is the first thing a desktop
player sees. Clear P0-1 to P0-4 and this is a 7.5+ frame; until then,
6.4/10, ITERATE.
