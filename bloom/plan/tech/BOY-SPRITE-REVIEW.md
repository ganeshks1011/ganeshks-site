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
