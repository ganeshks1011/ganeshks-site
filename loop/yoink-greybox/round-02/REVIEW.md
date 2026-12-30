# YOINK greybox — independent review, round 02

Fresh reviewer, did not build this. Judged from the 15 screenshots in
`round-02/evidence/` (390x844 mobile, 1280x800 desktop) and
`verify-log.txt` only. No code read for scoring; no feel claims from
stills. Builder claim under test: "all P0/P1 fixed, 13 assertions pass,
0 console errors, 6 yanks, headless fps ~40-42." The log part checks
out (13/13 PASS, 0 errors, 6 yanks, won in 10.7s). "All fixed" does
not: two P1s are untouched and several fixes are partial, below.

## Scores /10 (delta vs round 01)

| Axis | R1 | R2 | Why |
|---|---|---|---|
| Fun verb (as evidenced) | 6.0 | **7.0** (+1.0) | First-touch hint exists (`01`), launch and bell payoff are now in evidence (`08b`, `08c`), crate chaos (`11`) still sells it. Held back: airborne Miso floats upright with no arm, trail, or tilt (`08b`) — levitating, not flung. |
| Visual wow | 5.5 | **6.0** (+0.5) | Arm is now a proper pink tentacle with suckers (`05`, `07`, `10`), HUD is cleaner. Still flat rectangle buildings, repeated windows, ~50% dead sky, and unexplained dashed white circles floating on buildings/barrels (`01`, `06`, `08b`) that read as debug markers. Pleasant clipart, still not a diorama. |
| Readability | 5.0 | **7.0** (+2.0) | Biggest gain. Ghost drag arc hand→donut (`01`), bell ringed with arrow (`02`), icon+number HUD with 0/3 donut counter, lock icon on crate (`01`, `03`), signposts gone. Dashed circles and the tan human ghost hand are the remaining confusion. |
| Physics feel (inferred) | 6.0 | **6.5** (+0.5) | Log: max tension 1.029, wrap release at tension 0.63, direct pull grabs crate, fails, and drags Miso (3 assertions + `13`). Arm keeps thickness and suckers at stretch. No sag/wobble/motion evidence in stills; fps unchanged (below). |
| Mobile fit | 6.0 | **6.5** (+0.5) | Initial grabbables are inset (`01`, `02`). But a drag still pushes the donut to the right glass edge (`05`), the key tip sits ~25px from the edge (`03`, `10`), and the stage is still the bottom ~40% with a small Miso. |

**Overall: 6.6/10** (was 5.7). The 3-second test now plausibly passes;
the wow test does not yet.

## Round-01 P0 disposition

1. **No first-touch teaching — FIXED.** `01-mobile-first-touch-hint.png`:
   ring on Miso's hand, dotted ghost arc to the donut, ghost hand
   mid-arc. A stranger knows to drag. Caveats are P2: the ghost hand is
   a tan human hand that matches nothing else in the scene, and the
   goal pill is still large.
