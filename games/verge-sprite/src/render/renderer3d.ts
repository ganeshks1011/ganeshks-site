// Three.js 3D renderer (Ganesh steer 2026-12-28: "3d UI. with
// animated backgrounds"). True extruded ribbon geometry with
// clean solid corner joins, soft shadows, fog, calm decluttered
// background (sky, ocean, two distant islands, six clouds),
// and the realistic plush rider as a shaded billboard
// with lean/suspension springs and a rigid-body fall tumble.
// Gameplay core is untouched: this reads the same snapshot as
// the Canvas renderer, which remains the WebGL-failure fallback.
// Lazy-loaded after first paint; see plan/FRAMEWORK.md.

import * as THREE from "three";
import {
  PerfRig, TIERS, applyShadowTier,
  type FrameStats, type QualityTierId,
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
  isSkidTurn, segmentPoint, slidingOffset, spriteContactLocal,
  stepSpring, turnPoseOpacities,
  supportZones,
  type RiderSpritePose, type Spring, type SpriteContactDebug,
} from "../systems";
import type { MascotState } from "../ui/mascot";
import riderRideUrl from "../assets/rider-left.webp";
import riderLeanUrl from "../assets/rider-lean.webp";
import riderSkidUrl from "../assets/rider-skid.webp";
import riderSadUrl from "../assets/rider-sad-rear.webp";
import riderCelebrateUrl from "../assets/rider-celebrate-rear.webp";
import asphaltUrl from "../assets/tex-asphalt2.webp";
import asphaltBumpUrl from "../assets/tex-asphalt-bump.webp";
import curbTexUrl from "../assets/tex-curb.webp";
import slabTexUrl from "../assets/tex-slab.webp";
import cutIslandUrl from "../assets/cut-island.webp";
import oceanTexUrl from "../assets/tex-ocean.webp";
import slabRockNormalUrl from "../assets/cc0-rock-normal.webp";

type RiderPose = RiderSpritePose;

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
const TURN_SLOW_SECONDS = 0.30;
const TURN_SKID_SECONDS = 0.40;
// vs3 (round 03 P0): the lean pose must actually lean. The turn
// sprite previously rotated only profileLean*0.8 (about 9deg)
// and missed the heading tilt, so mid-arc it stood upright
// while the ride pose banked 23deg: frame 2 read as frame 1
// mirrored. Now the turn sprite banks into the new heading by
// a deterministic angle peaking mid-arc, pivoting on the
// contact patch, clearly past the ride tilt on both headings.
const TURN_BANK_LEAN_RADIANS = 0.66;
const TURN_BANK_SKID_RADIANS = 0.78;
// vs4 (round-03 P0): modifier glyphs are edge signposts, not
// lane-centre discs. Screen diameter is capped in px however
// close the camera gets, they sit outside the outer curb
// (lane- is the convex side on every segment), and they fade
// out before they can reach the hero/floater at the anchor.
const GLYPH_DIAMETER_PX = [34, 34, 30, 26];
const GLYPH_EDGE_CLEARANCE_TILES = 0.26;
const GLYPH_BASE_HEIGHT = 0.52;
const GLYPH_FADE_START_TILES = 1.35;
const GLYPH_FADE_END_TILES = 0.55;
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
  // Anchored (v27, Ganesh: "screen shifts when turning"):
  // focus locked to the hero plus a constant north offset, no
  // heading-dependent focus/yaw/lateral/zoom, so the hero's
  // screen position never moves and the road flows past.
  anchored?: boolean;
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
  e: { elev: 0.50, fov: 42, dist: 12.2, yawDeg: 0,
    lookahead: 2.4, lateral: 0, anchored: true },
};
function camVariant(): CamVariant {
  const key = new URLSearchParams(window.location.search)
    .get("cam") ?? "e";
  return CAM_VARIANTS[key] ?? CAM_VARIANTS.e!;
}

