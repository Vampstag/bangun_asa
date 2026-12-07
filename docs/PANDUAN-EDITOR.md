# Panduan mengelola isi website (untuk tim konten dan marketing)

Tidak perlu paham pemrograman. Semua dilakukan di browser, lewat **bangunasa.com/admin**.

## Masuk

1. Buka **bangunasa.com/admin** dan masuk dengan nama pengguna dan password dari developer.
2. Ganti password Anda di menu **Akun** (minimal 10 karakter; kalimat panjang yang mudah diingat lebih aman daripada kata rumit).
3. Lupa password: hubungi developer. Setelah 6 kali salah, login terkunci sementara 15 menit.

## Isi menu

- **Ringkasan**: angka utama (pengunjung, halaman dilihat, lead, konversi), grafik, sumber teratas, dan daftar hal yang perlu dilengkapi. Titik hijau di kanan atas berarti situs sudah tayang.
- **Analitik**: statistik lengkap, lihat bagian Analitik di bawah.
- **Halaman**: teks di Beranda, Layanan, Tentang Kami, Halaman Proyek, Kontak dan formulir, serta judul dan deskripsi untuk Google.
- **Data**: Proyek, Testimoni, Kontak dan sosial, Kalkulator, Pelacakan iklan.
- **Riwayat perubahan**: semua penerbitan sebelumnya, bisa dipulihkan.
- **Akun**: ganti password dan keluar.

## Mengubah teks

1. Pilih halaman di menu kiri (mis. **Beranda**), lalu buka bagian yang ingin diubah.
2. Tersedia dua tab bahasa, **Indonesia** dan **English**. Kalau tidak diubah, teks bawaan yang dipakai.
3. Titik merah di samping nama kolom berarti kolom itu sudah Anda ubah. Klik **Kembalikan** untuk memakai teks bawaan lagi.
4. Untuk judul bertingkat, tekan **Enter** untuk pindah baris.
   Di halaman **Tentang Kami**, kata yang diapit tanda bintang, mis. `*ruang hidup*`, akan tampil tebal dan merah sebagai sorotan.
5. Daftar (FAQ, misi, dan sebagainya): klik satu butir untuk membuka isinya. Tombol panah mengubah urutan, tombol tempat sampah menghapus, dan **Tambah** menambah butir baru. Beberapa daftar jumlahnya tetap karena terkait ikon atau foto.

## Pratinjau, draf, dan menerbitkan

- Pekerjaan Anda **tersimpan otomatis sebagai draf** beberapa detik setelah berhenti mengetik. Tulisan di bagian atas layar menunjukkan statusnya. Menutup browser tidak menghilangkan draf.
- **Pratinjau** menampilkan situs yang sesungguhnya dengan teks baru Anda, dalam ukuran HP atau desktop. Ini hanya tampilan sementara; pengunjung belum melihatnya.
- **Terbitkan** menayangkan perubahan. Situs butuh sekitar **2 menit** untuk diperbarui, dan status di Ringkasan berubah dari "Sedang diterbitkan" ke "Tayang". Muat ulang situs setelah itu.
- **Buang perubahan** mengembalikan semuanya ke versi yang sedang tayang.
- Perubahan teks halaman diterbitkan **sekaligus untuk semua halaman** (titik merah di menu kiri menunjukkan halaman mana yang berubah).
- Kolom bertanda merah berarti isiannya belum benar (mis. format nomor). Tombol Terbitkan menolak sampai diperbaiki.

## Kalau salah: pulihkan versi lama

Menu **Riwayat perubahan** → pilih jenis isi → **Pulihkan** pada versi yang diinginkan. Pemulihan juga tercatat, jadi bisa dibatalkan lagi.

## Menambah testimoni


1. Menu **Testimoni** → **Tambah testimoni**.
2. Isi **Nama** dan **Isi testimoni (Indonesia)**. Ejaan boleh dirapikan, tapi isi jangan diubah. Versi Inggris dan foto boleh dikosongkan.
3. **Terbitkan**.

