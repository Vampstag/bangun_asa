/** Riwayat perubahan per berkas dan pemulihan versi lama, serta halaman akun. */
import { api, session, type HistoryItem, type User } from './api';
import { confirmBox, fmtDate, h, mount, toast } from './dom';
import { errorMessage, loadFile } from './store';

const ALL_FILES: { name: string; label: string }[] = [
  { name: 'copy.json', label: 'Teks halaman' },
  { name: 'projects.json', label: 'Proyek' },
  { name: 'testimonials.json', label: 'Testimoni' },
  { name: 'settings.json', label: 'Kontak dan sosial' },
  { name: 'tracking.json', label: 'Pelacakan iklan' },
];

export function renderHistory(root: HTMLElement, mode: string): () => void {
  const FILES = ALL_FILES.filter((f) => session.owner || f.name !== 'tracking.json');
  let file = FILES[0];
  const list = h('div');
  const pick = h(
    'select',
    { class: 'sel', style: 'max-width:240px', 'aria-label': 'Pilih berkas' },
    FILES.map((f) => h('option', { value: f.name }, f.label)),
  );
  pick.addEventListener('change', () => {
    file = FILES.find((f) => f.name === pick.value) ?? FILES[0];
    void load();
  });
  mount(
    root,
    h(
      'div',
      { class: 'page' },
      h(
        'header',
        { class: 'page__head' },
        h(
          'div',
          null,
          h('h1', null, 'Riwayat perubahan'),
          h(
            'p',
            null,
            'Setiap penerbitan tersimpan. Pilih versi lama untuk memulihkannya; versi sekarang tetap tercatat, jadi pemulihan juga bisa dibatalkan.',
          ),
        ),
        pick,
      ),
      h('section', { class: 'panel' }, h('div', { class: 'panel__b' }, list)),
    ),
  );

  const load = async () => {
    mount(list, h('div', { class: 'skeleton' }));
    try {
      const { items } = await api.history(file.name);
      mount(list, items.length ? draw(items) : h('p', { class: 'empty' }, 'Belum ada riwayat untuk berkas ini.'));
    } catch (e) {
      mount(list, h('p', { class: 'fld__e' }, errorMessage(e)));
    }
  };

  const draw = (items: HistoryItem[]) =>
    h(
      'ul',
      { class: 'hist' },
      items.map((it, i) => {
        const msg = it.message.split('\n')[0].replace(/^Admin: /, '');
        const current = mode === 'github' && i === 0;
        return h(
          'li',
          null,
          h(
            'div',
            null,
            h('p', null, msg),
            h('p', { class: 'small mute' }, `${fmtDate(it.date)}${current ? ' · versi sekarang' : ''}`),
          ),
          current
            ? null
            : h(
                'button',
                {
                  class: 'btn btn--ghost btn--sm',
                  type: 'button',
                  onClick: async () => {
                    if (
                      !(await confirmBox(
                        'Pulihkan versi ini?',
                        `Isi ${file.label.toLowerCase()} akan dikembalikan ke versi ${fmtDate(it.date)}. Perubahan yang belum terbit di bagian ini akan dibuang.`,
                        'Pulihkan',
                      ))
                    )
                      return;
                    try {
                      await api.restore(file.name, it.id, file.label);
                      void loadFile(file.name, true);
                      toast('Dipulihkan. Situs diperbarui dalam sekitar 2 menit.');
                      window.dispatchEvent(new CustomEvent('ba:published'));
                      void load();
                    } catch (e) {
                      toast(errorMessage(e), 'error');
                    }
                  },
                },
                'Pulihkan',
              ),
        );
      }),
    );

  void load();
  return () => {};
}

export function renderAccount(root: HTMLElement, user: User, onLogout: () => void): () => void {
  const cur = h('input', { class: 'in', type: 'password', autocomplete: 'current-password', required: true });
  const next = h('input', {
    class: 'in',
    type: 'password',
    autocomplete: 'new-password',
    required: true,
    minlength: 10,
  });
  const again = h('input', { class: 'in', type: 'password', autocomplete: 'new-password', required: true });
  const err = h('p', { class: 'fld__e', role: 'alert' });
  const btn = h('button', { class: 'btn btn--primary', type: 'submit' }, 'Ganti password');
  const form = h(
    'form',
    { class: 'stack', style: 'max-width:420px' },
    h('div', { class: 'fld' }, h('label', { class: 'fld__l' }, 'Password saat ini'), cur),
    h(
      'div',
      { class: 'fld' },
      h('label', { class: 'fld__l' }, 'Password baru'),
      next,
      h(
        'p',
        { class: 'fld__h' },
        'Minimal 10 karakter. Kalimat panjang yang mudah Anda ingat lebih aman daripada kata rumit.',
      ),
    ),
    h('div', { class: 'fld' }, h('label', { class: 'fld__l' }, 'Ulangi password baru'), again),
    err,
    h('div', null, btn),
  );
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.textContent = '';
    if (next.value !== again.value) {
      err.textContent = 'Password baru dan ulangannya tidak sama.';
      return;
    }
    btn.disabled = true;
    try {
      await api.password(cur.value, next.value);
      form.reset();
      toast('Password diganti.');
    } catch (ex) {
      err.textContent = errorMessage(ex);
    } finally {
      btn.disabled = false;
    }
  });
  mount(
    root,
    h(
      'div',
      { class: 'page' },
      h(
        'header',
        { class: 'page__head' },
        h('div', null, h('h1', null, 'Akun'), h('p', null, `Masuk sebagai ${user.name} (${user.username}).`)),
        h('button', { class: 'btn btn--ghost', type: 'button', onClick: onLogout }, 'Keluar'),
      ),
      h(
        'section',
        { class: 'panel' },
        h('div', { class: 'panel__h' }, h('h2', null, 'Ganti password')),
        h('div', { class: 'panel__b' }, form),
      ),
    ),
  );
  return () => {};
}
