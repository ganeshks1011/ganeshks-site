# Slipline Seattle realism — Round 02 independent review

Build in evidence: s20261231-14, 390x844. Judged only from
`round-02/evidence/` stills, README, HUD samples and video metadata.
No live play, no iPhone feel/fps verdict possible from this pack.

## Score

**Overall: 7.9 / 10** (round 01: 7.4, +0.5). Goal is 9+. **Missing: 1.1 points.**

| Subscore | /10 | Why |
|---|---:|---|
| Realism | 7.4 | Blue-hour city, varied roofs and real street fabric land, but flat slab roofs, toy trees, flat water and one billboard-scale landmark keep it diorama, not place. |
| Seattle identity | 8.6 | Best axis. Elliott Bay, piers, Great Wheel, Pike Place, stadiums, Lake Union and street names say Seattle in one frame (`intro-0s`). |
| Readability | 7.8 | Chase state is now unmistakable. Unseen cone is not. HUD still shouts in seven places at once during a chase. |
| Intro | 8.1 | Continuous dive, no dead landing frame, HUD absent until landing. Seam between backdrop fabric and detail grid is still visible mid-dive, and 5s is long. |
| Menu / first frame | 8.2 | Clean, confident, one decision. Background is generic downtown, map row is cut off at the right edge. |

## What actually improved

- The wedge / double-exposed pier fault is gone in `gameplay-waterfront`;
  piers root at the shore and the promenade no longer reads as a rendering bug.
- Chase (`gameplay-chase`): red cone edge survives rooftops, dashed locator
  ring makes the pursuer findable in under a second, catch bar is slim.
  This frame alone is close to shippable.
- Pike Place is finally in the game and in the intro, not off-map.
- Intro 4.5s is still travelling (taxi off-centre, scale still opening);
  the round-01 dead last half-second is fixed on the frozen-clock evidence.
- Roofs vary in tone, HVAC count and seam; the diamond tiling is gone.
  TAXI roof sign fits.

## P0 — blocks 9+, fix before anything cosmetic

### P0-1. Unseen cone is still not readable (`gameplay-unseen-cone`)
The one state the player must read to stay unseen is the weakest frame in
the pack. Fill is effectively invisible; all that survives is two thin pale
lines running off the top-left corner, with a lightning kink where the cone
wraps a building. Nothing on screen shows where the danger area ends, and
the police car sits sideways with its roof text reading reversed, so even
its heading has to be inferred. Compare the chase frame: red edge, filled
wash, ring. Unseen needs the same treatment at lower intensity, not a
different visual language.
Fix: unseen edge at least 2.5px at 390 wide with dark under-stroke (same as
chase), fill alpha roughly doubled over streets, and a soft apex glow at the
police car so origin and direction read instantly. Re-shoot with the cone
fully on screen and with it clipped by a block, not only exiting frame.

## P1 — each one visibly costs realism or clarity

### P1-1. Pike Place sign is a billboard, not a building (`gameplay-pikeplace`)
The red band spans the full screen width and, with the filmstrip window row
above it, eats the top third of the frame. It reads as a UI banner laid over
the city. Builder already flagged size; it is worse than flagged: at gameplay
zoom it destroys scale for every building near it, and the candy-stripe
awnings plus the floating pink Showbox rectangle finish the toy effect.
Fix: sign band height and letter size down 45-55%, break the window row into
irregular lit/unlit bays, desaturate awnings toward blue-hour, delete or
ground the pink rectangle. Identity must come from the sign being findable,
not from it being the largest object in Seattle.

### P1-2. Intro seam: detail rectangle inside backdrop fabric (`intro-1.5s`, `intro-3s`, `intro-real-early`)
Mid-dive the playable grid is a visibly sharper, darker rectangle pasted into
lighter checkerboard fabric; at 3s the top of frame is a literal tile grid.
The cross-fade helped, it did not finish the job. This is the moment the
intro sells "real city", and the seam sells "two textures".
Fix: widen the cross-fade band, match backdrop cell value to detail value at
the boundary (not just hue), and kill the regular tile grid in the near
backdrop — jitter cell size as well as tone. Judge at 1.5s and 3s, the two
frames where it shows.

