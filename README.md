# SIGITA (sigita-samlih)

Migrasi **SIGITASALI** (Express + EJS + jQuery) ke **React + Vite**, dengan Express tetap dipakai sebagai backend API.

```
sigita-samlih/
├── index.html            # entry Vite
├── vite.config.js        # proxy /api -> localhost:3004 saat development
├── public/images/        # ilustrasi
├── src/
│   ├── main.jsx          # bootstrap-icons + styles.css
│   ├── styles.css        # seluruh tampilan (token warna, light/dark mode)
│   ├── App.jsx           # routing (react-router v7)
│   ├── api.js            # semua fetch ke /api
│   ├── hooks.js          # useAsync, useTitle, format tanggal/angka
│   ├── config.js         # kontak, gaya kategori, konten Tentang/FAQ
│   ├── components/       # Layout, Navbar, Footer, SearchBox, ModulCard, Status
│   └── pages/            # Beranda, Modul, ModulDetail, Tentang, Kontak, NotFound
└── server/
    ├── index.js          # Express 5: helmet, rate limit, session, /api, menyajikan dist/
    ├── routes.js         # endpoint /api
    └── sigitaApi.js      # klien fetch + cache ke API admin SIGITA
```

## Halaman

| URL | Isi |
| --- | --- |
| `/` | Beranda: pencarian, statistik, modul populer & terbaru, kategori |
| `/modul` | Semua modul. Query: `?kategori=<id>`, `?q=<kata>`, `?urut=populer\|judul` |
| `/modul/:hash` | Detail modul, unduh PDF, komentar, modul terkait |
| `/tentang` | Tentang SIGITA & FAQ (`/tentang#faq`) |
| `/kontak` | Alamat, WhatsApp, email, peta |

URL lama `/topik/:hash`, `/detail_topik/:hash`, `/detail__topik/:hash` dialihkan ke `/modul/:hash`.

> `:hash` berbentuk `<slug-judul>-<kode>`, mis. `/modul/taks-1-f711847f5ffe`. `<kode>` adalah HMAC dari ID asli
> dengan `URL_SECRET` (ID asli tidak pernah dikirim ke browser). URL ini tetap, jadi bisa dibagikan dan diindeks
> Google. **Jangan mengganti `URL_SECRET`** setelah situs live, karena semua URL modul akan berubah.

## SEO (indexing & crawling)

Ditangani `server/seo.js`:

- `/robots.txt` mengizinkan semua halaman kecuali `/api/` dan menunjuk ke sitemap.
- `/sitemap.xml` berisi halaman statis, halaman kategori, dan semua modul (dari API admin, ikut cache `CACHE_TTL`).
- Setiap halaman dikirim dengan `<title>`, description, canonical, Open Graph/Twitter, JSON-LD
  (`WebSite`/`Organization` di beranda, `LearningResource` + `BreadcrumbList` di detail modul),
  serta judul dan deskripsi di dalam `#root` untuk crawler tanpa JavaScript.
- Status HTTP: 404 untuk halaman/modul yang tidak ada, 301 untuk URL lama dan slug yang salah.
- Alamat publik diatur lewat `SITE_URL` di `.env`.

Setelah deploy: daftarkan `https://sigita.sambanglihum.com` di Google Search Console (dan Bing Webmaster Tools),
lalu kirim `https://sigita.sambanglihum.com/sitemap.xml`.

## Menjalankan di lokal

```bash
cp .env.example .env      # isi SESSION_SECRET, HOST=127.0.0.1 untuk lokal
npm install
npm run dev               # Vite di http://localhost:5173 + API di :3004
```

## Deploy ke server (aaPanel, /www/wwwroot/SIGITASALI)

```bash
npm install
npm run build             # menghasilkan dist/
npm start                 # Express menyajikan dist/ + /api di HOST:PORT dari .env
```

Di aaPanel → **Node** project: arahkan root ke folder ini, perintah start `npm start`, port `3004`.
Pastikan file `.env` dibuat di server (HOST, PORT=3004, SESSION_SECRET, URL_SECRET, SITE_URL, FORCE_HTTPS=true).
Contoh konfigurasi reverse proxy Nginx (HTTPS, redirect http → https): [deploy/nginx-sigita.conf](deploy/nginx-sigita.conf).

## Pemetaan endpoint lama → baru

| Lama (Express + jQuery)                                   | Baru                                   |
|-----------------------------------------------------------|----------------------------------------|
| `GET /Kategori`                                           | `GET /api/kategori`                    |
| `POST /showPostsBerdasarkanKategori` `{nilai}`            | `GET /api/kategori/:id/postingan`      |
| `GET /postinganTerbaru`, `GET /postinganTerlaris`         | `GET /api/postingan/terbaru`, `/terlaris` |
| `POST /pencarianPostingan` `{hasil}`                      | `GET /api/pencarian?q=`                |
| `/detail_topik/:id`, `/detail__topik/:id` + `getIDParamsNya`, `cekKomentar`, `findOnePostinganDariPencarian`, `cekKomentarHasilPencarian` | halaman `/topik/:hash` + `GET /api/postingan/:hash` (detail + komentar sekaligus) |
| `POST /getFile` + `POST /simpanEmailSiapaYgDownload`      | `POST /api/postingan/:hash/unduh` `{email}` |
| `POST /simpanKomentar`                                    | `POST /api/postingan/:hash/komentar` `{email, komentar}` |

URL lama `/detail_topik/...` dan `/detail__topik/...` masih dikenali.

## Perubahan penting

- **Session**: `maxAge` sebelumnya `6000` (6 detik) → sekarang 2 jam (`SESSION_MAX_AGE`). Secret dipindah ke `.env`.
- **ID postingan** tetap disamarkan, kini dengan hash URL tetap `<slug>-<HMAC>` (lihat `server/modulUrl.js`)
  yang menggantikan `perbandingan`, `hasilPencarianPostingan`, `paramManipulasi`, dll. ID asli tidak dikirim ke browser
  (dulu ada di input hidden `getIdTopik`).
- Kartu "Postingan terbaru" dan tombol "Selengkapnya" postingan populer sekarang bisa diklik ke detail (dulu `href="#"`).
- jQuery, `jquery.sticky.js`, `click-scroll.js`, `custom.js`, `DOM*.js` diganti komponen React.
  Bootstrap dan bootstrap-icons diambil dari npm.
- Validasi email dan komentar juga dilakukan di server.
- Halaman `/dev` (contact.html template bawaan) dan file lama `topics-detail.html` / `topics-listing.html`
  tidak dimigrasikan karena tidak dipakai.

## Catatan

- Session memakai MemoryStore (sama seperti sebelumnya): session hilang saat server restart.
  Untuk produksi yang lebih stabil bisa diganti `connect-redis` / `session-file-store`.
