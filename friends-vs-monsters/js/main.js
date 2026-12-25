import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ================================================================
   Friends Versus Monsters - realistic 3D rebuild
   Engine: Three.js. Fixed-timestep simulation, stage state machine,
   entity-style actors, AABB + circle collision, gravity, particles.
   Assets: Blender-modeled GLBs in ../assets (see ../blender/).
   Art direction references (reference only): realistic elephant
   proportions/wrinkled skin, human proportion canon (child ~1.3 m),
   classical marble bank halls with circular vault doors, suburban
   lap-siding house, mown-stripe soccer pitch with floodlights,
   pet-store gondola/aquarium layout, Schoolboy Runaway first-person
   room-to-room stealth (no jump scares).
   ================================================================ */

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* ---------------- persistent state ---------------- */
const GAME_VERSION = 10;
const SAVE_KEY = 'friends-vs-monsters-v1';
/* Self-update: a cached page must never keep a kid on a broken build.
   Fetch the live HTML bypassing cache; if it references a newer main.js,
   reload once to that version. Runs after boot so play is never blocked. */
function checkForNewerBuild() {
  try {
    fetch('index.html?check=' + Date.now(), { cache: 'no-store' })
      .then(r => r.ok ? r.text() : '')
      .then(html => {
        const m = html.match(/main\.js\?v=(\d+)/);
        if (!m) return;
        const live = parseInt(m[1], 10);
        if (live > GAME_VERSION &&
            sessionStorage.getItem('fvm-updated-to') !== String(live)) {
          sessionStorage.setItem('fvm-updated-to', String(live));
          const q = new URLSearchParams(location.search);
          q.set('v', String(live));
          location.replace(location.pathname + '?' + q.toString() + location.hash);
        }
      }).catch(() => {});
  } catch (e) { /* offline: play on */ }
}
const freshState = () => ({
  name: '', stage: 'title', money: 0, owned: false, pets: [], land: 1, round: 0,
  monster: 0, wonOnce: false, bankKey: false, bankBox: false, bankTools: false,
  bankLooted: false, started: false,
  ch2Unlocked: false, ch2Done: false, ch2Puzzle: 0, ch2Lagoon: false, ch2Pearls: [],
  ch2Challenges: 0, ch2Gold: [], ch2MuseumDone: false,
  ch2IntroSeen: false
});
let S = freshState();
try {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) S = Object.assign(freshState(), JSON.parse(raw));
  if (S.bankLooted) S.ch2Unlocked = true; // vault already opened in an older save
} catch (e) { /* private mode */ }
/* Self-heal any save from an older build: a malformed field must never
   throw inside the frame loop and freeze movement. */
(function sanitizeSave() {
  const num = (v, d, lo, hi) => Number.isFinite(+v) ? clamp(+v, lo, hi) : d;
  S.money = Math.floor(num(S.money, 0, 0, 999999));
  S.land = Math.floor(num(S.land, 1, 1, 6));
  S.round = Math.floor(num(S.round, 0, 0, 99));
  S.monster = Math.floor(num(S.monster, 0, 0, 2));
  S.ch2Puzzle = Math.floor(num(S.ch2Puzzle, 0, 0, 3));
  S.ch2Challenges = Math.floor(num(S.ch2Challenges, 0, 0, 3));
  const knownPets = ['cat', 'dog', 'owl', 'penguin', 'fish', 'coati', 'dragon'];
  S.pets = Array.isArray(S.pets) ? [...new Set(S.pets.filter(p => knownPets.includes(p)))] : [];
  const ids = a => Array.isArray(a)
    ? [...new Set(a.map(Number).filter(n => Number.isInteger(n) && n >= 0 && n < 10))] : [];
  S.ch2Pearls = ids(S.ch2Pearls);
  S.ch2Gold = ids(S.ch2Gold);
  if (S.ch2Pearls.length >= 5 && S.ch2Challenges < 1) S.ch2Challenges = 1;
  if (S.ch2Gold.length >= 10) { S.ch2MuseumDone = true; S.ch2Challenges = 3; }
  if (S.ch2MuseumDone) S.ch2Challenges = 3;
  const stages = ['title', 'world', 'shop', 'fight', 'home', 'inside', 'bank',
    'island', 'temple', 'boss', 'chase', 'lagoon', 'museum'];
  if (!stages.includes(S.stage)) S.stage = 'world';
  if (typeof S.name !== 'string') S.name = '';
})();
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }

const LAND_PRICES = [10, 25, 50, 100, 200, 400];
const REWARDS = [5, 10, 20, 50, 100, 200, 400];
const PET_PRICES = { cat: 10, dog: 25, owl: 50, penguin: 75, fish: 100, coati: 150, dragon: 500 };
const PET_ORDER = ['cat', 'dog', 'owl', 'penguin', 'fish', 'coati', 'dragon'];
const PET_OFFSETS = { cat: [-1.7, -2.2], dog: [1.8, -2.4], owl: [-2.7, -0.8],
  penguin: [2.7, -0.7], fish: [-3.4, -3.3], coati: [0, -3.8], dragon: [3.5, -3.5] };
const PET_FLY_Y = { owl: 1.15, fish: 1.0, dragon: 1.3 };
const PET_SHOP_Y = { fish: 0.15, dragon: 0.3 };
const PET_HOME_SPOTS = { cat: [-2.4, 1.8], dog: [2.6, 2.2], owl: [-3.4, -0.6],
  penguin: [-4.8, 3.2], fish: [4.5, 0.2], coati: [-1.1, 4.7], dragon: [4.9, 4.3] };
const MONSTER_COLORS = [0x8e6cc8, 0x57b368, 0xf2994a, 0x4a90d9, 0xef7aa8, 0xe05252];
const MONSTER_NAMES = ['Purple', 'Green', 'Orange', 'Blue', 'Pink', 'Red'];
const level = () => S.round + 1;
const monsterMaxHp = () => Math.min(7, 3 + S.round);
const reward = () => REWARDS[Math.min(S.round, REWARDS.length - 1)];
const landPrice = () => LAND_PRICES[Math.min(S.land - 1, LAND_PRICES.length - 1)];

/* ---------------- renderer / scene ---------------- */
const canvas = $('gl');
const LOWFX = new URLSearchParams(location.search).has('lowfx');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !LOWFX, powerPreference: 'high-performance' });
renderer.setPixelRatio(LOWFX ? 1 : Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = !LOWFX;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe4f2, 55, 190);
const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 420);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.34;

const sun = new THREE.DirectionalLight(0xfff2dd, 2.65);
sun.castShadow = !LOWFX;
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.camera.left = -34; sun.shadow.camera.right = 34;
sun.shadow.camera.top = 34; sun.shadow.camera.bottom = -34;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 140;
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xbfe0ff, 0x5d7a4a, 0.62);
scene.add(hemi);
const indoorLight = new THREE.PointLight(0xffe6c0, 0, 30, 1.6);
scene.add(indoorLight);

/* sky dome: gradient + sun glow, regenerated per stage mood */
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: {
    top: { value: new THREE.Color(0x3d8fd1) },
    mid: { value: new THREE.Color(0xa8d4f0) },
    bot: { value: new THREE.Color(0xf2e8cf) },
    sunDir: { value: V3(0.45, 0.62, -0.64).normalize() }
  },
  vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `varying vec3 vDir; uniform vec3 top; uniform vec3 mid; uniform vec3 bot; uniform vec3 sunDir;
    void main(){ float h = clamp(vDir.y, -0.12, 1.0);
      vec3 c = h > 0.22 ? mix(mid, top, smoothstep(0.22, 0.85, h)) : mix(bot, mid, smoothstep(-0.12, 0.22, h));
      float s = max(dot(normalize(vDir), sunDir), 0.0);
      c += vec3(1.0, 0.88, 0.62) * (pow(s, 350.0) * 1.6 + pow(s, 18.0) * 0.22);
      gl_FragColor = vec4(c, 1.0); }`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 18), skyMat);
scene.add(sky);

/* ---------------- procedural PBR canvas textures ---------------- */
function canvasTex(size, draw, repeat = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  return t;
}
function speckle(ctx, s, n, colors, rMin, rMax, alpha = 1) {
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = alpha * rand(0.35, 1);
    ctx.fillStyle = colors[(Math.random() * colors.length) | 0];
    const r = rand(rMin, rMax);
    ctx.beginPath(); ctx.arc(rand(0, s), rand(0, s), r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
const TEX = {};
TEX.grass = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#4a7c33'; ctx.fillRect(0, 0, s, s);
  speckle(ctx, s, 2600, ['#3c6b28', '#578c3c', '#679c46', '#2f5a20', '#7fae52'], 1, 3.4);
  ctx.strokeStyle = 'rgba(30,70,22,.55)'; ctx.lineWidth = 1.1;
  for (let i = 0; i < 5200; i++) {
    const x = rand(0, s), y = rand(0, s), h = rand(3, 8);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rand(-2, 2), y - h); ctx.stroke();
  }
  for (let i = 0; i < 90; i++) { // worn / dry patches, multi-scale
    ctx.globalAlpha = rand(0.05, 0.16);
    ctx.fillStyle = ['#7d8f3f', '#5d7031', '#8a9455', '#3a6128'][(Math.random() * 4) | 0];
    ctx.beginPath(); ctx.ellipse(rand(0, s), rand(0, s), rand(18, 80), rand(10, 44), rand(0, 3), 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}, 46);
TEX.dirt = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#9a7c55'; ctx.fillRect(0, 0, s, s);
  speckle(ctx, s, 2400, ['#86683f', '#ad8d63', '#77592f', '#bfa075', '#6b4e28'], 1, 4);
  speckle(ctx, s, 260, ['#8d8578', '#a49a8a', '#6f675c'], 2, 6);
  speckle(ctx, s, 900, ['#c9b18a', '#5f4626', '#e0cda6'], 0.7, 2);
  ctx.strokeStyle = 'rgba(70,50,28,.4)'; // cracks + worn ruts
  for (let i = 0; i < 40; i++) {
    ctx.lineWidth = rand(0.6, 1.6); ctx.beginPath();
    let x = rand(0, s), y = rand(0, s); ctx.moveTo(x, y);
    for (let j = 0; j < 5; j++) { x += rand(-24, 24); y += rand(-24, 24); ctx.lineTo(x, y); }
    ctx.stroke();
  }
}, 8);
TEX.dirt.repeat.set(1.5, 26);
TEX.marble = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#e9e7e1'; ctx.fillRect(0, 0, s, s);
  speckle(ctx, s, 500, ['#dedbd2', '#f2f0ea', '#d4d0c6'], 6, 30, 0.5);
  for (let i = 0; i < 26; i++) {
    ctx.strokeStyle = `rgba(${110 + rand(0, 40)},${115 + rand(0, 35)},${125 + rand(0, 35)},${rand(0.25, 0.6)})`;
    ctx.lineWidth = rand(0.7, 2.4);
    ctx.beginPath();
    let x = rand(0, s), y = 0; ctx.moveTo(x, y);
    while (y < s) { x += rand(-26, 26); y += rand(18, 52); ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,90,95,.5)'; ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, s, s);
}, 6);
TEX.wood = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#8a5f36'; ctx.fillRect(0, 0, s, s);
  for (let p = 0; p < 4; p++) {
    ctx.fillStyle = ['#91663a', '#7f562e', '#996e40', '#855c33'][p];
    ctx.fillRect(0, p * s / 4, s, s / 4);
    for (let i = 0; i < 34; i++) {
      ctx.strokeStyle = `rgba(60,36,16,${rand(0.12, 0.4)})`;
      ctx.lineWidth = rand(0.6, 2);
      const y = p * s / 4 + rand(2, s / 4 - 2);
      ctx.beginPath(); ctx.moveTo(0, y);
      ctx.bezierCurveTo(s * 0.3, y + rand(-4, 4), s * 0.7, y + rand(-4, 4), s, y);
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(40,24,10,.65)';
  for (let p = 0; p <= 4; p++) ctx.fillRect(0, p * s / 4 - 1.5, s, 3);
}, 4);
TEX.pitch = canvasTex(1024, (ctx, s) => {
  const stripes = 12;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? '#3f7d2e' : '#4c8f37';
    ctx.fillRect(i * s / stripes, 0, s / stripes + 1, s);
  }
  speckle(ctx, s, 9000, ['#356b26', '#579c40', '#2e5f20', '#68ab4c'], 0.8, 2.6, 0.8);
  speckle(ctx, s, 2600, ['#7d8f4a', '#93a05c', '#6b7d3c'], 1, 3.4, 0.35); // worn areas
  ctx.strokeStyle = 'rgba(24,54,18,.5)'; ctx.lineWidth = 1;
  for (let i = 0; i < 7000; i++) { const x = rand(0, s), y = rand(0, s);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rand(-2, 2), y - rand(3, 7)); ctx.stroke(); }
}, 1);
TEX.carpet = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#8e1f24'; ctx.fillRect(0, 0, s, s);
  speckle(ctx, s, 7000, ['#7c181e', '#a12830', '#6d1218', '#b03a3a'], 0.8, 2.4);
  ctx.strokeStyle = 'rgba(60,8,12,.5)'; ctx.lineWidth = 1; // carpet pile strokes
  for (let i = 0; i < 6000; i++) { const x = rand(0, s), y = rand(0, s);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rand(-3, 3), y + rand(2, 5)); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(212,175,55,.75)'; ctx.lineWidth = 7; ctx.strokeRect(16, 16, s - 32, s - 32);
  ctx.lineWidth = 2.5; ctx.strokeRect(38, 38, s - 76, s - 76);
}, 1);
TEX.stone = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#8b8d90'; ctx.fillRect(0, 0, s, s);
  speckle(ctx, s, 3200, ['#7a7c80', '#9a9ca0', '#6b6d71', '#a8aaad'], 1, 4);
  ctx.strokeStyle = 'rgba(60,60,64,.55)'; ctx.lineWidth = 3;
  for (let i = 0; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * s / 2, 0); ctx.lineTo(i * s / 2, s); ctx.stroke(); }
  for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(0, i * s / 4); ctx.lineTo(s, i * s / 4); ctx.stroke(); }
}, 10);
TEX.bark = canvasTex(256, (ctx, s) => {
  ctx.fillStyle = '#4c3620'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 130; i++) {
    ctx.strokeStyle = `rgba(${30 + rand(0, 50)},${20 + rand(0, 34)},12,${rand(0.3, 0.8)})`;
    ctx.lineWidth = rand(1.5, 5);
    const x = rand(0, s);
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + rand(-14, 14), s); ctx.stroke();
  }
}, 2);
TEX.wrinkle = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 420; i++) {
    ctx.strokeStyle = Math.random() < 0.5 ? 'rgba(52,52,52,.65)' : 'rgba(190,190,190,.6)';
    ctx.lineWidth = rand(0.7, 2.6);
    const x = rand(0, s), y = rand(0, s), a = rand(0, Math.PI), l = rand(14, 70);
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * l / 2 + rand(-9, 9), y + Math.sin(a) * l / 2 + rand(-9, 9),
      x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
}, 3);
TEX.wrinkle.colorSpace = THREE.NoColorSpace;
function grayTex(size, draw, repeat = 1) {
  const t = canvasTex(size, draw, repeat);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}
TEX.noiseBump = grayTex(512, (ctx, s) => {
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 2600; i++) {
    const g = 90 + (Math.random() * 90) | 0;
    ctx.fillStyle = `rgba(${g},${g},${g},.5)`;
    ctx.beginPath(); ctx.ellipse(rand(0, s), rand(0, s), rand(3, 26), rand(2, 14), rand(0, 3), 0, 7); ctx.fill();
  }
  speckle(ctx, s, 5000, ['#5a5a5a', '#a8a8a8', '#6e6e6e', '#969696'], 0.6, 2.2, 0.7);
}, 6);
TEX.fabric = grayTex(256, (ctx, s) => {
  ctx.fillStyle = '#9a9a9a'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < s; i += 3) {
    ctx.fillStyle = i % 6 ? 'rgba(70,70,70,.55)' : 'rgba(200,200,200,.55)';
    ctx.fillRect(i, 0, 1.4, s); ctx.fillRect(0, i, s, 1.4);
  }
  speckle(ctx, s, 900, ['#7a7a7a', '#b5b5b5'], 0.5, 1.4, 0.6);
}, 5);
TEX.hair = canvasTex(256, (ctx, s) => {
  ctx.fillStyle = '#241a12'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 1500; i++) {
    ctx.strokeStyle = `rgba(${40 + rand(0, 70)},${28 + rand(0, 46)},${16 + rand(0, 26)},.8)`;
    ctx.lineWidth = rand(0.6, 1.6);
    const x = rand(0, s), y = rand(0, s);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + rand(-6, 6), y + 16, x + rand(-9, 9), y + rand(22, 44)); ctx.stroke();
  }
}, 3);
TEX.fur = grayTex(256, (ctx, s) => {
  ctx.fillStyle = '#8c8c8c'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 2400; i++) {
    const g = 70 + (Math.random() * 120) | 0;
    ctx.strokeStyle = `rgba(${g},${g},${g},.75)`; ctx.lineWidth = rand(0.6, 1.8);
    const x = rand(0, s), y = rand(0, s);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rand(-5, 5), y + rand(10, 26)); ctx.stroke();
  }
}, 4);
TEX.scaleBump = grayTex(512, (ctx, s) => {
  ctx.fillStyle = '#6f6f6f'; ctx.fillRect(0, 0, s, s);
  const r = 26;
  for (let row = 0; row < s / (r * 0.72) + 1; row++) {
    for (let col = -1; col < s / r + 1; col++) {
      const x = col * r + (row % 2) * r / 2, y = row * r * 0.72;
      const grad = ctx.createRadialGradient(x, y, 2, x, y + r * 0.5, r);
      grad.addColorStop(0, '#b8b8b8'); grad.addColorStop(0.75, '#7d7d7d'); grad.addColorStop(1, '#484848');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, Math.PI); ctx.fill();
    }
  }
  speckle(ctx, s, 700, ['#c8c8c8', '#565656'], 1.5, 5, 0.8); // warts
}, 3);
TEX.leafTex = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#234d1c'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 2600; i++) {
    const x = rand(0, s), y = rand(0, s), a = rand(0, Math.PI * 2), l = rand(9, 22);
    ctx.fillStyle = ['#2e6626', '#3c7d2e', '#4c9440', '#1d4216', '#5da34e'][(Math.random() * 5) | 0];
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, 0, l / 2, l / 5.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(16,40,12,.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-l / 2, 0); ctx.lineTo(l / 2, 0); ctx.stroke();
    ctx.restore();
  }
}, 3);
TEX.grassCard = canvasTex(256, (ctx, s) => {
  ctx.clearRect(0, 0, s, s);
  for (let i = 0; i < 46; i++) {
    const x = s * 0.5 + rand(-s * 0.34, s * 0.34);
    const lean = rand(-46, 46), h = rand(s * 0.55, s * 0.98), w = rand(4, 9);
    const grad = ctx.createLinearGradient(0, s, 0, s - h);
    grad.addColorStop(0, '#2c5a20'); grad.addColorStop(1, ['#5da34e', '#74b85c', '#8ac46a'][(Math.random() * 3) | 0]);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, s);
    ctx.quadraticCurveTo(x - w / 4 + lean * 0.4, s - h * 0.6, x + lean, s - h);
    ctx.quadraticCurveTo(x + w / 4 + lean * 0.4, s - h * 0.6, x + w / 2, s);
    ctx.closePath(); ctx.fill();
  }
}, 1);
TEX.grassCard.wrapS = TEX.grassCard.wrapT = THREE.ClampToEdgeWrapping;
TEX.siding = canvasTex(512, (ctx, s) => {
  const rows = 8;
  for (let r = 0; r < rows; r++) {
    const y = r * s / rows;
    const grad = ctx.createLinearGradient(0, y, 0, y + s / rows);
    grad.addColorStop(0, '#e6dfd0'); grad.addColorStop(0.8, '#cfc4ae'); grad.addColorStop(1, '#8f8471');
    ctx.fillStyle = grad; ctx.fillRect(0, y, s, s / rows);
    speckle(ctx, s, 60, ['#b8ab92', '#efe8da'], 1, 3, 0.4);
    ctx.fillStyle = 'rgba(70,60,44,.75)'; ctx.fillRect(0, y + s / rows - 3, s, 3);
  }
}, 3);
TEX.shingle = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#3a3532'; ctx.fillRect(0, 0, s, s);
  const rows = 6, cols = 5;
  for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
    const x = c * s / cols + (r % 2) * s / cols / 2, y = r * s / rows;
    ctx.fillStyle = ['#453f3a', '#37322f', '#4d463f', '#2f2b28'][(Math.random() * 4) | 0];
    ctx.fillRect(x + 2, y + 2, s / cols - 4, s / rows - 2);
    speckle(ctx, s, 26, ['#5c554d', '#24211f', '#6b6257'], 0.7, 2, 0.8);
    ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(x, y + s / rows - 5, s / cols, 5);
  }
}, 3);
TEX.brick = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#b8a894'; ctx.fillRect(0, 0, s, s);
  const rows = 8, cols = 4;
  for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
    const x = c * s / cols + (r % 2) * s / cols / 2, y = r * s / rows;
    ctx.fillStyle = ['#8e4433', '#7c382a', '#9c5040', '#843e2e'][(Math.random() * 4) | 0];
    ctx.fillRect(x + 4, y + 4, s / cols - 8, s / rows - 8);
    speckle(ctx, s, 30, ['#6d2f22', '#a85c48'], 0.7, 2.4, 0.7);
  }
}, 3);
TEX.brushed = grayTex(256, (ctx, s) => {
  ctx.fillStyle = '#8a8a8a'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 1100; i++) {
    const g = 90 + (Math.random() * 90) | 0, y = rand(0, s);
    ctx.strokeStyle = `rgba(${g},${g},${g},.6)`; ctx.lineWidth = rand(0.5, 1.4);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y + rand(-2, 2)); ctx.stroke();
  }
}, 2);
TEX.waterBump = grayTex(256, (ctx, s) => {
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 240; i++) {
    const g = 80 + (Math.random() * 100) | 0;
    ctx.strokeStyle = `rgba(${g},${g},${g},.65)`; ctx.lineWidth = rand(1, 3);
    const x = rand(0, s), y = rand(0, s), r = rand(8, 42);
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, rand(-0.3, 0.3), 0, Math.PI * rand(0.7, 1.4)); ctx.stroke();
  }
}, 3);
TEX.tile = canvasTex(512, (ctx, s) => {
  const n = 4;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    ctx.fillStyle = (r + c) % 2 ? '#d8cfba' : '#c4b598';
    ctx.fillRect(c * s / n, r * s / n, s / n, s / n);
    speckle(ctx, s, 90, ['#a8977a', '#e8dfca', '#8f7f63'], 0.7, 2.4, 0.55);
  }
  ctx.strokeStyle = 'rgba(90,78,58,.8)'; ctx.lineWidth = 4;
  for (let i = 0; i <= n; i++) {
    ctx.beginPath(); ctx.moveTo(i * s / n, 0); ctx.lineTo(i * s / n, s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * s / n); ctx.lineTo(s, i * s / n); ctx.stroke();
  }
}, 5);
function signTex(text, bg, fg, w = 1024, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = fg; ctx.lineWidth = 10; ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let size = h * 0.52;
  ctx.font = `900 ${size}px "Avenir Next", system-ui, sans-serif`;
  while (ctx.measureText(text).width > w - 90 && size > 20) {
    size -= 6; ctx.font = `900 ${size}px "Avenir Next", system-ui, sans-serif`;
  }
  ctx.fillText(text, w / 2, h / 2 + 2);
  ctx.fillStyle = 'rgba(0,0,0,.16)'; // LED board scanlines
  for (let y = 0; y < h; y += 5) ctx.fillRect(0, y, w, 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/* ---------------- material helpers ---------------- */
const std = (color, rough = 0.9, metal = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
const MAT = {
  grass: std(0xa8bfa0, 0.97, 0, { map: TEX.grass, bumpMap: TEX.noiseBump, bumpScale: 0.5 }),
  dirt: std(0xc4b096, 1, 0, { map: TEX.dirt, bumpMap: TEX.noiseBump, bumpScale: 0.9 }),
  marble: new THREE.MeshPhysicalMaterial({ map: TEX.marble, roughness: 0.16, metalness: 0.02,
    clearcoat: 0.65, clearcoatRoughness: 0.22, bumpMap: TEX.noiseBump, bumpScale: 0.12, envMapIntensity: 1.15 }),
  wood: std(0xffffff, 0.78, 0, { map: TEX.wood, bumpMap: TEX.wood, bumpScale: 0.55 }),
  woodDark: std(0x6b4a2a, 0.85, 0, { map: TEX.wood }),
  pitch: std(0xb4c4aa, 0.95, 0, { map: TEX.pitch, bumpMap: TEX.noiseBump, bumpScale: 0.35 }),
  carpet: std(0xffffff, 0.99, 0, { map: TEX.carpet, bumpMap: TEX.fabric, bumpScale: 0.7 }),
  stone: std(0xffffff, 0.9, 0, { map: TEX.stone }),
  bark: std(0xffffff, 0.97, 0, { map: TEX.bark, bumpMap: TEX.bark, bumpScale: 0.6 }),
  leaf: std(0x9db894, 0.95, 0, { map: TEX.leafTex, bumpMap: TEX.leafTex, bumpScale: 0.8 }),
  leafLight: std(0xc2d6ae, 0.95, 0, { map: TEX.leafTex, bumpMap: TEX.leafTex, bumpScale: 0.8 }),
  white: std(0xf2f0ea, 0.8), cream: std(0xe8dcc4, 0.92), wallIn: std(0xe6ddcb, 0.95),
  brass: std(0xc9a24a, 0.3, 1), steel: std(0x9fb0bc, 0.34, 0.92),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xbfe2f2, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.32 }),
  water: new THREE.MeshPhysicalMaterial({ color: 0x2e7fa8, roughness: 0.05, metalness: 0, transparent: true,
    opacity: 0.88, bumpMap: TEX.waterBump, bumpScale: 1.4, clearcoat: 1, envMapIntensity: 1.5 }),
  tile: std(0xffffff, 0.34, 0.02, { map: TEX.tile, bumpMap: TEX.noiseBump, bumpScale: 0.15, envMapIntensity: 0.8 }),
  red: std(0xa8232a, 0.7), navy: std(0x16264d, 0.9), black: std(0x1c1e22, 0.6),
  gold: std(0xf2c94c, 0.28, 1)
};
function box(w, h, d, material, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  return m;
}
function cyl(rt, rb, h, material, x = 0, y = 0, z = 0, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function sph(r, material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), material);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

/* ---------------- Blender GLB assets ---------------- */
const ASSET_NAMES = ['hero', 'elephant', 'monster', 'tree', 'house', 'vault', 'police', 'cat', 'dog', 'owl', 'props'];
const ASSETS = {};
const loader = new GLTFLoader();
let assetsReady = false;
async function loadAssets(onProgress) {
  let done = 0;
  await Promise.all(ASSET_NAMES.map(async name => {
    try {
      const gltf = await loader.loadAsync('assets/' + name + '.glb?v=' + GAME_VERSION);
      const root = gltf.scene;
      root.traverse(o => {
        if (o.isMesh) {
          o.castShadow = true; o.receiveShadow = true;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach(m => {
            const enh = {
              elephant_skin: () => { m.color.set(0x6e6a64); m.roughness = 0.97;
                m.bumpMap = TEX.wrinkle; m.bumpScale = 2.4; m.roughnessMap = TEX.noiseBump; },
              elephant_ear: () => { m.color.set(0x8a6f63); m.roughness = 0.92;
                m.bumpMap = TEX.wrinkle; m.bumpScale = 1.3; },
              ivory: () => { m.roughness = 0.34; m.bumpMap = TEX.noiseBump; m.bumpScale = 0.25; },
              skin: () => { m.roughness = 0.58; m.bumpMap = TEX.noiseBump; m.bumpScale = 0.22; },
              hair: () => { m.map = TEX.hair; m.color.set(0xbfb4a8); m.roughness = 0.52;
                m.bumpMap = TEX.hair; m.bumpScale = 0.9; },
              shirt: () => { m.bumpMap = TEX.fabric; m.bumpScale = 0.55; m.roughness = 0.94; },
              jeans: () => { m.bumpMap = TEX.fabric; m.bumpScale = 0.7; m.roughness = 0.96; },
              uniform: () => { m.bumpMap = TEX.fabric; m.bumpScale = 0.55; },
              shoe: () => { m.roughness = 0.44; m.bumpMap = TEX.fabric; m.bumpScale = 0.3; },
              sole: () => { m.bumpMap = TEX.noiseBump; m.bumpScale = 0.5; },
              monster_hide: () => { m.roughness = 0.84; m.bumpMap = TEX.scaleBump; m.bumpScale = 1.9; },
              monster_belly: () => { m.roughness = 0.9; m.bumpMap = TEX.scaleBump; m.bumpScale = 0.8; },
              horn: () => { m.roughness = 0.42; m.bumpMap = TEX.wrinkle; m.bumpScale = 0.9; },
              teeth: () => { m.roughness = 0.26; },
              leaf: () => { m.map = TEX.leafTex; m.color.set(0x8fae84); m.bumpMap = TEX.leafTex; m.bumpScale = 1.1; },
              leaf_light: () => { m.map = TEX.leafTex; m.color.set(0xb4cc9e); m.bumpMap = TEX.leafTex; m.bumpScale = 1.1; },
              bark: () => { m.map = TEX.bark; m.color.set(0xcbb59c); m.bumpMap = TEX.bark; m.bumpScale = 2.2; },
              siding: () => { m.map = TEX.siding; m.color.set(0xffffff); m.bumpMap = TEX.siding; m.bumpScale = 0.8; },
              shingle: () => { m.map = TEX.shingle; m.color.set(0xffffff); m.bumpMap = TEX.shingle; m.bumpScale = 1.3; },
              brick: () => { m.map = TEX.brick; m.color.set(0xffffff); m.bumpMap = TEX.brick; m.bumpScale = 1.0; },
              trim: () => { m.bumpMap = TEX.fabric; m.bumpScale = 0.18; m.roughness = 0.62; },
              glass: () => { m.transparent = true; m.opacity = 0.55; m.roughness = 0.05;
                m.metalness = 0.1; m.envMapIntensity = 1.9; },
              vault_steel: () => { m.roughness = 0.36; m.metalness = 0.95;
                m.bumpMap = TEX.brushed; m.bumpScale = 0.55; m.roughnessMap = TEX.brushed; m.envMapIntensity = 1.35; },
              brass: () => { m.roughness = 0.22; m.metalness = 1;
                m.bumpMap = TEX.brushed; m.bumpScale = 0.2; m.envMapIntensity = 1.45; },
              wood: () => { m.map = TEX.wood; m.color.set(0xd8c2a4); m.bumpMap = TEX.wood; m.bumpScale = 0.8; },
              wood_dark: () => { m.map = TEX.wood; m.color.set(0x8a6f52); m.bumpMap = TEX.wood; m.bumpScale = 0.8; },
              toolbox_red: () => { m.roughness = 0.36; m.metalness = 0.62; m.bumpMap = TEX.brushed; m.bumpScale = 0.25; },
              black_leather: () => { m.roughness = 0.38; m.bumpMap = TEX.noiseBump; m.bumpScale = 0.65; },
              cat_fur: () => { m.bumpMap = TEX.fur; m.bumpScale = 1.1; m.roughness = 0.97; },
              dog_fur: () => { m.bumpMap = TEX.fur; m.bumpScale = 1.1; m.roughness = 0.97; },
              owl_feather: () => { m.bumpMap = TEX.fur; m.bumpScale = 1.4; m.roughness = 0.96; },
              door_red: () => { m.roughness = 0.42; m.bumpMap = TEX.wood; m.bumpScale = 0.35; }
            }[m.name];
            if (enh) enh();
            if (m.envMapIntensity === undefined || m.envMapIntensity === 1) m.envMapIntensity = 0.42;
            m.needsUpdate = true;
          });
        }
      });
      ASSETS[name] = root;
    } catch (e) {
      console.warn('Asset failed, procedural fallback:', name, e);
      ASSETS[name] = null;
    }
    done++; if (onProgress) onProgress(done, ASSET_NAMES.length);
  }));
  assetsReady = true;
}
function cloneAsset(name) {
  const src = ASSETS[name];
  if (!src) return fallbackActor(name);
  const c = src.clone(true);
  c.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return c;
}
function part(root, name) {
  let found = null;
  root.traverse(o => { if (!found && (o.name === name || o.name.startsWith(name + '.'))) found = o; });
  return found;
}
/* minimal procedural stand-in if a GLB ever fails to load */
function fallbackActor(name) {
  const g = new THREE.Group();
  const colors = { hero: 0x2e86ab, elephant: 0x8a8d90, monster: 0x8e6cc8, tree: 0x2e6626,
    house: 0xe8dcc4, vault: 0x9fb0bc, police: 0x16264d, cat: 0xb07a3e, dog: 0x8a5f36, owl: 0x6b4a2a, props: 0x8a5f36 };
  const h = { hero: 1.32, elephant: 2.1, monster: 2.5, tree: 5.5, house: 5, vault: 3.1, police: 1.78 }[name] || 0.6;
  g.add(sph(h / 2, std(colors[name] || 0x888888, 0.9), 0, h / 2, 0, 0.8, 1, 0.8));
  ['armL', 'armR', 'legL', 'legR', 'legFL', 'legFR', 'legBL', 'legBR', 'trunk0', 'tail', 'earL', 'earR']
    .forEach(n => { const p = new THREE.Group(); p.name = n; g.add(p); });
  return g;
}

/* ---------------- actors + procedural animation ---------------- */
/* ----- procedural pets: penguin, fish, coati, dragon ----- */
const furMat = (color, rough = 0.96) => std(color, rough, 0, { bumpMap: TEX.fur, bumpScale: 1.0 });
function cone(r, h, material, x = 0, y = 0, z = 0, seg = 18) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}
function eyePair(g, x, y, z, r = 0.035) {
  [-x, x].forEach(ex => {
    g.add(sph(r * 1.7, std(0xffffff, 0.35), ex, y, z, 1, 1.15, 0.55));
    g.add(sph(r, std(0x14181d, 0.3), ex, y, z + r * 1.15, 1, 1.2, 0.6));
  });
}
function buildPenguin() {
  const g = new THREE.Group();
  const black = furMat(0x232a33), white = furMat(0xf7f4ec), orange = std(0xf28c28, 0.55);
  g.add(sph(0.34, black, 0, 0.5, 0, 0.84, 1.28, 0.8));
  g.add(sph(0.27, white, 0, 0.45, 0.13, 0.72, 1.18, 0.55));
  g.add(sph(0.2, white, 0, 0.82, 0.14, 0.85, 0.8, 0.55));
  eyePair(g, 0.09, 0.86, 0.28, 0.032);
  const beak = cone(0.07, 0.2, orange, 0, 0.76, 0.36);
  beak.rotation.x = Math.PI / 2; beak.scale.set(1, 1, 0.62); g.add(beak);
  [-1, 1].forEach(side => {
    const flip = new THREE.Group(); flip.name = side < 0 ? 'armL' : 'armR';
    flip.position.set(side * 0.27, 0.66, 0);
    const f = sph(0.16, black, side * 0.07, -0.2, 0, 0.42, 1.5, 0.72);
    f.rotation.z = side * 0.28; flip.add(f); g.add(flip);
    g.add(sph(0.11, orange, side * 0.13, 0.035, 0.14, 0.85, 0.32, 1.5));
  });
  const tail = cone(0.11, 0.26, black, 0, 0.18, -0.3);
  tail.rotation.x = -1.15; tail.name = 'tail'; g.add(tail);
  return g;
}
function buildFish() {
  const g = new THREE.Group();
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.44, 32, 24),
    new THREE.MeshPhysicalMaterial({ color: 0xbfe8f7, roughness: 0.04, transparent: true,
      opacity: 0.3, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false }));
  bubble.position.y = 0.78; g.add(bubble);
  const water = sph(0.4, new THREE.MeshPhysicalMaterial({ color: 0x2e9fc4, roughness: 0.08,
    transparent: true, opacity: 0.34, clearcoat: 1 }), 0, 0.74, 0, 1, 0.92, 1);
  water.castShadow = false; g.add(water);
  const orange = std(0xf5821f, 0.42, 0, { bumpMap: TEX.scaleBump, bumpScale: 0.7 });
  const cream = std(0xfff3df, 0.5);
  const body = new THREE.Group(); body.name = 'head'; body.position.y = 0.78; g.add(body);
  body.add(sph(0.23, orange, 0, 0, 0.02, 0.74, 0.88, 1.4));
  body.add(sph(0.2, cream, 0, -0.02, 0.1, 0.62, 0.72, 1.0));
  [-0.08, 0.1].forEach(z => body.add(sph(0.215, cream, 0, 0, z, 0.78, 0.92, 0.22)));
  const tail = new THREE.Group(); tail.name = 'tail'; tail.position.set(0, 0, -0.3); body.add(tail);
  tail.add(sph(0.2, orange, 0, 0, -0.13, 0.16, 1.05, 0.85));
  body.add(sph(0.14, orange, 0, 0.22, -0.04, 0.18, 0.75, 1.1));
  [-1, 1].forEach(side => {
    const pf = sph(0.11, orange, side * 0.17, -0.06, 0.08, 0.22, 0.75, 1.0);
    pf.rotation.z = side * 0.7; body.add(pf);
  });
  eyePair(body, 0.1, 0.07, 0.27, 0.034);
  body.add(sph(0.045, std(0xb34a12, 0.5), 0, -0.07, 0.33, 1, 0.7, 0.5));
  [[-0.2, 1.02, 0.18], [0.22, 0.94, -0.1], [0.05, 1.12, 0.05]].forEach(([x, y, z]) => {
    const b = sph(0.045, MAT.glass, x, y, z); b.castShadow = false; g.add(b);
  });
  return g;
}
function buildCoati() {
  const g = new THREE.Group();
  const brown = furMat(0x8a5f36), dark = furMat(0x5d3d22), cream = furMat(0xe8d3ae);
  g.add(sph(0.31, brown, 0, 0.44, -0.02, 0.86, 0.82, 1.4));
  g.add(sph(0.24, cream, 0, 0.36, 0.1, 0.7, 0.62, 1.1));
  const head = new THREE.Group(); head.name = 'head'; head.position.set(0, 0.62, 0.38); g.add(head);
  head.add(sph(0.21, brown, 0, 0, 0, 0.9, 0.88, 1.0));
  const snout = cyl(0.045, 0.1, 0.42, dark, 0, -0.05, 0.3, 16);
  snout.rotation.x = Math.PI / 2 - 0.18; head.add(snout);
  head.add(sph(0.055, std(0x1c1410, 0.4), 0, -0.015, 0.51, 1, 0.85, 0.8));
  [-1, 1].forEach(side => {
    head.add(sph(0.085, cream, side * 0.1, 0.05, 0.15, 1, 1.1, 0.5));
    head.add(sph(0.085, dark, side * 0.15, 0.17, -0.03, 1, 1, 0.45));
    head.add(sph(0.045, cream, side * 0.15, 0.17, 0.005, 1, 1, 0.4));
  });
  eyePair(head, 0.1, 0.06, 0.18, 0.034);
  [['legFL', -0.16, 0.24], ['legFR', 0.16, 0.24], ['legBL', -0.17, -0.3], ['legBR', 0.17, -0.3]]
    .forEach(([name, x, z]) => {
      const leg = new THREE.Group(); leg.name = name; leg.position.set(x, 0.34, z);
      leg.add(cyl(0.055, 0.045, 0.34, dark, 0, -0.17, 0, 12));
      leg.add(sph(0.07, dark, 0, -0.33, 0.05, 0.9, 0.45, 1.35));
      g.add(leg);
    });
  const tail = new THREE.Group(); tail.name = 'tail'; tail.position.set(0, 0.52, -0.42); g.add(tail);
  for (let i = 0; i < 7; i++) {
    const seg = cyl(0.055 - i * 0.003, 0.06 - i * 0.003, 0.15, i % 2 ? cream : dark,
      Math.sin(i * 0.5) * 0.045, 0.08 + i * 0.135, -0.03 - i * 0.012, 12);
    seg.rotation.x = 0.1; tail.add(seg);
  }
  return g;
}
function buildDragon() {
  const g = new THREE.Group();
  const green = std(0x3fae6a, 0.62, 0, { bumpMap: TEX.scaleBump, bumpScale: 1.1 });
  const purple = std(0x8e6cc8, 0.66, 0, { bumpMap: TEX.scaleBump, bumpScale: 0.8 });
  const cream = std(0xf7ead0, 0.7);
  g.add(sph(0.33, green, 0, 0.62, 0, 0.88, 1.08, 1.12));
  g.add(sph(0.26, cream, 0, 0.56, 0.14, 0.7, 1.0, 0.62));
  [0.86, 0.68, 0.5].forEach((y, i) => {
    const spike = cone(0.07, 0.18 - i * 0.02, purple, 0, y, -0.3 + i * 0.05);
    spike.rotation.x = -0.35; g.add(spike);
  });
  const head = new THREE.Group(); head.name = 'head'; head.position.set(0, 1.08, 0.16); g.add(head);
  head.add(sph(0.27, green, 0, 0, 0, 0.95, 0.9, 1.0));
  head.add(sph(0.17, green, 0, -0.08, 0.22, 0.95, 0.72, 1.05));
  head.add(sph(0.13, cream, 0, -0.14, 0.24, 0.9, 0.55, 0.95));
  [-1, 1].forEach(side => {
    const horn = cone(0.06, 0.26, cream, side * 0.15, 0.26, -0.08);
    horn.rotation.z = -side * 0.42; horn.rotation.x = -0.3; head.add(horn);
    const frill = sph(0.15, purple, side * 0.26, 0.02, -0.06, 0.3, 1.0, 0.85);
    frill.rotation.z = side * 0.5; head.add(frill);
    head.add(sph(0.028, std(0x1e4d33, 0.5), side * 0.06, -0.03, 0.38));
    const arm = new THREE.Group(); arm.name = side < 0 ? 'armL' : 'armR';
    arm.position.set(side * 0.28, 0.72, 0.14);
    arm.add(cyl(0.05, 0.04, 0.3, green, side * 0.05, -0.14, 0.03, 12));
    arm.add(sph(0.07, green, side * 0.08, -0.3, 0.06, 1, 0.8, 1.2));
    g.add(arm);
    const leg = new THREE.Group(); leg.name = side < 0 ? 'legL' : 'legR';
    leg.position.set(side * 0.18, 0.34, 0.02);
    leg.add(cyl(0.07, 0.055, 0.3, green, 0, -0.14, 0, 12));
    leg.add(sph(0.09, green, 0, -0.29, 0.07, 1, 0.5, 1.4));
    g.add(leg);
    const wing = new THREE.Group(); wing.name = side < 0 ? 'wingL' : 'wingR';
    wing.position.set(side * 0.24, 0.92, -0.14);
    const membrane = sph(0.42, purple, side * 0.38, 0.1, -0.08, 1.25, 0.62, 0.16);
    membrane.rotation.z = side * 0.32; wing.add(membrane);
    const bone = cyl(0.03, 0.045, 0.85, green, side * 0.38, 0.2, -0.02, 10);
    bone.rotation.z = side * (Math.PI / 2 - 0.32); wing.add(bone);
    g.add(wing);
  });
  eyePair(head, 0.12, 0.08, 0.22, 0.045);
  const tail = new THREE.Group(); tail.name = 'tail'; tail.position.set(0, 0.48, -0.36); g.add(tail);
  for (let i = 0; i < 4; i++) {
    tail.add(sph(0.13 - i * 0.022, green, Math.sin(i * 0.7) * 0.08, -0.04 - i * 0.05, -0.12 - i * 0.17));
  }
  const spade = cone(0.11, 0.24, purple, 0.1, -0.22, -0.78);
  spade.rotation.x = -Math.PI / 2; spade.scale.set(1, 1, 0.4); tail.add(spade);
  return g;
}
const PROCEDURAL_PETS = { penguin: buildPenguin, fish: buildFish, coati: buildCoati, dragon: buildDragon };

