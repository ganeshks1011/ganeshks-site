# Round 03 review — Slipline 2.5D (fresh reviewer, evidence only)

Build in evidence: s20261231-19, local, not deployed. Captures 390x844
(dsf2) + desktop 1280x800, README + perf.json. R2 was 8.4.

## Score: 8.6 / 10 — iterate, not 9+, no ship claim

| Dimension | Score | Why |
|---|---|---|
| Realism | 8.3 | Roofs/walls still read as flat slabs in typical frames (P0-1, P0-2) |
| Identity | 8.5 | Seattle intro + Great Wheel + Pike Place sign land; Needle/tower frames show neither landmark; NYC/Tokyo/Chennai generic (P0-3, P0-4) |
| Readability | 9.0 | Police body, cone-in-corridor, opaque labels, HUD all clear at 390px |
| Intro | 8.8 | Ghost/double-roof gone, HUD lands clean; mid-dive pop boundary + blank roofs remain |

Up 0.2 from R2. The R2 fixes that visibly landed: no intro ghosting at
any pin (0/1.5/3/4.5/5s), police bodies readable in chase/unseen-cone
(NaN-heading fix proven), cone boundary confined to the road corridor,
label pills legible (PlayStation Theater, Seattle Art Museum), Great
Wheel seated on its pier with legs/cabins, turning frame intact with
perf parity (turning median 187.6ms vs settled 188.8ms CPU raster;
intro-mid 183.8ms vs R2 328.8ms). None of that is the ceiling. The
ceiling is that a typical gameplay frame is still mostly large,
single-tone, near-empty roof slabs over blank navy walls.

## P0 — blocks 9+

1. **Blank slab roofs dominate typical frames; detail is inconsistent
   building-to-building.** intro-5s: one detailed grey roof top-right,
   every neighbour a flat solid (brown/green/blue/grey) with at most a
   token box. gameplay-waterfront / gameplay-wheel: the right half of
   the frame is one huge empty brown/grey roof. gameplay-chase /
   downtown / tower: the big setback roof is an empty brown field with
   clutter clustered in one corner, centre bare. intro-3s: nearly every
   roof a flat solid colour. The claimed material families, mottling
   and area-scaled clutter (1–9 items) are not visible at gameplay zoom
   on most roofs — seam grids are too low-contrast and a single HVAC on
   a ~150px-wide roof reads as a token, not density. Worse, detailed
   and flat buildings sit side by side, which reads unfinished rather
   than stylised. Fix: every building inside the gameplay frame gets
   the same treatment — no flat fallback visible at this zoom; roof
   texture contrast raised until membrane/gravel/metal/green are
   distinguishable in a still; clutter count and spread scaled so a
   large roof has items across its area, not one corner cluster;
   parapet/setback edges given enough value contrast to read as
   structure. Judge on intro-5s and waterfront, not the best roof.
2. **Walls are blank navy slabs or checkerboard terraces; height does
   not read.** In Seattle frames most visible facades are uniform
   dark-navy with no visible window grid, floor lines or gradient
   (intro-4.5/5s, downtown, wheel) — the claimed shadow-facade grid is
   not perceptible. Where a lit facade does show (chase bottom-right,
   tower right, desktop centre-right) it is a bright checkerboard that
   reads as a tilted roof/terrace, not a wall. Net effect: buildings
   look like extruded footprints of near-identical height; the raised
   facade curve (16–65px) does not translate into a readable hierarchy
   in frame. Fix: shadow walls get a clearly visible window grid +
   floor-slab rhythm at gameplay zoom (value step large enough to see
   in a still, still darker than lit walls); lit facades lose the
   checkerboard — smaller lit ratio in effect, stronger vertical
   piers/mullions, gradient that darkens toward street; verify a
   3-level and a 12-level building are distinguishable by wall alone
   in one frame.
