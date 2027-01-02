# Slipline blockers2 — independent review

Evidence only: `BUILDER.md`, before/after 390px screenshots,
`capture-after.json`, `seam-metric.json`, Sydney JSON, poster/contact
sheet, `npm-test.log` (44/44). No code edited. No device verdict;
headless/sim scores are not Ganesh's iPhone thumb.

## Scores

| Area | Builder | Reviewer | Verdict |
|---|---:|---:|---|
| Sydney tuning | 8.0 | **7.7** | Real fix, thin sample |
| Fabric seam | 8.0 | **6.8** | Plan variety real; seam still obvious, metric regressed |
| Tokyo / Chennai identity | 7.8 | **7.0** | Gameplay signs carry it; district identity faint |
| Car materials | 8.2 | **7.8** | Better glass/paint; dark cars still flat |
| Reviewer P0 fixes | — | **7.6** | Toast/homepage/poster pass; separation+cone improved, not closed |
| Overall | — | **7.4** | Ship-able increment, not 9, two P1s open |

## Sydney — 7.7

Diagnosis is convincing: L2/L4 `null` overrides inheriting full
pressure explains 25%/0% and the inversions. After: 83.3 / 66.7 /
58.3 / 50.0 / 25.0% — monotonic, all in band, medians 90.4 / 69.9 /
74.6 / 70.0 / 73.7s. That is the right shape.

Caps: 12 runs/cell = one run = 8.3pts, so L2-vs-L3 (66.7 vs 58.3) is
a single run and monotonicity could flip on reseed. Per-seed spread
is wide (L5 50/0/25, L1 100/50/100). L1 median 90.4s with p90 118s
is long for an opener; L2 unseen-escape 25% vs L1 0% is odd.
L3 detect cliff (0.45→75%, 0.52→41.7%) means 0.50 sits near an edge.
Needs a larger-n confirmation run (≥36/cell) before calling Sydney
done, and device feel is unproven.

## Fabric seam — 6.8 (P1)

Builder is honest that the pixel metric did not improve; it actually
regressed in all three cities: edge ratio Delhi 0.595→0.589,
Bengaluru 0.220→0.208, Paris 0.532→0.525 (far band relatively
*less* detailed), luminance delta mixed. Plan stats (width CV 0.41,
merge .123, split .125, street .187) prove parcel variety exists in
the plan, but screenshots are the gate: Delhi/Paris/Tokyo district
shots still show a hard horizontal/vertical boundary between a
uniform square-tile far field and the detailed centre. At 390px the
far field reads as graph paper, especially Delhi top/bottom bands
and Paris top. Merged/split parcels are not legible at this scale.
Also `capture-after.json` reports identical fabric stats for every
city — that is a shared-plan probe, not per-city evidence.
Fix direction: fade/blend LOD by distance (alpha/value ramp across
the seam band) and raise far-band edge energy (roof detail, value
variance) rather than only reshaping parcels; re-measure until edge
ratio moves toward 1, not away.

## Tokyo / Chennai identity — 7.0 (P1)

Gameplay scale is genuinely identifiable: Tokyo Japanese street
signs, bus-stop board, 110 police; Chennai blue direction boards,
auto, LIC label. But that strength largely pre-existed. The new
district-scale work is too faint: Tokyo neon fins read as scattered
coloured specks/dots, not vertical sign fins, and most of the frame
is generic grey fabric; Ginza clock/label does the identity work.
Chennai stepped terracotta tiers are barely discernible at district
scale (pale squares, orange tint top band); blue board band is not
visible in the district shot. Chennai gameplay also has overlapping
street labels (`GENERAL PATTERS RD` colliding) and a bus overlapping
the police car visually. Identity needs bigger, fewer, higher-
contrast district motifs, not more small detail.

## Car materials — 7.8

After sheet (48 models) reads well: glass gradient + diagonal sky
bands, chrome frames, alloy/sidewall, deeper contact shadow, TAXI/
POLICE plaques legible, no white slash across glass, beltline gate
respected (revert was correct). Caps: several dark models (sedan,
suv, limousine, blackCab) still read near-flat black with little
paint falloff; headlight pools on the sheet look bent/zigzag rather
than attached cones (may be sheet layout, but it is the evidence
given); autos are tiny and low-detail vs cars. Before sheet is
broken (most models missing/mislabelled), so before/after material
delta cannot be verified from evidence — after state only. After
sheet labels clip at right/bottom edges.

## P0 fixes — 7.6

- **Stale toast: PASS.** Root cause named, `clearToast()` in
  startLevel/expiry/toMenu, recapture `toastOn:false` empty text in
  both traffic states, gated in tests.
- **Body separation: IMPROVED, not closed (P1).** Joint oriented
  relaxation is the right fix and caterpillar bodies are now distinct
  vs merged before; oriented clearance +0.39m worst pair. But 0.39m
  is hairline — in the after shot taxi/police still visually touch/
  overlap via shadows and the cluster reads as one mass at speed.
  Traffic clean/yield: contact false, gaps 1.95/2.79m, bodies side
  by side — pass.
- **Cone blob: IMPROVED, P1 not P2.** Stack alpha scaling helps, but
  after caterpillar still has a saturated red wash flooding the
  whole road segment and intersection, obscuring lane markings and
  the cars' surroundings. It dominates the frame.
- **Homepage: PASS.** Paris taxi preview in its own row, no overlay
  on hero, dead gap 181→76px, locked numbers/locks clearly readable
  in grid shot (opacity .62, `#aebdd2`). Minor: hero still shows
  Seattle POLICE/TAXI art while Paris is selected — confusing, P2.
- **Poster EXIT: PASS.** 118px ring + pill on the police→taxi
  diagonal, legible at 231px thumbnail, animated phases keep it.
  Contact sheet header text is evidence-only, not in poster.

## P0 / P1 / P2

**P0:** none found in evidence. Tests 44/44 including new blockers2
gate; no crash/blank states in captures.

**P1**
1. Fabric seam still a hard LOD boundary in every district shot;
   seam metric regressed in 3/3 cities. Blend/ramp + far-band detail.
2. Cone stack wash still saturates road/intersection in 4-police
   caterpillar; separation clearance only +0.39m, cluster reads merged.
3. Tokyo/Chennai district identity too faint at 390px; motifs need
   scale/contrast, not density.
4. Sydney confirmation: n=12/cell, L3 detect cliff, L1 p90 118s.
   Larger-n sim + device run before closing.

**P2**
1. Dark car models flat black; headlight pools bent on sheet;
   before-sheet evidence broken, after-sheet labels clipped.
2. Homepage hero art (Seattle) mismatches selected city (Paris).
3. Chennai overlapping street labels; bus/police visual overlap.
4. Identical fabric stats per city in capture JSON — probe, not proof.
5. iPhone fps/feel, Sydney difficulty feel, seam at real size: owed.

## Verdict

Honest builder report — self-scores are ~0.3–1.2 high, fabric most.
This is a solid 7.4 increment with no P0; do not claim 9 or
"seam fixed / identity fixed" until P1s 1–3 move in screenshots and
Sydney survives larger-n + device.
