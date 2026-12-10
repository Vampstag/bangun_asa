# Acuan brand dan copy (dari `docs/sumber-klien/brief-isi-website.pdf`)

Ringkasan brief dari klien (4 halaman) yang jadi **acuan utama** gaya copy, isi informasi, dan cerita merek. File aslinya ada di
akar proyek (tidak ikut ke GitHub, lihat `.gitignore`). Bila isi situs dan brief berbeda, brief yang menang kecuali klien memutuskan lain.
Analisis dibuat 29 November 2026; dibandingkan dengan `src/i18n/id.ts` dan data situs pada tanggal itu.

## 0. Revisi klien (1 Desember 2026), menggantikan brief bila berbeda

- **Wilayah layanan hanya Jawa Timur dan Jawa Tengah.** Jawa Barat dan "Pulau Jawa" dihapus dari seluruh teks, angka ("2 wilayah"), FAQ, dan data Google.
- **Urutan beranda:** hero, lalu **Enam Alasan Memilih Bangun Asa** (pembeda utama, `home/Why.astro`), baru bagian lain. **Legalitas dipindah ke paling bawah**
  (di atas footer) karena SK Kemenkum baru terbit 2026.
- **Testimoni berbentuk slider horizontal**, bukan deret panjang ke bawah. Yang memiliki foto (dokumentasi nyata) didahulukan.
- **Nada kalimat:** frasa "bisa Anda cek sendiri" dan "hasil kerja yang bisa Anda lihat sendiri" diganti menjadi "Transparansi dokumen legalitas yang dapat Anda
  tinjau kapan saja" dan "Lihat rekam jejak proyek yang telah kami selesaikan". Hindari nada yang terkesan menantang.
- **Visual:** tanpa foto atau video stok bermodel asing atau bernuansa kebarat-baratan. Video hero memakai hanya rekaman lapangan (klip tangan di meja gambar,
  cetak biru berwatermark, dan tumpukan kayu sudah dibuang). Foto stok arsitektur `img/p2.webp` dihapus.
- **Slot pembaruan data (menunggu suplai tim, Mbak Nana):** proyek terbaru termasuk rumah Bu Lintang (admin, Proyek), titik peta (admin, Kontak dan sosial, "Peta lokasi"),
  dan nomor CS tambahan (admin, Kontak dan sosial). Lihat `docs/klien/PANDUAN-EDITOR.md`.
- **Dipertahankan:** tautan media sosial, video TikTok, dan semua tombol rujukan penawaran (CTA).

### Portofolio (7 Desember 2026)

Sumber foto adalah folder `docs/sumber-klien/portofolio-mentah/` (5 GB, **tidak ikut ke GitHub**, ada di `.gitignore`; isinya juga memuat bukti pembayaran
dan gambar kerja klien). Satu folder per klien. Daftar proyek di `src/data/content/projects.json` memakai 11 klien, satu foto sampul 4:5 per proyek
(`src/assets/uploads/<nama>-<kota>.webp`, dipangkas supaya watermark alamat dari kamera lapangan tidak tampil). **Nama klien ditampilkan langsung dengan sapaan**
(Rumah Bu Lintang), mengikuti dokumen Client's Journey. Ukuran diambil dari denah lantai 1 pada gambar kerja (lebar x panjang keseluruhan, termasuk teras dan carport),
waktu pengerjaan dari tanggal foto lapangan paling awal dan paling akhir.

