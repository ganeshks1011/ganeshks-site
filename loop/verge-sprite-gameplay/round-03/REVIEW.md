# VERGE Sprite gameplay review, round 03 (fresh reviewer)

Evidence judged: GOAL.md criteria, round-03 PROOF.md numbers,
round-02 REVIEW.md for disposition, and the round-03 images
viewed directly: motion contact sheet, lean v/u frames 1-3,
skid v/u mid + after, playing, playing-turned, paused,
perfect, graze, lantern ahead/inside, wind ahead/inside,
level 37/85/100 playing, level 100 ready, ready, challenge
landing, falling, gameover, late-turn gameover, complete,
share card, desktop playing, motion-after. No builder code
read. Build vs20261229-3.

## Score: 8.3/10 gameplay. Verdict: ITERATE

Up from 7.9, and the jump is earned: the lean finally leans,
floaters stay in frame, the ramp numbers hit the targets
round 02 set, share card has the hero. Not 9, and not close
enough to argue about: iPhone tap feel is still unproven
(criterion 12 caps below 9 by itself), and the new modifier
glyphs are enormous black discs that occlude the road, the
hero, the gems and the floaters exactly where the player is
looking. The builder fixed "modifiers are invisible" by
making them unavoidable. That is a readability regression
traded for a readability fix.

Where the missing 0.7 points go:

- -0.4 iPhone tap feel/latency/audio unproven. Still no
  latency number, no device run, live-motion capture is
  headless-paced (builder states this honestly). Cap stands.
- -0.2 modifier glyph occlusion + wind crosswalk streaks.
  See P0.
- -0.1 skid mark is now a giant black crescent with a smoke
  cloud, and the turn cross-fade ghosts a second bear.

## Subscores

| Area | /10 | Basis |
|---|---|---|
| Tap feel | 7.5 | Unchanged from round 02: buffer/coyote/lockout numbers, 55/55 e2e, zero latency measurement, no iPhone. Live-motion sampler proves cross-fade shape in game time, not feel. Numbers, not feel. |
| Turn readability | 8.2 | Clean shots are excellent: next corner legible, anchor x50.000/y63.906 mobile, y63.464 desktop, gems off the judged notch. Modifier shots undo it: glyph discs cover lane/hero/floaters (lantern-ahead, wind-inside). |
| Pace | 8.5 | Calm opening kept, shortest L100 gap 672ms vs 370ms floor. Contact sheet sequence reads upright -> banked -> new heading both ways. Wall-clock pace still unproven on a phone. |
| Difficulty ramp | 8.0 | Sigma70 L10 25.0% / L50 73.3% / L100 87.7%, sigma40 L100 22.7% with 75.8s median survival. Targets round 02 set are met. L100 sigma70 median survival 27.8s is a game, not a wall. |
| Restart speed | 8.5 | 700ms guard e2e-proven both ways, Ride again dominant, Details now a real pill. Still unproven against a real thumb. |
| Score/share | 8.8 | Complete 41 / 24 / 110m, share card has celebrate Cookie, "41 pts · L1 · 110m", no zero stars, challenge landing clean. Perfect/Graze still carry no points (P2). |
| Hero poses | 8.3 | Lean banks 36deg mid-arc both headings and frame 2 differs from frame 1 at a glance; skid 44deg. Sad/celebrate whole. Deductions: cross-fade ghost twin (contact sheet t=35.1/35.6, motion-after two heads), skid crescent. |

## Round-02 disposition check

- P0-1 lean unreadable + skid plank: FIXED for lean,
  PARTIAL for skid. Lean-v-2 vs lean-v-1 and lean-u-2 vs
  lean-u-1 are unmistakable: bear and scooter rolled into
  the turn, scarf trailing out, contact patch planted.
  Live-motion contact sheet + sampler back the frozen
  frames. Skid plank is gone, replaced by a tapered arc,
  but the arc renders as a huge black crescent/scythe with
  a smoke cloud spanning the lane in skid-v-after and
  skid-u-after. It reads as a hole in the road, not a tyre
  mark. New P1.
- P1-2 floater clip/spam: FIXED. Playing-turned has no
  clipped "Perfec", paused recaptured with one clamped
  "Graze", perfect/graze single floaters inside frame.
  Residual: floaters still collide with modifier glyphs
  and gems in lantern/wind shots (P0/P1 below), which is
  the glyphs' fault, not the clamp's.
- P1-3 gems on judged corners: FIXED as specified. Next
  corner is gem-free in lean/skid/playing shots; gems sit
  on segment centres. Residual: near gems are chunky gold
  blocks and stack/overlap each other and glyphs in
  lantern-ahead and wind-ahead. P2.
- P1-4 ramp tail + modifier tells: ramp FIXED (numbers
  above). Modifier tells PARTIAL-to-REGRESSED: lantern
  dark stretch with amber edges reads, wind streaks read
  as a crosswalk (builder named this), wedge flap gone in
  level100-playing, but the entry glyphs at 0.62 scale up
  into giant occluding discs as they approach. New P0.
