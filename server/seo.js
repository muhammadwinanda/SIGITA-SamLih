import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { sigitaApi } from './sigitaApi.js';
import { cariDariHash, semuaPostingan } from './modulUrl.js';

/*
 * SEO untuk SPA:
 * - /robots.txt dan /sitemap.xml (daftar modul diambil dari API admin)
 * - index.html diisi meta tag per halaman (title, description, canonical, Open Graph, JSON-LD)
 *   serta ringkasan konten di #root agar crawler tanpa JavaScript tetap membaca isinya
 * - status HTTP benar: 404 untuk halaman/modul yang tidak ada, 301 untuk URL lama
 */

export const SITE_URL = (process.env.SITE_URL || 'https://sigita.sambanglihum.com').replace(/\/+$/, '');
const NAMA = 'SIGITA';
const JUDUL_DEFAULT = 'SIGITA · Modul Belajar Keperawatan';
const DESKRIPSI_DEFAULT =
  'SIGITA - platform modul belajar keperawatan RSJ Sambang Lihum. Cari, baca, dan unduh modul keperawatan gratis.';
const GAMBAR = `${SITE_URL}/web-app-manifest-512x512.png`;

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// JSON di dalam <script>: cegah "</script>" menutup tag
const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');
const potong = (s = '', n = 160) => {
  const t = String(s).replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
};
const isoTanggal = (str) => {
  const d = new Date(String(str || '').replace(' ', 'T') + 'Z');
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

const organisasi = {
  '@type': 'Organization',
  name: 'RSJ Sambang Lihum',
  url: SITE_URL,
  logo: GAMBAR,
};

// --- robots.txt & sitemap.xml ----------------------------------------------

export const seoRouter = Router();

seoRouter.get('/robots.txt', (req, res) => {
  res.type('text/plain').set('Cache-Control', 'public, max-age=3600').send(
    ['User-agent: *', 'Allow: /', 'Disallow: /api/', '', `Sitemap: ${SITE_URL}/sitemap.xml`, ''].join('\n')
  );
});

seoRouter.get('/sitemap.xml', async (req, res) => {
  const url = (loc, lastmod, priority) =>
    `  <url><loc>${esc(loc)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}<priority>${priority}</priority></url>`;
  const baris = [
    url(`${SITE_URL}/`, null, '1.0'),
    url(`${SITE_URL}/modul`, null, '0.9'),
    url(`${SITE_URL}/tentang`, null, '0.5'),
    url(`${SITE_URL}/kontak`, null, '0.5'),
  ];
  try {
    const [postingan, kategori] = await Promise.all([semuaPostingan(), sigitaApi.getCached('/Api/getKategori')]);
    for (const k of kategori.data.data ?? []) {
      baris.push(url(`${SITE_URL}/modul?kategori=${encodeURIComponent(k.id)}`, null, '0.6'));
    }
    for (const p of postingan) {
      baris.push(url(`${SITE_URL}/modul/${p.hash}`, isoTanggal(p.tanggal)?.slice(0, 10), '0.8'));
    }
  } catch (e) {
    console.error('Sitemap: gagal mengambil daftar modul', e?.message || e);
  }
  res
    .type('application/xml')
    .set('Cache-Control', 'public, max-age=3600')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${baris.join('\n')}\n</urlset>\n`
    );
});

// --- meta tag per halaman --------------------------------------------------

const HALAMAN_STATIS = {
  '/': {
    judul: JUDUL_DEFAULT,
    deskripsi: DESKRIPSI_DEFAULT,
    h1: 'SIGITA · Modul Belajar Keperawatan',
  },
  '/modul': {
    judul: `Semua modul · ${NAMA}`,
    deskripsi: 'Daftar lengkap modul belajar keperawatan RSJ Sambang Lihum: kesehatan, masyarakat, etika, dan peraturan.',
    h1: 'Semua modul',
  },
  '/tentang': {
    judul: `Tentang · ${NAMA}`,
    deskripsi: 'Tentang SIGITA, platform modul belajar keperawatan RSJ Sambang Lihum, beserta pertanyaan yang sering diajukan.',
    h1: 'Tentang SIGITA',
  },
  '/kontak': {
    judul: `Kontak · ${NAMA}`,
    deskripsi: 'Hubungi tim SIGITA RSJ Sambang Lihum: alamat, WhatsApp, email, dan peta lokasi.',
    h1: 'Kontak',
  },
};

// URL lama -> /modul/:hash (301 agar bobot SEO pindah)
const URL_LAMA = /^\/(?:topik|detail_topik|detail__topik)\/([^/]+)\/?$/;

/** Tentukan meta & status untuk path yang diminta. */
async function metaUntuk(req) {
  const p = req.path.length > 1 ? req.path.replace(/\/+$/, '') : '/';

  if (HALAMAN_STATIS[p]) {
    const h = HALAMAN_STATIS[p];
    let canonical = `${SITE_URL}${p === '/' ? '/' : p}`;
    // halaman kategori diindeks terpisah; filter pencarian/urutan diarahkan ke /modul
    if (p === '/modul' && req.query.kategori) {
      canonical += `?kategori=${encodeURIComponent(String(req.query.kategori))}`;
    }
    const ld =
      p === '/'
        ? [
            { '@context': 'https://schema.org', '@type': 'WebSite', name: NAMA, url: `${SITE_URL}/`, publisher: organisasi },
            { '@context': 'https://schema.org', ...organisasi },
          ]
        : [];
    return { status: 200, ...h, canonical, ld };
  }

  const modul = /^\/modul\/([^/]+)$/.exec(p);
  if (modul) {
    let item = null;
    try {
      item = await cariDariHash(modul[1]);
    } catch (e) {
      // API admin tidak dapat dihubungi: tetap kirim halaman (React yang menampilkan error), jangan 404
      console.error('Meta modul: gagal mengambil data', e?.message || e);
      return { status: 200, ...HALAMAN_STATIS['/modul'], canonical: `${SITE_URL}${p}`, ld: [], noindex: true };
    }
    if (!item) return { status: 404 };
    const canonical = `${SITE_URL}/modul/${item.hash}`;
    if (modul[1] !== item.hash) return { redirect: `/modul/${item.hash}` }; // slug berubah/salah -> URL resmi
    const deskripsi = potong(item.deskripsi || `Modul ${item.judul} - SIGITA RSJ Sambang Lihum.`);
    return {
      status: 200,
      judul: `${item.judul} · ${NAMA}`,
      deskripsi,
      h1: item.judul,
      isi: item.deskripsi,
      canonical,
      ogType: 'article',
      ld: [
        {
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: item.judul,
          description: deskripsi,
          url: canonical,
          inLanguage: 'id',
          learningResourceType: 'Modul',
          ...(item.kategori && { about: item.kategori }),
          ...(isoTanggal(item.tanggal) && { datePublished: isoTanggal(item.tanggal) }),
          isAccessibleForFree: true,
          publisher: organisasi,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Modul', item: `${SITE_URL}/modul` },
            { '@type': 'ListItem', position: 3, name: item.judul, item: canonical },
          ],
        },
      ],
    };
  }

  return { status: 404 };
}

function render(template, m) {
  const judul = m.judul || 'Halaman tidak ditemukan · SIGITA';
  const deskripsi = m.deskripsi || DESKRIPSI_DEFAULT;
  const tags = [
    `<title>${esc(judul)}</title>`,
    `<meta name="description" content="${esc(deskripsi)}" />`,
    m.status === 200 && !m.noindex
      ? `<meta name="robots" content="index, follow" />`
      : `<meta name="robots" content="noindex, follow" />`,
    m.canonical && `<link rel="canonical" href="${esc(m.canonical)}" />`,
    `<meta property="og:site_name" content="${NAMA}" />`,
    `<meta property="og:locale" content="id_ID" />`,
    `<meta property="og:type" content="${m.ogType || 'website'}" />`,
    `<meta property="og:title" content="${esc(judul)}" />`,
    `<meta property="og:description" content="${esc(deskripsi)}" />`,
    m.canonical && `<meta property="og:url" content="${esc(m.canonical)}" />`,
    `<meta property="og:image" content="${GAMBAR}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${esc(judul)}" />`,
    `<meta name="twitter:description" content="${esc(deskripsi)}" />`,
    ...(m.ld || []).map((o) => `<script type="application/ld+json">${jsonLd(o)}</script>`),
  ]
    .filter(Boolean)
    .join('\n    ');

  // konten awal untuk crawler tanpa JS; React (createRoot) menggantinya saat aplikasi dimuat
  const isi = m.h1
    ? `<main><h1>${esc(m.h1)}</h1><p>${esc(m.isi || deskripsi)}</p></main>`
    : '<main><h1>Halaman tidak ditemukan</h1></main>';

  return template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta\s+name="description"[^>]*>/, '')
    .replace('</head>', `  ${tags}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${isi}</div>`);
}

/** Handler fallback SPA: kirim index.html yang sudah diisi meta, dengan status yang tepat. */
export function spaHandler(distDir) {
  const file = path.join(distDir, 'index.html');
  let template = null;
  const ambilTemplate = () => {
    if (!template || process.env.NODE_ENV !== 'production') template = fs.readFileSync(file, 'utf8');
    return template;
  };

  return async (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();

    const lama = URL_LAMA.exec(req.path);
    if (lama) return res.redirect(301, `/modul/${encodeURIComponent(lama[1])}`);

    try {
      const m = await metaUntuk(req);
      if (m.redirect) return res.redirect(301, m.redirect);
      res
        .status(m.status)
        .type('html')
        .set('Cache-Control', 'no-cache')
        .send(render(ambilTemplate(), m));
    } catch (e) {
      next(e);
    }
  };
}
