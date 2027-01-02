# Slipline poster round 1 review

Fresh reviewer. Evidence read: contact-sheet.jpg, poster-a-bumper-1200x630.jpg,
poster-b-exit-1200x630.jpg, poster-a-animated.gif (16 frames, 640x336, 110ms
per frame) and poster-a-animated.webp. No poster files edited.

Goal judged against: realistic game feel, not cartoon. Click-worthy poster.
SLIPLINE title huge. Bigger cars with chase tension. Seattle landmark or
waterfront identity in frame. EXIT in frame. Less clutter. Animated plus
static. No em dashes. Readable at thumbnail size.

## Scores

| Variant | Score | Verdict |
|---|---:|---|
| A Bumper Chase, static 1200x630 | 5.2 / 10 | Winner as a base only. Do not ship. |
| B Exit In Frame, static 1200x630 | 4.3 / 10 | Reject. The EXIT is hidden by the title. |
| A animated GIF/WebP 640x336 | 5.6 / 10 | Best click candidate of the three. Still not shippable. |

Round score: 5.2 / 10. P0 defects remain, so the ship gate fails.

Blunt summary: the title and the one-line promise are fixed. Almost everything
the click depends on is not. The cars are still small, the chase is still not
close, Seattle is a word in the corner rather than a place in the frame, and
the dark grade crushes the scene into brown and purple murk. At thumbnail size
this reads as a big word over a dark map, not as a police chase. The rejected
old poster, for all its cartoon clutter, actually showed bigger cars, a
visible EXIT and a wheel at thumbnail size. Do not revert to it. Steal its
scale hierarchy only: hero cars first, goal visible, landmark visible, title
huge, nothing else.

## What passes

- SLIPLINE is the largest element in A and B and is legible at 360px and at
  300px wide. The yellow rule under the title ties to the yellow taxi. Keep.
- One promise only: "Lose the police. Reach EXIT unseen." No chips, no
  feature inventory, no cartoon icons, no rain streaks. Keep.
- No em dashes in any visible copy in A, B or the animated version. Pass.
- Static files are exactly 1200x630. Animated GIF and WebP both exist,
  640x336, 16 frames, clean loop, first frame works as a static poster.
- Text clutter is genuinely lower than the old poster. The clutter problem
  now lives in the background image, not the copy.

## Thumbnail readability, 360px wide and below

| Element | A at 360px | B at 360px | At 300px and 231px |
|---|---|---|---|
| SLIPLINE title | Pass, instant | Pass, instant | Pass at 300px, still reads at 231px |
| Tagline | Borderline, about 9px tall | Borderline, about 9px tall | Fails. Treat it as decoration below 360px |
| Taxi | Fail. Yellow speck, roughly 24px wide | Fail. Yellow speck | Fail |
| Police car | Fail. Dark blob, POLICE text gone | Fail. Half hidden behind the title even at full size | Fail |
| Chase tension | Fail. Two specks far apart | Fail. Vertical specks, no contact | Fail |
| Seattle identity | Fail. SEATTLE label is tiny yellow text on a green roof | Fail. No label, no landmark | Fail |
| EXIT | Fail. Not in frame at all | Fail. Hidden behind the final E of SLIPLINE | Fail |
| Landmark | Fail. None present | Fail. None present | Fail |

One second test at 360px: a viewer gets "SLIPLINE, something dark, maybe a
map". They do not get "taxi, police, escape, Seattle". That is the click
lost.

## P0, blocks shipping

1. Cars are too small and too far apart to sell a chase.
   In A the taxi is roughly 75px wide and 105px long on a 1200px poster,
   about 6 to 9 percent of the width. The police car is roughly 135px long.
   The gap between them is several car lengths and they are turning a corner
   away from each other, so "bumper chase" is not what the image shows. In B
   the cars are the same small size and the police car is partly covered by
   the title. Fix: recapture or recompose at roughly 1.8x to 2.2x closer
   zoom on the chase. Target sizes on the 1200x630 static: taxi at least
   180px long, police car at least 220px long, gap between police nose and
   taxi rear no more than 90px, police nose pointed at the taxi rear, taxi
   fleeing toward the EXIT. Run the chase on a diagonal through the upper
   right two thirds so the eye travels taxi, police, EXIT, title. If the
   in-game camera cannot get this close, stage the capture closer. Key art
   scale is allowed by the goal. Small cars are not.

2. No Seattle landmark or waterfront identity in either poster.
   A has the word SEATTLE in small yellow letters at top left and a clipped
   4TH AVE sign at the left edge. B has clipped street signs at the right
   edge. Neither shows a place. A label is not identity, and both labels die
   at thumbnail size. Fix: capture the chase at the waterfront so the frame
   contains water, piers and the Great Wheel structure, or another in-game
   Seattle landmark, occupying at least 15 percent of the poster width and
   recognisable as a shape at 360px without any text. The unused
   capture-waterfront.png already proves the waterfront reads brighter and
   more photographic than both poster backgrounds. Use that location class,
   at the closer chase zoom from P0-1. Do not paste a cartoon landmark icon
   on top. That is the rejected poster's failure, not the fix.

