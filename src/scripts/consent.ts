/**
 * Izin cookie untuk pixel iklan (Google Analytics, TikTok, Meta). Tag-nya ada di Analytics.astro sebagai
 * <script type="text/plain" data-consent="…"> dan tidak berjalan sampai pengunjung menekan Terima. Pilihan disimpan di
 * localStorage ("ba-consent": granted | denied); statistik sendiri (hit.ts) tidak memakai ini karena tanpa cookie.
 * Tanpa pixel, bilahnya tidak dirender dan skrip ini tidak melakukan apa-apa.
 */
const KEY = 'ba-consent';
type Choice = 'granted' | 'denied' | null;
type Fn = (...args: unknown[]) => void;
type Tags = Window & { gtag?: Fn; ttq?: { page: Fn }; fbq?: Fn };

function read(): Choice {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}
function write(v: Exclude<Choice, null>) {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* penyimpanan diblokir: pilihan berlaku sampai halaman dimuat ulang */
  }
}

let active = false;

/**
 * Jalankan tag yang tertahan. `sendView` hanya true bila pengunjung baru saja menekan Terima: kunjungan halaman yang sedang
 * dibuka dikirim sekarang. Pada muat halaman biasa, kunjungan dikirim oleh leads.ts (astro:page-load).
 */
function activate(sendView: boolean) {
  if (active) return;
  active = true;
  for (const s of Array.from(document.querySelectorAll<HTMLScriptElement>('script[type="text/plain"][data-consent]'))) {
    const run = document.createElement('script');
    if (s.dataset.src) {
      run.src = s.dataset.src;
      run.async = true;
    } else run.textContent = s.textContent;
    document.head.appendChild(run);
  }
  if (!sendView) return;
  const w = window as Tags;
  w.gtag?.('event', 'page_view', { page_location: location.href, page_title: document.title });
  w.ttq?.page();
  w.fbq?.('track', 'PageView');
}

/** Hapus cookie pelacak yang sudah terpasang (milik situs ini) saat pengunjung menarik persetujuan. */
function clearCookies() {
  const parts = location.hostname.split('.');
  const domains = [
    '',
    location.hostname,
    `.${location.hostname}`,
    parts.length > 2 ? `.${parts.slice(-2).join('.')}` : '',
  ];
  for (const raw of document.cookie.split(';')) {
    const name = raw.split('=')[0].trim();
    if (!/^(_ga|_gid|_gat|_fbp|_fbc|_ttp|ttcsid|_tt_)/.test(name)) continue;
    for (const d of domains)
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ''}`;
  }
}

const bar = () => document.getElementById('ba-consent');

function sync() {
  const el = bar();
  if (!el) return; // tanpa pixel: tidak ada bilah
  const c = read();
  if (c === 'granted') activate(false);
  el.hidden = c !== null;
}

document.addEventListener('click', (e) => {
  const t = e.target as Element;
  const choice = t.closest?.('[data-consent]');
  if (choice instanceof HTMLButtonElement && choice.closest('#ba-consent')) {
    const was = read();
    const yes = choice.dataset.consent === 'yes';
    write(yes ? 'granted' : 'denied');
    const el = bar();
    if (el) el.hidden = true;
    if (yes) activate(true);
    else if (was === 'granted' || active) {
      // tag sudah sempat berjalan: bersihkan cookie dan muat ulang supaya tidak ada yang tersisa di halaman
      clearCookies();
      location.reload();
    }
    return;
  }
  // tautan "Pengaturan cookie" di footer membuka bilah lagi
  if (t.closest?.('[data-consent-open]')) {
    const el = bar();
    if (el) el.hidden = false;
  }
});

document.addEventListener('astro:page-load', sync);
if (document.readyState !== 'loading') sync();
