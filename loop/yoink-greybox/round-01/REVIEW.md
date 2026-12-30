# YOINK greybox — independent review, round 01

Reviewer did not build this. Judged from the 13 screenshots in
`evidence/` (390x844 mobile, 1280x800 desktop) and `verify-log.txt/json`
only. No code was read for scoring; no feel claims are made from stills.

## Scores /10

| Axis | Score | Why |
|---|---|---|
| Fun verb (as evidenced) | **6.0** | Stretch + giant YOINK! + tipping crate/barrel chaos (`06`, `11`) looks like a real verb. But the best payoff — Miso airborne ringing the bell — is not in evidence at all, and nothing teaches the drag in frame 1. |
| Visual wow | **5.5** | Cohesive pastel palette, cute Miso, punchy YOINK type. Also: flat rectangle buildings, repeated window grid, rectangle laundry, ~55% empty sky, action squeezed into the bottom third. Pleasant clipart, not a diorama. |
| Readability (stranger: goal/mass/danger) | **5.0** | Goal pill text is clear. Mass is one tiny "HEAVY" stamp; the lamp being fixed and the bell being the target are unstated; danger does not exist in any frame (water gap in `02` reads as scenery). |
| Physics feel (inferred) | **6.0** | Log is genuinely good: 6 yanks, 8.7s, max tension 0.932, wrap used, direct pull moves crate only 20px and drags Miso instead (x→203) — wrap is mechanically required, not decorative. Frames undercut it: at tension the arm is a thin straight red line, no sag, wobble, or squash visible. |
| Mobile fit | **6.0** | Portrait fits, Play again is big, HUD is legible. But grab targets sit on/clipped by the right edge where the thumb lives (`05`, `06`, `11`), and the play area is the bottom ~35% of the screen. |

**Overall: 5.7/10.** A promising verb in a generic scene, not yet a
"fun in 3 seconds" proof.

## Would I replay with score/story removed?

Once or twice, to tip the crate and fling a barrel again (`11` is the
most alive frame). Not as a habit: three scripted goals, one verb, no
sandbox objects, no failure state, and the launch moment isn't even
shown. The novelty is the stretch; the evidence doesn't yet show the
stretch paying off in the air.

## What works (keep)

- **Miso is cute and readable** (`01`): big eyes, pink blob body,
  sucker arm raised, expressions change — happy `01`, shocked `05`,
  angry-straining `06`/`07`, shocked `13`. Character is not the problem.
  She reads "baby octopus" more than kraken (one visible arm, tentacles
  barely register at this size), which is fine for cute.
- **Wrap frame reads as a pulley** (`10`): clear V over the post top,
  "wrapped!" label, dotted hint arc in `03`/`09` telegraphs the path.
- **Direct-pull failure is real** (log + `13`): crate barely moves,
  Miso gets dragged. The mass rule exists in the sim, not just copy.
- **YOINK! typography** (`06`, `11`) has comic energy; chaos frame
  `11` (tipped crate, flying barrel) is the screenshot that sells it.
- Builder claims check out against the log: 10/10 assertions, zero
  console errors, 6 yanks, ~8.7s, wrap required, 75.6KB single file.

## P0 — blocks fun/deploy

1. **No first-touch teaching. The 3-second test fails for a stranger.**
   `01-mobile-initial-goal1.png`: nothing says "drag the hand." The hand
   is a mushy pink claw at rest, no pulse, ring, arrow, or ghost path.
   A new player taps the donut or Miso, nothing happens, and Ganesh —
   who already said this "doesn't sound fun" — bounces before the verb
   ever fires. Fix: pulsing ring on the hand + animated ghost drag arc
   hand→donut for the first seconds, dismissed on first grab. Shrink
   the goal pill to make room; it currently shouts louder than the verb.
2. **Grab targets clip the right edge, under the thumb.**
   `05-auto-mid-stretch.png`: arm and hand exit the frame right.
   `06`: donut is in the top-right corner under YOINK!. `11`: key is
   half off-screen. `03`: key is clipped by the right bush. On a real
   phone the dragging thumb covers exactly the thing being grabbed and
   cannot drag past the glass edge. Fix: inset every grabbable ≥48px
   from both edges, clamp hand drag to a safe rect, render the hand
   offset above the touch point (or enlarge grab radius), move the
   key/donut stack left.
3. **The launch payoff is missing from evidence.** `07-auto-goal2.png`
   and `08-auto-lamp-stretch.png` are near-duplicates (same pose, same
   HUD); there is no frame of Miso airborne, no bell-ringing moment, no
   donut flying to her mouth. The single most fun beat of the concept
   (fixed anchor launches her) is asserted by the log (`bellRung`) but
   never shown. Fix: recapture with an airborne/bell frame and a
   donut-eaten frame; if those frames look flat, that is a game problem,
   not a screenshot problem, and it must be known before the thumb test.

