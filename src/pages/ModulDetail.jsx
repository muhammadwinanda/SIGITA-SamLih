import { useState } from 'react';
import { Link, useParams } from 'react-router';
import ModulCard from '../components/ModulCard.jsx';
import { Kosong, Memuat } from '../components/Status.jsx';
import { api, EMAIL_VALID } from '../api.js';
import { angka, formatTanggal, useAsync, useTitle } from '../hooks.js';
import { gayaKategori } from '../config.js';

export default function ModulDetail() {
  const { hash } = useParams();
  const [state, reload] = useAsync(() => api.detail(hash), [hash]);
  useTitle(
    state.data?.postingan?.judul ??
      (state.status !== 'error'
        ? 'Memuat modul'
        : state.error?.status === 404
          ? 'Modul tidak ditemukan'
          : 'Modul gagal dimuat')
  );

  if (state.status === 'memuat') {
    return (
      <div className="container section">
        <Memuat teks="Memuat modul…" />
      </div>
    );
  }

  if (state.status === 'error') {
    const habis = state.error?.status === 404;
    return (
      <div className="container section">
        <Kosong
          ikon={habis ? 'bi-hourglass-split' : 'bi-wifi-off'}
          judul={habis ? 'Modul tidak ditemukan' : 'Modul gagal dimuat'}
        >
          <p>
            {habis
              ? 'Modul ini mungkin sudah dihapus atau alamatnya salah. Silakan cari kembali modulnya.'
              : 'Server sumber data sedang tidak dapat dihubungi.'}
          </p>
          <div className="baris-aksi">
            {!habis && (
              <button type="button" className="btn btn-outline btn-sm" onClick={reload}>
                <i className="bi-arrow-clockwise"></i> Coba lagi
              </button>
            )}
            <Link to="/modul" className="btn btn-primary btn-sm">
              Lihat semua modul
            </Link>
          </div>
        </Kosong>
      </div>
    );
  }

  const { postingan, komentar } = state.data;
  const { ikon, warna } = gayaKategori(postingan.kategori);

  return (
    <>
      <section className={`detail-head kartu--${warna}`}>
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Beranda</Link>
            <i className="bi-chevron-right" aria-hidden="true"></i>
            <Link to="/modul">Modul</Link>
            {postingan.kategori && (
              <>
                <i className="bi-chevron-right" aria-hidden="true"></i>
                <Link to={`/modul?kategori=${postingan.id_kategori}`}>{postingan.kategori}</Link>
              </>
            )}
          </nav>
          <div className="detail-judul">
            <span className="kartu-ikon kartu-ikon--besar" aria-hidden="true">
              <i className={ikon}></i>
            </span>
            <h1>{postingan.judul}</h1>
          </div>
          <ul className="detail-meta">
            {postingan.tanggal && (
              <li>
                <i className="bi-calendar3"></i> {formatTanggal(postingan.tanggal)}
              </li>
            )}
            <li>
              <i className="bi-download"></i> {angka(postingan.jmlh)} unduhan
            </li>
            <li>
              <i className="bi-chat-dots"></i> {komentar.length} komentar
            </li>
          </ul>
        </div>
      </section>

      <section className="section section--rapat">
        <div className="container detail-grid">
          <div className="detail-isi">
            <article className="panel">
              <h2>Tentang modul ini</h2>
              <p className="prosa">{postingan.deskripsi || 'Belum ada deskripsi.'}</p>
            </article>

            <section className="panel" aria-labelledby="judul-komentar">
              <h2 id="judul-komentar">Komentar ({komentar.length})</h2>
              <DaftarKomentar komentar={komentar} />
              <FormKomentar hash={hash} onTersimpan={reload} />
            </section>
          </div>

          <aside className="detail-samping">
            <FormUnduh hash={hash} />
          </aside>
        </div>
      </section>

      <ModulTerkait idKategori={postingan.id_kategori} hashSaatIni={hash} />
    </>
  );
}

