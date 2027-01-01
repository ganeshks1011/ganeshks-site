# Round 01 evidence — vehicles

Capture: `node capture.cjs` (headless Chromium, local server, Seattle
timezone). Zero page errors; full state in capture-report.json.

- 01-contact-sheet-large.png — full 36-model fleet, game's own
  drawCar at sc 6.8, labelled with heightM. sedan shows steer +
  indicator, cabSedan shows brake glow.
- 02-contact-sheet-390.png — same fleet at gameplay scale (sc 2.81),
  390 wide: phone-size readability.
- 03-menu-seattle-390.png — Seattle menu, player cab preview.
- 04-gameplay-seattle-390.png — autoplay gameplay, patrol SUV +
  parked registry cars at kerbs, tyre marks behind the cab.
- 05-gameplay-patrol-suv-chase-390.png — forced seen scenario:
  Seattle patrol SUV chasing the yellow cab.
- 06-gameplay-ambient-staged-390.png — STAGED ambient placement
  (one registry traffic car placed 68 m ahead, frozen) so ambient
  traffic is visible in frame; unstaged ambient state (6 cars,
  models, distances, alphas) is in capture-report.json.
