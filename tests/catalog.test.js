import { describe, it, expect } from 'vitest';
import {
  PRODUCTS,
  CATEGORY_LABELS,
  SKIN_TYPE_LABELS,
  CONCERN_LABELS,
} from '../src/data/products.js';
import { normalize, queryProducts, recommend, SORTERS } from '../src/domain/catalog.js';

describe('ürün verisi bütünlüğü', () => {
  it('kimlikler benzersiz', () => {
    expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length);
  });

  it.each(PRODUCTS.map((p) => [p.id, p]))('%s geçerli alanlara sahip', (_, p) => {
    expect(CATEGORY_LABELS).toHaveProperty(p.category);
    expect(p.skinTypes.length).toBeGreaterThan(0);
    p.skinTypes.forEach((t) => expect(SKIN_TYPE_LABELS).toHaveProperty(t));
    p.concerns.forEach((c) => expect(CONCERN_LABELS).toHaveProperty(c));
    expect(p.price).toBeGreaterThan(0);
    expect(p.rating).toBeGreaterThanOrEqual(0);
    expect(p.rating).toBeLessThanOrEqual(5);
  });
});

describe('normalize', () => {
  it('Türkçe karakterleri ve büyük harfleri sadeleştirir', () => {
    expect(normalize('  IŞIK  Güneş Çiçek ÖĞÜ ')).toBe('isik gunes cicek ogu');
  });
});

describe('queryProducts', () => {
  it('kriter yoksa tüm ürünleri döndürür ve girdiyi değiştirmez', () => {
    const before = PRODUCTS.map((p) => p.id);
    expect(queryProducts(PRODUCTS)).toHaveLength(PRODUCTS.length);
    expect(PRODUCTS.map((p) => p.id)).toEqual(before);
  });

  it('aksan duyarsız arama yapar', () => {
    const results = queryProducts(PRODUCTS, { query: 'NIASINAMID' });
    expect(results.length).toBeGreaterThan(0);
    results.forEach((p) => expect(normalize(JSON.stringify(p))).toContain('niasinamid'));
  });

  it('çok kelimeli aramada tüm kelimeler eşleşmeli', () => {
    expect(queryProducts(PRODUCTS, { query: 'güneş mineral' }).map((p) => p.id)).toEqual(['p-11']);
  });

  it('kategori, cilt tipi, sorun ve fiyat filtrelerini birleştirir', () => {
    const results = queryProducts(PRODUCTS, {
      category: 'serum',
      skinType: 'yagli',
      concern: 'yaslanma',
      maxPrice: 500,
    });
    expect(results.map((p) => p.id)).toEqual(['p-05']);
  });

  it('geçersiz maxPrice yok sayılır', () => {
    expect(queryProducts(PRODUCTS, { maxPrice: Number.NaN })).toHaveLength(PRODUCTS.length);
  });

  it.each(Object.keys(SORTERS))('%s sıralaması kararlı çalışır', (sort) => {
    const results = queryProducts(PRODUCTS, { sort: /** @type {any} */ (sort) });
    expect(results).toHaveLength(PRODUCTS.length);
  });

  it('fiyata göre artan sıralar', () => {
    const prices = queryProducts(PRODUCTS, { sort: 'fiyat-artan' }).map((p) => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it('bilinmeyen sıralama anahtarında önerilene düşer', () => {
    const fallback = queryProducts(PRODUCTS, { sort: /** @type {any} */ ('yok') });
    expect(fallback).toEqual(queryProducts(PRODUCTS, { sort: 'onerilen' }));
  });
});

describe('recommend', () => {
  it('her rutin kategorisinden en fazla bir ürün ve doğru sırada döner', () => {
    const picks = recommend(PRODUCTS, { skinType: 'yagli', concerns: ['akne'] });
    const categories = picks.map((p) => p.category);
    expect(categories).toEqual(['temizleyici', 'tonik', 'serum', 'nemlendirici', 'gunes']);
    picks.forEach((p) => expect(p.skinTypes).toContain('yagli'));
  });

  it('hassas ciltte güçlü aktif önermez', () => {
    const picks = recommend(PRODUCTS, {
      skinType: 'normal',
      concerns: ['yaslanma'],
      sensitive: true,
    });
    expect(picks.some((p) => p.potent)).toBe(false);
  });

  it('sorunlara göre önceliklendirir', () => {
    const serum = recommend(PRODUCTS, { skinType: 'normal', concerns: ['leke'] }).find(
      (p) => p.category === 'serum',
    );
    expect(serum?.id).toBe('p-05');
  });
});