function makeActor(name) {
  const root = PROCEDURAL_PETS[name] ? PROCEDURAL_PETS[name]() : cloneAsset(name);
  const a = { name, root, parts: {}, phase: rand(0, 6), speed: 0 };
  ['armL', 'armR', 'legL', 'legR', 'legFL', 'legFR', 'legBL', 'legBR',
   'trunk0', 'trunk1', 'trunk2', 'trunk3', 'trunk4', 'tail', 'earL', 'earR', 'head', 'wingL', 'wingR']
    .forEach(n => { a.parts[n] = part(root, n); });
  return a;
}
function animateActor(a, dt, moveSpeed, t) {
  a.phase += dt * (2.2 + moveSpeed * 2.6);
  const p = a.parts, s = Math.sin(a.phase), c = Math.cos(a.phase);
  const amp = clamp(moveSpeed / 4, 0, 1);
  if (p.legL && p.legR) { p.legL.rotation.x = s * 0.75 * amp; p.legR.rotation.x = -s * 0.75 * amp; }
  if (p.armL && p.armR) {
    const base = a.name === 'monster' ? 0.12 : 0;
    p.armL.rotation.x = -s * 0.65 * amp + base + Math.sin(t * 1.7) * 0.04;
    p.armR.rotation.x = s * 0.65 * amp + base + Math.cos(t * 1.5) * 0.04;
  }
  if (p.legFL) { // quadruped gait
    p.legFL.rotation.x = s * 0.5 * amp; p.legBR.rotation.x = s * 0.5 * amp;
    p.legFR.rotation.x = -s * 0.5 * amp; p.legBL.rotation.x = -s * 0.5 * amp;
  }
  if (p.trunk0) {
    for (let i = 0; i < 5; i++) {
      const seg = p['trunk' + i];
      if (seg) seg.rotation.z = Math.sin(t * 1.4 + i * 0.55) * 0.09;
    }
    p.trunk0.rotation.x = (a.trunkLift || 0) + Math.sin(t * 0.9) * 0.05;
  }
  if (p.earL && p.earR && a.name === 'elephant') {
    const flap = Math.sin(t * 2.1) * 0.1 + amp * 0.08;
    p.earL.rotation.y = 0.24 + flap; p.earR.rotation.y = -0.24 - flap;
  }
  if (p.tail) p.tail.rotation.z = Math.sin(t * 2.6) * 0.28;
  if (a.name === 'penguin') {
    a.root.rotation.z = Math.sin(a.phase * 1.6) * 0.09;
    if (p.armL) p.armL.rotation.z = 0.25 + Math.sin(a.phase * 1.6) * 0.3;
    if (p.armR) p.armR.rotation.z = -0.25 - Math.sin(a.phase * 1.6) * 0.3;
  }
  if (a.name === 'fish') {
    if (p.tail) p.tail.rotation.y = Math.sin(t * 8) * 0.55;
    if (p.head) p.head.rotation.y = Math.sin(t * 2.2) * 0.16;
  }
  if (a.name === 'coati' && p.head) p.head.rotation.x = Math.sin(t * 2.4) * 0.1;
  if (a.name === 'dragon') {
    const flap = Math.sin(t * 7) * 0.55;
    if (p.wingL) p.wingL.rotation.z = 0.15 + flap;
    if (p.wingR) p.wingR.rotation.z = -0.15 - flap;
    if (a.root.visible && t > (a.nextPuff || 0)) {
      a.nextPuff = t + 2.6;
      particles.spawn(a.root.position.clone().add(V3(0, 1.25, 0.3)), V3(0, 1, 0),
        6, 0xf2c94c, 1.1, 0.5, 0.8, 0.8);
    }
  }
  const bob = Math.abs(Math.sin(a.phase)) * 0.055 * amp;
  a.root.position.y = (a.baseY || 0) + bob + (a.hopY || 0);
  if (a.name === 'monster') a.root.position.y += Math.sin(t * 2.2) * 0.05;
  if (a.name === 'fish' || a.name === 'dragon' || a.name === 'owl')
    a.root.position.y += Math.sin(t * 2 + a.phase) * 0.07;
}

/* ---------------- particles ---------------- */
class Particles {
  constructor(max = 900) {
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.vel = new Float32Array(max * 3);
    this.life = new Float32Array(max);
    this.grav = new Float32Array(max);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.points = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.14, vertexColors: true, transparent: true, opacity: 0.92,
      depthWrite: false, sizeAttenuation: true
    }));
    this.points.frustumCulled = false;
    scene.add(this.points);
  }
  spawn(origin, dir, count, color, speed = 6, spread = 0.35, life = 0.8, grav = -6, size = null) {
    const c = new THREE.Color(color);
    for (let i = 0; i < count; i++) {
      if (this.n >= this.max) break;
      const k = this.n++;
      this.pos.set([origin.x, origin.y, origin.z], k * 3);
      this.vel.set([
        dir.x * speed + rand(-spread, spread) * speed * 0.4,
        dir.y * speed + rand(-spread, spread) * speed * 0.4,
        dir.z * speed + rand(-spread, spread) * speed * 0.4], k * 3);
      const v = rand(0.8, 1.15);
      this.col.set([c.r * v, c.g * v, c.b * v], k * 3);
      this.life[k] = life * rand(0.6, 1.15);
      this.grav[k] = grav;
    }
    if (size) this.points.material.size = size;
  }
  burst(origin, count, color, speed = 4, life = 0.9) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2), e = rand(-0.4, 1);
      this.spawn(origin, V3(Math.cos(a), e, Math.sin(a)).normalize(), 1, color, speed * rand(0.4, 1), 0.05, life, -7);
    }
  }
  update(dt) {
    for (let k = this.n - 1; k >= 0; k--) {
      this.life[k] -= dt;
      if (this.life[k] <= 0) {
        const last = --this.n;
        for (let j = 0; j < 3; j++) {
          this.pos[k * 3 + j] = this.pos[last * 3 + j];
          this.vel[k * 3 + j] = this.vel[last * 3 + j];
          this.col[k * 3 + j] = this.col[last * 3 + j];
        }
        this.life[k] = this.life[last]; this.grav[k] = this.grav[last];
        continue;
      }
      this.vel[k * 3 + 1] += this.grav[k] * dt;
      this.pos[k * 3] += this.vel[k * 3] * dt;
      this.pos[k * 3 + 1] += this.vel[k * 3 + 1] * dt;
      this.pos[k * 3 + 2] += this.vel[k * 3 + 2] * dt;
      if (this.pos[k * 3 + 1] < 0.03) { this.pos[k * 3 + 1] = 0.03; this.vel[k * 3 + 1] *= -0.35; }
    }
    this.points.geometry.setDrawRange(0, this.n);
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.color.needsUpdate = true;
  }
}
const particles = new Particles();

/* ---------------- tiny synth audio ---------------- */
let audioCtx = null;
function beep(freq = 660, dur = 0.12, type = 'sine', gain = 0.06, slide = 0) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), audioCtx.currentTime + dur);
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}
function unlockAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) {}
}
const sfx = {
  coin: () => { beep(990, 0.1, 'sine', 0.07); setTimeout(() => beep(1320, 0.16, 'sine', 0.07), 70); },
  spray: () => beep(520, 0.28, 'sawtooth', 0.025, -320),
  hurt: () => beep(180, 0.25, 'square', 0.06, -90),
  good: () => { beep(660, 0.12); setTimeout(() => beep(880, 0.2), 110); },
  warn: () => beep(880, 0.14, 'triangle', 0.07),
  caught: () => beep(220, 0.5, 'square', 0.07, -140),
  jump: () => beep(420, 0.16, 'sine', 0.045, 260)
};

/* ---------------- stage construction ---------------- */
function groundPlane(w, d, material, seg = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d, seg, seg), material);
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  return m;
}
function scatterGrass(group, count, area, avoidPath = true) {
  const cardA = new THREE.PlaneGeometry(0.62, 0.52); cardA.translate(0, 0.26, 0);
  const cardB = cardA.clone(); cardB.rotateY(Math.PI / 2);
  const tuft = mergeGeometries([cardA, cardB]);
  const mat = new THREE.MeshStandardMaterial({
    map: TEX.grassCard, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.95 });
  const inst = new THREE.InstancedMesh(tuft, mat, count);
  const dummy = new THREE.Object3D(), col = new THREE.Color();
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 4) {
    let x = rand(area.x0, area.x1);
    const z = rand(area.z0, area.z1);
    if (avoidPath) {
      if (Math.abs(x) < 2.05) continue;
      if (Math.random() < 0.45) x = Math.sign(x) * rand(2.05, 7.5); // denser near path
    }
    dummy.position.set(x, 0, z);
    dummy.rotation.set(rand(-0.07, 0.07), rand(0, Math.PI), rand(-0.07, 0.07));
    dummy.scale.set(rand(0.8, 1.5), rand(0.75, 1.55), rand(0.8, 1.5));
    dummy.updateMatrix();
    inst.setMatrixAt(placed, dummy.matrix);
    inst.setColorAt(placed, col.setHSL(0.28 + rand(-0.035, 0.035), rand(0.35, 0.5), rand(0.58, 0.8)));
    placed++;
  }
  inst.count = placed;
  inst.receiveShadow = true;
  group.add(inst);
  return inst;
}
function scatterFlowers(group, count, area) {
  const head = new THREE.SphereGeometry(0.07, 10, 8);
  head.translate(0, 0.3, 0);
  const inst = new THREE.InstancedMesh(head, std(0xffffff, 0.8), count);
  const dummy = new THREE.Object3D(), col = new THREE.Color();
  const palette = [0xff6b9d, 0xffd93d, 0xffffff, 0xb388ff, 0xff8a5c];
  for (let i = 0; i < count; i++) {
    let x = rand(area.x0, area.x1); const z = rand(area.z0, area.z1);
    if (Math.abs(x) < 2.2) x += Math.sign(x || 1) * 2.6;
    dummy.position.set(x, 0, z);
    dummy.scale.setScalar(rand(0.7, 1.4));
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
    inst.setColorAt(i, col.set(palette[i % palette.length]));
  }
  group.add(inst);
}
function fenceRun(group, x0, z0, x1, z1, colliders) {
  const len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(x1 - x0, z1 - z0);
  const g = new THREE.Group();
  const posts = Math.max(2, Math.round(len / 2.2));
  for (let i = 0; i <= posts; i++) {
    g.add(box(0.14, 1.15, 0.14, MAT.woodDark, 0, 0.57, -len / 2 + (i / posts) * len));
  }
  [0.55, 0.95].forEach(y => g.add(box(0.06, 0.13, len, MAT.wood, 0, y, 0)));
  g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  g.rotation.y = ang;
  group.add(g);
  if (colliders) colliders.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.max(0.5, len / 2 * 0.92) });
}
function roomShell(w, d, h, wallMat, floorMat, ceilMat) {
  const g = new THREE.Group();
  const floor = groundPlane(w, d, floorMat); g.add(floor);
  const ceil = box(w, 0.18, d, ceilMat || MAT.cream, 0, h + 0.09, 0, false); g.add(ceil);
  const mkWall = (ww, x, z, ry) => {
    const wall = box(ww, h, 0.24, wallMat, x, h / 2, z, false);
    wall.rotation.y = ry; g.add(wall);
  };
  mkWall(w, 0, -d / 2, 0); mkWall(w, 0, d / 2, 0);
  mkWall(d, -w / 2, 0, Math.PI / 2); mkWall(d, w / 2, 0, Math.PI / 2);
  // skirting + cornice
  [[0, -d / 2 + 0.14, w, 0], [0, d / 2 - 0.14, w, 0]].forEach(([x, z, ww]) => {
    g.add(box(ww, 0.22, 0.06, MAT.white, x, 0.11, z, false));
    g.add(box(ww, 0.2, 0.08, MAT.white, x, h - 0.1, z, false));
  });
  return g;
}
function priceTag(text, x, y, z, ry = 0, scale = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.15 * scale, 0.34 * scale),
    new THREE.MeshBasicMaterial({ map: signTex(text, '#10222f', '#f2c94c', 512, 152) }));
  m.position.set(x, y, z); m.rotation.y = ry;
  return m;
}

/* ----- WORLD: meadow walk to the field, then the pet shop ----- */
function buildWorld() {
  const g = new THREE.Group();
  const colliders = [];
  const terrain = groundPlane(260, 240, MAT.grass, 72);
  const pos = terrain.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const dPath = Math.abs(x);
    const lift = clamp((dPath - 9) / 40, 0, 1) * (Math.sin(x * 0.05) * 2.2 + Math.cos(y * 0.045) * 2.6 + 3.2);
    pos.setZ(i, Math.max(0, lift));
  }
  terrain.geometry.computeVertexNormals();
  terrain.position.z = -6;
  g.add(terrain);
  // dirt path the player follows (spawn z=38 -> shop z=-6, 44 m)
  const path = groundPlane(3.6, 62, MAT.dirt);
  path.position.set(0, 0.02, 12);
  g.add(path);
  // soccer field zone from 30 m (z=8) onward, mown stripes
  const field = groundPlane(30, 26, MAT.pitch);
  field.position.set(0, 0.035, -4);
  g.add(field);
  const lineMat = std(0xf5f5f0, 0.85);
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.4, 3.62, 48), lineMat);
  ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.05, -4); ring.receiveShadow = true;
  g.add(ring);
  g.add(box(30, 0.02, 0.22, lineMat, 0, 0.05, -4, false));
  // pond with reflective water + rocks
  const pond = new THREE.Mesh(new THREE.CircleGeometry(5.2, 40), MAT.water);
  pond.rotation.x = -Math.PI / 2; pond.position.set(-13, 0.06, 20); pond.receiveShadow = true;
  g.add(pond);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const rock = sph(rand(0.3, 0.65), MAT.stone, -13 + Math.cos(a) * 5.3, 0.12, 20 + Math.sin(a) * 5.3, 1, 0.62, 1);
    g.add(rock);
  }
  colliders.push({ x: -13, z: 20, r: 5.4 });
  // trees (Blender GLB clones)
  const treeSpots = [[-9, 34], [10, 30], [-14, 8], [13, 14], [-11, -12], [12, -14], [18, 38],
    [-19, 26], [20, 2], [-21, -4], [8, 44], [-7, 46], [24, 22], [-25, 40], [16, -20], [-16, -20]];
  treeSpots.forEach(([x, z], i) => {
    const t = cloneAsset('tree');
    t.position.set(x, 0, z);
    t.rotation.y = i * 1.7;
    t.scale.setScalar(rand(0.85, 1.3));
    g.add(t);
    colliders.push({ x, z, r: 0.55 });
  });
  scatterGrass(g, 2600, { x0: -34, x1: 34, z0: -24, z1: 50 });
  scatterFlowers(g, 220, { x0: -26, x1: 26, z0: -18, z1: 48 });
  // barn + windmill + hay bales at the field
  const barn = new THREE.Group();
  barn.add(box(7, 4.2, 5.5, std(0x9c3324, 0.9), 0, 2.1, 0));
  const barnRoof = box(7.7, 0.18, 3.6, std(0x5d4037, 0.95), 0, 5.15, -1.35);
  barnRoof.rotation.x = 0.62; barn.add(barnRoof);
  const barnRoof2 = box(7.7, 0.18, 3.6, std(0x5d4037, 0.95), 0, 5.15, 1.35);
  barnRoof2.rotation.x = -0.62; barn.add(barnRoof2);
  barn.add(box(2.2, 3, 0.12, MAT.woodDark, 0, 1.5, 2.8));
  barn.add(box(1.1, 1.1, 0.12, MAT.cream, 0, 3.6, 2.8));
  barn.position.set(15.5, 0, -9); barn.rotation.y = -0.5;
  g.add(barn); colliders.push({ x: 15.5, z: -9, r: 4.4 });
  const mill = new THREE.Group();
  mill.add(cyl(0.16, 0.3, 7.5, MAT.woodDark, 0, 3.75, 0, 10));
  const blades = new THREE.Group(); blades.name = 'windmill_blades';
  for (let i = 0; i < 4; i++) {
    const b = box(0.55, 3.1, 0.06, MAT.cream, 0, 1.75, 0);
    const holder = new THREE.Group(); holder.rotation.z = i * Math.PI / 2; holder.add(b);
    blades.add(holder);
  }
  blades.position.set(0, 7.3, 0.42);
  mill.add(blades);
  mill.position.set(-15, 0, -8);
  g.add(mill); colliders.push({ x: -15, z: -8, r: 0.8 });
  [[-7.5, 2], [8.5, -1], [-9, -13]].forEach(([x, z]) => {
    const bale = cyl(0.85, 0.85, 1.25, std(0xd9b45c, 0.98, 0, { bumpMap: TEX.wrinkle, bumpScale: 0.8 }), x, 0.85, z, 22);
    bale.rotation.z = Math.PI / 2;
    g.add(bale); colliders.push({ x, z, r: 1 });
  });
  fenceRun(g, -17, 26, -17, -16, null);
  fenceRun(g, 17, 26, 17, -16, null);
  // distant mountains + clouds
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3;
    const mtn = new THREE.Mesh(new THREE.ConeGeometry(rand(26, 44), rand(24, 42), 7),
      std(0x6d87a0, 0.95, 0, { flatShading: true }));
    mtn.position.set(Math.cos(a) * 135, 8, Math.sin(a) * 135 - 10);
    g.add(mtn);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(9, 11, 7), std(0xf4f8fb, 0.85, 0, { flatShading: true }));
    cap.position.set(mtn.position.x, mtn.position.y + 13.5, mtn.position.z);
    g.add(cap);
  }
  const cloudMat = std(0xffffff, 1, 0, { transparent: true, opacity: 0.88 });
  for (let i = 0; i < 14; i++) {
    const cloud = new THREE.Group();
    for (let j = 0; j < 4; j++) cloud.add(sph(rand(2.2, 4.4), cloudMat, j * 2.6 - 4, rand(-0.5, 0.7), rand(-1, 1), 1.35, 0.55, 1));
    cloud.position.set(rand(-110, 110), rand(30, 48), rand(-110, 60));
    cloud.traverse(o => { o.castShadow = false; });
    g.add(cloud);
  }
  // pet shop building at the end of the path
  const shopB = new THREE.Group();
  shopB.add(box(11, 4.6, 7, std(0xe8d9bd, 0.92), 0, 2.3, 0));
  const sRoof = box(11.8, 0.22, 4.6, std(0x7a4a3a, 0.95), 0, 5.5, -1.8); sRoof.rotation.x = 0.5; shopB.add(sRoof);
  const sRoof2 = box(11.8, 0.22, 4.6, std(0x7a4a3a, 0.95), 0, 5.5, 1.8); sRoof2.rotation.x = -0.5; shopB.add(sRoof2);
  shopB.add(box(2.4, 3.2, 0.16, MAT.woodDark, 0, 1.6, 3.55));
  shopB.add(box(3.2, 2.1, 0.12, MAT.glass, -3.4, 2.1, 3.55));
  shopB.add(box(3.2, 2.1, 0.12, MAT.glass, 3.4, 2.1, 3.55));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.35),
    new THREE.MeshBasicMaterial({ map: signTex('PET SHOP', '#7c2d4e', '#ffe9a8') }));
  sign.position.set(0, 4.15, 3.62);
  shopB.add(sign);
  shopB.position.set(0, 0, -13.5);
  g.add(shopB);
  return { group: g, colliders, bounds: { x0: -16.4, x1: 16.4, z0: -9.2, z1: 46 },
           spawn: V3(0, 0, 38), heading: Math.PI, windmill: blades };
}

/* ----- PET SHOP interior ----- */
function buildShop() {
  const g = new THREE.Group();
  const colliders = [];
  g.add(roomShell(21, 15, 4.4, std(0xf0e4cf, 0.95), MAT.tile, MAT.cream));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.55),
    new THREE.MeshBasicMaterial({ map: signTex('PET SHOP', '#7c2d4e', '#ffe9a8') }));
  sign.position.set(0, 3.55, -7.32);
  g.add(sign);
  // gondola shelves with colorful stock
  const stockColors = [0xe05252, 0xf2c94c, 0x4a90d9, 0x57b368, 0xef7aa8, 0xf2994a];
  function shelf(x, z, ry) {
    const s = new THREE.Group();
    s.add(box(3.4, 0.1, 0.8, MAT.woodDark, 0, 0.25, 0));
    [-1.6, 1.6].forEach(px => s.add(box(0.1, 2.2, 0.8, MAT.woodDark, px, 1.1, 0)));
    [0.75, 1.35, 1.95].forEach(y => {
      s.add(box(3.4, 0.07, 0.78, MAT.wood, 0, y, 0));
      for (let i = 0; i < 7; i++) {
        const item = box(rand(0.24, 0.36), rand(0.3, 0.48), 0.3,
          std(stockColors[(i + (y * 10 | 0)) % stockColors.length], 0.75),
          -1.4 + i * 0.47, y + 0.22, rand(-0.12, 0.12));
        s.add(item);
      }
    });
    s.position.set(x, 0, z); s.rotation.y = ry;
    g.add(s);
    colliders.push({ x, z, r: 1.9 });
  }
  shelf(-8.2, -5.6, 0.35); shelf(8.2, -5.6, -0.35); shelf(-9.4, 1.5, Math.PI / 2); shelf(9.4, 1.5, -Math.PI / 2);
  // aquariums along the back wall
  [-6, 6].forEach(x => {
    const tank = new THREE.Group();
    tank.add(box(2.6, 0.9, 0.9, MAT.woodDark, 0, 0.45, 0));
    const water = box(2.45, 1.05, 0.78, MAT.water, 0, 1.45, 0, false);
    tank.add(water);
    tank.add(box(2.6, 1.15, 0.9, MAT.glass, 0, 1.48, 0, false));
    tank.add(box(2.66, 0.09, 0.96, MAT.black, 0, 2.1, 0));
    for (let i = 0; i < 6; i++) {
      const fish = sph(0.09, std(stockColors[i % stockColors.length], 0.5),
        rand(-1, 1), rand(1.15, 1.8), rand(-0.25, 0.25), 1.7, 0.8, 0.45);
      fish.castShadow = false;
      tank.add(fish);
    }
    tank.position.set(x, 0, -6.7);
    g.add(tank);
    colliders.push({ x, z: -6.7, r: 1.6 });
  });
  // counter
  const counter = new THREE.Group();
  counter.add(box(3.6, 1.05, 1, MAT.wood, 0, 0.52, 0));
  counter.add(box(3.8, 0.09, 1.14, MAT.marble, 0, 1.09, 0));
  counter.add(box(0.55, 0.42, 0.4, MAT.black, -1.1, 1.35, 0));
  counter.position.set(0, 0, 6.1);
  g.add(counter); colliders.push({ x: 0, z: 6.1, r: 1.15 });
  // pet display pens
  const pens = { elephant: V3(-5.4, 0, 1.2), penguin: V3(-1.8, 0, 1.2), fish: V3(1.8, 0, 1.2),
    coati: V3(5.4, 0, 1.2), cat: V3(-5.4, 0, -2.9), dog: V3(-1.8, 0, -2.9),
    owl: V3(1.8, 0, -2.9), dragon: V3(5.4, 0, -2.9) };
  Object.entries(pens).forEach(([pet, p]) => {
    const pen = new THREE.Group();
    const penColors = { elephant: 0x7fae52, penguin: 0xcfe8f2, fish: 0x9fd4e8,
      coati: 0xd9c9a8, dragon: 0xcbb8e8 };
    const mat1 = groundPlane(2.9, 2.9, std(penColors[pet] || 0xd9c9a8, 0.98));
    mat1.position.y = 0.02;
    pen.add(mat1);
    fenceRun(pen, -1.35, -1.35, 1.35, -1.35, null);
    fenceRun(pen, -1.35, 1.35, -1.35, -1.35, null);
    fenceRun(pen, 1.35, 1.35, 1.35, -1.35, null);
    pen.position.copy(p);
    g.add(pen);
    const label = pet === 'elephant' ? 'ELEPHANT  $0' : pet.toUpperCase() + '  $' + PET_PRICES[pet];
    g.add(priceTag(label, p.x, 2.05, p.z - 1.5));
  });
  // hanging lamps
  [-6, 0, 6].forEach(x => {
    g.add(cyl(0.03, 0.03, 0.7, MAT.black, x, 4.05, 0, 8));
    const shade = cyl(0.12, 0.42, 0.36, std(0x2e5a4a, 0.5, 0.4), x, 3.62, 0, 20);
    g.add(shade);
    const bulb = sph(0.11, new THREE.MeshBasicMaterial({ color: 0xffe9b0 }), x, 3.48, 0);
    bulb.castShadow = false;
    g.add(bulb);
  });
  return { group: g, colliders, bounds: { x0: -9.9, x1: 9.9, z0: -6.9, z1: 6.9 },
           spawn: V3(0, 0, 4.1), heading: Math.PI, pens };
}

/* ----- FIGHT: soccer stadium, first person ----- */
function buildFight() {
  const g = new THREE.Group();
  const pitch = groundPlane(38, 30, MAT.pitch);
  g.add(pitch);
  const lineMat = std(0xf7f7f2, 0.85);
  const ring = new THREE.Mesh(new THREE.RingGeometry(4.4, 4.66, 56), lineMat);
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.receiveShadow = true;
  g.add(ring);
  g.add(box(38, 0.02, 0.26, lineMat, 0, 0.03, 0, false));
  g.add(box(15, 0.02, 0.26, lineMat, 0, 0.03, -9.5, false));
  g.add(box(0.26, 0.02, 5.5, lineMat, -7.5, 0.03, -12.2, false));
  g.add(box(0.26, 0.02, 5.5, lineMat, 7.5, 0.03, -12.2, false));
  // goal with net
  const goal = new THREE.Group();
  const postMat = std(0xf2f2f2, 0.4, 0.3);
  [-3.66, 3.66].forEach(x => goal.add(cyl(0.07, 0.07, 2.44, postMat, x, 1.22, 0, 12)));
  const bar = cyl(0.07, 0.07, 7.46, postMat, 0, 2.44, 0, 12);
  bar.rotation.z = Math.PI / 2; goal.add(bar);
  const netMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, side: THREE.DoubleSide });
  const netBack = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 2.44), netMat);
  netBack.position.set(0, 1.22, -1.3); goal.add(netBack);
  const netTop = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 1.3), netMat);
  netTop.rotation.x = Math.PI / 2 - 0.35; netTop.position.set(0, 2.3, -0.65); goal.add(netTop);
  goal.position.set(0, 0, -13.5);
  g.add(goal);
  // ball
  const ball = sph(0.22, std(0xf5f5f5, 0.55), 1.8, 0.22, 3.5);
  g.add(ball);
  for (let i = 0; i < 7; i++) {
    const patch = sph(0.085, MAT.black, 1.8 + rand(-0.16, 0.16), 0.22 + rand(-0.14, 0.16), 3.5 + rand(-0.16, 0.16));
    patch.castShadow = false; g.add(patch);
  }
  // stands: tiered bowl with seat-color speckle texture
  const seatTex = canvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#31435c'; ctx.fillRect(0, 0, s, s);
    const cols = ['#e05252', '#f2f2f2', '#4a90d9', '#f2c94c', '#31435c'];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 42; x++) {
      ctx.fillStyle = cols[(Math.random() * cols.length) | 0];
      ctx.globalAlpha = rand(0.5, 1);
      ctx.fillRect(x * 12 + 2, y * 32 + 6, 8, 20);
    }
    ctx.globalAlpha = 1;
  }, 8);
  const seatMat = std(0xffffff, 0.95, 0, { map: seatTex });
  function stand(x, z, ry, w) {
    const s = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      s.add(box(w, 1.05, 2.1, seatMat, 0, 0.55 + i * 1.02, -i * 1.85, false));
    }
    s.add(box(w, 0.35, 3.4, std(0x46586e, 0.7, 0.3), 0, 7.6, -10.6, false));
    s.position.set(x, 0, z); s.rotation.y = ry;
    g.add(s);
  }
  stand(0, -21, 0, 52);
  stand(0, 23, Math.PI, 52);
  stand(-26, 0, Math.PI / 2, 44);
  stand(26, 0, -Math.PI / 2, 44);
  // advertising boards
  const boardTexts = ['FRIENDS', 'TEAMWORK', 'ELEPHANT POWER', 'BEST FRIENDS WIN'];
  for (let i = 0; i < 8; i++) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1),
      new THREE.MeshBasicMaterial({ map: signTex(boardTexts[i % 4], i % 2 ? '#123a5c' : '#5c1230', '#ffffff', 768, 140) }));
    b.position.set(-19.6 + i * 5.6, 0.52, -16.4);
    g.add(b);
  }
  // floodlight masts
  [[-19, -17], [19, -17], [-19, 17], [19, 17]].forEach(([x, z]) => {
    const mast = new THREE.Group();
    mast.add(cyl(0.14, 0.22, 15, MAT.steel, 0, 7.5, 0, 10));
    const head = box(2.6, 1.5, 0.3, MAT.black, 0, 15.4, 0);
    mast.add(head);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const lamp = sph(0.17, new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), -0.95 + c * 0.63, 15.75 - r * 0.68, 0.2);
      lamp.castShadow = false;
      mast.add(lamp);
    }
    mast.position.set(x, 0, z);
    mast.lookAt(0, 0, 0);
    g.add(mast);
  });
  scatterGrass(g, 70, { x0: -18, x1: 18, z0: -14, z1: 14 }, false);
  return { group: g, colliders: [], bounds: { x0: -8, x1: 8, z0: 4, z1: 11 },
           spawn: V3(0, 0, 9.5), heading: Math.PI };
}

