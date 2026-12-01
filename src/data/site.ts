/**
 * Fakta situs yang sama di semua bahasa (kontak, legalitas, sosial, peta, kredit).
 * Kontak dan sosial media diedit lewat CMS (src/data/content/settings.json); sisanya tetap di sini.
 * Teks yang diterjemahkan ada di src/i18n/id.ts dan en.ts.
 * Link internal ditulis dari root situs, mis. '/#karya'; awalan bahasa (/en) ditambahkan otomatis oleh href().
 *
 * Sumber data: situs lama bangunasa.com (kontak, alamat, legalitas, sosial) dan tautan Google Maps resmi.
 */
import type { Lang } from '../i18n';
import { t } from '../i18n';
import settings from './content/settings.json';
import { CALC_ENABLED } from './calculator';

/**
 * Nomor yang diketik manusia ("0851 3851 6234") diubah ke format internasional ("+6285138516234")
 * untuk tautan tel: dan WhatsApp. Editor cukup mengetik nomor seperti biasa, tidak perlu format khusus.
 */
export function toTel(display: string): string {
  const d = display.replace(/[^\d+]/g, '');
  if (d.startsWith('+')) return d;
  if (d.startsWith('62')) return `+${d}`;
  if (d.startsWith('0')) return `+62${d.slice(1)}`;
  return `+62${d}`;
}

interface RawPhone {
  name?: string;
  display?: string;
  /** false = sedang tidak menerima chat (cuti, dll.): tidak tampil dan tidak dapat giliran */
  active?: boolean;
}

/** Hanya nomor yang lengkap (nama dan angka) yang dipakai; entri setengah jadi dari CMS dilewati. */
const complete = (settings.phones as RawPhone[]).filter((p) => p.name?.trim() && p.display?.trim());
const active = complete.filter((p) => p.active !== false);
// kalau semua dimatikan, nomor pertama tetap dipakai supaya situs tidak pernah tanpa kontak
const phones = (active.length ? active : complete.slice(0, 1)).map((p) => ({
  name: p.name!.trim(),
  display: p.display!.trim(),
  tel: toTel(p.display!),
}));

/** 'giliran' = sekali ketuk, pengunjung dibagi rata ke CS aktif. 'pilih' = pengunjung memilih sendiri. */
const waMode: 'giliran' | 'pilih' = (settings as { wa_mode?: string }).wa_mode === 'pilih' ? 'pilih' : 'giliran';

/** Titik peta: koordinat "lintang,bujur" (klik kanan di Google Maps lalu salin angkanya) dan tautan profil Google Maps. */
const FALLBACK_POINT = '-6.8835457,112.0428209';
const rawCoords = ((settings as { map_coords?: string }).map_coords ?? '').replace(/\s+/g, '');
const coords = /^-?\d{1,3}(\.\d+)?,-?\d{1,3}(\.\d+)?$/.test(rawCoords) ? rawCoords : FALLBACK_POINT;
const rawUrl = ((settings as { map_url?: string }).map_url ?? '').trim();
const mapPoint = {
  embedUrl: `https://www.google.com/maps?q=${coords}&z=17&t=h&output=embed`, // t=h: satelit dengan label jalan
  openUrl: /^https:\/\//.test(rawUrl) ? rawUrl : `https://www.google.com/maps/search/?api=1&query=${coords}`,
  destination: coords,
};

export const SITE = {
  brand: 'Bangun Asa Konstruksi',
  legalName: 'PT Bangun Asa Konstruksi',
  contact: {
    // Diedit lewat CMS: src/data/content/settings.json
    address: settings.address.trim(),
    /** Kantor kedua (Malang). Kosong bila tidak diisi di admin. */
    office: ((settings as { office_address?: string }).office_address ?? '').trim(),
    /** Nomor customer service. Nomor pertama jadi nomor WhatsApp utama (tombol, form, tautan). */
    phones,
    waMode,
    /** Nomor WhatsApp utama: tanpa "+" dan tanpa spasi (dari nomor CS pertama). */
    whatsapp: (phones[0]?.tel ?? '').replace('+', ''),
    /** Peta di footer dan menu. Titik dan tautannya diedit di admin (Kontak dan sosial, "Peta lokasi"). */
    map: mapPoint,
  },
  social: [
    { label: 'Instagram', href: settings.instagram.trim() },
    { label: 'TikTok', href: settings.tiktok.trim() },
  ].filter((s) => s.href),
  /** Legalitas badan usaha (dari halaman Tentang Kami situs lama). */
  legal: {
    name: 'PT BANGUN ASA KONSTRUKSI',
    nib: '1106260081441',
    ahu: 'AHU-A095587.AH.01.30.Tahun 2026',
  },
  credit: { prefix: 'Designed & developed by', name: 'MDKG', href: 'https://hellodimas.my.id/' },
};

/* ---------- bahasa + link helpers ---------- */

const norm = (p: string) => p.replace(/\/index\.html$/, '').replace(/\/+$/, '') || '/';
const base = () => import.meta.env.BASE_URL.replace(/\/$/, '');
const EXTERNAL = /^(mailto:|tel:|https?:|#)/i;

/** Bahasa dari path URL: "/en/..." adalah Inggris, selain itu Indonesia. */
export function langOf(path: string): Lang {
  const rest = path.slice(base().length);
  return rest === '/en' || rest.startsWith('/en/') ? 'en' : 'id';
}

/** Menambahkan awalan bahasa pada path internal. "/" → "/en/" untuk Inggris. */
function localize(path: string, lang: Lang): string {
  const prefix = lang === 'en' ? '/en' : '';
  return base() + prefix + (path === '/' && prefix ? '/' : path);
}

/** URL halaman yang sama dalam bahasa lain. */
export function altLangUrl(current: string): string {
  const rest = current.slice(base().length);
  if (langOf(current) === 'en') return base() + (rest.replace(/^\/en/, '') || '/');
  return base() + '/en' + (rest === '/' ? '/' : rest);
}

/** Link yang menunjuk ke halaman yang sama dijadikan '#hash' agar smooth scroll jalan tanpa reload. */
export function href(to: string, current: string): string {
  if (EXTERNAL.test(to)) return to;
  const [path, hash] = to.split('#');
  const target = localize(path || '/', langOf(current));
  if (norm(target) === norm(current)) return hash ? `#${hash}` : '#top';
  return target + (hash ? `#${hash}` : '');
}

/** True jika link menunjuk halaman ini (tanpa hash), untuk penanda menu aktif. */
export function isCurrent(to: string, current: string): boolean {
  if (EXTERNAL.test(to) || to.includes('#')) return false;
  return norm(localize(to, langOf(current))) === norm(current);
}

/** Tautan WhatsApp dengan pesan terisi (default: pesan sapaan sesuai bahasa). */
export function whatsappUrl(lang: Lang, text?: string, number: string = SITE.contact.whatsapp): string {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text ?? t(lang).whatsappText)}`;
}

/** Item menu yang boleh tampil. Kalkulator disembunyikan di produksi sampai tarifnya dikonfirmasi (lihat calculator.json). */
export function visibleNav<T extends { href: string }>(nav: T[]): T[] {
  return nav.filter((n) => CALC_ENABLED || n.href !== '/calculator');
}
