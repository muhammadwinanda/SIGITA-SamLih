// Semua request ke backend Express (/api).
async function request(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Response status: ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  kategori: () => request('/api/kategori'),
  postinganKategori: (idKategori) => request(`/api/kategori/${encodeURIComponent(idKategori)}/postingan`),
  semua: () => request('/api/postingan'),
  terbaru: () => request('/api/postingan/terbaru'),
  terlaris: () => request('/api/postingan/terlaris'),
  cari: (q, signal) => request(`/api/pencarian?q=${encodeURIComponent(q)}`, { signal }),
  detail: (hash) => request(`/api/postingan/${hash}`),
  unduh: (hash, email) =>
    request(`/api/postingan/${hash}/unduh`, { method: 'POST', body: JSON.stringify({ email }) }),
  komentar: (hash, email, komentar) =>
    request(`/api/postingan/${hash}/komentar`, { method: 'POST', body: JSON.stringify({ email, komentar }) }),
};

export const EMAIL_VALID = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
