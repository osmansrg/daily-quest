import {
  ICONS, UNITS, normalize, todayKey, addDays, parseKey, monthKey, addMonths, computeStats, monthStats,
  dayXp, weekSummary, heatmap, sportWeekly, sportTotals, sportPR, goalSaved, goalPct, goalEta, goalSeries,
  badgeList, newBadges, BADGE_TIERS, BADGE_FAMILIES, insights, INSIGHT_MIN_DAYS, prestigeInfo, yearStats, yearsWithData, boundaryState, BOUNDARY_ID, minActions, isRest, isActive, weekPlan, FOCUS, FOCUS_MULT, SEASON_METRICS, BOSSES, seasonOf, seasonProgress, seasonRange, weekStart, daysInMonth, dayActions, readDone, TROPHY, TROPHY_COLORS, challengeFor, challengeProgress, questCount, weekCompare,
  comboActive, dayMultiplier, statXp, levelFromXp, COMBO_BONUS, MILESTONES, milestoneXp
} from './logic.js?v=2026121433';
import { carSvg, carInfo } from './cars.js?v=2026121433';
import { loadFonts, drawStory, storyBlob } from './story.js?v=2026121433';
import { loadConfig, saveConfig, canWrite, readData, writeData, testConnection, makePairCode, readPairCode } from './github.js?v=2026121433';

const S = {
  data: null, sha: null, cfg: loadConfig(),
  status: '', statusKind: '', testMsg: '',
  viewDay: null, quickCat: null, quickAmt: null, timer: null,
  sportSel: null, sportPeriod: 'month',
  goalSel: null, modal: null, delAsk: false, logEdit: null, logDel: null, logAll: false,
  monthSel: null, pairSvg: '',
  pop: null, whatIf: {}, coverGlow: {}
};
const app = document.getElementById('app');
let pairTimer = null;

// ---------- yardımcılar ----------
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (name, size = 20, extra = '') =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}><path d="${ICONS[name] || ICONS.star}"></path></svg>`;
// Sonsuz animasyonlar her render'da baştan başlamasın: ortak saate göre negatif gecikme.
const animPhase = (ms) => `-${Date.now() % ms}ms`;
const safeUrl = (u) => (/^https:\/\//i.test(u || '') ? u : '');
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const today = () => todayKey(S.data.settings);
const curDay = () => S.viewDay || today();
const editable = () => canWrite(S.cfg);
const nf = (v, d = 1) => Number(v || 0).toLocaleString('tr-TR', { maximumFractionDigits: d });
const SYM = { TRY: '₺', USD: '$' };
const money = (cur, v) => (SYM[cur] || '') + nf(v, 0);
const MON = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const MONTH_FULL = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const monLabel = (mk, full = false) => { const [y, m] = mk.split('-').map(Number); return full ? `${MONTH_FULL[m - 1]} ${y}` : `${MON[m - 1]} ${String(y).slice(2)}`; };
const fmtDay = (key, o = { weekday: 'long', day: 'numeric', month: 'long' }) => parseKey(key).toLocaleDateString('tr-TR', o);
const shortDay = (key) => (key === today() ? 'Bugün' : key === addDays(today(), -1) ? 'Dün' : fmtDay(key, { day: 'numeric', month: 'short' }));
const HEAT = ['var(--h0)', 'var(--h1)', 'var(--h2)', 'var(--h3)', 'var(--h4)'];
const GOAL_COLORS = ['#B8FF3C', '#7FD7FF', '#FFD43B', '#FF9F43', '#B79CFF', '#FF6FB5'];
const TINTS = ['#7FD7FF', '#B79CFF', '#FFD43B', '#FF9F43', '#8BD12E', '#FF6FB5'];
const tintOf = (id) => TINTS[[...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
const cat = (id) => S.data.sportCats.find((c) => c.id === id) || { id, label: id, unit: '', step: 1, icon: 'gym' };

// ---------- piksel kupa + kutlama ----------
function trophySvg(size = 64, dim = false) {
  let rects = '';
  TROPHY.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch !== '.') rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" ${dim && ch !== 'K' ? 'style="fill:var(--dim)"' : `fill="${TROPHY_COLORS[ch]}"`}/>`;
  }));
  return `<svg class="trophy" width="${size}" height="${size}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}
const MOBILE_MQ = window.matchMedia('(max-width: 760px)');
const isMobile = () => MOBILE_MQ.matches;
const THEME_KEY = 'dq2.theme';
const isLight = () => document.documentElement.dataset.theme === 'light';
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#F3F4F9' : '#0B0C16');
}
const SOUND_KEY = 'dq2.sound';
const soundOn = () => { try { return localStorage.getItem(SOUND_KEY) !== 'off'; } catch { return true; } };
const winSound = new Audio('assets/gorev-tamam.mp3');
winSound.preload = 'auto';
winSound.volume = 0.8;
const todayComplete = () => S.data && (isRest(S.data.days[today()]) || dayActions(S.data, S.data.days[today()]) >= minActions(S.data, today()));
const STAR = ['....K....', '...KGK...', 'KKKKGKKKK', 'KGGGLGGGK', '.KGGLGGK.', '..KGGGK..', '.KGGKGGK.', 'KGGK.KGGK', 'KKK...KKK'];
function pixelSvg(grid, colors, size) {
  const w = grid[0].length, h = grid.length;
  let rects = '';
  grid.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${colors[ch]}"/>`; }));
  return `<svg class="trophy" width="${size}" height="${size}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}
const STAR_TONES = { gold: { K: '#2B1E06', G: '#FFD43B', L: '#FFF3A8' }, blue: { K: '#0D2233', G: '#7FD7FF', L: '#E3F6FF' }, violet: { K: '#1E1238', G: '#B79CFF', L: '#EDE3FF' } };
const starSvg = (size, tone = 'gold') => pixelSvg(STAR, STAR_TONES[tone] || STAR_TONES.gold, size);

// Piksel madalya: kademe rengi (bronz → efsane), kurdele aile rengi, ortada ailenin ikonu.
const MEDAL = ['..KRRK....KrrK..', '..KRRK....KrrK..', '...KRRK..KrrK...', '....KRRKKrrK....', '.....KKKKKK.....', '...KKLLLLMMKK...',
  '..KLLLMMMMMMDK..', '.KLLMMMMMMMMMDK.', '.KLMMMMMMMMMMDK.', '.KLMMMMMMMMMMDK.', '.KLMMMMMMMMMMDK.', '.KMMMMMMMMMMDDK.',
  '.KMMMMMMMMMMDDK.', '..KMMMMMMMMDDK..', '...KKDDDDDDKK...', '.....KKKKKK.....'];
const MEDAL_PAL = [['#C8793A', '#F2B27A', '#8A4B1E'], ['#B9C3D6', '#F4F7FF', '#77819A'], ['#FFD43B', '#FFF3A8', '#C98B1E'],
  ['#8BD12E', '#D8FF8A', '#4E8A12'], ['#7FD7FF', '#E3F6FF', '#2F8FC0'], ['#B79CFF', '#EDE3FF', '#6E4FD0']];
const shade = (hex, f) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
// Rozet görseli artık garajdaki araba (aileye karşılık gelen seri, kademeye karşılık gelen model).
function medalSvg(fam, tier, size = 48, cls = '') {
  const car = carSvg(fam.id, tier, Math.round(size * 1.6), `medal ${cls}`);
  return car || medalPixel(fam, tier, size, cls);
}
function medalPixel(fam, tier, size = 48, cls = '') {
  const p = MEDAL_PAL[Math.min(tier, MEDAL_PAL.length - 1)];
  const col = { K: '#14101F', M: p[0], L: p[1], D: p[2], R: fam.color, r: shade(fam.color, 0.7) };
  let rects = '';
  MEDAL.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${col[ch]}"/>`; }));
  return `<svg class="medal ${cls}" width="${size}" height="${size}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${rects}<svg x="4.5" y="6.5" width="7" height="7" viewBox="0 0 24 24" fill="none" stroke="#14101F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" shape-rendering="geometricPrecision"><path d="${ICONS[fam.icon] || ICONS.star}"/></svg></svg>`;
}

// 8-bit ses efektleri (Web Audio, dosya gerekmez)
let audioCtx = null;
function chip(notes, dur = 0.09) {
  if (!soundOn()) return;
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime + 0.02;
    notes.forEach((f, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'square';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + i * dur);
      g.gain.exponentialRampToValueAtTime(0.09, t0 + i * dur + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (i + 1) * dur);
      o.connect(g).connect(audioCtx.destination);
      o.start(t0 + i * dur);
      o.stop(t0 + (i + 1) * dur + 0.02);
    });
  } catch { /* ses yok */ }
}
function fanfare() {
  if (!soundOn()) return;
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime + 0.03;
    // [frekans, başlangıç (vuruş), süre (vuruş)] — 1 vuruş = 0,11 sn
    const lead = [[392, 0, 1], [523, 1, 1], [659, 2, 1], [784, 3, 2], [659, 5, 1], [784, 6, 5], [1047, 11, 7]];
    const bass = [[131, 0, 3], [196, 3, 3], [262, 6, 5], [131, 11, 7]];
    const play = (notes, type, vol) => notes.forEach(([f, st, d]) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      const a = t0 + st * 0.11, b = a + d * 0.11;
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, a);
      g.gain.exponentialRampToValueAtTime(vol, a + 0.012);
      g.gain.setValueAtTime(vol, b - 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, b);
      o.connect(g).connect(audioCtx.destination);
      o.start(a);
      o.stop(b + 0.02);
    });
    play(lead, 'square', 0.08);
    play(bass, 'triangle', 0.14);
  } catch { /* ses yok */ }
}
// Kitap bitti: yükselen arpej + parıltılı tepe + akor (≈2,3 sn).
function bookTune() {
  if (!soundOn()) return;
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime + 0.03, beat = 0.1;
    const lead = [[523, 0, 1], [659, 1, 1], [784, 2, 1], [1047, 3, 1], [1319, 4, 1], [1568, 5, 2], [1319, 7, 1], [1568, 8, 1], [2093, 9, 4], [1568, 14, 1], [2093, 15, 8]];
    const harm = [[659, 9, 4], [784, 15, 8]];
    const bass = [[131, 0, 3], [165, 3, 3], [196, 6, 3], [262, 9, 5], [131, 15, 8]];
    const play = (notes, type, vol) => notes.forEach(([f, st, d]) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      const a = t0 + st * beat, b = a + d * beat;
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, a);
      g.gain.exponentialRampToValueAtTime(vol, a + 0.012);
      g.gain.setValueAtTime(vol, Math.max(a + 0.013, b - 0.06));
      g.gain.exponentialRampToValueAtTime(0.0001, b);
      o.connect(g).connect(audioCtx.destination);
      o.start(a);
      o.stop(b + 0.02);
    });
    play(lead, 'square', 0.07);
    play(harm, 'square', 0.04);
    play(bass, 'triangle', 0.14);
  } catch { /* ses yok */ }
}
const SFX = {
  win: () => { if (soundOn()) { try { winSound.currentTime = 0; winSound.play().catch(() => {}); } catch { /* yok */ } } },
  record: () => chip([988, 1319, 1976], 0.08),
  challenge: () => chip([523, 659, 784, 1047], 0.08),
  levelup: fanfare,
  combo: () => chip([659, 880, 1175], 0.07),
  pip: () => chip([1568], 0.04),
  book: bookTune
};

// Sağdan gelen bildirimler — sırayla gösterilir.
const toastQ = [];
let toastBusy = false, toastTimer = null;
function toast(t) { toastQ.push(t); if (!toastBusy) nextToast(); }
function nextToast() {
  const t = toastQ.shift();
  if (!t) { toastBusy = false; return; }
  toastBusy = true;
  let el = document.getElementById('win-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'win-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
    el.addEventListener('click', hideToast);
  }
  el.className = `win-toast ${t.kind || ''}`;
  el.innerHTML = `<div class="win-trophy">${t.art}<span class="spark s1"></span><span class="spark s2"></span><span class="spark s3"></span></div>
    <div class="col gap6"><span class="pix win-title">${t.title}</span><span class="win-sub">${t.sub}</span></div>`;
  void el.offsetWidth;
  el.classList.add('show');
  if (t.sound) t.sound();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, t.ms || 5000);
}
function hideToast() {
  clearTimeout(toastTimer);
  const el = document.getElementById('win-toast');
  if (el) el.classList.remove('show');
  setTimeout(nextToast, 500);
}
function celebrate(withSound = true) {
  const st = computeStats(S.data, today());
  toast({ kind: 'win', art: trophySvg(72), title: 'GÜNLÜK GÖREV<br>TAMAM!', sub: `Seri <strong>${st.streak} gün</strong> · bugün +${dayXp(S.data, S.data.days[today()], today())} XP`, sound: withSound ? SFX.win : null, ms: 5500 });
}
function levelUp(lv, from = lv - 1) {
  SFX.levelup();
  const el = document.createElement('div');
  el.className = 'lvup';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', `Level ${lv}`);
  el.innerHTML = `<div class="lvup-box">
    <span class="pix lvup-t">LEVEL UP!</span>
    <div class="lvup-art">${trophySvg(120)}<span class="spark s1"></span><span class="spark s2"></span><span class="spark s3"></span></div>
    <span class="pix lvup-n"><span class="muted">LV ${from}</span> <span class="lvup-arrow">▶</span> LV ${lv}</span>
    <span class="muted">Sıradaki level için ${lv * S.data.settings.levelStep} XP topla.</span>
    <button class="btn accent-bg" type="button">Devam</button></div>`;
  document.body.appendChild(el);
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 300); };
  el.addEventListener('click', close);
  setTimeout(close, 7000);
}
// Piksel konfeti: alt köşelerden iki top + ortadan patlama. Hareket azaltma açıksa atlanır.
function confetti() {
  if (reduceMotion()) return;
  const cv = document.createElement('canvas');
  cv.className = 'confetti';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  ctx.scale(dpr, dpr);
  const COLORS = ['#B8FF3C', '#FFD43B', '#7FD7FF', '#FF6FB5', '#FF9F43', '#B79CFF', '#FFFFFF'];
  const ps = [];
  const burst = (x, y, n, ang, spread, sp) => {
    for (let i = 0; i < n; i++) {
      const a = ang + (Math.random() - 0.5) * spread, v = sp * (0.55 + Math.random() * 0.6);
      ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 5 + Math.floor(Math.random() * 3) * 2, c: COLORS[i % COLORS.length], r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, w: Math.random() * 6 });
    }
  };
  const k = Math.min(1.2, Math.max(0.7, W / 1100));
  burst(0, H, 90, -Math.PI / 3.2, 0.7, 19 * k);
  burst(W, H, 90, -Math.PI + Math.PI / 3.2, 0.7, 19 * k);
  setTimeout(() => burst(W / 2, H * 0.42, 110, -Math.PI / 2, Math.PI * 2, 11 * k), 250);
  const t0 = performance.now();
  const step = (t) => {
    const age = t - t0;
    ctx.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx + Math.sin((age / 180) + p.w); p.y += p.vy; p.r += p.vr;
      const sx = Math.abs(Math.cos(p.r));
      ctx.globalAlpha = age > 2600 ? Math.max(0, 1 - (age - 2600) / 800) : 1;
      ctx.fillStyle = p.c;
      ctx.fillRect(Math.round(p.x - (p.s * sx) / 2), Math.round(p.y - p.s / 2), Math.max(2, Math.round(p.s * sx)), p.s);
    }
    if (age < 3400) requestAnimationFrame(step); else cv.remove();
  };
  requestAnimationFrame(step);
}
// Kitap bitti penceresi: kapak, süre, XP, yıllık hedef, puan verme. Kapanınca `then` (ör. level atlama) çalışır.
// ---------- prestige ----------
const fmtMult = (m) => `×${nf(m, 2)}`;
function prestigeStars(n, size = 14) {
  if (!n) return '';
  const k = Math.min(n, 5);
  return `<span class="pres-stars" title="Prestige ${n}">${Array.from({ length: k }, () => starSvg(size, 'violet')).join('')}${n > 5 ? `<span class="pix xs">${n}</span>` : ''}</span>`;
}
function prestigeAsk() {
  const st = computeStats(S.data, today());
  const pi = prestigeInfo(S.data, st, today());
  if (!pi.eligible || !editable()) return;
  const el = document.createElement('div');
  el.className = 'lvup pres-ask';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Prestige onayı');
  el.innerHTML = `<div class="lvup-box pres-box">
    <span class="pix pres-t">YENİDEN DOĞUŞ?</span>
    <div class="pres-art">${starSvg(96, 'violet')}<span class="spark s1"></span><span class="spark s2"></span><span class="spark s3"></span></div>
    <div class="col gap8 pres-list">
      <div class="row gap8 start"><span class="red">${icon('undo', 16)}</span><span>Level <strong>LV ${st.level} → LV 1</strong> olur, XP çubuğu sıfırlanır.</span></div>
      <div class="row gap8 start"><span class="accent">${icon('check', 16)}</span><span>Kalıcı XP çarpanın <strong>${fmtMult(pi.mult)} → ${fmtMult(pi.nextMult)}</strong> (yarından itibaren her kazanç).</span></div>
      <div class="row gap8 start"><span class="violet">${icon('star', 16)}</span><span><strong>${pi.count + 1}. Prestige Yıldızı</strong> kalıcı olarak adının yanına eklenir.</span></div>
      <div class="row gap8 start"><span class="muted">${icon('shield', 16)}</span><span class="muted">Seri, rozetler, kitaplar, spor ve yatırım verileri olduğu gibi kalır.</span></div>
    </div>
    <div class="row gap12 center"><button class="btn pres-no" type="button">Vazgeç</button><button class="btn violet-bg" type="button" data-action="prestigedo">Prestige yap</button></div>
  </div>`;
  document.body.appendChild(el);
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 300); };
  el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('.pres-no') || e.target.closest('[data-action="prestigedo"]')) close(); });
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  el.querySelector('.pres-no').focus();
}
function prestigeCelebrate(n, mult, from) {
  const el = document.createElement('div');
  el.className = 'lvup pres-done';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', `Prestige ${n}`);
  el.innerHTML = `<div class="lvup-box pres-box">
    <span class="pix pres-t blink">PRESTIGE ${n}!</span>
    <div class="pres-art spin">${starSvg(120, 'violet')}<span class="spark s1"></span><span class="spark s2"></span><span class="spark s3"></span></div>
    <span class="pix lvup-n"><span class="muted">LV ${from}</span> <span class="lvup-arrow">▶</span> LV 1</span>
    <span>Kalıcı XP çarpanı: <strong class="violet">${fmtMult(mult)}</strong></span>
    ${prestigeStars(n, 20)}
    <button class="btn violet-bg" type="button">Yeni oyun başlasın</button></div>`;
  document.body.appendChild(el);
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 300); };
  el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('button')) close(); });
  el.querySelector('button').focus();
  SFX.levelup();
  setTimeout(() => SFX.book(), 1900);
  confetti();
  setTimeout(() => confetti(), 1000);
}
function prestigeCard(st, compact = false) {
  const pi = prestigeInfo(S.data, st, today());
  const pct = Math.min(100, Math.round((st.level / pi.need) * 100));
  const yearNote = today().slice(5) >= '12-24' ? '' : ' Ayrıca her yıl 24 Aralık\'tan itibaren LV 10+ iken bir kez yapılabilir.';
  if (compact) {
    if (!pi.eligible || !editable()) return '';
    return `<div class="pres-banner" role="status"><span class="pres-banner-art">${starSvg(40, 'violet')}</span><span class="grow"><span class="pix violet pres-bt">PRESTIGE HAZIR!</span><br><span class="small">${pi.reason === 'year' ? 'Yıl sonu geldi.' : `LV ${pi.need} hedefine ulaştın.`} Leveli sıfırla, kalıcı <strong>${fmtMult(pi.nextMult)}</strong> XP çarpanı ve yıldız kazan.</span></span><button class="btn violet-bg sm" data-action="prestigeask">Prestige</button></div>`;
  }
  return `<section class="card col gap14 pres-card ${pi.eligible ? 'ready' : ''}">
    <div class="row between center wrap gap8"><div class="row gap10 center"><h2 class="h3">Prestige</h2>${prestigeStars(pi.count, 16)}</div><span class="pix xs violet">${fmtMult(pi.mult)} XP</span></div>
    <span class="muted small">LV ${pi.need} olunca leveli sıfırlayıp kalıcı Prestige Yıldızı ve her seferinde <strong>+%${nf(pi.step * 100)}</strong> kalıcı XP bonusu kazanırsın.${yearNote}</span>
    <div class="col gap6"><div class="row between small"><span>LV ${st.level} / ${pi.need}</span><span class="muted">${pi.eligible ? 'Hazır!' : `${pi.need - st.level} level kaldı`}</span></div><div class="bar violet"><div style="width:${pct}%"></div></div></div>
    ${pi.eligible && editable() ? `<button class="btn violet-bg" data-action="prestigeask">Prestige yap · ${fmtMult(pi.nextMult)}</button>` : ''}
    ${pi.list.length ? `<div class="col gap4">${pi.list.map((p, i) => `<div class="list-row"><span class="violet">${starSvg(16, 'violet')}</span><span class="grow">${i + 1}. prestige · LV ${p.level}</span><span class="muted xs">${esc(fmtDay(p.date, { day: 'numeric', month: 'short', year: 'numeric' }))}</span></div>`).join('')}</div>` : ''}
  </section>`;
}
function bookDone(b, then = null) {
  const s = S.data.settings;
  const year = today().slice(0, 4);
  const nYear = S.data.books.filter((x) => x.status === 'done' && (x.finished || '').startsWith(year)).length;
  const days = b.started ? Math.round((parseKey(b.finished || today()) - parseKey(b.started)) / 864e5) + 1 : null;
  const stars = (r) => [1, 2, 3, 4, 5].map((v) => `<button type="button" class="bk-star ${v <= r ? 'on' : ''}" data-action="rate" data-id="${esc(b.id)}" data-v="${v}" aria-label="${v} yıldız">★</button>`).join('');
  const el = document.createElement('div');
  el.className = 'lvup bkdone';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', `Kitap bitti: ${b.title}`);
  el.innerHTML = `<div class="lvup-box bk-box">
    <span class="pix bk-t">KİTAP BİTTİ!</span>
    <div class="bk-cover-wrap">${coverBox(b, 'bk-cover')}</div>
    <div class="col center gap4"><strong class="bk-title">${esc(b.title)}</strong>${b.author ? `<span class="muted small">${esc(b.author)}</span>` : ''}</div>
    <div class="row gap10 wrap center bk-stats">
      <span class="bk-chip accent">+${s.bookXp} XP</span>
      ${days ? `<span class="bk-chip">${days} günde bitti</span>` : ''}
      <span class="bk-chip blue">${s.yearlyBookGoal ? `${year} hedefi: ${nYear} / ${s.yearlyBookGoal}` : `${year}: ${nYear} kitap`}</span>
    </div>
    ${editable() ? `<div class="col center gap6"><span class="muted xs">Puanın?</span><div class="row gap4 bk-stars">${stars(b.rating || 0)}</div></div>` : ''}
    <button class="btn accent-bg bk-ok" type="button">Harika!</button></div>`;
  document.body.appendChild(el);
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    el.classList.add('out');
    setTimeout(() => { el.remove(); if (then) then(); }, 300);
  };
  el.addEventListener('click', (e) => {
    const st = e.target.closest('.bk-star');
    if (st) { el.querySelectorAll('.bk-star').forEach((x) => x.classList.toggle('on', Number(x.dataset.v) <= Number(st.dataset.v))); return; }
    if (e.target === el || e.target.closest('.bk-ok')) close();
  });
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  el.querySelector('.bk-ok').focus();
  SFX.book();
  confetti();
  setTimeout(() => confetti(), 900);
}
function recordToast(c, total) {
  toast({ kind: 'record', art: starSvg(64), title: 'YENİ REKOR!', sub: `${esc(c.label)}: <strong>${nf(total)} ${esc(c.unit)}</strong> · en iyi günün`, sound: SFX.record });
}
function checkRecord(catId, key, added) {
  const prev = sportPR(S.data, catId, key).best;
  const total = (S.data.days[key]?.sport || []).filter((e) => e.cat === catId).reduce((a, e) => a + (Number(e.amount) || 0), 0);
  if (prev > 0 && total > prev && total - added <= prev) recordToast(cat(catId), total);
}
function snapshot() {
  const st = computeStats(S.data, today());
  const d = S.data.days[today()];
  return { complete: todayComplete(), prestige: st.prestige, level: st.level, xp: st.xp, pct: st.need ? (st.into / st.need) * 100 : 0, chDone: challengeProgress(S.data, d, challengeFor(S.data, today())).done, combo: comboActive(S.data, d, today()) };
}
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// Tıklanan yerden yukarı süzülen "+25 XP" ve küçük piksel parçacıkları.
function floatXp(n, o) {
  if (!n || !o) return;
  const el = document.createElement('span');
  el.className = `float-xp pix ${n < 0 ? 'neg' : ''}`;
  el.textContent = `${n > 0 ? '+' : '−'}${Math.abs(n)} XP`;
  el.style.left = `${o.x}px`;
  el.style.top = `${o.y}px`;
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
  if (n < 0 || reduceMotion()) return;
  const colors = ['var(--accent)', 'var(--gold)', 'var(--blue)'];
  for (let i = 0; i < 8; i++) {
    const px = document.createElement('span');
    px.className = 'float-px';
    px.style.left = `${o.x}px`;
    px.style.top = `${o.y}px`;
    px.style.background = colors[i % 3];
    px.style.setProperty('--dx', `${Math.round(Math.cos((i / 8) * 6.28) * (24 + Math.random() * 22))}px`);
    px.style.setProperty('--dy', `${Math.round(Math.sin((i / 8) * 6.28) * (18 + Math.random() * 16) - 26)}px`);
    px.setAttribute('aria-hidden', 'true');
    document.body.appendChild(px);
    setTimeout(() => px.remove(), 800);
  }
}
// Üst bardaki XP çubuğu: eski yerden yeni yere kayar ve parlar; level atlanırsa önce %100'e dolar.
function animateXpBar(b, a) {
  const bar = document.querySelector('.topbar .xp .bar');
  const fill = bar?.firstElementChild;
  if (!fill) return;
  const target = a.level > b.level ? 100 : a.pct;
  if (!reduceMotion()) {
    fill.style.transition = 'none';
    fill.style.width = `${b.pct}%`;
    void fill.offsetWidth;
    fill.style.transition = 'width .7s cubic-bezier(.2,.8,.2,1)';
    fill.style.width = `${target}%`;
  }
  if (a.xp > b.xp) {
    bar.classList.remove('glow');
    void bar.offsetWidth;
    bar.classList.add('glow');
    document.querySelector('.topbar .lv')?.classList.add('bump');
  }
  if (target === 100 && a.level > b.level) setTimeout(() => { fill.style.transition = 'none'; fill.style.width = `${a.pct}%`; }, 900);
}
function originOf(e, el) {
  if (e && (e.clientX || e.clientY)) return { x: e.clientX, y: e.clientY };
  const r = el?.getBoundingClientRect?.();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
}
function afterChange(b, origin = null) {
  const a = snapshot();
  if (a.prestige !== b.prestige) { S.pop = null; return; } // prestige kendi kutlamasını yapar
  S.pop = null;
  if (S.msPop) toast({ kind: 'milestone', art: starSvg(56, 'blue'), title: `KİLOMETRE TAŞI<br>%${S.msPop.m}`, sub: `Kitap ilerlemesi · <strong>+${milestoneXp(S.data.settings)} XP</strong>`, sound: SFX.record, ms: 3500 });
  S.msPop = null;
  if (a.xp !== b.xp) { floatXp(a.xp - b.xp, origin); animateXpBar(b, a); }
  const lv = a.level > b.level;
  const bk = S.bookPop;
  S.bookPop = null;
  if (bk) bookDone(bk, lv ? () => levelUp(a.level, b.level) : null);
  else if (lv) setTimeout(() => levelUp(a.level, b.level), reduceMotion() ? 0 : 650);
  if (!b.combo && a.combo) toast({ kind: 'combo', art: starSvg(64), title: `COMBO<br>${nf(1 + COMBO_BONUS)}×!`, sub: 'Aynı gün spor + okuma: bugünün XP\'si <strong>1,5 katı</strong>', sound: lv ? null : SFX.combo });
  if (!b.chDone && a.chDone) toast({ kind: 'challenge', art: starSvg(64, 'blue'), title: 'MEYDAN OKUMA<br>TAMAM!', sub: 'Bugünün XP\'si <strong>2 katına</strong> çıktı', sound: lv ? null : SFX.challenge });
  if (!b.complete && a.complete && !isRest(S.data.days[today()])) celebrate(!bk && !lv && !(a.chDone && !b.chDone));
}
function dangerBanner(st) {
  if (!S.data || !editable()) return '';
  const h = new Date().getHours(), end = S.data.settings.dayEndHour;
  if (!(h >= 21 || h < end) || todayComplete() || st.streak <= 0) return '';
  const left = Math.max(1, minActions(S.data, today()) - dayActions(S.data, S.data.days[today()]));
  return `<div class="danger" role="alert"><span class="pix danger-t">SERİN TEHLİKEDE!</span><span class="grow">${st.streak} günlük serin için ${left} işlem daha gerekiyor. Gün saat ${String(end).padStart(2, '0')}:00'da bitiyor${st.freezes ? ` — yapmazsan 1 freeze hakkın harcanır` : ' — yapmazsan seri sıfırlanır'}.</span><a class="btn orange-bg sm" href="#/bugun">Hemen yap</a></div>`;
}

