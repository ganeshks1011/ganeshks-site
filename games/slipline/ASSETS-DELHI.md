# Slipline Delhi — Asset Inventory (LLM Council)

Date: 2027-01-01. Council lenses: buildings/landmarks/props,
roads/signs/infrastructure (IRC), vehicles (auto/police),
lighting/audio/UI/FX/terrain, top-view districts.
Status verified against source in this folder (grep 2027-01-01).
No build in this pass — list only. Companion: ASSETS-SEATTLE.md
(structure followed), ASSETS-MUMBAI.md, ASSETS-BENGALURU.md.

## Build status

Built s20270101-23, round-2 reviewer-6.2 fix s20270101-25
(city 3/13, Toronto/Mumbai template): India Gate piers/open
arch slot on axis (no TV), Rashtrapati wings+dome, Parliament
ring no central dome, intro frame/fabric/archetype/trees,
CP park, Red Fort interior, sign cull, smaller auto,
metro/bus framed. Builder self-check 7.2, re-review owed.
07e-delhi.js whole-city backdrop + 5s intro (Yamuna/bridges,
ring roads, CP circles, Kartavya axis), CP colonnade/Central
Park in-graph, India Gate/Rashtrapati/Parliament/Red Fort
generic true-site backdrop, green-yellow autoDelhi, white PCR
MPV, IRC signs, cpColonnade/lutyensStone/delhiMarket
archetypes, metro render-only edges + trains, DTC/cluster
buses. Builder self-check 7.0 no P0; independent reviewer +
iPhone verdict owed. Remaining: fog/smog, nakabandi,
two-wheeler/e-rickshaw traffic, hawker props.

## Verdict

Zero binary assets today: everything is procedural Canvas 2D
(`src/07-render.js` 10,827 lines, `src/07b-graphics.js` 432,
`src/07a-rain.js` 853), embedded OSM-derived data, DOM/CSS UI,
procedural WebAudio. Strength: 0 KB, licence-clean, city = data.
Risk: Delhi identity is currently a theme row, not a place. The
playable graph is Connaught Place; the landmark is India Gate,
~3 km south-east — conflating them is the core defect.

Current Delhi in source: map `delhi-cp` (`src/01a-city-maps.js`)
56 nodes / 94 edges, bounds 980x919 m, 5 level stubs (game expands
to 20), details 170 buildings / 80 POIs / 10 signals / 2 lamps /
47 trees / 10 parks / 1 water polygon; theme `delhi`
(`src/01b-city-themes.js`) driveSide left, white paint,
landmarkKind `indiagate`, signText "CONNAUGHT PLACE", green-yellow
auto player, white police SUV, siren/engine/neon/roadblock colours.
Citation slip exists (section 14).

Biggest gaps, in order:
1. Landmark false: India Gate drawn spawn-relative (40 m ahead +
   40 m side of level-1 start, `drawLandmark`), inside CP, with the
   identical arch painter as Mumbai Gateway. Height 42 m in code is
   correct; place, context (Kartavya Path axis, lawns, hexagon) and
   material (red/buff Bharatpur sandstone) are absent. CP itself —
   the actual map — has no colonnade asset. P0.
2. Signs/signals: physical furniture is Seattle-only
   (`isSeattleFurniture()`); Delhi gets 10 baked static signal
   symbols, no IRC signs, no blades, no Radial Road numbering. P0.
3. No moving traffic: no DTC bus, no two-wheelers, no e-rickshaw,
   no cycle-rickshaw; parked generic. Player auto is right vehicle,
   needs shape/livery refinement (section 10). P0/P1.
4. CP geometry: Inner/Middle/Outer Circles + 7 Radial Roads are in
   street names (Outer 8, Inner 8, Middle 5 edges) but render as
   generic major/minor roads; Central Park, colonnades, Palika
   Bazaar, Rajiv Chowk metro entrances missing. P0/P1.
5. No top-view backdrop/intro zoom, no winter fog/smog tuning
   (graphics fog exists but untuned), `isIndia` means driveSide==
   left (also London/Tokyo/Sydney) — rename/split. P1.

Scale conventions (keep): player 15.6x7.9 game-m; major asphalt
26.4 m, minor 22.4 m; gameplay ~2.8 px/m at 390px. IRC sign faces
exaggerated 3-6 game-m. Facade extrusion cap ~56 CSS px, NE lean,
SE shadow. Left-hand traffic: keep left, overtake right.

