<?php
/**
 * Inti API admin Bangun Asa: konfigurasi, sesi, keamanan, dan log.
 * Ditulis kompatibel PHP 7.4 ke atas (hosting cPanel biasa). Tanpa framework dan tanpa database:
 * isi situs disimpan di repo GitHub, data statistik dan log disimpan sebagai berkas di luar folder web.
 */

date_default_timezone_set('Asia/Jakarta');

// Peringatan PHP tidak boleh tercetak ke balasan (merusak JSON dan membocorkan jalur server); cukup masuk ke log server.
ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

/** Potong teks ke N karakter (aman untuk UTF-8 tanpa ekstensi mbstring). */
function ba_cut(string $s, int $n): string
{
    return preg_match('/^.{0,' . $n . '}/su', $s, $m) ? $m[0] : substr($s, 0, $n);
}

/** Kunci konfigurasi. Berkas konfigurasi ada di luar repo dan TIDAK ikut ter-deploy (lihat docs/teknis/PANDUAN-ADMIN-DEPLOY.md). */
function ba_config(): array
{
    static $cfg = null;
    if ($cfg !== null) {
        return $cfg;
    }
    $paths = [];
    if (getenv('BA_ADMIN_CONFIG')) {
        $paths[] = getenv('BA_ADMIN_CONFIG');
    }
    // di cPanel: /home/AKUN/bangunasa-private/admin-config.php (satu tingkat di atas public_html)
    $paths[] = dirname(__DIR__, 4) . '/bangunasa-private/admin-config.php';
    // addon domain (docroot /home/AKUN/public_html/DOMAIN): satu tingkat lagi ke atas
    $paths[] = dirname(__DIR__, 5) . '/bangunasa-private/admin-config.php';
    // cadangan: di dalam folder admin (dilindungi .htaccess)
    $paths[] = dirname(__DIR__) . '/config.php';
    foreach ($paths as $p) {
        if (is_file($p)) {
            $loaded = require $p;
            if (is_array($loaded)) {
                return $cfg = $loaded;
            }
        }
    }
    return $cfg = [];
}

function ba_json($data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function ba_fail(string $message, int $code = 400, array $extra = []): void
{
    ba_json(array_merge(['error' => $message], $extra), $code);
}

function ba_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function ba_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');
}

