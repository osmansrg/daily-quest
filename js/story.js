// Aylık rapor kartı — Instagram hikâyesi için 1080×1920 PNG (Canvas 2D ile çizilir).
import { TROPHY, TROPHY_COLORS, monthStats, dayActions, daysInMonth, monthKey, computeStats } from './logic.js?v=2026121426';

const W = 1080, H = 1920;
const C = {
  bg: '#0B0C16', card: '#151829', line: '#262B45', text: '#E8EAF6', muted: '#9AA0C3',
  accent: '#B8FF3C', orange: '#FF9F43', blue: '#7FD7FF', gold: '#FFD43B', red: '#FF7A7A'
};
const HEAT = ['#1F2338', '#2F4A1A', '#5A8F1F', '#8BD12E', '#B8FF3C'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const PIX = "'Press Start 2P', monospace";
const HEAD = "'Space Grotesk', 'Inter', sans-serif";
const BODY = "'Inter', system-ui, sans-serif";

const nf = (v, d = 0) => Number(v || 0).toLocaleString('tr-TR', { maximumFractionDigits: d });

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

function fitText(ctx, str, maxW, font, startPx, minPx) {
  let px = startPx;
  while (px > minPx) {
    ctx.font = font.replace('{px}', px);
    if (ctx.measureText(str).width <= maxW) break;
    px -= 2;
  }
  return font.replace('{px}', px);
}

function trophy(ctx, x, y, cell) {
  TROPHY.forEach((row, ry) => [...row].forEach((ch, rx) => {
    if (ch === '.') return;
    ctx.fillStyle = TROPHY_COLORS[ch];
    ctx.fillRect(x + rx * cell, y + ry * cell, cell + 0.5, cell + 0.5);
  }));
}

export async function loadFonts() {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load(`32px ${PIX}`), document.fonts.load(`700 100px ${HEAD}`),
      document.fonts.load(`400 30px ${BODY}`), document.fonts.load(`700 30px ${BODY}`)
    ]);
  } catch { /* yedek font kullanılır */ }
}

