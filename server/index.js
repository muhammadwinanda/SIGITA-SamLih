import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import createMemoryStore from 'memorystore';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import apiRouter from './routes.js';
import { seoRouter, spaHandler } from './seo.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, '..', 'dist');

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT) || 3004;
const isProd = process.env.NODE_ENV === 'production';
const SESSION_MAX_AGE = Number(process.env.SESSION_MAX_AGE) || 2 * 60 * 60 * 1000;

// Secret wajib diisi & kuat di produksi
const SECRET_CONTOH = 'ganti-dengan-kunci-rahasia-yang-kuat';
const SESSION_SECRET = process.env.SESSION_SECRET;
const SECRET_TIDAK_SAH = [SECRET_CONTOH, 'isi-dengan-string-acak-minimal-32-karakter'];
if (isProd && (!SESSION_SECRET || SECRET_TIDAK_SAH.includes(SESSION_SECRET) || SESSION_SECRET.length < 32)) {
  console.error('SESSION_SECRET wajib diisi (minimal 32 karakter acak) di produksi. Server dihentikan.');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Header keamanan (CSP, HSTS, nosniff, dll.)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'frame-src': ["'self'", 'https://www.google.com'], // peta Google Maps di beranda
        // HTTPS sudah aktif (FORCE_HTTPS=true): biarkan browser menaikkan request http -> https
        ...(process.env.FORCE_HTTPS === 'true' ? {} : { 'upgrade-insecure-requests': null }),
      },
    },
    // tombol unduh membuka tab baru lalu mengarahkannya ke file PDF
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

const MemoryStore = createMemoryStore(session);
app.use(
  session({
    name: 'sigita.sid',
    secret: SESSION_SECRET || SECRET_CONTOH,
    resave: false,
    saveUninitialized: false,
    // MemoryStore bawaan express-session bocor memori; memorystore membuang session kedaluwarsa
    store: new MemoryStore({ checkPeriod: SESSION_MAX_AGE }),
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      // 'auto' = cookie Secure bila request HTTPS (termasuk di belakang reverse proxy via trust proxy)
      secure: 'auto',
      maxAge: SESSION_MAX_AGE,
    },
  })
);

// Batas request umum untuk /api, dan batas lebih ketat untuk aksi tulis (komentar & unduh)
const limiterUmum = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Terlalu banyak permintaan, coba lagi sebentar lagi' },
});
const limiterTulis = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Terlalu banyak percobaan, coba lagi dalam 15 menit' },
});

app.use('/api', limiterUmum);
app.post('/api/postingan/:hash/komentar', limiterTulis);
app.post('/api/postingan/:hash/unduh', limiterTulis);
app.use('/api', apiRouter);

// robots.txt & sitemap.xml (juga tersedia saat development)
app.use(seoRouter);

// Produksi: sajikan hasil build React (dist/) + fallback SPA dengan meta tag per halaman
if (fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      index: false, // "/" juga lewat spaHandler agar meta tag terisi
      setHeaders(res, file) {
        // file di assets/ memakai hash di namanya, aman di-cache lama
        if (file.includes(`${path.sep}assets${path.sep}`)) res.set('Cache-Control', 'public, max-age=31536000, immutable');
      },
    })
  );
  // Express 5: wildcard wajib diberi nama ('*' tidak lagi didukung)
  app.get('/{*splat}', spaHandler(distDir));
} else if (isProd) {
  console.warn('Folder dist/ tidak ditemukan. Jalankan "npm run build" terlebih dahulu.');
}

app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));

// Jangan bocorkan stack trace ke browser
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ message: err.expose ? err.message : 'Terjadi kesalahan pada server' });
});

app.listen(PORT, HOST, () => {
  console.log(`SIGITASALI berjalan : http://${HOST}:${PORT}`);
});
