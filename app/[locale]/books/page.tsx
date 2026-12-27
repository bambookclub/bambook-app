import { wish } from "@/lib/wish";
import Back from "@/components/Back";
import Link from "next/link";
import AutoCovers from "@/components/AutoCovers";
import BookTabs from "@/components/BookTabs";
import Cover from "@/components/Cover";
import FinishedShelf from "@/components/FinishedShelf";
import Goal from "@/components/Goal";
import { bulkWords } from "@/lib/bulk";
import { recapWords, recapYear } from "@/lib/recap";
import { aiReady } from "@/lib/ai";
import { genreName, genres, isGenre, sortWords } from "@/lib/genres";
import { detectGenres } from "./genres";
import NavBar from "@/components/NavBar";
import RateSheet from "@/components/RateSheet";
import Reader from "@/components/Reader";
import ReadTimer from "@/components/ReadTimer";
import ShelfSearch from "@/components/ShelfSearch";
import { extra } from "@/lib/extra";
import { pace } from "@/lib/pace";
import { diary } from "@/lib/diary";
import { noteCounts, notesTitle } from "@/lib/notes";
import { avatars, names } from "@/lib/people";
import { withPhotos } from "@/lib/photos";
import { reading, readingYear } from "@/lib/reading";
import { swapNews } from "@/lib/offers";
import { about } from "@/lib/profile";
import { requireUser } from "@/lib/session";
import { swap } from "@/lib/swap";
import { shelf } from "@/lib/shelf";
import { editMany, finishBook, saveGoal, saveMinutes } from "./actions";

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
  // Together, not one after another: each is a trip to the database.
  const [news, notes, books] = await Promise.all([
    swapNews(supabase, user.id, about(user.user_metadata)?.country),
    noteCounts(supabase),
    withPhotos(supabase, locale, (data ?? []) as Book[]) as Promise<Book[]>,
  ]);
  const { error: problem, tab, added } = await searchParams;
  const failed = Boolean(error) || Boolean(problem);
  const { level } = readingYear(books.filter((b) => b.status === "finished").map((b) => b.finished_on));
  const year = String(new Date().getFullYear());
  const thisYear = books.filter((b) => b.status === "finished" && b.finished_on?.startsWith(year)).length;
  const current = books.filter((b) => b.status === "reading");
  const rows = (["finished", "planned", "dropped"] as const)
    .map((status) => ({ status, list: books.filter((b) => b.status === status) }))
    // "Finished" and "want to read" are always there, also on a new, empty shelf.
    .filter((row) => row.list.length || row.status !== "dropped");
  // Right after adding, open the group the book went to.
  const asked = rows.findIndex((row) => row.status === tab);
  // Otherwise "finished" first, unless only "want to read" has books.
  const start = asked >= 0 ? asked : !rows[0].list.length && rows[1].list.length ? 1 : undefined;

  return (
    <main className="library">
      <Back href={`/${locale}`} />
      <header>
        <h1>{w.shelf}</h1>
        <Link href={`/${locale}/profile`}>
          <Reader name={who.get(user.id) ?? reading[locale].you} photo={photos.get(user.id)} level={level} label={reading[locale].levels[level]} />
        </Link>
      </header>
      {user.app_metadata?.provider !== "guest" && <p><Link className="button quiet wide" href={`/${locale}/wishes`}>🎁 {wish[locale].mine}</Link></p>}
      {notes.size > 0 && <p><Link className="button quiet wide" href={`/${locale}/books/notes`}>{notesTitle[locale]} · {[...notes.values()].reduce((a, n) => a + n, 0)}</Link></p>}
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
            <ReadTimer locale={locale} id={b.id} reading save={saveMinutes} />
            <form action={finishBook}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={b.id} />
              <RateSheet open={w.finish} title={b.title} author={b.author ?? undefined} cover={b.cover ?? undefined} hint={w.five} done={w.done} close={w.close} star={w.star} />
            </form>
            <p><Link className="button quiet wide" href={`/${locale}/books/${b.id}`}>{pace[locale].mark}</Link></p>
          </div>
        </section>
      ))}

      {books.length > 0 && <p><Link className="button quiet wide" href={`/${locale}/reading`}>{pace[locale].open}</Link></p>}
      {books.length > 0 && <Goal locale={locale} goal={Number(user.user_metadata?.bb_goal) || 0} done={thisYear} action={saveGoal} />}

      {/* Offered around New Year, when people look back. */}
      {[11, 0].includes(new Date().getMonth()) && books.some((b) => b.finished_on?.startsWith(String(recapYear()))) && (
        <p><Link className="button quiet wide" href={`/${locale}/year`}>{recapWords[locale].title.replace("{y}", String(recapYear()))}</Link></p>
      )}

      <ShelfSearch books={books.map(({ id, title, author, cover }) => ({ id, title, author, cover, notes: notes.get(id) }))} locale={locale} label={extra[locale].find} nothing={extra[locale].nothing}>
      {/* One group at a time, so a long "finished" shelf never pushes "want to read" off the screen. */}
      {!error && (
        <BookTabs
          remember="bb-shelf"
          start={start}
          labels={rows.map(({ status, list }) => `${t.statuses[status]} · ${list.length}`)}
          panels={rows.map(({ status, list }) => (
            <FinishedShelf key={status} bulk={{ words: bulkWords[locale], save: editMany, genres: books.some((b) => "genre" in b) ? genres.map((g): [string, string] => [g, genreName(locale, g)]) : undefined }} unread={status !== "finished"} locale={locale} words={sortWords[locale]} add={{ href: `/${locale}/books/add`, label: w.addBook }}
              // Genres need the database column and the AI, which only the Cloudflare site has.
              detect={aiReady() && books.some((b) => "genre" in b) ? detectGenres : undefined}
              books={list.map((b) => ({ id: b.id, title: b.title, author: b.author, cover: b.cover, notes: notes.get(b.id), year: b.finished_on?.slice(0, 4) ?? "", genre: isGenre(b.genre) ? genreName(locale, b.genre) : "", rating: status === "finished" ? Number(b.rating ?? 0) : 0 }))} />
          ))}
        />
      )}
      </ShelfSearch>

      <AutoCovers locale={locale} ids={books.filter((b) => !b.cover).map((b) => b.id)} />

      <NavBar locale={locale} supabase={supabase} user={user} here="books" news={news.count} />
    </main>
  );
}
