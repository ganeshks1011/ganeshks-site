# Slipline Seattle assets — vehicles (builder loop 1)

Goal: complete the original procedural vehicle fleet in the preserved
uncommitted `MODEL_REGISTRY` (games/slipline/src/07-render.js) so every
registry model draws as a readable top-view 2.5D vehicle at gameplay
scale, Seattle police is a patrol SUV, and parked/ambient traffic uses
the same registry — without gameplay changes. Style reference only;
no copied Vecteezy/Shutterstock or other licensed artwork, no agency
badges/logos.

Mode: capped goal loop (max 3 rounds / 90 min, ship gate no P0).
This file is round 01 builder evidence; an independent reviewer scores
it. No deploy in this round (coordinator reviews/deploys). Nothing
staged by the builder; other lanes are dirty in this repo.

Source: games/slipline/ASSETS-SEATTLE.md section 10 (Vehicles) and
section 17 build order item 1.

## Acceptance criteria

1. Registry fleet complete and validated: sedan, coupe, convertible,
   hatch, wagon, crossover, SUV, pickup, van, bus, truck, ambulance,
   fire truck, limousine, taxi sedan/SUV/wagon/van, black cab,
   supercar, auto-rickshaw, police sedan/hatch/SUV/van/supercar, and
   the city variants (Seattle cab, Toronto, Mumbai kaali-peeli,
   Bengaluru white cab, Paris, Sydney, Vegas, Tokyo wagon, Chennai
   auto, Pondicherry auto). Unknown model/detail = validation error.
2. `drawTyre` defined (was called with no function in the stopped
   lane): tyre tread grooves, sidewall, hub on the outer half, front
   steer visual; used by every wheel pass.
3. Registry fields consumed, not decorative: cab/ws/rg glasshouse and
   roof, head (wedge/round/bar/single), shut shutlines, detail
   painters (convertible cockpit, pickup bed, van/bus/truck box,
   ambulance, fire ladder, limo, taxi sign/checker, police), axles,
   heightM (2.5D lean caps + shadow cast proportional to real height).
4. Every model: headlights + beam/pool (building-shadow-cut), tail
   lights + brake brightening/glow, indicators front+rear, mirrors
   scaled to body width with glass face, 2.5D side band + silhouette
   contact AO + world-SE cast shadow.
5. Tyre marks from the rear axle patches (model track/width): player
   drift + hard brake, police drift; fading, capped.
6. Seattle police = patrol SUV (theme shape suv + model policeSuv,
   footprint larger than sedan); Seattle player stays the yellow cab.
7. Parked cars re-baked from registry proportions/models (muted,
   no beam/sign/light bar, clear of the driving lane); ambient moving
   traffic (render-only, no sim/collision/fairness effect) uses
   registry models, fades/respawns away from the player, never
   yellow-taxi or police liveries.
8. Evidence: large contact sheet of the full fleet + 390px gameplay
   screenshots in round-01/evidence/, captured headless locally.
9. Gates: `npm test` in games/slipline passes; no page errors in
   capture. Headless proves state, not feel — Ganesh iPhone verdict
   still owed after coordinator deploy.

## Checkpoints

- [x] Read ASSETS-SEATTLE.md section 10 + goal-loop skill (capped).
- [x] Preserve uncommitted MODEL_REGISTRY; confirm drawTyre undefined.
- [x] Registry completion + validation + heightM.
- [x] drawTyre/tread/steer; cabin/ws/rg; mirrors; shutlines; head/tail.
- [x] Generic detail painters for the full fleet.
- [x] Seattle patrol SUV theme; player cab unchanged.
- [x] Parked registry re-bake; ambient registry traffic (render-only).
- [x] Tyre marks player+police from rear patches.
- [x] Contact sheet (large) + 390 gameplay evidence; npm test.

## Score history

| Round | Score | P0 | P1 | Summary | Elapsed | Commit |
|---|---|---|---|---|---|---|
| 01 | pending reviewer | - | - | builder round, no deploy, npm test 9/9, capture 0 page errors | ~25 min | none (unstaged) |
| 01 | 7.4 | 0 | 7 | reviewer: SUV glasshouse, plaques, supercar clip, shadow slab, tyres, beam, ambient | - | none (unstaged) |
| 02 | pending reviewer | - | - | builder P1 fixes, evidence round-02, npm test 9/9, capture 0 page errors, no deploy | - | none (unstaged) |
| 02 | 8.3 | 0 | 2 | reviewer: P1-A tyres faint/overshot, P1-B ambient mauve blockers | - | none (unstaged) |
| 03 | pending reviewer | - | - | builder P1-A/P1-B fixes, evidence round-03, npm test 9/9, capture 0 page errors, no deploy | - | none (unstaged) |
| 03 | 8.7 | 0 | 0 | reviewer: P1-A and P1-B closed, ship loop 1 as s20270101-8 | - | this commit |

