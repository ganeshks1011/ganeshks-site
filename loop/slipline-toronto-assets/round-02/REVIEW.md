# Toronto assets round 02 — BUILDER SELF-CHECK (not independent)

Independent reviewer round 01: 6.6/10, no P0. This round fixes
its P1 list before Delhi inherits the template. Builder is
depth-2 and cannot spawn a reviewer: fresh independent reviewer
owed to coordinator, plus Ganesh iPhone verdict.

Evidence: evidence/01..10-390.png, report.json, capture.cjs.
Validator ok, furniture ok (blades 103, signals 186).

P1 dispositions:
- Streetcar derailed black -> FIXED. Root causes: route built by
  sorting nodes by x (diagonal segments across blocks), rotation
  camPhi+ang (cars use camPhi-heading), lane offset on the outer
  rail on the left. Now: edge-chain route with collinear branch
  choice, right-hand track centre 2.325m, ~30m red/white Flexity
  (white roof, red skirts, bellows, cab ends). Validator gates
  every route segment is a real edge + track-centre offset.
  Evidence 02/03: car aligned on the rails, red/white.
- City Hall/Royal York vanish at gameplay -> FIXED. sc<1.7/2.2
  cutoffs removed (also banks/Flatiron); landmarks paint an
  opaque site suppressing generic fabric. Bank crowns inset-only
  at gameplay after evidence showed full slabs covering the road.
  City Hall: grid-rotated twin arcs + council saucer + square/
  pool/paving. Royal York: pitched copper bands, stone border/
  dormers/turrets (first pass read as a tennis court, reworked).
  Evidence 04/05 at gameplay zoom.
- CN target rings -> FIXED. Pale concrete concentric, one thin
  dark window band, faint seams, no red/cream rings, backdrop
  disc to match. Evidence 01/07.
- Union slab -> FIXED. Vaulted trainshed (5 bands, glazed
  strips, ribs, ridge), limestone headhouse + colonnade +
  pediment, ballast rail fan with sleepers + two green/white
  consists, backdrop plan to match. Evidence 01/06.
- Harbourfront void -> FIXED. Two world-aligned (62m grid, no
  camera swim) condo/park/parking rows with podiums/roof plant,
  quay tree row, marina slips + hulls, CN/Rogers plaza with
  walkways/tree ring. Evidence 07/08.
- Blades -> FIXED. Toronto blue (#104a8a), mixed case via
  bladeTextFor ("King St W", "Richmond St E"); placement and
  validator share it; Seattle/Mumbai uppercase unchanged.
  Evidence 09/10 (text readable at player junctions).
- Backdrop checker -> FIXED. Fabric cells jittered, hashed
  insets, subdivided 1/2/4 roofs, tones damped, park/lot cells
  filled, waterfront elongated slabs. Evidence 01.

Builder score: 7.6/10, no P0 found. Still short of 9: north
fabric reads as tiny houses at intro scale, CN pod still
concentric-disc at distance, harbourfront slabs are plain
roofs, no TTC/GO variants or winter palette, iPhone fps/feel
unproven.

Verdict (builder): SHIP candidate, no P0; coordinator reviewer
and Ganesh iPhone verdict still owed.
