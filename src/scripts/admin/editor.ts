/** Editor satu bagian: formulir, draf otomatis, pratinjau, dan tombol terbitkan. */
import type { Field, Section } from '../../admin/model';
import { ApiError, session, siteBase } from './api';
import { ago, confirmBox, h, mount, toast } from './dom';
import { renderField, type Binding } from './fields';
import { diffTexts, Preview, type Edit } from './preview';
import { copyGet, copyIsChanged, copyReset, copySet, errorMessage, loadFile, type FileState, type Lang } from './store';

const NAMES: Record<string, string> = {
  'copy.json': 'teks halaman',
  'projects.json': 'proyek',
  'testimonials.json': 'testimoni',
  'settings.json': 'kontak dan sosial',
  'tracking.json': 'pelacakan',
};

export function previewUrl(s: Section, lang: Lang): string {
  const [p, hash] = (s.preview ?? '/').split('#');
  const path = lang === 'en' ? `/en${p === '/' ? '/' : p}` : p;
  return siteBase + path + (hash ? `#${hash}` : '');
}

export function renderEditor(root: HTMLElement, section: Section): () => void {
  mount(root, h('div', { class: 'page' }, h('div', { class: 'skeleton' })));
  let disposed = false;
  let off: (() => void) | null = null;
  let preview: Preview | null = null;

  void loadFile(section.file)
    .then((fs) => {
      if (disposed) return;
      off = build(
        root,
        section,
        fs,
        (p) => (preview = p),
        () => preview,
      );
    })
    .catch((e) => {
      if (disposed) return;
      mount(
        root,
        h('div', { class: 'page' }, h('h1', null, section.label), h('p', { class: 'fld__e' }, errorMessage(e))),
      );
    });

  return () => {
    disposed = true;
    off?.();
  };
}