function dayObj(key) {
  const d = (S.data.days[key] ||= {});
  d.sport ||= []; d.quests ||= []; d.pages ||= 0; d.readPct ||= 0;
  return d;
}
function cleanupDay(key) {
  const d = S.data.days[key];
  if (d && !(d.sport || []).length && !(d.quests || []).length && !d.pages && !d.readPct && !d.counts && !d.rest) delete S.data.days[key];
}

// ---------- kaydetme ----------
let chain = Promise.resolve();
let timer = null;
// Yeni geçilen rozetleri bugünün tarihiyle kaydet (kalıcı) ve bildir. Salt okunur modda yazmaz.
function syncBadges() {
  if (!S.data || !editable()) return [];
  const fresh = newBadges(S.data, computeStats(S.data, today()), today());
  for (const b of fresh) S.data.badges[b.id] = today();
  if (fresh.length > 3) {
    const top = fresh.reduce((a, b) => (b.i > a.i ? b : a));
    toast({ kind: 'badge', art: medalSvg(top.fam, top.i, 64), title: `${fresh.length} ARABA<br>GARAJDA!`, sub: 'Koleksiyonun güncellendi · <strong>Rozetler</strong>', sound: S.bookPop ? null : SFX.record, ms: 5000 });
  } else {
    fresh.forEach((b, n) => toast({ kind: 'badge', art: medalSvg(b.fam, b.i, 64), title: 'GARAJA YENİ<br>ARABA!', sub: `<strong>${esc(carName(b.fam, b.i))}</strong> · ${esc(b.tier)} · ${esc(b.label)}`, sound: n || S.bookPop ? null : SFX.record, ms: 4500 }));
  }
  return fresh;
}
function commit(message, debounce = 0) {
  const fresh = syncBadges();
  if (fresh.length) message += ` + ${fresh.length} rozet`;
  if (syncSeason()) message += ' + boss yenildi';
  render();
  clearTimeout(timer);
  timer = setTimeout(() => {
    chain = chain.then(async () => {
      setStatus('Kaydediliyor…', '');
      try {
        S.sha = await writeData(S.cfg, S.data, S.sha, message);
        setStatus('Kaydedildi', 'ok');
      } catch (e) {
        setStatus(e.message, 'err');
      }
    });
  }, debounce);
}
function setStatus(text, kind) {
  S.status = text; S.statusKind = kind;
  const el = document.getElementById('status');
  if (el) { el.textContent = text; el.dataset.kind = kind; el.title = text; }
}

