"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Cover from "./Cover";
import { monthNames } from "@/lib/bulk";
import Send from "./Send";

export type Shelved = { id: string; title: string; author: string | null; cover?: string | null; notes?: number; year: string; /** "2027-01" for a finished book. */ month?: string; genre: string; rating: number };
type Words = { sort: string; added: string; year: string; author: string; genre: string; rating: string; title: string; none: string; covers: string; list: string; table: string; genreOne: string; yearCol: string; book: string };
const views = ["covers", "list", "table"] as const;
type View = (typeof views)[number];
const icons: Record<View, string> = {
  covers: "M4 4h6v7H4zM14 4h6v7h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  list: "M4 5h3v4H4zM4 15h3v4H4zM10 6h10M10 16h10",
  table: "M3 5h18v14H3zM3 10h18M3 14.5h18M13 5v14",
};
const orders = ["added", "year", "author", "genre", "rating", "title"] as const;
const allTime: Record<string, string> = { uk: "За весь час", pl: "Od początku", en: "All time", ru: "За всё время", de: "Gesamt", fr: "Depuis le début" };
const everyOne: Record<string, string> = { uk: "Усі", pl: "Wszystkie", en: "All", ru: "Все", de: "Alle", fr: "Tous" };

type Bulk = { words: { many: string; cancel: string; all: string; chosen: string; year: string; genre: string; apply: string; month: string }; genres?: [string, string][]; save: (form: FormData) => Promise<void> };
type Props = { books: Shelved[]; locale: string; words: Words; add: { href: string; label: string }; unread?: boolean; bulk: Bulk };

