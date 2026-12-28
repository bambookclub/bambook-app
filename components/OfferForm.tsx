"use client";

import { useState } from "react";
import CountryPicker from "./CountryPicker";
import { plain } from "@/lib/same";
import { shrink } from "@/lib/shrink";
import { conditions, type Condition, type Kind } from "@/lib/swap";

type Words = { book: string; price: string; contact: string; contactHint: string; publish: string; lang: string; country: string; city: string; who: string; everyone: string; friends: string; condition: string; conditions: Record<Condition, string>; note: string; photo: string; photoDone: string; optional: string; kinds: Record<Kind, string> };
type Place = { list: { code: string; label: string; english: string }[]; country: string; city: string };

const contactExample: Record<string, string> = { uk: "@нік у Telegram, телефон або пошта", pl: "@nick w Telegramie, telefon lub e-mail", en: "Telegram @name, phone or email", ru: "@ник в Telegram, телефон или почта", de: "Telegram @Name, Telefon oder E-Mail", fr: "@pseudo Telegram, téléphone ou e-mail" };

/** Book, what to do with it, and how friends can reach the owner. The price shows only when selling. */
export default function OfferForm({ action, locale, books, chosen, contact, place, languages, other, w }: { action: (form: FormData) => void; locale: string; books: { id: string; title: string }[]; chosen?: string; contact: string; place: Place; languages: { code: string; label: string }[]; other: { title: string; author: string }; w: Words }) {
  const [kind, setKind] = useState<Kind>("give");
  const [everyone, setEveryone] = useState(true);
  const [photo, setPhoto] = useState("");
  // Any title may be typed; the diary's own books are only suggestions.
  const [title, setTitle] = useState(books.find((b) => b.id === chosen)?.title ?? "");
  const own = books.find((b) => plain(b.title) === plain(title));
  return (
    <form action={action} className="stack">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="book" value={own?.id ?? "new"} />
      <label>{other.title}
        <input name="title" list="own-books" required maxLength={300} autoComplete="off" value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <datalist id="own-books">{books.map((b) => <option key={b.id} value={b.title} />)}</datalist>
      {!own && <label>{other.author} ({w.optional})<input name="author" maxLength={300} /></label>}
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
      <label>{w.condition}
        <select name="condition" defaultValue="good">
          {conditions.map((c: Condition) => <option key={c} value={c}>{w.conditions[c]}</option>)}
        </select>
      </label>
      <label>{w.note} ({w.optional})<input name="note" maxLength={200} /></label>
      <label className="button quiet photo">
        {photo ? w.photoDone : w.photo}
        <input type="file" accept="image/*" onChange={async (e) => { const file = e.target.files?.[0]; if (file) setPhoto(await shrink(file).catch(() => "")); }} />
      </label>
      {photo && <img className="preview" src={photo} alt="" />}
      <input type="hidden" name="photo" value={photo} />
      <CountryPicker label={w.country} list={place.list} initial={place.country} city={{ label: w.city, locale, initial: place.city }} />
      <span>{w.who}</span>
      <div className="switch">
        {[true, false].map((v) => <button key={String(v)} type="button" aria-selected={everyone === v} onClick={() => setEveryone(v)}>{v ? w.everyone : w.friends}</button>)}
      </div>
      <input type="hidden" name="everyone" value={everyone ? "yes" : "no"} />
      <label>{w.contact} ({w.optional})<input name="contact" maxLength={100} defaultValue={contact} placeholder={contactExample[locale]} /></label>
      <p className="muted"><small>{w.contactHint}</small></p>
      <button className="button">{w.publish}</button>
    </form>
  );
}
