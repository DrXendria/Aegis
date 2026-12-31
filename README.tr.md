<div align="center">
  <img src="public/favicon.svg" alt="Aegis Vault" width="72" />

  <h1>Aegis Vault</h1>

  <p><strong>Windows, macOS ve Linux için %100 yerel, iki katmanlı sıfır-bilgi (zero-knowledge) şifre yöneticisi.</strong></p>

  <p>
    <a href="https://aegis-vault-web.onrender.com">Web Sitesi</a> &middot;
    <a href="https://github.com/DrXendria/Aegis/releases/latest">Sürümler</a> &middot;
    <a href="#kurulum">Kurulum</a> &middot;
    <a href="#güvenlik-mimarisi">Güvenlik</a> &middot;
    <a href="#kaynaktan-derleme">Derleme</a>
  </p>

  <p>
    <a href="README.md">English</a> &middot;
    <a href="README.tr.md"><strong>Türkçe</strong></a>
  </p>

  <p>
    <a href="https://github.com/DrXendria/Aegis/releases/latest"><img src="https://img.shields.io/github/v/release/DrXendria/Aegis?style=flat-square&color=10b981&label=s%C3%BCr%C3%BCm" alt="Son Sürüm" /></a>
    <a href="https://github.com/DrXendria/Aegis/releases"><img src="https://img.shields.io/github/downloads/DrXendria/Aegis/total?style=flat-square&color=3b82f6&label=indirme" alt="Toplam İndirme" /></a>
    <a href="https://addons.mozilla.org/addon/aegis-vault/"><img src="https://img.shields.io/amo/v/aegis-vault?style=flat-square&color=ff7139&label=firefox%20eklentisi" alt="Firefox Eklentisi" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/DrXendria/Aegis?style=flat-square&color=475569&label=lisans" alt="GPL-3.0 Lisansı" /></a>
    <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-1e293b?style=flat-square" alt="Platformlar" />
  </p>

  <br />

  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="website/public/paper-tr-dark.png">
    <img src="website/public/paper-tr-light.png" alt="Aegis Vault Önizleme" width="760" />
  </picture>
</div>

---

## Genel Bakış

Aegis Vault, açık kaynaklı ve tamamen çevrimdışı çalışan bir masaüstü şifre yöneticisidir. **Bulut veritabanı, abonelik, telemetri veya internet bağımlılığı yoktur.** Şifreler, kredi kartları, abonelikler ve güvenli notlar diskte `AES-256-GCM` ve `PBKDF2-SHA256` (600.000 tur) ile şifrelenir; çökme korumalı atomik kayıt ve 14 günlük otomatik şifreli yedekleme ile korunur.

[Ürün gizlilik politikası](PRIVACY.md)

---

## Kurulum

### Paket Yöneticileri

**macOS (Homebrew)**
```bash
brew install --cask drxendria/tap/aegis-vault
```

**Ubuntu / Debian / Linux Mint (APT)**
```bash
echo "deb [trusted=yes] https://drxendria.github.io/Aegis/apt ./" | sudo tee /etc/apt/sources.list.d/aegis.list
sudo apt update && sudo apt install aegis
```

**Fedora / RHEL / Rocky (DNF / YUM)**
```bash
sudo curl -fsSL https://drxendria.github.io/Aegis/rpm/aegis.repo -o /etc/yum.repos.d/aegis.repo
sudo dnf install aegis
```

**openSUSE (Zypper)**
```bash
sudo zypper addrepo -f https://drxendria.github.io/Aegis/rpm/ aegis-vault
sudo zypper install aegis
```

**Windows (Scoop)**
```powershell
scoop bucket add drxendria https://github.com/DrXendria/scoop-bucket
scoop install aegis-vault
```

