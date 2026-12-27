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

## Gemini rescore of revised card — build b20261227-6

ChatGPT blocked: upload limit, about 23h (parent-reported
2026-12-27). No ChatGPT review this round; not silently replaced.
Gemini API `gemini-3.5-flash-lite` reviewed the b20261227-5
`tests/visual/card-boy.png` in one request.

Scores: idle 5, walk east 6, walk west 6, walk north 7,
walk south 5, sow 5, water 7, harvest 6, celebrate 2, sleep 4.
Overall 5.3/10.

Applied:
- Celebrate arms were ~45px on a 68px boy: hand span 54→36px,
  hand y -76→-62, elbow (±12,-49); total arm ~34px, hands beside
  the hat. Legs boot x ±12→±8, hip ±5→±4 (no 70-degree splay).
- Harvest basket grounded 2px: rim y -22→-20, handle top
  -34→-32, fly-crop y -24→-22; grip fingers shortened so they
  do not clip the rim.
- Sow packet down 2px into the gripping hand; seed dots now
  fall on a gravity curve, not a straight line.
- Water stream starts at the spout (x 24→22) with a shorter
  arc landing x=44, splash aligned.
- Idle resting hand 2px lower. Sleep "z z" darker navy with a
  cream outline, 15px, readable on green.

Rejected as misreads of the card: walk-north "backpack strap"
(there is no backpack), idle "hand-to-mouth" (arm rests at his
side; the face overlay sits under the brim), walk-south "0px
arm swing" (arms already swing ±2.4px opposite the stride).
Kept unchanged per review: palette, 49x68 footprint, hat,
tool silhouettes, light direction, can only while watering.

Second Gemini upload (actual `card-boy.png` image input,
`gemini-3.5-flash-lite`) rescored the revised card: idle 5,
walk east/west 4, walk north 6, walk south 5, sow 5, water 7,
harvest 6, celebrate 2, sleep 5, overall 4.9/10. Its px claims
do not match the code (basket is 24x17px after a further 26→24
shrink, not 18x16; celebrate arm is ~34px total on a 68px boy,
hand span 36px; no backpack/pouch/hand-to-face exists), so
further shrinking to its numbers would break readability and
Ganesh's woven-basket texture. Basket 24x17 is the applied
compromise; celebrate/sow/water fixes from round one stand.

## Gemini web feedback — redraw as clean variants, build b20261227-7

Ganesh uploaded the boy sprite card to Gemini web and asked for
specific improvements. Verdict: overall 2.5/10; water and harvest
are the reference states only. The other states read as flat
overlays/ghost limbs/double torso/missing legs painted over the
side profile, with inconsistent hat, tunic and outline.

Fix applied: idle, walk east/west (two stride frames, west is the
east sprite flipped once), walk north, walk south, sow,
celebrate and sleep redrawn as whole clean pixel sprite variants
(`scripts/generate-boy-sprites.py` -> `gardener-idle/walk/walk2/
north/north2/south/south2/sow/celebrate/sleep` + blink frames in
raw-assets core). Same 160x223 canvas, straw hat, diagonal-wrap
blue tunic with white inner V, brown belt, trousers, boots,
palette, outline and feet baseline as the water/harvest
reference. BoyView swaps textures per tool/pose/blink/stride;
all pose overlay drawing deleted. Sow sprite carries packet +
arms (only seed dots animate); celebrate arms proportionate in
sprite; sleep slump in sprite; can only in the water sprite.

Independent reviewer loop (subagent viewing card-boy.png):
round 1 overall 4.8/10 (idle/walk 4, north 5, south/sow/
celebrate 5.5, sleep 4.5, water 8, harvest 7) — Gemini 2.5
diagnosis agreed, score too harsh. Must-fixes applied: front
idle, longer blue sleeves (pale ghost strip removed), bold
diagonal wrap redrawn over near arm, bigger stride, celebrate
hands outside hat, sleep arms outside torso + hat tilt, smaller
sow packet, basket 24x17 -> 20x14, equal north arms, bigger
south eyes. Round 2 rescore: overall 6.6/10, Gemini 2.5 no
longer defensible; no ghost/flat/missing limbs remaining.

## Reviewer loop formalized + fresh reviewer round (2026-12-27)

Ganesh: reviewer loop for ALL UI/component work (root AGENTS.md,
bloom AGENTS.md, ARCHITECTURE.md). Applied to current boy card
with a fresh independent reviewer subagent (image input):
overall 4.5/10, P0s remain — east/west missing arms + zero
stride + white sash/black hair slab continuity break, north head
void, sleep standing ghost, sow ghost arm/no grip. Water 8.5 /
harvest 8.0 keep as identity anchor. This contradicts the prior
6.6/10 round; per loop rules the boy is NOT done until these
P0s are fixed and a re-review confirms none remain. Fix path:
derive side states from water sprite body, swap arms/legs/props.

## Reviewer P0/P1 loop — reference-derived side states, build b20261227-8

Fresh reviewer: 5.5/10, P0 east/west missing arms/zero stride/
sash/hair, north head void, sleep ghost, sow ghost/no grip.
Fix: side states derived from water/harvest reference body
(gardener-empty) in scripts/generate-boy-sprites.py — same hat/
head/tunic, arms/legs/props swapped; north hair to shoulders;
sow pouch gripped; sleep bowed reference head, cream zZ.
Round 2 reviewer 6.6/10: registration claim rejected (all sprite
bbox bottoms y200-202); remaining P0 sow grip, harvest support,
sleep face + P1 all states addressed (packet fingers, basket
raised/arm over rim, sleep face redraw, south/north stride,
collar/hair locks, celebrate hands clear, eyes smaller, grey
ground smudge removed). Round 3 (t=0 capture) 6.5/10 still P0;
water stream is timed 200-440ms so t=0 legitimately shows none.
Round 4 capture t=300ms: reviewer 8.5/10, ZERO P0, ship it.
Remaining P1 polish applied: idle narrow stance vs south stride,
harvest fingers over rim, softer sleep eye. Real-iPhone owed.
