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
import asphaltUrl from "../assets/tex-asphalt2.webp";
import asphaltBumpUrl from "../assets/tex-asphalt-bump.webp";
import curbTexUrl from "../assets/tex-curb.webp";
import slabRockColorUrl from "../assets/cc0-rock-color.webp";
import oceanTexUrl from "../assets/tex-ocean.webp";
import slabRockNormalUrl from "../assets/cc0-rock-normal.webp";
import { Hero3D } from "./hero3d";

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
// r18 (Ganesh desktop screenshot): gems read oversized
// against the road, near ones ballooning in perspective.
// Radius 0.13 -> 0.095 tiles (corner gems scale up from
// there); hover height drops with it so the float gap
// above the asphalt stays the same.
const GEM_RADIUS_TILES = 0.095;
const GEM_CORNER_SCALE = 1.25;
const GEM_HOVER_Y = 0.27;
const GEM_RING_RADIUS_TILES = 0.135;
// v36 scene lighting (Ganesh 2026-12-29): one directional sun
// shared by hero and road. Shadow camera is tight around the
// hero (half-extent 5.5, was 11) so the 1024 balanced map
// resolves a bear silhouette (~1cm texels), and the sun target
// snaps to a 2cm grid so the shadow does not swim per frame.
const SUN_OFFSET = new THREE.Vector3(-7.5, 11.5, -6);
const SHADOW_HALF_EXTENT = 5.5;
const SHADOW_SNAP = 0.02;
// r11 P0: the water is a real plane the pillars enter, not a
// backdrop at y=-8.2 they floated above. Slab top y=0, water
// 1.72 below; sun shadow of the slab lands offset by
// depth * (sunXZ / sunY) on that plane.
const WATER_Y = -1.72;
const WATER_SHADOW_OFFSET = {
  x: -WATER_Y * -SUN_OFFSET.x / SUN_OFFSET.y,
  z: -WATER_Y * -SUN_OFFSET.z / SUN_OFFSET.y,
};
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
const ROAD_TINT = new THREE.Color(0x968d7f);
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


