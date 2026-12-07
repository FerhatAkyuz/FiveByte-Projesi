import { config } from './config.js';
import { createLogger } from './logger.js';

const log = createLogger('storage');

/** Bellek içi yedek: gizli sekme, kota dolu ya da depolama kapalıysa kullanılır. */
function memoryStore() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

function resolveBackend() {
  try {
    const probe = `${config.storagePrefix}__probe__`;
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    log.warn('localStorage kullanılamıyor, bellek içi depolamaya geçildi.');
    return memoryStore();
  }
}

/**
 * Önekli, JSON tabanlı ve hata yutmayan ama uygulamayı da çökertmeyen depolama.
 * Bozuk veri okunursa varsayılan değer döner ve kayıt temizlenir.
 *
 * @param {{ backend?: Pick<Storage, 'getItem'|'setItem'|'removeItem'> }} [options]
 */
export function createStorage(options = {}) {
  const backend = options.backend ?? resolveBackend();
  const key = (name) => `${config.storagePrefix}${name}`;

  return {
    /** @template T @param {string} name @param {T} fallback @returns {T} */
    get(name, fallback) {
      const raw = backend.getItem(key(name));
      if (raw === null) return fallback;
      try {
        return JSON.parse(raw);
      } catch {
        log.warn(`Bozuk kayıt temizlendi: ${name}`);
        backend.removeItem(key(name));
        return fallback;
      }
    },
    /** @param {string} name @param {unknown} value @returns {boolean} */
    set(name, value) {
      try {
        backend.setItem(key(name), JSON.stringify(value));
        return true;
      } catch (error) {
        log.error(`Kayıt yazılamadı: ${name}`, error);
        return false;
      }
    },
    /** @param {string} name */
    remove(name) {
      backend.removeItem(key(name));
    },
  };
}

let shared;
/** Uygulama genelinde paylaşılan tek depolama örneği. */
export function storage() {
  shared ??= createStorage();
  return shared;
}
