/**
 * Mode demo admin: dipakai di pratinjau statis (GitHub Pages) yang tidak punya server PHP. Seluruh balasan API dibuat di
 * browser dari isi situs yang sebenarnya dan statistik contoh (acak tetap, bukan data pengunjung). Perubahan hanya hidup di
 * memori tab ini dan hilang saat halaman dimuat ulang; tidak ada yang dikirim ke repo atau situs.
 * Aktif hanya pada build dengan PUBLIC_DEMO=1 (lihat .github/workflows/pages.yml); build produksi tidak memuat berkas ini.
 */
import { ApiError, type Activity, type Day, type FileData, type HistoryItem, type Stats, type Summary } from './api';

type Opts = { method?: string; body?: unknown; query?: Record<string, string> };
type Dim = Record<string, Record<string, number>>;
type Map1 = Record<string, number>;

/* ---------- isi situs ---------- */
const contentModules = import.meta.glob('../../data/content/*.json', { eager: true, import: 'default' });
const files = new Map<string, { content: unknown; sha: string }>();
const drafts = new Map<string, { content: unknown; user: string; time: string; sha: string }>();
const names = ['copy.json', 'projects.json', 'testimonials.json', 'settings.json', 'tracking.json'];

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0') + s.length.toString(16);
};
for (const [path, content] of Object.entries(contentModules)) {
  const name = path.split('/').pop() ?? '';
  if (names.includes(name)) files.set(name, { content, sha: hash(JSON.stringify(content)) });
}

