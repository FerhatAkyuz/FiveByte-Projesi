import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = dirname(fileURLToPath(import.meta.url));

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
  plugins: [htmlPartials()],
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
