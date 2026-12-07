import { normalize } from './catalog.js';

/**
 * Kural tabanlı cilt bakım asistanı. Gerçek bir yapay zeka değildir ve teşhis
 * koymaz; her zaman genel bilgi verir ve gerektiğinde dermatoloğa yönlendirir.
 *
 * @typedef {{ id: string, keywords: string[], reply: string, suggestions?: string[] }} Intent
 * @typedef {{ intent: string, text: string, suggestions: string[], urgent: boolean }} Reply
 */

export const DISCLAIMER =
  'Bu asistan genel bilgi verir, tıbbi teşhis veya tedavi yerine geçmez. Şikâyetiniz sürüyorsa bir dermatoloğa başvurun.';

/** Acil değerlendirme gerektirebilecek bulgular: her zaman ilk sırada kontrol edilir. */
const URGENT_KEYWORDS = [
  'kanayan ben',
  'ben kaniyor',
  'ben buyuyor',
  'ben sekil degistir',
  'renk degistiren ben',
  'yara iyilesmiyor',
  'iyilesmeyen yara',
  'nefes darligi',
  'yuzum sisti',
  'dudagim sisti',
  'ates',
  'iltihap yayiliyor',
];

const URGENT_REPLY =
  'Anlattığınız durum bir hekim tarafından en kısa sürede değerlendirilmeli. Nefes darlığı veya yüzde hızlı şişlik varsa 112 Acil Çağrı Merkezi’ni arayın; diğer durumlarda bir dermatologdan randevu alın.';

/** @type {readonly Intent[]} */
export const INTENTS = Object.freeze([
  {
    id: 'selam',
    keywords: ['merhaba', 'selam', 'gunaydin', 'iyi aksamlar', 'hey'],
    reply: 'Merhaba! Cilt bakımıyla ilgili sorularınızı yanıtlayabilirim. Ne öğrenmek istersiniz?',
    suggestions: [
      'Cilt tipimi nasıl anlarım?',
      'Güneş kremi ne sıklıkla?',
      'Sivilce için ne yapmalıyım?',
    ],
  },
  {
    id: 'cilt-tipi',
    keywords: ['cilt tipi', 'cilt tipim', 'hangi cilt', 'tipimi', 'cildim ne'],
    reply:
      'Cilt tipinizi öğrenmenin en kolay yolu 5 soruluk cilt testimiz. Size özel bir sabah-akşam rutini ve ürün önerisi de çıkarır.',
    suggestions: ['Yağlı cilt bakımı', 'Kuru cilt bakımı'],
  },
  {
    id: 'akne',
    keywords: ['sivilce', 'akne', 'siyah nokta', 'komedon', 'beyaz nokta'],
    reply:
      'Sivilceye eğilimli ciltte salisilik asitli bir temizleyici, komedojenik olmayan hafif nemlendirici ve her sabah güneş koruyucu iyi bir başlangıçtır. Sivilceleri sıkmayın; iz bırakabilir. 8–12 haftada düzelme yoksa ya da kistik, ağrılı sivilceler varsa dermatoloğa görünün.',
    suggestions: ['Retinal nasıl kullanılır?', 'Gözenekler nasıl küçülür?'],
  },
  {
    id: 'gunes',
    keywords: ['gunes', 'spf', 'uv', 'gunes kremi', 'koruyucu'],
    reply:
      'Her gün, bulutlu havada da geniş spektrumlu SPF 30–50 kullanın. Yüz ve boyun için yaklaşık iki parmak boyu ürün yeterli. Dışarıdaysanız 2 saatte bir, terleme veya yüzmeden sonra hemen yenileyin.',
    suggestions: ['Hassas cilt için güneş kremi', 'Leke nasıl geçer?'],
  },
  {
    id: 'leke',
    keywords: ['leke', 'ton esitsiz', 'melazma', 'koyu iz', 'gunes lekesi'],
    reply:
      'Lekelerde en etkili adım düzenli güneş korumasıdır. Üzerine C vitamini, niasinamid gibi ton eşitleyiciler eklenebilir. Sonuçlar genelde 8–12 haftada görülür. Melazma şüphesinde dermatolog takibi önerilir.',
  },
  {
    id: 'kuru',
    keywords: ['kuru cilt', 'kuruluk', 'gerginlik', 'pul pul', 'kuru'],
    reply:
      'Kuru ciltte köpürmeyen krem temizleyici, hyalüronik asit gibi nem tutucular ve seramidli bir krem kullanın. Çok sıcak sudan ve uzun duştan kaçının.',
  },
  {
    id: 'yagli',
    keywords: ['yagli cilt', 'parlama', 'yaglanma', 'sebum', 'yagli'],
    reply:
      'Yağlı cilt de nemlendirilmeli; jel kıvamlı, yağsız ürünler seçin. Günde iki kez nazik temizlik yeterli. Aşırı yıkamak cildi daha fazla yağ üretmeye itebilir.',
  },
  {
    id: 'hassas',
    keywords: ['hassas', 'kizariklik', 'yanma', 'kasinti', 'rozasea'],
    reply:
      'Hassas ciltte parfümsüz, kısa içerik listeli ürünler seçin ve yeni ürünü önce kulak arkasında birkaç gün deneyin. Kalıcı kızarıklık veya yanma rozasea gibi bir durumun işareti olabilir; dermatolog değerlendirmesi önerilir.',
  },
  {
    id: 'retinal',
    keywords: ['retinol', 'retinal', 'retinoid', 'a vitamini'],
    reply:
      'Retinoidlere haftada 2–3 akşamla başlayın ve bezelye büyüklüğünde kullanın. Ertesi sabah mutlaka güneş koruyucu sürün. Hamilelik ve emzirme döneminde kullanmadan önce hekiminize danışın.',
  },
  {
    id: 'gozenek',
    keywords: ['gozenek', 'gozenekler'],
    reply:
      'Gözenekler kalıcı olarak küçülmez ama temiz tutulduğunda daha az belirgin görünür. Salisilik asit, niasinamid ve haftada bir kil maskesi yardımcı olabilir.',
  },
  {
    id: 'urun',
    keywords: ['urun', 'oneri', 'ne kullanayim', 'tavsiye', 'krem oner'],
    reply:
      'Size uygun ürünleri görmek için önce cilt testini yapabilir ya da Ürünler sayfasında cilt tipine göre filtreleyebilirsiniz.',
  },
  {
    id: 'tesekkur',
    keywords: ['tesekkur', 'sagol', 'eyvallah'],
    reply: 'Rica ederim! Başka bir sorunuz olursa buradayım.',
  },
]);

