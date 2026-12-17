// Monsoon River: a paper-boat portfolio. Everything here is procedural, with no 3D model files.
import * as THREE from "three";
import { STOPS, PROJECTS, LINKS, FACTS, CATS } from "./content.js";

const $ = s => document.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = matchMedia("(hover: none)").matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 0.5 - Math.cos(Math.PI * t) / 2;
let rng = 7; const rand = () => ((rng = (rng * 16807) % 2147483647) / 2147483647);

/* ---------------- renderer ---------------- */
const canvas = $("#scene");
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); }
catch (e) { fallback(); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
const FOG_DUSK = new THREE.Color("#b0708a"), FOG_RAIN = new THREE.Color("#55607a");
scene.fog = new THREE.Fog(FOG_DUSK.clone(), 90, 300);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.5, 1200);

/* ---------------- noise ---------------- */
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { s += a * vnoise(x * f, y * f); f *= 2; a *= 0.5; } return s / 0.9375; };

/* ---------------- river ---------------- */
const RIVER = new THREE.CatmullRomCurve3([
  [-128, 128], [-92, 96], [-102, 52], [-62, 18], [-18, 40], [22, 8], [6, -38], [48, -66], [92, -40], [126, -78], [104, -126],
].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "catmullrom", 0.5);
const SAMPLES = RIVER.getSpacedPoints(500);
function riverDist(x, z) { let m = 1e9; for (let i = 0; i < SAMPLES.length; i++) { const p = SAMPLES[i], dx = p.x - x, dz = p.z - z, d = dx * dx + dz * dz; if (d < m) m = d; } return Math.sqrt(m); }
const tmpV = new THREE.Vector3(), tmpT = new THREE.Vector3();
function riverFrame(s, lat = 0) {
  s = clamp(s, 0, 1);
  const p = RIVER.getPointAt(s), t = RIVER.getTangentAt(s).setY(0).normalize();
  const side = new THREE.Vector3(-t.z, 0, t.x);
  return { p: p.clone().addScaledVector(side, lat), t, side };
}

// landmark pads (flattened terraces on the banks)
const PADS = STOPS.map(st => {
  const f = riverFrame(st.t);
  const pos = f.p.clone().addScaledVector(f.side, st.side * 15);
  return { x: pos.x, z: pos.z, r: 7, h: 1.3, pos, face: f.p.clone() };
});

function heightAt(x, z) {
  const d = riverDist(x, z);
  let h = fbm(x * 0.018 + 3, z * 0.018 - 7) * 17 + 1.5;
  h += Math.max(0, Math.hypot(x, z + 5) - 120) * 0.4;
  const bank = smooth(4.5, 19, d);
  h = -2.6 + (h + 2.6) * bank;
  for (const p of PADS) { const dd = Math.hypot(x - p.x, z - p.z); const k = smooth(p.r, p.r + 8, dd); h = p.h + (h - p.h) * k; }
  return h;
}

/* ---------------- sky ---------------- */
const SUN = new THREE.Vector3(-0.62, 0.16, -0.77).normalize();
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color("#120d33") }, mid: { value: new THREE.Color("#e58c78") }, bot: { value: new THREE.Color("#3a2550") }, sun: { value: SUN }, rain: { value: 0 } },
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec3 vP; uniform vec3 top, mid, bot, sun; uniform float rain;
    void main(){ float h=vP.y; vec3 c = h>0. ? mix(mid, top, pow(smoothstep(0.,.6,h),.7)) : mix(mid, bot, smoothstep(0.,-.25,h));
      float s=max(dot(vP,sun),0.); c += vec3(1.,.62,.35)*pow(s,400.)*2. + vec3(1.,.5,.3)*pow(s,8.)*.35;
      c = mix(c, vec3(.05,.06,.09)*(.6+.4*smoothstep(-.1,.5,h)), rain*.8); gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), skyMat));

function dotTexture(inner = "rgba(255,255,255,1)", outer = "rgba(255,255,255,0)") {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, inner); gr.addColorStop(0.25, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const DOT = dotTexture();
const GLOW = dotTexture("rgba(255,170,90,.9)", "rgba(255,120,40,0)");

// stars
{
  const n = 900, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = rand() * Math.PI * 2, ph = Math.acos(1 - rand() * 0.9);
    pos.set([Math.sin(ph) * Math.cos(th) * 560, Math.cos(ph) * 560, Math.sin(ph) * Math.sin(th) * 560], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  var stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, map: DOT, transparent: true, depthWrite: false, fog: false, sizeAttenuation: false, color: 0xfff4e0 }));
  scene.add(stars);
}

/* ---------------- lights ---------------- */
const hemi = new THREE.HemisphereLight(0xffd2bf, 0x5a3a2a, 1.05); scene.add(hemi);
const sunL = new THREE.DirectionalLight(0xffb27a, 3.2);
sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048);
Object.assign(sunL.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 300 });
sunL.shadow.bias = -0.0005; scene.add(sunL, sunL.target);

/* ---------------- terrain ---------------- */
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, ...o });
{
  const SIZE = 360, SEG = 150;
  let g = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); g.rotateX(-Math.PI / 2); g.translate(0, 0, -5);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (hash(i, 1) - 0.5) * 1.2, z = p.getZ(i) + (hash(i, 2) - 0.5) * 1.2; p.setXYZ(i, x, heightAt(x, z), z); }
  g = g.toNonIndexed();
  const pp = g.attributes.position, col = new Float32Array(pp.count * 3), c = new THREE.Color();
  const SAND = new THREE.Color("#e6c48c"), G1 = new THREE.Color("#79a94f"), G2 = new THREE.Color("#5c9548"), G3 = new THREE.Color("#3f7a45"), ROCK = new THREE.Color("#8d7f96"), PEAK = new THREE.Color("#c9bfd8");
  for (let i = 0; i < pp.count; i += 3) {
    const h = (pp.getY(i) + pp.getY(i + 1) + pp.getY(i + 2)) / 3, r = hash(i, 9);
    if (h < 0.6) c.copy(SAND); else if (h < 5) c.copy(r > 0.5 ? G1 : G2); else if (h < 12) c.copy(r > 0.4 ? G2 : G3); else if (h < 20) c.copy(ROCK); else c.copy(PEAK);
    c.offsetHSL(0, 0, (r - 0.5) * 0.05);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const terrain = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
  terrain.receiveShadow = true; scene.add(terrain);
}

/* ---------------- water ---------------- */
const waterGeo = new THREE.PlaneGeometry(360, 360, 110, 110); waterGeo.rotateX(-Math.PI / 2); waterGeo.translate(0, -0.1, -5);
const waterBase = waterGeo.attributes.position.array.slice();
const water = new THREE.Mesh(waterGeo, new THREE.MeshStandardMaterial({ color: 0x2f8aa0, roughness: 0.12, metalness: 0.15, flatShading: true, transparent: true, opacity: 0.9 }));
water.receiveShadow = true; scene.add(water);
const waveAt = (x, z, t) => Math.sin(x * 0.18 + t * 1.2) * 0.12 + Math.cos(z * 0.15 + t * 0.9) * 0.12;

