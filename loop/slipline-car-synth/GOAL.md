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
