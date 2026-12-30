# VERGE realism — Round 05 review

Evidence reviewed only: `mobile-heading-a.png`, `mobile-heading-b.png`,
`desktop.png`, `hero-closeup.png`. No builder code or report read.

## Score: 6.0 / 10

Blunt verdict: this is now a readable true-3D toy diorama, not a realistic
bear on a realistic scooter on a realistic road. The 3D/readability problem
is largely solved. The material problem is not. At gameplay distance the
speckle textures suggest fur/asphalt; in `hero-closeup.png` they collapse
into noise printed on smooth clay/plastic shapes with razor-sharp silhouettes.
That gap is exactly what the goal asks to close, so it cannot ship at 9+.

### What is working

- **True 3D hero:** both headings show a coherent opposite side of bear,
  scooter, mirror and scarf. It does not read as a flipped sprite.
- **Road unblocked / flush edge:** no barrier, kerb or raised lip blocks the
  riding surface in either heading. The slab edge is flush and the path ahead
  is legible.
- **Both headings + desktop readable:** the zigzag, centre dashes, hero and
  next turn read immediately on mobile A, mobile B and desktop.
- **First-pass material cues present:** matte dark bear with a visible white
  back seam, tan/cream paws, glossy teal scooter body, stitched rear seat pad,
  worn grey dashes, brown slab side, soft shadow under the scooter.

## What earns each missing point (4.0 points missing)

### -1.2 — Bear is speckled clay, not plush

Fur is high-frequency speckle inside a perfectly smooth, hard-edged sphere/
sack silhouette. No directional pile, no fuzzy rim, no soft compression where
body meets seat or arms meet bars. Ears are solid black nubs. Legs are thin
black sticks ending in flat cream discs that read as shoe soles, not tan
plush paws. The back seam helps, but it is the only plush cue that survives
closeup. The red scarf is a flat stiff ribbon with no knit, fold shading or
thickness.

### -1.0 — Scooter is a glossy toy, details are stickers/absent

Teal body has a pale gloss highlight, but panels merge into one blobby moulding:
no panel gaps, fasteners, leg-shield edge, floorboard structure or exhaust.
Chrome is not chrome — mirror is a black disc on a pale-blue stalk, handlebar
has no metallic reflection. Tyres are solid black shapes: in closeup the rear
tyre has **no visible tread, rim, hub or sidewall**, and the front wheel is a
black arc. The tail light is a flat orange oval sticker sitting on top of the
rear tyre, not a red lens in a housing on the body. The stitched seat is mostly
hidden behind the bear; what shows reads as a small grey rear pad/rack, so
"stitched seat" is not proven at gameplay size.

### -1.0 — Road texture repeats and the edge is a picture frame

Asphalt aggregate is too faint at gameplay distance and the surface is dominated
by repeating cloudy blotches and crack marks — the same pale patches recur
segment after segment, so tiling is visible without hunting for it. Dashes are
worn in colour but perfectly regular in size, spacing and edge. There is no
convincing sheen variation; the surface is uniformly matte blue-grey. Worst:
a continuous saturated orange/tan pinstripe runs along every edge, turning the
slab into a framed board. Edge chips are absent — corners and edges are
geometrically perfect. Slab sides are uniform mottled brown like wood/dirt;
distinct strata layers do not read.

### -0.8 — Lighting, contact and desktop integration

Shadow is a soft detached blob; there is no dark contact patch where tyres meet
asphalt, so the scooter floats slightly. Bear, scooter, road and ocean do not
share one sun/env: scooter highlights, bear top-light and flat road shading
disagree, and chrome/teal pick up no environment reflection. Desktop is a
pillarboxed phone column flanked by stretched, blurred ocean panels with
obvious vertical seams and cropped cliff fragments floating in the top corners.
Readable, yes; intentional desktop presentation, no.

## P0 — blocks SHIP

