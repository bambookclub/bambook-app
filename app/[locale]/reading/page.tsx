import Back from "@/components/Back";
import Cover from "@/components/Cover";
import NavBar from "@/components/NavBar";
import Link from "next/link";
import { marks } from "@/lib/marks";
import { pace, steps } from "@/lib/pace";
import { requireUser } from "@/lib/session";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ m?: string }> };

/** A month of reading: the cover of what was read, on the day it was read. */
export default async function Reading({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const w = pace[locale];
  const all = await marks(supabase);
  // A reader ahead of the server's clock may already have marked "tomorrow".
  const server = new Date().toISOString().slice(0, 10);
  const latest = all?.at(-1)?.day ?? "";
  const today = latest > server ? latest : server;
  const asked = String((await searchParams).m ?? "");
  const month = /^20\d\d-(0[1-9]|1[0-2])$/.test(asked) && asked <= today.slice(0, 7) ? asked : today.slice(0, 7);
  const [year, number] = month.split("-").map(Number);
  const other = (by: number) => new Date(Date.UTC(year, number - 1 + by, 1)).toISOString().slice(0, 7);
  const { data: books } = await supabase.from("books").select("id, title, author, cover");
  const here = steps(all ?? []).filter((m) => m.day.startsWith(month));
  const days = new Map<string, typeof here>();
  for (const m of here) days.set(m.day, [...(days.get(m.day) ?? []), m]);
  const pages = here.filter((m) => m.unit === "page").reduce((sum, m) => sum + m.read, 0);
  // Weeks start on Monday.
  const blank = (new Date(Date.UTC(year, number - 1, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const name = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(year, number - 1, 1));
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });

  return (
    <main>
      <Back href={`/${locale}/books`} />
      <h1>{w.title}</h1>
      <nav className="month">
        <Link href={`/${locale}/reading?m=${other(-1)}`} replace aria-label={other(-1)}>‹</Link>
        <b>{name}</b>
        {month < today.slice(0, 7) ? <Link href={`/${locale}/reading?m=${other(1)}`} replace aria-label={other(1)}>›</Link> : <span />}
      </nav>
      <div className="calendar">
        {/* 1 January 2024 was a Monday. */}
        {[1, 2, 3, 4, 5, 6, 7].map((d) => <small key={d}>{weekday.format(Date.UTC(2024, 0, d))}</small>)}
        {Array.from({ length: blank }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length }, (_, i) => {
          const day = `${month}-${String(i + 1).padStart(2, "0")}`;
          const read = days.get(day);
          const book = books?.find((b) => b.id === read?.[0].book_id);
          return book
            ? <Link key={day} className="read" href={`/${locale}/books/${book.id}`} aria-label={`${i + 1}: ${book.title}`}><Cover title={book.title} author={book.author} src={book.cover} /><i>{i + 1}</i></Link>
            : <span key={day} className={day === today ? "today" : ""}><i>{i + 1}</i></span>;
        })}
      </div>
      {here.length > 0
        ? <p><b>{w.days.replace("{n}", String(days.size))}</b><br />{pages > 0 && w.monthDays.replace("{n}", String(pages))}</p>
        : !all?.length && <p className="muted">{w.empty}</p>}
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
