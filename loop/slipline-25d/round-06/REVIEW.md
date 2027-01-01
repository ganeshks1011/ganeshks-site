# Slipline 2.5D — round 06 fresh review

Evidence only: `round-06/evidence/` (20 frames, README, perf.json),
build `s20261231-22`, 390x844 phone + 1280x800 desktop.
Round 05 was 8.9; goal 9+.

## Score: 9.0 / 10 — goal not yet met

Seattle gameplay is now genuinely strong. The round does not clear 9+
because two of the things it set out to fix are only half-fixed in the
frames: generic-city ground still reads as patchwork tiling (NYC,
Tokyo), and the intro dive still lands through a frame of flat grey
slabs (intro-4.5s). No visual P0. Device performance is a separate
ship blocker (P0-1 below) and is not folded into this score.

| Area | Score | Note |
|---|---:|---|
| Seattle gameplay (downtown/chase/unseen/waterfront/wheel/tower) | 9.2 | Dense, readable, roofs/facades/cone all land |
| HUD / markers / pills | 9.0 | No clipping; landmark marker contrast still weak |
| Intro dive 0s–5s | 8.7 | 0–3s excellent; 4.5s slab frame breaks it |
| Generic cities (NYC/Tokyo/Chennai) | 8.4 | Voids filled, tiling regularity now the defect |
| Landmarks (Needle/Wheel/Market) | 8.8 | Wheel/Market good; Needle reads as a drone/target |
| Menu / desktop | 9.1 | Clean, intentional, no stretch |
| **Overall** | **9.0** | Up from 8.9; P1s remain, so not 9+ |

## Round-05 fix disposition (from evidence, not builder claims)

- **P1-1 NYC/Tokyo voids — PARTIAL.** No more empty alley fill, but the
  replacement is visibly a regular sub-lot grid. NYC left of Park Ave:
  rows of identical grey cells each with a green square, reading as
  pixels/planters in formation, not lots. Tokyo is worse: most of the
  frame is flat grey ground stamped with a repeating grid of tiny
  orange/green crate cells; buildings float sparse on it. Chennai is
  the best of the three (diagonal streets break the grid) but the
  right-hand parking field and top-right green checker park still tile.
  Filling the void was necessary; it is not yet city fabric.
- **P1-2 sightline clipping — FIXED, new contrast issue.** MARKET and
  WHEEL are fully in frame, NEEDLE clears the speedometer. But NEEDLE
  (gameplay-needle) and STADIUM (gameplay-turning) render as faint
  grey icon + label directly on roofs, near-illegible at 390px.
  MARKET's icon is an unreadable brown blob. Unclipped but unread.
- **P1-3 bottom pill yield — FIXED.** Unseen-cone and Chennai frames:
  pill fully gone with police in its band, no ghost. Mid-fade states
  (tower, landmark-wheel) show a washed-out pill; acceptable in
  motion, noted as P2.
- **P1-4 turning taxi / plaza ghost — MOSTLY FIXED.** No dotted ghost
  rectangles; the plaza is a real parking lot. The staged taxi still
  sits half over the kerb/pavement corner with its nose at the trees,
  not plainly centred on asphalt. Builder says staged position; from
  evidence alone it still looks parked on the corner. Needs a
  mid-turn sequence, not one staged frame, to close.
- **P1-5 flat slabs / canopy — PARTIAL.** Settled gameplay roofs have
  clutter, seams, solar variation; parks show individual crowns.
  But intro-4.5s is a frame full of large flat light-grey polygons on
  roofs (detail not yet resident) and intro-5s still has a large
  near-flat brown roof right of the taxi and a flat green roof
  bottom-left. The dive landing is exactly where a player looks.
- **P2 items — LANDED.** POLICE reads whole on the roof, monorail beam
  is quiet, solar arrays vary, chase cone fill is restrained and
  occluded, intro quilt has tonal breakup. Needle legs are thinner;
  its cast shadow is still a heavy black oval (landmark-needle).

## P0

- **P0-1 (ship blocker, separate from score): real-device performance
  unproven.** perf.json is headless CPU raster under heavy machine
  load (medians 101–317ms, proxy4x settled 573ms, bake 2.91s) and the
  README correctly says absolutes are not comparable. Trustworthy
  signals only: composite memory 10.9MB → 6.3MB, extrusion A/B parity,
  zero page errors. None of that proves iPhone fps. Before any ship
  claim: real iPhone run covering intro dive, Seattle chase, and
  NYC/Tokyo/Chennai, sustained (thermal), at device DPR. Do not ship
  on this evidence.

No visual P0.

## P1

1. **Break the sub-lot grid in generic cities (NYC/Tokyo first).**
   Merge adjacent same-kind sub-lots into irregular parcels, jitter/
   offset cell boundaries, drop per-cell borders, and vary parcel size
   (some 2–3x). Desaturate/darken the repeated green squares in NYC;
   in Tokyo darken the ground base toward alley/asphalt, add building
   apron shadow so footprints sit on the ground, and cut crate-cell
   repetition by at least half. Success test: at 390px the ground
   reads as lots behind buildings, and no regular grid is countable.
2. **Intro landing detail.** No frame in the dive may show the flat
   grey slab state (intro-4.5s). Land detail before/with the HUD, or
   crossfade slabs to detailed roofs; cap slab polygon size. Recapture
   4.0/4.5/5.0s: every roof >~70px CSS has clutter or seams in all
   three. Also fix the intro-5s flat brown/green roofs.
3. **Landmark marker contrast.** Give sightline markers a dark pill
   backing (~70% black) with white label, same treatment as
   POLICE 171m / EXIT, which read perfectly. NEEDLE, STADIUM, MARKET
   must be legible over any roof at 390px. Redraw MARKET icon or drop
   the icon and keep the label.
4. **Turning proof.** Capture a 3-frame mid-turn sequence in motion
   (not staged at the corner) showing the taxi centre on asphalt
   through the arc. If the rear still rides the kerb in motion, cap
   swing further.

## P2

1. Repeated rooftop motif: wooden deck + two green dots appears on
   roofs in menu, downtown, chase, unseen, tower. Vary or retire it;
   it is now the most recognisable stamp in Seattle.
2. Downtown top-left park canopy crowns spill over the road edge;
   clip crowns to the park polygon.
3. Needle top-down still reads as a drone/target with a black-oval
   shadow; soften shadow further and add a warm rim/light cue so it
   reads as the tower, or accept and deprioritise (geography note in
   README stands).
4. Pike Place clock sits hard against the left edge (waterfront);
   inset it. Garage `P` icon overlaps its own dashed ring/label stack
   in downtown/Chennai; nudge label below the ring.
5. Mid-fade bottom pill (tower, landmark-wheel) looks washed rather
   than yielding; shorten fade so stills rarely catch it.
6. Unseen-cone yellow wash still tints buildings left of the road;
   occlude by roofs like the chase cone, or cut fill another ~30%.

## Verdict

**9.0/10. Not 9+, do not call final.** One more targeted round:
generic-city ground de-tiling (P1-1), intro landing detail (P1-2),
marker contrast (P1-3), turning sequence (P1-4). Seattle itself is
past the bar; the score is held by the cities and the dive landing.
Separately, P0-1: no ship claim until a real-iPhone performance pass
exists — headless numbers in this evidence cannot carry it.
