# Round 03 evidence — s20261231-15

Builder fixes for round-02 REVIEW (7.9 ITERATE). No builder score.

Capture: headless Chromium, 390x844, deviceScaleFactor 2, mobile/touch,
local server, no page errors in final capture runs. Gameplay stills are
staged on real streets with the sim frozen (phase `playing`, `update`
held) so HUD/speedometer match live play; camera snapped heading-forward
at zoom 1. Intro stills pin `introZoom.t0` to p = 0/.3/.6/.9/.999 and
hold the steppers, so screenshot latency cannot drift the dive; the
swipe card is hidden in frozen stills (it shows after real landing).

## Staging

- `gameplay-downtown.png` — L1, taxi on 4th Avenue south of Spring St,
  CLEAR, police parked far SE off-screen.
- `gameplay-waterfront.png` — L1, taxi on Alaskan Way by the piers,
  CLEAR. Bottom chip names the queued route street (Spring St), as in
  round 02.
- `gameplay-pikeplace.png` — L1, taxi on 1st Avenue below Pike Place
  Market, CLEAR.
- `gameplay-unseen-cone.png` — L1, taxi on 1st Avenue, patrol car 61m
  away on Seneca St heading SW, eye 0, CLEAR. Cone searched over all
  directed edges for a fully-on-screen bounding box (x 118-313,
  y 456-720 at 390x844) with the taxi outside the cone angle; cone edge
  is clipped by the blocks on the left.
- `gameplay-unseen-clipped.png` — L1, taxi on 4th Avenue, patrol car
  48m ahead heading NE, eye 0, CLEAR; cone exits the top-right frame.
- `gameplay-chase.png` — L3 staged: taxi on 3rd Avenue, police 51m
  behind in chase, eye 1, SEEN / EXIT LOCKED, catch 32%, FEINT +40
  popup, AUTO on. Same staging as round 02.

## HUD-flash proof (`hud-flash-samples.json`, `intro-video.webm`)

Real-time run, no frozen pins: headless Chromium 390x844 dsf1 (timing
run; stills are dsf2), CPU throttling 4x via CDP, menu bakes pre-warmed
4s, sampler on every rAF, click dispatched in-page at t=0.
11 samples during the intro, median frame 591ms, intro wall 5103ms,
0 flash frames before the landing fade. Mutation log: first body-class
change is `intro-zoom` with HUD `visibility:hidden;opacity:0` in the
same batch as menu-off; `intro-landing` makes HUD visible at opacity 0,
then it fades in. Headless frame rate is far below a real iPhone: this
proves the class/visibility sequence on every frame the sampler got,
not device fps or feel. iPhone check still owed.

## What changed (by round-02 item)

- P0 unseen cone: fill roughly doubled, edge 2.8px with dark
  under-stroke redrawn over rooftops, apex glow redrawn over rooftops,
  locator ring on every on-screen police unit (pale blue unseen),
  police roof text counter-rotated screen-up.
- P1 Pike: sign band/letters ~46% smaller, irregular lit/dim/dark
  skylight bays, desaturated awnings, floating pink Showbox rectangle
  removed (label kept).
- P1 intro seam: detail cross-fade widened and started later, graph
  streets fade in with the detail layer during the dive, backdrop and
  detail fabric cells jittered in size/offset as well as tone, wider
  detail edge feather.
- P1 waterfront: furnished promenade (planting, path, pavement, rail,
  riprap/foam, structured beds, lamp rhythm) narrowed to fit between
  shore and Alaskan Way, shore-light falloff on the water, boats at
  boat scale with hull/cabin/mast/shadow/wake, OSM pier-shed footprints
  west of the shoreline no longer baked as rooftops in the bay.
- P1 roofs: height-scaled drop shadows, stronger parapet inner shadow
  and cap, alley tone matched to street, large pale roofs sat down and
  subdivided into inset panels, two-tone tree canopy, helipad disc
  removed.
- P1 chase HUD: BREAK SIGHT word dropped (chevron kept), no badge pills
  while seen, EXIT/garage/chase markers icon+distance only, catch bar
  reads `CATCH nn%` only, queue chip hidden while seen unless a turn is
  queued, seen vignette reduced so cone fill no longer washes pink over
  rooftops (fill stays under the buildings layer).
- P2: menu city row smaller with a scroll chevron, garage circle faded
  until hunted, SEATTLE caption smaller, Great Wheel spokes dimmed,
  stadium greens dimmed, speedometer trait line removed, park canopy
  toward blue-hour.

## Residuals

- iPhone feel/fps unchecked; headless only.
- Market roof is still a large brown mass in frame (footprint/zoom),
  now segmented and desaturated.
- Garage dashed circle can still appear without its P sign when the
  sign is off-screen; it is faded until hunted.
