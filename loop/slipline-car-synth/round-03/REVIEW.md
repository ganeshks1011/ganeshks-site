# Slipline car synth — reviewer round 3 (independent, final capped round)

Commit reviewed: `9d05778` (builder round 3, on top of `ed0fbd5`
s20270101-30). I did not build this. Scope freeze honoured: only
the round-2 flyby P1 fix + regressions were reviewed; round-2 P2s
and steer A/C verdicts stand as written there and were not
re-opened. Headless: I cannot hear it. Score covers what is
provable; blend balance, scrape harshness, flyby/rickshaw
character are Ganesh's ears on a real device (remainder below).

## Score: 8.4/10 — Verdict: SHIP (no P0, no P1; deploy conditions below)

The sole round-2 P1 is genuinely fixed, gate-tested at hook level,
and my own probes on a clean archive of `9d05778` reproduce the
builder's numbers and find no regression. What keeps this below
9 is not code: the default blend has still never been heard, and
the music test failure (another lane) blocks any "tests pass"
deploy claim. Neither is a reason to iterate the car synth
further in a capped loop; both are deploy conditions.

## P0

None. Diff is confined to `src/04a-car-synth.js` (+ gates, GOAL,
evidence). `flybyStep` reads ambient `x/y/alpha` only, never
writes `ambientCars`; no per-frame allocation (caller-owned
`flyState`/`flyParams`, `out||{}` only if a caller passes none —
the wrapper passes the preallocated `flyParams`); identity scan
is O(ambient count) with no allocation; all param writes remain
`setTargetAtTime` tc 0.04.

## Round-2 P1 disposition — FIXED, all four defects

Verified against the diff, the round-03 harness traces, the new
gate test, and my own scripted probes (60fps unless stated) on a
clean `git archive 9d05778` tree:

1. **Indefinite drone: FIXED.** Engaged car is tracked by
   identity; quiet release when `|closing|<1.5` and
   `relSpeed<2.5` sustained 500ms, gain tapering through the
   window (relSpeed term correctly spares the pass peak, where
   closing crosses zero at full relative speed). Harness:
   matched alongside releases 5100ms, 600ms after matching
   (was: 0.0356 forever). My 60fps probe: release 683ms after
   matching, taper in effect. Pass peak intact at 60fps:
   peak gain 0.0789 at t=3317ms vs actual closest approach
   3333ms, closing sign flips at 3350ms — velocity smoothing
   (blend `dt*8`) costs ~17ms of doppler lag, inaudible class.
2. **Nominal-speed phantom: FIXED.** Actual velocity from
   position deltas for car and player, stored in `flyState`;
   nominal `heading*speed` is never read (grep + diff: the old
   hook is deleted, no `.speed` read remains in 04a). Both
   stopped, nominal speed 8 at 25m: max gain 0 over 3s (was
   0.0262). My probes: stopped car with ±5cm position jitter
   at 60fps never engages, max gain 0; and the converse is
   right — player driving past a stopped car at 15 m/s does
   engage, peak 0.082 (a real whoosh, not a phantom).
3. **Cooldown bypass: FIXED.** Every engaged exit goes through
   `flybyRelease`, which always starts the 2.5s cooldown:
   past 95m, despawn, alpha-recycle (`alpha<0.3`; ambient
   recycle resets alpha to 0, checked in 07-render), teleport
   (>60 m/s apparent), dt hitch >0.5s, duck/inactive (wrapper
   calls `flybyRelease(flyState,performance.now())` on the
   inactive path; repeated inactive frames do not extend the
   cooldown since `engaged` is already false), and quiet.
   Cooldown gates any car: harness despawn-then-switch stays
   silent until t=3000ms, then engages. Candidate-only
   release correctly starts no cooldown (it never sounded).
4. **Nearest-switch cut-out: FIXED.** While engaged, the car
   is followed by identity wherever it goes; a nearer matched
   car cannot cut it. Harness min gain with nearer car present
   and engaged car in range: 0.0025 (was: cut to 0). Gate
   asserts `st.car===a` and gain >0 throughout.

Engage discipline also matches the round-2 fix shape: only
closing >4 m/s inside 70m, after one tracked frame so velocity
is known (first-frame gain 0, gated); receding/matched cars
never start a flyby (gated).

## Tests and music disposition

My own clean-tree run (`git archive 9d05778`, games/slipline
subtree, `npm test`): **24/25 pass, exit 1**, sole failure
`background music intensity...` /
`sandbox.musicIntensityFor is not a function` — identical to
the builder's `round-03/evidence/npm-test-clean.txt`, including
the new round-3 flyby gate passing. No regression: all car
synth gates (round 1 params, telemetry/A/B, round 2
dt/scrape/flyby/rickshaw, round 3 hook) pass.

