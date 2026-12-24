"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import type { Found } from "@/lib/books";
import type { diary } from "@/lib/diary";
import type { shelf } from "@/lib/shelf";
import Cover from "./Cover";
import RateSheet from "./RateSheet";

type Props = {
  action: (form: FormData) => void; locale: string; q: string; results: Found[];
  t: (typeof diary)["en"]; w: (typeof shelf)["en"];
};

function Send({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button className="button" disabled={pending}>{label}</button>;
}

/** Pick a found book (or keep just the typed title), say where it goes, add. */
export default function AddBook({ action, locale, q, results, t, w }: Props) {
  const [picked, setPicked] = useState(results.length ? 0 : -1);
  const [status, setStatus] = useState("finished");
  const [title, setTitle] = useState(q);
  const [author, setAuthor] = useState("");
  const book = results[picked] ?? { title: title.trim(), author: author.trim(), isbn: "", url: "", cover: "" };
  return (
    <form action={action} className="stack">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="title" value={book.title} />
      <input type="hidden" name="author" value={book.author} />
      <input type="hidden" name="isbn" value={book.isbn} />
      <input type="hidden" name="url" value={book.url} />
      <input type="hidden" name="cover" value={book.cover} />

      <ul className="choices">
        {results.map((r, i) => (
          <li key={i}>
            <button type="button" aria-pressed={picked === i} onClick={() => setPicked(i)}>
              <Cover title={r.title} src={r.cover} />
              <span><strong>{r.title}</strong><small>{r.author}</small></span>
            </button>
          </li>
        ))}
        {results.length > 0 && (
          <li>
            <button type="button" aria-pressed={picked === -1} onClick={() => setPicked(-1)}>
              <span><strong>{w.missing}</strong><small>{w.byTitle}</small></span>
            </button>
          </li>
        )}
      </ul>
      {picked === -1 && (
        <>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={300} placeholder={t.bookTitle} aria-label={t.bookTitle} />
          <input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={200} placeholder={t.author} aria-label={t.author} />
        </>
      )}

      <div className="where" role="group" aria-label={t.status}>
        {(["planned", "reading", "finished"] as const).map((s) => (
          <button key={s} type="button" aria-pressed={status === s} onClick={() => setStatus(s)}>{t.statuses[s]}</button>
        ))}
      </div>

      {!book.title ? <button className="button" disabled>{t.add}</button>
        : status === "finished"
          ? <RateSheet key={`${picked}-${book.title}`} open={t.add} title={book.title} author={book.author} cover={book.cover} hint={w.five} done={w.done} close={w.close} star={w.star} />
          : <Send label={t.add} />}
    </form>
  );
}
