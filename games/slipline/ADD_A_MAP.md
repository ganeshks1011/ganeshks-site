# Adding a map to Slipline

Slipline maps are data, not code. One pipeline turns an OpenStreetMap crop
into a game map JSON; the game only needs the JSON plus one registry entry.
Seattle ships in the menu; any other city is the same steps.

Pipeline: `osm-to-map.py` (Python 3, stdlib only, in this folder).
Proof outputs: `maps/seattle.json`, `maps/portland.json`, with the printed
validation reports saved beside them as `maps/*.report.txt`.

## The 10-minute version

```sh
cd ~/workspace/police-chase-council

# Option A: whitelist the streets you want (best for a recognisable grid)
./osm-to-map.py --id seattle --name "Downtown Seattle" \
  --bbox 47.6025,-122.3395,47.6105,-122.3290 \
  --streets "Alaskan Way,1st Avenue,2nd Avenue,3rd Avenue,4th Avenue,5th Avenue,6th Avenue,7th Avenue,Pike Street,Union Street,University Street,Seneca Street,Spring Street,Madison Street,Marion Street,Columbia Street,Cherry Street,James Street,Yesler Way" \
  --merge-m 45 --out maps/seattle.json

# Option B: keep whole road classes (fastest for a new city)
./osm-to-map.py --id portland --name "Downtown Portland" \
  --bbox 45.5145,-122.6840,45.5225,-122.6730 \
  --road-classes primary,secondary,tertiary,residential \
  --merge-m 45 --out maps/portland.json

# Re-validate any map later (e.g. after hand-editing levels); exit 1 = broken
./osm-to-map.py --check maps/portland.json
```

The script makes **one** Overpass API query per run (all `highway` ways in
the bbox plus their nodes, proper User-Agent) and filters locally. Do not
loop it over many bboxes back to back; Overpass is a shared free service.
`--from-file saved-overpass.json` replays a saved response offline instead
of fetching (that is how `seattle-osm-raw.json` can be re-run).

## Step by step

### 1. Pick the bbox

`--bbox south,west,north,east` in decimal degrees. Aim for roughly
800–1000 m a side: at Seattle's scale that is 63 nodes / 108 edges, about
1.2 km of road from start to exit. Get coordinates from openstreetmap.org
(right-click → "Show address" shows lat/lon, or read the URL after zooming).
Put the boundary streets *inside* the box: a segment is kept when either
endpoint is inside, so a boundary street keeps its corner intersections
just outside the box instead of ending in dead ends at the crop edge.
Boxes over 3 km a side are refused unless you pass `--allow-large`.

### 2. Choose streets or road classes

- `--streets "Name One,Name Two"`: exact OSM street names, only on
  drivable road classes (primary/secondary/tertiary/residential/
  unclassified/living_street and their `_link` variants). Pedestrian,
  service and cycleway fragments that share a street name are ignored.
  This gives the cleanest, most recognisable grid, but you must spell
  names exactly as OSM does (`1st Avenue`, `Southwest 6th Avenue`,
  `Yesler Way` not `Yesler Street`). A name that matches nothing is
  silently absent; compare the report's street list with your whitelist.
- `--road-classes primary,secondary,tertiary,residential`: no name
  hunting, works anywhere. Risk: freeway ramps (`*_link` is excluded
  unless you list it), bridges, and parkways come along if their class
  matches. Portland's proof map includes Hawthorne/Morrison Bridge edges
  at its east edge for exactly this reason — fine as exits, but check the
  street list in the report for surprises.

### 3. Run it and read the report

The report is the quality gate. Healthy looks like Seattle/Portland:

```
after degree-2 collapse: 96 nodes, 140 edges
merge clusters formed: 13, parallel edges removed: 3
dead-end / off-component nodes pruned: 16
Final: 63 nodes, 108 edges, 784m x 903m, dead ends: 0, oneway edges: 42
Streets (18): ...
  level-1 First Slip: 2 police, ... start ... -> exit ... (1265m by road)
Validation: passed (0 errors, 0 warnings)
```

