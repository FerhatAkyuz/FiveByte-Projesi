import { describe, it, expect, vi, beforeEach } from 'vitest';
import { resolveTheme, bootstrap } from '../src/app/shell.js';
import { productCard } from '../src/app/product-card.js';
import { PRODUCTS } from '../src/data/products.js';
import { storage } from '../src/lib/storage.js';

function mountShell() {
  document.body.dataset.page = 'products';
  document.body.innerHTML = `
    <button data-theme-toggle></button>
    <button data-nav-toggle aria-expanded="false"></button>
    <ul id="site-menu"><li><a data-nav="home"></a></li><li><a data-nav="products"></a></li></ul>
    <main id="main"></main>
    <span data-year></span>`;
}

beforeEach(() => {
  storage().remove('theme');
  delete document.documentElement.dataset.theme;
  mountShell();
});

describe('resolveTheme', () => {
  it('kayıtlı tercihi sistem tercihinin önüne koyar', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme('geçersiz', false)).toBe('light');
  });
});

describe('bootstrap', () => {
  it('aktif menüyü, yılı ve temayı ayarlar', () => {
    bootstrap();
    expect(document.querySelector('[data-nav="products"]').getAttribute('aria-current')).toBe(
      'page',
    );
    expect(document.querySelector('[data-nav="home"]').hasAttribute('aria-current')).toBe(false);
    expect(document.querySelector('[data-year]').textContent).toBe(
      String(new Date().getFullYear()),
    );
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('tema düğmesi temayı değiştirir ve kaydeder', () => {
    bootstrap();
    const button = document.querySelector('[data-theme-toggle]');
    button.click();
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(storage().get('theme', null)).toBe('dark');
  });

  it('mobil menü açılır ve Escape ile kapanır', () => {
    bootstrap();
    const toggle = document.querySelector('[data-nav-toggle]');
    const menu = document.getElementById('site-menu');
    toggle.click();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(menu.classList.contains('is-open')).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });

  it('sayfa hatasında kullanıcıya uyarı gösterir', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    bootstrap(() => {
      throw new Error('patladı');
    });
    expect(document.querySelector('#main [role="alert"]')?.textContent).toMatch(/sorun/);
    spy.mockRestore();
  });

  it('menü elemanları yoksa sorunsuz çalışır', () => {
    document.body.replaceChildren();
    expect(() => bootstrap()).not.toThrow();
  });
});

describe('productCard', () => {
  it('erişilebilir ürün kartı üretir', () => {
    const card = productCard(PRODUCTS[0]);
    expect(card.getAttribute('aria-labelledby')).toBe(`${PRODUCTS[0].id}-title`);
    expect(card.querySelector('h3').textContent).toBe(PRODUCTS[0].name);
    expect(card.querySelectorAll('.tag')).toHaveLength(PRODUCTS[0].skinTypes.length);
    expect(card.querySelector('.product__price').textContent).toMatch(/₺/);
  });
});
