import { Link } from 'react-router';
import { Kosong } from '../components/Status.jsx';
import { useTitle } from '../hooks.js';

export default function NotFound() {
  useTitle('Halaman tidak ditemukan');
  return (
    <div className="container section">
      <Kosong ikon="bi-signpost-split" judul="Halaman tidak ditemukan">
        <p>Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.</p>
        <div className="baris-aksi">
          <Link to="/" className="btn btn-outline btn-sm">
            Ke beranda
          </Link>
          <Link to="/modul" className="btn btn-primary btn-sm">
            Lihat modul
          </Link>
        </div>
      </Kosong>
    </div>
  );
}
