import Link from "next/link";
import { diary, statuses } from "@/lib/diary";
import { requireUser } from "@/lib/session";
import { addBook } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> };

export default async function Books({ params, searchParams }: Props) {
  const { supabase, locale } = await requireUser((await params).locale);
  const t = diary[locale];
  const { data: books, error } = await supabase
    .from("books")
    .select("id, title, author, status, rating")
    .order("created_at", { ascending: false });
  const failed = Boolean(error) || Boolean((await searchParams).error);

  return (
    <main>
      <p><Link href={`/${locale}`}>← BamBook Club</Link></p>
      <h1>{t.myBooks}</h1>
      {failed && <p role="alert">{t.error}</p>}
      <form action={addBook} className="stack">
        <input type="hidden" name="locale" value={locale} />
        <input name="title" required maxLength={300} placeholder={t.bookTitle} aria-label={t.bookTitle} />
        <input name="author" maxLength={200} placeholder={t.author} aria-label={t.author} />
        <select name="status" aria-label={t.status}>
          {statuses.map((s) => <option key={s} value={s}>{t.statuses[s]}</option>)}
        </select>
        <button className="button">{t.add}</button>
      </form>
      {books?.length === 0 && <p>{t.empty}</p>}
      <ul className="cards">
        {books?.map((b) => (
          <li key={b.id}>
            <Link href={`/${locale}/books/${b.id}`}>{b.title}</Link>
            <br />
            <small>{[b.author, t.statuses[b.status as keyof typeof t.statuses], b.rating && `★ ${b.rating}`].filter(Boolean).join(" · ")}</small>
          </li>
        ))}
      </ul>
    </main>
  );
}
