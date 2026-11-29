/**
 * Menelusuri bentuk logo resmi (src/assets/brand/logo-light.png) menjadi data untuk logo 3D di halaman Tentang.
 * Bentuknya TIDAK digambar ulang: tepi diambil dari alpha gambar asli (marching squares, ketelitian sub-piksel).
 *
 * Hasil:
 *   src/scripts/badge/logo-data.json       titik-titik pita kiri, pita kanan, dan tiap huruf (satuan piksel logo)
 *   src/assets/brand/logo3d-left.png|right.png   warna muka tiap pita, diambil dari gambar asli
 * Jalankan ulang bila file logo berubah:  node tools/trace-logo.cjs
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src/assets/brand/logo-light.png');
const MARK_RIGHT = 400; // kolom pemisah: simbol di kiri, tulisan di kanan
const ISO = 127.5;

/** Garis tepi tertutup pada bidang alpha (marching squares dengan interpolasi). */
function contours(alpha, w, h, x0 = 0, x1 = w) {
  const at = (x, y) => (x < x0 || y < 0 || x >= x1 || y >= h ? 0 : alpha[y * w + x]);
  const segs = new Map(); // titik awal -> {a, b, kb}
  const key = (p) => p[0].toFixed(3) + ',' + p[1].toFixed(3);
  const lerp = (xa, ya, va, xb, yb, vb) => {
    const t = (ISO - va) / (vb - va);
    return [xa + (xb - xa) * t + 0.5, ya + (yb - ya) * t + 0.5]; // +0.5: pusat piksel
  };
  for (let y = -1; y < h; y++) {
    for (let x = x0 - 1; x < x1; x++) {
      const v = [at(x, y), at(x + 1, y), at(x + 1, y + 1), at(x, y + 1)];
      const code = (v[0] > ISO ? 8 : 0) | (v[1] > ISO ? 4 : 0) | (v[2] > ISO ? 2 : 0) | (v[3] > ISO ? 1 : 0);
      if (code === 0 || code === 15) continue;
      const T = () => lerp(x, y, v[0], x + 1, y, v[1]);
      const R = () => lerp(x + 1, y, v[1], x + 1, y + 1, v[2]);
      const B = () => lerp(x, y + 1, v[3], x + 1, y + 1, v[2]);
      const L = () => lerp(x, y, v[0], x, y + 1, v[3]);
      // arah dibuat konsisten: bagian padat selalu di sisi yang sama
      const table = {
        1: [[L, B]], 2: [[B, R]], 3: [[L, R]], 4: [[R, T]], 5: [[L, T], [R, B]], 6: [[B, T]], 7: [[L, T]],
        8: [[T, L]], 9: [[T, B]], 10: [[T, R], [B, L]], 11: [[T, R]], 12: [[R, L]], 13: [[R, B]], 14: [[B, L]],
      };
      for (const [from, to] of table[code]) {
        const a = from();
        const b = to();
        segs.set(key(a), { a, kb: key(b) });
      }
    }
  }
  const loops = [];
  while (segs.size) {
    const first = segs.keys().next().value;
    const loop = [];
    let k = first;
    while (segs.has(k)) {
      const s = segs.get(k);
      segs.delete(k);
      loop.push(s.a);
      k = s.kb;
    }
    if (loop.length > 8) loops.push(loop);
  }
  return loops;
}

const area = (p) => p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0) / 2;

/** Douglas-Peucker: membuang titik yang tidak mengubah bentuk lebih dari eps piksel. */
function simplify(pts, eps) {
  const dp = (a, b) => {
    let max = 0;
    let idx = -1;
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b % pts.length];
    const len = Math.hypot(bx - ax, by - ay) || 1e-9;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((bx - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by - ay)) / len;
      if (d > max) {
        max = d;
        idx = i;
      }
    }
    return max > eps ? [...dp(a, idx), ...dp(idx, b)] : [a];
  };
  // loop tertutup dibelah di titik terjauh dari titik pertama
  let far = 0;
  let best = 0;
  pts.forEach((p, i) => {
    const d = Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]);
    if (d > best) {
      best = d;
      far = i;
    }
  });
  return [...dp(0, far), ...dp(far, pts.length)].map((i) => pts[i]);
}

