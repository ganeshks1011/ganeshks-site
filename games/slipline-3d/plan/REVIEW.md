# Reviewer loop
Round 1 (home 390 screenshot, pre-fix): overall 3.5/10, realism 2.5, identity 2, readability 6.
P0s: no hero car, no Seattle identity, fps label (?fps param only, not shipped default),
floating slab, no scrim (gradient existed, strengthened by lower hero camera).
Fixes applied: street-level hero camera on player cab, dusk gradient sky dome + fog,
larger windows fewer lit, blue-grey roofs + rooftop boxes, lighter asphalt,
one-line subtitle, title one line. Gameplay capture unavailable: headless GPU
crashed repeatedly under parallel-lane memory pressure; manual render + unit
seed sweep passed. Re-review owed with gameplay capture / Ganesh iPhone.

Round 2 (2026-12-31, gameplay captures 390x844, swiftshader 1-2fps, pixelRatio 0.55;
shots/r2-*.png; natural chase unreachable at 2fps so chase staged via test hooks):
overall 3.2, NFS-feel 2.0, realism 3.5, readability 2.5, next-action 3.0.
P0s: high/top-down camera (34m back/26m high), buildings occluding car/road,
player unreadable, no exit bearing.
Fixes (d20261231-2): low chase cam, footprint shrink toward centroid, wider roads,
smaller windows 28% lit, taillight bar, police red/blue glow pool, exit bearing
arrow, meters/speed hidden in intro, home camera behind cab, HUD backings.
Round 3a re-review: overall 3.9, NFS 2.7, realism 3.6, readability 4.3, next 3.5.
P0s left: foreground building occlusion, police invisible in chase, turn guidance.
Fixes: shrink 0.72, FOV 66->78, camera 13m/6.2m following lane offset, player
starts in lane, rear-threat pill (bearing+distance), turn pill with junction
distance, contact shadow, wheels out, SPOTTED/BUST labels, stronger streaks.
Round 3b re-review: overall 4.2, NFS 3.0, realism 2.8, readability 5.3, next 6.1;
P0s foreground occlusion + police invisible.
Fixes: per-building occlusion fade (corridor + <15m of camera -> 13% opacity),
player starts opposite lane, police red/blue ground wash + point light, threat pill.
Round 4 re-review: overall 5.5, NFS 4.3, realism 3.3, readability 6.9, next 7.7.
No gameplay-blocking P0 in frames; occlusion + invisible-police downgraded to P1
(not proven at junctions; pursuer still not literally visible). Ceiling named
~6.0-6.3 with box cars/buildings; breaking it needs visible pursuer/mirror,
hero-car pass, localized police lighting, street furniture. iPhone verdict still owed; headless stills do not
prove NFS feel, swipe boundary, or fps.
