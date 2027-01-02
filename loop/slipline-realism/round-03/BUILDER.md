# Round 03 builder notes (final capped round, no self-score, no deploy)

Fixes round-02 REVIEW P1-1/2/4 only. Files: games/slipline/src/
07-render.js, src/07a-rain.js, src/07b-graphics.js,
tests/gates.test.mjs (round-03 assertions), version bump
package.json + index.html s20270101-37 -> s20270101-38, this
loop folder. City lane check: s37 (e485673, Paris/NYC/Dubai)
landed and pushed, origin/main == HEAD at bump time, so the
deploy bump is prepared; commit/push/deploy is coordinator's
call (other lanes dirty in repo: bloom/verge, not touched).

## P1-1 Shadow rectangle killed
- drawCarShadow: silhouette-sprite layers replaced by two
  elliptical radial-gradient contact shadows (cast peak .20
  offset <=2px, contact peak .38, alpha to zero at rim). No
  flat rear edge left to stack into a rectangle. Tyre-patch
  ellipses kept, softer/smaller.
- Side/rear footprint inset inside the top silhouette
  (footL .965L, footW .93Wd) so the exposed band tapers and
  corners sit inside the bumper line; grade deepened to
  .58 -> .86 (white body rear band merges with shadow);
  footprint edge stroke deleted (it was the rectangle border);
  side-glass white strip deleted.

## P1-2 Rain spray halved, reflection separable
- Particle radius 1.7-3.2 -> 0.95-1.75, life .52-.86 ->
  .34-.56, growth 3.4 -> 1.7, velocity/spread cut, draw
  alpha .58 -> .30 factor, ellipse radii cut, streak lines
  alpha .44 -> .22 width 1.4 -> 1.0, prime pairs 16 -> 10,
  reduced-motion fan alpha/radius halved.
- Wet body reflection: alpha .34/.27 -> .20/.16, smear
  length 1.62 -> 1.34, offset 7.5 -> 5.5m: faint dark/light
  smear under body, separable from spray.
- Evidence counts: wet .85, spray 88, sprayFans 5,
  reflections 14, gfx reflections 3, dry gfx reflections 0.

## P1-3 Glass/chrome white toned
- Windscreen fill rgba(168,205,240,.20) -> rgba(92,132,178,.15);
  full-width white header strip -> two broken segments .07;
  sky streak .08 -> .05; rear glass .16 -> .11; stepped band
  highlight .35 -> .16; glass outline .13 -> .08; roof/box
  white overlays .10/.13 -> .05/.06.
- Chrome beltline .30 -> .16, grille slats .34 -> .18, coat
  band .07+.20g -> .04+.12g, hot streak .15g -> .08g, crease
  highlight .08g -> .04g, lit rim .16 -> .07 and shortened,
  mirror glass .85 -> .38. Livery whites (POLICE/TAXI/plates)
  untouched: identity, guardrail.

## Evidence (clean framing, round-02 P2)
evidence/capture.cjs: sheet canvas covers full 390x844 (no
gameplay bleed below sheets), rain and spray shots are
distinct frames (re-prime + redraw; MD5s differ in report
check), report.tests states the npm result. Same 9 shots:
cities 1/2, traffic, long-vehicles, parked, wheel-closeups,
Seattle dry/rain/spray. Page errors: none. Tyres unchanged
(sedan proud 0.8px, policeSuv 0.9px).

## Tests
npm test in games/slipline: 31/31 pass (full suite, s38 bump
included). New assertions: elliptical shadow, inset
footprint, .86 grade, no pale windscreen fill, broken header,
chrome .16, wet smear .20, spray alpha/radius halved.
