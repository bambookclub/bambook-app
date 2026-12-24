import Link from "next/link";
import Cover from "@/components/Cover";
import NavBar from "@/components/NavBar";
import RateSheet from "@/components/RateSheet";
import Reader from "@/components/Reader";
import { isOwner } from "@/lib/admin";
import { diary } from "@/lib/diary";
import { avatars, names } from "@/lib/people";
import { reading, readingYear } from "@/lib/reading";
import { requireUser } from "@/lib/session";
import { shelf } from "@/lib/shelf";
import { findCovers, finishBook } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> };
type Book = { id: string; title: string; author: string | null; status: string; finished_on: string | null; cover?: string | null };

export default async function Books({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const t = diary[locale];
  const w = shelf[locale];
  const [{ data, error }, who, photos] = await Promise.all([
    supabase.from("books").select("*").order("created_at", { ascending: false }),
    names(supabase, [user.id]),
    avatars(supabase, [user.id]),
  ]);
  const books = (data ?? []) as Book[];
  const failed = Boolean(error) || Boolean((await searchParams).error);
  const { level } = readingYear(books.filter((b) => b.status === "finished").map((b) => b.finished_on));
  const current = books.filter((b) => b.status === "reading");
  const rows = (["finished", "planned", "dropped"] as const)
    .map((status) => ({ status, list: books.filter((b) => b.status === status) }))
    .filter((row) => row.list.length);

  return (
    <main className="library">
      <Link className="logo" href={`/${locale}`}>← BamBookClub</Link>
      <header>
        <h1>{w.shelf}</h1>
        <Link href={`/${locale}/profile`}>
          <Reader name={who.get(user.id) ?? reading[locale].you} photo={photos.get(user.id)} level={level} label={reading[locale].levels[level]} />
        </Link>
      </header>
      {failed && <p role="alert">{t.error}</p>}

      {current.map((b) => (
        <section key={b.id} className="current">
          <Link href={`/${locale}/books/${b.id}`}><Cover title={b.title} author={b.author} src={b.cover} /></Link>
          <div>
            <small>{w.now}</small>
            <h2>{b.title}</h2>
            {b.author && <p className="muted">{b.author}</p>}
            <form action={finishBook}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={b.id} />
              <RateSheet open={w.finish} title={b.title} author={b.author ?? undefined} cover={b.cover ?? undefined} hint={w.five} done={w.done} close={w.close} star={w.star} />
            </form>
          </div>
        </section>
      ))}

      {!error && books.length === 0 && (
        <p><Link className="button" href={`/${locale}/books/add`}>{w.addBook}</Link></p>
      )}

      {rows.map(({ status, list }) => (
        <section key={status}>
          <h3>{t.statuses[status]} · {list.length}</h3>
          <ul className="bookcase">
            {list.map((b) => (
              <li key={b.id}>
                <Link href={`/${locale}/books/${b.id}`} aria-label={b.title}>
                  <Cover title={b.title} author={b.author} src={b.cover} />
                </Link>
              </li>
            ))}
            {/* an empty place for the next book */}
            <li><Link className="next-book" href={`/${locale}/books/add`} aria-label={w.addBook}>+</Link></li>
          </ul>
        </section>
      ))}

      {books.some((b) => !b.cover) && (
        <form action={findCovers}>
          <input type="hidden" name="locale" value={locale} />
          <button className="linkish">{w.covers}</button>
        </form>
      )}

      <NavBar locale={locale} userId={user.id} owner={isOwner(user)} />
    </main>
  );
}
