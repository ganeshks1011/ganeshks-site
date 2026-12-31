# YOINK y20261230-6 — independent review (round-05)

Reviewer did not build this. Judged only from evidence/01–18 (390x844 + desktop),
verify-log.txt and NOTES.md facts. No code read, no code edited.

## Scores /10

| Axis | Score | Why |
|---|---|---|
| Fun (inferred) | 7 | Stretch/snap, PERFECT x2, boing!, golden detour, scene variety (lamp/wrap/air/jelly) all read as playful in stills. Combo ceiling looks low (skilled auto bestCombo 3), so the reward loop may feel flat vs the fake combo-12 of v5. |
| Challenge / difficulty calibration | 6 | Integrity is genuinely fixed (see below), but the pendulum may have swung too far: no demonstrated 3-star run exists in evidence. |
| Readability / teaching | 6 | One-line banners are excellent. The hidden rules (perfect, clean, combo, golden cost, Harder) are taught nowhere on screen. |
| Visual quality | 7 | Cohesive, cute, Miso grounded on the end card, awning stripe gone behind buttons. Dead bottom strip and busy double bunting lines remain. |
| Simplicity | 7 | One verb, one banner, big targets. Underneath: four untaught scoring rules. |
| Mobile fit | 7 | Everything legible at 390px, buttons large, no clipped text anywhere in 01–18. ~13% of the height is empty gradient. |

**Overall: 6.8/10. Deploy: NO** — not as final. No P0, but four P1s are cheap
fixes and two of them (Legend attainability, next-target honesty) go to the
exact complaint Ganesh made about v5, inverted. As a Ganesh-only playtest
build it is fine; do not call it done.

## What evidence actually proves (credit where due)

- Integrity: verify-log 28/28 PASS — weak tap no count/no eat, drag-to-mouth
  blocked then counted on release (16 shows donut held at mouth, HUD still 0),
  flop counted + combo reset, clean+dirty=12, yoinks >= 15. The v5 exploit
  (7 yoinks, combo 12, free Legend) is dead on this evidence.
- Calibration direction: skilled auto = 19 yoinks / 7 perfect / 10 clean =
  2 stars; mediocre sim 0/4000 Legend, 59% 2-star. Legend is no longer default.
- End card (14): 2 gold + 1 grey star, title, stats, next target, local best,
  Play again / Harder? — coherent, nothing clipped, Miso on the dock, no
  awning stripe behind the buttons. Claimed visual fixes are visible.
- Golden (04/12): +300 tag + "Golden donut = +300 bonus" sub-pill, optional in
  auto, eaten state (18) removes the sub-pill. Jelly bounce fires (17, "boing!").
- Sweets at 1.32x are big and readable; HUD hand=yoinks / star=score /
  sweet=n/12 is consistent across all 18 shots.

## P0 (blocks deploy)

None. Nothing clipped, overlapping-to-unreadable, or broken in evidence.

## P1 (fix before deploy)

1. **Legend attainability is unproven — possibly near-impossible.**
   3 stars needs <=17 yoinks (minimum possible is 15, so 2 spare) AND
   >=6 perfect AND >=8 clean AND <=2 dirty. The skilled scripted auto got
   19, a second run 18 — the bot itself never reaches Legend. The only 3-star
   evidence is synthetic award-table rows, not a played run. Ganesh went from
   "Legend free" to possibly "Legend unreachable"; both kill the chase.
   Fix: script an optimal/near-optimal run and show it earning 3 stars in the
   log, or loosen to <=18 yoinks. Do not ship a target nobody has hit.
2. **End-card next target is incomplete, so it overpromises.**
   "Next: 3 stars at 17 yoinks or fewer" (14) omits the perfect/clean/dirty
   gates. A 17-yoink run with 2 perfects earns 2 stars after the card implied
   otherwise — that reads as a bug to the player.
   Fix: name the binding constraint for THIS run, e.g. "Next: 3 stars — 17
   yoinks or fewer, 6+ perfect, 8+ clean" or dynamically the one gate missed.
3. **Harder Act 2 is invisible once started.**
   15 is pixel-identical in feel to 01: no Harder badge, no banner change,
   nothing stating what got harder (band x0.7, jitter, +10px shift, smaller
   jelly). The player cannot tell which mode they are in, and "Harder?" on
   the end card never says what it changes.
   Fix: persistent small "HARDER" pill in HUD + one sub-pill on first Harder
   start ("Tighter perfect zone. Sweets move!"). Same for replay jitter:
   nothing tells a returning player the layout moved on purpose.
4. **Jelly pad does not read as jelly, and its banner teaches the wrong goal.**
   In 03/09/11 the pad is a low pink dome half-hidden behind Miso/barrel; it
   reads as a hill/blob, not a bounce pad. "Bounce the gummy on jelly!"
   sounds mandatory, but per NOTES it is a rescue/+50 assist — a clean direct
   yoink presumably also works, so the banner misdirects.
   Fix: make the pad unmistakable (taller translucent dome, wobble idle,
   up-arrow/boing glyph, outline) and reword to the real goal, e.g.
   "Yoink the gummy — jelly bounces it back!" Only keep the imperative if
   bouncing is actually required to eat it.