/* ---------- gambar proyek ---------- */
const uploads = import.meta.glob('../../assets/uploads/*.{webp,jpg,jpeg,png}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;
export function mediaUrl(path: string): string {
  const file = path.split('/').pop() ?? '';
  const hit = Object.entries(uploads).find(([k]) => k.endsWith(`/${file}`));
  return hit ? hit[1] : '';
}

/* ---------- riwayat dan aktivitas ---------- */
const iso = (daysAgo: number, hour = 9) => new Date(Date.now() - daysAgo * 864e5 + (hour - 12) * 36e5).toISOString();
const history = new Map<string, HistoryItem[]>();
const base = (name: string): HistoryItem[] => [
  { id: 'a41c9e2', date: iso(3, 14), message: `Admin: ubah ${name} (Nana)` },
  { id: '7be03d1', date: iso(9, 10), message: `Admin: ubah ${name} (Eka)` },
  { id: '19ff5a8', date: iso(21, 16), message: `Admin: ubah ${name} (Nana)` },
];
const activity: Activity[] = [
  { t: iso(0, 8), u: 'demo', a: 'login', x: '' },
  { t: iso(2, 15), u: 'nana', a: 'terbit', x: 'teks halaman' },
  { t: iso(4, 11), u: 'eka', a: 'terbit', x: 'proyek' },
  { t: iso(9, 10), u: 'nana', a: 'login', x: '' },
];

/* ---------- statistik contoh (acak tetap, bentuknya sama dengan balasan stats di API PHP) ---------- */
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const chanW: Map1 = { instagram: 0.34, tiktok: 0.26, google: 0.14, langsung: 0.12, facebook: 0.09, whatsapp: 0.05 };
const convBase: Map1 = { instagram: 0.05, tiktok: 0.085, google: 0.11, langsung: 0.07, facebook: 0.04, whatsapp: 0.16 };
const camps: [string, string][] = [
  ['tiktok|cpc|promo_desember', 'tiktok'],
  ['instagram|cpc|rumah_minimalis', 'instagram'],
  ['instagram|bio|', 'instagram'],
  ['facebook|cpc|renovasi_total', 'facebook'],
];
const pagesList = ['/', '/projects', '/services', '/about', '/en'];
const add = (o: Dim, k: string, f: string, v = 1) => {
  o[k] ??= {};
  o[k][f] = (o[k][f] || 0) + v;
};
const inc = (o: Map1, k: string, v = 1) => {
  o[k] = (o[k] || 0) + v;
};

interface Row {
  day: string;
  dow: number;
  sessions: number;
  views: number;
  visitors: number;
  chan: Dim;
  camp: Dim;
  land: Dim;
  pages: Dim;
  ev: Map1;
  hours: number[];
  dev: Map1;
  os: Map1;
  br: Map1;
  lang: Map1;
  cs: Map1;
  place: Map1;
  ftype: Map1;
  refs: Map1;
  eng: { n: number; dur: number; b: number; multi: number };
}

const DAYS = 200;
let daily: Row[] | null = null;
function build(): Row[] {
  return Array.from({ length: DAYS }, (_, i) => {
    const date = new Date(Date.now() - (DAYS - 1 - i) * 864e5);
    const dow = date.getDay();
    const growth = 1 + i / 160;
    const sessions = Math.round((14 + 10 * rnd() + (dow === 0 || dow === 6 ? 6 : 0)) * growth);
    const d: Row = {
      day: date.toISOString().slice(0, 10),
      dow,
      sessions,
      views: 0,
      visitors: Math.round(sessions * 0.92),
      chan: {},
      camp: {},
      land: {},
      pages: {},
      ev: {},
      hours: Array(24).fill(0) as number[],
      dev: { mobile: 0, tablet: 0, desktop: 0 },
      os: {},
      br: {},
      lang: { id: 0, en: 0 },
      cs: {},
      place: {},
      ftype: {},
      refs: {},
      eng: { n: 0, dur: 0, b: 0, multi: 0 },
    };
    for (let s = 0; s < sessions; s++) {
      let r = rnd();
      let ch = 'langsung';
      for (const [k, w] of Object.entries(chanW)) {
        r -= w;
        if (r <= 0) {
          ch = k;
          break;
        }
      }
      const pool = camps.filter((c) => c[1] === ch);
      const camp = pool.length && rnd() < 0.55 ? pool[Math.floor(rnd() * pool.length)] : null;
      const land = rnd() < 0.7 ? '/' : pagesList[Math.floor(rnd() * pagesList.length)];
      const nviews = 1 + Math.floor(rnd() * rnd() * 5);
      const bounce = nviews === 1 && rnd() < 0.55;
      add(d.chan, ch, 's');
      add(d.land, land, 's');
      if (camp) add(d.camp, camp[0], 's');
      add(d.chan, ch, 'v', nviews);
      d.views += nviews;
      const hour = Math.min(23, Math.max(0, Math.round(19 + (rnd() - 0.5) * 9 + (rnd() < 0.2 ? -8 : 0))));
      d.hours[hour] += nviews;
      const mob = rnd() < 0.76;
      d.dev[mob ? 'mobile' : rnd() < 0.15 ? 'tablet' : 'desktop'] += nviews;
      const os = mob ? (rnd() < 0.8 ? 'Android' : 'iOS') : 'Windows';
      inc(d.os, os);
      const br =
        ch === 'instagram' && rnd() < 0.6
          ? 'Instagram (aplikasi)'
          : ch === 'tiktok' && rnd() < 0.7
            ? 'TikTok (aplikasi)'
            : mob
              ? os === 'iOS'
                ? 'Safari'
                : 'Chrome'
              : 'Chrome';
      inc(d.br, br);
      d.lang[rnd() < 0.06 ? 'en' : 'id'] += nviews;
      for (let v = 0; v < nviews; v++) {
        const p = v === 0 ? land : pagesList[Math.floor(rnd() * pagesList.length)];
        add(d.pages, p, 'v');
        add(d.pages, p, 'd', Math.round(20 + rnd() * 120));
        add(d.pages, p, 'dn');
        if (rnd() < 0.55) add(d.pages, p, 'c50');
        if (rnd() < 0.25) add(d.pages, p, 'c90');
      }
      d.eng.n++;
      d.eng.dur += Math.round(25 + rnd() * 200 * nviews);
      if (nviews > 1) d.eng.multi++;
      if (bounce) {
        d.eng.b++;
        add(d.chan, ch, 'b');
        add(d.land, land, 'b');
        if (camp) add(d.camp, camp[0], 'b');
      }
      const rate = convBase[ch] * (camp ? 1.25 : 1);
      const evs: [string, string][] = [];
      if (rnd() < rate * 0.8) evs.push(['whatsapp_click', 'wa']);
      if (rnd() < rate * 0.12) evs.push(['phone_click', 'ph']);
      if (rnd() < rate * 0.18) evs.push(['form_submit', 'fm']);
      for (const [name, f] of evs) {
        inc(d.ev, name);
        add(d.chan, ch, f);
        add(d.land, land, f);
        add(d.pages, land, f);
        if (camp) add(d.camp, camp[0], f);
        if (name === 'whatsapp_click') {
          inc(d.cs, rnd() < 0.55 ? 'CS Nana' : 'CS Eka');
          inc(d.place, ['bilah_bawah_hp', 'hero', 'tombol_melayang', 'footer'][Math.floor(rnd() * rnd() * 4)]);
        }
        if (name === 'form_submit')
          inc(d.ftype, ['Rumah Tinggal', 'Renovasi', 'Ruko', 'Kafe / Restoran'][Math.floor(rnd() * rnd() * 4)]);
      }
      if (ch !== 'langsung' && rnd() < 0.4) inc(d.refs, `${ch}.com`);
    }
    return d;
  });
}

const sumDims = (rows: Row[], dim: 'pages' | 'land' | 'chan' | 'camp') => {
  const o: Dim = {};
  for (const r of rows)
    for (const [k, c] of Object.entries(r[dim])) for (const [f, v] of Object.entries(c)) add(o, k, f, v);
  return o;
};
const sumMap = (rows: Row[], dim: 'refs' | 'os' | 'br' | 'lang' | 'ev' | 'cs' | 'place' | 'ftype') => {
  const o: Map1 = {};
  for (const r of rows) for (const [k, v] of Object.entries(r[dim])) inc(o, k, v);
  return o;
};
const top = <T extends number | Record<string, number>>(o: Record<string, T>, n: number, by?: string) => {
  const val = (x: T) => (typeof x === 'number' ? x : (x[by ?? ''] ?? 0));
  return Object.fromEntries(
    Object.entries(o)
      .sort((a, b) => val(b[1]) - val(a[1]))
      .slice(0, n),
  );
};
const summary = (rows: Row[]): Summary => ({
  views: rows.reduce((a, r) => a + r.views, 0),
  sessions: rows.reduce((a, r) => a + r.sessions, 0),
  visitors: rows.reduce((a, r) => a + r.visitors, 0),
  pages: top(sumDims(rows, 'pages'), 20, 'v'),
  land: top(sumDims(rows, 'land'), 12, 's'),
  chan: top(sumDims(rows, 'chan'), 14, 's'),
  camp: top(sumDims(rows, 'camp'), 20, 's'),
  refs: top(sumMap(rows, 'refs'), 12),
  dev: {
    mobile: rows.reduce((a, r) => a + r.dev.mobile, 0),
    tablet: rows.reduce((a, r) => a + r.dev.tablet, 0),
    desktop: rows.reduce((a, r) => a + r.dev.desktop, 0),
  },
  os: top(sumMap(rows, 'os'), 12),
  br: top(sumMap(rows, 'br'), 12),
  lang: sumMap(rows, 'lang'),
  hours: rows.reduce((a, r) => a.map((v, h) => v + r.hours[h]), Array(24).fill(0) as number[]),
  ev: top(sumMap(rows, 'ev'), 12),
  cs: top(sumMap(rows, 'cs'), 12),
  place: top(sumMap(rows, 'place'), 12),
  ftype: top(sumMap(rows, 'ftype'), 12),
  eng: rows.reduce(
    (a, r) => ({ n: a.n + r.eng.n, dur: a.dur + r.eng.dur, b: a.b + r.eng.b, multi: a.multi + r.eng.multi }),
    { n: 0, dur: 0, b: 0, multi: 0 },
  ),
});
const toDay = (r: Row): Day => ({
  day: r.day,
  views: r.views,
  visitors: r.visitors,
  sessions: r.sessions,
  wa: r.ev.whatsapp_click || 0,
  ph: r.ev.phone_click || 0,
  fm: r.ev.form_submit || 0,
});
function stats(n: number): Stats {
  daily ??= build();
  const cur = daily.slice(-n);
  const prev = daily.slice(-2 * n, -n);
  const heat = Array.from({ length: 7 }, () => Array(24).fill(0) as number[]);
  for (const r of cur) r.hours.forEach((v, h) => (heat[r.dow][h] += v));
  return { days: n, series: cur.map(toDay), prevSeries: prev.map(toDay), cur: summary(cur), prev: summary(prev), heat };
}

/* ---------- rute API ---------- */
// Demo membuka tampilan owner; tambahkan ?peran=klien di alamat untuk melihat tampilan akun klien.
const ROLE = new URLSearchParams(location.search).get('peran') === 'klien' ? 'klien' : 'owner';
const USER = { username: 'demo', name: ROLE === 'klien' ? 'Demo Klien' : 'Demo Admin', role: ROLE } as const;
const blocked = (what: string) => new ApiError(`${what} tidak tersedia di mode demo.`, 403);
const need = (name: string) => {
  const f = files.get(name);
  if (!f) throw new ApiError('Berkas tidak dikenal.', 404);
  return f;
};

export async function demoCall<T>(route: string, opts: Opts = {}): Promise<T> {
  const q = opts.query ?? {};
  const b = (opts.body ?? {}) as Record<string, string>;
  const out = ((): unknown => {
    switch (route) {
      case 'me':
        return { user: USER, csrf: 'demo', mode: 'demo', configured: true };
      case 'login':
        return { user: USER, csrf: 'demo' };
      case 'logout':
        return { ok: true };
      case 'password':
        throw blocked('Ganti password');
      case 'file': {
        const f = need(q.name);
        const d = drafts.get(q.name);
        return { name: q.name, content: f.content, sha: f.sha, draft: d ?? null } satisfies FileData;
      }
      case 'draft': {
        const f = need(b.name);
        drafts.set(b.name, {
          content: JSON.parse(b.content),
          user: USER.username,
          time: new Date().toISOString(),
          sha: f.sha,
        });
        return { ok: true, time: new Date().toISOString() };
      }
      case 'discard':
        drafts.delete(b.name);
        return { ok: true };
      case 'publish': {
        const f = need(b.name);
        if (b.sha && b.sha !== f.sha) throw new ApiError('Isi sudah diubah orang lain. Muat ulang halaman.', 409);
        const content = JSON.parse(b.content) as unknown;
        const sha = hash(JSON.stringify(content));
        files.set(b.name, { content, sha });
        drafts.delete(b.name);
        const list = history.get(b.name) ?? base(b.name);
        list.unshift({ id: sha.slice(0, 7), date: new Date().toISOString(), message: `Admin: ubah ${b.label} (Demo)` });
        history.set(b.name, list);
        activity.unshift({ t: new Date().toISOString(), u: USER.username, a: 'terbit', x: b.label });
        return { ok: true, sha };
      }
      case 'history': {
        if (!history.has(q.name)) history.set(q.name, base(q.name));
        return { items: history.get(q.name) };
      }
      case 'restore':
        throw blocked('Pulihkan versi');
      case 'media-list':
        return {
          items: Object.keys(uploads).map((p) => ({
            path: `/src/assets/uploads/${p.split('/').pop()}`,
            name: p.split('/').pop(),
            size: 0,
          })),
        };
      case 'upload':
        throw blocked('Unggah foto');
      case 'stats':
        return stats(Number(q.days || 14));
      case 'activity':
        return { items: activity };
      case 'status':
        return { mode: 'demo', state: 'live', label: 'Tayang (demo)', at: new Date().toISOString() };
      default:
        throw new ApiError('Rute tidak dikenal.', 404);
    }
  })();
  return out as T;
}