| Inisial | Kota | Jenis | Denah (m) | Pengerjaan | Catatan |
| --- | --- | --- | --- | --- | --- |
| Bu Lintang | Malang | Baru | 6,5 × 10,5 | Mar–Okt 2026 | Proyek terbaru yang diminta klien; dua lantai; foto saat finishing fasad |
| Bu Nuvita | Lamongan | Baru | 6 × 12 | Agu–Sep 2026 | Fasad depan sudah jadi |
| Pak Khoerul | Tuban | Baru | 9 × 8,75 | Jul–Okt 2026 | Rumah jadi, dipegang berdampingan dengan gambar fasad |
| Pak Yoga | Tuban | Baru | 7,5 × 15,5 | Jan–Okt 2026 | Dua lantai; folder serah terima (STB) bertanggal 4 Okt 2026. Foto bertanggal Des 2026 di folder "Pak Yoga 2" adalah foto susulan |
| Pak Arma | Tuban | Renovasi | 12,2 × 9,2 | Apr–Jul 2026 | Denah tidak persegi, diambil ukuran terluas |
| Pak Ahsan | Tuban | Baru | belum ada gambar | Jul–Sep 2026 | Tahap plesteran dan cat |
| Pak Edy | Bojonegoro | Renovasi | 10 × 14 | Mei–Sep 2026 | Ukuran termasuk bagian lama (eksisting) |
| Pak Suwarno | Tuban | Renovasi | 5,2 × 12,3 | Jul–Des 2026 | Dua lantai |
| Bu Riyanti | Tuban | Renovasi | 5,5 × 18 | Jul–Okt 2026 | Lantai atas baru |
| Bu Bertha | Gresik | Baru | belum pasti | Nov 2025–Mar 2026 | Peletakan batu pertama 29 Nov–1 Des 2025 (dari data EXIF; tanggal file di folder itu menyesatkan karena hasil salinan Juli 2026). Hanya ada gambar lama; foto terakhir 2 Mar 2026 di tahap rangka atap |
| Pak Dadang | Tuban | Renovasi | 6 × 12 | Apr–Mei 2026 | Gambar kerja memakai kop proyek lain (Ahsana), ukuran dari denah itu |

Tidak masuk daftar proyek: **Bu Iis (Kuningan)** (tampil sebagai kartu "Hasil bangun"), **Pak Resa (Tuban)** karena baru ada render 3D, dan
**Bu Mur (Tuban)** karena tidak ada foto. Jenis proyek (baru atau renovasi) disimpulkan dari foto dan nama gambar kerja, jadi perlu dikonfirmasi tim.
Sebagian besar foto masih tahap pengerjaan; ganti dengan foto serah terima saat tersedia (folder "Serah Terima Bangunan" berisi foto yang memperlihatkan wajah klien,
jadi perlu izin dulu sebelum tayang).

**Revisi klien 10 Desember 2026:** testimoni Pak Yopi dihapus atas permintaan klien, dan enam testimoni baru dari `Testimoni Klien.docx` dipasang (Pak Alif Lamongan, Bu Riyanti, Pak Ahsan, Pak Arma, Pak Edy, Pak Dadang), Testimoni Bu Iis (Kuningan) ikut dipasang atas keputusan pemilik situs, total 14. Klaim "lebih dari 10 tahun" adalah pengalaman tim; perusahaan berdiri 2024. Struktur tim dicocokkan dengan bagan baru (`IMG_6955.PNG`): 14 nama sama. Empat kartu fasad "Hasil bangun" diberi nama pemilik: tosca = Pak Efendi (Tuban), abu-oranye = Pak Handik (Blora), atap pelana = Bu Iis (Kuningan, 6 × 12,8 m, Apr sampai Jul 2026), coklat = Pak Resa (Tuban, 6 × 8 m, serah terima Feb 2026). Ukuran dan waktu Pak Efendi dan Pak Handik belum ada datanya.

Testimoni di beranda diambil dari dokumen resmi "Client's Journey" (halaman "10+ Tahun Pengalaman"): delapan testimoni, ditulis dengan nama klien dan kota seperti di dokumen itu.
Testimoni tampil tanpa foto. Foto serah terima dikumpulkan terpisah di bawah slider testimoni (bagian "Lebih dari 200 Rumah Telah Kami Serahterimakan") sebagai bukti, juga di halaman Proyek. Di halaman Proyek ada bagian
"Lebih dari 200 rumah telah kami serahterimakan" dengan foto hasil bangun dan serah terima dari halaman Portofolio dokumen yang sama; foto serah terima
memperlihatkan wajah pemilik rumah, jadi pastikan izinnya sudah ada. Tiga rumah di foto "Hasil bangun" bukan dari 11 proyek di daftar.

