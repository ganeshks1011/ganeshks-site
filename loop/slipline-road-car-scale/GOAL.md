# Slipline road/car scale — player never hidden under police

## Goal (one defect)
Roads bigger, cars smaller, so the player is never hidden under a police
car when crossing/passing. Ganesh iPhone screenshot (2027-01-01): police
car directly over the player, player invisible except an orange sliver.

## Mode
Capped goal loop: max 3 rounds / 90 min, ship gate = no P0, local verify
every round, deploy once at end by coordinator. Builder does not
deploy/push/commit and does not score own work.

Start: 2027-01-01 13:33 PST (round 1 builder).

## Acceptance criteria
1. Measure current road width px, lane width px, car width/length px at
   390px gameplay (camera scale in code + screenshot), record numbers.
   Target: car width ~55-65% of one lane; two cars side-by-side on a road
   both fully visible with a gap.
2. Widen roads and/or shrink cars (player+police+traffic consistent);
   lane offset so opposing/passing cars pass side-by-side, not
   centre-overlap (existing lane offset 1.4m in drawCar, 07-render.js).
3. Render order: player drawn last/on top always, or outline/ring so the
   player is identifiable even in contact.
4. Buildings/readability/HUD not degraded: wider roads must not eat
   buildings into overlap; cones/EXIT readable; camera adjust only if
   needed.
5. All cities inherit (shared constants); spot-check Seattle + Chennai
   auto + Dubai.

## Evidence (round-01/evidence/)
Deterministic capture script (local static server + headless 390x844):
staged crossing/passing shots (player+police side-by-side, opposite and
same direction), normal gameplay 390, menu 390, measurements file
(px before/after), npm test output.

## Score history
- Round 1: builder, awaiting independent review.

## Backlog
- (empty at round 1 start)

## Score history
- Round 1: 7.5/10, 1 P0, 3 P1 — scale fixed, crossing/contact unproven
- Round 2: 8.6/10, 0 P0, 0 P1 — SHIP s20270101-7
Backlog P2: minor-lane 70.5%/supercar 71.9%, wheel gap ~5.2px, Dubai road dominance/dashes, ring on supercar.
