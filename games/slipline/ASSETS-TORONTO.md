# Slipline Toronto — Asset Inventory

Date: 2027-01-01. Structure follows ASSETS-SEATTLE.md sections 1-17.
Status verified against source in this folder (grep + data parse,
2027-01-01).

## Implementation status (s20270101-21, template city; round-02 P1 fixes)

Built in `src/07c-toronto.js` + named hooks in `src/07-render.js`:
whole-city backdrop plate (lake/islands/Gardiner/rail/Union/
Rogers/CN/City Hall/grid, 3.6MB bake) with 5s introZoom dive and
TORONTO caption; CN Tower true form (hex shaft, main pod, SkyPod,
antenna, 553m) at true site SW of Front/John, Rogers dome, Union
shed/headhouse, Royal York, King/Bay bank crowns, City Hall,
Flatiron; streetcar tracks/poles/stop flags on King/Queen/
Dundas/Spadina, red 5-section Flexity render-only (fades near
player), King transit tint/diamonds/mandatory-turn signs; Ontario
signs (Toronto blue mixed-case blades, one-way, do-not-enter, STOP, MAXIMUM
40 km/h, transit flags, PATH/subway totems) + shared mast-arm
signals; building archetypes on (bankTower/glassCondo/
brickWarehouse + shared, deciduous trees); orange/green generic
taxi, white red/blue police SUV, km/h. Gates 16/16. Evidence
`loop/slipline-toronto-assets/round-01/`. Round-02 (independent reviewer 6.6, no P0; P1s fixed before Delhi
inherits the template): streetcar route is an edge chain (was
x-sorted nodes = diagonal derailment), rotation camPhi-heading,
right-hand track centre 2.325m, red/white Flexity roof (was black
glass); City Hall/Royal York/bank/Flatiron zoom cutoffs removed,
landmarks paint an opaque site suppressing generic fabric (bank
crowns inset-only at gameplay so no slab covers the road); CN pod
pale concrete concentric, no red target rings; Union vaulted
trainshed bands + glazed strips, limestone headhouse/colonnade/
pediment, ballast rail fan with two consists; harbourfront two
world-aligned condo/park/parking rows + quay trees + marina slips
+ CN plaza; blades Toronto blue mixed-case via bladeTextFor;
backdrop fabric jittered/subdivided/damped, waterfront slabs
elongated (no checkerboard). Validator gates on-rails segments,
track centre and blade standard. Evidence
`loop/slipline-toronto-assets/round-02/`. Remaining P2: TTC/GO
vehicle variants, winter palette, iPhone fps/feel verdict.

## Verdict

Toronto is the second-oldest city and the closest to Seattle parity:
real OSM downtown graph, bespoke theme, citation slip, tuning per
level. It is still a recolour of the generic renderer, not a Toronto
system: no streetcars, no King transit priority, no PATH/Union
identity, CN Tower drawn with the Space Needle tripod painter and
placed spawn-relative instead of at its true site, no top-view intro.

Current implementation (verified):
- Map `toronto-downtown` in `src/01-maps-themes.js`: 66 nodes,
  107 edges (72 major, 35 unclassed), bounds 1043 x 1057 game-m,
  Spadina W to Bond/Victoria E, Elm/Dundas N to Front/Spadina S.
  Streets: University, Bay, Yonge, York, Simcoe, John, Peter,
  Spadina; Dundas, Queen, Richmond, Adelaide, King, Wellington,
  Front. 5 levels, police 2-6, par 46-70 s, per-level tuning.
- Details: 280 buildings (0-75 levels), 130 POIs, 73 signals,
  47 lamps, 266 trees, 40 parks, 3 water polys + Lake Ontario
  backdrop polygon south. One-way data: Adelaide E, Richmond W,
  Wellington W, Elizabeth S, Simcoe S, York N.
- Theme `toronto`: driveSide right, yellow centre paint, signText
  "YONGE ST", landmarkKind `cntower`, player `torontoCab`
  orange body / green roof sedan, police white SUV, blue stripe,
  red accent, red/blue light bar. No `introZoom` (Seattle only).
- Slip: Toronto Police Service, Provincial Offence Notice,
  CAD $, 133 km/h in a 40 zone — units correct for Canada.
- Speedometer is km/h globally: correct here, wrong in US cities.

