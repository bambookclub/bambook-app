import Link from "next/link";
import { spine } from "@/lib/books";
import { diary, top } from "@/lib/diary";
import { requireUser } from "@/lib/session";
import { mySharing, together } from "@/lib/together";
import { setSharing } from "../../together/actions";

export default async function Top({ params }: { params: Promise<{ locale: string }> }) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const t = top[locale];
  const { data: books, error } = await supabase
    .from("books")
    .select("id, title, author, rating")
    .not("rating", "is", null)
    .order("rating", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(10);

  const w = together[locale];
  const sharing = await mySharing(supabase, user.id);
  const common = sharing ? (((await supabase.rpc("top_books")).data ?? []) as { title: string; author: string | null; average: number; votes: number }[]) : [];

  return (
    <main>
      <p><Link href={`/${locale}/books`}>← {diary[locale].myBooks}</Link></p>
      <h1>{t.title}</h1>
      {error && <p role="alert">{diary[locale].error}</p>}
      {books?.length === 0 && <p>{t.empty}</p>}
      <ol className="cards top">
        {books?.map((b) => (
          <li key={b.id} className="book" style={{ "--spine": spine(b.title) } as React.CSSProperties}>
            <Link href={`/${locale}/books/${b.id}`}>{b.title}</Link>
            {b.author && <p>{b.author}</p>}
            <p><span className="stars">★ {Number(b.rating)}</span></p>
          </li>
        ))}
      </ol>

      {sharing && (
        <section>
          <h2>{w.commonTitle}</h2>
          <p className="muted">{w.commonHint}</p>
          {common.length === 0 && <p>{w.commonEmpty}</p>}
          <ol className="cards top">
            {common.map((b) => (
              <li key={`${b.title}-${b.author}`} className="book" style={{ "--spine": spine(b.title) } as React.CSSProperties}>
                <strong>{b.title}</strong>
                {b.author && <p>{b.author}</p>}
                <p><span className="stars">★ {Number(b.average)}</span> ({w.votes}: {b.votes})</p>
              </li>
            ))}
          </ol>
          <form action={setSharing}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="what" value="ratings" />
            <button className={sharing.ratings ? "button quiet" : "button"} name="on" value={sharing.ratings ? "no" : "yes"}>
              {sharing.ratings ? w.stopRatings : w.joinRatings}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
