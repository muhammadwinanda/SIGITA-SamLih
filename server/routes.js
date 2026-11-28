import { Router } from 'express';
import { sigitaApi, form } from './sigitaApi.js';
import { cariDariHash, hashModul } from './modulUrl.js';

/*
 * ID asli postingan tidak pernah dikirim ke browser.
 * Setiap postingan diberi hash URL tetap "<slug-judul>-<kode HMAC>" (lihat modulUrl.js),
 * sehingga link modul bisa dibagikan dan diindeks mesin pencari.
 */

const router = Router();

const ringkas = (teks = '', akhir = '…') => {
  const t = String(teks ?? '').trim();
  return t.length > 140 ? `${t.slice(0, 140).trimEnd()}${akhir}` : t;
};

// Field yang tidak boleh sampai ke browser
const bersihkan = ({ id, file, ...item }) => item;

// Samarkan email komentar: "budi.santoso@gmail.com" -> "bu***@gmail.com"
const samarkanEmail = (email = '') => {
  const [nama, domain] = String(email).split('@');
  if (!domain) return 'Anonim';
  return `${nama.slice(0, 2)}***@${domain}`;
};

/** Ganti id asli dengan hash URL tetap. */
function samarkan(daftar = [], akhir) {
  if (!Array.isArray(daftar)) daftar = daftar ? [daftar] : [];
  return daftar.map((item) => ({ ...bersihkan(item), hash: hashModul(item), ringkasan: ringkas(item.deskripsi, akhir) }));
}

async function idAsli(req) {
  return (await cariDariHash(req.params.hash))?.id;
}

function kirimError(res, error, pesan = 'Gagal mengambil data dari server SIGITA') {
  console.error(pesan, error?.message || error);
  res.status(502).json({ message: pesan });
}

// --- Beranda --------------------------------------------------------------

router.get('/kategori', async (req, res) => {
  try {
    const { data } = await sigitaApi.getCached('/Api/getKategori');
    res.json(data.data ?? []);
  } catch (e) {
    kirimError(res, e);
  }
});

router.get('/kategori/:idKategori/postingan', async (req, res) => {
  try {
    const { data } = await sigitaApi.postCached(`/Api/getKategoriPostingan2/${encodeURIComponent(req.params.idKategori)}`);
    res.json(samarkan(data.data));
  } catch (e) {
    kirimError(res, e);
  }
});

router.get('/postingan/terbaru', async (req, res) => {
  try {
    const { data } = await sigitaApi.getCached('/Api/getPostinganTerbaru');
    res.json(samarkan(data.data));
  } catch (e) {
    kirimError(res, e);
  }
});

router.get('/postingan/terlaris', async (req, res) => {
  try {
    const { data } = await sigitaApi.getCached('/Api/getPostinganTerlaris');
    res.json(samarkan(data.data));
  } catch (e) {
    kirimError(res, e);
  }
});

router.get('/postingan', async (req, res) => {
  try {
    const { data } = await sigitaApi.getCached('/Api/getPostingan');
    res.json(samarkan(data.data));
  } catch (e) {
    kirimError(res, e);
  }
});

router.get('/pencarian', async (req, res) => {
  const kata = String(req.query.q || '').trim().toLowerCase();
  if (!kata) return res.json([]);
  try {
    const { data } = await sigitaApi.getCached('/Api/getPostingan');
    const hasil = (data.data ?? []).filter((p) => String(p.judul).toLowerCase().includes(kata));
    res.json(samarkan(hasil));
  } catch (e) {
    kirimError(res, e);
  }
});

// --- Detail postingan -----------------------------------------------------

router.get('/postingan/:hash', async (req, res) => {
  let id;
  try {
    id = await idAsli(req);
  } catch (e) {
    return kirimError(res, e);
  }
  if (!id) return res.status(404).json({ message: 'Postingan tidak ditemukan' });
  try {
    const [detail, komentar] = await Promise.all([
      sigitaApi.get(`/Api/getPostinganDetail/${id}`),
      sigitaApi.get(`/Api/getKomentar/${id}`),
    ]);
    const postingan = Array.isArray(detail.data.data) ? detail.data.data[0] : detail.data.data;
    if (!postingan) return res.status(404).json({ message: 'Postingan tidak ditemukan' });
    const daftarKomentar = komentar.data.kode === 202 ? [] : komentar.data.data ?? []; // 202 = belum ada komentar
    res.json({
      postingan: { ...bersihkan(postingan), hash: req.params.hash },
      // hanya kirim field yang dibutuhkan; id & email lengkap tidak ikut
      komentar: daftarKomentar.map((k) => ({
        nama: samarkanEmail(k.email),
        komentar: k.komentar,
        tanggal: k.tanggal,
      })),
    });
  } catch (e) {
    kirimError(res, e);
  }
});

const EMAIL_VALID = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;

router.post('/postingan/:hash/unduh', async (req, res) => {
  let id;
  try {
    id = await idAsli(req);
  } catch (e) {
    return kirimError(res, e);
  }
  const { email } = req.body ?? {};
  if (!id) return res.status(404).json({ message: 'Postingan tidak ditemukan' });
  if (!EMAIL_VALID.test(email || '')) return res.status(400).json({ message: 'Format email tidak valid' });
  try {
    const { data } = await sigitaApi.post(`/Api/getFile/${id}`);
    const file = data.data;
    if (!file || !file.pdf_url) return res.status(404).json({ message: 'File modul tidak tersedia' });
    // catat siapa yang mengunduh
    await sigitaApi.post('/Api/downloadModul', form({ id_postingan: id, email }));
    res.json({ pdf_url: file.pdf_url });
  } catch (e) {
    kirimError(res, e, 'Gagal memproses unduhan');
  }
});

router.post('/postingan/:hash/komentar', async (req, res) => {
  let id;
  try {
    id = await idAsli(req);
  } catch (e) {
    return kirimError(res, e);
  }
  const { email, komentar } = req.body ?? {};
  if (!id) return res.status(404).json({ message: 'Postingan tidak ditemukan' });
  if (!EMAIL_VALID.test(email || '')) return res.status(400).json({ message: 'Format email tidak valid' });
  if (!String(komentar || '').trim()) return res.status(400).json({ message: 'Komentar tidak boleh kosong' });
  try {
    const { data } = await sigitaApi.post('/Api/simpan_komentar', form({ id_postingan: id, email, komentar }));
    if (data.kode !== 200) return res.status(400).json({ message: 'Komentar gagal disimpan' });
    res.json({ message: 'Komentar tersimpan' });
  } catch (e) {
    kirimError(res, e, 'Gagal menyimpan komentar');
  }
});

export default router;
