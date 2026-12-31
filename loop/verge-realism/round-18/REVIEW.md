# VERGE round 18 review (fresh reviewer, evidence only)

Goal judged: autoplay turns at the right time every corner
(perfect centreline, collects gems, survives a long run, auto
Ride again), visible AUTO toggle + `?auto=1`, human tap takes
over, no save/best pollution; fix Ganesh's screenshot issues
(HUD score/sound overlap, gem scale on desktop, hero edge read).
Evidence: `round-18/evidence/PROOF.md` + 4 screenshots
(390x844 ready/autoplay, 1440x900 ready/autoplay), compared
against Ganesh's original desktop screenshot. No builder
reasoning read beyond the evidence folder.

## Score: 8.5 / 10 — ITERATE (no P0, 3 P1)

The bot itself is the strongest evidence in this loop so far:
8 endless seeds still playing at the 600s cap (~2,345-2,362m,
807-821 turns, 1,013-1,095 stars, level 100), sampled levels
L1-L100 completed without falling, unit gate asserts 600m /
170+ turns / 200+ stars and level-100 completion, 75 unit
tests green. That earns the centreline/long-run/gem-collection
claim numerically. What keeps this under 9 is not the bot; it
is that the screenshot fixes are not actually proven by the
screenshots, and one HUD element quietly vanished.

## What earns each missing point

- **-0.5 HUD fix not proven, sound missing in play.** In
  Ganesh's original, the score pill read "10 Best 66" and the
  sound button sat on top of it during play. In both autoplay
  captures the pill is short ("3 10m", "2 7m") and there is
  **no sound button at all during play** — it only appears on
  the ready screens. PROOF claims "right score pill+sound" in
  one flex bar; the captures contradict that. Overlap is gone,
  but partly by removing the control the player had mid-run,
  and the long-pill case that actually overlapped is never
  recaptured. A fix that deletes the colliding element is not
  the fix that was asked for.
- **-0.4 Gem scale unproven where it mattered.** The original
  complaint was foreground gems: the nearest gem was roughly a
  third of the road width. Every gem in the round-18 captures
  is a distant speck (one tiny gem top-centre on desktop, a
  few small gold marks far up the road on mobile). Radius
  0.13 -> 0.095 tiles is a real 27% cut, but no capture shows
  a near/foreground gem at desktop size, so the visual claim
  "gems no longer oversized" rests on a constant, not on
  evidence. 27% off "huge" can still read big in foreground.
- **-0.3 Browser-side proof is thin; full e2e not green.**
  Captures show the bot at 7-10m, one turn in. The long run
  is headless-numeric only; browser e2e asserts alive past
  3 turns / 12m. Human takeover, auto Ride again, and
  save-untouched are asserted in the extracted autoplay e2e
  section (8/8 standalone) with no state captures and no
  before/after save values in evidence. Full e2e suite
  timing-flaked twice under load — same pattern as rounds
  16-17, no functional failure shown, but the gate is still
  not green, and a 9+ ship call cannot rest on an extracted
  section.
- **-0.2 Hero edge read not dispelled visually.** Zoomed, the
  rear wheel does sit on the centreline dashes in both
  autoplay captures — the bot is centred, that part is true.
  But the desktop capture is taken at the corner tip where
  the bear's body and scarf overhang the road edges and the
  front of the scooter is at the slab end; at a glance it
  reads exactly like Ganesh's original "hero at road edge"
  frame. No mid-segment or just-after-turn capture shows the
  calm centred read. Evidence framing, possibly model width
  vs road width — either way the flagged read survives in
  the one desktop action shot.
- **-0.1 Top-bar crowding / seam.** Mobile ready packs AUTO,
  the VERGE card, and sound across 390px with little air;
  readable, not overlapping, but tight. Pause+AUTO in play is
  a joined segmented pill whose seam reads as one control
  eating the other at small size. Cosmetic only.

## What is genuinely fixed / proven

- Autoplay timing: centreline reset per turn, off-centre aim
  only for gems, slick-stone and fork-gap guards, double-turn
  regression unit-tested. Old bot died 23-601m; new bot hits
  the 600s cap on all 8 seeds. This is a solved problem, not
  a tuned one.
- AUTO toggle visible top-left in all four captures, off =
  white pill, on = black pill, state unambiguous at 390px.
- No overlap anywhere in the four captures; score pill clear
  of AUTO and (on ready) sound at both widths.
- No save/best pollution is at least asserted end-to-end in
  the extracted e2e section, including takeover-then-finish.

## P0

None.

## P1 (exact fixes)

1. **Restore sound during play and prove the original case.**
   Sound button back in the top flex bar while riding (it was
   there in Ganesh's screenshot; removing it is a regression,
   or if removal is intentional, say so in PROOF and get it
   accepted). Recapture desktop + mobile in play with a long
   pill — score and Best both two digits, e.g. "10 Best 66"
   plus metres — showing pill, sound, pause, AUTO all clear
   with measured bounding boxes in PROOF.
2. **Capture a foreground gem at desktop size.** Bot or staged
   run with a gem in the near third of the frame at 1440px,
   same framing class as Ganesh's original, so the 0.095-tile
   radius can be judged against road width. If it still reads
   oversized in foreground, cut further (try 0.08) and
   recapture; do not ship the constant on faith.
3. **Green full e2e + state evidence for takeover/Ride
   again/save.** One quiet full-suite run green (not the
   extracted section), plus in PROOF: save/best values before
   and after an autoplay run with human takeover, and a
   capture or state line showing AUTO off after a human tap
   and Ride again firing after a forced fall. These three
   behaviours are core to the ask and currently rest on
   builder assertion.

## P2

- Recapture desktop autoplay mid-segment and just after a
  turn (not only at the corner tip) to show the centred hero
  read; if body/scarf overhang still reads as edge-hugging
  mid-segment, that is a model-width question for Ganesh,
  named plainly, not another silent tweak.
- Give pause and AUTO a visible gap or shared container
  background so the segmented seam stops reading as overlap
  at 390px; add air between AUTO / VERGE card / sound on the
  mobile ready screen if the flex bar allows.

## Verdict

**ITERATE.** 8.5/10, no P0, 3 P1. The autoplay core is done
and proven numerically; the round fails 9+ on evidence, not
engineering: sound vanished from play, the long-pill overlap
case and foreground gem were never recaptured, and the full
e2e gate is still not green. Fix P1s 1-3, recapture, rescore.
iPhone tap feel and AUTO reachability remain Ganesh's phone
check, as PROOF states.
