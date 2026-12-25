"use client";

import { useState } from "react";
import CountryPicker from "./CountryPicker";
import type { Kind } from "@/lib/swap";

type Words = { book: string; price: string; contact: string; contactHint: string; publish: string; lang: string; country: string; city: string; who: string; everyone: string; friends: string; kinds: Record<Kind, string> };
type Place = { list: { code: string; label: string; english: string }[]; country: string; city: string };

/** Book, what to do with it, and how friends can reach the owner. The price shows only when selling. */
export default function OfferForm({ action, locale, books, chosen, contact, place, languages, w }: { action: (form: FormData) => void; locale: string; books: { id: string; title: string }[]; chosen?: string; contact: string; place: Place; languages: { code: string; label: string }[]; w: Words }) {
  const [kind, setKind] = useState<Kind>("give");
  const [everyone, setEveryone] = useState(true);
  return (
    <form action={action} className="stack">
      <input type="hidden" name="locale" value={locale} />
      <label>{w.book}
        <select name="book" required defaultValue={chosen ?? ""}>
          <option value="" disabled>—</option>
          {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
        </select>
      </label>
      <label>{w.lang}
        <select name="lang" required defaultValue="">
          <option value="" disabled>—</option>
          {languages.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
        </select>
      </label>
      <div className="switch">
        {(Object.keys(w.kinds) as Kind[]).map((k) => (
          <button key={k} type="button" aria-selected={kind === k} onClick={() => setKind(k)}>{w.kinds[k]}</button>
        ))}
      </div>
      <input type="hidden" name="kind" value={kind} />
      {kind === "sell" && <label>{w.price}<input name="price" maxLength={20} required /></label>}
      <CountryPicker label={w.country} list={place.list} initial={place.country} city={{ label: w.city, locale, initial: place.city }} />
      <span>{w.who}</span>
      <div className="switch">
        {[true, false].map((v) => <button key={String(v)} type="button" aria-selected={everyone === v} onClick={() => setEveryone(v)}>{v ? w.everyone : w.friends}</button>)}
      </div>
      <input type="hidden" name="everyone" value={everyone ? "yes" : "no"} />
      <label>{w.contact}<input name="contact" required maxLength={100} defaultValue={contact} /></label>
      <p className="muted"><small>{w.contactHint}</small></p>
      <button className="button">{w.publish}</button>
    </form>
  );
}
