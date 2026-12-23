import { offlineAccess } from './offline-access';
export interface FaqItem {
  q: string;
  a: string;
}

const EN_EXTRA_FAQS: FaqItem[] = [
  {
    q: 'Does the browser extension work when Aegis Desktop is closed?',
    a: offlineAccess.en,
  },
  {
    q: 'Can I change my email, Master Password, or delete my local vault?',
    a: 'Yes. In Security, you can update your local email, change your Layer-1 account password, re-encrypt your entire vault under a new Layer-2 Master Password, or permanently delete your local profile and .aegis file.',
  },
];

export const EXTRA_FAQS_BY_LANG: Record<string, FaqItem[]> = {
  en: EN_EXTRA_FAQS,
  tr: [
    {
      q: 'Tarayıcı eklentisi Aegis Masaüstü kapalıyken de çalışır mı?',
      a: offlineAccess.tr,
    },
    {
      q: 'E-postamı, Ana Şifremi değiştirebilir veya yerel kasamı silebilir miyim?',
      a: 'Evet. Güvenlik bölümünden e-postanı, 1. katman hesap şifreni veya 2. katman Ana Kasa Şifreni (tüm kayıtları atomik yeniden şifreleyerek) değiştirebilir ya da yerel profilini ve .aegis dosyanı kalıcı olarak silebilirsin.',
    },
  ],
  de: [
    {
      q: 'Funktioniert die Browser-Erweiterung auch, wenn Aegis Desktop geschlossen ist?',
      a: offlineAccess.de,
    },
    {
      q: 'Kann ich meine E-Mail, mein Master-Passwort ändern oder meinen Tresor löschen?',
      a: 'Ja. Unter Sicherheit kannst du deine lokale E-Mail, das Kontopasswort und das Master-Passwort (inkl. atomarer Neuverschlüsselung) ändern oder deinen lokalen Tresor dauerhaft löschen.',
    },
  ],
  es: [
    {
      q: '¿Funciona la extensión cuando Aegis Desktop está cerrado?',
      a: offlineAccess.es,
    },
    {
      q: '¿Puedo cambiar mi correo, la Contraseña Maestra o eliminar mi bóveda?',
      a: 'Sí. Desde Seguridad puedes actualizar tu correo local, cambiar la contraseña de cuenta, re-cifrar toda la bóveda con una nueva Contraseña Maestra o eliminar permanentemente tu perfil local.',
    },
  ],
  fr: [
    {
      q: 'L’extension fonctionne-t-elle lorsque Aegis Desktop est fermé ?',
      a: offlineAccess.fr,
    },
    {
      q: 'Puis-je changer mon e-mail, mon mot de passe maître ou supprimer mon coffre ?',
      a: 'Oui. Dans Sécurité, vous pouvez modifier votre e-mail local, votre mot de passe de compte, rechiffrer tout le coffre avec un nouveau mot de passe maître ou supprimer définitivement votre profil local.',
    },
  ],
  it: [
    {
      q: 'L’estensione funziona anche quando Aegis Desktop è chiuso?',
      a: offlineAccess.it,
    },
    {
      q: 'Posso cambiare email, Master Password o eliminare il mio vault locale?',
      a: 'Sì. Nella scheda Sicurezza puoi cambiare email, password dell’account, ricifrare il vault con una nuova Master Password o eliminare definitivamente il profilo locale.',
    },
  ],
  pt: [
    {
      q: 'A extensão funciona quando o Aegis Desktop está fechado?',
      a: offlineAccess.pt,
    },
    {
      q: 'Posso alterar meu e-mail, Senha Mestra ou excluir meu cofre local?',
      a: 'Sim. No Segurança você pode atualizar seu e-mail local, trocar a senha da conta, recriptografar todo o cofre com uma nova Senha Mestra ou excluir permanentemente o perfil local.',
    },
  ],
  ru: [
    {
      q: 'Работает ли расширение, когда Aegis Desktop закрыт?',
      a: offlineAccess.ru,
    },
    {
      q: 'Можно ли сменить email, мастер-пароль или удалить локальное хранилище?',
      a: 'Да. В разделе «Безопасность» можно изменить email, пароль аккаунта, перешифровать хранилище новым мастер-паролем или безвозвратно удалить локальный профиль и файл .aegis.',
    },
  ],
  zh: [
    {
      q: '关闭 Aegis 桌面端后浏览器扩展还能工作吗？',
      a: offlineAccess.zh,
    },
    {
      q: '我可以更改邮箱、主密码或永久删除本地保险库吗？',
      a: '可以。在“安全”中你可以更新本地邮箱、修改账户密码、使用新主密码原子化重新加密所有条目，或永久删除本地账户与 .aegis 文件。',
    },
  ],
  hi: [
    {
      q: 'क्या Aegis डेस्कटॉप बंद होने पर भी ब्राउज़र एक्सटेंशन काम करता है?',
      a: offlineAccess.hi,
    },
    {
      q: 'क्या मैं ईमेल, मास्टर पासवर्ड बदल सकता हूँ या अपना वॉल्ट हटा सकता हूँ?',
      a: 'हाँ। सुरक्षा सेक्शन में आप ईमेल, अकाउंट पासवर्ड या मास्टर पासवर्ड (पूरे वॉल्ट के री-एन्क्रिप्शन के साथ) बदल सकते हैं या लोकल वॉल्ट स्थायी रूप से हटा सकते हैं।',
    },
  ],
  ko: [
    {
      q: 'Aegis 데스크톱이 닫혀 있어도 브라우저 확장이 작동하나요?',
      a: offlineAccess.ko,
    },
    {
      q: '이메일, 마스터 비밀번호를 변경하거나 로컬 볼트를 삭제할 수 있나요?',
      a: '네. 보안 탭에서 이메일, 계정 비밀번호, 마스터 비밀번호(전체 재암호화)를 변경하거나 로컬 프로필과 .aegis 파일을 영구 삭제할 수 있습니다.',
    },
  ],
  ja: [
    {
      q: 'Aegis デスクトップを閉じていても拡張機能は使えますか？',
      a: offlineAccess.ja,
    },
    {
      q: 'メールアドレスやマスターパスワードの変更、金庫の削除はできますか？',
      a: 'はい。セキュリティ画面からメールアドレス・アカウントパスワード・マスターパスワードの変更（全件再暗号化）やローカル金庫の完全削除が可能です。',
    },
  ],
  ar: [
    {
      q: 'هل تعمل إضافة المتصفح عند إغلاق Aegis Desktop؟',
      a: offlineAccess.ar,
    },
    {
      q: 'هل يمكنني تغيير البريد الإلكتروني أو كلمة المرور الرئيسية أو حذف الخزنة؟',
      a: 'نعم. من الأمان يمكنك تحديث البريد الإلكتروني وكلمة مرور الحساب وإعادة تشفير الخزنة بكلمة مرور رئيسية جديدة أو حذف ملفك المحلي نهائياً.',
    },
  ],
  fa: [
    {
      q: 'آیا افزونه مرورگر هنگام بسته بودن Aegis Desktop هم کار می‌کند؟',
      a: offlineAccess.fa,
    },
    {
      q: 'آیا می‌توانم ایمیل، رمز اصلی را تغییر دهم یا خزانه محلی را حذف کنم؟',
      a: 'بله. در بخش امنیت می‌توانید ایمیل، رمز حساب و رمز اصلی را تغییر دهید (با رمزنگاری مجدد همه رکوردها) یا حساب محلی را برای همیشه حذف کنید.',
    },
  ],
  el: [
    {
      q: 'Λειτουργεί η επέκταση όταν το Aegis Desktop είναι κλειστό;',
      a: offlineAccess.el,
    },
    {
      q: 'Μπορώ να αλλάξω email, κύριο κωδικό ή να διαγράψω το τοπικό θησαυροφυλάκιο;',
      a: 'Ναι. Από το Ασφάλεια μπορείτε να αλλάξετε email, κωδικό λογαριασμού, κύριο κωδικό (με επανακρυπτογράφηση) ή να διαγράψετε οριστικά το τοπικό προφίλ.',
    },
  ],
  he: [
    {
      q: 'האם תוסף הדפדפן עובד גם כש-Aegis Desktop סגור?',
      a: offlineAccess.he,
    },
    {
      q: 'האם אפשר לשנות אימייל, סיסמת מאסטר או למחוק את הכספת המקומית?',
      a: 'כן. במסך אבטחה ניתן לעדכן אימייל, סיסמת חשבון, להצפין מחדש עם סיסמת מאסטר חדשה או למחוק לצמיתות את הפרופיל המקומי.',
    },
  ],
  da: [
    {
      q: 'Virker browserudvidelsen, når Aegis Desktop er lukket?',
      a: offlineAccess.da,
    },
    {
      q: 'Kan jeg ændre e-mail, hovedadgangskode eller slette min lokale boks?',
      a: 'Ja. Under Sikkerhed kan du ændre e-mail, kontokode, genkryptere hele boksen med en ny hovedadgangskode eller slette din lokale profil permanent.',
    },
  ],
  no: [
    {
      q: 'Fungerer nettleserutvidelsen når Aegis Desktop er lukket?',
      a: offlineAccess.no,
    },
    {
      q: 'Kan jeg endre e-post, hovedpassord eller slette det lokale hvelvet?',
      a: 'Ja. Under Sikkerhet kan du oppdatere e-post, kontopassord, kryptere hvelvet på nytt med nytt hovedpassord eller slette den lokale profilen permanent.',
    },
  ],
  sv: [
    {
      q: 'Fungerar webbläsartillägget när Aegis Desktop är stängt?',
      a: offlineAccess.sv,
    },
    {
      q: 'Kan jag ändra e-post, huvudlösenord eller radera mitt lokala valv?',
      a: 'Ja. Under Säkerhet kan du ändra e-post, kontolösenord, kryptera om hela valvet med ett nytt huvudlösenord eller ta bort din lokala profil permanent.',
    },
  ],
  fi: [
    {
      q: 'Toimiiko selainlaajennus, kun Aegis Desktop on suljettu?',
      a: offlineAccess.fi,
    },
    {
      q: 'Voinko vaihtaa sähköpostin, pääsalasanan tai poistaa paikallisen holvin?',
      a: 'Kyllä. Turvallisuus-välilehdellä voit päivittää sähköpostin, tilin salasanan, salata holvin uudelleen uudella pääsalasanalla tai poistaa paikallisen profiilin pysyvästi.',
    },
  ],
  nl: [
    {
      q: 'Werkt de browserextensie ook wanneer Aegis Desktop gesloten is?',
      a: offlineAccess.nl,
    },
    {
      q: 'Kan ik mijn e-mail, hoofdwachtwoord wijzigen of mijn kluis verwijderen?',
      a: 'Ja. Onder Beveiliging kun je je lokale e-mail, accountwachtwoord of hoofdwachtwoord (met herversleuteling) wijzigen of je lokale kluis permanent verwijderen.',
    },
  ],
  pl: [
    {
      q: 'Czy rozszerzenie działa, gdy Aegis Desktop jest zamknięty?',
      a: offlineAccess.pl,
    },
    {
      q: 'Czy mogę zmienić e-mail, hasło główne lub usunąć lokalny sejf?',
      a: 'Tak. W zakładce Bezpieczeństwo możesz zmienić e-mail, hasło konta, ponownie zaszyfrować sejf nowym hasłem głównym lub trwale usunąć lokalny profil.',
    },
  ],
  id: [
    {
      q: 'Apakah ekstensi browser tetap bekerja saat Aegis Desktop ditutup?',
      a: offlineAccess.id,
    },
    {
      q: 'Bisakah saya mengubah email, Kata Sandi Utama, atau menghapus brankas lokal?',
      a: 'Ya. Di tab Keamanan Anda dapat mengubah email, kata sandi akun, mengenkripsi ulang brankas dengan Kata Sandi Utama baru, atau menghapus profil lokal secara permanen.',
    },
  ],
  uk: [
    {
      q: 'Чи працює розширення, коли Aegis Desktop закритий?',
      a: offlineAccess.uk,
    },
    {
      q: 'Чи можна змінити email, майстер-пароль або видалити локальне сховище?',
      a: 'Так. У Безпека можна змінити email, пароль акаунта, перешифрувати сховище новим майстер-паролем або назавжди видалити локальний профіль і файл .aegis.',
    },
  ],
  fil: [
    {
      q: 'Gumagana ba ang browser extension kahit nakasara ang Aegis Desktop?',
      a: offlineAccess.fil,
    },
    {
      q: 'Maaari ko bang palitan ang email, Master Password, o burahin ang lokal na vault?',
      a: 'Oo. Sa Seguridad maaari mong palitan ang email, account password, i-re-encrypt ang buong vault gamit ang bagong Master Password, o permanenteng burahin ang lokal na profile.',
    },
  ],
  cs: [
    {
      q: 'Funguje rozšíření prohlížeče, i když je Aegis Desktop zavřený?',
      a: offlineAccess.cs,
    },
    {
      q: 'Mohu změnit e-mail, Hlavní heslo nebo smazat svůj lokální trezor?',
      a: 'Ano. V sekci Zabezpečení můžete upravit e-mail, změnit heslo účtu, znovu zašifrovat celý trezor novým Hlavním heslem nebo trvale smazat lokální profil a soubor .aegis.',
    },
  ],
  hu: [
    {
      q: 'Működik a böngészőbővítmény akkor is, ha az Aegis Desktop be van zárva?',
      a: offlineAccess.hu,
    },
    {
      q: 'Megváltoztathatom az e-mail címemet, a Mesterjelszavamat, vagy törölhetem a helyi széfemet?',
      a: 'Igen. A Biztonság menüben módosíthatod az e-mail címed, a fiókjelszavad, újratitkosíthatod a széfet új Mesterjelszóval, vagy véglegesen törölheted a helyi profilt és a .aegis fájlt.',
    },
  ],
  et: [
    {
      q: 'Kas brauserilaiendus töötab ka siis, kui Aegis Desktop on suletud?',
      a: offlineAccess.et,
    },
    {
      q: 'Kas saan muuta oma e-posti, peaparooli või kustutada kohaliku hoidla?',
      a: 'Jah. Turvalisus all saad muuta kohalikku e-posti, kontoparooli, krüpteerida kogu hoidla uue peaparooliga või kustutada jäädavalt oma profiili ja .aegis faili.',
    },
  ],
  bg: [
    {
      q: 'Работи ли разширението за браузър, когато Aegis Desktop е затворен?',
      a: offlineAccess.bg,
    },
    {
      q: 'Мога ли да сменя имейла, Главната парола или да изтрия локалния трезор?',
      a: 'Да. В Сигурност можете да промените имейла, паролата на акаунта, да прекриптирате трезора с нова Главна парола или да изтриете окончателно локалния профил и файла .aegis.',
    },
  ],
  th: [
    {
      q: 'ส่วนขยายเบราว์เซอร์ยังทำงานไหมเมื่อปิด Aegis Desktop แล้ว?',
      a: offlineAccess.th,
    },
    {
      q: 'ฉันสามารถเปลี่ยนอีเมล รหัสผ่านหลัก หรือลบตู้นิรภัยบนเครื่องได้หรือไม่?',
      a: 'ได้ ในเมนูความปลอดภัย คุณสามารถเปลี่ยนอีเมล เปลี่ยนรหัสผ่านบัญชี เข้ารหัสตู้นิรภัยใหม่ด้วยรหัสผ่านหลักใหม่ หรือลบโปรไฟล์และไฟล์ .aegis อย่างถาวรได้',
    },
  ],
  vi: [
    {
      q: 'Tiện ích trình duyệt có hoạt động khi Aegis Desktop đã đóng không?',
      a: offlineAccess.vi,
    },
    {
      q: 'Tôi có thể đổi email, Mật khẩu chính hoặc xóa két cục bộ không?',
      a: 'Có. Trong Bảo mật, bạn có thể cập nhật email, đổi mật khẩu tài khoản, mã hóa lại toàn bộ két bằng Mật khẩu chính mới hoặc xóa vĩnh viễn hồ sơ và tệp .aegis.',
    },
  ],
  sr: [
    {
      q: 'Да ли додатак за прегледач ради када је Aegis Desktop затворен?',
      a: offlineAccess.sr,
    },
    {
      q: 'Могу ли да променим имејл, Главну лозинку или обришем локални трезор?',
      a: 'Да. У одељку Безбедност можете променити имејл, лозинку налога, поново шифровати трезор новом Главном лозинком или трајно обрисати профил и .aegis датотеку.',
    },
  ],
  bs: [
    {
      q: 'Da li dodatak za preglednik radi kada je Aegis Desktop zatvoren?',
      a: offlineAccess.bs,
    },
    {
      q: 'Mogu li promijeniti e-mail, Glavnu lozinku ili obrisati lokalni trezor?',
      a: 'Da. U odjeljku Sigurnost možete promijeniti e-mail, lozinku računa, ponovo šifrirati cijeli trezor novom Glavnom lozinkom ili trajno obrisati lokalni profil i .aegis datoteku.',
    },
  ],
  hr: [
    {
      q: 'Radi li proširenje preglednika kada je Aegis Desktop zatvoren?',
      a: offlineAccess.hr,
    },
    {
      q: 'Mogu li promijeniti e-poštu, Glavnu lozinku ili izbrisati lokalni trezor?',
      a: 'Da. U odjeljku Sigurnost možete promijeniti e-poštu, lozinku računa, ponovno šifrirati cijeli trezor novom Glavnom lozinkom ili trajno izbrisati lokalni profil i .aegis datoteku.',
    },
  ],
  ro: [
    {
      q: 'Funcționează extensia de browser când Aegis Desktop este închis?',
      a: offlineAccess.ro,
    },
    {
      q: 'Pot schimba adresa de e-mail, Parola Principală sau pot șterge seiful local?',
      a: 'Da. În Securitate poți actualiza e-mailul local, schimba parola contului, recripta întregul seif cu o nouă Parolă Principală sau șterge definitiv profilul local și fișierul .aegis.',
    },
  ],
  az: [
    {
      q: 'Aegis Desktop bağlı olduqda brauzer genişləndirməsi işləyirmi?',
      a: offlineAccess.az,
    },
    {
      q: 'E-poçtumu, Əsas Şifrəmi dəyişə və ya yerli kassamı silə bilərəmmi?',
      a: 'Bəli. Təhlükəsizlik bölməsində e-poçtunuzu, hesab şifrənizi dəyişə, bütün kassanı yeni Əsas Şifrə ilə yenidən şifrələyə və ya yerli profilinizi və .aegis faylını birdəfəlik silə bilərsiniz.',
    },
  ],
  sw: [
    {
      q: 'Je, kiendelezi cha kivinjari hufanya kazi wakati Aegis Desktop imefungwa?',
      a: offlineAccess.sw,
    },
    {
      q: 'Je, ninaweza kubadilisha barua pepe, Nenosiri Kuu, au kufuta hifadhi yangu ya ndani?',
      a: 'Ndiyo. Katika Usalama unaweza kusasisha barua pepe, kubadilisha nenosiri la akaunti, kusimba upya hifadhi yote kwa Nenosiri Kuu jipya, au kufuta kabisa wasifu wako na faili ya .aegis.',
    },
  ],
};

export function getExtraFaqs(lang: string): FaqItem[] {
  return EXTRA_FAQS_BY_LANG[lang] ?? EN_EXTRA_FAQS;
}
