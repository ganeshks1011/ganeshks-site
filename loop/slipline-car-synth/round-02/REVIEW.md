# Slipline car synth — reviewer round 2 (independent, evidence + diff + own probes)

Commit reviewed: `4eade23` (builder round 2). I did not build this.
Headless: I cannot hear it. Score covers what is provable; blend
balance, scrape harshness, flyby/rickshaw character and "does it
sound like a car / auto" are Ganesh's ears on a real device and are
not scored up on faith.

Note: HEAD moved during this review — `44fb344` (s29 Las Vegas) now
sits on top of `4eade23`. Numbers below name which tree they came
from. The working tree is dirty (another lane's `index.html` +
music-restoring `08`); I did not use it as evidence except where
named.

## Score: 7.8/10 — Verdict: ITERATE (no P0, one P1)

All four round-1 P1s are genuinely fixed and gated, steer A (scrape)
and C (rickshaw) are solid in pure math and graph wiring, steer B's
pure flyby curve is right. What stops SHIP: the flyby *hook* state
machine has four provable defects (indefinite drone, cooldown
bypass, nearest-switch cut-out, nominal-speed phantom), the fix is
small, and the capped loop has its third round left. No P0, so the
ship gate technically passes; shipping anyway means shipping a
known drone bug plus an unheard default blend. Don't.

## P0

None. Nothing breaks the game, silences the siren, writes to
`ambientCars`, or grows nodes per frame (harness: 0 growth over 30
frames, same graph objects; my reading agrees — nodes once in
`ensureCarSynth`, failure latched in `carSynthFailed`).

## Round-1 P1 disposition — all four fixed

1. **dt invariance: FIXED.** `carRatesFrom` divides speed/heading
   deltas by real `performance.now` dt clamped [1/240, 0.1]s.
   Gate + harness: -30 m/s² decel and 1.8 rad/s turn at dt
   1/30, 1/60, 1/120 give identical accel -30, turnRate 1.8,
   brake 1, absActive true, steer 0.6874. Physics `update(dt)`
   runs per rAF with variable dt, so per-second rates are the
   correct unit. Residuals are P2 (below).
2. **`?audio=` session-only: FIXED.** Load path only reads
   localStorage; `refreshCarAudioLabel` is split from persistence;
   the only `localStorage.setItem` caller is
   `cycleCarAudioMode` -> `setCarAudioMode(mode,true)` from the
   pause button (grep-verified, no other callers). Gate: query
   load leaves store `undefined`, non-persist set leaves it
   untouched, persist set writes. Harness agrees.
3. **Test honesty: FIXED, claim verified myself.** Clean archive
   of `4eade23`, my own run: **22/23 pass, exit 1**, sole failure
   `background music intensity...` /
   `sandbox.musicIntensityFor is not a function` — exactly the
   builder's evidence. Pre-existing and unrelated: the same music
   test fails identically at `4eade23^`; ancestry checked by me:
   `9ba0fcd` (s14, music added) IS an ancestor of HEAD, and
   `2ac39d1` (s18, traffic lane) deleted exactly 172 lines from
   `src/08-input-ui-save.js`, the whole music block
   (`musicIntensityFor` present at `2ac39d1^`, absent at
   `2ac39d1` and at HEAD). Dirty working-tree `08` is
   byte-identical to `9ba0fcd`'s `08` (diff-checked) — another
   lane restoring it, correctly not staged here.
   **Music disposition (deploy blocker, not a car-synth defect):**
   music is missing from HEAD and, unless a dirty tree was
   deployed, from live since s18. No deploy may claim "tests
   pass" until the `08` music lane lands or the failure is stated
   as 22/23 (at `4eade23`) with the music failure named. For
   reference, clean archive of current HEAD `44fb344` (s29 added
   a Las Vegas test): my run **23/24**, same sole music failure.
   Pushing now deploys car synth + s29 with music still missing.
4. **Clean A/B old layers: FIXED.** `gateOldSynthLayers`
   re-issues module 4's exact targets from fresh
   `lastEngineParams` scaled by `mix.old` — engineGain
   (`ep.gain*(recorded?0.3:1)`), wind, scrub, intake, exhaust,
   drift, brake, brakeTone (`ep.brakeGain*0.55`) — so no
   read-`.value`-and-scale compounding; each frame recomputes
   from the same `ep` the original just used. Car cities:
   samples old x1 (existing behaviour), blend x0.35, synth x0
   with samples x0 (pasted synth alone, finally a clean A/B).
   Harness graph: synth mode all eight old gains 0, sample scale
   0; blend engineGain 0.00805 = 0.35x ep.gain 0.023; samples
   old drift = ep.driftGain, synth scrape 0. City beds, rain,
   siren ungated, as intended. Drift/whistle/scrape/brake now
   duck x0.6 while seen (round-1 P2, gate-checked).

## P1