## P1 — fix before deploy

1. **Dead sky, tiny stage.** `01`–`03`: top ~55% is sky, goal pill, and
   HUD; Miso, donut, and crate crowd the bottom third and read small.
   Sky is needed for the lamp flight, but goal 1 doesn't use it. Fix:
   raise the pier / scale the scene up ~1.2x so Miso and targets are
   bigger; keep headroom only where flight needs it.
2. **Arm stops being a kraken arm at tension.** `05`, `07`, `10`, `13`:
   thin straight red-pink line, suckers gone, reads rubber band/laser.
   Fix: minimum arm thickness at max stretch, suckers that scale
   instead of vanishing, slight sag/wobble curve, tension shown by
   color/thinning gradient rather than total collapse.
3. **Wrap hand isn't visibly gripping the crate.** `10`: hand is a pink
   blob on the pier in front of the crate; arm passes through the
   barrel stack and the "donuts" sign (occluded to "do uts"). Cause and
   effect blur. Fix: hand clamped on the crate handle, arm drawn with a
   visible coil around the post, signs/barrels moved out of the arm path.
4. **Text clutter everywhere.** `01`: "Yanks 0" + "Chaos 0" pills + goal
   pill. `03`/`09`/`13`: "donuts" and "sea" signposts that explain
   nothing and collide with the arm. `11`: "chaos +50" + "YOINK!" +
   "the key!" stacked in one collision. Fix: icon+number HUD, delete
   the signposts, one popup at a time.
5. **Goal 1 shows one donut; copy says "donuts", dots say three.**
   `01`: a single small donut (~34px) on the HEAVY crate — the crate is
   bigger and draws the eye first, in the wrong goal. The three pale
   dots under the cloud are unexplained until one fills pink in `06`.
   Fix: show all three donuts (rack/stack) or make the progress dots
   donut-shaped; enlarge the donut; de-emphasize the crate in goal 1.
6. **Bell target is unsignposted.** `02`: "Grab the lamp. Fly!" — fly
   where? The gold bell at the right edge is the actual target and
   nothing says so; the yellow ring on the lamp is the only affordance
   in the game and it works, so extend it: ring/glow the bell, dotted
   arc lamp→bell. Also the lamp post is stark black against the pastel
   scene; soften it.
7. **Win card is exactly the card feel to avoid.** `12-auto-win.png`:
   huge white rounded rectangle covering most of the scene, redundant
   "You win!" pill above "YOINKED!", plain stat lines, Miso peeking out
   from behind it. Fix: shrink the card, Miso celebrating in front,
   yanks-as-stars, keep the big Play again button (that part is right).
8. **Desktop letterbox is accidental.** `04-desktop-initial.png`:
   centered portrait column on a sky-to-sea gradient is acceptable, but
   restart/sound buttons float detached in empty sky at the window's
   top-right, far from the play column. Fix: move controls inside the
   column; add side context (title/how-to) or accept the column cleanly.
9. **43–45 fps in the log.** Headless numbers aren't device numbers,
   but a stretch-physics game that isn't at 60 on the test rig needs a
   profile pass before claiming feel. Verify on a real phone.

## P2 — polish

- Buildings/laundry/windows are flat repeated rectangles (`01`); one
  foreground layer with real depth (awning, crates in front of pier)
  would sell "diorama" more than more background detail. Edge bushes
  are cropped green blobs.
- "HEAVY" stamp is tiny (`03`, `13`); a weight/anchor icon reads faster
  than text and survives at arm's length.
- Sun/clouds are generic; confetti in `07`/`12` is sparse and static-
  looking. Water is dash marks; pier posts float.
- Goal-progress dots disappear after goal 1 (`02`, `03` have none) —
  either keep a consistent progress indicator or drop the dots.
- Donut and key need to be bigger with a clearer sparkle/glow; both
  currently lose to barrels and buildings at a glance.
- Miso's body is small relative to the scene; a larger hero sells cute
  and makes expression changes (the best feedback in the frames) land.

## Verdict

**Fix first, then ship to Ganesh for the thumb test. Do not kill.**

The verb is real: the log proves mass rules and a genuinely required
wrap, Miso is cute, and the chaos frame has energy. But sending it as-is
risks the exact failure Ganesh predicted — no drag teaching (P0-1),
thumb-covered edge targets (P0-2), and no evidence the launch payoff
even looks fun (P0-3). Fix those three (hint + safe-area insets +
recaptured airborne/eaten frames), plus P1-1/P1-2 if cheap, then put it
in his hand. His thumb, not this review, decides whether it's fun.
