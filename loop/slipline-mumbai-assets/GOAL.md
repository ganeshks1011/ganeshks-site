# Slipline Mumbai assets (city 2/13, after Toronto template)

Goal: Mumbai reaches Toronto/Seattle-style per-city identity:
whole-city top-view 5s zoom intro (peninsula, Arabian Sea west,
harbour east, Marine Drive arc + Queen's Necklace, Bandra-Worli
Sea Link, Bandra), true-form landmarks (Gateway + generic Taj
silhouette at Apollo Bunder backdrop, CSMT, Rajabai, Horniman
Circle, Flora Fountain, Oval Maidan), kaali-peeli taxi correct
colours (black lower, yellow roof), Mumbai Police white SUV
(yellow/blue checkered + red stripe, generic), IRC signs,
art-deco/colonial-gothic/highrise/chawl archetypes, local trains
+ BEST buses render-only. Original procedural art only, no
logos/crests, no auto-rickshaws in Fort, OSM attribution stays.

Mode: capped goal loop, max 3 rounds / 90 min, no-P0 ship gate,
local verify each round, deploy once at end, verify live once.
Builder is depth-2 and cannot spawn a reviewer: builder evidence
is labelled builder self-check; independent reviewer owed to
coordinator. Concurrent lanes in repo (traffic/audio/verge/
bloom/slipline-3d): stage own files/hunks explicitly only.

Acceptance (round 1):
- Mumbai introZoom on, 5s, caption MUMBAI, backdrop plate with
  peninsula/Arabian Sea/harbour/Marine Drive/Sea Link/Bandra/
  rail bands/CSMT/Gateway, LOD cross-fade like Seattle/Toronto,
  bake canvas well under 64MB.
- Gateway bespoke plan (dome, 4 turrets, arch, jetty) SE harbour
  backdrop, generic Taj dome silhouette no logo, CSMT Gothic
  dome+shed north, Rajabai, Horniman ring, Flora, Oval in scene,
  no markers/labels.
- Kaali-peeli: black bonnet/boot/flanks, yellow roof/pillars,
  notchback sedan, yellow plate, 4-cyl; police white boxy SUV,
  yellow/blue checkered band + red stripe, POLICE roof, light
  bar, no crest; km/h slip/HUD unchanged.
- IRC signs: shared blades/signals/one-way/no-entry/STOP plus
  Keep Left blue disc, GIVE WAY, 40 red-ring, green direction
  boards, red bus-stop flags, P parking.
- Archetypes on for Mumbai (artDeco/colonialGothic/chawl/
  mumbaiHighrise + shared), palms/rain trees not conifers.
- Local trains (purple/white generic EMU) on rail bands + red
  BEST-style bus on major streets, render-only, fade near player.
- npm test green; 390px screenshots intro/gameplay/landmark/
  car/police; no Seattle/Toronto/other-city regression.

## Score history
- Round 1: builder self-check 7.2/10, no P0 (independent
  reviewer owed to coordinator), s20270101-20, gates 17/17,
  evidence round-01/evidence/01..10-390.png. P1 backlog:
  backdrop fabric regularity, Horniman sign clutter, CSMT shed
  plainness at gameplay scale, bake slice wall-time variance
  headless (58ms max, contention), iPhone verdict.
- Independent reviewer: 5.6/10, gate fail (P0 list in
  round-02/REVIEW.md).
- Round 2: builder self-check 7.1/10, no P0 from reviewer
  list, s20270101-22, gates 17/17, evidence
  round-02/evidence/01..10-390.png. Fresh independent
  reviewer + iPhone verdict owed to coordinator.

## Backlog
- Monsoon mode; nakabandi barricades; two-wheeler traffic;
  hawker/footpath props; iPhone fps/feel verdict.
