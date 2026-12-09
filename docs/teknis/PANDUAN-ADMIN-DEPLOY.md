# Admin Bangun Asa: pasang, uji, dan amankan

Untuk developer. Panduan editor non-IT ada di [PANDUAN-EDITOR.md](../klien/PANDUAN-EDITOR.md). Deploy situs (FTP, GitHub Actions) ada di [SETUP-CMS-DAN-DEPLOY.md](SETUP-CMS-DAN-DEPLOY.md).

## Cara kerjanya

```
Editor login di bangunasa.com/admin (username + password, tanpa akun GitHub)
   → ubah teks / data → draf tersimpan otomatis di server → klik Terbitkan
   → API PHP (di cPanel) membuat commit ke repo GitHub memakai token yang tersimpan di server
   → GitHub Actions: cek + build → unggah FTP ke cPanel → situs tayang (± 2 menit)
```

- Situs tetap **statis** (Astro): cepat dan aman. Hanya `/admin/api/` yang berjalan sebagai PHP.
- Admin: halaman `src/pages/admin/index.astro` + aplikasi di `src/scripts/admin/`. Kolom yang bisa diedit didefinisikan di
  `src/admin/model.ts`; formulirnya dibangkitkan otomatis dari sana.
- API: `public/admin/api/api.php` (rute `?r=...`), `hit.php` (penerima statistik), pustaka di `lib/`. PHP 7.4+, tanpa framework dan tanpa database.
- Isi situs = file JSON di `src/data/content/`. Teks halaman (hero, tentang, layanan, FAQ, dst.) tersimpan di `copy.json` sebagai
  pasangan `"jalur.teks": nilai` per bahasa dan **ditimpakan ke kamus bawaan** (`src/i18n/id.ts`, `en.ts`) oleh `src/i18n/index.ts`.
  Teks yang tidak pernah diubah tetap dari kamus, jadi `copy.json` kecil dan mudah dibaca di riwayat Git. Jalur atau tipe yang
  tidak cocok diabaikan, sehingga file usang tidak merusak build.
- Fitur: dashboard statistik, pratinjau langsung di situs asli, draf otomatis, riwayat + pulihkan (riwayat commit Git), unggah foto
  (diperkecil dan diubah ke WebP di browser), log aktivitas, ganti password.

## 1. Pasang di server (sekali)

1. **Token GitHub** (fine-grained): GitHub → Settings → Developer settings → Fine-grained tokens. Repository: hanya `Vampstag/bangun_asa`.
   Izin: **Contents: Read and write**, **Actions: Read-only**, **Metadata: Read-only**. Beri masa berlaku, catat tanggal ganti.
2. **Akun dan peran.** Ada dua peran di `users` pada konfigurasi: `owner` (pengelola, akses penuh) dan `klien` (pemilik situs).
   Tampilan klien sengaja ringan supaya perubahan yang rumit tetap lewat pengelola: klien hanya melihat **Ringkasan** (statistik singkat),
   **Proyek**, **Testimoni**, **Kontak dan sosial**, dan **Akun**. Semua teks halaman (termasuk privasi, SEO, 404, identitas), **Pelacakan iklan**,
   **Analitik** lengkap, serta **Riwayat perubahan** dan pemulihan khusus owner. Akun tanpa `role` dianggap klien. Daftar yang dikunci ada di
   [public/admin/api/owner-only.json](../../public/admin/api/owner-only.json), satu sumber untuk menu admin dan pagar di server (`api.php`).
   Ubah daftarnya di sana bila pembagian berubah. Buat satu akun per orang supaya riwayat dan log menyebut siapa yang mengubah.
3. **Hash password** tiap akun, di komputer sendiri:
   ```bash
   npm run admin:password -- "kalimat-password-minimal-10-karakter"
   ```
   Hasilnya `pbkdf2$sha256$…`. Password tidak disimpan di mana pun.
4. **Berkas konfigurasi di luar folder web.** Di cPanel → File Manager, buat folder `bangunasa-private` **di samping** `public_html`
   (bukan di dalamnya), lalu buat `bangunasa-private/admin-config.php` dari contoh di
   [public/admin/api/config.sample.php](../../public/admin/api/config.sample.php): isi `users`, `github.token`, dan `salt` (teks acak panjang).
   Berkas ini tidak ada di repo dan tidak ikut ter-deploy.
