<?php
/**
 * Statistik pengunjung tanpa cookie dan tanpa menyimpan alamat IP.
 * Satu berkas per hari di folder data: statistik/2026-11-29.json. Pengunjung unik dihitung dari sidik satu arah
 * (garam + tanggal + IP + browser) yang berganti tiap hari, jadi tidak bisa dipakai melacak orang antar hari.
 *
 * Satuan:
 *   tampilan  satu halaman dibuka        sesi  satu kali datang ke situs (halaman pertama sejak situs dibuka)
 *   lead      klik WhatsApp + klik telepon + formulir terkirim
 * Tiap sesi punya sumber (instagram, tiktok, google, langsung, dst.) dan, bila ada, kampanye (utm_*), yang menempel
 * pada semua tampilan dan klik di sesi itu, sehingga lead bisa dikembalikan ke sumbernya.
 */

/** Kolom penghitung per baris tabel: s sesi, v tampilan, wa/ph/fm/ca klik, b pantulan, d+dn durasi, c50/c90 gulir. */
const BA_EVENT_FIELD = [
    'whatsapp_click' => 'wa',
    'phone_click' => 'ph',
    'form_submit' => 'fm',
    'calculator_use' => 'ca',
];
const BA_DIMS = ['pages', 'land', 'chan', 'camp'];

function ba_stats_dir(): string
{
    return ba_sub_dir('statistik');
}

function ba_stats_empty(): array
{
    return [
        'views' => 0,
        'sessions' => 0,
        'visitors' => [],
        'pages' => [],
        'land' => [],
        'chan' => [],
        'camp' => [],
        'refs' => [],
        'dev' => ['mobile' => 0, 'tablet' => 0, 'desktop' => 0],
        'os' => [],
        'br' => [],
        'lang' => [],
        'hours' => array_fill(0, 24, 0),
        'ev' => [],
        'cs' => [],
        'place' => [],
        'ftype' => [],
        'eng' => ['n' => 0, 'dur' => 0, 'b' => 0, 'multi' => 0],
    ];
}

/* ---------- pengenalan pengunjung ---------- */

function ba_is_bot(string $ua): bool
{
    return $ua === '' || preg_match('/bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|bingpreview|pingdom|uptime|monitor|curl|wget|python|axios|node-fetch/i', $ua) === 1;
}

function ba_clean_path(string $p): string
{
    $p = (string)parse_url($p, PHP_URL_PATH);
    if ($p === '' || $p[0] !== '/') {
        return '/';
    }
    $p = '/' . trim(preg_replace('#/+#', '/', $p), '/');
    return strlen($p) > 80 ? substr($p, 0, 80) : $p;
}

function ba_clean_key(string $s, int $max = 40): string
{
    $s = preg_replace('/[^a-z0-9_ .:-]/i', '', $s);
    return substr((string)$s, 0, $max);
}

function ba_os(string $ua): string
{
    if (stripos($ua, 'Android') !== false) {
        return 'Android';
    }
    if (preg_match('/iPhone|iPad|iPod/i', $ua)) {
        return 'iOS';
    }
    if (stripos($ua, 'Windows') !== false) {
        return 'Windows';
    }
    if (stripos($ua, 'Mac OS') !== false || stripos($ua, 'Macintosh') !== false) {
        return 'macOS';
    }
    if (stripos($ua, 'Linux') !== false) {
        return 'Linux';
    }
    return 'Lainnya';
}

/** Browser, dengan aplikasi (Instagram, TikTok, Facebook) dikenali lebih dulu karena membuka tautan di browser bawaannya. */
function ba_browser(string $ua): string
{
    if (stripos($ua, 'Instagram') !== false) {
        return 'Instagram (aplikasi)';
    }
    if (preg_match('/musical_ly|TikTok|Bytedance/i', $ua)) {
        return 'TikTok (aplikasi)';
    }
    if (preg_match('/FBAN|FBAV|FB_IAB/', $ua)) {
        return 'Facebook (aplikasi)';
    }
    if (stripos($ua, 'Edg') !== false) {
        return 'Edge';
    }
    if (stripos($ua, 'SamsungBrowser') !== false) {
        return 'Samsung Internet';
    }
    if (preg_match('/OPR|Opera/', $ua)) {
        return 'Opera';
    }
    if (preg_match('/Firefox|FxiOS/', $ua)) {
        return 'Firefox';
    }
    if (preg_match('/Chrome|CriOS/', $ua)) {
        return 'Chrome';
    }
    if (stripos($ua, 'Safari') !== false) {
        return 'Safari';
    }
    return 'Lainnya';
}