/* ----- HOME yard ----- */
function buildHome() {
  const g = new THREE.Group();
  const colliders = [];
  const lawn = groundPlane(90, 80, MAT.grass);
  lawn.position.z = -4;
  g.add(lawn);
  const walk = groundPlane(2.2, 15, MAT.stone);
  walk.position.set(0, 0.02, 4.5);
  g.add(walk);
  const house = cloneAsset('house');
  house.position.set(0, 0, -8.5);
  g.add(house);
  colliders.push({ x: 0, z: -8.5, r: 5.6 });
  [[-9, 2], [10, -3], [-12, -10], [13, 6]].forEach(([x, z], i) => {
    const t = cloneAsset('tree');
    t.position.set(x, 0, z); t.rotation.y = i * 2.1; t.scale.setScalar(rand(0.9, 1.2));
    g.add(t); colliders.push({ x, z, r: 0.55 });
  });
  scatterGrass(g, 1500, { x0: -24, x1: 24, z0: -18, z1: 16 });
  scatterFlowers(g, 160, { x0: -18, x1: 18, z0: -14, z1: 14 });
  fenceRun(g, -15, 12, 15, 12, null);
  fenceRun(g, -15, 12, -15, -16, null);
  fenceRun(g, 15, 12, 15, -16, null);
  // flower beds by the porch
  [-4.6, 4.6].forEach(x => {
    g.add(box(3.4, 0.32, 1.1, MAT.woodDark, x, 0.16, -3.4));
    for (let i = 0; i < 8; i++) {
      g.add(sph(0.17, std([0xff6b9d, 0xffd93d, 0xef7aa8, 0xffffff][i % 4], 0.8),
        x - 1.4 + i * 0.4, 0.52, -3.4 + rand(-0.25, 0.25)));
      g.add(sph(0.2, MAT.leaf, x - 1.4 + i * 0.4, 0.4, -3.4 + rand(-0.25, 0.25), 1, 0.7, 1));
    }
  });
  const mailbox = new THREE.Group();
  mailbox.add(box(0.12, 1.05, 0.12, MAT.woodDark, 0, 0.52, 0));
  mailbox.add(box(0.62, 0.36, 0.34, std(0x2e5a7a, 0.5, 0.4), 0, 1.22, 0));
  mailbox.position.set(2.2, 0, 11);
  g.add(mailbox);
  // pond, dock and the Chapter 2 sailboat: home and the island are
  // one connected world, sail back and forth once unlocked
  const sandRing = new THREE.Mesh(new THREE.CircleGeometry(5.1, 40), MAT.sand);
  sandRing.rotation.x = -Math.PI / 2; sandRing.position.set(10.6, 0.015, 7.6);
  sandRing.receiveShadow = true; g.add(sandRing);
  const pond = new THREE.Mesh(new THREE.CircleGeometry(4.5, 40), MAT.water);
  pond.rotation.x = -Math.PI / 2; pond.position.set(10.6, 0.05, 7.6);
  pond.receiveShadow = true; g.add(pond);
  const dock = new THREE.Group();
  for (let i = 0; i < 5; i++) dock.add(box(0.95, 0.16, 2.4, MAT.wood, i * 1.02, 0.34, 0));
  [-1, 1].forEach(z => [0.4, 4.2].forEach(x =>
    dock.add(cyl(0.13, 0.13, 1.3, MAT.woodDark, x, -0.1, z, 10))));
  dock.position.set(6.2, 0, 7.6);
  g.add(dock);
  const boat = sailBoat();
  boat.scale.setScalar(0.82);
  boat.position.set(11.9, -0.3, 7.6);
  boat.rotation.y = 0.35;
  g.add(boat);
  colliders.push({ x: 11.4, z: 7.6, r: 2.2 });
  const sign = dockSign('CHAPTER 2 ISLAND');
  sign.position.set(5.4, 0, 4.9);
  sign.rotation.y = -Math.PI / 2 + 0.35;
  g.add(sign);
  // golden keyhole lock on the dock until the vault is opened
  const lockGroup = new THREE.Group();
  lockGroup.add(box(0.16, 1.25, 0.16, MAT.woodDark, 0, 0.62, 0));
  lockGroup.add(box(0.78, 0.92, 0.18, MAT.gold, 0, 1.55, 0));
  lockGroup.add(cyl(0.17, 0.17, 0.1, MAT.black, 0, 1.68, 0.1, 18));
  lockGroup.children[2].rotation.x = Math.PI / 2;
  lockGroup.add(box(0.16, 0.34, 0.1, MAT.black, 0, 1.4, 0.1));
  lockGroup.position.set(6.4, 0, 9.6);
  lockGroup.rotation.y = -0.6;
  g.add(lockGroup);
  const keyEmblem = goldenKey(0.8);
  keyEmblem.position.set(6.4, 1.7, 9.6);
  keyEmblem.rotation.y = -0.6;
  keyEmblem.visible = false;
  g.add(keyEmblem);
  return { group: g, colliders, bounds: { x0: -14.4, x1: 14.4, z0: -15, z1: 11.4 },
           spawn: V3(0, 0, 7), heading: Math.PI, boatLock: lockGroup, boatKey: keyEmblem };
}

/* ----- INSIDE the house ----- */
function buildInside() {
  const g = new THREE.Group();
  const colliders = [];
  g.add(roomShell(15, 11, 3.6, std(0xead9bd, 0.95), MAT.wood, MAT.cream));
  const rug = groundPlane(6.4, 4.4, MAT.carpet);
  rug.position.set(0, 0.02, -0.6);
  g.add(rug);
  // sofa
  const sofa = new THREE.Group();
  const sofaMat = std(0x3d6b8a, 0.96, 0, { bumpMap: TEX.wrinkle, bumpScale: 0.3 });
  sofa.add(box(3.6, 0.62, 1.25, sofaMat, 0, 0.48, 0));
  sofa.add(box(3.6, 1.05, 0.34, sofaMat, 0, 1.05, 0.52));
  [-1.72, 1.72].forEach(x => sofa.add(box(0.4, 0.85, 1.25, sofaMat, x, 0.72, 0)));
  [-0.9, 0.9].forEach(x => sofa.add(box(1.6, 0.22, 1.05, std(0x4a7d9e, 0.96), x, 0.86, -0.04)));
  sofa.add(box(0.62, 0.62, 0.18, std(0xf2c94c, 0.95), -1.15, 1.05, 0.3));
  sofa.add(box(0.62, 0.62, 0.18, std(0xef7aa8, 0.95), 1.15, 1.05, 0.3));
  sofa.position.set(0, 0, 2.6); sofa.rotation.y = Math.PI;
  g.add(sofa); colliders.push({ x: 0, z: 2.6, r: 1.15 });
  // TV on stand
  const tv = new THREE.Group();
  tv.add(box(3.2, 0.55, 0.6, MAT.woodDark, 0, 0.28, 0));
  tv.add(box(2.9, 1.65, 0.09, MAT.black, 0, 1.5, 0));
  const screenM = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 1.48),
    new THREE.MeshBasicMaterial({ map: signTex('FRIENDS vs MONSTERS', '#123a5c', '#bfe8ff', 1024, 560) }));
  screenM.position.set(0, 1.5, 0.055);
  tv.add(screenM);
  tv.position.set(0, 0, -4.9);
  g.add(tv); colliders.push({ x: 0, z: -4.9, r: 1.8 });
  // coffee table + books + mug
  const table = new THREE.Group();
  table.add(box(1.9, 0.09, 0.95, MAT.wood, 0, 0.46, 0));
  [[-0.85, -0.38], [0.85, -0.38], [-0.85, 0.38], [0.85, 0.38]].forEach(([x, z]) =>
    table.add(box(0.09, 0.46, 0.09, MAT.woodDark, x, 0.23, z)));
  table.add(box(0.5, 0.07, 0.36, std(0xe05252, 0.8), -0.4, 0.55, 0));
  table.add(box(0.44, 0.06, 0.32, std(0x4a90d9, 0.8), -0.38, 0.62, 0));
  table.add(cyl(0.07, 0.06, 0.13, std(0xffffff, 0.5), 0.5, 0.57, 0.15, 14));
  table.position.set(0, 0, 0.6);
  g.add(table); colliders.push({ x: 0, z: 0.6, r: 1.1 });
  // bookshelf, plant, floor lamp, window with daylight
  const shelf = new THREE.Group();
  shelf.add(box(0.5, 2.5, 2.6, MAT.woodDark, 0, 1.25, 0));
  const bookCols = [0xe05252, 0xf2c94c, 0x4a90d9, 0x57b368, 0x8e6cc8, 0xf2994a];
  [0.55, 1.15, 1.75, 2.3].forEach(y => {
    for (let i = 0; i < 9; i++) {
      shelf.add(box(0.34, rand(0.34, 0.46), 0.13, std(bookCols[(i + (y * 7 | 0)) % 6], 0.85),
        0.1, y, -1.05 + i * 0.26));
    }
  });
  shelf.position.set(-7.05, 0, -1);
  g.add(shelf); colliders.push({ x: -7.05, z: -1, r: 1.5 });
  const win = new THREE.Group();
  win.add(box(0.1, 2, 3.4, MAT.white, 0, 0, 0, false));
  win.add(box(0.06, 1.8, 3.15, new THREE.MeshBasicMaterial({ color: 0xcfe9f7 }), 0.03, 0, 0, false));
  win.add(box(0.08, 1.8, 0.09, MAT.white, 0.05, 0, 0, false));
  win.add(box(0.08, 0.09, 3.15, MAT.white, 0.05, 0, 0, false));
  win.position.set(7.36, 2, -0.6);
  g.add(win);
  const lamp = new THREE.Group();
  lamp.add(cyl(0.2, 0.26, 0.05, MAT.black, 0, 0.03, 0, 16));
  lamp.add(cyl(0.03, 0.03, 1.6, MAT.black, 0, 0.85, 0, 8));
  lamp.add(cyl(0.24, 0.36, 0.44, std(0xf5e3b8, 0.9, 0, { emissive: 0x8a6a30, emissiveIntensity: 0.55 }) , 0, 1.78, 0, 18));
  lamp.position.set(3.4, 0, 2.9);
  g.add(lamp);
  return { group: g, colliders, bounds: { x0: -6.9, x1: 6.9, z0: -4.9, z1: 4.9 },
           spawn: V3(-3.8, 0, 2.1), heading: Math.PI };
}

/* ----- BANK: four first-person rooms (Schoolboy Runaway style) ----- */
function makeProp(kind) {
  const src = ASSETS.props;
  const g = new THREE.Group();
  if (!src) { g.add(box(0.8, 1.2, 0.6, MAT.wood, 0, 0.6, 0)); return g; }
  const clone = src.clone(true);
  const keepPrefix = { plant: 'plant_', cabinet: 'cabinet_', toolbox: 'toolbox_', closet: 'closet_' }[kind];
  const centerX = { plant: -3, cabinet: 0, toolbox: 3, closet: 6 }[kind];
  const toRemove = [];
  clone.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true;
      if (!o.name.startsWith(keepPrefix)) toRemove.push(o);
    }
  });
  toRemove.forEach(o => o.parent && o.parent.remove(o));
  clone.position.x = -centerX;
  g.add(clone);
  return g;
}
const BANK_ROOMS = [
  { id: 'main', label: 'Vault Room', sign: 'VAULT' },
  { id: 'office', label: 'Office', sign: 'OFFICE' },
  { id: 'storage', label: 'Storage', sign: 'STORAGE' },
  { id: 'hall', label: 'Hallway', sign: 'HALLWAY' }
];
function buildBank() {
  const g = new THREE.Group();
  const colliders = [];
  const roomGroups = {};
  BANK_ROOMS.forEach((room, idx) => {
    const ox = idx * 34;
    const rg = new THREE.Group();
    rg.position.x = ox;
    const isHall = room.id === 'hall';
    const W = isHall ? 18 : 15, D = isHall ? 8 : 12, H = 4.6;
    rg.add(roomShell(W, D, H, std(0xe9e2d2, 0.92), MAT.marble, MAT.cream));
    // coffered ceiling beams
    for (let i = -2; i <= 2; i++) rg.add(box(0.32, 0.3, D, MAT.woodDark, i * (W / 5.4), H - 0.16, 0, false));
    for (let i = -1; i <= 1; i++) rg.add(box(W, 0.3, 0.32, MAT.woodDark, 0, H - 0.16, i * (D / 3.4), false));
    // marble columns with gilded capitals (classical bank hall)
    const colXs = isHall ? [-6.5, -2.2, 2.2, 6.5] : [-5.4, 5.4];
    colXs.forEach(cx => [-D / 2 + 1.7, D / 2 - 1.7].forEach(cz => {
      const col = new THREE.Group();
      col.add(box(0.95, 0.35, 0.95, MAT.marble, 0, 0.17, 0));
      col.add(cyl(0.36, 0.42, H - 0.95, MAT.marble, 0, (H - 0.95) / 2 + 0.35, 0, 22));
      col.add(cyl(0.52, 0.38, 0.34, MAT.brass, 0, H - 0.42, 0, 22));
      col.add(box(0.98, 0.22, 0.98, MAT.marble, 0, H - 0.14, 0));
      col.position.set(cx, 0, cz);
      rg.add(col);
      colliders.push({ x: ox + cx, z: cz, r: 0.72 });
    }));
    // chandelier
    const ch = new THREE.Group();
    ch.add(cyl(0.03, 0.03, 0.9, MAT.brass, 0, H - 0.45, 0, 8));
    ch.add(new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 10, 36), MAT.brass));
    ch.children[1].rotation.x = Math.PI / 2; ch.children[1].position.y = H - 0.95;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      const bulb = sph(0.09, new THREE.MeshBasicMaterial({ color: 0xffe9b0 }),
        Math.cos(a) * 0.85, H - 0.82, Math.sin(a) * 0.85);
      bulb.castShadow = false;
      ch.add(bulb);
    }
    rg.add(ch);
    // wall sign + wainscot panels
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.05),
      new THREE.MeshBasicMaterial({ map: signTex(room.sign, '#1c2f42', '#f2c94c', 900, 205) }));
    sign.position.set(0, 3.7, -D / 2 + 0.16);
    rg.add(sign);
    for (let i = -2; i <= 2; i++) {
      if (i === 0) continue;
      rg.add(box(2.1, 1.5, 0.07, MAT.wood, i * 2.9, 0.95, -D / 2 + 0.17, false));
      rg.add(box(2.1, 1.5, 0.07, MAT.wood, i * 2.9, 0.95, D / 2 - 0.17, false));
    }
    // door frames on side walls (visual exits)
    [-W / 2 + 0.14, W / 2 - 0.14].forEach(dx => {
      const door = box(0.1, 2.5, 1.25, MAT.woodDark, dx, 1.25, 0, false);
      rg.add(door);
      rg.add(box(0.12, 2.66, 1.45, MAT.brass, dx, 1.33, 0, false));
      const inner = box(0.13, 2.5, 1.25, MAT.wood, dx, 1.25, 0, false);
      rg.add(inner);
    });
    g.add(rg);
    roomGroups[room.id] = { group: rg, ox, W, D };
  });

  /* Vault room dressing */
  const main = roomGroups.main;
  const carpet = groundPlane(4.6, 10.5, MAT.carpet);
  carpet.position.set(main.ox, 0.02, 0.4);
  g.add(carpet);
  const vault = cloneAsset('vault');
  vault.position.set(main.ox, 0, -5.35);
  g.add(vault);
  colliders.push({ x: main.ox, z: -5.2, r: 1.9 });
  const closetMain = makeProp('closet');
  closetMain.position.set(main.ox - 6.2, 0, -4.9);
  g.add(closetMain);
  colliders.push({ x: main.ox - 6.2, z: -4.9, r: 1.05 });
  [-3.4, 3.4].forEach(dx => { // gold coin piles
    const pile = cyl(0.12, 0.85, 0.55, MAT.gold, main.ox + dx, 0.27, -4.6, 22);
    g.add(pile);
    for (let i = 0; i < 7; i++) {
      g.add(cyl(0.14, 0.14, 0.035, MAT.gold, main.ox + dx + rand(-0.7, 0.7), 0.05 + i * 0.012, -4.6 + rand(-0.7, 0.7), 14));
    }
  });
  // teller counters
  [-4.2, 4.2].forEach(dx => {
    const counter = new THREE.Group();
    counter.add(box(3.4, 1.12, 0.95, MAT.marble, 0, 0.56, 0));
    counter.add(box(3.4, 0.85, 0.06, MAT.glass, 0, 1.6, -0.4, false));
    counter.add(box(3.5, 0.09, 1.05, MAT.brass, 0, 1.16, 0));
    counter.position.set(main.ox + dx, 0, 3.6);
    g.add(counter);
    colliders.push({ x: main.ox + dx, z: 3.6, r: 1.85 });
  });

  /* Office: desk, chair, plant with the key, closet */
  const off = roomGroups.office;
  const desk = new THREE.Group();
  desk.add(box(2.6, 0.1, 1.25, MAT.wood, 0, 0.78, 0));
  [-1.15, 1.15].forEach(dx => desk.add(box(0.55, 0.74, 1.1, MAT.woodDark, dx, 0.37, 0)));
  desk.add(box(0.85, 0.55, 0.06, MAT.black, -0.3, 1.22, -0.3));
  const deskScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.48),
    new THREE.MeshBasicMaterial({ map: signTex('BANK', '#123a5c', '#bfe8ff', 512, 320) }));
  deskScreen.position.set(-0.3, 1.22, -0.26);
  desk.add(deskScreen);
  desk.add(box(0.9, 0.05, 0.34, MAT.black, -0.3, 0.86, 0.18));
  desk.add(box(0.5, 0.09, 0.36, std(0xe05252, 0.8), 0.75, 0.88, 0.1));
  desk.position.set(off.ox + 1.5, 0, -3.6);
  g.add(desk); colliders.push({ x: off.ox + 1.5, z: -3.6, r: 1.6 });
  const chair = new THREE.Group();
  chair.add(box(0.62, 0.1, 0.58, MAT.black, 0, 0.52, 0));
  chair.add(box(0.6, 0.75, 0.1, MAT.black, 0, 1.0, 0.3));
  chair.add(cyl(0.05, 0.05, 0.5, MAT.steel, 0, 0.26, 0, 10));
  chair.position.set(off.ox + 1.2, 0, -2.2); chair.rotation.y = 2.7;
  g.add(chair);
  const plant = makeProp('plant');
  plant.position.set(off.ox - 4.6, 0, -4.4);
  plant.scale.setScalar(1.35);
  g.add(plant); colliders.push({ x: off.ox - 4.6, z: -4.4, r: 0.75 });
  const closetOff = makeProp('closet');
  closetOff.position.set(off.ox - 6.2, 0, 4.9); closetOff.rotation.y = Math.PI;
  g.add(closetOff); colliders.push({ x: off.ox - 6.2, z: 4.9, r: 1.05 });
  const shelfOff = new THREE.Group();
  shelfOff.add(box(3.2, 2.4, 0.45, MAT.woodDark, 0, 1.2, 0));
  for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) {
    shelfOff.add(box(0.3, 0.4, 0.3, std([0xe05252, 0xf2c94c, 0x4a90d9, 0x57b368][(i + r) % 4], 0.85),
      -1.35 + i * 0.39, 0.42 + r * 0.56, 0.26));
  }
  shelfOff.position.set(off.ox + 5.6, 0, -5.55);
  g.add(shelfOff); colliders.push({ x: off.ox + 5.6, z: -5.55, r: 1.7 });

  /* Storage: cabinet with the box, crates, closet */
  const sto = roomGroups.storage;
  const cabinet = makeProp('cabinet');
  cabinet.position.set(sto.ox - 3.2, 0, -5.35);
  g.add(cabinet); colliders.push({ x: sto.ox - 3.2, z: -5.35, r: 0.95 });
  const closetSto = makeProp('closet');
  closetSto.position.set(sto.ox + 6.2, 0, -4.9);
  g.add(closetSto); colliders.push({ x: sto.ox + 6.2, z: -4.9, r: 1.05 });
  const crateSpots = [[2.5, -4.8, 0], [3.9, -4.8, 0], [3.2, -4.8, 1.25], [5.6, 2.5, 0], [-5.8, 3.4, 0], [-4.4, 3.6, 0], [-5.1, 3.5, 1.25], [0.5, 4.6, 0]];
  crateSpots.forEach(([dx, dz, dy], i) => {
    const crate = box(1.25, 1.25, 1.25, i % 2 ? MAT.wood : MAT.woodDark, sto.ox + dx, 0.63 + dy, dz);
    crate.rotation.y = rand(-0.14, 0.14);
    g.add(crate);
    if (dy === 0) colliders.push({ x: sto.ox + dx, z: dz, r: 0.95 });
  });
  for (let i = 0; i < 5; i++) { // money sacks
    const sack = sph(0.42, std(0x8a7a52, 0.98, 0, { bumpMap: TEX.wrinkle, bumpScale: 0.7 }),
      sto.ox + rand(-1.5, 1.5), 0.34, rand(1.5, 3.6), 1, 0.85, 1);
    g.add(sack);
  }

  /* Hallway: toolbox, benches, paintings, closet */
  const hall = roomGroups.hall;
  const runner = groundPlane(16.5, 2.6, MAT.carpet);
  runner.position.set(hall.ox, 0.02, 0);
  g.add(runner);
  const toolbox = makeProp('toolbox');
  toolbox.position.set(hall.ox + 6.8, 0.62, -3.1);
  toolbox.scale.setScalar(1.5);
  g.add(toolbox);
  const bench = new THREE.Group();
  bench.add(box(2.4, 0.14, 0.7, MAT.wood, 0, 0.55, 0));
  [-1, 1].forEach(dx => bench.add(box(0.14, 0.55, 0.6, MAT.black, dx, 0.27, 0)));
  bench.position.set(hall.ox + 6.8, 0, -3.1);
  g.add(bench); colliders.push({ x: hall.ox + 6.8, z: -3.1, r: 1.35 });
  const closetHall = makeProp('closet');
  closetHall.position.set(hall.ox - 7.6, 0, -3.1);
  g.add(closetHall); colliders.push({ x: hall.ox - 7.6, z: -3.1, r: 1.05 });
  [-4.5, 0, 4.5].forEach((dx, i) => {
    const frame = box(1.7, 1.25, 0.09, MAT.brass, hall.ox + dx, 2.5, -3.86, false);
    g.add(frame);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05),
      new THREE.MeshBasicMaterial({ map: signTex(['EST. 1924', 'TRUST', 'SECURITY'][i], ['#274b63', '#4a2c5c', '#5c3a1c'][i], '#f2e8cf', 640, 448) }));
    art.position.set(hall.ox + dx, 2.5, -3.8);
    g.add(art);
  });
  [-3, 3].forEach(dx => {
    const bench2 = bench.clone();
    bench2.position.set(hall.ox + dx, 0, 3.1);
    g.add(bench2);
    colliders.push({ x: hall.ox + dx, z: 3.1, r: 1.35 });
  });

  return { group: g, colliders, roomGroups,
           bounds: { x0: -6.9, x1: 6.9, z0: -5.2, z1: 5.2 },
           spawn: V3(0, 0, 4.6), heading: Math.PI };
}


/* ================================================================
   CHAPTER 2: The Island of the Giant Monster King
   Golden key from the bank vault unlocks it. Boat dock, jungle
   island, ancient temple with three brain puzzles, boss arena.
   ================================================================ */
TEX.sand = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#e3cf9f'; ctx.fillRect(0, 0, s, s);
  speckle(ctx, s, 5200, ['#d4ba82', '#efdfae', '#c8a96e', '#f7ecc4'], 0.7, 2.6);
  speckle(ctx, s, 300, ['#b89a62', '#ffffff'], 1.5, 4, 0.5);
  ctx.strokeStyle = 'rgba(160,130,80,.35)';
  for (let i = 0; i < 60; i++) {
    ctx.lineWidth = rand(1, 2.4); ctx.beginPath();
    const y = rand(0, s); ctx.moveTo(0, y);
    ctx.bezierCurveTo(s * 0.3, y + rand(-9, 9), s * 0.7, y + rand(-9, 9), s, y);
    ctx.stroke();
  }
}, 26);
TEX.templeStone = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#9a8f7a'; ctx.fillRect(0, 0, s, s);
  const rows = 5, cols = 3;
  for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
    const x = c * s / cols + (r % 2) * s / cols / 2, y = r * s / rows;
    ctx.fillStyle = ['#a3987f', '#8f8471', '#aca086', '#978b74'][(Math.random() * 4) | 0];
    ctx.fillRect(x + 3, y + 3, s / cols - 6, s / rows - 6);
    speckle(ctx, s, 40, ['#7d7260', '#bab096', '#6d6350'], 0.8, 3, 0.65);
  }
  for (let i = 0; i < 130; i++) { // moss in the cracks
    ctx.globalAlpha = rand(0.15, 0.5);
    ctx.fillStyle = ['#4a6b35', '#5d7f42', '#3c5a2c'][(Math.random() * 3) | 0];
    ctx.beginPath(); ctx.ellipse(rand(0, s), rand(0, s), rand(4, 22), rand(2, 9), rand(0, 3), 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(70,62,48,.7)'; ctx.lineWidth = 4;
  for (let i = 0; i <= rows; i++) { ctx.beginPath(); ctx.moveTo(0, i * s / rows); ctx.lineTo(s, i * s / rows); ctx.stroke(); }
}, 5);
MAT.sand = std(0xf0e2bc, 0.98, 0, { map: TEX.sand, bumpMap: TEX.noiseBump, bumpScale: 0.4 });
MAT.temple = std(0xd8cdb4, 0.94, 0, { map: TEX.templeStone, bumpMap: TEX.templeStone, bumpScale: 0.9 });
MAT.templeDark = std(0x8a7f68, 0.96, 0, { map: TEX.templeStone, bumpMap: TEX.templeStone, bumpScale: 0.9 });

function symbolTex(kind, bg = '#3d3428', fg = '#f2c94c') {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 256);
  speckle(ctx, 256, 500, ['#4c4234', '#322a20', '#5a4e3c'], 1, 3.4, 0.7);
  ctx.strokeStyle = fg; ctx.fillStyle = fg; ctx.lineWidth = 13; ctx.lineCap = 'round';
  const cx = 128, cy = 128;
  if (kind === 'sun') {
    ctx.beginPath(); ctx.arc(cx, cy, 42, 0, 7); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58);
      ctx.lineTo(cx + Math.cos(a) * 92, cy + Math.sin(a) * 92);
      ctx.stroke();
    }
  } else if (kind === 'wave') {
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      for (let x = 28; x <= 228; x += 6) {
        const y = 78 + r * 50 + Math.sin((x - 28) / 200 * Math.PI * 2.4) * 17;
        x === 28 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (kind === 'leaf') {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.6);
    ctx.beginPath(); ctx.ellipse(0, 0, 46, 88, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = bg; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(0, -84); ctx.lineTo(0, 96); ctx.stroke();
    ctx.restore();
  } else if (kind === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 40 : 92;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function clueTex(lines, symbols = []) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#453b2c'; ctx.fillRect(0, 0, 1024, 512);
  speckle(ctx, 512, 900, ['#554832', '#382f22', '#65553e'], 1, 4, 0.7);
  ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 12; ctx.strokeRect(20, 20, 984, 472);
  ctx.fillStyle = '#f5e9c8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((line, i) => {
    let size = 74;
    ctx.font = `900 ${size}px "Avenir Next", system-ui, sans-serif`;
    while (ctx.measureText(line).width > 920 && size > 30) {
      size -= 5; ctx.font = `900 ${size}px "Avenir Next", system-ui, sans-serif`;
    }
    ctx.fillText(line, 512, 105 + i * 92);
  });
  symbols.forEach((kind, i) => {
    const img = symbolTex(kind, '#453b2c', '#f2c94c').image;
    const x = 512 + (i - (symbols.length - 1) / 2) * 210 - 80;
    ctx.drawImage(img, x, 300, 160, 160);
    if (i < symbols.length - 1) {
      ctx.fillStyle = '#f2c94c'; ctx.font = '900 84px system-ui, sans-serif';
      ctx.fillText('>', x + 185, 384);
    }
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function goldenKey(scale = 1) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.1, 14, 36), MAT.gold);
  ring.castShadow = true; g.add(ring);
  const shaft = cyl(0.085, 0.085, 1.15, MAT.gold, 0.85, 0, 0, 14);
  shaft.rotation.z = Math.PI / 2; g.add(shaft);
  g.add(box(0.14, 0.42, 0.14, MAT.gold, 1.18, -0.24, 0));
  g.add(box(0.14, 0.3, 0.14, MAT.gold, 1.42, -0.18, 0));
  const gem = sph(0.13, std(0xe05252, 0.15, 0.1, { emissive: 0x7a1010, emissiveIntensity: 0.7 }), 0, 0, 0.1);
  g.add(gem);
  g.scale.setScalar(scale);
  return g;
}
function crownMesh() {
  const g = new THREE.Group();
  const band = cyl(0.52, 0.58, 0.34, MAT.gold, 0, 0, 0, 24);
  g.add(band);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.52, 8), MAT.gold);
    spike.position.set(Math.cos(a) * 0.5, 0.4, Math.sin(a) * 0.5);
    spike.castShadow = true; g.add(spike);
    const gem = sph(0.075, std([0xe05252, 0x4a90d9, 0x57b368, 0xef7aa8][i % 4], 0.15, 0.1,
      { emissive: [0xe05252, 0x4a90d9, 0x57b368, 0xef7aa8][i % 4], emissiveIntensity: 0.45 }),
      Math.cos(a) * 0.56, 0.02, Math.sin(a) * 0.56);
    g.add(gem);
  }
  return g;
}
function palmTree(h = 6.5, lean = 0.16) {
  const g = new THREE.Group();
  const segs = 6;
  let x = 0, y = 0;
  for (let i = 0; i < segs; i++) {
    const segH = h / segs;
    const seg = cyl(0.17 - i * 0.014, 0.21 - i * 0.014, segH + 0.12, MAT.bark, x, y + segH / 2, 0, 10);
    seg.rotation.z = -lean * (0.5 + i / segs);
    g.add(seg);
    x += Math.sin(lean * (0.5 + i / segs)) * segH;
    y += Math.cos(lean * (0.5 + i / segs)) * segH;
  }
  const top = new THREE.Group(); top.position.set(x, y, 0);
  const frondMat = std(0x9db894, 0.95, 0, { map: TEX.leafTex, side: THREE.DoubleSide, bumpMap: TEX.leafTex, bumpScale: 0.6 });
  for (let i = 0; i < 9; i++) {
    const frond = new THREE.Group();
    const geo = new THREE.PlaneGeometry(0.85, 3.1, 1, 6);
    const p = geo.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const yy = p.getY(j);
      p.setZ(j, -Math.pow((yy + 1.55) / 3.1, 2) * 1.15);
      p.setX(j, p.getX(j) * (1 - Math.abs(yy) / 2.6));
    }
    geo.computeVertexNormals();
    const leaf = new THREE.Mesh(geo, frondMat);
    leaf.position.y = 1.45; leaf.castShadow = true;
    frond.add(leaf);
    frond.rotation.y = i / 9 * Math.PI * 2 + rand(-0.15, 0.15);
    frond.rotation.x = rand(0.75, 1.15);
    top.add(frond);
  }
  for (let i = 0; i < 4; i++) {
    top.add(sph(0.17, std(0x6b4a2a, 0.9), rand(-0.3, 0.3), -0.22, rand(-0.3, 0.3)));
  }
  g.add(top);
  return g;
}
function torch(x, y, z) {
  const g = new THREE.Group();
  g.add(cyl(0.05, 0.07, 0.85, MAT.woodDark, 0, 0, 0, 8));
  g.add(cyl(0.16, 0.1, 0.2, MAT.black, 0, 0.5, 0, 12));
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.55, 12),
    new THREE.MeshBasicMaterial({ color: 0xffa63d, transparent: true, opacity: 0.92 }));
  flame.position.y = 0.85; flame.name = 'flame';
  g.add(flame);
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.36, 10),
    new THREE.MeshBasicMaterial({ color: 0xffe9a8 }));
  core.position.y = 0.8; core.name = 'flame';
  g.add(core);
  g.position.set(x, y, z);
  return g;
}



function sailBoat() {
  const boat = new THREE.Group();
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.4, 0); hullShape.lineTo(3.4, 0); hullShape.lineTo(2.4, 1.25);
  hullShape.lineTo(-2.4, 1.25); hullShape.closePath();
  const hull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hullShape, { depth: 2.1, bevelEnabled: true, bevelSize: 0.32, bevelThickness: 0.32 }),
    std(0x7a4a2e, 0.82, 0, { map: TEX.wood, bumpMap: TEX.wood, bumpScale: 0.6 }));
  hull.rotation.y = Math.PI / 2; hull.position.set(1.05, 0.15, 0);
  hull.castShadow = true; hull.receiveShadow = true;
  boat.add(hull);
  boat.add(box(2.0, 0.14, 5.6, MAT.wood, 0, 1.42, 0));
  boat.add(cyl(0.09, 0.12, 5.6, MAT.woodDark, 0, 4.1, 0.3, 10));
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0); sailShape.lineTo(0, 4.4); sailShape.lineTo(2.9, 0.35); sailShape.closePath();
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape),
    std(0xf5eedd, 0.92, 0, { side: THREE.DoubleSide, bumpMap: TEX.fabric, bumpScale: 0.4 }));
  sail.position.set(0.1, 1.9, 0.3); sail.rotation.y = Math.PI / 2; sail.castShadow = true;
  boat.add(sail);
  boat.add(box(0.05, 0.42, 0.95, std(0xe05252, 0.85), 0, 6.75, -0.15));
  return boat;
}
function dockSign(text) {
  const g = new THREE.Group();
  g.add(box(0.14, 1.9, 0.14, MAT.woodDark, -1.15, 0.95, 0));
  g.add(box(0.14, 1.9, 0.14, MAT.woodDark, 1.15, 0.95, 0));
  g.add(box(2.9, 0.95, 0.12, MAT.woodDark, 0, 1.75, 0));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 0.82),
    new THREE.MeshBasicMaterial({ map: signTex(text, '#2c4a63', '#f2c94c', 1100, 330) }));
  face.position.set(0, 1.75, 0.07);
  g.add(face);
  return g;
}

