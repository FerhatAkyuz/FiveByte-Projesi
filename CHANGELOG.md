# Değişiklik Günlüğü

Sürümleme [SemVer](https://semver.org/lang/tr/) kurallarına uyar.

## Yayınlanmamış

### Testler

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
