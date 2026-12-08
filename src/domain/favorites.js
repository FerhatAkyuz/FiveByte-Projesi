/**
 * Favori ürün listesi. Depolama dışarıdan verilir (test edilebilirlik için);
 * yalnızca bilinen ürün kimlikleri saklanır, bozuk veri sessizce temizlenir.
 *
 * @param {{ get: (k: string, d: any) => any, set: (k: string, v: any) => boolean }} store
 * @param {Iterable<string>} knownIds Geçerli ürün kimlikleri.
 */
export function createFavorites(store, knownIds) {
  const KEY = 'favorites';
  const known = new Set(knownIds);
  const raw = store.get(KEY, []);
  /** @type {Set<string>} */
  const ids = new Set(Array.isArray(raw) ? raw.filter((id) => known.has(id)) : []);
  const listeners = new Set();

  const save = () => {
    store.set(KEY, [...ids]);
    listeners.forEach((fn) => fn([...ids]));
  };

  return {
    /** @param {string} id */
    has: (id) => ids.has(id),
    /** @param {string} id @returns {boolean} Yeni durum (favori mi). */
    toggle(id) {
      if (!known.has(id)) return false;
      if (ids.has(id)) ids.delete(id);
      else ids.add(id);
      save();
      return ids.has(id);
    },
    list: () => [...ids],
    get size() {
      return ids.size;
    },
    /** @param {(ids: string[]) => void} fn @returns {() => void} Aboneliği bırakır. */
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