### P1-3. Waterfront still has dead space and floating shapes (`gameplay-waterfront`)
The promenade is a wide, empty dark-green strip with blob trees; the
segmented beds do not read at gameplay zoom. Bottom-left, two brown
trapezoids sit disconnected in the bay and read as rooftops that fell in the
water, not boats. Water itself is flat navy with no shore light falloff.
Fix: narrow or furnish the promenade (path, rail, lamp rhythm, planting with
visible structure), give moored boats hull + shadow + wake that read at this
zoom or remove them, add a light gradient at the pier edge.

### P1-4. Roofs are varied but still flat slabs (`gameplay-downtown`, all gameplay)
Variation is now in tone and clutter, not in form: no parapet shadow depth,
no height difference between neighbours, huge empty beige roofs, dark blue
alley voids between blocks, lollipop trees. At 65 km/h this passes; in a
still, which is how a player first judges it, it is a board game.
Fix: cheapest realism available — consistent drop shadow scaled by building
height, parapet inner shadow, alley ground tone matched to street not void
blue, tree canopy with two-tone cluster instead of single blob. Do not add
more roof clutter; add depth.

### P1-5. Chase HUD still competes with the chase (`gameplay-chase`)
SEEN / EXIT LOCKED, CATCH 32% — BREAK LINE OF SIGHT, BREAK SIGHT, CHASE,
GARAGE P 201m, EXIT, Columbia St · hides, 108 km/h: eight text elements
while the player is meant to pick a turn. The cone also washes pink over
rooftops, implying sight through buildings the edge says are blocking.
Fix: during seen, keep catch bar + one direction cue; move GARAGE/EXIT
markers to icon+distance only; drop the CHASE pill (the ring already says
it); keep cone fill off rooftops or cut its alpha there so occlusion reads.

### P1-6. HUD-flash evidence does not prove the fix
`hud-flash-samples.json` has 8 pre-click samples showing HUD
`visibility: visible, opacity: 1` with `hudOn: false`, then a single
around-landing sample. At ~6fps headless that cannot exclude a one-frame
flash, and the 31.9s `intro-video.webm` is not a real-time 5s intro in any
useful sense. The structural fix described in the README sounds right;
the evidence for it is thin.
Fix: sample every rAF with timestamps from click to landing on a throttled
but representative profile, or state plainly that this needs the iPhone.
Do not claim verified from this file.

## P2 — polish, in order

- Menu map row clips at the right edge (`Delhi` then a sliver of next chip);
  either fit four chips or make the scroll affordance obvious, not accidental.
- Green dashed circle entering from the right in downtown/unseen frames is
  unexplained on screen; label it or fade it until relevant.
- `intro-0s`: SEATTLE sits over open water and the stadiums read as toys;
  smaller, tighter letter-spacing, and dim stadium green toward blue-hour.
- Great Wheel at 3s reads as a radar reticle on a pier roof; dim spokes,
  keep the ring. Space Needle is nearly invisible at 0s — identity is carried
  by the waterfront, so either give the Needle its silhouette back or stop
  spending on it.
- Bottom pill `Spring St · hides` repeats unchanged across frames; it is
  useful once, wallpaper after. Fade after first read per street.
- Speedometer `AVENUE · FAST` trait line is jargon at speed; number is enough.

## Missing points to 9+ (1.1)

Roughly: +0.4 unseen-cone readability (P0-1), +0.3 Pike Place scale and
waterfront grounding (P1-1, P1-3), +0.2 intro seam (P1-2), +0.2 roof depth
and chase-HUD restraint (P1-4, P1-5). None of these need new systems; all
are rendering and restraint. That is why this is ITERATE, not CEILING:
the remaining gap is execution, not approach. The approach — real OSM
streets, blue-hour palette, landmark anchors, dive intro — is sound and
already distinctive.

## Verdict: ITERATE

Not SHIP at a 9+ bar: the unseen state, the core stealth read, still fails
in its own evidence frame, and Pike Place at current scale undoes the
realism the rest of the round bought. Not CEILING: every defect above is
fixable in the current renderer. Fix P0-1 and P1-1..P1-5, re-shoot the same
frames plus a fully-on-screen unseen cone, and this should be re-scored.
Real-iPhone fps/feel remains unchecked and is not scored here.
