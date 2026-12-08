/**
 * Kamus bahasa Indonesia (bahasa utama). SEMUA teks yang tampil di situs ada di sini dan di en.ts.
 * en.ts diketik sebagai `Dict`, jadi build gagal bila ada teks yang belum diterjemahkan.
 *
 * Sumber isi: situs lama bangunasa.com (beranda, Tentang Kami, Testimoni).
 */
export const id = {
  lang: 'id',
  ogLocale: 'id_ID',
  meta: {
    tagline: 'Jasa Konstruksi di Tuban dan Malang',
    slogan: 'Membangun Asa Menjadi Nyata',
    description:
      'Jasa pembangunan unit baru dan renovasi, dari rumah tinggal hingga bangunan komersial, di Tuban dan Malang, Jawa Timur. Dipercaya 200+ klien, proses transparan.',
    areaServed: ['Jawa Timur', 'Jawa Tengah'],
  },
  nav: [
    { label: 'Beranda', href: '/' },
    { label: 'Proyek', href: '/projects' },
    { label: 'Layanan', href: '/services' },
    { label: 'Hitung Biaya', href: '/calculator' },
    { label: 'Tentang Kami', href: '/about' },
  ],
  navCta: { label: 'Konsultasi Gratis', href: '/#kontak' },
  ui: {
    home: 'beranda',
    skip: 'Lewati ke isi halaman',
    mainNav: 'Utama',
    menuOpen: 'Buka menu',
    menuClose: 'Tutup menu',
    chooseCs: 'Pilih admin yang mau Anda chat',
    swipe: 'Geser untuk melihat lainnya',
    swipePrev: 'Sebelumnya',
    swipeNext: 'Berikutnya',
    menuText: 'Menu',
    scrollDown: 'Geser ke bawah',
    menuCloseText: 'Tutup',
    menuContact: 'Kontak',
    language: 'Bahasa',
    quickContact: 'Kontak cepat',
    chatWhatsApp: 'Chat WhatsApp',
    chatWhatsAppAria: 'Chat lewat WhatsApp',
    backToTop: 'Kembali ke atas ↑',
    step: 'Langkah',
    viewAllProjects: 'Lihat semua proyek',
    moreAbout: 'Selengkapnya tentang kami',
    model: {
      process: [
        'Lahan dan batas tapak',
        'Patok dan bouwplank (papan acuan)',
        'Denah ditandai di tanah',
        'Pondasi footplat dan sloof',
        'Kolom, dinding bata, ring balok, kuda-kuda, dan atap',
        'Kusen, kaca, pintu, dan plesteran',
        'Cat akhir, jalan setapak, pagar, dan taman',
      ],
      new: ['Pondasi dan sloof', 'Dinding bata, lalu kolom dan ring balok', 'Kuda-kuda dan atap', 'Finishing dan cat'],
      renovation: ['Rumah lama', 'Perancah dipasang', 'Tambah ruang dan ganti atap', 'Cat baru dan finishing'],
      total: [
        'Bangunan lama',
        'Dibongkar, struktur dipertahankan',
        'Denah dan dinding baru',
        'Atap baru dan finishing',
      ],
      commercial: [
        'Pondasi dan struktur beton',
        'Dinding dan fasad kaca',
        'Kanopi, balkon, teras, dan papan nama',
        'Atap, parkir, dan lingkungan',
      ],
    },
    modelViews: {
      label: 'Lihat lapisan bangunan',
      follow: 'Ikuti langkah',
      structure: 'Struktur',
      mep: 'Instalasi',
      plan: 'Denah 3D',
      water: 'Air bersih',
      waste: 'Air kotor',
      power: 'Listrik',
    },
    sideNav: 'Navigasi halaman',
    side: {
      top: 'Beranda',
      karya: 'Karya',
      layanan: 'Layanan',
      testimoni: 'Testimoni',
      bukti: 'Serah terima',
      sosial: 'Media sosial',
      proses: 'Proses',
      tim: 'Tim',
      hitung: 'Kalkulator',
      kalkulator: 'Kalkulator',
      catatan: 'Cara membaca',
      dasar: 'Dasar hitungan',
      faq: 'FAQ',
      kontak: 'Kontak',
      proyek: 'Proyek',
      cakupan: 'Cakupan',
      cerita: 'Cerita',
      visi: 'Visi dan misi',
      alasan: 'Keunggulan',
      legalitas: 'Legalitas',
    },
  },
  whatsappText: 'Halo Bangun Asa Konstruksi, saya ingin konsultasi proyek. Mohon informasi lebih lanjut. Terima kasih.',
  footer: {
    location: 'Lokasi kami',
    navigation: 'Navigasi',
    contact: 'Hubungi kami',
    follow: 'Ikuti',
    headOffice: 'Kantor pusat · Tuban',
    office: 'Kantor · Malang',
    privacy: 'Kebijakan privasi',
    cookies: 'Pengaturan cookie',
  },
  notFound: {
    meta: 'Halaman tidak ditemukan',
    title: 'Halaman tidak ditemukan',
    text: 'Halaman yang Anda cari tidak ada atau sudah dipindahkan. Tidak apa-apa, mari kita mulai lagi dari beranda.',
    cta: 'Kembali ke beranda',
    alt: 'Rumah hasil proyek Bangun Asa Konstruksi',
  },
  consent: {
    label: 'Izin cookie',
    text: 'Kami memakai cookie dari Google, TikTok, dan Meta untuk mengukur iklan kami. Statistik dasar situs ini tidak memakai cookie.',
    accept: 'Terima',
    decline: 'Tolak',
    policy: 'Kebijakan privasi',
  },
  menu: {
    nav: 'Menu',
    chatWith: 'Chat WhatsApp dengan',
    callTo: 'Telepon',
    directions: 'Petunjuk arah',
  },
  map: {
    directions: 'Petunjuk arah',
    open: 'Buka di Google Maps',
    title: 'Peta Lokasi',
  },
  lightbox: {
    label: 'Pratinjau gambar',
    close: 'Tutup pratinjau',
    prev: 'Gambar sebelumnya',
    next: 'Gambar berikutnya',
    zoomIn: 'Perbesar',
    zoomOut: 'Perkecil',
    reset: 'Atur ulang zoom',
  },
  cta: {
    label: 'Kontak',
    title: 'Punya Proyek?|Mari Berdiskusi',
    whatsapp: 'Chat WhatsApp',
    note: 'Konsultasi dan estimasi anggaran gratis. Anda baru melangkah kalau sudah yakin.',
  },
  form: {
    optional: '(boleh dikosongkan)',
    title: 'Ajukan Penawaran Gratis',
    name: 'Nama lengkap',
    type: 'Jenis proyek',
    choose: 'Pilih',
    estimate: 'Estimasi luas / budget',
    estimatePlaceholder: 'Mis. 120 m² atau Rp 500 juta',
    location: 'Lokasi proyek',
    locationPlaceholder: 'Kota / kabupaten',
    details: 'Detail kebutuhan',
    submit: 'Kirim lewat WhatsApp',
    note: 'Tombol ini membuka WhatsApp dengan pesan yang sudah terisi. Anda tetap bisa menyuntingnya sebelum mengirim.',
    projectTypes: ['Rumah Tinggal', 'Ruko', 'Kantor', 'Gudang', 'Kafe / Restoran', 'Renovasi', 'Lainnya'],
    message: {
      intro: 'Halo {brand}, saya ingin meminta penawaran.',
      name: 'Nama',
      type: 'Jenis proyek',
      estimate: 'Estimasi luas / budget',
      location: 'Lokasi',
      details: 'Detail kebutuhan',
    },
  },
  pages: {
    projects: {
      label: 'Arsip proyek',
      meta: {
        title: 'Proyek',
        description:
          'Arsip proyek pembangunan dan renovasi rumah yang dikerjakan Bangun Asa Konstruksi di Tuban dan kota-kota lain di Jawa Timur.',
      },
      title: 'Rumah yang Telah|Kami Bangun',
      lead: 'Rumah yang pernah kami bangun dan renovasi, dari Tuban sampai kota-kota lain di Jawa Timur. Setiap proyek punya foto dan penjelasannya sendiri.',
      filters: {
        aria: 'Saring proyek',
        type: 'Jenis',
        city: 'Kota',
        size: 'Denah',
        period: 'Pengerjaan',
        areaFilter: 'Luas denah',
        areaFrom: 'Luas terkecil',
        areaTo: 'Luas terbesar',
        sort: 'Urutkan',
        sortNewest: 'Terbaru',
        sortOldest: 'Terlama',
        sortArea: 'Luas denah terbesar',
        sortName: 'Nama A sampai Z',
        all: 'Semua',
        new: 'Pembangunan baru',
        renovation: 'Renovasi',
        count: 'Menampilkan {n} dari {total} proyek',
        similar: 'Minta proyek serupa',
        heading: 'Daftar proyek',
        searchLabel: 'Cari proyek',
        search: 'Cari nama proyek, jenis, atau kota',
        clearSearch: 'Hapus pencarian',
        button: 'Filter',
        reset: 'Hapus filter',
        view: 'Pilih tampilan',
        grid: 'Kisi',
        list: 'Daftar',
        number: 'Proyek',
        zoom: 'Perbesar foto',
        open: 'Lihat foto dan penjelasan',
        emptyTitle: 'Belum ada proyek yang cocok',
        emptyText:
          'Coba kata lain atau hapus filter. Proyek yang Anda bayangkan juga bisa langsung ditanyakan ke tim kami.',
        ask: 'Tanyakan lewat WhatsApp',
      },
      proof: {
        title: 'Lebih dari 200 Rumah Telah Kami Serahterimakan',
        text: 'Baik dari pekerjaan renovasi maupun pembangunan dari awal. Berikut sebagian rumah hasil bangun kami dan momen serah terima unit kepada pemiliknya.',
        builtTitle: 'Hasil bangun',
        builtAlt: 'Rumah hasil bangun Bangun Asa Konstruksi',
        handoverTitle: 'Serah terima unit',
        handoverText:
          'Beberapa momen saat tim kami menyerahkan rumah kepada pemiliknya, baik dari pekerjaan renovasi maupun pembangunan dari awal.',
        handoverAlt: 'Serah terima unit rumah dari tim Bangun Asa kepada pemiliknya',
        zoom: 'Perbesar foto',
      },
      detail: {
        back: 'Semua proyek',
        about: 'Tentang proyek ini',
        facts: 'Ringkasan',
        gallery: 'Foto pengerjaan',
        ask: 'Minta proyek serupa',
        chat: 'Tanya lewat WhatsApp',
        askText:
          'Halo Bangun Asa Konstruksi, saya melihat {title} ({city}) di situs. Saya ingin membangun atau merenovasi rumah seperti itu. Mohon informasinya.',
        prev: 'Proyek sebelumnya',
        next: 'Proyek berikutnya',
        note: 'Foto adalah dokumentasi pengerjaan di lapangan.',
      },
    },
    services: {
      label: 'Layanan',
      meta: {
        title: 'Layanan',
        description:
          'Pembangunan unit baru dan jasa renovasi, sebagian maupun total, untuk rumah tinggal hingga bangunan komersial. Prosesnya transparan, timnya terintegrasi.',
      },
      title: 'Membangun Asa,|dari Rumah hingga|Ruang Usaha',
      lead: 'Ada dua layanan dengan cara kerja yang sama: proses terencana dan terbuka, tim yang kompak, dan hasil yang bisa dipertanggungjawabkan, dari perencanaan sampai bangunan siap digunakan.',
      head: { label: 'Cakupan layanan', title: 'Dua Layanan, Satu Standar' },
      scopeToggle: 'Lihat cakupan pekerjaan',
      scopeLabel: 'Cakupan',
      scopes: [
        [
          'Rumah tinggal, ruko, kantor, gudang, kafe, restoran, dan bangunan komersial lainnya',
          'Persiapan dan perencanaan: konsultasi, survei, desain, dan RAB',
          'Pelaksanaan konstruksi dari lahan kosong',
          'Penyelesaian akhir dan pengecekan kualitas',
          'Serah terima, bangunan siap digunakan',
        ],
        [
          'Renovasi sebagian: penambahan ruang, perubahan layout, dan perbaikan bagian yang rusak',
          'Renovasi total: penataan ulang denah dan layout, serta pemilihan material',
          'Peningkatan fungsi, kenyamanan, dan tampilan bangunan',
          'Pelaksanaan di lapangan dari awal sampai akhir',
          'Finishing dan pengecekan kualitas',
        ],
      ],
    },
    about: {
      label: 'Profil',
      meta: {
        title: 'Tentang Kami',
        description:
          'Bangun Asa Konstruksi, perusahaan jasa konstruksi berkantor di Tuban dan Malang. Proses transparan dari rumah tinggal sampai bangunan komersial.',
      },
      title: 'Setiap Bangunan|Punya Cerita',
      lead: 'Bangun Asa Konstruksi adalah perusahaan jasa konstruksi yang hadir dengan keyakinan bahwa setiap bangunan memiliki cerita di baliknya.',
      story: [
        'Karena itu, kami membangun untuk menghadirkan *ruang hidup*, tempat setiap orang membangun *harapan dan masa depan yang lebih baik*. Struktur adalah sarananya.',
        'Berpengalaman lebih dari 10 tahun, Bangun Asa Konstruksi telah dipercaya menangani lebih dari 200 proyek dan klien dari berbagai kebutuhan pembangunan, mulai dari rumah tinggal, renovasi, hingga bangunan komersial. Pengalaman tersebut terus menguatkan komitmen kami untuk menghadirkan layanan konstruksi yang profesional, transparan, dan bertanggung jawab.',
        'Melalui sistem kerja yang terukur, komunikasi yang terbuka, serta standar kualitas yang konsisten, kami berupaya menjadi *mitra terpercaya* dalam setiap perjalanan pembangunan, mulai dari tahap perencanaan hingga bangunan siap digunakan.',
      ],
      trio: [
        { k: 'Rumah', t: 'Tempat keluarga bertumbuh.' },
        { k: 'Kantor', t: 'Ruang lahirnya berbagai ide.' },
        { k: 'Bangunan komersial', t: 'Awal berkembangnya sebuah usaha.' },
      ],
      facts: [
        { n: '10', s: '+', t: 'Tahun pengalaman' },
        { n: '200', s: '+', t: 'Proyek dan klien' },
      ],
      vmLabel: 'Visi dan misi',
      whyTitle: 'Enam Alasan Memilih Bangun Asa',
      vision: {
        label: 'Visi',
        text: 'Menjadi bagian dari terciptanya lebih banyak ruang hidup yang memungkinkan setiap manusia membangun harapan dan masa depan yang lebih baik.',
      },
      mission: {
        label: 'Misi',
        items: [
          'Menghadirkan proses pembangunan yang jujur, transparan, dan dapat dipercaya sebagai fondasi hubungan jangka panjang.',
          'Mewujudkan ruang hidup yang layak huni sekaligus meningkatkan kualitas hidup penggunanya.',
          'Mendorong pendekatan pembangunan yang lebih efektif, efisien, dan relevan dengan kebutuhan masa depan.',
          'Memberikan kontribusi positif terhadap peningkatan kualitas praktik di industri konstruksi.',
        ],
      },
    },
    privacy: {
      meta: {
        title: 'Kebijakan Privasi',
        description:
          'Data apa yang diterima situs Bangun Asa Konstruksi, untuk apa, dan pilihan Anda. Statistik dasar tanpa cookie; pelacak iklan hanya dimuat bila Anda setuju.',
      },
      label: 'Kebijakan privasi',
      title: 'Data Anda,|Dijelaskan Singkat',
      lead: 'Singkatnya: statistik dasar situs ini tidak memakai cookie dan tidak menyimpan alamat IP. Pelacak iklan (Google, TikTok, Meta) hanya dimuat bila Anda menekan Terima.',
      updatedLabel: 'Terakhir diperbarui',
      updated: '2 Desember 2026',
      contactTitle: 'Hubungi kami soal data Anda',
      sections: [
        {
          title: 'Siapa kami',
          body: [
            'PT Bangun Asa Konstruksi ("Bangun Asa", "kami") mengelola situs bangunasa.com. Halaman ini menjelaskan data apa yang kami terima saat Anda memakai situs, untuk apa, dan pilihan yang Anda miliki.',
          ],
        },
        {
          title: 'Data yang kami terima',
          body: [
            'Statistik kunjungan. Kami menghitung kunjungan dengan sistem sendiri: halaman yang dibuka, dari mana Anda datang (mis. Instagram atau Google), ukuran layar, jenis perangkat dan browser, lama membaca, dan tombol yang diketuk (WhatsApp, telepon, formulir). Sistem ini tidak memakai cookie, tidak menyimpan alamat IP, dan tidak mengenali Anda secara pribadi.',
            'Saat Anda menghubungi kami. Formulir penawaran tidak mengirim isiannya ke server kami. Formulir itu membuka WhatsApp dengan pesan yang sudah terisi, dan pesan baru terkirim bila Anda menekan kirim di WhatsApp. Data yang Anda sampaikan lewat WhatsApp, telepon, atau tatap muka kami pakai untuk menjawab dan menyusun penawaran.',
            'Peta lokasi. Peta di bagian bawah halaman dimuat langsung dari Google Maps saat Anda menggulir ke sana, sehingga Google dapat menerima data teknis kunjungan Anda (alamat IP dan browser) dan memasang cookie menurut kebijakannya. Tombol petunjuk arah hanya membuka Google Maps bila Anda mengekliknya.',
            'Penyimpanan di perangkat Anda. Situs menyimpan sebentar nomor customer service yang ditugaskan kepada Anda (30 hari, supaya Anda tidak berpindah-pindah admin) dan, bila ada, pilihan cookie Anda. Tidak ada data pribadi di dalamnya.',
          ],
        },
        {
          title: 'Cookie dan pelacak iklan',
          body: [
            'Bila kami mengaktifkan pengukuran iklan, situs dapat memuat Google Analytics, TikTok Pixel, dan Meta Pixel (Facebook dan Instagram). Alat ini memasang cookie dan mengirim data penggunaan (halaman yang dilihat, tombol yang diketuk, perangkat, perkiraan lokasi) ke penyedianya untuk mengukur iklan kami. Isian pribadi seperti nama dan lokasi proyek tidak kami kirim.',
            'Alat ini baru dimuat setelah Anda menekan Terima di bilah cookie. Bila Anda menolak, tidak ada yang dimuat dan situs berfungsi seperti biasa. Anda dapat mengubah pilihan kapan saja lewat tautan Pengaturan cookie di bagian bawah situs.',
          ],
        },
        {
          title: 'Untuk apa data dipakai',
          body: [
            'Mengetahui halaman dan iklan mana yang efektif, memperbaiki situs, menjawab permintaan Anda, dan menyusun penawaran. Kami tidak menjual data Anda.',
          ],
        },
        {
          title: 'Dengan siapa data dibagikan',
          body: [
            'Hanya penyedia layanan yang kami pakai untuk menjalankan situs: hosting, GitHub (penyimpanan dan penerbitan situs), WhatsApp (percakapan), serta Google, TikTok, dan Meta bila Anda menyetujui pelacak iklan. Mereka memproses data menurut kebijakan masing-masing, dan sebagian servernya berada di luar Indonesia.',
          ],
        },
        {
          title: 'Berapa lama disimpan',
          body: [
            'Statistik kunjungan disimpan paling lama sekitar dua tahun. Percakapan dan data permintaan penawaran disimpan selama diperlukan untuk melayani Anda dan memenuhi kewajiban kami.',
          ],
        },
        {
          title: 'Hak Anda',
          body: [
            'Sesuai UU Pelindungan Data Pribadi (UU No. 27 Tahun 2022), Anda berhak meminta akses, memperbaiki, atau menghapus data pribadi Anda, menarik persetujuan, dan mengajukan keberatan. Hubungi kami lewat kontak di bawah; kami akan menanggapi secepatnya.',
          ],
        },
        {
          title: 'Perubahan kebijakan',
          body: ['Bila ada perubahan, halaman ini diperbarui dan tanggal di atas berganti.'],
        },
      ],
    },
    calculator: {
      label: 'Kalkulator',
      meta: {
        title: 'Kalkulator Estimasi Biaya',
        description:
          'Hitung perkiraan biaya membangun atau merenovasi rumah di Tuban dan sekitarnya, berdasarkan harga pasar, koefisien lantai resmi, dan indeks biaya BPS.',
      },
      title: 'Berapa Biaya|Rumah Impian Anda?',
      lead: 'Hitung perkiraan biaya dalam satu menit. Gratis, tanpa daftar, dan dasar hitungannya terbuka. Hasilnya gambaran awal untuk merencanakan anggaran, bukan penawaran.',
      draft:
        'Tarif hasil riset harga pasar, belum dikonfirmasi tim Bangun Asa. Karena itu halaman ini belum ditampilkan di menu situs.',
      aria: 'Kalkulator estimasi biaya',
      modes: {
        area: 'Saya tahu luas bangunan',
        budget: 'Saya tahu anggaran',
      },
      fields: {
        type: 'Jenis pekerjaan',
        area: 'Luas bangunan',
        areaHint: 'Total luas semua lantai yang dibangun atau direnovasi, dalam m².',
        budget: 'Anggaran Anda',
        budgetHint: 'Dalam juta rupiah.',
        floors: 'Jumlah lantai',
        finish: 'Tingkat finishing',
        region: 'Lokasi proyek',
        parts: 'Bagian yang direnovasi',
        partsHint: 'Pilih semua yang akan dikerjakan.',
      },
      parts: {
        foundation: 'Pondasi',
        structure: 'Struktur (kolom, balok)',
        floor: 'Lantai',
        wall: 'Dinding',
        ceiling: 'Plafon',
        roof: 'Atap',
        utility: 'Listrik dan air',
        finishing: 'Cat, pintu, jendela',
      },
      types: {
        new: 'Rumah baru',
        partial: 'Renovasi sebagian',
        full: 'Renovasi total',
        commercial: 'Ruko dan bangunan komersial',
      },
      typeHints: {
        new: 'Dari lahan kosong hingga siap huni',
        partial: 'Pilih bagian yang dikerjakan',
        full: 'Perombakan menyeluruh denah dan struktur',
        commercial: 'Dihitung khusus per proyek',
      },
      floors: {
        1: '1 lantai',
        2: '2 lantai',
        3: '3 lantai',
      },
      finishes: {
        standard: 'Standar',
        mid: 'Menengah',
        premium: 'Premium',
      },
      finishHints: {
        standard: 'Keramik 40×40, genteng beton, plafon gipsum',
        mid: 'Granit 60×60, kusen aluminium, cat lebih tahan',
        premium: 'Granit 80×80, plafon bertingkat, sanitair kelas atas',
      },
      regionOther: 'Kabupaten atau kota lain',
      regionNote: 'Selisih harga antardaerah memakai Indeks Kemahalan Konstruksi BPS {year}.',
      regionOtherNote: 'Dihitung setara Tuban dulu, lalu disesuaikan saat survei. Ongkos angkut belum termasuk.',
      units: {
        juta: 'juta',
        miliar: 'miliar',
        minggu: 'minggu',
        bulan: 'bulan',
      },
      result: {
        costTitle: 'Perkiraan Biaya',
        areaTitle: 'Luas yang Realistis',
        middle: 'Perkiraan tengah',
        duration: 'Perkiraan durasi',
        durationSurvey: 'Ditentukan setelah survei',
        perM2: 'Sekitar {rate} per m²',
        withBudget: 'Dengan anggaran {budget}',
        customTitle: 'Bangunan Komersial',
        customBig: 'Dihitung per Proyek',
        customSub:
          'Ruko, kantor, kafe, dan gudang sangat beragam, jadi tidak kami tebak dengan angka rata-rata. Kirim detailnya, tim kami yang hitungkan.',
        noParts: 'Pilih minimal satu bagian yang direnovasi.',
        tooLow:
          'Anggaran ini belum cukup untuk bangunan layak pada pilihan di atas. Coba kurangi luas, ubah jenis pekerjaan, atau turunkan finishing.',
        breakdownTitle: 'Gambaran Pembagian Biaya',
        dataDate: 'Data harga: {month}',
        disclaimer:
          'Perkiraan awal, bukan penawaran. Kisarannya lebar karena belum ada gambar dan survei. Angka pasti keluar lewat rincian biaya (RAB) setelah survei lokasi. Siapkan juga dana cadangan 10–15%.',
      },
      actions: {
        whatsapp: 'Kirim hasil lewat WhatsApp',
        form: 'Lanjut isi form penawaran',
      },
      waMessage:
        'Halo {brand}, saya sudah mencoba kalkulator estimasi di situs.\n\nJenis: {type}{partsLine}\n{sizeLabel}: {size}\nLantai: {floors}\nFinishing: {finish}\nLokasi: {region}\nPerkiraan: {cost}\nDurasi: {duration}\n\nSaya ingin konsultasi dan minta RAB detail.',
      partsLine: '\nBagian: {parts}',
      sizeLabels: {
        area: 'Luas',
        budget: 'Anggaran',
      },
      formNote:
        'Dari kalkulator: {type}, {floors}, finishing {finish}.{partsNote} Perkiraan {cost}, durasi {duration}.',
      partsNote: ' Bagian: {parts}.',
      basis: {
        label: 'Dasar perhitungan',
        title: 'Dari Mana Angka Ini?',
        intro: 'Cara hitungnya kami buka, supaya Anda bisa menilainya sendiri.',
        steps: {
          research: {
            title: 'Harga dasar per m² di Tuban',
            text: 'Nilai tengah beberapa daftar harga borongan (bahan dan upah), data November 2025 sampai September 2026. Harga lama disesuaikan dengan kenaikan harga bahan bangunan.',
          },
          confirmed: {
            title: 'Harga dasar per m² di Tuban',
            text: 'Tarif dasar ditetapkan tim Bangun Asa dan diperbarui mengikuti harga bahan dan upah.',
          },
          floors: {
            title: 'Jumlah lantai',
            text: 'Harga per m² dikalikan 1,090 untuk 2 lantai dan 1,120 untuk 3 lantai, mengikuti koefisien resmi bangunan gedung negara.',
          },
          region: {
            title: 'Lokasi proyek',
            text: 'Disesuaikan dengan Indeks Kemahalan Konstruksi BPS {year}, yaitu perbandingan biaya konstruksi tiap daerah terhadap Tuban.',
          },
          parts: {
            title: 'Renovasi',
            text: 'Renovasi sebagian dihitung dari porsi tiap bagian rumah menurut pedoman Kementerian PU. Renovasi total sekitar 90% biaya rumah baru, dengan kisaran paling lebar.',
          },
          range: {
            title: 'Kisaran, bukan satu angka',
            text: 'Tanpa gambar dan survei, selisih 20 sampai 40 persen dari angka akhir masih wajar. Karena itu hasilnya selalu berupa kisaran.',
          },
        },
        specTitle: 'Spesifikasi acuan tiap finishing',
        specHead: 'Bagian',
        spec: [
          [
            'Pondasi dan struktur',
            'Batu kali dan footplat, beton bertulang',
            'Batu kali dan footplat, beton bertulang',
            'Beton bertulang, mengikuti hitungan struktur',
          ],
          [
            'Dinding',
            'Bata ringan, plester, cat standar',
            'Bata ringan, plester, cat lebih tahan',
            'Bata ringan atau bata merah, finishing khusus',
          ],
          ['Lantai', 'Keramik 40×40', 'Granit 60×60', 'Granit 80×80 atau setara'],
          [
            'Atap dan plafon',
            'Baja ringan, genteng beton, gipsum',
            'Baja ringan, genteng keramik, gipsum',
            'Genteng keramik atau bitumen, plafon bertingkat',
          ],
          ['Pintu dan jendela', 'Kusen standar', 'Kusen aluminium', 'Aluminium kelas atas, UPVC, atau kayu pilihan'],
          ['Sanitasi', 'Merek lokal ber-SNI', 'Merek kelas menengah', 'Merek kelas atas'],
        ],
        sourcesTitle: 'Sumber data resmi',
        sources: {
          ikk: 'BPS, Indeks Kemahalan Konstruksi Provinsi dan Kabupaten/Kota {year}',
          ihpb: 'BPS (dikutip Databoks), Indeks harga bahan bangunan Oktober 2026: naik 9,59% setahun',
          permen: 'Permen PU 45/2007: koefisien jumlah lantai dan porsi komponen pekerjaan',
          kepmen: 'Kepmen PUPR 943/2024: rumus biaya bangunan gedung negara',
        },
      },
      scope: {
        label: 'Cara membaca hasil',
        title: 'Apa yang Dihitung, dan Apa yang Belum',
        included: {
          title: 'Sudah Termasuk',
          items: [
            'Pondasi, struktur, dinding, dan atap',
            'Finishing sesuai tingkat yang dipilih: lantai, plafon, cat, pintu, dan jendela',
            'Instalasi listrik, air bersih, dan sanitasi di dalam bangunan',
            'Material dan upah pekerja untuk pekerjaan di atas',
          ],
        },
        excluded: {
          title: 'Belum Termasuk',
          items: [
            'Harga tanah dan biaya perizinan (PBG, SLF)',
            'Desain arsitektur dan interior, furnitur, dan perabot',
            'Sambungan listrik PLN, air PDAM, atau sumur bor',
            'Pagar, carport, taman, kolam, dan pekerjaan luar lainnya',
            'Pondasi dalam bila tanahnya memerlukan, urugan, dan pematangan lahan',
            'Kerusakan tersembunyi yang baru terlihat saat renovasi, kenaikan harga material, dan perubahan desain',
          ],
        },
        why: {
          title: 'Kenapa Penawaran Bisa Berbeda',
          text: 'Setelah survei lokasi, tim kami menyusun rincian biaya (RAB) lengkap. Kondisi tanah, desain, dan spesifikasi material yang Anda pilih menentukan angka akhirnya. Konsultasi dan survei lapangan gratis.',
        },
      },
    },
  },
  home: {
    hero: {
      tag: 'Jasa Konstruksi · Tuban dan Malang',
      title: 'Membangun Asa|Menjadi Nyata',
      lead: 'Pembangunan unit baru dan renovasi, dari rumah tinggal hingga bangunan komersial. Dikerjakan secara profesional, transparan, dan bertanggung jawab, dari perencanaan sampai bangunan siap digunakan.',
      cta: 'Ajukan penawaran gratis',
      waCta: 'Chat WhatsApp Sekarang',
      workLink: 'Lihat hasil kerja kami',
      alt: 'Rumah dua lantai modern hasil proyek Bangun Asa Konstruksi',
    },
    trust: {
      aria: 'Angka rekam jejak',
      legalLabel: 'Legalitas',
      legal: [
        { name: 'Badan usaha', text: 'PT BANGUN ASA KONSTRUKSI' },
        { name: 'Nomor Induk Berusaha (NIB)', text: '1106260081441' },
        { name: 'SK Kemenkumham (AHU)', text: 'AHU-A095587.AH.01.30.Tahun 2026' },
      ],
      certsLabel: 'Kompetensi',
      certsCaption:
        'Sertifikat kompetensi kerja tenaga ahli. Arahkan kursor untuk pratinjau, klik untuk melihat penuh dan zoom.',
      certs: [
        {
          title: 'Pengawas Lapangan Pekerjaan Drainase Perkotaan',
          kind: 'Sertifikat kompetensi',
          alt: 'Sertifikat kompetensi: Pengawas Lapangan Pekerjaan Drainase Perkotaan',
          attach: 'Lampiran',
          attachAlt: 'Lampiran sertifikat: Pengawas Lapangan Pekerjaan Drainase Perkotaan',
        },
        {
          title: 'Ahli Muda Perencana Pondasi',
          kind: 'Sertifikat kompetensi',
          alt: 'Sertifikat kompetensi: Ahli Muda Perencana Pondasi',
          attach: 'Lampiran',
          attachAlt: 'Lampiran sertifikat: Ahli Muda Perencana Pondasi',
        },
      ],
    },
    intro: {
      label: 'Tentang kami',
      text: 'Bangun Asa Konstruksi hadir dengan keyakinan bahwa setiap bangunan memiliki cerita di baliknya. Kami menjadi mitra terpercaya dalam setiap perjalanan pembangunan, mulai dari perencanaan hingga bangunan siap digunakan, dengan sistem kerja yang terukur, komunikasi yang terbuka, dan standar kualitas yang konsisten.',
      imageAlt: 'Rumah minimalis modern hasil proyek Bangun Asa Konstruksi',
      why: {
        label: 'Mengapa Bangun Asa',
        items: [
          {
            title: 'Transparan di Setiap Proses',
            text: 'Kepercayaan dibangun melalui keterbukaan. Mulai dari penyusunan anggaran, spesifikasi material, jadwal pelaksanaan, hingga laporan progres pekerjaan, seluruh proses kami jalankan secara jelas dan dapat dipertanggungjawabkan. Dengan demikian, klien dapat memantau perkembangan proyek secara lebih tenang dan percaya diri.',
          },
          {
            title: 'Fleksibel Menyesuaikan Anggaran',
            text: 'Setiap proyek memiliki kebutuhan dan kemampuan investasi yang berbeda. Karena itu, kami tidak menerapkan pendekatan yang kaku. Tim Bangun Asa akan membantu menyusun solusi konstruksi yang sesuai dengan anggaran yang dimiliki, mulai dari desain, pemilihan material, hingga metode pelaksanaan, tanpa mengabaikan aspek keamanan, fungsi, dan kualitas bangunan.',
          },
          {
            title: 'Kualitas yang Dapat Dipertanggungjawabkan',
            text: 'Kami percaya bahwa bangunan yang baik adalah bangunan yang mampu memberikan manfaat dalam jangka panjang. Setiap proyek dikerjakan dengan standar mutu yang tinggi, menggunakan material yang sesuai spesifikasi, serta diawasi secara menyeluruh agar menghasilkan bangunan yang kokoh, rapi, fungsional, dan memiliki nilai yang bertahan lama.',
          },
          {
            title: 'Tim Profesional yang Terintegrasi',
            text: 'Setiap proyek ditangani oleh tim yang terdiri dari arsitek, estimator, pengawas lapangan, dan tenaga konstruksi yang bekerja dalam satu sistem. Kolaborasi ini memastikan setiap tahapan pembangunan berjalan lebih efektif, terkoordinasi, dan menghasilkan kualitas pekerjaan yang konsisten.',
          },
          {
            title: 'Jangkauan Proyek yang Luas',
            text: 'Mayoritas proyek kami berada di Jawa Timur, namun Bangun Asa juga dipercaya mengerjakan berbagai proyek di Jawa Tengah. Dengan sistem kerja yang terstruktur dan koordinasi yang baik, kami siap menghadirkan layanan konstruksi profesional di berbagai lokasi.',
          },
          {
            title: 'Dipercaya oleh 200+ Klien',
            text: 'Sejak berdiri pada tahun 2024, Bangun Asa telah dipercaya oleh lebih dari 200 klien dari berbagai jenis proyek, mulai dari rumah tinggal, renovasi, hingga bangunan komersial. Kepercayaan tersebut menjadi motivasi bagi kami untuk terus menjaga kualitas pekerjaan, memberikan pelayanan terbaik, dan membangun hubungan jangka panjang dengan setiap klien.',
          },
        ],
      },
    },
    stats: [
      { text: 'Proyek dan klien yang sudah mempercayakan pembangunannya kepada kami.' },
      { text: 'Wilayah layanan: Jawa Timur dan Jawa Tengah.' },
      { text: 'Tahun pengalaman tim kami di industri konstruksi.' },
    ],
    whyHome: {
      title: 'Enam Alasan|Memilih Bangun Asa',
      lead: 'Inilah yang membuat klien nyaman bekerja sama dengan kami: proses yang terbuka, anggaran yang bisa disesuaikan, dan tim yang kompak.',
      short: [
        {
          text: 'Anggaran, spesifikasi material, jadwal, sampai laporan progres kami buka sejak awal, jadi Anda bisa memantau proyek dengan tenang.',
        },
        {
          text: 'Desain, material, dan metode pelaksanaan kami susun mengikuti kemampuan investasi Anda, tanpa mengabaikan mutu.',
        },
        {
          text: 'Material sesuai spesifikasi dan pengawasan menyeluruh, supaya bangunan kokoh, rapi, fungsional, dan bernilai jangka panjang.',
        },
        {
          text: 'Arsitek, estimator, pengawas lapangan, dan tenaga konstruksi bekerja dalam satu sistem, jadi hasilnya konsisten di setiap tahap.',
        },
        {
          text: 'Mayoritas proyek di Jawa Timur, dan kami juga dipercaya di Jawa Tengah, dengan koordinasi yang terstruktur di setiap lokasi.',
        },
        {
          text: 'Sejak 2024, lebih dari 200 klien mempercayakan rumah tinggal, renovasi, dan bangunan komersial kepada kami.',
        },
      ],
      more: 'Kenali Bangun Asa lebih dekat',
    },
    calcTeaser: {
      label: 'Kalkulator',
      title: 'Berapa Biaya Rumah Impian Anda?',
      text: 'Hitung perkiraan biaya membangun atau merenovasi rumah dalam satu menit. Gratis, tanpa daftar, dan dasar hitungannya terbuka. Kalau sudah cocok, minta rincian biaya (RAB) lengkap.',
      cta: 'Coba kalkulator',
      screen: { area: 'Luas bangunan', floors: 'Jumlah lantai', cost: 'Biaya rumah Anda' },
    },
    legalStrip: {
      label: 'Legalitas',
      title: 'Dokumen Legalitas Kami Terbuka untuk Klien',
      more: 'Lihat legalitas dan sertifikat',
    },
    social: {
      label: 'Media sosial',
      title: 'Cerita, Proses, dan Inspirasi di Setiap Langkah',
      followers: 'pengikut TikTok',
      play: 'Putar video',
    },
    audience: {
      aria: 'Untuk siapa kami bekerja',
      cards: [
        {
          tag: 'B2B',
          who: 'Untuk pelaku usaha: ruko, kantor, gudang, kafe & restoran',
          title: 'Mitra Bisnis yang Andal',
          text: 'Arsitek, penghitung biaya, dan pengawas lapangan bekerja satu tim, jadi usaha Anda dibangun rapi, tepat waktu, dan hasilnya konsisten.',
          cta: 'Minta penawaran harga',
        },
        {
          tag: 'B2C',
          who: 'Untuk pemilik rumah dan keluarga',
          title: 'Kontraktor Rumah yang Ramah',
          text: 'Tempat keluarga bertumbuh. Kami membangun dan merenovasi rumah dengan mutu terjaga, bahan sesuai kesepakatan, dan pengawasan di lapangan sampai selesai.',
          cta: 'Konsultasikan rumah Anda',
        },
      ],
    },
    services: {
      label: 'Layanan',
      title: 'Membangun Asa, dari Rumah sampai Ruang Usaha',
      cta: 'Diskusikan layanan ini',
      items: [
        {
          title: 'Pembangunan Unit Baru',
          text: 'Membangun rumah tinggal, ruko, kantor, gudang, kafe, restoran, hingga bangunan komersial lainnya. Prosesnya terencana dan transparan, hasilnya kokoh dan sesuai kebutuhan serta anggaran Anda.',
        },
        {
          title: 'Jasa Renovasi',
          text: 'Renovasi sebagian maupun total untuk rumah tinggal dan bangunan komersial. Fungsi, kenyamanan, dan nilai bangunan meningkat lewat perencanaan matang dan hasil akhir yang rapi.',
        },
      ],
    },
    work: {
      label: 'Karya terpilih',
      title: 'Rekam Jejak Proyek yang Telah Kami Selesaikan',
      /** Daftar proyek ada di src/data/content/projects.json (diedit lewat CMS). */
      end: { label: 'Proyek berikutnya', title: 'Bisa Jadi Milik Anda' },
      /** Rumah di halaman Portofolio dokumen Client's Journey yang belum punya halaman rincian (urutan: tosca, abu dan oranye, atap pelana abu-abu, coklat). */
      showcase: [
        {
          title: 'Rumah Dua Lantai Fasad Tosca',
          meta: 'Hasil bangun',
          alt: 'Rumah dua lantai dengan fasad tosca dan teras terbuka hasil bangun Bangun Asa Konstruksi',
        },
        {
          title: 'Rumah Dua Lantai Abu dan Oranye',
          meta: 'Hasil bangun',
          alt: 'Rumah dua lantai berwarna abu-abu dan oranye dengan kanopi kaca hasil bangun Bangun Asa Konstruksi',
        },
        {
          title: 'Rumah Atap Pelana Abu-abu',
          meta: 'Hasil bangun',
          alt: 'Rumah satu lantai beratap pelana berwarna abu-abu dengan tangga masuk hasil bangun Bangun Asa Konstruksi',
        },
        {
          title: 'Rumah Panel Coklat dan Abu',
          meta: 'Hasil bangun',
          alt: 'Rumah satu lantai dengan panel fasad coklat dan abu-abu hasil bangun Bangun Asa Konstruksi',
        },
      ],
    },
    process: {
      label: 'Cara kami bekerja',
      title: 'Proses Mudah untuk Mewujudkan Hunian Impian',
      lead: 'Delapan langkah dari survei di lokasi sampai serah terima. Setiap tahap kami jelaskan dan kami selalu mendengarkan masukan Anda, jadi Anda tahu apa yang berikutnya.',
      steps: [
        {
          title: 'Survei Lapangan',
          text: 'Tim kami datang ke lokasi Anda untuk mengumpulkan data: topografi, kondisi tanah, dan perhitungan luasan calon rumah. Kami juga menggali kebutuhan yang paling sesuai dengan rumah yang Anda impikan.',
        },
        {
          title: 'Penawaran Pembangunan',
          text: 'Dalam tiga hari kerja, kami mengirimkan Penawaran Pembangunan dari hasil survei. Isinya rencana anggaran, rencana spesifikasi rumah, dan estimasi durasi pengerjaan.',
        },
        {
          title: 'Ajak Diskusi Keluarga',
          text: 'Pelajari dokumen penawaran dengan tenang sambil berdiskusi bersama keluarga. Kalau ada yang ingin diubah atau ditambahkan, inilah saat yang tepat untuk menyampaikannya.',
        },
        {
          title: 'Mengamankan Slot Pembangunan',
          text: 'Jika penawaran sudah cocok dengan bayangan rumah impian Anda, Anda bisa mengunci slot pembangunan untuk periode tersebut dengan membayar booking fee.',
        },
        {
          title: 'Penandatanganan SPK',
          text: 'Setelah booking fee, kami melengkapi penawaran dengan detail: gambar kerja, fasad, denah, RAB, dan termin pembayaran. Lalu SPK ditandatangani sebagai tanda resmi dimulainya pengerjaan rumah Anda.',
        },
        {
          title: 'Audiensi Pembangunan',
          text: 'Sebelum pembangunan dimulai, kami mempertemukan Anda dengan tim arsitek untuk berdiskusi dan menyusun desain, denah, dan gaya arsitektur yang paling sesuai dengan keinginan Anda.',
        },
        {
          title: 'Proses Pembangunan',
          text: 'Setelah desain, denah, gambar kerja, dan gaya arsitektur disepakati, pembangunan segera dimulai. Anda boleh mengecek sendiri secara berkala, dan kami tetap mengirim detail progres lewat dokumentasi yang terstruktur.',
        },
        {
          title: 'Serah Terima Bangunan',
          text: 'Rumah Anda selesai. Kami memberikan masa retensi sebagai bagian dari garansi, supaya Anda bisa mengecek ulang dan menilai kualitas hasil bangun. Bila dalam masa itu ditemukan cacat bangun atau kerusakan, Anda berhak mengajukan klaim garansi, dan kami akan segera menindaklanjutinya.',
        },
      ],
    },
    team: {
      label: 'Tim',
      title: 'Orang-orang di Balik Setiap Bangunan',
      lead: 'Arsitek, estimator, pengawas lapangan, dan tenaga konstruksi bekerja satu tim, supaya setiap tahap berjalan lancar dan terkoordinasi.',
      members: [
        { name: 'Pandu Ario Pratanu, S.T.', role: 'General Manager' },
        { name: 'Mu’tashimuddin', role: 'Project Manager dan Supervisor Pra Produksi' },
        { name: 'Islamiana Darma Siwi, S.A.P', role: 'Supervisor Marketing' },
        { name: 'Joko Sunarto', role: 'Supervisor Produksi' },
        { name: 'Arga Dhaniswara, S.T', role: 'Project Estimator' },
        { name: 'Lifyatin Nuzulul R, S.Ars', role: 'Arsitek' },
        { name: 'Puspita Indah B, S.Ars', role: 'Drafter' },
        { name: 'Ilfan Fawait, S.T.', role: 'Pengawas Lapangan' },
        { name: 'Fachul Riski, S.T.', role: 'Pengawas Lapangan' },
        { name: 'Rayana Surya W, S.T.', role: 'Pengawas Lapangan' },
        { name: 'Reza Aprilia, S.P', role: 'Finance dan Logistik' },
        { name: 'Hani Nur Indah, S.Tr.Kes', role: 'Customer Relations Officer' },
        { name: 'Eka Nurdiana, S.Pt.', role: 'Customer Service' },
        { name: 'Wahyu Eko Widodo', role: 'Content Creator' },
      ],
    },
    quote: {
      label: 'Testimoni',
      /** "|" = pindah baris. Isi testimoni ada di src/data/testimonials.ts. */
      title: 'Cerita dan Pengalaman Nyata|dari Klien Kami',
      translated: '',
      original: '',
      share: 'Pernah memakai jasa kami?',
      shareCta: 'Kirim testimoni lewat WhatsApp',
      shareText: 'Halo Bangun Asa Konstruksi, saya ingin mengirim testimoni tentang layanan kalian.',
      doc: {
        alt: 'Dokumentasi proyek Bangun Asa Konstruksi bersama klien',
        zoom: 'Perbesar foto',
      },
    },
    faq: {
      label: 'FAQ',
      title: 'Pertanyaan yang Sering Diajukan',
      items: [
        {
          q: 'Apa bedanya Bangun Asa dengan kontraktor lain?',
          a: 'Kami mengutamakan keterbukaan di setiap proses: anggaran, spesifikasi material, jadwal, sampai laporan progres, sehingga Anda bisa memantau proyek dengan jelas. Anggaran juga bisa kami sesuaikan, tanpa mengorbankan keamanan, fungsi, dan kualitas bangunan.',
        },
        {
          q: 'Apakah konsultasi dikenakan biaya?',
          a: 'Tidak. Konsultasi gratis, lengkap dengan estimasi anggaran yang terbuka dan bisa disesuaikan dengan kemampuan Anda. Anda baru melangkah kalau sudah yakin.',
        },
        {
          q: 'Berapa lama proses pengerjaan proyek berlangsung?',
          a: 'Tergantung skala, kerumitan, dan jenis bangunan. Rumah tinggal biasanya butuh beberapa bulan, proyek komersial bisa lebih lama. Jadwal rinci kami susun sejak tahap perencanaan, dengan laporan progres berkala.',
        },
        {
          q: 'Wilayah mana saja yang dilayani Bangun Asa Konstruksi?',
          a: 'Sebagian besar proyek kami di Jawa Timur, dan kami juga mengerjakan proyek di Jawa Tengah. Lokasi Anda di luar itu? Ceritakan saja ke tim kami, kami coba carikan jalannya.',
        },
        {
          q: 'Mengapa perencanaan sejak awal itu penting?',
          a: 'Tanpa perencanaan matang, anggaran bisa membengkak karena perubahan desain di tengah jalan, perizinan bisa menghambat, dan waktu pengerjaan bisa molor. Persiapan sejak awal juga membuat bangunan lebih awet dengan biaya perbaikan lebih kecil.',
        },
      ],
    },
  },
};

export type Dict = typeof id;
