import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Layout } from "../core";
import type { GameSnapshot } from "../game";
import { gateGeometry, gateWidth, gemPosition } from "../systems";
import { kelpMaterial } from "./environment";
import type { ReefMaterials } from "./textures";
import {
  columnGeometry,
  hash,
  rockGeometry,
  seededRandom,
} from "./textures";

// Pooled gate pillars. Collision stays the seeded rectangle;
// visuals are modular 3D families (rock, coral, urchin,
// shipwreck) chosen by seeded hash and gate number, so early
// gates are simple and later gates mix families. Spike tips
// land on the collision boundary.

type Family = "rock" | "coral" | "urchin" | "wreck";

function familyFor(seed: number, gateNumber: number, top: boolean): Family {
  const roll = hash(seed * 0.001 + gateNumber * 7.3 + (top ? 101 : 7));
  if (gateNumber <= 5) return "rock";
  if (gateNumber <= 15) {
    if (roll > 0.78) return "urchin";
    if (roll > 0.45) return "rock";
    return "rock";
  }
  if (roll > 0.8) return "wreck";
  if (roll > 0.52) return "urchin";
  if (roll > 0.26) return "rock";
  return "rock";
}

interface PillarSlot {
  group: THREE.Group;
  key: string;
}

interface GateSlot {
  top: PillarSlot;
  bottom: PillarSlot;
  pearl: THREE.Group;
  gateNumber: number;
}

const FOODS = ["assets/clam.webp", "assets/shrimp.webp", "assets/crab.webp", "assets/snail.webp"];

export class Obstacles {
  readonly group = new THREE.Group();
  private readonly materials: ReefMaterials;
  private readonly kelp: THREE.MeshLambertMaterial;
  private readonly slots: GateSlot[] = [];
  private readonly dummy = new THREE.Object3D();

  constructor(materials: ReefMaterials) {
    this.materials = materials;
    this.kelp = kelpMaterial(materials.seaweed);
    for (let i = 0; i < 7; i++) {
      const top: PillarSlot = { group: new THREE.Group(), key: "" };
      const bottom: PillarSlot = { group: new THREE.Group(), key: "" };
      const pearl = this.buildPearl();
      this.group.add(top.group, bottom.group, pearl);
      this.slots.push({ top, bottom, pearl, gateNumber: -1 });
    }
  }

