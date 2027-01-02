# Review — Seattle rain, round-01

Fresh reviewer (did not build this round). Judged from round-01
evidence at real size: contact sheets large + 390, dry vs rain
same staged chase, reduced-motion and pause-toggle frames at
390x844, plus `capture-report.json`. Builder notes in GOAL.md
treated as claims to check, not facts.

## Score: 7.2 / 10 — no P0, deploy approved as s20270101-12 (P1s to next loop)

| Area | Score | Why |
|---|---|---|
| Legibility / layering | 8.5 | Rain chase (04) vs dry (03): cone fill + pink edge, CHASE badge, EXIT LOCKED, catch meter and HUD all stay on top and readable; streaks never cross the HUD band at full strength. The game is not hidden. This is the core promise and it holds. |
| Streaks / wet road | 7.4 | Two-layer slanted streaks read instantly on both sheets and in play. Wet darkening + sheen is real but subtle in the chase frame: side-by-side it registers, alone it could pass for the dry grade. |
| Puddles + ripples | 6.5 | Weakest craft. Sample puddles are perfect concentric ellipses — saucers / vinyl records, not water — and far larger than gameplay puddles, so the sheet overpromises. In play they shrink to small eye/manhole ovals; the coloured reflection streak inside reads as a graphic stripe. |
| Tyre spray | 6.4 | Symmetrical grey ghost blobs trailing both rear tyres: reads as smoke puffs / paw prints on the sheets, near-invisible in the chase frame. No mist, no directional fan, no road contact. |
| Reflections | 6.2 | Headlight twin streaks and siren red/blue smear are present and correctly under the cone, but at 390 they are close to invisible; in the rain chase frame neither the player headlights nor the police siren smear can be picked out. Alpha caps are doing their job too well. |
| Toggle / auto / reduced motion | 8.2 | Pause button is plain ("Rain: auto"), cycles auto -> on -> off -> auto, persists (`slipline-rain`). Seeded auto: Seattle mixes dry/drizzle/rain/heavy across 2027-01-01..07 x L1/L3/L5, Toronto always dry. Reduced frame: 18 streaks (cap 20), 0 spray particles, 0 splashes, static rings, sheen remains. |
| Perf / audio | 7.0 | Caps held in every frame (rain chase 87/96 streaks, 23/72 puddles, 56/128 spray, 14/14 reflections; adaptive quality guard present). Audio gains capped and ducked while seen (body 0.0316 -> 0.0196). Headless fps 12.9 / draw avg 12.39ms in software canvas proves nothing about iPhone; verdict owed post-deploy (P1-4). 0 page errors. |

Gates re-run by reviewer: `npm test` in games/slipline — 13/13
pass, including the new rain gate (seeded auto deterministic +
Seattle-only + distribution, mode cycle/persist, caps incl.
reduced motion, audio gain caps/duck, sample kinds complete).
Version verified already bumped everywhere: index.html comment,
stylesheet + all script `?v=` tags (incl. new 07a-rain.js),
package.json and README all read s20270101-12 (previous deploy
was -11).

## P0 — none

Nothing blocks deploy: cone/EXIT/badges/HUD stay above the rain
layer in every frame, no page errors, 13/13 gates, render +
audio only (sim/graph/fairness/cone geometry untouched, grip and
detection identical wet), other cities dry on auto, reduced
motion and caps enforced in the captured state.

## P1 — fix next loop (accepted for this deploy)

1. **Puddles read as saucers, and the sheet lies about scale.**
   Perfect concentric ellipses with a hard rim, sample size
   several times the gameplay size. Break the ellipse (irregular
   seeded outline, broken rim), drop the inner ring, make the
   reflection a soft vertical smear, and render the sample at
   gameplay proportion so the sheet is honest.
2. **Spray is ghost blobs, reflections are near-invisible at 390.**
   Spray needs a low, wide, directional mist fan with soft falloff
   instead of stacked round puffs; headlight/siren streaks need
   roughly double the length/alpha on the wet plane to register
   in play while staying under the cone edge. In the rain chase
   frame, rain currently reads as streaks only.
3. **Wet grade too subtle alone.** Dry vs rain needs the A/B to
   notice the road change. Deepen asphalt darkening and kerb
   glisten a step so a single frame says "wet" without the dry
   twin beside it; keep markings readable through it.
4. **iPhone verdict owed.** Streak speed at 60fps, rain audio
   balance under sirens, and frame rate with caps at quality 1
   are unproven headless. Get Ganesh's device verdict
   post-deploy before tuning alphas further.

## P2

- Reduced-motion contact cell still shows static spray fans and
  the oversized sample puddle; visually it promises more motion
  than the mode allows. Show the true reduced state.
- Wet-sheen sample cell is a near-empty horizontal band; it
  demonstrates nothing at 390. Put a car + junction in it.
- Puddle reflection streak colour can imply a light source that
  is not in frame; tie sample streaks to a visible source.

## Verdict

Deploy s20270101-12. Core promises hold in evidence: rain reads
at 390 without hiding cone/EXIT/HUD, seeded Seattle-only auto
with a plain persisted toggle, reduced-motion and particle caps
enforced, ducked procedural audio, 0 page errors, 13/13 gates.
Remaining work is craft (puddle shape, spray mist, reflection
strength, wet grade) and real-device proof, none of it blocking.
