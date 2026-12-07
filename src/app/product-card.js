import { el, formatPrice } from '../lib/dom.js';
import { CATEGORY_LABELS, SKIN_TYPE_LABELS } from '../data/products.js';

/** @param {import('../data/products.js').Product} product */
export function productCard(product) {
  return el('article', { class: 'card product', 'aria-labelledby': `${product.id}-title` }, [
    el('p', { class: 'product__category', text: CATEGORY_LABELS[product.category] }),
    el('h3', { class: 'product__title', id: `${product.id}-title`, text: product.name }),
    el('p', { class: 'product__summary', text: product.summary }),
    el('p', { class: 'product__ingredients' }, [
      el('span', { class: 'visually-hidden', text: 'Öne çıkan içerikler: ' }),
      product.keyIngredients.join(' · '),
    ]),
    el(
      'ul',
      { class: 'tags', 'aria-label': 'Uygun cilt tipleri' },
      product.skinTypes.map((t) => el('li', { class: 'tag', text: SKIN_TYPE_LABELS[t] })),
    ),
    el('div', { class: 'product__footer' }, [
      el('span', { class: 'product__price', text: formatPrice(product.price) }),
      el('span', {
        class: 'product__rating',
        'aria-label': `5 üzerinden ${product.rating.toLocaleString('tr-TR')} puan`,
        text: `★ ${product.rating.toLocaleString('tr-TR')}`,
      }),
    ]),
  ]);
}
