# Slipline London assets (city 7/13, ASSETS-LONDON.md)

Goal: London reaches per-city identity: whole-city top-view 5s
zoom intro (Mayfair/Soho graph centre, Thames south with
bridges/boats/embankments, Westminster generic clock tower
h96 + palace frontage + Victoria Tower north bank, observation
wheel h135 south bank, twin-tower bridge h65 east, dome h111,
shard, Buckingham/Mall, Trafalgar, BT Tower, Hyde/Green/
St James's/Regent's parks, garden squares), Georgian stucco /
London stock brick / Regent stone / Soho shopfront terrace
archetypes, iconic black cab (amber TAXI sign, yellow rear /
white front plates), Met-style police estate (urban half-
Battenburg single row, interceptor full-Battenburg two rows,
rear yellow-orange chevrons, reversed bonnet POLICE, blue bar
and blue-only wash, no crest, no pattern double-livery), UK
road language (zebra + zig-zags + Belisha beacons, yellow box,
double yellow/red kerbs, bus lane + legend, cycle lane, ASL,
give-way, left-lane stop lines, 20 roundels), UK signs (20 mph
roundel, Westminster white nameplate black capitals red W1,
blue one-way, give-way triangle, bus stop flag, taxi rank,
green direction fingerpost, generic red-bar UNDERGROUND tube
entrance, red+amber signals), red double-decker + ambient
black cab + white van render-only, speedometer mph, left-hand
traffic. Original procedural art only: no roundel artwork, no
crest/cypher, no brand shopfronts, OSM attribution.

Mode: capped, sequential after Vegas round-2 P0, deploy
explicit files/hunks only (shared worktree). Builder depth-2
cannot spawn reviewer: builder self-check only, independent
reviewer + iPhone owed to coordinator.
Version claimed: s20270101-32 (-31 taken by car-synth deploy).

Lessons applied from the start: seam LOD feather 128m +
ground/cell/apron/fabric/filler tone matched to backdrop
(#45484c), landmarks opaque true-site recognisable plan, no
target rings/labels (POI labels suppressed), backdrop fabric
organic jitter never on Thames/parks/squares, signs culled
readable (street scale only, text on 3 nearest junctions,
mews/place blades culled, never on squares/parks/Thames via
lonOnGreen), caption pill honest screen-space validator
(Vegas round-2 lesson), signals OSM/major-major cull tightened
for London density, police flank post-glass, transit rotation
camPhi-ang, left-hand lane offset.

Acceptance:
- introZoom on, 5s, caption LONDON, backdrop Thames/parks/
  Westminster/wheel/twin towers, bake <64MB.
- Clock tower north bank h96, wheel south bank h135, twin
  towers east h65, dome h111, Westminster >700m from graph.
- Black cab; Met half/full Battenburg + chevrons, blue only.
- UK signs/markings as above; OXFORD ST blades; speedo mph.
- Archetypes stucco/stockBrick/regentStone/sohoShopfront
  assigned, no other-city leak.
- Red bus + black cab + tube render-only, sim untouched.
- npm test green; 390px screenshots; no other-city regression.

## Score history
- Round 1: builder self-check 7.0/10, no P0 (independent
  reviewer + iPhone owed), s20270101-32, gates 26/26 shared
  worktree, evidence round-01/evidence/01..11-390.png, hold
  p0.08. Fixed in-round: Westminster moved north off the
  Thames (was in the water), frame widened 2400->2700 so twin
  towers not cropped, theatre marquees shrunk from bus-sized
  dotted slabs to small blades, bus roof red not white slab,
  kerb paint quieter, signal cull tightened (123 heads),
  backdrop fabric larger/calmer, road LOD lodSea includes
  London + Las Vegas (intro graph web). Bake 2.1MB, 12 slices,
  max slice ~60ms headless. Archetypes stucco37/stock36/
  regent31/soho52/generic14, no leaks.
  P1 backlog: hold fabric still busy, dome reads as grey disc
  at intro, police POLICE flank small at gameplay scale,
  terrace facades mostly roof-read top-down, rain not in this
  pass, iPhone fps/feel owed.
- Round 02 (P1 crop/deadband/STOP): portrait frame, heroes pulled
  in, backdrop extended, STOP octagon -> give-way. Builder
  self-check evidence round-02/; reviewer + iPhone owed.
