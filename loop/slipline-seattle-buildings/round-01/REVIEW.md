# Review — Seattle building archetypes, round-01

Fresh reviewer (did not build this round). Judged from round-01
evidence at real size: contact sheets large + 390, gameplay
03-06 at 390x844, plus `capture-report.json`. Builder notes in
GOAL.md treated as claims to check, not facts.

## Score: 7.4 / 10 — no P0, deploy approved as s20270101-11 (P1s to next loop)

| Area | Score | Why |
|---|---|---|
| Registry / assignment | 8.0 | 10 data archetypes, pure seeded assignment, semantic gates (culture POI -> theatre, Pioneer district -> pioneer, tower form gates), Toronto all-generic, all asserted in the new gate. Baked Seattle: retail 56, podium 17, parking 8, pioneer 16, condo 11, hotel 8, theatre 6, construction 4, service 4, generic 41; filler retail/pioneer/service/generic only. Assignment is semantic-by-proxy, honestly stated. |
| Parking / retail / construction | 8.2 | The three that read at a glance. Parking roof deck (stalls, arrows, ramp box) + deck bands + P blade is unmistakable in both sheets and in 06; retail striped awning + blade reads large and at the kerb in 05/06; construction hoarding/plates/crane reads in both sheets. |
| Podium / hotel / theatre | 7.0 | Podium band + cornice visible large, subtle in play. Hotel canopy + H blade and theatre marquee bulbs read on the large sheet but shrink to a green tick / warm smear at 390 and are not identifiable in 03/05 gameplay. |
| Pioneer / condo / service | 6.4 | Weakest. Pioneer arches/cornice/fire escape are not readable even on the large sheet (brick + awning stripes carry it); condo balconies render as black/green speckle noise; service loading doors/dumpsters are green ticks. At 390 sheet size all three collapse into generic. |
| Gameplay integration / no road overlap | 7.6 | 03-06: no awning/blade/canopy/marquee paints over a drivable road, player/HUD/signs stay clear, protrusion max 17px inside composite pad, road-corridor clip intact, alleys 47 on the road-punched base layer. But roofs dominate gameplay frames, so most archetype identity is invisible where the player actually is (P1-1). |
| Perf / bake | 7.2 | Canvas 55.0/64 MB, bake 64 slices max 44.1 ms, draw avg 7.54 ms, 0 page errors. Headless fps 23.5 / frame p95 99.9 ms proves nothing about iPhone; verdict owed post-deploy (P1-4). |

Gates re-run by reviewer: `npm test` in games/slipline — 12/12
pass, including the new archetype test (registry complete, every
archetype assigned in Seattle, theatre only with culture POI,
tower gates, determinism, Toronto all-generic, protrusion <= pad).
Capture report: 0 page errors.

## P0 — none

Nothing blocks deploy: no road overlap in any gameplay frame, no
page errors, tests pass, render-only scope (07-render.js + one
test hook + gates) leaves sim/graph/fairness/cone/HUD and other
cities untouched, sign glow stays below cones/cars, text is
generic P/H glyphs only.

## P1 — fix next loop (accepted for this deploy)

1. **Archetype identity collapses at gameplay scale.** In 03/05
   the city is roof slabs; condo/hotel/pioneer/theatre/service
   cannot be told apart at 390x844 in play, only on the large
   contact sheet. Strengthen the ground-floor band (the one
   facade strip always visible): bigger storefront rhythm,
   canopy/marquee mass, balcony slab shadow line — value
   separation, not more detail speckle.
2. **Filler fabric reads as hollow open boxes + awning confetti.**
   Bottom half of 04: repeated roofless-looking filler boxes
   with clutter interiors and striped awnings in a grid; it
   undermines the Pioneer read it is meant to support. Cap
   filler awning probability further, give filler a solid roof
   value, vary footprint rhythm so the grid repeat breaks.
3. **Pioneer/condo detail is noise, blades are sub-visible.**
   Arches + fire escape unreadable large; condo balconies
   speckle; theatre star blade and hotel H blade tiny and
   visually detached from their facades. Exaggerate the one
   signature per archetype (arch rhythm, balcony slab line,
   blade size) and delete the rest.
4. **Crane jib escapes the roof bbox + iPhone perf unproven.**
   Jib extends past the roof edge on the large sheet and
   overlaps the neighbouring label on the 390 sheet, against
   criterion 3 (pad covers it, so no clipping in game). Shorten
   jib inside roof bbox. Get Ganesh's iPhone verdict on fps /
   facade readability post-deploy before claiming either.

## P2

- Parking roof arrows oversized vs stalls on the 390 sheet.
- Retail sample is much smaller than neighbours on the 390
  sheet, so its awning nearly vanishes; normalize sample scale.
- Service dumpsters read as stray green ticks at 390.

## Verdict

Deploy s20270101-11. Core promises hold in evidence: registry +
seeded semantic assignment, every archetype present in Seattle
and absent elsewhere, parking/retail/construction legible, no
road overlap, 0 page errors, 12/12 gates. Remaining work is
gameplay-scale legibility (P1-1..3), crane bbox and real-device
proof (P1-4), none of it blocking.
