# YOINK round-05 (y20261230-6) notes

## Root cause (confirmed in v5 code)
- `yanks++` only when release tension > 0.14; flop path returned before counting.
- `checkSweetEvents` ate by proximity alone (46/80/64), held or not, yoinked or not.
- `combo++` on any non-floor catch; `touchedFloor` needed airborne-then-grounded, so gentle drags were "clean" and combo 12 was default.
- Stars were yoinks-only (3 at <=15) on the undercounted yoinks: Sweet Legend by default.
- Perfect bands 0.25-0.27 wide; SNAP_RADIUS 62 (air 1.9x).

## Integrity model (v6)
- Counted yoink = pointer dragged >38px, or grabbed body displaced >18px, or tension >0.14 with >20px drag. Tension alone does not count (arm length makes any far tap tense); weak taps neither count nor arm eating.
- A sweet/golden is edible only after a counted release, never while held (drag-to-mouth blocked; releasing there counts), and disarms if it settles uneaten (miss: combo breaks, "so close!"/"miss!", hint returns). Lamp, crate, wrap cupcake, jar, cake, air-yoink all trace through the same release path; flop counts but never arms.
- Combo grows only on perfect release caught clean. Clean = armed, airborne catch, no floor/wall/prop scrape (bank/jelly exempt), no splat; sweets 9+ also need first yoink on that sweet and tension >=0.3. Dirty/extra yoink/miss/flop reset combo.
- Perfect band width narrows: sweets 1-3 0.24, 4-6 0.20, 7-9 0.16, 10-12 0.12; Harder x0.7.
- SNAP_RADIUS 62 -> 50 (air 1.7x), homing 2400 -> 1900 (2700 on perfect release so perfect+clean is earnable), eat radius 44/74/60.

## Calibration
Minimum possible yoinks = 15 (12 sweets + lamp x2 + crate).
- 3 stars / Sweet Legend: yoinks <=17 AND perfect >=6 AND clean >=8 AND dirty <=2.
- 2 stars / Yoink Pro: yoinks <=20 AND (perfect >=3 OR clean >=6).
- Else 1 star / Sweet Tooth.
Evidence (verify-log.txt):
- Auto (skilled fixed drags): 19 yoinks, 7 perfect, 10 clean, 2 dirty, bestCombo 3, score 5285 -> 2 stars, next target "3 stars at 17 yoinks or fewer". A second auto run: 18/8/10/2.
- Mediocre sim (4000 seeded runs, tension sd ~0.21, 30% extra yoink/sweet, clean 60%->48%): avg 20.0 yoinks, 3.7 perfect, 6.5 clean, bestCombo 1.2; stars 1:1646, 2:2354, 3:0. Typical first finish = 1-2 stars; Legend needs a genuinely tight run.
- End card shows local best (localStorage `yoink-best-v1`, separate normal/harder) + next target.

## Engagement / feel / visual
- Jelly bounce pad (sweet 8, banner "Bounce the gummy on jelly!"): falling armed sweet bounces back into play, +50, clean-exempt. Scripted drop test passes.
- Golden donut (sweet 11, +300 tag + sub-pill): optional, counted yoink, does not advance count; auto ignores it and still wins.
- Replay jitter: seeded per run, direct sweets only (gap/wrap never move); first run is teaching layout.
- Harder? Act 2 from end card: tighter band (x0.7), jitter always, +10px placement shift, smaller jelly; button toggles back to Normal. Verified by clicking it after auto win.
- Gull-carried set-piece skipped (jelly+golden+jitter+Harder fit cleanly; gull would fight the air-yoink scene).
- Anticipation crouch 0.13 -> 0.19, snap burst particles, near-miss Miso reaction.
- Awning hidden while won (no stripe behind buttons), Miso grounded squash celebration on dock (no floating hop), windows varied/desaturated with gaps, foreground pier edge + bigger bushes fill bottom quarter, sweets drawn 1.32x, HUD hand=yoinks / star=score / sweet=n/12.

