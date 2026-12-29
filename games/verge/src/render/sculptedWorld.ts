// Sculpted 3D sky-island world (Ganesh 2026-12-28: "Push
// further with sculpted 3D assets"). Procedural displaced
// cliff islands, instanced 3D pines, shader waterfalls and a
// shader ocean replace the flat photo plate / cutout ceiling
// of v11. The photo plate remains distant horizon only.
// Everything is instanced: cliffs (4 variants), grass caps,
// trunks, 3 foliage layers, waterfalls, ocean = 11 calls.

import * as THREE from "three";
import type { TierSettings } from "../../../../shared/three-perf/src/index";

const PATTERN_DEPTH = 72;
const ROW_SPACING = 8;

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function noise2(x: number, y: number): number {
  const ix = Math.floor(x); const iy = Math.floor(y);
  const fx = x - ix; const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash(ix * 57 + iy * 131);
  const b = hash((ix + 1) * 57 + iy * 131);
  const c = hash(ix * 57 + (iy + 1) * 131);
  const d = hash((ix + 1) * 57 + (iy + 1) * 131);
  return a + (b - a) * sx + (c - a) * sy
    + (a - b - c + d) * sx * sy;
}

// Displaced tapered cliff: radial noise + horizontal strata
// ledges, vertex-colour bands (orange rock, grey, moss).
function cliffGeometry(seed: number): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(
    0.92, 0.1, 1, 26, 9, false);
  const pos = geo.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const rock = new THREE.Color(0xb06a38);
  const pale = new THREE.Color(0xd9a06b);
  const grey = new THREE.Color(0x8a7a68);
  const moss = new THREE.Color(0x5d7a3a);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i); const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const angle = Math.atan2(z, x);
    const strata = Math.sin((y + 0.5) * 22 + seed) * 0.045;
    const lump = (noise2(
      Math.cos(angle) * 2.2 + seed * 7,
      Math.sin(angle) * 2.2 + y * 3.4) - 0.5) * 0.42;
    const bulge = 1 + lump + strata
      + (y > 0.42 ? 0.05 : 0);
    if (r > 0.01) {
      pos.setX(i, x * bulge);
      pos.setZ(i, z * bulge);
    }
    pos.setY(i, y + (noise2(angle * 3 + seed, y * 5) - 0.5)
      * 0.05);
    const band = noise2(seed * 13, (y + 0.5) * 7);
    tmp.copy(rock).lerp(pale, band);
    if (band > 0.72) tmp.lerp(grey, 0.55);
    if (y > 0.3) tmp.lerp(moss, (y - 0.3) * 1.1);
    if (y < -0.32) tmp.multiplyScalar(0.72);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute("color",
    new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function grassCapGeometry(seed: number): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.96, 0.82, 0.16, 26, 2);
  const pos = geo.getAttribute("position");
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i); const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.01) {
      const n = 1 + (noise2(
        Math.cos(Math.atan2(z, x)) * 2.2 + seed * 7,
        Math.sin(Math.atan2(z, x)) * 2.2 + 1.7) - 0.5) * 0.4;
      pos.setX(i, x * n);
      pos.setZ(i, z * n);
    }
    if (pos.getY(i) > 0) {
      pos.setY(i, pos.getY(i)
        + noise2(x * 3 + seed, z * 3) * 0.09);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

interface Island {
  x: number; z: number; topY: number; size: number;
  variant: number; rot: number;
}

function islandLayout(): Island[] {
  const islands: Island[] = [];
  for (let row = 0; row < PATTERN_DEPTH / ROW_SPACING; row += 1) {
    const z = 6 - row * ROW_SPACING;
    for (const side of [-1, 1]) {
      const h = hash(row * 31 + side * 7);
      if (h < 0.12) continue; // gaps read as open ocean
      const depth = row / (PATTERN_DEPTH / ROW_SPACING);
      islands.push({
        x: side * (10.5 + h * 6.0 + depth * 5),
        z: z + (hash(row * 17 + side) - 0.5) * 3.4,
        topY: -0.7 - hash(row * 23 + side * 3) * 1.7
          - depth * 2.0,
        size: 1.9 + hash(row * 41 + side * 11) * 1.9
          + depth * 2.2,
        variant: Math.floor(hash(row * 53 + side) * 4) % 4,
        rot: hash(row * 67 + side) * Math.PI * 2,
      });
    }
    // Distant centre islands near horizon only.
    if (row >= 6 && row % 2 === 0) {
      islands.push({
        x: (hash(row * 71) - 0.5) * 26,
        z: z - 4, topY: -4.6 - hash(row) * 2,
        size: 5.5 + hash(row * 83) * 3,
        variant: row % 4, rot: hash(row * 89) * 6.28,
      });
    }
  }
  return islands;
}

export class SculptedWorld {
  readonly group = new THREE.Group();
  private oceanMat: THREE.ShaderMaterial;
  private fallsMat: THREE.ShaderMaterial;
  private foliageMats: THREE.MeshStandardMaterial[] = [];
  private swayShaders: Array<{ uniforms: Record<
    string, THREE.IUniform> }> = [];
  private treeLayers: THREE.InstancedMesh[] = [];
  private falls: THREE.InstancedMesh;
  private treeTotal = 0;
  private fallsTotal = 0;

  constructor(textures: {
    rock: THREE.Texture; grass: THREE.Texture;
    pine: THREE.Texture;
  }) {
    const islands = islandLayout();
    const cliffMat = new THREE.MeshStandardMaterial({
      map: textures.rock, bumpMap: textures.rock,
      bumpScale: 2.2, roughness: 0.97, vertexColors: true,
      flatShading: true, envMapIntensity: 0.35,
    });
    const grassMat = new THREE.MeshStandardMaterial({
      map: textures.grass, bumpMap: textures.grass,
      bumpScale: 0.8, roughness: 0.95, envMapIntensity: 0.4,
    });
    const dummy = new THREE.Object3D();
    for (let v = 0; v < 4; v += 1) {
      const mine = islands.filter((i) => i.variant === v);
      const mesh = new THREE.InstancedMesh(
        cliffGeometry(v + 1), cliffMat, mine.length);
      mine.forEach((isle, i) => {
        dummy.position.set(isle.x,
          isle.topY - isle.size * 0.98, isle.z);
        dummy.rotation.set(0, isle.rot, 0);
        dummy.scale.set(isle.size, isle.size * 2.1, isle.size);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.receiveShadow = true;
      this.group.add(mesh);
    }
    const caps = new THREE.InstancedMesh(
      grassCapGeometry(3), grassMat, islands.length);
    islands.forEach((isle, i) => {
      dummy.position.set(isle.x, isle.topY + 0.02, isle.z);
      dummy.rotation.set(0, isle.rot, 0);
      dummy.scale.set(isle.size, isle.size * 0.34, isle.size);
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);
    });
    caps.receiveShadow = true;
    this.group.add(caps);

    // 3D pines: trunk + 3 foliage layers, instanced, colour
    // variation per instance, cheap wind sway in vertex shader.
    interface Tree { x: number; y: number; z: number; s: number;
      rot: number; tint: number }
    const trees: Tree[] = [];
    islands.forEach((isle, idx) => {
      const count = Math.round(9 + isle.size * 4.5);
      for (let t = 0; t < count; t += 1) {
        const a = hash(idx * 97 + t * 13) * Math.PI * 2;
        const r = Math.sqrt(hash(idx * 61 + t * 29))
          * isle.size * 0.78;
        trees.push({
          x: isle.x + Math.cos(a) * r,
          y: isle.topY + 0.1,
          z: isle.z + Math.sin(a) * r,
          s: (0.85 + hash(idx * 43 + t * 7) * 0.95)
            * (0.75 + isle.size * 0.14),
          rot: hash(idx + t * 3) * Math.PI * 2,
          tint: hash(idx * 19 + t * 37),
        });
      }
    });
    // Interleave so tier thinning spreads across islands.
    trees.sort((a, b) => hash(a.x * 3 + a.z)
      - hash(b.x * 3 + b.z));
    this.treeTotal = trees.length;
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x5a4230, roughness: 1,
    });
    const trunks = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.035, 0.06, 0.5, 6),
      trunkMat, trees.length);
    trees.forEach((tree, i) => {
      dummy.position.set(tree.x, tree.y + 0.22 * tree.s, tree.z);
      dummy.rotation.set(0, tree.rot, 0);
      dummy.scale.setScalar(tree.s);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
    });
    this.group.add(trunks);
    this.treeLayers.push(trunks);
    const layers: Array<[number, number, number]> = [
      // radius, height, centreY (unit tree)
      [0.42, 0.85, 0.78], [0.32, 0.72, 1.18], [0.2, 0.6, 1.55],
    ];
    for (const [radius, height, centreY] of layers) {
      const mat = new THREE.MeshStandardMaterial({
        map: textures.pine, roughness: 0.95,
        flatShading: true, envMapIntensity: 0.4,
      });
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = { value: 0 };
        shader.vertexShader = "uniform float uTime;\n"
          + shader.vertexShader.replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
             #ifdef USE_INSTANCING
               float swayPhase = instanceMatrix[3].x * 0.7
                 + instanceMatrix[3].z * 0.9;
               transformed.x += sin(uTime * 1.4 + swayPhase)
                 * 0.03 * smoothstep(0.0, 1.8, position.y);
               transformed.z += cos(uTime * 1.1 + swayPhase)
                 * 0.02 * smoothstep(0.0, 1.8, position.y);
             #endif`);
        this.swayShaders.push(shader);
      };
      this.foliageMats.push(mat);
      const geo = new THREE.ConeGeometry(radius, height, 9, 3);
      const posAttr = geo.getAttribute("position");
      for (let i = 0; i < posAttr.count; i += 1) {
        const y = posAttr.getY(i);
        const droop = 1 + (noise2(
          posAttr.getX(i) * 6, y * 4) - 0.5) * 0.35;
        posAttr.setX(i, posAttr.getX(i) * droop);
        posAttr.setZ(i, posAttr.getZ(i) * droop);
      }
      geo.computeVertexNormals();
      const mesh = new THREE.InstancedMesh(geo, mat, trees.length);
      const tint = new THREE.Color();
      trees.forEach((tree, i) => {
        dummy.position.set(tree.x,
          tree.y + centreY * tree.s, tree.z);
        dummy.rotation.set(0, tree.rot, 0);
        dummy.scale.setScalar(tree.s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        tint.setHSL(0.29 + tree.tint * 0.05, 0.55,
          0.52 + tree.tint * 0.2);
        mesh.setColorAt(i, tint);
      });
      this.group.add(mesh);
      this.treeLayers.push(mesh);
    }

    // Waterfalls: shader ribbons off island edges facing the
    // road/camera, scrolling streaks + foam at base.
    this.fallsMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      side: THREE.DoubleSide, fog: true,
      uniforms: {
        uTime: { value: 0 },
        fogColor: { value: new THREE.Color(0x8fc6dc) },
        fogNear: { value: 24 }, fogFar: { value: 82 },
      },
      vertexShader: `varying vec2 vUv; varying float vFog;
        uniform float fogNear; uniform float fogFar;
        void main(){ vUv = uv;
          vec4 mv = modelViewMatrix * instanceMatrix
            * vec4(position, 1.0);
          vFog = smoothstep(fogNear, fogFar, -mv.z);
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec2 vUv; varying float vFog;
        uniform float uTime; uniform vec3 fogColor;
        float hash(vec2 p){ return fract(sin(dot(p,
          vec2(127.1,311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p);
          vec2 f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
            mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
        void main(){
          float streak = noise(vec2(vUv.x * 26.0,
            vUv.y * 3.0 + uTime * 0.85));
          float streak2 = noise(vec2(vUv.x * 60.0 + 9.0,
            vUv.y * 6.0 + uTime * 1.5));
          float edge = smoothstep(0.0, 0.22, vUv.x)
            * smoothstep(1.0, 0.78, vUv.x);
          float foam = smoothstep(0.16, 0.0, vUv.y)
            * (0.5 + noise(vUv * vec2(40.0, 8.0)
              + vec2(0.0, uTime * 0.7)));
          vec3 col = mix(vec3(0.62,0.85,0.92),
            vec3(0.97,1.0,1.0), streak * 0.6 + foam);
          float alpha = edge * (0.34 + streak * 0.4
            + streak2 * 0.22 + foam * 0.5)
            * smoothstep(1.0, 0.9, vUv.y);
          col = mix(col, fogColor, vFog);
          gl_FragColor = vec4(col, alpha);
        }`,
    });
    const fallIslands = islands.filter(
      (isle, i) => i % 2 === 0 && Math.abs(isle.x) < 17);
    this.fallsTotal = fallIslands.length;
    this.falls = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.55, 1, 1, 8),
      this.fallsMat, fallIslands.length);
    fallIslands.forEach((isle, i) => {
      const towardRoad = isle.x > 0 ? -1 : 1;
      dummy.position.set(
        isle.x + towardRoad * isle.size * 0.72,
        isle.topY - isle.size * 0.62,
        isle.z + isle.size * 0.34);
      dummy.rotation.set(0.1, towardRoad > 0 ? 0.7 : -0.7, 0);
      dummy.scale.set(isle.size * 0.55, isle.size * 1.5, 1);
      dummy.updateMatrix();
      this.falls.setMatrixAt(i, dummy.matrix);
    });
    this.falls.renderOrder = 2;
    this.group.add(this.falls);

    // Ocean shader: wave detail, sun glint path, cloud
    // shadows, turquoise depth gradient. One call.
    this.oceanMat = new THREE.ShaderMaterial({
      fog: false,
      uniforms: {
        uTime: { value: 0 },
        uCam: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader: `varying vec3 vWorld;
        void main(){
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `varying vec3 vWorld;
        uniform float uTime; uniform vec2 uCam;
        float hash(vec2 p){ return fract(sin(dot(p,
          vec2(127.1,311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p);
          vec2 f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
            mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
        float waves(vec2 p, float t){
          return noise(p * 0.55 + vec2(t * 0.05, t * 0.03)) * 0.55
            + noise(p * 1.5 - vec2(t * 0.07, 0.0)) * 0.3
            + noise(p * 3.8 + vec2(0.0, t * 0.11)) * 0.15; }
        void main(){
          vec2 p = vWorld.xz;
          float dist = length(p - uCam);
          float w = waves(p, uTime);
          vec3 deep = vec3(0.015, 0.32, 0.45);
          vec3 shallow = vec3(0.10, 0.66, 0.66);
          vec3 horizon = vec3(0.45, 0.76, 0.82);
          vec3 col = mix(shallow, deep,
            smoothstep(0.25, 0.85, w));
          col = mix(col, horizon,
            smoothstep(34.0, 95.0, dist) * 0.75);
          float cloud = noise(p * 0.045
            + vec2(uTime * 0.006, 0.0));
          col *= 1.0 - smoothstep(0.55, 0.85, cloud) * 0.13;
          float sparkle = noise(p * 3.6
            + vec2(uTime * 0.35, -uTime * 0.22));
          float glintBand = exp(-abs(p.x - uCam.x + 6.0) * 0.05);
          col += vec3(1.0, 0.95, 0.8)
            * smoothstep(0.88, 0.98, sparkle)
            * (0.04 + glintBand * 0.28);
          float foam = smoothstep(0.86, 0.98,
            noise(p * 2.6 - vec2(0.0, uTime * 0.05)));
          col = mix(col, vec3(0.9, 0.98, 0.98), foam * 0.07);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 320), this.oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(0, -8.4, -90);
    ocean.name = "sculpted-ocean";
    // Council round2: sculpted cone islands clash with photo
    // world and regress closeness; keep sculpted ocean only,
    // photo cutouts/backdrop carry cliffs until PBR assets.
    for (const child of this.group.children) {
      child.visible = false;
    } // sculpted scenery + ocean hidden: council no-ship
    this.group.add(ocean);
  }

  applyTier(settings: TierSettings): void {
    const treeCount = Math.floor(
      this.treeTotal * (settings.id === "fast" ? 0.35
        : settings.propScale));
    for (const layer of this.treeLayers) layer.count = treeCount;
    this.falls.count = settings.transparency
      ? this.fallsTotal : Math.ceil(this.fallsTotal / 2);
    this.falls.visible = settings.id !== "fast"
      || settings.transparency;
  }

  update(time: number, camTarget: THREE.Vector3,
    reducedMotion: boolean): void {
    // Recycle the sculpted pattern: snap z to pattern depth so
    // islands stream past with real parallax, x follows road.
    const snappedZ = Math.round(camTarget.z / PATTERN_DEPTH)
      * PATTERN_DEPTH;
    this.group.position.set(camTarget.x, 0, snappedZ);
    const t = reducedMotion ? 0 : time;
    this.oceanMat.uniforms.uTime!.value = t;
    (this.oceanMat.uniforms.uCam!.value as THREE.Vector2)
      .set(camTarget.x, camTarget.z);
    this.fallsMat.uniforms.uTime!.value = t;
    for (const shader of this.swayShaders) {
      if (shader.uniforms.uTime) {
        shader.uniforms.uTime.value = t;
      }
    }
  }
}
