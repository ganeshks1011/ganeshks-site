// Three.js renderer: realistic dusk Seattle, extruded OSM buildings,
// wet asphalt, neon, landmarks, procedural cars. Renderer only; sim is pure.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { MAP, nodeById, routeGuidance, routePath, type GameState } from "../core/sim";
import { TUNING } from "../config/tuning";

// map coords: x east, y north -> three: x east, z south (-y)
const V = (x: number, y: number, h = 0) => new THREE.Vector3(x, h, -y);
function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const asphaltTex = () => canvasTex(256, 256, (c) => {
  c.fillStyle = "#31363e"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = `rgba(${140 + Math.random() * 80},${145 + Math.random() * 80},${160 + Math.random() * 80},${Math.random() * 0.16})`;
    c.fillRect(Math.random() * 256, Math.random() * 256, 1.6, 1.6);
  }
  for (let i = 0; i < 26; i++) { // wet patches
    const g = c.createRadialGradient(Math.random() * 256, Math.random() * 256, 2, Math.random() * 256, Math.random() * 256, 42);
    g.addColorStop(0, "rgba(90,120,170,0.20)"); g.addColorStop(1, "rgba(90,120,170,0)");
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  }
});
const seededRng = (seed: number) => {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
interface FacadeCell { x: number; y: number; w: number; h: number; lit: string | null; a: number; blind: number }
const facadeMats = (base: string, seed: number, litRatio: number, tile: number) => {
  const rnd = seededRng(seed);
  const warm = ["#ffd98c", "#ffb36b", "#ffe9b0", "#f7c873"];
  const cool = ["#cfe6ff", "#a8d4f0", "#e6f2ff"];
  const darkGlass = ["#0d1420", "#14202f", "#1a2739", "#101a28", "#232f42"];
  const cells: FacadeCell[] = [];
  // irregular column widths + floor heights break the uniform grid
  const cols: { x: number; w: number }[] = [];
  for (let x = 6; x < 500;) { const w = 26 + rnd() * 44; cols.push({ x, w }); x += w + 7 + rnd() * 12; }
  const rows: { y: number; h: number }[] = [];
  for (let y = 8; y < 500;) { const h = 30 + rnd() * 30; rows.push({ y, h }); y += h + 8 + rnd() * 14; }
  for (const row of rows) {
    const floorLit = rnd(); // some floors mostly dark, some busy
    for (const col of cols) {
      if (rnd() < 0.14) continue; // blank panel / fin bay
      const lit = rnd() < litRatio * (0.2 + floorLit * 1.05)
        ? (rnd() < 0.72 ? warm[Math.floor(rnd() * warm.length)]! : cool[Math.floor(rnd() * cool.length)]!)
        : null;
      cells.push({ x: col.x, y: row.y, w: col.w - 6, h: row.h - 7, lit,
        a: 0.45 + rnd() * 0.55, blind: rnd() < 0.4 ? rnd() * 0.8 : 0 });
    }
  }
  const drawBase = (c: CanvasRenderingContext2D) => {
    c.fillStyle = base; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { // grime / panel noise
      c.fillStyle = `rgba(${rnd() > 0.5 ? "255,255,255" : "0,0,0"},${rnd() * 0.05})`;
      c.fillRect(rnd() * 512, rnd() * 512, 3 + rnd() * 22, 2 + rnd() * 8);
    }
    for (const row of rows) { // floor slab shadow lines
      c.fillStyle = "rgba(0,0,0,0.34)"; c.fillRect(0, row.y + row.h - 4, 512, 4);
      c.fillStyle = "rgba(255,255,255,0.07)"; c.fillRect(0, row.y - 3, 512, 2);
    }
    for (const col of cols) if (rnd() < 0.5) { // vertical fins
      c.fillStyle = "rgba(0,0,0,0.26)"; c.fillRect(col.x + col.w - 2, 0, 4, 512);
    }
  };
  const map = canvasTex(512, 512, (c) => {
    drawBase(c);
    for (const cell of cells) {
      c.globalAlpha = 1;
      c.fillStyle = cell.lit ?? darkGlass[Math.floor(rnd() * darkGlass.length)]!;
      if (cell.lit) c.globalAlpha = cell.a;
      c.fillRect(cell.x, cell.y, cell.w, cell.h);
      c.globalAlpha = 1;
      if (cell.blind > 0) { c.fillStyle = "rgba(8,12,20,0.72)";
        c.fillRect(cell.x, cell.y, cell.w, cell.h * cell.blind); }
      c.fillStyle = "rgba(255,255,255,0.16)"; // glass top highlight
      c.fillRect(cell.x, cell.y, cell.w, 2);
      if (cell.w > 42) { c.fillStyle = "rgba(0,0,0,0.4)"; // mullion
        c.fillRect(cell.x + cell.w / 2 - 1, cell.y, 3, cell.h); }
    }
  });
  const emissiveMap = canvasTex(512, 512, (c) => {
    c.fillStyle = "#000"; c.fillRect(0, 0, 512, 512);
    for (const cell of cells) if (cell.lit) {
      c.fillStyle = cell.lit; c.globalAlpha = cell.a;
      c.fillRect(cell.x, cell.y + cell.h * cell.blind, cell.w, cell.h * (1 - cell.blind));
    }
    c.globalAlpha = 1;
  });
  map.repeat.set(tile, tile); emissiveMap.repeat.set(tile, tile);
  return new THREE.MeshStandardMaterial({ map, emissiveMap, emissive: 0xffffff,
    emissiveIntensity: 0.62, roughness: 0.82 });
};
const storefrontMat = (seed: number, sign: string) => {
  const rnd = seededRng(seed);
  const map = canvasTex(512, 128, (c) => {
    c.fillStyle = "#1c2129"; c.fillRect(0, 0, 512, 128);
    c.fillStyle = sign; c.fillRect(0, 0, 512, 26); // sign band
    c.fillStyle = "rgba(255,255,255,0.85)";
    for (let x = 14; x < 480; x += 34 + rnd() * 60) c.fillRect(x, 8, 18 + rnd() * 42, 10);
    for (let x = 8; x < 500;) { // big warm shop glass, irregular bays
      const w = 52 + rnd() * 78;
      const g = c.createLinearGradient(0, 34, 0, 128);
      const warmShop = rnd() < 0.78;
      g.addColorStop(0, warmShop ? "#ffdf9e" : "#bfe2ff");
      g.addColorStop(1, warmShop ? "#8a5a28" : "#33506e");
      c.fillStyle = g; c.globalAlpha = 0.72 + rnd() * 0.28;
      c.fillRect(x, 36, w - 10, 86);
      c.globalAlpha = 1; c.fillStyle = "rgba(0,0,0,0.55)";
      for (let m = x + 16; m < x + w - 12; m += 18) c.fillRect(m, 36, 3, 86);
      if (rnd() < 0.3) { // awning stripes
        for (let a = 0; a < w - 10; a += 16) {
          c.fillStyle = (a / 16) % 2 ? "rgba(20,24,32,0.9)" : sign;
          c.fillRect(x + a, 30, 16, 9);
        }
      }
      x += w + 8;
    }
  });
  map.repeat.set(0.045, 0.24);
  return new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff,
    emissiveIntensity: 0.34, roughness: 0.6 });
};
const roofTex = () => canvasTex(256, 256, (c) => {
  c.fillStyle = "#2b3342"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) {
    c.fillStyle = `rgba(200,205,215,${Math.random() * 0.09})`;
    c.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 3;
  c.strokeRect(4, 4, 248, 248);
});
function ribbon(a: THREE.Vector3, b: THREE.Vector3, width: number, h: number) {
  const dir = b.clone().sub(a); const len = dir.length(); dir.normalize();
  const side = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(width / 2);
  const g = new THREE.BufferGeometry();
  const pts = [a.clone().add(side), a.clone().sub(side), b.clone().add(side), b.clone().sub(side)];
  pts.forEach((p) => { p.y = h; });
  g.setFromPoints(pts);
  g.setIndex([0, 1, 2, 1, 3, 2]);
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, len / 14, 1, len / 14], 2));
  g.computeVertexNormals();
  return g;
}