Check: final node count in the 50–90 range, dead ends 0, the street list
is the grid you meant, every level's start→exit road distance is roughly
1–1.5 km, and validation passed. The map file is only written when
validation passes; errors exit non-zero and name the problem (duplicate
ids, edges referencing missing nodes, disconnected components, unreachable
exits, roadblocks that are not real edges).

### 4. Tune `--merge-m` if the graph looks wrong

Nodes closer than `--merge-m` metres (default 45) merge into one node at
their centroid. This collapses divided roads, dual carriageways and
offset intersections into single junctions. Chaining is possible (A–B and
B–C close, A–C far), which is what you want for a divided avenue.

- Too many nodes / tiny edges / doubled parallel streets → raise it
  (55–65). Watch it does not swallow real short blocks: Portland blocks
  are ~61 m, so 45 is safe there and 65 would eat intersections.
- Intersections merged that should be separate, streets missing →
  lower it (30–35).

### 5. Edit the level stubs (they are data)

The pipeline emits five stubs so a new map is playable immediately:
police 2/3/4/5/6, radio delay `null,2,2,2,1` s (radio update
`null,4,4,4,3` s), interceptor from level 3, one exit on levels 1–3 and
two exits on levels 4–5. Start/exit pairs are chosen far apart by road
distance and different per level. All of it is plain JSON in the map file:
rename levels, move starts/exits to node ids you like (labels in the
report and JSON say which junction each id is), change police counts.

`roadblocks` is always emitted empty — roadblocks are hand-picked, never
auto-generated. Council plan: one warned roadblock on level 4, two on
level 5. Pick edges near (not on) the obvious start→exit route, add them
as `{"from": <nodeId>, "to": <nodeId>}` using an existing edge's endpoint
ids, then re-run `--check`: it verifies every roadblock is a real edge
and every exit is still reachable with the graph as-is. Note `--check`
reachability does not subtract roadblocks; make sure by eye that a
roadblock does not seal the only route to an exit.

### 6. Register the map in the game

Copy the JSON into the game and add **one** entry to the map registry
(the list the menu reads), pointing at the new map data. No game code
changes: rendering, police AI, sight cones and swipe handling all read
nodes/edges/levels from the map. Keep the `attribution` string visible
in-game (OpenStreetMap licence requirement).

### 7. Test

1. `./osm-to-map.py --check <map>.json` passes.
2. Load the map in the game; autoplay / drive each level start→exit once.
   Confirm the exit only opens unseen, the "turn onto <street>" names
   read correctly, and no junction renders as a doubled parallel street.
3. Playtest on a phone at real width: 60–80 nodes is the proven range;
   much denser and junctions crowd the screen.

## Map format reference

```json
{
  "id": "seattle",
  "name": "Downtown Seattle",
  "attribution": "Map data © OpenStreetMap contributors, available under the Open Database Licence (ODbL)",
  "bounds": { "minX": -380.9, "minY": -454.6, "maxX": 402.9, "maxY": 448.8 },
  "nodes": [
    { "id": 0, "x": -108.5, "y": 448.8, "label": "Pike Street & 5th Avenue" }
  ],
  "edges": [
    { "from": 0, "to": 12, "street": "Pike Street",
      "roadClass": "tertiary", "oneway": true }
  ],
  "levels": [
    { "id": "level-1", "name": "First Slip", "policeCount": 2,
      "radioDelaySec": null, "radioUpdateSec": null, "interceptor": false,
      "startNodeId": 0, "exitNodeIds": [61], "roadblocks": [] }
  ]
}
```

- `nodes[].x/y`: local metres, x east, y north, origin at the bbox centre.
  Ids are 0..n-1 in reading order (north→south, west→east). `label` is the
  node's two most common incident street names — a heuristic, fine for UI.
- `edges[]`: undirected for movement. `street` is the name of the longest
  OSM segment in the collapsed chain (mixed-name chains are counted in the
  report). `oneway` is true only when every OSM segment in the chain is
  one-way in the `from → to` direction; divided one-way pairs collapse to
  a single two-way edge. The pipeline preserves `oneway` as data;
  validation and level distances treat the graph as undirected, matching
  game movement. If the game ever enforces one-ways, re-check exits.