/* ----- CHAPTER 2 ISLAND ----- */
function buildIsland() {
  const g = new THREE.Group();
  const colliders = [];
  // sea + sand island + jungle grass heart
  const sea = groundPlane(340, 340, MAT.water);
  sea.position.y = -0.32; g.add(sea);
  const sand = new THREE.Mesh(new THREE.CircleGeometry(37, 56), MAT.sand);
  sand.rotation.x = -Math.PI / 2; sand.position.set(0, 0.0, 2); sand.receiveShadow = true;
  g.add(sand);
  const grassHeart = new THREE.Mesh(new THREE.CircleGeometry(27, 48), MAT.grass);
  grassHeart.rotation.x = -Math.PI / 2; grassHeart.position.set(0, 0.035, -2);
  grassHeart.receiveShadow = true; g.add(grassHeart);
  const path = groundPlane(3.4, 62, MAT.dirt);
  path.position.set(0, 0.06, 3); g.add(path);
  // dock + boat behind spawn
  const dock = new THREE.Group();
  for (let i = 0; i < 9; i++) dock.add(box(3.2, 0.16, 0.95, MAT.wood, 0, 0.34, i * 1.02));
  [-1.4, 1.4].forEach(x => [0.5, 4.5, 8.5].forEach(z =>
    dock.add(cyl(0.13, 0.13, 1.3, MAT.woodDark, x, -0.1, z, 10))));
  dock.position.set(0, 0, 36.5);
  g.add(dock);
  const boat = sailBoat();
  boat.position.set(4.6, -0.28, 41);
  boat.rotation.y = 0.5;
  g.add(boat);
  const homeSign = dockSign('SAIL HOME');
  homeSign.position.set(-3.6, 0, 34.6);
  homeSign.rotation.y = Math.PI;
  g.add(homeSign);
  // palms + jungle trees + bushes
  const palmSpots = [[-8, 30], [9, 27], [-13, 18], [14, 14], [-10, 4], [11, -2], [-15, -8],
    [16, -14], [-8, -18], [8.5, -20], [-19, 24], [20, 22], [-21, -2], [22, -6], [6, 33], [-6.5, 12]];
  palmSpots.forEach(([x, z], i) => {
    const p = palmTree(rand(5.4, 7.6), rand(0.08, 0.3));
    p.position.set(x, 0, z); p.rotation.y = i * 2.39;
    g.add(p); colliders.push({ x, z, r: 0.55 });
  });
  [[-17, 10], [18, 4], [-14, -16], [13, -22], [-22, 14], [23, 12]].forEach(([x, z], i) => {
    const t = cloneAsset('tree');
    t.position.set(x, 0, z); t.rotation.y = i * 1.9; t.scale.setScalar(rand(1.05, 1.45));
    g.add(t); colliders.push({ x, z, r: 0.6 });
  });
  for (let i = 0; i < 26; i++) {
    const x = rand(-24, 24), z = rand(-24, 32);
    if (Math.abs(x) < 3.4) continue;
    const bush = sph(rand(0.55, 1.05), i % 2 ? MAT.leaf : MAT.leafLight, x, 0.42, z, 1.15, 0.72, 1.15);
    g.add(bush);
  }
  scatterGrass(g, 2200, { x0: -26, x1: 26, z0: -26, z1: 34 });
  scatterFlowers(g, 200, { x0: -24, x1: 24, z0: -24, z1: 32 });
  // waterfall cliff + pool (east side)
  const cliff = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const rock = sph(rand(1.8, 3.2), MAT.stone, rand(-2.4, 2.4), 1.2 + i * 1.05, rand(-1.4, 1.4), 1.25, 0.85, 1);
    cliff.add(rock);
  }
  const fallTex = TEX.waterBump.clone();
  fallTex.needsUpdate = true; fallTex.repeat.set(2, 5);
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 8.6),
    new THREE.MeshPhysicalMaterial({ color: 0x9fd8f2, transparent: true, opacity: 0.72,
      roughness: 0.08, bumpMap: fallTex, bumpScale: 2.2, side: THREE.DoubleSide, envMapIntensity: 1.4 }));
  fall.position.set(-2.9, 4.1, 0); fall.rotation.y = -Math.PI / 2 + 0.35;
  cliff.add(fall);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(4.6, 36), MAT.water);
  pool.rotation.x = -Math.PI / 2; pool.position.set(-6.4, 0.07, 0); pool.receiveShadow = true;
  cliff.add(pool);
  const foam = new THREE.Mesh(new THREE.RingGeometry(1.1, 2.0, 30),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
  foam.rotation.x = -Math.PI / 2; foam.position.set(-5.6, 0.1, 0);
  cliff.add(foam);
  cliff.position.set(21, 0, -10);
  g.add(cliff);
  colliders.push({ x: 21, z: -10, r: 4.6 }, { x: 14.6, z: -10, r: 4.4 });
  // ancient temple facade (north end)
  const temple = new THREE.Group();
  const tiers = [[24, 2.2, 13], [19, 2.2, 10.5], [14.5, 2.2, 8], [10.5, 2.4, 6]];
  tiers.forEach(([w, h, d], i) => {
    temple.add(box(w, h, d, i % 2 ? MAT.templeDark : MAT.temple, 0, h / 2 + i * 2.15, -i * 1.15));
  });
  temple.add(box(6.4, 3.4, 4.6, MAT.temple, 0, 10.2, -4.2));
  temple.add(box(7.4, 0.7, 5.4, MAT.templeDark, 0, 12.2, -4.2));
  // doorway (dark opening) + lintel + golden key emblem
  temple.add(box(3.1, 4.6, 0.5, std(0x14100c, 1), 0, 2.3, 6.62, false));
  temple.add(box(4.3, 0.65, 0.8, MAT.templeDark, 0, 4.95, 6.6));
  [-2.05, 2.05].forEach(x => temple.add(box(0.65, 4.9, 0.8, MAT.templeDark, x, 2.45, 6.6)));
  const keyEmblem = goldenKey(0.85);
  keyEmblem.position.set(-0.62, 6.15, 6.85);
  temple.add(keyEmblem);
  // steps to the door
  for (let i = 0; i < 5; i++) {
    temple.add(box(5.6 - i * 0.35, 0.34, 0.95, MAT.temple, 0, 0.17 + i * 0.3, 8.6 - i * 0.62));
  }
  // guardian statues + torches
  [-5.6, 5.6].forEach(x => {
    const st = new THREE.Group();
    st.add(box(1.5, 0.7, 1.5, MAT.templeDark, 0, 0.35, 0));
    st.add(cyl(0.52, 0.72, 1.9, MAT.temple, 0, 1.65, 0, 14));
    st.add(sph(0.58, MAT.temple, 0, 2.95, 0, 1, 0.92, 0.95));
    [-0.42, 0.42].forEach(hx => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.62, 10), MAT.templeDark);
      horn.position.set(hx, 3.55, 0); horn.rotation.z = hx > 0 ? -0.4 : 0.4;
      horn.castShadow = true; st.add(horn);
    });
    [-0.2, 0.2].forEach(ex => {
      const eye = sph(0.085, std(0xf2c94c, 0.2, 0.4, { emissive: 0x9a6a00, emissiveIntensity: 0.8 }), ex, 3.02, 0.52);
      st.add(eye);
    });
    st.position.set(x, 0, 7.4);
    temple.add(st);
    colliders.push({ x, z: -34 + 7.4, r: 1.05 });
  });
  const torches = [];
  [-3.4, 3.4].forEach(x => {
    const t = torch(x, 1.15, 7.6);
    temple.add(t); torches.push(t);
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.5),
    new THREE.MeshBasicMaterial({ map: signTex('TEMPLE OF THE MONSTER KING', '#3d3428', '#f2c94c', 1400, 245) }));
  sign.position.set(0, 7.9, 5.35);
  temple.add(sign);
  // vines on the tiers
  for (let i = 0; i < 22; i++) {
    const vine = box(rand(0.3, 0.7), rand(1.2, 3.2), 0.12, MAT.leaf,
      rand(-10.5, 10.5), rand(1.2, 7.6), 6.35 - Math.abs(rand(-1, 1)) * 1.4, false);
    temple.add(vine);
  }
  temple.position.set(0, 0, -34);
  g.add(temple);
  colliders.push({ x: 0, z: -29.5, r: 3.4 });
  // distant island silhouettes + clouds
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + 0.7;
    const isl = new THREE.Mesh(new THREE.ConeGeometry(rand(20, 34), rand(9, 17), 8),
      std(0x4a7a5c, 0.95, 0, { flatShading: true }));
    isl.position.set(Math.cos(a) * 150, 1, Math.sin(a) * 150);
    g.add(isl);
  }
  const cloudMat = std(0xffffff, 1, 0, { transparent: true, opacity: 0.9 });
  for (let i = 0; i < 12; i++) {
    const cloud = new THREE.Group();
    for (let j = 0; j < 4; j++) cloud.add(sph(rand(2.4, 4.6), cloudMat, j * 2.7 - 4, rand(-0.5, 0.7), rand(-1, 1), 1.4, 0.55, 1));
    cloud.position.set(rand(-110, 110), rand(32, 50), rand(-110, 70));
    cloud.traverse(o => { o.castShadow = false; });
    g.add(cloud);
  }
  return { group: g, colliders, bounds: { x0: -25, x1: 25, z0: -26.4, z1: 36 },
           spawn: V3(0, 0, 33), heading: Math.PI, torches, fallTex, keyEmblem };
}

/* ----- CHAPTER 2 TEMPLE: three brain puzzles ----- */
const PUZZLE1_ORDER = ['sun', 'leaf', 'wave'];
const PUZZLE2_SEQ = [2, 0, 3, 1]; // 4 statues glow, one at a time: count is out of 4
const PUZZLE3_ANSWER = 32;
function buildTemple() {
  const g = new THREE.Group();
  const colliders = [];
  const W = 19, D = 46, H = 6.4;
  g.add(roomShell(W, D, H, MAT.temple, MAT.templeDark, MAT.templeDark));
  const runnerTex = TEX.carpet.clone(); runnerTex.needsUpdate = true; runnerTex.repeat.set(1, 11);
  const runner = groundPlane(4.6, D - 3, std(0xffffff, 0.99, 0, { map: runnerTex, bumpMap: TEX.fabric, bumpScale: 0.7 }));
  runner.position.set(0, 0.03, 0); g.add(runner);
  // pillars + torches + banners
  const torches = [];
  [-7.6, 7.6].forEach(x => {
    for (let z = -19; z <= 19; z += 6.4) {
      const col = new THREE.Group();
      col.add(box(1.25, 0.6, 1.25, MAT.templeDark, 0, 0.3, 0));
      col.add(cyl(0.48, 0.56, H - 1.4, MAT.temple, 0, (H - 1.4) / 2 + 0.6, 0, 16));
      col.add(box(1.25, 0.5, 1.25, MAT.templeDark, 0, H - 0.55, 0));
      col.position.set(x, 0, z);
      g.add(col);
      colliders.push({ x, z, r: 0.85 });
    }
  });
  [-6.2, 6.2].forEach(x => [-14, -2, 10, 19].forEach(z => {
    const t = torch(x, 2.1, z);
    g.add(t); torches.push(t);
  }));
  [-9.28, 9.28].forEach((x, side) => {
    [-11, 3, 15].forEach((z, i) => {
      const bannerM = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 3.6),
        std([0x6a3fa0, 0xa8232a, 0x2e5a7a][i], 0.95, 0, { side: THREE.DoubleSide, bumpMap: TEX.fabric, bumpScale: 0.5 }));
      bannerM.position.set(x, 3.6, z);
      bannerM.rotation.y = side ? -Math.PI / 2 : Math.PI / 2;
      g.add(bannerM);
    });
  });
  /* Puzzle 1: symbol stepping tiles (zone z ~ 13) */
  const clue1 = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.8),
    new THREE.MeshBasicMaterial({ map: clueTex(['Puzzle 1: step on the symbols', 'in this order'], PUZZLE1_ORDER) }));
  clue1.position.set(0, 3.6, 9.9);
  g.add(clue1);
  const tiles = [];
  ['wave', 'sun', 'star', 'leaf'].forEach((kind, i) => {
    const x = -6 + i * 4, z = 13;
    const mat = std(0xffffff, 0.72, 0.05, {
      map: symbolTex(kind), emissive: 0x000000, emissiveIntensity: 1 });
    const tile = box(3.1, 0.22, 3.1, mat, x, 0.11, z);
    g.add(tile);
    const rim = box(3.4, 0.12, 3.4, MAT.brass, x, 0.05, z);
    g.add(rim);
    tiles.push({ kind, x, z, mat, mesh: tile, flash: 0, flashColor: 0x2f8f3e });
  });
  /* Puzzle 2: memory statues (zone z ~ -1) */
  const clue2 = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.8),
    new THREE.MeshBasicMaterial({ map: clueTex(['Puzzle 2: watch the 4 statues glow,', 'then tap them in the same order']) }));
  clue2.position.set(0, 3.6, -5.2);
  g.add(clue2);
  const statueColors = [0xe05252, 0x4a90d9, 0x57b368, 0xf2c94c];
  const statues = [];
  statueColors.forEach((color, i) => {
    const x = -6.3 + i * 4.2, z = -1;
    const st = new THREE.Group();
    st.add(box(1.7, 0.8, 1.7, MAT.templeDark, 0, 0.4, 0));
    st.add(cyl(0.58, 0.82, 2.1, MAT.temple, 0, 1.85, 0, 14));
    st.add(sph(0.64, MAT.temple, 0, 3.25, 0, 1, 0.92, 0.95));
    [-0.46, 0.46].forEach(hx => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 10), MAT.templeDark);
      horn.position.set(hx, 3.9, 0); horn.rotation.z = hx > 0 ? -0.4 : 0.4;
      horn.castShadow = true; st.add(horn);
    });
    const gemMat = std(color, 0.18, 0.1, { emissive: color, emissiveIntensity: 0.12 });
    const gem = sph(0.34, gemMat, 0, 2.15, 0.62);
    st.add(gem);
    [-0.22, 0.22].forEach(ex => st.add(sph(0.09, MAT.black, ex, 3.34, 0.56)));
    st.position.set(x, 0, z);
    g.add(st);
    colliders.push({ x, z, r: 1.15 });
    statues.push({ i, x, z, gemMat, color, glow: 0 });
  });
  /* Puzzle 3: pattern levers (zone z ~ -14) */
  const clue3 = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.2),
    new THREE.MeshBasicMaterial({ map: clueTex(['Puzzle 3: the king loves patterns', '2, 4, 8, 16, ... what is next?', 'Pull the right lever']) }));
  clue3.position.set(0, 3.8, -19.6);
  g.add(clue3);
  const levers = [];
  [24, 32, 20].forEach((value, i) => {
    const x = -5 + i * 5, z = -14.5;
    const base = new THREE.Group();
    base.add(box(1.5, 1.0, 1.1, MAT.templeDark, 0, 0.5, 0));
    base.add(box(1.7, 0.18, 1.3, MAT.brass, 0, 1.05, 0));
    const pivot = new THREE.Group(); pivot.position.set(0, 1.14, 0);
    const arm = cyl(0.07, 0.07, 1.5, MAT.steel, 0, 0.72, 0, 10);
    pivot.add(arm);
    pivot.add(sph(0.24, std([0xe05252, 0xf2c94c, 0x4a90d9][i], 0.3, 0.2), 0, 1.52, 0));
    pivot.rotation.x = -0.55;
    base.add(pivot);
    const tag = priceTag(String(value), 0, 2.35, 0.2, 0, 1.15);
    base.add(tag);
    base.position.set(x, 0, z);
    g.add(base);
    colliders.push({ x, z, r: 1.0 });
    levers.push({ value, x, z, pivot, pull: 0 });
  });
  /* golden barriers between zones + boss door */
  const barriers = [];
  [8.6, -6.4].forEach((z, i) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0xf2c94c, transparent: true,
      opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(W - 1, 4.6), mat);
    wall.position.set(0, 2.3, z);
    g.add(wall);
    const frame = box(W - 0.6, 0.34, 0.34, MAT.brass, 0, 4.75, z);
    g.add(frame);
    const cols = [];
    for (let x = -8; x <= 8; x += 2) cols.push({ x, z, r: 1.05, barrier: i });
    cols.forEach(c => colliders.push(c));
    barriers.push({ wall, mat, cols, open: false });
  });
  // boss door at far end
  const door = new THREE.Group();
  door.add(box(4.6, 5.6, 0.5, MAT.templeDark, 0, 2.8, 0));
  door.add(box(3.4, 4.6, 0.3, std(0x2a2118, 0.9), 0, 2.3, 0.28, false));
  const doorKey = goldenKey(1.05);
  doorKey.position.set(-0.75, 3.6, 0.62);
  door.add(doorKey);
  [-2.7, 2.7].forEach(x => {
    const t = torch(x, 1.3, 0.7);
    door.add(t); torches.push(t);
  });
  const doorSign = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.25),
    new THREE.MeshBasicMaterial({ map: signTex('THE GIANT MONSTER KING', '#3d3428', '#f2c94c', 1300, 240) }));
  doorSign.position.set(0, 6.0, 0.35);
  door.add(doorSign);
  door.position.set(0, 0, -22.55);
  g.add(door);
  return { group: g, colliders, bounds: { x0: -8.6, x1: 8.6, z0: -21.6, z1: 21.6 },
           spawn: V3(0, 0, 19.5), heading: Math.PI,
           tiles, statues, levers, barriers, torches, doorKey, door };
}

/* ----- CHAPTER 2 BOSS ARENA: temple top at sunset ----- */
function buildBoss() {
  const g = new THREE.Group();
  const colliders = [];
  const floor = groundPlane(44, 40, MAT.temple);
  g.add(floor);
  const ring = new THREE.Mesh(new THREE.RingGeometry(6.8, 7.25, 56),
    std(0xf2c94c, 0.4, 0.6, { emissive: 0x6a4a00, emissiveIntensity: 0.5 }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.04, -3); ring.receiveShadow = true;
  g.add(ring);
  const bossCarpetTex = TEX.carpet.clone(); bossCarpetTex.needsUpdate = true; bossCarpetTex.repeat.set(1, 4);
  const carpet = groundPlane(4.6, 17, std(0xffffff, 0.99, 0, { map: bossCarpetTex, bumpMap: TEX.fabric, bumpScale: 0.7 }));
  carpet.position.set(0, 0.03, 4); g.add(carpet);
  // throne platform + throne
  g.add(box(15, 1.1, 7, MAT.templeDark, 0, 0.55, -13.5));
  g.add(box(11, 1.1, 5.4, MAT.temple, 0, 1.6, -14));
  const throne = new THREE.Group();
  throne.add(box(3.4, 0.8, 2.6, MAT.woodDark, 0, 0.4, 0));
  throne.add(box(3.4, 5.4, 0.55, std(0x6a3fa0, 0.85, 0, { bumpMap: TEX.fabric, bumpScale: 0.5 }), 0, 3.2, -1.15));
  throne.add(box(3.9, 0.6, 0.7, MAT.gold, 0, 6.1, -1.15));
  [-1.9, 1.9].forEach(x => {
    throne.add(cyl(0.24, 0.3, 5.6, MAT.gold, x, 2.8, -1.1, 14));
    throne.add(sph(0.4, MAT.gold, x, 5.9, -1.1));
  });
  throne.position.set(0, 2.15, -15.6);
  g.add(throne);
  // treasure piles either side
  [-6.4, 6.4].forEach(x => {
    g.add(cyl(0.2, 1.5, 1.0, MAT.gold, x, 2.6, -13.8, 22));
    for (let i = 0; i < 9; i++) {
      g.add(cyl(0.17, 0.17, 0.04, MAT.gold, x + rand(-1.2, 1.2), 2.2 + i * 0.014, -13.8 + rand(-1, 1), 14));
    }
    const chest = box(1.5, 0.85, 1.0, MAT.woodDark, x * 1.28, 2.55, -12.6);
    chest.rotation.y = rand(-0.4, 0.4);
    g.add(chest);
    g.add(box(1.56, 0.3, 1.06, MAT.brass, x * 1.28, 3.05, -12.6));
  });
  // pillars + torches around the arena
  const torches = [];
  [-11, 11].forEach(x => [-12, -4, 4, 12].forEach(z => {
    const col = new THREE.Group();
    col.add(box(1.5, 0.7, 1.5, MAT.templeDark, 0, 0.35, 0));
    col.add(cyl(0.55, 0.66, 6.4, MAT.temple, 0, 3.9, 0, 16));
    col.add(box(1.5, 0.6, 1.5, MAT.templeDark, 0, 7.4, 0));
    col.position.set(x, 0, z);
    g.add(col);
    const t = torch(x > 0 ? x - 1.1 : x + 1.1, 2.4, z);
    g.add(t); torches.push(t);
  }));
  // jungle + sea backdrop beyond the platform edge
  const sea = groundPlane(360, 360, MAT.water);
  sea.position.y = -7.5; g.add(sea);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    const p = palmTree(rand(6, 9), rand(0.1, 0.3));
    p.position.set(Math.cos(a) * rand(30, 44), -6.4, Math.sin(a) * rand(30, 44) - 4);
    p.rotation.y = a;
    g.add(p);
  }
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2 + 0.5;
    const isl = new THREE.Mesh(new THREE.ConeGeometry(rand(22, 36), rand(10, 18), 8),
      std(0x4a7a5c, 0.95, 0, { flatShading: true }));
    isl.position.set(Math.cos(a) * 155, -4, Math.sin(a) * 155);
    g.add(isl);
  }
  const cloudMat = std(0xffd9c2, 1, 0, { transparent: true, opacity: 0.9 });
  for (let i = 0; i < 10; i++) {
    const cloud = new THREE.Group();
    for (let j = 0; j < 4; j++) cloud.add(sph(rand(2.6, 5), cloudMat, j * 3 - 4.5, rand(-0.5, 0.7), rand(-1, 1), 1.45, 0.5, 1));
    cloud.position.set(rand(-120, 120), rand(26, 44), rand(-130, 40));
    cloud.traverse(o => { o.castShadow = false; });
    g.add(cloud);
  }
  return { group: g, colliders, bounds: { x0: -10, x1: 10, z0: 4, z1: 13 },
           spawn: V3(0, 0, 10.5), heading: Math.PI, torches };
}


/* ----- CHAPTER 2 GATE CHASE: run from the Chapter 1 monsters ----- */
function buildChase() {
  const g = new THREE.Group();
  const colliders = [];
  const grass = groundPlane(46, 104, MAT.grass);
  grass.position.set(0, 0, -2); g.add(grass);
  const path = groundPlane(5.2, 84, MAT.dirt);
  path.position.set(0, 0.05, -2); g.add(path);
  // the open gate behind spawn
  const gate = new THREE.Group();
  [-3.4, 3.4].forEach(x => {
    gate.add(box(1.3, 5.6, 1.3, MAT.templeDark, x, 2.8, 0));
    gate.add(box(1.7, 0.6, 1.7, MAT.temple, x, 5.9, 0));
    const t = torch(x > 0 ? x - 0.95 : x + 0.95, 2.2, 0.8);
    gate.add(t);
  });
  gate.add(box(8.6, 1.0, 1.5, MAT.temple, 0, 6.6, 0));
  const gateSign = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.25),
    new THREE.MeshBasicMaterial({ map: signTex('RUN', '#3d3428', '#f2c94c', 900, 240) }));
  gateSign.position.set(0, 6.6, 0.82); gate.add(gateSign);
  [-1, 1].forEach(side => {
    const doorPanel = new THREE.Group();
    for (let i = 0; i < 4; i++) doorPanel.add(box(0.16, 4.4, 0.16, MAT.brass, side * i * 0.62, 2.2, 0));
    doorPanel.add(box(2.1, 0.22, 0.18, MAT.brass, side * 0.95, 4.25, 0));
    doorPanel.add(box(2.1, 0.22, 0.18, MAT.brass, side * 0.95, 0.45, 0));
    doorPanel.position.set(side * 2.75, 0, 0);
    doorPanel.rotation.y = side * 2.15; // swung wide open
    gate.add(doorPanel);
  });
  gate.position.set(0, 0, 39);
  g.add(gate);
  // jungle walls of palms, trees, bushes, rocks, logs to jump
  const torches = [];
  for (let z = 34; z >= -36; z -= 6) {
    [-1, 1].forEach(side => {
      const x = side * rand(6.5, 13);
      if (Math.random() < 0.62) {
        const p = palmTree(rand(5.4, 7.8), rand(0.08, 0.3));
        p.position.set(x, 0, z + rand(-2, 2)); p.rotation.y = rand(0, 6.3);
        g.add(p); colliders.push({ x, z, r: 0.55 });
      } else {
        const t = cloneAsset('tree');
        t.position.set(x, 0, z + rand(-2, 2)); t.rotation.y = rand(0, 6.3);
        t.scale.setScalar(rand(1.0, 1.4));
        g.add(t); colliders.push({ x, z, r: 0.6 });
      }
      const bush = sph(rand(0.6, 1.15), Math.random() < 0.5 ? MAT.leaf : MAT.leafLight,
        side * rand(4.2, 6), 0.42, z + rand(-3, 3), 1.15, 0.72, 1.15);
      g.add(bush);
    });
  }
  scatterGrass(g, 2400, { x0: -20, x1: 20, z0: -40, z1: 38 });
  scatterFlowers(g, 160, { x0: -16, x1: 16, z0: -38, z1: 36 });
  // logs across the path (jump them) and side rocks
  const logs = [];
  [22, 8, -7, -22].forEach((z, i) => {
    const log = cyl(0.34, 0.34, 4.6, MAT.bark, i % 2 ? 0.7 : -0.7, 0.34, z, 14);
    log.rotation.z = Math.PI / 2; log.rotation.y = i % 2 ? 0.16 : -0.16;
    g.add(log); logs.push(log);
  });
  [[-4.6, 15], [4.8, 1], [-4.8, -14], [4.6, -29]].forEach(([x, z]) => {
    g.add(sph(rand(0.8, 1.2), MAT.stone, x, 0.5, z, 1.15, 0.75, 1));
    colliders.push({ x, z, r: 1.0 });
  });
  // cliff edge + lagoon far below at the end of the run
  const cliffFace = box(46, 7, 2.2, MAT.stone, 0, -3.5, -41.5);
  g.add(cliffFace);
  const lagoonBelow = groundPlane(180, 120,
    new THREE.MeshPhysicalMaterial({ color: 0x27b6c9, roughness: 0.05, transparent: true,
      opacity: 0.92, bumpMap: TEX.waterBump, bumpScale: 1.2, clearcoat: 1, envMapIntensity: 1.5 }));
  lagoonBelow.position.set(0, -6.4, -95); g.add(lagoonBelow);
  const fallTex2 = TEX.waterBump.clone(); fallTex2.needsUpdate = true; fallTex2.repeat.set(2, 5);
  [-9, 9].forEach(x => {
    const fall = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 7),
      new THREE.MeshPhysicalMaterial({ color: 0x9fd8f2, transparent: true, opacity: 0.7,
        roughness: 0.08, bumpMap: fallTex2, bumpScale: 2.2, side: THREE.DoubleSide }));
    fall.position.set(x, -3.2, -42.8); g.add(fall);
  });
  for (let i = 0; i < 8; i++) {
    const p = palmTree(rand(6, 9), rand(0.1, 0.3));
    p.position.set(rand(-30, 30), -6.2, rand(-78, -56));
    p.rotation.y = rand(0, 6.3); g.add(p);
  }
  return { group: g, colliders, bounds: { x0: -7.5, x1: 7.5, z0: -40, z1: 37.5 },
           spawn: V3(0, 0, 34), heading: Math.PI, torches, fallTex: fallTex2 };
}

