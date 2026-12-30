# YOINK greybox — independent review, round 03 (final)

Fresh reviewer, did not build this. Judged from the 15 screenshots in
`round-03/evidence/` (390x844 mobile, 1280x800 desktop),
`verify-log.txt`, and the round-01/02 reviews. No code read for
scoring; no feel claims from stills. Builder claims under test:
dashed circles removed, safe-rect clamp, key inset, sky ~34%, popup
separation, airborne tilt/trail, win sign small, 16/16 assertions,
0 errors, 6 yanks, headless fps 36-46. Almost all check out. One
does not: the log shows fps idle 37 / final 36 — no 46 anywhere in
the evidence, and that is worse than round 2's 40-42.

## Scores /10 (R1 -> R2 -> R3)

| Axis | R1 | R2 | R3 | Why |
|---|---|---|---|---|
| Fun verb (as evidenced) | 6.0 | 7.0 | **7.5** (+0.5) | Airborne Miso now tilts along flight with a bubble trail and retracting arm (`08b`); lift-off frame `08` and crate chaos `11` have real energy. Still three scripted goals, one verb, no failure state. |
| Visual wow | 5.5 | 6.0 | **6.5** (+0.5) | Debug circles gone, stage and Miso bigger, win sign has charm (`12`). Still flat rectangle buildings, repeated window grid, rectangle laundry. Pleasant clipart, not a diorama — fine for a greybox thumb test, not a launch look. |
| Readability | 5.0 | 7.0 | **7.5** (+0.5) | Ghost arc + pink ghost hand (`01`), ringed bell (`02`), dotted wrap path (`03`, `09`), icon HUD with 0/3 counter, popups now separated. Remaining noise is popup count, not confusion. |
| Physics feel (inferred) | 6.0 | 6.5 | **6.5** (±0) | Log: max tension 1.005, wrap release at tension 0.60, direct pull grabs, fails, drags Miso (3 assertions + `13`), won in 9.3s, 6 yanks. Tilt/trail gains are cancelled by fps going backwards (36-37 headless). Stills cannot prove feel; the log proves rules. |
| Mobile fit | 6.0 | 6.5 | **7.0** (+0.5) | Safe-rect clamp asserted (handX 96..352), key tip clears 48px asserted and visible (`03`), sky down to ~34% with pier raised, targets bigger. Donut still sits near the right edge at grab moment (`05`), and real-device fps is unknown. |

**Overall: 7.0/10** (5.7 -> 6.6 -> 7.0). The 3-second test
plausibly passes; depth and device feel are the open questions, and
only Ganesh's thumb can answer them.

## Round-02 blocker disposition

Round 2's exact fix-before-deploy list had two items. Both are done:

1. **Dashed white circles — FIXED.** No dashed circles in any of the
   15 frames (`01`, `06`, `08b` specifically clean). The pale ring in
   `11` is a shockwave at the crate and the gold ring in `02`/`08c`
   is the intentional bell target; neither reads as debug output.
2. **Safe-rect clamp + key inset — FIXED, with a 2px nit.** Log
   asserts `handWithinSafeRect` and `keyTipClears48px`; handX range
   96..352 against safe 68..352, and `03` shows the key tip well
   clear of the right edge. Nit: 352 on a 390-wide screen is 38px
   from the edge, not the ≥40px round 2 asked for, and in `05` the
   grabbed donut's rim reaches ~22px from the glass. It is not
   clipped, and the drag direction is leftward toward Miso, so the
   thumb moves away from the edge. Not a blocker; noted for honesty.

## Other round-02 items

- **Dead sky / tiny stage (R1 P1-1, unfixed in R2) — FIXED.** Sky
  above the roofs is ~34% as claimed, pier sits at ~71% height,
  Miso and targets read bigger in every frame. Bottom water/bushes
  are still ~20% framing, but they no longer squeeze the action.
- **Popup stacking — IMPROVED, acceptable.** `06` (yum! / +100 /
  YOINK!), `08c` (+300 / fading YOINK! / DING!), and `11`
  (chaos +50 / the key! / YOINK!) now separate vertically and none
  overlap. Three simultaneous popups is still a lot; it reads as
  comic noise, not clutter. P2.
