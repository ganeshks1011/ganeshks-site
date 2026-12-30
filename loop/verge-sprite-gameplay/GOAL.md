# VERGE Sprite gameplay goal loop

Goal: a forked VERGE clone (games/verge-sprite/, unlisted, noindex)
whose hero is pre-rendered multi-pose Cookie-on-Vespa sprites (no
GLB hero), judged on gameplay, evolving independently of the
true-3D games/verge/ lane. Ganesh 2026-12-29: clone with
pre-rendered multi-pose hero, focus gameplay, second parallel
loop, "Fork code".

## Acceptance criteria

1. Sprite hero: ride pose readable on both headings (mirrored),
   lean/skid cross-fade through turns, sad on fall, celebrate on
   finish/star; no GLB asset loaded or shipped in bundle.
2. Tap feel: input latency low, tap buffer + coyote window work,
   no double-turn from one tap, resume tap never turns.
3. Turn readability: next corner and heading change legible at
   390px before the tap is due; hero never hides the judged point.
4. Pace: calm opening (first turn ~8 tiles / ~2.6s at L1), then
   steady cadence (~8 turns/10s at L1 rising with level).
5. Difficulty ramp L1-L100: speed/width/segment bands monotonic,
   L100 shortest turn interval >= 370ms, fairness invariants hold
   (no early/adjacent hard modifiers), bot death rates sane.
6. Restart speed: Ride again restarts fast, guard delay stops the
   death tap restarting, no stale-pose/direction bug after restart.
7. Score/share: score, best, distance visible; share text/card
   and challenge URLs point at /games/verge-sprite/.
8. Anchor: hero contact patch zero drift, 50% x / ~64% y on
   mobile and desktop, through turns and autoplay. Round 05
   (Ganesh 2026-12-30 on vs20261229-4: "The position looks
   incorrect for sprite"): the VISIBLE tyre patch, not just
   the physics point, must sit on the road centreline and
   contact shadow on both headings, lean/skid and game over;
   centre dashes must pass through the wheels, measured in
   px in round evidence.
9. Autoplay ?auto=1 plays, turns, dies/restarts unattended.
10. Independence: own src/build/identifiers (vsYYYYMMDD-N tag,
    verge-sprite:save, __vergeSprite), no import from ../verge,
    games/verge/ untouched by this lane.
11. Gates green: typecheck, unit, build, build --check, e2e;
    screenshots at 390x844 + desktop in round evidence.
12. Honest remainders: iPhone tap feel/latency/audio owed to
    Ganesh's device; headless never proves feel.

## Score history

| Round | Score | P0 | P1 | Summary | Commit |
|---|---|---|---|---|---|
| 01 | 6.5 | 3 | 7 | Fork from VERGE v35, sprite hero live; ITERATE: end poses invisible, skid evidence invalid, difficulty wall (bot sigma70 L50/L100 100% death) | a0a7ede |
| 02 | 7.9 | 1 | 5 | End poses visible, ramp softened (sigma70 L10 35.7% / L50 86.3% / L100 98.3%); ITERATE: lean pose unreadable + skid plank, floater clip/spam, gems on corners, ramp tail/modifier tells | 06b4615 |
| 03 | 8.3 | 1 | 4 | Lean fixed, ramp/floater/gems/share closed; ITERATE: modifier glyph discs occlude lane/hero/floaters, skid crescent + smoke, cross-fade ghost twin, iPhone cap | 942bc25 |
| 04 | 8.7 | 0 | 1 | Builder fixes: glyphs capped 34px screen diameter outside outer curb + near fade (lantern/wind recaptured, geometry logged), skid tyre mark halved/faded + smoke cut, single-silhouette cross-fade (ride 0 by 9% arc), perfect/graze streak points visible, gems smaller, celebrate bigger/upright + gate caps, ready arrows unclipped, diagonal wind gusts | 3cfc90f + c34863f |
| 05 | 8.8 | 0 | 1 | Position defect fixed: tyre patch on centreline both headings (dx 0px, dashes through wheels, contact sheet), lean/skid 0/0 mid-arc, anchor 50.000/63.906 zero drift, no gameplay regression; CEILING-device: iPhone tap feel + Ganesh confirming corrected position owed; P2 skid plank, floater/bubble overlap | 746f5c9 |