/* ---------------- trees & rocks ---------------- */
{
  const trunkG = new THREE.CylinderGeometry(0.22, 0.34, 1.8, 5); trunkG.translate(0, 0.9, 0);
  const pineG = new THREE.ConeGeometry(1.5, 3.8, 6); pineG.translate(0, 3.4, 0);
  const roundG = new THREE.IcosahedronGeometry(1.6, 0); roundG.translate(0, 2.9, 0);
  const rockG = new THREE.DodecahedronGeometry(1, 0);
  const N = 520, trunks = new THREE.InstancedMesh(trunkG, M(0x6b4a33), N), pines = new THREE.InstancedMesh(pineG, M(0xffffff), N), rounds = new THREE.InstancedMesh(roundG, M(0xffffff), N), rocks = new THREE.InstancedMesh(rockG, M(0x9b8ea6), 90);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), cc = new THREE.Color();
  let ti = 0, pi = 0, ri = 0, ki = 0;
  const PAL = ["#4f8f4a", "#5fa052", "#3f7a45", "#7aae4f", "#e8a640", "#d9663f"];
  for (let tries = 0; tries < 4000 && ti < N; tries++) {
    const x = (rand() - 0.5) * 340, z = (rand() - 0.5) * 340 - 5, d = riverDist(x, z), h = heightAt(x, z);
    if (d < 10 || h < 1.2 || h > 16) continue;
    if (PADS.some(p => Math.hypot(p.x - x, p.z - z) < 11)) continue;
    const s = 0.7 + rand() * 0.8; q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * 6.28);
    m.compose(ps.set(x, h - 0.2, z), q, sc.set(s, s, s));
    trunks.setMatrixAt(ti++, m);
    const autumn = rand() < 0.07;
    cc.set(PAL[autumn ? 4 + (rand() < 0.5 ? 0 : 1) : Math.floor(rand() * 4)]);
    if (rand() < 0.55) { pines.setMatrixAt(pi, m); pines.setColorAt(pi++, cc); } else { rounds.setMatrixAt(ri, m); rounds.setColorAt(ri++, cc); }
  }
  for (let tries = 0; tries < 800 && ki < 90; tries++) {
    const x = (rand() - 0.5) * 340, z = (rand() - 0.5) * 340 - 5, d = riverDist(x, z);
    if (d < 6 || d > 30) continue;
    const s = 0.4 + rand() * 1.3; q.setFromEuler(new THREE.Euler(rand(), rand(), rand()));
    m.compose(ps.set(x, heightAt(x, z), z), q, sc.set(s, s * 0.7, s)); rocks.setMatrixAt(ki++, m);
  }
  trunks.count = ti; pines.count = pi; rounds.count = ri; rocks.count = ki;
  for (const im of [trunks, pines, rounds, rocks]) { im.castShadow = true; im.receiveShadow = true; scene.add(im); }
}

/* ---------------- landmark builders ---------------- */
const anim = []; // per-frame callbacks
const clickables = [];
const box = (w, h, d, c, o) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "object" ? c : M(c, o)); me.castShadow = me.receiveShadow = true; return me; };
const cyl = (rt, rb, h, seg, c, o) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === "object" ? c : M(c, o)); me.castShadow = true; return me; };
const glowSprite = (s = 3, color = 0xffffff) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.set(s, s, s); return sp; };
const lampMat = () => M(0xffb347, { emissive: 0xff8a3d, emissiveIntensity: 2.2 });
function roof(w, d, h, c) { const g = new THREE.CylinderGeometry(0, 1, 1, 4, 1); g.rotateY(Math.PI / 4); const me = new THREE.Mesh(g, M(c)); me.scale.set(w * 0.72, h, d * 0.72); me.castShadow = true; return me; }
function gable(w, d, h, c) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); const me = new THREE.Mesh(g, M(c)); me.castShadow = true; return me; }