Dari konfirmasi klien, foto serah terima di dokumen itu: baju hijau Bu Bertha, bapak berbaju putih Pak Resa (istrinya berbaju oranye adalah proyek kedua),
Bu Murkati, Pak Edy, Pak Dadang, Bu Indah, dan Bu Iis (foto dengan mobil oranye, tidak ditampilkan). Foto Bu Bertha dan Pak Resa dipakai di bawah testimoni mereka.
Karya terpilih di beranda hanya menampilkan proyek yang diberi centang "Tampil di beranda" di admin (foto utama rumah jadi yang estetis): Bu Lintang dan Pak Yoga, ditambah empat rumah dari "Portofolio Hasil Bangun" (diatur di `home.work.showcase`)

Situs sengaja tidak menandai proyek sebagai selesai atau masih berjalan. Bukti yang ada hanya foto dan penjelasan; folder serah terima (STB) hanya ada untuk
Pak Yoga, Pak Edy, Pak Suwarno, serta pintasan STB untuk Pak Khoerul, Pak Ahsan, dan Bu Riyanti Urutan di situs otomatis dari yang terbaru (bulan terakhir, lalu bulan mulai).
Bulan di tabel diambil dari tanggal di nama file, data EXIF, dan nama folder pekan, bukan dari tanggal ubah file (sering berupa waktu salin).

Setiap proyek punya 5 sampai 8 foto pengerjaan (foto utama ditambah galeri, keterangan singkat per foto) dan penjelasan dua kalimat di halaman rincian
`/projects/<alamat>`. Foto yang berwatermark alamat klien, dan foto yang memperlihatkan wajah klien, sengaja tidak dipakai. Penjelasan hanya menyebut
pekerjaan yang terlihat di foto; tim perlu memeriksanya sebelum tayang.

## 1. Isi brief

- **Tentang:** perusahaan jasa konstruksi dengan keyakinan "setiap bangunan memiliki cerita". Rumah = tempat keluarga bertumbuh, kantor = ruang
  lahirnya ide, bangunan komersial = awal berkembangnya usaha. Membangun = menghadirkan ruang hidup untuk membangun harapan dan masa depan.
  Berpengalaman lebih dari 10 tahun, dipercaya menangani **lebih dari 200 proyek dan klien** (rumah tinggal, renovasi, komersial). Sistem kerja
  terukur, komunikasi terbuka, standar kualitas konsisten, mitra terpercaya dari perencanaan sampai bangunan siap digunakan.
- **Visi dan misi:** dua kalimat visi dan empat butir misi (sudah identik di situs).
- **Tagline:** **"Membangun Asa Menjadi Nyata"**, dengan tautan "Tagline Corporate Identity" di Google Drive.
- **Enam alasan memilih:** (1) Transparan di Setiap Proses, (2) Fleksibel Menyesuaikan Anggaran, (3) Kualitas yang Dapat Dipertanggungjawabkan,
  (4) Tim Profesional yang Terintegrasi (arsitek, estimator, pengawas lapangan, tenaga konstruksi), (5) Jangkauan Proyek yang Luas (mayoritas Jawa Timur,
  juga Jawa Tengah; **Jawa Barat dihapus sesuai revisi klien**), (6) Dipercaya oleh 200+ Klien (sejak berdiri 2024).
- **Dua layanan:** (1) Pembangunan Unit Baru (rumah tinggal, ruko, kantor, gudang, kafe, restoran, komersial lainnya); (2) Jasa Renovasi (rumah
  tinggal dan komersial, **sebagian maupun total**).
