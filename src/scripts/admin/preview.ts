/**
 * Pratinjau: halaman situs yang sebenarnya dimuat di iframe (satu asal, jadi bisa dibaca), lalu teks yang sedang
 * diedit dipasang ke elemen yang memuat teks lama. Ini tampilan sementara di browser: yang tayang di situs
 * tetap hasil build setelah diterbitkan. Teks yang dipecah per kata oleh animasi pun dicocokkan lewat isi teksnya.
 */
import { h } from './dom';

export interface Edit {
  path: string;
  from: string;
  to: string;
}

/** Bandingkan teks tanpa spasi dan penanda baris "|" supaya judul bertingkat tetap cocok. */
const norm = (s: string) => s.replace(/[\s|]+/g, '');

/** Semua teks di dalam sebuah nilai (teks, daftar, objek) sebagai pasangan jalur → teks. */
export function flatten(value: unknown, path: string, out: Map<string, string> = new Map()): Map<string, string> {
  if (typeof value === 'string') out.set(path, value);
  else if (Array.isArray(value)) value.forEach((v, i) => flatten(v, `${path}.${i}`, out));
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) flatten(v, `${path}.${k}`, out);
  return out;
}

export function diffTexts(path: string, published: unknown, current: unknown): Edit[] {
  const a = flatten(published, path);
  const b = flatten(current, path);
  const edits: Edit[] = [];
  for (const [p, to] of b) {
    const from = a.get(p);
    if (from !== undefined && from !== to && norm(from).length >= 2) edits.push({ path: p, from, to });
  }
  return edits;
}

interface Bound {
  key: string;
  orig: string;
}

export class Preview {
  readonly el: HTMLElement;
  private frame: HTMLIFrameElement;
  private holder: HTMLElement;
  private url = '';
  private ready = false;
  private bound = new Map<Element, Bound>();
  private edits: Edit[] = [];
  private lastFocus = '';

  constructor(onClose: () => void) {
    this.frame = h('iframe', { title: 'Pratinjau situs', loading: 'eager' });
    this.holder = h('div', { class: 'pv__f', 'data-mode': 'phone' }, this.frame);
    const mode = h(
      'div',
      { class: 'seg', role: 'group', 'aria-label': 'Ukuran pratinjau' },
      h('button', { type: 'button', 'aria-pressed': 'true', onClick: () => this.setMode('phone') }, 'HP'),
      h('button', { type: 'button', 'aria-pressed': 'false', onClick: () => this.setMode('desktop') }, 'Desktop'),
    );
    this.el = h(
      'aside',
      { class: 'pv', 'aria-label': 'Pratinjau' },
      h(
        'div',
        { class: 'pv__h' },
        h('h2', null, 'Pratinjau'),
        h(
          'div',
          { class: 'page__actions' },
          mode,
          h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onClick: onClose }, 'Tutup'),
        ),
      ),
      this.holder,
      h(
        'p',
        { class: 'fld__h' },
        'Tampilan sementara di browser ini. Situs yang tayang berubah setelah Anda menerbitkan.',
      ),
    );
    this.frame.addEventListener('load', () => {
      this.ready = true;
      this.bound.clear();
      // beri waktu animasi masuk dan layar pembuka selesai sebelum teks dipasang
      window.setTimeout(() => this.run(), 600);
      window.setTimeout(() => this.run(), 2200);
    });
  }

  private setMode(m: 'phone' | 'desktop') {
    this.holder.dataset.mode = m;
    const [a, b] = Array.from(this.el.querySelectorAll<HTMLButtonElement>('.seg button'));
    a.setAttribute('aria-pressed', String(m === 'phone'));
    b.setAttribute('aria-pressed', String(m === 'desktop'));
  }

  load(url: string) {
    if (url === this.url) return;
    this.url = url;
    this.ready = false;
    try {
      sessionStorage.setItem('ba-intro', '1'); // layar pembuka singkat saja di pratinjau
    } catch {
      /* diabaikan */
    }
    this.frame.src = url;
  }

  apply(edits: Edit[], focusPath = '') {
    this.edits = edits;
    this.lastFocus = focusPath;
    this.run();
  }

  private setText(el: Element, to: string | undefined, orig: string) {
    if (to === undefined) {
      el.innerHTML = orig;
      return;
    }
    el.textContent = '';
    to.split('|').forEach((line, i) => {
      if (i) el.appendChild(el.ownerDocument.createElement('br'));
      el.appendChild(el.ownerDocument.createTextNode(line));
    });
  }

  private run() {
    const doc = this.frame.contentDocument;
    if (!this.ready || !doc?.body) return;
    const map = new Map<string, Edit>();
    for (const e of this.edits) map.set(norm(e.from), e);

    // elemen yang sudah diganti: perbarui, atau kembalikan bila ubahannya dibatalkan
    for (const [el, info] of this.bound) {
      if (!doc.contains(el)) {
        this.bound.delete(el);
        continue;
      }
      const e = map.get(info.key);
      this.setText(el, e?.to, info.orig);
      if (!e) this.bound.delete(el);
    }
    // cari elemen baru yang memuat teks lama
    if (map.size) {
      for (const el of Array.from(doc.body.querySelectorAll('*'))) {
        if (this.bound.has(el) || el.closest('script,style,svg,iframe')) continue;
        const tc = el.textContent ?? '';
        if (tc.length < 2 || tc.length > 1500) continue;
        const key = norm(tc);
        const e = map.get(key);
        if (!e) continue;
        // pilih elemen terdalam yang memuat teks itu
        if (Array.from(el.children).some((c) => norm(c.textContent ?? '') === key)) continue;
        // satu teks bisa muncul di beberapa tempat (mis. judul dan menu): ganti semuanya
        this.bound.set(el, { key, orig: el.innerHTML });
        this.setText(el, e.to, el.innerHTML);
      }
    }
    // gulir ke teks yang sedang diedit
    const focus = this.edits.find((e) => e.path === this.lastFocus);
    if (focus) {
      const key = norm(focus.from);
      for (const [el, info] of this.bound)
        if (info.key === key) {
          el.scrollIntoView({ block: 'center', behavior: 'smooth' });
          break;
        }
      this.lastFocus = '';
    }
  }
}