// ---------- iskelet ----------
const ROUTES = [
  ['bugun', 'Bugün', 'check', 1], ['spor', 'Spor', 'gym', 1], ['okuma', 'Okuma', 'book', 1],
  ['yatirim', 'Yatırım', 'trend', 1], ['sezon', 'Sezon', 'fire', 0], ['rozetler', 'Rozetler', 'medal', 0], ['ozet', 'Özet', 'chart', 1], ['yil', 'Yıl özeti', 'star', 0], ['yonetim', 'Yönetim', 'gear', 0]
];
function route() {
  let r = (location.hash.replace(/^#\/?/, '') || 'bugun').split('/')[0];
  if (r === 'oduller') r = 'rozetler';
  return ROUTES.some(([id]) => id === r) ? r : 'bugun';
}

function header(st, cur) {
  const pct = Math.min(100, Math.round((st.into / st.need) * 100));
  return `
  <header class="topbar card">
    <div class="tb-left row gap24 wrap center">
      <a class="logo" href="#/bugun" title="Bugün">DAILY QUEST</a>
      <nav class="nav" aria-label="Sayfalar">
        ${ROUTES.filter(([id]) => id !== 'yonetim' && id !== 'yil').map(([id, label, ic, mob]) => `<a href="#/${id}" class="${id === cur ? 'on' : ''}" data-m="${mob}" ${id === cur ? 'aria-current="page"' : ''}>${icon(ic, 20, 'class="nav-ic"')}<span>${label}</span></a>`).join('')}
      </nav>
    </div>
    <div class="tb-right row gap12 wrap center">
      <span id="status" class="status" data-kind="${S.statusKind}" role="status" title="${esc(S.status)}">${esc(S.status)}</span>
      ${prestigeStars(st.prestige, 12)}<span class="lv pix ${prestigeInfo(S.data, st, today()).eligible ? 'pres-ready' : ''}" title="${st.prestige ? `Prestige ${st.prestige} · kalıcı ${fmtMult(st.xpMult)} XP` : ''}">LV ${st.level}</span>
      <div class="xp ${pct >= 85 ? 'near' : ''}" title="%${pct} · Sonraki seviyeye ${st.need - st.into} XP"><div class="xp-top"><span>XP</span><span>${st.into} / ${st.need} <span class="xp-pct">· %${pct}</span></span></div><div class="bar"><div style="width:${pct}%"></div></div></div>
      ${streakPill(st)}
      <span class="tb-icons row gap8">
        <button class="theme-btn" data-action="theme" aria-label="${isLight() ? 'Koyu temaya geç' : 'Açık temaya geç'}" title="${isLight() ? 'Koyu tema' : 'Açık tema'}">${icon(isLight() ? 'moon' : 'sun', 18)}</button>
        <a class="icon-link mob-only ${cur === 'rozetler' ? 'on' : ''}" href="#/rozetler" aria-label="Rozetler">${icon('medal', 20)}</a>
        <a class="icon-link gear-link ${cur === 'yonetim' ? 'on' : ''}" href="#/yonetim" aria-label="Yönetim" title="Yönetim" ${cur === 'yonetim' ? 'aria-current="page"' : ''}>${icon('gear', 20)}</a>
      </span>
    </div>
  </header>`;
}

function readonlyBanner() {
  if (editable()) return '';
  return `<div class="banner">Salt okunur: kayıt yapmak için <a href="#/yonetim">Yönetim</a> sayfasından bağlan ya da Mac'teki siteden QR ile eşle.</div>`;
}
const pageTitle = (t, sub, right = '') => `<div class="row between wrap gap16 end"><div class="col gap6"><h1 class="h1">${t}</h1>${sub ? `<span class="muted">${sub}</span>` : ''}</div>${right}</div>`;
function coverBox(b, cls) {
  const u = safeUrl(b.cover);
  return u ? `<img class="${cls}" src="${esc(u)}" alt="" loading="lazy">` : `<div class="${cls}" style="background:${tintOf(b.id)}"><span>${esc((b.title || '').slice(0, 18))}</span></div>`;
}

// ---------- Bugün ----------
// ---------- combo, geri sayım, heatmap ipucu ----------
function comboBadge(day, key) {
  if (key < '2026-12-13') return '';
  const on = comboActive(S.data, day, key);
  const m = dayMultiplier(S.data, day, key);
  return `<span class="combo pix ${on ? 'on' : ''}" title="${on ? `Combo aktif · bugünün çarpanı ${nf(m)}×` : 'Aynı gün spor + okuma görevi = 1,5× XP'}">${nf(1 + COMBO_BONUS)}× COMBO</span>`;
}
function dayDeadline() {
  const end = parseKey(addDays(today(), 1));
  end.setHours(S.data.settings.dayEndHour, 0, 0, 0);
  return end.getTime();
}
function leftText(ms) {
  const m = Math.max(0, Math.floor(ms / 60000));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}s ${String(m % 60).padStart(2, '0')}dk`;
}
// Üst bardaki seri rozeti: gün bitimine (dayEndHour) kalan süre; son 3 saatte ve gün tamam değilse yanıp söner.
function streakPill(st) {
  const left = dayDeadline() - Date.now();
  const done = todayComplete();
  const urgent = !done && left < 3 * 3600e3;
  return `<span class="streak-pill ${urgent ? 'urgent' : ''}" data-deadline="${dayDeadline()}" title="Seri ${st.streak} gün · ${done ? 'bugün tamam' : `gün bitimine ${leftText(left)}`}">${icon('fire', 16)}<span>${st.streak}</span>${done ? '' : `<span class="sp-left">· ${leftText(left)}</span>`}</span>`;
}
function countdown() {
  const left = dayDeadline() - Date.now();
  return `<span class="ch-left xs ${left < 3 * 3600e3 ? 'urgent' : ''}" data-deadline="${dayDeadline()}">Kalan süre: <strong>${leftText(left)}</strong></span>`;
}
// ---------- Zaman Kalkanı ----------
const hm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
function boundaryChip(q) {
  const b = boundaryState(S.data, today());
  const c = esc(q.color || '#7FD7FF');
  const xp = Number(q.xp) || 0;
  if (b.state === 'done') {
    return `<button type="button" class="habit habit-main done bnd" style="--c:${c}" data-action="toggle" data-id="${BOUNDARY_ID}" aria-pressed="true" title="Geri almak için dokun">
      <span class="h-ic">${icon('shield', 16)}</span><span class="h-t">${esc(q.title)}</span>${b.at ? `<span class="h-n">${esc(b.at)}</span>` : ''}<span class="h-check" aria-hidden="true">${icon('check', 12, 'stroke-width="3.5"')}</span></button>`;
  }
  if (b.state === 'open') {
    const left = Math.max(1, Math.ceil((b.end - Date.now()) / 60e3));
    return `<button type="button" class="habit habit-main bnd open" style="--c:${c}" data-action="boundary" aria-label="${esc(q.title)}: işi kapattım, ${left} dakika kaldı">
      <span class="h-ic">${icon('shield', 16)}</span><span class="h-t">İşi kapattım</span><span class="h-n">${left} dk</span><span class="h-xp">+${xp}</span></button>`;
  }
  if (b.state === 'before') {
    return `<div class="habit bnd wait" style="--c:${c}" title="${esc(q.title)}: ${hm(b.start)}–${hm(b.end)} arasında işi kapatınca açılır">
      <span class="habit-main"><span class="h-ic">${icon('shield', 16)}</span><span class="h-t">${esc(q.title)}</span><span class="h-n">${hm(b.start)} · ${leftText(b.start - Date.now())}</span><span class="h-xp">+${xp}</span></span></div>`;
  }
  return `<div class="habit bnd miss" style="--c:${c}" title="Pencere ${hm(b.end)}'de kapandı">
    <span class="habit-main"><span class="h-ic">${icon('shield', 16)}</span><span class="h-t">${esc(q.title)}</span><span class="h-n">kaçtı</span></span></div>`;
}
let bndLast = null;
function tickCountdowns() {
  if (S.data && route() === 'bugun' && !S.viewDay) {
    const st = boundaryState(S.data, today()).state;
    if (bndLast && st !== bndLast && !document.querySelector('.lvup, .modal')) render();
    bndLast = st;
    const w = document.querySelector('.bnd.wait .h-n');
    if (w) { const b = boundaryState(S.data, today()); w.textContent = `${hm(b.start)} · ${leftText(b.start - Date.now())}`; }
    const o = document.querySelector('.bnd.open .h-n');
    if (o) o.textContent = `${Math.max(1, Math.ceil((boundaryState(S.data, today()).end - Date.now()) / 60e3))} dk`;
  }
  for (const el of document.querySelectorAll('.ch-left[data-deadline]')) {
    const left = Number(el.dataset.deadline) - Date.now();
    el.querySelector('strong').textContent = leftText(left);
    el.classList.toggle('urgent', left < 3 * 3600e3);
  }
  const sp = document.querySelector('.streak-pill[data-deadline]');
  const sl = sp?.querySelector('.sp-left');
  if (sl) {
    const left = Number(sp.dataset.deadline) - Date.now();
    sl.textContent = `· ${leftText(left)}`;
    sp.classList.toggle('urgent', left < 3 * 3600e3);
  }
}
let tipEl = null;
function hideTip() { if (tipEl) tipEl.hidden = true; }
function showTip(cell) {
  const key = cell.dataset.key;
  const day = S.data.days[key];
  const xp = dayXp(S.data, day, key);
  const lines = [];
  const sp = {};
  for (const e of day?.sport || []) sp[e.cat] = (sp[e.cat] || 0) + (Number(e.amount) || 0);
  const spTxt = Object.entries(sp).map(([id, v]) => `${esc(cat(id).label)} ${nf(v)} ${esc(cat(id).unit)}`).join(', ');
  if (spTxt) lines.push(`<span class="orange">Spor</span> ${spTxt}`);
  const rd = [day?.pages ? `${day.pages} sayfa` : '', day?.readPct ? `Kindle %${nf(day.readPct)}` : ''].filter(Boolean).join(' · ');
  if (rd) lines.push(`<span class="blue">Okuma</span> ${rd}${readDone(S.data, day) ? ' ✓' : ''}`);
  const qs = (day?.quests || []).map((id) => S.data.quests.find((q) => q.id === id)?.title).filter(Boolean);
  if (qs.length) lines.push(`<span class="pinkt">Görev</span> ${qs.map(esc).join(', ')}`);
  const tags = [];
  if (day && challengeProgress(S.data, day, challengeFor(S.data, key)).done) tags.push('<span class="htag blue">2× MEYDAN</span>');
  if (comboActive(S.data, day, key)) tags.push('<span class="htag accent">1,5× COMBO</span>');
  if (!tipEl) {
    tipEl = document.createElement('div');
    tipEl.className = 'heat-tip';
    tipEl.setAttribute('role', 'tooltip');
    document.body.appendChild(tipEl);
  }
  tipEl.innerHTML = `<div class="row between gap12 center"><strong>${esc(fmtDay(key, { weekday: 'short', day: 'numeric', month: 'long' }))}</strong><span class="pix xs2 ${xp ? 'accent' : 'muted'}">+${xp} XP</span></div>
    ${lines.length ? `<div class="col gap4">${lines.map((l) => `<span class="small">${l}</span>`).join('')}</div>` : '<span class="muted small">Kayıt yok</span>'}
    ${tags.length ? `<div class="row gap6 wrap">${tags.join('')}</div>` : ''}
    <span class="muted xs">Tıkla: o güne git</span>`;
  tipEl.hidden = false;
  const r = cell.getBoundingClientRect();
  const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  const x = Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2));
  const y = r.top - h - 10 < 8 ? r.bottom + 10 : r.top - h - 10;
  tipEl.style.left = `${x}px`;
  tipEl.style.top = `${y}px`;
}

function pageToday(st) {
  const s = S.data.settings;
  const key = curDay();
  const isToday = key === today();
  const day = S.data.days[key] || {};
  const cats = S.data.sportCats;
  if (!cats.some((c) => c.id === S.quickCat)) { S.quickCat = cats[0]?.id; S.quickAmt = null; }
  const qc = cat(S.quickCat);
  if (S.quickAmt == null) S.quickAmt = qc.unit === 'sn' ? 60 : qc.step * (qc.unit === 'km' ? 6 : qc.unit === 'set' ? 3 : 4);
  // Bugün'de yalnız okunmaya başlanmış (%>0) kitaplar; hiç başlanmış yoksa ilk okunacak kitap gösterilir
  const allReading = S.data.books.filter((b) => b.status === 'reading');
  const begunBooks = allReading.filter((b) => bookPct(b) > 0);
  const readingBooks = (begunBooks.length ? begunBooks : allReading.slice(0, 1)).slice(0, 3);
  const pages = day.pages || 0, readPct = day.readPct || 0;
  const readToday = readDone(S.data, day);
  const readGoalPct = Math.min(100, Math.round(Math.max(pages / s.readMinPages, readPct / s.readMinPercent) * 100));
  const sportDone = {};
  for (const e of day.sport || []) sportDone[e.cat] = (sportDone[e.cat] || 0) + (Number(e.amount) || 0);
  const doneCats = new Set(Object.keys(sportDone));
  const lastIdx = (day.sport || []).map((e) => e.cat).lastIndexOf(S.quickCat);
  const ch = challengeFor(S.data, key);
  const chp = challengeProgress(S.data, day, ch);
  const isPR = (cid) => { const prev = sportPR(S.data, cid, key).best; return prev > 0 && (sportDone[cid] || 0) > prev; };
  const quests = S.data.quests.filter((q) => q.active !== false && !(q.kind === 'boundary' && boundaryState(S.data, key).state === 'weekend'));
  const ms = monthStats(S.data, monthKey(today()), today());
  const bl = badgeList(S.data, st, today());
  // Masaüstünde kare hücreler sağ sütunu doldursun diye 20 hafta (kart yüksekliği = Sıradaki rozet kartı)
  const heatWeeks = isMobile() ? 12 : 20;
  const heat = heatmap(S.data, today(), heatWeeks);
  const focus = weekPlan(S.data, key)?.focus;
  // Mobil: 1) başlık + Dinlen · 2) tam genişlik gün seçici · 3) etiketler (combo, odak)
  // "14 Aralık Pzt" — gün adı kısaltılmış
  const dayLabel = (k) => `${fmtDay(k, { day: 'numeric', month: 'long' })} ${['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'][parseKey(k).getDay()]}`;
  const xpBadge = (n) => `<span class="xp-badge ${n ? '' : 'zero'}" title="Bu günün XP'si">+${nf(n, 0)} XP</span>`;
  const mobileHead = () => `
      <div class="col gap10 t-head">
        <div class="row between center gap8"><h1 class="h1">${isToday ? 'Bugün' : 'Geçmiş gün'}</h1>
          ${editable() ? `<button class="rest-btn ${isRest(day) ? 'on' : ''}" data-action="rest" aria-pressed="${isRest(day)}" title="${isRest(day) ? 'Dinlenme gününü kaldır' : 'Dinlenme / iyileşme günü: XP yok, seri bozulmaz'}">${icon('moon', 16)}<span>${isRest(day) ? 'Dinleniyor' : 'Dinlen'}</span></button>` : ''}</div>
        <div class="day-nav">
          <button class="icon-btn" data-action="day" data-delta="-1" aria-label="Önceki gün">‹</button>
          <span class="day-nav-t"><span>${esc(dayLabel(key))}</span>${xpBadge(dayXp(S.data, day, key))}</span>
          <button class="icon-btn" data-action="day" data-delta="1" aria-label="Sonraki gün" ${isToday ? 'disabled' : ''}>›</button>
        </div>
        ${comboBadge(day, key) || focus ? `<div class="row gap6 wrap center">${comboBadge(day, key)}${focus ? `<span class="focus-tag" title="Bu haftanın odağı">${focus} ${nf(FOCUS_MULT, 2)}×</span>` : ''}</div>` : ''}
      </div>`;
  const P = {
    head: isMobile() ? mobileHead() : `
      <div class="t-head-d">
        <h1 class="h1">${isToday ? 'Bugün' : 'Geçmiş gün'}</h1>
        <div class="day-nav d">
          <button class="icon-btn" data-action="day" data-delta="-1" aria-label="Önceki gün">‹</button>
          <span class="day-nav-t"><span>${esc(dayLabel(key))}</span>${xpBadge(dayXp(S.data, day, key))}</span>
          <button class="icon-btn" data-action="day" data-delta="1" aria-label="Sonraki gün" ${isToday ? 'disabled' : ''}>›</button>
        </div>
        <div class="t-tags">
          ${comboBadge(day, key)}
          ${focus ? `<span class="focus-tag" title="Bu haftanın odağı: ${esc(FOCUS[focus])} XP'si ${nf(FOCUS_MULT, 2)}×">${focus} ${nf(FOCUS_MULT, 2)}×</span>` : ''}
          ${editable() ? `<button class="rest-btn ${isRest(day) ? 'on' : ''}" data-action="rest" aria-pressed="${isRest(day)}" title="${isRest(day) ? 'Dinlenme gününü kaldır' : 'Bugünü dinlenme / iyileşme günü yap: XP yok, seri bozulmaz'}">${icon('moon', 16)}<span>${isRest(day) ? 'Dinleniyor' : 'Dinlen'}</span></button>` : ''}
        </div>
      </div>`,
    challenge: `${ch ? `<div class="challenge ${chp.done ? 'done' : ''}">
        <div class="ch-top"><span class="pix xs2 ch-title ${chp.done ? 'blue' : 'gold'}">GÜNÜN MEYDAN OKUMASI</span><span class="ch-badge" title="Tamamlanırsa günün XP'si 2 katına çıkar">2× XP</span></div>
        <div class="ch-body">
          <span class="ch-ic">${starSvg(40, chp.done ? 'blue' : 'gold')}</span>
          <div class="col gap6 grow"><strong>${esc(ch.text)}</strong>
            <div class="bar ${chp.done ? 'blue' : 'gold'} thin"><div style="width:${Math.min(100, Math.round((chp.cur / chp.target) * 100))}%"></div></div></div>
          <div class="col end gap4">${chp.done ? `<span class="ch-check" role="img" aria-label="Tamamlandı">${icon('check', 18, 'stroke-width="3.5"')}</span>` : `<span class="ch-val">${nf(Math.min(chp.cur, chp.target))} / ${nf(chp.target)}</span>`}${isToday && !chp.done ? countdown() : ''}</div>
        </div>
      </div>` : ''}`,
    spor: `
        <div class="row between center"><h2 class="h3 orange">Spor</h2><span class="muted small">${doneCats.size ? `Bugün ${doneCats.size} kategori` : 'Kategori seç, miktarı gir'}</span></div>
        <div class="sport-grid">
          ${cats.map((c) => { const t = sportDone[c.id]; const sel = c.id === S.quickCat; const best = sportPR(S.data, c.id, key).best; return `<button class="sport-tile ${sel ? 'sel' : ''} ${t ? 'done' : ''}" data-action="quickcat" data-id="${esc(c.id)}" aria-pressed="${sel}" aria-label="${esc(c.label)}${t ? `, bugün ${nf(t)} ${esc(c.unit)} yapıldı` : ''}">
            <span class="st-ic">${icon(c.icon, 18)}</span>
            <span class="st-txt"><span class="st-label">${esc(c.label)}</span><span class="st-sub">${t ? `${nf(t)} ${esc(c.unit)}` : best > 0 ? `En iyi ${nf(best)} ${esc(c.unit)}` : `0 ${esc(c.unit)}`}${t && isPR(c.id) ? ` <span class="st-pr" title="Yeni rekor">${icon('cup', 12)}</span>` : ''}</span></span>
            ${t ? `<span class="tile-badge" aria-hidden="true">${icon('check', 12, 'stroke-width="3.5"')}</span>` : ''}
          </button>`; }).join('')}
          <a class="sport-tile add" href="#/spor" aria-label="Kategori ekle"><span class="st-ic">${icon('plus', 18)}</span><span class="st-txt"><span class="st-label">Kategori</span></span></a>
        </div>
        ${sportDock(qc, key, isToday, sportDone, lastIdx >= 0 ? day.sport[lastIdx] : null, lastIdx)}`,
    okuma: `
        <div class="row between center gap8"><h2 class="h3 blue">Okuma</h2><span class="today-badge ${readToday ? 'done' : ''}" title="Görev: ${s.readMinPages} sayfa ya da %${s.readMinPercent}">${readToday ? icon('check', 14, 'stroke-width="3.5"') : ''}Bugün ${[pages ? `<strong>${pages} sayfa</strong>` : '', readPct ? `<strong>%${nf(readPct)}</strong> Kindle` : ''].filter(Boolean).join(' · ') || '0'}</span></div>
        ${readingBooks.map((b) => bookRow(b)).join('') || '<div class="row between center"><span class="muted small">Okunan kitap yok.</span><a class="btn ghost-blue sm" href="#/okuma">Kitap ekle</a></div>'}`,
    quests: quests.length ? `
      <div class="habits" role="group" aria-label="Günlük görevler">
        ${quests.map((q) => {
          if (q.kind === 'boundary' && isToday) return boundaryChip(q);
          const on = (day.quests || []).includes(q.id);
          const chk = on ? `<span class="h-check" aria-hidden="true">${icon('check', 12, 'stroke-width="3.5"')}</span>` : '';
          if ((q.target || 1) > 1) {
            const n = questCount(q, day), tgt = q.target;
            return `<div class="habit ${on ? 'done' : ''}" style="--c:${esc(q.color || '#FF6FB5')}">
              <button type="button" class="habit-main" data-action="qcount" data-id="${esc(q.id)}" data-delta="1" aria-label="${esc(q.title)}: ${n} / ${tgt} ${esc(q.unit || '')}, bir artır">
                <span class="h-ic">${icon(q.icon, 16)}</span><span class="h-t">${esc(q.title)}</span><span class="h-n">${n}/${tgt}<span class="h-u"> ${esc(q.unit || '')}</span></span>${chk}</button>
              <button type="button" class="habit-minus" data-action="qcount" data-id="${esc(q.id)}" data-delta="-1" aria-label="${esc(q.title)} azalt" ${n ? '' : 'disabled'}>−</button>
            </div>`;
          }
          return `<button type="button" class="habit habit-main ${on ? 'done' : ''}" style="--c:${esc(q.color || '#FF6FB5')}" data-action="toggle" data-id="${esc(q.id)}" aria-pressed="${on}">
            <span class="h-ic">${icon(q.icon, 16)}</span><span class="h-t">${esc(q.title)}</span>${on ? chk : `<span class="h-xp">+${Number(q.xp) || 0}</span>`}</button>`;
        }).join('')}
      </div>` : '',
    seri: (() => {
      const done = todayComplete();
      const fzMax = st.freezes >= s.freezeMax;
      const into = st.streak % s.freezeEvery;
      const left = s.freezeEvery - into;
      const isRec = st.streak > 0 && st.streak >= st.longest;
      const shield = (i) => {
        const has = i < st.freezes, next = !fzMax && i === st.freezes, f = next ? into / s.freezeEvery : 0;
        return `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" class="fz ${has ? 'on' : next ? 'next' : ''}">${next ? `<defs><linearGradient id="fzg" x1="0" y1="1" x2="0" y2="0"><stop offset="${f}" stop-color="var(--blue)" stop-opacity=".45"/><stop offset="${f}" stop-color="var(--blue)" stop-opacity="0"/></linearGradient></defs>` : ''}<path d="${ICONS.shield}" stroke-width="2" stroke-linejoin="round" style="${next ? 'fill:url(#fzg)' : ''}"></path></svg>`;
      };
      return `
      <div class="card col gap10 seri-card">
        <div class="row between center"><span class="label">Seri</span><span class="xs muted">${isRest(S.data.days[today()]) ? 'Dinlenme günü' : `Min. ${minActions(S.data, today())} işlem/gün`}</span></div>
        <div class="row between center gap12">
          <div class="row gap10 baseline"><span class="display orange">${st.streak}</span><span class="muted">gün · ${isRec ? `<span class="rec-tag">${icon('cup', 14)}Rekor</span>` : `rekor ${st.longest}`}</span></div>
          <div class="col center gap6 day-trophy ${done ? 'done' : ''}" style="--ad:${animPhase(1600)}" title="${done ? 'Bugünün görevi tamam' : `Bugün ${Math.min(dayActions(S.data, S.data.days[today()]), s.minActionsForDay)}/${s.minActionsForDay} işlem`}">${trophySvg(48, !done)}${done ? `<span class="day-ok">${icon('check', 10, 'stroke-width="4"')}Bugün tamam</span>` : `<span class="pix xs2">${Math.min(dayActions(S.data, S.data.days[today()]), s.minActionsForDay)}/${s.minActionsForDay}</span>`}</div>
        </div>
        <div class="row gap8 center small fz-row" title="Her ${s.freezeEvery} günlük seride 1 freeze; en fazla ${s.freezeMax}">${Array.from({ length: s.freezeMax }, (_, i) => shield(i)).join('')}<span class="muted">${st.freezes} / ${s.freezeMax} freeze · ${fzMax ? 'dolu' : `${left} gün sonra +1`}</span></div>
      </div>`;
    })(),
    reward: badgeCard(bl),
    heat: `
      <div class="card col gap12 heat-card">
        <span class="label">Son ${heatWeeks} hafta</span>
        <div class="heat ${isMobile() ? '' : 'fixed'}">${heat.map((col) => `<div class="heat-col">${col.map((d) => `<button class="cell ${d.today ? 'today' : ''}" style="background:${d.future ? 'transparent' : d.rest ? 'var(--rest)' : HEAT[d.level]}" data-action="goto" data-key="${d.key}" ${d.future ? 'disabled' : ''} aria-label="${esc(fmtDay(d.key, { day: 'numeric', month: 'long' }))}: ${d.level} işlem, ${dayXp(S.data, S.data.days[d.key], d.key)} XP"></button>`).join('')}</div>`).join('')}</div>
      </div>`
  };
  const bottom = `
    ${isMobile() ? weekRow() : ''}

  <div class="row wrap gap20 stretch dash">
    <a class="card grow2 col gap14 link-card" href="#/ozet">
      <div class="row between baseline"><h2 class="h2">${MONTH_FULL[Number(today().slice(5, 7)) - 1]} özeti</h2><span class="muted small">Rapor kartı ›</span></div>
      <div class="grid4">
        ${tile('Spor günü', ms.sportDays, 'orange')}${tile('Okuma günü', ms.readDays, 'blue')}${tile('Biten kitap', ms.books, '')}${tile('Yatırım planı', `${ms.planHit} / ${ms.goals}`, 'accent')}
      </div>
    </a>
    <a class="card grow1 col gap14 link-card" href="#/yatirim">
      <div class="row between baseline"><h2 class="h2">Yatırım hedefleri</h2><span class="muted small">Tümü ›</span></div>
      ${S.data.goals.map((g, i) => `<div class="col gap6"><div class="row between small"><span>${esc(g.name)}</span><span class="muted">${money(g.currency, goalSaved(g))} / ${money(g.currency, g.target)}</span></div><div class="bar"><div style="width:${goalPct(g)}%;background:${g.color || GOAL_COLORS[i % 6]}"></div></div>${monthHint(g)}</div>`).join('') || '<span class="muted small">Henüz hedef yok.</span>'}
    </a>
  </div>`;
  if (isMobile()) {
    return `
  ${readonlyBanner()}
  ${restBanner(key)}
  ${reviewBanner()}
  ${prestigeCard(st, true)}
  ${wrappedBanner()}
  <div class="col gap16">
    ${P.seri}
    ${P.challenge}
    ${bossCard()}
    <section class="card col gap14">${P.head}${P.quests}</section>
    <section class="card col gap12 clip">${P.okuma}</section>
    <section class="card col gap12">${P.spor}</section>
    ${P.reward}
    ${P.heat}
  </div>
  ${bottom}`;
  }
  return `
  ${readonlyBanner()}
  ${restBanner(key)}
  ${reviewBanner()}
  ${prestigeCard(st, true)}
  ${wrappedBanner()}
  <div class="row wrap gap20 stretch dash">
    <div class="grow2 col gap20 t-left">
      <section class="card col gap18 clip">
        ${P.head}
        ${P.quests}
        <div class="t-sec col gap12">${P.okuma}
        </div>
        <div class="t-sec col gap12">${P.spor}
        </div>
      </section>
      ${weekRow()}
    </div>
    <aside class="grow1 col gap20">
      ${P.seri}
      ${P.challenge}
      ${bossCard()}
      <div class="eq2">${P.reward}${P.heat}</div>
    </aside>
  </div>
  ${bottom}`;
}
// "Bu hafta": 4 KPI kartı — solda değer + bağlamsal özet, sağda 7 günlük mikro grafik, trend rozeti sağ üstte.
function weekRow() {
  const t = today(), ws = weekStart(t);
  const { days, cur, prev } = weekCompare(S.data, t);
  const wk = Array.from({ length: 7 }, (_, i) => {
    const k = addDays(ws, i), d = S.data.days[k];
    return { k, future: k > t, sport: !!(d?.sport || []).length, read: readDone(S.data, d), xp: dayXp(S.data, d, k), active: isActive(S.data, k), rest: isRest(d) };
  });
  const sx = statXp(S.data, ws, t);
  const trend = (a, b) => {
    if (!b) return '';
    const p = Math.round(((a - b) / b) * 100);
    if (p === 0) return '<span class="trend flat">= aynı</span>';
    return `<span class="trend ${p > 0 ? 'up' : 'down'}">${p > 0 ? '▲' : '▼'} %${Math.abs(p)}</span>`;
  };
  const DL = ['P', 'S', 'Ç', 'P', 'C', 'C', 'P'];
  const dots = (f, c) => `<div class="wk-dots" aria-hidden="true">${wk.map((d, i) => `<span class="${d.future ? 'fut' : d.rest ? 'rest' : d[f] ? 'on' : ''}" style="--c:var(--${c})"><i></i>${DL[i]}</span>`).join('')}</div>`;
  const xmax = Math.max(1, ...wk.map((d) => d.xp));
  const bars = `<div class="wk-bars" aria-hidden="true">${wk.map((d, i) => `<span class="${d.future ? 'fut' : ''}"><i style="height:${d.future ? 0 : Math.max(d.xp ? 8 : 2, Math.round((d.xp / xmax) * 100))}%"></i>${DL[i]}</span>`).join('')}</div>`;
  const pct = Math.round((cur.active / Math.max(1, days)) * 100);
  const R = 27, C = 2 * Math.PI * R;
  const ring = `<svg class="wk-ring" width="66" height="66" viewBox="0 0 66 66" aria-hidden="true"><circle cx="33" cy="33" r="${R}" fill="none" stroke="var(--well)" stroke-width="5"/><circle cx="33" cy="33" r="${R}" fill="none" stroke="var(--gold)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(C * pct) / 100} ${C}" transform="rotate(-90 33 33)"/><text x="33" y="37.5" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">%${pct}</text></svg>`;
  const readVal = [cur.pages ? `${nf(cur.pages, 0)} sf` : '', cur.readPct ? `%${nf(cur.readPct)}` : ''].filter(Boolean).join(' · ') || '0 sf';
  const cards = [
    ['Spor', `${cur.sportDays}<span class="u">gün</span>`, `${cur.sessions} kayıt · ${nf(sx.STR, 0)} XP`, trend(cur.sessions, prev.sessions), 'orange', 'gym', dots('sport', 'orange'), '#/spor', 'week'],
    ['Okuma', `${cur.readDays}<span class="u">gün</span>`, `${readVal} · ${nf(sx.INT, 0)} XP`, trend(cur.readDays, prev.readDays), 'blue', 'book', dots('read', 'blue'), '#/okuma', ''],
    ['XP', nf(cur.xp, 0), `Günlük ort. ${nf(cur.xp / Math.max(1, days), 0)} XP`, trend(cur.xp, prev.xp), 'accent', 'star', bars, '#/ozet', ''],
    ['Tam gün', `${cur.active} / ${days}`, `%${pct} haftalık oran`, trend(cur.active, prev.active), 'gold', 'fire', ring, '#/ozet', '']
  ];
  return `<section class="card col gap14 wk-compact">
    <div class="row between baseline gap8 wrap"><h2 class="h2">Bu hafta</h2><span class="muted small">${prev.xp || prev.active ? `Geçen haftanın aynı ${days} günüyle` : 'Pzt – Paz'}</span></div>
    <div class="week-sq">${cards.map(([l, v, sub, tr, c, ic, viz, href, per]) => `<button type="button" class="wk2" style="--c:var(--${c})" data-action="wkgo" data-href="${href}" ${per ? `data-period="${per}"` : ''} aria-label="${l}: ${v.replace(/<[^>]+>/g, ' ')}, ayrıntılar">
      <span class="wk2-top"><span class="wk2-l"><span class="wk2-ic">${icon(ic, 14)}</span>${l}</span>${tr}</span>
      <span class="wk2-body"><strong class="tile-v">${v}</strong>${viz}</span>
      <span class="muted xs wk2-sub">${sub}</span>
    </button>`).join('')}</div>
  </section>`;
}
const tile = (label, value, color, sub = '') => `<div class="tile ${sub ? '' : 'nosub'}"><span class="muted xs">${label}</span><strong class="tile-v ${color}">${value}</strong>${sub}</div>`;
function bookPct(b) {
  if (b.format !== 'kindle' && b.total) return Math.min(100, Math.round(((b.page || 0) / b.total) * 100));
  return Math.round(b.progress || 0);
}
const fmtTag = (b) => `<span class="fmt-tag ${b.format === 'kindle' ? 'k' : 'p'}">${b.format === 'kindle' ? 'Kindle' : 'Kitap'}</span>`;
// Bugün kartı: Okuma sayfasındaki neon çubuğun ince sürümü (gradient + parlayan uç + kilometre taşları).
// ---------- Bugün · Spor: kontrol çekmecesi ----------
const SPORT_PRESETS = { km: [2, 5], tekrar: [20, 50], set: [3, 5], dk: [15, 30], sn: [30, 60, 90] };
const fmtAmt = (v) => String(v).replace('.', ',');
const usesTimer = (c, isToday) => c.unit === 'sn' && isToday;
// Kaydedilirse bugünkü toplam önceki en iyi günü geçer mi?
function wouldPR(cid, key, amount, sportDone) {
  const prev = sportPR(S.data, cid, key).best;
  return prev > 0 && (sportDone[cid] || 0) + amount > prev;
}
function prMini() { return `<span class="pr-mini">${icon('cup', 14)}Yeni rekor</span>`; }
function sportDock(c, key, isToday, sportDone, last, lastIdx) {
  const s = S.data.settings;
  const amt = S.quickAmt;
  const presets = (SPORT_PRESETS[c.unit] || []).map((v) => `<button type="button" class="pill ${amt === v ? 'on' : ''}" data-action="quickset" data-v="${v}">${fmtAmt(v)}${c.unit === 'tekrar' ? '' : ` ${esc(c.unit)}`}</button>`).join('');
  const undo = last ? `<button type="button" class="undo-btn" data-action="delsport" data-day="${key}" data-i="${lastIdx}" title="${esc(`${fmtAmt(last.amount)} ${c.unit} kaydını geri al`)}" aria-label="${esc(`${fmtAmt(last.amount)} ${c.unit} ${c.label} kaydını geri al`)}">${icon('undo', 16)}<span>${fmtAmt(last.amount)} ${esc(c.unit)}</span></button>` : '';
  if (usesTimer(c, isToday)) {
    const t = S.timer?.cat === c.id ? S.timer : null;
    const left = t ? Math.max(0, Math.ceil(t.dur - (Date.now() - t.start) / 1000)) : amt;
    return `<div class="sport-dock ${t ? 'running' : ''}" style="--p:${t ? Math.min(100, ((t.dur - left) / t.dur) * 100) : 0}%">
      ${t ? '' : `<div class="pills">${presets}</div>`}
      ${t
        ? `<button type="button" class="btn orange-bg timer-btn" data-action="timerstop"><span class="row gap8 center">${icon('stop', 16)}Bitir ve kaydet</span><span class="timer-left" data-timer-left>${left} sn</span></button><button type="button" class="icon-btn" data-action="timercancel" aria-label="Kronometreyi iptal et" title="İptal">${icon('x', 16)}</button>`
        : `<button type="button" class="btn orange-bg timer-btn" data-action="timerstart">${icon('play', 16)}&nbsp;${amt} sn Başlat · +${s.sportXp} XP${wouldPR(c.id, key, amt, sportDone) ? prMini() : ''}</button>`}
      ${undo}
    </div>`;
  }
  return `<div class="sport-dock">
    <div class="pills">${presets}</div>
    <div class="stepper">
      <button type="button" data-action="quickamt" data-delta="-1" aria-label="${fmtAmt(c.step)} azalt">−${fmtAmt(c.step)}</button>
      <label class="step-in"><input type="text" inputmode="decimal" value="${fmtAmt(amt)}" data-quickin aria-label="${esc(c.label)} miktarı (${esc(c.unit)})"><span>${esc(c.unit)}</span></label>
      <button type="button" data-action="quickamt" data-delta="1" aria-label="${fmtAmt(c.step)} artır">+${fmtAmt(c.step)}</button>
    </div>
    <button class="btn orange-bg save-btn" data-action="addsport" aria-label="${esc(c.label)} kaydet">Kaydet · +${s.sportXp} XP<span data-prslot>${wouldPR(c.id, key, amt, sportDone) ? prMini() : ''}</span></button>
    ${undo}
  </div>`;
}
function todaySportDone(key) {
  const out = {};
  for (const e of S.data.days[key]?.sport || []) out[e.cat] = (out[e.cat] || 0) + (Number(e.amount) || 0);
  return out;
}
function addSport(cid, amount) {
  const key = curDay();
  dayObj(key).sport.push({ cat: cid, amount });
  checkRecord(cid, key, amount);
  commit(`spor ${key}: ${cat(cid).label} ${amount}`, 600);
}
// Plank kronometresi: süre dolunca kaydı kendisi işler.
let timerTick = null;
function timerFinish(amount) {
  const t = S.timer;
  clearInterval(timerTick); timerTick = null;
  S.timer = null;
  if (!t) return;
  const before = snapshot();
  if (amount >= 5) { SFX.challenge(); addSport(t.cat, amount); } else { setStatus('5 sn altı kaydedilmedi', 'warn'); render(); }
  afterChange(before, document.querySelector('.timer-btn'));
}
function timerLoop() {
  clearInterval(timerTick);
  timerTick = setInterval(() => {
    const t = S.timer;
    if (!t) { clearInterval(timerTick); return; }
    const el = (t.dur - (Date.now() - t.start) / 1000);
    const left = Math.max(0, Math.ceil(el));
    const lab = document.querySelector('[data-timer-left]');
    if (lab) lab.textContent = `${left} sn`;
    document.querySelector('.sport-dock.running')?.style.setProperty('--p', `${Math.min(100, ((t.dur - el) / t.dur) * 100)}%`);
    if (el <= 0) timerFinish(t.dur);
  }, 250);
}
function neonLine(b) {
  const p = bookPct(b);
  return `<div class="rd-bar thin" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(b.title)} ilerleme"><div class="rd-fill" style="width:${p}%"></div>${MILESTONES.map((m) => `<span class="rd-ms ${p >= m ? 'on' : ''}" style="left:${m}%"></span>`).join('')}</div><span class="muted xs">${b.format === 'kindle' ? `%${p}` : `Sayfa ${b.page || 0} / ${b.total} · %${p}`}</span>`;
}
function bookLine(b) {
  const p = bookPct(b);
  return `<div class="bar blue thin"><div style="width:${p}%"></div></div><span class="muted xs">${b.format === 'kindle' ? `%${p}` : `Sayfa ${b.page || 0} / ${b.total} · %${p}`}</span>`;
}
function readButtons(b, big = false) {
  const sm = big ? 'sm' : 'sm';
  return b.format === 'kindle'
    ? `<button class="btn ghost-blue ${sm}" data-action="readadd" data-id="${esc(b.id)}" data-delta="1">+%1</button><button class="btn ghost ${sm}" data-action="readadd" data-id="${esc(b.id)}" data-delta="5">+%5</button>`
    : `<button class="btn ghost-blue ${sm}" data-action="readadd" data-id="${esc(b.id)}" data-delta="10">+10 sayfa</button><button class="btn ghost ${sm}" data-action="readadd" data-id="${esc(b.id)}" data-delta="25">+25</button>`;
}
// ---------- Spor ----------
function pageSport() {
  const cats = S.data.sportCats;
  if (!cats.some((c) => c.id === S.sportSel)) S.sportSel = cats[0]?.id;
  const t = today();
  const from = S.sportPeriod === 'week' ? weekStart(t) : S.sportPeriod === 'month' ? `${monthKey(t)}-01` : addDays(weekStart(t), -49);
  const sel = cat(S.sportSel);
  const weeks = sportWeekly(S.data, sel.id, t, 8);
  const max = Math.max(1, ...weeks.map((w) => w.total));
  const pr = sportPR(S.data, sel.id);
  const avg = weeks.reduce((a, w) => a + w.total, 0) / 8;
  const last = weeks[7].total, prev = weeks[6].total;
  const diff = prev ? Math.round(((last - prev) / prev) * 100) : null;
  const history = Object.entries(S.data.days).sort((a, b) => b[0].localeCompare(a[0])).flatMap(([k, d]) => (d.sport || []).map((e, i) => ({ k, i, e }))).slice(0, 12);
  return `
  ${readonlyBanner()}
  ${pageTitle('Spor', 'Kategori seç; toplamlarını, grafiğini ve rekorlarını gör.', `<div class="seg" role="tablist" aria-label="Dönem">${[['week', 'Bu hafta'], ['month', 'Bu ay'], ['all', 'Son 8 hafta']].map(([id, l]) => `<button role="tab" aria-selected="${S.sportPeriod === id}" class="${S.sportPeriod === id ? 'on' : ''}" data-action="sportperiod" data-id="${id}">${l}</button>`).join('')}</div>`)}
  <div class="grid6">
    ${cats.map((c) => { const tt = sportTotals(S.data, c.id, from, t); return `<button class="cat-card ${c.id === sel.id ? 'on' : ''}" data-action="sportsel" data-id="${esc(c.id)}" aria-pressed="${c.id === sel.id}">
      <span class="cat-ic">${icon(c.icon, 22)}</span><span class="small2">${esc(c.label)}</span><span class="tile-v">${nf(tt.total)} ${esc(c.unit)}</span><span class="muted xs">${tt.sessions} seans</span></button>`; }).join('')}
  </div>
  <div class="row wrap gap20 stretch">
    <section class="card grow2 col gap16">
      <div class="row between baseline wrap gap8"><h2 class="h2">${esc(sel.label || '—')} · son 8 hafta</h2><span class="muted small">Haftalık toplam (${esc(sel.unit || '')})</span></div>
      <div class="bars">${weeks.map((w, i) => `<div class="bar-col"><span class="muted xs">${w.total ? nf(w.total) : ''}</span><div class="bar-v" style="height:${Math.max(2, Math.round((w.total / max) * 170))}px;background:${i === 7 ? 'var(--orange)' : 'var(--bar-muted)'}"></div><span class="muted xs">${esc(fmtDay(w.week, { day: 'numeric', month: 'short' }))}</span></div>`).join('')}</div>
      <div class="grid3">
        ${tile('Kişisel rekor (günlük)', pr.best ? `${nf(pr.best)} ${esc(sel.unit)}` : '—', 'gold', pr.when ? `<span class="muted xs">${esc(shortDay(pr.when))}</span>` : '')}
        ${tile('Haftalık ortalama', `${nf(avg)} ${esc(sel.unit || '')}`, '')}
        ${tile('Bu hafta / geçen hafta', diff == null ? '—' : `${diff >= 0 ? '+' : ''}${diff}%`, diff == null ? '' : diff >= 0 ? 'accent' : 'red')}
      </div>
    </section>
    <aside class="grow1 col gap20">
      <form class="card col gap12" data-form="addsport">
        <h2 class="h3">Kayıt ekle</h2>
        <label>Kategori<select name="cat">${cats.map((c) => `<option value="${esc(c.id)}" ${c.id === sel.id ? 'selected' : ''}>${esc(c.label)} (${esc(c.unit)})</option>`).join('')}</select></label>
        <div class="grid2"><label>Miktar<input name="amount" inputmode="decimal" required placeholder="3"></label><label>Tarih<input name="date" type="date" value="${t}" max="${t}" required></label></div>
        <label>Not (isteğe bağlı)<input name="note" maxlength="60" placeholder="Örn. sahil yolu"></label>
        <button class="btn orange-bg" type="submit">Kaydet · +${S.data.settings.sportXp} XP</button>
      </form>
      <div class="card col gap12">
        <h2 class="h3">Kategoriler</h2>
        ${cats.map((c) => `<div class="row between center small"><span class="row gap8 center">${icon(c.icon, 16)}${esc(c.label)} <span class="muted">· ${esc(c.unit)}</span></span><button class="x" data-action="delcat" data-id="${esc(c.id)}" aria-label="${esc(c.label)} kategorisini sil">×</button></div>`).join('')}
        <form class="col gap10" data-form="addcat">
          <div class="grid2"><label>Ad<input name="label" required maxlength="20" placeholder="Bisiklet"></label><label>Birim<select name="unit">${UNITS.map((u) => `<option>${u}</option>`).join('')}</select></label></div>
          <label>İkon<select name="icon">${['walk', 'run', 'bike', 'gym', 'plank', 'squat', 'pushup', 'yoga', 'star'].map((i) => `<option>${i}</option>`).join('')}</select></label>
          <button class="btn ghost" type="submit">+ Kategori ekle</button>
        </form>
      </div>
    </aside>
  </div>
  <section class="card col gap8">
    <h2 class="h2">Son kayıtlar</h2>
    ${history.map(({ k, i, e }) => `<div class="list-row"><span class="muted w90">${esc(shortDay(k))}</span><strong class="grow">${esc(cat(e.cat).label)}</strong><span>${nf(e.amount)} ${esc(cat(e.cat).unit)}</span><span class="muted w120 right">${esc(e.note || '')}</span><button class="x" data-action="delsport" data-day="${k}" data-i="${i}" aria-label="Kaydı sil">×</button></div>`).join('') || '<span class="muted small">Henüz kayıt yok.</span>'}
  </section>`;
}

