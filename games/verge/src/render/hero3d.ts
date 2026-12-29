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
const SCARF = new THREE.Color(0x0a7285);
const TAN = new THREE.Color(0xd9a86c);

// Grade the baked texture: lift near-black fur warm so it
// separates from asphalt, saturate teal bodywork so the
// Vespa reads under the bear, warm the tan identity areas.
// Fresnel rim (warm key + cool fill) outlines the silhouette.
function grade(source: THREE.Material): THREE.MeshStandardMaterial {
  const std = source as THREE.MeshStandardMaterial;
  const mat = new THREE.MeshStandardMaterial({
    map: std.map ?? null,
    roughness: 0.55,
    emissive: 0xffffff,
    emissiveMap: std.map ?? null,
    emissiveIntensity: 0.05,
    metalness: 0.04,
    envMapIntensity: 1.35,
  });
  mat.customProgramCacheKey = () => "hero-trellis-grade";
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>",
        "#include <common>\nvarying float vHeroY;")
      .replace("#include <begin_vertex>",
        "#include <begin_vertex>\nvHeroY = position.y;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>",
        "#include <common>\nvarying float vHeroY;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        {
          vec3 c = diffuseColor.rgb;
          float lum = dot(c, vec3(0.299, 0.587, 0.114));
          float tealness = smoothstep(0.005, 0.05, c.g - c.r)
            * smoothstep(0.0, 0.1, c.b - c.r * 0.6);
          vec3 teal = vec3(0.02, 0.66, 0.6)
            * (0.55 + lum * 1.6);
          c = mix(c, teal, tealness * 0.85);
          float warm = smoothstep(0.05, 0.22, c.r - c.b)
            * smoothstep(0.18, 0.4, lum);
          c = mix(c, vec3(0.88, 0.64, 0.37)
            * (0.5 + lum * 0.8), warm * 0.55);
          float lower = 1.0 - smoothstep(-0.08, 0.02, vHeroY);
          float tyre = 1.0 - smoothstep(0.015, 0.05, lum);
          c = mix(c, vec3(0.01, 0.46, 0.43)
            * (0.6 + lum * 1.8), lower * (1.0 - tyre) * 0.72);
          float dark = 1.0 - smoothstep(0.02, 0.2, lum);
          c += vec3(0.02, 0.017, 0.022) * dark
            * (1.0 - tealness);
          diffuseColor.rgb = c;
        }`)
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        {
          vec3 viewDir = normalize(vViewPosition);
          float fres = pow(1.0 - clamp(
            dot(normal, viewDir), 0.0, 1.0), 5.0);
          diffuseColor.rgb += fres
            * vec3(0.24, 0.18, 0.11);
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
        color: 0xff2a1e, emissive: 0xff1a0e,
        emissiveIntensity: 3.4, roughness: 0.3,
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
    const paw = new THREE.MeshStandardMaterial({
      color: TAN, roughness: 0.85, envMapIntensity: 1.1,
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
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.05, 10, 24),
      new THREE.MeshStandardMaterial({
        color: SCARF, roughness: 0.8,
        emissive: TEAL, emissiveIntensity: 0.05,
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
        color: 0x065a6e, roughness: 0.85,
        emissive: TEAL, emissiveIntensity: 0.04,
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
