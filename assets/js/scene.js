// Fullstacktics 3D stage.
// Clay models (exported from the Blender ad scene) sit at "stations" along a path; the camera
// glides to the station of whichever section is in view. Light, warm, brand palette.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const root = document.documentElement;
const canvas = document.getElementById("stage");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
} catch (err) {
  root.classList.add("no-webgl");
  throw err;
}

const C = {
  cream: new THREE.Color("#FFF6EC"),
  terracotta: new THREE.Color("#E4572E"),
  amber: new THREE.Color("#F4A340"),
  peach: new THREE.Color("#FFD9B8"),
  blush: new THREE.Color("#F7B9A1"),
  sand: new THREE.Color("#EBD9C6"),
  white: new THREE.Color("#FFFDF9"),
  espresso: new THREE.Color("#2B1D14"),
};

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = C.cream.clone();
scene.fog = new THREE.Fog(C.cream, 20, 44);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;

const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 120);

// ---------------------------------------------------------------- lights + ground
scene.add(new THREE.HemisphereLight("#FFF4E8", "#F3C8A6", 1.25));
const sun = new THREE.DirectionalLight("#FFE6CC", 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);

const GROUND_Y = -2.7;
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(400, 80),
  new THREE.ShadowMaterial({ color: "#8a3c18", opacity: 0.12 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = GROUND_Y;
ground.receiveShadow = true;
scene.add(ground);

// ---------------------------------------------------------------- stations
const GAP = 14;
const STATION_ORDER = ["hero", "work", "problem", "seo", "ppc", "web", "design", "approach", "contact"];
const stations = {};
STATION_ORDER.forEach((name, i) => {
  const holder = new THREE.Group(); // positioned on the path
  const spin = new THREE.Group();   // idle motion / pointer response
  holder.position.set(i * GAP, 0, i % 2 ? -1.2 : 0);
  holder.add(spin);
  scene.add(holder);
  stations[name] = { name, index: i, holder, spin, ready: false, enter: 0 };
});

function clay(color, rough = 0.55) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
}

function prepare(object) {
  object.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    const m = o.material;
    if (m && m.isMeshStandardMaterial) m.roughness = Math.max(m.roughness, 0.32);
  });
}

// Normalise a model: centre it and scale its largest side to `size`.
function fit(object, size) {
  const box = new THREE.Box3().setFromObject(object);
  const dims = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const s = size / Math.max(dims.x, dims.y);
  object.scale.setScalar(s);
  object.position.copy(centre.multiplyScalar(-s));
  const wrap = new THREE.Group();
  wrap.add(object);
  return wrap;
}

// The logo tile's gradient is a Blender node setup that glTF can't carry, so rebuild it here
// as vertex colours: amber top-left -> terracotta bottom-right, like the SVG mark.
function paintLogoGradient(object) {
  object.traverse((o) => {
    if (!o.isMesh || !/tile|gradient/i.test(o.name + " " + (o.material?.name || "")) || o.userData.painted) return;
    const g = o.geometry;
    g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const fx = (pos.getX(i) - min.x) / (max.x - min.x || 1);
      const fy = (max.y - pos.getY(i)) / (max.y - min.y || 1);
      c.lerpColors(C.amber, C.terracotta, (fx + fy) / 2);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    o.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0 });
    o.userData.painted = true;
  });
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const loadModel = (file) => loader.loadAsync(`assets/models/${file}.glb`).then((g) => g.scene);

const MODEL_FOR = {
  hero: ["ft-logo", 2.9],
  problem: ["shop", 4.2],
  seo: ["search", 4.4],
  ppc: ["phone-leads", 4.6],
  web: ["browser", 4.4],
  design: ["video", 4.8],
};
let logoTemplate = null;

function place(name, object) {
  const st = stations[name];
  st.spin.add(object);
  st.ready = true;
  st.enter = performance.now();
}

// hero logo first, it's above the fold
loadModel("ft-logo").then((logo) => {
  prepare(logo);
  paintLogoGradient(logo);
  logoTemplate = logo;
  place("hero", fit(logo.clone(), MODEL_FOR.hero[1]));
  root.classList.add("stage-ready");
  buildContact();
  buildApproach();
  // the rest can stream in
  for (const [name, [file, size]] of Object.entries(MODEL_FOR)) {
    if (name === "hero") continue;
    loadModel(file).then((m) => { prepare(m); place(name, fit(m, size)); }).catch(console.warn);
  }
}).catch((err) => {
  console.warn(err);
  root.classList.add("no-webgl");
});

