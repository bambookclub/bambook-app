import Link from "next/link";
import { notFound } from "next/navigation";
import ReviewShare from "@/components/ReviewShare";
import ShareButton from "@/components/ShareButton";
import { diary, ratings, statuses } from "@/lib/diary";
import { requireUser } from "@/lib/session";
import { friendIds, names } from "@/lib/people";
import { review } from "@/lib/review";
import { share, sharePath } from "@/lib/share";
import { social } from "@/lib/social";
import { mySharing, together } from "@/lib/together";
import { saveReview } from "../../together/actions";
import { recommend } from "../../friends/actions";
import { addNote, deleteBook, deleteNote, updateBook } from "../actions";

type Props = { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ error?: string; sent?: string; rate?: string }> };

export default async function Book({ params, searchParams }: Props) {
  const { id, locale: raw } = await params;
  const { supabase, user, locale } = await requireUser(raw);
  const t = diary[locale];
  const { data: book } = await supabase.from("books").select("id, title, author, status, rating, legal_url").eq("id", id).maybeSingle();
  if (!book) notFound();
  const { data: notes } = await supabase.from("notes").select("id, kind, body").eq("book_id", id).order("created_at");
  const { error, sent, rate } = await searchParams;
  const r = review[locale];
  const failed = Boolean(error);
  const friends = await names(supabase, await friendIds(supabase, user.id));
  const s = social[locale];
  const w = together[locale];
  const sharing = book.status === "finished" ? await mySharing(supabase, user.id) : null;
  const mine = sharing ? (await supabase.from("reviews").select("body").eq("book_id", book.id).maybeSingle()).data : null;
  const hidden = (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={book.id} />
    </>
  );

  return (
    <main>
      <p><Link href={`/${locale}/books`}>← {t.back}</Link></p>
      <h1>{book.title}</h1>
      {book.author && <p>{book.author}</p>}
      {book.legal_url && <p><a href={book.legal_url} target="_blank" rel="noopener noreferrer">{t.legal} ↗</a></p>}
      {failed && <p role="alert">{t.error}</p>}
      <ShareButton path={sharePath(locale, book)} title={book.title} label={share[locale].button} copied={share[locale].copied} />

      {sent && <p role="status">{s.sent}</p>}
      {friends.size > 0 && (
        <details>
          <summary>{s.recommend}</summary>
          <form action={recommend} className="stack">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="book" value={book.id} />
            <select name="other" aria-label={s.friends}>
              {[...friends].map(([friend, name]) => <option key={friend} value={friend}>{name}</option>)}
            </select>
            <textarea name="message" maxLength={1000} rows={2} placeholder={s.message} aria-label={s.message} />
            <button className="button">{s.send}</button>
          </form>
        </details>
      )}

      <form action={updateBook} className="stack" key={`${book.status}-${book.rating}-${rate}`}>
        {hidden}
        {rate && <p role="alert">{r.needRating}</p>}
        <label>{t.status}
          <select name="status" defaultValue={rate ? "finished" : book.status}>
            {statuses.map((s) => <option key={s} value={s}>{t.statuses[s]}</option>)}
          </select>
        </label>
        <label>{t.rating}
          <select name="rating" required={Boolean(rate)} defaultValue={book.rating ? String(Number(book.rating)) : ""}>
            <option value="">{t.noRating}</option>
            {ratings.map((r) => <option key={r} value={r}>★ {r}</option>)}
          </select>
        </label>
        <ul className="muted">
          {r.hints.map((hint, i) => <li key={hint}>★ {5 - i}: {hint}</li>)}
        </ul>
        <button className="button">{t.save}</button>
      </form>

      {book.status === "finished" && (
        <ReviewShare path={sharePath(locale, book)} title={book.title} label={r.button} textLabel={r.text} copied={share[locale].copied} />
      )}

      {sharing && (
        <form action={saveReview} className="stack" key={mine?.body ?? ""}>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="book" value={book.id} />
          <label>{w.reviewLabel}
            <textarea name="body" required maxLength={1000} rows={3} defaultValue={mine?.body ?? ""} />
          </label>
          <button className="button">{w.reviewSave}</button>
          {mine && <button className="button quiet" name="remove" value="yes">{w.reviewRemove}</button>}
        </form>
      )}

      <ul className="cards">
        {notes?.map((n) => (
          <li key={n.id}>
            <small>{n.kind === "quote" ? t.quote : t.note}</small>
            <p className="note">{n.body}</p>
            <form action={deleteNote}>
              {hidden}
              <input type="hidden" name="note" value={n.id} />
              <details><summary>{t.remove}</summary><button>{t.confirm}</button></details>
            </form>
          </li>
        ))}
      </ul>

      <form action={addNote} className="stack">
        {hidden}
        <select name="kind" aria-label={t.note}>
          <option value="note">{t.note}</option>
          <option value="quote">{t.quote}</option>
        </select>
        <textarea name="body" required maxLength={5000} rows={4} placeholder={t.text} aria-label={t.text} />
        <button className="button">{t.add}</button>
      </form>

      <form action={deleteBook}>
        {hidden}
        <details><summary>{t.remove}: {book.title}</summary><button>{t.confirm}</button></details>
      </form>
    </main>
  );
}
