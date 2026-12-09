/** Pintu masuk admin: masuk/keluar, kerangka dengan menu samping, dan perpindahan halaman lewat alamat #/… */
import { api, demoMode, session, setCsrf, siteBase, type Me, type User } from './api';
import { renderAnalytics } from './analytics';
import { renderDashboard } from './dashboard';
import { h, mount, toast } from './dom';
import { renderEditor } from './editor';
import { renderAccount, renderHistory } from './history';
import type { Section } from '../../admin/model';
import { errorMessage, forgetFiles, loaded, loadFile, model, sectionDirty } from './store';

const app = document.getElementById('app') as HTMLElement;
const FILES = ['copy.json', 'projects.json', 'testimonials.json', 'settings.json', 'tracking.json'];

/** Bagian yang boleh dibuka akun ini: akun klien tidak melihat bagian khusus owner. */
const allowed = (s: Section) => session.owner || !s.owner;

/* ---------- masuk ---------- */
function renderLogin(note = ''): Promise<User> {
  return new Promise((resolve) => {
    const user = h('input', {
      class: 'in',
      type: 'text',
      autocomplete: 'username',
      autocapitalize: 'none',
      required: true,
    });
    const pass = h('input', { class: 'in', type: 'password', autocomplete: 'current-password', required: true });
    const err = h('p', { class: 'fld__e', role: 'alert' }, note);
    const btn = h('button', { class: 'btn btn--primary', type: 'submit' }, 'Masuk');
    const form = h(
      'form',
      { class: 'login__f' },
      h('div', { class: 'fld' }, h('label', { class: 'fld__l', for: 'u' }, 'Nama pengguna'), user),
      h('div', { class: 'fld' }, h('label', { class: 'fld__l', for: 'p' }, 'Password'), pass),
      err,
      btn,
    );
    user.id = 'u';
    pass.id = 'p';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      err.textContent = '';
      btn.disabled = true;
      btn.textContent = 'Memeriksa…';
      try {
        const r = await api.login(user.value, pass.value);
        setCsrf(r.csrf);
        resolve(r.user);
      } catch (ex) {
        err.textContent = errorMessage(ex);
        pass.value = '';
        pass.focus();
      } finally {
        btn.disabled = false;
        btn.textContent = 'Masuk';
      }
    });
    mount(
      app,
      h(
        'main',
        { class: 'login' },
        h(
          'div',
          { class: 'login__c' },
          h('img', { src: model.logo, alt: 'Bangun Asa Konstruksi', width: 150 }),
          form,
          h('p', { class: 'login__n' }, 'Khusus tim Bangun Asa. Lupa password? Hubungi developer.'),
        ),
      ),
    );
    user.focus();
  });
}

/* ---------- kerangka ---------- */
let teardown: (() => void) | null = null;

