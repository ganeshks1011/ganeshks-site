// Three.js 3D renderer (Ganesh steer 2026-12-28: "3d UI. with
// animated backgrounds"). True extruded ribbon geometry with
// clean solid corner joins, soft shadows, fog, animated biome
// backgrounds (drifting clouds, mountain ring, floating pollen,
// sun glow), and the realistic plush rider as a shaded billboard
// with lean/suspension springs and a rigid-body fall tumble.
// Gameplay core is untouched: this reads the same snapshot as
// the Canvas renderer, which remains the WebGL-failure fallback.
// Lazy-loaded after first paint; see plan/FRAMEWORK.md.

import * as THREE from "three";
import {
  PerfRig, TIERS, applyShadowTier, createInstancedProps,
  setVisibleFraction,
  type FrameStats, type PropTransform, type QualityTierId,
  type TierSettings,
} from "../../../../shared/three-perf/src/index";
import {
  DISTANCE_THEMES, paletteForLevel, type Palette,
} from "../config";
import type {
  Heading, ModifierId, Segment, TurnTier, Vec,
} from "../core";
import { clamp, lerp } from "../core";
import type { GameSnapshot } from "../game";
import {
  createSpring, framePosition, kickSpring, leanTargetForHeading,
  isSkidTurn, segmentPoint, slidingOffset, stepSpring,
  supportZones,
  type Spring,
} from "../systems";
import type { MascotState } from "../ui/mascot";
import riderRideUrl from "../assets/rider-left.webp";
import riderLeanUrl from "../assets/rider-lean.webp";
import riderSkidUrl from "../assets/rider-skid.webp";
import riderSadUrl from "../assets/rider-sad-rear.webp";
import riderCelebrateUrl from "../assets/rider-celebrate-rear.webp";
import backdropUrl from "../assets/backdrop.webp";
import landmarkUsUrl from "../assets/landmark-us.webp";
import landmarkEuUrl from "../assets/landmark-eu.webp";
import landmarkAsiaUrl from "../assets/landmark-asia.webp";
import landmarkFujiUrl from "../assets/landmark-fuji.webp";
import asphaltUrl from "../assets/tex-asphalt.webp";
import rockUrl from "../assets/tex-rock.webp";
import grassUrl from "../assets/tex-grass.webp";
import pineUrl from "../assets/tex-pine.webp";
import cutIslandUrl from "../assets/cut-island.webp";
import cutPinesUrl from "../assets/cut-pines.webp";
import cutIsland2Url from "../assets/cut-island2.webp";
import oceanTexUrl from "../assets/tex-ocean.webp";
import { SculptedWorld } from "./sculptedWorld";
import slabRockUrl from "../assets/cc0-rock-color.webp";
import slabRockNormalUrl from "../assets/cc0-rock-normal.webp";

type RiderPose = "ride" | "sad" | "celebrate" | "lean" | "skid";

const GLYPH_COLORS: Record<ModifierId, string> = {
  sparks: "#e8b34b", narrow: "#e06a4a", slick: "#5b9bd5",
  tempo: "#f0a832", crumbling: "#c49a6c", wind: "#cfe8f2",
  fork: "#d98a3d", sliding: "#2a9d8f", portal: "#9a8fe0",
  lantern: "#f2d06b",
};
const GLYPH_CHARS: Record<ModifierId, string> = {
  sparks: "★", narrow: "><", slick: "≈", tempo: "»",
  crumbling: "✕", wind: "≋", fork: "Y", sliding: "⇄",
  portal: "◎", lantern: "☾",
};
const RIBBON_DEPTH = 0.24; // v15 thinner slab, target proportion
// Rear-view ride sprite (back to camera, facing travel):
// tall aspect, upright with a small heading lean. Sad and
// celebrate card poses face camera and keep their own aspect.
const RIDER_HEIGHT = 1.11; // v23: Ganesh smaller again, -18% from 1.35
const RIDER_POSE_ASPECT: Record<RiderPose, number> = {
  ride: 640 / 484, sad: 640 / 425, celebrate: 640 / 489,
  lean: 640 / 536, skid: 640 / 579,
};
// Turn arc (Ganesh 2026-12-29 "Turnings are bad"): the old
// mirror flipped instantly at the turn midpoint with a 42%
// width squeeze. Now a generated lean/skid pose cross-fades
// over the arc and hides the flip at peak opacity.
const TURN_SLOW_SECONDS = 0.44;
const TURN_SKID_SECONDS = 0.54;
// Heading alignment (council judge 3 P0): sprite axis must
// match road axis (~+-35deg screen), not stand vertical while
// road runs diagonal. Tilt spring eases between headings, so
// the turn reads as the scooter yawing onto the new segment.
const RIDER_TILT = 0.4;
// Projection variants (Ganesh 2026-12-29 "Projection still
// off"). Target render measured: current segment ~31deg from
// vertical, next segment ~74deg, horizon ~8% from top. That is
// a chase camera yawed behind the current heading, not the
// symmetric iso view v24 shipped (both headings 47.6deg,
// horizon 40% above frame: sky can never enter). ?cam=a|b|c|d
// selects a variant for council A/B; default is the winner.
interface CamVariant {
  elev: number; fov: number; dist: number; yawDeg: number;
  lookahead: number; lateral: number;
}
const CAM_VARIANTS: Record<string, CamVariant> = {
  a: { elev: 0.62, fov: 38, dist: 12.9, yawDeg: 0,
    lookahead: 2.2, lateral: 0.45 },
  b: { elev: 0.40, fov: 44, dist: 11.5, yawDeg: 18,
    lookahead: 3.0, lateral: 0.25 },
  c: { elev: 0.34, fov: 50, dist: 10.8, yawDeg: 18,
    lookahead: 3.0, lateral: 0.2 },
  d: { elev: 0.38, fov: 47, dist: 11.2, yawDeg: 16,
    lookahead: 2.9, lateral: 0.22 },
};
function camVariant(): CamVariant {
  const key = new URLSearchParams(window.location.search)
    .get("cam") ?? "b";
  return CAM_VARIANTS[key] ?? CAM_VARIANTS.b!;
}
const LANDMARK_URLS = [
  landmarkUsUrl, landmarkEuUrl, landmarkAsiaUrl, landmarkFujiUrl,
];

// Tight-angle headings (Ganesh 2026-12-28: "Make the turns
// steeper" / "More tight angle" / "In same direction"): both
// core headings render 60 degrees apart, both travelling
// forward up-screen. Renderer-only basis; deterministic core,
// lane offset and fairness are untouched.
const HEADING_U = new THREE.Vector3(0.5, 0, -0.866);
const HEADING_V = new THREE.Vector3(-0.5, 0, -0.866);
function headingVector(heading: Heading): THREE.Vector3 {
  return heading === "u" ? HEADING_U : HEADING_V;
}
function headingYaw(heading: Heading): number {
  return heading === "u" ? Math.PI / 3 : (2 * Math.PI) / 3;
}
function world(point: Vec, y = 0): THREE.Vector3 {
  return new THREE.Vector3(
    point.u * HEADING_U.x + point.v * HEADING_V.x, y,
    point.u * HEADING_U.z + point.v * HEADING_V.z);
}

function canvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

interface Particle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  size: number;
}

export class ThreeRenderer {
  readonly canvas: HTMLCanvasElement;
  ready = false;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private width = 0;
  private height = 0;
  private reducedMotion: boolean;
  private ambientSeconds = 0;
  private palette: Palette = paletteForLevel(1);
  private colors = new Map<keyof Palette, THREE.Color>();
  private targetColors = new Map<keyof Palette, THREE.Color>();

