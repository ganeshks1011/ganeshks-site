# Slipline Seattle — Asset Inventory (LLM Council)

Date: 2027-01-01. Council lenses (Muse subagents): buildings/landmarks/props,
roads/signs/infrastructure, vehicles, lighting/audio/UI/FX/terrain.
Status verified against source in this folder. No build in this pass — list only.

## Verdict

Zero binary assets today: everything is procedural Canvas 2D
(`src/07-render.js`, ~7,900 lines), embedded OSM-derived data, DOM/CSS UI,
procedural WebAudio. Strength: 0 KB, licence-clean, city = data.
Risk: every variant costs engineering, not art drops.

Biggest gaps, in order:
1. Vehicles: 34 registry entries, only player + police drawn; no moving
   traffic; Seattle police is a sedan in theme (should be patrol SUV);
   parked cars real-scale vs hero cars ~3x — scale incoherent.
2. Junctions/signs/signals: graph-strong, geometry-weak; signs almost
   entirely missing as physical assets; signals are static symbols.
3. Seattle identity systems: 3rd Ave transit mall, monorail stations,
   Link entrances, Colman Dock, rain, hill streets.
4. Audio/UI: no ambience bed, no icon set (text glyphs), no share image,
   no PWA icons, speedometer km/h in a mph city.
5. Top-view map (section 15): backdrop/zoom/gameplay match exists for
   Seattle only; bake memory, seam, shoreline curve and iPhone fps
   unproven — gates extending it to other cities.

Scale conventions (keep): player 15.6x7.9 game-m; major asphalt 26.4 m,
minor 22.4 m; gameplay ~2.8 px/m at 390px. Real sign faces would be ~2px,
so signs use exaggerated 3-6 game-m faces. Building facade extrusion
capped ~56 CSS px, world-locked NE lean, SE cast shadow.

Priority: P0 readability/fairness/identity blocker, P1 major gain, P2 polish.

---

## 1. Buildings

Have: generic OSM extruded building (real footprint, 1-60 levels,
3.05 m/level, window grid, parapet, road-corridor clip), filler/fabric
blocks, glass tower, concrete tower, warehouse/pier shed, Pike Place
market hall, storefront band, parapet/coping, roof materials
(membrane/gravel/metal/green), HVAC/penthouse/duct clusters, skylight,
helipad, setback/podium, tower crown/antenna.

| Asset | Status | Pri | Spec |
|---|---|---|---|
| Low-rise retail block | partial | P0 | 15-45x12-30 m, 1-4 lv; tall ground floor, sign strip, awning |
| Mid-rise office | partial | P0 | 30-60x25-45 m, 6-14 lv; podium + setback |
| Parking garage form | partial (ring only) | P0 | 45-75x35-60 m, 4-9 lv; open deck bands, ramp, P blade, entry throat |
| Generic awnings/canopies | missing | P0 | 3-12x1.2-2 m at 3.5-5 m, striped/solid, 8 variants |
| Historic Pioneer Sq brick | partial | P1 | 20-40x18-32 m, 3-6 lv; arched windows, cornice, fire escape |
| Residential/condo tower | partial | P1 | balconies every floor, warmer windows |
| Hotel + porte-cochere | missing | P1 | canopy 12x6 m, lit lobby, blade sign |
| Surface parking lot | partial | P1 | stalls, kiosk, parked rows |
| Civic/library/museum | missing | P1 | steps/plaza, glass bays |
| Theatre/concert hall | partial | P1 | marquee 10-18x3 m, blade sign, poster cases |
| Construction site + tower crane | missing | P1 | hoarding, floor plates, crane jib 40-60 m, beacon |
| Vacant lot/plaza/pocket park | partial | P1 | paving, planters, benches, fountain |
| Alley/service yard | partial | P1 | 4-8 m wide; dumpsters, loading doors, wall lights |
| Blade signs / vertical neon | partial | P1 | 0.6x3-8 m perpendicular fin, glow pool |
| Balconies | missing | P1 | 3-6x1.5 m slabs |
| Church, school, hospital, police/fire station | missing | P2 | spire/forecourt/service bays |
| Queen Anne houses, houseboats | partial | P2 | pitched roof, dormers, porch / marina decks |
| Rooftop sign, fire escapes, solar, water tank, green wall | missing/partial | P2 | letter blocks, zig-zag silhouette, tilted grid, cylinder |

