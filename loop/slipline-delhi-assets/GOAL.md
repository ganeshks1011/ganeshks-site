# Slipline Delhi assets (city 3/13, Toronto/Mumbai template)

Goal: Delhi reaches Toronto/Mumbai-style per-city identity:
whole-city top-view 5s zoom intro (Yamuna east + bridges, Ring
Road / Outer Ring Road loops, Connaught Place concentric circles
+ radials, Kartavya Path axis, Lutyens green south, Old Delhi
north-east, ridge west), true-form/true-site landmarks (CP
colonnade rings + Central Park in-graph; India Gate arch on its
axis SE backdrop, Rashtrapati Bhavan + Parliament generic west,
Red Fort NE by the Yamuna), iconic green-yellow auto, Delhi
Police white PCR MPV (red/blue stripes, generic, no crest), IRC
signs, Lutyens/colonial archetypes, metro lines as render-only
graph edges + trains, DTC/cluster buses render-only. Original
procedural art only, no logos/crests, OSM attribution stays.
India Gate is never placed inside CP (ASSETS-DELHI P0).

Mode: capped goal loop, max 3 rounds / 90 min, no-P0 ship gate,
local verify each round, deploy once at end, verify live once.
Builder is depth-2 and cannot spawn a reviewer: builder evidence
is labelled builder self-check; independent reviewer owed to
coordinator. Concurrent lanes in repo (music in 08, audio gates,
verge/bloom/slipline-3d): stage own files/hunks explicitly only.
Version claimed for this lane: s20270101-23 round 1;
s20270101-25 round 2 (reviewer 6.2 P0/P1 fix). Deploy = push main
once after local 390px + npm gates, then live MD5/version check.

Lessons applied (Toronto/Mumbai rounds): landmarks opaque at all
zooms on their true site (no LOD fade on the subject), backdrop
fabric organic jitter/variance (no checker/grid), signs culled
small/off-road/never on greens, no green direction boards,
taxi/police readable at gameplay scale (flank bands post-glass),
caption pill clear of landmarks (frame bottom is fabric/Yamuna),
no POI labels, intro-mid backdrop continuity to gameplay scale.

Acceptance (round 1):
- Delhi introZoom on, 5s, caption DELHI, backdrop plate with
  Yamuna/bridges/ring roads/CP circles/Kartavya axis/landmarks/
  metro edges, LOD cross-fade like Toronto/Mumbai, bake <64MB.
- CP colonnade rings + Central Park + Rajiv Chowk metro
  entrances in scene; India Gate bespoke arch (42m, stepped
  piers, no dome, hexagon plaza, canopy east) SE backdrop;
  Rashtrapati dome+wings, Parliament circular colonnade generic,
  Red Fort red-sandstone walls/bastions/gate NE. No labels.
- Auto: yellow canopy roof dominates, green lower flanks proud,
  black rear soft-top band, single headlight, yellow plate,
  1-cyl engine spec; police white PCR MPV, red+blue flank
  stripes, POLICE roof + 112, red/blue bar, no crest; km/h.
- IRC signs: shared blades/signals/one-way/no-entry/STOP plus
  Keep Left, GIVE WAY, 40, No Parking, bus/auto/metro flags;
  class-name streets (residential/tertiary) never on blades.
- Archetypes on for Delhi (cpColonnade/lutyensStone/
  delhiMarket + shared), broadleaf avenue trees not conifers.
- Metro render-only graph edges (Yellow/Blue/Violet) + trains,
  green DTC + orange cluster bus on Janpath/Outer Circle,
  fade near player, sim untouched.
- npm test green; 390px screenshots intro/gameplay/landmark/
  car/police; no Seattle/Toronto/Mumbai/other-city regression.

## Score history
- Round 1: builder self-check 7.0/10, no P0 (independent
  reviewer owed to coordinator), s20270101-23, gates 18/18 in
  shared worktree (17 + Delhi; music lane test also present),
  evidence round-01/evidence/01..10-390.png. Fixed in-round:
  metro train through Central Park (elevated segments only,
  underground dashed edge at CP), India Gate hexagon slab,
  Red Fort stadium read, CP ring tone/segmentation, caption
  frame shift, bake slice yield per fabric column. P1 backlog:
  detail-fabric checker read west of CP at intro (same as
  Mumbai shipped), CP rings pale at gameplay, bake slice
  wall-time variance headless, iPhone verdict.

- Round 2: reviewer 6.2 P0/P1 fix, builder self-check 7.2/10,
  no P0 remaining by builder read (independent re-review +
  iPhone owed), s20270101-25, evidence round-02/evidence/
  01..11-390.png. P0: India Gate two stepped piers + open arch
  slot on Kartavya axis, no TV rectangle/dome, canopy pillar
  ring; Rashtrapati central block + N/S wings + courtyards +
  dome/chhatris, Parliament ring r44 courtyard/central hall,
  NO central dome, smaller scale; intro frame w2100 axis ends +
  Yamuna inside frame, backdrop fabric trees/warm district
  tones, mid-zoom Delhi archetypes only (Seattle retail/service
  leak culled, cp44/lutyens28/market68), warm fallback fabric,
  avenue trees from mid-dive. P1: Central Park canopy/paths/
  fountain (no target rings), Red Fort charbagh/pavilions/
  mosque domes/Lahori gate, signs readable cull (blank blades
  culled, text on 3 nearest junctions, Delhi signs street-scale
  only, signals 168->55 OSM/major-major), auto len .74/wid .80,
  metro train + bus framed on vehicle in evidence (09/11).
  Bake max slice ~57ms headless fabric (variance; yields every
  12 rows), backdrop 3.4MB. Gates 18/18 shared worktree
  (music lane uncommitted in 08/gates, not staged).

## Backlog
- Winter fog/smog tuning; nakabandi barricades; two-wheeler /
  e-rickshaw traffic; hawker props; iPhone fps/feel verdict.