const BUILD = {
  ghat(g) {
    for (let i = 0; i < 4; i++) { const st = box(12 - i * 1.2, 0.6, 2.2, 0xd9b48a); st.position.set(0, -1.6 + i * 0.6, 6.5 - i * 2.2); g.add(st); }
    const base = box(5, 3.2, 5, 0xf1e3c8); base.position.set(0, 1.6, -1); g.add(base);
    const r = roof(5.4, 5.4, 3.6, 0xc4553a); r.position.set(0, 5, -1); g.add(r);
    const pole = cyl(0.06, 0.06, 3, 4, 0x553322); pole.position.set(0, 7.6, -1); g.add(pole);
    const flag = box(1.4, 0.8, 0.05, 0xff8a3d); flag.position.set(0.7, 8.6, -1); g.add(flag);
    anim.push(t => { flag.rotation.y = Math.sin(t * 3) * 0.3; });
    const door = box(1.4, 2.2, 0.1, lampMat()); door.position.set(0, 1.1, 1.55); g.add(door);
    for (let i = 0; i < 9; i++) { // diyas
      const dy = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 4), lampMat()); const step = i % 3;
      dy.position.set(-4 + i, -1.0 + step * 0.6, 6.4 - step * 2.2); g.add(dy);
      const gl = glowSprite(1.6); gl.position.copy(dy.position).y += 0.2; g.add(gl);
      anim.push(t => { gl.material.opacity = 0.65 + Math.sin(t * 9 + i * 2.1) * 0.25; });
    }
  },
  banyan(g) {
    const trunk = cyl(1.1, 1.8, 7, 7, 0x6a4a35); trunk.position.y = 3.5; g.add(trunk);
    const greens = [0x3f7d44, 0x4d8f47, 0x356b3c];
    for (let i = 0; i < 9; i++) {
      const c = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6 + rand() * 1.6, 0), M(greens[i % 3])); c.castShadow = true;
      const a = (i / 9) * Math.PI * 2; c.position.set(Math.cos(a) * 4.2 * (i % 2 ? 1 : 0.6), 8 + rand() * 2, Math.sin(a) * 4.2 * (i % 2 ? 1 : 0.6)); g.add(c);
    }
    for (let i = 0; i < 14; i++) { const r = cyl(0.07, 0.07, 5 + rand() * 2, 3, 0x7a5a42); const a = rand() * 6.28, d = 2.5 + rand() * 3.5; r.position.set(Math.cos(a) * d, 4.6, Math.sin(a) * d); g.add(r); }
    // swing
    const s1 = cyl(0.03, 0.03, 4, 3, 0xdddddd), s2 = s1.clone(); const seat = box(1.4, 0.15, 0.5, 0xc4553a);
    const swing = new THREE.Group(); s1.position.set(-0.6, -2, 0); s2.position.set(0.6, -2, 0); seat.position.y = -4; swing.add(s1, s2, seat); swing.position.set(3.2, 7.4, 2.5); g.add(swing);
    anim.push(t => { swing.rotation.x = Math.sin(t * 1.4) * 0.35; });
  },
  mill(g) {
    const house = box(6, 5, 5, 0xe9d6b6); house.position.set(-1, 2.5, -1); g.add(house);
    const r = gable(6.6, 5.6, 2.6, 0x8a4b3a); r.position.set(-1, 5, -1); g.add(r);
    const win = box(1.2, 1.2, 0.1, lampMat()); win.position.set(-2.4, 3, 1.55); g.add(win);
    const wheel = new THREE.Group(); const rim = new THREE.Mesh(new THREE.TorusGeometry(3, 0.25, 5, 14), M(0x7a5236)); rim.castShadow = true; wheel.add(rim);
    for (let i = 0; i < 10; i++) { const pd = box(0.2, 1.4, 1.4, 0x9a6a46); const a = (i / 10) * Math.PI * 2; pd.position.set(Math.cos(a) * 3, Math.sin(a) * 3, 0); pd.rotation.z = a; wheel.add(pd); }
    wheel.rotation.y = Math.PI / 2; wheel.position.set(2.8, 2.4, 2.6); g.add(wheel);
    anim.push((t, dt) => { wheel.rotation.x -= dt * 0.9; });
    // data cubes flowing out of the mill along a chute
    const cubes = [], cm = M(0x7df9ff, { emissive: 0x2ee6ff, emissiveIntensity: 1.8 });
    for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), cm); g.add(c); cubes.push(c); }
    const chute = box(0.9, 0.2, 7, 0x6a4a35); chute.position.set(-4.5, 1.5, 3); chute.rotation.x = 0.18; g.add(chute);
    anim.push(t => cubes.forEach((c, i) => { const k = ((t * 0.25 + i / cubes.length) % 1); c.position.set(-4.5, 2.2 - k * 1.2, -0.4 + k * 7); c.rotation.set(t * 2 + i, t + i, 0); }));
  },
  tower(g) {
    for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) { const l = cyl(0.12, 0.18, 12, 4, 0xb9b3c9); l.position.set(x * 0.75, 6, z * 0.75); l.rotation.set(z * 0.05, 0, -x * 0.05); g.add(l); }
    for (let y = 2; y < 12; y += 2.5) { const ring = box(2.4 - y * 0.08, 0.15, 2.4 - y * 0.08, 0xb9b3c9); ring.position.y = y; g.add(ring); }
    const head = new THREE.Group(); const dish = new THREE.Mesh(new THREE.SphereGeometry(2.4, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2.6), M(0xf3eefc, { side: THREE.DoubleSide }));
    dish.rotation.x = -Math.PI / 2 - 0.5; dish.castShadow = true; head.add(dish);
    const feed = cyl(0.05, 0.05, 2, 3, 0x888888); feed.rotation.x = Math.PI / 2 - 0.5; feed.position.set(0, 0.5, 1); head.add(feed);
    head.position.y = 12.6; g.add(head);
    const blink = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 4), M(0xff4d4d, { emissive: 0xff2222, emissiveIntensity: 3 })); blink.position.y = 14.6; g.add(blink);
    anim.push(t => { head.rotation.y = t * 0.4; blink.visible = Math.sin(t * 4) > 0; });
    const bars = [];
    for (let i = 0; i < 11; i++) { const b = box(0.5, 1, 0.5, M(0x4fd1c5, { emissive: 0x2ab3a6, emissiveIntensity: 1.4 })); b.position.set(-5 + i, 0.5, 4.5); g.add(b); bars.push(b); }
    anim.push(t => bars.forEach((b, i) => { const v = 0.3 + Math.abs(Math.sin(t * 3 + i * 0.7) * Math.sin(t * 1.3 + i * 0.3)) * 3.2; b.scale.y = v; b.position.y = v / 2 + 0.1; }));
  },
  market(g) {
    const aw = [0xff8a3d, 0x4fd1c5, 0xe2557a, 0xffd166];
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Group(); const c = box(2.6, 1.2, 1.6, 0xc59a6a); c.position.y = 0.6; s.add(c);
      for (const x of [-1.2, 1.2]) { const p = cyl(0.08, 0.08, 3, 4, 0x6a4a35); p.position.set(x, 1.5, 0.7); s.add(p); }
      const a = box(3, 0.15, 2.2, aw[i]); a.position.set(0, 3, 0.2); a.rotation.x = 0.25; s.add(a);
      s.position.set(-5.4 + i * 3.6, 0, -1 + (i % 2) * 1.2); g.add(s);
    }
    // bunting
    for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 3), M(aw[i % 4])); f.rotation.x = Math.PI; f.position.set(-6.5 + i, 4.2 - Math.sin((i / 13) * Math.PI) * 0.6, 2.5); g.add(f); }
  },
  workshop(g) {
    const h = box(6, 4, 5, 0x9c6b4a); h.position.y = 2; g.add(h);
    const r = gable(6.8, 5.6, 2.4, 0x3d5a73); r.position.y = 4; g.add(r);
    const ch = box(1, 3, 1, 0x7a6a6a); ch.position.set(1.8, 6.4, -1); g.add(ch);
    const win = box(1.6, 1.2, 0.1, lampMat()); win.position.set(-1.4, 2.4, 2.55); g.add(win);
    const gear = new THREE.Mesh(new THREE.TorusGeometry(1, 0.3, 4, 8), M(0xffd166, { metalness: 0.6, roughness: 0.4 })); gear.position.set(1.4, 2.6, 2.7); g.add(gear);
    anim.push((t, dt) => { gear.rotation.z += dt; });
    const puffs = []; for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), M(0xdedbe8, { transparent: true, opacity: 0.8 })); g.add(p); puffs.push(p); }
    anim.push(t => puffs.forEach((p, i) => { const k = (t * 0.3 + i / 6) % 1; p.position.set(1.8 + Math.sin(k * 6 + i) * 0.8, 8 + k * 7, -1 + k * 2); p.scale.setScalar(0.6 + k * 1.6); p.material.opacity = 0.8 * (1 - k); }));
  },
  lighthouse(g) {
    for (let i = 0; i < 6; i++) { const s = cyl(1.9 - i * 0.18, 2.05 - i * 0.18, 2.2, 10, i % 2 ? 0xffffff : 0xd94a3d); s.position.y = 1.1 + i * 2.2; g.add(s); }
    const room = cyl(0.9, 0.9, 1.6, 8, lampMat()); room.position.y = 14.1; g.add(room);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.5, 8), M(0x2b2350)); cap.position.y = 15.6; g.add(cap);
    const gl = glowSprite(7); gl.position.y = 14.1; g.add(gl);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4, 40, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beam.geometry.translate(0, -20, 0); beam.rotation.z = Math.PI / 2; const piv = new THREE.Group(); piv.add(beam); piv.position.y = 14.1; g.add(piv);
    anim.push(t => { piv.rotation.y = t * 0.8; });
  },
  stage(g) {
    // open-air stage with curtains, string lights, a twirling dancer and an amphitheatre
    const deck = box(9, 1, 6, 0x8a5a3a); deck.position.set(0, 0.5, -2); g.add(deck);
    const back = box(9, 5, 0.4, 0x5b2a5e); back.position.set(0, 3.5, -4.8); g.add(back);
    for (const x of [-4.2, 4.2]) { const p = cyl(0.25, 0.25, 6, 6, 0x6a4a35); p.position.set(x, 3, -1); g.add(p); const cur = box(1.6, 4.6, 0.2, 0xc4314b); cur.position.set(x * 0.86, 3.4, -1.2); g.add(cur); }
    const top = box(9.4, 0.8, 0.5, 0xc4314b); top.position.set(0, 5.9, -1.1); g.add(top);
    for (let r = 0; r < 3; r++) { const row = box(10 + r * 2, 0.5, 1.2, 0xd9b48a); row.position.set(0, 0.25 + r * 0.5, 3 + r * 1.3); g.add(row); }
    const bulbs = [];
    for (let i = 0; i < 13; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 4), M(0xffe28a, { emissive: 0xffc23d, emissiveIntensity: 2.4 })); b.position.set(-6 + i, 7.2 - Math.sin((i / 12) * Math.PI) * 1.1, 0.6); g.add(b); bulbs.push(b); }
    anim.push(t => bulbs.forEach((b, i) => { b.material.emissiveIntensity = 1.2 + Math.max(0, Math.sin(t * 3 - i * 0.7)) * 2.5; }));
    const dancer = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.8, 7), M(0xff8a3d)); body.position.y = 0.9; body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), M(0x8a5a3a)); head.position.y = 2.1;
    dancer.add(body, head); dancer.position.set(0, 1, -2); g.add(dancer);
    anim.push(t => { dancer.rotation.y = t * 2; dancer.position.y = 1 + Math.abs(Math.sin(t * 3)) * 0.35; });
  },
  post(g) {
    const h = box(5, 3.6, 4, 0xf0d9a8); h.position.y = 1.8; g.add(h);
    const r = gable(5.8, 4.6, 2, 0xc4553a); r.position.y = 3.6; g.add(r);
    const sign = box(3.2, 0.8, 0.15, 0x2b2350); sign.position.set(0, 3.1, 2.08); g.add(sign);
    const mb = cyl(0.5, 0.5, 1.6, 8, 0xd94a3d); mb.position.set(3.4, 0.8, 2); g.add(mb);
    const mt = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), M(0xd94a3d)); mt.position.set(3.4, 1.6, 2); g.add(mt);
    const win = box(1.2, 1.2, 0.1, lampMat()); win.position.set(-1.4, 1.6, 2.05); g.add(win);
    // paper planes circling
    const planes = []; for (let i = 0; i < 3; i++) { const pg = new THREE.ConeGeometry(0.35, 1.2, 3); pg.rotateX(Math.PI / 2); const p = new THREE.Mesh(pg, M(0xffffff)); g.add(p); planes.push(p); }
    anim.push(t => planes.forEach((p, i) => { const a = t * 0.7 + i * 2.1; p.position.set(Math.cos(a) * 5, 7 + Math.sin(a * 2) * 0.6, Math.sin(a) * 5); p.rotation.y = -a; }));
  },
};

