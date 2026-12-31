# VERGE realism — round 17 review (fresh reviewer, evidence only)

Build judged: v20261230-47, from `round-17/evidence/` only
(9 PNGs + PROOF.md). No code read, no builder defence.

## Score: 8.6 / 10 — ITERATE (not 9+, do not ship as 9+)

Sub-scores: Cookie identity 8.4 · strand fur / arm separation
8.3 · scooter (smaller, clearcoat/chrome/engine/seat) 8.4 ·
road flush + water 8.7 · composition/HUD 9.0 · perf/checklist
9.2 · gates/e2e 7.0 (caps the verdict).

Real gains over the r16 8.5 baseline: front-closeup decodes;
mirror glass now reads pale grey from the front; eyes have
catchlights over a larger tan muzzle; the distant-water dash
rows/confetti are gone; arms separate by silhouette in both
headings; scarf band+tail read cleanly from behind. Still not
9+: the front scarf connection is not visible, fur reads
grey-frosted rather than black plush, the scooter is still
mint plastic with a muddy engine, water traded artefacts for
flatness, and e2e is explicitly not green.

## P0 — blocks a 9+ ship verdict

1. **E2E gate unproven.** PROOF: five attempts, best run
   23 PASS / 1 FAIL (ball-roll delta in the fixed 3.2s
   window) then a `page.tap` 90s timeout; other attempts died
   on tap/actionability timeouts. No functional assertion
   failure was observed and motion/camera/gameplay are
   claimed unchanged, so this is not evidence of a gameplay
   break — but a 9+ ship verdict cannot rest on a red gate.
   Fix: re-run e2e on a quiet machine to full green (or fix
   the tap timeout if it reproduces quiet) and record the
   green run in PROOF. PROOF itself says this; hold the line.

No visual P0: single black Cookie, tan muzzle/belly/paws and
inner ears, smaller red scarf, smaller scooter, flush road,
readable HUD at 390px in both headings.

## P1 — fix before re-review

1. **Front scarf still does not read as one connected scarf.**
   In front-closeup/front-identity the scarf is a small red
   wedge at the right of the neck; no band crossing below the
   muzzle, no diagonal, no knot, no tail is visible, and the
   tan belly is mostly hidden behind handlebars/bodywork.
   The claimed band-knot-tail connection only reads from
   behind (where it is good). Fix: bring a visible band
   segment across the front neck below the muzzle and offset
   the knot/tail to the belly edge facing camera in the
   front capture, without putting a red spot on the belly
   oval; or state plainly that front connection is out of
   scope and stop claiming it in PROOF.
2. **Fur is grey frosting, not black strand plush.** Coarser
   pile is legible at 390px, but as salt-and-pepper grain:
   crown, back and arms read charcoal-grey in both closeups,
   weakening "single black Cookie". Strands have no visible
   direction/lay. Fix: darken crest gain so interior and
   crown stay near-black with strand contrast only at rim/
   grazing angles, and give strands a directional lay
   (head-to-tail) instead of isotropic speckle. Arm
   separation by silhouette now works; keep the crease AO,
   do not buy separation back with grey lift.
3. **Scooter clearcoat/chrome/engine not yet convincing.**
   Paint is still flat mint plastic on the side panels;
   clearcoat shows as a local highlight on the rear cowl and
   front fender, not one continuous fender-to-tail streak
   (seat and chrome rack break it). Engine recess is now a
   solid dark smudge with no mechanical read, the tan foot
   is a featureless blob on the panel, and the front fork
   reads thick matte white rather than chrome. Seat is
   narrower and reads, keep it. Fix: deepen paint base
   further and run the sky streak along the spine/fender
   line so it survives the seat break; add 2-3 hard chrome/
   dark shapes inside the engine recess (case edge, exhaust
   line) instead of a flat recess; darken/cool the fork to
   match mirror chrome.
4. **Water is clean but flat.** Distance rows/facets/
   speckles are largely gone, yet the surface is now a flat
   teal sheet: faint diamond facets remain right of heading
   B, fall/game-over show painted horizontal smears, pilings
   meet water with almost no contact/reflection, and the
   deck casts no reflection smear. Fix: large-scale tonal
   variation and a soft dark reflection streak under deck
   and pilings (the skirt substitute, made visible), keeping
   the distance fade that killed the confetti. Do not
   reintroduce near-field dash rows.
5. **Front face is close, not finished.** Eyes are bead-small
   with asymmetric catchlights at play size; muzzle/nose read
   tan/black correctly but the mouth area is lost behind the
   handlebar cluster. Fix: slightly larger, matched
   catchlights; verify face read at 390px front, not only in
   the 520px clip.

## P2 — polish

- Desktop letterbox side bands show horizontal streaking that
  fights the water; blur/darken them or extend the scene.
- Chrome rear rack reads as an oversized ladder against the
  smaller scooter; slim it.
- Gold pickups are flat diamonds with weak grounding shadow
  at distance.
- Game-over frame is ~55% empty water above the card; fall
  frame hero sits low-right at the deck corner (labelled dev
  freeze, accepted, but it does not prove fall framing).
- Scarf tail from behind is still broad/stiff; a narrower,
  tapered tail would sell cloth over felt.

## Checklist / perf (from PROOF, accepted as stated)

- Draw calls 44-49 across frames (budget <=60), balanced
  tier DPR 1.5 (desktop DPR 1 headless, cap 1.5), hero GLB
  415,816 bytes (<600KB), no post. Pass.
- 12-point checklist: applied/already items plausible against
  the frames (soft shadows, procedural noise, fur normals,
  roughness separation, baked AO + arm crease, clearcoat
  attempt, ACES); rejections (planar reflection, volumetric
  fog, motion blur, emissive bloom, subdivision, SSAO) are
  reasoned against the draw-call/perf budget. Pass as a
  checklist; clearcoat and water items are P1 above on
  visible result, not on intent.
- Anchor x 50.0% / y 63.9% claimed unchanged; riding frames
  are consistent with that. PNG decode verified for all 9
  frames including front-closeup (520x600) — r16 corrupt
  failure does not recur. Typecheck/unit (72/0)/build/
  build --check green; e2e red, see P0.
- Real-iPhone fps/feel remains Ganesh's check; headless
  evidence cannot prove it.

## Verdict

**8.6/10, ITERATE.** Fix the P0 e2e gate and P1s 1-4
(front scarf read, black directional fur, scooter
clearcoat/engine, water reflection/flatness), recapture the
same 9 frames, and re-review. The gap to 9+ is now surface
conviction (fur, paint, water) plus a green gate, not
composition or identity basics.
