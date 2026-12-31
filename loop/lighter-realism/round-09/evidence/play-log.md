# Lighter round 9 play log (build l20261231-1, seed 20261230)

Headless Chromium shell, 390x844 DSF1 personas, synthetic PointerEvents (tap = down/up on a weight; drag = down/move/move/up), sim stepped 0.25s via `__lighter.step`. Active decides every 2.5s and releases up to 8; clumsy every 4.5s, releases up to 3, imperfect steering, one drag from a weight; passive gives no input. Synthetic tap duration is near-zero, so the 600ms quick-tap window and real touch feel are not stress-tested here.

| persona | complete | countdown | joined | released | still | kept | cloud-gate stall | taps/missed | drags from weight | accidental releases | longest event gap | gaps >15s |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| active | 50.25s | 44s | 44 | 8 | 0 | 5 unique (cap 5) | 0s | 8/0 | 0 | 0 | 6.75s after 23.75s | 0 |
| clumsy | 61.75s | 55.5s | 55.5 | 3 | 5 | 5 unique (cap 5) | 8.5s | 3/0 | 1 | 0 | 9.25s after 46.25s | 0 |
| passive | 80s | 73.75s | auto | 0 | 8 | 2 unique (cap 2) | 8.5s | 0/0 | 0 | 0 | 10.75s after 63s | 0 |

Cloud-gate stall = time playing with progress in [0.52, 0.80) and >3 weights left; the game gateTime agrees (active 0s, clumsy 8.4s, passive 8.65s). Kept cap is engagement-based (2 + min(3, released)): passive keeps 2, active/clumsy keep 5; balloons beyond the cap drift to neighbours. Kept labels unique in all runs; altitude caps at 2,027 m; every run ends docked at houseX=dockX=309 beside chairX=241, house base on deckY.

## active

- Released: regret, fear, comparing, doubt, worry, hurry, grudges, perfect
- Still carrying: none
- Kept: hope, courage, rest, laughter, friendship (offered: hope, courage, rest, laughter, curiosity, friendship, small wins)
- Personal line: “I put regret down first. I’m carrying hope, courage, rest, laughter, and friendship. The heavy things are down.”
- Peak particles: sparks 820/820, glitter 555/560, smoke 36/36, total 878
- Dock: houseX 309 = dockX 309, houseY 193 vs dockY 199, chairX 241, deckY 228
- Events: 2.25s story:hint; 2.75s released regret; 3.25s balloon offered hope; 3.25s balloon offered courage; 5.25s released fear; 5.5s kept hope; 7.5s kept courage; 7.75s released comparing; 10.25s released doubt; 12.5s balloon offered rest; 12.5s balloon offered laughter; 12.75s story:seen; 12.75s released worry; 13.5s kept rest; 15.25s released hurry; 17.75s story:neighbours; 17.75s released grudges; 20.25s released perfect; 21.5s balloon offered curiosity; 22s story:closer; 23.25s kept laughter; 23.75s story:nearly; 30.5s balloon offered friendship; 30.5s balloon offered small wins; 33s story:help; 33s kept friendship; 37.5s story:almost; 44s countdown begins; 44s tapped to join countdown

## clumsy

- Released: regret, fear, comparing
- Still carrying: doubt, worry, hurry, grudges, perfect
- Kept: friendship, courage, curiosity, small wins, laughter (offered: hope, friendship, curiosity, courage, small wins, laughter, rest)
- Personal line: “I put regret down first. I’m carrying friendship, courage, curiosity, one small win, and laughter. Still carrying doubt, worry, hurry, and a few more, for now.”
- Peak particles: sparks 812/820, glitter 496/560, smoke 36/36, total 859
- Dock: houseX 309 = dockX 309, houseY 190 vs dockY 196, chairX 241, deckY 226
- Events: 2.25s story:hint; 4.75s released regret; 5.25s balloon offered hope; 5.25s balloon offered friendship; 7s kept friendship; 9.25s released fear; 13.5s clumsy drag from weight (released=false); 13.75s balloon offered curiosity; 13.75s balloon offered courage; 15.25s kept courage; 17s kept curiosity; 18.25s released comparing; 23.75s story:seen; 23.75s balloon offered small wins; 23.75s balloon offered laughter; 24.5s kept small wins; 28.75s story:gate0; 30.75s balloon offered rest; 32.25s kept laughter; 33s story:neighbours; 36.75s story:nearly; 37.5s story:closer; 46.25s story:almost; 55.5s countdown begins; 55.5s tapped to join countdown

## passive

- Released: none
- Still carrying: regret, fear, comparing, doubt, worry, hurry, grudges, perfect
- Kept: hope, courage (offered: hope, curiosity, laughter, friendship, small wins, rest, courage)
- Personal line: “I brought it all with me. They made room anyway.”
- Peak particles: sparks 820/820, glitter 559/560, smoke 36/36, total 874
- Dock: houseX 309 = dockX 309, houseY 200 vs dockY 200, chairX 241, deckY 229
- Events: 2.25s story:hint; 8.25s balloon offered hope; 8.25s balloon offered curiosity; 13.25s kept hope; 19.5s balloon offered laughter; 19.5s balloon offered friendship; 26.5s balloon offered small wins; 26.5s balloon offered rest; 37s balloon offered courage; 40.25s story:seen; 43.25s kept courage; 45.25s story:gate0; 50s story:neighbours; 53.5s story:nearly; 54.25s story:closer; 63s story:almost; 73.75s countdown begins

## Test hooks

- ?test=full: phase=ended | released=8 | kept=hope,laughter,family | altitude=2,027 m | line=I put regret down first. I’m carrying hope, laughter, and family. The heavy things are down. | shareNote=Copy the link from your address bar to send it. | endHidden=false
- ?test=passive: phase=ended | released=0 | kept=hope,curiosity | altitude=2,027 m | line=I brought it all with me. They made room anyway. | shareNote=Copy the link from your address bar to send it. | endHidden=false
- Personal-line variants: dropped nothing = “I brought it all with me. They made room anyway.”; collected nothing = “I put fear down first. I kept: getting here. The heavy things are down.”; kept five, all dropped = “I put fear down first. I’m carrying hope, family, laughter, rest, and curiosity. The heavy things are down.”; still many = “I put fear down first. I’m carrying hope, and courage. Still carrying doubt, worry, hurry, and a few more, for now.”
- Console: capture runs zero messages. Persona run logged only Chrome AudioContext autoplay warnings from synthetic start(true) with no real gesture; ensureAudio now requires userActivation and a rerun of ?test=full plus fallback captures logged zero console messages.

## Perf (honest)

Finale bench, headless DSF2, 34 frames: avg 871.04 ms/frame, p50 816.6, p95 1633.3, max 1966.6; peak sparks 754, glitter 156, smoke 36, total 918. Headless Chromium shell, VM software raster under contention, DSF2 finale load. Not a phone GPU measurement; no phone frame-rate claim is made.
