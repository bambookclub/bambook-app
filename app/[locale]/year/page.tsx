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
import { recap, recapWords, recapYear } from "@/lib/recap";
import { requireUser } from "@/lib/session";
import { share } from "@/lib/share";
import { invite } from "@/lib/invite";
import { shelf } from "@/lib/shelf";

type Book = { id: string; title: string; author: string | null; rating: number | string | null; cover: string | null; finished_on: string | null; genre?: string | null };

export default async function Year({ params }: { params: Promise<{ locale: string }> }) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const t = recapWords[locale];
  const year = recapYear();
  const { data, error } = await supabase.from("books").select("*").eq("status", "finished")
    .gte("finished_on", `${year}-01-01`).lte("finished_on", `${year}-12-31`);
  const books = await withPhotos(supabase, locale, (data ?? []) as Book[]);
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
              title, total: mine.total, finished: t.finished, bestLabel: t.best,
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
