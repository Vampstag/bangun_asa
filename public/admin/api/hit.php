<?php
/**
 * Penerima kunjungan, klik, dan lama tinggal dari situs publik (dikirim lewat navigator.sendBeacon, src/scripts/hit.ts).
 * Selalu membalas 204 tanpa isi; kegagalan apa pun tidak boleh terlihat oleh pengunjung.
 */
require __DIR__ . '/lib/core.php';
require __DIR__ . '/lib/stats.php';

header('Cache-Control: no-store');

function ba_hit_done(): void
{
    http_response_code(204);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    ba_hit_done();
}
// kunjungan dari admin yang sedang masuk tidak dihitung
if (isset($_COOKIE['ba_admin'])) {
    ba_hit_done();
}
$ua = (string)($_SERVER['HTTP_USER_AGENT'] ?? '');
if (ba_is_bot($ua)) {
    ba_hit_done();
}
$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 3000) {
    ba_hit_done();
}
$in = json_decode($raw, true);
if (!is_array($in)) {
    ba_hit_done();
}

$type = (string)($in['type'] ?? 'view');
if (!in_array($type, ['view', 'event', 'leave'], true)) {
    ba_hit_done();
}
$in['type'] = $type;
if (strpos(ba_clean_path((string)($in['path'] ?? '/')), '/admin') === 0) {
    ba_hit_done();
}

try {
    ba_stats_record($in, $ua);
} catch (Throwable $e) {
    // abaikan
}
ba_hit_done();