Facade family is hash-assigned (glass/concrete/brick/metal), not semantic.
Fix direction: semantic assignment from OSM `building=*`, `building:material`,
`building:colour` where present (see Sources).

## 2. Landmarks (Seattle)

Have: Space Needle (184 m, saucer ~42 m), Pike Place sign+clock,
Great Wheel (53 m, Pier 57), finger piers+sheds, WA ferry x2 (backdrop),
waterfront promenade/seawall, monorail guideway+train, Climate Pledge,
Memorial Stadium, Lumen Field, T-Mobile Park, port cranes/containers,
I-5 band, Seattle Center grounds.

| Asset | Status | Pri |
|---|---|---|
| Colman Dock ferry terminal | partial | P1 |
| Seattle Aquarium Pier 59 | missing | P1 |
| Monorail stations Westlake/Seattle Center | missing | P0/P1 |
| Columbia Center bespoke (284 m, stepped tiers) | partial generic | P1 |
| Smith Tower (149 m, pyramidal crown) | missing | P1 |
| Seattle Central Library (offset glass volumes) | missing | P1 |
| Benaroya/Showbox/Moore marquees | partial labels | P1 |
| Pier 66 cruise terminal, SAM/Hammering Man, Amazon Spheres, MOPOP/Chihuly, King St Station tower, Ship Canal bridges detail, Lake Union seaplane, tug/cargo ship | missing/partial | P2 |

Landmarks are depictions in scene, never markers/labels (standing rule).

## 3. Road types and cross-sections

Have: major avenue (26.4 m), minor street (22.4 m), one-way data
(enforced L6+), waterfront promenade, I-5 backdrop, monorail.

| Asset | Status | Pri | Spec |
|---|---|---|---|
| OSM class normalisation primary/secondary/tertiary/residential | partial | P0 | roadDims only knows major; normalise at load, validate |
| One-way couplet rendering (both lanes same dir) | partial | P0 | white lane dashes, repeated arrows, corner signs |
| Bus-only lane (3rd Ave transit mall) | missing | P0 | 6 m lane, BUS ONLY text, diamonds |
| Alaskan Way cross-section | partial | P0 | median, cycle track, promenade edge, pier crossings |
| Divided arterial/median | missing | P1 | 3.2 m raised/planted median |
| Centre turn lane, turn pockets | missing | P1 | 5.5 m band / 24-36 m pockets |
| Parking lane + bays | partial | P1 | bay 7x3 m, minor one side, kerb paint |
| Bicycle lane | missing | P1 | 3.2 m green, glyph, separator posts |
| Shared/pedestrian street (Pike/Post Alley) | missing | P1 | brick, bollards, cafe islands |
| Alley/service road playable | partial | P1 | 12-15 m, one lane, dumpsters |
| Bridge/tunnel/overpass playable | partial backdrop | P1 | deck, parapets, portal, layer data |
| Hill street grade | missing | P1 | contour bands, retaining walls, stairs |
| Freeway playable, ramps | partial backdrop | P1/P2 | deck, gantries, gore chevrons |
| Cul-de-sac, roundabout | missing | P2 | turning circle / island, node type |

## 4. Surfaces and markings

Have: asphalt + wear/patches, centre dashes (yellow Seattle), edge lines,
continental crosswalks, stop lines, skid marks.

P0 fixes: edge lines trimmed at junctions; stop line correct side +
controlled approaches only; crosswalks varied by control/class;
direction arrows world-sized, repeated, approach arrows.
P1: double yellow, lane dashes, yield shark teeth, BUS ONLY/ONLY text,
kerb paint (red/yellow/white/blue), parking bays, concrete slabs,
brick/cobble (Pike), wet reflection streaks.
P2: junction box hatch, speed roundel, manholes/drains, speed bumps,
rumble strips, gravel shoulder.