// ---- procedural car factory: shared geometry/materials, hero detail for
// player+police, lighter variants for traffic (phone draw-call budget) ----
const geoCache = new Map<string, THREE.BufferGeometry>();
function rbox(w: number, h: number, d: number, r = 0.12) {
  const k = `r${w},${h},${d},${r}`;
  if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, h / 2.01, d / 2.01)));
  return geoCache.get(k)!;
}
function box(w: number, h: number, d: number) {
  const k = `b${w},${h},${d}`;
  if (!geoCache.has(k)) geoCache.set(k, new THREE.BoxGeometry(w, h, d));
  return geoCache.get(k)!;
}
function cyl(rt: number, rb: number, h: number, seg = 14) {
  const k = `c${rt},${rb},${h},${seg}`;
  if (!geoCache.has(k)) geoCache.set(k, new THREE.CylinderGeometry(rt, rb, h, seg));
  return geoCache.get(k)!;
}
const paintCache = new Map<number, THREE.Material>();
const paintMat = (color: number) => {
  if (!paintCache.has(color)) paintCache.set(color, new THREE.MeshPhysicalMaterial({
    color, metalness: 0.35, roughness: 0.3, clearcoat: 0.85, clearcoatRoughness: 0.22 }));
  return paintCache.get(color)!;
};
const MAT = {
  glass: new THREE.MeshPhysicalMaterial({ color: 0x16222f, metalness: 0.9, roughness: 0.08, clearcoat: 1 }),
  trim: new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.65, metalness: 0.3 }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xc7ced8, metalness: 0.95, roughness: 0.18 }),
  tyre: new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.95 }),
  head: new THREE.MeshStandardMaterial({ color: 0xfff2c4, emissive: 0xffdf8a, emissiveIntensity: 3.4 }),
  drl: new THREE.MeshStandardMaterial({ color: 0xeaf6ff, emissive: 0xbfe2ff, emissiveIntensity: 2.6 }),
  tail: new THREE.MeshStandardMaterial({ color: 0x7a0d0d, emissive: 0xe01111, emissiveIntensity: 1.9 }),
  white: new THREE.MeshPhysicalMaterial({ color: 0xf2f4f6, metalness: 0.25, roughness: 0.35, clearcoat: 0.6 }),
};
function pinLabelTex(text: string, bg: string, fg: string, border: string) {
  return canvasTex(320, 128, (c) => {
    c.fillStyle = bg; c.strokeStyle = border; c.lineWidth = 12;
    c.beginPath(); c.roundRect(8, 8, 304, 112, 34); c.fill(); c.stroke();
    c.fillStyle = fg; c.font = "900 64px Arial"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(text, 160, 68);
  });
}
function labelTex(text: string, bg: string, fg: string, sub = "") {
  return canvasTex(256, 96, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, 256, 96);
    c.fillStyle = fg; c.font = "900 52px Arial"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(text, 128, sub ? 38 : 50);
    if (sub) { c.font = "700 24px Arial"; c.fillText(sub, 128, 74); }
  });
}
const checkerTex = () => canvasTex(128, 32, (c) => {
  for (let y = 0; y < 2; y++) for (let x = 0; x < 16; x++) {
    c.fillStyle = (x + y) % 2 ? "#111" : "#f5f5f5"; c.fillRect(x * 8, y * 16, 8, 16);
  }
});
const glowTex = () => canvasTex(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(0.35, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
});
let sharedGlow: THREE.Texture | null = null;
function add(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material,
  x: number, y: number, z: number, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = true;
  parent.add(m); return m;
}
export type CarVariant = 0 | 1 | 2 | 3 | 4; // sedan hatch suv van pickup
function makeCar(body: number, opts: { taxi?: boolean; police?: boolean; variant?: CarVariant } = {}) {
  const car = new THREE.Group();
  const shell = new THREE.Group(); car.add(shell); // roll/pitch without heading
  const paint = paintMat(body);
  const variant = opts.variant ?? 0;
  const tall = variant === 2 || variant === 3;
  // layered rounded body: rocker, shoulder, hood, deck — no single slab
  add(shell, rbox(4.9, 0.6, 2.02, 0.18), paint, 0, 0.58, 0);
  add(shell, rbox(4.55, 0.36, 1.92, 0.16), paint, -0.05, 0.94, 0);
  add(shell, rbox(1.55, 0.2, 1.76, 0.09), paint, 1.6, 1.06, 0, -0.07); // hood
  if (variant !== 3) add(shell, rbox(1.05, 0.18, 1.8, 0.08), paint, -1.92, 1.08, 0, 0.05); // deck
  add(shell, rbox(0.34, 0.42, 1.98, 0.14), MAT.trim, 2.42, 0.5, 0); // front bumper
  add(shell, rbox(0.3, 0.42, 1.98, 0.14), MAT.trim, -2.42, 0.52, 0); // rear bumper
  add(shell, box(0.1, 0.26, 1.15), MAT.trim, 2.56, 0.78, 0); // grille
  add(shell, box(4.3, 0.16, 2.06), MAT.trim, 0, 0.3, 0); // side skirts / rocker shadow line
  // cabin by variant
  const cab = variant === 3 ? { len: 1.7, x: 1.25, h: 0.95 }
    : variant === 4 ? { len: 1.8, x: 0.85, h: 0.72 }
    : variant === 2 ? { len: 2.9, x: -0.35, h: 0.8 }
    : variant === 1 ? { len: 2.7, x: -0.45, h: 0.66 }
    : { len: 2.35, x: -0.28, h: 0.64 };
  const cabY = 1.1 + cab.h / 2;
  add(shell, rbox(cab.len, cab.h, 1.68, 0.2), MAT.glass, cab.x, cabY, 0);
  add(shell, rbox(cab.len * 0.78, 0.15, 1.52, 0.07), paint, cab.x - 0.08, cabY + cab.h / 2 + 0.03, 0); // roof
  for (const sz of [0.8, -0.8]) { // A/C pillars + mirrors
    add(shell, box(0.14, cab.h, 0.1), paint, cab.x + cab.len / 2 - 0.18, cabY, sz, -0.32);
    add(shell, box(0.16, cab.h, 0.1), paint, cab.x - cab.len / 2 + 0.2, cabY, sz, 0.3);
    add(shell, box(0.3, 0.07, 0.07), MAT.trim, cab.x + cab.len / 2 - 0.05, cabY + 0.08, sz * 1.14);
    add(shell, rbox(0.34, 0.2, 0.1, 0.04), paint, cab.x + cab.len / 2 - 0.05, cabY + 0.1, sz * 1.24);
  }
  if (variant === 2) for (const sz of [0.62, -0.62]) // roof rails
    add(shell, cyl(0.045, 0.045, 2.2, 8), MAT.chrome, cab.x - 0.1, cabY + cab.h / 2 + 0.16, sz).rotation.z = Math.PI / 2;
  if (variant === 4) { // pickup bed walls
    for (const sz of [0.92, -0.92]) add(shell, box(1.9, 0.5, 0.12), paint, -1.45, 1.05, sz);
    add(shell, box(0.12, 0.5, 1.9), paint, -2.38, 1.05, 0);
  }
  if (variant === 3) add(shell, rbox(2.9, 1.15, 1.94, 0.14), paint, -0.95, 1.42, 0); // van cargo box
  // lights: housings, lenses, DRL strip, full-width tail bar
  for (const sz of [0.64, -0.64]) {
    add(shell, rbox(0.16, 0.24, 0.52, 0.07), MAT.trim, 2.5, 0.86, sz);
    add(shell, rbox(0.1, 0.17, 0.44, 0.06), MAT.head, 2.58, 0.86, sz);
    add(shell, box(0.06, 0.05, 0.46), MAT.drl, 2.62, 0.99, sz);
    add(shell, rbox(0.12, 0.2, 0.5, 0.06), MAT.tail, -2.52, 0.88, sz);
  }
  add(shell, box(0.1, 0.16, 1.82), MAT.tail, -2.54, 0.94, 0);
  add(shell, box(0.12, 0.18, 0.7), MAT.trim, -2.55, 0.94, 0); // dark centre panel
  const rearGlass = add(shell, box(0.08, cab.h * 0.72, 1.42), MAT.glass,
    cab.x - cab.len / 2 + 0.02, cabY + 0.04, 0, 0.34);
  rearGlass.castShadow = false;
  const frontGlass = add(shell, box(0.08, cab.h * 0.72, 1.42), MAT.glass,
    cab.x + cab.len / 2 - 0.02, cabY + 0.04, 0, -0.36);
  frontGlass.castShadow = false;
  add(shell, box(0.05, 0.2, 0.62), MAT.white, -2.58, 0.58, 0); // plate
  // wheels: steer group > spin group, tyre + rim + spokes + hub, arches
  const spins: THREE.Group[] = [], steers: THREE.Group[] = [];
  const archGeo = new THREE.TorusGeometry(0.47, 0.075, 8, 18, Math.PI);
  for (const [wx, wz, front] of [[1.62, 0.98, 1], [1.62, -0.98, 1], [-1.62, 0.98, 0], [-1.62, -0.98, 0]] as const) {
    const arch = new THREE.Mesh(archGeo, MAT.trim);
    arch.position.set(wx, 0.42, wz * 1.02); shell.add(arch);
    const steer = new THREE.Group(); steer.position.set(wx, 0.38, wz); car.add(steer);
    const spin = new THREE.Group(); steer.add(spin);
    const tyre = new THREE.Mesh(cyl(0.38, 0.38, 0.3, 20), MAT.tyre);
    tyre.rotation.x = Math.PI / 2; spin.add(tyre);
    const rim = new THREE.Mesh(cyl(0.23, 0.23, 0.32, 16), MAT.chrome);
    rim.rotation.x = Math.PI / 2; spin.add(rim);
    if (opts.taxi || opts.police) for (let i = 0; i < 5; i++) {
      const spoke = new THREE.Mesh(box(0.09, 0.4, 0.34), MAT.trim);
      spoke.rotation.z = (i / 5) * Math.PI * 2; spin.add(spoke);
    }
    const hub = new THREE.Mesh(cyl(0.09, 0.09, 0.36, 10), MAT.chrome);
    hub.rotation.x = Math.PI / 2; spin.add(hub);
    spins.push(spin); if (front) steers.push(steer);
  }
  car.userData.spins = spins; car.userData.steers = steers; car.userData.shell = shell;
  const detailed = opts.taxi || opts.police;
  if (detailed) { // door seams + handles
    for (const sz of [1.02, -1.02]) {
      for (const dx of [0.62, -0.55]) add(shell, box(0.035, 0.62, 0.02), MAT.trim, dx, 0.78, sz);
      for (const dx of [0.35, -0.82]) add(shell, box(0.3, 0.05, 0.03), MAT.chrome, dx, 0.98, sz);
    }
  }
  if (opts.taxi) {
    const signMat = new THREE.MeshStandardMaterial({ map: labelTex("TAXI", "#fff6d8", "#161006"),
      emissive: 0xffd76a, emissiveIntensity: 0.9, emissiveMap: labelTex("TAXI", "#000", "#ffd76a") });
    add(shell, rbox(1.1, 0.44, 0.52, 0.08), signMat, cab.x - 0.08, cabY + cab.h / 2 + 0.3, 0);
    const chk = new THREE.MeshStandardMaterial({ map: checkerTex(), roughness: 0.5 });
    chk.map!.repeat.set(3, 1);
    for (const sz of [1.03, -1.03]) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.3), chk);
      stripe.position.set(0, 0.52, sz); if (sz < 0) stripe.rotation.y = Math.PI;
      shell.add(stripe);
    }
  }
  if (opts.police) {
    const doorMat = new THREE.MeshStandardMaterial({
      map: labelTex("POLICE", "#f2f4f6", "#14213d", "SEATTLE"), roughness: 0.4 });
    for (const sz of [1.03, -1.03]) {
      const door = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.78), doorMat);
      door.position.set(-0.15, 0.72, sz); if (sz < 0) door.rotation.y = Math.PI;
      shell.add(door);
      add(shell, box(4.6, 0.14, 0.03), paintMat(0x1d4ed8), 0, 0.36, sz); // blue stripe
    }
    const copWhite = new THREE.MeshBasicMaterial({ color: 0xeef2f6 });
    add(shell, rbox(1.5, 0.12, 1.72, 0.05), copWhite, 1.62, 1.2, 0, -0.07);
    add(shell, box(0.1, 0.5, 1.66), copWhite, 2.54, 0.7, 0);
    add(shell, box(0.1, 0.22, 1.7), new THREE.MeshBasicMaterial({ color: 0x1d4ed8 }), 2.56, 0.42, 0);
    // front identity reads in the mirror at a glance: POLICE plate + headlight glows
    const noseMat = new THREE.MeshBasicMaterial({ map: labelTex("POLICE", "#f2f4f6", "#14213d") });
    const nose = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.46), noseMat);
    nose.position.set(2.63, 1.02, 0); nose.rotation.y = Math.PI / 2; shell.add(nose);
    sharedGlow ??= glowTex();
    for (const sz of [0.64, -0.64]) {
      const hg = new THREE.Sprite(new THREE.SpriteMaterial({ map: sharedGlow!, color: 0xfff2c4,
        transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
      hg.position.set(2.72, 0.86, sz); hg.scale.setScalar(1.7); shell.add(hg);
    }
    // push bar
    for (const sz of [0.55, -0.55]) add(shell, cyl(0.06, 0.06, 0.85, 8), MAT.trim, 2.78, 0.62, sz);
    for (const hy of [0.42, 0.82]) {
      const bar = add(shell, cyl(0.06, 0.06, 1.3, 8), MAT.trim, 2.78, hy, 0);
      bar.rotation.x = Math.PI / 2;
    }
    // lightbar: housing, red/blue lenses, additive strobe glows
    add(shell, rbox(0.5, 0.14, 1.7, 0.05), MAT.trim, cab.x - 0.08, cabY + cab.h / 2 + 0.18, 0);
    const red = add(shell, rbox(0.56, 0.4, 0.82, 0.07),
      new THREE.MeshStandardMaterial({ color: 0x330000, emissive: 0xff2020, emissiveIntensity: 0.3 }),
      cab.x - 0.08, cabY + cab.h / 2 + 0.34, 0.42);
    const blue = add(shell, rbox(0.56, 0.4, 0.82, 0.07),
      new THREE.MeshStandardMaterial({ color: 0x000033, emissive: 0x2255ff, emissiveIntensity: 0.3 }),
      cab.x - 0.08, cabY + cab.h / 2 + 0.3, -0.42);
    sharedGlow ??= glowTex();
    const mkGlow = (color: number, z: number) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sharedGlow!, color,
        transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      sp.position.set(cab.x - 0.08, cabY + cab.h / 2 + 0.34, z); sp.scale.setScalar(4.2);
      shell.add(sp); return sp;
    };
    car.userData.red = red; car.userData.blue = blue;
    car.userData.redGlow = mkGlow(0xff2a2a, 0.42); car.userData.blueGlow = mkGlow(0x2a5cff, -0.42);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(7.5, 24),
      new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.09; car.add(glow);
    car.userData.glow = glow;
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(3.1, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.44, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.04; shadow.scale.set(1.05, 0.42, 1);
  car.add(shadow);
  const beam = new THREE.Mesh(new THREE.CircleGeometry(7, 24),
    new THREE.MeshBasicMaterial({ color: 0xffdf9a, transparent: true, opacity: detailed ? 0.15 : 0.09, depthWrite: false }));
  beam.rotation.x = -Math.PI / 2; beam.position.set(9.5, 0.06, 0); beam.scale.set(1.7, 0.55, 1);
  car.add(beam);
  void tall;
  return car;
}
function spinWheels(car: THREE.Group, speed: number, dt: number, steer = 0) {
  const spins = car.userData.spins as THREE.Group[] | undefined;
  if (spins) for (const s of spins) s.rotation.z -= (speed * dt) / 0.38;
  const steers = car.userData.steers as THREE.Group[] | undefined;
  if (steers) for (const s of steers) s.rotation.y = steer;
}
export class Scene3D {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera: THREE.PerspectiveCamera;
  playerCar: THREE.Group; policeCars: THREE.Group[] = []; trafficCars: THREE.Group[] = [];
  cones: THREE.Mesh[] = []; exitGroup = new THREE.Group();
  sun: THREE.DirectionalLight; camHeading = 0; introT = 0; streaks: THREE.LineSegments;
  smoke: THREE.Points; smokeData: Float32Array; frame = 0; fps = 0;
  buildingMeshes: { mesh: THREE.Mesh; mats: THREE.MeshStandardMaterial[]; minX: number; maxX: number; minY: number; maxY: number; height: number }[] = [];
  policeLight = new THREE.PointLight(0xff2020, 0, 130, 1.5);
  policeLight2 = new THREE.PointLight(0x2255ff, 0, 130, 1.5);
  policeWash: THREE.Mesh;
  mirrorCam = new THREE.PerspectiveCamera(23, 198 / 94, 0.5, 900);
  hemi!: THREE.HemisphereLight;
  mirrorEnabled = true; mirrorRect = { x: 0, y: 0, w: 198, h: 94 };
  mirrorHide: THREE.Object3D[] = [];
  signalLights: THREE.InstancedMesh | null = null; signalAt = -1;
  drawCalls = 0; prevSpeed = 0; camBackSmooth = TUNING.cameraBack;
  playerPin = new THREE.Group();
  guideChevrons: THREE.Mesh[] = []; junctionArrow!: THREE.Mesh; routeLine = new THREE.Group(); routeKey = "";
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.38;
    this.camera = new THREE.PerspectiveCamera(58, 1, 0.5, 4200);
    this.scene.fog = new THREE.FogExp2(0x35405e, 0.00038);
    this.scene.background = new THREE.Color(0x27324e);
    const skyTex = canvasTex(16, 256, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "#101a33"); g.addColorStop(0.55, "#35456e");
      g.addColorStop(0.78, "#b0623a"); g.addColorStop(1, "#2a2118");
      c.fillStyle = g; c.fillRect(0, 0, 16, 256);
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(2600, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
    this.scene.add(sky);
    const hemi = new THREE.HemisphereLight(0xa8c4f0, 0x3a2c1c, 1.75);
    this.hemi = hemi;
    this.scene.add(hemi);
    this.sun = new THREE.DirectionalLight(0xffb36b, 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    const sc = this.sun.shadow.camera;
    sc.left = -260; sc.right = 260; sc.top = 260; sc.bottom = -260; sc.far = 1400;
    this.sun.shadow.bias = -0.0004;
    this.scene.add(this.sun, this.sun.target);
    this.buildCity();
    this.scene.add(this.policeLight, this.policeLight2);
    this.policeWash = new THREE.Mesh(new THREE.CircleGeometry(30, 32),
      new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0, depthWrite: false }));
    this.policeWash.rotation.x = -Math.PI / 2; this.policeWash.position.y = 0.14;
    this.scene.add(this.policeWash);
    this.playerCar = makeCar(0xf7b500, { taxi: true });
    this.scene.add(this.playerCar);
    const pinRing = new THREE.Mesh(new THREE.TorusGeometry(16, 2.6, 10, 40),
      new THREE.MeshBasicMaterial({ color: 0xffd76a, fog: false, depthTest: false }));
    pinRing.rotation.x = Math.PI / 2; pinRing.position.y = 1.2;
    const pinDot = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1.4, 24),
      new THREE.MeshBasicMaterial({ color: 0xf7b500, fog: false, depthTest: false }));
    pinDot.position.y = 1.2;
    pinRing.renderOrder = 999; pinDot.renderOrder = 999;
    const youLabel = new THREE.Sprite(new THREE.SpriteMaterial({
      map: pinLabelTex("YOU", "#0a0d14", "#ffffff", "#ffd76a"), transparent: true,
      depthTest: false, fog: false }));
    youLabel.scale.set(205, 82, 1); youLabel.position.y = 58; youLabel.name = "youLabel"; youLabel.renderOrder = 999;
    this.playerPin.add(pinRing, pinDot, youLabel);
    this.playerPin.visible = false;
    this.scene.add(this.playerPin);
    // speed streaks around camera
    const n = 140, pos = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = 14 + Math.random() * 42;
      const x = Math.cos(a) * r, y = Math.random() * 16 + 1, z = Math.sin(a) * r;
      pos.set([x, y, z, x, y, z + 3.2], i * 6);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.streaks = new THREE.LineSegments(sg,
      new THREE.LineBasicMaterial({ color: 0xcfe4ff, transparent: true, opacity: 0 }));
    this.scene.add(this.streaks);
    // drift smoke
    this.smokeData = new Float32Array(240 * 3);
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(this.smokeData, 3));
    this.smoke = new THREE.Points(pg, new THREE.PointsMaterial({
      color: 0xd8dde6, size: 2.6, transparent: true, opacity: 0.4, depthWrite: false }));
    this.scene.add(this.smoke);
    // route guidance: road chevrons ahead + big arrow at next junction
    const chevShape = new THREE.Shape();
    chevShape.moveTo(3.1, 0); chevShape.lineTo(-1.5, 2.2); chevShape.lineTo(-0.3, 0);
    chevShape.lineTo(-1.5, -2.2); chevShape.closePath();
    const chevGeo = new THREE.ShapeGeometry(chevShape);
    chevGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 6; i++) {
      const chev = new THREE.Mesh(chevGeo, new THREE.MeshBasicMaterial({
        color: 0x2eff8a, transparent: true, opacity: 0.7, depthWrite: false }));
      chev.position.y = 0.22; chev.renderOrder = 6; chev.visible = false;
      this.scene.add(chev); this.guideChevrons.push(chev);
    }
    this.junctionArrow = new THREE.Mesh(chevGeo, new THREE.MeshBasicMaterial({
      color: 0x2eff8a, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false }));
    this.junctionArrow.scale.setScalar(3.4); this.junctionArrow.position.y = 1.4;
    this.junctionArrow.renderOrder = 996; this.junctionArrow.visible = false;
    this.scene.add(this.junctionArrow);
    this.routeLine.visible = false;
    this.scene.add(this.routeLine);
    this.resize();
  }
  buildCity() {
    const b = MAP.bounds;
    // water (Puget Sound west + Lake Union north-east) and land
    const water = new THREE.Mesh(new THREE.PlaneGeometry(5200, 5200),
      new THREE.MeshStandardMaterial({ color: 0x0d2c4a, metalness: 0.85, roughness: 0.18 }));
    water.rotation.x = -Math.PI / 2; water.position.set(-900, -0.6, 0); this.scene.add(water);
    const land = new THREE.Mesh(new THREE.PlaneGeometry(b.maxX - b.minX + 700, b.maxY - b.minY + 700),
      new THREE.MeshStandardMaterial({ color: 0x2c3138, roughness: 0.95 }));
    land.rotation.x = -Math.PI / 2;
    land.position.set((b.minX + b.maxX) / 2, -0.08, -(b.minY + b.maxY) / 2);
    land.receiveShadow = true; this.scene.add(land);
    // parks
    const parkM = new THREE.MeshStandardMaterial({ color: 0x1f4a2c, roughness: 1 });
    for (const park of MAP.details.parks) {
      const shape = new THREE.Shape();
      park[0]!.forEach((v, i) => { if (i % 2 === 0) { const x = v, y = park[0]![i + 1]!; i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y); } });
      const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), parkM);
      m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.receiveShadow = true; this.scene.add(m);
    }
    // roads: sidewalk ribbon + wet asphalt ribbon + dashes + lane lines
    const walkM = new THREE.MeshStandardMaterial({ color: 0x5d646e, roughness: 0.9, side: THREE.DoubleSide });
    const roadM = new THREE.MeshStandardMaterial({ map: asphaltTex(), metalness: 0.55, roughness: 0.34, side: THREE.DoubleSide });
    const dashM = new THREE.MeshBasicMaterial({ color: 0xf5d76a, side: THREE.DoubleSide });
    const laneM = new THREE.MeshBasicMaterial({ color: 0xdfe6ee, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
    const walkGeos: THREE.BufferGeometry[] = [], roadGeos: THREE.BufferGeometry[] = [],
      dashGeos: THREE.BufferGeometry[] = [], laneGeos: THREE.BufferGeometry[] = [];
    const widthFor = (c: string) => c === "primary" ? 24 : c === "secondary" ? 20 : 16;
    for (const e of MAP.edges) {
      const A = nodeById.get(e.from)!, B = nodeById.get(e.to)!;
      const w = widthFor(e.roadClass);
      walkGeos.push(ribbon(V(A.x, A.y), V(B.x, B.y), w + 5, 0.03));
      roadGeos.push(ribbon(V(A.x, A.y), V(B.x, B.y), w, 0.07));
      const len = Math.hypot(B.x - A.x, B.y - A.y);
      const dirx = (B.x - A.x) / len, diry = (B.y - A.y) / len;
      for (let d = 7; d < len - 5; d += 11) {
        const cx = A.x + dirx * d, cy = A.y + diry * d;
        dashGeos.push(ribbon(V(cx - dirx * 2.2, cy - diry * 2.2), V(cx + dirx * 2.2, cy + diry * 2.2), 0.42, 0.1));
        for (const off of [-w / 4, w / 4]) {
          const lx = cx - diry * off, ly = cy + dirx * off;
          laneGeos.push(ribbon(V(lx - dirx * 2.6, ly - diry * 2.6), V(lx + dirx * 2.6, ly + diry * 2.6), 0.26, 0.1));
        }
      }
    }
    for (const [geos, mat] of [[walkGeos, walkM], [roadGeos, roadM], [dashGeos, dashM], [laneGeos, laneM]] as const) {
      const merged = new THREE.Mesh(mergeGeometries(geos), mat);
      merged.receiveShadow = true; this.scene.add(merged);
    }
    // junction discs + crosswalks
    const discM = new THREE.MeshStandardMaterial({ map: asphaltTex(), metalness: 0.5, roughness: 0.36 });
    const discGeos = MAP.nodes.map((n) => {
      const g = new THREE.CircleGeometry(11.5, 28);
      g.rotateX(-Math.PI / 2); g.translate(n.x, 0.075, -n.y); return g;
    });
    const discs = new THREE.Mesh(mergeGeometries(discGeos), discM);
    discs.receiveShadow = true; this.scene.add(discs);
    // buildings extruded from OSM footprints: 10 seeded irregular facades,
    // per-building tint, lit storefront podium, setbacks on tall blocks
    const facadeSpecs: [string, number, number, number][] = [
      ["#96836a", 11, 0.14, 0.066], ["#72849a", 23, 0.16, 0.07], ["#9a7a68", 37, 0.16, 0.062],
      ["#657c8e", 41, 0.13, 0.072], ["#8a7f72", 53, 0.17, 0.066], ["#5d6b7d", 67, 0.17, 0.063],
      ["#a08b74", 71, 0.12, 0.07], ["#6e7f74", 83, 0.2, 0.065], ["#7d6a7a", 97, 0.15, 0.068],
      ["#87919c", 103, 0.18, 0.061],
    ];
    const facades = facadeSpecs.map(([base, seed, lit, tile]) => facadeMats(base, seed, lit, tile));
    const storefronts = [storefrontMat(201, "#b91c1c"), storefrontMat(211, "#0e7490"),
      storefrontMat(223, "#b45309"), storefrontMat(239, "#14532d")];
    const podiumGeos: THREE.BufferGeometry[][] = storefronts.map(() => []);
    const roofM = new THREE.MeshStandardMaterial({ map: roofTex(), roughness: 0.95 });
    roofM.map!.repeat.set(0.04, 0.04);
    const m4 = new THREE.Matrix4();
    const roofGeos: THREE.BufferGeometry[] = [];
    const hash = (i: number) => ((i * 2654435761) >>> 0) / 4294967296;
    MAP.details.buildings.forEach(([rawPoly, lvl], idx) => {
      // shrink footprints toward centroid so walls never intrude on road corridor
      let cx = 0, cy = 0; const n = rawPoly.length / 2;
      for (let i = 0; i < rawPoly.length; i += 2) { cx += rawPoly[i]! / n; cy += rawPoly[i + 1]! / n; }
      const shrink = (k: number) => rawPoly.map((v, i) =>
        (i % 2 === 0 ? cx + (v - cx) * k : cy + (v - cy) * k));
      const shapeOf = (poly: number[]) => {
        const shape = new THREE.Shape();
        for (let i = 0; i < poly.length; i += 2) {
          const x = poly[i]!, y = poly[i + 1]!;
          i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
        }
        return shape;
      };
      const poly = shrink(0.72);
      const shape = shapeOf(poly);
      const height = Math.min(150, 10 + lvl * 3.4);
      const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const mat = facades[Math.floor(hash(idx) * facades.length)]!.clone();
      mat.color.setHSL(0.07 + hash(idx + 500) * 0.12, 0.05 + hash(idx + 900) * 0.1,
        0.88 + hash(idx + 1300) * 0.14);
      const capMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(0.6, 0.08, 0.12 + hash(idx + 41) * 0.06), roughness: 0.96 });
      const mesh = new THREE.Mesh(geo, [capMat, mat]);
      mesh.castShadow = true; mesh.receiveShadow = true; this.scene.add(mesh);
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (let i = 0; i < poly.length; i += 2) {
        minX = Math.min(minX, poly[i]!); maxX = Math.max(maxX, poly[i]!);
        minY = Math.min(minY, poly[i + 1]!); maxY = Math.max(maxY, poly[i + 1]!);
      }
      this.buildingMeshes.push({ mesh, mats: [capMat, mat], minX, maxX, minY, maxY, height });
      // lit retail podium, merged per storefront variant (4 draw calls)
      const podium = new THREE.ExtrudeGeometry(shapeOf(shrink(0.745)),
        { depth: 4.4, bevelEnabled: false });
      podium.rotateX(-Math.PI / 2);
      podiumGeos[Math.floor(hash(idx + 77) * storefronts.length)]!.push(podium);
      // setback crown on tall blocks, own mesh so occlusion fade still works
      if (lvl >= 14) {
        const topH = 8 + hash(idx + 31) * 16;
        const topGeo = new THREE.ExtrudeGeometry(shapeOf(shrink(0.5)),
          { depth: topH, bevelEnabled: false });
        topGeo.rotateX(-Math.PI / 2); topGeo.translate(0, height, 0);
        const topMat = mat.clone();
        const top = new THREE.Mesh(topGeo, [capMat.clone(), topMat]);
        top.castShadow = true; this.scene.add(top);
        this.buildingMeshes.push({ mesh: top, mats: top.material as THREE.MeshStandardMaterial[], minX, maxX, minY, maxY, height: height + topH });
      }
      const roof = new THREE.ShapeGeometry(shape);
      roof.rotateX(-Math.PI / 2); roof.translate(0, height + 0.06, 0);
      roofGeos.push(roof);
    });
    podiumGeos.forEach((geos, i) => {
      if (!geos.length) return;
      const podium = new THREE.Mesh(mergeGeometries(geos), storefronts[i]!);
      this.scene.add(podium); this.mirrorHide.push(podium);
    });
    const roofs = new THREE.Mesh(mergeGeometries(roofGeos), roofM);
    roofs.receiveShadow = true; this.scene.add(roofs); this.mirrorHide.push(roofs);
    // roof variety: 2 varied plant boxes per building + water towers on some
    const roofBoxes = new THREE.InstancedMesh(new THREE.BoxGeometry(6, 3, 5),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }),
      MAP.details.buildings.length * 2);
    const roofCols = [0x4a5260, 0x5d5648, 0x3f4a42, 0x63504a, 0x46536b].map((c) => new THREE.Color(c));
    const towers = new THREE.InstancedMesh(new THREE.CylinderGeometry(2.6, 3, 6.5, 12),
      new THREE.MeshStandardMaterial({ color: 0x6b4a33, roughness: 0.9 }),
      Math.ceil(MAP.details.buildings.length / 4));
    let towerAt = 0;
    MAP.details.buildings.forEach(([poly, lvl], i) => {
      let cx = 0, cy = 0; const n = poly.length / 2;
      for (let j = 0; j < poly.length; j += 2) { cx += poly[j]! / n; cy += poly[j + 1]! / n; }
      const h = Math.min(150, 10 + lvl * 3.4);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, hash(i + 7) * Math.PI, 0));
      for (let k = 0; k < 2; k++) {
        const sc = k === 0 ? 0.8 + hash(i + 13) * 0.9 : 0.35 + hash(i + 17) * 0.55;
        m4.compose(new THREE.Vector3(cx + (hash(i + k * 3) - 0.5) * 9, h + 1.5 * sc,
          -cy + (hash(i + k * 5 + 2) - 0.5) * 9), q, new THREE.Vector3(sc, sc, sc));
        roofBoxes.setMatrixAt(i * 2 + k, m4);
        roofBoxes.setColorAt(i * 2 + k, roofCols[Math.floor(hash(i + k) * roofCols.length)]!);
      }
      if (i % 4 === 0 && towerAt < towers.count) {
        m4.makeTranslation(cx + 4, h + 3.4, -cy - 3);
        towers.setMatrixAt(towerAt++, m4);
      }
    });
    towers.count = towerAt;
    this.scene.add(roofBoxes, towers); this.mirrorHide.push(roofBoxes, towers);
    // trees (instanced canopy + trunk)
    const trees = MAP.details.trees;
    const canopy = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 1),
      new THREE.MeshStandardMaterial({ color: 0x245c33, roughness: 1 }), trees.length);
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.3, 3.4, 6),
      new THREE.MeshStandardMaterial({ color: 0x4a3826, roughness: 1 }), trees.length);
    trees.forEach(([x, y], i) => {
      m4.makeTranslation(x!, 5.6, -y!); canopy.setMatrixAt(i, m4);
      m4.makeTranslation(x!, 1.7, -y!); trunk.setMatrixAt(i, m4);
    });
    canopy.castShadow = true; this.scene.add(canopy, trunk);
    // street lamps: pole + warm globe + light pool
    const lamps = MAP.details.lamps;
    const pole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.18, 8.5, 6),
      new THREE.MeshStandardMaterial({ color: 0x2c3138, metalness: 0.7, roughness: 0.4 }), lamps.length);
    const globe = new THREE.InstancedMesh(new THREE.SphereGeometry(0.55, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc36b, emissiveIntensity: 3.4 }), lamps.length);
    const pool = new THREE.InstancedMesh(new THREE.CircleGeometry(11, 24),
      new THREE.MeshBasicMaterial({ color: 0xffbe6e, transparent: true, opacity: 0.14, depthWrite: false }), lamps.length);
    lamps.forEach(([x, y], i) => {
      m4.makeTranslation(x!, 4.25, -y!); pole.setMatrixAt(i, m4);
      m4.makeTranslation(x!, 8.6, -y!); globe.setMatrixAt(i, m4);
      m4.makeRotationX(-Math.PI / 2).setPosition(x!, 0.12, -y!); pool.setMatrixAt(i, m4);
    });
    this.scene.add(pole, globe, pool);
    // neon signs at POIs (instanced, instance-colour glow)
    const neonCols = [0xff2e88, 0x22d3ee, 0xffb020, 0x7c5cff, 0x2effa8];
    const pois = MAP.details.pois.slice(0, 46);
    const neonSigns = new THREE.InstancedMesh(box(5.5, 1.5, 0.3),
      new THREE.MeshBasicMaterial({ color: 0xffffff }), pois.length);
    const neonPools = new THREE.InstancedMesh(new THREE.CircleGeometry(9, 20),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false }), pois.length);
    {
      const m4n = new THREE.Matrix4(), qn = new THREE.Quaternion(), en = new THREE.Euler();
      pois.forEach(([x, y], i) => {
        qn.setFromEuler(en.set(0, (i * 0.7) % Math.PI, 0));
        m4n.compose(new THREE.Vector3(x, 6.5 + (i % 4), -y), qn, new THREE.Vector3(1, 1, 1));
        neonSigns.setMatrixAt(i, m4n);
        neonSigns.setColorAt(i, new THREE.Color(neonCols[i % neonCols.length]!));
        qn.setFromEuler(en.set(-Math.PI / 2, 0, 0));
        m4n.compose(new THREE.Vector3(x, 0.13, -y), qn, new THREE.Vector3(1, 1, 1));
        neonPools.setMatrixAt(i, m4n);
        neonPools.setColorAt(i, new THREE.Color(neonCols[i % neonCols.length]!));
      });
    }
    this.scene.add(neonSigns, neonPools);
    this.mirrorHide.push(neonSigns, neonPools);
    this.buildFurniture(widthFor);
    this.buildLandmarks();
    // EXIT beacon: unmissable from the whole-city intro and at street level
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(14, 22, 320, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x2eff8a, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, fog: false, depthTest: false }));
    beam.position.y = 150; beam.renderOrder = 998; beam.name = "beam"; this.exitGroup.add(beam);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 5, 300, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xd8ffe9, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, fog: false, depthTest: false }));
    core.position.y = 150; core.renderOrder = 998; core.name = "beamCore"; this.exitGroup.add(core);
    for (const [name, radius, tube, y] of [["ring1", 9.5, 0.7, 0.6], ["ring2", 14, 0.55, 0.6]] as const) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 10, 44),
        new THREE.MeshBasicMaterial({ color: 0x2eff8a, transparent: true, opacity: 0.95, fog: false, depthTest: false }));
      ring.rotation.x = Math.PI / 2; ring.position.y = y; ring.name = name; ring.renderOrder = 997;
      this.exitGroup.add(ring);
    }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(4.2),
      new THREE.MeshStandardMaterial({ color: 0x0a3319, emissive: 0x2eff8a, emissiveIntensity: 2.8 }));
    gem.position.y = 20; gem.name = "gem"; this.exitGroup.add(gem);
    const exitLabel = new THREE.Sprite(new THREE.SpriteMaterial({
      map: pinLabelTex("EXIT", "#04331a", "#ffffff", "#2eff8a"), transparent: true,
      depthTest: false, fog: false }));
    exitLabel.scale.set(205, 82, 1); exitLabel.position.y = 148;
    exitLabel.name = "exitLabel"; exitLabel.renderOrder = 999;
    this.exitGroup.add(exitLabel);
    this.scene.add(this.exitGroup);
  }

  buildFurniture(widthFor: (c: string) => number) {
    // Instanced street furniture: crosswalks, edge lamps, signals, signs,
    // planters, bollards. Deterministic placement, kept off the drive line.
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(),
      eul = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
    const setM = (mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, ry = 0) => {
      q.setFromEuler(eul.set(0, ry, 0));
      m4.compose(new THREE.Vector3(x, y, z), q, one); mesh.setMatrixAt(i, m4);
    };
    // crosswalk zebra stripes at every junction approach
    const zebra: THREE.BufferGeometry[] = [];
    const lampPts: { x: number; y: number; ang: number }[] = [];
    const planterPts: { x: number; y: number; ang: number }[] = [];
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (const e of MAP.edges) {
      const A = nodeById.get(e.from)!, B = nodeById.get(e.to)!;
      const w = widthFor(e.roadClass);
      const len = Math.hypot(B.x - A.x, B.y - A.y);
      const dx = (B.x - A.x) / len, dy = (B.y - A.y) / len;
      for (const [nx, ny, sx, sy] of [[A.x, A.y, dx, dy], [B.x, B.y, -dx, -dy]] as const) {
        const cx = nx + sx * 14.5, cy = ny + sy * 14.5;
        for (let k = -2; k <= 2; k++) {
          const px = -sy, py = sx; // across-road direction
          zebra.push(ribbon(
            V(cx + px * (k * (w / 5.4) - w / 11), cy + py * (k * (w / 5.4) - w / 11)),
            V(cx + px * (k * (w / 5.4) + w / 11), cy + py * (k * (w / 5.4) + w / 11)), 2.6, 0.11));
        }
      }
      for (let d = 30; d < len - 24; d += 56) {
        const side = (Math.floor(d / 56) % 2 === 0) ? 1 : -1;
        lampPts.push({ x: A.x + dx * d - dy * side * (w / 2 + 2.6),
          y: A.y + dy * d + dx * side * (w / 2 + 2.6), ang: Math.atan2(dy, dx) });
      }
      for (let d = 24; d < len - 20; d += 47) {
        if (rnd() < 0.45) continue;
        const side = rnd() > 0.5 ? 1 : -1;
        planterPts.push({ x: A.x + dx * d - dy * side * (w / 2 + 3.4),
          y: A.y + dy * d + dx * side * (w / 2 + 3.4), ang: Math.atan2(dy, dx) });
      }
    }
    const zebraMesh = new THREE.Mesh(mergeGeometries(zebra),
      new THREE.MeshBasicMaterial({ color: 0xe8edf2, transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
    this.scene.add(zebraMesh);
    // edge streetlights with arms over the road + glow pools
    const poleM = new THREE.MeshStandardMaterial({ color: 0x2c3138, metalness: 0.7, roughness: 0.4 });
    const poles = new THREE.InstancedMesh(cyl(0.13, 0.18, 8.6, 6), poleM, lampPts.length);
    const arms = new THREE.InstancedMesh(box(3.4, 0.14, 0.14), poleM, lampPts.length);
    const globes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.62, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc36b, emissiveIntensity: 3.2 }), lampPts.length);
    const pools = new THREE.InstancedMesh(new THREE.CircleGeometry(10, 20),
      new THREE.MeshBasicMaterial({ color: 0xffbe6e, transparent: true, opacity: 0.12, depthWrite: false }), lampPts.length);
    lampPts.forEach((pt, i) => {
      setM(poles, i, pt.x, 4.3, -pt.y);
      // arm reaches toward road centre: perpendicular to street direction
      const ax = Math.cos(pt.ang + Math.PI / 2), ay = Math.sin(pt.ang + Math.PI / 2);
      const toward = (ax * -pt.x + ay * -pt.y) > 0 ? 1 : -1;
      setM(arms, i, pt.x + ax * toward * 1.6, 8.55, -(pt.y + ay * toward * 1.6), -pt.ang - Math.PI / 2);
      setM(globes, i, pt.x + ax * toward * 3.2, 8.45, -(pt.y + ay * toward * 3.2));
      q.setFromEuler(eul.set(-Math.PI / 2, 0, 0));
      m4.compose(new THREE.Vector3(pt.x + ax * toward * 3.2, 0.12, -(pt.y + ay * toward * 3.2)), q, one);
      pools.setMatrixAt(i, m4);
    });
    this.scene.add(poles, arms, globes, pools);
    // traffic signals from OSM: pole + head + 3 cycling lights (instance colour)
    const sigs = MAP.details.signals;
    const sigPole = new THREE.InstancedMesh(cyl(0.12, 0.16, 6.4, 6), poleM, sigs.length);
    const sigHead = new THREE.InstancedMesh(rbox(0.55, 1.5, 0.55, 0.08), MAT.trim, sigs.length);
    this.signalLights = new THREE.InstancedMesh(new THREE.SphereGeometry(0.19, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff }), sigs.length * 3);
    sigs.forEach(([x0, y0], i) => { const x = x0!, y = y0!;
      setM(sigPole, i, x, 3.2, -y);
      setM(sigHead, i, x, 6.6, -y, i * 0.9);
      for (let k = 0; k < 3; k++)
        setM(this.signalLights!, i * 3 + k, x + Math.sin(i * 0.9) * 0.3, 7.05 - k * 0.45, -y - Math.cos(i * 0.9) * 0.3);
    });
    this.scene.add(sigPole, sigHead, this.signalLights);
    // street-name signs + bollards at junctions
    const signs = new THREE.InstancedMesh(rbox(2.6, 0.55, 0.08, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), MAP.nodes.length);
    const signPosts = new THREE.InstancedMesh(cyl(0.07, 0.09, 3.4, 6), poleM, MAP.nodes.length);
    const bollards = new THREE.InstancedMesh(cyl(0.16, 0.18, 0.95, 8),
      new THREE.MeshStandardMaterial({ color: 0x39414c, metalness: 0.6, roughness: 0.4,
        emissive: 0xffd76a, emissiveIntensity: 0.25 }), MAP.nodes.length * 4);
    const signCols = [new THREE.Color(0x14532d), new THREE.Color(0x1e3a5f), new THREE.Color(0xe8edf2)];
    MAP.nodes.forEach((n, i) => {
      const ox = 11 + (i % 3), oy = 11 - (i % 4);
      setM(signPosts, i, n.x + ox, 1.7, -(n.y + oy));
      setM(signs, i, n.x + ox, 3.3, -(n.y + oy), i * 0.65);
      signs.setColorAt(i, signCols[i % 3]!);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.4;
        setM(bollards, i * 4 + k, n.x + Math.cos(a) * 12.5, 0.48, -(n.y + Math.sin(a) * 12.5));
      }
    });
    this.scene.add(signs, signPosts, bollards);
    // planters with shrubs on sidewalks
    const planters = new THREE.InstancedMesh(rbox(2.6, 0.75, 1.1, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x4a4238, roughness: 0.9 }), planterPts.length);
    const shrubs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.85, 1),
      new THREE.MeshStandardMaterial({ color: 0x2a6b3a, roughness: 1 }), planterPts.length);
    planterPts.forEach((pt, i) => {
      setM(planters, i, pt.x, 0.38, -pt.y, -pt.ang);
      setM(shrubs, i, pt.x, 1.05, -pt.y, i * 1.3);
    });
    shrubs.castShadow = true;
    this.scene.add(planters, shrubs);
  }
  updateSignals(time: number) {
    if (!this.signalLights) return;
    const tick = Math.floor(time * 2);
    if (tick === this.signalAt) return;
    this.signalAt = tick;
    const cols = [new THREE.Color(0xff2a2a), new THREE.Color(0xffb020), new THREE.Color(0x2eff8a)];
    const dim = [new THREE.Color(0x3a0d0d), new THREE.Color(0x3a2a08), new THREE.Color(0x0d3a1c)];
    const n = this.signalLights.count / 3;
    for (let i = 0; i < n; i++) {
      const phase = (time + i * 3.7) % 14;
      const on = phase < 6 ? 2 : phase < 7.2 ? 1 : 0; // green, amber, red
      for (let k = 0; k < 3; k++) this.signalLights.setColorAt(i * 3 + k, k === on ? cols[k]! : dim[k]!);
    }
    if (this.signalLights.instanceColor) this.signalLights.instanceColor.needsUpdate = true;
  }
  buildLandmarks() {
    // Space Needle NW horizon (original procedural silhouette)
    const needle = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: 0xd8dde2, metalness: 0.6, roughness: 0.4 });
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3.2, 150, 8), steel);
      const a = (i / 3) * Math.PI * 2;
      leg.position.set(Math.cos(a) * 13, 72, Math.sin(a) * 13);
      leg.rotation.z = Math.cos(a) * 0.17; leg.rotation.x = -Math.sin(a) * 0.17;
      needle.add(leg);
    }
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(34, 15, 13, 36),
      new THREE.MeshStandardMaterial({ color: 0xe8e2d4, emissive: 0xffc36b, emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.4 }));
    saucer.position.y = 158; needle.add(saucer);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.4, 34, 8), steel);
    spire.position.y = 181; needle.add(spire);
    needle.position.set(-540, 0, -640); needle.scale.setScalar(1.25);
    this.scene.add(needle);
    // Great Wheel on waterfront
    const wheel = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(30, 1.1, 8, 48),
      new THREE.MeshStandardMaterial({ color: 0x223044, emissive: 0x66ccff, emissiveIntensity: 1.1 }));
    wheel.add(rim);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const cab = new THREE.Mesh(new THREE.SphereGeometry(2.4, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xdfe9f2, emissive: 0xffd98c, emissiveIntensity: 0.8 }));
      cab.position.set(Math.cos(a) * 30, Math.sin(a) * 30, 0); wheel.add(cab);
    }
    wheel.position.set(-560, 36, 140); wheel.rotation.y = 0.5;
    this.scene.add(wheel);
    // distant skyline silhouettes (instanced) + Mt Rainier hint
    const silM = new THREE.MeshStandardMaterial({ color: 0x232f47, roughness: 1 });
    const skyline = new THREE.InstancedMesh(box(56, 1, 56), silM, 42);
    {
      const m4s = new THREE.Matrix4();
      for (let i = 0; i < 42; i++) {
        const a = (i / 42) * Math.PI * 2, r = 1250 + (i % 5) * 130;
        const h = 70 + ((i * 37) % 150);
        m4s.makeScale(1, h, 1).setPosition(Math.cos(a) * r, h / 2, Math.sin(a) * r);
        skyline.setMatrixAt(i, m4s);
      }
    }
    this.scene.add(skyline); this.mirrorHide.push(skyline);
    const rainier = new THREE.Mesh(new THREE.ConeGeometry(620, 300, 40),
      new THREE.MeshStandardMaterial({ color: 0x9db4d4, roughness: 1 }));
    rainier.position.set(1500, 60, 1900); this.scene.add(rainier);
  }
  ensureActors(g: GameState) {
    while (this.policeCars.length < g.police.length) {
      const car = makeCar(0x15181d, { police: true });
      const coneGeo = new THREE.CircleGeometry(TUNING.coneRange, 28, -TUNING.coneHalfAngle, TUNING.coneHalfAngle * 2);
      const cone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({
        color: 0xffb020, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }));
      coneGeo.rotateX(-Math.PI / 2);
      this.scene.add(car, cone);
      this.policeCars.push(car); this.cones.push(cone);
    }
    const hues = [0xc0c6ce, 0x33506e, 0x7a2e2e, 0x2e5e4e, 0x555f6b, 0x8a6d3b, 0x3b3f8a];
    while (this.trafficCars.length < g.traffic.length) {
      const i = this.trafficCars.length;
      const car = makeCar(hues[i % hues.length]!, { variant: (i % 5) as CarVariant });
      car.scale.setScalar(0.96);
      this.scene.add(car); this.trafficCars.push(car);
    }
  }
  place(car: THREE.Group, x: number, y: number, heading: number, laneOff = 0) {
    const px = x - Math.sin(heading) * laneOff, py = y + Math.cos(heading) * laneOff;
    car.position.set(px, 0, -py);
    car.rotation.y = heading; // car model faces +x; three rotation.y maps heading
  }
  render(g: GameState, dt: number) {
    this.ensureActors(g);
    const p = g.player;
    this.place(this.playerCar, p.x, p.y, p.heading, g.lane * 4.4);
    const shell = this.playerCar.userData.shell as THREE.Group;
    const accel = dt > 0 ? (p.speed - this.prevSpeed) / dt : 0;
    this.prevSpeed = p.speed;
    shell.rotation.x += ((-(g.laneTarget - g.lane) * 0.14 - g.drift * 0.05) - shell.rotation.x) * Math.min(1, dt * 8);
    shell.rotation.z += ((Math.max(-0.045, Math.min(0.045, -accel * 0.0022))) - shell.rotation.z) * Math.min(1, dt * 6);
    spinWheels(this.playerCar, p.speed, dt, -(g.laneTarget - g.lane) * 0.35 - g.drift * 0.3);
    g.police.forEach((cop, i) => {
      const car = this.policeCars[i]!, cone = this.cones[i]!;
      const d = Math.hypot(p.x - cop.x, p.y - cop.y);
      const visible = d < TUNING.sirenRadius; // Ganesh rule: police visible only within siren range
      car.visible = visible; cone.visible = visible && g.phase === "playing";
      this.place(car, cop.x, cop.y, cop.heading, 2.2);
      cone.position.set(cop.x, 0.16, -cop.y);
      cone.rotation.y = cop.heading;
      (cone.material as THREE.MeshBasicMaterial).color.set(cop.sees ? 0xff3838 : 0xffb020);
      (cone.material as THREE.MeshBasicMaterial).opacity = cop.sees ? 0.2 : 0.11;
      const flash = Math.sin(g.time * 14 + i * 2) > 0;
      const active = cop.mode === "chase" || cop.mode === "follow";
      const red = car.userData.red as THREE.Mesh, blue = car.userData.blue as THREE.Mesh;
      (red.material as THREE.MeshStandardMaterial).emissiveIntensity = active && flash ? 6 : 0.25;
      (blue.material as THREE.MeshStandardMaterial).emissiveIntensity = active && !flash ? 6 : 0.25;
      const glow = car.userData.glow as THREE.Mesh;
      (glow.material as THREE.MeshBasicMaterial).color.set(flash ? 0xff2020 : 0x2255ff);
      (glow.material as THREE.MeshBasicMaterial).opacity = active ? 0.38 : 0.1;
      const rg = car.userData.redGlow as THREE.Sprite, bg = car.userData.blueGlow as THREE.Sprite;
      (rg.material as THREE.SpriteMaterial).opacity = active && flash ? 0.85 : 0.06;
      (bg.material as THREE.SpriteMaterial).opacity = active && !flash ? 0.85 : 0.06;
      rg.scale.setScalar(active && flash ? 5.4 : 3.4);
      bg.scale.setScalar(active && !flash ? 5.4 : 3.4);
      spinWheels(car, cop.speed, dt);
    });
    g.traffic.forEach((t, i) => {
      const car = this.trafficCars[i]!;
      car.visible = Math.hypot(p.x - t.x, p.y - t.y) < 300; // far cull, phone budget
      if (car.visible) { this.place(car, t.x, t.y, t.heading, t.lane * 4.4); spinWheels(car, t.speed, dt); }
    });
    const exit = nodeById.get(g.exitId)!;
    this.exitGroup.position.set(exit.x, 0, -exit.y);
    const locked = g.spotted || g.searching;
    this.exitGroup.visible = true;
    this.exitGroup.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m && "emissive" in m) m.emissive.set(locked ? 0xff3838 : 0x2eff8a);
      if (m && o.name !== "gem" && "color" in m && m.transparent) m.color.set(locked ? 0xff3838 : 0x2eff8a);
    });
    const gem = this.exitGroup.getObjectByName("gem");
    if (gem) { gem.rotation.y += dt * 2.2; gem.position.y = 20 + Math.sin(g.time * 2.4) * 1.8; }
    const pulse = (g.time * 0.9) % 1;
    for (const [name, phase] of [["ring1", 0], ["ring2", 0.5]] as const) {
      const ring = this.exitGroup.getObjectByName(name) as THREE.Mesh | undefined;
      if (!ring) continue;
      const t = (pulse + phase) % 1;
      ring.scale.setScalar(1 + t * 1.15);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.95 * (1 - t * 0.75);
      (ring.material as THREE.MeshBasicMaterial).color.set(locked ? 0xff3838 : 0x2eff8a);
    }
    const beamMat = (this.exitGroup.getObjectByName("beam") as THREE.Mesh).material as THREE.MeshBasicMaterial;
    beamMat.color.set(locked ? 0xff3838 : 0x2eff8a);
    beamMat.opacity = 0.3 + Math.sin(g.time * 5) * 0.08;
    const exitLabel = this.exitGroup.getObjectByName("exitLabel") as THREE.Sprite;
    exitLabel.position.y = 148 + Math.sin(g.time * 2) * 5;
    (exitLabel.material as THREE.SpriteMaterial).color.set(locked ? 0xff9a9a : 0xffffff);
    // route guidance chevrons + junction arrow (clear-state next action)
    const guide = g.phase === "playing" ? routeGuidance(g) : null;
    const distJ = p.len - p.dist;
    const guideCol = g.spotted ? 0xffb020 : 0x2eff8a;
    this.guideChevrons.forEach((chev, i) => {
      const ahead = 17 + i * 15;
      chev.visible = g.phase === "playing" && ahead < distJ - 4;
      if (!chev.visible) return;
      const laneOff = g.lane * 4.4;
      chev.position.set(p.x + Math.cos(p.heading) * ahead - Math.sin(p.heading) * laneOff,
        0.22, -(p.y + Math.sin(p.heading) * ahead + Math.cos(p.heading) * laneOff));
      const bend = guide ? (i + 1) / 6 : 0;
      const target = guide ? guide.angle : p.heading;
      let dh = target - p.heading;
      dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      chev.rotation.y = p.heading + dh * bend;
      const mat = chev.material as THREE.MeshBasicMaterial;
      mat.color.set(guideCol);
      mat.opacity = 0.55 + 0.4 * Math.max(0, Math.sin(g.time * 6 - i * 0.9));
    });
    const junction = nodeById.get(p.to)!;
    const queuedNode = g.queuedTo !== null ? nodeById.get(g.queuedTo) : undefined;
    const arrowAngle = queuedNode
      ? Math.atan2(queuedNode.y - junction.y, queuedNode.x - junction.x)
      : guide?.angle;
    this.junctionArrow.visible = g.phase === "playing" && distJ < 150 && arrowAngle !== undefined;
    if (this.junctionArrow.visible && arrowAngle !== undefined) {
      this.junctionArrow.position.set(junction.x, 1.4 + Math.sin(g.time * 5) * 0.35, -junction.y);
      this.junctionArrow.rotation.y = arrowAngle;
      const mat = this.junctionArrow.material as THREE.MeshBasicMaterial;
      mat.color.set(g.queue ? 0xffd76a : guideCol);
      mat.opacity = 0.72 + Math.sin(g.time * 6) * 0.24;
    }
    // drift smoke from rear tyres
    if (g.drift > 0.15) {
      for (let i = 0; i < 6; i++) {
        const idx = Math.floor(Math.random() * 240) * 3;
        this.smokeData[idx] = p.x - Math.cos(p.heading) * 3 + (Math.random() - 0.5) * 2;
        this.smokeData[idx + 1] = 0.7 + Math.random();
        this.smokeData[idx + 2] = -p.y + Math.sin(p.heading) * 3 + (Math.random() - 0.5) * 2;
      }
      (this.smoke.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    }
    (this.smoke.material as THREE.PointsMaterial).opacity = g.drift * 0.45;
    this.playerPin.visible = g.phase === "intro" && this.introT < 0.78;
    if (this.playerPin.visible) {
      this.playerPin.position.set(p.x - Math.sin(p.heading) * g.lane * 4.4, 0,
        -(p.y + Math.cos(p.heading) * g.lane * 4.4));
      const pulse = 1 + Math.sin(g.time * 7) * 0.18;
      this.playerPin.scale.set(pulse, 1, pulse);
      const you = this.playerPin.getObjectByName("youLabel") as THREE.Sprite;
      const k = Math.max(0.12, 1 - this.introT * 1.15);
      you.scale.set(205 * k, 82 * k, 1);
      (you.material as THREE.SpriteMaterial).opacity = Math.min(1, k * 1.6);
    }
    // intro route path (dotted, above rooftops)
    this.routeLine.visible = g.phase === "intro";
    if (this.routeLine.visible) {
      const key = `${g.exitId}:${g.player.to}`;
      if (key !== this.routeKey) {
        this.routeKey = key;
        this.routeLine.clear();
        const pts = routePath(g).map((pt) => new THREE.Vector3(pt.x, 36, -pt.y));
        const mat = new THREE.MeshBasicMaterial({ color: 0x2eff8a, depthTest: false, fog: false,
          transparent: true, opacity: 0.95 });
        const up = new THREE.Vector3(0, 1, 0);
        for (let i = 0; i + 1 < pts.length; i++) {
          const a = pts[i]!, b = pts[i + 1]!;
          const len = a.distanceTo(b);
          for (let d = 14; d < len - 8; d += 52) { // dashed segments
            const segLen = Math.min(34, len - d);
            const seg = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, segLen, 8), mat);
            seg.position.lerpVectors(a, b, (d + segLen / 2) / len);
            seg.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
            seg.renderOrder = 995;
            this.routeLine.add(seg);
          }
        }
      }
    }
    // camera: 2s whole-city zoom intro, then low NFS chase cam
    if (g.phase === "intro") {
      this.introT = Math.min(1, this.introT + dt / TUNING.introZoomSec);
      const t = this.introT;
      const dive = Math.max(0, Math.min(1, (t - 0.52) / 0.48)); // hold wide ~1s, dive final ~1s of the 2s
      const ease = 1 - (1 - dive) * (1 - dive);
      const exitNode = nodeById.get(g.exitId)!;
      // near-top-down over the start->exit midpoint: both pins in frame in
      // portrait, then a smooth dive to the chase cam (still 2s, no skip)
      const mx = (p.x + exitNode.x) / 2, my = (p.y + exitNode.y) / 2;
      const span = Math.hypot(exitNode.x - p.x, exitNode.y - p.y);
      const startPos = V(mx - span * 0.1, my - span * 0.22,
        Math.max(920, Math.min(1520, span * 1.48)));
      const endPos = V(p.x - Math.cos(p.heading) * TUNING.cameraBack, p.y - Math.sin(p.heading) * TUNING.cameraBack, TUNING.cameraHeight);
      this.camera.position.lerpVectors(startPos, endPos, ease);
      const introFov = 66;
      if (Math.abs(this.camera.fov - introFov) > 0.1) {
        this.camera.fov = introFov; this.camera.updateProjectionMatrix();
      }
      const lookT = Math.min(1, dive * 1.5); // gaze reaches the car before the dive ends
      const look = V(mx + (p.x - mx) * lookT, my + (p.y - my) * lookT, 0);
      this.camera.lookAt(look);
      this.camHeading = p.heading;
    } else {
      let dh = p.heading - this.camHeading;
      dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      this.camHeading += dh * Math.min(1, dt * 5.5);
      const nearCop = g.police.reduce((best, c) =>
        Math.hypot(p.x - c.x, p.y - c.y) < Math.hypot(p.x - best.x, p.y - best.y) ? c : best, g.police[0]!);
      const copD = Math.hypot(p.x - nearCop.x, p.y - nearCop.y);
      const behind = (nearCop.x - p.x) * Math.cos(p.heading) + (nearCop.y - p.y) * Math.sin(p.heading) < 0;
      const pull = behind && copD < 55 && (nearCop.mode === "chase" || nearCop.mode === "follow")
        ? Math.min(7, (55 - copD) * 0.16) : 0;
      this.camBackSmooth += ((TUNING.cameraBack + p.speed * 0.07 + pull) - this.camBackSmooth) * Math.min(1, dt * 3);
      const back = this.camBackSmooth;
      const height = TUNING.cameraHeight - Math.min(1.1, p.speed * 0.028) + pull * 0.35;
      const shake = p.speed > 28 ? Math.sin(g.time * 31) * 0.05 : 0;
      const laneOff = g.lane * 3.6;
      const cxp = p.x - Math.cos(this.camHeading) * back - Math.sin(this.camHeading) * laneOff;
      const cyp = p.y - Math.sin(this.camHeading) * back + Math.cos(this.camHeading) * laneOff;
      this.camera.position.set(cxp, height + shake, -cyp);
      this.camera.lookAt(V(p.x + Math.cos(this.camHeading) * TUNING.cameraAhead - Math.sin(this.camHeading) * laneOff,
        p.y + Math.sin(this.camHeading) * TUNING.cameraAhead + Math.cos(this.camHeading) * laneOff, 2.0));
      const fov = 64 + Math.min(16, p.speed * 0.44);
      if (Math.abs(this.camera.fov - fov) > 0.1) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    }
    // sun shadow follows player; streaks at speed
    this.sun.position.set(p.x - 420, 520, -p.y + 260);
    this.sun.target.position.set(p.x, 0, -p.y);
    this.streaks.position.copy(this.camera.position);
    this.streaks.rotation.y = this.camHeading;
    (this.streaks.material as THREE.LineBasicMaterial).opacity =
      g.phase === "playing" ? Math.min(0.24, Math.max(0, (p.speed - 18) / 40)) : 0;
    this.updateOcclusion(g);
    // police light presence: alternating red/blue wash + point light at nearest cop
    const nearest = g.police.reduce((best, c) =>
      Math.hypot(p.x - c.x, p.y - c.y) < Math.hypot(p.x - best.x, p.y - best.y) ? c : best, g.police[0]!);
    const copDist = Math.hypot(p.x - nearest.x, p.y - nearest.y);
    const threat = g.spotted || nearest.mode === "chase" || nearest.mode === "follow";
    const flash = Math.sin(g.time * 22) > 0;
    const washMat = this.policeWash.material as THREE.MeshBasicMaterial;
    washMat.color.set(flash ? 0xff2020 : 0x2255ff);
    washMat.opacity = threat ? Math.max(0.01, 0.05 * (1 - copDist / 160)) : 0;
    this.policeWash.position.set(p.x, 0.14, -p.y);
    const lightK = threat && copDist < TUNING.sirenRadius ? Math.max(0, 1 - copDist / 170) : 0;
    this.policeLight.intensity = flash ? 42 * lightK : 8 * lightK;
    this.policeLight2.intensity = flash ? 8 * lightK : 42 * lightK;
    this.policeLight.position.set(nearest.x, 5, -nearest.y);
    this.policeLight2.position.set(nearest.x, 5, -nearest.y);
    this.frame++;
    if (g.phase === "playing" && this.frame % 4 === 0) this.renderer.shadowMap.needsUpdate = true;
    this.updateSignals(g.time);
    this.renderer.render(this.scene, this.camera);
    this.drawCalls = this.renderer.info.render.calls;
    if (this.mirrorEnabled && g.phase === "playing") this.renderMirror(g); // every frame: main pass clears canvas
  }
  renderMirror(g: GameState) {
    // Rear-view inset: cheap second camera looking back, x-flipped like a
    // real mirror. Buildings/neon hidden in inset (draw-call budget);
    // roads, cars, lamps, furniture and police strobes stay.
    const p = g.player, r = this.mirrorRect;
    const fx = Math.cos(p.heading), fy = Math.sin(p.heading);
    const laneOff = g.lane * 4.4;
    this.mirrorCam.aspect = r.w / r.h;
    this.mirrorCam.updateProjectionMatrix();
    this.mirrorCam.position.set(p.x - fy * laneOff + fx * 0.5, 4.4, -(p.y + fx * laneOff + fy * 0.5));
    let lookX = p.x - fy * laneOff - fx * 42, lookY = p.y + fx * laneOff - fy * 42;
    const cop = g.police.reduce((best, c) =>
      Math.hypot(p.x - c.x, p.y - c.y) < Math.hypot(p.x - best.x, p.y - best.y) ? c : best, g.police[0]!);
    const copD = Math.hypot(p.x - cop.x, p.y - cop.y);
    const behind = (cop.x - p.x) * fx + (cop.y - p.y) * fy < 0;
    if (behind && copD < 110) { lookX = lookX * 0.45 + cop.x * 0.55; lookY = lookY * 0.45 + cop.y * 0.55; }
    this.mirrorCam.lookAt(lookX, 2.4, -lookY);
    this.mirrorCam.scale.x = -1; // mirror flip: left-rear stays left
    // readability cheat: pursuers render 2x in mirror only (reviewer P0)
    for (const c of this.policeCars) if (c.visible) c.scale.setScalar(1.95);
    this.hemi.intensity = 3.1;
    const savedLights = [this.policeLight.intensity, this.policeLight2.intensity];
    this.policeLight.intensity = 0; this.policeLight2.intensity = 0;
    this.policeWash.visible = false;
    const hidden: THREE.Object3D[] = [];
    for (const o of [...this.mirrorHide, this.playerCar, this.streaks, this.smoke, this.exitGroup, ...this.cones])
      if (o.visible) { o.visible = false; hidden.push(o); }
    const y = innerHeight - (r.y + r.h);
    this.renderer.toneMappingExposure = 2.2; // mirror readability at dusk
    this.renderer.setScissorTest(true);
    this.renderer.setScissor(r.x, y, r.w, r.h);
    this.renderer.setViewport(r.x, y, r.w, r.h);
    this.renderer.render(this.scene, this.mirrorCam);
    this.renderer.setScissorTest(false);
    this.renderer.toneMappingExposure = 1.38;
    this.renderer.setViewport(0, 0, innerWidth, innerHeight);
    for (const o of hidden) o.visible = true;
    for (const c of this.policeCars) c.scale.setScalar(1);
    this.hemi.intensity = 1.75;
    this.policeLight.intensity = savedLights[0]!; this.policeLight2.intensity = savedLights[1]!;
    this.policeWash.visible = true;
    this.mirrorCam.scale.x = 1;
  }
  updateOcclusion(g: GameState) {
    // fade any building intersecting camera->player corridor (or containing camera)
    const cam = this.camera.position;
    const ax = cam.x, ay = -cam.z, bx = g.player.x, by = g.player.y;
    for (const b of this.buildingMeshes) {
      let hit = false;
      if (b.height > cam.y) {
        // segment vs AABB (slab test), corridor extended past player a little
        const dx = bx - ax, dy = by - ay;
        let t0 = 0, t1 = 1.12;
        const slab = (o: number, d: number, lo: number, hi: number) => {
          if (Math.abs(d) < 1e-9) return o >= lo && o <= hi;
          let ta = (lo - o) / d, tb = (hi - o) / d;
          if (ta > tb) [ta, tb] = [tb, ta];
          t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
          return t0 <= t1;
        };
        hit = slab(ax, dx, b.minX, b.maxX) && slab(ay, dy, b.minY, b.maxY);
        const nearX = Math.max(b.minX - ax, 0, ax - b.maxX);
        const nearY = Math.max(b.minY - ay, 0, ay - b.maxY);
        if (Math.hypot(nearX, nearY) < 15) hit = true;
      }
      const want = hit ? 0.13 : 1;
      for (const mat of b.mats) {
        if (Math.abs(mat.opacity - want) > 0.01) {
          mat.opacity = want;
          mat.transparent = hit;
          mat.depthWrite = !hit;
          mat.needsUpdate = true;
        }
      }
    }
  }
  setPixelRatio(r: number) { this.renderer.setPixelRatio(r); this.resize(); }
  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
}
