import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import Cover from "./Cover";
import ReadTimer from "./ReadTimer";
import { saveMinutes } from "@/app/[locale]/books/actions";
import type { Locale } from "@/lib/i18n";
import { withPhotos } from "@/lib/photos";
import { shelf } from "@/lib/shelf";

type Book = { id: string; title: string; author: string | null; cover?: string | null };

/** The books being read now, at the top of the start page: the timer is one tap away. */
export default async function NowReading({ locale, supabase }: { locale: Locale; supabase: SupabaseClient }) {
  const { data } = await supabase.from("books").select("*").eq("status", "reading").order("created_at", { ascending: false }).limit(3);
  const books = (await withPhotos(supabase, locale, (data ?? []) as Book[])) as Book[];
  if (!books.length) return null;
  return (
    <div className="nowread">
      {books.map((b) => (
        <section key={b.id} className="current">
          <Link href={`/${locale}/books/${b.id}`}><Cover title={b.title} author={b.author} src={b.cover} /></Link>
          <div>
            <small>{shelf[locale].now}</small>
            <h2>{b.title}</h2>
            <ReadTimer locale={locale} id={b.id} reading save={saveMinutes} />
          </div>
        </section>
      ))}
    </div>
  );
}