Biggest gaps, in order:
1. Streetcar system absent: King/Queen/Dundas/Spadina tracks,
   red Flexity cars, King transit-priority cross-section. This is
   Toronto's single most recognisable street asset.
2. CN Tower wrong shape (tripod saucer shared with Space Needle),
   wrong height in code (340 vs real 553.3 m), spawn-relative
   placement, no Rogers Centre / Union Station / rail corridor.
3. Signs/signals: Seattle-only physical sign system
   (`isSeattleFurniture()` gates blades/signs); Toronto gets none.
   Ontario Traffic Manual (OTM) standard not represented.
4. No top-view map/intro zoom; lake is a flat polygon, no
   waterfront, Gardiner, islands, or rail lands.
5. Vehicles: police SUV shape right, livery generic; no TTC bus,
   no GO train, ambient traffic is the global 10-car deck.

Scale conventions: as Seattle (player 15.6x7.9 game-m, major
asphalt 26.4 m, minor 22.4 m, signs exaggerated 3-6 game-m,
facade extrusion capped ~56 CSS px, world-locked NE lean).
Priority: P0 readability/fairness/identity blocker, P1 major
gain, P2 polish.

---

## 1. Buildings

Have: generic OSM extruded buildings (280 footprints, real
levels), archetype facade painters (awning, podium, parking,
balcony, hotel canopy, theatre marquee, construction, service),
hash-assigned facade family, roof materials/HVAC/parapet.

| Asset | Status | Pri | Spec |
|---|---|---|---|
| Financial District bank towers | partial generic | P0 | King/Bay cluster semantic: white slab (First Canadian Place 298 m), black steel+bronze grid towers (TD Centre), red granite stepped tower (Scotia Plaza 275 m), limestone bank halls; no logos |
| Glass condo point towers | partial | P0 | 30-75 lv, small floorplate, wraparound balconies, podium retail; dominant south/east fabric |
| PATH-connected podium / galleria | missing | P1 | glazed galleria roof (Brookfield-style barrel vault), PATH entrance totems at grade |
| Victorian bay-and-gable / warehouse brick | partial | P1 | Queen West / King West 2-5 lv brick, storefronts, cornices |
| Theatre District marquees | partial generic | P1 | King W: vertical blade + marquee, poster cases, no show titles |
| Hotel + porte-cochere | partial generic | P1 | Front St convention hotels, taxi layby |
| Union Station trainshed | missing | P1 | long arched shed roof over rail corridor, Beaux-Arts headhouse colonnade on Front |
| Rogers Centre dome | missing | P1 | white segmented dome disc ~210 m dia, retractable-roof seams |
| Aquarium / convention centre slabs | missing | P2 | low glass boxes at Bremner/Front |
| Construction crane + hoarding | partial generic | P1 | Toronto is crane-dense; 2-3 sites per map, beacon |
| Green roof / mechanical penthouse | partial | P2 | Toronto green-roof bylaw look: sedum patches on podiums |

Facade family is hash-assigned, not semantic (same defect as
Seattle). Fix: semantic assignment from OSM building tags plus a
hand-tagged King/Bay landmark set.

## 2. Landmarks (Toronto)

Have: CN Tower disc/tripod painter only, spawn-relative
(40 m ahead + 40 m side of level-1 start), height constant
340 m, label "CN TOWER". Lake Ontario polygon + label south.

| Asset | Status | Pri |
|---|---|---|
| CN Tower true form: hexagonal concrete shaft, main pod ~342-351 m, SkyPod 447 m, antenna to 553.3 m, true site SW of Front/John by Rogers Centre | wrong shape/place | P0 |
| Rogers Centre dome beside tower | missing | P0/P1 |
| Union Station headhouse + trainshed + rail corridor | missing | P1 |
| First Canadian Place / Scotia Plaza / TD Centre bespoke crowns | missing | P1 |
| Royal York hotel (chateau roof, copper-green) | missing | P1 |
| City Hall twin curved towers + Nathan Phillips Square + TORONTO sign (100 Queen St W, INSIDE crop between Queen/Dundas, Bay/Osgoode — not backdrop) | missing | P1 |
| St. Lawrence Market / Flatiron (Gooderham) wedge, east edge | missing | P2 |
| Harbourfront / Queens Quay, ferry docks, Toronto Islands silhouette | missing | P2 |
| Gardiner Expressway elevated band + Lake Shore Blvd | missing | P1 |