// ---------- Okuma ----------
function readStreak() {
  let k = readDone(S.data, S.data.days[today()]) ? today() : addDays(today(), -1);
  let n = 0;
  while (readDone(S.data, S.data.days[k])) { n += 1; k = addDays(k, -1); }
  return n;
}
// ---------- Kitap satırı (Bugün ve Okuma sayfası aynı tasarım) ----------
// full: Okuma sayfası — yüzde/sayfa elle girilir, Bitirdim ve sil butonları eklenir.
function bookRow(b, full = false) {
  const s = S.data.settings;
  const p = bookPct(b);
  const kindle = b.format === 'kindle';
  const ready = p >= 100;
  const pop = full && S.msPop?.id === b.id ? S.msPop.m : null;
  const mxp = milestoneXp(s);
  const left = kindle ? 100 - p : b.total - (b.page || 0);
  const rate = readPace(b);
  const meta = b.author ? esc(b.author) : '';
  // Yüzde/sayfa her iki yerde de elle girilir.
  const pct = true
    ? `<label class="rl-pct rl-edit" title="${kindle ? 'Kindle yüzdesi' : 'Bulunduğun sayfa'}">${kindle ? '%' : ''}<input type="number" min="0" max="${kindle ? 100 : b.total}" value="${kindle ? p : b.page || 0}" data-change="setprogress" data-id="${esc(b.id)}" aria-label="${kindle ? 'Kindle yüzdesi' : 'Bulunduğun sayfa'}">${kindle ? '' : '<span>sf</span>'}</label>`
    : `<span class="xs muted rl-pct">%${p}</span>`;
  return `<div class="read-line read-neon" style="--glow:${S.coverGlow[safeUrl(b.cover)] || tintOf(b.id)}">
    <div class="book3d">${coverBox(b, 'cover md')}</div>
    <div class="col gap4 grow min0 rl-body">
      <strong class="rl-title" title="${esc(b.title)}">${esc(b.title)}</strong>
      <span class="muted xs rl-meta">${meta}</span>
      <div class="col gap6 rd-prog rl-prog">
        <div class="row between center gap8"><span class="rd-pct">%${p}${!kindle ? `<span class="muted small"> · sayfa ${b.page || 0}</span>` : ''}</span><span class="row gap10 center"><span class="muted xs">${kindle && p ? `${icon('clock', 12)} ${fmtDur(kMin(p, b))} · ` : ''}${left > 0 ? `~${Math.max(1, Math.ceil(left / rate))} günde biter` : 'Son sayfa!'}</span>${pct}</span></div>
        <div class="rd-bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(b.title)} ilerleme"><div class="rd-fill" style="width:${p}%"></div>${MILESTONES.map((m) => `<span class="rd-ms ${p >= m ? 'on' : ''} ${pop === m ? 'pop' : ''}" style="left:${m}%" title="%${m} · +${mxp} XP${b.ms?.[m] ? ' alındı' : ''}"></span>`).join('')}</div>
      </div>
    </div>
    ${full ? `<div class="row gap6 rl-btns">${readButtons(b)}` : ''}${full ? `<button type="button" class="icon-btn rl-finish ${ready ? 'ready' : ''}" data-action="finishbook" data-id="${esc(b.id)}" aria-label="Bitirdim · +${s.bookXp} XP" title="Bitirdim · +${s.bookXp} XP">${icon('check', 16, 'stroke-width="3"')}</button><button type="button" class="icon-btn del" data-action="delbook" data-id="${esc(b.id)}" aria-label="${esc(b.title)} kitabını sil" title="Sil">${icon('trash', 16)}</button></div>` : ''}
  </div>`;
}
// ---------- Okunuyor kartı ----------
// Bu ay basılı kitaplarda okunan sayfa: yalnız kitap bazında kayıtlardan (day.rb), Kindle hariç
// Kindle okuma süresi tahmini: %1 ≈ kindleSecPerPct saniye (varsayılan 114 sn: %14 ≈ 26–27 dk)
// Kitabın %1'i kaç saniye: sayfa sayısı girilmişse (pages) sayfa × kindleSecPerPage, yoksa kindleSecPerPct
const secPerPct = (b) => (b?.pages > 0 ? (b.pages / 100) * (Number(S.data.settings.kindleSecPerPage) || 53) : Number(S.data.settings.kindleSecPerPct) || 114);
const kMin = (pct, b = null) => (pct * secPerPct(b)) / 60;
// Bu ay Kindle okuma süresi: gün gün kitap bazında kayıtlar (rb) kitabın kendi hızıyla, atanmamış pay tek okunan kitabın hızıyla
function kindleMonthMin() {
  const mk = monthKey(today());
  const byId = Object.fromEntries(S.data.books.map((b) => [b.id, b]));
  let m = 0;
  for (const [k, d] of Object.entries(S.data.days)) {
    if (!k.startsWith(mk) || !d) continue;
    for (const [id, v] of Object.entries(d.rb || {})) if (byId[id]?.format === 'kindle') m += kMin(v, byId[id]);
    m += kMin(unassigned(d, true), byId[soleReader(true)]);
  }
  return m;
}
function fmtDur(min) {
  const m = Math.round(min);
  if (m < 60) return `${m} dk`;
  return `${Math.floor(m / 60)} sa${m % 60 ? ` ${m % 60} dk` : ''}`;
}
// Okuma hızı (günde): Kindle'da günlük okuma süresi ayarından (kindleDailyMin dk → %), basılı kitapta
// bu kitabın son 14 gündeki okuma günleri ortalaması (yoksa 26 sf).
function readPace(b) {
  const s = S.data.settings;
  if (b.format === 'kindle') return Math.max(0.5, ((Number(s.kindleDailyMin) || 27) * 60) / secPerPct(b));
  const own = [];
  for (let i = 0; i < 14; i++) {
    const d = S.data.days[addDays(today(), -i)];
    const mine = (d?.rb?.[b.id] || 0) + (d && soleReader(false) === b.id ? unassigned(d, false) : 0);
    if (mine > 0) own.push(mine);
  }
  return own.length ? Math.max(1, own.reduce((x, y) => x + y, 0) / own.length) : 26;
}
function paperPagesMonth() {
  const mk = monthKey(today());
  const paper = new Set(S.data.books.filter((b) => b.format !== 'kindle').map((b) => b.id));
  let n = 0;
  for (const [k, d] of Object.entries(S.data.days)) if (k.startsWith(mk)) for (const [id, v] of Object.entries(d?.rb || {})) if (paper.has(id)) n += v;
  return n;
}
function readingCard(b, s) {
  const p = bookPct(b);
  const kindle = b.format === 'kindle';
  const left = kindle ? 100 - p : b.total - (b.page || 0);
  const rate = readPace(b);
  const day = S.data.days[today()];
  // Kitabın kendi bugünkü okuması; eski kayıtlarda (rb yok) günün toplamı yalnız başlanmış kitaba yazılır
  const begun = p > 0;
  const todayAmt = !begun ? 0 : +((day?.rb?.[b.id] || 0) + (soleReader(kindle) === b.id ? unassigned(day, kindle) : 0)).toFixed(1);
  const rs = readStreak();
  const badge = !begun ? '' : todayAmt > 0
    ? `<span class="rd-badge on">${icon('fire', 14)}Bugün ${kindle ? `+%${nf(todayAmt)} · ${fmtDur(kMin(todayAmt, b))}` : `+${nf(todayAmt, 0)} sf`}</span>`
    : rs ? `<span class="rd-badge">${icon('fire', 14)}${rs} gün seri</span>` : '';
  const glow = S.coverGlow[safeUrl(b.cover)] || tintOf(b.id);
  const ready = p >= 100;
  const pop = S.msPop?.id === b.id ? S.msPop.m : null;
  const step = kindle ? 1 : 10;
  const mxp = milestoneXp(s);
  return `
      <div class="card read-card" style="--glow:${glow}">
        <button class="x read-del" data-action="delbook" data-id="${esc(b.id)}" aria-label="${esc(b.title)} kitabını sil">×</button>
        <div class="book3d">${coverBox(b, 'cover md')}</div>
        <div class="col gap12 grow min0 rd-body">
          <div class="row between start gap10 rd-head">
            <div class="col gap4 min0"><span class="row gap8 center wrap"><strong class="big-t">${esc(b.title)}</strong><span class="tag-inline">${fmtTag(b)}</span></span><span class="muted small">${esc(b.author || '')}${!kindle && b.total ? `${b.author ? ' · ' : ''}${b.total} sayfa` : ''}${kindle ? `${b.author ? ' · ' : ''}${editable() ? `<label class="pg-edit" title="Kitabın sayfa sayısı: okuma süresi tahmini buna göre"><input type="number" min="1" max="5000" value="${b.pages || ''}" placeholder="?" data-change="setkpages" data-id="${esc(b.id)}" aria-label="${esc(b.title)} sayfa sayısı"> sayfa</label>` : b.pages ? `${b.pages} sayfa` : ''}` : ''}</span><span class="tag-below">${fmtTag(b)}</span></div>
            ${badge}
          </div>
          <div class="col gap6 rd-prog">
            <div class="row between baseline gap8">
              <span class="rd-pct">%${p}${!kindle ? `<span class="muted small"> · sayfa ${b.page || 0}</span>` : ''}</span>
              <span class="muted xs" title="Kindle: günlük okuma süresi ayarına göre (Yönetim > Kurallar)">${left > 0 ? `~${Math.max(1, Math.ceil(left / rate))} günde biter · günde ~${kindle ? `${fmtDur(kMin(rate, b))} (%${nf(rate, 1)})` : `${nf(rate, 0)} sf`}` : 'Son sayfa!'}</span>
            </div>
            ${kindle ? `<span class="muted xs rd-time" title="Tahmin: %1 ≈ ${Math.round(secPerPct(b))} sn${b.pages ? ` (${b.pages} sayfa)` : ''}">${icon('clock', 13)} ${p > 0 ? `~${fmtDur(kMin(p, b))} okundu${left > 0 ? ` · ~${fmtDur(kMin(left, b))} kaldı` : ''}` : `Tahmini okuma süresi ~${fmtDur(kMin(100, b))}`}</span>` : ''}
            <div class="rd-bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(b.title)} ilerleme">
              <div class="rd-fill" style="width:${p}%"></div>
              ${MILESTONES.map((m) => `<span class="rd-ms ${p >= m ? 'on' : ''} ${pop === m ? 'pop' : ''}" style="left:${m}%" title="%${m} · +${mxp} XP${b.ms?.[m] ? ' alındı' : ''}"></span>`).join('')}
            </div>
          </div>
          <div class="rd-ctrl">
            <label class="rd-in" title="${kindle ? 'Kindle yüzdesi' : 'Bulunduğun sayfa'}"><input type="number" min="0" max="${kindle ? 100 : b.total}" value="${kindle ? p : b.page || 0}" data-change="setprogress" data-id="${esc(b.id)}" aria-label="${kindle ? 'Kindle yüzdesi' : 'Bulunduğun sayfa'}"><span>${kindle ? '%' : 'sf'}</span></label>
            <button class="btn sm finish-btn ${ready ? 'ready' : ''}" data-action="finishbook" data-id="${esc(b.id)}">${ready ? 'Ödülü topla · ' : 'Bitirdim · '}+${s.bookXp} XP</button>
          </div>
        </div>
      </div>`;
}
// Kapak görselinin ortalama rengi (CORS izin verirse); yoksa kitabın kendi tonu kalır.
function sampleCovers() {
  for (const img of document.querySelectorAll('.read-card img.cover, .read-neon img.cover')) {
    const url = img.getAttribute('src');
    if (!url || url in S.coverGlow) continue;
    S.coverGlow[url] = '';
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 12;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(im, 0, 0, 12, 12);
        const px = ctx.getImageData(0, 0, 12, 12).data;
        let r = 0, g = 0, b = 0, w = 0;
        for (let i = 0; i < px.length; i += 4) {
          const mx = Math.max(px[i], px[i + 1], px[i + 2]), mn = Math.min(px[i], px[i + 1], px[i + 2]);
          const k = 1 + (mx - mn) / 32; // doygun pikseller daha ağır basar
          r += px[i] * k; g += px[i + 1] * k; b += px[i + 2] * k; w += k;
        }
        const col = `rgb(${Math.round(r / w)}, ${Math.round(g / w)}, ${Math.round(b / w)})`;
        S.coverGlow[url] = col;
        for (const card of document.querySelectorAll('.read-card, .read-neon')) if (card.querySelector(`img.cover[src="${CSS.escape(url)}"]`)) card.style.setProperty('--glow', col);
      } catch { /* CORS: kitap tonu kalır */ }
    };
    im.src = url;
  }
}

function pageReading(st) {
  const s = S.data.settings;
  const reading = S.data.books.filter((b) => b.status === 'reading');
  const done = S.data.books.filter((b) => b.status === 'done').sort((a, b) => (b.finished || '').localeCompare(a.finished || ''));
  const ms = monthStats(S.data, monthKey(today()), today());
  const spans = done.filter((b) => b.started && b.finished).map((b) => (parseKey(b.finished) - parseKey(b.started)) / 864e5 + 1);
  const avgSpan = spans.length ? Math.round(spans.reduce((a, b) => a + b, 0) / spans.length) : null;
  return `
  ${readonlyBanner()}
  ${pageTitle('Okuma', 'Kindle\'da okuduklarını sayfa sayfa takip et. Biten kitap rafa geçer.', `<div class="card goal col gap8"><div class="row between small"><span class="muted">${today().slice(0, 4)} hedefi</span><strong>${st.booksThisYear} / ${s.yearlyBookGoal} kitap</strong></div><div class="goal-grid">${Array.from({ length: s.yearlyBookGoal }, (_, i) => `<span class="${i < st.booksThisYear ? 'on' : ''}"></span>`).join('')}</div></div>`)}
  <section class="col gap14">
    <h2 class="h2">Okunuyor</h2>
    <div class="grid2">
      ${reading.map((b) => readingCard(b, s)).join('') || '<div class="empty">Şu an okunan kitap yok. Aşağıdan ekle.</div>'}
    </div>
  </section>
  <div class="row wrap gap20 stretch">
    <section class="grow2 col gap14">
      <h2 class="h2">Tamamlananlar</h2>
      <div class="grid5">
        ${done.map((b) => `<div class="col gap8">
          <div class="shelf">${coverBox(b, 'cover fill')}<span class="pix tag">DONE</span></div>
          <strong class="small2">${esc(b.title)}</strong>
          <span class="muted xs">${b.finished ? esc(fmtDay(b.finished, { day: 'numeric', month: 'short', year: 'numeric' })) : ''}${b.started && b.finished ? ` · ${Math.round((parseKey(b.finished) - parseKey(b.started)) / 864e5) + 1} günde` : ''}</span>
          <span class="stars" role="group" aria-label="Puan">${[1, 2, 3, 4, 5].map((v) => `<button data-action="rate" data-id="${esc(b.id)}" data-v="${v}" aria-label="${v} yıldız" class="${v <= (b.rating || 0) ? 'on' : ''}">★</button>`).join('')}</span>
        </div>`).join('') || '<span class="muted small">Bitirdiğin kitaplar burada birikecek.</span>'}
      </div>
    </section>
    <aside class="grow1 col gap20">
      <div class="card col gap4">
        <span class="label">İstatistik</span>
        <div class="kv"><span class="muted">Okuma serisi</span><strong>${readStreak()} gün</strong></div>
        <div class="kv"><span class="muted">Bu ay okuma günü</span><strong>${ms.readDays} / ${ms.days}</strong></div>
        <div class="kv"><span class="muted">Bu ay kitap ilerlemesi</span><strong>${nf(paperPagesMonth(), 0)} sf</strong></div>
        <div class="kv"><span class="muted">Bu ay Kindle ilerlemesi</span><strong>%${nf(ms.readPct)}</strong></div>
        <div class="kv" title="Kitap bazında tahmin (sayfa sayısına göre)"><span class="muted">Bu ay Kindle okuma süresi</span><strong>~${fmtDur(kindleMonthMin())}</strong></div>
        <div class="kv" title="Kindle kitaplarındaki toplam ilerlemeye göre"><span class="muted">Toplam Kindle okuma süresi</span><strong>~${fmtDur(S.data.books.filter((b) => b.format === 'kindle').reduce((a, b) => a + kMin(b.status === 'done' ? 100 : Number(b.progress) || 0, b), 0))}</strong></div>
        <div class="kv"><span class="muted">Ort. bitirme süresi</span><strong>${avgSpan ? avgSpan + ' gün' : '—'}</strong></div>
      </div>
      <form class="card col gap12" data-form="addbook">
        <h2 class="h3">Kitap ekle</h2>
        <label>Kitap adı<input name="title" required maxlength="80"></label>
        <div class="seg fmt-seg" role="radiogroup" aria-label="Tür">
          <label class="seg-opt"><input type="radio" name="format" value="kindle" checked>Kindle (%)</label>
          <label class="seg-opt"><input type="radio" name="format" value="paper">Kitap</label>
        </div>
        <div class="grid2"><label>Yazar<input name="author" maxlength="60"></label><label>Sayfa sayısı<input name="total" inputmode="numeric" placeholder="320"></label></div>
        <label>Kapak (https görsel linki, isteğe bağlı)<input name="cover" type="url" placeholder="https://…"></label>
        <button class="btn ghost-blue" type="submit">Ekle</button>
      </form>
    </aside>
  </div>`;
}

