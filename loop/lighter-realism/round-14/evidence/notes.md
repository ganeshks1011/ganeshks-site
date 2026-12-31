# Round 14 evidence notes — build l20261231-6

Method: headless Chromium (CDP), 390x844 @ DPR2 unless noted, seed
20261230, deterministic `?shot=` states frozen after setup, served over
local HTTP (same-origin canvas, as production). Console messages across
all captures, persona play and `?test=full|passive`: **[]** (zero; the
fallback run's only console entries are the deliberate 404s from
blocking every WebP). All 22 PNGs have distinct md5 hashes.

## Core approach change: one painted climax scene

`games/lighter/climax.webp` (1170x624, 86,652 bytes, lazy-loaded at
900ms so frame one does not pay for it) was generated in one edit from
the `rooftop-joined.webp` + `house.webp` references (source kept in
`../asset-src/`), then downscaled. It is a single full-bleed painting:
friends + guest seated AT the table (guest in red, turned to the
group, one small gold party hat, hand toward the table), the balloon
cottage docked beside the table at human scale (door ~ standing-person
height, warm windows, balloons high above the railing, clear of the
people), string lights, wooden deck with railing, and the brick
building facade with lit windows descending below the deck into haze.
Edges are feathered in code (destination-in gradients on all four
sides) so it melts into sky/haze — no cutout island, no ragged matte.
It crossfades in over dockT 0.45-0.72 with an opacity floor (0.55) and
a warm bloom; the approach rooftop stays opaque underneath and the
hero house dissolves out before the scene lands, so the guest is never
a translucent ghost and there is no ghost-house reflection
(arrival-390, mid-dissolve at countdown 7). Approach destination
remains the smaller rooftop (start/house/mid/countdown-9). If the
asset fails, the matched rooftop states + docked hero remain the
fallback (fallback-countdown: guest seated, one hat, worry bag on
deck); with all WebP blocked the procedural tableau still completes.

Round-13 P1 dispositions, as evidenced:
1. Tableau composite: climax/countdown-5/2, end, passive-deck and
   end-desktop all show the grounded painted scene, facade below deck,
   feathered into haze. No floating island at climax scale.
2. Docked house scale: cottage door/windows are person-scale beside
   the seated group; balloons clear the railing and the people.
3. Guest at table: seated in the circle facing the group, one small
   hat; arrival-390 mid-dissolve shows her solid, not a ghost.
4. Labels: stack solver clamps every pill inside the frame (clear of
   build tag and start button) and scores by leader length; leaders
   always drawn bag->pill. house/mid/rocket/start: comparing has a
   leader, perfect is fully inside, worry/hurry/grudges/perfect stack
   is readable with unambiguous leaders, no touching pills.
5. Firework colour/streaks: burst sprite quadrants are hue-remapped
   onto their shell hue with a lightness cap — burst-strip plum core
   is violet, teal core is deep teal (no pink-orange / yellow-green).
   Trail persistence tau 0.17->0.105s, stamp back-extension capped,
   burst-sprite late fade faster: t=0.7 trails droop and fade, no long
   straight comet streaks (burst-strip, countdown-2, end-desktop).
6. Share: link is a wrapping textarea, full URL visible on one line
   (share-fallback-390); primary Send button hides when the fallback
   shows; share-copy-feedback-390 shows "Copied ✓" button + copied
   note (feedback state set directly in the shot state; the real
   handler sets the same text after clipboard success).
7. Passive deck: all 8 bags shown in two small staggered rows on the
   deck boards under "still carrying 8" (passive-deck-390). Single
   worry bag + pill sit on the deck edge (countdown-5/2, end).

Supporting (free wins): golden-balloon pills clamped inside the frame,
trailing string shortened/softened (mid/bottom). Moon fades out as the
painted scene (which carries its own sky) lands, so no grey disc
behind the mute button at climax.

Test hooks: `?test=full` -> phase=ended, released=8,
kept hope/rest/laughter, altitude 2,027 m, endHidden=false, share
fallback note with the link. `?test=passive` -> phase=ended,
released=0, kept rest/courage, line "I brought it all with me. They
made room anyway." Console [].

Known remaining imperfections (honest): the APPROACH rooftop (start
through countdown-9) is still the ragged-edged cutout — only the
climax recomposite changed this round, per the brief. Hope/family
pills sit above their golden balloons when the cluster is near
(mid-390), detached by design to avoid the cluster. Wine burst core
reads magenta-red (burst-strip), borderline but not pink-orange.
Countdown frames remain top-heavy with a quiet sky band. Build tag
visible bottom-right in play frames. Real iPhone touch/fps/safe-area/
share-sheet not verified (headless only).
