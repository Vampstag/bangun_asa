/**
 * Testimoni klien. Isinya ada di src/data/content/testimonials.json dan diedit lewat CMS (/admin/),
 * tapi bisa juga diedit langsung di file JSON itu.
 *
 * Yang tampil hanya: foto (atau avatar inisial), nama, dan isi testimoni.
 * Tampilannya slider horizontal (geser atau tombol panah). Maksimal `FEATURED_MAX` testimoni yang dipakai, supaya
 * deretannya tidak terlalu panjang. Yang memiliki foto (dokumentasi nyata) selalu didahulukan, sisanya mengikuti urutan di file.
 *
 * Aturan praktis:
 * - Hanya masukkan testimoni asli dan yang pengirimnya mengizinkan namanya (dan fotonya, kalau ada) ditampilkan.
 * - Teks Indonesia wajib. Teks Inggris opsional: kalau kosong, versi Inggris menampilkan teks Indonesia aslinya
 *   dengan catatan "Original in Indonesian", jadi tidak perlu menerjemahkan dulu.
 * - Foto opsional (tanpa foto dipakai avatar inisial). Jangan pakai foto profil orang lain dari internet tanpa izin orangnya.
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
}

interface RawTestimonial {
  name?: string;
  text_id?: string;
  text_en?: string;
  photo?: string;
}

export const TESTIMONIALS: Testimonial[] = (data.items as RawTestimonial[])
  .filter((i) => i.name?.trim() && i.text_id?.trim()) // entri setengah jadi dilewati, tidak merusak halaman
  .map((i) => ({
    name: i.name!.trim(),
    text: { id: i.text_id!.trim(), en: i.text_en?.trim() || undefined },
    photo: resolveImage(i.photo),
  }))
  // dokumentasi nyata (foto) didahulukan; sort bersifat stabil, jadi urutan di antara yang sama tidak berubah
  .sort((a, b) => Number(!!b.photo) - Number(!!a.photo));

/** Pratinjau (build PUBLIC_DEMO=1, mis. GitHub Pages) tanpa foto asli: galeri memakai foto proyek sebagai contoh tata letak. Tidak pernah ikut build produksi. */
export const GALLERY_SAMPLE = import.meta.env.PUBLIC_DEMO === '1';

/** Foto dokumentasi bersama klien (diunggah manual lewat admin, menu Testimoni): tampil sebagai galeri di bawah slider dan bisa diperbesar. */
export const GALLERY_MAX = 12;

export interface TestimonialPhoto {
  image: ImageMetadata;
  caption: { id: string; en?: string };
}

interface RawPhoto {
  image?: string;
  caption_id?: string;
  caption_en?: string;
}

export const TESTIMONIAL_PHOTOS: TestimonialPhoto[] = [];
for (const p of ((data as { photos?: RawPhoto[] }).photos ?? []) as RawPhoto[]) {
  const image = resolveImage(p.image);
  if (image)
    TESTIMONIAL_PHOTOS.push({
      image,
      caption: { id: p.caption_id?.trim() ?? '', en: p.caption_en?.trim() || undefined },
    });
}

// Pratinjau tanpa foto asli: foto proyek klien dipakai sebagai contoh tata letak galeri (bukan dokumentasi klien, jadi diberi penanda di halaman).
export const GALLERY_IS_SAMPLE = GALLERY_SAMPLE && TESTIMONIAL_PHOTOS.length === 0;
if (GALLERY_IS_SAMPLE) {
  for (const n of [1, 2, 3, 4, 5]) {
    const image = resolveImage(`/src/assets/uploads/proyek-${n}.webp`);
    if (image) TESTIMONIAL_PHOTOS.push({ image, caption: { id: '', en: undefined } });
  }
}
