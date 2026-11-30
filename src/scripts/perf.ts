/**
 * Mode ringan untuk HP lemah. Penentuannya ada di <head> (Layout.astro) supaya sudah berlaku sebelum halaman digambar:
 * hemat data, jaringan 2G/3G, RAM 2 GB atau kurang, HP dengan 4 inti atau kurang, atau terukur patah-patah beberapa detik
 * pertama (median frame lebih dari 45 ms). Hasil ukur tersimpan selama tab terbuka. Uji manual: tambahkan ?lite atau ?full
 * pada alamat.
 *
 * Mode ringan: tanpa layar pembuka, tanpa video hero, tanpa smooth scroll dan animasi gulir, tanpa blur, dan tanpa WebGL
 * otomatis (ikon 3D jadi gambar datar, model 3D diganti poster dengan tombol "Putar model 3D").
 */
export const isLite = () => document.documentElement.dataset.perf === 'lite';

/** Dipanggil bila perangkat baru ketahuan lemah setelah halaman berjalan (hasil ukur frame). */
export function onLite(fn: () => void, signal?: AbortSignal) {
  document.addEventListener('ba:lite', fn, { once: true, signal });
}

let lastScroll = 0;
let watching = false;
const watch = () => {
  if (watching) return;
  watching = true;
  addEventListener('scroll', () => (lastScroll = performance.now()), { passive: true });
};

/** Menjalankan pekerjaan berat setelah gulir berhenti sebentar dan browser lengang, supaya tidak menyendat saat menggulir. */
function whenCalm(run: () => void) {
  watch();
  const attempt = () => {
    if (performance.now() - lastScroll < 220) return void setTimeout(attempt, 120);
    if ('requestIdleCallback' in window) requestIdleCallback(() => run(), { timeout: 1500 });
    else setTimeout(run, 60);
  };
  attempt();
}

let chain: Promise<void> = Promise.resolve();
/** Antrean pekerjaan berat (membangun model 3D): satu per satu, masing-masing menunggu gulir tenang. */
export function heavy(job: () => unknown): void {
  chain = chain.then(
    () =>
      new Promise<void>((done) => {
        whenCalm(() => {
          Promise.resolve()
            .then(job)
            .catch(() => undefined)
            .finally(() => done());
        });
      }),
  );
}
