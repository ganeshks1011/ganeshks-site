# VERGE: LLM council record (2026-12-28)

Brief from Ganesh: a viral game like ZigZag (isometric path, ball
auto-rolls, tap turns 90 degrees, gems, score, colour shifts as
score rises), LLM council for UI / mechanics / physics, up to 100
levels of difficulty and surprises, easy to play and hard to
master, hosted on ganeshks.com, right library, extensible, best
code practices. Original name, copy and design.

## Protocol and deviations (disclosed)

- Stage 1: four Muse subagents received an identical brief,
  stateless, none saw another proposal. Council members were Muse
  subagents, not Gemini/Groq, per Ganesh's 2026-12-28 default
  (council defaults to Muse subagents; disclose paid/external
  models before using them). This deviates from
  `~/workspace/llm-council/PRINCIPLES.md` section A.1, which names
  Gemini/Groq model families.
- Stage 2 deviation: the Stage 1 agents had closed before ranking,
  so four fresh rankers ranked the anonymized proposals A-D
  instead of the same members. Aggregate is average rank.
- Build started only after the verdict below.

## Stage 1 proposals

- **A. HAIRPIN.** Amber bead on a charcoal ribbon, paper
  background, ghost score numeral. Turn eased over 80ms on a
  0.35-tile arc so tap timing sets the lane. Speed 3.2 to 6.8
  tiles/s, width 1.15 to 0.68, segments 5-8 to 3.2-5 tiles.
  Level = 1 + floor(turns/3). Perfect within 0.18 tile of the
  apex raises a multiplier to x8; edge-riding sparks. Surprises:
  narrow bridge, crumbling, wind, slick, fork, sweeper, fog,
  pulse width, portal, mirror. Seeded share with ghost death
  marker, daily seed, practice starts every 10 levels.
- **B. VEER.** Coral marble, ink ribbon forming a V. Instant turn,
  60ms visual lean, double-tap guard. Speed 2.4 to 5.4 tiles/s,
  width 1.05 to 0.68, segments 5-8 to 2.8-4.5. Turn quality by
  centreline distance: Perfect 25, Clean 10, Edge 3; multiplier
  to x5. Sparks off-centre. Surprises: spark line, pinch, split
  ribbon, speed chevrons, offset jog, ice, crosswind, hairpin
  double-corner, breathing width. Seeded share, daily seed.
- **C. VEER.** Saturated diagonal ribbon, gems. Instant turn,
  input buffer, early/late millisecond death feedback. Speed 2.4
  to 5.4, width 1.05 to 0.78, segments 3.5-5.5 to 2.3-3.4.
  Combo 1x-5x, gems 25x. Surprises: edge gems, tempo pads,
  narrow bridges, S-bends, forks (early safe / late narrow with
  gems), ice, wind, gap hops, dusk, sweepers. Safe centre turns
  decay the multiplier. Seeded share with death flag, daily seed.
- **D. VERGE.** Amber ember on a charcoal and rust ridge, paper
  background. Instant turn, lean animation only. Speed 2.6 to
  5.4, width 1.15 to 0.82, segments 4-7 to 2-4. Levels are finite
  seeded ridges with a finish arch, 17 turns at level 1 rising to
  60 by level 88, completing a level unlocks the next; endless
  and daily modes use the same physics. Perfect versus graze
  tradeoff, combo to x8, edge sparks. Surprises: edge sparks,
  narrow spine, slick drift, tempo pads, crumbling, wind, fork,
  sliding bridge, portal pair, lantern dark. Share carries level,
  seed, score and the fall turn; a flag marks where the sender
  fell. Daily Ridge.

## Stage 2 rankings

Rankings returned: D,C,B,A / D,B,C,A / D,C,B,A / D,B,C,A.

Average rank: D = 1.0, B = 2.5, C = 2.5, A = 4.0.

## Verdict

**D, VERGE, wins unanimously.** Finite seeded levels 1-100 give
the "up to 100 levels" ask a real structure (finish arch, unlocks,
a reason to return), the late ribbon stays wider and fairer than
the other proposals, and the perfect-versus-graze tradeoff makes
mastery a choice of line, not only survival.

Named merges from the runners-up, and only these:

- From C: early/late millisecond death feedback ("38ms late").
- From B: Perfect / Clean / Edge turn tiers.

Strongest objection: this is still recognizably ZigZag's one-tap
turn. Defence: the perfect-versus-graze tradeoff, finite seeded
levels, timing forks and the fall-flag challenge change what
mastery means. If playtesters describe it only as "ZigZag but
orange", the objection wins.

Kill test: 10-20 naive phone players. Kill or retune if the
median first run is under 8 seconds, under 30-40% restart within
3 seconds of death, over 25% blame controls or call a death
unfair, or players describe it only as a ZigZag clone and
share-link opens do not convert into completed runs. Human
iPhone playtest by Ganesh is the feel gate; headless tests prove
logic, never feel.
