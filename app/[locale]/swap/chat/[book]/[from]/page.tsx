import Link from "next/link";
import { notFound } from "next/navigation";
import Cover from "@/components/Cover";
import Refresh from "@/components/Refresh";
import { diary } from "@/lib/diary";
import { isId } from "@/lib/forms";
import { contact as reportTo } from "@/lib/privacy";
import { requireUser } from "@/lib/session";
import { swap } from "@/lib/swap";
import { sendMessage } from "../../../actions";

type Props = { params: Promise<{ locale: string; book: string; from: string }>; searchParams: Promise<{ error?: string }> };

export default async function Chat({ params, searchParams }: Props) {
  const { locale: raw, book, from } = await params;
  const { supabase, user, locale } = await requireUser(raw);
  if (!isId(book) || !isId(from)) notFound();
  const w = swap[locale];
  // The rules return the request only to its two people.
  const [{ data: ask }, { data: offer }, { data: messages }, { data: kept }] = await Promise.all([
    supabase.from("offer_requests").select("name").eq("book_id", book).eq("from_id", from).maybeSingle(),
    supabase.from("offers").select("user_id, title, author, cover, name").eq("book_id", book).maybeSingle(),
    supabase.from("offer_messages").select("id, author_id, body").eq("book_id", book).eq("from_id", from).order("created_at"),
    supabase.from("offer_contacts").select("contact").eq("book_id", book).maybeSingle(),
  ]);
  if (!ask || !offer) notFound();
  const owner = offer.user_id === user.id;
  const other = owner ? ask.name : offer.name;

  return (
    <main className="chat">
      <p><Link className="close" href={`/${locale}/swap${owner ? "?tab=mine" : ""}`} aria-label={w.title}>✕</Link></p>
      <header>
        <Cover title={offer.title} author={offer.author} src={offer.cover} />
        <div>
          <h1>{other}</h1>
          <p className="muted">{offer.title}</p>
          {!owner && kept && <p><b>{kept.contact}</b></p>}
        </div>
      </header>
      {(await searchParams).error && <p role="alert">{diary[locale].error}</p>}
      {messages?.length === 0 && <p className="muted">{w.empty}</p>}
      <ol className="talk">
        {messages?.map((m) => <li key={m.id} className={m.author_id === user.id ? "mine" : undefined}>{m.body}</li>)}
      </ol>
      <form action={sendMessage} className="say">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="book" value={book} />
        <input type="hidden" name="from" value={from} />
        <input name="body" required maxLength={1000} autoComplete="off" placeholder={w.message} aria-label={w.message} />
        <button className="button">{w.send}</button>
      </form>
      <p><small><a className="muted" href={`mailto:${reportTo}?subject=${encodeURIComponent(`Chat ${book}`)}`}>{w.report}</a></small></p>
      <Refresh seconds={8} />
    </main>
  );
}