function shell(user: User, mode: string, relogin: () => void): void {
  session.owner = user.role === 'owner';
  const content = h('main', { class: 'main', id: 'main' });
  const nav = h('nav', { 'aria-label': 'Menu admin' });
  const side = h(
    'aside',
    { class: 'side' },
    h('a', { class: 'side__brand', href: '#/' }, h('img', { src: model.logo, alt: 'Bangun Asa', width: 132 })),
    nav,
  );
  const scrim = h('div', { class: 'scrim', hidden: true });
  const closeMenu = () => {
    side.classList.remove('is-open');
    scrim.hidden = true;
  };
  scrim.addEventListener('click', closeMenu);
  const top = h(
    'div',
    { class: 'top' },
    h('img', { src: model.logo, alt: 'Bangun Asa', width: 112 }),
    h(
      'button',
      {
        class: 'btn btn--ghost',
        type: 'button',
        onClick: () => {
          side.classList.add('is-open');
          scrim.hidden = false;
        },
      },
      'Menu',
    ),
  );

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      /* sesi mungkin sudah habis */
    }
    teardown?.();
    forgetFiles();
    relogin();
  };

  const link = (href: string, label: string, dirty = false) => {
    const current = (location.hash || '#/') === href;
    return h(
      'a',
      { class: 'side__link', href, 'aria-current': current ? 'page' : null, onClick: closeMenu },
      h('span', null, label),
      dirty ? h('i', { class: 'side__dot', title: 'Ada perubahan yang belum terbit' }) : null,
    );
  };
  const dirtyOf = (s: Section) => sectionDirty(s, loaded.get(s.file));

  const drawNav = () => {
    const group = (label: string, ...items: (HTMLElement | null)[]) =>
      h('div', { class: 'side__group' }, h('p', { class: 'side__label' }, label), items);
    mount(
      nav,
      link('#/', 'Ringkasan'),
      session.owner ? link('#/analitik', 'Analitik') : null,
      group(
        'Halaman',
        ...model.sections
          .filter((s) => allowed(s) && s.nav === 'halaman')
          .map((s) => link(`#/e/${s.id}`, s.label, dirtyOf(s))),
      ),
      group(
        'Data',
        ...model.sections
          .filter((s) => allowed(s) && s.nav === 'data')
          .map((s) => link(`#/e/${s.id}`, s.label, dirtyOf(s))),
      ),
      group('Sistem', session.owner ? link('#/riwayat', 'Riwayat perubahan') : null, link('#/akun', 'Akun')),
    );
  };

  side.append(
    h(
      'div',
      { class: 'side__foot' },
      h('p', null, 'Masuk sebagai ', h('b', null, user.name)),
      h(
        'a',
        {
          class: 'btn btn--quiet btn--sm',
          href: `${siteBase}/`,
          target: '_blank',
          rel: 'noopener',
          style: 'margin-right:8px',
        },
        'Lihat situs',
      ),
      h('button', { class: 'btn btn--quiet btn--sm', type: 'button', onClick: () => void logout() }, 'Keluar'),
    ),
  );
  mount(
    app,
    h('div', { class: 'shell' }, top, side, content),
    scrim,
    demoMode ? h('p', { class: 'demo-pill' }, 'Mode demo: data contoh, perubahan tidak disimpan di situs') : null,
  );

  let dispose: (() => void) | null = null;
  const route = () => {
    dispose?.();
    dispose = null;
    closeMenu();
    drawNav();
    const hash = location.hash || '#/';
    const m = /^#\/e\/([\w-]+)/.exec(hash);
    window.scrollTo(0, 0);
    if (m) {
      const section = model.sections.find((s) => s.id === m[1] && allowed(s));
      if (section) {
        dispose = renderEditor(content, section);
        return;
      }
    }
    if (hash === '#/analitik' && session.owner) dispose = renderAnalytics(content);
    else if (hash === '#/riwayat' && session.owner) dispose = renderHistory(content, mode);
    else if (hash === '#/akun') dispose = renderAccount(content, user, () => void logout());
    else dispose = renderDashboard(content, user);
  };
  teardown?.();
  window.addEventListener('hashchange', route);
  window.addEventListener('ba:file', drawNav);
  teardown = () => {
    window.removeEventListener('hashchange', route);
    window.removeEventListener('ba:file', drawNav);
    dispose?.();
    teardown = null;
  };
  route();

  // unduh semua berkas isi di latar belakang: editor langsung terbuka dan penanda "belum terbit" akurat
  const mine = new Set(model.sections.filter(allowed).map((s) => s.file));
  for (const f of FILES) if (session.owner || mine.has(f)) void loadFile(f).catch(() => undefined);
}

/* ---------- mulai ---------- */
async function start() {
  let me: Me;
  try {
    me = await api.me();
  } catch (e) {
    mount(
      app,
      h(
        'main',
        { class: 'login' },
        h(
          'div',
          { class: 'login__c' },
          h('img', { src: model.logo, alt: 'Bangun Asa Konstruksi', width: 150 }),
          h(
            'div',
            { class: 'login__f' },
            h('h2', null, 'Server admin belum aktif'),
            h('p', { class: 'mute' }, errorMessage(e)),
            h('p', { class: 'small mute' }, 'Saat uji di komputer sendiri, jalankan juga: npm run admin:dev'),
          ),
        ),
      ),
    );
    return;
  }
  setCsrf(me.csrf);
  const run = async (user: User | null) => {
    const u = user ?? (await renderLogin());
    toast(`Halo, ${u.name.split(' ')[0]}.`);
    const fresh = await api.me(); // token CSRF baru setelah masuk
    setCsrf(fresh.csrf);
    shell(u, fresh.mode, () => void run(null));
  };
  if (me.user) shell(me.user, me.mode, () => void run(null));
  else await run(null);
}

void start();
