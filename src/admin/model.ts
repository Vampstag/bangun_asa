/**
 * Model isi yang bisa diedit di admin (/admin): bagian apa saja, kolom apa saja, label dan petunjuknya.
 * Formulir admin dibangkitkan dari sini, jadi menambah kolom cukup menambah satu baris di file ini.
 *
 * Dua jenis bagian:
 *   copy  teks situs per bahasa. Disimpan sebagai pasangan "jalur": nilai di copy.json dan ditimpakan ke kamus
 *         bawaan (src/i18n/id.ts dan en.ts) oleh src/i18n/index.ts. Jalur = lokasi teks di kamus, mis. "home.hero.title".
 *   data  berkas JSON biasa di src/data/content/ (proyek, testimoni, kontak, pelacakan).
 */

import ownerRules from '../../public/admin/api/owner-only.json';

export interface Option {
  v: string;
  l: string;
}

interface Base {
  /** copy: jalur di kamus (untuk kolom di dalam daftar: nama kolom). data: nama kolom di JSON. */
  k: string;
  label: string;
  hint?: string;
}

export type Field =
  | (Base & { t: 'text' | 'area' | 'title' | 'url'; req?: boolean; pattern?: string; patternMsg?: string })
  | (Base & { t: 'num'; min?: number; max?: number; step?: number; int?: boolean })
  | (Base & { t: 'bool' })
  | (Base & { t: 'select'; options: Option[] })
  | (Base & { t: 'image'; req?: boolean })
  | (Base & {
      t: 'list';
      /** nama satu butir, mis. "pertanyaan" */
      item: string;
      /** kolom tiap butir; kosong bila daftar teks polos (str) */
      of?: Field[];
      str?: boolean;
      /** ringkasan butir saat daftar tertutup, mis. "{q}" */
      sum?: string;
      /** jumlah butir tetap: tidak bisa ditambah/dihapus (mis. terkait ikon atau foto) */
      fixed?: boolean;
      min?: number;
      area?: boolean;
    })
  | (Base & { t: 'obj'; of: Field[] });

export interface Group {
  title: string;
  desc?: string;
  fields: Field[];
  /** hanya untuk akun owner (diisi otomatis dari owner-only.json di bagian bawah file ini) */
  owner?: boolean;
}

export interface Section {
  id: string;
  label: string;
  /** kelompok di menu samping */
  nav: 'halaman' | 'data';
  kind: 'copy' | 'data';
  file: string;
  desc?: string;
  /** alamat halaman untuk pratinjau (bahasa Inggris otomatis diberi /en) */
  preview?: string;
  groups: Group[];
  /** seluruh bagian hanya untuk akun owner (otomatis) */
  owner?: boolean;
}

/* ---------- pembantu penulisan ---------- */
const text = (k: string, label: string, hint?: string): Field => ({ t: 'text', k, label, hint });
const area = (k: string, label: string, hint?: string): Field => ({ t: 'area', k, label, hint });
const title = (k: string, label: string): Field => ({
  t: 'title',
  k,
  label,
  hint: 'Tekan Enter untuk pindah baris. Judul tampil dalam baris-baris seperti yang Anda tulis.',
});
const strs = (
  k: string,
  label: string,
  item: string,
  o: { fixed?: boolean; area?: boolean; hint?: string } = {},
): Field => ({
  t: 'list',
  k,
  label,
  item,
  str: true,
  ...o,
});
const list = (
  k: string,
  label: string,
  item: string,
  sum: string,
  of: Field[],
  o: { fixed?: boolean; min?: number; hint?: string } = {},
): Field => ({
  t: 'list',
  k,
  label,
  item,
  sum,
  of,
  ...o,
});
const num = (
  k: string,
  label: string,
  o: { min?: number; max?: number; step?: number; int?: boolean; hint?: string } = {},
): Field => ({
  t: 'num',
  k,
  label,
  ...o,
});

