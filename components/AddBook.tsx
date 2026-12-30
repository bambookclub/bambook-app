"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import type { Found } from "@/lib/books";
import type { diary } from "@/lib/diary";
import type { shelf } from "@/lib/shelf";
import { named, sameBook } from "@/lib/same";
import Link from "next/link";
import Cover from "./Cover";
import RateSheet from "./RateSheet";

type Props = {
  action: (form: FormData) => void; locale: string; q: string; results: Found[];
  t: (typeof diary)["en"]; w: (typeof shelf)["en"]; mine: { id: string; title: string; author: string | null }[]; hint: boolean; isbn: string; code: string; known: { title: string; author: string | null } | null; to?: "" | "planned" | "finished";
};

type Pick = { key: number; title: string; author: string; isbn: string; url: string; cover: string; rating: number };

/** The three places books can go. Finished ones ask for stars first. */
function Where({ books, t, w, rate, to }: { to: Props["to"]; books: Pick[]; t: Props["t"]; w: Props["w"]; rate: (key: number, stars: number) => void }) {
  const { pending } = useFormStatus();
  const [first] = books;
  return (
    <div className="where" role="group" aria-label={t.status}>
      {(["planned", "reading"] as const).filter((s) => !to || s === to).map((s) => (
        <button key={s} name="status" value={s} disabled={pending}>{t.statuses[s]}</button>
      ))}
      {(!to || to === "finished") && <RateSheet key={books.length} status="finished" open={t.statuses.finished} title={first.title} author={first.author} cover={first.cover}
        heading={books.length > 1 ? w.picked.replace("{n}", String(books.length)) : undefined}
        many={books.length > 1 ? books.map((b) => ({ key: b.key, title: b.title, author: b.author, cover: b.cover, stars: b.rating, onPick: (v: number) => rate(b.key, v) })) : undefined}
        hint={books.length > 1 ? w.eachRating : w.five} done={w.done} close={w.close} star={w.star} />}
    </div>
  );
}

/** Tick one book or several (a whole series), then say once where they go. */
export default function AddBook({ action, locale, q, results, t, w, mine, hint, isbn, code, known, to }: Props) {
  // -1 is "not in the list".
  // A remembered book comes ticked, with its words open to correction.
  const [picked, setPicked] = useState<number[]>(known ? [-1] : []);
  const [title, setTitle] = useState(known?.title ?? (isbn ? "" : q));
  const [author, setAuthor] = useState(known?.author ?? "");
  // Each of several books keeps its own stars, by its place in the list.
  const [stars, setStars] = useState<Record<number, number>>({});
  // A new search brings a new list. A catalogue may answer late, so what is being typed by hand stays.
  const [seen, setSeen] = useState(q);
  if (seen !== q) {
    const typing = !known && picked.includes(-1);
    setSeen(q);
    setPicked(known || typing ? [-1] : []);
    setStars({});
    if (!typing || title === seen) setTitle(known?.title ?? (isbn ? "" : q));
    if (!typing) setAuthor(known?.author ?? "");
  }
  // A book already on the shelf is opened instead of being added twice.
  const owned = (b: { title: string; author: string }) => mine.find((m) => sameBook(m, b));
  const twice = (r: Found) => Boolean(r.lang) && results.some((o) => o.lang && o.lang !== r.lang && named(o.title) === named(r.title));
  const manual = { title: title.trim(), author: author.trim(), isbn, url: "", cover: "" };
  const books = picked
    .map((i) => ({ ...(i < 0 ? manual : results[i]), key: i }))
    .filter((b) => b.title && !owned(b))
    // The scanned number belongs to one book: with several ticked there is no telling which.
    .map(({ key, title, author, isbn, url, cover }, _, all) => ({ key, title, author, isbn: code && all.length === 1 ? code : isbn, url, cover, rating: stars[key] ?? 0 }));
  // The boxes open with the searched words. Untouched, they are not a second book beside a picked one.
  const untouched = title === q && !author;
  const toggle = (i: number) => {
    if (i < 0 && !picked.includes(i) && picked.length && untouched) setTitle("");
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p.filter((x) => i < 0 || x >= 0 || !untouched), i]));
  };
  return (
    <form action={action} className="stack">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="books" value={JSON.stringify(books)} />

      {!results.length && hint && <p className="muted" role="status">{known ? w.known : isbn ? w.noBarcode : w.noMatch}</p>}

      <ul className="choices">
        {results.map((r, i) => {
          const have = owned(r);
          const on = picked.includes(i);
          const row = (
            <>
              <Cover title={r.title} src={r.cover} />
              <span><strong>{r.title}</strong><small>{[twice(r) && new Intl.DisplayNames([locale], { type: "language" }).of(r.lang!), r.author].filter(Boolean).join(" · ")}</small>{have && <small className="have">{w.onShelf}</small>}</span>
              <b className="mark" aria-hidden="true">{have ? "→" : on ? "✓" : "+"}</b>
            </>
          );
          return (
            <li key={i} className={on && !have ? "open" : ""}>
              {have
                ? <Link className="pick" href={`/${locale}/books/${have.id}`}>{row}</Link>
                : <button type="button" className="pick" aria-pressed={on} onClick={() => toggle(i)}>{row}</button>}
            </li>
          );
        })}
        <li className={picked.includes(-1) ? "open" : ""}>
          <button type="button" className="pick" aria-pressed={picked.includes(-1)} onClick={() => toggle(-1)}>
            <span><strong>{w.missing}</strong><small>{w.byTitle}</small></span>
            <b className="mark" aria-hidden="true">{picked.includes(-1) ? "✕" : "+"}</b>
          </button>
          {picked.includes(-1) && (
            <>
              {/* Enter in these boxes must not send the form with the first button's place */}
              <input value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} maxLength={300} placeholder={t.bookTitle} aria-label={t.bookTitle} />
              <input value={author} onChange={(e) => setAuthor(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} maxLength={200} placeholder={t.author} aria-label={t.author} />
              {owned(manual) && <Link className="have" href={`/${locale}/books/${owned(manual)!.id}`}>{w.onShelf} →</Link>}
            </>
          )}
        </li>
      </ul>

      {/* Always at the bottom of the screen, so nothing has to be scrolled to. */}
      {books.length > 0 && (
        <div className="chosen">
          <p aria-live="polite">{w.picked.replace("{n}", String(books.length))}.{!to && ` ${w.where}`}</p>
          <Where to={to} books={books} t={t} w={w} rate={(key, v) => setStars((s) => ({ ...s, [key]: v }))} />
        </div>
      )}
    </form>
  );
}
