# Değişiklik Günlüğü

Sürümleme [SemVer](https://semver.org/lang/tr/) kurallarına uyar.

## Yayınlanmamış

### Yeni özellikler

- Ürün favorileri: kalıcı favori listesi ve "Sadece favoriler" filtresi (URL ile paylaşılabilir)
- Cilt testi sonucunda rutini yazdırma / PDF olarak kaydetme
- PWA: web uygulaması manifesti, uygulama ikonları ve service worker ile çevrimdışı çalışma
- SEO: Open Graph/Twitter paylaşım kartları, canonical bağlantı, otomatik `sitemap.xml`

### Hata düzeltmeleri

- Cilt testi sonuç ekranında beliren "null" metni kaldırıldı
- Ürün puanı rengi WCAG AA kontrast oranını sağlayacak şekilde koyulaştırıldı

### Testler

- axe ile tüm sayfalarda açık ve koyu temada WCAG 2.2 AA taraması

- Playwright ile gerçek tarayıcıda (masaüstü ve mobil) uçtan uca testler; CI'da her push'ta çalışır

## 1.0.0 (2026-12-08)

### Yeni özellikler

- Cilt tipi testi, kişisel sabah–akşam rutini ve rutine uygun ürün önerisi
- Aranabilir, filtrelenebilir, URL ile paylaşılabilir ürün kataloğu
- Acil belirtileri tanıyan kural tabanlı cilt bakım asistanı
- Açık/koyu tema, tam klavye ve ekran okuyucu desteği
- Vite tabanlı derleme, Vitest testleri, ESLint/Prettier, GitHub Actions ile CI, Pages yayını ve etiket tabanlı sürüm yayını

### Hata düzeltmeleri

- CI: Vitest 5 ve jsdom 31 Node 22.12+ gerektirdiği için desteklenen Node sürümü 22.12+ yapıldı
