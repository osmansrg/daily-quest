// Daily Quest v2 — saf hesaplama fonksiyonları (DOM yok).

export const ICONS = {
  walk: 'M13 4a1.5 1.5 0 1 0 0 .01M10 21l2-6 3 3v4M8 12l3-4 4 3 3 1M11 8l-2 5',
  gym: 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12',
  plank: 'M3 18h18M5 14l7-3 7 3',
  squat: 'M12 4a1.5 1.5 0 1 0 0 .01M8 21l2-6h4l2 6M9 11h6l-1 4',
  pushup: 'M3 17h18M6 13l5-3 7 2',
  run: 'M14 4a1.5 1.5 0 1 0 0 .01M6 20l4-5 3 2 2-5 4 2M10 10l3-3 3 2',
  bike: 'M5.5 17.5a3.5 3.5 0 1 0 0-.01M18.5 17.5a3.5 3.5 0 1 0 0-.01M5.5 17.5L9 9h6l3.5 8.5M9 9l3 8.5h6.5M14 6h2',
  yoga: 'M12 4a1.5 1.5 0 1 0 0 .01M4 20l8-4 8 4M12 8v8M6 11l6 2 6-2',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5',
  pad: 'M6 11h4M8 9v4M15 12h.01M18 10h.01M17 6H7a5 5 0 0 0-5 5v1a4 4 0 0 0 7 2.6h6A4 4 0 0 0 22 12v-1a5 5 0 0 0-5-5z',
  drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  fire: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 1 1 2 2 3 2 0-2-1-3 0-5z',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  check: 'M5 12l5 5L20 7',
  gift: 'M20 12v9H4v-9M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  cup: 'M5 8h12v6a6 6 0 0 1-12 0zM17 10h2a2 2 0 0 1 0 4h-2',
  plus: 'M12 5v14M5 12h14',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  trash: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14',
  pencil: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  x: 'M6 6l12 12M18 6L6 18',
  undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',
  play: 'M7 4l13 8-13 8z',
  stop: 'M6 6h12v12H6z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  medal: 'M8 3h8l-2 6h-4zM12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 12l1 2h2l-1.5 1.5.5 2-2-1-2 1 .5-2L9 14h2z'
};

export const UNITS = ['km', 'dk', 'sn', 'set', 'tekrar'];
export const TROPHY = [
  '..KKKKKKKKKKKK..', 'KKKLLGGGGGGGDKKK', 'KGKLGGGGGGGGDKGK', 'KGKLGGGLGGGGDKGK',
  'KGKLGGLLLGGGDKGK', '.KKLGGGLGGGGDKK.', '..KLGGGGGGGGDK..', '..KKLGGGGGGDKK..',
  '...KKLGGGGDKK...', '....KKGGGDKK....', '......KGDK......', '......KGDK......',
  '.....KKGDKK.....', '....KBBBBBBK....', '...KBbbbbbbBK...', '...KKKKKKKKKK...'
];
export const TROPHY_COLORS = { K: '#2B1E06', G: '#FFD43B', L: '#FFF3A8', D: '#C98B1E', B: '#7A4A1F', b: '#A86B2C' };

