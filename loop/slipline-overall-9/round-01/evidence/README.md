# Round 01 evidence (builder, no self-score)

390x844 headless Chromium, local server, `capture.cjs`. Headless canvas on
this shared VM is far slower than a phone: fps/draw numbers are an
instrument check, NOT iPhone evidence. Real-device fps/feel still owed.

## Screenshots
- 01-menu-390.png — title, Map, teaching lines, car preview, Start,
  progress (Chase L1/20), Daily code, attribution.
- 02-teaching-swipe-390.png — swipe card, EXIT edge marker, HIDES/FAST.
- 03-beingseen-cone-follow-390.png — cone edge, FOLLOW badge, BEING SEEN.
- 04-chase-cone-meter-390.png — CHASE badge, cone edge, ONE catch meter.
- 05-searching-question-390.png — SEARCHING, ? last known label.
- 06-garage-390.png — GARAGE label while hunted.
- 06b-roadblock-390.png — ROADBLOCK label + L4 intro teaching.
- 06c-exit-390.png — EXIT marker staged.
- 07-roadblock-exit-autoplay-390.png — L4 autoplay, feint, CHASE.
- 08-result-slip-share-390.png — citation slip, Share, daily code.
- 09-turn-end-390.png — mid-turn 2.5D car/buildings, EXIT LOCKED label.
- cars-lineup.png + cars/*.png — all 14 city cars, silhouettes preserved.
- turn-test.webm — Seattle L3 autoplay through junctions (turn stability).

## Sim
- baseline-table.md (before) vs sim-table.md (after), seed 101,
  autoplay 16 runs L1/L3/L5, straight 8 runs L1/L5, all 14 cities.
- Final: every band passes (escape L1>=35 L3>=20 L5>=12.5, chase>2s/run,
  spotted-escape>0, straight=0, peak>=0.15). Vegas L5 12.5->25,
  Tokyo L1 chase pressure restored (peak 0.92, 28.8s/run),
  Pondicherry L1 peak 0.08->0.15, Sydney L3/L5 0->25/31.3.

## Perf (headless, caveat above; full data perf.json)
- Menu bake: 31 slices, max slice 501.7ms
  (buildings), total 2041ms, wall 6901ms,
  detail canvases 105.2MB. Bake is chunked (<=8ms budget per
  rAF slice, fallback render until done) but single generator sections
  still exceed the budget headless; menu is interactive before bake ends.
- Turn video: fps 4.6, frame avg 218.2ms,
  draw avg 121.64ms headless.
- City load (loadStats): first load 0.2-0.7s in Node after offgrid
  inversion (was 2-6s), repeat switch ~0-2ms via per-map cache.
- Facade px: low 21 / mid 39 / tower 56 / max 56.

## Gates
`npm test` in games/slipline: 8/8 pass.
