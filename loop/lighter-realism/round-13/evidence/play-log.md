# Round 13 persona play log — build l20261231-5

Method: headless Chromium, seed 20261230, 390x844, synthetic PointerEvents
on canvas (steer + taps on weight positions), sim stepped 0.5s. Raw data:
play-log.json. Console messages: **[]**. Beats counter resets per persona
(startGame), so gap timings are per-run and citable. frameEmaMs is the
stepped sim's constant, not device fps evidence.

| persona | complete | countdown at | released | still carrying | kept | gate stall | longest beat gap | taps landed | accidental |
|---|---|---|---|---|---|---|---|---|---|
| active | 48.5s | 42.5s | 8 | — | hope, friendship, laughter, rest, small wins | 0.5s | 9.0s | 8/8 | 0 |
| clumsy | 52.0s | 45.5s | 4 | worry, hurry, grudges, perfect | hope, small wins, family, courage, friendship | 6.0s | 6.5s | 4/4 | 0 |
| passive | 68.5s | 62.5s | 0 | all 8 | hope, friendship | 6.5s | 7.0s | 0 | 0 |

Passive total 68.5s (<=85s required), longest event-beat gap 9.0s
(<=15s required). Passive personal line: "I brought it all with me.
They made room anyway."
Peak particles within caps (sparks <=378/460, glitter <=258/330,
smoke 16/22).

Test hooks: `?test=full` -> phase=ended, released=8, kept
curiosity/courage/small wins, altitude 2,027 m, endHidden=false,
share fallback note with the actual link shown. `?test=passive` ->
phase=ended, released=0, kept courage/hope, line "I brought it all
with me. They made room anyway." Console [].