const landmarks = STOPS.map((st, i) => {
  const g = new THREE.Group(), pad = PADS[i];
  BUILD[st.kind](g);
  g.position.set(pad.pos.x, pad.h, pad.pos.z);
  g.lookAt(pad.face.x, pad.h, pad.face.z);
  g.traverse(o => { if (o.isMesh) { o.userData.stop = i; clickables.push(o); } });
  scene.add(g);
  return g;
});

/* ---------------- project lanterns ---------------- */
const lanternGeo = new THREE.CylinderGeometry(0.55, 0.4, 1.1, 6);
function makeLantern(col = 0xff8a3d) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(lanternGeo, M(0xffc078, { emissive: col, emissiveIntensity: 2.4, transparent: true, opacity: 0.95 }));
  const gl = glowSprite(4.2); g.add(body, gl); g.userData.body = body; g.userData.glow = gl; return g;
}
const MKT = STOPS.findIndex(s => s.id === "market");
const projLanterns = PROJECTS.map((p, i) => {
  const s = STOPS[MKT].t + (i - (PROJECTS.length - 1) / 2) * 0.0036;
  const f = riverFrame(s, (i % 2 ? 1 : -1) * (1.5 + (i % 3)));
  const L = makeLantern(i % 3 === 0 ? 0xff6a3d : 0xff9a3d);
  L.position.set(f.p.x, 4 + (i % 4) * 1.4, f.p.z);
  L.userData.base = L.position.y; L.userData.project = i;
  L.userData.body.userData.project = i; clickables.push(L.userData.body);
  scene.add(L); return L;
});

/* ---------------- paper boat ---------------- */
function boatGeometry() {
  const V = (x, y, z) => [x, y, z];
  const stern = V(-1.7, 0.85, 0), bow = V(1.7, 0.85, 0), kA = V(-0.85, 0, 0), kB = V(0.85, 0, 0);
  const tris = [];
  for (const sz of [1, -1]) {
    const rA = V(-0.85, 0.72, 0.6 * sz), rB = V(0.85, 0.72, 0.6 * sz);
    const f = [[stern, kA, rA], [rA, kA, kB], [rA, kB, rB], [rB, kB, bow]];
    f.forEach(t => tris.push(...(sz > 0 ? t : [t[0], t[2], t[1]])));
  }
  const top = V(0, 2.0, 0);
  for (const sz of [1, -1]) {
    const a = V(-0.85, 0.72, 0.22 * sz), b = V(0.85, 0.72, 0.22 * sz);
    tris.push(...(sz > 0 ? [a, b, top] : [b, a, top]));
  }
  tris.push(V(-0.85, 0.72, 0.22), top, V(-0.85, 0.72, -0.22), V(0.85, 0.72, -0.22), top, V(0.85, 0.72, 0.22));
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(tris.flat(), 3)); g.computeVertexNormals();
  g.rotateY(-Math.PI / 2); g.scale(1.5, 1.5, 1.5); return g;
}
const boat = new THREE.Group();
const hull = new THREE.Mesh(boatGeometry(), M(0xfff4e3, { side: THREE.DoubleSide, roughness: 0.7 }));
hull.castShadow = true; hull.userData.boat = true; clickables.push(hull);
const boatLamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 4), lampMat()); boatLamp.position.set(0, 1.4, -2.2);
const boatGlow = glowSprite(2.6); boatGlow.position.copy(boatLamp.position);
boat.add(hull, boatLamp, boatGlow); scene.add(boat);

/* ---------------- lotuses (collectibles) ---------------- */
const petalG = new THREE.SphereGeometry(0.5, 5, 3); petalG.scale(0.5, 0.35, 1); petalG.translate(0, 0.15, 0.45);
const lotuses = FACTS.map((fact, i) => {
  const s = 0.08 + i * 0.092 + (i % 2 ? 0.02 : -0.01);
  const f = riverFrame(s, (i % 2 ? 1 : -1) * (2.6 + rand() * 0.9));
  const g = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.CircleGeometry(1.3, 9), M(0x3f8f4a, { side: THREE.DoubleSide })); pad.rotation.x = -Math.PI / 2; g.add(pad);
  const pm = M(0xffb3d1, { emissive: 0xff5fa2, emissiveIntensity: 1.1 });
  for (let k = 0; k < 8; k++) { const p = new THREE.Mesh(petalG, pm); p.rotation.set(-0.5 - (k % 2) * 0.35, (k / 8) * Math.PI * 2, 0); g.add(p); }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 4), M(0xffe07a, { emissive: 0xffc23d, emissiveIntensity: 2 })); core.position.y = 0.35; g.add(core);
  const gl = glowSprite(3.4, 0xff7ab8); gl.position.y = 0.6; g.add(gl);
  g.position.set(f.p.x, 0.1, f.p.z); g.userData = { fact, got: false, pop: 0 };
  scene.add(g); return g;
});
let lotusFound = 0;

/* ---------------- particles: fireflies, rain, splashes, wakes ---------------- */
const fireflies = (() => {
  const n = 220, pos = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) {
    const s = rand(), f = riverFrame(s, (rand() < 0.5 ? -1 : 1) * (6 + rand() * 12));
    const y = Math.max(heightAt(f.p.x, f.p.z), 0) + 1 + rand() * 4; base.push([f.p.x, y, f.p.z, rand() * 6.28]); pos.set([f.p.x, y, f.p.z], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.55, map: DOT, color: 0xffe28a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(pts);
  return { pts, base };
})();
const rain = (() => {
  const n = 1400, pos = new Float32Array(n * 6);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const ls = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xbfd2ff, transparent: true, opacity: 0.45 }));
  ls.visible = false; ls.frustumCulled = false; scene.add(ls);
  const drops = Array.from({ length: n }, () => [(rand() - 0.5) * 90, rand() * 45, (rand() - 0.5) * 90]);
  return { ls, drops, on: false, k: 0 };
})();
const splash = (() => {
  const n = 260, pos = new Float32Array(n * 3).fill(-999), vel = new Float32Array(n * 3), life = new Float32Array(n);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.35, map: DOT, color: 0xdff6ff, transparent: true, depthWrite: false }));
  pts.frustumCulled = false; scene.add(pts);
  let head = 0;
  return {
    burst(p, count = 20, power = 4, color) {
      if (color) pts.material.color.set(color);
      for (let k = 0; k < count; k++) { const i = head++ % n; pos.set([p.x, p.y, p.z], i * 3); const a = rand() * 6.28, r = rand() * power * 0.4; vel.set([Math.cos(a) * r, power * (0.5 + rand() * 0.7), Math.sin(a) * r], i * 3); life[i] = 1; }
    },
    update(dt) {
      for (let i = 0; i < n; i++) { if (life[i] <= 0) continue; life[i] -= dt * 0.9; vel[i * 3 + 1] -= 12 * dt; for (let k = 0; k < 3; k++) pos[i * 3 + k] += vel[i * 3 + k] * dt; if (life[i] <= 0 || pos[i * 3 + 1] < -0.2) { life[i] = 0; pos[i * 3 + 1] = -999; } }
      g.attributes.position.needsUpdate = true;
    },
  };
})();
const wakes = Array.from({ length: 18 }, () => {
  const r = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 24), new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0, depthWrite: false }));
  r.rotation.x = -Math.PI / 2; r.userData.life = 0; scene.add(r); return r;
});
let wakeI = 0, wakeTimer = 0;
function ring(p, big = 1) { const r = wakes[wakeI++ % wakes.length]; r.position.set(p.x, 0.15, p.z); r.scale.setScalar(big); r.userData.life = 1; r.userData.big = big; }

