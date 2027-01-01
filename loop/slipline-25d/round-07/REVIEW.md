# Slipline 2.5D — round 07 fresh review

Evidence only: `round-07/evidence/` (24 PNGs, 390x844 phone + desktop,
README, perf.json). Build `s20261231-23` per README, local only.
Round 06 scored 9.0. Goal: 9+ with no P0/P1.

## Score: 9.2 / 10 — PASS (visual goal met, no P0, no P1)

The four round-06 P1s are fixed in the frames, not just claimed.
What remains is a set of localized P2 blemishes that do not block
reading the taxi, police, exit, or road network in any gameplay
frame. This is a visual pass only: device performance is a separate
gate (below) and is not proven by this evidence, so this is not a
ship claim.

Per-area: menu 9.5, Seattle gameplay (downtown/chase/needle/wheel/
tower) 9.3, other cities (NYC/Tokyo/Chennai) 9.0, intro dive 9.0,
landmarks 8.8, desktop 8.8, HUD/markers 9.3.

## Round-06 P1 disposition

- **P1-1 generic ground tiling — FIXED.** NYC and Tokyo no longer
  show a countable sub-lot grid; ground reads as park, plaza, and
  parking parcels behind buildings, greens are muted, and Tokyo's
  aprons now seat the footprints. Residual regularity is confined
  to legitimate parking stalls and small repeated planters (P2-1).
- **P1-2 intro landing slabs — FIXED.** Intro 4.0/4.5/5.0s: every
  large roof carries seams and clutter; there is no flat grey slab
  frame at landing. The flattest roof (5s, tan, right of taxi) still
  has seams, a clutter pill, and vents. One pale lid-like roof at
  upper right in 4.5/5s is the weakest (P2-2).
- **P1-3 marker contrast — FIXED.** MARKET / WHEEL / NEEDLE in the
  needle frame are white-on-dark, full alpha, legible at 390px;
  the redrawn MARKET icon (red sign band, awning, clock) reads.
  WHEEL/MARKET/STADIUM/EXIT in turning frames likewise.
- **P1-4 turning proof — FIXED.** Seq1–3 show the taxi mid-left-turn
  in motion, centre on asphalt in all three, rear inside the kerb
  line, DRIFT feedback appearing as slip decays. No swing defect
  visible; no tuning change needed on this evidence.

## P0

None.

## P1

None.

## P2 (fix opportunistically; none blocks the 9+ bar)

- **P2-1 Repeated planter/stall regularity.** Small green rectangles
  still tile in rows: turning frame plaza (regular grid of green
  rects on grey), NYC top-right, Tokyo top and right-edge parking
  field, Chennai right-side parked-car rows. Parking stalls are
  legitimately regular; the planter grid is the tell. Jitter size/
  spacing or drop some planters per parcel hash.
- **P2-2 Flattest roofs.** Intro 4.5/5s upper-right pale roof reads
  as a blank lid overlapping the brown roof beneath; Tokyo's large
  brown roof right of the taxi and NYC's left grey roof are sparse
  for their area. Raise clutter floor by roof area, not just count.
- **P2-3 Duplicate POLICE distance pills.** Turning seq1–3 each show
  two near-identical translucent "POLICE 220–222m" pills stacked
  over roofs, barely legible. If two units coincide, merge or offset
  the pills; ghost text over rooftops reads as a rendering duplicate.
- **P2-4 Garage label occlusion.** Downtown frame: the GARAGE pill
  sits under the taxi and only a green sliver shows. Chennai reads
  clean and the P icon + dashed ring carry the meaning, so this is
  redundancy loss, not a readability block. Flip the label to the
  ring's north side when the taxi is at the south edge.
- **P2-5 Waterfront top third + Pike sign.** The tan district above
  PIKE PLACE MARKET is a flat, washed-out field with a dot grid,
  visibly lower-detail than the rest of the frame. The clock sits
  detached at far left with a gap before the sign band, and the
  sign's right end runs over a roof. Tighten clock-to-sign spacing;
  add parcel variation to that district.
- **P2-6 Needle still reads as a saucer/drone** top-down (landmark-
  needle frame), with a dark elongated shadow blob to the SE.
  Softer than before and acceptable as a map glyph, but it does not
  yet read as a tower. The backdrop filler carpet around it is also
  the most tiled surface in the set; fine at backdrop zoom.
- **P2-7 Green saturation inconsistency.** Downtown park crowns,
  turning-frame trees, and the intro green roof are vivid against
  the otherwise muted night palette. One desaturation pass to match
  the fixed ground greens.
- **P2-8 Stray marks / ghost HUD.** Tower frame: an unexplained
  white arc crosses the junction and the bottom pill is caught
  mid-fade as illegible ghost text over a roof. Desktop frame: HUD
  is small at 1280px and the red X / P markers clip at frame edges.
  Acceptable, worth a scale/clamp tweak.

## Device performance — separate gate, NOT passed here

perf.json absolutes are load-poisoned (medians 110–375ms, proxy4x
settled 599ms, bake 3.0s, headless CPU raster under heavy machine
load) and prove nothing about iPhone fps. The trustworthy signals
are extrusion A/B parity (on 144–193ms vs off 148–181ms,
interleaved), zero page errors, and composite memory 11.3MB /
39 composites at the stats point. Real-device verdict (fps, feel,
tap latency, safe areas) remains owed before any ship/deploy claim;
it does not block this visual score.

## Verdict

9.2/10, no P0/P1: the 9+ visual goal is met on this evidence.
Remaining work is P2 polish plus the separate real-device perf
check. Do not ship on screenshots alone.
