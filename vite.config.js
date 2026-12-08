import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = dirname(fileURLToPath(import.meta.url));
const SITE_URL = 'https://ferhatakyuz.github.io/FiveByte-Projesi/';

/** Sayfa adı → HTML dosyası. Yeni sayfa eklemek için buraya bir satır yeterli. */
const pages = {
  main: 'index.html',
  skinTest: 'cilt-testi.html',
  products: 'urunler.html',
  assistant: 'asistan.html',
  about: 'hakkinda.html',
  notFound: '404.html',
};

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

/**
 * Sayfa listesinden sitemap.xml üretir (404 hariç). Yeni sayfa `pages`
 * nesnesine eklendiğinde site haritası da kendiliğinden güncellenir.
 * @param {string[]} files
 */
export function buildSitemap(files, siteUrl = SITE_URL) {
  const urls = files
    .filter((f) => f !== '404.html')
    .map((f) => `  <url><loc>${siteUrl}${f === 'index.html' ? '' : f}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}

function sitemap() {
  return {
    name: 'fivebyte:sitemap',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: buildSitemap(Object.values(pages)),
      });
    },
  };
}

/** HTML öznitelik değeri için kaçış. */
const attr = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * Her sayfanın <title> ve meta description değerinden Open Graph / Twitter
 * kartı etiketlerini ve canonical bağlantıyı üretir. Böylece paylaşım
 * önizlemeleri tek kaynaktan, sayfa başına elle tekrar yazılmadan gelir.
 */
export function socialMeta(html, file) {
  const title = html.match(/<title>\s*([^<]*?)\s*<\/title>/)?.[1];
  const description = html
    .match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1]
    ?.replace(/\s+/g, ' ');
  if (!title || !description || file === '404.html') return html;
  const url = SITE_URL + (file === 'index.html' ? '' : file);
  const tags = [
    `<link rel="canonical" href="${attr(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="DermaSkin" />`,
    `<meta property="og:locale" content="tr_TR" />`,
    `<meta property="og:title" content="${attr(title)}" />`,
    `<meta property="og:description" content="${attr(description)}" />`,
    `<meta property="og:url" content="${attr(url)}" />`,
    `<meta property="og:image" content="${SITE_URL}og-image.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  return html.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`);
}

/**
 * `<!-- @include partials/header.html -->` yorumlarını derleme anında dosya
 * içeriğiyle değiştirir. Böylece header/footer tek yerde tutulur, sayfalar
 * JavaScript kapalıyken bile tam menüyle gelir.
 */
function htmlPartials() {
  const pattern = /<!--\s*@include\s+([\w./-]+)\s*-->/g;
  return {
    name: 'fivebyte:html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        html = socialMeta(html, ctx.filename.split(/[\\/]/).pop());
        // CSP yalnızca üretimde: Vite geliştirme sunucusu satır içi stil enjekte eder.
        const csp = ctx.server
          ? ''
          : `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`;
        const withPartials = html.replace(pattern, (_, file) => {
          const full = resolve(root, file);
          if (!full.startsWith(resolve(root, 'partials'))) {
            throw new Error(`Partial yalnızca partials/ altından alınabilir: ${file}`);
          }
          return readFileSync(full, 'utf8');
        });
        return withPartials.replace('<!-- @csp -->', csp);
      },
    },
  };
}

export default defineConfig(({ mode }) => ({
  // GitHub Pages proje sitesi alt dizinde yayınlanır.
  base: process.env.BASE_PATH ?? (mode === 'production' ? '/FiveByte-Projesi/' : '/'),
  plugins: [htmlPartials(), sitemap()],
  build: {
    target: 'es2022',
    sourcemap: true,
    rollupOptions: {
      input: Object.fromEntries(
        Object.entries(pages).map(([name, file]) => [name, resolve(root, file)]),
      ),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      exclude: ['src/pages/**'],
      thresholds: { lines: 90, functions: 90, branches: 85, statements: 90 },
    },
  },
}));