5. **Golden donut's cost is hidden, and it is not golden.**
   In 04/12 the "golden" donut has pink frosting; only the ring/tag are gold.
   Worse: eating it costs a counted yoink against the <=17 Legend gate, so
   the optimal Legend run must SKIP the shiny bonus — a perverse tradeoff
   stated nowhere ("+300 bonus" only, not even "optional").
   Fix: gold frosting/sparkle on the sweet itself; sub-pill "Optional!
   Golden donut = +300 (costs a yoink)" — or exempt golden from the yoink
   count so bonus and Legend stop fighting. Pick one; silence is the bug.

## P2 (exact fixes)

- **Dead bottom not fixed.** Every mobile shot still ends in ~110px (13% of
  844) of empty blue gradient below the bushes. Extend water/bushes to the
  bottom edge or shift the whole scene down ~60px and grow the dock band.
- **Score shown three times on the end card** (HUD 5285, "Score 5285",
  "New best! 5285"). Drop the HUD pill on win or make best read
  "New best!" alone. Also two competing titles: "Full and happy!" (big) vs
  "Yoink Pro!" (small orange under stats) — make the rank the headline or
  merge ("Yoink Pro! Full and happy."). "combo 3" should say "best combo 3".
- **Perfect/clean/combo rules are never taught.** No shot explains what makes
  a release perfect (is there a visible band/gauge while dragging? 10 shows
  a golden arm, nothing else), what breaks clean, or why combo resets.
  Add a one-time sub-pill on first perfect ("Perfect + clean = combo!") and
  on first dirty catch. Without this, end-card perfect/clean stats are noise.
- **HUD star means score, end-card stars mean rating.** "★ 5285" vs 2-star
  rating invites confusion. Use a coin/point glyph for score.
- **HUD sweet icon at 1/12 is an unreadable pink dot** (01/08/15); cupcake/
  gummy/cake icons read fine. Use the donut glyph.
- **Cake target ring is oversized** (05): ring overlaps dock and barrels,
  cherry + hand badge float at ring top. Cap ring radius; the small hand
  badge on every target ring duplicates Miso's hand and adds noise — remove
  or make it the snap indicator only while dragging.
- **Air-intro target is confusing** (06): banner "Grab the lamp, then let
  go!" but the ringed target is a hand icon on the awning; the lamp head is
  not identifiable, lollipop hangs below unexplained in-frame.
- **Wrap cupcake half-hidden behind crate** (07) — target sweet should never
  be occluded; shift crate or cupcake ~20px.
- **"so close!" low contrast** (12): dark text on mid-tone building, clipped
  by the post. White text with dark outline like "boing!" (17), offset left.
- **Golden eaten has no visible reward** (18): score jumped to 328 but no
  +300 popup in frame. Add floating "+300" at Miso. Awning stripe also
  pokes through the ice-cream ring like a flag (18) — draw awning behind
  ring or shorten it.
- **Drag-to-mouth held state gives no feedback** (16): hint still says drag
  hand to donut while donut is at the mouth uneaten. Swap hint to "Let go!"
  when held within eat radius.
- **PERFECT banner ghosting** (13): faded "Yoink the donut!" banner overlaps
  cloud/PERFECT stack. Hide banner fully during reward text. Miso also
  appears airborne above the dock in 13 — if that is a celebration hop, it
  contradicts the grounded fix; check the frame.
- **Desktop is a bare letterbox** (09): capped column, huge empty gradient
  sides/bottom, no side context. Acceptable for greybox; add backdrop art
  or title/best panel before calling desktop done.
- **Bunting + laundry double lines** cross behind every banner (all shots);
  busy at exactly banner height. Drop one line or fade the rear line.

## Evidence does NOT prove

- Real iPhone feel: snap radius 50, perfect band 0.12–0.24 (x0.7 Harder),
  jelly timing, drag thresholds (38px/18px). All headless/scripted.
- Harder full playthrough: only start state (15) + click verified. Whether
  Harder is beatable/fun across 12 sweets is unknown.
- A human (or bot) 3-star run. See P1-1.
- 1-star and 3-star end cards, non-new-best card, combo-reset and miss/flop
  on-screen feedback (only "so close!" seen), Harder->Normal toggle-back.
- That jelly is optional vs required in real play, and that players notice
  the pad at all (P1-4).
- Audio, safe-area insets, reduced motion: no evidence either way.

## Verdict restated

Integrity and calibration direction: fixed, proven. Reward honesty
(Legend reachable + target stated fully), Harder/jelly/golden signposting:
not yet. Fix P1-1..5, recapture 03/04/14/15, then deploy for Ganesh's
iPhone verdict. Overall 6.8/10, deploy NO as final.
