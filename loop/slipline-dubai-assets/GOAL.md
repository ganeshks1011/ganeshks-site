# Dubai city 12/13: Business Bay / Downtown edge

Goal: Dubai reads without a label at 390px: Burj Khalifa
needle over its lake, turquoise Dubai Canal (Creek extension)
sweeping SW through Business Bay with promenade + bridges,
glass/sand/white supertall fabric on podiums, elevated metro
+ Sheikh Zayed Road wall on the west backdrop edge, bilingual
Arabic/English green signs, gold supercar player, white/green
Dubai Police supercar (tourist-patrol form used as pursuer:
labelled fantasy deviation per brief), blue-only police lights.

Geography (ASSETS-DUBAI.md): existing graph
dubai-business-bay, 61 nodes / 99 edges, 1526x1289m. Burj at
true in-graph site (258,269) level 163, lake SE of it, mall
podium east, souk domes, opera dhow wedge, Opus void cube +
O-14 perforated shell + Executive Towers in Business Bay,
Tolerance Bridge on the canal, Creek bend NE backdrop only.
Out-of-crop icons omitted (Museum of the Future, Burj Al Arab,
Palm, Frame, Ain Dubai). No operator/police logos or crests,
no car badges, no brand shopfronts, no satellite tiles.
OSM attribution kept.

Systems: OSM road classes normalised in engine
(primary/secondary -> major, tertiary/residential/
unclassified/living_street -> minor); introZoom + portrait
frame 2050x4100; backdrop bake sand ground #62543f seam-
matched to detail layer/theme, 128m feather, detail
cross-fade; filler/signs culled off canal/lake/Creek/metro/
SZR/Burj (dubOnGreen); landmark scale floor 0.4, Burj own
screen-space needle scale floor 0.66. Archetypes
glassSupertall / sandPodiumTower / whiteShellTower /
mallPodium, Dubai-only, no other-city leak. Right-hand
traffic, kmh. Ambient: metro trains, canal abras, city bus,
cream taxis (red/yellow operator roofs), white SUV.
Markings: red/white kerbs, BUS/TAXI lane text, 60 roundels,
yellow box junctions, zebras, give-way double dashes.
Signs street-scale only: bilingual blades + guide signs
(Downtown/Business Bay/Dubai Mall/Canal/Burj Khalifa),
60 with Arabic-Indic ٦٠, STOP قف, give way, no entry,
blue mandatory, parking P, generic red metro M roundel,
TAXI أجرة, CAMERA رادار. Chip/blade English via streetEn
map; OSM class words never player-facing. Shared English
blade layer suppressed for Dubai (own bilingual layer).

Acceptance: validator ok, backdrop <=2.6MB done, gates green,
exact-p intro capture, Burj/lake/canal/Business Bay/metro/
signs/cars identifiable in 390px frames without filename,
independent reviewer rescore + Ganesh iPhone verdict
(including Arabic RTL canvas rendering + fps) owed.

## Score history
- Round 1: builder self-check 7.0/10. Gates 31/31 (rain/
  graphics lane WIP in shared worktree flaked 1 unrelated
  test on rerun; Dubai test itself green). Backdrop 2.2MB,
  7 slices, max 65ms, done. Furniture blade 73 signal 64
  oneWay 20 doNotEnter 12 turnOnly 30 stop 2 parking 50,
  junctions 61. Intro hold p=0.063, mid p=0.577.
  Fixed after first capture: filler generic carpet 1237 ->
  archetype level/area gates lowered + mall weight cut;
  ground darkened #6e604a -> #62543f seam-matched; Creek
  blob shrunk NE; backdrop Burj target rings shrunk/darkened;
  mall podium + souk domes shrunk; shared English blade
  suppressed. P1 remaining: backdrop fabric still beige-
  container adjacent at hold, metro/SZR only west-edge hint
  in portrait frame, mall podium slab at district zoom,
  headless draw 23.3ms avg under load. Independent reviewer
  + Ganesh iPhone verdict owed; builder self-check only,
  depth-2 cannot spawn reviewer.
