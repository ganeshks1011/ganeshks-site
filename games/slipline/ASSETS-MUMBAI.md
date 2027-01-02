# Slipline Mumbai — Asset Inventory (LLM Council)

## Implementation status (s20270101-22, city 2/13)

Built in `src/07d-mumbai.js` + named hooks in `src/07-render.js`
(Toronto template pattern): whole-peninsula backdrop plate
(Arabian Sea W, harbour E, Marine Drive arc + Queen's Necklace,
Bandra-Worli Sea Link, Bandra, rail bands, 3.3MB bake) with 5s
introZoom dive and MUMBAI caption; Gateway bespoke plan (dome,
4 turrets, arch, jetty, 26m) on harbour shore + generic Taj dome
silhouette (no logo), CSMT Gothic dome+shed, Rajabai clock
tower, Horniman Circle ring, Flora Fountain, Oval Maidan +
deco row; kaali-peeli corrected (black lower, yellow roof,
notchback sedan, 4-cyl), Mumbai Police white SUV yellow/blue
checkered + red stripe generic; IRC signs (shared blades/
signals/one-way/no-entry/STOP + Keep Left, GIVE WAY, 40
red-ring, green direction boards, red bus flags); archetypes
artDeco/colonialGothic/chawl/mumbaiHighrise; local trains
(purple/white generic EMU) + red BEST-style bus render-only;
no auto-rickshaws in Fort. Gates 17/17. Evidence
`loop/slipline-mumbai-assets/round-01/`.
Round 2 (s20270101-22, reviewer 5.6 gate fail -> builder
self-check 7.1, reviewer owed): organic jittered backdrop
fabric, smooth cosine coasts, lit Marine arc + Sea Link in
frame, caption pill clear of Colaba, Gateway dome centred on
arch, Taj stepped wings, CSMT arched facade + stabled rake,
Marine arc repainted over buildings, sign cull (smaller cap,
no blank/green blades, blue blades, off-kerb IRC, nothing on
greens, no direction boards), taxi black flanks, police
post-glasshouse white checker, backdrop fade to gameplay
scale (no intro-mid void), POI labels off for Mumbai.
Evidence `loop/slipline-mumbai-assets/round-02/`. Remaining
P1/P2: backdrop patchiness north, CSMT shed plainness,
monsoon mode, nakabandi, two-wheelers, iPhone verdict.

Date: 2027-01-01. Council lenses: buildings/landmarks/props,
roads/signs/infrastructure (IRC), vehicles (kaali-peeli/police),
lighting/audio/UI/FX/terrain, top-view districts.
Status verified against source in this folder (grep 2027-01-01).
No build in this pass — list only. Companion: ASSETS-SEATTLE.md
(structure followed), ASSETS-DELHI.md, ASSETS-BENGALURU.md.

## Verdict

Zero binary assets today: everything is procedural Canvas 2D
(`src/07-render.js` 10,827 lines, `src/07b-graphics.js` 432,
`src/07a-rain.js` 853), embedded OSM-derived data, DOM/CSS UI,
procedural WebAudio. Strength: 0 KB, licence-clean, city = data.
Risk: Mumbai identity is currently a theme row, not a place.

Current Mumbai in source: map `mumbai-fort` (`src/01a-city-maps.js`)
57 nodes / 107 edges, bounds 980x915 m, 5 level stubs (game expands
to 20), details 170 buildings / 80 POIs / 23 signals / 1 lamp /
31 trees / 14 parks / 0 water; theme `mumbai` (`src/01b-city-themes.js`)
driveSide left, white paint, landmarkKind `gateway`, signText
"FORT · COLABA", kaali-peeli player, white police SUV, siren/engine/
neon/roadblock colours, sat palette. Citation slip exists (section 14).

Biggest gaps, in order:
1. Landmark is false: Gateway drawn spawn-relative (40 m ahead +
   40 m side of level-1 start, `drawLandmark`), not at Apollo Bunder;
   code height 42 m vs real 26 m; same arch painter as India Gate.
   No harbour water at all (`details.water: []`, no `water` field),
   so Fort reads landlocked. P0.
2. Player car wrong: `kaaliMumbai` is a hatch (len .92) with yellow
   body / black cabin / yellow roof — inverted. Kaali-peeli is black
   lower, yellow upper/roof, notchback sedan silhouette. P0.