## 5. Junctions

Partial: four-way/T/five-way as graph node + 11.6 m disc.
Missing P0: kerb returns (r 5-7 m), readable sidewalk corners
(current casing band ~1.6 m too narrow), junction box geometry.
P1: diagonal seam wedges (Denny), driveway/garage mouths, alley mouths,
refuge/channelising islands, offset junctions preserved.
P2: kerb ramps/tactile paving.

## 6. Road signs (MUTCD classes: regulatory / warning / guide)

Almost all missing as physical assets. Exaggerated faces 3-7 game-m,
post + SE shadow, text only near/next junction.

P0: street-name blades (Seattle green, paired at major junctions),
one-way sign, do-not-enter.
P1: stop, yield, no-turn/turn-only, lane-control, guide signs
(Waterfront/I-5/Seattle Center, 4-6 per map), parking P + plates,
bus-stop flag, construction/detour.
P2: speed limit, bicycle route, ped crossing, school zone, event,
variable-message, tourist brown signs, freeway entrance shield.

## 7. Signals and control

Partial: static baked signal symbol, always green, no pole/arm/cycle;
camera is gameplay disc+cone, no physical asset.
P0: approach-oriented heads, corner pole, mast arm 9-13 m over lane.
P1: visual cycle R/A/G (no gameplay effect), flashing beacons,
physical camera pole/box.
P2: ped signal, push button, signal cabinet, rail/tram signal.

## 8. Waterfront and transit infrastructure

Have: shoreline, promenade, finger piers, pier sheds, moored boats,
monorail guideway/train.
P0/P1 missing: monorail stations, Link station entrances + totems,
light-rail/streetcar tracks + platforms, bus shelters, ferry terminal
queue lanes/toll booths, seawall face detail, playable bridge,
tunnel portal (SR 99), taxi stand, bike racks/docks, EV bays.

## 9. Barriers and street furniture

Have: trees (OSM + procedural fill, conifer Seattle), parked cars,
dumpsters/crates, pier bollards, roadblock barricade (partial:
16 m across 22-26 m road, does not span).
P0: full-width roadblock + cone taper + upstream warning sign; cones.
P1: A-frame barricade, jersey barrier, spike strip, police vehicle
blockade, street bollards, guardrail, lamp pole/arm (pools exist,
pole missing), awnings, garage portal/boom, bus shelter, bike rack,
cafe patio, construction barriers, waterfront rail/life ring/gangway.
P2: hydrant, bins, mailbox, meters, newspaper boxes, scaffolding,
utility poles/wires, benches, planters, flag poles, string lights,
public art, crowd dots beyond Pike Place.

## 10. Vehicles

Universal parts every model: body (tapered, side band, clear-coat, rim),
cabin (glasshouse, roof, wall), wheels (axles, tyre+hub, steer visual),
mirrors (scaled, glass face), headlights (pair+pool+beam, building-cut),
tail lights (pair+glow+brake), tyre marks (both rear patches, slip/
launch/brake), shadow (silhouette sprite + contact AO + world-SE cast
proportional to real height). Height in metres, not coefficients:
sedan 1.45 m, SUV 1.85 m, bus/fire 3.1 m must extrude differently.

Have: player yellow cab sedan + TAXI sign, police livery/light bar
(on sedan), head/tail/brake lights, 2.5D lean, realistic shadow,
player-only tyre marks, monorail, ferry backdrop.
Partial/broken: Seattle police sedan not SUV (P0), policeSuv footprint
override = sedan size, registry fields detail/cab/ws/rg/head/shut never
consumed, bus/truck/van/ambulance/fire/pickup preview proportions only,
parked cars wrong scale, mirrors fixed-px, indicator front-only.
Note: working tree at inspection had drawTyre call with no function —
verify before shipping that lane.

