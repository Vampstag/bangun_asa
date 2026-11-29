/** Pembangkit formulir: satu fungsi per jenis kolom, semuanya bekerja lewat "binding" get/set. */
import type { Field } from '../../admin/model';
import { api, mediaUrl } from './api';
import { confirmBox, h, icon, modal, toast } from './dom';
import { clone, errorMessage } from './store';

export interface Binding {
  get(): unknown;
  set(value: unknown): void;
  /** hanya untuk teks: apakah sudah berbeda dari bawaan, dan cara mengembalikannya */
  changed?(): boolean;
  reset?(): void;
}

type FieldOf<T extends Field['t']> = Extract<Field, { t: T }>;

const str = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v));

/** Anak dari binding objek: membaca dan menulis satu kunci tanpa mengubah objek aslinya di tempat. */
function child(parent: Binding, key: string): Binding {
  return {
    get: () => (parent.get() as Record<string, unknown> | undefined)?.[key],
    set(v) {
      const next = clone((parent.get() as Record<string, unknown>) ?? {});
      next[key] = v;
      parent.set(next);
    },
  };
}

export function renderField(f: Field, b: Binding): HTMLElement {
  switch (f.t) {
    case 'text':
    case 'url':
      return textField(f, b);
    case 'area':
    case 'title':
      return areaField(f, b);
    case 'num':
      return numField(f, b);
    case 'bool':
      return boolField(f, b);
    case 'select':
      return selectField(f, b);
    case 'image':
      return imageField(f, b);
    case 'list':
      return listField(f, b);
    case 'obj':
      return objField(f, b);
  }
}

/* ---------- pembungkus label ---------- */
function wrap(f: Field, b: Binding, control: HTMLElement, extra?: HTMLElement | null): HTMLElement {
  const root = h('div', { class: 'fld' });
  const sync = () => root.classList.toggle('is-changed', Boolean(b.changed?.()));
  const reset = b.reset
    ? h(
        'button',
        {
          type: 'button',
          title: 'Kembalikan ke teks bawaan',
          onClick: () => {
            b.reset?.();
            const fresh = renderField(f, b);
            root.replaceWith(fresh);
          },
        },
        'Kembalikan',
      )
    : null;
  const label = h('div', { class: 'fld__l' }, h('span', null, f.label), reset);
  root.append(label, control);
  if (f.hint) root.append(h('p', { class: 'fld__h' }, f.hint));
  if (extra) root.append(extra);
  const update = () => {
    sync();
    if (reset) reset.style.display = b.changed?.() ? '' : 'none';
  };
  update();
  control.addEventListener('input', update);
  control.addEventListener('change', update);
  return root;
}

function validate(f: FieldOf<'text' | 'area' | 'title' | 'url'>, input: HTMLInputElement, err: HTMLElement) {
  const v = input.value.trim();
  let msg = '';
  if (f.req && !v) msg = 'Wajib diisi.';
  else if (f.pattern && !new RegExp(f.pattern).test(v)) msg = f.patternMsg ?? 'Format tidak sesuai.';
  else if (f.t === 'url' && v && !/^https?:\/\/\S+$/.test(v)) msg = 'Tulis tautan lengkap, diawali https://';
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  err.textContent = msg;
}

function textField(f: FieldOf<'text' | 'area' | 'title' | 'url'>, b: Binding) {
  const err = h('p', { class: 'fld__e', role: 'alert' });
  const input = h('input', { class: 'in', type: f.t === 'url' ? 'url' : 'text', value: str(b.get()) });
  input.addEventListener('input', () => {
    b.set(input.value);
    validate(f, input, err);
  });
  input.addEventListener('blur', () => validate(f, input, err));
  validate(f, input, err);
  if (!input.value && !f.req) {
    input.setAttribute('aria-invalid', 'false');
    err.textContent = '';
  }
  return wrap(f, b, input, err);
}

function grow(ta: HTMLTextAreaElement) {
  ta.style.height = 'auto';
  ta.style.height = `${Math.max(38, ta.scrollHeight + 2)}px`;
}

