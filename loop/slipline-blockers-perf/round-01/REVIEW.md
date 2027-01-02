# Slipline lane 1 independent review

Evidence only: `slipline-blockers-perf/round-01`, `slipline-traffic-bump`,
`slipline-overlap`, `slipline-busted-slip`, `slipline-homepage`, and
`slipline-poster/round-04` BUILDER reports, capture JSON/logs, and
screenshots. No code was edited or run by this reviewer. Note:
overlap, busted-slip, and poster round-04 have no BUILDER.md of their
own; they are covered inside the traffic-bump and homepage BUILDERs.

## Verdict

**Overall 7.4/10. Do not ship as "blockers cleared": 3 P0s.**
Perf work is real and well measured, poster and busted slip are close,
homepage works. But the bake slice gate still fails in every measured
city, the traffic evidence contradicts its own clean/non-chase claims
on screen, and the overlap frames show three police merged into one
caterpillar, which is the exact defect that lane claimed to fix.

| Area | Score | P0 | P1 | P2 |
|---|---|---|---|---|
| Blockers-perf | 7.4 | 1 | 2 | 1 |
| Traffic bump / shunt / threading | 6.8 | 1 | 3 | 1 |
| Overlap | 5.8 | 1 | 2 | 1 |
| Busted slip | 8.3 | 0 | 1 | 3 |
| Homepage / city / levels / install | 7.2 | 0 | 4 | 2 |
| Poster round-04 | 8.2 | 0 | 2 | 2 |

## 1. Blockers-perf: 7.4/10

What holds up: diagnosis is specific and the op census backs it.
Frame ops Seattle 39,933 -> 30,799 (-23%), Tokyo 28,992 -> 13,773
(-52%), Paris 29,879 -> 14,575 (-51%). Vector fallbacks per 150
frames collapse (Seattle 819 -> 46, Tokyo 2,957 -> 255, Paris
2,958 -> 852). Draw p50 improves in all three cities. Census stays
under the 64MB budget (58.1 / 47.7 / 48.3MB). Before/after Seattle
and Paris gameplay screenshots are visually intact: HUD, EXIT,
labels, cone, cars all present, no missing layer. The flat beige
slab at top-right in Paris gameplay exists identically in the
before shot, so it is inherited, not a perf regression.

- **P0: the blocker is not cleared.** Slice gate FAILS in all three
  cities after the fix (detail max slice median 69-73ms, backdrop
  60-85ms vs a 50ms gate), draw p95 is still 68-74ms in this VM,
  and there is no iPhone fps evidence at all. Builder says this
  plainly ("do not claim perf-complete"), which is honest, but it
  means this round is an improvement, not a clearance. Exact fix:
  a real-device trace (fps + longest frame during a turn, Seattle
  and Paris L3) before anyone calls perf done; if slices still
  exceed 50ms on device, split the building-stage step further.
- **P1: Paris still redraws vector buildings every frame.**
  852 fallbacks/150f is 5.7/frame. Tokyo at 1.7/frame is also not
  zero. Target under 1/frame in every city; the builder's own next
  lever (lower composite res for very large buildings) should be
  taken now for Paris, not left as "if device shows it", because
  the census headroom (48.3 of 64MB) already proves room exists.
- **P1: Seattle is now the worst frame and got a slower bake.**
  30,799 ops/frame is 2.2x Tokyo, and median bakeWait went
  9,808 -> 11,335ms. "VM noise" may be true (spread 7.5-13.8s),
  but a 9.8-11.3s bake wait is itself a player-facing cost nobody
  is scoring. Report time-to-first-playable-frame on device.
- **P2:** district frame ops unchanged (Seattle 32.7k) while the
  district/zoom shot is the first thing a player sees; the intro
  zoom deserves the same op budget as gameplay.

## 2. Traffic bump / shunt / threading: 6.8/10

What holds up: rules are coherent (chase-only tax, non-chase yield
only, angle-based shunt, threading with anti-chain grace) and
`capture.json` numbers match the BUILDER exactly: bump speed
37 -> 16, meter 0.25 -> 0.30; clean pass contact false, speed and
meter unchanged; shunt rear-quarter police 30 -> 13.5, player 37.
Shunt screenshot is clean: toast "Shunted them!", bodies separated,
taxi fully visible.

