# Slipline Las Vegas assets (city 6/13, Chennai template)

Goal: Las Vegas reaches Toronto/Mumbai/Delhi/Bengaluru/Chennai
per-city identity: whole-city top-view 5s zoom intro (desert
valley corridor, lit Strip spine, I-15 west, Spring Mountains
west + Sunrise ridge east, dry washes, golf green, airport
south-east), generic neon pylon signs (CASINO/HOTEL/SHOW/
DINING/STARS only, never a casino brand; OSM POI labels
suppressed for the same reason), true-form/true-site landmarks
(Sphere LED disc east at Sands h112, fountain lake west at
Flamingo, half-scale tower replica east opposite, observation
wheel east, generic tall tower with pod far north h350 +
downtown canopy vault beyond, pyramid + beam / castle turrets /
blank diamond welcome sign south), casino podium / resort
tower / parking garage archetypes, boulevard median + palms +
fence ticks, monorail guideway + stations + trains east
(render-only), Deuce-style double-decker + stretch limo,
iconic yellow checker cab, LVMPD black-and-white SUV (black
hood/fenders/trunk, white doors + roof, generic POLICE/911,
red/blue bar, no badge, gold interceptor stripe dropped),
US signs in mph (SPEED LIMIT 35 MPH, backlit green street-name
boxes with block plaques, green guide signs, monorail/bus
flags, speedometer mph via theme units). Original procedural
art only, no logos/brands, OSM attribution.

Mode: capped, local verify, deploy explicit files/hunks only
(shared worktree: car-synth/music/verge/bloom lanes).
Builder depth-2 cannot spawn reviewer: builder self-check only,
independent reviewer + iPhone owed to coordinator.
Version claimed: s20270101-29.

Lessons applied from the start (not as later fixes): seam LOD
feather wired in round 1 (detail-layer alpha cross-fade, 128m
bake feather smoothstep, ground/cell/apron/fabric/filler tone
matched to backdrop desert + roof values, gate asserts both),
landmarks opaque at all zooms on true site, recognisable plan,
no target rings (Sphere dot matrix, wheel offset hub), backdrop
fabric organic jitter (no checker, never on Strip corridor/
I-15/airport/mountains/lake), signs culled readable (street
scale only, text on 3 nearest junctions, resort service-drive
blades culled incl. brand-ish names, never on lake/pool/golf),
caption pill clear of landmarks (frame bottom desert), no POI
labels, intro-mid backdrop continuity, mid-zoom archetypes
only (no Seattle leak), signals OSM/major-major cull, police
flank bands post-glass. Transit rotation is camPhi-ang.

Acceptance:
- introZoom on, 5s, caption LAS VEGAS, backdrop desert/Strip/
  I-15/mountains/tower/pyramid/airport, bake <64MB.
- Sphere east h112, lake west, tower replica east, wheel east,
  tall tower >1500m north backdrop, canopy beyond it,
  pyramid/welcome south. No labels, no brands (gate greps).
- Yellow checker cab; LVMPD black-and-white, white doors/roof.
- US signs: SPEED LIMIT 35 MPH, name boxes + block plaques,
  guide/monorail/bus; S LAS VEGAS BLVD blades; speedo mph.
- Archetypes casinoPodium/resortTower/parkingGarage assigned,
  no Toronto/Mumbai/Delhi/Bengaluru/Chennai leak.
- Monorail + Deuce + limo render-only, fade near player,
  sim untouched.
- npm test green; 390px screenshots intro/gameplay/landmark/
  car/police; no other-city regression.

## Score history
- Round 1: builder self-check 7.2/10, no P0 (independent
  reviewer + iPhone owed), s20270101-29, gates 24/24 shared
  worktree (incl. car-synth lane tests, not staged), evidence
  round-01/evidence/01..12-390.png. Fixed in-round: pylon faces
  + Sphere/wheel/tower oversized at intro and gameplay (scale
  now tracks dive, capped; pylon faces hidden below street
  scale, backdrop glow carries intro), floating marquee bulb
  rows removed, fountain lake opaque in scene layer over OSM
  footprints in the water + smoother outline, east-service
  filler step back to 26 (checker regularity), intro corridor
  fabric gap narrowed + parcel shadow/graph-edge softened (no
  hard detail rectangle), tower pod/Sphere halo boosted for
  intro read. Bake 2.6MB, max slice ~65ms headless. Furniture
  signals 74 heads, blades 58 culled to text on 3 nearest
  junctions. Archetypes podium67/tower51/garage23/generic29,
  no leaks. Speedometer 64 mph in landing evidence.
  P1 backlog: intro graph core still darker than backdrop
  fabric (reads as city core, no hard seam), mid-dive filler
  regularity east of Koval, signal head density on the Strip,
  iPhone fps/feel, Seattle/NYC/London mph speedo (units hook
  ready, LV only this pass), boulevard one-way data audit
  (ASSETS-LAS-VEGAS sec.3) untouched - gameplay, not assets.
- Round 2 (with London city 7/13, s20270101-32): P0 fix first
  in same capped loop. Caption: frame centre y650->460 so
  welcome diamond/pyramid/castle clear the LAS VEGAS pill
  (probe: welcome screen y733 under pill top740 before, ~698
  after, ~35px clearance); validator now honest screen-space
  (390x844 fit, pill top740) instead of the formula that passed
  while the diamond rendered under the pill. Monorail guideway:
  elevated beam + pier cross-bars + stations redrawn in transit
  layer above extruded buildings, below trains (was ground
  layer only, buried by resort fabric, train flew over roofs).
  Also road LOD lodSea now includes Las Vegas + London (graph
  web at intro hold). Evidence round-02/evidence/01..02-390.png
  hold p0.07 sc0.165. Builder self-check no P0; independent
  reviewer + iPhone owed.
