// SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
// SPDX-License-Identifier: Apache-2.0

export const pageCopy = {
  landing: {
    seoTitle: 'tikungcrops',
    eyebrow: 'Kabupaten Lamongan',
    steps: [
      {
        title: 'Pilih Wilayah dan Tanaman',
        body: 'Tentukan wilayah dan tanaman yang ingin dilihat.'
      },
      {
        title: 'Lihat Kalender Tanam',
        body: 'Baca musim tanam utama, jadwal setiap desa, dan curah hujan.'
      },
      {
        title: 'Buka Halaman Desa',
        body: 'Periksa kondisi sawah, jadwal, dan perkiraan panen desa.'
      }
    ],
    headline: 'Informasi Musim Tanam di Kecamatan Tikung',
    description: (units: number) =>
      `Padi menjadi tanaman pertama yang tersedia, lengkap dengan jadwal tanam, kondisi sawah, dan perkiraan panen ${units} desa di Kecamatan Tikung dari foto satelit. Jagung, kedelai, tebu, dan singkong menyusul.`,
    primaryCta: 'Cari Desa',
    secondaryCta: 'Lihat Kalender Tanam',
    tableToggle: 'Lihat Tabel',
    mapLoading: 'Memuat peta…',
    mapLabel: 'Peta petak sawah dan batas wilayah',
    mapFailed:
      'Peta tidak dapat ditampilkan pada perangkat ini. Seluruh angka tetap tersedia pada halaman ini.',

    snapshot: {
      eyebrow: 'Ringkasan',
      title: 'Kondisi Kecamatan Tikung',
      labels: {
        seasonOutside: 'mulai tanam berikutnya, rata-rata semua desa',
        seasonDuring: 'dari musim tanam utama',
        fallow: (ha: string) =>
          `sawah belum ditanami, dari ${ha} sawah yang diketahui`,
        rainPct: 'dibanding rata-rata 5 tahun',
        rainMm: (base: string) => `rata-rata 5 tahun di kecamatan ${base} mm`
      },
      season: {
        outside: 'Saat ini di luar musim tanam utama',
        during: (pct: string) =>
          `Musim tanam 1 berada pada ${pct} dari masa biasanya`,
        outsideBody: (month: string) =>
          `Menurut pola sejak tahun 2017, mulai tanam berikutnya pada bulan ${month}.`,
        duringBody: (to: string) =>
          `Menurut pola sejak tahun 2017, panen terakhir selesai pada bulan ${to}. Ini posisi pada kalender, bukan pengamatan lapangan.`
      },
      fallow: {
        title: (pct: string) => `${pct} sawah belum ditanami`,
        body: (bera: string, readable: string, unknown: string) =>
          `Sebanyak ${bera} dari ${readable} sawah belum ditanami. Sawah seluas ${unknown} belum diketahui.`
      },
      rain: {
        title: (month: string, word: string) => `Curah hujan ${month} ${word}`,
        body: (mm: string, base: string) =>
          `Tercatat ${mm} mm, sedangkan rata-rata 5 tahun di kecamatan ${base} mm.`,
        wetter: (p: string) => `${p} lebih basah dari rata-rata`,
        drier: (p: string) => `${p} lebih kering dari rata-rata`,
        above: 'di atas rata-rata',
        below: 'di bawah rata-rata',
        same: 'sama dengan rata-rata',
        veryDry: (month: string) => `Hujan ${month} hampir tidak ada`
      }
    },

    now: {
      title: (resting: boolean) =>
        resting
          ? 'Lahan Sawah Menunggu Musim Tanam'
          : 'Musim Tanam Sedang Berlangsung',
      body: (resting: boolean, pct: string, date: string) =>
        resting
          ? `Per ${date}, sebanyak ${pct} lahan sawah belum ditanami. Penanaman umumnya dimulai kembali setelah hujan turun.`
          : `Per ${date}, sebanyak ${pct} lahan sawah belum ditanami, sedangkan sisanya sedang ditanami atau menjelang panen.`,
      columns: { stage: 'Tahap', ha: 'Luas', share: 'Persentase' }
    },

    calendar: {
      short: 'Satu baris untuk satu musim tanam.',
      link: 'Buka Kalender Tanam',
      title: (month: string) =>
        `Musim Tanam Utama Umumnya Dimulai pada Bulan ${month}`,
      body: 'Setiap baris menunjukkan satu musim tanam, yang terbagi atas tahap tanam, tumbuh, dan panen. Baris paling bawah menandai tanggal hari ini.',
      today: 'Hari ini',
      plant: 'Mulai Tanam',
      harvest: 'Panen',
      phases: { sow: 'Tanam', grow: 'Tumbuh', harvest: 'Panen' },
      readout: (
        season: string,
        from: string,
        to: string,
        plant: string,
        harvest: string
      ) =>
        `${season}: ${from} sampai ${to}. Mulai tanam ${plant}, panen ${harvest}.`,
      seasons: {
        MT1: 'Musim Tanam Utama',
        MT2: 'Musim Tanam 2',
        MT3: 'Musim Tanam 3'
      },
      seasonNote: {
        MT1: 'Musim utama',
        MT2: 'Musim kedua',
        MT3: 'Tidak setiap tahun'
      },
      columns: {
        season: 'Musim',
        start: 'Mulai Musim',
        plant: 'Tanam',
        harvest: 'Panen',
        end: 'Selesai'
      }
    },

    rain: {
      title: 'Curah Hujan 12 Bulan Terakhir',
      body: (month: string, mm: string, normal: string) =>
        `Curah hujan bulan ${month} tercatat ${mm} mm, sedangkan rata-rata bulan tersebut di kecamatan sekitar ${normal} mm.`,
      advice: {
        dry: (m: string) =>
          `Hujan ${m} kurang dari biasanya, jadi tunggu hujan turun sebelum mulai tanam.`,
        ok: (m: string) => `Hujan ${m} tidak kurang dari biasanya.`
      },
      plain: {
        wetter: (m: string, p: string) =>
          `Hujan ${m} lebih banyak dari biasanya (${p}).`,
        drier: (m: string, p: string) =>
          `Hujan ${m} lebih sedikit dari biasanya (${p}).`,
        veryDry: (m: string) => `Hujan ${m} hampir tidak ada.`,
        above: (m: string) => `Hujan ${m} di atas rata-rata.`,
        below: (m: string) => `Hujan ${m} di bawah rata-rata.`,
        same: (m: string) => `Hujan ${m} sama dengan biasanya.`
      },
      actual: 'Curah hujan',
      normal: 'Rata-rata 5 tahun',
      band: 'Hujan paling sedikit dan paling banyak sejak 2017',
      readout: (label: string, mm: string, normal: string) =>
        `${label}: ${mm} mm, rata-rata ${normal} mm`,
      columns: {
        month: 'Bulan',
        mm: 'Curah Hujan (mm)',
        normal: 'Rata-rata 5 Tahun (mm)',
        lo: 'Terendah (mm)',
        hi: 'Tertinggi (mm)'
      }
    },

    progress: {
      title: 'Kemajuan Musim Tanam Utama',
      inSeason: (pct: string, from: string, to: string) =>
        `${pct} dari musim tanam utama telah berjalan, yaitu ${from} sampai ${to}.`,
      outside: (from: string) =>
        `Musim tanam 1 belum dimulai. Mulai tanam umumnya pada bulan ${from}.`,
      label: (pct: string) => `Kemajuan musim ${pct}`
    },

    schedule: {
      title: 'Jadwal Tanam dan Panen Setiap Desa',
      body: 'Jadwal disusun dari pola musim tanam sejak tahun 2017. Desa yang berada paling atas umumnya memulai tanam lebih awal.',
      today: 'Hari ini',
      readout: (unit: string, plant: string, harvest: string) =>
        `${unit}: mulai tanam ${plant}, panen ${harvest}`,
      hint: 'Sentuh garis warna untuk melihat tanggal.',
      legend: 'Garis warna menunjukkan masa dari mulai tanam sampai panen.',
      columns: { unit: 'Desa', plant: 'Mulai Tanam', harvest: 'Panen' }
    },

    harvest: {
      title: 'Perkiraan Panen 8 Minggu ke Depan',
      body: 'Desa dengan perkiraan panen paling awal berada di urutan teratas.',
      row: (week: string, ha: string) =>
        `Panen terbanyak minggu ${week}, total sekitar ${ha}`,
      empty: (month: string) =>
        `Belum terdapat panen besar dalam 8 minggu ke depan. Panen musim berikutnya umumnya paling banyak pada bulan ${month}.`,
      emptyTitle: 'Belum ada panen besar dalam 8 minggu ke depan',
      emptyBody: (month: string) =>
        `Panen musim berikutnya umumnya paling banyak pada bulan ${month}.`
    },

    desa: {
      title: 'Cari Desa',
      body: 'Masukkan nama desa, kemudian pilih desa untuk melihat jadwal tanam dan perkiraan panen.',
      search: 'Masukkan nama desa, misalnya Jotosanur…',
      empty: 'Desa tidak ditemukan. Periksa kembali penulisan nama desa.',
      paddy: (ha: string) => `Luas sawah ${ha}`
    },

    more: {
      title: 'Informasi Lainnya',
      items: [
        {
          to: '/kalender',
          icon: 'i-lucide-calendar-days',
          title: 'Kalender Tanam',
          description: 'Jadwal tanam dan panen setiap desa, curah hujan.'
        },
        {
          to: '/perbandingan',
          icon: 'i-lucide-chart-bar',
          title: 'Perbandingan Wilayah',
          description:
            'Perbandingan desa di Kecamatan Tikung, beserta ketepatan data.'
        }
      ]
    }
  },

  kalender: {
    map: {
      label: 'Peta desa di Kecamatan Tikung menurut waktu mulai tanam',
      hint: 'Sentuh desa untuk melihat tanggal mulai tanam.',
      early: 'Lebih awal',
      late: 'Lebih akhir'
    },
    seoTitle: 'Jadwal Tanam dan Panen Desa - tikungcrops',
    title: 'Kalender Tanam',
    description:
      'Jadwal tanam dan panen setiap desa di Kecamatan Tikung, disertai mulai tanam dan curah hujan.',
    views: { kalender: 'Kalender', peta: 'Peta', tabel: 'Tabel' },
    measureLabel: 'Ukuran',
    measures: { plant: 'Mulai Tanam', harvest: 'Panen' },
    mapTitle: (measure: string) => `Peta Desa Menurut ${measure}`,
    tableTitle: 'Jadwal Tanam dan Panen Setiap Desa',
    tableBody: 'Klik judul kolom untuk mengurutkan.',
    tableDetail: 'Garis warna menunjukkan musim tanam sejak 1 September.',
    trend: 'Musim',
    search: 'Cari desa…',
    notesLink: {
      text: 'Jadwal merupakan perkiraan dari foto satelit.',
      link: 'Baca penggunaan data'
    }
  },

  bandingkan: {
    seoTitle: 'Perbandingan Wilayah - tikungcrops',
    title: 'Perbandingan Wilayah',
    description:
      'Perbandingan desa di Kecamatan Tikung menurut luas sawah, berapa kali tanam padi, dan sawah yang ada tanamannya.',
    map: {
      label: (metric: string) => `Peta desa menurut ${metric}`,
      hint: 'Sentuh wilayah untuk melihat nilainya.',
      low: 'Lebih rendah',
      high: 'Lebih tinggi'
    },
    views: { peta: 'Peta', tabel: 'Tabel' },
    tableTitle: 'Tabel Desa di Kecamatan Tikung',
    tableUnit: 'Desa',
    trend: {
      title: 'Berapa Kali Tanam dari Tahun ke Tahun',
      body: (from: number, to: number) =>
        `Rata-rata jumlah musim tanam setiap desa pada tahun ${from} sampai ${to}. Garis yang naik berarti sawah makin sering ditanami.`,
      value: (last: string, delta: number) =>
        `${last} kali setahun, ${delta > 0.05 ? 'naik' : delta < -0.05 ? 'turun' : 'tetap'}`,
      label: (unit: string, last: string, delta: number) =>
        `Berapa kali tanam Desa ${unit}: ${last} kali setahun, ${delta > 0.05 ? 'naik' : delta < -0.05 ? 'turun' : 'tetap'}`
    },
    tableBody: 'Klik judul kolom untuk mengurutkan.',
    tableDetail:
      'Garis tipis di bawah angka menunjukkan besarnya dibanding desa lain.',
    /**
     * Label when observations end for planted fields in a comparison.
     *
     * @param date - Formatted observation cutoff, or null when unavailable.
     * @returns Cutoff text for planted fields, or a message for an unavailable date.
     */
    observation: (date: string | null) => date
      ? `Angka sawah yang ada tanamannya memakai pengamatan hingga ${date}.`
      : 'Tanggal pengamatan untuk angka sawah yang ada tanamannya tidak tersedia.',
    search: 'Cari desa…',
    metricLabel: 'Ukuran',
    metrics: {
      sawah: {
        label: 'Luas Sawah',
        title: 'Luas Sawah Setiap Desa',
        short: 'Luas sawah menurut peta Lahan Baku Sawah.',
        body: 'Luas sawah menurut peta Lahan Baku Sawah.',
        value: (v: number) => `${Math.round(v).toLocaleString('id-ID')} ha`
      },
      intensitas: {
        label: 'Berapa Kali Tanam',
        title: (year: number | null) =>
          `Berapa Kali Sawah Ditanami Setahun, Tahun ${String(year ?? '-')}`,
        short: 'Jumlah musim tanam per hektare dalam setahun.',
        body: 'Rata-rata jumlah musim tanam yang tercatat satelit pada satu hektare sawah dalam setahun. Angka 2 berarti sawah ditanami dua kali. Semua tanaman dihitung, tidak hanya padi.',
        value: (v: number) =>
          `${v.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kali setahun`
      },
      tumbuh: {
        label: 'Sawah yang Ada Tanamannya',
        title: 'Sawah yang Ada Tanamannya Setiap Desa',
        short: 'Sawah yang sedang ditanami atau menjelang panen.',
        body: 'Bagian sawah yang sedang ditanami atau menjelang panen.',
        value: (v: number) =>
          v.toLocaleString('id-ID', {
            style: 'percent',
            maximumFractionDigits: 0
          })
      }
    },
    rank: (n: number) => `${n}.`,
    here: 'Tikung',
    empty: 'Data untuk perbandingan ini belum tersedia.',

    accuracy: {
      title: 'Ketepatan Data',
      short: (years: string, units: number) =>
        `Luas padi dari satelit dibandingkan dengan luas panen BPS di ${units} desa pada tahun ${years}.`,
      detail:
        'Luas seluruh tanaman dari satelit lebih besar karena peta lahan pertanian juga memuat jagung dan tegalan. Kemiripan urutan bernilai 0 sampai 1, dan semakin mendekati 1 semakin mirip urutan desa dari satelit dengan urutan dari BPS.',
      statRatio: (year: number) =>
        `Luas padi dari satelit dibanding data BPS, tahun ${year}`,
      statR: 'Kemiripan urutan desa dengan BPS (0 sampai 1)',
      scatterNote: (year: number) =>
        `Titik pada grafik menunjukkan luas padi tahun ${year}. Data tahun tersebut tidak dipakai saat cara mengenali padi disusun.`,
      x: 'Luas panen padi BPS (ha)',
      y: 'Luas padi dari satelit (ha)',
      equalNote:
        'Garis putus-putus menunjukkan luas satelit sama dengan luas BPS.',
      readout: (unit: string, ref: string, sat: string) =>
        `${unit}: BPS ${ref}, satelit ${sat}`,
      hint: 'Sentuh titik untuk melihat nama desa.',
      cropNames: { rice: 'Padi', all_crops: 'Seluruh Tanaman' } as Record<string, string>,
      summaryColumns: {
        year: 'Tahun',
        crop: 'Tanaman',
        r: 'Kemiripan Urutan',
        ratio: 'Luas Satelit terhadap BPS'
      },
      columns: { unit: 'Desa', reference: 'BPS', satellite: 'Satelit' }
    }
  },

  desa: {
    seoTitle: (unit: string) => `Desa ${unit} - tikungcrops`,
    title: (unit: string) => `Desa ${unit}`,
    description: (unit: string) =>
      `Kondisi sawah padi, jadwal tanam, dan perkiraan panen Desa ${unit}.`,
    summary: {
      /**
       * Describe planting and harvest dates from past growing seasons.
       *
       * @param plant - Formatted typical planting date.
       * @param harvest - Formatted typical harvest date.
       * @returns Planting and harvest summary for historical context.
       */
      usual: (plant: string, harvest: string) =>
        `Menurut pola musim sebelumnya, tanam biasanya dimulai sekitar ${plant} dan panen sekitar ${harvest}.`,
      onset: (d: number, year: number) =>
        d >= 7
          ? `Pada musim tanam terakhir yang tercatat (${year}), mulai tanamnya ${d} hari lebih lambat dari rata-rata.`
          : d <= -7
            ? `Pada musim tanam terakhir yang tercatat (${year}), mulai tanamnya ${-d} hari lebih awal dari rata-rata.`
            : `Pada musim tanam terakhir yang tercatat (${year}), mulai tanamnya sama dengan rata-rata.`
    },
    groups: {
      conditions: 'Kondisi dan Jadwal',
      history: 'Riwayat dan Panen',
      context: 'Perbandingan dan Hujan'
    },
    photo: {
      alt: (unit: string) => `Garis batas Desa ${unit}`
    },
    back: 'Daftar Desa',
    rainOwn: (mm: string) => `Rata-rata 5 tahun di desa ini ${mm} mm.`,
    timing: {
      /**
       * Describe a typical planting date before planting season begins.
       *
       * @param plant - Formatted typical planting date.
       * @returns Planting text based on past seasons.
       */
      before: (plant: string) =>
        `Menurut pola musim sebelumnya, tanam biasanya dimulai sekitar ${plant}.`,
      /**
       * Describe a typical planting date and how many days remain until planting.
       *
       * @param days - Days remaining until typical planting.
       * @param plant - Formatted typical planting date.
       * @returns Planting text with days remaining.
       */
      near: (days: number, plant: string) =>
        `Menurut pola musim sebelumnya, tanam biasanya dimulai sekitar ${plant} (${days} hari lagi).`,
      during: 'Menurut pola musim sebelumnya, masa ini biasanya termasuk musim tanam utama.',
      /**
       * Describe a typical harvest date near harvest time.
       *
       * @param harvest - Formatted typical harvest date.
       * @returns Harvest text based on past seasons.
       */
      harvestSoon: (harvest: string) => `Menurut pola musim sebelumnya, panen biasanya sekitar ${harvest}.`
    },
    mine: 'Jadikan Desa Saya',
    isMine: 'Desa Saya',
    mineHelp:
      'Desa Saya menyimpan desa ini di perangkat ini, supaya mudah dibuka dari halaman depan.',
    mineOpen: (unit: string) => `Buka Desa Saya: ${unit}`,
    share: 'Bagikan lewat WhatsApp',
    shareText: (unit: string, summary: string) =>
      `Desa ${unit}. ${summary}`.trim(),
    notFound: 'Desa tidak ditemukan.',
    now: {
      title: 'Kondisi Terkini',
      missing: 'Data kondisi sawah di desa ini tidak tersedia.',
      unknown: 'Kondisi sawah di desa ini belum diketahui dari data satelit.'
    },
    schedule: {
      title: 'Jadwal Musim Tanam Utama',
      body: 'Tanggal umum berdasarkan pola musim tanam sejak tahun 2017.',
      plant: 'Mulai Tanam',
      harvest: 'Panen',
      none: 'Data musim tanam sebelumnya di desa ini belum cukup untuk menyusun jadwal.'
    },
    harvest: {
      title: 'Perkiraan Panen Mingguan',
      /**
       * Describe forecast coverage from observation cutoff to final display date.
       *
       * @param cutoff - Formatted observation cutoff.
       * @param end - Formatted final day in forecast coverage.
       * @returns Coverage text with both dates.
       */
      coverage: (cutoff: string, end: string) => `Batas pengamatan ${cutoff}. Batas akhir penayangan perkiraan panen di situs ini adalah ${end}.`,
      /**
       * Describe estimated harvest area for one Monday-start week.
       *
       * @param week - Formatted date of Monday at start of forecast week.
       * @param hectares - Formatted estimate with hectares as unit.
       * @returns Display text for a weekly estimate.
       */
      row: (week: string, hectares: string) => `Pekan mulai ${week}, sekitar ${hectares}`,
      /**
       * Describe peak harvest and dates for displayed forecast weeks.
       *
       * @param peak - Formatted Monday date for week with highest estimated harvest.
       * @param first - Formatted Monday date for first displayed week.
       * @param last - Formatted Monday date for last displayed week.
       * @returns Forecast text with peak harvest week and display dates.
       */
      summary: (peak: string, first: string, last: string) =>
        `Perkiraan panen tertinggi ada pada pekan yang dimulai ${peak}. Pekan yang ditampilkan mulai ${first} hingga ${last}.`,
      status: {
        unavailable: 'Berkas perkiraan panen tidak tersedia.',
        invalidDate: 'Tanggal acuan perkiraan panen tidak tersedia atau tidak sah.',
        pending: 'Tanggal hari ini digunakan untuk memilih pekan yang masih dapat ditampilkan di situs ini.',
        future: 'Tanggal batas pengamatan masih di masa depan. Perkiraan belum dapat ditampilkan.',
        expired: 'Batas waktu penayangan perkiraan panen di situs ini sudah lewat.',
        none: 'Tidak ada perkiraan panen untuk desa ini pada pekan yang tersisa dalam cakupan data.',
        belowThreshold: 'Semua perkiraan panen yang tersedia untuk pekan yang tersisa kurang dari 0,5 ha, batas minimum untuk ditampilkan.',
        available: ''
      }
    },
    compare: {
      title: 'Perbandingan dengan Desa Lain',
      body: 'Setiap peringkat mencakup desa di Kecamatan Tikung yang memiliki data untuk ukuran tersebut. Nomor 1 berarti angkanya paling besar. Berapa Kali Tanam adalah rata-rata berapa kali satu petak sawah ditanami dalam setahun.',
      place: (place: number, total: number) =>
        `Nomor ${place} dari ${total} desa`,
      basisTumbuh: (growing: string, known: string) =>
        ` (${growing} dari ${known} sawah yang diketahui)`,
      link: 'Lihat Perbandingan Seluruh Desa'
    },
    map: {
      title: 'Letak Sawah'
    }
  }
}