3. Signs/signals: physical furniture is Seattle-only
   (`isSeattleFurniture()` gates blades, one-way, do-not-enter, stop,
   yield, parking, bus stop, dynamic signals). Mumbai gets baked
   static signal symbols only; no IRC signs, no street blades. P0.
4. No moving traffic, no BEST bus, no two-wheelers; parked cars
   generic. South Mumbai has NO auto-rickshaws by permit — traffic
   set must not spawn autos here (identity rule, section 10). P0/P1.
5. No top-view backdrop/intro zoom (Seattle + Pondicherry only),
   no monsoon weather (rain module is Seattle-gated in feel/copy),
   `isIndia` in render actually means driveSide==left (also fires
   for London/Tokyo/Sydney) — rename/split before tuning. P1.

Scale conventions (keep, from Seattle): player 15.6x7.9 game-m;
major asphalt 26.4 m, minor 22.4 m; gameplay ~2.8 px/m at 390px.
Real IRC sign faces (600-900 mm) would be ~2px, so signs use
exaggerated 3-6 game-m faces. Facade extrusion capped ~56 CSS px,
world-locked NE lean, SE cast shadow. Left-hand traffic throughout:
keep left, overtake right, oncoming passes on the right (see Sources).

Priority: P0 readability/fairness/identity blocker, P1 major gain,
P2 polish.

---

## 1. Buildings

Have: generic OSM extruded building (170 footprints, levels where
baked, window grid, parapet, road-corridor clip), filler/fabric
blocks (denser/smaller for left-traffic cities via `isIndia`),
glass/concrete/brick/metal facade families hash-assigned, roof
materials incl. India tile rows, HVAC/penthouse clusters, storefront
band, POI neon labels (80 POIs: Eros Cinema, Asiatic Society,
Stock Exchange, banks, cafes — names real, facades generic).

Mumbai Fort fabric is specific: Victorian Gothic stone east of Oval
Maidan, Art Deco west/Marine Drive, neoclassical Horniman Circle
ring, Indo-Saracenic CSMT/museum, chawl/warehouses east, dense
low-rise bazaar lanes. None of that grammar exists yet.

| Asset | Status | Pri | Spec |
|---|---|---|---|
| Victorian Gothic institutional block | missing | P0 | 30-70x20-40 m, 3-6 lv; pointed-arch windows, turret/spire finial, stone buff/grey, steep roof band |
| Art Deco apartment/cinema block | missing | P0 | 20-45x15-30 m, 4-7 lv; rounded corner, horizontal banding, eyebrow shades, stepped parapet, name lettering band (generic) |
| Horniman Circle neoclassical ring segment | missing | P1 | curved facade following circle, colonnade ground floor, uniform cornice; garden + fountain centre |
| Chawl block | missing | P1 | 25-50x12-18 m, 3-5 lv; continuous balcony/gallery band every floor, external stair, water tanks, laundry dots |
| Bazaar/shophouse lane block | partial | P1 | 10-25 m frontage, 2-5 lv; sign board strip (Devanagari-look glyphs, no real brands), awning, AC boxes, wires |
| Bank/office tower (Nariman/Fort) | partial generic | P1 | 25-45 m sq, 12-30 lv; curtain wall or stone grid, podium, compound wall + gate |
| Warehouse/port shed (east, P D Mello) | partial | P1 | long gabled shed, loading doors, container stacks (colour only, no logos) |
| Hotel block (Colaba) | missing | P1 | porte-cochere, lit lobby, flag poles; generic, no Taj depiction copy beyond massing |
| Market hall (Crawford/Fort Market) | missing | P2 | arched hall, clock gable, stall awnings spilling to kerb |
| Temple/mosque/church small | missing | P2 | shikhara/dome/spire silhouette, forecourt; respectful generic, no deity imagery |
| Rooftop water tanks (black/white), dish, hoarding | partial | P1 | cylinder tanks are Mumbai skyline signature; billboard frame on arterial roofs |
| Compound wall + gate + watchman cabin | missing | P1 | 2-3 m wall band, sliding gate, small cabin; explains setbacks |
| Construction + crane, metro barricade works | missing | P1 | blue/white hoarding (generic), crane jib, debris netting colour |
| Balconies, grilles, AC outdoor units | missing | P1 | slab + railing lines, white AC boxes grid on facade |

