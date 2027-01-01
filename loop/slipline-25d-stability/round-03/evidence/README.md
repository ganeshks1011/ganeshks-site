# Round-03 evidence (builder, final capped, local only, no deploy)

Same 390x844 lineups / turn sweep / rebake pair / chase / cones /
open EXIT as round-02, fresh local server process after edits
(`capture.cjs`; run with `TMPDIR` pointed at a writable scratch
dir — the shared `/tmp` was 100% full and crashed Chromium).

## Round-02 P0/P1 disposition

- **P0 Chennai + Dubai silhouettes** (`games/slipline/src/07-render.js`
  `drawCar` only): side band thinned on narrow bodies (body lean cap
  10.5px -> 6px auto / 5.5px supercar, shade alpha .58 -> .36);
  top wheel pass for auto + supercar only — full wheel pills
  straddling the body edge, no white gap (Dubai front wheels moved
  onto the tapered nose edge); Chennai canopy narrowed/shortened
  clear of the driver, both rear wheels proud of it, single front
  wheel tucked inside the nose tip under a mudguard band, no plate
  bar across it, handlebar inside body width — canopy + driver +
  three wheels read with no label. Dubai side intakes and
  full-length flank stripes removed, rear wing narrowed/inset,
  rear plate only. Seattle sedan and police drawing paths
  untouched (lineup + police lineup in evidence).
- **P1 facade shards / plain large roofs**: facade edges shorter
  than 0.55x the wall height or near-parallel to the lean
  (facing < 0.16) no longer sweep triangular shards; wall height
  capped at 0.62x footprint narrow dimension (was 0.9x, floor
  20px); plain large roofs floored by area (24-30px for
  area > 600), filler walls floored at 20px. Turn frames:
  bottom-centre plain roof in turn-045 now carries an obvious
  wall; left-edge shards in turn-045/135 gone, one small
  diagonal-edge wall remains at turn-090 left.
- **P1 cone evidence**: clarified, no code change. GOAL
  criterion 2 "cones" = police sight cones (`gameplay-chase-390`)
  plus the roadblock obstacle (`gameplay-cones-390` + crop). The
  game has no individual traffic-cone objects; the roadblock is a
  striped barricade with warning lights and a ROADBLOCK label.
  Also recorded as `coneClarification` in `capture-report.json`.
- **P1 gate evidence**: `npm-test.txt` is the `npm test` run in
  `games/slipline` for this round: 8 pass / 0 fail.
  `capture-report.json` carries `npmTest: {pass: 8, fail: 0}`,
  `errors: []`, rebake pixel diff any 0.01% / >10 0%.

No score claimed (builder). No deploy, nothing staged.