Landmarks are depictions in scene, never markers/labels.

## 3. Road types and cross-sections

Have: major/minor asphalt, one-way couplets (Richmond/Adelaide),
yellow centre paint, right-hand traffic.

| Asset | Status | Pri | Spec |
|---|---|---|---|
| Streetcar track slab (King, Queen, Dundas, Spadina) | missing | P0 | twin rails in concrete, centre poles/wires, stop islands; King = transit-priority: through traffic forced right, painted transit lane |
| Richmond/Adelaide cycle tracks | missing | P1 | separated one-way cycle tracks, green paint at conflicts, flex posts |
| University Ave boulevard | partial | P1 | wide median, double tree rows, hospital/Osgoode frontage |
| Front St / Union forecourt | missing | P1 | taxi laybys, GO bus terminal throat, pedestrian scramble |
| Yonge St retail cross-section | partial | P1 | narrow sidewalks, sign clutter, no parking |
| Gardiner/Lake Shore backdrop cross-section | missing | P1 | elevated deck on bents over Lake Shore, ramps at York/Bay |
| Lane-control / turn restrictions King | missing | P1 | mandatory right-turn arrows + signs at King junctions |
| Parking lane + Green P garages | partial | P2 | bay paint, P blade (generic, no logo) |
| Laneways (rear service) | partial | P2 | narrow brick/asphalt, dumpsters, garage doors |

## 4. Surfaces and markings

Have: asphalt wear, yellow centre dashes, edge lines, continental
crosswalks, stop lines, skid marks (global system).
P0: streetcar rail grooves + concrete track slab distinct from
asphalt; King transit lane paint + turn arrows.
P1: OTM markings — yellow centreline variants (solid/broken/
double), white lane/edge lines, ladder crosswalks, bike lane
green conflict zones, PXO-style crossings on minor streets,
"MAXIMUM 40" pavement legends optional.
P2: brick pavers (Distillery/Yorkville edge), granite curbs,
snow-melt salt staining in winter palette, manhole/utility cuts.

## 5. Junctions

Partial: graph node + disc, same as Seattle; no kerb returns.
Toronto specifics P1: King St forced-turn junction geometry,
streetcar switch diamonds at King/Spadina, Queen/Dundas
diagonal seam (Dundas cuts the grid — preserve, do not square),
scramble crossing at Yonge/Dundas (backdrop N edge), refuge
islands on University/Spadina. P2: tactile paving, audible
signal boxes.

## 6. Road signs (Ontario Traffic Manual, not MUTCD)

Physical signs are Seattle-gated today; Toronto has none.
Standard: OTM Books 5/6/11; City installs per OTM. Regulatory
white/black with green-circle/red-circle-slash symbols, warning
yellow diamond, guide green/white. Bilingual signs only in
designated areas — downtown Toronto is English; do not add
French legends as decoration.

P0: street-name blades (Toronto 2007 standard design: upper
blade city/BIA band + lower name blade, white on dark),
one-way, do-not-enter, King mandatory-turn signs.
P1: STOP + ALL-WAY tab, YIELD, MAXIMUM 40 km/h speed signs
(Ontario wording is MAXIMUM, not SPEED LIMIT), no-stopping/
parking plates, TTC stop flags (generic red/white, no logo),
PATH entrance signs, Green P blades.
P2: guide signs (Waterfront, Gardiner/QEW, Union Station),
bike route, school zone fluorescent pentagon, construction
orange, tourist brown.

## 7. Signals and control

Partial: 73 baked signal points, static symbol, no pole/arm.
P0: approach-oriented heads on mast arms (Toronto uses
horizontal heads on many downtown arms — verify per corridor
before modelling), far-side placement.
P1: visual cycle, transit signal priority white bar for
streetcars, pedestrian countdown, red-light camera box.
P2: audible ped signals, signal cabinets, streetcar switch
indicators.

## 8. Waterfront and transit infrastructure

Have: lake polygon only.
P0/P1 missing: streetcar tracks + centre poles + stop islands;
subway entrances (King, St Andrew, Osgoode, Queen, Union —
generic stair + totem, no TTC logo); PATH totems; Union
Station + GO bus terminal; Queens Quay streetcar portal/
Harbourfront; ferry terminal; bike share docks; taxi stands
at hotels/Union. P2: SkyWalk enclosed bridge Union-to-tower.