// ---------- Yatırım ----------
// Bugün özet kartı: bu ayki plana kalan tutar (tek satır).
function monthHint(g) {
  if (!g.plan || goalSaved(g) >= g.target) return '';
  const mk = monthKey(today());
  const cur = Number(g.entries?.[mk]) || 0;
  const rest = g.plan - cur;
  const mon = MONTH_FULL[Number(mk.slice(5)) - 1];
  return rest > 0
    ? `<span class="xs muted">${mon} planına <strong class="txt">${money(g.currency, rest)}</strong> kaldı · ${money(g.currency, cur)} / ${money(g.currency, g.plan)}</span>`
    : `<span class="xs month-ok">${icon('check', 12, 'stroke-width="3.5"')}${mon} planı tamam · ${money(g.currency, cur)}</span>`;
}
// What-if kaydırıcısının aralığı: plan × 0,25 … plan × 3, yuvarlak adımlarla.
function niceStep(v) {
  const p = 10 ** Math.floor(Math.log10(Math.max(1, v)));
  const m = v / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2.5 : m < 7.5 ? 5 : 10) * p;
}
function whatIfRange(g) {
  const step = niceStep(g.plan / 20);
  return { step, min: Math.max(step, Math.round((g.plan * 0.25) / step) * step), max: Math.ceil((g.plan * 3) / step) * step };
}
const shortAmt = (v) => (v >= 1e6 ? nf(v / 1e6, 1) + ' mn' : v >= 1e3 ? nf(v / 1e3, 0) + ' bin' : nf(v, 0));
const CH_L = 60, CH_R = 630;
function chartGeom(g) {
  const mk = monthKey(today());
  const ser = goalSeries(g, mk, 12);
  const lastCum = ser[11].cum;
  const proj = [lastCum];
  for (let i = 1; i <= 12; i++) proj.push(Math.min(g.target, lastCum + (g.plan || 0) * i));
  const wiTop = g.plan ? Math.min(g.target, lastCum + whatIfRange(g).max * 12) : 0;
  const base = Math.max(proj[12], lastCum, wiTop, 1);
  // Hedef çok uzakta değilse ölçeğe dahil et; hedef çizgisi ve etiketi görünsün.
  const ymax = (g.target <= base * 2 ? Math.max(base, g.target) : base) * 1.12;
  const X = (i) => CH_L + (i / 23) * (CH_R - CH_L);
  const Y = (v) => 210 - (v / ymax) * 190;
  return { mk, ser, lastCum, proj, ymax, X, Y };
}
function projPts(G, g, plan) {
  const out = [];
  for (let i = 0; i <= 12; i++) out.push(`${G.X(11 + i).toFixed(1)},${G.Y(Math.min(g.target, G.lastCum + plan * i)).toFixed(1)}`);
  return out.join(' ');
}
// Senaryo metni + renk sınıfı: plan üstü erken → yeşil, plan altı → kehribar.
function whatIfState(g, v) {
  const left = g.target - goalSaved(g);
  const mk = monthKey(today());
  const a = Math.ceil(left / g.plan), b = Math.ceil(left / v), d = a - b;
  const end = monLabel(addMonths(mk, b), true);
  let tail = 'Plandakiyle aynı süre.', cls = '';
  if (v > g.plan && d > 0) { tail = `<strong class="wi-tag">${d} ay daha erken (${end})</strong>`; cls = 'wi-early'; }
  else if (v < g.plan) { tail = `<strong class="wi-tag">Plan altında: ${Math.max(0, -d)} ay gecikme (${end})</strong>`; cls = 'wi-late'; }
  return { cls, html: `Aylık <strong>${money(g.currency, v)}</strong> ile hedefe <strong>${b} ay</strong> sonra ulaşırsın. ${tail}` };
}
function whatIfBox(g) {
  if (!g.plan || g.target - goalSaved(g) <= 0) return '';
  const r = whatIfRange(g);
  const v = S.whatIf[g.id] ?? g.plan;
  const w = whatIfState(g, v);
  return `<div class="whatif col gap10 ${w.cls}">
    <div class="row between center wrap gap8"><h3 class="h4">Ya aylık farklı yatırırsam?</h3><button type="button" class="btn link sm" data-action="wireset" data-id="${esc(g.id)}">Plana dön</button></div>
    <input type="range" class="wi-range" data-whatif="${esc(g.id)}" min="${r.min}" max="${r.max}" step="${r.step}" value="${v}" aria-label="Aylık senaryo tutarı">
    <div class="row between xs muted"><span>${money(g.currency, r.min)}</span><span>${money(g.currency, r.max)}</span></div>
    <p class="wi-out small" aria-live="polite">${w.html}</p>
  </div>`;
}
function goalChart(g) {
  const G = chartGeom(g);
  const { mk, ser, lastCum, proj, ymax, X, Y } = G;
  const wi = S.whatIf[g.id] ?? g.plan;
  const pts = (arr, off) => arr.map((v, i) => `${X(off + i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const color = g.color || '#B8FF3C';
  const sym = SYM[g.currency];
  const step = niceStep(ymax / 4);
  const ticks = [];
  for (let v = step; v < ymax; v += step) ticks.push(v);
  const ty = Y(g.target);
  return `<svg viewBox="0 0 640 240" class="chart" role="img" aria-label="${esc(g.name)} birikim grafiği">
    ${ticks.map((v) => `<line x1="${CH_L}" y1="${Y(v).toFixed(1)}" x2="${CH_R}" y2="${Y(v).toFixed(1)}" class="grid-l"/><text x="${CH_L - 6}" y="${(Y(v) + 4).toFixed(1)}" style="fill:var(--muted)" font-size="11" text-anchor="end">${sym}${shortAmt(v)}</text>`).join('')}
    <line x1="${CH_L}" y1="20" x2="${CH_L}" y2="210" style="stroke:var(--line)"/><line x1="${CH_L}" y1="210" x2="${CH_R}" y2="210" style="stroke:var(--line)"/>
    ${g.target <= ymax ? `<line x1="${CH_L}" y1="${ty.toFixed(1)}" x2="${CH_R}" y2="${ty.toFixed(1)}" style="stroke:var(--gold)" stroke-width="1.5" stroke-dasharray="2 4"/>
    <text x="${CH_R}" y="${(ty - 7).toFixed(1)}" style="fill:var(--gold)" font-size="12" font-weight="700" text-anchor="end">Hedef: ${sym}${shortAmt(g.target)}</text>` : ''}
    <polyline points="${pts(proj, 11)}" fill="none" style="stroke:var(--muted)" stroke-width="2" stroke-dasharray="6 6"/>
    ${g.plan ? `<polyline class="wi-line" points="${projPts(G, g, wi)}" fill="none" style="stroke:var(--accent);opacity:${wi === g.plan ? 0 : 1}" stroke-width="2.5" stroke-dasharray="3 5" stroke-linecap="round"/>` : ''}
    <polyline points="${pts(ser.map((x) => x.cum), 0)}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${X(11).toFixed(1)}" cy="${Y(lastCum).toFixed(1)}" r="5" fill="${color}"/>
    <text x="${CH_L - 6}" y="214" style="fill:var(--muted)" font-size="11" text-anchor="end">0</text>
    <text x="${CH_L}" y="232" style="fill:var(--muted)" font-size="11">${monLabel(ser[0].month)}</text>
    <text x="${X(11).toFixed(1)}" y="232" style="fill:var(--text)" font-size="11" text-anchor="middle">${monLabel(mk)}</text>
    <text x="${CH_R}" y="232" style="fill:var(--muted)" font-size="11" text-anchor="end">${monLabel(addMonths(mk, 12))}</text>
    <line class="chart-guide" x1="0" y1="20" x2="0" y2="210" visibility="hidden"/>
    <circle class="chart-gdot" r="5" fill="${color}" visibility="hidden"/>
    <rect class="chart-hit" data-goal="${esc(g.id)}" x="${CH_L}" y="10" width="${CH_R - CH_L}" height="205" fill="transparent"/>
  </svg>`;
}
// Grafik ipucu: ay, kümülatif tutar, plana / senaryoya göre fark.
let chartTipEl = null;
function hideChartTip() {
  if (chartTipEl) chartTipEl.hidden = true;
  for (const el of document.querySelectorAll('.chart-guide, .chart-gdot')) el.setAttribute('visibility', 'hidden');
}
function showChartTip(hit, cx, cy) {
  const g = S.data.goals.find((x) => x.id === hit.dataset.goal);
  const svg = hit.ownerSVGElement;
  if (!g || !svg) return;
  const G = chartGeom(g);
  const box = svg.getBoundingClientRect();
  const sx = ((cx - box.left) / box.width) * 640;
  const i = Math.max(0, Math.min(23, Math.round(((sx - CH_L) / (CH_R - CH_L)) * 23)));
  const sym = (v) => money(g.currency, v);
  const sign = (v) => `${v >= 0 ? '+' : '−'}${sym(Math.abs(v))}`;
  const wi = S.whatIf[g.id] ?? g.plan;
  let month, val, lines;
  if (i <= 11) {
    const p = G.ser[i];
    month = p.month; val = p.cum;
    lines = [`Birikim <strong>${sym(p.cum)}</strong>`, `Bu ay <strong>${sign(p.value)}</strong>${g.plan ? ` <span class="muted">· plan ${sym(g.plan)}</span>` : ''}`];
    if (g.plan) lines.push(`Plana göre <strong class="${p.value >= g.plan ? 'accent' : 'orange'}">${sign(p.value - g.plan)}</strong>`);
    for (const [l, v, c] of monthSources(g, p.month)) lines.push(`<span class="row gap6 center"><i class="src-dot" style="background:${c}"></i>${l} <strong>${sym(v)}</strong></span>`);
  } else {
    const n = i - 11;
    const pv = Math.min(g.target, G.lastCum + (g.plan || 0) * n);
    const wv = Math.min(g.target, G.lastCum + wi * n);
    month = addMonths(G.mk, n); val = wi !== g.plan ? wv : pv;
    lines = [`Plan devam ederse <strong>${sym(pv)}</strong>`];
    if (g.plan && wi !== g.plan) lines.push(`Senaryo <strong>${sym(wv)}</strong> <strong class="${wv >= pv ? 'accent' : 'orange'}">(${sign(wv - pv)})</strong>`);
    lines.push(`Hedefe kalan <strong>${sym(Math.max(0, g.target - val))}</strong>`);
  }
  const gx = G.X(i), gy = G.Y(val);
  const guide = svg.querySelector('.chart-guide'), dot = svg.querySelector('.chart-gdot');
  guide.setAttribute('x1', gx); guide.setAttribute('x2', gx); guide.setAttribute('visibility', 'visible');
  dot.setAttribute('cx', gx); dot.setAttribute('cy', gy); dot.setAttribute('visibility', 'visible');
  if (!chartTipEl) {
    chartTipEl = document.createElement('div');
    chartTipEl.className = 'heat-tip';
    chartTipEl.setAttribute('role', 'tooltip');
    document.body.appendChild(chartTipEl);
  }
  chartTipEl.innerHTML = `<div class="row between gap12 center"><strong>${monLabel(month, true)}</strong>${i > 11 ? '<span class="pix xs2 muted">TAHMİN</span>' : i === 11 ? '<span class="pix xs2 accent">BU AY</span>' : ''}</div>
    <div class="col gap4">${lines.map((l) => `<span class="small">${l}</span>`).join('')}</div>`;
  chartTipEl.hidden = false;
  const w = chartTipEl.offsetWidth, h = chartTipEl.offsetHeight;
  const px = box.left + (gx / 640) * box.width;
  const py = box.top + (gy / 240) * box.height;
  chartTipEl.style.left = `${Math.min(innerWidth - w - 8, Math.max(8, px - w / 2))}px`;
  chartTipEl.style.top = `${py - h - 14 < 8 ? py + 14 : py - h - 14}px`;
}
// Katkı geçmişi: log kayıtları + log'u olmayan eski aylık toplamlar ("m:YYYY-MM").
// Katkı kaynağı: her log girişinde `src`. Kaynağı olmayan eski girişler "Belirtilmemiş".
const SOURCES = { maas: ['Maaş', 'var(--accent)'], kira: ['Kira getirisi', 'var(--orange)'], faiz: ['Faiz getirisi', 'var(--gold)'], diger: ['Diğer', 'var(--blue)'] };
const srcChip = (k) => (SOURCES[k] ? `<span class="src-chip" style="--c:${SOURCES[k][1]}">${SOURCES[k][0]}</span>` : '<span class="src-chip none">Belirtilmemiş</span>');
const srcSelect = (sel, name = 'src', cls = '') => `<select name="${name}" class="${cls}" aria-label="Kaynak">${Object.entries(SOURCES).map(([k, [l]]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
// Bir ayın katkılarının kaynak kırılımı: [[etiket, tutar, renk], ...]
function monthSources(g, mk) {
  const o = {};
  for (const e of goalHistory(g)) if (e.month === mk) { const k = SOURCES[e.src] ? e.src : 'none'; o[k] = (o[k] || 0) + e.amount; }
  return [...Object.keys(SOURCES), 'none'].filter((k) => o[k]).map((k) => [SOURCES[k] ? SOURCES[k][0] : 'Belirtilmemiş', o[k], SOURCES[k] ? SOURCES[k][1] : 'var(--line2)']);
}
function sourceCard(g) {
  const year = today().slice(0, 4), mk = monthKey(today());
  const rows = goalHistory(g).filter((e) => e.month.startsWith(year));
  if (!rows.length) return '';
  const sum = (list) => { const o = {}; for (const e of list) { const k = SOURCES[e.src] ? e.src : 'none'; o[k] = (o[k] || 0) + e.amount; } return o; };
  const ys = sum(rows), ms = sum(rows.filter((e) => e.month === mk));
  const tot = Object.values(ys).reduce((a, v) => a + v, 0) || 1;
  const keys = [...Object.keys(SOURCES), 'none'].filter((k) => ys[k]);
  const col = (k) => (SOURCES[k] ? SOURCES[k][1] : 'var(--line2)');
  const lbl = (k) => (SOURCES[k] ? SOURCES[k][0] : 'Belirtilmemiş');
  return `<section class="card col gap12">
    <div class="row between center"><h2 class="h3">Kaynaklar</h2><span class="muted xs">${year}</span></div>
    <div class="src-bar" role="img" aria-label="${esc(keys.map((k) => `${lbl(k)} %${Math.round((ys[k] / tot) * 100)}`).join(', '))}">${keys.map((k) => `<i style="width:${(ys[k] / tot) * 100}%;background:${col(k)}"></i>`).join('')}</div>
    <div class="col gap6">${keys.map((k) => `<div class="row between center small"><span class="row gap8 center"><i class="src-dot" style="background:${col(k)}"></i>${lbl(k)}</span><span><strong>${money(g.currency, ys[k])}</strong> <span class="muted xs">%${Math.round((ys[k] / tot) * 100)}</span></span></div>`).join('')}</div>
    ${Object.keys(ms).length ? `<span class="muted xs">${esc(monLabel(mk, true))}: ${[...Object.keys(SOURCES), 'none'].filter((k) => ms[k]).map((k) => `${lbl(k)} ${money(g.currency, ms[k])}`).join(' · ')}</span>` : ''}
  </section>`;
}
function goalHistory(g) {
  const log = Array.isArray(g.log) ? g.log : [];
  const rows = log.filter((e) => Number(g.entries?.[e.month]) > 0).map((e) => ({ ...e }));
  for (const [m, v] of Object.entries(g.entries || {})) {
    const rest = (Number(v) || 0) - log.filter((e) => e.month === m).reduce((a, e) => a + e.amount, 0);
    if (rest > 0.005) rows.push({ id: `m:${m}`, month: m, date: '', amount: rest, legacy: true });
  }
  return rows.sort((a, b) => (b.month + (b.date || '')).localeCompare(a.month + (a.date || '')));
}
function historyCard(g) {
  const rows = goalHistory(g);
  const shown = S.logAll ? rows : rows.slice(0, 8);
  // Rozet: tekil giriş "13 Ara", eski aylık toplam "Ara 26".
  const badge = (e) => e.legacy || e.monthly
    ? `<span class="h-badge month" title="${esc(monLabel(e.month, true))} · aylık toplam">${monLabel(e.month)}</span>`
    : `<span class="h-badge" title="${esc(fmtDay(e.date, { day: 'numeric', month: 'long', year: 'numeric' }))}${e.date.slice(0, 7) !== e.month ? ` → ${esc(monLabel(e.month, true))}` : ''}">${fmtDay(e.date, { day: 'numeric', month: 'short' })}</span>`;
  const ib = (action, id, name, label, cls = '') => `<button type="button" class="icon-btn ${cls}" data-action="${action}"${id ? ` data-id="${id}"` : ''} aria-label="${label}" title="${label}">${icon(name, 16)}</button>`;
  const row = (e) => {
    const id = esc(e.id);
    if (S.logEdit === e.id) return `<div class="hist-row edit">${badge(e)}<input class="hist-in grow" inputmode="decimal" value="${e.amount}" aria-label="Yeni tutar">${srcSelect(e.src || '', 'src', 'hist-src')}${ib('logsave', id, 'check', 'Kaydet', 'ok')}${ib('logcancel', '', 'x', 'İptal')}</div>`;
    if (S.logDel === e.id) return `<div class="hist-row warn">${badge(e)}<span class="small grow">Silinsin mi?</span>${ib('logdel', id, 'check', 'Evet, sil', 'del')}${ib('logcancel', '', 'x', 'Vazgeç')}</div>`;
    return `<div class="hist-row">${badge(e)}<span class="grow row gap8 center wrap"><strong>+${money(g.currency, e.amount)}</strong>${srcChip(e.src)}</span>${ib('logedit', id, 'pencil', 'Düzenle')}${ib('logdelask', id, 'trash', 'Sil', 'del')}</div>`;
  };
  return `<section class="card col gap10">
    <div class="row between center"><h2 class="h3">Katkı geçmişi</h2>${rows.length ? `<span class="h-count">${rows.length}</span>` : ''}</div>
    ${rows.length ? `<div class="col">${shown.map(row).join('')}</div>` : '<span class="muted small">Henüz katkı yok.</span>'}
    ${rows.length > 8 ? `<button type="button" class="btn link" data-action="logall">${S.logAll ? 'Daha az' : 'Tümü'}</button>` : ''}
  </section>`;
}
// Başlangıç bakiyesine taşınabilecek ilk ay: plan × 3'ten büyük, tek seferlik giriş.
function outlierMonth(g) {
  const ms = Object.keys(g.entries || {}).sort();
  if (!ms.length || !g.plan) return null;
  const v = Number(g.entries[ms[0]]) || 0;
  return v > g.plan * 3 ? { month: ms[0], amount: v } : null;
}
function goalModal() {
  const m = S.modal;
  if (!m) return '';
  const g = m.type === 'goalset' ? S.data.goals.find((x) => x.id === m.id) : null;
  if (m.type === 'goalset' && !g) return '';
  const o = g && outlierMonth(g);
  const body = g ? `<form class="col gap12" data-form="editgoal">
      <div class="row between center"><h2 class="h3">Hedef ayarları</h2><button type="button" class="x" data-action="modalclose" aria-label="Kapat">×</button></div>
      <label>Ad<input name="name" required maxlength="40" value="${esc(g.name)}"></label>
      <div class="grid2"><label>Hedef tutar<input name="target" inputmode="decimal" required value="${g.target}"></label><label>Aylık plan<input name="plan" inputmode="decimal" required value="${g.plan}"></label></div>
      <label>Başlangıç bakiyesi (${g.currency === 'USD' ? 'USD' : 'TL'})<input name="initial" inputmode="decimal" value="${Number(g.initial) || 0}"></label>
      <span class="muted xs">Başlangıç bakiyesi birikime ve grafiğe eklenir, aylık çubuklarda ve plan XP'sinde sayılmaz.</span>
      ${o ? `<button type="button" class="btn ghost sm" data-action="toinitial" data-id="${esc(g.id)}">${monLabel(o.month, true)} girişini (${money(g.currency, o.amount)}) başlangıç bakiyesine taşı</button>` : ''}
      <button class="btn accent-bg" type="submit">Kaydet</button>
      <div class="row between center wrap gap8 del-zone">${S.delAsk
        ? `<span class="small">"${esc(g.name)}" ve tüm girişleri silinecek. Emin misin?</span><div class="row gap8"><button type="button" class="btn danger sm" data-action="delgoal" data-id="${esc(g.id)}">Evet, sil</button><button type="button" class="btn link" data-action="delgoalno">Vazgeç</button></div>`
        : '<button type="button" class="btn link red" data-action="delgoalask">Hedefi sil…</button>'}</div>
    </form>` : `<form class="col gap12" data-form="addgoal">
      <div class="row between center"><h2 class="h3">Yeni hedef</h2><button type="button" class="x" data-action="modalclose" aria-label="Kapat">×</button></div>
      <label>Ad<input name="name" required maxlength="40" placeholder="Örn. ABD ETF portföyü" data-autofocus></label>
      <div class="grid2"><label>Hedef tutar<input name="target" inputmode="decimal" required placeholder="20000"></label><label>Para birimi<select name="currency"><option value="TRY">TL (₺)</option><option value="USD">USD ($)</option></select></label></div>
      <div class="grid2"><label>Aylık plan<input name="plan" inputmode="decimal" required placeholder="500"></label><label>Başlangıç bakiyesi<input name="initial" inputmode="decimal" placeholder="0"></label></div>
      <button class="btn gold-bg" type="submit">Hedef ekle</button>
    </form>`;
  return `<div class="modal" data-backdrop role="dialog" aria-modal="true" aria-label="${g ? 'Hedef ayarları' : 'Yeni hedef'}"><div class="modal-box form-modal">${body}</div></div>`;
}
function pageInvest() {
  const goals = S.data.goals;
  if (!goals.some((g) => g.id === S.goalSel)) S.goalSel = goals[0]?.id;
  const g = goals.find((x) => x.id === S.goalSel);
  const mk = monthKey(today());
  const ms = monthStats(S.data, mk, today());
  const ser = g ? goalSeries(g, mk, 12) : [];
  const mmax = g ? Math.max(1, g.plan || 0, ...ser.map((x) => x.value)) : 1;
  const thisMonth = g ? Number(g.entries?.[mk]) || 0 : 0;
  const rest = g && g.plan ? Math.round(g.plan - thisMonth) : 0;
  const mon = MON[Number(mk.slice(5)) - 1];
  const curs = [...new Set(goals.map((x) => x.currency))];
  const strip = goals.length ? `<div class="inv-strip"><span class="muted">${mon}</span>${curs.map((c) => `<strong>${money(c, ms.invest[c] || 0)}</strong>`).join('<span class="muted">·</span>')}<span class="muted">·</span><span>Plan <strong class="${ms.planHit === ms.goals ? 'accent' : ''}">${ms.planHit}/${ms.goals}</strong> tuttu</span></div>` : '';
  const addCard = `<button type="button" class="add-goal-card" data-action="goalmodal" data-type="addgoal"><span class="add-plus">+</span><strong>Yeni hedef</strong>${goals.length ? '' : '<span class="muted small">İlk hedefini ekle (ör. ABD ETF · USD, Ev birikimi · TL)</span>'}</button>`;
  return `
  ${readonlyBanner()}
  ${pageTitle('Yatırım hedefleri', 'Her ay ayırdığın tutarı gir; hedefe ne kadar kaldığını gör.', strip)}
  <div class="grid3">
    ${goals.map((x, i) => { const c = x.color || GOAL_COLORS[i % 6]; const eta = goalEta(x, mk); return `<button class="goal-card ${x.id === S.goalSel ? 'on' : ''}" style="--c:${c}" data-action="goalsel" data-id="${esc(x.id)}" aria-pressed="${x.id === S.goalSel}">
      <div class="row between center gap8"><strong>${esc(x.name)}</strong><span class="cur">${x.currency === 'USD' ? 'USD' : 'TL'}</span></div>
      <div class="row baseline gap8 wrap"><span class="display-s">${money(x.currency, goalSaved(x))}</span><span class="muted small">/ ${money(x.currency, x.target)}</span></div>
      <div class="bar"><div style="width:${goalPct(x)}%;background:${c}"></div></div>
      <div class="row between small muted"><span>%${goalPct(x)} · aylık plan ${money(x.currency, x.plan)}</span><span>Bitiş: ${/^\d{4}-\d{2}$/.test(eta) ? monLabel(eta, true) : eta}</span></div></button>`; }).join('')}
    ${addCard}
  </div>
  <div class="row wrap gap20 stretch">
    ${g ? `<section class="card grow2 col gap14">
      <div class="row between baseline wrap gap8">
        <div class="row gap10 center"><h2 class="h2">${esc(g.name)} · birikim</h2><button type="button" class="btn link" data-action="goalmodal" data-type="goalset" data-id="${esc(g.id)}">Ayarlar</button></div>
        <div class="row gap14 xs muted center"><span class="row gap6 center"><span class="lg-line" style="background:${g.color}"></span>Gerçekleşen</span><span class="row gap6 center"><span class="lg-dash"></span>Plan devam ederse</span><span class="row gap6 center"><span class="lg-dash wi"></span>Senaryo</span></div>
      </div>
      ${Number(g.initial) ? `<span class="muted xs">Başlangıç bakiyesi ${money(g.currency, g.initial)} dahil.</span>` : ''}
      ${goalChart(g)}
      ${whatIfBox(g)}
      <h3 class="h4">Aylık yatırılan</h3>
      <div class="bars sm">${ser.map((x, i) => `<div class="bar-col ${x.value ? 'radar-hit' : ''}" ${x.value ? `tabindex="0" data-rtip="${esc([monLabel(x.month, true) + ' · ' + money(g.currency, x.value), ...monthSources(g, x.month).map(([l, v]) => `${l}: ${money(g.currency, v)}`)].join('|'))}"` : ''}><span class="muted xs">${x.value ? nf(x.value >= 1000 ? x.value / 1000 : x.value, 1) + (x.value >= 1000 ? 'b' : '') : ''}</span><div class="bar-v" style="height:${Math.max(2, Math.round((x.value / mmax) * 100))}px;background:${i === 11 ? g.color : x.value >= g.plan ? 'var(--bar-hit)' : 'var(--bar-miss)'}"></div><span class="xs ${i === 11 ? 'txt' : 'muted'}">${MON[Number(x.month.slice(5)) - 1]}</span></div>`).join('')}</div>
    </section>
    <aside class="grow1 col gap20">
      <form class="card col gap12" data-form="addentry">
        <h2 class="h3">Katkı ekle</h2>
        <span class="muted small">${esc(g.name)} · ${g.currency === 'USD' ? 'USD' : 'TL'}</span>
        <div class="grid2"><label>Tutar<input name="amount" inputmode="decimal" placeholder="0"></label><label>Ay<input name="month" type="month" value="${mk}" max="${mk}"></label></div>
        <label>Kaynak${srcSelect(S.lastSrc || 'maas')}</label>
        <button class="btn accent-bg" type="submit">Ekle</button>
        <span class="muted small">${mon} toplamı: <strong class="txt">${money(g.currency, thisMonth)}</strong> · plan ${money(g.currency, g.plan)}${g.plan && rest <= 0 ? ' <strong class="accent">✓</strong>' : ''}</span>
      </form>
      ${sourceCard(g)}
      ${historyCard(g)}
    </aside>` : ''}
  </div>
  <span class="muted xs">Tutarlar elle girilir; kur ya da piyasa verisi çekilmez. TL ve USD hedefler kendi para biriminde toplanır. Aylık planı tutturduğun her hedef +${S.data.settings.planXp} XP.</span>
  ${goalModal()}`;
}

// ---------- Rozetler ----------
const badgeNum = (f, v) => nf(v, f.id === 'km' ? 1 : 0);
function badgeCard(bl) {
  const total = bl.reduce((a, f) => a + f.tiers.length, 0), have = bl.reduce((a, f) => a + f.have, 0);
  const f = bl.filter((x) => x.next).sort((a, b) => b.pct - a.pct)[0];
  const head = `<div class="row between baseline"><span class="label">Sıradaki rozet</span><span class="muted xs">${have} / ${total}</span></div>`;
  if (!f) return `<a class="card col gap8 link-card" href="#/rozetler">${head}<span class="muted small">Tüm rozetler açıldı.</span></a>`;
  return `<a class="card col gap12 link-card" href="#/rozetler">${head}
    <div class="row gap12 center">${medalSvg(f, f.next.i, 44, 'locked next')}<div class="col gap2"><strong>${esc(f.next.label)}</strong><span class="muted small">${esc(f.name)} · ${f.next.tier}</span></div></div>
    <div class="bar gold"><div style="width:${f.pct}%"></div></div>
    <span class="muted small">${badgeNum(f, f.cur)} / ${nf(f.next.t)}</span>
  </a>`;
}
const TIER_C = ['#C8793A', '#B9C3D6', '#FFD43B', '#8BD12E', '#7FD7FF', '#B79CFF'];
// Araba bilgi kartı (üzerine gelince / dokununca): kilitliyse model gizli.
function carTip(f, t) {
  const c = carInfo(f.id, t.i);
  if (!c) return '';
  const rar = `<span class="ct-rar" style="--tc:${TIER_C[t.i]}">${esc(t.tier)} · ${c.made === '1' ? 'tek üretim' : `${c.made} adet`}</span>`;
  if (!t.unlocked) return `<span class="car-tip"><strong>??? · ${esc(c.series)}</strong>${rar}<span class="muted">Kilidi açmak için: <strong>${esc(t.label)}</strong></span></span>`;
  return `<span class="car-tip"><strong>${esc(c.model)}</strong><span class="muted">${esc(c.series)} · ${c.year}</span>${rar}<span>${esc(c.note)}</span><span class="muted">Koşul: ${esc(t.label)}${t.date ? ` · ${esc(fmtDay(t.date, { day: 'numeric', month: 'short', year: 'numeric' }))}` : ''}</span></span>`;
}
const carName = (f, i) => carInfo(f.id, i)?.model || f.fmt(f.steps[i]);
function pageBadges(st) {
  const bl = badgeList(S.data, st, today());
  const pres = prestigeCard(st);
  const total = bl.reduce((a, f) => a + f.tiers.length, 0), have = bl.reduce((a, f) => a + f.have, 0);
  const recent = bl.flatMap((f) => f.tiers.filter((t) => t.date).map((t) => ({ f, t }))).sort((a, b) => b.t.date.localeCompare(a.t.date) || b.t.i - a.t.i).slice(0, 7);
  const soon = bl.filter((f) => f.next).sort((a, b) => b.pct - a.pct).slice(0, 3);
  const tip = (f, t) => `${f.name} · ${t.tier} — ${t.label}${t.unlocked ? (t.date ? ` · ${fmtDay(t.date, { day: 'numeric', month: 'short', year: 'numeric' })}` : '') : ' · kilitli'}`;
  return `
  ${readonlyBanner()}
  ${pageTitle('Rozetler', 'Her rozet garajına bir araba ekler; kademe yükseldikçe araba nadirleşir. Üzerine gel ya da dokun: model bilgisi açılır. Kazanılan araba kalıcıdır.', `<span class="pix bd-count"><span class="gold">${have}</span> / ${total}</span>`)}
  ${pres}
  <div class="row wrap gap20 stretch">
    <section class="card grow2 col gap12">
      <span class="label">Son kazanılanlar</span>
      ${recent.length ? `<div class="bd-recent">${recent.map(({ f, t }) => `<div class="col center gap6 bd-rc bd-t" tabindex="0">${medalSvg(f, t.i, 56, 'got')}${carTip(f, t)}<span class="xs">${esc(carName(f, t.i))}</span><span class="muted xs">${esc(shortDay(t.date))}</span></div>`).join('')}</div>` : '<span class="muted small">Henüz rozet yok. İlk 3 günlük seri ilk rozetini getirir.</span>'}
    </section>
    <section class="card grow1 col gap12">
      <span class="label">Yakında</span>
      ${soon.map((f) => `<div class="col gap6"><div class="row gap10 center">${medalSvg(f, f.next.i, 32, 'locked next')}<div class="col gap2 grow"><span class="small"><strong>${esc(f.next.label)}</strong></span><span class="muted xs">${esc(f.name)} · ${f.next.tier} · ${badgeNum(f, f.cur)} / ${nf(f.next.t)}</span></div></div><div class="bar gold"><div style="width:${f.pct}%"></div></div></div>`).join('') || '<span class="muted small">Hepsi tamam!</span>'}
    </section>
  </div>
  <div class="bd-grid">
    ${bl.map((f) => `<section class="card col gap12 bd-fam">
      <div class="row between center gap8"><div class="row gap8 center"><span class="bd-ic" style="color:${f.color}">${icon(f.icon, 18)}</span><h2 class="h4">${esc(f.name)}</h2></div><span class="muted xs">${f.have} / ${f.tiers.length}</span></div>
      <div class="bd-tiers">${f.tiers.map((t) => `<span class="bd-t" tabindex="0" aria-label="${esc(tip(f, t))}" role="img">${medalSvg(f, t.i, 44, t.unlocked ? 'got' : (f.next === t ? 'locked next' : 'locked'))}${carTip(f, t)}</span>`).join('')}</div>
      ${f.next ? `<div class="bar gold"><div style="width:${f.pct}%"></div></div><span class="muted xs">Sıradaki: <strong>${esc(f.next.label)}</strong> · ${badgeNum(f, f.cur)} / ${nf(f.next.t)}</span>` : '<span class="xs gold">Ailenin tüm rozetleri açık.</span>'}
    </section>`).join('')}
  </div>`;
}

// ---------- Aylık özet ----------
// Üç eksenli radar: STR / INT / WIS. Dolu alan bu ay, kesikli çizgi geçen ay.
const STATS = [['STR', 'Güç', 'Spor', 'var(--orange)'], ['INT', 'Zeka', 'Okuma', 'var(--blue)'], ['WIS', 'Bilgelik', 'Yatırım', 'var(--gold)']];
function radarSvg(cur, prev, all = null, step = 100) {
  const max = Math.max(1, ...STATS.map(([k]) => Math.max(cur[k], prev?.[k] || 0)));
  const cx = 160, cy = 150, R = 104;
  const pt = (i, v) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
  const poly = (vals) => vals.map((v, i) => pt(i, v).map((n) => n.toFixed(1)).join(',')).join(' ');
  const norm = (o) => STATS.map(([k]) => Math.max(0.04, (o?.[k] || 0) / max));
  const rings = [0.25, 0.5, 0.75, 1].map((r) => `<polygon points="${poly([r, r, r])}" fill="none" style="stroke:var(--line)" stroke-width="1"/>`).join('');
  const axes = STATS.map((_, i) => { const [x, y] = pt(i, 1); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" style="stroke:var(--line)"/>`; }).join('');
  const labels = STATS.map(([k, name], i) => {
    const [x, y] = pt(i, 1.2);
    return `<text x="${x.toFixed(1)}" y="${(y + (i ? 10 : -2)).toFixed(1)}" text-anchor="middle" class="pix" font-size="10" style="fill:${STATS[i][3]}">${k}</text>
      <text x="${x.toFixed(1)}" y="${(y + (i ? 26 : 14)).toFixed(1)}" text-anchor="middle" font-size="11" style="fill:var(--muted)">${name} · ${nf(cur[k], 0)}</text>`;
  }).join('');
  const dots = norm(cur).map((v, i) => {
    const [x, y] = pt(i, v);
    const [k, name] = STATS[i];
    const lv = all ? levelFromXp(all[k], step) : null;
    const tip = lv ? `${name} (${k}) · bu ay +${nf(cur[k], 0)}|Toplam ${nf(all[k], 0)} XP · Lv ${lv.level}|Lv ${lv.level + 1} için ${nf(lv.need - lv.into, 0)} XP` : '';
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" style="fill:${STATS[i][3]}"/>${tip ? `<circle class="radar-hit" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="transparent" tabindex="0" role="img" aria-label="${esc(tip.replaceAll('|', ', '))}" data-rtip="${esc(tip)}"/>` : ''}`;
  }).join('');
  return `<svg viewBox="0 0 320 300" class="radar" role="img" aria-label="Stat dağılımı: ${STATS.map(([k]) => `${k} ${cur[k]}`).join(', ')}">
    ${rings}${axes}
    ${prev ? `<polygon points="${poly(norm(prev))}" fill="none" style="stroke:var(--muted)" stroke-width="1.5" stroke-dasharray="4 4"/>` : ''}
    <polygon class="radar-area" points="${poly(norm(cur))}" style="fill:color-mix(in srgb, var(--accent) 22%, transparent);stroke:var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>
    ${dots}${labels}
  </svg>`;
}
// Baskın stata göre RPG sınıfı (bu ay).
function charClass(m) {
  const tot = m.STR + m.INT + m.WIS;
  if (!tot) return { name: 'Çırak', icon: 'star', c: 'var(--muted)', why: 'Bu ay henüz stat puanı yok' };
  const sorted = STATS.map(([k]) => [k, m[k] / tot]).sort((a, b) => b[1] - a[1]);
  if (sorted[0][1] < 0.45 && sorted[2][1] >= 0.2) return { name: 'All-Rounder / Paladin', icon: 'shield', c: 'var(--accent)', why: 'Üç stat dengeli' };
  const [k, share] = sorted[0];
  const why = `${k} payı %${Math.round(share * 100)}`;
  return { STR: { name: 'Vanguard / Atlet', icon: 'gym', c: 'var(--orange)', why }, INT: { name: 'Scholar / Bilgin', icon: 'book', c: 'var(--blue)', why }, WIS: { name: 'Sage / Stratejist', icon: 'trend', c: 'var(--gold)', why } }[k];
}
function statSection(mk) {
  const cur = monthKey(today());
  const end = mk === cur ? today() : `${mk}-${String(daysInMonth(mk)).padStart(2, '0')}`;
  const pm = addMonths(mk, -1);
  const m = statXp(S.data, `${mk}-01`, end);
  const p = statXp(S.data, `${pm}-01`, `${pm}-${String(daysInMonth(pm)).padStart(2, '0')}`);
  const all = statXp(S.data, '0000-00-00', today());
  const step = Math.round(S.data.settings.levelStep / 2);
  const hasPrev = p.STR + p.INT + p.WIS > 0;
  // Geçen ay yoksa: tüm zamanların aylık ortalaması (birden fazla ay varsa).
  const months = new Set(Object.keys(S.data.days).map((k) => k.slice(0, 7))).size;
  const avg = !hasPrev && months > 1 ? Object.fromEntries(STATS.map(([k]) => [k, all[k] / months])) : null;
  const cmp = hasPrev ? p : avg;
  const cls = charClass(m);
  return `<section class="card col gap16">
    <div class="row between baseline wrap gap8"><h2 class="h2">Karakter statları</h2><span class="row gap14 xs muted center"><span class="row gap6 center"><span class="lg-line" style="background:var(--accent)"></span>${monLabel(mk, true)}</span>${cmp ? `<span class="row gap6 center"><span class="lg-dash"></span>${hasPrev ? 'Geçen ay' : 'Aylık ortalama'}</span>` : ''}</span></div>
    <div class="row wrap gap20 center">
      <div class="col center gap8 radar-wrap">${radarSvg(m, cmp, all, step)}<span class="class-badge" style="--c:${cls.c}" title="${esc(cls.why)}">${icon(cls.icon, 14)}Sınıf: <strong>${cls.name}</strong></span></div>
      <div class="grow1 col gap12 stat-list">
        ${STATS.map(([k, name, src, c]) => {
          const lv = levelFromXp(all[k], step);
          // Çubuk: bu ayki kazanç, ayın en yüksek statına göre (başlıktaki "+N bu ay" ile aynı veri).
          const mMax = Math.max(1, m.STR, m.INT, m.WIS);
          const d = m[k] - p[k];
          return `<div class="stat-row" style="--c:${c}">
            <span class="pix stat-k">${k}</span>
            <div class="col gap6 grow">
              <div class="row between small"><span>${name} <span class="muted">· ${src}</span></span><span><strong>+${nf(m[k], 0)}</strong> <span class="muted">bu ay</span>${hasPrev ? ` <span class="xs ${d >= 0 ? 'accent' : 'red'}">${d >= 0 ? '▲' : '▼'} ${nf(Math.abs(d), 0)}</span>` : ''}</span></div>
              <div class="bar thin" title="Bu ay +${nf(m[k], 0)} XP"><div style="width:${Math.round((m[k] / mMax) * 100)}%;background:${c}"></div></div>
              <span class="muted xs">Lv ${lv.level} · toplam ${nf(all[k], 0)} XP · Lv ${lv.level + 1} için ${nf(lv.need - lv.into, 0)} XP</span>
            </div>
          </div>`;
        }).join('')}
        <span class="muted xs">Günlük görev XP'si genel levele sayılır, statlara sayılmaz.</span>
      </div>
    </div>
  </section>`;
}

function pageSummary() {
  const cur = monthKey(today());
  const mk = S.monthSel || cur;
  const m = monthStats(S.data, mk, today());
  const p = monthStats(S.data, addMonths(mk, -1), today());
  const hasPrev = Object.keys(S.data.days).some((k) => k.startsWith(addMonths(mk, -1)));
  const ratio = Math.round((m.active / Math.max(1, m.days)) * 100);
  const grade = ratio >= 90 ? 'A' : ratio >= 75 ? 'B' : ratio >= 60 ? 'C' : 'D';
  const gc = { A: 'accent', B: 'blue', C: 'orange', D: 'red' }[grade];
  // Bir üst nota kaç ardışık aktif gün gerekir: (active + x) / (days + x) >= eşik.
  let gradeHint = '';
  if (mk === cur && grade !== 'A') {
    const nextG = { B: ['A', 0.9], C: ['B', 0.75], D: ['C', 0.6] }[grade];
    const x = Math.max(1, Math.ceil((nextG[1] * m.days - m.active) / (1 - nextG[1])));
    const remain = daysInMonth(mk) - m.days;
    gradeHint = x <= remain ? `${nextG[0]} notu için +${x} aktif gün` : `Ay sonuna ${remain} gün kaldı`;
  }
  const delta = (a, b, unit = '') => {
    if (!hasPrev) return '';
    const x = a - b;
    return `<span class="xs ${x >= 0 ? 'accent' : 'red'}">${x >= 0 ? '▲' : '▼'} ${nf(Math.abs(x))}${unit} geçen aya göre</span>`;
  };
  // Spor dağılımı: farklı birimler (km/set/tekrar) kıyaslanmaz; çubuk = seans sayısı (her seans aynı XP).
  const sess = {};
  for (const [k, d] of Object.entries(S.data.days)) if (k.startsWith(mk)) for (const e of d.sport || []) sess[e.cat] = (sess[e.cat] || 0) + 1;
  const sportRows = S.data.sportCats.filter((c) => m.sport[c.id]).map((c) => ({ c, v: m.sport[c.id], n: sess[c.id] || 0 })).sort((a, b) => b.n - a.n);
  const smax = Math.max(1, ...sportRows.map((x) => x.n));
  const top = sportRows[0];
  const hl = [];
  if (m.best) hl.push(`Ayın en uzun serisi: ${m.best} gün`);
  if (m.books) hl.push(`${m.books} kitap bitti`);
  if (top) hl.push(`En çok: ${top.c.label} · ${top.n} seans`);
  if (m.goals) hl.push(`Yatırım planı ${m.planHit} / ${m.goals} hedefte tuttu`);
  if (m.challenges) hl.push(`${m.challenges} meydan okuma tamamlandı (2× XP)`);
  if (m.badges) hl.push(`${m.badges} rozet kazanıldı`);
  const colors = ['orange', 'blue', 'accent'];
  return `
  <div class="row between wrap gap16 center sum-head">
    <h1 class="h1">Aylık özet</h1>
    <div class="row gap8 center sum-tools">
      <div class="row gap8 center month-nav">
        <button class="icon-btn lg" data-action="month" data-delta="-1" aria-label="Önceki ay">‹</button>
        <span class="month-name">${monLabel(mk, true)}</span>
        <button class="icon-btn lg" data-action="month" data-delta="1" aria-label="Sonraki ay" ${mk >= cur ? 'disabled' : ''}>›</button>
      </div>
      <div class="row gap8 center sum-actions">
        <button class="btn accent-bg" data-action="story">Instagram kartı</button>
        <a class="btn violet-bg" href="#/yil/${mk.slice(0, 4)}">${mk.slice(0, 4)} Wrapped</a>
      </div>
    </div>
  </div>
  <section class="card report col gap24">
    <div class="row between wrap gap20 start">
      <div class="col gap8"><span class="pix muted xs">RAPOR KARTI</span><h2 class="display">${monLabel(mk, true)}</h2><span class="muted">${mk === cur ? `Ay devam ediyor · ${m.days} gün` : 'Ay tamamlandı'}</span></div>
      <div class="row gap16 center"><div class="col end gap4"><span class="muted small">Ay notu</span><span class="muted small">Aktif gün oranı %${ratio}</span>${gradeHint ? `<span class="grade-hint xs">${gradeHint}</span>` : ''}</div><span class="grade ${gc}">${grade}</span></div>
    </div>
    <div class="grid4">
      ${tile('Aktif gün', `${m.active} / ${m.days}`, '', delta(m.active, p.active))}
      ${tile('En uzun seri', `${m.best} gün`, 'orange', delta(m.best, p.best, ' gün'))}
      ${tile('Kazanılan XP', nf(m.xp, 0), 'accent', delta(m.xp, p.xp))}
      ${tile('Spor günü', m.sportDays, 'orange', delta(m.sportDays, p.sportDays))}
      ${tile('Okuma günü', m.readDays, 'blue', `<span class="muted xs">${nf(m.pages, 0)} sayfa · Kindle %${nf(m.readPct)}</span>`)}
      ${tile('Biten kitap', m.books, 'blue', delta(m.books, p.books))}
      ${tile('Yatırım', `${money('TRY', m.invest.TRY)} · ${money('USD', m.invest.USD)}`, '', `<span class="muted xs">Plan tutan hedef: ${m.planHit} / ${m.goals}</span>`)}
      ${tile('Kazanılan rozet', m.badges, 'gold', delta(m.badges, p.badges))}
    </div>
    <div class="row wrap gap20">
      <div class="grow2 col gap10">
        <div class="row between baseline"><h3 class="h4">Spor dağılımı</h3><span class="muted xs">seans sayısına göre</span></div>
        ${sportRows.map(({ c, v, n }) => `<div class="row gap12 center small"><span class="w90 muted">${esc(c.label)}</span><div class="bar grow" title="${n} seans · +${n * S.data.settings.sportXp} XP"><div style="width:${Math.round((n / smax) * 100)}%;background:#FF9F43"></div></div><span class="sp-val right"><strong>${n} seans</strong> <span class="muted">· ${nf(v)} ${esc(c.unit)}</span></span></div>`).join('') || '<span class="muted small">Bu ay spor kaydı yok.</span>'}
      </div>
      <div class="grow1 col gap10">
        <h3 class="h4">Öne çıkanlar</h3>
        ${hl.map((t, i) => `<div class="hl"><span class="${colors[i % 3]}">${icon('star', 16)}</span><span>${esc(t)}</span></div>`).join('') || '<span class="muted small">Bu ay henüz kayıt yok.</span>'}
      </div>
    </div>
  </section>
  ${statSection(mk)}
  ${insightSection()}`;
}

// Kişisel desenler (son 90 gün, bugün hariç); seçili aydan bağımsız.
function insightSection() {
  const ins = insights(S.data, today(), 90);
  const bold = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const head = `<div class="row between baseline wrap gap8"><h2 class="h3">İçgörüler</h2><span class="muted xs">Son ${ins.days} gün · bugün hariç</span></div>`;
  if (ins.need) {
    return `<section class="card col gap12">${head}<div class="empty">Desenleri çıkarmak için <strong>${ins.need} gün</strong> daha veri gerekiyor (en az ${INSIGHT_MIN_DAYS} gün).</div></section>`;
  }
  const max = Math.max(1, ...ins.week.map((w) => w.rate));
  return `<section class="card col gap16">${head}
    <div class="row wrap gap20 stretch">
      <div class="grow2 col gap10">
        ${ins.items.map((it) => `<div class="ins"><span class="ins-ic ${it.tone}">${icon(it.icon, 18)}</span><div class="col gap4"><span>${bold(it.text)}</span><span class="muted xs">${esc(it.sub)}</span></div></div>`).join('') || '<span class="muted small">Henüz belirgin bir desen yok. Veri biriktikçe burada çıkacak.</span>'}
      </div>
      <div class="grow1 col gap10 ins-week">
        <div class="row between baseline"><h3 class="h4">Haftanın günleri</h3><span class="muted xs">aktif gün oranı</span></div>
        <div class="bars sm">${ins.week.map((w) => `<div class="bar-col" title="${esc(`${w.name}: %${w.rate} aktif · ort. ${nf(w.avg)} işlem · ${w.n} gün`)}"><span class="xs ${w.best ? 'accent' : w.worst ? 'red' : 'muted'}">%${w.rate}</span><div class="bar-v" style="height:${Math.max(3, Math.round((w.rate / max) * 110))}px;background:${w.best ? 'var(--accent)' : w.worst ? 'var(--red)' : 'var(--line2)'}"></div></div>`).join('')}</div>
        <div class="ins-days">${ins.week.map((w) => `<span class="xs ${w.best || w.worst ? '' : 'muted'}">${w.short}</span>`).join('')}</div>
      </div>
    </div>
  </section>`;
}

// ---------- Dinlenme günü ----------
function restBanner(key) {
  if (!isRest(S.data.days[key])) return '';
  return `<div class="rest-banner" role="status"><span class="rest-ic">${icon('moon', 26)}</span><span class="grow"><span class="pix xs rest-t">DİNLENME / İYİLEŞME GÜNÜ</span><br><span class="small">Bugün XP yok ama serin de bozulmaz. Dinlenmek de oyunun parçası.</span></span>${editable() ? '<button class="btn sm" data-action="rest">Geri al</button>' : ''}</div>`;
}

// ---------- Pazar muhasebesi (haftalık sihirbaz) ----------
// Pazar 17:00'den sonra gelecek hafta, Pazartesi–Salı içinde bulunulan hafta planlanmadıysa bant çıkar.
function reviewTarget() {
  const t = today(), wd = (parseKey(t).getDay() + 6) % 7;
  if (wd === 6 && new Date().getHours() >= 17) return addDays(t, 1);
  if (wd <= 1) return weekStart(t);
  return null;
}
function reviewBanner() {
  const wk = reviewTarget();
  if (!wk || !editable() || S.data.weeks[wk]) return '';
  return `<div class="rev-banner" role="status"><span class="rev-ic">${icon('chart', 24)}</span><span class="grow"><span class="pix xs accent">PAZAR MUHASEBESİ</span><br><span class="small">Geçen haftaya bak, yeni haftanın temposunu ve odak statını seç.</span></span><button class="btn accent-bg sm" data-action="review">Başla</button></div>`;
}
function reviewOpen(wk = reviewTarget() || addDays(weekStart(today()), 7)) {
  const prevWs = addDays(wk, -7);
  const cur = S.data.weeks[wk] || {};
  const R = { step: 1, wk, min: Number(cur.min) || S.data.settings.minActionsForDay, focus: cur.focus || null };
  const rows = Array.from({ length: 7 }, (_, i) => { const k = addDays(prevWs, i); const d = S.data.days[k]; return { k, xp: dayXp(S.data, d, k), act: dayActions(S.data, d), rest: isRest(d), future: k > today() }; });
  const real = rows.filter((r) => !r.future && !r.rest);
  const best = real.length ? real.reduce((a, r) => (r.xp > a.xp ? r : a)) : null;
  const worst = real.length ? real.reduce((a, r) => (r.act < a.act || (r.act === a.act && r.xp < a.xp) ? r : a)) : null;
  const maxXp = Math.max(1, ...rows.map((r) => r.xp));
  const ins = insights(S.data, today(), 90).items.slice(0, 2);
  const bold = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const wkLabel = (k) => `${fmtDay(k, { day: 'numeric', month: 'short' })} – ${fmtDay(addDays(k, 6), { day: 'numeric', month: 'short' })}`;
  const el = document.createElement('div');
  el.className = 'lvup rev';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Pazar muhasebesi');
  const base = S.data.settings.minActionsForDay;
  const steps = {
    1: () => `<span class="pix xs muted">ADIM 1 / 3 · GEÇEN HAFTA</span><h2 class="h2">${esc(wkLabel(prevWs))}</h2>
      <div class="rev-week">${rows.map((r) => `<div class="rev-day ${r === best ? 'best' : r === worst ? 'worst' : ''} ${r.rest ? 'rest' : ''}" title="${esc(fmtDay(r.k))}: ${r.rest ? 'dinlenme' : `${r.act} işlem · ${r.xp} XP`}"><span class="xs muted">${r.future ? '' : r.rest ? '☾' : r.xp}</span><div class="bar-v" style="height:${r.future ? 0 : Math.max(4, Math.round((r.xp / maxXp) * 90))}px"></div><span class="xs">${fmtDay(r.k, { weekday: 'short' })}</span></div>`).join('')}</div>
      <div class="col gap8">
        ${best ? `<div class="ins"><span class="ins-ic accent">${icon('star', 18)}</span><span>En iyi gün <strong>${esc(fmtDay(best.k, { weekday: 'long' }))}</strong> · ${best.xp} XP, ${best.act} işlem</span></div>` : ''}
        ${worst && worst !== best ? `<div class="ins"><span class="ins-ic red">${icon('undo', 18)}</span><span>En zayıf gün <strong>${esc(fmtDay(worst.k, { weekday: 'long' }))}</strong> · ${worst.act} işlem</span></div>` : ''}
        ${ins.map((it) => `<div class="ins"><span class="ins-ic ${it.tone}">${icon(it.icon, 18)}</span><span>${bold(it.text)}</span></div>`).join('')}
      </div>`,
    2: () => `<span class="pix xs muted">ADIM 2 / 3 · YENİ HAFTANIN TEMPOSU</span><h2 class="h2">${esc(wkLabel(wk))}</h2>
      <span class="muted small">Günü "tamam" saymak için en az kaç işlem? Yoğun haftada esnet, seri baskısı azalsın.</span>
      <div class="rev-opts">${[[Math.max(1, base - 1), 'Yoğun hafta', 'İş/hayat dolu, minimumu düşür'], [base, 'Normal', 'Her zamanki tempo'], [base + 1, 'Güçlü hafta', 'Enerjin yüksek, çıtayı kaldır']]
        .filter((x, i, a) => a.findIndex((y) => y[0] === x[0]) === i).map(([v, t, d]) => `<button type="button" class="rev-opt ${R.min === v ? 'on' : ''}" data-min="${v}"><span class="display-s">${v}</span><strong>${t}</strong><span class="muted xs">${d} · ${v} işlem/gün</span></button>`).join('')}</div>`,
    3: () => `<span class="pix xs muted">ADIM 3 / 3 · ODAK STATI</span><h2 class="h2">Bu haftanın odağı</h2>
      <span class="muted small">Seçtiğin stat bu hafta <strong>${nf(FOCUS_MULT, 2)}×</strong> XP kazandırır.</span>
      <div class="rev-opts">${[['STR', 'gym', 'var(--orange)', 'Spor kayıtları'], ['INT', 'book', 'var(--blue)', 'Okuma görevi ve sayfalar'], ['CRT', 'pad', 'var(--pink, #FF6FB5)', 'Günlük görevler, Sınır Muhafızı, kişisel üretim']]
        .map(([k, ic, c, d]) => `<button type="button" class="rev-opt ${R.focus === k ? 'on' : ''}" data-focus="${k}" style="--c:${c}"><span style="color:${c}">${icon(ic, 26)}</span><strong class="pix xs">${k}</strong><span class="muted xs">${d}</span></button>`).join('')}</div>`
  };
  const draw = () => {
    el.innerHTML = `<div class="lvup-box rev-box">${steps[R.step]()}
      <div class="row between center gap12 rev-nav"><button type="button" class="btn" data-r="${R.step === 1 ? 'close' : 'back'}">${R.step === 1 ? 'Kapat' : '‹ Geri'}</button>
      <span class="rev-dots">${[1, 2, 3].map((n) => `<i class="${n === R.step ? 'on' : ''}"></i>`).join('')}</span>
      <button type="button" class="btn accent-bg" data-r="${R.step === 3 ? 'save' : 'next'}" ${R.step === 3 && !R.focus ? 'disabled' : ''}>${R.step === 3 ? 'Haftayı başlat' : 'İleri ›'}</button></div></div>`;
    el.querySelector('[data-r="next"], [data-r="save"]')?.focus();
  };
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 300); };
  el.addEventListener('click', (e) => {
    if (e.target === el) return close();
    const o = e.target.closest('[data-min], [data-focus]');
    if (o) { if (o.dataset.min) R.min = Number(o.dataset.min); else R.focus = o.dataset.focus; SFX.pip(); draw(); return; }
    const b = e.target.closest('[data-r]');
    if (!b) return;
    const r = b.dataset.r;
    if (r === 'close') close();
    else if (r === 'back') { R.step -= 1; draw(); }
    else if (r === 'next') { R.step += 1; draw(); }
    else if (r === 'save' && R.focus) {
      const before = snapshot();
      S.data.weeks[R.wk] = { min: R.min, focus: R.focus, at: today() };
      commit(`pazar muhasebesi ${R.wk}: min ${R.min}, odak ${R.focus}`);
      close();
      toast({ kind: 'challenge', art: starSvg(64, 'blue'), title: 'HAFTA<br>PLANLANDI!', sub: `Odak <strong>${R.focus} ${nf(FOCUS_MULT, 2)}×</strong> · en az ${R.min} işlem/gün`, sound: SFX.challenge });
      afterChange(before);
    }
  });
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  document.body.appendChild(el);
  draw();
}

// ---------- Sezon boss'u ----------
const BOSS = ['...K........K...', '..KHK......KHK..', '..KHHK....KHHK..', '...KHBKKKKBHK...', '..KBBBBBBBBBBK..', '.KBBBBBBBBBBBBK.',
  '.KBWWWBBBBWWWBK.', 'KBBWPWBBBBWPWBBK', 'KBBWWWBBBBWWWBBK', 'KBBBBBBBBBBBBBBK', 'KBBKTKTKTKTKTBBK', 'KBBKKKKKKKKKKBBK',
  '.KBBBBBBBBBBBBK.', '.KDBBBBBBBBBBDK.', '..KDDKKDDKKDDK..', '...KK..KK..KK...'];
const bossSvg = (b, size = 96, dead = false) => pixelSvg(BOSS, dead ? { K: '#14101F', B: '#5A6080', D: '#3A4062', H: '#9AA0C3', W: '#C7CCDD', P: '#14101F', T: '#C7CCDD' } : { K: '#14101F', B: b.B, D: b.D, H: b.H, W: '#FFFFFF', P: '#14101F', T: '#FFFFFF' }, size);
const fmtSeason = (id) => `${id.slice(0, 4)} Q${id.slice(6)}`;
const seasonNum = (g, v) => (g.money ? money(g.money, v) : `${nf(v, g.k === 'km' ? 1 : 0)} ${g.unit}`);
function bossCard() {
  const sp = seasonProgress(S.data, seasonOf(today()), today());
  if (!sp.goals.length) {
    return `<a class="card col gap8 link-card boss-mini" href="#/sezon"><span class="label">Sezon ${fmtSeason(sp.id)}</span><div class="row gap12 center">${bossSvg(sp.boss, 44)}<span class="small">Bu sezonun boss'u <strong>${esc(sp.boss.name)}</strong> seni bekliyor. Hedef koy ›</span></div></a>`;
  }
  return `<a class="card col gap10 link-card boss-mini ${sp.done ? 'dead' : ''}" href="#/sezon">
    <div class="row between baseline"><span class="label">${fmtSeason(sp.id)} Boss</span><span class="muted xs">${sp.done ? 'YENİLDİ' : `${sp.left} gün kaldı`}</span></div>
    <div class="row gap12 center">${bossSvg(sp.boss, 48, sp.done)}<div class="col gap6 grow"><strong>${esc(sp.boss.name)}</strong><div class="bar hp"><div style="width:${sp.hp}%"></div></div><span class="muted xs">HP %${sp.hp} · ${sp.goals.filter((g) => g.pct >= 100).length} / ${sp.goals.length} hedef</span></div></div>
  </a>`;
}
function seasonForm(sp) {
  const g = sp.sz?.goals || {};
  const picked = Object.keys(g).length ? g : { books: 3, investTRY: 225000, active: 45 };
  return `<form class="col gap12" data-form="season">
    <input type="hidden" name="id" value="${sp.id}">
    <span class="muted small">Sezon sonuna kadar yenmen gereken hedefleri seç (en az 1). Hepsi %100 olunca boss yenilir.</span>
    <div class="season-goals">${Object.entries(SEASON_METRICS).map(([k, m]) => `<label class="sg-row ${picked[k] ? 'on' : ''}"><input type="checkbox" name="on_${k}" ${picked[k] ? 'checked' : ''}><span class="sg-ic">${icon(m.icon, 16)}</span><span class="grow">${m.label}</span><input class="sg-in" type="number" min="1" name="t_${k}" value="${picked[k] || m.def}" aria-label="${m.label} hedefi"><span class="muted xs w40">${m.money ? '' : m.unit}</span></label>`).join('')}</div>
    <label>Sezon ödülü (yenince kendine ne alacaksın?)<input name="reward" maxlength="80" value="${esc(sp.sz?.reward || '')}" placeholder="Örn. Yeni ekran kartı, kısa bir kaçamak"></label>
    <div class="row end gap8">${sp.goals.length ? '<button type="button" class="btn" data-action="seasonedit">Vazgeç</button>' : ''}<button class="btn accent-bg" type="submit">Boss'a meydan oku</button></div>
  </form>`;
}
function pageSeason(st) {
  const id = seasonOf(today());
  const sp = seasonProgress(S.data, id, today());
  const editing = S.seasonEdit || !sp.goals.length;
  const nextId = seasonOf(addDays(sp.to, 1));
  const past = Object.keys(S.data.seasons).filter((k) => k < id).sort().reverse().map((k) => seasonProgress(S.data, k, today()));
  const wk = weekStart(today()), plan = S.data.weeks[wk];
  return `
  ${readonlyBanner()}
  ${pageTitle('Sezon', 'Her 3 ay bir sezon. Sezon sonuna tek büyük hedef koy, boss\'u yen, ödülünü hak et.')}
  <section class="card col gap20 arena ${sp.done ? 'dead' : ''}">
    <div class="row between wrap gap12 center"><span class="pix xs muted">SEZON ${fmtSeason(id)} · ${esc(fmtDay(sp.from, { day: 'numeric', month: 'short' }))} – ${esc(fmtDay(sp.to, { day: 'numeric', month: 'short' }))}</span><span class="muted small">${sp.passed} / ${sp.total} gün · ${sp.left} gün kaldı</span></div>
    <div class="row wrap gap24 center arena-row">
      <div class="col center gap10 boss-wrap"><div class="boss-art ${sp.done ? 'dead' : ''}">${bossSvg(sp.boss, 144, sp.done)}</div><span class="pix boss-name">${esc(sp.boss.name)}</span>
        ${sp.goals.length ? `<div class="bar hp big"><div style="width:${sp.hp}%"></div></div><span class="pix xs ${sp.done ? 'accent' : 'red'}">${sp.done ? 'YENİLDİ!' : `HP %${sp.hp}`}</span>` : ''}</div>
      <div class="col gap12 grow">
        ${editing ? (editable() ? seasonForm(sp) : '<span class="muted">Bu sezon için hedef yok.</span>') : `
          ${sp.goals.map((g) => `<div class="col gap6"><div class="row between small gap8"><span class="row gap8 center"><span class="sg-ic">${icon(g.icon, 16)}</span>${g.label}</span><span class="${g.pct >= 100 ? 'accent' : 'muted'}">${seasonNum(g, g.cur)} / ${seasonNum(g, g.target)}${g.pct >= 100 ? ' ✓' : ''}</span></div><div class="bar ${g.pct >= 100 ? '' : 'gold'}"><div style="width:${g.pct}%"></div></div></div>`).join('')}
          <div class="reward-box ${sp.done ? 'ready' : ''}"><span class="gold">${icon('gift', 20)}</span><div class="col gap2 grow"><span class="muted xs">SEZON ÖDÜLÜ</span><strong>${esc(sp.sz.reward || 'Ödül belirlenmedi')}</strong></div>
            ${sp.done && !sp.sz.claimed && editable() ? '<button class="btn gold-bg sm" data-action="seasonclaim">Ödülümü aldım</button>' : sp.sz.claimed ? `<span class="muted xs">Alındı · ${esc(shortDay(sp.sz.claimed))}</span>` : ''}</div>
          ${editable() && !sp.done ? '<div class="row end"><button class="btn sm" data-action="seasonedit">Hedefleri düzenle</button></div>' : ''}`}
      </div>
    </div>
  </section>
  <div class="row wrap gap20 stretch">
    <section class="card grow1 col gap12">
      <h2 class="h3">Bu hafta</h2>
      ${plan ? `<div class="row gap16 wrap"><div class="col gap2"><span class="muted xs">Odak</span><strong class="pix xs">${plan.focus} ${nf(FOCUS_MULT, 2)}×</strong><span class="muted xs">${esc(FOCUS[plan.focus] || '')}</span></div><div class="col gap2"><span class="muted xs">En az işlem</span><strong>${plan.min} / gün</strong></div></div>` : `<span class="muted small">Bu hafta için plan yok (en az ${S.data.settings.minActionsForDay} işlem, odak yok).</span>`}
      ${editable() ? `<button class="btn sm" data-action="review" data-wk="${wk}">${plan ? 'Haftayı yeniden planla' : 'Pazar muhasebesini aç'}</button>` : ''}
    </section>
    <section class="card grow1 col gap8">
      <h2 class="h3">Geçmiş sezonlar</h2>
      ${past.map((p) => `<div class="list-row">${bossSvg(p.boss, 28, p.done)}<span class="grow">${fmtSeason(p.id)} · ${esc(p.boss.name)}${p.sz?.reward ? ` <span class="muted">· ${esc(p.sz.reward)}</span>` : ''}</span><span class="xs ${p.done ? 'accent' : 'red'}">${p.done ? 'Yenildi' : `Kaçtı · HP %${p.hp}`}</span></div>`).join('') || '<span class="muted small">Henüz geçmiş sezon yok.</span>'}
      <span class="muted xs">Sıradaki: ${fmtSeason(nextId)} · ${esc(BOSSES[Number(nextId.slice(6)) - 1].name)}</span>
    </section>
  </div>`;
}
// Commit sırasında: sezon hedefleri tamamlandıysa boss yenilir (kalıcı tarih) ve kutlanır.
function syncSeason() {
  if (!S.data || !editable()) return false;
  const id = seasonOf(today());
  const sz = S.data.seasons[id];
  if (!sz || sz.defeated) return false;
  const sp = seasonProgress(S.data, id, today());
  if (!sp.done) return false;
  sz.defeated = today();
  setTimeout(() => {
    const el = document.createElement('div');
    el.className = 'lvup';
    el.setAttribute('role', 'dialog');
    el.innerHTML = `<div class="lvup-box boss-box"><span class="pix lvup-t">BOSS YENİLDİ!</span><div class="boss-art dead shake">${bossSvg(sp.boss, 120, true)}</div><span class="pix lvup-n">${esc(sp.boss.name)}</span><span>${fmtSeason(id)} sezonunu kazandın.${sz.reward ? ` Ödülün: <strong class="gold">${esc(sz.reward)}</strong>` : ''}</span><button class="btn gold-bg" type="button">Zafer!</button></div>`;
    document.body.appendChild(el);
    const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 300); };
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('button')) close(); });
    SFX.levelup(); confetti(); setTimeout(() => confetti(), 900);
  }, 700);
  return true;
}

