// GitHub Contents API ile log.json okuma / yazma.
// Token sadece tarayıcının localStorage'ında durur; repoya yazılmaz.

const CFG_KEY = 'dq2.config';

export function loadConfig() {
  try {
    return { repo: 'osmansrg/daily-quest-data', branch: 'main', path: 'log.json', token: '', ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') };
  } catch {
    return { repo: 'osmansrg/daily-quest-data', branch: 'main', path: 'log.json', token: '' };
  }
}

export function saveConfig(cfg) {
  try {
    localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  } catch {
    /* gizli sekme vb. */
  }
}

// ---------- cihaz eşleme (QR) ----------
// Eşleme kodu adresin # kısmında taşınır: tarayıcı bu kısmı hiçbir sunucuya göndermez.
const PAIR_TTL_MS = 10 * 60 * 1000;

export function makePairCode(cfg) {
  const payload = { r: cfg.repo, b: cfg.branch, p: cfg.path, t: cfg.token, e: Date.now() + PAIR_TTL_MS };
  return b64encode(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function readPairCode(code) {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const p = JSON.parse(b64decode(b64 + '='.repeat((4 - (b64.length % 4)) % 4)));
  if (!p.r || !p.t) throw new Error('Eşleme kodu geçersiz.');
  if (Date.now() > p.e) throw new Error('Eşleme kodunun süresi dolmuş. Mac\'te yeni QR oluştur.');
  return { repo: p.r, branch: p.b || 'main', path: p.p || 'log.json', token: p.t };
}

export function canWrite(cfg) {
  return !!(cfg.repo && cfg.token);
}

function headers(cfg) {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${cfg.token}`,
    'X-GitHub-Api-Version': '2022-11-28'
  };
}

function b64encode(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

function b64decode(b64) {
  const bin = atob(b64.replace(/\n/g, ''));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function contentsUrl(cfg) {
  const path = cfg.path.split('/').map(encodeURIComponent).join('/');
  return `https://api.github.com/repos/${cfg.repo}/contents/${path}`;
}

// Token varsa API'den (private repo da olur), yoksa sitenin kendi data/log.json dosyasından okur.
export async function readData(cfg) {
  if (canWrite(cfg)) {
    const res = await fetch(`${contentsUrl(cfg)}?ref=${encodeURIComponent(cfg.branch)}`, { headers: headers(cfg), cache: 'no-store' });
    if (res.status === 404) return { data: null, sha: null };
    if (!res.ok) throw new Error(`GitHub okuma hatası: ${res.status}`);
    const json = await res.json();
    return { data: JSON.parse(b64decode(json.content)), sha: json.sha };
  }
  const res = await fetch(`data/log.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`log.json okunamadı: ${res.status}`);
  return { data: await res.json(), sha: null };
}

export async function writeData(cfg, data, sha, message) {
  const body = {
    message,
    branch: cfg.branch,
    content: b64encode(JSON.stringify(data, null, 2) + '\n')
  };
  if (sha) body.sha = sha;
  const res = await fetch(contentsUrl(cfg), { method: 'PUT', headers: headers(cfg), body: JSON.stringify(body) });
  if (res.status === 409 || res.status === 422) {
    const err = new Error('Çakışma: dosya başka yerden değişmiş. Sayfayı yenile.');
    err.conflict = true;
    throw err;
  }
  if (!res.ok) throw new Error(`GitHub yazma hatası: ${res.status}`);
  const json = await res.json();
  return json.content.sha;
}

export async function testConnection(cfg) {
  const res = await fetch(`https://api.github.com/repos/${cfg.repo}`, { headers: headers(cfg) });
  if (!res.ok) return { ok: false, msg: `Repo erişilemedi (${res.status})` };
  const repo = await res.json();
  const push = !!repo.permissions?.push;
  return { ok: push, msg: push ? `Bağlandı · yazma izni var${repo.private ? ' · private repo' : ''}` : 'Bağlandı ama yazma izni yok' };
}
