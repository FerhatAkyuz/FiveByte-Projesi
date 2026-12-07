import { bootstrap } from '../app/shell.js';
import { productCard } from '../app/product-card.js';
import { PRODUCTS } from '../data/products.js';
import { queryProducts } from '../domain/catalog.js';
import { $ } from '../lib/dom.js';

bootstrap(() => {
  const featured = queryProducts(PRODUCTS, { sort: 'puan' }).slice(0, 3);
  $('#featured-products').replaceChildren(...featured.map(productCard));
});
