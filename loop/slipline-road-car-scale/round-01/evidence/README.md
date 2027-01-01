# Round 01 evidence — road/car scale

Capture: `node capture.cjs before|after` (local static server, headless
390x844, deterministic staging on the longest major edge; Dubai falls
back to its longest edge, roadClass "secondary").

Shots (before- and after-):
- seattle-opposing-390 + crop: player+police abreast, opposite headings
- seattle-abreast-390 + crop: same position/heading (defect repro)
- seattle-tail-390 + crop: police 10m behind, same heading
- seattle-gameplay-390: normal chase scenario, live sim
- chennai-opposing-390 + crop: auto rickshaw, left-hand traffic
- dubai-opposing-390 + crop: supercar, minor-class roads
- menu-390

Numbers: measurements.md (+ measurements-before/after.json,
capture-report-before/after.json). Tests: npm-test.txt (8/8 pass).
