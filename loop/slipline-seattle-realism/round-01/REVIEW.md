# Slipline Seattle realism — Round 01 independent review

Evidence judged: `round-01/evidence/` only (menu, intro 0/1.5/3/4.5/5s,
waterfront/downtown/Pike Place/chase at 390x844, intro-video.webm frames).
Baseline 6.2. Builder README claims were not taken on trust where the
images disagreed.

## Score

| Axis | Score |
|---|---|
| **Overall** | **7.4 / 10** |
| Realism (satellite-style top view) | 6.8 |
| Identity (recognisable Seattle in 3s) | 7.8 |
| Readability (cones / EXIT / car / HUD at 390px) | 8.0 |
| Intro (5s whole-city dive, no skip) | 7.6 |

Real progress from 6.2, mostly identity and grade. It does not yet read
as satellite imagery at gameplay zoom: it reads as a good illustrated
map. The gap to 9+ is concrete, not taste — see below.

## What works (keep)

- Intro 0s is the strongest frame in the pack: Elliott Bay curve, pier
  teeth, Lake Union, stadiums south, Seattle Center, ferry. A Seattle
  viewer names the city inside 3s, caption or not.
- The taxi is unmissable in every frame (yellow body + ring), EXIT
  distance/state in the HUD is legible at a glance, CLEAR vs SEEN /
  EXIT LOCKED colour flip is instant.
- Dive geography is coherent: whole city → waterfront → street, taxi
  ring trackable the whole way, caption gone by 3s, landing framing
  matches gameplay framing.
- Cooler blue-hour grade and dimmer vignette help; downtown street grid
  and diagonal avenues feel like downtown Seattle, not a generic grid.

## What earns each missing point (7.4 → 9.0)

1. **+0.4 — Kill the seams and shore geometry.** The waterfront and
   Pike Place frames have a translucent diagonal wedge slicing through
   buildings and water, pier slabs overlapping the shoreline, and a
   flat green promenade band. This one defect breaks the satellite
   illusion harder than everything else combined.
2. **+0.3 — Roof material believability.** Repeated identical HVAC
   pairs in the same orientation on nearly every roof, visible diamond
   speckle tiling, flat saturated green roofs with dark circles, flat
   blue glass panels. Buildings still read as flat cards; facade
   extrusion is barely visible at gameplay zoom.
3. **+0.3 — Ground-level density.** Water is flat navy with dash
   flecks, boats are white paper silhouettes with no wake or shadow,
   trees are outlined green lollipop blobs, parked cars are
   indistinguishable dashes, alleys are pure black voids, lamp dots
   float with no pool or shadow direction.
4. **+0.2 — Landmark fidelity.** Space Needle renders as a radar/target
   icon, the Great Wheel is an oversized glowing icon, Pike Place has
   no market identity at all (the labelled building is Seattle Art
   Museum; nothing says Pike Place). Identity currently rests on
   coastline shape, not landmarks.
5. **+0.2 — Intro finish.** Playable-rectangle seam visible at 1.5s,
   backdrop fabric is regular checkerboard housing with gold arterial
   scratches, HUD flashes fully visible on the first real-time intro
   frame in the video (frozen-clock stills hide this), and 4.5s→5s is
   near-identical — the dive feels landed at 4.5s, then waits.
6. **+0.2 — Chase readability.** In the one chase still the police car
   is hidden behind the taxi and the CHASE label, the cone is a thin
   red sliver mostly covered by buildings and the Spotted banner, and
   nine HUD elements cover roughly the top and bottom thirds.

## P0 (blocks 9+, fix first)

- **P0-1 Waterfront/Pike Place seam wedge.** A translucent diagonal
  band cuts across both frames, clipping buildings, floating over
  water, with pier roofs overlapping the shore. Fix the layering/
  feather so shore, piers and buildings share one ground plane.
- **P0-2 Pursuer not locatable in chase.** `gameplay-chase.png`: the
  police car is occluded by taxi + CHASE pill; the sight cone reads as
  a narrow red strip, not a cone with an edge the player can break.
  Cone edge and police silhouette must survive building overlap and
  HUD banners at 390px.

## P1

- **P1-1 HUD flash at intro start (video).** First real-time intro
  frame shows the full HUD bar and street pill over the whole-city
  shot; next sampled frame it is gone. Frozen stills claim HUD 0 —
  the shipped path disagrees. Suppress HUD before the dive starts.
- **P1-2 Playable-rectangle seam at intro 1.5s** (lighter patch,
  straight edges, bottom-right quadrant) and regular checkerboard
  backdrop fabric. The dive should not reveal the map's construction.
- **P1-3 Roof repetition:** identical HVAC pairs, diamond tiling,
  saturated flat green/glass roofs. Vary count, rotation, tone per
  building; de-tile the speckle; desaturate green/glass toward the
  blue-hour grade.
- **P1-4 Landmarks:** Space Needle target icon and glowing oversized
  Great Wheel read as UI markers, not structures. Pike Place needs
  its own identity (market roofline/awnings/sign) or the frame is
  just "a street near water".
- **P1-5 Chase HUD overload:** top bar + catch bar + Spotted! +
  EXIT LOCKED + CHASE + FEINT +15 + GARAGE pill + speedometer +
  bottom pill. Each is legible; together they bury the cone and the
  road ahead. Merge or stage them (Spotted! and FEINT are transient —
  they should not stack with persistent bars).
- **P1-6 Evidence gap:** no unseen-state cone still. Readability of
  the core stealth mechanic before detection cannot be judged from
  this pack; the chase frame is the only cone evidence and it fails
  P0-2. Next round needs an unseen cone at gameplay zoom.
- **P1-7 Landing dead time:** 4.5s and 5s frames are effectively the
  same image with HUD already up. Either land later or give the last
  half-second motion (final settle/rotation) so 5s feels earned.

## P2

- Taxi roof sign reads "TAX" (truncated TAXI) in every frame.
- Junction paint: yellow L-shaped marks at corners read as circuit
  traces; centre dashes are uniformly bright on every street width.
- Menu map chips clip at the right edge ("Del…" cut off) with no
  scroll affordance.
- Gold arterial lines in the backdrop read as scratches at 1.5s.
- "Seattle Art Museum" label floats on a huge empty striped roof that
  dominates the Pike Place frame; label placement/contrast is weak.
- Ferry/boat silhouettes and stadium icons are cartoon-flat against
  the otherwise graded city (intro 0s).

## Verdict: ITERATE

Not a ceiling: the top defects (seams, shore layering, roof repetition,
cone occlusion, HUD flash) are fixable inside the procedural approach,
and identity/intro structure are already carrying their weight. If a
later round fixes the seams and repetition and still plateaus as
"illustrated map", the ceiling lever is a baked aerial-style texture
treatment (higher-frequency procedural noise/grain, per-building roof
atlases, landmark sprites) — not satellite tiles. Next round should
re-shoot waterfront, Pike Place, an unseen cone, and a chase frame
where the police car is actually visible.
