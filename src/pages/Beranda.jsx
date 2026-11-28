import { useMemo } from 'react';
import { Link } from 'react-router';
import SearchBox from '../components/SearchBox.jsx';
import ModulCard from '../components/ModulCard.jsx';
import { Gagal, SkeletonKartu } from '../components/Status.jsx';
import { api } from '../api.js';
import { angka, useAsync, useTitle } from '../hooks.js';
import { KEUNGGULAN, gayaKategori } from '../config.js';

export default function Beranda() {
  useTitle();
  const [kategoriState] = useAsync(api.kategori, []);
  const [modulState, reload] = useAsync(api.semua, []);

  const kategori = kategoriState.data ?? [];
  const modul = modulState.data ?? [];

  const statistik = useMemo(() => {
    const perKategori = {};
    let unduhan = 0;
    for (const m of modul) {
      perKategori[m.id_kategori] = (perKategori[m.id_kategori] || 0) + 1;
      unduhan += Number(m.jmlh) || 0;
    }
    return { perKategori, unduhan };
  }, [modul]);

  const populer = useMemo(() => [...modul].sort((a, b) => b.jmlh - a.jmlh).slice(0, 3), [modul]);
  const terbaru = useMemo(
    () => [...modul].sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal))).slice(0, 3),
    [modul]
  );

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-teks">
            <span className="eyebrow">
              <i className="bi-hospital"></i> RSJ Sambang Lihum
            </span>
            <h1>
              Temukan. Pelajari. <span className="aksen">Terapkan.</span>
            </h1>
            <p className="lead">
              Kumpulan modul belajar keperawatan yang disusun praktisi, gratis diunduh kapan saja.
            </p>
            <SearchBox besar />
            {kategori.length > 0 && (
              <div className="hero-chips" aria-label="Kategori populer">
                {kategori.map((k) => (
                  <Link key={k.id} to={`/modul?kategori=${k.id}`} className="chip">
                    {k.kategori}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="hero-gambar" aria-hidden="true">
            <img src="/images/topics/undraw_Educator_re_ju47.png" alt="" width="520" height="400" />
          </div>
        </div>

        {modulState.status === 'ok' && (
          <div className="container">
            <dl className="stats">
              <div>
                <dt>Modul</dt>
                <dd>{angka(modul.length)}</dd>
              </div>
              <div>
                <dt>Kategori</dt>
                <dd>{angka(kategori.length)}</dd>
              </div>
              <div>
                <dt>Total unduhan</dt>
                <dd>{angka(statistik.unduhan)}</dd>
              </div>
            </dl>
          </div>
        )}
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Modul terpopuler</h2>
              <p>Paling banyak diunduh oleh pengguna SIGITA.</p>
            </div>
            <Link to="/modul" className="link-panah">
              Semua modul <i className="bi-arrow-right"></i>
            </Link>
          </div>
          {modulState.status === 'memuat' ? (
            <SkeletonKartu />
          ) : modulState.status === 'error' ? (
            <Gagal onUlang={reload} />
          ) : (
            <div className="grid-kartu">
              {populer.map((m) => (
                <ModulCard key={m.hash} modul={m} />
              ))}
            </div>
          )}
        </div>
      </section>

      {kategori.length > 0 && (
        <section className="section section--alt">
          <div className="container">
            <div className="section-head">
              <div>
                <h2>Jelajahi kategori</h2>
                <p>Pilih topik yang ingin Anda pelajari.</p>
              </div>
            </div>
            <div className="grid-kategori">
              {kategori.map((k) => {
                const { ikon, warna } = gayaKategori(k.kategori);
                const jml = statistik.perKategori[k.id] || 0;
                return (
                  <Link key={k.id} to={`/modul?kategori=${k.id}`} className={`kategori kartu--${warna}`}>
                    <span className="kartu-ikon" aria-hidden="true">
                      <i className={ikon}></i>
                    </span>
                    <span className="kategori-nama">{k.kategori}</span>
                    <span className="kategori-jml">
                      {modulState.status === 'ok' ? (jml ? `${jml} modul` : 'Segera hadir') : '…'}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {modulState.status === 'ok' && terbaru.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <div>
                <h2>Baru ditambahkan</h2>
                <p>Modul terbaru dari tim SIGITA.</p>
              </div>
            </div>
            <div className="grid-kartu">
              {terbaru.map((m) => (
                <ModulCard key={m.hash} modul={m} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section--alt">
        <div className="container">
          <div className="section-head section-head--tengah">
            <div>
              <h2>Kenapa belajar di SIGITA?</h2>
            </div>
          </div>
          <div className="grid-fitur">
            {KEUNGGULAN.map((f) => (
              <div className="fitur" key={f.judul}>
                <span className="fitur-ikon" aria-hidden="true">
                  <i className={f.ikon}></i>
                </span>
                <h3>{f.judul}</h3>
                <p>{f.isi}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta">
            <div>
              <h2>Punya pertanyaan?</h2>
              <p>Lihat pertanyaan yang sering diajukan atau hubungi tim kami langsung.</p>
            </div>
            <div className="cta-aksi">
              <Link to="/tentang#faq" className="btn btn-light">
                Lihat FAQ
              </Link>
              <Link to="/kontak" className="btn btn-outline-light">
                Hubungi kami
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