// ---------------------------------------------------------------- procedural stations
// Work: the three live client sites as floating 3D screens.
(function buildWork() {
  const tex = new THREE.TextureLoader();
  const shots = ["pureshilajit", "abdulsamadwani", "rockvest"];
  const layout = [
    { p: [-1.1, 1.05, -0.9], r: [0.05, 0.38, -0.03] },
    { p: [0.55, -0.05, 0.2], r: [-0.04, 0.22, 0.02] },
    { p: [-0.6, -1.25, 1.0], r: [0.02, 0.3, 0.03] },
  ];
  const frameGeo = new THREE.BoxGeometry(3.3, 2.15, 0.12);
  const screenGeo = new THREE.PlaneGeometry(3.12, 1.95);
  const g = new THREE.Group();
  shots.forEach((s, i) => {
    const t = tex.load(`assets/work/${s}.jpg`);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const frame = new THREE.Mesh(frameGeo, clay(C.white, 0.45));
    const screen = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    screen.position.z = 0.065;
    frame.add(screen);
    frame.castShadow = true;
    frame.position.set(...layout[i].p);
    frame.rotation.set(...layout[i].r);
    frame.scale.setScalar(0.82);
    frame.userData.phase = i * 1.7;
    g.add(frame);
  });
  place("work", g);
  stations.work.screens = g.children;
})();

// Approach: "measure first, then spend" -> growth bars that rise when in view.
function buildApproach() {
  const g = new THREE.Group();
  const cols = [C.sand, C.peach, C.amber, C.terracotta];
  const heights = [1.0, 1.7, 2.5, 3.5];
  const bars = cols.map((col, i) => {
    const geo = new THREE.BoxGeometry(0.8, 1, 0.8);
    geo.translate(0, 0.5, 0);
    const bar = new THREE.Mesh(geo, clay(col, 0.5));
    bar.castShadow = bar.receiveShadow = true;
    bar.position.set(-1.65 + i * 1.1, GROUND_Y + 0.0, 0);
    bar.scale.y = 0.05;
    bar.userData.h = heights[i];
    g.add(bar);
    return bar;
  });
  const mini = fit(logoTemplate.clone(), 1.1);
  mini.position.set(1.65, GROUND_Y + 3.5 + 0.8, 0);
  g.add(mini);
  place("approach", g);
  Object.assign(stations.approach, { bars, mini });
}

// Contact: the logo with the four services orbiting it.
function buildContact() {
  const g = new THREE.Group();
  g.add(fit(logoTemplate.clone(), 2.4));
  const orbit = new THREE.Group();
  [C.terracotta, C.amber, C.blush, C.espresso].forEach((col, i) => {
    const a = (i / 4) * Math.PI * 2;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.26, 32, 16), clay(col, 0.4));
    m.castShadow = true;
    m.position.set(Math.cos(a) * 2.7, Math.sin(a * 2) * 0.35, Math.sin(a) * 2.7);
    orbit.add(m);
  });
  g.add(orbit);
  place("contact", g);
  stations.contact.orbit = orbit;
}

// Hero garnish: small clay shapes orbiting the logo.
(function buildHeroGarnish() {
  const orbit = new THREE.Group();
  const shapes = [
    [new THREE.SphereGeometry(0.22, 32, 16), C.amber],
    [new THREE.TorusGeometry(0.22, 0.09, 16, 40), C.terracotta],
    [new THREE.BoxGeometry(0.32, 0.32, 0.32), C.peach],
    [new THREE.SphereGeometry(0.14, 32, 16), C.espresso],
    [new THREE.IcosahedronGeometry(0.22, 0), C.blush],
  ];
  shapes.forEach(([geo, col], i) => {
    const m = new THREE.Mesh(geo, clay(col, 0.45));
    m.castShadow = true;
    const a = (i / shapes.length) * Math.PI * 2;
    m.position.set(Math.cos(a) * 2.35, Math.sin(a * 1.5) * 1.2, Math.sin(a) * 1.4);
    m.userData.spin = 0.4 + i * 0.15;
    orbit.add(m);
  });
  stations.hero.holder.add(orbit);
  stations.hero.orbit = orbit;
})();

// Background blobs for depth.
const blobs = new THREE.Group();
{
  const geo = new THREE.SphereGeometry(1, 32, 16);
  const mats = [C.peach, C.blush, C.amber, C.sand].map((c) => clay(c, 0.6));
  for (let i = 0; i < 46; i++) {
    const m = new THREE.Mesh(geo, mats[i % mats.length]);
    m.scale.setScalar(0.12 + Math.random() * 0.35);
    m.position.set(-8 + Math.random() * (GAP * STATION_ORDER.length + 6), -1.5 + Math.random() * 6, -4 - Math.random() * 7);
    m.userData.phase = Math.random() * Math.PI * 2;
    m.userData.baseY = m.position.y;
    blobs.add(m);
  }
}
scene.add(blobs);

// ---------------------------------------------------------------- scroll -> station
const sections = [...document.querySelectorAll("[data-station]")];
let active = stations.hero;

