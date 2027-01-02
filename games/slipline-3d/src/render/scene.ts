// Three.js renderer: realistic dusk Seattle, extruded OSM buildings,
// wet asphalt, neon, landmarks, procedural cars. Renderer only; sim is pure.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { MAP, nodeById, routeGuidance, routePath, type GameState } from "../core/sim";
import { mirrorFraming, pickMirrorCop, isoAhead } from "../core/guidance";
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
// height canvas -> tangent-space normal map (checklist: normal maps)
function normalTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, strength = 2.2) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d")!; draw(c);
  const src = c.getImageData(0, 0, w, h).data;
  const out = c.createImageData(w, h);
  const hv = (x: number, y: number) => src[(((y + h) % h) * w + ((x + w) % w)) * 4]! / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (hv(x - 1, y) - hv(x + 1, y)) * strength;
    const dy = (hv(x, y - 1) - hv(x, y + 1)) * strength;
    const inv = 1 / Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    out.data[i] = (dx * inv * 0.5 + 0.5) * 255;
    out.data[i + 1] = (dy * inv * 0.5 + 0.5) * 255;
    out.data[i + 2] = inv * 255; out.data[i + 3] = 255;
  }
  c.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}
interface AsphaltFeature { kind: number; x: number; y: number; r: number; a: number }
// Wet asphalt PBR set from one seeded feature list so map/roughness/normal
// align: aggregate noise, wheel tracks, patches, cracks, manholes, puddles.
// Tile = road width (u) x 14m (v) per ribbon UVs.
function asphaltMaps() {
  let seed = 1234567;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const feats: AsphaltFeature[] = [];
  for (let i = 0; i < 5200; i++) feats.push({ kind: 0, x: rnd() * 512, y: rnd() * 512, r: 0.8 + rnd() * 1.8, a: rnd() });
  for (let i = 0; i < 9; i++) feats.push({ kind: 1, x: rnd() * 512, y: rnd() * 512, r: 34 + rnd() * 80, a: rnd() }); // patches
  for (let i = 0; i < 7; i++) feats.push({ kind: 2, x: rnd() * 512, y: rnd() * 512, r: 40 + rnd() * 90, a: rnd() }); // puddles
  for (let i = 0; i < 3; i++) feats.push({ kind: 3, x: 60 + rnd() * 390, y: rnd() * 512, r: 17, a: rnd() }); // manholes
  const cracks: number[][] = [];
  for (let i = 0; i < 8; i++) {
    const pts = [rnd() * 512, rnd() * 512];
    for (let k = 0; k < 6; k++) pts.push(pts[pts.length - 2]! + (rnd() - 0.5) * 90, pts[pts.length - 1]! + rnd() * 60);
    cracks.push(pts);
  }
  const tracks = [0.2, 0.37, 0.63, 0.8]; // polished wet wheel tracks
  const map = canvasTex(512, 512, (c) => {
    c.fillStyle = "#262b33"; c.fillRect(0, 0, 512, 512);
    for (const t of tracks) {
      const g = c.createLinearGradient((t - 0.055) * 512, 0, (t + 0.055) * 512, 0);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, "rgba(8,10,14,0.42)"); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.fillRect((t - 0.055) * 512, 0, 0.11 * 512, 512);
    }
    for (const f of feats) {
      if (f.kind === 0) { c.fillStyle = `rgba(${150 + f.a * 80},${155 + f.a * 80},${170 + f.a * 70},${0.05 + f.a * 0.13})`; c.fillRect(f.x, f.y, f.r, f.r); }
      if (f.kind === 1) { c.fillStyle = `rgba(10,12,16,${0.16 + f.a * 0.2})`; c.fillRect(f.x - f.r / 2, f.y - f.r / 3, f.r, f.r * 0.66);
        c.strokeStyle = "rgba(0,0,0,0.5)"; c.lineWidth = 3; c.strokeRect(f.x - f.r / 2, f.y - f.r / 3, f.r, f.r * 0.66); }
      if (f.kind === 2) { const g = c.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r);
        g.addColorStop(0, "rgba(120,160,220,0.34)"); g.addColorStop(0.7, "rgba(90,120,180,0.16)"); g.addColorStop(1, "rgba(90,120,180,0)");
        c.fillStyle = g; c.beginPath(); c.ellipse(f.x, f.y, f.r, f.r * 0.55, f.a * 3, 0, 7); c.fill(); }
      if (f.kind === 3) { c.fillStyle = "#171b20"; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill();
        c.strokeStyle = "rgba(190,200,215,0.5)"; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, f.r - 3, 0, 7); c.stroke();
        c.strokeStyle = "rgba(0,0,0,0.7)"; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(f.x - f.r + 4, f.y + k * 6); c.lineTo(f.x + f.r - 4, f.y + k * 6); c.stroke(); } }
    }
    c.strokeStyle = "rgba(5,6,8,0.65)"; c.lineWidth = 2.4;
    for (const pts of cracks) { c.beginPath(); c.moveTo(pts[0]!, pts[1]!);
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i]!, pts[i + 1]!); c.stroke(); }
  });
  const roughnessMap = canvasTex(512, 512, (c) => {
    c.fillStyle = "#8a8a8a"; c.fillRect(0, 0, 512, 512); // damp base
    for (const t of tracks) { // polished tracks = mirror-smooth when wet
      const g = c.createLinearGradient((t - 0.06) * 512, 0, (t + 0.06) * 512, 0);
      g.addColorStop(0, "rgba(20,20,20,0)"); g.addColorStop(0.5, "rgba(18,18,18,0.95)"); g.addColorStop(1, "rgba(20,20,20,0)");
      c.fillStyle = g; c.fillRect((t - 0.06) * 512, 0, 0.12 * 512, 512);
    }
    for (const f of feats) {
      if (f.kind === 2) { const g = c.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r);
        g.addColorStop(0, "rgba(5,5,5,0.98)"); g.addColorStop(1, "rgba(5,5,5,0)");
        c.fillStyle = g; c.beginPath(); c.ellipse(f.x, f.y, f.r, f.r * 0.55, f.a * 3, 0, 7); c.fill(); }
      if (f.kind === 1) { c.fillStyle = "rgba(190,190,190,0.5)"; c.fillRect(f.x - f.r / 2, f.y - f.r / 3, f.r, f.r * 0.66); }
      if (f.kind === 0 && f.a > 0.7) { c.fillStyle = "rgba(210,210,210,0.35)"; c.fillRect(f.x, f.y, f.r, f.r); }
    }
  });
  roughnessMap.colorSpace = THREE.NoColorSpace;
  const normalMap = normalTex(512, 512, (c) => {
    c.fillStyle = "#808080"; c.fillRect(0, 0, 512, 512);
    for (const f of feats) {
      if (f.kind === 0) { const v = 90 + Math.floor(f.a * 90); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(f.x, f.y, f.r, f.r); }
      if (f.kind === 3) { c.fillStyle = "#3a3a3a"; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill();
        c.strokeStyle = "#c8c8c8"; c.lineWidth = 4; c.beginPath(); c.arc(f.x, f.y, f.r - 2, 0, 7); c.stroke(); }
      if (f.kind === 1) { c.strokeStyle = "#404040"; c.lineWidth = 4; c.strokeRect(f.x - f.r / 2, f.y - f.r / 3, f.r, f.r * 0.66); }
    }
    c.strokeStyle = "#2c2c2c"; c.lineWidth = 3;
    for (const pts of cracks) { c.beginPath(); c.moveTo(pts[0]!, pts[1]!);
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i]!, pts[i + 1]!); c.stroke(); }
  }, 1.6);
  return { map, roughnessMap, normalMap };
}
// Concrete sidewalk PBR set: slab joints, stains, aggregate
function concreteMaps() {
  let seed = 987654;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const dots = Array.from({ length: 4200 }, () => [rnd() * 512, rnd() * 512, rnd()] as const);
  const stains = Array.from({ length: 12 }, () => [rnd() * 512, rnd() * 512, 30 + rnd() * 90] as const);
  const joints = (c: CanvasRenderingContext2D, style: string, w: number) => {
    c.strokeStyle = style; c.lineWidth = w;
    for (let i = 0; i <= 4; i++) {
      c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, 512); c.stroke();
      c.beginPath(); c.moveTo(0, i * 128); c.lineTo(512, i * 128); c.stroke();
    }
  };
  const map = canvasTex(512, 512, (c) => {
    c.fillStyle = "#565d66"; c.fillRect(0, 0, 512, 512);
    for (const [x, y, a] of dots) { c.fillStyle = `rgba(${a > 0.5 ? "220,225,235" : "10,12,16"},${0.05 + a * 0.1})`; c.fillRect(x, y, 2, 2); }
    for (const [x, y, r] of stains) { const g = c.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, "rgba(18,20,24,0.34)"); g.addColorStop(1, "rgba(18,20,24,0)");
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    joints(c, "rgba(12,14,18,0.75)", 5);
    joints(c, "rgba(255,255,255,0.1)", 1.5);
  });
  const roughnessMap = canvasTex(512, 512, (c) => {
    c.fillStyle = "#b4b4b4"; c.fillRect(0, 0, 512, 512);
    for (const [x, y, r] of stains) { const g = c.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, "rgba(40,40,40,0.8)"); g.addColorStop(1, "rgba(40,40,40,0)");
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  });
  roughnessMap.colorSpace = THREE.NoColorSpace;
  const normalMap = normalTex(512, 512, (c) => {
    c.fillStyle = "#8c8c8c"; c.fillRect(0, 0, 512, 512);
    for (const [x, y, a] of dots) { const v = 100 + Math.floor(a * 70); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x, y, 2, 2); }
    joints(c, "#2a2a2a", 6);
  }, 1.8);
  for (const t of [map, roughnessMap, normalMap]) t.repeat.set(2.4, 2.4);
  return { map, roughnessMap, normalMap };
}
const seededRng = (seed: number) => {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
interface FacadeCell { x: number; y: number; w: number; h: number; lit: string | null; a: number; blind: number }
type FacadeKind = "stone" | "brick" | "glass";
const facadeMats = (base: string, seed: number, litRatio: number, tile: number, kind: FacadeKind = "stone") => {
  const rnd = seededRng(seed);
  const warm = ["#ffd98c", "#ffb36b", "#ffe9b0", "#f7c873"];
  const cool = ["#cfe6ff", "#a8d4f0", "#e6f2ff"];
  const darkGlass = ["#0d1420", "#14202f", "#1a2739", "#101a28", "#232f42"];
  const cells: FacadeCell[] = [];
  // irregular column widths + floor heights break the uniform grid
  const cols: { x: number; w: number }[] = [];
  for (let x = 6; x < 500;) { const w = kind === "glass" ? 58 + rnd() * 62 : 40 + rnd() * 54; cols.push({ x, w }); x += w + 9 + rnd() * 16; }
  const rows: { y: number; h: number }[] = [];
  for (let y = 8; y < 500;) { const h = kind === "glass" ? 52 + rnd() * 40 : 44 + rnd() * 38; rows.push({ y, h }); y += h + 10 + rnd() * 18; }
  for (const row of rows) {
    const floorLit = rnd(); // some floors mostly dark, some busy
    for (const col of cols) {
      if (rnd() < (kind === "glass" ? 0.04 : 0.16)) continue; // blank panel / fin bay
      const lit = rnd() < litRatio * (0.2 + floorLit * 1.05)
        ? (rnd() < 0.72 ? warm[Math.floor(rnd() * warm.length)]! : cool[Math.floor(rnd() * cool.length)]!)
        : null;
      cells.push({ x: col.x, y: row.y, w: col.w - 6, h: row.h - 7, lit,
        a: 0.45 + rnd() * 0.55, blind: rnd() < 0.4 ? rnd() * 0.8 : 0 });
    }
  }
  const drawBase = (c: CanvasRenderingContext2D) => {
    c.fillStyle = base; c.fillRect(0, 0, 512, 512);
    if (kind === "brick") { // brick courses + mortar (procedural noise detail)
      for (let y = 0; y < 512; y += 11) {
        c.fillStyle = "rgba(0,0,0,0.28)"; c.fillRect(0, y, 512, 2);
        for (let x = (y / 11 % 2) * 22; x < 512; x += 44) c.fillRect(x, y, 2, 11);
      }
      for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${rnd() > 0.5 ? "255,190,150" : "30,10,5"},${rnd() * 0.12})`;
        c.fillRect(rnd() * 512, rnd() * 512, 20 + rnd() * 22, 8); }
    }
    if (kind === "glass") { // curtain wall: deep blue reflective field
      const g = c.createLinearGradient(0, 0, 512, 512);
      g.addColorStop(0, "rgba(140,190,240,0.34)"); g.addColorStop(0.45, "rgba(20,40,70,0.12)");
      g.addColorStop(0.72, "rgba(255,170,100,0.2)"); g.addColorStop(1, "rgba(10,20,40,0.3)");
      c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    }
    if (kind === "stone") { // ashlar panel joints
      c.strokeStyle = "rgba(0,0,0,0.2)"; c.lineWidth = 2;
      for (let y = 0; y < 512; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); }
      for (let x = 0; x < 512; x += 96) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 512); c.stroke(); }
    }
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
      c.fillStyle = "rgba(0,0,0,0.55)"; // recess AO: top + left inner shadow
      c.fillRect(cell.x, cell.y, cell.w, 4); c.fillRect(cell.x, cell.y, 3, cell.h);
      c.fillStyle = "rgba(255,255,255,0.2)"; // sill highlight
      c.fillRect(cell.x, cell.y + cell.h - 2, cell.w, 2);
      if (kind !== "glass" && cell.a > 0.82) { // window AC unit
        c.fillStyle = "#9aa2ac"; c.fillRect(cell.x + cell.w * 0.55, cell.y + cell.h - 13, cell.w * 0.38, 12);
        c.fillStyle = "rgba(0,0,0,0.45)";
        for (let k = 0; k < 3; k++) c.fillRect(cell.x + cell.w * 0.58, cell.y + cell.h - 10 + k * 4, cell.w * 0.32, 2);
      }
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
  const normalMap = normalTex(512, 512, (c) => {
    c.fillStyle = "#b0b0b0"; c.fillRect(0, 0, 512, 512); // facade plane raised
    for (const row of rows) { c.fillStyle = "#6a6a6a"; c.fillRect(0, row.y + row.h - 4, 512, 5); }
    for (const cell of cells) { c.fillStyle = "#383838"; c.fillRect(cell.x, cell.y, cell.w, cell.h);
      c.fillStyle = "#d8d8d8"; c.fillRect(cell.x, cell.y + cell.h - 3, cell.w, 3); }
    if (kind === "brick") for (let y = 0; y < 512; y += 11) { c.fillStyle = "#707070"; c.fillRect(0, y, 512, 2); }
  }, 2.4);
  const roughnessMap = canvasTex(512, 512, (c) => {
    c.fillStyle = kind === "glass" ? "#4a4a4a" : "#c2c2c2"; c.fillRect(0, 0, 512, 512);
    for (const cell of cells) { c.fillStyle = "#161616"; c.fillRect(cell.x, cell.y, cell.w, cell.h); } // glass smooth
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${rnd() > 0.5 ? 230 : 90},${rnd() > 0.5 ? 230 : 90},90,0.16)`;
      c.fillRect(rnd() * 512, rnd() * 512, 14 + rnd() * 30, 8 + rnd() * 18); }
  });
  roughnessMap.colorSpace = THREE.NoColorSpace;
  for (const t of [map, emissiveMap, normalMap, roughnessMap]) t.repeat.set(tile, tile);
  return new THREE.MeshStandardMaterial({ map, emissiveMap, normalMap, roughnessMap,
    normalScale: new THREE.Vector2(0.85, 0.85), emissive: 0xffffff,
    emissiveIntensity: 0.7, roughness: 1,
    metalness: kind === "glass" ? 0.55 : 0.08,
    envMapIntensity: kind === "glass" ? 1.35 : 0.8 });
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
    color, metalness: 0.42, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.14,
    envMapIntensity: 1.3 }));
  return paintCache.get(color)!;
};
const MAT = {
  glass: new THREE.MeshPhysicalMaterial({ color: 0x22364c, metalness: 0.9, roughness: 0.06, clearcoat: 1, envMapIntensity: 1.7 }),
  trim: new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.65, metalness: 0.3 }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xc7ced8, metalness: 0.95, roughness: 0.18 }),
  tyre: new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.92,
    bumpMap: canvasTex(128, 32, (c) => { c.fillStyle = "#808080"; c.fillRect(0, 0, 128, 32);
      c.fillStyle = "#2a2a2a"; for (let x = 0; x < 128; x += 10) { c.save(); c.translate(x, 16); c.rotate(0.5); c.fillRect(-2, -20, 4, 40); c.restore(); } }),
    bumpScale: 0.6 }),
  head: new THREE.MeshStandardMaterial({ color: 0xfff2c4, emissive: 0xffdf8a, emissiveIntensity: 3.4 }),
  drl: new THREE.MeshStandardMaterial({ color: 0xeaf6ff, emissive: 0xbfe2ff, emissiveIntensity: 2.6 }),
  tail: new THREE.MeshStandardMaterial({ color: 0x6a0a0a, emissive: 0xd80f0f, emissiveIntensity: 2.6 }),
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
  const heroDetail = Boolean(opts.taxi);
  const tall = variant === 2 || variant === 3;
  // layered rounded body: rocker, shoulder, hood, deck — no single slab
  add(shell, rbox(5.05, 0.54, 1.94, 0.17), paint, 0, 0.52, 0);
  add(shell, rbox(4.7, 0.32, 1.86, 0.15), paint, -0.05, 0.86, 0);
  add(shell, rbox(1.75, 0.17, 1.7, 0.08), paint, 1.62, 0.98, 0, -0.06); // long low hood
  if (variant !== 3) add(shell, rbox(1.2, 0.15, 1.74, 0.07), paint, -1.94, 1.0, 0, 0.04); // deck
  add(shell, rbox(0.34, 0.42, 1.98, 0.14), MAT.trim, 2.42, 0.5, 0); // front bumper
  add(shell, rbox(0.3, 0.42, 1.98, 0.14), MAT.trim, -2.42, 0.52, 0); // rear bumper
  add(shell, box(0.1, 0.26, 1.15), MAT.trim, 2.56, 0.78, 0); // grille
  add(shell, box(4.3, 0.16, 2.06), MAT.trim, 0, 0.3, 0); // side skirts / rocker shadow line
  // cabin by variant
  const cab = variant === 3 ? { len: 1.7, x: 1.25, h: 0.88 }
    : variant === 4 ? { len: 1.8, x: 0.85, h: 0.66 }
    : variant === 2 ? { len: 2.9, x: -0.35, h: 0.72 }
    : variant === 1 ? { len: 2.7, x: -0.45, h: 0.58 }
    : { len: 2.5, x: -0.38, h: 0.54 };
  const cabY = 1.0 + cab.h / 2;
  add(shell, rbox(cab.len, cab.h, 1.68, 0.2), MAT.glass, cab.x, cabY, 0);
  add(shell, rbox(cab.len * 0.74, 0.11, 1.46, 0.05), paint, cab.x - 0.1, cabY + cab.h / 2 + 0.02, 0); // roof
  if (heroDetail) {
    for (const sz of [0.85, -0.85]) add(shell, box(0.09, cab.h * 0.92, 0.07), MAT.trim, cab.x + 0.12, cabY, sz); // B-pillars
    for (const sz of [0.98, -0.98]) add(shell, box(4.2, 0.045, 0.02), MAT.chrome, -0.05, 0.92, sz); // character line
  }
  for (const sz of heroDetail ? [0.8, -0.8] : []) { // A/C pillars + mirrors (hero only)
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
    for (let seg = 0; seg < (heroDetail ? 3 : 1); seg++)
      add(shell, rbox(0.1, 0.15, heroDetail ? 0.15 : 0.44, 0.04), MAT.tail, -2.56, 0.84,
        heroDetail ? sz + (seg - 1) * 0.19 * Math.sign(sz) : sz);
    if (heroDetail) {
      add(shell, box(0.08, 0.07, 0.3), new THREE.MeshStandardMaterial({ color: 0x7a3c05, emissive: 0xff8c1a, emissiveIntensity: 0.9 }), 2.6, 0.72, sz);
      const exh = add(shell, cyl(0.055, 0.055, 0.22, 10), MAT.chrome, -2.6, 0.3, sz * 0.82);
      exh.rotation.z = Math.PI / 2;
    }
  }
  add(shell, box(0.08, 0.07, 1.5), MAT.tail, -2.57, 0.93, 0); // thin tail strip
  add(shell, box(0.1, 0.14, 0.66), MAT.trim, -2.57, 0.8, 0); // plate recess
  const rearGlass = add(shell, box(0.08, cab.h * 0.72, 1.42), MAT.glass,
    cab.x - cab.len / 2 + 0.02, cabY + 0.04, 0, 0.34);
  rearGlass.castShadow = false;
  const frontGlass = add(shell, box(0.08, cab.h * 0.72, 1.42), MAT.glass,
    cab.x + cab.len / 2 - 0.02, cabY + 0.04, 0, -0.36);
  frontGlass.castShadow = false;
  add(shell, box(0.05, 0.19, 0.58), MAT.white, -2.62, 0.8, 0); // plate
  // rear face detail: panel seam, diffuser fins, deck lip (not a flat slab)
  if (heroDetail) {
    add(shell, box(0.06, 0.05, 1.72), MAT.trim, -2.58, 1.02, 0);
    add(shell, rbox(0.42, 0.07, 1.66, 0.03), paint, -2.34, 1.13, 0, 0.1);
    for (const fz of [-0.6, -0.2, 0.2, 0.6]) add(shell, box(0.3, 0.2, 0.06), MAT.trim, -2.5, 0.26, fz);
  }
  // wheels: steer group > spin group, tyre + rim + spokes + hub, arches
  const spins: THREE.Group[] = [], steers: THREE.Group[] = [];
  const archGeo = new THREE.TorusGeometry(0.5, 0.08, 8, 20, Math.PI);
  const blurDiscs: THREE.Mesh[] = [];
  for (const [wx, wz, front] of [[1.62, 0.98, 1], [1.62, -0.98, 1], [-1.62, 0.98, 0], [-1.62, -0.98, 0]] as const) {
    if (heroDetail) {
      const arch = new THREE.Mesh(archGeo, MAT.trim);
      arch.position.set(wx, 0.42, wz * 1.02); shell.add(arch);
    }
    const steer = new THREE.Group(); steer.position.set(wx, 0.4, wz); car.add(steer);
    const spin = new THREE.Group(); steer.add(spin);
    const tyre = new THREE.Mesh(cyl(0.4, 0.4, 0.3, 28), MAT.tyre);
    tyre.rotation.x = Math.PI / 2; spin.add(tyre);
    const rim = new THREE.Mesh(cyl(0.23, 0.23, 0.32, 16), MAT.chrome);
    rim.rotation.x = Math.PI / 2; spin.add(rim);
    if (heroDetail) {
      const hub = new THREE.Mesh(cyl(0.09, 0.09, 0.36, 10), MAT.chrome);
      hub.rotation.x = Math.PI / 2; spin.add(hub);
    }
    if (heroDetail) {
      const blur = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24),
        new THREE.MeshBasicMaterial({ color: 0x2a2e34, transparent: true, opacity: 0, depthWrite: false }));
      blur.position.z = Math.sign(wz) * 0.17; if (wz < 0) blur.rotation.y = Math.PI;
      steer.add(blur); blurDiscs.push(blur);
    }
    spins.push(spin); if (front) steers.push(steer);
  }
  car.userData.spins = spins; car.userData.steers = steers; car.userData.shell = shell;
  car.userData.blurDiscs = blurDiscs;
  const detailed = opts.taxi || opts.police;
  if (opts.taxi) { // door seams + handles
    for (const sz of [1.02, -1.02]) {
      for (const dx of [0.62, -0.55]) add(shell, box(0.035, 0.62, 0.02), MAT.trim, dx, 0.78, sz);
      for (const dx of [0.35, -0.82]) add(shell, box(0.3, 0.05, 0.03), MAT.chrome, dx, 0.98, sz);
    }
  }
  if (opts.taxi) {
    const signMat = new THREE.MeshStandardMaterial({ map: labelTex("TAXI", "#fff6d8", "#161006"),
      emissive: 0xffd76a, emissiveIntensity: 0.9, emissiveMap: labelTex("TAXI", "#000", "#ffd76a") });
    add(shell, rbox(0.82, 0.26, 0.42, 0.05), signMat, cab.x - 0.08, cabY + cab.h / 2 + 0.18, 0);
    const chk = new THREE.MeshStandardMaterial({ map: checkerTex(), roughness: 0.5 });
    chk.map!.repeat.set(3, 1);
    for (const sz of [1.03, -1.03]) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.3), chk);
      stripe.position.set(0, 0.64, sz); if (sz < 0) stripe.rotation.y = Math.PI;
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
    const copBlack = new THREE.MeshBasicMaterial({ color: 0x0b0e14 });
    add(shell, rbox(1.5, 0.12, 1.72, 0.05), copBlack, 1.62, 1.2, 0, -0.07);
    add(shell, box(0.1, 0.5, 1.66), copBlack, 2.54, 0.7, 0);
    add(shell, box(0.1, 0.22, 1.7), new THREE.MeshBasicMaterial({ color: 0x1d4ed8 }), 2.56, 0.42, 0);
    // front identity reads in the mirror at a glance: POLICE plate + headlight glows
    const noseMat = new THREE.MeshBasicMaterial({ map: labelTex("POLICE", "#0b0e14", "#ffffff") });
    const nose = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.64), noseMat);
    nose.position.set(2.64, 1.04, 0); nose.rotation.y = Math.PI / 2; shell.add(nose);
    // Hood POLICE decal readable from the mirror camera above the nose
    // (vertical nose plate foreshortens to a white slab in the inset).
    const hoodGeo = new THREE.PlaneGeometry(1.55, 0.58);
    hoodGeo.rotateX(-Math.PI / 2); hoodGeo.rotateY(Math.PI / 2);
    add(shell, box(0.62, 0.07, 1.62),
      new THREE.MeshBasicMaterial({ color: 0xeef2f6 }), 1.72, 1.33, 0);
    const hood = new THREE.Mesh(hoodGeo, new THREE.MeshBasicMaterial({
      map: labelTex("POLICE", "#eef2f6", "#0b0e14") }));
    hood.position.set(1.72, 1.41, 0); hood.rotation.z = -0.07;
    hood.renderOrder = 3; shell.add(hood);
    sharedGlow ??= glowTex();
    for (const sz of [0.64, -0.64]) {
      const hg = new THREE.Sprite(new THREE.SpriteMaterial({ map: sharedGlow!, color: 0xfff2c4,
        transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }));
      hg.position.set(2.72, 0.86, sz); hg.scale.setScalar(1.15); shell.add(hg);
    }
    // push bar
    for (const sz of [0.55, -0.55]) add(shell, cyl(0.06, 0.06, 0.85, 8), MAT.trim, 2.78, 0.62, sz);
    for (const hy of [0.42, 0.82]) {
      const bar = add(shell, cyl(0.06, 0.06, 1.3, 8), MAT.trim, 2.78, hy, 0);
      bar.rotation.x = Math.PI / 2;
    }
    // lightbar: housing, red/blue lenses, additive strobe glows
    add(shell, rbox(0.54, 0.14, 1.86, 0.05), MAT.trim, cab.x - 0.08, cabY + cab.h / 2 + 0.18, 0);
    const red = add(shell, rbox(0.62, 0.48, 0.9, 0.07),
      new THREE.MeshBasicMaterial({ color: 0xff2a2a }),
      cab.x - 0.08, cabY + cab.h / 2 + 0.36, 0.46);
    const blue = add(shell, rbox(0.62, 0.48, 0.9, 0.07),
      new THREE.MeshBasicMaterial({ color: 0x2a5cff }),
      cab.x - 0.08, cabY + cab.h / 2 + 0.36, -0.46);
    sharedGlow ??= glowTex();
    const mkGlow = (color: number, z: number) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sharedGlow!, color,
        transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      sp.position.set(cab.x - 0.08, cabY + cab.h / 2 + 0.34, z); sp.scale.setScalar(4.2);
      shell.add(sp); return sp;
    };
    car.userData.red = red; car.userData.blue = blue;
    car.userData.redGlow = mkGlow(0xff2a2a, 0.46); car.userData.blueGlow = mkGlow(0x2a5cff, -0.46);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(5.2, 24),
      new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.09; car.add(glow);
    car.userData.glow = glow;
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.9, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.8, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.04; shadow.scale.set(1.05, 0.44, 1);
  car.add(shadow);
  const streakTex = canvasTex(64, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(255,255,255,0.85)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, 64, 256);
    const side = c.createLinearGradient(0, 0, 64, 0);
    side.addColorStop(0, "rgba(0,0,0,1)"); side.addColorStop(0.5, "rgba(0,0,0,0)"); side.addColorStop(1, "rgba(0,0,0,1)");
    c.globalCompositeOperation = "destination-out"; c.fillStyle = side; c.fillRect(0, 0, 64, 256);
  });
  const mkStreak = (color: number, x: number, len: number, opacity: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, len),
      new THREE.MeshBasicMaterial({ map: streakTex, color, transparent: true, opacity,
        blending: THREE.AdditiveBlending, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = x < 0 ? Math.PI : 0;
    m.position.set(x, 0.1, 0); m.renderOrder = 4; car.add(m); return m;
  };
  mkStreak(0xff2a2a, -8.5, 15, detailed ? 0.55 : 0.42); // taillight wet streak
  mkStreak(0xffd9a0, 9.5, 17, detailed ? 0.5 : 0.38); // headlight wet streak
  const beam = new THREE.Mesh(new THREE.CircleGeometry(7, 24),
    new THREE.MeshBasicMaterial({ color: 0xffdf9a, transparent: true, opacity: detailed ? 0.17 : 0.14, depthWrite: false }));
  beam.rotation.x = -Math.PI / 2; beam.position.set(9.5, 0.06, 0); beam.scale.set(1.7, 0.55, 1);
  car.add(beam);
  if (opts.taxi) {
    // Hero facing at iso scale: headlight cone wedge ahead + head/tail
    // glows, so direction reads even when the body is under a roof edge.
    const coneShape = new THREE.Shape();
    coneShape.moveTo(2.4, -0.85); coneShape.lineTo(10.5, -2.9);
    coneShape.lineTo(10.5, 2.9); coneShape.lineTo(2.4, 0.85); coneShape.closePath();
    const coneGeo = new THREE.ShapeGeometry(coneShape);
    coneGeo.rotateX(-Math.PI / 2);
    const cone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({
      color: 0xffd98c, transparent: true, opacity: 0.27,
      blending: THREE.AdditiveBlending, depthWrite: false }));
    cone.position.y = 0.17; cone.renderOrder = 5; car.add(cone);
    const innerShape = new THREE.Shape();
    innerShape.moveTo(2.4, -0.42); innerShape.lineTo(11.5, -1.25);
    innerShape.lineTo(11.5, 1.25); innerShape.lineTo(2.4, 0.42); innerShape.closePath();
    const innerGeo = new THREE.ShapeGeometry(innerShape);
    innerGeo.rotateX(-Math.PI / 2);
    const inner = new THREE.Mesh(innerGeo, new THREE.MeshBasicMaterial({
      color: 0xfff0c0, transparent: true, opacity: 0.34,
      blending: THREE.AdditiveBlending, depthWrite: false }));
    inner.position.y = 0.19; inner.renderOrder = 5; car.add(inner);
    sharedGlow ??= glowTex();
    const mkHeroGlow = (color: number, x: number, y: number, size: number, opacity: number) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sharedGlow!, color,
        transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
      sp.position.set(x, y, 0); sp.scale.setScalar(size); shell.add(sp);
    };
    mkHeroGlow(0xffe2a0, 2.85, 0.88, 3.0, 0.75); // headlights
    mkHeroGlow(0xff2a2a, -2.95, 0.92, 3.8, 1); // taillights
  }
  void tall;
  return car;
}

