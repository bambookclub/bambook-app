import AutoPages from "@/components/AutoPages";
import Back from "@/components/Back";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import Recap from "@/components/Recap";
import { spine } from "@/lib/books";
import { diary } from "@/lib/diary";
import { genreName, isGenre } from "@/lib/genres";
import { cardAuthor } from "@/lib/latin";
import { withPhotos } from "@/lib/photos";
import { levelFor, reading } from "@/lib/reading";
import { marks } from "@/lib/marks";
import { pagesOf, pagesSince, recap, recapWords, shownYear } from "@/lib/recap";
import { requireUser } from "@/lib/session";
import { share } from "@/lib/share";
import { invite } from "@/lib/invite";
import { shelf } from "@/lib/shelf";

type Book = { id: string; title: string; author: string | null; rating: number | string | null; cover: string | null; finished_on: string | null; genre?: string | null; pages?: number | null };

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ y?: string }> };

export default async function Year({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const t = recapWords[locale];
  const year = shownYear((await searchParams).y);
  const now = new Date().getFullYear();
  const { data, error } = await supabase.from("books").select("*").eq("status", "finished");
  const all = (data ?? []) as Book[];
  // The years that have something to show, and always this one.
  const years = [...new Set([now, year, ...all.map((b) => Number(b.finished_on?.slice(0, 4))).filter((y) => y > 0 && y <= now)])].sort((a, b) => a - b);
  const [before, after] = [years[years.indexOf(year) - 1], years[years.indexOf(year) + 1]];
  const counted = year >= pagesSince;
  const logged = counted ? (await marks(supabase)) ?? [] : [];
  const thisOne = all.filter((b) => b.finished_on?.startsWith(String(year)));
  const books = await withPhotos(supabase, locale, thisOne.map((b) => ({ ...b, pages: counted ? pagesOf(b, logged) : null })));
  const mine = recap(books.map((b) => ({ ...b, rating: Number(b.rating ?? 0) })), year);
  const level = levelFor(mine.total);
  const number = (v: number) => `★ ${v.toLocaleString(locale, { maximumFractionDigits: 1 })}`;
  const author = await cardAuthor(mine.author, locale);
  const facts: [string, string][] = [
    [t.author, author],
    [t.genre, isGenre(mine.genre) ? genreName(locale, mine.genre) : ""],
    [t.average, mine.average ? number(mine.average) : ""],
  ];
  const title = t.title.replace("{y}", String(year));

  return (
    <main>
      <p><Back href={`/${locale}/profile`} /></p>
      <h1>{title}</h1>
      {years.length > 1 && (
        <nav className="month">
          {before ? <Link href={`/${locale}/year?y=${before}`} replace aria-label={String(before)}>‹</Link> : <span />}
          <b>{year}</b>
          {after ? <Link href={`/${locale}/year?y=${after}`} replace aria-label={String(after)}>›</Link> : <span />}
        </nav>
      )}
      {/* Only a column that exists comes back, empty or not. */}
      {counted && <AutoPages locale={locale} ids={books.filter((b) => !b.pages && "pages" in b).map((b) => b.id)} />}
      {error && <p role="alert">{diary[locale].error}</p>}
      {mine.total === 0 ? (
        <>
          <p className="muted">{t.none.replace("{y}", String(year))}</p>
          <p><Link className="button" href={`/${locale}/books/add`}>{shelf[locale].addBook}</Link></p>
        </>
      ) : (
        <>
          <Recap label={t.share} copied={share[locale].copied} note={invite[locale].year}
            card={{
              title, total: mine.total, finished: t.finished, pages: mine.pages ? mine.pages.toLocaleString(locale) : "", pagesLabel: t.pages, bestLabel: t.best,
              best: mine.best.map((b) => ({
                title: b.title,
                // The picture may only read images from our own address.
                cover: !b.cover ? "" : b.cover.startsWith("/") ? b.cover : `/${locale}/books/${b.id}/cover`,
                colour: spine(b.title),
                rating: number(b.rating),
              })),
              facts: facts.filter(([, value]) => value),
              panda: level >= 0 ? `/art/p${level}.png` : "",
              level: level >= 0 ? reading[locale].levels[level] : "",
            }} />
        </>
      )}
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
