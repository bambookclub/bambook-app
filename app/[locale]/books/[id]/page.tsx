import { after } from "next/server";
import { alarm } from "@/lib/alarm";
import { pace } from "@/lib/pace";
import Back from "@/components/Back";
import NavBar from "@/components/NavBar";
import Link from "next/link";
import { Suspense } from "react";
import BookTabs from "@/components/BookTabs";
import More from "@/components/More";
import PhotoCover from "@/components/PhotoCover";
import { withPhotos } from "@/lib/photos";
import { notFound } from "next/navigation";
import Stars from "@/components/Stars";
import Story from "@/components/Story";
import { describe, mend } from "@/lib/books";
import { diary, statuses } from "@/lib/diary";
import { requireUser } from "@/lib/session";
import { shelf } from "@/lib/shelf";
import Cover from "@/components/Cover";
import Progress from "@/components/Progress";
import ReadTimer from "@/components/ReadTimer";
import RateSheet from "@/components/RateSheet";
import AutoGenres from "@/components/AutoGenres";
import { review } from "@/lib/review";
import { social } from "@/lib/social";
import { aiReady } from "@/lib/ai";
import { spent, timerWords } from "@/lib/timer";
import { marks } from "@/lib/marks";
import { mySharing, together } from "@/lib/together";
import { saveReview } from "../../together/actions";
import { wish } from "@/lib/wish";
import { wishBook } from "../../wishes/actions";
import { bulkWords, monthNames } from "@/lib/bulk";
import { genreName, isGenre, sortWords } from "@/lib/genres";
import { addNote, deleteBook, deleteNote, finishBook, deleteMark, logReading, removePhoto, renameBook, saveMinutes, savePhoto, setHidden, setMinutes, updateBook, updateNote } from "../actions";
import { block } from "@/lib/block";
import { fix } from "@/lib/fix";

type Props = { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ error?: string; sent?: string; rate?: string; tab?: string }> };

async function About({ book, more, less, none }: { book: { title: string; author: string | null; legal_url: string | null }; more: string; less: string; none: string }) {
  // Without the description the page stands; the owner still hears that it could not be asked.
  const text = await describe(book).catch((error) => {
    console.error("book description", String(error).replace(/key=[^&\s]+/, "key=…"));
    after(alarm);
    return "";
  });
  return text ? <More text={text} more={more} less={less} /> : <p className="muted">{none}</p>;
}