Player: cab sedan have; cab SUV partial P1; accessible cab van P2;
rideshare alt P3.
Police Seattle: patrol SUV P0 (default pursuer; real SPD fleet is
primarily Ford Police Interceptor SUVs — generic shape, no badge/logo;
livery: dark-navy body, large white POLICE lettering, red/blue light
bar — not white doors/black-and-white; see section 19),
interceptor SUV P0, patrol sedan have (minority), unmarked SUV P1,
motorcycle P1, roadblock unit set P1, unmarked sedan/K9/supervisor/
police van P2, armored/parking 3-wheeler/state patrol P3.
Traffic (all missing moving): hatch, sedan, crossover, SUV, pickup,
parcel van, city bus P0; EV fastback, minivan, other taxi, rideshare P1;
wagon, coupe, motorcycle, scooter, bicycle P2; convertible, limo,
supercar, cargo bike P3. Parked set re-baked from same models P0.
Emergency: ambulance box + fire engine P1; van ambulance, medic SUV P2;
ladder tiller, rescue, chief SUV P3.
Transit: city bus 40ft P0; trolleybus + wires, articulated 60ft P1;
paratransit, shuttle, streetcar P2; coach, school bus, light rail P3;
monorail have, ferry partial.
Service: parcel van P0; step van, box truck, garbage truck P1;
semi, dump, sweeper, bucket, tow, food truck, maintenance pickup P2;
mixer, mail van, cash truck P3. No company logos — colour only.

Registry schema per entry: id, category, role, base, dimsM
(length/width/height/wheelbase/track), game len/wid multipliers
validated vs lane, proportions (nose/rear/taper/cab/ws/rg),
axles (x, halfTrack, wheel dia/width, steer, dual), height body/cabin m,
shadow cast, lights (head/tail/strobes/beacon), detail painter key
(must be consumed; unknown = validation error), shutlines, mirrors,
livery variants weighted, spawn (weight, cities, road classes, parked/
moving, max per screen), behaviour (speed/accel/turn radius),
tyreMark width/axles, LOD. Guards: police needs light bar, traffic
never POLICE roof word, yellow+sign reserved for player.

## 11. Terrain, water, vegetation

Have: ground noise, asphalt, sidewalks, Elliott Bay/Lake Union/Ship
Canal water, shoreline/riprap, piers/marinas, parks/lawns, street
trees, parked cars, landmarks, rooftop/facade detail.
P0/P1: rain (particles, puddles, spray, audio — wet look already
promises it), elevation/hill shading.
P1: puddles, animated water, dynamic ferry + wake, ambient moving
traffic, fog banks.
P2: surface material classes (brick/concrete/gravel), manholes,
shrubs/hedges, beach (only if map expands), pedestrians, construction
dressing, street furniture micro-props, retaining walls/stairs.

## 12. Lighting, weather, FX

Have: fixed night grade + vignette/haze, shadow-cut lamp pools
(13.5 m), headlight pool/beam cut by buildings, taillight/brake,
light bar + underglow, sight cones occluded, neon POI, window light,
building/car/tree shadows, intro zoom lighting, tyre smoke, skid
marks, speed trail/streaks, camera shake, drift feel, popups, ghost,
queued-turn arrow, X-flash.
P1: time-of-day palette system (dusk/night/dawn, data-only), fog,
collision sparks/debris, pooled particle system (cap ~600),
light-direction audit (comments disagree sun SE vs NW; one constant),
signal cycling, facade red/blue wash prototype.
P2: snow/lightning (gated), lamp flicker, window flicker, exhaust
puff, steam vents/leaves, busted surround headlights, stamp slam.
Protect: shadow-cut pipeline, world-locked lean, cone readability.

## 13. Audio (procedural core + Mixkit sampled one-shots/beds, s20270101-13)

