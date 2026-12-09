/** Klien untuk API admin (public/admin/api/api.php). */

const BASE = '/admin/api/api.php';

/** Mode demo (pratinjau statis tanpa PHP): hanya pada build PUBLIC_DEMO=1; bila tidak, berkas demo tidak ikut dibangun. */
let demo: typeof import('./demo') | null = null;
export const demoMode = import.meta.env.PUBLIC_DEMO === '1';
export const ready: Promise<void> = demoMode
  ? import('./demo').then((m) => {
      demo = m;
    })
  : Promise.resolve();

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

let csrf = '';
export const setCsrf = (v: string) => (csrf = v);

async function call<T>(
  route: string,
  opts: { method?: string; body?: unknown; query?: Record<string, string> } = {},
): Promise<T> {
  await ready;
  if (demo) return demo.demoCall<T>(route, opts);
  const q = new URLSearchParams({ r: route, ...(opts.query ?? {}) });
  let res: Response;
  try {
    res = await fetch(`${BASE}?${q}`, {
      method: opts.method ?? 'GET',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(csrf ? { 'X-CSRF': csrf } : {}) },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
  } catch {
    throw new ApiError('Tidak ada koneksi ke server. Periksa internet Anda.', 0);
  }
  const text = await res.text();
  let data: unknown = null;
  try {
    data = JSON.parse(text);
  } catch {
    // PHP mati atau API belum terpasang: balasan bukan JSON
  }
  if (!res.ok || data === null || typeof data !== 'object') {
    const msg = (data as { error?: string } | null)?.error;
    throw new ApiError(
      msg ?? 'Server admin tidak menjawab dengan benar. Pastikan PHP aktif dan API terpasang.',
      res.status || 500,
    );
  }
  return data as T;
}

export interface User {
  username: string;
  name: string;
  /** owner: akses penuh. klien: tanpa pelacakan, privasi, SEO, dan identitas situs (daftar di owner-only.json). */
  role: 'owner' | 'klien';
}

/** Peran akun yang sedang masuk. Bawaan klien (paling terbatas) sampai server menjawab. */
export const session = { owner: false };
export interface Me {
  user: User | null;
  csrf: string;
  mode: string;
  configured: boolean;
}
export interface Draft {
  content: unknown;
  user: string;
  time: string;
  sha: string;
}
export interface FileData {
  name: string;
  content: unknown;
  sha: string;
  draft: Draft | null;
}
export interface HistoryItem {
  id: string;
  date: string;
  message: string;
}
/** Penghitung per baris tabel: s sesi, v tampilan, wa/ph/fm klik, b pantulan, d+dn durasi, c50/c90 gulir. */
export interface Counters {
  s?: number;
  v?: number;
  wa?: number;
  ph?: number;
  fm?: number;
  b?: number;
  d?: number;
  dn?: number;
  c50?: number;
  c90?: number;
}
export interface Summary {
  views: number;
  sessions: number;
  visitors: number;
  pages: Record<string, Counters>;
  land: Record<string, Counters>;
  chan: Record<string, Counters>;
  camp: Record<string, Counters>;
  refs: Record<string, number>;
  dev: Record<string, number>;
  os: Record<string, number>;
  br: Record<string, number>;
  lang: Record<string, number>;
  hours: number[];
  ev: Record<string, number>;
  cs: Record<string, number>;
  place: Record<string, number>;
  ftype: Record<string, number>;
  eng: { n: number; dur: number; b: number; multi: number };
}
export interface Day {
  day: string;
  views: number;
  visitors: number;
  sessions: number;
  wa: number;
  ph: number;
  fm: number;
}
export interface Stats {
  days: number;
  series: Day[];
  prevSeries: Day[];
  cur: Summary;
  prev: Summary;
  /** jumlah tampilan per hari dalam minggu (0 = Minggu) dan jam */
  heat: number[][];
}
export interface Status {
  mode: string;
  state: 'live' | 'working' | 'failed' | 'unknown' | 'local';
  label: string;
  at?: string;
}
export interface Activity {
  t: string;
  u: string;
  a: string;
  x: string;
}

export const api = {
  me: () => call<Me>('me'),
  login: (username: string, password: string) =>
    call<{ user: User; csrf: string }>('login', { method: 'POST', body: { username, password } }),
  logout: () => call<{ ok: true }>('logout', { method: 'POST' }),
  password: (current: string, next: string) =>
    call<{ ok: true }>('password', { method: 'POST', body: { current, new: next } }),
  file: (name: string) => call<FileData>('file', { query: { name } }),
  draft: (name: string, content: unknown, sha: string) =>
    call<{ ok: true; time: string }>('draft', {
      method: 'POST',
      body: { name, content: JSON.stringify(content), sha },
    }),
  discard: (name: string) => call<{ ok: true }>('discard', { method: 'POST', body: { name } }),
  publish: (name: string, content: unknown, sha: string, label: string) =>
    call<{ ok: true; sha: string }>('publish', {
      method: 'POST',
      body: { name, content: JSON.stringify(content), sha, label },
    }),
  history: (name: string) => call<{ items: HistoryItem[] }>('history', { query: { name } }),
  restore: (name: string, id: string, label: string) =>
    call<{ ok: true }>('restore', { method: 'POST', body: { name, id, label } }),
  mediaList: () => call<{ items: { path: string; name: string; size: number }[] }>('media-list'),
  upload: (name: string, data: string) => call<{ path: string }>('upload', { method: 'POST', body: { name, data } }),
  stats: (days: number) => call<Stats>('stats', { query: { days: String(days) } }),
  activity: () => call<{ items: Activity[] }>('activity'),
  status: () => call<Status>('status'),
};

/** Alamat gambar repo untuk ditampilkan di admin (lewat API, karena gambar ada di dalam repo). */
export const mediaUrl = (path: string) =>
  demo ? demo.mediaUrl(path) : `${BASE}?r=media&path=${encodeURIComponent(path)}`;

/** Awalan alamat situs (kosong di domain utama, "/bangun_asa" di pratinjau GitHub Pages). */
export const siteBase = import.meta.env.BASE_URL.replace(/\/$/, '');
