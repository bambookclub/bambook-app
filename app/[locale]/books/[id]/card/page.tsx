import Back from "@/components/Back";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cover from "@/components/Cover";
import Story from "@/components/Story";
import { withPhotos } from "@/lib/photos";
import { levelFor, reading } from "@/lib/reading";
import { requireUser } from "@/lib/session";
import { shelf } from "@/lib/shelf";

export default async function Card({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id, locale: raw } = await params;
  const { supabase, user, locale } = await requireUser(raw);
  const w = shelf[locale];
  const { data: row } = await supabase.from("books").select("*").eq("id", id).maybeSingle();
  if (!row) notFound();
  const [book] = await withPhotos(supabase, locale, [row]);
  const today = new Date().toISOString().slice(0, 10);
  const year = today.slice(0, 4);
  const thisYear = book.finished_on?.startsWith(year);
  const { count } = thisYear
    ? await supabase.from("books").select("id", { count: "exact", head: true }).eq("status", "finished").gte("finished_on", `${year}-01-01`)
    : { count: 0 };
  const level = levelFor(count ?? 0);
  const rating = Number(book.rating ?? 0);

  return (
    <main className="done">
      <p><Back href={`/${locale}/books`} close={w.close} /></p>
      <article className="card">
        <Cover title={book.title} author={book.author} src={book.cover} />
        <h1>{book.title}</h1>
        {rating > 0 && (
          <p className="given" aria-label={`${w.star}: ${rating}`}>
            <span style={{ "--given": `${rating * 20}%` } as React.CSSProperties}>★★★★★</span> {rating.toLocaleString(locale)}
          </p>
        )}
        {book.finished_on && (
          <p className="muted">{new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(book.finished_on))}</p>
        )}
        {level >= 0 && (
          <div className="earned">
            <img src={`/art/p${level}.png`} alt={reading[locale].levels[level]} />
            <p>
              <strong>{reading[locale].books.replace("{n}", String(count))}</strong>
              {book.finished_on === today && level > levelFor((count ?? 0) - 1) && <span>{w.grew}</span>}
            </p>
          </div>
        )}
        <p className="brand">BamBookClub</p>
      </article>
      <Story supabase={supabase} locale={locale} user={user.id} book={book} />
      <p><Link className="button quiet wide" href={`/${locale}/books/add`}>{w.addBook}</Link></p>
      <p className="center"><Link href={`/${locale}/books/${book.id}?tab=notes`}>{w.note}</Link></p>
    </main>
  );
}