Have: player engine (5-gear, per-city cylinders/idle/redline),
wind, tyre scrub, exhaust pops, sirens x2 (distance = visibility
230 m, pan, Doppler, duck, yelp), UI/gameplay stings, heat/radio/
roadblock/camera/garage cues, near-miss/drift, win/lose arpeggios,
gesture unlock, mute persisted.
P1: ambient city bed (position-aware downtown/waterfront), rain audio,
siren occlusion lowpass + street-canyon reverb, police radio texture,
collision noise/thud.
P2: police engine, named SFX palette, intro whoosh, horns ambient,
helicopter at heat max, volume sliders, haptics, music menu-only
if ever (never mask siren direction).
Samples added 2027-01-01 (hybrid, engine/siren stay procedural):
8 Mixkit SFX Free License files in audio/ (ignition, double horn,
crash, glass, door, drive-by, rain-on-car bed, city bed), mono MP3
48-64 kbps, 201,753 bytes total, lazy-loaded after first gesture,
procedural fallback on any load failure, beds duck while seen.
Titles/source URLs/date + no-standalone-redistribution constraint
(exclude from any OSS pack): audio/CREDITS.md. Mixkit music NOT
used (its licence bans games).

## 14. UI, HUD, slips, icons, fonts

Have: HUD bar + status states, catch meter, compass, speedometer,
queue chip, toasts, edge markers, police badges, Seattle sightline
icons, POI labels, menu + city picker + car preview, pause,
how-to swipe, level intro cards, citation slip (perforation, dept,
violations/merit, route trace, barcode, stamp, torn edge; escaped/
busted; 14 citation configs), route trace, daily/streak/ghost line,
touch targets/safe areas.
P1: share-image slip card 1200x630 (currently text only), SVG icon
sprite ~16 icons (currently text glyphs), PWA manifest + 512/180
icons + theme-color, speedometer mph for US/UK, reduced-flash +
colourblind + siren-caption accessibility, bake-progress shimmer.
P2: city thumbnails, settings sheet, slip paper variants 14 vs 3,
dead rating/muteBtn cleanup, credits sheet, per-city OG, desktop
side panel, canvas font stack unify (stray Inter ref).
Fonts: system UI + Courier slip — keep 0 KB.

## 15. Top-view map (whole-city backdrop + zoom + gameplay match)

Yes — this is an asset class of its own, not just terrain. It is the
first thing the player sees (Seattle 5-second zoom intro, no skip) and
the surface gameplay sits on, so backdrop, zoom layers and gameplay
render must agree or the dive lands in a different city.

Have: procedural whole-city top-view backdrop (original art, no
satellite tiles); 5.0 s zoom dive whole-city → car, sim frozen, HUD
fades in last 0.5 s, SEATTLE caption during hold, reduced-motion
instant; gameplay map matched to backdrop — Elliott Bay diagonal
shoreline west of Alaskan Way, finger piers/sheds, Great Wheel on
pier, Pike Place roof/sign band, ferry, diagonal downtown golden
grid, Denny seam, Seattle Center Needle/arena/Memorial Stadium,
Lake Union/marinas NE, Ship Canal bridges, I-5 trails, stadiums
south; landmark positions true-relative, depictions in scene, no
markers/labels; graph/sim untouched, render only. Reviewer round 1
6.2/10 (realism 5, identity 7.5, readability 7, intro 6), fixes
applied, no independent re-score; later 2.5D loop claimed 9.2 but
facades were flattened to ~8 px in gameplay — Ganesh could not see
it, balanced walls 20-56 px shipped. Treat backdrop realism as
stylised, not satellite.

