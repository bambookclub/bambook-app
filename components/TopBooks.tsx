"use client";

import Link from "next/link";
import { useState } from "react";
import { bestBook, listWords, lists, ranked } from "@/lib/best";
import type { Locale } from "@/lib/i18n";
import Cover from "./Cover";

/** Ten books from a well-known ranking; a tap looks the book up to add it to "want to read". */
export default function TopBooks({ locale }: { locale: Locale }) {
  const [at, setAt] = useState(0);
  const w = listWords[locale];
  return (
    <section className="top-books">
      <select aria-label={w.pick} value={at} onChange={(e) => setAt(Number(e.target.value))}>
        {w.names.map((name, i) => <option key={i} value={i}>{name}</option>)}
      </select>
      <ol key={at}>
        {lists[at].map((key, i) => {
          const { title, author } = bestBook(key, locale);
          return (
            <li key={key}>
              <Link href={`/${locale}/books/add?q=${encodeURIComponent(`${title} ${author}`)}&to=planned`} aria-label={`${title}, ${author}`}><Cover title={title} author={author} src={`/cover/of?b=${key}&l=${locale}&v=5`} lazy /></Link>
              {at < ranked && <b>{i + 1}</b>}
            </li>
          );
        })}
      </ol>
      <p className="muted">{w.notes[at]} {w.add}</p>
    </section>
  );
}
