import '../styles/main.css';
import { storage } from '../lib/storage.js';
import { createLogger } from '../lib/logger.js';
import { registerServiceWorker } from './pwa.js';

const log = createLogger('shell');
const THEME_KEY = 'theme';

/** @returns {'light'|'dark'} */
export function resolveTheme(saved, prefersDark) {
  if (saved === 'light' || saved === 'dark') return saved;
  return prefersDark ? 'dark' : 'light';
}

function initTheme() {
  const button = document.querySelector('[data-theme-toggle]');
  const media = window.matchMedia?.('(prefers-color-scheme: dark)');
  const apply = (theme) => {
    document.documentElement.dataset.theme = theme;
    button?.setAttribute('aria-pressed', String(theme === 'dark'));
    button?.setAttribute('aria-label', theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç');
  };

  apply(resolveTheme(storage().get(THEME_KEY, null), media?.matches));

  button?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    storage().set(THEME_KEY, next);
    apply(next);
  });
}

function initNav() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const menu = document.getElementById('site-menu');
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      /** @type {HTMLElement} */ (toggle).focus();
    }
  });

  // Aktif sayfayı işaretle (ekran okuyucular için aria-current).
  const page = document.body.dataset.page;
  menu.querySelector(`[data-nav="${page}"]`)?.setAttribute('aria-current', 'page');
}

function initFooter() {
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
}

/**
 * Her sayfanın girişinde çağrılır. Sayfa kodundaki beklenmeyen hatalar
 * yakalanır, loglanır ve kullanıcıya sade bir mesaj gösterilir.
 * @param {() => void} [mount]
 */
export function bootstrap(mount) {
  initTheme();
  initNav();
  initFooter();
  registerServiceWorker();
  window.addEventListener('unhandledrejection', (e) => log.error('Yakalanmamış hata', e.reason));
  try {
    mount?.();
  } catch (error) {
    log.error('Sayfa başlatılamadı', error);
    const main = document.getElementById('main');
    const notice = document.createElement('p');
    notice.className = 'alert alert--error';
    notice.setAttribute('role', 'alert');
    notice.textContent = 'Sayfa yüklenirken bir sorun oluştu. Lütfen sayfayı yenileyin.';
    main?.prepend(notice);
  }
}
