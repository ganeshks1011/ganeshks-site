# VERGE council: UI + gameplay (2026-12-29, v22)

Ganesh asked 2026-12-29 07:05 PST. 4 independent Muse judges
(UI/visual, gameplay/feel, mobile UX/accessibility,
skeptic/virality) on autoplay frames
`~/workspace/verge-review/rounds/r5-v22-auto/` vs target render
`imagine_media/verge-teddy-traveling-left.webp`, then chairman
synthesis. Review only, no code changed. Ganesh feedback seated:
realistic UI like render, tight acute turns longer roads same
forward direction, Cookie facing travel smaller, Ride again fixed,
easy to play hard to master, 100 levels surprises, stars/corner
4x, score+best only, simple colours shadows depth, bends not speed.

## Scores

| Judge | Lens | UI | Gameplay |
|---|---|---|---|
| J1 | UI/visual | 6.1 | 5.7 |
| J2 | gameplay/feel | 6.1 | 6.4 |
| J3 | mobile UX/a11y | 6.4 | 7.0 |
| J4 | skeptic/virality | 6.0 | 5.5 |
| **Average** | | **6.2** | **6.2** |

Verdict: playable, recognisable, not yet convincing. Mechanic
~7, product around it ~5.5 (chairman ruling on J3 vs J4).

## Consensus defects, impact/effort

1. Death/restart/share unproven: game-over + ride-again frames
   show no card (capture raced restart), no ready-screen
   evidence, no og:image, shared link text-only. Critical/low.
2. Cookie ungrounded: shadow smudge, no contact + long cast
   shadow. Realism and fairness failure. All 4 judges. High/low.
3. No enclosure/motion: ocean ~85% frame, no sky/horizon,
   static plate, distant bends merge orange. High/med-high.
4. Curb neon frame ~2x too wide, side face invisible, gems
   camouflage (colour-blind pairs). High/low.
5. Camera/HUD: bottom third wasted, turns crushed top, score
   pill occludes vanishing point, LV pill violates score+best,
   pause ~38px effective (scale 0.86) in tap-anywhere game,
   secondary text small/faint. Med-high/low.
6. Mastery invisible: perfect +-50ms no reward, corner radius
   0.36 wider than clean window yet 4pts, 1s=1pt rewards slow,
   skid default from L25. Med-high/low-med.
7. Difficulty lottery: cadence 2.64s L1 to 0.94s L100, L1 death
   sigma70 69% / sigma40 27%, L100 95.7%.

## Top 5 fixes next loop

1. Prove/rebuild death-restart-share: stable captures ready/
   death/card/ride-again, card score+best + Ride again + Share,
   og:image from real gameplay, surface daily/100/challenge at
   first death, no HUD clutter.
2. Shadow system: tight contact ellipse (true position ~0.34
   tiles) + long soft cast ~1.6-1.9x hero height, opacity
   0.32-0.38, anchored rear wheel. Cheapest realism gain.
3. Curb/gems/legibility: curb width -45-55%, top #F2A11F side
   #B84A12, side face ~2x visible, gems faceted two-tone glow
   dark outline white core, grayscale + colour-blind test.
4. Camera/HUD: rider 64-66% frame height, reclaimed frame to
   upcoming turns, remove LV pill, score pill off vanishing
   point, pause >=44px, secondary text up, parallax optic flow
   2-4% road speed layers.
5. Fairness/mastery: L1 width 1.28->1.36, grace 0.07->0.10
   L1-10 taper, perfect sensory ring/scarf/audio surge
   0.02->0.05, corner radius 0.36->0.24, skid edge-tier only
   (|offset|>0.32 and speed>=3.15), score economy test vs
   1s=1pt. Bends not speed preserved.

## What not to change

Cookie facing + smaller scale; 60deg tight bends longer same
direction; tap anywhere; score+best only; corner 4x; 100
surprises; simple colours; palette (rebalance, not replace);
tap lockout/buffer/coyote; fairness invariants; autoplay +
restart assertions. No new verb, HUD systems, or text.

## Ceiling

Visual ~6.5 sprite+static plate vs enclosed 3D world; HUD
polish to ~7.5 possible, realism is not. Gameplay 7.2-7.8
with fixes above. Product 7.5-8 needs scrolling layered depth
or real 3D enclosure + share/daily/challenge surface.

## Viral verdict

Not viral current form: hook slow, ocean empty, score stingy,
corner 4x invisible, death/share missing, text-only unfurl.
Needs one legible near-miss, one satisfying perfect bend, one
grounded Cookie, one death card worth sending.

## Judge notes worth keeping

- J2 numbers: speed 2.8->3.85, width 1.28->1.02, segment
  ~7.4->3.6 tiles; perfect +-0.14 tiles, clean +-0.32; stale
  comment rider.ts speed 2.6-3.6 vs tuning 2.8-3.85.
- J3: reduced motion UI chrome only; hint contrast pulse;
  aria-live/haptics absent; curb lethal-line meaning fuzzy.
- J4: first tap seconds away sells urgency (seated longer
  roads, cost named); daily percentile shareable, raw score not.
- iPhone owed: tap latency, lean/skid in motion, death
  fairness vs sprite edge, restart guard feel, fps/governor,
  audio, safe areas, human sigma at L1.
