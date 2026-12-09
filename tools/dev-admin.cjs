/**
 * Menjalankan API admin (PHP) di komputer sendiri untuk uji, berdampingan dengan `npm run dev`.
 *   npm run admin:dev
 * Membuat konfigurasi lokal (penyimpanan "local": menulis langsung ke folder proyek) di folder .dev-admin/, yang diabaikan git.
 * Akun uji: admin (owner, akses penuh) dan klien (tanpa bagian khusus owner), keduanya dengan password yang dicetak saat
 * pertama kali dibuat (juga tersimpan di .dev-admin/password.txt).
 * Butuh PHP 7.4+ di PATH. Dev server Astro meneruskan /admin/api ke sini (astro.config.mjs).
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');
const { hash } = require('./admin-password.cjs');

const root = path.join(__dirname, '..');
const dir = path.join(root, '.dev-admin');
fs.mkdirSync(path.join(dir, 'data'), { recursive: true });

const pwFile = path.join(dir, 'password.txt');
let pw;
if (fs.existsSync(pwFile)) pw = fs.readFileSync(pwFile, 'utf8').trim();
else {
  pw = crypto.randomBytes(9).toString('base64url');
  fs.writeFileSync(pwFile, pw);
  console.log(`[admin] Akun uji dibuat: admin / ${pw}`);
}

const q = (s) => `'${String(s).replace(/\\/g, '/').replace(/'/g, "\\'")}'`;
const cfgFile = path.join(dir, 'config.php');
fs.writeFileSync(
  cfgFile,
  `<?php
return [
  'users' => [
    'admin' => ['name' => 'Admin Uji', 'role' => 'owner', 'hash' => ${q(hash(pw))}],
    'klien' => ['name' => 'Klien Uji', 'role' => 'klien', 'hash' => ${q(hash(pw))}],
  ],
  'storage' => 'local',
  'local_root' => ${q(root)},
  'data_dir' => ${q(path.join(dir, 'data'))},
  'salt' => 'dev-salt',
];
`,
);

const check = spawnSync('php', ['-v'], { encoding: 'utf8' });
if (check.error) {
  console.error(
    '[admin] PHP tidak ditemukan di PATH. Pasang PHP 7.4+ (mis. `winget install PHP.PHP.8.3`), lalu ulangi.',
  );
  process.exit(1);
}
const port = process.env.ADMIN_PORT || '8787';
console.log(`[admin] API PHP di http://127.0.0.1:${port}  ·  login: admin (owner) atau klien (klien) / ${pw}`);
const child = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', path.join(root, 'public')], {
  stdio: 'inherit',
  env: { ...process.env, BA_ADMIN_CONFIG: cfgFile },
});
child.on('exit', (code) => process.exit(code ?? 0));
