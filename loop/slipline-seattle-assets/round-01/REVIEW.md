# Slipline Seattle assets — vehicles, round 01 REVIEW

Fresh independent reviewer. Judged from screenshots only
(`round-01/evidence/01`–`06`, incl. enlarged crops of the police row
and the chase frame) against `GOAL.md` criteria 1–9, plus the test
gate. No code read, no code edited.

## Score: 7.4 / 10 — verdict: SHIP-GATE PASS (no P0), fix P1s next round

| Area | Score | One line |
|---|---|---|
| Registry fleet completeness/readability (large sheet) | 8.5 | All 36 models present, labelled, mostly distinct silhouettes |
| Fleet at gameplay scale (390 sheet) | 6.5 | Class readable, sedan-family variants blur together |
| Seattle patrol SUV + player cab in gameplay | 7.0 | Police identity instant; SUV-ness and roof wash weak |
| Tyre / head / tail detail | 6.5 | Lights read; tyres are nubs, beam invisible in play |
| Overlap / readability regression | 7.5 | HUD clean; shadow slabs and sign plaques overhang |

Gate: `npm test` in `games/slipline` — **9/9 pass** (incl.
"vehicle registry fleet complete, Seattle patrol SUV"), exit 0.
Capture report: 0 page errors, registry validation ok, 36 models.

## What works (evidence)

- **Fleet is genuinely complete and varied** (01): bus/truck/van boxes,
  fire truck ladder, ambulance cross, limousine length, pickup,
  auto-rickshaws (narrow 3-wheel read), black cab, supercar wedge and
  ten city taxi variants are all distinguishable at large scale.
  Height labels track visual mass (bus/fire 3.10 m longest, supercar
  1.15 m lowest/wedgiest).
- **Seattle patrol SUV is unmistakably police in play** (04, 05):
  POLICE roof word legible at 390, red/blue light bar, larger and
  boxier footprint than the yellow cab ahead of it; player cab
  unchanged and instantly readable (TAXI sign, checker, yellow).
- **Head/tail read at gameplay scale** (05 crop): white headlights at
  the nose, red tail lights at the rear on both cab and patrol SUV;
  brake glow on cabSedan and steer/indicator on sedan visible on 01.
- **Tyre marks exist in play** (05): twin dark-red streaks trail the
  cab's rear axle. (Not visible in 04 despite the README claim.)
- **No HUD/overlap regression** (03–06): menu, meters, CHASE pill,
  route arrow and bottom chip stay clear of the hero vehicles;
  parked cars sit at kerbs, muted, out of the driving lane.
- Ambient traffic car (06, staged) reads as a plain registry sedan,
  no taxi/police livery leak.

## P0 — none

Nothing blocks deploy under the capped-loop ship gate. Police vs
player vs parked vs ambient are never confusable in the gameplay
frames, and the test gate is green.

## P1 — fix in round 02

1. **Patrol SUV reads "pale police box", not SUV** (01 policeSuv,
   05). The roof is a washed-out pink-white slab that swallows the
   glasshouse; windshield is a thin dark strip, so at 390 it reads
   closer to policeVan/policeHatch than to a tall SUV. It is bigger
   than policeSedan on the sheet, but the extra height (1.92 m) is
   not legible as height. Fix: darken/saturate the roof toward the
   body livery, enlarge the windshield + side glass, add roof rails
   or a stepped rear glass so "SUV" survives at gameplay scale.
   Same pink wash affects policeSedan/policeHatch roofs on 01.
2. **POLICE/TAXI plaques overhang the body** (01 taxiSedan, taxiSuv,
   taxiVan, taxiWagon, parisTaxi; 05 POLICE plaque wider than the
   SUV body). The sign plaque spans past the roof and, on the taxis,
   past the body sides — it reads as a sticker slapped over the car,
   not a roof sign. Fix: cap plaque width to ~80% of roof width,
   keep the word legible via contrast, not size.
3. **policeSupercar roof word is clipped** (01: reads "OLIC", P and
   E cut by the body edges; same at 390). The one model where the
   plaque is both over-wide and truncated. Fix with P1-2 sizing or
   drop the word on the supercar and let livery + light bar carry it.