Facade family is hash-assigned, not semantic. Fix: semantic
assignment from OSM `building=*`, `building:material/colour` +
district zone (section 15) — Gothic east of Oval, Deco west.

## 2. Landmarks (Mumbai)

Have: `gateway` plan arch (two piers, span bands, dome circle),
label GATEWAY, signText FORT · COLABA. That is all. It is placed
relative to spawn, floats on generic fabric, height 42 m in code.

Real: Gateway of India, Apollo Bunder, Colaba — 26 m yellow-basalt
Indo-Saracenic arch, central dome ~15 m across, four turrets,
harbour steps/jetty east, Taj Mahal Palace opposite west. It is
south-east of the Fort graph, on the water edge — the map's missing
water is why it cannot sit true today.

| Asset | Status | Pri |
|---|---|---|
| Gateway true position + harbour edge + jetty/ferry boats | wrong place, no water | P0 |
| Gateway bespoke plan (turrets, jali bands, dome, steps) | partial generic arch | P0 |
| CSMT terminus massing (Gothic, dome + turrets, train shed) | missing (POI text only) | P1 |
| Rajabai Clock Tower + University (85 m) | missing | P1 |
| Asiatic Society Town Hall steps + Horniman fountain | missing | P1 |
| Oval Maidan + Marine Drive crescent + Queen's Necklace lamps | missing/edge | P1 |
| Eros/Regal cinema Deco massing + marquee | POI label only | P2 |
| Flora Fountain, Kala Ghoda, BSE tower, RBI, High Court | missing | P2 |
| Taj dome silhouette (generic massing, no logo) | missing | P2 |
| Bandra-Worli Sea Link / coastal road (backdrop only) | missing | P2 |

Landmarks are depictions in scene, never markers/labels (standing
rule). Do not copy agency/hotel logos; massing + material only.
Playable-area tiers (review 2027-01-01): in-graph Horniman Circle,
Flora Fountain, Kala Ghoda, Asiatic Society, Eros/Regal; graph-edge
CSMT (north), Rajabai/Oval Maidan (west); backdrop-only unless the
crop is extended south-east — Gateway/Taj/harbour jetty and, west,
Marine Drive/Queen's Necklace/Sea Link. Do not shrink the Gateway
into the Fort graph to make it 'true position': either extend the
crop to Apollo Bunder or keep it on the harbour backdrop plate.

## 3. Road types and cross-sections

Have: major (26.4 m) / minor (22.4 m) only; edges 36 major / 71
minor; street names real (Shahid Bhagat Singh Marg, Veer Nariman
Road, Horniman Circle, P D Mello Road...); `onewayStreets` 20
entries as direction data, but edges carry `oneway: 0` — enforcement
is level-gated generic (L6+), rendering of one-way couplets absent.
Left lane offset + left-aware police pass shift exist (render only).

Fort reality: many one-ways, narrow lanes, footpaths encroached by
hawkers/parked two-wheelers, BEST bus stops, taxi stands, metro
(Aqua Line) entrances/vent shafts, harbour promenade east.

| Asset | Status | Pri | Spec |
|---|---|---|---|
| OSM class normalisation (primary..living_street) | partial | P0 | roadDims knows major/minor only; normalise + validate |
| One-way couplet rendering, left-traffic arrows | partial data | P0 | white arrows repeated, entry/exit signs (IRC, sec.6) |
| Narrow lane / galli (minor-minor) | missing | P1 | 12-16 m asphalt, no centre line, parked edge, shop spill |
| Divided arterial + median (P D Mello, SBS Marg) | missing | P1 | raised median, railing, median trees/lamps, U-turn gaps |
| Footpath + kerb + hawker edge | partial casing | P0 | readable footpath band, kerb paint, stall umbrellas (props, off carriageway) |
| Bus stop bay / taxi stand | missing | P1 | bay marking, shelter, queue railing; BEST red bus (sec.10) |
| Metro entrance / vent / station box (Aqua Line) | missing | P1 | stair headhouse, totem (generic M), vent grille |
| Harbour promenade / sea wall (east + Colaba) | missing | P0 | water, steps, railing, moored boats; fixes landlocked read |
| Parking lane: cars + two-wheeler rows | partial | P1 | angled/parallel bays, bike row glyphs, P sign (IRC blue) |
| Speed breaker (hump) + rumble | missing | P2 | white/black chevron hump across minor roads, warning sign |
| Roundabout / circle (Horniman, Flora Fountain) | partial graph | P1 | island disc, circulating arrows (clockwise? verify: left traffic circulates clockwise), fountain |
| Flyover / bridge deck (backdrop) | missing | P2 | deck + piers over arterial, shadow band |

