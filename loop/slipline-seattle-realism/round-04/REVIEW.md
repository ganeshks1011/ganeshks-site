# Round 04 review — Slipline Seattle realism

Fresh reviewer. Judged ONLY `round-04/evidence/` (README, 16 stills,
`hud-flash-samples.json` as summarised in README). No code, no prior
rounds, no live site, no video, no device. Prior score given: 8.2,
ceiling warning 8.4.

## Verdict: CEILING — 8.3/10

Not 9+. Not close. The material pass bought roughly +0.1: intro
framing is fixed, Pike Place and the piers have more furniture, and
gameplay readability stays strong. But at 390px the new noise,
seams, HVAC clustering and pier detail are mostly invisible, while
the things that actually read at phone size — flat roof slabs,
saturated green blobs, lollipop trees, white-pill boats, an
invisible monorail — are unchanged in kind. This is the predicted
ceiling arriving on schedule. Another round of procedural detail
on a flat top-down canvas gets 8.4, maybe 8.5 on a generous day.
It does not get 9.

Ship this build as a stylised map game if the alternative is more
detail passes. Do not spend another round chasing 9 inside this
rendering paradigm.

## Subscores

| Area | Score | Why |
|---|---|---|
| Overall realism | **8.3** | Polished stylised map; not a realistic city |
| Seattle identity, gameplay zoom | 7.8 | Pike sign + street pills carry it; 4th/5th Ave could be anywhere |
| Seattle identity, intro/map zoom | 8.7 | Shoreline, piers, stadiums, Lake Union read instantly |
| Roofs / ground material | 7.9 | Noise invisible at device size; big empty slabs dominate |
| Pike Place / waterfront | 8.2 | Best identity in the set, still toy-like (below) |
| Intro framing + cross-fade | 8.4 | Taxi centred from p=.45; ghosting reduced, not gone |
| Light cones / chase readability | 8.0 | Clipping works; edges and rooftop wash do not |
| HUD / gameplay readability | 8.8 | Clean, legible, next action obvious in every still |
| Menu / presentation | 8.6 | Confident; city row clipping looks like a bug |

## What genuinely improved

- Intro framing: taxi ring is inside the central band in
  `intro-p45.png` onward and centred by `intro-p75.png`. Fixed.
- `gameplay-pikeplace.png`: sign, awning stripes, clock and cross
  aisles make the location identifiable without the HUD.
- `gameplay-waterfront.png`: pier rhythm, deck lights and moored
  boats give the waterfront a real place-feel at a glance.
- HUD: EXIT distance is no longer duplicated; AUTO OFF is properly
  subordinate; nothing overlaps at 390px in any gameplay still.

## P0

None. Nothing is unreadable, broken or blocking in the evidence.

## P1 — real defects, fixing all of them still does not reach 9

1. **The monorail is invisible.** `gameplay-downtown.png` is staged
   on 5th Avenue "under the guideway" and I cannot find it: the
   twin beams merge with lane markings and the pillars read as
   road studs. No train in frame. The headline identity feature
   of this round delivers nothing in its own evidence still.
   Fix: darker beam + offset SE shadow strong enough to read as
   elevated, pillars with visible caps, and evidence with the
   train actually in frame — or stop claiming it as identity.
2. **Sightline icons are illegible debris.** In
   `gameplay-downtown.png`, `gameplay-identity.png`,
   `gameplay-pikeplace.png` and `gameplay-waterfront.png` they are
   small dark discs half-clipped at the frame edge. At real size
   nobody reads "Great Wheel" or "Market" from them; they look
   like rendering artefacts. The README concedes they are UI
   badges — judged as such, they fail. Fix: remove them, or make
   them large, high-contrast and fully on-screen. Half-clipped
   is the worst of both.
3. **Cross-fade ghosting is still visible.** `intro-p45.png` upper
   half: translucent diagonal streets and fabric float over the
   detail blocks, washed and double-exposed. Better than a hard
   mismatch, but the README's "only the lattice the detail layer
   matches" claim is not what the still shows. The intro is the
   realism showcase; a ghost layer at its midpoint undercuts it.
