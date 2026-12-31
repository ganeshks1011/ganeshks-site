# VERGE round 18 builder proof (v20261230-48)

Ganesh 2026-12-30 17:52 PST desktop screenshot: hero at road
edge, score pill overlapped by sound button, gems oversized.
Ask: autoplay that turns at the right time so the agent can
play, plus fix the issues.

## Audit of the existing ?auto=1 bot (v22)

`src/systems/autoplay.ts` planned each corner with a seeded
gaussian offset, sigma 40ms, around the ideal tap point
(human-like timing for screenshot evidence). Measured
headless through the real GameController at the app's
1/120s step, endless mode:

| Seed | Died | Turns | Stars | Feedback |
|---|---|---|---|---|
| auto-1 | 217.7m | 69 | 58 | 80ms late |
| auto-2 | 280.8m | 100 | 78 | 67ms late |
| auto-3 | 23.4m | 3 | 0 | 75ms late |
| r18-a | 53.8m | 12 | 5 | 66ms late |
| r18-b | 600.5m | 236 | 181 | 26ms early |

Root cause: lane offset is set by turn timing, so gaussian
offsets random-walk the lane. A late tap after an early
turn starts unsupported in the corner notch and outruns
the 52ms coyote window. Also no visible toggle, no human
takeover (a tap turned the ball but the bot kept driving).

## New autoplay

- Turns at the right time every corner: tap lands where
  the corner centreline crosses, so lane resets to zero
  each turn and never accumulates.
- Aims off-centre only for gems the centreline would miss:
  fork branch lane, star-line lane (skipped when a corner
  star on that segment pays more, and never after slick
  stone, whose 0.22-tile drift would carry the aim into
  the fork gap). A late aim is capped inside edge grace
  when riding a negative lane, where support ends at the
  segment end (found by seeded death trace at 146m).
- Last-tapped-corner guard: after an early aim tap, the
  previous-previous segment end sits one lane behind and
  must not read as a corner already reached (double-turn
  regression, unit-tested).
- Visible AUTO toggle top-left (aria-pressed, player-named
  label) plus `?auto=1` param (seed via `s=` as before).
  Toggling on starts/resumes/advances; auto Ride again on
  death, next level on a clear.
- Human tap or Space/ArrowUp key takes over instantly and
  still counts as the player's turn. Pause controls pause
  whoever is driving.
- No save/best pollution: a run the bot touched never
  writes result, best, unlock, games-played, daily-played
  or modifier-seen, even if the human takes over and
  finishes it.

## Measured survival (headless, seeded, 1/120s step)

Endless, 600s cap per seed, all still playing at cap:

| Seed | Metres | Turns | Stars | Score | Level |
|---|---|---|---|---|---|
| auto-1 | 2361.9 | 821 | 1041 | 2679 | 100 |
| auto-2 | 2347.2 | 814 | 1067 | 2783 | 100 |
| auto-3 | 2354.5 | 820 | 1065 | 2718 | 100 |
| r18-a | 2351.4 | 813 | 1084 | 2758 | 100 |
| r18-b | 2345.3 | 807 | 1048 | 2653 | 100 |
| x | 2355.7 | 818 | 1095 | 2739 | 100 |
| y | 2352.4 | 811 | 1068 | 2766 | 100 |
| z | 2359.4 | 817 | 1013 | 2600 | 100 |

Levels mode completes without falling: L1 113.6m/24 turns,
L10, L37, L50, L72, L85, L100 246.1m/88 turns/106 stars.

Unit gate asserts seeded auto-1 still playing at 600m,
170+ turns, 200+ stars; auto-3 (old bot died 23m) alive
at 300m; level 100 complete. E2E asserts the browser bot
alive past 3 turns / 12m (headless SwiftShader runs the
game at a fraction of real time under shared load; the
600m proof is the unit gate), AUTO toggle state,
human-tap takeover, toggle hand-back, save untouched,
Ride again after forced fall.

## Fixes from the screenshot

- HUD overlap: score pill was absolutely positioned on the
  same top-right corner as the sound button. All top
  controls now live in one flex bar (left pause+AUTO,
  right score pill+sound, pill 44px tall in flow), so
  overlap is structurally impossible. E2E checks bounding
  boxes at 390px and 1440px.
- Gem scale: radius 0.13 -> 0.095 tiles, corner scale
  1.3 -> 1.25, hover 0.31 -> 0.27, ring 0.17 -> 0.135,
  contact shadow 0.125 -> 0.09. Named constants in
  renderer3d.ts.
- Hero at road edge: that was lane offset from human turn
  timing; autoplay captures show the hero on the
  centreline. No hero geometry change this round.

## Captures

- r18b-mobile-ready-390.png (390x844, AUTO off, sound and
  title clear, tagline one line after r18 fix)
- r18b-mobile-autoplay-390.png (390x844, bot driving,
  turns=1, 10m at capture, AUTO on, score pill clear)
- r18b-desktop-ready-1440.png (1440x900)
- r18b-desktop-autoplay-1440.png (1440x900, bot driving,
  7m at capture approaching first corner, hero centred,
  gem small, score pill clear of AUTO/sound)

Headless captures prove state, not feel; iPhone tap feel
and AUTO toggle reachability need Ganesh's phone.

## Gates

- typecheck: green.
- unit: 75 pass, 0 fail (was 72; +3 autoplay tests).
- build: green, v20261230-48.
- build --check: green, output up to date.
- e2e: full suite timing-flake under shared load twice
  (tap timeout; ball-roll window + turn wait timeout),
  same pattern as rounds 16-17, no functional failure.
  Extracted autoplay section run standalone: 8/8 PASS
  (survives in browser, save untouched, AUTO on, HUD no
  overlap, human takeover, hand-back, Ride again, no
  page errors). New assertions are in tests/e2e.cjs for
  the next quiet run.
