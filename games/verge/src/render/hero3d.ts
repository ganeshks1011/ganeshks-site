// 3D hero: TRELLIS (MIT) combined Cookie-on-Vespa GLB,
// generated free from the straight-facing Cookie reference
// (plan/ASSETS.md). Single static mesh, no rig: motion is
// whole-body yaw/lean/pitch, scarf/ear/paw identity and tail
// light are procedural overlays. Sprite stays load fallback.
// Iteration fixes vs v33 trial (council 5.7/5.9 vs v32 6.5):
// fresnel rim separation black-on-black, teal Vespa grade,
// tan rear identity, stronger grounding shadows (renderer).
// v36 (Ganesh 2026-12-29, true 3D + scene lighting): hero
// casts/receives the directional shadow, physical material
// splits clearcoat paint from sheen plush per fragment, so
// sun/hemi/PMREM shape the hero like the road it rides on.
// r12 (Ganesh 2026-12-30): "there are 2 cookies" + "make the
// scooter smaller than cookie". ALL procedural bear overlays
// (torso/limbs/paws/ears) deleted: the GLB is the single
// Cookie silhouette, regraded black-fur in shader (tan only
// where the baked texture is warm: muzzle/belly/paws/inner
// ears). Bear-up/scooter-down is a vertex deform on the one
// combined mesh (above seat scale up, below scale down) and
// the procedural scooter parts sit in a shrunk subgroup.
// r13 (review 7.6): tan identity insets on the SAME silhouette
// (inner ears, paw caps/pads -- marks, not limbs), true-black
// directional pile with narrow rim separation, readable scooter
// cues (stitch/tread/bar-ends/floorboard/rack grid).
// r14 (review 7.9 P1 material read, no new post): continuous
// matte-tan belly + larger muzzle/nose/eyes + scarf front tails,
// additive clump/strand pile with stronger rim/crease separation,
// clean teal with visible clearcoat sky band, darker chrome,
// smaller darker mirrors (not binocular eyes).
// r15 (review 8.2 P1s): black directional pile (crest-only
// vertical streaks, head/torso interior darker, rim/sheen
// carry plush), gloss seat separated from matte torso with
// clean engine recess + tail cowl, continuous wider belly
// with outward short scarf tails and one legible knot.
// r16 (review 8.4 P1s): seat env lift killed (near-black
// gloss leather, narrow edge highlight, dark stitch merged
// into trim), front knot low on one belly edge with a single
// tail (no bow lumps) over one continuous belly oval,
// neutral grey chrome/mirrors, engine flattened to a solid
// dark recess, visible centreline clearcoat streak, coarser
// longer pile crests + stronger silhouette fuzz at 390px.
// r17 (review 8.5 P1s): scarf band visible across the neck
// with the knot ON the band at the belly edge (not a spot on
// the belly), larger eyes/catchlights, mirror glass moved in
// FRONT of its backing shell (dark shell was occluding the
// glass from the front), coarser/stronger crest pile + rim +
// arm-crease separation at 390px, wider brighter centreline
// clearcoat streak, thicker brighter chrome, engine band
// flattened regardless of paint mask.
import * as THREE from "three";
import { GLTFLoader } from
  "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from
  "three/examples/jsm/utils/BufferGeometryUtils.js";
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
    const len = 5 + rand() * 10, lean = (rand() - 0.5) * 1.4;
    const shade = 92 + Math.floor(rand() * 72);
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

// Fur normal map (Ganesh graphics list #3, r13): Sobel of
// the strand height field, so pile direction catches light
// as geometry, not only albedo/bump derivative. Tangent-space
// RGB, strands combed along +v like the bump field.
function furNormal(): THREE.CanvasTexture {
  const size = 256;
  const height = new Float32Array(size * size).fill(0.5);
  let seed = 11;
  const rand = () => { seed = (seed * 16807) % 2147483647;
    return seed / 2147483647; };
  for (let i = 0; i < 12000; i += 1) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const len = 7 + Math.floor(rand() * 14);
    const v = 0.35 + rand() * 0.45;
    for (let k = 0; k < len; k += 1) {
      const yy = (y + k) % size;
      const xx = (x + Math.round(Math.sin(k * 0.7) * 1.2)
        + size) % size;
      height[yy * size + xx] = v * (1 - k / (len * 1.6));
    }
  }
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const at = (x: number, y: number) =>
    height[((y + size) % size) * size + ((x + size) % size)]!;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * 1.35;
      const dy = (at(x, y + 1) - at(x, y - 1)) * 1.35;
      const inv = 1 / Math.hypot(dx, dy, 1);
      const o = (y * size + x) * 4;
      img.data[o] = (-dx * inv * 0.5 + 0.5) * 255;
      img.data[o + 1] = (-dy * inv * 0.5 + 0.5) * 255;
      img.data[o + 2] = (inv * 0.5 + 0.5) * 255;
      img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = 4;
  return tex;
}

