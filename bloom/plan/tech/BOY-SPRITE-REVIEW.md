# Boy sprite proportion review — 2026-12-27

Image: `tests/visual/card-boy.png` (build b20261227-2 card).
Boy sprite: 49x68px.

## Gemini

Channel/model: Gemini API, `gemini-3.5-flash-lite`, registered
`custom.google-gemini` connector. One request, succeeded.

Scores: idle 5, walk east/west 4, walk north 0, walk south 3,
sow 3, water 4, harvest 1, celebrate 0, sleep 5.

Concrete findings applied:

- Basket rim 50px wider than boy: shrink to 24–28px; body
  46x33px to about 22–25x18px; floating crop down about 60%.
- Celebrate straight thick blue rods, no elbows/hands/shoulder
  attachment: articulated bent arms, hands radius 3–4px.
- Walk north black block + blue rectangle placeholder: redraw
  rounded hair, neck, tapered jacket back, resting arms/hands.
- Seed packet cereal-box scale: about 10x14px, one hand.
- Water stream reads as polygon: 3–4 descending blue/white
  droplets curving from spout.
- East/west too similar; face detail dissolves at mobile size.

## ChatGPT

Not completed in this subagent run: ChatGPT review needs the
live signed-in browser (chat.com), which generic subagents cannot
operate. No silent fallback was used. Parent agent to run the
ChatGPT screenshot review and fold in any further fixes.

## Fixes in code

- Basket 28x18px, offset 15px, handle apex at hand height,
  woven rows/stakes/rim kept at readable density.
- Fly crop 18px wide resting at basket rim.
- Celebrate bent arms: shoulder (±6,-36), elbow (±13,-45),
  hand (±18,-55), sleeve 4.4px, skin forearm, hand radius 2.7px;
  narrow jacket front covers resting profile arm.
- Seed packet 12x16px at waist.
- Water stream six blue/white droplets on a falling arc.
- Walk-north rounded hair/neck/tapered back/resting arms.

## ChatGPT review fixes — applied build b20261227-4

Review points (parent-run ChatGPT screenshot review, folded in
2026-12-27) and disposition:

- Walk north: torso same width as side sprite, no blue rectangle.
  Back jacket x -13..7 tapered/shaded with seam, belt, resting
  arms/hands, hair back, stride boots. Also repainted the flat
  blue patch in `gardener-empty.png` (can-removal leftover) as
  shaded jacket sleeve with seam/cuff/speckle.
- Celebrate: wide V, both hands above hat (span 54px, hands
  y=-76 vs hat top -68), bent elbows, fingers; whole body jumps
  (sprite + arms overlay move together); feet separated, toes out.
- Walk east/west: stride legs/boots separated along travel,
  alternating lift; nose + eye point the facing way.
- Walk south: white chest shape removed; jacket placket/buttons,
  two eyes, nose, smile, arms at sides, stride boots.
- Harvest: basket closer to hand (offset 15->12, width 28->26),
  arm + fingers gripping handle apex, woven texture kept,
  fruit -25% (18->13.5px) resting inside the rim; fly-crop
  landing point updated to match.
- Sow: fingers grip packet edge; other arm down-forward planting
  gesture, open hand, seeds falling to soil.
- Water: sleeve + fingers grip can handle; stream leans out from
  spout then falls, splash at landing. Can only while watering.
- Sleep: head/body tilt 0.18rad, body 3px lower, squash 0.92,
  drooping fringe, closed eye.
- Consistent hat/torso width and dark outline across overlays.

Verification: gallery `tests/visual/card-boy.png` regenerated,
component visual matrix green. Real-iPhone feel check still owed.
