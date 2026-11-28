import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';

const MENU = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/modul', label: 'Modul' },
  { to: '/tentang', label: 'Tentang' },
  { to: '/kontak', label: 'Kontak' },
];

// Ikon SIGITA "buku dan tunas" (sama dengan public/favicon.svg).
// Buku memakai currentColor, tunas sedikit transparan, jadi ikut tema terang/gelap.
export function LogoGlyph({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="18 18 84 84" fill="currentColor" focusable="false">
      <path d="M22 71 Q40 63 58 71 L58 101 Q40 93 22 101 Z" />
      <path d="M62 71 Q80 63 98 71 L98 101 Q80 93 62 101 Z" />
      <g opacity="0.72">
        <path d="M60 69 L60 39" stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M60 55 Q43 51 37 34 Q56 34 60 55 Z" />
        <path d="M60 45 Q73 37 83 20 Q64 20 60 45 Z" />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="SIGITA, ke beranda">
      <span className="logo-mark" aria-hidden="true">
        <LogoGlyph />
      </span>
      <span className="logo-text">SIGITA</span>
    </Link>
  );
}

export default function Navbar() {
  const [buka, setBuka] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setBuka(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`nav${scrolled ? ' nav--scrolled' : ''}`}>
      <div className="container nav-inner">
        <Logo />
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={buka}
          aria-controls="menu-utama"
          aria-label={buka ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setBuka((b) => !b)}
        >
          <i className={buka ? 'bi-x-lg' : 'bi-list'}></i>
        </button>
        <nav id="menu-utama" className={`nav-menu${buka ? ' is-open' : ''}`} aria-label="Menu utama">
          {MENU.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} className="nav-link">
              {m.label}
            </NavLink>
          ))}
          <Link to="/modul" className="btn btn-primary btn-sm nav-cta">
            <i className="bi-search"></i> Cari modul
          </Link>
        </nav>
      </div>
    </header>
  );
}
