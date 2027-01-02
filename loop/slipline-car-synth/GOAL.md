# Slipline car synth — goal

Capped goal loop: max 3 rounds / 90 min, no-P0 ship gate, scope
freeze (new findings to backlog), verify locally every round,
deploy/verify live once at the end. Builder round 1 started
2027-01-02 (live s20270101-28 at brief time). No deploy/push in
round 1; independent reviewer next.

## Goal

Integrate Ganesh's pasted TypeScript CarAudioEngine procedural
synth, adapted to plain JS + Slipline telemetry, blended with the
existing real recorded samples, with A/B. Smart quotes in the
pasted code fixed to straight quotes (no curly quotes anywhere in
the new module).

## Criteria

1. All 5 chains present (engine dual-osc + resonant lowpass, road
   noise, turning droop/pan, drift + whistle, brake + ABS LFO)
   with the pasted math adapted and scale factors documented.
2. Telemetry mapping documented; pure functions
   (`carSynthParams`, `carTelemetryFrom`) gate-tested.
3. A/B blend (default) | synth | samples via `?audio=` query
   override and a persisted pause-menu button; siren/crash/rev/
   music untouched in all modes; total engine level roughly
   constant across modes (numbers in the module header).
4. No clicks: `setTargetAtTime` everywhere, nodes created once,
   no per-frame allocation in the synth update.
5. Muted / sim / hidden / pause silence.
6. `npm test` passes; new gates for `carSynthParams` (idle vs
   redline, drift gate, brake/ABS, pan/droop bounds, gain caps)
   and mode parsing. Note: `tests/gates.test.mjs` carried a
   pre-existing dirty hunk fixing `.mp3` -> `.wav` sample names,
   needed for the gates; staged with this work, said plainly.
7. Evidence: this file plus `round-01/evidence/` with a
   deterministic node harness (param table across telemetry
   states + fake-AudioContext node-graph check) and a 390px
   screenshot (pause button UI changed).

## Honest limits

Nobody can hear it headless. Levels, blend balance and whether
the synth sounds like a car need Ganesh's ears on a real device.
ABS is a decel proxy for the noise pulse, not a gameplay system.

## Ganesh steer 2027-01-01 19:11 PST (round 2 criteria)
References (recreate originally, synth/sample licence-safe, NO copied audio):
- Camry lunch-tray drift: FWD engine revving under load, plastic-tray scraping/chattering + muted tyre scrub, NOT sustained RWD squeal -> drift scrape layer.
- Camry TRD V6 flyby: throaty V6 exhaust builds pitch/volume approaching, peaks passing, doppler drop receding -> flyby traffic with pan/doppler.
- Chennai auto (youtube shorts EttfKQc_B5Q): rhythmic putt-putt/chugging small rickshaw engine, pitch/intensity fluctuating in traffic -> auto cities (Chennai/Delhi/Pondicherry etc per theme) get rickshaw engine character instead of car synth/sample blend.

## Score history
- Round 1: 6.5/10 ITERATE (independent reviewer, no P0, four P1s:
  frame-rate telemetry, ?audio= persisting itself, 22/22 claim false
  at commit, old synth never off). REVIEW.md in round-01/.
- Round 2 builder: all four P1s fixed + steer A/B/C implemented
  (scrape, flyby, rickshaw). Evidence round-02/evidence/
  (harness param tables + fake-AC graph, clean-tree npm test).
  Reviewer round 2 next; deploy once at loop end, not before.
- Round 2: 7.8/10 ITERATE (independent reviewer, no P0, one P1:
  flyby hook state machine — indefinite matched-speed drone,
  nominal-speed phantom, cooldown bypass on nearest-car switch,
  nearer matched car cuts engaged flyby; pure flyby curve, scrape
  and rickshaw passed). REVIEW.md in round-02/. Music still
  missing from HEAD (dirty WT 08 restoring it is another lane).
- Round 3 builder (final capped round): flyby hook rewritten as
  pure flybyStep state machine in src/04a-car-synth.js — engaged
  car tracked by identity, actual velocity from position deltas
  in flyState (car + player), engage only closing > 4 inside
  70m, release + 2.5s cooldown on every exit (95m, despawn/
  recycle, duck/inactive, teleport, quiet matched/stopped
  sustained 0.5s with gain taper), cooldown gates any car.
  Gate test with scripted sequences: approach-pass-recede,
  matched alongside, both stopped/held phantom, receding,
  despawn/duck switch during cooldown, nearer matched car,
  alpha-recycle/teleport. Evidence round-03/evidence/.
  Reviewer round 3 + Ganesh ears + music 08 lane before deploy;
  coordinator deploys once at loop end.

## Round 2 test honesty (P1.3)
Clean tree (HEAD archive + round-2 04a/gates only): 22/23. Sole
failure is the pre-existing music test
(`sandbox.musicIntensityFor is not a function`). Ancestry: music
commit 9ba0fcd (s20270101-14) IS an ancestor of HEAD, but commit
2ac39d1 (s20270101-18, traffic lane) deleted the whole 172-line
music block from src/08-input-ui-save.js, and every later commit
inherits that. The dirty working-tree 08 is byte-identical to
9ba0fcd's 08 (the music lane restoring it, uncommitted). So music
is missing from HEAD and, unless a dirty tree was deployed, from
live since s18. BLOCKER for any deploy claim of "tests pass":
land the 08 music lane first or state 22/23 with this failure
named. Round 2 does not stage or fix another lane's 08.
- Round 3 reviewer: 8.4/10 SHIP no P0/P1. Deploy s20270101-31 with music block restored (deleted in 2ac39d1 s18, WT restoration byte-identical to 9ba0fcd). Ears owed: blend/scrape/flyby/rickshaw on Ganesh iPhone, A/B ?audio=blend|synth|samples.
