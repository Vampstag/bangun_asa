#!/usr/bin/env node
/**
 * Sinkron ulasan Google Maps ke situs (slider "Kata mereka" di beranda).
 *
 * Sumber yang dipakai (pilih satu, tanpa akun Google Cloud):
 *   1. Featurable (disarankan, gratis): akun Featurable gratis menyambung ke profil Google Bisnis dan menyediakan alamat JSON publik
 *      (https://api.featurable.com/v1/widgets/<ID widget>). Isi ID widget di admin (Kontak dan sosial, "Ulasan Google") atau di env
 *      FEATURABLE_WIDGET_ID. Featurable memperbarui ulasan dari Google tiap 24 sampai 48 jam dan mengurus kepatuhan ke Google.
 *   2. Google Places API langsung (opsional, butuh akun Google Cloud dengan penagihan): env GOOGLE_MAPS_API_KEY dan
 *      GOOGLE_PLACE_ID (atau "google_place_id" di settings.json). Hanya 5 ulasan.
 * Kedua sumber hanya memberi nama, foto profil, isi, bintang, dan tanggal. Foto yang diunggah pengulas pada ulasannya tidak tersedia
 * lewat jalur resmi mana pun.
 *
 * Skrip menulis:
 *   - src/data/content/google-reviews.json   peringkat, jumlah, tautan, dan daftar ulasan
 *   - src/assets/google/<id>.webp            foto profil pengulas (disalin ke repo, jadi pengunjung tidak menghubungi Google)
 * Situs membaca keduanya saat build. Bila tidak ada ulasan, situs memakai testimoni manual (menu Testimoni di admin).
 * Dijalankan terjadwal oleh .github/workflows/sync-google-reviews.yml, atau manual: npm run sync:reviews
 *
 * Hanya menulis bila isinya BERUBAH, jadi tanpa ulasan baru tidak ada commit dan tidak ada deploy. Bila sumber gagal atau belum
 * diatur, skrip berhenti TANPA mengubah data yang sudah ada.
 *
 * Env:  FEATURABLE_WIDGET_ID · GOOGLE_MAPS_API_KEY · GOOGLE_PLACE_ID
 *       GOOGLE_MIN_RATING=4 (ulasan di bawah bintang ini tidak ditampilkan; 1 = tampilkan semua)
 *       GOOGLE_REVIEWS_MAX=8 · GOOGLE_REVIEWS_OUT_JSON / GOOGLE_REVIEWS_OUT_DIR (tujuan keluaran, untuk uji)
 * Opsi: --find (jalur Google Places: cari ID tempat berdasarkan nama dan titik peta) · --dry (tampilkan saja) · --force (tulis walau sama)
 *       --from-file=balasan.json (uji tanpa internet: pakai balasan sumber yang disimpan di berkas; bentuk Featurable atau Google)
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
const WIDGET = (process.env.FEATURABLE_WIDGET_ID || settings.featurable_widget_id || '').trim();
const PLACE_ID = (process.env.GOOGLE_PLACE_ID || settings.google_place_id || '').trim();

const stop = (msg, code = 1) => {
  console.error(`sync-google-reviews: ${msg}`);
  process.exit(code);
};

const hash = (s) => crypto.createHash('sha1').update(String(s)).digest('hex').slice(0, 12);

/** Perkiraan bahasa teks (id atau en) untuk atribut lang; ulasan Bangun Asa hampir semuanya berbahasa Indonesia. */
function guessLang(text) {
  const t = ` ${text.toLowerCase()} `;
  const count = (words) => words.filter((w) => t.includes(` ${w} `)).length;
  const id = count([
    'yang',
    'dan',
    'untuk',
    'sangat',
    'bagus',
    'tidak',
    'dengan',
    'saya',
    'kami',
    'pengerjaan',
    'rumah',
    'hasilnya',
  ]);
  const en = count(['the', 'and', 'was', 'very', 'great', 'good', 'with', 'our', 'they', 'house', 'work']);
  return en > id ? 'en' : 'id';
}

/* ---------- sumber 1: Featurable ---------- */
async function fromFeaturable(id) {
  const res = await fetch(`https://api.featurable.com/v1/widgets/${encodeURIComponent(id)}`, { redirect: 'follow' });
  if (!res.ok) stop(`Featurable menjawab ${res.status}. Periksa ID widget.`);
  return normalizeFeaturable(await res.json());
}