function areaField(f: FieldOf<'text' | 'area' | 'title' | 'url'>, b: Binding) {
  const isTitle = f.t === 'title';
  const ta = h('textarea', { class: 'ta', rows: isTitle ? 2 : 3 });
  ta.value = isTitle ? str(b.get()).split('|').join('\n') : str(b.get());
  ta.addEventListener('input', () => {
    b.set(isTitle ? ta.value.replace(/\r?\n/g, '|') : ta.value);
    grow(ta);
  });
  // tinggi awal dihitung setelah masuk ke halaman
  requestAnimationFrame(() => grow(ta));
  new IntersectionObserver((es, o) => {
    if (es.some((e) => e.isIntersecting)) {
      grow(ta);
      o.disconnect();
    }
  }).observe(ta);
  return wrap(f, b, ta);
}

function numField(f: FieldOf<'num'>, b: Binding) {
  const v = b.get();
  const input = h('input', {
    class: 'in',
    type: 'number',
    inputmode: f.int ? 'numeric' : 'decimal',
    min: f.min,
    max: f.max,
    step: f.step ?? (f.int ? 1 : 'any'),
    value: typeof v === 'number' ? String(v) : '',
  });
  const err = h('p', { class: 'fld__e', role: 'alert' });
  input.addEventListener('input', () => {
    const n = input.valueAsNumber;
    const bad = Number.isNaN(n) || (f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max);
    input.setAttribute('aria-invalid', String(bad));
    err.textContent = bad
      ? `Isi angka${f.min !== undefined ? ` antara ${f.min}` : ''}${f.max !== undefined ? ` dan ${f.max}` : ''}.`
      : '';
    if (!bad) b.set(f.int ? Math.round(n) : n);
  });
  return wrap(f, b, input, err);
}

function boolField(f: FieldOf<'bool'>, b: Binding) {
  const cb = h('input', { type: 'checkbox', checked: Boolean(b.get()) });
  cb.addEventListener('change', () => b.set(cb.checked));
  const sw = h('label', { class: 'sw' }, cb, h('i'), h('span', null, f.label));
  const root = h('div', { class: 'fld' }, sw);
  if (f.hint) root.append(h('p', { class: 'fld__h' }, f.hint));
  return root;
}

function selectField(f: FieldOf<'select'>, b: Binding) {
  const sel = h(
    'select',
    { class: 'sel' },
    f.options.map((o) => h('option', { value: o.v }, o.l)),
  );
  sel.value = str(b.get()) || f.options[0].v;
  sel.addEventListener('change', () => b.set(sel.value));
  return wrap(f, b, sel);
}

/* ---------- foto ---------- */
function imageField(f: FieldOf<'image'>, b: Binding) {
  const thumb = h('div', { class: 'img__t' });
  const draw = () => {
    thumb.replaceChildren();
    const p = str(b.get());
    if (p.startsWith('/src/assets/')) thumb.append(h('img', { src: mediaUrl(p), alt: '', loading: 'lazy' }));
    else thumb.append('Tidak ada foto');
  };
  draw();
  const pick = h(
    'button',
    {
      class: 'btn btn--ghost btn--sm',
      type: 'button',
      onClick: () =>
        void openPicker((path) => {
          b.set(path);
          draw();
          remove.style.display = '';
        }),
    },
    'Pilih foto',
  );
  const remove = h(
    'button',
    {
      class: 'btn btn--quiet btn--sm btn--danger',
      type: 'button',
      onClick: () => {
        b.set('');
        draw();
        remove.style.display = 'none';
      },
    },
    'Hapus',
  );
  if (!str(b.get())) remove.style.display = 'none';
  const control = h('div', { class: 'img' }, thumb, h('div', { class: 'img__a' }, pick, f.req ? null : remove));
  return wrap(f, b, control);
}

