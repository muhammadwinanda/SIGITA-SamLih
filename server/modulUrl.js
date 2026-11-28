import { createHmac } from 'node:crypto';
import { sigitaApi } from './sigitaApi.js';

/*
 * URL modul yang tetap (bisa diindeks mesin pencari), tanpa membuka ID asli:
 *   /modul/<slug-judul>-<kode>
 * <kode> = 12 karakter pertama HMAC-SHA256(URL_SECRET, id asli).
 * Mengganti URL_SECRET akan mengubah semua URL modul, jadi isi sekali dan jangan diubah.
 */
const SECRET = process.env.URL_SECRET || process.env.SESSION_SECRET || 'sigita-url';
if (process.env.NODE_ENV === 'production' && !process.env.URL_SECRET) {
  console.warn('URL_SECRET belum diisi: kode URL modul memakai SESSION_SECRET (URL berubah bila secret diganti).');
}

const PANJANG_KODE = 12;

export const kodeModul = (id) => createHmac('sha256', SECRET).update(String(id)).digest('hex').slice(0, PANJANG_KODE);

export function slugify(teks = '') {
  return (
    String(teks)
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80)
      .replace(/-+$/, '') || 'modul'
  );
}

export const hashModul = (item) => `${slugify(item.judul)}-${kodeModul(item.id)}`;

/** Ambil kode dari segmen URL ("judul-modul-1a2b3c4d5e6f" -> "1a2b3c4d5e6f"). */
export function kodeDariHash(hash = '') {
  const m = /([0-9a-f]{12})$/.exec(String(hash));
  return m ? m[1] : null;
}

/** Semua postingan (dari cache) beserta hash URL-nya. */
export async function semuaPostingan() {
  const { data } = await sigitaApi.getCached('/Api/getPostingan');
  return (data.data ?? []).map((p) => ({ ...p, hash: hashModul(p) }));
}

/** Cari postingan dari segmen URL. Mengembalikan item (dengan id asli) atau null. */
export async function cariDariHash(hash) {
  const kode = kodeDariHash(hash);
  if (!kode) return null;
  const daftar = await semuaPostingan();
  return daftar.find((p) => kodeModul(p.id) === kode) ?? null;
}