function normalizeFeaturable(j) {
  if (j.success === false) stop('Featurable: widget tidak ditemukan atau belum dipublikasikan.');
  const hidden = new Set((j.hiddenReviews || []).map((x) => (typeof x === 'object' ? x.reviewId : x)));
  const pinned = new Set((j.pinnedReviews || []).map((x) => (typeof x === 'object' ? x.reviewId : x)));
  return {
    name: 'Bangun Asa Konstruksi',
    rating: j.averageRating ?? null,
    count: j.totalReviewCount ?? null,
    url: j.profileUrl || '',
    reviews: (j.reviews || [])
      .filter((r) => !hidden.has(r.reviewId))
      .map((r) => {
        const text = (r.comment || '').trim();
        return {
          key: hash(r.reviewId),
          author: r.reviewer?.isAnonymous ? '' : (r.reviewer?.displayName || '').trim(),
          authorUrl: '',
          photoUri: r.reviewer?.profilePhotoUrl || '',
          rating: Number(r.starRating) || 0,
          text,
          lang: guessLang(text),
          time: r.createTime || r.updateTime || '',
          pinned: pinned.has(r.reviewId),
        };
      }),
  };
}

/* ---------- sumber 2: Google Places API (New) ---------- */
async function googleApi(url, init = {}) {
  const res = await fetch(url, { ...init, headers: { 'X-Goog-Api-Key': KEY, ...(init.headers || {}) } });
  const body = await res.text();
  if (!res.ok) stop(`Google menjawab ${res.status}: ${body.slice(0, 300)}`);
  return JSON.parse(body);
}

async function find() {
  if (!KEY) stop('GOOGLE_MAPS_API_KEY belum diatur.');
  const [lat, lng] = String(settings.map_coords || '-6.8835457,112.0428209')
    .split(',')
    .map(Number);
  const res = await googleApi('https://places.googleapis.com/v1/places:searchText', {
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
  if (!res.places?.length) console.log('Tidak ada hasil.');
}

function normalizePlaces(place) {
  return {
    name: place.displayName?.text || 'Bangun Asa Konstruksi',
    rating: place.rating ?? null,
    count: place.userRatingCount ?? null,
    url: place.googleMapsUri || '',
    reviews: (place.reviews || []).map((r) => {
      const text = (r.originalText?.text || r.text?.text || '').trim();
      return {
        key: hash(r.name || `${r.authorAttribution?.displayName}|${r.publishTime}`),
        author: (r.authorAttribution?.displayName || '').trim(),
        authorUrl: r.authorAttribution?.uri || '',
        photoUri: r.authorAttribution?.photoUri || '',
        rating: Number(r.rating) || 0,
        text,
        lang: r.originalText?.languageCode || r.text?.languageCode || guessLang(text),
        time: r.publishTime || '',
        pinned: false,
      };
    }),
  };
}

async function fromPlaces() {
  const place = await googleApi(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(PLACE_ID)}?languageCode=id`,
    {
      headers: { 'X-Goog-FieldMask': 'displayName,rating,userRatingCount,googleMapsUri,reviews' },
    },
  );
  return normalizePlaces(place);
}

/* ---------- foto profil ---------- */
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
  let src;
  if (FROM_FILE) {
    const raw = JSON.parse(fs.readFileSync(FROM_FILE, 'utf8'));
    src = raw.reviews?.[0]?.reviewer ? normalizeFeaturable(raw) : normalizePlaces(raw);
  } else if (WIDGET) src = await fromFeaturable(WIDGET);
  else if (KEY && PLACE_ID) src = await fromPlaces();
  else
    stop(
      'Sumber ulasan belum diatur: isi "ID widget Featurable" di admin (Kontak dan sosial, Ulasan Google). Sinkronisasi dilewati.',
      0,
    );

  const reviews = [];
  for (const r of src.reviews) {
    if (r.rating < MIN || !r.text) continue;
    reviews.push({
      id: r.key,
      author: r.author || 'Pengguna Google',
      authorUrl: r.authorUrl,
      photo: await loadPhoto(r.photoUri, r.key),
      rating: r.rating,
      text: r.text,
      lang: r.lang,
      time: r.time,
      pinned: r.pinned,
    });
  }
  // yang disematkan di Featurable dulu, lalu yang terbaru
  reviews.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.time.localeCompare(a.time));

  const next = {
    updated: '',
    place: src.name,
    rating: src.rating,
    count: src.count,
    url: src.url,
    reviews: reviews
      .slice(0, MAX)
      .map((r) => ({
        id: r.id,
        author: r.author,
        authorUrl: r.authorUrl,
        photo: r.photo,
        rating: r.rating,
        text: r.text,
        lang: r.lang,
        time: r.time,
      })),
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
