<?php
/**
 * Penyimpanan isi situs. Dua pilihan, diatur di berkas konfigurasi ('storage'):
 *
 *   github  isi disimpan sebagai commit di repo GitHub (token ada di server, editor tidak perlu akun GitHub).
 *           Setiap commit memicu build dan deploy otomatis (.github/workflows/deploy.yml). Riwayat = riwayat commit.
 *   local   menulis langsung ke folder proyek. Hanya untuk uji di komputer sendiri.
 */

class BaConflict extends Exception
{
}

class BaStore
{
    /** Berkas isi yang boleh diedit lewat admin (nama => jalur di repo). */
    const FILES = [
        'copy.json' => 'src/data/content/copy.json',
        'projects.json' => 'src/data/content/projects.json',
        'testimonials.json' => 'src/data/content/testimonials.json',
        'settings.json' => 'src/data/content/settings.json',
        'calculator.json' => 'src/data/content/calculator.json',
        'tracking.json' => 'src/data/content/tracking.json',
    ];
    const MEDIA_DIR = 'src/assets/uploads';

    public static function make(): BaStorage
    {
        $cfg = ba_config();
        if (($cfg['storage'] ?? 'github') === 'local') {
            return new BaLocalStorage((string)($cfg['local_root'] ?? ''));
        }
        return new BaGithubStorage((array)($cfg['github'] ?? []));
    }
}

interface BaStorage
{
    public function read(string $path): ?array;
    public function write(string $path, string $content, string $message, ?string $baseSha): string;
    public function readBinary(string $path): ?string;
    public function writeBinary(string $path, string $bytes, string $message): string;
    public function listDir(string $dir): array;
    public function history(string $path, int $limit): array;
    public function readAt(string $path, string $id): ?string;
    public function status(): array;
    public function mode(): string;
}

/* ====================================================================== */

class BaLocalStorage implements BaStorage
{
    private $root;

    public function __construct(string $root)
    {
        $this->root = rtrim($root, '/\\');
        if ($this->root === '' || !is_dir($this->root)) {
            ba_fail('Mode lokal: "local_root" di konfigurasi belum menunjuk ke folder proyek.', 500);
        }
    }

    public function mode(): string
    {
        return 'local';
    }

    private function abs(string $path): string
    {
        return $this->root . '/' . $path;
    }

    private function backupDir(string $path): string
    {
        return ba_sub_dir('history') . '/' . preg_replace('/[^a-z0-9._-]/i', '_', $path);
    }

    public function read(string $path): ?array
    {
        $f = $this->abs($path);
        if (!is_file($f)) {
            return null;
        }
        $c = (string)file_get_contents($f);
        return ['content' => $c, 'sha' => sha1($c)];
    }

    public function write(string $path, string $content, string $message, ?string $baseSha): string
    {
        $cur = $this->read($path);
        if ($cur !== null && $baseSha !== null && $baseSha !== '' && $cur['sha'] !== $baseSha) {
            throw new BaConflict('Isi sudah diubah orang lain sejak Anda membukanya.');
        }
        if ($cur !== null) {
            $dir = $this->backupDir($path);
            @mkdir($dir, 0750, true);
            @file_put_contents($dir . '/' . date('Ymd-His') . '--' . substr($cur['sha'], 0, 7) . '.json', $cur['content']);
            @file_put_contents($dir . '/' . date('Ymd-His') . '.msg', $message);
        }
        @mkdir(dirname($this->abs($path)), 0777, true);
        file_put_contents($this->abs($path), $content);
        return sha1($content);
    }

    public function readBinary(string $path): ?string
    {
        $f = $this->abs($path);
        return is_file($f) ? (string)file_get_contents($f) : null;
    }

    public function writeBinary(string $path, string $bytes, string $message): string
    {
        @mkdir(dirname($this->abs($path)), 0777, true);
        file_put_contents($this->abs($path), $bytes);
        return sha1($bytes);
    }

    public function listDir(string $dir): array
    {
        $out = [];
        foreach (glob($this->abs($dir) . '/*') ?: [] as $f) {
            if (is_file($f)) {
                $out[] = ['name' => basename($f), 'size' => filesize($f)];
            }
        }
        return $out;
    }