1. **Tail light + rear wheel rebuild.** Move the light off the tyre onto the
   rear bodywork, facing rearward: dark housing, red lens with internal
   reflector detail and a small emissive core. Give the rear (and front) tyre
   a real torus volume with chevron/block tread readable in closeup, a sidewall
   ring, and a visible rim/hub. A black blob with an orange sticker is the
   single most toy-like element in closeup.
2. **Bear plush silhouette.** Break the hard outline: fuzzy rim/shell or
   equivalent edge treatment on head, ears, body and arms; directional,
   lower-contrast fur instead of uniform speckle; slight squash where the body
   sits. Replace stick legs + cream discs with volumetric tan paws (rounded
   ellipsoid, toe seam/pad shading) that wrap the floorboard edge.
3. **Kill the orange frame, de-tile the asphalt.** Remove or radically mute/
   break up the continuous orange edge line (worn, intermittent, desaturated
   paint at most). Break the repeating cloud/crack pattern with multi-scale
   variation so no identical blotch recurs within one screen; raise aggregate
   contrast enough to read at mobile gameplay distance without turning to noise.
4. **Edge and slab realism.** Add edge chips/notches and slight edge wear so
   corners are not CAD-perfect, and give slab sides readable horizontal strata
   (2-3 tonal bands with variation) instead of uniform brown mottle. Keep the
   riding surface flush and unblocked while doing this — chips must not become
   a lip or barrier.

## P1 — required for 9+

5. **Chrome that reflects.** Mirror face, stalk, handlebar and any trim need
   metallic env reflection (bright sky/ocean gradient), not flat pale blue and
   a black disc. Mirror should show a light reflective face from behind.
6. **Seat made visible and stitched.** Enlarge/raise the visible seat section
   behind and under the bear, dark leather/vinyl with a clear stitched seam
   line and slight sheen difference from the teal body. Currently the bear
   appears to sit on the bodywork.
7. **Scooter panel definition.** Panel gaps, leg-shield edge, floorboard ribs,
   side trim and a small exhaust/stand detail so the teal mass separates into
   parts; keep gloss but vary roughness between paint, black plastic and rubber.
8. **Contact shadow + one light.** Add tight dark contact shadow under both
   tyres and under the bear/seat junction, aligned with the existing soft
   shadow direction; match highlight direction across bear, scooter and road,
   and add a subtle asphalt sheen band that responds to that same light.
9. **Scarf as cloth.** Thickness, fold shading and knit/rib texture; tail
   should taper and shade as fabric, not a flat red strap.
10. **Desktop frame.** Either widen the playfield/camera for desktop or make
    the side panels a deliberate, seamless extension of the ocean. Remove the
    vertical seam and the cropped floating cliff fragments at the top corners.
11. **Dash wear.** Vary dash length, edge erosion and opacity per dash; a few
    should be noticeably more worn than neighbours, aligned to the road, not
    stamped identically.

## P2 — polish after P0/P1

12. Gold pickups are flat diamonds that sit oddly against the realism push;
    give them faceted shading/reflection or restyle them to match.
13. Yellow sparkle dots in closeup read as dirt on the asphalt; tighten them
    to the pickup/event they belong to.
14. Ocean is bright and detailed enough to out-compete the road; slightly
    desaturate/darken it or add distance haze so hero and road hold focus.
15. HUD pills are clean but generic; fine for readability, revisit only after
    materials pass.

## Verdict: ITERATE

Not SHIP (6.0, multiple P0/P1). Not CEILING: every P0 above is a known,
achievable material/geometry fix — real tyre/tail-light geometry, fur rim
treatment, de-tiled multi-scale asphalt, chipped/strata slab edges, env-mapped
chrome. Nothing in the evidence suggests the renderer cannot do these; they
simply are not done yet.

Next round must re-prove, in the same four frames: closeup tread + hub + red
housed tail light, fuzzy bear outline with volumetric tan paws, no orange
frame, no repeating asphalt blotch within a screen, strata + chips on the slab
edge with the surface still flush/unblocked, and a seamless desktop frame.
Score 9+ requires all P0 and P1 closed in the images, not asserted.
