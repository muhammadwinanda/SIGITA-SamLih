import { Navigate, Route, Routes, useParams } from 'react-router';
import Layout from './components/Layout.jsx';
import Beranda from './pages/Beranda.jsx';
import Modul from './pages/Modul.jsx';
import ModulDetail from './pages/ModulDetail.jsx';
import Tentang from './pages/Tentang.jsx';
import Kontak from './pages/Kontak.jsx';
import NotFound from './pages/NotFound.jsx';

// URL lama (/topik/:hash, /detail_topik/:hash, /detail__topik/:hash) -> /modul/:hash
function AlihkanModul() {
  const { hash } = useParams();
  return <Navigate to={`/modul/${hash}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Beranda />} />
        <Route path="modul">
          <Route index element={<Modul />} />
          <Route path=":hash" element={<ModulDetail />} />
        </Route>
        <Route path="tentang" element={<Tentang />} />
        <Route path="kontak" element={<Kontak />} />

        {/* kompatibilitas URL lama */}
        <Route path="topik/:hash" element={<AlihkanModul />} />
        <Route path="detail_topik/:hash" element={<AlihkanModul />} />
        <Route path="detail__topik/:hash" element={<AlihkanModul />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
