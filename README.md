# Market Yönetim

Market / genel ürün mağazaları için web tabanlı müşteri sipariş sitesi ve işletme yönetim paneli projesi.

## Bu sürümde

- İlk açılışta 3 adımlı kurulum sihirbazı (işletme bilgileri, yönetici iletişim bilgileri, özet)
- Responsive yönetim paneli ve açık/koyu tema
- Ürün listesi, arama ve örnek ürün ekleme
- Örnek sipariş listesi ve detay penceresi
- Stok uyarısı görünümü
- Müşteri, personel ve ayarlar ekranı taslakları

## Önizleme

GitHub Pages yayını etkinleştirildikten sonra oluşan Pages adresini telefonda veya bilgisayarda açabilirsin. Yerel olarak `index.html` dosyası da tarayıcıda açılabilir.

## Çok önemli güvenlik notu

Bu proje şu an arayüz prototipidir. Kurulum sihirbazı bilgileri yalnızca kullanıcının kendi tarayıcısındaki localStorage alanına yazar. Gerçek parola istemez ve parola saklamaz. Gerçek müşteri hesabı, yönetici girişi, ortak ürün/stok verisi veya çevrimiçi sipariş altyapısı henüz yoktur. Gerçek kişisel verileri bu prototipe girmeyin.

Üretime geçmeden önce:
1. Sunucu tarafı uygulama ve PostgreSQL veritabanı.
2. İlk kurulum kilidi ve güvenli parola hashleme (Argon2id/bcrypt).
3. Güvenli oturum, parola sıfırlama, hız sınırlama ve rol tabanlı yetkilendirme.
4. Ürün, stok hareketi, müşteri ve sipariş API'leri.
5. Sipariş/stok transaction kontrolleri, denetim kayıtları ve yedekleme.
6. HTTPS, güvenli çerezler, CSRF/XSS koruması ve gizli anahtar yönetimi.
7. Yayın ortamı, alan adı ve e-posta/WhatsApp bildirimleri.

Kaynak koduna gerçek parola, API anahtarı veya veritabanı parolası eklemeyin.
