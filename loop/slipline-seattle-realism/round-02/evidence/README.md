# Round 02 builder evidence — s20261231-14

390x844 dsf2, headless Chromium, no page errors. Same shots as round 01
(menu, intro 0/1.5/3/4.5/5s frozen-clock, waterfront Alaskan Way,
downtown 4th Ave, Pike Place 1st Ave, chase) plus
`gameplay-unseen-cone.png` (P1-6), `intro-real-early.png`,
`intro-video.webm` (real-time Start click path) and
`hud-flash-samples.json` (rAF-sampled HUD opacity/visibility from
before the Start click through landing).

Staging disclosure: gameplay stills place the taxi on real streets with
the sim frozen for the still. Chase: L3 AUTO was run first (seen at
t=4.4s at 6m, escaped at 29s, max catch 51%) but no frame met
seen + pursuer 34-110m + catch 5-75%, so the chase still stages that
state on 3rd Avenue (police 51m behind, chase mode, catch 32%,
EXIT locked, FEINT popup). Unseen cone: police 52m ahead crossing,
eye 0, CLEAR.

HUD flash (P1-1): 0 flash frames in rAF samples (HUD visibility:hidden
from the Start task until landing fade at p>=0.92). Headless runs
~6fps, so samples are sparse; the fix is structural (class added in
startLevel in the same task as menu removal, transition:none while
hidden), not timing-dependent.

Intro dead time (P1-7): scale at 4.5s is 2.27 vs 2.79 at 5s and the
car is still arriving off-centre at 4.5s (round 01: 2.46 vs 2.80,
landed). HUD fade moved 88% -> 92%.

Changes by review item:
- P0-1 wedge/pier: root cause was the detail-layer feather (205m)
  fading inside the playable area, double-exposing backdrop fabric.
  Margin 175->245m, feather 205->60m (band now beyond the ~165m
  gameplay half-diagonal); detail ground fabric aligned to the
  backdrop downtown lattice (62x53m @ 60,-60, same hash); ground base
  matched to backdrop; pier roots moved to the water edge
  (shore-2, both bakes); promenade narrowed with segmented planting
  beds + pavement joints (no flat green band); filler buildings
  banned west of the promenade; buildings layer exempt from the
  shore punch so pier sheds/market are not straight-cut.
- P0-2 pursuer/cone: cone fill strengthened; cone boundary redrawn
  after buildings/top (dark under-stroke + bright edge, chase and
  unseen) so the edge survives rooftops; chase/visible police get a
  dashed locator ring and a close (<24m) unit redraws over the taxi
  overlap; badge candidates widened with side default.
- P1-1 HUD flash: see above.
- P1-2 rectangle/checkerboard: detail layers cross-fade in with dive
  scale (alpha ramp sc 0.32->1.17) so at altitude the backdrop is
  the city; non-downtown backdrop fabric jittered per cell; roofs
  desaturated; gold grid/arterials dimmed.
- P1-3 roofs: HVAC count/rotation/size/tone/vent position vary per
  building; grain x/y jitter independent (diamond tiling gone);
  seam phase per building; green/glass roofs desaturated toward
  blue-hour.
- P1-4 landmarks: Needle saucer 35->26m with longer legs, offset
  shadow, dim window band, weaker beacon; Great Wheel 34->26m,
  dimmer ring/spokes/halo; Pike Place Market moved to west of 1st
  Ave at Union (was 158m from the nearest street, invisible in
  gameplay) with PIKE PLACE MARKET sign band, striped awnings both
  edges, segmented roof — visible in intro and gameplay frames.
- P1-5 chase HUD: catch bar slimmer/higher; toast compact under it;
  AUTO cue hidden while seen (bottom pill = queue chip only);
  speedometer trait line hidden while seen; EXIT edge marker label
  shortened (locked state lives in the HUD pill); reward popups
  offset beside the car.
- P1-6 unseen cone still added.
- P1-7 landing motion: log-zoom mostly linear (0.78q+0.22
  smootherstep), position blends linear, rotation spread to 98%.
- P2: TAXI roof sign fits (measured font shrink); centre dashes
  trimmed 15m at junctions (no yellow L traces); menu map chips
  smaller with scroll fade; POI labels on dark pills; moored boats
  get shadow/wake and muted hulls.

Residual (builder-noted): market sign is large at gameplay zoom;
cone fill still occluded by roofs by design (edge carries it);
headless fps not representative; real-iPhone feel/fps unchecked.
