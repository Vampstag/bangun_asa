/**
 * Logo Bangun Asa versi 3D (halaman Tentang). Bentuknya ditelusuri dari file logo resmi (tools/trace-logo.cjs), bukan
 * digambar ulang:
 *   - dua pita atap bertumpuk sungguhan: pita kiri di depan, pita kanan lewat di belakangnya, seperti lipatan di logo;
 *     warna muka dan garis lipatannya diambil langsung dari gambar logo;
 *   - "Bangun Asa" dan "KONSTRUKSI" dibuat timbul dari bentuk huruf aslinya.
 * Susunannya sama persis dengan logo resmi (simbol di kiri, tulisan di kanan) di semua ukuran layar, termasuk HP.
 * Logo tidak pernah diputar sampai terbalik: hanya berayun pelan dan
 * miring mengikuti kursor atau geseran jari.
 */
import {
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  Path,
  Shape,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  type Material,
  type Texture,
} from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import data from './logo-data.json';
import leftUrl from '../../assets/brand/logo3d-left.png?url';
import rightUrl from '../../assets/brand/logo3d-right.png?url';
import { clamp01, ease, type Kit, type Model, type Motion } from './stage';

type Pt = number[];

const VIEW = 2.7; // tinggi bidang pandang panggung (satuan dunia)
const bounds = (sets: Pt[][]) => {
  const xs = sets.flatMap((s) => s.map((p) => p[0]));
  const ys = sets.flatMap((s) => s.map((p) => p[1]));
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
};

const MARK = bounds([data.left, data.right]);
const TEXT = bounds(data.letters.map((l) => l.outer));
const LOCKUP = bounds([data.left, data.right, ...data.letters.map((l) => l.outer)]);

/** Titik gambar (y ke bawah) menjadi titik model (y ke atas) berpusat di `c`. */
const local = (pts: Pt[], c: { x: number; y: number }) => pts.map(([x, y]) => new Vector2(x - c.x, c.y - y));

