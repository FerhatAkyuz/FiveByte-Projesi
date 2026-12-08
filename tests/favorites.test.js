import { describe, it, expect, vi } from 'vitest';
import { createFavorites } from '../src/domain/favorites.js';
import { productCard } from '../src/app/product-card.js';
import { PRODUCTS } from '../src/data/products.js';

const memoryStore = (initial) => {
  const data = new Map(initial ? [['favorites', initial]] : []);
  return {
    data,
    get: (k, d) => (data.has(k) ? data.get(k) : d),
    set: (k, v) => (data.set(k, v), true),
  };
};

describe('createFavorites', () => {
  it('ekler, çıkarır ve kalıcı olarak kaydeder', () => {
    const store = memoryStore();
    const fav = createFavorites(store, ['a', 'b']);
    expect(fav.toggle('a')).toBe(true);
    expect(fav.has('a')).toBe(true);
    expect(store.data.get('favorites')).toEqual(['a']);
    expect(fav.toggle('a')).toBe(false);
    expect(fav.size).toBe(0);
  });

  it('bilinmeyen ürünü eklemez, bozuk ve eski kayıtları temizler', () => {
    expect(createFavorites(memoryStore(['a', 'silinmis']), ['a']).list()).toEqual(['a']);
    expect(createFavorites(memoryStore('bozuk'), ['a']).list()).toEqual([]);
    expect(createFavorites(memoryStore(), ['a']).toggle('yok')).toBe(false);
  });

  it('değişiklikleri abonelere bildirir ve abonelik bırakılabilir', () => {
    const fav = createFavorites(memoryStore(), ['a']);
    const fn = vi.fn();
    const off = fav.subscribe(fn);
    fav.toggle('a');
    expect(fn).toHaveBeenCalledWith(['a']);
    off();
    fav.toggle('a');
    expect(fn).toHaveBeenCalledOnce();
  });
});

describe('productCard favori düğmesi', () => {
  it('favori yoksa düğme çizilmez', () => {
    expect(productCard(PRODUCTS[0]).querySelector('.fav-toggle')).toBeNull();
  });

  it('düğme durumu aria-pressed ile yansıtılır ve tıklamayla değişir', () => {
    const fav = createFavorites(
      memoryStore([PRODUCTS[0].id]),
      PRODUCTS.map((p) => p.id),
    );
    const button = productCard(PRODUCTS[0], { favorites: fav }).querySelector('.fav-toggle');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.getAttribute('aria-label')).toContain(PRODUCTS[0].name);
    button.click();
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(fav.has(PRODUCTS[0].id)).toBe(false);
  });
});

describe('favori düğmesi şekli', () => {
  it('boş ve dolu kalp ile durumu renkten bağımsız gösterir', () => {
    const fav = createFavorites(
      memoryStore(),
      PRODUCTS.map((p) => p.id),
    );
    const button = productCard(PRODUCTS[1], { favorites: fav }).querySelector('.fav-toggle');
    expect(button.textContent).toContain('♡');
    button.click();
    expect(button.textContent).toContain('♥');
  });
});