function FormUnduh({ hash }) {
  const [email, setEmail] = useState('');
  const [proses, setProses] = useState(false);
  const [pesan, setPesan] = useState(null);

  const kirim = async (e) => {
    e.preventDefault();
    if (!EMAIL_VALID.test(email)) {
      setPesan({ tipe: 'error', teks: 'Format email tidak valid, silakan periksa kembali.' });
      return;
    }
    // buka tab dulu agar tidak diblokir popup blocker, lalu arahkan ke file
    const tab = window.open('', '_blank');
    setProses(true);
    setPesan(null);
    try {
      const { pdf_url } = await api.unduh(hash, email);
      if (tab) tab.location.href = pdf_url;
      else window.location.href = pdf_url;
      setEmail('');
      setPesan({ tipe: 'sukses', teks: 'File modul dibuka di tab baru.' });
    } catch (err) {
      tab?.close();
      setPesan({ tipe: 'error', teks: err.message });
    } finally {
      setProses(false);
    }
  };

  return (
    <form className="panel panel--unduh" onSubmit={kirim} noValidate>
      <span className="fitur-ikon" aria-hidden="true">
        <i className="bi-file-earmark-arrow-down"></i>
      </span>
      <h2>Unduh modul</h2>
      <p className="teks-redup">Masukkan email Anda untuk mengunduh file PDF modul ini.</p>
      <label className="field">
        <span>Email</span>
        <input
          type="email"
          placeholder="nama@email.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <button type="submit" className="btn btn-primary btn-blok" disabled={proses}>
        {proses ? (
          <>
            <span className="spinner spinner--kecil" aria-hidden="true"></span> Memproses…
          </>
        ) : (
          <>
            <i className="bi-download"></i> Unduh PDF
          </>
        )}
      </button>
      <Pesan pesan={pesan} />
    </form>
  );
}

function DaftarKomentar({ komentar }) {
  if (!komentar.length) {
    return <p className="teks-redup">Belum ada komentar. Jadilah yang pertama memberi tanggapan.</p>;
  }
  return (
    <ul className="komentar-list">
      {komentar.map((k, i) => (
        <li className="komentar" key={i}>
          <span className="avatar" aria-hidden="true">
            {k.nama.slice(0, 1).toUpperCase()}
          </span>
          <div>
            <p className="komentar-head">
              <strong>{k.nama}</strong>
              <span>{formatTanggal(k.tanggal)}</span>
            </p>
            <p className="prosa">{k.komentar}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function FormKomentar({ hash, onTersimpan }) {
  const [komentar, setKomentar] = useState('');
  const [email, setEmail] = useState('');
  const [proses, setProses] = useState(false);
  const [pesan, setPesan] = useState(null);

  const kirim = async (e) => {
    e.preventDefault();
    if (!komentar.trim()) {
      setPesan({ tipe: 'error', teks: 'Komentar tidak boleh kosong.' });
      return;
    }
    if (!EMAIL_VALID.test(email)) {
      setPesan({ tipe: 'error', teks: 'Format email tidak valid, silakan periksa kembali.' });
      return;
    }
    setProses(true);
    setPesan(null);
    try {
      await api.komentar(hash, email, komentar.trim());
      setKomentar('');
      setPesan({ tipe: 'sukses', teks: 'Terima kasih, komentar Anda tersimpan.' });
      onTersimpan?.();
    } catch (err) {
      setPesan({ tipe: 'error', teks: err.message });
    } finally {
      setProses(false);
    }
  };

  return (
    <form className="form-komentar" onSubmit={kirim} noValidate>
      <h3>Tinggalkan komentar</h3>
      <label className="field">
        <span>Komentar</span>
        <textarea rows="4" maxLength={1000} value={komentar} onChange={(e) => setKomentar(e.target.value)} required />
      </label>
      <label className="field">
        <span>Email</span>
        <input
          type="email"
          placeholder="nama@email.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <small>Email tidak ditampilkan secara lengkap.</small>
      </label>
      <button type="submit" className="btn btn-primary" disabled={proses}>
        {proses ? 'Menyimpan…' : 'Kirim komentar'}
      </button>
      <Pesan pesan={pesan} />
    </form>
  );
}

function Pesan({ pesan }) {
  if (!pesan) return null;
  return (
    <p className={`alert alert--${pesan.tipe}`} role={pesan.tipe === 'error' ? 'alert' : 'status'}>
      <i className={pesan.tipe === 'error' ? 'bi-exclamation-circle' : 'bi-check-circle'}></i> {pesan.teks}
    </p>
  );
}

function ModulTerkait({ idKategori, hashSaatIni }) {
  const [state] = useAsync(() => (idKategori ? api.postinganKategori(idKategori) : Promise.resolve([])), [idKategori]);
  const lain = (state.data ?? []).filter((m) => m.hash !== hashSaatIni).slice(0, 3);
  if (!lain.length) return null;
  return (
    <section className="section section--alt">
      <div className="container">
        <div className="section-head">
          <div>
            <h2>Modul terkait</h2>
          </div>
          <Link to={`/modul?kategori=${idKategori}`} className="link-panah">
            Lihat semua <i className="bi-arrow-right"></i>
          </Link>
        </div>
        <div className="grid-kartu">
          {lain.map((m) => (
            <ModulCard key={m.hash} modul={m} />
          ))}
        </div>
      </div>
    </section>
  );
}
