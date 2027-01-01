# Slipline 2.5D — round 04 fresh review

Evidence only: `loop/slipline-25d/round-04/evidence/` (README, perf.json,
20 PNGs: 390x844 @2x phone, 1280x800 desktop, headless Chromium).
Build `s20261231-20`, local only per README. No code inspected, no live
site, no real device. Previous score given: round 03 = 8.6. Goal: 9+.

## Score: 8.8 / 10 — ITERATE

Up from 8.6. The round-03 fixes are real and visible in settled Seattle
frames: fabric roofs now carry seams, mottling, parapet and clutter
instead of blank slabs (downtown, waterfront, chase); facades read as
height, not stripes; Pike Place Market is fully legible in gameplay;
the Great Wheel is genuinely in frame ahead of the taxi; the cone no
longer whites out the road; police locator arcs clear the POLICE text;
menu chips no longer cut Delhi mid-word. Settled Seattle gameplay is
9+ work.

It is not 9+ overall because three things a player hits in the first
minute are still below that bar: the intro landing (flat slabs, then
detail popping in), Tokyo (buildings still toppling over neighbours
and roads), and the Space Needle (present as a tiny top-down target,
unrecognisable as the Needle). Perf evidence also still cannot support
a ship claim: headless CPU medians of 82–128ms and no iPhone frame
times at all.

Not CEILING: every blocker below has a named, render-only lever, and
the Seattle settled frames prove the target look is already achievable
in this renderer. One focused round on intro LOD + Tokyo density +
Needle identity could plausibly clear 9.0. SHIP is additionally gated
on a real-iPhone fps verdict, which no screenshot round can supply.

## Subscores

| Area | Score | Basis |
|---|---|---|
| Seattle gameplay (settled) | 9.1 | downtown / chase / waterfront / tower |
| Roofs + walls / height read | 8.8 | fabricRoof works; shadow facades still navy voids |
| Landmarks / Seattle identity | 8.4 | Pike 9.3, Wheel 8.8, Needle 7.5 |
| Intro dive + landing | 8.2 | 0s/1.5s strong; 3s flat; 4.5→5s detail pop |
| Other cities | 8.3 | Chennai 8.7, NYC 8.5, Tokyo 7.9 |
| HUD / cone / readability | 9.0 | clear states; bottom pill still covers police/exit |
| Menu | 9.0 | Delhi visible, chevron affordance, clean hierarchy |
| Desktop | 8.5 | flat green fabric, sideways police, plain wide-view roofs |
| Perf evidence | 7.8 | ~2x better than R03, still CPU-only, no device |

## P0 — blocks 9+ / ship

### P0-1. Intro landing regresses to flat slabs, then detail pops in
`intro-3s-390` is the worst frame in the set: large solid blue / brown /
grey roof slabs with no seams, clutter or parapet, over near-black
navy walls — less detailed than `intro-1.5s-390`, where the same fabric
is small but textured. Zooming in must never reduce perceived detail.
`intro-4.5s-390` still has flat green / brown / blue roofs bottom-left
and bottom-right sitting next to fully detailed roofs; by
`intro-5s-390` those same roofs have seams and clutter. That is a
visible pop during the landing, in the first five seconds every player
sees, every run.
Fix: detail must be resident before the roofs reach readable size —
start detail upgrades earlier in the dive (by the scale where a roof
exceeds ~40px on screen), and/or crossfade detail-0→detail-1 over
150–250ms so no single frame flips. Acceptance: no frame in a
0s/1.5s/3s/4.5s/5s sequence shows a roof larger than ~60px without
seam/parapet treatment, and 4.5s vs 5s roofs are identical in treatment.

### P0-2. Tokyo still topples; other cities are not at the Seattle bar
`gameplay-tokyo-390`: multiple towers lean over neighbours and over the
road, roofs sit visibly detached from their bases, dark navy wedges
fill the gaps, a diagonal road slices through extruded buildings
top-right, and ghost fabric rectangles show under the extrusion layer.
The README says lean was reduced (0.34→0.27); at Tokyo density it is
still the dominant read — buildings falling over, not standing up.
`gameplay-nyc-390` is better but the right-hand towers stack like
dominoes with wafer-thin facades, and the left/bottom fabric lots are
empty grey-brown rectangles with dotted outlines — unfinished ground,
not city. Chennai (`gameplay-chennai-390`) is the proof this is
fixable: warm, upright, coherent.
Fix: make lean/facade caps density-aware — where neighbour gap is
small, cap facade px harder (min-dim x0.68 → ~x0.5) and suppress or
flatten extrusion for footprints the road layer cuts; give NYC fabric
lots the same fabricRoof treatment Seattle fabric got, no dotted ghost
rectangles. Acceptance: no Tokyo roof overlaps a road or a neighbour
roof; no empty outlined lots in NYC.

### P0-3. Space Needle is not recognisable anywhere it appears
The geography excuse is honest (643m from playable road) and Pike +
Wheel now carry gameplay identity. But the Needle is Seattle's icon
and this is a Seattle-first game: in `intro-0s-390` it is a tiny blue
dot in a green circle; in `landmark-needle-390` it is a small target
with three stubs, upstaged by the park disc and the stadium rectangle;
in `gameplay-needle-390` it is absent except a tiny sightline icon
top-left. A player would never name it.
Fix: this is an intro/identity asset, so treat it like one — enlarge
the intro-scale Needle ~2–2.5x with a readable saucer, tapered legs
and a long cast shadow (top-down games sell tall landmarks by shadow),
and label the sightline icon. Acceptance: a viewer shown
`landmark-needle-390` cold says "Space Needle" without prompting.

