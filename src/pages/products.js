import { bootstrap } from '../app/shell.js';
import { productCard } from '../app/product-card.js';
import { PRODUCTS, CATEGORY_LABELS, SKIN_TYPE_LABELS, CONCERN_LABELS } from '../data/products.js';
import { queryProducts, SORTERS } from '../domain/catalog.js';
import { $, el, debounce } from '../lib/dom.js';
import { createFavorites } from '../domain/favorites.js';
import { storage } from '../lib/storage.js';

/** Seçenek listelerini veri kaynağından üretir; HTML ile veri hiç ayrışmaz. */
function fillSelect(select, labels) {
  select.append(
    ...Object.entries(labels).map(([value, label]) => el('option', { value, text: label })),
  );
}

bootstrap(() => {
  const form = /** @type {HTMLFormElement} */ ($('#filters'));
  const list = $('#product-list');
  const status = $('#result-status');
  const favorites = createFavorites(
    storage(),
    PRODUCTS.map((p) => p.id),
  );
  const favCount = $('#fav-count');
  const showFavCount = () => (favCount.textContent = String(favorites.size));
  showFavCount();

  fillSelect(form.elements.namedItem('category'), CATEGORY_LABELS);
  fillSelect(form.elements.namedItem('skinType'), SKIN_TYPE_LABELS);
  fillSelect(form.elements.namedItem('concern'), CONCERN_LABELS);

  // Filtreler URL'de tutulur: paylaşılabilir, geri tuşuyla korunur.
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of params) {
    const field = form.elements.namedItem(key);
    if (field instanceof HTMLInputElement && field.type === 'checkbox')
      field.checked = value === 'on';
    else if (field && 'value' in field) field.value = value;
  }
  const sortField = /** @type {HTMLSelectElement} */ (form.elements.namedItem('sort'));
  if (!(sortField.value in SORTERS)) sortField.value = 'onerilen';

  const render = () => {
    const data = new FormData(form);
    const criteria = Object.fromEntries([...data].map(([k, v]) => [k, String(v)]));
    const onlyFavorites = criteria.favorites === 'on';
    const results = queryProducts(PRODUCTS, {
      ...criteria,
      maxPrice: criteria.maxPrice ? Number(criteria.maxPrice) : undefined,
      sort: /** @type {any} */ (criteria.sort),
    }).filter((p) => !onlyFavorites || favorites.has(p.id));

    list.replaceChildren(
      ...(results.length
        ? results.map((p) => productCard(p, { favorites }))
        : [
            el('p', {
              class: 'empty',
              text: 'Bu kriterlere uygun ürün bulunamadı. Filtreleri gevşetmeyi deneyin.',
            }),
          ]),
    );
    status.textContent = `${results.length} ürün listeleniyor`;

    const query = new URLSearchParams([...data].filter(([, v]) => v !== '' && v !== 'onerilen'));
    const url = query.size ? `?${query}` : window.location.pathname;
    window.history.replaceState(null, '', url);
  };

  favorites.subscribe(() => {
    showFavCount();
    // "Sadece favoriler" açıkken favoriden çıkarılan ürün listeden düşer.
    if (/** @type {HTMLInputElement} */ (form.elements.namedItem('favorites')).checked) render();
  });
  form.addEventListener('input', debounce(render, 150));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    render();
  });
  form.addEventListener('reset', () => setTimeout(render));
  render();
});
