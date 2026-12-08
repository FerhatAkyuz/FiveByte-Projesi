import { createLogger } from '../lib/logger.js';

const log = createLogger('pwa');

/**
 * Üretim derlemesinde service worker'ı kaydeder. Geliştirme sunucusunda
 * kaydedilmez; aksi halde önbellek, anlık yenilemeyle çakışır.
 *
 * @param {{ production?: boolean, base?: string, navigator?: Navigator }} [options]
 * @returns {Promise<ServiceWorkerRegistration | null>}
 */
export async function registerServiceWorker(options = {}) {
  const {
    production = import.meta.env.PROD,
    base = import.meta.env.BASE_URL,
    navigator: nav = globalThis.navigator,
  } = options;

  if (!production || !nav?.serviceWorker) return null;
  try {
    return await nav.serviceWorker.register(`${base}sw.js`, { scope: base });
  } catch (error) {
    log.warn('Service worker kaydedilemedi; site çevrimiçi çalışmaya devam eder.', error);
    return null;
  }
}
