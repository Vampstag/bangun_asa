/**
 * Ulasan Google Maps yang disinkronkan otomatis lewat Featurable (tools/sync-google-reviews.cjs, workflow sync-google-reviews.yml).
 * Isinya ada di src/data/content/google-reviews.json dan jangan diedit manual: akan ditimpa sinkronisasi berikutnya.
 * Kosong (belum tersambung) = beranda memakai testimoni manual dari src/data/testimonials.ts.
 */
import type { ImageMetadata } from 'astro';
import data from './content/google-reviews.json';
import { resolveImage } from './media';

export interface GoogleReview {
  author: string;
  authorUrl: string;
  photo?: ImageMetadata;
  rating: number;
  text: string;
  lang: string;
  /** Tanggal terbit (ISO). */
  time: string;
}

interface Raw {
  author?: string;
  authorUrl?: string;
  photo?: string;
  rating?: number;
  text?: string;
  lang?: string;
  time?: string;
}

export const GOOGLE = {
  rating: typeof data.rating === 'number' ? data.rating : null,
  count: typeof data.count === 'number' ? data.count : null,
  url: /^https:\/\//.test(data.url ?? '') ? data.url : '',
  reviews: (data.reviews as Raw[])
    .filter((r) => r.text?.trim() && (r.rating ?? 0) >= 1) // entri setengah jadi dilewati
    .map((r): GoogleReview => ({
      author: (r.author ?? '').trim() || 'Pengguna Google',
      authorUrl: /^https:\/\//.test(r.authorUrl ?? '') ? r.authorUrl! : '',
      photo: resolveImage(r.photo),
      rating: Math.min(5, Math.max(1, Math.round(r.rating ?? 5))),
      text: r.text!.trim(),
      lang: r.lang || 'id',
      time: r.time ?? '',
    })),
};
