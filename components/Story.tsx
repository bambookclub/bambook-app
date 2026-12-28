import type { SupabaseClient } from "@supabase/supabase-js";
import { recommend } from "@/app/[locale]/friends/actions";
import { spine } from "@/lib/books";
import type { Locale } from "@/lib/i18n";
import { friendIds, names } from "@/lib/people";
import { levelFor, reading } from "@/lib/reading";
import { invite } from "@/lib/invite";
import { share, sharePath } from "@/lib/share";
import { shelf } from "@/lib/shelf";
import { social } from "@/lib/social";
import ShareSheet from "./ShareSheet";

type Book = { id: string; title: string; author: string | null; rating: number | string | null; cover: string | null; status: string; finished_on: string | null; legal_url?: string | null };

/** The share button of a book. A finished one goes out as a story picture, any other as a link. */
export default async function Story({ supabase, locale, user, book }: { supabase: SupabaseClient; locale: Locale; user: string; book: Book }) {
  const finished = book.status === "finished";
  const year = String(new Date().getFullYear());
  const { count } = finished && book.finished_on?.startsWith(year)
    ? await supabase.from("books").select("id", { count: "exact", head: true }).eq("status", "finished").gte("finished_on", `${year}-01-01`)
    : { count: 0 };
  const level = levelFor(count ?? 0);
  const t = reading[locale];
  const s = social[locale];
  const friends = [...(await names(supabase, await friendIds(supabase, user)))];
  return (
    <ShareSheet
      locale={locale}
      book={book.id}
      title={book.title}
      path={sharePath(locale, book)}
      friends={friends}
      send={recommend}
      note={`${invite[locale].book.replace("{n}", book.title)}${book.author ? ` — ${book.author}` : ""}`}
      words={{ share: shelf[locale].share, close: shelf[locale].close, friends: s.recommend, message: s.message, invite: s.inviteFriend, outside: outside[locale], copied: share[locale].copied }}
      story={finished ? {
        title: book.title,
        author: book.author ?? "",
        rating: Number(book.rating ?? 0),
        done: t.read,
        cover: !book.cover ? "" : book.cover.startsWith("/") ? book.cover : `/${locale}/books/${book.id}/cover`,
        colour: spine(book.title),
        panda: level >= 0 ? `/art/p${level}.png` : "",
        count: level >= 0 ? t.books.replace("{n}", String(count)) : "",
      } : undefined}
    />
  );
}

const outside: Record<Locale, string> = { uk: "Інші застосунки", pl: "Inne aplikacje", en: "Other apps", ru: "Другие приложения", de: "Andere Apps", fr: "Autres applications" };
