#!/usr/bin/env node
/**
 * Sinkron ulasan Google Maps ke situs (slider "Kata mereka" di beranda).
 *
 * Sumbernya API resmi Google: Places API (New), "Place Details". API itu mengembalikan peringkat rata-rata, jumlah ulasan,
 * dan sampai 5 ulasan (nama, foto profil, isi, bintang, tanggal). Foto yang diunggah pengulas pada ulasannya TIDAK tersedia lewat
 * API resmi; yang ada hanya foto profil pengulas.
 *
 * Skrip menulis:
 *   - src/data/content/google-reviews.json   peringkat, jumlah, tautan, dan daftar ulasan
 *   - src/assets/google/<id>.webp            foto profil pengulas (disalin ke repo, jadi pengunjung tidak menghubungi Google)
 * Situs membaca keduanya saat build. Bila tidak ada ulasan, situs memakai testimoni manual (menu Testimoni di admin).
 * Dijalankan terjadwal oleh .github/workflows/sync-google-reviews.yml, atau manual: npm run sync:reviews
 *
 * Hanya menulis bila isinya BERUBAH, jadi tanpa ulasan baru tidak ada commit dan tidak ada deploy. Bila API gagal atau kunci belum
 * diatur, skrip berhenti TANPA mengubah data yang sudah ada.
 *
 * Env:  GOOGLE_MAPS_API_KEY (wajib; kunci Google Cloud dengan Places API (New) aktif)
 *       GOOGLE_PLACE_ID (opsional; bawaannya "google_place_id" di src/data/content/settings.json, bisa diisi lewat admin)
 *       GOOGLE_MIN_RATING=4 (ulasan di bawah bintang ini tidak ditampilkan; 1 = tampilkan semua)
 *       GOOGLE_REVIEWS_MAX=8 · GOOGLE_REVIEWS_OUT_JSON / GOOGLE_REVIEWS_OUT_DIR (tujuan keluaran, untuk uji)
 * Opsi: --find (cari ID tempat berdasarkan nama dan titik peta, lalu tampilkan) · --dry (tampilkan saja) · --force (tulis walau sama)
 *       --from-file=balasan.json (uji tanpa internet: pakai balasan API yang disimpan di berkas)
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const OUT_JSON = process.env.GOOGLE_REVIEWS_OUT_JSON || path.join(ROOT, 'src/data/content/google-reviews.json');
const OUT_DIR = process.env.GOOGLE_REVIEWS_OUT_DIR || path.join(ROOT, 'src/assets/google');
const FROM_FILE = (process.argv.find((a) => a.startsWith('--from-file=')) || '').slice('--from-file='.length);
const DRY = process.argv.includes('--dry');
const FORCE = process.argv.includes('--force');
const FIND = process.argv.includes('--find');
const MIN = Number(process.env.GOOGLE_MIN_RATING || 4);
const MAX = Number(process.env.GOOGLE_REVIEWS_MAX || 8);
const KEY = process.env.GOOGLE_MAPS_API_KEY || '';

const settings = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/content/settings.json'), 'utf8'));
const PLACE_ID = (process.env.GOOGLE_PLACE_ID || settings.google_place_id || '').trim();

const stop = (msg, code = 1) => {
  console.error(`sync-google-reviews: ${msg}`);
  process.exit(code);
};

async function api(url, init = {}) {
  const res = await fetch(url, { ...init, headers: { 'X-Goog-Api-Key': KEY, ...(init.headers || {}) } });
  const body = await res.text();
  if (!res.ok) stop(`Google menjawab ${res.status}: ${body.slice(0, 300)}`);
  return JSON.parse(body);
}

/** Bantuan awal: cari tempat berdasarkan nama dan titik peta supaya ID-nya bisa disalin ke admin. */
async function find() {
  if (!KEY) stop('GOOGLE_MAPS_API_KEY belum diatur.');
  const [lat, lng] = String(settings.map_coords || '-6.8835457,112.0428209')
    .split(',')
    .map(Number);
  const res = await api('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount',
    },
    body: JSON.stringify({
      textQuery: 'Bangun Asa Konstruksi',
      languageCode: 'id',
      locationBias: { circle: { center: { latitude: lat, longitude: lng }, radius: 5000 } },
    }),
  });
  for (const p of res.places || []) {
    console.log(
      `${p.id}  ${p.displayName?.text}  |  ${p.formattedAddress}  |  ${p.rating ?? '-'} (${p.userRatingCount ?? 0})`,
    );
  }
  if (!res.places?.length)
    console.log(
      'Tidak ada hasil. Cari manual: https://developers.google.com/maps/documentation/places/web-service/place-id',
    );
}

