/**
 * Testimoni klien. Isinya ada di src/data/content/testimonials.json dan diedit lewat CMS (/admin/),
 * tapi bisa juga diedit langsung di file JSON itu.
 *
 * Yang tampil: foto profil (atau avatar inisial), nama, isi testimoni, dan bila ada foto dokumentasi (serah terima, hasil
 * akhir, kunjungan lapangan) tepat di bawah isinya; foto itu bisa diklik untuk diperbesar.
 * Tampilannya slider horizontal (geser atau tombol panah). Maksimal `FEATURED_MAX` testimoni yang dipakai, supaya
 * deretannya tidak terlalu panjang. Yang memiliki foto dokumentasi didahulukan, lalu yang memiliki foto profil, sisanya mengikuti urutan di file.
 *
 * Aturan praktis:
 * - Hanya masukkan testimoni asli dan yang pengirimnya mengizinkan namanya (dan fotonya, kalau ada) ditampilkan.
 * - Teks Indonesia wajib. Teks Inggris opsional: kalau kosong, versi Inggris menampilkan teks Indonesia aslinya
 *   dengan catatan "Original in Indonesian", jadi tidak perlu menerjemahkan dulu.
 * - Foto profil opsional (tanpa foto dipakai avatar inisial). Foto dokumentasi opsional, tetapi dianjurkan: bikin testimoni terasa nyata.
 *   Hanya foto asli proyek atau klien tersebut, dan yang orang di dalamnya mengizinkan. Jangan pakai foto stok atau foto orang lain dari internet.
 */
import type { ImageMetadata } from 'astro';
import data from './content/testimonials.json';
import { resolveImage } from './media';

/** Jumlah testimoni maksimal yang tampil di section. */
export const FEATURED_MAX = 8;

export interface Testimonial {
  name: string;
  text: { id: string; en?: string };
  photo?: ImageMetadata;
  /** Foto dokumentasi di bawah isi testimoni. `sample` = contoh tata letak untuk pratinjau (bukan foto asli). */
  doc?: { image: ImageMetadata; caption: { id: string; en?: string }; sample?: boolean };
}

interface RawTestimonial {
  name?: string;
  text_id?: string;
  text_en?: string;
  photo?: string;
  doc_photo?: string;
  doc_caption_id?: string;
  doc_caption_en?: string;
}

export const TESTIMONIALS: Testimonial[] = (data.items as RawTestimonial[])
  .filter((i) => i.name?.trim() && i.text_id?.trim()) // entri setengah jadi dilewati, tidak merusak halaman
  .map((i) => ({
    name: i.name!.trim(),
    text: { id: i.text_id!.trim(), en: i.text_en?.trim() || undefined },
    photo: resolveImage(i.photo),
    doc: ((): Testimonial['doc'] => {
      const image = resolveImage(i.doc_photo);
      return image
        ? { image, caption: { id: i.doc_caption_id?.trim() ?? '', en: i.doc_caption_en?.trim() || undefined } }
        : undefined;
    })(),
  }))
  // yang berdokumentasi didahulukan, lalu yang berfoto profil; sort bersifat stabil, jadi urutan di antara yang sama tidak berubah
  .sort((a, b) => Number(!!b.doc) * 2 + Number(!!b.photo) - (Number(!!a.doc) * 2 + Number(!!a.photo)));

/**
 * Pratinjau (build PUBLIC_DEMO=1, mis. GitHub Pages) tanpa satu pun foto dokumentasi asli: empat testimoni pertama diberi foto proyek klien
 * sebagai contoh tata letak, dengan penanda "Foto contoh" di halaman. Tidak pernah ikut build produksi.
 */
if (import.meta.env.PUBLIC_DEMO === '1' && !TESTIMONIALS.some((t) => t.doc)) {
  TESTIMONIALS.slice(0, 4).forEach((t, i) => {
    const image = resolveImage(`/src/assets/uploads/proyek-${i + 1}.webp`);
    if (image) t.doc = { image, caption: { id: '' }, sample: true };
  });
}
