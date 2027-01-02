# Round-01 evidence — Seattle building archetypes (loop 4)

Capture: `node capture.cjs` (local static server + Playwright,
390x844 gameplay frames frozen at real junctions, contact sheets
painted by the game's own `__SLIPLINE__.buildings.drawSample`,
which calls the exact `drawBuildingVector` the game uses).
0 page errors. Baseline (pre-change) frames were captured to
/tmp with `OUT=` and compared: generic facades, no archetypes.

- `01-contact-sheet-large.png` — all 10 archetypes labelled at
  near-gameplay scale: retail (awning + blade), podium, parking
  (decks + P blade + roof deck), Pioneer brick, condo balconies,
  hotel canopy + H blade, theatre marquee + star blade,
  construction hoarding/plates/crane, alley/service, generic.
- `02-contact-sheet-390.png` — same sheet at 390 wide.
- `03-downtown-retail-podium-390.png` — downtown gameplay.
- `04-pioneer-south-390.png` — south downtown / Pioneer, filler
  fabric behind (awning rationing on filler visible).
- `05-belltown-condo-hotel-390.png` — north downtown.
- `06-waterfront-west-390.png` — Alaskan Way side, parking roof
  deck + retail awning at the kerb, no road overlap.
- `capture-report.json` — shots, frame junctions, archetype
  validation (baked counts: retail 56, podium 17, parking 8,
  pioneer 16, condo 11, hotel 8, theatre 6, construction 4,
  service 4, generic 41; filler retail/pioneer/service/generic),
  perf snapshot.

Gates: `npm test` in games/slipline — 12/12 pass, including the
new archetype registry/assignment test (Seattle every archetype
assigned, theatre only with culture POI, tower form gates,
determinism, Toronto all-generic, protrusion <= pad).

Honest remainders: assignment is semantic-by-proxy (POI kind,
district, form), not surveyed use. Facade features paint at
detail>=1 only; dive silhouette unchanged. Crane is static.
Headless frames prove paint, not iPhone feel/fps — owed
post-deploy. Local only, nothing staged or deployed.
