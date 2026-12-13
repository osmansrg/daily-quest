// Daily Quest 3D — mevcut verinin üç boyutlu, etkileşimli görünümü (salt okunur).
// Ana uygulamanın dosyalarına dokunmaz; yalnız js/logic.js ve js/github.js'ten içe aktarır.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { normalize, computeStats, heatmap, todayKey, dayXp, dayActions, readDone, goalPct, goalSaved, addDays, parseKey } from '../js/logic.js?v=2026121314';
import { loadConfig, canWrite, readData } from '../js/github.js?v=2026121314';

const C = {
  bg: 0x0B0C16, accent: 0xB8FF3C, orange: 0xFF9F43, blue: 0x7FD7FF, gold: 0xFFD43B, violet: 0xB79CFF, red: 0xFF7A7A,
  heat: [0x2A2F4A, 0x2F4A1A, 0x5A8F1F, 0x8BD12E, 0xB8FF3C],
  grass: 0x2B3A1E, dirt: 0x4A3A2A, rock: 0x3A4062
};
const BOOK_COLORS = [0xFF6FB5, 0x7FD7FF, 0xB79CFF, 0xFFD43B, 0xFF9F43, 0xB8FF3C, 0xFF7A7A];
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const DOW = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);
const nf = (v, d = 0) => Number(v || 0).toLocaleString('tr-TR', { maximumFractionDigits: d });
const fmtDay = (k) => { const d = parseKey(k); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} · ${DOW[(d.getDay() + 6) % 7]}`; };

// ---------- veri ----------
async function loadData() {
  if (new URLSearchParams(location.search).has('demo')) return { data: demoData(), source: 'demo' };
  const cfg = loadConfig();
  if (canWrite(cfg)) {
    const { data } = await readData(cfg);
    return { data: normalize(data), source: 'github' };
  }
  const res = await fetch(`../data/log.json?t=${Date.now()}`, { cache: 'no-store' });
  return { data: normalize(await res.json()), source: 'empty' };
}

function demoData() {
  const d = normalize(null);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const today = todayKey(d.settings);
  for (let i = 90; i >= 0; i--) {
    const k = addDays(today, -i);
    if (rnd() < 0.18 && i > 3) continue;
    const day = { sport: [], quests: [] };
    if (rnd() < 0.65) day.sport.push({ cat: d.sportCats[Math.floor(rnd() * d.sportCats.length)].id, amount: 2 + Math.floor(rnd() * 20) });
    if (rnd() < 0.3) day.sport.push({ cat: 'plank', amount: 60 + Math.floor(rnd() * 90) });
    if (rnd() < 0.7) day.pages = 15 + Math.floor(rnd() * 40);
    for (const q of d.quests) if (rnd() < 0.55) day.quests.push(q.id);
    d.days[k] = day;
  }
  d.books = [
    { id: 'b1', title: 'Atomik Alışkanlıklar', status: 'done', finished: today, format: 'paper', total: 320, page: 320 },
    { id: 'b2', title: 'Dune', status: 'done', finished: today, format: 'kindle', progress: 100 },
    { id: 'b3', title: 'Sapiens', status: 'done', finished: today, format: 'paper', total: 450, page: 450 },
    { id: 'b4', title: 'Derin Çalışma', status: 'reading', format: 'kindle', progress: 42 }
  ];
  const mk = today.slice(0, 7);
  d.goals = [
    { id: 'g1', name: 'Acil durum fonu', currency: 'TRY', target: 100000, plan: 10000, entries: { [mk]: 62000 } },
    { id: 'g2', name: 'ETF', currency: 'USD', target: 5000, plan: 300, entries: { [mk]: 1400 } },
    { id: 'g3', name: 'Yeni PC', currency: 'TRY', target: 60000, plan: 5000, entries: { [mk]: 51000 } }
  ];
  return d;
}

// ---------- sahne ----------
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(C.bg);
scene.fog = new THREE.Fog(C.bg, 38, 80);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 8;
controls.maxDistance = 48;
controls.maxPolarAngle = Math.PI * 0.47;
controls.autoRotate = !reduceMotion;
controls.autoRotateSpeed = 0.35;
controls.enablePan = false;

scene.add(new THREE.HemisphereLight(0xBFD4FF, 0x1A1420, 1.1));
const sun = new THREE.DirectionalLight(0xFFF1D6, 2.2);
sun.position.set(12, 22, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
sun.shadow.bias = -0.0005;
scene.add(sun);

const world = new THREE.Group();
scene.add(world);
const pickables = [];
const anim = []; // her karede çağrılan küçük fonksiyonlar

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05, flatShading: true, ...extra });
function box(w, h, d, color, extra) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, extra));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function label(text, { color = '#E8EAF6', size = 26, bg = 'rgba(0,0,0,0)', scale = 0.010 } = {}) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  const font = `${size}px "Press Start 2P", monospace`;
  ctx.font = font;
  c.width = Math.ceil(ctx.measureText(text).width) + 28;
  c.height = size + 26;
  ctx.font = font;
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(0, 0, c.width, c.height, 10); ctx.fill();
  ctx.fillStyle = color; ctx.textBaseline = 'middle';
  ctx.fillText(text, 14, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(c.width * scale, c.height * scale, 1);
  s.renderOrder = 10;
  return s;
}

// ---------- ada ----------
function buildIsland() {
  const top = box(26, 0.6, 19, C.grass);
  top.position.y = -0.3;
  const body = box(25, 2.2, 18, C.dirt);
  body.position.y = -1.7;
  world.add(top, body);
  // alttaki sarkıt kayalar
  let s = 3;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 7; i++) {
    const h = 1.5 + r() * 5;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.8 + r() * 1.8, h, 5), mat(i % 3 ? C.dirt : C.rock));
    cone.rotation.x = Math.PI;
    cone.position.set((r() - 0.5) * 21, -2.8 - h / 2, (r() - 0.5) * 14);
    world.add(cone);
  }
  // kenar taşları ve çimen tutamları
  for (let i = 0; i < 0; i++) {
    const edge = r() < 0.5;
    const x = edge ? (r() < 0.5 ? -12.4 : 12.4) : (r() - 0.5) * 24.5;
    const z = edge ? (r() - 0.5) * 17.5 : (r() < 0.5 ? -9 : 9);
    const sz = 0.3 + r() * 0.5;
    const b = box(sz, sz, sz, r() < 0.5 ? C.rock : 0x3E5A26);
    b.position.set(x, sz / 2, z);
    b.rotation.y = r() * Math.PI;
    world.add(b);
  }
}

// ---------- takvim (12 haftalık ısı haritası) ----------
function buildCalendar(data, today) {
  const g = new THREE.Group();
  g.position.set(-11.2, 0, -2.4);
  world.add(g);
  const cols = heatmap(data, today, 12);
  const step = 0.9;
  let i = 0;
  cols.forEach((week, w) => {
    week.forEach((cell, d) => {
      const day = data.days[cell.key];
      const xp = dayXp(data, day, cell.key);
      if (cell.future) return;
      const h = 0.1 + cell.level * 0.06;
      const m = box(0.66, 1, 0.66, C.heat[cell.level]);
      m.position.set(w * step, 0, d * step);
      m.scale.y = 0.001;
      m.userData = {
        kind: 'day', key: cell.key, h, delay: i * 12,
        tip: cell.future ? `${fmtDay(cell.key)} · gelecek` : `${fmtDay(cell.key)} · <b>${cell.level}</b> eylem · ${nf(xp)} XP`
      };
      if (cell.today) {
        m.material.emissive = new THREE.Color(C.accent);
        anim.push((t) => { m.material.emissiveIntensity = 0.25 + 0.25 * Math.sin(t * 4); });
      }
      pickables.push(m);
      g.add(m);
      grow(m);
      i += 1;
    });
  });
  const t = label('TAKVİM', { color: '#9AA0C3', size: 18 });
  t.position.set(5, 0.5, -1);
  g.add(t);
  return new THREE.Vector3(-6, 0.5, 0.4);
}

function grow(m) {
  const start = performance.now() + (reduceMotion ? 0 : m.userData.delay || 0);
  const dur = reduceMotion ? 1 : 700;
  const fn = (t, now) => {
    const k = Math.min(1, Math.max(0, (now - start) / dur));
    const e = 1 - Math.pow(1 - k, 3) + (k < 1 ? Math.sin(k * Math.PI) * 0.12 : 0);
    m.scale.y = Math.max(0.001, m.userData.h * e);
    m.position.y = m.scale.y / 2;
    if (k >= 1) anim.splice(anim.indexOf(fn), 1);
  };
  anim.push(fn);
}

// ---------- seviye kulesi ----------
function buildTower(stats) {
  const g = new THREE.Group();
  g.position.set(5, 0, -4.5);
  world.add(g);
  const floors = Math.min(12, stats.level);
  for (let i = 0; i < floors; i++) {
    const w = 2.6 - i * 0.12;
    const f = box(w, 0.55, w, i % 2 ? 0x2A2F4A : 0x343A5C);
    f.position.y = 0.3 + i * 0.6;
    f.userData = { h: 1, delay: 400 + i * 90, kind: 'tower', tip: `Kat ${i + 1}` };
    g.add(f);
  }
  const topY = 0.3 + floors * 0.6 + 1.4;
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), mat(C.accent, { emissive: C.accent, emissiveIntensity: 0.45, roughness: 0.25, metalness: 0.2 }));
  crystal.position.y = topY;
  crystal.castShadow = true;
  crystal.userData = { kind: 'level', tip: `Level <b>${stats.level}</b> · ${nf(stats.into)} / ${nf(stats.need)} XP · toplam ${nf(stats.xp)} XP` };
  pickables.push(crystal);
  g.add(crystal);
  const glow = new THREE.PointLight(C.accent, 8, 8, 2);
  glow.position.y = topY;
  g.add(glow);
  // XP halkası: arka iz + ilerleme yayı
  const pct = stats.need ? stats.into / stats.need : 0;
  const ringBg = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.07, 8, 80), new THREE.MeshBasicMaterial({ color: 0x262B45 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.13, 8, 80, Math.max(0.01, Math.PI * 2 * pct)), new THREE.MeshBasicMaterial({ color: C.gold }));
  for (const r of [ringBg, ring]) { r.position.y = topY; r.rotation.x = Math.PI / 2; g.add(r); }
  const l = label(`LV ${stats.level}`, { color: '#FFD43B', size: 26 });
  l.position.y = topY + 1.7;
  g.add(l);
  anim.push((t) => {
    crystal.rotation.y = t * 0.9;
    crystal.position.y = topY + Math.sin(t * 1.6) * 0.18;
    ring.rotation.z = -t * 0.25;
    glow.intensity = 6 + Math.sin(t * 3) * 2;
  });
  return new THREE.Vector3(5, topY * 0.55, -4.5);
}

// ---------- seri ateşi ----------
function buildStreak(stats) {
  const g = new THREE.Group();
  g.position.set(9.6, 0, -5.4);
  world.add(g);
  const n = Math.max(0, stats.streak);
  const cubes = Math.min(14, n);
  for (let i = 0; i < cubes; i++) {
    const c = box(0.7 - i * 0.025, 0.4, 0.7 - i * 0.025, i > cubes - 4 ? C.gold : C.orange, { emissive: C.orange, emissiveIntensity: 0.25 });
    c.position.y = 0.2 + i * 0.42;
    c.userData = { kind: 'streak', tip: `Seri <b>${n}</b> gün · en uzun ${stats.longest} · ❄ ${stats.freezes}` };
    pickables.push(c);
    g.add(c);
  }
  const fy = 0.2 + cubes * 0.42 + 0.4;
  // yükselen kıvılcımlar
  const count = n ? 24 : 0;
  if (count) {
    const pos = new Float32Array(count * 3);
    const seeds = [];
    for (let i = 0; i < count; i++) seeds.push([Math.random() * 6.28, Math.random(), 0.3 + Math.random() * 0.5]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: C.orange, size: 0.14, transparent: true, opacity: 0.9, depthWrite: false }));
    g.add(pts);
    anim.push((t) => {
      for (let i = 0; i < count; i++) {
        const [a, o, r] = seeds[i];
        const k = (t * 0.45 + o) % 1;
        pos[i * 3] = Math.cos(a + t) * r * (1 - k);
        pos[i * 3 + 1] = fy + k * 2.4;
        pos[i * 3 + 2] = Math.sin(a + t) * r * (1 - k);
      }
      geo.attributes.position.needsUpdate = true;
    });
    const fl = new THREE.PointLight(C.orange, 6, 6, 2);
    fl.position.y = fy;
    g.add(fl);
    anim.push((t) => { fl.intensity = 5 + Math.sin(t * 11) * 1.2 + Math.sin(t * 7) * 0.8; });
  }
  const l = label(n ? `SERİ ${n}` : 'SERİ 0', { color: '#FF9F43', size: 22 });
  l.position.y = fy + 2.9;
  g.add(l);
  return new THREE.Vector3(9.6, fy * 0.5, -5.4);
}

// ---------- kitaplık ----------
function buildBooks(data) {
  const g = new THREE.Group();
  g.position.set(3.2, 0, 4.4);
  world.add(g);
  const shelf = box(8.4, 0.25, 1.6, 0x5A4A35);
  shelf.position.y = 0.12;
  g.add(shelf);
  const done = data.books.filter((b) => b.status === 'done');
  const reading = data.books.filter((b) => b.status !== 'done');
  let x = -3.8;
  done.slice(0, 24).forEach((b, i) => {
    const h = 1.3 + ((i * 37) % 7) / 10;
    const w = 0.28 + ((i * 13) % 3) / 20;
    const m = box(w, h, 1.1, BOOK_COLORS[i % BOOK_COLORS.length]);
    m.position.set(x + w / 2, 0.25 + h / 2, 0);
    m.rotation.z = i % 5 === 4 ? -0.12 : 0;
    m.userData = { kind: 'book', tip: `✔ <b>${esc(b.title)}</b>${b.finished ? ' · ' + b.finished : ''}` };
    pickables.push(m);
    g.add(m);
    x += w + 0.06;
  });
  reading.slice(0, 4).forEach((b, i) => {
    const pct = b.total ? Math.round((b.page / b.total) * 100) : Math.round(b.progress || 0);
    const m = box(1.4, 0.3, 1.0, BOOK_COLORS[(i + 3) % BOOK_COLORS.length]);
    m.position.set(2.8, 0.4 + i * 0.32, 0);
    m.rotation.y = (i % 2 ? 0.2 : -0.15);
    m.userData = { kind: 'book', tip: `📖 <b>${esc(b.title)}</b> · %${pct}` };
    pickables.push(m);
    g.add(m);
  });
  const l = label(`KİTAPLIK · ${done.length}`, { color: '#B79CFF', size: 22 });
  l.position.set(0, 2.9, 0);
  g.add(l);
  if (!data.books.length) {
    const e = label('henüz kitap yok', { size: 16, color: '#9AA0C3' });
    e.position.set(0, 1, 0);
    g.add(e);
  }
  return new THREE.Vector3(3.2, 1, 4.4);
}

// ---------- yatırım hedefleri ----------
function buildGoals(data) {
  const g = new THREE.Group();
  g.position.set(-5.2, 0, -7.2);
  world.add(g);
  const goals = data.goals.slice(0, 5);
  const gap = 2.2;
  goals.forEach((goal, i) => {
    const pct = goalPct(goal) / 100;
    const x = (i - (goals.length - 1) / 2) * gap;
    const H = 3.2;
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, H, 24, 1, true),
      new THREE.MeshPhysicalMaterial({ color: 0xBFD4FF, transparent: true, opacity: 0.18, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false })
    );
    glass.position.set(x, H / 2 + 0.25, 0);
    const base = box(1.6, 0.25, 1.6, 0x262B45);
    base.position.set(x, 0.12, 0);
    const color = pct >= 1 ? C.accent : C.gold;
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1, 24), mat(color, { emissive: color, emissiveIntensity: 0.3, roughness: 0.4 }));
    fill.castShadow = true;
    fill.userData = { h: Math.max(0.02, H * pct), delay: 900 + i * 150, kind: 'goal', tip: `<b>${esc(goal.name)}</b> · %${Math.round(pct * 100)} · ${nf(goalSaved(goal))} / ${nf(goal.target)} ${goal.currency === 'USD' ? '$' : '₺'}` };
    fill.position.set(x, 0.25, 0);
    fill.scale.y = 0.001;
    // grow() y'yi tabandan hesaplar; burada taban 0.25
    const startAt = performance.now() + (reduceMotion ? 0 : fill.userData.delay);
    const fn = (t, now) => {
      const k = Math.min(1, Math.max(0, (now - startAt) / (reduceMotion ? 1 : 1100)));
      const e = 1 - Math.pow(1 - k, 3);
      fill.scale.y = Math.max(0.001, fill.userData.h * e);
      fill.position.y = 0.25 + fill.scale.y / 2;
      if (k >= 1) anim.splice(anim.indexOf(fn), 1);
    };
    anim.push(fn);
    pickables.push(fill, glass);
    glass.userData = fill.userData;
    const l = label(`%${Math.round(pct * 100)}`, { color: pct >= 1 ? '#B8FF3C' : '#FFD43B', size: 20 });
    l.position.set(x, H + 0.9, 0);
    g.add(base, fill, glass, l);
  });
  const t = label(goals.length ? 'HEDEFLER' : 'HEDEF YOK', { color: '#FFD43B', size: 22 });
  t.position.set(0, goals.length ? 5.0 : 1.2, 0);
  g.add(t);
  return new THREE.Vector3(-5.2, 1.6, -7.2);
}

function buildStars() {
  const n = 180;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 60 + Math.random() * 30, a = Math.random() * Math.PI * 2, y = -20 + Math.random() * 70;
    pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x3A4062, size: 0.3, sizeAttenuation: true, fog: false }));
  scene.add(stars);
  anim.push((t) => { stars.rotation.y = t * 0.005; });
}

function esc(s) { return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

// ---------- kamera odakları ----------
const HOME = { pos: new THREE.Vector3(15, 13, 18), target: new THREE.Vector3(0, 0.5, 0) };
let tween = null;
const homePos = () => HOME.pos.clone().multiplyScalar(innerWidth < 640 ? 1.35 : 1);
function focus(target, dist = 11, dir = new THREE.Vector3(0.55, 0.6, 0.75)) {
  const pos = target.clone().add(dir.clone().normalize().multiplyScalar(dist * (innerWidth < 640 ? 1.45 : 1)));
  tween = { fromP: camera.position.clone(), fromT: controls.target.clone(), toP: pos, toT: target.clone(), t0: performance.now(), dur: reduceMotion ? 1 : 1100 };
  controls.autoRotate = false;
}
controls.addEventListener('start', () => { tween = null; controls.autoRotate = false; });

// ---------- etkileşim ----------
const ray = new THREE.Raycaster();
const ptr = new THREE.Vector2();
let hovered = null, downAt = null;
const tip = $('tip');

function pick(e) {
  const r = canvas.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  return ray.intersectObjects(pickables, false)[0]?.object || null;
}

function setHover(obj, e) {
  if (hovered && hovered !== obj && hovered.material.emissive && !hovered.userData.keepEmissive) hovered.material.emissiveIntensity = hovered.userData.baseEm ?? 0;
  hovered = obj;
  canvas.classList.toggle('hover', !!obj);
  if (!obj) { tip.hidden = true; return; }
  if (obj.material.emissive && obj.userData.baseEm === undefined) obj.userData.baseEm = obj.material.emissiveIntensity;
  if (obj.material.emissive && obj.userData.kind === 'day') { obj.material.emissive.set(C.accent); obj.material.emissiveIntensity = 0.35; }
  tip.innerHTML = obj.userData.tip;
  tip.style.left = `${e.clientX}px`;
  tip.style.top = `${e.clientY}px`;
  tip.hidden = false;
}

canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') setHover(pick(e), e); });
canvas.addEventListener('pointerleave', () => setHover(null));
canvas.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return;
  const obj = pick(e);
  if (e.pointerType !== 'mouse') setHover(obj, e);
  if (!obj) { closePanel(); return; }
  const k = obj.userData.kind;
  if (k === 'day') { openDay(obj.userData.key); const p = new THREE.Vector3(); obj.getWorldPosition(p); focus(p, 7); }
  else if (ZONES[k]) goZone(k);
});

// ---------- panel ----------
let DATA = null, STATS = null;
function openPanel(html) { $('panelBody').innerHTML = html; $('panel').hidden = false; }
function closePanel() { $('panel').hidden = true; }
$('panelClose').onclick = closePanel;

function openDay(key) {
  const day = DATA.days[key];
  const rows = [];
  const cat = (id) => DATA.sportCats.find((c) => c.id === id) || { label: id, unit: '' };
  for (const s of day?.sport || []) { const c = cat(s.cat); rows.push([c.label, `${nf(s.amount, 1)} ${c.unit}`]); }
  if (day?.pages) rows.push(['Okuma', `${nf(day.pages)} sayfa${readDone(DATA, day) ? ' ✔' : ''}`]);
  if (day?.readPct) rows.push(['Kindle', `%${nf(day.readPct, 1)}${readDone(DATA, day) ? ' ✔' : ''}`]);
  for (const id of day?.quests || []) { const q = DATA.quests.find((x) => x.id === id); if (q) rows.push([q.title, '✔']); }
  openPanel(`<h3>${fmtDay(key)}</h3>
    <div class="row"><span>Eylem</span><b>${dayActions(DATA, day)}</b></div>
    <div class="row"><span>XP</span><b style="color:var(--accent)">${nf(dayXp(DATA, day, key))}</b></div>
    ${rows.length ? rows.map(([a, b]) => `<div class="row"><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join('') : '<p class="empty">Bu gün kayıt yok.</p>'}`);
}

