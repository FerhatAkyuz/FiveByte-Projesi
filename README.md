# DermaSkin · FiveByte

[![CI](https://github.com/FerhatAkyuz/FiveByte-Projesi/actions/workflows/ci.yml/badge.svg)](https://github.com/FerhatAkyuz/FiveByte-Projesi/actions/workflows/ci.yml)
[![Deploy](https://github.com/FerhatAkyuz/FiveByte-Projesi/actions/workflows/deploy.yml/badge.svg)](https://github.com/FerhatAkyuz/FiveByte-Projesi/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Cilt tipinizi 1 dakikada öğrenmenizi, size özel sabah–akşam rutini almanızı ve uygun ürünleri
keşfetmenizi sağlayan hızlı, erişilebilir ve gizlilik öncelikli bir web uygulaması.

**Canlı demo:** https://ferhatakyuz.github.io/FiveByte-Projesi/

## Ekran görüntüleri

| Ana sayfa                                                            | Cilt testi sonucu                                                            |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| ![Ana sayfa](docs/screenshots/ana-sayfa.png)                         | ![Cilt testi sonucu ve kişisel rutin](docs/screenshots/cilt-testi-sonuc.png) |
| **Ürün kataloğu**                                                    | **Asistan (koyu tema)**                                                      |
| ![Filtreli ürün kataloğu ve favoriler](docs/screenshots/urunler.png) | ![Koyu temada bakım asistanı](docs/screenshots/asistan-koyu-tema.png)        |

<p align="center"><img src="docs/screenshots/mobil.png" alt="Mobil görünüm" width="280" /></p>

## Özellikler

| Özellik              | Açıklama                                                                                                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Cilt testi**       | 5 soruda cilt tipi (kuru, yağlı, karma, normal) ve hassasiyet tespiti, kişisel rutin ve rutine uygun ürün önerisi.                                                         |
| **Ürün kataloğu**    | Aksan duyarsız arama; kategori, cilt tipi, sorun ve fiyat filtresi; 5 sıralama. Filtreler URL'de saklanır, paylaşılabilir.                                                 |
| **Bakım asistanı**   | Kural tabanlı soru–cevap, öneri çipleri, acil belirtilerde hekime yönlendirme, kalıcı sohbet geçmişi.                                                                      |
| **Koyu tema**        | Sistem tercihine uyar, elle değiştirilebilir ve hatırlanır.                                                                                                                |
| **Erişilebilirlik**  | WCAG 2.2 AA (her CI çalışmasında axe ile taranır), semantik HTML, klavye ile tam kullanım, "içeriğe geç" bağlantısı, ekran okuyucu duyuruları, azaltılmış hareket desteği. |
| **Gizlilik**         | Hesap, çerez, takip yok. Tüm veriler yalnızca kullanıcının tarayıcısında (`localStorage`) tutulur.                                                                         |
| **Favoriler**        | Ürünleri favorilere ekleme, kalıcı favori listesi ve "Sadece favoriler" filtresi.                                                                                          |
| **Yazdırma**         | Kişisel rutini tek tıkla yazdırma ya da PDF olarak kaydetme; baskıya özel sade görünüm.                                                                                    |
| **Çevrimdışı (PWA)** | Telefona uygulama olarak eklenebilir; bir kez açıldıktan sonra internet olmadan da çalışır.                                                                                |
| **Paylaşım ve SEO**  | Open Graph/Twitter paylaşım kartları, canonical bağlantılar ve otomatik `sitemap.xml`.                                                                                     |

> ⚠️ Bu uygulama genel bilgi verir; tıbbi teşhis veya tedavinin yerine geçmez. Ürünler kurgusaldır.

## Hızlı başlangıç

Gereksinim: **Node.js 22.12+**

```bash
git clone https://github.com/FerhatAkyuz/FiveByte-Projesi.git
cd FiveByte-Projesi
npm ci
npm run dev        # http://localhost:5173
```

## Komutlar

| Komut                   | Ne yapar                                              |
| ----------------------- | ----------------------------------------------------- |
| `npm run dev`           | Anlık yenilemeli geliştirme sunucusu                  |
| `npm run build`         | Üretim derlemesi (`dist/`)                            |
| `npm run preview`       | Derlenmiş siteyi yerelde sunar                        |
| `npm test`              | Birim testleri                                        |
| `npm run test:coverage` | Testler + kapsam raporu (eşik: satır/fonksiyon %90)   |
| `npm run lint`          | ESLint (XSS'e yol açan `innerHTML` kullanımı yasaklı) |
| `npm run format`        | Prettier ile biçimlendirme                            |
| `npm run check`         | CI'daki tüm kontrollerin yerel karşılığı              |

## Mimari

```
├── index.html, cilt-testi.html, urunler.html, asistan.html, hakkinda.html, 404.html
├── partials/            # Derleme anında sayfalara gömülen ortak head/header/footer
├── public/              # Olduğu gibi kopyalanan dosyalar (favicon, robots.txt)
├── src/
│   ├── data/            # Ürün kataloğu ve etiketler (tek veri kaynağı)
│   ├── domain/          # Saf iş mantığı: catalog, skin-test, assistant (DOM'suz, %100 test edilebilir)
│   ├── lib/             # Altyapı: config, logger, storage, güvenli DOM yardımcıları
│   ├── app/             # Ortak arayüz: shell (tema, menü, hata sınırı), ürün kartı
│   ├── pages/           # Her sayfanın giriş noktası; domain + app'i birbirine bağlar
│   └── styles/          # Token tabanlı tasarım sistemi (açık/koyu tema)
├── tests/               # Birim testleri (Vitest + jsdom)
└── e2e/                 # Uçtan uca testler (Playwright, masaüstü + mobil)
```

Katmanlar tek yönlü bağımlıdır: `pages → app → domain → data`, hepsi `lib`'i kullanabilir.
İş mantığı DOM'a dokunmadığı için hızlı ve güvenilir şekilde test edilir.

### Güvenlik

- Tüm dinamik içerik `textContent` ile yazılır; ESLint kuralı `innerHTML`/`insertAdjacentHTML` kullanımını engeller.
- Üretim derlemesinde sıkı **Content-Security-Policy** (`script-src 'self'`, satır içi betik yok).
- `localStorage` erişimi hata toleranslıdır: gizli sekme veya kota dolması uygulamayı çökertmez, bozuk kayıtlar temizlenir.
- CodeQL ve `npm audit` ile sürekli tarama. Açık bildirimi için bkz. [SECURITY.md](SECURITY.md).

### Yapılandırma

Derleme anında ortam değişkenleriyle değiştirilebilir:

| Değişken           | Varsayılan                    | Açıklama                                       |
| ------------------ | ----------------------------- | ---------------------------------------------- |
| `BASE_PATH`        | `/FiveByte-Projesi/` (üretim) | Sitenin yayınlandığı alt dizin                 |
| `VITE_LOG_LEVEL`   | `debug` (geliştirme), `warn`  | `debug` · `info` · `warn` · `error` · `silent` |
| `VITE_APP_VERSION` | `1.0.0`                       | Sürüm etiketi (release iş akışı doldurur)      |

## Sürümleme ve yayın

Proje [Semantic Versioning](https://semver.org/lang/tr/) kullanır: geriye uyumsuz değişiklik →
**major**, yeni özellik → **minor**, hata düzeltmesi → **patch**. Commit mesajları
[Conventional Commits](https://www.conventionalcommits.org/tr/) biçimindedir.

Yeni sürüm tek komutla çıkar:

```bash
npm version minor   # veya patch / major
```

Bu komut sırasıyla tüm kontrolleri çalıştırır, `package.json` sürümünü artırıp commit'ler,
`vX.Y.Z` etiketini oluşturur ve push eder. Etiket gelince **Release** iş akışı siteyi derler ve
arşivi (SHA-256 özetiyle) GitHub Release olarak yayınlar. `main`'deki her değişiklik ayrıca
otomatik olarak GitHub Pages'e yayınlanır. Değişiklikler `CHANGELOG.md` dosyasına işlenir.

## Katkıda bulunma

Bkz. [CONTRIBUTING.md](CONTRIBUTING.md).

## Geliştirici

**Ferhat Akyüz** — [@FerhatAkyuz](https://github.com/FerhatAkyuz)

## Lisans

[MIT](LICENSE) © Ferhat Akyüz