## 4. Surfaces and markings (IRC:35)

Have: asphalt + wear/patches, white centre dashes (theme paint
white .55 — correct for India, not Seattle yellow), edge lines,
continental crosswalks, stop lines, skid marks. Generic, not IRC.

IRC:35-2015: white = lane/edge/centre (broken), stop, zebra,
arrows; yellow = restriction (no-parking kerb, no-overtaking
centre, median). Broken centre = overtaking allowed; solid =
discouraged/prohibited; double solid = absolute.

P0: zebra crossings (broad longitudinal stripes) at signalised
junctions instead of continental bars; stop line on left approach,
correct side for left traffic; direction arrows (straight/left/
right/U-turn) world-sized, repeated; edge lines trimmed at junctions.
P1: solid/broken centre by road class, yellow no-parking kerb +
no-overtaking centre on arterials, give-way dashed line + triangle,
hatched/chevron islands, BUS STOP / taxi bay text, parking bays.
P2: junction box hatch, speed roundel (40), manholes/drains,
pothole patches + monsoon waterlogging sheen, thermoplastic wear
(faded centre, fresh zebra contrast).

## 5. Junctions

Partial: graph node + 11.6 m disc; degree>=3 junctions exist in
data (23 OSM signals baked). Missing P0: kerb returns, readable
footpath corners, junction box geometry, pedestrian refuge.
Mumbai specifics P1: traffic constable podium/chowky at major
junctions (small raised disc + umbrella — iconic, generic),
channelising islands with yellow/black kerb stripes, free-left
slip lane (left turn slip is the Indian junction signature),
signal + zebra + stop-line bundle per approach, hawker corner
props kept off sightlines. P2: tactile paving, kerb ramps,
bollard rows at footpath corners.

Fairness note: free-left slips and islands must not create
unreadable sight-cone cuts; cone occlusion is building-based today.

## 6. Road signs (IRC:67 classes)

Almost all missing as physical assets (Seattle furniture gated
off). Exaggerated faces 3-6 game-m, post + SE shadow, text only
near/next junction. IRC:67-2012: Mandatory = circle (red ring/
white = prohibition, blue disc/white = compulsory), exceptions
STOP red octagon + GIVE WAY inverted triangle; Cautionary =
upward triangle, red border, white/yellow, black symbol;
Informatory = rectangle, blue (urban/facilities) / green
(direction) / yellow (diversion), white legend. Urban size
~600 mm, highway ~900 mm — exaggerate, keep shape/colour exact.

P0: street-name blades (blue/white or green/white municipal
style — verify BMC current; paired at major junctions, English +
Devanagari-look second line as glyph bars, real names from edges),
No Entry (red disc white bar), One Way, Compulsory Keep Left
(blue disc), STOP, GIVE WAY.
P1: No Parking / No Stopping (blue disc red border/cross),
speed limit 40 (red ring numeral), no U-turn / no right turn,
direction boards (Colaba, CSMT, Churchgate, Marine Drive —
green/blue rectangle, arrow + km), parking P (blue square),
bus stop flag, taxi stand, metro totem, diversion yellow board.
P2: cautionary triangles (pedestrian crossing, school, speed
breaker, narrow road), hospital/fuel/police informatory,
tourist brown signs, variable-message gantry on arterial.

Do not copy BMC/operator logos; shape/colour/text generic-original.

## 7. Signals and control

Partial: 23 baked static signal symbols, always-on, no pole/arm/
cycle. P0: approach-oriented heads on far corner (left traffic:
signal beyond junction on left + repeater), pole + horizontal
arm over lane, visual cycle R/A/G (no gameplay effect), countdown
timer box (Mumbai signals commonly show countdown — verify per
junction, generic numerals). P1: pedestrian signal + push button,
flashing amber late-night mode, physical camera pole/box (e-challan
camera), constable podium (sec.5). P2: signal cabinet, solar
blinker at minor junction, metro/rail signal (backdrop).

