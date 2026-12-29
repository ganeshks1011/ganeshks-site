import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clamp, lerp } from "../core";
import { skinTexture, seededRandom } from "./textures";

// The player: a procedural 3D pufferfish. Slim and streamlined
// when deflated; round, spiny and flushed when puffed. Hold =
// inhale (mouth opens, bubbles converge), release = exhale
// (pursed lips, bubbles blow out). Body stays inside the
// collision circle; spine tips reach it, never past it.

const SKIN_TINTS = [
  { at: 0, color: new THREE.Color(0xffffff) },
  { at: 0.55, color: new THREE.Color(0xf5e3bc) },
  { at: 0.8, color: new THREE.Color(0xecc9a0) },
  { at: 1, color: new THREE.Color(0xe0b48c) },
];

function tintFor(size: number, out: THREE.Color): void {
  const s = clamp(size, 0, 1);
  for (let i = 0; i < SKIN_TINTS.length - 1; i++) {
    const a = SKIN_TINTS[i] as (typeof SKIN_TINTS)[number];
    const b = SKIN_TINTS[i + 1] as (typeof SKIN_TINTS)[number];
    if (s >= a.at && s <= b.at) {
      out.copy(a.color).lerp(b.color, (s - a.at) / (b.at - a.at));
      return;
    }
  }
  out.copy((SKIN_TINTS[SKIN_TINTS.length - 1] as (typeof SKIN_TINTS)[number]).color);
}

function finGeometry(length: number, height: number): THREE.BufferGeometry {
  // Fan fin in the XY plane, root at origin, tip toward -X.
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(-length * 0.65, height, -length, height * 0.92);
  shape.quadraticCurveTo(-length * 0.78, height * 0.3, -length * 0.72, 0);
  shape.quadraticCurveTo(-length * 0.78, -height * 0.3, -length, -height * 0.92);
  shape.quadraticCurveTo(-length * 0.65, -height, 0, 0);
  return new THREE.ShapeGeometry(shape, 8);
}

export class Puffer3D {
  readonly group = new THREE.Group();
  private readonly body: THREE.Mesh;
  private readonly outline: THREE.Mesh;
  private readonly skin: THREE.MeshStandardMaterial;
  private readonly spines: THREE.InstancedMesh;
  private readonly spineDirs: THREE.Vector3[] = [];
  private readonly tail: THREE.Mesh;
  private readonly pectoral: THREE.Mesh;
  private readonly dorsal: THREE.Mesh;
  private readonly eye: THREE.Group;
  private readonly mouth: THREE.Group;
  private readonly mouthHole: THREE.Mesh;
  private readonly lips: THREE.Mesh;
  private readonly bubbles: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();
  private readonly tint = new THREE.Color();
  private sculpted: THREE.Group | null = null;
  private readonly causticTime = { value: 0 };

