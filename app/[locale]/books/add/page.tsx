import { after } from "next/server";
import Back from "@/components/Back";
import { alarm, hurt } from "@/lib/alarm";
import ImportBooks from "@/components/ImportBooks";
import { extra } from "@/lib/extra";
import { importBooks } from "../import";
import NavBar from "@/components/NavBar";
import Link from "next/link";
import AddBook from "@/components/AddBook";
import LiveSearch from "@/components/LiveSearch";
import Scanner from "@/components/Scanner";
import { searchBooks, withTyped } from "@/lib/books";
import { allowed } from "@/lib/limit";
import { toIsbn } from "@/lib/isbn";
import { diary, scan } from "@/lib/diary";
import { fix } from "@/lib/fix";
import { requireUser } from "@/lib/session";
import { complete } from "@/lib/suggest";
import { shelf } from "@/lib/shelf";
import { addBook } from "../actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string; code?: string; to?: string }> };

export default async function Add({ params, searchParams }: Props) {
  const { user, supabase, locale } = await requireUser((await params).locale);
  const t = diary[locale];
  const w = shelf[locale];
  const asked = await searchParams;
  // Came from one list of the shelf: the book goes back into it.
  const to = asked.to === "planned" || asked.to === "finished" ? asked.to : "";
  const q = String(asked.q ?? "").trim().slice(0, 200);
  // The catalogues count our requests: one reader may not spend them all.
  // Whatever goes wrong in the search, the page stands and the book can still be typed in by hand.
  const broken = (error: unknown) => {
    console.error("book search page", String(error));
    after(alarm);
    after(() => hurt(user.id, "/books/add"));
    return { results: [], failed: true };
  };
  const may = q ? await allowed("SEARCH", user.id) : false;
  const search = !q ? null : may ? await searchBooks(q, locale).catch(broken) : { results: [], failed: true };
  // Both catalogues down: nothing threw, but the reader has no search. (A spent daily limit is not a fault.)
  if (may && search?.failed) after(alarm);
  // Digits from a barcode: never a title, and there is nothing to complete.
  const isbn = toIsbn(q);
  // A book the catalogues lack may be one another reader has already typed in.
  if (search && !isbn) {
    const { data } = await supabase.rpc("typed_books");
    try {
      search.results = withTyped(q, search.results, data ?? [], locale);
    } catch (error) {
      console.error("shared list", String(error));
      after(alarm);
    }
    search.failed &&= !search.results.length;
  }
  const known = isbn && search && !search.results.length ? (await supabase.rpc("known_isbn", { p_isbn: isbn })).data?.[0] : null;
  const words = search && !isbn && !search.results.length && !search.failed ? await complete(q, locale) : [];
  // A barcode nobody knew stays in the address while the reader types the title, and goes with the book.
  const missed = isbn && search && !search.results.length && !known ? isbn : "";
  const code = isbn ? "" : toIsbn(String(asked.code ?? ""));
  const { data: mine } = search ? await supabase.from("books").select("id, title, author") : { data: null };

  return (
    <main>
      <p><Back href={`/${locale}/books`} close={w.close} /></p>
      <h1>{to ? fix[locale].addTo.replace("{s}", t.statuses[to]) : w.addBook}</h1>
      {missed && <p role="status">{w.noBarcode}</p>}
      {code && <p className="muted">{w.barcode}: {code}</p>}
      <LiveSearch path={`/${locale}/books/add`} q={missed ? "" : q} label={t.search} button={t.find} code={missed || code} to={to} />
      {words.length > 0 && (
        <nav className="suggest" aria-label={w.maybe}>
          <span>{w.maybe}</span>
          {words.map((word) => <Link key={word} href={`/${locale}/books/add?q=${encodeURIComponent(word)}${code && `&code=${code}`}${to && `&to=${to}`}`} replace>{word}</Link>)}
        </nav>
      )}
      {search && !missed && <AddBook action={addBook} locale={locale} q={q} results={search.results.slice(0, 12)} isbn={isbn} code={code} known={known ?? null} to={to} t={t} w={w} mine={mine ?? []} hint={words.length === 0} />}
      <Scanner path={`/${locale}/books/add`} {...scan[locale]} button={w.barcode} to={to} />
      <ImportBooks action={importBooks} locale={locale} w={extra[locale]} />
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