| Asset | Status | Pri | Spec |
|---|---|---|---|
| Whole-city backdrop plate | have, procedural | P0 keep | one plate, Seattle extent: bay W, Lake Union NE, stadiums S, I-5 E; palette/materials satellite-derived, original art |
| Zoom layer stack (city → district → street → car) | partial | P0 | 4 LOD bands cross-faded, no pop/seam rectangle; hold ~7% then dive; feathered layer edges (faint fabric value step still open) |
| Gameplay map match | have, render-only | P0 keep | backdrop features land on gameplay features at dive end; any backdrop move re-verified against gameplay screenshot pair |
| Shoreline/water | partial | P0 | Elliott Bay curve (currently straight diagonal at gameplay scale), seawall, piers; Lake Union + Ship Canal shape; water tone vs land at every zoom |
| District fabric | partial | P1 | downtown diagonal grid, Denny seam, Belltown/Seattle Center, Pioneer Square, SODO/stadiums, waterfront; block density/roof tone per district, not uniform noise |
| Road hierarchy by zoom | partial | P0 | city zoom: arterials/I-5/Alaskan Way only; district: + collectors; street: full graph + markings; line weight/colour steps per band, no moire |
| Landmark plan depictions | have, partial detail | P1 | Needle, Great Wheel, Pike Place, piers, ferry, stadiums, arena, bridges — plan-view silhouettes readable at city zoom, 2.5D at street zoom, never markers/labels |
| Bake tiles / resolution | partial, risk | P0 | tiled bake with per-tile resolution by zoom band; canvas budget ≤64 MB (council measured ~110 MB), bake slices <50 ms, no menu freeze; tiles freed on city switch |
| Intro pacing/caption | have | P1 | 5 s, no tap-to-skip (standing rule), caption, HUD fade; retest feel on iPhone before extending to other cities |
| Other-city top views | missing | P1/P2 | Toronto first as template proof per council plan; do not fan out to 12 cities before bake budget + iPhone fps pass |
| Surveyed footprints under backdrop | missing | P2 | OSM/Overture footprints + heights (see Sources) replacing procedural fabric where licence-clean |

Licence (standing decision, do not revisit without Ganesh): no
satellite tiles shipped. Esri World Imagery / Bing / Mapbox forbid
harvesting, redistributing, self-hosting or offline-baking tiles;
attribution does not cure it. NAIP/USGS (US-only) and Sentinel-2
(palette-only) are bakeable with credit if ever needed. Current
route: satellite-derived palette/materials, OSM geometry, original
procedural art. Ganesh's Seattle satellite screenshots are mood
reference only — never embed/copy them.

Open defects carried: faint fabric value step at layer seam,
straight diagonal shoreline at gameplay scale, backdrop procedural
not surveyed footprints, bake memory/freeze unproven on iPhone,
no independent re-score after zoom fixes. Ganesh iPhone verdict on
5 s dive feel/fps is the gate for extending this asset to other
cities.

## 16. Data model additions

Edge: roadClass, lanes, laneUse, median, parking, bike, surface,
bridge, tunnel, layer, grade, waterfront, transitMall.
Node: junction type, control (signal/stop/yield), signal phases,
streetBlades. Details: signs, signals with approach bearing, busStops,
bikeRacks, hydrants, barriers, stations, crossings.
Signs/signals/stations/roadblocks deterministic from graph, not random.

## 17. Build order (capped loops, one defect class each)

1. Vehicles P0: patrol SUV default + footprint, height-in-metres,
   consume registry fields, traffic v1 (hatch/sedan/crossover/SUV/
   pickup/parcel van/bus), parked re-bake, tyre marks all vehicles.
2. Junctions+signs+signals P0 bundle.
3. Roadblocks full-width + cones; Alaskan Way + 3rd Ave cross-sections.
4. Seattle systems: monorail stations, Link entrances, bus shelters,
   streetcar, Colman Dock, Pike brick, hill streets.
5. Rain + puddles + ambience; time-of-day palettes.
6. Share slip image, icons, PWA, mph, accessibility.
7. Top-view map: bake tiles/budget, seam feather, shoreline curve,
   zoom LOD hierarchy; Toronto template only after iPhone fps pass.
8. P2 richness: furniture, pedestrians, construction, set pieces.

Do not: copy licensed vehicle/sign artwork or agency badges/logos;
ship satellite tiles; add cities before Seattle systems; claim
realism from staged frames — iPhone playtest is the gate.

## 18. Graphics techniques (12, 2D-canvas adaptations, 2027-01-01)

