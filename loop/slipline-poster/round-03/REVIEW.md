# Slipline poster round 3 review (final capped round)

Fresh reviewer. Evidence read: contact-sheet.jpg (full size, 360 /
300 / 231 thumbnails, red and blue animation phases),
poster-1200x630.jpg at full size, NOTES.md, GOAL.md, and the round 2
review for fix verification. File checks: static JPG exactly
1200x630, animated WebP 640x336 with 16 frames, animated GIF 480x252
with 16 frames at 110ms (1.76s loop). Deployed files in
games/slipline/share/ are byte-identical to the evidence files
(MD5 match on all three), and the og/twitter meta in
games/slipline/index.html points at them with correct dimensions
and no em dashes. No poster files edited.

Goal judged against: realistic game feel, not cartoon. Click-worthy
poster. SLIPLINE title huge. Cars large with chase tension. Seattle
landmark or waterfront identity in frame. EXIT in frame. Less clutter.
Animated plus static. No em dashes. Readable at thumbnail size.

## Scores

| Variant | Score | Verdict |
|---|---:|---|
| Static 1200x630 | 7.9 / 10 | Ship gate passes. Keep deployed. |
| Animated WebP/GIF | 8.0 / 10 | Best click candidate. Siren flicker helps. |

Round score: 7.9 / 10. No P0. The capped loop ends here and the
deployed poster stands unless Ganesh asks for an uncapped pass.

Blunt summary: round 3 fixed the thing round 2 blocked on. The dead
grey slab is gone; deep blue bay, a shoreline promenade edge and pier
piles now fill the top right, and at 360px the frame reads "SLIPLINE,
Seattle, police on a taxi bumper, waterfront, green EXIT" in one
second. That is a real poster. It is not a 9: the EXIT ring shrank
below the round 2 ask and sits in a parking-like apron rather than on
the road, Seattle-specific identity still rides on the kicker text
(the waterfront itself could be any city), and the render is polished
top-down game art, not photographic realism. None of those block
shipping under the stated criteria. All of them cap the score.

## Thumbnail readability

| Element | 360px | 300px | 231px |
|---|---|---|---|
| SLIPLINE title | Pass, instant | Pass | Pass |
| SEATTLE kicker | Pass on dark band | Borderline | Weak |
| Tagline | Pass | Borderline | Fail, decoration only |
| Taxi | Pass, TAXI readable | Pass as yellow car | Pass as yellow shape |
| Police car | Pass, POLICE readable, red wash | Pass | Pass as dark car with red glow |
| Chase tension | Pass, nose to bumper diagonal | Pass | Pass |
| EXIT | Pass as green ring, word tiny | Ring visible, word gone | Green dot only |
| Waterfront | Pass, blue bay plus shoreline edge | Pass as blue wedge | Blue patch, shape only |
| Seattle identity | Pass with kicker | Kicker-dependent | Fail without text |

One second test at 360px: "SLIPLINE, Seattle police chase on a
waterfront, escape target." Genre, verb and place all land now.
Place lands as waterfront plus kicker, not as a landmark.

## Round 2 fix verification

- P0 Seattle place: FIXED, by the waterfront route. Elliott Bay
  occupies the top right as a saturated night-blue shape with a clear
  shoreline diagonal, promenade and pier piles with lamps at the
  right edge. It reads as water edge at 360px without reading any
  text, which is what round 2 asked for. The Great Wheel ceiling is
  documented with measurements (66m from 1st Ave, 54px rim cap,
  forcing it shrinks the EXIT ring to about 56px and puts the taxi
  over the title) and no cartoon landmark was pasted. Honest ceiling,
  correctly reported. Seattle-specificity beyond "waterfront" still
  comes from the SEATTLE kicker and the cropped ALASKAN WAY sign.
  See P1-3.
- P1 EXIT line: PARTLY FIXED. EXIT now sits on the police to taxi
  diagonal extension and the taxi headlight beam reaches it, so the
  eye path runs police, taxi, EXIT. But the ring shrank from about
  145px to about 88px, below the 120px floor round 2 set, and it
  sits inside a rounded apron loop rather than on the road surface
  ahead of the taxi. See P1-1.
- P1 grade and cartoon tells: MOSTLY FIXED. Night contrast is back,
  the pastel wash is gone, the taxi halo and police eye badge are
  hidden, and the headlight beam edge is soft. Remaining cartoon
  tells are the render itself. See P1-2.