## 8. Waterfront and transit infrastructure

Have: nothing — no water, no promenade, no station. This is
Mumbai's biggest identity hole: Fort/Colaba is a harbour edge.
P0: harbour water east/south-east, sea wall, Gateway jetty +
ferry boats (generic), promenade railing/lamps.
P1: CSMT/Churchgate station entrances + taxi queue lanes, BEST
bus shelters (red/white generic), metro Aqua Line entrances,
local train backdrop (viaduct/track band + EMU silhouette,
purple/white generic — no logo), ferry/boat wake.
P2: port cranes/containers backdrop east, fishing boats,
lighthouse backdrop, sea-link silhouette far west.

## 9. Barriers and street furniture

Have: trees (31 OSM + procedural fill to ~195 for left-traffic),
parked cars, dumpsters/crates, roadblock barricade (theme red/
white; partial width vs 22-26 m road).
P0: full-width roadblock + cone taper + upstream IRC warning
sign; police barricade (movable steel barrier, yellow/black or
red/white generic — Mumbai nakabandi check-post look, no text
logo), cones.
P1: nakabandi set (barricade zigzag + constable podium + flood
light), jersey/median railing, footpath bollards, lamp pole/arm
(pools exist, pole missing), bus shelter, taxi stand sign,
hawker stall + umbrella, chai tapri cart, newspaper stall,
compound gates, metro railing, harbour railing/life ring.
P2: bins, post box (red), meters, scaffolding/bamboo, utility
poles/wires (dense overhead wire catenaries = Mumbai lane read),
benches, planters, flag poles, crowd dots at CSMT/Gateway,
pigeons at fountain (dots), stray dog silhouette (tasteful, static).

## 10. Vehicles

Universal parts (Seattle sec.10): body/cabin/wheels/mirrors/lights/
tyre marks/shadow, height in metres. Registry today ~34 entries;
only player + police drawn moving; bus/truck/van/ambulance/fire/
pickup are preview proportions; parked cars generic scale.

Have: kaali-peeli player (wrong, below), police SUV white/blue
stripe/red accent, POLICE roof, red/blue light bar, interceptor
variant colours, head/tail/brake, 2.5D lean, tyre marks player-only.
Engine theme 3-cyl (kaali-peeli petrol/CNG sedan is 4-cyl — fix).

Player P0 fix (verified inverted): kaali-peeli = black bonnet,
boot, doors and lower body; yellow roof and pillars/upper band
only — top view must read black nose/tail around a yellow cabin
roof, never a yellow body with black cabin. Notchback/compact
sedan (modern taxi fleet; Padmini retired Oct 2023 under 20-year
rule — heritage skin only if Ganesh asks), yellow commercial plate
(MH-01 on slip), TAXI roof sign, meter hint. Spec: base sedan
len ~1.0, heightM ~1.52. Livery origin: yellow top to spot, black
lower to hide grime (see Sources). Cool-cab blue/silver is a
1990s/legacy scheme: heritage/rare P2 only, not a current-fleet
default. App-cab white sedan alt P2
(no brand). Auto-rickshaw player: NO — autos barred south of
Bandra/Sion; Fort/Colaba is taxi territory. That absence is the
local specific; spawning autos here is an identity error.