## 9. Barriers and street furniture

Have: trees (conifer flag shared with Seattle — wrong: Toronto
downtown is deciduous honey locust/linden; fix species),
parked cars, lamps (47, no poles), dumpsters.
P0: full-width roadblock + cones (global defect), streetcar
stop island railings.
P1: lamp poles (Toronto downtown twin-arm / heritage), TTC
shelters, bike racks, newspaper boxes, Canada Post boxes
(red, generic), hydrants (yellow/red), construction hoarding
with crane, cafe patios (King W), bollards at PATH/Union.
P2: benches, planters, public art, crowd dots at Union/
King-Yonge, winter salt boxes, snowbanks (seasonal palette).

## 10. Vehicles

Universal parts and registry rules as Seattle section 10.
Have: player orange/green taxi sedan (`torontoCab` detail
painter — matches Beck-style orange body, green hood/roof/trunk;
keep generic, no company name/logo), police white SUV
(shape correct: TPS marked fleet is SUV-heavy Ford Interceptor
Utility type; in-game livery generic blue stripe + red accent is
the PRE-2017 scheme — current TPS scout cars are partly dark grey
with white doors and black lettering; fix, no crest),
ambient traffic 10-car global deck, parked cars.
Missing/wrong:
- P0: red Flexity streetcar (~30 m, five sections, pantograph)
  as moving transit on King/Queen/Dundas/Spadina; render-only
  like ambient traffic, never a collision fairness factor.
- P1: TTC bus (red/white generic), GO bus (green/white
  generic) at Union, taxi variants (other liveries: blue,
  white, black sedans/SUVs), rideshare sedan, delivery van,
  Canada Post step van (red/white generic).
- P1: police variants — supervisor SUV, traffic motorcycle,
  parking enforcement small car, unmarked sedan/SUV, K9 SUV.
- P2: ambulance (Toronto EMS white/red generic), fire pumper
  (red), garbage truck, snow plow (seasonal), bicycle +
  e-bike couriers (downtown-dense), tour bus.
No agency/company logos or crests anywhere; colour only.

## 11. Terrain, water, vegetation

Have: flat ground, lake polygon, parks (40), trees (266).
P0/P1: waterfront edge — Queens Quay, harbour slips, ferry
docks; rail corridor trench south of Front; Gardiner shadow
band. P1: deciduous street trees, Nathan Phillips/Osgoode
green, Clarence Square, St James Park (east edge). P2: winter
variant (snow roofs, salt-grey roads, bare trees) as palette
swap only; lake ice edge. Toronto is flat — no hill assets.

## 12. Lighting, weather, FX — graphics-12 disposition

Global module `src/07b-graphics.js`: twelve techniques, all
currently on for every city, tuned only by wet/night scalars.
Rain auto-weather is Seattle-only (`autoRainFor` returns dry
elsewhere); manual Rain:on works anywhere.

| # | Technique | Toronto disposition |
|---|---|---|
| 1 | Value-noise ground/roof tiles | keep; cooler grey palette |
| 2 | Silhouette car shadows | keep |
| 3 | Wet roads/puddles/reflections | keep, manual only; add Toronto auto-weather (rain + snow) P2 |
| 4 | Extruded facades, bevel gradients | keep; semantic bank-tower materials P0 |
| 5 | Kerb contact AO | keep |
| 6 | Planar wet car reflection | keep with #3 |
| 7 | Volumetric fog banks | tune down; lake fog only near waterfront |
| 8 | Emissive bloom halos | keep; CN Tower pod lighting accent |
| 9 | ACES split-tone grade | keep; colder blue night |
| 10 | Car finish (normal/roughness/clearcoat) | keep |
| 11 | Film grain | keep |
| 12 | Peripheral motion streaks | keep |

P1: CN Tower coloured pod wash, office window grid warmth,
streetcar headlight + interior glow. P2: snow particles,
falling-ice warning signs near tower (flavour only).

## 13. Audio

Have: procedural engine (6-cyl), siren (680-1380 Hz wail),
global stings. P1: streetcar bell + rail rumble on King/
Queen, subway rumble near entrances, Union concourse bed,
lakefront wind. P2: GO train horn distant, construction
ambience. Stay procedural, no samples.