function ba_norm_source(string $s): string
{
    $s = strtolower(trim($s));
    $s = preg_replace('/[^a-z0-9._ -]/', '', $s);
    $map = [
        'ig' => 'instagram', 'insta' => 'instagram', 'instagram' => 'instagram',
        'fb' => 'facebook', 'facebook' => 'facebook', 'meta' => 'facebook',
        'tt' => 'tiktok', 'tiktok' => 'tiktok',
        'wa' => 'whatsapp', 'whatsapp' => 'whatsapp',
        'google' => 'google', 'yt' => 'youtube', 'youtube' => 'youtube',
    ];
    return $map[$s] ?? substr((string)$s, 0, 24);
}

/** Sumber sesi: utm_source, lalu kode klik iklan, lalu referrer, lalu aplikasi pembuka; selain itu "langsung". */
function ba_channel(array $in, string $ua): string
{
    $us = (string)($in['us'] ?? '');
    if ($us !== '' && ba_norm_source($us) !== '') {
        return ba_norm_source($us);
    }
    $cid = (string)($in['cid'] ?? '');
    $byCid = ['tt' => 'tiktok', 'fb' => 'facebook', 'gg' => 'google'];
    if (isset($byCid[$cid])) {
        return $byCid[$cid];
    }
    $host = strtolower((string)parse_url((string)($in['ref'] ?? ''), PHP_URL_HOST));
    $host = preg_replace('/^www\./', '', $host);
    $own = preg_replace('/^www\./', '', strtolower((string)($_SERVER['HTTP_HOST'] ?? '')));
    if ($host !== '' && $host !== $own) {
        $rules = [
            'instagram.com' => 'instagram', 'tiktok.com' => 'tiktok',
            'facebook.com' => 'facebook', 'fb.com' => 'facebook', 'fb.me' => 'facebook',
            'google.' => 'google', 'googlequicksearchbox' => 'google',
            'wa.me' => 'whatsapp', 'whatsapp.com' => 'whatsapp',
            'youtube.com' => 'youtube', 'youtu.be' => 'youtube', 'bing.com' => 'bing',
            't.co' => 'x', 'twitter.com' => 'x', 'linkedin.com' => 'linkedin',
        ];
        foreach ($rules as $needle => $name) {
            if (strpos($host, $needle) !== false) {
                return $name;
            }
        }
        return ba_clean_key($host, 30);
    }
    if (stripos($ua, 'Instagram') !== false) {
        return 'instagram';
    }
    if (preg_match('/musical_ly|TikTok|Bytedance/i', $ua)) {
        return 'tiktok';
    }
    if (preg_match('/FBAN|FBAV|FB_IAB/', $ua)) {
        return 'facebook';
    }
    return 'langsung';
}

/** Kunci kampanye "sumber|medium|nama", atau kosong bila kunjungan tidak memakai utm_*. */
function ba_campaign(array $in, string $channel): string
{
    $m = strtolower(preg_replace('/[^a-z0-9_ .-]/i', '', (string)($in['um'] ?? '')));
    $c = strtolower(preg_replace('/[^a-z0-9_ .-]/i', '', (string)($in['uc'] ?? '')));
    if ($m === '' && $c === '') {
        return '';
    }
    return substr($channel, 0, 24) . '|' . substr($m, 0, 24) . '|' . substr($c, 0, 40);
}

/* ---------- pencatatan ---------- */

function ba_bump(array &$d, string $dim, string $key, string $field, int $n = 1): void
{
    if ($key === '') {
        return;
    }
    if (!isset($d[$dim][$key]) || !is_array($d[$dim][$key])) {
        $d[$dim][$key] = [];
    }
    $d[$dim][$key][$field] = ($d[$dim][$key][$field] ?? 0) + $n;
}

/** Tambah satu penghitung ke semua tabel yang relevan untuk sesi ini (halaman, halaman masuk, sumber, kampanye). */
function ba_bump_all(array &$d, array $keys, string $field, int $n = 1): void
{
    foreach ($keys as $dim => $key) {
        ba_bump($d, $dim, $key, $field, $n);
    }
}

