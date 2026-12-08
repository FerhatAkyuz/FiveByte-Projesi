import { test, expect } from './fixtures.js';

const pages = [
  ['', 'Cildinizi tanıyın'],
  ['cilt-testi.html', 'Cilt tipi testi'],
  ['urunler.html', 'Ürünler'],
  ['asistan.html', 'Cilt bakım asistanı'],
  ['hakkinda.html', 'Hakkında'],
];

for (const [path, heading] of pages) {
  test(`"${path || 'ana sayfa'}" yüklenir ve başlığı gösterir`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
  });
}

test('menüden sayfalar arasında gezinilir ve aktif sayfa işaretlenir', async ({
  page,
  isMobile,
}) => {
  await page.goto('');
  if (isMobile) await page.getByRole('button', { name: 'Menüyü aç/kapat' }).click();
  await page
    .getByRole('navigation', { name: 'Ana menü' })
    .getByRole('link', { name: 'Ürünler' })
    .click();
  await expect(page).toHaveURL(/urunler\.html/);
  await expect(page.locator('[aria-current="page"]')).toHaveText('Ürünler');
});

test('tema tercihi sayfalar arasında korunur', async ({ page }) => {
  await page.goto('');
  await page.locator('[data-theme-toggle]').click();
  const theme = await page.locator('html').getAttribute('data-theme');
  await page.goto('hakkinda.html');
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
});

test('klavyeyle "içeriğe geç" bağlantısı çalışır', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Klavye testi masaüstünde');
  await page.goto('');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'İçeriğe geç' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});
