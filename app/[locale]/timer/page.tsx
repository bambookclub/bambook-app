import Link from "next/link";
import Back from "@/components/Back";
import Cover from "@/components/Cover";
import NavBar from "@/components/NavBar";
import ReadTimer from "@/components/ReadTimer";
import Where from "@/components/Where";
import { marks } from "@/lib/marks";
import { withPhotos } from "@/lib/photos";
import { requireUser } from "@/lib/session";
import { shelf } from "@/lib/shelf";
import { timerWords } from "@/lib/timer";
import { saveMinutes } from "../books/actions";

type Book = { id: string; title: string; author: string | null; cover?: string | null };

/** All the books in hand, each with its own clock. */
export default async function Timer({ params }: { params: Promise<{ locale: string }> }) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const { data } = await supabase.from("books").select("*").eq("status", "reading").order("created_at", { ascending: false });
  const books = (await withPhotos(supabase, locale, (data ?? []) as Book[])) as Book[];
  const read = (await marks(supabase)) ?? [];
  return (
    <main className="library nowread">
      <Back href={`/${locale}`} />
      <h1>{timerWords[locale].title}</h1>
      {books.map((b) => (
        <section key={b.id} className="current">
          <Link href={`/${locale}/books/${b.id}`}><Cover title={b.title} author={b.author} src={b.cover} /></Link>
          <div>
            <h2>{b.title}</h2>
            {/* One book only: the clock is already open, "start" is one tap away. */}
            <ReadTimer locale={locale} id={b.id} reading open={books.length === 1} save={saveMinutes} />
            <Where locale={locale} id={b.id} marks={read} />
          </div>
        </section>
      ))}
      {!books.length && <p><Link className="button quiet wide" href={`/${locale}/books`}>{shelf[locale].shelf}</Link></p>}
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
