# VERGE realism — Round 13 independent review

Evidence only: `evidence/` images + `PROOF.md` (build v20261230-43).
No code read, no code edited. Fresh reviewer, not the builder.

## Score: 7.9 / 10 — ITERATE (goal 9+, not reached)

Up from round 12's 7.6: black identity, tan marks, open rack and
contact all improved. Still a stylized diorama, not realism 9.
No P0. The gap is now material read (fur, gloss, front identity),
not structure, grounding or perf.

Per-area: Cookie identity 7.5 · fur/plush 7.0 · scooter 7.5 ·
road/environment 8.0 · shadow/grounding 8.5 · fall/game-over 7.0 ·
perf evidence 9.0.

## What passes

- **Single black Cookie, both headings + desktop.** One silhouette,
  true black (no grey-felt, no brown), red scarf reads instantly
  from behind, tan inner-ear crescents visible in heading A, B and
  desktop, tan paw on the grip and tan foot pad at the floorboard
  in both closeups. Scooter stays smaller than the bear.
- **Road flush and unblocked.** Asphalt grain, worn dashes and edge
  line sit in the slab plane in every frame; nothing occludes the
  verge edge the player judges. No skid-smear streak in A or B.
- **Shadow grounding.** Dynamic shadow anchors hero+scooter to the
  slab in heading A, heading B and desktop; contact under the rear
  tyre is tight, no floating, no detached blob shadow.
- **Scooter cues at play size.** Open chrome rear rack with daylight
  between slats (no slab), red tail light, chunky tread blocks,
  seat-stitch dots along the cushion shoulder, teal bodywork.
- **Fall in frame.** `fall.png` keeps the whole falling hero in
  shot, scarf and rack still readable.
- **Perf (per PROOF).** Draw calls 45/44/43/42/40 across
  headings/front/fall/desktop, all ≤60; DPR 1.5 balanced; hero GLB
  415,816 bytes < 600KB. Gates claimed green (typecheck, 72 unit,
  e2e 45/45). Headless fps correctly not claimed; real-iPhone
  fps/feel remains Ganesh's check.

## P0 — none

Nothing blocks play or breaks identity outright in the riding
frames. Do not ship as "realism 9" — that claim would be the defect.

## P1 — fix before any 9 claim

