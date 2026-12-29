import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  Matrix4,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  Quaternion,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type InstancedMesh,
  type WebGLRenderer,
} from "three";
import {
  ParticlePool,
  createInstancedProps,
  setVisibleFraction,
  type PropTransform,
  type TierSettings,
} from "../../../shared/three-perf/src/index";
import { COLORS, SCENE } from "./config";

// Sky-island zigzag road, load profile matched to VERGE: instanced
// islands/trees/clouds/gems, transparent cloud + waterfall layers,
// shadow-casting hero, env-map reflections on ocean and gems.
// Everything repeatable is ONE InstancedMesh, so draw calls stay
// flat while the stress slider multiplies prop counts.

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

interface DensityGroup {
  mesh: InstancedMesh;
  allocated: number;
  baseFraction: number; // visible fraction at stress 1, propScale 1
}

export class PerfScene {
  readonly scene = new Scene();
  readonly camera: PerspectiveCamera;
  readonly sun: DirectionalLight;
  readonly particles = new ParticlePool({ capacity: 500 });
  private readonly densityGroups: DensityGroup[] = [];
  private readonly envMaterials: MeshStandardMaterial[] = [];
  private readonly transparentGroup: Mesh[] = [];
  private readonly clouds: InstancedMesh;
  private readonly gems: InstancedMesh;
  private readonly gemBases: Vector3[] = [];
  private readonly orb: Mesh;
  private readonly roadPoints: Vector3[] = [];
  private stress: number = SCENE.baseStress;
  private propScale = 0.75;
  private distance = 0;
  private elapsed = 0;
  readonly reducedMotion: boolean;

  constructor(renderer: WebGLRenderer, reducedMotion: boolean) {
    this.reducedMotion = reducedMotion;
    this.camera = new PerspectiveCamera(55, 1, 0.1, 400);
    this.scene.fog = new Fog(COLORS.skyHorizon, 60, 220);
    this.buildEnvironment(renderer);
    this.buildSkyDome();
    this.buildOcean();
    this.buildRoad();
    const islandTops = this.buildIslands();
    this.buildTrees(islandTops);
    this.clouds = this.buildClouds();
    this.buildWaterfalls(islandTops);
    this.gems = this.buildGems();
    this.orb = this.buildOrb();
    this.scene.add(this.particles.points);

    const hemi = new HemisphereLight(0xbfe3ff, 0x3d6b4f, 0.9);
    this.scene.add(hemi);
    this.sun = new DirectionalLight(0xfff2d8, 2.4);
    this.sun.castShadow = true;
    this.sun.shadow.camera.left = -18;
    this.sun.shadow.camera.right = 18;
    this.sun.shadow.camera.top = 18;
    this.sun.shadow.camera.bottom = -18;
    this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.0004;
    this.scene.add(this.sun, this.sun.target);
  }

  /** Tier toggles the kit cannot know about: scene-owned layers. */
  applyTier(settings: TierSettings): void {
    this.propScale = settings.propScale;
    for (const mesh of this.transparentGroup) {
      mesh.visible = settings.transparency;
    }
    this.clouds.visible = settings.transparency;
    for (const material of this.envMaterials) {
      material.envMapIntensity = settings.envIntensity;
    }
    this.particles.setAliveFraction(
      this.reducedMotion ? 0 : settings.particleScale,
    );
    this.applyDensity();
  }

  setStress(stress: number): void {
    this.stress = Math.min(SCENE.maxStress, Math.max(0.25, stress));
    this.applyDensity();
  }

  get stressValue(): number {
    return this.stress;
  }

  update(dtSeconds: number): void {
    this.elapsed += dtSeconds;
    const speed = this.reducedMotion ? SCENE.orbSpeed * 0.4 : SCENE.orbSpeed;
    this.distance = (this.distance + speed * dtSeconds) % this.roadLength();
    const pos = this.pointAt(this.distance);
    const ahead = this.pointAt(this.distance + 6);
    this.orb.position.set(pos.x, pos.y + 0.55, pos.z);
    this.orb.rotation.y += dtSeconds * 2;

    const camTarget = new Vector3(
      pos.x * 0.82,
      pos.y + 11,
      pos.z + 15,
    );
    this.camera.position.lerp(camTarget, 1 - Math.exp(-dtSeconds * 2.2));
    this.camera.lookAt(ahead.x * 0.9, ahead.y + 0.4, ahead.z - 4);

    this.sun.position.set(pos.x + 14, pos.y + 24, pos.z + 8);
    this.sun.target.position.copy(pos);

    if (!this.reducedMotion) {
      this.clouds.position.x = Math.sin(this.elapsed * 0.05) * 3;
      this.animateGems();
      this.spawnPollen(pos);
      this.particles.update(dtSeconds);
    }
  }

