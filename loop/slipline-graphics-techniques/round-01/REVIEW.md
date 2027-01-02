# Slipline graphics techniques — round 01 review (fresh reviewer)

Evidence judged: `round-01/evidence/` before/after dry + rain chase
at 390px, zoomed car/building crop, `perf-before/after/probe.json`;
`TECHNIQUES.md`; `games/slipline/ASSETS-SEATTLE.md` section 18.
Screenshots only for visual claims; no code read, no code edited.

## Score: 6.5/10 — Verdict: ITERATE

| Axis | Score | Why |
|---|---|---|
| Honesty of adaptation | 8/10 | "Adapted" labels are truthful; WebGL-only originals named as rejected, not faked in copy. Docked: several rows claim a visible effect the evidence cannot show (below). |
| Visible gain | 5.5/10 | One clear win (car gloss/panel detail in crop), one loud change (fog + grade) that reads as wash, the rest sub-visible at gameplay size. |
| Readability | 8/10 | Cone edge, player, HUD untouched in practice. EXIT world marker not in any frame, so that part is unverified, not passed. |
| Perf cost vs gain | 4.5/10 | +17% draw time for a paler frame, and the per-pass probe cannot attribute the cost (below). |

Not SHIP: the two most visible changes (fog, grade) currently
subtract contrast, especially dry. Not CEILING: the lever is plain
tuning (fog/grade strength) plus honest evidence for the invisible
rows. No P0 — signals survive — but P1s block calling this done.

## The 12, judged from the frames

1. **Soft shadows — adapted, barely visible as new.** Car shadow
   was already there; the kerb fringe does not separate from
   existing street-edge darkening in either after frame.
2. **Procedural noise — applied, visible.** Mottling pre-existing;
   new grain speckle is visible in the crop's dark asphalt. At
   390px full frame it is near-invisible; in crop it slightly
   reads as dirt/snow rather than film grain. Acceptable, weak.
