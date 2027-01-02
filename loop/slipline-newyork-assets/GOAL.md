# Slipline New York assets (city 8/13, ASSETS-NEW-YORK.md)

Goal: New York reaches per-city identity: whole-Manhattan top-view
5s zoom intro (Midtown graph centre, Hudson west + East River east
with piers/bridges/Roosevelt Island, Central Park + reservoir north
on the grid axis, harbour/Battery south), generic Empire State
h381 + Chrysler crown h319 true-site, Times Square bowtie on the
Broadway diagonal + Herald Square, Grand Central/Park Ave viaduct,
Rockefeller slab, Bryant Park + library, Flatiron/One WTC/statue
backdrop south, deco setback / brownstone row / glass skyscraper /
Broadway theatre archetypes, iconic yellow medallion taxi SUV
(checker flanks, roof TAXI, medallion disc), NYPD-style white SUV
(two blue stripes + blue POLICE, red/blue bar, no shield), US road
language (one-way avenue lane paint + arrows, red bus lanes + BUS
ONLY, green protected bike lane, ladder crosswalks, don't-block-
the-box hatch, Park Ave median, Broadway plaza pavers), US signs
(SPEED LIMIT 25 MPH, green blades 5 AV / W 42 ST, parking-regulation
stack NO STANDING, bus-lane sign, subway entrance green globes,
taxi stand, guide signs), blue/white city bus + articulated
crosstown + ambient yellow taxi + black livery SUV render-only,
speedometer mph, right-hand traffic, slip dept full name.
Original procedural art only: no billboard ads, no agency shield,
no transit logos, OSM attribution.

Mode: capped, sequential after London city 7/13, deploy explicit
files/hunks only (shared worktree). Builder depth-2 cannot spawn
reviewer: builder self-check only, independent reviewer + iPhone
owed to coordinator.
Version claimed: s20270101-33 (-32 London).

Lessons applied from the start: seam LOD feather 128m + ground/
cell/apron/fabric/filler tone matched to backdrop (#3e4248),
landmarks opaque true-site recognisable plan, no target rings/
labels (POI labels suppressed), backdrop fabric organic jitter
never on rivers/Central Park/plazas, signs culled readable
(street scale only, text on 3 nearest junctions, never on
rivers/park/plazas via nycOnGreen), caption pill honest
screen-space validator, signals OSM/major-major cull, police
flank post-glass, transit rotation camPhi-ang, right-hand lane
offset.

Acceptance:
- introZoom on, 5s, caption NEW YORK, backdrop Hudson/East River/
  Central Park/Empire/Chrysler, bake <64MB.
- Empire h381 south edge, Chrysler h319 east of Park, Times
  Square on Broadway diagonal, Central Park north of graph.
- Yellow checker medallion taxi SUV; NYPD white/blue two stripes.
- US signs/markings as above; W 42 ST / 5 AV blades; speedo mph.
- Archetypes decoSetback/brownstoneRow/glassSkyscraper/
  broadwayTheatre assigned, no other-city leak.
- Bus + ambient taxi + livery render-only, sim untouched.
- npm test green; 390px screenshots; no other-city regression.

## Score history
- Round 1: builder self-check 7.0/10, no P0 after fixes
  (tower ellipse slabs -> opaque rect setbacks capped taper,
  sign/marking/panel scale caps, fabric greyer/quieter).
  Gates 27/27. Backdrop bake 2.3MB, 12 slices, max 68ms.
  Archetypes decoSetback 51 / brownstoneRow 33 /
  glassSkyscraper 24 / broadwayTheatre 38 / generic 24.
  Furniture blade 96 signal 77 oneWay 37 doNotEnter 38.
  P1 remaining: landmark slabs still pale/large at district
  zoom, backdrop fabric plank-like, Bryant/Park trees blobby.
  Independent reviewer + iPhone verdict owed to coordinator.
