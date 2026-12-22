# Yerel çalışma ve kurtarma

Bu belge henüz yayımlanmamış geliştirme dalını anlatır. Kasa açma, arama, TOTP, kurtarma ve tarayıcı bağlantısı için internet gerekmez. Bağımlılık kurulumu ve GitHub Actions geliştirme süreçleridir. Testlerde gerçek kasa ve kişisel tarayıcı profili kullanmayın.

## Disk ve anahtarlar

- Tauri uygulamasında Rust veri dizinini tek yazara kilitler. Hesap ve kasa birlikte değiştiğinde önceki dosyalar transaction.json günlüğüne alınır. Yarım kalan işlem sonraki açılışta geri alınır. Kurtarma hatasında dizinin tamamını kapalı uygulamayla kopyalayın. Günlük ve .bak dosyalarını silmeyin.
- Masaüstünde Rust anahtar türetme, AES-GCM, kurtarma anahtarı üretimi ve sarma, parola doğrulama ve TOTP hesaplamasını yürütür. Arayüz kasa anahtarı yerine rastgele bir kimlik alır. Ana parola girişi ve çözülen kayıtlar web görünümünden geçer. Mobil, tarayıcı önizlemesi, çevrimdışı aktarım aracı ve eklentinin yerel kuyruğu WebCrypto kullanır. Rust yerel dosya işlemlerini, masaüstü oturum kontrolünü ve köprüyü yönetir. Tarayıcı önizlemesindeki localStorage aynı disk dayanıklılığına sahip değildir.
- Kasa kısmen çözülebiliyorsa yazma, otomatik yedek ve eklentiye yeni kayıt aktarımı durur. Eski kopyaların üzerine yazmadan önce ayrı bir profilde kurtarmayı doğrulayın. Parola değişince eski yedeklerin parolası değişmez.
- Mobil biyometri için güncellemeden önce ana parolanın bilindiğini veya kurtarma anahtarının erişilebilir olduğunu doğrulayın. İlk çalıştırma eski açık metin parolayı kaldırır. Android entegrasyonu [Keystore](https://developer.android.com/privacy-and-security/keystore) kullanır. Ekran kilidi bildirimi ve pano temizliği işletim sistemi izinlerine bağlıdır.

## Yedek taşıma

Diskteki kasa biçimi v2 olarak kalır. v3 dışa aktarımı kayıtları ve özel kategorileri şifreler. v2 yedekleri de okunabilir. Farklı hesaba taşırken hedef kasayı önceden oluşturun ve uygulamayı kapatın.

```sh
npm run backup:transfer -- kaynak.json hedef.aegis yeni-yedek.json
```

Araç iki parolayı terminalden alır. Kaynak ve hedef dosyaları değiştirmez. Yeni şifreli JSON dosyasını hedef hesapta içe aktarın ve kayıtları kontrol edin. Hesap kimliği bulunmayan eski yedekler için son argüman olarak kaynak hesap kimliğini verin. Eski kopyaları doğrulama sonuna kadar saklayın.

## Tarayıcı

Eklenti yerel köprüye bağlanır. İsteğe bağlı yardımcı program aynı köprüye standart giriş ve çıkış üzerinden erişim sağlar. Aşağıdaki komutlar Firefox için kayıt dosyasını önizler.

```sh
cargo build --release --locked --manifest-path native-host/Cargo.toml
python3 native-host/register.py firefox "$PWD/native-host/target/release/aegis-native"
```

Kurulum için kalıcı bir çalıştırılabilir dosya yolu kullanıp --install ekleyin. Chromium tabanlı tarayıcılarda tarayıcı adını ve --id ile kurulu eklenti kimliğini verin. [Chrome](https://developer.chrome.com/docs/extensions/develop/concepts/native-messaging) ve [Firefox](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Native_messaging) kayıtları ayrıdır. Eklenti güncellemesi nativeMessaging izni isteyebilir.

Bekleyen kayıtlar hesaba bağlıdır. Kaydetme onayı disk yazımından sonra döner. Çakışan çevrimdışı giriş ayrı kaydedilir. Sahibi bilinmeyen eski kuyruk için kullanıcı seçimi gerekir. ASSIGN_LEGACY_QUEUE mesajı hazırdır, seçim ekranı henüz yoktur. Bekleyen kayıtlar varken tarayıcı profilini, eklenti verilerini veya eşleştirme anahtarını silmeyin. Önbellek sınırları için [güvenlik belgesine](SECURITY.md) bakın.

## Doğrulama

```sh
npm ci
npm test
npm run lint
npm run build
cargo test --locked --manifest-path src-tauri/Cargo.toml
cargo test --locked --manifest-path native-host/Cargo.toml
npm run bench
```

[CI iş akışı](.github/workflows/backend.yml) ayrıca Chromium ve Firefox ile sentetik yerel köprüde öneri, kısayol, doldurma ve kilit davranışını sınar. Gerçek uygulama ve tarayıcı arasındaki kurulu bağlantıyı ayrıca test edin.

Linux üzerinde tek bir sentetik Node çalıştırmasının ölçümleri aşağıdadır. Masaüstü Rust çağrıları, tam uygulama açılışı, anahtar türetme, kalıcı disk eşitleme, eklenti ve ekran çizimi ölçüme dahil değildir.

| Kayıt | Okuma ve çözme (ms) | Yedek oluşturma ve doğrulama (ms) | RSS (MiB) |
| ---: | ---: | ---: | ---: |
| 100 | 16 | 9 | 156 |
| 1.000 | 65 | 33 | 170 |
| 5.000 | 289 | 169 | 212 |
| 10.000 | 561 | 380 | 254 |
| 50.000 | 2657 | 1663 | 478 |

## Yayımdan önce

- Temiz kurulum ve 0.5.0 yükseltmesini sentetik hesaplarla sınayın. Disk dolması, güç kesintisi ve yedekten geri yükleme senaryolarını gerçek dosya sistemlerinde tekrarlayın.
- Windows, Linux ve macOS üzerinde kilit, uyku, anahtarlık erişim hatası ve tarayıcının yeniden başlamasını kurulu uygulamayla doğrulayın.
- Fiziksel Android ve iOS cihazlarında biyometri iptali, biyometri değişimi, parola yenileme ve arka planda kilitlenmeyi sınayın.
- Yardımcı programın kurulum ve kaldırma sürecini paketlere bağlayın. Bağımsız güvenlik incelemesini, imzaları ve sürüm özetlerini doğrulayın.
