import { Link } from 'react-router';
import { Logo } from './Navbar.jsx';
import { KONTAK } from '../config.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p className="footer-desc">
            Platform modul belajar keperawatan dari RSJ Sambang Lihum, Kalimantan Selatan.
          </p>
        </div>
        <div>
          <h2 className="footer-title">Jelajahi</h2>
          <ul className="footer-links">
            <li><Link to="/">Beranda</Link></li>
            <li><Link to="/modul">Semua modul</Link></li>
            <li><Link to="/tentang">Tentang SIGITA</Link></li>
            <li><Link to="/kontak">Kontak</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="footer-title">Hubungi kami</h2>
          <ul className="footer-links">
            <li>
              <a href={KONTAK.waLink} target="_blank" rel="noreferrer">
                <i className="bi-whatsapp"></i> {KONTAK.wa}
              </a>
            </li>
            <li>
              <a href={`mailto:${KONTAK.email}`}>
                <i className="bi-envelope"></i> {KONTAK.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        © {new Date().getFullYear()} SIGITA · Dibuat oleh Tim IT RSJ Sambang Lihum
      </div>
    </footer>
  );
}
