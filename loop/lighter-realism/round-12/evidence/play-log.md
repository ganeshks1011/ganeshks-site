# Round 12 persona play log — build l20261231-4

Method: headless Chromium, seed 20261230, 390x844, synthetic PointerEvents on canvas,
sim stepped 0.5s. Raw data: play-log.json. Console messages: **[]**.

| persona | complete | countdown at | released | still carrying | kept | gate stall | longest beat gap | taps landed | accidental |
|---|---|---|---|---|---|---|---|---|---|
| active | 50.0s | 43.5s | 8 | — | hope, courage, rest, family, curiosity | 1.5s | 4.5s | 8/8 | 0 |
| clumsy | 55.5s | 49.0s | 4 | worry, hurry, grudges, perfect | hope, curiosity, family, laughter, friendship | 7.5s | 5.0s | 4/4 | 0 |
| passive | 72.5s | 66.0s | 0 | all 8 | family, hope | 6.5s | 7.0s | 0 | 0 |

Passive total 72.5s (<=85s required), longest event-beat gap 7.0s (<=15s required).
Passive personal line: "I brought it all with me. They made room anyway."
Peak particles within caps (sparks <=401/460, glitter <=255/330, smoke 16/22).
Note: beats counter in play-log.json accumulated across personas in that run; reset added
afterwards (S.beats=0 on start), gap timings unaffected.

Test hooks: `?test=full` -> phase=ended, released=8, kept curiosity/laughter/small wins,
altitude 2,027 m, endHidden=false. `?test=passive` -> phase=ended, released=0,
kept hope/laughter, line "I brought it all with me. They made room anyway."
Share fallback note shown in both. Console [].