## Verify
`node loop/yoink-greybox/round-05/evidence/verify.mjs` PASS (28/28, 0 console errors):
auto 12/12, counter integrity (yoinks>=15, clean+dirty=12), weak tap, drag-to-mouth, jelly, golden, flop, direct pull, award table, mediocre sim, Harder click, band narrowing, jitter.
Screenshots 01-18 in evidence/ (390x844 + desktop jelly).
Size: 160,032 bytes, 44,242 gzip.
Not verified: real iPhone feel (snap radius, band width, jelly timing), Harder full playthrough (start state only).

## Fix round 2 (y20261230-7, reviewer 6.8/10, 5 P1s)
- P1-1 Legend attainability: 3 stars now <=18 yoinks AND >=6 perfect AND
  >=8 clean. The old dirty<=2 gate was dropped: clean+dirty=12, so it
  secretly required clean>=10. Played proof, not synthetic rows: skilled
  auto (?auto=1&skilled=1, direct gummies, release on band entry) finished
  16 yoinks / 7 perfect / 10 clean = 3 stars in verify (other played runs
  this round: skilled 17/7/10, normal auto 18/8/10 and 18/9/10, all
  Legend). Mediocre sim (4000 seeded): avg 20.0 yoinks / 3.7 perfect /
  6.5 clean, stars 1:1646 2:2321 3:33 = 0.83% Legend. Auto is a
  perfect-band bot, so bot Legend does not mean human-default Legend.
- P1-2 Next target states every gate: "Next: 3★ — ≤18 yoinks, 6 perfect,
  8 clean" (1-star: "Next: 2★ — ≤20 yoinks, 3 perfect or 6 clean"),
  font shrinks to fit the card. Verified via nextTargetExamples + log.
- P1-3 Harder visible: persistent orange HARDER pill in HUD during the
  run; start sub-pill "Tighter perfect band! Sweets move!" outranks the
  first-sweet teaching line. Replay (run>0, normal) start sub-pill:
  "New spots!". Shots 08, 15, 19.
- P1-4 Jelly reads as jelly: taller (52px) translucent dome, idle wobble
  (width/height breathe against each other), white outline, gloss +
  bubbles, up-chevrons, wider (90, Harder 72), moved to x=188 and drawn
  after props so no barrel hides it. Banner: "Try bouncing the gummy!
  +50" (assist/optional, direct yoink still works). Shots 03, 09, 11, 17.
- P1-5 Golden actually golden: gold gradient frosting/dough/sprinkles,
  stronger glow + sparkles. Sub-pill "Golden donut! Optional +300".
  Eaten shows big "GOLDEN! +300" plus a small +300 popup at Miso
  (shot 18, HUD yoinks still 0). Golden yoink is EXCLUDED from the star
  yoink count and never breaks combo, so chasing +300 cannot sabotage
  Legend; it still must be yoinked to eat. Asserted goldenBonusFreeYoink
  (yanks=0 after eating it).
- Cheap P2: letterbox biased up (extra sky, dead bottom strip ~gone);
  end card score shown once (HUD stats pill hidden on win, "New best!"
  without the number), one title (rank is the headline), "best combo N";
  HUD score icon is a coin (stars = rating); "so close!"/"miss!" white
  with dark outline, offset; drag-to-mouth banner swaps to "Let go!"
  (shot 16, heldAtMouth asserted).
- Bug found by verify hang: end-card next-target font-shrink loop parsed
  the font weight as the size and froze the page on a 2-star card. Fixed
  with a tracked size variable.
- Verify: PASS 37/37, 0 console errors. Normal auto 18/9/10 Legend,
  skilled 16/7/10 Legend, harder badge/banner, replay note, golden
  exclusion, drag-to-mouth hint all asserted. Screenshots 01-20
  (390x844 + desktop jelly 09). Size 164,446 bytes, 45,695 gzip.
- Not verified: real iPhone feel, Harder full playthrough (start + badge
  only), human Legend rate (bot + sim only).