  private applyDensity(): void {
    for (const group of this.densityGroups) {
      const fraction =
        group.baseFraction * this.stress * (this.propScale / 0.75);
      setVisibleFraction(group.mesh, fraction, group.allocated);
    }
  }

  private roadLength(): number {
    return SCENE.roadSegments * SCENE.segmentLength;
  }

  private pointAt(distance: number): Vector3 {
    const count = this.roadPoints.length;
    const wrapped =
      ((distance % this.roadLength()) + this.roadLength()) %
      this.roadLength();
    const segment = Math.floor(wrapped / SCENE.segmentLength);
    const t = (wrapped % SCENE.segmentLength) / SCENE.segmentLength;
    const a = this.roadPoints[segment % count];
    const b = this.roadPoints[(segment + 1) % count];
    return a.clone().lerp(b, t);
  }

  private registerDensity(
    mesh: InstancedMesh,
    allocated: number,
    baseFraction: number,
  ): void {
    this.densityGroups.push({ mesh, allocated, baseFraction });
    this.scene.add(mesh);
  }

  private standard(
    color: number,
    roughness: number,
    env = false,
  ): MeshStandardMaterial {
    const material = new MeshStandardMaterial({ color, roughness });
    if (env) this.envMaterials.push(material);
    return material;
  }