Aturan penting:

- Hanya masukkan testimoni **asli**, dan pastikan pengirimnya setuju **namanya** (dan **fotonya**, kalau dipasang) ditampilkan. Tulis nama klien dengan sapaan, mis. Pak Resa atau Bu Bertha.
- Yang tampil di situs maksimal **8 testimoni teratas**. Taruh yang terbaik di paling atas.

## Foto serah terima dan bagian beranda yang tidak bisa diganti fotonya

Testimoni di situs tampil sebagai teks dan nama klien, tanpa foto. Foto serah terima dikumpulkan terpisah di bagian **Bukti serah terima** (beranda, tepat di bawah testimoni, dan halaman Proyek).
Teksnya diedit di menu **Beranda** → **Bukti serah terima**, tetapi fotonya tetap dan hanya bisa diganti lewat pengembang (berkas di `src/assets/proof/`).
Hal yang sama berlaku untuk empat rumah hasil bangun di **Karya terpilih** (judulnya bisa diubah, fotonya tidak).
Kolom **Foto dokumentasi** di menu Testimoni masih ada, tetapi dianjurkan dikosongkan. Bila diisi, pakai hanya foto asli klien itu dan yang orang di dalamnya sudah mengizinkan; jangan pakai foto stok atau foto orang lain.

## Menambah atau mengubah proyek

1. Menu **Proyek** → **Tambah proyek**.
2. **Pilih foto** → **Unggah foto baru** (JPG, PNG, atau WebP). Foto diperkecil otomatis sebelum diunggah. Foto tampak depan yang terang dan tegak (potret) paling bagus.
3. Isi **judul** dan **jenis dan lokasi** (mis. "Pembangunan baru · Tuban").
4. **Deskripsi foto** pendek (mis. "Rumah dua lantai dengan aksen oranye") membantu Google dan pengguna tunanetra.
5. Pakai foto proyek sendiri, atau yang sudah diizinkan pemiliknya.
6. Isi **luas denah** (lebar dan panjang, dalam meter), **mulai** dan **selesai** (format tahun-bulan, mis. 2026-03), dan **penjelasan proyek** dua atau tiga kalimat. Tulis apa yang benar-benar terlihat di foto.
7. Di **Foto pengerjaan (tambahan)**, tambahkan beberapa foto lain beserta keterangan singkatnya. Makin lengkap, makin kredibel. Jangan pakai foto yang memperlihatkan wajah klien tanpa izin atau foto bertanda air.
8. Tiap proyek otomatis punya halaman rincian sendiri (foto besar, penjelasan, tombol WhatsApp). Pengunjung membukanya dengan menyentuh kartu proyek di mana saja, baik di beranda maupun di halaman Proyek. Tulis nama klien di judul (mis. "Rumah Bu Lintang"), dan pastikan klien setuju. Urutan di situs otomatis dari yang terbaru berdasarkan bulan selesai; pengunjung bisa mengganti urutannya dan menyaring menurut jenis, kota, dan luas denah.
9. Proyek baru langsung muncul di halaman Proyek, dan yang teratas di daftar ikut tampil di slider beranda. Pindahkan ke atas bila ingin ditonjolkan.

## Mengganti nomor CS, alamat, peta, Instagram, TikTok

Menu **Kontak dan sosial**. Berubah di seluruh situs sekaligus: header, menu, footer, tombol WhatsApp, dan formulir. Tulis nomor seperti biasa (mis. `0851 3851 6234`).

- **Menambah nomor CS:** di daftar **Nomor customer service**, klik **Tambah nomor**, isi nama (mis. CS Assa) dan nomornya, lalu nyalakan **Aktif menerima chat**. Jumlahnya tidak dibatasi; pembagian giliran otomatis ikut menyesuaikan.
- **Memperbarui titik peta:** di bagian **Peta lokasi**, isi **Titik peta** (di Google Maps klik kanan pada lokasi, lalu klik angka koordinat paling atas untuk menyalinnya) dan **Tautan profil Google Maps**. Peta di footer, tombol petunjuk arah, dan data Google ikut berubah.

