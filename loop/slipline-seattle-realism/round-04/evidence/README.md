# Round 04 evidence — s20261231-16 (LOCAL, not deployed)

Builder material pass for round-03 REVIEW (8.2 ITERATE, P1x7).
No builder score. Sequence per parent: loop to 9+/ceiling first,
deploy after; this round is committed locally only, live site
still serves s20261231-15.

Capture: headless Chromium 390x844, deviceScaleFactor 2, mobile/
touch, local server, rAF stubbed and stepped manually so staging
and intro pins are exact. No page errors in capture or perf runs.
Gameplay stills staged on real streets, sim frozen (phase playing,
camera snapped heading-forward, zoom 1). Intro stills pin
`introZoom.t0` to p = 0/.3/.45/.6/.75/.9/.999.

## Intro framing (P1-1) — measured, `hud-flash-samples.json`

Taxi screen x at 390px wide (central 50% = 98..293):
p=.45 x=259, p=.6 x=236, p=.75 x=206, p=.9 x=200, p=.999 x=195.
Whole taxi ring (r<=26px) inside the central band from p=.45 on.
Position blend is now an ease-out target lock reaching the taxi
by q~0.78 with a 4% linear tail; rotation starts earlier.

## Cross-fade ghosting (P1-2)

Root cause found: non-downtown backdrop fabric (88x78m base grid)
drew underneath the downtown plat and double-exposed through the
detail cross-fade. Fixes: (1) other districts' fabric is excluded
inside the downtown plat, so only the lattice the detail layer
matches cell-for-cell exists there (split/parking/canopy bands
aligned between backdrop and detail fabric); (2) asymmetric
handoff — detail alpha smoothsteps in over sc 0.38..0.82 (was
58% at the p=.6 still), roads on the same curve; (3) backdrop
fades out sc 0.85..1.35 under gameplay/intro once detail is
opaque (menu keeps the whole-city backdrop).

## Material pass (P1-3..P1-6)

- Procedural value-noise texture (tileable multi-octave, baked
  once per seed, source-over grey at scaled alpha — measured far
  cheaper than overlay compositing on multi-megapixel canvases)
  over roofs (per-building phase, two scales), ground, fabric,
  water, Pike, pier decks/sheds, backdrop.
- Pike Place (shared `drawPikeMarket` for detail + backdrop):
  five blocks split by cross aisles with crowd dots, west arcade
  with skylight furniture, gabled ridge hall with standing seams,
  ridge cap and irregular raised monitors, east arcade with
  exhaust stacks, three jogged sign segments (letters on centre
  only), clock disc, striped awnings with gaps at aisles, string
  lights. Identity no longer depends on the words alone.
- Piers (shared `drawPier`, dynamic + backdrop): weathered
  timber deck (plank bands/joints, noise), edge fenders, tire
  fenders, bollards, shed set back from deck edge with gabled
  roof/standing seams/raised skylight monitors/doors, or open
  container deck on some piers; crates, lamp posts with pools,
  end beacon; varied length/width/angle per pier. Boats fully
  formed at 19-34m (tapered hull, deck, wheelhouse with lit
  windows or mast/boom/furled sail, mooring lines, wake) or
  absent. Water: large tonal patches, current lines, broken
  gold reflection columns west of shore/pier lights, noise.
- Ground plane: noise at two scales + tonal patches + pavement
  joint grid on the plat angle under the fabric, grain over the
  fabric, more surface-parking cells (stalls + cars), denser
  street trees in planter pits, sidewalk joint ticks on avenues.
- Roofs: per-building noise phase, ponding + rust/dirt streaks,
  parapet depth/cap varies (some no cap, some metal coping),
  stronger seams, gravel aggregate speckle, membrane repair
  patches, terrace decks with planters / setback volumes with
  window bands / stepped crown + antenna + beacon on towers
  (levels>=30). HVAC: count scaled to footprint (some roofs
  bare), clustered near the core, bimodal sizes, L-shaped plant,
  fan cylinders with blades, louvre slats, duct runs with elbows.
  Filler roofs: seeded inset position/size, vent cylinders.
- Landmark form: Needle saucer mullions + leg cross-braces,
  Great Wheel A-frame legs + gondola cabins (backdrop and
  dynamic), stadium crowd speckle, Elliott Bay label moved into
  open water and shrunk.

## Downtown identity (P1-7)

- Monorail guideway over 5th Avenue (twin beams, SE shadow,
  pillars every ~28m) with a moving red/blue train, extending
  toward Seattle Center. Gameplay zoom only (sc>0.8).
- Sightline form-icons at the frame edge (Wheel ring+spokes+
  legs, Market ridge+sign+clock, Needle saucer+legs, stadium
  bowl) for landmarks within 850m but off-screen, true direction
  tick, clear state only, clamped clear of HUD/compass/speedo.
  No text.
- `gameplay-downtown.png` is staged on 5th Avenue under the
  guideway; `gameplay-identity.png` on 4th Avenue.

## P2s

EXIT distance now HUD-only in every state (marker icon-only
while seen, no duplicate diamond distance); AUTO OFF dimmer/
smaller; FAST/HIDES pills nudged off police locator rings; cone
far edge decimated (every 2nd ray) and slightly calmer; menu
city row fades both edges. No HUD elements added.

## Gates / perf (headless, swiftshader, dsf2 — not device fps)

- `npm test` in games/slipline: 4/4 pass (syntax+version, maps,
  direction/alternation matrix, sim determinism/save isolation).
- HUD-flash sequence: manual rAF stepping through the real
  intro, 0 flash frames before the landing fade
  (`hud-flash-samples.json`). Sequence proof only.
- Bake/draw vs round-03 baseline, same harness: detail bake
  ~2.2s (was ~1.6s), backdrop ~2.3s (was ~1.2s), gameplay draw
  ~111ms (was ~127ms), intro-scale draw ~187ms (was ~213ms).
  Shared-CPU variance is large; bakes happen during menu
  pre-warm, not on Start tap. iPhone feel/fps still owed.

## Residuals

- Not deployed (sequence change): live is still s20261231-15.
- iPhone check owed: intro feel, tap-to-dive latency, monorail/
  sightline clutter at real size, bake time on device.
- Sightline icons are UI badges by design; reviewer may judge
  them as markers rather than in-scene form. Monorail + Pike +
  waterfront are the in-scene identity.
- Green-roof patches still read as round blobs on some roofs.