**Windows (Winget — [PR #489590](https://github.com/microsoft/winget-pkgs/pull/489590) onay sürecinde)**
```powershell
winget install DrXendria.Aegis
```

### Doğrudan İndirme (`v0.6.0`)

| Platform | Paket | İndirme |
| :--- | :--- | :--- |
| Windows (x64) | NSIS Kurulum (`.exe`) | [Aegis_0.6.0_x64-setup.exe](https://github.com/DrXendria/Aegis/releases/download/v0.6.0/Aegis_0.6.0_x64-setup.exe) |
| Windows (x64) | MSI Paketi (`.msi`) | [Aegis_0.6.0_x64_en-US.msi](https://github.com/DrXendria/Aegis/releases/download/v0.6.0/Aegis_0.6.0_x64_en-US.msi) |
| macOS (Apple Silicon) | Disk Kalıbı (`.dmg`) | [macOS paketleri](https://github.com/DrXendria/Aegis/releases) |
| Linux (Evrensel) | Taşınabilir (`.AppImage`) | [Aegis_0.6.0_amd64.AppImage](https://github.com/DrXendria/Aegis/releases/download/v0.6.0/Aegis_0.6.0_amd64.AppImage) |
| Linux (Debian / Ubuntu / Mint) | Debian Paketi (`.deb`) | [Aegis_0.6.0_amd64.deb](https://github.com/DrXendria/Aegis/releases/download/v0.6.0/Aegis_0.6.0_amd64.deb) |
| Linux (Fedora / RHEL / openSUSE) | RPM Paketi (`.rpm`) | [Aegis-0.6.0-1.x86_64.rpm](https://github.com/DrXendria/Aegis/releases/download/v0.6.0/Aegis-0.6.0-1.x86_64.rpm) |
| Tarayıcı Eklentisi (Firefox) | Mozilla Add-ons (Resmi Mağaza) | [Firefox için İndir](https://addons.mozilla.org/addon/aegis-vault/) |
| Tarayıcı Eklentisi (Opera GX / Chrome / Brave / Edge) | Manifest V3 (`.zip`) | [Aegis_v0.4.0_browser-extension.zip](https://github.com/DrXendria/Aegis/releases/download/ext-v0.4.0/Aegis_v0.4.0_browser-extension.zip) |

> [!NOTE]
> **İlk kurulum notu:** macOS'te `Aegis.app` üzerine sağ tıklayıp **Aç** deyin (veya `xattr -cr /Applications/Aegis.app` çalıştırın). Windows'ta SmartScreen uyarısı çıkarsa **Ek bilgi → Yine de çalıştır** seçeneğine tıklayın.

---

## Güvenlik Mimarisi

Aegis Vault %100 yereldir. Hiçbir şifre, meta veri veya kullanım bilgisi cihazınızdan dışarı çıkmaz.

```mermaid
sequenceDiagram
    autonumber
    actor Kullanici as Kullanıcı
    participant App as Aegis Masaüstü
    participant Crypto as Rust (PBKDF2 + AES-GCM)
    participant Disk as Yerel Disk (.aegis / .bak)

    Kullanici->>App: 1. Katman - Yerel Hesap Bilgileri
    App->>Crypto: PBKDF2-SHA256 (600.000 tur + 128-bit salt)
    Crypto-->>App: accounts.json üzerinde sabit zamanlı doğrulama

    Kullanici->>App: 2. Katman - Ana Şifre (Master Password)
    App->>Crypto: PBKDF2-SHA256 (600.000 tur) -> 256-bit AES-GCM anahtarı
    App->>Disk: vault_<id>.aegis oku (bozulma varsa .bak kurtarma)
    App->>Crypto: keyCheck doğrulaması ve bellekte çözme
    Crypto-->>App: Kasa açıldı (şifreler gösterilene kadar maskeli)

    rect rgb(15, 23, 42)
        Note right of App: Çökme Korumalı Atomik Yazma
        App->>Crypto: Tüm kaydı + 96-bit rastgele IV ile şifrele
        Crypto-->>App: { v: 2, ciphertext, iv, updatedAt }
        App->>Disk: Mevcut dosyayı .bak yap, .tmp yaz -> atomik rename
    end

    Note over Disk: Her 14 günde bir otomatik şifreli yedek<br/>Documents/Aegis-Backups/aegis-ACCOUNT-TIMESTAMP-UUID.json
```

### Kriptografik Garantiler

1. **İki Katmanlı İzolasyon:** Yerel profil doğrulaması (`accounts.json`, 600.000 tur PBKDF2-SHA256) ile kasa şifrelemesi (Ana Şifre → 256-bit AES-GCM) birbirinden ayrıdır. Tek bilgisayarda birden fazla izole profil desteklenir.
2. **Tam Kayıt Şifreleme:** Site adları, kullanıcı adları, şifreler, kart numaraları, CVV ve notlar her kayıt için benzersiz 96-bit rastgele IV ile birlikte şifrelenir.
3. **Anında Anahtar Doğrulaması:** Şifreli `keyCheck` bloğu yanlış Ana Şifre girildiğinde kasayı açmadan anında reddeder.
4. **Atomik Kayıt ve Kurtarma:** Her değişiklikte önceki sağlam kasa `.bak` olarak kopyalanır, yeni veri `.tmp` dosyasına yazılıp atomik şekilde değiştirilir.
5. **Otomatik 14 Günlük Yedek:** Her iki haftada bir (ve istenilen anda) `Documents/Aegis-Backups/` klasörüne şifreli yedek kaydedilir.
6. **Pano Temizliği:** Pano okuma izni varsa uygulama 30 saniye sonra değişmemiş kopyayı temizlemeyi dener.

---

## Özellikler

- **Kâğıt arayüzü:** Açık, koyu veya sistem temasını seçin. Kategorileri ve favorileri birlikte filtreleyin. Masaüstü penceresini kapatırken işlemi iptal edebilirsiniz.
- **Eşleştirme:** Ayarlar → Tarayıcı eklentisi bölümündeki anahtarı eklentiye girin. Son yetkili kopyadan sonra çevrimdışı erişim en fazla 15 dakika sürer. Kilit yanıtı bu erişimi sonlandırır.
- **Tasarım Gereği Çevrimdışı:** Bulut sunucusu, API anahtarı veya ele geçirilecek hesap yok. Çoklu cihaz senkronu isterseniz şifreli `.aegis` dosyanızı Syncthing, Nextcloud veya USB ile kendiniz taşıyabilirsiniz.
- **Tarayıcı Eklentisi (Opera GX / Chrome / Brave / Edge / Firefox):** Eşleştirme anahtarlı yerel `127.0.0.1` köprüsü üzerinden %100 çevrimdışı Otomatik Doldurma (Autofill) ve Otomatik Kaydetme (Auto-Save).
- **Tam Hesap & Kasa Yönetimi:** E-posta değiştirme, 1. katman hesap şifresi değiştirme, 2. katman Ana Şifre değiştirme (atomik yeniden şifreleme ile) ve yerel hesabı/kasayı kalıcı silme.
- **Tek Tıkla Geçiş:** Google Chrome (`.csv`), Bitwarden (`.csv` / `.json`), LastPass (`.csv`) ve Aegis v2 ve v3 şifreli yedeklerinden (`.json`) doğrudan içe aktarma.
- **Dahili 2FA / TOTP Authenticator:** Her giriş kaydının içinde %100 çevrimdışı 6 haneli RFC 6238 TOTP kod üretimi (Base32 veya `otpauth://` destekli), canlı geri sayım ve 30 sn pano temizliği.
- **Kasa Güvenlik Sağlığı & Otomatik Kilit:** Zayıf, tekrar kullanılan ve 90+ günlük eski şifreler için %100 yerel güvenlik denetimi, ayarlanabilir hareketsizlik kilidi ve çevrimdışı 120-bit Kurtarma Anahtarı + Acil Durum Kartı.
- **Kartlar, Notlar & Abonelikler:** Maskeli kart bilgileri, şifreli notlar ve dil bazlı sıralanan 32 çevrimdışı para biriminde net toplamlı abonelik takibi.
- **37 Dil Desteği:** Kalıcı dil seçimi ve sağdan sola (RTL) desteği ile tam yerelleştirme.

---

## Desteklenen Diller

| | | | | |
| :--- | :--- | :--- | :--- | :--- |
| English (`en`) | Türkçe (`tr`) | Deutsch (`de`) | Español (`es`) | Français (`fr`) |
| Italiano (`it`) | Português (`pt`) | Русский (`ru`) | 中文 (`zh`) | हिन्दी (`hi`) |
| 한국어 (`ko`) | 日本語 (`ja`) | العربية (`ar`) | فارسی (`fa`) | Ελληνικά (`el`) |
| עברית (`he`) | Dansk (`da`) | Norsk (`no`) | Svenska (`sv`) | Suomi (`fi`) |
| Nederlands (`nl`) | Polski (`pl`) | Bahasa Indonesia (`id`) | Українська (`uk`) | Filipino (`fil`) |
| Čeština (`cs`) | Magyar (`hu`) | Eesti (`et`) | Български (`bg`) | ไทย (`th`) |
| Tiếng Việt (`vi`) | Српски (`sr`) | Bosanski (`bs`) | Hrvatski (`hr`) | Română (`ro`) |
| Azərbaycanca (`az`) | Kiswahili (`sw`) | | | |

---

## Kaynaktan Derleme

Herhangi bir `.env` dosyası veya harici sunucu gerekmez.

**Gereksinimler:** Node.js 24, Rust & Cargo, Git.

```bash
git clone https://github.com/DrXendria/Aegis.git
cd Aegis
npm ci

# Geliştirme modu
npm run tauri dev

# Üretim yükleyicileri (çıktı: src-tauri/target/release/bundle/)
npm run tauri build
```

---

## Karşılaştırma

| Özellik | Aegis Vault | 1Password | Bitwarden | LastPass |
| :--- | :---: | :---: | :---: | :---: |
| Şifreleme | `AES-256-GCM` | `AES-256-GCM` | `AES-256-CBC` | Kapalı Kaynak |
| %100 Yerel / Çevrimdışı | Evet | Hayır | Sadece Self-Host | Hayır |
| PBKDF2 Turu | `600.000` | `650.000` | `600.000` | `100.100` |
| Otomatik Yerel Yedek | Dahili (14g) | Hayır | Hayır | Hayır |
| Abonelik Takibi | Dahili (32 kur) | Hayır | Hayır | Hayır |
| Açık Kaynak | GPL-3.0 | Hayır | GPL-3.0 | Hayır |
| Dil Desteği | 37 | 12 | 16 | 8 |
| Fiyat | Ücretsiz | \$35.88 / yıl | \$10.00 / yıl | \$36.00 / yıl |

---

## Lisans

[DrXendria](https://github.com/DrXendria) tarafından [GNU Genel Kamu Lisansı v3.0 (GPL-3.0)](LICENSE) altında yayınlanmıştır.
Hata bildirimleri ve pull request'ler her zaman açıktır.

[Local storage, recovery and validation (Türkçe)](ARCHITECTURE.md)
