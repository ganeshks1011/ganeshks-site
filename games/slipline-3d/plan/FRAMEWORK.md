# Slipline 3D framework decision
Compared: vanilla Three.js, React Three Fiber, Babylon.js, raw WebGL.
Winner: vanilla Three.js (already in repo via Swell, ^0.180.0).
Why: extruded OSM buildings, shadows, instancing, ACES tone mapping out of the box;
no React runtime cost on phone; Babylon heavier bundle; raw WebGL too slow to build safely.
Budget: three ~600KB min / ~170KB gzip justified by 3D; game code + Seattle data ~60KB.
Pure sim in core/ (no Three/DOM), renderer confined to render/.
What would change answer: multiplayer/React UI shell (R3F), or <50KB budget (raw WebGL).
