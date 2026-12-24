import type { Locale } from "@/lib/i18n";

/** Panda level (0–4) for a year's finished books; -1 before the first book. */
export const levelFor = (books: number) => (books >= 50 ? 3 : books >= 12 ? 2 : books >= 5 ? 1 : books >= 1 ? 0 : -1);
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
  hidden: string; showTitles: string; hideTitles: string; titlesHint: string; back: string;
};

// "{n}" is a number of books, "{level}" the name of the next panda.
export const reading: Record<Locale, Words> = {
  ru: { year: "Мой год в книгах", levels: ["Малыш", "Ученик", "Знаток", "Мастер кунг-фу", "Великий мастер"], books: "Книг за год: {n}", toNext: "Ещё {n} до уровня «{level}»", first: "Дочитайте первую книгу, и появится панда", rating: "Рейтинг друзей", you: "Вы", photo: "Ваше фото", choose: "Выбрать фото", remove: "Убрать фото", read: "Прочитано", none: "Пока нет прочитанных книг.", hidden: "Этот читатель не показывает названия книг.", showTitles: "Показывать друзьям мои книги", hideTitles: "Скрыть мои книги от друзей", titlesHint: "Друзья увидят названия прочитанных книг и ваши оценки. Заметки и цитаты не видит никто.", back: "Друзья" },
  uk: { year: "Мій рік у книгах", levels: ["Малюк", "Учень", "Знавець", "Майстер кунг-фу", "Великий майстер"], books: "Книг за рік: {n}", toNext: "Ще {n} до рівня «{level}»", first: "Дочитайте першу книгу, і з'явиться панда", rating: "Рейтинг друзів", you: "Ви", photo: "Ваше фото", choose: "Вибрати фото", remove: "Прибрати фото", read: "Прочитано", none: "Поки немає прочитаних книг.", hidden: "Цей читач не показує назви книг.", showTitles: "Показувати друзям мої книги", hideTitles: "Сховати мої книги від друзів", titlesHint: "Друзі побачать назви прочитаних книг і ваші оцінки. Нотатки й цитати не бачить ніхто.", back: "Друзі" },
  pl: { year: "Mój rok w książkach", levels: ["Maluch", "Uczeń", "Znawca", "Mistrz kung-fu", "Wielki mistrz"], books: "Książki w tym roku: {n}", toNext: "Jeszcze {n} do poziomu „{level}”", first: "Skończ pierwszą książkę, a pojawi się panda", rating: "Ranking znajomych", you: "Ty", photo: "Twoje zdjęcie", choose: "Wybierz zdjęcie", remove: "Usuń zdjęcie", read: "Przeczytane", none: "Nie ma jeszcze przeczytanych książek.", hidden: "Ta osoba nie pokazuje tytułów.", showTitles: "Pokazuj znajomym moje książki", hideTitles: "Ukryj moje książki przed znajomymi", titlesHint: "Znajomi zobaczą tytuły przeczytanych książek i Twoje oceny. Notatek i cytatów nie widzi nikt.", back: "Znajomi" },
  en: { year: "My year in books", levels: ["Cub", "Student", "Scholar", "Kung fu master", "Grand master"], books: "Books this year: {n}", toNext: "{n} more to reach “{level}”", first: "Finish your first book to get a panda", rating: "Friends' ranking", you: "You", photo: "Your photo", choose: "Choose a photo", remove: "Remove photo", read: "Finished", none: "No finished books yet.", hidden: "This reader doesn't show book titles.", showTitles: "Show my books to friends", hideTitles: "Hide my books from friends", titlesHint: "Friends will see the titles you finished and your ratings. Nobody sees your notes or quotes.", back: "Friends" },
  de: { year: "Mein Jahr in Büchern", levels: ["Knirps", "Schüler", "Kenner", "Kung-Fu-Meister", "Großmeister"], books: "Bücher in diesem Jahr: {n}", toNext: "Noch {n} bis „{level}“", first: "Lies dein erstes Buch zu Ende, dann kommt dein Panda", rating: "Rangliste der Freunde", you: "Du", photo: "Dein Foto", choose: "Foto wählen", remove: "Foto entfernen", read: "Gelesen", none: "Noch keine gelesenen Bücher.", hidden: "Diese Person zeigt keine Buchtitel.", showTitles: "Freunden meine Bücher zeigen", hideTitles: "Meine Bücher vor Freunden verbergen", titlesHint: "Freunde sehen die Titel deiner gelesenen Bücher und deine Bewertungen. Notizen und Zitate sieht niemand.", back: "Freunde" },
  fr: { year: "Mon année en livres", levels: ["Bébé panda", "Élève", "Connaisseur", "Maître kung-fu", "Grand maître"], books: "Livres cette année : {n}", toNext: "Encore {n} pour devenir « {level} »", first: "Terminez votre premier livre pour avoir un panda", rating: "Classement des amis", you: "Vous", photo: "Votre photo", choose: "Choisir une photo", remove: "Retirer la photo", read: "Terminés", none: "Aucun livre terminé pour le moment.", hidden: "Cette personne ne montre pas ses titres.", showTitles: "Montrer mes livres à mes amis", hideTitles: "Cacher mes livres à mes amis", titlesHint: "Vos amis verront les titres terminés et vos notes. Personne ne voit vos notes personnelles ni vos citations.", back: "Amis" },
};
