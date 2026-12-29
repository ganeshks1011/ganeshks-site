import * as THREE from "three";
import { TUNING } from "../config";
import { clamp } from "../core";
import type { Layout } from "../core";
import type { GameSnapshot } from "../game";
import { radiusForSize, scrollSpeed } from "../systems";
import { Environment } from "./environment";
import { Obstacles } from "./obstacles";
import { Puffer3D } from "./puffer3d";
import { makeMaterials } from "./textures";

// Three.js reef world. Orthographic camera with a slight
// elevation: gates stay crisp and aligned to the gameplay
// plane (z = 0, world units are screen px, y up), depth comes
// from layered chunks, FogExp2 haze and shadows.

export class World3D {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.OrthographicCamera;
  private readonly environment: Environment;
  private readonly obstacles: Obstacles;
  private readonly puffer = new Puffer3D();
  private pitch = 0;
  private pitchVel = 0;
  private readonly sun: THREE.DirectionalLight;
  private readonly backdrop: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private distance = 0;
  private lastTime = 0;
  // Adaptive quality, Babylon SceneOptimizer style: measure
  // real frame time, degrade DPR then shadows until smooth.
  private qualityTier = 0;
  private frameMsEma = 16;
  private lastFrameAt = 0;
  private tierCheckAt = 0;
  private layout: Layout | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.shadowMap.enabled = false;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.22;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene.fog = new THREE.FogExp2(0x0e5a74, 0.00032);
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2600);

    // Water gradient backdrop.
    this.backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        depthWrite: false,
        fog: false,
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vec3 top = vec3(0.40, 0.88, 0.90);
            vec3 mid = vec3(0.05, 0.44, 0.58);
            vec3 bottom = vec3(0.02, 0.24, 0.40);
            vec3 color = mix(bottom, mid, smoothstep(0.0, 0.55, vUv.y));
            color = mix(color, top, smoothstep(0.55, 1.0, vUv.y));
            float glow = pow(max(0.0, 1.0 - distance(vUv, vec2(0.62, 1.08))), 2.2);
            color += vec3(0.95, 1.05, 0.82) * glow * (0.8 + 0.2 * sin(uTime * 0.7));
            float surface = smoothstep(0.66, 0.97, vUv.y);
            float cells = sin(vUv.x * 180.0 + sin(vUv.y * 90.0 + uTime * 1.8) * 3.0)
              * sin(vUv.x * 64.0 - uTime * 1.2 + sin(vUv.y * 140.0) * 2.0);
            float membrane = smoothstep(0.25, 0.95, cells);
            color += vec3(0.95, 1.05, 1.0) * surface * (0.5 + membrane * 1.1);
            vec2 vc = vUv - vec2(0.5, 0.46);
            color *= 1.0 - dot(vc, vc) * 0.34;
            gl_FragColor = vec4(color, 1.0);
          }`,
      }),
    );
    this.backdrop.position.z = -460;
    this.scene.add(this.backdrop);

    const hemisphere = new THREE.HemisphereLight(0xe8feff, 0x8a7a52, 1.3);
    this.scene.add(hemisphere);
    this.sun = new THREE.DirectionalLight(0xfff6e0, 3.6);
    this.sun.castShadow = false;
    this.sun.shadow.mapSize.set(512, 512);
    this.sun.shadow.bias = -0.0006;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);
    const fill = new THREE.DirectionalLight(0x6fd8e8, 1.15);
    fill.position.set(-300, 200, 600);
    this.scene.add(fill);

    const materials = makeMaterials();
    this.environment = new Environment(materials);
    this.obstacles = new Obstacles(materials);
    this.scene.add(this.environment.group, this.obstacles.group, this.puffer.group);
  }

  resize(layout: Layout): void {
    this.layout = layout;
    const baseDpr = layout.w < 700 ? 1.25 : 1.5;
    const dpr = Math.min(
      window.devicePixelRatio || 1,
      this.qualityTier >= 1 ? 1 : baseDpr,
    );
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(layout.w, layout.h, false);
    const halfW = layout.w / 2;
    const halfH = layout.h / 2;
    this.camera.left = -halfW;
    this.camera.right = halfW;
    this.camera.top = halfH;
    this.camera.bottom = -halfH;
    this.camera.updateProjectionMatrix();
    this.backdrop.scale.set(layout.w * 1.7, layout.h * 1.7, 1);
    this.backdrop.position.x = halfW;
    this.backdrop.position.y = halfH;
    this.environment.setViewport(layout.w, layout.h);
    const shadowCam = this.sun.shadow.camera;
    shadowCam.left = -layout.w * 0.75;
    shadowCam.right = layout.w * 0.75;
    shadowCam.top = layout.h * 0.85;
    shadowCam.bottom = -layout.h * 0.4;
    shadowCam.near = 40;
    shadowCam.far = 1800;
    shadowCam.updateProjectionMatrix();
  }

  draw(layout: Layout, snapshot: GameSnapshot, holding: boolean, random: () => number): void {
    if (!this.layout || this.layout.w !== layout.w || this.layout.h !== layout.h) {
      this.resize(layout);
    }
    const dt = clamp(snapshot.time - this.lastTime, 0, 0.05);
    this.lastTime = snapshot.time;
    const speed =
      snapshot.phase === "playing"
        ? scrollSpeed(snapshot.gatesPassed, layout)
        : snapshot.phase === "ready"
          ? 26
          : 0;
    this.distance += speed * dt;

    // Slightly elevated ortho camera; shake on impact.
    const shakeX = snapshot.shake > 0 ? (random() - 0.5) * snapshot.shake : 0;
    const shakeY = snapshot.shake > 0 ? (random() - 0.5) * snapshot.shake : 0;
    this.camera.position.set(
      layout.w / 2 + shakeX,
      layout.h * 0.575 + shakeY,
      920,
    );
    this.camera.lookAt(layout.w / 2 + shakeX, layout.h * 0.485 + shakeY, 0);

    this.sun.position.set(layout.w * 0.72, layout.h * 1.25, 460);
    this.sun.target.position.set(layout.w * 0.42, layout.h * 0.3, 0);
    this.backdrop.material.uniforms.uTime.value = snapshot.time;

    this.environment.update(this.distance, snapshot.time, dt);
    this.obstacles.update(layout, snapshot, snapshot.time);

    const orb = snapshot.orb;
    const ready = snapshot.phase === "ready";
    const widthBoost = Math.min(1.7, Math.max(1, layout.w / 520));
    const radius = clamp(
      radiusForSize(orb.size, layout.radiusScale) *
        (ready ? 1.9 : 1.82 - orb.size * 0.2) *
        widthBoost,
      32,
      56,
    );
    // Ready fish demonstrates the puff: round and breathing.
    const visualSize = ready
      ? 0.82 + Math.sin(snapshot.time * 2.2) * 0.13
      : orb.size;
    const inhaling = ready ? true : holding;
    const pitchTarget =
      -clamp(orb.vy / (TUNING.maxVy * layout.unit), -1, 1) * 0.42;
    // Pitch spring: nose follows velocity a beat late, settles
    // with a slight wobble, like a real fish turning.
    const stiffness = 40;
    const damping = 12;
    this.pitchVel +=
      ((pitchTarget - this.pitch) * stiffness - this.pitchVel * damping) * dt;
    this.pitch += this.pitchVel * dt;
    const pitch = this.pitch + Math.sin(snapshot.time * 5.1) * 0.03;
    this.puffer.setVisible(snapshot.phase !== "dying" && snapshot.phase !== "dead");
    this.puffer.update(
      ready ? layout.w / 2 : layout.orbX,
      layout.h - orb.y + (ready ? -layout.h * 0.045 : Math.sin(snapshot.time * 5.0) * 3),
      radius,
      visualSize,
      ready ? Math.sin(snapshot.time * 2.2) * 0.07 : pitch,
      inhaling,
      snapshot.time,
    );

    this.renderer.render(this.scene, this.camera);
    this.adaptQuality(layout);
  }

  private adaptQuality(layout: Layout): void {
    const now = performance.now();
    if (this.lastFrameAt > 0) {
      const frameMs = now - this.lastFrameAt;
      if (frameMs < 250) {
        this.frameMsEma = this.frameMsEma * 0.92 + frameMs * 0.08;
      }
    }
    this.lastFrameAt = now;
    if (now < this.tierCheckAt || this.qualityTier >= 2) return;
    this.tierCheckAt = now + 2000;
    if (this.frameMsEma <= 21) return;
    this.qualityTier++;
    if (this.qualityTier === 1) {
      this.resize(layout);
    } else if (this.qualityTier === 2) {
      this.sun.castShadow = false;
    }
  }

  dispose(): void {
    this.environment.dispose();
    this.obstacles.dispose();
    this.puffer.dispose();
    this.renderer.dispose();
  }
}