function pickStation() {
  const mid = window.innerHeight * 0.5;
  let best = null, bestD = Infinity;
  for (const el of sections) {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) continue;
    const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
    if (d < bestD) { bestD = d; best = el; }
  }
  if (best) active = stations[best.dataset.station] || active;
}
addEventListener("scroll", pickStation, { passive: true });

// pointer parallax
const pointer = new THREE.Vector2();
const pointerSmooth = new THREE.Vector2();
addEventListener("pointermove", (e) => {
  pointer.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
}, { passive: true });

// ---------------------------------------------------------------- layout
let wide = true;
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  wide = w > 860;
  camera.fov = wide ? 34 : 42;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

// camera framing: on wide screens the subject sits in the right half (copy is on the left);
// on narrow screens it sits in the upper part of the screen behind the cards.
const camPos = new THREE.Vector3(0, 0.6, 17.5);
const camLook = new THREE.Vector3();
const desiredPos = new THREE.Vector3();
const desiredLook = new THREE.Vector3();
const tmp = new THREE.Vector3();
let first = true;

function frame(st) {
  const p = st.holder.position;
  const heroLift = st === stations.hero ? 0.9 : 0;
  if (wide) {
    desiredLook.set(p.x - 3.9, p.y + 0.1 - heroLift, p.z);
    desiredPos.set(p.x - 3.9 + pointerSmooth.x * 0.6, p.y + 0.9 - heroLift - pointerSmooth.y * 0.35, p.z + 17.5);
  } else {
    desiredLook.set(p.x, p.y - 2.2 - heroLift, p.z);
    desiredPos.set(p.x + pointerSmooth.x * 0.3, p.y + 0.2 - heroLift, p.z + 20.5);
  }
}

// ---------------------------------------------------------------- loop
const clock = new THREE.Clock();
const easeOutBack = (x) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
let running = true;

function tick() {
  if (!running) return;
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  const still = reduceMotion.matches;
  const k = still ? 1 : 1 - Math.exp(-dt * 3.2);

  pointerSmooth.lerp(pointer, still ? 0 : 1 - Math.exp(-dt * 4));
  frame(active);
  if (first) { camPos.copy(desiredPos); camLook.copy(desiredLook); first = false; }
  camPos.lerp(desiredPos, k);
  camLook.lerp(desiredLook, k);
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  // keep the shadow frustum on whatever we're looking at
  sun.position.copy(camLook).add(tmp.set(-2.5, 12, 4));
  sun.target.position.copy(camLook);

  const now = performance.now();
  for (const st of Object.values(stations)) {
    if (!st.ready) continue;
    const isActive = st === active;
    // entrance pop
    const e = Math.min((now - st.enter) / 900, 1);
    const pop = still ? 1 : easeOutBack(e);
    st.spin.scale.setScalar(Math.max(pop, 0.001));
    if (still) continue;
    // idle float + gentle pointer follow on the active station
    st.spin.position.y = Math.sin(t * 0.9 + st.index) * 0.09;
    const targetY = (isActive ? pointerSmooth.x * 0.35 : 0) + Math.sin(t * 0.35 + st.index) * 0.12;
    const targetX = isActive ? pointerSmooth.y * 0.12 : 0;
    st.spin.rotation.y += (targetY - st.spin.rotation.y) * 0.06;
    st.spin.rotation.x += (targetX - st.spin.rotation.x) * 0.06;
  }

  if (!still) {
    stations.hero.orbit.rotation.y = t * 0.25;
    for (const m of stations.hero.orbit.children) { m.rotation.x = t * m.userData.spin; m.rotation.y = t * m.userData.spin * 0.7; }
    stations.work.screens?.forEach((s) => { s.position.y += Math.sin(t * 1.1 + s.userData.phase) * 0.0016; });
    if (stations.contact.orbit) stations.contact.orbit.rotation.y = t * 0.5;
    for (const b of blobs.children) b.position.y = b.userData.baseY + Math.sin(t * 0.5 + b.userData.phase) * 0.25;
  }
  // growth bars rise only while the Approach section is in view
  if (stations.approach.bars) {
    const on = active === stations.approach;
    stations.approach.bars.forEach((b, i) => {
      const target = on ? b.userData.h : 0.05;
      b.scale.y += (target - b.scale.y) * (still ? 1 : Math.min(1, dt * (2.5 - i * 0.3)));
    });
    const top = stations.approach.bars[3];
    stations.approach.mini.position.y = GROUND_Y + top.scale.y + 0.85 + (still ? 0 : Math.sin(t * 1.4) * 0.08);
  }

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

document.addEventListener("visibilitychange", () => {
  running = !document.hidden;
  if (running) { clock.getDelta(); requestAnimationFrame(tick); }
});

pickStation();
requestAnimationFrame(tick);