const FALLBACK =
  'Bunu tam anlayamadım. Cilt tipi, sivilce, leke, güneş koruma, kuruluk veya hassasiyet hakkında sorabilirsiniz.';

/** Anahtar kelimenin kelime sınırında geçip geçmediğine bakar ("ates" ≠ "sakatesis"). */
function containsPhrase(haystack, phrase) {
  return ` ${haystack} `.includes(` ${phrase}`);
}

/**
 * Kullanıcı mesajına yanıt üretir.
 * @param {string} message
 * @param {readonly Intent[]} [intents]
 * @returns {Reply}
 */
export function respond(message, intents = INTENTS) {
  const text = normalize(message)
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) {
    return { intent: 'bos', text: 'Lütfen bir soru yazın.', suggestions: [], urgent: false };
  }

  if (URGENT_KEYWORDS.some((k) => containsPhrase(text, k))) {
    return { intent: 'acil', text: URGENT_REPLY, suggestions: [], urgent: true };
  }

  let best = null;
  let bestScore = 0;
  for (const intent of intents) {
    // Uzun ifadeler daha ayırt edicidir, bu yüzden kelime sayısıyla ağırlıklandırılır.
    const score = intent.keywords
      .filter((k) => containsPhrase(text, k))
      .reduce((sum, k) => sum + k.split(' ').length, 0);
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }

  if (!best)
    return {
      intent: 'bilinmiyor',
      text: FALLBACK,
      suggestions: ['Cilt tipimi nasıl anlarım?'],
      urgent: false,
    };
  return { intent: best.id, text: best.reply, suggestions: best.suggestions ?? [], urgent: false };
}
