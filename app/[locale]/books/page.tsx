import Link from "next/link";
import AutoCovers from "@/components/AutoCovers";
import BookTabs from "@/components/BookTabs";
import Cover from "@/components/Cover";
import FinishedShelf from "@/components/FinishedShelf";
import { aiReady } from "@/lib/ai";
import { genreName, isGenre, sortWords } from "@/lib/genres";
import { detectGenres } from "./genres";
import NavBar from "@/components/NavBar";
import RateSheet from "@/components/RateSheet";
import Reader from "@/components/Reader";
import ShelfSearch from "@/components/ShelfSearch";
import { extra } from "@/lib/extra";
import { diary } from "@/lib/diary";
import { noteCounts } from "@/lib/notes";
import { avatars, names } from "@/lib/people";
import { withPhotos } from "@/lib/photos";
import { reading, readingYear } from "@/lib/reading";
import { swapNews } from "@/lib/offers";
import { about } from "@/lib/profile";
import { requireUser } from "@/lib/session";
import { swap } from "@/lib/swap";
import { shelf } from "@/lib/shelf";
import { finishBook } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string; tab?: string; added?: string }> };
type Book = { id: string; title: string; author: string | null; status: string; finished_on: string | null; cover?: string | null; rating: number | null; genre?: string | null };

export default async function Books({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const t = diary[locale];
  const w = shelf[locale];
  const [{ data, error }, who, photos] = await Promise.all([
    supabase.from("books").select("*").neq("status", "owned").order("created_at", { ascending: false }),
    names(supabase, [user.id]),
    avatars(supabase, [user.id]),
  ]);
  const news = await swapNews(supabase, user.id, about(user.user_metadata)?.country);
  const notes = await noteCounts(supabase);
  const books: Book[] = await withPhotos(supabase, locale, (data ?? []) as Book[]);
  const { error: problem, tab, added } = await searchParams;
  const failed = Boolean(error) || Boolean(problem);
  const { level } = readingYear(books.filter((b) => b.status === "finished").map((b) => b.finished_on));
  const current = books.filter((b) => b.status === "reading");
  const rows = (["finished", "planned", "dropped"] as const)
    .map((status) => ({ status, list: books.filter((b) => b.status === status) }))
    .filter((row) => row.list.length);
  // Right after adding, open the group the book went to.
  const asked = rows.findIndex((row) => row.status === tab);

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
      {/^\d+$/.test(added ?? "") && <p role="status">{extra[locale].added.replace("{n}", added!)}</p>}
      {news.matches.length > 0 && <p><Link className="news" href={`/${locale}/swap`}>{swap[locale].nearby}: {news.matches.map((o) => o.title).join(", ")}</Link></p>}

      {current.map((b) => (
        <section key={b.id} className="current">
          <Link href={`/${locale}/books/${b.id}`}><Cover title={b.title} author={b.author} src={b.cover} notes={notes.get(b.id)} /></Link>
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

      <ShelfSearch books={books.map(({ id, title, author, cover }) => ({ id, title, author, cover, notes: notes.get(id) }))} locale={locale} label={extra[locale].find} nothing={extra[locale].nothing}>
      {/* One group at a time, so a long "finished" shelf never pushes "want to read" off the screen. */}
      {rows.length > 0 && (
        <BookTabs
          remember="bb-shelf"
          start={asked >= 0 ? asked : undefined}
          labels={rows.map(({ status, list }) => `${t.statuses[status]} · ${list.length}`)}
          panels={rows.map(({ status, list }) => status === "finished" ? (
            <FinishedShelf key={status} locale={locale} words={sortWords[locale]} add={{ href: `/${locale}/books/add`, label: w.addBook }}
              // Genres need the database column and the AI, which only the Cloudflare site has.
              detect={aiReady() && "genre" in list[0] ? detectGenres : undefined}
              books={list.map((b) => ({ id: b.id, title: b.title, author: b.author, cover: b.cover, notes: notes.get(b.id), year: b.finished_on?.slice(0, 4) ?? "", genre: isGenre(b.genre) ? genreName(locale, b.genre) : "", rating: Number(b.rating ?? 0) }))} />
          ) : (
            <ul className="bookcase" key={status}>
              {list.map((b) => (
                <li key={b.id}>
                  <Link href={`/${locale}/books/${b.id}`} aria-label={b.title}>
                    <Cover title={b.title} author={b.author} src={b.cover} notes={notes.get(b.id)} />
                  </Link>
                </li>
              ))}
              {/* an empty place for the next book */}
              <li><Link className="next-book" href={`/${locale}/books/add`} aria-label={w.addBook}>+</Link></li>
            </ul>
          ))}
        />
      )}
      </ShelfSearch>

      <AutoCovers locale={locale} ids={books.filter((b) => !b.cover).map((b) => b.id)} />

      <NavBar locale={locale} supabase={supabase} user={user} here="books" news={news.count} />
    </main>
  );
}