Priority: P0 readability/fairness/identity blocker, P1 major gain,
P2 polish.

---

## 1. Buildings

Have: generic OSM extruded building (170 footprints), filler/fabric
(denser for left-traffic via `isIndia`), hash facade families,
roof materials incl. India tile, HVAC clusters, storefront band,
POI neon (80: PVR Plaza, Palika Bazaar, Haldiram's, banks, cafes).

CP fabric is one strong idea repeated: two-storey white Georgian
colonnade rings (Inner Blocks A-F, Outer G-N/P), Middle service
ring, radial cuts, Central Park. Beyond CP: Lutyens bungalow/
institutional stone, Janpath/Bangla Sahib/Hanuman precincts,
government office slabs, market blocks. Generic hash facades
destroy the ring read — semantic assignment is P0 here.

| Asset | Status | Pri | Spec |
|---|---|---|---|
| CP colonnade ring segment (Inner/Outer) | missing | P0 | curved white facade, arched colonnade ground floor, uniform 2-storey cornice, shopfront glow; follows circle geometry |
| Middle Circle service block | missing | P1 | plainer rear facade, loading, parking court, Palika Bazaar entry mound/sign (generic) |
| Central Park | partial parks | P0 | circular green, paths, fountain/flag pole (generic pole, no flag copy detail), metro vent/entrance ring |
| Lutyens institutional stone block | missing | P1 | sandstone buff/red, chajja cornice, jaali screen band, dome/chhatri finial, compound + lawn |
| Government office slab (Sansad/Janpath side) | partial generic | P1 | stone grid, podium, security cabin + barrier |
| Market/shop block (Janpath, Palika edge) | partial | P1 | sign strip, awning, stall spill, AC boxes |
| Hotel tower (CP outer) | partial generic | P2 | podium + tower, porte-cochere, generic |
| Gurudwara Bangla Sahib massing | missing | P1 | white walls, golden dome silhouette, sarovar rectangle; respectful generic, no religious imagery detail |
| Hanuman Mandir / Jantar Mantar massing | missing | P2 | temple shikhara / masonry instrument shapes, forecourt |
| Bungalow + compound (Lutyens edge) | missing | P2 | low pitched roof, deep verandah, hedge + gate, big trees |
| Rooftop tanks, hoardings, metro vent | partial | P1 | black tanks, billboard frame, vent grille |
| Construction + crane, metro works | missing | P1 | hoarding, crane, netting |
| Balconies, grilles, AC units, wires | missing | P1 | facade clutter layer |

## 2. Landmarks (Delhi)

Have: `indiagate` plan arch, label INDIA GATE, signText CONNAUGHT
PLACE. Spawn-relative placement, generic dark fill, dome circle
(India Gate has no dome — canopy is separate, east). Wrong in
three ways: place, painter shared with Gateway, dome.

Real: India Gate 42 m red/buff sandstone arch, eastern end of
Kartavya Path (ex-Rajpath), hexagonal plaza, lawns/canals, canopy
east, National War Memorial rings. CP is ~3 km NW. Options:
(a) backdrop-only India Gate on Kartavya axis south-east in
top-view (sec.15), CP colonnade as gameplay landmark; (b) move
graph. (a) is correct scope. Ganesh call if India Gate must be
in gameplay frame — then label map honestly as CP + backdrop.

| Asset | Status | Pri |
|---|---|---|
| CP colonnade + Central Park as gameplay landmark | missing | P0 |
| India Gate true axis in backdrop (Kartavya Path, lawns, canopy) | wrong place/painter | P0 |
| India Gate bespoke plan (stepped piers, no dome, plaza hexagon) | partial generic | P1 |
| Rajiv Chowk metro entrances (8 gates, generic totem) | missing | P1 |
| Jantar Mantar instruments, Hanuman Mandir, Bangla Sahib dome | missing | P2 |
| Rashtrapati Bhavan / Parliament silhouette (backdrop west) | missing | P2 |
| National flag pole Central Park (pole only) | missing | P2 |

Depictions in scene, never markers/labels. No crests/logos.
Playable-area tiers (review 2027-01-01): in-graph CP colonnade
rings, Central Park (above Rajiv Chowk station) + Palika Bazaar
entries, Hanuman Mandir precinct (west), Janpath spine (south);
graph-edge Gurudwara Bangla Sahib (west) and Jantar Mantar
(south, Parliament Street); backdrop-only India Gate/Kartavya
Path lawns/canals (south-east, ~3 km) and Rashtrapati Bhavan/
Parliament (west). A CP crop that shows India Gate in-frame is
geographically false however well painted.

## 3. Road types and cross-sections

Have: major/minor only (20 major / 74 minor edges); names real
(Outer/Inner/Middle Circle, Radial Road 1-7, Janpath, Panchkuian,
Baba Kharak Singh Marg, Hanuman Road, Bangla Sahib Road);
`onewayStreets` 13 entries, edges `oneway: 0`; left lane offset +
pass shift exist. Note 26 edges named "residential" (unnamed OSM)
— blade/sign data must suppress class-names as street names. P0
data hygiene (same in Mumbai "secondary", Bengaluru "residential").

CP reality: circulating one-way rings (verify direction per ring
before painting arrows — left traffic, do not guess), radial
entries, wide footpaths/colonnade, parking courts in Middle
Circle, metro gates, bus stops on Outer Circle/Janpath.

| Asset | Status | Pri | Spec |
|---|---|---|---|
| Ring road cross-section (Inner/Outer) | missing | P0 | circulating arrows, colonnade footpath one side, park/block other, parking bays |
| Radial road entry/exit | partial graph | P0 | channelising island, free-left slip, give-way bundle |
| OSM class normalisation | partial | P0 | major/minor only today |
| One-way rendering + IRC signs | partial data | P0 | arrows + No Entry/One Way at ring entries |
| Wide avenue + median + lawn (Janpath/Kartavya backdrop) | missing | P1 | median, railing, avenue trees, cycle track |
| Footpath + colonnade edge | partial casing | P0 | covered walkway band, columns rhythm, shop glow |
| Parking court (Middle Circle) | missing | P1 | bays, boom barrier, P sign, parked rows |
| Bus stop / auto stand / taxi stand | missing | P1 | bay, shelter, queue; DTC bus sec.10 |
| Metro entrance/vent (Rajiv Chowk) | missing | P1 | stair headhouse, totem generic, railing |
| Cycle track / e-rickshaw lane edge | missing | P2 | green band, glyph |
| Speed breaker, rumble | missing | P2 | chevron hump + cautionary sign |

## 4. Surfaces and markings (IRC:35)

Have: asphalt/wear, white dashes (correct), edge lines,
continental crosswalks, stop lines, skids. Generic.
IRC:35: white lane/edge/centre/stop/zebra/arrows; yellow
restriction/no-parking/no-overtaking/median; broken vs solid centre.

P0: zebra at ring/radial crossings, stop line left approach,
circulating + direction arrows (ring direction verified, not
assumed), edge trim at junctions, suppress class-name blades.
P1: solid/broken centre by class, yellow kerb no-parking on
rings, give-way dashed + triangle at radial entries, hatched
islands, BUS STOP/auto-stand text, parking bays, junction box.
P2: speed roundel 40/50 (verify CP limit), manholes, dust/sand
edge accumulation (Delhi road edge read), faded paint contrast.

## 5. Junctions

Partial: node + disc; 10 OSM signals. CP junctions are ring/radial
T and Y merges, not four-ways — Seattle corner logic will not
transfer directly. P0: kerb returns, footpath/colonnade corners,
refuge islands, merge geometry readable at speed. P1: constable
podium, channelising island yellow/black kerb, free-left slip,
signal+zebra+stop bundle, metro gate props off sightlines.
P2: tactile paving, bollards, cycle crossing.

## 6. Road signs (IRC:67)

Missing as physical assets (Seattle-gated). Faces 3-6 game-m.
IRC:67: Mandatory circle red-ring/blue-disc, STOP octagon, GIVE
WAY inverted triangle; Cautionary upward triangle; Informatory
rectangle blue urban / green direction / yellow diversion.

P0: street blades (Inner Circle/Rajiv Chowk, Outer Circle/Indira
Chowk, Radial Road N, Janpath... English + Devanagari-look glyph
bar), No Entry, One Way, Keep Left, STOP, GIVE WAY.
P1: No Parking/Stopping, speed limit, no U-turn (ring-relevant),
direction boards (India Gate, New Delhi Station, Janpath, Sansad
Marg — arrow + km), parking P, bus stop, auto stand, metro totem,
diversion. P2: cautionary (pedestrian, school, breaker),
hospital/police informatory, tourist brown, VMS gantry.
No DMRC/agency logos; generic totem + text only.

## 7. Signals and control

Partial: 10 baked static symbols. P0: far-corner heads (left
traffic), pole/arm, R/A/G cycle visual only, countdown box
(common Delhi — generic numerals). P1: ped signal, flashing
amber, e-challan camera pole, constable podium. P2: cabinet,
solar blinker, metro signal backdrop. Ring junctions may be
unsignalised merges — do not signalise every node (Seattle
degree>=3 rule is wrong for CP); use OSM signal points + class.

## 8. Waterfront and transit infrastructure

Have: 1 stray water polygon (likely sarovar/fountain artefact —
verify, do not render as lake). No Yamuna in CP graph (correct —
river is east backdrop only). P1: Rajiv Chowk metro entrances/
vents, DTC bus shelters, auto/e-rickshaw stand, New Delhi station
direction backdrop north, Kartavya Path lawns/canals backdrop
south-east with India Gate. P2: Yamuna + bridges far-east backdrop,
metro viaduct backdrop (CP is underground — no viaduct in graph).

## 9. Barriers and street furniture

Have: trees 47 OSM + fill, parked cars, dumpsters, roadblock
(theme orange/white, partial width).
P0: full-width roadblock + cones + IRC warning; police barricade
nakabandi set (steel barrier zigzag, generic).
P1: median railing, footpath bollards, lamp pole/arm, bus shelter,
auto stand sign, hawker/tea stall, book stall (Janpath), compound
gates, metro railing, Central Park benches/planters.
P2: bins, red post box, scaffolding, utility poles/wires, flag
poles, crowd dots CP/Janpath, pigeons, stray dog static.
Delhi avenue trees are identity: large canopy (jamun/neem-like
generic broadleaf), not conifer, not palm.

## 10. Vehicles

Universal parts + height-in-metres (Seattle sec.10). Registry
~34, player+police only moving, parked generic.

Have: green-yellow auto player (`autoRickshaw` len .86 wid .90
heightM 1.75, single headlight, green body/dark cabin/yellow roof),
police SUV white/red stripe/blue accent POLICE roof red/blue bar,
interceptor colours, engine 3-cyl (auto is typically single-cyl
4-stroke CNG — sound spec fix, section 13).
Livery correct in principle: Delhi autos green-yellow since 1998
Supreme Court CNG order (black-yellow before). Refinements P0/P1:
yellow roof + green lower read at top view (roof dominates — check
screenshot: roof yellow, body green band visible), black soft-top
rear section variant, meter/stand hint, yellow commercial plate
DL-1R on slip, driver/passenger silhouettes subtle. E-auto variant
green plate P2. Do not add brand badges.

Police: Delhi Police PCR MPV P0 = white Ertiga-class MPV
specifically (32 PCR MPVs flagged off Jun 2026; Innova is the
senior/highway variant, not the CP patrol default), red + blue
side stripes, generic PCR 112 / DELHI POLICE text, red/blue bar,
MPV glasshouse — current generic SUV shape is too tall/boxy.
Interceptor P0, traffic motorcycle P1, police van P1, unmarked
P2, tow P2, pink/white Women PCR variant P2 (never the default).
No crest copy.

Traffic missing moving P0: hatch, sedan, SUV, DTC bus (green
non-AC / red AC) AND orange cluster bus (non-AC; blue AC/electric
variant) — orange cluster buses are ~half the city fleet, a
green/red-only set is incomplete — two-wheeler, e-rickshaw (slow,
distinct silhouette), auto NPCs, black-and-yellow Delhi taxi NPC
P1 (black body, yellow top, CNG green stripe; distinct from the
green-yellow auto and from Mumbai kaali-peeli by stripe/plate). P1: app cab, tempo, water tanker,
garbage, ambulance, cycle-rickshaw (old-city edge, slow).
P2: bicycle, handcart, school bus, electric bus green plate.
Parked re-bake P0 incl. two-wheeler rows, Middle Circle courts.
Plate colours: yellow commercial / white private / green EV.

## 11. Terrain, water, vegetation

Have: ground noise, parks 10, trees, generic fabric. P0: Central
Park circular green + CP ring green read, avenue tree canopy.
P1: Kartavya lawns backdrop, dust haze ground tone (pale, dry —
sat palette already warmest of three), sarovar rectangle if
Bangla Sahib built. P2: Yamuna backdrop, ridge silhouette west,
shrubs, pedestrians, construction dressing. No beach/hill in graph.

## 12. Lighting, weather, FX (graphics12)

Have: night grade, lamp pools, headlight cut, light bar, cones,
neon, windows, shadows, smoke/skids/streaks/shake/drift/ghost.
Graphics module twelve: kerb AO, planar wet reflection, fog
banks, bloom, ACES split-tone, normal-map flank, roughness
specular, clear-coat, panel lines, grain, motion streaks +
existing noise/shadow/wet/extrude. ?gfx=0, reduced-motion aware.

Delhi tuning P1: winter fog/smog mode is the one city where fog
banks are identity — but cap alpha so cones/EXIT stay readable,
warm-grey smog tint not blue fog, lamp halos larger, signal glow
bloom; summer dust haze variant; monsoon rain reuse (copy not
Seattle). Heat shimmer P2 (day only — game is night, skip unless
time-of-day lands). Protect fairness: fog must never hide police
inside siren radius differently from visibility rule.

## 13. Audio

Have: engine per-city, wind, scrub, pops, sirens 230 m pan/
Doppler/duck, stings, cues, win/lose. Fix auto engine: single-
cylinder putter (low idle, high roughness) vs current 3-cyl.
P1: ambient bed (CP traffic + metro rumble underground hint +
distant train), horn texture sparse/capped, DTC bus brake,
e-rickshaw whine (traffic, quiet). P2: police engine, sliders,
haptics. Procedural only; horn never masks siren direction.

## 14. UI, HUD, slips, icons, fonts (units + slip)

Have: HUD/catch/compass/speedometer km/h correct, queue, toasts,
markers, badges, POI labels, menu/preview, pause, how-to, cards,
slip, trace, daily/streak/ghost.
Delhi slip: Delhi Police, NCT of Delhi, Traffic Challan (note:
others say e-Challan — harmonise or justify), Challan No.,
Green-yellow auto-rickshaw · DL-1R-SL-1337, PCR · SI A. Khan,
e-challan portal line, ₹ mult 10 en-IN, 133 km/h in 40 zone,
fines as Mumbai. Units km/h/m/₹ correct.

P1: share slip image, SVG icons, PWA, accessibility (reduced
flash/colourblind/siren captions — fog mode needs caption parity),
slip doc-type consistency. P2: city thumbnail (CP rings plan —
strongest thumbnail of three), settings, credits, OG.
Devanagari glyph-bar only unless font budget approved.

## 15. Top-view map (backdrop + zoom + districts)

Today: no backdrop, no intro zoom, generic fabric, India Gate
in CP. District fabric to bake (original art, OSM, no satellite):
CP rings + Central Park centre, radial spokes, Janpath south to
Kartavya Path axis + India Gate SE, Sansad/Rashtrapati west
backdrop, New Delhi station north, Bangla Sahib/Hanuman/Jantar
Mantar precincts, Lutyens green/bungalow texture south, Yamuna
far east edge. Hierarchy: city = rings/radials/Janpath/Kartavya;
district = + collectors; street = full graph + IRC markings.
The rings are the top-view identity — if rings do not read at
city zoom, backdrop fails.

| Asset | Status | Pri | Spec |
|---|---|---|---|
| Backdrop plate (CP + Kartavya axis) | missing | P1 | rings centre, axis SE to India Gate, green Lutyens south |
| Zoom stack 5 s dive | missing | P1 | Seattle LOD reuse, caption DELHI, no skip |
| Gameplay match | missing | P0 if built | rings/park/radials land true; screenshot pair |
| District fabric | partial generic | P1 | colonnade white rings vs stone vs green vs market |
| Landmark plans | wrong arch | P1 | India Gate axis, CP park, domes — silhouettes only |
| Bake/memory/fps | risk | P0 | tiles <=64 MB, slices <50 ms, iPhone gate |

Gate: Seattle bake/fps first; Toronto template proof per council
plan before fan-out (Seattle sec.15).

## 16. Data model additions

Edge: OSM class, lanes, median, parking, bus/auto stand, surface,
oneway per-edge, ringId/radialId, circulating direction verified.
Node: junction type (ring merge/T/Y/four-way), control, phases,
blades. Details: IRC signs, signal bearing, metro gates, district
zone. Suppress class-name streets ("residential") in labels.
Rename `isIndia`; traffic spawn table (Delhi: autos+e-rickshaws
allowed, unlike Mumbai Fort).

## 17. Build order

1. Identity P0: CP colonnade + Central Park, India Gate out of
   gameplay to backdrop axis (or bespoke + honest placement),
   class-name label suppression, rename isIndia.
2. IRC furniture: blades/No Entry/One Way/Keep Left/STOP/GIVE WAY
   + zebra/arrows/ring circulation + signals from OSM points.
3. Traffic v1: hatch/sedan/SUV/DTC bus/two-wheeler/auto/e-rickshaw
   + parked re-bake + plates; auto player refinement + engine.
4. District buildings: Lutyens stone, market, Bangla Sahib,
   metro entrances, parking courts.
5. Fog/smog + ambience/horn; graphics12 Delhi tuning.
6. Share slip, icons, PWA, accessibility.
7. Top-view backdrop + dive after gate; P2 richness.

Do not: copy logos/crests (DMRC, Delhi Police, DTC), ship satellite
tiles, place India Gate in CP, signalise every ring merge, claim
realism from staged frames — iPhone gate.

## Sources (web research, 2027-01-01)

- IRC:67 signs (mandatory/cautionary/informatory, shapes/colours)
  — https://www.carsugam.com/knowledge/car-basics/traffic-signs-india-shapes-colours-and-signs-drivers-misread
  and https://gateiit.in/gate-ce/syllabus/transportation-engineering/traffic-signs
- IRC:35 markings (white/yellow, broken/solid)
  — https://infralens.in/code/IRC-35-2015
- Left traffic reg.4 — https://indiankanoon.org/doc/164893636/
- Delhi auto green-yellow: 1998 Supreme Court CNG order, livery
  change from black-yellow — https://adda-india.com/en/articles/auto-rickshaw/
  and https://suzutravels.com/rickshaw-in-india/
- India Gate 42 m, Kartavya Path east end, Lutyens, 1931
  — https://dmnorth.delhi.gov.in/tourist-place/bhubaneswar/
  and https://coolestcities.com/delhi/connaught-place/
- Connaught Place: Inner/Middle/Outer Circles, 7 Radial Roads,
  white Georgian colonnade, Central Park, Rajiv Chowk metro below
  — https://tripguideindia.com/attractions/connaught-place
  and https://www.re-thinkingthefuture.com/rtf-architectural-reviews/a8627-colonial-architecture-in-delhi/
- DTC buses green non-AC / red AC; cluster buses orange non-AC /
  blue AC, ~half the fleet — https://buspe.app/guides/dtc-vs-cluster-buses
  and Delhi Planning (official) DTC + Cluster scheme
  — https://delhiplanning.delhi.gov.in/sites/default/files/Planning/12._transport.pdf
- Delhi black-and-yellow-top taxis, Transport Dept notification
  — https://transport.delhi.gov.in/sites/default/files/transport_data/trrs32_0.pdf
- CP colonnaded Georgian rings / Central Park above Rajiv Chowk /
  Kartavya Path to India Gate, Delhi Tourism (official)
  — https://delhitourism.gov.in/dt/delhi_delicacies/connaught_place.html
  https://delhitourism.gov.in/entertainment/central_park.html
  https://delhitourism.gov.in/dt/explore_the_city/rajpath.html
- Delhi Police PCR 112 white MPVs red/blue lights (2026 induction)
  — https://www.facebook.com/DelhiPoliceOfficial/posts/pfbid0bMWuNSciCCFfEmXQNbidQJ4MQU34v7zsByY2rFjcEQ3qWWXsh6aq3R5gKp9Ndfzal
- Plates yellow commercial / white private / green EV
  — https://www.autocarindia.com/auto-features/car-number-plate-colours-in-india-explained-439999
- OSM ODbL attribution; no satellite tiles (ASSETS-SEATTLE.md).
