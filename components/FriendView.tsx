import BookTabs from "@/components/BookTabs";
import Cover from "@/components/Cover";
import Reader from "@/components/Reader";
import { sortWords } from "@/lib/genres";
import type { Locale } from "@/lib/i18n";
import { reading, readingYear } from "@/lib/reading";

export type FriendBook = { id: string; title: string; author: string | null; cover?: string | null; rating: number | null; finished_on: string | null };

/** `books` is null when the friend has not switched titles on; `count` comes from the shared numbers. */
export default function FriendView({ locale, name, photo, books, count, answer }: { locale: Locale; name: string; photo?: string; books: FriendBook[] | null; count?: number; answer?: (book: FriendBook) => React.ReactNode }) {
  const t = reading[locale];
  const mine = books ? readingYear(books.map((b) => b.finished_on)) : null;
  const total = mine?.total ?? count;
  const level = mine ? mine.level : total === undefined ? -1 : readingYear(Array(total).fill(`${new Date().getFullYear()}-01-01`)).level;
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <>
      <div className="who">
        <Reader big name={name} photo={photo} level={level} label={t.levels[level]} />
        <div>
          <h1>{name}</h1>
          {level >= 0 && <span>{t.levels[level]}</span>}
          {total !== undefined && <span>{t.books.replace("{n}", String(total))}</span>}
        </div>
      </div>
      {!books && <p className="muted">{t.hidden}</p>}
      {books && (
        <>
          <h2>{t.read}</h2>
          {books.length === 0 ? <p>{t.none}</p> : (
            // As a shelf of covers or as a list, whichever the visitor likes.
            <BookTabs remember="bb-friend-view" labels={[sortWords[locale].covers, sortWords[locale].list, sortWords[locale].table]} panels={[
              <ul key="covers" className="bookcase">
                {books.map((b) => (
                  <li key={b.id}>
                    <Cover title={b.title} author={b.author} src={b.cover} lazy />
                    {b.rating ? <small className="stars">★ {Number(b.rating).toLocaleString(locale)}</small> : null}
                  </li>
                ))}
              </ul>,
              <ul key="list" className="cards">
                {books.map((b) => (
                  <li key={b.id}>
                    <strong>{b.title}</strong>{b.author && `, ${b.author}`}
                    <p className="muted">
                      {b.finished_on && date.format(new Date(b.finished_on))}
                      {b.rating && <span className="stars">★ {Number(b.rating).toLocaleString(locale)}</span>}
                    </p>
                    {answer?.(b)}
                  </li>
                ))}
              </ul>,
              <table key="table" className="book-table">
                <thead>
                  <tr><th>{sortWords[locale].book}</th><th>{sortWords[locale].yearCol}</th><th>★</th></tr>
                </thead>
                <tbody>
                  {books.map((b) => (
                    <tr key={b.id}>
                      <td>{b.title}{b.author && <span className="muted">{b.author}</span>}</td>
                      <td>{b.finished_on?.slice(0, 4)}</td>
                      <td>{b.rating ? Number(b.rating).toLocaleString(locale) : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>,
            ]} />
          )}
        </>
      )}
    </>
  );
}
