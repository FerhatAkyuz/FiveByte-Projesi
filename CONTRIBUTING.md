# Katkı Rehberi

## Geliştirme ortamı

```bash
npm ci
npm run dev
```

Göndermeden önce tüm kontrollerin geçtiğinden emin olun:

```bash
npm run check
```

## Commit mesajları

[Conventional Commits](https://www.conventionalcommits.org/tr/) kullanılır; sürüm numarası ve
CHANGELOG bu mesajlardan otomatik üretilir.

| Önek        | Ne zaman                          | Sürüm etkisi |
| ----------- | --------------------------------- | ------------ |
| `feat:`     | Yeni özellik                      | minor        |
| `fix:`      | Hata düzeltmesi                   | patch        |
| `perf:`     | Performans iyileştirmesi          | patch        |
| `docs:`     | Yalnızca dokümantasyon            | —            |
| `refactor:` | Davranışı değiştirmeyen düzenleme | —            |
| `test:`     | Test ekleme/düzeltme              | —            |
| `chore:`    | Bakım, bağımlılık                 | —            |

Geriye dönük uyumsuz değişikliklerde `feat!:` kullanın ya da gövdeye `BREAKING CHANGE:` ekleyin.

## Kod kuralları

- İş mantığı `src/domain/` altında, DOM'dan bağımsız ve saf fonksiyonlar olarak yazılır.
- DOM'a içerik yalnızca `src/lib/dom.js` içindeki `el()` ile eklenir; `innerHTML` yasaktır.
- Her yeni davranış için `tests/` altına test eklenir; kapsam eşiklerinin altına düşülmez.
- Arayüz değişiklikleri klavye ve ekran okuyucuyla denenir.

## Yeni sayfa eklemek

1. Kök dizine `sayfa.html` ekleyin (mevcut bir sayfayı şablon alın).
2. `src/pages/sayfa.js` giriş dosyasını oluşturun ve `bootstrap()` çağırın.
3. `vite.config.js` içindeki `pages` nesnesine bir satır ekleyin.
4. Menü bağlantısını `partials/header.html` dosyasına ekleyin.
