import { offlineAccess } from './offline-access';

const summaries = {
  "en": [
    "Product privacy policy",
    "Aegis stores your local profile and encrypted entries on this device until you delete them. Remove backups, exports, recovery kits and browser data separately. The optional extension uses a local pairing token."
  ],
  "tr": [
    "Ürün gizlilik politikası",
    "Aegis yerel profilini ve şifreli kayıtlarını sen silene kadar cihazında tutar. Yedekleri, dışa aktarılan dosyaları, kurtarma kartlarını ve tarayıcı verilerini ayrıca silmen gerekir. İsteğe bağlı eklenti yerel bir eşleştirme anahtarı kullanır."
  ],
  "de": [
    "Datenschutz für das Produkt",
    "Profil und verschlüsselte Einträge bleiben bis zum Löschen auf dem Gerät. Backups, Exporte, Wiederherstellungskarten und Browserdaten sind separat zu löschen. Die optionale Erweiterung nutzt ein lokales Kopplungstoken."
  ],
  "es": [
    "Política de privacidad del producto",
    "El perfil y los registros cifrados permanecen en el dispositivo hasta que los borres. Elimina por separado copias, exportaciones, claves de recuperación y datos del navegador. La extensión opcional usa un token local de vinculación."
  ],
  "fr": [
    "Politique de confidentialité du produit",
    "Le profil et les entrées chiffrées restent sur l’appareil jusqu’à leur suppression. Supprimez séparément les sauvegardes, exports, clés de récupération et données du navigateur. L’extension facultative utilise un jeton d’association local."
  ],
  "it": [
    "Informativa sulla privacy del prodotto",
    "Il profilo e le voci cifrate restano sul dispositivo finché non li elimini. Rimuovi separatamente backup, esportazioni, chiavi di recupero e dati del browser. L’estensione facoltativa usa un token di associazione locale."
  ],
  "pt": [
    "Política de privacidade do produto",
    "O perfil e os registros criptografados ficam no dispositivo até serem excluídos. Exclua separadamente backups, exportações, chaves de recuperação e dados do navegador. A extensão opcional usa um token de pareamento local."
  ],
  "ru": [
    "Политика конфиденциальности продукта",
    "Профиль и зашифрованные записи остаются на устройстве до удаления. Отдельно удалите резервные копии, экспортированные файлы, ключи восстановления и данные браузера. Расширение использует локальный токен сопряжения."
  ],
  "zh": [
    "产品隐私政策",
    "本地个人资料和加密记录会保留在设备上，直到您删除它们。请另行删除备份、导出文件、恢复密钥和浏览器数据。可选扩展使用本地配对令牌。"
  ],
  "hi": [
    "उत्पाद की गोपनीयता नीति",
    "प्रोफ़ाइल और एन्क्रिप्ट किए गए रिकॉर्ड आपके हटाने तक डिवाइस पर रहते हैं। बैकअप, निर्यात की गई फ़ाइलें, रिकवरी कुंजियाँ और ब्राउज़र डेटा अलग से हटाएँ। वैकल्पिक एक्सटेंशन स्थानीय पेयरिंग टोकन का उपयोग करता है।"
  ],
  "ko": [
    "제품 개인정보 처리방침",
    "프로필과 암호화된 항목은 삭제할 때까지 기기에 남습니다. 백업, 내보낸 파일, 복구 키, 브라우저 데이터는 별도로 삭제하세요. 선택 사항인 확장 프로그램은 로컬 페어링 토큰을 사용합니다."
  ],
  "ja": [
    "製品のプライバシーポリシー",
    "プロフィールと暗号化された項目は削除するまで端末に残ります。バックアップ、書き出したファイル、復旧キー、ブラウザーのデータは個別に削除してください。任意の拡張機能はローカルのペアリングトークンを使います。"
  ],
  "ar": [
    "سياسة خصوصية المنتج",
    "يبقى الملف الشخصي والسجلات المشفّرة على جهازك حتى تحذفها. احذف النسخ الاحتياطية والملفات المصدّرة ومفاتيح الاسترداد وبيانات المتصفح بشكل منفصل. تستخدم الإضافة الاختيارية رمز اقتران محليًا."
  ],
  "fa": [
    "سیاست حریم خصوصی محصول",
    "نمایه و داده‌های رمزگذاری‌شده تا زمان حذف در دستگاه می‌مانند. نسخه‌های پشتیبان، فایل‌های خروجی، کلیدهای بازیابی و داده‌های مرورگر را جداگانه حذف کنید. افزونهٔ اختیاری از توکن جفت‌سازی محلی استفاده می‌کند."
  ],
  "el": [
    "Πολιτική απορρήτου προϊόντος",
    "Το προφίλ και οι κρυπτογραφημένες εγγραφές παραμένουν στη συσκευή μέχρι να διαγραφούν. Διαγράψτε χωριστά αντίγραφα, εξαγωγές, κλειδιά ανάκτησης και δεδομένα περιήγησης. Η επέκταση χρησιμοποιεί τοπικό διακριτικό σύζευξης."
  ],
  "he": [
    "מדיניות פרטיות המוצר",
    "הפרופיל והרשומות המוצפנות נשארים במכשיר עד למחיקה. יש למחוק בנפרד גיבויים, קבצים שיוצאו, מפתחות שחזור ונתוני דפדפן. התוסף האופציונלי משתמש באסימון צימוד מקומי."
  ],
  "da": [
    "Produktets privatlivspolitik",
    "Profilen og krypterede poster bliver på enheden, indtil du sletter dem. Slet sikkerhedskopier, eksporter, gendannelsesnøgler og browserdata separat. Udvidelsen bruger et lokalt parringstoken."
  ],
  "no": [
    "Personvernerklæring for produktet",
    "Profilen og krypterte oppføringer blir på enheten til du sletter dem. Slett sikkerhetskopier, eksporterte filer, gjenopprettingsnøkler og nettleserdata separat. Utvidelsen bruker et lokalt paringstoken."
  ],
  "sv": [
    "Produktens integritetspolicy",
    "Profilen och krypterade poster finns kvar på enheten tills du tar bort dem. Radera säkerhetskopior, exporter, återställningsnycklar och webbläsardata separat. Tillägget använder en lokal parkopplingskod."
  ],
  "fi": [
    "Tuotteen tietosuojakäytäntö",
    "Profiili ja salatut tiedot säilyvät laitteella, kunnes poistat ne. Poista varmuuskopiot, viedyt tiedostot, palautusavaimet ja selaintiedot erikseen. Laajennus käyttää paikallista pariliitostunnusta."
  ],
  "nl": [
    "Privacybeleid voor het product",
    "Het profiel en versleutelde gegevens blijven op het apparaat tot je ze verwijdert. Verwijder back-ups, exports, herstelsleutels en browsergegevens apart. De extensie gebruikt een lokaal koppelingstoken."
  ],
  "pl": [
    "Polityka prywatności produktu",
    "Profil i zaszyfrowane wpisy pozostają na urządzeniu do usunięcia. Oddzielnie usuń kopie zapasowe, eksporty, klucze odzyskiwania i dane przeglądarki. Rozszerzenie używa lokalnego tokenu parowania."
  ],
  "id": [
    "Kebijakan privasi produk",
    "Profil dan entri terenkripsi tetap di perangkat hingga dihapus. Hapus cadangan, hasil ekspor, kunci pemulihan, dan data peramban secara terpisah. Ekstensi memakai token pemasangan lokal."
  ],
  "uk": [
    "Політика конфіденційності продукту",
    "Профіль і зашифровані записи залишаються на пристрої до видалення. Окремо видаліть резервні копії, експортовані файли, ключі відновлення та дані браузера. Розширення використовує локальний маркер сполучення."
  ],
  "fil": [
    "Patakaran sa privacy ng produkto",
    "Nananatili sa device ang profile at mga naka-encrypt na tala hanggang burahin mo ang mga ito. Hiwalay na burahin ang mga backup, na-export na file, recovery key at data ng browser. Lokal ang token sa pagpapares ng extension."
  ],
  "cs": [
    "Zásady ochrany soukromí produktu",
    "Profil a šifrované záznamy zůstanou v zařízení až do smazání. Zálohy, exporty, klíče pro obnovení a data prohlížeče smažte zvlášť. Rozšíření používá místní párovací token."
  ],
  "hu": [
    "A termék adatvédelmi tájékoztatója",
    "A profil és a titkosított bejegyzések törlésig az eszközön maradnak. A biztonsági másolatokat, exportokat, helyreállítási kulcsokat és böngészőadatokat külön töröld. A bővítmény helyi párosítási tokent használ."
  ],
  "et": [
    "Toote privaatsuspoliitika",
    "Profiil ja krüptitud kirjed jäävad seadmesse kustutamiseni. Kustuta varukoopiad, eksporditud failid, taastevõtmed ja brauseriandmed eraldi. Laiendus kasutab kohalikku sidumisluba."
  ],
  "bg": [
    "Политика за поверителност на продукта",
    "Профилът и шифрованите записи остават на устройството до изтриване. Изтрийте отделно резервните копия, експортираните файлове, ключовете за възстановяване и данните на браузъра. Разширението използва локален токен за сдвояване."
  ],
  "th": [
    "นโยบายความเป็นส่วนตัวของผลิตภัณฑ์",
    "โปรไฟล์และรายการที่เข้ารหัสจะอยู่ในอุปกรณ์จนกว่าคุณจะลบ โปรดลบข้อมูลสำรอง ไฟล์ที่ส่งออก กุญแจกู้คืน และข้อมูลเบราว์เซอร์แยกต่างหาก ส่วนขยายใช้โทเค็นจับคู่ในเครื่อง"
  ],
  "vi": [
    "Chính sách quyền riêng tư của sản phẩm",
    "Hồ sơ và các mục mã hóa vẫn trên thiết bị cho đến khi bạn xóa. Hãy xóa riêng bản sao lưu, tệp xuất, khóa khôi phục và dữ liệu trình duyệt. Tiện ích sử dụng mã ghép nối cục bộ."
  ],
  "sr": [
    "Политика приватности производа",
    "Профил и шифровани записи остају на уређају до брисања. Посебно обришите резервне копије, извезене датотеке, кључеве за опоравак и податке прегледача. Додатак користи локални токен за упаривање."
  ],
  "bs": [
    "Pravila privatnosti proizvoda",
    "Profil i šifrirani zapisi ostaju na uređaju dok ih ne izbrišete. Zasebno izbrišite sigurnosne kopije, izvezene datoteke, ključeve za oporavak i podatke preglednika. Dodatak koristi lokalni token za uparivanje."
  ],
  "hr": [
    "Pravila privatnosti proizvoda",
    "Profil i šifrirani zapisi ostaju na uređaju do brisanja. Zasebno izbrišite sigurnosne kopije, izvezene datoteke, ključeve za oporavak i podatke preglednika. Proširenje koristi lokalni token za uparivanje."
  ],
  "ro": [
    "Politica de confidențialitate a produsului",
    "Profilul și înregistrările criptate rămân pe dispozitiv până la ștergere. Șterge separat copiile de rezervă, exporturile, cheile de recuperare și datele browserului. Extensia folosește un token local de asociere."
  ],
  "az": [
    "Məhsulun məxfilik siyasəti",
    "Profil və şifrələnmiş qeydlər silinənədək cihazda qalır. Ehtiyat nüsxələri, ixrac fayllarını, bərpa açarlarını və brauzer məlumatlarını ayrıca silin. Genişləndirmə yerli qoşulma tokenindən istifadə edir."
  ],
  "sw": [
    "Sera ya faragha ya bidhaa",
    "Wasifu na rekodi zilizosimbwa hubaki kwenye kifaa hadi uzifute. Futa nakala rudufu, faili zilizohamishwa, funguo za urejeshaji na data ya kivinjari kando. Kiendelezi hutumia tokeni ya ndani ya kuoanisha."
  ]
} as const;

export function productPrivacy(lang: string) {
  const key = Object.hasOwn(summaries, lang) ? lang as keyof typeof summaries : 'en';
  const [title, summary] = summaries[key];
  return { title, summary, offline: offlineAccess[key] };
}
