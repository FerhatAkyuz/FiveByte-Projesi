import { test, expect } from './fixtures.js';

test('web uygulaması manifesti geçerli ve ikonları erişilebilir', async ({ page, request }) => {
  await page.goto('');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifestUrl = new URL(href, page.url());
  const manifest = await (await request.get(manifestUrl.href)).json();

  expect(manifest).toMatchObject({ short_name: 'DermaSkin', display: 'standalone', lang: 'tr' });
  expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true);
  for (const icon of manifest.icons) {
    const res = await request.get(new URL(icon.src, manifestUrl).href);
    expect(res.status(), icon.src).toBe(200);
    expect(res.headers()['content-type']).toContain('image/png');
  }
});

test('site bir kez açıldıktan sonra çevrimdışı da çalışır', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Service worker testi Chromium ile');
  await page.goto('');
  await page.evaluate(() => navigator.serviceWorker.ready);
  // İkinci ziyaret sayfaları ve dosyaları önbelleğe alır.
  await page.reload();
  await page.goto('urunler.html');
  await expect(page.getByRole('status')).toContainText('ürün');

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ürünler');
  await expect(page.locator('.product').first()).toBeVisible();
  await context.setOffline(false);
});