// fish
const fish = (() => {
  const g = new THREE.Group(); const bg = new THREE.ConeGeometry(0.35, 1.4, 5); bg.rotateX(Math.PI / 2);
  const b = new THREE.Mesh(bg, M(0xffa24d, { emissive: 0xff7a2d, emissiveIntensity: 0.4 })); const tl = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.5, 3), M(0xffd166)); tl.rotation.x = -Math.PI / 2; tl.position.z = -0.85;
  g.add(b, tl); g.visible = false; scene.add(g); return { g, t: -1, from: new THREE.Vector3(), to: new THREE.Vector3(), next: 3 };
})();

/* wish lanterns (released by visitors) */
const wishes = [];
function releaseLantern(p, delay = 0) {
  const L = makeLantern(); L.position.copy(p); L.userData.v = new THREE.Vector3((rand() - 0.5) * 0.6, 2 + rand() * 1.5, (rand() - 0.5) * 0.6); L.userData.age = -delay; L.visible = delay <= 0;
  scene.add(L); wishes.push(L);
}

/* ---------------- labels ---------------- */
const labelEls = STOPS.map((st, i) => {
  const el = document.createElement("div"); el.className = "lbl"; el.innerHTML = `<span>${st.icon}</span>${st.name}`;
  $("#labels").appendChild(el); return el;
});
const LABEL_H = { ghat: 10, banyan: 14, mill: 10, tower: 17, market: 6, workshop: 12, lighthouse: 18, stage: 9, post: 9 };

/* ---------------- sound ---------------- */
const Sound = {
  ctx: null, on: false,
  init() {
    if (this.ctx) return;
    const C = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    this.master = C.createGain(); this.master.gain.value = 0; this.master.connect(C.destination);
    const buf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    const mk = (type, f, gain) => { const s = C.createBufferSource(); s.buffer = buf; s.loop = true; const fl = C.createBiquadFilter(); fl.type = type; fl.frequency.value = f; const g = C.createGain(); g.gain.value = gain; s.connect(fl).connect(g).connect(this.master); s.start(); return g; };
    this.water = mk("lowpass", 420, 0.5);
    const rb = C.createBuffer(1, C.sampleRate * 2, C.sampleRate), rd = rb.getChannelData(0); for (let i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1;
    const rs = C.createBufferSource(); rs.buffer = rb; rs.loop = true; const hp = C.createBiquadFilter(); hp.type = "bandpass"; hp.frequency.value = 2500; hp.Q.value = 0.5; this.rainG = C.createGain(); this.rainG.gain.value = 0; rs.connect(hp).connect(this.rainG).connect(this.master); rs.start();
  },
  toggle() { this.init(); this.on = !this.on; this.ctx.resume(); this.master.gain.setTargetAtTime(this.on ? 0.55 : 0, this.ctx.currentTime, 0.3); return this.on; },
  rain(on) { if (this.ctx) this.rainG.gain.setTargetAtTime(on ? 0.09 : 0, this.ctx.currentTime, 0.8); },
  notes(freqs, gap = 0.09, vol = 0.16) {
    if (!this.on) return; const C = this.ctx, t0 = C.currentTime;
    freqs.forEach((f, i) => { const o = C.createOscillator(), o2 = C.createOscillator(), g = C.createGain(); o.type = "sine"; o2.type = "triangle"; o.frequency.value = f; o2.frequency.value = f * 2; const t = t0 + i * gap; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4); o.connect(g); o2.connect(g); g.connect(this.master); o.start(t); o2.start(t); o.stop(t + 1.5); o2.stop(t + 1.5); });
  },
  bloop() { if (!this.on) return; const C = this.ctx, o = C.createOscillator(), g = C.createGain(), t = C.currentTime; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.25); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.35); },
};
const PENTA = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];

/* ---------------- state ---------------- */
const state = { mode: "intro", s: STOPS[0].t, lat: 0, vel: 0, latVel: 0, target: null, from: 0, tt: 0, dur: 1, docked: -1, panel: -1, spin: 0, yaw: 0, keys: {}, viewK: 0, introT: 0 };
const camPos = new THREE.Vector3(0, 90, 150), camLook = new THREE.Vector3(0, 0, -5);

/* ---------------- UI ---------------- */
const panel = $("#panel"), pBody = $("#pBody");
function renderStopsRibbon() {
  const wrap = $("#stops");
  STOPS.forEach((st, i) => {
    const b = document.createElement("button"); b.className = "stop"; b.style.left = `${st.t * 100}%`; b.innerHTML = `${st.icon}<span class="tip">${st.name}</span>`; b.setAttribute("aria-label", `Sail to ${st.name}`);
    b.addEventListener("click", () => travelTo(i)); wrap.appendChild(b);
  });
}
renderStopsRibbon();

function openPanel(i) {
  const st = STOPS[i]; state.panel = i;
  $("#stopNo").textContent = `Stop ${i + 1} of ${STOPS.length}`; $("#pIcon").textContent = st.icon; $("#pTitle").textContent = st.name;
  pBody.innerHTML = st.html; pBody.scrollTop = 0;
  $("#onwardBtn").textContent = i < STOPS.length - 1 ? `Float on to ${STOPS[i + 1].name} →` : "Back to the start ↺";
  panel.classList.add("open"); panel.setAttribute("aria-hidden", "false"); document.body.classList.add("panel-open");
  if (st.id === "market") renderProjects();
  if (st.id === "post") $("#wishBtn").addEventListener("click", () => {
    releaseLantern(boat.position.clone().add(new THREE.Vector3(0, 2, 0))); Sound.notes([523.25, 659.25, 783.99, 1046.5], 0.12);
    $("#wishMsg").textContent = ["Your lantern is up. Make a wish!", "Another one! The sky says thanks.", "You're lighting up the valley."][Math.min(wishes.length - 1, 2)] || "";
  });
  Sound.notes([PENTA[i % 8], PENTA[(i + 2) % 8]], 0.14, 0.12);
}
function closePanel() { state.panel = -1; panel.classList.remove("open"); panel.setAttribute("aria-hidden", "true"); document.body.classList.remove("panel-open"); }
let projCat = "All";
function renderProjects(sel = -1) {
  const list = $("#plist"), det = $("#pdetail"), cats = $("#cats"); if (!list) return;
  cats.innerHTML = CATS.map(c => `<button class="${c === projCat ? "on" : ""}" data-c="${c}">${c} <small>${c === "All" ? PROJECTS.length : PROJECTS.filter(p => p.cat === c).length}</small></button>`).join("");
  cats.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { projCat = b.dataset.c; renderProjects(sel); }));
  list.innerHTML = PROJECTS.map((p, i) => (projCat === "All" || p.cat === projCat) ? `<button data-i="${i}" class="${i === sel ? "on" : ""}">🏮 ${p.n}</button>` : "").join("");
  list.querySelectorAll("button").forEach(b => b.addEventListener("click", () => selectProject(+b.dataset.i)));
  if (sel >= 0) {
    const p = PROJECTS[sel];
    det.innerHTML = `<span class="tag">${p.cat} · ${p.date}</span><b>${p.n}</b><p>${p.d}</p><span class="chips">${p.stack.map(x => `<i>${x}</i>`).join("")}</span><p>${p.repo ? `<a href="${LINKS.github + p.repo}" target="_blank" rel="noopener">Code ↗</a>` : ""}${p.live ? `<a href="${p.live}" target="_blank" rel="noopener">Live ↗</a>` : ""}</p>`;
  }
}
let selProj = -1;
function selectProject(i) { if (projCat !== "All" && PROJECTS[i].cat !== projCat) projCat = "All"; selProj = i; renderProjects(i); Sound.notes([PENTA[i % 8] * 2], 0, 0.1); }