- P1-5 perfect/graze score 0: FIXED as evidence (score 2
  at label, 2->3 tick stated). Design question remains:
  the labels carry no points. P2.
- P1-6 iPhone owed: STILL OWED. Cap, unchanged.
- P2-7 share card hero/zero stars: FIXED. Best single
  image in the round.
- P2-8 Details affordance: FIXED, pill with icon, 44px.
- P2-9 bundle budget: FIXED as stated. First-paint gzip
  ~32.6KB under the ~35KB budget; total 1.53MB raw with
  149KB gzip 3D chunk + ~700KB pose/texture webps lazy.
  Honest numbers; whether lazy 3D takeover stutters on a
  phone is part of the iPhone remainder.
- P2-10 sad pose tilt: not visibly changed; pose is whole
  and readable in falling/gameover. Still optional.

## P0 (blocks 9+)

1. Modifier glyphs occlude the judged space. In
   vs3-lantern-ahead a wind glyph sits directly behind the
   hero swallowing the "+1" floater, a second glyph disc
   covers the right lane edge, and three gems pile against
   them. In vs3-wind-inside the wind disc covers the left
   lane, the star disc sits at the hero's head clipping
   "+4". In vs3-lantern-inside the moon disc is a huge
   black circle bottom-left and "Graze" overlaps gems.
   Criterion 3 is "hero never hides the judged point";
   these discs hide more than the hero ever did, at the
   exact moment a modifier bites, at L100 pace. Fix: cap
   glyph screen size (constant screen-space size, or fade/
   shrink as it nears the anchor), move glyphs off the
   centreline to the road edge, and never let a glyph
   overlap hero, floater or next corner. The road paint
   (dark stretch, amber edges, streaks) plus a small edge
   glyph is enough tell. Recapture lantern/wind ahead and
   inside; acceptance is no disc larger than the hero and
   nothing covering lane centre in any frame.

## P1

2. Skid arc overshoots. Skid-v-after / skid-u-after: black
   crescent wider than the scooter, smoke cloud across the
   lane. A tyre mark is thin, dark and short. Halve the
   ribbon width, cut opacity, shrink the smoke, or drop
   the persistent mark and keep smoke only. It currently
   competes with the next corner for attention.
3. Cross-fade ghost twin. Contact sheet t=35.1/35.6s and
   t=38.6/39.1s show a transparent second bear beside the
   first; vs3-motion-after shows two heads. At phone pace
   this may be a brief smear, but the evidence presented
   reads as a duplicate hero, not a pose change. Shorten
   the overlap window (ride opacity to 0 faster) so the
   ghost never reads as a second character, and recapture
   motion at a frame rate that proves it.
4. iPhone evidence owed (cap, not a code defect): tap
   latency, feel, audio unlock, safe areas, 3D takeover
   stutter, ghost/skid at real pace, on Ganesh's device.
   No 9 until then, however clean headless gets. This is
   now the single biggest missing chunk of score.

## P2

5. Perfect/Graze carry no points and no streak. Feedback
   without consequence goes hollow fast in a score-chase
   game. Give Perfect +1 (or a visible streak multiplier)
   or accept it as pure juice and say so in the goal.
6. Near gems are chunky and stack: double/triple gold
   blocks overlapping in playing-turned, lantern-ahead,
   wind-ahead. Smaller, flatter, or one gem per segment
   visually separated from glyphs.
7. Complete screen: celebrate pose is small and reads as
   ride pose from behind (share card does it better);
   finish gate posts are plain yellow sticks; 100-dot
   progress grid is grey noise. Polish, not gameplay.
8. Ready screen prev/next arrows are half-clipped by the
   Play button and screen edges at 390px.
9. Wind streaks read as a crosswalk (builder named it).
   Angle them with the push direction or use chevrons;
   glyph fix in P0 may make streaks redundant.

## What is genuinely good (no inflation, just facts)

Lean is solved: 36deg bank both headings, planted contact
patch, live-motion sequence to match. Ramp retune moved
real numbers to the targets set last round (sigma70 L50
86.3% -> 73.3%, L100 98.3% -> 87.7%) while sigma40 L100
still dies 22.7%, so challenge survived the softening.
Floater clamp/dedupe and corner-free gems are visible in
the frames, not just claimed. Share card, Details pill,
bundle budget all closed. Gates green: typecheck, 74 unit,
build, check, 55/55 e2e. Builder remainders (headless
pace, crosswalk streaks, iPhone cap) stated plainly.

## Verdict

ITERATE. One P0 (modifier glyph occlusion), P1 skid arc
scale, cross-fade ghost, and the standing iPhone cap.
No ceiling named: every defect is glyph scale/placement,
ribbon width, or fade timing, plus a device run only
Ganesh can do. Fix the glyphs and this is an 8.6-8.8
headless game waiting on a thumb to argue for 9.
