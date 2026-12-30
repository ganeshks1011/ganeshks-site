# VERGE realism — Round 02 independent review

**Score: 6.6/10** (prior round: 6.1; +0.5)
**Verdict: ITERATE** — not SHIP at a 9+ realism bar, and not yet CEILING: the largest defects are fixable material/geometry reads in the hero sprite and road texture, not an exhausted approach.

Evidence judged only: `evidence/mobile-heading-a.png`, `evidence/mobile-heading-b.png`, `evidence/desktop.png`, `evidence/hero-closeup.png`. No code inspected, no gameplay/motion judged. Ocean, gems and HUD are out of scope except where desktop framing affects presentation.

## Criteria scores

| Criterion | Score | Evidence read |
|---|---:|---|
| Bear: plush fur, matte finish, tan paws, seam | 7.0/10 | Black fur is matte with visible grain on head/back in the closeup; tan hand paw and tan foot sole read at gameplay size; white dotted back seam is visible. Fur is uniform noise rather than directional plush pile, ears/body silhouette stay soft and painterly, and the tan hand merges into the handlebar area. |
| Scooter: glossy teal, chrome, seat, tyre, tail | 5.6/10 | Teal body has glossy light bands and the black stitched seat and orange tail light read. Chrome does not: mirror/handlebar are thin white sticks with a floating white oval. Rear tyre is a solid black blob with no tread, sidewall, hub or rim; front wheel is effectively hidden in both headings. The black/teal maze pattern on the side body reads as a texture glitch, not machinery. Tail light is a flat orange sticker. |
| Road: asphalt aggregate, worn dashes, edge slab, sheen, no tiling | 6.7/10 | Foreground asphalt has faint mottling/cracking and no obvious tiling repeat; distant road has a mild sheen; brown slab sides are consistent. At gameplay distance aggregate is nearly invisible, the surface is too clean and blue, dashes are too uniform/clean to read worn, and the thin gold edge line looks painted on rather than a physical slab edge. Slab side texture reads woody/rocky and repeats in character along every segment. |
| Flush edge, no wall, fall readable, road not blocked | 7.8/10 | Strongest area. Edge is flush with no barrier in both headings; slab thickness, sharp corners and ocean below make the fall unambiguous; upcoming zigzag is readable and unobstructed in heading A, heading B and desktop. |
| Both headings + desktop | 6.5/10 | Both mobile headings keep hero, edge and next turn readable; heading B at the corner still shows where the road goes. Desktop is a capped column, but the blurred ocean side panels meet the playfield at visible vertical seams and look like stretched filler rather than an intentional frame. Hero grounding is weak in all three: contact shadow under the tyre is faint, so the scooter slightly floats/pastes onto the asphalt. |

## Where the missing 3.4 points are

- **Scooter materials and geometry: −1.3.** Chrome, tyre, front wheel, side-body pattern and tail light are the single biggest realism drag, visible even without the closeup.
- **Asphalt realism at gameplay distance: −0.8.** Aggregate/wear exist only faintly in the foreground; the road still reads as a clean blue-grey ribbon with printed dashes.
- **Bear plush definition: −0.6.** Matte grain is right; directional pile, ear/inner-ear definition, paw separation from controls and a less airbrushed silhouette are missing.
- **Grounding/light integration: −0.4.** Weak contact shadow and soft hero edges separate sprite from road; light on teal body, bear and asphalt does not feel like one scene.
- **Desktop presentation: −0.3.** Visible seams and blurred stretched side panels.

## P0 — blocks calling this realistic

1. **Scooter side body + tyre + chrome read as illustration/glitch, not a vehicle.** In `hero-closeup.png` and both mobile shots: maze-pattern side panel, solid-black rear tyre with no hub/tread, hidden front wheel, white-stick mirror/handlebar. Fix the read first: plain glossy teal side body with panel seams, a tyre with sidewall/hub/tread separation, a visible front wheel/fork, and chrome with dark/light reflective contrast instead of flat white.
2. **Hero is not grounded on the road.** Faint shadow, soft sprite edge and black tyre merging into dark asphalt make contact ambiguous in all evidence. Needs a definite contact shadow under both wheels and a darker occlusion patch where tyre meets asphalt, without adding any edge barrier.

## P1 — major realism losses

1. **Asphalt too clean/blue; aggregate and dash wear invisible at play distance.** Increase fine aggregate contrast and patch/wear variation so it survives mobile scale; break up dash edges/opacity unevenly; reduce blue cast toward neutral grey-black. Keep tiling non-obvious — currently a pass, do not regress it.
2. **Gold edge line + woody slab side look artificial.** The continuous thin gold line reads as trim, not a flush physical edge. Make the top edge a worn asphalt/concrete lip and vary slab-side strata so it stops reading as wood planking. Keep it flush and wall-free — that part passes.
3. **Bear fur is noise, not plush pile; paws merge with controls.** Add directional pile shading on head/back/ears and separate the tan hand paw from the handlebar with value/outline contrast. Seam passes; keep it.
4. **Seat/tail are flat decals.** Seat sits behind the bear like a separate pad and the orange tail oval has no housing, lens depth or glow falloff. Give both thickness/housing so they belong to the scooter body.
5. **Desktop side panels seam visibly.** Either make the desktop frame intentional (continuous scene to the edges) or a clean deliberate border; blurred stretched ocean with a hard vertical join looks unfinished.

## P2 — polish

1. Red scarf is a flat ribbon with no fabric shading/fold; it draws the eye and undercuts the matte plush read.
2. Distant road sheen is uniform; slight variation by segment would help depth without hurting turn readability.
3. Dash spacing/regularity is mechanically perfect; minor length/opacity jitter would sell wear (only if turn readability is unchanged).

## Passes to preserve

- Road is not blocked in either heading or desktop; next turns are readable.
- Flush edge, no wall/barrier, fall height readable from slab + ocean.
- No obvious asphalt tiling repeat.
- Matte black bear with tan paws and visible back seam at gameplay size.
- Glossy teal scooter body colour and black stitched seat read instantly.

## Verdict

**ITERATE.** 6.6/10, up from 6.1. The road/edge/readability half is approaching the bar; the scooter half is not. Next round should be judged on the same four evidence shots, with the closeup required to show: real chrome contrast, tyre hub/tread, visible front wheel, clean teal side body, and a contact shadow that plants the scooter on the asphalt. If those land and asphalt aggregate/wear survives at mobile distance, this can move toward 8; nothing in this evidence proves a ceiling yet.
