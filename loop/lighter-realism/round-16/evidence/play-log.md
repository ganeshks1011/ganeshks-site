# Round 16 play log — build l20261231-8

Headless Chromium, 390x844, seed 20261230. Personas step the sim
0.5s at a time with synthetic PointerEvent taps on known bag
positions and scripted steering (active: steer to golden, tap a
weight every 4s; clumsy: wander steer, tap every 9s, max 4;
passive: no input). Completion/pacing-shape proof only — not
human touch feel. Console: [] for all three runs.

| Persona | Complete | Countdown at | Released | Still carrying | Kept | Gate stall | Longest beat gap | Taps landed/accidental |
|---|---|---|---|---|---|---|---|---|
| active | 45s | 38.5s | 8 | — | hope, rest, friendship, curiosity, small wins | 0s | 4.5s | 8/0 |
| clumsy | 56.5s | 50s | 4 | worry, hurry, grudges, perfect | hope, courage, laughter, family | 6s | 4s | 4/0 |
| passive | 75.5s | 69s | 0 | regret, fear, comparing, doubt, worry, hurry, grudges, perfect | hope, curiosity | 6.5s | 5.5s | 0/0 |

Countdown/arrival: countdown begins at progress 1, dockT runs
~4.6s, climax painting crossfades dockT 0.35-0.65, set-down bags
appear on deck from countdown 8, greeting at countdown 0
(complete = countdownAt + ~6.5s in all personas).

Personal lines: active "I put regret down first. I'm carrying
hope, rest, friendship, curiosity, and one small win. The heavy
things are down." Passive "I brought it all with me. They made
room anyway."

Particle peaks vs caps: sparks 332/460, glitter 297/300,
smoke 16/22, rockets 4/8. frameEmaMs is a constant in headless —
no fps claim. Raw data: play-log.json.