3. EXIT is missing in A and hidden in B.
   A promises EXIT in the tagline and never shows it. B is named Exit In
   Frame, but the exit marker sits directly behind the final E of SLIPLINE
   with only fragments visible beside the police car. At full size it looks
   like a rendering glitch. Fix: place one in-world EXIT marker ahead of the
   taxi, fully clear of the title block, at least 90px wide on the static,
   green and bright enough to read as a goal shape at 360px even if the word
   itself is small. Keep it in-world, not a sticker or chip. If the EXIT
   cannot be made visible, the tagline promise is unsupported and the poster
   fails its own brief.

4. The grade is too dark and too flat to read as realistic or photographic.
   Both posters sit under a heavy dark vignette. Roofs read as flat outlined
   shapes with repeated crates, cars read as toys, and the siren wash is a
   purple haze rather than red and blue light on a wet street. This is
   closer to a dark cartoon map than to a photographic night chase, which
   misses the core goal. Fix: lift midtones in the upper half, cut the
   vignette strength by roughly half, darken and desaturate only the
   periphery so the road and cars separate by value, and grade the siren
   wash as distinct red on one side and blue on the other, reflecting on the
   road surface around the police car. Add a clear rim or headlight edge on
   both cars. Test: at 360px, the yellow taxi and the police car must be
   identifiable in under one second with the title covered.

## P1, fix in the same round

5. Background clutter fights the subject.
   A: random rooftop crates, a purple checked building at the right edge,
   a huge empty roof filling the top right, and dead dark space at bottom
   right. B is worse: warped diagonal roof slabs fill the right half and
   look like broken geometry, small cube buildings line the left edge, and
   street signs are clipped at the right edge. Fix: crop or stage so the
   frame holds three to five large building masses, the road, the water or
   landmark, and the cars. Remove or push out of frame every clipped sign,
   crate cluster and checked facade. Nothing at the frame edge should be
   half a sign. The 4TH AVE sign in A and the Cherry St signs in B must be
   either fully in and legible or fully out.

6. The title block is stealing the room the cars need.
   SLIPLINE plus tagline occupies the full lower third and forces the chase
   into the remaining space at small scale. Fix: shrink the title by 10 to
   15 percent and tighten the tagline spacing, then give every recovered
   pixel to the chase zoom in P0-1. The title will still be the largest
   element and still legible at 231px. Do not shrink it further than that.
   Title legibility is currently the only thumbnail pass and must not be
   traded away.

7. SEATTLE label placement and size.
   In A it floats alone at top left, small, yellow on a green-brown roof,
   and reads as a map label. In B it is absent. Fix: once a real landmark
   is in frame per P0-2, either delete the label or move it directly above
   the title as a small kicker with strong contrast against a dark area.
   Never leave it stranded on a roof texture.

8. Animated version: motion is present but weak and the wrong colour.
   The 16 frame loop pulses a purple glow around the police car. Cars,
   title and background are static, which matches the subtle motion brief,
   and the loop is clean. But the pulse reads as breathing haze, not sirens,
   and at thumbnail size it is easy to miss entirely. Fix: alternate the
   wash red then blue across the loop instead of one purple pulse, add a
   headlight sweep from the police car toward the taxi, and keep the period
   near the current 1.76 seconds. Keep the first frame identical in
   composition to the static poster so surfaces that freeze animation still
   show the finished art. The GIF is 1.3MB against 181KB for the WebP.
   Prefer WebP where the surface allows it, and compress or reduce the GIF
   toward 480px wide if GIF is required.

9. Direction of travel does not create tension.
   In A the taxi faces up the side street and the police car faces right,
   so the eye reads two cars at a junction, not a pursuit. Fix with the
   recompose in P0-1: one shared direction of travel, police behind and
   closing, taxi ahead and escaping toward the EXIT. Subtle wet road
   reflection and light streaks behind the cars are welcome. Cartoon speed
   lines are not.

## P2, polish

10. The stop sign in both posters is a tiny red dot that reads as a UI
    marker at thumbnail size. Crop it out or keep exactly one at a size
    where it reads as a sign.
11. Tagline bottom margin is tight. Give the tagline at least 28px of clear
    space below the baseline on the 1200x630 static so platform crops do not
    shave it.
12. Check a centre square crop and a 4:5 crop of the final composition.
    The current title sits low and left, so a centre crop would cut it.
    Confirm the surfaces this poster serves before accepting that, and keep
    the taxi, police car and EXIT inside the centre square if any surface
    crops.
13. Keep the yellow underline and the yellow taxi as the single accent
    pairing. Do not add a third accent colour beyond siren red and blue and
    EXIT green.

## Winner and next round instruction

Winner: A, as a layout base only. A is cleaner than B, its title block sits
better, and its animated version is the strongest click candidate. B is
rejected outright: hidden EXIT, police car behind the title, warped right
half, no Seattle label. Do not iterate B.

Round 2 should be one recomposed poster, not two variants of the same
capture: A title treatment at 85 to 90 percent of current size, waterfront
or landmark location, chase zoomed so the taxi is at least 180px long and
the police car at least 220px long with a gap under 90px, EXIT visible ahead
of the taxi and clear of the title, grade lifted with red and blue siren
wash, periphery decluttered, animated version with alternating red and blue
siren wash plus headlight sweep. Recapture the contact sheet at full size,
360px, 300px and 231px. Ship gate unchanged: no P0, then Ganesh picks.
