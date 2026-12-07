/**
 * Cilt tipi testi: sorular, puanlama ve rutin üretimi. DOM'dan bağımsızdır;
 * bu sayede tamamen birim test edilebilir.
 *
 * @typedef {import('../data/products.js').SkinType} SkinType
 * @typedef {import('../data/products.js').Concern} Concern
 * @typedef {{ label: string, weights?: Partial<Record<SkinType, number>>, concern?: Concern, sensitivity?: number }} Option
 * @typedef {{ id: string, text: string, hint?: string, multiple?: boolean, options: Option[] }} Question
 */

/** @type {readonly Question[]} */
export const QUESTIONS = Object.freeze([
  {
    id: 'after-wash',
    text: 'Yüzünüzü yıkadıktan yaklaşık bir saat sonra cildiniz nasıl hissediyor?',
    options: [
      { label: 'Gergin, bazen pul pul', weights: { kuru: 3 } },
      { label: 'Rahat, ne yağlı ne kuru', weights: { normal: 3 } },
      { label: 'Alın ve burun parlıyor, yanaklar normal', weights: { karma: 3 } },
      { label: 'Tüm yüz parlamaya başlıyor', weights: { yagli: 3 } },
    ],
  },
  {
    id: 'midday',
    text: 'Öğle saatlerinde aynaya baktığınızda ne görüyorsunuz?',
    options: [
      { label: 'Mat, hatta yer yer kuru görünüm', weights: { kuru: 2 } },
      { label: 'Sabahki gibi dengeli', weights: { normal: 2 } },
      { label: 'Sadece T bölgesinde parlama', weights: { karma: 2 } },
      { label: 'Belirgin parlama, mendil ihtiyacı', weights: { yagli: 2 } },
    ],
  },
  {
    id: 'pores',
    text: 'Gözenekleriniz ne kadar belirgin?',
    options: [
      { label: 'Neredeyse görünmüyor', weights: { kuru: 1, normal: 1 } },
      { label: 'Sadece burun çevresinde', weights: { karma: 2, normal: 1 } },
      { label: 'Yüzün genelinde belirgin', weights: { yagli: 2 }, concern: 'gozenek' },
    ],
  },
  {
    id: 'reaction',
    text: 'Yeni bir ürün denediğinizde cildiniz nasıl tepki verir?',
    options: [
      { label: 'Genellikle sorun olmaz', sensitivity: 0 },
      { label: 'Bazen hafif kızarıklık olur', sensitivity: 1 },
      {
        label: 'Sık sık yanma, kaşıntı veya kızarıklık olur',
        sensitivity: 3,
        concern: 'kizariklik',
      },
    ],
  },
  {
    id: 'concerns',
    text: 'Sizi en çok hangi konular rahatsız ediyor?',
    hint: 'Birden fazla seçebilirsiniz.',
    multiple: true,
    options: [
      { label: 'Sivilce ve siyah nokta', concern: 'akne' },
      { label: 'Leke ve ton farklılığı', concern: 'leke' },
      { label: 'İnce çizgiler', concern: 'yaslanma' },
      { label: 'Kuruluk ve gerginlik', concern: 'nemsizlik', weights: { kuru: 1 } },
      { label: 'Hiçbiri', concern: undefined },
    ],
  },
]);

const TYPES = /** @type {SkinType[]} */ (['kuru', 'yagli', 'karma', 'normal']);
export const SENSITIVITY_THRESHOLD = 3;

/**
 * Cevapları değerlendirir.
 *
 * @param {Record<string, number | number[]>} answers Soru id → seçilen seçenek indeks(ler)i.
 * @param {readonly Question[]} [questions]
 * @returns {{ skinType: SkinType, sensitive: boolean, concerns: Concern[], scores: Record<string, number> }}
 * @throws {Error} Zorunlu soru yanıtsızsa veya indeks geçersizse.
 */