    public function history(string $path, int $limit): array
    {
        $out = [];
        foreach (glob($this->backupDir($path) . '/*.json') ?: [] as $f) {
            $id = basename($f);
            $stamp = substr($id, 0, 15);
            $msgFile = $this->backupDir($path) . '/' . $stamp . '.msg';
            $d = DateTime::createFromFormat('Ymd-His', $stamp);
            $out[] = [
                'id' => $id,
                'date' => $d ? $d->format('c') : '',
                'message' => is_file($msgFile) ? (string)file_get_contents($msgFile) : 'Versi sebelumnya',
            ];
        }
        usort($out, function ($a, $b) {
            return strcmp($b['id'], $a['id']);
        });
        return array_slice($out, 0, $limit);
    }

    public function readAt(string $path, string $id): ?string
    {
        $f = $this->backupDir($path) . '/' . basename($id);
        return is_file($f) ? (string)file_get_contents($f) : null;
    }

    public function status(): array
    {
        return ['mode' => 'local', 'state' => 'local', 'label' => 'Mode lokal: perubahan langsung tertulis di folder proyek.'];
    }
}

/* ====================================================================== */

class BaGithubStorage implements BaStorage
{
    private $repo;
    private $branch;
    private $token;

    public function __construct(array $cfg)
    {
        $this->repo = (string)($cfg['repo'] ?? '');
        $this->branch = (string)($cfg['branch'] ?? 'main');
        $this->token = (string)($cfg['token'] ?? '');
        if ($this->repo === '' || $this->token === '') {
            ba_fail('Penyimpanan GitHub belum dikonfigurasi di server (repo dan token).', 500);
        }
        if (!function_exists('curl_init')) {
            ba_fail('Ekstensi cURL belum aktif di hosting.', 500);
        }
    }

    public function mode(): string
    {
        return 'github';
    }

