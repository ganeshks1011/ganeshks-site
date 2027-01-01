# Round 02 evidence — road/car scale

Capture: `node capture.cjs` (local static server, headless 390x844,
deterministic staging; staged police are patrol so no FOLLOW pill or
eye marker crowds the bodies). Log: capture.log. Numbers:
measurements.md (+ measurements.json, capture-report.json with
per-shot sim/drawn centre separation, heading difference and
passShift). Tests: npm-test.txt.

Shots (each staged shot also has a 2x crop):
- seattle-opposing-390: oncoming pass, police 9m ahead in the
  opposite lane, heading flipped 180 degrees (red taillights up,
  white headlights down, opposite the taxi)
- seattle-abreast-390: same centre/heading, natural passShift
- seattle-tail-390: police 10m behind, same heading
- seattle-crossing-390: perpendicular junction crossing, both sim
  centres exactly on junction node 18 (Madison Street x 1st
  Avenue), heading difference 90 degrees, player on top
- seattle-contact-390: true contact, same centre/heading with
  policePassShift forced to 0 in staging only (drawn centres
  coincide, 0px apart); player visible/identifiable on top via
  render order, gold ring and pale outline
- seattle-gameplay-390: live chase scenario
- seattle-nearmiss-390: same chase frame frozen with the
  NEAR MISS +100 popup, label clear of the player body
- chennai-opposing-390: auto rickshaw, left-hand traffic, oncoming
- dubai-opposing-390: supercar on minor-class roads, oncoming,
  +10.2px body gap
- dubai-abreast-390: supercar same-direction minor pass, +10.0px gap
- menu-390