## 14. UI, HUD, slips, icons, fonts

Have: HUD, compass, speedometer km/h (correct), slip
(Provincial Offence Notice, CAD $, 133 in a 40 — correct
units and plausible downtown limit; Richmond/Adelaide/Yonge
posted 40 km/h). P1: share-image slip, icon sprite, PWA
icons (global gaps). P2: Toronto thumbnail (CN Tower +
lake), slip paper variant. Driving side right — correct.
No French UI text needed; English is the local standard.

## 15. Top-view map (whole-city backdrop + zoom + gameplay match)

Missing: no `introZoom`, no backdrop plate; menu-to-gameplay
is a cut. Toronto is the named template-proof city in the
Seattle plan — first extension after iPhone fps pass.

| Asset | Status | Pri | Spec |
|---|---|---|---|
| Whole-city backdrop plate | missing | P1 | extent: lake + islands S, Gardiner/rail corridor band, downtown grid, Dundas diagonal, Queen/King E-W spines, Yonge/Bay/University N-S, City Hall N, Distillery E, Exhibition W; original procedural art, no satellite tiles |
| Zoom layer stack | missing | P1 | reuse Seattle 4-band LOD; caption TORONTO; 5 s, no skip |
| Gameplay map match | missing | P1 | backdrop CN Tower/Rogers/Union land on gameplay positions at dive end — requires true landmark placement first (P0 above) |
| Shoreline/water | partial | P1 | harbour curve, slips, Queens Quay, islands; current polygon is a straight band |
| District fabric | partial | P1 | Financial District towers, Entertainment District, Queen West low-rise, St Lawrence brick, waterfront condos |
| Road hierarchy by zoom | missing | P1 | city: Gardiner, Lake Shore, Yonge, Queen, King, University; street: full graph |
| Landmark plan depictions | partial | P1 | CN Tower pod disc + shaft, Rogers dome, Union shed, City Hall curves — in scene, no markers |
| Bake tiles / resolution | missing | P0 gate | same ≤64 MB budget as Seattle; prove on iPhone before fan-out |

Licence: no satellite tiles (standing decision). OSM geometry
+ original procedural art; attribution already in map data.

## 16. Data model additions

As Seattle section 16, plus: `transitTrack` edges (streetcar
routes), `transitPriority` (King), `cycleTrack`, `pathEntrance`,
`subwayEntrance`, `railCorridor`, `elevated` (Gardiner),
semantic `landmarkId` on hand-tagged buildings. Signs/signals/
stops deterministic from graph + corridor tags, not random.

## 17. Build order (capped loops, one defect class each)

1. CN Tower true form + true placement + Rogers dome + Union
   shed (identity P0, unblocks top-view match).
2. Streetcar system: tracks, poles, Flexity car, King
   cross-section + forced-turn signs.
3. Signs/signals: un-gate Seattle furniture into per-city
   standards table; Toronto blades + OTM set + mast arms.
4. Semantic Financial District towers + deciduous trees.
5. Top-view backdrop + intro zoom (after Seattle iPhone gate).
6. TTC/GO transit vehicles, police variants, couriers.
7. Waterfront/Gardiner/rail corridor; winter palette P2.

Do not: copy TTC/TPS/Beck logos or crests; add French legends
as decoration; ship satellite tiles; claim realism from staged
frames — iPhone playtest is the gate.

## Sources (web research, 2027-01-01)

- CN Tower full height 553.33 m, main observation 346 m,
  SkyPod/The Top 447 m — https://www.cntower.ca/media/2261/download?inline
- King Street Transit Priority Corridor, Bathurst to Jarvis,
  streetcars prioritised over private vehicles
  — https://www.toronto.ca/legdocs/mmis/2023/ie/bgrd/backgroundfile-239866.pdf
- Toronto signs per Ontario Traffic Manual; regulatory/
  warning/guide classes; 2007 standard street-name sign design
  — https://www.toronto.ca/services-payments/streets-parking-transportation/road-maintenance/traffic-signs/
- Ontario signs: stop/yield forms, bilingual only in designated
  areas — https://www.ontario.ca/document/official-ministry-transportation-mto-bus-handbook/signs