export default async function Book({ params, searchParams }: Props) {
  const { id, locale: raw } = await params;
  const { supabase, user, locale } = await requireUser(raw);
  const t = diary[locale];
  const { data: row } = await supabase.from("books").select("*").eq("id", id).maybeSingle();
  if (!row) notFound();
  const [book] = await withPhotos(supabase, locale, [row]);
  const { data: notes } = await supabase.from("notes").select("id, kind, body").eq("book_id", id).order("created_at");
  const { error, sent, rate, tab } = await searchParams;
  // Null until the table is there: the page then simply has no counter.
  const logged = await marks(supabase, book.id);
  const read = book.status === "reading" ? logged : null;
  const sw = shelf[locale];
  const rating = Number(book.rating ?? 0);
  const r = review[locale];
  const failed = Boolean(error);
  const s = social[locale];
  const w = together[locale];
  const sharing = book.status === "finished" ? await mySharing(supabase, user.id) : null;
  const mine = sharing ? (await supabase.from("reviews").select("body").eq("book_id", book.id).maybeSingle()).data : null;
  const wished = Boolean((await supabase.from("wishes").select("id").eq("user_id", user.id).eq("title", book.title).limit(1)).data?.length);
  const hidden = (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={book.id} />
    </>
  );

  return (
    <main className="bookpage">
      <p><Back href={`/${locale}/books`} close={sw.close} /></p>
      <header>
        <Cover title={book.title} author={book.author} src={book.cover} />
        <div>
          <h1>{book.title}</h1>
          {book.author && <p className="muted">{mend(book.author)}</p>}
          {isGenre(row.genre) && <p className="muted"><small>{genreName(locale, row.genre)}</small></p>}
          {rating > 0 && (
            <p className="given" aria-label={`${sw.star}: ${rating}`}>
              <span style={{ "--given": `${rating * 20}%` } as React.CSSProperties}>★★★★★</span> {rating.toLocaleString(locale)}
            </p>
          )}
        </div>
      </header>
      {failed && <p role="alert">{t.error}</p>}
      {(!row.cover || book.ownPhoto) && <PhotoCover action={savePhoto} locale={locale} id={book.id} label={sw.photo} error={t.error} />}
      {sent && <p role="status">{s.sent}</p>}
      {aiReady() && "genre" in row && !row.genre && <AutoGenres locale={locale} ids={[book.id]} />}

      {/* Stays after the book is finished, so a clock left running is not lost. */}
      {"minutes" in row && <ReadTimer locale={locale} id={book.id} reading={book.status === "reading"} open={book.status === "reading"} save={saveMinutes} />}
      {Number(row.minutes) > 0 && <p className="center muted">{timerWords[locale].total.replace("{t}", spent(Number(row.minutes), locale))}</p>}
      {read && <Progress locale={locale} id={book.id} marks={read} action={logReading} />}

      {(book.status === "planned" || book.status === "dropped") && (
        <form action={updateBook}>
          {hidden}
          <button className="button quiet wide" name="status" value="reading">{sw.begin}</button>
        </form>
      )}
      {book.status !== "finished" && (
        <form action={finishBook}>
          {hidden}
          <RateSheet open={sw.finish} title={book.title} author={book.author ?? undefined} cover={book.cover ?? undefined} hint={sw.five} done={sw.done} close={sw.close} star={sw.star} />
        </form>
      )}
      <Story supabase={supabase} locale={locale} user={user.id} book={book} />
      {book.status !== "planned" || user.app_metadata?.provider === "guest" ? null : wished ? (
        <p className="center"><Link href={`/${locale}/wishes`}>🎁 {wish[locale].inWishlist}</Link></p>
      ) : (
        <form action={wishBook} className="center">{hidden}<button className="button quiet wide">🎁 {wish[locale].toWishlist}</button></form>
      )}

      <BookTabs labels={[sw.about, sw.note]} start={tab === "notes" ? 1 : 0}
        panels={[<>
      <Suspense fallback={<p className="muted">…</p>}>
        <About book={book} more={sw.more} less={sw.less} none={sw.noAbout} />
      </Suspense>
      {book.legal_url && <p><a href={book.legal_url} target="_blank" rel="noopener noreferrer">{t.legal} ↗</a></p>}
      <details className="edit" open={Boolean(rate)}>
        <summary>{sw.edit}</summary>

      <form action={renameBook} className="stack" key={`${book.title}|${row.author}`}>
        {hidden}
        <label>{t.bookTitle}<input name="title" required maxLength={300} defaultValue={book.title} /></label>
        <label>{t.author}<input name="author" maxLength={200} defaultValue={mend(row.author ?? "")} /></label>
        <button className="button">{t.save}</button>
      </form>

      {book.status === "finished" && (
        <form action={updateBook} className="stack" key={`${book.rating}-${rate}-${row.finished_on}-${book.pages}`}>
          {hidden}
          <input type="hidden" name="status" value="finished" />
          {rate && <p role="alert">{r.needRating}</p>}
          <Stars label={t.rating} start={Number(book.rating ?? 0)} />
          <label>{bulkWords[locale].monthRead}
            <select name="month" defaultValue={row.finished_on?.slice(5, 7)}>
              {monthNames(locale).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select>
          </label>
          <label>{sortWords[locale].yearRead}
            <select name="year" defaultValue={row.finished_on?.slice(0, 4)}>
              {Array.from({ length: new Date().getFullYear() - 1949 }, (_, i) => String(new Date().getFullYear() - i)).map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
          {"pages" in book && (
            <label>{pace[locale].total}<input name="pages" type="number" inputMode="numeric" min={1} max={20000} defaultValue={String(book.pages ?? "")} /></label>
          )}
          <ul className="muted">
            {r.hints.map((hint, i) => <li key={hint}>★ {5 - i}: {hint}</li>)}
          </ul>
          <button className="button">{t.save}</button>
        </form>
      )}

      {/* A wrong picture from the catalogue, or a poor photo of one's own. */}
      {row.cover && !book.ownPhoto && <PhotoCover action={savePhoto} locale={locale} id={book.id} label={sw.photo} error={t.error} />}
      {book.ownPhoto && (
        <form action={removePhoto}>
          {hidden}
          <button className="button quiet wide">{fix[locale].noPhoto}</button>
        </form>
      )}

      {Number(row.minutes) > 0 && (
        <form action={setMinutes} className="stack" key={row.minutes}>
          {hidden}
          <label>{fix[locale].minutes}<input name="minutes" type="number" inputMode="numeric" min={0} max={100000} required defaultValue={row.minutes} /></label>
          <button className="button">{t.save}</button>
        </form>
      )}

      {Boolean(logged?.length) && (
        <details>
          <summary>{fix[locale].marks}</summary>
          <ul className="cards">
            {[...logged!].reverse().map((m) => (
              <li key={m.day}>
                <p>{new Date(`${m.day}T00:00:00Z`).toLocaleDateString(locale, { timeZone: "UTC" })}: {m.unit === "percent" ? `${m.pos.toLocaleString(locale)}%` : `${m.pos} / ${m.total}`}</p>
                <form action={deleteMark}>
                  {hidden}
                  <input type="hidden" name="day" value={m.day} />
                  <details><summary>{t.remove}</summary><button>{t.confirm}</button></details>
                </form>
              </li>
            ))}
          </ul>
        </details>
      )}

      {/* The rare ways back: stop reading, or undo a book marked by mistake. */}
      {(book.status === "reading" || book.status === "finished") && (
        <form action={updateBook}>
          {hidden}
          {book.status === "reading"
            ? <button className="button quiet wide" name="status" value="dropped">{sw.drop}</button>
            : <button className="button quiet wide" name="status" value="reading">{sw.again}</button>}
        </form>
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

      {"hidden" in book && (
        <form action={setHidden}>
          {hidden}
          {book.hidden ? <p className="muted">{block[locale].hidden}</p> : <input type="hidden" name="hidden" value="yes" />}
          <button className="button quiet wide">{book.hidden ? block[locale].show : block[locale].hide}</button>
        </form>
      )}

      <form action={deleteBook}>
        {hidden}
        <details><summary>{t.remove}: {book.title}</summary><button>{t.confirm}</button></details>
      </form>
      </details>
        </>,
        <>
      <ul className="cards">
        {notes?.map((n) => (
          <li key={n.id}>
            <small>{n.kind === "quote" ? t.quote : t.note}</small>
            <p className="note">{n.body}</p>
            <details>
              <summary>{sw.edit}</summary>
              <form action={updateNote} className="stack" key={n.body}>
                {hidden}
                <input type="hidden" name="note" value={n.id} />
                <textarea name="body" required maxLength={5000} rows={4} defaultValue={n.body} aria-label={t.text} />
                <button className="button">{t.save}</button>
              </form>
            </details>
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
        </>]}
      />
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
