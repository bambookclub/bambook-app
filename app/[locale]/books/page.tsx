import Where from "@/components/Where";
import { marks } from "@/lib/marks";
import { wish } from "@/lib/wish";
import { invite } from "@/lib/invite";
import Back from "@/components/Back";
import Link from "next/link";
import AutoCovers from "@/components/AutoCovers";
import BookTabs from "@/components/BookTabs";
import Cover from "@/components/Cover";
import FinishedShelf from "@/components/FinishedShelf";
import { bulkWords } from "@/lib/bulk";
import { recapWords, shownYear } from "@/lib/recap";
import { aiReady } from "@/lib/ai";
import { genreName, genres, isGenre, sortWords } from "@/lib/genres";
import AutoGenres from "@/components/AutoGenres";
import NavBar from "@/components/NavBar";
import Reader from "@/components/Reader";
import ShelfSearch from "@/components/ShelfSearch";
import { extra } from "@/lib/extra";
import { fix } from "@/lib/fix";
import { diary } from "@/lib/diary";
import { noteCounts, notesTitle } from "@/lib/notes";
import { avatars, names } from "@/lib/people";
import { withPhotos } from "@/lib/photos";
import { reading, readingYear } from "@/lib/reading";
import { timerWords } from "@/lib/timer";
import { swapNews } from "@/lib/offers";
import { about } from "@/lib/profile";
import { requireUser } from "@/lib/session";
import { swap } from "@/lib/swap";
import { shelf } from "@/lib/shelf";
import { editMany } from "./actions";
import { inboxTitle } from "@/lib/fixed";
import { inbox } from "@/lib/inbox";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string; tab?: string; added?: string }> };
type Book = { id: string; title: string; author: string | null; status: string; finished_on: string | null; cover?: string | null; rating: number | null; genre?: string | null };

export default async function Books({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const t = diary[locale];
  const w = shelf[locale];
  const [{ data, error }, who, photos, news, notes, messages, logged] = await Promise.all([
    supabase.from("books").select("*").neq("status", "owned").order("created_at", { ascending: false }),
    names(supabase, [user.id]),
    avatars(supabase, [user.id]),
    // Together, not one after another: each is a trip to the database.
    swapNews(supabase, user.id, about(user.user_metadata)?.country),
    noteCounts(supabase),
    inbox(supabase, locale),
    marks(supabase),
  ]);
  // Marks that cannot be read leave the card without its bar, nothing more.
  const read = logged ?? [];
  const books = (await withPhotos(supabase, locale, (data ?? []) as Book[])) as Book[];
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
      {messages.length > 0 && <p><Link className="button quiet wide" href={`/${locale}/inbox`}>🔔 {inboxTitle[locale]} · +{messages.length}</Link></p>}
      {failed && <p role="alert">{t.error}</p>}
      {/^\d+$/.test(added ?? "") && <p role="status">{extra[locale].added.replace("{n}", added!)}</p>}
      {news.matches.length > 0 && <p><Link className="news" href={`/${locale}/swap`}>{swap[locale].nearby}: {news.matches.map((o) => o.title).join(", ")}</Link></p>}

      {current.length > 1 && (
        <section className="current many">
          <small>{invite[locale].now}</small>
          <div className="covers">
            {current.map((b) => <Link key={b.id} href={`/${locale}/books/${b.id}`}><Cover title={b.title} author={b.author} src={b.cover} notes={notes.get(b.id)} /></Link>)}
          </div>
          <p><Link className="button quiet wide" href={`/${locale}/timer`}>{timerWords[locale].title} · {current.length}</Link></p>
        </section>
      )}
      {current.length === 1 && current.map((b) => (
        <section key={b.id} className="current">
          <Link href={`/${locale}/books/${b.id}`}><Cover title={b.title} author={b.author} src={b.cover} notes={notes.get(b.id)} /></Link>
          <div>
            <small>{w.now}</small>
            <h2>{b.title}</h2>
            {b.author && <p className="muted">{b.author}</p>}
            <Where locale={locale} id={b.id} marks={read} />
            <p><Link className="button quiet wide" href={`/${locale}/timer`}>{timerWords[locale].title}</Link></p>
          </div>
        </section>
      ))}


      {/* Offered around New Year, when people look back. */}
      {[11, 0].includes(new Date().getMonth()) && books.some((b) => (b.finished_on ?? "") >= `${shownYear(undefined) - 1}`) && (
        <p><Link className="button quiet wide" href={`/${locale}/year`}>{recapWords[locale].title.replace("{y}", String(shownYear(undefined)))}</Link></p>
      )}

      <ShelfSearch books={books.map(({ id, title, author, cover }) => ({ id, title, author, cover, notes: notes.get(id) }))} locale={locale} label={extra[locale].find} nothing={extra[locale].nothing}>
      {/* One group at a time, so a long "finished" shelf never pushes "want to read" off the screen. */}
      {!error && (
        <BookTabs
          remember="bb-shelf"
          start={start}
          periods={{ tab: rows.findIndex((row) => row.status === "finished"), locale, name: t.statuses.finished, dates: books.filter((b) => b.status === "finished").map((b) => b.finished_on?.slice(0, 7) ?? "") }}
          labels={rows.map(({ status, list }) => `${t.statuses[status]} · ${list.length}`)}
          panels={rows.map(({ status, list }) => (
            <FinishedShelf key={status} bulk={{ words: bulkWords[locale], save: editMany, genres: books.some((b) => "genre" in b) ? genres.map((g): [string, string] => [g, genreName(locale, g)]) : undefined }} unread={status !== "finished"} locale={locale} words={sortWords[locale]} // From "want to read" or "finished" the book goes straight there, without asking again.
              add={status === "dropped" ? { href: `/${locale}/books/add`, label: w.addBook } : { href: `/${locale}/books/add?to=${status}`, label: fix[locale].addTo.replace("{s}", t.statuses[status]) }}
              books={list.map((b) => ({ id: b.id, title: b.title, author: b.author, cover: b.cover, notes: notes.get(b.id), year: b.finished_on?.slice(0, 4) ?? "", month: b.finished_on?.slice(0, 7), genre: isGenre(b.genre) ? genreName(locale, b.genre) : "", rating: status === "finished" ? Number(b.rating ?? 0) : 0 }))} />
          ))}
        />
      )}
      </ShelfSearch>

      <AutoCovers locale={locale} ids={books.filter((b) => !b.cover).map((b) => b.id)} />

      {aiReady() && <AutoGenres locale={locale} ids={books.filter((b) => b.genre === null).map((b) => b.id)} />}

      <NavBar locale={locale} supabase={supabase} user={user} here="books" news={news.count} />
    </main>
  );
}