- OTM Book 5 regulatory signs; municipalities not obligated to
  bilingual signs outside designated areas
  — https://whitbydrivingschool.com/wp-content/uploads/2023/03/Ontario-Traffic-Manual-Book-5-Regulatory-Signs.pdf
- Beck Taxi livery: bright orange base, green hood/roof/trunk
  — https://www.blueline.ca/driving_home_the_message-2878/
- TPS fleet: marked/unmarked/special-purpose, 1,864 vehicles
  planned — https://www.toronto.ca/legdocs/mmis/2024/bu/bgrd/backgroundfile-242447.pdf
- Richmond St: one-way westbound, 40 km/h, cycle track;
  Adelaide/Simcoe cycle tracks
  — https://www.toronto.ca/legdocs/mmis/2017/te/bgrd/backgroundfile-103451.pdf
- Yonge St posted 40 km/h
  — https://www.toronto.ca/wp-content/uploads/2021/11/90e7-yonge-tomorrow-esr-chapter-8-preferred-design-concept.pdf
- Flexity Outlook: ~30 m (TTC service summary: 30-metre LFsc;
  30.2 m over couplers in trade press), five sections, Toronto gauge
  1,495 mm — https://en.wikipedia.org/wiki/Flexity_Outlook_(Toronto)
- TTC streetcar history/network, Flexity introduced 2014
  — https://pw.ttc.ca/about-the-ttc/history/torontos-streetcar-history
- King/Bay bank towers: First Canadian Place NW, Scotia NE,
  TD Centre SW, Commerce Court
  — https://www.toronto.ca/legdocs/mmis/2019/te/bgrd/backgroundfile-137361.pdf
- TD Centre: six black steel + bronze glass towers, PATH origin
  — https://en.wikipedia.org/wiki/Toronto-Dominion_Centre
- OSM licence/attribution and MUTCD classes: see
  ASSETS-SEATTLE.md Sources (shared).

## 19. Review corrections (2027-01-01, landmarks/iconic/police audit)

Verdict: landmarks+top-view PARTIAL, iconic cars PARTIAL, police
FAIL as written (outdated livery; corrected above/inline).

Playable-area additions (Spadina-Bond/Victoria, Elm/Dundas-Front):
City Hall/Nathan Phillips Square is inside the crop (see section 2
correction), plus Old City Hall clock tower (60 Queen St W, E of
Bay), Osgoode Hall gates/lawn (Queen/University), Toronto Eaton
Centre glass galleria (Yonge, Queen-Dundas), Sankofa Square
(formerly Yonge-Dundas Square, renamed by Council Dec 2023;
1 Dundas St E, NE crop edge) with billboard canyon + scramble,
Art Gallery of Ontario (Dundas/McCaul), Roy Thomson Hall glass
cone + TIFF Bell Lightbox (King W), Scotiabank Arena + Maple Leaf
Square (S of Union, S edge), Hockey Hall of Fame (Yonge/Front).
CN Tower/Rogers Centre/Union remain S/SW-edge or just outside the
graph: depict true-site as edge/backdrop, do not pull spawn-relative
into the grid. Top-view plate: add Toronto Islands + harbour
sailing/ferry lanes S, Don River/Distillery E, Queen's Park/
University Ave axis N as backdrop.
Iconic vehicles: Beck-style orange/green player cab is correct;
Flexity length corrected to ~30 m above. Police: white/red/blue
was replaced from Aug 2017 by dark-grey body, white doors, black
TORONTO POLICE lettering (brief all-grey version withdrawn after
visibility controversy); parking/special-constable fleets may still
show the old scheme — use old colours only for those variants.
Default pursuer: dark-grey/white-door Ford PIU-type SUV, generic
POLICE word, red/blue light bar, no crest.

Sources: TPS livery change — https://www.blueline.ca/news/toronto-police-unveil-design-for-new-cruisers-after-consultations-4620
City Hall address/site — https://www.toronto.ca/services-payments/venues-facilities-bookings/booking-city-facilities/civic-centres/city-hall/
Sankofa Square rename — https://www.toronto.ca/legdocs/mmis/2025/ph/bgrd/backgroundfile-254134.pdf
Flexity 30 m — https://pw.ttc.ca/-/media/Project/TTC/DevProto/Documents/Home/Transparency-and-accountability/Service-Summary-2026-11-01.pdf