2. **Grab targets clip the right edge — PARTIALLY FIXED.** Rest
   positions are inset (`01` donut, `02` bell, `03` crate). But `05`
   shows the grabbed donut dragged flush to the right edge, `03`/`10`
   key tip is ~25px from the edge (round 1 asked ≥48px), and `08c`
   parks Miso against the right edge at the bell. No evidence of hand
   offset above the touch point (auto-play can't show it). Clamp the
   drag rect and move the key left; then it's fixed.
3. **Launch payoff missing from evidence — FIXED.** `08b-auto-airborne.png`
   (Miso airborne, YOINK!), `08c-auto-bell-ringing.png` (DING! +300 at
   the bell), `06-auto-donut-eaten.png` (+100 yum!). Quality note, not
   a reopen: `08b` reads as floating, and in `08c` Miso covers the bell
   she just rang. The beat exists; it needs motion dressing later.

## Round-01 P1 disposition

1. **Dead sky, tiny stage — NOT FIXED.** `01`–`03`: top ~50% is still
   sky, pill, and laundry; Miso and targets still crowd the bottom
   ~40% and read small. No visible scene scale-up.
2. **Arm collapses at tension — FIXED.** `05`, `07`, `10`, `13`: thick
   tapered pink arm, sucker dots survive stretch. Reads kraken now.
3. **Wrap hand not visibly gripping — PARTIALLY FIXED.** `10`: clear V
   over the post, "wrapped!" label, signpost occlusion gone. But the
   hand is a blob at the crate's left corner, not on the top handle,
   and there is no visible coil around the post — arm passes over the
   wheel. Cause/effect is readable, grip is not proven.
4. **Text clutter — PARTIALLY FIXED.** Icon+number HUD, signposts
   deleted (`01`, `03`). Popup stacking remains: YOINK! + DING! + +300
   (`08c`), YOINK! + "the key!" (`11`).
5. **One donut vs "donuts" copy — PARTIALLY FIXED.** Donut is bigger
   and the HUD shows a donut icon with 0/3 (`01`), which explains the
   count. Still one donut on screen, and the locked crate still draws
   the eye first in goal 1.
6. **Bell unsignposted — FIXED.** `02`: gold ring + down arrow on the
   bell, ring on the lamp. Lamp post is still stark dark, minor.
7. **Win card card-feel — PARTIALLY FIXED.** `12`: smaller card, three
   stars, Miso celebrating in front-left, big Play again kept. Still a
   large white rectangle over the scene centre, "+500" overlaps Miso,
   and a ghost "YO" from the YOINK! popup shows behind the card's left
   edge.
8. **Desktop letterbox — FIXED.** `04`: restart/sound inside the play
   column. Side gradient is empty but clean and intentional-looking.
9. **43–45 fps — NOT FIXED.** Log says idle 40, final 42 headless —
   same or worse. Headless isn't a phone, but nothing here shows a
   profile pass happened. This is now the top unknown for feel.

## New issues

- **P1 — Dashed white circles look like debug output.** `01` (two, on
  the green/pink buildings), `06` (around the right barrel), `08b`/`08c`
  (around the left barrel), `11` (around the tipped crate). If they
  preview future donut spawns, nothing says so; a stranger reads them
  as broken rendering. Remove them, or make them faint donut ghosts.
  This is the one new thing that could make Ganesh judge the greybox
  as buggy instead of judging the verb.
- **P2 — `07-auto-goal2.png` and `08-auto-lamp-stretch.png` are still
  near-duplicates** (same pose, same HUD). Evidence hygiene, not game.
- **P2 — Airborne dressing:** tilt Miso along velocity, add a short
  motion trail / retracting arm in flight (`08b`); keep her off the
  bell sprite at ring moment (`08c`).
- **P2 — Ghost hand style** (`01`, `04`): pink Miso-hand ghost would
  match the fiction; tan human hand reads as stock tutorial clipart.

No new P0. Nothing here needs inventing beyond the above.

## Would I replay with score/story removed?

Yes, a few times — more than round 1. The hint gets me dragging
immediately, and tipping the crate (`11`) plus launching at the bell
(`08c`) are beats I'd repeat to do cleaner. Not yet a habit: three
scripted goals, one verb, no sandbox objects, no failure state, and
the flight moment (`08b`) is the flattest frame in the set. The verb
is proven enough for a thumb test; depth is unproven.

## Verdict

**Fix first (short list), then deploy to ganeshks.com/games/yoink/ for
Ganesh's thumb test. Do not kill.**

Exact fix list before deploy:

1. Remove or restyle the dashed white circles (`01`, `06`, `08b`) —
   they read as debug/broken.
2. Clamp hand + grabbed-object drag to a safe rect ≥40px from both
   edges and move the key left so its tip clears 48px (`03`, `05`).

Everything else (dead sky P1-1, popup stacking, win-card size,
airborne dressing) is polish that should not block the thumb test —
his thumb verdict decides whether more polish is worth it. One
condition on the test itself: fps is still 40–42 headless (P1-9), so
the deploy report must say plainly that real-iPhone frame rate and
drag feel are unverified until Ganesh plays it. If it stutters on his
phone, that — not the art — is the next fix.
