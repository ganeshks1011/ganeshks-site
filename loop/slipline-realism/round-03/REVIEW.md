# Slipline realism — round 03 fresh review (final capped round)

Reviewer: fresh, scored from `round-03/evidence/` (all 9 shots,
390x844) + `capture-report.json` against `GOAL.md` and the
round-02 P1-1/2/4. Builder claims were checked against the
shots, not taken on trust. Capture errors: none.

## Score: 7.8 / 10 (round 01: 6.8, round 02: 7.4)

| Area | /10 | One line |
|---|---|---|
| Tyres / arches / steering | 9.0 | Unchanged, passes; steer reads on sedan/SUV close-ups. |
| Proportions | 7.0 | Long vehicles readable; bus/truck roofs still white slabs. |
| Materials (paint/glass/chrome/plastic) | 7.4 | Solid white glass band gone; flank ticks/outline remain on some liveries. |
| Lighting (beam/pool/underglow/shadow) | 7.2 | Shadow darker/inset, but straight rear edge survives in gameplay. |
| Rain reflections / spray | 6.8 | Steam ghosts killed; overshot — spray/reflection now near-invisible. |
| Roads / buildings | 7.5 | No regression in the Seattle frame. |
| Readability at 390px (guardrail) | 8.8 | Cone, player, HUD, EXIT LOCKED glanceable dry and rain. |

Verdict: **No P0. Cap reached at 7.8 — not photographic, not 9.**
P1-3 (glass/chrome, round-02 P1-4) is closed. P1-1 (shadow) and
P1-2 (rain) are improved but **not closed** on the evidence.
Per the GOAL ship gate this is shippable only if the coordinator
explicitly accepts P1-1/P1-2 into backlog; it does not pass the
gate as "P1s fixed". No round 4 inside this loop (3-round cap);
the two fixes below are backlog items, each small and isolated.

## Round-02 P1 disposition

1. **Shadow slab — IMPROVED, NOT CLOSED (still P1).** On the city
   sheets the grey card is gone: what remains is a faint thin
   rectangular outline trailing the rear bumper (clearest behind
   Seattle/Chennai police, `cities-player-police-1.png`). In the
   frame that counts, `seattle-chase-390.png`, both the player
   taxi and the pursuing police still sit on a dark rectangle
   with a straight, hard bottom edge extending past the rear
   bumper — darker and narrower than round 02, no longer olive/
   grey, but still a slab, not a feathered elliptical contact
   shadow darkest at the tyre patches. Backlog fix: the rear
   footprint/shadow must taper and fade to zero before the bumper
   line at gameplay scale; judge the fix in the Seattle frame at
   1x, not on sheets. Nothing rectangular past the rear bumper.
2. **Rain spray / reflection — IMPROVED, NOT CLOSED (still P1).**
   The round-02 steam ghosts are gone and the numbers hold: wet
   0.85, speed 32.6, `spray: 88, sprayFans: 5, reflections: 14`,
   dry gfx reflections 0 vs rain 3, and the rain/spray shots are
   now distinct files (MD5s differ). Visually it overshot the
   other way: in `rain-at-speed-spray-390.png` there is no
   readable spray behind either car at speed and no wet body/
   light smear separable from the dry frame — rain vs dry around
   the cars is near-identical except streaks and puddle ellipses.
   Counts pass, the picture does not demonstrate criterion 3/4.
   Backlog fix: raise spray back to a wispy, road-visible-through
   fan anchored at the rear contact patches (between round 02
   steam and round 03 invisible), and make the wet reflection a
   faint elongated smear under/behind the body that is absent in
   the dry frame. Keep the wet-only rule.
3. **Glass slash / chrome outline — CLOSED (residual P2).** No
   solid full-width white windscreen band on Seattle/Toronto/
   Chennai police or the taxis; glass reads dark with broken
   low-alpha sky reflection, and taxi hood/trunk pinstriping no
   longer traces the whole outline. Residual P2: small white
   flank ticks still dot Seattle police, and Chennai police keeps
   a full-length white line down one flank — reads as livery/
   trim at sheet scale, not an outline sticker. Backlog only.

## What passes (evidence)

- **Tyres/steering:** 47 models, proud 0.7–1.0px (autos
  1.1–1.2px, known P2); sedan 0.8px, policeSuv 0.9px. Arches +
  rim ticks on city/traffic/close-up sheets; sedan/SUV front
  pairs angled. Ganesh's original steer (tyres protrude too
  much) is met.
- **Readability guardrail:** dry and rain Seattle frames — pink
  cone edge unbroken, yellow player + ring findable at a glance,
  `CATCH 78% · BREAK SIGHT`, `SEEN / EXIT LOCKED`, HUD legible.
  No P0.
- **Roads/buildings:** same Seattle scene, no visible regression.
- **Evidence quality fixed:** sheets fill the frame with no
  gameplay bleed; rain and spray are distinct captures;
  `capture-report.json` now states the test result
  (`npm test` 31/31 pass per report) and errors are empty.
- **Long vehicles:** both axles' arches/rims on bus, truck,
  fireTruck, limousine, with roof seams/vents/ladder.

## P0

None.

## P1 (open at cap — backlog, coordinator to accept explicitly)

1. Contact shadow: straight-edged dark rectangle still trails
   player + police in the Seattle gameplay frame (P1-1 above).
2. Rain: spray and wet reflection not visually demonstrable at
   speed despite passing counts (P1-2 above).

## P2 (backlog, scope freeze)

- Autos still 1.1–1.2px proud; roof TAXI/POLICE placards still
  oversized flat white panels (identity wins ties).
- Headlight pools are identical hard-edged pale triangles on
  every vehicle (`long-vehicles.png`, `wheel-closeups.png`) —
  searchlight wedges, weak under the cone at gameplay scale.
- Bus/truck near-blank white slab roofs; narrow long-vehicle
  proportions.
- White flank ticks (Seattle police) and full-length flank line
  (Chennai police) remain.
- Evidence: `parked.png` cars are tiny with half the frame empty;
  traffic-sheet `bus` label still overlaps the vehicle nose.

## Ceiling / ship call

7.8 is the capped-loop ceiling: tyres, glass and readability are
solved; shadow shape and rain visibility are the two named
levers, and both need a visual (not numeric) pass at 1x gameplay
scale. Real-iPhone feel/FPS remains Ganesh's gate and is not
proven by this evidence. Coordinator's call: ship s38 with
P1-1/P1-2 explicitly backlogged, or hold for those two isolated
fixes outside the cap. Do not claim 9 or photographic.
