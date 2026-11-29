/** Pembantu DOM kecil untuk admin: tanpa framework, tanpa innerHTML dari data. */

type Child = Node | string | number | null | undefined | false | Child[];
type Attrs = Record<string, unknown> & { class?: string };

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs | null = null,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = String(v);
      else if (k.startsWith('on') && typeof v === 'function')
        el.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
      else if (k === 'value') (el as unknown as HTMLInputElement).value = String(v);
      else if (k === 'checked') (el as unknown as HTMLInputElement).checked = Boolean(v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, String(v));
    }
  }
  append(el, children);
  return el;
}

function append(parent: Node, children: Child[]) {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) append(parent, c);
    else parent.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  }
}

export function clear(el: Element) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

export function mount(el: Element, ...children: Child[]) {
  clear(el);
  append(el, children);
}

const SVG_NS = 'http://www.w3.org/2000/svg';
export function svg(
  tag: string,
  attrs: Record<string, string | number> = {},
  ...children: (SVGElement | string)[]
): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  for (const c of children) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  return el;
}

/** Ikon garis kecil (14px) untuk tombol ikon. */
const PATHS: Record<string, string> = {
  up: 'M3 9.5 8 4.5l5 5',
  down: 'M3 6.5l5 5 5-5',
  trash: 'M3 4.5h10M6.5 4.5V3h3v1.5M5 4.5l.6 8h4.8l.6-8',
  close: 'M4 4l8 8M12 4l-8 8',
};
export function icon(name: keyof typeof PATHS): SVGElement {
  return svg('svg', { viewBox: '0 0 16 16', 'aria-hidden': 'true' }, svg('path', { d: PATHS[name] }));
}

/* ---------- toast ---------- */
let toasts: HTMLElement | null = null;
export function toast(message: string, kind: 'ok' | 'error' = 'ok') {
  if (!toasts) {
    toasts = h('div', { class: 'toasts', role: 'status' });
    document.body.appendChild(toasts);
  }
  const t = h('div', { class: 'toast', 'data-k': kind }, message);
  toasts.appendChild(t);
  setTimeout(() => t.remove(), kind === 'error' ? 7000 : 3500);
}

/* ---------- modal ---------- */
export function modal(opts: { title: string; small?: boolean; body: Node; footer?: Node[] }): {
  close: () => void;
  el: HTMLElement;
} {
  const prev = document.activeElement as HTMLElement | null;
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  };
  const close = () => {
    document.removeEventListener('keydown', onKey);
    root.remove();
    prev?.focus?.();
  };
  const root = h(
    'div',
    {
      class: 'modal',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': opts.title,
      onClick: (e: Event) => {
        if (e.target === root) close();
      },
    },
    h(
      'div',
      { class: opts.small ? 'modal__c modal__c--sm' : 'modal__c' },
      h(
        'div',
        { class: 'modal__h' },
        h('h2', null, opts.title),
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Tutup', onClick: close }, icon('close')),
      ),
      opts.body,
      opts.footer?.length ? h('div', { class: 'modal__f' }, opts.footer) : null,
    ),
  );
  document.body.appendChild(root);
  document.addEventListener('keydown', onKey);
  (root.querySelector('input,textarea,select,button.btn--primary') as HTMLElement | null)?.focus();
  return { close, el: root };
}

export function confirmBox(title: string, message: string, ok: string): Promise<boolean> {
  return new Promise((resolve) => {
    let done = false;
    const finish = (v: boolean) => {
      if (done) return;
      done = true;
      m.close();
      resolve(v);
    };
    const m = modal({
      title,
      small: true,
      body: h('p', null, message),
      footer: [
        h('button', { class: 'btn btn--ghost', type: 'button', onClick: () => finish(false) }, 'Batal'),
        h('button', { class: 'btn btn--primary', type: 'button', onClick: () => finish(true) }, ok),
      ],
    });
    // Esc atau klik di luar menutup modal tanpa memilih
    const obs = new MutationObserver(() => {
      if (!document.body.contains(m.el)) {
        obs.disconnect();
        finish(false);
      }
    });
    obs.observe(document.body, { childList: true });
  });
}

/* ---------- format ---------- */
const nf = new Intl.NumberFormat('id-ID');
export const fmt = (n: number) => nf.format(n);

export function fmtDate(iso: string, withTime = true): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const date = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':');
  return withTime ? `${date}, ${time}` : date;
}

export function ago(iso: string): string {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (Number.isNaN(s)) return '';
  if (s < 60) return 'baru saja';
  if (s < 3600) return `${Math.floor(s / 60)} menit lalu`;
  if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
  return fmtDate(iso, false);
}