const ZONES = {};
function goZone(id) {
  const z = ZONES[id];
  document.querySelectorAll('#zones button').forEach((b) => b.classList.toggle('on', b.dataset.z === id));
  if (id === 'home') {
    tween = { fromP: camera.position.clone(), fromT: controls.target.clone(), toP: homePos(), toT: HOME.target.clone(), t0: performance.now(), dur: reduceMotion ? 1 : 1100 };
    closePanel();
    return;
  }
  focus(z.target, z.dist, z.dir);
  if (z.panel) openPanel(z.panel());
}

function zonePanels() {
  const s = STATS;
  return {
    level: () => `<h3>LEVEL ${s.level}</h3>
      <div class="row"><span>Bu level</span><b>${nf(s.into)} / ${nf(s.need)} XP</b></div>
      <div class="row"><span>Toplam XP</span><b>${nf(s.xp)}</b></div>
      <div class="row"><span>Tamamlanan hafta</span><b>${s.weeksDone}</b></div>`,
    streak: () => `<h3>SERİ</h3>
      <div class="row"><span>Şu an</span><b>${s.streak} gün</b></div>
      <div class="row"><span>En uzun</span><b>${s.longest} gün</b></div>
      <div class="row"><span>Dondurma hakkı</span><b>❄ ${s.freezes}</b></div>
      <div class="row"><span>Bu ay spor günü</span><b>${s.sportDaysMonth}</b></div>`,
    book: () => `<h3>KİTAPLIK</h3>
      <div class="row"><span>Bitirilen</span><b>${s.booksDone}</b></div>
      <div class="row"><span>Bu yıl</span><b>${s.booksThisYear} / ${DATA.settings.yearlyBookGoal}</b></div>
      ${DATA.books.filter((b) => b.status !== 'done').map((b) => `<div class="row"><span>📖 ${esc(b.title)}</span><span>%${b.total ? Math.round((b.page / b.total) * 100) : Math.round(b.progress || 0)}</span></div>`).join('')}`,
    goal: () => `<h3>HEDEFLER</h3>
      ${DATA.goals.length ? DATA.goals.map((g) => `<div class="row"><span>${esc(g.name)}</span><b>%${goalPct(g)}</b></div>`).join('') : '<p class="empty">Henüz hedef yok.</p>'}`
  };
}