// ---------- Yıl özeti (Wrapped) ----------
const WRAP_SEEN = 'dq2.wrapSeen.';
// Aralık ve 1–15 Ocak'ta Bugün'de bir kez görünen bant (yıl sayfası açılınca kaybolur).
function wrappedBanner() {
  const t = today(), md = t.slice(5);
  const year = md >= '12-01' ? t.slice(0, 4) : md <= '01-15' ? String(Number(t.slice(0, 4)) - 1) : null;
  if (!year || !Object.keys(S.data.days).some((k) => k.startsWith(year))) return '';
  try { if (localStorage.getItem(WRAP_SEEN + year)) return ''; } catch { /* yok */ }
  return `<a class="wr-banner" href="#/yil/${year}"><span class="pix wr-banner-y">${year}</span><span class="grow"><span class="pix xs violet">YILIN ÖZETİ HAZIR</span><br><span class="small">Sayfalar, kilometreler, birikim ve seviyen tek sayfada.</span></span><span class="btn violet-bg sm">Aç ›</span></a>`;
}
// data-to: hedef sayı, data-dec: ondalık, data-pre/data-suf: ön/son ek. Görünür olunca sayılır.
const cu = (v, dec = 0, pre = '', suf = '') => `<span class="cu" data-to="${Number(v) || 0}" data-dec="${dec}" data-pre="${esc(pre)}" data-suf="${esc(suf)}">${esc(pre)}${nf(v, dec)}${esc(suf)}</span>`;
function wrappedFx() {
  try { localStorage.setItem(WRAP_SEEN + (location.hash.split('/')[2] || today().slice(0, 4)), '1'); } catch { /* yok */ }
  const secs = [...app.querySelectorAll('.wr-sec, .wr-hero')];
  // Yeniden çizimde (ör. kayıt, tema) daha önce açılan bölümler animasyonsuz görünür kalsın.
  const key = location.hash;
  if (S.wrKey !== key) { S.wrKey = key; S.wrSeen = new Set(); }
  const run = (el) => {
    const idx = secs.indexOf(el);
    if (S.wrSeen.has(idx)) { el.classList.add('in', 'now'); return; }
    S.wrSeen.add(idx);
    el.classList.add('in');
    el.querySelectorAll('.cu').forEach((c) => {
      const to = Number(c.dataset.to), dec = Number(c.dataset.dec), pre = c.dataset.pre, suf = c.dataset.suf;
      if (reduceMotion() || !to) return;
      const t0 = performance.now(), dur = 1400;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        c.textContent = pre + nf(to * e, dec) + suf;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };
  if (!('IntersectionObserver' in window) || reduceMotion()) { secs.forEach((el) => el.classList.add('in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: 0.25 });
  secs.forEach((el, i) => { if (S.wrSeen.has(i)) run(el); else io.observe(el); });
}
function pageWrapped() {
  const years = yearsWithData(S.data, today());
  const req = location.hash.split('/')[2];
  const year = years.includes(req) ? req : today().slice(0, 4);
  const y = yearStats(S.data, year, today());
  const cls = charClass(y.stats);
  const totStat = Math.max(1, y.stats.STR + y.stats.INT + y.stats.WIS);
  const sec = (n, tone, label, body) => `<section class="wr-sec t-${tone}"><span class="pix wr-k">${String(n).padStart(2, '0')} · ${label}</span>${body}</section>`;
  const catMax = Math.max(1, ...y.cats.map((c) => c.sessions));
  const fav = y.cats[0] ? cat(y.cats[0].id) : null;
  const monMax = Math.max(1, ...y.months.map((m) => m.active));
  const medals = y.badges.map((id) => { const [fid, t] = id.split(':'); const f = BADGE_FAMILIES.find((x) => x.id === fid); const i = f ? f.steps.indexOf(Number(t)) : -1; return f && i >= 0 ? { f, i, label: f.fmt(Number(t)) } : null; })
    .filter(Boolean).sort((a, b) => b.i - a.i).slice(0, 14);
  const hasInvest = y.invest.TRY || y.invest.USD;
  const ratio = Math.round((y.active / Math.max(1, y.days)) * 100);
  return `
  <div class="wr">
    <section class="wr-hero">
      <span class="pix wr-k">DAILY QUEST · YILIN ÖZETİ</span>
      <h1 class="pix wr-year">${year}</h1>
      <p class="wr-lead">${y.days} günün <strong>${y.active}</strong> günü aktif geçti · %${ratio}</p>
      ${y.partial ? `<span class="muted small">Yıl devam ediyor · ${esc(fmtDay(y.to, { day: 'numeric', month: 'long' }))} itibarıyla</span>` : ''}
      ${years.length > 1 ? `<div class="row gap8 wrap center">${years.map((yy) => `<a class="chip ${yy === year ? 'on' : ''}" href="#/yil/${yy}">${yy}</a>`).join('')}</div>` : ''}
      <span class="wr-down" aria-hidden="true">▼</span>
    </section>

    ${sec(1, 'violet', 'KARAKTER', `
      <div class="wr-big">${prestigeStars(y.prestige, 26)}<span class="pix wr-lv">LV ${cu(y.level)}</span></div>
      <p class="wr-sub">Bu yıl ${cu(y.xp, 0, '', ' XP')} kazandın${y.prestiges.length ? ` · ${y.prestiges.length} kez yeniden doğdun (${fmtMult(y.xpMult)})` : ''}.</p>
      <div class="wr-class" style="color:${cls.c}">${icon(cls.icon, 22)}<span class="pix">${esc(cls.name)}</span></div>
      <div class="wr-stats">${STATS.map(([k, n, , c]) => `<div class="col gap6"><div class="row between small"><span><strong>${k}</strong> <span class="muted">${n}</span></span><span>${nf(y.stats[k], 0)} XP</span></div><div class="bar"><div style="width:${Math.round((y.stats[k] / totStat) * 100)}%;background:${c}"></div></div></div>`).join('')}</div>`)}

    ${sec(2, 'blue', 'OKUMA', `
      <div class="wr-big"><span class="wr-num">${cu(y.pages)}</span><span class="wr-unit">sayfa</span></div>
      <p class="wr-sub">${y.readPct ? `Kindle'da ayrıca toplam %${nf(y.readPct, 0)} ilerleme · ` : ''}${y.readDays} okuma günü · <strong>${y.books.length} kitap</strong> bitti</p>
      ${y.books.length ? `<div class="wr-shelf">${y.books.map((b, i) => `<div class="wr-book" style="--i:${i}">${coverBox(b, 'wr-cover')}<span class="xs">${esc(b.title)}</span>${b.rating ? `<span class="xs gold">${'★'.repeat(b.rating)}</span>` : ''}</div>`).join('')}</div>` : '<span class="muted small">Bu yıl bitirilen kitap yok.</span>'}`)}

    ${sec(3, 'orange', 'SPOR', `
      <div class="wr-big"><span class="wr-num">${cu(y.km, 1)}</span><span class="wr-unit">km</span></div>
      <p class="wr-sub">${y.sportDays} spor günü${fav ? ` · favorin <strong>${esc(fav.label)}</strong> (${y.cats[0].sessions} seans)` : ''}</p>
      <div class="wr-cats">${y.cats.slice(0, 6).map((c) => { const cc = cat(c.id); return `<div class="row gap12 center small"><span class="w120">${esc(cc.label)}</span><div class="bar grow"><div style="width:${Math.round((c.sessions / catMax) * 100)}%;background:var(--orange)"></div></div><span class="w120 right muted">${nf(c.total)} ${esc(cc.unit)}</span></div>`; }).join('') || '<span class="muted small">Bu yıl spor kaydı yok.</span>'}</div>`)}

    ${sec(4, 'gold', 'YATIRIM', hasInvest ? `
      <div class="wr-big wrap">${y.invest.TRY ? `<span class="wr-num">${cu(y.invest.TRY, 0, '₺')}</span>` : ''}${y.invest.USD ? `<span class="wr-num">${cu(y.invest.USD, 0, '$')}</span>` : ''}</div>
      <p class="wr-sub">bu yıl kenara koydun · yıl sonu toplam birikim <strong>${[y.saved.TRY ? money('TRY', y.saved.TRY) : '', y.saved.USD ? money('USD', y.saved.USD) : ''].filter(Boolean).join(' · ')}</strong></p>
      ${y.planMonths ? `<p class="wr-sub">Aylık plan <strong>${y.planHit} / ${y.planMonths}</strong> kez tuttu.</p>` : ''}` : '<p class="wr-sub muted">Bu yıl yatırım girişi yok.</p>')}

    ${sec(5, 'accent', 'RİTİM', `
      <div class="wr-big"><span class="wr-num">${cu(y.best)}</span><span class="wr-unit">gün</span></div>
      <p class="wr-sub">en uzun serin${y.bestMonth ? ` · en güçlü ay <strong>${MONTH_FULL[Number(y.bestMonth.mk.slice(5)) - 1]}</strong>` : ''}${y.bestWd ? ` · en verimli gün <strong>${['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'][y.bestWd.i]}</strong>` : ''}</p>
      <div class="bars sm wr-months">${y.months.map((m) => `<div class="bar-col" title="${esc(`${monLabel(m.mk, true)}: ${m.active} aktif gün · ${nf(m.xp, 0)} XP`)}"><span class="muted xs">${m.active || ''}</span><div class="bar-v" style="height:${Math.max(3, Math.round((m.active / monMax) * 120))}px;background:${y.bestMonth && m.mk === y.bestMonth.mk ? '#B8FF3C' : '#2E3452'}"></div><span class="xs muted">${MON[Number(m.mk.slice(5)) - 1]}</span></div>`).join('')}</div>`)}

    ${sec(6, 'pink', 'ANLAR', `
      <div class="wr-tiles">
        ${y.topDay && y.topDay.xp ? `<div class="wr-tile"><span class="muted xs">En iyi gün</span><strong class="wr-tv">${esc(fmtDay(y.topDay.key, { day: 'numeric', month: 'long' }))}</strong><span class="xs">${nf(y.topDay.xp, 0)} XP · ${y.topDay.actions} işlem</span></div>` : ''}
        <div class="wr-tile"><span class="muted xs">Meydan okuma</span><strong class="wr-tv">${cu(y.challenges)}</strong><span class="xs">tamamlandı (2× XP)</span></div>
        <div class="wr-tile"><span class="muted xs">Combo günü</span><strong class="wr-tv">${cu(y.combos)}</strong><span class="xs">spor + okuma aynı gün</span></div>
        <div class="wr-tile"><span class="muted xs">Günlük görev</span><strong class="wr-tv">${cu(y.quests)}</strong><span class="xs">kez tamamlandı</span></div>
      </div>
      ${medals.length ? `<p class="wr-sub"><strong>${y.badges.length} rozet</strong> kazandın</p><div class="wr-medals">${medals.map((m, i) => `<span style="--i:${i}" title="${esc(`${m.f.name} · ${BADGE_TIERS[m.i]} — ${m.label}`)}">${medalSvg(m.f, m.i, 48, 'got')}</span>`).join('')}</div>` : ''}`)}

    <section class="wr-sec wr-outro">
      <span class="pix wr-k">SON</span>
      <h2 class="pix wr-bye">SIRADA ${Number(year) + 1} VAR</h2>
      <div class="row gap12 center wrap"><a class="btn violet-bg" href="#/ozet">Aylık özete dön</a><button class="btn" type="button" data-action="totop">Başa dön ▲</button></div>
    </section>
  </div>`;
}

// ---------- Yönetim ----------
function pageAdmin() {
  const c = S.cfg;
  const s = S.data.settings;
  const rules = [
    ['minActionsForDay', 'Günü "tamam" saymak için en az işlem'], ['freezeEvery', 'Freeze kazanımı (her N gün seri)'], ['freezeMax', 'En fazla freeze hakkı'],
    ['levelStep', 'Level eşiği (LV × N XP)'], ['dayEndHour', 'Gün bitiş saati (0–6)'], ['readMinPages', 'Okuma görevi: en az sayfa (kitap)'], ['kindleSecPerPage', 'Kindle: 1 sayfa okuma süresi (sn)'], ['kindleSecPerPct', 'Kindle: %1 okuma süresi, sayfa sayısı yoksa (sn)'], ['kindleDailyMin', 'Kindle: günlük okuma süresi (dk)'], ['readMinPercent', 'Okuma görevi: en az % (Kindle)'],
    ['sportXp', 'Spor kaydı XP'], ['bookXp', 'Biten kitap XP'], ['planXp', 'Yatırım planı tutunca XP'], ['yearlyBookGoal', 'Yıllık kitap hedefi'],
    ['weeklySportDays', 'Haftalık görev: spor günü'], ['weeklyReadDays', 'Haftalık görev: okuma günü'], ['weeklyBonusXp', 'Haftalık görev bonus XP'],
    ['prestigeLevel', 'Prestige için gereken level'],
    ['workEndHour', 'Zaman Kalkanı: mesai bitiş saati (0–23)'], ['workEndMinute', 'Zaman Kalkanı: mesai bitiş dakikası (0–59)'], ['boundaryGraceMin', 'Zaman Kalkanı: tolerans (dk)'], ['prestigeBonusPct', 'Prestige başına kalıcı XP bonusu (%)']
  ];
  return `
  ${pageTitle('Yönetim', 'Kayıtların private veri reposundaki log.json dosyasına commit edilir.')}
  <div class="row wrap gap20 stretch">
    <form class="card grow1 col gap12" data-form="config">
      <h2 class="h3">GitHub bağlantısı</h2>
      <label>Veri reposu (kullanıcı/repo)<input name="repo" value="${esc(c.repo)}" required></label>
      <div class="grid2"><label>Branch<input name="branch" value="${esc(c.branch)}" required></label><label>Dosya<input name="path" value="${esc(c.path)}" required></label></div>
      <label>Fine-grained token (sadece veri reposu, Contents: read/write)<input name="token" type="password" value="${esc(c.token)}" placeholder="Tarayıcında saklanır, repoya yazılmaz" autocomplete="off"></label>
      <div class="row wrap gap12 center">
        <button class="btn accent-bg" type="submit">Kaydet ve yükle</button>
        <button class="btn ghost" type="button" data-action="test">Bağlantıyı test et</button>
        <span class="small muted" id="testmsg">${esc(S.testMsg)}</span>
      </div>
      ${c.token ? '<button class="btn link" type="button" data-action="logout">Token\'ı bu tarayıcıdan sil</button>' : ''}
    </form>
    ${editable() ? `<section class="card grow1 row wrap gap20 center">
      <div class="col gap10 grow">
        <h2 class="h3">Telefonu eşle</h2>
        <span class="muted small">Telefonun kamerasıyla QR'ı okut; açılan sayfa bağlantıyı kendiliğinden kurar, token yazman gerekmez.</span>
        <span class="muted xs">QR 10 dakika geçerli ve token'ı içerir: ekran görüntüsü alma, kimseye gösterme. 2 dakika sonra kendiliğinden gizlenir.</span>
        <div>${S.pairSvg ? '<button class="btn ghost" data-action="pairhide">QR\'ı gizle</button>' : '<button class="btn accent-bg" data-action="pair">QR oluştur</button>'}</div>
      </div>
      ${S.pairSvg ? `<div class="qr-box" role="img" aria-label="Eşleme QR kodu">${S.pairSvg}</div>` : ''}
    </section>` : ''}
  </div>
  <div class="row wrap gap20 stretch">
    <form class="card grow1 col" data-form="rules">
      <h2 class="h3 pb8">Kurallar</h2>
      ${rules.map(([k, l]) => `<label class="rule"><span>${l}</span><input type="number" name="${k}" value="${esc(s[k])}" min="0"></label>`).join('')}
      <div class="row end pt12"><button class="btn accent-bg" type="submit">Kuralları kaydet</button></div>
    </form>
    <section class="card grow1 col gap12">
      <h2 class="h3">Günlük görevler</h2>
      <span class="muted small">Spor ve okuma kendi bölümlerinde. Hedef sayı 1 ise görev tek dokunuşla işaretlenir; 2 ve üstüyse sayaçlı olur (ör. 8 bardak su). Sütunlar: hedef sayı · XP.</span>
      ${S.data.quests.map((q) => `<div class="list-row ${q.active === false ? 'off' : ''}"><span style="color:${esc(q.color)}">${icon(q.icon, 18)}</span><strong class="grow">${esc(q.title)}${(q.target || 1) > 1 ? ` <span class="muted small">· ${q.target} ${esc(q.unit || '')}</span>` : ''}${q.kind === 'boundary' ? ` <span class="muted small">· hafta içi ${String(S.data.settings.workEndHour).padStart(2, '0')}:${String(S.data.settings.workEndMinute).padStart(2, '0')} + ${S.data.settings.boundaryGraceMin} dk</span>` : ''}</strong><input class="xp-in" type="number" min="1" value="${q.target || 1}" data-change="questtarget" data-id="${esc(q.id)}" aria-label="Hedef sayı" title="Hedef sayı (1 = tek tık)"><input class="xp-in" type="number" min="0" value="${Number(q.xp) || 0}" data-change="questxp" data-id="${esc(q.id)}" aria-label="XP" title="XP"><button class="switch ${q.active !== false ? 'on' : ''}" role="switch" aria-checked="${q.active !== false}" aria-label="Aktif" data-action="questactive" data-id="${esc(q.id)}"><span></span></button><button class="x" data-action="delquest" data-id="${esc(q.id)}" aria-label="Görevi sil">×</button></div>`).join('')}
      <form class="form-row" data-form="addquest">
        <label>Görev<input name="title" required maxlength="40" placeholder="Örn. Meditasyon"></label>
        <label class="w90">XP<input name="xp" type="number" min="0" value="10" required></label>
        <label class="w90">Hedef sayı<input name="target" type="number" min="1" value="1" required></label>
        <label class="w120">Birim<input name="unit" maxlength="12" placeholder="bardak"></label>
        <label class="w120">İkon<select name="icon">${['star', 'drop', 'pad', 'cup', 'book', 'yoga'].map((i) => `<option>${i}</option>`).join('')}</select></label>
        <button class="btn ghost" type="submit">+ Ekle</button>
      </form>
      <h2 class="h3 pt12">Kutlama</h2>
      <span class="muted small">Günün görevi tamamlanınca sağdan kupa bildirimi gelir ve kısa bir ses çalar.</span>
      <div class="row wrap gap10 center"><button class="btn ghost" data-action="soundtoggle" aria-pressed="${soundOn()}">Ses: ${soundOn() ? 'Açık' : 'Kapalı'}</button><button class="btn ghost" data-action="celebrate">Kutlamayı dene</button></div>
      <h2 class="h3 pt12">Veri</h2>
      <span class="muted small">${Object.keys(S.data.days).length} gün kayıt · ${esc(c.repo)}</span>
      <div class="row wrap gap10"><button class="btn ghost" data-action="download">JSON indir</button><button class="btn ghost" data-action="reload">Yeniden yükle</button></div>
    </section>
  </div>`;
}

// ---------- render ----------
function render() {
  if (!S.data) return;
  const st = computeStats(S.data, today());
  const r = route();
  const pages = { bugun: pageToday, spor: pageSport, okuma: pageReading, yatirim: pageInvest, rozetler: pageBadges, yil: pageWrapped, sezon: pageSeason, ozet: pageSummary, yonetim: pageAdmin };
  const danger = dangerBanner(st);
  document.title = danger ? '⚠ Seri tehlikede · Daily Quest' : 'Daily Quest';
  app.innerHTML = `<div class="wrap-max col gap20">${header(st, r)}<div id="danger-slot">${danger}</div>${pages[r](st)}</div>`;
  if (r === 'okuma' || r === 'bugun') sampleCovers();
  if (r === 'yil') wrappedFx();
  hideChartTip();
  if (S.modal && r === 'yatirim') app.querySelector('.modal [data-autofocus]')?.focus();
  if (S.modal && r !== 'yatirim') S.modal = null;
}

function setQuestCount(q, value) {
  const key = curDay();
  const d = dayObj(key);
  const prev = questCount(q, d);
  const n = Math.max(0, Math.min(q.target * 2, value));
  if (n > prev) { S.pop = { id: q.id, from: prev, to: n }; SFX.pip(); }
  d.counts = { ...(d.counts || {}), [q.id]: n };
  const done = n >= q.target;
  d.quests = d.quests.filter((x) => x !== q.id);
  if (done) d.quests.push(q.id);
  if (!n) { delete d.counts[q.id]; if (!Object.keys(d.counts).length) delete d.counts; }
  cleanupDay(key);
  commit(`${q.title} ${key}: ${n}/${q.target}`, 800);
}

// ---------- olaylar ----------
const READ_ONLY_OK = new Set(['wkgo', 'totop', 'wireset', 'theme', 'story', 'storyshare', 'storydl', 'storyclose', 'soundtoggle', 'celebrate', 'day', 'goto', 'quickcat', 'quickamt', 'quickset', 'timercancel', 'sportsel', 'sportperiod', 'goalsel', 'month', 'test', 'logout', 'download', 'reload', 'pair', 'pairhide', 'goalmodal', 'modalclose', 'delgoalno', 'logall', 'logcancel']);

const actions = {
  rest() {
    const key = curDay();
    const d = dayObj(key);
    d.rest = !d.rest;
    if (!d.rest) delete d.rest;
    cleanupDay(key);
    if (d.rest) toast({ kind: 'challenge', art: `<span class="bnd-art">${icon('moon', 56)}</span>`, title: 'DİNLENME<br>GÜNÜ', sub: 'XP yok, seri korunuyor. <strong>İyi dinlen.</strong>', ms: 4000 });
    commit(`${d.rest ? 'dinlenme günü' : 'dinlenme kaldırıldı'} ${key}`);
  },
  review(el) { reviewOpen(el?.dataset?.wk || undefined); return Promise.resolve(); },
  seasonedit() { S.seasonEdit = !S.seasonEdit; render(); },
  seasonclaim() {
    const sz = S.data.seasons[seasonOf(today())];
    if (!sz) return;
    sz.claimed = today();
    commit(`sezon ödülü alındı: ${sz.reward || ''}`);
  },
  totop() { scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); },
  day(el) { const n = addDays(curDay(), Number(el.dataset.delta)); S.viewDay = n >= today() ? null : n; render(); },
  goto(el) { S.viewDay = el.dataset.key === today() ? null : el.dataset.key; location.hash = '#/bugun'; render(); scrollTo({ top: 0, behavior: 'smooth' }); },
  quickcat(el) { if (S.timer) return; S.quickCat = el.dataset.id; S.quickAmt = null; render(); },
  quickamt(el) { const c = cat(S.quickCat); S.quickAmt = Math.max(c.step, +(S.quickAmt + Number(el.dataset.delta) * c.step).toFixed(2)); render(); },
  quickset(el) { S.quickAmt = Number(el.dataset.v); render(); },
  addsport() {
    const v = num(document.querySelector('[data-quickin]')?.value ?? S.quickAmt);
    if (!(v > 0)) { setStatus('Miktarı kontrol et', 'warn'); return; }
    S.quickAmt = v;
    addSport(S.quickCat, v);
  },
  timerstart() { S.timer = { cat: S.quickCat, dur: S.quickAmt, start: Date.now() }; SFX.pip(); render(); timerLoop(); },
  timerstop() { const t = S.timer; if (t) timerFinish(Math.round(Math.min(t.dur, (Date.now() - t.start) / 1000))); return Promise.resolve(); }, // afterChange timerFinish'te
  timercancel() { clearInterval(timerTick); S.timer = null; render(); },
  delsport(el) {
    const key = el.dataset.day;
    const d = S.data.days[key];
    if (!d) return;
    d.sport.splice(Number(el.dataset.i), 1);
    cleanupDay(key);
    commit(`spor silindi ${key}`, 600);
  },
  readadd(el) { readProgress(S.data.books.find((b) => b.id === el.dataset.id), Number(el.dataset.delta), route() === 'bugun' ? curDay() : today()); },
  boundary() {
    const key = today();
    const b = boundaryState(S.data, key);
    if (b.state !== 'open') { render(); return; }
    const d = dayObj(key);
    if (!d.quests.includes(BOUNDARY_ID)) d.quests.push(BOUNDARY_ID);
    d.boundaryAt = hm(new Date());
    const q = S.data.quests.find((x) => x.id === BOUNDARY_ID);
    toast({ kind: 'boundary', art: `<span class="bnd-art">${icon('shield', 56)}</span>`, title: 'SINIR<br>MUHAFIZI!', sub: `Mesai ${d.boundaryAt} itibarıyla kapandı · <strong>+${Number(q?.xp) || 0} XP</strong>`, sound: SFX.challenge, ms: 4500 });
    commit(`sınır muhafızı ${key} ${d.boundaryAt}`);
  },
  prestigeask() { prestigeAsk(); },
  prestigedo() {
    const st = computeStats(S.data, today());
    const pi = prestigeInfo(S.data, st, today());
    if (!pi.eligible) return;
    S.data.prestige.push({ date: today(), level: st.level, xp: st.xp });
    commit(`prestige ${pi.count + 1}: LV ${st.level}`);
    prestigeCelebrate(pi.count + 1, pi.nextMult, st.level);
  },
  finishbook(el) {
    const b = S.data.books.find((x) => x.id === el.dataset.id);
    if (!b) return;
    b.status = 'done'; b.finished = today(); if (b.format !== 'kindle' && b.total) b.page = b.total; b.progress = 100;
    S.bookPop = b;
    commit(`kitap bitti: ${b.title}`);
  },
  delbook(el) {
    const b = S.data.books.find((x) => x.id === el.dataset.id);
    if (!b || !confirm(`"${b.title}" silinsin mi?`)) return;
    S.data.books = S.data.books.filter((x) => x !== b);
    commit(`kitap silindi: ${b.title}`);
  },
  rate(el) {
    const b = S.data.books.find((x) => x.id === el.dataset.id);
    if (!b) return;
    b.rating = Number(el.dataset.v);
    commit(`puan: ${b.title} ${b.rating}`, 800);
  },
  toggle(el) {
    const key = curDay();
    const d = dayObj(key);
    const id = el.dataset.id;
    d.quests = d.quests.includes(id) ? d.quests.filter((x) => x !== id) : [...d.quests, id];
    if (id === BOUNDARY_ID && !d.quests.includes(id)) delete d.boundaryAt;
    cleanupDay(key);
    commit(`görev ${key}`, 600);
  },
  qcount(el) {
    const q = S.data.quests.find((x) => x.id === el.dataset.id);
    if (!q) return;
    setQuestCount(q, questCount(q, S.data.days[curDay()]) + Number(el.dataset.delta));
  },
  qset(el) {
    const q = S.data.quests.find((x) => x.id === el.dataset.id);
    if (!q) return;
    const cur = questCount(q, S.data.days[curDay()]);
    const n = Number(el.dataset.n);
    setQuestCount(q, cur === n ? n - 1 : n);
  },
  sportsel(el) { S.sportSel = el.dataset.id; render(); },
  wireset(el) { delete S.whatIf[el.dataset.id]; render(); },
  sportperiod(el) { S.sportPeriod = el.dataset.id; render(); },
  wkgo(el) { if (el.dataset.period) S.sportPeriod = el.dataset.period; location.hash = el.dataset.href; },
  delcat(el) {
    const c = cat(el.dataset.id);
    if (!confirm(`"${c.label}" kategorisi silinsin mi? Geçmiş kayıtlar kalır.`)) return;
    S.data.sportCats = S.data.sportCats.filter((x) => x.id !== c.id);
    commit(`kategori silindi: ${c.label}`);
  },
  goalsel(el) { S.goalSel = el.dataset.id; S.logEdit = S.logDel = null; S.logAll = false; render(); },
  goalmodal(el) { S.modal = { type: el.dataset.type, id: el.dataset.id }; S.delAsk = false; render(); },
  modalclose() { S.modal = null; S.delAsk = false; render(); },
  delgoalask() { S.delAsk = true; render(); },
  delgoalno() { S.delAsk = false; render(); },
  delgoal(el) {
    const g = S.data.goals.find((x) => x.id === el.dataset.id);
    if (!g || !S.delAsk) return;
    S.data.goals = S.data.goals.filter((x) => x !== g);
    S.modal = null; S.delAsk = false;
    commit(`hedef silindi: ${g.name}`);
  },
  toinitial(el) {
    const g = S.data.goals.find((x) => x.id === el.dataset.id);
    const o = g && outlierMonth(g);
    if (!o) return;
    g.initial = (Number(g.initial) || 0) + o.amount;
    delete g.entries[o.month];
    if (Array.isArray(g.log)) g.log = g.log.filter((e) => e.month !== o.month);
    commit(`başlangıç bakiyesi: ${g.name} ${o.month}`);
  },
  logall() { S.logAll = !S.logAll; render(); },
  logedit(el) { S.logEdit = el.dataset.id; S.logDel = null; render(); document.querySelector('.hist-in')?.select(); },
  logdelask(el) { S.logDel = el.dataset.id; S.logEdit = null; render(); },
  logcancel() { S.logEdit = S.logDel = null; render(); },
  logsave(el) {
    const inp = el.closest('.hist-row')?.querySelector('.hist-in');
    const v = num(inp?.value);
    if (!(v > 0)) { setStatus('Tutarı kontrol et (silmek için Sil)', 'warn'); return; }
    setLogAmount(el.dataset.id, v, el.closest('.hist-row')?.querySelector('.hist-src')?.value || null);
  },
  logdel(el) { setLogAmount(el.dataset.id, 0); },
  month(el) { const cur = monthKey(today()); const n = addMonths(S.monthSel || cur, Number(el.dataset.delta)); S.monthSel = n >= cur ? null : n; render(); },
  questactive(el) {
    const q = S.data.quests.find((x) => x.id === el.dataset.id);
    if (!q) return;
    q.active = q.active === false;
    commit(`görev ${q.active ? 'açıldı' : 'kapandı'}: ${q.title}`);
  },
  delquest(el) {
    const q = S.data.quests.find((x) => x.id === el.dataset.id);
    if (!q || !confirm(`"${q.title}" görevi silinsin mi?`)) return;
    S.data.quests = S.data.quests.filter((x) => x !== q);
    commit(`görev silindi: ${q.title}`);
  },
  async test() {
    S.testMsg = 'Test ediliyor…';
    render();
    const form = document.querySelector('form[data-form="config"]');
    try { S.testMsg = (await testConnection(form ? formConfig(form) : S.cfg)).msg; } catch (e) { S.testMsg = e.message; }
    render();
  },
  logout() { S.cfg = { ...S.cfg, token: '' }; saveConfig(S.cfg); S.sha = null; S.pairSvg = ''; setStatus('Token silindi', ''); render(); },
  download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S.data, null, 2)], { type: 'application/json' }));
    a.download = `daily-quest-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  },
  reload() { load(); },
  soundtoggle() { try { localStorage.setItem(SOUND_KEY, soundOn() ? 'off' : 'on'); } catch { /* yok */ } render(); },
  celebrate() { celebrate(); },
  theme() {
    const t = isLight() ? 'dark' : 'light';
    try { localStorage.setItem(THEME_KEY, t); } catch { /* yok */ }
    applyTheme(t);
    render();
  },
  async story() {
    const mk = S.monthSel || monthKey(today());
    setStatus('Kart hazırlanıyor…', '');
    await loadFonts();
    const canvas = drawStory(document.createElement('canvas'), S.data, mk, today());
    S.story = { blob: await storyBlob(canvas), mk };
    setStatus('', '');
    document.getElementById('story-modal')?.remove();
    const el = document.createElement('div');
    el.id = 'story-modal';
    el.className = 'modal';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Instagram rapor kartı');
    const url = URL.createObjectURL(S.story.blob);
    const canShare = !!(navigator.canShare && navigator.canShare({ files: [new File([S.story.blob], 'x.png', { type: 'image/png' })] }));
    el.innerHTML = `<div class="modal-box col gap14 center">
      <img class="story-img" src="${url}" alt="${esc(monLabel(mk, true))} rapor kartı">
      <div class="row wrap gap10 center">
        ${canShare ? '<button class="btn accent-bg" data-action="storyshare">Paylaş (Instagram)</button>' : ''}
        <button class="btn ${canShare ? 'ghost' : 'accent-bg'}" data-action="storydl">PNG indir</button>
        <button class="btn ghost" data-action="storyclose">Kapat</button>
      </div>
      <span class="muted xs">1080×1920 · Instagram hikâyesine uygun</span></div>`;
    document.body.appendChild(el);
    el.addEventListener('click', (e) => { if (e.target === el) actions.storyclose(); });
  },
  async storyshare() {
    if (!S.story) return;
    const file = new File([S.story.blob], `daily-quest-${S.story.mk}.png`, { type: 'image/png' });
    try { await navigator.share({ files: [file], title: 'Daily Quest' }); } catch { /* iptal */ }
  },
  storydl() {
    if (!S.story) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(S.story.blob);
    a.download = `daily-quest-${S.story.mk}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  storyclose() { document.getElementById('story-modal')?.remove(); },
  pair() {
    if (typeof window.qrcode !== 'function') { setStatus('QR kütüphanesi yüklenemedi', 'err'); return; }
    const qr = window.qrcode(0, 'M');
    qr.addData(`${location.origin}${location.pathname}#/pair/${makePairCode(S.cfg)}`);
    qr.make();
    S.pairSvg = qr.createSvgTag({ cellSize: 6, margin: 4, scalable: true });
    clearTimeout(pairTimer);
    pairTimer = setTimeout(() => actions.pairhide(), 2 * 60 * 1000);
    render();
  },
  pairhide() { clearTimeout(pairTimer); S.pairSvg = ''; render(); }
};