5. **PHP**: cPanel → *Select PHP Version* → 7.4 atau lebih baru, ekstensi `curl` aktif (bawaan di hampir semua hosting).
6. **Folder data** (statistik, draf, log) dibuat otomatis di `bangunasa-data` di samping `public_html`. Kalau hosting tidak mengizinkan
   menulis di luar `public_html`, API memakai `public_html/admin/api/data/` yang dilindungi `.htaccess`. Atur manual lewat `data_dir` di konfigurasi.
6. Deploy seperti biasa (push ke `main`). Buka `https://bangunasa.com/admin/` dan masuk.

Serah terima dari situs PHP lama: lihat bagian "Serah terima" di [SETUP-CMS-DAN-DEPLOY.md](SETUP-CMS-DAN-DEPLOY.md). Folder `/admin/` lama harus
dikosongkan sebelum deploy pertama supaya tidak bentrok dengan admin baru.

## 2. Uji di komputer sendiri

Butuh PHP 7.4+ di PATH (mis. `winget install PHP.PHP.8.3`).

```bash
npm run admin:dev   # API PHP di :8787, penyimpanan "local" (menulis langsung ke folder proyek), akun uji dicetak di terminal
npm run dev         # situs di :4321; /admin/api diteruskan ke :8787
```

Buka `http://localhost:4321/admin/`. Di mode lokal tombol **Terbitkan** langsung menulis ke `src/data/content/*.json` (belum di-commit)
dan Astro memuat ulang. Riwayat lokal disimpan di `.dev-admin/data/history/`. Statistik tidak terkumpul saat `npm run dev`.

## 3. Statistik pengunjung

- `src/scripts/hit.ts` mengirim tampilan halaman, klik (WhatsApp, telepon, formulir, peta, sosial), serta lama tinggal dan kedalaman gulir ke `hit.php` lewat `sendBeacon`.
- **Atribusi sumber**: sumber sesi dikenali dari `utm_source`, lalu kode klik iklan (`ttclid`, `fbclid`, `gclid`), lalu referrer, lalu aplikasi pembuka (browser di dalam Instagram/TikTok/Facebook), selain itu "langsung". Parameter `utm_medium` dan `utm_campaign` membentuk tabel Kampanye. Asal ini hanya diingat di memori halaman selama pengunjung berpindah halaman di situs; **tidak ada yang disimpan di browser**, jadi memuat ulang halaman dihitung sesi baru dan tab yang dibuka lewat tautan internal tanpa referrer jatuh ke "Langsung".
- **Tanpa cookie, tanpa menyimpan IP.** Pengunjung unik dihitung dari sidik satu arah (garam + tanggal + IP + browser) yang berganti tiap hari. Isian pribadi (nama, lokasi, isi pesan) tidak pernah dikirim; dari formulir hanya jenis proyek yang dipilih.
- Bot dikenali dari user-agent dan tidak dihitung. Kunjungan dari admin yang sedang masuk juga tidak dihitung.
- Satu berkas JSON per hari di `bangunasa-data/statistik/` (sekitar beberapa KB per hari). Berkas lebih dari 800 hari dihapus otomatis.
- Satuan: *sesi* = halaman pertama sejak situs dibuka; *lead* = klik WhatsApp + telepon + formulir terkirim; *pantulan* = sesi satu halaman tanpa klik. "Pengunjung" = jumlah pengunjung unik per hari selama rentang (orang yang datang di dua hari berbeda dihitung dua kali).
- Batasan: tidak ada lokasi geografis (butuh menyimpan atau mengirim IP), dan lama kunjungan tab yang ditutup paksa bisa tidak terkirim. Ini pelengkap, bukan pengganti, Google Analytics / Pixel iklan (menu **Pelacakan iklan**).
- Format penyimpanan harian ada di `public/admin/api/lib/stats.php` (`ba_stats_empty`); menambah ukuran baru berarti menambah kunci di sana, di `hit.ts`, dan di `src/scripts/admin/analytics.ts`.

### Izin cookie untuk pixel iklan