$("#closePanel").addEventListener("click", closePanel);
$("#onwardBtn").addEventListener("click", () => travelTo(state.panel < STOPS.length - 1 ? state.panel + 1 : 0));
$("#prevBtn").addEventListener("click", () => travelTo(Math.max(0, currentIndex() - 1)));
$("#nextBtn").addEventListener("click", () => travelTo(Math.min(STOPS.length - 1, currentIndex() + (state.docked >= 0 ? 1 : 0))));
$("#homeBtn").addEventListener("click", () => { if (state.mode === "intro") return; travelTo(0); });
$("#sailBtn").addEventListener("click", startSailing);
const quick = $("#quick");
function openQuick() { buildQuick(); quick.classList.add("open"); quick.setAttribute("aria-hidden", "false"); $("#closeQuick").focus(); }
$("#quickBtn").addEventListener("click", openQuick); $("#introQuick").addEventListener("click", openQuick);
$("#closeQuick").addEventListener("click", () => { quick.classList.remove("open"); quick.setAttribute("aria-hidden", "true"); });
quick.addEventListener("click", e => { if (e.target === quick) $("#closeQuick").click(); });
$("#soundBtn").addEventListener("click", e => { const on = Sound.toggle(); e.currentTarget.setAttribute("aria-pressed", on); e.currentTarget.firstChild.textContent = on ? "🔊 " : "🔇 "; if (on) Sound.rain(rain.on); });
$("#rainBtn").addEventListener("click", e => { rain.on = !rain.on; e.currentTarget.setAttribute("aria-pressed", rain.on); Sound.rain(rain.on); toast(rain.on ? "<b>Monsoon!</b>Bengaluru weather, right on schedule." : "<b>Clear skies</b>The fireflies are back."); });

function buildQuick() {
  if ($("#quickBody").childElementCount) return;
  const secs = STOPS.map(st => {
    let h = st.html.replace(/<button[^>]*id="wishBtn"[^]*?<\/button><p[^>]*id="wishMsg"><\/p>/, "");
    if (st.id === "market") h = `<div class="qproj">${PROJECTS.map(p => `<div><b>${p.n}</b> <span class="muted">· ${p.cat} · ${p.date}</span><p>${p.d} <span class="muted">[${p.stack.join(", ")}]</span>${p.repo ? `<a href="${LINKS.github + p.repo}" target="_blank" rel="noopener">code</a>` : ""}${p.live ? ` · <a href="${p.live}" target="_blank" rel="noopener">live</a>` : ""}</p></div>`).join("")}</div>`;
    return `<section><h2>${st.icon} ${st.name}</h2>${h}</section>`;
  }).join("");
  $("#quickBody").innerHTML = `<p class="kicker">The 30-second version</p><h1>Hima Varshini</h1>${secs}`;
}

let toastT;
function toast(html, ms = 3200) { const t = $("#toast"); t.innerHTML = html; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms); }

function currentIndex() { let best = 0, bd = 9; STOPS.forEach((st, i) => { const d = Math.abs(st.t - state.s); if (d < bd) { bd = d; best = i; } }); return best; }
function travelTo(i) {
  if (state.mode === "intro") startSailing();
  closePanel(); state.docked = -1;
  state.mode = "auto"; state.from = state.s; state.target = i; state.tt = 0;
  state.dur = reduced ? 0.3 : clamp(Math.abs(STOPS[i].t - state.s) * 22, 1.4, 6);
  state.vel = 0;
}
function startSailing() {
  if (state.mode !== "intro") return;
  document.body.classList.remove("intro-on");
  state.mode = "auto"; state.from = state.s; state.target = 0; state.tt = 0; state.dur = 2.2;
  setTimeout(() => $("#keys").classList.add("hide"), 9000);
  if (isTouch) $("#keys").innerHTML = "Drag ↑ to sail · drag ↔ to steer · tap anything that glows";
}

/* ---------------- input ---------------- */
addEventListener("keydown", e => {
  if (e.target.matches?.("input,textarea") || quick.classList.contains("open")) { if (e.key === "Escape") $("#closeQuick").click(); return; }
  const k = e.key.toLowerCase();
  if (state.mode === "intro" && (k === "enter" || k === " ")) { startSailing(); e.preventDefault(); return; }
  if (["w", "s", "a", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
    state.keys[k] = true;
    if (state.mode === "docked" || (state.mode === "auto" && state.tt > 0.15)) state.mode = "free";
    e.preventDefault();
  }
  if (k === "escape") closePanel();
});
addEventListener("keyup", e => { state.keys[e.key.toLowerCase()] = false; });
addEventListener("wheel", e => {
  if (state.mode === "intro" || e.target.closest?.(".panel,.quick")) return;
  state.mode = "free"; state.vel = clamp(state.vel + Math.sign(e.deltaY) * 0.0045, -0.04, 0.04);
}, { passive: true });

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let drag = null;
canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, yaw: state.yaw, moved: false, touch: e.pointerType === "touch" }; });
addEventListener("pointermove", e => {
  ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 6) drag.moved = true;
    if (drag.touch && state.mode !== "intro") { // touch: drag up to sail, sideways to steer
      const K = state.keys; K.w = dy < -25; K.s = dy > 25; K.d = dx > 25; K.a = dx < -25;
      if ((K.w || K.s || K.a || K.d) && (state.mode === "docked" || state.mode === "auto")) state.mode = "free";
    } else state.yaw = clamp(drag.yaw - dx * 0.005, -1.3, 1.3);
  }
});
addEventListener("pointerup", e => {
  if (drag && !drag.moved && e.target === canvas) click(e);
  if (drag && drag.touch) Object.assign(state.keys, { w: false, s: false, a: false, d: false });
  drag = null;
});
function pick(e) {
  ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera); const hit = ray.intersectObjects(clickables, false)[0]; return hit && hit.object;
}
function click(e) {
  if (state.mode === "intro") return;
  const o = pick(e); if (!o) return;
  if (o.userData.boat) { state.spin = 1; splash.burst(boat.position.clone().setY(0.4), 30, 5, 0xdff6ff); ring(boat.position, 1.6); Sound.bloop(); toast(["<b>Wheee!</b>", "<b>Paper boats are tougher than they look.</b>", "<b>Splash!</b>Do that again, I dare you."][Math.floor(Math.random() * 3)], 1600); return; }
  if (o.userData.project !== undefined) { const i = o.userData.project; if (state.panel !== MKT) { travelTo(MKT); setTimeout(() => selectProject(i), state.dur * 1000 + 300); } else selectProject(i); return; }
  if (o.userData.stop !== undefined) travelTo(o.userData.stop);
}
canvas.addEventListener("pointermove", e => { if (drag) return; const o = isTouch ? null : pick(e); canvas.style.cursor = o ? "pointer" : "grab"; });

