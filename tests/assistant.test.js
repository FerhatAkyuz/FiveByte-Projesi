import { describe, it, expect } from 'vitest';
import { respond, INTENTS, DISCLAIMER } from '../src/domain/assistant.js';

describe('respond', () => {
  it.each([
    ['Merhaba!', 'selam'],
    ['Cilt tipimi nasıl anlarım?', 'cilt-tipi'],
    ['Sivilcelerim geçmiyor', 'akne'],
    ['GÜNEŞ KREMİ ne sıklıkla?', 'gunes'],
    ['Yüzümde lekeler var', 'leke'],
    ['Retinol nasıl kullanılır', 'retinal'],
    ['Gözeneklerim çok belirgin', 'gozenek'],
    ['teşekkürler', 'tesekkur'],
  ])('"%s" → %s', (message, intent) => {
    expect(respond(message).intent).toBe(intent);
  });

  it('daha uzun ve ayırt edici ifadeyi tercih eder', () => {
    // "yağlı cilt" (2 kelime) tek başına "cilt tipi" ile çakışmaz
    expect(respond('yağlı cilt bakımı').intent).toBe('yagli');
  });

  it('acil belirtilerde hekime yönlendirir', () => {
    const r = respond('Koldaki ben kanıyor ve büyüyor');
    expect(r.urgent).toBe(true);
    expect(r.text).toMatch(/hekim|dermatolog/);
  });

  it('acil kontrolü kelime sınırına uyar', () => {
    expect(respond('sabun kalıbı hakkında').urgent).toBe(false);
  });

  it('boş girdiyi nazikçe karşılar', () => {
    expect(respond('   ?!  ').intent).toBe('bos');
  });

  it('bilinmeyen soruya yönlendirici yanıt verir', () => {
    const r = respond('Bugün hava nasıl?');
    expect(r.intent).toBe('bilinmiyor');
    expect(r.suggestions.length).toBeGreaterThan(0);
  });

  it('niyet kimlikleri benzersiz, öneriler tanımlı', () => {
    expect(new Set(INTENTS.map((i) => i.id)).size).toBe(INTENTS.length);
    expect(respond('hassasiyet ve kızarıklık').suggestions).toEqual([]);
  });

  it('yasal uyarı tanımlı', () => {
    expect(DISCLAIMER).toMatch(/teşhis/);
  });
});