// Günün meydan okuması: tarihten türetilir (her cihazda aynı), tamamlanırsa günün XP'si 2 katına çıkar.
export const CHALLENGES = [
  { id: 'squat50', kind: 'sport', cat: 'squat', min: 50, text: '50 squat yap' },
  { id: 'plank120', kind: 'sport', cat: 'plank', min: 120, text: 'Toplam 2 dakika plank' },
  { id: 'walk5', kind: 'sport', cat: 'walk', min: 5, text: '5 km yürü' },
  { id: 'db4', kind: 'sport', cat: 'dumbbell', min: 4, text: '4 set dumbbell' },
  { id: 'push30', kind: 'sport', cat: 'pushup', min: 30, text: '30 şınav çek' },
  { id: 'run3', kind: 'sport', cat: 'run', min: 3, text: '3 km koş' },
  { id: 'kindle5', kind: 'kindle', min: 5, text: "Kindle'da %5 ilerle" },
  { id: 'pages40', kind: 'pages', min: 40, text: '40 sayfa oku' },
  { id: 'combo', kind: 'combo', min: 2, text: 'Aynı gün hem spor hem okuma' },
  { id: 'cats2', kind: 'cats', min: 2, text: '2 farklı spor kategorisi' },
  { id: 'quests', kind: 'quests', min: 1, text: 'Tüm günlük görevleri işaretle' }
];
function hashStr(str) {
  let h = 2166136261;
  for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function challengeFor(data, key) {
  const has = (fmt) => data.books.some((b) => b.format === fmt);
  const pool = CHALLENGES.filter((c) =>
    (c.kind !== 'sport' || data.sportCats.some((x) => x.id === c.cat)) &&
    (c.kind !== 'kindle' || has('kindle')) && (c.kind !== 'pages' || has('paper')) &&
    (c.kind !== 'quests' || data.quests.some((q) => q.active !== false)));
  return pool.length ? pool[hashStr(key) % pool.length] : null;
}
export function challengeProgress(data, day, ch) {
  if (!ch) return { cur: 0, target: 1, done: false };
  const d = day || {};
  let cur = 0, target = ch.min;
  if (ch.kind === 'sport') cur = (d.sport || []).filter((e) => e.cat === ch.cat).reduce((a, e) => a + (Number(e.amount) || 0), 0);
  else if (ch.kind === 'kindle') cur = d.readPct || 0;
  else if (ch.kind === 'pages') cur = d.pages || 0;
  else if (ch.kind === 'cats') cur = new Set((d.sport || []).map((e) => e.cat)).size;
  else if (ch.kind === 'combo') cur = ((d.sport || []).length ? 1 : 0) + (readDone(data, d) ? 1 : 0);
  else if (ch.kind === 'quests') {
    const act = data.quests.filter((q) => q.active !== false).map((q) => q.id);
    target = act.length || 1;
    cur = act.filter((id) => (d.quests || []).includes(id)).length;
  }
  return { cur, target, done: cur >= target };
}

export const DEFAULT_DATA = () => ({
  version: 2,
  settings: {
    minActionsForDay: 2, freezeEvery: 7, freezeMax: 3, dayEndHour: 3, levelStep: 200,
    readMinPages: 20, readMinPercent: 2, kindleSecPerPct: 114, kindleSecPerPage: 53, kindleDailyMin: 27, sportXp: 25, bookXp: 150, planXp: 50, yearlyBookGoal: 12,
    weeklySportDays: 3, weeklyReadDays: 4, weeklyBonusXp: 100,
    prestigeLevel: 50, prestigeBonusPct: 10,
    workEndHour: 17, workEndMinute: 30, boundaryGraceMin: 30, boundaryInit: 1
  },
  sportCats: [
    { id: 'walk', label: 'Yürüyüş', unit: 'km', step: 0.5, icon: 'walk' },
    { id: 'dumbbell', label: 'Dumbbell', unit: 'set', step: 1, icon: 'gym' },
    { id: 'plank', label: 'Plank', unit: 'sn', step: 15, icon: 'plank' },
    { id: 'squat', label: 'Squat', unit: 'tekrar', step: 5, icon: 'squat' },
    { id: 'pushup', label: 'Şınav', unit: 'tekrar', step: 5, icon: 'pushup' },
    { id: 'run', label: 'Koşu', unit: 'km', step: 0.5, icon: 'run' }
  ],
  quests: [
    { id: 'game', title: 'Oyun oynadım', xp: 5, icon: 'pad', color: '#B79CFF', active: true },
    { id: 'water', title: '1.8 lt su', xp: 10, icon: 'drop', color: '#FF6FB5', active: true, target: 8, unit: 'bardak' },
    BOUNDARY_QUEST()
  ],
  days: {},
  books: [],
  goals: [],
  badges: {},
  prestige: [],
  weeks: {},
  seasons: {}
});

// ---------- haftalık plan (Pazar muhasebesi) + dinlenme günü ----------
// data.weeks[pazartesi] = { min, focus: 'STR'|'INT'|'CRT', at }. Odak stat o hafta 1,25× XP.
export const FOCUS_MULT = 1.25;
export const FOCUS = { STR: 'Spor', INT: 'Okuma', CRT: 'Günlük görevler' };
export const weekPlan = (data, key) => (key ? data.weeks?.[weekStart(key)] : null) || null;
export function minActions(data, key) { return Number(weekPlan(data, key)?.min) || data.settings.minActionsForDay; }
export const isRest = (day) => !!day?.rest;
export function isActive(data, key) { const d = data.days[key]; return !isRest(d) && dayActions(data, d) >= minActions(data, key); }

// Zaman Kalkanı: mesai bitişinde (hafta içi) işi zamanında kapatınca işaretlenen özel görev.
export const BOUNDARY_ID = 'boundary';
export function BOUNDARY_QUEST() { return { id: BOUNDARY_ID, title: 'Sınır Muhafızı', xp: 20, icon: 'shield', color: '#7FD7FF', active: true, kind: 'boundary' }; }
// Pencere: [bitiş, bitiş + tolerans]. Dönen durum: weekend | before | open | missed | done.
export function boundaryState(data, key, now = new Date()) {
  const s = data.settings;
  const day = data.days[key];
  const wd = (parseKey(key).getDay() + 6) % 7;
  const start = parseKey(key);
  start.setHours(Number(s.workEndHour ?? 17), Number(s.workEndMinute ?? 30), 0, 0);
  const end = new Date(start.getTime() + (Number(s.boundaryGraceMin ?? 30) || 0) * 60e3);
  const done = (day?.quests || []).includes(BOUNDARY_ID);
  const state = done ? 'done' : wd >= 5 ? 'weekend' : now < start ? 'before' : now <= end ? 'open' : 'missed';
  return { state, start, end, at: day?.boundaryAt || null, weekend: wd >= 5 };
}

// ---------- tarih ----------
export function ymd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d || 1);
}
export function addDays(key, n) {
  const d = parseKey(key);
  d.setDate(d.getDate() + n);
  return ymd(d);
}
export function todayKey(settings, now = new Date()) {
  return ymd(new Date(now.getTime() - (settings?.dayEndHour ?? 3) * 3600e3));
}
export function weekStart(key) {
  const d = parseKey(key);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return ymd(d);
}
export const monthKey = (key) => key.slice(0, 7);
export function addMonths(mk, n) {
  const [y, m] = mk.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
export function daysInMonth(mk) {
  const [y, m] = mk.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

// ---------- veri ----------
export function normalize(raw) {
  const base = DEFAULT_DATA();
  if (!raw || typeof raw !== 'object') return base;
  if (raw.version !== 2) return migrateV1(raw);
  const d = { ...base, ...raw };
  d.settings = { ...base.settings, ...(raw.settings || {}) };
  for (const k of ['sportCats', 'quests', 'books', 'goals', 'prestige']) if (!Array.isArray(d[k])) d[k] = base[k];
  if (!d.days || typeof d.days !== 'object') d.days = {};
  for (const k of ['badges', 'weeks', 'seasons']) if (!d[k] || typeof d[k] !== 'object' || Array.isArray(d[k])) d[k] = {};
  for (const b of d.books) if (!b.format) b.format = b.total ? 'paper' : 'kindle';
  // Zaman Kalkanı görevi bir kez eklenir (silinirse geri gelmez).
  if (!raw.settings?.boundaryInit) { if (!d.quests.some((q) => q.id === BOUNDARY_ID)) d.quests.push(BOUNDARY_QUEST()); d.settings.boundaryInit = 1; }
  return d;
}

// v1 (görev listesi) → v2
export function migrateV1(v1) {
  const d = DEFAULT_DATA();
  const s = v1.settings || {};
  for (const k of ['freezeEvery', 'freezeMax', 'dayEndHour', 'levelStep', 'readMinPages', 'bookXp', 'yearlyBookGoal', 'weeklyPages', 'weeklyBonusXp']) {
    if (typeof s[k] === 'number') d.settings[k] = s[k];
  }
  if (typeof s.minQuestsForDay === 'number') d.settings.minActionsForDay = s.minQuestsForDay;
  const typeOf = Object.fromEntries((v1.quests || []).map((q) => [q.id, q.type]));
  for (const [key, day] of Object.entries(v1.days || {})) {
    const nd = { sport: [], pages: day.pages || 0, quests: [] };
    for (const id of day.quests || []) {
      const t = typeOf[id];
      if (t === 'gym') nd.sport.push({ cat: 'dumbbell', amount: 3 });
      else if (t === 'game') nd.quests.push('game');
      else if (t === 'reading') { if (!nd.pages) nd.pages = d.settings.readMinPages; }
      else nd.quests.push(id === 'custom' ? 'water' : id);
    }
    d.days[key] = nd;
  }
  d.books = (v1.books || []).map((b) => ({
    id: b.id, format: 'kindle', title: b.title, author: b.author || '', cover: b.cover || '', total: 0,
    page: 0, progress: b.progress || 0, status: b.status === 'done' ? 'done' : 'reading',
    started: b.started || null, finished: b.finished || null, rating: 0
  }));
  if (Array.isArray(v1.games) && v1.games.length) d.legacyGames = v1.games;
  return d;
}

// Okuma görevi: normal kitapta en az N sayfa ya da Kindle'da en az %N ilerleme.
export function readDone(data, day) {
  if (!day) return false;
  return (day.pages || 0) >= data.settings.readMinPages || (day.readPct || 0) >= data.settings.readMinPercent;
}

export function dayActions(data, day) {
  if (!day) return 0;
  // Her farklı spor kategorisi ayrı işlem (dumbbell + squat = 2); aynı kategoride birden çok kayıt = 1.
  return new Set((day.sport || []).map((e) => e.cat)).size + (readDone(data, day) ? 1 : 0) + (day.quests || []).length;
}

// Kitap kilometre taşları: %25 / %50 / %75 geçilince bir kez XP (tarihiyle book.ms içinde saklanır).
export const MILESTONES = [25, 50, 75];
export const milestoneXp = (s) => Number(s?.milestoneXp ?? 15);
export function milestoneCount(data, from = '', to = '9999') {
  let n = 0;
  for (const b of data.books) for (const d of Object.values(b.ms || {})) if (d >= from && d <= to) n += 1;
  return n;
}

// Combo: aynı gün hem spor hem okuma görevi → +0,5× (bu tarihten itibaren; geçmiş XP değişmesin diye).
export const COMBO_SINCE = '2026-12-13';
export const COMBO_BONUS = 0.5;
export function comboActive(data, day, key) {
  return !!(key && key >= COMBO_SINCE && day && (day.sport || []).length && readDone(data, day));
}
// Günün çarpanı: meydan okuma +1×, combo +0,5× (toplanır: ikisi birden = 2,5×).
export function dayMultiplier(data, day, key) {
  if (!day || !key) return 1;
  let m = 1;
  if (challengeProgress(data, day, challengeFor(data, key)).done) m += 1;
  if (comboActive(data, day, key)) m += COMBO_BONUS;
  return m;
}

export function dayXp(data, day, key = null) {
  if (!day || isRest(day)) return 0;
  const p = dayParts(data, day);
  const f = weekPlan(data, key)?.focus;
  const base = p.str * (f === 'STR' ? FOCUS_MULT : 1) + p.int * (f === 'INT' ? FOCUS_MULT : 1) + p.misc * (f === 'CRT' ? FOCUS_MULT : 1);
  if (!base) return 0;
  return Math.round(base * dayMultiplier(data, day, key));
}

// XP'nin kaynaklara bölünmüşü: STR = spor, INT = okuma, misc = günlük görevler.
function dayParts(data, day) {
  const s = data.settings;
  const str = (day.sport || []).length * s.sportXp;
  let int = 0;
  const p = day.pages || 0, k = day.readPct || 0;
  if (readDone(data, day)) {
    int += 20;
    if (p > s.readMinPages) int += Math.floor((p - s.readMinPages) / 10) * 2;
    if (k > s.readMinPercent) int += Math.floor(k - s.readMinPercent) * 2;
  }
  let misc = 0;
  for (const id of day.quests || []) misc += Number(data.quests.find((q) => q.id === id)?.xp) || 0;
  return { str, int, misc };
}

// Karakter statları: STR (spor), INT (okuma + biten kitap), WIS (tutturulan yatırım planı). Tarih aralığı dahil.
export function statXp(data, from, to) {
  const s = data.settings;
  const out = { STR: 0, INT: 0, WIS: 0 };
  for (const [k, day] of Object.entries(data.days)) {
    if (k < from || k > to || isRest(day)) continue;
    const p = dayParts(data, day);
    const m = p.str + p.int + p.misc ? dayMultiplier(data, day, k) : 1;
    const f = weekPlan(data, k)?.focus;
    out.STR += p.str * m * (f === 'STR' ? FOCUS_MULT : 1);
    out.INT += p.int * m * (f === 'INT' ? FOCUS_MULT : 1);
  }
  out.INT += data.books.filter((b) => b.status === 'done' && (b.finished || '') >= from && (b.finished || '').slice(0, 10) <= to).length * s.bookXp;
  out.INT += milestoneCount(data, from, to) * milestoneXp(s);
  const fm = from.slice(0, 7), tm = to.slice(0, 7);
  // WIS: aylık katkı plana oranla; plan = 1× planXp, üstü de sayılır (en fazla 2×), altı orantılı.
  for (const g of data.goals) for (const [mk, v] of Object.entries(g.entries || {})) if (mk >= fm && mk <= tm && g.plan && v > 0) out.WIS += s.planXp * Math.min(2, v / g.plan);
  for (const key of Object.keys(out)) out[key] = Math.round(out[key]);
  return out;
}

// Sayaçlı görevde o günkü sayı (eski kayıtlarda yalnız "yapıldı" bilgisi varsa hedef kabul edilir).
export function questCount(q, day) {
  const c = day?.counts?.[q.id];
  if (typeof c === 'number') return c;
  return (day?.quests || []).includes(q.id) ? (q.target || 1) : 0;
}

// Bu hafta (Pazartesi→bugün) ile geçen haftanın aynı günleri.
export function weekCompare(data, today) {
  const ws = weekStart(today);
  const n = Math.round((parseKey(today) - parseKey(ws)) / 864e5) + 1;
  const span = (start) => {
    const out = { sportDays: 0, sessions: 0, readDays: 0, pages: 0, readPct: 0, xp: 0, active: 0 };
    for (let i = 0; i < n; i++) {
      const k = addDays(start, i);
      const d = data.days[k];
      out.xp += dayXp(data, d, k);
      if (!d) continue;
      if ((d.sport || []).length) out.sportDays += 1;
      out.sessions += (d.sport || []).length;
      if (readDone(data, d)) out.readDays += 1;
      out.pages += d.pages || 0;
      out.readPct += d.readPct || 0;
      if (isActive(data, k)) out.active += 1;
    }
    return out;
  };
  return { days: n, cur: span(ws), prev: span(addDays(ws, -7)) };
}

export function levelFromXp(xp, step) {
  let lv = 1, rem = xp;
  while (rem >= lv * step) { rem -= lv * step; lv += 1; }
  return { level: lv, into: rem, need: lv * step };
}

export function weekSummary(data, key) {
  const start = weekStart(key);
  let sportDays = 0, readDays = 0;
  for (let i = 0; i < 7; i++) {
    const d = data.days[addDays(start, i)];
    if (!d) continue;
    if ((d.sport || []).length) sportDays += 1;
    if (readDone(data, d)) readDays += 1;
  }
  const s = data.settings;
  return { start, sportDays, readDays, done: sportDays >= s.weeklySportDays && readDays >= s.weeklyReadDays };
}

// ---------- yatırım ----------
export function goalSaved(goal) {
  // initial: başlangıç bakiyesi (aylık girişlere ve plan XP'sine sayılmaz)
  return (Number(goal.initial) || 0) + Object.values(goal.entries || {}).reduce((a, b) => a + (Number(b) || 0), 0);
}
export function goalPct(goal) {
  return goal.target ? Math.min(100, Math.round((goalSaved(goal) / goal.target) * 100)) : 0;
}
export function goalEta(goal, nowMonth) {
  const left = Math.max(0, goal.target - goalSaved(goal));
  if (!left) return 'Tamamlandı';
  if (!goal.plan) return '—';
  return addMonths(nowMonth, Math.ceil(left / goal.plan));
}
export function goalSeries(goal, endMonth, months = 12) {
  const start = addMonths(endMonth, -(months - 1));
  const before = Object.entries(goal.entries || {}).filter(([m]) => m < start).reduce((a, [, v]) => a + (Number(v) || 0), 0);
  const out = [];
  let cum = before + (Number(goal.initial) || 0);
  for (let i = 0; i < months; i++) {
    const mk = addMonths(start, i);
    const v = Number(goal.entries?.[mk]) || 0;
    cum += v;
    out.push({ month: mk, value: v, cum });
  }
  return out;
}

// ---------- istatistik ----------
// ---------- prestige ----------
// Her prestige: { date, level, xp } — xp o anki level XP'si (toplamdan düşülür). Kalıcı çarpan prestige
// gününden SONRAKİ günlerin kazançlarına uygulanır: 1 + prestigeBonusPct/100 × (o tarihten önceki prestige sayısı).
export function prestigeMult(data) {
  const ds = (data.prestige || []).map((p) => p.date).sort();
  const step = (Number(data.settings.prestigeBonusPct ?? 10) || 0) / 100;
  return (key) => { let n = 0; for (const d of ds) if (d < key) n += 1; else break; return 1 + step * n; };
}
export function prestigeInfo(data, stats, today) {
  const s = data.settings;
  const list = data.prestige || [];
  const need = Number(s.prestigeLevel ?? 50) || 50;
  const step = (Number(s.prestigeBonusPct ?? 10) || 0) / 100;
  const levelOk = stats.level >= need;
  // Yıl sonu: 24 Aralık'tan itibaren, o yıl henüz prestige yapılmadıysa LV 10+ yeterli.
  const yearOk = today.slice(5) >= '12-24' && !list.some((p) => p.date.slice(0, 4) === today.slice(0, 4)) && stats.level >= 10;
  return {
    count: list.length, need, list, step,
    mult: 1 + step * list.length, nextMult: 1 + step * (list.length + 1),
    eligible: levelOk || yearOk, reason: levelOk ? 'level' : yearOk ? 'year' : null
  };
}

export function computeStats(data, today) {
  const s = data.settings;
  const keys = Object.keys(data.days).sort();
  const first = keys.length && keys[0] < today ? keys[0] : today;
  let streak = 0, longest = 0, freezes = 0, freezesUsed = 0, xp = 0;
  const pm = prestigeMult(data);
  const weeks = new Set();
  for (let k = first; k <= today; k = addDays(k, 1)) {
    const day = data.days[k];
    xp += dayXp(data, day, k) * pm(k);
    if (isRest(day)) { /* dinlenme: seri ne artar ne bozulur */ } else if (isActive(data, k)) {
      streak += 1;
      if (streak % s.freezeEvery === 0) freezes = Math.min(s.freezeMax, freezes + 1);
      longest = Math.max(longest, streak);
    } else if (k !== today) {
      if (streak > 0 && freezes > 0) { freezes -= 1; freezesUsed += 1; } else streak = 0;
    }
    const ws = weekStart(k);
    if (!weeks.has(ws)) { weeks.add(ws); if (weekSummary(data, ws).done) xp += s.weeklyBonusXp * pm(k); }
  }
  const booksDone = data.books.filter((b) => b.status === 'done');
  for (const b of booksDone) xp += s.bookXp * pm(b.finished || '0000');
  for (const b of data.books) for (const d of Object.values(b.ms || {})) xp += milestoneXp(s) * pm(d);
  let plansHit = 0;
  for (const g of data.goals) for (const [m, v] of Object.entries(g.entries || {})) if (g.plan && v >= g.plan) { plansHit += 1; xp += s.planXp * pm(`${m}-31`); }
  xp = Math.round(xp);
  const pres = data.prestige || [];
  const xpTotal = xp;
  xp = Math.max(0, xpTotal - pres.reduce((a, p) => a + (Number(p.xp) || 0), 0));
  let weeksDone = 0;
  for (const ws of weeks) if (weekSummary(data, ws).done) weeksDone += 1;
  const lv = levelFromXp(xp, s.levelStep);
  const mk = monthKey(today);
  const sportDaysMonth = keys.filter((k) => k.startsWith(mk) && (data.days[k].sport || []).length).length;
  return {
    xp, xpTotal, prestige: pres.length, xpMult: pm('9999'), peakLevel: Math.max(lv.level, ...pres.map((p) => Number(p.level) || 0)),
    ...lv, streak, longest, freezes, freezesUsed, weeksDone,
    booksDone: booksDone.length,
    booksThisYear: booksDone.filter((b) => (b.finished || '').startsWith(today.slice(0, 4))).length,
    sportDaysMonth
  };
}

export function monthStats(data, mk, today) {
  const s = data.settings;
  const last = mk === monthKey(today) ? Number(today.slice(8, 10)) : daysInMonth(mk);
  let challenges = 0;
  let active = 0, xp = 0, sportDays = 0, pages = 0, readPct = 0, readDays = 0, best = 0, run = 0;
  const pm = prestigeMult(data);
  const sport = {};
  for (let i = 1; i <= last; i++) {
    const key = `${mk}-${String(i).padStart(2, '0')}`;
    const day = data.days[key];
    xp += dayXp(data, day, key) * pm(key);
    if (isRest(day)) { /* dinlenme */ } else if (isActive(data, key)) { active += 1; run += 1; best = Math.max(best, run); } else run = 0;
    if (day && (day.sport || []).length) {
      sportDays += 1;
      for (const e of day.sport) sport[e.cat] = (sport[e.cat] || 0) + (Number(e.amount) || 0);
    }
    if (day && challengeProgress(data, day, challengeFor(data, key)).done) challenges += 1;
    pages += day?.pages || 0;
    readPct += day?.readPct || 0;
    if (readDone(data, day)) readDays += 1;
  }
  const books = data.books.filter((b) => b.status === 'done' && (b.finished || '').startsWith(mk)).length;
  xp += books * s.bookXp * pm(`${mk}-31`);
  xp += milestoneCount(data, `${mk}-01`, `${mk}-31`) * milestoneXp(s) * pm(`${mk}-31`);
  xp = Math.round(xp);
  const invest = { TRY: 0, USD: 0 };
  let planHit = 0;
  for (const g of data.goals) {
    const v = Number(g.entries?.[mk]) || 0;
    invest[g.currency] = (invest[g.currency] || 0) + v;
    if (g.plan && v >= g.plan) planHit += 1;
  }
  const badges = Object.values(data.badges || {}).filter((d) => String(d).startsWith(mk)).length;
  return { mk, days: last, fullDays: daysInMonth(mk), active, xp, sportDays, pages, readPct, readDays, challenges, books, sport, invest, planHit, goals: data.goals.length, best, badges };
}

// ---------- rozetler ----------
// Her aile bir metrik + eşik listesi. Eşik geçilince rozet açılır ve data.badges'e tarihle yazılır (kalıcı:
// metrik sonradan düşse de rozet kalır). Kimlik "aile:eşik" — eşikler değişse de kazanılan kayıt bozulmaz.
export const BADGE_TIERS = ['Bronz', 'Gümüş', 'Altın', 'Zümrüt', 'Elmas', 'Efsane'];
const trn = (n) => Number(n).toLocaleString('tr-TR');
export const BADGE_FAMILIES = [
  { id: 'streak', name: 'Seri', icon: 'fire', color: '#FF9F43', fmt: (n) => `${n} gün seri`, steps: [3, 7, 14, 30, 100, 365] },
  { id: 'level', name: 'Seviye', icon: 'star', color: '#B8FF3C', fmt: (n) => `Level ${n}`, steps: [5, 10, 15, 25, 40, 60] },
  { id: 'prestige', name: 'Yeniden doğuş', icon: 'star', color: '#B79CFF', fmt: (n) => `${n}. prestige`, steps: [1, 2, 3, 5, 10] },
  { id: 'sportDays', name: 'Sporcu', icon: 'gym', color: '#FF9F43', fmt: (n) => `${trn(n)} spor günü`, steps: [10, 30, 100, 200, 365, 500] },
  { id: 'km', name: 'Yolcu', icon: 'walk', color: '#FF9F43', fmt: (n) => `${trn(n)} km`, steps: [10, 50, 100, 250, 500, 1000] },
  { id: 'squat', cat: 'squat', name: 'Squat', icon: 'squat', color: '#FF9F43', fmt: (n) => `${trn(n)} squat`, steps: [500, 2000, 5000, 10000] },
  { id: 'pushup', cat: 'pushup', name: 'Şınav', icon: 'pushup', color: '#FF9F43', fmt: (n) => `${trn(n)} şınav`, steps: [250, 1000, 3000, 5000] },
  { id: 'plank', cat: 'plank', name: 'Plank', icon: 'plank', color: '#FF9F43', fmt: (n) => `${trn(n)} dk plank`, steps: [10, 60, 180, 600] },
  { id: 'books', name: 'Kitap kurdu', icon: 'book', color: '#7FD7FF', fmt: (n) => `${trn(n)} kitap`, steps: [1, 5, 10, 25, 50, 100] },
  { id: 'readDays', name: 'Okur', icon: 'book', color: '#7FD7FF', fmt: (n) => `${trn(n)} okuma günü`, steps: [10, 30, 100, 200, 365] },
  { id: 'challenges', name: 'Meydan okuyucu', icon: 'cup', color: '#7FD7FF', fmt: (n) => `${trn(n)} meydan okuma`, steps: [1, 10, 30, 100, 200] },
  { id: 'combo', name: 'Combo', icon: 'fire', color: '#B8FF3C', fmt: (n) => `${trn(n)} combo günü`, steps: [1, 10, 50, 100] },
  { id: 'weeks', name: 'Haftalık', icon: 'check', color: '#B79CFF', fmt: (n) => `${trn(n)} haftalık görev`, steps: [1, 4, 12, 26, 52] },
  { id: 'boundary', name: 'Sınır Muhafızı', icon: 'shield', color: '#7FD7FF', fmt: (n) => `${trn(n)} gün zamanında kapanış`, steps: [1, 5, 20, 50, 100, 250] },
  { id: 'quests', name: 'Alışkanlık', icon: 'drop', color: '#FF6FB5', fmt: (n) => `${trn(n)} günlük görev`, steps: [25, 100, 300, 1000] },
  { id: 'planRun', name: 'Disiplinli yatırımcı', icon: 'trend', color: '#FFD43B', fmt: (n) => `Planı ${n} ay üst üste`, steps: [1, 3, 6, 12, 24] },
  { id: 'goalPct', name: 'Hedef avcısı', icon: 'shield', color: '#FFD43B', fmt: (n) => `Bir hedefin %${n}'i`, steps: [10, 25, 50, 75, 100] }
];

export function badgeMetrics(data, stats, today) {
  const m = {
    streak: stats.longest, level: stats.peakLevel ?? stats.level, prestige: stats.prestige || 0, books: stats.booksDone, weeks: stats.weeksDone,
    boundary: 0, sportDays: 0, km: 0, squat: 0, pushup: 0, plank: 0, readDays: 0, challenges: 0, combo: 0, quests: 0, planRun: 0, goalPct: 0
  };
  const kmCats = new Set(data.sportCats.filter((c) => c.unit === 'km').map((c) => c.id));
  for (const [k, day] of Object.entries(data.days)) {
    if (k > today || !day) continue;
    const sp = day.sport || [];
    if (sp.length) m.sportDays += 1;
    for (const e of sp) {
      const a = Number(e.amount) || 0;
      if (kmCats.has(e.cat)) m.km += a;
      if (e.cat === 'squat') m.squat += a;
      else if (e.cat === 'pushup') m.pushup += a;
      else if (e.cat === 'plank') m.plank += a / 60;
    }
    if (readDone(data, day)) m.readDays += 1;
    if (challengeProgress(data, day, challengeFor(data, k)).done) m.challenges += 1;
    if (comboActive(data, day, k)) m.combo += 1;
    m.quests += (day.quests || []).length;
    if ((day.quests || []).includes(BOUNDARY_ID)) m.boundary += 1;
  }
  const nowMk = monthKey(today);
  for (const g of data.goals) {
    m.goalPct = Math.max(m.goalPct, goalPct(g));
    const months = Object.keys(g.entries || {}).sort();
    if (!g.plan || !months.length) continue;
    let run = 0;
    for (let mk = months[0]; mk <= nowMk; mk = addMonths(mk, 1)) {
      if ((Number(g.entries[mk]) || 0) >= g.plan) { run += 1; m.planRun = Math.max(m.planRun, run); }
      else if (mk !== nowMk) run = 0; // içinde bulunulan ay henüz bitmedi: seriyi bozmaz
    }
  }
  return m;
}

export function badgeList(data, stats, today) {
  const m = badgeMetrics(data, stats, today);
  const got = data.badges || {};
  return BADGE_FAMILIES.filter((f) => !f.cat || data.sportCats.some((c) => c.id === f.cat)).map((f) => {
    const cur = m[f.id] || 0;
    const tiers = f.steps.map((t, i) => {
      const id = `${f.id}:${t}`;
      return { id, t, i, label: f.fmt(t), tier: BADGE_TIERS[i], date: got[id] || null, reached: cur >= t, unlocked: !!got[id] || cur >= t };
    });
    const next = tiers.find((x) => !x.unlocked) || null;
    return { ...f, cur, tiers, next, have: tiers.filter((x) => x.unlocked).length, pct: next ? Math.min(99, Math.floor((cur / next.t) * 100)) : 100 };
  });
}

// Eşiği geçilmiş ama henüz kaydedilmemiş rozetler.
export function newBadges(data, stats, today) {
  return badgeList(data, stats, today).flatMap((f) => f.tiers.filter((t) => t.reached && !t.date).map((t) => ({ ...t, fam: f })));
}

export function heatmap(data, today, weeks = 12) {
  const start = addDays(weekStart(today), -(weeks - 1) * 7);
  const cols = [];
  for (let w = 0; w < weeks; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const key = addDays(start, w * 7 + d);
      days.push({ key, level: Math.min(4, dayActions(data, data.days[key])), rest: isRest(data.days[key]), future: key > today, today: key === today });
    }
    cols.push(days);
  }
  return cols;
}

export function sportWeekly(data, catId, today, weeks = 8) {
  const start = addDays(weekStart(today), -(weeks - 1) * 7);
  const out = [];
  for (let w = 0; w < weeks; w++) {
    const ws = addDays(start, w * 7);
    let total = 0, sessions = 0;
    for (let i = 0; i < 7; i++) {
      const day = data.days[addDays(ws, i)];
      for (const e of day?.sport || []) if (e.cat === catId) { total += Number(e.amount) || 0; sessions += 1; }
    }
    out.push({ week: ws, total, sessions });
  }
  return out;
}

export function sportTotals(data, catId, fromKey, toKey) {
  let total = 0, sessions = 0, best = 0;
  for (const [k, day] of Object.entries(data.days)) {
    if (k < fromKey || k > toKey) continue;
    for (const e of day.sport || []) if (e.cat === catId) { const a = Number(e.amount) || 0; total += a; sessions += 1; best = Math.max(best, a); }
  }
  return { total, sessions, best };
}

export function sportPR(data, catId, exceptKey = null) {
  let best = 0, when = null;
  for (const [k, day] of Object.entries(data.days)) {
    if (k === exceptKey) continue;
    let sum = 0;
    for (const e of day.sport || []) if (e.cat === catId) sum += Number(e.amount) || 0;
    if (sum > best) { best = sum; when = k; }
  }
  return { best, when };
}

// ---------- içgörüler ----------
// Son `span` günün (bugün hariç, ilk kayıttan itibaren) desenleri. Metinde **kalın** işaretleri app.js'te <strong> olur.
export const WEEKDAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const WD_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
export const INSIGHT_MIN_DAYS = 14;
const pctOf = (a, b) => (b ? Math.round((a / b) * 100) : 0);
export function insights(data, today, span = 90) {
  const s = data.settings;
  const keys = Object.keys(data.days).sort();
  const end = addDays(today, -1);
  const from = addDays(end, -(span - 1));
  const start = keys.length && keys[0] > from ? keys[0] : from;
  const rows = [];
  if (keys.length && keys[0] <= end) {
    for (let k = start; k <= end; k = addDays(k, 1)) {
      const d = data.days[k];
      if (isRest(d)) continue;
      const act = dayActions(data, d);
      rows.push({ k, wd: (parseKey(k).getDay() + 6) % 7, act, active: isActive(data, k), sport: !!(d?.sport || []).length, read: readDone(data, d), boundary: (d?.quests || []).includes(BOUNDARY_ID) });
    }
  }
  const n = rows.length;
  if (n < INSIGHT_MIN_DAYS) return { days: n, need: INSIGHT_MIN_DAYS - n, items: [], week: [] };
  const rate = (arr, f) => pctOf(arr.filter(f).length, arr.length);
  const items = [];

  // 1) Spor ↔ okuma: iki yönden güçlü olanı göster.
  const pair = (a, b, who, what) => {
    const A = rows.filter((r) => r[a]), B = rows.filter((r) => !r[a]);
    if (A.length < 5 || B.length < 5) return null;
    const ra = rate(A, (r) => r[b]), rb = rate(B, (r) => r[b]);
    const diff = ra - rb;
    if (Math.abs(diff) < 10) return null;
    const text = rb === 0
      ? `${who} günlerde **%${ra}** ${what}; diğer günlerde hiç yok`
      : diff > 0 && ra / rb >= 2
        ? `${who} günlerde ${what} **${(ra / rb).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} kat daha yüksek**`
        : `${who} günlerde ${what} **%${Math.round(Math.abs(diff) / rb * 100)} daha ${diff > 0 ? 'yüksek' : 'düşük'}**`;
    return { id: `${a}-${b}`, icon: a === 'sport' ? 'gym' : 'book', tone: diff > 0 ? 'accent' : 'orange', text, sub: `%${ra} · diğer günlerde %${rb} (${A.length} / ${B.length} gün)`, score: Math.abs(diff) };
  };
  const pr = [pair('sport', 'read', 'Spor yaptığın', 'okuma oranın'), pair('read', 'sport', 'Okuduğun', 'spor yapma oranın')].filter(Boolean).sort((x, y) => y.score - x.score)[0];
  if (pr) items.push(pr);
  // Zaman Kalkanı: mesaiyi zamanında kapattığın (hafta içi) günler vs kapatmadığın günler
  const wdRows = rows.filter((r) => r.wd < 5);
  const BA = wdRows.filter((r) => r.boundary), BB = wdRows.filter((r) => !r.boundary);
  if (BA.length >= 4 && BB.length >= 4) {
    const a = rate(BA, (r) => r.active), b = rate(BB, (r) => r.active);
    if (Math.abs(a - b) >= 10) items.push({ id: 'boundary', icon: 'shield', tone: a > b ? 'accent' : 'orange', text: `Mesaiyi zamanında kapattığın günlerde aktif gün oranın **%${a}**, diğer hafta içi günlerde **%${b}**`, sub: `${BA.length} / ${BB.length} hafta içi gün`, score: Math.abs(a - b) });
  }

  // 2) Haftanın günleri: en verimli (ort. işlem) ve en çok aksatılan (aktif oranı).
  const week = WEEKDAYS.map((name, i) => {
    const r = rows.filter((x) => x.wd === i);
    return { name, short: WD_SHORT[i], n: r.length, rate: rate(r, (x) => x.active), avg: r.length ? r.reduce((a, x) => a + x.act, 0) / r.length : 0, sport: rate(r, (x) => x.sport) };
  });
  const wk = week.filter((w) => w.n >= 2);
  if (wk.length === 7) {
    const best = [...wk].sort((a, b) => b.avg - a.avg || b.rate - a.rate)[0];
    const worst = [...wk].sort((a, b) => a.rate - b.rate || a.avg - b.avg)[0];
    week.forEach((w) => { w.best = w === best; w.worst = w === worst && worst.rate < best.rate; });
    if (best !== worst && best.rate - worst.rate >= 10) {
      items.push({ id: 'weekday', icon: 'chart', tone: 'blue', text: `En verimli günün **${best.name}**, en çok aksattığın gün **${worst.name}**`, sub: `${best.name}: ort. ${best.avg.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} işlem · ${worst.name}: %${worst.rate} aktif`, score: best.rate - worst.rate + 5 });
    }
    // 3) Sporun en sık olduğu gün
    const sp = [...wk].sort((a, b) => b.sport - a.sport)[0];
    if (rows.filter((r) => r.sport).length >= 6 && sp.sport >= 30) {
      items.push({ id: 'sportday', icon: 'run', tone: 'orange', text: `En çok **${sp.name}** günleri spor yapıyorsun`, sub: `${sp.name} günlerinde spor oranı %${sp.sport}`, score: sp.sport / 3 });
    }
  }

  // 4) Hafta sonu / hafta içi spor
  const we = rows.filter((r) => r.wd >= 5), wd = rows.filter((r) => r.wd < 5);
  if (we.length >= 4 && wd.length >= 8) {
    const a = rate(we, (r) => r.sport), b = rate(wd, (r) => r.sport);
    if (Math.abs(a - b) >= 15) items.push({ id: 'weekend', icon: 'sun', tone: a > b ? 'accent' : 'orange', text: `Hafta sonu spor oranın **%${a}**, hafta içi **%${b}**`, sub: a > b ? 'Spor daha çok hafta sonuna kalıyor' : 'Hafta sonları spor düşüyor', score: Math.abs(a - b) });
  }

  // 5) Momentum: son 14 gün vs önceki 14 gün
  if (n >= 28) {
    const last = rows.slice(-14), prev = rows.slice(-28, -14);
    const a = rate(last, (r) => r.active), b = rate(prev, (r) => r.active);
    if (Math.abs(a - b) >= 10) items.push({ id: 'momentum', icon: 'trend', tone: a > b ? 'accent' : 'red', text: `Son 2 haftada aktif gün oranın **%${a}** — ${a > b ? 'yükselişte' : 'düşüşte'}`, sub: `Önceki 2 hafta %${b}`, score: Math.abs(a - b) + 3 });
  }

  // 6) Geri dönüş: aksatılan günün ertesinde aktif olma oranı
  const after = [];
  for (let i = 0; i < n - 1; i++) if (!rows[i].active) after.push(rows[i + 1]);
  if (after.length >= 4) {
    const r = rate(after, (x) => x.active);
    items.push({ id: 'comeback', icon: 'undo', tone: r >= 60 ? 'accent' : 'orange', text: `Bir gün aksattıktan sonra ertesi gün **%${r}** oranla geri dönüyorsun`, sub: r >= 60 ? 'Aksatma seriye dönüşmüyor' : 'Aksatılan gün çoğu zaman ikinci güne uzuyor', score: Math.abs(r - 50) / 2 + 5 });
  }

  // 7) Okuma hızı
  const spans = data.books.filter((b) => b.status === 'done' && b.started && b.finished).map((b) => (parseKey(b.finished) - parseKey(b.started)) / 864e5 + 1);
  if (spans.length >= 2) {
    const avg = Math.round(spans.reduce((a, b) => a + b, 0) / spans.length);
    items.push({ id: 'pace', icon: 'book', tone: 'blue', text: `Bir kitabı ortalama **${avg} günde** bitiriyorsun`, sub: `${spans.length} kitaba göre`, score: 6 });
  }

  items.sort((a, b) => b.score - a.score);
  return { days: n, need: 0, items: items.slice(0, 6), week };
}

// ---------- yıl özeti (Wrapped) ----------
export function yearsWithData(data, today) {
  const ys = new Set(Object.keys(data.days).map((k) => k.slice(0, 4)));
  ys.add(today.slice(0, 4));
  return [...ys].sort();
}
export function yearStats(data, year, today) {
  const s = data.settings;
  const from = `${year}-01-01`, to = `${year}-12-31` < today ? `${year}-12-31` : today;
  const pm = prestigeMult(data);
  const kmCats = new Set(data.sportCats.filter((c) => c.unit === 'km').map((c) => c.id));
  const months = Array.from({ length: 12 }, (_, i) => ({ mk: `${year}-${String(i + 1).padStart(2, '0')}`, active: 0, xp: 0 }));
  const wd = Array.from({ length: 7 }, () => ({ n: 0, act: 0 }));
  const cats = {};
  let days = 0, active = 0, run = 0, best = 0, xp = 0, pages = 0, readPct = 0, readDays = 0, sportDays = 0, km = 0;
  let challenges = 0, combos = 0, quests = 0, topDay = null;
  for (let k = from; k <= to; k = addDays(k, 1)) {
    const d = data.days[k];
    days += 1;
    const act = dayActions(data, d);
    const w = (parseKey(k).getDay() + 6) % 7;
    wd[w].n += 1; wd[w].act += act;
    const on = isActive(data, k);
    if (isRest(d)) { /* dinlenme */ } else if (on) { active += 1; run += 1; best = Math.max(best, run); } else if (k !== today) run = 0;
    if (!d) continue;
    const dx = Math.round(dayXp(data, d, k) * pm(k));
    xp += dx;
    const m = months[Number(k.slice(5, 7)) - 1];
    m.xp += dx; if (on) m.active += 1;
    if (!topDay || dx > topDay.xp) topDay = { key: k, xp: dx, actions: act };
    pages += d.pages || 0; readPct += d.readPct || 0;
    if (readDone(data, d)) readDays += 1;
    const sp = d.sport || [];
    if (sp.length) sportDays += 1;
    for (const e of sp) {
      const a = Number(e.amount) || 0;
      (cats[e.cat] ||= { total: 0, sessions: 0 });
      cats[e.cat].total += a; cats[e.cat].sessions += 1;
      if (kmCats.has(e.cat)) km += a;
    }
    if (challengeProgress(data, d, challengeFor(data, k)).done) challenges += 1;
    if (comboActive(data, d, k)) combos += 1;
    quests += (d.quests || []).length;
  }
  const books = data.books.filter((b) => b.status === 'done' && (b.finished || '') >= from && (b.finished || '') <= to + 'z')
    .sort((a, b) => a.finished.localeCompare(b.finished));
  for (const b of books) { const m = months[Number(b.finished.slice(5, 7)) - 1]; const bx = Math.round(s.bookXp * pm(b.finished)); m.xp += bx; xp += bx; }
  const invest = { TRY: 0, USD: 0 }, saved = { TRY: 0, USD: 0 };
  let planHit = 0, planMonths = 0;
  for (const g of data.goals) {
    for (const [mk, v] of Object.entries(g.entries || {})) {
      if (mk.slice(0, 4) !== year) continue;
      invest[g.currency] = (invest[g.currency] || 0) + (Number(v) || 0);
      if (g.plan) { planMonths += 1; if (v >= g.plan) planHit += 1; }
    }
    // Yıl sonundaki birikim: başlangıç + yıl sonuna kadarki girişler
    saved[g.currency] = (saved[g.currency] || 0) + (Number(g.initial) || 0) +
      Object.entries(g.entries || {}).filter(([mk]) => mk <= `${year}-12`).reduce((a, [, v]) => a + (Number(v) || 0), 0);
  }
  const end = computeStats(data, to);
  const badges = Object.entries(data.badges || {}).filter(([, d]) => String(d).startsWith(year)).map(([id]) => id);
  const prestiges = (data.prestige || []).filter((p) => p.date.startsWith(year));
  const bestMonth = months.reduce((a, m) => (m.xp > a.xp ? m : a), months[0]);
  const wdAvg = wd.map((x, i) => ({ i, avg: x.n ? x.act / x.n : 0, n: x.n }));
  const bestWd = wdAvg.filter((x) => x.n).sort((a, b) => b.avg - a.avg)[0] || null;
  const catList = Object.entries(cats).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.sessions - a.sessions);
  return {
    year, from, to, days, active, best, xp, pages, readPct, readDays, sportDays, km, cats: catList, challenges, combos, quests,
    topDay, books, invest, saved, planHit, planMonths, months, bestMonth: bestMonth.xp ? bestMonth : null, bestWd,
    level: end.level, prestige: end.prestige, xpMult: end.xpMult, peakLevel: end.peakLevel, badges, prestiges,
    stats: statXp(data, from, to), partial: to !== `${year}-12-31`
  };
}

