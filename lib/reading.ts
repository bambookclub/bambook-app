import type { Locale } from "@/lib/i18n";

/** Panda level (0–4) for a year's finished books; -1 before the first book. */
export const levelFor = (books: number): number => (books >= 50 ? 3 : books >= 12 ? 2 : books >= 5 ? 1 : books >= 1 ? 0 : -1);
export const nextAt = [1, 5, 12, 50];

/** Finished books per year and month, and the level to show now (4 = 50+ books three years in a row). */
export function readingYear(dates: (string | null)[], year = new Date().getFullYear()) {
  const months = Array<number>(12).fill(0);
  const years = new Map<number, number>();
  for (const date of dates) {
    if (!date) continue;
    const y = Number(date.slice(0, 4));
    years.set(y, (years.get(y) ?? 0) + 1);
    if (y === year) months[Number(date.slice(5, 7)) - 1]++;
  }
  const total = years.get(year) ?? 0;
  const big = (y: number) => (years.get(y) ?? 0) >= 50;
  // The super prize stays while the streak can still be continued this year.
  const end = big(year) ? year : year - 1;
  const grand = big(end) && big(end - 1) && big(end - 2);
  return { months, total, level: grand ? 4 : levelFor(total) };
}

type Words = {
  year: string; levels: [string, string, string, string, string]; books: string; toNext: string; first: string;
  rating: string; you: string; photo: string; choose: string; remove: string; read: string; none: string;
  hidden: string; who: string; all: string; friends: string; onlyMe: string; titlesHint: string; myLink: string; levelUp: string; chart: string; unit: string; one: string; two: string; back: string;
};