// Procedural fur colour map for the overlay sculpt parts
// (r09 P0 clay torso/arms/legs): thousands of short strands
// in three browns, drawn top-to-bottom so sphere/cylinder UVs
// comb the pile down the body like the GLB head texture.
function furTexture(
  base: string, dark: string, light: string, seedStart: number,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
  let seed = seedStart;
  const clumpRand = () => { seed = (seed * 16807) % 2147483647;
    return seed / 2147483647; };
  // Guard-hair clumps (r11 P0 uniform felt): elongated
  // dark/light patches the strands then comb over, so the
  // pile breaks into tufts at hero distance.
  for (let i = 0; i < 340; i += 1) {
    const x = clumpRand() * 256, y = clumpRand() * 256;
    ctx.fillStyle = clumpRand() < 0.55 ? dark : light;
    ctx.globalAlpha = 0.07 + clumpRand() * 0.15;
    ctx.beginPath();
    ctx.ellipse(x, y, 1.5 + clumpRand() * 4,
      12 + clumpRand() * 26, (clumpRand() - 0.5) * 0.22,
      0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const rand = () => { seed = (seed * 16807) % 2147483647;
    return seed / 2147483647; };
  for (let i = 0; i < 14000; i += 1) {
    const x = rand() * 256, y = rand() * 256;
    const len = 5 + rand() * 11, lean = (rand() - 0.5) * 3;
    const r = rand();
    ctx.strokeStyle = r < 0.42 ? dark : r < 0.86 ? base : light;
    ctx.globalAlpha = 0.25 + rand() * 0.35;
    ctx.lineWidth = rand() < 0.12 ? 1.6 : 1;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + lean, y + len); ctx.stroke();
    if (x < 4 || x > 252) {
      const wrap = x < 4 ? 256 : -256;
      ctx.beginPath(); ctx.moveTo(x + wrap, y);
      ctx.lineTo(x + lean + wrap, y + len); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.6, 1.6);
  tex.anisotropy = 4;
  return tex;
}

// Knit rib for the scarf: vertical ribs + row shading, used
// as map tint and bump so the ribbon reads woven cloth.
function knitTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128; canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#571622"; ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 8) {
    ctx.fillStyle = "rgba(232,170,158,0.16)";
    ctx.fillRect(x, 0, 3, 128);
    ctx.fillStyle = "rgba(40,4,10,0.45)";
    ctx.fillRect(x + 5, 0, 3, 128);
  }
  for (let y = 0; y < 128; y += 6) {
    ctx.fillStyle = "rgba(40,4,10,0.18)";
    ctx.fillRect(0, y, 128, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  return tex;
}

// Tyre tread bump: chevron blocks. Torus UV runs u around
// the circumference, v around the tube, so chevrons repeat
// along u and meet at the centre rib.
function treadBump(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256; canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#404040"; ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = "#c8c8c8";
  for (let i = 0; i < 8; i += 1) {
    const x = i * 32;
    ctx.save();
    ctx.translate(x + 16, 64);
    ctx.rotate(0.6); ctx.fillRect(-5, -58, 10, 52);
    ctx.rotate(-1.2); ctx.fillRect(-5, 6, 10, 52);
    ctx.restore();
  }
  ctx.fillStyle = "#909090"; ctx.fillRect(0, 60, 256, 8);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

// Fur shell (r06 P0): the GLB cloned, pushed out along its
// normals, alpha only at grazing angles with strand breakup.
// Breaks the razor silhouette on head/ears/body/arms without
// a transparent main mesh. No shadow cast (cost + acne).
function furShellMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    side: THREE.FrontSide,
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main() {
        vP = position;
        float bear = smoothstep(-0.10, 0.02, position.y);
        vec3 base = position;
        base.xz *= mix(0.80, 1.16, bear);
        base.y = -0.04 + (position.y + 0.04)
          * mix(0.90, 1.10, bear);
        vec3 pushed = base + normal * 0.03;
        vec4 mv = modelViewMatrix * vec4(pushed, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      float hash(vec3 p) {
        // Sin-free (r16 perf, same strand read).
        p = fract(p * vec3(0.1031, 0.1030, 0.0973));
        p += dot(p, p.yxz + 33.33);
        return fract((p.x + p.y) * p.z);
      }
      void main() {
        // Plush region only: above the seat/bodywork line.
        if (vP.y < -0.06) discard;
        float ndv = clamp(dot(normalize(vN), normalize(vV)),
          0.0, 1.0);
        // r16: coarser, longer strand cells so the fuzz
        // breaks the silhouette at 390px, not only closeup.
        float rim = pow(1.0 - ndv, 1.55);
        if (rim < 0.04) discard;
        float strand = hash(floor(vec3(
          vP.x * 108.0, vP.y * 5.0, vP.z * 108.0)));
        float alpha = rim * (0.19 + strand * 0.52);
        if (alpha < 0.03) discard;
        vec3 warm = vec3(0.092, 0.097, 0.118);
        vec3 dark = vec3(0.014, 0.014, 0.018);
        gl_FragColor = vec4(mix(dark, warm, strand), alpha);
      }`,
  });
}

// Brushed exhaust steel: grey gradient with straw/blue
// heat bands toward the header end (cylinder v axis).
function canvasTextureHeat(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128; canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#5d6165");
  grad.addColorStop(0.3, "#7c7f82");
  grad.addColorStop(0.55, "#8a7a5e");
  grad.addColorStop(0.72, "#5e6a78");
  grad.addColorStop(0.88, "#6e6250");
  grad.addColorStop(1, "#4c4f52");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);
  let seed = 29;
  const rand = () => { seed = (seed * 16807) % 2147483647;
    return seed / 2147483647; };
  for (let i = 0; i < 700; i += 1) {
    ctx.fillStyle = rand() < 0.5
      ? "rgba(30,32,34,0.25)" : "rgba(200,204,206,0.2)";
    ctx.fillRect(rand() * 128, rand() * 256,
      6 + rand() * 22, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function grade(source: THREE.Material): THREE.MeshPhysicalMaterial {
  const std = source as THREE.MeshStandardMaterial;
  const mat = new THREE.MeshPhysicalMaterial({
    map: std.map ?? null,
    roughness: 0.7,
    // Barely-there emissive lift only: v35's 0.04 self-lit
    // the hero flat against the sun-lit road.
    emissive: 0xffffff,
    emissiveMap: std.map ?? null,
    emissiveIntensity: 0.005,
    metalness: 0.02,
    envMapIntensity: 0.82,
    bumpMap: furBump(), bumpScale: 0.18,
    normalMap: furNormal(),
    normalScale: new THREE.Vector2(0.55, 0.55),
    // Masked per fragment below: clearcoat only on paint,
    // sheen only on plush. One mesh, two real materials.
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    sheen: 0.68,
    sheenColor: new THREE.Color(0x454f5e),
    sheenRoughness: 0.85,
  });
  mat.customProgramCacheKey = () => "hero-trellis-grade-v47";
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>",
        "#include <common>\nvarying vec3 vHeroPos;")
      .replace("#include <begin_vertex>",
        `#include <begin_vertex>
        vHeroPos = position;
        // r12 bear-up/scooter-down on the combined mesh:
        // Cookie (above seat) grows, scooter shrinks.
        float heroBear = smoothstep(-0.10, 0.02, position.y);
        transformed.xz *= mix(0.80, 1.16, heroBear);
        transformed.y = -0.04 + (position.y + 0.04)
          * mix(0.90, 1.10, heroBear);`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vHeroPos;
        float gTeal; float gFur; float gTan;
        float gSeat; float gTyre; float gStrand;
        float heroHash(vec3 p) {
          p = fract(p * vec3(0.1031, 0.1030, 0.0973));
          p += dot(p, p.yxz + 33.33);
          return fract((p.x + p.y) * p.z);
        }
        // Smooth value noise (r14): hash cells read as
        // blocky patches on tan/paint; interpolated noise
        // reads as pile clumps / clean panel tone instead.
        float heroNoise(vec3 p) {
          vec3 i = floor(p); vec3 f = fract(p);
          vec3 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(heroHash(i), heroHash(i + vec3(1,0,0)), u.x),
                mix(heroHash(i + vec3(0,1,0)),
                    heroHash(i + vec3(1,1,0)), u.x), u.y),
            mix(mix(heroHash(i + vec3(0,0,1)),
                    heroHash(i + vec3(1,0,1)), u.x),
                mix(heroHash(i + vec3(0,1,1)),
                    heroHash(i + vec3(1,1,1)), u.x), u.y), u.z);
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
          // r17: tyre mask restricted to the wheel centre
          // band; dark bodywork sides were classified tyre
          // and got tread flecks = diamond-plate pattern.
          float tyre = (1.0 - smoothstep(0.015, 0.05, lum))
            * (1.0 - smoothstep(-0.42, -0.3, vHeroPos.y))
            * (1.0 - smoothstep(0.07, 0.13, abs(vHeroPos.x)));
          float paint = max(tealness, lower * (1.0 - tyre));
          // r14 clean panel (P1 camo noise): paint tone is a
          // smooth vertical gradient, baked-texture luminance
          // only whispers. Gloss comes from clearcoat + the
          // sky band below, not albedo speckle.
          vec3 teal = mix(vec3(0.001, 0.07, 0.08),
              vec3(0.003, 0.155, 0.16),
              smoothstep(-0.42, 0.02, vHeroPos.y))
            * (0.94 + lum * 0.14);
          c = mix(c, teal, paint * 0.9);
          float bodywork = (1.0 - smoothstep(-0.05, 0.01, vHeroPos.y)) * (1.0 - tyre);
          c = mix(c, teal * (0.96 + lum * 0.08), bodywork * 0.94);
          float warm = smoothstep(0.03, 0.14, c.r - c.b)
            * smoothstep(0.12, 0.32, lum);
          // r14 matte tan plush, not metallic gold patches:
          // desaturated golden-tan, compressed luminance.
          c = mix(c, vec3(0.56, 0.39, 0.21)
            * (0.66 + lum * 0.42), warm * 0.92);
          // r12 Cookie identity FIRST: fur is BLACK. Every
          // non-tan, non-paint fragment above the seat maps
          // to neutral near-black (texture luminance kept as
          // pile shading); tan survives only where warm.
          float blackFur = smoothstep(-0.16, -0.02, vHeroPos.y)
            * (1.0 - paint) * (1.0 - tyre)
            * (1.0 - warm);
          vec3 black = vec3(0.004, 0.004, 0.006)
            + vec3(lum * 0.026, lum * 0.026, lum * 0.032);
          c = mix(c, black, blackFur * 0.94);
          // Seat: dark band between bear and bodywork, with
          // a stitched seam line across it.
          float seat = (1.0 - smoothstep(0.03, 0.12, lum))
            * smoothstep(-0.24, -0.16, vHeroPos.y)
            * (1.0 - smoothstep(-0.04, 0.03, vHeroPos.y))
            * (1.0 - paint);
          float seatStitch = seat
            * (1.0 - smoothstep(0.0, 0.012, abs(vHeroPos.y + 0.13)))
            * step(0.5, fract(vHeroPos.x * 26.0));
          // r16: seat band near-black, stitch a whisper;
          // the r15 band + bright stitch read silver-bronze.
          c = mix(c, vec3(0.01, 0.009, 0.008), seat * 0.94);
          c += vec3(0.045, 0.04, 0.032) * seatStitch;
          // Plush fur (r06): directional low-contrast pile,
          // not uniform speckle. Strands stretch down the
          // body (fine across, long along y), clumps group
          // them, tips warm where the sun catches the pile.
          float fur = (1.0 - paint) * (1.0 - seat)
            * (1.0 - tyre)
            * smoothstep(-0.16, -0.02, vHeroPos.y);
          float strand = heroHash(floor(vec3(
            vHeroPos.x * 150.0, vHeroPos.y * 7.0,
            vHeroPos.z * 150.0)));
          float clump = heroHash(floor(vec3(
            vHeroPos.x * 26.0, vHeroPos.y * 9.0,
            vHeroPos.z * 26.0)));
          // Pile lays DOWN the body: long strand cells (fine
          // across, stretched along y) over darker roots, so
          // sunlit fur reads black plush with direction, not
          // uniform grey felt (r12 P1).
          // r14 visible pile: multiplicative variation on
          // near-black is invisible, so clump/strand value is
          // ADDITIVE and directional (stretched along y).
          // Interior stays black; clump crests catch cool
          // light, roots sink. Tan gets only gentle pile
          // variation so it stays one plush surface.
          // r15 black pile (P1 grey speckle/stone): only
          // crest streaks catch light, roots go darker than
          // base, strands stretch far along y (190 across,
          // 5 along) so direction reads downward; head and
          // upper torso interior dimmed most, rim/sheen
          // below carry the plush outline instead.
          float clumpN = heroNoise(vec3(
            vHeroPos.x * 13.0, vHeroPos.y * 4.0,
            vHeroPos.z * 13.0));
          // r16 pile legible at 390px (P1 velvet felt ball):
          // coarser across (150), longer along y (4), crest
          // gain up but crest window narrower, so strands
          // read as direction without grey speckle returning.
          // r17 strand legibility at 390px (P1 matte black
          // mass): coarser strands (118 across) so a strand
          // spans real pixels at play size, crest gain up,
          // head dimming eased. Crests only -- roots and
          // interior stay black, no albedo lift.
          float strandN = heroNoise(vec3(
            vHeroPos.x * 118.0, vHeroPos.y * 3.4,
            vHeroPos.z * 118.0));
          float pileCrest = smoothstep(0.52, 0.95, strandN);
          float clumpCrest = smoothstep(0.46, 0.94, clumpN);
          float headDim = 1.0 - 0.24
            * smoothstep(0.42, 0.72, vHeroPos.y);
          c += vec3(0.62, 0.68, 0.85) * fur * headDim
            * ((clumpCrest - 0.35) * 0.03
              + (pileCrest - 0.3) * 0.048);
          c *= 1.0 + (clump - 0.5) * 0.1 * fur;
          c += vec3(0.5, 0.38, 0.24) * warm
            * (strandN - 0.5) * 0.045;
          // Lighter guard-hair tips high on the body, darker
          // roots low: pile direction, not uniform noise.
          c += vec3(0.006, 0.006, 0.008) * fur
            * (0.3 + strand * 0.7)
            * smoothstep(-0.02, 0.38, vHeroPos.y);
          c *= 1.0 - fur * 0.34
            * (1.0 - smoothstep(-0.14, 0.1, vHeroPos.y));
          // r09 P0: NO metallic flake. The r08 sparkle cells
          // plus the fur bump on paint read as glitter, not
          // clearcoat. Paint is one smooth broad highlight;
          // the bump normal is restored for paint below.
          // Soft compression shadow where body meets seat.
          float squash = fur
            * (1.0 - smoothstep(-0.1, 0.02, vHeroPos.y));
          c *= 1.0 - squash * 0.35;
          // Baked AO (graphics #6): contact darkening under
          // the scarf/chin band and in the arm-torso crease,
          // where SSAO would cost a post pass we reject.
          float scarfAo = fur
            * smoothstep(0.34, 0.46, vHeroPos.y)
            * (1.0 - smoothstep(0.56, 0.68, vHeroPos.y));
          float creaseAo = fur
            * smoothstep(0.3, 0.42, abs(vHeroPos.x))
            * (1.0 - smoothstep(0.52, 0.64, abs(vHeroPos.x)))
            * smoothstep(-0.05, 0.12, vHeroPos.y)
            * (1.0 - smoothstep(0.3, 0.45, vHeroPos.y));
          c *= 1.0 - scarfAo * 0.38 - creaseAo * 0.68;
          // Panel gaps on the bodywork: dark seams where the
          // leg shield meets the side cowls and along the
          // floorboard edge, so teal separates into panels.
          float gapSide = paint
            * (1.0 - smoothstep(0.0, 0.014,
              abs(abs(vHeroPos.x) - 0.21)))
            * smoothstep(-0.34, -0.2, vHeroPos.y)
            * (1.0 - smoothstep(-0.08, 0.0, vHeroPos.y));
          float gapFloor = paint
            * (1.0 - smoothstep(0.0, 0.012,
              abs(vHeroPos.y + 0.3)))
            * smoothstep(0.1, 0.18, abs(vHeroPos.x));
          c *= 1.0 - max(gapSide, gapFloor) * 0.45;
          // r15 engine recess (P1 muddy seat/tank/engine
          // mass): side band under the seat sinks to a
          // simple dark recess, separating gloss seat above
          // from teal cowl below instead of patterned block.
          // r16 engine solid recess (P1 filigree lace):
          // flatten to near-solid dark instead of scaling
          // the baked pattern, rear half only (local -z is
          // body rear after the PI yaw), wider/taller band.
          // r17: pattern survived where the paint mask
          // failed (dark diamond-plate fragments), so the
          // recess flattens the whole lower side band
          // regardless of mask, wider and taller.
          float engine = 1.0
            * smoothstep(-0.56, -0.46, vHeroPos.y)
            * (1.0 - smoothstep(-0.16, -0.07, vHeroPos.y))
            * smoothstep(0.06, 0.15, abs(vHeroPos.x))
            * (1.0 - smoothstep(-0.08, 0.16, vHeroPos.z));
          c = mix(c, vec3(0.005, 0.014, 0.016),
            engine * 0.96);
          // r08: back stitch seam removed outright; it was
          // the single strongest stuffed-toy tell.
          // Tyre tread blocks on the dark lower band.
          float tread = tyre * step(0.5,
            fract((vHeroPos.x + vHeroPos.z) * 90.0));
          c *= 1.0 - tread * 0.35;
          c += vec3(0.045) * tyre * (1.0 - tread);
          gTeal = paint; gFur = fur; gTan = warm;
          gSeat = seat; gTyre = tyre;
          gStrand = strand;
          diffuseColor.rgb = c;
        }`)
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        // Paint clearcoat-smooth, fur matte, seat satin,
        // tyre rough: one mesh, four real materials.
        // Roughness variation (graphics #4): paint polish
        // varies, fur pile tips rougher than roots.
        roughnessFactor = mix(roughnessFactor,
          0.08 + gStrand * 0.04, gTeal);
        roughnessFactor = mix(roughnessFactor,
          0.94 + gStrand * 0.06, max(gFur, gTan));
        roughnessFactor = mix(roughnessFactor, 0.3, gSeat);
        roughnessFactor = mix(roughnessFactor, 0.96, gTyre);`)
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
        metalnessFactor = mix(metalnessFactor, 0.08, gTeal);
        metalnessFactor = mix(metalnessFactor, 0.0,
          max(gFur, gTan));`)
      .replace(
        "#include <lights_physical_fragment>",
        `#include <lights_physical_fragment>
        // Clearcoat glint lives on the Vespa paint only;
        // plush sheen (warm retroreflection) on fur/tan only.
        material.clearcoat *= gTeal * (1.0 - gSeat);
        material.clearcoatRoughness
          = mix(0.5, 0.07, gTeal);
        material.sheenColor *= max(gFur, gTan * 0.7);`)
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        {
          // Fur bump must not roughen the paint (r09 glitter):
          // restore the geometric normal where paint wins.
          normal = normalize(mix(normal, nonPerturbedNormal,
            gTeal * 0.94));
          vec3 viewDir = normalize(vViewPosition);
          float ndv = clamp(dot(normal, viewDir), 0.0, 1.0);
          // Fur fuzz halo (r06): broader, warmer grazing
          // sheen so the outline reads pile, not razor clay;
          // the shell pass below breaks the silhouette edge.
          float fuzz = pow(1.0 - ndv, 2.4) * max(gFur, gTan);
          diffuseColor.rgb += fuzz * vec3(0.03, 0.03, 0.038);
          // Narrow cool rim: separates arm from torso and
          // head from shoulders at 390px while the pile
          // interior stays true black (r12 P1).
          float rimEdge = pow(1.0 - ndv, 3.0) * gFur;
          diffuseColor.rgb += rimEdge
            * vec3(0.17, 0.18, 0.22);
          // r17 arm/torso separation (P1 merged black mass
          // at 390px): cool rim band on the arm's outer
          // surface plus the deepened crease AO above, so
          // the arm reads as its own limb against the torso.
          float armBand = gFur
            * smoothstep(0.34, 0.44, abs(vHeroPos.x))
            * (1.0 - smoothstep(0.54, 0.66, abs(vHeroPos.x)))
            * smoothstep(-0.06, 0.06, vHeroPos.y)
            * (1.0 - smoothstep(0.3, 0.44, vHeroPos.y));
          diffuseColor.rgb += armBand
            * pow(1.0 - ndv, 1.6)
            * vec3(0.13, 0.14, 0.17);
          // Paint clearcoat read (r14 P1 gloss invisible):
          // broad sky-reflection band on up-facing paint
          // plus a tighter sun glint at grazing angles.
          // r15 continuous gloss (P1 front-half only): sky
          // band keeps a floor on up-facing paint at every
          // angle so the highlight runs fender to tail.
          float skyBand = pow(clamp(normal.y * 0.5 + 0.5,
              0.0, 1.0), 2.0)
            * (0.38 + 0.62 * pow(1.0 - ndv, 1.2)) * gTeal;
          diffuseColor.rgb += skyBand
            * vec3(0.09, 0.19, 0.2);
          float glint = pow(1.0 - ndv, 2.5) * gTeal;
          diffuseColor.rgb += glint * vec3(0.14, 0.22, 0.23);
          // r16 visible clearcoat streak (P1 claimed, not
          // seen): narrow centreline sky reflection on
          // up-facing paint, fender to tail, plus the gloss
          // spine ridges in the paint parts below.
          // r17 streak visible (P1 flat mint plastic):
          // wider centreline, brighter sky colour, so one
          // unbroken highlight runs fender to tail at
          // closeup AND play size.
          float spine = gTeal
            * exp(-vHeroPos.x * vHeroPos.x * 64.0)
            * smoothstep(0.1, 0.65, normal.y);
          diffuseColor.rgb += spine
            * vec3(0.13, 0.25, 0.25);
          float fres = pow(1.0 - ndv, 5.0);
          diffuseColor.rgb += fres
            * vec3(0.03, 0.03, 0.04)
            * (1.0 - gTeal) * (1.0 - gSeat);
        }`);
  };
  return mat;
}


// Overlay parts sharing a material merge into one mesh: the
// shadow pass redraws every caster, so 17 small meshes would
// blow the balanced draw-call budget once the hero casts.
interface HeroPart {
  geo: THREE.BufferGeometry;
  pos: [number, number, number];
  euler?: [number, number, number];
  scale?: [number, number, number];
}
function mergedMesh(
  parts: HeroPart[], material: THREE.Material,
): THREE.Mesh {
  const geos = parts.map((part) => {
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(...part.pos),
      new THREE.Quaternion().setFromEuler(
        new THREE.Euler(...(part.euler ?? [0, 0, 0]))),
      new THREE.Vector3(...(part.scale ?? [1, 1, 1])));
    return part.geo.clone().applyMatrix4(matrix);
  });
  return new THREE.Mesh(mergeGeometries(geos)!, material);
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
    // Tail light (r06 P0): red lens in a dark housing on the
    // rear bodywork, facing rearward and tilted up to the
    // chase camera. Was a flat orange oval on the rear tyre.
    this.tailLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 18, 14),
      new THREE.MeshPhysicalMaterial({
        color: 0x5c0408, emissive: 0xa00810,
        emissiveIntensity: 0.85, roughness: 0.22,
        clearcoat: 1, clearcoatRoughness: 0.18,
      }));
    this.tailLight.position.set(0, 0.495, 0.504);
    this.tailLight.scale.set(0.9, 0.68, 0.62);
    this.tailLight.rotation.x = -0.35;
    this.body.add(this.tailLight);
    this.buildIdentityAndScarf();
    new GLTFLoader().load(trellisUrl, (gltf) => {
      const model = gltf.scene;
      // Bbox 0.58 x 1.0 x 1.0 centred: widen + lengthen so
      // the Vespa body clears the bear, teddy stays larger.
      model.scale.set(1.38, 1.32, 1.38);
      model.position.set(0, 0.60, 0.02);
      model.rotation.y = Math.PI;
      const shellMat = furShellMaterial();
      const meshes: THREE.Mesh[] = [];
      model.traverse((node) => {
        if (node instanceof THREE.Mesh) meshes.push(node);
      });
      for (const node of meshes) {
        if (node instanceof THREE.Mesh) {
          // TRELLIS GLB ships no NORMAL attribute: without
          // computed normals lighting renders near-black.
          node.geometry.computeVertexNormals();
          node.material = grade(node.material as THREE.Material);
          // v36: the hero finally casts onto the road.
          node.castShadow = true;
          node.receiveShadow = true;
          // r06 fur shell: same geometry, grazing alpha.
          const shell = new THREE.Mesh(node.geometry, shellMat);
          shell.castShadow = false;
          shell.receiveShadow = false;
          shell.renderOrder = 3;
          node.add(shell);
        }
      }
      this.body.add(model);
      this.ready = true;
      this.group.visible = true;
    });
  }

  // Tan rear identity, chrome hardware, real wheels, seat,
  // panel trim, scarf. Overlay parts merge per material so
  // the whole hero stays a handful of draw calls (r06).
  private buildIdentityAndScarf(): void {
    const bump = furBump();
    const knit = knitTexture();
    // r14 matte tan plush: low env, weak sheen, desaturated
    // pile colours so paws/belly/muzzle never read metallic.
    const paw = new THREE.MeshPhysicalMaterial({
      map: furTexture("#aa8456", "#8a683f", "#bf9868", 41),
      roughness: 1.0, envMapIntensity: 0.2,
      bumpMap: bump, bumpScale: 0.2,
      sheen: 0.26, sheenColor: new THREE.Color(0x9a7648),
      sheenRoughness: 0.92,
    });
    // r12: no procedural bear parts at all (duplicate-Cookie
    // P0). Scooter hardware lives in a shrunk subgroup so the
    // scooter is clearly smaller than Cookie (Ganesh steer);
    // ground contact y=0 is preserved by scaling about origin.
    const scooter = new THREE.Group();
    scooter.scale.set(0.84, 0.9, 0.84);
    this.body.add(scooter);
    const darkParts: HeroPart[] = [];
    for (const side of [-1, 1]) {
      darkParts.push({
        // Mirror backing shell: defined edge behind glass.
        // r17: BEHIND the glass (front is -z); at -0.362 it
        // sat in front and mirrors read as black lollipops.
        geo: new THREE.SphereGeometry(0.044, 14, 10),
        pos: [side * 0.378, 1.015, -0.338], scale: [1, 1.18, 0.22],
      });
    }
    // Seat stitch dashes (r16 P1 silver-bronze disc): dark
    // trim material, smaller, sunk to the cushion shoulder;
    // the bright tan ring was half the hubcap read. Merging
    // into darkParts also drops one draw call.
    for (let i = 0; i < 28; i += 1) {
      const a = (i / 28) * Math.PI * 2;
      darkParts.push({
        geo: new THREE.BoxGeometry(0.018, 0.006, 0.009),
        pos: [Math.sin(a) * 0.235, 0.655,
          0.16 + Math.cos(a) * 0.285],
        euler: [0, a, 0],
      });
    }
    // Tan identity marks on the single GLB silhouette (r13
    // P1: rear views proved no Cookie marks). Insets only --
    // inner-ear discs inside the ear outline, paw caps on the
    // arm ends at the grips, foot pads at the floorboard rear
    // edge. No limbs, no second bear. Bear-scale group (not
    // the shrunk scooter subgroup), one merged draw call.
    const tanParts: HeroPart[] = [];
    for (const side of [-1, 1]) {
      tanParts.push({
        // Inner ear: tan disc inside the ear, front-facing;
        // its outer edge peeks as a tan crescent from behind.
        geo: new THREE.SphereGeometry(0.5, 16, 12),
        pos: [side * 0.232, 1.205, -0.095],
        euler: [0.12, side * 0.35, side * -0.12],
        scale: [0.12, 0.15, 0.05],
      }, {
        // Paw cap over the grip: tan paw on the handlebar,
        // visible from the chase camera.
        geo: new THREE.SphereGeometry(0.5, 14, 10),
        pos: [side * 0.218, 0.735, -0.285],
        euler: [0.2, 0, side * 0.3],
        scale: [0.125, 0.095, 0.125],
      }, {
        // Foot pad at the floorboard rear edge: tan sole
        // facing the camera, planted contact read.
        geo: new THREE.SphereGeometry(0.5, 14, 10),
        pos: [side * 0.205, 0.21, 0.085],
        euler: [0.35, side * 0.15, 0],
        scale: [0.11, 0.13, 0.06],
      });
    }
    // r14 front identity (P1 fragments): ONE continuous tan
    // belly oval on the torso front and a larger tan muzzle,
    // both insets on the same silhouette, matte paw material.
    // r15 continuous belly (P1 fragmented patches): wider,
    // taller, flatter oval proud of the GLB dark spots, so
    // one matte-tan area survives between the scarf tails.
    // Own smooth matte material (no fur-clump texture): the
    // textured paw map put dark spots across the oval.
    // r16: one uninterrupted oval, wider and prouder, top
    // reaching the muzzle so no dark gap fragments it.
    const bellyParts: HeroPart[] = [{
      geo: new THREE.SphereGeometry(0.5, 20, 16),
      pos: [0, 0.745, -0.205], euler: [0.18, 0, 0],
      scale: [0.36, 0.45, 0.11],
    }, {
      geo: new THREE.SphereGeometry(0.5, 20, 16),
      pos: [0, 0.99, -0.34], euler: [0.1, 0, 0],
      scale: [0.265, 0.175, 0.14],
    }];
    this.body.add(mergedMesh(tanParts, paw));
    this.body.add(mergedMesh(bellyParts,
      new THREE.MeshPhysicalMaterial({
        color: 0xbc9768, roughness: 1.0,
        envMapIntensity: 0.22, bumpMap: bump,
        bumpScale: 0.08, sheen: 0.3,
        sheenColor: new THREE.Color(0x9a7648),
        sheenRoughness: 0.92,
      })));
    // Defined nose + bead eyes with catchlights (r14 P1:
    // nose merged into muzzle, eyes black-on-black). Glossy
    // dark-brown beads are how plush eyes read; the tiny
    // catchlight separates them from the black fur.
    const faceParts: HeroPart[] = [{
      geo: new THREE.SphereGeometry(0.5, 16, 12),
      pos: [0, 1.015, -0.42], euler: [0.15, 0, 0],
      scale: [0.12, 0.082, 0.06],
    }];
    const catchParts: HeroPart[] = [];
    for (const side of [-1, 1]) {
      // r17 eyes legible from the front (P1 vanished into
      // black fur): larger beads, prouder of the face,
      // bigger catchlights.
      faceParts.push({
        geo: new THREE.SphereGeometry(0.5, 14, 12),
        pos: [side * 0.112, 1.13, -0.372],
        scale: [0.082, 0.094, 0.058],
      });
      catchParts.push({
        geo: new THREE.SphereGeometry(0.5, 8, 8),
        pos: [side * 0.1, 1.155, -0.412],
        scale: [0.028, 0.028, 0.014],
      });
    }
    this.body.add(mergedMesh(faceParts,
      new THREE.MeshPhysicalMaterial({
        color: 0x241612, roughness: 0.2, clearcoat: 0.9,
        clearcoatRoughness: 0.18, envMapIntensity: 1.35,
      })));
    this.body.add(mergedMesh(catchParts,
      new THREE.MeshBasicMaterial({ color: 0xf4f8ff })));

    // Chrome that reflects (r06 P1): bright silver, low
    // roughness, strong env so sky/ocean gradient shows.
    // Brushed metal, not mirror cyan (r09 P0 exhaust read as
    // a flat turquoise tube): darker base, rougher, weaker env
    // so chrome shows a grey gradient instead of ocean colour.
    // r14 chrome mid-tones darkened: bright silver + strong
    // env read as white plastic in every frame (P1).
    // r16 neutral chrome (P1 blue plastic lollipops): grey
    // base, tighter roughness for a bright specular edge,
    // env cut so ocean turquoise stops tinting every stalk.
    const chrome = new THREE.MeshStandardMaterial({
      // r17: brighter neutral chrome with a hard specular
      // edge (P1 thin pale sticks).
      color: 0xb8bec2, metalness: 1.0, roughness: 0.15,
      envMapIntensity: 1.2,
    });
    const chromeParts: HeroPart[] = [{
      // Handlebar: thick enough to read through the paws.
      geo: new THREE.CylinderGeometry(0.03, 0.03, 0.78, 12),
      pos: [0, 0.8, -0.36], euler: [0, 0, Math.PI / 2],
    }, {
      // Rear luggage rack (r13: open chrome grid on struts,
      // not a flat slab): two cross bars, longitudinal slats
      // added below, daylight visible between them.
      geo: new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8),
      pos: [0, 0.665, 0.55], euler: [0, 0, Math.PI / 2],
    }, {
      geo: new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8),
      pos: [0, 0.665, 0.43], euler: [0, 0, Math.PI / 2],
    }, {
      // Tail-light chrome bezel ring, facing rearward.
      geo: new THREE.TorusGeometry(0.058, 0.012, 8, 22),
      pos: [0, 0.55, 0.62], euler: [-0.35, 0, 0],
      scale: [1.15, 0.8, 1],
    }];
    const mirrorParts: HeroPart[] = [];
    for (const side of [-1, 1]) {
      chromeParts.push({
        geo: new THREE.CylinderGeometry(0.029, 0.023, 0.2, 8),
        pos: [side * 0.338, 0.93, -0.34],
        euler: [0, 0, side * 0.5],
      }, {
        // Mirror chrome rim, proud of the glass edge.
        geo: new THREE.TorusGeometry(0.044, 0.009, 8, 20),
        pos: [side * 0.378, 1.015, -0.36], scale: [1, 1.18, 1],
      });
      mirrorParts.push({
        // r17 glass in FRONT of backing shell (-z is front).
        geo: new THREE.SphereGeometry(0.041, 16, 12),
        pos: [side * 0.378, 1.015, -0.362], scale: [1, 1.18, 0.3],
      });
    }
    for (const side of [-1, 1]) {
      // Rubber grips under the paws + brake levers.
      darkParts.push({
        geo: new THREE.CylinderGeometry(0.033, 0.033, 0.17, 12),
        pos: [side * 0.24, 0.8, -0.36],
        euler: [0, 0, Math.PI / 2],
      });
      chromeParts.push({
        geo: new THREE.BoxGeometry(0.11, 0.008, 0.018),
        pos: [side * 0.27, 0.775, -0.415],
        euler: [0.25, side * -0.35, side * 0.12],
      }, {
        // Rack side rails joining the cross bars.
        geo: new THREE.CylinderGeometry(0.01, 0.01, 0.14, 8),
        pos: [side * 0.18, 0.665, 0.49],
        euler: [Math.PI / 2, 0, 0],
      }, {
        // Bar-end cap outside the paw: handlebar end reads
        // as chrome hardware at play size.
        geo: new THREE.SphereGeometry(0.026, 12, 10),
        pos: [side * 0.395, 0.8, -0.36],
      }, {
        // Rack support strut down to the rear bodywork.
        geo: new THREE.CylinderGeometry(0.009, 0.009, 0.16, 8),
        pos: [side * 0.16, 0.585, 0.53],
        euler: [0.25, 0, side * 0.12],
      });
    }
    for (const slatX of [-0.09, 0, 0.09]) {
      chromeParts.push({
        geo: new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8),
        pos: [slatX, 0.665, 0.49], euler: [Math.PI / 2, 0, 0],
      });
    }
    // Legible front assembly (r08 P0 fork/mirror confusion):
    // twin fork legs to the front axle, steering column,
    // chrome headlamp bucket. All merged chrome, no new draw.
    for (const side of [-1, 1]) {
      chromeParts.push({
        geo: new THREE.CylinderGeometry(0.023, 0.02, 0.66, 10),
        pos: [side * 0.078, 0.52, -0.62], euler: [0.4, 0, 0],
      }, {
        // Cowl fasteners catching the sun.
        geo: new THREE.SphereGeometry(0.012, 10, 8),
        pos: [side * 0.328, 0.52, 0.26],
      }, {
        geo: new THREE.SphereGeometry(0.012, 10, 8),
        pos: [side * 0.328, 0.44, 0.52],
      });
    }
    chromeParts.push({
      geo: new THREE.CylinderGeometry(0.03, 0.034, 0.42, 12),
      pos: [0, 0.7, -0.48], euler: [0.4, 0, 0],
    }, {
      geo: new THREE.SphereGeometry(0.072, 16, 12),
      pos: [0, 0.87, -0.515], scale: [1, 1, 0.72],
    });
    // Headlamp lens: pale warm glass, own material so the
    // mirrors can go dark without dimming the lamp.
    scooter.add(mergedMesh([{
      geo: new THREE.SphereGeometry(0.056, 16, 12),
      pos: [0, 0.87, -0.56], scale: [1, 1, 0.38],
    }], new THREE.MeshPhysicalMaterial({
      color: 0xd9c9a2, roughness: 0.16, clearcoat: 1,
      clearcoatRoughness: 0.1, emissive: 0x7a5c28,
      emissiveIntensity: 0.32, envMapIntensity: 1.2,
    })));
    // Mirror faces (r14 binocular, r16 blue lollipops):
    // neutral grey glass, no emissive, env cut; the bright
    // edge comes from the sun specular, not saturated blue.
    scooter.add(mergedMesh(mirrorParts,
      new THREE.MeshStandardMaterial({ color: 0xb4bcc0,
        // r17 grey glass face from the front (P1 black
        // lollipops): pale base + faint cool emissive so
        // the face reads glass at any env angle.
        metalness: 0.9, roughness: 0.12,
        emissive: 0x39434a, emissiveIntensity: 0.5,
        envMapIntensity: 1.15 })));

    // r12: leg/arm/torso sculpt deleted with the rest of
    // the duplicate-bear overlay; GLB limbs only.
    // Glossy clearcoat bodywork panels (r08 P0 paint): side
    // cowls + front fender in true physical paint so the
    // env/sun reflection is visible at hero distance, not
    // only in shader masks on the GLB texture.
    const paintParts: HeroPart[] = [{
      geo: new THREE.TorusGeometry(0.245, 0.038, 10, 24,
        Math.PI * 0.85),
      pos: [0, 0.24, -0.68], euler: [0, Math.PI / 2, 0.25],
      scale: [1, 1, 1.5],
    }, {
      // r15 gloss tail cowl behind the seat + tank spine:
      // clearcoat teal fore and aft of the dark seat so the
      // highlight line runs fender to tail (P1).
      geo: new THREE.SphereGeometry(0.5, 18, 14),
      pos: [0, 0.5, 0.52], euler: [0.12, 0, 0],
      scale: [0.38, 0.18, 0.3],
    }, {
      geo: new THREE.SphereGeometry(0.5, 16, 12),
      pos: [0, 0.63, -0.44], euler: [0.38, 0, 0],
      scale: [0.2, 0.09, 0.44],
    }, {
      // r16 clearcoat streak ridges: thin up-facing gloss
      // spine fore and aft of the seat; flat tops catch the
      // sky env as one continuous highlight line.
      geo: new THREE.SphereGeometry(0.5, 14, 10),
      pos: [0, 0.68, -0.42], euler: [0.38, 0, 0],
      scale: [0.105, 0.042, 0.52],
    }, {
      geo: new THREE.SphereGeometry(0.5, 14, 10),
      pos: [0, 0.59, 0.5], euler: [0.12, 0, 0],
      scale: [0.115, 0.042, 0.4],
    }];
    for (const side of [-1, 1]) {
      paintParts.push({
        geo: new THREE.SphereGeometry(0.17, 18, 14),
        pos: [side * 0.245, 0.38, 0.38],
        scale: [0.14, 0.62, 1.0],
      }, {
        geo: new THREE.SphereGeometry(0.16, 16, 12),
        pos: [side * 0.225, 0.55, -0.42],
        scale: [0.22, 0.95, 0.62],
        euler: [0.35, 0, side * 0.1],
      });
    }
    scooter.add(mergedMesh(paintParts,
      new THREE.MeshPhysicalMaterial({
        // r17 deeper teal (P1 flat mint plastic): darker
        // base so the clearcoat sky streak has contrast.
        color: 0x09685a, roughness: 0.07, metalness: 0.04,
        clearcoat: 1, clearcoatRoughness: 0.04,
        envMapIntensity: 2.5,
      })));

    // Real wheels (r06 P0): torus tyre with chevron tread
    // bump + merged tread blocks, sidewall ring, spoked rim
    // and a hub wider than the tyre so it cannot hide.
    const tyreMat = new THREE.MeshStandardMaterial({
      color: 0x101114, roughness: 0.94,
      bumpMap: treadBump(), bumpScale: 1.4,
      envMapIntensity: 0.5,
    });
    const treadMat = new THREE.MeshStandardMaterial({
      color: 0x1d1f22, roughness: 0.94, envMapIntensity: 0.4,
    });
    const tyreParts: HeroPart[] = [];
    const treadParts: HeroPart[] = [];
    for (const [z, r] of [[0.54, 0.196], [-0.68, 0.186]] as const) {
      // Contact patch at y=0: cy = r + tube - squash.
      const cy = r + 0.05;
      tyreParts.push({
        geo: new THREE.TorusGeometry(r, 0.062, 12, 32),
        pos: [0, cy, z], euler: [0, Math.PI / 2, 0],
      });
      for (const side of [-1, 1]) {
        treadParts.push({
          geo: new THREE.TorusGeometry(r - 0.015, 0.012, 8, 32),
          pos: [side * 0.05, cy, z], euler: [0, Math.PI / 2, 0],
        }, {
          // Sidewall pinstripe where lettering would sit.
          geo: new THREE.TorusGeometry(r - 0.038, 0.007, 6, 32),
          pos: [side * 0.056, cy, z], euler: [0, Math.PI / 2, 0],
        });
        chromeParts.push({
          geo: new THREE.TorusGeometry(0.105, 0.013, 8, 28),
          pos: [side * 0.042, cy, z], euler: [0, Math.PI / 2, 0],
        });
      }
      chromeParts.push({
        geo: new THREE.CylinderGeometry(0.047, 0.047, 0.17, 14),
        pos: [0, cy, z], euler: [0, 0, Math.PI / 2],
      });
      for (let s = 0; s < 5; s += 1) {
        const a = (s / 5) * Math.PI * 2;
        chromeParts.push({
          geo: new THREE.BoxGeometry(0.018, 0.19, 0.024),
          pos: [0, cy, z], euler: [a, 0, 0],
        });
      }
      // Scooter tread (r07 P1): fine chevron sipes, not
      // tractor knobs. One alternating row, low profile.
      for (let i = 0; i < 36; i += 1) {
        const a = (i / 36) * Math.PI * 2;
        const y = cy + Math.sin(a) * (r + 0.05);
        const zz = z + Math.cos(a) * (r + 0.05);
        treadParts.push({
          geo: new THREE.BoxGeometry(0.08, 0.01, 0.018),
          pos: [0, y, zz],
          euler: [-a, (i % 2 === 0 ? 1 : -1) * 0.5, 0],
        });
      }
    }
    // Floorboard rubber mat in the lighter tread material:
    // feet plant on a readable plate, not dark clutter.
    treadParts.push({
      geo: new THREE.BoxGeometry(0.48, 0.014, 0.42),
      pos: [0, 0.158, -0.1],
    });
    scooter.add(mergedMesh(tyreParts, tyreMat));
    scooter.add(mergedMesh(treadParts, treadMat));

    // Dark plastic / leather trim (r06 P1): tail housing,
    // floorboard ribs, leg-shield edge, panel-gap strips,
    // exhaust tip, stand. One merged mesh.
    darkParts.push({
      // Contact AO rim where pelvis compresses the seat
      // (r08 P0 seat gap): near-black flattened ellipse,
      // only its edge escapes the fur/seat overlap.
      geo: new THREE.SphereGeometry(0.5, 18, 10),
      pos: [0, 0.66, 0.13], scale: [0.34, 0.04, 0.38],
    }, {
      geo: new THREE.SphereGeometry(0.064, 14, 10),
      pos: [0, 0.55, 0.57], scale: [1.2, 0.85, 0.55],
      euler: [-0.35, 0, 0],
    }, {
      geo: new THREE.CylinderGeometry(0.024, 0.024, 0.03, 12),
      pos: [0.265, 0.143, 0.59], euler: [Math.PI / 2 - 0.1, 0, 0],
    }, {
      // Floorboard wide enough for both feet to plant on.
      geo: new THREE.BoxGeometry(0.54, 0.03, 0.46),
      pos: [0, 0.14, -0.1],
    }, {
      geo: new THREE.BoxGeometry(0.3, 0.025, 0.03),
      pos: [0, 0.34, -0.48], euler: [0.4, 0, 0],
    });
    for (let i = 0; i < 6; i += 1) {
      darkParts.push({
        geo: new THREE.BoxGeometry(0.44, 0.014, 0.025),
        pos: [0, 0.16, -0.28 + i * 0.07],
      });
    }
    for (const side of [-1, 1]) {
      darkParts.push({
        geo: new THREE.BoxGeometry(0.014, 0.022, 0.34),
        pos: [side * 0.3, 0.44, 0.18], euler: [0.1, 0, 0],
      }, {
        geo: new THREE.BoxGeometry(0.014, 0.18, 0.022),
        pos: [side * 0.3, 0.38, 0.02], euler: [0, 0, side * 0.15],
      }, {
        // Leg-shield seam only (r16: cowl seam strips fed
        // the engine filigree read; one panel break stays).
        geo: new THREE.BoxGeometry(0.012, 0.3, 0.018),
        pos: [side * 0.24, 0.55, -0.47], euler: [0.35, 0, 0],
      });
      darkParts.push({
        // Contact disc where the foot plants on the mat.
        geo: new THREE.SphereGeometry(0.5, 14, 8),
        pos: [side * 0.2, 0.168, -0.06],
        scale: [0.19, 0.018, 0.26],
      });
      chromeParts.push({
        // Floorboard edge trim under the planted feet.
        geo: new THREE.BoxGeometry(0.02, 0.016, 0.48),
        pos: [side * 0.255, 0.152, -0.1],
      });
    }
    scooter.add(mergedMesh(darkParts,
      new THREE.MeshStandardMaterial({
        color: 0x232428, roughness: 0.62,
        envMapIntensity: 0.8,
      })));
    scooter.add(mergedMesh(chromeParts, chrome));
    // Exhaust (r10 P1 near-white tube): brushed steel with
    // heat tint bands baked along the silencer length, own
    // material so it stops reading as chrome/plastic.
    const exhaustTex = canvasTextureHeat();
    const exhaust = mergedMesh([{
      geo: new THREE.CylinderGeometry(0.025, 0.033, 0.34, 16),
      pos: [0.265, 0.16, 0.42], euler: [Math.PI / 2 - 0.1, 0, 0],
    }, {
      geo: new THREE.TorusGeometry(0.03, 0.006, 8, 18),
      pos: [0.265, 0.145, 0.565], euler: [0.1, 0, 0],
    }, {
      geo: new THREE.TorusGeometry(0.027, 0.005, 8, 18),
      pos: [0.265, 0.172, 0.3], euler: [0.1, 0, 0],
    }], new THREE.MeshStandardMaterial({
      map: exhaustTex, color: 0xb9bcbe, metalness: 0.92,
      roughness: 0.44, envMapIntensity: 0.85,
    }));
    scooter.add(exhaust);

    // Visible stitched seat (r06 P1): dark leather cushion
    // raised behind/under the bear, satin sheen apart from
    // the teal paint; stitch dashes merged into tan above.
    const seat = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 20, 14),
      new THREE.MeshPhysicalMaterial({
        // r16 near-black gloss leather (P1 silver-bronze
        // disc, brightest object in frame): sky/env lift
        // killed, no sheen, fine grain only, tight clearcoat
        // so one narrow edge highlight survives. Seat must
        // read darker than the torso fur above it.
        color: 0x080707, roughness: 0.3,
        clearcoat: 0.6, clearcoatRoughness: 0.08,
        specularIntensity: 0.35, envMapIntensity: 0.08,
        bumpMap: bump, bumpScale: 0.035,
      }));
    seat.position.set(0, 0.605, 0.16);
    seat.scale.set(0.5, 0.18, 0.66);
    scooter.add(seat);

    const knitMat = new THREE.MeshPhysicalMaterial({
      map: knit, roughness: 0.96,
      bumpMap: knit, bumpScale: 1.3,
      sheen: 0.7, sheenColor: new THREE.Color(0xa34a52),
      sheenRoughness: 0.8, envMapIntensity: 0.5,
    });
    // Double wrap with a knot lump, merged into one mesh:
    // looser radius and lower seat so the wrap stops
    // clipping into the neck fur (r10 P1).
    this.body.add(mergedMesh([{
      geo: new THREE.TorusGeometry(0.215, 0.058, 12, 28),
      pos: [0, 1.02, 0.075],
      euler: [Math.PI / 2 - 0.25, 0, 0], scale: [1, 1, 0.72],
    }, {
      geo: new THREE.TorusGeometry(0.21, 0.05, 12, 28),
      pos: [0.012, 0.975, 0.085],
      euler: [Math.PI / 2 - 0.38, 0, 0.14], scale: [1, 1, 0.68],
    }, {
      geo: new THREE.SphereGeometry(0.062, 14, 12),
      pos: [0.125, 0.98, 0.25],
      euler: [0, 0, -0.4], scale: [1.15, 0.8, 0.9],
    }, {
      // r17 front scarf (P1 red spot on belly, band
      // invisible): the band now sits proud across the
      // neck below the muzzle, the knot sits ON the band
      // at the belly's left edge, and one tail hangs from
      // the knot down that edge. Band-knot-tail read as
      // one connected scarf; belly oval stays clean.
      geo: new THREE.SphereGeometry(0.5, 18, 12),
      pos: [0, 0.935, -0.265], euler: [0.22, 0, 0.05],
      scale: [0.4, 0.095, 0.11],
    }, {
      // Diagonal connector: band segment running down to
      // the knot so the knot is visibly tied, not pasted.
      geo: new THREE.SphereGeometry(0.5, 14, 10),
      pos: [-0.115, 0.905, -0.285], euler: [0.15, 0, 0.55],
      scale: [0.24, 0.06, 0.07],
    }, {
      geo: new THREE.SphereGeometry(0.5, 14, 12),
      pos: [-0.195, 0.855, -0.285], euler: [0, 0, 0.4],
      scale: [0.12, 0.1, 0.09],
    }, {
      geo: new THREE.SphereGeometry(0.5, 14, 12),
      pos: [-0.225, 0.7, -0.255], euler: [0.1, 0, 0.14],
      scale: [0.07, 0.2, 0.045],
    }], knitMat));
    // Scarf ribbon (r06 P1): three vertices across with a
    // centre fold ridge, knit map, vertex-colour fold
    // shading, tapered tail. Thickness reads via the fold.
    const segments = 18;
    // + 6 fringe strands x 2 verts at the tail (r08 P1:
    // cardboard ribbon gets a woven fringe, same draw call).
    const vertCount = segments * 3 + 12;
    const positions = new Float32Array(vertCount * 3);
    const colors = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    for (let i = 0; i < segments; i += 1) {
      for (let k = 0; k < 3; k += 1) {
        // Fold shading varies along length: travelling
        // wrinkles shade even in a still frame.
        const wave = 0.82 + 0.18 * Math.sin(i * 1.35);
        const shade = (k === 1 ? 1.06 : 0.56) * wave;
        colors.set([shade, shade, shade], (i * 3 + k) * 3);
        uvs.set([k / 2, i / (segments - 1) * 3],
          (i * 3 + k) * 2);
      }
    }
    this.scarfGeo.setAttribute("position",
      new THREE.BufferAttribute(positions, 3));
    this.scarfGeo.setAttribute("color",
      new THREE.BufferAttribute(colors, 3));
    this.scarfGeo.setAttribute("uv",
      new THREE.BufferAttribute(uvs, 2));
    for (let i = 0; i < 12; i += 1) {
      const v = segments * 3 + i;
      colors.set([0.75, 0.75, 0.75], v * 3);
      uvs.set([(i % 6) / 5, 3.2], v * 2);
    }
    const indices: number[] = [];
    for (let i = 0; i < segments - 1; i += 1) {
      for (let k = 0; k < 2; k += 1) {
        const a = i * 3 + k;
        indices.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
      }
    }
    // Fringe: thin quads hanging off the tail edge; strand
    // bases/tips are positioned per frame in updateScarf.
    const fringeBase = segments * 3;
    for (let i = 0; i < 5; i += 1) {
      const a = fringeBase + i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    this.scarfGeo.setIndex(indices);
    const ribbon = new THREE.Mesh(
      this.scarfGeo,
      new THREE.MeshPhysicalMaterial({
        map: knit, roughness: 0.96, vertexColors: true,
        bumpMap: knit, bumpScale: 1.3,
        sheen: 0.7, sheenColor: new THREE.Color(0xa34a52),
        sheenRoughness: 0.8, envMapIntensity: 0.5,
        side: THREE.DoubleSide,
      }));
    ribbon.frustumCulled = false;
    this.body.add(ribbon);
    // Every overlay casts too, so the shadow silhouette
    // matches the hero the eye sees, not just the GLB core.
    this.body.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });
  }

  private updateScarf(time: number, speed: number,
    lean: number): void {
    const positions = this.scarfGeo
      .getAttribute("position") as THREE.BufferAttribute;
    const stream = 0.48 + Math.min(1, speed / 3.6) * 0.5;
    for (let i = 0; i < 18; i += 1) {
      const t = i / 17;
      const z = 0.28 + t * 0.66 * stream;
      const y = 0.99 - t * 0.08 - t * t * 0.12
        + Math.sin(time * 7 - t * 5.2) * 0.078 * t
        + Math.sin(time * 11 - t * 9) * 0.02 * t;
      const x = 0.09 * (1 - t) + 0.06 * t
        + Math.sin(time * 5.3 - t * 4.1) * 0.105 * t
        - lean * 0.35 * t;
      const half = 0.078 * (1 - t * 0.42)
        * (1 + 0.1 * Math.sin(time * 6.2 - t * 7));
      // Centre fold ridge lifts and the ribbon twists along
      // its length, edges seesawing opposite: fabric, not
      // a stiff fin (r07 P1).
      const fold = 0.042 * (1 - t * 0.3)
        * (0.65 + 0.35 * Math.sin(time * 6 - t * 6));
      const twist = Math.sin(time * 4.6 - t * 5.5) * 0.082 * t
        + Math.sin(time * 8.7 - t * 11) * 0.024 * t;
      // Cross wrinkles travelling down the ribbon.
      const wrinkle = Math.sin(time * 9 - t * 16) * 0.012
        * (0.3 + t);
      positions.setXYZ(i * 3, x - half, y - twist - wrinkle, z);
      positions.setXYZ(i * 3 + 1, x, y + fold + wrinkle, z + 0.01);
      positions.setXYZ(i * 3 + 2, x + half,
        y + twist + 0.01 - wrinkle, z);
    }
    // Fringe strands stream past the tail edge, each with
    // its own phase so the hem flutters, not flaps as one.
    const tailX = positions.getX(17 * 3 + 1);
    const tailY = positions.getY(17 * 3 + 1);
    const tailZ = positions.getZ(17 * 3 + 1);
    for (let i = 0; i < 6; i += 1) {
      const f = i / 5 - 0.5;
      const bx = tailX + f * 0.04;
      const sway = Math.sin(time * 9 - i * 1.7) * 0.012;
      positions.setXYZ(54 + i * 2, bx, tailY - 0.005, tailZ);
      positions.setXYZ(54 + i * 2 + 1, bx + sway + f * 0.02,
        tailY - 0.032 - Math.abs(f) * 0.012, tailZ + 0.045);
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
    (this.tailLight.material as THREE.MeshPhysicalMaterial)
      .emissiveIntensity = 0.8 + Math.sin(frame.time * 9) * 0.1;
    this.updateScarf(frame.time, frame.speed, frame.lean);
  }
}