/* ----- LAGOON WORLD: pearls, lily pads, friendly giant turtle ----- */
const SHELL_SEQ = [2, 0, 4, 1, 3];
const RACE_GATES = [[0, 10], [-8, 4], [-9, -6], [0, -13], [8, -8], [9, 3]];
const RACE_TIME = 75;
const LAGOON_PADS = [
  { x: 0, z: 9.5, r: 1.7, kind: 'pad' },
  { x: -2.6, z: 6.2, r: 1.45, kind: 'pad', pearl: 0 },
  { x: 0.6, z: 2.8, r: 1.6, kind: 'rock' },
  { x: 3.4, z: -0.6, r: 1.45, kind: 'pad', pearl: 1 },
  { x: 0.4, z: -3.8, r: 1.7, kind: 'pad' },
  { x: -3.2, z: -6.8, r: 1.5, kind: 'rock', pearl: 2 },
  { x: -0.4, z: -9.8, r: 1.65, kind: 'pad' },
  { x: 2.8, z: -12.4, r: 1.45, kind: 'pad', pearl: 3 },
  { x: -0.6, z: -15.2, r: 1.8, kind: 'rock', pearl: 4 }
];
function turtleMesh() {
  const g = new THREE.Group();
  const shellMat = std(0x4a7a52, 0.72, 0, { bumpMap: TEX.scaleBump, bumpScale: 1.6 });
  const skinMat = std(0x7fae7a, 0.85, 0, { bumpMap: TEX.noiseBump, bumpScale: 0.5 });
  const shell = sph(2.5, shellMat, 0, 0.75, 0, 1, 0.52, 1.18);
  g.add(shell);
  const rim = cyl(2.55, 2.7, 0.42, std(0x6b8a4a, 0.8), 0, 0.32, 0, 30);
  rim.scale.z = 1.16; g.add(rim);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    g.add(sph(0.52, std(0x5d8a5c, 0.75), Math.cos(a) * 1.45, 1.62, Math.sin(a) * 1.7, 1, 0.4, 1));
  }
  g.add(sph(0.72, std(0x86b87e, 0.75), 0, 1.95, 0, 1, 0.42, 1.15));
  const head = new THREE.Group();
  head.add(sph(0.62, skinMat, 0, 0, 0, 0.92, 0.85, 1.05));
  [-0.26, 0.26].forEach(x => {
    head.add(sph(0.11, MAT.black, x, 0.18, 0.52));
    head.add(sph(0.045, MAT.white, x + 0.04, 0.24, 0.6));
    head.add(sph(0.16, std(0xef9db4, 0.9), x * 1.75, -0.12, 0.42, 1, 0.7, 0.5));
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 20, Math.PI), MAT.black);
  smile.position.set(0, -0.14, 0.56); smile.rotation.z = Math.PI;
  head.add(smile);
  head.position.set(0, 0.85, 3.15);
  g.add(head);
  g.userData.head = head;
  [[-2.5, 1.7, 0.7], [2.5, 1.7, -0.7], [-2.4, -1.9, -0.6], [2.4, -1.9, 0.6]].forEach(([x, z, rz]) => {
    const flip = sph(0.95, skinMat, x, 0.18, z, 1.25, 0.28, 0.72);
    flip.rotation.z = rz * 0.35; flip.rotation.y = x > 0 ? -0.5 : 0.5;
    g.add(flip);
  });
  return g;
}
function buildLagoon() {
  const g = new THREE.Group();
  const colliders = [];
  const sea = groundPlane(320, 320, MAT.water);
  sea.position.y = -0.55; g.add(sea);
  const sand = new THREE.Mesh(new THREE.CircleGeometry(25, 56), MAT.sand);
  sand.rotation.x = -Math.PI / 2; sand.position.set(0, -0.04, -3);
  sand.receiveShadow = true; g.add(sand);
  const lagoonMat = new THREE.MeshPhysicalMaterial({ color: 0x27b6c9, roughness: 0.04,
    transparent: true, opacity: 0.9, bumpMap: TEX.waterBump, bumpScale: 1.1,
    clearcoat: 1, envMapIntensity: 1.6 });
  const water = new THREE.Mesh(new THREE.CircleGeometry(17.5, 56), lagoonMat);
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.06, -3);
  water.receiveShadow = true; g.add(water);
  const shallow = new THREE.Mesh(new THREE.RingGeometry(15.6, 17.5, 56),
    new THREE.MeshBasicMaterial({ color: 0xbdf3f2, transparent: true, opacity: 0.5 }));
  shallow.rotation.x = -Math.PI / 2; shallow.position.set(0, 0.08, -3); g.add(shallow);
  // lily pads + rocks (the hopping path) and glowing pearls
  const padMat = std(0x3e8a4a, 0.82, 0, { map: TEX.leafTex, bumpMap: TEX.leafTex, bumpScale: 0.7 });
  const pearls = [];
  const padMeshes = [];
  LAGOON_PADS.forEach(p => {
    const pg = new THREE.Group();
    pg.position.set(p.x, 0, p.z);
    if (p.kind === 'pad') {
      pg.add(cyl(p.r, p.r * 0.92, 0.16, padMat, 0, 0.14, 0, 26));
      pg.add(box(p.r * 0.9, 0.18, p.r * 0.5, lagoonMat, p.r * 0.62, 0.15, 0, false));
      if (Math.random() < 0.8) {
        pg.add(sph(0.24, std(0xef9db4, 0.7), -p.r * 0.45, 0.34, p.r * 0.3, 1, 0.72, 1));
        pg.add(sph(0.11, std(0xf2c94c, 0.6), -p.r * 0.45, 0.46, p.r * 0.3));
      }
    } else {
      pg.add(sph(p.r, MAT.stone, 0, -0.25, 0, 1.05, 0.62, 1.05));
      pg.add(sph(p.r * 0.55, MAT.stone, p.r * 0.5, 0.12, -p.r * 0.3, 1, 0.6, 1));
    }
    g.add(pg);
    padMeshes.push({ group: pg, baseX: p.x, baseZ: p.z, r: p.r });
    if (p.pearl !== undefined) {
      const pearlMat = std(0xfdf6ff, 0.12, 0.05,
        { emissive: 0xc9a7e8, emissiveIntensity: 1.15, envMapIntensity: 1.6 });
      const pearl = sph(0.34, pearlMat, p.x, 1.25, p.z);
      pearl.castShadow = false;
      const halo = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 30),
        new THREE.MeshBasicMaterial({ color: 0xe8d4ff, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
      halo.rotation.x = -Math.PI / 2; halo.position.set(p.x, 0.24, p.z);
      g.add(pearl, halo);
      pearls.push({ id: p.pearl, x: p.x, z: p.z, mesh: pearl, halo, mat: pearlMat });
    }
  });
  // decorative pads, reeds, sparkles
  for (let i = 0; i < 16; i++) {
    const a = rand(0, 6.3), r = rand(6, 15.5);
    const x = Math.cos(a) * r, z = -3 + Math.sin(a) * r;
    if (LAGOON_PADS.some(p => Math.hypot(x - p.x, z - p.z) < 3)) continue;
    g.add(cyl(rand(0.5, 1.0), rand(0.45, 0.9), 0.12, padMat, x, 0.12, z, 20));
  }
  const sparkles = [];
  for (let i = 0; i < 42; i++) {
    const s = sph(0.07, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }),
      rand(-15, 15), rand(0.25, 1.4), rand(-19, 12));
    s.castShadow = false;
    g.add(s); sparkles.push(s);
  }
  // waterfall cliff behind the turtle island
  const cliff = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    cliff.add(sph(rand(2.0, 3.6), MAT.stone, rand(-3, 3), 1.1 + i * 1.05, rand(-1.4, 1.4), 1.3, 0.85, 1));
  }
  const fallTex = TEX.waterBump.clone(); fallTex.needsUpdate = true; fallTex.repeat.set(2, 5);
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 9),
    new THREE.MeshPhysicalMaterial({ color: 0x9fd8f2, transparent: true, opacity: 0.74,
      roughness: 0.08, bumpMap: fallTex, bumpScale: 2.2, side: THREE.DoubleSide, envMapIntensity: 1.4 }));
  fall.position.set(0, 4.2, 3.4); cliff.add(fall);
  const foam = new THREE.Mesh(new THREE.RingGeometry(1.2, 2.3, 30),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
  foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.12, 4.2); cliff.add(foam);
  cliff.position.set(-13.5, 0, -15);
  cliff.rotation.y = 0.7;
  g.add(cliff);
  colliders.push({ x: -13.5, z: -15, r: 4.6 });
  // palms around the shore
  [[-12, 12], [12.5, 10], [-16, 2], [16.5, -2], [-11, -17], [12, -16], [7, 15.5], [-7.5, 15]]
    .forEach(([x, z], i) => {
      const p = palmTree(rand(5.6, 7.8), rand(0.08, 0.3));
      p.position.set(x, 0, z); p.rotation.y = i * 2.1;
      g.add(p); colliders.push({ x, z, r: 0.55 });
    });
  scatterGrass(g, 500, { x0: -22, x1: 22, z0: 12.5, z1: 19 }); // shore grass only, not in the water
  // turtle island + giant friendly turtle
  const island = new THREE.Mesh(new THREE.CircleGeometry(5.6, 40), MAT.sand);
  island.rotation.x = -Math.PI / 2; island.position.set(0, 0.1, -19.5);
  island.receiveShadow = true; g.add(island);
  const turtle = turtleMesh();
  turtle.position.set(0, 0.12, -20.5);
  turtle.rotation.y = 0;
  g.add(turtle);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.35),
    new THREE.MeshBasicMaterial({ map: signTex('LAGOON WORLD', '#0d4a56', '#bdf3f2', 1200, 215) }));
  sign.position.set(0, 3.4, 17.5); sign.rotation.y = Math.PI;
  g.add(sign);
  [-3.9, 3.9].forEach(x => g.add(cyl(0.12, 0.14, 3.4, MAT.woodDark, x, 1.7, 17.5, 10)));
  // Challenge 2: 5 glowing shells on the turtle island sand
  const shells = [];
  const shellColors = [0xef9db4, 0xf2c94c, 0x7fd4ff, 0xb8e6a0, 0xe8b4f2];
  for (let i = 0; i < 5; i++) {
    const x = -3.4 + i * 1.7, z = -15.9 - Math.abs(i - 2) * 0.35;
    const mat = std(shellColors[i], 0.45, 0,
      { emissive: shellColors[i], emissiveIntensity: 0.12 });
    const shell = sph(0.42, mat, x, 0.42, z, 1, 0.72, 0.9);
    g.add(shell);
    for (let r2 = -2; r2 <= 2; r2++) {
      const ridge = box(0.07, 0.3, 0.62, mat, x + r2 * 0.15, 0.55, z, false);
      ridge.rotation.z = r2 * 0.32; g.add(ridge);
    }
    g.add(cyl(0.52, 0.6, 0.18, MAT.stone, x, 0.12, z, 18));
    shells.push({ id: i, x, z, mesh: shell, mat, glow: 0 });
  }
  const shellSign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.85),
    new THREE.MeshBasicMaterial({ map: signTex('SHELL MEMORY', '#0d4a56', '#ffe9a8', 1000, 185) }));
  shellSign.position.set(0, 2.1, -17.4); g.add(shellSign);
  // Challenge 3: 6 buoy race gates
  const gates = RACE_GATES.map(([gx, gz], i) => {
    const group = new THREE.Group();
    const mat = std(0xf2994a, 0.5, 0, { emissive: 0xf2994a, emissiveIntensity: 0.15 });
    [-1.5, 1.5].forEach(off => {
      group.add(sph(0.42, mat, off, 0.32, 0, 1, 0.9, 1));
      group.add(cyl(0.07, 0.07, 1.1, MAT.white, off, 0.95, 0, 10));
      group.add(sph(0.16, std(0xe05252, 0.5), off, 1.55, 0));
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.09, 10, 36),
      new THREE.MeshBasicMaterial({ color: 0xf2c94c, transparent: true, opacity: 0.9 }));
    ring.position.y = 1.5; ring.visible = false;
    group.add(ring);
    const tag = priceTag(String(i + 1), 0, 2.6, 0, 0, 0.85);
    group.add(tag);
    group.position.set(gx, 0, gz);
    g.add(group);
    return { group, mat, ring, x: gx, z: gz };
  });
  // Monster King cliff throne overlooking the lagoon
  const throne = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    throne.add(sph(rand(1.8, 2.8), MAT.stone, rand(-1.6, 1.6), 0.5 + i * 0.55, rand(-1.2, 1.2), 1.25, 0.8, 1));
  }
  throne.add(box(2.6, 0.5, 2.4, MAT.marble, 0, 2.35, 0));
  throne.add(box(2.2, 3.0, 0.5, std(0x4a2c5c, 0.8), 0, 3.6, -1.15));
  throne.add(box(2.2, 0.45, 2.0, std(0x7c2d4e, 0.9), 0, 2.75, 0));
  [-1.35, 1.35].forEach(x => {
    throne.add(cyl(0.14, 0.18, 3.6, MAT.gold, x, 4.1, -1.15, 12));
    throne.add(sph(0.26, MAT.gold, x, 6.05, -1.15));
  });
  throne.position.set(12.5, 0, -13);
  g.add(throne);
  colliders.push({ x: 12.5, z: -13, r: 3.2 });
  // Friends Trio Museum facade on the east shore
  const museum = new THREE.Group();
  museum.add(box(9, 5.2, 3.4, std(0xe9dfc9, 0.92), 0, 2.6, 0));
  museum.add(box(9.8, 0.5, 4.2, std(0x4a2c5c, 0.85), 0, 5.45, 0));
  const pediment = cyl(0.01, 3.4, 1.5, std(0xe9dfc9, 0.92), 0, 6.4, 0, 3);
  pediment.rotation.y = Math.PI / 2; pediment.scale.z = 0.55; museum.add(pediment);
  [-3.6, -1.8, 1.8, 3.6].forEach(x => museum.add(cyl(0.3, 0.36, 4.6, MAT.marble, x, 2.3, 2.0, 16)));
  museum.add(box(2.6, 3.8, 0.24, MAT.woodDark, 0, 1.9, 1.78));
  const doorGlowMat = std(0xf2c94c, 0.35, 0.4,
    { emissive: 0xf2c94c, emissiveIntensity: 1.2 });
  museum.add(box(3.1, 0.42, 0.34, doorGlowMat, 0, 4.0, 1.84));
  museum.add(box(0.42, 4.1, 0.34, doorGlowMat, -1.55, 2.0, 1.84));
  museum.add(box(0.42, 4.1, 0.34, doorGlowMat, 1.55, 2.0, 1.84));
  museum.add(sph(0.17, MAT.gold, -0.35, 1.9, 1.98));
  museum.add(sph(0.17, MAT.gold, 0.35, 1.9, 1.98));
  const mSign = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.35),
    new THREE.MeshBasicMaterial({ map: signTex('FRIENDS TRIO MUSEUM', '#2c1e3e', '#f2c94c', 1400, 230) }));
  mSign.position.set(0, 4.55, 1.86); museum.add(mSign);
  museum.position.set(15.5, 0, -4);
  museum.rotation.y = -Math.PI / 2;
  g.add(museum);
  colliders.push({ x: 15.5, z: -4, r: 4.4 });
  // Dry boardwalk from the south beach along the east shore to the museum
  // door, so reaching the door never means deep water. (The museum apron
  // used to splash the player back to the last pad: entry was impossible.)
  const walkMat = std(0xa97a4b, 0.9, 0, { map: TEX.wood, bumpMap: TEX.wood, bumpScale: 0.5 });
  const boardwalk = box(3.6, 0.22, 19, walkMat, 11.5, 0.16, 3.5);
  boardwalk.receiveShadow = true; g.add(boardwalk);
  const apron = box(6.4, 0.22, 8.6, walkMat, 11.8, 0.17, -4);
  apron.receiveShadow = true; g.add(apron);
  for (let z = 12; z >= -6; z -= 2.2) {
    g.add(box(3.7, 0.1, 0.32, MAT.woodDark, 11.5, 0.3, z, false));
    [-1.75, 1.75].forEach(off => g.add(cyl(0.11, 0.13, 1.0, MAT.woodDark, 11.5 + off, 0.45, z, 8)));
  }
  const walkSign = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.95),
    new THREE.MeshBasicMaterial({ map: signTex('TO THE MUSEUM', '#2c1e3e', '#f2c94c', 1100, 195),
      side: THREE.DoubleSide }));
  walkSign.position.set(11.5, 2.5, 11.8); g.add(walkSign);
  [-2.5, 2.5].forEach(off => g.add(cyl(0.1, 0.12, 2.5, MAT.woodDark, 11.5 + off, 1.25, 11.8, 8)));
  // Bouncing golden arrow over the museum door
  const doorArrow = new THREE.Group();
  const arrowMat = std(0xf2c94c, 0.35, 0.3,
    { emissive: 0xf2c94c, emissiveIntensity: 1.4 });
  const arrowHead = cyl(0.02, 0.85, 1.5, arrowMat, 0, 0, 0, 4);
  arrowHead.rotation.y = Math.PI / 4;
  doorArrow.add(arrowHead);
  doorArrow.add(box(0.55, 0.9, 0.55, arrowMat, 0, 1.1, 0, false));
  doorArrow.position.set(12.6, 6.4, -4);
  g.add(doorArrow);
  return { group: g, colliders, bounds: { x0: -19, x1: 19, z0: -22.5, z1: 19 },
           spawn: V3(0, 0, 15.5), heading: Math.PI, pearls, turtle, sparkles, fallTex,
           padMeshes, shells, gates, doorGlowMat, doorArrow };
}


/* ---------------- game controller ---------------- */
const STAGE_BUILDERS = { world: buildWorld, shop: buildShop, fight: buildFight,
  home: buildHome, inside: buildInside, bank: buildBank,
  island: buildIsland, temple: buildTemple, boss: buildBoss,
  chase: buildChase, lagoon: buildLagoon, museum: buildMuseum };
const stages = {};
let stage = 'title';
let stageData = null;

const player = { pos: V3(0, 0, 38), velY: 0, heading: Math.PI, speed: 0, grounded: true, radius: 0.42 };
let hero = null, elephant = null, monster = null, police = null;
const petActors = {};
let camYaw = Math.PI, camPitch = 0.3, camDist = 6.4, camSnap = true;
let lookYaw = Math.PI, lookPitch = -0.06;
let hearts = 3, monsterHp = 3, sprayCooldown = 0, attackTimer = 3.2, spikeWarning = 0;
let spikes = [];
let bankRoom = 'main', hiding = false, chasing = false, chaseLeft = 0, policeTimer = 7, caught = false;
let fieldAnnounced = false, transitioning = false, bannerTimer = 0, toastTimer = 0;
let fightWon = false, elapsed = 0, fpsCount = 0, fpsValue = 0, fpsTimer = 0;

const input = { x: 0, y: 0, keys: {}, joyActive: false };
let isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
if (isTouch) document.body.classList.add('is-touch');
const isFP = () => stage === 'fight' || stage === 'bank' || stage === 'boss';

function ensureStage(name) {
  if (!stages[name]) {
    stages[name] = STAGE_BUILDERS[name]();
    stages[name].group.visible = false;
    scene.add(stages[name].group);
  }
  return stages[name];
}
function setMood(name) {
  const moods = {
    title:  { fog: [55, 200], fogColor: 0xcfe4f2, sun: 2.65, hemi: 0.62, indoor: 0, sky: true, exposure: 1.02 },
    world:  { fog: [55, 200], fogColor: 0xcfe4f2, sun: 2.65, hemi: 0.62, indoor: 0, sky: true, exposure: 1.02 },
    shop:   { fog: [30, 90], fogColor: 0xe8dcc4, sun: 1.1, hemi: 0.75, indoor: 34, sky: false, exposure: 1.05 },
    fight:  { fog: [60, 220], fogColor: 0xd8e8f4, sun: 2.85, hemi: 0.66, indoor: 0, sky: true, exposure: 1.0 },
    home:   { fog: [55, 200], fogColor: 0xcfe4f2, sun: 2.65, hemi: 0.62, indoor: 0, sky: true, exposure: 1.02 },
    inside: { fog: [26, 80], fogColor: 0xe8dcc4, sun: 0.9, hemi: 0.8, indoor: 30, sky: false, exposure: 1.06 },
    bank:   { fog: [34, 110], fogColor: 0xe6ddcb, sun: 1.0, hemi: 0.72, indoor: 44, sky: false, exposure: 1.08 },
    island: { fog: [60, 230], fogColor: 0xd8ecd8, sun: 2.8, hemi: 0.68, indoor: 0, sky: true, exposure: 1.04 },
    temple: { fog: [30, 95], fogColor: 0xe2d4b8, sun: 0.85, hemi: 0.66, indoor: 40, sky: false, exposure: 1.07 },
    boss:   { fog: [55, 210], fogColor: 0xf2d8c2, sun: 2.5, hemi: 0.6, indoor: 0, sky: true, exposure: 1.03 },
    chase:  { fog: [55, 210], fogColor: 0xd8ecd8, sun: 2.8, hemi: 0.68, indoor: 0, sky: true, exposure: 1.04 },
    lagoon: { fog: [55, 220], fogColor: 0xcdf2ee, sun: 2.85, hemi: 0.7, indoor: 0, sky: true, exposure: 1.05 },
    museum: { fog: [30, 100], fogColor: 0xe9dfc9, sun: 0.95, hemi: 0.78, indoor: 42, sky: false, exposure: 1.08 }
  };
  const m = moods[name] || moods.world;
  scene.fog.near = m.fog[0]; scene.fog.far = m.fog[1];
  scene.fog.color.set(m.fogColor);
  scene.background = m.sky ? null : new THREE.Color(m.fogColor);
  sky.visible = m.sky;
  sun.intensity = m.sun; hemi.intensity = m.hemi;
  indoorLight.intensity = m.indoor;
  renderer.toneMappingExposure = m.exposure;
}
let transitionStartedAt = 0;
function fadeTo(fn, holdMs = 650) {
  if (transitioning) return;
  transitioning = true;
  transitionStartedAt = performance.now();
  $('fade').style.opacity = '1';
  setTimeout(() => {
    try { fn(); } finally {
      setTimeout(() => { $('fade').style.opacity = '0'; transitioning = false; }, holdMs);
    }
  }, 720);
}
function enterStage(name, opts = {}) {
  resetInputs(); // a touch held across a transition must not freeze the joystick
  hiding = false; // closet state must never leak into another stage
  chase.falling = false;
  lagoonState.shellShowing = false;
  pz.showing = false;
  Object.entries(stages).forEach(([n, s]) => { s.group.visible = n === name; });
  stage = name;
  stageData = ensureStage(name);
  stageData.group.visible = true;
  setMood(name);
  if (!opts.keepPos) {
    player.pos.copy(stageData.spawn);
    player.heading = stageData.heading;
    camYaw = stageData.heading;
    lookYaw = stageData.heading;
    lookPitch = name === 'fight' ? -0.05 : -0.02;
  }
  player.velY = 0; player.grounded = true; player.pos.y = 0;
  camSnap = true;
  camDist = name === 'inside' ? 4.3 : name === 'shop' ? 5.2 : name === 'temple' ? 5.6 : name === 'museum' ? 4.2 : 6.4;
  camPitch = (name === 'shop' || name === 'inside') ? 0.14 : name === 'temple' ? 0.16 : name === 'museum' ? 0.18 : 0.3;
  bannerTimer = 0; $('banner').classList.add('hidden');
  toastTimer = 0; $('toast').classList.remove('show'); $('toast').classList.add('hidden');
  if (name === 'bank') { bankRoom = 'main'; hiding = false; chasing = false; caught = false; policeTimer = 8; }
  if (name === 'fight') setupFight();
  if (name === 'temple') setupTemple();
  if (name === 'boss') setupBoss();
  if (name === 'chase') setupChase();
  if (name === 'lagoon') setupLagoon();
  if (name === 'museum') setupMuseum();
  if (name !== 'title') { S.stage = name; S.started = true; save(); }
  placeActors(true);
  refreshUI();
}
function setupFight() {
  hearts = 3;
  monsterHp = monsterMaxHp();
  fightWon = false;
  attackTimer = 3.4;
  spikeWarning = 0;
  spikes.forEach(s => scene.remove(s.mesh));
  spikes = [];
  if (monster) {
    const color = MONSTER_COLORS[(S.round * 3 + S.monster) % MONSTER_COLORS.length];
    monster.root.traverse(o => {
      if (o.isMesh && o.material && o.material.name === 'monster_hide') {
        o.material = o.material.clone();
        o.material.color.set(color);
      }
    });
    monster.root.visible = true;
  }
}
function placeActors(snap = false) {
  if (!hero) return;
  hero.root.visible = stage !== 'fight' && stage !== 'bank' && stage !== 'boss' && stage !== 'title';
  hero.root.position.set(player.pos.x, player.pos.y, player.pos.z);
  hero.root.rotation.y = player.heading;
  hero.root.scale.setScalar(1.08);
  const showElephant = S.owned || stage === 'shop' || stage === 'title';
  elephant.root.visible = showElephant && stage !== 'bank' && stage !== 'inside';
  if (stage === 'shop' && !S.owned && stageData.pens) {
    elephant.root.position.copy(stageData.pens.elephant);
    elephant.root.rotation.y = 0.35;
    elephant.root.scale.setScalar(0.92);
  } else if (stage === 'fight' || stage === 'boss') {
    elephant.root.position.set(player.pos.x * 0.82 - 1.85, 0, player.pos.z - 3.7);
    elephant.root.rotation.y = Math.PI - 0.28;
    elephant.root.scale.setScalar(0.7);
  } else if (stage === 'title') {
    elephant.root.position.set(2.6, 0, 30);
    elephant.root.rotation.y = 2.85;
    elephant.root.scale.setScalar(0.95);
  } else if (S.owned) {
    elephant.root.scale.setScalar(0.88);
    if (snap) {
      elephant.root.position.set(player.pos.x - 3.1, 0, player.pos.z - 1.4);
    }
  }
  Object.entries(petActors).forEach(([pet, actor]) => {
    const owned = S.pets.includes(pet);
    const proc = !!PROCEDURAL_PETS[pet];
    if (stage === 'shop' && stageData.pens) {
      actor.root.visible = true;
      actor.baseY = PET_SHOP_Y[pet] || 0;
      actor.root.position.copy(stageData.pens[pet]);
      actor.root.position.y = actor.baseY;
      actor.root.rotation.y = proc ? 0 : 2.9;
    } else if (['island', 'lagoon', 'chase', 'world', 'museum'].includes(stage) && owned) {
      actor.root.visible = true;
      const off = PET_OFFSETS[pet];
      actor.baseY = PET_FLY_Y[pet] || 0;
      actor.root.position.set(player.pos.x + off[0], actor.baseY, player.pos.z + off[1]);
      actor.root.rotation.y = player.heading;
    } else if ((stage === 'home' || stage === 'inside') && owned) {
      actor.root.visible = true;
      const spot = PET_HOME_SPOTS[pet];
      actor.baseY = PET_FLY_Y[pet] ? PET_FLY_Y[pet] - 0.25 : 0;
      const base = stage === 'inside'
        ? V3(clamp(spot[0], -5.6, 5.6), actor.baseY, clamp(spot[1] - 1, -3.6, 3.6))
        : V3(spot[0], actor.baseY, spot[1] + 3);
      actor.root.position.copy(base);
      actor.root.rotation.y = proc ? 0.3 : 2.9;
    } else {
      actor.root.visible = false;
    }
  });
  if (monster) monster.root.visible = stage === 'fight' && !fightWon;
  if (police) police.root.visible = stage === 'bank';
  if (king) king.root.visible = stage === 'boss' || stage === 'lagoon';
  chaseMonsters.forEach((m, i) => {
    m.root.visible = stage === 'chase' || stage === 'lagoon' || (stage === 'museum' && i < 2);
  });
}

/* ---------------- UI ---------------- */
const heartSVG = filled => `<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.9-10-9.3C.4 8.6 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4C15 6.1 16.4 5 18.4 5c3.4 0 5.3 3.6 3.7 6.7C19.5 16.1 12 21 12 21z" transform="scale(0.92) translate(1,0)" fill="${filled ? '#e05252' : 'rgba(255,255,255,.22)'}" stroke="${filled ? '#ff9d9d' : 'rgba(255,255,255,.4)'}" stroke-width="1.2"/></svg>`;
function objectiveText() {
  const nm = (S.name || 'friend').trim() || 'friend';
  switch (stage) {
    case 'world': {
      const d = Math.max(0, 38 - player.pos.z);
      if (d < 30) return `Walk to the field, ${nm}. ${Math.floor(d)} m of 44 m`;
      if (d < 42) return 'The field. Keep walking to the pet shop.';
      return 'The pet shop is right there.';
    }
    case 'shop':
      if (!S.owned) return 'Walk in front of the elephant and tap Interact. It costs $0.';
      return 'You have your elephant. Earn money, then buy pets: penguin $75, fish $100, coati $150, dragon $500.';
    case 'fight': {
      if (fightWon) return `Level ${level()} complete. Best friends win. Go home.`;
      const mName = MONSTER_NAMES[(S.round * 3 + S.monster) % 6];
      return `Level ${level()} - ${mName} monster ${S.monster + 1} of 3. Run anywhere, drag to aim, spray, dodge the spikes.`;
    }
    case 'home':
      if (S.ch2Done) return 'Home. Chapter 2 complete. Chapter 3 is locked. Sail to the island any time.';
      if (S.ch2Unlocked) return 'Home. Sail to the island: the boat is at the pond dock.';
      return S.land >= 6 ? 'All land is yours. The bank is open. The pond boat needs the golden key.' :
        `Home. Land ${S.land} of 6. Fight, earn, buy land.`;
    case 'inside': return 'Inside the house with your pets.';
    case 'bank': {
      if (chasing) return 'Police is chasing you. Run to another room or hide in the closet.';
      if (hiding) return 'Inside the closet. Quiet. Wait for the police to pass.';
      const need = [];
      if (!S.bankKey) need.push('key (Office plant)');
      if (!S.bankBox) need.push('box (Storage cabinet)');
      if (!S.bankTools) need.push('tools (Hallway toolbox)');
      const room = BANK_ROOMS.find(r => r.id === bankRoom).label;
      return need.length ? `${room}. Find the ${need.join(', ')}.` : `${room}. You have everything. Open the vault.`;
    }
    case 'island':
      return 'Chapter 2 island. Walk to the temple, together. The boat behind you sails home.';
    case 'temple':
      if (S.ch2Puzzle === 0) return 'Puzzle 1 of 3: step on the symbol tiles in the tablet order.';
      if (S.ch2Puzzle === 1) return 'Puzzle 2 of 3: watch the 4 statues glow, then tap them in that order.';
      if (S.ch2Puzzle === 2) return 'Puzzle 3 of 3: 2, 4, 8, 16... pull the lever with the next number.';
      return 'All 3 puzzles solved. The gate is open. Run through it.';
    case 'chase':
      return 'Run. The Chapter 1 monsters are chasing you. Reach the lagoon.';
    case 'lagoon': {
      const done = challengesDone();
      if (done >= 3) return S.ch2MuseumDone
        ? 'Lagoon World. You stole the king gold. Ride the turtle to the Monster King.'
        : 'Challenges 3 of 3. Follow the boardwalk to the glowing Friends Trio Museum door. Tap USE at the door.';
      if (done === 2) return lagoonState.raceActive
        ? `Challenge 3: Lagoon Race. Gate ${lagoonState.raceGate} of 6. ${Math.max(0, Math.ceil(lagoonState.raceTime))} seconds left.`
        : 'Challenge 3 of 3: Lagoon Race. Tap Start Lagoon Race, swim 6 buoy gates.';
      if (done === 1) return 'Challenge 2 of 3: Shell Memory. Watch the 5 shells glow on the turtle island, tap in order.';
      return `Challenge 1 of 3: Pearl Hop. Hop the moving pads, collect pearls ${pearlCount()} of 5.`;
    }
    case 'museum':
      return goldCount() >= 10
        ? 'Friends Trio Museum. Gold 10 of 10. Escape out the back to the turtle.'
        : `Friends Trio Museum. Sneak past the guards. Gold ${goldCount()} of 10 behind the trio statue.`;
    case 'boss':
      return bossWon ? 'Chapter 2 complete. Best friends win.'
        : 'The Giant Monster King. Run anywhere, drag to aim, spray, dodge the rocks.';
    default: return '';
  }
}
function syncHomeBoat() {
  const home = stages.home;
  if (!home || !home.boatLock) return;
  home.boatLock.visible = !S.ch2Unlocked;
  home.boatKey.visible = S.ch2Unlocked;
}
function refreshUI() {
  syncHomeBoat();
  const inGame = stage !== 'title';
  $('hud').classList.toggle('hidden', !inGame);
  $('joy').classList.toggle('hidden', !inGame);
  $('touch-btns').classList.toggle('hidden', !inGame);
  $('progress-wrap').classList.toggle('hidden', stage !== 'world');
  $('crosshair').classList.toggle('hidden', stage !== 'fight' && stage !== 'boss');
  $('monster-bar').classList.toggle('hidden', !((stage === 'fight' && !fightWon) || (stage === 'boss' && !bossWon)));
  $('action-btn').textContent = (stage === 'fight' || stage === 'boss') ? 'SPRAY' : 'USE';
  $('prompt-key').textContent = isTouch ? 'TAP' : 'E';
  $('money').textContent = '$' + S.money;
  $('land-count').textContent = `Land ${S.land}/6`;
  $('pearl-pill').classList.toggle('hidden', stage !== 'lagoon' && stage !== 'museum');
  $('pearl-count').textContent = stage === 'museum'
    ? `Gold ${goldCount()} of 10`
    : `Challenges ${challengesDone()} of 3`;
  $('hearts').innerHTML = [0, 1, 2].map(i => heartSVG(i < hearts)).join('');
  $('hearts').style.display = (stage === 'fight' || stage === 'boss') ? 'flex' : 'none';
  $('objective-text').textContent = objectiveText();
  if (stage === 'fight') {
    $('monster-name').textContent =
      `Level ${level()} ${MONSTER_NAMES[(S.round * 3 + S.monster) % 6]} Monster ${S.monster + 1}/3`;
    $('monster-fill').style.width = (clamp(monsterHp / monsterMaxHp(), 0, 1) * 100) + '%';
  }
  if (stage === 'boss') {
    $('monster-name').textContent = 'The Giant Monster King';
    $('monster-fill').style.width = (clamp(kingHp / kingMaxHp, 0, 1) * 100) + '%';
  }
  $('chase-wrap').classList.toggle('hidden', !(stage === 'bank' && chasing));
  refreshActions();
}
function banner(text, ms = 2600) {
  const b = $('banner');
  $('banner-text').textContent = text;
  b.classList.remove('hidden', 'pop');
  void b.offsetWidth;
  b.classList.add('pop');
  bannerTimer = ms / 1000;
}
function toast(text, ms = 3000) {
  const t = $('toast');
  t.textContent = text;
  t.classList.remove('hidden', 'show');
  void t.offsetWidth;
  t.classList.add('show');
  toastTimer = ms / 1000;
}
function actionButton(label, cls, fn, sub = '') {
  const b = document.createElement('button');
  b.className = 'btn ' + cls;
  b.innerHTML = label + (sub ? ` <span class="sub">${sub}</span>` : '');
  /* fire on release with a small slop so the mobile action-bar row can
     still be swipe-scrolled without triggering buttons */
  let downAt = null;
  b.addEventListener('pointerdown', e => {
    if (b.disabled || (e.button && e.button > 0)) return;
    downAt = { x: e.clientX, y: e.clientY, id: e.pointerId };
    unlockAudio();
  });
  b.addEventListener('pointerup', e => {
    if (!downAt || e.pointerId !== downAt.id || b.disabled) return;
    const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
    downAt = null;
    if (moved < 14) { e.preventDefault(); fn(); }
  });
  b.addEventListener('pointercancel', () => { downAt = null; });
  b.addEventListener('click', e => { if (e.detail === 0 && !b.disabled) fn(); });
  return b;
}
function refreshActions() {
  const bar = $('action-bar');
  bar.innerHTML = '';
  const add = (...btns) => btns.forEach(b => bar.appendChild(b));
  if (stage === 'shop') {
    if (S.owned) add(actionButton('Go to field', 'btn-danger', () => fadeTo(() => enterStage('fight'))));
    PET_ORDER.forEach(pet => {
      const owned = S.pets.includes(pet);
      const b = actionButton(
        (owned ? 'Owned: ' : 'Buy ') + pet[0].toUpperCase() + pet.slice(1),
        owned ? '' : 'btn-gold', () => buyPet(pet), owned ? '' : '$' + PET_PRICES[pet]);
      b.disabled = owned;
      add(b);
    });
    if (S.wonOnce) add(actionButton('Go home', '', () => fadeTo(() => enterStage('home'))));
  } else if (stage === 'fight') {
    if (fightWon) add(actionButton('Go home', 'btn-primary', () => fadeTo(() => enterStage('home'))));
  } else if (stage === 'home') {
    add(
      actionButton('Go inside', '', () => fadeTo(() => enterStage('inside'))),
      actionButton('See map', '', openMap),
      actionButton(`Level ${level() + 1} fight`, 'btn-danger', () => {
        S.round++; S.monster = 0; save();
        fadeTo(() => enterStage('fight'));
      }),
      actionButton('Pet shop', '', () => fadeTo(() => enterStage('shop'))),
      actionButton(S.ch2Unlocked ? 'Sail to island' : 'Boat locked',
        S.ch2Unlocked ? 'btn-gold' : '', () => {
          if (!S.ch2Unlocked) {
            toast('Open the bank vault to get the golden key.');
            sfx.warn(); return;
          }
          sailToIsland();
        }),
      actionButton('Chapters', '', openChapters),
      actionButton(S.land >= 6 ? 'Bank' : `Bank locked ${S.land}/6`,
        S.land >= 6 ? 'btn-gold' : '', () => {
          if (S.land < 6) { toast(`Finish all the land first. Land ${S.land} of 6.`); sfx.warn(); return; }
          fadeTo(() => enterStage('bank'));
        })
    );
  } else if (stage === 'inside') {
    add(actionButton('Go outside', '', () => fadeTo(() => enterStage('home'))));
  } else if (stage === 'bank') {
    BANK_ROOMS.forEach(room => {
      const b = actionButton(room.label, room.id === bankRoom ? 'btn-danger' : '',
        () => goBankRoom(room.id));
      add(b);
    });
    add(actionButton(hiding ? 'Come out of closet' : 'Hide in closet', 'btn-gold', toggleCloset));
    add(actionButton('Go home', '', () => { chasing = false; hiding = false; fadeTo(() => enterStage('home')); }));
  } else if (stage === 'island') {
    add(
      actionButton('Sail home', 'btn-gold', sailHome),
      actionButton('Chapters', '', openChapters)
    );
  } else if (stage === 'temple') {
    if (S.ch2Puzzle === 1) add(actionButton('Watch the statues', 'btn-gold', watchStatues));
    add(
      actionButton('Hint', '', puzzleHint),
      actionButton('Back to island', '', () => fadeTo(() => enterStage('island')))
    );
  } else if (stage === 'lagoon') {
    if (challengesDone() === 1) add(actionButton('Watch the shells', 'btn-gold', watchShells));
    if (challengesDone() === 2 && !lagoonState.raceActive)
      add(actionButton('Start Lagoon Race', 'btn-gold', startRace));
    add(
      actionButton('Hear the king', '', () => kingSpeech(lagoonState.kingText ||
        'Muhahahahaha! You will have 3 challenges to complete!')),
      actionButton('Chapters', '', openChapters),
      actionButton('Go home', '', () => fadeTo(() => enterStage('home')))
    );
  } else if (stage === 'museum') {
    add(
      actionButton('Leave museum', '', () => fadeTo(() => enterStage('lagoon'))),
      actionButton('Chapters', '', openChapters)
    );
  } else if (stage === 'boss') {
    if (bossWon) add(
      actionButton('Sail home', 'btn-primary', sailHome),
      actionButton('Chapters', 'btn-gold', openChapters)
    );
  }
  bar.classList.toggle('hidden', bar.children.length === 0);
}
function openMap() {
  const ours = $('map-ours'), theirs = $('map-theirs');
  ours.innerHTML = ''; theirs.innerHTML = '';
  for (let i = 1; i <= 6; i++) {
    const t = document.createElement('div');
    t.className = 'map-tile' + (i <= S.land ? ' owned' : i === S.land + 1 ? ' next' : '');
    t.textContent = i <= S.land ? `Land ${i}` : i === S.land + 1 ? `$${landPrice()}` : `Land ${i}`;
    ours.appendChild(t);
  }
  for (let i = 1; i <= 6; i++) {
    const t = document.createElement('div');
    const beaten = i < level() || (i === level() && fightWon);
    t.className = 'map-tile' + (beaten ? ' beaten' : i === level() ? ' current' : '');
    t.textContent = beaten ? `Level ${i} done` : `Level ${i}`;
    theirs.appendChild(t);
  }
  $('map-pets').textContent = 'Pets: ' + (S.pets.length ? S.pets.join(', ') : 'none yet');
  const buy = $('buy-land-btn');
  buy.textContent = S.land >= 6 ? 'All land is yours' : `Buy land - $${landPrice()}`;
  buy.disabled = S.land >= 6;
  $('map-screen').classList.remove('hidden');
}
function buyPet(pet) {
  if (S.pets.includes(pet)) { toast(`You already have the ${pet}.`); return; }
  if (S.money < PET_PRICES[pet]) {
    toast(`You need $${PET_PRICES[pet]} for the ${pet}. You have $${S.money}. Fight monsters to earn more.`);
    sfx.warn(); return;
  }
  S.money -= PET_PRICES[pet];
  S.pets.push(pet);
  save(); sfx.coin();
  toast(`You got the ${pet}. A new friend.`);
  particles.burst(player.pos.clone().add(V3(0, 1.4, 0)), 26, 0xf2c94c, 3.4);
  placeActors(); refreshUI();
}

