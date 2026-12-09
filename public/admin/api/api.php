<?php
/**
 * API admin Bangun Asa. Satu pintu: api.php?r=NAMA
 *
 *   GET  me · file · history · media · media-list · stats · activity · status
 *   POST login · logout · password · draft · discard · publish · restore · upload
 *
 * Semua POST (kecuali login) wajib membawa header X-CSRF dari "me". Panduan: docs/teknis/PANDUAN-ADMIN-DEPLOY.md
 * Dua peran: owner (semua) dan klien (tanpa isi di owner-only.json: teks halaman, pelacakan; tanpa riwayat dan pulihkan).
 */
require __DIR__ . '/lib/core.php';
require __DIR__ . '/lib/storage.php';
require __DIR__ . '/lib/stats.php';

ba_session();
$route = (string)($_GET['r'] ?? '');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// satu asal saja: permintaan dari situs lain ditolak
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && $method === 'POST') {
    $host = parse_url($origin, PHP_URL_HOST);
    $port = parse_url($origin, PHP_URL_PORT);
    $want = (string)($_SERVER['HTTP_HOST'] ?? '');
    if (($port ? $host . ':' . $port : $host) !== $want) {
        ba_fail('Permintaan ditolak.', 403);
    }
}

/* ---------- pembantu ---------- */

function ba_file_name(): string
{
    $name = (string)($_GET['name'] ?? (ba_body()['name'] ?? ''));
    if (!isset(BaStore::FILES[$name])) {
        ba_fail('Berkas tidak dikenal.', 404);
    }
    if (ba_owner_file($name) && !ba_is_owner(ba_require_user())) {
        ba_fail('Bagian ini hanya untuk pengelola situs.', 403);
    }
    return $name;
}

/**
 * Akun klien tidak boleh mengubah teks di daftar owner-only.json (privasi, SEO, identitas, dst.).
 * Dibandingkan dengan isi yang sedang terbit; selisih sekecil apa pun ditolak. Menu admin sudah menyembunyikannya,
 * ini pagar bila permintaan dibuat sendiri.
 */
function ba_guard_copy(array $user, string $name, $next, ?string $currentJson): void
{
    if ($name !== 'copy.json' || ba_is_owner($user)) {
        return;
    }
    $cur = $currentJson === null ? [] : json_decode($currentJson, true);
    foreach (['id', 'en'] as $lang) {
        $a = is_array($cur[$lang] ?? null) ? $cur[$lang] : [];
        $b = is_array($next[$lang] ?? null) ? $next[$lang] : [];
        foreach (array_unique(array_merge(array_keys($a), array_keys($b))) as $k) {
            if (ba_owner_key((string)$k) && json_encode($a[$k] ?? null) !== json_encode($b[$k] ?? null)) {
                ba_fail('Perubahan pada "' . $k . '" hanya boleh dilakukan pengelola situs.', 403);
            }
        }
    }
}

/** Rapikan hasil json_encode: indentasi 2 spasi seperti berkas lain di repo, diakhiri baris baru. */
function ba_pretty($value): string
{
    $json = json_encode($value, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION);
    $json = preg_replace_callback('/^( +)/m', function ($m) {
        return str_repeat(' ', (int)(strlen($m[1]) / 2));
    }, (string)$json);
    return $json . "\n";
}

