// Komponen status bersama: memuat, kosong, error

export function Memuat({ teks = 'Memuat…' }) {
  return (
    <div className="status" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true"></span>
      <span>{teks}</span>
    </div>
  );
}

export function Kosong({ ikon = 'bi-inbox', judul, children }) {
  return (
    <div className="status status--box">
      <i className={`${ikon} status-ikon`} aria-hidden="true"></i>
      <p className="status-judul">{judul}</p>
      {children && <div className="status-isi">{children}</div>}
    </div>
  );
}

export function Gagal({ judul = 'Data gagal dimuat', onUlang, children }) {
  return (
    <Kosong ikon="bi-wifi-off" judul={judul}>
      {children ?? <p>Server sumber data sedang tidak dapat dihubungi.</p>}
      {onUlang && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onUlang}>
          <i className="bi-arrow-clockwise"></i> Coba lagi
        </button>
      )}
    </Kosong>
  );
}

export function SkeletonKartu({ jumlah = 3 }) {
  return (
    <div className="grid-kartu" aria-hidden="true">
      {Array.from({ length: jumlah }, (_, i) => (
        <div className="kartu kartu--skeleton" key={i}>
          <div className="sk sk-ikon"></div>
          <div className="sk sk-baris"></div>
          <div className="sk sk-baris sk-pendek"></div>
        </div>
      ))}
    </div>
  );
}