/** A shelf as covers, a list or a table, in the order the reader chooses; both choices are remembered on this device. */
export default function FinishedShelf({ books, locale, words, add, unread, bulk }: Props) {
  // null: not choosing; otherwise the ticked books.
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const tick = (id: string) => setPicked((old) => { const next = new Set(old); if (!next.delete(id)) next.add(id); return next; });
  // Books not read yet have no year, so without genres there is nothing to change.
  const editable = !unread || Boolean(bulk.genres);
  const thisYear = new Date().getFullYear();
  const [view, setView] = useState<View>("covers");
  useEffect(() => {
    const read = () => setView(views.find((v) => v === localStorage.getItem("bb-view")) ?? "covers");
    read();
    // The other tabs of the shelf follow at once.
    window.addEventListener("bb-view", read);
    return () => window.removeEventListener("bb-view", read);
  }, []);
  const choose = (v: View) => { localStorage.setItem("bb-view", v); window.dispatchEvent(new Event("bb-view")); };
  // Books not read yet have neither a year nor a rating.
  const offered = orders.filter((o) => !unread || (o !== "year" && o !== "rating"));
  const [order, setOrder] = useState<(typeof orders)[number]>("added");
  useEffect(() => {
    const saved = orders.find((o) => o === localStorage.getItem("bb-order"));
    if (saved && !(unread && (saved === "year" || saved === "rating"))) setOrder(saved);
  }, [unread]);
  // Finished books can be counted for all time, this month or one year.
  const [period, setPeriod] = useState("");
  const [now, setNow] = useState("");
  useEffect(() => { const d = new Date(); setNow(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }, []);
  const within = (b: Shelved, p: string) => !p || (p.length === 4 ? b.year === p : b.month === p);
  const count = (p: string) => books.filter((b) => within(b, p)).length;
  const inPeriod = books.filter((b) => within(b, period));
  const monthName = now ? new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${now}-01T00:00:00Z`)) : "";
  const years = [...new Set([now.slice(0, 4), ...books.map((b) => b.year)].filter(Boolean))].sort().reverse();
  const by = (a: string, b: string) => a.localeCompare(b, locale);
  // Surname last in most names: group and sort authors by it.
  const surname = (name: string) => name.split(",")[0].trim().split(/\s+/).pop() ?? "";
  const key = (b: Shelved) =>
    order === "year" ? b.year : order === "author" ? (b.author ?? "") : order === "genre" ? b.genre : order === "rating" ? (b.rating ? `★ ${b.rating.toLocaleString(locale)}` : "") : "";
  const sorted = [...inPeriod].sort((a, b) =>
    order === "year" ? by(b.year, a.year) : order === "author" ? by(surname(a.author ?? "") || "яяя", surname(b.author ?? "") || "яяя") || by(a.author ?? "", b.author ?? "") || by(a.title, b.title)
    : order === "genre" ? by(a.genre || "яяя", b.genre || "яяя") : order === "rating" ? b.rating - a.rating : order === "title" ? by(a.title, b.title) : 0);
  const change = (next: (typeof orders)[number]) => { narrow(""); setOrder(next); localStorage.setItem("bb-order", next); };
  // Ordering by genre, year, rating or author also offers one of them alone.
  const [only, setOnly] = useState("");
  const narrows = order === "year" || order === "author" || order === "genre" || order === "rating";
  const counts = new Map<string, number>();
  if (narrows) for (const b of sorted) counts.set(key(b) || words.none, (counts.get(key(b) || words.none) ?? 0) + 1);
  const one = counts.has(only) ? only : "";
  const shown = one ? sorted.filter((b) => (key(b) || words.none) === one) : sorted;
  // Ticks never stay on books that are no longer on the screen.
  const narrow = (value: string) => { setOnly(value); setPicked((old) => (old ? new Set() : null)); };
  const stars = (b: Shelved) => (b.rating ? `★ ${b.rating.toLocaleString(locale)}` : "");
  const href = (b: Shelved) => `/${locale}/books/${b.id}`;
  const head = (o: (typeof orders)[number], label: string, className?: string) => (
    <th className={className} aria-sort={order === o ? "other" : undefined}><button type="button" onClick={() => change(o)}>{label}</button></th>
  );
  const groups: [string, Shelved[]][] = [];
  for (const book of shown) {
    const name = order === "added" || order === "title" ? "" : key(book) || words.none;
    const last = groups[groups.length - 1];
    if (last && last[0] === name) last[1].push(book);
    else groups.push([name, [book]]);
  }
  if (!books.length) return <p><Link className="button wide" href={add.href}>+ {add.label}</Link></p>;
  return (
    <>
      {!picked && <p><Link className="button quiet wide" href={add.href}>+ {add.label}</Link></p>}
      {!unread && now && (
        <label className="order period">
          <select aria-label={allTime[locale] ?? allTime.en} value={period} onChange={(e) => { narrow(""); setPeriod(e.target.value); }}>
            <option value="">{allTime[locale] ?? allTime.en} · {books.length}</option>
            <option value={now}>{monthName} · {count(now)}</option>
            {years.map((y) => <option key={y} value={y}>{y} · {count(y)}</option>)}
          </select>
        </label>
      )}
      <div className="shelf-bar">
        <label className="order">
          <select aria-label={words.sort} value={order} onChange={(e) => change(e.target.value as typeof order)}>
            {offered.map((o) => <option key={o} value={o}>{words[o]}</option>)}
          </select>
        </label>
        {narrows && (
          <label className="order only">
            <select aria-label={words[order]} value={one} onChange={(e) => narrow(e.target.value)}>
              <option value="">{everyOne[locale] ?? everyOne.en} · {inPeriod.length}</option>
              {[...counts].map(([name, n]) => <option key={name} value={name}>{name} · {n}</option>)}
            </select>
          </label>
        )}
        <div className="views" role="group">
          {views.map((v) => (
            <button key={v} type="button" aria-pressed={view === v} aria-label={words[v]} title={words[v]} onClick={() => choose(v)}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d={icons[v]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
            </button>
          ))}
        </div>
      </div>
      {view === "covers" && groups.map(([name, list], i) => (
        <section key={`${order}-${i}`}>
          {name && <h3 className="group">{name} · {list.length}</h3>}
          <ul className="bookcase">
            {i === 0 && <li><Link className="next-book" href={add.href} aria-label={add.label}>+</Link></li>}
            {list.map((b) => (
              <li key={b.id}><Link href={href(b)}><Cover title={b.title} author={b.author} src={b.cover} notes={b.notes} lazy /></Link></li>
            ))}
          </ul>
        </section>
      ))}
      {view === "list" && groups.map(([name, list], i) => (
        <section key={`${order}-${i}`}>
          {name && <h3 className="group">{name} · {list.length}</h3>}
          <ul className="rows">
            {list.map((b) => (
              <li key={b.id}>
                <Link href={href(b)}>
                  <Cover title={b.title} author={b.author} src={b.cover} notes={b.notes} lazy />
                  <span>
                    <b>{b.title}</b>
                    {b.author && <span className="muted">{b.author}</span>}
                    <small className="muted">{[stars(b), unread ? "" : b.year, b.genre].filter(Boolean).join(" · ")}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {view === "table" && editable && (
        <p className="bulk-switch">
          <button type="button" className="button quiet" onClick={() => setPicked(picked ? null : new Set())}>{picked ? bulk.words.cancel : bulk.words.many}</button>
          {picked && <label><input type="checkbox" checked={picked.size === shown.length} onChange={(e) => setPicked(new Set(e.target.checked ? shown.map((b) => b.id) : []))} /> {bulk.words.all}</label>}
        </p>
      )}
      {view === "table" && (
        <table className="book-table">
          <thead>
            <tr>
              {head("title", words.book)}
              {head("genre", words.genreOne, "wide")}
              {!unread && head("year", words.yearCol)}
              {!unread && head("rating", "★")}
            </tr>
          </thead>
          {groups.map(([name, list], i) => (
            <tbody key={`${order}-${i}`}>
              {name && <tr className="group"><th colSpan={4}>{name} · {list.length}</th></tr>}
              {list.map((b) => (
                <tr key={b.id}>
                  <td>
                    {picked ? (
                      <label className="tick"><input type="checkbox" checked={picked.has(b.id)} onChange={() => tick(b.id)} /><span>{b.title}{b.author && <span className="muted">{b.author}</span>}</span></label>
                    ) : (
                      <><Link href={href(b)}>{b.title}</Link>{b.author && <span className="muted">{b.author}</span>}</>
                    )}
                  </td>
                  <td className="wide">{b.genre}</td>
                  {!unread && <td>{b.year}</td>}
                  {!unread && <td>{b.rating ? b.rating.toLocaleString(locale) : ""}</td>}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      )}
      {view === "table" && picked && picked.size > 0 && (
        <form className="bulk" action={async (form) => { await bulk.save(form); setPicked(null); }}>
          <input type="hidden" name="locale" value={locale} />
          {[...picked].map((id) => <input key={id} type="hidden" name="id" value={id} />)}
          <b>{bulk.words.chosen.replace("{n}", String(picked.size))}</b>
          {!unread && (
            <select name="month" defaultValue="" aria-label={bulk.words.month}>
              <option value="">{bulk.words.month}</option>
              {monthNames(locale).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select>
          )}
          {!unread && (
            <select name="year" defaultValue="" aria-label={words.yearCol}>
              <option value="">{bulk.words.year}</option>
              {Array.from({ length: 40 }, (_, i) => thisYear - i).map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          )}
          {bulk.genres && (
            <select name="genre" defaultValue="" aria-label={words.genreOne}>
              <option value="">{bulk.words.genre}</option>
              {bulk.genres.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select>
          )}
          <Send label={bulk.words.apply} />
        </form>
      )}
    </>
  );
}
