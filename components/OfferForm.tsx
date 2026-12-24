"use client";

import { useState } from "react";
import type { Kind } from "@/lib/swap";

type Words = { book: string; price: string; contact: string; contactHint: string; publish: string; kinds: Record<Kind, string> };

/** Book, what to do with it, and how friends can reach the owner. The price shows only when selling. */
export default function OfferForm({ action, locale, books, chosen, contact, w }: { action: (form: FormData) => void; locale: string; books: { id: string; title: string }[]; chosen?: string; contact: string; w: Words }) {
  const [kind, setKind] = useState<Kind>("give");
  return (
    <form action={action} className="stack">
      <input type="hidden" name="locale" value={locale} />
      <label>{w.book}
        <select name="book" required defaultValue={chosen ?? ""}>
          <option value="" disabled>—</option>
          {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
        </select>
      </label>
      <div className="switch">
        {(Object.keys(w.kinds) as Kind[]).map((k) => (
          <button key={k} type="button" aria-selected={kind === k} onClick={() => setKind(k)}>{w.kinds[k]}</button>
        ))}
      </div>
      <input type="hidden" name="kind" value={kind} />
      {kind === "sell" && <label>{w.price}<input name="price" maxLength={20} required /></label>}
      <label>{w.contact}<input name="contact" maxLength={100} defaultValue={contact} /></label>
      <p className="muted"><small>{w.contactHint}</small></p>
      <button className="button">{w.publish}</button>
    </form>
  );
}
