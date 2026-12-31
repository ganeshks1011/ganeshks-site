# Lighter round 8 play log (build l20261230-9, seed 20261230)

Headless Chromium shell, 390x844 DSF1, synthetic PointerEvents (tap = down/up on a weight; drag = down/move/move/up), sim stepped 0.25s via `__lighter.step`. Active decides every 2.5s and releases up to 8; clumsy every 4.5s, releases up to 3, imperfect steering, one drag from a weight; passive gives no input. Synthetic tap duration is near-zero, so the 600ms quick-tap window and real touch feel are not stress-tested here.

| persona | complete | countdown | joined | released | still | kept | cloud-gate stall | taps/missed | drags from weight | accidental releases | longest event gap | gaps >15s |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| active | 51.75s | 45.25s | 45.25 | 8 | 0 | 5 unique | 0s | 8/0 | 0 | 0 | 10.5s after 34.75s | 0 |
| clumsy | 63.5s | 57.25s | 57.25 | 3 | 5 | 5 unique | 11s | 3/0 | 1 | 0 | 9.5s after 38.5s | 0 |
| passive | 79.75s | 73.5s | auto | 0 | 8 | 5 unique | 12.75s | 0/0 | 0 | 0 | 11s after 53.25s | 0 |

Cloud-gate stall = time playing with progress in [0.52, 0.80) and >3 weights left; the game's own gateTime agrees (active 0s, clumsy 10.98s, passive 12.65s). Offered-minus-kept is not a miss count: the unchosen balloon of a pair drifts to a neighbour by design. Kept labels are unique in all three runs; altitude caps at 2,027 m in all three.

## active

- Released: regret, fear, comparing, doubt, worry, hurry, grudges, perfect
- Still carrying: none
- Kept: hope, family, laughter, rest, curiosity (offered: hope, family, laughter, curiosity, curiosity, rest)
- Personal line: “I put regret down first. I’m carrying hope, family, and laughter. And I set the others down.”
- Peak particles: sparks 818/820, glitter 525/560, smoke 36/36, total 883
- Events: 2.25s story:hint; 5.5s released regret; 6.25s balloon offered hope; 6.25s balloon offered family; 7.5s kept hope; 8s released fear; 9.25s kept family; 10.25s released comparing; 12.75s released doubt; 15.25s released worry; 15.25s story:seen; 16.75s balloon offered laughter; 16.75s balloon offered curiosity; 17.25s kept laughter; 17.75s released hurry; 19.5s story:neighbours; 20.25s released grudges; 23s released perfect; 23.75s story:closer; 26.5s story:nearly; 27.5s balloon offered curiosity; 27.5s balloon offered rest; 28s kept rest; 29s kept curiosity; 29s story:help; 34.75s story:almost; 45.25s countdown begins; 45.25s tapped to join countdown

## clumsy

- Released: fear, comparing, doubt
- Still carrying: regret, worry, hurry, grudges, perfect
- Kept: hope, courage, small wins, family, rest (offered: hope, courage, courage, small wins, family, rest)
- Personal line: “I put fear down first. I’m carrying hope, courage, and one small win. Still carrying regret, worry, hurry, for now.”
- Peak particles: sparks 820/820, glitter 480/560, smoke 36/36, total 869
- Events: 2.25s story:hint; 7.5s released fear; 8.25s balloon offered hope; 8.25s balloon offered courage; 9.75s kept hope; 11.5s clumsy drag from weight (released=false); 16.25s released comparing; 17s balloon offered courage; 17s balloon offered small wins; 17.5s kept courage; 19.75s kept small wins; 19.75s story:help; 20.75s released doubt; 24s story:seen; 26.25s balloon offered family; 26.25s balloon offered rest; 27.75s kept family; 29.75s kept rest; 34.25s story:neighbours; 38.25s story:nearly; 38.5s story:closer; 48s story:almost; 57.25s countdown begins; 57.25s tapped to join countdown

## passive

- Released: none
- Still carrying: regret, fear, comparing, doubt, worry, hurry, grudges, perfect
- Kept: hope, rest, courage, family, small wins (offered: hope, courage, rest, small wins, courage, family, friendship, small wins)
- Personal line: “I brought it all with me. They made room anyway.”
- Peak particles: sparks 813/820, glitter 543/560, smoke 36/36, total 861
- Events: 2.25s story:hint; 8.25s balloon offered hope; 8.25s balloon offered courage; 12.5s kept hope; 17.25s balloon offered rest; 17.25s balloon offered small wins; 23.25s kept rest; 24.25s balloon offered courage; 24.25s balloon offered family; 30.5s kept courage; 30.5s story:help; 31s kept family; 31.75s balloon offered friendship; 31.75s balloon offered small wins; 35.5s kept small wins; 35.5s story:seen; 41s story:gate0; 48s story:neighbours; 52.5s story:closer; 53.25s story:nearly; 64.25s story:almost; 73.5s countdown begins

## Test hooks

- ?test=full: phase=ended | released=8 | kept=laughter | altitude=2,027 m | line=I put regret down first. I’m carrying laughter. And I set the rest down. | shareNote=Copy the link from your address bar to send it. | endHidden=false
- ?test=passive: phase=ended | released=0 | kept=friendship,hope,rest,family,laughter | altitude=2,027 m | line=I brought it all with me. They made room anyway. | shareNote=Copy the link from your address bar to send it. | endHidden=false
- Personal-line variants: dropped nothing = “I brought it all with me. They made room anyway.”; collected nothing = “I put fear down first. I kept: getting here. And I set the rest down.”; kept rest = “I put fear down first. I’m carrying rest, and hope. And I set the others down.”
- Console messages during persona + test runs: 0

## Perf (honest)

Finale bench, headless DSF2, 35 frames: avg 1562.32 ms/frame, p50 1483.3, p95 2783.3, max 3083.1; peak sparks 732, glitter 157, smoke 36, total 927. Headless Chromium shell, VM software raster under contention, DSF2 finale load. Measured before the final pacing-only retune (PASSIVE_SECONDS 104->92, help-balloon magnet, one story beat, rocket ribbon widened); particle caps unchanged. Not a phone GPU measurement; no phone frame-rate claim is made.