const lightCarCache = new Map<string, THREE.BufferGeometry>();
function makeLightCar(body: number, variant: CarVariant) {
  const mergeNI = (geos: THREE.BufferGeometry[]) =>
    mergeGeometries(geos.map((g) => g.index ? g.toNonIndexed() : g));
  const car = new THREE.Group();
  const shell = new THREE.Group(); car.add(shell);
  const key = `light${variant}`;
  if (!lightCarCache.has(key)) {
    const tall = variant === 2 || variant === 3;
    const cabLen = variant === 3 ? 1.7 : variant === 2 ? 2.9 : variant === 1 ? 2.7 : 2.5;
    const cabX = variant === 3 ? 1.25 : variant === 4 ? 0.85 : -0.38;
    const cabH = tall ? 0.8 : 0.56;
    lightCarCache.set(key, mergeNI([
      rbox(5.05, 0.54, 1.94, 0.17).clone().translate(0, 0.52, 0),
      rbox(4.7, 0.32, 1.86, 0.15).clone().translate(-0.05, 0.86, 0),
      rbox(1.75, 0.17, 1.7, 0.08).clone().translate(1.62, 0.98, 0),
      rbox(cabLen * 0.74, 0.11, 1.46, 0.05).clone().translate(cabX - 0.1, 1.06 + cabH, 0),
      ...(variant === 3 ? [rbox(2.9, 1.15, 1.94, 0.14).clone().translate(-0.95, 1.42, 0)] : []),
      ...(variant === 4 ? [box(1.9, 0.5, 0.12).clone().translate(-1.45, 1.05, 0.92),
        box(1.9, 0.5, 0.12).clone().translate(-1.45, 1.05, -0.92)] : []),
    ]));
    lightCarCache.set(key + "glass", mergeNI([
      rbox(cabLen, cabH, 1.68, 0.2).clone().translate(cabX, 1.0 + cabH / 2, 0),
    ]));
    lightCarCache.set(key + "trim", mergeNI([
      rbox(0.34, 0.42, 1.98, 0.14).clone().translate(2.42, 0.5, 0),
      rbox(0.3, 0.42, 1.98, 0.14).clone().translate(-2.42, 0.52, 0),
      box(4.3, 0.16, 2.06).clone().translate(0, 0.3, 0),
      ...[1.62, -1.62].flatMap((wx) => [0.98, -0.98].map((wz) =>
        cyl(0.4, 0.4, 0.3, 18).clone().rotateX(Math.PI / 2).translate(wx, 0.4, wz))),
    ]));
    lightCarCache.set(key + "lights", mergeNI([
      box(0.1, 0.17, 0.44).clone().translate(2.58, 0.86, 0.64),
      box(0.1, 0.17, 0.44).clone().translate(2.58, 0.86, -0.64),
    ]));
    lightCarCache.set(key + "tails", mergeNI([
      box(0.1, 0.15, 0.5).clone().translate(-2.56, 0.84, 0.64),
      box(0.1, 0.15, 0.5).clone().translate(-2.56, 0.84, -0.64),
      box(0.08, 0.07, 1.5).clone().translate(-2.57, 0.93, 0),
    ]));
  }
  const addM = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; shell.add(m); return m;
  };
  addM(lightCarCache.get(key)!, paintMat(body));
  addM(lightCarCache.get(key + "glass")!, MAT.glass);
  addM(lightCarCache.get(key + "trim")!, MAT.trim);
  addM(lightCarCache.get(key + "lights")!, MAT.head);
  addM(lightCarCache.get(key + "tails")!, MAT.tail);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(3.3, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.66, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.04; shadow.scale.set(1.18, 0.5, 1);
  car.add(shadow);
  car.userData.spins = []; car.userData.steers = []; car.userData.shell = shell;
  car.userData.blurDiscs = [];
  return car;
}
function spinWheels(car: THREE.Group, speed: number, dt: number, steer = 0) {
  const spins = car.userData.spins as THREE.Group[] | undefined;
  if (spins) for (const s of spins) s.rotation.z -= (speed * dt) / 0.4;
  const blurs = car.userData.blurDiscs as THREE.Mesh[] | undefined; // fake motion blur at speed
  if (blurs) for (const b of blurs)
    (b.material as THREE.MeshBasicMaterial).opacity = Math.min(0.62, Math.max(0, (Math.abs(speed) - 11) / 42));
  const steers = car.userData.steers as THREE.Group[] | undefined;
  if (steers) for (const s of steers) s.rotation.y = steer;
}
export class Scene3D {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene();
  camera: THREE.OrthographicCamera | THREE.PerspectiveCamera;
  isoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 5200);
  chaseCam = new THREE.PerspectiveCamera(58, 1, 0.5, 4200);
  camMode: "iso" | "chase" = new URLSearchParams(location.search).get("cam") === "chase" ? "chase" : "iso";
  viewH = 146; homeOcclude = false; mirrorVisible = false;
  isoHide: THREE.Object3D[] = []; playerRing = new THREE.Group();
  skyMesh!: THREE.Mesh; introDim!: THREE.Mesh;
  mirrorInfo = { dist: 0, scale: 0, fovDeg: 0, estHeightPx: 0, estWidthPx: 0, index: -1 };
  playerCar: THREE.Group; policeCars: THREE.Group[] = []; trafficCars: THREE.Group[] = [];
  cones: THREE.Mesh[] = []; exitGroup = new THREE.Group();
  sun: THREE.DirectionalLight; camHeading = 0; introT = 0; streaks: THREE.LineSegments;
  smoke: THREE.Points; smokeData: Float32Array; frame = 0; fps = 0;
  buildingMeshes: { mesh: THREE.Mesh; mats: THREE.MeshStandardMaterial[]; minX: number; maxX: number; minY: number; maxY: number; height: number }[] = [];
  policeLight = new THREE.PointLight(0xff2020, 0, 130, 1.5);
  policeLight2 = new THREE.PointLight(0x2255ff, 0, 130, 1.5);
  policeWash: THREE.Mesh;
  mirrorCam = new THREE.PerspectiveCamera(34, 198 / 108, 0.5, 900);
  hemi!: THREE.HemisphereLight;
  mirrorEnabled = true; mirrorRect = { x: 0, y: 0, w: 198, h: 108 };
  mirrorHide: THREE.Object3D[] = [];
  signalLights: THREE.InstancedMesh | null = null; signalAt = -1;
  drawCalls = 0; prevSpeed = 0; camBackSmooth = TUNING.cameraBack;
  fxObjects: THREE.Object3D[] = []; effectsOn = true;
  fogSprites: THREE.Sprite[] = [];
  lampPts: { x: number; y: number; ang: number }[] = [];
  setEffects(on: boolean) { // governor: heavy fakes dropped first
    this.effectsOn = on;
    for (const o of this.fxObjects) o.visible = on;
    this.sun.castShadow = on;
  }
  playerPin = new THREE.Group();
  guideChevrons: THREE.Mesh[] = []; junctionArrow!: THREE.Mesh; routeLine = new THREE.Group(); routeKey = "";
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.36;
    this.camera = this.camMode === "iso" ? this.isoCam : this.chaseCam;
    this.scene.fog = new THREE.Fog(0x3d4260, 780, 2600); // linear: ortho cam sits ~900m out
    this.scene.background = new THREE.Color(0x35466e); // dusk, not void (iso)
    // dusk sky: horizon band sits at sphere equator (canvas middle)
    const skyTex = canvasTex(1024, 512, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, "#0a1122"); g.addColorStop(0.3, "#22335c");
      g.addColorStop(0.44, "#5d5570"); g.addColorStop(0.495, "#d07f42");
      g.addColorStop(0.52, "#6e4a38"); g.addColorStop(0.58, "#241c18"); g.addColorStop(1, "#100d0b");
      c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
      let seed = 4242; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 420; i++) {
        const y = rnd() * 200;
        c.fillStyle = `rgba(255,255,255,${(1 - y / 210) * (0.25 + rnd() * 0.65)})`;
        c.fillRect(rnd() * 1024, y, rnd() < 0.12 ? 2.4 : 1.3, 1.3);
      }
      for (let i = 0; i < 26; i++) {
        const y = 120 + rnd() * 120, w = 180 + rnd() * 420, x = rnd() * 1024;
        const cg = c.createRadialGradient(x, y, 4, x, y, w / 2);
        cg.addColorStop(0, `rgba(38,34,58,${0.34 + rnd() * 0.3})`); cg.addColorStop(1, "rgba(38,34,58,0)");
        c.fillStyle = cg; c.beginPath(); c.ellipse(x, y, w / 2, 13 + rnd() * 16, 0, 0, 7); c.fill();
        c.fillStyle = `rgba(255,150,80,${0.1 + rnd() * 0.14})`;
        c.beginPath(); c.ellipse(x, y + 12, w / 2.4, 5, 0, 0, 7); c.fill();
      }
      const moon = c.createRadialGradient(790, 88, 4, 790, 88, 46);
      moon.addColorStop(0, "rgba(240,246,255,0.95)"); moon.addColorStop(0.32, "rgba(220,232,255,0.85)");
      moon.addColorStop(0.4, "rgba(190,210,255,0.18)"); moon.addColorStop(1, "rgba(190,210,255,0)");
      c.fillStyle = moon; c.beginPath(); c.arc(790, 88, 46, 0, 7); c.fill();
    });
    // cheap environment reflections (fake planar source): equirect dusk
    // gradient + horizon glow + neon blobs, no extra render pass
    const envTex = canvasTex(512, 256, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "#16233f"); g.addColorStop(0.42, "#4a5a86");
      g.addColorStop(0.5, "#e8955a"); g.addColorStop(0.56, "#3a2e28"); g.addColorStop(1, "#0c0e12");
      c.fillStyle = g; c.fillRect(0, 0, 512, 256);
      const cols = ["#ff2e88", "#22d3ee", "#ffb020", "#2effa8", "#ffd98c", "#7c5cff"];
      let seed = 777; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 90; i++) {
        c.fillStyle = cols[i % cols.length]!; c.globalAlpha = 0.35 + rnd() * 0.6;
        c.fillRect(rnd() * 512, 118 + rnd() * 26, 3 + rnd() * 16, 2 + rnd() * 5);
      }
      c.globalAlpha = 1;
    });
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    this.scene.environment = envTex;
    this.scene.environmentIntensity = 0.62;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(2600, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
    this.skyMesh = sky;
    this.scene.add(sky);
    // intro: dim the city ~40% under the route so route/pins are brightest
    const ib = MAP.bounds;
    this.introDim = new THREE.Mesh(
      new THREE.PlaneGeometry(4600, 4600),
      new THREE.MeshBasicMaterial({ color: 0x060a16, transparent: true, opacity: 0.32,
        depthWrite: false, fog: false }));
    this.introDim.rotation.x = -Math.PI / 2;
    this.introDim.position.set((ib.minX + ib.maxX) / 2, 30, -(ib.minY + ib.maxY) / 2);
    this.introDim.renderOrder = 990; this.introDim.visible = false;
    this.scene.add(this.introDim);
    const hemi = new THREE.HemisphereLight(0xa8c4f0, 0x3a2c1c, 1.5);
    this.hemi = hemi;
    this.scene.add(hemi);
    this.sun = new THREE.DirectionalLight(0xffa860, 2.9);
    this.sun.castShadow = true; // soft shadows: PCFSoft + tight frustum
    this.sun.shadow.mapSize.set(1024, 1024);
    const sc = this.sun.shadow.camera;
    sc.left = -185; sc.right = 185; sc.top = 185; sc.bottom = -185; sc.far = 1500;
    this.sun.shadow.bias = -0.0002;
    this.sun.shadow.normalBias = 0.9;
    this.sun.shadow.radius = 5;
    this.scene.add(this.sun, this.sun.target);
    this.buildCity();
    this.scene.add(this.policeLight, this.policeLight2);
    this.policeWash = new THREE.Mesh(new THREE.CircleGeometry(30, 32),
      new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0, depthWrite: false }));
    this.policeWash.rotation.x = -Math.PI / 2; this.policeWash.position.y = 0.14;
    this.scene.add(this.policeWash);
    this.playerCar = makeCar(0xf7b500, { taxi: true });
    this.scene.add(this.playerCar);
    // Direction ring + front chevron, depth-test off: the hero stays
    // findable (and its heading readable) under faded foreground roofs.
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true,
      opacity: 1, depthTest: false, fog: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(7.8, 0.34, 8, 44), ringMat);
    ring.rotation.x = Math.PI / 2; ring.renderOrder = 990;
    const ringChevShape = new THREE.Shape();
    ringChevShape.moveTo(2.6, 0); ringChevShape.lineTo(-1.4, 2.1);
    ringChevShape.lineTo(-0.2, 0); ringChevShape.lineTo(-1.4, -2.1);
    ringChevShape.closePath();
    const ringChevGeo = new THREE.ShapeGeometry(ringChevShape);
    ringChevGeo.rotateX(-Math.PI / 2);
    const ringChev = new THREE.Mesh(ringChevGeo, ringMat);
    ringChev.position.set(11.2, 0, 0); ringChev.scale.setScalar(2.0);
    ringChev.renderOrder = 991;
    this.playerRing.add(ring, ringChev);
    this.scene.add(this.playerRing);
    const pinRing = new THREE.Mesh(new THREE.TorusGeometry(21, 3.6, 10, 44),
      new THREE.MeshBasicMaterial({ color: 0xffd76a, fog: false, depthTest: false }));
    pinRing.rotation.x = Math.PI / 2; pinRing.position.y = 1.2;
    const pinDot = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.5, 2, 28),
      new THREE.MeshBasicMaterial({ color: 0xf7b500, fog: false, depthTest: false }));
    pinDot.position.y = 1.2;
    pinRing.renderOrder = 999; pinDot.renderOrder = 999;
    const youLabel = new THREE.Sprite(new THREE.SpriteMaterial({
      map: pinLabelTex("YOU", "#0a0d14", "#ffffff", "#ffd76a"), transparent: true,
      depthTest: false, fog: false }));
    youLabel.scale.set(150, 60, 1); youLabel.position.y = 66; youLabel.name = "youLabel"; youLabel.renderOrder = 999;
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
    chevShape.moveTo(3.1, 0); chevShape.lineTo(-1.5, 1.35); chevShape.lineTo(-0.3, 0);
    chevShape.lineTo(-1.5, -1.35); chevShape.closePath();
    const chevGeo = new THREE.ShapeGeometry(chevShape);
    chevGeo.rotateX(-Math.PI / 2);
    const chevEdge = new THREE.EdgesGeometry(chevGeo);
    for (let i = 0; i < 6; i++) {
      const chev = new THREE.Mesh(chevGeo, new THREE.MeshBasicMaterial({
        color: 0x14e0c8, transparent: true, opacity: 0.5, depthWrite: false }));
      const outline = new THREE.LineSegments(chevEdge,
        new THREE.LineBasicMaterial({ color: 0xbffff2, transparent: true, opacity: 0.95 }));
      outline.position.y = 0.03; chev.add(outline);
      chev.position.y = 0.22; chev.renderOrder = 6; chev.visible = false;
      this.scene.add(chev); this.guideChevrons.push(chev);
    }
    this.junctionArrow = new THREE.Mesh(chevGeo, new THREE.MeshBasicMaterial({
      color: 0x2eff8a, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false }));
    this.junctionArrow.scale.setScalar(4.2); this.junctionArrow.position.y = 1.4;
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
      new THREE.MeshStandardMaterial({ color: 0x17406e, metalness: 0.85, roughness: 0.18 }));
    water.rotation.x = -Math.PI / 2; water.position.set(-900, -0.6, 0); this.scene.add(water);
    const land = new THREE.Mesh(new THREE.PlaneGeometry(3400, 3400),
      new THREE.MeshStandardMaterial({ color: 0x3d4450, roughness: 0.95 }));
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
    const concrete = concreteMaps();
    const walkM = new THREE.MeshStandardMaterial({ ...concrete, normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 1, envMapIntensity: 0.35, side: THREE.DoubleSide });
    const asphalt = asphaltMaps();
    // wet asphalt: clearcoat sheen over roughness-mapped base (fake planar)
    const roadM = new THREE.MeshPhysicalMaterial({ ...asphalt,
      normalScale: new THREE.Vector2(0.55, 0.55), metalness: 0.32, roughness: 1,
      clearcoat: 0.65, clearcoatRoughness: 0.32, envMapIntensity: 1.15, side: THREE.DoubleSide });
    const wornPaint = canvasTex(64, 128, (c) => {
      c.fillStyle = "#ffffff"; c.fillRect(0, 0, 64, 128);
      let seed = 31337; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      c.fillStyle = "rgba(30,32,38,0.85)";
      for (let i = 0; i < 260; i++) c.fillRect(rnd() * 64, rnd() * 128, 2 + rnd() * 7, 1.6 + rnd() * 4);
    });
    const dashM = new THREE.MeshStandardMaterial({ color: 0xf5d76a, map: wornPaint,
      roughness: 0.55, emissive: 0x6a5208, emissiveIntensity: 0.35, side: THREE.DoubleSide });
    const laneM = new THREE.MeshStandardMaterial({ color: 0xdfe6ee, map: wornPaint, transparent: true,
      opacity: 0.82, roughness: 0.55, emissive: 0x39424e, emissiveIntensity: 0.3, side: THREE.DoubleSide });
    const walkGeos: THREE.BufferGeometry[] = [], roadGeos: THREE.BufferGeometry[] = [],
      dashGeos: THREE.BufferGeometry[] = [], laneGeos: THREE.BufferGeometry[] = [],
      curbGeos: THREE.BufferGeometry[] = [];
    const widthFor = (c: string) => c === "primary" ? 24 : c === "secondary" ? 20 : 16;
    for (const e of MAP.edges) {
      const A = nodeById.get(e.from)!, B = nodeById.get(e.to)!;
      const w = widthFor(e.roadClass);
      walkGeos.push(ribbon(V(A.x, A.y), V(B.x, B.y), w + 5, 0.03));
      roadGeos.push(ribbon(V(A.x, A.y), V(B.x, B.y), w, 0.07));
      { // painted curb edges (yellow) just inside sidewalk
        const len0 = Math.hypot(B.x - A.x, B.y - A.y);
        const ux = (B.x - A.x) / len0, uy = (B.y - A.y) / len0;
        for (const off of [-(w / 2 + 0.55), w / 2 + 0.55])
          curbGeos.push(ribbon(V(A.x - uy * off, A.y + ux * off), V(B.x - uy * off, B.y + ux * off), 0.6, 0.055));
      }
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
    const curbM = new THREE.MeshStandardMaterial({ color: 0xa8892e, map: wornPaint, roughness: 0.7, side: THREE.DoubleSide });
    for (const [geos, mat] of [[walkGeos, walkM], [roadGeos, roadM], [dashGeos, dashM], [laneGeos, laneM], [curbGeos, curbM]] as const) {
      const merged = new THREE.Mesh(mergeGeometries(geos), mat);
      merged.receiveShadow = true; this.scene.add(merged);
    }
    // junction discs + crosswalks
    const discM = new THREE.MeshPhysicalMaterial({ ...asphaltMaps(),
      normalScale: new THREE.Vector2(0.55, 0.55), metalness: 0.32, roughness: 1,
      clearcoat: 0.65, clearcoatRoughness: 0.32, envMapIntensity: 1.15 });
    const discGeos = MAP.nodes.map((n) => {
      const g = new THREE.CircleGeometry(11.5, 28);
      g.rotateX(-Math.PI / 2); g.translate(n.x, 0.075, -n.y); return g;
    });
    const discs = new THREE.Mesh(mergeGeometries(discGeos), discM);
    discs.receiveShadow = true; this.scene.add(discs);
    // buildings extruded from OSM footprints: 10 seeded irregular facades,
    // per-building tint, lit storefront podium, setbacks on tall blocks
    const facadeSpecs: [string, number, number, number, FacadeKind][] = [
      ["#8a6a52", 11, 0.13, 0.052, "brick"], ["#3d5875", 23, 0.15, 0.05, "glass"],
      ["#7d5a48", 37, 0.15, 0.05, "brick"], ["#8d8272", 41, 0.12, 0.054, "stone"],
      ["#2f4a63", 53, 0.16, 0.048, "glass"], ["#6d6257", 67, 0.16, 0.052, "stone"],
      ["#96684e", 71, 0.11, 0.05, "brick"], ["#46586b", 83, 0.19, 0.05, "glass"],
      ["#7a6f63", 97, 0.14, 0.053, "stone"], ["#5d4a3e", 103, 0.17, 0.049, "brick"],
    ];
    const facades = facadeSpecs.map(([base, seed, lit, tile, kind]) => facadeMats(base, seed, lit, tile, kind));
    const storefronts = [storefrontMat(201, "#b91c1c"), storefrontMat(211, "#0e7490"),
      storefrontMat(223, "#b45309"), storefrontMat(239, "#14532d"),
      storefrontMat(251, "#6d28d9"), storefrontMat(263, "#9a3412")];
    const podiumGeos: THREE.BufferGeometry[][] = storefronts.map(() => []);
    const corniceGeos: THREE.BufferGeometry[] = [];
    const podiumTopGeos: THREE.BufferGeometry[] = [];
    const roofM = new THREE.MeshStandardMaterial({ map: roofTex(), color: 0x77808e, roughness: 0.95 });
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
        0.8 + hash(idx + 1300) * 0.3);
      // extrude groups: 0 = caps (roof), 1 = walls. Per-building cap so
      // occlusion fade fades the roof too (merged roofs blocked the car).
      const capMat = roofM.clone();
      capMat.color.setHSL(0.6, 0.08, 0.34 + hash(idx + 2100) * 0.22);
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
      const pTop = new THREE.ShapeGeometry(shapeOf(shrink(0.745)));
      pTop.rotateX(-Math.PI / 2); pTop.translate(0, 4.46, 0);
      podiumTopGeos.push(pTop);
      // setback crown on tall blocks, own mesh so occlusion fade still works
      if (lvl >= 14) {
        const topH = 8 + hash(idx + 31) * 16;
        const topGeo = new THREE.ExtrudeGeometry(shapeOf(shrink(0.5)),
          { depth: topH, bevelEnabled: false });
        topGeo.rotateX(-Math.PI / 2); topGeo.translate(0, height, 0);
        const topMat = mat.clone();
        const topCap = roofM.clone(); topCap.color.copy(capMat.color);
        const top = new THREE.Mesh(topGeo, [topCap, topMat]);
        top.castShadow = true; this.scene.add(top);
        this.buildingMeshes.push({ mesh: top, mats: [topCap, topMat], minX, maxX, minY, maxY, height: height + topH });
      }
      { // cornice cap + mid band on tall blocks, merged (1 draw call)
        const cap = new THREE.ExtrudeGeometry(shapeOf(shrink(0.755)), { depth: 1.15, bevelEnabled: false });
        cap.rotateX(-Math.PI / 2); cap.translate(0, height - 1.15, 0); corniceGeos.push(cap);
        if (lvl >= 12) {
          const band = new THREE.ExtrudeGeometry(shapeOf(shrink(0.74)), { depth: 0.8, bevelEnabled: false });
          band.rotateX(-Math.PI / 2); band.translate(0, height * 0.55, 0); corniceGeos.push(band);
        }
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
    const podiumTops = new THREE.Mesh(mergeGeometries(podiumTopGeos),
      new THREE.MeshStandardMaterial({ color: 0x232830, roughness: 0.95 }));
    this.scene.add(podiumTops); this.mirrorHide.push(podiumTops);
    const cornices = new THREE.Mesh(mergeGeometries(corniceGeos),
      new THREE.MeshStandardMaterial({ color: 0x8d8478, roughness: 0.85, envMapIntensity: 0.4 }));
    cornices.castShadow = true; this.scene.add(cornices); this.mirrorHide.push(cornices); this.isoHide.push(cornices);
    void roofGeos; // caps carry the roof material now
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
    this.scene.add(roofBoxes, towers); this.mirrorHide.push(roofBoxes, towers); this.isoHide.push(roofBoxes, towers);
    // trees (instanced canopy + trunk)
    const trees = MAP.details.trees;
    const canopy = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.7, 2),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), trees.length);
    const canopyTop = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.8, 2),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), trees.length);
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.34, 4.2, 7),
      new THREE.MeshStandardMaterial({ color: 0x4a3826, roughness: 1 }), trees.length);
    const leafCols = [0x245c33, 0x2e6b3a, 0x1d4a2c, 0x3a7a42, 0x6b5a2a].map((c) => new THREE.Color(c));
    trees.forEach(([x, y], i) => {
      const sc = 0.85 + hash(i + 3) * 0.55;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, hash(i) * 6.3, 0));
      m4.compose(new THREE.Vector3(x!, 6.1 * sc, -y!), q, new THREE.Vector3(sc, sc * 1.12, sc));
      canopy.setMatrixAt(i, m4);
      canopy.setColorAt(i, leafCols[Math.floor(hash(i + 9) * leafCols.length)]!);
      m4.compose(new THREE.Vector3(x! + (hash(i + 5) - 0.5) * 1.6, 8 * sc, -y! + (hash(i + 6) - 0.5) * 1.6),
        q, new THREE.Vector3(sc, sc, sc));
      canopyTop.setMatrixAt(i, m4);
      canopyTop.setColorAt(i, leafCols[Math.floor(hash(i + 21) * leafCols.length)]!);
      m4.makeTranslation(x!, 2.1, -y!); trunk.setMatrixAt(i, m4);
    });
    canopy.castShadow = true; this.scene.add(canopy, canopyTop, trunk);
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
    this.mirrorHide.push(neonSigns, neonPools); this.isoHide.push(neonSigns, neonPools);
    this.buildFurniture(widthFor);
    this.buildProps(widthFor);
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
    exitLabel.scale.set(118, 47, 1); exitLabel.position.y = 132;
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
    this.lampPts = lampPts;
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

  buildProps(widthFor: (c: string) => number) {
    // Parked cars / hydrants / news boxes / neon blades / lamp cones +
    // wet streaks / drifting fog: instanced or merged, few draw calls.
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(),
      eul = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
    let seed = 20261231; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const place = (mesh: THREE.InstancedMesh, i: number, x: number, y: number, h: number, heading: number) => {
      q.setFromEuler(eul.set(0, heading, 0));
      m4.compose(new THREE.Vector3(x, h, -y), q, one); mesh.setMatrixAt(i, m4);
    };
    // parked cars: merged body (instance colour) + glass + wheels = 3 calls
    const bodyGeo = mergeGeometries([
      rbox(4.75, 0.55, 1.9, 0.16).clone().translate(0, 0.54, 0),
      rbox(4.4, 0.3, 1.82, 0.14).clone().translate(-0.05, 0.86, 0),
      rbox(1.6, 0.16, 1.68, 0.07).clone().translate(1.55, 0.98, 0),
    ]);
    const glassGeo = mergeGeometries([
      rbox(2.35, 0.54, 1.64, 0.18).clone().translate(-0.35, 1.27, 0),
    ]);
    const wheelGeo = mergeGeometries([1.55, -1.55].flatMap((wx) => [0.92, -0.92].map((wz) =>
      cyl(0.39, 0.39, 0.28, 16).clone().rotateX(Math.PI / 2).translate(wx, 0.39, wz))));
    const spots: { x: number; y: number; heading: number }[] = [];
    for (const e of MAP.edges) {
      const A = nodeById.get(e.from)!, B = nodeById.get(e.to)!;
      const w = widthFor(e.roadClass);
      const len = Math.hypot(B.x - A.x, B.y - A.y);
      const dx = (B.x - A.x) / len, dy = (B.y - A.y) / len;
      for (let d = 30; d < len - 28; d += 12.5 + rnd() * 16) {
        if (rnd() < 0.42) continue;
        const side = rnd() > 0.5 ? 1 : -1;
        const off = w / 2 - 1.55;
        spots.push({ x: A.x + dx * d - dy * side * off, y: A.y + dy * d + dx * side * off,
          heading: Math.atan2(dy, dx) + (side > 0 ? 0 : Math.PI) });
        if (spots.length >= 170) break;
      }
      if (spots.length >= 170) break;
    }
    const parkedBody = new THREE.InstancedMesh(bodyGeo,
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.42, roughness: 0.26,
        clearcoat: 1, clearcoatRoughness: 0.16, envMapIntensity: 1.25 }), spots.length);
    const parkedGlass = new THREE.InstancedMesh(glassGeo, MAT.glass, spots.length);
    const parkedWheels = new THREE.InstancedMesh(wheelGeo, MAT.tyre, spots.length);
    const carCols = [0xb8bec6, 0x2e3d52, 0x6e2a2a, 0x274435, 0x4c545e, 0x7a6238, 0x23262c, 0x8a929c, 0x39506e, 0x5e2f45]
      .map((c) => new THREE.Color(c));
    spots.forEach((sp, i) => {
      place(parkedBody, i, sp.x, sp.y, 0, sp.heading);
      place(parkedGlass, i, sp.x, sp.y, 0, sp.heading);
      place(parkedWheels, i, sp.x, sp.y, 0, sp.heading);
      parkedBody.setColorAt(i, carCols[Math.floor(rnd() * carCols.length)]!);
    });
    parkedBody.castShadow = true;
    this.scene.add(parkedBody, parkedGlass, parkedWheels);
    // hydrants + news boxes at junctions (roadside parallax density)
    const hydrantGeo = mergeGeometries([
      cyl(0.17, 0.21, 0.72, 10).clone().translate(0, 0.36, 0),
      new THREE.SphereGeometry(0.19, 10, 8).translate(0, 0.78, 0),
      cyl(0.09, 0.09, 0.5, 8).clone().rotateZ(Math.PI / 2).translate(0, 0.55, 0),
    ]);
    const hydrants = new THREE.InstancedMesh(hydrantGeo,
      new THREE.MeshStandardMaterial({ color: 0xb3231b, roughness: 0.5, envMapIntensity: 0.7 }), MAP.nodes.length);
    const news = new THREE.InstancedMesh(rbox(0.58, 0.85, 0.52, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, envMapIntensity: 0.6 }), MAP.nodes.length);
    const newsCols = [0x1d4ed8, 0xb91c1c, 0x0e7490, 0xd97706, 0x374151].map((c) => new THREE.Color(c));
    MAP.nodes.forEach((n, i) => {
      place(hydrants, i, n.x + 12.5, n.y - 12.5, 0, i * 1.1);
      place(news, i, n.x - 12.5, n.y + 12.5, 0.43, i * 0.8);
      news.setColorAt(i, newsCols[i % newsCols.length]!);
    });
    this.scene.add(hydrants, news);
    // neon blade signs (original generic words) at POIs: emissive + glow pool
    const words: [string, string][] = [["CAFE", "#ff2e88"], ["BAR", "#22d3ee"], ["HOTEL", "#ffb020"],
      ["DINER", "#2effa8"], ["24H", "#7c5cff"], ["PARK", "#ffd76a"]];
    const pois = MAP.details.pois;
    words.forEach(([word, col], wi) => {
      const tex = canvasTex(96, 320, (c) => {
        c.fillStyle = "#0a0d14"; c.fillRect(0, 0, 96, 320);
        c.strokeStyle = col; c.lineWidth = 6; c.strokeRect(5, 5, 86, 310);
        c.fillStyle = col; c.font = "900 52px Arial"; c.textAlign = "center";
        word.split("").forEach((ch, i) => c.fillText(ch, 48, 62 + i * 56));
      });
      const mine = pois.filter((_, i) => i % words.length === wi).slice(0, 12);
      const signs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.55, 5.2),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: false }), mine.length);
      mine.forEach(([x, y], i) => place(signs, i, x, y, 6.4, rnd() * Math.PI));
      this.scene.add(signs); this.mirrorHide.push(signs);
    });
    // lamp light cones + elongated wet reflection streaks (fake volumetric
    // + fake planar reflection; governor drops these first)
    const coneGeo = new THREE.ConeGeometry(4.6, 8.4, 18, 1, true);
    const cones = new THREE.InstancedMesh(coneGeo,
      new THREE.MeshBasicMaterial({ color: 0xffc36b, transparent: true, opacity: 0.055,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), this.lampPts.length);
    (cones.material as THREE.MeshBasicMaterial).opacity = 0.09;
    const streakTex = canvasTex(64, 256, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g; c.fillRect(0, 0, 64, 256);
      const side = c.createLinearGradient(0, 0, 64, 0);
      side.addColorStop(0, "rgba(0,0,0,1)"); side.addColorStop(0.5, "rgba(0,0,0,0)"); side.addColorStop(1, "rgba(0,0,0,1)");
      c.globalCompositeOperation = "destination-out"; c.fillStyle = side; c.fillRect(0, 0, 64, 256);
    });
    const streaks = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.2, 23),
      new THREE.MeshBasicMaterial({ map: streakTex, color: 0xffbe6e, transparent: true, opacity: 0.48,
        blending: THREE.AdditiveBlending, depthWrite: false }), this.lampPts.length * 2);
    this.lampPts.forEach((pt, i) => {
      place(cones, i, pt.x, pt.y, 4.3, 0);
      for (const dir of [0, 1]) {
        const heading = pt.ang + dir * Math.PI;
        const cx = pt.x + Math.cos(heading) * 8, cy = pt.y + Math.sin(heading) * 8;
        q.setFromEuler(eul.set(-Math.PI / 2, 0, -heading + Math.PI / 2));
        m4.compose(new THREE.Vector3(cx, 0.13, -cy), q, one);
        streaks.setMatrixAt(i * 2 + dir, m4);
      }
    });
    cones.renderOrder = 3; streaks.renderOrder = 4;
    this.scene.add(cones, streaks);
    this.fxObjects.push(cones, streaks);
    this.mirrorHide.push(cones, streaks);
    // drifting fog banks (fake volumetric fog)
    sharedGlow ??= glowTex();
    const b = MAP.bounds;
    for (let i = 0; i < 14; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sharedGlow, color: 0x8fa3c8,
        transparent: true, opacity: 0.05 + rnd() * 0.06, depthWrite: false }));
      sp.position.set(b.minX + rnd() * (b.maxX - b.minX), 10 + rnd() * 26,
        -(b.minY + rnd() * (b.maxY - b.minY)));
      sp.scale.set(190 + rnd() * 170, 42 + rnd() * 34, 1);
      this.scene.add(sp); this.fogSprites.push(sp); this.fxObjects.push(sp);
      this.mirrorHide.push(sp);
    }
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
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(34, 15, 13, 48),
      new THREE.MeshStandardMaterial({ color: 0xe8e2d4, emissive: 0xffc36b, emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.4 }));
    saucer.position.y = 158; needle.add(saucer);
    const saucerGlass = new THREE.Mesh(new THREE.CylinderGeometry(33.4, 30, 5.5, 48, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xffd98c, emissive: 0xffbe6e, emissiveIntensity: 1.6,
        map: canvasTex(512, 32, (c) => { c.fillStyle = "#ffd98c"; c.fillRect(0, 0, 512, 32);
          c.fillStyle = "rgba(60,40,20,0.85)"; for (let x = 0; x < 512; x += 16) c.fillRect(x, 0, 3, 32); }) }));
    saucerGlass.position.y = 156; needle.add(saucerGlass);
    sharedGlow ??= glowTex();
    const beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: sharedGlow, color: 0xff4040,
      transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    beacon.position.y = 200; beacon.scale.setScalar(26); needle.add(beacon);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.4, 34, 8), steel);
    spire.position.y = 181; needle.add(spire);
    needle.position.set(-540, 0, -640); needle.scale.setScalar(1.25);
    this.scene.add(needle);
    this.isoHide.push(needle); // iso: no floating landmark in the void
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
    this.scene.add(skyline); this.mirrorHide.push(skyline); this.isoHide.push(skyline);
    const rainier = new THREE.Mesh(new THREE.ConeGeometry(620, 300, 40),
      new THREE.MeshStandardMaterial({ color: 0x9db4d4, roughness: 1 }));
    rainier.position.set(1500, 60, 1900); this.scene.add(rainier);
    this.isoHide.push(rainier); // iso intro: no floating skyline hexagons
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
      const car = makeLightCar(hues[i % hues.length]!, (i % 5) as CarVariant);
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
    this.playerCar.scale.setScalar(this.camMode === "iso" ? 3.05 : 1);
    this.place(this.playerCar, p.x, p.y, p.heading, 0);
    this.playerRing.visible = g.phase === "playing";
    this.playerRing.position.set(p.x, 0.35, -p.y);
    this.playerRing.rotation.y = p.heading;
    this.playerRing.scale.setScalar((this.camMode === "iso" ? 1 : 0.55)
      * (1 + Math.sin(g.time * 6) * 0.06));
    for (const o of this.isoHide)
      o.visible = this.camMode !== "iso"; // skyline/rainier/cornices: chase only
    this.skyMesh.visible = this.camMode !== "iso"; // iso: dusk background, no void dome
    const shell = this.playerCar.userData.shell as THREE.Group;
    const accel = dt > 0 ? (p.speed - this.prevSpeed) / dt : 0;
    this.prevSpeed = p.speed;
    shell.rotation.x += ((g.steerAngle * 0.09 - g.drift * 0.05) - shell.rotation.x) * Math.min(1, dt * 8);
    shell.rotation.z += ((Math.max(-0.045, Math.min(0.045, -accel * 0.0022))) - shell.rotation.z) * Math.min(1, dt * 6);
    spinWheels(this.playerCar, p.speed, dt, -g.steerAngle * 0.42);
    g.police.forEach((cop, i) => {
      const car = this.policeCars[i]!, cone = this.cones[i]!;
      const d = Math.hypot(p.x - cop.x, p.y - cop.y);
      const visible = d < TUNING.sirenRadius; // Ganesh rule: police visible only within siren range
      car.visible = visible; car.scale.setScalar(this.camMode === "iso" ? 2.6 : 1);
      cone.visible = visible && d < 165 && g.phase === "playing";
      this.place(car, cop.x, cop.y, cop.heading, 2.2);
      cone.position.set(cop.x, 0.16, -cop.y);
      cone.rotation.y = cop.heading;
      (cone.material as THREE.MeshBasicMaterial).color.set(cop.sees ? 0xff3838 : 0xffb020);
      (cone.material as THREE.MeshBasicMaterial).opacity = cop.sees ? 0.2 : 0.11;
      const flash = Math.sin(g.time * 14 + i * 2) > 0;
      const active = cop.mode === "chase" || cop.mode === "follow";
      const red = car.userData.red as THREE.Mesh, blue = car.userData.blue as THREE.Mesh;
      (red.material as THREE.MeshBasicMaterial).color.set(active ? (flash ? 0xff2a2a : 0xc21414) : 0x7a1010);
      (blue.material as THREE.MeshBasicMaterial).color.set(active ? (!flash ? 0x2a5cff : 0x1438c2) : 0x101a7a);
      const glow = car.userData.glow as THREE.Mesh;
      (glow.material as THREE.MeshBasicMaterial).color.set(flash ? 0xff2020 : 0x2255ff);
      (glow.material as THREE.MeshBasicMaterial).opacity = active ? 0.42 : 0.1;
      glow.scale.setScalar(this.camMode === "iso" ? 0.5 : 1);
      const rg = car.userData.redGlow as THREE.Sprite, bg = car.userData.blueGlow as THREE.Sprite;
      (rg.material as THREE.SpriteMaterial).opacity = active ? (flash ? 0.55 : 0.3) : 0.05;
      (bg.material as THREE.SpriteMaterial).opacity = active ? (!flash ? 0.55 : 0.3) : 0.05;
      rg.scale.setScalar(active && flash ? 5.4 : 3.4);
      bg.scale.setScalar(active && !flash ? 5.4 : 3.4);
      spinWheels(car, cop.speed, dt);
    });
    g.traffic.forEach((t, i) => {
      const car = this.trafficCars[i]!;
      car.visible = Math.hypot(p.x - t.x, p.y - t.y) < 105;
      car.scale.setScalar(this.camMode === "iso" ? 2.05 : 0.96); // far cull, phone budget
      if (car.visible) { this.place(car, t.x, t.y, t.heading, t.lane * 4.4); spinWheels(car, t.speed, dt); }
    });
    const exit = nodeById.get(g.exitId)!;
    this.exitGroup.position.set(exit.x, 0, -exit.y);
    // Beacon is sized for whole-city intro; shrink it in iso gameplay
    // so it does not swallow the street when the exit is in frame.
    this.exitGroup.scale.setScalar(
      this.camMode === "iso" && g.phase === "playing" ? 0.42 : 1);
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
    exitLabel.visible = !(this.camMode === "iso" && g.phase === "playing");
    exitLabel.position.y = 132 + Math.sin(g.time * 2) * 5;
    (exitLabel.material as THREE.SpriteMaterial).color.set(locked ? 0xff9a9a : 0xffffff);
    // route guidance chevrons ahead of the car, bending toward waypoint
    const guide = g.phase === "playing" ? routeGuidance(g) : null;
    const routePts = g.phase === "playing" ? routePath(g) : [];
    const wp = routePts.length > 1 ? routePts[1]! : null;
    const wpDist = guide ? guide.dist : 999;
    const guideCol = g.spotted ? 0x14e0c8 : 0x14e0c8; // teal, distinct from amber ring/beams
    this.guideChevrons.forEach((chev, i) => {
      const ahead = 15 + i * 14;
      chev.visible = g.phase === "playing" && ahead < wpDist + 30;
      if (!chev.visible) return;
      const target = guide ? guide.angle : p.heading;
      let dh = target - p.heading;
      dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      dh = Math.max(-1.2, Math.min(1.2, dh)); // chevrons bend, never point back
      const bend = (i + 1) / 6;
      const lateral = Math.sin(dh) * bend * bend * 16;
      chev.scale.setScalar(1.85);
      chev.position.set(p.x + Math.cos(p.heading) * ahead - Math.sin(p.heading) * lateral,
        0.22, -(p.y + Math.sin(p.heading) * ahead + Math.cos(p.heading) * lateral));
      chev.rotation.y = p.heading + dh * bend;
      const mat = chev.material as THREE.MeshBasicMaterial;
      mat.color.set(guideCol);
      mat.opacity = 0.6 + 0.38 * Math.max(0, Math.sin(g.time * 6 - i * 0.9));
    });
    this.junctionArrow.visible = g.phase === "playing" && wp !== null && wpDist < 190;
    if (this.junctionArrow.visible && wp && guide) {
      this.junctionArrow.position.set(wp.x, 2.2 + Math.sin(g.time * 5) * 0.4, -wp.y);
      this.junctionArrow.rotation.y = guide.angle;
      const mat = this.junctionArrow.material as THREE.MeshBasicMaterial;
      mat.color.set(guideCol);
      mat.opacity = 0.78 + Math.sin(g.time * 6) * 0.22;
    }
    // wet spray at speed + drift smoke from rear tyres
    if (g.drift > 0.15 || (g.phase === "playing" && p.speed > 21)) {
      for (let i = 0; i < 6; i++) {
        const idx = Math.floor(Math.random() * 240) * 3;
        this.smokeData[idx] = p.x - Math.cos(p.heading) * 3 + (Math.random() - 0.5) * 2;
        this.smokeData[idx + 1] = 0.7 + Math.random();
        this.smokeData[idx + 2] = -p.y + Math.sin(p.heading) * 3 + (Math.random() - 0.5) * 2;
      }
      (this.smoke.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    }
    (this.smoke.material as THREE.PointsMaterial).opacity =
      Math.max(g.drift * 0.45, g.phase === "playing" ? Math.min(0.3, Math.max(0, (p.speed - 21) / 70)) : 0);
    (this.smoke.material as THREE.PointsMaterial).color.set(g.drift > 0.3 ? 0xd8dde6 : 0xaFC4de);
    this.smoke.visible = (this.smoke.material as THREE.PointsMaterial).opacity > 0.02;
    this.playerPin.visible = g.phase === "intro" && this.introT < 0.78;
    if (this.playerPin.visible) {
      this.playerPin.position.set(p.x, 0, -p.y);
      const pulse = 1 + Math.sin(g.time * 7) * 0.18;
      this.playerPin.scale.set(pulse, 1, pulse);
      const you = this.playerPin.getObjectByName("youLabel") as THREE.Sprite;
      const k = Math.max(0.12, 1 - this.introT * 1.15);
      you.scale.set(112 * k, 45 * k, 1);
      (you.material as THREE.SpriteMaterial).opacity = Math.min(1, k * 1.6);
    }
    // intro route path (dotted, above rooftops)
    this.routeLine.visible = g.phase === "intro";
    this.introDim.visible = g.phase === "intro" && this.introT < 0.82;
    if (this.routeLine.visible) {
      const key = `${g.exitId}:${g.player.to}`;
      if (key !== this.routeKey) {
        this.routeKey = key;
        this.routeLine.clear();
        const pts = routePath(g).map((pt) => new THREE.Vector3(pt.x, 36, -pt.y));
        const mat = new THREE.MeshBasicMaterial({ color: 0xffc21a, depthTest: false, fog: false,
          transparent: true, opacity: 0.95 });
        const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, fog: false,
          transparent: true, opacity: 0.95 });
        const up = new THREE.Vector3(0, 1, 0);
        for (let i = 0; i + 1 < pts.length; i++) {
          const a = pts[i]!, b = pts[i + 1]!;
          const len = a.distanceTo(b);
          for (let d = 14; d < len - 8; d += 52) { // dashed segments
            const segLen = Math.min(34, len - d);
            const seg = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, segLen, 8), mat);
            seg.position.lerpVectors(a, b, (d + segLen / 2) / len);
            seg.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
            seg.renderOrder = 995;
            const core = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, segLen, 8), coreMat);
            core.position.copy(seg.position); core.quaternion.copy(seg.quaternion);
            core.renderOrder = 996;
            this.routeLine.add(seg, core);
          }
        }
      }
    }
    // camera: true isometric (ortho, yaw 45, pitch 35.264 via (1,1,1)
    // offset) fixed orientation, pan following player. ?cam=chase = old
    // perspective chase cam for A/B. Intro: whole city -> iso gameplay, 2s.
    const ISO_H = 146; // gameplay view height in metres at 390x844
    const setIso = (tx: number, ty: number, viewH: number) => this.frameIso(tx, ty, viewH);
    if (g.phase === "intro") {
      this.hemi.intensity = 1.9;
      this.introT = Math.min(1, this.introT + dt / TUNING.introZoomSec);
      const t = this.introT;
      const dive = Math.max(0, Math.min(1, (t - 0.5) / 0.5));
      const ease = 1 - (1 - dive) * (1 - dive);
      const exitNode = nodeById.get(g.exitId)!;
      const mx = (p.x + exitNode.x) / 2, my = (p.y + exitNode.y) / 2;
      const dx = exitNode.x - p.x, dy = exitNode.y - p.y;
      const span = Math.hypot(dx, dy);
      const projW = Math.abs(dx + dy) / Math.SQRT2; // iso screen-right extent
      const projH = Math.abs(-dx + dy) / Math.SQRT2 * 0.58 + 190;
      const cityH = Math.max(430, projW / (innerWidth / innerHeight) * 0.74, projH * 0.7); // ~1.6x city fill
      const tx = mx + (p.x - mx) * ease, ty = my + (p.y - my) * ease;
      const viewH = cityH + (ISO_H - cityH) * ease;
      if (this.camMode === "iso") setIso(tx, ty, viewH);
      else {
        const startPos = V(mx, my - span * 0.14, Math.max(620, Math.min(1040, span * 1.02)));
        const endPos = V(p.x - Math.cos(p.heading) * TUNING.cameraBack,
          p.y - Math.sin(p.heading) * TUNING.cameraBack, TUNING.cameraHeight);
        this.chaseCam.position.lerpVectors(startPos, endPos, ease);
        this.chaseCam.fov = 66; this.chaseCam.updateProjectionMatrix();
        this.chaseCam.lookAt(V(tx, ty, 0));
      }
      this.camHeading = p.heading;
    } else if (this.camMode === "iso") {
      this.hemi.intensity = 1.5;
      // look ahead along heading so junctions arrive with warning
      const ahead = isoAhead(p.heading, p.speed, this.viewH, innerWidth / innerHeight);
      const tx = p.x + Math.cos(p.heading) * ahead;
      const ty = p.y + Math.sin(p.heading) * ahead;
      const wantH = ISO_H + Math.min(26, p.speed * 0.55);
      this.viewH += (wantH - this.viewH) * Math.min(1, dt * 2.2);
      setIso(tx, ty, this.viewH);
      this.camHeading = p.heading;
    } else {
      this.hemi.intensity = 1.5;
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
      const shake = p.speed > 24 ? Math.sin(g.time * 31) * 0.045 * (p.speed / 37) : 0;
      const cxp = p.x - Math.cos(this.camHeading) * back;
      const cyp = p.y - Math.sin(this.camHeading) * back;
      this.chaseCam.position.set(cxp, height + shake, -cyp);
      this.chaseCam.lookAt(V(p.x + Math.cos(this.camHeading) * TUNING.cameraAhead,
        p.y + Math.sin(this.camHeading) * TUNING.cameraAhead, 2.0));
      this.chaseCam.rotateZ(g.steerAngle * 0.03 + g.drift * 0.02);
      const fov = 62 + Math.min(19, p.speed * 0.52);
      if (Math.abs(this.chaseCam.fov - fov) > 0.1) {
        this.chaseCam.fov = fov; this.chaseCam.updateProjectionMatrix();
      }
      this.skyMesh.position.set(p.x, 0, -p.y);
    }
    // sun shadow follows player; streaks at speed (chase cam only: in
    // iso they read as scratches across sky/buildings)
    this.sun.position.set(p.x - 560, 330, -p.y + 300); // low dusk sun, long shadows
    this.sun.target.position.set(p.x, 0, -p.y);
    this.streaks.position.copy(this.camera.position);
    this.streaks.rotation.y = this.camHeading;
    (this.streaks.material as THREE.LineBasicMaterial).opacity =
      g.phase === "playing" && this.effectsOn && this.camMode === "chase"
        ? Math.min(0.27, Math.max(0, (p.speed - 15) / 52)) : 0;
    this.streaks.visible = (this.streaks.material as THREE.LineBasicMaterial).opacity > 0.01;
    if (g.phase === "playing" && p.speed > 15) { // streaks stream past (fake motion blur)
      const pos = this.streaks.geometry.getAttribute("position") as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      const flow = p.speed * 2.1 * dt, stretch = 2.2 + p.speed * 0.22;
      for (let i = 0; i < arr.length; i += 6) {
        arr[i + 2]! += flow; arr[i + 5] = arr[i + 2]! + stretch;
        if (arr[i + 2]! > 58) { arr[i + 2] = -58; arr[i + 5] = -58 + stretch; }
      }
      pos.needsUpdate = true;
    }
    for (const sp of this.fogSprites)
      sp.visible = this.effectsOn && g.phase === "playing" && this.camMode === "chase";
    if (this.effectsOn) for (const sp of this.fogSprites) {
      sp.position.x += dt * 2.2;
      if (sp.position.x > MAP.bounds.maxX + 220) sp.position.x = MAP.bounds.minX - 220;
    }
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
    this.policeWash.visible = washMat.opacity > 0.005;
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
    if (this.mirrorEnabled && this.mirrorVisible && g.phase === "playing") this.renderMirror(g); // every frame: main pass clears canvas
  }
  renderMirror(g: GameState) {
    // Rear-view inset: cheap second camera looking back. Not x-flipped:
    // POLICE must read forwards at a glance. Buildings/neon hidden in
    // inset (draw-call budget); roads, cars, lamps, strobes stay.
    // Framing (core/guidance mirrorFraming): distance-clamped cop scale
    // + telephoto FOV keep the pursuer ~56px tall in the 198x108 inset
    // at 20m, 50m and 94m alike, unclipped and never a speck.
    const p = g.player, r = this.mirrorRect;
    const fx = Math.cos(p.heading), fy = Math.sin(p.heading);
    const pick = pickMirrorCop(p, g.police);
    const cop = g.police[pick.index]!;
    const framing = mirrorFraming(pick.dist);
    this.mirrorInfo = { dist: pick.dist, scale: framing.scale,
      fovDeg: framing.fovDeg, estHeightPx: framing.estHeightPx,
      estWidthPx: framing.estWidthPx, index: pick.index };
    this.mirrorCam.aspect = r.w / r.h;
    this.mirrorCam.fov = framing.fovDeg;
    this.mirrorCam.updateProjectionMatrix();
    let lookX = p.x - fx * 42, lookY = p.y - fy * 42;
    this.mirrorCam.position.set(p.x + fx * 0.5, 6.5, -(p.y + fy * 0.5));
    if (pick.behind > -30 && pick.dist < 220) {
      // aim at the rendered cop (lane offset applied in place()), not
      // the sim point, or the pursuer sits off-centre in the inset
      const rx = cop.x - Math.sin(cop.heading) * 2.2;
      const ry = cop.y + Math.cos(cop.heading) * 2.2;
      lookX = rx; lookY = ry;
      // cheat the inset camera partway toward the pursuer (framing math
      // accounts for the remaining gap and the cop's front plane)
      this.mirrorCam.position.set(p.x + (rx - p.x) * framing.camFrac, 7,
        -(p.y + (ry - p.y) * framing.camFrac));
    }
    this.mirrorCam.lookAt(lookX, 1.6, -lookY);
    // per-cop mirror scale by its own distance, so a second pursuer
    // further back does not balloon or vanish next to the aim cop
    g.police.forEach((c, i) => {
      const car = this.policeCars[i];
      if (car?.visible)
        car.scale.setScalar(mirrorFraming(Math.hypot(p.x - c.x, p.y - c.y)).scale);
    });
    this.hemi.intensity = 2.1;
    const savedLights = [this.policeLight.intensity, this.policeLight2.intensity];
    this.policeLight.intensity = 0; this.policeLight2.intensity = 0;
    const washWasVisible = this.policeWash.visible;
    this.policeWash.visible = false;
    const hidden: THREE.Object3D[] = [];
    for (const o of [...this.mirrorHide, this.playerCar, this.playerRing, this.streaks, this.smoke, this.exitGroup, ...this.cones])
      if (o.visible) { o.visible = false; hidden.push(o); }
    const y = innerHeight - (r.y + r.h);
    this.renderer.toneMappingExposure = 1.5; // mirror: night palette, cop pops
    this.renderer.setScissorTest(true);
    this.renderer.setScissor(r.x, y, r.w, r.h);
    this.renderer.setViewport(r.x, y, r.w, r.h);
    this.renderer.render(this.scene, this.mirrorCam);
    this.renderer.setScissorTest(false);
    this.renderer.toneMappingExposure = 1.36;
    this.renderer.setViewport(0, 0, innerWidth, innerHeight);
    for (const o of hidden) o.visible = true;
    for (const c of this.policeCars) c.scale.setScalar(this.camMode === "iso" ? 2.6 : 1);
    this.hemi.intensity = 1.3;
    this.policeLight.intensity = savedLights[0]!; this.policeLight2.intensity = savedLights[1]!;
    this.policeWash.visible = washWasVisible;
  }
  updateOcclusion(g: GameState) {
    // Iso: fade foreground (southeast) buildings between camera and car.
    // Also distance-cull buildings for draw calls (intro shows whole city).
    const p = g.player;
    const ax = p.x + 150, ay = p.y - 150, bx = p.x, by = p.y;
    for (const b of this.buildingMeshes) {
      const nearX = Math.max(b.minX - p.x, 0, p.x - b.maxX);
      const nearY = Math.max(b.minY - p.y, 0, p.y - b.maxY);
      const distP = Math.hypot(nearX, nearY);
      b.mesh.visible = (g.phase === "intro" && !this.homeOcclude) || distP < 158;
      if (!b.mesh.visible) continue;
      let hit = false;
      if (b.height > 9 && (g.phase === "playing" || this.homeOcclude)) {
        const dx = bx - ax, dy = by - ay;
        let t0 = 0, t1 = 1.05;
        const slab = (o: number, d: number, lo: number, hi: number) => {
          if (Math.abs(d) < 1e-9) return o >= lo && o <= hi;
          let ta = (lo - o) / d, tb = (hi - o) / d;
          if (ta > tb) [ta, tb] = [tb, ta];
          t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
          return t0 <= t1;
        };
        hit = slab(ax, dx, b.minX - 72, b.maxX + 72) && slab(ay, dy, b.minY - 72, b.maxY + 72)
          && distP < 155;
        // southeast foreground quadrant fades so the car is never buried
        const bcx = (b.minX + b.maxX) / 2, bcy = (b.minY + b.maxY) / 2;
        if (distP < 150 && bcx > p.x - 46 && bcy < p.y + 46) hit = true;
        // hero under/against a roof footprint: that building always fades
        if (p.x > b.minX - 20 && p.x < b.maxX + 20
          && p.y > b.minY - 20 && p.y < b.maxY + 20) hit = true;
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
  pinScreen(g: GameState) {
    const proj = (x: number, y: number, h: number) => {
      const v = new THREE.Vector3(x, h, -y).project(this.camera);
      return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight };
    };
    const exit = nodeById.get(g.exitId)!;
    return { you: proj(g.player.x, g.player.y, 30), exit: proj(exit.x, exit.y, 60) };
  }
  frameIso(tx: number, ty: number, viewH: number) {
    const aspect = innerWidth / innerHeight;
    const c = this.isoCam;
    c.left = -viewH * aspect / 2; c.right = viewH * aspect / 2;
    c.top = viewH / 2; c.bottom = -viewH / 2;
    c.updateProjectionMatrix();
    const d = 900;
    c.position.set(tx + d, d, -ty + d); // (1,1,1): yaw 45, pitch 35.264
    c.lookAt(tx, 0, -ty);
    if (this.skyMesh) this.skyMesh.position.set(tx, 0, -ty);
  }
  setPixelRatio(r: number) { this.renderer.setPixelRatio(r); this.resize(); }
  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false);
    this.chaseCam.aspect = w / h;
    this.chaseCam.updateProjectionMatrix();
    const aspect = w / h, vh = this.viewH;
    this.isoCam.left = -vh * aspect / 2; this.isoCam.right = vh * aspect / 2;
    this.isoCam.top = vh / 2; this.isoCam.bottom = -vh / 2;
    this.isoCam.updateProjectionMatrix();
  }
}