4. **Green blobs are the biggest anti-realism tell at gameplay
   zoom.** Flat saturated green circles scattered on brown roofs
   (`intro-p75.png`, `gameplay-identity.png`,
   `gameplay-pikeplace.png`) plus identical lollipop trees on
   every sidewalk. They read as stickers on a diagram. Builder
   already flagged the roof blobs; they are worse than the
   residual note suggests because they appear in nearly every
   frame. Fix: desaturate, break up with noise/shadow, vary tree
   canopy size/colour, or remove roof green entirely — bare roofs
   look more real than polka dots.
5. **Downtown has no height.** In `gameplay-identity.png` and
   `gameplay-downtown.png` every building is the same flat slab
   with schematic HVAC line-art; a downtown tower and a low-rise
   are indistinguishable. Edge window-dots do not create mass.
   This, more than texture, is why gameplay zoom reads "generic
   city diagram" while the intro map reads "Seattle".
6. **Pike Place still depends on its sign.** Behind the (good)
   sign and awnings, the market is a row of flat brown rectangles
   with grey squares; the clock is clipped at the left edge of
   its own showcase still. Remove the words and it is a warehouse
   row. The claim "identity no longer depends on the words alone"
   is not borne out.
7. **Waterfront boats and water are flat.** Boats are white pills
   with a blue stripe; pier sheds are grey slabs; the water is
   near-black with a few streaks and no visible reflection
   columns. Fine as icons, not realism.
8. **Cone edges look like amoebas, and chase light washes over
   roofs.** `gameplay-unseen-cone.png` far edge is a wavy squiggle
   unrelated to building geometry; `gameplay-chase.png` red wash
   covers whole building interiors. If light is meant to be cut
   by buildings, the chase still contradicts it at a glance.

## P2

- Menu city row: "Benga›" is clipped mid-word (`menu.png`). The
  edge fade makes it look intentional only if you already know.
- Parked/moving traffic cars are tiny flat rectangles; traffic
  lights float as coloured dots with no pole or shadow logic.
- Intro fabric (`intro-0s.png`, `intro-1.5s.png`) is confetti:
  hundreds of similar rectangles and random green patches. It
  reads as "dense city" but not as Seattle neighbourhoods, and
  the stadiums/Needle are map icons, not structures.
- Place labels ("Seattle Art Museum", "Michael Birawer Gallery")
  sit on roofs like map annotations — honest, but they break the
  realism spell the rest of the frame is trying to cast.
- Visible-word count is high (FAST / HIDES / GARAGE / EXIT /
  street pill / AUTO OFF). Functional, but it is a game HUD on a
  map, not a city.

## Missing evidence (cannot be judged from this set)

- Motion: no video. Intro feel, monorail train, cone behaviour in
  motion, water animation and frame rate are unjudged. Stills
  flatter this game; the ceiling call could move ±0.2 with video,
  not to 9.
- No gameplay still with the Space Needle or Great Wheel in-scene
  at gameplay zoom — the two strongest Seattle forms are only
  present as intro icons and edge badges.
- No iPhone capture; bake time (~2.2–2.3s headless) and draw cost
  on device are unverified, per the README itself.
- Build is local-only (s20261231-16); live still serves -15.

## Ceiling lever

The ceiling is the paradigm, not the detail budget: **flat
top-down procedural canvas**. Everything is one plane, so there is
no facade, no parallax, no height shadow, and texture detail
below ~4px at 390px wide is wasted work — which is most of what
this round added.

To break 8.4 toward 9, one of these, in order of leverage:

1. **2.5D extrusion**: oblique camera or extruded building sides
   with facades, height-scaled shadows and slight parallax on
   camera move. Downtown massing alone would transform gameplay
   zoom. This is a renderer change, not a detail pass.
2. **Baked aerial-style texture**: pre-rendered satellite-look
   ground/roof texture (procedural or licensed imagery, stylised)
   under the vector roads, replacing flat fills. Keeps top-down
   gameplay, kills the diagram look.
3. Accept 8.3 as a stylised map game and ship. It is already
   good at that. The honest product call is probably this one —
   9+ realism is a different game with a different budget.

What will NOT work: more noise octaves, more HVAC variants, more
pier furniture, more edge badges. Round 04 just proved that.
