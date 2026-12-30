# VERGE realism — Round 09 review (fresh reviewer)

Evidence reviewed only: `evidence/desktop.png`, `evidence/hero-closeup.png`,
`evidence/mobile-heading-a.png`, `evidence/mobile-heading-b.png`.
Goal: realistic textured bear / scooter / road, road unblocked, true 3D lighting.

## Score: 7.4 / 10

| Dimension | Score | Read |
|---|---:|---|
| Bear | 7.2 | Fur texture and mass read at gameplay distance; close-up exposes shell/outline artifacts and merged limbs. |
| Scooter | 7.0 | Recognisable teal scooter with tail light, exhaust, mirror, rear wheel; still glossy toy plastic, front end mostly hidden. |
| Road | 8.0 | Best element. Asphalt grain, worn centre dashes, concrete slab sides, flush corners, fully unblocked in both headings. |
| True 3D / headings | 8.2 | Heading A and B genuinely re-orient bear, scarf, mirror and scooter. Not a flipped sprite. |
| Lighting / shadow | 6.4 | Directional hero shadow grounds the scooter, but a hard diagonal shadow-plane edge cuts the water in every frame. |
| Water / environment | 6.2 | Pleasant colour, painted horizontal streaks, no road/hero reflection, floating slab with no supports. |
| Mobile readability | 8.0 | Hero, next turn and gems are clear at phone size; HUD does not fight gameplay. |
| Desktop presentation | 6.8 | Play column is clean, but flat gradient side bars do not match the water and waste the frame. |

## Verdict: ITERATE

Not SHIP against a 9+ realism goal, and not CEILING yet: the single worst
defect (shadow-plane edge on water) is a fixable rendering bug, and several
P1s are material/lighting work, not new-asset work. Past ~8.2, the remaining
gap is asset quality (plush-stylised bear, low-poly scooter), which polish
will not close.

## What works

- Road is unblocked and legible end to end in both headings; corners are
  flush, no step, lip or invisible wall is visible in the surface.
- Asphalt texture, faded dashes and concrete side faces sell "textured road"
  at gameplay distance, including far segments.
- Bear reads instantly: brown fur, round ears, red scarf, seated mass over
  the scooter; scarf trails correctly per heading.
- Hero shadow is directional and roughly consistent across headings; gems
  have small contact shadows.
- Mobile framing shows enough upcoming zigzag to plan turns.

## P0 — blocks 9+ / must fix

1. **Diagonal translucent band across the water** (all four images, lower
   right; clearest in `hero-closeup.png` and `mobile-heading-a.png`). A hard
   straight-edged darker polygon slices the water at an angle unrelated to
   the road shape — reads as a shadow-camera frustum edge or transparent
   shadow-catcher plane boundary. It is the first thing a fresh eye catches
   after the hero. Fix the shadow catcher / shadow camera bounds so no
   straight edge is ever visible on water, then recapture both headings.
2. **No contact grounding at the slab/water interface.** The road is a thick
   floating slab: no pilings, no reflection, no darkening or foam where it
   meets water. Against "realistic", a floating concrete causeway with a
   painted water backdrop caps the scene no matter how good the asphalt is.
   Minimum: soft reflected/darkened road shape on water + contact shadow
   under slab edges. Pilings or a shore would be stronger.

## P1 — realism gaps a player will notice

3. **Bear close-up artifacts** (`hero-closeup.png`): thin dark scribble/halo
   outline around head and ears (fur-shell or alpha fringe), ears are flat
   brown discs with no inner-ear or fur breakup, arms merge into torso and
   the paw-on-grip contact is unreadable, near leg/foot floats beside the
   bodywork rather than resting on a floorboard. At gameplay distance this
   mostly disappears; in any zoomed/share screenshot it does not.
4. **Scarf is a stiff flat ribbon.** One smooth curve, no folds, thickness
   or flutter, and it clips into the neck. It reads as a solid plastic
   streamer, the least realistic material on the hero.
5. **Scooter materials read toy-like.** Uniform glossy teal, near-white
   exhaust cylinder, mirror is a pale disc on a stick, front wheel and
   leg shield are almost entirely occluded in both headings so the vehicle
   reads "rear half of a scooter". Add paint variation/clearcoat breakup,
   darker metal exhaust with heat tint, and verify the front end in a
   three-quarter capture.
6. **Water is a painted backdrop.** Horizontal white streaks repeat with no
   normal detail, no sun glint path, no reflection of road, bear or gems,
   and the horizon fades to flat pale blue. It fights the textured road
   rather than supporting it.
7. **Gems float with detached oval shadows** and a flat gold material; in
   heading B several sit visibly off the road centreline over the edge.
   Either ground them (lower, tighter shadow, slight emissive) or make the
   float deliberate with a glow.
8. **Desktop letterbox**: flat teal gradient bars either side of the play
   column clash with the streaked water inside it; the seam is obvious.
   Extend the water or use a deliberate framed presentation.

## P2 — polish

9. Road edge line is a thin broken yellow dash that disappears at distance;
   a continuous worn edge line or kerb highlight would sharpen the
   "do not fall off" read, especially on the far zigzags.
10. Asphalt texture tiling/repetition is visible on long straights in
    heading B; vary roughness/cracks per segment.
11. Slab side faces: horizontal formwork lines help, but corners show
    texture stretching and the underside is uniformly dark with no bounce
    light from water.
12. Hero back is quite dark against dark asphalt in heading A; a subtle
    rim/fill from the water side would separate bear from road without
    flattening the sun shadow.
13. HUD is clean; score pill and pause button are fine. No text-reduction
    issue on these screens.

## Bottom line

Round 09 is a convincing stylised-3D game scene with a genuinely textured,
unblocked road and proven two-heading 3D hero — and it is not yet
"realistic" at 9+. Fix the water shadow-plane edge (P0-1) and slab grounding
(P0-2) first; those two alone should move lighting/environment by ~1 point.
Bear/scooter asset fidelity is the ceiling after that.
