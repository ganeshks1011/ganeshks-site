# Round 7 play log (headless, scripted personas)

Input simulation: synthetic PointerEvents dispatched to the canvas (tap = pointerdown+up at the
weight/balloon position, drag = down/move/up so the 14px tap-vs-drag threshold applies),
decisions every 2.5s (active) / 4.5s (clumsy), sim advanced with `__lighter.step()` fixed
timestep at 390x844 DSF2, seed 20261230. Tap duration is near-zero in simulation, so the
600ms quick-tap window is not stress-tested. Wall time is headless software raster, not sim time.

## active

- completion: 55s sim, phase=ended, countdown at 48.75s, joined=50.25
- released 8, still carrying nothing
- kept ['hope', 'friendship', 'laughter', 'courage', 'rest']
- cloud-gate time 0s, taps 9 (missed 0), drags from a weight 0, accidental releases 0
- longest event gap 14s after 34.8s
- personal line: I put worry down first. I’m carrying hope, friendship, and laughter. And I set the rest down.

Events:

- 2.3s story:hint
- 5.5s released worry
- 6.3s balloon offered hope
- 6.3s balloon offered friendship
- 8s released doubt
- 8.3s obstacle bump
- 8.8s kept hope
- 9.5s kept friendship
- 10.5s released hurry
- 13s released comparing
- 13s obstacle bump
- 15.3s balloon offered laughter
- 15.3s balloon offered family
- 15.5s released grudges
- 16.5s story:help
- 16.5s kept laughter
- 18s released fear
- 19.5s obstacle bump
- 20.5s released perfect
- 20.8s story:seen
- 23s released regret
- 23.3s balloon offered courage
- 23.3s balloon offered laughter
- 24s kept courage
- 25s story:neighbours
- 26s kept laughter
- 32.3s story:nearly
- 33.3s balloon offered rest
- 33.3s balloon offered family
- 34.8s kept rest
- 48.8s countdown begins
- 50.3s tapped to join countdown

## clumsy

- completion: 83s sim, phase=ended, countdown at 76.75s, joined=76.75
- released 3, still carrying ['regret', 'fear', 'comparing', 'grudges', 'perfect']
- kept ['small wins', 'courage', 'laughter']
- cloud-gate time 49.3s, taps 4 (missed 0), drags from a weight 1, accidental releases 0
- longest event gap 9.5s after 42s
- personal line: I put hurry down first. I’m carrying one small win, courage, and laughter. Still carrying regret, fear, comparing, for now.

Events:

- 2.3s story:hint
- 5s released hurry
- 5.3s balloon offered hope
- 5.3s balloon offered small wins
- 6.3s obstacle bump
- 7s kept small wins
- 9.3s clumsy drag from weight (released=false)
- 14s released worry
- 16s balloon offered laughter
- 16s balloon offered courage
- 16.5s kept courage
- 18.5s story:help
- 18.5s released doubt
- 18.5s kept laughter
- 23s story:seen
- 24.8s balloon offered family
- 24.8s balloon offered curiosity
- 27.5s story:gate0
- 27.5s cloud gate stall begins
- 32.3s obstacle bump
- 34.5s balloon offered small wins
- 34.5s balloon offered curiosity
- 34.8s kept small wins
- 40.5s balloon offered family
- 42s story:neighbours
- 51.5s story:gate2
- 58.5s story:nearly
- 59.5s story:gate3
- 67.5s story:gate4
- 75.5s story:gate5
- 76.8s countdown begins
- 76.8s tapped to join countdown

## passive

- completion: 91.5s sim, phase=ended, countdown at 85.5s, joined=None
- released 0, still carrying ['regret', 'fear', 'comparing', 'doubt', 'worry', 'hurry', 'grudges', 'perfect']
- kept ['rest', 'family', 'curiosity', 'friendship']
- cloud-gate time 47.7s, taps 0 (missed 0), drags from a weight 0, accidental releases 0
- longest event gap 8.5s after 45s
- personal line: I brought it all with me. They made room anyway.

Events:

- 2.5s story:hint
- 6.5s balloon offered hope
- 6.5s balloon offered rest
- 10s kept rest
- 17.5s balloon offered family
- 17.5s balloon offered curiosity
- 19.5s obstacle bump
- 22s kept family
- 23s kept curiosity
- 26.5s obstacle bump
- 27.5s balloon offered laughter
- 27.5s balloon offered friendship
- 32.5s story:seen
- 37.5s story:gate0
- 37.5s cloud gate stall begins
- 39.5s balloon offered friendship
- 39.5s balloon offered rest
- 44s story:help
- 44s kept rest
- 45s kept friendship
- 53.5s story:neighbours
- 61.5s story:gate2
- 68.5s story:nearly
- 69.5s story:gate3
- 77.5s story:gate4
- 85.5s countdown begins

## Defects found in first play pass and fixed before final capture

- Passive player kept 8 balloons (help balloons auto-collected) vs active 1: help balloons now
  only arrive after the player has put something down, spawn off-centre, catch radius tightened,
  and steering players get a gentle magnet + slower balloons. Final: active kept 5 in 55s,
  passive kept 4 in 91.5s.
- Active run had a 28s event gap after 29s: balloon pairs spread to every ~9.5s and a late
  neighbour/firework beat added at 78% progress. Final longest active gap 14s.
- Drag starting on a weight never released it (0 conflicts in all runs).
