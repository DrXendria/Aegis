import { offlineAccess } from './offline-access';
import type { SecurityGuide } from './guides.data-a';
import { EXT_STEPS_A } from './guides.ext-steps-a';
import { EXT_STEPS_B } from './guides.ext-steps-b';

const ALL_EXT_STEPS: Record<string, [string, string, string, string]> = {
  ...EXT_STEPS_A,
  ...EXT_STEPS_B,
};

const EN_EXT_GUIDE: SecurityGuide = {
  slug: 'browser-extension-autofill',
  title: 'Offline Browser Extension: Autofill, Cards & Subscriptions',
  summary: 'How Aegis fills logins, saves payment cards, detects subscriptions, and keeps working even when the desktop app is closed.',
  readTime: '3 min read',
  paragraphs: [
    'Step 1 — Install & Unlock Aegis Desktop: Download Aegis Vault for Windows, macOS, or Linux from the Downloads section, create or unlock your local vault, and keep Aegis open during one-time pairing.',
    'Step 2 — Copy Your Local Pairing Token: Open Settings → Browser extension inside Aegis Desktop and copy your 32-character local pairing token. This token never leaves your computer and authenticates 127.0.0.1:41937.',
    'Step 3 — Install the Extension: On Firefox, Zen, LibreWolf, or Floorp, install directly from Mozilla Add-ons. On Chrome, Brave, Opera GX, or Edge (while Chrome Web Store & Opera Add-ons review is pending), download the Chromium ZIP, unzip it, open chrome://extensions, enable Developer Mode, and click "Load unpacked".',
    'Step 4 — Pair & Autofill: Click the Aegis Vault icon in your browser toolbar, paste the 32-character token, and click Pair. Saved logins and payment cards now appear beneath form fields with one click (or press Ctrl+Shift+L / Cmd+Shift+L). Submitting a new login, changed password, card, or subscription prompts to save locally—even across 2FA redirects.',
    offlineAccess.en,
  ],
};