  private buildEnvironment(renderer: WebGLRenderer): void {
    // Cheap PMREM from a tiny gradient room: real reflections on
    // ocean/gems/scooter paint for near-zero per-frame cost.
    const envScene = new Scene();
    envScene.background = new Color(COLORS.skyTop);
    const sunBall = new Mesh(
      new SphereGeometry(4, 8, 8),
      new MeshBasicMaterial({ color: 0xfff6dd }),
    );
    sunBall.position.set(10, 14, 6);
    const sea = new Mesh(
      new PlaneGeometry(60, 60),
      new MeshBasicMaterial({ color: COLORS.ocean }),
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -8;
    envScene.add(sunBall, sea);
    const pmrem = new PMREMGenerator(renderer);
    this.scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
  }

  private buildSkyDome(): void {
    const dome = new Mesh(
      new SphereGeometry(300, 16, 12),
      new ShaderMaterial({
        side: 1, // BackSide
        depthWrite: false,
        uniforms: {
          top: { value: new Color(COLORS.skyTop) },
          horizon: { value: new Color(COLORS.skyHorizon) },
        },
        vertexShader:
          "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader:
          "uniform vec3 top; uniform vec3 horizon; varying vec3 vP;" +
          "void main(){ float h = clamp(normalize(vP).y * 1.6 + 0.25, 0.0, 1.0);" +
          "gl_FragColor = vec4(mix(horizon, top, h), 1.0); }",
      }),
    );
    this.scene.add(dome);
  }

  private buildOcean(): void {
    const ocean = new Mesh(
      new PlaneGeometry(500, 500),
      this.standard(COLORS.ocean, 0.22, true),
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -16;
    this.scene.add(ocean);
  }

  private buildRoad(): void {
    const rand = seededRandom(SCENE.seed);
    let x = 0;
    let z = 0;
    let heading: 1 | -1 = 1;
    const slabs: PropTransform[] = [];
    const curbs: PropTransform[] = [];
    const dashes: PropTransform[] = [];
    for (let i = 0; i < SCENE.roadSegments; i += 1) {
      const y = Math.sin(i * 0.35) * 0.45;
      this.roadPoints.push(new Vector3(x, y, z));
      const nextX = x + heading * SCENE.segmentLength * 0.72;
      const nextZ = z - SCENE.segmentLength * 0.72;
      const midX = (x + nextX) / 2;
      const midZ = (z + nextZ) / 2;
      const angle = Math.atan2(nextX - x, nextZ - z);
      const length = Math.hypot(nextX - x, nextZ - z) + 0.6;
      slabs.push({ position: [midX, y - 0.35, midZ], rotationY: angle });
      for (const side of [-1, 1]) {
        const offset = (SCENE.roadWidth / 2 + 0.14) * side;
        curbs.push({
          position: [
            midX + Math.cos(angle) * offset,
            y - 0.08,
            midZ - Math.sin(angle) * offset,
          ],
          rotationY: angle,
        });
      }
      dashes.push({ position: [midX, y + 0.02, midZ], rotationY: angle });
      x = nextX;
      z = nextZ;
      if (rand() > 0.45) heading = heading === 1 ? -1 : 1;
      if (Math.abs(x) > 16) heading = x > 0 ? -1 : 1;
    }
    // Loop back toward the start so the orb never runs out of road.
    this.roadPoints.push(new Vector3(0, 0, 6));

    const slabMesh = createInstancedProps(
      new BoxGeometry(SCENE.roadWidth, 0.7, SCENE.segmentLength + 0.7),
      this.standard(COLORS.asphalt, 0.55, true),
      slabs,
    );
    slabMesh.receiveShadow = true;
    const curbMesh = createInstancedProps(
      new BoxGeometry(0.28, 0.34, SCENE.segmentLength + 0.7),
      this.standard(COLORS.curb, 0.4, true),
      curbs,
    );
    curbMesh.receiveShadow = true;
    const dashMesh = createInstancedProps(
      new BoxGeometry(0.14, 0.04, 1.1),
      this.standard(COLORS.dash, 0.6),
      dashes,
    );
    this.scene.add(slabMesh, curbMesh, dashMesh);
  }

  private buildIslands(): Vector3[] {
    const rand = seededRandom(SCENE.seed + 1);
    const cliffs: PropTransform[] = [];
    const tops: PropTransform[] = [];
    const topPoints: Vector3[] = [];
    for (let i = 0; i < SCENE.maxIslands; i += 1) {
      const side = rand() > 0.5 ? 1 : -1;
      const x = side * (7 + rand() * 42);
      const z = 14 - rand() * 150;
      const y = -3 + rand() * 5;
      const scale = 0.8 + rand() * 2.4;
      cliffs.push({
        position: [x, y - 2.6 * scale, z],
        rotationY: rand() * Math.PI,
        scale,
      });
      tops.push({ position: [x, y, z], scale });
      topPoints.push(new Vector3(x, y + 0.3, z));
    }
    const cliffMesh = createInstancedProps(
      new ConeGeometry(2.4, 5.4, 7),
      this.standard(COLORS.cliff, 0.95),
      cliffs,
    );
    cliffMesh.rotation.x = 0; // cone points up; flip via geometry below
    cliffMesh.geometry.rotateX(Math.PI);
    const topMesh = createInstancedProps(
      new CylinderGeometry(2.5, 2.1, 0.6, 9),
      this.standard(COLORS.grass, 0.9),
      tops,
    );
    topMesh.receiveShadow = true;
    this.registerDensity(cliffMesh, SCENE.maxIslands, 0.34);
    this.registerDensity(topMesh, SCENE.maxIslands, 0.34);
    return topPoints;
  }

  private buildTrees(islandTops: Vector3[]): void {
    const rand = seededRandom(SCENE.seed + 2);
    const trunks: PropTransform[] = [];
    const canopies: PropTransform[] = [];
    for (let i = 0; i < SCENE.maxTrees; i += 1) {
      // Ordered by island so the visible fraction of trees always
      // sits on the visible fraction of islands.
      const island =
        islandTops[Math.floor((i / SCENE.maxTrees) * islandTops.length)];
      const angle = rand() * Math.PI * 2;
      const radius = rand() * 1.7;
      const x = island.x + Math.cos(angle) * radius;
      const z = island.z + Math.sin(angle) * radius;
      const scale = 0.7 + rand() * 0.9;
      trunks.push({ position: [x, island.y + 0.35 * scale, z], scale });
      canopies.push({
        position: [x, island.y + (0.7 + 0.9) * scale, z],
        rotationY: rand() * Math.PI,
        scale,
      });
    }
    const trunkMesh = createInstancedProps(
      new CylinderGeometry(0.09, 0.13, 0.7, 5),
      this.standard(COLORS.trunk, 0.95),
      trunks,
    );
    const canopyMesh = createInstancedProps(
      new ConeGeometry(0.55, 1.8, 7),
      this.standard(COLORS.canopy, 0.9),
      canopies,
    );
    canopyMesh.castShadow = true;
    this.registerDensity(trunkMesh, SCENE.maxTrees, 0.34);
    this.registerDensity(canopyMesh, SCENE.maxTrees, 0.34);
  }

  private buildClouds(): InstancedMesh {
    const rand = seededRandom(SCENE.seed + 3);
    const puffs: PropTransform[] = [];
    for (let i = 0; i < SCENE.maxClouds; i += 1) {
      puffs.push({
        position: [
          (rand() - 0.5) * 110,
          -6 + rand() * 16,
          16 - rand() * 160,
        ],
        scale: 1.2 + rand() * 2.4,
      });
    }
    const material = new MeshStandardMaterial({
      color: COLORS.cloud,
      roughness: 1,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    const mesh = createInstancedProps(
      new SphereGeometry(1, 10, 8),
      material,
      puffs,
    );
    mesh.scale.y = 0.45;
    this.registerDensity(mesh, SCENE.maxClouds, 0.34);
    return mesh;
  }

  private buildWaterfalls(islandTops: Vector3[]): void {
    const material = new MeshBasicMaterial({
      color: COLORS.waterfall,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      side: 2, // DoubleSide
    });
    for (let i = 0; i < islandTops.length; i += 6) {
      const top = islandTops[i];
      const fall = new Mesh(new PlaneGeometry(0.9, 11), material);
      fall.position.set(top.x + 1.6, top.y - 5.5, top.z);
      fall.rotation.y = i;
      this.transparentGroup.push(fall);
      this.scene.add(fall);
    }
  }

  private buildGems(): InstancedMesh {
    const gems: PropTransform[] = [];
    for (let i = 0; i < SCENE.gems; i += 1) {
      const point = this.roadPoints[
        Math.floor((i / SCENE.gems) * this.roadPoints.length)
      ];
      const base = new Vector3(point.x, point.y + 0.8, point.z);
      this.gemBases.push(base);
      gems.push({ position: [base.x, base.y, base.z], scale: 1 });
    }
    const material = this.standard(COLORS.gem, 0.15, true);
    material.emissive = new Color(0x8a5a00);
    material.metalness = 0.65;
    const mesh = createInstancedProps(
      new OctahedronGeometry(0.32),
      material,
      gems,
    );
    this.scene.add(mesh);
    return mesh;
  }

  private readonly gemMatrix = new Matrix4();
  private readonly gemQuat = new Quaternion();
  private readonly gemPos = new Vector3();
  private readonly gemScale = new Vector3(1, 1, 1);
  private static readonly UP = new Vector3(0, 1, 0);

  private animateGems(): void {
    // Reused scratch objects: zero allocation in the frame loop.
    this.gemBases.forEach((base, i) => {
      this.gemPos.set(
        base.x,
        base.y + Math.sin(this.elapsed * 2.4 + i) * 0.12,
        base.z,
      );
      this.gemQuat.setFromAxisAngle(
        PerfScene.UP,
        this.elapsed * 1.8 + i,
      );
      this.gemMatrix.compose(this.gemPos, this.gemQuat, this.gemScale);
      this.gems.setMatrixAt(i, this.gemMatrix);
    });
    this.gems.instanceMatrix.needsUpdate = true;
  }

  private buildOrb(): Mesh {
    const orb = new Mesh(
      new SphereGeometry(0.42, 20, 16),
      this.standard(COLORS.orb, 0.18, true),
    );
    (orb.material as MeshStandardMaterial).metalness = 0.35;
    orb.castShadow = true;
    this.scene.add(orb);
    return orb;
  }

  private spawnPollen(near: Vector3): void {
    for (let i = 0; i < 3; i += 1) {
      this.particles.spawn(
        near.x + (Math.random() - 0.5) * 8,
        near.y + Math.random() * 2.5,
        near.z + (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 0.4,
        0.25 + Math.random() * 0.4,
        (Math.random() - 0.5) * 0.4,
        2.4,
      );
    }
  }
}
