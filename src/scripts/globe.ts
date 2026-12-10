/**
 * Globe 3D di peta footer: bola dengan proyeksi ortografik di kanvas 2D (tanpa WebGL, ringan di HP, garis pantai tetap
 * tajam saat diperbesar). Bisa terbang dari tampilan seluruh bumi ke titik kantor, diputar dengan geser, dan pinnya diketuk.
 * Data garis pantai: src/data/geo/globe.json (Natural Earth lewat paket world-atlas; "world" kasar, "detail" sekitar Jawa).
 */
import { geoDistance, geoGraticule, geoOrthographic, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import data from '../data/geo/globe.json';

export interface Pin {
  lat: number;
  lon: number;
  label: string;
}
export interface View {
  lon: number;
  lat: number;
  /** Perbesaran: 1 = seluruh bola terlihat. */
  zoom: number;
}

const land = (coordinates: unknown) => ({ type: 'MultiPolygon', coordinates }) as GeoPermissibleObjects;
const WORLD = land(data.world);
const DETAIL = land(data.detail);
/** Di atas perbesaran ini layar hanya memuat sekitar Jawa, jadi dipakai garis pantai rinci. */
const DETAIL_FROM = 11;
const SURABAYA: [number, number] = [112.75, -7.26];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function createGlobe(
  canvas: HTMLCanvasElement,
  pins: Pin[],
  on: { pin: (index: number) => void; drag: () => void },
) {
  const ctx = canvas.getContext('2d')!;
  const projection = geoOrthographic().clipAngle(90).precision(0.3);
  const path = geoPath(projection, ctx);
  const view: View = { lon: 113, lat: -4, zoom: 1 };
  let width = 0;
  let height = 0;
  let active = 0;
  let running = false;
  let frame = 0;
  let flight: { from: View; to: View; start: number; ms: number; done: (ok: boolean) => void } | null = null;
  let spots: { x: number; y: number; index: number }[] = [];

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  function dot(x: number, y: number, r: number, fill: string | CanvasGradient) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function tag(x: number, y: number, text: string, strong: boolean) {
    ctx.font = `600 13px 'Inter Tight Variable', system-ui, sans-serif`;
    const w = ctx.measureText(text).width + 20;
    const left = x + 14 + w > width ? x - 14 - w : x + 14;
    ctx.beginPath();
    ctx.roundRect(left, y - 13, w, 26, 13);
    ctx.fillStyle = strong ? '#f7f6f3' : 'rgba(18, 17, 16, 0.82)';
    ctx.fill();
    ctx.fillStyle = strong ? '#121212' : '#f7f6f3';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, left + 10, y + 1);
  }

  function marker(lon: number, lat: number): [number, number] | null {
    if (geoDistance([lon, lat], [view.lon, view.lat]) > Math.PI / 2) return null;
    return projection([lon, lat]);
  }

  function draw(now = performance.now()) {
    if (!width || !height) return;
    const base = Math.min(width, height) * 0.43;
    const radius = base * view.zoom;
    const cx = width / 2;
    const cy = height / 2;
    projection.scale(radius).translate([cx, cy]).rotate([-view.lon, -view.lat]);
    ctx.clearRect(0, 0, width, height);

    // pendar atmosfer, hanya terlihat saat tepi bola masih di dalam bingkai
    if (radius < Math.hypot(width, height) / 2) {
      const glow = ctx.createRadialGradient(cx, cy, radius * 0.96, cx, cy, radius * 1.18);
      glow.addColorStop(0, 'rgba(226, 222, 214, 0.2)');
      glow.addColorStop(1, 'rgba(226, 222, 214, 0)');
      dot(cx, cy, radius * 1.18, glow);
    }

    // laut: terang di kiri atas, gelap ke tepi, supaya terbaca bulat
    const sea = ctx.createRadialGradient(cx - radius * 0.35, cy - radius * 0.4, radius * 0.1, cx, cy, radius);
    sea.addColorStop(0, '#3a3633');
    sea.addColorStop(1, '#171514');
    ctx.beginPath();
    path({ type: 'Sphere' });
    ctx.fillStyle = view.zoom < DETAIL_FROM ? sea : '#211e1c';
    ctx.fill();

    const step = view.zoom < 4 ? 15 : view.zoom < DETAIL_FROM ? 5 : 1;
    const grid = geoGraticule().step([step, step]);
    if (step < 15)
      grid.extent([
        [view.lon - 30, view.lat - 20],
        [view.lon + 30, view.lat + 20],
      ]);
    ctx.beginPath();
    path(grid());
    ctx.strokeStyle = 'rgba(247, 246, 243, 0.07)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    path(view.zoom < DETAIL_FROM ? WORLD : DETAIL);
    ctx.fillStyle = '#6a625b';
    ctx.fill();
    ctx.strokeStyle = 'rgba(247, 246, 243, 0.45)';
    ctx.stroke();

    if (view.zoom >= DETAIL_FROM) {
      const city = marker(...SURABAYA);
      if (city) {
        dot(city[0], city[1], 3, 'rgba(247, 246, 243, 0.7)');
        ctx.font = `500 12px 'Inter Tight Variable', system-ui, sans-serif`;
        ctx.fillStyle = 'rgba(247, 246, 243, 0.7)';
        ctx.textBaseline = 'middle';
        ctx.fillText('Surabaya', city[0] + 8, city[1]);
      }
    }

    // dari jauh kedua kantor berimpit, jadi ditampilkan sebagai satu titik
    const far = view.zoom < 8;
    const shown = far
      ? [
          {
            index: active,
            label: 'Bangun Asa',
            lon: pins.reduce((s, p) => s + p.lon, 0) / pins.length,
            lat: pins.reduce((s, p) => s + p.lat, 0) / pins.length,
          },
        ]
      : pins.map((p, index) => ({ ...p, index }));
    const pulse = running ? (now % 1800) / 1800 : 0.35;
    spots = [];
    for (const p of shown) {
      const at = marker(p.lon, p.lat);
      if (!at) continue;
      const [x, y] = at;
      const chosen = p.index === active;
      if (chosen) dot(x, y, 7 + pulse * 16, `rgba(214, 48, 49, ${0.45 * (1 - pulse)})`);
      dot(x, y, 8, '#f7f6f3');
      dot(x, y, 5.5, '#c62828');
      tag(x, y, p.label, chosen);
      spots.push({ x, y, index: p.index });
    }
  }

  function tick(now: number) {
    if (flight) {
      const t = Math.min(1, (now - flight.start) / flight.ms);
      const e = ease(t);
      const { from, to } = flight;
      view.lon = from.lon + (to.lon - from.lon) * e;
      view.lat = from.lat + (to.lat - from.lat) * e;
      // perbesaran dihitung secara eksponen supaya laju zoom terasa rata
      view.zoom = from.zoom * (to.zoom / from.zoom) ** e;
      if (t >= 1) {
        const { done } = flight;
        flight = null;
        done(true);
      }
    }
    draw(now);
    if (running) frame = requestAnimationFrame(tick);
  }

  function run(on: boolean) {
    if (on === running) return;
    running = on;
    cancelAnimationFrame(frame);
    if (on) frame = requestAnimationFrame(tick);
  }

  function stopFlight() {
    flight?.done(false);
    flight = null;
  }

  /* geser untuk memutar, ketuk pin untuk memilih kantor */
  let drag: { x: number; y: number; moved: number } | null = null;
  const local = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const near = (x: number, y: number) => spots.find((s) => Math.hypot(s.x - x, s.y - y) < 28);
  canvas.addEventListener('pointerdown', (e) => {
    drag = { ...local(e), moved: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = local(e);
    if (!drag) {
      canvas.style.cursor = near(p.x, p.y) ? 'pointer' : 'grab';
      return;
    }
    const dx = p.x - drag.x;
    const dy = p.y - drag.y;
    drag = { ...p, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
    if (drag.moved < 10) return;
    stopFlight();
    on.drag();
    const degrees = 180 / Math.PI / (Math.min(width, height) * 0.43 * view.zoom);
    view.lon -= dx * degrees;
    view.lat = Math.max(-75, Math.min(75, view.lat + dy * degrees));
    draw();
  });
  canvas.addEventListener('pointerup', (e) => {
    const p = local(e);
    const hit = drag && drag.moved < 10 ? near(p.x, p.y) : undefined;
    drag = null;
    if (hit) on.pin(hit.index);
  });
  canvas.addEventListener('pointercancel', () => (drag = null));

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    jump(to: View) {
      stopFlight();
      Object.assign(view, to);
      draw();
    },
    /** Terbang ke tampilan lain. Hasilnya false bila disela (pengunjung menggeser atau memilih yang lain). */
    fly(to: View, ms: number) {
      stopFlight();
      // putar lewat arah terpendek
      const lon = view.lon + ((((to.lon - view.lon) % 360) + 540) % 360) - 180;
      run(true);
      return new Promise<boolean>((done) => {
        flight = { from: { ...view }, to: { ...to, lon }, start: performance.now(), ms, done };
      });
    },
    select(index: number) {
      active = index;
      draw();
    },
    run,
    destroy() {
      run(false);
      stopFlight();
      observer.disconnect();
    },
  };
}