1. **Flyby hook state machine: drone, cooldown bypass, cut-out,
   phantom.** The pure `flybyParams` is correct (below); the
   wrapper hook around `ambientCars` is not. My own probe driving
   `updateAudio` on the clean `4eade23` tree with a fake
   AudioContext:
   - **Indefinite drone:** once engaged, `flyState.car===best`
     bypasses the closing-speed check forever. Car matched speed
     alongside at 19.8m: flyGain **0.0356**, fund 90 Hz, frame
     after frame, no release until >95m/duck/inactive. A car that
     passed and then holds/yields near the player drones on.
   - **Nominal-speed phantom:** velocity is computed from
     `heading * c.speed`, but ambient `speed` is cruise speed —
     actual motion is scaled by holding/yielding/clearing/follow
     gap in 07-render. Player and car both stopped, car held 25m
     ahead with nominal speed 8: flyGain **0.0262**, fund
     107.7 Hz, for a car that is not moving.
   - **Cooldown bypass:** cooldown is set only on the
     `bestDist>=95` release path. Engaged car leaves, another car
     is nearest at 80m (flyby clears, no cooldown), that car at
     60m next frame engages immediately (flyGain 0.0059) —
     the claimed 2.5s cooldown does not hold. Duck/inactive/
     despawn exits also skip cooldown.
   - **Nearest-switch cut-out:** a nearer matched-speed car
     becomes `best`, the engaged car at 60m is ignored, flyGain
     drops to **0** mid-flyby.
   Fix shape (round 3, small): track the engaged car by identity
   (not nearest-only); derive its actual velocity from position
   delta stored in `flyState` (prev x/y/time — read-only, no
   alloc, fixes held/yielding phantom); release + start cooldown
   on *every* exit path (duck, switch, despawn, >95m, and
   |closing| near zero sustained ~0.5s so the pass peak, where
   closing crosses zero, is not cut); engage only on closing
   >4, not |closing| (a receding car should not start a flyby).
   Gate the hook, not just the pure curve — none of this was
   covered by gates or harness.

## Steer verification

- **A. Drift scrape: PASS (provable part).** Silent straight
  (slip 0: scrape 0, chatter depth 0, gate + harness). At full
  slip, speedNorm 0.8: scrape 0.075 @1044Hz Q1.1 with chatter
  17Hz depth 0.0413 (55%) vs screech 0.0227 @2520Hz Q9 vs
  whistle 0.0105 — scrape leads by 3.3x on param gain, and its
  broad Q1.1 band passes far more noise power than Q9, so it
  dominates in the graph too, possibly too much (ears). Chatter
  11-17Hz rises with slip; AM depth 55% never inverts. Screech
  x0.45 / whistle x0.5 cuts are in `CAR_SYNTH_SCALE` and gated.
