/** Ringkasan: angka utama, grafik, sumber teratas, status penerbitan, dan hal yang perlu dilengkapi. Detail ada di Analitik. */
import { api, type Activity, type Stats, type Status, type User } from './api';
import { fmt, fmtDate, h, mount } from './dom';
import { errorMessage, loadFile } from './store';
import { chanLabel, dayLeads, kpi, n, panel, pct, ratio, rows, shortDate, totalLeads, trend } from './widgets';

const ACTIONS: Record<string, string> = {
  login: 'masuk',
  login_gagal: 'gagal masuk',
  logout: 'keluar',
  terbit: 'menerbitkan',
  pulihkan: 'memulihkan',
  unggah_foto: 'mengunggah foto',
  ganti_password: 'mengganti password',
};

interface Todo {
  text: string;
  to: string;
}

async function todos(): Promise<Todo[]> {
  const out: Todo[] = [];
  const [calc, track, testi, proj, set] = await Promise.allSettled(
    ['calculator.json', 'tracking.json', 'testimonials.json', 'projects.json', 'settings.json'].map((f) => loadFile(f)),
  );
  const cur = (r: PromiseSettledResult<{ current: unknown }>) =>
    r.status === 'fulfilled' ? (r.value.current as Record<string, unknown>) : null;
  const c = cur(calc);
  if (c && c.confirmed !== true)
    out.push({
      text: 'Tarif kalkulator belum dikonfirmasi, jadi kalkulator masih disembunyikan dari situs.',
      to: '#/e/kalkulator',
    });
  const t = cur(track);
  if (t && !t.ga4_id) out.push({ text: 'ID Google Analytics belum diisi.', to: '#/e/pelacakan' });
  if (t && !t.meta_pixel_id && !t.tiktok_pixel_id)
    out.push({ text: 'Pixel iklan (Meta atau TikTok) belum diisi.', to: '#/e/pelacakan' });
  const ts = cur(testi);
  const nt = Array.isArray(ts?.items) ? (ts?.items as unknown[]).length : 0;
  if (ts && nt < 3) out.push({ text: `Baru ${nt} testimoni. Disarankan minimal 3.`, to: '#/e/testimoni' });
  const pr = cur(proj);
  const np = Array.isArray(pr?.items) ? (pr?.items as unknown[]).length : 0;
  if (pr && np < 4) out.push({ text: `Baru ${np} proyek di beranda. Disarankan 4 sampai 8.`, to: '#/e/proyek' });
  const st = cur(set);
  const active = Array.isArray(st?.phones) ? (st?.phones as { active?: boolean }[]).filter((p) => p.active).length : 0;
  if (st && active < 2)
    out.push({
      text: 'Hanya satu nomor CS yang aktif, jadi sistem giliran tidak membagi chat.',
      to: '#/e/kontak-sosial',
    });
  return out;
}

/** Penanda status penerbitan yang diperbarui berkala. */
export function statusChip(): { el: HTMLElement; stop: () => void } {
  const el = h('span', { class: 'chip', 'data-state': 'unknown' }, 'Memeriksa status…');
  const refresh = async () => {
    try {
      const s: Status = await api.status();
      el.dataset.state = s.state;
      el.textContent = s.label + (s.state === 'live' && s.at ? ` · ${fmtDate(s.at)}` : '');
    } catch {
      el.dataset.state = 'unknown';
      el.textContent = 'Status penerbitan tidak terbaca';
    }
  };
  void refresh();
  const timer = window.setInterval(() => void refresh(), 15000);
  const onPub = () => void refresh();
  window.addEventListener('ba:published', onPub);
  return {
    el,
    stop: () => {
      window.clearInterval(timer);
      window.removeEventListener('ba:published', onPub);
    },
  };
}

export function rangeControl(options: number[], value: number, onPick: (d: number) => void): HTMLElement {
  const box = h('div', { class: 'seg', role: 'group', 'aria-label': 'Rentang waktu' });
  options.forEach((d) =>
    box.append(
      h(
        'button',
        {
          type: 'button',
          'aria-pressed': String(d === value),
          onClick: () => {
            box.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(options[i] === d)));
            onPick(d);
          },
        },
        `${d} hari`,
      ),
    ),
  );
  return box;
}