- `src/data/tracking.ts` membaca ID dari `tracking.json` (hanya di build produksi). Tanpa ID, tidak ada bilah izin dan tidak ada pixel.
- `src/components/Analytics.astro` menulis semua tag Google/TikTok/Meta sebagai `<script type="text/plain" data-consent="…">`, jadi **tidak berjalan dan tidak ada permintaan jaringan** sampai `src/scripts/consent.ts` mengaktifkannya setelah Terima. Pilihan disimpan di `localStorage` (`ba-consent`). Menolak setelah sempat setuju menghapus cookie pelacak dan memuat ulang halaman.
- Bilah: `src/components/Consent.astro` (strip tipis di bawah; kartu di HP). Tombol Terima dan Tolak sengaja sama besar dan sama gayanya. Tautan "Pengaturan cookie" ada di footer (hanya bila ada pixel).
- Halaman: `/privacy` dan `/en/privacy` (`PrivacyPage.astro`, teks di `pages.privacy` pada kamus, editable di admin). `privacy.php` lama dialihkan ke sana oleh `public/.htaccess`.
- Menambah pixel baru: tambahkan tag-nya di `Analytics.astro` dengan pola yang sama (`type="text/plain" data-consent`), sebutkan di teks kebijakan, dan perbarui tanggalnya.
- Ini bukan nasihat hukum. Teks kebijakan adalah rancangan yang menggambarkan perilaku situs; minta pihak yang berwenang meninjaunya.

## 4. Keamanan

- Login: password di-hash PBKDF2-SHA256 (210.000 iterasi), sesi cookie `HttpOnly` + `SameSite=Strict` (+ `Secure` saat HTTPS), kedaluwarsa 8 jam tanpa aktivitas,
  token CSRF di setiap permintaan tulis, pemeriksaan `Origin`, dan kunci sementara 15 menit setelah 6 kali gagal dari satu alamat.
- Token GitHub hanya ada di berkas konfigurasi server. Pastikan `bangunasa-private/` **tidak** di dalam `public_html`. Cabut dan ganti token bila ada kecurigaan.
- Dua peran (lihat langkah 2): server menolak akun klien yang membuka berkas di `files` pada `owner-only.json` (kini `tracking.json` dan `copy.json`),
  riwayat, dan pemulihan. Bila `copy.json` suatu hari dibuka lagi untuk klien, perubahan teks di daftar `copy` tetap ditolak saat terbit
  (dibandingkan dengan isi yang sedang terbit, jadi permintaan buatan sendiri pun ditolak).
- Yang bisa ditulis admin hanya lima berkas JSON di daftar putih (`BaStore::FILES` di `lib/storage.php`) dan foto di `src/assets/uploads/`
  (jenis dan isi gambar diperiksa di server, maks. 5 MB). Tidak ada eksekusi kode dari konten.
- Konten yang merusak situs tidak sampai tayang: GitHub Actions menjalankan `npm run verify` dan **tidak mengunggah** bila gagal.
- Pasang SSL di cPanel lalu aktifkan paksa HTTPS di `public/.htaccess`.
- Aktifkan verifikasi 2 langkah di akun GitHub pemilik repo.

## 5. Menambah kolom atau halaman yang bisa diedit

- **Kolom teks baru**: tambahkan satu baris di `src/admin/model.ts` pada bagian yang sesuai, dengan jalur yang sama seperti di `src/i18n/id.ts`
  (mis. `text('home.hero.tag', 'Label kecil')`). Teks harus sudah ada di kamus `id.ts` dan `en.ts`.
- **Bagian data baru**: buat berkas JSON di `src/data/content/`, daftarkan di `BaStore::FILES` (`lib/storage.php`) dan bila perlu aturan di
  `ba_validate()` (`api.php`), lalu tambahkan `Section` bertipe `data` di `model.ts` dan nama berkas di daftar `FILES` di `src/scripts/admin/main.ts` dan `history.ts`.
- Daftar dengan `fixed: true` tidak bisa ditambah/dihapus (jumlahnya terkait ikon atau foto). Tulis `fixed: false` bila item boleh bertambah.

## 6. Pemecahan masalah

| Gejala | Penyebab umum |
|---|---|
| "Server admin belum aktif" | PHP mati, `api.php` belum ter-deploy, atau (lokal) `npm run admin:dev` belum jalan |
| "Admin belum dikonfigurasi di server" | `admin-config.php` tidak ditemukan di `bangunasa-private/` |
| "GitHub menolak akses" | token kedaluwarsa, repo salah, atau izin Contents/Actions kurang |
| Terbit sukses tapi situs tidak berubah | cek tab **Actions** di GitHub; build gagal (`npm run verify`) atau FTP salah |
| "Isi sudah diubah orang lain" | dua orang menerbitkan berkas yang sama; muat ulang halaman admin lalu ulangi |
| Pratinjau tidak menampilkan teks baru | teks lama di situs berbeda dari versi yang terbit (deploy belum selesai); pratinjau hanya mengganti teks yang cocok |
