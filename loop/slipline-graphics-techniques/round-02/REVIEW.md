# Slipline graphics techniques — round 02 review (fresh reviewer)

Scope: verify round-01 P1 fixes only, plus regressions. Evidence:
`round-02/evidence/` (chase dry/rain, EXIT locked/open, motion
streaks, roughness sheet, reflection on/off, `capture.json`,
`perf-probe.json`) against round-01 before/after frames and
`round-01/REVIEW.md`. Screenshots judged at 390px; no code read,
no code edited.

## Score: 8.0/10 — Verdict: SHIP (deploy gated on iPhone A/B)

Up from 6.5/10 ITERATE. All four P1s are fixed or honestly
evidenced; no P0, no remaining P1. The one round-01 condition
that cannot be closed headless — real-iPhone fps/feel A/B with
`?gfx=0` — remains a pre-deploy gate for the coordinator, not a
reason for another builder round. Do not deploy on headless
numbers alone.

| Axis | R01 | R02 | Why |
|---|---|---|---|
| Honesty of adaptation | 8 | 8.5 | Previously claimed rows now have frames; probe labels match counts. |
| Visible gain | 5.5 | 7.5 | Car gloss kept, EXIT bloom and roughness difference now seen; reflection/streaks real but subtle. |
| Readability | 8 | 9 | Cone, player, HUD, and now world EXIT (both states) all crisp. |
| Perf cost vs gain | 4.5 | 6.5 | Cost cut and measured properly; still a real software-raster cost, GPU cost unproven. |

## P1 verification

1. **Fog — PASS.** Dry frame no longer reads milky: the flat
   rooftop banks that washed round-01 after are gone at a
   glance, facades and cone fill keep their depth, and dry is
   clearly less foggy than rain. Rain keeps a light bank/haze
   layer that suits the weather without flattening the scene.
   Residual: a faint warm haze remains at the dry frame's top
   edge (6 banks still drawn dry) — visible on side-by-side
   comparison with round-01 before, not a readability issue.
2. **Grade wash — PASS, mostly restored.** The pale, lifted
   look is gone: cone red is deep again, shadows and saturation
   are back near round-01 before, split-tone (warm top, deep
   blue/black bottom) is perceptible without lifting blacks.
   Measured on the frames: mean luminance dry 61.7 (before) →
   72.7 (round-01 after) → 66.6 (round-02); median 56 → 70 →
   61. So roughly half the wash remains as intentional tint —
   it reads as grade now, not fade. Bottom-of-frame roads are
   darker but markings/signs stay legible; DOM HUD untouched.
3. **Evidence gaps — PASS, all four framed.**
   - EXIT: world marker in frame both states. Locked = red
     diamond/X with diffuse red halo; open = green ring with
     green glow. Both unmistakable at 390px, bloom sits under
     the signal graphic and does not blur its shape.
   - Motion streaks: at-speed frame (144 km/h dial, streaks
     26) shows faint vertical streaks in the outer thirds;
     player, cone, and centre are clean. Effect is subtle
     enough to be mistaken for rain/fog texture in a still —
     proven present and correctly placed, weak as a feature.
   - Roughness: same-paint sheet shows the intended contrast —
     bus (gloss 0.42) broad dim sheen down the roof, supercar
     (0.98) tight bright flank streak. Models differ in shape,
     so it is not a pure material isolation, but the gloss
     difference is visible and matches the claimed values.
   - Reflection: on/off crop isolates it. Behind the taxi the
     on frame carries a warm vertical smear the off frame
     lacks (mean RGB diff behind taxi +15/+13/+7 vs ~0 in a
     left-side control region). In a single frame it blends
     with the pre-existing red taillight streaks, and at
     gameplay size it will be near-invisible — real, correctly
     placed, subtle. Rain/grain differ slightly between the
     pair, so it is not pixel-frozen, but the control region
     shows that noise is small next to the effect.
4. **Perf probe — PASS with a disclosed gap.** Fixed scene and
   speed (32), one pass stubbed at a time, 60 draws per config,
   counts reset so every label matches its counts exactly
   (stubbed pass reads 0; carFinishes no longer accumulates).
   Module total 10.59ms/draw over a 146.19ms software-raster
   base (+7.3%); post pass down to 1.85ms after dropping
   soft-light. Live run drawMsAvg(cum) 17.46 vs round-01
   before 15.62 / after 18.22 — improved, still ~+12% over
   pre-module in this harness. Bake numbers (wall 8.2s, max
   slice 49.5ms, canvas 54.8MB) land between the round-01
   pair, supporting the harness-variance explanation.
   Gap: per-pass savings sum to 5.52ms, about half the
   10.59ms all-off total, so attribution is still incomplete
   (fixed module overhead the stubs still pay is the likely
   remainder). Builder discloses this; it does not block ship,
   but per-pass numbers should not be quoted as exact costs.

## Regressions

None found. Cone edge/fill, player gloss and TAXI plaque, HUD,
EXIT marker, and traffic-light states all read as well as or
better than round-01 before. Raised EXIT bloom alpha does not
obscure the marker; raised reflection alpha does not obscure
the taxi or GARAGE label; finer grain no longer reads as dirt
on asphalt at 390px. No new halos confuse signal states in
these frames.

## P0 / P1 / P2

**P0:** none. **P1:** none remaining.

**P2 (accept or backlog, none block ship):**

1. Dry fog/grade residual: dry frame still ~+5 mean luminance
   over round-01 before with faint top-edge haze. If Ganesh's
   iPhone read is "still hazy", cut dry banks to 0 before
   touching anything else.
2. Reflection and motion streaks are evidence-proven but
   near-invisible in normal play; they are paying perf for
   screenshot-visible effects. First candidates to cut if the
   iPhone A/B shows a frame cost.
3. Perf attribution gap (parts sum to half the total) and
   live cost still ~+12% cum draw vs pre-module in software
   raster. The iPhone `?gfx=0` A/B decides whether that
   matters; record fps both ways at deploy.
4. Roughness sheet uses different model shapes; a same-model
   gloss sweep would isolate material alone. Cosmetic evidence
   nit only.

## Keep / ship conditions

Keep car finish package, tuned fog/grade, EXIT bloom,
`?gfx=0` switch, honest adapted/rejected labelling. Ship to
coordinator: bump version tag, deploy only after real-iPhone
fps/feel A/B (`?gfx=0` vs on, dry + rain, at speed), and cut
reflection/streaks first if the device shows a cost.
