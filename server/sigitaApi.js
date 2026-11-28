// Klien untuk API admin SIGITA (sumber data) — memakai fetch bawaan Node (>= 18)
const BASE = (process.env.API_BASE || 'https://sigita-admin.sambanglihum.com').replace(/\/+$/, '');
const TIMEOUT = 15000;

async function request(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    body, // URLSearchParams otomatis dikirim sebagai application/x-www-form-urlencoded
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT),
  });
  // fetch tidak melempar error untuk status 4xx/5xx, jadi dicek manual
  if (!res.ok) throw new Error(`SIGITA API ${method} ${path} -> ${res.status}`);
  // bentuk { data } dipertahankan agar routes.js tidak perlu diubah
  return { data: await res.json() };
}

/*
 * Cache singkat untuk data daftar (kategori, postingan) yang sama untuk semua pengunjung.
 * - Selama TTL: dijawab langsung dari memori (cepat, mengurangi beban API admin).
 * - Request bersamaan untuk path yang sama hanya memicu 1 request ke API.
 * - Setelah TTL: data lama tetap langsung dijawab, lalu diperbarui di belakang layar.
 * - Bila API admin error/timeout: data terakhir yang berhasil tetap dipakai.
 */
const CACHE_TTL = Number(process.env.CACHE_TTL) || 60 * 1000;
const cache = new Map(); // key -> { waktu, nilai?, janji? }

function segarkan(key, method, path, body) {
  const lama = cache.get(key);
  if (lama?.janji) return lama.janji; // sudah ada request yang berjalan
  const janji = request(method, path, body)
    .then((nilai) => {
      cache.set(key, { waktu: Date.now(), nilai });
      return nilai;
    })
    .catch((err) => {
      const entri = cache.get(key);
      if (entri?.nilai) {
        console.warn(`API admin gagal (${err.message}), tetap memakai cache lama untuk ${key}`);
        cache.set(key, { waktu: entri.waktu, nilai: entri.nilai });
        return entri.nilai;
      }
      cache.delete(key);
      throw err;
    });
  cache.set(key, { ...lama, janji });
  return janji;
}

async function cached(method, path, body) {
  const key = `${method} ${path}`;
  const entri = cache.get(key);
  if (!entri?.nilai) return segarkan(key, method, path, body); // belum ada data: tunggu
  if (Date.now() - entri.waktu >= CACHE_TTL) {
    // stale-while-revalidate: jawab langsung dengan data lama, perbarui di belakang layar
    segarkan(key, method, path, body).catch(() => {});
  }
  return entri.nilai;
}

export const sigitaApi = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  // khusus data publik yang boleh di-cache (jangan untuk detail/komentar/unduh)
  getCached: (path) => cached('GET', path),
  postCached: (path) => cached('POST', path),
};

export const form = (obj) => new URLSearchParams(obj);
