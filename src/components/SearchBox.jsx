import { useEffect, useId, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../api.js';

/**
 * Kotak pencarian dengan saran langsung (debounce 300 ms).
 * Enter -> halaman /modul?q=... berisi semua hasil.
 */
export default function SearchBox({ besar = false }) {
  const [kata, setKata] = useState('');
  const [hasil, setHasil] = useState(null); // null = belum mencari
  const [error, setError] = useState(false);
  const [fokus, setFokus] = useState(false);
  const navigate = useNavigate();
  const idList = useId();

  useEffect(() => {
    const q = kata.trim();
    if (!q) {
      setHasil(null);
      setError(false);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      api
        .cari(q, ctrl.signal)
        .then((data) => {
          setHasil(data);
          setError(false);
        })
        .catch((e) => e.name !== 'AbortError' && setError(true));
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [kata]);

  const kirim = (e) => {
    e.preventDefault();
    const q = kata.trim();
    navigate(q ? `/modul?q=${encodeURIComponent(q)}` : '/modul');
  };

  const tampil = fokus && kata.trim() && (error || hasil);

  return (
    <form
      className={`search${besar ? ' search--besar' : ''}`}
      role="search"
      onSubmit={kirim}
      onFocus={() => setFokus(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFokus(false)}
    >
      <i className="bi-search search-ikon" aria-hidden="true"></i>
      <input
        type="search"
        className="search-input"
        placeholder="Cari judul modul, mis. terapi aktivitas…"
        aria-label="Cari modul"
        aria-controls={idList}
        autoComplete="off"
        value={kata}
        onChange={(e) => setKata(e.target.value)}
      />
      <button type="submit" className="btn btn-primary search-btn">
        Cari
      </button>

      {tampil && (
        <div className="search-saran" id={idList}>
          {error ? (
            <p className="search-info">Pusat data sedang bermasalah, mohon coba lagi.</p>
          ) : hasil.length === 0 ? (
            <p className="search-info">Tidak ada modul dengan judul “{kata.trim()}”.</p>
          ) : (
            <>
              <ul>
                {hasil.slice(0, 6).map((p) => (
                  <li key={p.hash}>
                    <Link to={`/modul/${p.hash}`}>
                      <i className="bi-file-earmark-text" aria-hidden="true"></i>
                      <span>{p.judul}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {hasil.length > 6 && (
                <Link className="search-semua" to={`/modul?q=${encodeURIComponent(kata.trim())}`}>
                  Lihat semua {hasil.length} hasil <i className="bi-arrow-right"></i>
                </Link>
              )}
            </>
          )}
        </div>
      )}
    </form>
  );
}
