"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import type { Found } from "@/lib/books";
import type { diary } from "@/lib/diary";
import type { shelf } from "@/lib/shelf";
import { sameBook } from "@/lib/same";
import Link from "next/link";
import Cover from "./Cover";
import RateSheet from "./RateSheet";

type Props = {
  action: (form: FormData) => void; locale: string; q: string; results: Found[];
  t: (typeof diary)["en"]; w: (typeof shelf)["en"]; mine: { id: string; title: string; author: string | null }[]; hint: boolean;
};

/** The three places a book can go; one tap adds it. A finished book asks for stars first. */
function Where({ book, t, w }: { book: { title: string; author: string; cover: string }; t: Props["t"]; w: Props["w"] }) {
  const { pending } = useFormStatus();
  return (
    <div className="where" role="group" aria-label={t.status}>
      {(["planned", "reading"] as const).map((s) => (
        <button key={s} name="status" value={s} disabled={pending || !book.title}>{t.statuses[s]}</button>
      ))}
      {book.title
        ? <RateSheet key={book.title} status="finished" open={t.statuses.finished} title={book.title} author={book.author} cover={book.cover} hint={w.five} done={w.done} close={w.close} star={w.star} />
        : <button type="button" disabled>{t.statuses.finished}</button>}
    </div>
  );
}

/** Tap the right book and say where it goes, right under it. */
export default function AddBook({ action, locale, q, results, t, w, mine, hint }: Props) {
  // -1 is "not in the list".
  const [picked, setPicked] = useState<number | null>(null);
  const [title, setTitle] = useState(q);
  const [author, setAuthor] = useState("");
  const book = results[picked ?? -1] ?? { title: title.trim(), author: author.trim(), isbn: "", url: "", cover: "" };
  // A book already on the shelf is opened instead of being added twice.
  const owned = (b: { title: string; author: string }) => mine.find((m) => sameBook(m, b));
  const toggle = (i: number) => setPicked(picked === i ? null : i);
  return (
    <form action={action} className="stack">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="title" value={book.title} />
      <input type="hidden" name="author" value={book.author} />
      <input type="hidden" name="isbn" value={book.isbn} />
      <input type="hidden" name="url" value={book.url} />
      <input type="hidden" name="cover" value={book.cover} />

      {!results.length && hint && <p className="muted" role="status">{w.noMatch}</p>}

      <ul className="choices">
        {results.map((r, i) => {
          const have = owned(r);
          const row = (
            <>
              <Cover title={r.title} src={r.cover} />
              <span><strong>{r.title}</strong><small>{r.author}</small>{have && <small className="have">{w.onShelf}</small>}</span>
              <b className="mark" aria-hidden="true">{have ? "→" : picked === i ? "✓" : "+"}</b>
            </>
          );
          return (
            <li key={i} className={picked === i ? "open" : ""}>
              {have
                ? <Link className="pick" href={`/${locale}/books/${have.id}`}>{row}</Link>
                : <button type="button" className="pick" aria-expanded={picked === i} onClick={() => toggle(i)}>{row}</button>}
              {!have && picked === i && <Where book={book} t={t} w={w} />}
            </li>
          );
        })}
        <li className={picked === -1 ? "open" : ""}>
          <button type="button" className="pick" aria-expanded={picked === -1} onClick={() => toggle(-1)}>
            <span><strong>{w.missing}</strong><small>{w.byTitle}</small></span>
            <b className="mark" aria-hidden="true">{picked === -1 ? "✓" : "+"}</b>
          </button>
          {picked === -1 && (
            <>
              {/* Enter in these boxes must not send the form with the first button's place */}
              <input value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} maxLength={300} placeholder={t.bookTitle} aria-label={t.bookTitle} />
              <input value={author} onChange={(e) => setAuthor(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} maxLength={200} placeholder={t.author} aria-label={t.author} />
              {owned(book)
                ? <Link className="have" href={`/${locale}/books/${owned(book)!.id}`}>{w.onShelf} →</Link>
                : <Where book={book} t={t} w={w} />}
            </>
          )}
        </li>
      </ul>
    </form>
  );
}