3. **Other cities: flat grey fabric + floating/toppled buildings.**
   NYC: ~half the frame is flat grey rectangles with thin borders
   (centre/left/bottom) that read as empty lots, with extruded boxes
   only on the right. Tokyo: same fabric, plus roofs leaning across
   roads and over neighbours, dark facades detached from footprints —
   buildings look toppled/dominoed, several overlapping the road
   corridor. Chennai: sparse boxes floating on fabric, identity carried
   only by the auto-rickshaw. The rect-aware filler fix removed some
   dominoes; the remaining fabric still fails realism and identity for
   12 of 13 cities. Fix: ground fabric must read as city blocks (roof
   tone/texture/parapet at the same fidelity as real footprints) or be
   covered by filler at matching fidelity; clamp lean/offset so no
   roof crosses a road or a neighbour footprint; re-capture NYC/Tokyo
   and require <10% of frame as flat fabric.
4. **Landmark identity not in frame.** gameplay-needle-390 contains no
   Space Needle; gameplay-tower-390 contains no tower;
   gameplay-wheel-390 contains no wheel (only landmark-wheel-390,
   parked, shows it); waterfront's Pike Place sign is cropped and
   partly hidden behind a roof/tree. If staged captures cannot put the
   landmark in a gameplay frame, players driving past will not get the
   identity payoff either. Fix: landmarks placed/scaled so they are
   visible from the adjacent road at gameplay zoom, sign unobscured;
   evidence frames must actually contain the named landmark.

## P1

- **Intro mid-dive pop boundary.** intro-1.5s: extruded dark buildings
  only in a central cluster, flat fabric around them — a visible
  detail-range edge, and the cluster reads as scattered dominoes.
  Red pins on several roofs are unexplained at this zoom. Fade/scale
  detail in by distance or extend range so no boundary is visible.
- **Turning frame filler + trees.** gameplay-turning: a row of
  near-identical brown filler boxes bottom-right, flat green tree
  blobs with no trunk/shadow on the left, a large empty grey plaza
  top-centre. Trees in all frames are still lollipop blobs; the
  claimed trunk/offset/shadow is barely visible.
- **Cone/headlight wash.** Chennai: the police cone is a huge opaque
  white trapezoid washing out the whole road. Chase/unseen cones are
  better; cap cone alpha so road markings and the taxi stay readable
  through it in every city.
- **Police/HUD overlaps.** FOLLOW 62% pill sits on top of the police
  car; the locator ring clips POLICE to "POLI" in chase/unseen-cone.
  Offset the pill, keep roof text inside the ring or drop the ring
  when the body is on screen.
- **Desktop + menu.** Desktop chase: parks are flat green rectangles,
  edge roofs still blank despite detail-range claim. Menu: background
  city is dark blank slabs and the map chip row cuts off mid-word
  ("Benga>") with no clear scroll affordance.
- **Perf still unproven where it counts.** Turning/intro parity on CPU
  raster is real progress, but iPhone fps remains owed; 4x-throttle
  proxy medians (settled 497.9ms, turning 695ms) and composite memory
  up to 14.2MB after a turning sweep are not a ship case. No deploy
  claim until real-device fps is measured.

## P2

- Great Wheel cabins read as square lamps; cast shadow is a detached
  dark ellipse on the deck; legs splay wider than the deck edge.
  Still the best landmark frame in the set.
- Label pills float detached from their buildings (NYC, waterfront);
  a small leader/anchor would tie them down.
- Ambient traffic cars are tiny specks that read as road debris at
  390px; either scale up slightly or remove.
- Intro-0s Seattle map is strong; LAKE UNION / ELLIOTT BAY labels and
  stadiums carry identity well. Keep.

## Verdict

**Iterate. 8.6/10, up from 8.4, not 9+.** Round 04 should spend
nothing on new features: fix P0-1 and P0-2 in a single typical Seattle
frame first (intro-5s / waterfront composition), then P0-3 fabric in
NYC/Tokyo, then landmark framing. If a fresh reviewer cannot tell roof
material, wall height, and city from an unlabelled gameplay still, it
is not 9 yet. Real-iPhone fps still owed before any ship claim.
