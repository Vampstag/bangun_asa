/**
 * Pemutar video pengganti model 3D di HP lemah (mode ringan, lihat perf.ts). Videonya direkam dari model 3D yang sama
 * (public/video/models/, kecil dan sudah dikompres). Tidak ada WebGL: pemutarannya ringan bagi HP lemah.
 * - Layanan: diputar berulang selama terlihat, dijeda saat keluar layar.
 * - Proses: satu video, tiap langkah 3 detik. Begitu pengunjung menggulir ke sebuah langkah, video melompat ke awal langkah
 *   itu, memutarnya sekali, lalu berhenti di akhir langkah.
 * Hemat data atau "kurangi animasi": video tidak diunduh, yang tampil hanya poster.
 */
export const stillOnly = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/** Delapan langkah proses ke tujuh babak video (lihat WARP di scenes.ts): survei, penawaran, dua langkah diam, SPK, diam, pembangunan, penyelesaian. */
const SEGMENT = [0, 1, 2, 2, 3, 3, 4, 6];

export function watchVideo(v: HTMLVideoElement, signal: AbortSignal, steps?: Element | null) {
  if (stillOnly()) return;
  const seg = Number(v.dataset.seg ?? 0);
  const wide = matchMedia('(min-width: 901px)');
  let visible = false;
  let step = -1;
  let timer = 0;
  let queued = false;

  // sama dengan garis aktif di motion.ts dan viewer.ts (58% tinggi layar di desktop, 76% di HP)
  const stepNow = () => {
    if (!steps) return 0;
    const r = steps.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * (wide.matches ? 0.58 : 0.76) - r.top) / r.height));
    return Math.min(7, Math.floor(p * 8));
  };
  const run = () => {
    queued = false;
    if (!visible) return;
    if (!seg) {
      v.play().catch(() => undefined);
      return;
    }
    const s = stepNow();
    if (s === step) return;
    step = s;
    window.clearTimeout(timer);
    v.currentTime = SEGMENT[s] * seg;
    v.play().catch(() => undefined);
    timer = window.setTimeout(() => v.pause(), seg * 1000 - 60);
  };

  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src;
        run();
      } else {
        v.pause();
        window.clearTimeout(timer);
        step = -1;
      }
    },
    { rootMargin: '120px' },
  );
  io.observe(v);
  if (seg) {
    addEventListener(
      'scroll',
      () => {
        if (queued || !visible) return;
        queued = true;
        requestAnimationFrame(run);
      },
      { passive: true, signal },
    );
  }
  signal.addEventListener('abort', () => {
    io.disconnect();
    window.clearTimeout(timer);
    v.pause();
  });
}
