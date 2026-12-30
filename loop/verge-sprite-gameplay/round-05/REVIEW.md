# VERGE Sprite round 05 review (fresh reviewer)

Judged only from `round-05/evidence/` (44 PNGs + contact sheet
viewed directly, PROOF.md). No builder code or report read.
Trigger criterion: Ganesh on vs20261229-4, "The position looks
incorrect for sprite" — visible tyre patch on road centreline
and contact shadow, both headings, lean/skid, game over;
anchor 50% x / ~63.9% y zero drift; gameplay not regressed
vs round 04 (8.7, device ceiling).

## Score: 8.8 / 10

The position defect is genuinely fixed, and the evidence
proves it rather than asserting it. The before/after contact
sheet is damning for vs4 and clean for vs5: before, the yellow
centreline passes beside the scooter and through the shadow on
both headings; after, it passes through the rear wheel and
along the centre dashes both ways, red anchor cross on the
tyre patch. Full frames agree: `vs5-playing-390.png` and
`vs5-playing-v-390.png` show dashes running under the scooter,
contact shadow centred on the wheels, Cookie seated squarely
on the Vespa with scarf trailing away from travel. Logged
measurements back the pixels: dx 0.0px both headings in play,
lean/skid mid-arc exactly 0/0 at bank -36.3/+36.3 and
-44.1/+44.1 degrees, contact 50.000% x / 63.906% y, autoplay
p90 |dx| ~0px on u (n=25) and v (n=20) in e2e. Desktop holds
50.000 / 63.464 with dashes through the wheel. Game over sad
pose sits whole above the card where it fell; celebrate pose
is upright at the gate. No gameplay regression visible:
perfect/graze floaters, lantern/wind glyphs capped and off
the lane, levels 37/85/100, ready/paused/complete/share/
challenge frames all read as round 04 did, gates 87 unit +
56/56 e2e green, difficulty untouched by construction.

Round 04's 8.7 was scored with this 26px defect in frame and
missed; fixing it earns back real ground, but the cap that
held round 04 still holds: nothing here proves the game under
Ganesh's thumb.

What earns the missing 1.2 points:

- 0.7: iPhone tap feel, latency and audio still unproven, and
  now specifically whether the corrected position reads right
  at real frame pace on Ganesh's device. Headless dx = 0
  proves geometry, not feel. This is the ceiling.
- 0.3: skid pose still reads as a near-horizontal plank
  (`vs5-skid-u-2-390.png`, `vs5-skid-v-2-390.png`): bear and
  scooter level with the road, more fallen than skidding,
  body spilling over the corner edge. Anchored correctly now,
  but the pose itself is the weakest read in the set.
- 0.2: floater/bubble collisions still occlude the lane
  (`vs5-lantern-inside-390.png`: "Graze +1" buried under the
  "Gravity wins this round." bubble and a gem cluster, road
  ahead hidden at the moment of judgement).

## P0

None. Position criterion met on both headings, lean/skid and
game over; anchor zero drift; no regression.

## P1

1. Device confirmation owed: Ganesh's iPhone verdict on tap
   feel/latency/audio and on the corrected sprite position.
   Until then this cannot score 9+ no matter how clean the
   headless geometry is. No builder action can close this;
   it closes on his device or not at all.

## P2

1. Skid pose plank read (above): a less extreme bank or a
   dedicated skid cutout with the bear still seated would
   sell the slide; current frames read as a fall that
   recovers.
2. Graze/perfect floater vs speech-bubble overlap
   (`vs5-lantern-inside-390.png`): offset floaters from
   bubbles or suppress the bubble while a floater is live.
3. Celebrate frame: right gate post passes in front of the
   scooter and the hero sits right of gate centre
   (`vs5-complete-390.png`); cosmetic, pose itself reads.
4. Contact shadow is a large diffuse halo ring around the
   scooter in play frames; centred correctly now, but it
   reads slightly like a target ring rather than a shadow.

## Verdict: CEILING

Ceiling named: device proof. Headless evidence has taken
this as far as it can — geometry exact, gameplay unregressed,
gates green. 9+ requires Ganesh's iPhone: tap feel plus his
confirmation that the position now looks correct, which is
the exact judgement that opened this round. P2s are polish
for a future round if he wants them; none blocks shipping
vs20261229-5 to his device for that verdict.