// "{n}" is a number of books, "{level}" the name of the next panda.
export const reading: Record<Locale, Words> = {
  ru: { year: "Мой год в книгах", levels: ["Малыш", "Ученик", "Знаток", "Мастер кунг-фу", "Великий мастер"], books: "Книг за год: {n}", toNext: "Ещё {n} до уровня «{level}»", first: "Дочитайте первую книгу, и появится панда", rating: "Рейтинг друзей", you: "Вы", photo: "Ваше фото", choose: "Выбрать фото", remove: "Убрать фото", read: "Прочитано", none: "Пока нет прочитанных книг.", hidden: "Этот читатель не показывает названия книг.", who: "Кто видит мои книги", all: "Все", friends: "Друзья", onlyMe: "Только я", titlesHint: "Видны названия прочитанных книг и ваши оценки. «Все» значит любой читатель BamBookClub, у которого есть ссылка. Заметки и цитаты не видит никто.", myLink: "Поделиться моей полкой", levelUp: "{name}: новый уровень «{level}»", chart: "Сколько книг прочитано по месяцам", unit: "книг", one: "Одно деление бамбука — одна книга.", two: "Одно деление бамбука — две книги.", back: "Друзья" },
  uk: { year: "Мій рік у книгах", levels: ["Малюк", "Учень", "Знавець", "Майстер кунг-фу", "Великий майстер"], books: "Книг за рік: {n}", toNext: "Ще {n} до рівня «{level}»", first: "Дочитайте першу книгу, і з'явиться панда", rating: "Рейтинг друзів", you: "Ви", photo: "Ваше фото", choose: "Вибрати фото", remove: "Прибрати фото", read: "Прочитано", none: "Поки немає прочитаних книг.", hidden: "Цей читач не показує назви книг.", who: "Хто бачить мої книги", all: "Усі", friends: "Друзі", onlyMe: "Тільки я", titlesHint: "Видно назви прочитаних книг і ваші оцінки. «Усі» означає будь-який читач BamBookClub, який має посилання. Нотатки й цитати не бачить ніхто.", myLink: "Поділитися моєю полицею", levelUp: "{name}: новий рівень «{level}»", chart: "Скільки книг прочитано по місяцях", unit: "книг", one: "Одна поділка бамбука — одна книга.", two: "Одна поділка бамбука — дві книги.", back: "Друзі" },
  pl: { year: "Mój rok w\u00a0książkach", levels: ["Maluch", "Uczeń", "Znawca", "Mistrz kung-fu", "Wielki mistrz"], books: "Książki w tym roku: {n}", toNext: "Jeszcze {n} do poziomu „{level}”", first: "Skończ pierwszą książkę, a pojawi się panda", rating: "Ranking znajomych", you: "Ty", photo: "Twoje zdjęcie", choose: "Wybierz zdjęcie", remove: "Usuń zdjęcie", read: "Przeczytane", none: "Nie ma jeszcze przeczytanych książek.", hidden: "Ta osoba nie pokazuje tytułów.", who: "Kto widzi moje książki", all: "Wszyscy", friends: "Znajomi", onlyMe: "Tylko ja", titlesHint: "Widać tytuły przeczytanych książek i Twoje oceny. „Wszyscy” to każdy czytelnik BamBookClub, który ma link. Notatek i cytatów nie widzi nikt.", myLink: "Udostępnij moją półkę", levelUp: "{name}: nowy poziom „{level}”", chart: "Przeczytane książki w kolejnych miesiącach", unit: "książki", one: "Jedna część bambusa to jedna książka.", two: "Jedna część bambusa to dwie książki.", back: "Znajomi" },
  en: { year: "My year in books", levels: ["Cub", "Student", "Scholar", "Kung fu master", "Grand master"], books: "Books this year: {n}", toNext: "{n} more to reach “{level}”", first: "Finish your first book to get a panda", rating: "Friends' ranking", you: "You", photo: "Your photo", choose: "Choose a photo", remove: "Remove photo", read: "Finished", none: "No finished books yet.", hidden: "This reader doesn't show book titles.", who: "Who sees my books", all: "Everyone", friends: "Friends", onlyMe: "Only me", titlesHint: "This shows the titles you finished and your ratings. “Everyone” means any BamBookClub reader who has the link. Nobody sees your notes or quotes.", myLink: "Share my shelf", levelUp: "{name} reached a new level: {level}", chart: "Books finished each month", unit: "books", one: "One piece of bamboo is one book.", two: "One piece of bamboo is two books.", back: "Friends" },
  de: { year: "Mein Jahr in Büchern", levels: ["Knirps", "Schüler", "Kenner", "Kung-Fu-Meister", "Großmeister"], books: "Bücher in diesem Jahr: {n}", toNext: "Noch {n} bis „{level}“", first: "Lies dein erstes Buch zu Ende, dann kommt dein Panda", rating: "Rangliste der Freunde", you: "Du", photo: "Dein Foto", choose: "Foto wählen", remove: "Foto entfernen", read: "Gelesen", none: "Noch keine gelesenen Bücher.", hidden: "Diese Person zeigt keine Buchtitel.", who: "Wer sieht meine Bücher", all: "Alle", friends: "Freunde", onlyMe: "Nur ich", titlesHint: "Sichtbar sind die Titel gelesener Bücher und deine Bewertungen. „Alle“ heißt jede Person bei BamBookClub, die den Link hat. Notizen und Zitate sieht niemand.", myLink: "Mein Regal teilen", levelUp: "{name} hat ein neues Level erreicht: {level}", chart: "Gelesene Bücher pro Monat", unit: "Bücher", one: "Ein Bambusglied steht für ein Buch.", two: "Ein Bambusglied steht für zwei Bücher.", back: "Freunde" },
  fr: { year: "Mon année en livres", levels: ["Bébé panda", "Élève", "Connaisseur", "Maître kung-fu", "Grand maître"], books: "Livres cette année : {n}", toNext: "Encore {n} pour devenir « {level} »", first: "Terminez votre premier livre pour avoir un panda", rating: "Classement des amis", you: "Vous", photo: "Votre photo", choose: "Choisir une photo", remove: "Retirer la photo", read: "Terminés", none: "Aucun livre terminé pour le moment.", hidden: "Cette personne ne montre pas ses titres.", who: "Qui voit mes livres", all: "Tout le monde", friends: "Amis", onlyMe: "Moi seulement", titlesHint: "On voit les titres terminés et vos notes. « Tout le monde » désigne tout lecteur de BamBookClub qui a le lien. Personne ne voit vos notes personnelles ni vos citations.", myLink: "Partager mon étagère", levelUp: "{name} passe au niveau « {level} »", chart: "Livres terminés chaque mois", unit: "livres", one: "Un segment de bambou représente un livre.", two: "Un segment de bambou représente deux livres.", back: "Amis" },
};
