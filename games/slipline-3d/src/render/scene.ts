// Three.js renderer: realistic dusk Seattle, extruded OSM buildings,
// wet asphalt, neon, landmarks, procedural cars. Renderer only; sim is pure.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { MAP, nodeById, type GameState } from "../core/sim";
import { TUNING } from "../config/tuning";

// map coords: x east, y north -> three: x east, z south (-y)
const V = (x: number, y: number, h = 0) => new THREE.Vector3(x, h, -y);
function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const asphaltTex = () => canvasTex(256, 256, (c) => {
  c.fillStyle = "#31363e"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = `rgba(${140 + Math.random() * 80},${145 + Math.random() * 80},${160 + Math.random() * 80},${Math.random() * 0.16})`;
    c.fillRect(Math.random() * 256, Math.random() * 256, 1.6, 1.6);
  }
  for (let i = 0; i < 26; i++) { // wet patches
    const g = c.createRadialGradient(Math.random() * 256, Math.random() * 256, 2, Math.random() * 256, Math.random() * 256, 42);
    g.addColorStop(0, "rgba(90,120,170,0.20)"); g.addColorStop(1, "rgba(90,120,170,0)");
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  }
});
const facadeMats = (base: string, lit: string) => {
  const cells: { x: number; y: number; on: boolean; a: number }[] = [];
  for (let y = 10; y < 246; y += 36) for (let x = 10; x < 246; x += 34)
    cells.push({ x, y, on: Math.random() > 0.72, a: 0.5 + Math.random() * 0.5 });
  const map = canvasTex(256, 256, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 256, 256);
    for (const cell of cells) {
      c.fillStyle = cell.on ? lit : "#101722";
      c.globalAlpha = cell.on ? cell.a : 1;
      c.fillRect(cell.x, cell.y, 21, 24);
    }
    c.globalAlpha = 1;
  });
  const emissiveMap = canvasTex(256, 256, (c) => {
    c.fillStyle = "#000"; c.fillRect(0, 0, 256, 256);
    for (const cell of cells) if (cell.on) {
      c.fillStyle = lit; c.globalAlpha = cell.a; c.fillRect(cell.x, cell.y, 21, 24);
    }
    c.globalAlpha = 1;
  });
  map.repeat.set(0.075, 0.075); emissiveMap.repeat.set(0.075, 0.075);
  return new THREE.MeshStandardMaterial({ map, emissiveMap, emissive: 0xffffff,
    emissiveIntensity: 0.7, roughness: 0.8 });
};
const roofTex = () => canvasTex(256, 256, (c) => {
  c.fillStyle = "#2b3342"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) {
    c.fillStyle = `rgba(200,205,215,${Math.random() * 0.09})`;
    c.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 3;
  c.strokeRect(4, 4, 248, 248);
});
function ribbon(a: THREE.Vector3, b: THREE.Vector3, width: number, h: number) {
  const dir = b.clone().sub(a); const len = dir.length(); dir.normalize();
  const side = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(width / 2);
  const g = new THREE.BufferGeometry();
  const pts = [a.clone().add(side), a.clone().sub(side), b.clone().add(side), b.clone().sub(side)];
  pts.forEach((p) => { p.y = h; });
  g.setFromPoints(pts);
  g.setIndex([0, 1, 2, 1, 3, 2]);
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, len / 14, 1, len / 14], 2));
  g.computeVertexNormals();
  return g;
}
function makeCar(body: number, opts: { taxi?: boolean; police?: boolean; hue?: number } = {}) {
  const car = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: body, metalness: 0.65, roughness: 0.32 });
  const lower = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.72, 2.0), paint);
  lower.position.y = 0.62; lower.castShadow = true; car.add(lower);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 1.86), paint);
  nose.position.set(2.55, 0.52, 0); nose.rotation.z = -0.1; nose.castShadow = true; car.add(nose);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.68, 1.58),
    new THREE.MeshStandardMaterial({ color: 0x101722, metalness: 0.9, roughness: 0.12 }));
  cabin.position.set(-0.25, 1.28, 0); cabin.castShadow = true; car.add(cabin);
  const wheelG = new THREE.CylinderGeometry(0.37, 0.37, 0.3, 18);
  const wheelM = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.9 });
  const hubM = new THREE.MeshStandardMaterial({ color: 0xb9c0c9, metalness: 0.9, roughness: 0.25 });
  for (const [x, z] of [[1.65, 1.02], [1.65, -1.02], [-1.65, 1.02], [-1.65, -1.02]] as const) {
    const w = new THREE.Mesh(wheelG, wheelM);
    w.rotation.x = Math.PI / 2; w.position.set(x, 0.37, z); car.add(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.32, 12), hubM);
    hub.rotation.x = Math.PI / 2; hub.position.copy(w.position); car.add(hub);
  }
  const lightM = new THREE.MeshStandardMaterial({ color: 0xfff2c4, emissive: 0xffdf8a, emissiveIntensity: 3.2 });
  const tailM = new THREE.MeshStandardMaterial({ color: 0x550000, emissive: 0xff2222, emissiveIntensity: 2.4 });
  for (const z of [0.62, -0.62]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.44), lightM);
    hl.position.set(3.08, 0.62, z); car.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.5), tailM);
    tl.position.set(-2.37, 0.72, z); car.add(tl);
  }
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 1.72), tailM);
  tailBar.position.set(-2.4, 0.74, 0); car.add(tailBar);
  if (opts.taxi) {
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.28, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xffd76a, emissiveIntensity: 1.6 }));
    sign.position.set(-0.25, 1.82, 0); car.add(sign);
    const checker = new THREE.Mesh(new THREE.BoxGeometry(4.72, 0.22, 2.02),
      new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.5 }));
    checker.position.y = 0.42; car.add(checker);
  }
  if (opts.police) {
    const doors = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.74, 2.04),
      new THREE.MeshStandardMaterial({ color: 0xf2f4f6, metalness: 0.4, roughness: 0.4 }));
    doors.position.set(-0.1, 0.62, 0); car.add(doors);
    const bar = new THREE.Group();
    const red = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x330000, emissive: 0xff2020, emissiveIntensity: 0 }));
    const blue = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x000033, emissive: 0x2255ff, emissiveIntensity: 0 }));
    red.position.z = 0.42; blue.position.z = -0.42; bar.add(red, blue);
    bar.position.set(-0.25, 1.74, 0); car.add(bar);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(6.5, 24),
      new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.09; car.add(glow);
    car.userData.red = red; car.userData.blue = blue; car.userData.glow = glow;
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(3.1, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.04; shadow.scale.set(1.25, 0.62, 1);
  car.add(shadow);
  // headlight beam pool
  const beam = new THREE.Mesh(new THREE.CircleGeometry(7, 24),
    new THREE.MeshBasicMaterial({ color: 0xffdf9a, transparent: true, opacity: 0.13, depthWrite: false }));
  beam.rotation.x = -Math.PI / 2; beam.position.set(9, 0.06, 0); beam.scale.set(1.7, 0.55, 1);
  car.add(beam);
  return car;
}
export class Scene3D {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera: THREE.PerspectiveCamera;
  playerCar: THREE.Group; policeCars: THREE.Group[] = []; trafficCars: THREE.Group[] = [];
  cones: THREE.Mesh[] = []; exitGroup = new THREE.Group();
  sun: THREE.DirectionalLight; camHeading = 0; introT = 0; streaks: THREE.LineSegments;
  smoke: THREE.Points; smokeData: Float32Array; frame = 0; fps = 0;
  buildingMeshes: { mesh: THREE.Mesh; minX: number; maxX: number; minY: number; maxY: number; height: number }[] = [];
  policeLight = new THREE.PointLight(0xff2020, 0, 90, 1.6);
  policeWash: THREE.Mesh;
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.38;
    this.camera = new THREE.PerspectiveCamera(58, 1, 0.5, 4200);
    this.scene.fog = new THREE.FogExp2(0x35405e, 0.00038);
    this.scene.background = new THREE.Color(0x27324e);
    const skyTex = canvasTex(16, 256, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "#101a33"); g.addColorStop(0.55, "#35456e");
      g.addColorStop(0.78, "#b0623a"); g.addColorStop(1, "#2a2118");
      c.fillStyle = g; c.fillRect(0, 0, 16, 256);
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(2600, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
    this.scene.add(sky);
    const hemi = new THREE.HemisphereLight(0xa8c4f0, 0x3a2c1c, 1.75);
    this.scene.add(hemi);
    this.sun = new THREE.DirectionalLight(0xffb36b, 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    const sc = this.sun.shadow.camera;
    sc.left = -260; sc.right = 260; sc.top = 260; sc.bottom = -260; sc.far = 1400;
    this.sun.shadow.bias = -0.0004;
    this.scene.add(this.sun, this.sun.target);
    this.buildCity();
    this.scene.add(this.policeLight);
    this.policeWash = new THREE.Mesh(new THREE.CircleGeometry(30, 32),
      new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0, depthWrite: false }));
    this.policeWash.rotation.x = -Math.PI / 2; this.policeWash.position.y = 0.14;
    this.scene.add(this.policeWash);
    this.playerCar = makeCar(0xf7b500, { taxi: true });
    this.scene.add(this.playerCar);
    // speed streaks around camera
    const n = 140, pos = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = 14 + Math.random() * 42;
      const x = Math.cos(a) * r, y = Math.random() * 16 + 1, z = Math.sin(a) * r;
      pos.set([x, y, z, x, y, z + 3.2], i * 6);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.streaks = new THREE.LineSegments(sg,
      new THREE.LineBasicMaterial({ color: 0xcfe4ff, transparent: true, opacity: 0 }));
    this.scene.add(this.streaks);
    // drift smoke
    this.smokeData = new Float32Array(240 * 3);
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(this.smokeData, 3));
    this.smoke = new THREE.Points(pg, new THREE.PointsMaterial({
      color: 0xd8dde6, size: 2.6, transparent: true, opacity: 0.4, depthWrite: false }));
    this.scene.add(this.smoke);
    this.resize();
  }
  buildCity() {
    const b = MAP.bounds;
    // water (Puget Sound west + Lake Union north-east) and land
    const water = new THREE.Mesh(new THREE.PlaneGeometry(5200, 5200),
      new THREE.MeshStandardMaterial({ color: 0x0d2c4a, metalness: 0.85, roughness: 0.18 }));
    water.rotation.x = -Math.PI / 2; water.position.set(-900, -0.6, 0); this.scene.add(water);
    const land = new THREE.Mesh(new THREE.PlaneGeometry(b.maxX - b.minX + 700, b.maxY - b.minY + 700),
      new THREE.MeshStandardMaterial({ color: 0x2c3138, roughness: 0.95 }));
    land.rotation.x = -Math.PI / 2;
    land.position.set((b.minX + b.maxX) / 2, -0.08, -(b.minY + b.maxY) / 2);
    land.receiveShadow = true; this.scene.add(land);
    // parks
    const parkM = new THREE.MeshStandardMaterial({ color: 0x1f4a2c, roughness: 1 });
    for (const park of MAP.details.parks) {
      const shape = new THREE.Shape();
      park[0]!.forEach((v, i) => { if (i % 2 === 0) { const x = v, y = park[0]![i + 1]!; i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y); } });
      const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), parkM);
      m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.receiveShadow = true; this.scene.add(m);
    }
    // roads: sidewalk ribbon + wet asphalt ribbon + dashes + lane lines
    const walkM = new THREE.MeshStandardMaterial({ color: 0x5d646e, roughness: 0.9, side: THREE.DoubleSide });
    const roadM = new THREE.MeshStandardMaterial({ map: asphaltTex(), metalness: 0.55, roughness: 0.34, side: THREE.DoubleSide });
    const dashM = new THREE.MeshBasicMaterial({ color: 0xf5d76a, side: THREE.DoubleSide });
    const laneM = new THREE.MeshBasicMaterial({ color: 0xdfe6ee, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
    const walkGeos: THREE.BufferGeometry[] = [], roadGeos: THREE.BufferGeometry[] = [],
      dashGeos: THREE.BufferGeometry[] = [], laneGeos: THREE.BufferGeometry[] = [];
    const widthFor = (c: string) => c === "primary" ? 24 : c === "secondary" ? 20 : 16;
    for (const e of MAP.edges) {
      const A = nodeById.get(e.from)!, B = nodeById.get(e.to)!;
      const w = widthFor(e.roadClass);
      walkGeos.push(ribbon(V(A.x, A.y), V(B.x, B.y), w + 5, 0.03));
      roadGeos.push(ribbon(V(A.x, A.y), V(B.x, B.y), w, 0.07));
      const len = Math.hypot(B.x - A.x, B.y - A.y);
      const dirx = (B.x - A.x) / len, diry = (B.y - A.y) / len;
      for (let d = 7; d < len - 5; d += 11) {
        const cx = A.x + dirx * d, cy = A.y + diry * d;
        dashGeos.push(ribbon(V(cx - dirx * 2.2, cy - diry * 2.2), V(cx + dirx * 2.2, cy + diry * 2.2), 0.42, 0.1));
        for (const off of [-w / 4, w / 4]) {
          const lx = cx - diry * off, ly = cy + dirx * off;
          laneGeos.push(ribbon(V(lx - dirx * 2.6, ly - diry * 2.6), V(lx + dirx * 2.6, ly + diry * 2.6), 0.26, 0.1));
        }
      }
    }
    for (const [geos, mat] of [[walkGeos, walkM], [roadGeos, roadM], [dashGeos, dashM], [laneGeos, laneM]] as const) {
      const merged = new THREE.Mesh(mergeGeometries(geos), mat);
      merged.receiveShadow = true; this.scene.add(merged);
    }
    // junction discs + crosswalks
    const discM = new THREE.MeshStandardMaterial({ map: asphaltTex(), metalness: 0.5, roughness: 0.36 });
    for (const n of MAP.nodes) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(11.5, 28), discM);
      disc.rotation.x = -Math.PI / 2; disc.position.copy(V(n.x, n.y, 0.075));
      disc.receiveShadow = true; this.scene.add(disc);
    }
    // buildings extruded from OSM footprints
    const facades = [
      facadeMats("#96836a", "#ffd98c"), facadeMats("#72849a", "#cfe6ff"),
      facadeMats("#9a7a68", "#ffb36b"), facadeMats("#657c8e", "#ffe9b0"),
    ];
    const roofM = new THREE.MeshStandardMaterial({ map: roofTex(), roughness: 0.95 });
    roofM.map!.repeat.set(0.04, 0.04);
    const m4 = new THREE.Matrix4();
    const roofGeos: THREE.BufferGeometry[] = [];
    MAP.details.buildings.forEach(([rawPoly, lvl], idx) => {
      // shrink footprints toward centroid so walls never intrude on road corridor
      let cx = 0, cy = 0; const n = rawPoly.length / 2;
      for (let i = 0; i < rawPoly.length; i += 2) { cx += rawPoly[i]! / n; cy += rawPoly[i + 1]! / n; }
      const poly = rawPoly.map((v, i) => (i % 2 === 0 ? cx + (v - cx) * 0.72 : cy + (v - cy) * 0.72));
      const shape = new THREE.Shape();
      for (let i = 0; i < poly.length; i += 2) {
        const x = poly[i]!, y = poly[i + 1]!;
        i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
      }
      const height = Math.min(150, 10 + lvl * 3.4);
      const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, facades[idx % facades.length]!.clone());
      mesh.castShadow = true; mesh.receiveShadow = true; this.scene.add(mesh);
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (let i = 0; i < poly.length; i += 2) {
        minX = Math.min(minX, poly[i]!); maxX = Math.max(maxX, poly[i]!);
        minY = Math.min(minY, poly[i + 1]!); maxY = Math.max(maxY, poly[i + 1]!);
      }
      this.buildingMeshes.push({ mesh, minX, maxX, minY, maxY, height });
      const roof = new THREE.ShapeGeometry(shape);
      roof.rotateX(-Math.PI / 2); roof.translate(0, height + 0.06, 0);
      roofGeos.push(roof);
    });
    const roofs = new THREE.Mesh(mergeGeometries(roofGeos), roofM);
    roofs.receiveShadow = true; this.scene.add(roofs);
    const roofBoxes = new THREE.InstancedMesh(new THREE.BoxGeometry(6, 3, 5),
      new THREE.MeshStandardMaterial({ color: 0x4a5260, roughness: 0.9 }), MAP.details.buildings.length);
    MAP.details.buildings.forEach(([poly, lvl], i) => {
      let cx = 0, cy = 0; const n = poly.length / 2;
      for (let j = 0; j < poly.length; j += 2) { cx += poly[j]! / n; cy += poly[j + 1]! / n; }
      const h = Math.min(150, 10 + lvl * 3.4);
      m4.makeRotationY(i * 0.7).setPosition(cx, h + 1.6, -cy);
      roofBoxes.setMatrixAt(i, m4);
    });
    this.scene.add(roofBoxes);
    // trees (instanced canopy + trunk)
    const trees = MAP.details.trees;
    const canopy = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 1),
      new THREE.MeshStandardMaterial({ color: 0x245c33, roughness: 1 }), trees.length);
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.3, 3.4, 6),
      new THREE.MeshStandardMaterial({ color: 0x4a3826, roughness: 1 }), trees.length);
    trees.forEach(([x, y], i) => {
      m4.makeTranslation(x!, 5.6, -y!); canopy.setMatrixAt(i, m4);
      m4.makeTranslation(x!, 1.7, -y!); trunk.setMatrixAt(i, m4);
    });
    canopy.castShadow = true; this.scene.add(canopy, trunk);
    // street lamps: pole + warm globe + light pool
    const lamps = MAP.details.lamps;
    const pole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.18, 8.5, 6),
      new THREE.MeshStandardMaterial({ color: 0x2c3138, metalness: 0.7, roughness: 0.4 }), lamps.length);
    const globe = new THREE.InstancedMesh(new THREE.SphereGeometry(0.55, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc36b, emissiveIntensity: 3.4 }), lamps.length);
    const pool = new THREE.InstancedMesh(new THREE.CircleGeometry(11, 24),
      new THREE.MeshBasicMaterial({ color: 0xffbe6e, transparent: true, opacity: 0.14, depthWrite: false }), lamps.length);
    lamps.forEach(([x, y], i) => {
      m4.makeTranslation(x!, 4.25, -y!); pole.setMatrixAt(i, m4);
      m4.makeTranslation(x!, 8.6, -y!); globe.setMatrixAt(i, m4);
      m4.makeRotationX(-Math.PI / 2).setPosition(x!, 0.12, -y!); pool.setMatrixAt(i, m4);
    });
    this.scene.add(pole, globe, pool);
    // neon signs at POIs
    const neonCols = [0xff2e88, 0x22d3ee, 0xffb020, 0x7c5cff, 0x2effa8];
    MAP.details.pois.slice(0, 46).forEach(([x, y], i) => {
      const sign = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.5, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x111111, emissive: neonCols[i % neonCols.length]!, emissiveIntensity: 2.2 }));
      sign.position.set(x, 6.5 + (i % 4), -y);
      sign.rotation.y = (i * 0.7) % Math.PI;
      this.scene.add(sign);
      const glow = new THREE.Mesh(new THREE.CircleGeometry(9, 20),
        new THREE.MeshBasicMaterial({ color: neonCols[i % neonCols.length]!, transparent: true, opacity: 0.1, depthWrite: false }));
      glow.rotation.x = -Math.PI / 2; glow.position.set(x, 0.13, -y); this.scene.add(glow);
    });
    this.buildLandmarks();
    // EXIT beacon
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(6, 9, 90, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x2eff8a, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.y = 45; this.exitGroup.add(beam);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.55, 10, 40),
      new THREE.MeshStandardMaterial({ color: 0x0a3319, emissive: 0x2eff8a, emissiveIntensity: 2.4 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.5; this.exitGroup.add(ring);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(3.2),
      new THREE.MeshStandardMaterial({ color: 0x0a3319, emissive: 0x2eff8a, emissiveIntensity: 2.8 }));
    gem.position.y = 17; gem.name = "gem"; this.exitGroup.add(gem);
    this.scene.add(this.exitGroup);
  }
  buildLandmarks() {
    // Space Needle NW horizon (original procedural silhouette)
    const needle = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: 0xd8dde2, metalness: 0.6, roughness: 0.4 });
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3.2, 150, 8), steel);
      const a = (i / 3) * Math.PI * 2;
      leg.position.set(Math.cos(a) * 13, 72, Math.sin(a) * 13);
      leg.rotation.z = Math.cos(a) * 0.17; leg.rotation.x = -Math.sin(a) * 0.17;
      needle.add(leg);
    }
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(34, 15, 13, 36),
      new THREE.MeshStandardMaterial({ color: 0xe8e2d4, emissive: 0xffc36b, emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.4 }));
    saucer.position.y = 158; needle.add(saucer);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.4, 34, 8), steel);
    spire.position.y = 181; needle.add(spire);
    needle.position.set(-540, 0, -640); needle.scale.setScalar(1.25);
    this.scene.add(needle);
    // Great Wheel on waterfront
    const wheel = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(30, 1.1, 8, 48),
      new THREE.MeshStandardMaterial({ color: 0x223044, emissive: 0x66ccff, emissiveIntensity: 1.1 }));
    wheel.add(rim);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const cab = new THREE.Mesh(new THREE.SphereGeometry(2.4, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xdfe9f2, emissive: 0xffd98c, emissiveIntensity: 0.8 }));
      cab.position.set(Math.cos(a) * 30, Math.sin(a) * 30, 0); wheel.add(cab);
    }
    wheel.position.set(-560, 36, 140); wheel.rotation.y = 0.5;
    this.scene.add(wheel);
    // distant skyline silhouettes + Mt Rainier hint
    const silM = new THREE.MeshStandardMaterial({ color: 0x232f47, roughness: 1 });
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2, r = 1250 + (i % 5) * 130;
      const h = 70 + ((i * 37) % 150);
      const tower = new THREE.Mesh(new THREE.BoxGeometry(56, h, 56), silM);
      tower.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r);
      this.scene.add(tower);
    }
    const rainier = new THREE.Mesh(new THREE.ConeGeometry(620, 300, 40),
      new THREE.MeshStandardMaterial({ color: 0x9db4d4, roughness: 1 }));
    rainier.position.set(1500, 60, 1900); this.scene.add(rainier);
  }
  ensureActors(g: GameState) {
    while (this.policeCars.length < g.police.length) {
      const car = makeCar(0x15181d, { police: true });
      const coneGeo = new THREE.CircleGeometry(TUNING.coneRange, 28, -TUNING.coneHalfAngle, TUNING.coneHalfAngle * 2);
      const cone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({
        color: 0xffb020, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }));
      coneGeo.rotateX(-Math.PI / 2);
      this.scene.add(car, cone);
      this.policeCars.push(car); this.cones.push(cone);
    }
    const hues = [0xc0c6ce, 0x33506e, 0x7a2e2e, 0x2e5e4e, 0x555f6b, 0x8a6d3b, 0x3b3f8a];
    while (this.trafficCars.length < g.traffic.length) {
      const car = makeCar(hues[this.trafficCars.length % hues.length]!);
      car.scale.setScalar(0.96);
      this.scene.add(car); this.trafficCars.push(car);
    }
  }
  place(car: THREE.Group, x: number, y: number, heading: number, laneOff = 0) {
    const px = x - Math.sin(heading) * laneOff, py = y + Math.cos(heading) * laneOff;
    car.position.set(px, 0, -py);
    car.rotation.y = heading; // car model faces +x; three rotation.y maps heading
  }
  render(g: GameState, dt: number) {
    this.ensureActors(g);
    const p = g.player;
    this.place(this.playerCar, p.x, p.y, p.heading, g.lane * 4.4);
    this.playerCar.rotation.z = -g.drift * 0.06;
    this.playerCar.rotation.x = -(g.laneTarget - g.lane) * 0.16;
    g.police.forEach((cop, i) => {
      const car = this.policeCars[i]!, cone = this.cones[i]!;
      const d = Math.hypot(p.x - cop.x, p.y - cop.y);
      const visible = d < TUNING.sirenRadius || cop.mode === "chase";
      car.visible = visible; cone.visible = visible && g.phase === "playing";
      this.place(car, cop.x, cop.y, cop.heading, 2.2);
      cone.position.set(cop.x, 0.16, -cop.y);
      cone.rotation.y = cop.heading;
      (cone.material as THREE.MeshBasicMaterial).color.set(cop.sees ? 0xff3838 : 0xffb020);
      (cone.material as THREE.MeshBasicMaterial).opacity = cop.sees ? 0.2 : 0.11;
      const flash = Math.sin(g.time * 14 + i * 2) > 0;
      const active = cop.mode === "chase" || cop.mode === "follow";
      const red = car.userData.red as THREE.Mesh, blue = car.userData.blue as THREE.Mesh;
      (red.material as THREE.MeshStandardMaterial).emissiveIntensity = active && flash ? 6 : 0.25;
      (blue.material as THREE.MeshStandardMaterial).emissiveIntensity = active && !flash ? 6 : 0.25;
      const glow = car.userData.glow as THREE.Mesh;
      (glow.material as THREE.MeshBasicMaterial).color.set(flash ? 0xff2020 : 0x2255ff);
      (glow.material as THREE.MeshBasicMaterial).opacity = active ? 0.34 : 0.1;
    });
    g.traffic.forEach((t, i) => this.place(this.trafficCars[i]!, t.x, t.y, t.heading, t.lane * 4.4));
    const exit = nodeById.get(g.exitId)!;
    this.exitGroup.position.set(exit.x, 0, -exit.y);
    const locked = g.spotted || g.searching;
    this.exitGroup.visible = true;
    this.exitGroup.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m && "emissive" in m) m.emissive.set(locked ? 0xff3838 : 0x2eff8a);
      if (m && o.name !== "gem" && "color" in m && m.transparent) m.color.set(locked ? 0xff3838 : 0x2eff8a);
    });
    const gem = this.exitGroup.getObjectByName("gem");
    if (gem) { gem.rotation.y += dt * 2.2; gem.position.y = 17 + Math.sin(g.time * 2.4) * 1.6; }
    // drift smoke from rear tyres
    if (g.drift > 0.15) {
      for (let i = 0; i < 6; i++) {
        const idx = Math.floor(Math.random() * 240) * 3;
        this.smokeData[idx] = p.x - Math.cos(p.heading) * 3 + (Math.random() - 0.5) * 2;
        this.smokeData[idx + 1] = 0.7 + Math.random();
        this.smokeData[idx + 2] = -p.y + Math.sin(p.heading) * 3 + (Math.random() - 0.5) * 2;
      }
      (this.smoke.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    }
    (this.smoke.material as THREE.PointsMaterial).opacity = g.drift * 0.45;
    // camera: 2s whole-city zoom intro, then low NFS chase cam
    if (g.phase === "intro") {
      this.introT = Math.min(1, this.introT + dt / TUNING.introZoomSec);
      const t = this.introT, ease = 1 - Math.pow(1 - t, 3);
      const b = MAP.bounds;
      const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
      const startPos = V(cx - 200, cy - 860, 1280);
      const endPos = V(p.x - Math.cos(p.heading) * TUNING.cameraBack, p.y - Math.sin(p.heading) * TUNING.cameraBack, TUNING.cameraHeight);
      this.camera.position.lerpVectors(startPos, endPos, ease);
      const look = V(cx + (p.x - cx) * ease, cy + (p.y - cy) * ease, 0);
      this.camera.lookAt(look);
      this.camHeading = p.heading;
    } else {
      let dh = p.heading - this.camHeading;
      dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      this.camHeading += dh * Math.min(1, dt * 5.5);
      const back = TUNING.cameraBack + p.speed * 0.07;
      const height = TUNING.cameraHeight - Math.min(1.1, p.speed * 0.028);
      const shake = p.speed > 28 ? Math.sin(g.time * 31) * 0.05 : 0;
      const laneOff = g.lane * 2.6;
      const cxp = p.x - Math.cos(this.camHeading) * back - Math.sin(this.camHeading) * laneOff;
      const cyp = p.y - Math.sin(this.camHeading) * back + Math.cos(this.camHeading) * laneOff;
      this.camera.position.set(cxp, height + shake, -cyp);
      this.camera.lookAt(V(p.x + Math.cos(this.camHeading) * TUNING.cameraAhead - Math.sin(this.camHeading) * laneOff,
        p.y + Math.sin(this.camHeading) * TUNING.cameraAhead + Math.cos(this.camHeading) * laneOff, 2.0));
      const fov = 66 + Math.min(12, p.speed * 0.32);
      if (Math.abs(this.camera.fov - fov) > 0.1) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    }
    // sun shadow follows player; streaks at speed
    this.sun.position.set(p.x - 420, 520, -p.y + 260);
    this.sun.target.position.set(p.x, 0, -p.y);
    this.streaks.position.copy(this.camera.position);
    this.streaks.rotation.y = this.camHeading;
    (this.streaks.material as THREE.LineBasicMaterial).opacity =
      g.phase === "playing" ? Math.max(0, (p.speed - 22) / 26) : 0;
    this.updateOcclusion(g);
    // police light presence: alternating red/blue wash + point light at nearest cop
    const nearest = g.police.reduce((best, c) =>
      Math.hypot(p.x - c.x, p.y - c.y) < Math.hypot(p.x - best.x, p.y - best.y) ? c : best, g.police[0]!);
    const copDist = Math.hypot(p.x - nearest.x, p.y - nearest.y);
    const threat = g.spotted || nearest.mode === "chase" || nearest.mode === "follow";
    const flash = Math.sin(g.time * 14) > 0;
    const washMat = this.policeWash.material as THREE.MeshBasicMaterial;
    washMat.color.set(flash ? 0xff2020 : 0x2255ff);
    washMat.opacity = threat ? Math.max(0.08, 0.34 * (1 - copDist / 160)) : 0;
    this.policeWash.position.set(p.x, 0.14, -p.y);
    this.policeLight.color.set(flash ? 0xff2020 : 0x2255ff);
    this.policeLight.intensity = threat ? Math.max(0, 900 * (1 - copDist / 160)) : 0;
    this.policeLight.position.set(nearest.x, 6, -nearest.y);
    this.frame++;
    if (g.phase === "playing" && this.frame % 4 === 0) this.renderer.shadowMap.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  }
  updateOcclusion(g: GameState) {
    // fade any building intersecting camera->player corridor (or containing camera)
    const cam = this.camera.position;
    const ax = cam.x, ay = -cam.z, bx = g.player.x, by = g.player.y;
    for (const b of this.buildingMeshes) {
      const mat = b.mesh.material as THREE.MeshStandardMaterial;
      let hit = false;
      if (b.height > cam.y) {
        // segment vs AABB (slab test), corridor extended past player a little
        const dx = bx - ax, dy = by - ay;
        let t0 = 0, t1 = 1.12;
        const slab = (o: number, d: number, lo: number, hi: number) => {
          if (Math.abs(d) < 1e-9) return o >= lo && o <= hi;
          let ta = (lo - o) / d, tb = (hi - o) / d;
          if (ta > tb) [ta, tb] = [tb, ta];
          t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
          return t0 <= t1;
        };
        hit = slab(ax, dx, b.minX, b.maxX) && slab(ay, dy, b.minY, b.maxY);
        const nearX = Math.max(b.minX - ax, 0, ax - b.maxX);
        const nearY = Math.max(b.minY - ay, 0, ay - b.maxY);
        if (Math.hypot(nearX, nearY) < 15) hit = true;
      }
      const want = hit ? 0.13 : 1;
      if (Math.abs(mat.opacity - want) > 0.01) {
        mat.opacity = want;
        mat.transparent = hit;
        mat.depthWrite = !hit;
        mat.needsUpdate = true;
      }
    }
  }
  setPixelRatio(r: number) { this.renderer.setPixelRatio(r); this.resize(); }
  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
}
