# Slipline audio — recorded samples + original synthesis

Recorded car sounds (crash is a layered foley recording), licence-verified on each source page
2027-01-01. All edits: mono 22.05 kHz, trimmed, loop crossfades,
level-matched; loops WAV for exact seams, one-shots MP3 80 kbps. Freesound files are the public
high-quality previews of the CC0 originals (originals need login).

| File | Recording | Author | Licence | Source |
|---|---|---|---|---|
| engine-idle.wav | Muscle_Idle.ogg, muscle car idling, loop-optimised | FreeCarSoundsGaming | CC0 1.0 | https://freesound.org/people/FreeCarSoundsGaming/sounds/535038/ |
| engine-rev.mp3 | Revving.ogg | FreeCarSoundsGaming | CC0 1.0 | https://freesound.org/people/FreeCarSoundsGaming/sounds/535041/ |
| engine-drive.wav | Car Engine Loop 96kHz, 4s (normalized) | qubodup / Iwan Gabovitch | CC BY 3.0 (chosen from offered CC BY/GPL) | https://opengameart.org/content/car-engine-loop-96khz-4s |
| siren.wav | SS2000_wail_seamless, Federal Signal SS2000 police wail, seamless loop | ThePeasantJoe | CC0 1.0 | https://freesound.org/people/ThePeasantJoe/sounds/800708/ |
| skid.wav | Chrysler LHS tire squeal 03 (1996 3.5L V6, Rode NTG2/Zoom H4) | audible-edge | CC0 1.0 | https://freesound.org/people/audible-edge/sounds/71738/ |
| crash.mp3 | Car Crash (layered) | squareal | CC0 1.0 | https://freesound.org/people/squareal/sounds/237375/ |

CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/
CC BY 3.0: https://creativecommons.org/licenses/by/3.0/
Attribution for the CC BY engine loop is given above; the authors
do not endorse this game. Changes to that recording: mono,
resampled, loop crossfade, level-matched, MP3.

Also researched, not shipped: Pixabay Content License (game use
allowed inside a work, no standalone distribution), Mixkit Sound
Effects Free License (explicitly allows video games; Mixkit music
does not), Kenney CC0 packs (synth-leaning, less realistic),
TheLittleCrow Mini Cooper S contact-mic recordings CC0
(https://freesound.org/people/TheLittleCrow/sounds/669618/).

Everything else (horn, brake tone, glass, door, radio, UI, rain,
city beds, London/Paris two-tone siren, synth engine fallback) is
original procedural WebAudio synthesis in `src/04-sim-core.js`.
Background music is the original adaptive loop in `../MUSIC.md`.