    /** @return array [kodeHttp, isiMentah] */
    private function call(string $method, string $url, ?array $body = null, string $accept = 'application/vnd.github+json'): array
    {
        $ch = curl_init('https://api.github.com' . $url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_TIMEOUT => 25,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $this->token,
                'Accept: ' . $accept,
                'User-Agent: bangunasa-admin',
                'X-GitHub-Api-Version: 2022-11-28',
                'Content-Type: application/json',
            ],
        ]);
        if ($body !== null) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
        }
        $res = curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_error($ch);
        curl_close($ch);
        if ($res === false) {
            ba_fail('Tidak bisa menghubungi GitHub: ' . $err, 502);
        }
        if ($code === 401 || $code === 403) {
            $j = json_decode((string)$res, true);
            if ($code === 401 || !is_array($j) || stripos((string)($j['message'] ?? ''), 'rate limit') === false) {
                ba_fail('GitHub menolak akses. Token di server mungkin kedaluwarsa atau izinnya kurang.', 502);
            }
            ba_fail('GitHub membatasi permintaan untuk sementara. Coba lagi beberapa menit lagi.', 429);
        }
        return [$code, (string)$res];
    }

    private function enc(string $path): string
    {
        return implode('/', array_map('rawurlencode', explode('/', $path)));
    }

    public function read(string $path): ?array
    {
        list($code, $res) = $this->call('GET', '/repos/' . $this->repo . '/contents/' . $this->enc($path) . '?ref=' . rawurlencode($this->branch));
        if ($code === 404) {
            return null;
        }
        $j = json_decode($res, true);
        if ($code !== 200 || !is_array($j) || !isset($j['content'])) {
            ba_fail('Gagal membaca berkas dari GitHub (' . $code . ').', 502);
        }
        return ['content' => (string)base64_decode(str_replace("\n", '', $j['content'])), 'sha' => (string)$j['sha']];
    }

    private function put(string $path, string $bytes, string $message, ?string $sha): string
    {
        $body = ['message' => $message, 'content' => base64_encode($bytes), 'branch' => $this->branch];
        if ($sha !== null && $sha !== '') {
            $body['sha'] = $sha;
        }
        list($code, $res) = $this->call('PUT', '/repos/' . $this->repo . '/contents/' . $this->enc($path), $body);
        if ($code === 409 || $code === 422) {
            throw new BaConflict('Isi sudah diubah orang lain sejak Anda membukanya.');
        }
        $j = json_decode($res, true);
        if (($code !== 200 && $code !== 201) || !isset($j['content']['sha'])) {
            ba_fail('Gagal menyimpan ke GitHub (' . $code . ').', 502);
        }
        return (string)$j['content']['sha'];
    }

    public function write(string $path, string $content, string $message, ?string $baseSha): string
    {
        $cur = $this->read($path);
        if ($cur !== null && $baseSha !== null && $baseSha !== '' && $cur['sha'] !== $baseSha) {
            throw new BaConflict('Isi sudah diubah orang lain sejak Anda membukanya.');
        }
        return $this->put($path, $content, $message, $cur['sha'] ?? null);
    }

    public function readBinary(string $path): ?string
    {
        list($code, $res) = $this->call('GET', '/repos/' . $this->repo . '/contents/' . $this->enc($path) . '?ref=' . rawurlencode($this->branch), null, 'application/vnd.github.raw+json');
        return $code === 200 ? $res : null;
    }

    public function writeBinary(string $path, string $bytes, string $message): string
    {
        $cur = $this->read($path);
        return $this->put($path, $bytes, $message, $cur['sha'] ?? null);
    }

    public function listDir(string $dir): array
    {
        list($code, $res) = $this->call('GET', '/repos/' . $this->repo . '/contents/' . $this->enc($dir) . '?ref=' . rawurlencode($this->branch));
        $j = json_decode($res, true);
        if ($code !== 200 || !is_array($j)) {
            return [];
        }
        $out = [];
        foreach ($j as $f) {
            if (($f['type'] ?? '') === 'file') {
                $out[] = ['name' => (string)$f['name'], 'size' => (int)($f['size'] ?? 0)];
            }
        }
        return $out;
    }

    public function history(string $path, int $limit): array
    {
        list($code, $res) = $this->call('GET', '/repos/' . $this->repo . '/commits?sha=' . rawurlencode($this->branch) . '&path=' . rawurlencode($path) . '&per_page=' . $limit);
        $j = json_decode($res, true);
        if ($code !== 200 || !is_array($j)) {
            return [];
        }
        $out = [];
        foreach ($j as $c) {
            $out[] = [
                'id' => (string)$c['sha'],
                'date' => (string)($c['commit']['author']['date'] ?? ''),
                'message' => (string)($c['commit']['message'] ?? ''),
            ];
        }
        return $out;
    }

    public function readAt(string $path, string $id): ?string
    {
        if (!preg_match('/^[a-f0-9]{7,40}$/', $id)) {
            return null;
        }
        list($code, $res) = $this->call('GET', '/repos/' . $this->repo . '/contents/' . $this->enc($path) . '?ref=' . $id);
        $j = json_decode($res, true);
        if ($code !== 200 || !isset($j['content'])) {
            return null;
        }
        return (string)base64_decode(str_replace("\n", '', $j['content']));
    }

    /** Status build dan deploy terakhir (GitHub Actions). */
    public function status(): array
    {
        list($code, $res) = $this->call('GET', '/repos/' . $this->repo . '/actions/runs?branch=' . rawurlencode($this->branch) . '&per_page=1');
        $j = json_decode($res, true);
        $run = $j['workflow_runs'][0] ?? null;
        if ($code !== 200 || !$run) {
            return ['mode' => 'github', 'state' => 'unknown', 'label' => 'Status penerbitan belum bisa dibaca.'];
        }
        $state = 'working';
        $label = 'Sedang diterbitkan…';
        if (($run['status'] ?? '') === 'completed') {
            if (($run['conclusion'] ?? '') === 'success') {
                $state = 'live';
                $label = 'Tayang';
            } else {
                $state = 'failed';
                $label = 'Penerbitan gagal';
            }
        }
        return [
            'mode' => 'github',
            'state' => $state,
            'label' => $label,
            'at' => (string)($run['updated_at'] ?? ''),
            'started' => (string)($run['created_at'] ?? ''),
        ];
    }
}
