/**
 * Enam ikon 3D untuk "Mengapa memilih Bangun Asa" (satu panggung, satu konteks WebGL, enam benda yang bergantian):
 *   0 transparan      dokumen berisi daftar periksa, kaca pembesar menyusuri barisnya
 *   1 anggaran        panel dengan tiga penggeser yang bergeser sendiri (isian merah mengikuti)
 *   2 kualitas        medali bergerigi dengan centang timbul dan pita
 *   3 tim             tiga helm proyek dengan lambang di depan
 *   4 jangkauan       penanda lokasi di atas peta dengan jalur dan lingkaran yang merambat
 *   5 dipercaya       rumah dengan atap berjubin, asap cerobong, dan hati yang berdenyut
 * Benda yang aktif dibaca dari data-active pada elemen panggung (diatur Why.astro). Yang aktif muncul dengan pegas (sedikit
 * melompat lalu tenang), yang lain mengecil dan hilang. Putaran dan miring mengikuti kursor ditangani stage.ts seperti ikon lain.
 */
import {
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  type Material,
  Mesh,
  MeshBasicMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { approach, clamp01, type Kit, type Model } from './stage';

interface Item {
  g: Group;
  /** ukuran dasar supaya keenam benda tampak sebanding */
  size: number;
  tick?: (t: number) => void;
}

const TAU = Math.PI * 2;

export function whyModel(kit: Kit): Model {
  const { keep, paint, own } = kit;

  /* ---------- bahan ---------- */
  const red = paint('#e50f26', { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 });
  const redDeep = paint('#a80a1b', { roughness: 0.32, metalness: 0.15 });
  const redSat = paint('#d80d22', { roughness: 0.22, metalness: 0.45 });
  const blush = paint('#ffb1b8', { roughness: 0.28, metalness: 0.3 });
  const ink = paint('#2a2624', { roughness: 0.38, clearcoat: 0.8 });
  const inkSoft = paint('#3b3633', { roughness: 0.5 });
  const slot = paint('#16120f', { roughness: 0.6 });
  const paper = paint('#f7f6f3', { roughness: 0.46, clearcoat: 0.4 });
  paper.emissive.set('#f7f6f3');
  paper.emissiveIntensity = 0.1;
  const cream = paint('#ece7de', { roughness: 0.5 });
  const grey = paint('#d3cdc2', { roughness: 0.55 });
  const orange = paint('#ff9a1f', { roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.14 });
  const chrome = paint('#e9e6e1', { roughness: 0.16, metalness: 0.9 });
  const sky = paint('#a9cde0', { roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.85 });
  const glass = paint('#ffffff', {
    roughness: 0.04,
    clearcoat: 1,
    transparent: true,
    opacity: 0.2,
    side: DoubleSide,
    depthWrite: false,
    envMapIntensity: 1.6,
  });
  const soft = (hex: string, opacity: number) =>
    own(new MeshBasicMaterial({ color: new Color(hex), transparent: true, opacity, depthWrite: false }));

  /* ---------- bantuan bentuk ---------- */
  const rbox = (w: number, h: number, d: number, m: Material, r = 0.04) =>
    new Mesh(keep(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001))), m);
  const cyl = (rt: number, rb: number, h: number, m: Material, seg = 40) =>
    new Mesh(keep(new CylinderGeometry(rt, rb, h, seg)), m);
  const ball = (r: number, m: Material, sx = 1, sy = 1, sz = 1) => {
    const b = new Mesh(keep(new SphereGeometry(r, 32, 20)), m);
    b.scale.set(sx, sy, sz);
    return b;
  };
  const ring = (R: number, tube: number, m: Material, arc = TAU) =>
    new Mesh(keep(new TorusGeometry(R, tube, 16, 64, arc)), m);
  const at = <T extends Mesh | Group>(o: T, x: number, y: number, z = 0) => {
    o.position.set(x, y, z);
    return o;
  };
  const flatFace = (m: Material, w: number, h: number) => {
    // bidang tipis menghadap depan untuk bayangan kontak lembut
    const mesh = new Mesh(keep(new CircleGeometry(0.5, 40)), m);
    mesh.scale.set(w, h, 1);
    return mesh;
  };

  /* ---------- 0. transparan: dokumen daftar periksa + kaca pembesar ---------- */
  const transparency = (): Item => {
    const g = new Group();
    g.add(rbox(1.3, 1.7, 0.1, paper, 0.07));
    // kop dokumen: lambang bulat dan dua baris judul
    g.add(at(cyl(0.1, 0.1, 0.03, red, 28), -0.42, 0.62, 0.065));
    (g.children[g.children.length - 1] as Mesh).rotation.x = Math.PI / 2;
    g.add(at(rbox(0.5, 0.075, 0.03, ink, 0.025), 0.06, 0.66, 0.062));
    g.add(at(rbox(0.34, 0.05, 0.03, grey, 0.02), -0.02, 0.55, 0.062));
    // lima baris daftar periksa: bulatan di kiri (merah berisi centang untuk yang selesai), garis di kanan
    for (let i = 0; i < 5; i++) {
      const y = 0.28 - i * 0.24;
      const done = i < 3;
      const dot = cyl(0.075, 0.075, 0.03, done ? red : grey, 24);
      dot.rotation.x = Math.PI / 2;
      g.add(at(dot, -0.45, y, 0.065));
      if (done) {
        const mark = new Mesh(
          keep(
            new TubeGeometry(
              new CatmullRomCurve3(
                [new Vector3(-0.035, 0.0, 0), new Vector3(-0.01, -0.03, 0), new Vector3(0.04, 0.035, 0)],
                false,
                'catmullrom',
                0.1,
              ),
              12,
              0.013,
              8,
              false,
            ),
          ),
          paper,
        );
        mark.position.set(-0.45, y, 0.085);
        g.add(mark);
      }
      g.add(at(rbox(0.74 - (i % 2) * 0.22, 0.062, 0.03, i % 2 ? cream : grey, 0.02), 0.05 - (i % 2) * 0.11, y, 0.062));
    }
    // kaca pembesar
    const lens = new Group();
    lens.add(ring(0.33, 0.062, redSat));
    lens.add(ring(0.285, 0.014, chrome));
    lens.add(new Mesh(keep(new CircleGeometry(0.33, 48)), glass));
    const pivot = new Group();
    pivot.rotation.z = Math.PI / 4;
    pivot.add(at(cyl(0.056, 0.064, 0.28, chrome, 24), 0, -0.45));
    pivot.add(at(cyl(0.075, 0.075, 0.4, red, 24), 0, -0.78));
    pivot.add(at(ball(0.075, red), 0, -0.98));
    lens.add(pivot);
    // bayangan lembut kaca di atas kertas
    const drop = at(flatFace(soft('#1a1614', 0.1), 0.78, 0.78), 0.04, -0.04, 0.06);
    lens.add(drop);
    lens.position.set(0.2, -0.1, 0.32);
    g.add(lens);
    return {
      g,
      size: 1.08,
      tick(t) {
        const s = 0.5 + 0.5 * Math.sin(t * 0.55);
        lens.position.x = 0.16 + 0.2 * Math.sin(t * 0.8);
        lens.position.y = 0.34 - 0.84 * s;
        lens.rotation.z = 0.1 * Math.sin(t * 0.8);
      },
    };
  };

  /* ---------- 1. anggaran: tiga penggeser ---------- */
  const budget = (): Item => {
    const g = new Group();
    g.add(rbox(1.86, 1.4, 0.18, ink, 0.1));
    g.add(at(rbox(1.7, 1.24, 0.03, slot, 0.07), 0, 0, 0.09));
    const rows: { knob: Group; fill: Mesh; speed: number; phase: number }[] = [];
    [0.4, 0, -0.4].forEach((y, i) => {
      // ikon kecil di kiri dan tanda ukur di atas jalur
      g.add(at(rbox(0.15, 0.15, 0.03, i === 0 ? red : inkSoft, 0.05), -0.74, y, 0.115));
      for (let k = 0; k < 6; k++)
        g.add(at(rbox(0.012, 0.045, 0.02, inkSoft, 0.005), -0.46 + k * 0.255, y + 0.11, 0.115));
      g.add(at(rbox(1.3, 0.075, 0.04, inkSoft, 0.037), 0.08, y, 0.115));
      const fill = at(rbox(1, 0.075, 0.045, redSat, 0.037), 0, y, 0.12);
      const knob = new Group();
      const body = cyl(0.14, 0.14, 0.1, paper, 36);
      body.rotation.x = Math.PI / 2;
      const rim = ring(0.14, 0.016, chrome);
      rim.position.z = 0.05;
      const dot = cyl(0.05, 0.05, 0.02, red, 24);
      dot.rotation.x = Math.PI / 2;
      dot.position.z = 0.055;
      const sh = at(flatFace(soft('#000000', 0.28), 0.34, 0.34), 0.012, -0.018, -0.045);
      knob.add(sh, body, rim, dot);
      knob.position.set(0, y, 0.185);
      g.add(fill, knob);
      rows.push({ knob, fill, speed: 0.6 + i * 0.22, phase: i * 2.2 });
    });
    return {
      g,
      size: 1.08,
      tick(t) {
        for (const r of rows) {
          // mendekati ujung geserannya melambat sebentar: gerak terasa disengaja, bukan mekanis
          const w = Math.sin(t * r.speed + r.phase);
          const x = 0.55 * Math.sign(w) * Math.pow(Math.abs(w), 0.8) + 0.08;
          r.knob.position.x = x;
          const left = -0.57;
          r.fill.scale.x = Math.max(0.01, x - left);
          r.fill.position.x = (left + x) / 2;
        }
      },
    };
  };

  /* ---------- 2. kualitas: medali bergerigi ---------- */
  const quality = (): Item => {
    const g = new Group();
    const tail = (dir: number) => {
      const s = new Shape();
      s.moveTo(-0.17, 0);
      s.lineTo(0.17, 0);
      s.lineTo(0.17, -0.92);
      s.lineTo(0, -0.74);
      s.lineTo(-0.17, -0.92);
      s.closePath();
      const m = new Mesh(
        keep(
          new ExtrudeGeometry(s, {
            depth: 0.04,
            bevelEnabled: true,
            bevelThickness: 0.012,
            bevelSize: 0.012,
            bevelSegments: 2,
          }),
        ),
        dir > 0 ? redDeep : red,
      );
      m.position.set(dir * 0.24, -0.38, -0.1 - (dir > 0 ? 0.0 : 0.045));
      m.rotation.z = dir * 0.3;
      return m;
    };
    g.add(tail(1), tail(-1));
    // badan bergerigi: tepi bergelombang halus
    const edge = new Shape();
    const N = 240;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU;
      const r = 0.7 * (0.962 + 0.038 * Math.pow(Math.cos(12 * a), 2));
      if (i === 0) edge.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else edge.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const body = new Mesh(
      keep(
        new ExtrudeGeometry(edge, {
          depth: 0.1,
          bevelEnabled: true,
          bevelThickness: 0.035,
          bevelSize: 0.03,
          bevelSegments: 4,
          curveSegments: 4,
        }),
      ),
      red,
    );
    body.position.z = -0.05;
    g.add(body);
    const inner = cyl(0.53, 0.53, 0.05, redDeep, 56);
    inner.rotation.x = Math.PI / 2;
    inner.position.z = 0.1;
    g.add(inner);
    const rim = ring(0.53, 0.026, blush);
    rim.position.z = 0.125;
    g.add(rim);
    const rim2 = ring(0.62, 0.014, blush);
    rim2.position.z = 0.1;
    g.add(rim2);
    const path = new CatmullRomCurve3(
      [new Vector3(-0.27, 0.0, 0), new Vector3(-0.09, -0.2, 0), new Vector3(0.3, 0.24, 0)],
      false,
      'catmullrom',
      0.2,
    );
    const tick = new Mesh(keep(new TubeGeometry(path, 48, 0.075, 14, false)), paper);
    tick.position.z = 0.17;
    tick.scale.z = 0.6;
    g.add(tick);
    for (const p of [path.getPointAt(0), path.getPointAt(1)]) g.add(at(ball(0.075, paper, 1, 1, 0.6), p.x, p.y, 0.17));
    g.position.y = 0.15;
    return {
      g,
      size: 1.08,
      tick(t) {
        rim.rotation.z = t * 0.3;
        g.rotation.z = 0.04 * Math.sin(t * 1.1);
      },
    };
  };

  /* ---------- 3. tim: tiga helm proyek ---------- */
  const team = (): Item => {
    const g = new Group();
    const hat = (mat: Material, badgeMat: Material) => {
      const h = new Group();
      // kubah dari profil melengkung yang sedikit lonjong
      const dome: Vector2[] = [];
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * (Math.PI / 2);
        dome.push(new Vector2(0.5 * Math.cos(a), 0.56 * Math.sin(a)));
      }
      const shell = new Mesh(keep(new LatheGeometry(dome, 56)), mat);
      shell.material = mat;
      h.add(shell);
      h.add(cyl(0.52, 0.52, 0.06, mat, 56));
      h.add(at(ring(0.52, 0.03, mat), 0, 0, 0).rotateX(Math.PI / 2));
      // jambul di tengah, mengikuti lengkung kubah
      const crest = ring(0.51, 0.045, mat, Math.PI);
      crest.rotation.y = Math.PI / 2;
      crest.scale.y = 1.12;
      h.add(crest);
      // pelindung depan
      const visor = new Mesh(keep(new CylinderGeometry(0.68, 0.68, 0.05, 32, 1, false, -0.8, 1.6)), mat);
      visor.position.y = -0.01;
      h.add(visor);
      void badgeMat;
      return h;
    };
    const hats = [
      { h: hat(paper, red), x: -0.62, y: -0.38 },
      { h: hat(orange, paper), x: 0.62, y: -0.38 },
      { h: hat(red, paper), x: 0, y: 0.34 },
    ];
    hats.forEach((k) => {
      k.h.position.set(k.x, k.y, 0);
      k.h.scale.setScalar(0.88);
      g.add(k.h);
    });
    return {
      g,
      size: 1.08,
      tick(t) {
        hats.forEach((k, i) => {
          k.h.position.y = k.y + Math.sin(t * 1.3 + i * 2.1) * 0.045;
          k.h.rotation.y = Math.sin(t * 0.7 + i) * 0.22;
        });
      },
    };
  };

  /* ---------- 4. jangkauan: penanda lokasi di atas peta ---------- */
  const reach = (): Item => {
    const g = new Group();
    // ubin peta dengan kisi dan jalur
    const tile = rbox(1.9, 0.08, 1.7, paper, 0.05);
    tile.position.y = -0.58;
    g.add(tile);
    for (const k of [-0.5, 0, 0.5]) {
      g.add(at(rbox(1.74, 0.012, 0.018, grey, 0.005), 0, -0.535, k * 0.9));
      g.add(at(rbox(0.018, 0.012, 1.54, grey, 0.005), k * 0.95, -0.535, 0));
    }
    const route = new CatmullRomCurve3(
      [
        new Vector3(-0.8, -0.52, 0.6),
        new Vector3(-0.3, -0.52, 0.2),
        new Vector3(0.2, -0.52, 0.45),
        new Vector3(0.7, -0.52, -0.15),
      ],
      false,
      'catmullrom',
      0.5,
    );
    g.add(new Mesh(keep(new TubeGeometry(route, 50, 0.014, 8, false)), red));
    for (const [x, z] of [
      [-0.8, 0.6],
      [0.7, -0.15],
    ])
      g.add(at(ball(0.06, ink, 1, 0.5, 1), x, -0.53, z));
    // penanda: tetesan mulus dari profil melengkung
    const profile = new CatmullRomCurve3(
      [
        new Vector3(0, -0.62, 0),
        new Vector3(0.06, -0.5, 0),
        new Vector3(0.18, -0.22, 0),
        new Vector3(0.36, 0.1, 0),
        new Vector3(0.43, 0.32, 0),
        new Vector3(0.38, 0.56, 0),
        new Vector3(0.22, 0.74, 0),
        new Vector3(0, 0.8, 0),
      ],
      false,
      'centripetal',
    )
      .getPoints(60)
      .map((p) => new Vector2(Math.max(0, p.x), p.y));
    const pin = new Group();
    pin.add(new Mesh(keep(new LatheGeometry(profile, 64)), red));
    const hole = ring(0.17, 0.05, paper);
    hole.position.set(0, 0.34, 0.38);
    pin.add(hole);
    const eye = new Mesh(keep(new CircleGeometry(0.12, 32)), ink);
    eye.position.set(0, 0.34, 0.405);
    pin.add(eye);
    pin.add(at(flatFace(soft('#000000', 0.2), 0.5, 0.5), 0.02, -0.01, 0));
    pin.children[pin.children.length - 1].rotation.x = -Math.PI / 2;
    pin.position.y = 0.2;
    g.add(pin);
    const rings = [0, 1, 2].map(() => {
      const m = own(new MeshBasicMaterial({ color: '#e50f26', transparent: true, depthWrite: false }));
      const r = new Mesh(keep(new TorusGeometry(0.5, 0.016, 8, 72)), m);
      r.rotation.x = Math.PI / 2;
      r.position.y = -0.5;
      g.add(r);
      return { r, m };
    });
    return {
      g,
      size: 1.06,
      tick(t) {
        const hop = Math.abs(Math.sin(t * 1.5));
        pin.position.y = 0.2 + hop * 0.1;
        pin.scale.set(1 + (1 - hop) * 0.03, 1 - (1 - hop) * 0.04, 1 + (1 - hop) * 0.03);
        rings.forEach((k, i) => {
          const p = (t * 0.4 + i / 3) % 1;
          k.r.scale.setScalar(0.4 + p * 1.4);
          k.m.opacity = 0.65 * (1 - p) * (1 - p);
        });
      },
    };
  };

  /* ---------- 5. dipercaya: rumah ---------- */
  const trust = (): Item => {
    const g = new Group();
    const base = rbox(1.9, 0.09, 1.55, cream, 0.05);
    base.position.y = -0.47;
    g.add(base);
    g.add(at(rbox(1.16, 0.8, 0.96, paper, 0.03), 0, -0.02, 0));
    // atap: dua bidang miring dengan alur jubin dan bubungan
    const eaveY = 0.38;
    const span = 0.72;
    const rise = 0.52;
    const angle = Math.atan2(rise, span);
    const len = Math.hypot(span, rise) + 0.1;
    for (const dir of [-1, 1]) {
      const slab = new Group();
      slab.add(rbox(len, 0.07, 1.16, red, 0.025));
      for (let k = 0; k < 5; k++)
        slab.add(at(rbox(0.014, 0.014, 1.12, redDeep, 0.005), -len / 2 + 0.12 + k * ((len - 0.24) / 4), 0.04, 0));
      slab.position.set((dir * span) / 2, eaveY + rise / 2, 0);
      slab.rotation.z = -dir * angle;
      g.add(slab);
    }
    const ridge = new Mesh(keep(new CylinderGeometry(0.055, 0.055, 1.2, 20)), redSat);
    ridge.rotation.x = Math.PI / 2;
    ridge.position.set(0, eaveY + rise + 0.02, 0);
    g.add(ridge);
    // segitiga depan dan belakang di bawah atap
    const gable = new Shape();
    gable.moveTo(-0.6, 0);
    gable.lineTo(0.6, 0);
    gable.lineTo(0, 0.46);
    gable.closePath();
    for (const z of [0.46, -0.5]) {
      const m = new Mesh(keep(new ExtrudeGeometry(gable, { depth: 0.04, bevelEnabled: false })), paper);
      m.position.set(0, eaveY - 0.03, z);
      g.add(m);
    }
    // pintu, gagang, undakan, dan jendela berbingkai
    g.add(at(rbox(0.26, 0.46, 0.04, redDeep, 0.02), -0.12, -0.17, 0.485));
    g.add(at(ball(0.02, chrome), -0.05, -0.18, 0.51));
    g.add(at(rbox(0.36, 0.05, 0.14, grey, 0.02), -0.12, -0.4, 0.54));
    g.add(at(rbox(0.3, 0.3, 0.04, ink, 0.02), 0.36, 0.02, 0.485));
    g.add(at(rbox(0.25, 0.25, 0.03, sky, 0.015), 0.36, 0.02, 0.5));
    g.add(at(rbox(0.012, 0.25, 0.03, ink, 0.004), 0.36, 0.02, 0.515));
    g.add(at(rbox(0.25, 0.012, 0.03, ink, 0.004), 0.36, 0.02, 0.515));
    g.add(at(rbox(0.2, 0.4, 0.2, redDeep, 0.02), -0.42, 0.78, -0.2));
    g.add(at(rbox(0.26, 0.05, 0.26, ink, 0.02), -0.42, 0.99, -0.2));
    // asap cerobong
    const puffs = [0, 1, 2].map(() => {
      const m = own(new MeshBasicMaterial({ color: '#e8e4dc', transparent: true, depthWrite: false }));
      const s = new Mesh(keep(new SphereGeometry(0.1, 16, 12)), m);
      g.add(s);
      return { s, m };
    });
    // hati yang berdenyut di atas rumah
    const heartShape = new Shape();
    heartShape.moveTo(0, -0.5);
    heartShape.bezierCurveTo(-0.9, 0.1, -0.5, 0.8, 0, 0.35);
    heartShape.bezierCurveTo(0.5, 0.8, 0.9, 0.1, 0, -0.5);
    const heart = new Mesh(
      keep(
        new ExtrudeGeometry(heartShape, {
          depth: 0.16,
          bevelEnabled: true,
          bevelThickness: 0.07,
          bevelSize: 0.06,
          bevelSegments: 5,
        }),
      ),
      red,
    );
    heart.scale.setScalar(0.3);
    heart.position.set(0.1, 1.5, -0.04);
    g.add(heart);
    g.position.y = -0.55;
    return {
      g,
      size: 1.0,
      tick(t) {
        const beat = Math.max(0, Math.sin(t * 3.2)) ** 2;
        heart.scale.setScalar(0.3 * (1 + 0.14 * beat));
        heart.position.y = 1.5 + Math.sin(t * 1.4) * 0.05;
        heart.rotation.y = Math.sin(t * 0.9) * 0.3;
        puffs.forEach((p, i) => {
          const u = (t * 0.28 + i / 3) % 1;
          p.s.position.set(-0.42 + u * 0.18, 1.05 + u * 0.55, -0.2);
          p.s.scale.setScalar(0.5 + u * 1.1);
          p.m.opacity = 0.55 * (1 - u) * Math.min(1, u * 6);
        });
      },
    };
  };

  const items = [transparency(), budget(), quality(), team(), reach(), trust()];
  const root = new Group();
  // cahaya tepi tipis dari belakang supaya siluet benda terpisah dari latar
  const rim = new DirectionalLight(0xfff1ea, 0.9);
  rim.position.set(-2.5, 2, -3);
  root.add(rim, rim.target);
  for (const it of items) {
    it.g.scale.setScalar(0.001);
    it.g.visible = false;
    root.add(it.g);
  }
  // serpihan kecil yang mengorbit pelan di sekitar benda: memberi kedalaman dan membuat panggung terasa hidup
  const chips = [
    { r: 1.2, y: 0.55, size: 0.07, speed: 0.32, phase: 0.0, tilt: 0.25, mat: red, cube: false },
    { r: 1.3, y: -0.15, size: 0.09, speed: -0.24, phase: 1.7, tilt: -0.2, mat: ink, cube: true },
    { r: 1.15, y: -0.7, size: 0.055, speed: 0.4, phase: 3.1, tilt: 0.3, mat: paper, cube: false },
    { r: 1.35, y: 0.85, size: 0.06, speed: -0.3, phase: 4.4, tilt: 0.15, mat: blush, cube: true },
    { r: 1.25, y: 0.2, size: 0.045, speed: 0.46, phase: 5.5, tilt: -0.3, mat: red, cube: true },
  ].map((c) => {
    const m = c.cube ? rbox(c.size * 2, c.size * 2, c.size * 2, c.mat, c.size * 0.45) : ball(c.size, c.mat);
    root.add(m);
    return { ...c, m };
  });

  /* ---------- pergantian dengan pegas ---------- */
  const level = items.map(() => 0);
  const speed = items.map(() => 0);
  const active = () => {
    const n = Number(kit.host.dataset.active ?? 0);
    return Number.isFinite(n) ? Math.min(items.length - 1, Math.max(0, Math.round(n))) : 0;
  };
  let scroll = 0; // posisi alasan aktif terhadap tengah layar (-1 sampai 1), diisi Why.astro lewat data-p
  const show = (i: number, l: number, t: number) => {
    const it = items[i];
    level[i] = l;
    it.g.visible = l > 0.01;
    it.g.scale.setScalar(Math.max(0.001, l) * it.size * (1 - 0.05 * Math.abs(scroll)));
    it.g.rotation.y = (1 - clamp01(l)) * -1.1; // benda yang masuk berputar sebentar ke posisinya
    if (it.g.visible) it.tick?.(t);
  };
  const spring = (i: number, target: number, dt: number) => {
    // masuk: pegas sedikit memantul; keluar: cepat dan tanpa pantulan
    const k = target ? 150 : 220;
    const c = target ? 13 : 30;
    speed[i] += (k * (target - level[i]) - c * speed[i]) * dt;
    return Math.max(0, level[i] + speed[i] * dt);
  };

  return {
    object: root,
    pose({ dt, clock, spin, sway, look }) {
      const act = active();
      const step = Math.min(dt, 1 / 30);
      scroll = approach(scroll, Math.max(-1, Math.min(1, Number(kit.host.dataset.p ?? 0) || 0)), 7, step);
      items.forEach((_, i) => show(i, spring(i, i === act ? 1 : 0, step), clock));
      for (const c of chips) {
        const a = c.phase + clock * c.speed;
        c.m.position.set(
          Math.cos(a) * c.r,
          c.y + Math.sin(a * 1.7) * 0.08,
          // selalu di belakang atau di samping benda utama (tidak melintas di depannya), supaya tidak menutupi isinya
          -0.35 - Math.abs(Math.sin(a)) * 0.7 + Math.sin(c.tilt) * 0.15,
        );
        c.m.rotation.set(a, a * 0.7, 0);
      }
      return {
        // gulir memutar benda pelan-pelan sepanjang alasan melewati layar; kursor memberi sedikit paralaks
        yaw: spin - 0.34 - scroll * 0.75 + sway * 0.3 * Math.sin(clock * 0.8) + look.x * 0.5,
        pitch: 0.1 - scroll * 0.07 + sway * 0.05 * Math.sin(clock * 0.6) + look.y * 0.2,
        bob: Math.sin(clock * 1.4) * 0.03,
      };
    },
    rest() {
      const act = active();
      scroll = 0;
      items.forEach((_, i) => {
        speed[i] = 0;
        show(i, i === act ? 1 : 0, 0);
      });
      return { yaw: -0.4, pitch: 0.1, bob: 0 };
    },
  };
}