export function drawStory(canvas, data, mk, today) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const m = monthStats(data, mk, today);
  const st = computeStats(data, today);
  const [y, mo] = mk.split('-').map(Number);
  const current = mk === monthKey(today);
  const ratio = Math.round((m.active / Math.max(1, m.days)) * 100);
  const grade = ratio >= 90 ? 'A' : ratio >= 75 ? 'B' : ratio >= 60 ? 'C' : 'D';
  const gradeColor = { A: C.accent, B: C.blue, C: C.orange, D: C.red }[grade];

  // zemin + piksel ızgara
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#12142A';
  for (let gx = 20; gx < W; gx += 40) for (let gy = 20; gy < H; gy += 40) ctx.fillRect(gx, gy, 3, 3);
  // çerçeve
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 6;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  // üst
  text(ctx, 'DAILY QUEST', 96, 150, `30px ${PIX}`, C.accent);
  text(ctx, 'RAPOR KARTI', W - 96, 150, `20px ${PIX}`, C.muted, 'right');

  // ay + kupa
  text(ctx, MONTHS[mo - 1], 92, 360, fitText(ctx, MONTHS[mo - 1], 620, `700 {px}px ${HEAD}`, 140, 80), C.text);
  text(ctx, String(y), 96, 450, `700 72px ${HEAD}`, C.muted);
  text(ctx, current ? `Ay devam ediyor · ${m.days}. gün` : 'Ay tamamlandı', 96, 520, `400 34px ${BODY}`, C.muted);
  trophy(ctx, 744, 220, 15);

  // not + seri
  ctx.lineWidth = 8;
  ctx.strokeStyle = gradeColor;
  rrect(ctx, 96, 600, 220, 220, 12);
  ctx.stroke();
  text(ctx, grade, 206, 765, `120px ${PIX}`, gradeColor, 'center');
  text(ctx, 'AY NOTU', 360, 650, `20px ${PIX}`, C.muted);
  text(ctx, `Aktif gün %${ratio}`, 360, 725, `700 52px ${HEAD}`, C.text);
  text(ctx, `${m.active} / ${m.days} gün tamamlandı`, 360, 775, `400 32px ${BODY}`, C.muted);
  text(ctx, `En uzun seri: ${m.best} gün`, 360, 822, `700 32px ${BODY}`, C.orange);

  // istatistik kutuları
  const tiles = [
    ['Spor günü', String(m.sportDays), C.orange],
    ['Okuma günü', String(m.readDays), C.blue],
    ['Kazanılan XP', nf(m.xp), C.accent],
    ['Biten kitap', String(m.books), C.blue],
    ['Meydan okuma', String(m.challenges), C.gold],
    ['Yatırım planı', m.goals ? `${m.planHit}/${m.goals}` : '—', C.accent]
  ];
  tiles.forEach(([label, val, color], i) => {
    const tx = 96 + (i % 2) * 454, ty = 880 + Math.floor(i / 2) * 150;
    ctx.fillStyle = C.card;
    rrect(ctx, tx, ty, 434, 130, 18);
    ctx.fill();
    text(ctx, label, tx + 28, ty + 46, `500 28px ${BODY}`, C.muted);
    text(ctx, val, tx + 28, ty + 108, `700 56px ${HEAD}`, color);
  });

  // takvim
  const calX = 96, calY = 1360;
  text(ctx, 'GÜN GÜN', calX, calY, `18px ${PIX}`, C.muted);
  ['P', 'S', 'Ç', 'P', 'C', 'C', 'P'].forEach((d, i) => text(ctx, d, calX + i * 62 + 25, calY + 50, `600 22px ${BODY}`, C.muted, 'center'));
  const first = (new Date(y, mo - 1, 1).getDay() + 6) % 7;
  const total = daysInMonth(mk);
  for (let dnum = 1; dnum <= total; dnum++) {
    const idx = first + dnum - 1;
    const cx = calX + (idx % 7) * 62, cy = calY + 70 + Math.floor(idx / 7) * 62;
    const key = `${mk}-${String(dnum).padStart(2, '0')}`;
    const future = key > today;
    if (future) {
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 2;
      rrect(ctx, cx + 1, cy + 1, 50, 50, 8);
      ctx.stroke();
    } else {
      ctx.fillStyle = HEAT[Math.min(4, dayActions(data, data.days[key]))];
      rrect(ctx, cx, cy, 52, 52, 8);
      ctx.fill();
    }
  }

  // spor dağılımı
  const bx = 560, by = 1360;
  text(ctx, 'SPOR', bx, by, `18px ${PIX}`, C.muted);
  const rows = data.sportCats.filter((c) => m.sport[c.id]).map((c) => [c, m.sport[c.id]]).slice(0, 6);
  const maxRel = Math.max(1, ...rows.map(([c, v]) => v / (c.step || 1)));
  if (!rows.length) text(ctx, 'Bu ay spor kaydı yok', bx, by + 70, `400 28px ${BODY}`, C.muted);
  rows.forEach(([c, v], i) => {
    const ry = by + 50 + i * 66;
    text(ctx, c.label, bx, ry + 26, `600 26px ${BODY}`, C.text);
    text(ctx, `${nf(v, 1)} ${c.unit}`, W - 96, ry + 26, `400 24px ${BODY}`, C.muted, 'right');
    ctx.fillStyle = C.card;
    rrect(ctx, bx, ry + 38, 424, 14, 7);
    ctx.fill();
    ctx.fillStyle = C.orange;
    rrect(ctx, bx, ry + 38, Math.max(14, (424 * (v / (c.step || 1))) / maxRel), 14, 7);
    ctx.fill();
  });

  // alt bilgi
  ctx.fillStyle = C.line;
  ctx.fillRect(96, 1770, W - 192, 3);
  text(ctx, `LV ${st.level}`, 96, 1830, `26px ${PIX}`, C.accent);
  text(ctx, `${st.streak} gün seri  ·  ${nf(st.xpTotal ?? st.xp)} XP`, W - 96, 1828, `600 30px ${BODY}`, C.text, 'right');
  return canvas;
}

export function storyBlob(canvas) {
  return new Promise((res) => canvas.toBlob(res, 'image/png'));
}
