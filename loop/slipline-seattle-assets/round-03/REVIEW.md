# Slipline Seattle assets — vehicles, round 03 REVIEW

Fresh independent reviewer. Scope: round-02 P1-A and P1-B only, plus
regressions in the round-03 frames. Judged from
`round-03/evidence/01`, `02`, `04`–`06`, `09` and
`capture-report.json` against `GOAL.md`; gate assertions for
`tyreDims` / `ambientBlocker` spot-checked in
`games/slipline/tests/gates.test.mjs`. No code edited by reviewer.

## Score: 8.7 / 10 — verdict: SHIP (no P0, no P1 remaining)

Up from 8.3 (round 02). Both held P1s are closed in the frames, not
just in the report. This is the capped loop's final round (3 of 3);
under the no-P0 ship gate it deploys as loop 1. It is not 9+: the
residue below is real polish debt, and feel/fps on a real iPhone are
still unproven.

Gate: `npm test` in `games/slipline` — **9/9 pass**, exit 0
(re-run by reviewer before the version bump, incl. "vehicle registry
fleet complete, Seattle patrol SUV"). Capture report: 0 page errors,
registry validation ok, 36 models.

## P1 dispositions

| # | Round-02 P1 | Disposition | Evidence |
|---|---|---|---|
| A | Tyres faint in play on hero cars; tractor-block overshoot on policeSupercar/auto | **Closed** | 09: patrol SUV shows four pale-sidewall corners separating from asphalt by value, no extra outboard push; policeSupercar and autoChennai tyres are tucked pills inside the body line, no stacked blocks. 02: supercar/auto/autoChennai/autoPondicherry proportions are back to car-like at gameplay scale, and hero corners read across the fleet. 05: cab and chasing SUV corners are visible against the dark road. Report dims back it: sedan/cab proud 3.4px, patrol SUV 4.1px, supercar/auto proud 1.8px (thick 3.9/3.5px). |
| B | Ambient traffic = identical mauve blockers in the player's path, full alpha, route arrow through them | **Closed** | 04/05: junction traffic is now varied civil paint (khaki van, steel-teal/grey-green cars, clay convertible) — no mauve clones, nothing police-adjacent. The khaki van holds outside the forward corridor (report: fwd 41–43m, lat −21m, `holding: true`) and the route arrow passes clear of every ambient car. 06 unstaged: visible ambient is teal/cream, off the player's line. Report: 10 cars, 10 distinct paints, `solidCorridorViolations: 0`; gate tests cover crossing-in-corridor fade, same-lane fade, junction hold, opposing exempt, far crossing untouched. |

## P0 — none

Player cab, patrol SUV, ambient and parked cars are never confusable
as identities in 04–06; HUD, meters and route arrow stay clear of the
hero vehicles; no ambient car sits solid in the forward corridor in
any frame. Nothing blocks deploy.

## P1 — none remaining

## P2 — polish / backlog (accepted for loop 1, not re-litigated)

- Tyre sidewalls now read slightly whitewall/toy-like on the sheet
  (02, 09) — the value lift that fixed P1-A overshoots a touch on
  light bodies. Corners read, which was the point; tone down only if
  a later loop touches tyres again.
- Ambient cars in 04/05 cluster tightly at the junction and read
  large/blocky next to the cab; they no longer block the route, but
  spacing variety would sell "traffic" over "convoy".
- Ambient is still render-only: fade/hold is dressing, a held car can
  wait at a junction the player is heading for, and there is no
  collision/yielding sim. Accepted design for this loop; the
  drive-through trap from round 02 is closed by the corridor fade.
- Carried P2s unchanged: bus/truck/van side wall slab-like on sheet
  (not in Seattle gameplay), supercar taxi-yellow, sedan-family
  sameness at 390, convertible cockpit / pickup bed / limousine read
  solid on sheet. Sheet-only models; revisit if they enter traffic.

## Regression check

- Player cab unchanged and instantly readable (04–06); patrol SUV
  identity instant in chase (05); tyre marks still trail the cab
  (04/06); head/tail lights read; parked cars kerbside and muted.
- No new HUD overlap, no plaque overhang, no shadow slab regression
  in the gameplay frames. Fleet sheet (02) shows no model broken by
  the single-tyre-pass change.

## Verdict

**Ship loop 1.** Both round-02 P1s closed, no P0, no P1, gate green.
Deploy as s20270101-8. Ganesh iPhone verdict still owed: headless
frames prove readability state, not feel, fps, or ambient density in
real play.
