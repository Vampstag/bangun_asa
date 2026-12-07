/**
 * Daftar section untuk navigasi samping (SideNav.astro), per halaman, berurutan dari atas ke bawah.
 * Isinya id elemen di halaman; label tampilnya ada di kamus bahasa (ui.side). Section yang tidak ada di halaman
 * (mis. media sosial bila belum ada video) dilewati otomatis oleh skrip.
 */
export type SidePage = 'home' | 'projects' | 'services' | 'calculator' | 'about';

export const SIDE_NAV: Record<SidePage, string[]> = {
  home: [
    'top',
    'alasan',
    'karya',
    'layanan',
    'hitung',
    'testimoni',
    'bukti',
    'proses',
    'faq',
    'sosial',
    'legalitas',
    'kontak',
  ],
  projects: ['top', 'proyek', 'bukti', 'kontak'],
  services: ['top', 'cakupan', 'proses', 'faq', 'kontak'],
  calculator: ['top', 'kalkulator', 'dasar', 'catatan', 'kontak'],
  about: ['top', 'cerita', 'visi', 'alasan', 'tim', 'legalitas', 'kontak'],
};