- **Legalitas:** PT BANGUN ASA KONSTRUKSI · NIB 1106260081441 · AHU-A095587.AH.01.30.Tahun 2026.
- **Kontak:** CS Nana 0851 3851 6234, CS Eka 0878 5672 7642, CS Vanda 0851 9625 0151 (ditambahkan lewat revisi 10 Desember 2026) · Head Office: Perum Bale Agung Latsari No B3, Kec Tuban, Kab Tuban, Jawa Timur 62310 ·
  **Office: Jl Merdeka Selatan No 5, Kauman, Kec Klojen, Kota Malang 65119** · Instagram dan TikTok @bangun_asa.
- **Tautan yang disebut tapi belum terbaca** (Drive dan Canva): "Tagline Corporate Identity" dan "Portofolio Tim". Butuh akses untuk membukanya.

## 2. Gaya copy brief

- **Suara:** formal-hangat, bahasa baku, orang pertama jamak ("kami"), menyebut pelanggan **"klien"** (bukan "Anda"). Yakin tapi tidak menjual keras:
  tidak ada janji harga, diskon, atau "gratis".
- **Kosakata inti:** profesional, transparan, bertanggung jawab / dapat dipertanggungjawabkan, terukur, terkoordinasi, kokoh, rapi, fungsional,
  bernilai jangka panjang, mitra terpercaya, ruang hidup, harapan, masa depan.
- **Pola paragraf:** keyakinan ("kami percaya ...") → bagaimana dikerjakan → manfaat bagi klien. 3 sampai 4 kalimat, kalimat panjang dengan koma.
- **Pola judul:** frasa nominal pendek yang menyebut manfaat ("Transparan di Setiap Proses"), bukan kalimat ajakan.
- **Tema merek:** *asa* (harapan) menjadi *nyata*; bangunan sebagai wadah cerita dan masa depan orang; kejujuran dan keterbukaan sebagai fondasi hubungan jangka panjang.
- **Larangan diksi (permintaan user, 29 Nov 2026):** jangan memakai kata atau tanda yang identik dengan tulisan AI: "sekadar", "bukan hanya", "tidak hanya ... tetapi", "not just", "more than just", em dash, dan sejenisnya. Brief klien sendiri memuat beberapa pola itu; di situs ide dan faktanya dipertahankan tetapi redaksinya ditulis ulang (mis. "bukan sekadar mendirikan struktur, tetapi menghadirkan ruang hidup" menjadi "kami membangun untuk menghadirkan ruang hidup ... Struktur adalah sarananya").
- **Catatan:** copy situs saat ini lebih percakapan dan memakai "Anda" di ajakan (mis. "Anda baru melangkah kalau sudah yakin"). Itu pilihan
  yang masuk akal untuk tombol dan ajakan, tapi paragraf cerita, visi, dan alasan sebaiknya mengikuti suara brief di atas.

## 3. Yang sudah sesuai

Visi dan misi (kata per kata) · dua paragraf pertama cerita · legalitas (nama PT, NIB, AHU) · nomor CS Nana dan Eka · alamat Head Office ·
Instagram dan TikTok · wilayah kerja (Jatim mayoritas, Jateng; Jabar dihapus sesuai revisi) · "sejak 2024".

## 4. Selisih antara brief dan situs

**Status: sudah diselaraskan dengan brief pada 29 November 2026** (semua baris di tabel di bawah). Tabel dipertahankan sebagai catatan apa yang berubah.
Yang masih terbuka ada di bagian 4a.

