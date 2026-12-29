// 3D hero: Mint CC0 teddy + scooter (plan/ASSETS.md).
// Ganesh verdict 2026-12-29 "Teddy and Vespa is ok" superseded
// the council keep-sprite call. Static single-mesh GLBs: no
// rig, no separable wheels/arms, so arms-to-grips, scarf and
// tail light are procedural overlays and motion is whole-body
// yaw/lean/pitch transforms. Sprite stays as load fallback.
import * as THREE from "three";
import { GLTFLoader } from
  "three/examples/jsm/loaders/GLTFLoader.js";
import teddyUrl from "../assets/hero-teddy.glb";
import scooterUrl from "../assets/hero-scooter.glb";

const TEAL = new THREE.Color(0x12b5a5);
const SCARF = new THREE.Color(0x0e8f9e);
const TAN = new THREE.Color(0xd9a86c);

// Luminance-split recolor: light texture areas keep their
// identity (tan muzzle/belly/pads, scooter bodywork), dark
// areas go near-black (Cookie fur, tyres/seat). Plain color
// multiply turned the whole bear into a black mass (council).
function recolor(
  source: THREE.Material, mode: "bear" | "scooter",
): THREE.MeshStandardMaterial {
  const std = source as THREE.MeshStandardMaterial;
  const shared = {
    map: std.map ?? null,
    normalMap: std.normalMap ?? null,
    roughness: mode === "scooter" ? 0.15 : 0.85,
    metalness: mode === "scooter" ? 0.08 : 0,
    envMapIntensity: mode === "scooter" ? 1.9 : 1.15,
  };
  // Standard materials both: physical clearcoat/sheen cost
  // headless frame time (e2e tap timeout at dsf3). Vespa
  // gloss reads from low roughness + env intensity.
  const mat = new THREE.MeshStandardMaterial(shared);
  // Program cache key defaults to onBeforeCompile source,
  // identical for both modes, so the first-compiled shader
  // (scooter teal) was reused for the bear. Key by mode.
  mat.customProgramCacheKey = () => `hero-recolor-${mode}`;
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
      {
        float lum = dot(diffuseColor.rgb,
          vec3(0.299, 0.587, 0.114));
        ${mode === "bear"
          ? `vec3 fur = vec3(0.11, 0.105, 0.12)
               * (0.55 + lum * 1.5);
             vec3 tan = vec3(0.85, 0.63, 0.38)
               * (0.45 + lum * 0.85);
             diffuseColor.rgb = mix(fur, tan,
               smoothstep(0.52, 0.78, lum));`
          : `vec3 dark = vec3(0.03, 0.035, 0.04)
               * (0.5 + lum * 2.0);
             vec3 teal = vec3(0.01, 0.5, 0.48)
               * (0.3 + lum * 1.05);
             diffuseColor.rgb = mix(dark, teal,
               smoothstep(0.16, 0.42, lum));`}
      }`);
  };
  return mat;
}

function limb(
  from: THREE.Vector3, to: THREE.Vector3, radius: number,
  material: THREE.Material,
): THREE.Mesh {
  const dir = to.clone().sub(from);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.15,
      dir.length(), 10),
    material);
  mesh.position.copy(from).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = false;
  return mesh;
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
  private loaded = 0;

  constructor() {
    this.group.visible = false;
    this.group.add(this.body);
    // No extra rim light: a third directional costs every
    // material in the scene. Fur separation comes from the
    // luminance recolor + env intensity below.
    this.tailLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.038, 12, 10),
      new THREE.MeshStandardMaterial({
        color: 0xff2a1e, emissive: 0xff1a0e,
        emissiveIntensity: 3.2, roughness: 0.3,
      }));
    this.tailLight.position.set(0, 0.5, 0.6);
    this.tailLight.scale.set(1.4, 0.8, 0.6);
    this.body.add(this.tailLight);
    this.buildArmsAndScarf();
    const loader = new GLTFLoader();
    loader.load(scooterUrl, (gltf) => {
      const model = gltf.scene;
      model.scale.setScalar(0.7);
      model.position.set(0, 0.53, -0.02);
      model.rotation.y = Math.PI;
      model.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          node.material = recolor(
            node.material as THREE.Material, "scooter");
          node.castShadow = false;
        }
      });
      this.body.add(model);
      this.onLoaded();
    });
    loader.load(teddyUrl, (gltf) => {
      const model = gltf.scene;
      model.scale.set(0.46, 0.52, 0.52);
      model.position.set(0, 0.86, 0.22);
      model.rotation.y = Math.PI;
      model.rotation.x = -0.1;
      model.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          node.material = recolor(
            node.material as THREE.Material, "bear");
          node.castShadow = false;
        }
      });
      this.body.add(model);
      this.onLoaded();
    });
  }

  private onLoaded(): void {
    this.loaded += 1;
    if (this.loaded >= 2) {
      this.ready = true;
      this.group.visible = true;
    }
  }

  // Procedural arms shoulder->grip with tan paws on the bars,
  // scarf collar + streaming ribbon (static GLB has no rig).
  private buildArmsAndScarf(): void {
    const fur = new THREE.MeshStandardMaterial({
      color: 0x14141a, roughness: 0.92,
      envMapIntensity: 0.9,
    });
    const paw = new THREE.MeshStandardMaterial({
      color: TAN, roughness: 0.85,
    });
    for (const side of [-1, 1]) {
      const shoulder = new THREE.Vector3(side * 0.19, 0.98, 0.04);
      const grip = new THREE.Vector3(side * 0.23, 0.76, -0.27);
      this.body.add(limb(shoulder, grip, 0.05, fur));
      const pawMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.072, 12, 10), paw);
      pawMesh.position.copy(grip);
      pawMesh.scale.set(1, 0.8, 1.25);
      pawMesh.castShadow = false;
      this.body.add(pawMesh);
      // Grip bar stub under each paw.
      const bar = limb(
        new THREE.Vector3(side * 0.08, 0.78, -0.29),
        new THREE.Vector3(side * 0.26, 0.76, -0.27),
        0.018,
        new THREE.MeshStandardMaterial({
          color: 0xd8dee6, roughness: 0.25, metalness: 0.9,
        }));
      this.body.add(bar);
      const stalk = limb(
        grip.clone(),
        new THREE.Vector3(side * 0.29, 0.94, -0.29),
        0.012,
        new THREE.MeshStandardMaterial({
          color: 0x2a2f36, roughness: 0.4, metalness: 0.7,
        }));
      this.body.add(stalk);
      const mirror = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 12, 10),
        new THREE.MeshStandardMaterial({
          color: 0xcfe4ee, roughness: 0.12, metalness: 0.9,
          envMapIntensity: 1.6,
        }));
      mirror.position.set(side * 0.3, 0.97, -0.29);
      mirror.scale.set(1, 1.25, 0.35);
      this.body.add(mirror);
      // Leg hip -> floorboard, tan foot: seat contact reads
      // as a plush sitting ON the scooter, not floating.
      const hip = new THREE.Vector3(side * 0.22, 0.76, 0.12);
      const footAt = new THREE.Vector3(side * 0.27, 0.34, -0.2);
      this.body.add(limb(hip, footAt, 0.082, fur));
      const foot = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 12, 10), paw);
      foot.position.copy(footAt);
      foot.scale.set(1, 0.65, 1.5);
      foot.castShadow = false;
      this.body.add(foot);
      // Tan ear patch visible from behind (Cookie inner-ear
      // tan faces forward, rear identity was all black).
      const ear = new THREE.Mesh(
        new THREE.SphereGeometry(0.058, 12, 10), paw);
      ear.position.set(side * 0.21, 1.29, 0.32);
      ear.scale.set(1, 1.1, 0.45);
      ear.castShadow = false;
      this.body.add(ear);
    }
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.175, 0.058, 10, 24),
      new THREE.MeshStandardMaterial({
        color: SCARF, roughness: 0.8,
        emissive: TEAL, emissiveIntensity: 0.12,
      }));
    collar.position.set(0, 1.1, 0.2);
    collar.rotation.x = Math.PI / 2 - 0.25;
    collar.castShadow = false;
    this.body.add(collar);
    // Streaming ribbon: 9 segments trailing behind (+z local).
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
        color: 0x075e75, roughness: 0.85,
        emissive: TEAL, emissiveIntensity: 0.06,
        side: THREE.DoubleSide,
      }));
    ribbon.castShadow = false;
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
      const z = 0.28 + t * 0.62 * stream;
      const y = 1.1 - t * 0.24
        + Math.sin(time * 7 - t * 5.2) * 0.055 * t;
      const x = 0.06 * t + Math.sin(time * 5.3 - t * 4.1) * 0.07 * t
        - lean * 0.35 * t;
      const half = 0.062 * (1 - t * 0.35);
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
    // Engine vibration + suspension squash on the body only,
    // contact patch (group origin) stays true.
    const vib = Math.sin(frame.time * 47) * 0.004
      * Math.min(1, frame.speed / 3);
    this.body.position.y = vib;
    this.body.rotation.z = Math.sin(frame.time * 31) * 0.004;
    (this.tailLight.material as THREE.MeshStandardMaterial)
      .emissiveIntensity = 2.8 + Math.sin(frame.time * 9) * 0.5;
    this.updateScarf(frame.time, frame.speed, frame.lean);
  }
}