export function logoModel({ keep, paint }: Kit): Model {
  const loader = new TextureLoader();
  const textures: Texture[] = [];
  let refresh = () => {};

  /** Muka pita: warna asli logo. Sebagian dipancarkan sendiri supaya merahnya tidak berubah oleh cahaya. */
  const face = (url: string, fallback: [number, number, number]) => {
    const [r, g, b] = fallback;
    const material = paint(`rgb(${r}, ${g}, ${b})`, {
      roughness: 0.42,
      metalness: 0,
      clearcoat: 0.18,
      clearcoatRoughness: 0.12,
      specularIntensity: 0.12,
    });
    material.envMapIntensity = 0.22;
    material.toneMapped = false; // tone mapping memudarkan merah yang sangat terang; muka pita harus tetap warna logo
    const texture = loader.load(url, () => {
      // koordinat tekstur = koordinat bentuk (piksel logo, berpusat di tengah simbol)
      const [bx, by, bw, bh] = data.markBox;
      texture.repeat.set(1 / bw, 1 / bh);
      texture.offset.set((MARK.x - bx) / bw, (by + bh - MARK.y) / bh);
      material.color.setScalar(0.28);
      material.map = texture;
      material.emissive.setScalar(1);
      material.emissiveMap = texture;
      material.emissiveIntensity = 0.7;
      material.needsUpdate = true;
      refresh();
    });
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    textures.push(texture);
    material.addEventListener('dispose', () => texture.dispose());
    return material;
  };

  const leftSide = paint('#b30b1f', { roughness: 0.28, metalness: 0.25 });
  const rightSide = paint('#850716', { roughness: 0.3, metalness: 0.25 });
  const white = paint('#f7f6f3', { roughness: 0.34, metalness: 0.02 });
  white.emissive.set('#f7f6f3');
  white.emissiveIntensity = 0.16;
  const whiteSide = paint('#a8a29a', { roughness: 0.36, metalness: 0.2 });

  /** Lempengan bertepi miring; ukuran luarnya tetap sama dengan garis logo asli. */
  const slab = (shape: Shape, depth: number, bevel: number, materials: Material[]) => {
    const g = new ExtrudeGeometry(shape, {
      depth: depth - bevel * 2,
      bevelThickness: bevel,
      bevelSize: bevel * 0.8,
      bevelOffset: -bevel * 0.8,
      bevelSegments: 5,
      curveSegments: 6,
    });
    g.translate(0, 0, -(depth - bevel * 2) / 2);
    return new Mesh(keep(toCreasedNormals(g, Math.PI / 6)), materials);
  };

  const all = new Group();
  const mark = new Group();
  const word = new Group();
  all.add(mark, word);

  /* ---------- simbol: dua pita ---------- */
  const ribbons = (
    [
      [data.left, face(leftUrl, data.colors.left as [number, number, number]), leftSide, 6, -1],
      [data.right, face(rightUrl, data.colors.right as [number, number, number]), rightSide, -6, 1],
    ] as const
  ).map(([pts, front, side, z, dir]) => {
    const ribbon = slab(new Shape(local(pts, MARK)), 20, 3, [front, side]);
    const g = new Group();
    g.add(ribbon);
    mark.add(g);
    return { g, z, dir };
  });

  /* ---------- tulisan: tiap huruf ---------- */
  const letters = data.letters.map((l) => {
    const outer = local(l.outer, TEXT);
    const centre = bounds([outer.map((v) => [v.x, v.y])]);
    const shift = (v: Vector2) => v.sub(new Vector2(centre.x, centre.y));
    const shape = new Shape(outer.map(shift));
    for (const hole of l.holes) shape.holes.push(new Path(local(hole, TEXT).map(shift)));
    const depth = l.small ? 8 : 20;
    const mesh = slab(shape, depth, l.small ? 0.9 : 2.2, [white, whiteSide]);
    const g = new Group();
    g.add(mesh);
    g.position.set(centre.x, centre.y, 0);
    word.add(g);
    return { g, x: centre.x, y: centre.y, small: l.small };
  });
  letters.sort((a, b) => Number(a.small) - Number(b.small) || a.x - b.x);

  // cahaya lembut yang bergeser pelan, supaya pantulan di permukaan logo ikut hidup
  const glint = new DirectionalLight(0xffffff, 0.55);
  all.add(glint, glint.target);

  /* ---------- susunan: selalu mendatar seperti logo resmi (desktop maupun HP); hanya ukurannya yang menyesuaikan ---------- */
  let shownAspect = 0;
  const arrange = (aspect: number) => {
    if (Math.abs(aspect - shownAspect) < 0.01) return;
    shownAspect = aspect;
    mark.position.set(MARK.x - LOCKUP.x, LOCKUP.y - MARK.y, 0);
    word.position.set(TEXT.x - LOCKUP.x, LOCKUP.y - TEXT.y, 0);
    mark.scale.setScalar(1);
    // layar sempit: lebar logo hampir memenuhi kanvas (sisakan ruang untuk miring), layar lebar tetap 78%
    const fill = aspect < 2.2 ? 0.92 : 0.78;
    const unit = Math.min((VIEW * aspect * fill) / LOCKUP.w, (VIEW * 0.66) / LOCKUP.h);
    all.scale.setScalar(unit);
  };

  const place = (since: number) => {
    // simbol "dibangun": kedua pita naik dari bawah dan bertemu di puncak
    ribbons.forEach(({ g, z, dir }, i) => {
      const p = ease(clamp01((since - 0.15 - i * 0.22) / 1.15));
      g.position.set(dir * 150 * (1 - p), -120 * (1 - p), z);
      g.rotation.z = -dir * 0.22 * (1 - p);
      g.visible = since > 0.15 + i * 0.22;
    });
    // huruf menyusul satu per satu
    letters.forEach(({ g, x, y }, i) => {
      const p = ease(clamp01((since - 0.9 - i * 0.045) / 0.65));
      g.position.set(x, y - 34 * (1 - p), -70 * (1 - p));
      g.scale.set(1, 1, Math.max(0.05, p));
      g.visible = p > 0.001;
    });
  };
  place(10);

  // gambar tekstur datang belakangan: pose diam digambar ulang lewat perubahan ukuran semu
  let redraw: (() => void) | null = null;
  refresh = () => redraw?.();

  return {
    object: all,
    pose({ clock, since, sway, look, aspect }: Motion) {
      arrange(aspect);
      place(since);
      glint.position.set(Math.sin(clock * 0.5) * 900, 420, 700);
      return {
        yaw: -0.08 + sway * 0.3 * Math.sin(clock * 0.42) + look.x * 0.46,
        pitch: 0.03 + sway * 0.05 * Math.sin(clock * 0.6) + look.y * 0.2,
        bob: Math.sin(clock * 0.9) * 0.025,
      };
    },
    rest(aspect: number) {
      arrange(aspect);
      place(10);
      glint.position.set(-400, 420, 700);
      return { yaw: -0.24, pitch: 0.06, bob: 0 };
    },
    onAsset(draw: () => void) {
      redraw = draw;
    },
  };
}