/* ---------------- loop ---------------- */
const clock = new THREE.Clock();
const look = new THREE.Vector3(), want = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
let fps = 60, lowQ = false;

function update(dt, t) {
  // --- boat motion
  if (state.mode === "auto") {
    state.tt += dt / state.dur; const k = ease(clamp(state.tt, 0, 1));
    state.s = lerp(state.from, STOPS[state.target].t, k); state.lat = lerp(state.lat, 0, dt * 2);
    if (state.tt >= 1) { state.mode = "docked"; state.docked = state.target; openPanel(state.target); }
  } else if (state.mode === "free" || state.mode === "docked") {
    const K = state.keys, fwd = (K.w || K.arrowup ? 1 : 0) - (K.s || K.arrowdown ? 1 : 0), lr = (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0);
    if (fwd || lr) state.mode = "free";
    state.vel = clamp(state.vel + fwd * dt * 0.03, -0.03, 0.03); state.vel *= Math.pow(fwd ? 0.6 : 0.25, dt);
    state.latVel = lerp(state.latVel, lr * 6, dt * 3); state.lat = clamp(state.lat + state.latVel * dt, -3.6, 3.6);
    state.s = clamp(state.s + state.vel * dt, 0.005, 0.995);
    if (state.mode === "free") {
      let ns = -1; STOPS.forEach((st, i) => { if (Math.abs(st.t - state.s) < 0.016) ns = i; });
      if (ns !== state.docked) { state.docked = ns; if (ns >= 0) openPanel(ns); else if (Math.abs(state.vel) > 0.004) closePanel(); }
    }
  }
  const f = riverFrame(state.s, state.lat);
  const wy = waveAt(f.p.x, f.p.z, t);
  boat.position.set(f.p.x, wy + 0.05, f.p.z);
  tmpV.copy(f.p).add(f.t); boat.lookAt(tmpV.x, boat.position.y, tmpV.z);
  const speed = state.mode === "auto" ? Math.abs(STOPS[state.target].t - state.from) / state.dur : Math.abs(state.vel);
  boat.rotateZ(Math.sin(t * 1.7) * 0.06 - state.latVel * 0.03); boat.rotateX(Math.sin(t * 1.3) * 0.04 - speed * 1.5);
  if (state.spin > 0) { state.spin = Math.max(0, state.spin - dt * 1.4); hull.rotation.y = ease(1 - state.spin) * Math.PI * 2; hull.position.y = Math.sin((1 - state.spin) * Math.PI) * 1.4; } else { hull.rotation.y = 0; hull.position.y = 0; }

  // wakes
  wakeTimer -= dt; if (speed > 0.002 && wakeTimer <= 0 && state.mode !== "intro") { wakeTimer = 0.18; ring(boat.position.clone().addScaledVector(f.t, -2), 0.8); }
  wakes.forEach(r => { if (r.userData.life <= 0) return; r.userData.life -= dt * 0.6; const k = 1 - r.userData.life; r.scale.setScalar((0.8 + k * 4) * r.userData.big); r.material.opacity = r.userData.life * 0.45; });

  // lotuses
  lotuses.forEach((L, i) => {
    const u = L.userData;
    if (!u.got) {
      L.position.y = waveAt(L.position.x, L.position.z, t) + 0.05; L.rotation.y = t * 0.3 + i;
      if (state.mode !== "intro" && Math.hypot(L.position.x - boat.position.x, L.position.z - boat.position.z) < 1.9) {
        u.got = true; u.pop = 1; lotusFound++;
        splash.burst(L.position.clone().setY(0.6), 40, 6, 0xffb3d1); ring(L.position, 1.4);
        Sound.notes([PENTA[i % 5 + 2], PENTA[(i + 2) % 5 + 3], PENTA[7]], 0.08);
        const c = $("#lotusCount"); c.querySelector("b").textContent = lotusFound; c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop");
        if (lotusFound === lotuses.length) {
          toast("<b>All 10 lotuses! 🎉</b>You found everything. The valley is celebrating.", 5200);
          for (let k = 0; k < 40; k++) releaseLantern(new THREE.Vector3(boat.position.x + (rand() - 0.5) * 70, 1, boat.position.z + (rand() - 0.5) * 70), k * 0.12);
          Sound.notes([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.15, 0.18);
        } else toast(`<b>🪷 Lotus ${lotusFound}/10</b>${u.fact}`);
      }
    } else if (u.pop > 0) { u.pop -= dt * 1.5; const k = Math.max(u.pop, 0); L.scale.setScalar(1 + (1 - k) * 1.5); L.position.y += dt * 3; L.traverse(o => { if (o.material) { o.material.transparent = true; o.material.opacity = k; } }); if (u.pop <= 0) L.visible = false; }
  });

  // project lanterns
  projLanterns.forEach((L, i) => { L.position.y = L.userData.base + Math.sin(t * 1.1 + i) * 0.35; L.rotation.y = t * 0.4 + i; const s = i === selProj ? 1.5 : 1; L.scale.lerp(tmpT.set(s, s, s), dt * 6); });
  // wish lanterns
  for (let i = wishes.length - 1; i >= 0; i--) {
    const L = wishes[i]; L.userData.age += dt; if (L.userData.age < 0) continue; L.visible = true;
    L.position.addScaledVector(L.userData.v, dt); L.position.x += Math.sin(t + i) * dt * 0.5; L.rotation.y += dt;
    if (L.userData.age > 40) { scene.remove(L); wishes.splice(i, 1); }
  }

  // fish
  fish.next -= dt;
  if (fish.t < 0 && fish.next <= 0 && state.mode !== "intro") {
    const ahead = riverFrame(clamp(state.s + 0.02 + rand() * 0.02, 0, 1), (rand() - 0.5) * 6);
    fish.from.copy(ahead.p); fish.to.copy(ahead.p).addScaledVector(ahead.side, (rand() < 0.5 ? -1 : 1) * 3.5).addScaledVector(ahead.t, 2);
    fish.t = 0; fish.g.visible = true; fish.next = 4 + rand() * 6; ring(fish.from, 1); splash.burst(fish.from.clone().setY(0.3), 12, 4);
  }
  if (fish.t >= 0) {
    fish.t += dt * 0.9; const k = fish.t;
    fish.g.position.lerpVectors(fish.from, fish.to, k); fish.g.position.y = Math.sin(k * Math.PI) * 3 - 0.2;
    tmpV.lerpVectors(fish.from, fish.to, Math.min(k + 0.05, 1)); tmpV.y = Math.sin(Math.min(k + 0.05, 1) * Math.PI) * 3 - 0.2; fish.g.lookAt(tmpV);
    if (k >= 1) { fish.t = -1; fish.g.visible = false; ring(fish.to, 1); splash.burst(fish.to.clone().setY(0.3), 14, 4); if (Math.random() < 0.3) Sound.bloop(); }
  }
  splash.update(dt);

  // water waves (skip every other frame on slow devices)
  if (!lowQ || (Math.floor(t * 60) % 2 === 0)) {
    const a = waterGeo.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) a[i + 1] = waterBase[i + 1] + waveAt(waterBase[i], waterBase[i + 2], t);
    waterGeo.attributes.position.needsUpdate = true;
  }

  // fireflies
  { const a = fireflies.pts.geometry.attributes.position.array; fireflies.base.forEach((b, i) => { a[i * 3] = b[0] + Math.sin(t * 0.7 + b[3]) * 1.2; a[i * 3 + 1] = b[1] + Math.sin(t * 1.3 + b[3] * 2) * 0.6; a[i * 3 + 2] = b[2] + Math.cos(t * 0.6 + b[3]) * 1.2; }); fireflies.pts.geometry.attributes.position.needsUpdate = true; fireflies.pts.material.opacity = (0.55 + Math.sin(t * 2) * 0.25) * (1 - rain.k); }

  // rain & mood
  rain.k = lerp(rain.k, rain.on ? 1 : 0, dt * 1.2);
  rain.ls.visible = rain.k > 0.02;
  if (rain.ls.visible) {
    const a = rain.ls.geometry.attributes.position.array, c = boat.position;
    rain.drops.forEach((d, i) => { d[1] -= dt * 38; if (d[1] < 0) { d[1] = 45; d[0] = (rand() - 0.5) * 90; d[2] = (rand() - 0.5) * 90; if (rand() < 0.05) ring({ x: c.x + d[0] * 0.3, z: c.z + d[2] * 0.3 }, 0.35); } a.set([c.x + d[0], d[1], c.z + d[2], c.x + d[0] + 0.15, d[1] + 1.1, c.z + d[2]], i * 6); });
    rain.ls.geometry.attributes.position.needsUpdate = true; rain.ls.material.opacity = 0.45 * rain.k;
  }
  skyMat.uniforms.rain.value = rain.k; scene.fog.color.lerpColors(FOG_DUSK, FOG_RAIN, rain.k); scene.fog.near = lerp(90, 40, rain.k); scene.fog.far = lerp(300, 180, rain.k);
  sunL.intensity = lerp(3.2, 0.9, rain.k); stars.material.opacity = 1 - rain.k; stars.material.transparent = true;

  anim.forEach(fn => fn(t, dt));

  // --- camera
  if (state.mode === "intro") {
    state.introT += dt * (reduced ? 0 : 0.05);
    const a = state.introT + 0.6; want.set(Math.cos(a) * 150, 95, Math.sin(a) * 150 - 5); look.set(0, 0, -5);
    camPos.lerp(want, 1 - Math.pow(0.2, dt)); camLook.lerp(look, 1 - Math.pow(0.2, dt));
  } else {
    const docked = state.mode === "docked" && state.docked >= 0, lm = docked ? PADS[state.docked].pos : null;
    const lh = docked ? LABEL_H[STOPS[state.docked].kind] : 0, back = docked ? 12 + lh * 0.45 : 13, height = docked ? 5 + lh * 0.45 : 6.5;
    if (docked) {
      tmpV.set(lm.x - boat.position.x, 0, lm.z - boat.position.z).normalize().applyAxisAngle(up, state.yaw * 0.8);
      want.copy(boat.position).addScaledVector(tmpV, -back).addScaledVector(f.t, -5).setY(boat.position.y + height);
      look.set(lerp(boat.position.x, lm.x, 0.6), 2 + lh * 0.4, lerp(boat.position.z, lm.z, 0.6));
    } else {
      tmpV.copy(f.t).applyAxisAngle(up, state.yaw);
      want.copy(boat.position).addScaledVector(tmpV, -back).setY(boat.position.y + height);
      look.copy(boat.position).addScaledVector(f.t, 6).setY(1.5);
    }
    const gh = heightAt(want.x, want.z); if (want.y < gh + 3) want.y = gh + 3;
    const k = 1 - Math.pow(state.introT > -1 ? 0.12 : 0.5, dt);
    camPos.lerp(want, k); camLook.lerp(look, k);
    if (!drag) state.yaw *= Math.pow(0.4, dt);
  }
  camera.position.copy(camPos); camera.lookAt(camLook);

  // shift the view when the panel is open (desktop)
  state.viewK = lerp(state.viewK, state.panel >= 0 ? 1 : 0, dt * 4);
  const w = innerWidth, h = innerHeight;
  if (state.viewK > 0.001) camera.setViewOffset(w, h, w > 760 ? state.viewK * Math.min(220, w * 0.16) : 0, w > 760 ? 0 : state.viewK * h * 0.24, w, h); else camera.clearViewOffset();

  sunL.position.copy(boat.position).addScaledVector(SUN, 120); sunL.target.position.copy(boat.position);

  // labels
  labelEls.forEach((el, i) => {
    const p = PADS[i].pos; tmpV.set(p.x, PADS[i].h + LABEL_H[STOPS[i].kind], p.z);
    const dist = tmpV.distanceTo(camera.position); tmpV.project(camera);
    const vis = tmpV.z < 1 && dist < 110 && Math.abs(tmpV.x) < 1.1 && Math.abs(tmpV.y) < 1.1;
    el.style.opacity = vis ? clamp(1.4 - dist / 110, 0, 1) : 0;
    if (vis) el.style.transform = `translate(${(tmpV.x * 0.5 + 0.5) * w}px, ${(-tmpV.y * 0.5 + 0.5) * h}px) translate(-50%,-100%)`;
    el.classList.toggle("here", i === state.docked);
  });

  // HUD sign + ribbon
  const ci = currentIndex();
  $("#boatmark").style.left = `calc(18px + (100% - 36px) * ${state.s})`;
  document.querySelectorAll(".stop").forEach((b, i) => b.classList.toggle("on", i === state.docked));
  if (state.mode === "docked" || (state.mode === "free" && state.docked >= 0)) {
    signSet("Docked at", STOPS[state.docked].name, state.docked < STOPS.length - 1 ? `next · ${STOPS[state.docked + 1].name}` : "end of the river");
  } else if (state.mode === "auto") signSet("Sailing to", STOPS[state.target].name, "~ ~ ~");
  else if (state.mode === "free") { const dir = state.vel >= 0 ? 1 : -1; const nx = STOPS.find((st, i) => (dir > 0 ? st.t > state.s : false)) || STOPS[ci]; signSet("Drifting toward", nx.name, `${lotusFound}/10 lotuses`); }
}
let lastSign = "";
function signSet(a, b, c) { const k = a + b + c; if (k === lastSign) return; lastSign = k; $("#signTop").textContent = a; $("#signNow").textContent = b; $("#signNext").textContent = c; }

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  fps = lerp(fps, 1 / Math.max(dt, 0.001), 0.05);
  if (!lowQ && t > 4 && fps < 32) { lowQ = true; renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); }
  update(dt, t);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

function fallback() {
  document.body.classList.remove("intro-on");
  document.querySelector("#loader")?.classList.add("gone");
  document.querySelector(".hud-top").style.display = "none";
  document.querySelector("#ribbon").style.display = "none";
  document.querySelector("#intro").style.display = "none";
  buildQuick(); const q = document.querySelector("#quick"); q.classList.add("open"); document.querySelector("#closeQuick").style.display = "none";
}

if (location.search.includes("debug")) { window.__river = state; let simT = 0; window.__step = (sec) => { for (let i = 0; i < sec * 30; i++) { simT += 1 / 30; update(1 / 30, simT + clock.elapsedTime); } renderer.render(scene, camera); }; }
update(0.016, 0); renderer.render(scene, camera);
requestAnimationFrame(() => { $("#loader").classList.add("gone"); frame(); });
