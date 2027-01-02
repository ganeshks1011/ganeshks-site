# Slipline City Asset Inventories — Index

Date: 2027-01-01. Deep, source-backed asset docs per city, Seattle
structure: buildings, landmarks, roads/signs/signals, vehicles/police,
terrain, graphics 12, audio, UI/slips, top-view map, data model,
build order, sources. Current vs missing, P0/P1/P2. No build in this pass.

| City | Doc | Lines |
|---|---|---|
| Seattle | [ASSETS-SEATTLE.md](ASSETS-SEATTLE.md) | 411 |
| Toronto | [ASSETS-TORONTO.md](ASSETS-TORONTO.md) | built s20270101-17, template city |
| Mumbai | [ASSETS-MUMBAI.md](ASSETS-MUMBAI.md) | 480 |
| Delhi | [ASSETS-DELHI.md](ASSETS-DELHI.md) | 385 |
| Bengaluru | [ASSETS-BENGALURU.md](ASSETS-BENGALURU.md) | 342 |
| Chennai | [ASSETS-CHENNAI.md](ASSETS-CHENNAI.md) | 376 |
| Las Vegas | [ASSETS-LAS-VEGAS.md](ASSETS-LAS-VEGAS.md) | 352 |
| London | [ASSETS-LONDON.md](ASSETS-LONDON.md) | 475 |
| New York | [ASSETS-NEW-YORK.md](ASSETS-NEW-YORK.md) | 342 |
| Tokyo | [ASSETS-TOKYO.md](ASSETS-TOKYO.md) | 481 |
| Paris | [ASSETS-PARIS.md](ASSETS-PARIS.md) | 456 |
| Sydney | [ASSETS-SYDNEY.md](ASSETS-SYDNEY.md) | 438 |
| Dubai | [ASSETS-DUBAI.md](ASSETS-DUBAI.md) | 328 |
| Pondicherry | [ASSETS-PONDICHERRY.md](ASSETS-PONDICHERRY.md) | 327 |

## Cross-city P0 themes (every doc)

1. Signs/signals/street furniture and building archetypes are
   Seattle-gated in code; other cities get baked symbols only.
   Un-gate into per-city standards (MUTCD variants, Highway Code,
   Code de la route, IRC:67, Japanese, Australian, UAE).
2. Landmarks are spawn-relative set dressing, not true positions,
   several wrong asset/height (CN Tower, Tokyo Tower, Burj Khalifa,
   India Gate for Connaught Place, Marina lighthouse inland).
   True placement before any top-view/intro work.
3. No top-view backdrop/5s zoom outside Seattle (Pondicherry partial);
   gated on Seattle bake budget (<=64MB) + iPhone fps verdict.
   Toronto is template proof; do not fan out blindly.
4. Ambient traffic generic, ignores one-way in places, parked cars
   wrong scale/side; city fleets missing (streetcar Toronto,
   double-decker London, autos/two-wheelers India, kei Tokyo,
   ute/tram Sydney, cream taxis Dubai).
5. Units wrong in places: km/h speedometer in mph cities
   (Las Vegas, New York, London).
6. Graphics 12 techniques live in src/07b-graphics.js for all cities;
   each doc specs city tuning (monsoon, fog/smog, sand dust,
   wet neon, harbour sparkle, coastal haze).

## Notable city bugs found

- Pondicherry player auto renders Delhi green-yellow (painter branch).
- Mumbai kaali-peeli colours inverted; no autos allowed South Mumbai.
- Bengaluru player identity undecided: white cab vs green-yellow auto
  (Ganesh call, options in doc).
- Dubai road classes unnormalised, most roads render minor.
- Tokyo one-way vectors keyed by generic class names.

Licence: original procedural art only, no logos/crests/company
liveries, no satellite tiles, OSM ODbL attribution.

## Review 2027-01-01: landmarks/top-view, iconic cars, police

Grades are as found (doc truth vs playable crop), source-checked.
Docs corrected in this pass; game assets remain missing/wrong where
noted, so a corrected doc is not a shipped PASS.

| City | Landmarks + top-view | Iconic cars | Police accurate |
|---|---|---|---|
| Seattle | PARTIAL | PARTIAL | PARTIAL |
| Toronto | PARTIAL (placement FAIL) | PARTIAL | FAIL (pre-2017 livery) |
| Las Vegas | PARTIAL | PARTIAL | PARTIAL |
| New York | PARTIAL | PARTIAL | PARTIAL |
| Mumbai | PARTIAL | PARTIAL | PARTIAL |
| Delhi | PARTIAL | PARTIAL | PARTIAL |
| Bengaluru | PARTIAL | FAIL | FAIL |
| Chennai | PARTIAL | PARTIAL | PARTIAL |
| Pondicherry | PARTIAL | FAIL | FAIL |
| London | PARTIAL | PARTIAL | PARTIAL |
| Paris | PARTIAL | PARTIAL | FAIL (superseded livery) |
| Sydney | PARTIAL | PARTIAL | PARTIAL |
| Tokyo | PARTIAL | PARTIAL | PARTIAL |
| Dubai | PARTIAL | PARTIAL | FAIL (supercar role/lights) |

Key corrections: Toronto dark-grey/white-door scout cars; Paris grey
Peugeot 5008-class Police Nationale; Dubai regular green/white patrol
is pursuer, supercar tourist presence, blue lights; Bengaluru
green-yellow auto identity + Hoysala Ertiga/Innova red/blue;
Pondicherry saturated yellow/black auto + white Bolero-class police;
Mumbai kaali-peeli paint order + yellow/blue checker police;
Seattle SPD dark-navy PIU; London IRV/traffic Battenburg split;
Sydney General Duties vs Highway Patrol split; Tokyo JPN Taxi
dominance + Crown-class black/white police. Landmarks re-tiered
in-graph / edge / backdrop-only per playable crop in every doc.
