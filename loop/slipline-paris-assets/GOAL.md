# Slipline Paris assets (city 10/13)

Goal: Paris reads as Paris top-down at 390px without labels:
Seine + islands + bridges south, generic Eiffel lattice SW,
Arc twelve-avenue star W, Sacre-Coeur N, Bastille E,
Republique NE, Louvre W, Notre-Dame on Ile de la Cite,
Pompidou pipes + Hotel de Ville pavilions + Place des Vosges
in/near the Marais graph. Original procedural art only; no
RATP/Police Nationale logos, crests, brand shopfronts or
satellite tiles. OSM attribution stays.

Vehicles: iconic dark sedan taxi, white TAXI roof sign, green
free dot, tariff lights, French plate; Paris police white
hatch, thick blue band + thin red line, blue POLICE, blue bar
only, no crest. Note: ASSETS-PARIS.md records the current
grey Police Nationale livery; the white/blue/red scheme here
follows the explicit brief for this pass.
French signs: blue enamel plaques, sens interdit, sens
unique, cedez-le-passage, STOP, priorite a droite, 30,
blue P, Metro Guimard-form entrance (generic METROPOLITAIN).
Markings: passage pieton, shark teeth, STOP legend, BUS
couloir, green piste cyclable, 30 roundels, blue bays.
Haussmann: limestone facades, zinc mansard roofs, dormer/
chimney rhythm in backdrop fabric; archetypes
haussmannImmeuble / hotelParticulier / maraisStoneHouse /
cafeFrontage, no other-city leak.
Seam/cull from the start: 128m detail feather, detail ground
#504a44 matched to backdrop, detail cross-fade at city
altitude, signs street-scale only and never on Seine/
islands/Vosges/gardens (parOnGreen), filler culled off
water/green/landmarks, landmark screen-px cap.

## Score history
- Round 1: builder self-check 7.0/10. Gates 29/29.
  Backdrop bake 2.2MB, 12 slices, max 76ms, done.
  Archetypes haussmann 21 / hotel 58 / maraisStone 36 /
  cafe 45 / generic 10; filler haussmann 433 / cafe 288 /
  maraisStone 206 / hotel 203 / generic 84.
  Furniture stop 5 blade 100 signal 85 oneWay 36
  doNotEnter 18. Intro hold p=0.03, mid p=0.54.
  Fixed during capture: Paris missing from detail cross-fade
  list (seam rectangle), Pompidou pipe glare muted.
  P1 remaining: Eiffel small at hold (bottom-left, caption
  covers Champ de Mars), dome landmarks read as target
  icons on slabs, street roofs darker than zinc ideal,
  headless perf 6.4fps under load (draw-bound check owed
  on idle machine).
  Independent reviewer + Ganesh iPhone verdict owed;
  builder self-check only, depth-2 cannot spawn reviewer.
- Round 2 (reviewer round 1: 5.7/10 FIX-FIRST): P0-1 Eiffel
  tiny gold spider -> screen-space tapered lattice silhouette
  (own scale floor 0.62, splayed legs, two platforms, cross-
  hatch, arched skirt, SE shadow wedge, Champ de Mars lawn),
  backdrop Eiffel 2.2x with lattice/platforms/shadow, intro
  frame y -100 so tower clears PARIS caption. P0-2 target-ring
  slabs -> rings killed everywhere; Pompidou pale roof with
  muted edge tubes only (132x82 cap), Hotel de Ville/Louvre
  slate pavilion roofs + courtyard + window rhythm, domes
  single ribbed disc (shrunk round 2b) + finial on inset roof,
  Notre-Dame louvre slits. P0-3 brown/green container fabric
  -> zinc slate majority, cream limestone parapet stroke on
  every backdrop block, ground #5f5c55 seam-matched, fabric
  alpha up. Landmark scale floor 0.34. Garage P markers
  shrink at district zoom (shared). Builder self-check
  7.2/10: Eiffel/Pompidou/Hotel read without filename at
  hold, fabric zinc-and-cream; domes still icon-adjacent at
  district zoom (P1). Gates 31/31 with Dubai (rain/graphics
  lane WIP flaked 1 unrelated test on rerun). Backdrop
  2.2MB, 9 slices, max 57ms, done. Intro hold p=0.030,
  mid p=0.540, exact-p capture. Headless draw 16.5ms avg
  under load; iPhone fps owed. Independent reviewer rescore
  + Ganesh iPhone verdict owed; builder self-check only.
