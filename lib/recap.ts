import type { Locale } from "@/lib/i18n";

type Words = { title: string; finished: string; best: string; author: string; genre: string; average: string; share: string; none: string };
const w = (v: string): Words => {
  const [title, finished, best, author, genre, average, share, none] = v.split("|");
  return { title, finished, best, author, genre, average, share, none };
};
/** "{y}" is the year. */
export const recapWords: Record<Locale, Words> = {
  uk: w("Мої підсумки {y}|Прочитано книг|Найкращі книги|Улюблений автор|Улюблений жанр|Середня оцінка|Поділитися підсумками|За {y} рік ще немає прочитаних книг."),
  pl: w("Mój rok {y}|Przeczytane książki|Najlepsze książki|Ulubiony autor|Ulubiony gatunek|Średnia ocena|Udostępnij podsumowanie|W {y} roku nie ma jeszcze przeczytanych książek."),
  en: w("My {y} in books|Books finished|Best books|Favourite author|Favourite genre|Average rating|Share my recap|No books finished in {y} yet."),
  ru: w("Мои итоги {y}|Прочитано книг|Лучшие книги|Любимый автор|Любимый жанр|Средняя оценка|Поделиться итогами|За {y} год пока нет прочитанных книг."),
  de: w("Mein Lesejahr {y}|Gelesene Bücher|Die besten Bücher|Lieblingsautor|Lieblingsgenre|Durchschnitt|Jahresrückblick teilen|{y} noch keine gelesenen Bücher."),
  fr: w("Mon année {y}|Livres terminés|Les meilleurs livres|Auteur préféré|Genre préféré|Note moyenne|Partager mon bilan|Aucun livre terminé en {y} pour l'instant."),
};

/** In January the year that has just ended is still the one to look back on. */
export const recapYear = (now = new Date()) => now.getFullYear() - (now.getMonth() === 0 ? 1 : 0);

type Read = { title: string; author: string | null; rating: number; finished_on: string | null; genre?: string | null };

const favourite = (values: string[]) => {
  const count = new Map<string, number>();
  for (const v of values) if (v) count.set(v, (count.get(v) ?? 0) + 1);
  const [first] = [...count].sort((a, b) => b[1] - a[1]);
  // One book is not yet a favourite.
  return first && first[1] > 1 ? first[0] : "";
};

export function recap<T extends Read>(books: T[], year: number) {
  const read = books.filter((b) => b.finished_on?.startsWith(String(year)));
  const rated = read.filter((b) => b.rating > 0);
  return {
    total: read.length,
    best: [...rated].sort((a, b) => b.rating - a.rating || (b.finished_on ?? "").localeCompare(a.finished_on ?? "")).slice(0, 3),
    author: favourite(read.map((b) => b.author ?? "")),
    genre: favourite(read.map((b) => b.genre ?? "")),
    average: rated.length ? rated.reduce((sum, b) => sum + b.rating, 0) / rated.length : 0,
  };
}
