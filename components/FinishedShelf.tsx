"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import Cover from "./Cover";

export type Shelved = { id: string; title: string; author: string | null; cover?: string | null; notes?: number; year: string; genre: string; rating: number };
type Words = { sort: string; added: string; year: string; author: string; genre: string; rating: string; title: string; none: string; detect: string; detectHint: string };
const orders = ["added", "year", "author", "genre", "rating", "title"] as const;

function Detect({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button className="button quiet" disabled={pending}>{pending ? "…" : label}</button>;
}

type Props = { books: Shelved[]; locale: string; words: Words; add: { href: string; label: string }; detect?: (form: FormData) => Promise<void> };

/** The finished shelf in the order the reader chooses; the choice is remembered on this device. */
export default function FinishedShelf({ books, locale, words, add, detect }: Props) {
  const [order, setOrder] = useState<(typeof orders)[number]>("added");
  useEffect(() => {
    const saved = orders.find((o) => o === localStorage.getItem("bb-order"));
    if (saved) setOrder(saved);
  }, []);
  const by = (a: string, b: string) => a.localeCompare(b, locale);
  // Surname last in most names: group and sort authors by it.
  const surname = (name: string) => name.split(",")[0].trim().split(/\s+/).pop() ?? "";
  const key = (b: Shelved) =>
    order === "year" ? b.year : order === "author" ? (b.author ?? "") : order === "genre" ? b.genre : order === "rating" ? (b.rating ? `★ ${b.rating.toLocaleString(locale)}` : "") : "";
  const sorted = [...books].sort((a, b) =>
    order === "year" ? by(b.year, a.year) : order === "author" ? by(surname(a.author ?? "") || "яяя", surname(b.author ?? "") || "яяя") || by(a.author ?? "", b.author ?? "") || by(a.title, b.title)
    : order === "genre" ? by(a.genre || "яяя", b.genre || "яяя") : order === "rating" ? b.rating - a.rating : order === "title" ? by(a.title, b.title) : 0);
  const groups: [string, Shelved[]][] = [];
  for (const book of sorted) {
    const name = order === "added" || order === "title" ? "" : key(book) || words.none;
    const last = groups[groups.length - 1];
    if (last && last[0] === name) last[1].push(book);
    else groups.push([name, [book]]);
  }
  return (
    <>
      <label className="order">{words.sort}
        <select value={order} onChange={(e) => { const next = e.target.value as typeof order; setOrder(next); localStorage.setItem("bb-order", next); }}>
          {orders.map((o) => <option key={o} value={o}>{words[o]}</option>)}
        </select>
      </label>
      {order === "genre" && detect && books.some((b) => !b.genre) && (
        <form action={detect} className="detect">
          <input type="hidden" name="locale" value={locale} />
          <Detect label={words.detect} />
          <p className="muted"><small>{words.detectHint}</small></p>
        </form>
      )}
      {groups.map(([name, list], i) => (
        <section key={`${order}-${i}`}>
          {name && <h3 className="group">{name} · {list.length}</h3>}
          <ul className="bookcase">
            {list.map((b) => (
              <li key={b.id}><Link href={`/${locale}/books/${b.id}`} aria-label={b.title}><Cover title={b.title} author={b.author} src={b.cover} notes={b.notes} /></Link></li>
            ))}
            {i === groups.length - 1 && <li><Link className="next-book" href={add.href} aria-label={add.label}>+</Link></li>}
          </ul>
        </section>
      ))}
    </>
  );
}