### Sistem giliran WhatsApp

- **Giliran otomatis** (bawaan): pengunjung cukup sekali ketuk. Tiap pengunjung baru mendapat satu CS secara acak merata, dan tetap ke CS yang sama selama 30 hari. Tombol Telepon, formulir penawaran, dan kalkulator mengikuti CS yang sama.
- **Pengunjung memilih sendiri**: tombol membuka daftar CS.
- **Aktif menerima chat** (per nomor): matikan saat CS cuti, nyalakan lagi saat masuk. Nomor nonaktif tidak tampil dan tidak mendapat giliran. Minimal satu nomor harus aktif.
- Daftar CS di menu dan footer selalu mengarah ke orang yang namanya diketuk.

Pembagiannya **rata secara rata-rata**, bukan bergantian ketat satu-satu. Dengan sedikit pengunjung, jumlah chat tiap CS bisa berbeda; makin banyak pengunjung, makin seimbang. Di Ringkasan, panel **Chat WhatsApp per CS** menunjukkan pembagian yang sebenarnya.

## Analitik

Menu **Analitik** menjawab: dari mana pengunjung datang, halaman apa yang mereka buka, berapa yang menjadi **lead**, dan kapan paling ramai. Pilih rentang 7, 14, 30, atau 90 hari; semua angka dibandingkan dengan periode sebelumnya yang sama panjang. **Ekspor CSV** mengunduh datanya untuk dibuka di Excel.

- **Temuan**: beberapa kalimat fakta otomatis (sumber terbanyak, sumber dengan konversi tertinggi, jam paling ramai).
- **Lead** = klik WhatsApp + klik telepon + formulir terkirim. **Konversi** = persen sesi yang menghasilkan lead. **Sesi** = satu kali datang ke situs. **Pantulan** = sesi yang hanya membuka satu halaman tanpa klik apa pun.
- **Sumber lalu lintas**: Instagram, TikTok, Google, Facebook, WhatsApp, Langsung, dan lainnya, lengkap dengan lead dan konversi tiap sumber. Pengunjung yang membuka tautan dari dalam aplikasi Instagram atau TikTok juga dikenali.
- **Kampanye dan pembuat tautan**: supaya iklan bisa dibandingkan, pakai tautan dari panel **Buat tautan kampanye** (pilih sumber, jenis, dan nama kampanye, lalu salin) di iklan atau postingan. Tabel **Kampanye** lalu menunjukkan sesi dan lead tiap kampanye. Tautan tanpa itu tetap tercatat, hanya tanpa nama kampanye.
- **Halaman** dan **Halaman masuk**: halaman yang paling dibuka, lama membaca, seberapa jauh digulir, dan halaman pertama mana yang paling sering berujung lead.
- **Waktu paling ramai**: peta hari dan jam, berguna untuk memilih jam unggah dan jadwal iklan.
- Perangkat, browser, bahasa, tombol WhatsApp yang dipakai, chat per CS, dan jenis proyek di formulir.

Dihitung langsung oleh situs ini, tanpa cookie dan tanpa menyimpan alamat IP. Kunjungan dari admin yang sedang masuk dan dari robot tidak dihitung. "Pengunjung" adalah pengunjung unik per hari; orang yang datang di dua hari berbeda terhitung dua. Data baru muncul setelah situs baru tayang, dan angka kecil (di bawah sekitar 30 sesi) belum bisa dipakai untuk menyimpulkan apa-apa.

## Pelacakan iklan

Menu **Pelacakan iklan**: isi ID yang dipakai, yang lain boleh kosong (**Google Analytics 4**, **TikTok Pixel**, **Meta Pixel**). Hanya berjalan di situs live.