const inside = (pt, poly) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const round = (p) => p.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]);

(async () => {
  const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const alpha = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) alpha[i] = data[i * 4 + 3];

  /* ---------- simbol: satu siluet, dibelah menjadi dua pita ---------- */
  const markLoops = contours(alpha, w, h, 0, MARK_RIGHT).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));
  const sil = markLoops[0];
  const top = Math.min(...sil.map((p) => p[1]));
  const onTop = sil.map((p, i) => [p, i]).filter(([p]) => p[1] < top + 1.6);
  const i0 = onTop.reduce((m, c) => (c[0][0] < m[0][0] ? c : m))[1]; // ujung kiri tepi puncak
  const i1 = onTop.reduce((m, c) => (c[0][0] > m[0][0] ? c : m))[1]; // ujung kanan tepi puncak
  const apexL = sil[i0][0];
  const apexR = sil[i1][0];
  // takik: ujung "V" di antara kedua pita. Tiap kolom di bawah puncak diturunkan sampai keluar dari pita; takik adalah
  // kolom yang paling cepat keluar (titik tertinggi tepi bawah).
  let tip = [0, h];
  for (let x = Math.ceil(apexL); x <= Math.floor(apexR); x++) {
    let y = Math.ceil(top) + 2;
    while (y < h && alpha[y * w + x] > ISO) y++;
    if (y < tip[1]) tip = [x, y];
  }
  const i2 = sil.reduce((m, p, i) => (Math.hypot(p[0] - tip[0], p[1] - tip[1]) < Math.hypot(sil[m][0] - tip[0], sil[m][1] - tip[1]) ? i : m), 0);
  const walk = (from, to, step) => {
    const out = [];
    for (let i = from; ; i = (i + step + sil.length) % sil.length) {
      out.push(sil[i]);
      if (i === to) return out;
    }
  };
  // pilih arah jalan yang tidak melewati titik sudut ketiga
  const route = (from, to, avoid) => {
    const a = walk(from, to, 1);
    return a.includes(sil[avoid]) ? walk(from, to, -1) : a;
  };
  const notch = sil[i2];
  // pita kiri: dari takik, menyusuri tepi bawah-kiri, ujung kiri, tepi atas, sampai puncak kanan; ditutup garis lipatan
  const leftEdge = [...route(i2, i0, i1), ...route(i0, i1, i2).slice(1)];
  // pita kanan: dari puncak kiri ke puncak kanan, tepi kanan, sampai takik; ditutup garis lipatan kiri (di bawah pita kiri)
  const rightEdge = [...route(i0, i1, i2), ...route(i1, i2, i0).slice(1)];

  /* ---------- warna muka pita, diambil dari gambar asli ---------- */
  const xs = sil.map((p) => p[0]);
  const ys = sil.map((p) => p[1]);
  const box = {
    left: Math.floor(Math.min(...xs)),
    top: Math.floor(Math.min(...ys)),
    right: Math.ceil(Math.max(...xs)),
    bottom: Math.ceil(Math.max(...ys)),
  };
  const bw = box.right - box.left;
  const bh = box.bottom - box.top;
  const px = (x, y) => {
    const i = (y * w + x) * 4;
    return [data[i], data[i + 1], data[i + 2], data[i + 3]];
  };
  const dominant = (test) => {
    const count = new Map();
    for (let y = box.top; y < box.bottom; y++)
      for (let x = box.left; x < box.right; x++) {
        const [r, g, b, a] = px(x, y);
        if (a < 250 || !test(x, y)) continue;
        const k = [r >> 2, g >> 2, b >> 2].join();
        const e = count.get(k) ?? [0, 0, 0, 0];
        count.set(k, [e[0] + 1, e[1] + r, e[2] + g, e[3] + b]);
      }
    const [n, r, g, b] = [...count.values()].sort((a, c) => c[0] - a[0])[0];
    return [r / n, g / n, b / n].map(Math.round);
  };
  const red = dominant((x, y) => inside([x + 0.5, y + 0.5], leftEdge) && x < apexL - 10);
  const deep = dominant((x) => x > apexR + 40);
  const fold = [[apexL, top], notch, [apexR, top]];
  for (const side of ['left', 'right']) {
    const out = Buffer.alloc(bw * bh * 4);
    const base = side === 'left' ? red : deep;
    for (let y = 0; y < bh; y++)
      for (let x = 0; x < bw; x++) {
        const [r, g, b, a] = px(x + box.left, y + box.top);
        const centre = [x + box.left + 0.5, y + box.top + 0.5];
        // bagian pita kanan yang tertutup pita kiri diberi warna pita kanan; tepi dicampur ke warna pita sendiri
        const hidden = side === 'right' && (inside(centre, fold) || centre[0] < notch[0] + 2);
        const k = hidden || a < 245 ? 0 : 1; // tepi halus sudah ditangani bentuk 3D-nya
        const mine = side === 'left' || centre[0] > notch[0] + 2;
        const mix = mine ? k : 0;
        out.set([r, g, b].map((c, j) => Math.round(c * mix + base[j] * (1 - mix))).concat(255), (y * bw + x) * 4);
      }
    await sharp(out, { raw: { width: bw, height: bh, channels: 4 } })
      .removeAlpha()
      .resize({ width: bw * 2, kernel: 'lanczos3' })
      .png({ compressionLevel: 9 })
      .toFile(path.join(ROOT, `src/assets/brand/logo3d-${side}.png`));
  }

  /* ---------- tulisan: tiap huruf beserta lubangnya ---------- */
  const textLoops = contours(alpha, w, h, MARK_RIGHT, w).filter((l) => Math.abs(area(l)) > 12);
  const sorted = textLoops.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));
  const shapes = [];
  for (const loop of sorted) {
    const parent = shapes.find((s) => inside(loop[0], s.raw));
    if (parent && Math.sign(area(loop)) !== Math.sign(area(parent.raw))) parent.holes.push(loop);
    else shapes.push({ raw: loop, holes: [] });
  }
  const mid = (s) => s.raw.reduce((m, p) => Math.max(m, p[1]), 0);
  const letters = shapes.map((s) => ({
    small: mid(s) > 180,
    outer: round(simplify(s.raw, 0.3)),
    holes: s.holes.map((l) => round(simplify(l, 0.3))),
  }));
  letters.sort((a, b) => a.small - b.small || a.outer[0][0] - b.outer[0][0]);

  const result = {
    size: [w, h],
    markBox: [box.left, box.top, bw, bh],
    colors: { left: red, right: deep },
    apex: { left: [apexL, top], right: [apexR, top], notch },
    left: round(simplify(leftEdge, 0.35)),
    right: round(simplify(rightEdge, 0.35)),
    letters,
  };
  fs.writeFileSync(path.join(ROOT, 'src/scripts/badge/logo-data.json'), JSON.stringify(result));
  console.log('pita kiri', result.left.length, 'titik | pita kanan', result.right.length, 'titik | huruf', letters.filter((l) => !l.small).length, '+', letters.filter((l) => l.small).length);
  console.log('warna', JSON.stringify(result.colors), '| puncak', JSON.stringify(round([apexL ? [apexL, top] : [0, 0], [apexR, top], notch])));

  /* ---------- pemeriksaan: bentuk hasil telusur dibandingkan dengan gambar asli ---------- */
  const d = (p) => 'M' + p.map((q) => q.join(' ')).join('L') + 'Z';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#000"/><g fill="#fff"><path d="${d(result.left)}"/><path d="${d(result.right)}"/>${letters.map((l) => `<path fill-rule="evenodd" d="${d(l.outer)}${l.holes.map(d).join('')}"/>`).join('')}</g></svg>`;
  const traced = await sharp(Buffer.from(svg)).greyscale().raw().toBuffer();
  let inter = 0;
  let union = 0;
  let wrong = 0;
  for (let i = 0; i < w * h; i++) {
    const a = alpha[i] > ISO;
    const b = traced[i] > ISO;
    if (a && b) inter++;
    if (a || b) union++;
    if (a !== b) wrong++;
  }
  console.log(`kecocokan dengan logo asli: ${((inter / union) * 100).toFixed(2)}% (piksel berbeda ${wrong} dari ${union})`);
  if (process.argv[2]) await sharp(Buffer.from(svg)).png().toFile(process.argv[2]);
})();