export function evaluate(answers, questions = QUESTIONS) {
  /** @type {Record<string, number>} */
  const scores = Object.fromEntries(TYPES.map((t) => [t, 0]));
  let sensitivity = 0;
  /** @type {Set<Concern>} */
  const concerns = new Set();

  for (const q of questions) {
    const raw = answers[q.id];
    const picked = Array.isArray(raw) ? raw : raw === undefined ? [] : [raw];
    if (picked.length === 0 && !q.multiple) throw new Error(`Yanıtsız soru: ${q.id}`);
    if (!q.multiple && picked.length > 1)
      throw new Error(`Tek seçimli soruya çoklu yanıt: ${q.id}`);

    for (const index of picked) {
      const option = q.options[index];
      if (!option) throw new Error(`Geçersiz seçenek: ${q.id}[${index}]`);
      for (const [type, w] of Object.entries(option.weights ?? {})) scores[type] += w;
      sensitivity += option.sensitivity ?? 0;
      if (option.concern) concerns.add(option.concern);
    }
  }

  // Eşitlikte daha "ılımlı" tip kazanır: normal > karma > kuru > yağlı.
  const tieOrder = ['normal', 'karma', 'kuru', 'yagli'];
  const skinType = /** @type {SkinType} */ (
    [...tieOrder].sort(
      (a, b) => scores[b] - scores[a] || tieOrder.indexOf(a) - tieOrder.indexOf(b),
    )[0]
  );

  return {
    skinType,
    sensitive: sensitivity >= SENSITIVITY_THRESHOLD,
    concerns: [...concerns],
    scores,
  };
}

/** @type {Record<SkinType, string>} */
export const TYPE_DESCRIPTIONS = {
  kuru: 'Cildiniz az sebum üretiyor ve nemi tutmakta zorlanıyor. Bariyeri destekleyen, yumuşak ürünler önceliğiniz olmalı.',
  yagli:
    'Cildiniz fazla sebum üretiyor. Hafif dokular, gözenek dostu içerikler ve düzenli temizlik işinize yarar.',
  karma:
    'T bölgeniz yağlı, yanaklarınız normal ya da kuru. Bölgeye göre denge kuran, hafif ürünler ideal.',
  normal: 'Cildiniz dengeli. Amacınız bu dengeyi korumak ve cildi güneşten korumak.',
  hassas:
    'Cildiniz kolay tepki veriyor. Parfümsüz, kısa içerikli ürünler seçin ve yeni ürünleri tek tek deneyin.',
};

/**
 * Sabah ve akşam rutini adımlarını üretir.
 * @param {{ skinType: SkinType, sensitive: boolean, concerns: Concern[] }} result
 */
export function buildRoutine(result) {
  const { skinType, sensitive, concerns } = result;
  const oily = skinType === 'yagli' || skinType === 'karma';

  const morning = [
    oily ? 'Jel temizleyiciyle yüzünüzü yıkayın.' : 'Ilık suyla ya da krem temizleyiciyle yıkayın.',
    concerns.includes('leke') && !sensitive
      ? 'C vitamini serumu uygulayın.'
      : 'Nem serumu uygulayın.',
    oily ? 'Hafif, jel kıvamlı nemlendirici kullanın.' : 'Bariyer destekli nemlendirici kullanın.',
    'Geniş spektrumlu SPF 50 güneş koruyucu sürün; dışarıdaysanız 2 saatte bir yenileyin.',
  ];

  const evening = [
    'Gün sonunda makyaj ve güneş kremini nazikçe temizleyin.',
    sensitive
      ? 'Yatıştırıcı tonik uygulayın; aktif içerikleri haftada en fazla 2 geceyle sınırlayın.'
      : concerns.includes('akne') || concerns.includes('yaslanma')
        ? 'Haftada 2-3 gece retinal serumuyla başlayın, cildiniz alıştıkça artırın.'
        : 'Nem serumu uygulayın.',
    oily ? 'Hafif nemlendiriciyle kapatın.' : 'Zengin bir gece kremiyle kapatın.',
  ];

  return { morning, evening };
}
