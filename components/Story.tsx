import type { SupabaseClient } from "@supabase/supabase-js";
import { spine } from "@/lib/books";
import type { Locale } from "@/lib/i18n";
import { levelFor, reading } from "@/lib/reading";
import { share, sharePath } from "@/lib/share";
import { shelf } from "@/lib/shelf";
import StoryShare from "./StoryShare";

type Book = { id: string; title: string; author: string | null; legal_url: string | null; rating: number | string | null; cover: string | null; finished_on: string | null };

/** The share button of a finished book: it sends a story picture together with the link. */
export default async function Story({ supabase, locale, book }: { supabase: SupabaseClient; locale: Locale; book: Book }) {
  const year = String(new Date().getFullYear());
  const { count } = book.finished_on?.startsWith(year)
    ? await supabase.from("books").select("id", { count: "exact", head: true }).eq("status", "finished").gte("finished_on", `${year}-01-01`)
    : { count: 0 };
  const level = levelFor(count ?? 0);
  const t = reading[locale];
  return (
    <StoryShare
      label={shelf[locale].share}
      copied={share[locale].copied}
      path={sharePath(locale, book)}
      title={book.title}
      author={book.author ?? ""}
      rating={Number(book.rating ?? 0)}
      done={t.read}
      cover={book.cover ? `/${locale}/books/${book.id}/cover` : ""}
      colour={spine(book.title)}
      panda={level >= 0 ? `/art/p${level}.png` : ""}
      count={level >= 0 ? t.books.replace("{n}", String(count)) : ""}
    />
  );
}