| Kejadian | Kapan tercatat | TikTok / Meta |
| --- | --- | --- |
| `whatsapp_click` | tombol atau tautan WhatsApp diketuk | Contact |
| `phone_click` | tombol Telepon atau nomor diketuk | Contact |
| `form_submit` | formulir penawaran dikirim | SubmitForm / Lead |
| `calculator_use` | kalkulator mulai dipakai | hanya GA4 |
| `social_click`, `directions_click` | Instagram, TikTok, atau peta diketuk | hanya GA4 |

Tiap kejadian membawa `placement` (posisi tombol, mis. `hero`, `bilah_bawah_hp`, `footer`) dan, untuk WhatsApp, nama CS. Di GA4, daftarkan `placement` dan `cs` sebagai *custom dimension*; `generate_lead` bisa ditandai sebagai konversi. Nama, lokasi, dan isi pesan pengunjung **tidak** dikirim. Pixel ini memasang cookie pihak ketiga, jadi situs memintakan izin dulu (lihat bagian di bawah).

## Kebijakan privasi dan izin cookie

- Situs sudah punya halaman **Kebijakan Privasi** (`/privacy`, tautannya di footer). Teksnya bisa diedit di menu **Kebijakan privasi**. Isinya menjelaskan apa yang benar-benar dilakukan situs; **ubah dan perbarui tanggalnya bila Anda menambah alat pelacak baru atau cara kerja situs berubah**, dan sebaiknya minta pihak yang paham hukum memeriksanya sebelum iklan berjalan.
- **Bilah izin cookie** hanya muncul bila ada ID pixel yang diisi di menu **Pelacakan iklan**. Pixel Google, TikTok, dan Meta **baru dimuat setelah pengunjung menekan Terima**; bila menolak, tidak ada yang dimuat. Pengunjung bisa mengubah pilihannya lewat tautan **Pengaturan cookie** di footer.
- Kalau semua kolom pixel dikosongkan, bilahnya tidak muncul sama sekali. Statistik di menu **Analitik** tidak memakai cookie, jadi tidak butuh izin dan tetap berjalan.
- Konsekuensinya: pengunjung yang menolak (atau belum memilih) tidak terhitung di Google Analytics, TikTok, dan Meta, jadi angka di sana akan lebih kecil dari **Analitik** di admin. Itu normal.

## Tarif kalkulator estimasi

Menu **Kalkulator** berisi harga rumah baru per m² di Tuban (standar, menengah, premium), faktor renovasi total, lebar kisaran, koefisien jumlah lantai, daftar daerah beserta indeks biaya BPS, porsi komponen untuk renovasi sebagian, dan rumus durasi. **Angka awalnya hasil riset harga pasar, bukan tarif Bangun Asa.** Cocokkan dulu dengan proyek yang sudah selesai (caranya di [DASAR-KALKULATOR.md](DASAR-KALKULATOR.md)), lalu aktifkan **Tarif sudah dikonfirmasi tim** dan terbitkan. Selama belum aktif, kalkulator tidak tampil di menu dan beranda. Ringkasan akan mengingatkan selama masih belum dikonfirmasi.

- **Tiap 3 bulan:** cek harga per m², lalu ganti **Bulan data harga**.
- **Tiap Oktober:** perbarui indeks daerah dari publikasi BPS terbaru. Semua daerah, termasuk Tuban, harus dari tahun yang sama.

## Yang tidak bisa diubah dari admin

Nama dan jabatan tim (ada di dalam foto tim), tata letak, warna, animasi, dan fitur situs diubah oleh developer. Hubungi developer.

## Kalau ada yang aneh

- Jangan menghapus nomor CS sampai kosong (minimal satu nomor harus ada dan aktif).
- Jangan menaruh foto orang tanpa izin, dan jangan menyalin testimoni dari tempat lain tanpa sepengetahuan penulisnya.
- Bila situs tidak berubah setelah 10 menit, atau status berwarna merah ("Penerbitan gagal"), hubungi developer.
