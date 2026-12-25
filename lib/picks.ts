import type { Locale } from "@/lib/i18n";

/** One selection a month, kept with the sign-in record, so it is exported and deleted with the account. */
export type Pick = { title: string; author: string; why: string; cover: string | null; unchecked?: boolean };
export type Picks = { at: string; taste: string; books: Pick[] };
export const picks = (metadata: Record<string, unknown> | undefined) => (metadata?.bb_picks ?? null) as Picks | null;
export const nextPickAt = (at: string) => new Date(new Date(at).getTime() + 30 * 86400000);

type Words = { title: string; hint: string; make: string; made: string; next: string; want: string; added: string; few: string; failed: string; unchecked: string };
const w = (v: string): Words => {
  const [title, hint, make, made, next, want, added, few, failed, unchecked] = v.split("|");
  return { title, hint, make, made, next, want, added, few, failed, unchecked };
};
export const pickWords: Record<Locale, Words> = {
  uk: w("Що почитати далі|ШІ подивиться на ваші книги й оцінки та запропонує нові. Нотатки не надсилаються. Одна добірка на місяць.|Підібрати книги|Відповідь склав ШІ, він може помилятися.|Наступна добірка: {d}|Хочу прочитати|Уже на полиці|Спочатку додайте хоча б 3 прочитані книги.|Зараз не вийшло. Спробуйте завтра.|Не знайшлося в каталозі, перевірте назву"),
  pl: w("Co czytać dalej|AI przejrzy Twoje książki i oceny i zaproponuje nowe. Notatki nie są wysyłane. Jedna propozycja na miesiąc.|Dobierz książki|Odpowiedź przygotowała AI i może się mylić.|Następna propozycja: {d}|Chcę przeczytać|Już na półce|Najpierw dodaj co najmniej 3 przeczytane książki.|Teraz się nie udało. Spróbuj jutro.|Brak w katalogu, sprawdź tytuł"),
  en: w("What to read next|AI looks at your books and ratings and suggests new ones. Notes are not sent. One selection a month.|Pick books for me|Written by AI, which can be wrong.|Next selection: {d}|Want to read|On your shelf|First add at least 3 finished books.|That did not work now. Try again tomorrow.|Not found in the catalogues, check the title"),
  ru: w("Что почитать дальше|ИИ посмотрит на ваши книги и оценки и предложит новые. Заметки не отправляются. Одна подборка в месяц.|Подобрать книги|Ответ составил ИИ, он может ошибаться.|Следующая подборка: {d}|Хочу прочитать|Уже на полке|Сначала добавьте хотя бы 3 прочитанные книги.|Сейчас не получилось. Попробуйте завтра.|Не нашлось в каталоге, проверьте название"),
  de: w("Was als Nächstes lesen|Die KI schaut auf deine Bücher und Bewertungen und schlägt neue vor. Notizen werden nicht gesendet. Eine Auswahl pro Monat.|Bücher vorschlagen|Von einer KI verfasst, sie kann sich irren.|Nächste Auswahl: {d}|Will ich lesen|Schon im Regal|Füge zuerst mindestens 3 gelesene Bücher hinzu.|Das hat gerade nicht geklappt. Versuche es morgen.|Nicht im Katalog gefunden, Titel prüfen"),
  fr: w("Que lire ensuite|L'IA regarde vos livres et vos notes sur 5 et en propose d'autres. Vos notes privées ne sont pas envoyées. Une sélection par mois.|Trouver des livres|Réponse rédigée par une IA, qui peut se tromper.|Prochaine sélection : {d}|À lire|Déjà sur l'étagère|Ajoutez d'abord au moins 3 livres lus.|Cela n'a pas marché. Réessayez demain.|Introuvable dans les catalogues, vérifiez le titre"),
};
