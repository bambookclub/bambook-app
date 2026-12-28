import type { Locale } from "@/lib/i18n";
import { installText } from "@/lib/install";

// What goes with every link that leaves the app: a bare address looks like spam.
type Words = {
  friend: string; app: string; club: string; shelf: string; book: string; year: string;
  code: string; codeShare: string; codeSend: string; codeAsk: string; find: string; nobody: string;
  outOfTop: string; toTop: string; topHint: string; now: string;
  readable: string; full: string;
};
const keys = ["friend", "app", "club", "shelf", "book", "year", "code", "codeShare", "codeSend", "codeAsk", "find", "nobody", "outOfTop", "toTop", "topHint", "now", "readable", "full"] as const;
const w = (v: string[]) => Object.fromEntries(keys.map((k, i) => [k, v[i]])) as Words;

export const invite: Record<Locale, Words> = {
  uk: w(["Привіт! Я веду читацький щоденник у BamBookClub: безкоштовно й без реклами. Додайся до мене в друзі:", "Привіт! Раджу BamBookClub: безкоштовний читацький щоденник без реклами, з оцінками та книжковими клубами:", "Запрошую до книжкового клубу «{n}» у BamBookClub. Відкрити:", "Мої прочитані книжки в BamBookClub:", "Раджу книжку «{n}»", "Мій читацький рік у BamBookClub:",
    "Мій код", "Мій код у BamBookClub: {n}. Введи його в розділі «Друзі».", "Надіслати код", "Код друга", "Знайти", "Такого коду немає. Перевірте, чи все правильно.", "Додати книжку в топ", "У топ", "Стане на 10-те місце, стрілками підніміть вище.", "Зараз читаю", "Завантажити для читання", "Завантажити повний файл"]),
  pl: w(["Cześć! Prowadzę dziennik czytelniczy w BamBookClub: za darmo i bez reklam. Dodaj mnie do znajomych:", "Cześć! Polecam BamBookClub: darmowy dziennik czytelniczy bez reklam, z ocenami i klubami książki:", "Zapraszam do klubu książki „{n}” w BamBookClub. Otwórz:", "Moje przeczytane książki w BamBookClub:", "Polecam książkę „{n}”", "Mój czytelniczy rok w BamBookClub:",
    "Mój kod", "Mój kod w BamBookClub: {n}. Wpisz go w zakładce „Znajomi”.", "Wyślij kod", "Kod znajomego", "Znajdź", "Nie ma takiego kodu. Sprawdź, czy się zgadza.", "Dodaj książkę do top", "Do top", "Trafi na 10. miejsce, strzałkami przesuń wyżej.", "Teraz czytam", "Pobierz do czytania", "Pobierz pełny plik"]),
  en: w(["Hi! I keep my reading diary in BamBookClub: free, no ads. Add me as a friend:", "Hi! Try BamBookClub: a free reading diary without ads, with ratings and book clubs:", "Join my book club “{n}” on BamBookClub:", "The books I have read, on BamBookClub:", "I recommend the book “{n}”", "My year in books on BamBookClub:",
    "My code", "My BamBookClub code: {n}. Enter it under “Friends”.", "Send the code", "Friend's code", "Find", "No reader with this code. Please check it.", "Add a book to the top", "To the top", "It takes 10th place; move it up with the arrows.", "Reading now", "Download to read", "Download the full file"]),
  ru: w(["Привет! Я веду читательский дневник в BamBookClub: бесплатно и без рекламы. Добавься ко мне в друзья:", "Привет! Советую BamBookClub: бесплатный читательский дневник без рекламы, с оценками и книжными клубами:", "Приглашаю в книжный клуб «{n}» в BamBookClub. Открыть:", "Мои прочитанные книги в BamBookClub:", "Советую книгу «{n}»", "Мой читательский год в BamBookClub:",
    "Мой код", "Мой код в BamBookClub: {n}. Введи его в разделе «Друзья».", "Отправить код", "Код друга", "Найти", "Такого кода нет. Проверьте, всё ли верно.", "Добавить книгу в топ", "В топ", "Встанет на 10-е место, стрелками поднимите выше.", "Сейчас читаю", "Скачать для чтения", "Скачать полный файл"]),
  de: w(["Hallo! Ich führe mein Lesetagebuch in BamBookClub: kostenlos und ohne Werbung. Füge mich als Freund hinzu:", "Hallo! Probier BamBookClub: ein kostenloses Lesetagebuch ohne Werbung, mit Bewertungen und Buchclubs:", "Komm in meinen Buchclub „{n}“ bei BamBookClub:", "Meine gelesenen Bücher bei BamBookClub:", "Ich empfehle das Buch „{n}“", "Mein Lesejahr bei BamBookClub:",
    "Mein Code", "Mein BamBookClub-Code: {n}. Gib ihn unter „Freunde“ ein.", "Code senden", "Code des Freundes", "Suchen", "Diesen Code gibt es nicht. Bitte prüfen.", "Buch zur Top-Liste hinzufügen", "In die Top", "Es kommt auf Platz 10, mit den Pfeilen nach oben schieben.", "Ich lese gerade", "Zum Lesen herunterladen", "Vollständige Datei herunterladen"]),
  fr: w(["Salut ! Je tiens mon journal de lecture dans BamBookClub : gratuit et sans publicité. Ajoute-moi en ami :", "Salut ! Essaie BamBookClub : un journal de lecture gratuit et sans publicité, avec notes et clubs de lecture :", "Rejoins mon club de lecture « {n} » sur BamBookClub :", "Les livres que j'ai lus, sur BamBookClub :", "Je te conseille le livre « {n} »", "Mon année de lecture sur BamBookClub :",
    "Mon code", "Mon code BamBookClub : {n}. Saisis-le dans « Amis ».", "Envoyer le code", "Code d'un ami", "Chercher", "Aucun lecteur avec ce code. Vérifiez-le.", "Ajouter un livre au top", "Au top", "Il prend la 10e place ; montez-le avec les flèches.", "Je lis en ce moment", "Télécharger pour lire", "Télécharger le fichier complet"]),
};

/** An invitation says who is inviting and to what, then how to put the app on the phone. */
export const inviteText = (locale: string, kind: "friend" | "app") => `${(invite[locale as Locale] ?? invite.en)[kind]}\n\n${installText(locale)}`;

/** The reader's short code: six digits worked out from the account number, so nothing new is stored. */
export const readerCode = (id: string) => String(parseInt(id.slice(0, 8), 16) % 1_000_000).padStart(6, "0").replace(/^(...)/, "$1 ");
