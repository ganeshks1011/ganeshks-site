import * as THREE from "three";

// Procedural canvas textures: no image assets, everything the
// reef needs is painted at load. Each texture tiles.

export function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d context unavailable for textures");
  return [canvas, ctx];
}

function toTexture(canvas: HTMLCanvasElement, repeat = 1): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function speckle(
  ctx: CanvasRenderingContext2D,
  size: number,
  count: number,
  seed: number,
  colors: string[],
  minR: number,
  maxR: number,
): void {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)] as string;
    ctx.globalAlpha = 0.25 + rand() * 0.55;
    const r = minR + rand() * (maxR - minR);
    ctx.beginPath();
    ctx.ellipse(rand() * size, rand() * size, r, r * (0.5 + rand() * 0.7), rand() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function rockTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = "#6e6a5c";
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, 900, 11, ["#5a564a", "#7d7868", "#8a8474", "#4c4a40", "#97917e"], 2, 9);
  speckle(ctx, size, 150, 23, ["#55704e", "#68855c", "#46603f"], 3, 10); // moss
  speckle(ctx, size, 140, 37, ["#c9b183", "#a68f63"], 1, 3.5); // barnacle grit
  // Cracks.
  const rand = seededRandom(41);
  ctx.strokeStyle = "rgba(24, 34, 28, 0.55)";
  for (let i = 0; i < 26; i++) {
    ctx.lineWidth = 0.8 + rand() * 1.4;
    let x = rand() * size;
    let y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 4; j++) {
      x += (rand() - 0.5) * 44;
      y += rand() * 34;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  return toTexture(canvas, 2);
}

export function sandTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = "#b8a67e";
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, 1600, 53, ["#c9b98f", "#a38f63", "#d6c69c", "#8f7c55"], 0.6, 2.4);
  speckle(ctx, size, 90, 67, ["#7d8a72", "#5d6b5e"], 2, 6);
  return toTexture(canvas, 6);
}

export function causticsTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, size, size);
  const rand = seededRandom(71);
  ctx.strokeStyle = "rgba(190, 245, 240, 0.85)";
  for (let i = 0; i < 130; i++) {
    ctx.lineWidth = 1 + rand() * 2.2;
    const x = rand() * size;
    const y = rand() * size;
    const r = 8 + rand() * 30;
    ctx.beginPath();
    ctx.arc(x, y, r, rand() * 6.28, rand() * 2 + 1.2);
    ctx.stroke();
  }
  const texture = toTexture(canvas, 5);
  texture.colorSpace = THREE.NoColorSpace;
  return texture;
}

export function woodTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = "#5e4a33";
  ctx.fillRect(0, 0, size, size);
  const rand = seededRandom(83);
  for (let plank = 0; plank < 4; plank++) {
    const y = plank * 64;
    ctx.fillStyle = ["#665136", "#57452e", "#6e583a", "#4f3f2a"][plank] as string;
    ctx.fillRect(0, y, size, 62);
    for (let i = 0; i < 30; i++) {
      ctx.strokeStyle = `rgba(30, 20, 12, ${0.15 + rand() * 0.3})`;
      ctx.lineWidth = 0.8 + rand();
      const gy = y + rand() * 60;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(size * 0.3, gy + (rand() - 0.5) * 7, size * 0.7, gy + (rand() - 0.5) * 7, size, gy);
      ctx.stroke();
    }
  }
  speckle(ctx, size, 200, 97, ["#4f7a4e", "#c9b183", "#3c663f"], 1, 5);
  return toTexture(canvas, 1);
}

