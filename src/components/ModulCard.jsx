import { Link } from 'react-router';
import { gayaKategori } from '../config.js';
import { angka, formatTanggal } from '../hooks.js';

/** Kartu satu modul. */
export default function ModulCard({ modul }) {
  const { ikon, warna } = gayaKategori(modul.kategori);
  return (
    <Link to={`/modul/${modul.hash}`} className={`kartu kartu--${warna}`}>
      <div className="kartu-atas">
        <span className="kartu-ikon" aria-hidden="true">
          <i className={ikon}></i>
        </span>
        {modul.kategori && <span className="label">{modul.kategori}</span>}
      </div>
      <h3 className="kartu-judul">{modul.judul}</h3>
      {modul.ringkasan && <p className="kartu-ringkasan">{modul.ringkasan}</p>}
      <div className="kartu-meta">
        {modul.tanggal && (
          <span>
            <i className="bi-calendar3"></i> {formatTanggal(modul.tanggal)}
          </span>
        )}
        <span>
          <i className="bi-download"></i> {angka(modul.jmlh)} unduhan
        </span>
      </div>
    </Link>
  );
}
