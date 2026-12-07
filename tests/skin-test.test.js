import { describe, it, expect } from 'vitest';
import { QUESTIONS, evaluate, buildRoutine, TYPE_DESCRIPTIONS } from '../src/domain/skin-test.js';
import { CONCERN_LABELS } from '../src/data/products.js';

/** Her soru için aynı indeksi seçen yardımcı (çoklu sorularda dizi). */
const answerAll = (index, overrides = {}) => ({
  ...Object.fromEntries(
    QUESTIONS.map((q) => [q.id, q.multiple ? [] : Math.min(index, q.options.length - 1)]),
  ),
  ...overrides,
});

describe('soru verisi', () => {
  it('soru kimlikleri benzersiz ve sorunlar tanımlı', () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    QUESTIONS.flatMap((q) => q.options)
      .filter((o) => o.concern)
      .forEach((o) => expect(CONCERN_LABELS).toHaveProperty(o.concern));
  });
});

describe('evaluate', () => {
  it('kuru cildi tanır', () => {
    expect(evaluate(answerAll(0)).skinType).toBe('kuru');
  });

  it('yağlı cildi ve gözenek sorununu tanır', () => {
    const r = evaluate(answerAll(3, { pores: 2 }));
    expect(r.skinType).toBe('yagli');
    expect(r.concerns).toContain('gozenek');
  });

  it('karma cildi tanır', () => {
    expect(evaluate(answerAll(2, { pores: 1 })).skinType).toBe('karma');
  });

  it('eşitlikte normal tipi seçer', () => {
    const r = evaluate(answerAll(1, { pores: 0 }));
    expect(r.skinType).toBe('normal');
  });

  it('hassasiyet eşiğini uygular', () => {
    expect(evaluate(answerAll(1, { reaction: 2 })).sensitive).toBe(true);
    expect(evaluate(answerAll(1, { reaction: 1 })).sensitive).toBe(false);
  });

  it('çoklu seçimli sorunları toplar ve tekrarları birleştirir', () => {
    const r = evaluate(answerAll(1, { reaction: 2, concerns: [0, 1, 4] }));
    expect(r.concerns.sort()).toEqual(['akne', 'kizariklik', 'leke']);
  });

  it('yanıtsız zorunlu soruda hata fırlatır', () => {
    const answers = answerAll(0);
    delete answers['after-wash'];
    expect(() => evaluate(answers)).toThrow(/Yanıtsız/);
  });

  it('geçersiz indekste hata fırlatır', () => {
    expect(() => evaluate(answerAll(0, { midday: 9 }))).toThrow(/Geçersiz/);
  });

  it('tek seçimli soruya çoklu yanıtı reddeder', () => {
    expect(() => evaluate(answerAll(0, { midday: [0, 1] }))).toThrow(/çoklu/);
  });

  it('çoklu soru hiç yanıtlanmasa da çalışır', () => {
    const answers = answerAll(0);
    delete answers.concerns;
    expect(() => evaluate(answers)).not.toThrow();
  });
});

describe('buildRoutine', () => {
  it('her zaman güneş koruyucu içerir', () => {
    for (const skinType of ['kuru', 'yagli', 'karma', 'normal']) {
      const { morning } = buildRoutine({ skinType, sensitive: false, concerns: [] });
      expect(morning.join(' ')).toMatch(/SPF/);
    }
  });

  it('yağlı ciltte jel ürünler, kuru ciltte bariyer ürünleri önerir', () => {
    expect(buildRoutine({ skinType: 'yagli', sensitive: false, concerns: [] }).morning[0]).toMatch(
      /Jel/,
    );
    expect(buildRoutine({ skinType: 'kuru', sensitive: false, concerns: [] }).morning[2]).toMatch(
      /Bariyer/,
    );
  });

  it('akne odağında retinal önerir, hassas ciltte önermez', () => {
    expect(
      buildRoutine({ skinType: 'normal', sensitive: false, concerns: ['akne'] }).evening[1],
    ).toMatch(/retinal/);
    expect(
      buildRoutine({ skinType: 'normal', sensitive: true, concerns: ['akne'] }).evening[1],
    ).toMatch(/Yatıştırıcı/);
  });

  it('leke odağında C vitamini önerir', () => {
    expect(
      buildRoutine({ skinType: 'normal', sensitive: false, concerns: ['leke'] }).morning[1],
    ).toMatch(/C vitamini/);
  });

  it('her cilt tipi için açıklama vardır', () => {
    ['kuru', 'yagli', 'karma', 'normal', 'hassas'].forEach((t) =>
      expect(TYPE_DESCRIPTIONS[t]).toBeTruthy(),
    );
  });
});
