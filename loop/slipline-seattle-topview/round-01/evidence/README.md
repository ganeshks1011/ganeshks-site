# Evidence — Seattle top-view round-01 (390x844, DPR2, headless)

Capture: `node capture.cjs` (local server, Seattle by timezone).
Intro frames are staged at exact dive times by clamping the intro
clock (`stepIntroZoom` wrapper) so screenshots land on the real dive
curve at 0 / 1.5 / 3 / 5 s; the unstaged dive duration is measured
separately on reload (`realDiveMs` in capture-report.json).

- 01-intro-0s-390.png — city band: curved Elliott Bay, piers, Colman
  Dock + queue lanes, aquarium dome, monorail guideway + stations,
  Columbia/Library/Spheres plan detail, stadiums, Lake Union.
- 02-intro-1.5s-390.png — district band (sc 0.405): graph roads are
  faint lit lines by hierarchy, no playable-rectangle stamp, no seam.
- 03-intro-3s-390.png — street band (sc 1.01): detail fabric +
  extruded buildings opaque, backdrop gone, markings not yet in.
- 04-intro-5s-landing-390.png — landing (sc 2.80): gameplay frame,
  HUD in, markings full.
- 05-gameplay-alaskan-shoreline-390.png — curved shore + piers +
  promenade at gameplay scale (Madison/Marion & Alaskan Way).
- 06-gameplay-downtown-390.png — downtown gameplay (3rd & Spring).

Measured (capture-report.json, final run): 0 page errors; real dive
5146 ms; canvas total 55.0 MB of 64 MB budget (detail 23.5 +
backdrop 20.4 + noise 3.5 + composites 7.6); max bake slice 48.7 ms
(backdrop fabric row), detail max 40.6 ms. Baseline before this
round: ~67 MB at menu / ~74 MB gameplay resident (backdrop 31.5 MB
uncounted), detail max slice 88.5 ms in signs-loop capture, backdrop
baked synchronously at intro start, graph rectangle stamped at 1.5 s.

Honest limits: headless slice times vary run to run (occasional
>50 ms spikes under CPU contention in intermediate runs; final run
48.7 ms). Headless fps (~12, DPR2 software canvas) does not prove
iPhone dive feel/fps — that verdict is owed post-deploy.
