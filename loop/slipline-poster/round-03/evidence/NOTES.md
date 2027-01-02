# Slipline poster round 3, builder notes (no self score)

Final capped round. Targeted fix of the round-2 review, not a
recompose: same title scale, tagline, car scale and diagonal class.

## Round-2 disposition

- P0 Seattle place: staged northbound on Alaskan Way (66 to 55,
  dist 62m, zoom 2.9, carScale 1.569) so Elliott Bay, the shoreline
  promenade and a pier finger with piles and lamps occupy the
  top-right dead space that was a grey roof slab in round 2. Grade
  deepens the bay to saturated night blue (selective, bay band
  only) and mutes warm pier-shed roofs, so bay plus piers reads as
  a shape at 360px without reading the SEATTLE kicker or the
  ALASKAN WAY sign. Great Wheel ceiling, measured: wheel centre is
  66m from the 1st Ave graph nodes and its rim is capped at 54px
  radius in the render, so at round-2 car scale it cannot share
  the frame; forcing it needs zoom about 1.9, which shrinks the
  EXIT junction ring to about 56px and puts the taxi over the
  title. The reviewer's waterfront alternative was used instead.
  No cartoon landmark pasted.
- P1 EXIT line: EXIT at (861, 407) is exactly on the police (313,
  225) to taxi (560, 307) diagonal extension, ahead of the taxi
  nose on the road, clear of the title. Junction ring is about
  88px at this zoom (was 145px at zoom 4.55); green goal glow
  carries the thumbnail shape. Dashed default-path line and ghost
  trace suppressed in staging.
- P1 grade and cartoon tells: night contrast restored (gamma
  deepen, no pastel lift), highlight rolloff on near-whites. Taxi
  halo outline, player ring and police cone-apex eye badge hidden
  in the staged capture (ambient draw opts, patrol mode); the same
  opts soften the headlight beam. White wheel rings remain, toned
  by the rolloff; they are the game render.
- P1 clutter: left signs cropped by the frame shift and muted in
  the grade, parking and stop signs spot-muted, bottom-right
  periphery darkened. Right third holds junction, EXIT, pier.
- P1 animation: red and blue phases fully alternate on opposite
  sides of the police car (peak 0.54, trace 0.02), period 1.76s,
  frame 0 matches the static. WebP 640x336 is primary (137KB);
  GIF 480x252 fallback (576KB).
- Cars kept at round-2 scale: taxi about 202px, police about
  222px, centre distance 261px, nose-to-rear gap about 49px.
  Title 656px wide, legible at 231px. No em dashes in copy.

## Files

- capture-waterfront-chase.png: raw staged capture, 1200x630.
- poster-1200x630.jpg: static poster, exactly 1200x630.
- poster-animated.webp / poster-animated.gif: animated versions.
- contact-sheet.jpg: full size, 360 / 300 / 231 thumbnails, red
  and blue animation phases.
- ../capture.cjs, ../build-poster.py: staging and composition.

Deployed to games/slipline/share/ with og/twitter meta updated
(animated GIF dimensions 480x252). Builder does not score; fresh
reviewer and Ganesh pick next.
