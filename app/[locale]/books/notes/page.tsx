import Back from "@/components/Back";
import Link from "next/link";
import Cover from "@/components/Cover";
import NavBar from "@/components/NavBar";
import { diary } from "@/lib/diary";
import { noteCounts, notesTitle } from "@/lib/notes";
import { withPhotos } from "@/lib/photos";
import { requireUser } from "@/lib/session";

type Book = { id: string; title: string; author: string | null; cover?: string | null };

// The books that have notes or quotes; a tap opens them.
export default async function Notes({ params }: { params: Promise<{ locale: string }> }) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const counts = await noteCounts(supabase);
  const { data, error } = counts.size
    ? await supabase.from("books").select("*").in("id", [...counts.keys()]).order("title")
    : { data: [], error: null };
  const books: Book[] = await withPhotos(supabase, locale, (data ?? []) as Book[]);

  return (
    <main>
      <p><Back href={`/${locale}/profile`} /></p>
      <h1>{notesTitle[locale]}</h1>
      {error && <p role="alert">{diary[locale].error}</p>}
      <ul className="noted">
        {books.map((b) => (
          <li key={b.id}>
            <Link href={`/${locale}/books/${b.id}?tab=notes`}>
              <Cover title={b.title} author={b.author} src={b.cover} />
              <span><strong>{b.title}</strong>{b.author && <small className="muted">{b.author}</small>}</span>
              <em>{counts.get(b.id)}</em>
            </Link>
          </li>
        ))}
      </ul>
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
