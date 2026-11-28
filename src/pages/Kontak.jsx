import { useTitle } from '../hooks.js';
import { KONTAK } from '../config.js';

const KANTOR = ['RSJ Sambang Lihum', 'Tim IT RSJ Sambang Lihum'];

export default function Kontak() {
  useTitle('Kontak');
  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1>Kontak</h1>
          <p>Ada pertanyaan seputar modul atau kendala teknis? Hubungi kami.</p>
        </div>
      </section>

      <section className="section section--rapat">
        <div className="container kontak-grid">
          <div className="kontak-kartu-list">
            {KANTOR.map((nama) => (
              <div className="panel" key={nama}>
                <h2>{nama}</h2>
                <ul className="kontak-list">
                  <li>
                    <i className="bi-geo-alt" aria-hidden="true"></i>
                    <span>{KONTAK.alamat}</span>
                  </li>
                  <li>
                    <i className="bi-whatsapp" aria-hidden="true"></i>
                    <a href={KONTAK.waLink} target="_blank" rel="noreferrer">
                      {KONTAK.wa}
                    </a>
                  </li>
                  <li>
                    <i className="bi-envelope" aria-hidden="true"></i>
                    <a href={`mailto:${KONTAK.email}`}>{KONTAK.email}</a>
                  </li>
                </ul>
              </div>
            ))}
            <div className="baris-aksi">
              <a href={KONTAK.waLink} target="_blank" rel="noreferrer" className="btn btn-primary">
                <i className="bi-whatsapp"></i> Chat WhatsApp
              </a>
              <a href={KONTAK.petaLink} target="_blank" rel="noreferrer" className="btn btn-outline">
                <i className="bi-map"></i> Buka di Google Maps
              </a>
            </div>
          </div>
          <iframe
            title="Peta lokasi RSJ Sambang Lihum"
            className="peta"
            src={KONTAK.peta}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </section>
    </>
  );
}