- **B. Flyby pure curve: PASS.** Harness table, closing 18->-18,
  lateral 6m: gain 0.0059 @60m -> 0.0789 at pass -> 0.0059,
  cap 0.09 at dist 0; pitchRatio 1.081 approaching, 1.0 at pass,
  0.919 receding (clamp 0.86-1.14); fund 131.3 -> 121.5 ->
  111.7 Hz (90-160 band by relative speed, no dip at pass
  because fund uses total relSpeed, doppler uses closing); pan
  +0.757 -> 0 -> -0.757, sign flips through the pass (stylised
  sweep: centred at the pass even though the car is beside you —
  ears decide if that reads wrong). Hook: P1 above. Read-only
  on `ambientCars` (x/y/heading/speed/alpha reads only, grep +
  reading), nearest-only selection, 70m engage / 95m release
  radii as claimed, silent while seen (harness: flyGain 0,
  scrape ducked 0.022), silent menu/sim/muted via the shared
  active predicate, plays in all A/B modes (documented: traffic
  is not the player's car).
- **C. Rickshaw: PASS (provable part).** `isAutoCity` = theme
  player shape `"auto"`; gate over the real registry gives
  exactly chennai, delhi, pondicherry; Bengaluru sedan stays a
  car (grep confirms only those three `shape:"auto"` players).
  Pulse = rpm/60 clamped 15-60Hz (980rpm -> 16.33Hz, 3600+ ->
  60Hz ceiling), AM base 55% / depth 45% (peak = gain, never
  inverts), buzz 311-900Hz Q2.5, gain 0.051-0.10 ducked x0.6
  while seen. Samples reduced in auto cities in every mode:
  blend samples x0.12 + carEngine x0.15 + rickshaw x1; synth
  samples 0 + carEngine 0 + rickshaw x1.15; samples samples
  x0.15 + carEngine 0 + rickshaw x0.85 (old layers x0.35 in
  blend/samples auto). Harness Chennai blend: rickshaw base
  0.0528 + AM depth 0.0432 @60Hz, car engine gain 0.006,
  sample scale 0.12. Car-city rickshaw gain 0 in graph.

## Gains, silence, allocation

- Param caps are real but are not output caps: scrape base
  0.075 peaks at 1.55x under chatter AM (0.116 pre-mode-scale,
  0.145 in synth x1.25); brake peaks 1.8x under ABS depth;
  flyby 0.09 and rickshaw 0.10 sit behind osc pre-gains summing
  1.2; engine 0.095 behind 0.75 saw + 0.5 tri. A dynamics
  compressor (-18dB, ratio 8) exists upstream, so clipping is
  unlikely; pumping/masking (flyby 0.09 vs siren base
  0.007-0.026 before sample x3.5, ducked only when seen, not
  when a cop is merely near) is an ear question. P2.
- Silence paths verified by reading + harness: active predicate
  matches module 4 (`!muted && !hidden && phase==="playing" &&
  !sim`); inactive zeroes master and every chain gain including
  scrape/chatter/flyby/rickshaw/AM depths and both pans;
  module 4 zeroes sample loop gains itself (mode gain staying
  at scale is fine); muted also zeroes upstream masterGain;
  hidden suspends AC. `carPrev.init` resets on inactive, so no
  accel spike on resume. Sample-loop rewire now starts the mode
  gain at 1 and ramps via `setTargetAtTime` — round-1 click P2
  fixed.
- No per-frame allocation in 04a: preallocated
  rates/telemetry/params/mix/flyState, pure functions take `out`,
  ambient loop allocates nothing. Module 4's own per-frame
  allocations are pre-existing, out of scope. All 04a param
  writes `setTargetAtTime` tc 0.04 (one deliberate `.value=1`
  on the unconnected mode gain at first rewire).

## P2

- dt residuals: sim dt caps at 0.05s per rAF but 04a divides by
  real dt up to 0.1s, so a >50ms hitch understates accel/brake
  up to 2x for that frame (safe direction, brief dip). Panels
  above 240Hz understate rates proportionally (iPhone 120Hz
  fine). First active frame after inactive reports accel 0.
- Old-layer re-issue uses tc 0.04 for all eight layers, changing
  module 4's smoothing (wind was 0.15, scrub 0.05, intake/
  exhaust 0.09) even in samples mode x1 — "existing behaviour"
  is target-exact, not time-constant-exact. Possible zipper on
  wind; ears.
- Scrape gate starts at slipNorm 0.18 = |slip| 0.081 rad, well
  before render drift onset 0.2 rad; at true onset scrape is
  already ~38% of max. Documented as tray touching down; may
  read as cornering hiss. Ears.
- Rickshaw pulse pins at 60Hz above 3600rpm (gear model redline
  6200-6600), so most of the rev range only buzz/gain rise;
  60Hz AM is roughness, not putt-putt. Idle pulse 16-18Hz with
  fund 33-37Hz will be mostly buzz harmonics on phone speakers.
- Auto "Samples" mode: synth x0 also kills scrape/brake/road
  synth and skid sample is x0.15, so auto drift/brake is old
  layers x0.35 + faint skid only. Label says Samples, sound is
  rickshaw-primary by design; drift may feel empty. Ears.
- `ensureCarSynth` failure latch: a transient graph failure
  permanently disables synth + old-layer gating + sample scaling
  (falls back to existing behaviour, labels lie). Safe, silent,
  undiagnosed. Acceptable, named.
- Evidence limits: fake-AC `setTargetAtTime` sets values
  instantly, so harness gains are targets, not smoothed levels;
  node-growth window chosen with no module-4 one-shots; no
  hook-level flyby gate (see P1), no old-layer wind/scrub/
  intake/exhaust values printed for blend/samples (synth x0
  printed in full; code reading covers the rest).
- Version tag at `4eade23` is s20270101-28; `44fb344` already
  bumps the set to s29 including 04a. Deploy once at loop end
  with whatever the then-current tag is; do not deploy `4eade23`
  alone claiming green tests (music, above).

## Ear-check remainder (Ganesh, real device, before default blend ships)

Blend vs samples vs synth at idle/cruise/drift/panic-brake;
scrape vs screech balance and chatter rate (tray or hiss?);
flyby build/peak/doppler drop and pan sweep direction vs the
car on screen, plus whether it masks a near-but-unseen siren;
rickshaw putt-putt at idle and pinned-60Hz at cruise in
Chennai/Delhi/Pondicherry, muscle samples faint enough;
siren cut-through while seen with ducked drift/scrape/brake;
synth-only idle fundamental ~32Hz on phone speakers; compressor
pumping in synth mode full-slip + panic brake.

## Ship gate

No P0: gate passes. Verdict is still ITERATE — round 3 fixes the
flyby hook P1 and gates it, Ganesh hears the blend/scrape/flyby/
rickshaw, and the music `08` lane lands (or the 22/23 failure is
stated) before any deploy claim. Then deploy once, verify live.

REVIEW.md left uncommitted for the coordinator.
