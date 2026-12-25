"use client";

import { useState } from "react";
import Cover from "./Cover";
import Reader from "./Reader";
import { contact as reportTo } from "@/lib/privacy";

export type Listed = { id: string; title: string; author: string; cover: string | null; kind: string; lang: string; language: string; country: string; countryName: string; city: string; name: string; photo?: string; contact: string | null; asked: boolean };

type Words = { search: string; lang: string; country: string; city: string; any: string; report: string; noMatch: string; want: string; asked: string };

const plain = (value: string) => value.toLocaleLowerCase().replaceAll("ё", "е").trim();

/** Other readers' offers, narrowed by book or author, language, country and city. Only values that exist are offered. */
export default function OfferList({ offers, w, locale, home, ask }: { offers: Listed[]; w: Words; locale: string; home: string; ask: (form: FormData) => void }) {
  const [text, setText] = useState("");
  const [lang, setLang] = useState("");
  // Start with the reader's own country when anything is offered there.
  const [country, setCountry] = useState(offers.some((o) => o.country === home) ? home : "");
  const [city, setCity] = useState("");
  const pairs = (value: (o: Listed) => [string, string], from = offers) => [...new Map(from.filter((o) => value(o)[0]).map(value))].sort((a, b) => a[1].localeCompare(b[1]));
  const select = (label: string, value: string, set: (v: string) => void, options: [string, string][]) => (
    <label>{label}
      <select value={value} onChange={(e) => set(e.target.value)}>
        <option value="">{w.any}</option>
        {options.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
      </select>
    </label>
  );
  const shown = offers.filter((o) =>
    (!text || plain(`${o.title} ${o.author}`).includes(plain(text))) &&
    (!lang || o.lang === lang) && (!country || o.country === country) && (!city || plain(o.city) === city));

  return (
    <>
      <div className="filters">
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={w.search} aria-label={w.search} />
        {select(w.lang, lang, setLang, pairs((o) => [o.lang, o.language]))}
        {select(w.country, country, (v) => { setCountry(v); setCity(""); }, pairs((o) => [o.country, o.countryName]))}
        {select(w.city, city, setCity, pairs((o) => [plain(o.city), o.city], country ? offers.filter((o) => o.country === country) : offers))}
      </div>
      {shown.length === 0 && <p>{w.noMatch}</p>}
      <ul className="cards">
        {shown.map((o) => (
          <li key={o.id} className="offer">
            <Cover title={o.title} author={o.author} src={o.cover} />
            <div>
              <strong>{o.title}</strong>
              {o.author && <p className="muted">{o.author}</p>}
              <p><span className="kind">{o.kind}</span></p>
              <p className="muted"><small>{[o.language, o.city, o.countryName].filter(Boolean).join(", ")}</small></p>
              <div className="owner">
                <Reader name={o.name} photo={o.photo} level={-1} />
                <p>{o.name}{o.contact && <b>{o.contact}</b>}</p>
              </div>
              {!o.contact && (o.asked ? <p className="muted">{w.asked}</p> : (
                <form action={ask}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="book" value={o.id} />
                  <button className="button">{w.want}</button>
                </form>
              ))}
              <p><small><a className="muted" href={`mailto:${reportTo}?subject=${encodeURIComponent(`Offer ${o.id}`)}`}>{w.report}</a></small></p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
