<?php
/**
 * CONTOH konfigurasi admin. Jangan isi rahasia di berkas ini.
 *
 * Salin ke LUAR folder web: /home/AKUN/bangunasa-private/admin-config.php  (satu tingkat di atas public_html),
 * lalu isi. Berkas itu tidak ikut ter-deploy dan tidak ada di repo.
 * Langkah lengkap: docs/teknis/PANDUAN-ADMIN-DEPLOY.md
 */
return [
    // Akun admin. Buat hash dengan:  node tools/admin-password.cjs
    // role 'owner' = pengelola situs (akses penuh). role 'klien' = pemilik situs: sengaja ringan, hanya proyek, testimoni,
    // dan kontak (plus ringkasan statistik). Teks halaman, SEO, pelacakan, analitik lengkap, dan riwayat lewat pengelola
    // (daftar tepatnya di public/admin/api/owner-only.json). Tanpa 'role' otomatis dianggap klien.
    'users' => [
        'owner' => ['name' => 'Pengelola', 'role' => 'owner', 'hash' => 'pbkdf2$sha256$...'],
        'klien' => ['name' => 'Bangun Asa', 'role' => 'klien', 'hash' => 'pbkdf2$sha256$...'],
    ],

    // Isi situs disimpan di GitHub. Token: fine-grained, hanya repo ini, izin Contents (Read and write) dan Actions (Read).
    'storage' => 'github',
    'github' => [
        'repo' => 'Vampstag/bangun_asa',
        'branch' => 'main',
        'token' => 'github_pat_ISI_DI_SINI',
    ],

    // Garam acak untuk statistik dan log (teks bebas, panjang). Jangan diubah setelah dipakai.
    'salt' => 'GANTI-DENGAN-TEKS-ACAK-PANJANG',

    // Folder data (statistik, log, draf). Opsional; bawaan: /home/AKUN/bangunasa-data
    // 'data_dir' => '/home/AKUN/bangunasa-data',
];
