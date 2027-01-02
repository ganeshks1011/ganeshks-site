# Slipline Chennai assets (city 5/13, Bengaluru template)

Goal: Chennai reaches Toronto/Mumbai/Delhi/Bengaluru per-city
identity: whole-city top-view 5s zoom intro (Bay of Bengal +
Marina Beach arc east, wide sand, promenade lamps, Cooum river,
Anna Salai diagonal, MRTS coastal line, Metro Blue on Anna
Salai, Metro Green west), true-form/true-site landmarks
(Chennai Central red-brick headhouse + clock tower + platforms
and Ripon Building white block + clock tower + corner domes
north-east backdrop, Fort St George star walls on the coast,
Marina lighthouse on the sand south-east with beam over the
Bay, Kapaleeshwarar stepped gopuram + tank south; in-graph LIC
slab, Thousand Lights five domes + twin minarets, Spencer
podium/atrium, Indo-Saracenic heritage frontage), iconic
yellow-black auto with black canopy, Greater Chennai Police
white SUV (red/blue accents, matte-black side wrap, 112 +
Tamil glyph bar, no crest), Tamil/English generic signs
(bilingual blades + direction boards, glyph bar never fake
translation), Anna Salai slab / Indo-Saracenic / Triplicane
house archetypes, MRTS + metro render-only + trains, MTC buses
mixed fleet with route-board colours. Original procedural art
only, no logos/crests, OSM attribution.

Mode: capped, local verify, deploy explicit files/hunks only
(shared worktree: music lane in 08/gates, verge/bloom lanes).
Builder depth-2 cannot spawn reviewer: builder self-check only,
independent reviewer + iPhone owed to coordinator.
Version claimed: s20270101-28.

Lessons applied from the start (not as later fixes): seam LOD
feather wired in round 1 (detail-layer alpha cross-fade,
128m bake feather smoothstep, ground/cell/apron/fabric/filler
tone matched to backdrop land+roof values, gate asserts both),
landmarks opaque at all zooms on true site, recognisable plan,
no target-ring domes/lighthouse (single highlight arc, red
chord band, offset lamp), backdrop fabric organic
jitter/canopy variance (no checker, never in sea/on sand),
signs culled readable (street scale only, text on 3 nearest
junctions, blank/class blades culled incl. "Side street",
never on sand/sea/park green), caption pill clear of
landmarks (frame bottom fabric/sea), no POI labels,
intro-mid backdrop continuity, mid-zoom archetypes only
(no Seattle leak), canopy trees from mid-dive, signals
OSM/major-major cull, police flank bands post-glass.
Transit rotation is camPhi-ang (world-to-screen y-flip);
camPhi+ang put the Anna Salai bus across the road.

Acceptance:
- introZoom on, 5s, caption CHENNAI, backdrop Bay/Marina arc/
  Cooum/MRTS/metro/landmarks, bake <64MB.
- Central >1200m from Anna graph, Ripon west of Central, Fort
  on coast, lighthouse on Marina sand, LIC/Thousand Lights
  in-graph. No labels.
- Yellow-black auto, black canopy, yellow plate, 3-cyl;
  GCP white SUV red/blue + black wrap + 112 + glyph bar.
- IRC signs shared + direction boards Tamil/English generic,
  blue metro flag, auto/bus/no-parking; ANNA SALAI blades.
- Archetypes annaSalaiSlab/indoSaracenic/triplicaneHouse
  assigned, no Toronto/Mumbai/Delhi/Bengaluru leak; rain-tree
  canopy not conifers.
- MRTS + Metro Blue/Green render-only + trains, MTC buses,
  fade near player, sim untouched.
- npm test green; 390px screenshots intro/gameplay/landmark/
  car/police; no other-city regression.

## Score history
- Round 1: builder self-check 7.1/10, no P0 (independent
  reviewer + iPhone owed), s20270101-28, gates 20/20 shared
  worktree (19 + Chennai; music lane test present, not
  staged), evidence round-01/evidence/01..11-390.png.
  Fixed in-round: in-graph landmarks shrunk ~35% into blocks
  + roof texture (flat boards covering roads), lighthouse
  target-eye redesigned (red chord band, offset lamp),
  Central/Ripon corner domes + clocks shrunk (bone read at
  city scale), bus route ordered along street axis, transit
  rotation camPhi-ang (bus across road), "Side street" class
  blades culled. Bake 3.8MB, max slice ~57ms headless.
  Furniture signals 54 heads, blades 74 culled to text on 3
  nearest junctions. Archetypes slab110/indo45/triplicane90/
  generic35, no leaks. Seam: no detail rectangle in intro
  hold/mid evidence (feather + tone match from start).
  P1 backlog: mid-dive filler roof regularity south-west,
  Thousand Lights/Spencer flat-slab read at gameplay scale,
  Central/Ripon clock read at city scale, iPhone fps/feel.
- Round 2: reviewer 6.0 P0 fix, s20270101-30, builder
  self-check 7.3/10 no P0 (independent re-review + iPhone
  owed), gates 24/24 shared worktree, evidence
  round-02/evidence/01..11-390.png. Fixes: intro frame
  tightened 2550x4550 -> 2200x3900 + landmark exaggeration
  taper (u 1.12 at city scale) so Central/Ripon/Fort/
  lighthouse/Thousand Lights read in the hold, not icons;
  lighthouse is a banded tapered SHAFT (cheShaft, gallery+
  lamp+cap, beam from lamp) in backdrop and scene, never a
  disc/eye; Central form+fabric (trainshed ribs, two stabled
  trains, platforms, arched facade, roof ridges/skylights/
  tile texture, EVR street + fabric blocks crowding south,
  backdrop clearing tightened); Ripon hollow wings round a
  courtyard, verandah arches, porch, street+fabric south;
  Thousand Lights shrunk 96x68 -> 80x56 with courtyard/
  prayer-hall split and twin minaret shafts (cheMinaret:
  plinth, balcony, onion cap, finial), Spencer shrunk
  84x58 -> 70x48 with atrium grid both ways, parking rows,
  twin back towers, porte-cochere. Intro-mid timing: capture
  freezes exact p (dur stretched, p/scale recorded in
  report.json: hold p0.025 sc0.179, mid p0.50 sc0.654,
  landing p0.92 sc2.34) instead of wall-clock drift at
  headless fps. Local commit only per brief: at start main
  was ahead 3 (car-synth r1/r2 + Vegas s29 not-deployed);
  during the round the share-poster lane committed 729f62f
  (index already s20270101-30) and main reached origin/main,
  so the push blocker cleared - coordinator to push.
