# VERGE reviewer loop

Independent reviewer subagents (did not build), screenshots at
390x844 plus desktop, captured by `tests/screenshots.cjs` into
`~/workspace/verge-review/`. External Gemini/ChatGPT review was
not attempted; the independent reviewer loop is the evidence
here, and real-iPhone feel remains Ganesh's check.

## Round 1: 4.4/10, do not ship

P0s and dispositions:

- Ribbon joins read as butted planks. Fixed: mitred segment
  polygons sharing one diagonal cut, internal end caps removed,
  2px edge highlight on both top edges.
- Score pill occluded the route. Fixed: pill removed, score
  small at top-left; later a small solid chip after round 2
  flagged the halo. Brand badge removed during play.
- Scoring incoherent (complete 2 vs fall 18, target vs best).
  The complete score was a dev-shortcut artifact, but the
  presentation was still wrong. Fixed: score breakdown on
  results (Distance + Turn bonus + Edge + Sparks + Bonus),
  finish bonus raised and labelled, challenge target labelled
  with live progress and a beaten/missed verdict, new best
  labelled by level/mode.
- Ready primary action ambiguous. Fixed: real Play button
  naming the mode/level, tap-anywhere still starts, version
  string removed from player screens.
- Level 85 title overlapped by ribbon. Fixed: ready camera
  reframed; no overlap in later captures.
- Level 85 objects cropped under HUD. Fixed in round 2/3:
  brand gone during play, sparks enlarged, challenge legend.
- Desktop framing broken. Fixed: scale by viewport height,
  ember enlarged, side label deleted, HUD capped to a column.

P1s fixed: centre dashed line replaced by graze bands, ember
enlarged with contact shadow, tutorial cut to two rows and
hidden after the first run, HUD clutter reduced, cards solid
with button grid, result hierarchy (outcome first, timing
detail second), fall marker added, level selector state and
challenge labelling.

## Round 2: 6.2/10, two P0s remain

- Fall exit point still invisible: card covered it, marker did
  not persist visibly. Fixed: results became a bottom sheet,
  camera raises the ball above the sheet on results, ghost
  ember plus pulsing X ring persist at the exit point.
- Level 85 challenge entry explained nothing. Fixed: challenge
  ready lists the active modifiers with their rules and the
  flag meaning; target shown without a meaningless best
  comparison; game-over best line suppressed for challenges.

P1s fixed: score solid chip (halo removed), join edge stubs
trimmed and segment polygons overlapped against seams, graze
bands brighter with glow ring and +Edge ticks while grazing,
square start cap, ready void reduced by camera anchor, desktop
score/HUD pinned to the playfield column, cards solid with
dimmed playfield and HUD hidden under modals, naming collision
resolved, challenge progress pill under the score during play,
complete headline orange with the finish arch visible above
the sheet, camera anchor lowered to 65% height.

Rejected with evidence: hiding the level stepper until level 2
unlocks (the stepper now reads "Level 1 of 100", which states
the lock plainly); sound icon state flip (same icon, waves are
part of the sound-on glyph at small size).

## Round 3: 7.2/10, one P0 remains

Both round 2 P0s confirmed fixed. Remaining P0: turn
outer-corner miter spike floated past the side face; the fall
X sat on the spike, so the rendered edge was not the true
edge. Fixed: square-extension joins (neighbouring tops overlap
the corner square) plus an east face under the outer corner;
edge lines trimmed by absolute distance at joints.

P1s fixed: graze strip filled translucent amber with the dash
on its inner boundary, dashes clipped inside their segment,
challenge legend became rows with colour swatches plus a tap
row and mode tabs hidden on challenge entry, finish arch posts
inset onto the top surface, desktop scale raised, title glow
removed, ember scales with ribbon width, pause camera raise,
fall X fixed red with white outline at every level, level
badge hidden on ready, complete stats include turns taken.

## Round 4: 7.7/10, desktop P0 only

Gameplay P0 confirmed dead: no spike, fall X on the true edge.
New P0: desktop ready title collided with the preview track
(V black on near-black). Fixed: desktop ready preview scaled
0.78, raised and shifted right so the title zone is clear;
HUD column narrowed to 760px.

P1 dispositions: graze strip and dashes extended to 0.16 tile
from the cap, edge trim increased, flag swatch redrawn with
pole and pennant, slick swatch matched to the slate in-game
slab, ember shrunk further on narrow ribbons. Corner
side-wall notch: a continuous-wall fill was attempted, read
worse (red fin over the top), and was reverted; the small
notch under the outer corner remains as known P1 backlog,
accepted for ship because the top edge, the surface the
player judges, is truthful. Desktop right-side void is
inherent to the isometric route heading up-left; playfield
centred and HUD pulled in, remaining void accepted.

## Round 5: 8.0/10, ship

Desktop P0 confirmed dead: title fully legible clear of the
track. No remaining P0 in any frame. Remaining P1 backlog:
corner side-wall notch (top follow-up fix), desktop playing
right-side void, graze band step at corner pads. P2s: sound
button over track on ready, duplicate wordmark, slick copy
says pale stone while swatch is slate, score pill overlap,
L85 ready gap. None held the release.

Final gate: PASS. Scores 4.4 -> 6.2 -> 7.2 -> 7.7 -> 8.0.
