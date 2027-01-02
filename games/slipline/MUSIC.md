# Slipline background music — licence research and decision

Checked 2027-01-01.

## Sources considered

- **Mixkit stock music — REJECTED.** Mixkit's own music page says:
  "You are not permitted to use Mixkit music in CDs, DVDs, Video
  Games or TV & Radio broadcasts." (https://mixkit.co/free-stock-music/)
  This is the music licence only; Mixkit sound effects carry a
  separate licence (see audio/CREDITS.md for the car SFX).
- **Pixabay music — legal but risky.** The Pixabay Content License
  allows free commercial use without attribution inside a larger
  creative work (a game qualifies), and forbids distributing the
  track on a standalone basis. Some tracks are registered in
  YouTube Content ID, which can claim players' videos.
  (https://pixabay.com/service/license-summary/)
- **OpenGameArt CC0 / Kenney — legal, poor fit.** CC0 tracks need no
  attribution and allow commercial games, but the chase-appropriate
  ones found were chiptune, short jingles (Kenney Music Jingles are
  1–4s stingers), or multi-MB files.
  (https://opengameart.org/content/cc0-upbeat-electronic-music)

## Decision: original adaptive loop, no audio download

"Night Grid" is an original composition synthesized live with
WebAudio (src/08-input-ui-save.js): 112 BPM, D minor, 4-bar loop.
Royalty-free by construction, no attribution owed, no audio
file download (~3 KB gzip of JS).

Stems follow game state, which a single licensed track cannot do:

- Menu / result: pad chords + sparse bass (intensity ~0.28)
- Driving unseen: eighth-note bass + echo arp (~0.46–0.60)
- Follow/searching: hats join, tension holds (~0.68–0.72)
- Seen: music ducks slightly under sirens (~0.78)
- Chase / catch meter rising: kick, snare, lead (up to 1.0)
- Paused: near-silent bed (0.14); muted/hidden/sim: silent

Playback starts only after a user gesture (the existing
ensureAudio gate), obeys the Sound mute, and has its own persisted
Music volume cycle (off/low/med/high) in the pause menu. Music
gain is hard-capped (0.16 × intensity × volume, ducked ×0.55 while
seen) so siren direction is never masked.

Attribution: none required. Composition and code are original to
this project; no samples are used in the music.
