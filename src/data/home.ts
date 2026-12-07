/**
 * Struktur konten homepage: menggabungkan TEKS dari kamus bahasa (src/i18n) dengan hal yang sama
 * di semua bahasa (gambar, ikon, tautan, angka).
 *
 * - Ubah teks: src/i18n/id.ts dan en.ts
 * - Ubah foto, urutan, atau angka: file ini
 *
 * Sumber isi: situs lama bangunasa.com. Hal yang belum ada datanya ditandai "PLACEHOLDER".
 */
import { t } from '../i18n';
import { TESTIMONIALS, FEATURED_MAX } from './testimonials';
import { getProjects } from './pages';
import proyek1 from '../assets/real/proyek-1.webp';
import proyek2 from '../assets/real/proyek-2.webp';
import proyek3 from '../assets/real/proyek-3.webp';
import proyek5 from '../assets/uploads/proyek-5.webp';
import karyaAbuOranye from '../assets/proof/karya-abu-oranye.webp';
import karyaPelanaAbu from '../assets/proof/karya-pelana-abu.webp';
import karyaCoklat from '../assets/proof/karya-coklat.webp';
import tim from '../assets/real/tim.webp';
import sertifikat1 from '../assets/real/sertifikat-1.webp';
import sertifikat2 from '../assets/real/sertifikat-2.webp';
import sertifikat3 from '../assets/real/sertifikat-3.webp';
import sertifikat4 from '../assets/real/sertifikat-4.webp';

const CONTACT = '/#kontak';

export type ProcessIcon = 'consult' | 'survey' | 'plan' | 'team' | 'calendar' | 'contract' | 'build' | 'handover';

export function getHome(lang?: string) {
  const h = t(lang).home;
  const isEn = lang === 'en';

  const HERO = {
    /**
     * Video latar, dua versi di public/video/: hero-hd.mp4 (1080p, layar lebar) dan hero-sd.mp4 (720p, HP dan koneksi
     * lambat); salah satu cukup. Tanpa file, hero otomatis memakai foto di bawah. Foto juga jadi cadangan saat video
     * belum siap, saat reduced-motion, dan saat mode hemat data.
     */
    video: { hd: 'video/hero-hd.mp4', sd: 'video/hero-sd.mp4' },
    image: proyek3,
    alt: h.hero.alt,
    waCta: h.hero.waCta,
    workLink: h.hero.workLink,
    tag: h.hero.tag,
    title: h.hero.title,
    lead: h.hero.lead,
    cta: { label: h.hero.cta, href: CONTACT },
  };

  /** Bukti perusahaan: legalitas dan sertifikat (ditampilkan di halaman Tentang dan strip legalitas). */
  const TRUST = {
    aria: h.trust.aria,
    legalLabel: h.trust.legalLabel,
    legal: h.trust.legal,
    certsLabel: h.trust.certsLabel,
    certsCaption: h.trust.certsCaption,
    /** Setiap sertifikat punya gambar utama dan lampiran. Urutan gambar = urutan teks di kamus. */
    certs: h.trust.certs.map((c, i) => ({
      ...c,
      image: [sertifikat1, sertifikat3][i],
      attachImage: [sertifikat2, sertifikat4][i],
    })),
  };

  const INTRO = {
    label: h.intro.label,
    text: h.intro.text,
    image: proyek1,
    imageAlt: h.intro.imageAlt,
    /** Lima keunggulan (dari compro) dan wilayah kerja (dari katalog). */
    why: h.intro.why,
  };

  // `plain`: tampil apa adanya tanpa animasi hitung (angka tahun tidak cocok dihitung dari 0).
  const STATS = [
    { value: 200, plain: false, suffix: '+', text: h.stats[0].text },
    { value: 2, plain: false, suffix: '', text: h.stats[1].text },
    { value: 10, plain: false, suffix: '+', text: h.stats[2].text },
  ];

  /** Dua kartu ringkas (B2B dan B2C) dengan ikon merek di tengah. Tidak memakai foto. */
  const AUDIENCE = {
    aria: h.audience.aria,
    cards: h.audience.cards.map((c, i) => ({
      ...c,
      tone: i === 0 ? 'b2b' : 'b2c',
      /** Indeks pilihan "jenis proyek" di form yang diisi otomatis saat kartu diklik (B2B: ruko, B2C: rumah). */
      prefill: i === 0 ? 1 : 0,
      href: CONTACT,
    })),
  };

  const SERVICES = {
    label: h.services.label,
    title: h.services.title,
    cta: h.services.cta,
    href: CONTACT,
    items: h.services.items.map((s, i) => ({
      ...s,
      // Dua layanan sesuai brief klien: Pembangunan Unit Baru dan Jasa Renovasi, keduanya dengan foto proyek asli.
      image: [proyek5, proyek2][i],
      fit: ['photo', 'photo'][i],
    })),
  };

  const all = getProjects(lang);
  const picked = all.filter((p) => p.featured);
  const homeProjects = picked.length > 0 ? picked : all;
  const WORK = {
    label: h.work.label,
    title: h.work.title,
    items: [
      ...homeProjects.map((p) => ({
        title: p.title,
        meta: p.meta,
        facts: [p.size, p.period].filter(Boolean).join(' · '),
        alt: p.alt,
        image: p.image,
        href: `/projects/${p.slug}`,
      })),
      // rumah lain dari halaman Portofolio dokumen Client's Journey (belum punya halaman rincian): kartu mengarah ke bagian bukti
      ...[proyek5, karyaAbuOranye, karyaPelanaAbu, karyaCoklat].map((image, i) => ({
        ...h.work.showcase[i],
        facts: '',
        image,
        href: '/projects#bukti',
      })),
    ],
    end: { ...h.work.end, href: CONTACT },
  };

  const icons: ProcessIcon[] = ['survey', 'plan', 'team', 'calendar', 'contract', 'consult', 'build', 'handover'];
  const PROCESS = {
    label: h.process.label,
    title: h.process.title,
    lead: h.process.lead,
    steps: h.process.steps.map((s, i) => ({ ...s, icon: icons[i] })),
  };

  /** Nama dan jabatan dibaca dari foto tim di situs lama. */
  const TEAM = { ...h.team, image: tim };

  /** Teks testimoni dari src/data/testimonials.ts, digabung dengan label UI dari kamus bahasa. */
  const QUOTE = {
    label: h.quote.label,
    title: h.quote.title,
    share: h.quote.share,
    shareCta: h.quote.shareCta,
    shareText: h.quote.shareText,
    doc: h.quote.doc,
    items: TESTIMONIALS.slice(0, FEATURED_MAX).map((x) => ({
      name: x.name,
      text: isEn ? (x.text.en ?? x.text.id) : x.text.id,
      /** Bahasa teks bila berbeda dari halaman (versi Inggris tanpa terjemahan menampilkan teks Indonesia). */
      textLang: isEn && !x.text.en ? 'id' : undefined,
      note: isEn ? (x.text.en ? h.quote.translated : h.quote.original) : '',
      photo: x.photo,
      /** Foto dokumentasi di bawah isi testimoni. */
      doc: x.doc
        ? {
            image: x.doc.image,
            sample: !!x.doc.sample,
            alt: (isEn ? x.doc.caption.en : undefined) || x.doc.caption.id || h.quote.doc.alt,
          }
        : undefined,
    })),
  };

  const FAQ = h.faq;

  return { HERO, TRUST, INTRO, STATS, AUDIENCE, SERVICES, WORK, PROCESS, TEAM, QUOTE, FAQ };
}
