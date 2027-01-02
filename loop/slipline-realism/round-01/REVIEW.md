# Slipline realism — round 01 fresh review

Reviewer: fresh, evidence only (`round-01/evidence/` incl. baseline
sheets + `capture-report.json`) against `GOAL.md`. BUILDER.md not read.
All sheets 390x844. Capture errors: none.

## Score: 6.8 / 10

| Area | /10 | One line |
|---|---|---|
| Tyres / arches / steering | 9.0 | The steer is fixed. Baseline white outriggers are gone. |
| Proportions | 6.5 | Cars plausible; long vehicles are narrow white slabs. |
| Materials (paint/glass/chrome/plastic) | 6.0 | Darker glass yes; chrome reads as white pinstripe outline. |
| Lighting (beam/pool/underglow/shadow) | 5.5 | No visible headlight pool; shadow is a sharp offset card. |
| Rain reflections / spray | 5.5 | Streaks + puddles yes; spray 0, car reflection not visible. |
| Roads / buildings | 7.5 | No regression vs baseline; cars still sticker against it. |
| Readability at 390px (guardrail) | 8.5 | Cone, player, HUD, EXIT LOCKED all glanceable. |

Verdict: **No P0. Do not ship yet — P1s below are inside criteria
1–4, so round 2 fixes or explicitly rejects each with evidence.**
Tyre criterion itself passes; the round does not reach photographic
because shadow, lighting and rain did not move with the tyres.

## What passes (evidence)

- **Tyres, every model.** All 47 registry models in
  `capture-report.json`: proud 0.7–0.9px (was 3.4–4.1px), section
  thinner (sedan thick 5.0→3.5, policeSuv 6.0→4.1). Autos are the
  only exception at 1.1–1.2px proud (see P2). Visually confirmed on
  both city sheets (14 cities, player+police), traffic sheet, and
  wheel close-ups: dark arch notch over the paint at every axle,
  small rim/hub tick inside the arch, outer face flush with flank.
- **Steering.** `wheel-closeups.png` sedan-steer and SUV-steer front
  pairs are visibly angled, rears straight. Reads at sheet scale.
- **Readability guardrail.** Seattle dry + rain: pink cone edge
  unbroken and obvious, yellow player + ring findable in one glance,
  police light bar/cone colour distinct, HUD and `EXIT LOCKED` /
  `CATCH 78%` legible, nothing realism-side hides them. No P0 here.
- **Dry/wet reflection gate.** Dry graphics reflections = 0, rain
  reflections = 14. Wet-only rule holds in the report.
- **Roads/buildings.** Same Seattle scene as baseline (731m vs 730m),
  no visible regression to baked streets, signs, roofs.
- **Tail lights / plastic.** Segmented red tail bars and black
  valance/rocker read on close-ups (taxi, police SUV, black cab).

## P0

None.

## P1 (fix in round 2 or reject with evidence)

1. **Shadow is a sharp rectangular slab, not a contact shadow.**
   Every close-up/city car sits on a solid offset rectangle protruding
   ~8–18px behind the rear bumper with square corners (grey behind
   Seattle/Toronto police, brown behind Toronto taxi, teal behind
   sedan-steer, red behind fireTruck). This is now the single most
   sticker-like element and contradicts criterion 1's "shadow anchors
   follow the same tyreDims source" — it anchors to nothing visible.
   Fix: soft elliptical contact shadow under the body, offset ≤2px,
   feathered edge, darkest at the four tyre contact patches; no
   rectangle extending past the rear bumper.
2. **Rain spray absent; car reflection not visible.**
   `capture-report.json` rain state: wet 0.85, player speed 32.6, but
   `spray: 0, sprayFans: 0`. The rain frame is the dry frame plus
   streaks and faint puddle ellipses; no reflection under player or
   police, nothing anchored to the inset rear tyres. Criterion 4 is
   unverified, not passed. Fix/evidence: recapture rain at speed with
   spray > 0 fanning from the rear contact patches, and a faint
   mirrored body/light reflection on the wet road under both cars.
3. **Detached floating ticks at the nose.**
   A small white horizontal bar floats ahead of the nose on traffic
   models (convertible, truck, fireTruck, ambulance, limousine,
   pickup) and player taxis; a black bar floats ahead of Seattle/
   Toronto police. If that is the headlight pool/beam, it reads as a
   UI tick, not light: there is no gradient pool on the road ahead of
   player or police in either Seattle frame. Fix: replace with a soft
   light pool attached to the headlight housings, fading forward;
   delete any detached bar. Identity underglow/cone must stay as-is.
4. **Glass sky-reflection is a hard white slash; chrome is outline.**
   Police SUV and taxi windscreens carry a graphic white diagonal
   band (the white wash criterion 2 bans, moved to glass), and the
   beltline is a uniform white pinstripe tracing the whole body, so
   cars read as outlined stickers. Fix: glass reflection lower alpha,
   broken/soft edge, no full-width white band; chrome only on
   beltline/trim segments, toned below paint highlight, not a closed
   outline loop.
5. **Long-vehicle wheels/arches disappear.**
   Bus, truck, fireTruck, limousine on the traffic sheet: tyres merge
   into the shadow slab / body edge, arch cutouts not readable, roofs
   are blank white slabs, proportions too narrow for length. Numbers
   say proud 0.8–0.9px; the eye cannot verify an arch. Fix with P1.1
   shadow, then re-shoot long vehicles large enough that both axles'
   arches and rim ticks are visible; add roof panel seams/vents.

## P2 (backlog, scope freeze)

- Autos (autoRickshaw/autoChennai/autoPondicherry 1.2px, autoDelhi
  1.1px proud) sit just over the ~1px rule. Visually fine on the
  narrow body; tuck 0.2px next time the dims are touched.
- Roof TAXI/POLICE placards are oversized flat white panels — good
  identity, poor realism. Shrink/integrate only if readability at
  390px survives a side-by-side; guardrail wins ties.
- London black cab: round headlights plus white corner tabs read as
  duplicate mirror tabs (criterion 2). One pair only.
- Chennai/Delhi/Pondicherry auto front wheel is hidden behind the
  driver; acceptable top-down, but steering is unverifiable on autos.
- Evidence sheet layout: labels overlap vehicles (truck, fireTruck,
  limousine, several city police), bus is cropped by its cell. Fix
  the capture layout so round 2 evidence is judgeable without crops.
- Evidence gaps vs GOAL: no `npm test` result in evidence (criterion
  5 unverifiable from evidence alone), no parked-car shot labelled,
  no skid-mark anchor shot. Add to round 2 evidence, or state where
  each is proven.

## Round 2 gate

Recapture same six shots + rain-at-speed spray shot. Ship gate per
GOAL: no P0 (already met) and every P1 above fixed or rejected with
measured evidence. Realism score to beat: 6.8; tyre work alone will
not raise it further — shadow, light pool and rain will.
