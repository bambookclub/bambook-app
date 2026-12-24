import Link from "next/link";
import Scanner from "@/components/Scanner";
import ShareButton from "@/components/ShareButton";
import { isOwner } from "@/lib/admin";
import { account } from "@/lib/account";
import { searchBooks, spine } from "@/lib/books";
import { diary, scan, statuses, top } from "@/lib/diary";
import { profileWords } from "@/lib/profile";
import { reading } from "@/lib/reading";
import { social } from "@/lib/social";
import { requireUser } from "@/lib/session";
import { addBook } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string; q?: string }> };

export default async function Books({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const t = diary[locale];
  const { data: books, error } = await supabase
    .from("books")
    .select("id, title, author, status, rating")
    .order("created_at", { ascending: false });
  const { error: flag, q: rawQuery } = await searchParams;
  const failed = Boolean(error) || Boolean(flag);
  const q = String(rawQuery ?? "").trim().slice(0, 200);
  const search = q ? await searchBooks(q) : null;

  return (
    <main>
      <p><Link href={`/${locale}`}>← BamBook Club</Link></p>
      <h1>{t.myBooks}</h1>
      <p><Link className="button" href={`/${locale}/year`}>{reading[locale].year}</Link>{" "}<Link className="button quiet" href={`/${locale}/books/top`}>{top[locale].title}</Link>{" "}<Link className="button quiet" href={`/${locale}/account`}>{account[locale].title}</Link>{" "}<Link className="button quiet" href={`/${locale}/friends`}>{social[locale].friends}</Link>{" "}<Link className="button quiet" href={`/${locale}/clubs`}>{social[locale].clubs}</Link>{" "}<Link className="button quiet" href={`/${locale}/profile`}>{profileWords[locale].title}</Link>{isOwner(user) && <>{" "}<Link className="button quiet" href={`/${locale}/stats`}>Статистика читателей</Link></>}</p>
      <ShareButton path={`/${locale}/friend/${user.id}`} title="BamBook Club" label={social[locale].shareApp} copied={social[locale].copied} />
      {failed && <p role="alert">{t.error}</p>}
      <form className="search" action={`/${locale}/books`}>
        <input name="q" type="search" required maxLength={200} defaultValue={q} placeholder={t.search} aria-label={t.search} />
        <button className="button">{t.find}</button>
      </form>

      <Scanner path={`/${locale}/books`} {...scan[locale]} />

      {search?.failed && <p role="alert">{t.error}</p>}
      {search && !search.failed && search.results.length === 0 && <p>{t.nothing}</p>}
      {search && search.results.length > 0 && (
        <ul className="cards">
          {search.results.map((r, i) => (
            <li key={`${r.source}-${i}`} className="found">
              {r.cover && <img src={r.cover} alt="" width={40} loading="lazy" referrerPolicy="no-referrer" />}
              <div>
                <strong>{r.title}</strong>
                <br />
                <small>
                  {r.author && `${r.author} · `}
                  {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer">{r.source}</a> : r.source}
                </small>
              </div>
              <form action={addBook}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="title" value={r.title} />
                <input type="hidden" name="author" value={r.author} />
                <input type="hidden" name="isbn" value={r.isbn} />
                <input type="hidden" name="url" value={r.url} />
                <button className="button">{t.add}</button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <details open={search?.results.length === 0}>
        <summary>{t.manual}</summary>
        <form action={addBook} className="stack">
          <input type="hidden" name="locale" value={locale} />
          <input name="title" required maxLength={300} placeholder={t.bookTitle} aria-label={t.bookTitle} />
          <input name="author" maxLength={200} placeholder={t.author} aria-label={t.author} />
          <select name="status" aria-label={t.status}>
            {statuses.map((s) => <option key={s} value={s}>{t.statuses[s]}</option>)}
          </select>
          <button className="button">{t.add}</button>
        </form>
      </details>
      {books?.length === 0 && <p>{t.empty}</p>}
      <ul className="cards">
        {books?.map((b) => (
          <li key={b.id} className="book" style={{ "--spine": spine(b.title) } as React.CSSProperties}>
            <Link href={`/${locale}/books/${b.id}`}>{b.title}</Link>
            {b.author && <p>{b.author}</p>}
            <p>
              {t.statuses[b.status as keyof typeof t.statuses]}
              {b.rating && <span className="stars">{"  "}★ {Number(b.rating)}</span>}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
