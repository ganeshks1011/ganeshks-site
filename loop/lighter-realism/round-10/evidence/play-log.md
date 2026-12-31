# Lighter round 10 — play log

Build `l20261231-2`, seed 20261230, headless Chromium, synthetic PointerEvents,
sim stepped 0.25s via `__lighter.step`. Persona run below; particle peaks in
the table are from that run. Two small trims followed it (wake glitter rate,
smoke puffs); final peaks/bench are listed separately and in play-log.json
under `finalChecks`. Headless numbers are not phone evidence.

| Persona | Complete | Countdown at | Released | Still carrying | Kept | Gate stall | Longest event gap |
|---|---:|---:|---:|---:|---:|---:|---:|
| Active | 50.25s | 44s | 8 | 0 | 5 | 0s | 6s |
| Clumsy | 65.5s | 59.25s | 3 | 5 | 5 | 9.25s | 10.5s |
| Passive | 82.5s | 76.25s | 0 | 8 | 2 | 9.75s | 12.25s |

- No accidental releases. Clumsy made 1 drag starting on a weight; it did
  not release. Taps: active 8/8 landed, clumsy 3/3 landed.
- No pacing gap over 15s in any persona (longest 12.25s passive).
- Active and clumsy tapped to join the countdown at its start; passive
  never tapped and still finished, welcomed, keeping 2 vs active's 5.
- Altitude capped at 2,027 m in all personas.
- Dock: houseX = dockX = 310 in all personas; houseY within 6px of dockY
  (active 194 vs 200, clumsy 202 vs 201, passive 201 vs 199) — the house
  bobs gently at the dock rather than sitting mathematically flush.
- Personal lines: active "I put regret down first. I'm carrying hope, one
  small win, friendship, curiosity, and laughter. The heavy things are
  down."; clumsy ends "Still carrying doubt, worry, hurry, and a few more,
  for now."; passive "I brought it all with me. They made room anyway."

## Particle peaks (quality 1 throughout)

Caps: sparks 520, glitter 420, smoke 28, rockets 10 (round 9: 820/560/36/14).

- Persona run peaks: sparks 419/416/492 of 520; glitter 420/420/420 of 420;
  smoke 28/28/28 of 28.
- After wake-rate and smoke-puff trims: passive rerun peaks sparks 420/520,
  glitter 322/420, smoke 28/28 (smoke trim landed after that rerun).
- Final finale bench (DSF2, headless VM software raster): avg 602.92ms/frame,
  p50 600ms, p95 899.9ms over 34 frames; peaks sparks 359/520, glitter
  143/420, smoke 24/28 at quality 1. This is a software-raster floor, not a
  phone GPU measurement; real-device fps still needs Ganesh's iPhone.

## Test hooks

- `?test=full`: phase=ended, released=8, kept=courage,hope,friendship,
  laughter, altitude=2,027 m, end card visible, share note present only
  because the hook clicks share.
- `?test=passive`: phase=ended, released=0, kept=courage,small wins,
  altitude=2,027 m, end card visible.
- Personal-line variants verified: dropped nothing, collected nothing
  ("I kept: getting here."), kept five all dropped, still carrying many.
- Zero console messages across capture, play, bench and test-hook runs.
