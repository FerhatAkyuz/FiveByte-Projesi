/**
 * Uygulama genel ayarları. Değerler derleme anında Vite ortam değişkenleriyle
 * (VITE_*) ezilebilir; tanımsızsa güvenli varsayılanlar kullanılır.
 */
const env = import.meta.env ?? {};

/** @param {unknown} value @param {string[]} allowed @param {string} fallback */
function pick(value, allowed, fallback) {
  return typeof value === 'string' && allowed.includes(value) ? value : fallback;
}

export const config = Object.freeze({
  appName: 'DermaSkin',
  version: env.VITE_APP_VERSION ?? '1.0.0',
  storagePrefix: 'fivebyte:',
  logLevel: pick(
    env.VITE_LOG_LEVEL,
    ['debug', 'info', 'warn', 'error', 'silent'],
    env.DEV ? 'debug' : 'warn',
  ),
  assistant: Object.freeze({
    /** Kullanıcıya "yazıyor..." hissi vermek için yanıt gecikmesi (ms). */
    replyDelayMs: 450,
    maxInputLength: 500,
    historyLimit: 50,
  }),
});
