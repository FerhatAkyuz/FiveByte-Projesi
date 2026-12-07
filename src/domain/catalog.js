/** @typedef {import('../data/products.js').Product} Product */

/** Türkçe duyarlı, aksan ve büyük/küçük harf bağımsız arama anahtarı. */
export function normalize(text) {
  return String(text)
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const SORTERS = Object.freeze({
  onerilen: (a, b) => b.rating - a.rating || a.price - b.price,
  'fiyat-artan': (a, b) => a.price - b.price,
  'fiyat-azalan': (a, b) => b.price - a.price,
  puan: (a, b) => b.rating - a.rating,
  isim: (a, b) => a.name.localeCompare(b.name, 'tr-TR'),
});

/**
 * Ürün listesini filtreler ve sıralar. Saf fonksiyondur; girdiyi değiştirmez.
 *
 * @param {readonly Product[]} products
 * @param {{ query?: string, category?: string, skinType?: string, concern?: string,
 *           maxPrice?: number, sort?: keyof typeof SORTERS }} [criteria]
 * @returns {Product[]}
 */
export function queryProducts(products, criteria = {}) {
  const { query = '', category = '', skinType = '', concern = '', maxPrice, sort } = criteria;
  const terms = normalize(query).split(' ').filter(Boolean);

  const matches = products.filter((p) => {
    if (category && p.category !== category) return false;
    if (skinType && !p.skinTypes.includes(/** @type {any} */ (skinType))) return false;
    if (concern && !p.concerns.includes(/** @type {any} */ (concern))) return false;
    if (typeof maxPrice === 'number' && Number.isFinite(maxPrice) && p.price > maxPrice)
      return false;
    if (terms.length) {
      const haystack = normalize([p.name, p.summary, ...p.keyIngredients].join(' '));
      if (!terms.every((t) => haystack.includes(t))) return false;
    }
    return true;
  });

  const sorter = SORTERS[sort ?? 'onerilen'] ?? SORTERS.onerilen;
  return matches.sort(sorter);
}

/**
 * Cilt tipine ve sorunlara göre her kategoriden en uygun ürünü seçer.
 *
 * @param {readonly Product[]} products
 * @param {{ skinType: string, concerns?: string[], sensitive?: boolean }} profile
 * @returns {Product[]} Kategori başına en fazla bir ürün, rutin sırasıyla.
 */
export function recommend(products, profile) {
  const order = ['temizleyici', 'tonik', 'serum', 'nemlendirici', 'gunes'];
  const concerns = profile.concerns ?? [];

  /** @param {Product} p */
  const score = (p) => {
    let s = 0;
    if (p.skinTypes.includes(/** @type {any} */ (profile.skinType))) s += 10;
    if (profile.sensitive && p.skinTypes.includes('hassas')) s += 4;
    s += p.concerns.filter((c) => concerns.includes(c)).length * 3;
    return s + p.rating / 10;
  };

  return order
    .map((category) => {
      const candidates = products
        .filter((p) => p.category === category)
        // Hassas ciltte retinal gibi güçlü aktifler ilk önerilmez.
        .filter((p) => !(profile.sensitive && p.potent))
        .filter(
          (p) => p.skinTypes.includes(/** @type {any} */ (profile.skinType)) || score(p) >= 3,
        );
      return candidates.sort((a, b) => score(b) - score(a))[0];
    })
    .filter(Boolean);
}
