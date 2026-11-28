import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import ModulCard from '../components/ModulCard.jsx';
import { Gagal, Kosong, SkeletonKartu } from '../components/Status.jsx';
import { api } from '../api.js';
import { useAsync, useTitle } from '../hooks.js';

const URUTAN = {
  populer: (a, b) => b.jmlh - a.jmlh,
  terbaru: (a, b) => String(b.tanggal).localeCompare(String(a.tanggal)),
  judul: (a, b) => String(a.judul).localeCompare(String(b.judul), 'id'),
};

// /modul?kategori=1&q=terapi&urut=populer
export default function Modul() {
  const [params, setParams] = useSearchParams();
  const kategoriAktif = params.get('kategori') || '';
  const q = params.get('q') || '';
  const urut = URUTAN[params.get('urut')] ? params.get('urut') : 'terbaru';

  const [kategoriState] = useAsync(api.kategori, []);
  const [modulState, reload] = useAsync(api.semua, []);
  const kategori = kategoriState.data ?? [];

  const namaKategori = kategori.find((k) => String(k.id) === kategoriAktif)?.kategori;
  useTitle(namaKategori ? `Modul ${namaKategori}` : 'Semua modul');

  // input pencarian lokal, disinkronkan ke URL setelah berhenti mengetik
  const [kata, setKata] = useState(q);
  useEffect(() => setKata(q), [q]);
  useEffect(() => {
    if (kata.trim() === q) return;
    const t = setTimeout(() => ubah({ q: kata.trim() }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kata]);

  function ubah(baru) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(baru)) v ? next.set(k, v) : next.delete(k);
    setParams(next, { replace: true });
  }

  const hasil = useMemo(() => {
    const kecil = q.toLowerCase();
    return (modulState.data ?? [])
      .filter((m) => !kategoriAktif || String(m.id_kategori) === kategoriAktif)
      .filter((m) => !kecil || String(m.judul).toLowerCase().includes(kecil) || String(m.deskripsi).toLowerCase().includes(kecil))
      .sort(URUTAN[urut]);
  }, [modulState.data, kategoriAktif, q, urut]);

  const adaFilter = kategoriAktif || q;

  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1>{namaKategori ? `Modul ${namaKategori}` : 'Semua modul'}</h1>
          <p>Telusuri dan unduh modul belajar keperawatan SIGITA.</p>
        </div>
      </section>

      <section className="section section--rapat">
        <div className="container">
          <div className="toolbar">
            <label className="field-search">
              <i className="bi-search" aria-hidden="true"></i>
              <input
                type="search"
                placeholder="Cari judul atau isi modul…"
                aria-label="Cari modul"
                value={kata}
                onChange={(e) => setKata(e.target.value)}
              />
            </label>
            <label className="field-select">
              <span className="sr-only">Urutkan</span>
              <select value={urut} onChange={(e) => ubah({ urut: e.target.value === 'terbaru' ? '' : e.target.value })}>
                <option value="terbaru">Terbaru</option>
                <option value="populer">Terpopuler</option>
                <option value="judul">Judul A–Z</option>
              </select>
            </label>
          </div>

          <div className="chips" role="group" aria-label="Filter kategori">
            <button
              type="button"
              className="chip"
              aria-pressed={!kategoriAktif}
              onClick={() => ubah({ kategori: '' })}
            >
              Semua
            </button>
            {kategori.map((k) => (
              <button
                type="button"
                key={k.id}
                className="chip"
                aria-pressed={String(k.id) === kategoriAktif}
                onClick={() => ubah({ kategori: String(k.id) })}
              >
                {k.kategori}
              </button>
            ))}
          </div>

          {modulState.status === 'memuat' ? (
            <SkeletonKartu jumlah={6} />
          ) : modulState.status === 'error' ? (
            <Gagal onUlang={reload} />
          ) : hasil.length === 0 ? (
            <Kosong ikon="bi-search" judul={q ? `Tidak ada modul untuk “${q}”` : 'Belum ada modul di kategori ini'}>
              {adaFilter && (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setParams({}, { replace: true })}>
                  Hapus filter
                </button>
              )}
            </Kosong>
          ) : (
            <>
              <p className="hasil-info" aria-live="polite">
                Menampilkan {hasil.length} modul
              </p>
              <div className="grid-kartu">
                {hasil.map((m) => (
                  <ModulCard key={m.hash} modul={m} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
