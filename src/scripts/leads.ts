/**
 * Prospek dari situs: (1) pilihan CS dan (2) pelacakan klik.
 *
 * Pilihan CS (permintaan klien): setiap tombol WhatsApp umum dan form penawaran membuka jendela berisi semua CS aktif,
 * lalu pesan yang sudah terisi dikirim ke CS yang dipilih. Tautan yang memang menuju orang tertentu (daftar CS di menu,
 * footer, popup, dan jendela itu sendiri) ditandai data-wa-fixed dan langsung membuka WhatsApp.
 *
 * Pelacakan: setiap klik WhatsApp, telepon, kirim form, sosial, dan peta dikirim ke GA4, TikTok Pixel, dan
 * Meta Pixel bila ID-nya diisi (dashboard, "Pelacakan iklan dan statistik"). Isian pribadi (nama, lokasi) tidak dikirim.
 */
import { hitEvent, hitView } from './hit';

interface Cs {
  name: string;
  tel: string;
}
interface Contact {
  cs: Cs[];
}
type Fn = (...args: unknown[]) => void;
type Tags = Window & {
  gtag?: Fn;
  ttq?: { track: Fn; page: Fn };
  fbq?: Fn;
  __baEvents?: { name: string; params: Record<string, string> }[];
};

const digits = (tel: string) => tel.replace(/\D/g, '');

function contact(): Contact | null {
  try {
    return JSON.parse(document.getElementById('ba-contact')?.textContent ?? 'null') as Contact | null;
  } catch {
    return null;
  }
}

/**
 * Buka jendela pilih CS untuk satu tautan WhatsApp; pesan di tautan itu ikut ke CS yang dipilih.
 * false bila jendelanya tidak ada (hanya satu CS aktif), jadi tautannya dibiarkan berjalan biasa.
 */
export function chooseCs(url: string, place: string): boolean {
  const dialog = document.querySelector<HTMLDialogElement>('[data-wa-dialog]');
  if (!dialog) return false;
  const query = url.includes('?') ? url.slice(url.indexOf('?')) : '';
  dialog.dataset.place = place;
  for (const a of dialog.querySelectorAll<HTMLAnchorElement>('a[data-wa-num]'))
    a.href = `https://wa.me/${a.dataset.waNum}${query}`;
  dialog.showModal();
  // tanpa ini tombol tutup langsung bergaris fokus; tombol Tab tetap masuk ke isi jendela
  (document.activeElement as HTMLElement | null)?.blur();
  return true;
}

/** Dari bagian mana klik terjadi (dipakai untuk melihat tombol mana yang menghasilkan chat). */
function placement(el: Element): string {
  // klik di jendela pilih CS dicatat atas nama tombol yang membukanya
  const dialog = el.closest<HTMLElement>('[data-wa-dialog]');
  if (dialog) return dialog.dataset.place ?? 'pilih_cs';
  const places: [string, string][] = [
    ['.wa-pop', 'pilih_cs'],
    ['[data-wa-pill]', 'tombol_melayang'],
    ['.menu', 'menu'],
    ['.hdr', 'header'],
    ['.ftr', 'footer'],
    ['.hero', 'hero'],
    ['.cph', 'ajakan_foto'],
  ];
  for (const [sel, name] of places) if (el.closest(sel)) return name;
  return el.closest('section[id]')?.id || 'lainnya';
}

const TIKTOK: Record<string, string> = { whatsapp_click: 'Contact', phone_click: 'Contact', form_submit: 'SubmitForm' };
const META: Record<string, string> = { whatsapp_click: 'Contact', phone_click: 'Contact', form_submit: 'Lead' };

export function track(name: string, params: Record<string, string> = {}) {
  const w = window as Tags;
  const data = { page: location.pathname, ...params };
  hitEvent(name, params);
  (w.__baEvents ??= []).push({ name, params: data });
  if (import.meta.env.DEV) console.debug('[lacak]', name, data);
  w.gtag?.('event', name, data);
  if (name in TIKTOK) {
    w.gtag?.('event', 'generate_lead', { method: name, ...data });
    w.ttq?.track(TIKTOK[name], { content_name: params.placement ?? name });
    w.fbq?.('track', META[name], { content_name: params.placement ?? name });
  }
}

document.addEventListener(
  'click',
  (e) => {
    const target = e.target as Element;
    const dialog = target.closest?.<HTMLDialogElement>('[data-wa-dialog]');
    // tombol tutup, atau klik di latar gelap
    if (dialog && (target === dialog || target.closest('[data-wa-close]'))) return dialog.close();
    const a = target.closest?.('a');
    if (!a) return;
    const href = a.getAttribute('href') ?? '';
    const where = placement(a);
    if (href.startsWith('https://wa.me/') && !a.closest('[data-wa-fixed]') && chooseCs(href, where)) {
      e.preventDefault();
      return;
    }
    // ditutup setelah tautannya sempat terbuka
    if (dialog) setTimeout(() => dialog.close());
    if (href.startsWith('https://wa.me/')) {
      const num = href.slice('https://wa.me/'.length).split('?')[0];
      const cs = contact()?.cs.find((p) => digits(p.tel) === num);
      track('whatsapp_click', { placement: where, cs: cs?.name ?? 'lainnya' });
    } else if (href.startsWith('tel:')) track('phone_click', { placement: where });
    else if (/tiktok\.com|instagram\.com/.test(href))
      track('social_click', { placement: where, network: href.includes('tiktok') ? 'tiktok' : 'instagram' });
    else if (/maps\.app\.goo\.gl|google\.com\/maps/.test(href)) track('directions_click', { placement: where });
  },
  { capture: true },
);

document.addEventListener('astro:page-load', () => {
  const w = window as Tags;
  hitView();
  w.gtag?.('event', 'page_view', { page_location: location.href, page_title: document.title });
  w.ttq?.page();
  w.fbq?.('track', 'PageView');
});