### P0-4. No device perf evidence; headless numbers cannot ship this
Direction is good (chase 188.8→91.0ms, turning 187.6→98.5ms, composite
memory 14.2→8.6MB, bake 2.1→1.6s, extrusion A/B at parity). But these
are CPU-raster medians of 82–128ms with p90s to 147ms (turning),
198ms (Chennai) and 236ms (desktop), and the 4x proxy is 290ms settled
/ 391ms turning. The README itself flags ~2x load swing. Nothing here
proves 60fps, or even 30fps, on Ganesh's iPhone — and a chase game
that stutters in turns fails regardless of screenshots.
Fix: capture real-iPhone frame times (settled, turning, chase, intro
dive) before any SHIP verdict. This gates shipping, not the visual
score; it is P0 because "9+, ship it" cannot be claimed without it.

## P1 — fix this round

- **Shadow facades are navy voids.** Downtown left/bottom, tower
  right, needle-frame bottom, menu background: unlit walls are near-
  black slabs that swallow streets and trees and flatten the height
  the lit facades worked to create. Lift shadow-facade luminance
  ~12–18% and keep faint floor lines on the shadow side too.
- **Wheel cropped by HUD in its hero frame.** In
  `gameplay-wheel-390` the rim top sits under the HUD bar — the one
  frame meant to sell the landmark. Keep landmark-ahead framing below
  the HUD safe area (~72px) via camera bias when a landmark is in the
  forward cone. Also the pier deck is a flat brown plank rectangle
  with an oval shadow (`landmark-wheel-390`); it needs the fabricRoof
  material treatment, and the wheel overlaps the roof behind it.
- **Parks / green fabric are flat sponge.** Downtown top-left,
  desktop right, turning waterfront: solid green with dark blobs, no
  paths, no canopy structure. Turning-frame trees are flat lollipop
  circles. Give green fabric the same baked treatment as roofs:
  canopy clusters with SE shadow, path cuts, edge variation.
- **Bottom street pill covers gameplay.** It sits over the second
  police car in chase, over police in unseen-cone and Chennai, and
  near EXIT in needle. Fade/shrink/offset the pill when police or
  exit is within ~90px of the bottom edge.
- **Desktop police orientation.** In `gameplay-chase-desktop` the
  police car is sideways across the road (POLICE reading left-to-
  right) while its cone points north and the taxi is vertical. If it
  is mid-turn, the cone disagrees; if not, it is an orientation bug.
  Verify and fix. The huge red X marker top-right also needs toning
  to HUD scale.
- **Chennai cone still washes.** Better than R03, but the pale cone
  still bleaches the road and right-hand buildings in
  `gameplay-chennai-390`. Cap unseen fill lower (~0.22) on bright
  city palettes; cone legibility there currently comes from size,
  not contrast.
- **Turning-frame cluster.** `gameplay-turning-390`: level banner +
  EXIT + POLICE 171m pill crowd the top-right; the plaza is flat
  grey; bottom-right blocks read as toy houses at a different scale
  from downtown towers; the taxi sits diagonally over the curb/trees
  rather than clearly on road. Stagger banner vs pills, texture the
  plaza, check taxi road alignment mid-turn.
- **Stray white arc + red pin in tower frame.** A thin white curved
  line crosses the junction right side in `gameplay-tower-390`, and a
  red beacon dot sits on a roof despite beacon gating. Identify and
  remove/gate both; unexplained marks read as glitches at 390px.

## P2 — polish

- Roof clutter vocabulary repeats obviously: white ring vents, blue
  skylight pairs, brown target-circle boxes on nearly every roof.
  Add 3–4 more clutter types and vary ring/box scale so neighbouring
  roofs stop rhyming. The white "L" corner marks on several roofs
  (waterfront, needle, menu) read as UI crop/selection marks — remove
  or make them unmistakably rooftop structures.
- `BEING SEEN 62%` pill: the percentage sits on the dark segment at
  low contrast and the label is squeezed; give the number its own
  segment or move it right of the fill.
- Traffic cars are sub-readable specks; fine for ambience, but one
  size step up would sell street life at 390px.
- Boats in `landmark-wheel-390` are crude white capsules with scratch
  wakes; water scratch lines elsewhere read as artifacts. One pass
  on water marks.
- Menu is strong; only nit is the title sitting over a road/building
  edge and navy-void background buildings (see P1 shadow facades).

## What verified fixed vs round 03 (from evidence)

- Blank/inconsistent settled roofs: fixed in Seattle settled frames
  (fabricRoof + detail budget). Not fixed during intro landing (P0-1).
- Walls/height: fixed on lit facades; shadow side still void (P1).
- Other cities: Chennai fixed; NYC partial; Tokyo not fixed (P0-2).
- Landmarks: Pike Place fixed and legible; Wheel in gameplay frame
  (HUD crop P1); Needle explained, not fixed (P0-3).
- Intro beacons/police ring/pop cluster at 1.5s: fixed; landing pop
  moved to 4.5–5s (P0-1).
- Cone wash + police locator: fixed in Seattle; Chennai cone P1.
- Menu chip clipping: fixed, Delhi fully visible with chevron.
- Perf/memory: ~2x better headless, memory down; device unproven
  (P0-4). Gates per README: npm test 4/4, page errors [].

## Verdict

**8.8/10 — ITERATE.** Do not ship as 9+ yet; do not call ceiling.
Next round, in order: (1) intro detail residency/crossfade so the
landing never shows flat slabs or pops; (2) density-aware lean caps +
NYC fabric lots so Tokyo/NYC match Chennai/Seattle; (3) Needle as a
readable intro identity asset; (4) shadow-facade lift + park texture;
(5) real-iPhone frame times. Items 1–3 are the difference between
8.8 and 9.0+; item 5 is the difference between 9.0 and SHIP.
