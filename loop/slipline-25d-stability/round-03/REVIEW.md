# Slipline 2.5D stability — reviewer round 3 (final capped)

**Score: 8.0/10** (round 2: 7.0, round 1: 5.5)
**Verdict: SHIP** (ship gate is no P0; no P0 remains)

Scope: round-02 P0/P1 fixes and regressions only, judged from
round-03 evidence images, `capture-report.json`, and
`npm-test.txt`. New or residual minor findings are P2 backlog.
Stills cannot prove inter-frame swimming or iPhone feel; that
caveat stands and is not scored as a defect here.

## Round-02 P0 disposition — FIXED

- **Chennai (`car-chennai-anna-salai`) now reads as an auto
  with no label.** Narrow front cowl with the single front
  wheel tucked at the nose tip, handlebar inside body width,
  driver head clear of the canopy, ribbed black rear canopy,
  and both rear wheels proud of the body. The yellow-boat/iron
  read and the side wedge competing with the body are gone;
  the side band is now a thin gold edge. Margin is thin — the
  front wheel merges with the black cowl at small size (P2) —
  but canopy + driver + three-wheel stance passes round 1's
  test.
- **Dubai (`car-dubai-business-bay`) is fixed.** All four
  wheels straddle the body edge with no white gap, including
  the previously detached front-left. The left-rear black bar
  and flank stripes are gone, the rear wing/bar is narrowed
  and inset, and the thinned side band reads as a side, not
  an olive hull. Pointed nose + centred cabin reads as a
  supercar. Wheels are oversized/cartoonish (P2), not broken.
- **Seattle and police not regressed.** Both lineups remain
  clean: wheels touch the body, cabin centred, one coherent
  side face, soft shadow falling east/north-east, labels
  readable. In chase/cones/exit frames at 390px both cars
  read instantly and no shadow reads as a second body.

## Round-02 P1 dispositions

1. **Facade clamp/consistency — PASS (residual to P2).**
   The plain large roof at turn-045 bottom-centre now carries
   an obvious wall; the left-edge triangular shards in
   turn-045/135 are gone. Report `facadePx` low/mid/tower/max
   = 21/39/56/56, inside the 20–56px goal. Roads, lane dashes
   and intersections stay legible in all four turn frames; no
   facade swallows a road. One small diagonal-edge wall
   remains at turn-090 left and some plain roofs still read
   flatter than tiled ones — visible, not blocking (P2).
2. **Cone evidence — PASS as clarified.** Round 2 offered
   "individual cones, or amend the criterion to roadblock
   obstacles." The evidence takes the second branch and
   records it in `capture-report.json`: "cones" = police
   sight cones (`gameplay-chase-390`, red cone readable,
   blocked by buildings) plus the roadblock obstacle
   (`gameplay-cones-390` + crop: striped barricade, warning
   lights, ROADBLOCK label, readable at 390px). No literal
   traffic-cone objects exist to photograph. GOAL.md wording
   should be updated to match (P2, paperwork only).
3. **Gate evidence — PASS.** `npm-test.txt`: 8 pass / 0 fail
   in `games/slipline`; `capture-report.json` carries
   `npmTest: {pass: 8, fail: 0}` and `errors: []`. Rebake
   stability holds: same-heading 135 pre/post any-diff
   **0.01%**, >10/255 **0%** — the two frames are visually
   identical. Perf numbers (13.6 fps sweep) are capture-rig
   figures, not judged.

## Regressions

- None found. Rotation across 000/045/090/135 remains rigid
  in stills, walls stay obvious in gameplay frames, open
  EXIT (green ring + label) is readable and distinct from
  locked, sight cone and roadblock are readable, car labels
  readable at 390px.
- Evidence is local only; per GOAL criterion 3 the single
  deploy + live verification is still owed after this gate.
  SHIP here means the no-P0 gate is met, not that it is live.

## P0 (blocks ship)

- None.

## P1 (fix this loop)

- None. Loop is capped at round 3; residuals below go to
  backlog rather than another round.

## P2 (backlog, non-regression / residual)

- Chennai front wheel merges with the black cowl at gameplay
  size; a hub dot or mudguard contrast would separate it.
- Dubai wheels oversized relative to the tapered nose.
- One small diagonal-edge facade wall at turn-090 left;
  plain-roof wall height still varies vs tiled roofs
  (turn-000 bottom, exit frame bottom-left read flatter).
- Sight-cone wash still flattens detail (red cone in chase;
  white outline in cones frame is noisy) — carried from
  round 1, out of scope.
- Tiny parked cars/props read as debris at 390px; GARAGE/P
  labels clip at frame edges; muddy brown/grey roof palette,
  low road-vs-roof contrast in patches.
- Update GOAL.md criterion 2 wording ("cones" → sight cones
  + roadblock) to match the accepted clarification.
- Real-iPhone check still owed: turn feel, facade swimming
  in motion, and fps cannot be signed off from stills.

## Verdict

**SHIP.** The narrowed round-02 P0 (Chennai + Dubai
silhouettes) is fixed without regressing Seattle/police, all
three round-02 P1s are closed or acceptably clarified, tests
are 8/0, and the rebake diff stays at 0.01%/0%. Remaining
items are polish, correctly parked in P2 under the capped
loop. Next step is the single deploy + live verification in
GOAL criterion 3, then Ganesh's iPhone verdict.