// ---------- döngü ----------
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < 640 ? 58 : 45;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

const clock = new THREE.Clock();
function frame(now) {
  const t = clock.getElapsedTime();
  for (const fn of anim.slice()) fn(t, now);
  world.position.y = reduceMotion ? 0 : Math.sin(t * 0.6) * 0.15;
  if (tween) {
    const k = Math.min(1, (now - tween.t0) / tween.dur);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    camera.position.lerpVectors(tween.fromP, tween.toP, e);
    controls.target.lerpVectors(tween.fromT, tween.toT, e);
    if (k >= 1) tween = null;
  }
  controls.update();
  renderer.render(scene, camera);
}

// ---------- başlat ----------
async function init() {
  resize();
  camera.position.copy(HOME.pos).multiplyScalar(1.5);
  controls.target.copy(HOME.target);
  try { await document.fonts.load('20px "Press Start 2P"'); } catch { /* font yoksa yedek */ }
  let source;
  try {
    ({ data: DATA, source } = await loadData());
  } catch (err) {
    DATA = normalize(null); source = 'error';
    showNotice(`Veri okunamadı: ${esc(err.message)}. <a href="?demo">Demo verisiyle aç</a>`);
  }
  const today = todayKey(DATA.settings);
  STATS = computeStats(DATA, today);

  buildStars();
  buildIsland();
  const P = zonePanels();
  Object.assign(ZONES, {
    home: { label: 'Ada' },
    day: { label: 'Takvim', target: buildCalendar(DATA, today), dist: 13, dir: new THREE.Vector3(0, 1, 0.35) },
    level: { label: 'Level', target: buildTower(STATS), dist: 12, panel: P.level },
    streak: { label: 'Seri', target: buildStreak(STATS), dist: 10, dir: new THREE.Vector3(0.7, 0.5, 0.6), panel: P.streak },
    book: { label: 'Kitaplık', target: buildBooks(DATA), dist: 10, dir: new THREE.Vector3(0.2, 0.55, 1), panel: P.book },
    goal: { label: 'Hedefler', target: buildGoals(DATA), dist: 12, dir: new THREE.Vector3(-0.3, 0.5, 1), panel: P.goal }
  });
  ZONES.tower = ZONES.level;
  $('zones').innerHTML = ['home', 'day', 'level', 'streak', 'book', 'goal']
    .map((id) => `<button data-z="${id}" class="${id === 'home' ? 'on' : ''}">${ZONES[id].label}</button>`).join('');
  $('zones').onclick = (e) => { const b = e.target.closest('button'); if (b) goZone(b.dataset.z); };

  $('hudLevel').textContent = `LV ${STATS.level}`;
  $('hudXpText').textContent = `${nf(STATS.into)} / ${nf(STATS.need)}`;
  $('hudStreak').textContent = STATS.streak;
  $('hudFreeze').textContent = STATS.freezes;
  $('hudBooks').textContent = STATS.booksDone;
  requestAnimationFrame(() => { $('hudXp').style.width = `${STATS.need ? (STATS.into / STATS.need) * 100 : 0}%`; });

  if (source === 'empty') showNotice('Bu cihaz bağlı değil, boş şablon gösteriliyor. <a href="../#/yonetim">2D\'de bağlan</a> ya da <a href="?demo">demo verisiyle aç</a>.');

  renderer.setAnimationLoop(frame);
  // girişte kamerayı yaklaştır
  tween = { fromP: camera.position.clone(), fromT: controls.target.clone(), toP: homePos(), toT: HOME.target.clone(), t0: performance.now(), dur: reduceMotion ? 1 : 1800 };
  $('loading').classList.add('gone');
}

function showNotice(html) {
  const n = $('notice');
  n.innerHTML = html;
  n.hidden = false;
  setTimeout(() => { n.hidden = true; }, 7000);
}

window.__dq3d = { renderer, scene, camera, controls, goZone };
init();
