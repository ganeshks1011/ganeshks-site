# Slipline car shadow — round 02 review

Fresh reviewer, evidence images only (round-02 set + round-01 comparison
sheet/crop). No code read or edited. Scope: verify round-01 P0/P1 +
regressions only.

## Score: 7.8/10 — SHIP (no P0)

Blunt summary: the two things that made it look fake in gameplay are
materially fixed. The car now has a dark contact pool under the wheels
and the flat tan/grey board is now a dark gradient band that merges into
that pool, so at 390px the taxi and police read grounded instead of
floating stickers. What remains is polish: on white previews the contact
blur spills into an all-around halo, and the body-side band still has a
straight, fairly crisp edge in crops. Neither blocks ship under the
no-P0 gate; both are backlog/Ganesh's-iPhone calls, not another tuning
round by default.

Per-surface scores:

- Seattle asphalt crop + 390 gameplay: 8/10 (was 5.5)
- Heading crops 000/045/090 + sweep strip: 7.5/10 (was 6)
- Police/player lineup on dark slate: 7.5/10 (was 6)
- Isolated white previews (auto, supercar, menu taxi): 7.5/10 (was 8 —
  contact better, halo worse; net slightly down)

## Round-01 P0 verification

- **P0-1 No contact grounding — FIXED.** Seattle crop: dark fringe now
  pools under the west/north wheels of both taxi and police, darkest at
  the tyres, fading into asphalt; the lit-asphalt gap at the west wheels
  is gone. White previews confirm it at large scale: auto, supercar and
  menu taxi all sit in a dark contact pool under every wheel, not beside
  an offset copy. Heading 045 (the worst round-01 frame) now shows the
  pool under the rear/west side instead of bare road.
- **P0-2 Solid slab read — FIXED to ship level.** Side-by-side sheet and
  crop: the taxi band east/south is no longer flat uniform tan; it is a
  dark olive-to-near-black gradient, darkest at the ground edge, merging
  into the contact pool. Police grey board is now charcoal gradient the
  same way. At 390 gameplay the combined presentation reads as shadowed
  side + shadow, not a wooden pallet, and before/after is now clearly
  distinguishable (round 01's near-identical pair was the tell). The
  builder's diagnosis (slab = body side-face, not shadow) is consistent
  with what the images show, and the in-scope gradient reduction worked.
  Residual straight east edge is P1-2 below, not a P0: it now reads as
  the car's shadowed flank, consistent with the extruded buildings.

## Round-01 P1 verification

- **P1-1 Offset too large / hovering — FIXED.** Cast lobe east of the
  front wheel is no longer near-detached on white previews; offset is
  short and the shadow mass hugs the body, matching the short
  building/tree shadows in gameplay. Height story is now "on the road".
- **P1-2 Weak on dark, strong on light — FIXED.** Dark-slate lineup:
  contact fringe and cast are now visible around both cars (round 01:
  nearly invisible). Asphalt: cast + contact both register. White:
  assertive but no longer long. One setting now lands on all three
  surfaces; the contact layer carries the dark surfaces as intended.
- **P1-3 Heading 090 rear trailer — MOSTLY FIXED, residual P1.** The
  detached SW trailer read is gone at 390 (full frame: small dark mass
  attached at the rear, reads as shadow). In the 400px crop a solid dark
  trapezoid cap still extends behind the rear bumper with a straight
  edge — attached and dark enough not to read as a towed object, but it
  is the most "solid" shape left in the set. This is the body-side band
  at that heading, not cast offset; further reduction is body
  height/lean, which is Ganesh's 2.5D call, not shadow scope.

## Regressions / new findings

- **P1-1 (new, non-blocking) Omni halo on light ground.** Contact blur
  spills north/west on the white previews: grey halo above the auto's
  nose, around the supercar's front wheels, and NW of the menu taxi.
  Directionality (SE cast) is diluted at large scale and it slightly
  reads as a drop-shadow sticker outline. Not visible as a problem at
  390 gameplay scale or on asphalt/slate, which is why it does not
  block. If tuned later: tighten contact blur or bias the pool SE,
  keep alpha.
- **P1-2 (residual, non-blocking) Straight crisp side edge in crops.**
  East edge of the taxi band and the heading-090 rear cap end in fairly
  straight lines with a hard-ish boundary against road/roof, where a
  pure shadow would dissolve. Acceptable as shadowed body side; only
  body height/lean changes it further. Log to backlog with the crop if
  Ganesh still says fake on his iPhone — do not claim more shadow tuning
  will fix a body-shape read.
- **Direction:** Cast/contact mass stays S/SE across the sweep strip
  (000 rear-SE, 045 south, 090 rear) while the car rotates — world-locked
  appearance held in stills, consistent with building shadow sides.
  Motion swim/pop still unjudged (stills only), not passed.
- **Alpha/colour:** Neutral blue-grey/black on white and slate; no warm
  tan in the cast itself (remaining olive is the shaded yellow body
  side). No blue/purple fringe in standalone previews.
- **Blur/penumbra:** Proper gradient on white, darkest at contact,
  dissolving outward; no hard ellipse edge anywhere. Slightly too much
  blur on the contact layer is P1-1 above.
- **Silhouette:** Still follows the car — auto roof/wheel bumps,
  supercar pointed nose and flared wheels, sedan outline in lineup. No
  generic ellipse regression.
- **Readability:** No regression. CHASE, GARAGE, P marker, EXIT/SEEN HUD
  and the dashed ring all stay legible at 390; shadow does not cover
  markings or the police sight cone. Capture report 0 errors, tests 8/8
  per evidence (not independently rerun — reviewer scope).

## P2 — evidence

- **P2-1 Sheet still composites auto/supercar on black tiles.** Sheet
  background is asphalt-grey now, but the auto/supercar tiles themselves
  are black, where the round-02 shadow is near-invisible — the headline
  sheet still undersells those two models, contrary to the builder
  README's "composited on asphalt-grey" claim. Standalone white previews
  are the trustworthy evidence for auto/supercar. Evidence nit only.
- **P2-2 Motion/perf still unjudged.** Heading sweep strip is three
  stills, not a turn sequence or clip; swim/pop and frame cost remain
  assumed. Needs Ganesh's iPhone verdict, as with feel generally.
- **P2-3 Menu scale.** Builder states same rule, scale only differs;
  visually consistent with that (halo P1-1 is just more visible large).

## Verdict: SHIP

No P0 remains: contact grounding (P0-1) and slab read (P0-2) are both
fixed in the surface Ganesh complained about, P1-1/P1-2 are fixed,
P1-3 is fixed at gameplay scale with a crop-level residual that belongs
to body height/lean. Remaining P1s (white-ground halo, straight side
edge) are non-blocking polish/backlog under the capped loop's no-P0
gate. Ship it, then Ganesh's iPhone verdict decides whether the
body-side band needs its own conversation.
