# Round 01 builder evidence — s20261231-13

390x844 dsf2. Intro frames frozen-clock (rAF stubbed, stepIntroZoom at
0/1.5/3/4.5/4.98s; scales 0.223/0.359/1.067/2.463/2.80, HUD 0 until
landing fade, caption 0.95 -> 0 by 3s). Gameplay stills staged on real
streets (waterfront Alaskan Way, downtown diagonal, Pike Place 1st Ave);
chase = L3 AUTO until seen (Columbia Street, t=4.5s). intro-video.webm
is real-time headless (software rendering ~4fps, same as baseline
s20261231-12 measured; intro is wall-clock 5s and lands, sim time lags
in headless only). No page errors in any capture.

Changes (original procedural only, no satellite tiles):
- Grade: Seattle palette cooler/brighter blue-hour (sidewalk tan ->
  concrete, asphalt/ground lifted, roofs +glass/pale), vignette
  0.34->0.20, lamp pools dimmer, centre paint narrower/dimmer.
- Buildings: bake 1.85->2.55px/m; facade extrusion walls (SE/SW,
  height from OSM levels, window ticks), longer 3-step height shadows;
  roof classes glass curtain (towers) / green / solar join membrane/
  seam/gravel/panel; HVAC smaller/greyer, fan-ring icons removed;
  facade window band only on lamp-lit walls, dimmer; filler extrusion
  hint + dimmer windows; parking-lot ground cells with stalls/cars.
- Roads/trees/cars: junction casing rings removed (asphalt fill only),
  crosswalks/edge lines gated by scale, trees bigger/denser/darker
  conifer, park canopy denser, parked cars brighter/more.
- Backdrop: bake 0.45->0.72px/m; finer downtown fabric (62x53m),
  courtyard notches, tower-core glass roofs + height shadows, brighter
  roofs, gold grid/arterials dimmer+thinner, Alaskan Way grey band,
  richer jittered water, Seattle Center canopy, container yard aligned
  along shore + subtle gantry cranes, LAKE UNION label.
- Waterfront gameplay: piers/shoreline/promenade/trees/lamps/boats
  redrawn as vectors at gameplay scale (backdrop bake was 12x upscale
  blur there), under roads/cars.
- Intro: hold 7%->5%, log-zoom soft landing (0.45q+0.55 smootherstep),
  rotation 15-90%, caption out earlier, HUD fade from 88%, detail
  layers pre-baked before dive. Still 5000ms, no skip.
- HUD: bar 56->50px, narrower status/exit/AUTO, compass 42->36px,
  scrim shorter/lighter.

Residual (builder-noted, for reviewer): playable-rectangle feather
still faintly visible mid-dive; backdrop fabric still regular at 1.5s;
glass/green roofs may read saturated; headless fps not representative.