/** Perkecil di browser (maks. 2000 px) dan ubah ke WebP supaya unggahan ringan dan cepat. */
async function prepareImage(file: File): Promise<{ name: string; data: string }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d')?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.86));
  if (!blob) throw new Error('Foto tidak bisa diproses. Coba foto lain.');
  const data = await new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result).split(',')[1] ?? '');
    fr.onerror = () => reject(new Error('Foto tidak bisa dibaca.'));
    fr.readAsDataURL(blob);
  });
  return { name: file.name.replace(/\.[^.]+$/, ''), data };
}

async function openPicker(onPick: (path: string) => void) {
  const grid = h('div', { class: 'pick' }, h('p', { class: 'mute' }, 'Memuat foto…'));
  const status = h('p', { class: 'small mute' });
  const file = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', hidden: true });
  const m = modal({
    title: 'Pilih foto',
    body: h(
      'div',
      { class: 'stack' },
      h(
        'div',
        { class: 'page__actions' },
        h(
          'button',
          { class: 'btn btn--primary btn--sm', type: 'button', onClick: () => file.click() },
          'Unggah foto baru',
        ),
        status,
      ),
      file,
      grid,
    ),
  });
  file.addEventListener('change', async () => {
    const f = file.files?.[0];
    if (!f) return;
    status.textContent = 'Mengunggah…';
    try {
      const prepared = await prepareImage(f);
      const r = await api.upload(prepared.name, prepared.data);
      m.close();
      onPick(r.path);
      toast('Foto terunggah. Foto baru tayang di situs setelah diterbitkan.');
    } catch (e) {
      status.textContent = '';
      toast(errorMessage(e), 'error');
    }
  });
  try {
    const { items } = await api.mediaList();
    grid.replaceChildren();
    if (!items.length) grid.append(h('p', { class: 'mute' }, 'Belum ada foto terunggah.'));
    for (const it of items)
      grid.append(
        h(
          'button',
          {
            type: 'button',
            title: it.name,
            onClick: () => {
              m.close();
              onPick(it.path);
            },
          },
          h('img', { src: mediaUrl(it.path), alt: it.name, loading: 'lazy' }),
        ),
      );
  } catch (e) {
    grid.replaceChildren(h('p', { class: 'fld__e' }, errorMessage(e)));
  }
}

/* ---------- objek ---------- */
function objField(f: FieldOf<'obj'>, b: Binding) {
  const allNum = f.of.every((c) => c.t === 'num');
  return h(
    'div',
    { class: allNum ? 'obj obj--cols' : 'obj' },
    h('h3', null, f.label),
    f.hint ? h('p', { class: 'fld__h' }, f.hint) : null,
    f.of.map((c) => renderField(c, child(b, c.k))),
  );
}

/* ---------- daftar ---------- */
function blank(of: Field[]): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const c of of)
    o[c.k] = c.t === 'bool' ? true : c.t === 'num' ? 0 : c.t === 'list' ? [] : c.t === 'obj' ? blank(c.of) : '';
  return o;
}

function summary(f: FieldOf<'list'>, item: unknown): string {
  if (f.str) return str(item);
  const tpl = f.sum ?? '';
  return tpl
    .replace(/\{(\w+)\}/g, (_, k: string) => str((item as Record<string, unknown>)?.[k]))
    .replace(/^[\s·]+|[\s·]+$/g, '')
    .trim();
}

