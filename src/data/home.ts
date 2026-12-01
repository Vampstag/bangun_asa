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
import { TESTIMONIALS, FEATURED_MAX, TESTIMONIAL_PHOTOS, GALLERY_MAX, GALLERY_IS_SAMPLE } from './testimonials';
import { resolveImage } from './media';
import projectsData from './content/projects.json';
import proyek1 from '../assets/real/proyek-1.webp';
import proyek2 from '../assets/real/proyek-2.webp';
import proyek3 from '../assets/real/proyek-3.webp';
import proyek5 from '../assets/uploads/proyek-5.webp';
import tim from '../assets/real/tim.webp';
import sertifikat1 from '../assets/real/sertifikat-1.webp';
import sertifikat2 from '../assets/real/sertifikat-2.webp';
import sertifikat3 from '../assets/real/sertifikat-3.webp';
import sertifikat4 from '../assets/real/sertifikat-4.webp';

const CONTACT = '/#kontak';

interface RawProject {
  title_id?: string;
  title_en?: string;
  meta_id?: string;
  meta_en?: string;
  image?: string;
  alt_id?: string;
  alt_en?: string;
}

export type ProcessIcon = 'consult' | 'survey' | 'plan' | 'contract' | 'build' | 'quality' | 'handover';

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

  const WORK = {
    label: h.work.label,
    title: h.work.title,
    items: (projectsData.items as RawProject[]).flatMap((p) => {
      const image = resolveImage(p.image);
      const title = (isEn ? p.title_en : '') || p.title_id;
      if (!image || !title?.trim()) return [];
      return [
        {
          title: title.trim(),
          meta: ((isEn ? p.meta_en : '') || p.meta_id || '').trim(),
          alt: ((isEn ? p.alt_en : '') || p.alt_id || title).trim(),
          image,
          href: CONTACT,
        },
      ];
    }),
    end: { ...h.work.end, href: CONTACT },
  };

  const icons: ProcessIcon[] = ['consult', 'survey', 'plan', 'contract', 'build', 'quality', 'handover'];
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
    gallery: h.quote.gallery,
    /** true = foto contoh untuk pratinjau (bukan foto asli); halaman memberi penanda. */
    gallerySample: GALLERY_IS_SAMPLE,
    /** Foto dokumentasi bersama klien (diunggah manual di admin). */
    photos: TESTIMONIAL_PHOTOS.slice(0, GALLERY_MAX).map((p) => ({
      image: p.image,
      alt: (isEn ? p.caption.en : undefined) || p.caption.id || h.quote.gallery.alt,
    })),
    items: TESTIMONIALS.slice(0, FEATURED_MAX).map((x) => ({
      name: x.name,
      text: isEn ? (x.text.en ?? x.text.id) : x.text.id,
      /** Bahasa teks bila berbeda dari halaman (versi Inggris tanpa terjemahan menampilkan teks Indonesia). */
      textLang: isEn && !x.text.en ? 'id' : undefined,
      note: isEn ? (x.text.en ? h.quote.translated : h.quote.original) : '',
      photo: x.photo,
    })),
  };

  const FAQ = h.faq;

  return { HERO, TRUST, INTRO, STATS, AUDIENCE, SERVICES, WORK, PROCESS, TEAM, QUOTE, FAQ };
}
