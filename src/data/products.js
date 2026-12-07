/**
 * Örnek ürün kataloğu. Markalar ve ürünler kurgusaldır.
 *
 * @typedef {'kuru'|'yagli'|'karma'|'normal'|'hassas'} SkinType
 * @typedef {'akne'|'leke'|'yaslanma'|'kizariklik'|'nemsizlik'|'gozenek'} Concern
 * @typedef {'temizleyici'|'tonik'|'serum'|'nemlendirici'|'gunes'|'maske'} Category
 * @typedef {{
 *   id: string, name: string, category: Category, price: number, rating: number,
 *   skinTypes: SkinType[], concerns: Concern[], keyIngredients: string[], summary: string,
 *   potent?: boolean
 * }} Product
 *
 * `potent`: hassas ciltte ilk aşamada önerilmeyen güçlü aktif içerir.
 */

/** @type {Record<Category, string>} */
export const CATEGORY_LABELS = {
  temizleyici: 'Temizleyici',
  tonik: 'Tonik',
  serum: 'Serum',
  nemlendirici: 'Nemlendirici',
  gunes: 'Güneş Koruyucu',
  maske: 'Maske',
};

/** @type {Record<SkinType, string>} */
export const SKIN_TYPE_LABELS = {
  kuru: 'Kuru',
  yagli: 'Yağlı',
  karma: 'Karma',
  normal: 'Normal',
  hassas: 'Hassas',
};

/** @type {Record<Concern, string>} */
export const CONCERN_LABELS = {
  akne: 'Akne ve sivilce',
  leke: 'Leke ve ton eşitsizliği',
  yaslanma: 'İnce çizgi ve sıkılık kaybı',
  kizariklik: 'Kızarıklık ve hassasiyet',
  nemsizlik: 'Nemsizlik ve gerginlik',
  gozenek: 'Belirgin gözenek',
};

/** @type {readonly Product[]} */
export const PRODUCTS = Object.freeze([
  {
    id: 'p-01',
    name: 'Arındırıcı Jel Temizleyici',
    category: 'temizleyici',
    price: 289,
    rating: 4.6,
    skinTypes: ['yagli', 'karma'],
    concerns: ['akne', 'gozenek'],
    keyIngredients: ['%2 salisilik asit', 'çinko PCA'],
    summary: 'Gözenekleri tıkayan fazla sebumu kurutmadan alan, köpüren jel.',
  },
  {
    id: 'p-02',
    name: 'Seramidli Krem Temizleyici',
    category: 'temizleyici',
    price: 265,
    rating: 4.8,
    skinTypes: ['kuru', 'normal', 'hassas'],
    concerns: ['nemsizlik', 'kizariklik'],
    keyIngredients: ['seramid kompleksi', 'gliserin'],
    summary: 'Cilt bariyerini koruyan, köpürmeyen yumuşak temizleme kremi.',
  },
  {
    id: 'p-03',
    name: 'Dengeleyici Niasinamid Tonik',
    category: 'tonik',
    price: 239,
    rating: 4.4,
    skinTypes: ['yagli', 'karma', 'normal'],
    concerns: ['gozenek', 'leke'],
    keyIngredients: ['%4 niasinamid', 'panthenol'],
    summary: 'Alkolsüz formülüyle yağ dengesini ve ton eşitliğini destekler.',
  },
  {
    id: 'p-04',
    name: 'Yatıştırıcı Centella Tonik',
    category: 'tonik',
    price: 255,
    rating: 4.7,
    skinTypes: ['hassas', 'kuru', 'normal'],
    concerns: ['kizariklik'],
    keyIngredients: ['centella asiatica', 'allantoin'],
    summary: 'Parfümsüz, kızarıklığa eğilimli ciltleri sakinleştiren tonik.',
  },
  {
    id: 'p-05',
    name: 'C Vitamini Aydınlatıcı Serum',
    category: 'serum',
    price: 449,
    rating: 4.5,
    skinTypes: ['normal', 'karma', 'yagli', 'kuru'],
    concerns: ['leke', 'yaslanma'],
    keyIngredients: ['%10 askorbil glukozit', 'ferulik asit'],
    summary: 'Sabah rutini için antioksidan, ton eşitleyici serum.',
  },
  {
    id: 'p-06',
    name: 'Hyalüronik Nem Serumu',
    category: 'serum',
    price: 359,
    rating: 4.9,
    skinTypes: ['kuru', 'normal', 'karma', 'hassas', 'yagli'],
    concerns: ['nemsizlik'],
    keyIngredients: ['çoklu molekül hyalüronik asit', 'B5'],
    summary: 'Her cilt tipine uygun, yağsız nem takviyesi.',
  },
  {
    id: 'p-07',
    name: 'Retinal Gece Serumu',
    category: 'serum',
    price: 529,
    rating: 4.3,
    skinTypes: ['normal', 'karma', 'yagli'],
    concerns: ['yaslanma', 'akne'],
    keyIngredients: ['%0,05 retinal', 'skualan'],
    summary: 'Hücre yenilenmesini destekleyen, yalnızca akşam kullanılan serum.',
    potent: true,
  },
  {
    id: 'p-08',
    name: 'Hafif Jel Nemlendirici',
    category: 'nemlendirici',
    price: 299,
    rating: 4.5,
    skinTypes: ['yagli', 'karma'],
    concerns: ['nemsizlik', 'gozenek'],
    keyIngredients: ['skualan', 'yeşil çay özü'],
    summary: 'Parlama yapmadan hızla emilen, komedojenik olmayan jel krem.',
  },
  {
    id: 'p-09',
    name: 'Bariyer Onarıcı Yoğun Krem',
    category: 'nemlendirici',
    price: 389,
    rating: 4.8,
    skinTypes: ['kuru', 'hassas', 'normal'],
    concerns: ['nemsizlik', 'kizariklik'],
    keyIngredients: ['seramid', 'kolesterol', 'yağ asitleri'],
    summary: 'Gerginlik hissini gideren, bariyer destekli zengin krem.',
  },
  {
    id: 'p-10',
    name: 'Mat Bitişli Güneş Kremi SPF 50+',
    category: 'gunes',
    price: 349,
    rating: 4.6,
    skinTypes: ['yagli', 'karma', 'normal'],
    concerns: ['leke', 'akne'],
    keyIngredients: ['geniş spektrum UVA/UVB filtre', 'silika'],
    summary: 'Beyaz iz bırakmayan, gün boyu mat görünüm sağlayan koruma.',
  },
  {
    id: 'p-11',
    name: 'Mineral Güneş Kremi SPF 50',
    category: 'gunes',
    price: 369,
    rating: 4.4,
    skinTypes: ['hassas', 'kuru', 'normal'],
    concerns: ['kizariklik', 'leke'],
    keyIngredients: ['çinko oksit', 'titanyum dioksit'],
    summary: 'Hassas ciltler için parfümsüz, mineral filtreli koruma.',
  },
  {
    id: 'p-12',
    name: 'Kil ve Niasinamid Maskesi',
    category: 'maske',
    price: 219,
    rating: 4.2,
    skinTypes: ['yagli', 'karma'],
    concerns: ['gozenek', 'akne'],
    keyIngredients: ['kaolin', 'niasinamid'],
    summary: 'Haftada 1-2 kez kullanılan, gözenek görünümünü azaltan maske.',
  },
]);
