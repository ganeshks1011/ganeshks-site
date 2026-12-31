# Lighter round 11 play log — build l20261231-3

Headless Chromium, seed 20261230, 390x844, synthetic PointerEvents, sim stepped 0.25s via `__lighter.step`. Zero console messages in this run.

| Persona | Complete | Countdown at | Released | Still carrying | Kept | Gate stall | Longest event gap | Taps landed | Accidental releases |
|---|---|---|---|---|---|---|---|---|---|
| Active | 48.75s | 42.5s | 8 | 0 | 5 (hope, rest, courage, curiosity, small wins) | 0s | 6.25s | 8/8 | 0 |
| Clumsy | 70.5s | 64.25s | 2 | 6 | 4 (hope, family, courage, friendship) | 11.25s | 10.25s | 2/3 (1 drag started on a weight, no release) | 0 |
| Passive | 85.5s | 79s | 0 | 8 | 2 (hope, friendship) | 9.75s | 16.5s | 0/0 | 0 |

All three reached `ended` at 2,027 m and docked at x=306 (dockX 306).
Personal lines: active "I put regret down first. I'm carrying hope, rest, courage, curiosity, and one small win. The heavy things are down."; clumsy "Still carrying comparing, doubt, worry, and a few more, for now."; passive "I brought it all with me. They made room anyway."

Particle peaks vs caps (sparks 460 / glitter 330 / smoke 22 / rockets 8):
active 335/234/16, clumsy 364/211/16, passive 358/289/16 — all below cap.
Smoke emission is soft-capped at 72% of MAX_SMOKE so the finale cannot saturate it.

Finale bench (headless software raster, DPR 2, 33 frames): avg 458ms/frame — this is CPU rasterisation under shared load, NOT phone GPU evidence. Bench peaks: sparks 322, glitter 67, smoke 16, total 390.

Test hooks: `?test=full` ended, released 8, kept 5, share note shown, end screen visible. `?test=passive` ended, released 0, kept curiosity+laughter, share note shown.

Not verified: real iPhone touch feel and fps.
