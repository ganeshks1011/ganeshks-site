// 3D hero: TRELLIS (MIT) combined Cookie-on-Vespa GLB,
// generated free from the straight-facing Cookie reference
// (plan/ASSETS.md). Single static mesh, no rig: motion is
// whole-body yaw/lean/pitch, scarf/ear/paw identity and tail
// light are procedural overlays. Sprite stays load fallback.
// Iteration fixes vs v33 trial (council 5.7/5.9 vs v32 6.5):
// fresnel rim separation black-on-black, teal Vespa grade,
// tan rear identity, stronger grounding shadows (renderer).
import * as THREE from "three";
import { GLTFLoader } from
  "three/examples/jsm/loaders/GLTFLoader.js";
import trellisUrl from "../assets/hero-trellis.glb";

const TEAL = new THREE.Color(0x12b5a5);
const SCARF = new THREE.Color(0x7a1f2b);
const TAN = new THREE.Color(0xd9a86c);

// Grade the baked texture: lift near-black fur warm so it
// separates from asphalt, saturate teal bodywork so the
// Vespa reads under the bear, warm the tan identity areas.
// Fresnel rim (warm key + cool fill) outlines the silhouette.
// Procedural plush-fur bump: short vertical strands so tan
// paws/feet/inner ears read as fabric, not glossy clay.
function furBump(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, 256, 256);
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647;
    return seed / 2147483647; };
  for (let i = 0; i < 9000; i += 1) {
    const x = rand() * 256, y = rand() * 256;
    const len = 3 + rand() * 7, lean = (rand() - 0.5) * 2;
    const shade = 70 + Math.floor(rand() * 130);
    ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + lean, y + len); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function grade(source: THREE.Material): THREE.MeshStandardMaterial {
  const std = source as THREE.MeshStandardMaterial;
  const mat = new THREE.MeshStandardMaterial({
    map: std.map ?? null,
    roughness: 0.7,
    emissive: 0xffffff,
    emissiveMap: std.map ?? null,
    emissiveIntensity: 0.04,
    metalness: 0.02,
    envMapIntensity: 1.25,
  });
  mat.customProgramCacheKey = () => "hero-trellis-grade-v35";
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>",
        "#include <common>\nvarying vec3 vHeroPos;")
      .replace("#include <begin_vertex>",
        "#include <begin_vertex>\nvHeroPos = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vHeroPos;
        float gTeal; float gFur; float gTan;
        float gSeat; float gTyre;
        float heroHash(vec3 p) {
          return fract(sin(dot(p, vec3(127.1, 311.7, 74.7)))
            * 43758.5453);
        }`)
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        {
          vec3 c = diffuseColor.rgb;
          float lum = dot(c, vec3(0.299, 0.587, 0.114));
          float tealness = smoothstep(0.005, 0.05, c.g - c.r)
            * smoothstep(0.0, 0.1, c.b - c.r * 0.6);
          float lower = 1.0 - smoothstep(-0.2, -0.12, vHeroPos.y);
          float tyre = (1.0 - smoothstep(0.015, 0.05, lum))
            * (1.0 - smoothstep(-0.42, -0.3, vHeroPos.y));
          float paint = max(tealness, lower * (1.0 - tyre));
          vec3 teal = vec3(0.02, 0.5, 0.46)
            * (0.5 + lum * 1.7);
          c = mix(c, teal, paint * 0.8);
          float bodywork = (1.0 - smoothstep(-0.05, 0.01, vHeroPos.y)) * (1.0 - tyre);
          c = mix(c, teal * (0.8 + lum * 0.7), bodywork * 0.92);
          float warm = smoothstep(0.05, 0.22, c.r - c.b)
            * smoothstep(0.18, 0.4, lum);
          c = mix(c, vec3(0.9, 0.65, 0.37)
            * (0.5 + lum * 0.85), warm * 0.6);
          // Seat: dark band between bear and bodywork, with
          // a stitched seam line across it.
          float seat = (1.0 - smoothstep(0.03, 0.12, lum))
            * smoothstep(-0.24, -0.16, vHeroPos.y)
            * (1.0 - smoothstep(-0.04, 0.03, vHeroPos.y))
            * (1.0 - paint);
          float seatStitch = seat
            * (1.0 - smoothstep(0.0, 0.012, abs(vHeroPos.y + 0.13)))
            * step(0.5, fract(vHeroPos.x * 26.0));
          c = mix(c, vec3(0.05, 0.045, 0.05), seat * 0.7);
          c += vec3(0.22, 0.19, 0.15) * seatStitch;
          // Plush fur: strand grain stretched vertically,
          // warm tip variation, never flat glossy clay.
          float fur = (1.0 - paint) * (1.0 - seat)
            * (1.0 - tyre)
            * smoothstep(-0.16, -0.02, vHeroPos.y);
          float strand = heroHash(floor(vec3(
            vHeroPos.x * 150.0, vHeroPos.y * 34.0,
            vHeroPos.z * 150.0)));
          float clump = heroHash(floor(vHeroPos * 42.0));
          c *= 1.0 + (strand - 0.5) * 0.5 * max(fur, warm)
            + (clump - 0.5) * 0.16 * fur;
          c += vec3(0.028, 0.022, 0.026) * fur
            * (0.4 + strand * 0.6);
          // Stitched centre seam down the bear's back.
          float seam = fur
            * (1.0 - smoothstep(0.0, 0.01, abs(vHeroPos.x)))
            * smoothstep(0.0, 0.08, vHeroPos.y)
            * (1.0 - smoothstep(0.3, 0.4, vHeroPos.y))
            * step(0.45, fract(vHeroPos.y * 30.0));
          c += vec3(0.13, 0.1, 0.07) * seam;
          // Tyre tread blocks on the dark lower band.
          float tread = tyre * step(0.5,
            fract((vHeroPos.x + vHeroPos.z) * 90.0));
          c *= 1.0 - tread * 0.06;
          c += vec3(0.02) * tyre * (1.0 - tread);
          gTeal = paint; gFur = fur; gTan = warm;
          gSeat = seat; gTyre = tyre;
          diffuseColor.rgb = c;
        }`)
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        // Paint clearcoat-smooth, fur matte, seat satin,
        // tyre rough: one mesh, four real materials.
        roughnessFactor = mix(roughnessFactor, 0.16, gTeal);
        roughnessFactor = mix(roughnessFactor, 0.94,
          max(gFur, gTan));
        roughnessFactor = mix(roughnessFactor, 0.58, gSeat);
        roughnessFactor = mix(roughnessFactor, 0.96, gTyre);`)
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
        metalnessFactor = mix(metalnessFactor, 0.12, gTeal);
        metalnessFactor = mix(metalnessFactor, 0.0,
          max(gFur, gTan));`)
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        {
          vec3 viewDir = normalize(vViewPosition);
          float ndv = clamp(dot(normal, viewDir), 0.0, 1.0);
          // Fur fuzz halo: soft warm sheen at grazing angle.
          float fuzz = pow(1.0 - ndv, 3.0) * max(gFur, gTan);
          diffuseColor.rgb += fuzz * vec3(0.26, 0.19, 0.12);
          // Paint clearcoat glint: tight cool specular rim.
          float glint = pow(1.0 - ndv, 6.0) * gTeal;
          diffuseColor.rgb += glint * vec3(0.16, 0.24, 0.26);
          float fres = pow(1.0 - ndv, 5.0);
          diffuseColor.rgb += fres
            * vec3(0.1, 0.08, 0.05) * (1.0 - gTeal);
        }`);
  };
  return mat;
}

export interface HeroFrame {
  pos: THREE.Vector3;
  yaw: number;
  lean: number;
  pitch: number;
  fallAngle: number;
  bob: number;
  time: number;
  speed: number;
  celebrate: boolean;
}

export class Hero3D {
  readonly group = new THREE.Group();
  ready = false;
  private body = new THREE.Group();
  private scarfGeo = new THREE.BufferGeometry();
  private tailLight: THREE.Mesh;

  constructor() {
    this.group.visible = false;
    this.group.add(this.body);
    this.tailLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 12, 10),
      new THREE.MeshStandardMaterial({
        color: 0xd40000, emissive: 0xff0000,
        emissiveIntensity: 1.8, roughness: 0.25,
      }));
    this.tailLight.position.set(0, 0.42, 0.68);
    this.tailLight.scale.set(1.5, 0.85, 0.6);
    this.body.add(this.tailLight);
    this.buildIdentityAndScarf();
    new GLTFLoader().load(trellisUrl, (gltf) => {
      const model = gltf.scene;
      // Bbox 0.58 x 1.0 x 1.0 centred: widen + lengthen so
      // the Vespa body clears the bear, teddy stays larger.
      model.scale.set(1.38, 1.32, 1.38);
      model.position.set(0, 0.66, 0.02);
      model.rotation.y = Math.PI;
      model.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          // TRELLIS GLB ships no NORMAL attribute: without
          // computed normals lighting renders near-black.
          node.geometry.computeVertexNormals();
          node.material = grade(node.material as THREE.Material);
          node.castShadow = false;
        }
      });
      this.body.add(model);
      this.ready = true;
      this.group.visible = true;
    });
  }

  // Tan rear identity (ears/paws/feet face away in the baked
  // texture), chrome mirrors, scarf collar + streaming ribbon.
  private buildIdentityAndScarf(): void {
    const bump = furBump();
    const paw = new THREE.MeshStandardMaterial({
      color: TAN, roughness: 0.94, envMapIntensity: 0.7,
      bumpMap: bump, bumpScale: 0.6,
    });
    for (const side of [-1, 1]) {
      const pawMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 12, 10), paw);
      pawMesh.position.set(side * 0.25, 0.76, -0.32);
      pawMesh.scale.set(1, 0.8, 1.25);
      this.body.add(pawMesh);
      const foot = new THREE.Mesh(
        new THREE.SphereGeometry(0.072, 12, 10), paw);
      foot.position.set(side * 0.27, 0.25, -0.04);
      foot.scale.set(1, 0.65, 1.5);
      this.body.add(foot);
    }
    // Tan inner ears + chrome mirrors/handlebar: identity
    // and scooter hardware the baked texture cannot show.
    const chrome = new THREE.MeshStandardMaterial({
      color: 0x9fb4ba, metalness: 1.0, roughness: 0.18,
      envMapIntensity: 2.2,
    });
    for (const side of [-1, 1]) {
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8),
        chrome);
      stem.position.set(side * 0.3, 0.92, -0.34);
      stem.rotation.z = side * 0.5;
      this.body.add(stem);
      const mirror = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 14, 10),
        new THREE.MeshStandardMaterial({ color: 0x2a3438,
          metalness: 0.9, roughness: 0.12,
          envMapIntensity: 2.4 }));
      mirror.position.set(side * 0.33, 0.99, -0.35);
      mirror.scale.set(1, 1.25, 0.35);
      this.body.add(mirror);
    }
    const legMat = new THREE.MeshStandardMaterial({
      color: 0x17181c, roughness: 0.95, bumpMap: bump,
      bumpScale: 0.6,
    });
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.065, 0.34, 10),
        legMat);
      leg.position.set(side * 0.24, 0.42, 0.02);
      leg.rotation.x = 0.5;
      leg.rotation.z = side * 0.25;
      this.body.add(leg);
    }
    // Real wheels: treaded tyre torus + chrome hub, front
    // and rear, so the scooter mechanics read at speed.
    const tyreMat = new THREE.MeshStandardMaterial({
      color: 0x0c0d0f, roughness: 0.96, bumpMap: bump,
      bumpScale: 1.2,
    });
    for (const [z, r] of [[0.54, 0.18], [-0.68, 0.17]] as const) {
      const wheel = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.055, 10, 24), tyreMat);
      wheel.position.set(0, r + 0.02, z);
      wheel.rotation.y = Math.PI / 2;
      this.body.add(wheel);
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.095, 0.1, 16),
        chrome);
      hub.position.set(0, r + 0.02, z);
      hub.rotation.z = Math.PI / 2;
      this.body.add(hub);
    }
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.52, 10),
      chrome);
    bar.position.set(0, 0.8, -0.36);
    bar.rotation.z = Math.PI / 2;
    this.body.add(bar);
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.05, 10, 24),
      new THREE.MeshStandardMaterial({
        color: SCARF, roughness: 0.92,
        bumpMap: bump, bumpScale: 0.4,
        emissive: 0x30060a, emissiveIntensity: 0.2,
      }));
    collar.position.set(0, 1.02, 0.08);
    collar.rotation.x = Math.PI / 2 - 0.25;
    this.body.add(collar);
    const segments = 9;
    const positions = new Float32Array(segments * 2 * 3);
    this.scarfGeo.setAttribute("position",
      new THREE.BufferAttribute(positions, 3));
    const indices: number[] = [];
    for (let i = 0; i < segments - 1; i += 1) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    this.scarfGeo.setIndex(indices);
    const ribbon = new THREE.Mesh(
      this.scarfGeo,
      new THREE.MeshStandardMaterial({
        color: 0x6e1a26, roughness: 0.95,
        bumpMap: bump, bumpScale: 0.4,
        emissive: 0x30060a, emissiveIntensity: 0.2,
        side: THREE.DoubleSide,
      }));
    ribbon.frustumCulled = false;
    this.body.add(ribbon);
  }

  private updateScarf(time: number, speed: number,
    lean: number): void {
    const positions = this.scarfGeo
      .getAttribute("position") as THREE.BufferAttribute;
    const stream = 0.3 + Math.min(1, speed / 3.6) * 0.55;
    for (let i = 0; i < 9; i += 1) {
      const t = i / 8;
      const z = 0.3 + t * 0.66 * stream;
      const y = 1.02 - t * 0.24
        + Math.sin(time * 7 - t * 5.2) * 0.055 * t;
      const x = 0.06 * t + Math.sin(time * 5.3 - t * 4.1) * 0.07 * t
        - lean * 0.35 * t;
      const half = 0.045 * (1 - t * 0.45);
      positions.setXYZ(i * 2, x - half, y, z);
      positions.setXYZ(i * 2 + 1, x + half, y + 0.02, z);
    }
    positions.needsUpdate = true;
    this.scarfGeo.computeVertexNormals();
  }

  update(frame: HeroFrame): void {
    if (!this.ready) return;
    const hop = frame.celebrate
      ? Math.abs(Math.sin(frame.time * 6)) * 0.09 : 0;
    this.group.position.set(
      frame.pos.x, frame.pos.y + frame.bob + hop, frame.pos.z);
    const yawQ = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0), frame.yaw);
    const leanQ = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 0, 1), frame.lean);
    const pitchQ = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(1, 0, 0),
      frame.pitch + frame.fallAngle);
    this.group.quaternion.copy(yawQ)
      .multiply(leanQ).multiply(pitchQ);
    const vib = Math.sin(frame.time * 47) * 0.004
      * Math.min(1, frame.speed / 3);
    this.body.position.y = vib;
    this.body.rotation.z = Math.sin(frame.time * 31) * 0.004;
    (this.tailLight.material as THREE.MeshStandardMaterial)
      .emissiveIntensity = 3 + Math.sin(frame.time * 9) * 0.5;
    this.updateScarf(frame.time, frame.speed, frame.lean);
  }
}
