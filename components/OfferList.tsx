"use client";

import Link from "next/link";
import { useState } from "react";
import Cover from "./Cover";
import Reader from "./Reader";
import { contact as reportTo } from "@/lib/privacy";

export type Listed = { id: string; title: string; author: string; cover: string | null; kind: string; type: string; typeName: string; lang: string; language: string; country: string; countryName: string; city: string; name: string; photo?: string; contact: string | null; asked: boolean; reserved: boolean; mineId: string; condition: string; note: string; photoUrl: string | null };

type Words = { search: string; lang: string; country: string; city: string; any: string; report: string; noMatch: string; want: string; reserved: string; chat: string; author: string; type: string; count: string; allCountries: string };

const plain = (value: string) => value.toLocaleLowerCase().replaceAll("ё", "е").trim();

/** Other readers' offers, narrowed by book or author, language, country and city. Only values that exist are offered. */
export default function OfferList({ offers, w, locale, home, ask }: { offers: Listed[]; w: Words; locale: string; home: string; ask: (form: FormData) => void }) {
  const [text, setText] = useState("");
  const [lang, setLang] = useState("");
  // Start with the reader's own country when anything is offered there.
  const [country, setCountry] = useState(offers.some((o) => o.country === home) ? home : "");
  const [city, setCity] = useState("");
  const [author, setAuthor] = useState("");
  const [type, setType] = useState("");
  const pairs = (value: (o: Listed) => [string, string], from = offers) => [...new Map(from.filter((o) => value(o)[0]).map(value))].sort((a, b) => a[1].localeCompare(b[1]));
  const select = (label: string, value: string, set: (v: string) => void, options: [string, string][], any = w.any) => (
    <label>{label}
      <select value={value} onChange={(e) => set(e.target.value)}>
        <option value="">{any}</option>
        {options.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
      </select>
    </label>
  );
  const shown = offers.filter((o) =>
    (!text || plain(`${o.title} ${o.author}`).includes(plain(text))) &&
    (!lang || o.lang === lang) && (!country || o.country === country) && (!city || plain(o.city) === city) &&
    (!author || plain(o.author) === author) && (!type || o.type === type));

  return (
    <>
      <div className="filters">
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={w.search} aria-label={w.search} />
        {select(w.lang, lang, setLang, pairs((o) => [o.lang, o.language]))}
        {select(w.country, country, (v) => { setCountry(v); setCity(""); }, pairs((o) => [o.country, o.countryName]), w.allCountries)}
        {select(w.city, city, setCity, pairs((o) => [plain(o.city), o.city], country ? offers.filter((o) => o.country === country) : offers))}
        {select(w.author, author, setAuthor, pairs((o) => [plain(o.author), o.author]))}
        {select(w.type, type, setType, pairs((o) => [o.type, o.typeName]))}
      </div>
      <p className="muted"><small>{w.count.replace("{n}", String(shown.length))}</small></p>
      {shown.length === 0 && <p>{w.noMatch}</p>}
      <ul className="cards">
        {shown.map((o) => (
          <li key={o.id} className="offer">
            <Cover title={o.title} author={o.author} src={o.cover} />
            <div>
              <strong>{o.title}</strong>
              {o.author && <p className="muted">{o.author}</p>}
              <p><span className="kind">{o.kind}</span>{o.reserved && <span className="kind held">{w.reserved}</span>}</p>
              <p className="muted"><small>{[o.language, o.city, o.countryName].filter(Boolean).join(", ")}</small></p>
              <p><small>{o.condition}{o.note && `: ${o.note}`}</small></p>
              {o.photoUrl && <a href={o.photoUrl} target="_blank" rel="noopener"><img className="preview" src={o.photoUrl} alt="" loading="lazy" /></a>}
              <div className="owner">
                <Reader name={o.name} photo={o.photo} level={-1} />
                <p>{o.name}{o.contact && <b>{o.contact}</b>}</p>
              </div>
              {o.asked ? <p><Link className="button" href={`/${locale}/swap/chat/${o.id}/${o.mineId}`}>{w.chat}</Link></p> : !o.reserved && (
                <form action={ask}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="book" value={o.id} />
                  <button className="button">{w.want}</button>
                </form>
              )}
              <p><small><a className="muted" href={`mailto:${reportTo}?subject=${encodeURIComponent(`Offer ${o.id}`)}`}>{w.report}</a></small></p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