function build(
  root: HTMLElement,
  section: Section,
  fs: FileState,
  setPreview: (p: Preview | null) => void,
  getPreview: () => Preview | null,
): () => void {
  const isCopy = section.kind === 'copy';
  let lang: Lang = 'id';
  let lastEdited = '';
  let previewOpen = isCopy && localStorage.getItem('ba-preview') !== 'off' && window.innerWidth >= 1280;

  const form = h('div', { class: 'ed__form' });
  const state = h('span', { class: 'bar__state', role: 'status' });
  const publishBtn = h(
    'button',
    { class: 'btn btn--primary', type: 'button', onClick: () => void publish() },
    'Terbitkan',
  );
  const discardBtn = h(
    'button',
    { class: 'btn btn--quiet', type: 'button', onClick: () => void discard() },
    'Buang perubahan',
  );
  const pvBtn = h('button', { class: 'btn btn--ghost', type: 'button', onClick: () => togglePreview() }, 'Pratinjau');
  const viewBtn = h(
    'a',
    { class: 'btn btn--ghost', href: previewUrl(section, 'id'), target: '_blank', rel: 'noopener' },
    'Lihat di situs',
  );

  const layout = h('div', { class: 'ed' }, form);
  const bar = h(
    'div',
    { class: 'bar' },
    h('div', { class: 'bar__title' }, h('h1', null, section.label), state),
    h('div', { class: 'page__actions' }, discardBtn, isCopy ? pvBtn : viewBtn, publishBtn),
  );
  mount(
    root,
    h(
      'div',
      { class: 'page' },
      bar,
      section.desc ? h('p', { class: 'mute', style: 'max-width:62ch;margin:-8px 0 24px' }, section.desc) : null,
      layout,
    ),
  );

  /* ---------- binding ---------- */
  const bindingFor = (f: Field): Binding => {
    if (isCopy)
      return {
        get: () => copyGet(fs, lang, f.k),
        set: (v) => {
          lastEdited = f.k;
          copySet(fs, lang, f.k, v);
        },
        changed: () => copyIsChanged(fs, lang, f.k),
        reset: () => copyReset(fs, lang, f.k),
      };
    const data = () => fs.current as Record<string, unknown>;
    return {
      get: () => data()[f.k],
      set: (v) => {
        data()[f.k] = v;
        fs.touch();
      },
    };
  };

  /* ---------- formulir ---------- */
  const countChanged = (fields: Field[]) => (isCopy ? fields.filter((f) => copyIsChanged(fs, lang, f.k)).length : 0);
  const badges: { el: HTMLElement; fields: Field[] }[] = [];

  const drawForm = () => {
    form.replaceChildren();
    badges.length = 0;
    if (isCopy)
      form.append(
        h(
          'div',
          { class: 'tabs', role: 'tablist', 'aria-label': 'Bahasa' },
          (['id', 'en'] as Lang[]).map((l) =>
            h(
              'button',
              {
                type: 'button',
                role: 'tab',
                'aria-selected': String(l === lang),
                onClick: () => {
                  lang = l;
                  drawForm();
                  loadPreview();
                  runPreview();
                },
              },
              l === 'id' ? 'Indonesia' : 'English',
            ),
          ),
        ),
      );
    const groups = section.groups.filter((g) => session.owner || !g.owner);
    groups.forEach((g, i) => {
      const badge = h('span', { class: 'acc__n' });
      badges.push({ el: badge, fields: g.fields });
      form.append(
        h(
          'details',
          { class: 'acc', open: i === 0 || groups.length === 1 },
          h('summary', null, h('span', { class: 'acc__t' }, h('h2', null, g.title), badge)),
          h(
            'div',
            { class: 'acc__b' },
            g.desc ? h('p', { class: 'acc__d' }, g.desc) : null,
            g.fields.map((f) => renderField(f, bindingFor(f))),
          ),
        ),
      );
    });
    paintBadges();
  };
  const paintBadges = () => {
    for (const b of badges) {
      const n = countChanged(b.fields);
      b.el.textContent = n ? `${n} diubah` : '';
    }
  };

  /* ---------- status dan tombol ---------- */
  const paintState = () => {
    const dirty = fs.dirty;
    publishBtn.disabled = !dirty;
    discardBtn.style.display = dirty ? '' : 'none';
    let text = 'Semua perubahan sudah terbit.';
    let s = 'ok';
    if (dirty) {
      s = 'dirty';
      if (fs.save === 'saving') text = 'Menyimpan draf…';
      else if (fs.save === 'error') {
        text = 'Draf belum tersimpan di server. Periksa koneksi.';
        s = 'error';
      } else if (fs.save === 'saved')
        text = `Belum diterbitkan · draf tersimpan ${new Date(fs.savedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':')}`;
      else if (fs.draft) text = `Belum diterbitkan · draf ${fs.draft.user}, ${ago(fs.draft.time)}`;
      else text = 'Belum diterbitkan';
    }
    if (isCopy && dirty) text += ' · berlaku untuk semua halaman';
    state.textContent = text;
    state.dataset.s = s;
    pvBtn.textContent = previewOpen ? 'Tutup pratinjau' : 'Pratinjau';
  };

  /* ---------- pratinjau ---------- */
  const loadPreview = () => {
    const p = getPreview();
    if (p) p.load(previewUrl(section, lang));
  };
  const collectEdits = (): Edit[] => {
    const edits: Edit[] = [];
    for (const s of [section])
      for (const g of s.groups)
        for (const f of g.fields)
          edits.push(...diffTexts(f.k, copyGet(fs, lang, f.k, 'published'), copyGet(fs, lang, f.k)));
    return edits;
  };
  const runPreview = () => {
    const p = getPreview();
    if (!p || !previewOpen) return;
    p.apply(collectEdits(), lastEdited);
  };
  const togglePreview = () => {
    previewOpen = !previewOpen;
    try {
      localStorage.setItem('ba-preview', previewOpen ? 'on' : 'off');
    } catch {
      /* diabaikan */
    }
    layoutPreview();
    paintState();
  };
  const layoutPreview = () => {
    layout.classList.toggle('ed--preview', previewOpen);
    const old = getPreview();
    if (!previewOpen) {
      old?.el.remove();
      setPreview(null);
      return;
    }
    if (old) return;
    const p = new Preview(() => togglePreview());
    setPreview(p);
    layout.append(p.el);
    p.load(previewUrl(section, lang));
    runPreview();
  };

  let pvTimer = 0;
  const offFile = fs.on(() => {
    paintState();
    paintBadges();
    window.clearTimeout(pvTimer);
    pvTimer = window.setTimeout(runPreview, 280);
  });

  /* ---------- aksi ---------- */
  const publish = async () => {
    const bad = form.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (bad) {
      bad.closest('details')?.setAttribute('open', '');
      bad.focus();
      toast('Ada kolom yang belum benar. Periksa yang bertanda merah.', 'error');
      return;
    }
    const ok = await confirmBox(
      'Terbitkan perubahan?',
      isCopy
        ? 'Semua perubahan teks halaman akan tayang di situs sekitar 2 menit setelah ini.'
        : `Perubahan ${NAMES[section.file] ?? section.label} akan tayang di situs sekitar 2 menit setelah ini.`,
      'Terbitkan',
    );
    if (!ok) return;
    publishBtn.disabled = true;
    publishBtn.textContent = 'Menerbitkan…';
    try {
      await fs.publish(isCopy ? 'teks halaman' : section.label);
      toast('Terbit. Situs diperbarui dalam sekitar 2 menit.');
      window.dispatchEvent(new CustomEvent('ba:published'));
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        toast(e.message, 'error');
      } else toast(errorMessage(e), 'error');
    } finally {
      publishBtn.textContent = 'Terbitkan';
      paintState();
    }
  };
  const discard = async () => {
    if (
      !(await confirmBox(
        'Buang perubahan?',
        'Semua perubahan yang belum terbit akan hilang dan kembali ke versi yang tayang.',
        'Buang',
      ))
    )
      return;
    await fs.discard();
    drawForm();
    runPreview();
  };

  const guard = (e: BeforeUnloadEvent) => {
    if (fs.dirty && fs.save !== 'saved') e.preventDefault();
  };
  window.addEventListener('beforeunload', guard);

  drawForm();
  paintState();
  layoutPreview();

  return () => {
    offFile();
    window.clearTimeout(pvTimer);
    window.removeEventListener('beforeunload', guard);
    getPreview()?.el.remove();
    setPreview(null);
    // simpan draf yang masih menunggu sebelum pindah halaman
    if (fs.dirty) void fs.flush();
  };
}
