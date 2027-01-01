import type { Locale } from "@/lib/i18n";

type Words = { title: string; pages: string; finished: string; best: string; author: string; genre: string; average: string; share: string; none: string };
const w = (v: string): Words => {
  const [title, pages, finished, best, author, genre, average, share, none] = v.split("|");
  return { title, pages, finished, best, author, genre, average, share, none };
};
/** "{y}" is the year. */
export const recapWords: Record<Locale, Words> = {
  uk: w("Мої підсумки {y}|Прочитано сторінок|Прочитано книг|Найкращі книги|Улюблений автор|Улюблений жанр|Середня оцінка|Поділитися підсумками|За {y} рік ще немає прочитаних книг."),
  pl: w("Mój rok {y}|Przeczytane strony|Przeczytane książki|Najlepsze książki|Ulubiony autor|Ulubiony gatunek|Średnia ocena|Udostępnij podsumowanie|W {y} roku nie ma jeszcze przeczytanych książek."),
  en: w("My {y} in books|Pages read|Books finished|Best books|Favourite author|Favourite genre|Average rating|Share my recap|No books finished in {y} yet."),
  ru: w("Мои итоги {y}|Прочитано страниц|Прочитано книг|Лучшие книги|Любимый автор|Любимый жанр|Средняя оценка|Поделиться итогами|За {y} год пока нет прочитанных книг."),
  de: w("Mein Lesejahr {y}|Gelesene Seiten|Gelesene Bücher|Die besten Bücher|Lieblingsautor|Lieblingsgenre|Durchschnitt|Jahresrückblick teilen|{y} noch keine gelesenen Bücher."),
  fr: w("Mon année {y}|Pages lues|Livres terminés|Les meilleurs livres|Auteur préféré|Genre préféré|Note moyenne|Partager mon bilan|Aucun livre terminé en {y} pour l'instant."),
};

/** Pages are counted from this year on; the years before stay as they were. */
export const pagesSince = 2027;

/** The year asked for in the address; otherwise the one on the button: the year just ended up to 14 January, then the running one. */
export function shownYear(asked: unknown, now = new Date()) {
  const y = typeof asked === "string" && /^(19|20)\d\d$/.test(asked) ? Number(asked) : 0;
  return y && y <= now.getFullYear() ? y : now.getFullYear() - (now.getMonth() === 0 && now.getDate() <= 14 ? 1 : 0);
}

const sane = (v: unknown) => { const n = Math.round(Number(v)); return n >= 1 && n <= 20000 ? n : null; };

/** A book's own count, or else the total the reader gave while counting pages. */
export function pagesOf(book: { id: string; pages?: unknown }, marks: { book_id: string; total: number; unit: string }[]) {
  return sane(book.pages) ?? sane(marks.filter((m) => m.book_id === book.id && m.unit === "page").at(-1)?.total);
}

type Read = { title: string; author: string | null; rating: number; finished_on: string | null; genre?: string | null; pages?: unknown };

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
    pages: read.reduce((sum, b) => sum + (sane(b.pages) ?? 0), 0),
    best: [...rated].sort((a, b) => b.rating - a.rating || (b.finished_on ?? "").localeCompare(a.finished_on ?? "")).slice(0, 3),
    author: favourite(read.map((b) => b.author ?? "")),
    genre: favourite(read.map((b) => b.genre ?? "")),
    average: rated.length ? rated.reduce((sum, b) => sum + b.rating, 0) / rated.length : 0,
  };
}