- **Win card — FIXED.** `12`: small wooden sign (~62% width), three
  stars, "6 yanks · 1270", Miso celebrating in front, tipped crate
  in frame, big Play again, no +500 overlap, no ghost popup behind
  the card (`popupsClearedOnWin` asserted, popupCount 0).
- **Airborne dressing — FIXED.** `08b`: Miso tilted, trail behind
  her, arm stub up. She reads flung now, not levitating. In `08c`
  she still partly covers the bell at ring moment. P2.
- **Ghost hand style — FIXED.** `01`/`04`: pink Miso-hand ghost,
  matches the fiction.
- **`07`/`08` near-duplicates — FIXED.** `07` is the lamp stretch,
  `08` is lift-off with YOINK!. Distinct beats.
- **Wrap hand grip — STILL PARTIAL, downgraded to P2.** `10`: clear
  V over the post, "wrapped!" label, but the hand is a blob at the
  crate's lower-left corner on the pier, not on the top handle, and
  there is no visible coil. Cause and effect read fine in a still;
  whether it reads during a real drag is a thumb-test question.
- **One donut vs "donuts" copy — UNCHANGED, P2.** Still one donut on
  screen (`01`); the 0/3 HUD counter carries the explanation.
- **fps (R1 P1-9, unfixed in R2) — STILL NOT FIXED, worse.** Log:
  idle 37, final 36 headless (R2: 40-42; R1: 43-45). The builder's
  "36-46" claim is not supported by the log provided — 46 appears
  nowhere in it. Headless is not an iPhone, but three rounds of
  declining headless numbers with no profile pass is a trend, not
  noise. This is the top remaining risk. See verdict for why it
  does not block this deploy.

## Remaining issues

- **P0: none.**
- **P1 (one, unverified rather than broken): real-iPhone frame rate
  and drag feel.** Headless fps is 36-37 and falling across rounds.
  If the game stutters on Ganesh's phone, his verdict will be about
  the stutter, not the verb, and the thumb test will have been
  wasted. This cannot be settled from evidence; it is exactly what
  the deploy is for. It becomes a fix-first P1 the moment he reports
  jank.
- **P2:** three simultaneous popups (`06`, `08c`, `11`); wrap hand
  not visibly on the crate handle (`10`); Miso covers the bell in
  `08c`; donut rim ~22px from the right edge at grab (`05`); one
  donut vs plural copy (`01`); flat rectangle buildings/laundry and
  generic sun/clouds throughout; goal pill still large with the sun
  behind it (`01`).

## Would I replay with score/story removed?

Yes, a few times — same answer as round 2, held with more
confidence. The hint gets me dragging immediately, the launch
(`08`, `08b`) and crate tip (`11`) are beats I'd repeat to do
cleaner, and the wrap is a genuinely required mechanic, not
decoration. Not yet a habit: three scripted goals, one verb, no
sandbox objects, no failure state, nothing to master after the
third yank. The verb is proven enough for a thumb test; depth is
unproven and should not be built until Ganesh says the verb is fun
in his hand.

## Verdict

**Ready to deploy to ganeshks.com/games/yoink/ for Ganesh's thumb
test. Do not kill. No fix-first list.**

Both round-2 blockers are fixed in evidence, 16/16 assertions pass
with 0 console errors, 6 yanks, won in 9.3s, and the remaining
items are polish that should not gate the one question that
matters: is the stretch-and-release fun under a real thumb?
Polishing further before that answer is waste.

Conditions on the deploy report, stated plainly to Ganesh:

1. **Real-iPhone fps and drag feel are unverified.** Headless fps
   is 36-37 (builder claim of up to 46 is not in the log). Ask him
   explicitly whether it stutters; if it does, a profile pass is
   the next fix, before any art or content work, and his fun
   verdict should be re-taken after it.
2. Ask whether the first-touch hint worked without explanation —
   that was round 1's P0 and stills only prove it exists.