Module `src/07b-graphics.js` (after `07a-rain.js`), four passes:
ground (kerb AO + wet car reflections, under buildings/cones),
world (fog + bloom, under cone edge/EXIT/cars), car finish
(normal-fake/roughness/clear coat/panel detail inside `drawCar`),
post (ACES grade + grain overlay + peripheral motion streaks).
`?gfx=0` disables it. No per-frame shadowBlur; sprites/patterns
baked once; counts capped. Full table + evidence:
`loop/slipline-graphics-techniques/TECHNIQUES.md`.

| # | Technique | Status | Where | Perf cost |
|---|---|---|---|---|
| 1 | Soft shadows | adapted (existing + kerb contact) | `carShadowSprite` penumbra; `gfxGroundPass` kerb fringe | 2 batched strokes, ~55 edges |
| 2 | Procedural noise | applied (existing + grain) | `noiseTile` value-noise; grain in grade overlay | baked tiles; grain rides overlay |
| 3 | Normal maps (fake lighting) | adapted | facade bevel gradients; `gfxCarFinish` flank shading vs heading/light | 1 clipped gradient/car |
| 4 | Roughness (spec variation) | adapted | `gfxGlossFor` per-model gloss .98→.42; wet sheen (07a) | shared with clear coat |
| 5 | High-poly mesh | adapted | MODEL_REGISTRY/OSM footprints; panel lines, creases, mirrors in `gfxCarFinish` | ~4 strokes/car, L>38px |
| 6 | Ambient occlusion | adapted | car contact AO; kerb AO penumbra; baked building-base shade | shared with #1 |
| 7 | Clear coat | adapted | `gfxCarFinish` specular band + hot streak, plaque-safe | 2-3 clipped fills/car |
| 8 | Planar reflection | adapted (existing + body) | puddles/streaks (07a); tinted silhouette reflection in `gfxGroundPass` | 1 drawImage/hero car, cached tints |
| 9 | Volumetric fog | adapted | `gfxWorldPass` world-anchored drifting banks + rain/night haze; dry alpha a third of round 01, rain -40%; still under reduced motion | ≤6 drawImages, 1 baked sprite |
| 10 | Motion blur | adapted (full-screen rejected: smears cones/EXIT/HUD) | peripheral speed streaks in `gfxPostPass`; off under reduced motion | ≤26 lines, speed>15 |
| 11 | Emissive bloom | adapted | `gfxWorldPass` additive halos: headlights, sirens, EXIT | 2-3 drawImages, cached sprites |
| 12 | ACES tone mapping | adapted | `gfxGradeOverlay` third-res split-tone alpha tint + grain, one source-over composite (soft-light dropped round 02: lifted blacks, 6.4ms/draw); DOM HUD untouched | 1 scaled drawImage/frame |

Rejected: true normal/roughness maps, reflection render targets,
raymarched volumetrics, feedback motion blur, HDR shader pipeline
(all WebGL; game is 2D canvas by design). Headless perf delta and
before/after frames: `loop/slipline-graphics-techniques/round-01/`;
round-02 P1 fixes + fixed-scene probe: `round-02/evidence/`
(module 10.6ms/draw software raster, canvas 54.8MB;
real-iPhone fps owed).
Protect: cone edge/EXIT/player contrast (grade alpha capped, fog
and bloom under signal layers), roof-plaque legibility.

## Sources (web research, 2027-01-01)

- OSM Simple 3D Buildings: building outline/part, `height`,
  `building:levels`, `roof:shape/height/levels`, `building:colour/material`
  — https://wiki.openstreetmap.org/w/index.php?title=Simple_3D_Buildings&oldid=2702611
- OSM highway key: motorway/trunk/primary/secondary/tertiary/
  unclassified/residential/service, `lanes`, `maxspeed`, `lit`,
  `lane_markings` — https://wiki.openstreetmap.org/wiki/Highway
