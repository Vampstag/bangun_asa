/**
 * Data halaman dalam (Proyek, Layanan, Tentang). Teks ada di src/i18n (kunci "pages"); daftar proyek dibaca dari
 * src/data/content/projects.json (diedit lewat CMS), sama seperti bagian "Karya terpilih" di beranda.
 */
import type { ImageMetadata } from 'astro';
import { t } from '../i18n';
import { resolveImage } from './media';
import projectsData from './content/projects.json';

interface RawProject {
  title_id?: string;
  title_en?: string;
  meta_id?: string;
  meta_en?: string;
  image?: string;
  alt_id?: string;
  alt_en?: string;
  width?: number;
  length?: number;
  start?: string;
  end?: string;
  desc_id?: string;
  desc_en?: string;
  featured?: boolean;
  video?: string;
  design?: boolean;
  photos?: { image?: string; caption_id?: string; caption_en?: string }[];
}

export interface ProjectPhoto {
  image: ImageMetadata;
  caption: string;
}

export type ProjectType = 'new' | 'renovation';

export interface ArchiveProject {
  title: string;
  /** Alamat halaman rinci, mis. "rumah-bu-l-malang". Sama di semua bahasa; dibuat dari judul dan kota bahasa Indonesia. */
  slug: string;
  /** Penjelasan singkat proyek. Kosong bila belum diisi. */
  desc: string;
  /** Foto tambahan setelah foto utama, urut seperti di CMS. */
  photos: ProjectPhoto[];
  /** Alamat video di folder public, mis. "/video/nama.mp4". Kosong bila tidak ada. */
  video: string;
  /** Foto tambahan dan videonya berupa rancangan 3D, bukan dokumentasi lapangan. */
  design: boolean;
  /** Teks jenis dan kota seperti yang diisi di CMS, mis. "Renovasi · Tuban". */
  meta: string;
  type: ProjectType;
  /** Kota diambil dari bagian setelah "·" pada meta (Indonesia). Kosong bila tidak ada. */
  city: string;
  alt: string;
  /** Tampil di Karya terpilih beranda (foto utama rumah jadi yang estetis). */
  featured: boolean;
  image: ImageMetadata;
  /** Ukuran denah lantai 1 (lebar x panjang) dan luasnya, mis. "6,5 × 10,5 m" dan "68 m²". Kosong bila belum diisi. */
  size: string;
  area: string;
  /** Waktu pengerjaan, mis. "Mar – Okt 2026". Kosong bila belum diisi. */
  period: string;
  /** Luas denah dalam m² (0 bila belum ada ukuran), untuk slider dan urutan. */
  areaM2: number;
  /** Bulan terakhir proyek (selesai atau foto terakhir, bila kosong bulan mulai) dan bulan mulai, format YYYYMM, untuk urutan. */
  until: number;
  began: number;
  /** Indeks pilihan "jenis proyek" di form: 0 = rumah tinggal, 5 = renovasi. */
  prefill: number;
}

const num = (n: number, lang?: string) =>
  new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'id-ID', { maximumFractionDigits: 2 }).format(n);

/** "2026-03" jadi bulan dan tahun; mengembalikan null bila formatnya tidak dikenali. */
function month(v: string | undefined, lang?: string) {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec((v ?? '').trim());
  if (!m) return null;
  const mon = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', { month: 'short', timeZone: 'UTC' })
    .format(new Date(Date.UTC(+m[1], +m[2] - 1, 1)))
    .replace('.', '');
  return { year: m[1], mon, key: m[1] + m[2] };
}

function period(start?: string, end?: string, lang?: string) {
  const a = month(start, lang);
  const b = month(end, lang);
  if (!a) return b ? `${b.mon} ${b.year}` : '';
  if (!b || a.key === b.key) return `${a.mon} ${a.year}`;
  return a.year === b.year ? `${a.mon} – ${b.mon} ${b.year}` : `${a.mon} ${a.year} – ${b.mon} ${b.year}`;
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const ym = (v?: string) => {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec((v ?? '').trim());
  return m ? Number(m[1] + m[2]) : 0;
};

export function getProjects(lang?: string): ArchiveProject[] {
  const isEn = lang === 'en';
  const used = new Set<string>();
  return (projectsData.items as RawProject[])
    .flatMap((p) => {
      const image = resolveImage(p.image);
      const title = ((isEn ? p.title_en : '') || p.title_id || '').trim();
      if (!image || !title) return [];
      const metaId = (p.meta_id ?? '').trim();
      const areaM2 = p.width && p.length ? Math.round(p.width * p.length) : 0;
      // Alamat dibuat dari teks Indonesia agar sama di kedua bahasa; bila kembar diberi nomor.
      const base = slugify(`${p.title_id || title} ${metaId.split('·')[1] ?? ''}`) || 'proyek';
      let slug = base;
      for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
      used.add(slug);
      const type: ProjectType = /renovasi/i.test(metaId) ? 'renovation' : 'new';
      return [
        {
          title,
          slug,
          desc: ((isEn ? p.desc_en : '') || p.desc_id || '').trim(),
          photos: (p.photos ?? []).flatMap((ph) => {
            const img = resolveImage(ph.image);
            return img ? [{ image: img, caption: ((isEn ? ph.caption_en : '') || ph.caption_id || '').trim() }] : [];
          }),
          video: (p.video ?? '').trim(),
          design: p.design === true,
          meta: ((isEn ? p.meta_en : '') || metaId).trim(),
          type,
          city: metaId.split('·')[1]?.trim() ?? '',
          alt: ((isEn ? p.alt_en : '') || p.alt_id || title).trim(),
          featured: p.featured === true,
          image,
          size: p.width && p.length ? `${num(p.width, lang)} × ${num(p.length, lang)} m` : '',
          area: p.width && p.length ? `${num(Math.round(p.width * p.length), lang)} m²` : '',
          period: period(p.start, p.end, lang),
          areaM2,
          until: ym(p.end) || ym(p.start),
          began: ym(p.start),
          prefill: type === 'renovation' ? 5 : 0,
        },
      ];
    })
    .sort((a, b) => b.until - a.until || b.began - a.began);
}

export function getPages(lang?: string) {
  const p = t(lang);
  const services = t(lang).home.services;
  return {
    projects: p.pages.projects,
    services: {
      ...p.pages.services,
      /** Judul dan ringkasan tiap layanan dipakai bersama dengan beranda. */
      items: services.items.map((s, i) => ({
        ...s,
        scope: p.pages.services.scopes[i],
      })),
      cta: services.cta,
    },
    about: p.pages.about,
  };
}
