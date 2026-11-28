import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

// Kerangka semua halaman: navbar, isi halaman, footer
export default function Layout() {
  const { pathname } = useLocation();

  // kembali ke atas setiap pindah halaman
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <>
      <a href="#konten" className="skip-link">
        Lewati ke konten
      </a>
      <Navbar />
      <main id="konten">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
