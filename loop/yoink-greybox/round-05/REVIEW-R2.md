# YOINK y20261230-7 — fresh re-review (round-05, R2)

Reviewer did not build this. Judged only from evidence/01–20 (390x844 +
desktop 09), verify-log.txt/.json and NOTES.md. No code read, no code edited.
Prior review (REVIEW.md, y20261230-6): 6.8/10, deploy NO, 5 P1s.

## Scores /10

| Axis | Score | Why |
|---|---|---|
| Fun (inferred) | 7.5 | Stretch/snap with gold arm (10), PERFECT x2 (13), PERFECT COMBO x3 (11), boing! (17), GOLDEN! +300 (18), scene variety lamp/wrap/air/jelly/golden. Skilled bestCombo 7 fixes the flat combo ceiling. Still inferred from stills + bot logs, not hands. |
| Challenge / calibration | 7.5 | Legend is now demonstrated attainable by played runs and rare in the mediocre sim (below). Human rate still unknown; both bots are perfect-band releasers, so bot Legend proves reachability, not human difficulty. |
| Readability / teaching | 7 | Banners, HARDER pill, jelly/golden signposting and full-gate next target all read at 390px. Perfect/clean/combo rules themselves are still never taught (P2). |
| Visual quality | 7.5 | Cohesive and cute; jelly dome and golden donut now pop; end card clean. Dead sky moved to the top, double bunting, bare desktop letterbox remain. |
| Simplicity | 7 | One verb, one banner, big targets. Underneath: perfect/clean/combo/star gates the player must infer. |
| Mobile fit | 7.5 | Nothing clipped or overlapping-to-unreadable in 01–20; buttons large; dead bottom strip gone. ~146px of empty sky above the HUD (view offsetY in verify-log.json) is the new waste. |

**Overall: 7.4/10. Deploy: YES — for Ganesh's iPhone playtest.**
No P0, no P1 remaining. That is a playtest yes, not a "done" claim: feel
(snap radius, band width, jelly timing) is exactly what only his thumb can
judge, and the P2 list below is real polish debt.

## Prior P1 disposition (all 5 verified fixed in evidence)

1. **Legend attainability — FIXED.** Gate is now ≤18 yoinks / ≥6 perfect /
   ≥8 clean, hidden dirty≤2 (secretly clean≥10) dropped. Played proof, not
   synthetic rows: skilled auto 16/7/10 = 3★ (20, verify-log), normal auto
   18/9/10 = 3★ (14). Mediocre sim 33/4000 = 0.83% Legend, avg 20.0/3.7/6.5,
   1★ 1646 / 2★ 2321. Reachable by a tight run, not default, not free.
   Caveat: normal auto also Legends, at the 18 boundary — if Ganesh Legends
   on run 1–2, tighten perfect to ≥7 before calling calibration done.
2. **Next-target overpromise — FIXED (log-proven, not screenshot-proven).**
   verify-log examples state every gate: "Next: 3★ — ≤18 yoinks, 6 perfect,
   8 clean" and "Next: 2★ — ≤20 yoinks, 3 perfect or 6 clean";
   nextTargetFullGates PASS. No 1★/2★ end-card screenshot exists in 01–20
   (both cards shown are Legend, "Next: Harder"), so the font-shrink fit of
   that long line on the 300px card is asserted, not seen. P2 evidence gap.
3. **Harder invisible — FIXED.** Orange HARDER pill in HUD + sub-pill
   "Tighter perfect band! Sweets move!" in 08 and 15; replay sub-pill
   "New spots!" in 19. harderBadgeAndBanner + replayNewSpotsNote PASS.
   Only start states are shot; mid-run badge persistence is asserted.
4. **Jelly unreadable / wrong goal — FIXED.** 03/09/11/17: tall pink dome
   with white outline, gloss, bubbles, up-chevrons, no longer hidden behind
   barrel/Miso; banner "Try bouncing the gummy! +50" reads optional/assist;
   17 shows the bounce firing ("boing!"). Residual: dome is near-opaque and
   the chevrons sit half behind Miso's arm — reads as jelly anyway. P2.
