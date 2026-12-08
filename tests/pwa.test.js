import { describe, it, expect, vi } from 'vitest';
import { registerServiceWorker } from '../src/app/pwa.js';

const nav = (register) => ({ serviceWorker: { register } });

describe('registerServiceWorker', () => {
  it('geliştirme ortamında kaydetmez', async () => {
    const register = vi.fn();
    expect(await registerServiceWorker({ production: false, navigator: nav(register) })).toBeNull();
    expect(register).not.toHaveBeenCalled();
  });

  it('desteklenmeyen tarayıcıda sessizce atlar', async () => {
    expect(await registerServiceWorker({ production: true, navigator: {} })).toBeNull();
  });

  it('üretimde taban yoluyla ve doğru kapsamla kaydeder', async () => {
    const registration = { scope: '/FiveByte-Projesi/' };
    const register = vi.fn().mockResolvedValue(registration);
    const result = await registerServiceWorker({
      production: true,
      base: '/FiveByte-Projesi/',
      navigator: nav(register),
    });
    expect(register).toHaveBeenCalledWith('/FiveByte-Projesi/sw.js', {
      scope: '/FiveByte-Projesi/',
    });
    expect(result).toBe(registration);
  });

  it('kayıt hatasında uygulamayı çökertmez', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const register = vi.fn().mockRejectedValue(new Error('engellendi'));
    expect(
      await registerServiceWorker({ production: true, base: '/', navigator: nav(register) }),
    ).toBeNull();
    warn.mockRestore();
  });
});
