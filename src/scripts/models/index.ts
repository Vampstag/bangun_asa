/**
 * Pintu masuk model 3D. Three.js (±600 KB) baru diunduh saat sebuah model hampir terlihat di layar,
 * jadi halaman tetap ringan untuk pengunjung yang tidak menggulir sampai sana.
 *
 * Membangun model itu berat, jadi dikerjakan satu per satu dan hanya saat gulir sedang tenang (perf.ts). Di HP lemah (mode
 * ringan) tidak ada yang dimuat otomatis: yang tampil poster, dan model 3D baru dimuat bila pengunjung menekan tombolnya.
 */
import type { Mounted } from './viewer';
import { heavy, isLite, onLite } from '../perf';

let active: Mounted[] = [];
let io: IntersectionObserver | null = null;
let ac: AbortController | null = null;
let page = 0;

const release = () => {
  io?.disconnect();
  io = null;
  for (const m of active) m.dispose();
  active = [];
};

const stop = () => {
  page++;
  release();
  ac?.abort();
  ac = null;
};

const load = (el: HTMLElement, mine: number) =>
  heavy(() =>
    import('./viewer').then(({ mount }) => {
      if (mine !== page) return;
      const m = mount(el);
      if (m) active.push(m);
      else el.closest('[data-m3d-wrap]')?.classList.add('is-off');
    }),
  );

const init = () => {
  stop();
  const mine = page;
  const els = [...document.querySelectorAll<HTMLElement>('[data-model]')];
  if (!els.length) return;
  ac = new AbortController();
  const { signal } = ac;

  // tombol "Putar model 3D" (dipakai di mode ringan)
  document.addEventListener(
    'click',
    (e) => {
      const btn = (e.target as Element).closest<HTMLButtonElement>('[data-m3d-go]');
      const el = btn?.closest('[data-m3d-wrap]')?.querySelector<HTMLElement>('[data-model]');
      if (!btn || !el || btn.disabled) return;
      btn.disabled = true;
      btn.textContent = btn.dataset.loading ?? '…';
      load(el, mine);
    },
    { signal },
  );
  // HP ternyata lemah (terukur setelah halaman berjalan): lepas model yang sudah jalan, poster kembali tampil
  onLite(release, signal);
  if (isLite()) return;

  const started = new Set<Element>();
  const near = matchMedia('(pointer: coarse)').matches || innerWidth < 700 ? '500px' : '1400px';
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting || started.has(e.target)) continue;
        started.add(e.target);
        load(e.target as HTMLElement, mine);
      }
    },
    { rootMargin: near },
  );
  for (const el of els) io.observe(el);
};

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', stop);