// Tight-angle headings (Ganesh 2026-12-28: "Make the turns
// steeper" / "More tight angle" / "In same direction"): both
// core headings render 60 degrees apart, both travelling
// forward up-screen. Renderer-only basis; deterministic core,
// lane offset and fairness are untouched.
const HEADING_U = new THREE.Vector3(0.5, 0, -0.866);
const HEADING_V = new THREE.Vector3(-0.5, 0, -0.866);
const SKY_TOP = new THREE.Color(0x6fb3d9);
const ROAD_TINT = new THREE.Color(0x565a60);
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
  private backdrop = new THREE.Group();
  private clouds: THREE.Sprite[] = [];
  private oceanPhotoTex: THREE.Texture | null = null;
  private islandCutouts: THREE.Sprite[] = [];
  private tyreTrail: THREE.Mesh;
  private tyreTrailGeo = new THREE.BufferGeometry();
  private lastSkidAt = -Infinity;
  private lastAmbientForTheme = 0;
  private tailGlow: THREE.Sprite;
  private rig: PerfRig;
  private perfSettings: TierSettings = TIERS.balanced;
  private perfHud: HTMLDivElement | null = null;
  private perfHudAt = 0;
  private sunSprite: THREE.Sprite;

  // Standard, not Physical clearcoat: clearcoat doubles the
  // road fragment cost for a sheen envMap already gives (v26).
  private topMat = new THREE.MeshStandardMaterial({
    color: 0x716e68, roughness: 0.54, metalness: 0.0,
    envMapIntensity: 0.9,
  });
  private sideMat = new THREE.MeshStandardMaterial({
    color: 0xb8a894, roughness: 0.94,
    emissive: 0xa84e00, emissiveIntensity: 0.05, toneMapped: false,
  });
  // Yellow painted curbs: the road edge, worn paint.
  private railMat = new THREE.MeshStandardMaterial({
    color: 0xf2a11f, roughness: 0.85, metalness: 0.0,
    emissive: 0xb35c00, emissiveIntensity: 0.03, toneMapped: false,
    envMapIntensity: 0.8,
  });
  private railSideMat = new THREE.MeshStandardMaterial({
    color: 0xb84a12, roughness: 0.55, metalness: 0.02,
    emissive: 0x6e2a08, emissiveIntensity: 0.06, toneMapped: false,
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
    baseScale: THREE.Vector3;
  }> = [];
  private glyphMeshes: Array<{
    sprite: THREE.Sprite; modifier: ModifierId;
    segmentIndex: number; lane: number; at: Vec;
  }> = [];
  private glyphDebug: Array<{
    modifier: string; segmentIndex: number; lane: number;
    xPct: number; yPct: number; diameterPx: number;
    opacity: number;
  }> = [];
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
  // Last-frame camera metrics for ?dev=1 smoothness evidence:
  // hero contact patch in screen %, camera yaw/lateral state.
  private heroScreen = { xPct: 50, yPct: 65 };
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
    sprite: THREE.Sprite; life: number; text: string;
  }> = [];
  private fallState: {
    pos: THREE.Vector3; vel: THREE.Vector3;
    angle: number; spin: number; age: number;
  } | null = null;
  // vs2 end-state framing: 0 in play, eases to 1 on
  // falling/gameover/complete so the hero sits above the
  // card instead of behind it (reviewer P0).
  private endBlend = 0;
  private turnFrozen = false;
  private riderScreen = { xPct: 50, yPct: 64 };
  // vs5 contact anchoring: world position of the visible tyre
  // patch for the main and turn sprites, projected against the
  // road centreline after the camera update for evidence.
  private riderContactWorld = new THREE.Vector3();
  private turnContactWorld = new THREE.Vector3();
  private contactDebug: SpriteContactDebug = {
    pose: "ride", heading: "u",
    contactXPct: 50, contactYPct: 64,
    centrelineXPct: 50, centrelineYPct: 64,
    dxPx: 0, dyPx: 0, turnPose: "lean",
    turnDxPx: 0, turnDyPx: 0,
  };
  private turnBankRadians = 0;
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
    this.scene.fog = new THREE.Fog(0xa8d4e2, 19, 66);
    // Photoreal material set (Ganesh: "It doesn't look
    // realistic"): generated photo textures, mirror-tiled.
    const photo = (url: string, rx: number, ry: number) => {
      const tex = new THREE.TextureLoader().load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
      tex.anisotropy = 4;
      return tex;
    };
    // v34 road realism (Ganesh: more texture): generated
    // asphalt aggregate/cracks/patches, finer repeat, real
    // bump map, wet-sheen roughness, anisotropy 8 so grain
    // holds at grazing angles down the road.
    this.topMat.map = photo(asphaltUrl, 1.7, 1.7);
    this.topMat.map.wrapS = THREE.MirroredRepeatWrapping;
    this.topMat.map.wrapT = THREE.MirroredRepeatWrapping;
    this.topMat.map.anisotropy = Math.min(8,
      this.renderer.capabilities.getMaxAnisotropy());
    const asphaltBump = new THREE.TextureLoader()
      .load(asphaltBumpUrl);
    asphaltBump.wrapS = THREE.MirroredRepeatWrapping;
    asphaltBump.wrapT = THREE.MirroredRepeatWrapping;
    asphaltBump.repeat.set(1.7, 1.7);
    asphaltBump.anisotropy = Math.min(8,
      this.renderer.capabilities.getMaxAnisotropy());
    this.topMat.bumpMap = asphaltBump;
    this.topMat.bumpScale = 1.05;
    this.topMat.roughnessMap = asphaltBump;
    // Slab side: generated strata texture over the ambientCG
    // Rocks025 CC0 normal (plan/ASSETS.md), theme-tinted.
    this.sideMat.map = photo(slabTexUrl, 0.35, 0.22);
    this.sideMat.map.anisotropy = 8;
    const slabNormal = new THREE.TextureLoader()
      .load(slabRockNormalUrl);
    slabNormal.wrapS = THREE.RepeatWrapping;
    slabNormal.wrapT = THREE.RepeatWrapping;
    slabNormal.repeat.set(0.22, 0.14);
    this.sideMat.normalMap = slabNormal;
    this.sideMat.normalScale.set(0.5, 0.5);
    this.sideMat.color = new THREE.Color(0x7d7f7a);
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
    // Generated worn-paint luminance map: chips/scuffs read
    // under every distance theme tint (amber, blue at 50m).
    const curbMap = photo(curbTexUrl, 2.5, 1);
    curbMap.anisotropy = 8;
    this.railMat.map = curbMap;
    this.railSideMat.map = curbMap;
    this.railMat.bumpMap = curb;
    this.railMat.bumpScale = 0.55;
    this.railSideMat.bumpMap = curb;
    this.railSideMat.bumpScale = 0.55;
    // Worn centre dashes: alpha-eroded paint, not clean bars.
    const dashTex = canvasTexture(128, (ctx) => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 128, 128);
      ctx.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 2400; i += 1) {
        ctx.fillStyle = `rgba(0,0,0,${0.25 + Math.random() * 0.6})`;
        ctx.fillRect(Math.random() * 128, Math.random() * 128,
          1 + Math.random() * 4, 1 + Math.random() * 2);
      }
    });
    this.dashMat.map = dashTex;
    this.dashMat.opacity = 0.62;

    // Animated sky dome: living gradient, colours ease per biome.
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(0x7fb8d8) },
        bottom: { value: new THREE.Color(0xe8f3f6) },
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
    // Photo ocean foreground on a ground plane: detailed
    // water in the lower frame, one opaque draw call.
    const oceanTex = new THREE.TextureLoader().load(oceanTexUrl);
    oceanTex.colorSpace = THREE.SRGBColorSpace;
    oceanTex.wrapS = THREE.MirroredRepeatWrapping;
    oceanTex.wrapT = THREE.MirroredRepeatWrapping;
    oceanTex.repeat.set(7, 6);
    oceanTex.anisotropy = 4;
    this.oceanPhotoTex = oceanTex;
    const photoOcean = new THREE.Mesh(
      new THREE.PlaneGeometry(230, 200),
      new THREE.MeshBasicMaterial({
        map: oceanTex, color: 0xa9c8cc, fog: true, toneMapped: false,
      }));
    photoOcean.rotation.x = -Math.PI / 2;
    photoOcean.position.set(0, -8.2, -95);
    photoOcean.visible = true;
    this.backdrop.add(photoOcean);
    // v26 declutter: two distant island cutouts only, low and
    // far, framing without competing with road + Cookie.
    const cutout = (url: string) => {
      const tex = new THREE.TextureLoader().load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    };
    const islandTex = cutout(cutIslandUrl);
    for (const [x, y, z, w, mirror] of [
      [-13, -2.2, -34, 9, 1], [13.5, -2.6, -36, 9, -1],
    ] as const) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: islandTex, transparent: true, alphaTest: 0.08,
        opacity: 0.8, depthWrite: false, fog: false,
      }));
      sprite.position.set(x, y, z);
      sprite.scale.set(mirror * w, w * (647 / 512), 1);
      sprite.renderOrder = 1;
      sprite.userData.baseX = sprite.position.x;
      this.islandCutouts.push(sprite);
      this.backdrop.add(sprite);
    }

    // v26: six calm clouds total (was 38 sprites of overdraw).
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
    for (const [x, y, z, scale, opacity] of [
      [-18, 8, -34, 13, 0.4], [16, 9.5, -38, 15, 0.38],
      [-4, 11, -44, 17, 0.34], [24, 6.5, -28, 10, 0.36],
      [-9, -3.5, -20, 9, 0.3], [10, -4, -22, 10, 0.3],
    ] as const) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: cloudTexture, transparent: true, opacity,
        depthWrite: false, fog: false,
      }));
      sprite.position.set(x, y, z);
      sprite.scale.set(scale, scale * 0.4, 1);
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
      map: sunTexture, transparent: true, opacity: 0.55,
      depthWrite: false, fog: false,
    }));
    this.sunSprite.position.set(19, 12, -30);
    this.sunSprite.scale.set(15, 15, 1);
    this.backdrop.add(this.sunSprite);
    this.scene.add(this.backdrop);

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
    this.shadowBlob.scale.set(2.5, 0.66, 1);
    this.shadowBlob.renderOrder = 4;
    this.scene.add(this.shadowBlob);
    // Tight contact ellipse at the true contact patch: this is
    // what grounds Cookie (council P0, all four judges).
    this.contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: blobTexture, transparent: true,
        opacity: 0.68, depthWrite: false,
        side: THREE.DoubleSide,
      }));
    this.contactShadow.rotation.set(-Math.PI / 2, 0, 0);
    this.contactShadow.position.y = 0.05;
    this.contactShadow.scale.set(1.4, 0.85, 1);
    this.contactShadow.renderOrder = 5;
    this.scene.add(this.contactShadow);
    // Tail-light glow only (v26 declutter: gloss/rim/shaft
    // sprites removed, three additive overdraw layers gone).
    const glowTex = canvasTexture(128, (ctx) => {
      const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
      grad.addColorStop(0, "rgba(255,255,255,0.9)");
      grad.addColorStop(0.4, "rgba(255,255,255,0.28)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    });
    this.tailGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0xff5a4d, transparent: true,
      opacity: 0.45, depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    this.tailGlow.renderOrder = 7;
    this.scene.add(this.tailGlow);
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
            gl_FragColor = vec4(0.04, 0.04, 0.05, vAlpha * 0.55); }`,
      }));
    this.tyreTrail.frustumCulled = false;
    this.tyreTrail.renderOrder = 2;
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
      // v26: step down after one bad 400ms window, not ~2s of
      // waiting at low fps (Ganesh: framerate makes users wait).
      governor: {
        windowMs: 400, badWindowsToStepDown: 1,
        slowFrameMs: 18, cooldownMs: 2500,
      },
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
    // Fast tier: no shadow map pass at all; contact + cast
    // blob shadows carry grounding (v26 framerate).
    const shadows = settings.id !== "fast";
    this.sun.castShadow = shadows;
    if (this.renderer.shadowMap.enabled !== shadows) {
      this.renderer.shadowMap.enabled = shadows;
      this.scene.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          const mats = Array.isArray(node.material)
            ? node.material : [node.material];
          mats.forEach((m) => { m.needsUpdate = true; });
        }
      });
    }
    const env = settings.envIntensity / TIERS.balanced.envIntensity;
    this.topMat.envMapIntensity = 1.25 * env;
    this.railMat.envMapIntensity = 0.8 * env;
    this.railSideMat.envMapIntensity = 0.5 * env;
    this.clouds.forEach((cloud, index) => {
      cloud.visible = settings.transparency && index < 6;
    });
    this.islandCutouts.forEach((cutout) => {
      cutout.visible = settings.id !== "fast";
    });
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
    this.camera.fov = this.width / this.height > 0.6
      ? this.cam.fov - 7 : this.cam.fov;
    this.camera.updateProjectionMatrix();
    // vs2: island cutouts clip into cliff fragments at the
    // letterbox column corners on wide aspect; portrait only.
    const portraitAspect = this.width / this.height <= 0.6;
    for (const cutout of this.islandCutouts) {
      cutout.visible = portraitAspect;
    }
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

  /** Debug/e2e: hero screen anchor + camera shift state. */
  debugCamera(): {
    heroXPct: number; heroYPct: number;
    camYawDeg: number; camLateral: number;
  } {
    return {
      heroXPct: this.heroScreen.xPct,
      heroYPct: this.heroScreen.yPct,
      camYawDeg: this.camYaw * 180 / Math.PI,
      camLateral: this.camLateral,
    };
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
    this.camLateral = -this.cam.lateral;
    this.camYaw = 0;
    this.turnAge = Infinity;
    this.turnFromMirror = -1;
    this.turnToMirror = -1;
    this.endBlend = 0;
    this.turnFrozen = false;
  }

  /** Dev evidence: freeze the turn arc at t01 of its span. */
  freezeTurnArc(t01: number): void {
    this.turnFrozen = true;
    this.turnAge = Math.min(1, Math.max(0, t01))
      * this.turnDuration;
  }

  resumeTurnArc(): void {
    this.turnFrozen = false;
  }

  /** Debug/e2e: turn-arc state + rider screen position. */
  debugTurn(): {
    turnT: number; turnPose: string; turnOpacity: number;
    riderXPct: number; riderYPct: number;
    bankDeg: number; rideOpacity: number;
    floaterCount: number; floaterTexts: string[];
    contact: SpriteContactDebug;
    glyphs: Array<{
      modifier: string; segmentIndex: number; lane: number;
      xPct: number; yPct: number; diameterPx: number;
      opacity: number;
    }>;
  } {
    return {
      turnT: Math.min(1, this.turnAge / this.turnDuration),
      turnPose: this.turnSkid ? "skid" : "lean",
      turnOpacity: this.riderTurn.visible
        ? this.riderTurnMat.opacity : 0,
      riderXPct: this.riderScreen.xPct,
      riderYPct: this.riderScreen.yPct,
      bankDeg: this.turnBankRadians * 180 / Math.PI,
      rideOpacity: this.riderMat.opacity,
      floaterCount: this.floaters.length,
      floaterTexts: this.floaters.map((f) => f.text),
      contact: this.contactDebug,
      glyphs: this.glyphDebug,
    };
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

  floatText(at: Vec, text: string, color: string,
    scale = 1): void {
    const canvas = document.createElement("canvas");
    canvas.width = 384;
    canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    ctx.font = "800 64px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.strokeStyle = "rgba(255,251,242,0.92)";
    ctx.lineWidth = 10;
    // vs4: streak labels ("Perfect x2 +2") are longer; shrink
    // the font to fit the canvas instead of clipping, and
    // widen the sprite so glyphs keep their size.
    const textWidth = ctx.measureText(text).width;
    const fit = Math.min(1, 356 / Math.max(1, textWidth));
    if (fit < 1) {
      ctx.font = `800 ${Math.round(64 * fit)}px `
        + "system-ui, sans-serif";
    }
    ctx.strokeText(text, 192, 64);
    ctx.fillText(text, 192, 64);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture, transparent: true, depthWrite: false,
    }));
    sprite.position.copy(world(at, 1.25));
    const widen = Math.min(1.45,
      Math.max(1, textWidth / 240));
    sprite.scale.set(
      1.35 * scale * widen, 0.45 * scale, 1);
    // One label of each family at a time: "Perfect +1" and
    // "Perfect x2 +2" must not stack (vs4 capture caught it).
    const family = text.split(" ")[0];
    this.floaters = this.floaters.filter((floater) => {
      if (floater.text.split(" ")[0] !== family) return true;
      this.scene.remove(floater.sprite);
      return false;
    });
    this.scene.add(sprite);
    this.floaters.push({ sprite, life: 0, text });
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
      this.bank.copy(old.multiplyScalar(skid ? 0.12 : 0.03));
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

  // Skid mark on the asphalt + tyre smoke at the rear wheel.
  // vs3 (round 03 P0): one tapered, faded arc following the
  // turn path (old heading into new heading through the
  // corner), widest/darkest at the apex and feathering to
  // nothing at both ends, instead of two straight black
  // planks laid across the road edge.
  private addSkid(at: Vec, headingAfter: Heading): void {
    const oldHeading: Heading = headingAfter === "u" ? "v" : "u";
    const back = headingVector(oldHeading);
    const fwd = headingVector(headingAfter);
    const centre = world(at, 0);
    const segments = 14;
    const positions: number[] = [];
    const alphas: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= segments; i += 1) {
      const t = i / segments;
      // Quadratic arc: 0.6 tiles behind the corner along the
      // old heading, through the corner, 0.5 ahead on the new.
      // vs4 (round-03 P1): a tyre mark, not a hole: half the
      // ribbon width and opacity of vs3, shorter arc.
      const a = (1 - t) * (1 - t);
      const b = 2 * (1 - t) * t;
      const c = t * t;
      const px = centre.x
        + a * (-back.x * 0.6) + c * (fwd.x * 0.5);
      const pz = centre.z
        + a * (-back.z * 0.6) + c * (fwd.z * 0.5);
      void b;
      // Tangent of the arc for the ribbon perpendicular.
      const tx = -2 * (1 - t) * (-back.x * 0.6)
        + 2 * t * (fwd.x * 0.5);
      const tz = -2 * (1 - t) * (-back.z * 0.6)
        + 2 * t * (fwd.z * 0.5);
      const len = Math.hypot(tx, tz) || 1;
      const taper = Math.sin(Math.PI * Math.min(1,
        Math.max(0, t))) ** 0.45;
      const halfWidth = 0.045 * taper;
      const nx = -tz / len;
      const nz = tx / len;
      positions.push(
        px + nx * halfWidth, 0.05, pz + nz * halfWidth,
        px - nx * halfWidth, 0.05, pz - nz * halfWidth);
      const alpha = 0.5 * taper;
      alphas.push(alpha, alpha);
      if (i < segments) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2,
          base + 1, base + 3, base + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position",
      new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("aAlpha",
      new THREE.Float32BufferAttribute(alphas, 1));
    geo.setIndex(indices);
    const mark = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: "attribute float aAlpha;"
        + "varying float vAlpha;"
        + "void main(){ vAlpha=aAlpha;"
        + " gl_Position=projectionMatrix*modelViewMatrix"
        + "*vec4(position,1.0); }",
      fragmentShader: "varying float vAlpha;"
        + "uniform float uFade;"
        + "void main(){ gl_FragColor="
        + "vec4(0.05,0.055,0.07,vAlpha*uFade); }",
      uniforms: { uFade: { value: 1 } },
    }));
    mark.renderOrder = 3;
    mark.frustumCulled = false;
    this.scene.add(mark);
    this.skidMarks.push({ mesh: mark, life: 0 });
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
    for (let i = 0; i < 8; i += 1) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this.smokeTexture, transparent: true,
        opacity: 0.28, depthWrite: false,
      }));
      const back = 0.18 + (i % 4) * 0.12;
      const behind = headingAfter === "u"
        ? { u: at.u, v: at.v - back } : { u: at.u - back, v: at.v };
      sprite.position.copy(world(behind, 0.2));
      sprite.scale.set(0.38, 0.27, 1);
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
    const from = Math.max(0, snapshot.segmentIndex - 2);
    const to = Math.min(segments.length - 1,
      snapshot.segmentIndex + 10);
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

    // Yellow edge paint: flush painted strip along both road
    // edges, mitred by the union boundary chains. Ganesh:
    // "the road should not be blocked" - no raised curb wall,
    // rider path open, fall-off still reads from slab side.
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
          new THREE.Vector3(mid.x, -0.004, mid.z), quat,
          new THREE.Vector3(length + 0.02, 0.014, 0.07),
        ));
        curbTopMatrices.push(new THREE.Matrix4().compose(
          new THREE.Vector3(mid.x, 0.008, mid.z), quat,
          new THREE.Vector3(length + 0.02, 0.008, 0.045),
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
      curbs.castShadow = false;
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
        along += 0.72) {
        const at = segmentPoint(segment, along, 0);
        const dashQuat = new THREE.Quaternion()
          .setFromAxisAngle(new THREE.Vector3(0, 1, 0),
            headingYaw(segment.heading)).multiply(flatQuat);
        dashMatrices.push(new THREE.Matrix4().compose(
          world(at, 0.045), dashQuat,
          new THREE.Vector3(0.34, 0.07, 1),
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
      const gemAhead = i - snapshot.segmentIndex;
      for (const star of segment.sparks) {
        // vs2: no distant gem pile on far corners (P1).
        if (gemAhead > 4) continue;
        const gemScale = gemAhead <= 1 ? 1 : gemAhead === 2
          ? 0.8 : gemAhead === 3 ? 0.6 : 0.45;
        const mesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(star.corner ? 0.13 : 0.1),
          new THREE.MeshStandardMaterial({
            color: 0xffe27a, emissive: 0xcc8800,
            emissiveIntensity: 0.75, roughness: 0.18, toneMapped: false,
            metalness: 0.55,
            envMapIntensity: 1.4 * this.perfSettings.envIntensity
              / TIERS.balanced.envIntensity,
            flatShading: true,
          }));
        const at = segmentPoint(segment, star.along, star.lane);
        mesh.position.copy(world(at, 0.3));
        mesh.scale.set(gemScale, 1.15 * gemScale, gemScale);
        this.trackGroup.add(mesh);
        this.starMeshes.push({
          mesh, segment, along: star.along,
          lane: star.lane, corner: star.corner, id: star.id,
          baseScale: mesh.scale.clone(),
        });
        // Dark outline shell + white core tip: gems must not
        // camouflage against the curb (council, colour-blind).
        const outline = new THREE.Mesh(
          new THREE.OctahedronGeometry(star.corner ? 0.13 : 0.1),
          new THREE.MeshBasicMaterial({
            color: 0x2a1a05, side: THREE.BackSide,
          }));
        outline.position.copy(world(at, 0.3));
        outline.scale.set(
          1.22 * gemScale, 1.4 * gemScale, 1.22 * gemScale);
        outline.name = "gem-outline";
        this.trackGroup.add(outline);
        this.starMeshes.push({
          mesh: outline, segment, along: star.along,
          lane: star.lane, corner: star.corner, id: star.id,
          baseScale: outline.scale.clone(),
        });
        if (star.corner) {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.13, 0.015, 8, 28),
            this.railMat);
          ring.position.copy(world(at, 0.3));
          ring.rotation.x = Math.PI / 2.4;
          ring.scale.setScalar(gemScale);
          this.trackGroup.add(ring);
          this.starMeshes.push({
            mesh: ring, segment, along: star.along,
            lane: star.lane, corner: true, id: star.id,
            baseScale: ring.scale.clone(),
          });
        }
      }
      if (segment.modifier && i >= snapshot.segmentIndex
        && i <= snapshot.segmentIndex + 3) {
        // vs4 P0: glyph outside the outer curb at segment
        // entry, never on the lane centreline, never over the
        // centre gem or the judged corner. Screen size is
        // capped per-frame in draw(); this is only a seed.
        const lane = -(segment.width / 2
          + GLYPH_EDGE_CLEARANCE_TILES);
        const entry = segmentPoint(segment, 0.65, lane);
        const modifier = segment.modifier;
        const texture = canvasTexture(128, (ctx) => {
          ctx.beginPath();
          ctx.arc(64, 64, 56, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(38,34,31,0.9)";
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
        sprite.position.copy(world(entry, GLYPH_BASE_HEIGHT));
        sprite.scale.set(0.3, 0.3, 1);
        sprite.renderOrder = 6;
        this.trackGroup.add(sprite);
        this.glyphMeshes.push({
          sprite, modifier, segmentIndex: segment.index,
          lane, at: entry,
        });
      }
    }
    this.rebuildFinish(snapshot);
  }

  // Thin paint strip angled in the road plane (wind gusts):
  // length runs diagonally forward toward the push side.
  private flatAngled(
    segment: Segment, width: number, length: number,
    color: number, opacity: number, lane: number,
    along: number, angleRadians: number,
  ): void {
    const at = segmentPoint(segment, along, lane);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(length, width),
      new THREE.MeshBasicMaterial({
        color, transparent: true, opacity, depthWrite: false,
      }));
    mesh.quaternion.setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      headingYaw(segment.heading) + angleRadians);
    mesh.rotateX(-Math.PI / 2);
    mesh.position.copy(world(at, 0.043));
    mesh.renderOrder = 2;
    this.trackGroup.add(mesh);
  }

  private addSegmentMarks(
    snapshot: GameSnapshot, segment: Segment,
  ): void {
    void snapshot;
    // vs3 wedge fix: overlay rectangles used to span the full
    // segment length and width, so their corners flapped past
    // the mitred corner union as a wide triangular wedge over
    // the notch (round-02 L100 shot). Inset every overlay by
    // half the road width at both ends and keep it inside the
    // curbs, so marks read as paint on the segment, never as
    // geometry.
    const insetLength = Math.max(
      0.4, segment.length - segment.width);
    const flat = (
      width: number, length: number, color: number,
      opacity: number, lane = 0, along = segment.length / 2,
    ): void => {
      const at = segmentPoint(segment, along, lane);
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(length, width),
        new THREE.MeshBasicMaterial({
          color, transparent: true, opacity, depthWrite: false,
        }));
      mesh.quaternion.setFromAxisAngle(
        new THREE.Vector3(0, 1, 0), headingYaw(segment.heading));
      mesh.rotateX(-Math.PI / 2);
      mesh.position.copy(world(at, 0.042));
      mesh.renderOrder = 2;
      this.trackGroup.add(mesh);
    };
    const innerWidth = segment.width * 0.92;
    switch (segment.modifier) {
      case "slick":
        flat(innerWidth, insetLength, 0xbae6fd, 0.3);
        break;
      case "lantern": {
        // Visible tell before it bites: dark stretch with
        // glowing amber edges (round-02 P1: plain daylight).
        flat(innerWidth, insetLength, 0x080612, 0.62);
        const edgeLane = segment.width / 2 - 0.07;
        flat(0.07, insetLength, 0xf2c14e, 0.95, -edgeLane);
        flat(0.07, insetLength, 0xf2c14e, 0.95, edgeLane);
        break;
      }
      case "wind": {
        // vs4 (round-03 P2): diagonal gust streaks angled
        // forward toward the push side, staggered across the
        // lane. The vs3 transverse bars read as a crosswalk.
        const push = Math.sign(segment.variant || 1);
        for (let i = 0; i < 5; i += 1) {
          const along = segment.length
            * (0.16 + i * 0.17);
          const lane = -push * segment.width * 0.28
            + push * i * segment.width * 0.11;
          this.flatAngled(segment, 0.045, 0.52, 0xeaf6fb,
            0.6, lane, along, push * 0.62);
          this.flatAngled(segment, 0.03, 0.34, 0xeaf6fb,
            0.42, lane + push * 0.16, along + 0.2,
            push * 0.62);
        }
        break;
      }
      case "crumbling":
        flat(innerWidth, insetLength, 0xc49a6c, 0.35);
        break;
      case "tempo":
        flat(innerWidth, insetLength, 0xf0a832, 0.18);
        break;
      case "fork":
        flat(0.34, insetLength, 0x140e08, 0.55);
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
        new THREE.CylinderGeometry(0.055, 0.055, 1.95, 10),
        new THREE.MeshStandardMaterial({
          color: 0x2a2118,
          emissive: ignited ? 0xe8a81c : 0x000000,
          emissiveIntensity: ignited ? 0.22 : 0,
          roughness: 0.5,
        }));
      post.position.copy(world(at, 0.97));
      post.castShadow = true;
      this.finishGroup.add(post);
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 14, 10),
        new THREE.MeshStandardMaterial({
          color: 0xf2c14e, emissive: 0xe8a81c,
          emissiveIntensity: ignited ? 0.65 : 0.25,
          roughness: 0.35,
        }));
      cap.position.copy(world(at, 1.98));
      this.finishGroup.add(cap);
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
    void bandIndex;
    this.palette = paletteForLevel(level);
    const t = 1 - Math.exp(-dt / 0.34);
    for (const key of (Object.keys(this.palette) as
      Array<keyof Palette>)) {
      this.targetColors.get(key)!.set(this.palette[key]);
      this.colors.get(key)!.lerp(this.targetColors.get(key)!, t);
    }
    const c = (key: keyof Palette) => this.colors.get(key)!;
    this.topMat.color.copy(ROAD_TINT)
      .lerp(c("ribbonTopFar"), 0.35);
    // Slab side + curb follow the distance theme (blue at 50m).
    this.sideMat.color.copy(themeColor("slabSide"));
    this.sideMat.emissive.copy(themeColor("curbSide"))
      .multiplyScalar(0.55);
    this.railMat.color.copy(themeColor("curbTop"));
    this.railMat.emissive.copy(themeColor("curbSide"));
    this.railSideMat.color.copy(themeColor("curbSide"));
    this.railSideMat.emissive.copy(themeColor("curbSide"))
      .multiplyScalar(0.5);
    (this.skyMat.uniforms.top!.value as THREE.Color)
      .copy(c("paperFar")).lerp(SKY_TOP, 0.55);
    (this.skyMat.uniforms.bottom!.value as THREE.Color)
      .copy(themeColor("fogTint"));
    (this.scene.fog as THREE.Fog).color
      .copy(themeColor("fogTint"));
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
      const width = (skidRecent && age < 30 ? 0.05 : 0.04)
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
      const alpha = (skidRecent && age < 30 ? 0.4 : 0.28)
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

  // Place a pose billboard so its measured tyre-patch contact
  // point (systems/rider RIDER_SPRITE_CONTACT) lands exactly on
  // the target world point, whatever the mirror, tilt/bank,
  // yaw or squash. The plane centre is derived from the
  // contact, never the other way round: rotating about the
  // centre swung the wheel 0.233 world units off the road
  // centreline on the ride pose (vs5 root cause). Returns the
  // contact world position for evidence projection.
  private placeOnContact(
    mesh: THREE.Mesh,
    pose: RiderPose,
    target: THREE.Vector3,
    scaleX: number,
    scaleY: number,
  ): THREE.Vector3 {
    mesh.scale.set(scaleX, scaleY, 1);
    const local = spriteContactLocal(pose);
    const offset = new THREE.Vector3(
      local.x * scaleX, local.y * scaleY, 0)
      .applyQuaternion(mesh.quaternion);
    mesh.position.copy(target).sub(offset);
    return mesh.position.clone().add(offset);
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
        snapshot.heading === "u" ? -RIDER_TILT : RIDER_TILT, 72, 13, stepDt);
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
      : snapshot.phase === "complete"
        || this.riderState === "celebrate"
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
          .clone().multiplyScalar(0.7);
        const perp = snapshot.heading === "u"
          ? new THREE.Vector3(0.866, 0, 0.5)
          : new THREE.Vector3(0.866, 0, -0.5);
        const outward = perp.multiplyScalar(
          snapshot.fallSide * 0.3);
        this.fallState = {
          pos: exit,
          vel: headingVel.add(outward).add(
            new THREE.Vector3(0, 0.35, 0)),
          angle: 0,
          spin: (snapshot.heading === "u" ? 1 : -1) * 0.9,
          age: 0,
        };
      }
      const body = this.fallState;
      // vs2: local fall age caps integration at settle.
      // snapshot.fallSeconds freezes in gameover, so the
      // old "< 1.1" test integrated forever and the sad
      // hero sailed off screen (reviewer P0).
      if (stepDt > 0 && body.age < 0.65) {
        body.age += stepDt;
        body.vel.y -= 7.5 * stepDt;
        body.pos.addScaledVector(body.vel, stepDt);
        body.angle += body.spin * stepDt;
      }
      if (body.pos.y < -0.62) {
        body.pos.y = -0.62;
        body.vel.y = 0;
      }
      riderPos = body.pos.clone();
      fallAngle = clamp(body.angle, -0.4, 0.4);
    } else {
      this.fallState = null;
    }

    const celebrating = snapshot.phase === "complete";
    const bob = this.reducedMotion ? 0
      : celebrating
        // vs4 P2: celebrate must not read as ride-from-behind:
        // a clear bounce, bigger and upright below.
        ? Math.abs(Math.sin(ambientSeconds * 5.2)) * 0.09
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
    if (!this.turnFrozen) this.turnAge += stepDt;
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
    // on top of the gentler spring settle. vs3: bank sign is the
    // new heading's tilt sign (u banks clockwise/negative, v
    // counter-clockwise/positive); the old profileLean sign
    // opposed the tilt and cancelled it mid-arc.
    const turnDir = this.turnToMirror - this.turnFromMirror;
    const bankSign = snapshot.heading === "u" ? -1 : 1;
    const profileLean = turning
      ? bankSign * (this.turnSkid ? 0.4 : 0.3)
        * turnBump
        - bankSign * 0.05 * Math.max(0, 1 - turnT / 0.15)
      : 0;
    // Turn-sprite bank: peaks mid-arc well past the 0.4rad ride
    // tilt, so the lean silhouette differs at a glance.
    const bankAngle = turning
      ? bankSign * (this.turnSkid
          ? TURN_BANK_SKID_RADIANS : TURN_BANK_LEAN_RADIANS)
        * (0.85 + 0.15 * this.turnSpeedFactor) * turnBump
      : 0;
    this.turnBankRadians = bankAngle;
    const yawArc = turning
      ? turnDir * 0.5 * 0.34 * (turnEase - 0.5) : 0;
    const heroScale = celebrating ? 1.32 : 1;
    // Contact target: physics point (road centreline) plus bob
    // lift. The sprite centre is derived from it below. The
    // bank step-out no longer translates the sprite: it moved
    // the tyre patch up to 0.12 world units (6.6px at 390px)
    // off the centreline mid-skid, against the zero-drift
    // anchor criterion; the bank rotation alone carries the
    // step-out read now. Falling keeps the body position.
    const contactTarget = (falling ? riderPos : ballWorld)
      .clone();
    contactTarget.y += bob;
    this.rider.quaternion.copy(this.camera.quaternion);
    this.rider.rotateY(yawArc);
    this.rider.rotateX(clamp(this.suspension.value, -0.4, 0.4)
      * 0.06);
    this.rider.rotateZ(celebrating
      ? Math.sin(ambientSeconds * 5.2) * 0.05
      : (this.pose === "sad" ? fallAngle * 0.25
        : fallAngle) + leanAngle + profileLean
        + (this.reducedMotion
          ? (snapshot.heading === "u" ? -RIDER_TILT : RIDER_TILT)
          : this.tilt.value));
    const poseWidth = RIDER_HEIGHT / RIDER_POSE_ASPECT[this.pose];
    this.riderContactWorld = this.placeOnContact(
      this.rider, this.pose, contactTarget,
      mirror * poseWidth * squashScale * heroScale,
      RIDER_HEIGHT * (2 - squashScale) * heroScale);
    // vs4 P1: single-silhouette opacity curve (systems/rider).
    const opacities = turning
      ? turnPoseOpacities(turnT) : { ride: 1, turn: 0 };
    this.riderMat.opacity = opacities.ride;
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
      this.riderTurnMat.opacity = opacities.turn;
      // Same contact target as the ride pose, with the lean/
      // skid texture's own measured contact point: the cross-
      // fade shares one tyre patch on the centreline while the
      // centre swings with the bank. The old pivot compensation
      // assumed a bottom-centre contact and left the lean wheel
      // 0.174 and the skid wheel 0.229 world units off centre.
      this.riderTurn.quaternion.copy(this.camera.quaternion);
      this.riderTurn.rotateY(yawArc);
      this.riderTurn.rotateZ(bankAngle + leanAngle * 0.25);
      const turnWidth = RIDER_HEIGHT
        / RIDER_POSE_ASPECT[turnPose];
      // Lean pose faces left; heading v is the left turn.
      const turnMirror = snapshot.heading === "v" ? 1 : -1;
      this.turnContactWorld = this.placeOnContact(
        this.riderTurn, turnPose, contactTarget,
        turnMirror * turnWidth * 0.94, RIDER_HEIGHT * 1.04);
    }

    // Sprite hero (fork point): pre-rendered multi-pose Cookie
    // billboard is THE hero here. Ride pose mirrors per heading,
    // lean/skid cross-fade through the turn arc above, sad on
    // fall, celebrate on finish/star. No GLB load.
    this.rider.visible = true;
    this.tailGlow.position.set(
      contactTarget.x, contactTarget.y + RIDER_HEIGHT * 0.22,
      contactTarget.z + 0.08);
    this.tailGlow.scale.set(0.3, 0.22, 1);
    this.tailGlow.visible = this.pose === "ride";
    // Contact shadow + judged point at the true position.
    const shadowAt = ballWorld;
    const shadowFade = falling
      ? Math.max(0, 1 - snapshot.fallSeconds / 0.55) : 1;
    this.contactShadow.position.set(
      shadowAt.x, 0.05, shadowAt.z);
    (this.contactShadow.material as THREE.MeshBasicMaterial)
      .opacity = 0.95 * shadowFade;
    this.shadowBlob.position.set(
      shadowAt.x + 0.42, 0.04, shadowAt.z + 0.3);
    (this.shadowBlob.material as THREE.MeshBasicMaterial).opacity =
      0.55 * shadowFade;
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
      star.mesh.visible = !taken;
      if (!taken && !this.reducedMotion) {
        star.mesh.rotation.y += stepDt * 2.4;
        const at = segmentPoint(star.segment, star.along, star.lane);
        star.mesh.position.y = 0.36
          + Math.sin(ambientSeconds * 3.2 + star.id) * 0.03;
        const starWorld = world(at, 0);
        star.mesh.position.x = starWorld.x;
        star.mesh.position.z = starWorld.z;
      }
    }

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

    // Camera. Anchored (default): focus is the hero plus a
    // constant north offset, set directly every frame with no
    // lag, yaw, lateral flip or phase zoom. The hero contact
    // patch therefore sits at one screen position through
    // every turn; only the road moves, ZigZag-style. Legacy
    // chase variants (?cam=a|b|c|d) keep the v25 behaviour
    // for A/B: heading-dependent focus jumped sideways at
    // each turn and the lagged target swung the screen.
    const portrait = this.height > this.width;
    let dist = portrait ? this.cam.dist : this.cam.dist - 1.2;
    let turnSwing = 0;
    // End-state framing eases in on fall/complete and out
    // on restart; play anchor is untouched at blend 0.
    const endTarget = falling || snapshot.phase === "complete"
      ? 1 : 0;
    const endRate = Math.min(dt, 0.1) / 0.3;
    this.endBlend += clamp(
      endTarget - this.endBlend, -endRate, endRate);
    if (this.cam.anchored) {
      this.camYaw = 0;
      this.camLateral = 0;
      const anchor = falling && snapshot.fallAt
        ? world(snapshot.fallAt, 0) : ballWorld;
      // Desktop letterbox aspect sat at y 66.9; a shorter
      // lookahead lifts the anchor to ~64 like mobile.
      const baseLookahead = this.width / this.height > 0.6
        ? this.cam.lookahead - 0.42 : this.cam.lookahead;
      const lookahead = baseLookahead - 1.85 * this.endBlend;
      dist += 0.7 * this.endBlend;
      this.camTarget.set(
        anchor.x, 0, anchor.z - lookahead);
      this.camReady = true;
    } else {
      const ahead = headingVector(snapshot.heading);
      const lateralTarget = snapshot.heading === "u"
        ? -this.cam.lateral : this.cam.lateral;
      const lateralT = 1 - Math.exp(-Math.max(dt, 0.001) / 0.38);
      this.camLateral += (lateralTarget - this.camLateral)
        * lateralT;
      const yawTarget = (snapshot.heading === "u" ? -1 : 1)
        * this.cam.yawDeg * Math.PI / 180;
      const yawT = 1 - Math.exp(-Math.max(dt, 0.001) / 0.45);
      this.camYaw += (yawTarget - this.camYaw) * yawT;
      const focus = (falling && snapshot.fallAt
        ? world(snapshot.fallAt, 0) : ballWorld)
        .add(new THREE.Vector3(this.camLateral, 0, -0.25))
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
      dist *= snapshot.phase === "ready" ? 0.94
        : falling || snapshot.phase === "complete" ? 1.06 : 1;
      turnSwing = this.reducedMotion ? 0
        : Math.sin(Math.min(1, this.turnAge / this.turnDuration)
          * Math.PI) * (this.turnToMirror - this.turnFromMirror)
          * 0.12;
    }
    const offset = new THREE.Vector3(
      Math.sin(this.camYaw) + turnSwing, this.cam.elev,
      Math.cos(this.camYaw))
      .normalize().multiplyScalar(dist);
    this.camera.position.copy(this.camTarget).add(offset);
    this.camera.lookAt(this.camTarget);
    const heroProjected = ballWorld.clone().project(this.camera);
    this.heroScreen = {
      xPct: (heroProjected.x * 0.5 + 0.5) * 100,
      yPct: (-heroProjected.y * 0.5 + 0.5) * 100,
    };
    const riderProjected = riderPos.clone().project(this.camera);
    this.riderScreen = {
      xPct: (riderProjected.x * 0.5 + 0.5) * 100,
      yPct: (-riderProjected.y * 0.5 + 0.5) * 100,
    };
    // vs5 evidence: visible tyre patch vs road centreline
    // (physics point) in screen px, both sprites. Play must
    // read dx ~0 on both headings through turns too; dy is
    // the bob lift only.
    const contactProjected = this.riderContactWorld.clone()
      .project(this.camera);
    const turnContactProjected = this.turnContactWorld.clone()
      .project(this.camera);
    this.contactDebug = {
      pose: this.pose,
      heading: snapshot.heading,
      contactXPct: (contactProjected.x * 0.5 + 0.5) * 100,
      contactYPct: (-contactProjected.y * 0.5 + 0.5) * 100,
      centrelineXPct: this.heroScreen.xPct,
      centrelineYPct: this.heroScreen.yPct,
      dxPx: (contactProjected.x - heroProjected.x)
        * 0.5 * this.width,
      dyPx: -(contactProjected.y - heroProjected.y)
        * 0.5 * this.height,
      turnPose: this.turnSkid ? "skid" : "lean",
      // Only meaningful while the turn sprite is on screen;
      // otherwise mirror the main sprite instead of reporting
      // a stale contact from an earlier turn.
      turnDxPx: this.riderTurn.visible
        ? (turnContactProjected.x - heroProjected.x)
          * 0.5 * this.width
        : (contactProjected.x - heroProjected.x)
          * 0.5 * this.width,
      turnDyPx: this.riderTurn.visible
        ? -(turnContactProjected.y - heroProjected.y)
          * 0.5 * this.height
        : -(contactProjected.y - heroProjected.y)
          * 0.5 * this.height,
    };

    // vs4 P0 glyph cap/fade: constant capped screen diameter
    // (world scale shrinks as the camera closes in), fade out
    // before the glyph can reach the hero/floater anchor, and
    // record screen geometry for evidence.
    this.glyphDebug = this.glyphMeshes.map((glyph, index) => {
      const ahead = glyph.segmentIndex - snapshot.segmentIndex;
      const targetPx = GLYPH_DIAMETER_PX[
        Math.min(GLYPH_DIAMETER_PX.length - 1,
          Math.max(0, ahead))]!;
      glyph.sprite.position.y = GLYPH_BASE_HEIGHT
        + (this.reducedMotion ? 0
          : Math.sin(ambientSeconds * 2.6 + index) * 0.03);
      const dist = this.camera.position
        .distanceTo(glyph.sprite.position);
      const visibleHeight = 2 * dist
        * Math.tan(this.camera.fov * Math.PI / 360);
      const diameter = Math.min(0.42, Math.max(0.14,
        targetPx * visibleHeight / Math.max(1, this.height)));
      glyph.sprite.scale.set(diameter, diameter, 1);
      const ballDist = Math.hypot(
        glyph.at.u - snapshot.ball.u,
        glyph.at.v - snapshot.ball.v);
      const fade = clamp(
        (ballDist - GLYPH_FADE_END_TILES)
          / (GLYPH_FADE_START_TILES - GLYPH_FADE_END_TILES),
        0, 1);
      const opacity = 0.92 * fade;
      (glyph.sprite.material as THREE.SpriteMaterial)
        .opacity = opacity;
      glyph.sprite.visible = opacity > 0.02 && ahead >= 0;
      const projected = glyph.sprite.position.clone()
        .project(this.camera);
      return {
        modifier: glyph.modifier,
        segmentIndex: glyph.segmentIndex,
        lane: glyph.lane,
        xPct: (projected.x * 0.5 + 0.5) * 100,
        yPct: (-projected.y * 0.5 + 0.5) * 100,
        diameterPx: glyph.sprite.visible
          ? diameter * this.height / visibleHeight : 0,
        opacity: glyph.sprite.visible ? opacity : 0,
      };
    });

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
    if (!this.reducedMotion && stepDt > 0) {
      this.skyMat.uniforms.time!.value = ambientSeconds;
      if (this.oceanPhotoTex) {
        this.oceanPhotoTex.offset.x =
          (ambientSeconds * 0.004) % 1;
        this.oceanPhotoTex.offset.y =
          (ambientSeconds * 0.0025) % 1;
      }
      for (const cloud of this.clouds) {
        cloud.position.x += stepDt * 1.6;
        if (cloud.position.x > 30) cloud.position.x = -30;
      }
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
      // vs3: floaters age on real time even while paused, so a
      // paused shot can never show a frozen trail of labels
      // (round-02 P1 paused Graze spam).
      const lifeDt = Math.min(dt, 0.05);
      floater.life += lifeDt;
      // Follow the rider so the label stays readable at the
      // anchor instead of drifting off the edge behind.
      const follow = 1 - Math.exp(-stepDt / 0.12);
      floater.sprite.position.x +=
        (ballWorld.x - floater.sprite.position.x) * follow;
      floater.sprite.position.z +=
        (ballWorld.z - floater.sprite.position.z) * follow;
      floater.sprite.position.y += lifeDt * 0.9;
      // Clamp inside the frame (round-02 P1: "Perfec" clipped
      // at the right edge in normal play). Project the sprite,
      // estimate the text half-width on screen, and shift in
      // world x (screen right under the anchored camera) by
      // however much it overhangs, with an 8px margin.
      if (this.width > 0) {
        const centre = floater.sprite.position.clone()
          .project(this.camera);
        const edge = floater.sprite.position.clone()
          .add(new THREE.Vector3(
            floater.sprite.scale.x / 2, 0, 0))
          .project(this.camera);
        const centrePx = (centre.x * 0.5 + 0.5) * this.width;
        const halfTextPx = Math.abs(
          (edge.x - centre.x) * 0.5 * this.width) * 0.92;
        const margin = 8;
        const overRight = centrePx + halfTextPx
          - (this.width - margin);
        const overLeft = margin - (centrePx - halfTextPx);
        const pxPerWorld = halfTextPx > 0
          ? (Math.abs((edge.x - centre.x) * 0.5 * this.width))
            / (floater.sprite.scale.x / 2)
          : 0;
        if (pxPerWorld > 0 && overRight > 0) {
          floater.sprite.position.x -= overRight / pxPerWorld;
        } else if (pxPerWorld > 0 && overLeft > 0) {
          floater.sprite.position.x += overLeft / pxPerWorld;
        }
      }
      (floater.sprite.material as THREE.SpriteMaterial).opacity =
        Math.min(1, Math.max(0, 1.7 - floater.life / 0.95));
      if (floater.life > 0.95) {
        this.scene.remove(floater.sprite);
        return false;
      }
      return true;
    });

    this.skidMarks = this.skidMarks.filter((mark) => {
      mark.life += stepDt;
      const mat = mark.mesh.material as THREE.ShaderMaterial;
      if (mat.uniforms?.uFade) {
        mat.uniforms.uFade.value =
          Math.max(0, 1 - mark.life / 2.6);
      }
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
      const grow = 0.34 + puff.life * 0.45;
      puff.sprite.scale.set(grow, grow * 0.7, 1);
      (puff.sprite.material as THREE.SpriteMaterial).opacity =
        0.24 * Math.max(0, 1 - puff.life / 0.6);
      if (puff.life > 0.6) {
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
