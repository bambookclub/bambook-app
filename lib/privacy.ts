import type { Locale } from "@/lib/i18n";

export const contact = "bambookclub.app@gmail.com";

// Order: what is stored, why, where, book search, shared links, cookies, your rights, contact.
export const privacy: Record<Locale, string[]> = {
  uk: [
    "Що ми зберігаємо: ім'я, електронну пошту та посилання на фото з вашого облікового запису Google, обрану мову, ваші книги, оцінки, нотатки й цитати.",
    "Навіщо: лише щоб працював ваш щоденник. Без реклами, аналітики та продажу даних.",
    "Де: база даних Supabase в ЄС (Ірландія), сайт на Vercel, вхід через Google. Ці компанії з США можуть обробляти технічні дані, зокрема IP-адресу, поза ЄС.",
    "Пошук книг: запит надсилається в Open Library та Google Books, а номер зі штрихкоду також до Національної бібліотеки Польщі. Зображення з камери обробляється лише на вашому пристрої. Обкладинки ваш браузер завантажує напряму від них, тому вони бачать вашу IP-адресу.",
    "Поради друзям: назва, автор, оцінка й посилання записані в самій адресі. Їх бачить кожен, хто має посилання.",
    "Cookie: лише ті, що потрібні для входу.",
    "Ваші права: завантажити, виправити або видалити дані. Видалення акаунта стирає їх із бази одразу; резервні копії й журнали постачальників зникають за їхніми термінами. Ви можете поскаржитися до органу захисту даних.",
    "Зв'язок:",
  ],
  pl: [
    "Co przechowujemy: imię i nazwisko, e-mail i link do zdjęcia z konta Google, wybrany język, Twoje książki, oceny, notatki i cytaty.",
    "Po co: tylko po to, aby działał Twój dziennik. Bez reklam, analityki i sprzedaży danych.",
    "Gdzie: baza danych Supabase w UE (Irlandia), strona na Vercel, logowanie przez Google. Te firmy z USA mogą przetwarzać dane techniczne, w tym adres IP, poza UE.",
    "Wyszukiwanie książek: zapytanie trafia do Open Library i Google Books, a numer z kodu kreskowego także do Biblioteki Narodowej. Obraz z aparatu jest przetwarzany tylko na Twoim urządzeniu. Okładki przeglądarka pobiera bezpośrednio od nich, więc widzą Twój adres IP.",
    "Polecenia dla znajomych: tytuł, autor, ocena i link są zapisane w samym adresie. Widzi je każdy, kto ma link.",
    "Pliki cookie: tylko niezbędne do logowania.",
    "Twoje prawa: pobrać, poprawić lub usunąć dane. Usunięcie konta od razu kasuje je z bazy; kopie zapasowe i logi dostawców znikają zgodnie z ich terminami. Możesz złożyć skargę do organu ochrony danych (w Polsce: UODO).",
    "Kontakt:",
  ],
  en: [
    "What we store: your name, email and photo link from your Google account, your language, your books, ratings, notes and quotes.",
    "Why: only to run your diary. No ads, no analytics, no selling of data.",
    "Where: a Supabase database in the EU (Ireland), the website on Vercel, sign-in by Google. These US companies may process technical data, including your IP address, outside the EU.",
    "Book search: your query goes to Open Library and Google Books, and a barcode number also to the National Library of Poland. The camera picture is processed only on your device. Your browser loads covers directly from them, so they see your IP address.",
    "Recommendations: the title, author, rating and link are written into the web address itself. Anyone with the link can see them.",
    "Cookies: only those needed to sign in.",
    "Your rights: download, correct or delete your data. Deleting your account erases it from the database at once; provider backups and logs expire on their own schedule. You can complain to a data protection authority.",
    "Contact:",
  ],
  ru: [
    "Что мы храним: имя, электронную почту и ссылку на фото из вашего аккаунта Google, выбранный язык, ваши книги, оценки, заметки и цитаты.",
    "Зачем: только чтобы работал ваш дневник. Без рекламы, аналитики и продажи данных.",
    "Где: база данных Supabase в ЕС (Ирландия), сайт на Vercel, вход через Google. Эти компании из США могут обрабатывать технические данные, включая IP-адрес, за пределами ЕС.",
    "Поиск книг: запрос уходит в Open Library и Google Books, а номер со штрихкода также в Национальную библиотеку Польши. Изображение с камеры обрабатывается только на вашем устройстве. Обложки ваш браузер загружает напрямую от них, поэтому они видят ваш IP-адрес.",
    "Советы друзьям: название, автор, оценка и ссылка записаны в самом адресе. Их видит каждый, у кого есть ссылка.",
    "Cookie: только нужные для входа.",
    "Ваши права: скачать, исправить или удалить данные. Удаление аккаунта сразу стирает их из базы; резервные копии и журналы поставщиков исчезают по их срокам. Вы можете подать жалобу в орган защиты данных.",
    "Связь:",
  ],
  de: [
    "Was wir speichern: Name, E-Mail und Fotolink aus deinem Google-Konto, deine Sprache, deine Bücher, Bewertungen, Notizen und Zitate.",
    "Wozu: nur damit dein Tagebuch funktioniert. Keine Werbung, keine Analyse, kein Datenverkauf.",
    "Wo: Supabase-Datenbank in der EU (Irland), Website bei Vercel, Anmeldung über Google. Diese US-Firmen können technische Daten, auch die IP-Adresse, außerhalb der EU verarbeiten.",
    "Buchsuche: Die Anfrage geht an Open Library und Google Books, eine Strichcode-Nummer auch an die Polnische Nationalbibliothek. Das Kamerabild wird nur auf deinem Gerät verarbeitet. Cover lädt dein Browser direkt von dort, sie sehen also deine IP-Adresse.",
    "Empfehlungen: Titel, Autor, Bewertung und Link stehen in der Webadresse selbst. Jeder mit dem Link kann sie sehen.",
    "Cookies: nur die für die Anmeldung nötigen.",
    "Deine Rechte: Daten herunterladen, berichtigen oder löschen. Das Löschen des Kontos entfernt sie sofort aus der Datenbank; Sicherungen und Protokolle der Anbieter verfallen nach deren Fristen. Du kannst dich bei einer Datenschutzbehörde beschweren.",
    "Kontakt:",
  ],
  fr: [
    "Ce que nous conservons : nom, e-mail et lien vers la photo de votre compte Google, langue choisie, livres, notes, remarques et citations.",
    "Pourquoi : uniquement pour faire fonctionner votre journal. Ni publicité, ni mesure d'audience, ni vente de données.",
    "Où : base Supabase dans l'UE (Irlande), site hébergé par Vercel, connexion par Google. Ces sociétés américaines peuvent traiter des données techniques, dont l'adresse IP, hors de l'UE.",
    "Recherche : votre requête est envoyée à Open Library et Google Books, et le numéro du code-barres aussi à la Bibliothèque nationale de Pologne. L'image de la caméra est traitée uniquement sur votre appareil. Votre navigateur charge les couvertures directement chez eux, ils voient donc votre adresse IP.",
    "Conseils aux amis : titre, auteur, note et lien figurent dans l'adresse web elle-même. Toute personne ayant le lien les voit.",
    "Cookies : uniquement ceux nécessaires à la connexion.",
    "Vos droits : télécharger, corriger ou supprimer vos données. La suppression du compte les efface aussitôt de la base ; les sauvegardes et journaux des prestataires expirent selon leurs délais. Vous pouvez saisir une autorité de protection des données.",
    "Contact :",
  ],
};
