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
