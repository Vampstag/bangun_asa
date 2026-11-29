/**
 * Analitik: dari mana pengunjung datang, halaman apa yang mereka buka, berapa yang menjadi lead (klik WhatsApp, telepon,
 * formulir), kapan paling ramai, dan iklan mana yang berhasil. Semua dari statistik milik sendiri (src/scripts/hit.ts).
 */
import { api, type Stats } from './api';
import { fmt, fmtDate, h, mount, toast } from './dom';
import { errorMessage } from './store';
import { rangeControl } from './dashboard';
import {
  EVENTS,
  PLACES,
  chanLabel,
  dayLeads,
  dec,
  fmtDur,
  kpi,
  leadsOf,
  n,
  pageLabel,
  panel,
  pct,
  ratio,
  rows,
  shortDate,
  split,
  table,
  totalLeads,
  trend,
} from './widgets';

type Metric = 'visitors' | 'sessions' | 'views' | 'leads';
const METRICS: { id: Metric; label: string }[] = [
  { id: 'visitors', label: 'Pengunjung' },
  { id: 'sessions', label: 'Sesi' },
  { id: 'views', label: 'Halaman' },
  { id: 'leads', label: 'Lead' },
];
const DOW = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

/* ---------- temuan: kalimat fakta dari data, tanpa menebak sebab ---------- */
function findings(s: Stats): string[] {
  const { cur } = s;
  const out: string[] = [];
  const chans = Object.entries(cur.chan).filter(([, v]) => n(v.s) > 0);
  if (chans.length) {
    const [k, v] = chans[0];
    out.push(`Sumber terbanyak: ${chanLabel(k)}, ${fmt(n(v.s))} sesi (${pct(n(v.s), cur.sessions)} dari semua sesi).`);
    const best = chans
      .filter(([, c]) => n(c.s) >= 10 && leadsOf(c) > 0)
      .sort((a, b) => ratio(leadsOf(b[1]), n(b[1].s)) - ratio(leadsOf(a[1]), n(a[1].s)))[0];
    if (best)
      out.push(
        `Konversi tertinggi: ${chanLabel(best[0])}, ${pct(leadsOf(best[1]), n(best[1].s))} sesinya menjadi lead (dari ${fmt(n(best[1].s))} sesi).`,
      );
  }
  let peak = { v: 0, d: 0, h: 0 };
  for (let d = 0; d < s.heat.length; d++)
    for (let hr = 0; hr < s.heat[d].length; hr++) if (s.heat[d][hr] > peak.v) peak = { v: s.heat[d][hr], d, h: hr };
  if (peak.v > 0) out.push(`Paling ramai: ${DOW[peak.d]} sekitar pukul ${String(peak.h).padStart(2, '0')}.00.`);
  const dev = cur.dev;
  const devTotal = n(dev.mobile) + n(dev.tablet) + n(dev.desktop);
  if (devTotal > 0) {
    const top = Object.entries(dev).sort((a, b) => b[1] - a[1])[0];
    const name = { mobile: 'HP', tablet: 'tablet', desktop: 'desktop' }[top[0]] ?? top[0];
    out.push(`${pct(top[1], devTotal)} tampilan halaman dari ${name}.`);
  }
  const land = Object.entries(cur.land).filter(([, c]) => n(c.s) >= 10);
  if (land.length) {
    const best = land.sort((a, b) => ratio(leadsOf(b[1]), n(b[1].s)) - ratio(leadsOf(a[1]), n(a[1].s)))[0];
    if (leadsOf(best[1]) > 0)
      out.push(
        `Halaman masuk dengan konversi tertinggi: ${pageLabel(best[0])} (${pct(leadsOf(best[1]), n(best[1].s))}).`,
      );
  }
  return out;
}

