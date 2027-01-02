# Slipline Bengaluru assets (city 4/13, Delhi template)

Goal: Bengaluru reaches Toronto/Mumbai/Delhi per-city identity:
whole-city top-view 5s zoom intro (lakes Ulsoor/Hebbal/Sankey/
Bellandur/Agara/Madiwala, gardens Cubbon/Lalbagh/palace/IISc,
Outer Ring Road loop, Purple Line E-W over MG Road, Green Line
N-S west), true-form/true-site landmarks (Vidhana Soudha granite
quadrangles + east 12-column porch/steps + single dome west
backdrop, Cubbon Park canopy + High Court red massing, MG Road
viaduct piers/stations/boulevard in-graph, UB City generic glass
tower + podium SW, stadium oval NW, Lalbagh glasshouse south),
iconic white cab yellow plate (identity call noted: plain app
cab, no livery stripe, no roof sign; Delhi keeps the auto),
Bengaluru Police white Hoysala MPV (red/blue stripes, 112,
Kannada glyph bar, no crest), Kannada/English generic signs
(bilingual blades + direction boards, glyph bar never fake
translation), MG/cantonment/shophouse archetypes, metro
purple/green render-only edges + trains, BMTC buses render-only.
Original procedural art only, no logos/crests, OSM attribution.

Mode: capped, local verify, deploy explicit files/hunks only
(shared worktree: music lane in 08/gates, verge/bloom lanes).
Builder depth-2 cannot spawn reviewer: builder self-check only,
independent reviewer + iPhone owed to coordinator.
Version claimed: s20270101-26.

Lessons applied (Toronto/Mumbai/Delhi rounds): landmarks opaque
at all zooms on true site, recognisable plan, no target-ring
domes (single dome + highlight arc), backdrop fabric organic
jitter/canopy variance (no checker), signs culled readable
(street scale only, text on 3 nearest junctions, blank/class
blades culled, never on park green), caption pill clear of
landmarks/lakes (frame bottom fabric), no POI labels,
intro-mid backdrop continuity, mid-zoom archetypes only
(no Seattle leak), canopy trees from mid-dive, signals
OSM/major-major cull, taxi/police flank bands post-glass.

Acceptance:
- introZoom on, 5s, caption BENGALURU, backdrop lakes/gardens/
  ORR/metro/landmarks, bake <64MB.
- Vidhana 46m west backdrop (>700m from MG), Cubbon/High Court,
  MG viaduct/stations/boulevard, UB City generic, stadium,
  Lalbagh glasshouse. No labels.
- White cab plain + yellow plates + phone glow, 4-cyl; Hoysala
  white MPV blue band/red rule + 112 + glyph bar, red/blue bar.
- IRC signs shared + direction boards Kannada/English generic,
  purple metro flag, auto/bus/no-parking; MG RD short blades.
- Archetypes mgCommercial/cantonmentStone/shophousePg assigned,
  no Toronto/Mumbai/Delhi leak; broadleaf canopy not conifers.
- Metro purple/green render-only + trains, BMTC blue/white +
  Vajra buses, fade near player, sim untouched.
- npm test green; 390px screenshots intro/gameplay/landmark/
  car/police; no other-city regression.

## Score history
- Round 1: builder self-check 7.0/10, no P0 (independent
  reviewer + iPhone owed), s20270101-26, gates 19/19 shared
  worktree (18 + Bengaluru; music lane test present, not
  staged), evidence round-01/evidence/01..11-390.png.
  Fixed in-round: caption pill covered Lalbagh/Bellandur/
  Madiwala (south lakes/garden compressed north, honest capY),
  Vidhana/Cubbon cropped west (shifted east), boulevard band
  + station slab too wide (narrowed, ribs), Vidhana dome
  target read (smaller, darker granite, single highlight arc),
  backdrop canopy dots noisy (softer, bigger jitter), UB
  capture framing. Bake 3.4MB, max slice ~67ms headless
  fabric variance. Furniture signals 37, blades 51 culled to
  text on 3 nearest junctions. Archetypes mg68/cantonment29/
  shophouse50/generic23, no leaks.
  P1 backlog: intro graph-rectangle stamp + fabric checker
  read (same class as Mumbai/Delhi shipped), mid-dive filler
  roof regularity, MG boulevard band prominence at rotated
  headings, iPhone fps/feel verdict.