- **P0: two of four screenshots contradict their labels.** Both
  `clean-pass-390.png` and `nonchase-yield-390.png` display the
  toast "Traffic bump!" A clean pass that announces a bump and a
  no-tax yield that announces a bump are either a real toast bug
  or stale capture state from the previous staged scenario. Either
  way the evidence does not prove the claim. Exact fix: fresh page
  (or explicit toast clear) per scenario, recapture, and assert in
  capture.json that no toast is visible in clean/yield frames.
- **P1: contact reads as interpenetration, not a bump.** In
  chase-bump and nonchase-yield the taxi and traffic car overlap by
  roughly half a body width, merged into one blob. Contact should
  touch and separate; apply the same deterministic render
  separation used for police to traffic, with a visible gap at the
  contact frame.
- **P1: threading, anti-chain, head-on, side, and tail cases have
  no visual evidence.** Only a builder sentence about tests, with
  no test log in evidence. Threading is a scored reward (150 x
  chain, THRD slip row); it needs at least one screenshot showing
  the payout and one showing no pay inside grace.
- **P1:** chase-bump and clean-pass backgrounds are flat grey slab
  buildings (unbaked look) while nonchase/shunt show detailed
  roofs. Same street, two art states in one evidence set; if that
  is bake-in-progress, players will see it too.
- **P2:** shunt frame eye icon is half-hidden behind the police
  car; the seen indicator should draw above car bodies.

## 3. Overlap: 5.8/10

What holds up: across frame-00/04/08 the taxi stays fully visible
on top, police stay on one side (no sign-flip teleport), and
capture.json shows draw order [0,1,2,3] with one-sign shifts
through the whole lateral sweep. Flicker is fixed.

- **P0: police-police overlap is not fixed.** In every frame the
  three police cars are stacked longitudinally into a single
  caterpillar: only the bottom car is fully readable, the upper
  two are mostly swallowed. The BUILDER claims "police vs police
  11.5m, capped, so bodies do not interpenetrate"; the cap is
  clearly overriding the separation in the exact staged case.
  Player cannot count pursuers, which is gameplay information.
  Exact fix: longitudinal separation floor of one car length plus
  a visible gap (about 12-14m at this scale) that the cap cannot
  undercut; recapture the sweep and show three distinct police
  bodies in every frame.
- **P1: stacked sight cones form an opaque yellow blob** covering
  the road, the P sign, and half the STOP sign. Cap combined cone
  alpha (or draw one cone per cluster) so road furniture survives
  a three-car stack.
- **P1:** stale "Shunted them!" toast in all nine frames; same
  capture-contamination problem as traffic-bump.
- **P2:** no BUILDER.md in `slipline-overlap/`; the lane's claim
  lives inside another lane's report, which is how the P0 above
  went unnoticed.

## 4. Busted slip: 8.3/10

What holds up: the actual goal is met. At 390x734 (Safari toolbar
height) the full slip, install prompt, and Retry/Share/Home are
all visible with no scrolling; button row is large and clear.
Paris citation dressing (Police Nationale, euro amounts, route
evidence, barcode) is characterful and readable at 390px.

- **P1: stamps destroy the text under them.** The red BUSTED stamp
  covers "catch meter filled" in the explanation line, and the
  blue REFUSED stamp lands exactly on "Payable via amendes portal
  (in game: tap Retry)", making both lines garbled. Move both
  stamps into blank margin (right of TOTAL DUE, below the
  signature lines) or drop stamp opacity to about 0.75 with the
  text drawn above.
- **P2:** perforation dots cut through "POLICE NATIONALE" at the
  top; shift the dot row above the header text.
- **P2:** "Paris taxi sedan · SL-133…" and "Circulation ·
  Brig. C. Mo…" truncate with ellipses; wrap to two lines or
  shorten the strings so nothing ends in "…".