const SEO_NOTE =
  'Tampil di hasil pencarian Google. Idealnya judul di bawah 60 huruf dan deskripsi 120 sampai 160 huruf.';

export const SECTIONS: Section[] = [
  {
    id: 'beranda',
    label: 'Beranda',
    nav: 'halaman',
    kind: 'copy',
    file: 'copy.json',
    preview: '/',
    desc: 'Semua teks di halaman depan, dari judul utama sampai tanya jawab.',
    groups: [
      {
        title: 'Judul utama (Hero)',
        desc: 'Yang pertama dilihat pengunjung.',
        fields: [
          text('home.hero.tag', 'Label kecil di atas judul'),
          title('home.hero.title', 'Judul'),
          area('home.hero.lead', 'Kalimat pengantar'),
          text('home.hero.cta', 'Tombol utama'),
          text('home.hero.waCta', 'Tombol WhatsApp'),
          text('home.hero.workLink', 'Tautan ke karya'),
        ],
      },
      {
        title: 'Legalitas dan sertifikat',
        fields: [
          text('home.trust.legalLabel', 'Judul legalitas'),
          list(
            'home.trust.legal',
            'Data legalitas perusahaan',
            'data',
            '{name}',
            [text('name', 'Nama data'), text('text', 'Isi')],
            { fixed: true },
          ),
          text('home.trust.certsLabel', 'Judul sertifikat'),
          area('home.trust.certsCaption', 'Keterangan sertifikat'),
        ],
      },
      {
        title: 'Tentang kami dan alasan memilih',
        fields: [
          text('home.intro.label', 'Label'),
          area('home.intro.text', 'Paragraf pengantar'),
          text('home.intro.why.label', 'Judul daftar alasan'),
          list(
            'home.intro.why.items',
            'Alasan memilih Bangun Asa',
            'alasan',
            '{title}',
            [text('title', 'Judul'), area('text', 'Penjelasan')],
            { fixed: true },
          ),
        ],
      },
      {
        title: 'Enam alasan memilih (tepat di bawah hero)',
        desc: 'Pembeda utama dari kontraktor lain. Judul tiap alasan ada di "Tentang kami dan alasan memilih"; di sini ringkasannya untuk beranda.',
        fields: [
          title('home.whyHome.title', 'Judul'),
          area('home.whyHome.lead', 'Kalimat pengantar'),
          list('home.whyHome.short', 'Ringkasan tiap alasan', 'alasan', '{text}', [area('text', 'Ringkasan')], {
            fixed: true,
          }),
          text('home.whyHome.more', 'Tautan ke halaman Tentang'),
        ],
      },
      {
        title: 'Angka pengalaman',
        desc: 'Angkanya sendiri dihitung otomatis di situs; di sini hanya keterangannya.',
        fields: [
          list('home.stats', 'Keterangan angka', 'keterangan', '{text}', [area('text', 'Keterangan')], { fixed: true }),
        ],
      },
      {
        title: 'Legalitas (cuplikan)',
        fields: [
          text('home.legalStrip.label', 'Label'),
          text('home.legalStrip.title', 'Judul'),
          text('home.legalStrip.more', 'Tautan'),
        ],
      },
      {
        title: 'Untuk siapa kami bekerja',
        fields: [
          list(
            'home.audience.cards',
            'Dua kartu',
            'kartu',
            '{title}',
            [
              text('tag', 'Penanda'),
              text('who', 'Untuk siapa'),
              text('title', 'Judul'),
              area('text', 'Penjelasan'),
              text('cta', 'Tombol'),
            ],
            { fixed: true },
          ),
        ],
      },
      {
        title: 'Layanan',
        fields: [
          text('home.services.label', 'Label'),
          text('home.services.title', 'Judul'),
          text('home.services.cta', 'Tombol di tiap layanan'),
          list(
            'home.services.items',
            'Daftar layanan',
            'layanan',
            '{title}',
            [text('title', 'Nama layanan'), area('text', 'Penjelasan')],
            { fixed: true },
          ),
        ],
      },
      {
        title: 'Karya terpilih',
        desc: 'Kartu pertama diambil dari proyek yang dicentang "Tampil di beranda" di menu Proyek (foto dan judulnya diatur di sana). Empat rumah hasil bangun di bawah ini tetap dan fotonya tidak bisa diganti dari dashboard.',
        fields: [
          text('home.work.label', 'Label'),
          text('home.work.title', 'Judul'),
          list(
            'home.work.showcase',
            'Rumah hasil bangun',
            'rumah',
            '{title}',
            [
              text('title', 'Judul kartu'),
              text('meta', 'Keterangan singkat', 'Contoh: Pembangunan baru · Malang.'),
              text(
                'facts',
                'Ukuran dan waktu',
                'Contoh: 6,5 × 10,5 m · Mar–Okt 2026. Kosongkan bila belum ada datanya.',
              ),
              text('alt', 'Deskripsi foto', 'Untuk pembaca layar dan Google.'),
            ],
            { fixed: true, hint: 'Jumlah dan fotonya tetap; hanya teksnya yang bisa diubah.' },
          ),
          text('home.work.end.label', 'Kartu terakhir: label'),
          text('home.work.end.title', 'Kartu terakhir: judul'),
        ],
      },
      {
        title: 'Cara kami bekerja',
        fields: [
          text('home.process.label', 'Label'),
          text('home.process.title', 'Judul'),
          area('home.process.lead', 'Kalimat pengantar'),
          list(
            'home.process.steps',
            'Langkah',
            'langkah',
            '{title}',
            [text('title', 'Nama langkah'), area('text', 'Penjelasan')],
            {
              fixed: true,
              hint: 'Jumlah langkah tetap karena tiap langkah punya ikon sendiri.',
            },
          ),
        ],
      },
      {
        title: 'Media sosial',
        fields: [text('home.social.label', 'Label'), text('home.social.title', 'Judul')],
      },
      {
        title: 'Tim',
        desc: 'Daftar nama dan jabatan tanpa foto, urutannya mengikuti struktur perusahaan.',
        fields: [
          text('home.team.label', 'Label'),
          text('home.team.title', 'Judul'),
          area('home.team.lead', 'Kalimat pengantar'),
          list(
            'home.team.members',
            'Anggota tim',
            'anggota',
            '{name}',
            [text('name', 'Nama'), text('role', 'Jabatan')],
            {
              min: 1,
            },
          ),
        ],
      },
      {
        title: 'Testimoni (judul)',
        desc: 'Isi testimoni dan foto dokumentasinya di bawahnya diatur di menu Testimoni.',
        fields: [
          text('home.quote.label', 'Label'),
          title('home.quote.title', 'Judul'),
          text('home.quote.share', 'Ajakan mengirim testimoni'),
          text('home.quote.shareCta', 'Tombol'),
        ],
      },
      {
        title: 'Bukti serah terima',
        desc: 'Bagian dengan judul besar di tengah dan foto serah terima yang bergerak saat digulir, tepat di bawah testimoni. Teks yang sama juga tampil di halaman Proyek. Fotonya tetap dan tidak bisa diganti dari dashboard.',
        fields: [
          text('pages.projects.proof.title', 'Judul besar'),
          area('pages.projects.proof.handoverText', 'Kalimat di bawah judul'),
          area('pages.projects.proof.text', 'Pengantar di halaman Proyek'),
        ],
      },
      {
        title: 'Tanya jawab (FAQ)',
        fields: [
          text('home.faq.label', 'Label'),
          text('home.faq.title', 'Judul'),
          list('home.faq.items', 'Pertanyaan', 'pertanyaan', '{q}', [text('q', 'Pertanyaan'), area('a', 'Jawaban')], {
            min: 1,
          }),
        ],
      },
    ],
  },
  {
    id: 'layanan',
    label: 'Layanan',
    nav: 'halaman',
    kind: 'copy',
    file: 'copy.json',
    preview: '/services',
    groups: [
      {
        title: 'Judul halaman',
        fields: [
          text('pages.services.label', 'Label'),
          title('pages.services.title', 'Judul'),
          area('pages.services.lead', 'Kalimat pengantar'),
        ],
      },
      {
        title: 'Cakupan layanan',
        fields: [text('pages.services.head.label', 'Label'), text('pages.services.head.title', 'Judul')],
      },
      {
        title: 'Google (SEO)',
        desc: SEO_NOTE,
        fields: [
          text('pages.services.meta.title', 'Judul halaman'),
          area('pages.services.meta.description', 'Deskripsi'),
        ],
      },
    ],
  },
  {
    id: 'tentang',
    label: 'Tentang Kami',
    nav: 'halaman',
    kind: 'copy',
    file: 'copy.json',
    preview: '/about',
    groups: [
      {
        title: 'Judul dan cerita',
        fields: [
          text('pages.about.label', 'Label'),
          title('pages.about.title', 'Judul'),
          area('pages.about.lead', 'Kalimat pengantar'),
          strs('pages.about.story', 'Tiga paragraf cerita', 'paragraf', {
            area: true,
            fixed: true,
            hint: 'Urutan: kalimat keyakinan, pengalaman, sistem kerja. Tanda *kata* menyorot kata itu (tebal dan merah).',
          }),
          list(
            'pages.about.trio',
            'Tiga jenis bangunan',
            'bangunan',
            '{k}',
            [text('k', 'Kata besar'), text('t', 'Penjelasan singkat')],
            { fixed: true },
          ),
          list(
            'pages.about.facts',
            'Angka besar',
            'angka',
            '{n}{s} {t}',
            [text('n', 'Angka'), text('s', 'Akhiran, mis. +'), text('t', 'Keterangan')],
            { fixed: true },
          ),
        ],
      },
      {
        title: 'Visi dan misi',
        fields: [
          text('pages.about.vmLabel', 'Judul bagian'),
          text('pages.about.vision.label', 'Label visi'),
          area('pages.about.vision.text', 'Isi visi'),
          text('pages.about.mission.label', 'Label misi'),
          strs('pages.about.mission.items', 'Butir misi', 'misi', { area: true }),
        ],
      },
      {
        title: 'Lainnya',
        fields: [text('pages.about.whyTitle', 'Judul alasan memilih')],
      },
      {
        title: 'Google (SEO)',
        desc: SEO_NOTE,
        fields: [text('pages.about.meta.title', 'Judul halaman'), area('pages.about.meta.description', 'Deskripsi')],
      },
    ],
  },
  {
    id: 'proyek-halaman',
    label: 'Halaman Proyek',
    nav: 'halaman',
    kind: 'copy',
    file: 'copy.json',
    preview: '/projects',
    desc: 'Teks di halaman arsip proyek. Foto dan daftar proyek ada di menu Proyek.',
    groups: [
      {
        title: 'Judul halaman',
        fields: [
          text('pages.projects.label', 'Label'),
          title('pages.projects.title', 'Judul'),
          area('pages.projects.lead', 'Kalimat pengantar'),
        ],
      },
      {
        title: 'Google (SEO)',
        desc: SEO_NOTE,
        fields: [
          text('pages.projects.meta.title', 'Judul halaman'),
          area('pages.projects.meta.description', 'Deskripsi'),
        ],
      },
    ],
  },
  {
    id: 'kontak',
    label: 'Kontak dan formulir',
    nav: 'halaman',
    kind: 'copy',
    file: 'copy.json',
    preview: '/#kontak',
    desc: 'Teks ajakan dan formulir penawaran. Nomor telepon dan alamat ada di menu Kontak dan sosial.',
    groups: [
      {
        title: 'Ajakan kontak',
        fields: [
          text('cta.label', 'Label'),
          title('cta.title', 'Judul'),
          text('cta.whatsapp', 'Tombol WhatsApp'),
          area('cta.note', 'Catatan'),
        ],
      },
      {
        title: 'Formulir penawaran',
        fields: [
          text('form.title', 'Judul formulir'),
          strs('form.projectTypes', 'Pilihan jenis proyek', 'pilihan'),
          area('form.note', 'Catatan di bawah tombol'),
        ],
      },
    ],
  },
  {
    id: 'privasi',
    label: 'Kebijakan privasi',
    nav: 'halaman',
    kind: 'copy',
    file: 'copy.json',
    preview: '/privacy',
    desc: 'Teks Kebijakan Privasi dan bilah izin cookie. Sesuaikan bila cara situs memakai data berubah (mis. menambah alat pelacak baru), dan sebaiknya minta pihak yang paham hukum memeriksanya sebelum iklan berjalan.',
    groups: [
      {
        title: 'Judul halaman',
        fields: [
          text('pages.privacy.label', 'Label'),
          title('pages.privacy.title', 'Judul'),
          area('pages.privacy.lead', 'Ringkasan'),
          text('pages.privacy.updatedLabel', 'Tulisan "terakhir diperbarui"'),
          text('pages.privacy.updated', 'Tanggal pembaruan', 'Ganti setiap kali isi kebijakan diubah.'),
          text(
            'pages.privacy.contactTitle',
            'Judul blok kontak',
            'Alamat dan nomor di blok itu diambil otomatis dari menu Kontak dan sosial.',
          ),
        ],
      },
      {
        title: 'Isi kebijakan',
        fields: [
          list(
            'pages.privacy.sections',
            'Bagian',
            'bagian',
            '{title}',
            [text('title', 'Judul bagian'), strs('body', 'Paragraf', 'paragraf', { area: true })],
            { min: 1 },
          ),
        ],
      },
      {
        title: 'Bilah izin cookie',
        desc: 'Bilah ini hanya tampil bila ada ID pixel (Google, TikTok, Meta) yang diisi di menu Pelacakan iklan. Pixel baru dimuat setelah pengunjung menekan Terima.',
        fields: [
          area('consent.text', 'Kalimat'),
          text('consent.accept', 'Tombol terima'),
          text('consent.decline', 'Tombol tolak'),
          text('consent.policy', 'Tautan kebijakan'),
          text('footer.privacy', 'Tautan di footer'),
          text('footer.cookies', 'Tautan pengaturan cookie di footer'),
        ],
      },
      {
        title: 'Google (SEO)',
        desc: SEO_NOTE,
        fields: [
          text('pages.privacy.meta.title', 'Judul halaman'),
          area('pages.privacy.meta.description', 'Deskripsi'),
        ],
      },
    ],
  },
  {
    id: 'umum',
    label: 'Umum dan Google',
    nav: 'halaman',
    kind: 'copy',
    file: 'copy.json',
    preview: '/',
    desc: 'Slogan dan deskripsi yang dipakai di seluruh situs dan di hasil pencarian Google.',
    groups: [
      {
        title: 'Halaman tidak ditemukan (404)',
        desc: 'Tampil bila pengunjung membuka alamat yang tidak ada.',
        fields: [text('notFound.title', 'Judul'), area('notFound.text', 'Kalimat'), text('notFound.cta', 'Tombol')],
      },
      {
        title: 'Identitas',
        desc: SEO_NOTE,
        fields: [
          text('meta.tagline', 'Judul beranda di Google'),
          text('meta.slogan', 'Slogan'),
          area('meta.description', 'Deskripsi situs'),
          strs('meta.areaServed', 'Wilayah layanan (untuk Google)', 'wilayah'),
          text('navCta.label', 'Tombol di menu atas'),
        ],
      },
    ],
  },

  /* ---------------- data ---------------- */
  {
    id: 'proyek',
    label: 'Proyek',
    nav: 'data',
    kind: 'data',
    file: 'projects.json',
    preview: '/projects',
    desc: 'Foto, judul, ukuran, waktu, penjelasan, dan foto tambahan tiap proyek. Tulis nama klien langsung di judul (contoh: Rumah Bu Lintang), sesuai persetujuan klien. Di situs, proyek otomatis diurutkan dari yang terbaru (menurut bulan selesai atau foto terakhir); pengunjung bisa mengganti urutannya. Setiap proyek punya halaman rincian sendiri.',
    groups: [
      {
        title: 'Daftar proyek',
        fields: [
          list(
            'items',
            'Proyek',
            'proyek',
            '{title_id}',
            [
              {
                t: 'image',
                k: 'image',
                label: 'Foto',
                hint: 'Foto tampak depan bangunan, orientasi tegak paling bagus. Maksimal sekitar 5 MB.',
                req: true,
              },
              text('title_id', 'Judul (Indonesia)', 'Contoh: Rumah Minimalis Modern'),
              text('title_en', 'Judul (Inggris)', 'Boleh dikosongkan. Kalau kosong, memakai judul Indonesia.'),
              text('meta_id', 'Jenis dan lokasi (Indonesia)', 'Contoh: Pembangunan baru · Tuban'),
              text('meta_en', 'Jenis dan lokasi (Inggris)'),
              text('alt_id', 'Deskripsi foto (Indonesia)', 'Untuk pembaca layar dan Google.'),
              text('alt_en', 'Deskripsi foto (Inggris)'),
              {
                t: 'bool',
                k: 'featured',
                label: 'Tampil di beranda (Karya terpilih)',
                hint: 'Centang hanya bila foto utamanya rumah yang sudah jadi dan enak dilihat. Bila tidak ada yang dicentang, semua proyek tampil di beranda.',
              },
              num('width', 'Lebar denah (meter)', {
                min: 2,
                max: 100,
                step: 0.05,
                hint: 'Lebar denah lantai 1, dari gambar kerja. Kosongkan bila belum pasti. Luas dihitung otomatis dari lebar x panjang.',
              }),
              num('length', 'Panjang denah (meter)', { min: 2, max: 100, step: 0.05 }),
              text('start', 'Mulai dikerjakan', 'Format tahun-bulan, contoh: 2026-03'),
              text('end', 'Selesai atau foto terakhir', 'Format tahun-bulan, contoh: 2026-10. Boleh kosong.'),
              area(
                'desc_id',
                'Penjelasan proyek (Indonesia)',
                'Dua atau tiga kalimat: jenis bangunan, kota, dan pekerjaan yang terlihat di foto. Tampil di halaman rincian proyek. Tulis apa adanya, jangan melebihkan.',
              ),
              area('desc_en', 'Penjelasan proyek (Inggris)', 'Boleh dikosongkan; situs memakai penjelasan Indonesia.'),
              list(
                'photos',
                'Foto pengerjaan (tambahan)',
                'foto',
                '{caption_id}',
                [
                  {
                    t: 'image',
                    k: 'image',
                    label: 'Foto',
                    hint: 'Foto tahap pengerjaan atau hasil. Hindari foto yang memperlihatkan wajah klien tanpa izin, dan foto bertanda air.',
                    req: true,
                  },
                  text('caption_id', 'Keterangan (Indonesia)', 'Contoh: Pemasangan rangka atap baja ringan.'),
                  text('caption_en', 'Keterangan (Inggris)', 'Boleh dikosongkan.'),
                ],
                {
                  hint: 'Foto utama di atas tampil pertama. Foto di sini tampil di halaman rincian proyek, urut dari atas ke bawah.',
                },
              ),
            ],
            { min: 1 },
          ),
        ],
      },
    ],
  },
  {
    id: 'testimoni',
    label: 'Testimoni',
    nav: 'data',
    kind: 'data',
    file: 'testimonials.json',
    preview: '/#testimoni',
    desc: 'Slider testimoni, maksimal 8. Tampil sebagai teks dan nama klien. Foto serah terima tidak dipasang di sini, melainkan dikumpulkan di bagian Bukti serah terima (menu Beranda). Hanya masukkan testimoni asli yang pengirimnya mengizinkan namanya ditampilkan.',
    groups: [
      {
        title: 'Daftar testimoni',
        fields: [
          list('items', 'Testimoni', 'testimoni', '{name}', [
            text('name', 'Nama', 'Nama depan klien dengan sapaan, mis. Pak Budi atau Bu Sari.'),
            area('text_id', 'Isi testimoni (Indonesia)', 'Salin apa adanya, boleh rapikan ejaan.'),
            area('text_en', 'Isi testimoni (Inggris)', 'Boleh dikosongkan; situs akan menampilkan teks Indonesia.'),
            {
              t: 'image',
              k: 'photo',
              label: 'Foto profil',
              hint: 'Dianjurkan dikosongkan: testimoni tampil sebagai teks dan nama. Pasang hanya jika orangnya mengizinkan.',
            },
            {
              t: 'image',
              k: 'doc_photo',
              label: 'Foto dokumentasi (di bawah testimoni)',
              hint: 'Dianjurkan dikosongkan: foto serah terima ada di bagian Bukti serah terima. Bila diisi, foto tampil di bawah testimoni ini dan hanya boleh foto klien yang bersangkutan, dengan izin orang di dalamnya.',
            },
            text(
              'doc_caption_id',
              'Keterangan foto (Indonesia)',
              'Contoh: Serah terima rumah Bu Lintang. Dibaca pembaca layar dan Google.',
            ),
            text(
              'doc_caption_en',
              'Keterangan foto (Inggris)',
              'Boleh dikosongkan; situs memakai keterangan Indonesia.',
            ),
          ]),
        ],
      },
    ],
  },
  {
    id: 'kontak-sosial',
    label: 'Kontak dan sosial',
    nav: 'data',
    kind: 'data',
    file: 'settings.json',
    desc: 'Nomor customer service, alamat, dan sosial media. Berubah di seluruh situs sekaligus.',
    groups: [
      {
        title: 'WhatsApp dan nomor customer service',
        fields: [
          {
            t: 'select',
            k: 'wa_mode',
            label: 'Cara kerja tombol WhatsApp',
            hint: 'Giliran: tiap pengunjung baru mendapat satu CS secara acak merata dan tetap ke CS yang sama selama 30 hari.',
            options: [
              { v: 'giliran', l: 'Giliran otomatis ke CS yang aktif' },
              { v: 'pilih', l: 'Pengunjung memilih CS sendiri' },
            ],
          },
          list(
            'phones',
            'Nomor customer service',
            'nomor',
            '{name} · {display}',
            [
              text('name', 'Nama', 'Contoh: CS Nana'),
              {
                t: 'text',
                k: 'display',
                label: 'Nomor',
                hint: 'Tulis seperti biasa, contoh 0851 3851 6234.',
                req: true,
                pattern: '^[0-9+() -]{8,22}$',
                patternMsg: 'Tulis angkanya saja, contoh 0851 3851 6234.',
              },
              {
                t: 'bool',
                k: 'active',
                label: 'Aktif menerima chat',
                hint: 'Matikan saat CS cuti. Nomor nonaktif tidak tampil dan tidak mendapat giliran.',
              },
            ],
            { min: 1 },
          ),
        ],
      },
      {
        title: 'Peta lokasi',
        fields: [
          {
            t: 'text',
            k: 'map_coords',
            label: 'Titik peta (lintang,bujur)',
            hint: 'Di Google Maps, klik kanan pada lokasi, lalu klik angka koordinat paling atas untuk menyalinnya. Contoh: -6.8835457,112.0428209',
            pattern: '^ *-?[0-9]{1,3}([.][0-9]+)? *, *-?[0-9]{1,3}([.][0-9]+)? *$',
            patternMsg: 'Tulis dua angka dipisah koma, contoh -6.8835457,112.0428209.',
          },
          {
            t: 'url',
            k: 'map_url',
            label: 'Tautan profil Google Maps',
            hint: 'Tombol "Buka di Google Maps" memakai tautan ini. Contoh: https://maps.app.goo.gl/...',
          },
        ],
      },
      {
        title: 'Alamat dan sosial media',
        fields: [
          area('address', 'Alamat Head Office (Tuban)', 'Tampil di footer, data Google, dan peta.'),
          area(
            'office_address',
            'Alamat Office (Malang)',
            'Kantor kedua. Tampil di footer dan data Google. Kosongkan bila tidak dipakai.',
          ),
          {
            t: 'url',
            k: 'instagram',
            label: 'Instagram',
            hint: 'Tautan lengkap, mis. https://www.instagram.com/bangun_asa',
          },
          { t: 'url', k: 'tiktok', label: 'TikTok', hint: 'Tautan lengkap, mis. https://www.tiktok.com/@bangun_asa' },
        ],
      },
    ],
  },
  {
    id: 'pelacakan',
    label: 'Pelacakan iklan',
    nav: 'data',
    kind: 'data',
    file: 'tracking.json',
    desc: 'Kode untuk mengukur iklan dan statistik di Google, TikTok, dan Meta. Boleh dikosongkan.',
    groups: [
      {
        title: 'Kode pelacakan',
        fields: [
          {
            t: 'text',
            k: 'ga4_id',
            label: 'ID Google Analytics 4',
            hint: 'Dari analytics.google.com > Admin > Aliran data. Format G-XXXXXXXXXX.',
            pattern: '^(G-[A-Z0-9]{6,14})?$',
            patternMsg: 'Format: G-XXXXXXXXXX.',
          },
          {
            t: 'text',
            k: 'tiktok_pixel_id',
            label: 'ID TikTok Pixel',
            hint: 'Dari TikTok Ads Manager > Events > Web Events.',
            pattern: '^([A-Z0-9]{15,30})?$',
            patternMsg: 'Salin kode Pixel dari TikTok Ads Manager.',
          },
          {
            t: 'text',
            k: 'meta_pixel_id',
            label: 'ID Meta Pixel (Facebook dan Instagram)',
            hint: 'Dari Meta Events Manager.',
            pattern: '^([0-9]{8,20})?$',
            patternMsg: 'Hanya angka.',
          },
        ],
      },
    ],
  },
];