  private hemi = new THREE.HemisphereLight(0xcfe8ff, 0x6a5a42, 0.72);
  private sun = new THREE.DirectionalLight(0xfff0d6, 2.4);
  private riderLight = new THREE.PointLight(0xffd98a, 0, 10, 1.6);
  private skyMat: THREE.ShaderMaterial;
  private groundMat = new THREE.MeshStandardMaterial({
    color: 0xe8b98a, roughness: 1,
  });
  private ground: THREE.Mesh;
  private backdrop = new THREE.Group();
  private clouds: THREE.Sprite[] = [];
  private mountains: THREE.Mesh[] = [];
  private oceanMat: THREE.ShaderMaterial | null = null;
  private oceanPhotoTex: THREE.Texture | null = null;
  private oceanDetailMat: THREE.ShaderMaterial | null = null;
  private islandCutouts: THREE.Sprite[] = [];
  private plateMats: THREE.MeshBasicMaterial[] = [];
  private plateMeshes: THREE.Mesh[] = [];
  private plateTextures = new Map<number, THREE.Texture>();
  private plateBand = -1;
  private tyreTrail: THREE.Mesh;
  private tyreTrailGeo = new THREE.BufferGeometry();
  private lastSkidAt = -Infinity;
  private lastAmbientForTheme = 0;
  private glossSprite: THREE.Sprite;
  private rimSprite: THREE.Sprite;
  private tailGlow: THREE.Sprite;
  private sculpted: SculptedWorld | null = null;
  private waterfallMat: THREE.MeshBasicMaterial | null = null;
  private waterfallProps: THREE.InstancedMesh | null = null;
  private treeProps: THREE.InstancedMesh | null = null;
  private treeCount = 0;
  private rig: PerfRig;
  private perfSettings: TierSettings = TIERS.balanced;
  private perfHud: HTMLDivElement | null = null;
  private perfHudAt = 0;
  private cliffMat = new THREE.MeshStandardMaterial({
    color: 0xe6d8c8, roughness: 0.96,
    envMapIntensity: 0.3,
  });
  private grassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.95, envMapIntensity: 0.35,
  });
  private treeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.95,
    envMapIntensity: 0.3,
  });
  private mountainMat = new THREE.MeshStandardMaterial({
    color: 0xd99a68, roughness: 1, flatShading: true,
  });
  private pollen: THREE.Points;
  private pollenBase: Float32Array;
  private sunSprite: THREE.Sprite;

  private topMat = new THREE.MeshPhysicalMaterial({
    color: 0x767d87, roughness: 0.32, metalness: 0.05,
    envMapIntensity: 2.2, clearcoat: 0.45,
    clearcoatRoughness: 0.28,
  });
  private sideMat = new THREE.MeshStandardMaterial({
    color: 0xb8a894, roughness: 0.94,
    emissive: 0xa84e00, emissiveIntensity: 0.16, toneMapped: false,
  });
  // Yellow painted curbs: the road edge, worn paint.
  private railMat = new THREE.MeshStandardMaterial({
    color: 0xf2a11f, roughness: 0.34, metalness: 0.05,
    emissive: 0xb35c00, emissiveIntensity: 0.08, toneMapped: false,
    envMapIntensity: 0.8,
  });
  private railSideMat = new THREE.MeshStandardMaterial({
    color: 0xb84a12, roughness: 0.55, metalness: 0.02,
    emissive: 0x6e2a08, emissiveIntensity: 0.16, toneMapped: false,
    envMapIntensity: 0.5,
  });
  private dashMat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.62,
    depthWrite: false,
  });
  private trackGroup = new THREE.Group();
  private trackKey = "";
  private starMeshes: Array<{
    mesh: THREE.Mesh; segment: Segment; along: number;
    lane: number; corner: boolean; id: number;
  }> = [];
  private glyphMeshes: THREE.Sprite[] = [];
  private flagGroup = new THREE.Group();
  private finishGroup = new THREE.Group();

  private rider: THREE.Mesh;
  private riderMat: THREE.MeshBasicMaterial;
  private riderTurn: THREE.Mesh;
  private riderTurnMat: THREE.MeshBasicMaterial;
  private turnSkid = false;
  private turnSpeedFactor = 1;
  private poseTextures = new Map<RiderPose, THREE.Texture>();
  private pose: RiderPose = "ride";
  private riderState: MascotState = "encourage";
  private starPoseUntil = 0;
  private lean: Spring = createSpring(0);
  private suspension: Spring = createSpring(0);
  private squash: Spring = createSpring(0);
  private bank = new THREE.Vector3();
  private shadowBlob: THREE.Mesh;
  private contactShadow: THREE.Mesh;
  private themeBandFloat = 0;
  private camLateral = -0.22;
  private camYaw = 0;
  private cam: CamVariant = camVariant();
  private turnAge = Infinity;
  private turnDuration = TURN_SLOW_SECONDS;
  private turnFromMirror = -1;
  private turnToMirror = -1;
  private judgedDot: THREE.Mesh;
  private bubbleAnchor = { x: 0, y: 0 };
  private flagScreen: { x: number; y: number } | null = null;
  private flagKey = "";
  private finishKey = "";

  private camTarget = new THREE.Vector3();
  private camReady = false;
  private particles: Particle[] = [];
  private particlePoints: THREE.Points;
  private particleGeo = new THREE.BufferGeometry();
  private rings: Array<{
    mesh: THREE.Mesh; age: number; tier: TurnTier;
  }> = [];
  private floaters: Array<{
    sprite: THREE.Sprite; life: number;
  }> = [];
  private fallState: {
    pos: THREE.Vector3; vel: THREE.Vector3;
    angle: number; spin: number;
  } | null = null;
  private dustTimer = 0;
  private tilt: Spring = createSpring(-RIDER_TILT);
  private skidMarks: Array<{
    mesh: THREE.Mesh; life: number;
  }> = [];
  private smoke: Array<{
    sprite: THREE.Sprite; life: number; vel: THREE.Vector3;
  }> = [];
  private smokeTexture: THREE.Texture | null = null;
  private finishAge = Infinity;

  constructor(private host: HTMLElement) {
    this.reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)").matches;
    this.canvas = document.createElement("canvas");
    this.canvas.style.position = "absolute";
    this.canvas.style.inset = "0";
    this.canvas.style.display = "none";
    this.canvas.setAttribute("aria-hidden", "true");
    host.appendChild(this.canvas);
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas, antialias: true, alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 240);

    for (const key of (Object.keys(this.palette) as
      Array<keyof Palette>)) {
      this.colors.set(key, new THREE.Color(this.palette[key]));
      this.targetColors.set(key,
        new THREE.Color(this.palette[key]));
    }
    this.scene.fog = new THREE.Fog(0xa8d4e2, 24, 98);
    // Photoreal material set (Ganesh: "It doesn't look
    // realistic"): generated photo textures, mirror-tiled.
    const photo = (url: string, rx: number, ry: number) => {
      const tex = new THREE.TextureLoader().load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
      tex.anisotropy = 8;
      return tex;
    };
    this.topMat.map = photo(asphaltUrl, 0.8, 0.8);
    // Slab side: ambientCG Rocks025 CC0 PBR (plan/ASSETS.md),
    // warm-tinted; kills the wood-grain read of the old photo.
    this.sideMat.map = photo(slabRockUrl, 0.22, 0.14);
    const slabNormal = new THREE.TextureLoader()
      .load(slabRockNormalUrl);
    slabNormal.wrapS = THREE.RepeatWrapping;
    slabNormal.wrapT = THREE.RepeatWrapping;
    slabNormal.repeat.set(0.22, 0.14);
    this.sideMat.normalMap = slabNormal;
    this.sideMat.normalScale.set(0.7, 0.7);
    this.sideMat.color = new THREE.Color(0xf28a3c);
    this.cliffMat.map = photo(rockUrl, 2.2, 1.6);
    this.grassMat.map = photo(grassUrl, 2.4, 2.4);
    this.treeMat.map = photo(pineUrl, 1.6, 1.6);
    // Worn yellow curb paint: chips, grime, sun fade.
    const curb = canvasTexture(256, (ctx) => {
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2600; i += 1) {
        const tones = ["rgba(255,220,90,0.5)",
          "rgba(160,110,10,0.35)", "rgba(90,80,70,0.4)",
          "rgba(255,246,200,0.45)"];
        ctx.fillStyle = tones[i % tones.length]!;
        ctx.fillRect(Math.random() * 256, Math.random() * 256,
          1 + Math.random() * 3, 1 + Math.random() * 2);
      }
      for (let i = 0; i < 34; i += 1) {
        ctx.fillStyle = "rgba(105,98,90,0.75)";
        ctx.beginPath();
        ctx.ellipse(Math.random() * 256, Math.random() * 256,
          2 + Math.random() * 7, 1 + Math.random() * 3,
          Math.random() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    curb.wrapS = THREE.RepeatWrapping;
    curb.wrapT = THREE.RepeatWrapping;
    curb.repeat.set(3, 1);
    this.railMat.bumpMap = curb;
    this.railMat.bumpScale = 0.35;
    this.railSideMat.bumpMap = curb;
    this.railSideMat.bumpScale = 0.35;
    this.topMat.bumpMap = this.topMat.map;
    this.topMat.bumpScale = 0.9;
    this.cliffMat.bumpMap = this.cliffMat.map;
    this.cliffMat.bumpScale = 2.4;
    this.grassMat.bumpMap = this.grassMat.map;
    this.grassMat.bumpScale = 1.0;

    // Animated sky dome: living gradient, colours ease per biome.
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(0xf7d9b0) },
        bottom: { value: new THREE.Color(0xfdf3df) },
        time: { value: 0 },
      },
      vertexShader: `varying vec3 vPos;
        void main(){ vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix
            * vec4(position, 1.0); }`,
      fragmentShader: `varying vec3 vPos;
        uniform vec3 top; uniform vec3 bottom; uniform float time;
        void main(){
          float h = clamp(normalize(vPos).y * 2.6 + 0.55, 0.0, 1.0);
          float shimmer = sin(vPos.x * 0.08 + time * 0.25)
            * sin(vPos.z * 0.06 - time * 0.18) * 0.02;
          gl_FragColor = vec4(mix(bottom, top, h) + shimmer, 1.0);
        }`,
    });
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(110, 24, 16), this.skyMat);
    this.backdrop.add(sky);
    // Photo backdrop plate: real sky islands, waterfalls and
    // ocean carry the far field; textured 3D islands sit in
    // the midground for parallax. One draw call.
    // Photo panorama plate (v11): cliffs/waterfalls frame the
    // sides, mountains + open ocean horizon centre, no road in
    // plate. Bottom alpha-fades into the ocean foreground.
    const plateTex = new THREE.TextureLoader().load(landmarkUsUrl);
    plateTex.colorSpace = THREE.SRGBColorSpace;
    plateTex.anisotropy = 4;
    plateTex.repeat.set(1, 0.45);
    plateTex.offset.set(0, 0.55);
    this.plateTextures.set(0, plateTex);
    void backdropUrl;
    // Fade every plate edge: with the lower chase camera the
    // plate top/side edges enter frame as a hard rectangle
    // (v25 variant sheets) unless alpha dies at all borders.
    const plateFade = canvasTexture(256, (ctx) => {
      const vert = ctx.createLinearGradient(0, 0, 0, 256);
      vert.addColorStop(0, "#000000");
      vert.addColorStop(0.18, "#ffffff");
      vert.addColorStop(0.62, "#ffffff");
      vert.addColorStop(1, "#000000");
      ctx.fillStyle = vert;
      ctx.fillRect(0, 0, 256, 256);
      ctx.globalCompositeOperation = "multiply";
      const horiz = ctx.createLinearGradient(0, 0, 256, 0);
      horiz.addColorStop(0, "#000000");
      horiz.addColorStop(0.16, "#ffffff");
      horiz.addColorStop(0.84, "#ffffff");
      horiz.addColorStop(1, "#000000");
      ctx.fillStyle = horiz;
      ctx.fillRect(0, 0, 256, 256);
    });
    // Landmark plates (Ganesh: famous landmarks, jpeg detail):
    // two plates cross-fade per 50m band. US -> EU (blue) ->
    // Asia -> Fuji/Liberty -> cycle. Loaded on demand.
    for (let layer = 0; layer < 2; layer += 1) {
      const mat = new THREE.MeshBasicMaterial({
        map: plateTex, alphaMap: plateFade, transparent: true,
        fog: false, toneMapped: false, depthWrite: false,
        opacity: layer === 0 ? 1 : 0,
      });
      const plate = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 16), mat);
      plate.position.set(0, 1.0, -46 - layer * 0.5);
      plate.renderOrder = layer;
      this.plateMats.push(mat);
      this.plateMeshes.push(plate);
      this.backdrop.add(plate);
    }
    // Photo ocean foreground: bottom crop of the same plate on
    // a ground plane so the lower frame is detailed water,
    // not a flat gradient.
    const oceanTex = new THREE.TextureLoader().load(oceanTexUrl);
    oceanTex.colorSpace = THREE.SRGBColorSpace;
    oceanTex.wrapS = THREE.MirroredRepeatWrapping;
    oceanTex.wrapT = THREE.MirroredRepeatWrapping;
    oceanTex.repeat.set(10, 8);
    oceanTex.anisotropy = 8;
    this.oceanPhotoTex = oceanTex;
    const photoOcean = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 280),
      new THREE.MeshBasicMaterial({
        map: oceanTex, color: 0xffffff, fog: true, toneMapped: false,
      }));
    photoOcean.rotation.x = -Math.PI / 2;
    photoOcean.position.set(0, -8.2, -95);
    photoOcean.visible = true;
    this.backdrop.add(photoOcean);
    // Ocean detail overlay: cloud shadows + sun glints break
    // the flat saturated lower third (council P0 v8). One call.
    this.oceanDetailMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false,
      uniforms: { time: { value: 0 } },
      vertexShader: `varying vec2 vUv;
        void main(){ vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix
            * vec4(position, 1.0); }`,
      fragmentShader: `varying vec2 vUv; uniform float time;
        float hash(vec2 p){ return fract(sin(dot(p,
          vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p);
          vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
            mix(hash(i + vec2(0, 1)),
              hash(i + vec2(1, 1)), f.x), f.y); }
        void main(){
          vec2 p = vUv * vec2(14.0, 11.0)
            + vec2(time * 0.008, time * 0.005);
          float cloud = smoothstep(0.55, 0.85,
            noise(p) * 0.65 + noise(p * 2.7) * 0.35);
          vec3 col = vec3(0.02, 0.23, 0.3);
          float alpha = cloud * 0.3;
          float sparkle = noise(vUv * vec2(260.0, 210.0)
            + vec2(time * 0.05, 0.0));
          col = mix(col, vec3(0.75, 0.95, 0.95),
            smoothstep(0.72, 0.95, sparkle) * 0.45);
          alpha = max(alpha,
            smoothstep(0.72, 0.95, sparkle) * 0.24);
          gl_FragColor = vec4(col, alpha);
        }`,
    });
    const oceanDetail = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 280), this.oceanDetailMat);
    oceanDetail.rotation.x = -Math.PI / 2;
    oceanDetail.position.set(0, -8.05, -95);
    oceanDetail.renderOrder = 1;
    oceanDetail.visible = true;
    this.backdrop.add(oceanDetail);
    // Foreground cliff/pine photo cutouts framing the road at
    // road level (target composition), staggered depths for
    // parallax. Sprites billboard to camera; alphaTest avoids
    // sorting cost. Mirrored pairs reuse textures.
    const cutout = (url: string) => {
      const tex = new THREE.TextureLoader().load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    };
    const islandTex = cutout(cutIslandUrl);
    const pinesTex = cutout(cutPinesUrl);
    const island2Tex = cutout(cutIsland2Url);
    const cutouts: Array<[THREE.Texture, number, number, number,
      number, number]> = [
      // texture, x, y, z, width, mirror: sides only, no centre
      [pinesTex, -13, -10.5, -18, 8.5, 1],
      [islandTex, 13, -10, -18, 9, -1],
      [island2Tex, -12.5, -3.2, -30, 10, 1],
      [islandTex, 13, -3.6, -32, 10, 1],
      [island2Tex, -10, -2.8, -42, 10.5, -1],
      [pinesTex, 10.5, -2.6, -44, 9, -1],
    ];
    for (const [tex, x, y, z, w, mirror] of cutouts) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: tex, transparent: true, alphaTest: 0.08, opacity: 0.92,
        depthWrite: false, fog: false,
      }));
      const aspect = tex === island2Tex ? 435 / 470
        : tex === pinesTex ? 695 / 512 : 647 / 512;
      sprite.position.set(x, y, z);
      sprite.scale.set(mirror * w, w * aspect, 1);
      sprite.renderOrder = 1;
      sprite.userData.baseX = sprite.position.x;
      this.islandCutouts.push(sprite);
      this.backdrop.add(sprite);
    }

    // Sky-island world (Ganesh reference 2026-12-28): the road
    // floats above turquoise ocean, rocky cliff islands with
    // trees, waterfalls pouring down, clouds between cliffs.
    // Shadow catcher just under the road for the floating read.
    this.ground = new THREE.Mesh(
      new THREE.CircleGeometry(42, 40),
      new THREE.ShadowMaterial({ opacity: 0.16 }));
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -2.6;
    this.ground.receiveShadow = true;
    this.ground.visible = false;
    this.backdrop.add(this.ground);

    // Ocean far below: animated shimmer + sun glints.
    this.oceanMat = new THREE.ShaderMaterial({
      fog: false,
      uniforms: {
        time: { value: 0 },
        deep: { value: new THREE.Color(0x1a7f96) },
        shallow: { value: new THREE.Color(0x4fd2c8) },
        sunDir: { value: new THREE.Vector2(0.6, -0.8) },
      },
      vertexShader: `varying vec2 vUv;
        void main(){ vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix
            * vec4(position, 1.0); }`,
      fragmentShader: `varying vec2 vUv;
        uniform float time; uniform vec3 deep;
        uniform vec3 shallow; uniform vec2 sunDir;
        float hash(vec2 p){ return fract(sin(dot(p,
          vec2(127.1, 311.7))) * 43758.5453); }
        void main(){
          vec2 p = vUv * 90.0;
          float wave = sin(p.x * 1.7 + time * 0.9)
            * sin(p.y * 2.3 - time * 0.7)
            + sin((p.x + p.y) * 0.8 + time * 0.5);
          vec3 col = mix(deep, shallow,
            0.5 + wave * 0.22);
          float glint = step(0.992,
            hash(floor(p * 16.0) + floor(time * 2.0)));
          float sunPath = pow(max(0.0, 1.0 - abs(
            dot(normalize(vUv - 0.5), sunDir))), 6.0);
          col += glint * (0.05 + sunPath * 0.3);
          col += sunPath * 0.18;
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const ocean = new THREE.Mesh(
      new THREE.CircleGeometry(130, 40), this.oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -15;
    ocean.visible = false;
    this.backdrop.add(ocean);

    // Cliff islands with grass tops, trees and waterfalls.
    const waterfallTexture = canvasTexture(128, (ctx) => {
      ctx.clearRect(0, 0, 128, 128);
      for (let x = 4; x < 128; x += 7) {
        const grad = ctx.createLinearGradient(x, 0, x + 4, 0);
        grad.addColorStop(0, "rgba(190,240,255,0)");
        grad.addColorStop(0.5, "rgba(220,250,255,0.85)");
        grad.addColorStop(1, "rgba(190,240,255,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(x, 0, 4, 128);
      }
    });
    waterfallTexture.wrapS = THREE.RepeatWrapping;
    waterfallTexture.wrapT = THREE.RepeatWrapping;
    const islands: Array<[number, number, number, number]> = [
      // angle, radius, topY, size
      [-1.35, 36, -7, 7], [-0.95, 44, -9, 9], [-0.5, 33, -6, 6],
      [-0.12, 46, -10, 10], [0.22, 36, -8, 7], [-1.6, 48, -11, 11],
      [0.5, 50, -12, 12], [-0.75, 28, -8.5, 5],
      [0.05, 30, -7.5, 5], [-1.15, 30, -10.5, 6],
    ];
    // Cliffs, grass, trees and waterfalls are instanced: one
    // draw call each instead of ~70 (perf kit budget <=100).
    const cliffTransforms: PropTransform[] = [];
    const grassTransforms: PropTransform[] = [];
    const fallsTransforms: PropTransform[] = [];
    const treesByIsland: PropTransform[][] = [];
    islands.forEach(([angle, radius, topY, size], index) => {
      const rawX = Math.cos(angle) * radius;
      const rawZ = Math.sin(angle) * radius;
      const x = 0.707 * (rawX + rawZ);
      const z = 0.707 * (-rawX + rawZ);
      cliffTransforms.push({
        position: [x, topY - size * 0.57, z],
        rotationY: index * 1.3, scale: size,
      });
      grassTransforms.push({
        position: [x, topY, z],
        rotationY: index * 1.3, scale: size,
      });
      const trees = 3 + (index % 4);
      const islandTrees: PropTransform[] = [];
      for (let t = 0; t < trees; t += 1) {
        const treeAngle = (t / trees) * Math.PI * 2 + index;
        const treeR = size * (0.18 + (t % 3) * 0.13);
        islandTrees.push({
          position: [
            x + Math.cos(treeAngle) * treeR,
            topY + size * 0.26,
            z + Math.sin(treeAngle) * treeR,
          ],
          scale: size,
        });
      }
      treesByIsland.push(islandTrees);
      if (index % 2 === 0) {
        // Pour from the cliff edge facing the camera (south-west).
        fallsTransforms.push({
          position: [
            x - size * 0.55, topY - size * 0.72, z + size * 0.55,
          ],
          rotationY: Math.PI / 4, scale: size,
        });
      }
    });
    // Interleave trees across islands so tier propScale thins
    // every island evenly instead of stripping the last ones.
    const treeTransforms: PropTransform[] = [];
    const maxTrees = Math.max(
      ...treesByIsland.map((list) => list.length));
    for (let t = 0; t < maxTrees; t += 1) {
      for (const list of treesByIsland) {
        if (list[t]) treeTransforms.push(list[t]!);
      }
    }
    this.treeCount = treeTransforms.length;
    this.treeProps = createInstancedProps(
      new THREE.ConeGeometry(0.15, 0.46, 10),
      this.treeMat, treeTransforms);
    this.waterfallMat = new THREE.MeshBasicMaterial({
      map: waterfallTexture, transparent: true,
      opacity: 0.88, depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.waterfallMat.map!.repeat.set(1, 2.2);
    this.waterfallProps = createInstancedProps(
      new THREE.PlaneGeometry(0.5, 1.6),
      this.waterfallMat, fallsTransforms);
    const treeTopTransforms = treeTransforms.map((t) => ({
      position: [t.position[0],
        t.position[1] + (t.scale ?? 1) * 0.17,
        t.position[2]] as [number, number, number],
      scale: (t.scale ?? 1) * 0.68,
    }));
    const trunkTransforms = treeTransforms.map((t) => ({
      position: [t.position[0],
        t.position[1] - (t.scale ?? 1) * 0.2,
        t.position[2]] as [number, number, number],
      scale: t.scale,
    }));
    this.backdrop.add(
      createInstancedProps(
        new THREE.ConeGeometry(0.15, 0.46, 10),
        this.treeMat, treeTopTransforms),
      createInstancedProps(
        new THREE.CylinderGeometry(0.018, 0.028, 0.22, 6),
        new THREE.MeshStandardMaterial({
          color: 0x5a4230, roughness: 1,
        }), trunkTransforms),
      createInstancedProps(
        new THREE.CylinderGeometry(0.62, 0.14, 1.15, 14),
        this.cliffMat, cliffTransforms),
      createInstancedProps(
        new THREE.CylinderGeometry(0.66, 0.6, 0.14, 14),
        this.grassMat, grassTransforms),
      this.treeProps,
      this.waterfallProps,
    );

    // Photo plate carries islands/trees; 3D cones read toy-like
    // beside it, so instanced islands stay hidden (kept for
    // tier bookkeeping). Clouds remain for parallax motion.
    this.backdrop.traverse((node) => {
      if (node instanceof THREE.InstancedMesh) node.visible = false;
    });

    // Drifting clouds: soft blob sprites.
    const cloudTexture = canvasTexture(256, (ctx) => {
      for (const [x, y, r] of [
        [128, 140, 62], [82, 152, 44], [176, 152, 48],
        [112, 118, 46], [152, 122, 40],
      ] as const) {
        const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
        grad.addColorStop(0, "rgba(255,255,255,0.85)");
        grad.addColorStop(1, "rgba(6,18,28,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    for (let i = 0; i < 20; i += 1) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: cloudTexture, transparent: true,
          opacity: 0.55, depthWrite: false,
          fog: false,
        }));
      const angle = -1.45 + (i / 13) * 1.7;
      const radius = 16 + ((i * 41) % 9);
      sprite.position.set(
        0.707 * radius * (Math.cos(angle) + Math.sin(angle)),
        4.2 + ((i * 31) % 5),
        0.707 * radius * (-Math.cos(angle) + Math.sin(angle)));
      const scale = 8 + ((i * 23) % 6);
      sprite.scale.set(scale, scale * 0.42, 1);
      this.clouds.push(sprite);
      this.backdrop.add(sprite);
    }

    // Foreground clouds inside the visible sky band, drifting
    // visibly across the top of frame.
    for (const [x, y, z, scale] of [
      [-16, 6.5, -24, 11], [15, 7.5, -26, 13],
      [-2, 9.5, -30, 15], [22, 5.5, -20, 9],
    ] as const) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: cloudTexture, transparent: true, opacity: 0.6,
          depthWrite: false, fog: false,
        }));
      sprite.position.set(x, y, z);
      sprite.scale.set(scale, scale * 0.42, 1);
      this.clouds.push(sprite);
      this.backdrop.add(sprite);
    }

    // Low clouds drifting between the cliffs, below the road.
    for (let i = 0; i < 8; i += 1) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: cloudTexture, transparent: true, opacity: 0.5,
          depthWrite: false, fog: false,
        }));
      const angle = -1.5 + (i / 7) * 1.9;
      const radius = 9 + ((i * 31) % 8);
      sprite.position.set(
        0.707 * radius * (Math.cos(angle) + Math.sin(angle)),
        -2.2 - (i % 4) * 0.8,
        0.707 * radius * (-Math.cos(angle) + Math.sin(angle)));
      const scale = 11 + ((i * 19) % 7);
      sprite.scale.set(scale, scale * 0.4, 1);
      this.clouds.push(sprite);
      this.backdrop.add(sprite);
    }

    for (const [x, y, z, scale] of [
      [-5.5, -3.4, -9, 8], [5.8, -3.8, -10, 9],
      [-4.2, -1.8, -16, 7], [4.6, -2.1, -18, 8],
      [0, -4.6, -13, 10], [-6.5, -5.2, -7, 7],
    ] as const) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: cloudTexture, transparent: true, opacity: 0.42,
          depthWrite: false, fog: false,
        }));
      sprite.position.set(x, y, z);
      sprite.scale.set(scale, scale * 0.38, 1);
      sprite.renderOrder = 2;
      this.clouds.push(sprite);
      this.backdrop.add(sprite);
    }

    // Sun glow.
    const sunTexture = canvasTexture(256, (ctx) => {
      const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 126);
      grad.addColorStop(0, "rgba(255,240,200,0.95)");
      grad.addColorStop(0.35, "rgba(255,214,140,0.45)");
      grad.addColorStop(1, "rgba(255,214,140,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    });
    this.sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sunTexture, transparent: true, depthWrite: false,
      fog: false,
    }));
    this.sunSprite.position.set(19, 12, -30);
    this.sunSprite.scale.set(24, 24, 1);
    this.backdrop.add(this.sunSprite);

    // Floating pollen / dust motes.
    const pollenCount = 240;
    this.pollenBase = new Float32Array(pollenCount * 3);
    const pollenPos = new Float32Array(pollenCount * 3);
    for (let i = 0; i < pollenCount; i += 1) {
      this.pollenBase[i * 3] = (Math.random() - 0.5) * 34;
      this.pollenBase[i * 3 + 1] = Math.random() * 7;
      this.pollenBase[i * 3 + 2] = (Math.random() - 0.5) * 34;
    }
    pollenPos.set(this.pollenBase);
    const pollenGeo = new THREE.BufferGeometry();
    pollenGeo.setAttribute("position",
      new THREE.BufferAttribute(pollenPos, 3));
    const pollenTexture = canvasTexture(64, (ctx) => {
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, "rgba(255,243,208,1)");
      grad.addColorStop(1, "rgba(255,243,208,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    });
    this.pollen = new THREE.Points(pollenGeo,
      new THREE.PointsMaterial({
        color: 0xfff3d0, size: 0.16, map: pollenTexture,
        transparent: true, opacity: 0.65, depthWrite: false,
      }));
    this.backdrop.add(this.pollen);
    this.scene.add(this.backdrop);
    // Sculpted 3D world: displaced cliffs, 3D pines, shader
    // waterfalls/ocean in world space for real parallax.
    this.sculpted = new SculptedWorld({
      rock: this.cliffMat.map!, grass: this.grassMat.map!,
      pine: this.treeMat.map!,
    });
    this.scene.add(this.sculpted.group);
    // Environment reflections from the sky/sun backdrop:
    // road sheen, curb paint, gem facets, chrome glints.
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const envScene = new THREE.Scene();
      envScene.add(new THREE.Mesh(
        new THREE.SphereGeometry(50, 16, 12), this.skyMat));
      const envSun = new THREE.Mesh(
        new THREE.SphereGeometry(6, 12, 8),
        new THREE.MeshBasicMaterial({ color: 0xfff0c0 }));
      envSun.position.set(26, 20, -34);
      envScene.add(envSun);
      this.scene.environment = pmrem.fromScene(envScene, 0.04)
        .texture;
      pmrem.dispose();
    } catch {
      // Reflections are polish; never block the game.
    }

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.left = -11;
    this.sun.shadow.camera.right = 11;
    this.sun.shadow.camera.top = 11;
    this.sun.shadow.camera.bottom = -11;
    this.sun.shadow.camera.far = 60;
    this.sun.shadow.radius = 5;
    this.sun.shadow.bias = -0.0004;
    this.scene.add(this.hemi, this.sun, this.sun.target,
      this.riderLight);
    this.scene.add(this.trackGroup, this.flagGroup,
      this.finishGroup);

    // Rider billboard with realistic plush poses.
    const loader = new THREE.TextureLoader();
    const loadPose = (pose: RiderPose, url: string): void => {
      loader.load(url, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        this.poseTextures.set(pose, texture);
        if (pose === this.pose) {
          this.riderMat.map = texture;
          this.riderMat.needsUpdate = true;
        }
        if (pose === "ride") this.ready = true;
      });
    };
    this.riderMat = new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false, alphaTest: 0.02,
    });
    this.rider = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      this.riderMat);
    this.rider.renderOrder = 10;
    this.scene.add(this.rider);
    this.riderTurnMat = new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false, opacity: 0,
    });
    this.riderTurn = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1), this.riderTurnMat);
    this.riderTurn.renderOrder = 11;
    this.riderTurn.visible = false;
    this.scene.add(this.riderTurn);
    loadPose("ride", riderRideUrl);
    loadPose("lean", riderLeanUrl);
    loadPose("skid", riderSkidUrl);
    loadPose("sad", riderSadUrl);
    loadPose("celebrate", riderCelebrateUrl);

    // Soft shadow on the asphalt, elongated along travel,
    // anchored under the scooter (council P0: blob on water).
    const blobTexture = canvasTexture(256, (ctx) => {
      const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
      grad.addColorStop(0, "rgba(6,18,28,0.95)");
      grad.addColorStop(0.55, "rgba(6,18,28,0.5)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    });
    this.shadowBlob = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: blobTexture, transparent: true,
        opacity: 0.5, depthWrite: false,
        side: THREE.DoubleSide,
      }));
    this.shadowBlob.rotation.set(-Math.PI / 2, 0, -0.52);
    this.shadowBlob.position.y = 0.04;
    // Long cast: ~1.75x hero height, soft, sun upper-left.
    this.shadowBlob.scale.set(1.95, 0.52, 1);
    this.shadowBlob.renderOrder = 4;
    this.scene.add(this.shadowBlob);
    // Tight contact ellipse at the true contact patch: this is
    // what grounds Cookie (council P0, all four judges).
    this.contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: blobTexture, transparent: true,
        opacity: 0.52, depthWrite: false,
        side: THREE.DoubleSide,
      }));
    this.contactShadow.rotation.set(-Math.PI / 2, 0, 0);
    this.contactShadow.position.y = 0.05;
    this.contactShadow.scale.set(0.78, 0.44, 1);
    this.contactShadow.renderOrder = 5;
    this.scene.add(this.contactShadow);
    // Graphics effects (Ganesh list): clearcoat gloss overlay
    // on the Vespa body, warm SSS-style rim behind Cookie,
    // emissive tail-light glow. Additive sprites, 3 calls.
    const glowTex = canvasTexture(128, (ctx) => {
      const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
      grad.addColorStop(0, "rgba(255,255,255,0.9)");
      grad.addColorStop(0.4, "rgba(255,255,255,0.28)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    });
    const makeGlow = (color: number, opacity: number) => {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTex, color, transparent: true, opacity,
        depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      sprite.renderOrder = 7;
      this.scene.add(sprite);
      return sprite;
    };
    this.glossSprite = makeGlow(0xbfefff, 0.2);
    this.rimSprite = makeGlow(0xffc98a, 0.16);
    this.tailGlow = makeGlow(0xff3b30, 0.5);
    // Volumetric-style light shafts between islands.
    for (const [x, z, rot] of [
      [-9, -26, 0.5], [7, -30, 0.42], [-4, -38, 0.58],
    ] as const) {
      const shaft = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 17),
        new THREE.MeshBasicMaterial({
          color: 0xfff2cf, transparent: true, opacity: 0.055,
          depthWrite: false, blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide, fog: false,
        }));
      shaft.position.set(x, 3.5, z);
      shaft.rotation.z = rot;
      shaft.renderOrder = 2;
      this.backdrop.add(shaft);
    }
    // Tyre trail: dark ribbon following the actual contact
    // path, fading behind. Skid turns lay it darker/wider.
    const trailPositions = new Float32Array(260 * 2 * 3);
    const trailAlphas = new Float32Array(260 * 2);
    this.tyreTrailGeo.setAttribute("position",
      new THREE.BufferAttribute(trailPositions, 3));
    this.tyreTrailGeo.setAttribute("aAlpha",
      new THREE.BufferAttribute(trailAlphas, 1));
    const trailIndices: number[] = [];
    for (let i = 0; i < 259; i += 1) {
      const a = i * 2;
      trailIndices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    this.tyreTrailGeo.setIndex(trailIndices);
    this.tyreTrail = new THREE.Mesh(
      this.tyreTrailGeo,
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        vertexShader: `attribute float aAlpha;
          varying float vAlpha;
          void main(){ vAlpha = aAlpha;
            gl_Position = projectionMatrix * modelViewMatrix
              * vec4(position, 1.0); }`,
        fragmentShader: `varying float vAlpha;
          void main(){
            gl_FragColor = vec4(0.04, 0.04, 0.05, vAlpha); }`,
      }));
    this.tyreTrail.frustumCulled = false;
    this.tyreTrail.renderOrder = 3;
    this.scene.add(this.tyreTrail);

    this.judgedDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.055, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff0c4 }));
    this.judgedDot.rotation.x = -Math.PI / 2;
    this.judgedDot.position.y = 0.02;
    this.scene.add(this.judgedDot);

    this.particleGeo.setAttribute("position",
      new THREE.BufferAttribute(new Float32Array(300 * 3), 3));
    const puffTexture = canvasTexture(64, (ctx) => {
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    });
    this.particlePoints = new THREE.Points(this.particleGeo,
      new THREE.PointsMaterial({
        color: 0xf2c14e, size: 0.2, map: puffTexture,
        transparent: true, opacity: 0.9, depthWrite: false,
      }));
    this.particlePoints.frustumCulled = false;
    this.scene.add(this.particlePoints);

    // Shared perf kit: start balanced, governor auto. DPR caps
    // 2 / 1.5 / 1, shadow 2048 / 1024 / 512, onApply toggles
    // transparent layers, prop/particle density, env intensity.
    this.rig = new PerfRig({
      renderer: this.renderer,
      initialTier: "balanced",
      auto: true,
      onApply: (settings) => this.applyTier(settings),
    });
    if (new URLSearchParams(window.location.search).has("perf")) {
      this.perfHud = document.createElement("div");
      this.perfHud.id = "perfHud";
      this.perfHud.setAttribute("aria-hidden", "true");
      this.perfHud.style.cssText = [
        "position:absolute",
        "left:calc(env(safe-area-inset-left, 0px) + 10px)",
        "bottom:calc(env(safe-area-inset-bottom, 0px) + 12px)",
        "z-index:30", "pointer-events:none",
        "font:11px ui-monospace, monospace",
        "color:#fff", "background:rgba(20,16,12,0.72)",
        "padding:5px 8px", "border-radius:8px",
      ].join(";");
      host.appendChild(this.perfHud);
    }
    this.resize();
  }

  // Tier toggles owned by the scene. Balanced is the shipped
  // look: env intensity is scaled relative to balanced so
  // reflections stay as tuned there, stronger on cinematic,
  // weaker but present on fast.
  private applyTier(settings: TierSettings): void {
    this.perfSettings = settings;
    applyShadowTier(this.sun, settings);
    const env = settings.envIntensity / TIERS.balanced.envIntensity;
    this.topMat.envMapIntensity = 1.65 * env;
    this.railMat.envMapIntensity = 1.0 * env;
    this.railSideMat.envMapIntensity = 0.6 * env;
    this.cliffMat.envMapIntensity = 0.35 * env;
    this.grassMat.envMapIntensity = 0.4 * env;
    this.treeMat.envMapIntensity = 0.4 * env;
    // Transparent layers: clouds thin by propScale, waterfalls
    // and pollen off entirely on fast (transparency false).
    const cloudFraction = settings.transparency
      ? settings.propScale : 0;
    this.clouds.forEach((cloud, index) => {
      const lowBand = index >= 24;
      cloud.visible = lowBand
        ? settings.transparency
        : Math.floor((index + 1) * cloudFraction)
          > Math.floor(index * cloudFraction);
    });
    if (this.waterfallProps) {
      this.waterfallProps.visible = settings.transparency;
    }
    this.pollen.visible = settings.transparency;
    this.pollen.geometry.setDrawRange(
      0, Math.floor(240 * settings.particleScale));
    this.sunSprite.visible = true;
    this.islandCutouts.forEach((cutout, index) => {
      cutout.visible = settings.id !== "fast" || index < 2;
    });
    this.sculpted?.applyTier(settings);
    if (this.treeProps) {
      setVisibleFraction(
        this.treeProps, settings.propScale, this.treeCount);
      this.treeProps.visible = false;
    }
    if (this.waterfallProps) this.waterfallProps.visible = false;
  }

  perfStats(): FrameStats {
    return this.rig.stats();
  }

  perfAuto(): boolean {
    return this.rig.isAuto;
  }

  /** Manual tier for ?perf=1 checks and e2e; stops the governor. */
  setPerfTier(tier: QualityTierId): void {
    this.rig.setAuto(false);
    this.rig.setTier(tier, performance.now());
    this.resize();
  }

  resize(): void {
    const rect = this.host.getBoundingClientRect();
    this.width = rect.width || window.innerWidth;
    this.height = rect.height || window.innerHeight;
    this.rig.handleResize(this.width, this.height);
    this.camera.aspect = this.width / this.height;
    // Portrait FOV 45 exaggerated near/far road scale
    // (Ganesh projection screenshot): 38 + longer dolly
    // keeps foreshortening coherent segment to segment.
    this.camera.fov = this.width > this.height
      ? this.cam.fov - 6 : this.cam.fov;
    this.camera.updateProjectionMatrix();
  }

  // Single pose-swap path: pose state and texture always move
  // together. Resetting pose without the texture left the sad
  // sprite mirrored for the ride heading after Ride again
  // (Ganesh iPhone bug, 2026-12-29: direction messed up).
  private setPose(pose: RiderPose): void {
    this.pose = pose;
    const texture = this.poseTextures.get(pose);
    if (texture && this.riderMat.map !== texture) {
      this.riderMat.map = texture;
      this.riderMat.needsUpdate = true;
    }
  }

  /** Debug/e2e: pose state plus the texture actually shown. */
  debugPose(): { pose: RiderPose; texturePose: RiderPose | null } {
    let texturePose: RiderPose | null = null;
    for (const [pose, texture] of this.poseTextures) {
      if (texture === this.riderMat.map) texturePose = pose;
    }
    return { pose: this.pose, texturePose };
  }

  resetCamera(): void {
    this.camReady = false;
    this.particles = [];
    this.lean = createSpring(0);
    this.suspension = createSpring(0);
    this.squash = createSpring(0);
    this.fallState = null;
    this.tilt = createSpring(-RIDER_TILT);
    this.setPose("ride");
    this.riderState = "encourage";
    this.starPoseUntil = 0;
    this.bank.set(0, 0, 0);
    this.dustTimer = 0;
    for (const ring of this.rings) {
      this.scene.remove(ring.mesh);
      ring.mesh.geometry.dispose();
    }
    this.rings = [];
    for (const floater of this.floaters) {
      this.scene.remove(floater.sprite);
    }
    this.floaters = [];
    for (const mark of this.skidMarks) {
      this.scene.remove(mark.mesh);
      mark.mesh.geometry.dispose();
    }
    this.skidMarks = [];
    for (const puff of this.smoke) {
      this.scene.remove(puff.sprite);
    }
    this.smoke = [];
    this.flagKey = "";
    this.flagScreen = null;
    this.disposeGroup(this.flagGroup);
    this.finishKey = "";
    this.disposeGroup(this.finishGroup);
    this.finishAge = Infinity;
    this.trackKey = "";
    this.themeBandFloat = 0;
    this.plateBand = -1;
    this.camLateral = -this.cam.lateral;
    this.camYaw = 0;
    this.turnAge = Infinity;
    this.turnFromMirror = -1;
    this.turnToMirror = -1;
  }

  burst(at: Vec, color: string, count: number): void {
    void color;
    const scaled = Math.max(1, Math.round(
      count * this.perfSettings.particleScale));
    const n = this.reducedMotion ? Math.ceil(scaled / 3) : scaled;
    for (let i = 0; i < n; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      this.particles.push({
        pos: world(at, 0.35),
        vel: new THREE.Vector3(
          Math.cos(angle) * (0.8 + Math.random() * 1.6),
          1.6 + Math.random() * 2,
          Math.sin(angle) * (0.8 + Math.random() * 1.6)),
        life: 0, maxLife: 0.45 + Math.random() * 0.35, size: 1,
      });
    }
  }

  floatText(at: Vec, text: string, color: string): void {
    const texture = canvasTexture(128, (ctx) => {
      ctx.font = "800 52px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      ctx.strokeStyle = "rgba(42,33,24,0.85)";
      ctx.lineWidth = 7;
      ctx.strokeText(text, 64, 64);
      ctx.fillText(text, 64, 64);
    });
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture, transparent: true, depthWrite: false,
    }));
    sprite.position.copy(world(at, 1.1));
    sprite.scale.set(0.9, 0.9, 1);
    this.scene.add(sprite);
    this.floaters.push({ sprite, life: 0 });
  }

  onTurn(tier: TurnTier, at: Vec, headingAfter: Heading,
    speed = 0): void {
    const skid = isSkidTurn(speed, tier);
    this.turnFromMirror = this.turnToMirror;
    this.turnToMirror = headingAfter === "u" ? -1 : 1;
    this.turnAge = 0;
    this.turnDuration = skid ? TURN_SKID_SECONDS
      : TURN_SLOW_SECONDS;
    this.turnSkid = skid;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(
        tier === "perfect" ? 0.34 : 0.3,
        tier === "perfect" ? 0.46 : 0.38, 32),
      new THREE.MeshBasicMaterial({
        color: tier === "edge" ? 0xa08c78 : 0xfff0c4,
        transparent: true, opacity: 0.85, depthWrite: false,
        side: THREE.DoubleSide,
      }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(world(at, 0.055));
    this.scene.add(ring);
    this.rings.push({ mesh: ring, age: 0, tier });
    if (!this.reducedMotion) {
      // Slow: clean steer, tilt spring settles on the new
      // heading. Fast: skid, tilt overshoots past the heading
      // then catches, rear steps out via bank.
      const speedFactor = clamp(speed / 3.85, 0.55, 1.15);
      const turnSign = headingAfter === "u" ? -1 : 1;
      // Counter-steer initiation: brief opposite tilt kick,
      // then lean rolls in proportional to speed.
      this.turnSpeedFactor = speedFactor;
      this.tilt = kickSpring(this.tilt, -turnSign * 0.35);
      this.tilt = kickSpring(this.tilt,
        turnSign * (skid ? 2.2 : 1.1) * speedFactor);
      // Three.js rotateZ is CCW-positive, canvas lean sign
      // is clockwise-positive: negate, and kick hard enough
      // to read at play distance (physics council round 2).
      this.lean = kickSpring(
        this.lean, -leanTargetForHeading(headingAfter)
          * (skid ? 14 : 9) * speedFactor);
      // Braking dive into the turn, squat on exit.
      this.suspension = kickSpring(this.suspension,
        (skid ? 3.0 : 2.2) * speedFactor);
      this.squash = kickSpring(this.squash, 1.2 * speedFactor);
      if (tier === "perfect") {
        // Scarf/suspension surge: mastery you can feel, no label.
        this.tilt = kickSpring(this.tilt,
          headingAfter === "u" ? -1.4 : 1.4);
        this.suspension = kickSpring(this.suspension, -2.2);
      }
      const old = headingVector(
        headingAfter === "u" ? "v" : "u").clone().negate();
      this.bank.copy(old.multiplyScalar(skid ? 0.2 : 0.05));
    }
    if (skid) this.lastSkidAt = this.ambientSeconds;
    if (skid && !this.reducedMotion) this.addSkid(at, headingAfter);
    for (let i = 0; i < (this.reducedMotion ? 2 : 7); i += 1) {
      this.particles.push({
        pos: world(at, 0.12),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 1.2, 0.5 + Math.random(),
          (Math.random() - 0.5) * 1.2),
        life: 0, maxLife: 0.3, size: 1,
      });
    }
    if (tier === "perfect") this.burst(at, "#f2c14e", 16);
  }

  // Skid marks on the asphalt + tyre smoke at the rear wheel.
  private addSkid(at: Vec, headingAfter: Heading): void {
    const markMat = new THREE.MeshBasicMaterial({
      color: 0x0c0e12, transparent: true, opacity: 0.85,
      depthWrite: false,
    });
    // Marks lie on the road: long mark behind the corner along
    // the old heading, short mark ahead along the new heading.
    const uAfter = headingAfter === "u";
    for (const [du, dv, rot, len] of [
      [uAfter ? 0 : -0.55, uAfter ? -0.55 : 0,
        uAfter ? Math.PI / 2 : 0, 1.3],
      [uAfter ? 0.35 : 0, uAfter ? 0 : 0.35,
        uAfter ? 0 : Math.PI / 2, 0.8],
    ] as const) {
      const mark = new THREE.Mesh(
        new THREE.PlaneGeometry(len, 0.22), markMat.clone());
      void rot;
      mark.quaternion.setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        headingYaw(du === 0 && dv !== 0
          ? (uAfter ? "v" : "u") : headingAfter));
      mark.rotateX(-Math.PI / 2);
      const pos = world({ u: at.u + du, v: at.v + dv }, 0.05);
      mark.position.set(pos.x, 0.05, pos.z);
      mark.renderOrder = 3;
      this.scene.add(mark);
      this.skidMarks.push({ mesh: mark, life: 0 });
    }
    if (!this.smokeTexture) {
      this.smokeTexture = canvasTexture(128, (ctx) => {
        for (const [x, y, r] of [
          [64, 70, 34], [42, 78, 24], [88, 78, 26],
        ] as const) {
          const grad = ctx.createRadialGradient(x, y, 3, x, y, r);
          grad.addColorStop(0, "rgba(245,245,245,0.9)");
          grad.addColorStop(1, "rgba(245,245,245,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }
    for (let i = 0; i < 20; i += 1) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this.smokeTexture, transparent: true,
        opacity: 0.55, depthWrite: false,
      }));
      const back = 0.25 + (i % 5) * 0.16;
      const behind = headingAfter === "u"
        ? { u: at.u, v: at.v - back } : { u: at.u - back, v: at.v };
      sprite.position.copy(world(behind, 0.2));
      sprite.scale.set(0.85, 0.6, 1);
      this.scene.add(sprite);
      this.smoke.push({
        sprite, life: 0,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 1.6, 0.7 + Math.random() * 0.8,
          (Math.random() - 0.5) * 1.6),
      });
    }
  }

  grazeSparks(at: Vec, side: number): void {
    void side;
    this.burst(at, "#ffe9a8", this.reducedMotion ? 1 : 4);
  }

  onFinish(at: Vec): void {
    this.finishAge = 0;
    this.burst(at, "#f2c14e", 26);
    this.burst(at, "#2a9d8f", 14);
  }

  setRiderState(state: MascotState): void {
    this.riderState = state;
  }

  onStar(): void {
    this.starPoseUntil = this.ambientSeconds + 0.7;
    if (!this.reducedMotion) {
      this.suspension = kickSpring(this.suspension, -3.2);
    }
  }

  riderBubbleAnchor(): { x: number; y: number } {
    return this.bubbleAnchor;
  }

  // True union boundary chains in uv space (same construction as
  // the Canvas renderer, but geometry here is solid extruded).
  private boundaryChains(
    snapshot: GameSnapshot, from: number, to: number,
  ): [Vec[], Vec[]] {
    const segments = snapshot.track.segments;
    const chains: [Vec[], Vec[]] = [[], []];
    for (let chain = 0; chain < 2; chain += 1) {
      const points = chains[chain]!;
      const first = segments[from]!;
      const firstHalf = first.width / 2;
      const firstSign = (first.heading === "u" ? 1 : -1)
        * (chain === 0 ? 1 : -1);
      points.push(segmentPoint(
        first, from === 0 ? -firstHalf : firstHalf,
        firstSign * firstHalf));
      for (let i = from; i <= to; i += 1) {
        const segment = segments[i]!;
        const half = segment.width / 2;
        const innerSign = segment.heading === "u" ? 1 : -1;
        const sign = innerSign * (chain === 0 ? 1 : -1);
        const slide = segment.modifier === "sliding"
          ? slidingOffset(segment, snapshot.timeSeconds) : 0;
        if (segment.modifier === "narrow") {
          points.push(segmentPoint(
            segment, segment.length / 2, sign * 0.325));
        }
        let lane = sign * half + slide;
        if (segment.modifier === "fork") {
          const zones = supportZones(
            segment, segment.length, snapshot.timeSeconds);
          lane = sign < 0 ? zones[0]![0] : zones[zones.length - 1]![1];
        }
        const endAlong = i === segments.length - 1
          ? segment.length + half
          : segment.length + (chain === 0 ? -half : half);
        points.push(segmentPoint(segment, endAlong, lane));
        const next = segments[i + 1];
        if (next && segment.heading === "v") {
          const centre = segmentPoint(segment, segment.length, 0);
          if (chain === 0) {
            points.push({ u: centre.u - half, v: centre.v + half });
            points.push({ u: centre.u + half, v: centre.v + half });
          } else {
            points.push({ u: centre.u + half, v: centre.v - half });
          }
        }
      }
    }
    return chains;
  }

  // Tapered rock skirt under the road slab so the ribbon
  // reads as a cliff ridge, not a floating plank. Visual
  // only; playable edge untouched. One draw call.
  private buildCliffSkirt(chainA: Vec[], chainB: Vec[]): THREE.Mesh {
    const positions: number[] = [];
    const uvs: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];
    const centroid = [...chainA, ...chainB].reduce(
      (acc, pt) => ({ u: acc.u + pt.u, v: acc.v + pt.v }),
      { u: 0, v: 0 });
    const count = chainA.length + chainB.length;
    centroid.u /= count; centroid.v /= count;
    const hash = (n: number) =>
      Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;
    for (const chain of [chainA, chainB]) {
      const base = positions.length / 3;
      let dist = 0;
      chain.forEach((pt, i) => {
        if (i > 0) {
          dist += Math.hypot(pt.u - chain[i - 1]!.u,
            pt.v - chain[i - 1]!.v);
        }
        const toCentre = {
          u: centroid.u - pt.u, v: centroid.v - pt.v,
        };
        const len = Math.hypot(toCentre.u, toCentre.v) || 1;
        const jitter = (hash(pt.u * 3.1 + pt.v * 7.7) - 0.5) * 0.3;
        const rows: Array<[number, number, number]> = [
          // inset, y, shade
          [0, -0.4, 1], [0.06 + jitter * 0.2, -0.85, 0.85],
          [0.2 + jitter, -1.45, 0.62],
        ];
        for (const [inset, y, shade] of rows) {
          const wp = world({
            u: pt.u + (toCentre.u / len) * inset,
            v: pt.v + (toCentre.v / len) * inset,
          }, y);
          positions.push(wp.x, wp.y, wp.z);
          uvs.push(dist * 0.32, y * 0.32);
          colors.push(shade, shade, shade);
        }
        if (i > 0) {
          const a = base + (i - 1) * 3;
          const b = base + i * 3;
          for (let r = 0; r < 2; r += 1) {
            indices.push(a + r, b + r, a + r + 1,
              b + r, b + r + 1, a + r + 1);
          }
        }
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position",
      new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv",
      new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute("color",
      new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const skirt = new THREE.Mesh(geo,
      new THREE.MeshStandardMaterial({
        map: this.cliffMat.map, bumpMap: this.cliffMat.map,
        bumpScale: 2.4, roughness: 0.97, vertexColors: true,
        color: 0xd98d55, side: THREE.DoubleSide,
      }));
    skirt.castShadow = true;
    skirt.receiveShadow = true;
    return skirt;
  }

  private disposeGroup(group: THREE.Group): void {
    for (const child of [...group.children]) {
      group.remove(child);
      child.traverse((node) => {
        if (node instanceof THREE.Mesh
          || node instanceof THREE.Sprite) {
          node.geometry?.dispose();
        }
      });
    }
  }

  private rebuildTrack(snapshot: GameSnapshot): void {
    const segments = snapshot.track.segments;
    const from = Math.max(0, snapshot.segmentIndex - 4);
    const to = Math.min(segments.length - 1,
      snapshot.segmentIndex + 16);
    const sliding = segments.slice(from, to + 1)
      .some((s) => s.modifier === "sliding");
    const key = `${snapshot.track.seed}:${from}:${to}:`
      + (sliding ? Math.round(snapshot.timeSeconds * 12) : 0);
    if (key === this.trackKey) return;
    this.trackKey = key;
    this.disposeGroup(this.trackGroup);
    this.starMeshes = [];
    this.glyphMeshes = [];

    const [chainA, chainB] = this.boundaryChains(snapshot, from, to);
    const outline = [...chainA, ...[...chainB].reverse()];
    const shape = new THREE.Shape();
    outline.forEach((point, index) => {
      if (index === 0) shape.moveTo(point.u, point.v);
      else shape.lineTo(point.u, point.v);
    });
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: RIBBON_DEPTH, bevelEnabled: true,
      bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1,
    });
    geo.applyMatrix4(new THREE.Matrix4().makeBasis(
      HEADING_U, HEADING_V, new THREE.Vector3(0, 1, 0)));
    const ribbon = new THREE.Mesh(geo, [this.topMat, this.sideMat]);
    ribbon.position.y = -RIBBON_DEPTH;
    ribbon.castShadow = true;
    ribbon.receiveShadow = true;
    this.trackGroup.add(ribbon);

    // Yellow curbs: painted curb blocks with depth along both
    // road edges, mitred by the union boundary chains. One
    // instanced draw call for every block (perf budget).
    // Council: curb half width (0.17 -> 0.085), taller so the
    // darker side face reads, top cap in the theme colour.
    const curbTopMatrices: THREE.Matrix4[] = [];
    const curbSideMatrices: THREE.Matrix4[] = [];
    for (const chain of [chainA, chainB]) {
      for (let i = 0; i + 1 < chain.length; i += 1) {
        const a = world(chain[i]!, 0);
        const b = world(chain[i + 1]!, 0);
        const length = a.distanceTo(b);
        if (length < 0.01) continue;
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const quat = new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(0, 1, 0),
          -Math.atan2(b.z - a.z, b.x - a.x));
        curbSideMatrices.push(new THREE.Matrix4().compose(
          new THREE.Vector3(mid.x, 0.02, mid.z), quat,
          new THREE.Vector3(length + 0.02, 0.16, 0.095),
        ));
        curbTopMatrices.push(new THREE.Matrix4().compose(
          new THREE.Vector3(mid.x, 0.105, mid.z), quat,
          new THREE.Vector3(length + 0.02, 0.03, 0.085),
        ));
      }
    }
    for (const [matrices, material] of [
      [curbSideMatrices, this.railSideMat],
      [curbTopMatrices, this.railMat],
    ] as const) {
      const curbs = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1), material,
        matrices.length);
      matrices.forEach((matrix, index) =>
        curbs.setMatrixAt(index, matrix));
      curbs.instanceMatrix.needsUpdate = true;
      curbs.castShadow = true;
      curbs.receiveShadow = true;
      this.trackGroup.add(curbs);
    }
    // Centre dashed lane line: it is a road now. Subtle, stops
    // short of bends so edge judgement stays on the curbs.
    // Also one instanced draw call.
    const dashMatrices: THREE.Matrix4[] = [];
    const flatQuat = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(1, 0, 0), -Math.PI / 2);
    for (let i = from; i <= to; i += 1) {
      const segment = segments[i]!;
      for (let along = 0.55; along < segment.length - 0.35;
        along += 0.8) {
        const at = segmentPoint(segment, along, 0);
        const dashQuat = new THREE.Quaternion()
          .setFromAxisAngle(new THREE.Vector3(0, 1, 0),
            headingYaw(segment.heading)).multiply(flatQuat);
        dashMatrices.push(new THREE.Matrix4().compose(
          world(at, 0.045), dashQuat,
          new THREE.Vector3(0.24, 0.05, 1),
        ));
      }
    }
    const dashes = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1), this.dashMat,
      dashMatrices.length);
    dashMatrices.forEach((matrix, index) =>
      dashes.setMatrixAt(index, matrix));
    dashes.instanceMatrix.needsUpdate = true;
    this.trackGroup.add(dashes);

    for (let i = from; i <= to; i += 1) {
      const segment = segments[i]!;
      this.addSegmentMarks(snapshot, segment);
      for (const star of segment.sparks) {
        const mesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(star.corner ? 0.2 : 0.15),
          new THREE.MeshStandardMaterial({
            color: 0xffc400, emissive: 0xdd7700,
            emissiveIntensity: 0.75, roughness: 0.18, toneMapped: false,
            metalness: 0.55,
            envMapIntensity: 1.4 * this.perfSettings.envIntensity
              / TIERS.balanced.envIntensity,
            flatShading: true,
          }));
        const at = segmentPoint(segment, star.along, star.lane);
        mesh.position.copy(world(at, 0.52));
        mesh.scale.set(1, 1.15, 1);
        mesh.castShadow = true;
        this.trackGroup.add(mesh);
        // Dark outline shell + white core tip: gems must not
        // camouflage against the curb (council, colour-blind).
        const outline = new THREE.Mesh(
          new THREE.OctahedronGeometry(star.corner ? 0.2 : 0.15),
          new THREE.MeshBasicMaterial({
            color: 0x2a1a05, side: THREE.BackSide,
          }));
        outline.position.copy(world(at, 0.52));
        outline.scale.set(1.22, 1.4, 1.22);
        outline.name = "gem-outline";
        this.trackGroup.add(outline);
        const core = new THREE.Mesh(
          new THREE.OctahedronGeometry(star.corner ? 0.09 : 0.07),
          new THREE.MeshBasicMaterial({
            color: 0xffffff, toneMapped: false,
          }));
        core.position.copy(world(at, 0.66));
        core.scale.set(0.7, 1.5, 0.7);
        core.name = "gem-core";
        this.trackGroup.add(core);
        for (const extra of [outline, core]) {
          this.starMeshes.push({
            mesh: extra, segment, along: star.along,
            lane: star.lane, corner: star.corner, id: star.id,
          });
        }
        // Gem glow pool reflected on the asphalt.
        const glow = new THREE.Mesh(
          new THREE.CircleGeometry(star.corner ? 0.42 : 0.3, 20),
          new THREE.MeshBasicMaterial({
            color: 0xf7c948, transparent: true, opacity: 0.32,
            depthWrite: false, blending: THREE.AdditiveBlending,
          }));
        glow.rotation.x = -Math.PI / 2;
        glow.position.copy(world(at, 0.052));
        glow.renderOrder = 3;
        glow.name = "gem-glow";
        this.trackGroup.add(glow);
        this.starMeshes.push({
          mesh: glow, segment, along: star.along,
          lane: star.lane, corner: star.corner, id: star.id,
        });
        this.starMeshes.push({
          mesh, segment, along: star.along, lane: star.lane,
          corner: star.corner, id: star.id,
        });
        if (star.corner) {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.17, 0.018, 8, 28),
            this.railMat);
          ring.position.copy(world(at, 0.52));
          ring.rotation.x = Math.PI / 2.4;
          this.trackGroup.add(ring);
          this.starMeshes.push({
            mesh: ring, segment, along: star.along,
            lane: star.lane, corner: true, id: star.id,
          });
        }
      }
      if (segment.modifier && i >= snapshot.segmentIndex) {
        const entry = segmentPoint(
          segment, Math.max(0.75, segment.length / 2), 0);
        const modifier = segment.modifier;
        const texture = canvasTexture(128, (ctx) => {
          ctx.beginPath();
          ctx.arc(64, 64, 56, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(38,34,31,0.94)";
          ctx.fill();
          ctx.lineWidth = 6;
          ctx.strokeStyle = "rgba(250,246,238,0.95)";
          ctx.stroke();
          ctx.fillStyle = GLYPH_COLORS[modifier];
          ctx.font = "800 52px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(GLYPH_CHARS[modifier], 64, 68);
        });
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
          map: texture, transparent: true, depthWrite: false,
        }));
        sprite.position.copy(world(entry, 0.72));
        sprite.scale.set(0.52, 0.52, 1);
        this.trackGroup.add(sprite);
        this.glyphMeshes.push(sprite);
      }
    }
    this.rebuildFinish(snapshot);
  }

  private addSegmentMarks(
    snapshot: GameSnapshot, segment: Segment,
  ): void {
    void snapshot;
    const centre = segmentPoint(segment, segment.length / 2, 0);
    const flat = (
      width: number, length: number, color: number,
      opacity: number, lane = 0,
    ): void => {
      const at = segmentPoint(segment, segment.length / 2, lane);
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(length, width),
        new THREE.MeshBasicMaterial({
          color, transparent: true, opacity, depthWrite: false,
        }));
      mesh.quaternion.setFromAxisAngle(
        new THREE.Vector3(0, 1, 0), headingYaw(segment.heading));
      mesh.rotateX(-Math.PI / 2);
      mesh.position.copy(world(at, 0.042));
      this.trackGroup.add(mesh);
    };
    switch (segment.modifier) {
      case "slick":
        flat(segment.width, segment.length, 0xbae6fd, 0.3);
        break;
      case "lantern":
        flat(segment.width, segment.length, 0x080612, 0.45);
        break;
      case "crumbling":
        flat(segment.width, segment.length, 0xc49a6c, 0.35);
        break;
      case "tempo":
        flat(segment.width, segment.length, 0xf0a832, 0.18);
        break;
      case "fork":
        flat(0.34, segment.length, 0x140e08, 0.55);
        break;
      default:
        break;
    }
    if (segment.modifier === "portal" || segment.portalExit) {
      const along = segment.modifier === "portal"
        ? segment.length - 0.6 : 0.4;
      const at = segmentPoint(segment, along, 0);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.045, 10, 32),
        new THREE.MeshStandardMaterial({
          color: 0x9a8fe0, emissive: 0x6a5fd0,
          emissiveIntensity: 0.6, roughness: 0.35,
        }));
      ring.position.copy(world(at, 0.5));
      ring.rotation.y = headingYaw(segment.heading);
      this.trackGroup.add(ring);
    }
    void centre;
  }

  private rebuildFinish(snapshot: GameSnapshot): void {
    const key = `${snapshot.mode}:${snapshot.track.seed}:`
      + `${snapshot.phase === "complete"}`;
    if (key === this.finishKey) return;
    this.finishKey = key;
    this.disposeGroup(this.finishGroup);
    if (snapshot.mode !== "levels") return;
    const segment = snapshot.track.segments[
      snapshot.track.finishSegmentIndex];
    if (!segment) return;
    const half = segment.width / 2 - 0.04;
    const ignited = snapshot.phase === "complete";
    for (const lane of [-half, half]) {
      const at = segmentPoint(
        segment, snapshot.track.finishAlong, lane);
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 1.95, 8),
        new THREE.MeshStandardMaterial({
          color: ignited ? 0xf2c14e : 0x2a2118,
          emissive: ignited ? 0xe8a81c : 0x000000,
          emissiveIntensity: ignited ? 0.5 : 0,
          roughness: 0.5,
        }));
      post.position.copy(world(at, 0.97));
      post.castShadow = true;
      this.finishGroup.add(post);
    }
    const left = segmentPoint(
      segment, snapshot.track.finishAlong, -half);
    const right = segmentPoint(
      segment, snapshot.track.finishAlong, half);
    const bannerTexture = canvasTexture(256, (ctx) => {
      const cell = 32;
      for (let x = 0; x < 8; x += 1) {
        for (let y = 0; y < 2; y += 1) {
          ctx.fillStyle = (x + y) % 2 === 0
            ? (ignited ? "#f2c14e" : "#2a2118") : "#fffbf2";
          ctx.fillRect(x * cell, y * cell * 2, cell, cell * 2);
        }
      }
    });
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(segment.width, 0.26),
      new THREE.MeshBasicMaterial({
        map: bannerTexture, side: THREE.DoubleSide, fog: true,
      }));
    const mid = world({
      u: (left.u + right.u) / 2, v: (left.v + right.v) / 2,
    }, 1.82);
    banner.position.copy(mid);
    banner.rotation.y = headingYaw(segment.heading)
      - Math.PI / 2;
    this.finishGroup.add(banner);
    // Chequered threshold strip on the ribbon.
    const strip = new THREE.Mesh(
      new THREE.PlaneGeometry(0.3, segment.width),
      new THREE.MeshBasicMaterial({
        map: bannerTexture, transparent: true, opacity: 0.95,
      }));
    const stripAt = segmentPoint(
      segment, snapshot.track.finishAlong, 0);
    strip.quaternion.setFromAxisAngle(
      new THREE.Vector3(0, 1, 0), headingYaw(segment.heading));
    strip.rotateX(-Math.PI / 2);
    strip.position.copy(world(stripAt, 0.048));
    this.finishGroup.add(strip);
  }

  private updateFlag(snapshot: GameSnapshot): void {
    const falling = snapshot.phase === "falling"
      || snapshot.phase === "gameover";
    let base: Vec | null = null;
    if (falling && snapshot.fallAt) {
      base = snapshot.fallAt;
      const segment = snapshot.track.segments[snapshot.segmentIndex];
      if (segment) {
        const frame = framePosition(segment, snapshot.fallAt);
        if (frame.along > segment.length - segment.width / 2) {
          base = segmentPoint(segment, segment.length, 0);
        }
      }
    } else if (snapshot.fallTurnFlag !== null
      && snapshot.fallTurnFlag >= 1) {
      const segment = snapshot.track.segments[
        snapshot.fallTurnFlag - 1];
      if (segment) base = segmentPoint(segment, segment.length, 0);
    }
    const key = base
      ? `${base.u.toFixed(3)}:${base.v.toFixed(3)}:`
        + `${snapshot.heading}` : "";
    if (key === this.flagKey) {
      if (base) {
        const projected = world(base, 0).project(this.camera);
        this.flagScreen = {
          x: (projected.x * 0.5 + 0.5) * this.width,
          y: (-projected.y * 0.5 + 0.5) * this.height,
        };
      }
      return;
    }
    this.flagKey = key;
    this.disposeGroup(this.flagGroup);
    this.flagScreen = null;
    if (!base) return;
    const at = world(base, 0);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.55, 8),
      new THREE.MeshStandardMaterial({
        color: 0x2a2118, roughness: 0.5,
      }));
    pole.position.set(at.x, 0.28, at.z);
    pole.castShadow = true;
    const flagShape = new THREE.Shape();
    flagShape.moveTo(0, 0);
    flagShape.lineTo(0.52, -0.14);
    flagShape.lineTo(0, -0.3);
    flagShape.closePath();
    const flag = new THREE.Mesh(
      new THREE.ShapeGeometry(flagShape),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(
          this.palette.accent), side: THREE.DoubleSide,
      }));
    flag.position.set(at.x, 0.55, at.z);
    flag.rotation.y = headingYaw(snapshot.heading) - 0.5;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.19, 28),
      new THREE.MeshBasicMaterial({
        color: 0xfff0c4, transparent: true, opacity: 0.9,
        depthWrite: false, side: THREE.DoubleSide,
      }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(at.x, 0.055, at.z);
    this.flagGroup.add(pole, flag, ring);
    const projected = at.clone().project(this.camera);
    this.flagScreen = {
      x: (projected.x * 0.5 + 0.5) * this.width,
      y: (-projected.y * 0.5 + 0.5) * this.height,
    };
  }

  private landmarkTexture(band: number): THREE.Texture {
    const index = ((band % LANDMARK_URLS.length)
      + LANDMARK_URLS.length) % LANDMARK_URLS.length;
    let texture = this.plateTextures.get(index);
    if (!texture) {
      texture = new THREE.TextureLoader().load(
        LANDMARK_URLS[index]!);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      texture.repeat.set(1, 0.45);
      texture.offset.set(0, 0.55);
      this.plateTextures.set(index, texture);
    }
    return texture;
  }

  private updateLandmarkPlates(
    bandIndex: number,
    bandFrac: number,
    themeColor: (key: "fogTint") => THREE.Color,
  ): void {
    if (this.plateMats.length < 2) return;
    if (bandIndex !== this.plateBand) {
      this.plateBand = bandIndex;
      this.plateMats[0]!.map = this.landmarkTexture(bandIndex);
      this.plateMats[1]!.map = this.landmarkTexture(bandIndex + 1);
      this.plateMats[0]!.needsUpdate = true;
      this.plateMats[1]!.needsUpdate = true;
    }
    const plateOffsets = [1.8, 1.5, 1.7, -1.2];
    const offsetFor = (band: number) => plateOffsets[
      ((band % plateOffsets.length) + plateOffsets.length)
        % plateOffsets.length]!;
    if (this.plateMeshes[0]) {
      this.plateMeshes[0].position.x = offsetFor(bandIndex);
    }
    if (this.plateMeshes[1]) {
      this.plateMeshes[1].position.x = offsetFor(bandIndex + 1);
    }
    this.plateMats[0]!.opacity = 1;
    this.plateMats[1]!.opacity = bandFrac;
    const tint = new THREE.Color(0xffffff)
      .lerp(themeColor("fogTint"), 0.18);
    this.plateMats[0]!.color.copy(tint);
    this.plateMats[1]!.color.copy(tint);
  }

  private easePalette(
    level: number, dt: number, distanceMetres = 0,
  ): void {
    // Distance theme: band float eases toward the milestone
    // band, so 50m cross-fades amber -> blue over ~1s.
    const targetBand = Math.floor(distanceMetres / 50);
    const realDt = Math.min(0.25, Math.max(dt,
      this.ambientSeconds - this.lastAmbientForTheme));
    this.lastAmbientForTheme = this.ambientSeconds;
    const bandT = 1 - Math.exp(-realDt / 0.34);
    this.themeBandFloat +=
      (targetBand - this.themeBandFloat) * bandT;
    if (Math.abs(targetBand - this.themeBandFloat) < 0.001) {
      this.themeBandFloat = targetBand;
    }
    const bandIndex = Math.floor(this.themeBandFloat);
    const bandFrac = this.themeBandFloat - bandIndex;
    const themeFrom = DISTANCE_THEMES[
      ((bandIndex % DISTANCE_THEMES.length)
        + DISTANCE_THEMES.length) % DISTANCE_THEMES.length]!;
    const themeTo = DISTANCE_THEMES[
      (bandIndex + 1) % DISTANCE_THEMES.length]!;
    const themeColor = (
      key: "curbTop" | "curbSide" | "slabSide" | "fogTint",
    ): THREE.Color => new THREE.Color(themeFrom[key])
      .lerp(new THREE.Color(themeTo[key]), bandFrac);
    this.updateLandmarkPlates(bandIndex, bandFrac, themeColor);
    this.palette = paletteForLevel(level);
    const t = 1 - Math.exp(-dt / 0.34);
    for (const key of (Object.keys(this.palette) as
      Array<keyof Palette>)) {
      this.targetColors.get(key)!.set(this.palette[key]);
      this.colors.get(key)!.lerp(this.targetColors.get(key)!, t);
    }
    const c = (key: keyof Palette) => this.colors.get(key)!;
    this.topMat.color.set(0x767d87)
      .lerp(c("ribbonTopFar"), 0.08);
    // Slab side + curb follow the distance theme (blue at 50m).
    this.sideMat.color.copy(themeColor("slabSide"))
      .lerp(c("ribbonSideNear"), 0.1);
    this.sideMat.emissive.copy(themeColor("curbSide"))
      .multiplyScalar(0.55);
    this.railMat.color.copy(themeColor("curbTop"));
    this.railMat.emissive.copy(themeColor("curbSide"));
    this.railSideMat.color.copy(themeColor("curbSide"));
    this.railSideMat.emissive.copy(themeColor("curbSide"))
      .multiplyScalar(0.5);
    this.groundMat.color.copy(c("ridgeNear"))
      .lerp(c("paperFar"), 0.45);
    this.mountainMat.color.copy(c("ridgeFar"))
      .lerp(new THREE.Color(0x9fc8e8), 0.45);
    this.cliffMat.color.set(0xe8dccb)
      .lerp(c("ribbonSideNear"), 0.16);
    this.grassMat.color.set(0xffffff).lerp(c("spark"), 0.1);
    this.treeMat.color.set(0xffffff).lerp(c("spark"), 0.08);
    if (this.oceanMat) {
      (this.oceanMat.uniforms.deep!.value as THREE.Color)
        .set(0x1a7f96).lerp(c("spark"), 0.3);
      (this.oceanMat.uniforms.shallow!.value as THREE.Color)
        .set(0x4fd2c8).lerp(c("paperFar"), 0.18);
    }
    (this.skyMat.uniforms.top!.value as THREE.Color)
      .copy(c("paperFar")).lerp(new THREE.Color(0x6fc3ee), 0.88)
      .lerp(c("accent"), 0.14);
    (this.skyMat.uniforms.bottom!.value as THREE.Color)
      .set(0xcfe9f2).lerp(c("paper"), 0.08);
    (this.scene.fog as THREE.Fog).color.copy(c("paperFar"))
      .lerp(themeColor("fogTint"), 0.78);
    this.sunSprite.material.color.copy(c("edgeLine"));
  }

  private updateTyreTrail(snapshot: GameSnapshot): void {
    const points = [...snapshot.path.slice(-258), snapshot.ball];
    const positions = this.tyreTrailGeo
      .getAttribute("position") as THREE.BufferAttribute;
    const alphas = this.tyreTrailGeo
      .getAttribute("aAlpha") as THREE.BufferAttribute;
    const skidRecent = this.ambientSeconds - this.lastSkidAt < 1.2;
    const count = Math.min(points.length, 260);
    for (let i = 0; i < 260; i += 1) {
      const point = points[Math.min(i, count - 1)] ?? snapshot.ball;
      const next = points[Math.min(i + 1, count - 1)] ?? point;
      const prev = points[Math.max(i - 1, 0)] ?? point;
      const dirU = next.u - prev.u;
      const dirV = next.v - prev.v;
      const len = Math.hypot(dirU, dirV) || 1;
      // Perpendicular in uv space.
      const perp = { u: -dirV / len, v: dirU / len };
      const age = count - 1 - i;
      const fade = Math.max(0, 1 - age / 180);
      const width = (skidRecent && age < 30 ? 0.095 : 0.065)
        * (0.4 + 0.6 * fade);
      const left = world({
        u: point.u + perp.u * width,
        v: point.v + perp.v * width,
      }, 0.035);
      const right = world({
        u: point.u - perp.u * width,
        v: point.v - perp.v * width,
      }, 0.035);
      positions.setXYZ(i * 2, left.x, left.y, left.z);
      positions.setXYZ(i * 2 + 1, right.x, right.y, right.z);
      const alpha = (skidRecent && age < 30 ? 0.72 : 0.5)
        * fade * fade;
      alphas.setX(i * 2, alpha);
      alphas.setX(i * 2 + 1, alpha);
    }
    positions.needsUpdate = true;
    alphas.needsUpdate = true;
    this.tyreTrailGeo.setDrawRange(
      0, Math.max(0, (count - 1) * 6));
    this.tyreTrail.visible = snapshot.phase !== "ready";
  }

  draw(snapshot: GameSnapshot, dt: number, ambientSeconds = 0): void {
    this.ambientSeconds = ambientSeconds;
    const frozen = snapshot.phase === "paused";
    const stepDt = frozen ? 0 : Math.min(dt, 0.05);
    this.easePalette(
      snapshot.difficultyLevel, Math.max(dt, 0.001),
      snapshot.distanceMetres);
    this.rebuildTrack(snapshot);
    if (snapshot.phase === "complete") this.rebuildFinish(snapshot);
    this.finishAge += stepDt;
    if (!this.reducedMotion && stepDt > 0) {
      this.lean = stepSpring(this.lean, 0, 52, 9.5, stepDt);
      this.tilt = stepSpring(this.tilt,
        snapshot.heading === "u" ? -RIDER_TILT : RIDER_TILT, 34, 8.5, stepDt);
      this.suspension = stepSpring(this.suspension, 0, 84, 10, stepDt);
      this.squash = stepSpring(this.squash, 0, 96, 11, stepDt);
    }
    this.bank.multiplyScalar(Math.exp(-stepDt / 0.17));

    const ballWorld = world(snapshot.ball, 0);
    const falling = snapshot.phase === "falling"
      || snapshot.phase === "gameover";

    // Pose selection, instant swap (crossfade ghosted in 2D).
    const wanted: RiderPose = falling
      ? "sad"
      : this.riderState === "celebrate"
        || ambientSeconds < this.starPoseUntil
        ? "celebrate" : "ride";
    if (wanted !== this.pose) this.setPose(wanted);

    // Rider position: physics point is the contact patch.
    let riderPos = ballWorld.clone().add(this.bank);
    let fallAngle = 0;
    if (falling && snapshot.fallAt) {
      if (!this.fallState) {
        const exit = world(snapshot.fallAt, 0);
        const headingVel = headingVector(snapshot.heading)
          .clone().multiplyScalar(2.6);
        const perp = snapshot.heading === "u"
          ? new THREE.Vector3(0.866, 0, 0.5)
          : new THREE.Vector3(0.866, 0, -0.5);
        const outward = perp.multiplyScalar(
          snapshot.fallSide * 1.1);
        this.fallState = {
          pos: exit,
          vel: headingVel.add(outward).add(
            new THREE.Vector3(0, 0.7, 0)),
          angle: 0,
          spin: (snapshot.heading === "u" ? 1 : -1) * 2.2,
        };
      }
      const body = this.fallState;
      if (stepDt > 0 && snapshot.fallSeconds < 1.1) {
        body.vel.y -= 13 * stepDt;
        body.pos.addScaledVector(body.vel, stepDt);
        body.angle += body.spin * stepDt;
      }
      if (body.pos.y < -1.7) {
        body.pos.y = -1.7;
        if (body.vel.y < -2) body.vel.y *= -0.28;
      }
      riderPos = body.pos.clone();
      fallAngle = clamp(body.angle, -0.95, 0.95);
    } else {
      this.fallState = null;
    }

    const bob = this.reducedMotion ? 0
      : snapshot.phase === "ready"
        ? Math.sin(ambientSeconds * 2.2) * 0.045
        : snapshot.phase === "playing"
          ? Math.sin(ambientSeconds * 9) * 0.006
            + Math.sin(ambientSeconds * 47) * 0.0025
            + this.suspension.value * 0.025
          : 0;
    const leanAngle = this.reducedMotion ? 0
      : clamp(this.lean.value, -0.42, 0.42);
    const squashScale = this.reducedMotion ? 1
      : 1 + clamp(this.squash.value, -0.5, 0.5) * 0.03;
    // Ride sprite is rear view: back to camera, scarf trailing
    // left as drawn. Mirror only for heading v so the scarf
    // trails behind travel. Sad/celebrate face camera (card
    // states) and keep their drawn orientation per heading.
    // Smooth turn (Ganesh): mirror yaw interpolates through the
    // turn with smoothstep instead of snapping; the sprite
    // narrows mid-turn like a real yaw, lean rolls with it.
    this.turnAge += stepDt;
    const turnT = this.reducedMotion
      ? 1 : Math.min(1, this.turnAge / this.turnDuration);
    const turnEase = turnT * turnT * (3 - 2 * turnT);
    const turning = this.pose === "ride" && turnT < 1
      && this.turnFromMirror !== this.turnToMirror;
    // Lean pose opacity peaks mid-arc and hides the mirror
    // flip; anticipation counter-lean in the first 15%.
    const turnBump = turning
      ? Math.sin(Math.min(1, turnT * 1.08) * Math.PI) : 0;
    const mirrorSign = turnEase < 0.5
      ? this.turnFromMirror : this.turnToMirror;
    const rideMirror = mirrorSign
      * (0.84 + 0.16 * Math.abs(2 * turnEase - 1));
    const mirror = this.pose === "ride"
      ? rideMirror
      : (snapshot.heading === "v" ? -1 : 1);
    // Deterministic lean profile through the arc, speed-scaled,
    // on top of the gentler spring settle.
    const turnDir = this.turnToMirror - this.turnFromMirror;
    const profileLean = turning
      ? -turnDir * 0.5 * (this.turnSkid ? 0.34 : 0.24)
        * this.turnSpeedFactor * turnBump
        + turnDir * 0.05 * Math.max(0, 1 - turnT / 0.15)
      : 0;
    const yawArc = turning
      ? turnDir * 0.5 * 0.34 * (turnEase - 0.5) : 0;
    this.rider.position.set(
      riderPos.x, riderPos.y + RIDER_HEIGHT * 0.48 + bob,
      riderPos.z);
    this.rider.quaternion.copy(this.camera.quaternion);
    this.rider.rotateY(yawArc);
    this.rider.rotateX(clamp(this.suspension.value, -0.4, 0.4)
      * 0.06);
    this.rider.rotateZ((this.pose === "sad" ? fallAngle * 0.25
      : fallAngle) + leanAngle + profileLean
      + (this.reducedMotion
        ? (snapshot.heading === "u" ? -RIDER_TILT : RIDER_TILT)
        : this.tilt.value));
    const poseWidth = RIDER_HEIGHT / RIDER_POSE_ASPECT[this.pose];
    this.rider.scale.set(
      mirror * poseWidth * squashScale,
      RIDER_HEIGHT * (2 - squashScale), 1);
    this.riderMat.opacity = turning ? 1 - 0.92 * turnBump : 1;
    // Cross-fade lean/skid pose over the arc. Drawn travelling
    // left banked into the turn; mirror for the other heading.
    const turnPose: RiderPose = this.turnSkid ? "skid" : "lean";
    const turnTexture = this.poseTextures.get(turnPose);
    this.riderTurn.visible = turning && !!turnTexture;
    if (turning && turnTexture) {
      if (this.riderTurnMat.map !== turnTexture) {
        this.riderTurnMat.map = turnTexture;
        this.riderTurnMat.needsUpdate = true;
      }
      this.riderTurnMat.opacity = Math.min(1, turnBump * 1.6);
      this.riderTurn.position.copy(this.rider.position);
      this.riderTurn.quaternion.copy(this.camera.quaternion);
      this.riderTurn.rotateY(yawArc);
      this.riderTurn.rotateZ(profileLean * 0.35
        + leanAngle * 0.5);
      const turnWidth = RIDER_HEIGHT
        / RIDER_POSE_ASPECT[turnPose];
      // Lean pose faces left; heading v is the left turn.
      const turnMirror = snapshot.heading === "v" ? 1 : -1;
      this.riderTurn.scale.set(
        turnMirror * turnWidth, RIDER_HEIGHT, 1);
    }

    this.glossSprite.position.set(
      riderPos.x + 0.08, riderPos.y + RIDER_HEIGHT * 0.3,
      riderPos.z + 0.05);
    this.glossSprite.scale.set(0.42, 0.3, 1);
    this.rimSprite.position.set(
      riderPos.x - 0.16, riderPos.y + RIDER_HEIGHT * 0.62,
      riderPos.z - 0.05);
    this.rimSprite.scale.set(0.85, 1.0, 1);
    this.tailGlow.position.set(
      riderPos.x, riderPos.y + RIDER_HEIGHT * 0.22,
      riderPos.z + 0.08);
    this.tailGlow.scale.set(0.3, 0.22, 1);
    const glowVisible = this.pose === "ride";
    this.glossSprite.visible = glowVisible;
    this.rimSprite.visible = glowVisible;
    this.tailGlow.visible = glowVisible;
    // Contact shadow + judged point at the true position.
    const shadowAt = ballWorld;
    const shadowFade = falling
      ? Math.max(0, 1 - snapshot.fallSeconds / 0.55) : 1;
    this.contactShadow.position.set(
      shadowAt.x, 0.05, shadowAt.z);
    (this.contactShadow.material as THREE.MeshBasicMaterial)
      .opacity = 0.64 * shadowFade;
    this.shadowBlob.position.set(
      shadowAt.x + 0.42, 0.04, shadowAt.z + 0.3);
    (this.shadowBlob.material as THREE.MeshBasicMaterial).opacity =
      0.42 * shadowFade;
    this.shadowBlob.rotation.z =
      snapshot.heading === "u" ? -0.52 : 0.52;
    this.updateTyreTrail(snapshot);
    this.judgedDot.position.set(ballWorld.x, 0.05, ballWorld.z);
    this.judgedDot.visible = !falling;

    // Contact dust while riding.
    if (snapshot.phase === "playing" && stepDt > 0) {
      this.dustTimer -= stepDt;
      if (this.dustTimer <= 0) {
        this.dustTimer = 0.16;
        this.particles.push({
          pos: ballWorld.clone().add(new THREE.Vector3(0, 0.08, 0)),
          vel: headingVector(snapshot.heading).clone()
            .multiplyScalar(-0.7).setY(0.4),
          life: 0, maxLife: 0.32, size: 1,
        });
      }
    }

    // Stars bob/spin, hide taken; glyphs bob.
    for (const star of this.starMeshes) {
      const taken = star.segment.sparks
        .find((s) => s.id === star.id)?.taken ?? false;
      star.mesh.visible = !taken
        && (star.mesh.name !== "gem-glow"
          || this.perfSettings.transparency);
      if (!taken && !this.reducedMotion
        && star.mesh.name !== "gem-glow") {
        star.mesh.rotation.y += stepDt * 2.4;
        const at = segmentPoint(star.segment, star.along, star.lane);
        star.mesh.position.y = (star.mesh.name === "gem-core"
          ? 0.66 : 0.52)
          + Math.sin(ambientSeconds * 3.2 + star.id) * 0.05;
        const starWorld = world(at, 0);
        star.mesh.position.x = starWorld.x;
        star.mesh.position.z = starWorld.z;
      }
    }
    this.glyphMeshes.forEach((glyph, index) => {
      if (!this.reducedMotion) {
        glyph.position.y = 0.72
          + Math.sin(ambientSeconds * 2.6 + index) * 0.05;
      }
    });

    // Lantern dark stretches: fog closes in, rider light on.
    const current = snapshot.track.segments[snapshot.segmentIndex];
    const next = snapshot.track.segments[snapshot.segmentIndex + 1];
    const lantern = current?.modifier === "lantern"
      || next?.modifier === "lantern";
    const fog = this.scene.fog as THREE.Fog;
    const fogNear = lantern ? 7 : 24;
    const fogFar = lantern ? 30 : 95;
    fog.near = lerp(fog.near, fogNear, 0.06);
    fog.far = lerp(fog.far, fogFar, 0.06);
    this.hemi.intensity = lerp(
      this.hemi.intensity, lantern ? 0.32 : 0.72, 0.06);
    this.riderLight.intensity = lerp(
      this.riderLight.intensity, lantern ? 16 : 0, 0.08);
    this.riderLight.position.copy(
      riderPos.clone().add(new THREE.Vector3(0, 1.2, 0)));

    // Camera: iso-like, ball just below centre heading up.
    const ahead = headingVector(snapshot.heading);
    const lateralTarget = snapshot.heading === "u"
      ? -this.cam.lateral : this.cam.lateral;
    const lateralT = 1 - Math.exp(-Math.max(dt, 0.001) / 0.38);
    this.camLateral += (lateralTarget - this.camLateral) * lateralT;
    const lateral = this.camLateral;
    // Chase yaw: ease the camera azimuth behind the current
    // heading so the ridden segment steepens toward the
    // target render and the next segment shallows across.
    const yawTarget = (snapshot.heading === "u" ? -1 : 1)
      * this.cam.yawDeg * Math.PI / 180;
    const yawT = 1 - Math.exp(-Math.max(dt, 0.001) / 0.45);
    this.camYaw += (yawTarget - this.camYaw) * yawT;
    const focus = (falling && snapshot.fallAt
      ? world(snapshot.fallAt, 0) : ballWorld)
      .add(new THREE.Vector3(lateral, 0, -0.25))
      .addScaledVector(ahead,
        snapshot.phase === "playing" ? this.cam.lookahead : 1.6);
    if (!this.camReady) {
      this.camTarget.copy(focus);
      this.camReady = true;
    } else {
      const t = 1 - Math.exp(-Math.max(dt, 0.001)
        / (snapshot.phase === "playing" ? 0.16 : 0.22));
      this.camTarget.lerp(focus, t);
    }
    const portrait = this.height > this.width;
    const dist = (portrait ? this.cam.dist : this.cam.dist - 1.2)
      * (snapshot.phase === "ready" ? 0.94
        : falling || snapshot.phase === "complete" ? 1.06 : 1);
    const turnSwing = this.reducedMotion ? 0
      : Math.sin(Math.min(1, this.turnAge / this.turnDuration)
        * Math.PI) * (this.turnToMirror - this.turnFromMirror)
        * 0.12;
    const offset = new THREE.Vector3(
      Math.sin(this.camYaw) + turnSwing, this.cam.elev,
      Math.cos(this.camYaw))
      .normalize().multiplyScalar(dist);
    this.camera.position.copy(this.camTarget).add(offset);
    this.camera.lookAt(this.camTarget);

    // Backdrop follows the action; animation is calm and freezes
    // under reduced motion.
    // Parallax optic flow: backdrop follows at 97%, island
    // cutouts lag further, so depth moves against the road.
    const flow = this.reducedMotion ? 1 : 0.97;
    this.backdrop.position.set(
      this.camTarget.x * flow, 0, this.camTarget.z * flow);
    if (!this.reducedMotion) {
      this.islandCutouts.forEach((cutout, index) => {
        const base = cutout.userData.baseX as number | undefined;
        if (base !== undefined) {
          cutout.position.x = base
            - this.camTarget.x * (0.04 + index * 0.012);
        }
      });
    }
    this.sculpted?.update(
      ambientSeconds, this.camTarget, this.reducedMotion);
    if (!this.reducedMotion && stepDt > 0) {
      this.skyMat.uniforms.time!.value = ambientSeconds;
      if (this.oceanMat) {
        this.oceanMat.uniforms.time!.value = ambientSeconds;
      }
      if (this.oceanDetailMat) {
        this.oceanDetailMat.uniforms.time!.value = ambientSeconds;
      }
      if (this.oceanPhotoTex) {
        this.oceanPhotoTex.offset.x =
          (ambientSeconds * 0.004) % 1;
        this.oceanPhotoTex.offset.y =
          (ambientSeconds * 0.0025) % 1;
      }
      if (this.waterfallMat?.map) {
        this.waterfallMat.map.offset.y -= stepDt * 0.55;
      }
      for (const cloud of this.clouds) {
        cloud.position.x += stepDt * 1.6;
        if (cloud.position.x > 30) cloud.position.x = -30;
      }
      const pos = this.pollen.geometry
        .getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i += 1) {
        pos.setXYZ(i,
          this.pollenBase[i * 3]!
            + Math.sin(ambientSeconds * 0.4 + i) * 0.7,
          this.pollenBase[i * 3 + 1]!
            + Math.sin(ambientSeconds * 0.7 + i * 1.3) * 0.35,
          this.pollenBase[i * 3 + 2]!
            + Math.cos(ambientSeconds * 0.3 + i * 0.7) * 0.7);
      }
      pos.needsUpdate = true;
    }
    this.sun.position.copy(this.camTarget)
      .add(new THREE.Vector3(-11, 17, -9));
    this.sun.target.position.copy(this.camTarget);

    // Particles, rings, floaters.
    this.particles = this.particles.filter((particle) => {
      particle.life += stepDt;
      if (particle.life >= particle.maxLife) return false;
      particle.vel.y -= 5.5 * stepDt;
      particle.pos.addScaledVector(particle.vel, stepDt);
      return true;
    });
    const attr = this.particleGeo
      .getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < 300; i += 1) {
      const particle = this.particles[i];
      if (particle) {
        attr.setXYZ(i, particle.pos.x, particle.pos.y,
          particle.pos.z);
      } else {
        attr.setXYZ(i, 0, -50, 0);
      }
    }
    attr.needsUpdate = true;
    this.rings = this.rings.filter((ring) => {
      ring.age += stepDt;
      const duration = ring.tier === "perfect" ? 0.24 : 0.18;
      if (ring.age >= duration) {
        this.scene.remove(ring.mesh);
        ring.mesh.geometry.dispose();
        return false;
      }
      const scale = lerp(1, ring.tier === "perfect" ? 1.7 : 1.35,
        ring.age / duration);
      ring.mesh.scale.set(scale, scale, 1);
      (ring.mesh.material as THREE.MeshBasicMaterial).opacity =
        0.55 * (1 - ring.age / duration);
      return true;
    });
    this.floaters = this.floaters.filter((floater) => {
      floater.life += stepDt;
      floater.sprite.position.y += stepDt * 0.9;
      (floater.sprite.material as THREE.SpriteMaterial).opacity =
        Math.max(0, 1 - floater.life / 0.85);
      if (floater.life > 0.85) {
        this.scene.remove(floater.sprite);
        return false;
      }
      return true;
    });

    this.skidMarks = this.skidMarks.filter((mark) => {
      mark.life += stepDt;
      (mark.mesh.material as THREE.MeshBasicMaterial).opacity =
        0.72 * Math.max(0, 1 - mark.life / 2.6);
      if (mark.life > 2.6) {
        this.scene.remove(mark.mesh);
        mark.mesh.geometry.dispose();
        return false;
      }
      return true;
    });
    this.smoke = this.smoke.filter((puff) => {
      puff.life += stepDt;
      puff.sprite.position.addScaledVector(puff.vel, stepDt);
      const grow = 0.55 + puff.life * 1.1;
      puff.sprite.scale.set(grow, grow * 0.7, 1);
      (puff.sprite.material as THREE.SpriteMaterial).opacity =
        0.38 * Math.max(0, 1 - puff.life / 0.85);
      if (puff.life > 0.85) {
        this.scene.remove(puff.sprite);
        return false;
      }
      return true;
    });

    this.flagGroup.visible = !falling;
    this.updateFlag(snapshot);

    // Speech bubble anchor above the rider's head, shifted away
    // from the fall flag so it never eats it (reviewer P0).
    const head = riderPos.clone()
      .add(new THREE.Vector3(0, RIDER_HEIGHT * 1.18, 0))
      .project(this.camera);
    let bubbleX = (head.x * 0.5 + 0.5) * this.width;
    const bubbleY = (-head.y * 0.5 + 0.5) * this.height;
    if (falling && this.flagScreen
      && Math.abs(this.flagScreen.x - bubbleX) < 200) {
      bubbleX += bubbleX <= this.flagScreen.x ? -110 : 110;
    }
    this.bubbleAnchor = { x: bubbleX, y: bubbleY };

    this.renderer.render(this.scene, this.camera);
    const nowMs = performance.now();
    this.rig.sampleFrame(nowMs);
    if (this.perfHud && nowMs - this.perfHudAt > 250) {
      this.perfHudAt = nowMs;
      const stats = this.rig.stats();
      this.perfHud.textContent =
        `${stats.tier}${this.rig.isAuto ? " auto" : ""}`
        + ` ${stats.fps}fps ${stats.drawCalls} calls`
        + ` ${stats.triangles} tris dpr ${stats.pixelRatio}`;
    }
  }
}
