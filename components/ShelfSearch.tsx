"use client";

import Link from "next/link";
import { useState } from "react";
import Cover from "./Cover";
import { plain } from "@/lib/same";

type Found = { id: string; title: string; author: string | null; cover?: string | null; notes?: number };

/** While something is typed, the matching books stand in place of the shelf. */
export default function ShelfSearch({ books, locale, label, nothing, children }: { books: Found[]; locale: string; label: string; nothing: string; children: React.ReactNode }) {
  const [q, setQ] = useState("");
  const words = plain(q).split(" ").filter(Boolean);
  const found = words.length ? books.filter((b) => words.every((word) => plain(`${b.title} ${b.author ?? ""}`).includes(word))) : [];
  return (
    <>
      {books.length > 0 && <input type="search" className="shelf-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={label} aria-label={label} />}
      {words.length > 0 && (found.length === 0 ? <p className="muted">{nothing}</p> : (
        <ul className="bookcase">
          {found.map((b) => <li key={b.id}><Link href={`/${locale}/books/${b.id}`}><Cover title={b.title} author={b.author} src={b.cover} notes={b.notes} lazy /></Link></li>)}
        </ul>
      ))}
      <div hidden={words.length > 0}>{children}</div>
    </>
  );
}
