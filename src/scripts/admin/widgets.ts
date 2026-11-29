/** Komponen tampilan yang dipakai bersama oleh Ringkasan dan Analitik. */
import type { Counters, Day, Summary } from './api';
import { fmt, h, svg } from './dom';

export const EVENTS: Record<string, string> = {
  whatsapp_click: 'Klik WhatsApp',
  phone_click: 'Klik telepon',
  form_submit: 'Formulir terkirim',
  calculator_use: 'Memakai kalkulator',
  directions_click: 'Buka peta',
  social_click: 'Klik sosial media',
};
export const PLACES: Record<string, string> = {
  bilah_bawah_hp: 'Bilah bawah di HP',
  pilih_cs: 'Pilihan CS',
  tombol_melayang: 'Tombol melayang',
  menu: 'Menu',
  header: 'Header',
  footer: 'Footer',
  hero: 'Judul utama',
  ajakan_foto: 'Ajakan berfoto',
  lainnya: 'Lainnya',
};
const CHANNELS: Record<string, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  facebook: 'Facebook / Meta',
  google: 'Google',
  whatsapp: 'WhatsApp',
  youtube: 'YouTube',
  bing: 'Bing',
  x: 'X (Twitter)',
  linkedin: 'LinkedIn',
  langsung: 'Langsung',
};
export const chanLabel = (k: string) => CHANNELS[k] ?? k;

const PAGES: Record<string, string> = {
  '/': 'Beranda',
  '/projects': 'Proyek',
  '/services': 'Layanan',
  '/about': 'Tentang Kami',
  '/calculator': 'Kalkulator',
};
export function pageLabel(p: string): string {
  if (p.startsWith('/en')) {
    const rest = p.slice(3) || '/';
    return `${PAGES[rest] ?? rest} (EN)`;
  }
  return PAGES[p] ?? p;
}

/* ---------- hitungan turunan ---------- */
export const n = (v: number | undefined) => v ?? 0;
export const leadsOf = (c: Counters) => n(c.wa) + n(c.ph) + n(c.fm);
export const totalLeads = (s: Summary) => n(s.ev.whatsapp_click) + n(s.ev.phone_click) + n(s.ev.form_submit);
export const dayLeads = (d: Day) => d.wa + d.ph + d.fm;
export const ratio = (a: number, b: number) => (b > 0 ? a / b : 0);

const pf = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1, minimumFractionDigits: 0 });
export const pct = (a: number, b: number) => (b > 0 ? `${pf.format((a / b) * 100)}%` : '–');
export const dec = (v: number) => pf.format(v);

export function fmtDur(sec: number): string {
  if (!sec) return '–';
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m ? `${m} mnt ${s} dtk` : `${s} dtk`;
}

/* ---------- kerangka ---------- */
export function panel(title: string, body: Node, aside?: Node | null, note?: string): HTMLElement {
  return h(
    'section',
    { class: 'panel' },
    h('div', { class: 'panel__h' }, h('h2', null, title), aside ?? null),
    h('div', { class: 'panel__b' }, body, note ? h('p', { class: 'fld__h', style: 'margin-top:12px' }, note) : null),
  );
}

export function kpi(
  label: string,
  shown: string,
  now: number,
  before: number,
  o: { kind?: 'count' | 'rate'; lowerBetter?: boolean; days: number },
): HTMLElement {
  let text = ' ';
  let cls = 'kpi__d';
  if (before > 0 || (o.kind === 'rate' && now > 0)) {
    const diff = o.kind === 'rate' ? (now - before) * 100 : before > 0 ? ((now - before) / before) * 100 : 0;
    const up = diff > 0.05;
    const down = diff < -0.05;
    const good = o.lowerBetter ? down : up;
    const bad = o.lowerBetter ? up : down;
    cls = `kpi__d${good ? ' up' : bad ? ' down' : ''}`;
    const sign = up ? '+' : '';
    text =
      o.kind === 'rate'
        ? `${sign}${dec(diff)} poin vs ${o.days} hari lalu`
        : `${sign}${Math.round(diff)}% vs ${o.days} hari lalu`;
  } else if (now > 0) text = 'Belum ada pembanding';
  return h(
    'div',
    { class: 'kpi' },
    h('p', { class: 'kpi__l' }, label),
    h('p', { class: 'kpi__v' }, shown),
    h('p', { class: cls }, text),
  );
}