/** Pemeriksaan bentuk isi sebelum disimpan. Build tetap pemeriksa terakhir, tapi kesalahan jelas lebih baik ditolak di sini. */
function ba_validate(string $name, $data): ?string
{
    if (!is_array($data)) {
        return 'Isi berkas tidak valid.';
    }
    if ($name === 'copy.json') {
        foreach (['id', 'en'] as $lang) {
            if (!isset($data[$lang]) || !is_array($data[$lang])) {
                return 'Bagian bahasa "' . $lang . '" hilang.';
            }
            foreach ($data[$lang] as $k => $v) {
                if (!preg_match('/^[A-Za-z0-9_.]{1,120}$/', (string)$k)) {
                    return 'Nama bagian teks tidak valid: ' . $k;
                }
                if (!is_string($v) && !is_array($v)) {
                    return 'Nilai teks tidak valid pada ' . $k;
                }
                if (strlen(json_encode($v, JSON_UNESCAPED_UNICODE)) > 20000) {
                    return 'Teks terlalu panjang pada ' . $k;
                }
            }
        }
    } elseif ($name === 'settings.json') {
        $phones = $data['phones'] ?? null;
        if (!is_array($phones) || count($phones) < 1) {
            return 'Minimal satu nomor customer service.';
        }
        $coords = trim((string)($data['map_coords'] ?? ''));
        if ($coords !== '' && !preg_match('/^-?\d{1,3}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?$/', $coords)) {
            return 'Titik peta harus berupa dua angka dipisah koma, contoh -6.8835457,112.0428209.';
        }
        $mapUrl = trim((string)($data['map_url'] ?? ''));
        if ($mapUrl !== '' && strpos($mapUrl, 'https://') !== 0) {
            return 'Tautan peta harus diawali https://';
        }
        $active = 0;
        foreach ($phones as $p) {
            if (!is_array($p) || !preg_match('/^[0-9+() -]{8,22}$/', (string)($p['display'] ?? ''))) {
                return 'Nomor telepon tidak valid. Tulis angkanya saja, contoh 0851 3851 6234.';
            }
            if (!empty($p['active'])) {
                $active++;
            }
        }
        if ($active < 1) {
            return 'Minimal satu nomor harus aktif menerima chat.';
        }
    } elseif ($name === 'projects.json' || $name === 'testimonials.json') {
        if (!isset($data['items']) || !is_array($data['items'])) {
            return 'Daftar tidak valid.';
        }
    } elseif ($name === 'tracking.json') {
        if (!preg_match('/^(G-[A-Z0-9]{6,14})?$/', (string)($data['ga4_id'] ?? ''))) {
            return 'ID Google Analytics harus berformat G-XXXXXXXXXX.';
        }
        if (!preg_match('/^[A-Z0-9]{0,30}$/', (string)($data['tiktok_pixel_id'] ?? ''))) {
            return 'ID TikTok Pixel tidak valid.';
        }
        if (!preg_match('/^[0-9]{0,20}$/', (string)($data['meta_pixel_id'] ?? ''))) {
            return 'ID Meta Pixel hanya boleh angka.';
        }
    }
    return null;
}

function ba_draft_file(string $name): string
{
    return ba_sub_dir('draf') . '/' . $name;
}

function ba_who(array $u): string
{
    return (string)($u['username'] ?? '?');
}

/* ---------- rute ---------- */

if ($route === 'me') {
    $u = ba_user();
    if ($u) {
        $u['role'] = ba_role($u);
    }
    $cfg = ba_config();
    ba_json([
        'user' => $u,
        'csrf' => $_SESSION['csrf'],
        'mode' => (string)($cfg['storage'] ?? 'github'),
        'configured' => !empty($cfg),
    ]);
}

if ($route === 'login' && $method === 'POST') {
    if (empty(ba_config())) {
        ba_fail('Admin belum dikonfigurasi di server (berkas konfigurasi tidak ditemukan).', 500);
    }
    if (ba_login_blocked()) {
        ba_fail('Terlalu banyak percobaan. Coba lagi sekitar 15 menit lagi.', 429);
    }
    $b = ba_body();
    $username = strtolower(trim((string)($b['username'] ?? '')));
    $password = (string)($b['password'] ?? '');
    $users = ba_users();
    $ok = false;
    if ($username !== '' && isset($users[$username])) {
        $ok = ba_verify_password($password, (string)($users[$username]['hash'] ?? ''));
    } else {
        // waktu proses dibuat mirip supaya nama akun yang ada tidak bisa ditebak
        ba_verify_password($password, 'pbkdf2$sha256$210000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=');
    }
    if (!$ok) {
        ba_login_fail();
        ba_log($username === '' ? '?' : $username, 'login_gagal');
        ba_fail('Nama pengguna atau password salah.', 401);
    }
    ba_login_clear();
    session_regenerate_id(true);
    $_SESSION['csrf'] = bin2hex(random_bytes(16));
    $_SESSION['user'] = ['username' => $username, 'name' => (string)($users[$username]['name'] ?? $username)];
    ba_log($username, 'login');
    ba_json(['user' => $_SESSION['user'] + ['role' => ba_role($_SESSION['user'])], 'csrf' => $_SESSION['csrf']]);
}

// semua rute di bawah ini butuh login
$user = ba_require_user();
if ($method === 'POST') {
    ba_require_csrf();
}

