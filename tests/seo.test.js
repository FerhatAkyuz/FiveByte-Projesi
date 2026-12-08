// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { socialMeta, buildSitemap } from '../vite.config.js';

const page = (title, description) =>
  `<html><head><title>${title}</title><meta name="description" content="${description}" /></head></html>`;

describe('socialMeta', () => {
  it('başlık ve açıklamadan Open Graph etiketleri ve canonical üretir', () => {
    const html = socialMeta(page('Ürünler — DermaSkin', 'Filtrelenebilir ürünler'), 'urunler.html');
    expect(html).toContain('<meta property="og:title" content="Ürünler — DermaSkin" />');
    expect(html).toContain('<meta property="og:description" content="Filtrelenebilir ürünler" />');
    expect(html).toContain(
      '<link rel="canonical" href="https://ferhatakyuz.github.io/FiveByte-Projesi/urunler.html" />',
    );
    expect(html).toContain('og-image.png');
    expect(html).toContain('summary_large_image');
  });

  it('ana sayfa için kök adresi kullanır', () => {
    expect(socialMeta(page('A', 'B'), 'index.html')).toContain(
      'href="https://ferhatakyuz.github.io/FiveByte-Projesi/"',
    );
  });

  it('özel karakterleri kaçışlar', () => {
    expect(socialMeta(page('A &amp; "B"', 'x'), 'a.html')).toContain(
      'content="A &amp;amp; &quot;B&quot;"',
    );
  });

  it('404 sayfasına ve eksik meta içeren sayfalara dokunmaz', () => {
    const p404 = page('Yok', 'Bulunamadı');
    expect(socialMeta(p404, '404.html')).toBe(p404);
    expect(socialMeta('<html><head></head></html>', 'a.html')).toBe('<html><head></head></html>');
  });
});

describe('socialMeta (çok satırlı HTML)', () => {
  it('biçimlendirilmiş etiketlerden de değer okur', () => {
    const html = `<head>\n<title>\n  Başlık\n</title>\n<meta\n  name="description"\n  content="Uzun\n  açıklama"\n/>\n</head>`;
    const out = socialMeta(html, 'a.html');
    expect(out).toContain('og:title" content="Başlık"');
    expect(out).toContain('og:description" content="Uzun açıklama"');
  });
});

describe('buildSitemap', () => {
  it('404 hariç tüm sayfaları listeler, ana sayfa kök adrestir', () => {
    const xml = buildSitemap(['index.html', 'urunler.html', '404.html'], 'https://x.dev/');
    expect(xml).toContain('<loc>https://x.dev/</loc>');
    expect(xml).toContain('<loc>https://x.dev/urunler.html</loc>');
    expect(xml).not.toContain('404');
    expect(xml.startsWith('<?xml')).toBe(true);
  });
});