function ba_ip(): string
{
    return (string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

/** Akar akun hosting (di atas public_html), juga untuk addon domain di public_html/DOMAIN. */
function ba_account_root(): string
{
    $r = dirname(__DIR__, 4);
    return basename($r) === 'public_html' ? dirname($r) : $r;
}

/** Folder data (statistik, log, draf, riwayat lokal). Sebaiknya di luar public_html. */
function ba_data_dir(): string
{
    static $dir = null;
    if ($dir !== null) {
        return $dir;
    }
    $cfg = ba_config();
    $dir = !empty($cfg['data_dir']) ? rtrim($cfg['data_dir'], '/\\') : ba_account_root() . '/bangunasa-data';
    if (!is_dir($dir) && !@mkdir($dir, 0750, true)) {
        // cadangan terakhir: di dalam folder api (dilindungi .htaccess)
        $dir = dirname(__DIR__) . '/data';
        @mkdir($dir, 0750, true);
    }
    if (strpos(str_replace('\\', '/', $dir), str_replace('\\', '/', dirname(__DIR__))) === 0) {
        @file_put_contents($dir . '/.htaccess', "Require all denied\n");
    }
    return $dir;
}

function ba_sub_dir(string $name): string
{
    $d = ba_data_dir() . '/' . $name;
    if (!is_dir($d)) {
        @mkdir($d, 0750, true);
    }
    return $d;
}

/* ---------- sesi dan CSRF ---------- */

function ba_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('ba_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => ba_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    $save = ba_sub_dir('sessions');
    if (is_writable($save)) {
        session_save_path($save);
    }
    ini_set('session.gc_maxlifetime', '28800');
    session_start();
    // sesi habis bila tidak dipakai 8 jam
    if (isset($_SESSION['seen']) && time() - $_SESSION['seen'] > 28800) {
        $_SESSION = [];
    }
    $_SESSION['seen'] = time();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
    }
}

function ba_user(): ?array
{
    return isset($_SESSION['user']) && is_array($_SESSION['user']) ? $_SESSION['user'] : null;
}

function ba_require_user(): array
{
    $u = ba_user();
    if (!$u) {
        ba_fail('Silakan masuk dulu.', 401);
    }
    return $u;
}

/**
 * Peran akun: 'owner' (pengembang, akses penuh) atau 'klien' (hanya isi harian). Akun tanpa 'role' dianggap klien.
 * Dibaca dari konfigurasi pada setiap permintaan, jadi perubahan peran langsung berlaku tanpa menunggu sesi habis.
 */
function ba_role(array $u): string
{
    $users = ba_users();
    $name = (string)($u['username'] ?? '');
    return isset($users[$name]['role']) && $users[$name]['role'] === 'owner' ? 'owner' : 'klien';
}

function ba_is_owner(array $u): bool
{
    return ba_role($u) === 'owner';
}

function ba_require_owner(): void
{
    if (!ba_is_owner(ba_require_user())) {
        ba_fail('Bagian ini hanya untuk pengelola situs.', 403);
    }
}

/** Daftar isi khusus owner (satu sumber dengan menu admin): owner-only.json di sebelah api.php. */
function ba_owner_rules(): array
{
    static $rules = null;
    if ($rules === null) {
        $raw = json_decode((string)@file_get_contents(dirname(__DIR__) . '/owner-only.json'), true);
        $rules = [
            'files' => isset($raw['files']) && is_array($raw['files']) ? $raw['files'] : [],
            'copy' => isset($raw['copy']) && is_array($raw['copy']) ? $raw['copy'] : [],
        ];
    }
    return $rules;
}

function ba_owner_file(string $name): bool
{
    return in_array($name, ba_owner_rules()['files'], true);
}

function ba_owner_key(string $key): bool
{
    foreach (ba_owner_rules()['copy'] as $prefix) {
        if (strpos($key, (string)$prefix) === 0) {
            return true;
        }
    }
    return false;
}

function ba_require_csrf(): void
{
    $sent = (string)($_SERVER['HTTP_X_CSRF'] ?? '');
    if ($sent === '' || !hash_equals((string)($_SESSION['csrf'] ?? ''), $sent)) {
        ba_fail('Sesi tidak valid. Muat ulang halaman lalu coba lagi.', 403);
    }
}

/* ---------- akun dan password ---------- */

function ba_users(): array
{
    $cfg = ba_config();
    $users = isset($cfg['users']) && is_array($cfg['users']) ? $cfg['users'] : [];
    $file = ba_data_dir() . '/users.json';
    if (is_file($file)) {
        $over = json_decode((string)file_get_contents($file), true);
        if (is_array($over)) {
            foreach ($over as $name => $hash) {
                if (isset($users[$name]) && is_string($hash)) {
                    $users[$name]['hash'] = $hash;
                }
            }
        }
    }
    return $users;
}

/** Format hash: pbkdf2$sha256$ITERASI$GARAM(base64)$HASH(base64). Dibuat oleh tools/admin-password.cjs. */
function ba_verify_password(string $password, string $stored): bool
{
    $parts = explode('$', $stored);
    if (count($parts) !== 5 || $parts[0] !== 'pbkdf2') {
        return false;
    }
    $iter = (int)$parts[2];
    $salt = base64_decode($parts[3], true);
    $want = base64_decode($parts[4], true);
    if ($iter < 1000 || $salt === false || $want === false) {
        return false;
    }
    $got = hash_pbkdf2($parts[1], $password, $salt, $iter, 0, true);
    return hash_equals($want, $got);
}

function ba_hash_password(string $password): string
{
    $salt = random_bytes(16);
    $iter = 210000;
    $hash = hash_pbkdf2('sha256', $password, $salt, $iter, 0, true);
    return 'pbkdf2$sha256$' . $iter . '$' . base64_encode($salt) . '$' . base64_encode($hash);
}

/** Batasi percobaan login: 6 kali gagal dalam 15 menit dari satu alamat mengunci sementara. */
function ba_login_blocked(): bool
{
    $file = ba_data_dir() . '/login-fails.json';
    $all = is_file($file) ? json_decode((string)file_get_contents($file), true) : [];
    if (!is_array($all)) {
        $all = [];
    }
    $key = substr(hash('sha256', ba_ip()), 0, 16);
    $recent = array_filter($all[$key] ?? [], function ($t) {
        return $t > time() - 900;
    });
    return count($recent) >= 6;
}

function ba_login_fail(): void
{
    $file = ba_data_dir() . '/login-fails.json';
    $all = is_file($file) ? json_decode((string)file_get_contents($file), true) : [];
    if (!is_array($all)) {
        $all = [];
    }
    $key = substr(hash('sha256', ba_ip()), 0, 16);
    $all[$key] = array_values(array_filter($all[$key] ?? [], function ($t) {
        return $t > time() - 900;
    }));
    $all[$key][] = time();
    @file_put_contents($file, json_encode($all), LOCK_EX);
}

function ba_login_clear(): void
{
    $file = ba_data_dir() . '/login-fails.json';
    $all = is_file($file) ? json_decode((string)file_get_contents($file), true) : [];
    if (is_array($all)) {
        unset($all[substr(hash('sha256', ba_ip()), 0, 16)]);
        @file_put_contents($file, json_encode($all), LOCK_EX);
    }
}

/* ---------- log aktivitas ---------- */

function ba_log(string $user, string $action, string $target = ''): void
{
    $line = json_encode([
        't' => date('c'),
        'u' => $user,
        'a' => $action,
        'x' => $target,
        'ip' => substr(hash('sha256', ba_ip() . (ba_config()['salt'] ?? '')), 0, 8),
    ], JSON_UNESCAPED_UNICODE) . "\n";
    @file_put_contents(ba_data_dir() . '/activity.jsonl', $line, FILE_APPEND | LOCK_EX);
}

function ba_log_read(int $limit): array
{
    $file = ba_data_dir() . '/activity.jsonl';
    if (!is_file($file)) {
        return [];
    }
    $lines = array_slice(file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [], -$limit);
    $out = [];
    foreach (array_reverse($lines) as $l) {
        $row = json_decode($l, true);
        if (is_array($row)) {
            $out[] = $row;
        }
    }
    return $out;
}