  constructor() {
    const skin = skinTexture();
    this.skin = new THREE.MeshStandardMaterial({
      map: skin,
      bumpMap: skin,
      bumpScale: 0.6,
      roughness: 0.38,
      metalness: 0.02,
    });
    this.body = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), this.skin);
    this.body.castShadow = true;
    this.outline = new THREE.Mesh(
      new THREE.SphereGeometry(1.045, 32, 22),
      new THREE.MeshBasicMaterial({
        color: 0x2a1c08, transparent: true, opacity: 0.16, side: THREE.BackSide,
      }),
    );
    this.group.add(this.outline, this.body);

    // Spines: instanced cones over the back and flanks, face clear.
    const spineGeo = new THREE.ConeGeometry(0.045, 1, 6);
    spineGeo.translate(0, 0.5, 0);
    const spineMat = new THREE.MeshStandardMaterial({ color: 0x96754c, roughness: 0.5 });
    const rand = seededRandom(201);
    while (this.spineDirs.length < 330) {
      const dir = new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1);
      if (dir.lengthSq() > 1 || dir.lengthSq() < 0.05) continue;
      dir.normalize();
      if (dir.x > 0.55) continue; // keep the face clear
      this.spineDirs.push(dir);
    }
    this.spines = new THREE.InstancedMesh(spineGeo, spineMat, this.spineDirs.length);
    this.spines.castShadow = true;
    this.group.add(this.spines);

    const finMat = new THREE.MeshStandardMaterial({
      color: 0xc98f4a, roughness: 0.6, side: THREE.DoubleSide,
      transparent: true, opacity: 0.5,
    });
    this.tail = new THREE.Mesh(finGeometry(0.74, 0.6), finMat);
    this.tail.castShadow = true;
    this.group.add(this.tail);
    this.pectoral = new THREE.Mesh(finGeometry(0.66, 0.42), finMat);
    this.group.add(this.pectoral);
    this.dorsal = new THREE.Mesh(finGeometry(0.42, 0.26), finMat);
    this.group.add(this.dorsal);

    // Eye: white, golden iris, pupil, glint. On the camera flank.
    this.eye = new THREE.Group();
    const eyeWhite = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 20, 14),
      new THREE.MeshStandardMaterial({ color: 0xb08d58, roughness: 0.3 }),
    );
    eyeWhite.scale.set(1, 1, 0.35);
    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 20, 14),
      new THREE.MeshStandardMaterial({ color: 0x6a4514, roughness: 0.3 }),
    );
    iris.scale.set(1, 1, 0.35);
    iris.position.set(0.02, 0, 0.055);
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0x0d0906, roughness: 0.2 }),
    );
    pupil.scale.set(1, 1, 0.35);
    pupil.position.set(0.03, 0, 0.1);
    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    );
    glint.position.set(-0.02, 0.07, 0.14);
    this.eye.add(eyeWhite, iris, pupil, glint);
    this.group.add(this.eye);

    // Mouth: lip torus + dark throat disc. Opens on inhale.
    this.mouth = new THREE.Group();
    this.lips = new THREE.Mesh(
      new THREE.TorusGeometry(0.115, 0.04, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0xc9a06a, roughness: 0.55 }),
    );
    this.lips.rotation.y = Math.PI / 2;
    this.mouthHole = new THREE.Mesh(
      new THREE.CircleGeometry(0.11, 20),
      new THREE.MeshBasicMaterial({ color: 0x3a1f1a, side: THREE.DoubleSide }),
    );
    this.mouthHole.rotation.y = Math.PI / 2;
    this.mouthHole.position.x = -0.02;
    this.mouth.add(this.lips, this.mouthHole);
    this.group.add(this.mouth);

    // Breath bubbles, instanced.
    const bubbleGeo = new THREE.SphereGeometry(1, 12, 9);
    const bubbleMat = new THREE.MeshStandardMaterial({
      color: 0xdff6fa, roughness: 0.15, metalness: 0,
      transparent: true, opacity: 0.13,
    });
    this.bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, 14);
    this.group.add(this.bubbles);
    this.loadSculpted();
    // Warm emissive lift so the fish never gets lost in blue.
    this.skin.emissive = new THREE.Color(0x1d2e22);
  }

  // radius: collision radius in px. size 0..1. All local units
  // are multiples of radius, scaled by the group.
  update(
    x: number,
    y: number,
    radius: number,
    size: number,
    pitch: number,
    inhaling: boolean,
    time: number,
  ): void {
    const s = clamp(size, 0, 1);
    this.group.position.set(x, y, 0);
    this.group.scale.setScalar(radius);
    this.group.rotation.z = pitch;

    const eased = 1 - Math.pow(1 - s, 1.4);
    const rx = lerp(1.18, 0.92, eased);
    const ry = lerp(0.86, 0.82, eased);
    const rz = lerp(0.8, 0.84, eased);
    this.body.scale.set(rx, ry, rz);
    if (this.sculpted) {
      // Sculpted porcupinefish (CC0, Mint): inflated asset,
      // slim state is a squash-stretch morph.
      const base = 1.64 / 1.71;
      this.sculpted.scale.set(
        base * lerp(1.45, 1, eased),
        base * lerp(0.78, 1, eased),
        base * lerp(0.82, 1, eased),
      );
      this.sculpted.rotation.y = Math.PI / 2 - 0.3 + Math.sin(time * 2.4) * 0.06;
      this.causticTime.value = time;
    }
    this.outline.scale.set(rx, ry, rz);
    tintFor(s, this.tint);
    this.skin.color.copy(this.tint);

    // Spines stand up as the fish puffs; tips end at the
    // collision edge (local radius 1) in the XY plane.
    const spineLen = lerp(0.09, 0.19, Math.pow(s, 1.25));
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < this.spineDirs.length; i++) {
      const dir = this.spineDirs[i] as THREE.Vector3;
      const base = new THREE.Vector3(dir.x * rx, dir.y * ry, dir.z * rz);
      this.dummy.position.copy(base).multiplyScalar(0.94);
      this.dummy.quaternion.setFromUnitVectors(up, dir);
      this.dummy.scale.set(1, spineLen * (0.75 + ((i * 37) % 10) / 22), 1);
      this.dummy.updateMatrix();
      this.spines.setMatrixAt(i, this.dummy.matrix);
    }
    this.spines.instanceMatrix.needsUpdate = true;

    // Fins: tail wags, pectoral rows, dorsal flutters.
    const wag = Math.sin(time * (inhaling ? 7 : 11)) * 0.34;
    this.tail.position.set(-rx * 0.58, 0, -0.05);
    this.tail.rotation.y = wag;
    this.tail.rotation.z = Math.sin(time * (inhaling ? 13.8 : 7.5)) * 0.3;
    this.tail.scale.set(lerp(0.75, 1, s), lerp(0.8, 0.95, s), 1);
    this.pectoral.position.set(rx * 0.05, -ry * 0.32, rz * 0.82);
    this.pectoral.rotation.set(0.4, -0.5 + Math.sin(time * 16) * 0.5, 2.6);
    this.dorsal.position.set(-rx * 0.45, ry * 0.88, 0);
    this.dorsal.rotation.z = 0.7 + Math.sin(time * 14) * 0.16;

    this.eye.position.set(rx * 0.52, ry * 0.3, rz * 0.8);
    this.eye.scale.setScalar(lerp(0.84, 0.66, s));

    // Mouth: open O inhaling, pursed tube exhaling.
    this.mouth.position.set(rx * 0.98, -ry * 0.1, 0);
    const open = inhaling ? lerp(1.05, 1.3, s) : 0.5;
    this.mouth.scale.set(inhaling ? 0.8 : 1.5, open, open);
    this.mouthHole.visible = inhaling;

    this.updateBreathBubbles(rx, ry, inhaling, time);
  }

  private loadSculpted(): void {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load("assets/puffer.glb", (gltf) => {
      const obj = gltf.scene;
      const box = new THREE.Box3().setFromObject(obj);
      const center = box.getCenter(new THREE.Vector3());
      obj.position.set(-center.x, -center.y, -center.z);
      obj.traverse((node) => {
        const mesh = node as THREE.Mesh;
        // Darken the tail (back of the mesh) toward amber-brown
        // via vertex colors; asset is a single mesh.
        if (mesh.geometry?.attributes.position) {
          const pos = mesh.geometry.attributes.position;
          const colors = new Float32Array(pos.count * 3);
          let zMax = 0;
          for (let i = 0; i < pos.count; i++) {
            zMax = Math.max(zMax, Math.abs(pos.getZ(i)));
          }
          for (let i = 0; i < pos.count; i++) {
            const z = pos.getZ(i) / (zMax || 1);
            const t = Math.min(1, Math.max(0, (-z - 0.4) / 0.5));
            colors[i * 3] = 1 - t * 0.62;
            colors[i * 3 + 1] = 1 - t * 0.72;
            colors[i * 3 + 2] = 1 - t * 0.82;
          }
          mesh.geometry.setAttribute(
            "color",
            new THREE.BufferAttribute(colors, 3),
          );
        }
        const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
        if (mat && "color" in mat) {
          mat.color.multiply(new THREE.Color(0xd9c4a3));
          mat.roughness = Math.min(1, (mat.roughness ?? 0.6) + 0.15);
          mat.emissive = new THREE.Color(0x2a4a52);
          mat.emissiveIntensity = 0.35;
          mat.vertexColors = true;
          mat.transparent = false;
          mat.alphaTest = 0;
          mat.opacity = 1;
          mat.side = THREE.DoubleSide;
          mat.depthWrite = true;
          mat.onBeforeCompile = (shader) => {
            shader.uniforms.uTime = this.causticTime;
            shader.vertexShader = shader.vertexShader
              .replace("#include <common>", "#include <common>\nvarying vec3 vWPos; varying vec3 vWNormal; varying vec3 vLocal;")
              .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vWNormal = normalize(mat3(modelMatrix) * objectNormal); vLocal = position;");
            shader.fragmentShader = shader.fragmentShader
              .replace("#include <common>", "#include <common>\nuniform float uTime; varying vec3 vWPos; varying vec3 vWNormal; varying vec3 vLocal;")
              .replace("#include <color_fragment>", `#include <color_fragment>
                float tailF = smoothstep(0.35, 0.85, -vLocal.z / 32767.0);
                diffuseColor.rgb *= mix(vec3(1.0), vec3(0.42, 0.3, 0.18), tailF);`)
              .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
                float ca = sin(vWPos.x * 0.11 + uTime * 1.7) * sin(vWPos.y * 0.13 - uTime * 1.3);
                ca = pow(max(ca, 0.0), 3.0);
                float rim = pow(1.0 - abs(normalize(vWNormal).z), 2.0);
                totalEmissiveRadiance += vec3(0.45, 0.75, 0.8) * ca * 0.35;
                totalEmissiveRadiance += vec3(0.2, 0.55, 0.65) * rim * 0.28;`);
          };
          mat.needsUpdate = true;
        }
      });
      const wrap = new THREE.Group();
      wrap.add(obj);
      this.sculpted = wrap;
      this.group.add(wrap);
      // Keep amber tail/pectoral fins and the readable eye over
      // the sculpted body: council rounds 13-16, fins and face.
      for (const part of [this.body, this.outline, this.spines,
        this.tail, this.pectoral, this.dorsal, this.mouth]) {
        part.visible = false;
      }
    });
  }

  private updateBreathBubbles(
    rx: number,
    ry: number,
    inhaling: boolean,
    time: number,
  ): void {
    const mouthX = rx * 1.02;
    const mouthY = -ry * 0.08;
    const count = 14;
    for (let i = 0; i < count; i++) {
      const t = (time * (inhaling ? 1.9 : 0.85) + i / count + ((i * 37) % 10) * 0.012) % 1;
      let x: number;
      let y: number;
      let r: number;
      if (inhaling) {
        // Bubbles stream INTO the mouth: wide cone in front,
        // accelerating and shrinking as they are sucked in.
        const suck = Math.pow(1 - t, 2.2);
        x = mouthX + suck * 1.7;
        y = mouthY + Math.sin(i * 2.1) * 0.62 * suck;
        r = 0.13 * (1 - t * 0.8);
      } else {
        x = mouthX + t * 1.25;
        y = mouthY + t * t * 1.2 + Math.sin(t * 7 + i * 1.7) * 0.12;
        r = 0.045 + t * 0.1;
      }
      this.dummy.position.set(x, y, 0.12);
      this.dummy.quaternion.identity();
      this.dummy.scale.setScalar(Math.max(0.012, r));
      this.dummy.updateMatrix();
      this.bubbles.setMatrixAt(i, this.dummy.matrix);
    }
    this.bubbles.instanceMatrix.needsUpdate = true;
  }

  setVisible(visible: boolean): void {
    this.group.visible = visible;
  }

  dispose(): void {
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const material = obj.material as THREE.Material;
        material.dispose();
      }
    });
  }
}
