/**
 * Statistik pengunjung milik sendiri (dibaca di Analitik admin). Tanpa cookie, tanpa menyimpan apa pun di browser
 * pengunjung, dan tanpa mengirim isian pribadi. Yang dikirim: halaman, asal kunjungan (referrer, parameter utm_*, kode
 * klik iklan), lebar layar, lama dan kedalaman gulir per halaman, dan jenis klik. Asal kunjungan diingat hanya di memori
 * halaman selama pengunjung berpindah halaman di situs ini (tidak disimpan), jadi muat ulang halaman menghitung sesi baru.
 * Dikirim lewat sendBeacon ke public/admin/api/hit.php; kegagalan apa pun diabaikan. Tidak aktif saat `npm run dev`.
 */
const URL = '/admin/api/hit.php';

interface Source {
  ref: string;
  us: string;
  um: string;
  uc: string;
  cid: string;
  land: string;
}

let source: Source | null = null;
let views = 0;
let interacted = false;
let newSession = true;
let sessionStart = Date.now();
let pageStart = Date.now();
let maxScroll = 0;
let pageLeft = true;
let finalSent = false;

function origin(): Source {
  if (source) return source;
  const q = new URLSearchParams(location.search);
  const clip = (k: string) => (q.get(k) ?? '').slice(0, 60);
  source = {
    ref: document.referrer,
    us: clip('utm_source'),
    um: clip('utm_medium'),
    uc: clip('utm_campaign'),
    cid: q.has('ttclid') ? 'tt' : q.has('fbclid') ? 'fb' : q.has('gclid') ? 'gg' : '',
    land: location.pathname,
  };
  return source;
}

function send(data: Record<string, unknown>) {
  if (import.meta.env.DEV || import.meta.env.PUBLIC_DEMO === '1' || location.pathname.includes('/admin')) return;
  try {
    const body = JSON.stringify({ ...origin(), ...data });
    if (navigator.sendBeacon) navigator.sendBeacon(URL, new Blob([body], { type: 'text/plain' }));
    else void fetch(URL, { method: 'POST', body, keepalive: true }).catch(() => undefined);
  } catch {
    /* diabaikan */
  }
}

/** Satu tampilan halaman. Halaman pertama sejak situs dibuka dihitung sebagai awal sesi. */
export function hitView() {
  views++;
  pageStart = Date.now();
  maxScroll = 0;
  pageLeft = false;
  send({
    type: 'view',
    path: location.pathname,
    w: window.innerWidth,
    lang: document.documentElement.lang,
    ns: newSession ? 1 : 0,
  });
  newSession = false;
}

export function hitEvent(name: string, params: Record<string, string>) {
  interacted = true;
  send({
    type: 'event',
    name,
    path: location.pathname,
    cs: params.cs ?? '',
    placement: params.placement ?? '',
    project: params.project ?? '',
  });
}

/** Pengunjung meninggalkan halaman: kirim lama tinggal dan kedalaman gulir. */
function leave(final: boolean) {
  if (views === 0 || pageLeft) return;
  pageLeft = true;
  const first = final && !finalSent;
  if (first) finalSent = true;
  send({
    type: 'leave',
    path: location.pathname,
    dur: Math.min(Math.round((Date.now() - pageStart) / 1000), 1800),
    sc: maxScroll,
    fe: first ? 1 : 0,
    sv: views,
    si: interacted ? 1 : 0,
    sd: Math.min(Math.round((Date.now() - sessionStart) / 1000), 7200),
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener(
    'scroll',
    () => {
      const el = document.documentElement;
      const p = Math.round(
        ((window.scrollY + window.innerHeight) / Math.max(el.scrollHeight, window.innerHeight)) * 100,
      );
      if (p > maxScroll) maxScroll = Math.min(p, 100);
    },
    { passive: true },
  );
  // pindah halaman di dalam situs (transisi Astro)
  document.addEventListener('astro:before-preparation', () => leave(false));
  // menutup tab atau berpindah aplikasi
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') leave(true);
    else {
      // kembali ke halaman yang sama: lama tinggal berikutnya dihitung dari sekarang
      pageLeft = false;
      pageStart = Date.now();
      sessionStart = Date.now();
    }
  });
  window.addEventListener('pagehide', () => leave(true));
}
