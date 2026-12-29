// SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
// SPDX-License-Identifier: Apache-2.0

// The register follows the website of Kementerian Pertanian (pertanian.go.id).
// Text is formal and impersonal, and it never addresses the reader as "Anda".
// Headings and menu labels use Title Case, and body text uses sentence case.
// Abbreviations are written out in full, and numbers use the Indonesian format.
// Text never names a colour, because colours come from the theme and can change.

import { pageCopy } from '../content/copy-pages'

const privacyLink = { label: 'Privasi', to: '/privasi' }
const feedbackLink = { label: 'Saran dan Laporan', to: '/masukan' }

export const COPY = {
  site: {
    title: 'tikungcrops',
    subtitle: 'Kalender Tanam Kecamatan Tikung',
    detail: 'Lihat penjelasan',
    skip: 'Lewati ke Konten Utama',
    /**
     * Warn visitors when observations are more than 30 days old.
     *
     * @param date - Formatted observation cutoff.
     * @returns Warning text for older observations.
     */
    stale: (date: string) => `Batas pengamatan ${date}, lebih dari 30 hari yang lalu. Kondisi sawah mungkin sudah berubah.`,
    advice:
      'Untuk keputusan tanam, tanyakan juga kepada penyuluh pertanian di kantor kecamatan. Informasi dalam web ini merupakan perkiraan dari foto satelit.',
    search: 'Cari Desa',
    download: {
      label: 'Unduh Data',
      files: [
        { label: 'Ringkasan desa', file: 'meta.json' },
        { label: 'Kondisi sawah', file: 'current.json' },
        { label: 'Prakiraan panen', file: 'outlook.json' },
        { label: 'Musim tanam', file: 'seasons.json' },
        { label: 'Curah hujan', file: 'rain.json' },
        { label: 'Berapa kali tanam', file: 'intensity.json' },
        { label: 'Ketepatan data', file: 'validation.json' },
        { label: 'Batas desa', file: 'boundaries.geojson' }
      ]
    },
    /**
     * Label an observation cutoff for current figures.
     *
     * @param date - Formatted observation cutoff, or null when unavailable.
     * @returns Cutoff label or a message for an unavailable date.
     */
    updated: (date: string | null) => date ? `Batas pengamatan ${date}.` : 'Tanggal batas pengamatan tidak tersedia.',
    /**
     * Label an export date in UTC.
     *
     * @param date - Formatted UTC export date, or null when unavailable.
     * @returns Export label or a message for an unavailable date.
     */
    exported: (date: string | null) => date ? `Data diekspor pada ${date} (UTC).` : 'Tanggal ekspor data tidak tersedia.',
    footer: {
      pages: 'Halaman',
      data: 'Unduh Data',
      info: 'Informasi',
      infoLinks: [
        { label: 'Tentang Situs', to: '/tentang' },
        { label: 'Sumber Data', to: '/tentang#sumber' },
        { label: 'Penggunaan Data', to: '/tentang#catatan' },
        { label: 'Tanya Jawab (FAQ)', to: '/faq' }
      ],
      visitorLinks: [privacyLink, feedbackLink],
      copyright: 'Copyright © 2026 Tri Rianto Utomo'
    },
    recovery: {
      notFound: 'Halaman Tidak Ditemukan',
      unavailable: 'Halaman Tidak Dapat Dibuka',
      detail: 'Buka Beranda untuk melanjutkan.'
    },
    privacy: {
      title: privacyLink.label,
      description: 'Informasi tentang pilihan yang disimpan di peramban dan layanan yang menerima data saat tikungcrops digunakan.',
      preferences: {
        title: 'Pilihan di Peramban',
        village: 'Saat tombol “Jadikan Desa Saya” dipilih, peramban menyimpan pilihan desa dalam kuki selama satu tahun. Pilihan ini memudahkan membuka desa tersebut dari Beranda. Untuk menghapusnya, buka halaman desa yang tersimpan lalu tekan tombol “Desa Saya”.',
        theme: 'Peramban menyimpan pilihan tema tampilan di penyimpanan lokal.'
      },
      services: {
        title: 'Layanan Lain',
        cloudflare: 'Cloudflare melayani permintaan ke situs ini, termasuk permintaan yang membawa kuki pilihan desa. Pencatatan diaktifkan untuk permintaan yang menjalankan Cloudflare Worker.',
        map: 'Saat peta interaktif dimuat, peramban meminta data peta dari OpenFreeMap. Layanan itu menerima permintaan tersebut beserta alamat IP koneksi.',
        share: 'Saat tombol “Bagikan lewat WhatsApp” dipilih, situs membuka WhatsApp dengan tautan halaman desa dan teks yang sudah disiapkan.'
      }
    },
    feedback: {
      title: feedbackLink.label,
      description: 'Sampaikan saran atau laporkan masalah di tikungcrops melalui GitHub Issues.',
      access: 'Laporan dan komentar di GitHub Issues dapat dibaca siapa saja.',
      details: 'Sebutkan halaman dan masalah yang ditemukan. Hindari mencantumkan nomor telepon, alamat, atau informasi pribadi lain.',
      action: { label: 'Buka GitHub Issues', to: 'https://github.com/shuretokki/tikungcrops/issues' }
    }
  },

  nav: {
    beranda: 'Beranda',
    kalender: 'Kalender Tanam',
    bandingkan: 'Perbandingan Wilayah',
    tentang: 'Tentang',
    faq: 'FAQ'
  },

  // The pick lists follow the entry steps of the FAO Crop Calendar: choose the place, choose the crop, then search.
  // Only rice in Kecamatan Tikung is finished. The other choices are listed so the site is ready for them.
  // Crops follow KATAM Terpadu (padi, jagung, kedelai) and the five crops of ASEAN AFSIS (padi, jagung, tebu, kedelai, singkong).
  scope: {
    title: 'Pilih Tanaman',
    place: 'Data tersedia untuk Kecamatan Tikung.',
    region: 'Wilayah',
    crop: 'Tanaman',
    soon: 'segera',
    regions: [{ value: 'tikung', label: 'Kecamatan Tikung', ready: true }],
    crops: [
      { value: 'padi', label: 'Padi', image: '/crops/padi.jpg', ready: true },
      {
        value: 'jagung',
        label: 'Jagung',
        image: '/crops/jagung.jpg',
        ready: false
      },
      {
        value: 'kedelai',
        label: 'Kedelai',
        image: '/crops/kedelai.jpg',
        ready: false
      },
      { value: 'tebu', label: 'Tebu', image: '/crops/tebu.jpg', ready: false },
      {
        value: 'singkong',
        label: 'Singkong',
        image: '/crops/singkong.jpg',
        ready: false
      }
    ],
    note: 'Pilihan bertanda segera sedang disiapkan.',
    summary: (crop: string, region: string) => `${crop} di ${region}`,
    change: 'Ganti',
    go: 'Lihat Kalender Tanam'
  },

  tentang: {
    seoTitle: 'Tentang Situs - tikungcrops',
    eyebrow: 'Tentang',
    title: 'Untuk Apa Situs Ini?',
    purpose: [
      'tikungcrops menampilkan kondisi sawah, jadwal tanam, dan perkiraan panen dari foto satelit, sampai tingkat desa. Informasi ini membantu petani, penyuluh pertanian, dan dinas merencanakan tanam, menyiapkan benih dan pupuk, serta memperkirakan kapan panen datang.',
      'Situs ini dibuat sebagai penelitian mahasiswa dan belum menggantikan layanan resmi dari Kementerian Pertanian.'
    ],
    helps: {
      title: 'Siapa yang Terbantu',
      items: [
        {
          icon: 'i-lucide-sprout',
          title: 'Petani',
          body: 'Melihat kapan desa mulai menanam dan kapan panen biasanya datang.'
        },
        {
          icon: 'i-lucide-users',
          title: 'Penyuluh pertanian',
          body: 'Memantau kondisi dan mulai tanam setiap desa binaan.'
        },
        {
          icon: 'i-lucide-landmark',
          title: 'Dinas pertanian',
          body: 'Membandingkan desa dan kecamatan untuk perencanaan benih, pupuk, dan panen.'
        },
        {
          icon: 'i-lucide-microscope',
          title: 'Peneliti',
          body: 'Mengunduh data dan memeriksa ketepatannya terhadap data BPS.'
        }
      ]
    },
    how: {
      title: 'Cara Memakai',
      steps: [
        'Pilih wilayah dan tanaman pada halaman Beranda.',
        'Buka Kalender Tanam untuk melihat musim tanam utama, jadwal setiap desa, mulai tanam, dan curah hujan.',
        'Buka halaman desa untuk melihat kondisi, jadwal, riwayat musim, dan perkiraan panen desa tersebut.',
        'Bandingkan desa atau kecamatan pada halaman Perbandingan.',
        'Unduh data dalam bentuk berkas dari bagian bawah halaman.'
      ]
    },
    coverage: {
      title: 'Cakupan Saat Ini dan Rencana',
      columns: { item: 'Cakupan', status: 'Status', note: 'Keterangan' },
      ready: 'Tersedia',
      planned: 'Disiapkan',
      rows: [
        {
          item: 'Padi di Kecamatan Tikung',
          ready: true,
          note: '13 desa, data foto satelit sejak Oktober 2017.'
        },
        {
          item: 'Jagung, kedelai, tebu, dan singkong',
          ready: false,
          note: 'Belum diolah. Perhitungan saat ini khusus padi.'
        }
      ]
    },
    sources: {
      title: 'Sumber Data',
      items: [
        {
          name: 'Copernicus Sentinel-1 (ESA)',
          href: 'https://sentiwiki.copernicus.eu/web/s1-mission'
        },
        {
          name: 'Copernicus Sentinel-2 (ESA). Contains modified Copernicus Sentinel data 2026',
          href: 'https://sentiwiki.copernicus.eu/web/s2-mission'
        },
        { name: 'CHIRPS', href: 'https://www.chc.ucsb.edu/data/chirps' },
        { name: 'ESA WorldCover', href: 'https://esa-worldcover.org' },
        { name: 'Lahan Baku Sawah (BIG)', href: 'https://www.big.go.id' },
        {
          name: 'BPS dan Dinas Pertanian',
          href: 'https://lamongankab.bps.go.id'
        },
        {
          name: 'geoBoundaries (OCHA ROAP, BPS 2019), CC BY 3.0 IGO',
          href: 'https://www.geoboundaries.org'
        },
        {
          name: 'OpenFreeMap, © OpenStreetMap contributors',
          href: 'https://openfreemap.org'
        },
        {
          name: 'Foto tanaman, Wikimedia Commons. Kedelai: United Soybean Board, CC BY 2.0. Tebu: Sarah and Jason, CC BY-SA 2.0',
          href: 'https://commons.wikimedia.org'
        }
      ]
    },
    notes: {
      title: 'Penggunaan Data',
      body: 'Jadwal merupakan perkiraan dari foto satelit dan bukan pengganti informasi dari penyuluh pertanian.',
      items: [
        'Pada musim hujan, awan sering menutupi awal musim sehingga perkiraan dapat meleset tiga sampai lima minggu. Pada musim kemarau, bedanya sekitar satu sampai dua minggu.',
        'Sejak tahun 2022, satelit yang dipakai lebih jarang melintas sehingga sebagian musim tanam padi tidak terlihat.'
      ]
    },
    researcher: 'Untuk Peneliti',
    faqLink: 'Baca Tanya Jawab (FAQ)'
  },

  faq: {
    seoTitle: 'Tanya Jawab - tikungcrops',
    title: 'Tanya Jawab',
    description:
      'Jawaban singkat untuk pertanyaan yang sering muncul tentang tikungcrops.',
    items: [
      {
        q: 'Apa itu tikungcrops?',
        a: [
          'Situs yang menunjukkan kapan sawah di desa biasanya mulai ditanami dan dipanen, serta kondisi sawahnya, dari foto yang diambil satelit. Saat ini hanya untuk padi di Kecamatan Tikung.'
        ]
      },
      {
        q: 'Untuk siapa situs ini?',
        a: [
          'Untuk petani, penyuluh pertanian, dinas pertanian, dan peneliti. Penjelasan lengkap ada pada halaman Tentang.'
        ]
      },
      {
        q: 'Wilayah dan tanaman apa yang tersedia?',
        a: [
          'Padi di 13 desa Kecamatan Tikung. Jagung, kedelai, tebu, dan singkong sedang disiapkan dan belum dapat dipilih.'
        ]
      },
      {
        q: 'Dari mana datanya?',
        a: [
          'Dari foto satelit milik Badan Antariksa Eropa, data curah hujan, peta sawah dari pemerintah, dan data panen resmi dari Badan Pusat Statistik dan dinas pertanian. Nama lengkapnya ada di bagian Sumber Data pada halaman Tentang.'
        ]
      },
      {
        q: 'Seberapa sering data diperbarui?',
        a: [
          'Data diperbarui jika ada foto satelit baru yang sudah diolah. Tanggal data terakhir tertera di bagian bawah setiap halaman.'
        ]
      },
      {
        q: 'Mengapa data lebih lama dari hari ini?',
        a: [
          'Satelit hanya lewat beberapa hari sekali, awan sering menutupi sawah, dan pengolahan memerlukan waktu. Karena itu data selalu tertinggal dari hari ini.'
        ]
      },
      {
        q: 'Bagaimana tahap sawah ditentukan?',
        a: [
          'Satelit melihat air yang menggenang saat sawah ditanami, lalu melihat warna hijau tanaman yang makin tua. Tanaman yang paling hijau berarti panen tinggal beberapa minggu lagi. Sawah yang kosong setelah panen disebut belum ditanami.'
        ]
      },
      {
        q: 'Mengapa sebagian sawah tidak diketahui?',
        a: [
          'Awan menutupi sawah sehingga satelit tidak dapat melihatnya. Sawah itu tidak dihitung dalam angka persen.'
        ]
      },
      {
        q: 'Seberapa tepat jadwal tanam dan panen?',
        a: [
          'Jadwal adalah perkiraan dari pola sejak tahun 2017. Pada musim hujan perkiraan bisa meleset tiga sampai lima minggu, dan pada musim kemarau satu sampai dua minggu. Tanggalnya belum dicocokkan dengan catatan petani.'
        ]
      },
      {
        q: 'Seberapa tepat luas sawah dan padi?',
        a: [
          'Di Kecamatan Tikung, luas padi dari satelit mendekati data BPS untuk setiap desa. Hasil pemeriksaan ada di bagian Ketepatan Data pada halaman Tentang.'
        ]
      },
      {
        q: 'Apa arti mulai tanam lebih lambat dari rata-rata?',
        a: [
          'Mulai tanam musim terakhir dibandingkan dengan rata-rata lima musim sebelumnya. Jika beda harinya 7 hari atau lebih, desa diberi tanda lebih lambat. Angka ini perkiraan dan bisa meleset beberapa minggu.'
        ]
      },
      {
        q: 'Mengapa angka berapa kali tanam berbeda dengan jumlah panen padi?',
        a: [
          'Angka itu menghitung semua tanaman di sawah, tidak hanya padi, karena cara satelit mengenali padi kadang melewatkan sebagian padi.'
        ]
      },
      {
        q: 'Bolehkah data diunduh dan dipakai?',
        a: [
          'Boleh. Data dapat diunduh dari bagian bawah setiap halaman. Sebutkan sumber datanya saat memakainya, dan periksa izin setiap sumber di halaman Tentang.'
        ]
      },
      {
        q: 'Apakah situs ini menggantikan penyuluh pertanian?',
        a: [
          'Tidak. Informasi di sini hanya perkiraan dari foto satelit. Untuk keputusan tanam, tanyakan juga kepada penyuluh pertanian di kantor kecamatan.'
        ]
      },
      {
        q: 'Bagaimana menghubungi pengelola?',
        a: ['Saran dan laporan masalah dapat disampaikan melalui GitHub Issues.'],
        link: feedbackLink
      }
    ]
  },

  stages: {
    planted: 'Sedang Ditanami',
    peaked: 'Menjelang Panen',
    fallow: 'Belum Ditanami',
    unknown: 'Belum Diketahui'
  },

  history: {
    title: 'Musim Tanam Sebelumnya',
    body: 'Mulai tanam sampai panen pada setiap musim tanam utama yang tercatat sejak tahun 2017. Musim ditulis dengan tahun tanam dan tahun panen.',
    label: (year: number) => `${year - 1}/${String(year).slice(2)}`,
    note: 'Tanggal diperkirakan dari foto satelit.',
    columns: {
      season: 'Musim',
      plant: 'Mulai Tanam',
      harvest: 'Panen',
      ha: 'Luas Padi'
    }
  },

  onset: {
    title: 'Mulai Tanam Dibanding Rata-rata 5 Musim',
    body: 'Mulai tanam musim tanam utama terakhir yang tercatat di setiap desa, dibandingkan dengan rata-rata musim-musim sebelumnya di desa itu.',
    value: (d: number) =>
      d === 0
        ? 'Sama dengan rata-rata'
        : d > 0
          ? `${d} hari lebih lambat`
          : `${-d} hari lebih awal`,
    card: 'Mulai Tanam',
    seasonOf: (year: number) => `musim ${year}`,
    short: (d: number) =>
      d >= 7 ? 'Lebih Lambat' : d <= -7 ? 'Lebih Awal' : 'Sama Saja',
    cardDetail: (year: number, shift: number, plant: string, mean: string) =>
      `Dibandingkan musim-musim sebelumnya di desa ini, bukan dengan desa lain. Tahun ${year}: ${shift === 0 ? 'sama dengan rata-rata' : shift > 0 ? `${shift} hari lebih lambat dari rata-rata` : `${-shift} hari lebih awal dari rata-rata`}. Mulai tanam ${plant}, rata-rata sebelumnya ${mean}.`,
    late: 'Lebih Lambat',
    lateAfter: 7,
    columns: {
      unit: 'Desa',
      plant: 'Mulai Tanam',
      mean: 'Rata-rata Sebelumnya',
      shift: 'Beda (hari)'
    }
  },

  stageNote: '',

  stageHelp: {
    planted: 'Padi sudah ditanam dan sedang tumbuh.',
    peaked:
      'Tanaman berada pada hijau terbanyak. Panen biasanya tinggal beberapa minggu lagi.',
    fallow: 'Lahan setelah panen dan belum ditanami kembali.',
    unknown: 'Satelit tidak dapat membaca kondisi lahan.'
  },

  tip: {
    wetter: (p: string) => `${p} lebih basah dari rata-rata`,
    drier: (p: string) => `${p} lebih kering dari rata-rata`,
    average: 'Sama dengan rata-rata',
    plant: 'Mulai tanam',
    harvest: 'Panen',
    start: 'Mulai musim',
    end: 'Akhir panen',
    days: (n: number) => `${n} hari`,
    span: 'Lama dari tanam sampai panen',
    since: 'Berdasarkan pola musim tanam sejak tahun 2017.',
    reference: 'BPS',
    satellite: 'Satelit',
    diff: 'Beda',
    mapHint: 'Pilih untuk melihat jadwal desa.',
    today: (date: string) => `Per ${date}`,
    range: 'Hujan paling sedikit dan paling banyak sejak 2017'
  },

  ...pageCopy
}
