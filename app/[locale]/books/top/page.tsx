import Link from "next/link";
import { spine } from "@/lib/books";
import { diary, top } from "@/lib/diary";
import { requireUser } from "@/lib/session";

export default async function Top({ params }: { params: Promise<{ locale: string }> }) {
  const { supabase, locale } = await requireUser((await params).locale);
  const t = top[locale];
  const { data: books, error } = await supabase
    .from("books")
    .select("id, title, author, rating")
    .not("rating", "is", null)
    .order("rating", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(10);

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
    </main>
  );
}