/** Catat satu kejadian ke berkas hari ini. $hit = isi kiriman dari situs (lihat src/scripts/hit.ts). */
function ba_stats_record(array $hit, string $ua): void
{
    $day = date('Y-m-d');
    $file = ba_stats_dir() . '/' . $day . '.json';
    $fh = @fopen($file, 'c+');
    if (!$fh) {
        return;
    }
    flock($fh, LOCK_EX);
    $raw = stream_get_contents($fh);
    $d = $raw ? json_decode($raw, true) : null;
    if (!is_array($d)) {
        $d = ba_stats_empty();
    }
    $d = array_merge(ba_stats_empty(), $d);

    $path = ba_clean_path((string)($hit['path'] ?? '/'));
    $land = ba_clean_path((string)($hit['land'] ?? $path));
    $channel = ba_channel($hit, $ua);
    $camp = ba_campaign($hit, $channel);
    // kunci tiap tabel untuk sesi ini
    $sess = ['land' => $land, 'chan' => $channel, 'camp' => $camp];
    $type = (string)($hit['type'] ?? 'view');

    if ($type === 'view') {
        $salt = (string)(ba_config()['salt'] ?? 'bangunasa');
        $vid = substr(hash('sha256', $salt . $day . ba_ip() . $ua), 0, 12);
        $d['views']++;
        $d['visitors'][$vid] = 1;
        $d['hours'][(int)date('G')]++;
        $w = (int)($hit['w'] ?? 0);
        $dev = $w > 0 && $w < 768 ? 'mobile' : ($w > 0 && $w < 1100 ? 'tablet' : 'desktop');
        $d['dev'][$dev]++;
        $lang = ((string)($hit['lang'] ?? '')) === 'en' ? 'en' : 'id';
        $d['lang'][$lang] = ($d['lang'][$lang] ?? 0) + 1;
        ba_bump($d, 'pages', $path, 'v');
        ba_bump($d, 'chan', $channel, 'v');
        if (!empty($hit['ns'])) {
            $d['sessions']++;
            ba_bump_all($d, $sess, 's');
            $os = ba_os($ua);
            $br = ba_browser($ua);
            $d['os'][$os] = ($d['os'][$os] ?? 0) + 1;
            $d['br'][$br] = ($d['br'][$br] ?? 0) + 1;
            $refHost = strtolower((string)parse_url((string)($hit['ref'] ?? ''), PHP_URL_HOST));
            $refHost = preg_replace('/^www\./', '', $refHost);
            if ($refHost !== '' && $refHost !== preg_replace('/^www\./', '', strtolower((string)($_SERVER['HTTP_HOST'] ?? '')))) {
                $k = ba_clean_key($refHost, 60);
                $d['refs'][$k] = ($d['refs'][$k] ?? 0) + 1;
            }
        }
    } elseif ($type === 'event') {
        $name = ba_clean_key((string)($hit['name'] ?? ''));
        if ($name !== '') {
            $d['ev'][$name] = ($d['ev'][$name] ?? 0) + 1;
            if (isset(BA_EVENT_FIELD[$name])) {
                ba_bump_all($d, $sess + ['pages' => $path], BA_EVENT_FIELD[$name]);
            }
            if ($name === 'whatsapp_click') {
                $cs = ba_clean_key((string)($hit['cs'] ?? ''));
                $pl = ba_clean_key((string)($hit['placement'] ?? ''));
                if ($cs !== '') {
                    $d['cs'][$cs] = ($d['cs'][$cs] ?? 0) + 1;
                }
                if ($pl !== '') {
                    $d['place'][$pl] = ($d['place'][$pl] ?? 0) + 1;
                }
            }
            if ($name === 'form_submit') {
                $pt = ba_clean_key((string)($hit['project'] ?? ''), 40);
                if ($pt !== '') {
                    $d['ftype'][$pt] = ($d['ftype'][$pt] ?? 0) + 1;
                }
            }
        }
    } elseif ($type === 'leave') {
        $dur = max(0, min(1800, (int)($hit['dur'] ?? 0)));
        $sc = max(0, min(100, (int)($hit['sc'] ?? 0)));
        ba_bump($d, 'pages', $path, 'd', $dur);
        ba_bump($d, 'pages', $path, 'dn');
        if ($sc >= 50) {
            ba_bump($d, 'pages', $path, 'c50');
        }
        if ($sc >= 90) {
            ba_bump($d, 'pages', $path, 'c90');
        }
        if (!empty($hit['fe'])) {
            $sv = (int)($hit['sv'] ?? 0);
            $d['eng']['n']++;
            $d['eng']['dur'] += max(0, min(7200, (int)($hit['sd'] ?? 0)));
            if ($sv >= 2) {
                $d['eng']['multi']++;
            }
            if ($sv === 1 && empty($hit['si'])) {
                $d['eng']['b']++;
                ba_bump_all($d, $sess, 'b');
            }
        }
    }

    // jaga ukuran berkas tetap kecil
    foreach (['pages', 'land', 'camp', 'refs', 'ftype'] as $k) {
        if (count($d[$k]) > 300) {
            uasort($d[$k], function ($a, $b) {
                return (is_array($b) ? ($b['v'] ?? $b['s'] ?? 0) : $b) <=> (is_array($a) ? ($a['v'] ?? $a['s'] ?? 0) : $a);
            });
            $d[$k] = array_slice($d[$k], 0, 300, true);
        }
    }
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($d));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);

    // sesekali hapus berkas yang lebih tua dari dua tahun
    if (mt_rand(1, 200) === 1) {
        foreach (glob(ba_stats_dir() . '/*.json') ?: [] as $f) {
            if (basename($f, '.json') < date('Y-m-d', strtotime('-800 day'))) {
                @unlink($f);
            }
        }
    }
}

