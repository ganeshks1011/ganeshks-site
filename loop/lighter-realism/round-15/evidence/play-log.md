# Round 15 play log — build l20261231-7

Headless Chromium, 390x844, seed 20261230. Personas step the sim
0.5s at a time with synthetic PointerEvent taps on known bag
positions and scripted steering (active: steer to golden, tap a
weight every 4s; clumsy: wander steer, tap every 9s, max 4;
passive: no input). Completion/pacing-shape proof only — not
human touch feel. Console: [] for all three runs.

| Persona | Complete | Countdown at | Released | Still carrying | Kept | Gate stall | Longest beat gap | Taps landed/accidental |
|---|---|---|---|---|---|---|---|---|
| active | 50s | 43.5s | 7 | perfect | hope, curiosity, family, laughter, courage | 0s | 5.5s | 7/1 |
| clumsy | 57s | 50.5s | 4 | worry, hurry, grudges, perfect | friendship, hope, courage, laughter, family | 6.2s | 7s | 4/0 |
| passive | 69.5s | 63.5s | 0 | regret, fear, comparing, doubt, worry, hurry, grudges, perfect | courage, hope | 6.5s | 5.5s | 0/0 |

Countdown/arrival: countdown begins at progress 1, dockT runs
~4.6s, climax painting crossfades dockT 0.35-0.65, set-down bags
appear on deck from countdown 6, greeting at countdown 0
(complete = countdownAt + ~6.5s in all personas).

Personal lines: active "I put regret down first. I’m carrying hope, curiosity, family, laughter, and courage. Still carrying perfect, for now." Passive
"I brought it all with me. They made room anyway."

Particle peaks vs caps: sparks 310/460, glitter 327/330, smoke
16/22, rockets 3/8. frameEmaMs is a constant in headless — no
fps claim. Raw data: play-log.json.
