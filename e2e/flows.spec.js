import { test, expect } from './fixtures.js';

test.describe('cilt testi', () => {
  test('eksik yanıtta uyarı, tam yanıtta sonuç ve ürünler gösterilir', async ({ page }) => {
    await page.goto('cilt-testi.html');
    await page.getByRole('button', { name: 'Sonucumu göster' }).click();
    await expect(page.getByRole('alert')).toContainText('tüm soruları');

    await page.getByLabel('Tüm yüz parlamaya başlıyor').check();
    await page.getByLabel('Belirgin parlama, mendil ihtiyacı').check();
    await page.getByLabel('Yüzün genelinde belirgin').check();
    await page.getByLabel('Genellikle sorun olmaz').check();
    await page.getByLabel('Sivilce ve siyah nokta').check();
    await page.getByRole('button', { name: 'Sonucumu göster' }).click();

    const title = page.getByRole('heading', { name: /Cilt tipiniz: Yağlı/ });
    await expect(title).toBeFocused();
    await expect(page.locator('#result .product')).toHaveCount(5);
    // Koşullu bölümler (ör. hassasiyet notu) yoksa ekrana "null" yazılmamalı.
    await expect(page.locator('#result')).not.toContainText('null');

    // Yazdırma düğmesi tarayıcının yazdırma penceresini açar; baskıda menü gizlenir.
    await page.evaluate(() => {
      window.__printed = 0;
      window.print = () => (window.__printed += 1);
    });
    await page.getByRole('button', { name: /Rutinimi yazdır/ }).click();
    expect(await page.evaluate(() => window.__printed)).toBe(1);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.site-header')).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Sabah rutini' })).toBeVisible();
    await page.emulateMedia({ media: 'screen' });

    // Sonuç yenilemede korunur, "yeniden çöz" ile sıfırlanır.
    await page.reload();
    await expect(title).toBeVisible();
    await page.getByRole('button', { name: 'Testi yeniden çöz' }).click();
    await expect(page.getByRole('button', { name: 'Sonucumu göster' })).toBeVisible();
  });
});

test.describe('ürün kataloğu', () => {
  test('filtreler sonucu daraltır ve URL ile paylaşılabilir', async ({ page }) => {
    await page.goto('urunler.html');
    await expect(page.getByRole('status')).toHaveText('12 ürün listeleniyor');

    await page.getByLabel('Cilt tipi').selectOption('hassas');
    await page.getByLabel('Kategori').selectOption('gunes');
    await expect(page.getByRole('status')).toHaveText('1 ürün listeleniyor');
    await expect(page).toHaveURL(/skinType=hassas/);

    await page.goto(page.url());
    await expect(page.getByLabel('Kategori')).toHaveValue('gunes');
    await expect(page.getByRole('heading', { name: 'Mineral Güneş Kremi SPF 50' })).toBeVisible();
  });

  test('aksan duyarsız arama ve boş sonuç mesajı', async ({ page }) => {
    await page.goto('urunler.html');
    await page.getByLabel('Ara').fill('NIASINAMID');
    await expect(page.getByRole('status')).toHaveText('2 ürün listeleniyor');
    await page.getByLabel('Ara').fill('olmayanürün');
    await expect(page.getByText('Bu kriterlere uygun ürün bulunamadı')).toBeVisible();
  });
});

test.describe('asistan', () => {
  test('soruyu yanıtlar, acil durumu işaretler, geçmişi temizler', async ({ page }) => {
    await page.goto('asistan.html');
    const input = page.getByLabel('Mesajınız');

    await input.fill('Güneş kremi ne sıklıkla sürülmeli?');
    await input.press('Enter');
    await expect(page.locator('.msg--bot').last()).toContainText('SPF');

    await input.fill('benim ben kanıyor');
    await page.getByRole('button', { name: 'Gönder' }).click();
    await expect(page.locator('.msg--urgent')).toContainText('hekim');

    await page.reload();
    await expect(page.locator('.msg--urgent')).toHaveCount(1);
    await page.getByRole('button', { name: 'Sohbeti temizle' }).click();
    await expect(page.locator('.msg')).toHaveCount(1);
  });

  test('öneri çipine tıklamak soruyu gönderir', async ({ page }) => {
    await page.goto('asistan.html');
    await page.getByRole('button', { name: 'Sivilce için ne yapmalıyım?' }).click();
    await expect(page.locator('.msg--user').last()).toHaveText(/Sivilce için ne yapmalıyım\?/);
    await expect(page.locator('.msg--bot').last()).toContainText('salisilik');
  });
});

test.describe('favoriler', () => {
  test('favoriye eklenen ürün kalıcıdır ve filtrelenebilir', async ({ page }) => {
    await page.goto('urunler.html');
    const fav = page.getByRole('button', { name: 'Mineral Güneş Kremi SPF 50 favorilere ekle' });
    await fav.click();
    await expect(fav).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#fav-count')).toHaveText('1');

    await page.getByLabel(/Sadece favoriler/).check();
    await expect(page.getByRole('status')).toHaveText('1 ürün listeleniyor');
    await expect(page).toHaveURL(/favorites=on/);

    // Yenilemeden sonra hem favori hem filtre korunur.
    await page.reload();
    await expect(page.getByLabel(/Sadece favoriler/)).toBeChecked();
    await expect(page.getByRole('status')).toHaveText('1 ürün listeleniyor');

    // Favoriden çıkarınca liste anında güncellenir.
    await page.getByRole('button', { name: 'Mineral Güneş Kremi SPF 50 favorilere ekle' }).click();
    await expect(page.getByText('Bu kriterlere uygun ürün bulunamadı')).toBeVisible();
    await expect(page.locator('#fav-count')).toHaveText('0');
  });
});
