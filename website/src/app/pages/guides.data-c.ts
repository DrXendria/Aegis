import type { SecurityGuide } from './guides.data-a';

export const GUIDES_C: Record<string, SecurityGuide[]> = {
  cs: [
    {
      slug: 'zero-knowledge-encryption',
      title: 'Jak AES-256-GCM a PBKDF2 s 600 000 koly chrání váš trezor',
      summary: 'Jasný pohled na odvození klíče, náhodné inicializační vektory (IV) a autentizované šifrování v Aegis Vault.',
      readTime: '4 min čtení',
      paragraphs: [
        'Aegis Vault odvozuje 256bitový AES klíč z vašeho Hlavního hesla pomocí PBKDF2-HMAC-SHA256 se 600 000 iteracemi, což výrazně zpomaluje offline útoky hrubou silou.',
        'Každý záznam v trezoru — včetně názvu webu, uživatelského jména, hesla, údajů o kartě a poznámek — je šifrován pomocí AES-256-GCM s čerstvým 96bitovým náhodným inicializačním vektorem (IV).',
        'Protože GCM poskytuje autentizované šifrování, jakýkoli zásah či poškození je okamžitě odhaleno a vestavěná kontrola klíče odmítne nesprávné Hlavní heslo hned při odemykání.',
      ],
    },
    {
      slug: 'migrate-from-chrome',
      title: 'Jak přesunout hesla z Chrome, Bitwardenu nebo LastPassu do offline trezoru',
      summary: 'Návod krok za krokem, jak exportovat hesla z prohlížeče a uzamknout je v místním šifrovaném souboru .aegis.',
      readTime: '3 min čtení',
      paragraphs: [
        'Hesla uložená v prohlížeči jsou pohodlná, ale profily prohlížečů bývají častým cílem infostealerů. Přesun přihlášení do místního trezoru chráněného Hlavním heslem snižuje riziko.',
        'V Chrome otevřete chrome://password-manager/settings a exportujte hesla jako CSV. V Bitwardenu nebo LastPassu otevřete Nastavení a zvolte Exportovat trezor (CSV nebo JSON).',
        'Otevřete Aegis Vault, přejděte do Správy dat, klikněte na Importovat data a vyberte exportovaný soubor. Po importu dočasný nešifrovaný CSV soubor trvale smažte.',
      ],
    },
    {
      slug: 'local-first-vs-cloud',
      title: 'Lokální (Local-First) vs. cloudové správce hesel',
      summary: 'Srovnání pohodlí cloudu oproti nulovému vystavení serveru, atomickým zálohám a synchronizaci pod vaší kontrolou.',
      readTime: '4 min čtení',
      paragraphs: [
        'Cloudoví správci hesel usnadňují synchronizaci mezi zařízeními, ale vytvářejí centralizované cíle a přinášejí rizika špatně nastavených oprávnění, výpadků nebo závislosti na předplatném.',
        'Lokální trezor uchovává váš šifrovaný soubor .aegis výhradně na vašem zařízení. Žádný vzdálený server nemůže být třetí stranou testován, omezen ani smazán.',
        'S atomickým ukládáním (.tmp + .bak) a automatickými 14denními šifrovanými zálohami v Documents/Aegis-Backups zůstáváte v bezpečí — a šifrovaný soubor si můžete kdykoli sami synchronizovat přes Syncthing nebo Drive.',
      ],
    },
  ],
  hu: [
    {
      slug: 'zero-knowledge-encryption',
      title: 'Hogyan védi az AES-256-GCM és a 600 000 körös PBKDF2 a széfedet',
      summary: 'Áttekintés a kulcsszármaztatásról, a véletlen inicializációs vektorokról (IV) és a hitelesített titkosításról az Aegis Vaultban.',
      readTime: '4 perc olvasás',
      paragraphs: [
        'Az Aegis Vault 600 000 iterációs PBKDF2-HMAC-SHA256 segítségével származtat 256 bites AES-kulcsot a Mesterjelszavadból, drasztikusan lelassítva az offline brute-force próbálkozásokat.',
        'A széf minden bejegyzése — az oldal neve, felhasználónév, jelszó, kártyaadatok és jegyzetek — AES-256-GCM titkosítást kap egy minden alkalommal friss, 96 bites véletlen IV-vel.',
        'Mivel a GCM hitelesített titkosítás, minden manipuláció vagy sérülés azonnal észlelhető, a beépített kulcsellenőrzés pedig már feloldáskor elutasítja a hibás Mesterjelszót.',
      ],
    },
    {
      slug: 'migrate-from-chrome',
      title: 'Jelszavak átköltöztetése Chrome-ból, Bitwardenből vagy LastPassból offline széfbe',
      summary: 'Lépésről lépésre útmutató a böngészőben mentett jelszavak exportálásához és helyi .aegis széfbe zárásához.',
      readTime: '3 perc olvasás',
      paragraphs: [
        'A böngészőben tárolt jelszavak kényelmesek, de a böngészőprofilok az adatlopó kártevők gyakori célpontjai. A belépések Mesterjelszóval védett helyi széfbe költöztetése csökkenti a kitettséget.',
        'Chrome-ban nyisd meg a chrome://password-manager/settings oldalt, és exportáld a jelszavakat CSV-be. Bitwardenben vagy LastPassban a Beállításokban válaszd a Széf exportálása (CSV vagy JSON) opciót.',
        'Nyisd meg az Aegis Vaultot, lépj az Adatkezelés menübe, kattints az Adatok importálása gombra, és válaszd ki a fájlt. Importálás után véglegesen töröld az ideiglenes, titkosítatlan CSV fájlt.',
      ],
    },
    {
      slug: 'local-first-vs-cloud',
      title: 'Helyi (Local-First) vs. felhős jelszókezelők',
      summary: 'A felhős kényelem összevetése a nulla szerverkitettséggel, atomikus mentésekkel és saját kézben tartott szinkronizálással.',
      readTime: '4 perc olvasás',
      paragraphs: [
        'A felhős jelszókezelők megkönnyítik a többeszközös szinkronizálást, viszont központosított célpontot teremtenek, és hibás jogosultságok, leállások vagy előfizetési kényszer kockázatával járnak.',
        'Egy helyi széf kizárólag a saját gépeden tartja a titkosított .aegis fájlt. Egyetlen külső szervert sem tud harmadik fél feltérképezni, korlátozni vagy törölni.',
        'Az atomikus mentésekkel (.tmp + .bak) és a Documents/Aegis-Backups mappába készülő 14 napos titkosított biztonsági mentésekkel védve maradsz — a titkosított fájlt pedig tetszés szerint szinkronizálhatod Syncthinggel vagy Drive-val.',
      ],
    },
  ],
  et: [
    {
      slug: 'zero-knowledge-encryption',
      title: 'Kuidas AES-256-GCM ja 600 000 vooruga PBKDF2 sinu hoidlat kaitsevad',
      summary: 'Selge ülevaade võtme tuletamisest, juhuslikest initsialiseerimisvektoritest (IV) ja autentitud krüpteerimisest Aegis Vaultis.',
      readTime: '4 min lugemist',
      paragraphs: [
        'Aegis Vault tuletab sinu peaparoolist 256-bitise AES-võtme PBKDF2-HMAC-SHA256 abil 600 000 iteratsiooniga, mis aeglustab võrguühenduseta jõurünnakuid märgatavalt.',
        'Iga hoidla kirje — sealhulgas saidi nimi, kasutajanimi, parool, kaardiandmed ja märkmed — krüpteeritakse AES-256-GCM-iga, kasutades värsket 96-bitist juhuslikku IV-d.',
        'Kuna GCM on autentitud krüpteerimine, tuvastatakse igasugune muutmine või rikkumine kohe ning sisseehitatud võtmekontroll lükkab vale peaparooli tagasi juba avamisel.',
      ],
    },
    {
      slug: 'migrate-from-chrome',
      title: 'Kuidas viia paroolid Chrome’ist, Bitwardenist või LastPassist võrguühenduseta hoidlasse',
      summary: 'Samm-sammuline juhend brauserisse salvestatud paroolide eksportimiseks ja kohalikku krüpteeritud .aegis faili lukustamiseks.',
      readTime: '3 min lugemist',
      paragraphs: [
        'Brauserisse salvestatud paroolid on mugavad, kuid brauseriprofiilid on infovaraste sage sihtmärk. Sisselogimiste viimine peaparooliga lukustatud kohalikku hoidlasse vähendab riski.',
        'Ava Chrome’is chrome://password-manager/settings ja ekspordi paroolid CSV-failina. Bitwardenis või LastPassis ava Seaded ja vali Hoidla eksport (CSV või JSON).',
        'Ava Aegis Vault, liigu Andmehalduse vaatesse, klõpsa Impordi andmed ja vali eksporditud fail. Pärast importimist kustuta ajutine krüpteerimata CSV-fail jäädavalt.',
      ],
    },
    {
      slug: 'local-first-vs-cloud',
      title: 'Kohalikud (Local-First) vs. pilvepõhised paroolihaldurid',
      summary: 'Pilvemugavuse võrdlus null-serveririski, atomaarsete varukoopiate ja kasutaja kontrollitava sünkroonimisega.',
      readTime: '4 min lugemist',
      paragraphs: [
        'Pilvepõhised paroolihaldurid muudavad mitme seadme sünkroonimise lihtsaks, kuid loovad keskseid sihtmärke ja toovad kaasa väärseadistuste, katkestuste või tellimussõltuvuse riski.',
        'Kohalik hoidla hoiab sinu krüpteeritud .aegis faili rangelt sinu arvutis. Ükski väline server ei ole kolmandate osapoolte rünnatav, piiratav ega kustutatav.',
        'Atomaarse salvestamise (.tmp + .bak) ja iga 14 päeva tagant kausta Documents/Aegis-Backups loodavate krüpteeritud varukoopiatega oled kaitstud — ning saad krüpteeritud faili soovi korral ise Syncthingi või Drive’iga sünkroonida.',
      ],
    },
  ],
  bg: [
    {
      slug: 'zero-knowledge-encryption',
      title: 'Как AES-256-GCM и PBKDF2 с 600 000 итерации защитават трезора ви',
      summary: 'Ясен поглед върху извеждането на ключове, случайните инициализиращи вектори (IV) и удостовереното криптиране в Aegis Vault.',
      readTime: '4 мин четене',
      paragraphs: [
        'Aegis Vault извежда 256-битов AES ключ от вашата Главна парола чрез PBKDF2-HMAC-SHA256 с 600 000 итерации, което драстично забавя офлайн атаките с груба сила.',
        'Всеки запис в трезора — включително име на сайт, потребителско име, парола, данни за карта и бележки — се криптира с AES-256-GCM и нов 96-битов случаен вектор (IV).',
        'Тъй като GCM осигурява удостоверено криптиране, всяка промяна или повреда се засича незабавно, а вградената проверка на ключа отхвърля грешната Главна парола още при отключване.',
      ],
    },
    {
      slug: 'migrate-from-chrome',
      title: 'Как да преместите пароли от Chrome, Bitwarden или LastPass в офлайн трезор',
      summary: 'Стъпка по стъпка инструкции за експортиране на пароли от браузъра и заключването им в локален криптиран .aegis файл.',
      readTime: '3 мин четене',
      paragraphs: [
        'Запазените в браузъра пароли са удобни, но профилите на браузъра са честа мишена за злонамерен софтуер. Преместването им в локален трезор с Главна парола намалява риска.',
        'В Chrome отворете chrome://password-manager/settings и експортирайте паролите като CSV. В Bitwarden или LastPass отворете Настройки и изберете Експорт на трезора (CSV или JSON).',
        'Отворете Aegis Vault, отидете в Управление на данни, натиснете Импортиране и изберете файла. След импорта изтрийте окончателно временния некриптиран CSV файл.',
      ],
    },
    {
      slug: 'local-first-vs-cloud',
      title: 'Локални (Local-First) срещу облачни мениджъри на пароли',
      summary: 'Сравнение между удобството на облака и нулевия сървърен риск, атомарните архиви и синхронизацията под ваш контрол.',
      readTime: '4 мин четене',
      paragraphs: [
        'Облачните мениджъри улесняват синхронизацията между устройства, но създават централизирани цели и рискове от грешни настройки, прекъсвания или обвързване с абонамент.',
        'Локалният трезор държи криптирания файл .aegis единствено на вашата машина. Никой отдалечен сървър не може да бъде сканиран, ограничаван или изтрит от трета страна.',
        'С атомарно записване (.tmp + .bak) и автоматични 14-дневни криптирани архиви в Documents/Aegis-Backups данните ви са защитени — и можете сами да синхронизирате криптирания файл чрез Syncthing или Drive.',
      ],
    },
  ],
  th: [
    {
      slug: 'zero-knowledge-encryption',
      title: 'AES-256-GCM และ PBKDF2 600,000 รอบ ปกป้องตู้นิรภัยของคุณอย่างไร',
      summary: 'เจาะลึกการแปลงคีย์ เวกเตอร์เริ่มต้นแบบสุ่ม (IV) และการเข้ารหัสแบบยืนยันความถูกต้องใน Aegis Vault',
      readTime: 'อ่าน 4 นาที',
      paragraphs: [
        'Aegis Vault สร้างคีย์ AES ขนาด 256 บิตจากรหัสผ่านหลักของคุณด้วย PBKDF2-HMAC-SHA256 จำนวน 600,000 รอบ ช่วยชะลอการโจมตีแบบบรูทฟอร์ซออฟไลน์ลงอย่างมาก',
        'ทุกรายการในตู้นิรภัย ทั้งชื่อเว็บไซต์ ชื่อผู้ใช้ รหัสผ่าน ข้อมูลบัตร และโน้ต จะถูกเข้ารหัสด้วย AES-256-GCM พร้อมค่า IV แบบสุ่มขนาด 96 บิตที่สร้างใหม่ทุกครั้ง',
        'เนื่องจาก GCM เป็นการเข้ารหัสแบบยืนยันความถูกต้อง การแก้ไขหรือความเสียหายใดๆ จะถูกตรวจพบทันที และระบบตรวจสอบคีย์ในตัวจะปฏิเสธรหัสผ่านหลักที่ผิดตั้งแต่ตอนปลดล็อก',
      ],
    },
    {
      slug: 'migrate-from-chrome',
      title: 'วิธีย้ายรหัสผ่านจาก Chrome, Bitwarden หรือ LastPass ไปยังตู้นิรภัยออฟไลน์',
      summary: 'ขั้นตอนการส่งออกรหัสผ่านจากเบราว์เซอร์และนำมาเก็บไว้อย่างปลอดภัยในไฟล์ .aegis ที่เข้ารหัสบนเครื่อง',
      readTime: 'อ่าน 3 นาที',
      paragraphs: [
        'การบันทึกรหัสผ่านในเบราว์เซอร์นั้นสะดวก แต่โปรไฟล์เบราว์เซอร์มักตกเป็นเป้าหมายของมัลแวร์ขโมยข้อมูล การย้ายข้อมูลเข้าสู่ระบบไปยังตู้นิรภัยบนเครื่องที่ล็อกด้วยรหัสผ่านหลักช่วยลดความเสี่ยงได้มาก',
        'ใน Chrome ให้เปิด chrome://password-manager/settings แล้วส่งออกรหัสผ่านเป็นไฟล์ CSV ส่วนใน Bitwarden หรือ LastPass ให้เปิดการตั้งค่าแล้วเลือกส่งออกตู้นิรภัย (CSV หรือ JSON)',
        'เปิด Aegis Vault ไปที่เมนูจัดการข้อมูล คลิกนำเข้าข้อมูล แล้วเลือกไฟล์ที่ส่งออกมา เมื่อนำเข้าเสร็จแล้วให้ลบไฟล์ CSV ชั่วคราวที่ไม่ได้เข้ารหัสทิ้งอย่างถาวร',
      ],
    },
    {
      slug: 'local-first-vs-cloud',
      title: 'โปรแกรมจัดการรหัสผ่านแบบ Local-First เทียบกับแบบคลาวด์',
      summary: 'เปรียบเทียบความสะดวกของคลาวด์กับความปลอดภัยแบบไร้เซิร์ฟเวอร์ การสำรองข้อมูลแบบอะตอมมิก และการซิงก์ที่คุณควบคุมเอง',
      readTime: 'อ่าน 4 นาที',
      paragraphs: [
        'โปรแกรมจัดการรหัสผ่านบนคลาวด์ช่วยให้ซิงก์หลายอุปกรณ์ได้ง่าย แต่ก็สร้างเป้าหมายรวมศูนย์และเพิ่มความเสี่ยงจากการตั้งค่าสิทธิ์ผิดพลาด ระบบล่ม หรือการผูกมัดค่าสมาชิกรายเดือน',
        'ตู้นิรภัยแบบ Local-First เก็บไฟล์ .aegis ที่เข้ารหัสไว้บนเครื่องของคุณเท่านั้น ไม่มีเซิร์ฟเวอร์ภายนอกให้บุคคลที่สามโจมตี จำกัดการใช้งาน หรือลบข้อมูลได้',
        'ด้วยการบันทึกแบบอะตอมมิก (.tmp + .bak) และการสำรองข้อมูลเข้ารหัสอัตโนมัติทุก 14 วันใน Documents/Aegis-Backups ข้อมูลของคุณจึงปลอดภัย และคุณยังซิงก์ไฟล์เข้ารหัสเองผ่าน Syncthing หรือ Drive ได้ตามต้องการ',
      ],
    },
  ],
  vi: [
    {
      slug: 'zero-knowledge-encryption',
      title: 'AES-256-GCM và PBKDF2 600.000 vòng bảo vệ két dữ liệu của bạn như thế nào',
      summary: 'Cái nhìn rõ ràng về dẫn xuất khóa, vectơ khởi tạo ngẫu nhiên (IV) và mã hóa xác thực trong Aegis Vault.',
      readTime: '4 phút đọc',
      paragraphs: [
        'Aegis Vault dẫn xuất khóa AES 256-bit từ Mật khẩu chính của bạn bằng PBKDF2-HMAC-SHA256 với 600.000 vòng lặp, làm chậm đáng kể các cuộc tấn công vét cạn ngoại tuyến.',
        'Mọi mục trong két — bao gồm tên trang web, tên đăng nhập, mật khẩu, thông tin thẻ và ghi chú — đều được mã hóa bằng AES-256-GCM cùng một vectơ khởi tạo (IV) ngẫu nhiên 96-bit mới.',
        'Vì GCM là mã hóa xác thực, mọi hành vi chỉnh sửa hoặc lỗi hỏng đều bị phát hiện ngay lập tức, và cơ chế kiểm tra khóa tích hợp sẽ từ chối Mật khẩu chính sai ngay khi mở khóa.',
      ],
    },
    {
      slug: 'migrate-from-chrome',
      title: 'Cách chuyển mật khẩu từ Chrome, Bitwarden hoặc LastPass sang két ngoại tuyến',
      summary: 'Hướng dẫn từng bước xuất mật khẩu lưu trong trình duyệt và khóa chúng vào tệp .aegis mã hóa cục bộ.',
      readTime: '3 phút đọc',
      paragraphs: [
        'Lưu mật khẩu trên trình duyệt tuy tiện lợi nhưng hồ sơ trình duyệt thường là mục tiêu của mã độc đánh cắp thông tin. Chuyển dữ liệu đăng nhập sang két cục bộ khóa bằng Mật khẩu chính giúp giảm thiểu rủi ro.',
        'Trong Chrome, mở chrome://password-manager/settings và xuất mật khẩu dưới dạng CSV. Trong Bitwarden hoặc LastPass, mở Cài đặt và chọn Xuất két (CSV hoặc JSON).',
        'Mở Aegis Vault, vào Quản lý dữ liệu, nhấn Nhập dữ liệu và chọn tệp vừa xuất. Sau khi nhập xong, hãy xóa vĩnh viễn tệp CSV tạm chưa mã hóa.',
      ],
    },
    {
      slug: 'local-first-vs-cloud',
      title: 'Trình quản lý mật khẩu Cục bộ (Local-First) so với Đám mây',
      summary: 'So sánh sự tiện lợi của đám mây với độ an toàn không máy chủ, sao lưu nguyên tử và đồng bộ do bạn kiểm soát.',
      readTime: '4 phút đọc',
      paragraphs: [
        'Trình quản lý mật khẩu đám mây giúp đồng bộ đa thiết bị dễ dàng, nhưng lại tạo mục tiêu tập trung và mang theo rủi ro cấu hình sai quyền, gián đoạn dịch vụ hoặc phụ thuộc thuê bao.',
        'Két cục bộ giữ tệp .aegis đã mã hóa hoàn toàn trên máy tính của bạn. Không có máy chủ từ xa nào có thể bị dò quét, giới hạn hay xóa bởi bên thứ ba.',
        'Với cơ chế lưu nguyên tử (.tmp + .bak) và sao lưu mã hóa tự động mỗi 14 ngày trong Documents/Aegis-Backups, dữ liệu luôn an toàn — và bạn có thể tự đồng bộ tệp mã hóa qua Syncthing hoặc Drive bất cứ lúc nào.',
      ],
    },
  ],
  sr: [
    {
      slug: 'zero-knowledge-encryption',
      title: 'Како AES-256-GCM и PBKDF2 са 600.000 итерација штите ваш трезор',
      summary: 'Јасан преглед извођења кључа, насумичних иницијализационих вектора (IV) и аутентификованог шифровања у Aegis Vault-у.',
      readTime: '4 мин читања',
      paragraphs: [
        'Aegis Vault изводи 256-битни AES кључ из ваше Главне лозинке помоћу PBKDF2-HMAC-SHA256 са 600.000 итерација, што драматично успорава офлајн нападе грубом силом.',
        'Сваки запис у трезору — укључујући назив сајта, корисничко име, лозинку, податке о картици и белешке — шифрује се помоћу AES-256-GCM са свежим 96-битним насумичним IV вектором.',
        'Пошто је GCM аутентификовано шифровање, свако оштећење или измена одмах се откривају, а уграђена провера кључа одбија погрешну Главну лозинку при самом откључавању.',
      ],
    },
    {
      slug: 'migrate-from-chrome',
      title: 'Како пренети лозинке из Chrome-а, Bitwarden-а или LastPass-а у офлајн трезор',
      summary: 'Упутство корак по корак за извоз лозинки из прегледача и њихово закључавање у локалну шифровану .aegis датотеку.',
      readTime: '3 мин читања',
      paragraphs: [
        'Лозинке сачуване у прегледачу су практичне, али профили прегледача често су мета злонамерног софтвера за крађу података. Премештање пријава у локални трезор заштићен Главном лозинком смањује изложеност.',
        'У Chrome-у отворите chrome://password-manager/settings и извезите лозинке као CSV. У Bitwarden-у или LastPass-у отворите Подешавања и изаберите Извоз трезора (CSV или JSON).',
        'Отворите Aegis Vault, идите на Управљање подацима, кликните на Увоз података и изаберите извезену датотеку. Након увоза трајно обришите привремену нешифровану CSV датотеку.',
      ],
    },
    {
      slug: 'local-first-vs-cloud',
      title: 'Локални (Local-First) наспрам клауд менаџера лозинки',
      summary: 'Поређење погодности облака са безбедношћу без сервера, атомским резервним копијама и синхронизацијом под вашом контролом.',
      readTime: '4 мин читања',
      paragraphs: [
        'Клауд менаџери олакшавају синхронизацију на више уређаја, али стварају централизоване мете и доносе ризике од погрешних дозвола, прекида рада или везивања за претплату.',
        'Локални трезор чува вашу шифровану .aegis датотеку искључиво на вашем рачунару. Ниједан удаљени сервер не може бити скениран, ограничен или обрисан од стране трећег лица.',
        'Уз атомско чување (.tmp + .bak) и аутоматске 14-дневне шифроване резервне копије у Documents/Aegis-Backups, остајете заштићени — а шифровану датотеку можете сами синхронизовати преко Syncthing-а или Drive-а.',
      ],
    },
  ],
  bs: [
    {
      slug: 'zero-knowledge-encryption',
      title: 'Kako AES-256-GCM i PBKDF2 sa 600.000 rundi štite vaš trezor',
      summary: 'Jasan pregled izvođenja ključa, nasumičnih inicijalizacijskih vektora (IV) i autentificiranog šifriranja u Aegis Vaultu.',
      readTime: '4 min čitanja',
      paragraphs: [
        'Aegis Vault izvodi 256-bitni AES ključ iz vaše Glavne lozinke koristeći PBKDF2-HMAC-SHA256 sa 600.000 iteracija, čime znatno usporava offline napade grubom silom.',
        'Svaki zapis u trezoru — uključujući naziv stranice, korisničko ime, lozinku, podatke o kartici i bilješke — šifrira se pomoću AES-256-GCM sa svježim 96-bitnim nasumičnim IV vektorom.',
        'Budući da je GCM autentificirano šifriranje, svaka izmjena ili oštećenje odmah se otkrivaju, a ugrađena provjera ključa odbija pogrešnu Glavnu lozinku već pri otključavanju.',
      ],
    },
    {
      slug: 'migrate-from-chrome',
      title: 'Kako prebaciti lozinke iz Chromea, Bitwardena ili LastPassa u offline trezor',
      summary: 'Uputstvo korak po korak za izvoz lozinki iz preglednika i njihovo zaključavanje u lokalnu šifriranu .aegis datoteku.',
      readTime: '3 min čitanja',
      paragraphs: [
        'Lozinke spremljene u pregledniku su praktične, ali profili preglednika česta su meta zlonamjernih programa za krađu podataka. Prebacivanje prijava u lokalni trezor zaštićen Glavnom lozinkom smanjuje rizik.',
        'U Chromeu otvorite chrome://password-manager/settings i izvezite lozinke kao CSV. U Bitwardenu ili LastPassu otvorite Postavke i odaberite Izvoz trezora (CSV ili JSON).',
        'Otvorite Aegis Vault, idite na Upravljanje podacima, kliknite Uvoz podataka i odaberite izvezenu datoteku. Nakon uvoza trajno izbrišite privremenu nešifriranu CSV datoteku.',
      ],
    },
    {
      slug: 'local-first-vs-cloud',
      title: 'Lokalni (Local-First) naspram cloud upravitelja lozinki',
      summary: 'Poređenje praktičnosti oblaka sa sigurnošću bez servera, atomskim sigurnosnim kopijama i sinhronizacijom pod vašom kontrolom.',
      readTime: '4 min čitanja',
      paragraphs: [
        'Cloud upravitelji lozinki olakšavaju sinhronizaciju na više uređaja, ali stvaraju centralizirane mete i nose rizike pogrešno podešenih dozvola, prekida rada ili ovisnosti o pretplati.',
        'Lokalni trezor čuva vašu šifriranu .aegis datoteku isključivo na vašem računaru. Nijedan udaljeni server ne može biti napadan, ograničen ili obrisan od treće strane.',
        'Uz atomsko spremanje (.tmp + .bak) i automatske 14-dnevne šifrirane kopije u Documents/Aegis-Backups ostajete zaštićeni — a šifriranu datoteku možete sami sinhronizirati putem Syncthinga ili Drivea.',
      ],
    },
  ],
  hr: [
    {
      slug: 'zero-knowledge-encryption',
      title: 'Kako AES-256-GCM i PBKDF2 sa 600.000 rundi štite vaš trezor',
      summary: 'Jasan pregled izvođenja ključa, nasumičnih inicijalizacijskih vektora (IV) i autentificiranog šifriranja u Aegis Vaultu.',
      readTime: '4 min čitanja',
      paragraphs: [
        'Aegis Vault izvodi 256-bitni AES ključ iz vaše Glavne lozinke koristeći PBKDF2-HMAC-SHA256 sa 600.000 iteracija, čime dramatično usporava izvanmrežne napade grubom silom.',
        'Svaki zapis u trezoru — uključujući naziv stranice, korisničko ime, lozinku, podatke o kartici i bilješke — šifrira se pomoću AES-256-GCM sa svježim 96-bitnim nasumičnim IV vektorom.',
        'Budući da je GCM autentificirano šifriranje, svaka izmjena ili oštećenje odmah se otkrivaju, a ugrađena provjera ključa odbija pogrešnu Glavnu lozinku već pri otključavanju.',
      ],
    },
    {
      slug: 'migrate-from-chrome',
      title: 'Kako premjestiti lozinke iz Chromea, Bitwardena ili LastPassa u izvanmrežni trezor',
      summary: 'Upute korak po korak za izvoz lozinki iz preglednika i njihovo zaključavanje u lokalnu šifriranu .aegis datoteku.',
      readTime: '3 min čitanja',
      paragraphs: [
        'Lozinke pohranjene u pregledniku su praktične, no profili preglednika česta su meta zlonamjernih programa za krađu podataka. Premještanje prijava u lokalni trezor zaključan Glavnom lozinkom smanjuje izloženost.',
        'U Chromeu otvorite chrome://password-manager/settings i izvezite lozinke kao CSV. U Bitwardenu ili LastPassu otvorite Postavke i odaberite Izvoz trezora (CSV ili JSON).',
        'Otvorite Aegis Vault, idite na Upravljanje podacima, kliknite Uvoz podataka i odaberite izvezenu datoteku. Nakon uvoza trajno izbrišite privremenu nešifriranu CSV datoteku.',
      ],
    },
    {
      slug: 'local-first-vs-cloud',
      title: 'Lokalni (Local-First) naspram upravitelja lozinki u oblaku',
      summary: 'Usporedba pogodnosti oblaka sa sigurnošću bez poslužitelja, atomskim sigurnosnim kopijama i sinkronizacijom pod vašom kontrolom.',
      readTime: '4 min čitanja',
      paragraphs: [
        'Upravitelji lozinki u oblaku olakšavaju sinkronizaciju na više uređaja, ali stvaraju centralizirane mete i donose rizike pogrešno postavljenih dozvola, prekida rada ili ovisnosti o pretplati.',
        'Lokalni trezor čuva vašu šifriranu .aegis datoteku isključivo na vašem računalu. Nijedan udaljeni poslužitelj ne može biti ispitan, ograničen ili obrisan od treće strane.',
        'Uz atomsko spremanje (.tmp + .bak) i automatske 14-dnevne šifrirane kopije u Documents/Aegis-Backups ostajete zaštićeni — a šifriranu datoteku možete sami sinkronizirati putem Syncthinga ili Drivea.',
      ],
    },
  ],
  ro: [
    {
      slug: 'zero-knowledge-encryption',
      title: 'Cum protejează AES-256-GCM și PBKDF2 în 600.000 de runde seiful tău',
      summary: 'O privire clară asupra derivării cheilor, vectorilor de inițializare aleatorii (IV) și criptării autentificate în Aegis Vault.',
      readTime: '4 min de citit',
      paragraphs: [
        'Aegis Vault derivă o cheie AES pe 256 de biți din Parola Principală folosind PBKDF2-HMAC-SHA256 cu 600.000 de iterații, încetinind dramatic atacurile brute-force offline.',
        'Fiecare intrare din seif — inclusiv numele site-ului, utilizatorul, parola, datele cardului și notele — este criptată cu AES-256-GCM folosind un vector IV aleatoriu nou pe 96 de biți.',
        'Deoarece GCM oferă criptare autentificată, orice modificare sau corupere este detectată imediat, iar verificarea integrată respinge o Parolă Principală greșită chiar la deblocare.',
      ],
    },
    {
      slug: 'migrate-from-chrome',
      title: 'Cum muți parolele din Chrome, Bitwarden sau LastPass într-un seif offline',
      summary: 'Instrucțiuni pas cu pas pentru a exporta parolele salvate în browser și a le securiza într-un fișier local criptat .aegis.',
      readTime: '3 min de citit',
      paragraphs: [
        'Parolele salvate în browser sunt comode, dar profilurile de browser sunt ținte frecvente pentru programele de tip infostealer. Mutarea lor într-un seif local protejat de o Parolă Principală reduce riscul.',
        'În Chrome deschide chrome://password-manager/settings și exportă parolele ca CSV. În Bitwarden sau LastPass deschide Setări și alege Export seif (CSV sau JSON).',
        'Deschide Aegis Vault, mergi la Gestionare date, apasă Importă date și selectează fișierul exportat. După import, șterge definitiv fișierul CSV temporar necriptat.',
      ],
    },
    {
      slug: 'local-first-vs-cloud',
      title: 'Manageri de parole locali (Local-First) vs. în cloud',
      summary: 'Comparație între confortul cloud-ului și securitatea fără server expus, backup-uri atomice și sincronizare controlată de tine.',
      readTime: '4 min de citit',
      paragraphs: [
        'Managerii de parole în cloud ușurează sincronizarea între dispozitive, dar creează ținte centralizate și aduc riscuri precum permisiuni greșite, întreruperi sau dependență de abonamente.',
        'Un seif local păstrează fișierul criptat .aegis strict pe computerul tău. Niciun server extern nu poate fi sondat, limitat sau șters de o terță parte.',
        'Cu salvări atomice (.tmp + .bak) și backup-uri criptate automate la 14 zile în Documents/Aegis-Backups, rămâi protejat — și poți sincroniza singur fișierul criptat prin Syncthing sau Drive oricând dorești.',
      ],
    },
  ],
  az: [
    {
      slug: 'zero-knowledge-encryption',
      title: 'AES-256-GCM və 600.000 dövrlü PBKDF2 kassanızı necə qoruyur',
      summary: 'Aegis Vault-da açar törətməsi, təsadüfi başlanğıc vektorları (IV) və təsdiqlənmiş şifrələməyə aydın baxış.',
      readTime: '4 dəq oxu',
      paragraphs: [
        'Aegis Vault 600.000 iterasiyalı PBKDF2-HMAC-SHA256 istifadə edərək Əsas Şifrənizdən 256-bit AES açarı törədir və oflayn kobud güc hücumlarını kəskin şəkildə yavaşladır.',
        'Kassadakı hər bir qeyd — sayt adı, istifadəçi adı, şifrə, kart məlumatları və qeydlər daxil olmaqla — hər dəfə yeni 96-bit təsadüfi IV ilə AES-256-GCM vasitəsilə şifrələnir.',
        'GCM təsdiqlənmiş şifrələmə təmin etdiyi üçün istənilən müdaxilə və ya pozulma dərhal aşkarlanır, daxili açar yoxlaması isə səhv Əsas Şifrəni elə açılışda rədd edir.',
      ],
    },
    {
      slug: 'migrate-from-chrome',
      title: 'Chrome, Bitwarden və ya LastPass şifrələrini oflayn kassaya necə köçürmək olar',
      summary: 'Brauzerdə saxlanılan şifrələri ixrac edib yerli şifrələnmiş .aegis faylında qorumaq üçün addım-addım təlimat.',
      readTime: '3 dəq oxu',
      paragraphs: [
        'Brauzerdə şifrə saxlamaq rahatdır, lakin brauzer profilləri məlumat oğurlayan zərərli proqramların əsas hədəfidir. Girişləri Əsas Şifrə ilə qorunan yerli kassaya köçürmək riski azaldır.',
        'Chrome-da chrome://password-manager/settings ünvanını açın və şifrələri CSV kimi ixrac edin. Bitwarden və ya LastPass-da Ayarlar bölməsindən Kassanı İxrac Et (CSV və ya JSON) seçin.',
        'Aegis Vault-u açın, Məlumat İdarəetməsi bölməsinə keçin, Məlumatları İdxal Et düyməsinə klikləyin və faylı seçin. İdxal bitdikdən sonra müvəqqəti şifrələnməmiş CSV faylını birdəfəlik silin.',
      ],
    },
    {
      slug: 'local-first-vs-cloud',
      title: 'Yerli (Local-First) və Bulud Şifrə Menecerləri',
      summary: 'Bulud rahatlığının sıfır server riski, atomik ehtiyat nüsxələr və istifadəçi nəzarətli sinxronizasiya ilə müqayisəsi.',
      readTime: '4 dəq oxu',
      paragraphs: [
        'Bulud şifrə menecerləri çoxsaylı cihazda sinxronizasiyanı asanlaşdırır, lakin mərkəzləşdirilmiş hədəf yaradır və yanlış icazələr, fasilələr və ya abunəlik asılılığı kimi risklər daşıyır.',
        'Yerli kassa şifrələnmiş .aegis faylınızı yalnız kompüterinizdə saxlayır. Heç bir uzaq server üçüncü tərəf tərəfindən yoxlanıla, məhdudlaşdırıla və ya silinə bilməz.',
        'Atomik yadda saxlama (.tmp + .bak) və Documents/Aegis-Backups qovluğundakı 14 günlük avtomatik şifrələnmiş nüsxələrlə qorunursunuz — istəsəniz şifrələnmiş faylı Syncthing və ya Drive ilə özünüz sinxronlaşdıra bilərsiniz.',
      ],
    },
  ],
  sw: [
    {
      slug: 'zero-knowledge-encryption',
      title: 'Jinsi AES-256-GCM na PBKDF2 yenye mizunguko 600,000 zinavyolinda hifadhi yako',
      summary: 'Mtazamo wazi wa uundaji ufunguo, vekta za nasibu (IV), na usimbaji uliothibitishwa katika Aegis Vault.',
      readTime: 'Dakika 4 kusoma',
      paragraphs: [
        'Aegis Vault huunda ufunguo wa AES wa biti 256 kutoka kwa Nenosiri lako Kuu kwa kutumia PBKDF2-HMAC-SHA256 yenye mizunguko 600,000, ikipunguza sana kasi ya mashambulizi ya kubahatisha bila mtandao.',
        'Kila ingizo katika hifadhi yako — ikiwemo jina la tovuti, jina la mtumiaji, nenosiri, maelezo ya kadi na madokezo — husimbwa kwa AES-256-GCM kwa kutumia vekta mpya ya nasibu (IV) ya biti 96.',
        'Kwa kuwa GCM ni usimbaji uliothibitishwa, uharibifu au mabadiliko yoyote hugunduliwa mara moja, na ukaguzi wa ufunguo hukataa Nenosiri Kuu lisilo sahihi papo hapo.',
      ],
    },
    {
      slug: 'migrate-from-chrome',
      title: 'Jinsi ya kuhamisha nywila kutoka Chrome, Bitwarden, au LastPass kwenda hifadhi ya nje ya mtandao',
      summary: 'Maelekezo ya hatua kwa hatua ya kuhamisha nywila za kivinjari na kuzifunga ndani ya faili ya ndani iliyosimbwa ya .aegis.',
      readTime: 'Dakika 3 kusoma',
      paragraphs: [
        'Nywila zilizohifadhiwa kwenye kivinjari ni rahisi kutumia, lakini wasifu wa vivinjari mara nyingi hulengwa na programu hasidi za wizi wa data. Kuzihamishia kwenye hifadhi ya ndani iliyofungwa kwa Nenosiri Kuu hupunguza hatari.',
        'Katika Chrome, fungua chrome://password-manager/settings na uhamishe nywila zako kama CSV. Katika Bitwarden au LastPass, fungua Mipangilio na uchague Hamisha Hifadhi (CSV au JSON).',
        'Fungua Aegis Vault, nenda kwenye Usimamizi wa Data, bofya Ingiza Data, na uchague faili uliyohamisha. Baada ya kuingiza, futa kabisa faili ya muda ya CSV isiyosimbwa.',
      ],
    },
    {
      slug: 'local-first-vs-cloud',
      title: 'Vidhibiti vya Nywila vya Ndani (Local-First) dhidi ya Wingu',
      summary: 'Kulinganisha urahisi wa wingu dhidi ya usalama bila seva, nakala rudufu salama, na usawazishaji chini ya udhibiti wako.',
      readTime: 'Dakika 4 kusoma',
      paragraphs: [
        'Vidhibiti vya nywila vya wingu hurahisisha usawazishaji kwenye vifaa vingi, lakini huunda shabaha kuu na kuleta hatari kama ruhusa zisizo sahihi, kukatika kwa huduma, au kufungwa na malipo ya usajili.',
        'Hifadhi ya ndani huweka faili yako iliyosimbwa ya .aegis kwenye kompyuta yako pekee. Hakuna seva ya mbali inayoweza kuchunguzwa, kuzuiwa, au kufutwa na mtu mwingine.',
        'Kwa uhifadhi salama wa atomiki (.tmp + .bak) na nakala rudufu za kiotomatiki kila siku 14 katika Documents/Aegis-Backups, unabaki salama — na unaweza kusawazisha faili iliyosimbwa mwenyewe kupitia Syncthing au Drive wakati wowote.',
      ],
    },
  ],
};
