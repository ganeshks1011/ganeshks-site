# VERGE realism round 16 — fresh reviewer

Evidence only: `round-16/evidence/` (PROOF.md + 9 PNGs,
build v20261230-46). No code read, no builder defence.

## Score: 8.5 / 10 — ITERATE (not 9+)

No P0. Five P1s block 9+. The seat fix landed and the
scene is coherent at 390px, but strand fur, clearcoat,
front identity and distance water still do not read at
play size, one evidence file is corrupt, and e2e is not
green.

## What passes

- Single black Cookie, tan inner ears / muzzle / belly /
  paws, smaller red scarf with one flowing tail; bear
  dominates a smaller teal scooter in both headings.
- Seat is now near-black and darker than torso fur
  (hero-closeup-b), no silver-bronze disc, no tan ring.
- Road flush: wheels contact the deck, contact shadow
  grounds the hero, junctions/edges clean, worn dashes
  and asphalt grain read at 390px. Pilings sit in water.
- Perf/checklist on paper: 44-48 draw calls (<=60),
  DPR 1.5 balanced, hero GLB 415,816 B (<600KB), all 12
  graphics items applied or rejected with a stated cost.
- HUD/game-over clean, nothing overlaps at 390px.

## P0

None. Nothing is broken, duplicated, floating or
unreadable in the riding captures.

## P1

1. **Front identity / knot (front-identity.png;
   front-closeup.png is corrupt).** The claimed single
   knot reads as a round red spot pasted on the tan
   belly, the scarf band is invisible from the front,
   eyes vanish into black fur, and the mirrors are black
   lollipops on antennae. Belly is tan but interrupted
   by bars + red blob, not one clean oval. Worse,
   `front-closeup.png` does not decode at all (reviewer
   read fails; ffmpeg: "chunk too big / Invalid data"),
   so the headline front fix has no verifiable closeup.
   Fix: recapture a valid front closeup; make the knot
   sit on the scarf line at the belly edge with a visible
   band segment connecting it, enlarge/relight eyes and
   muzzle, give mirrors a grey glass face from the front.
2. **Strand fur not legible at 390px.** In both mobile
   headings the head/torso/arm merge into one matte black
   mass; pile is faint speckle, silhouette fuzz only
   hints in the 520px crops. "Black" passes, "strand
   fur" does not at play size. Fix: stronger directional
   rim/pile contrast on head and shoulder silhouette
   (not albedo lift — keep it black), separate arm from
   torso with a rim edge.
3. **Clearcoat streak + chrome/engine not visible.**
   Teal paint reads flat mint plastic; no continuous
   centreline highlight fender-to-tail in either closeup,
   only small specular spots on the rear cowl. Mirror
   stalks are thin pale sticks, faces tiny discs. The
   lower body still shows a patterned mesh/diamond-plate
   texture, not a dark engine recess. Fix: one unbroken
   sky streak along the spine at closeup size, thicker
   neutral chrome with a bright edge, flatten the side
   pattern to near-solid dark.
4. **Distance water still bands and facets.** The
   largest surface in frame: horizontal pale rows in
   desktop/fall/game-over, faint diamond facets low in
   fall.png, white dash speckles like confetti, hard
   waterlines, reflection only as dark blobs under
   pilings. Better than a flat fill, not yet water at
   distance. Fix: kill the remaining row periodicity and
   speckle contrast with distance, soften piling
   waterlines, streak the deck/piling darkening along
   the view direction.
5. **Gate not green.** PROOF states e2e NOT green (best
   38 PASS / 0 FAIL, autoplay timeout, timing flakes
   under load). Plausible, but a 9+ ship verdict needs a
   full green run on a quiet machine plus the recaptured
   front closeup. Typecheck/unit 72/build-check green
   noted.

## P2

- Seat, though black, is a flat featureless disc behind
  the bear; no stitch or leather grain survives, and the
  silver rear rack ladder out-reads it. Narrower saddle
  + one edge highlight would finish it.
- Fall frame: hero intersects/clips the deck corner and
  reads stuck rather than falling clear (dev freeze is
  labelled; still, pick a cleaner fall moment).
- Desktop letterbox blur makes water banding the hero;
  hero small. Acceptable, not premium.
- Gold pickups float with weak contact grounding vs the
  otherwise grounded deck.

## Verdict

ITERATE. Fix P1 1-4 visually and close P1 5 with a green
e2e + valid front closeup, then re-review. Do not claim
9+ on this evidence: the front closeup is corrupt, fur
strands and clearcoat are asserted in PROOF but not
visible where the player looks.