- `levels[]`: fully editable, see step 5. `radioDelaySec: null` means no
  radio sharing that level.
- Only these fields are emitted, in this shape. Extra fields you add by
  hand survive `--check` (it ignores unknown fields) but the game may not
  read them.

## How the simplification works

1. Fetch all `highway` ways in the bbox from Overpass (one query).
2. Keep whitelisted streets (drivable classes only) or chosen road classes.
3. Project lat/lon to local metres (equirectangular around bbox centre;
   distortion is negligible at ~1 km).
4. Collapse degree-2 nodes: chains between real junctions become one edge.
   Degree-2 corners created later by merging/pruning stay — they are
   useful turn points.
5. Merge nodes closer than `--merge-m` (centroid position), drop
   self-loops, keep one edge per node pair (shortest of any parallels).
6. Prune dead ends iteratively, keep the largest connected component.
7. Generate five level stubs; validate; write only if valid.

## Troubleshooting

- **Too many nodes (> ~100):** shrink the bbox, whitelist fewer streets,
  drop `residential` from road classes, or raise `--merge-m`. Dense
  European old towns may need the whitelist treatment.
- **Disconnected / validation says N components:** the kept streets do not
  form one grid inside the box (a river, freeway or park cuts it), or the
  whitelist missed a connecting street. The pipeline keeps the largest
  component and reports how many there were; widen the bbox or add the
  connector street. If the final map lost a whole district, that is why.
- **Dead ends in the report:** final dead ends should be 0 (pruning is
  iterative). Dead ends appear in `--check` warnings only for hand-edited
  maps — usually a node whose edges you deleted, or an intentional
  cul-de-sac exit, which is a design choice, not an error.
- **A street is missing:** exact-name mismatch (`Yesler Way`), the street
  is only tagged with a non-drivable class in that stretch, or it fell to
  dead-end pruning because its cross streets were not whitelisted
  (Seattle's Yesler Way is whitelisted but pruned: nothing south of it is
  in the grid, so it has no junctions to keep).
- **Very long edge (> ~200 m):** a cross street was excluded by class or
  name, so the chain ran through. Portland has 237 m edges where a cross
  street's class fell outside the chosen set. Add the street/class or
  accept a long straight — it plays as a fast, exposed stretch.
- **Overpass timeout / 429:** wait and retry once; shrink the bbox. The
  script deliberately makes a single query and does not retry in a loop.
- **Start/exit feel wrong:** they are far-apart by road distance, nothing
  smarter. Edit `startNodeId`/`exitNodeIds` in the JSON and `--check`.

## Seattle: regenerated vs shipped

Shipped hand-built grid (`seattle-grid.json`, untouched): **67 nodes /
108 edges**. Pipeline regeneration (`maps/seattle.json`, same bbox, same
19 named streets — the council log says 20 but lists 19 — `--merge-m 45`):
**63 nodes / 108 edges**, validation passed, all five level stubs
reachable (1.15–1.27 km start→exit). Re-running the pipeline offline on
the cached `seattle-osm-raw.json` gives the identical 63/108, so the
difference is pipeline rules, not OSM drift:

- Edge count matches exactly; the four missing nodes are merge/prune
  decisions. This pipeline chain-merges divided-road junction pairs,
  dedupes parallel edges to one per node pair, and prunes dead ends
  iteratively to zero. The shipped grid keeps 20 degree-2 nodes vs 12
  here, consistent with hand retention of some corner/offset junctions.
- The shipped file's `intersectionNodesBeforeMerge: 156` does not
  reproduce under any obvious variant (this pipeline counts 96 kept
  nodes after degree-2 collapse on the same data); it likely counted a
  different intermediate set. Its exact hand steps are not recorded, so
  63 vs 67 is explained, not eliminated.
- Yesler Way contributes no edges in either version (pruned, see above);
  both maps carry the same 18 streets.

## Honest limits