function listField(f: FieldOf<'list'>, b: Binding): HTMLElement {
  const box = h('div', { class: 'items' });
  const open = new Set<number>();
  const arr = () => (Array.isArray(b.get()) ? (b.get() as unknown[]) : []);
  const commit = (next: unknown[]) => b.set(next);

  const move = (i: number, d: number) => {
    const next = clone(arr());
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    const wasI = open.has(i);
    const wasJ = open.has(j);
    open.delete(i);
    open.delete(j);
    if (wasI) open.add(j);
    if (wasJ) open.add(i);
    commit(next);
    draw();
  };
  const del = async (i: number) => {
    if (
      !(await confirmBox(
        `Hapus ${f.item}?`,
        `${f.item[0].toUpperCase()}${f.item.slice(1)} ini akan dihapus dari daftar. Anda masih bisa membatalkannya dengan tombol Buang perubahan sebelum menerbitkan.`,
        'Hapus',
      ))
    )
      return;
    const next = clone(arr());
    next.splice(i, 1);
    open.clear();
    commit(next);
    draw();
  };
  const actions = (i: number, n: number, canDelete: boolean) =>
    h(
      'div',
      { class: 'item__a' },
      h(
        'button',
        {
          class: 'icon-btn',
          type: 'button',
          'aria-label': 'Naikkan',
          disabled: i === 0,
          onClick: (e: Event) => {
            e.preventDefault();
            move(i, -1);
          },
        },
        icon('up'),
      ),
      h(
        'button',
        {
          class: 'icon-btn',
          type: 'button',
          'aria-label': 'Turunkan',
          disabled: i === n - 1,
          onClick: (e: Event) => {
            e.preventDefault();
            move(i, 1);
          },
        },
        icon('down'),
      ),
      f.fixed
        ? null
        : h(
            'button',
            {
              class: 'icon-btn',
              type: 'button',
              'aria-label': 'Hapus',
              disabled: !canDelete,
              onClick: (e: Event) => {
                e.preventDefault();
                void del(i);
              },
            },
            icon('trash'),
          ),
    );

  const itemBind = (i: number): Binding => ({
    get: () => arr()[i],
    set(v) {
      const next = clone(arr());
      next[i] = v;
      commit(next);
    },
  });

  const drawItem = (i: number, n: number): HTMLElement => {
    const canDelete = !f.fixed && n > (f.min ?? 0);
    if (f.str) {
      const input = f.area ? h('textarea', { class: 'ta', rows: 3 }) : h('input', { class: 'in', type: 'text' });
      (input as HTMLInputElement).value = str(arr()[i]);
      input.addEventListener('input', () => {
        itemBind(i).set((input as HTMLInputElement).value);
        if (input instanceof HTMLTextAreaElement) grow(input);
      });
      if (input instanceof HTMLTextAreaElement) requestAnimationFrame(() => grow(input));
      return h('div', { class: 'str' }, input, actions(i, n, canDelete));
    }
    const ib = itemBind(i);
    const sum = h('span', { class: 'item__s' });
    const paint = () => {
      const s = summary(f, ib.get());
      sum.textContent = s || `${f.item[0].toUpperCase()}${f.item.slice(1)} baru`;
      sum.classList.toggle('is-empty', !s);
    };
    paint();
    const d = h(
      'details',
      { class: 'item' },
      h('summary', null, h('span', { class: 'item__i' }, i + 1), sum, actions(i, n, canDelete)),
      h(
        'div',
        { class: 'item__b' },
        (f.of ?? []).map((c) => renderField(c, child(ib, c.k))),
      ),
    );
    if (open.has(i)) d.setAttribute('open', '');
    d.addEventListener('toggle', () => (d.open ? open.add(i) : open.delete(i)));
    d.addEventListener('input', paint);
    return d;
  };

  const count = h('span', { class: 'fld__h' });
  const draw = () => {
    box.replaceChildren();
    const n = arr().length;
    for (let i = 0; i < n; i++) box.append(drawItem(i, n));
    if (!n) box.append(h('p', { class: 'mute' }, `Belum ada ${f.item}.`));
    count.textContent = f.fixed ? `${n} butir, jumlah tetap` : `${n} butir`;
  };
  draw();

  const root = h('div', { class: 'fld' }, h('div', { class: 'fld__l' }, h('span', null, f.label), count));
  if (f.hint) root.append(h('p', { class: 'fld__h' }, f.hint));
  root.append(box);
  if (!f.fixed)
    root.append(
      h(
        'button',
        {
          class: 'btn btn--ghost btn--sm add',
          type: 'button',
          onClick: () => {
            const next = clone(arr());
            next.push(f.str ? '' : blank(f.of ?? []));
            open.add(next.length - 1);
            commit(next);
            draw();
            box.lastElementChild?.querySelector<HTMLElement>('input,textarea')?.focus();
          },
        },
        `Tambah ${f.item}`,
      ),
    );
  return root;
}