## Backlog (out of scope this loop)

- Motorcycle/scooter/bicycle, trolleybus/articulated, ladder tiller,
  garbage/step/box service variants (ASSETS-SEATTLE P1-P3).
- Moving traffic behaviour (signals, yielding, collision) — ambient
  here is render-only dressing that keeps clear of the player.
- Bus/truck in ambient moving traffic (length vs junction swing);
  they are registry/contact-sheet complete only this round.
- Speedometer mph, share image, PWA icons (other asset classes).

## Builder round 01 notes (honest remainders)

- Ambient traffic is render-only dressing: it fades/respawns inside
  54 m of the player (42 m of police), so unstaged frames rarely show
  it close; evidence 06 is a labelled staged placement 68 m ahead,
  unstaged state is in capture-report.json (6 cars, min dist 142 m).
- Bus/truck/fire/ambulance/limo/convertible are registry-complete
  and contact-sheet verified; only sedan-class models cruise ambient
  and park, so the long vehicles are not seen in Seattle gameplay yet.
- Parked cars are half hero scale (background life, lane-clear), not
  full hero scale: full scale would overlap lane and kerb. Proportions
  and models are the registry's.
- POLICE roof word is counter-rotated to screen-up; nose-up it spans
  the narrow roof on a pale backing (sheet), in gameplay it reads
  along the body. Reviewer to judge.
- Headless only: beam/brake/indicator/steer shown on sheet (sedan
  steer+indicator, cabSedan brake) and chase frame; feel, fps on
  iPhone, and ambient density in real play are Ganesh's verdict.


## Builder round 02 notes (P1 fixes, local only)

- P1-1 patrol SUV: cab [-.43,.76,.88], ws .13, rg .09, bodyH/cabH
  4.2, slate roof (#c3d2e6 Seattle / #cbd8ea registry), roof rails +
  crossbars + stepped rear glass on tall models, narrower roof panel
  (wider side glass), light-bar glow radius/alpha cut, lean scales
  with heightM (body cap 12.5px, cabin cap by height).
- P1-2/P1-3 plaques: word along roof length, `roofPlaqueDims` caps
  plaque to 86% roof panel width + roof run (supercar rear deck);
  gate asserts caps for 17 police/taxi models at gameplay scale.
  Tokyo taxi gains its TAXI word.
- P1-4 shadow/side: cast alpha .11 / contact .22, offset cap 10px,
  side shade .18-.38, footprint edge, side window band/pillars/sill,
  ambient paints lightened.
- P1-5 tyres: outboard push + 1.18x thickness, sidewall/tread/hub
  contrast up; supercar/auto push less (opposing pass gap).
- P1-6 beam: `beamAlpha(night,...)` player .30 day / .40 at night
  .18, longer/wider trapezoid, stronger pool; L17 dusk evidence.
- P1-7 ambient: 10 cars, visible-band spawn ring ahead (never
  <62m player / <52m police), fade 38/32/56m same-lane; unstaged
  sampled evidence, min distances + visible counts in report.
- Honest remainders: side band is still a stylised flank, not a
  modelled door; plaque words are vertical along the roof in the
  nose-up view (fit + legibility over screen-upright); ambient is
  still render-only (no collision/yielding) by design. iPhone
  feel/fps owed after coordinator deploy.

## Builder round 03 notes (P1-A/P1-B, local only)

- P1-A tyres: single pass per model via `tyreDims` (ground /
  satellite / top / shadow rects share it). Auto/supercar drew both
  ground + top passes (stacked offset pills = tractor blocks); now
  top pass only, proud 1.8px, thick 3.9px supercar / 3.5px auto at
  gameplay sc. Hero corners by value not push: carcass #20262f,
  pale sidewall ring + brighter hub + bright outer edge, finer
  tread; sedan/cab proud 3.4px, patrol SUV 4.1px, gate-asserted.
- P1-B ambient paint: 12 muted civil paints (brick/sage/teal/
  khaki/cream/maroon/orange/forest/grey-green/brown/steel-teal/
  clay) with per-paint roof/cabin, no mauve/police slate/navy/taxi
  yellow (gate RGB-distance + value spread); deck-stride assignment
  gives 10 distinct paints in the 10-car fleet.
- P1-B blocker: pure `ambientBlocker` — in forward corridor
  (|lat| <= 14m) fade (same-dir 82m, crossing 74m, fast), spawn
  rejects corridor, crossing traffic outside timed to enter HOLDS
  with brake lights beside the route, opposing exempt; police get
  the same corridor fade. Evidence: van holding fwd 41m lat -21m
  in 04/05, sampled solid-corridor violations 0.
- Honest remainders: ambient still render-only (fade/hold is
  dressing, no collision/yielding sim); a held car can wait while
  the player heads at its junction; headless only, iPhone
  feel/fps owed after coordinator deploy.
