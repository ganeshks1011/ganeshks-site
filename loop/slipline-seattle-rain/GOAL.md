# Slipline Seattle rain: streaks, puddles, spray, wet sheen (builder loop 5)

Goal: Seattle rain for Slipline that reads at 390px without hiding
the game: falling rain streaks, puddles with ripples and light
reflections, tyre spray, wet-road sheen, headlight and siren
reflections smeared on the asphalt. Weather is a toggle
(auto / on / off, pause menu, persisted); auto is seeded per
local date + level and only Seattle rains on auto (manual on
works anywhere the player asks for it). Procedural rain audio
under the existing mute, ducked so sirens stay on top.
Reduced-motion and perf caps are first-class: sparse slow
streaks, no spray/splash animation, static puddle rings, and an
adaptive quality factor that sheds particles before frame rate.
Render + audio only: no sim, graph, fairness, cone geometry or
HUD change. Cone edge, EXIT, badges and HUD stay above the rain
layer. Local only, no deploy, nothing staged. Touch
games/slipline + this loop folder only.

## Acceptance criteria

1. Weather controller: mode auto/on/off persisted
   (slipline-rain), pause-menu cycle button with plain label,
   ?rain= URL override. Auto intensity is a pure seeded function
   of map + level + local date (dry / drizzle / rain / heavy),
   Seattle only; other cities dry on auto. Intensity and road
   wetness ease in/out (wet dries slower than rain stops), never
   snap during play.
2. Rain streaks: two screen-space layers, wind slant, count and
   alpha scale with intensity, faint in the HUD band. Drawn over
   the world but under cone edge / EXIT / cars / badges / HUD.
3. Wet road: asphalt darkens, centre sheen + kerb glisten,
   junction discs match; markings stay readable through it.
   Puddles are seeded along real road edges (deterministic per
   edge, capped, culled), with sky reflection, expanding ripple
   rings, splash ticks near the player, and coloured reflection
   streaks from the nearest headlight / siren / streetlight.
4. Reflections: headlight twin streaks ahead, taillight streak
   behind, police red/blue siren smears + halo on the wet plane,
   additive and alpha-capped, drawn under the sight cones so
   cone fill and edge win. Ambient traffic included, capped.
5. Tyre spray: pooled particles from rear tyres of player,
   police and ambient cars above a speed threshold, rate and
   size scale with speed and wetness, hard pool cap.
6. Reduced motion: streak count cut to a sparse slow drift, no
   spray particles, no splash/ripple animation (static ring),
   siren reflection phase held steady. Sheen/puddles remain.
7. Perf caps: streak/spray/puddle/splash caps by viewport,
   adaptive quality from frame-time EMA sheds particles first;
   counts and caps exposed in the rain hook for evidence.
8. Audio: procedural filtered-noise rain (body + patter) created
   once with the engine nodes, gain from intensity + speed,
   ducked while seen/chased, silent when muted/hidden/paused.
9. Evidence round-01: contact sheet large + 390 via the game's
   own rain painter (streaks, puddle, spray, sheen, headlight,
   siren, cone-in-rain, reduced motion), 390x844 dry vs rain of
   the same staged chase frame, reduced-motion frame, pause
   toggle frame, capture report with seeded-auto samples,
   counts/caps, perf, 0 page errors.
10. Gates: npm test in games/slipline passes incl. new rain
    assertions (seeded auto deterministic + Seattle-only +
    distribution, mode cycle/persist, caps incl. reduced
    motion, audio gain caps/duck, sample kinds complete).
    Headless proves state, not feel; iPhone verdict owed
    post-deploy.

## Checkpoints

- [x] Baseline 390 capture (dry, pre-rain build).
- [x] Weather controller + streaks + wet road/puddles.
- [x] Reflections + spray + audio + toggle UI.
- [x] Contact + dry/rain/reduced evidence, npm test.

## Score history

| Round | Score | P0 | P1 | Summary | Commit |
|---|---|---|---|---|---|
| 01 | 7.2 | 0 | 4 | Fresh reviewer: rain reads at 390 without hiding cone/EXIT/HUD, seeded Seattle-only auto + plain persisted toggle, reduced-motion/caps enforced, ducked audio, 13/13 gates, 0 page errors; P1s puddles saucer-shaped + sheet scale, spray ghost blobs + reflections near-invisible, wet grade subtle alone, iPhone verdict owed. Deploy s20270101-12. | (this commit) |

## Builder round 01 notes

- New module src/07a-rain.js (weather controller + painters);
  draw() hooks in 07-render (wet roads after markings,
  reflections under cones, streaks under cone edge, spray under
  badges), rain audio voices in 04, pause toggle in 08 + index,
  hooks/URL params (?rain=, ?rainSeed=) in 09. Version
  s20270101-12. Sim untouched: grip/detection/AI identical wet.
- Auto: FNV-seeded map+level+local date, Seattle only,
  dry/drizzle/rain/heavy = 25/35/30/10 by construction;
  2027-01-01 L1 = rain, L3 = dry, L5 = rain. Manual on = 0.85
  steady anywhere. Intensity eases 0.22/s in, wetness dries at
  0.07/s so puddles outlive the shower.
- Caps (phone, quality 1): streaks 96, spray 128, puddles 72,
  splashes 36, reflections 14. Adaptive quality sheds from
  frame-time EMA in live play only (bake/pause frames excluded
  after first capture starved counts to quality 0.47).
  Reduced motion: streaks 20 slow, spray 0 + static fans,
  splashes 0, static ripple ring, siren phase held.
- Self-review fixes from captures: rain too subtle at first
  (streak/puddle/reflection/spray alphas up, HUD-band fade
  kept), sample puddles UFO-sized (rescaled to gameplay
  proportion), sheen sample band fixed, wet-road passes cut
  from 7 to 5 and streaks/spray batched after a noisy
  headless draw-cost bench (dry draw swung 143-188ms in
  software canvas; delta unmeasurable, caps are the guard).
- Evidence: contact large + 390, dry vs rain same staged chase
  (87 streaks / 23 puddles / 56 spray / 14 reflections in the
  rain frame), reduced-motion frame, pause toggle cycle,
  seeded-auto + audio-gain samples, 0 page errors.
  npm test 13/13 incl. new rain gate. Local only.

## Honest remainders (builder, pre-review)

- Rain is a render/audio layer: grip, detection and police AI
  do not change in rain (fairness stays identical dry vs wet).
- Auto weather seeds from date + level, not a forecast; it is
  Seattle flavour, not meteorology.