/**
 * Tandai bagian dan kelompok yang hanya untuk akun owner. Daftarnya satu sumber dengan server
 * (public/admin/api/owner-only.json), jadi menu dan pagar server tidak bisa berbeda.
 * Berkas yang masuk daftar files terkunci utuh. Selain itu kelompok copy jadi owner bila semua kolomnya di daftar,
 * dan bagian jadi owner bila semua kelompoknya owner.
 */
const isOwnerKey = (k: string) => ownerRules.copy.some((p) => k.startsWith(p));
for (const s of SECTIONS) {
  if (s.kind === 'data' || ownerRules.files.includes(s.file)) {
    s.owner = ownerRules.files.includes(s.file);
    for (const g of s.groups) g.owner = s.owner;
    continue;
  }
  for (const g of s.groups) g.owner = g.fields.every((f) => isOwnerKey(f.k));
  s.owner = s.groups.every((g) => g.owner);
}

/** Jalur teks bawaan (dari id.ts / en.ts) untuk semua kolom copy, dipakai admin untuk "kembalikan ke bawaan". */
export function collectCopyPaths(): string[] {
  const out: string[] = [];
  for (const s of SECTIONS) if (s.kind === 'copy') for (const g of s.groups) for (const f of g.fields) out.push(f.k);
  return out;
}

export function getPath(obj: unknown, path: string): unknown {
  let node: unknown = obj;
  for (const k of path.split('.')) {
    if (node && typeof node === 'object') node = (node as Record<string, unknown>)[k];
    else return undefined;
  }
  return node;
}