// r07 material realism: world-space multi-scale variation
// injected into the road/slab standard materials. The photo
// textures now map at true scale (extrude UVs are world
// units, so repeat < 1); the shader adds what a tile cannot:
// aperiodic macro patches, cracks, tar patches, aggregate
// relief and sheen variation on asphalt, strata banding,
// stains and rim chips on the slab side.
function injectRoadShader(
  mat: THREE.MeshStandardMaterial, kind: "asphalt" | "slab",
): void {
  mat.customProgramCacheKey = () => `verge-r08-${kind}`;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>",
        "#include <common>\nvarying vec3 vWorldPos;")
      .replace("#include <begin_vertex>",
        "#include <begin_vertex>\n"
        + "vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;");
    const common = `#include <common>
      varying vec3 vWorldPos;
      float gMacro;
      float gPatch;
      float roadHash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7)))
          * 43758.5453);
      }
      float roadNoise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(roadHash(i), roadHash(i + vec2(1, 0)), u.x),
          mix(roadHash(i + vec2(0, 1)),
            roadHash(i + vec2(1, 1)), u.x), u.y);
      }`;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", common);
    if (kind === "asphalt") {
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <map_fragment>", `#include <map_fragment>
        {
          vec2 wp = vWorldPos.xz;
          vec2 rotWp = mat2(0.8, -0.6, 0.6, 0.8) * wp;
          float macro = roadNoise(wp * 0.32) * 0.44
            + roadNoise(rotWp * 0.47 + 23.0) * 0.3
            + roadNoise(wp * 1.35 + 17.0) * 0.26;
          gMacro = macro;
          // Aperiodic tonal patches over the photo aggregate:
          // no blotch repeats identically within a screen,
          // and the base is neutral-dark, not blue-grey.
          diffuseColor.rgb = mix(diffuseColor.rgb,
            vec3(0.12, 0.125, 0.13) * (0.7 + macro * 0.6),
            0.2);
          diffuseColor.rgb *= 0.76 + macro * 0.48;
          // Aggregate relief at stone scale (~2.5cm cells):
          // r06 hashed at 130/unit and rendered pin-dots.
          float agg = roadNoise(wp * 46.0)
            * 0.6 + roadNoise(wp * 13.0 + 4.0) * 0.4;
          diffuseColor.rgb *= 0.88 + agg * 0.24;
          float fleck = smoothstep(0.78, 0.95,
            roadNoise(wp * 30.0 + 9.0));
          diffuseColor.rgb += vec3(0.04, 0.038, 0.033)
            * fleck;
          // Cracks: ridged-noise contour lines, only where a
          // broad mask allows, so they wander and die out
          // like real fatigue cracking instead of tiling.
          float crackField = abs(roadNoise(wp * 0.55 + 31.0)
            - 0.5);
          float crackMask = smoothstep(0.42, 0.72,
            roadNoise(wp * 0.21 + 7.0));
          float crack = smoothstep(0.045, 0.01, crackField)
            * crackMask;
          float crack2 = smoothstep(0.03, 0.008,
            abs(roadNoise(wp * 1.15 + 53.0) - 0.5))
            * crackMask * 0.6;
          diffuseColor.rgb *= 1.0
            - max(crack, crack2) * 0.42;
          // Tar patches: occasional darker, smoother repair
          // rectangles on a coarse world grid, edges soft.
          vec2 cell = floor(wp / 1.5);
          vec2 cellUv = fract(wp / 1.5);
          float patchOn = step(0.84, roadHash(cell + 4.0));
          vec2 patchEdge = smoothstep(0.08, 0.2, cellUv)
            * smoothstep(0.92, 0.8, cellUv);
          gPatch = patchOn * patchEdge.x * patchEdge.y;
          diffuseColor.rgb *= 1.0 - gPatch * 0.3;
          // Polished wheel lines read via the macro field.
          float polish = smoothstep(0.55, 0.85, macro);
          diffuseColor.rgb *= 1.0 - polish * 0.12;
        }`)
        .replace("#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
          // Sheen patches follow the macro field and tar
          // repairs polish smoother than the aggregate.
          roughnessFactor = clamp(
            roughnessFactor * (1.45 - gMacro * 0.95)
              - gPatch * 0.22,
            0.24, 0.97);`);
    } else {
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <map_fragment>", `#include <map_fragment>
        {
          vec2 wp = vWorldPos.xz;
          float wobble = (roadNoise(wp * 1.6) - 0.5) * 0.13;
          float t = clamp((-vWorldPos.y + wobble) / 0.42,
            0.0, 1.0);
          // Rock face (r08 P0 wooden plank): no horizontal
          // strata bands. Grey-brown mottling at two scales,
          // vertical fracture streaks, pale weathered rim,
          // dark wet base where spray would reach.
          float mottle = roadNoise(wp * 2.4) * 0.55
            + roadNoise(wp * 9.0 + 13.0) * 0.45;
          vec3 rock = mix(vec3(0.78, 0.76, 0.72),
            vec3(1.45, 1.36, 1.22), mottle);
          rock = mix(rock, vec3(0.62, 0.66, 0.66),
            smoothstep(0.72, 0.98, t));
          rock = mix(vec3(1.5, 1.42, 1.28), rock,
            smoothstep(0.0, 0.16, t));
          // Desaturate the brown photo rock toward grey
          // stone before grading (r08: olive-brown plank).
          float rockLum = dot(diffuseColor.rgb,
            vec3(0.299, 0.587, 0.114));
          diffuseColor.rgb = mix(diffuseColor.rgb,
            vec3(rockLum) * vec3(1.04, 1.0, 0.92), 0.66);
          diffuseColor.rgb *= rock;
          float fracture = smoothstep(0.46, 0.5,
            abs(roadNoise(vec2((vWorldPos.x + vWorldPos.z)
              * 5.5, vWorldPos.y * 0.8)) - 0.5));
          diffuseColor.rgb *= 0.82 + fracture * 0.18;
          // Vertical rain stains streaking down the face.
          float along = vWorldPos.x + vWorldPos.z;
          float stain = roadNoise(
            vec2(along * 7.0, vWorldPos.y * 1.5));
          diffuseColor.rgb *= 1.0
            - smoothstep(0.62, 0.9, stain) * t * 0.36;
          // Edge chips: pale/dark notches near the top rim
          // break the CAD-perfect corner line.
          float chip = roadHash(floor(wp * 26.0));
          float rim = smoothstep(-0.055, -0.01, vWorldPos.y);
          diffuseColor.rgb *= 1.0 + rim
            * (step(0.78, chip) * 0.26
              - step(chip, 0.16) * 0.3);
          gMacro = t;
          gPatch = 0.0;
        }`);
    }
  };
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

  // Sky/ground bounce under the sun: cooler sky, warm slab
  // bounce, weaker than v35 so the sun models form instead
  // of hemisphere wash flattening hero and road alike.
  private hemi = new THREE.HemisphereLight(0xbfe0f5, 0x8a6f4d, 0.38);
  private sun = new THREE.DirectionalLight(0xffe3b8, 4.4);
  private riderLight = new THREE.PointLight(0xffd98a, 0, 10, 1.6);
  private skyMat: THREE.ShaderMaterial;
  private backdrop = new THREE.Group();
  private clouds: THREE.Sprite[] = [];
  private oceanPhotoTex: THREE.Texture | null = null;
  private oceanTime = { value: 0 };
  private islandCutouts: THREE.Sprite[] = [];
  private islandShadows: THREE.Sprite[] = [];
  private tyreTrail: THREE.Mesh;
  private tyreTrailGeo = new THREE.BufferGeometry();
  private lastSkidAt = -Infinity;
  private heroYawOverride: number | null = null;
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
    // Asphalt sheen, not wet glare: roughnessMap (bump tex,
    // mid-grey) multiplies this, so 0.74 lands ~0.4 effective
    // with aggregate variation breaking the reflection up.
    color: 0x716e68, roughness: 0.74, metalness: 0.0,
    envMapIntensity: 0.7,
  });
  private sideMat = new THREE.MeshStandardMaterial({
    color: 0xb8a894, roughness: 0.94,
    emissive: 0xa84e00, emissiveIntensity: 0.012,
  });
  // Yellow painted curbs: the road edge, worn paint.
  // r06: worn, desaturated, intermittent edge paint. The
  // saturated continuous orange pinstripe framed the slab
  // like a board; alpha wear + gaps + muted theme tint fix it.
  private railMat = new THREE.MeshStandardMaterial({
    color: 0xc9a86a, roughness: 0.9, metalness: 0.0,
    emissive: 0xb35c00, emissiveIntensity: 0.008,
    envMapIntensity: 0.5, transparent: true, opacity: 0.97,
  });
  private railSideMat = new THREE.MeshStandardMaterial({
    color: 0x8a6a4a, roughness: 0.8, metalness: 0.0,
    emissive: 0x6e2a08, emissiveIntensity: 0.01,
    envMapIntensity: 0.4, transparent: true, opacity: 0.85,
  });
  // Standard, not Basic: the hero's cast shadow must darken
  // the dashes it crosses, same as the asphalt around them.
  private dashMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, transparent: true, opacity: 0.78,
    emissive: 0x2a2a2a,
    depthWrite: false, roughness: 0.85, metalness: 0.0,
    envMapIntensity: 0.4,
  });
  private trackGroup = new THREE.Group();
  private trackKey = "";
  // Gems are three InstancedMeshes total (gem, outline,
  // contact shadow) however many are on screen: per-gem
  // meshes cost 2 draw calls each and pushed balanced to
  // the 60-call ceiling in r06. along/lane here are the
  // DISPLAY position, clamped inside the road edge.
  private starEntries: Array<{
    segment: Segment; along: number; lane: number;
    corner: boolean; id: number;
  }> = [];
  private gemMesh: THREE.InstancedMesh | null = null;
  private gemOutline: THREE.InstancedMesh | null = null;
  private gemShadow: THREE.InstancedMesh | null = null;
  private ringMeshes: Array<{
    mesh: THREE.Mesh; segment: Segment; along: number;
    lane: number; id: number;
  }> = [];
  private glyphMeshes: THREE.Sprite[] = [];
  private flagGroup = new THREE.Group();
  private finishGroup = new THREE.Group();

  private rider: THREE.Mesh;
  private riderMat: THREE.MeshBasicMaterial;
  private riderTurn: THREE.Mesh;
  private hero = new Hero3D();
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
    sprite: THREE.Sprite; life: number;
  }> = [];
  private fallState: {
    pos: THREE.Vector3; vel: THREE.Vector3;
    origin: THREE.Vector3;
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
    this.renderer.toneMappingExposure = 1.08;
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 240);

    for (const key of (Object.keys(this.palette) as
      Array<keyof Palette>)) {
      this.colors.set(key, new THREE.Color(this.palette[key]));
      this.targetColors.set(key,
        new THREE.Color(this.palette[key]));
    }
    // Distance haze (graphics #9): linear fog tightened so
    // the far ridge melts into sky/water; true volumetric
    // raymarching rejected (fullscreen cost + edge read).
    this.scene.fog = new THREE.Fog(0x8fb8c6, 34, 138);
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
    // r07: extrude top UVs are shape coordinates in world
    // units, so repeat 2.7 squeezed the 512px aggregate tile
    // into 0.37 units: pin-dots, invisible cracks. Repeat
    // 0.34 spans the tile over ~2.9 units (road is ~1.45
    // wide), so stones and cracks read at true scale.
    this.topMat.map = photo(asphaltUrl, 0.34, 0.34);
    this.topMat.map.wrapS = THREE.MirroredRepeatWrapping;
    this.topMat.map.wrapT = THREE.MirroredRepeatWrapping;
    this.topMat.map.anisotropy = Math.min(8,
      this.renderer.capabilities.getMaxAnisotropy());
    const asphaltBump = new THREE.TextureLoader()
      .load(asphaltBumpUrl);
    asphaltBump.wrapS = THREE.MirroredRepeatWrapping;
    asphaltBump.wrapT = THREE.MirroredRepeatWrapping;
    asphaltBump.repeat.set(0.34, 0.34);
    asphaltBump.anisotropy = Math.min(8,
      this.renderer.capabilities.getMaxAnisotropy());
    this.topMat.bumpMap = asphaltBump;
    this.topMat.bumpScale = 1.5;
    injectRoadShader(this.topMat, "asphalt");
    this.topMat.roughnessMap = asphaltBump;
    // Slab side: generated strata texture over the ambientCG
    // Rocks025 CC0 normal (plan/ASSETS.md), theme-tinted.
    // Side-wall UV v = 1 - depth, spanning only 0.24 of the
    // texture: repeatY 0.22 sampled a uniform brown slice
    // (the r06 cake slab). RepeatY 4.0 shows the full
    // strata stack across the 0.24-deep face; repeatX tiles
    // along the run every ~3.3 units.
    this.sideMat.map = photo(slabRockColorUrl, 2.2, 2.0);
    this.sideMat.map.anisotropy = 8;
    const slabNormal = new THREE.TextureLoader()
      .load(slabRockNormalUrl);
    slabNormal.wrapS = THREE.RepeatWrapping;
    slabNormal.wrapT = THREE.RepeatWrapping;
    slabNormal.repeat.set(2.2, 2.0);
    this.sideMat.normalMap = slabNormal;
    this.sideMat.normalScale.set(0.55, 0.55);
    injectRoadShader(this.sideMat, "slab");
    this.sideMat.color = new THREE.Color(0xa39a8d);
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
    const wornAlpha = canvasTexture(256, (ctx) => {
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#000000";
      let seed = 31;
      const rand = () => { seed = (seed * 16807) % 2147483647;
        return seed / 2147483647; };
      for (let i = 0; i < 110; i += 1) {
        ctx.beginPath();
        ctx.ellipse(rand() * 256, rand() * 256,
          2 + rand() * 9, 1 + rand() * 4,
          rand() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    wornAlpha.wrapS = THREE.RepeatWrapping;
    wornAlpha.wrapT = THREE.RepeatWrapping;
    wornAlpha.repeat.set(3, 1);
    this.railMat.alphaMap = wornAlpha;
    this.railSideMat.alphaMap = wornAlpha;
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
      // r07: chunky chips and edge erosion so dashes read
      // worn-through, not crisp bars with speckle.
      for (let i = 0; i < 90; i += 1) {
        ctx.fillStyle = `rgba(0,0,0,${0.5 + Math.random() * 0.5})`;
        ctx.beginPath();
        ctx.ellipse(Math.random() * 128, Math.random() * 128,
          2 + Math.random() * 7, 1 + Math.random() * 3,
          Math.random() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 46; i += 1) {
        const edge = Math.random() < 0.5 ? 0 : 128;
        ctx.fillStyle = "rgba(0,0,0,0.85)";
        ctx.beginPath();
        ctx.ellipse(edge + (Math.random() - 0.5) * 10,
          Math.random() * 128, 3 + Math.random() * 6,
          2 + Math.random() * 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    this.dashMat.map = dashTex;
    this.dashMat.opacity = 0.84;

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
          vec3 sky = mix(bottom, top, h);
          // Warm key-light band at the horizon (r09 P1 flat
          // overcast): sun side (-x,-z) glows amber.
          vec2 az = normalize(vPos.xz + vec2(0.001));
          float sunSide = pow(clamp(dot(az,
            normalize(vec2(-0.78, -0.62))) * 0.5 + 0.5,
            0.0, 1.0), 3.0);
          float band = exp(-abs(h - 0.32) * 5.5);
          sky += vec3(0.22, 0.13, 0.04) * band * sunSide;
          gl_FragColor = vec4(sky + shimmer, 1.0);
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
    oceanTex.repeat.set(2.2, 1.9);
    oceanTex.anisotropy = 4;
    this.oceanPhotoTex = oceanTex;
    // Lit water (r08 P0 tiled/flat/no glint): standard
    // material so the shared sun throws a real specular
    // path and PMREM sky reflects; shader adds macro
    // variation to break tiling plus sun-glint sparkle.
    // Basic, not Standard: a lit full-screen ocean plane
    // saturated SwiftShader so badly that touch dispatch
    // timed out in e2e (r08). Sun glint is injected in the
    // shader below; paint/chrome keep real speculars.
    // r09 P0 confetti water: the photo tile's white foam
    // patches at repeat 11 were the speckle. The map now only
    // carries a whisper of large-scale tone; colour comes from
    // soft world-space waves in the shader below, one scale on
    // every viewport, seamless by construction (no tile edge).
    const oceanMat = new THREE.MeshBasicMaterial({
      map: oceanTex, color: 0xffffff, fog: false,
      toneMapped: false,
    });
    oceanMat.customProgramCacheKey = () => "verge-r17-ocean";
    oceanMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>",
          "#include <common>\nvarying vec3 vOceanPos;")
        .replace("#include <begin_vertex>",
          "#include <begin_vertex>\n"
          + "vOceanPos = (modelMatrix * vec4(position, 1.0)).xyz;");
      shader.uniforms.uOceanTime = this.oceanTime;
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>
          varying vec3 vOceanPos;
          uniform float uOceanTime;
          float oceanHash(vec2 p) {
            // Sin-free hash (r16 perf): fullscreen water on
            // SwiftShader/iPhone pays per hash; same noise
            // read, far cheaper than sin(dot()).
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
          }
          float oceanNoise(vec2 p) {
            vec2 i = floor(p); vec2 f = fract(p);
            // Quintic interpolation (r16): cubic value noise
            // left derivative seams that projected as diamond
            // facets across large water areas.
            vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
            return mix(mix(oceanHash(i), oceanHash(i + vec2(1, 0)), u.x),
              mix(oceanHash(i + vec2(0, 1)),
                oceanHash(i + vec2(1, 1)), u.x), u.y);
          }
          // r16 fbm: single-octave value noise projected as
          // diamond cells; rotated octaves break the grid.
          float oceanFbm(vec2 p) {
            float v = oceanNoise(p) * 0.65;
            v += oceanNoise(mat2(0.8, -0.6, 0.6, 0.8)
              * p * 2.13 + 19.0) * 0.35;
            return v;
          }`)
        .replace("#include <map_fragment>", `#include <map_fragment>
          {
            vec2 wp = vOceanPos.xz;
            // Large soft swell: two low-frequency noise fields
            // drifting against each other. Wavelengths are
            // metres, not centimetres: no speckle, no tile.
            // Swell octaves rotated off the world axes so
            // noise cells never align into a diamond grid.
            vec2 sw1 = mat2(0.866, -0.5, 0.5, 0.866) * wp;
            float swell = oceanFbm(sw1 * 0.085
              + vec2(uOceanTime * 0.014,
                uOceanTime * 0.006));
            // Directional wave trains, r15 de-banded (P1
            // horizontal streak bands repeat): domain warp
            // by two slow fields + wavelength varies with
            // swell/depth, so crest spacing never repeats
            // at a fixed pitch across the frame.
            vec2 warp = vec2(
              oceanNoise(wp * 0.045 + 3.0),
              oceanNoise(wp * 0.045 + 17.0)) - 0.5;
            // r16 distance de-banding (P1 horizontal bands +
            // diamond facets in large-water frames): detail
            // fields fade with camera distance before
            // perspective compresses them into rows, wave
            // direction rotates slowly across the field, and
            // the train is far less anisotropic (0.18 x-scale
            // was painting long horizontal streaks).
            float camDistW = distance(cameraPosition,
              vOceanPos);
            // r17: detail dies earlier with distance (P1
            // rows/facets/speckles at distance).
            float detailFade = smoothstep(42.0, 13.0,
              camDistW);
            float turn = (warp.x + warp.y) * 1.15;
            float ct = cos(turn), st = sin(turn);
            vec2 rp = mat2(ct, -st, st, ct)
              * (wp + warp * 6.0);
            float waveFreq = 0.62 + swell * 0.42;
            float waveRaw = oceanFbm(vec2(
                rp.x * 0.42,
                rp.y * waveFreq + uOceanTime * 0.05)
              + swell * 1.6);
            float wave = mix(0.5, waveRaw,
              0.14 + detailFade * 0.86);
            float chop = 0.5;
            if (detailFade > 0.02) {
              chop = mix(0.5, oceanNoise(vec2(wp.x * 0.95,
                wp.y * 1.65 - uOceanTime * 0.08) + 13.0),
                detailFade);
            }
            // Cross-chop rotated ~25deg (not the 45deg grid
            // that tiled as diamonds), distance-faded.
            float cross = 0.5;
            if (detailFade > 0.02) {
              vec2 cp = mat2(0.906, -0.423, 0.423, 0.906) * wp;
              cross = mix(0.5, oceanNoise(vec2(
                cp.x * 0.68 - uOceanTime * 0.05,
                cp.y * 0.95) + 29.0), detailFade);
            }
            vec3 deep = vec3(0.008, 0.155, 0.205);
            vec3 mid = vec3(0.01, 0.215, 0.275);
            vec3 crest = vec3(0.035, 0.3, 0.35);
            vec3 water = mix(deep, mid,
              0.36 + smoothstep(0.28, 0.72, swell) * 0.22
              + smoothstep(0.4, 0.85, wave) * 0.06);
            // r14 soften (P1 faceted diamonds): crest/trough
            // contrast cut so swell reads as water surface,
            // not low-poly facets filling the fall frame.
            water = mix(water, crest,
              (smoothstep(0.62, 0.92, wave) * 0.042
              + smoothstep(0.74, 0.98, chop) * 0.025
              + smoothstep(0.68, 0.95, cross) * 0.02)
              * (0.25 + detailFade * 0.75));
            water *= 0.985
              + smoothstep(0.2, 0.65, wave) * 0.03;
            // Near-field ripple facets (r11 P1 flat backdrop):
            // two fine crossing fields modulate value like a
            // normal detail pass, strongest near the camera.
            float nearFade = smoothstep(38.0, 10.0,
              distance(cameraPosition, vOceanPos));
            if (nearFade > 0.02) {
              // r17: lower, less anisotropic ripple freq --
              // the old 5.2 y-scale painted white dash rows.
              float ripple = oceanNoise(vec2(wp.x * 1.7,
                  wp.y * 2.6 - uOceanTime * 0.22)
                + cross * 2.0);
              float ripple2 = oceanNoise(vec2(
                  (wp.x - wp.y) * 2.2 + uOceanTime * 0.16,
                  (wp.x + wp.y) * 1.4) + 41.0);
              water *= 1.0 + ((ripple - 0.5) * 0.024
                + (ripple2 - 0.5) * 0.02)
                * nearFade;
            }
            // Sparse foam flecks only on the highest chop
            // crests near-field: lapping texture, no confetti.
            float foamFleck = smoothstep(0.96, 0.995,
              chop * 0.55 + wave * 0.45)
              * nearFade * nearFade;
            water = mix(water, vec3(0.75, 0.88, 0.88),
              foamFleck * 0.02);
            // Broad soft sun path toward the sun azimuth
            // (-x,-z): a wide warm sheen, not sparkle cells.
            float sunBand = smoothstep(46.0, -18.0, wp.x + wp.y);
            float sheen = sunBand
              * smoothstep(0.5, 0.92, wave * 0.6 + chop * 0.4);
            water += vec3(0.034, 0.028, 0.016) * sheen
              * (0.35 + detailFade * 0.65);
            // Sun glint: small warm facets inside the sheen
            // path only, drifting with the chop field.
            if (sunBand > 0.02) {
              // r17 glint distance-faded + coarser (P1
              // confetti speckles across distant water: it
              // had NO distance fade at all).
              float glint = smoothstep(0.965, 0.998,
                oceanNoise(vec2(wp.x * 2.1,
                  wp.y * 4.0 - uOceanTime * 0.35)
                  + cross * 2.2));
              water += vec3(0.07, 0.056, 0.032) * glint
                * (0.25 + sunBand * 0.75)
                * (0.1 + nearFade * 0.9);
            }
            // Photo map survives only as 12% large-scale tone
            // so the surface is not airbrushed flat.
            water = mix(water, diffuseColor.rgb
              * vec3(0.12, 0.34, 0.38), 0.028);
            // Distance melt to horizon tint, far only: near
            // water keeps its waves (r09 fog wash).
            float camDist = distance(cameraPosition, vOceanPos);
            float fade = smoothstep(46.0, 125.0, camDist);
            diffuseColor.rgb = mix(water,
              vec3(0.42, 0.62, 0.7), fade * 0.72);
          }`);
    };
    const photoOcean = new THREE.Mesh(
      new THREE.PlaneGeometry(280, 240), oceanMat);
    photoOcean.rotation.x = -Math.PI / 2;
    photoOcean.position.set(0, WATER_Y, -82);
    photoOcean.visible = true;
    this.backdrop.add(photoOcean);
    // r09 P1: island cutouts removed. Every placement read
    // as floating cliff props sliced by a frame edge, present
    // on desktop and absent on mobile; open water with the
    // road reflection is the consistent world both viewports
    // share. (Reviewer r08 offered seat-or-remove; seating a
    // pointed-cliff billboard in perspective water failed
    // three placements, so remove.)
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
      [-4, 11, -44, 17, 0.34], [10, -4, -22, 10, 0.3],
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
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(4.6, 3.9, 2.7) }));
      envSun.position.set(26, 20, -34);
      envScene.add(envSun);
      // Turquoise ocean bounce from below, so chrome and
      // clearcoat pick up the water the road floats over.
      const envOcean = new THREE.Mesh(
        new THREE.CircleGeometry(48, 24),
        new THREE.MeshBasicMaterial({ color: 0x1a7d8c }));
      envOcean.rotation.x = -Math.PI / 2;
      envOcean.position.y = -9;
      envScene.add(envOcean);
      this.scene.environment = pmrem.fromScene(envScene, 0.04)
        .texture;
      // PMREM is fill/reflection, not a second sun: cap it
      // so directional modelling survives on fur and asphalt.
      this.scene.environmentIntensity = 0.78;
      pmrem.dispose();
    } catch {
      // Reflections are polish; never block the game.
    }

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.left = -SHADOW_HALF_EXTENT;
    this.sun.shadow.camera.right = SHADOW_HALF_EXTENT;
    this.sun.shadow.camera.top = SHADOW_HALF_EXTENT;
    this.sun.shadow.camera.bottom = -SHADOW_HALF_EXTENT;
    this.sun.shadow.camera.near = 4;
    this.sun.shadow.camera.far = 40;
    this.sun.shadow.radius = 1.6;
    this.sun.shadow.bias = -0.0002;
    // Normal bias stops acne on the curved hero and the
    // bumped asphalt without peter-panning the contact patch.
    this.sun.shadow.normalBias = 0.012;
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
    this.scene.add(this.hero.group);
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
    // AO underlay only now: the real cast shadow carries the
    // direction and silhouette, this just deepens contact.
    this.shadowBlob.scale.set(1.45, 0.6, 1);
    this.shadowBlob.renderOrder = 4;
    this.scene.add(this.shadowBlob);
    // Tight contact ellipse at the true contact patch: this is
    // what grounds Cookie (council P0, all four judges).
    // Two tight dark patches, one under each tyre (r06):
    // a single soft ellipse read as a detached blob and the
    // scooter floated. Patches sit at the true contact points.
    // r09 P0 grounding: two near-black cores exactly under
    // the tyre contact points (rear 0.54 behind the physics
    // point, front 0.68 ahead; plane is 1.7 long so cores sit
    // at v = 0.5 -/+ offset/1.7), each with a soft halo and a
    // smear toward the sun-shadow side. Drawn above the centre
    // dashes (y 0.06, renderOrder 6) so contact is never
    // washed out by paint under the tyre.
    const patchTexture = canvasTexture(256, (ctx) => {
      const patch = (cy: number, core: number) => {
        // r13: tighter halo, stronger core -- contact, not smear.
        for (const [r, a] of [[68, 0.16], [46, 0.42],
          [core, 0.94]] as const) {
          const grad = ctx.createRadialGradient(
            128, cy, 2, 128, cy, r);
          grad.addColorStop(0, `rgba(2,6,10,${a})`);
          grad.addColorStop(0.72, `rgba(2,6,10,${a * 0.82})`);
          grad.addColorStop(1, "rgba(2,6,10,0)");
          ctx.fillStyle = grad;
          ctx.save();
          ctx.translate(128, cy); ctx.scale(0.52, 1);
          ctx.translate(-128, -cy);
          ctx.fillRect(0, cy - r, 256, r * 2);
          ctx.restore();
        }
      };
      // Texture v runs opposite plane length: front patch
      // (ahead, +0.68) at top, rear (-0.54) below centre.
      patch(256 * (0.5 - 0.68 / 1.7), 33);
      patch(256 * (0.5 + 0.54 / 1.7), 36);
      // Connecting underbody shade between the patches so the
      // scooter body also sits in shadow, not just the tyres.
      const grad = ctx.createLinearGradient(0, 60, 0, 210);
      grad.addColorStop(0, "rgba(2,6,10,0)");
      grad.addColorStop(0.5, "rgba(2,6,10,0.16)");
      grad.addColorStop(1, "rgba(2,6,10,0)");
      ctx.fillStyle = grad;
      ctx.save();
      ctx.translate(128, 128); ctx.scale(0.62, 1);
      ctx.translate(-128, -128);
      ctx.fillRect(0, 40, 256, 180);
      ctx.restore();
    });
    this.contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: patchTexture, transparent: true,
        opacity: 0.92, depthWrite: false,
        side: THREE.DoubleSide,
      }));
    this.contactShadow.rotation.set(-Math.PI / 2, 0, 0);
    this.contactShadow.position.y = 0.06;
    this.contactShadow.scale.set(0.72, 1.7, 1);
    this.contactShadow.renderOrder = 6;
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
      map: glowTex, color: 0xff2a1a, transparent: true,
      opacity: 0.34, depthWrite: false,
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
        color: 0xf2c14e, size: 0.09, map: puffTexture,
        transparent: true, opacity: 0.45, depthWrite: false,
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
    this.topMat.envMapIntensity = 0.78 * env;
    this.railMat.envMapIntensity = 0.8 * env;
    this.railSideMat.envMapIntensity = 0.5 * env;
    this.clouds.forEach((cloud, index) => {
      cloud.visible = settings.transparency && index < 4;
    });
    this.islandCutouts.forEach((cutout) => {
      cutout.visible = settings.id !== "fast";
    });
    this.islandShadows.forEach((shadow) => {
      shadow.visible = settings.id !== "fast";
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
    // Desktop (r07 P0): island cutouts were sliced in half
    // exactly at the pillarbox seams. At wide aspect pull
    // them well inside the column (x * 0.5, half scale) so
    // each island sits whole on the horizon, clear of both
    // edges; portrait framing is untouched.
    const wide = this.width / this.height >= 0.72;
    for (const cutout of [...this.islandCutouts,
      ...this.islandShadows]) {
      const origX = cutout.userData.origX as number;
      const origY = cutout.userData.origY as number;
      // r09 P1: same island scale/height on desktop as
      // mobile (was 0.4x and sunk 4.5, reading as pasted
      // props); only pull x inside the play column.
      cutout.userData.baseX = wide ? origX * 0.52 : origX;
      cutout.position.x = cutout.userData.baseX as number;
      cutout.position.y = origY;
      const shrink = 1;
      cutout.scale.set(
        (cutout.userData.origScaleX as number) * shrink,
        (cutout.userData.origScaleY as number) * shrink, 1);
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

  /** Dev evidence only: pin hero yaw (front/lean identity
   *  frame); null restores gameplay yaw. Never set in play. */
  setHeroYawOverride(radians: number | null): void {
    this.heroYawOverride = radians;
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
        transparent: true, opacity: 0.6, depthWrite: false,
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

  // Concrete for pilings/beams/ribs: vertical formwork
  // streaks, dark wet algae band at the foot (texture v=0
  // is the box bottom, so the band sits at the waterline).
  private pilingMatCache: THREE.MeshStandardMaterial | null = null;
  private pilingMat(): THREE.MeshStandardMaterial {
    if (this.pilingMatCache) return this.pilingMatCache;
    const tex = canvasTexture(256, (ctx) => {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, "#756c60");
      grad.addColorStop(0.38, "#625a4f");
      grad.addColorStop(0.52, "#46523f");
      grad.addColorStop(0.62, "#2c3a30");
      grad.addColorStop(1, "#1c2820");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      let seed = 17;
      const rand = () => { seed = (seed * 16807) % 2147483647;
        return seed / 2147483647; };
      for (let i = 0; i < 220; i += 1) {
        const x = rand() * 256;
        ctx.fillStyle = rand() < 0.5
          ? "rgba(52,48,42,0.28)" : "rgba(196,188,170,0.22)";
        ctx.fillRect(x, rand() * 120, 1 + rand() * 3,
          60 + rand() * 190);
      }
      for (let i = 0; i < 900; i += 1) {
        ctx.fillStyle = rand() < 0.5
          ? "rgba(40,38,34,0.3)" : "rgba(210,202,186,0.25)";
        ctx.fillRect(rand() * 256, rand() * 256,
          1 + rand() * 2, 1 + rand() * 2);
      }
    });
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    this.pilingMatCache = new THREE.MeshStandardMaterial({
      map: tex, roughness: 0.92, envMapIntensity: 0.45,
    });
    return this.pilingMatCache;
  }

  // Foam collar where a piling meets the water: speckled
  // ring, alpha only, so it sits on the water backdrop.
  private foamMatCache: THREE.MeshBasicMaterial | null = null;
  private foamMat(): THREE.MeshBasicMaterial {
    if (this.foamMatCache) return this.foamMatCache;
    // r11 P0: one instanced plane per pillar carries BOTH
    // the foam collar at water entry and the pillar's sun
    // shadow streaking (+x,+z) across the water. Ring centre
    // sits NW in the texture; the instance matrix offsets so
    // the ring lands on the pillar and the streak trails SE.
    const tex = canvasTexture(256, (ctx) => {
      let seed = 43;
      const rand = () => { seed = (seed * 16807) % 2147483647;
        return seed / 2147483647; };
      const cx = 86, cy = 86;
      // Shadow streak: soft dark wedge from ring to SE corner,
      // broken by noise gaps so it reads as water shadow.
      for (let i = 0; i < 90; i += 1) {
        const t = i / 90;
        const x = cx + t * 84, y = cy + t * 78;
        const r = 30 * (1 - t * 0.35);
        const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
        grad.addColorStop(0,
          `rgba(3,26,34,${0.095 * (1 - t * 0.85)})`);
        grad.addColorStop(1, "rgba(3,26,34,0)");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Dark contact disc under the pillar foot.
      const contact = ctx.createRadialGradient(
        cx, cy, 4, cx, cy, 44);
      contact.addColorStop(0, "rgba(3,24,32,0.2)");
      contact.addColorStop(1, "rgba(3,24,32,0)");
      ctx.fillStyle = contact;
      ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.fill();
      // Foam speckles + broken double ring at the waterline.
      // r15 thin broken ring at the waterline only (P1
      // white blotches): fewer, smaller, fainter speckles
      // hugging the foot, no wide foam field.
      for (let i = 0; i < 380; i += 1) {
        const a = rand() * Math.PI * 2;
        const r = 20 + Math.pow(rand(), 1.6) * 18;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * 0.92;
        const fade = 1 - (r - 20) / 18;
        ctx.fillStyle = `rgba(240,252,252,${0.1 * fade})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.8 + rand() * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const [radius, alpha, width] of
        [[29, 0.17, 3], [40, 0.06, 2.5]] as const) {
        for (let seg = 0; seg < 26; seg += 1) {
          if (rand() < 0.38) continue;
          const a0 = (seg / 26) * Math.PI * 2;
          ctx.strokeStyle = `rgba(242,253,253,${alpha})`;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.ellipse(cx, cy, radius, radius * 0.92,
            0, a0, a0 + 0.19);
          ctx.stroke();
        }
      }
    });
    this.foamMatCache = new THREE.MeshBasicMaterial({
      map: tex, transparent: true, depthWrite: false,
      opacity: 0.9,
    });
    return this.foamMatCache;
  }

  // Skirt strip along both slab boundary chains: foam line
  // at the inner edge, dark reflected water fading outward
  // to zero. This gradient edge replaces the hard
  // reflection silhouette (r10 P0 band root cause).
  private buildWaterlineSkirt(
    outline: Vec[], chainA: Vec[], chainB: Vec[],
    offset: { x: number; z: number }, width: number,
    darkScale: number, foamScale: number,
  ): THREE.Mesh {
    const positions: number[] = [];
    const edges: number[] = [];
    const indices: number[] = [];
    const inside = (pt: Vec): boolean => {
      let hit = false;
      for (let i = 0, j = outline.length - 1;
        i < outline.length; j = i, i += 1) {
        const a = outline[i]!, b = outline[j]!;
        if ((a.v > pt.v) !== (b.v > pt.v)
          && pt.u < (b.u - a.u) * (pt.v - a.v)
            / (b.v - a.v) + a.u) hit = !hit;
      }
      return hit;
    };
    const SKIRT_Y = WATER_Y + 0.02;
    const SKIRT_WIDTH = width;
    for (const chain of [chainA, chainB]) {
      for (let i = 0; i + 1 < chain.length; i += 1) {
        const a = chain[i]!, b = chain[i + 1]!;
        const du = b.u - a.u, dv = b.v - a.v;
        const len = Math.hypot(du, dv);
        if (len < 0.01) continue;
        let nu = -dv / len, nv = du / len;
        const mid = { u: (a.u + b.u) / 2, v: (a.v + b.v) / 2 };
        if (inside({ u: mid.u + nu * 0.12,
          v: mid.v + nv * 0.12 })) { nu = -nu; nv = -nv; }
        const base = positions.length / 3;
        // Three rows: waterline, mid fade, outer zero.
        for (const [dist, edge] of [[-0.04, 0],
          [SKIRT_WIDTH * 0.45, 0.45], [SKIRT_WIDTH, 1]] as const) {
          for (const pt of [a, b]) {
            const w = world(
              { u: pt.u + nu * dist, v: pt.v + nv * dist },
              SKIRT_Y);
            positions.push(w.x + offset.x, w.y,
              w.z + offset.z);
            edges.push(edge);
          }
        }
        indices.push(base, base + 1, base + 2,
          base + 1, base + 3, base + 2,
          base + 2, base + 3, base + 4,
          base + 3, base + 5, base + 4);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position",
      new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("aEdge",
      new THREE.Float32BufferAttribute(edges, 1));
    geo.setIndex(indices);
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uTime: this.oceanTime,
        uDark: { value: darkScale },
        uFoam: { value: foamScale } },
      vertexShader: `attribute float aEdge;
        varying float vEdge; varying vec3 vPos;
        void main(){ vEdge = aEdge;
          vPos = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix
            * vec4(position, 1.0); }`,
      fragmentShader: `varying float vEdge; varying vec3 vPos;
        uniform float uTime;
        uniform float uDark;
        uniform float uFoam;
        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7)))
            * 43758.5453);
        }
        float noise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
            mix(hash(i + vec2(0, 1)),
              hash(i + vec2(1, 1)), u.x), u.y);
        }
        void main(){
          vec2 wp = vPos.xz;
          // r16 reflection smear (P1 no bridge reflection):
          // breakup stretched along x so the darkening
          // streaks away from the deck like a reflection,
          // profile broader and softer at both edges.
          // r17: longer, softer reflection streaks, less
          // blotchy breakup, softer profile both edges.
          float breakup = 0.45 + 0.55
            * noise(wp * vec2(4.2, 1.5)
              + vec2(0.0, uTime * 0.06));
          float profile = smoothstep(0.0, 0.3, vEdge)
            * pow(1.0 - vEdge, 1.7);
          float dark = profile * uDark * breakup;
          // Foam flecks hugging the waterline, lapping.
          float lap = noise(wp * vec2(2.6, 4.2)
            + vec2(uTime * 0.12, -uTime * 0.2));
          float foam = smoothstep(0.3, 0.04, vEdge)
            * smoothstep(0.78, 0.97, lap) * uFoam * 0.8;
          float alpha = clamp(dark + foam, 0.0, 0.9);
          vec3 col = mix(vec3(0.008, 0.06, 0.08),
            vec3(0.88, 0.96, 0.96),
            clamp(foam / max(alpha, 0.001), 0.0, 1.0));
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col, alpha);
        }`,
    }));
    mesh.renderOrder = 2;
    mesh.frustumCulled = false;
    return mesh;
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
    this.starEntries = [];
    this.ringMeshes = [];
    this.gemMesh = null;
    this.gemOutline = null;
    this.gemShadow = null;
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
      bevelThickness: 0.026, bevelSize: 0.026, bevelSegments: 3,
    });
    geo.applyMatrix4(new THREE.Matrix4().makeBasis(
      HEADING_U, HEADING_V, new THREE.Vector3(0, 1, 0)));
    const ribbon = new THREE.Mesh(geo, [this.topMat, this.sideMat]);
    ribbon.position.y = -RIBBON_DEPTH;
    // Receive only: the slab casting onto itself cost a big
    // shadow-pass draw and acne; ocean below is unlit basic.
    ribbon.castShadow = false;
    ribbon.receiveShadow = true;
    this.trackGroup.add(ribbon);
    // Rock underside (r08 P0 plank): a second, deeper
    // extrusion of the same outline in the rock side
    // material, so the slab reads as a floating rock
    // structure with mass, not cut plywood. Top riding
    // surface and flush edge are untouched.
    const underside = new THREE.Mesh(geo, this.sideMat);
    underside.scale.y = 0.5;
    underside.position.y = -0.385;
    underside.castShadow = false;
    underside.receiveShadow = false;
    this.trackGroup.add(underside);
    // Waterline grounding (r11 P0): two skirt strips, no
    // hard-edged reflection polygon. (1) Contact skirt on
    // the true boundary at WATER_Y: foam lapping the slab
    // footprint plus dark reflected water fading outward.
    // (2) Sun shadow skirt: the same boundary projected by
    // WATER_SHADOW_OFFSET, wider and foam-free, so the
    // bridge casts a soft shadow/reflection on the water
    // matching the hero's asphalt shadow direction.
    this.trackGroup.add(this.buildWaterlineSkirt(outline,
      chainA, chainB, { x: 0, z: 0 }, 0.8, 0.26, 0.18));
    const shadowSkirt = this.buildWaterlineSkirt(outline,
      chainA, chainB, WATER_SHADOW_OFFSET, 1.0, 0.17, 0);
    shadowSkirt.renderOrder = 1;
    this.trackGroup.add(shadowSkirt);

    // Causeway supports (r10 P0 floating slab): cross ribs
    // under the slab plus paired square concrete pilings
    // dropping into the water. One instanced box draw for all of it; the
    // concrete texture carries a dark algae wet band at the
    // foot. Top stays flush and unblocked.
    const supportMatrices: THREE.Matrix4[] = [];
    const foamMatrices: THREE.Matrix4[] = [];
    const PILE_FOOT_Y = WATER_Y - 0.85;
    for (let i = from; i <= to; i += 1) {
      const segment = segments[i]!;
      const yaw = headingYaw(segment.heading);
      const quat = new THREE.Quaternion()
        .setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      for (let along = 0.6; along < segment.length;
        along += 1.15) {
        const at = segmentPoint(segment, along, 0);
        supportMatrices.push(new THREE.Matrix4().compose(
          world(at, -0.64), quat,
          new THREE.Vector3(segment.width * 0.94, 0.62, 0.22)));
      }
      // Pilings every ~2.6 units, inset from both edges so
      // the fall-off read stays on the slab side.
      const inset = segment.width / 2 - 0.3;
      for (let along = 1.1; along < segment.length + 0.4;
        along += 3.1) {
        for (const lane of [-inset, inset]) {
          const at = segmentPoint(segment, along, lane);
          const foot = world(at, 0);
          supportMatrices.push(new THREE.Matrix4().compose(
            new THREE.Vector3(foot.x,
              (PILE_FOOT_Y - 0.3) / 2, foot.z), quat,
            new THREE.Vector3(0.34, -PILE_FOOT_Y - 0.3, 0.34)));
          // Ring centre is NW in the foam texture: offset
          // the plane SE so the collar sits on the pillar
          // and its shadow streak trails (+x,+z).
          foamMatrices.push(new THREE.Matrix4().compose(
            new THREE.Vector3(foot.x + 0.35,
              WATER_Y + 0.03, foot.z + 0.26),
            new THREE.Quaternion().setFromAxisAngle(
              new THREE.Vector3(1, 0, 0), -Math.PI / 2),
            new THREE.Vector3(2.1, 1.6, 1)));
        }
      }
    }
    if (supportMatrices.length) {
      const supports = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1), this.pilingMat(),
        supportMatrices.length);
      supportMatrices.forEach((matrix, index) =>
        supports.setMatrixAt(index, matrix));
      supports.instanceMatrix.needsUpdate = true;
      supports.castShadow = false;
      supports.receiveShadow = true;
      this.trackGroup.add(supports);
    }
    if (foamMatrices.length) {
      const foam = new THREE.InstancedMesh(
        new THREE.PlaneGeometry(1, 1), this.foamMat(),
        foamMatrices.length);
      foamMatrices.forEach((matrix, index) =>
        foam.setMatrixAt(index, matrix));
      foam.instanceMatrix.needsUpdate = true;
      foam.renderOrder = 2;
      this.trackGroup.add(foam);
    }
    // Yellow edge paint: flush painted strip along both road
    // edges, mitred by the union boundary chains. Ganesh:
    // "the road should not be blocked" - no raised curb wall,
    // rider path open, fall-off still reads from slab side.
    const curbTopMatrices: THREE.Matrix4[] = [];
    const curbSideMatrices: THREE.Matrix4[] = [];
    const chipMatrices: THREE.Matrix4[] = [];
    const chipColors: THREE.Color[] = [];
    // Deterministic wear hash: same track, same worn paint.
    const wear = (n: number) => {
      const x = Math.sin(n * 127.1 + snapshot.track.seed.length * 37.7)
        * 43758.5453;
      return x - Math.floor(x);
    };
    let curbIndex = 0;
    for (const chain of [chainA, chainB]) {
      for (let i = 0; i + 1 < chain.length; i += 1) {
        const a = world(chain[i]!, 0);
        const b = world(chain[i + 1]!, 0);
        const length = a.distanceTo(b);
        if (length < 0.01) continue;
        const quat = new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(0, 1, 0),
          -Math.atan2(b.z - a.z, b.x - a.x));
        // Split each edge run into worn sub-strips with
        // gaps: intermittent paint, never a continuous frame.
        const parts = Math.max(1, Math.round(length / 0.55));
        for (let k = 0; k < parts; k += 1) {
          curbIndex += 1;
          if (wear(curbIndex) < 0.008) continue;
          const t0 = k / parts, t1 = (k + 1) / parts;
          const shrink = 0.008 + wear(curbIndex + 500) * 0.035;
          const pa = a.clone().lerp(b, t0 + shrink / parts);
          const pb = a.clone().lerp(b, t1 - shrink / parts);
          const pmid = pa.clone().add(pb).multiplyScalar(0.5);
          const plen = pa.distanceTo(pb);
          if (plen < 0.03) continue;
          curbSideMatrices.push(new THREE.Matrix4().compose(
            new THREE.Vector3(pmid.x, -0.006, pmid.z), quat,
            new THREE.Vector3(plen, 0.014, 0.062),
          ));
          curbTopMatrices.push(new THREE.Matrix4().compose(
            new THREE.Vector3(pmid.x, 0.006, pmid.z), quat,
            new THREE.Vector3(plen, 0.007, 0.068),
          ));
        }
        // Edge chips: small rock shards on the slab rim,
        // below the riding surface (flush, never a lip).
        const chipCount = Math.floor(length / 0.34);
        for (let k = 0; k < chipCount; k += 1) {
          const h = wear(curbIndex * 7 + k * 13 + 900);
          if (h < 0.45) continue;
          const at = a.clone().lerp(b, (k + h) / chipCount);
          const size = 0.02 + h * 0.035;
          chipMatrices.push(new THREE.Matrix4().compose(
            new THREE.Vector3(at.x, -0.012 - h * 0.03, at.z),
            new THREE.Quaternion().setFromEuler(
              new THREE.Euler(h * 3, h * 7, h * 5)),
            new THREE.Vector3(size, size * 0.7, size),
          ));
          chipColors.push(new THREE.Color().setHSL(
            0.08, 0.25, 0.28 + h * 0.3));
        }
      }
    }
    if (chipMatrices.length) {
      const chips = new THREE.InstancedMesh(
        new THREE.TetrahedronGeometry(1),
        new THREE.MeshStandardMaterial({
          roughness: 0.95, envMapIntensity: 0.4,
        }), chipMatrices.length);
      chipMatrices.forEach((matrix, index) => {
        chips.setMatrixAt(index, matrix);
        chips.setColorAt(index, chipColors[index]!);
      });
      chips.instanceMatrix.needsUpdate = true;
      if (chips.instanceColor) {
        chips.instanceColor.needsUpdate = true;
      }
      chips.castShadow = false;
      chips.receiveShadow = true;
      this.trackGroup.add(chips);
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
    const dashColors: THREE.Color[] = [];
    const flatQuat = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(1, 0, 0), -Math.PI / 2);
    let dashIndex = 0;
    for (let i = from; i <= to; i += 1) {
      const segment = segments[i]!;
      for (let along = 0.3; along < segment.length - 0.12;
        along += 0.72) {
        dashIndex += 1;
        const h = wear(dashIndex * 3 + 2000);
        const h2 = wear(dashIndex * 5 + 3000);
        // Per-dash wear: length, width, lateral drift and
        // fade vary; a few are heavily eroded (r06 P1).
        const at = segmentPoint(segment,
          along + (h - 0.5) * 0.08, (h2 - 0.5) * 0.045);
        const dashQuat = new THREE.Quaternion()
          .setFromAxisAngle(new THREE.Vector3(0, 1, 0),
            headingYaw(segment.heading)
            + (h2 - 0.5) * 0.03).multiply(flatQuat);
        dashMatrices.push(new THREE.Matrix4().compose(
          world(at, 0.045), dashQuat,
          new THREE.Vector3(
            0.33 + h * 0.07, 0.07 + h2 * 0.012, 1),
        ));
        const fade = h < 0.18 ? 0.68 : 0.88 + h2 * 0.12;
        dashColors.push(new THREE.Color(fade, fade, fade * 0.98));
      }
    }
    // Corner bisector dashes (r11 P1 markings fragmented at
    // 90-degree joints): one dash at each joint centre,
    // yawed halfway between the two headings, same draw.
    for (let i = from; i < to; i += 1) {
      const segment = segments[i]!;
      const next = segments[i + 1]!;
      const at = segmentPoint(segment, segment.length, 0);
      const yaw = (headingYaw(segment.heading)
        + headingYaw(next.heading)) / 2;
      const dashQuat = new THREE.Quaternion()
        .setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
        .multiply(flatQuat);
      dashMatrices.push(new THREE.Matrix4().compose(
        world(at, 0.045), dashQuat,
        new THREE.Vector3(0.3, 0.07, 1)));
      dashColors.push(new THREE.Color(0.92, 0.92, 0.9));
    }
    const dashes = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1), this.dashMat,
      dashMatrices.length);
    dashMatrices.forEach((matrix, index) => {
      dashes.setMatrixAt(index, matrix);
      dashes.setColorAt(index, dashColors[index]!);
    });
    dashes.instanceMatrix.needsUpdate = true;
    if (dashes.instanceColor) {
      dashes.instanceColor.needsUpdate = true;
    }
    dashes.receiveShadow = true;
    this.trackGroup.add(dashes);

    for (let i = from; i <= to; i += 1) {
      const segment = segments[i]!;
      this.addSegmentMarks(snapshot, segment);
      for (const star of segment.sparks) {
        // r07 P1: gems floated off the edge over water
        // (fork branch lane half+0.12, corner apex, edge
        // spark lines). Display position clamps inside the
        // painted edge and short of the corner notch; the
        // collect point in the core is unchanged.
        const half = segment.width / 2;
        const lane = clamp(star.lane,
          -(half - 0.44), half - 0.44);
        const along = clamp(star.corner
          ? Math.min(star.along, segment.length - 0.72)
          : star.along, 0.38, segment.length - 0.38);
        this.starEntries.push({
          segment, along, lane,
          corner: star.corner, id: star.id,
        });
        if (star.corner) {
          const at = segmentPoint(segment, along, lane);
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(GEM_RING_RADIUS_TILES, 0.015, 8, 28),
            this.railMat);
          ring.position.copy(world(at, GEM_HOVER_Y));
          ring.rotation.x = Math.PI / 2.4;
          this.trackGroup.add(ring);
          this.ringMeshes.push({
            mesh: ring, segment, along, lane, id: star.id,
          });
        }
      }
      if (segment.modifier && i >= snapshot.segmentIndex
        && i <= snapshot.segmentIndex + 2) {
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
    this.buildGemInstances();
    this.rebuildFinish(snapshot);
  }

  // One instanced draw each for gems, their dark outline
  // shells (council: no camouflage against the curb) and
  // the contact shadows anchoring them to the road (r07).
  private buildGemInstances(): void {
    const count = this.starEntries.length;
    if (!count) return;
    const gemGeo = new THREE.OctahedronGeometry(GEM_RADIUS_TILES);
    this.gemMesh = new THREE.InstancedMesh(gemGeo,
      new THREE.MeshStandardMaterial({
        color: 0xc47f0e, emissive: 0x5c3600,
        emissiveIntensity: 0.28, roughness: 0.12,
        metalness: 0.08,
        envMapIntensity: 2.7 * this.perfSettings.envIntensity
          / TIERS.balanced.envIntensity,
        flatShading: true,
      }), count);
    this.gemOutline = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(GEM_RADIUS_TILES),
      new THREE.MeshBasicMaterial({
        color: 0x2a1a05, side: THREE.BackSide,
      }), count);
    const shadowGeo = new THREE.CircleGeometry(0.09, 20);
    shadowGeo.rotateX(-Math.PI / 2);
    this.gemShadow = new THREE.InstancedMesh(shadowGeo,
      new THREE.MeshBasicMaterial({
        color: 0x06121c, transparent: true, opacity: 0.42,
        depthWrite: false,
      }), count);
    for (const mesh of [this.gemMesh, this.gemOutline,
      this.gemShadow]) {
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      this.trackGroup.add(mesh);
    }
    this.gemShadow.renderOrder = 3;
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
      .lerp(c("ribbonTopFar"), 0.16);
    // Slab side + curb follow the distance theme (blue at 50m).
    // r07: theme tint is a hint, not a wash: lerping 0.62
    // toward pale stone keeps the photo strata bands
    // (ochre/pale/dark) readable under every theme.
    this.sideMat.color.copy(themeColor("slabSide"))
      .lerp(new THREE.Color(0xbdb8ae), 0.74);
    this.sideMat.emissive.copy(themeColor("curbSide"))
      .multiplyScalar(0.03);
    // Edge paint stays desaturated under every theme: worn
    // paint, not a saturated frame (r06 P0).
    this.railMat.color.copy(themeColor("curbTop"))
      .lerp(new THREE.Color(0x9a938a), 0.38);
    this.railMat.emissive.copy(themeColor("curbSide"))
      .multiplyScalar(0.25);
    this.railSideMat.color.copy(themeColor("curbSide"))
      .lerp(new THREE.Color(0x7d7468), 0.5);
    this.railSideMat.emissive.copy(themeColor("curbSide"))
      .multiplyScalar(0.2);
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
      // r07: the trail read as a dark ghost stripe under
      // the dashes. Thinner, shorter, fainter: a tyre line,
      // not a second centre line.
      // r13: no skid-smear streak in normal riding (r12 P1);
      // the trail only reads during/just after a skid turn.
      const fade = Math.max(0, 1 - age / 55);
      const width = (skidRecent && age < 22 ? 0.042 : 0.02)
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
      const alpha = (skidRecent && age < 22 ? 0.3 : 0.04)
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
          pos: exit.clone(),
          origin: exit,
          vel: headingVel.add(outward).add(
            new THREE.Vector3(0, 0.7, 0)),
          angle: 0,
          spin: (snapshot.heading === "u" ? 1 : -1) * 2.2,
        };
      }
      const body = this.fallState;
      if (stepDt > 0 && snapshot.fallSeconds < 1.1) {
        body.vel.y -= 13 * stepDt;
        // r14 game-over clip (P1): horizontal travel damps
        // and is capped from the exit point, and the rest
        // depth below puts the settled hero fully behind
        // the game-over card (reviewer's either/or), never
        // peeking/clipped at an edge.
        const damp = Math.exp(-1.9 * stepDt);
        body.vel.x *= damp; body.vel.z *= damp;
        body.pos.addScaledVector(body.vel, stepDt);
        body.angle += body.spin * stepDt;
        body.spin *= Math.exp(-1.4 * stepDt);
        const dx = body.pos.x - body.origin.x;
        const dz = body.pos.z - body.origin.z;
        const travel = Math.hypot(dx, dz);
        const MAX_TRAVEL = 0.72;
        if (travel > MAX_TRAVEL) {
          body.pos.x = body.origin.x + dx / travel * MAX_TRAVEL;
          body.pos.z = body.origin.z + dz / travel * MAX_TRAVEL;
          body.vel.x = 0; body.vel.z = 0;
        }
      }
      // Rest near the waterline (WATER_Y -1.72): hero has
      // fallen to the water, card covers the settled frame.
      if (body.pos.y < -1.38) {
        body.pos.y = -1.38;
        if (body.vel.y < -2) body.vel.y *= -0.15;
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

    // 3D teddy+Vespa (Ganesh: "Teddy and Vespa is ok"):
    // true yaw through the turn arc, lean/skid/fall as
    // whole-body transforms. Sprite hides once GLBs load and
    // remains the load-failure fallback.
    const heroYawMirror = this.turnFromMirror
      + (this.turnToMirror - this.turnFromMirror) * turnEase;
    this.hero.update({
      pos: riderPos,
      yaw: this.heroYawOverride ?? (heroYawMirror * Math.PI / 6
        + (this.turnSkid ? turnBump * turnDir * 0.14 : 0)),
      lean: -(leanAngle + profileLean) * 0.9,
      pitch: clamp(this.suspension.value, -0.4, 0.4) * 0.05,
      fallAngle: this.pose === "sad" ? fallAngle : 0,
      bob,
      time: ambientSeconds,
      speed: snapshot.phase === "playing" ? snapshot.speed : 0,
      celebrate: this.pose === "celebrate",
    });
    if (this.hero.ready) {
      this.rider.visible = false;
      this.riderTurn.visible = false;
    }
    const tailAt = riderPos.clone()
      .addScaledVector(headingVector(snapshot.heading), -0.62);
    this.tailGlow.position.set(
      tailAt.x, riderPos.y + 0.55, tailAt.z);
    this.tailGlow.scale.set(0.27, 0.2, 1);
    this.tailGlow.visible = this.pose === "ride";
    // Contact shadow + judged point at the true position.
    const shadowAt = ballWorld;
    // Airborne hero: fake contact/blob shadows vanish at
    // once (they read as black streaks floating on water);
    // the dynamic sun shadow still grounds the fall.
    const shadowFade = falling ? 0 : 1;
    this.contactShadow.position.set(
      shadowAt.x, 0.06, shadowAt.z);
    (this.contactShadow.material as THREE.MeshBasicMaterial)
      .opacity = 0.92 * shadowFade;
    this.contactShadow.rotation.z =
      snapshot.heading === "u" ? -0.52 : 0.52;
    // Soft blob offset along the sun's shadow direction
    // (sun at -x,-z, so shadow falls +x,+z), tight to the
    // contact patches instead of detached (r06 P1).
    this.shadowBlob.position.set(
      shadowAt.x + 0.2, 0.045, shadowAt.z + 0.16);
    (this.shadowBlob.material as THREE.MeshBasicMaterial).opacity =
      0.1 * shadowFade;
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

    // Stars bob/spin, hide taken; glyphs bob. Instanced
    // matrices compose here; taken gems scale to zero.
    if (this.gemMesh && this.gemOutline && this.gemShadow) {
      const matrix = new THREE.Matrix4();
      const quat = new THREE.Quaternion();
      const pos = new THREE.Vector3();
      const scale = new THREE.Vector3();
      const yAxis = new THREE.Vector3(0, 1, 0);
      this.starEntries.forEach((star, index) => {
        const taken = star.segment.sparks
          .find((s) => s.id === star.id)?.taken ?? false;
        const bob = this.reducedMotion ? 0
          : Math.sin(ambientSeconds * 3.2 + star.id) * 0.04;
        const at = segmentPoint(star.segment,
          star.along, star.lane);
        const base = world(at, 0);
        const size = taken ? 0 : star.corner ? GEM_CORNER_SCALE : 1;
        quat.setFromAxisAngle(yAxis, this.reducedMotion
          ? star.id : ambientSeconds * 2.4 + star.id);
        pos.set(base.x, GEM_HOVER_Y + bob, base.z);
        scale.set(size, size * 1.15, size);
        matrix.compose(pos, quat, scale);
        this.gemMesh!.setMatrixAt(index, matrix);
        scale.set(size * 1.07, size * 1.22, size * 1.07);
        matrix.compose(pos, quat, scale);
        this.gemOutline!.setMatrixAt(index, matrix);
        // Shadow stays on the asphalt under the gem and
        // shrinks as the gem bobs up: anchored, not floating.
        const shadowScale = size * (1 - bob * 1.6);
        // Sun at (-7.5,11.5,-6): shadow falls (+x,+z), same
        // direction as hero cast/contact (r09 P1 consistency).
        pos.set(base.x + 0.03, 0.03, base.z + 0.025);
        scale.set(shadowScale * 1.18, 1, shadowScale * 0.8);
        matrix.compose(pos,
          new THREE.Quaternion().setFromAxisAngle(
            yAxis, -0.67), scale);
        this.gemShadow!.setMatrixAt(index, matrix);
      });
      this.gemMesh.instanceMatrix.needsUpdate = true;
      this.gemOutline.instanceMatrix.needsUpdate = true;
      this.gemShadow.instanceMatrix.needsUpdate = true;
    }
    for (const ring of this.ringMeshes) {
      const taken = ring.segment.sparks
        .find((s) => s.id === ring.id)?.taken ?? false;
      ring.mesh.visible = !taken;
      if (!taken && !this.reducedMotion) {
        ring.mesh.rotation.y += stepDt * 2.4;
        ring.mesh.position.y = GEM_HOVER_Y
          + Math.sin(ambientSeconds * 3.2 + ring.id) * 0.04;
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
    const fogNear = lantern ? 7 : 40;
    const fogFar = lantern ? 30 : 155;
    fog.near = lerp(fog.near, fogNear, 0.06);
    fog.far = lerp(fog.far, fogFar, 0.06);
    this.hemi.intensity = lerp(
      this.hemi.intensity, lantern ? 0.3 : 0.48, 0.06);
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
    if (this.cam.anchored) {
      this.camYaw = 0;
      this.camLateral = 0;
      const anchor = falling && snapshot.fallAt
        ? world(snapshot.fallAt, 0) : ballWorld;
      this.camTarget.set(
        anchor.x, 0, anchor.z - this.cam.lookahead);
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

    // Backdrop follows the action; animation is calm and freezes
    // under reduced motion.
    // Parallax optic flow: backdrop follows at 97%, island
    // cutouts lag further, so depth moves against the road.
    const flow = this.reducedMotion ? 1 : 0.97;
    this.backdrop.position.set(
      this.camTarget.x * flow, 0, this.camTarget.z * flow);
    if (!this.reducedMotion) {
      [...this.islandCutouts, ...this.islandShadows]
        .forEach((cutout, index) => {
          const base = cutout.userData.baseX as number | undefined;
          if (base !== undefined) {
            cutout.position.x = base
              - this.camTarget.x * (0.04 + (index % 2) * 0.012);
          }
        });
    }
    if (!this.reducedMotion && stepDt > 0) {
      this.skyMat.uniforms.time!.value = ambientSeconds;
      this.oceanTime.value = ambientSeconds;
      if (this.oceanPhotoTex) {
        this.oceanPhotoTex.offset.x =
          (ambientSeconds * 0.0015) % 1;
        this.oceanPhotoTex.offset.y =
          (ambientSeconds * 0.001) % 1;
      }
      for (const cloud of this.clouds) {
        cloud.position.x += stepDt * 1.6;
        if (cloud.position.x > 30) cloud.position.x = -30;
      }
    }
    // Sun rides the hero (not the camera target), snapped to
    // a coarse grid: tight shadow frustum stays centred on
    // the caster and texels do not swim as the road flows.
    const sunTarget = new THREE.Vector3(
      Math.round(riderPos.x / SHADOW_SNAP) * SHADOW_SNAP, 0,
      Math.round(riderPos.z / SHADOW_SNAP) * SHADOW_SNAP);
    this.sun.target.position.copy(sunTarget);
    this.sun.position.copy(sunTarget).add(SUN_OFFSET);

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
