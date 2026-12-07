import { describe, it, expect, vi, afterEach } from 'vitest';
import { el, $, debounce, formatPrice, replaceChildren } from '../src/lib/dom.js';
import { createLogger } from '../src/lib/logger.js';
import { createStorage, storage } from '../src/lib/storage.js';
import { config } from '../src/lib/config.js';

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('dom.el', () => {
  it('metni HTML olarak yorumlamaz (XSS koruması)', () => {
    const node = el('p', { text: '<img src=x onerror=alert(1)>' });
    expect(node.querySelector('img')).toBeNull();
    expect(node.textContent).toBe('<img src=x onerror=alert(1)>');
  });

  it('sınıf, dataset, olay, boolean ve çocukları işler', () => {
    const onClick = vi.fn();
    const node = el(
      'button',
      { class: 'a b', dataset: { id: '7' }, onClick, disabled: true, hidden: false, title: null },
      ['metin', el('span'), null, false],
    );
    node.dispatchEvent(new Event('click'));
    expect(node.className).toBe('a b');
    expect(node.dataset.id).toBe('7');
    expect(node.hasAttribute('disabled')).toBe(true);
    expect(node.hasAttribute('hidden')).toBe(false);
    expect(node.hasAttribute('title')).toBe(false);
    expect(node.childNodes).toHaveLength(2);
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('dom yardımcıları', () => {
  it('$ bulamazsa açıklayıcı hata verir', () => {
    expect(() => $('#yok')).toThrow('Eleman bulunamadı: #yok');
    document.body.append(el('div', { id: 'var' }));
    expect($('#var').id).toBe('var');
  });

  it('replaceChildren içeriği değiştirir', () => {
    const parent = el('div', {}, ['eski']);
    replaceChildren(parent, el('b', { text: 'yeni' }));
    expect(parent.textContent).toBe('yeni');
  });

  it('debounce yalnızca son çağrıyı çalıştırır', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const d = debounce(fn, 100);
    d(1);
    d(2);
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledExactlyOnceWith(2);
  });

  it('fiyatı TL olarak biçimlendirir', () => {
    expect(formatPrice(1234.5)).toMatch(/1\.234,50/);
  });
});

describe('logger', () => {
  const sink = () => ({ debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() });

  it('eşik altındaki seviyeleri yazmaz', () => {
    const s = sink();
    const log = createLogger('test', { level: 'warn', sink: s });
    log.debug('a');
    log.info('b');
    log.warn('c', { x: 1 });
    log.error('d');
    expect(s.debug).not.toHaveBeenCalled();
    expect(s.info).not.toHaveBeenCalled();
    expect(s.warn).toHaveBeenCalledWith(`[${config.appName}:test] c`, { x: 1 });
    expect(s.error).toHaveBeenCalledOnce();
  });

  it('silent seviyesinde hiçbir şey yazmaz', () => {
    const s = sink();
    createLogger('t', { level: 'silent', sink: s }).error('x');
    expect(s.error).not.toHaveBeenCalled();
  });

  it('varsayılan seviye ve konsolu kullanır', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    createLogger('t').error('x');
    expect(spy).toHaveBeenCalled();
  });
});

describe('storage', () => {
  const memory = () => {
    const map = new Map();
    return {
      map,
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => map.set(k, v),
      removeItem: (k) => map.delete(k),
    };
  };

  it('önekli JSON yazar ve okur', () => {
    const backend = memory();
    const s = createStorage({ backend });
    expect(s.set('a', { b: 1 })).toBe(true);
    expect(backend.map.get(`${config.storagePrefix}a`)).toBe('{"b":1}');
    expect(s.get('a', null)).toEqual({ b: 1 });
    s.remove('a');
    expect(s.get('a', 'yok')).toBe('yok');
  });

  it('bozuk kaydı temizleyip varsayılanı döner', () => {
    const backend = memory();
    backend.setItem(`${config.storagePrefix}x`, '{bozuk');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(createStorage({ backend }).get('x', 42)).toBe(42);
    expect(backend.map.size).toBe(0);
  });

  it('yazma hatasında false döner, uygulamayı çökertmez', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const s = createStorage({
      backend: {
        getItem: () => null,
        removeItem() {},
        setItem: () => {
          throw new Error('kota');
        },
      },
    });
    expect(s.set('a', 1)).toBe(false);
  });

  it('localStorage yoksa bellek içi depoya geçer', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('erişim engellendi');
    });
    const s = createStorage();
    s.set('k', [1, 2]);
    expect(s.get('k', null)).toEqual([1, 2]);
    s.remove('k');
    expect(s.get('k', 0)).toBe(0);
  });

  it('paylaşılan örnek tekildir', () => {
    expect(storage()).toBe(storage());
  });
});
