# Round 03 review — Slipline Seattle realism (s20261231-15)

Fresh reviewer. Judged only `round-03/evidence/` (390x844 stills, intro
stills, `hud-flash-samples.json`, `intro-video.webm` frames) against
GOAL.md: satellite-style top view, Seattle in 3s, glanceable
cones/EXIT/car/HUD, 5s whole-city dive. Prior round 7.9.

## Score: 8.2/10 — ITERATE (not 9+, no P0)

| Criterion | Score | One line |
|---|---|---|
| Realism | 7.6 | Better roofs/shore, still flat-shaded illustration, not satellite |
| Identity | 8.3 | Intro + Pike label say Seattle; downtown gameplay could be anywhere |
| Readability | 8.6 | Unseen cone finally unmissable; HUD still duplicates itself |
| Intro | 7.9 | No HUD flash, lands clean; taxi leaves frame mid-dive, cross-fade ghosts |

Round-02's P0 is genuinely fixed and the HUD-flash proof is real. But
almost all of this round's gain is readability. Realism, the named goal,
moved least. More outlines and pills will not get this to 9; a material
pass will, or nothing will (see Ceiling note).

## What is fixed (credit where due)

- **Unseen cone (was P0): fixed.** `gameplay-unseen-cone.png` reads at a
  glance: pale fill, hard edge over rooftops, dashed locator ring, POLICE
  screen-up and legible. Clipped case also reads; the two edge lines
  converging off-frame say "cone exits here" without ambiguity.
- **HUD flash: fixed as far as headless can prove.** 0 flash frames,
  `intro-zoom` + `visibility:hidden` land in the same mutation batch,
  HUD fades in only at `intro-landing`. Sequence proof accepted.
- **Chase HUD restraint: mostly fixed.** No badge-pill pile-up, cone fill
  no longer washes pink over roofs, `CATCH 32%` is one glance.
- **Waterfront:** pier sheds no longer bake as rooftops in the bay,
  promenade exists, shore reads as a shore.
- **Intro landing:** `intro-5s.png` / `intro-real-landed.png` centre the
  taxi, HUD arrives after, swipe card after that. Correct order.

## P0

None. Nothing blocks play or misleads the player.

## P1 — fix these to move the score

1. **Taxi leaves the frame mid-dive.** In `intro-3s.png` (p=.6) the taxi
   is half-clipped at the right edge and the police ring is the most
   visible actor; at 4.5s the taxi is still right of centre. A dive "to
   the car" that loses the car for the middle beat fails its own brief.
   Fix: ease the camera target onto the taxi by p≈.45 and keep it inside
   the central 50% of frame width for the rest of the dive; verify with
   stills at p=.45/.6/.75 showing the whole taxi ring on-screen.
2. **Cross-fade ghosting at p=.6.** `intro-3s.png` is a double exposure:
   backdrop fabric rectangles float translucently over detail roofs,
   everything washed. The seam wedge is gone but replaced by fog. Fix:
   shorten the overlap window and fade the backdrop out faster than the
   detail fades in (asymmetric curves), or scale-match the two layers so
   footprints coincide during the blend. A still at p=.6 should show one
   city, not two at 50% each.
3. **Pike Place is still a brown slab with a label.** Top third of
   `gameplay-pikeplace.png`: one flat brown mass, a checker strip that
   reads as a filmstrip or a side wall of windows, and a straight red
   sign band doing all the identity work. Smaller sign helped; the form
   did not change. Fix: break the mass into the market's real long
   arcade volumes with a ridge line and varied roof planes, skylights as
   roof furniture (not a window band), sign following the building edge
   instead of ruling a straight line across the frame. Identity must
   survive deleting the words.
4. **Piers read as office blocks floating on navy.** In
   `gameplay-waterfront.png` the piers are identical grey-brown
   rectangles with window strips; water is flat navy with dot sparkle;
   the "boats" are white wedges clipped at pier edges, reading as paper
   planes. Fix: pier decks as weathered timber/concrete with edge
   fenders and shed roofs set back from the deck edge, water with
   large-scale tonal variation and shore reflection falloff that is
   actually visible, boats either fully in frame at boat scale with
   wake or removed. Half a boat is worse than none.
5. **Ground plane is a void.** Between buildings everywhere (worst in
   `gameplay-downtown.png`) the ground is flat blue-grey nothing: no
   pavement, no parking, no alley texture, no street trees except green
   blobs. Satellite views are mostly ground texture. Fix: bake pavement
   tone variation, lot markings, alley strips and sidewalk bands into
   the ground layer so blocks sit *in* a city instead of on a board.
6. **Roofs are stamped, not built.** Repeated identical HVAC boxes,
   uniform parapet outline on every footprint, big empty tan/grey slabs
   (downtown right side, chase bottom right). Depth shadows helped;
   repetition still screams procedural. Fix: per-building roof material
   (membrane seams, gravel tone, metal standing seam), HVAC count/size
   scaled to footprint with clustering near cores, some roofs with
   terraces/setbacks. Kill the identical stamp.
7. **Downtown identity is zero.** `gameplay-downtown.png` and
   `gameplay-chase.png` could be any grid city; only street-name chips
   localise them. Seattle in 3s currently depends on the intro and Pike.
   Fix: in-scene cues that survive at gameplay zoom — Space Needle /
   Great Wheel / stadium sightline markers at frame edge when near,
   Seattle-specific street furniture or the 1st Ave / Alaskan Way
   character — anything that is form, not text.

## P2

- HUD duplicates itself: EXIT distance top bar *and* marker *and* (chase)
  a second `358m` diamond bottom-right; `CLEAR`/`EXIT`/`AUTO OFF`/
  `FAST`/`HIDES`/route chip/speedo is a lot of words for a glance.
  Delete one EXIT distance; `AUTO OFF` need not shout at equal weight.
- Cone far edge is a noisy white wiggle over rooftops — reads as chalk
  outline and fights the realism it sits on. Smooth the occlusion edge
  (fewer, longer segments) and drop edge contrast where it crosses roofs
  vs streets.
- `HIDES` pill overlaps the police locator ring in
  `gameplay-unseen-clipped.png`. Nudge pills off actor rings.
- Intro 0s fabric is confetti rectangles; stadiums read as toys, Space
  Needle as a target icon, Great Wheel as a dotted circle. Acceptable
  at altitude, but it caps identity — landmarks need silhouettes, not
  icons. `ELLIOTT BAY` label clips at 1.5s.
- Menu map row still truncates (`Benga>`); chevron helps, truncation
  still looks broken. Shorten labels or fade the row edge.
- Evidence gaps: intro smoothness is unproven — 591ms median frame under
  4x CPU throttle proves sequence, not feel; first `intro-zoom` mutation
  lands 1.2s after click in the sample log, so tap-to-dive latency on a
  real iPhone is still an open question. iPhone check owed, as builder
  states. Next round: one unthrottled run or device capture.

## Ceiling note

This is ITERATE, not CEILING, because items 1-6 are buildable. But be
clear-eyed: flat-shaded vector roofs + stamped furniture top out around
8.4 no matter how many rounds polish them. Crossing 9 needs the material
pass (roof/ground/water texture, landmark form, height cues) — if that
pass is out of scope, say so and ship at ~8.2-8.4 rather than grinding
P2s and calling it progress.

## Verdict

**ITERATE — 8.2/10, P0 x0, P1 x7, P2 x6.** Readability is done; spend
the next round entirely on intro framing/ghosting and materials
(Pike form, piers/water, ground, roofs). Do not add HUD elements.