  // Pickup is a clam: what puffers crack with their beak teeth
  // (Ganesh, 2026-12-28). Photo sprite, gentle bob and pulse.
  private buildPearl(): THREE.Group {
    const group = new THREE.Group();
    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = haloCanvas.height = 128;
    const hctx = haloCanvas.getContext("2d") as CanvasRenderingContext2D;
    const grad = hctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,205,92,0.34)");
    grad.addColorStop(0.55, "rgba(255,205,92,0.14)");
    grad.addColorStop(1, "rgba(255,205,92,0)");
    hctx.fillStyle = grad;
    hctx.fillRect(0, 0, 128, 128);
    const haloTex = new THREE.CanvasTexture(haloCanvas);
    const halo = new THREE.Mesh(
      new THREE.PlaneGeometry(84, 84),
      new THREE.MeshBasicMaterial({
        map: haloTex, transparent: true, depthWrite: false,
      }),
    );
    halo.renderOrder = 8;
    group.add(halo);
    for (const food of FOODS) {
      const tex = new THREE.TextureLoader().load(food);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const sprite = new THREE.Mesh(
        new THREE.PlaneGeometry(52, 38),
        new THREE.MeshBasicMaterial({
          map: tex, color: 0xb9cdc9, transparent: true, depthWrite: false,
        }),
      );
      sprite.renderOrder = 9;
      sprite.visible = false;
      group.add(sprite);
    }
    (group.children[1] as THREE.Mesh).visible = true;
    return group;
  }

  private urchin(rand: () => number, radius: number): THREE.Group {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 18, 14),
      this.materials.urchin,
    );
    body.castShadow = true;
    group.add(body);
    const spineCount = 130;
    const spineGeo = new THREE.ConeGeometry(radius * 0.045, radius * 2.1, 5);
    spineGeo.translate(0, radius * 1.05, 0);
    const spines = new THREE.InstancedMesh(spineGeo, this.materials.urchinSpine, spineCount);
    const up = new THREE.Vector3(0, 1, 0);
    let placed = 0;
    while (placed < spineCount) {
      const dir = new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1);
      if (dir.lengthSq() > 1 || dir.lengthSq() < 0.05) continue;
      dir.normalize();
      this.dummy.position.copy(dir).multiplyScalar(radius * 0.82);
      this.dummy.quaternion.setFromUnitVectors(up, dir);
      this.dummy.scale.setScalar(0.7 + rand() * 0.3);
      this.dummy.updateMatrix();
      spines.setMatrixAt(placed, this.dummy.matrix);
      placed++;
    }
    spines.castShadow = true;
    group.add(spines);
    return group;
  }

  private coralCluster(rand: () => number, scale: number): THREE.Group {
    const group = new THREE.Group();
    const mats = [this.materials.coralOrange, this.materials.coralPurple, this.materials.coralPink];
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
      geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0), dir.clone().normalize(),
      ));
      geo.translate(origin.x, origin.y, origin.z);
      parts.push(geo);
      const end = origin.clone().addScaledVector(dir, length);
      if (depth <= 0) {
        const tip = new THREE.SphereGeometry(radius * 0.95, 8, 6);
        tip.translate(end.x, end.y, end.z);
        parts.push(tip);
        return;
      }
      for (let i = 0; i < 2 + Math.floor(rand() * 2); i++) {
        const next = dir.clone();
        next.x += (rand() - 0.5) * 1.2;
        next.z += (rand() - 0.5) * 1.2;
        next.y += rand() * 0.3;
        branch(end, next.normalize(), length * 0.66, radius * 0.68, depth - 1);
      }
    };
    branch(new THREE.Vector3(), new THREE.Vector3(0, 1, 0), 30 * scale, 5 * scale, 3);
    const merged = new THREE.Mesh(mergeGeometries(parts), material);
    merged.castShadow = true;
    group.add(merged);
    return group;
  }

  // Build one pillar with its tip at local origin, extending +Y.
  private buildPillar(
    slot: PillarSlot,
    family: Family,
    seed: number,
    height: number,
    width: number,
  ): void {
    slot.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) obj.geometry.dispose();
    });
    slot.group.clear();
    if (height <= 4) return;
    const rand = seededRandom(seed);
    const m = this.materials;
    const group = slot.group;

    // Shape archetype varies per obstacle: columnar, bulbous,
    // jagged, leaning.
    const archetype = Math.abs(seed) % 4;
    const lean = archetype === 3 ? (rand() - 0.5) * 0.16 : 0;
    const core = new THREE.Mesh(columnGeometry(seed), family === "wreck" ? m.rockDark : m.rock);
    core.scale.set(
      width * (archetype === 1 ? 0.52 : 0.62),
      height,
      width * 0.56,
    );
    core.rotation.z = lean;
    core.position.y = height / 2;
    core.castShadow = true;
    core.receiveShadow = true;
    group.add(core);

    // Stacked boulders for an irregular silhouette.
    const rowGap = archetype === 1 ? 96 : archetype === 2 ? 48 : 68;
    const rows = Math.max(2, Math.floor(height / rowGap));
    for (let i = 0; i < rows; i++) {
      const rock = new THREE.Mesh(
        rockGeometry(seed + i * 13, archetype === 2 ? 1 : 2),
        i % 2 ? m.rockDark : m.rock,
      );
      const s = width * (archetype === 1
        ? 0.44 + rand() * 0.22
        : 0.3 + rand() * 0.2);
      rock.scale.set(
        s,
        s * (archetype === 2 ? 1.1 + rand() * 0.7 : 0.62 + rand() * 0.4),
        s * 0.8,
      );
      rock.position.set(
        (rand() - 0.5) * width * 0.62 + lean * (i + 0.5) * (height / rows),
        (i + 0.5) * (height / rows),
        (rand() - 0.5) * width * 0.62,
      );
      rock.rotation.set(rand() * 0.6, rand() * 6.28, rand() * 0.6);
      rock.castShadow = true;
      rock.receiveShadow = true;
      group.add(rock);
    }

    // Side dressing: coral, kelp, barnacle rocks.
    const dressings = Math.max(1, Math.floor(height / 150));
    for (let i = 0; i < dressings; i++) {
      const side = rand() > 0.5 ? 1 : -1;
      const y = 26 + rand() * Math.max(20, height - 60);
      if (rand() > 0.45) {
        // Encrusted barnacle rock only: neon coral on pillars
        // blurred the collision silhouette (council, Dec 28).
        const barnacle = new THREE.Mesh(
          new THREE.IcosahedronGeometry(9 + rand() * 8, 1),
          this.materials.rockDark,
        );
        barnacle.position.set(side * width * 0.38, y, (rand() - 0.5) * width * 0.4);
        barnacle.scale.y = 0.7;
        group.add(barnacle);
      } else {
        const kelpGeo = new THREE.PlaneGeometry(11, 74, 1, 7);
        kelpGeo.translate(0, 37, 0);
        const kelp = new THREE.Mesh(kelpGeo, this.kelp);
        kelp.position.set(side * width * 0.34, y, -width * 0.42);
        kelp.rotation.y = rand() * 0.8 - 0.4;
        group.add(kelp);
      }
    }

    // Break the flat end: overlapping rocks at varied heights.
    for (let i = 0; i < 4; i++) {
      const rock = new THREE.Mesh(rockGeometry(seed + 900 + i * 7, 2), m.rock);
      const s = width * (0.22 + rand() * 0.12);
      rock.scale.set(s, s * 0.8, s * 0.85);
      rock.position.set((i - 1.5) * width * 0.2, 2 + rand() * 14, (rand() - 0.5) * 12);
      rock.rotation.y = rand() * 6.28;
      rock.castShadow = true;
      group.add(rock);
    }
    // Family tip at the collision boundary (local y = 0).
    if (family === "urchin") {
      const urchin = this.urchin(rand, Math.min(19, width * 0.34));
      urchin.position.y = 15;
      group.add(urchin);
      const small = this.urchin(rand, 11);
      small.position.set(width * 0.34, 30, 8);
      group.add(small);
    } else if (family === "coral") {
      for (let i = 0; i < 3; i++) {
        const coral = this.coralCluster(rand, 0.8 + rand() * 0.5);
        coral.position.set((i - 1) * width * 0.3, 2, (rand() - 0.5) * 14);
        coral.rotation.z = Math.PI + (rand() - 0.5) * 0.7;
        group.add(coral);
      }
      this.addTeeth(group, width, rand);
      const urchin = this.urchin(rand, 13);
      urchin.position.set(-width * 0.3, 12, 12);
      group.add(urchin);
    } else if (family === "wreck") {
      for (let i = 0; i < 4; i++) {
        const beam = new THREE.Mesh(
          new THREE.BoxGeometry(width * (0.9 + rand() * 0.5), 11, 9),
          m.wood,
        );
        beam.position.set((rand() - 0.5) * 12, 14 + i * 17, (rand() - 0.5) * 16);
        beam.rotation.z = (rand() - 0.5) * 0.55;
        beam.castShadow = true;
        group.add(beam);
      }
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(10, 10, height * 0.5, 12, 1, true),
        m.rust,
      );
      pipe.position.set(width * 0.3, height * 0.3, 10);
      pipe.rotation.z = 0.12;
      group.add(pipe);
      this.addTeeth(group, width, rand);
    } else {
      this.addTeeth(group, width, rand);
      const urchin = this.urchin(rand, Math.min(19, width * 0.34));
      urchin.position.set(width * 0.08, 13, 16);
      group.add(urchin);
    }
  }

  private addTeeth(group: THREE.Group, width: number, rand: () => number): void {
    // Instanced bone teeth, tips exactly on the boundary.
    const count = 6;
    const geo = new THREE.ConeGeometry(5.2, 17, 7);
    geo.translate(0, -8.5, 0);
    const teeth = new THREE.InstancedMesh(
      geo,
      new THREE.MeshLambertMaterial({ color: 0xe8e0c8 }),
      count,
    );
    for (let i = 0; i < count; i++) {
      this.dummy.position.set(
        -width / 2 + (width / count) * (i + 0.5),
        8.5,
        (rand() - 0.5) * 12,
      );
      this.dummy.rotation.set(Math.PI, 0, (rand() - 0.5) * 0.16);
      this.dummy.scale.setScalar(0.9 + rand() * 0.35);
      this.dummy.updateMatrix();
      teeth.setMatrixAt(i, this.dummy.matrix);
    }
    teeth.castShadow = true;
    group.add(teeth);
  }

  update(layout: Layout, snapshot: GameSnapshot, time: number): void {
    const width = gateWidth(layout);
    const used = new Set<number>();
    for (const gate of snapshot.gates) {
      const slotIndex = ((gate.spec.number % this.slots.length) + this.slots.length) % this.slots.length;
      const slot = this.slots[slotIndex] as GateSlot;
      used.add(slotIndex);
      const geo = gateGeometry(gate, layout);
      const centerX = gate.x + width / 2;
      const bottomHeight = layout.h - geo.gapBottom;
      const topHeight = geo.gapTop;

      const bottomKey = `${gate.spec.number}:b:${Math.round(bottomHeight)}:${Math.round(layout.h)}`;
      if (slot.bottom.key !== bottomKey) {
        slot.bottom.key = bottomKey;
        this.buildPillar(
          slot.bottom,
          familyFor(snapshot.seed, gate.spec.number, false),
          snapshot.seed + gate.spec.number * 101,
          bottomHeight,
          width,
        );
      }
      // Tip at local origin, body extends +Y: flip the bottom
      // pillar so its tip sits on the gap boundary.
      slot.bottom.group.visible = true;
      slot.bottom.group.position.set(centerX, bottomHeight, 0);
      slot.bottom.group.rotation.set(0, 0, Math.PI);

      const topKey = `${gate.spec.number}:t:${Math.round(topHeight)}:${Math.round(layout.h)}`;
      if (slot.top.key !== topKey) {
        slot.top.key = topKey;
        this.buildPillar(
          slot.top,
          familyFor(snapshot.seed, gate.spec.number, true),
          snapshot.seed + gate.spec.number * 211 + 5000,
          topHeight,
          width,
        );
      }
      slot.top.group.visible = true;
      slot.top.group.position.set(centerX, layout.h - topHeight, 0);
      slot.top.group.rotation.set(0, 0, 0);

      if (gate.spec.hasGem && !gate.gemTaken) {
        const gem = gemPosition(gate, layout);
        slot.pearl.visible = true;
        slot.pearl.children.forEach((child, i) => {
          child.visible = i === 0 || i - 1 === gate.spec.number % FOODS.length;
        });
        slot.pearl.position.set(
          gem.x,
          layout.h - gem.y + Math.sin(time * 2.6 + gate.spec.number) * 5,
          6,
        );
        slot.pearl.rotation.z = Math.sin(time * 1.4 + gate.spec.number) * 0.12;
        const pulse = 1 + Math.sin(time * 5 + gate.spec.number) * 0.07;
        slot.pearl.scale.setScalar(pulse * layout.radiusScale);
      } else {
        slot.pearl.visible = false;
      }
      slot.gateNumber = gate.spec.number;
    }
    for (let i = 0; i < this.slots.length; i++) {
      if (used.has(i)) continue;
      const slot = this.slots[i] as GateSlot;
      slot.top.group.visible = false;
      slot.bottom.group.visible = false;
      slot.pearl.visible = false;
    }
  }

  dispose(): void {
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) obj.geometry.dispose();
    });
  }
}