- **P2:** route-evidence map is mostly empty black with a tiny
  EXIT; zoom the route to fill the strip or drop the strip height
  by a third.

## 5. Homepage / city / levels / install: 7.2/10

What holds up: one-line goal, three teaching chips, dynamic Start
("Start Paris L1"), daily chip, Map row, and install button all
fit one 390x844 screen with Start fully visible. City sheet is
clean and readable: 14 rows, Last played / Nearest tags, progress
bars, L1/L17 states match capture.json. Install steps are plain
and correct. No zero-state clutter.

- **P1: hero card mislabels the city.** The card says "Paris taxi
  sedan" with a small Paris car icon, but the hero image is the
  Seattle-style yellow TAXI and generic POLICE crop (with a
  clipped "LE" at the left edge), not Paris livery. Either render
  the selected city's actual cars in the hero or label the image
  as the chase it is. A player picking Paris should not be shown
  a yellow cab.
- **P1: dead gap.** Roughly 15% of the viewport (about 125px at
  844 height) of flat slab background sits between the hero card
  and the Map row. It reads as unfinished. Close the gap or fill
  it with the cleared/100 progress the BUILDER claims the Map row
  shows; the screenshot's Map row shows only "Paris · L1", no
  cleared count.
- **P1: locked levels have no numbers.** The level grid is 99
  identical locks; a player cannot tell level 37 from level 73,
  and BOSS is the only marker. Show the number dimmed under a
  small lock. The grid screenshot also shows no close/back control
  and cuts off around level 75 with no scroll cue.
- **P1:** install sheet is about 75% empty black. Make it a
  bottom sheet sized to content and show the app icon the player
  is about to add.
- **P2:** chips wrap 2 + 1 ("Garage hides" alone on row two) and
  the "Music: med" pill crowds the title; one row of three
  shorter chips, music control into the ? sheet.
- **P2:** progression L21-L100 and daily/share-seed behaviour are
  builder claims with no evidence in this lane (no high-level
  screenshot, no shared-URL boot capture); balance at L100 is
  admitted unproven. Needs one L50+ and one L100 playtest capture
  before "100 levels per city" is marketed.

## 6. Poster round-04: 8.2/10

What holds up: against the GOAL criteria, title is the largest
element and legible at 231px on the contact sheet; one promise
only; actual gameplay render, dark graded; taxi and police large,
close, in tension on a diagonal; static is exactly 1200x630
(146KB), animated GIF 480x252 and WebP 640x336, 16 frames each;
gold SLIP / white LINE now matches the homepage. Better than
round-03's 7.9: tighter crop, stronger headlight pool, deeper
shadows. No P0.

- **P1: Seattle is still a text label, not a place.** "SEATTLE"
  in gold letters plus a generic waterfront strip at the top edge
  is the whole identity; no landmark reads at any size. Round-03
  had the bay and pier finger top-right; this crop traded place
  for car scale. If Ganesh wants Seattle to sell it, the Great
  Wheel or pier must be recognisable at 360px, even at some car
  scale cost.
- **P1: EXIT is a small detached dot.** The green ring sits far
  right in a dark cul-de-sac, off the chase diagonal, and at
  231px it is a green speck with illegible label. The promise is
  "reach EXIT unseen"; EXIT should sit ahead of the taxi's nose
  at roughly 1.5x current ring diameter so the eye path is
  police -> taxi -> EXIT.
- **P2:** cropped artifacts at the top edge (striped building
  slab) and right edge (dotted facade) look like capture
  leftovers; clean the crop or darken those edges into the grade.
- **P2:** subtitle dies below 300px (expected, acceptable) and
  the animated blue phase is barely blue next to the red phase on
  the contact sheet; balance siren wash so both phases read.

## Ship gate

No P0 is the gate; this lane has three, in perf (slice/device),
traffic evidence (toast contradiction), and overlap (police
stacking). Busted slip, homepage, and poster are shippable after
their P1s or with P1s explicitly accepted. Recapture traffic and
overlap with fresh-page state, fix police longitudinal separation,
and get one real-iPhone perf trace; then re-review those three
areas only.