3. **Normal-map fake — adapted, weak.** Taxi flank shading is
   plausible in crop but inseparable from clear coat (#7) in a
   still. Needs a turning sequence to prove heading-keyed change.
4. **Roughness — adapted, not evidenced.** Only taxi + police are
   framed; no bus-vs-supercar comparison exists in evidence, so
   per-model gloss variation is a table claim, not a seen effect.
5. **High-poly stand-in — adapted, visible in crop only.** Panel
   shut lines/creases/mirrors read on the zoomed taxi. At gameplay
   size they are a few px and mostly lost under the cone fill.
6. **Ambient occlusion — adapted, weak/counteracted.** Kerb
   darkening may be present, but fog + lifted grade wash the same
   edges back out; net street-canyon grounding is not obviously
   better than before.
7. **Clear coat — adapted, the clear win.** Bright specular band
   and hot streaks on taxi decks/flanks, police paint likewise;
   roof plaque stays clean and TAXI remains legible. Keep as is.
8. **Planar reflection — adapted, not clearly visible.** Counts
   say 2 body reflections in rain, but in the frame the pre-existing
   puddles/streaks dominate; no distinct tinted car-body smear can
   be picked out under taxi or police. Claim outruns evidence.
9. **Volumetric fog — adapted, too visible, wrong in dry.** Milky
   banks sit flat over rooftops top and bottom of frame; top-down
   gives no depth cue, so it reads as haze/dirty lens, not volume.
   In the dry frame it is unjustified: a dry chase should not be
   foggier than the rain chase reads. It also flattens the 2.5D
   facades the game worked to make visible.
10. **Motion blur — adapted, not evidenced.** Paused captures have
    `streaks: 0`; the perf run counts 26 but has no frame. Peripheral
    streaks are unverified visually, including that they stay off
    the player/cone.
11. **Emissive bloom — adapted, subtle, partly unverified.** Small
    halos at lights/siren are plausible in crop; EXIT bloom cannot
    be judged — no EXIT marker appears in any frame.
12. **ACES grade — adapted, visible, currently a wash.** After
    frames are paler: lifted blacks, lower saturation, softer
    night contrast. Split-tone warm/cool is not obvious; the net
    impression is "fog + fade", not filmic. DOM HUD correctly
    untouched.

## Readability

- **Sight cone:** pass. Pink edge stays crisp over fog/grade in
  dry and rain; red fill slightly paler after, still unambiguous.
- **Player:** pass. Yellow taxi pops, TAXI plaque clean, gloss
  helps rather than hurts.
- **HUD:** pass. DOM, untouched, fully legible both frames.
- **EXIT:** unverified. Only the HUD "EXIT LOCKED" chips are in
  frame; the world EXIT marker (and its bloom, locked vs open)
  appears in none of the six screenshots. Do not claim this axis
  passed until a frame contains it.

## Perf cost vs gain

Headless software raster, deltas only (builder states this plainly,
credit for that):

- Frame p50 166.6 → 183.3ms (+16.7ms, one rAF quantum, +10%);
  p95 183.4 → 200.1ms; fps 6.0 → 5.3.
- `drawMsAvg` 15.62 → 18.22ms (**+2.60ms, +17%**) — the least
  quantized number here, and it is not small.
- In-session probe: all-on p50 166.7 vs all-off 133.3ms
  (+33.4ms, +25%) — worse than the before/after delta, so the two
  measurements do not agree on cost.
- Canvas 54.8 → 54.9MB (+0.775MB gfx sprites) is fine.
- Bake wall time 6.6s → 10.0s and max slice 39.3 → 65.9ms in the
  after run: possibly harness variance, but unexplained in GOAL.md.

The probe cannot attribute cost per pass: labels say
"world-off (fog+bloom+grade)" yet counts still show fogBanks 9,
blooms 2, gradeFills 1; "ground-off" still shows aoEdges 46 and
reflections 2, and carFinishes jumps to 424 (accumulated, not
per-frame). Speeds vary 25.4–40 across rows and samples are
29–40 frames, so rows are not comparable. Conclusion supported by
evidence: the module costs real frame time in software raster,
dominated by something in the fog/grade family; which pass, and
what a GPU phone pays, is unproven. Paying +17% draw for the
current washed look is a bad trade; paying it for tuned fog/grade
plus car gloss might be fine — that is an iPhone A/B (`?gfx=0`)
decision, still owed.

## P0 / P1 / P2

**P0:** none. Cone, player, HUD readability survive.

**P1 (fix before ship):**

1. Fog in dry: cut dry fog alpha to roughly a third of current
   (or rain/night only) and reduce rain fog ~40%; recapture dry —
   it must not read foggier than before at a glance.
2. Grade wash: restore black point/contrast; after frame should
   match before-frame punch in shadows while keeping split-tone.
   Judge side by side, not by alpha numbers.
3. Evidence gaps: capture (a) EXIT marker in frame, locked and
   open, bloom on; (b) at-speed frame showing peripheral streaks
   with centre clean; (c) bus vs sports/police gloss for roughness;
   (d) wet reflection crop where the body smear is identifiable.
   Until then rows 4, 8, 10, 11(EXIT) stay "claimed, not shown"
   in TECHNIQUES.md wording.
4. Perf probe redo: fixed scene/speed, counts reset per pass so
   labels match counts, longer samples, report drawMs per pass
   alongside rAF. Then real-iPhone fps A/B with `?gfx=0` before
   deploy; explain or re-measure the bake wall-time jump.

**P2:**

5. Grain speckle in crop reads slightly as dirt on asphalt;
   smaller/finer or lower alpha.
6. Before/after not pixel-matched (player pos, 532m vs 529m,
   traffic-light phases, slight camera shift). Close enough for
   judgement, not for diffing; freeze state exactly next round.
7. Bloom halo around the red traffic light in crop could be
   mistaken for a signal state ring; keep halos off traffic
   lights or clearly smaller than the lamp.

## Keep

Car finish (#3/#5/#7 as one package), cone/player/HUD layering
discipline, cached-sprite/no-shadowBlur approach, honest
adapted/rejected labelling, `?gfx=0` A/B switch. Tune fog/grade,
prove the invisible rows, re-probe — then this can ship.