const id = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);

async function loadPhoto(uri, file) {
  if (!uri) return '';
  const target = path.join(OUT_DIR, `${file}.webp`);
  if (fs.existsSync(target)) return `/src/assets/google/${file}.webp`;
  try {
    // ukuran dipaksa 192 px; tautan foto profil Google berakhiran "=s<ukuran>-..."
    const url = uri.replace(/=s\d+(-[a-z0-9-]+)?$/i, '=s192-c');
    const res = await fetch(url);
    if (!res.ok) return '';
    const sharp = require('sharp');
    const buf = await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(192, 192, { fit: 'cover' })
      .webp({ quality: 80 })
      .toBuffer();
    if (!DRY) {
      fs.mkdirSync(OUT_DIR, { recursive: true });
      fs.writeFileSync(target, buf);
    }
    return `/src/assets/google/${file}.webp`;
  } catch {
    return ''; // tanpa foto: situs memakai avatar inisial
  }
}

async function main() {
  if (FIND) return find();
  let place;
  if (FROM_FILE) place = JSON.parse(fs.readFileSync(FROM_FILE, 'utf8'));
  else {
    if (!KEY) stop('GOOGLE_MAPS_API_KEY belum diatur; sinkronisasi dilewati (situs tetap memakai data yang ada).', 0);
    if (!PLACE_ID)
      stop(
        'ID tempat belum diisi. Isi "ID tempat Google" di admin (Kontak dan sosial), atau jalankan: node tools/sync-google-reviews.cjs --find',
        0,
      );
    place = await api(`https://places.googleapis.com/v1/places/${encodeURIComponent(PLACE_ID)}?languageCode=id`, {
      headers: { 'X-Goog-FieldMask': 'displayName,rating,userRatingCount,googleMapsUri,reviews' },
    });
  }

  const reviews = [];
  for (const r of place.reviews || []) {
    const rating = Number(r.rating) || 0;
    const text = (r.originalText?.text || r.text?.text || '').trim();
    if (rating < MIN || !text) continue;
    const key = id(r.name || `${r.authorAttribution?.displayName}|${r.publishTime}`);
    reviews.push({
      id: key,
      author: (r.authorAttribution?.displayName || 'Pengguna Google').trim(),
      authorUrl: r.authorAttribution?.uri || '',
      photo: await loadPhoto(r.authorAttribution?.photoUri, key),
      rating,
      text,
      lang: r.originalText?.languageCode || r.text?.languageCode || 'id',
      time: r.publishTime || '',
    });
  }
  reviews.sort((a, b) => b.time.localeCompare(a.time));

  const next = {
    updated: '',
    place: place.displayName?.text || 'Bangun Asa Konstruksi',
    rating: place.rating ?? null,
    count: place.userRatingCount ?? null,
    url: place.googleMapsUri || '',
    reviews: reviews.slice(0, MAX),
  };

  let prev = null;
  try {
    prev = JSON.parse(fs.readFileSync(OUT_JSON, 'utf8'));
  } catch {
    /* belum ada */
  }
  const same = prev && JSON.stringify({ ...prev, updated: '' }) === JSON.stringify(next);
  if (same && !FORCE) {
    console.log('Tidak ada perubahan ulasan.');
    return;
  }
  next.updated = new Date().toISOString().slice(0, 10);
  console.log(`${next.reviews.length} ulasan (peringkat ${next.rating ?? '-'} dari ${next.count ?? 0}).`);
  if (DRY) return console.log(JSON.stringify(next, null, 2));
  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(next, null, 2) + '\n');

  // foto profil yang tidak dipakai lagi dibuang
  if (fs.existsSync(OUT_DIR)) {
    const keep = new Set(next.reviews.map((r) => r.photo.split('/').pop()).filter(Boolean));
    for (const f of fs.readdirSync(OUT_DIR))
      if (f.endsWith('.webp') && !keep.has(f)) fs.unlinkSync(path.join(OUT_DIR, f));
  }
}

main().catch((e) => stop(e.message));