export const EXTENSION_GUIDE_BY_LANG: Record<string, SecurityGuide> = {
  en: EN_EXT_GUIDE,
  tr: {
    slug: 'browser-extension-autofill',
    title: 'Çevrimdışı Tarayıcı Eklentisi: Otomatik Doldurma, Kartlar ve Abonelikler',
    summary: 'Aegis eklentisinin şifreleri, kartları ve abonelikleri bulutsuz nasıl yönettiği ve masaüstü kapalıyken nasıl çalıştığı.',
    readTime: '3 dk okuma',
    paragraphs: [
      'Adım 1 — Aegis Masaüstünü Kur ve Kilidi Aç: İndir bölümünden Windows, macOS veya Linux için Aegis Vault masaüstü uygulamasını kur, yerel kasanı aç ve tek seferlik eşleştirme süresince açık tut.',
      'Adım 2 — Yerel Eşleştirme Anahtarını Kopyala: Aegis Masaüstü içinde Ayarlar → Tarayıcı eklentisi bölümüne girip 32 karakterlik yerel eşleştirme anahtarını (token) kopyala. Bu anahtar asla internete çıkmaz, yalnızca 127.0.0.1:41937 bağlantısını doğrular.',
      'Adım 3 — Tarayıcı Eklentisini Kur: Firefox, Zen, LibreWolf veya Floorp üzerinde doğrudan Mozilla Add-ons mağazasından tek tıkla kur. Chrome, Brave, Opera GX veya Edge için (Chrome Web Store ve Opera Add-ons incelemesi tamamlanana kadar) Chromium ZIP dosyasını indirip klasöre çıkar, chrome://extensions sayfasında Geliştirici Modu\'nu aç ve "Paketlenmemiş öğe yükle" ile klasörü seç.',
      'Adım 4 — Eşleştir ve Kullan: Tarayıcı araç çubuğundaki Aegis Vault ikonuna tıkla, 32 karakterlik anahtarı yapıştır ve Eşleştir de. Artık giriş ve ödeme formlarında kayıtlı şifrelerin/kartların tek tıkla görünür (veya Ctrl+Shift+L / Cmd+Shift+L ile anında doldurabilirsin). Yeni giriş, güncellenmiş şifre, kart veya abonelik kaydetme önerileri 2FA yönlendirmelerinde bile kaybolmaz.',
      offlineAccess.tr,
    ],
  },
  de: {
    slug: 'browser-extension-autofill',
    title: 'Offline-Browser-Erweiterung: Auto-Fill, Karten & Abos',
    summary: 'Wie Aegis Logins ausfüllt, Zahlungskarten speichert, Abos erkennt und auch bei geschlossener Desktop-App funktioniert.',
    readTime: '3 Min.',
    paragraphs: [
      'Die Aegis-Vault-Erweiterung läuft in Opera GX, Chrome, Brave, Edge und Firefox völlig ohne Cloud-Server. Nach einmaliger Kopplung über den lokalen Token kommuniziert sie ausschließlich über 127.0.0.1.',
      'Auf Login- und Checkout-Seiten schlägt Aegis passende Zugänge oder gespeicherte Karten direkt unter dem Eingabefeld vor und erkennt neue Logins, Karten und Abonnements automatisch.',
      offlineAccess.de,
    ],
  },
  es: {
    slug: 'browser-extension-autofill',
    title: 'Extensión sin conexión: Autocompletado, tarjetas y suscripciones',
    summary: 'Cómo Aegis rellena accesos, guarda tarjetas, detecta suscripciones y sigue funcionando con la app de escritorio cerrada.',
    readTime: '3 min',
    paragraphs: [
      'La extensión de Aegis Vault funciona en Opera GX, Chrome, Brave, Edge y Firefox sin usar servidores en la nube. Tras emparejarla una vez con el token local, solo se comunica mediante 127.0.0.1.',
      'En páginas de acceso o pago, sugiere cuentas o tarjetas guardadas bajo el campo de entrada y ofrece guardar nuevos inicios de sesión, tarjetas o suscripciones incluso tras redirecciones 2FA.',
      offlineAccess.es,
    ],
  },
  fr: {
    slug: 'browser-extension-autofill',
    title: 'Extension hors ligne : remplissage auto, cartes et abonnements',
    summary: 'Comment Aegis remplit vos accès, enregistre vos cartes et abonnements, même lorsque l’application de bureau est fermée.',
    readTime: '3 min',
    paragraphs: [
      'L’extension Aegis Vault fonctionne sur Opera GX, Chrome, Brave, Edge et Firefox sans aucun serveur cloud. Après un jumelage local unique, elle communique uniquement via 127.0.0.1.',
      'Sur les pages de connexion ou de paiement, Aegis propose vos comptes et cartes enregistrés sous le champ de saisie et détecte automatiquement les nouveaux identifiants, cartes et abonnements.',
      offlineAccess.fr,
    ],
  },
  it: {
    slug: 'browser-extension-autofill',
    title: 'Estensione offline: compilazione auto, carte e abbonamenti',
    summary: 'Come Aegis compila accessi, salva carte, rileva abbonamenti e continua a funzionare ad app desktop chiusa.',
    readTime: '3 min',
    paragraphs: [
      'L’estensione Aegis Vault funziona su Opera GX, Chrome, Brave, Edge e Firefox senza alcun cloud. Dopo l’abbinamento locale comunica solo su 127.0.0.1.',
      'Nelle pagine di accesso o pagamento suggerisce account e carte salvate sotto il campo e propone il salvataggio automatico di nuovi login, carte e abbonamenti anche dopo i redirect 2FA.',
      offlineAccess.it,
    ],
  },
  pt: {
    slug: 'browser-extension-autofill',
    title: 'Extensão offline: preenchimento automático, cartões e assinaturas',
    summary: 'Como o Aegis preenche logins, salva cartões, detecta assinaturas e continua funcionando com o app desktop fechado.',
    readTime: '3 min',
    paragraphs: [
      'A extensão Aegis Vault funciona no Opera GX, Chrome, Brave, Edge e Firefox sem tocar na nuvem. Após o pareamento local único, comunica-se apenas em 127.0.0.1.',
      'Em páginas de login ou pagamento, sugere contas e cartões salvos logo abaixo do campo e oferece salvar novos logins, cartões e assinaturas automaticamente.',
      offlineAccess.pt,
    ],
  },
  ru: {
    slug: 'browser-extension-autofill',
    title: 'Офлайн-расширение: автозаполнение, карты и подписки',
    summary: 'Как Aegis заполняет пароли, сохраняет карты, распознаёт подписки и работает даже при закрытом приложении.',
    readTime: '3 мин',
    paragraphs: [
      'Расширение Aegis Vault работает в Opera GX, Chrome, Brave, Edge и Firefox без облачных серверов — только через локальный адрес 127.0.0.1 после разового сопряжения токеном.',
      'На страницах входа и оплаты оно предлагает сохранённые логины и карты прямо под полем ввода и умеет сохранять новые пароли, карты и подписки даже после редиректов 2FA.',
      offlineAccess.ru,
    ],
  },
  zh: {
    slug: 'browser-extension-autofill',
    title: '离线浏览器扩展：自动填充、银行卡与订阅管理',
    summary: '了解 Aegis 如何在无云端、无后台进程的情况下自动填充密码、保存银行卡并识别订阅。',
    readTime: '3 分钟',
    paragraphs: [
      'Aegis Vault 浏览器扩展支持 Opera GX、Chrome、Brave、Edge 和 Firefox，完全不连接任何云服务器。通过本地配对令牌连接后，仅通过 127.0.0.1 通信。',
      '在登录或结账页面，Aegis 会在输入框下方直接提示匹配的账号或已保存的银行卡，并在提交新账号、银行卡或订阅结账时提供一键保存。',
      offlineAccess.zh,
    ],
  },
  hi: {
    slug: 'browser-extension-autofill',
    title: 'ऑफ़लाइन ब्राउज़र एक्सटेंशन: ऑटोफ़िल, कार्ड और सब्सक्रिप्शन',
    summary: 'जानें कि डेस्कटॉप ऐप बंद होने पर भी Aegis लॉगिन, कार्ड और सब्सक्रिप्शन को कैसे सुरक्षित रखता है।',
    readTime: '3 मिनट',
    paragraphs: [
      'Aegis Vault ब्राउज़र एक्सटेंशन Opera GX, Chrome, Brave, Edge और Firefox पर बिना किसी क्लाउड सर्वर के चलता है और केवल लोकल 127.0.0.1 से जुड़ता है।',
      'लॉगिन या भुगतान पेज पर यह सीधे इनपुट बॉक्स के नीचे सहेजे गए खाते और कार्ड सुझाता है और नए लॉगिन, कार्ड व सब्सक्रिप्शन सहेजने की सुविधा देता है।',
      offlineAccess.hi,
    ],
  },
  ko: {
    slug: 'browser-extension-autofill',
    title: '오프라인 브라우저 확장: 자동 완성, 카드 및 구독 관리',
    summary: '데스크톱 앱이 닫혀 있어도 Aegis가 로그인, 카드, 구독을 클라우드 없이 처리하는 방법.',
    readTime: '3분',
    paragraphs: [
      'Aegis Vault 확장 프로그램은 Opera GX, Chrome, Brave, Edge, Firefox에서 클라우드 없이 127.0.0.1 로컬 브리지로만 통신합니다.',
      '로그인 및 결제 페이지에서 입력창 바로 아래에 저장된 계정과 카드를 제안하며, 새 로그인·카드·구독 결제를 자동으로 감지해 저장합니다.',
      offlineAccess.ko,
    ],
  },
  ja: {
    slug: 'browser-extension-autofill',
    title: 'オフラインブラウザ拡張：自動入力・カード・サブスク管理',
    summary: 'デスクトップアプリ終了後でもクラウドなしで自動入力・保存を続ける仕組み。',
    readTime: '3分',
    paragraphs: [
      'Aegis Vault 拡張機能は Opera GX、Chrome、Brave、Edge、Firefox に対応し、クラウドを一切使わず 127.0.0.1 のローカル接続のみで動作します。',
      'ログインや決済画面で入力欄のすぐ下に候補を表示し、新しいログイン・クレジットカード・サブスクリプション決済を自動検出して保存できます。',
      offlineAccess.ja,
    ],
  },
  ar: {
    slug: 'browser-extension-autofill',
    title: 'إضافة المتصفح دون اتصال: التعبئة التلقائية والبطاقات والاشتراكات',
    summary: 'كيف يملأ Aegis بيانات الدخول ويحفظ البطاقات والاشتراكات حتى عند إغلاق تطبيق سطح المكتب.',
    readTime: '3 دقائق',
    paragraphs: [
      'تعمل إضافة Aegis Vault على Opera GX وChrome وBrave وEdge وFirefox دون أي خادم سحابي، وتتصل محلياً عبر 127.0.0.1 فقط.',
      'تقترح الإضافة الحسابات والبطاقات المحفوظة مباشرة أسفل حقول الإدخال، وتعرض حفظ بيانات الدخول والبطاقات والاشتراكات الجديدة تلقائياً.',
      offlineAccess.ar,
    ],
  },
  fa: {
    slug: 'browser-extension-autofill',
    title: 'افزونه آفلاین مرورگر: تکمیل خودکار، کارت‌ها و اشتراک‌ها',
    summary: 'چگونه Aegis ورودها، کارت‌ها و اشتراک‌ها را حتی هنگام بسته بودن برنامه دسکتاپ مدیریت می‌کند.',
    readTime: '3 دقیقه',
    paragraphs: [
      'افزونه Aegis Vault روی Opera GX، Chrome، Brave، Edge و Firefox بدون هیچ سرور ابری و فقط از طریق 127.0.0.1 کار می‌کند.',
      'در صفحات ورود و پرداخت، حساب‌ها و کارت‌های ذخیره‌شده را زیر فیلد نمایش می‌دهد و ورودها، کارت‌ها و اشتراک‌های جدید را خودکار پیشنهاد ذخیره می‌دهد.',
      offlineAccess.fa,
    ],
  },
  el: {
    slug: 'browser-extension-autofill',
    title: 'Επέκταση εκτός σύνδεσης: Αυτόματη συμπλήρωση, κάρτες & συνδρομές',
    summary: 'Πώς το Aegis συμπληρώνει συνδέσεις, αποθηκεύει κάρτες και συνδρομές ακόμα και με κλειστή την εφαρμογή.',
    readTime: '3 λεπτά',
    paragraphs: [
      'Η επέκταση Aegis Vault λειτουργεί σε Opera GX, Chrome, Brave, Edge και Firefox χωρίς cloud, επικοινωνώντας μόνο τοπικά μέσω 127.0.0.1.',
      'Προτείνει αποθηκευμένους λογαριασμούς και κάρτες κάτω από τα πεδία εισαγωγής και εντοπίζει αυτόματα νέες συνδέσεις, κάρτες και συνδρομές.',
      offlineAccess.el,
    ],
  },
  he: {
    slug: 'browser-extension-autofill',
    title: 'תוסף אופליין: מילוי אוטומטי, כרטיסים ומנויים',
    summary: 'איך Aegis ממלא סיסמאות, שומר כרטיסים ומזהה מנויים גם כשהאפליקציה סגורה.',
    readTime: '3 דקות',
    paragraphs: [
      'תוסף Aegis Vault עובד ב-Opera GX, Chrome, Brave, Edge ו-Firefox ללא שרת ענן ומתקשר מקומית בלבד דרך 127.0.0.1.',
      'בעמודי התחברות ותשלום הוא מציע חשבונות וכרטיסים שמורים מתחת לשדה ומאפשר שמירה אוטומטית של סיסמאות, כרטיסים ומנויים חדשים.',
      offlineAccess.he,
    ],
  },
  da: {
    slug: 'browser-extension-autofill',
    title: 'Offline browserudvidelse: Auto-udfyld, kort og abonnementer',
    summary: 'Sådan udfylder Aegis logins, gemmer betalingskort og registrerer abonnementer selv når desktopappen er lukket.',
    readTime: '3 min.',
    paragraphs: [
      'Aegis Vault-udvidelsen fungerer i Opera GX, Chrome, Brave, Edge og Firefox uden cloud og kommunikerer kun lokalt over 127.0.0.1.',
      'På login- og betalingssider foreslår den gemte konti og kort direkte under feltet og tilbyder automatisk lagring af nye logins, kort og abonnementer.',
      offlineAccess.da,
    ],
  },
  no: {
    slug: 'browser-extension-autofill',
    title: 'Frakoblet nettleserutvidelse: Autofyll, kort og abonnementer',
    summary: 'Slik fyller Aegis ut pålogginger, lagrer kort og fanger opp abonnementer selv når appen er lukket.',
    readTime: '3 min',
    paragraphs: [
      'Aegis Vault-utvidelsen fungerer i Opera GX, Chrome, Brave, Edge og Firefox uten skytjenester og kommuniserer kun lokalt via 127.0.0.1.',
      'På innloggings- og betalingssider foreslår den lagrede kontoer og kort rett under feltet og tilbyr lagring av nye pålogginger, kort og abonnementer.',
      offlineAccess.no,
    ],
  },
  sv: {
    slug: 'browser-extension-autofill',
    title: 'Offline-webbläsartillägg: Autofyll, kort och prenumerationer',
    summary: 'Hur Aegis fyller i inloggningar, sparar betalkort och känner igen prenumerationer även när appen är stängd.',
    readTime: '3 min',
    paragraphs: [
      'Aegis Vault-tillägget fungerar i Opera GX, Chrome, Brave, Edge och Firefox helt utan moln och kommunicerar bara lokalt via 127.0.0.1.',
      'På inloggnings- och betalningssidor föreslår det sparade konton och kort direkt under fältet och kan spara nya inloggningar, kort och prenumerationer.',
      offlineAccess.sv,
    ],
  },
  fi: {
    slug: 'browser-extension-autofill',
    title: 'Offline-selainlaajennus: Automaattinen täyttö, kortit ja tilaukset',
    summary: 'Näin Aegis täyttää kirjautumiset, tallentaa kortit ja tunnistaa tilaukset myös työpöytäsovelluksen ollessa suljettuna.',
    readTime: '3 min',
    paragraphs: [
      'Aegis Vault -laajennus toimii Opera GX-, Chrome-, Brave-, Edge- ja Firefox-selaimissa ilman pilveä ja käyttää vain paikallista 127.0.0.1-yhteyttä.',
      'Kirjautumis- ja maksusivuilla se ehdottaa tallennettuja tilejä ja kortteja suoraan kentän alla sekä tallentaa uudet tunnukset, kortit ja tilaukset.',
      offlineAccess.fi,
    ],
  },
  nl: {
    slug: 'browser-extension-autofill',
    title: 'Offline browserextensie: automatisch invullen, kaarten & abonnementen',
    summary: 'Hoe Aegis logins invult, betaalkaarten opslaat en abonnementen herkent zonder cloud of achtergrondproces.',
    readTime: '3 min',
    paragraphs: [
      'De Aegis Vault-extensie werkt in Opera GX, Chrome, Brave, Edge en Firefox zonder cloud en praat uitsluitend lokaal via 127.0.0.1.',
      'Op inlog- en betaalpagina’s toont Aegis opgeslagen accounts en kaarten direct onder het veld en biedt het aan nieuwe logins, kaarten en abonnementen op te slaan.',
      offlineAccess.nl,
    ],
  },
  pl: {
    slug: 'browser-extension-autofill',
    title: 'Rozszerzenie offline: autouzupełnianie, karty i subskrypcje',
    summary: 'Jak Aegis uzupełnia loginy, zapisuje karty i wykrywa subskrypcje nawet przy zamkniętej aplikacji.',
    readTime: '3 min',
    paragraphs: [
      'Rozszerzenie Aegis Vault działa w Opera GX, Chrome, Brave, Edge i Firefox bez żadnej chmury, łącząc się lokalnie wyłącznie przez 127.0.0.1.',
      'Na stronach logowania i płatności podpowiada zapisane konta i karty bezpośrednio pod polem oraz pozwala zapisać nowe loginy, karty i subskrypcje.',
      offlineAccess.pl,
    ],
  },
  id: {
    slug: 'browser-extension-autofill',
    title: 'Ekstensi Browser Offline: Isi Otomatis, Kartu & Langganan',
    summary: 'Cara Aegis mengisi login, menyimpan kartu, mendeteksi langganan, dan tetap bekerja saat aplikasi desktop ditutup.',
    readTime: '3 mnt',
    paragraphs: [
      'Ekstensi Aegis Vault berjalan di Opera GX, Chrome, Brave, Edge, dan Firefox tanpa server cloud dan hanya berkomunikasi lokal melalui 127.0.0.1.',
      'Di halaman login atau pembayaran, Aegis menampilkan akun dan kartu tersimpan tepat di bawah kolom input serta menawarkan penyimpanan login, kartu, dan langganan baru.',
      offlineAccess.id,
    ],
  },
  uk: {
    slug: 'browser-extension-autofill',
    title: 'Офлайн-розширення: автозаповнення, картки та підписки',
    summary: 'Як Aegis заповнює паролі, зберігає картки, розпізнає підписки та працює навіть із закритим додатком.',
    readTime: '3 хв',
    paragraphs: [
      'Розширення Aegis Vault працює в Opera GX, Chrome, Brave, Edge і Firefox без хмарних серверів — лише локально через 127.0.0.1.',
      'На сторінках входу та оплати воно підказує збережені акаунти й картки під полем вводу та дозволяє зберегти нові логіни, картки й підписки.',
      offlineAccess.uk,
    ],
  },
  fil: {
    slug: 'browser-extension-autofill',
    title: 'Offline Browser Extension: Autofill, Mga Card at Subscription',
    summary: 'Paano pinupunan ng Aegis ang mga login, card, at subscription kahit nakasara ang desktop app.',
    readTime: '3 min',
    paragraphs: [
      'Gumagana ang Aegis Vault browser extension sa Opera GX, Chrome, Brave, Edge, at Firefox nang walang cloud server at lokal lang nakikipag-ugnayan sa 127.0.0.1.',
      'Sa mga login o checkout page, ipinapakita nito ang mga naka-save na account at card sa ilalim ng field at nag-aalok na i-save ang bagong login, card, o subscription.',
      offlineAccess.fil,
    ],
  },
  cs: {
    slug: 'browser-extension-autofill',
    title: 'Offline rozšíření prohlížeče: automatické vyplňování, karty a předplatná',
    summary: 'Jak Aegis vyplňuje přihlášení, ukládá platební karty, rozpoznává předplatná a funguje i při zavřené desktopové aplikaci.',
    readTime: '3 min',
    paragraphs: [
      'Rozšíření Aegis Vault funguje v Opera GX, Chrome, Brave, Edge a Firefox bez cloudových serverů. Po jednorázovém spárování pomocí lokálního tokenu komunikuje výhradně přes 127.0.0.1.',
      'Na přihlašovacích nebo platebních stránkách navrhuje uložené účty a karty přímo pod polem a nabízí uložení nových přihlášení, karet či předplatných i po přesměrováních 2FA.',
      offlineAccess.cs,
    ],
  },
  hu: {
    slug: 'browser-extension-autofill',
    title: 'Offline böngészőbővítmény: automatikus kitöltés, kártyák és előfizetések',
    summary: 'Hogyan tölti ki az Aegis a belépéseket, menti a kártyákat és előfizetéseket, és működik tovább az asztali alkalmazás bezárása után is.',
    readTime: '3 perc',
    paragraphs: [
      'Az Aegis Vault bővítmény Opera GX, Chrome, Brave, Edge és Firefox böngészőkben működik felhőszerver nélkül. Egyszeri helyi párosítás után kizárólag a 127.0.0.1 címen kommunikál.',
      'Bejelentkezési és fizetési oldalakon közvetlenül a mező alatt ajánlja fel a mentett fiókokat és kártyákat, és automatikusan felajánlja az új belépések, kártyák és előfizetések mentését 2FA átirányítások esetén is.',
      offlineAccess.hu,
    ],
  },
  et: {
    slug: 'browser-extension-autofill',
    title: 'Võrguühenduseta brauserilaiendus: automaatne täitmine, kaardid ja tellimused',
    summary: 'Kuidas Aegis täidab sisselogimisi, salvestab maksekaarte, tuvastab tellimusi ja töötab edasi ka suletud töölauarakendusega.',
    readTime: '3 min',
    paragraphs: [
      'Aegis Vaulti brauserilaiendus töötab Opera GX, Chrome’i, Brave’i, Edge’i ja Firefoxiga ilma pilveserveriteta ning suhtleb pärast ühekordset sidumist ainult aadressil 127.0.0.1.',
      'Sisselogimis- ja makselehtedel soovitab see salvestatud kontosid ja kaarte otse sisestusvälja all ning pakub uute sisselogimiste, kaartide ja tellimuste salvestamist ka 2FA suunamiste järel.',
      offlineAccess.et,
    ],
  },
  bg: {
    slug: 'browser-extension-autofill',
    title: 'Офлайн разширение за браузър: автопопълване, карти и абонаменти',
    summary: 'Как Aegis попълва пароли, запазва карти, разпознава абонаменти и продължава да работи при затворено настолно приложение.',
    readTime: '3 мин',
    paragraphs: [
      'Разширението Aegis Vault работи в Opera GX, Chrome, Brave, Edge и Firefox без облачни сървъри — след еднократно сдвояване комуникира само локално през 127.0.0.1.',
      'На страници за вход и плащане предлага запазени акаунти и карти точно под полето и автоматично предлага запис на нови пароли, карти и абонаменти дори след 2FA пренасочвания.',
      offlineAccess.bg,
    ],
  },
  th: {
    slug: 'browser-extension-autofill',
    title: 'ส่วนขยายเบราว์เซอร์ออฟไลน์: กรอกอัตโนมัติ บัตร และการสมัครสมาชิก',
    summary: 'วิธีที่ Aegis กรอกข้อมูลเข้าสู่ระบบ บันทึกบัตร ตรวจจับการสมัครสมาชิก และทำงานต่อเนื่องแม้ปิดแอปเดสก์ท็อปแล้ว',
    readTime: '3 นาที',
    paragraphs: [
      'ส่วนขยาย Aegis Vault ทำงานบน Opera GX, Chrome, Brave, Edge และ Firefox โดยไม่ใช้เซิร์ฟเวอร์คลาวด์ หลังจับคู่ด้วยโทเค็นบนเครื่องครั้งเดียว จะสื่อสารผ่าน 127.0.0.1 เท่านั้น',
      'ในหน้าเข้าสู่ระบบหรือชำระเงิน Aegis จะแนะนำบัญชีและบัตรที่บันทึกไว้ใต้ช่องกรอกทันที พร้อมแจ้งเตือนให้บันทึกบัญชี บัตร หรือการสมัครสมาชิกใหม่แม้ผ่านการเปลี่ยนหน้า 2FA',
      offlineAccess.th,
    ],
  },
  vi: {
    slug: 'browser-extension-autofill',
    title: 'Tiện ích trình duyệt ngoại tuyến: Tự động điền, thẻ & gói đăng ký',
    summary: 'Cách Aegis điền đăng nhập, lưu thẻ thanh toán, nhận diện gói đăng ký và vẫn hoạt động khi đã đóng ứng dụng máy tính.',
    readTime: '3 phút',
    paragraphs: [
      'Tiện ích Aegis Vault chạy trên Opera GX, Chrome, Brave, Edge và Firefox mà không dùng máy chủ đám mây. Sau một lần ghép nối bằng mã cục bộ, tiện ích chỉ giao tiếp qua 127.0.0.1.',
      'Trên trang đăng nhập hoặc thanh toán, Aegis gợi ý tài khoản và thẻ đã lưu ngay dưới ô nhập và đề xuất lưu đăng nhập, thẻ hay gói đăng ký mới kể cả sau khi chuyển hướng 2FA.',
      offlineAccess.vi,
    ],
  },
  sr: {
    slug: 'browser-extension-autofill',
    title: 'Офлајн додатак за прегледач: аутоматско попуњавање, картице и претплате',
    summary: 'Како Aegis попуњава пријаве, чува картице, препознаје претплате и наставља да ради и када је десктоп апликација затворена.',
    readTime: '3 мин',
    paragraphs: [
      'Додатак Aegis Vault ради у Opera GX, Chrome, Brave, Edge и Firefox прегледачима без облачних сервера. Након једнократног упаривања локалним токеном комуницира искључиво преко 127.0.0.1.',
      'На страницама за пријаву и плаћање предлаже сачуване налоге и картице одмах испод поља и нуди чување нових пријава, картица и претплата чак и после 2FA преусмеравања.',
      offlineAccess.sr,
    ],
  },
  bs: {
    slug: 'browser-extension-autofill',
    title: 'Offline dodatak za preglednik: automatsko popunjavanje, kartice i pretplate',
    summary: 'Kako Aegis popunjava prijave, sprema kartice, prepoznaje pretplate i nastavlja raditi čak i kad je desktop aplikacija zatvorena.',
    readTime: '3 min',
    paragraphs: [
      'Dodatak Aegis Vault radi na Opera GX, Chrome, Brave, Edge i Firefox preglednicima bez cloud servera. Nakon jednokratnog uparivanja lokalnim tokenom komunicira isključivo putem 127.0.0.1.',
      'Na stranicama za prijavu i plaćanje predlaže spremljene račune i kartice ispod polja za unos te nudi spremanje novih prijava, kartica i pretplata čak i nakon 2FA preusmjeravanja.',
      offlineAccess.bs,
    ],
  },
  hr: {
    slug: 'browser-extension-autofill',
    title: 'Izvanmrežno proširenje preglednika: automatsko popunjavanje, kartice i pretplate',
    summary: 'Kako Aegis popunjava prijave, sprema kartice, prepoznaje pretplate i nastavlja raditi čak i kada je aplikacija za računalo zatvorena.',
    readTime: '3 min',
    paragraphs: [
      'Proširenje Aegis Vault radi na preglednicima Opera GX, Chrome, Brave, Edge i Firefox bez poslužitelja u oblaku. Nakon jednokratnog uparivanja lokalnim tokenom komunicira samo putem 127.0.0.1.',
      'Na stranicama za prijavu i plaćanje predlaže spremljene račune i kartice ispod polja za unos te nudi spremanje novih prijava, kartica i pretplata čak i nakon 2FA preusmjeravanja.',
      offlineAccess.hr,
    ],
  },
  ro: {
    slug: 'browser-extension-autofill',
    title: 'Extensie offline pentru browser: completare automată, carduri și abonamente',
    summary: 'Cum completează Aegis autentificările, salvează cardurile, detectează abonamentele și continuă să funcționeze cu aplicația desktop închisă.',
    readTime: '3 min',
    paragraphs: [
      'Extensia Aegis Vault funcționează pe Opera GX, Chrome, Brave, Edge și Firefox fără niciun server cloud. După asocierea locală unică, comunică strict prin 127.0.0.1.',
      'Pe paginile de autentificare sau plată sugerează conturile și cardurile salvate sub câmpul de introducere și oferă salvarea noilor conturi, carduri și abonamente chiar și după redirecționări 2FA.',
      offlineAccess.ro,
    ],
  },
  az: {
    slug: 'browser-extension-autofill',
    title: 'Oflayn brauzer genişləndirməsi: avtomatik doldurma, kartlar və abunəliklər',
    summary: 'Aegis-in girişləri necə doldurduğu, kart və abunəlikləri necə saxladığı və masaüstü tətbiq bağlı olduqda belə işləməsi.',
    readTime: '3 dəq',
    paragraphs: [
      'Aegis Vault brauzer genişləndirməsi Opera GX, Chrome, Brave, Edge və Firefox-da heç bir bulud serverinə qoşulmadan, bir dəfəlik yerli qoşulmadan sonra yalnız 127.0.0.1 üzərindən işləyir.',
      'Giriş və ödəniş səhifələrində saxlanılmış hesab və kartları birbaşa xananın altında təklif edir, yeni giriş, kart və abunəlikləri hətta 2FA yönləndirmələrindən sonra da saxlamağı təklif edir.',
      offlineAccess.az,
    ],
  },
  sw: {
    slug: 'browser-extension-autofill',
    title: 'Kiendelezi cha Kivinjari Bila Mtandao: Kujaza Kiotomatiki, Kadi na Usajili',
    summary: 'Jinsi Aegis inavyojaza nywila, kuhifadhi kadi, kutambua usajili, na kuendelea kufanya kazi hata programu ya kompyuta ikiwa imefungwa.',
    readTime: 'Dakika 3',
    paragraphs: [
      'Kiendelezi cha Aegis Vault hufanya kazi kwenye Opera GX, Chrome, Brave, Edge, na Firefox bila seva yoyote ya wingu. Baada ya kuoanishwa mara moja kwa tokeni ya ndani, huwasiliana kupitia 127.0.0.1 pekee.',
      'Kwenye kurasa za kuingia au malipo, hupendekeza akaunti na kadi zilizohifadhiwa chini ya kisanduku na kukuuliza uhifadhi nywila, kadi, au usajili mpya hata baada ya uelekezaji wa 2FA.',
      offlineAccess.sw,
    ],
  },
};

export function getExtensionGuide(lang: string): SecurityGuide {
  const base = EXTENSION_GUIDE_BY_LANG[lang] ?? EN_EXT_GUIDE;
  const steps = ALL_EXT_STEPS[lang];
  if (steps) {
    const offlineNote = offlineAccess[lang as keyof typeof offlineAccess] ?? offlineAccess.en;
    return { ...base, paragraphs: [...steps, offlineNote] };
  }
  return base;
}