5. **Golden hidden cost / not golden — FIXED.** 04/12: unmistakably gold
   sweet with glow, sparkles, +300 tag, sub-pill "Golden donut! Optional
   +300". 18: "GOLDEN! +300" plus small +300 at Miso, HUD yoinks still 0 —
   golden yoink excluded from the star count (goldenBonusFreeYoink PASS),
   so bonus and Legend no longer fight. Residual: it reads as a gold coin/
   medal more than a donut (hole filled with swirl). P2.

Cheap P2 claims also verified: dead bottom gone (all shots), end card score
once + one rank headline + "best combo N" + "New best!" without the number
(14/20), coin score icon in HUD (all shots), "so close!" white with dark
outline and readable (12), drag-to-mouth banner swaps to "Let go!" (16).

Verify: PASS, 0 console errors. Note the count: verify-log.txt/.json list
**35** named assertions, all true — NOTES.md and the builder claim say
37/37. Two checks are unnamed or the count is inflated; fix the number.

## P0 (blocks deploy)

None.

## P1 (fix before deploy)

None remaining.

## P2 (exact fixes, post-playtest unless Ganesh hits them)

- **Perfect/clean/combo still untaught.** Nothing says gold arm = perfect
  zone (10 vs pink arm 12), what breaks clean, or why combo resets; end-card
  stats and the new next-target gates name numbers the player cannot yet
  act on. One-time sub-pills: first gold arm "Gold arm = PERFECT zone!",
  first dirty catch "Scraped it — combo lost".
- **No 1★/2★ end-card screenshot.** Recapture one 2★ card to prove the
  full-gate next-target line fits legibly after font shrink; same for a
  non-new-best card and Harder→Normal toggle-back.
- **Dead sky at top.** Letterbox bias moved the waste: ~146px empty gradient
  above the HUD on every mobile shot. Shift scene up ~60–80px or grow
  buildings/banner zone into it. Bottom strip itself is fixed.
- **Verify count honesty.** 35 named assertions in the log vs "37/37"
  claimed. Name the other two or correct NOTES.md.
- **Air intro (06):** banner "Grab the lamp, then let go!" but the ringed
  target is a hand badge on the awning; the lamp itself is a thin post and
  the lollipop hangs bright and unexplained. Ring/draw the lamp head.
- **Wrap cupcake (07)** still half-occluded by crate/building edge and
  dimmed; target sweet should never be occluded. Shift ~20px left.
- **Cake ring (05)** oversized, overlaps dock/barrels; hand badge on every
  target ring duplicates Miso's hand. Cap ring radius; drop the badge or
  make it the snap indicator while dragging only.
- **HUD sweet icon is a pink dot** at 1/12 and 2/12 (01/08/13/15/19);
  cupcake/gummy/cake icons read fine. Use the donut glyph.
- **Golden donut reads as a coin** (04/12): punch a visible hole / darker
  dough ring so it is a donut that is golden, not a medal.
- **Jelly chevrons half-hidden** behind Miso's arm (03/09/17); move them
  onto the dome face. Dome could be more translucent.
- **PERFECT ghost banner (13):** faded "Yoink the donut!" still visible
  behind the reward stack. Hide banner fully during reward text.
- **Desktop (09)** is a bare letterbox column on gradient, no side context.
  Acceptable for playtest; add backdrop/title/best panel before desktop is
  called done.
- **Double bunting/laundry lines** cross behind every banner (all shots).
  Drop one line or fade the rear line.
- **Award-table row 7y/0p/12c = 2★** is an impossible run (minimum 15
  yoinks) sitting in the calibration evidence; harmless, but it muddies
  the table. Replace with a reachable boundary case.

## Evidence does NOT prove

- Real iPhone feel: snap radius 50, perfect band 0.12–0.24 (x0.7 Harder),
  jelly timing, drag thresholds, safe-area insets, audio, reduced motion.
- Human Legend rate: bots release on band entry; the mediocre sim's
  assumptions (tension sd, clean 60%→48%) are builder-chosen. Ganesh's
  first three runs are the real calibration data.
- Harder full playthrough (start + badge only), 1★/2★/non-new-best end
  cards, miss/flop/combo-reset on-screen feedback beyond "so close!".

## Verdict restated

All five P1s are fixed in evidence, not just claimed. 7.4/10, no P0/P1.
Deploy YES for Ganesh's iPhone playtest; his thumb decides feel and whether
Legend is now too easy, and the P2 list is the polish queue after that.
