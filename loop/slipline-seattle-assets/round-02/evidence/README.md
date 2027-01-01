# Round 02 evidence — vehicles P1 fixes

Capture: `node capture.cjs` (headless Chromium, local server, Seattle
timezone). Zero page errors; full state in capture-report.json.
Local only, nothing deployed, nothing staged.

Round-01 reviewer P1s addressed:

1. Patrol SUV glasshouse/height — longer/wider glasshouse, deeper
   windshield + stepped rear glass, roof rails/crossbars, slate roof
   tone, tighter light-bar glow (no pink roof wash), body/cabin lean
   scales with heightM (tall lean capped 12.5px).
2. Plaques cap roof — POLICE/TAXI word runs along the roof length,
   plaque capped to 86% of roof panel width and to the roof run
   (`roofPlaqueDims`, gate-asserted for 17 police/taxi models).
3. policeSupercar word fit — whole POLICE on a rear-deck plaque
   inside the body width (09 crop; was "OLIC").
4. Shadow/side slab soften — cast/contact shadow alpha and offset
   cut, side shade lightened, footprint edge stroke, side-face
   window band/pillars/sill so the flank reads as car side, ambient
   paints lightened out of near-black.
5. Tyres visible gameplay — tyres pushed outboard + thickened,
   sidewall ring/tread/hub contrast up (01/02/09, gameplay corners).
6. Headlight beam visible dusk gameplay — beam/pool alpha and length
   up, scaled by cfg.night (`beamAlpha`, gate-asserted dusk > day);
   07 is L17 dusk (night 0.18, beamPlayer 0.40 vs day 0.30), beam
   trapezoid reads ahead of the cab; sheet hero models show the
   dusk beam pass (01/02 sedan, cabSedan, policeSuv).
7. Ambient traffic visible unstaged safely — 10 cars, spawn ring in
   the visible band ahead (forward 70-145m, never <62m player /
   <52m police at spawn), fade 38m player / 32m police / 56m
   same-lane ahead. 04/05 show crossing traffic unstaged; 06 is the
   first sampled frame with a framed visible ambient car, nothing
   placed or frozen (samples in capture-report.json).

Files:

- 01-contact-sheet-large.png — full 36-model fleet at sc 6.8.
- 02-contact-sheet-390.png — fleet at gameplay scale, 390 wide.
- 03-menu-seattle-390.png — Seattle menu, player cab preview.
- 04-gameplay-seattle-390.png — autoplay gameplay, ambient crossing.
- 05-gameplay-patrol-suv-chase-390.png — forced seen scenario:
  patrol SUV chasing the yellow cab, ambient traffic crossing ahead.
- 06-gameplay-ambient-unstaged-390.png — unstaged ambient frame
  (sampled, not placed; see ambientSamples in capture-report.json).
- 07-gameplay-dusk-beam-390.png — L17 dusk, headlight beam ahead.
- 08-gameplay-dusk-patrol-suv-390.png — L17 dusk forced seen chase.
- 09-crop-patrol-suv-supercar-gameplay.png — enlarged crops:
  policeSuv, policeSupercar, gameplay cab + patrol SUV.

Gate: `npm test` in games/slipline — 9/9 pass. Headless proves
readability state, not feel; Ganesh iPhone verdict still owed.