4. **Cast shadow + side band merge into a solid slab** (05 crop: grey
   rectangle attached to the SUV's right/rear; olive slab behind the
   cab; 01/02 bus and truck carry a huge dark-teal side wall). At
   gameplay scale the slab reads as a second object/trailer, not
   shadow, and it eats the tyre/mirror detail on that side. Fix:
   soften/alpha the cast shadow, separate it from the 2.5D side
   band by value, cap lean offset for tall models (bus/truck/van).
5. **Tyres are invisible at gameplay scale; tread/hub barely read
   even large** (02: no wheel read on any model; 01: small black
   nubs with a hub dot, no tread grooves visible). Criterion 2
   (tread grooves, sidewall, hub, steer) is not visually proven
   except the sedan's steer angle on 01. Fix: push wheels ~2 px
   further outboard and lighten the hub/sidewall ring so four
   corners read at 390; or accept and downgrade the criterion —
   but don't claim tread that no screenshot shows.
6. **Headlight beam/pool absent in every gameplay frame** (04–06:
   headlights are dots, no beam or light pool ahead of cab or
   police). Criterion 4 claims beam/pool with building-shadow cut;
   evidence doesn't show it. Either capture a frame where it fires
   (dusk/night state) or fix if it never renders in Seattle day.
7. **Ambient traffic is effectively invisible unstaged** (capture
   report: 6 cars, min distance 141–142 m; only the staged 06 frame
   shows one, and there the route arrow passes through it). As
   dressing it currently adds nothing a player will see. Fix:
   bring the fade/respawn ring closer (still clear of fairness) or
   accept parked cars as the only street life this round and say so.

## P2 — polish / backlog

- Sedan-family sameness at 390 (02): sedan/coupe/hatch/wagon/
  crossover are one dark blob with different roof tints; fine for
  ambient, weak if a city ever features them. Differentiate by
  glasshouse length/colour contrast, not detail.
- Convertible cockpit doesn't read open (01: dark cabin, seats barely
  visible); pickup bed reads solid brown, not an open bed. Both are
  sheet-only models today, so P2.
- Supercar is taxi-yellow (01/02) — in a yellow-cab city it risks a
  player-identity read. Recolour or stripe it.
- tokyoTaxi has no TAXI sign (01: blank yellow roof) while every
  sibling taxi has one; kaaliMumbai body is near-black with the sign
  doing all the work.
- Limousine (01/02) is a black slab; window band almost invisible.
- Parked cars at half scale (04–06 kerbs) read as coloured blobs,
  not registry models; acceptable as background, but the "registry
  proportions" claim is not visible at that size.
- Brake glow halo on cabSedan (01) is large and pink; in play it
  could be mistaken for the police light wash (see P1-1).
- Menu cab preview (03) is small and its TAXI plaque overhangs
  (P1-2 applies); menu otherwise clean, no overlap.

## Criteria check (GOAL.md)

1. Registry complete/validated — **pass** (36/36 on sheet, test gate).
2. drawTyre tread/sidewall/hub/steer — **partial**: steer visible on
   sedan (01); tread/sidewall not visible at either scale (P1-5).
3. Registry fields consumed (glasshouse, head, shutlines, detail
   painters, height) — **mostly pass** visually; convertible/pickup
   detail weak (P2), height not legible on policeSuv (P1-1).
4. Head/tail/indicators/mirrors/2.5D/shadow — **partial**: lights
   pass, mirrors tiny, beam unproven (P1-6), shadow slab (P1-4).
5. Tyre marks from rear patches — **pass** in 05; absent in 04.
6. Seattle police = patrol SUV, player cab unchanged — **pass with
   P1-1**: identity and size right, SUV read weak.
7. Parked + ambient from registry — **partial**: parked pass as
   dressing; ambient invisible unstaged (P1-7).
8. Evidence sheet + 390 gameplay — **pass** (01–06, labelled staged
   frame honestly marked).
9. npm test + no page errors — **pass** (9/9, 0 errors). iPhone
   feel/fps still owed after coordinator deploy, as GOAL states.

## Verdict

**Deploy-able under the no-P0 ship gate; do not call the fleet
"done" at 9+.** Round 02 should take P1-1 to P1-4 (SUV roof/glass,
plaque sizing incl. policeSupercar clipping, shadow slab) as one
visual pass and re-capture 01/02/05; P1-5 to P1-7 are
evidence-or-accept decisions for the coordinator. Ganesh iPhone
verdict still owed — headless frames prove readability state, not
feel.