Police: Mumbai Police patrol SUV P0 = Scorpio-N-class boxy SUV
(633 Scorpio N patrol SUVs inducted Feb 2026, replacing Bolero/
Sumo-era cars), white, yellow/blue checkered band + red stripe
(official Motor Transport tender wording: 'yellow, blue
(checkered) & red' reflective strip — not orange), generic POLICE
text, red/blue light bar, no crest/badge copy. Interceptor = same
SUV + roof board/camera bar P0; traffic motorcycle P1 (white
Pulsar-class bike, rider silhouette); Mobile One/Force van
nakabandi unit P1; unmarked sedan P2; tow truck P2.

Traffic (all missing moving) P0: hatch, sedan, SUV/crossover,
BEST city bus (solid red identity incl. current e-buses,
green EV plate variant, heightM 3.1), two-wheeler (motorcycle/
scooter — dominant Mumbai vehicle, missing entirely), parcel van.
P1: app cab, kaali-peeli NPC taxis, tempo/mini-truck, water tanker,
garbage compactor, ambulance. P2: e-rickshaw (suburbs only — keep
out of Fort), bicycle, handcart, school bus (yellow). Parked set
re-baked from same models P0, incl. two-wheeler rows.
Emergency/service P1/P2 as Seattle list, Indian colours generic.

Registry guards: police needs light bar; traffic never POLICE
roof word; black/yellow reserved for kaali-peeli player+NPC taxis;
yellow plate = commercial, white = private, green = EV (plate
colour is a readable asset at game scale — paint it).

## 11. Terrain, water, vegetation

Have: ground noise, asphalt, footpaths, parks (14 polygons),
street trees, landmarks, rooftop/facade detail. No water.
P0: harbour water + sea wall (sec.8), Oval/Horniman green read.
P1: monsoon puddles/waterlogging (sec.12), maidan grass + cricket
pitch strip, rain trees / palms / banyan canopy shapes (not Seattle
conifer), median planting. P2: beach only if map expands west,
mangrove edge backdrop, shrubs/hedges, pedestrians, construction
dressing, micro-props, hill (Malabar) backdrop silhouette.

## 12. Lighting, weather, FX (graphics12)

Have: fixed night grade + vignette/haze, lamp pools, headlight
pool/beam building-cut, light bar, sight cones occluded, neon POI,
window light, shadows, tyre smoke/skids, speed streaks, shake,
drift, popups, ghost, queued-turn arrow. Graphics module
(`07b-graphics.js`, ?gfx=0 off, reduced-motion aware) twelve
techniques: kerb contact AO, planar wet car reflection, volumetric
fog banks, emissive bloom halos, ACES-style split-tone grade,
fake normal-map flank shading, roughness specular, clear-coat band,
vector panel/mirror lines, film grain, peripheral motion streaks,
plus pre-existing noise tiles / silhouette shadows / wet roads /
extruded facade bevels. Perf contract: no shadowBlur, capped
counts, baked sprites — keep.

Mumbai tuning P1: monsoon mode (reuse rain system: streaks,
puddles, spray, reflections — but copy/seeding must not say
Seattle; heavier rain, waterlogged junction sheen, wiper-speed
streak angle), humid haze instead of fog banks (fog is wrong
default for Mumbai night; keep alpha low), sodium + white LED
lamp mix, neon sign glow stronger (bazaar), wet basalt/asphalt
darker. P2: lightning flash (gated, reduced-flash), exhaust haze,
sea mist at harbour edge, festival string lights (seasonal, off
by default). Protect cone readability + EXIT signal in all weather.

## 13. Audio (procedural WebAudio, no samples)

Have: player engine (per-city cylinders/idle/redline — fix Mumbai
to 4-cyl), wind, tyre scrub, exhaust pops, sirens x2 (230 m =
visibility, pan/Doppler/duck/yelp), UI stings, heat/radio/
roadblock/camera/garage cues, near-miss/drift, win/lose.
P1: ambient bed (harbour + traffic + distant local train),
monsoon rain audio, horn texture (sparse, never mask siren
direction — Indian traffic horn is identity but a fairness risk;
cap rate, low gain), BEST bus air-brake sigh (procedural noise).
P2: police engine, named SFX palette, volume sliders, haptics.
Stay procedural; samples only 48 kHz mono OGG <=64 kbps if added.

## 14. UI, HUD, slips, icons, fonts (units + slip)

Have: HUD, catch meter, compass, speedometer km/h (correct for
India — arc 0-165 km/h), queue chip, toasts, edge markers, police
badges, POI labels, menu/city picker/car preview, pause, how-to,
level cards, citation slip, route trace, daily/streak/ghost.
Mumbai slip (`CITATION_BY_THEME.mumbai`): Mumbai Police, Mumbai ·
Maharashtra, Traffic e-Challan, Challan No., Kaali-peeli taxi ·
MH-01-SL-1337, Traffic · PSI R. Patil, e-challan portal line,
₹ mult 10, en-IN grouping, speed "133 km/h in a 40 zone",
fines ₹2,000/5,000/500/1,000/750/400. Escaped = merit points.
Units: km/h, metres, ₹ — all correct; do not imperialise.

P1: share-image slip 1200x630 (text only today), SVG icon sprite
(text glyphs today), PWA manifest/icons, reduced-flash +
colourblind + siren-caption accessibility, slip vehicle line
update if player model changes, speed-zone line plausibility
(40 zone is right for Fort; 133 is playful — keep or scale to run).
P2: city thumbnail (harbour + Gateway plan), settings sheet,
credits, per-city OG. Fonts: system + Courier slip — keep 0 KB.
Devanagari on blades/signs: glyph-bar suggestion only unless font
subset budget approved; never fake-translate street names.

## 15. Top-view map (whole-city backdrop + zoom + districts)

Asset class of its own (Seattle sec.15). Mumbai today: no backdrop
plate, no intro zoom (`introZoom` unset), generic fabric beyond
graph, no water — dive would land in a landlocked grid.

District fabric to bake (original art, OSM geometry, no satellite
tiles — standing licence decision): Fort grid + Horniman Circle,
Kala Ghoda, Oval Maidan green + Deco west edge, Churchgate/CSMT
rail bands north, Colaba Causeway spine south, Gateway + harbour
east/south-east, Marine Drive crescent west backdrop, Nariman
Point towers south-west, port sheds east. Road hierarchy by zoom:
city = SBS Marg / Veer Nariman / P D Mello / Marine Drive only;
district = + collectors; street = full graph + IRC markings.

| Asset | Status | Pri | Spec |
|---|---|---|---|
| Whole-city backdrop plate (peninsula tip) | missing | P1 | harbour E/SE, Back Bay W, maidans, rail bands; palette satellite-derived, original art |
| Zoom layer stack 5 s dive | missing | P1 | reuse Seattle LOD bands; caption MUMBAI; no tap-skip; reduced-motion instant |
| Gameplay map match | missing | P0 if built | Gateway/harbour/Oval land on gameplay features; screenshot pair verify |
| Shoreline/water | missing | P0 | harbour curve + sea wall + jetty; water tone vs land every zoom |
| District fabric | partial generic | P1 | Gothic/Deco/neoclassical/chawl zones, roof tone per district |
| Landmark plan depictions | partial arch | P1 | Gateway, CSMT, Rajabai, Oval, Horniman — plan silhouettes, never markers |
| Bake tiles / memory | risk | P0 | tiled bake, canvas <=64 MB, slices <50 ms, freed on city switch; iPhone fps gate |

Gate: do not fan out backdrop to all cities before Seattle bake
budget + iPhone fps pass (Seattle sec.15). Mumbai is candidate #2
after Toronto template proof, or first India proof — Ganesh call.

## 16. Data model additions

Edge: roadClass (OSM), lanes, laneUse, median, parking, busStop,
taxiStand, surface, bridge, layer, oneway (per-edge, not street
name), freeLeft, hawkerEdge. Node: junction type, control
(signal/constable/none), signal phases, streetBlades, circle.
Details: signs (IRC kind), signals with approach bearing, metro
entrances, water polygon, district zone per building.
Signs/signals deterministic from graph, not random. Rename
`isIndia` (driveSide) vs true India-city flag; traffic spawn table
per city with forbidden classes (Mumbai Fort: no auto-rickshaw).

## 17. Build order (capped loops, one defect class each)

1. Identity P0 bundle: kaali-peeli sedan fix (colours/shape/4-cyl),
   Gateway true place + harbour water + bespoke plan, rename isIndia.
2. IRC furniture bundle: blades/No Entry/One Way/Keep Left/STOP/
   GIVE WAY + zebra/stop-line/arrows + dynamic signals (generalise
   Seattle furniture, IRC painter set; reuse for Delhi/Bengaluru).
3. Traffic v1: hatch/sedan/SUV/BEST bus/two-wheeler/van moving +
   parked re-bake + plate colours; no autos in Fort.
4. District buildings: Gothic/Deco/Horniman/chawl/bazaar + tanks/
   hoardings/wires; semantic facade assignment.
5. Transit/waterfront: CSMT/Churchgate entrances, BEST shelters,
   metro entrances, jetty/ferries, promenade.
6. Monsoon + ambience + horn texture; graphics12 Mumbai tuning.
7. Share slip image, icons, PWA, accessibility.
8. Top-view backdrop + dive (after bake/fps gate); P2 richness.

Do not: copy licensed vehicle/sign artwork, police/hotel/operator
logos or crests; ship satellite tiles; spawn autos in South
Mumbai; depict Padmini as current fleet; claim realism from staged
frames — iPhone playtest is the gate.

## Sources (web research, 2027-01-01)

- IRC:67-2012 road signs: Mandatory circle (red ring prohibition,
  blue disc compulsory), STOP octagon, GIVE WAY inverted triangle;
  Cautionary upward triangle red border; Informatory rectangle
  blue/green/yellow; urban ~600 mm, highway ~900 mm
  — https://www.carsugam.com/knowledge/car-basics/traffic-signs-india-shapes-colours-and-signs-drivers-misread
  and https://gateiit.in/gate-ce/syllabus/transportation-engineering/traffic-signs
- IRC:35-2015 road markings: white lane/edge/centre/stop/zebra/
  arrows, yellow restriction/no-parking/no-overtaking; broken vs
  solid centre meaning — https://infralens.in/code/IRC-35-2015
  and https://www.saferoad.in/knowledge/traffic-rules
- Left traffic: Motor Vehicles (Driving) Regulations 2017 reg.4
  keep left, oncoming passes right; overtake right
  — https://indiankanoon.org/doc/164893636/
- Kaali-peeli: black-and-yellow Mumbai taxi, Padmini era ended
  30 Oct 2023 (20-year limit, last registered 29 Oct 2003);
  40,000+ black-yellow cabs remain, newer models
  — https://www.carandbike.com/news/goodbye-padmini-last-of-mumbais-iconic-kaalipeeli-premier-cabs-goes-off-the-road-3209943?amp=1
  and https://en.wikipedia.org/wiki/Premier_Padmini
- Autos barred island city south of Bandra/Sion; Fort/Colaba =
  taxi/bus/metro — https://www.mumbaibusinesstravel.com/blog/auto-rickshaws-mumbai-where-they-can-go/
  and https://mumbaisafari.com/blog/how-to-get-around-mumbai-local-metro-bus-taxi-ferry-first-timers
- Gateway of India 26 m, Apollo Bunder Colaba, Indo-Saracenic,
  dome ~15 m, completed 1924 — https://www.machupicchu.org/gateway-of-india-mumbai-complete-visitors-guide.htm
  and https://hiddenroutes.in/monuments/gateway-of-india-mumbai
- Victorian Gothic + Art Deco Ensembles UNESCO 2018, 94 buildings,
  Oval Maidan centre, Gothic east / Deco Marine Drive west
  — https://www.pib.gov.in/PressReleasePage.aspx?PRID=1537242&lang=2&reg=3
  and https://en.wikipedia.org/wiki/The_Victorian_and_Art_Deco_Ensemble_of_Mumbai
- BEST buses red/white identity — https://bestpedia.in/author/bestadmin/page/3/
  and https://dsource.in/dcontent/idc-archive/collection/view-pdf.php?file=doc%2Fidc-sunil-p3-presentation.pdf
- Number plates: yellow/black = commercial, white/black = private,
  green = EV (MoRTH S.O. 2339(E) 2020)
  — https://www.autocarindia.com/auto-features/car-number-plate-colours-in-india-explained-439999
- Mumbai Police livery/model: official Motor Transport tender,
  yellow/blue-checkered + red reflective strip
  — https://mumbaipolice.gov.in/files/Tender/663.pdf
  633 Scorpio N patrol SUVs inducted Feb 2026
  — https://www.mumbaimirror.com/mumbai/18-03scorpio-39736
- Kaali-peeli black body/yellow roof, yellow top for visibility,
  black lower hides grime — https://www.imptmumbai.in/blogs/kaali-peeli-taxis/
- Gateway of India, Maharashtra Tourism (official)
  — https://maharashtratourism.gov.in/spotlights/the-gateway-of-india/
- OSM licence ODbL, attribution "© OpenStreetMap contributors"
  (standing, see ASSETS-SEATTLE.md Sources). No satellite tiles.
