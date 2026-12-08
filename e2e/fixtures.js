import { test as base, expect } from '@playwright/test';

/** Her testte konsol hatası veya yakalanmamış istisna olursa testi düşürür. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await use(page);
    expect(errors, 'Konsolda hata olmamalı').toEqual([]);
  },
});

export { expect };