/* ---------- ringkasan untuk dashboard ---------- */

function ba_add_counters(array &$into, array $row): void
{
    foreach ($row as $f => $n) {
        $into[$f] = ($into[$f] ?? 0) + (int)$n;
    }
}

/** Gabungkan $days hari yang berakhir $offset hari lalu (offset 0 = sampai hari ini). */
function ba_stats_range(int $offset, int $days): array
{
    $sum = ba_stats_empty();
    $sum['visitors'] = 0;
    $series = [];
    $heat = array_fill(0, 7, array_fill(0, 24, 0));
    for ($i = $days - 1 + $offset; $i >= $offset; $i--) {
        $ts = strtotime('-' . $i . ' day');
        $day = date('Y-m-d', $ts);
        $f = ba_stats_dir() . '/' . $day . '.json';
        $d = is_file($f) ? json_decode((string)file_get_contents($f), true) : null;
        $d = is_array($d) ? array_merge(ba_stats_empty(), $d) : ba_stats_empty();
        $ev = $d['ev'];
        $series[] = [
            'day' => $day,
            'views' => (int)$d['views'],
            'visitors' => count($d['visitors']),
            'sessions' => (int)$d['sessions'],
            'wa' => (int)($ev['whatsapp_click'] ?? 0),
            'ph' => (int)($ev['phone_click'] ?? 0),
            'fm' => (int)($ev['form_submit'] ?? 0),
        ];
        $sum['views'] += (int)$d['views'];
        $sum['sessions'] += (int)$d['sessions'];
        $sum['visitors'] += count($d['visitors']);
        foreach (BA_DIMS as $dim) {
            foreach ($d[$dim] as $key => $row) {
                if (!is_array($row)) {
                    $row = ['v' => (int)$row];
                }
                if (!isset($sum[$dim][$key])) {
                    $sum[$dim][$key] = [];
                }
                ba_add_counters($sum[$dim][$key], $row);
            }
        }
        foreach (['refs', 'os', 'br', 'lang', 'ev', 'cs', 'place', 'ftype'] as $k) {
            foreach ($d[$k] as $name => $n) {
                $sum[$k][$name] = ($sum[$k][$name] ?? 0) + (int)$n;
            }
        }
        foreach ($d['dev'] as $name => $n) {
            $sum['dev'][$name] += (int)$n;
        }
        foreach ($d['eng'] as $name => $n) {
            $sum['eng'][$name] = ($sum['eng'][$name] ?? 0) + (int)$n;
        }
        $dow = (int)date('w', $ts);
        foreach ($d['hours'] as $h => $n) {
            $sum['hours'][$h] += (int)$n;
            $heat[$dow][$h] += (int)$n;
        }
    }
    $by = function (array $a, string $field) {
        uasort($a, function ($x, $y) use ($field) {
            return (is_array($y) ? ($y[$field] ?? 0) : $y) <=> (is_array($x) ? ($x[$field] ?? 0) : $x);
        });
        return $a;
    };
    $sum['pages'] = array_slice($by($sum['pages'], 'v'), 0, 20, true);
    $sum['land'] = array_slice($by($sum['land'], 's'), 0, 12, true);
    $sum['chan'] = array_slice($by($sum['chan'], 's'), 0, 14, true);
    $sum['camp'] = array_slice($by($sum['camp'], 's'), 0, 20, true);
    foreach (['refs', 'os', 'br', 'lang', 'ev', 'cs', 'place', 'ftype'] as $k) {
        arsort($sum[$k]);
        $sum[$k] = array_slice($sum[$k], 0, 12, true);
    }
    return ['series' => $series, 'sum' => $sum, 'heat' => $heat];
}

/** Periode ini dan periode sebelumnya dengan panjang sama, untuk perbandingan. */
function ba_stats_summary(int $days): array
{
    $days = max(1, min(90, $days));
    $cur = ba_stats_range(0, $days);
    $prev = ba_stats_range($days, $days);
    return [
        'days' => $days,
        'series' => $cur['series'],
        'prevSeries' => $prev['series'],
        'cur' => $cur['sum'],
        'prev' => $prev['sum'],
        'heat' => $cur['heat'],
    ];
}