// Günün kitap bazında okuması: day.rb = { kitapId: miktar } (Kindle %, normal kitap sayfa)
// Günün kitaba atanmamış okuması (eski kayıtlar): aynı türdeki günlük toplam − kitap kayıtlarının toplamı
function unassigned(d, kindle) {
  if (!d) return 0;
  const ids = new Set(S.data.books.filter((x) => (x.format === 'kindle') === kindle).map((x) => x.id));
  const got = Object.entries(d.rb || {}).reduce((a, [k, v]) => a + (ids.has(k) ? v : 0), 0);
  return Math.max(0, +((kindle ? d.readPct || 0 : d.pages || 0) - got).toFixed(1));
}
// Atanmamış okumanın sahibi: aynı türde başlanmış tek kitap (yoksa ya da birden çoksa belirsiz → null)
function soleReader(kindle) {
  const c = S.data.books.filter((x) => x.status !== 'done' && (x.format === 'kindle') === kindle && bookPct(x) > 0);
  return c.length === 1 ? c[0].id : null;
}
function bookDay(d, id, diff) {
  if (!diff) return;
  const book = S.data.books.find((x) => x.id === id);
  const kindle = book?.format === 'kindle';
  // Değişiklikten önceki atanmamış okuma: tek başlanmış kitap varsa ona (bu kitap da olabilir) yazılır
  const pre = +(unassigned(d, kindle) - diff).toFixed(1);
  d.rb ||= {};
  if (pre > 0) {
    // Bu kitap az önce başladıysa önceki okuma ona ait olamaz: diğer başlanmış kitaplar arasından tek aday
    const wasBegun = bookPct(book) - diff > 0;
    const cand = S.data.books.filter((x) => x.status !== 'done' && (x.format === 'kindle') === kindle && bookPct(x) > 0 && (wasBegun || x.id !== id));
    if (cand.length === 1) d.rb[cand[0].id] = +((d.rb[cand[0].id] || 0) + pre).toFixed(1);
  }
  const v = +((d.rb[id] || 0) + diff).toFixed(1);
  if (v > 0) d.rb[id] = v; else delete d.rb[id];
  if (!Object.keys(d.rb).length) delete d.rb;
}
// Kitap ilerlemesi: normal kitapta sayfa, Kindle'da yüzde. Günün okumasına farkı ekler.
function readProgress(book, delta, key, absolute = null) {
  if (!book) return;
  const d = dayObj(key);
  const before = bookPct(book);
  if (book.format === 'kindle') {
    const old = Number(book.progress) || 0;
    const nv = Math.min(100, Math.max(0, absolute != null ? absolute : old + delta));
    book.progress = nv;
    d.readPct = Math.max(0, +(d.readPct + (nv - old)).toFixed(1));
    bookDay(d, book.id, nv - old);
  } else {
    const old = Number(book.page) || 0;
    const nv = Math.min(book.total || Infinity, Math.max(0, absolute != null ? absolute : old + delta));
    book.page = nv;
    d.pages = Math.max(0, d.pages + (nv - old));
    bookDay(d, book.id, nv - old);
  }
  if (!book.started) book.started = key;
  const pct = bookPct(book);
  for (const m of MILESTONES) {
    if (before < m && pct >= m && !book.ms?.[m]) {
      book.ms = { ...(book.ms || {}), [m]: key };
      S.msPop = { id: book.id, m };
    }
  }
  cleanupDay(key);
  commit(`okuma ${key}: ${book.title}`, 1200);
}
function addEntry(goalId, mk, amount, src = null) {
  const g = S.data.goals.find((x) => x.id === goalId);
  if (!g || !(amount > 0)) return;
  g.entries ||= {};
  g.entries[mk] = (Number(g.entries[mk]) || 0) + amount;
  if (!Array.isArray(g.log)) g.log = [];
  g.log.push({ id: uid('e'), date: today(), month: mk, amount, ...(SOURCES[src] ? { src } : {}) });
  if (SOURCES[src]) S.lastSrc = src;
  commit(`yatırım ${mk}: ${g.name} +${amount}${SOURCES[src] ? ` (${SOURCES[src][0]})` : ''}`, 600);
}
// Katkı geçmişi satırını düzelt / sil (amount 0 = sil). "m:YYYY-MM" = log'u olmayan eski aylık toplam.
function setLogAmount(id, amount, src = null) {
  const g = S.data.goals.find((x) => x.id === S.goalSel);
  if (!g) return;
  const row = goalHistory(g).find((e) => e.id === id);
  if (!row) return;
  const m = row.month;
  g.entries[m] = Math.max(0, (Number(g.entries[m]) || 0) + amount - row.amount);
  if (!g.entries[m]) delete g.entries[m];
  if (!row.legacy) {
    if (amount > 0) { const e = g.log.find((x) => x.id === id); e.amount = amount; if (src) e.src = src; }
    else g.log = g.log.filter((e) => e.id !== id);
  } else if (amount > 0 && src) {
    // Eski aylık toplama kaynak verilince ayrı bir (aylık) log girişine dönüşür
    if (!Array.isArray(g.log)) g.log = [];
    g.log.push({ id: uid('e'), date: '', month: m, amount, src, monthly: true });
  }
  S.logEdit = S.logDel = null;
  commit(`yatırım ${m}: ${g.name} ${amount > 0 ? `düzeltildi ${amount}` : 'silindi'}`);
}
// "20.000" → 20000 (binlik nokta), "5,5" ve "5.5" → 5.5
const num = (v) => {
  const s = String(v ?? '').trim().replace(/\s/g, '');
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) return Number(s.replace(/\./g, '').replace(',', '.'));
  return Number(s.replace(',', '.'));
};
function formConfig(form) {
  const f = new FormData(form);
  return {
    repo: String(f.get('repo') || '').trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, ''),
    branch: String(f.get('branch') || 'main').trim(),
    path: String(f.get('path') || 'log.json').trim(),
    token: String(f.get('token') || '').trim()
  };
}

