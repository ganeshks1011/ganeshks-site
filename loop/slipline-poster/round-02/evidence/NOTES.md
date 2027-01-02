# Slipline poster round 2, builder notes (no self score)

One recomposed poster. Staged real gameplay capture on Alaskan Way
southbound toward the Madison St EXIT (capture.cjs probe-alaskan,
frozen frame: camPhi eases to car-forward every rAF, so the capture
freezes rAF after staging or the diagonal rotates away).

## Inspiration source

Steam racing category capsules:
https://store.steampowered.com/category/racing
Principles only, original composition, nothing copied: base capsule
content is artwork plus game name plus one subtitle line; one focal
hero subject on a diagonal; logo legible at thumbnail size; genre
(police chase) readable in one second from colour and subject;
design smallest first (231px check on the contact sheet). The
category page itself is a JS grid; the text fetch returned only the
page shell, so the principles above are the Steamworks capsule rules
and the round-1 research already recorded in GOAL.md.

## Round-1 P0/P1 disposition

- P0-1 cars small/far: camera zoom 4.55 vs round-1 2.1 (2.17x).
  Taxi body 202px long (15.6m x 1.02 model x 12.70 px/m), police
  222px (15.6 x 1.12 x 12.70). Centre distance 261px, nose-to-rear
  gap about 49px. One shared diagonal direction of travel, police
  nose at taxi rear, taxi fleeing toward EXIT.
- P0-2 Seattle identity: waterfront location. Elliott Bay water at
  the left edge, pier deck lower left, green Alaskan Way bike lane,
  ALASKAN WAY street sign fully in frame, SEATTLE kicker above the
  title. No Great Wheel: it sits 86m from the nearest graph node,
  so at chase zoom it cannot share the frame with 200px cars; the
  waterfront class was used instead, per the reviewer's alternative.
  Reviewer to judge whether water plus pier plus sign reads as
  Seattle at 360px.
- P0-3 EXIT: in-world EXIT marker ahead of the taxi at (1027, 517),
  ring about 145px wide, fully clear of the title block, green.
- P0-4 grade: midtones lifted (gamma 0.88, brightness 1.15),
  vignette strength 30 vs round-1 90, darkening only at the title
  pool and top-right periphery, siren wash split red behind the
  police car and blue ahead of it, wet-road reflection streaks,
  headlight rim on the taxi.
- P1-5 clutter: frame holds road, water, pier deck, one junction,
  EXIT. ALASKAN WAY sign fully in, Madison St sign fully out, no
  clipped signs, no crate clusters, no checked facades.
- P1-6 title size: 656px wide vs round-1 760px (86%), font 148px.
- P1-7 SEATTLE label: moved directly above the title as a kicker
  on the dark title gradient.
- P1-8 animation: 16 frames, 110ms, wash alternates red then blue,
  headlight sweep wedge from the police nose across the taxi.
  Frame 0 matches the static composition. WebP 640x336 (14 unique
  frames after encoder dedupe), GIF reduced to 480x252.
- P1-9 direction: single diagonal, police closing, taxi escaping
  toward EXIT. No cartoon speed lines.
- P2: no stop sign in frame. Tagline bottom margin 28px. Centre
  square and 4:5 crops checked in crop-check.jpg: title and EXIT
  fall outside a centre crop, so this art serves 1200x630 surfaces;
  a square surface would need its own crop. Yellow title rule and
  yellow taxi remain the single accent pairing, plus siren red/blue
  and EXIT green.

## Files

- capture-waterfront-chase.png: raw staged capture, 1200x630.
- poster-1200x630.jpg: static poster.
- poster-animated.webp / poster-animated.gif: animated versions.
- contact-sheet.jpg: full size plus 360 / 300 / 231 thumbnails.
- crop-check.jpg: centre square and 4:5.
- ../capture.cjs, ../build-poster.py: staging and composition.

No deploy, no meta change. Builder does not score.