- Level stubs are geometrically sensible, not playtested: police counts,
  radio timings, roadblock placement and start/exit choices need real
  playtests per map.
- No building geometry: sight-cone blocking by city blocks is a game-side
  approximation from the street grid, not OSM building footprints.
- Labels and collapsed-edge street names are heuristics (most-common /
  longest segment); a rare junction label can name the wrong pair.
- Live OSM changes over time; re-running a command months later may shift
  counts by a node or two. `--from-file` freezes the input if that matters.
- The all-pairs level generator assumes a chase-sized map (tens of nodes);
  it is not built for whole-city graphs.

## Toronto + details update (2026-12-30)
Toronto shipped as second menu city: bbox 43.6435,-79.3965,43.6575,
-79.3775, street whitelist, `--scale 0.68` (Toronto blocks ~149m vs
Seattle ~97m; scale keeps pace/difficulty transferable).
Pipeline now bakes OSM details by default (`--no-details` to skip):
buildings (footprint+levels), POIs (name+category), traffic signals,
street lamps, trees, parks, water, capped/spaced in extract_details().
Maps without details still load (procedural fallback). One-way street
directions: map.onewayStreets {name:[dx,dy]} from OSM oneway tags,
used from level 6. Campaign levels 6-20 generate from any map graph.

## Chennai / India update (2026-12-30)
India ships as Chennai (Anna Salai / Royapettah / Triplicane), matched
to the India theme (kaali-peeli taxi, white SUV police): one Overpass
query cached as `chennai-osm-raw.json`, bbox
13.053,80.256,13.065,80.270, road classes
primary,secondary,tertiary,residential,unclassified,living_street,
`--merge-m 40 --scale 0.75` (61 nodes / 95 edges, 1173x985m,
validation passed, details baked). Post-processed like Toronto:
`themeId:"india"`, `shortLabel:"India"`, `saveKey`, onewayStreets
from OSM oneway edges (soft L6 rule; edge `oneway` itself stays
false so movement is undirected), unnamed residential edges labelled
"Side street", flyover edges renamed to Peters Road, hand-picked
start/exit pairs verified by autoplay batches (straight driver 0%).
Selecting a city in the Map selector always selects its cars with it;
there is no separate car/theme selection.

## Road classes + validation (Bit3+Bit4)
`roadClass: "major"|"minor"` drives the route trade-off (avenue fast/
exposed vs narrow slow/concealing). If a map is <25% minor, classes
are derived from street names (Avenue/Boulevard/Way/Highway = major,
else minor) so the trade-off exists on every map. `validateMap()`
returns `{ok, errors, report}` (node/edge counts, class split, block
stats); it rejects disconnected graphs, one-way traps, unreachable
exits, and roadblocks that seal the last route. `validateAllMaps()`
in the test hooks runs the suite over the registry.

## Pondicherry update (2027-01-01)
14th city: White Town / French Quarter, bbox
11.9275,79.8235,11.9405,79.8375, road classes
primary,secondary,tertiary,residential,unclassified,living_street,
`--merge-m 35 --scale 0.72`. Raw graph was 198 nodes (small colonial
blocks), so the shipped graph whitelists the French Quarter grid
streets offline from that one Overpass response (Goubert Avenue,
Romain Rolland, Mission, Bussy, Bharathi, Rue Saint-Louis, Suffren,
Surcouf, Marine, Mahatma Gandhi Road, Jawaharlal Nehru, etc.),
prunes dead ends and collapses degree-2 same-street chains:
72 nodes / 114 edges, 804x1007m, validation passed. Bay of Bengal
water polygon east of Goubert Avenue, Bharathi Park from OSM parks,
mustard/white colonial facade palette, palm + bougainvillea trees,
cream-mustard auto-rickshaw, Puducherry Police e-challan (PY-01).
`introZoom:true` generalises the Seattle 5s whole-city zoom intro
(frame from map bounds + waterfront, caption from shortLabel).
Homepage default city: saved explicit choice wins; first visit uses
timezone/locale; "Near me" geolocation only on tap, local only.
