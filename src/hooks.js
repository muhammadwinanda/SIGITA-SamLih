import { useCallback, useEffect, useState } from 'react';

/** Set judul tab browser per halaman. */
export function useTitle(judul) {
  useEffect(() => {
    document.title = judul ? `${judul} · SIGITA` : 'SIGITA · Modul Belajar Keperawatan';
  }, [judul]);
}

/**
 * Jalankan fungsi async & simpan statusnya.
 * Saat `reload()` dipanggil, data lama tetap ditampilkan (tidak berkedip ke loading).
 * @returns {[{status: 'memuat'|'ok'|'error', data?: any, error?: Error}, () => void]}
 */
export function useAsync(fn, deps) {
  const [state, setState] = useState({ status: 'memuat' });
  const [versi, setVersi] = useState(0);

  useEffect(() => {
    let batal = false;
    setState((s) => (versi > 0 && s.status === 'ok' ? s : { status: 'memuat' }));
    fn()
      .then((data) => !batal && setState({ status: 'ok', data }))
      .catch((error) => !batal && error.name !== 'AbortError' && setState({ status: 'error', error }));
    return () => {
      batal = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, versi]);

  const reload = useCallback(() => setVersi((v) => v + 1), []);
  return [state, reload];
}

/** "2024-08-14 03:15:32" -> "14 Agustus 2024" */
export function formatTanggal(str) {
  if (!str) return '';
  const d = new Date(String(str).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return str;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

export const angka = (n) => Number(n || 0).toLocaleString('id-ID');
