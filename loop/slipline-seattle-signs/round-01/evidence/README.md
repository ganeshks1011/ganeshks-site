# Round-01 evidence — Seattle signs / signals / junctions

Capture: `node capture.cjs` (local static server + headless Chromium,
390x844 gameplay, timezone America/Los_Angeles). 0 page errors.
Counts/validate/perf in capture-report.json.

- 01-contact-sheet-large.png — every SIGN_REGISTRY painter at 2.6x:
  blades (3RD AVE / SPRING ST / ALASKAN WAY / far no-text), one-way,
  do-not-enter, stop, yield, turn-only L/R, parking, bus stop,
  signal red/amber/green.
- 02-contact-sheet-390.png — same at gameplay scale (u=1), 390 wide.
- 03-junction-3rd-spring-390.png — 3rd Ave northbound into Spring:
  paired blades, mast-arm signals by axis, junction box, crosswalks,
  bus lanes, one-way/do-not-enter, parking.
- 04-buslane-3rd-ave-390.png — 3rd Ave bus lanes (BUS ONLY +
  diamonds), bus-stop flags, SENECA ST blade.
- 05-alaskan-way-390.png — Alaskan Way median, cycle track,
  promenade edge, yield signs + shark teeth at Madison/Marion arms.
- 06-oneway-spring-2nd-390.png — one-way Spring St approach arrows
  and corner signs into 2nd Ave.
- 07-stop-pike-2nd-390.png — stop sign where Pike St ends at 2nd Ave,
  turn-only sign, PIKE ST blade.

Gameplay frames are frozen (paused, police moved away) at real graph
junctions; signal state is whatever the visual 26s cycle showed.
Headless proves placement/readability state, not feel or iPhone fps.
