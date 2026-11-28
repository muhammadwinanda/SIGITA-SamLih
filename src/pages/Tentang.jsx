import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { useTitle } from '../hooks.js';
import { CAKUPAN, FAQ, KEUNGGULAN } from '../config.js';

export default function Tentang() {
  useTitle('Tentang');
  const { hash } = useLocation();

  // dukung link /tentang#faq
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1>Tentang SIGITA</h1>
          <p>
            SIGITA adalah platform modul belajar keperawatan yang dikelola RSJ Sambang Lihum untuk membantu perawat dan
            mahasiswa keperawatan meningkatkan pengetahuan dan keterampilan.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container tentang-grid">
          <div>
            <h2>Apa yang dipelajari</h2>
            <ol className="langkah">
              {CAKUPAN.map((c) => (
                <li key={c.judul}>
                  <h3>{c.judul}</h3>
                  <p>{c.isi}</p>
                </li>
              ))}
            </ol>
          </div>
          <img
            src="/images/topics/undraw_Graduation_re_gthn.png"
            alt=""
            className="tentang-gambar"
            width="480"
            height="360"
            loading="lazy"
          />
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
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

      <section className="section" id="faq">
        <div className="container container--sempit">
          <div className="section-head section-head--tengah">
            <div>
              <h2>Pertanyaan yang sering diajukan</h2>
            </div>
          </div>
          <div className="faq">
            {FAQ.map((f, i) => (
              <details key={f.t} open={i === 0}>
                <summary>{f.t}</summary>
                <p>{f.j}</p>
              </details>
            ))}
          </div>
          <p className="teks-tengah teks-redup">
            Masih ada pertanyaan? <Link to="/kontak">Hubungi kami</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
