import { el, formatPrice } from '../lib/dom.js';
import { CATEGORY_LABELS, SKIN_TYPE_LABELS } from '../data/products.js';

/** Durum yalnızca renkle değil şekille de ayrışır: boş/dolu kalp (U+FE0E: emoji değil metin). */
const heart = (on) => (on ? '\u2665\uFE0E' : '\u2661\uFE0E');

/**
 * @param {import('../data/products.js').Product} product
 * @param {{ favorites?: ReturnType<typeof import('../domain/favorites.js').createFavorites> }} [options]
 */
export function productCard(product, options = {}) {
  const { favorites } = options;
  const favButton = favorites
    ? el('button', {
        type: 'button',
        class: 'fav-toggle',
        'aria-pressed': String(favorites.has(product.id)),
        'aria-label': `${product.name} favorilere ekle`,
        onclick: (event) => {
          const on = favorites.toggle(product.id);
          const button = /** @type {HTMLElement} */ (event.currentTarget);
          button.setAttribute('aria-pressed', String(on));
          button.textContent = heart(on);
        },
        text: heart(favorites.has(product.id)),
      })
    : null;

  return el('article', { class: 'card product', 'aria-labelledby': `${product.id}-title` }, [
    el('div', { class: 'product__top' }, [
      el('p', { class: 'product__category', text: CATEGORY_LABELS[product.category] }),
      favButton,
    ]),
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