/* ---------------- interactions ---------------- */
function currentInteract() {
  if (stage === 'shop' && stageData.pens) {
    const p = stageData.pens.elephant;
    if (!S.owned && player.pos.distanceTo(V3(p.x, 0, p.z + 1.8)) < 3.4) {
      return { label: 'Get the elephant - $0', fn: getElephant };
    }
    let nearest = null, nearestD = 3;
    for (const pet of PET_ORDER) {
      const pp = stageData.pens[pet];
      const d = player.pos.distanceTo(V3(pp.x, 0, pp.z + 1.8));
      if (!S.pets.includes(pet) && d < nearestD) { nearest = pet; nearestD = d; }
    }
    if (nearest) return { label: `Buy ${nearest} - $${PET_PRICES[nearest]}`, fn: () => buyPet(nearest) };
  }
  if (stage === 'home' && player.pos.distanceTo(V3(7.6, 0, 7.6)) < 3.6) {
    return S.ch2Unlocked
      ? { label: 'Sail to Chapter 2 island', fn: sailToIsland }
      : { label: 'Locked boat - golden keyhole', fn: () => {
          toast('Open the bank vault to get the golden key.');
          sfx.warn();
        } };
  }
  if (stage === 'home' && player.pos.distanceTo(V3(0, 0, -2.6)) < 3.2) {
    return { label: 'Go inside', fn: () => fadeTo(() => enterStage('inside')) };
  }
  if (stage === 'island') {
    if (player.pos.distanceTo(V3(0, 0, -25.2)) < 3.6) {
      return { label: 'Enter the temple', fn: () => fadeTo(() => {
        enterStage('temple');
        banner('The temple. Three brain puzzles guard the king.', 3400);
      }, 900) };
    }
    if (player.pos.distanceTo(V3(0, 0, 36)) < 4.2 || player.pos.z > 33.5) {
      return { label: 'Sail home', fn: sailHome };
    }
  }
  if (stage === 'temple' && stageData.statues) {
    for (const st of stageData.statues) {
      if (player.pos.distanceTo(V3(st.x, 0, st.z + 1.9)) < 2.7) {
        return { label: S.ch2Puzzle === 1 ? 'Tap this statue' : 'Stone statue', fn: () => tapStatue(st) };
      }
    }
    for (const lv of stageData.levers) {
      if (player.pos.distanceTo(V3(lv.x, 0, lv.z + 1.7)) < 2.7) {
        return { label: `Pull lever ${lv.value}`, fn: () => pullLever(lv) };
      }
    }
    if (player.pos.distanceTo(V3(0, 0, -20.4)) < 3.4) {
      return S.ch2Puzzle >= 3
        ? { label: 'Run through the open gate', fn: () => fadeTo(() => {
            enterStage('chase');
            banner('The gate is open. Oh no, the Chapter 1 monsters. Run.', 3800);
            sfx.warn();
          }, 900) }
        : { label: 'Locked gate - solve 3 puzzles', fn: () => {
            toast(`The king's door is locked. Puzzles solved: ${S.ch2Puzzle} of 3.`);
            sfx.warn();
          } };
    }
    if (player.pos.z > 20.2) {
      return { label: 'Leave the temple', fn: () => fadeTo(() => enterStage('island')) };
    }
  }
  if (stage === 'lagoon') {
    if (challengesDone() === 1 && stageData.shells) {
      for (const sh of stageData.shells) {
        if (player.pos.distanceTo(V3(sh.x, 0, sh.z + 1.6)) < 2.2) {
          return { label: lagoonState.shellWatched ? 'Tap this shell' : 'Watch the shells',
                   fn: () => tapShell(sh.id) };
        }
      }
    }
    if (challengesDone() === 2 && !lagoonState.raceActive &&
        player.pos.distanceTo(V3(0, 0, 13.5)) < 4) {
      return { label: 'Start Lagoon Race', fn: startRace };
    }
    if (player.pos.distanceTo(V3(11.8, 0, -4)) < 6) {
      return challengesDone() >= 3
        ? { label: 'Enter Friends Trio Museum', fn: enterMuseum }
        : { label: `Friends Trio Museum - locked, challenges ${challengesDone()} of 3`, fn: () => {
            kingSpeech(`Muhahahahaha! Finish my 3 challenges first! ${challengesDone()} of 3 done. Next: ${CHALLENGE_NAMES[challengesDone()]}!`);
          } };
    }
    if (player.pos.distanceTo(V3(0, 0, -17.2)) < 3.6) {
      if (challengesDone() >= 3 && S.ch2MuseumDone) {
        return { label: 'Ride the turtle to the Monster King', fn: () => fadeTo(() => {
          enterStage('boss');
          banner('The Giant Monster King. Aim, spray, dodge the rocks.', 3800);
        }, 900) };
      }
      return { label: 'Talk to the turtle', fn: () => {
        toast(challengesDone() >= 3
          ? 'The turtle smiles. Steal the king gold from the Friends Trio Museum first.'
          : `The turtle smiles. Finish the king challenges: ${challengesDone()} of 3 done.`, 4200);
        sfx.good();
      } };
    }
  }
  if (stage === 'museum') {
    if (player.pos.distanceTo(V3(0, 0, -20.2)) < 3.2) {
      return goldCount() >= 10
        ? { label: 'Escape to the turtle', fn: () => {
            S.ch2MuseumDone = true; save();
            fadeTo(() => {
              enterStage('lagoon');
              player.pos.set(0, 0, -14.5);
              player.heading = Math.PI; camYaw = Math.PI;
              kingSpeech('Muhahahahaha! My gold! Ride the turtle and face me, best friends!');
              refreshUI();
            }, 900);
          } }
        : { label: 'Back door - need gold 10 of 10', fn: () => {
            toast(`The back door needs all the gold. Gold ${goldCount()} of 10.`, 3600);
            sfx.warn();
          } };
    }
    if (player.pos.z > 14.6) {
      return { label: 'Leave Friends Trio Museum', fn: () => fadeTo(() => enterStage('lagoon')) };
    }
  }
  if (stage === 'bank') {
    const rg = stageData.roomGroups[bankRoom];
    const near = (x, z, r = 2.6) => player.pos.distanceTo(V3(rg.ox + x, 0, z)) < r;
    if (bankRoom === 'office' && !S.bankKey && near(-4.6, -3.4)) {
      return { label: 'Search the plant', fn: () => foundItem('bankKey', 'Found the vault key in the plant.') };
    }
    if (bankRoom === 'storage' && !S.bankBox && near(-3.2, -4.3)) {
      return { label: 'Open the cabinet', fn: () => foundItem('bankBox', 'Found the treasure box in the cabinet.') };
    }
    if (bankRoom === 'hall' && !S.bankTools && near(6.8, -2.1, 2.9)) {
      return { label: 'Open the toolbox', fn: () => foundItem('bankTools', 'Found the tools in the toolbox.') };
    }
    const closetSpots = { main: [-6.2, -3.7], office: [-6.2, 3.7], storage: [6.2, -3.7], hall: [-7.6, -1.9] };
    const cs = closetSpots[bankRoom];
    if (cs && near(cs[0], cs[1], 3)) {
      return { label: hiding ? 'Come out of the closet' : 'Hide in the closet', fn: toggleCloset };
    }
    if (bankRoom === 'main' && near(0, -3.4, 3.2)) {
      return { label: S.bankLooted ? 'Vault (already opened)' : 'Open the vault', fn: openVault };
    }
  }
  return null;
}
function getElephant() {
  S.owned = true; save();
  sfx.good();
  banner('You got the elephant. Best friends now.');
  particles.burst(elephant.root.position.clone().add(V3(0, 2.2, 0)), 42, 0xf2c94c, 4.2);
  placeActors(); refreshUI();
}
function foundItem(flag, text) {
  S[flag] = true; save();
  sfx.coin();
  banner(text);
  particles.burst(player.pos.clone().add(V3(0, 1.5, 0)), 30, 0xf2c94c, 3.6);
  refreshUI();
}
function openVault() {
  if (S.bankLooted) { toast('The vault is empty. You already took the treasure.'); return; }
  const need = [];
  if (!S.bankKey) need.push('key');
  if (!S.bankBox) need.push('box');
  if (!S.bankTools) need.push('tools');
  if (need.length) {
    toast(`Locked. You still need: ${need.join(', ')}.`);
    sfx.warn(); return;
  }
  S.bankLooted = true;
  S.money += 500;
  save(); sfx.coin();
  banner('Vault opened. $500 and a golden key. Sail to the island.', 4200);
  unlockChapter2(true);
  const rg = stageData.roomGroups.main;
  particles.burst(V3(rg.ox, 1.8, -4.6), 90, 0xf2c94c, 5.5, 1.3);
  refreshUI();
}
function toggleCloset() {
  hiding = !hiding;
  if (hiding && chasing) {
    chasing = false;
    banner('Hidden. The police lost you.', 2200);
    policeTimer = rand(8, 12);
    sfx.good();
  } else {
    toast(hiding ? 'Inside the closet. Dark and quiet.' : 'You came out of the closet.');
  }
  refreshUI();
}
function goBankRoom(roomId) {
  if (roomId === bankRoom) return;
  const wasChasing = chasing;
  bankRoom = roomId;
  hiding = false;
  const rg = stageData.roomGroups[roomId];
  player.pos.set(rg.ox + (roomId === 'hall' ? -7.5 : 0), 0, roomId === 'hall' ? 0 : 4.4);
  lookYaw = Math.PI;
  if (wasChasing) {
    chasing = false;
    banner('You ran to another room. The police lost you.', 2400);
    policeTimer = rand(8, 12);
    sfx.good();
  }
  placePolice();
  refreshUI();
}
function placePolice() {
  if (!police || !stageData.roomGroups) return;
  const rg = stageData.roomGroups[bankRoom];
  police.root.position.set(rg.ox + rand(-3.5, 3.5), 0, -3.4);
  police.root.rotation.y = 0;
}
function doAction() {
  if (transitioning) return;
  if (stage === 'fight') { spray(); return; }
  if (stage === 'boss') { sprayBoss(); return; }
  const it = currentInteract();
  if (it) it.fn();
  else if (stage === 'shop' && !S.owned) {
    toast('Go in front of the elephant first.');
  }
}
let jumpBuffer = 0;
function doJump() {
  if (stage === 'title' || hiding) return;
  if (player.grounded) {
    player.velY = 5.6;
    player.grounded = false;
    jumpBuffer = 0;
    sfx.jump();
  } else {
    jumpBuffer = 0.16; // tapped just before landing: jump on touchdown
  }
}
function updateGravity(dt) {
  if (!player.grounded || player.pos.y > 0) {
    player.velY -= 15.5 * dt;
    player.pos.y += player.velY * dt;
    if (player.pos.y <= 0) {
      player.pos.y = 0; player.velY = 0; player.grounded = true;
      if (jumpBuffer > 0) doJump();
    }
  }
  if (jumpBuffer > 0) jumpBuffer -= dt;
}

/* ---------------- fight logic ---------------- */
function monsterPos() {
  const t = elapsed;
  const speed = 0.55 + S.round * 0.16;
  const x = Math.sin(t * speed) * (3.6 + Math.min(2.4, S.round * 0.5));
  return V3(x, 0, -6.9 - Math.min(2, S.round * 0.4));
}
function aimDirection() {
  return V3(Math.sin(lookYaw) * Math.cos(lookPitch), Math.sin(lookPitch),
           Math.cos(lookYaw) * Math.cos(lookPitch)).normalize();
}
function isAimed() {
  if (!monster || fightWon) return false;
  const eye = V3(player.pos.x, 1.55, player.pos.z);
  const target = monsterPos().add(V3(0, 1.7, 0));
  const to = target.sub(eye).normalize();
  return aimDirection().angleTo(to) < (isTouch ? 0.36 : 0.24);
}
function spray() {
  if (fightWon || sprayCooldown > 0 || transitioning) return;
  sprayCooldown = 0.42;
  sfx.spray();
  elephant.hopY = 0.22;
  if (elephant.parts.trunk0) elephant.trunkLift = -0.85;
  const origin = elephant.root.position.clone().add(V3(0, 1.9, -1.5));
  const dir = aimDirection();
  particles.spawn(origin, dir, 46, 0x7fd4ff, 17, 0.16, 0.85, -3.5, 0.16);
  particles.spawn(origin, dir, 18, 0xd8f4ff, 13, 0.3, 0.7, -3, 0.13);
  if (isAimed()) {
    monsterHp--;
    const mp = monsterPos().add(V3(0, 1.9, 0));
    particles.burst(mp, 22, 0xbfe8ff, 3.6, 0.7);
    if (monsterHp <= 0) defeatMonster();
    else refreshUI();
  }
}
function defeatMonster() {
  const gain = reward();
  S.money += gain;
  const mp = monsterPos().add(V3(0, 1.8, 0));
  particles.burst(mp, 60, 0xf2c94c, 5, 1.1);
  particles.burst(mp, 34, 0xffffff, 3.6, 0.9);
  sfx.coin();
  S.monster++;
  if (S.monster >= 3) {
    fightWon = true;
    S.monster = 0;
    S.wonOnce = true;
    if (monster) monster.root.visible = false;
    banner(`Level ${level()} complete. +$${gain}. Best friends win.`, 3600);
  } else {
    monsterHp = monsterMaxHp();
    attackTimer = Math.max(attackTimer, 2.6);
    banner(`Monster down. +$${gain}. Next one coming.`, 2400);
    setupFightKeepHearts();
  }
  save();
  refreshUI();
}
function setupFightKeepHearts() {
  const color = MONSTER_COLORS[(S.round * 3 + S.monster) % MONSTER_COLORS.length];
  if (monster) monster.root.traverse(o => {
    if (o.isMesh && o.material && o.material.name === 'monster_hide') {
      o.material = o.material.clone();
      o.material.color.set(color);
    }
  });
}
function launchSpikes() {
  const from = monsterPos().add(V3(0, 2.1, 0));
  const targetX = player.pos.x;
  for (let i = -1; i <= 1; i++) {
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.85, 10),
      std(0x3a3f46, 0.35, 0.6));
    mesh.castShadow = true;
    mesh.position.copy(from).add(V3(i * 0.5, Math.abs(i) * -0.2, 0));
    scene.add(mesh);
    spikes.push({ mesh, from: mesh.position.clone(),
      to: V3(targetX + i * 0.85, 1.25, player.pos.z), t: 0,
      dur: Math.max(0.75, 1.25 - S.round * 0.09) });
  }
  sfx.warn();
}
function hurtPlayer() {
  hearts--;
  sfx.hurt();
  $('hurt').style.opacity = '1';
  setTimeout(() => { $('hurt').style.opacity = '0'; }, 260);
  if (hearts <= 0) {
    hearts = 3;
    monsterHp = monsterMaxHp();
    banner('Ouch. Hearts back to 3. Try again, together.', 3000);
  } else {
    toast(`A spike hit you. ${hearts} heart${hearts === 1 ? '' : 's'} left. Move to dodge.`);
  }
  refreshUI();
}
function updateFight(dt) {
  if (fightWon) return;
  const mp = monsterPos();
  if (monster) {
    monster.root.position.copy(mp);
    if (spikeWarning <= 0) monster.root.scale.setScalar(1.22);
    monster.root.rotation.y = Math.atan2(player.pos.x - mp.x, player.pos.z - mp.z);
    animateActor(monster, dt, 1.6, elapsed);
  }
  sprayCooldown = Math.max(0, sprayCooldown - dt);
  if (elephant.hopY > 0) elephant.hopY = Math.max(0, elephant.hopY - dt * 0.9);
  elephant.trunkLift = lerp(elephant.trunkLift || 0, 0, dt * 3);
  // elephant stays right beside you wherever you run on the pitch
  const eTarget = V3(player.pos.x - 1.55, 0, player.pos.z - 3.0);
  const eDist = eTarget.distanceTo(elephant.root.position);
  elephant.root.position.lerp(eTarget, Math.min(1, dt * 3.4));
  elephant.root.rotation.y = Math.PI - 0.28;
  animateActor(elephant, dt, clamp(eDist * 1.8, 0, 4.6), elapsed);
  // monster spike attacks
  if (spikeWarning > 0) {
    spikeWarning -= dt;
    if (monster) monster.root.scale.setScalar(1.22 + Math.sin(elapsed * 26) * 0.04);
    if (spikeWarning <= 0) {
      if (monster) monster.root.scale.setScalar(1.22);
      launchSpikes();
      attackTimer = Math.max(2.2, 4.2 - S.round * 0.35);
    }
  } else {
    attackTimer -= dt;
    if (attackTimer <= 0) {
      spikeWarning = 0.95;
      banner('Spikes coming. Move to dodge.', 1100);
      sfx.warn();
    }
  }
  for (let i = spikes.length - 1; i >= 0; i--) {
    const s = spikes[i];
    s.t += dt / s.dur;
    s.mesh.position.lerpVectors(s.from, s.to, Math.min(1, s.t));
    s.mesh.lookAt(s.to);
    s.mesh.rotateX(Math.PI / 2);
    if (s.t >= 1) {
      scene.remove(s.mesh);
      spikes.splice(i, 1);
      if (Math.abs(player.pos.x - s.to.x) < 0.62 && Math.abs(player.pos.z - s.to.z) < 0.95) hurtPlayer();
      else particles.burst(s.to, 8, 0x9fb0bc, 2, 0.5);
    }
  }
  $('crosshair').classList.toggle('aimed', isAimed());
}

/* ---------------- bank logic ---------------- */
function updateBank(dt) {
  if (!police) return;
  const rg = stageData.roomGroups[bankRoom];
  if (chasing) {
    chaseLeft -= dt;
    $('chase-fill').style.width = (clamp(chaseLeft / 5, 0, 1) * 100) + '%';
    const to = player.pos.clone().sub(police.root.position); to.y = 0;
    const dist = to.length();
    if (dist > 0.9) {
      to.normalize();
      police.root.position.add(to.multiplyScalar(dt * 3.1));
      police.root.rotation.y = Math.atan2(to.x, to.z);
    }
    animateActor(police, dt, 4.2, elapsed);
    if (chaseLeft <= 0 && !caught) {
      caught = true;
      chasing = false;
      S.money = Math.max(0, S.money - 10);
      save(); sfx.caught();
      banner('Caught. The police took $10. Back home.', 3400);
      refreshUI();
      setTimeout(() => fadeTo(() => enterStage('home')), 900);
    }
  } else {
    // patrol pace
    const pace = Math.sin(elapsed * 0.42) * 3.4;
    police.root.position.x = rg.ox + pace;
    police.root.position.z = -3.4 + Math.cos(elapsed * 0.42) * 0.7;
    police.root.rotation.y = Math.cos(elapsed * 0.42) > 0 ? Math.PI / 2 : -Math.PI / 2;
    animateActor(police, dt, 1.5, elapsed);
    if (!hiding && !caught) {
      policeTimer -= dt;
      if (policeTimer <= 0) {
        chasing = true;
        chaseLeft = 5;
        banner('The police saw you. Run or hide.', 2400);
        sfx.warn();
        refreshUI();
      }
    }
  }
}


/* ---------------- chapter 2 logic ---------------- */
let king = null;
let chaseMonsters = [];
const chase = { falling: false, fallT: 0, grace: 0, caught: 0, splashed: false };
const lagoonState = { lastSafe: null, splashCooldown: 0, sparkleTimer: 2,
  shellShowing: false, shellIdx: 0, shellTimer: 0, shellInput: [], shellWatched: false,
  raceActive: false, raceGate: 0, raceTime: 0, swimmerT: 0, kingText: '', kingTimer: 0 };
const pz = { step: 0, input: [], showing: false, showTimer: 0, showIdx: 0,
             tileCooldown: 0, lastTile: null, watched: false };
let kingHp = 18, kingMaxHp = 18, bossWon = false, bossAttackTimer = 3.6,
    bossWarning = 0, bossRocks = [], kingFlash = 0;
const kingPhase = () => kingHp > 12 ? 1 : kingHp > 6 ? 2 : 3;

function unlockChapter2(showOverlay = true) {
  const first = !S.ch2Unlocked;
  S.ch2Unlocked = true;
  save();
  if (showOverlay && first) {
    setTimeout(() => { $('unlock-screen').classList.remove('hidden'); sfx.good(); }, 1500);
  }
  refreshChapterCards();
  return first;
}
function refreshChapterCards() {
  const ch2 = $('ch2-card'), ch3 = $('ch3-card');
  if (!ch2) return;
  ch2.classList.toggle('locked', !S.ch2Unlocked);
  $('ch2-lock').classList.toggle('hidden', S.ch2Unlocked);
  $('ch2-status').textContent = !S.ch2Unlocked
    ? 'Locked. Open the bank vault to win the golden key.'
    : S.ch2Done ? 'Complete. The Monster King is your friend now. Play again any time.'
    : 'Unlocked with the golden key. The boat is waiting.';
  $('ch2-start-btn').textContent = !S.ch2Unlocked ? 'Locked'
    : S.ch2Done ? 'Play Chapter 2 again' : 'Start Chapter 2';
  $('ch2-start-btn').disabled = !S.ch2Unlocked;
  if (ch3) {
    ch3.classList.toggle('locked', !S.ch2Done);
    $('ch3-status').textContent = S.ch2Done
      ? 'A new lock. A new key is hiding somewhere...'
      : 'Locked. Finish Chapter 2 first.';
  }
  $('ch1-status').textContent = S.bankLooted
    ? 'Complete. Vault opened, golden key won.'
    : S.owned ? 'In progress. Fight, buy land, sneak through the bank.'
    : 'Walk the world and befriend the elephant.';
}
function openChapters() {
  refreshChapterCards();
  $('chapter-screen').classList.remove('hidden');
}
let introReturn = 'chapters';
function sailToIsland() {
  if (!S.ch2Unlocked) {
    toast('Open the bank vault to get the golden key.');
    sfx.warn(); return;
  }
  if (!S.owned) { toast('Get the elephant first. Chapter 2 needs best friends.'); sfx.warn(); return; }
  if (!S.ch2IntroSeen) { showChapter2Intro('home'); return; }
  fadeTo(() => {
    enterStage('island');
    banner('You sailed to the Chapter 2 island. Together.', 3200);
  }, 900);
}
function sailHome() {
  fadeTo(() => {
    enterStage('home');
    player.pos.set(5.2, 0, 7.6);
    player.heading = Math.PI / 2;
    camYaw = Math.PI / 2;
    banner(S.ch2Done
      ? 'You sailed home. Chapter 3 is locked. A new key is hiding somewhere.'
      : 'You sailed home. The boat can take you back any time.', 3600);
    refreshUI();
  }, 900);
}
function showChapter2Intro(from = 'chapters') {
  introReturn = from;
  if (!S.ch2Unlocked) { toast('Chapter 2 is locked. Open the bank vault to win the golden key.'); sfx.warn(); return; }
  if (!S.owned) { toast('Get the elephant first. Chapter 2 needs best friends.'); sfx.warn(); return; }
  $('chapter-screen').classList.add('hidden');
  $('unlock-screen').classList.add('hidden');
  $('title-screen').classList.add('hidden');
  $('ch2-intro').classList.remove('hidden');
}
function beginChapter2() {
  S.ch2IntroSeen = true;
  $('ch2-intro').classList.add('hidden');
  $('title-screen').classList.add('hidden');
  if (!S.name) S.name = 'Friend';
  S.started = true; save();
  fadeTo(() => {
    enterStage('island');
    banner('Chapter 2. The island of the Giant Monster King.', 3600);
  }, 900);
}
function setupTemple() {
  pz.step = 0; pz.input = []; pz.showing = false; pz.watched = false;
  pz.lastTile = null; pz.tileCooldown = 0;
  if (!stageData.tiles) return;
  stageData.tiles.forEach(t => { t.flash = 0; t.mat.emissive.set(0x000000); });
  stageData.statues.forEach(s => { s.glow = 0; s.gemMat.emissiveIntensity = 0.12; });
  stageData.levers.forEach(l => { l.pull = 0; l.pivot.rotation.x = -0.55; });
  stageData.barriers.forEach((b, i) => setBarrier(i, S.ch2Puzzle > i, true));
}
function setBarrier(i, open, instant = false) {
  const b = stageData.barriers[i];
  if (!b) return;
  b.open = open;
  b.wall.visible = !open;
  stageData.colliders = stageData.colliders.filter(c => c.barrier !== i);
  if (!open) b.cols.forEach(c => stageData.colliders.push(c));
  if (open && !instant) {
    particles.burst(V3(0, 2.4, b.wall.position.z), 70, 0xf2c94c, 5, 1.2);
    sfx.good();
  }
}
function solvePuzzle(n) {
  if (S.ch2Puzzle < n) {
    S.ch2Puzzle = n;
    const gain = [0, 50, 75, 100][n];
    S.money += gain;
    save();
    banner(n < 3
      ? `Puzzle ${n} solved. +$${gain}. The golden gate opens.`
      : `Puzzle 3 solved. +$${gain}. The gate opens. Run through it.`, 3600);
    if (n < 3) setBarrier(n - 1, true);
    particles.burst(player.pos.clone().add(V3(0, 1.8, 0)), 60, 0xf2c94c, 4.6, 1.1);
    sfx.coin();
  }
  refreshUI();
}
function puzzleHint() {
  if (S.ch2Puzzle === 0) toast('Hint: the stone tablet shows the order. Sun, then leaf, then wave.', 4200);
  else if (S.ch2Puzzle === 1) toast('Hint: tap Watch the statues, remember the colors, then tap statues in that order.', 4600);
  else if (S.ch2Puzzle === 2) toast('Hint: each number doubles. 2, 4, 8, 16, then double 16.', 4200);
  else toast('All 3 puzzles solved. The gate is open. Run through it.', 3600);
}
function stepOnTile(tile) {
  if (S.ch2Puzzle >= 1) return;
  const want = PUZZLE1_ORDER[pz.step];
  if (tile.kind === want) {
    tile.flash = 0.9; tile.flashColor = 0x2f8f3e;
    beep(620 + pz.step * 160, 0.16, 'sine', 0.07);
    pz.step++;
    if (pz.step >= PUZZLE1_ORDER.length) { pz.step = 0; solvePuzzle(1); }
    else toast(`Right. ${pz.step} of ${PUZZLE1_ORDER.length}. What is next?`, 1800);
  } else {
    tile.flash = 0.9; tile.flashColor = 0xc23b2a;
    sfx.warn();
    pz.step = 0;
    toast('Not that one. No harm done. Start the order again: sun first.', 2800);
  }
  refreshUI();
}
function watchStatues() {
  if (S.ch2Puzzle !== 1 || pz.showing) return;
  pz.showing = true; pz.showIdx = 0; pz.showTimer = 0.55; pz.input = []; pz.watched = true;
  banner(`Watch the statues glow: 0 of ${PUZZLE2_SEQ.length}`, 1600);
}
function tapStatue(statue) {
  if (S.ch2Puzzle !== 1) { toast('The statue hums quietly. Its puzzle is already solved.'); return; }
  if (pz.showing) { toast('Watch first, then tap.'); return; }
  if (!pz.watched) { watchStatues(); return; }
  statue.glow = 0.85;
  beep(440 + statue.i * 140, 0.18, 'triangle', 0.07);
  pz.input.push(statue.i);
  const k = pz.input.length - 1;
  if (pz.input[k] !== PUZZLE2_SEQ[k]) {
    sfx.warn();
    pz.input = [];
    toast('That order is not right. Watch again, then tap slowly.', 3000);
    return;
  }
  if (pz.input.length >= PUZZLE2_SEQ.length) { pz.input = []; solvePuzzle(2); }
  else toast(`Right. ${pz.input.length} of ${PUZZLE2_SEQ.length} statues.`, 1500);
  refreshUI();
}
function pullLever(lever) {
  if (S.ch2Puzzle >= 3) { toast('The lever is already pulled. The door is open.'); return; }
  lever.pull = 1;
  if (lever.value === PUZZLE3_ANSWER) {
    beep(760, 0.2, 'sine', 0.07);
    setTimeout(() => solvePuzzle(3), 450);
  } else {
    sfx.warn();
    toast(`${lever.value} is not next. Think: 2, 4, 8, 16... each one doubles.`, 3200);
  }
}
function updateTemple(dt) {
  if (!stageData.tiles) return;
  // torch flames flicker
  stageData.torches.forEach((t, i) => {
    t.traverse(o => {
      if (o.name === 'flame') {
        const s = 1 + Math.sin(elapsed * 13 + i * 2.1) * 0.16;
        o.scale.set(s, 1 + Math.sin(elapsed * 17 + i) * 0.2, s);
      }
    });
  });
  stageData.tiles.forEach(t => {
    if (t.flash > 0) {
      t.flash -= dt;
      t.mat.emissive.set(t.flashColor);
      t.mat.emissiveIntensity = Math.max(0, t.flash) * 0.85;
    } else t.mat.emissiveIntensity = 0;
  });
  pz.tileCooldown = Math.max(0, pz.tileCooldown - dt);
  if (S.ch2Puzzle < 1 && pz.tileCooldown <= 0) {
    const tile = stageData.tiles.find(t =>
      Math.hypot(player.pos.x - t.x, player.pos.z - t.z) < 1.45);
    if (tile && tile !== pz.lastTile) {
      pz.lastTile = tile;
      pz.tileCooldown = 0.55;
      stepOnTile(tile);
    } else if (!tile) pz.lastTile = null;
  }
  // statue sequence playback
  if (pz.showing) {
    pz.showTimer -= dt;
    if (pz.showTimer <= 0) {
      if (pz.showIdx < PUZZLE2_SEQ.length) {
        const st = stageData.statues[PUZZLE2_SEQ[pz.showIdx]];
        st.glow = 0.8;
        beep(440 + st.i * 140, 0.2, 'triangle', 0.065);
        pz.showIdx++;
        banner(`Watch the statues glow: ${pz.showIdx} of ${PUZZLE2_SEQ.length}`, 1100);
        pz.showTimer = 0.78;
      } else {
        pz.showing = false;
        banner(`Your turn. Tap the statues in that order: 0 of ${PUZZLE2_SEQ.length}`, 2400);
      }
    }
  }
  stageData.statues.forEach(s => {
    s.glow = Math.max(0, s.glow - dt);
    s.gemMat.emissiveIntensity = 0.12 + (s.glow > 0 ? Math.sin(Math.min(1, s.glow / 0.8) * Math.PI) * 2.4 : 0);
  });
  stageData.levers.forEach(l => {
    const target = l.pull > 0 ? 0.55 : -0.55;
    l.pivot.rotation.x = lerp(l.pivot.rotation.x, target, Math.min(1, dt * 7));
    if (l.pull > 0) {
      l.pull -= dt * 0.55;
      if (l.pull <= 0 && !(S.ch2Puzzle >= 3 && l.value === PUZZLE3_ANSWER)) l.pull = 0;
      if (S.ch2Puzzle >= 3 && l.value === PUZZLE3_ANSWER) l.pull = 1;
    }
  });
  if (stageData.doorKey) {
    stageData.doorKey.rotation.y = Math.sin(elapsed * 1.3) * 0.35;
    stageData.doorKey.position.y = 3.6 + Math.sin(elapsed * 2) * 0.08;
  }
  stageData.barriers.forEach(b => {
    if (!b.open) b.mat.opacity = 0.28 + Math.sin(elapsed * 3.2) * 0.09;
  });
  if (stageData.door) {
    const targetX = S.ch2Puzzle >= 3 ? -4.9 : 0;
    stageData.door.position.x = lerp(stageData.door.position.x, targetX, Math.min(1, dt * 1.6));
  }
}
function updateIsland(dt) {
  if (stageData.fallTex) stageData.fallTex.offset.y = -(elapsed * 0.55 % 1);
  if (stageData.keyEmblem) stageData.keyEmblem.rotation.y = Math.sin(elapsed * 1.2) * 0.3;
  stageData.torches.forEach((t, i) => {
    t.traverse(o => {
      if (o.name === 'flame') {
        const s = 1 + Math.sin(elapsed * 13 + i * 2.4) * 0.16;
        o.scale.set(s, 1 + Math.sin(elapsed * 16 + i) * 0.2, s);
      }
    });
  });
  const d = Math.max(0, player.pos.z + 26.4);
  $('objective-text').textContent = d > 3
    ? `Walk to the temple, ${(S.name || 'friend').trim() || 'friend'}. ${Math.floor(d)} m to the door.`
    : 'The temple door. Tap USE to go inside, together.';
}