// Puffer skin: dorsal spots over a pale belly, equirect so it
// wraps the body sphere. Colour tint is applied by material.
export function skinTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d context unavailable for textures");
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, "#d9a441");
  gradient.addColorStop(0.52, "#e0aa3e");
  gradient.addColorStop(0.78, "#f2e3bd");
  gradient.addColorStop(1, "#f6ead0");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  const rand = seededRandom(103);
  for (let i = 0; i < 210; i++) {
    const y = Math.pow(rand(), 1.5) * h * 0.72;
    const r = 3 + rand() * 9;
    ctx.fillStyle = "rgba(84, 58, 26, 0.68)";
    ctx.beginPath();
    ctx.ellipse(rand() * w, y, r, r * 0.8, rand() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  speckle(ctx, w, 500, 109, ["rgba(255,250,230,0.35)", "rgba(90,74,38,0.3)"], 0.6, 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function surfaceTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = "#9fd8dc";
  ctx.fillRect(0, 0, size, size);
  const rand = seededRandom(127);
  for (let i = 0; i < 220; i++) {
    ctx.strokeStyle = `rgba(255,255,255,${0.25 + rand() * 0.6})`;
    ctx.lineWidth = 1 + rand() * 2.4;
    const x = rand() * size;
    const y = rand() * size;
    const len = 12 + rand() * 44;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y + (rand() - 0.5) * 9, x + len, y);
    ctx.stroke();
  }
  speckle(ctx, size, 160, 131, ["#6fb6c4", "#c8ecec"], 3, 12);
  return toTexture(canvas, 4);
}

export interface ReefMaterials {
  rock: THREE.MeshStandardMaterial;
  rockDark: THREE.MeshStandardMaterial;
  sand: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  rust: THREE.MeshStandardMaterial;
  coralOrange: THREE.MeshStandardMaterial;
  coralPurple: THREE.MeshStandardMaterial;
  coralPink: THREE.MeshStandardMaterial;
  seaweed: THREE.MeshStandardMaterial;
  seaweedDark: THREE.MeshStandardMaterial;
  urchin: THREE.MeshStandardMaterial;
  urchinSpine: THREE.MeshStandardMaterial;
  pearl: THREE.MeshPhysicalMaterial;
  shell: THREE.MeshStandardMaterial;
}

export function makeMaterials(): ReefMaterials {
  const rock = rockTexture();
  return {
    rock: new THREE.MeshStandardMaterial({ map: rock, roughness: 0.95, metalness: 0, flatShading: true }),
    rockDark: new THREE.MeshStandardMaterial({ map: rock, color: 0x6d8b94, roughness: 1, flatShading: true }),
    sand: new THREE.MeshStandardMaterial({ map: sandTexture(), color: 0xd8c9a0, roughness: 1 }),
    wood: new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.92 }),
    rust: new THREE.MeshStandardMaterial({ color: 0x7a4a30, roughness: 0.85, metalness: 0.45, flatShading: true }),
    coralOrange: new THREE.MeshStandardMaterial({ color: 0xd97c3f, roughness: 0.8, flatShading: true }),
    coralPurple: new THREE.MeshStandardMaterial({ color: 0x7e5a96, roughness: 0.8, flatShading: true }),
    coralPink: new THREE.MeshStandardMaterial({ color: 0xd98a7e, roughness: 0.85, flatShading: true }),
    seaweed: new THREE.MeshStandardMaterial({
      color: 0x267347, roughness: 0.7, side: THREE.DoubleSide,
      transparent: true, opacity: 0.85,
    }),
    seaweedDark: new THREE.MeshStandardMaterial({
      color: 0x0f4630, roughness: 0.75, side: THREE.DoubleSide,
      transparent: true, opacity: 0.38,
    }),
    urchin: new THREE.MeshStandardMaterial({ color: 0x3a1f52, roughness: 0.6 }),
    urchinSpine: new THREE.MeshStandardMaterial({ color: 0x6b3a8f, roughness: 0.45 }),
    pearl: new THREE.MeshPhysicalMaterial({
      color: 0xfff2dd, roughness: 0.18, metalness: 0.1, emissive: 0xffe9c4, emissiveIntensity: 0.35,
      iridescence: 0.85, iridescenceIOR: 1.3, clearcoat: 0.7,
    }),
    shell: new THREE.MeshStandardMaterial({ color: 0xe0a58e, roughness: 0.6, side: THREE.DoubleSide }),
  };
}

// Irregular rock: displaced icosahedron, flat shaded.
export function rockGeometry(seed: number, detail = 2): THREE.BufferGeometry {
  const geometry = new THREE.IcosahedronGeometry(1, detail);
  const rand = seededRandom(seed);
  const bumps: Array<[number, number, number, number]> = [];
  for (let i = 0; i < 7; i++) {
    bumps.push([rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1, 0.5 + rand() * 0.9]);
  }
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    let scale = 0.88;
    for (const [bx, by, bz, strength] of bumps) {
      const d = v.x * bx + v.y * by + v.z * bz;
      scale += Math.max(0, d) * strength * 0.16;
    }
    pos.setXYZ(i, v.x * scale, v.y * scale, v.z * scale);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// Tapered, jittered column for gate pillars. Height 1, centred.
export function columnGeometry(seed: number): THREE.BufferGeometry {
  const geometry = new THREE.CylinderGeometry(0.68, 1, 1, 11, 8);
  const rand = seededRandom(seed);
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  const ringJitter = new Map<string, number>();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const key = `${Math.round(angle * 10)}:${Math.round(y * 14)}`;
    if (!ringJitter.has(key)) ringJitter.set(key, 0.74 + rand() * 0.48);
    const s = ringJitter.get(key) as number;
    pos.setXYZ(i, x * s, y, z * s);
  }
  geometry.computeVertexNormals();
  return geometry;
}
