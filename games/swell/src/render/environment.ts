import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { ReefMaterials } from "./textures";
import {
  causticsTexture,
  foregroundCoralTexture,
  hash,
  reefBackdropTexture,
  rockGeometry,
  seededRandom,
  surfaceTexture,
} from "./textures";

// Infinite reef environment: seeded modular chunks recycled
// behind the camera, layered background / midground /
// foreground, caustics shader on the sand, GLSL god rays,
// kelp sway in the vertex shader, particles and bubbles.

export const kelpUniform = { value: 0 };

export function kelpMaterial(base: THREE.MeshLambertMaterial): THREE.MeshLambertMaterial {
  const material = base.clone();
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = kelpUniform;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
         float swayPhase = float(gl_InstanceID) * 1.37;
         float heightFrac = clamp(position.y / 90.0, 0.0, 1.0);
         transformed.x += sin(uTime * 1.6 + swayPhase + position.y * 0.045)
           * heightFrac * heightFrac * 13.0;
         transformed.z += cos(uTime * 1.25 + swayPhase + position.y * 0.04)
           * heightFrac * heightFrac * 7.0;`,
      );
  };
  return material;
}

function seaweedGeometry(width: number, height: number): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(width, height, 1, 9);
  geometry.translate(0, height / 2, 0);
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const taper = 1 - (y / height) * 0.62;
    pos.setX(i, pos.getX(i) * taper + Math.sin(y * 0.05) * 3);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function coralBranch(
  materials: ReefMaterials,
  rand: () => number,
  scale: number,
): THREE.Group {
  const group = new THREE.Group();
  const mats = [materials.coralOrange, materials.coralPurple, materials.coralPink];
  const material = mats[Math.floor(rand() * mats.length)] as THREE.Material;
  const parts: THREE.BufferGeometry[] = [];
  const branch = (
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    length: number,
    radius: number,
    depth: number,
  ): void => {
    const geo = new THREE.CylinderGeometry(radius * 0.55, radius, length, 6);
    geo.translate(0, length / 2, 0);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0), dir.clone().normalize(),
    );
    geo.applyQuaternion(quat);
    geo.translate(origin.x, origin.y, origin.z);
    parts.push(geo);
    const end = origin.clone().addScaledVector(dir, length);
    if (depth <= 0) {
      const tip = new THREE.SphereGeometry(radius * 0.9, 8, 6);
      tip.translate(end.x, end.y, end.z);
      parts.push(tip);
      return;
    }
    const forks = 2 + Math.floor(rand() * 2);
    for (let i = 0; i < forks; i++) {
      const next = dir.clone();
      next.x += (rand() - 0.5) * 1.15;
      next.z += (rand() - 0.5) * 1.15;
      next.y += rand() * 0.35;
      branch(end, next.normalize(), length * (0.62 + rand() * 0.2), radius * 0.68, depth - 1);
    }
  };
  branch(new THREE.Vector3(), new THREE.Vector3((rand() - 0.5) * 0.4, 1, (rand() - 0.5) * 0.4), 34 * scale, 7 * scale, 3);
  const merged = new THREE.Mesh(mergeGeometries(parts), material);
  group.add(merged);
  return group;
}

function shipwreck(materials: ReefMaterials, rand: () => number): THREE.Group {
  const group = new THREE.Group();
  // Broken hull: angled plank walls.
  for (let i = 0; i < 7; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(150 - i * 9, 13, 7), materials.wood);
    plank.position.set((rand() - 0.5) * 16, 12 + i * 13, (rand() - 0.5) * 10);
    plank.rotation.z = 0.16 + (rand() - 0.5) * 0.08;
    plank.castShadow = true;
    group.add(plank);
  }
  // Ribs and a snapped mast.
  for (let i = 0; i < 5; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(9, 92 - i * 9, 9), materials.wood);
    rib.position.set(-58 + i * 30, 44, 16);
    rib.rotation.z = -0.42 + i * 0.1;
    group.add(rib);
  }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 6.5, 132, 8), materials.wood);
  mast.position.set(24, 96, -6);
  mast.rotation.z = 0.38;
  mast.castShadow = true;
  const yard = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.6, 78, 7), materials.wood);
  yard.position.set(48, 138, -6);
  yard.rotation.z = Math.PI / 2 - 0.3;
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 84, 12, 1, true), materials.rust);
  pipe.position.set(-84, 26, 26);
  pipe.rotation.z = Math.PI / 2.4;
  group.add(mast, yard, pipe);
  return group;
}

const CHUNK_LENGTH = 560;

interface Chunk {
  group: THREE.Group;
  index: number;
}

let coralTex: THREE.Texture | null = null;
function coralPhotoTexture(): THREE.Texture {
  if (!coralTex) {
    coralTex = new THREE.TextureLoader().load("assets/coral-cluster.webp");
    coralTex.colorSpace = THREE.SRGBColorSpace;
    coralTex.anisotropy = 4;
  }
  return coralTex;
}

export class Environment {
  readonly group = new THREE.Group();
  private readonly materials: ReefMaterials;
  private readonly kelp: THREE.MeshLambertMaterial;
  private readonly kelpDark: THREE.MeshLambertMaterial;
  private chunks: Chunk[] = [];
  private readonly floor: THREE.Mesh;
  private readonly backdropFar: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly backdropMid: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly caustics: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly surface: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly surfaceTime = { value: 0 };
  private readonly rays: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
  private readonly particles: THREE.Points;
  private readonly particlePos: Float32Array;
  private readonly bubbles: THREE.InstancedMesh;
  private readonly fish: THREE.Group[] = [];
  private readonly teethTop: THREE.InstancedMesh;
  private readonly teethBottom: THREE.InstancedMesh;
  private readonly bandBottom: THREE.Mesh;
  private readonly ceilingRocks: THREE.InstancedMesh;
  private readonly bandTop: THREE.Mesh;
  private readonly sandBand: THREE.Mesh;
  private readonly sandGlow: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly foreground: THREE.Mesh[] = [];
  private readonly dummy = new THREE.Object3D();
  private height = 700;
  private width = 400;

  constructor(materials: ReefMaterials) {
    this.materials = materials;
    this.kelp = kelpMaterial(materials.seaweed);
    this.kelpDark = kelpMaterial(materials.seaweedDark);

    // Generated photo reef panorama, two parallax layers
    // (realism loop pivot 2026-12-28). Mirrored repeat hides
    // tiling seams; far layer tinted into haze.
    const photoTex = (offsetX = 0.37, repeatX = 0.85): THREE.Texture => {
      const tex = new THREE.TextureLoader().load("assets/reef-backdrop.webp");
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.MirroredRepeatWrapping;
      tex.repeat.set(repeatX, 1);
      tex.offset.x = offsetX;
      tex.anisotropy = 4;
      return tex;
    };
    this.backdropFar = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: photoTex(), color: 0x4a7d92, depthWrite: false, fog: false,
      }),
    );
    this.backdropFar.position.z = -340;
    this.group.add(this.backdropFar);
    this.backdropMid = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: photoTex(0.13, 1.25), color: 0x5d8a99, transparent: true, opacity: 0.18,
        depthWrite: false, fog: false,
      }),
    );
    this.backdropMid.position.z = -230;
    this.group.add(this.backdropMid);

    // Sand floor with a GLSL caustics sheet above it.
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(2600, 900), materials.sand);
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.position.set(0, -4, -190);
    this.floor.receiveShadow = true;
    this.group.add(this.floor);

    const causticsTex = causticsTexture();
    this.caustics = new THREE.Mesh(
      new THREE.PlaneGeometry(2600, 900),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uMap: { value: causticsTex },
          uTime: { value: 0 },
          uScroll: { value: 0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform float uTime;
          uniform float uScroll;
          varying vec2 vUv;
          void main() {
            vec2 uv1 = vUv * vec2(7.0, 2.6) + vec2(uScroll * 0.0016 + uTime * 0.008, uTime * 0.005);
            vec2 uv2 = vUv * vec2(5.2, 2.0) + vec2(-uScroll * 0.0011 - uTime * 0.006, -uTime * 0.004);
            float c = texture2D(uMap, uv1).r * texture2D(uMap, uv2).r;
            float fade = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
            gl_FragColor = vec4(vec3(0.85, 1.05, 1.0) * pow(c, 1.4) * 7.0, pow(c, 1.4) * fade);
          }`,
      }),
    );
    this.caustics.rotation.x = -Math.PI / 2;
    this.caustics.position.set(0, -1, -190);
    this.group.add(this.caustics);

    // Camera-facing pale sand band: the photo's lit bottom third.
    this.sandBand = new THREE.Mesh(
      new THREE.PlaneGeometry(2600, 190),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uMap: { value: materials.sand.map }, uScroll: { value: 0 } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform float uScroll;
          varying vec2 vUv;
          float hash21(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          void main() {
            vec3 sand = texture2D(uMap, vUv * vec2(9.0, 1.4)
              + vec2(uScroll * 0.0016, 0.0)).rgb;
            vec3 pale = mix(sand, vec3(0.94, 0.95, 0.87), 0.6);
            vec2 cuv = vUv * vec2(26.0, 5.0) + vec2(uScroll * 0.004, 0.0);
            float web = pow(abs(sin(cuv.x + sin(cuv.y * 2.1) * 1.6)
              * sin(cuv.y + sin(cuv.x * 0.7) * 1.6)), 6.0);
            pale += vec3(0.8, 0.88, 0.78) * web * (1.0 - vUv.y * 0.4);
            float ripple = sin(vUv.y * 90.0 + sin(vUv.x * 30.0) * 2.0) * 0.055;
            pale += ripple;
            pale *= 0.82 + 0.18 * (1.0 - vUv.y);
            float n = sin(vUv.x * 140.0 + uScroll * 0.02) * 0.5
              + sin(vUv.x * 47.0 - uScroll * 0.008) * 0.5;
            float edge = 0.80 + n * 0.05;
            float alpha = smoothstep(1.0, edge, vUv.y);
            gl_FragColor = vec4(pale, alpha);
          }`,
      }),
    );
    this.sandBand.position.set(0, 62, -120);
    this.sandBand.visible = false; // photo backdrop owns the floor
    this.group.add(this.sandBand);
    this.sandGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(2600, 190),
      this.caustics.material.clone(),
    );
    this.sandGlow.position.set(0, 62, -118);
    this.sandGlow.visible = false;
    this.group.add(this.sandGlow);

    // Painted foreground coral framing the bottom corners.
    for (let i = 0; i < 3; i++) {
      const fg = new THREE.Mesh(
        new THREE.PlaneGeometry(132, 99),
        new THREE.MeshBasicMaterial({
          map: coralPhotoTexture(),
          color: 0x36463f,
          transparent: true, depthWrite: false, fog: false,
        }),
      );
      fg.position.set(i * 520, 24, 150);
      fg.scale.x = i % 2 ? -1 : 1;
      fg.scale.multiplyScalar([1, 0.78, 1.22][i] as number);
      fg.visible = false; // council: clip-art coral, deleted
      this.foreground.push(fg);
      this.group.add(fg);
    }

    // Water surface seen from below.
    this.surface = new THREE.Mesh(
      new THREE.PlaneGeometry(2600, 900),
      new THREE.MeshBasicMaterial({
        map: surfaceTexture(),
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        fog: false,
      }),
    );
    this.surface.rotation.x = Math.PI / 2;
    // Animated caustics sparkle on the surface (no video: decode
    // cost, loop seam, iOS autoplay). Time uniform updated below.
    this.surface.material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.surfaceTime;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vUv2;")
        .replace("#include <uv_vertex>", "#include <uv_vertex>\nvUv2 = uv;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uTime; varying vec2 vUv2;")
        .replace("#include <map_fragment>", `#include <map_fragment>
          vec2 p = vUv2 * vec2(90.0, 30.0);
          float c1 = sin(p.x + uTime * 1.6 + sin(p.y * 1.7 - uTime)) *
                     sin(p.y - uTime * 1.2 + sin(p.x * 0.6 + uTime * 0.8));
          float ca = pow(max(c1, 0.0), 4.0);
          diffuseColor.rgb += vec3(0.75, 0.95, 1.0) * ca * 0.55;`);
    };
    this.group.add(this.surface);

    // God-ray shafts: additive GLSL quads.
    for (let i = 0; i < 8; i++) {
      const ray = new THREE.Mesh(
        new THREE.PlaneGeometry(46 + hash(i + 3) * 70, 900),
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          uniforms: { uTime: { value: 0 }, uSeed: { value: i * 1.73 } },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
          fragmentShader: `
            uniform float uTime;
            uniform float uSeed;
            varying vec2 vUv;
            void main() {
              float edge = smoothstep(0.0, 0.42, vUv.x) * smoothstep(1.0, 0.58, vUv.x);
              float fade = smoothstep(0.0, 0.35, vUv.y) * vUv.y;
              float shimmer = 0.72 + 0.28 * sin(uTime * 0.55 + uSeed + vUv.y * 4.0);
              gl_FragColor = vec4(vec3(0.62, 0.92, 0.9), edge * fade * shimmer * 0.15);
            }`,
        }),
      );
      ray.rotation.z = 0.32;
      ray.position.z = -150 - i * 26;
      this.rays.push(ray);
      this.group.add(ray);
    }

    // Floating particles (marine snow).
    const particleCount = 260;
    this.particlePos = new Float32Array(particleCount * 3);
    const rand = seededRandom(307);
    for (let i = 0; i < particleCount; i++) {
      this.particlePos[i * 3] = rand() * 1600 - 400;
      this.particlePos[i * 3 + 1] = rand() * 900;
      this.particlePos[i * 3 + 2] = -320 + rand() * 430;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(this.particlePos, 3));
    this.particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        color: 0xd8f4f2, size: 2, sizeAttenuation: false,
        transparent: true, opacity: 0.3, depthWrite: false,
      }),
    );
    this.group.add(this.particles);

    // Ambient bubbles.
    this.bubbles = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 10, 8),
      new THREE.MeshLambertMaterial({
        color: 0xdff6fa, transparent: true, opacity: 0.2,
      }),
      56,
    );
    this.group.add(this.bubbles);

    // Distant fish silhouettes.
    const fishMat = new THREE.MeshBasicMaterial({ color: 0x14506b, fog: true, transparent: true, opacity: 0.5 });
    for (let i = 0; i < 0; i++) {
      const fish = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(9, 12, 8), fishMat);
      body.scale.set(1.9, 0.72, 0.4);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(7, 13, 4), fishMat);
      tail.position.x = -20;
      tail.rotation.z = Math.PI / 2;
      tail.scale.z = 0.3;
      fish.add(body, tail);
      fish.position.z = -270 - hash(i + 9) * 90;
      this.fish.push(fish);
      this.group.add(fish);
    }

    // Hazard teeth strips along floor and surface, gameplay plane.
    const toothGeo = new THREE.ConeGeometry(7.5, 30, 7);
    toothGeo.translate(0, 15, 0);
    const toothMat = new THREE.MeshLambertMaterial({ color: 0xd8b490 });
    // Bottom hazard is a stone bed, not spikes: instanced rocks.
    const stoneMat = new THREE.MeshLambertMaterial({
      map: this.materials.rock.map, color: 0x6e6a58, flatShading: true,
    });
    this.teethBottom = new THREE.InstancedMesh(
      rockGeometry(99, 1), stoneMat, 90,
    );
    const ceilingMat = new THREE.MeshLambertMaterial({
      map: this.materials.rock.map, color: 0x9a7a50, flatShading: true,
    });
    this.teethTop = new THREE.InstancedMesh(rockGeometry(55, 1), ceilingMat, 90);
    this.group.add(this.teethBottom, this.teethTop);
    // Dark rock base bands the teeth grow from, both edges.
    const bandMat = this.materials.rockDark;
    this.bandBottom = new THREE.Mesh(new THREE.BoxGeometry(2600, 52, 38), bandMat);
    this.bandBottom.position.set(0, -24, 26);
    this.bandTop = new THREE.Mesh(new THREE.BoxGeometry(2600, 52, 38), bandMat);
    this.bandTop.position.set(0, 0, 26);
    this.bandTop.visible = false; // photo surface owns the top
    this.group.add(this.bandBottom, this.bandTop);
    // Irregular rock ceiling: overlapping boulders, no straight edge.
    this.ceilingRocks = new THREE.InstancedMesh(
      rockGeometry(991, 1),
      new THREE.MeshLambertMaterial({
        map: materials.rock.map, color: 0x9fc4b8, flatShading: true,
      }),
      44,
    );
    this.ceilingRocks.visible = false;
    this.group.add(this.ceilingRocks);
  }

  setViewport(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.surface.position.set(width / 2, height + 26, -190);
    this.bandBottom.position.x = width / 2;
    this.bandTop.position.set(width / 2, height + 24, 26);
    this.floor.position.x = width / 2;
    for (const layer of [this.backdropFar, this.backdropMid]) {
      layer.scale.set(width * 2.4, height * 1.12, 1);
      layer.position.x = width / 2;
      layer.position.y = height / 2;
    }
    this.caustics.position.x = width / 2;
    this.sandBand.position.x = width / 2;
    this.sandGlow.position.x = width / 2;
    const sandH = Math.min(190, height * 0.22);
    this.sandBand.scale.y = sandH / 190;
    this.sandGlow.scale.y = sandH / 190;
    this.sandBand.position.y = sandH / 2 - 8;
    this.sandGlow.position.y = sandH / 2 - 8;
    const fgScale = Math.min(1, height / 760);
    for (const fg of this.foreground) {
      fg.scale.setScalar(fgScale);
      fg.position.y = 62 * fgScale;
    }
    const needed = Math.max(7, Math.ceil(width / CHUNK_LENGTH) + 3);
    while (this.chunks.length < needed) {
      const chunk: Chunk = { group: new THREE.Group(), index: this.chunks.length };
      this.buildChunk(chunk, chunk.index + 40);
      this.chunks.push(chunk);
      this.group.add(chunk.group);
    }
  }

  private buildChunk(chunk: Chunk, index: number): void {
    // Clear previous contents.
    chunk.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) obj.geometry.dispose();
    });
    chunk.group.clear();
    chunk.index = index;
    const rand = seededRandom(1000 + index * 7919);
    const m = this.materials;

    // Background reef formations, low and far.
    for (let i = 0; i < 3; i++) {
      const rock = new THREE.Mesh(rockGeometry(index * 31 + i * 7, 1), m.rockDark);
      const s = 44 + rand() * 62;
      rock.scale.set(s * (rand() > 0.5 ? 1 : -1), s * (0.5 + rand() * 0.55), s * 0.7);
      rock.position.set(rand() * CHUNK_LENGTH, s * 0.1, -320 - rand() * 80);
      rock.rotation.y = rand() * 6.28;
      chunk.group.add(rock);
    }
    // Midground rocks, coral, kelp.
    for (let i = 0; i < 4; i++) {
      const rock = new THREE.Mesh(rockGeometry(index * 41 + i * 11, 1), m.rock);
      const s = 24 + rand() * 40;
      rock.scale.set(s, s * (0.6 + rand() * 0.55), s * 0.8);
      rock.position.set(rand() * CHUNK_LENGTH, s * 0.18, -165 - rand() * 60);
      rock.rotation.y = rand() * 6.28;
      rock.receiveShadow = true;
      chunk.group.add(rock);
    }
    for (let i = 0; i < 3; i++) {
      const coral = coralBranch(m, rand, 0.9 + rand() * 0.9);
      coral.position.set(rand() * CHUNK_LENGTH, 0, -135 - rand() * 65);
      coral.visible = false; // council: clip-art coral fingers
      chunk.group.add(coral);
    }
    const kelpCount = 0; // photo coral carries foreground
    const kelp = new THREE.InstancedMesh(
      seaweedGeometry(22, 115),
      this.kelp,
      kelpCount,
    );
    for (let i = 0; i < kelpCount; i++) {
      this.dummy.position.set(rand() * CHUNK_LENGTH, -4, -120 - rand() * 80);
      this.dummy.rotation.set(0, rand() * 0.9 - 0.45, (rand() - 0.5) * 0.12);
      const s = 0.55 + rand() * 0.8;
      this.dummy.scale.set(s, s * (0.8 + rand() * 0.9), 1);
      this.dummy.updateMatrix();
      kelp.setMatrixAt(i, this.dummy.matrix);
    }
    chunk.group.add(kelp);

    // Cave arch silhouette occasionally.
    if (hash(index * 5 + 29) > 0.78) {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(120, 30, 8, 14, Math.PI),
        m.rockDark,
      );
      arch.position.set(CHUNK_LENGTH * 0.5, 0, -235);
      arch.scale.set(1, 1.25, 0.8);
      chunk.group.add(arch);
    }
    // Foreground kelp framing, sparse and dark.
    if (rand() > 0.4) {
      const fg = new THREE.InstancedMesh(seaweedGeometry(13, 185), this.kelpDark, 0);
      for (let i = 0; i < 3; i++) {
        this.dummy.position.set(rand() * CHUNK_LENGTH, -8, 125 + rand() * 45);
        this.dummy.rotation.set(0, rand() * 0.7 - 0.35, (rand() - 0.5) * 0.1);
        const s = 0.9 + rand() * 0.7;
        this.dummy.scale.set(s, s, 1);
        this.dummy.updateMatrix();
        fg.setMatrixAt(i, this.dummy.matrix);
      }
      chunk.group.add(fg);
    }
  }

  update(distance: number, time: number, dt: number): void {
    kelpUniform.value = time;
    const baseIndex = Math.floor(distance / CHUNK_LENGTH);
    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i] as Chunk;
      const slot = ((baseIndex + i - 1) % this.chunks.length + this.chunks.length) % this.chunks.length;
      const target = this.chunks[slot] as Chunk;
      target.group.position.x = (baseIndex + i - 1) * CHUNK_LENGTH - distance;
    }

    // Floor/surface texture scroll with travel.
    const sand = this.materials.sand.map;
    if (sand) sand.offset.x = distance * 0.00042;
    this.surfaceTime.value = time;
    const surfaceMap = this.surface.material.map;
    if (surfaceMap) {
      surfaceMap.offset.x = distance * 0.0003 + time * 0.006;
      surfaceMap.offset.y = time * 0.004;
    }
    // Backdrop parallax: far layer crawls, mid layer drifts.
    const farMap = this.backdropFar.material.map;
    if (farMap) farMap.offset.x = distance * 0.000012;
    const midMap = this.backdropMid.material.map;
    if (midMap) midMap.offset.x = distance * 0.00003;
    this.caustics.material.uniforms.uTime.value = time;
    this.caustics.material.uniforms.uScroll.value = distance;
    this.sandGlow.material.uniforms.uTime.value = time;
    this.sandGlow.material.uniforms.uScroll.value = distance * 1.6;
    (this.sandBand.material as THREE.ShaderMaterial).uniforms.uScroll.value = distance;
    const fgSpan = this.width + 760;
    for (let i = 0; i < this.foreground.length; i++) {
      const fg = this.foreground[i] as THREE.Mesh;
      const travel = i * 520 - distance * 0.32;
      fg.position.x = ((travel % fgSpan) + fgSpan) % fgSpan - 300;
    }

    for (let i = 0; i < this.rays.length; i++) {
      const ray = this.rays[i] as THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
      ray.material.uniforms.uTime.value = time;
      const span = this.width + 500;
      ray.position.x = ((hash(i + 3) * span - distance * 0.35 - time * 6) % span + span) % span - 250;
      ray.position.y = this.height * 0.62;
      ray.scale.y = this.height / 760;
    }

    // Particles drift and wrap around the viewport.
    const pos = this.particles.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let x = this.particlePos[i * 3] as number;
      let y = this.particlePos[i * 3 + 1] as number;
      x -= dt * (14 + hash(i) * 22);
      y += Math.sin(time * 0.7 + i) * dt * 4;
      if (x < -260) x += this.width + 560;
      if (y > this.height + 30) y = -20;
      if (y < -30) y = this.height + 20;
      this.particlePos[i * 3] = x;
      this.particlePos[i * 3 + 1] = y;
    }
    pos.needsUpdate = true;

    // Ambient bubbles rise.
    for (let i = 0; i < 56; i++) {
      const speed = 26 + hash(i + 31) * 44;
      const y = ((hash(i + 41) * (this.height + 80) + time * speed) % (this.height + 80)) - 40;
      const x = ((hash(i + 53) * (this.width + 300) - distance * 0.55) % (this.width + 300) + this.width + 300) % (this.width + 300) - 150
        + Math.sin(time * 1.7 + i * 2.4) * 6;
      this.dummy.position.set(x, y, -60 - hash(i + 67) * 170);
      this.dummy.rotation.set(0, 0, 0);
      this.dummy.scale.setScalar(1 + hash(i + 71) * 2.8);
      this.dummy.updateMatrix();
      this.bubbles.setMatrixAt(i, this.dummy.matrix);
    }
    this.bubbles.instanceMatrix.needsUpdate = true;

    // Distant fish swim slowly against the scroll.
    for (let i = 0; i < this.fish.length; i++) {
      const fish = this.fish[i] as THREE.Group;
      const span = this.width + 700;
      const dir = i % 3 === 0 ? 1 : -1;
      const travel = time * (16 + hash(i + 5) * 18) * dir - distance * 0.22;
      fish.position.x = ((hash(i + 13) * span + travel) % span + span) % span - 350;
      fish.position.y = this.height * (0.3 + hash(i + 19) * 0.52)
        + Math.sin(time * 1.3 + i * 2) * 9;
      fish.rotation.y = dir > 0 ? 0 : Math.PI;
      fish.rotation.z = Math.sin(time * 2.2 + i * 1.7) * 0.08;
      const s = 0.75 + hash(i + 23) * 0.6;
      fish.scale.setScalar(s);
    }

    // Hazard teeth strips scroll with the world.
    const spacing = 44;
    const offset = -(distance % spacing);
    for (let i = 0; i < 90; i++) {
      const x = offset + i * spacing - 60 + (hash(Math.floor(distance / spacing) + i * 11) - 0.5) * 13;
      if (x > this.width + 80) {
        this.dummy.scale.setScalar(0.0001);
      } else {
        this.dummy.scale.set(0.75 + hash(Math.floor(distance / spacing) + i * 3) * 0.55, 0.55 + hash(Math.floor(distance / spacing) + i * 7) * 1.25, 1);
      }
      const cell = Math.floor(distance / spacing) + i;
      this.dummy.position.set(x, 6, 26);
      this.dummy.rotation.set(0, hash(cell * 13) * Math.PI, (hash(cell * 17) - 0.5) * 0.5);
      if (x <= this.width + 80) {
        this.dummy.scale.set(
          30 + hash(cell * 3) * 26,
          22 + hash(cell * 7) * 20,
          20 + hash(cell * 19) * 14,
        );
      }
      this.dummy.updateMatrix();
      this.teethBottom.setMatrixAt(i, this.dummy.matrix);
      this.dummy.rotation.set(0, 0, 0);
      if (x > this.width + 80) {
        this.dummy.scale.setScalar(0.0001);
      } else {
        this.dummy.scale.set(0.75 + hash(cell * 3) * 0.55, 0.55 + hash(cell * 7) * 1.25, 1);
      }
      this.dummy.position.set(x, this.height + 10, 26);
      this.dummy.rotation.set(0, hash(cell * 23) * Math.PI, (hash(cell * 29) - 0.5) * 0.5);
      if (x <= this.width + 80 && hash(cell * 43) > 0.88) {
        this.dummy.scale.set(
          24 + hash(cell * 31) * 20,
          15 + hash(cell * 37) * 13,
          16 + hash(cell * 41) * 10,
        );
      } else {
        this.dummy.scale.setScalar(0.0001);
      }
      this.dummy.rotation.set(0, 0, Math.PI);
      this.dummy.updateMatrix();
      this.teethTop.setMatrixAt(i, this.dummy.matrix);
    }
    this.teethBottom.instanceMatrix.needsUpdate = true;
    this.teethTop.instanceMatrix.needsUpdate = true;
    const rockSpacing = 74;
    const rockOffset = -(distance % rockSpacing);
    for (let i = 0; i < 44; i++) {
      const cell = Math.floor(distance / rockSpacing) + i;
      const x = rockOffset + i * rockSpacing - 80;
      const s = 30 + hash(cell * 3) * 30;
      this.dummy.position.set(x, this.height + 24 - hash(cell * 7) * 22, 18);
      this.dummy.rotation.set(0, hash(cell * 11) * 6.28, 0);
      this.dummy.scale.set(s * (x > this.width + 90 ? 0.0001 : 1), s * 0.55, s * 0.8);
      this.dummy.updateMatrix();
      this.ceilingRocks.setMatrixAt(i, this.dummy.matrix);
    }
    this.ceilingRocks.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
      }
    });
  }
}