1. **Front identity fragments.** In `front-closeup.png` the tan
   belly is disjoint gold patches behind the bars, not one
   continuous tan belly; paws read metallic gold, not tan plush.
   Muzzle is small and low, nose merges into it, eyes are invisible
   black-on-black, and the red scarf all but vanishes front-on
   (a red sliver at the head's right edge). Fix: one continuous
   belly shape, matte tan (kill the metallic sheen on tan marks),
   larger muzzle with a defined nose, scarf tails visible from the
   front three-quarter.
2. **Fur is grain, not pile.** Closeups show uniform felt/noise
   speckle; no directional strand clumps read at play size, and
   arm/torso/head separation in heading A is still mostly one black
   mass with a faint rim. The claimed fur normal map (0.34) is not
   visible in frame. Fix: stronger clump-scale value variation and
   rim separation, or accept felt and stop claiming pile.
3. **Scooter gloss does not read.** Teal panels are flat with a
   busy camouflage-like noise pattern on the side bodywork; chrome
   bars/forks read white plastic; mirrors read as binocular eyes
   in the front frame. Clearcoat + PMREM may be in the renderer,
   but no specular streak or sky reflection is visible on paint or
   chrome in any frame. Fix: clean the side-panel noise, add a
   visible sun/sky highlight band on the teal, darken chrome
   mid-tones so it stops reading white.
4. **Game-over hero clipped.** In `game-over.png` the fallen hero
   is cut off at the right edge behind the card — the raised fall
   rest fixed `fall.png` but not the settled game-over frame.
   Fix: keep the hero fully in frame (or fully behind the card)
   at rest.
5. **Water/fall artifacts.** `fall.png` shows large faceted
   diamond polygons in the lower water and long sharp dark streak
   shadows floating on the surface; foam at piling bases reads as
   white blobs. This is the least realistic surface in frame and
   it fills most of the screen. Fix: soften piling shadows on
   water, break up the facet diamonds, tone foam down.

## P2 — polish

- Tread blocks are oversized/knobbly for a scooter (dirt-bike
  read); front wheel is thin against them.
- Seat is mostly hidden; stitching reads as dots, not thread.
- Far road stays crisp and saturated to the top of frame — the
  tightened fog (34–138) barely hazes it; distance still reads
  toy-model. Gems are plain low-poly octahedra.
- Desktop letterbox blur bars waste ~40% of width; hero is small.
- Tail light glow is a flat red disc; no halo in frame.

## Ganesh 12-point graphics checklist — disposition audit

PROOF dispositions every item; none silently skipped. Verdicts:

| # | Item | PROOF claim | Reviewer verdict |
|---|------|-------------|------------------|
| 1 | Soft shadows | Already (PCFSoft, 1024, tight camera) | **Justified.** Soft-edged grounding shadow visible in A/B/desktop. |
| 2 | Procedural noise | Already + applied (road, fur pile) | **Justified.** Asphalt grain reads; fur noise reads as grain (see P1-2). |
| 3 | Normal maps | Applied (fur Sobel, slab rock, asphalt bump) | **Claimed, weak in frame.** Asphalt relief reads; fur normal effect invisible at play size. |
| 4 | Roughness | Already + applied (per-fragment masks) | **Justified.** Matte fur vs smoother paint/road sheen separates. |
| 5 | High-poly | Already (21,398 verts, ~81k tris); subdivision rejected | **Rejection justified.** Silhouette is smooth; 600KB hero budget is a real constraint, no visible faceting on hero. |
| 6 | AO | Applied baked; SSAO rejected | **Justified.** Contact/seat shading grounds the hero; SSAO cost/risk argument holds at ≤60 calls. Crease AO still weak (P1-2). |
| 7 | Clear coat | Already (masked to teal + lens) | **Not evidenced.** No gloss streak visible on paint in any frame (P1-3). Present in code ≠ visible; needs a highlight, not a claim. |
| 8 | Planar reflection | Rejected (45→~90 calls > 60 budget); PMREM substitute | **Rejection justified** on the stated budget math. But the substitute is also barely visible — chrome/paint show no environment reflection (P1-3). |
| 9 | Volumetric fog | Approximation applied (fog 34–138); volumetric rejected | **Rejection justified** (fullscreen cost, edge readability). Approximation under-delivers: far road barely hazes (P2). |
| 10 | Motion blur | Rejected (edge/timing readability, reduced-motion) | **Justified.** Correct call for a turn-timing game. |
| 11 | Emissive bloom | Rejected as post pass; emissive + glow sprite substitute | **Rejection justified** (composer cost, HUD wash). Substitute weak: tail light is a flat disc, no halo (P2). |
| 12 | ACES | Already (ACESFilmic, exposure 1.08, sRGB) | **Justified.** No clipped highlights or crushed blacks beyond the intentional black fur. |

Summary: 5 already/applied and visible (1, 2, 4, 6, 12), 3 applied
but not visibly delivering (3, 7, 9-approximation), 4 rejected with
sound perf/readability reasons (5-subdivision, 8, 10, 11; 9's
volumetric half too). No unjustified rejection. The pattern to fix
is not missing techniques — it is techniques whose effect does not
survive to the frame (clearcoat, PMREM, fur normals, fog).

## Verdict

**ITERATE at 7.9/10, no P0.** Round 14 should spend nothing on new
post-processing; spend it on visible material read: continuous
matte-tan front identity with scarf, fur clump/rim separation, a
real gloss highlight on clean teal, water shadow/facet cleanup,
and the game-over clip. Realism 9 also likely needs Ganesh's
iPhone verdict on motion/feel, which stills cannot score.