if ($route === 'logout' && $method === 'POST') {
    ba_log(ba_who($user), 'logout');
    $_SESSION = [];
    session_destroy();
    ba_json(['ok' => true]);
}

if ($route === 'password' && $method === 'POST') {
    $b = ba_body();
    $users = ba_users();
    $name = ba_who($user);
    if (!isset($users[$name]) || !ba_verify_password((string)($b['current'] ?? ''), (string)($users[$name]['hash'] ?? ''))) {
        ba_fail('Password saat ini salah.', 403);
    }
    $new = (string)($b['new'] ?? '');
    if (strlen($new) < 10) {
        ba_fail('Password baru minimal 10 karakter.', 422);
    }
    $file = ba_data_dir() . '/users.json';
    $over = is_file($file) ? json_decode((string)file_get_contents($file), true) : [];
    if (!is_array($over)) {
        $over = [];
    }
    $over[$name] = ba_hash_password($new);
    file_put_contents($file, json_encode($over), LOCK_EX);
    ba_log($name, 'ganti_password');
    ba_json(['ok' => true]);
}

if ($route === 'file' && $method === 'GET') {
    $name = ba_file_name();
    $store = BaStore::make();
    $cur = $store->read(BaStore::FILES[$name]);
    if ($cur === null) {
        ba_fail('Berkas belum ada di repo.', 404);
    }
    $draft = null;
    $df = ba_draft_file($name);
    if (is_file($df)) {
        // bentuk objek (bukan array) supaya "{}" kosong tidak berubah jadi "[]"
        $draft = json_decode((string)file_get_contents($df));
    }
    ba_json(['name' => $name, 'content' => json_decode($cur['content']), 'sha' => $cur['sha'], 'draft' => $draft]);
}

if ($route === 'draft' && $method === 'POST') {
    $name = ba_file_name();
    $b = ba_body();
    $content = is_string($b['content'] ?? null) ? $b['content'] : '';
    if (strlen($content) > 400000) {
        ba_fail('Isi terlalu besar.', 413);
    }
    $assoc = json_decode($content, true);
    if (!is_array($assoc)) {
        ba_fail('Isi tidak valid.', 422);
    }
    file_put_contents(ba_draft_file($name), json_encode([
        'content' => json_decode($content),
        'user' => ba_who($user),
        'time' => date('c'),
        'sha' => (string)($b['sha'] ?? ''),
    ], JSON_UNESCAPED_UNICODE), LOCK_EX);
    ba_json(['ok' => true, 'time' => date('c')]);
}

if ($route === 'discard' && $method === 'POST') {
    $name = ba_file_name();
    $df = ba_draft_file($name);
    if (is_file($df)) {
        @unlink($df);
    }
    ba_json(['ok' => true]);
}

if ($route === 'publish' && $method === 'POST') {
    $name = ba_file_name();
    $b = ba_body();
    $content = is_string($b['content'] ?? null) ? $b['content'] : '';
    if (strlen($content) > 400000) {
        ba_fail('Isi terlalu besar.', 413);
    }
    $assoc = json_decode($content, true);
    $err = ba_validate($name, $assoc);
    if ($err !== null) {
        ba_fail($err, 422);
    }
    $store = BaStore::make();
    if ($name === 'copy.json' && !ba_is_owner($user)) {
        $now = $store->read(BaStore::FILES[$name]);
        ba_guard_copy($user, $name, $assoc, $now === null ? null : $now['content']);
    }
    $label = (string)($b['label'] ?? $name);
    $label = preg_replace('/[^\p{L}\p{N} ·\/&().,-]/u', '', ba_cut($label, 60));
    try {
        $sha = $store->write(BaStore::FILES[$name], ba_pretty(json_decode($content)), 'Admin: ubah ' . $label . ' (' . ba_who($user) . ')', (string)($b['sha'] ?? ''));
    } catch (BaConflict $e) {
        ba_fail($e->getMessage() . ' Muat ulang halaman untuk melihat versi terbaru.', 409);
    }
    @unlink(ba_draft_file($name));
    ba_log(ba_who($user), 'terbit', $label);
    ba_json(['ok' => true, 'sha' => $sha]);
}

if ($route === 'history' && $method === 'GET') {
    ba_require_owner();
    $name = ba_file_name();
    ba_json(['items' => BaStore::make()->history(BaStore::FILES[$name], 20)]);
}