/* ----- gate chase + Lagoon World logic ----- */
function pearlCount() { return (S.ch2Pearls || []).length; }
function setupChase() {
  chase.falling = false; chase.fallT = 0; chase.grace = 1.6; chase.splashed = false;
  chaseMonsters.forEach((m, i) => {
    m.root.visible = true;
    m.root.position.set([-2.6, 0.4, 3.0][i], 0, 41.5 + i * 1.6);
    m.root.rotation.y = Math.PI;
    m.root.scale.setScalar(1.22);
  });
}
function resetChase() {
  chase.caught++;
  chase.grace = 2.2;
  player.pos.set(0, 0, 34);
  player.heading = Math.PI; camYaw = Math.PI; camSnap = true;
  chaseMonsters.forEach((m, i) => {
    m.root.position.set([-2.6, 0.4, 3.0][i], 0, 41.5 + i * 1.6);
  });
  banner('They caught you. No harm done. Run again, together.', 3000);
  sfx.warn();
  refreshUI();
}
function updateChase(dt) {
  if (stageData.fallTex) stageData.fallTex.offset.y = -(elapsed * 0.55 % 1);
  if (chase.falling) {
    chase.fallT += dt;
    const t = chase.fallT;
    const drop = Math.min(6.1, t * t * 7.5);
    hero.root.position.set(player.pos.x, -drop, player.pos.z - t * 4.6);
    hero.root.rotation.y = Math.PI;
    animateActor(hero, dt, 0, elapsed);
    elephant.root.position.set(player.pos.x - 2.2, -drop * 0.92, player.pos.z - t * 4.2 + 1.2);
    elephant.root.rotation.y = Math.PI;
    animateActor(elephant, dt, 0, elapsed);
    chaseMonsters.forEach((m, i) => {
      const mp = m.root.position;
      mp.z -= dt * 4.4;
      if (mp.z < -39.5) mp.y = -Math.min(6.1, Math.pow((-39.5 - mp.z) * 0.55, 2) * 2.2);
      m.root.rotation.y = Math.PI;
      animateActor(m, dt, 4.4, elapsed + i);
    });
    if (!chase.splashed && drop > 5.6) {
      chase.splashed = true;
      particles.burst(V3(player.pos.x, -5.6, player.pos.z - t * 4.6), 90, 0xbdf3f2, 5.5, 1.2);
      particles.burst(V3(player.pos.x - 2.2, -5.4, player.pos.z - t * 4.2 + 1.2), 70, 0x7fd4ff, 5, 1.1);
      sfx.spray();
      banner('Splash. Lagoon World.', 3000);
    }
    if (t > 1.55 && !transitioning) {
      fadeTo(() => {
        enterStage('lagoon');
        banner('Splash. The monsters splash in too, and everyone laughs. Friends now.', 4600);
        sfx.good();
      }, 900);
    }
    return;
  }
  // reached the cliff edge: fall into Lagoon World
  if (player.pos.z <= -39.2) {
    chase.falling = true; chase.fallT = 0; chase.splashed = false;
    banner('The path ends. You fall... into Lagoon World.', 2600);
    return;
  }
  chase.grace = Math.max(0, chase.grace - dt);
  const offsets = [-1.7, 0.3, 1.9];
  chaseMonsters.forEach((m, i) => {
    const mp = m.root.position;
    const target = V3(player.pos.x + offsets[i], 0, player.pos.z + 0.6);
    const to = target.sub(mp); to.y = 0;
    const dist = to.length();
    if (chase.grace <= 0 && dist > 0.01) {
      // slightly slower than the player's run (5.6), gentle rubber-band
      let speed = [4.9, 4.7, 4.5][i];
      if (dist > 15) speed += 0.45;
      if (dist < 3.6) speed = 4.15;
      mp.add(to.normalize().multiplyScalar(Math.min(dist, speed * dt)));
    }
    m.root.rotation.y = Math.atan2(player.pos.x - mp.x, player.pos.z - mp.z);
    animateActor(m, dt, chase.grace > 0 ? 0 : 4.7, elapsed + i * 1.7);
    if (chase.grace <= 0 && dist < 1.35 && !transitioning) resetChase();
  });
  $('objective-text').textContent =
    `Run. The Chapter 1 monsters are chasing you. ${Math.max(0, Math.floor(player.pos.z + 39))} m to the lagoon.`;
}
function setupLagoon() {
  S.ch2Lagoon = true;
  if (!Array.isArray(S.ch2Pearls)) S.ch2Pearls = [];
  if (!Array.isArray(S.ch2Gold)) S.ch2Gold = [];
  // self-heal older or stuck saves so the museum can never stay locked shut
  S.ch2Challenges = clamp(Math.floor(S.ch2Challenges || 0), 0, 3);
  if (pearlCount() >= 5 && challengesDone() < 1) S.ch2Challenges = 1;
  if (goldCount() >= 10) { S.ch2MuseumDone = true; S.ch2Challenges = 3; }
  if (S.ch2MuseumDone) S.ch2Challenges = 3;
  lagoonState.raceActive = false;
  lagoonState.shellShowing = false;
  lagoonState.deepHintShown = false;
  // Always arrive on the safe south beach, whatever the save said.
  if (!Number.isFinite(player.pos.x) || !Number.isFinite(player.pos.z) ||
      Math.abs(player.pos.x) > 19 || player.pos.z < -22.5 || player.pos.z > 19) {
    player.pos.set(0, 0, 15.5);
  }
  player.velY = 0; player.grounded = true;
  lagoonState.shellWatched = false;
  lagoonState.shellInput = [];
  save();
  setTimeout(() => {
    if (stage !== 'lagoon') return;
    if (challengesDone() < 3) {
      kingSpeech('Muhahahahaha! You will have 3 challenges to complete! ' +
        ['Challenge 1: Pearl Hop!', 'Challenge 2: Shell Memory!', 'Challenge 3: Lagoon Race!'][challengesDone()]);
    } else if (!S.ch2MuseumDone) {
      kingSpeech('Muhahahahaha! My gold is safe in the Friends Trio Museum... or is it?');
    }
  }, 900);
  lagoonState.lastSafe = V3(0, 0, 15.5);
  lagoonState.splashCooldown = 0;
  lagoonState.sparkleTimer = 1.5;
  if (stageData.pearls) stageData.pearls.forEach(p => {
    const got = S.ch2Pearls.includes(p.id);
    p.mesh.visible = !got; p.halo.visible = !got;
  });
  // the Chapter 1 enemies splash in and laugh in the shallows
  const spots = [[-8.5, 7.5], [8.8, 4.5], [-9.5, -4.5]];
  chaseMonsters.forEach((m, i) => {
    m.root.visible = true;
    m.root.position.set(spots[i][0], -0.55, spots[i][1]);
    m.root.rotation.y = Math.atan2(-spots[i][0], -spots[i][1]);
    m.root.scale.setScalar(1.22);
  });
}
function lagoonSafeSpot() {
  const p = player.pos;
  if (lagoonState.raceActive) return true; // swimming the race
  if (challengesDone() >= 1) return true; // Pearl Hop done: wade/swim anywhere, never splash-locked
  if (p.z > 11.5) return true; // south beach
  if (Math.abs(p.x - 11.5) < 2.3 && p.z > -8.5 && p.z < 13.5) return true; // museum boardwalk
  if (p.x > 8.4 && p.z > -9 && p.z < 1) return true; // museum door apron, east shore
  if (Math.hypot(p.x, p.z + 19.5) < 5.4) return true; // turtle island
  if (stageData.padMeshes) return stageData.padMeshes.some(pm =>
    Math.hypot(p.x - pm.group.position.x, p.z - pm.baseZ) < pm.r + 0.3);
  return LAGOON_PADS.some(pad => Math.hypot(p.x - pad.x, p.z - pad.z) < pad.r + 0.25);
}
function updateLagoon(dt) {
  if (stageData.doorGlowMat)
    stageData.doorGlowMat.emissiveIntensity = challengesDone() >= 3 && !S.ch2MuseumDone
      ? 1.5 + Math.sin(elapsed * 5) * 0.8 : 0.45;
  if (stageData.doorArrow) {
    stageData.doorArrow.visible = challengesDone() >= 3 && !S.ch2MuseumDone;
    stageData.doorArrow.position.y = 6.4 + Math.abs(Math.sin(elapsed * 2.6)) * 0.8;
    stageData.doorArrow.rotation.y = elapsed * 1.4;
  }
  if (stageData.fallTex) stageData.fallTex.offset.y = -(elapsed * 0.55 % 1);
  if (stageData.sparkles) stageData.sparkles.forEach((s, i) => {
    const tw = 0.5 + Math.sin(elapsed * 3.4 + i * 1.9) * 0.5;
    s.material.opacity = 0.25 + tw * 0.7;
    s.scale.setScalar(0.7 + tw * 0.8);
  });
  if (stageData.turtle) {
    const head = stageData.turtle.userData.head;
    if (head) {
      head.position.y = 0.85 + Math.sin(elapsed * 1.4) * 0.09;
      head.rotation.y = Math.sin(elapsed * 0.7) * 0.22;
    }
    stageData.turtle.position.y = 0.12 + Math.sin(elapsed * 1.1) * 0.045;
  }
  updateChallenges(dt);
  // laughing monsters bobbing in the shallows
  chaseMonsters.forEach((m, i) => {
    if (lagoonState.raceActive && i === 0) return; // the race swimmer
    m.root.position.y = -0.55 + Math.abs(Math.sin(elapsed * 2.6 + i * 2.1)) * 0.34;
    m.root.rotation.z = Math.sin(elapsed * 2.6 + i * 2.1) * 0.07;
    animateActor(m, dt, 0, elapsed + i * 1.7);
  });
  // pearls bob and glow; collect by hopping to them
  if (stageData.pearls) stageData.pearls.forEach(p => {
    if (!p.mesh.visible) return;
    p.mesh.position.y = 1.25 + Math.sin(elapsed * 2.2 + p.id * 1.6) * 0.16;
    p.mesh.rotation.y += dt * 1.8;
    p.mat.emissiveIntensity = 1.0 + Math.sin(elapsed * 3.6 + p.id) * 0.45;
    if (Math.hypot(player.pos.x - p.x, player.pos.z - p.z) < 1.75) {
      p.mesh.visible = false; p.halo.visible = false;
      if (!S.ch2Pearls.includes(p.id)) S.ch2Pearls.push(p.id);
      save(); sfx.coin();
      particles.burst(V3(p.x, 1.4, p.z), 46, 0xe8d4ff, 4.2, 1.0);
      particles.burst(elephant.root.position.clone().add(V3(0, 2.4, 0)), 30, 0x7fd4ff, 3.6, 0.9);
      elephant.hopY = 0.22;
      if (pearlCount() >= 5) {
        banner('Pearls 5 of 5. Challenge 1 complete.', 3200);
        completeChallenge(1);
      } else {
        banner(`Glowing pearl. Pearls ${pearlCount()} of 5.`, 3000);
      }
      refreshUI();
    }
  });
  // elephant sparkle fountains
  lagoonState.sparkleTimer -= dt;
  if (lagoonState.sparkleTimer <= 0) {
    lagoonState.sparkleTimer = rand(2.4, 4.2);
    if (elephant.root.visible) {
      elephant.hopY = 0.18;
      if (elephant.parts.trunk0) elephant.trunkLift = -0.85;
      particles.spawn(elephant.root.position.clone().add(V3(0, 2.3, -1.2)),
        V3(0, 1, -0.25).normalize(), 30, 0xbdf3f2, 5.5, 0.35, 0.95, -6.5, 0.13);
    }
  }
  if (elephant.hopY > 0) elephant.hopY = Math.max(0, elephant.hopY - dt * 0.9);
  elephant.trunkLift = lerp(elephant.trunkLift || 0, 0, dt * 3);
  // Deep water NEVER teleports the player. The old splash-back sent him
  // to the last safe spot every 1.2 s, so walking forward off the beach
  // during Pearl Hop looked exactly like "I can't move". Now he wades /
  // swims slowly through deep water (speed factor in updatePlayer) and
  // hopping the pads with JUMP is simply the fast way across.
  if (lagoonSafeSpot()) {
    if (player.grounded) lagoonState.lastSafe = player.pos.clone();
    lagoonState.deepHintShown = false;
  } else if (player.grounded && !lagoonState.deepHintShown &&
             challengesDone() < 1 && !lagoonState.raceActive) {
    lagoonState.deepHintShown = true;
    banner('Deep water is slow. Hop the pads with JUMP.', 2600);
    particles.burst(player.pos.clone().add(V3(0, 0.5, 0)), 34, 0xbdf3f2, 3.6, 0.9);
    sfx.spray();
  }
}


/* ----- Lagoon challenges + Friends Trio Museum heist ----- */
function goldCount() { return (S.ch2Gold || []).length; }
function challengesDone() { return S.ch2Challenges || 0; }
const CHALLENGE_NAMES = ['Pearl Hop', 'Shell Memory', 'Lagoon Race'];
function enterMuseum() {
  fadeTo(() => {
    enterStage('museum');
    banner('Friends Trio Museum. Sneak past the guards. Steal the king gold.', 4200);
  }, 900);
}
function kingSpeech(text, speak = true) {
  lagoonState.kingText = text;
  const el = $('king-speech');
  $('king-speech-text').textContent = text;
  el.classList.remove('hidden');
  clearTimeout(lagoonState.kingTimer);
  lagoonState.kingTimer = setTimeout(() => el.classList.add('hidden'), 9000);
  if (speak) {
    try {
      const synth = window.speechSynthesis;
      if (synth) {
        synth.cancel();
        const u = new SpeechSynthesisUtterance(text.replace(/Muhahahahaha/g, 'Moo ha ha ha ha'));
        u.pitch = 0.35; u.rate = 0.88; u.volume = 0.9;
        const v = synth.getVoices().find(v => v.lang && v.lang.startsWith('en'));
        if (v) u.voice = v;
        synth.speak(u);
      }
    } catch (e) { /* voice is a bonus, banner always shows */ }
  }
}
function completeChallenge(n) {
  if (challengesDone() >= n) return;
  S.ch2Challenges = n;
  save(); sfx.good();
  particles.burst(player.pos.clone().add(V3(0, 1.8, 0)), 60, 0xf2c94c, 4.6, 1.1);
  if (n === 1) kingSpeech('Muhahahahaha! Challenge 2! Shell Memory. Watch the 5 shells glow, then tap them in that order!');
  if (n === 2) kingSpeech('Muhahahahaha! Challenge 3! Lagoon Race. Swim through 6 buoy gates before the timer ends!');
  if (n === 3) {
    kingSpeech('Muhahahahaha! You did 3 challenges! But my gold is safe in the Friends Trio Museum... or is it?');
    banner('Challenges 3 of 3. Follow the boardwalk to the glowing museum door. Tap USE there.', 5200);
  }
  refreshUI();
}
function watchShells() {
  if (challengesDone() !== 1) { toast('Shell Memory is Challenge 2. Finish Pearl Hop first.'); return; }
  lagoonState.shellShowing = true;
  lagoonState.shellIdx = 0;
  lagoonState.shellNextAt = performance.now() + 600;
  lagoonState.shellInput = [];
  lagoonState.shellWatched = false;
  banner('Watch the shells glow: 0 of 5', 1600);
}
function tapShell(i) {
  if (challengesDone() !== 1) { toast('Shell Memory is Challenge 2.'); return; }
  if (lagoonState.shellShowing) { toast('Watch first, then tap.'); return; }
  if (!lagoonState.shellWatched) { watchShells(); return; }
  const sh = stageData.shells && stageData.shells[i];
  if (sh) { sh.glow = 1; particles.burst(V3(sh.x, 1, sh.z), 18, 0xf2c94c, 2.6, 0.7); }
  lagoonState.shellInput.push(i);
  const step = lagoonState.shellInput.length;
  if (SHELL_SEQ[step - 1] !== i) {
    sfx.warn();
    banner('Not that shell. Watch again, together.', 2600);
    lagoonState.shellWatched = false;
    lagoonState.shellInput = [];
    setTimeout(() => { if (stage === 'lagoon') watchShells(); }, 1400);
    return;
  }
  sfx.coin();
  banner(`Right shell. ${step} of 5`, 1600);
  if (step >= 5) completeChallenge(2);
  refreshUI();
}
function startRace() {
  if (challengesDone() !== 2) { toast('Lagoon Race is Challenge 3. Finish Shell Memory first.'); return; }
  lagoonState.raceActive = true;
  lagoonState.raceGate = 0;
  lagoonState.raceTime = RACE_TIME;
  lagoonState.swimmerT = 0;
  player.pos.set(0, 0, 13.5);
  player.heading = Math.PI; camYaw = Math.PI; camSnap = true;
  banner('Lagoon Race. Swim through gate 1 of 6. Follow the glowing buoys.', 3400);
  sfx.good();
  refreshUI();
}
function updateChallenges(dt) {
  // moving / sinking pads for Pearl Hop
  if (stageData.padMeshes) stageData.padMeshes.forEach((pm, i) => {
    pm.group.position.x = pm.baseX + Math.sin(elapsed * 0.7 + i * 1.7) * 0.34;
    pm.group.position.y = Math.sin(elapsed * 1.3 + i * 2.1) * 0.07;
  });
  // shells glow
  if (stageData.shells) {
    if (lagoonState.shellShowing) {
      if (performance.now() >= (lagoonState.shellNextAt || 0)) {
        stageData.shells.forEach(sh => { sh.glow = 0; });
        if (lagoonState.shellIdx >= SHELL_SEQ.length) {
          lagoonState.shellShowing = false;
          lagoonState.shellWatched = true;
          banner('Your turn. Tap the shells in that order: 0 of 5', 3000);
        } else {
          const sh = stageData.shells[SHELL_SEQ[lagoonState.shellIdx]];
          sh.glow = 1.6;
          lagoonState.shellIdx++;
          banner(`Watch the shells glow: ${lagoonState.shellIdx} of 5`, 1100);
          sfx.warn();
          lagoonState.shellNextAt = performance.now() + 950;
        }
      }
    }
    stageData.shells.forEach(sh => {
      sh.glow = Math.max(0, (sh.glow || 0) - dt * 1.4);
      sh.mat.emissiveIntensity = 0.12 + sh.glow * 1.5;
      sh.mesh.position.y = 0.42 + sh.glow * 0.22 + Math.sin(elapsed * 2 + sh.id) * 0.03;
    });
  }
  // race gates + swimmer rival
  if (stageData.gates) stageData.gates.forEach((gt, i) => {
    const active = lagoonState.raceActive && i === lagoonState.raceGate;
    gt.mat.emissiveIntensity = active ? 1.4 + Math.sin(elapsed * 6) * 0.7 : 0.15;
    gt.ring.visible = active;
    gt.group.position.y = Math.sin(elapsed * 2 + i * 1.4) * 0.12;
  });
  if (lagoonState.raceActive) {
    lagoonState.raceTime -= dt;
    lagoonState.swimmerT += dt;
    // monster swimmer loops the gates in about 68 seconds
    const swimmer = chaseMonsters[0];
    if (swimmer) {
      const total = RACE_GATES.length;
      const prog = (lagoonState.swimmerT / 68) * total;
      const gi = Math.min(total - 1, Math.floor(prog));
      const from = gi === 0 ? [0, 13.5] : RACE_GATES[gi - 1];
      const to = RACE_GATES[gi];
      const t = clamp(prog - gi, 0, 1);
      swimmer.root.position.set(lerp(from[0], to[0], t), -0.5 + Math.abs(Math.sin(elapsed * 3)) * 0.25, lerp(from[1], to[1], t));
      swimmer.root.rotation.y = Math.atan2(to[0] - from[0], to[1] - from[1]);
    }
    const gate = RACE_GATES[lagoonState.raceGate];
    if (gate && Math.hypot(player.pos.x - gate[0], player.pos.z - gate[1]) < 2.7) {
      lagoonState.raceGate++;
      sfx.coin();
      particles.burst(V3(gate[0], 1.2, gate[1]), 40, 0x7fd4ff, 4, 0.9);
      if (lagoonState.raceGate >= RACE_GATES.length) {
        lagoonState.raceActive = false;
        banner('Race finished. Challenges 3 of 3.', 3400);
        completeChallenge(3);
      } else {
        banner(`Gate ${lagoonState.raceGate} of 6. Next gate glows. ${Math.ceil(lagoonState.raceTime)} seconds left.`, 2400);
      }
      refreshUI();
    } else if (lagoonState.raceTime <= 0) {
      lagoonState.raceActive = false;
      banner('Time up. No harm done. Start the Lagoon Race again, together.', 3400);
      sfx.warn();
      refreshUI();
    }
  }
  // king on his lagoon cliff throne
  if (king && stage === 'lagoon') {
    king.root.visible = true;
    king.root.position.set(12.5, 2.6, -13);
    king.baseY = 2.6;
    king.root.scale.setScalar(1.85);
    king.root.rotation.y = Math.atan2(player.pos.x - 12.5, player.pos.z + 13);
    animateActor(king, dt, 1.2, elapsed);
  }
}

/* ----- FRIENDS TRIO MUSEUM heist ----- */
function buildMuseum() {
  const g = new THREE.Group();
  const colliders = [];
  const hideSpots = [];
  const floor = groundPlane(18, 38, MAT.marble);
  floor.position.set(0, 0, -2.5); g.add(floor);
  const carpet = groundPlane(4.2, 36, std(0x7c2d4e, 0.98, 0, { bumpMap: TEX.fabric, bumpScale: 0.6 }));
  carpet.position.set(0, 0.03, -2.5); g.add(carpet);
  g.add(box(18, 0.2, 38, MAT.cream, 0, 4.7, -2.5, false));
  const wallMat = std(0xe9dfc9, 0.94);
  // outer walls
  g.add(box(0.3, 4.6, 38, wallMat, -9, 2.3, -2.5, false));
  g.add(box(0.3, 4.6, 38, wallMat, 9, 2.3, -2.5, false));
  g.add(box(18, 4.6, 0.3, wallMat, 0, 2.3, -21.5, false));
  g.add(box(7.6, 4.6, 0.3, wallMat, -5.2, 2.3, 16.5, false));
  g.add(box(7.6, 4.6, 0.3, wallMat, 5.2, 2.3, 16.5, false));
  g.add(box(2.8, 1.4, 0.3, wallMat, 0, 3.9, 16.5, false));
  // dividing walls with door gaps
  [2, -8].forEach(z => {
    g.add(box(7.6, 4.6, 0.3, wallMat, -5.2, 2.3, z, false));
    g.add(box(7.6, 4.6, 0.3, wallMat, 5.2, 2.3, z, false));
    g.add(box(2.8, 1.4, 0.3, wallMat, 0, 3.9, z, false));
    [-1.5, 1.5].forEach(x => g.add(cyl(0.16, 0.2, 3.2, MAT.marble, x, 1.6, z, 14)));
  });
  const sign = (text, x, y, z, ry = 0, w = 6.4) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.2),
      new THREE.MeshBasicMaterial({ map: signTex(text, '#2c1e3e', '#f2c94c', 1200, 240) }));
    m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m;
  };
  sign('FRIENDS TRIO MUSEUM', 0, 3.55, 16.3, Math.PI, 8.4);
  sign('ROOM 1: THE BOY', 0, 3.6, 1.8, 0, 5.2);
  sign('ROOM 2: THE ELEPHANT', 0, 3.6, -8.2, 0, 6.2);
  sign('ROOM 3: THE TURTLE', 0, 3.6, -21.3, 0, 6.2);
  sign('ESCAPE TO TURTLE', 0, 3.1, -21.3, 0, 4.6);
  // paintings
  [['BEST FRIENDS', -8.8, 9, Math.PI / 2], ['TEAMWORK', 8.8, 9, -Math.PI / 2],
   ['LAGOON WORLD', -8.8, -3, Math.PI / 2], ['MONSTER KING', 8.8, -3, -Math.PI / 2],
   ['GOLDEN KEY', -8.8, -13, Math.PI / 2], ['THE TRIO', 8.8, -13, -Math.PI / 2]]
    .forEach(([text, x, z, ry]) => {
      g.add(box(0.12, 2.1, 3.1, MAT.gold, x, 2.3, z, false));
      const art = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.85),
        new THREE.MeshBasicMaterial({ map: signTex(text, '#274b63', '#ffe9a8', 900, 600) }));
      art.position.set(x + (x < 0 ? 0.09 : -0.09), 2.3, z); art.rotation.y = ry; g.add(art);
    });
  // display cases to hide behind
  const caseSpots = [[-4.5, 9], [4.5, 6], [-4.5, 4.5], [4.5, -1], [-4.5, -4], [4.5, -6],
                     [-5.5, -11], [5.5, -11], [-5.5, -16], [5.5, -16]];
  caseSpots.forEach(([x, z], i) => {
    const c = new THREE.Group();
    c.add(box(1.7, 0.95, 1.1, MAT.woodDark, 0, 0.48, 0));
    c.add(box(1.6, 0.85, 1.0, MAT.glass, 0, 1.38, 0, false));
    c.add(sph(0.3, std([0xf2c94c, 0xef7aa8, 0x4a90d9, 0x57b368][i % 4], 0.35), 0, 1.3, 0, 1, 0.85, 1));
    c.position.set(x, 0, z); g.add(c);
    colliders.push({ x, z, r: 1.15 });
    hideSpots.push({ x, z, r: 1.25 });
  });
  // trio statues on plinths
  const stone = std(0xb9b2a4, 0.92, 0, { bumpMap: TEX.stone, bumpScale: 0.7 });
  function plinth(x, z) {
    g.add(box(1.9, 0.85, 1.9, MAT.marble, x, 0.43, z));
    colliders.push({ x, z, r: 1.3 });
    hideSpots.push({ x, z, r: 1.45 });
  }
  // boy statue, room 1
  plinth(0, 11.5);
  const boy = new THREE.Group();
  boy.add(cyl(0.3, 0.36, 0.75, stone, 0, 0.38, 0, 16));
  boy.add(sph(0.3, stone, 0, 1.02, 0));
  [-1, 1].forEach(side => {
    const arm = cyl(0.09, 0.08, 0.62, stone, side * 0.42, 0.55, 0, 10);
    arm.rotation.z = side * 0.5; boy.add(arm);
  });
  boy.position.set(0, 0.85, 11.5); g.add(boy);
  // elephant statue, room 2
  plinth(0, -3);
  const ele = cloneAsset('elephant');
  ele.traverse(o => { if (o.isMesh) o.material = stone; });
  ele.scale.setScalar(0.52); ele.position.set(0, 0.85, -3); ele.rotation.y = 0.4;
  g.add(ele);
  // turtle statue, room 3, gold hidden behind it
  plinth(0, -13.5);
  const tur = turtleMesh();
  tur.traverse(o => { if (o.isMesh) o.material = stone; });
  tur.scale.setScalar(0.52); tur.position.set(0, 0.85, -13.5);
  g.add(tur);
  sign('THE FRIENDS TRIO', 0, 2.9, -12.2, 0, 4.8);
  // king's hidden gold vault behind the trio statue
  const vault = cloneAsset('vault');
  vault.scale.setScalar(0.95); vault.position.set(0, 0, -19.6);
  g.add(vault);
  colliders.push({ x: 0, z: -19.6, r: 2.1 });
  hideSpots.push({ x: 0, z: -19.6, r: 2.2 });
  sign("KING'S GOLD", 0, 3.9, -18.2, 0, 4.2);
  const goldBars = [];
  for (let i = 0; i < 10; i++) {
    const row = i < 5 ? 0 : 1;
    const x = -2.6 + (i % 5) * 1.3;
    const z = -16.9 - row * 1.15;
    const bar = new THREE.Group();
    bar.add(box(0.62, 0.2, 0.34, MAT.gold, 0, 0.1, 0));
    bar.add(box(0.48, 0.18, 0.28, MAT.gold, 0, 0.29, 0));
    bar.position.set(x, 0.05, z);
    bar.rotation.y = (i % 3) * 0.35;
    g.add(bar);
    goldBars.push({ id: i, x, z, mesh: bar });
  }
  // guard vision cones
  const cones = [0, 1].map(() => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(3.1, 7, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xf2c94c, transparent: true, opacity: 0.16,
        side: THREE.DoubleSide, depthWrite: false }));
    cone.rotation.x = -Math.PI / 2;
    const holder = new THREE.Group();
    cone.position.set(0, 0, 3.5);
    holder.add(cone);
    holder.position.y = 1.15;
    g.add(holder);
    return holder;
  });
  // lamps
  [12, 6, -3, -11, -17].forEach(z => {
    g.add(cyl(0.03, 0.03, 0.6, MAT.black, 0, 4.35, z, 8));
    g.add(sph(0.17, new THREE.MeshBasicMaterial({ color: 0xffe9b0 }), 0, 4.0, z));
  });
  return { group: g, colliders, hideSpots, goldBars, cones,
           bounds: { x0: -8.4, x1: 8.4, z0: -20.9, z1: 15.9 },
           spawn: V3(0, 0, 14), heading: Math.PI };
}
const museumState = { grace: 0, guardT: [0, 2.2], caught: 0 };
function setupMuseum() {
  if (!Array.isArray(S.ch2Gold)) S.ch2Gold = [];
  museumState.grace = 1.6;
  if (stageData.goldBars) stageData.goldBars.forEach(b => {
    b.mesh.visible = !S.ch2Gold.includes(b.id);
  });
  chaseMonsters.forEach((m, i) => {
    m.root.visible = i < 2;
    m.root.scale.setScalar(1.15);
    if (i === 0) m.root.position.set(-4, 0, 7);
    if (i === 1) m.root.position.set(4, 0, -3.5);
  });
}
function museumRoomSpawn() {
  if (player.pos.z > 2) return V3(0, 0, 13.5);
  if (player.pos.z > -8) return V3(0, 0, 0.6);
  return V3(0, 0, -9.6);
}
function guardSeesPlayer(guard) {
  const gp = guard.root.position;
  const dx = player.pos.x - gp.x, dz = player.pos.z - gp.z;
  const dist = Math.hypot(dx, dz);
  if (dist > 7.2) return false;
  if (dist < 1.5) return true;
  const facing = guard.root.rotation.y;
  const fx = Math.sin(facing), fz = Math.cos(facing);
  const dot = (dx * fx + dz * fz) / dist;
  if (dot < 0.62) return false;
  // hiding behind an exhibit blocks the view
  for (const h of stageData.hideSpots || []) {
    const t = clamp(((h.x - gp.x) * dx + (h.z - gp.z) * dz) / (dist * dist), 0, 1);
    const px = gp.x + dx * t, pz2 = gp.z + dz * t;
    if (t > 0.08 && t < 0.92 && Math.hypot(h.x - px, h.z - pz2) < h.r) return false;
  }
  return true;
}
function updateMuseum(dt) {
  museumState.grace = Math.max(0, museumState.grace - dt);
  const paths = [
    { z: 7, x0: -4.6, x1: 4.6, speed: 0.32 },
    { z: -3.5, x0: 4.6, x1: -4.6, speed: 0.28 }
  ];
  paths.forEach((path, i) => {
    const guard = chaseMonsters[i];
    if (!guard) return;
    museumState.guardT[i] += dt * path.speed;
    const cycle = museumState.guardT[i] % 2;
    const t = cycle < 1 ? cycle : 2 - cycle;
    const dir = cycle < 1 ? 1 : -1;
    const x = lerp(path.x0, path.x1, t);
    guard.root.position.set(x, 0, path.z);
    guard.root.rotation.y = Math.atan2((path.x1 - path.x0) * dir, 0);
    animateActor(guard, dt, 2.2, elapsed + i * 2);
    const cone = stageData.cones && stageData.cones[i];
    if (cone) {
      cone.position.set(x, 1.15, path.z);
      cone.rotation.y = guard.root.rotation.y;
    }
    if (museumState.grace <= 0 && !transitioning && guardSeesPlayer(guard)) {
      museumState.caught++;
      museumState.grace = 2.2;
      const back = museumRoomSpawn();
      player.pos.set(back.x, 0, back.z);
      player.heading = Math.PI; camYaw = Math.PI; camSnap = true;
      banner('The guard saw you. Back to the room start. Hide behind exhibits.', 3400);
      sfx.warn();
      refreshUI();
    }
  });
  if (stageData.goldBars) stageData.goldBars.forEach(b => {
    if (!b.mesh.visible) return;
    b.mesh.rotation.y += dt * 1.6;
    b.mesh.position.y = 0.05 + Math.sin(elapsed * 2.4 + b.id) * 0.05;
    if (Math.hypot(player.pos.x - b.x, player.pos.z - b.z) < 1.55) {
      b.mesh.visible = false;
      if (!S.ch2Gold.includes(b.id)) {
        S.ch2Gold.push(b.id);
        S.money += 50;
      }
      save(); sfx.coin();
      particles.burst(V3(b.x, 0.9, b.z), 42, 0xf2c94c, 3.8, 0.95);
      banner(goldCount() >= 10
        ? 'Gold 10 of 10. Escape out the back to the turtle.'
        : `King's gold. Gold ${goldCount()} of 10. Plus $50.`, 2800);
      refreshUI();
    }
  });
}


/* ----- boss: the Giant Monster King ----- */
function setupBoss() {
  hearts = 3;
  kingMaxHp = 18; kingHp = kingMaxHp;
  bossWon = false;
  bossAttackTimer = 3.8;
  bossWarning = 0;
  bossRocks.forEach(r => scene.remove(r.mesh));
  bossRocks = [];
  if (king) king.root.visible = true;
}
function kingPos() {
  const speed = [0, 0.5, 0.74, 1.0][kingPhase()];
  const x = Math.sin(elapsed * speed) * 4.6;
  return V3(x, 2.15, -11.6);
}
function isAimedKing() {
  if (!king || bossWon) return false;
  const eye = V3(player.pos.x, 1.62, player.pos.z);
  const target = kingPos().add(V3(0, 4.4, 0));
  const to = target.sub(eye).normalize();
  return aimDirection().angleTo(to) < (isTouch ? 0.4 : 0.28);
}
function sprayBoss() {
  if (bossWon || sprayCooldown > 0 || transitioning) return;
  sprayCooldown = 0.42;
  sfx.spray();
  elephant.hopY = 0.22;
  if (elephant.parts.trunk0) elephant.trunkLift = -0.85;
  const origin = elephant.root.position.clone().add(V3(0, 1.9, -1.5));
  const dir = aimDirection();
  particles.spawn(origin, dir, 52, 0x7fd4ff, 19, 0.16, 0.95, -3.5, 0.16);
  particles.spawn(origin, dir, 20, 0xd8f4ff, 14, 0.3, 0.8, -3, 0.13);
  if (isAimedKing()) {
    kingHp--;
    kingFlash = 0.28;
    const kp = kingPos().add(V3(0, 4.4, 0));
    particles.burst(kp, 30, 0xbfe8ff, 4.4, 0.8);
    if (kingHp <= 0) winBoss();
    else {
      if (kingHp === 12) { hearts = 3; banner('The king is getting faster. Hearts back to 3. Keep moving.', 2600); }
      if (kingHp === 6) { hearts = 3; banner('Almost there. Hearts back to 3. Best friends, together.', 2600); }
      refreshUI();
    }
  }
}
function launchRocks() {
  const from = kingPos().add(V3(0, 5.4, 0));
  const count = [0, 3, 5, 7][kingPhase()];
  for (let i = 0; i < count; i++) {
    const off = (i - (count - 1) / 2) * 1.55;
    const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(0.3, 0.46), 0), MAT.stone);
    mesh.castShadow = true;
    mesh.position.copy(from).add(V3(off * 0.35, rand(0, 0.5), 0));
    scene.add(mesh);
    bossRocks.push({ mesh, from: mesh.position.clone(),
      to: V3(player.pos.x + off, 1.2, player.pos.z), t: 0,
      dur: [0, 1.22, 1.02, 0.85][kingPhase()], spin: rand(2, 5) });
  }
  sfx.warn();
}
function hurtPlayerBoss() {
  hearts--;
  sfx.hurt();
  $('hurt').style.opacity = '1';
  setTimeout(() => { $('hurt').style.opacity = '0'; }, 260);
  if (hearts <= 0) {
    hearts = 3;
    banner('Ouch. Hearts back to 3. The king waits. Try again, together.', 3200);
  } else {
    toast(`A rock hit you. ${hearts} heart${hearts === 1 ? '' : 's'} left. Strafe to dodge.`);
  }
  refreshUI();
}
function winBoss() {
  bossWon = true;
  const firstWin = !S.ch2Done;
  S.ch2Done = true;
  const gain = firstWin ? 750 : 250;
  S.money += gain;
  save();
  const kp = kingPos().add(V3(0, 4.6, 0));
  particles.burst(kp, 110, 0xf2c94c, 6.5, 1.4);
  particles.burst(kp, 60, 0xffffff, 4.6, 1.1);
  particles.burst(player.pos.clone().add(V3(0, 2, 0)), 70, 0x8ee6a0, 5, 1.2);
  sfx.coin();
  banner(`The Giant Monster King is soaked. +$${gain}. Chapter 2 complete.`, 4200);
  $('ch2-complete-text').textContent =
    `The king shakes off the water and laughs. "Best friends win," he says. ` +
    `He gives ${((S.name || 'you').trim() || 'you')} and the elephant $${gain} of treasure. ` +
    `Chapter 3 is locked... a new key is hiding somewhere.`;
  refreshChapterCards();
  refreshUI();
  setTimeout(() => { if (stage === 'boss') { $('toast').classList.add('hidden'); $('ch2-complete').classList.remove('hidden'); } }, 2200);
}
function updateBoss(dt) {
  sprayCooldown = Math.max(0, sprayCooldown - dt);
  if (elephant.hopY > 0) elephant.hopY = Math.max(0, elephant.hopY - dt * 0.9);
  elephant.trunkLift = lerp(elephant.trunkLift || 0, 0, dt * 3);
  const eTarget = V3(player.pos.x - 1.55, 0, player.pos.z - 3.0);
  const eDist = eTarget.distanceTo(elephant.root.position);
  elephant.root.position.lerp(eTarget, Math.min(1, dt * 3.4));
  elephant.root.rotation.y = Math.PI - 0.28;
  animateActor(elephant, dt, clamp(eDist * 1.8, 0, 4.6), elapsed);
  stageData.torches.forEach((t, i) => {
    t.traverse(o => {
      if (o.name === 'flame') {
        const s = 1 + Math.sin(elapsed * 13 + i * 1.7) * 0.16;
        o.scale.set(s, 1 + Math.sin(elapsed * 16 + i) * 0.2, s);
      }
    });
  });
  if (!king) return;
  const kp = kingPos();
  king.root.position.copy(kp);
  king.baseY = kp.y;
  const baseScale = 2.55;
  kingFlash = Math.max(0, kingFlash - dt);
  const pulse = bossWarning > 0 ? Math.sin(elapsed * 24) * 0.045 : 0;
  king.root.scale.setScalar(baseScale * (1 + pulse + kingFlash * 0.35));
  king.root.rotation.y = Math.atan2(player.pos.x - kp.x, player.pos.z - kp.z);
  animateActor(king, dt, bossWon ? 0 : 2.0, elapsed);
  if (bossWon) return;
  if (bossWarning > 0) {
    bossWarning -= dt;
    if (bossWarning <= 0) {
      launchRocks();
      bossAttackTimer = [0, 3.9, 3.1, 2.5][kingPhase()];
    }
  } else {
    bossAttackTimer -= dt;
    if (bossAttackTimer <= 0) {
      bossWarning = 1.05;
      banner('Rocks coming. Move to dodge.', 1200);
      sfx.warn();
    }
  }
  for (let i = bossRocks.length - 1; i >= 0; i--) {
    const r = bossRocks[i];
    r.t += dt / r.dur;
    const t = Math.min(1, r.t);
    r.mesh.position.lerpVectors(r.from, r.to, t);
    r.mesh.position.y += Math.sin(t * Math.PI) * 2.6;
    r.mesh.rotation.x += dt * r.spin;
    r.mesh.rotation.z += dt * r.spin * 0.7;
    if (r.t >= 1) {
      scene.remove(r.mesh);
      bossRocks.splice(i, 1);
      if (Math.abs(player.pos.x - r.to.x) < 0.66 && Math.abs(player.pos.z - r.to.z) < 0.95) hurtPlayerBoss();
      else particles.burst(r.to, 10, 0x9a8f7a, 2.4, 0.5);
    }
  }
  $('crosshair').classList.toggle('aimed', isAimedKing());
}