export function renderDashboard(root: HTMLElement, user: User): () => void {
  let days = Number(localStorage.getItem('ba-range')) || 14;
  let disposed = false;
  const host = h('div', { class: 'stack' });
  const status = statusChip();
  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  mount(
    root,
    h(
      'div',
      { class: 'page' },
      h(
        'header',
        { class: 'page__head' },
        h('div', null, h('h1', null, `Halo, ${user.name.split(' ')[0]}`), h('p', null, today)),
        h(
          'div',
          { class: 'page__actions' },
          status.el,
          rangeControl([7, 14, 30], days, (d) => {
            days = d;
            localStorage.setItem('ba-range', String(d));
            void load();
          }),
        ),
      ),
      host,
    ),
  );

  const load = async () => {
    mount(host, h('div', { class: 'skeleton' }));
    try {
      const [s, log, list] = await Promise.all([api.stats(days), api.activity(), todos()]);
      if (!disposed) render(s, log.items, list);
    } catch (e) {
      if (!disposed) mount(host, h('p', { class: 'fld__e' }, errorMessage(e)));
    }
  };

  const render = (s: Stats, log: Activity[], list: Todo[]) => {
    const { cur, prev } = s;
    const lead = totalLeads(cur);
    const noData = cur.views === 0 && prev.views === 0;
    const o = { days } as const;
    mount(
      host,
      h(
        'div',
        { class: 'kpis' },
        kpi('Pengunjung', fmt(cur.visitors), cur.visitors, prev.visitors, o),
        kpi('Halaman dilihat', fmt(cur.views), cur.views, prev.views, o),
        kpi('Lead (WhatsApp, telepon, formulir)', fmt(lead), lead, totalLeads(prev), o),
        kpi(
          'Konversi sesi ke lead',
          pct(lead, cur.sessions),
          ratio(lead, cur.sessions),
          ratio(totalLeads(prev), prev.sessions),
          { ...o, kind: 'rate' },
        ),
      ),
      noData
        ? h(
            'p',
            { class: 'mute small' },
            'Belum ada data kunjungan. Data mulai terkumpul setelah situs baru tayang di bangunasa.com. Kunjungan dari admin yang sedang masuk tidak dihitung.',
          )
        : null,
      h(
        'div',
        { class: 'grid grid--2' },
        panel(
          'Pengunjung per hari',
          trend(
            s.series.map((d) => d.visitors),
            s.prevSeries.map((d) => d.visitors),
            s.series.map((d) => shortDate(d.day)),
            s.series.map(
              (d) => `${shortDate(d.day)}: ${d.visitors} pengunjung, ${d.views} halaman dilihat, ${dayLeads(d)} lead`,
            ),
          ),
          h('a', { class: 'link', href: '#/analitik' }, 'Analitik lengkap'),
          'Garis tipis: periode sebelumnya dengan panjang yang sama.',
        ),
        panel(
          'Sumber teratas',
          rows(Object.fromEntries(Object.entries(cur.chan).map(([k, v]) => [k, n(v.s)])), chanLabel, 'Belum ada data.'),
          null,
          'Jumlah sesi per sumber.',
        ),
      ),
      h(
        'div',
        { class: 'grid grid--2' },
        panel(
          'Perlu dilengkapi',
          list.length
            ? h(
                'ul',
                { class: 'todo' },
                list.map((t) => h('li', null, h('span', null, t.text), h('a', { href: t.to }, 'Buka'))),
              )
            : h('p', { class: 'empty small' }, 'Tidak ada yang tertinggal.'),
        ),
        panel(
          'Aktivitas admin terbaru',
          log.length
            ? h(
                'ul',
                { class: 'log' },
                log
                  .slice(0, 6)
                  .map((a) =>
                    h(
                      'li',
                      null,
                      h('time', null, fmtDate(a.t)),
                      h('span', null, `${a.u} ${ACTIONS[a.a] ?? a.a}${a.x ? ` · ${a.x}` : ''}`),
                    ),
                  ),
              )
            : h('p', { class: 'empty small' }, 'Belum ada aktivitas.'),
        ),
      ),
    );
  };

  void load();
  return () => {
    disposed = true;
    status.stop();
  };
}
