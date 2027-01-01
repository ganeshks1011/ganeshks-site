# Slipline Seattle assets — vehicles, round 02 REVIEW

Fresh independent reviewer. Scope: round-01 P1-1 to P1-7 only, plus
regressions. Judged from `round-02/evidence/01`–`09` and
`capture-report.json` against `GOAL.md`. No code read, no code edited.

## Score: 8.3 / 10 — verdict: SHIP-GATE PASS (no P0), 2 P1 remain

Up from 7.4 (round 01). Five of seven P1s are closed outright; the
patrol SUV, plaques, supercar word, dusk beam and ambient visibility
all now read in the frames. What holds it below 9 is one partial
(tyres at gameplay scale, with an overshoot on the supercar) and one
regression the ambient fix introduced (clone-like mauve traffic
sitting in the player's path).

Gate: `npm test` in `games/slipline` — **9/9 pass**, exit 0
(re-run by reviewer, incl. "vehicle registry fleet complete, Seattle
patrol SUV"). Capture report: 0 page errors, registry validation ok,
36 models.

## Prior P1 dispositions

| # | Round-01 P1 | Disposition | Evidence |
|---|---|---|---|
| 1 | Patrol SUV "pale police box", pink roof wash, height illegible | **Closed** | 01/09: dark navy body, slate roof panel inside a real glasshouse, windshield + stepped rear glass visible, light bar no longer washes the roof pink. 05/08: bigger, boxier than the cab, POLICE legible, identity instant. Roof rails are not obvious at 390, but SUV-ness no longer depends on them. Same fix visible on policeSedan/policeHatch (01). |
| 2 | POLICE/TAXI plaques overhang roof/body | **Closed** | 01: every plaque now runs along the roof length and sits inside the body outline (taxiSedan/Suv/Van/Wagon, parisTaxi, blackCab). 03 menu cab and 05 gameplay cab/SUV plaques stay inside the body. Trade-off accepted: words read sideways nose-up; legibility at 390 relies on the yellow/dark contrast, which works. |
| 3 | policeSupercar word clipped ("OLIC") | **Closed** | 09 crop and 01: whole "POLICE" on the rear deck, inside the body width, legible. (Its tyres are a separate problem, P1-A below.) |
| 4 | Cast shadow + side band merge into a solid slab | **Closed at gameplay scale; P2 residue on sheet** | 04/05/07/08: shadow is now a soft offset, separable from the flank; no trailer-like slab behind cab or SUV, tyre/mirror side no longer eaten. Residue: bus/truck/van on 01/02 still carry a heavy dark-teal/grey side wall that reads more wall than flank — but those models do not appear in Seattle gameplay this round, so this is P2, not a held P1. |
| 5 | Tyres invisible at gameplay scale; tread/hub unproven | **Partial — held as P1-A** | Large sheet now proves tread/sidewall/hub (01, 09) and sedan steer. At 390 (02, 05) wheels are protruding nubs whose corners read on light bodies but merge into the road on the dark SUV/cab in play; tread still not visible at gameplay scale. Fix also overshot on policeSupercar/auto (see P1-A). |
| 6 | Headlight beam/pool absent in gameplay frames | **Closed** | 07 (L17 dusk): clear pale beam trapezoid ahead of the cab; 06 shows the light pool around the drifting cab. Report backs it: night 0.18, beamPlayer 0.40 vs day 0.30. Day frames (04/05) still show no beam, which is correct behaviour, not absence. |
| 7 | Ambient traffic invisible unstaged | **Closed, with regression P1-B** | 04/05 show crossing traffic unstaged; 06 is a sampled unstaged frame with a visible ambient SUV; report: 10 cars, 4 visible in chase frames, 1 visible in each ambient sample, min player distance 41–42 m in chase frames and 60–77 m in samples (was 141–142 m). Visibility is fixed; what the visible cars look like and where they sit is the regression. |

## P0 — none

Police vs player vs ambient vs parked are never confusable as
*identities* in 04–08, HUD/menu are clean (03), and the test gate is
green. Nothing blocks deploy under the capped-loop no-P0 ship gate.

## P1 — remaining / regression

### P1-A. Tyres: still faint in play, overshot on supercar/auto (held from P1-5)

- In 05/08 the patrol SUV's and cab's wheels merge with the dark
  road; four-corner read at 390 is still not there for the two hero
  vehicles, even though 01/09 prove the tread/hub painting exists.
- Overshoot: policeSupercar (09, 01, 02) now wears four huge
  outboard tread blocks that read as tractor/monster-truck wheels on
  a 1.15 m car; autoRickshaw/autoChennai/autoPondicherry wheels
  similarly bulge past the body. At 390 the supercar is mostly tyre.
- Fix: lighten hub/sidewall value (not more outboard push) so hero
  corners separate from asphalt; pull supercar/auto push and
  thickness back toward round-01 proportions while keeping the
  tread contrast.

### P1-B. Ambient traffic now reads as identical mauve blockers in the player's path (regression from P1-7 fix)

- 04/05: the visible ambient cars are near-identical dark
  purple/mauve boxes with pale roofs, whatever their registry model
  (sedan/suv/coupe/crossover in the report) — at gameplay scale they
  are clones, and their pale-roof/dark-body scheme sits uncomfortably
  close to the patrol SUV's read at a glance.
- They sit across the junction directly ahead of the cab with the
  route arrow passing through them (05), at full alpha
  (0.91, min distance 41–42 m) despite the stated 62 m spawn floor —
  they have driven into the player's line. Ambient is render-only
  with no collision, so the player will drive *through* a car that
  looks solid and blocking. That is a fairness/readability trap the
  round-01 invisibility accidentally avoided.
- Fix: vary ambient paint away from police-adjacent mauve/slate
  (muted civil colours, per-model value differences), and fade or
  hold ambient earlier when it is in the player's forward lane /
  junction box, not only inside 38 m. Re-capture 04/05 unstaged.

## P2 — polish / backlog (not re-litigated)

- Bus/truck/van side wall on 01/02 still slab-like (P1-4 residue);
  revisit only if long vehicles enter ambient/parked traffic.
- Sedan-family sameness at 390 (02) unchanged; supercar still
  taxi-yellow (01/02) — player-identity risk in a yellow-cab city.
- cabSedan brake halo (01) still large and pink-red; sedan (01)
  carries a grey beam smudge and red rear glow that read as dirt at
  sheet scale.
- Convertible cockpit and pickup bed still read solid on 01;
  limousine still a black slab. Sheet-only models, unchanged.
- 06: the visible ambient SUV sits inside the garage circle and
  could be misread as a parked/garage car; minor.
- Fixed since round 01, for the record: tokyoTaxi now has its TAXI
  word (01); menu cab plaque no longer overhangs (03).

## Regression check

- Player cab unchanged and instantly readable (03–08); tyre marks
  visible trailing cab and police (04–07); head/tail lights read in
  play (05, 07); HUD, meters, CHASE/FOLLOW pills and route arrow
  stay clear of hero vehicles; parked cars remain kerbside and
  muted. No new overlap or HUD regression.
- Only regressions found are P1-A (tyre overshoot) and P1-B
  (ambient look/placement), both direct side effects of P1 fixes.

## Verdict

**Deploy-able under the no-P0 ship gate; not 9+.** Round 03 (if the
loop continues) needs only P1-A and P1-B plus re-capture of
01/02/04/05/09; everything else from round 01 is closed. If the
coordinator ships as-is, P1-B is the one to consciously accept —
visible traffic the player can drive through will be the first thing
a playtester reports. Ganesh iPhone verdict still owed: headless
frames prove readability state, not feel or fps.