export function rows(
  data: Record<string, number>,
  label: (k: string) => string,
  empty: string,
  extra?: (k: string) => string,
): HTMLElement {
  const entries = Object.entries(data);
  if (!entries.length) return h('p', { class: 'empty small' }, empty);
  const max = Math.max(...entries.map(([, v]) => v));
  return h(
    'ul',
    { class: 'rows' },
    entries.map(([k, v]) =>
      h(
        'li',
        { class: 'row', style: `--w:${Math.round((v / max) * 100)}%` },
        h('span', null, label(k)),
        h('span', null, extra ? `${fmt(v)} · ${extra(k)}` : fmt(v)),
      ),
    ),
  );
}

export function table(head: { t: string; num?: boolean }[], body: (string | number)[][], empty: string): HTMLElement {
  if (!body.length) return h('p', { class: 'empty small' }, empty);
  return h(
    'div',
    { class: 'tbl-wrap' },
    h(
      'table',
      { class: 'tbl' },
      h(
        'thead',
        null,
        h(
          'tr',
          null,
          head.map((c) => h('th', { class: c.num ? 'num' : '', scope: 'col' }, c.t)),
        ),
      ),
      h(
        'tbody',
        null,
        body.map((r) =>
          h(
            'tr',
            null,
            r.map((cell, i) =>
              h(
                i === 0 ? 'th' : 'td',
                { class: head[i]?.num ? 'num' : '', scope: i === 0 ? 'row' : null },
                String(cell),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

export function split(parts: { label: string; value: number }[], empty = 'Belum ada data.'): HTMLElement {
  const total = parts.reduce((a, p) => a + p.value, 0);
  if (!total) return h('p', { class: 'empty small' }, empty);
  return h(
    'div',
    null,
    h(
      'div',
      { class: 'split' },
      parts.map((p) => h('i', { style: `width:${(p.value / total) * 100}%` })),
    ),
    h(
      'div',
      { class: 'legend' },
      parts.map((p) => h('span', null, `${p.label} ${pct(p.value, total)}`)),
    ),
  );
}

/** Grafik batang periode ini, dengan garis tipis untuk periode sebelumnya. */
export function trend(cur: number[], prev: number[], labels: string[], titles: string[]): SVGElement {
  const W = 640;
  const H = 236;
  const padB = 22;
  const len = cur.length;
  const max = Math.max(4, ...cur, ...prev);
  const top = Math.ceil(max / 4) * 4;
  const gap = len > 40 ? 1 : len > 20 ? 3 : 6;
  const bw = (W - gap * (len - 1)) / len;
  const root = svg('svg', {
    class: 'chart',
    viewBox: `0 0 ${W} ${H}`,
    role: 'img',
    'aria-label': `Grafik ${len} hari terakhir`,
  });
  for (const f of [0.5, 1]) {
    const y = (H - padB) * (1 - f);
    root.appendChild(svg('line', { x1: 0, x2: W, y1: y, y2: y }));
  }
  root.appendChild(svg('text', { x: 0, y: 12 }, String(top)));
  const y = (v: number) => H - padB - Math.max(v ? 2 : 0, ((H - padB - 16) * v) / top);
  cur.forEach((v, i) => {
    const bar = svg(
      'rect',
      {
        x: i * (bw + gap),
        y: y(v),
        width: bw,
        height: H - padB - y(v) || 2,
        rx: len > 40 ? 0 : 2,
        class: `${i === len - 1 ? 'today' : ''} ${v === 0 ? 'empty' : ''}`,
      },
      svg('title', {}, titles[i]),
    );
    root.appendChild(bar);
  });
  if (prev.some((v) => v > 0))
    root.appendChild(
      svg('polyline', {
        class: 'prev',
        points: prev.map((v, i) => `${(i * (bw + gap) + bw / 2).toFixed(1)},${y(v).toFixed(1)}`).join(' '),
      }),
    );
  const label = (i: number, anchor: string) => {
    if (!labels[i]) return;
    const x = i * (bw + gap) + (anchor === 'start' ? 0 : anchor === 'end' ? bw : bw / 2);
    root.appendChild(svg('text', { x, y: H - 4, 'text-anchor': anchor }, labels[i]));
  };
  label(0, 'start');
  label(Math.floor((len - 1) / 2), 'middle');
  label(len - 1, 'end');
  return root;
}

export const shortDate = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
