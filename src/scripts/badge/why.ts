/**
 * Enam ikon 3D untuk "Mengapa memilih Bangun Asa" (satu panggung, satu konteks WebGL, enam benda yang bergantian):
 *   0 transparan      dokumen dengan kaca pembesar yang bergerak menyusuri baris
 *   1 anggaran        panel dengan tiga penggeser yang bergeser sendiri
 *   2 kualitas        medali dengan centang dan pita
 *   3 tim             tiga helm proyek (putih, oranye, merah)
 *   4 jangkauan       penanda lokasi dengan lingkaran yang merambat
 *   5 dipercaya       rumah dengan hati yang berdenyut di atasnya
 * Benda yang aktif dibaca dari data-active pada elemen panggung (diatur Why.astro); yang lain mengecil dan hilang.
 * Gerak putar dan miring mengikuti kursor ditangani stage.ts seperti ikon lain.
 */
import {
  CircleGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { approach, type Kit, type Model } from './stage';

interface Item {
  g: Group;
  /** ukuran dasar supaya keenam benda tampak sebanding */
  size: number;
  tick?: (t: number) => void;
}

export function whyModel(kit: Kit): Model {
  const { keep, paint, own } = kit;
  const red = paint('#e50f26', { roughness: 0.34 });
  const redDark = paint('#a80a1b', { roughness: 0.3, metalness: 0.2 });
  const trim = paint('#ff8d95', { roughness: 0.26, metalness: 0.35 });
  const ink = paint('#2a2624', { roughness: 0.42 });
  const slot = paint('#4a4542', { roughness: 0.5 });
  const paper = paint('#f7f6f3', { roughness: 0.5, clearcoat: 0.3 });
  paper.emissive.set('#f7f6f3');
  paper.emissiveIntensity = 0.1;
  const grey = paint('#d6d0c6', { roughness: 0.55 });
  const orange = paint('#ff9a1f', { roughness: 0.38 });
  const glass = own(
    new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, side: DoubleSide, depthWrite: false }),
  );

  const box = (w: number, h: number, d: number, m: Material, r = 0.035) =>
    new Mesh(keep(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2))), m);
  const place = <T extends Mesh | Group>(o: T, x: number, y: number, z = 0) => {
    o.position.set(x, y, z);
    return o;
  };

  /* ---------- 0. transparan: dokumen + kaca pembesar ---------- */
  const transparency = (): Item => {
    const g = new Group();
    g.add(box(1.3, 1.7, 0.09, paper, 0.06));
    g.add(place(box(0.55, 0.13, 0.03, red, 0.02), -0.3, 0.62, 0.06));
    for (let i = 0; i < 5; i++)
      g.add(place(box(0.95 - (i % 2) * 0.28, 0.07, 0.03, grey, 0.02), -0.12 - (i % 2) * 0.14, 0.34 - i * 0.24, 0.06));
    const lens = new Group();
    lens.add(new Mesh(keep(new TorusGeometry(0.34, 0.07, 18, 48)), red));
    lens.add(new Mesh(keep(new CircleGeometry(0.34, 40)), glass));
    const handle = new Mesh(keep(new CylinderGeometry(0.065, 0.065, 0.6, 16)), ink);
    handle.rotation.z = Math.PI / 4;
    handle.position.set(0.4, -0.4, 0);
    lens.add(handle);
    lens.position.set(0.3, -0.2, 0.3);
    g.add(lens);
    return {
      g,
      size: 0.95,
      tick(t) {
        lens.position.x = 0.12 + 0.26 * Math.sin(t * 0.8);
        lens.position.y = 0.12 - 0.36 * (0.5 + 0.5 * Math.sin(t * 0.55));
        lens.rotation.z = 0.12 * Math.sin(t * 0.8);
      },
    };
  };

  /* ---------- 1. anggaran: tiga penggeser ---------- */
  const budget = (): Item => {
    const g = new Group();
    g.add(box(1.75, 1.3, 0.14, ink, 0.07));
    const knobs: { knob: Mesh; fill: Mesh; speed: number; phase: number }[] = [];
    [0.38, 0, -0.38].forEach((y, i) => {
      g.add(place(box(1.4, 0.07, 0.03, slot, 0.02), 0, y, 0.08));
      const fill = place(box(1, 0.07, 0.035, red, 0.02), 0, y, 0.09);
      const knob = new Mesh(keep(new CylinderGeometry(0.13, 0.13, 0.1, 28)), paper);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(0, y, 0.13);
      const dot = new Mesh(keep(new CylinderGeometry(0.05, 0.05, 0.02, 16)), red);
      dot.position.y = 0.055;
      knob.add(dot);
      g.add(fill, knob);
      knobs.push({ knob, fill, speed: 0.7 + i * 0.25, phase: i * 2.1 });
    });
    return {
      g,
      size: 0.95,
      tick(t) {
        for (const k of knobs) {
          const x = 0.58 * Math.sin(t * k.speed + k.phase);
          k.knob.position.x = x;
          k.fill.scale.x = Math.max(0.01, x + 0.7);
          k.fill.position.x = (-0.7 + x) / 2;
        }
      },
    };
  };

  /* ---------- 2. kualitas: medali dengan centang ---------- */
  const quality = (): Item => {
    const g = new Group();
    const ribbon = (dir: number) => {
      const r = box(0.3, 0.8, 0.05, redDark, 0.02);
      r.position.set(dir * 0.22, -0.72, -0.06);
      r.rotation.z = dir * 0.28;
      return r;
    };
    g.add(ribbon(1), ribbon(-1));
    const disc = new Mesh(keep(new CylinderGeometry(0.68, 0.68, 0.16, 56)), red);
    disc.rotation.x = Math.PI / 2;
    g.add(disc);
    const ring = new Mesh(keep(new TorusGeometry(0.54, 0.035, 14, 64)), trim);
    ring.position.z = 0.09;
    g.add(ring);
    const path = new CatmullRomCurve3(
      [new Vector3(-0.27, 0.0, 0), new Vector3(-0.08, -0.2, 0), new Vector3(0.3, 0.24, 0)],
      false,
      'catmullrom',
      0.2,
    );
    const tick = new Mesh(keep(new TubeGeometry(path, 40, 0.07, 12, false)), paper);
    tick.position.z = 0.15;
    tick.scale.z = 0.6;
    g.add(tick);
    g.position.y = 0.1;
    return { g, size: 0.95, tick: (t) => (ring.rotation.z = t * 0.35) };
  };

  /* ---------- 3. tim: tiga helm proyek ---------- */
  const team = (): Item => {
    const g = new Group();
    const hat = (mat: Material) => {
      const h = new Group();
      const dome = new Mesh(keep(new SphereGeometry(0.44, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2)), mat);
      dome.scale.y = 1.12;
      h.add(dome);
      // tepi helm melingkar, dan jambul tipis yang mengikuti lengkung kubah dari depan ke belakang
      h.add(new Mesh(keep(new CylinderGeometry(0.5, 0.5, 0.05, 44)), mat));
      const crest = new Mesh(keep(new TorusGeometry(0.455, 0.04, 10, 40, Math.PI)), mat);
      crest.rotation.y = Math.PI / 2;
      crest.scale.y = 1.12;
      h.add(crest);
      // pelindung depan: hanya sebagian lingkaran di sisi depan
      const visor = new Mesh(keep(new CylinderGeometry(0.64, 0.64, 0.05, 28, 1, false, -0.85, 1.7)), mat);
      visor.position.y = -0.005;
      h.add(visor);
      return h;
    };
    const hats = [
      { h: hat(paper), x: -0.56, y: -0.32 },
      { h: hat(orange), x: 0.56, y: -0.32 },
      { h: hat(red), x: 0, y: 0.38 },
    ];
    hats.forEach((k) => {
      k.h.position.set(k.x, k.y, 0);
      k.h.scale.setScalar(0.9);
      g.add(k.h);
    });
    return {
      g,
      size: 0.95,
      tick(t) {
        hats.forEach((k, i) => {
          k.h.position.y = k.y + Math.sin(t * 1.3 + i * 2.1) * 0.05;
          k.h.rotation.y = Math.sin(t * 0.7 + i) * 0.25;
        });
      },
    };
  };

  /* ---------- 4. jangkauan: penanda lokasi ---------- */
  const reach = (): Item => {
    const g = new Group();
    const pin = new Group();
    const head = new Mesh(keep(new SphereGeometry(0.42, 40, 24)), red);
    head.position.y = 0.32;
    const tip = new Mesh(keep(new ConeGeometry(0.4, 0.82, 40)), red);
    tip.rotation.x = Math.PI;
    tip.position.y = -0.1;
    const eye = new Mesh(keep(new SphereGeometry(0.16, 24, 16)), paper);
    eye.position.set(0, 0.32, 0.3);
    eye.scale.z = 0.5;
    pin.add(head, tip, eye);
    pin.position.y = 0.25;
    const base = new Mesh(keep(new CylinderGeometry(0.85, 0.85, 0.06, 56)), ink);
    base.position.y = -0.55;
    g.add(base, pin);
    const rings = [0, 1].map(() => {
      const m = own(new MeshBasicMaterial({ color: '#e50f26', transparent: true, depthWrite: false }));
      const r = new Mesh(keep(new TorusGeometry(0.5, 0.018, 8, 64)), m);
      r.rotation.x = Math.PI / 2;
      r.position.y = -0.5;
      g.add(r);
      return { r, m };
    });
    return {
      g,
      size: 0.95,
      tick(t) {
        pin.position.y = 0.25 + Math.abs(Math.sin(t * 1.6)) * 0.08;
        rings.forEach((k, i) => {
          const p = (t * 0.45 + i * 0.5) % 1;
          k.r.scale.setScalar(0.5 + p * 1.1);
          k.m.opacity = 0.7 * (1 - p);
        });
      },
    };
  };

  /* ---------- 5. dipercaya: rumah dengan hati ---------- */
  const trust = (): Item => {
    const g = new Group();
    g.add(box(1.15, 0.78, 0.92, paper, 0.04));
    const roofShape = new Shape();
    roofShape.moveTo(-0.76, 0);
    roofShape.lineTo(0.76, 0);
    roofShape.lineTo(0, 0.52);
    roofShape.closePath();
    const roof = new Mesh(keep(new ExtrudeGeometry(roofShape, { depth: 1.05, bevelEnabled: false })), red);
    roof.position.set(0, 0.39, -0.525);
    g.add(roof);
    g.add(place(box(0.24, 0.42, 0.03, ink, 0.01), 0.0, -0.17, 0.47));
    g.add(place(box(0.24, 0.24, 0.03, paper, 0.01), 0.36, 0.0, 0.47));
    g.add(place(box(0.24, 0.24, 0.03, paper, 0.01), -0.36, 0.0, 0.47));
    g.add(place(box(0.15, 0.34, 0.15, redDark, 0.02), -0.4, 0.78, -0.2));
    const heartShape = new Shape();
    heartShape.moveTo(0, -0.5);
    heartShape.bezierCurveTo(-0.9, 0.1, -0.5, 0.8, 0, 0.35);
    heartShape.bezierCurveTo(0.5, 0.8, 0.9, 0.1, 0, -0.5);
    const heart = new Mesh(
      keep(
        new ExtrudeGeometry(heartShape, {
          depth: 0.16,
          bevelEnabled: true,
          bevelThickness: 0.06,
          bevelSize: 0.05,
          bevelSegments: 4,
        }),
      ),
      red,
    );
    heart.scale.setScalar(0.3);
    heart.position.set(0, 1.12, -0.04);
    g.add(heart);
    g.position.y = -0.4;
    return {
      g,
      size: 0.95,
      tick(t) {
        heart.scale.setScalar(0.3 * (1 + 0.1 * Math.max(0, Math.sin(t * 3.2))));
        heart.position.y = 1.12 + Math.sin(t * 1.4) * 0.05;
      },
    };
  };

  const items = [transparency(), budget(), quality(), team(), reach(), trust()];
  const root = new Group();
  for (const it of items) {
    it.g.scale.setScalar(0.001);
    it.g.visible = false;
    root.add(it.g);
  }
  const level = items.map(() => 0);

  const active = () => {
    const n = Number(kit.host.dataset.active ?? 0);
    return Number.isFinite(n) ? Math.min(items.length - 1, Math.max(0, Math.round(n))) : 0;
  };
  const show = (i: number, l: number, t: number) => {
    const it = items[i];
    level[i] = l;
    it.g.visible = l > 0.01;
    it.g.scale.setScalar(Math.max(0.001, l) * it.size);
    // benda yang masuk berputar sebentar ke posisinya
    it.g.rotation.y = (1 - l) * -1.1;
    if (it.g.visible) it.tick?.(t);
  };

  return {
    object: root,
    pose({ dt, clock, spin, sway, look }) {
      const act = active();
      items.forEach((_, i) => show(i, approach(level[i], i === act ? 1 : 0, i === act ? 7 : 12, dt), clock));
      return {
        yaw: spin - 0.34 + sway * 0.34 * Math.sin(clock * 0.8) + look.x * 0.5,
        pitch: 0.1 + sway * 0.05 * Math.sin(clock * 0.6) + look.y * 0.2,
        bob: Math.sin(clock * 1.4) * 0.03,
      };
    },
    rest() {
      const act = active();
      items.forEach((_, i) => show(i, i === act ? 1 : 0, 0));
      return { yaw: -0.4, pitch: 0.1, bob: 0 };
    },
  };
}