// ---------- sezonlar (çeyreklik boss) ----------
// data.seasons['2026-Q4'] = { goals: { metrik: hedef }, reward, defeated: tarih|null, claimed: tarih|null }
export const SEASON_METRICS = {
  active: { label: 'Aktif gün', unit: 'gün', icon: 'check', def: 45 },
  books: { label: 'Kitap bitir', unit: 'kitap', icon: 'book', def: 3 },
  investTRY: { label: 'Yatırım ekle (₺)', unit: '₺', icon: 'trend', money: 'TRY', def: 225000 },
  investUSD: { label: 'Yatırım ekle ($)', unit: '$', icon: 'trend', money: 'USD', def: 1500 },
  sportDays: { label: 'Spor günü', unit: 'gün', icon: 'gym', def: 30 },
  km: { label: 'Kilometre', unit: 'km', icon: 'walk', def: 100 },
  readDays: { label: 'Okuma günü', unit: 'gün', icon: 'book', def: 45 },
  pages: { label: 'Sayfa oku', unit: 'sayfa', icon: 'book', def: 1500 },
  streak: { label: 'Sezon içi seri', unit: 'gün', icon: 'fire', def: 21 },
  challenges: { label: 'Meydan okuma', unit: 'adet', icon: 'cup', def: 15 }
};
export const BOSSES = [
  { name: 'Buz Golemi', B: '#7FD7FF', D: '#2F8FC0', H: '#E3F6FF' },
  { name: 'Bahar Hydrası', B: '#8BD12E', D: '#4E8A12', H: '#FFD43B' },
  { name: 'Kızgın Ejder', B: '#FF7A45', D: '#B83A12', H: '#FFD43B' },
  { name: 'Hasat Lichi', B: '#B79CFF', D: '#6E4FD0', H: '#FF9F43' }
];
export const seasonOf = (key) => `${key.slice(0, 4)}-Q${Math.floor((Number(key.slice(5, 7)) - 1) / 3) + 1}`;
export function seasonRange(id) {
  const y = id.slice(0, 4), q = Number(id.slice(6));
  const m0 = (q - 1) * 3 + 1, m2 = m0 + 2;
  const mk2 = `${y}-${String(m2).padStart(2, '0')}`;
  return { from: `${y}-${String(m0).padStart(2, '0')}-01`, to: `${mk2}-${String(daysInMonth(mk2)).padStart(2, '0')}`, q, year: y, months: [0, 1, 2].map((i) => `${y}-${String(m0 + i).padStart(2, '0')}`) };
}
export function seasonProgress(data, id, today) {
  const r = seasonRange(id);
  const sz = data.seasons?.[id] || null;
  const end = r.to < today ? r.to : today;
  const m = { active: 0, sportDays: 0, km: 0, readDays: 0, pages: 0, challenges: 0, streak: 0, books: 0, investTRY: 0, investUSD: 0 };
  const kmCats = new Set(data.sportCats.filter((c) => c.unit === 'km').map((c) => c.id));
  let run = 0;
  for (let k = r.from; k <= end; k = addDays(k, 1)) {
    const d = data.days[k];
    if (isRest(d)) continue;
    if (isActive(data, k)) { m.active += 1; run += 1; m.streak = Math.max(m.streak, run); } else if (k !== today) run = 0;
    if (!d) continue;
    if ((d.sport || []).length) m.sportDays += 1;
    for (const e of d.sport || []) if (kmCats.has(e.cat)) m.km += Number(e.amount) || 0;
    if (readDone(data, d)) m.readDays += 1;
    m.pages += d.pages || 0;
    if (challengeProgress(data, d, challengeFor(data, k)).done) m.challenges += 1;
  }
  m.books = data.books.filter((b) => b.status === 'done' && (b.finished || '') >= r.from && (b.finished || '') <= r.to + 'z').length;
  for (const g of data.goals) for (const mk of r.months) {
    const v = Number(g.entries?.[mk]) || 0;
    if (g.currency === 'USD') m.investUSD += v; else m.investTRY += v;
  }
  const goals = Object.entries(sz?.goals || {}).filter(([k, t]) => SEASON_METRICS[k] && Number(t) > 0)
    .map(([k, t]) => ({ k, ...SEASON_METRICS[k], target: Number(t), cur: m[k], pct: Math.min(100, Math.floor((m[k] / Number(t)) * 100)) }));
  const avg = goals.length ? goals.reduce((a, g) => a + g.pct, 0) / goals.length : 0;
  const total = Math.round((parseKey(r.to) - parseKey(r.from)) / 864e5) + 1;
  const passed = today < r.from ? 0 : Math.min(total, Math.round((parseKey(end) - parseKey(r.from)) / 864e5) + 1);
  return {
    id, ...r, sz, goals, metrics: m, boss: BOSSES[r.q - 1], hp: Math.max(0, Math.round(100 - avg)),
    done: goals.length > 0 && goals.every((g) => g.pct >= 100), ended: today > r.to, total, passed, left: total - passed
  };
}
