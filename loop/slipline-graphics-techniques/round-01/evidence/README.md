# Round 01 evidence — graphics techniques

Capture: `node capture.cjs before|after` (390x844, DSF 2, headless
Chromium, Seattle default by timezone). Same URLs both prefixes:
chase dry/rain = `autostart=1&nointro=1&scenario=seen` (police
staged 42m behind, paused), crop = rain chase + `setView({zoom:2.1})`
clipped, perf = autoplay + rain live, rAF deltas 8s after bake.
`node perf-probe.cjs` isolates per-pass cost in one session.

Files: before/after-chase-dry-390.png, before/after-chase-rain-390.png,
before/after-crop-car-building-390.png, perf-before.json,
perf-after.json, perf-probe.json.

Headless is software raster: absolute fps (~5-6) is not device fps;
deltas quantize to 16.7ms. Before p50 166.6ms → after 183.3ms;
in-session probe all-on 166.7 vs all-off 133.3 (fog blends + grade
overlay). Canvas 54.8→54.9MB (+0.775MB gfx sprites). npm test 13/13.
Real-iPhone fps/feel still owed; no deploy this round.
