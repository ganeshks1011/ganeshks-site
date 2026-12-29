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
  ctx.fillStyle = "#6b5a43";
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, 1100, 11, ["#57493a", "#7d6a50", "#8a7558", "#453a2e", "#9a8464"], 2, 9);
  speckle(ctx, size, 260, 23, ["#3f6b4a", "#557a52", "#2f5638"], 3, 12); // moss/algae
  speckle(ctx, size, 180, 29, ["#a8763e", "#8a5a30", "#c98a6a"], 2, 7); // rust/coral stain
  speckle(ctx, size, 320, 37, ["#e3d3ac", "#c9b183", "#f0e6c8"], 1, 3.5); // barnacles
  speckle(ctx, size, 500, 43, ["#2e2820", "#3a3226"], 1, 2.5); // crevice speckle
  // Cracks.
  const rand = seededRandom(41);
  ctx.strokeStyle = "rgba(24, 34, 28, 0.55)";
  for (let i = 0; i < 18; i++) {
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
  rock: THREE.MeshLambertMaterial;
  rockDark: THREE.MeshLambertMaterial;
  sand: THREE.MeshLambertMaterial;
  wood: THREE.MeshLambertMaterial;
  rust: THREE.MeshLambertMaterial;
  coralOrange: THREE.MeshLambertMaterial;
  coralPurple: THREE.MeshLambertMaterial;
  coralPink: THREE.MeshLambertMaterial;
  seaweed: THREE.MeshLambertMaterial;
  seaweedDark: THREE.MeshLambertMaterial;
  urchin: THREE.MeshLambertMaterial;
  urchinSpine: THREE.MeshLambertMaterial;
  pearl: THREE.MeshStandardMaterial;
  shell: THREE.MeshLambertMaterial;
}

export function makeMaterials(): ReefMaterials {
  const rock = rockTexture();
  return {
    rock: new THREE.MeshLambertMaterial({ map: rock, flatShading: true }),
    rockDark: new THREE.MeshLambertMaterial({ map: rock, color: 0x74969e, flatShading: true }),
    sand: new THREE.MeshLambertMaterial({ map: sandTexture(), color: 0xf2dc9e }),
    wood: new THREE.MeshLambertMaterial({ map: woodTexture() }),
    rust: new THREE.MeshLambertMaterial({ color: 0x7a4a30, flatShading: true }),
    coralOrange: new THREE.MeshLambertMaterial({ color: 0xe86a14, flatShading: true }),
    coralPurple: new THREE.MeshLambertMaterial({ color: 0x8446b8, flatShading: true }),
    coralPink: new THREE.MeshLambertMaterial({ color: 0xf0704f, flatShading: true }),
    seaweed: new THREE.MeshLambertMaterial({
      color: 0x2e8a4a, side: THREE.DoubleSide,
      transparent: true, opacity: 0.85,
    }),
    seaweedDark: new THREE.MeshLambertMaterial({
      color: 0x0f4630, side: THREE.DoubleSide,
      transparent: true, opacity: 0.38,
    }),
    urchin: new THREE.MeshLambertMaterial({ color: 0x2a1245 }),
    urchinSpine: new THREE.MeshLambertMaterial({ color: 0x5a2e85 }),
    pearl: new THREE.MeshStandardMaterial({
      color: 0xfff2dd,
      emissive: 0xffdf9e, emissiveIntensity: 1.15,
    }),
    shell: new THREE.MeshLambertMaterial({ color: 0xffc9a8, side: THREE.DoubleSide }),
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

// Painted far-background panorama: reef silhouettes, kelp, coral
// and fish schools on transparency. Two layers at different
// depths/parallax give natural depth for two draw calls instead
// of hundreds of background meshes. Tileable horizontally:
// shapes wrap by drawing at x and x +/- width.
export function reefBackdropTexture(
  seed: number,
  tone: string,
  alpha: number,
): THREE.CanvasTexture {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  const rand = seededRandom(seed);
  ctx.fillStyle = tone;
  ctx.globalAlpha = alpha;

  const wrap = (draw: (x: number) => void, x: number): void => {
    draw(x - W);
    draw(x);
    draw(x + W);
  };

  // Distant rock spires and reef mounds along the bottom.
  for (let i = 0; i < 18; i++) {
    const x = rand() * W;
    const w = 110 + rand() * 220;
    const h = 50 + rand() * 140;
    wrap((cx) => {
      ctx.beginPath();
      ctx.moveTo(cx - w / 2, H);
      ctx.quadraticCurveTo(cx - w * 0.28, H - h * 0.72, cx - w * 0.06, H - h);
      ctx.quadraticCurveTo(cx + w * 0.16, H - h * 0.8, cx + w / 2, H);
      ctx.closePath();
      ctx.fill();
    }, x);
  }
  // Kelp strands.
  ctx.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const x = rand() * W;
    const h = 60 + rand() * 130;
    const sway = (rand() - 0.5) * 70;
    ctx.lineWidth = 12 + rand() * 14;
    wrap((cx) => {
      ctx.beginPath();
      ctx.moveTo(cx, H);
      ctx.quadraticCurveTo(cx + sway * 0.3, H - h * 0.55, cx + sway, H - h);
      ctx.strokeStyle = tone;
      ctx.stroke();
    }, x);
  }
  // Coral fans: branching strokes.
  for (let i = 0; i < 22; i++) {
    const x = rand() * W;
    const baseY = H - rand() * 60;
    const size = 34 + rand() * 70;
    ctx.lineWidth = 4 + rand() * 4;
    wrap((cx) => {
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(cx, baseY);
        ctx.quadraticCurveTo(
          cx + b * size * 0.22, baseY - size * 0.6,
          cx + b * size * 0.42, baseY - size,
        );
        ctx.strokeStyle = tone;
        ctx.stroke();
      }
    }, x);
  }
  // Coral heads: desaturated color blobs on the mounds.
  const coralTones = ["#7a5a8a", "#a86a4a", "#c9b490", "#5a7a6a"];
  for (let i = 0; i < 30; i++) {
    const x = rand() * W;
    const y = H - 12 - rand() * 64;
    const r = 8 + rand() * 20;
    ctx.fillStyle = coralTones[i % coralTones.length] as string;
    ctx.globalAlpha = alpha * 0.38;
    wrap((cx) => {
      for (let b = 0; b < 6; b++) {
        ctx.beginPath();
        ctx.arc(cx + (rand() - 0.5) * r * 1.6, y + (rand() - 0.5) * r * 0.7,
          r * (0.3 + rand() * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    }, x);
  }
  // Wreck silhouette, once per tile.
  ctx.fillStyle = tone;
  ctx.globalAlpha = alpha * 0.9;
  const wreckX = W * (0.2 + rand() * 0.5);
  wrap((cx) => {
    ctx.beginPath();
    ctx.moveTo(cx - 150, H - 26);
    ctx.lineTo(cx + 130, H - 26);
    ctx.lineTo(cx + 92, H - 78);
    ctx.lineTo(cx - 96, H - 66);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - 12, H - 168, 9, 96);
    ctx.save();
    ctx.translate(cx - 8, H - 150);
    ctx.rotate(0.5);
    ctx.fillRect(0, -4, 86, 7);
    ctx.restore();
  }, wreckX);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