/* ---------- ekspor ---------- */
function toCsv(s: Stats): string {
  const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const line = (...c: (string | number)[]) => c.map(q).join(',');
  const out: string[] = [];
  out.push(
    line('Harian'),
    line('Tanggal', 'Pengunjung', 'Sesi', 'Halaman dilihat', 'Klik WhatsApp', 'Klik telepon', 'Formulir terkirim'),
  );
  for (const d of s.series) out.push(line(d.day, d.visitors, d.sessions, d.views, d.wa, d.ph, d.fm));
  out.push('', line('Sumber'), line('Sumber', 'Sesi', 'Lead', 'Konversi', 'Pantulan'));
  for (const [k, c] of Object.entries(s.cur.chan))
    out.push(line(chanLabel(k), n(c.s), leadsOf(c), pct(leadsOf(c), n(c.s)), pct(n(c.b), n(c.s))));
  out.push('', line('Kampanye'), line('Sumber', 'Medium', 'Kampanye', 'Sesi', 'Lead'));
  for (const [k, c] of Object.entries(s.cur.camp)) {
    const [src, med, name] = k.split('|');
    out.push(line(chanLabel(src), med, name, n(c.s), leadsOf(c)));
  }
  out.push('', line('Halaman'), line('Halaman', 'Dilihat', 'Durasi rata-rata (detik)', 'Gulir 50% atau lebih', 'Lead'));
  for (const [k, c] of Object.entries(s.cur.pages))
    out.push(line(k, n(c.v), c.dn ? Math.round(n(c.d) / n(c.dn)) : 0, pct(n(c.c50), n(c.dn)), leadsOf(c)));
  return out.join('\r\n');
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }));
  const a = h('a', { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- pembuat tautan kampanye ---------- */
function utmBuilder(): HTMLElement {
  const slug = (v: string) =>
    v
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  const url = h('input', { class: 'in', type: 'url', value: 'https://bangunasa.com/' });
  const source = h(
    'select',
    { class: 'sel' },
    [
      ['tiktok', 'TikTok'],
      ['instagram', 'Instagram'],
      ['facebook', 'Facebook / Meta'],
      ['google', 'Google'],
      ['whatsapp', 'WhatsApp'],
      ['youtube', 'YouTube'],
    ].map(([v, l]) => h('option', { value: v }, l)),
  );
  const medium = h(
    'select',
    { class: 'sel' },
    [
      ['cpc', 'Iklan berbayar'],
      ['social', 'Postingan biasa'],
      ['bio', 'Tautan di bio profil'],
      ['broadcast', 'Pesan siaran'],
      ['referral', 'Dari situs lain'],
    ].map(([v, l]) => h('option', { value: v }, l)),
  );
  const name = h('input', { class: 'in', type: 'text', placeholder: 'mis. promo_desember', value: '' });
  const out = h('input', { class: 'in', type: 'text', readonly: true, 'aria-label': 'Tautan hasil' });
  const err = h('p', { class: 'fld__e', role: 'alert' });
  const build = () => {
    err.textContent = '';
    let u: URL;
    try {
      u = new URL(url.value.trim());
    } catch {
      out.value = '';
      err.textContent = 'Isi tautan tujuan yang lengkap, diawali https://';
      return;
    }
    u.searchParams.set('utm_source', source.value);
    u.searchParams.set('utm_medium', medium.value);
    const c = slug(name.value);
    if (c) u.searchParams.set('utm_campaign', c);
    else u.searchParams.delete('utm_campaign');
    out.value = u.toString();
  };
  for (const el of [url, source, medium, name]) el.addEventListener('input', build);
  build();
  const copy = h(
    'button',
    {
      class: 'btn btn--primary btn--sm',
      type: 'button',
      onClick: async () => {
        try {
          await navigator.clipboard.writeText(out.value);
          toast('Tautan disalin.');
        } catch {
          out.select();
          toast('Tautan dipilih. Tekan Ctrl+C untuk menyalin.');
        }
      },
    },
    'Salin tautan',
  );
  const f = (label: string, el: HTMLElement, hint?: string) =>
    h(
      'div',
      { class: 'fld' },
      h('label', { class: 'fld__l' }, label),
      el,
      hint ? h('p', { class: 'fld__h' }, hint) : null,
    );
  return panel(
    'Buat tautan kampanye',
    h(
      'div',
      { class: 'stack', style: 'gap:16px' },
      f('Tautan tujuan', url),
      h(
        'div',
        { class: 'grid', style: 'grid-template-columns:1fr 1fr;gap:16px' },
        f('Sumber', source),
        f('Jenis', medium),
      ),
      f('Nama kampanye', name, 'Huruf kecil dan garis bawah, supaya mudah dikenali di tabel.'),
      f('Tautan hasil', out),
      err,
      h('div', null, copy),
    ),
    null,
    'Pakai tautan ini di iklan atau postingan. Setiap sesi dari tautan itu tercatat per kampanye, termasuk berapa yang menjadi lead.',
  );
}

/* ---------- peta panas ---------- */
function heatmap(heat: number[][]): HTMLElement {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const max = Math.max(1, ...heat.flat());
  const grid = h('div', { class: 'heat', role: 'img', 'aria-label': 'Tampilan halaman menurut hari dan jam' });
  grid.append(h('span'));
  for (let hr = 0; hr < 24; hr++)
    grid.append(h('span', { class: 'heat__h' }, hr % 3 === 0 ? String(hr).padStart(2, '0') : ''));
  for (const d of order) {
    grid.append(h('span', { class: 'heat__d' }, DOW[d].slice(0, 3)));
    for (let hr = 0; hr < 24; hr++) {
      const v = heat[d]?.[hr] ?? 0;
      grid.append(
        h('i', {
          style: `--a:${v ? (0.15 + 0.85 * (v / max)).toFixed(2) : 0}`,
          title: `${DOW[d]} ${String(hr).padStart(2, '0')}.00: ${fmt(v)} tampilan`,
        }),
      );
    }
  }
  return grid;
}

/* ---------- halaman ---------- */
export function renderAnalytics(root: HTMLElement): () => void {
  let days = Number(localStorage.getItem('ba-range-a')) || 30;
  let metric: Metric = 'visitors';
  let data: Stats | null = null;
  let disposed = false;
  const host = h('div', { class: 'stack' });
  const sub = h('p');
  const exportBtn = h(
    'button',
    {
      class: 'btn btn--ghost',
      type: 'button',
      disabled: true,
      onClick: () => data && download(`analitik-bangun-asa-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(data)),
    },
    'Ekspor CSV',
  );

  mount(
    root,
    h(
      'div',
      { class: 'page' },
      h(
        'header',
        { class: 'page__head' },
        h('div', null, h('h1', null, 'Analitik'), sub),
        h(
          'div',
          { class: 'page__actions' },
          rangeControl([7, 14, 30, 90], days, (d) => {
            days = d;
            localStorage.setItem('ba-range-a', String(d));
            void load();
          }),
          exportBtn,
        ),
      ),
      host,
    ),
  );

  const load = async () => {
    mount(host, h('div', { class: 'skeleton' }));
    try {
      data = await api.stats(days);
      if (disposed) return;
      exportBtn.disabled = false;
      render(data);
    } catch (e) {
      if (!disposed) mount(host, h('p', { class: 'fld__e' }, errorMessage(e)));
    }
  };

  const pick = (m: Metric) => (d: Stats['series'][number]) =>
    m === 'visitors' ? d.visitors : m === 'sessions' ? d.sessions : m === 'views' ? d.views : dayLeads(d);

  const render = (s: Stats) => {
    const { cur, prev } = s;
    const o = { days } as const;
    const lead = totalLeads(cur);
    const leadPrev = totalLeads(prev);
    const last = s.series[s.series.length - 1];
    sub.textContent = last
      ? `Hari ini: ${fmt(last.visitors)} pengunjung, ${fmt(last.sessions)} sesi, ${fmt(dayLeads(last))} lead. Rentang: ${shortDate(s.series[0].day)} sampai ${shortDate(last.day)}.`
      : '';
    const empty = cur.views === 0;
    const facts = findings(s);

    // grafik tren dengan pilihan ukuran
    const chartBox = h('div');
    const metricSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Ukuran grafik' });
    const drawChart = () => {
      const f = pick(metric);
      const label = METRICS.find((m) => m.id === metric)?.label.toLowerCase() ?? '';
      mount(
        chartBox,
        trend(
          s.series.map(f),
          s.prevSeries.map(f),
          s.series.map((d) => shortDate(d.day)),
          s.series.map((d) => `${shortDate(d.day)}: ${f(d)} ${label}`),
        ),
      );
    };
    for (const m of METRICS)
      metricSeg.append(
        h(
          'button',
          {
            type: 'button',
            'aria-pressed': String(m.id === metric),
            onClick: () => {
              metric = m.id;
              metricSeg
                .querySelectorAll('button')
                .forEach((b, i) => b.setAttribute('aria-pressed', String(METRICS[i].id === metric)));
              drawChart();
            },
          },
          m.label,
        ),
      );
    drawChart();

    // tahapan pengunjung
    const steps = [
      { label: 'Sesi', v: cur.sessions },
      { label: 'Memakai kalkulator', v: n(cur.ev.calculator_use) },
      { label: 'Klik WhatsApp atau telepon', v: n(cur.ev.whatsapp_click) + n(cur.ev.phone_click) },
      { label: 'Formulir terkirim', v: n(cur.ev.form_submit) },
    ];
    const funnel = h(
      'ul',
      { class: 'rows' },
      steps.map((st) =>
        h(
          'li',
          { class: 'row', style: `--w:${cur.sessions ? Math.min(100, Math.round((st.v / cur.sessions) * 100)) : 0}%` },
          h('span', null, st.label),
          h('span', null, `${fmt(st.v)} · ${pct(st.v, cur.sessions)}`),
        ),
      ),
    );

    const chanRows = Object.entries(cur.chan).map(([k, c]) => [
      chanLabel(k),
      fmt(n(c.s)),
      pct(n(c.s), cur.sessions),
      fmt(leadsOf(c)),
      pct(leadsOf(c), n(c.s)),
      pct(n(c.b), n(c.s)),
    ]);
    const campRows = Object.entries(cur.camp).map(([k, c]) => {
      const [src, med, name] = k.split('|');
      return [
        name || '(tanpa nama)',
        `${chanLabel(src)} · ${med || '–'}`,
        fmt(n(c.s)),
        fmt(leadsOf(c)),
        pct(leadsOf(c), n(c.s)),
      ];
    });
    const pageRows = Object.entries(cur.pages).map(([k, c]) => [
      pageLabel(k),
      fmt(n(c.v)),
      c.dn ? fmtDur(n(c.d) / n(c.dn)) : '–',
      pct(n(c.c50), n(c.dn)),
      fmt(leadsOf(c)),
    ]);
    const landRows = Object.entries(cur.land).map(([k, c]) => [
      pageLabel(k),
      fmt(n(c.s)),
      fmt(leadsOf(c)),
      pct(leadsOf(c), n(c.s)),
      pct(n(c.b), n(c.s)),
    ]);

    const eng = cur.eng;
    const avgDur = eng.n ? eng.dur / eng.n : 0;
    const prevAvg = prev.eng.n ? prev.eng.dur / prev.eng.n : 0;
    const bounce = ratio(eng.b, eng.n);
    const prevBounce = ratio(prev.eng.b, prev.eng.n);

    mount(
      host,
      empty
        ? h(
            'p',
            { class: 'mute small' },
            'Belum ada data kunjungan di rentang ini. Data mulai terkumpul setelah situs baru tayang di bangunasa.com. Kunjungan dari admin yang sedang masuk dan dari robot tidak dihitung.',
          )
        : null,
      facts.length
        ? panel(
            'Temuan',
            h(
              'ul',
              { class: 'facts' },
              facts.map((f) => h('li', null, f)),
            ),
          )
        : null,
      h(
        'div',
        { class: 'kpis kpis--8' },
        kpi('Pengunjung', fmt(cur.visitors), cur.visitors, prev.visitors, o),
        kpi('Sesi', fmt(cur.sessions), cur.sessions, prev.sessions, o),
        kpi('Halaman dilihat', fmt(cur.views), cur.views, prev.views, o),
        kpi(
          'Halaman per sesi',
          cur.sessions ? dec(cur.views / cur.sessions) : '–',
          ratio(cur.views, cur.sessions),
          ratio(prev.views, prev.sessions),
          o,
        ),
        kpi('Lead', fmt(lead), lead, leadPrev, o),
        kpi(
          'Konversi sesi ke lead',
          pct(lead, cur.sessions),
          ratio(lead, cur.sessions),
          ratio(leadPrev, prev.sessions),
          { ...o, kind: 'rate' },
        ),
        kpi('Rasio pantulan', eng.n ? pct(eng.b, eng.n) : '–', bounce, prevBounce, {
          ...o,
          kind: 'rate',
          lowerBetter: true,
        }),
        kpi('Lama kunjungan rata-rata', fmtDur(avgDur), avgDur, prevAvg, o),
      ),
      h(
        'p',
        { class: 'fld__h' },
        'Lead = klik WhatsApp + klik telepon + formulir terkirim; satu orang bisa menghasilkan lebih dari satu. Pantulan = sesi yang hanya membuka satu halaman tanpa klik apa pun. Pengunjung dihitung unik per hari.',
      ),
      h(
        'div',
        { class: 'grid grid--2' },
        panel('Tren harian', chartBox, metricSeg, 'Garis tipis: periode sebelumnya dengan panjang yang sama.'),
        panel(
          'Perjalanan pengunjung',
          funnel,
          null,
          'Persen dari semua sesi. Satu sesi bisa mengklik lebih dari sekali.',
        ),
      ),
      panel(
        'Sumber lalu lintas',
        table(
          [
            { t: 'Sumber' },
            { t: 'Sesi', num: true },
            { t: 'Porsi', num: true },
            { t: 'Lead', num: true },
            { t: 'Konversi', num: true },
            { t: 'Pantulan', num: true },
          ],
          chanRows,
          'Belum ada data.',
        ),
        null,
        'Sumber dikenali dari parameter utm, kode klik iklan (TikTok, Meta, Google), halaman asal, atau aplikasi pembuka (mis. browser di dalam Instagram dan TikTok). Tanpa semuanya dicatat "Langsung".',
      ),
      h(
        'div',
        { class: 'grid grid--2' },
        panel(
          'Kampanye',
          table(
            [
              { t: 'Kampanye' },
              { t: 'Sumber · jenis' },
              { t: 'Sesi', num: true },
              { t: 'Lead', num: true },
              { t: 'Konversi', num: true },
            ],
            campRows,
            'Belum ada kunjungan dari tautan kampanye. Buat tautan di sebelah, lalu pakai di iklan atau postingan.',
          ),
        ),
        utmBuilder(),
      ),
      panel(
        'Halaman',
        table(
          [
            { t: 'Halaman' },
            { t: 'Dilihat', num: true },
            { t: 'Lama rata-rata', num: true },
            { t: 'Gulir 50%+', num: true },
            { t: 'Lead di halaman', num: true },
          ],
          pageRows,
          'Belum ada data.',
        ),
        null,
        'Gulir 50%+ = persen kunjungan yang menggulir sampai separuh halaman atau lebih.',
      ),
      panel(
        'Halaman masuk',
        table(
          [
            { t: 'Halaman' },
            { t: 'Sesi', num: true },
            { t: 'Lead', num: true },
            { t: 'Konversi', num: true },
            { t: 'Pantulan', num: true },
          ],
          landRows,
          'Belum ada data.',
        ),
        null,
        'Halaman pertama yang dibuka pengunjung, dan seberapa sering sesi yang dimulai dari sana menjadi lead.',
      ),
      h(
        'div',
        { class: 'grid grid--3' },
        panel(
          'Perangkat',
          split([
            { label: 'HP', value: n(cur.dev.mobile) },
            { label: 'Tablet', value: n(cur.dev.tablet) },
            { label: 'Desktop', value: n(cur.dev.desktop) },
          ]),
          null,
          'Dihitung dari tampilan halaman.',
        ),
        panel(
          'Browser',
          rows(cur.br, (k) => k, 'Belum ada data.'),
          null,
          'Aplikasi seperti Instagram dan TikTok membuka tautan di browser bawaannya.',
        ),
        panel(
          'Sistem dan bahasa',
          h(
            'div',
            { class: 'stack', style: 'gap:20px' },
            rows(cur.os, (k) => k, 'Belum ada data.'),
            split(
              Object.entries(cur.lang).map(([k, v]) => ({ label: k === 'en' ? 'English' : 'Indonesia', value: v })),
              'Belum ada data bahasa.',
            ),
          ),
        ),
      ),
      panel(
        'Waktu paling ramai',
        heatmap(s.heat),
        null,
        'Tampilan halaman menurut hari dan jam (WIB) dalam rentang ini. Makin pekat makin ramai. Berguna untuk memilih jam unggah dan jadwal iklan.',
      ),
      h(
        'div',
        { class: 'grid grid--3' },
        panel(
          'Yang dilakukan pengunjung',
          rows(cur.ev, (k) => EVENTS[k] ?? k, 'Belum ada data.'),
        ),
        panel(
          'Chat WhatsApp per CS',
          rows(cur.cs, (k) => k, 'Belum ada klik WhatsApp.'),
        ),
        panel(
          'Tombol WhatsApp yang dipakai',
          rows(
            Object.fromEntries(Object.entries(cur.place).map(([k, v]) => [PLACES[k] ?? k, v])),
            (k) => k,
            'Belum ada data.',
          ),
        ),
      ),
      h(
        'div',
        { class: 'grid grid--2' },
        panel(
          'Jenis proyek di formulir',
          rows(cur.ftype, (k) => k, 'Belum ada formulir terkirim.'),
          null,
          'Hanya jenis proyek yang dipilih. Nama, lokasi, dan isi pesan tidak pernah dikirim ke statistik.',
        ),
        panel(
          'Situs perujuk',
          rows(cur.refs, (k) => k, 'Belum ada data. Kunjungan langsung tidak punya asal.'),
          null,
          'Situs yang mengirim pengunjung ke Bangun Asa, sebelum dikelompokkan menjadi sumber.',
        ),
      ),
      h(
        'p',
        { class: 'fld__h' },
        `Data dihitung oleh situs sendiri tanpa cookie dan tanpa menyimpan alamat IP. Diperbarui ${fmtDate(new Date().toISOString())}.`,
      ),
    );
  };

  void load();
  return () => {
    disposed = true;
  };
}
