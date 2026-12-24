import Link from "next/link";
import AddBook from "@/components/AddBook";
import Scanner from "@/components/Scanner";
import { searchBooks } from "@/lib/books";
import { diary, scan } from "@/lib/diary";
import { requireUser } from "@/lib/session";
import { shelf } from "@/lib/shelf";
import { addBook } from "../actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string }> };

export default async function Add({ params, searchParams }: Props) {
  const { locale } = await requireUser((await params).locale);
  const t = diary[locale];
  const w = shelf[locale];
  const q = String((await searchParams).q ?? "").trim().slice(0, 200);
  const search = q ? await searchBooks(q) : null;

  return (
    <main>
      <p><Link className="close" href={`/${locale}/books`} aria-label={w.close}>✕</Link></p>
      <h1>{w.addBook}</h1>
      <form className="search" action={`/${locale}/books/add`}>
        <input name="q" type="search" required maxLength={200} defaultValue={q} placeholder={t.search} aria-label={t.search} />
        <button className="button">{t.find}</button>
      </form>
      {search?.failed && <p role="alert">{t.error}</p>}
      {search && <AddBook key={q} action={addBook} locale={locale} q={q} results={search.results.slice(0, 5)} t={t} w={w} />}
      <Scanner path={`/${locale}/books/add`} {...scan[locale]} button={w.barcode} />
    </main>
  );
}
