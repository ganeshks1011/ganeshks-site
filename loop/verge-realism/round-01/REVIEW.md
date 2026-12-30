# VERGE realism — independent review, round 01

Evidence judged only: `mobile-heading-a.png`, `mobile-heading-b.png`,
`desktop.png`, with `before-v34-mobile.png` as baseline. No builder
reasoning considered.

## Score: 6.1 / 10

Blunt verdict: the road-clearance problem is fixed and everything is
more textured than the v34 baseline, but nothing yet reads as a real
material at hero size. Bear is a grainy black plush doll, scooter is a
glossy teal toy with missing/merged wheels, asphalt is a stamped
dark-blue mat. Stylized-with-texture, not realistic-with-texture.

Per criterion:

| # | Criterion | Score | One-line reason |
|---|---|---|---|
| 1 | Bear: plush fur, matte, tan paws, stitched seam, not glossy clay | 6.0 | Matte grain + back seam + tan paws present; fur is noise, silhouette is smooth doll, foot paw floats |
| 2 | Scooter: glossy teal, chrome mirror/bar, black stitched seat, tread, tail light | 5.5 | Teal gloss + stitched seats + tail light present; chrome is dull grey, front wheel unreadable, tread is a black blob |
| 3 | Road: aggregate, worn dashes, edge paint, slab strata, sheen, no tiling/glare | 6.0 | Mottling, dashes, edge line, strata side present; repeating diamond stamp is obvious, side reads as wood |
| 4 | Road not blocked: flush edge, no curb wall, path open, fall edge readable | 9.0 | Clearly fixed vs baseline in both headings; thin gold edge line + slab side make the drop readable |
| 5 | Both headings + desktop readable | 6.5 | Both mobile headings read well; desktop hero is far too small for any texture to read |

Baseline delta (v34 -> round 01): real progress. Raised brown curb
walls gone, bear gained grain/seam/tan paws, scooter gained seat
stitching and a tail light, road gained mottling and a flush edge.
That earns the jump from roughly 4.5 to 6.1. It does not earn 9.

## What earns each missing point (3.9 points missing)

- **-1.1 Bear material.** Fur is uniform speckle noise over a smooth
  black silhouette, not directional plush pile. Head, torso and arm
  merge into one black mass; only the white back seam separates
  anything. Tan foot paw is a flat cream oval floating beside the
  scooter body, disconnected from a leg. Ears have no tan inner ear.
  Earn it back with: directional fur clumping/rim fuzz on the
  silhouette, arm/torso value separation, a leg connecting the foot
  paw, tan inner ears, seam that follows form instead of a straight
  dotted line.
- **-1.0 Scooter mechanics.** Front wheel is essentially invisible,
  merged into body and shadow; rear tread is a chunky black mass
  under the fender, not a tyre with tread blocks and a rim. Mirror is
  a dull grey lollipop on a thin stalk, handlebar barely reads, no
  chrome specular anywhere. Tail light is a flat orange sticker with
  no lens, housing or glow (desktop shows it redder, still flat).
  Earn it back with: two readable wheels (rim, hub, tread blocks,
  tyre sidewall), chrome with a bright specular streak on mirror and
  bar, tail-light housing + lens highlight.
- **-0.9 Asphalt tiling.** Foreground road shows a repeating faint
  diamond/lattice stamp at regular intervals; mid-distance segments
  checker visibly. That reads as quilted vinyl or stamped metal, not
  aggregate. Aggregate speckle is too low-contrast to break the
  repeat. Earn it back with: higher-frequency aggregate noise at
  varied scale, larger non-repeating wear patches, cracks/patches
  that break the tile period, and dashes worn unevenly rather than
  uniformly small.
- **-0.5 Slab side + edge paint.** Side strata read as wood grain /
  chocolate plank: warm brown, horizontal streaks, identical on every
  segment and corner. Edge paint is a metallic gold line, which no
  road has, and it glints like trim. Earn it back with: greyer
  concrete/rock strata with vertical variation and corner wear, and a
  matte off-white/yellow edge paint with breaks and scuffs.
- **-0.4 Desktop scale.** On desktop the bear+scooter occupy a tiny
  fraction of frame height; fur, stitching, tread and chrome all
  vanish, so criteria 1-2 are unverifiable there and the hero reads
  as a brown blob with a cyan scarf. Earn it back with: larger hero
  framing on desktop (closer camera or capped column used for scale,
  not just ocean pillars).

## P0 — blocks 9

1. **Asphalt repeat stamp.** Regular diamond mottling across the
   foreground in both mobile headings; checker pattern on distant
   segments. First thing a realism judge sees after the hero.
2. **Bear reads as grainy doll, not plush.** Smooth silhouette, no
   fur direction or edge fuzz, arm/torso/head merged black, floating
   flat tan foot paw with no leg. Matte is achieved; plush is not.
3. **Scooter wheels/chrome missing.** Front wheel unreadable, rear
   tyre a tread-less black blob, mirror/handlebar dull grey with no
   chrome highlight. A scooter without readable wheels cannot score
   as realistic.
4. **Desktop hero too small.** Texture criteria cannot be judged or
   enjoyed at that size; desktop is a readability fail for the hero
   even though the road path reads.

## P1 — fix this round

1. Slab side is wood-toned and identical per segment; make it
   concrete/rock strata, vary per segment, wear the corners.
2. Gold metallic edge line -> matte worn edge paint; keep it flush
   (criterion 4 must not regress: no raised lip).
3. Tail light: add housing, lens depth and a specular dot; keep
   colour consistent between mobile (orange) and desktop (red).
4. Seat stitching is mechanically regular white dots and there appear
   to be two stacked seat pads; make one seat read clearly, stitching
   subtler and following the seat edge.
5. Scarf is a flat cyan plastic ribbon in the same hue family as the
   scooter; add fabric folds/shading and separate its value from the
   paint so bear, scarf and scooter stop merging.
6. Dark groove/stripe on the road behind the scooter plus the pale
   smudge under it read as a scratch and a puddle; contact shadow
   should ground the tyres instead.
7. Centre dashes are small and sparse at hero distance; worn is good,
   but they should still read as road paint, not confetti.

## P2 — polish

1. Tan inner ears; paw pads with slight shading instead of flat cream.
2. Panel lines on scooter body are hard black stripes; soften into
   shaded seams.
3. Distant segments flatten to blue-grey checker; add aerial
   perspective variation so texture fades instead of tiling.
4. Bear back seam dashes are very white/perfect; age them slightly.

## Verdict: ITERATE

Not SHIP (6.1, four P0s). Not CEILING yet: every P0 is addressable
with better texture work and framing — directional fur treatment,
real wheel/chrome rendering, non-repeating asphalt, larger desktop
hero. If a later round shows the hero is a fixed low-resolution
sprite that cannot carry fur/wheel detail at mobile size, the ceiling
would be sprite resolution, broken by a higher-resolution hero render
or a true 3D hero; round 01 evidence does not prove that ceiling.
