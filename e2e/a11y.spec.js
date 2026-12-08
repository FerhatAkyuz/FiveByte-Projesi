import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures.js';

const pages = ['', 'cilt-testi.html', 'urunler.html', 'asistan.html', 'hakkinda.html', '404.html'];

for (const path of pages) {
  for (const theme of ['light', 'dark']) {
    test(`"${path || 'ana sayfa'}" (${theme}) WCAG 2.2 AA ihlali içermez`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
      ).toEqual([]);
    });
  }
}

test('cilt testi sonuç ekranı erişilebilir', async ({ page }) => {
  await page.goto('cilt-testi.html');
  for (const id of ['after-wash-1', 'midday-1', 'pores-0', 'reaction-0'])
    await page.check(`#${id}`);
  await page.getByRole('button', { name: 'Sonucumu göster' }).click();
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2aa', 'wcag21aa']).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});