**Music disposition (deploy blocker, not a car-synth defect,
unchanged from round 2):** `musicIntensityFor` is absent from
`9d05778`'s `08-input-ui-save.js` (grep count 0); the dirty
working-tree `08` is +172 lines and byte-identical to
`9ba0fcd`'s `08` (diff-checked by me) — the music lane
restoring it, correctly not staged in this commit. Music is
missing from HEAD and, unless a dirty tree was deployed, from
live since s18. The coordinator must land the `08` music lane
before deploying, or state 24/25 with this failure named. No
deploy may claim "tests pass" until then. Working-tree 25/25
claims (builder's) depend on that dirty `08` and prove nothing
about HEAD.

## P1

None.

## P2 (backlog, scope freeze — none block ship)

- **Cooldown-expiry onset jump.** Candidate tracking continues
  during cooldown, so at expiry a car already close engages at
  full curve gain in one frame: my 60fps probe, gain
  0 -> 0.0579 at t=3000ms (harness 100ms frames: 0 -> 0.0401).
  `setTargetAtTime` tc 0.04 softens it to a fast swell, not a
  click, but it will not sound like an approach. Ears; a
  short engage fade is the fix if it reads wrong.
- **Candidate limit (documented in code, confirmed by probe).**
  A nearer matched/stopped car stays the candidate and blocks
  a farther closing car: matched car at 15m, closing car
  peaking at 25m — never engages, max gain 0. Silence is the
  safe failure and it can never cut an engaged flyby, but in
  dense traffic some real flybys will be missed.
- **Slow-relative-motion tail.** Quiet release needs
  `|closing|<1.5`; a car receding at exactly 2 m/s from 20m
  stays engaged until 95m (~40s), gain decaying 0.015 at 36m
  to 0.0039 at 76m. That is a genuine slow pass fading with
  distance, not the round-2 constant drone, but the tail is
  long. Same class: slow approach at closing 2 m/s rides the
  curve up. Ears/backlog.
- **Recycle within teleport threshold.** A recycled ambient
  object reappearing <60 m/s apparent (e.g. 20m jump across a
  0.4s hitch) while engaged would be followed as the same car.
  Alpha reset to 0 on recycle covers the real path; this needs
  alpha already >=0.3 at the new spot. Rare, bounded by the
  95m/quiet releases.
- **Stale fly params on silent frames.** `flybyStep` zeroes
  only gain/closing on exit paths; fund/filter/pan keep last
  values and are applied at gain 0. No audible effect; named
  for completeness.
- Round-2 P2s stand (dt hitch understating rates, old-layer
  tc changes in samples mode, scrape onset before render
  drift, rickshaw pulse pinned at 60Hz, auto Samples drift
  thinness, `ensureCarSynth` failure latch, fake-AC evidence
  limits). Not re-reviewed under scope freeze.
- Version tag at `9d05778` is still s20270101-30 (no bump in
  this commit). Coordinator bumps/deploys once at loop end
  with the then-current tag and verifies live; do not deploy
  this commit alone claiming green tests (music, above).

## Ear-check remainder (Ganesh, real device — the unheard part)

Nothing in rounds 1-3 has been heard by anyone. Before the
default blend is called good: blend vs samples vs synth at
idle/cruise/drift/panic-brake; scrape vs screech balance and
chatter rate (tray or hiss?); flyby build/peak/doppler drop
and pan sweep vs the car on screen, cooldown-expiry onset
(P2 above), and whether flyby masks a near-but-unseen siren;
rickshaw putt-putt at idle and pinned-60Hz cruise in
Chennai/Delhi/Pondicherry, muscle samples faint enough; siren
cut-through while seen with ducked drift/scrape/brake;
synth-only idle fundamental ~32Hz on phone speakers;
compressor pumping in synth mode full-slip + panic brake.
If the blend balance is wrong, that is a tuning follow-up with
`?audio=` A/B, not a reason this code should not ship.

## Ship gate

No P0, no P1: gate passes. Verdict SHIP for the car synth.
Deploy conditions for the coordinator, in order: (1) land the
`08` music lane or state 24/25 with the music failure named;
(2) deploy once with a fresh version tag, verify live;
(3) Ganesh ear-check above on a real device, tuning follow-up
if the blend/scrape/flyby/rickshaw balance is off. This was
the final capped round; no round 4 is warranted by anything
found here.

REVIEW.md left uncommitted for the coordinator.
