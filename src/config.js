export const KONTAK = {
  wa: '081224896898',
  waLink: 'https://wa.me/6281224896898',
  email: 'rsjsambanglihum@kalselprov.go.id',
  alamat:
    'Jl. Gubernur Soebardjo Jl. Gubernur Syarkawi No.Km. 3, RW.9, Gambut, Kec. Gambut, Kabupaten Banjar, Kalimantan Selatan 70722',
  peta: 'https://www.google.com/maps?q=-3.4011881161123267,114.70620452627809&z=14&output=embed',
  petaLink: 'https://www.google.com/maps?q=-3.4011881161123267,114.70620452627809',
};

// Ikon & warna per kategori (berdasarkan nama dari API). Kategori baru memakai fallback.
const GAYA_KATEGORI = {
  kesehatan: { ikon: 'bi-heart-pulse', warna: 'teal' },
  masyarakat: { ikon: 'bi-people', warna: 'amber' },
  etika: { ikon: 'bi-shield-check', warna: 'violet' },
  peraturan: { ikon: 'bi-journal-text', warna: 'sky' },
};
const WARNA_CADANGAN = ['rose', 'lime', 'teal', 'amber', 'violet', 'sky'];

export function gayaKategori(nama = '') {
  const kunci = String(nama).trim().toLowerCase();
  if (GAYA_KATEGORI[kunci]) return GAYA_KATEGORI[kunci];
  // warna stabil dari nama, agar kategori baru tetap konsisten di semua halaman
  const h = [...kunci].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0);
  return { ikon: 'bi-folder2-open', warna: WARNA_CADANGAN[h % WARNA_CADANGAN.length] };
}

export const KEUNGGULAN = [
  {
    ikon: 'bi-collection',
    judul: 'Modul lengkap',
    isi: 'Materi mencakup berbagai aspek keperawatan, disusun interaktif dan mudah dipahami, lengkap dengan simulasi kasus nyata.',
  },
  {
    ikon: 'bi-clock-history',
    judul: 'Akses fleksibel',
    isi: 'Belajar kapan saja dan di mana saja. Atur waktu belajar sesuai kebutuhan Anda.',
  },
  {
    ikon: 'bi-person-check',
    judul: 'Dukungan ahli',
    isi: 'Dibimbing praktisi keperawatan berpengalaman di RSJ Sambang Lihum yang siap menjawab pertanyaan Anda.',
  },
];

export const CAKUPAN = [
  { judul: 'Dasar-dasar keperawatan', isi: 'Anatomi manusia, terminologi medis, dan teknik dasar keperawatan.' },
  { judul: 'Keperawatan klinis', isi: 'Teknik perawatan klinis, manajemen pasien, dan penanganan situasi darurat.' },
  { judul: 'Keperawatan spesialis', isi: 'Modul khusus keperawatan jiwa, anak, geriatri, komunitas, dan lainnya.' },
];

export const FAQ = [
  {
    t: 'Apakah ada biaya untuk mengikuti modul di SIGITA?',
    j: 'Beberapa modul di SIGITA gratis, namun ada juga modul premium yang memerlukan biaya. Informasi lebih lanjut dapat dilihat pada halaman masing-masing modul.',
  },
  {
    t: 'Bagaimana cara mengunduh modul?',
    j: 'Buka halaman modul, masukkan email Anda pada kotak "Unduh modul", lalu tekan tombol Unduh. File PDF akan terbuka di tab baru.',
  },
  {
    t: 'Bagaimana cara mendapatkan bantuan jika mengalami kesulitan?',
    j: 'Hubungi tim kami melalui WhatsApp atau email yang tercantum di halaman Kontak.',
  },
  {
    t: 'Apakah materi di SIGITA selalu diperbarui?',
    j: 'Ya, kami rutin memperbarui materi pembelajaran agar Anda mendapatkan informasi terbaru dan relevan di bidang keperawatan.',
  },
];