- P1 clutter: MOSTLY FIXED. The right third now holds junction,
  EXIT and pier. New small offenders: a blue P parking sign touching
  the top of the S in SLIPLINE, a STOP sign bottom right, a red
  triangle marker under the police car, and flat grey pier-shed roof
  slabs cropped across the top edge. See P1-2 and P2.
- P1 animation: MOSTLY FIXED. Red and blue phases now alternate on
  opposite sides of the police car and frame 0 matches the static.
  In the contact sheet phases the difference is still subtle and red
  is present in both frames. See P1-4.
- Cars, diagonal, title scale, tagline: HELD at round 2 sizes
  (taxi about 202px, police about 222px, gap about 49px). Correct
  call. No em dashes in visible copy or meta alt text.

## P0, blocks shipping

None. Every acceptance criterion in GOAL.md is met: title largest
and legible at 300px, one promise, actual gameplay render graded
dark, taxi and police large and in tension, waterfront identity in
frame, EXIT present as an in-world goal, static exactly 1200x630,
animated GIF and WebP with subtle siren motion, contact sheet at
full size and thumbnail sizes.

## P1, fix only if Ganesh opens an uncapped pass

1. EXIT ring is small and off-road.
   About 88px against the 120px floor set in round 2, parked inside
   a rounded apron that reads as a parking loop, with a green tree
   blob eating its right edge. The word EXIT is readable only at
   full size; at 360px it is a green ring, at 231px a green dot.
   Position on the chase diagonal saves it, size and surface do not.
   Fix if reopened: ring back to at least 120px, centred on the road
   surface in the taxi line of travel, tree blob out of the ring.

2. Realistic, not cartoon: only partly there.
   The night grade, siren wash and soft headlight beam sell a night
   chase, but at full size this is polished top-down game art, not
   photographic: toy-like cars with white wheel rings, a flat
   saturated-blue bay with a hard edge, a lollipop tree, flat grey
   roof slabs across the top, a red UI triangle under the police
   car, a P sign intruding on the title, a STOP sign bottom right.
   Some of this is the honest game render and faking past it would
   misrepresent the game. It caps the score below 9 regardless.
   Fix if reopened: hide the red marker and P/STOP signs in staging
   like the halo and eye badge were hidden, texture or darken the
   bay edge and roof slabs. Do not paste photographic elements.

3. Seattle is still text-carried.
   The waterfront now reads as a shape, but it is a generic
   waterfront. Nothing in the imagery alone says Seattle; the
   kicker and the half-cropped ALASKAN WAY sign do that work, and
   both die below 300px. The measured Great Wheel ceiling is real,
   so this is Ganesh's call, recorded here rather than silently
   passed: accept kicker-plus-waterfront, or fund a wider
   smaller-car landmark variant as a separate poster.

4. Animation alternation is subtle, and the GIF is the heavy file.
   Contact sheet red and blue phases differ mainly in a blue wash on
   the police front; red never fully leaves. At thumbnail size the
   loop will read as siren flicker, which is enough, but it is not
   the full red-then-blue takeover claimed. The og:image primary is
   the 576KB GIF at 480x252 while the 137KB WebP at 640x336 is the
   better file; that ordering is a platform constraint, noted so
   nobody mistakes the GIF for the quality master.

## P2, polish

5. The white road arrow behind the police car points against the
   direction of travel. It is presumably the opposing lane marking,
   but visually it argues with the chase diagonal.
6. Tagline and kicker die at 231px. Acceptable under capsule rules
   (artwork, name, one subtitle), recorded so nobody designs copy
   that depends on them at small sizes.
7. No square or 4:5 crop evidence this round. This art serves
   1200x630 surfaces only; a square surface still needs its own
   crop, already in the GOAL backlog.

## Winner and close-out

Winner: the animated version of this composition, already deployed
in 8185e90 with meta updated. Round scores moved 5.2 to 7.2 to 7.9
for real reasons each time: chase scale, then waterfront place.

The loop is capped at 3 rounds and this was round 3. Ship gate
(no P0, then Ganesh picks) passes. Remaining P1s are recorded above
for an uncapped pass only if Ganesh asks; the P1-3 Seattle call and
any square crop are his decisions, not silent passes.
