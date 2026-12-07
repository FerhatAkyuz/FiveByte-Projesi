import { config } from './config.js';

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, silent: 100 };

/**
 * Seviye filtreli, kapsamlı (scope) logger. Üretimde varsayılan seviye `warn`
 * olduğundan debug gürültüsü tarayıcı konsoluna sızmaz.
 *
 * @param {string} scope Log satırlarının önüne eklenen modül adı.
 * @param {{ level?: keyof LEVELS, sink?: Pick<Console, 'debug'|'info'|'warn'|'error'> }} [options]
 */
export function createLogger(scope, options = {}) {
  const threshold = LEVELS[options.level ?? config.logLevel] ?? LEVELS.warn;
  const sink = options.sink ?? console;

  /** @param {'debug'|'info'|'warn'|'error'} level */
  const emit =
    (level) =>
    (message, ...details) => {
      if (LEVELS[level] < threshold) return;
      sink[level](`[${config.appName}:${scope}] ${message}`, ...details);
    };

  return {
    debug: emit('debug'),
    info: emit('info'),
    warn: emit('warn'),
    error: emit('error'),
  };
}