const forms = {
  season(form) {
    const f = new FormData(form);
    const id = String(f.get('id'));
    const goals = {};
    for (const k of Object.keys(SEASON_METRICS)) if (f.get(`on_${k}`)) { const v = num(f.get(`t_${k}`)); if (v > 0) goals[k] = v; }
    if (!Object.keys(goals).length) { setStatus('En az bir sezon hedefi seç', 'warn'); return; }
    const sz = S.data.seasons[id] || { defeated: null, claimed: null };
    S.data.seasons[id] = { ...sz, goals, reward: String(f.get('reward') || '').trim() };
    S.seasonEdit = false;
    commit(`sezon ${id} hedefleri`);
  },
  config(form) { S.cfg = formConfig(form); saveConfig(S.cfg); load(); },
  rules(form) {
    for (const [k, v] of new FormData(form).entries()) { const n = Number(v); if (Number.isFinite(n) && n >= 0) S.data.settings[k] = n; }
    commit('kurallar güncellendi');
  },
  addsport(form) {
    const f = new FormData(form);
    const amount = num(f.get('amount'));
    const key = String(f.get('date'));
    if (!(amount > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(key) || key > today()) { setStatus('Miktar ve tarihi kontrol et', 'warn'); return; }
    const note = String(f.get('note') || '').trim();
    dayObj(key).sport.push({ cat: String(f.get('cat')), amount, ...(note ? { note } : {}) });
    checkRecord(String(f.get('cat')), key, amount);
    commit(`spor ${key}`);
  },
  addcat(form) {
    const f = new FormData(form);
    const unit = String(f.get('unit'));
    const step = { km: 0.5, dk: 5, sn: 15, set: 1, tekrar: 5 }[unit] || 1;
    S.data.sportCats.push({ id: uid('c'), label: String(f.get('label')).trim(), unit, step, icon: String(f.get('icon')) });
    commit('yeni spor kategorisi');
  },
  addbook(form) {
    const f = new FormData(form);
    const format = f.get('format') === 'paper' ? 'paper' : 'kindle';
    const total = Math.round(num(f.get('total')));
    if (format === 'paper' && !(total > 0)) { setStatus('Normal kitap için sayfa sayısını gir', 'warn'); return; }
    S.data.books.push({ id: uid('b'), format, title: String(f.get('title')).trim(), author: String(f.get('author') || '').trim(), total: format === 'paper' ? total : 0, ...(format === 'kindle' && total > 0 ? { pages: total } : {}), page: 0, progress: 0,
      cover: safeUrl(String(f.get('cover') || '').trim()), status: 'reading', started: today(), finished: null, rating: 0 });
    commit('yeni kitap');
  },
  addgoal(form) {
    const f = new FormData(form);
    const target = num(f.get('target')), plan = num(f.get('plan')), initial = num(f.get('initial') || 0);
    if (!(target > 0) || !(plan >= 0) || !(initial >= 0)) { setStatus('Tutarları kontrol et', 'warn'); return; }
    const id = uid('g');
    S.data.goals.push({ id, name: String(f.get('name')).trim(), currency: f.get('currency') === 'USD' ? 'USD' : 'TRY', target, plan,
      ...(initial ? { initial } : {}), color: GOAL_COLORS[S.data.goals.length % 6], entries: {}, log: [] });
    S.goalSel = id;
    S.modal = null;
    commit('yeni yatırım hedefi');
  },
  editgoal(form) {
    const g = S.data.goals.find((x) => x.id === S.modal?.id);
    if (!g) return;
    const f = new FormData(form);
    const target = num(f.get('target')), plan = num(f.get('plan')), initial = num(f.get('initial') || 0);
    if (!(target > 0) || !(plan >= 0) || !(initial >= 0)) { setStatus('Tutarları kontrol et', 'warn'); return; }
    g.name = String(f.get('name')).trim() || g.name;
    Object.assign(g, { target, plan });
    if (initial) g.initial = initial; else delete g.initial;
    S.modal = null;
    delete S.whatIf[g.id];
    commit(`hedef güncellendi: ${g.name}`);
  },
  addentry(form) {
    const f = new FormData(form);
    const mk = String(f.get('month') || monthKey(today()));
    addEntry(S.goalSel, /^\d{4}-\d{2}$/.test(mk) ? mk : monthKey(today()), num(f.get('amount')), String(f.get('src') || ''));
  },
  addquest(form) {
    const f = new FormData(form);
    const target = Math.max(1, Math.round(Number(f.get('target')) || 1));
    S.data.quests.push({ id: uid('q'), title: String(f.get('title')).trim(), xp: Number(f.get('xp')) || 0, icon: String(f.get('icon')), color: '#FF6FB5', active: true,
      ...(target > 1 ? { target, unit: String(f.get('unit') || '').trim() } : {}) });
    commit('yeni günlük görev');
  }
};
const changes = {
  questtarget(el) {
    const q = S.data.quests.find((x) => x.id === el.dataset.id);
    if (!q) return;
    const t = Math.max(1, Math.round(Number(el.value) || 1));
    if (t > 1) { q.target = t; q.unit ||= 'adet'; } else { delete q.target; }
    commit(`hedef: ${q.title} ${t}`, 1000);
  },
  setkpages(el) {
    const b = S.data.books.find((x) => x.id === el.dataset.id);
    if (!b) return;
    const v = Math.round(Number(el.value) || 0);
    if (v > 0) b.pages = v; else delete b.pages;
    commit(`sayfa sayısı: ${b.title} ${v || '-'}`);
  },
  setprogress(el) {
    const b = S.data.books.find((x) => x.id === el.dataset.id);
    const v = num(el.value);
    if (!b || !Number.isFinite(v)) return;
    readProgress(b, 0, today(), v);
  },
  questxp(el) {
    const q = S.data.quests.find((x) => x.id === el.dataset.id);
    if (!q) return;
    q.xp = Math.max(0, Number(el.value) || 0);
    commit(`xp: ${q.title}`, 1000);
  }
};

const blocked = () => { setStatus('Salt okunur: önce Yönetim\'den bağlan', 'warn'); };
document.addEventListener('click', (e) => {
  if (e.target.matches?.('.modal[data-backdrop]')) { actions.modalclose(); return; }
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const name = el.dataset.action;
  if (!actions[name]) return;
  e.preventDefault();
  if (!editable() && !READ_ONLY_OK.has(name)) { blocked(); return; }
  const before = snapshot();
  const origin = originOf(e, el);
  hideTip();
  const res = actions[name](el);
  if (name !== 'celebrate' && !(res instanceof Promise)) afterChange(before, origin);
});
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-change]');
  if (!el || !changes[el.dataset.change]) return;
  if (!editable()) { blocked(); return; }
  const before = snapshot();
  const origin = originOf(null, el);
  changes[el.dataset.change](el);
  afterChange(before, origin);
});
document.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form || !forms[form.dataset.form]) return;
  e.preventDefault();
  if (form.dataset.form !== 'config' && !editable()) { blocked(); return; }
  const before = snapshot();
  const origin = originOf(null, e.submitter || form);
  forms[form.dataset.form](form);
  afterChange(before, origin);
});

document.addEventListener('input', (e) => {
  const qi = e.target.closest?.('[data-quickin]');
  if (qi) {
    const v = num(qi.value);
    if (v > 0) S.quickAmt = v;
    const slot = document.querySelector('[data-prslot]');
    if (slot) slot.innerHTML = v > 0 && wouldPR(S.quickCat, curDay(), v, todaySportDone(curDay())) ? prMini() : '';
    for (const p of document.querySelectorAll('.sport-dock .pill')) p.classList.toggle('on', Number(p.dataset.v) === v);
    return;
  }
  const el = e.target.closest('[data-whatif]');
  if (!el) return;
  const g = S.data.goals.find((x) => x.id === el.dataset.whatif);
  if (!g) return;
  const v = Number(el.value);
  S.whatIf[g.id] = v;
  const line = document.querySelector('.wi-line');
  if (line) { line.setAttribute('points', projPts(chartGeom(g), g, v)); line.style.opacity = v === g.plan ? 0 : 1; }
  const box = el.closest('.whatif');
  const w = whatIfState(g, v);
  box.classList.remove('wi-early', 'wi-late');
  if (w.cls) box.classList.add(w.cls);
  box.querySelector('.wi-out').innerHTML = w.html;
});
document.addEventListener('pointermove', (e) => {
  const hit = e.target.closest?.('.chart-hit');
  if (hit) showChartTip(hit, e.clientX, e.clientY); else if (chartTipEl && !chartTipEl.hidden && !e.target.closest?.('.radar-hit')) hideChartTip();
});
document.addEventListener('pointerleave', hideChartTip);
// Radar köşe ipucu (hover / odak / dokunma)
function showRadarTip(el) {
  if (!chartTipEl) { chartTipEl = document.createElement('div'); chartTipEl.className = 'heat-tip'; chartTipEl.setAttribute('role', 'tooltip'); document.body.appendChild(chartTipEl); }
  const [h, ...rest] = el.dataset.rtip.split('|');
  chartTipEl.innerHTML = `<strong>${esc(h)}</strong><div class="col gap4">${rest.map((l) => `<span class="small">${esc(l)}</span>`).join('')}</div>`;
  chartTipEl.hidden = false;
  const r = el.getBoundingClientRect(), w = chartTipEl.offsetWidth, hh = chartTipEl.offsetHeight;
  chartTipEl.style.left = `${Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2))}px`;
  chartTipEl.style.top = `${r.top - hh - 8 < 8 ? r.bottom + 8 : r.top - hh - 8}px`;
}
document.addEventListener('pointerover', (e) => { const el = e.target.closest?.('.radar-hit'); if (el) showRadarTip(el); });
document.addEventListener('pointerout', (e) => { if (e.target.closest?.('.radar-hit')) hideChartTip(); });
document.addEventListener('focusin', (e) => { const el = e.target.closest?.('.radar-hit'); if (el) showRadarTip(el); });
document.addEventListener('focusout', (e) => { if (e.target.closest?.('.radar-hit')) hideChartTip(); });
addEventListener('scroll', hideChartTip, { passive: true });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && S.modal) actions.modalclose();
  if (e.key === 'Enter' && e.target.matches?.('[data-quickin]')) { e.preventDefault(); document.querySelector('[data-action="addsport"]')?.click(); }
  if (e.key === 'Enter' && e.target.matches?.('.hist-in')) { e.preventDefault(); e.target.closest('.hist-row').querySelector('[data-action="logsave"]')?.click(); }
});
document.addEventListener('mouseover', (e) => {
  const c = e.target.closest?.('.heat .cell[data-key]');
  if (c && !c.disabled) showTip(c); else hideTip();
});
document.addEventListener('focusin', (e) => { const c = e.target.closest?.('.heat .cell[data-key]'); if (c) showTip(c); else hideTip(); });
addEventListener('scroll', hideTip, { passive: true });
setInterval(tickCountdowns, 30000);

// #/pair/<kod>: bağlantıyı kaydet, kodu adresten ve geçmişten sil.
function consumePairLink() {
  const m = location.hash.match(/^#\/pair\/([A-Za-z0-9_-]+)$/);
  if (!m) return false;
  history.replaceState(null, '', `${location.pathname}#/bugun`);
  try { S.cfg = readPairCode(m[1]); saveConfig(S.cfg); setStatus('Cihaz eşlendi', 'ok'); } catch (err) { setStatus(err.message, 'err'); }
  return true;
}
window.addEventListener('hashchange', () => {
  if (consumePairLink()) { load(); return; }
  if (route() !== 'bugun') S.viewDay = null;
  render();
  scrollTo(0, 0);
});

// ---------- yükleme ----------
async function load() {
  app.innerHTML = '<div class="loading pix">YÜKLENİYOR…</div>';
  try {
    const { data, sha } = await readData(S.cfg);
    S.data = normalize(data);
    S.sha = sha;
    if (!data && canWrite(S.cfg)) setStatus('Veri reposunda log.json yok — ilk kayıtta oluşturulacak', 'warn');
    else if (S.status !== 'Cihaz eşlendi') setStatus(canWrite(S.cfg) ? 'Bağlı' : '', canWrite(S.cfg) ? 'ok' : '');
    if (data && canWrite(S.cfg) && newBadges(S.data, computeStats(S.data, today()), today()).length) { commit('rozetler: geçmiş kayıtlardan'); return; }
  } catch (e) {
    S.data = S.data || normalize(null);
    setStatus(e.message, 'err');
    if (route() !== 'yonetim') location.hash = '#/yonetim';
  }
  render();
}

MOBILE_MQ.addEventListener?.('change', () => render());

window.matchMedia?.('(prefers-color-scheme: light)').addEventListener?.('change', (e) => {
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch { /* yok */ }
  if (!saved) { applyTheme(e.matches ? 'light' : 'dark'); render(); }
});

setInterval(() => {
  if (!S.data) return;
  const slot = document.getElementById('danger-slot');
  const html = dangerBanner(computeStats(S.data, today()));
  if (slot && slot.innerHTML !== html) slot.innerHTML = html;
  document.title = html ? '⚠ Seri tehlikede · Daily Quest' : 'Daily Quest';
}, 60000);

consumePairLink();
load();