/* ---------------- movement + collision ---------------- */
function collide(pos) {
  const b = stage === 'bank'
    ? (() => { const rg = stageData.roomGroups[bankRoom];
        return { x0: rg.ox - rg.W / 2 + 0.55, x1: rg.ox + rg.W / 2 - 0.55, z0: -rg.D / 2 + 0.55, z1: rg.D / 2 - 0.55 }; })()
    : stageData.bounds;
  // Multi-pass push-out: spawning inside a collider (statue, museum,
  // throne) or being pushed into a second one must never wedge the
  // player. Bounds clamp runs last so push-out can't leave the stage.
  for (let pass = 0; pass < 3; pass++) {
    (stageData.colliders || []).forEach(c => {
      const dx = pos.x - c.x, dz = pos.z - c.z;
      const d2 = dx * dx + dz * dz, min = c.r + player.radius;
      if (d2 < min * min) {
        if (d2 <= 0.0001) { pos.x = c.x + min; pos.z = c.z; return; }
        const d = Math.sqrt(d2);
        pos.x = c.x + dx / d * min;
        pos.z = c.z + dz / d * min;
      }
    });
  }
  pos.x = clamp(pos.x, b.x0, b.x1);
  pos.z = clamp(pos.z, b.z0, b.z1);
}
function updatePlayer(dt) {
  if (!Number.isFinite(player.pos.x) || !Number.isFinite(player.pos.z)) {
    player.pos.copy(stageData.spawn); player.velY = 0; player.grounded = true;
  }
  if (stage !== 'bank') hiding = false;
  if (chase.falling && stage === 'chase') { player.speed = 0; return; }
  let ix = input.x, iy = input.y;
  const k = input.keys;
  if (k['arrowleft'] || k['a']) ix -= 1;
  if (k['arrowright'] || k['d']) ix += 1;
  if (k['arrowup'] || k['w']) iy -= 1;
  if (k['arrowdown'] || k['s']) iy += 1;
  const mag = Math.hypot(ix, iy);
  if (mag > 1) { ix /= mag; iy /= mag; }
  const running = k['shift'] ? 1.55 : 1;

  if (stage === 'fight' || stage === 'boss') {
    // FULL movement around the arena: joystick / WASD move relative to
    // where you are looking; drag (or arrow keys) aims the crosshair.
    let mx = input.x, my = input.y;
    if (k['a']) mx -= 1;
    if (k['d']) mx += 1;
    if (k['w']) my -= 1;
    if (k['s']) my += 1;
    const mm = Math.hypot(mx, my);
    if (mm > 1) { mx /= mm; my /= mm; }
    const fwd = V3(Math.sin(lookYaw), 0, Math.cos(lookYaw));
    const right = V3(-fwd.z, 0, fwd.x);
    const move = fwd.multiplyScalar(-my).add(right.multiplyScalar(mx));
    const spd = 6.2 * running;
    player.pos.add(move.multiplyScalar(spd * dt));
    if (stage === 'boss') {
      player.pos.x = clamp(player.pos.x, -9.4, 9.4);
      player.pos.z = clamp(player.pos.z, -0.5, 13);
    } else {
      player.pos.x = clamp(player.pos.x, -11, 11);
      player.pos.z = clamp(player.pos.z, -3.2, 13.5);
    }
    if (k['arrowleft']) lookYaw += dt * 1.7;
    if (k['arrowright']) lookYaw -= dt * 1.7;
    if (k['arrowup']) lookPitch = clamp(lookPitch + dt * 1.2, -0.55, 0.65);
    if (k['arrowdown']) lookPitch = clamp(lookPitch - dt * 1.2, -0.55, 0.65);
    player.speed = Math.min(1, mm) * spd;
    player.heading = lookYaw;
    updateGravity(dt);
    return;
  }
  const yaw = isFP() ? lookYaw : camYaw;
  const fwd = V3(Math.sin(yaw), 0, Math.cos(yaw));
  const right = V3(fwd.z, 0, -fwd.x).multiplyScalar(-1);
  // input.y: -1 = push forward (joystick up / W). Forward on screen = -fwd when heading PI... 
  // fwd points where the character faces; screen-forward is fwd.
  const move = V3(0, 0, 0)
    .add(fwd.clone().multiplyScalar(-iy))
    .add(right.multiplyScalar(ix));
  const moveMag = Math.min(1, Math.hypot(ix, iy));
  const deepWater = stage === 'lagoon' && challengesDone() < 1 &&
    !lagoonState.raceActive && player.grounded && !lagoonSafeSpot();
  const speed = (stage === 'lagoon' && lagoonState.raceActive ? 7.4 : isFP() ? 4.6 : 5.6) *
    running * (hiding ? 0 : 1) * (deepWater ? 0.52 : 1);
  if (moveMag > 0.08 && move.lengthSq() > 0.0001) {
    move.normalize().multiplyScalar(speed * moveMag * dt);
    player.pos.add(move);
    if (!isFP()) {
      const targetHeading = Math.atan2(move.x, move.z);
      let diff = targetHeading - player.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.heading += diff * Math.min(1, dt * 11);
    }
    player.speed = speed * moveMag;
  } else {
    player.speed = lerp(player.speed, 0, dt * 9);
  }
  updateGravity(dt);
  collide(player.pos);
  if (hero) {
    hero.baseY = player.pos.y;
    hero.root.position.set(player.pos.x, player.pos.y, player.pos.z);
    hero.root.rotation.y = player.heading;
    animateActor(hero, dt, player.speed, elapsed);
  }
  // elephant follows its friend
  if (S.owned && elephant.root.visible && stage !== 'fight' && stage !== 'boss' && stage !== 'shop') {
    const back = V3(player.pos.x - Math.sin(player.heading) * 3.6 + Math.cos(player.heading) * 2.5, 0,
                    player.pos.z - Math.cos(player.heading) * 3.6 - Math.sin(player.heading) * 2.5);
    const d = back.clone().sub(elephant.root.position); d.y = 0;
    const dist = d.length();
    if (dist > 0.35) {
      const step = Math.min(dist, dt * (2.2 + dist * 1.15));
      elephant.root.position.add(d.normalize().multiplyScalar(step));
      elephant.root.rotation.y = Math.atan2(d.x, d.z);
      animateActor(elephant, dt, clamp(dist * 1.6, 0, 4.4), elapsed);
    } else {
      animateActor(elephant, dt, 0, elapsed);
    }
  } else if (elephant.root.visible && stage === 'shop') {
    animateActor(elephant, dt, 0, elapsed);
  }
  // owned pets travel with you between chapters too
  if (['island', 'lagoon', 'chase', 'world', 'museum'].includes(stage)) {
    Object.entries(petActors).forEach(([pet, a]) => {
      if (!a.root.visible) return;
      const off = PET_OFFSETS[pet];
      a.baseY = PET_FLY_Y[pet] || 0;
      const target = V3(player.pos.x + off[0], a.baseY, player.pos.z + off[1]);
      a.root.position.lerp(target, Math.min(1, dt * 2.6));
      a.root.rotation.y = player.heading;
    });
  }
  Object.values(petActors).forEach(a => {
    if (a.root.visible) animateActor(a, dt, 0, elapsed);
  });
}
function updateWorld(dt) {
  const dist = 38 - player.pos.z;
  $('progress-fill').style.width = (clamp(dist / 44, 0, 1) * 100) + '%';
  $('progress-label').textContent = `${Math.max(0, Math.floor(dist))} m`;
  $('objective-text').textContent = (dist >= 16 && dist < 30)
    ? 'Field ahead. Keep walking.' : objectiveText();
  if (dist >= 30 && !fieldAnnounced) {
    fieldAnnounced = true;
    banner('The soccer field. The pet shop is just past it.', 3000);
    sfx.good();
  }
  if (stageData.windmill) stageData.windmill.rotation.z += dt * 0.85;
  if (player.pos.z <= -6.4 && !transitioning) {
    fadeTo(() => enterStage('shop'), 900);
  }
}

/* ---------------- camera ---------------- */
function updateCamera(dt) {
  if (stage === 'title') {
    const t = elapsed * 0.09;
    camera.position.set(Math.sin(t) * 9.5, 3.1 + Math.sin(elapsed * 0.24) * 0.5, 30 + Math.cos(t) * 9.5);
    camera.lookAt(0.8, 1.25, 30.5);
    if (hero) {
      hero.root.visible = true;
      hero.root.position.set(-0.6, 0, 30.5);
      hero.root.rotation.y = 2.75;
      animateActor(hero, dt, 0, elapsed);
    }
    if (elephant) animateActor(elephant, dt, 0, elapsed);
    return;
  }
  if (isFP()) {
    const bobY = player.speed > 0.4 ? Math.sin(elapsed * 9.5) * 0.035 : 0;
    const eyeH = (stage === 'fight' || stage === 'boss') ? 1.62 : 1.42;
    camera.position.set(player.pos.x, eyeH + bobY + player.pos.y, player.pos.z);
    const dir = aimDirection();
    camera.lookAt(camera.position.clone().add(dir));
    indoorLight.position.set(player.pos.x, 3.6, player.pos.z);
    sun.position.set(player.pos.x + 34, 46, player.pos.z - 30);
    sun.target.position.copy(player.pos);
    return;
  }
  // third person with smoothing + inertia
  const back = V3(Math.sin(camYaw), 0, Math.cos(camYaw)).multiplyScalar(-camDist);
  const desired = V3(player.pos.x + back.x, 2.75 + camPitch * 4.2, player.pos.z + back.z);
  desired.y = Math.max(1.15, desired.y);
  if (stage === 'shop' || stage === 'inside' || stage === 'temple') {
    const b = stageData.bounds;
    desired.x = clamp(desired.x, b.x0 - 0.4, b.x1 + 0.4);
    desired.z = clamp(desired.z, b.z0 - 0.4, b.z1 + 0.4);
    desired.y = Math.min(desired.y, stage === 'inside' ? 2.25 : stage === 'temple' ? 4.6 : 2.7);
  }
  camera.position.lerp(desired, camSnap ? 1 : Math.min(1, dt * 5.2));
  camSnap = false;
  const look = V3(player.pos.x, 1.45 + player.pos.y, player.pos.z);
  camera.lookAt(look);
  indoorLight.position.set(player.pos.x, 3.7, player.pos.z);
  // sun shadow follows the player
  sun.position.set(player.pos.x + 34, 46, player.pos.z - 30);
  sun.target.position.copy(player.pos);
}

/* ---------------- main loop: fixed timestep ---------------- */
const STEP = 1 / 60;
let accumulator = 0, lastTime = performance.now();
function simulate(dt) {
  elapsed += dt;
  if (dragId === null && stage !== 'title' &&
      (Math.abs(camVelYaw) > 0.02 || Math.abs(camVelPitch) > 0.02)) {
    if (isFP()) {
      lookYaw += camVelYaw * dt;
      lookPitch = clamp(lookPitch + camVelPitch * dt, -0.55, 0.6);
    } else {
      camYaw += camVelYaw * dt;
      camPitch = clamp(camPitch + camVelPitch * dt, -0.12, 0.85);
    }
    const decay = Math.exp(-5.5 * dt);
    camVelYaw *= decay; camVelPitch *= decay;
  }
  if (stage !== 'title') {
    updatePlayer(dt);
    // A throw in stage logic must never freeze movement frame after frame.
    try {
      if (stage === 'world') updateWorld(dt);
      if (stage === 'fight') updateFight(dt);
      if (stage === 'bank') updateBank(dt);
      if (stage === 'island') updateIsland(dt);
      if (stage === 'temple') updateTemple(dt);
      if (stage === 'boss') updateBoss(dt);
      if (stage === 'chase') updateChase(dt);
      if (stage === 'lagoon') updateLagoon(dt);
      if (stage === 'museum') updateMuseum(dt);
    } catch (e) { if (!simulate._errLogged) { simulate._errLogged = true; console.error(e); } }
    // interact prompt
    const it = currentInteract();
    const prompt = $('prompt');
    if (it) {
      $('prompt-text').textContent = it.label;
      prompt.classList.remove('hidden');
    } else prompt.classList.add('hidden');
    if (['bank','shop','home','temple','boss','chase','lagoon','museum'].includes(stage)) {
      $('objective-text').textContent = objectiveText();
    }
  }
  particles.update(dt);
  if (bannerTimer > 0) { bannerTimer -= dt; if (bannerTimer <= 0) $('banner').classList.add('hidden'); }
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) $('toast').classList.remove('show');
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  // Watchdogs: no state may lock the player forever.
  if (transitioning && now - transitionStartedAt > 3500) {
    transitioning = false;
    $('fade').style.opacity = '0';
  }
  if (chase.falling && stage !== 'chase') chase.falling = false;
  let dt = (now - lastTime) / 1000;
  lastTime = now;
  dt = Math.min(dt, 0.1);
  accumulator += dt;
  while (accumulator >= STEP) {
    simulate(STEP);
    accumulator -= STEP;
  }
  TEX.waterBump.offset.set((elapsed * 0.016) % 1, (elapsed * 0.011) % 1);
  updateCamera(dt);
  renderer.render(scene, camera);
  fpsCount++; fpsTimer += dt;
  if (fpsTimer >= 1) { fpsValue = fpsCount; fpsCount = 0; fpsTimer = 0; }
}

/* ---------------- input: keyboard, joystick, drag-look ---------------- */
addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  input.keys[key] = true;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  if (key === ' ') { if (stage !== 'title') doJump(); }
  if (key === 'enter' || key === 'f') { if (stage !== 'title') doAction(); }
  if (key === 'e') doAction();
  if (key === 'j') doJump();
  if (key === 'escape') {
    $('map-screen').classList.add('hidden');
    $('menu-screen').classList.add('hidden');
    $('chapter-screen').classList.add('hidden');
    $('restart-screen').classList.add('hidden');
  }
});
addEventListener('keyup', e => { input.keys[e.key.toLowerCase()] = false; });

const joy = $('joy'), joyKnob = $('joy-knob');
let joyId = null;        // pointerId (mouse/pen) or 't'+touch.identifier
let joyCenter = null;    // captured at touch-down: layout shifts can't skew it
function joySet(dx, dy) {
  const r = Math.max(38, joy.offsetWidth * 0.34), mag = Math.hypot(dx, dy);
  const cl = mag > r ? r / mag : 1;
  joyKnob.style.transform = `translate(calc(-50% + ${dx * cl}px), calc(-50% + ${dy * cl}px))`;
  input.x = clamp(dx / r, -1, 1);
  input.y = clamp(dy / r, -1, 1);
  if (Math.hypot(input.x, input.y) < 0.08) { input.x = 0; input.y = 0; }
}
function joyStart(id, clientX, clientY) {
  // Always take over with the newest touch. If an earlier touch ended
  // without up/cancel reaching us (iOS does this), a stale id used to
  // make the joystick dead forever: "I can't move!"
  const rect = joy.getBoundingClientRect();
  joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  joyId = id;
  input.joyActive = true;
  joySet(clientX - joyCenter.x, clientY - joyCenter.y);
}
function joyMoveTo(clientX, clientY) {
  if (!joyCenter) return;
  joySet(clientX - joyCenter.x, clientY - joyCenter.y);
}
function joyStop() {
  joyId = null; joyCenter = null;
  input.joyActive = false; input.x = 0; input.y = 0;
  joyKnob.style.transform = 'translate(-50%, -50%)';
}
/* Touch path (real iPad Safari): raw touch events, tracked by identifier,
   independent of pointer-capture quirks. preventDefault stops scroll,
   double-tap zoom and the 300 ms click delay on the joystick. */
joy.addEventListener('touchstart', e => {
  const t = e.changedTouches[0];
  joyStart('t' + t.identifier, t.clientX, t.clientY);
  e.preventDefault();
}, { passive: false });
joy.addEventListener('touchmove', e => {
  for (const t of e.changedTouches) {
    if ('t' + t.identifier === joyId) joyMoveTo(t.clientX, t.clientY);
  }
  e.preventDefault();
}, { passive: false });
const joyTouchEnd = e => {
  for (const t of e.changedTouches) {
    if ('t' + t.identifier === joyId) joyStop();
  }
};
joy.addEventListener('touchend', joyTouchEnd);
joy.addEventListener('touchcancel', joyTouchEnd);
addEventListener('touchend', joyTouchEnd);
addEventListener('touchcancel', joyTouchEnd);
/* Pointer path for mouse/pen (touch pointers are handled above so the
   two systems never fight over input.x/input.y). */
joy.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') return;
  joyStart(e.pointerId, e.clientX, e.clientY);
  try { joy.setPointerCapture(e.pointerId); } catch (err) {}
  e.preventDefault();
});
const joyPointerMove = e => {
  if (e.pointerId !== joyId) return;
  joyMoveTo(e.clientX, e.clientY);
  e.preventDefault();
};
joy.addEventListener('pointermove', joyPointerMove);
addEventListener('pointermove', joyPointerMove);
const joyEnd = e => { if (e.pointerId === joyId) joyStop(); };
joy.addEventListener('pointerup', joyEnd);
joy.addEventListener('pointercancel', joyEnd);
joy.addEventListener('lostpointercapture', joyEnd);
addEventListener('pointerup', joyEnd);
addEventListener('pointercancel', joyEnd);

/* Drag-look: listen on the window so touches over HUD chrome (banner,
   vignette, objective) still rotate the camera. Touches that start on a
   real control (button, input, joystick, menus, action bar) are left alone,
   so joystick + button + drag-look all work at the same time. */
let dragId = null, dragX = 0, dragY = 0, dragTouch = false, camVelYaw = 0, camVelPitch = 0, dragT = 0;
const isControlTarget = t => t && t.closest &&
  t.closest('button, input, #joy, #action-bar, #prompt, #title-screen, .overlay, a');
addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && !isTouch) {
    isTouch = true; document.body.classList.add('is-touch'); refreshUI();
  }
  unlockAudio();
  if (stage === 'title' || isControlTarget(e.target)) return;
  // newest touch takes over a stale drag (lost pointerup on iOS)
  if (dragId !== null && e.pointerType !== 'touch') return;
  if (!$('map-screen').classList.contains('hidden') ||
      !$('menu-screen').classList.contains('hidden') ||
      !$('chapter-screen').classList.contains('hidden') ||
      !$('ch2-intro').classList.contains('hidden') ||
      !$('unlock-screen').classList.contains('hidden') ||
      !$('ch2-complete').classList.contains('hidden')) return;
  dragId = e.pointerId; dragX = e.clientX; dragY = e.clientY;
  dragTouch = e.pointerType === 'touch'; camVelYaw = 0; camVelPitch = 0; dragT = e.timeStamp;
}, { passive: true });
addEventListener('pointermove', e => {
  if (e.pointerId !== dragId) return;
  const dx = e.clientX - dragX, dy = e.clientY - dragY;
  dragX = e.clientX; dragY = e.clientY;
  const dtMs = Math.max(8, e.timeStamp - dragT); dragT = e.timeStamp;
  const sens = dragTouch ? 1.65 : 1;
  if (isFP()) {
    lookYaw -= dx * 0.0042 * sens;
    lookPitch = clamp(lookPitch - dy * 0.0038 * sens, -0.55, 0.6);
    camVelYaw = clamp(-dx * 0.0042 * sens / dtMs * 1000, -3.2, 3.2);
    camVelPitch = clamp(-dy * 0.0038 * sens / dtMs * 1000, -2.2, 2.2);
  } else if (stage !== 'title') {
    camYaw -= dx * 0.005 * sens;
    camPitch = clamp(camPitch + dy * 0.003 * sens, -0.12, 0.85);
    camVelYaw = clamp(-dx * 0.005 * sens / dtMs * 1000, -3.2, 3.2);
    camVelPitch = clamp(dy * 0.003 * sens / dtMs * 1000, -2.2, 2.2);
  }
}, { passive: true });
const dragEnd = e => { if (e.pointerId === dragId) dragId = null; };
addEventListener('pointerup', dragEnd);
addEventListener('pointercancel', dragEnd);
addEventListener('touchcancel', () => { dragId = null; });
canvas.addEventListener('wheel', e => {
  if (!isFP() && stage !== 'title') camDist = clamp(camDist + e.deltaY * 0.01, 4.5, 12);
}, { passive: true });

/* iOS: stop page scroll / bounce / pinch-zoom / long-press callout while
   playing, but let the title card and panels scroll (keyboard open). */
document.addEventListener('touchmove', e => {
  if (e.target.closest && e.target.closest('#title-screen, .overlay, input')) return;
  e.preventDefault();
}, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => {
  if (!e.target.closest || !e.target.closest('input')) e.preventDefault();
});
function resetInputs() {
  dragId = null;
  input.keys = {};
  joyStop();
}
addEventListener('blur', resetInputs);
document.addEventListener('visibilitychange', () => { if (document.hidden) resetInputs(); });
/* iOS Safari back/forward cache restores the page with stale touch ids
   and flags. On every pageshow, clear every lock that could freeze play. */
addEventListener('pageshow', () => {
  resetInputs();
  transitioning = false;
  $('fade').style.opacity = '0';
  chase.falling = false;
  if (stage !== 'bank') hiding = false;
  resize();
});

/* Tap = pointerdown (instant, multi-touch safe). Keyboard activation
   (Enter/Space, click with detail 0) still works for accessibility. */
function bindTap(el, fn) {
  el.addEventListener('pointerdown', e => {
    if (el.disabled || (e.button && e.button > 0)) return;
    e.preventDefault(); unlockAudio(); fn(e);
  });
  el.addEventListener('click', e => { if (e.detail === 0 && !el.disabled) fn(e); });
}
bindTap($('action-btn'), doAction);
bindTap($('jump-btn'), doJump);
bindTap($('prompt'), doAction);

function resize() {
  const vv = window.visualViewport;
  const w = Math.round(vv ? vv.width : innerWidth);
  const h = Math.round(vv ? vv.height : innerHeight);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => { resize(); setTimeout(resize, 250); });
if (window.visualViewport) visualViewport.addEventListener('resize', resize);
resize();

/* ---------------- title / menu wiring ---------------- */
function startGame(continueSave) {
  const nameInput = $('name-input').value.trim();
  if (!continueSave) {
    if (!nameInput) {
      $('load-status').textContent = 'Type your name first, then go to the world.';
      $('name-input').focus();
      return;
    }
    const keepName = nameInput;
    S = freshState();
    S.name = keepName;
    fieldAnnounced = false;
  } else if (nameInput) {
    S.name = nameInput;
  }
  S.started = true;
  save();
  $('name-input').blur();
  $('title-screen').classList.add('hidden');
  const target = continueSave && S.stage && S.stage !== 'title' ? S.stage : 'world';
  if (target === 'fight' && !S.owned) { enterStage('shop'); return; }
  if (target === 'bank' && S.land < 6) { enterStage('home'); return; }
  if (['island', 'temple', 'boss', 'chase', 'lagoon', 'museum'].includes(target) && !S.ch2Unlocked) { enterStage('home'); return; }
  if (['island', 'temple', 'boss', 'chase', 'lagoon', 'museum'].includes(target) && !S.owned) { enterStage('shop'); return; }
  enterStage(target);
  if (target === 'world') banner(`Hello ${S.name}. Walk to the field.`, 3200);
}
bindTap($('start-btn'), () => startGame(false));
bindTap($('continue-btn'), () => startGame(true));
bindTap($('reset-btn'), () => {
  const name = $('name-input').value.trim() || S.name;
  S = freshState(); S.name = name; fieldAnnounced = false;
  save();
  $('load-status').textContent = 'Fresh start. Press Go to world.';
  refreshTitleButtons();
});
$('name-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') startGame(false);
  e.stopPropagation();
});
$('name-input').addEventListener('keyup', e => e.stopPropagation());
bindTap($('pause-btn'), () => { $('menu-stats').textContent = `${S.name} - $${S.money} - Land ${S.land}/6 - Level ${level()}`; $('menu-screen').classList.remove('hidden'); });
bindTap($('resume-btn'), () => $('menu-screen').classList.add('hidden'));
bindTap($('menu-home-btn'), () => {
  $('menu-screen').classList.add('hidden');
  if (S.owned) fadeTo(() => enterStage('home'));
  else toast('Get the elephant first.');
});
bindTap($('menu-reset-btn'), () => {
  $('menu-screen').classList.add('hidden');
  const name = S.name;
  S = freshState(); S.name = name; fieldAnnounced = false;
  save();
  fadeTo(() => enterStage('world'));
});
function restartChapters() {
  const name = S.name || $('name-input').value.trim() || 'Friend';
  S = freshState();
  S.name = name;
  S.started = true;
  fieldAnnounced = false;
  hearts = 3; fightWon = false; bossWon = false; kingHp = kingMaxHp;
  chasing = false; hiding = false; caught = false;
  pz.step = 0; pz.input = []; pz.showing = false; pz.watched = false;
  save();
  ['restart-screen', 'menu-screen', 'chapter-screen', 'map-screen',
   'unlock-screen', 'ch2-intro', 'ch2-complete', 'title-screen']
    .forEach(id => $(id).classList.add('hidden'));
  refreshChapterCards();
  refreshTitleButtons();
  fadeTo(() => {
    enterStage('world');
    banner(`Fresh start, ${S.name}. Walk to the field.`, 3400);
    refreshUI();
  }, 650);
}
function askRestart() {
  $('menu-screen').classList.add('hidden');
  $('chapter-screen').classList.add('hidden');
  $('restart-screen').classList.remove('hidden');
}
bindTap($('menu-restart-btn'), askRestart);
bindTap($('chapter-restart-btn'), askRestart);
bindTap($('restart-keep-btn'), () => $('restart-screen').classList.add('hidden'));
bindTap($('restart-yes-btn'), restartChapters);
bindTap($('buy-land-btn'), () => {
  if (S.land >= 6) return;
  const price = landPrice();
  if (S.money < price) {
    toast(`Land costs $${price}. You have $${S.money}. Fight more monsters.`);
    sfx.warn(); return;
  }
  S.money -= price;
  S.land++;
  save(); sfx.coin();
  toast(S.land >= 6 ? 'All 6 land is yours. The bank is open.' : `Land ${S.land} of 6 is yours.`);
  openMap();
  refreshUI();
});
bindTap($('map-close-btn'), () => $('map-screen').classList.add('hidden'));
bindTap($('chapters-btn'), openChapters);
bindTap($('menu-chapters-btn'), () => { $('menu-screen').classList.add('hidden'); openChapters(); });
bindTap($('chapter-close-btn'), () => $('chapter-screen').classList.add('hidden'));
bindTap($('ch1-play-btn'), () => {
  $('chapter-screen').classList.add('hidden');
  $('title-screen').classList.add('hidden');
  if (!S.name) S.name = ($('name-input').value.trim() || 'Friend');
  S.started = true; save();
  fadeTo(() => enterStage(S.owned ? 'home' : 'world'));
});
bindTap($('ch2-start-btn'), () => showChapter2Intro('chapters'));
bindTap($('unlock-start-btn'), () => showChapter2Intro('unlock'));
bindTap($('unlock-later-btn'), () => {
  $('unlock-screen').classList.add('hidden');
  fadeTo(() => {
    enterStage('home');
    player.pos.set(5.2, 0, 7.6);
    player.heading = Math.PI / 2;
    camYaw = Math.PI / 2;
    banner('Home. Sail to the island when you are ready. The boat is at the pond.', 4000);
    refreshUI();
  }, 900);
});
bindTap($('ch2-intro-start'), beginChapter2);
bindTap($('ch2-intro-back'), () => {
  $('ch2-intro').classList.add('hidden');
  if (introReturn === 'chapters') { openChapters(); return; }
  fadeTo(() => {
    enterStage('home');
    player.pos.set(5.2, 0, 7.6);
    player.heading = Math.PI / 2;
    camYaw = Math.PI / 2;
    refreshUI();
  }, 900);
});
bindTap($('complete-home-btn'), () => {
  $('ch2-complete').classList.add('hidden');
  sailHome();
});
bindTap($('complete-replay-btn'), () => {
  $('ch2-complete').classList.add('hidden');
  S.ch2Puzzle = 0; S.ch2Pearls = []; S.ch2Lagoon = false; S.ch2Challenges = 0; S.ch2Gold = []; S.ch2MuseumDone = false; save();
  fadeTo(() => enterStage('island'));
});
bindTap($('complete-chapters-btn'), () => {
  $('ch2-complete').classList.add('hidden');
  openChapters();
});
function refreshTitleButtons() {
  const hasSave = S.started && S.name;
  $('continue-btn').classList.toggle('hidden', !hasSave);
  $('reset-btn').classList.toggle('hidden', !hasSave);
  if (S.name) $('name-input').value = S.name;
}

/* ---------------- boot ---------------- */
async function boot() {
  $('load-status').textContent = 'Loading Blender models...';
  await loadAssets((done, total) => {
    $('load-status').textContent = `Loading Blender models... ${done} of ${total}`;
  });
  hero = makeActor('hero');
  elephant = makeActor('elephant');
  monster = makeActor('monster');
  police = makeActor('police');
  king = makeActor('monster');
  king.root.traverse(o => {
    if (o.isMesh && o.material && o.material.name === 'monster_hide') {
      o.material = o.material.clone();
      o.material.color.set(0x6a3fa0);
    }
    if (o.isMesh && o.material && o.material.name === 'monster_belly') {
      o.material = o.material.clone();
      o.material.color.set(0xe8d9f2);
    }
  });
  const kingCrown = crownMesh();
  kingCrown.position.set(0, 2.42, 0);
  kingCrown.rotation.z = 0.07;
  king.root.add(kingCrown);
  king.root.scale.setScalar(2.55);
  king.root.visible = false;
  chaseMonsters = [0, 1, 2].map(i => {
    const m = makeActor('monster');
    m.root.traverse(o => {
      if (o.isMesh && o.material && o.material.name === 'monster_hide') {
        o.material = o.material.clone();
        o.material.color.set(MONSTER_COLORS[i]);
      }
    });
    m.root.scale.setScalar(1.22);
    m.root.visible = false;
    return m;
  });
  PET_ORDER.forEach(pet => { petActors[pet] = makeActor(pet); });
  [hero, elephant, monster, police, king, ...chaseMonsters, ...Object.values(petActors)]
    .forEach(a => scene.add(a.root));
  ensureStage('world');
  Object.entries(stages).forEach(([n, s]) => { s.group.visible = n === 'world'; });
  stageData = stages.world;
  setMood('title');
  placeActors(true);
  refreshTitleButtons();
  refreshChapterCards();
  $('load-status').textContent =
    'Ready. Type your name and go to the world. (v' + GAME_VERSION + ')';
  $('start-btn').disabled = false;
  requestAnimationFrame(frame);
  setTimeout(checkForNewerBuild, 1200);
}
$('start-btn').disabled = true;
boot();

/* ---------------- test / debug hook ---------------- */
window.__FVM = {
  get state() { return S; },
  get stage() { return stage; },
  get fps() { return fpsValue; },
  get camera() { return camera.position.toArray(); },
  get player() { return player.pos.toArray(); },
  get input() { return { x: input.x, y: input.y, joyActive: input.joyActive }; },
  get look() { return { yaw: lookYaw, pitch: lookPitch, camYaw }; },
  get hearts() { return hearts; },
  get monsterHp() { return monsterHp; },
  get ready() { return assetsReady && !!hero; },
  goto(name) {
    $('title-screen').classList.add('hidden');
    if (!S.name) S.name = 'Tester';
    enterStage(name);
    return stage;
  },
  give(money, land) {
    if (typeof money === 'number') S.money = money;
    if (typeof land === 'number') S.land = land;
    S.owned = true; S.wonOnce = true;
    save(); refreshUI();
    return { money: S.money, land: S.land };
  },
  setPlayer(x, z, heading) {
    player.pos.set(x, 0, z);
    if (typeof heading === 'number') { player.heading = heading; camYaw = heading; lookYaw = heading; }
  },
  aimAtMonster() {
    const eye = V3(player.pos.x, 1.55, player.pos.z);
    const target = monsterPos().add(V3(0, 1.7, 0));
    const d = target.sub(eye);
    lookYaw = Math.atan2(d.x, d.z);
    lookPitch = Math.asin(clamp(d.y / d.length(), -1, 1));
    return isAimed();
  },
  spray, doAction, goBankRoom, buyPet,
  get pets() { return Object.entries(petActors).map(([pet, a]) => ({ pet,
    owned: S.pets.includes(pet), visible: a.root.visible,
    pos: a.root.position.toArray().map(v => Math.round(v * 100) / 100) })); },
  get kingHp() { return kingHp; },
  get chase() { return { falling: chase.falling, caught: chase.caught, grace: chase.grace,
    monsters: chaseMonsters.map(m => m.root.position.toArray()) }; },
  get pearls() { return pearlCount(); },
  get challenges() { return challengesDone(); },
  get gold() { return goldCount(); },
  get kingText() { return lagoonState.kingText; },
  get lagoon() { return { challenge: challengesDone(),
    shellShowing: lagoonState.shellShowing, shellWatched: lagoonState.shellWatched,
    shellInput: [...lagoonState.shellInput], raceActive: lagoonState.raceActive,
    raceGate: lagoonState.raceGate, raceTime: Math.round(lagoonState.raceTime) }; },
  watchShells, tapShell, startRace, kingSpeech,
  get bossWon() { return bossWon; },
  get puzzle() { return { solved: S.ch2Puzzle, step: pz.step, input: [...pz.input],
    showing: pz.showing, watched: pz.watched }; },
  unlockChapter2() { unlockChapter2(false); return S.ch2Unlocked; },
  openChapters, showChapter2Intro, beginChapter2, watchStatues, puzzleHint,
  sailToIsland, sailHome,
  get interact() { const i = currentInteract(); return i ? i.label : null; },
  get objective() { return objectiveText(); },
  tapStatue(i) { tapStatue(stageData.statues[i]); return this.puzzle; },
  pullLever(v) { pullLever(stageData.levers.find(l => l.value === v)); return this.puzzle; },
  stepTile(kind) { stepOnTile(stageData.tiles.find(t => t.kind === kind)); return this.puzzle; },
  aimAtKing() {
    const eye = V3(player.pos.x, 1.62, player.pos.z);
    const target = kingPos().add(V3(0, 4.4, 0));
    const d = target.sub(eye);
    lookYaw = Math.atan2(d.x, d.z);
    lookPitch = Math.asin(clamp(d.y / d.length(), -1, 1));
    return isAimedKing();
  },
  sprayBoss,
  winBoss() {
    let guard = 0;
    while (!bossWon && guard++ < 40) { this.aimAtKing(); sprayCooldown = 0; sprayBoss(); }
    return { bossWon, kingHp, money: S.money, ch2Done: S.ch2Done };
  },
  winFight() {
    let guard = 0;
    while (!fightWon && guard++ < 40) { this.aimAtMonster(); sprayCooldown = 0; spray(); }
    return { fightWon, money: S.money };
  },
  version: '1.8.0-movement-hardening-v10'
};
