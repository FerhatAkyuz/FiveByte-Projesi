/**
 * Güvenli DOM oluşturma yardımcıları. Metinler her zaman textContent ile
 * yazılır; HTML dizesi hiçbir yerde ayrıştırılmaz, bu yüzden veri kaynaklı XSS
 * yapısal olarak engellenir.
 */

/**
 * @param {string} tag
 * @param {Record<string, unknown>} [props] `class`, `text`, `on*` olayları, `dataset`, diğerleri attribute.
 * @param {Array<Node|string|null|undefined|false>} [children]
 * @returns {HTMLElement}
 */
export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (name === 'class') node.className = String(value);
    else if (name === 'text') node.textContent = String(value);
    else if (name === 'dataset') Object.assign(node.dataset, value);
    else if (name.startsWith('on') && typeof value === 'function') {
      node.addEventListener(name.slice(2).toLowerCase(), /** @type {EventListener} */ (value));
    } else node.setAttribute(name, value === true ? '' : String(value));
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

/** @param {Element} parent @param {...(Node|string)} nodes */
export function replaceChildren(parent, ...nodes) {
  parent.replaceChildren(...nodes);
}

/**
 * Gerekli bir elemanı bulur; yoksa açıklayıcı hata fırlatır (sessiz null hatalarını önler).
 * @template {Element} T
 * @param {string} selector
 * @param {ParentNode} [root]
 * @returns {T}
 */
export function $(selector, root = document) {
  const found = root.querySelector(selector);
  if (!found) throw new Error(`Eleman bulunamadı: ${selector}`);
  return /** @type {T} */ (found);
}

/**
 * Sık tetiklenen olaylar (arama kutusu vb.) için gecikmeli çağrı.
 * @template {(...args: any[]) => void} F
 * @param {F} fn @param {number} wait
 */
export function debounce(fn, wait) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

/** Türkçe para biçimi. @param {number} amount */
export const formatPrice = (amount) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
