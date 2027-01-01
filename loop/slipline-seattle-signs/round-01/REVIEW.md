# Review — Seattle signs / signals / junctions, round-01

Fresh reviewer (did not build this round). Judged from the round-01
evidence at real size: contact sheets (large + 390) and five
390x844 gameplay frames (03-07), plus `capture-report.json`.
Builder notes in GOAL.md were treated as claims to check, not facts.

## Score: 7.6 / 10 — no P0, deploy approved (P1s accepted to next loop)

| Area | Score | Why |
|---|---|---|
| Sign registry / contact sheet | 8.5 | Every painter reads instantly at gameplay scale: blade, one-way, do-not-enter, stop, yield, turn-only L/R, parking, bus stop, signal R/A/G. Original, consistent post + shadow, no copied artwork. |
| Junction readability at 390 | 7.2 | Signs are recognisable and the car, exit and HUD stay clear, but nearest-junction blade text is partly obscured in most frames (P1-1) and signal density is busy (P1-3). |
| Ground / cross-sections | 8.0 | 3rd Ave BUS ONLY lanes + diamonds, Alaskan Way median/cycle track/promenade, crosswalks, junction box, direction arrows all read in-frame. BUS ONLY repetition is strong but legible. |
| Placement truth | 7.5 | Counts validate (blade 94, signal 176, doNotEnter 29, oneWay 45, stop 12, turnOnly 5, yield 2, parking 45, busStop 5; 67 junctions); axis phases in frames never show conflicting greens. Some parking/yield signs sit over roofs or blades (P1-2). |
| Perf evidence | 6.5 | Capture: 0 page errors, but fps 25.7 / frame p95 103.6ms includes bake frames, drawMsAvg 12.15. No steady-state post-bake fps and no iPhone number, so perf is unproven, not proven bad (P1-4). |

Gates re-run by reviewer: `npm test` in games/slipline — 10/10 pass,
including the new furniture registry/placement/signal-cycle test
(both axes reach green, never both green, no amber overlap; Toronto
has no Seattle furniture). Capture report: 0 page errors.

## P0 — none

Nothing blocks deploy: no broken rendering, no page errors, tests
pass, player car / exit / HUD are not obscured in any frame, sign
faces are recognisable at 390, signal axes do not conflict, and the
Seattle-gated path leaves other cities unchanged (asserted in test).

## P1 — fix next loop (accepted for this deploy by instruction)

1. **Nearest-junction blade text is obscured — the core feature.**
   03: SPRING ST is covered by the one-way sign. 04: 3RD AVE reads
   "RD AVE" and SPRING ST is clipped at the corner post. 05: MARION
   blade is covered by the yield sign; ALASKAN WAY is clipped.
   07: PIKE ST is overlapped by the turn-only sign. Text is rationed
   to the 2 nearest junctions, so those two must be fully readable:
   separate the pair further along each arm, draw blades above small
   signs, and push one-way/turn-only/yield clear of the blade pair.
2. **Yield oversized, parking signs over roofs.** In 05 the yield
   triangle is much larger than neighbouring signs and sits on the
   blade; parking P signs sit over extruded roof lean / building
   faces in 03, 05 and 06. Cap yield scale to the other small signs
   and add kerb clearance against building lean for parking signs.
3. **Signal density at 390.** 176 heads with thin mast arms and
   sideways cross-approach heads make junctions busy (03, 04, 06);
   some heads read as floating over lanes or building edges (05,
   left). Phase logic is right; ration/fade far heads harder and
   bolden arms, or drop to fewer heads per junction.
4. **Perf unproven.** Headless capture mixes bake frames into fps;
   there is no steady-state post-bake frame time and no iPhone fps.
   Measure steady-state after bake and get Ganesh's iPhone verdict
   before claiming the furniture is free. Headless proves state,
   not feel.

## P2

- STOP lettering touches the octagon edges at gameplay scale
  (contact sheet 02); shrink text ~10% inside the face.
- Far no-text blades read as blank green bars (02, 03 bottom);
  intentional rationing, but a faint street initial or shorter bar
  would look less like a missing texture.
- Signs collide with the SEATTLE watermark at the bottom of frames
  (03, 06, 07); pre-existing watermark, furniture makes it busier.
- Evidence only: contact sheet 02 bottom-right label
  "blade ALASKAN WAY" is clipped at the sheet edge.

## Honest remainders

- Visual only, as scoped: cars/player do not obey signals or signs;
  one-way signs show real direction before L6 enforcement.
- iPhone feel/fps owed post-deploy; this review is headless evidence.
- External Gemini/ChatGPT review not run for this round.
