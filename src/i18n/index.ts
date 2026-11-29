import { id, type Dict } from './id';
import { en } from './en';
import copy from '../data/content/copy.json';

export type Lang = 'id' | 'en';
export const LANGS: Lang[] = ['id', 'en'];
export const DEFAULT_LANG: Lang = 'id';

/**
 * Teks yang diubah lewat admin (/admin) disimpan di src/data/content/copy.json sebagai pasangan
 * "jalur.teks": nilai, per bahasa, mis. {"id": {"home.hero.title": "Judul baru|Baris dua"}}.
 * Di sini nilainya ditimpakan ke kamus bawaan (id.ts dan en.ts). Jalur yang tidak dikenal diabaikan,
 * jadi isi copy.json yang usang tidak pernah merusak build.
 */
type Overrides = Record<string, unknown>;

function apply(base: Dict, overrides: Overrides): Dict {
  const out = structuredClone(base) as unknown as Record<string, unknown>;
  for (const [path, value] of Object.entries(overrides)) {
    const keys = path.split('.');
    let node: unknown = out;
    for (let i = 0; i < keys.length - 1 && node && typeof node === 'object'; i++)
      node = (node as Record<string, unknown>)[keys[i]];
    const last = keys[keys.length - 1];
    if (!node || typeof node !== 'object' || !(last in (node as object))) continue;
    // tipe harus sama dengan bawaan (teks diganti teks, daftar diganti daftar)
    const current = (node as Record<string, unknown>)[last];
    if (Array.isArray(current) !== Array.isArray(value) || typeof current !== typeof value) continue;
    (node as Record<string, unknown>)[last] = value;
  }
  return out as unknown as Dict;
}

const over = copy as unknown as Record<Lang, Overrides>;
const dict: Record<Lang, Dict> = { id: apply(id, over.id ?? {}), en: apply(en, over.en ?? {}) };

/** Kamus untuk satu bahasa. Bahasa tak dikenal jatuh ke bahasa Indonesia. */
export const t = (lang?: string): Dict => dict[lang === 'en' ? 'en' : 'id'];