if ($route === 'restore' && $method === 'POST') {
    ba_require_owner();
    $name = ba_file_name();
    $b = ba_body();
    $store = BaStore::make();
    $old = $store->readAt(BaStore::FILES[$name], (string)($b['id'] ?? ''));
    if ($old === null) {
        ba_fail('Versi itu tidak ditemukan.', 404);
    }
    $assoc = json_decode($old, true);
    $err = ba_validate($name, $assoc);
    if ($err !== null) {
        ba_fail('Versi itu tidak bisa dipulihkan: ' . $err, 422);
    }
    if ($name === 'copy.json' && !ba_is_owner($user)) {
        $now = $store->read(BaStore::FILES[$name]);
        ba_guard_copy($user, $name, $assoc, $now === null ? null : $now['content']);
    }
    $label = preg_replace('/[^\p{L}\p{N} ·\/&().,-]/u', '', ba_cut((string)($b["label"] ?? $name), 60));
    try {
        $store->write(BaStore::FILES[$name], $old, 'Admin: pulihkan ' . $label . ' (' . ba_who($user) . ')', null);
    } catch (BaConflict $e) {
        ba_fail($e->getMessage(), 409);
    }
    @unlink(ba_draft_file($name));
    ba_log(ba_who($user), 'pulihkan', $label);
    ba_json(['ok' => true]);
}

if ($route === 'media' && $method === 'GET') {
    $path = ltrim((string)($_GET['path'] ?? ''), '/');
    if (!preg_match('#^src/assets/(uploads|real)/[a-z0-9._-]+\.(webp|jpe?g|png)$#i', $path)) {
        ba_fail('Gambar tidak ditemukan.', 404);
    }
    $bytes = BaStore::make()->readBinary($path);
    if ($bytes === null) {
        ba_fail('Gambar tidak ditemukan.', 404);
    }
    $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
    $types = ['webp' => 'image/webp', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png'];
    header('Content-Type: ' . $types[$ext]);
    header('Cache-Control: private, max-age=86400');
    header('X-Content-Type-Options: nosniff');
    echo $bytes;
    exit;
}

if ($route === 'media-list' && $method === 'GET') {
    $items = BaStore::make()->listDir(BaStore::MEDIA_DIR);
    $out = [];
    foreach ($items as $it) {
        if (preg_match('/\.(webp|jpe?g|png)$/i', $it['name'])) {
            $out[] = ['path' => '/' . BaStore::MEDIA_DIR . '/' . $it['name'], 'name' => $it['name'], 'size' => $it['size']];
        }
    }
    ba_json(['items' => $out]);
}

if ($route === 'upload' && $method === 'POST') {
    $b = ba_body();
    $bytes = base64_decode((string)($b['data'] ?? ''), true);
    if ($bytes === false || strlen($bytes) < 100 || strlen($bytes) > 5 * 1024 * 1024) {
        ba_fail('Gambar tidak valid atau lebih dari 5 MB.', 422);
    }
    $info = @getimagesizefromstring($bytes);
    $exts = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'];
    if (!$info || !isset($exts[$info[2]])) {
        ba_fail('Gunakan gambar JPG, PNG, atau WebP.', 422);
    }
    $base = strtolower(preg_replace('/[^a-z0-9]+/i', '-', pathinfo((string)($b['name'] ?? 'foto'), PATHINFO_FILENAME)));
    $base = trim(substr($base, 0, 40), '-') ?: 'foto';
    $file = $base . '-' . bin2hex(random_bytes(2)) . '.' . $exts[$info[2]];
    BaStore::make()->writeBinary(BaStore::MEDIA_DIR . '/' . $file, $bytes, 'Admin: unggah foto ' . $file . ' (' . ba_who($user) . ')');
    ba_log(ba_who($user), 'unggah_foto', $file);
    ba_json(['path' => '/' . BaStore::MEDIA_DIR . '/' . $file]);
}

if ($route === 'stats' && $method === 'GET') {
    ba_json(ba_stats_summary((int)($_GET['days'] ?? 14)));
}

if ($route === 'activity' && $method === 'GET') {
    ba_json(['items' => ba_log_read(60)]);
}

if ($route === 'status' && $method === 'GET') {
    ba_json(BaStore::make()->status());
}

ba_fail('Rute tidak dikenal.', 404);