- OSM licence ODbL, attribution "© OpenStreetMap contributors",
  share-alike for derivative databases
  — https://osmfoundation.org/wiki/Attribution
  and https://osmfoundation.org/w/index.php?title=Licence/Licence_and_Legal_FAQ&oldid=4000
- MUTCD sign classes regulatory/warning/guide (FHWA)
  — https://highways.dot.gov/safety/local-rural/maintenance-signs-and-sign-supports/ii-sign-principles-and-types
  and MUTCD 11th ed. Ch.2A — https://mutcd.fhwa.dot.gov/pdfs/11th_Edition/Chapter2a.pdf
- Seattle landmarks: Space Needle 605 ft/184 m, Great Wheel 175 ft/53 m
  Pier 57, Pike Place Market est. 1907, Seattle Center campus
  — https://www.cizle.net/local-guides/seattle-wa/landmarks/
- Seattle building data: City open data building roof outlines with
  apex heights (2015), 2023 outlines from King County ortho
  — https://data.seattle.gov/browse?sortBy=alpha&type=nominations&page=5
  Overture/USGS lidar building heights incl. King County (Seattle)
  — https://project.linuxfoundation.org/hubfs/Overture%20Maps/Building%20Heights%20Whitepaper_041423.pdf
- SPD fleet: patrol SUVs primarily Ford Police Interceptor SUVs,
  Escapes, Tahoes; sedans, motorcycles, parking scooters; unmarked
  supervisor/undercover — https://seattle.gov/mayor/vision-and-values/federal-immigration-enforcement
  Primary patrol vehicle Ford PIU audit
  — http://clerk.seattle.gov/~CFS/CF_322201.pdf
- Licence-safe asset sources if ever needed: Kenney CC0 (commercial,
  no credit required), Quaternius/KayKit/Poly Haven/ambientCG CC0 —
  verify per-pack licence on its own page before use
  — https://oryn.dev/blog/game-assets-guide
  Vecteezy/Shutterstock/vector-templates references Ganesh shared are
  style reference only; do not copy/download without licence.
- Satellite imagery: no tiles shipped (Esri/Bing/Mapbox forbid
  harvesting/redistribution); palette/materials derived, original art.

## 19. Review corrections (2027-01-01, landmarks/iconic/police audit)

Verdict: landmarks+top-view PARTIAL, iconic cars PARTIAL, police
PARTIAL (model right, livery was unspecified; in-game sedan wrong).

Playable-area additions (downtown/waterfront/Seattle Center crop,
not citywide): Overlook Walk + Waterfront Park terraces linking
Pike Place to the piers, Seattle Aquarium Ocean Pavilion (Pier 59,
with Pier 60), Pioneer Square pergola/totem + Occidental Park,
Olympic Sculpture Park zig-zag at the NW waterfront edge (backdrop
if outside graph), Seattle Center International Fountain/Armory.
Top-view plate must also carry: Queen Anne + Capitol/First Hill
fabric E/NE, Mt Rainier silhouette SE and Olympics W as backdrop
only (never gameplay), Bainbridge ferry lane across Elliott Bay.
Iconic vehicles: player yellow cab is plausible (Seattle Yellow Cab
runs yellow sedan/SUV/accessible van) but is one company, not a
city colour — ambient taxi variants should include orange, green
and white liveries; keep generic, no names/numbers. Monorail,
ferry, Link, trolleybus and streetcar already captured above.
Police: SPD primary patrol vehicle is the Ford Police Interceptor
Utility; city source lists patrol SUVs primarily Ford PIU, Escape
and Tahoe. Marked livery is dark navy with white lettering and
red/blue lights — paint that, generic POLICE word only, no shield.

Sources: SPD fleet/PIU — https://seattle.gov/mayor/vision-and-values/federal-immigration-enforcement
and https://www.seattle.gov/documents/departments/cityauditor/auditreports/2022/spdfleetmgmt_final.pdf
Waterfront/Seattle Center set — https://visitseattle.org/wp-content/uploads/2026/06/Cruise-Itineraries-2026.pdf
