/** State admin: model dari server render, berkas isi yang dibuka, draf otomatis, dan penerbitan. */
import type { Section } from '../../admin/model';
import { api, ApiError, type Draft } from './api';

export interface Model {
  sections: Section[];
  defaults: { id: Record<string, unknown>; en: Record<string, unknown> };
  logo: string;
  mark: string;
}
export const model: Model = JSON.parse(document.getElementById('ba-model')?.textContent ?? '{}');

export type Lang = 'id' | 'en';
export const clone = <T>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));
export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

type Listener = () => void;

/** Satu berkas isi (mis. copy.json) yang sedang diedit. */
export class FileState {
  current: unknown;
  published: unknown;
  sha: string;
  draft: Draft | null;
  /** status simpan draf: 'idle' | 'saving' | 'saved' | 'error' */
  save: 'idle' | 'saving' | 'saved' | 'error' = 'idle';
  savedAt = '';
  private timer = 0;
  private listeners = new Set<Listener>();

  constructor(
    readonly name: string,
    content: unknown,
    sha: string,
    draft: Draft | null,
  ) {
    this.published = clone(content);
    this.sha = sha;
    this.draft = draft;
    this.current = draft ? clone(draft.content) : clone(content);
    if (draft && same(this.current, this.published)) this.draft = null;
  }

  get dirty() {
    return !same(this.current, this.published);
  }

  on(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private emit() {
    for (const fn of this.listeners) fn();
    window.dispatchEvent(new CustomEvent('ba:file'));
  }

  /** Dipanggil setiap kali `current` berubah: simpan draf otomatis setelah jeda singkat. */
  touch() {
    this.emit();
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => void this.flush(), 1200);
  }

  async flush() {
    window.clearTimeout(this.timer);
    this.save = 'saving';
    this.emit();
    try {
      if (this.dirty) {
        const r = await api.draft(this.name, this.current, this.sha);
        this.savedAt = r.time;
        this.save = 'saved';
      } else if (this.draft) {
        await api.discard(this.name);
        this.draft = null;
        this.save = 'idle';
      } else this.save = 'idle';
    } catch {
      this.save = 'error';
    }
    this.emit();
  }

  /** Terbitkan ke situs. Melempar ApiError bila ditolak. */
  async publish(label: string) {
    window.clearTimeout(this.timer);
    const r = await api.publish(this.name, this.current, this.sha, label);
    this.sha = r.sha;
    this.published = clone(this.current);
    this.draft = null;
    this.save = 'idle';
    this.emit();
  }

  /** Buang draf: kembali ke versi yang sudah terbit. */
  async discard() {
    window.clearTimeout(this.timer);
    this.current = clone(this.published);
    this.draft = null;
    this.save = 'idle';
    this.emit();
    try {
      await api.discard(this.name);
    } catch {
      /* draf lama tidak berbahaya; akan tertimpa draf berikutnya */
    }
  }
}

const cache = new Map<string, Promise<FileState>>();
/** Berkas yang sudah selesai dimuat, untuk penanda "belum terbit" di menu. */
export const loaded = new Map<string, FileState>();

export function loadFile(name: string, fresh = false): Promise<FileState> {
  if (fresh) {
    cache.delete(name);
    loaded.delete(name);
  }
  let p = cache.get(name);
  if (!p) {
    p = api.file(name).then((f) => {
      const fs = new FileState(name, f.content, f.sha, f.draft);
      loaded.set(name, fs);
      window.dispatchEvent(new CustomEvent('ba:file'));
      return fs;
    });
    p.catch(() => cache.delete(name));
    cache.set(name, p);
  }
  return p;
}

export function forgetFiles() {
  cache.clear();
  loaded.clear();
}

export function errorMessage(e: unknown): string {
  return e instanceof ApiError || e instanceof Error ? e.message : 'Terjadi kesalahan.';
}

/* ---------- teks per bahasa (copy.json) ---------- */
type Copy = Record<Lang, Record<string, unknown>>;

export function copyDefault(lang: Lang, path: string): unknown {
  return model.defaults[lang][path];
}

/** Nilai yang tampil di situs: ubahan bila ada, jika tidak teks bawaan. */
export function copyGet(fs: FileState, lang: Lang, path: string, from: 'current' | 'published' = 'current'): unknown {
  const c = (from === 'current' ? fs.current : fs.published) as Copy;
  return path in (c[lang] ?? {}) ? c[lang][path] : copyDefault(lang, path);
}

export function copySet(fs: FileState, lang: Lang, path: string, value: unknown) {
  const c = fs.current as Copy;
  c[lang] ??= {};
  if (same(value, copyDefault(lang, path))) delete c[lang][path];
  else c[lang][path] = value;
  fs.touch();
}

/** Apakah bagian ini punya perubahan yang belum terbit? Bagian teks berbagi satu berkas, jadi diperiksa per kolom. */
export function sectionDirty(section: Section, fs: FileState | undefined): boolean {
  if (!fs || !fs.dirty) return false;
  if (section.kind === 'data') return true;
  return section.groups.some((g) =>
    g.fields.some((f) =>
      (['id', 'en'] as Lang[]).some((l) => !same(copyGet(fs, l, f.k), copyGet(fs, l, f.k, 'published'))),
    ),
  );
}

export function copyIsChanged(fs: FileState, lang: Lang, path: string): boolean {
  return path in ((fs.current as Copy)[lang] ?? {});
}

export function copyReset(fs: FileState, lang: Lang, path: string) {
  delete (fs.current as Copy)[lang]?.[path];
  fs.touch();
}
