# melihcan.net

Melihcan'ın kişisel dijital merkezi: projeler, yazılar ve iş birlikleri. Türkçe (`/tr/`) ve İngilizce (`/en/`).

Site **statik** olarak üretilir. İçerik `content/` klasöründe Markdown/YAML dosyalarında durur. GitHub Actions her push'ta siteyi derler, kontrol eder ve FTP ile sunucuya yükler. Sunucuda veritabanı ya da PHP gerekmez.

## İçerik nasıl eklenir?

### 1. Yönetim paneli (önerilen) — Pages CMS

**İlk bağlantı (bir kez yapılır):**

1. https://app.pagescms.org adresine git ve **Sign in with GitHub** ile `melihx1` hesabınla giriş yap.
2. Pages CMS, GitHub uygulamasını kurmanı ister. **Install** de, **Only select repositories** seçeneğini işaretle ve listeden `melihx1/melih` reposunu seç.
3. Pages CMS'e geri döndüğünde `melihx1/melih` reposunu aç. Branch olarak varsayılan branch'i (`claude/focused-carson-ypi7dt`, ileride `main` oluşturulursa `main`) seç.
4. Sol menüde şu bölümler görünür: **Yazılar ve Fikirler**, **Projeler**, **Hizmetler**, **Sık Sorulan Sorular**, **Çalışma Alanları**, **Site Ayarları**.

**Günlük kullanım:** Bir içeriği düzenleyip **Save** dediğin anda değişiklik GitHub'a commit olarak gider. GitHub Actions siteyi derleyip FTP ile yükler, değişiklik 1–2 dakika içinde melihcan.net'te görünür. Derlemenin durumunu GitHub'da reponun **Actions** sekmesinden takip edebilirsin.

Her yazı ve proje için SEO başlığı, meta açıklaması, URL slug'ı, anahtar kelime odağı, görsel ALT metni ve sosyal medya paylaşım görseli ayrı ayrı girilebilir. Görsel yüklemezsen sitenin tasarımına uygun bir kapak ve paylaşım görseli otomatik olarak üretilir.

### 2. Dosya ile

- **Yeni yazı:** `content/posts/` içine `slug.md` dosyası ekle. Mevcut bir yazıyı örnek olarak kopyalayabilirsin.
- **Yeni proje:** `content/projects/` içine `slug.md` dosyası ekle. Proje içeriği `tr:` ve `en:` altında iki dilde yazılır.
- **Görseller:** `content/media/` klasörüne koy ve `/media/dosya.jpg` şeklinde kullan. WebP sürümleri otomatik olarak üretilir.
- **Çalışma alanları:** `content/areas.yml` dosyasında.
- **Hizmetler (QR menü, drone çekimi vb.):** `content/services.yml` dosyasında. Her hizmetin kendi sayfası otomatik oluşur.
- **Sık sorulan sorular:** `content/faq.yml` dosyasında. Cevaplarda `[metin](/tr/sayfa/)` şeklinde bağlantı kullanılabilir.
- **Kapak stilleri:** Görsel yüklenmeyen içeriklere otomatik kapak üretilir. Yazılarda stil kategoriye göre seçilir, istersen `coverStyle` alanından değiştirebilirsin (`circuit`, `network`, `growth`, `blueprint`, `waves`, `bokeh`, `orbits`, `sun`, `layers`, `qr`, `film`, `topo`, `aperture`, `browser`, `hex`).
- **Site ayarları:** `content/site.yml` dosyasında (e-posta, sosyal bağlantılar, Google Analytics, Search Console).
- **Sabit sayfa metinleri:** Hakkımda, iletişim gibi sayfaların metinleri `src/i18n.mjs` dosyasında.

## Proje durumları

`active` (Aktif), `development` (Geliştirme aşamasında), `completed` (Tamamlandı), `archived` (Arşiv)

## Yazı çevirileri

Bir yazının İngilizce sürümünü eklemek için `lang: en` olan yeni bir dosya oluştur ve iki dosyaya da aynı `translationKey` değerini yaz. Siteler arasındaki `hreflang` bağlantıları otomatik olarak kurulur. Çevirisi olmayan Türkçe yazılar, İngilizce yazılar sayfasında “TR” etiketiyle listelenir.

## Google

- **Search Console:** `content/site.yml` içindeki `googleVerification` alanına HTML etiketi doğrulama kodunu yaz. Ardından `https://melihcan.net/sitemap.xml` adresini site haritası olarak gönder.
- **Analytics 4:** `ga4Id` alanına `G-XXXXXXX` kimliğini yaz. Boş bırakılırsa analiz kodu siteye eklenmez.

## Yerelde çalıştırma

```bash
npm ci
npm run build   # dist/ klasörünü üretir
npm run check   # kırık bağlantı, meta, canonical, hreflang ve JSON-LD kontrolü
```

## Yayın

`.github/workflows/deploy.yml` dosyası derleme ve FTP yüklemesini yapar. Gerekli GitHub secret'ları: `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`. İsteğe bağlı olarak `FTP_DIR` (varsayılan değer: FTP hesabının kök klasörü).