| # | Brief | Situs sekarang | Usulan |
|---|---|---|---|
| 1 | Tagline **"Membangun** Asa Menjadi Nyata" | **"Mewujudkan** Asa Menjadi Nyata" (judul hero, slogan, meta, footer) | Samakan dengan brief, atau konfirmasi ke klien bahwa "Mewujudkan" disengaja. Cek juga file Tagline Corporate Identity di Drive |
| 2 | "**200+ proyek dan klien**" (rumah, renovasi, komersial) | "**200+ unit rumah**" (alasan #2, deskripsi Google, angka beranda "Rumah yang sudah dibangun") | Ganti ke "proyek" atau "klien". "Unit rumah" mengklaim lebih sempit dan berbeda dari brief |
| 3 | "Berpengalaman lebih dari 10 tahun" dan "sejak berdiri 2024" | "tim berpengalaman 10+ tahun" dan "berdiri sejak 2024" | Brief menempelkan 10 tahun ke perusahaan sementara berdiri 2024. Tanyakan klien rumusan yang konsisten (mis. "didirikan 2024 oleh tim berpengalaman lebih dari 10 tahun") |
| 4 | **2 layanan**: Unit Baru, Jasa Renovasi (sebagian atau total). Komersial termasuk di dalamnya | **4 kartu**: Unit Baru, Renovasi, Renovasi Total, Bangunan Komersial (juga 4 model 3D) | Ringkas jadi 2 layanan seperti brief, atau pertahankan 4 sebagai rincian di bawah 2 layanan |
| 5 | **6 alasan** (judul di atas) | **5 alasan**: Biaya Jelas sejak Awal · Pengalaman Nyata 200+ Unit Rumah · Komunikasi yang Cepat dan Jelas · Kualitas yang Bisa Dipertanggungjawabkan · Dokumentasi Lengkap | Ganti ke 6 alasan brief. "Komunikasi cepat" dan "Dokumentasi lengkap" tidak ada di brief. Perlu 1 ikon baru (ikon dipetakan per urutan) |
| 6 | **Kantor kedua di Malang** (Jl Merdeka Selatan No 5, Kauman, Klojen, 65119) | Hanya Tuban (footer, kontak, data Google) | Tambah di footer, bagian kontak, dan data terstruktur Google (dua lokasi); sebut Head Office dan Office |
| 7 | Cerita **4 paragraf** (dua terakhir: pengalaman 10 tahun dan 200 proyek, lalu sistem kerja terukur dan mitra terpercaya) | 2 paragraf | Tambah dua paragraf yang hilang di halaman Tentang |
| 8 | "Alasan 2: fleksibel menyesuaikan anggaran" | Ada di FAQ ("anggaran bisa kami sesuaikan") tapi bukan alasan tersendiri | Naikkan jadi salah satu alasan (bagian dari #5) |

### 4a. Yang masih terbuka

- **"10 tahun" dan "berdiri 2024"** dipakai persis seperti di brief (paragraf cerita ke-3 dan alasan ke-6), jadi kontradiksi kecilnya ikut terbawa. Rumusan di deskripsi Google dan beranda sengaja memakai "dipercaya 200+ klien" tanpa menyebut 10 tahun. Minta klien menentukan rumusan resminya.
- **Tautan Drive dan Canva** di brief (Tagline Corporate Identity, Portofolio Tim) belum terbaca.
- **Model 3D "renovasi total" dan "bangunan komersial"** masih ada di kode (`src/scripts/models`) tapi tidak dipakai lagi, karena layanan tinggal dua.
- **Suara copy** baru diselaraskan di bagian yang punya teks langsung di brief (hero, pengantar, alasan, layanan, cerita, wilayah). Bagian lain (FAQ, ajakan, proses) masih memakai "Anda" dan nada percakapan.

## 5. Ada di situs tapi tidak ada di brief

Pastikan masih berlaku dan asalnya jelas (kemungkinan dari situs lama atau dokumen klien lain): konsultasi dan survei gratis · masa garansi (retensi) ·
proses delapan langkah (Client's Journey, "Proses Mudah untuk Mewujudkan Hunian Impian") · RAB · daftar kota (Lamongan, Gresik, Bojonegoro, Surabaya, Kediri, Malang) · sertifikat tenaga ahli · sembilan nama tim.

## 6. Cara memakai dokumen ini

- Menulis atau mengubah copy: ikuti bagian 2 (suara, kosakata, pola), dan ambil fakta dari bagian 1.
- Ada fakta baru dari klien: perbarui dokumen ini dulu, baru situsnya.
- Teks situs ada di `src/i18n/id.ts` dan `en.ts`, sebagian besar bisa diedit lewat admin (menu Halaman).
