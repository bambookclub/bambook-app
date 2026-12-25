import NavBar from "@/components/NavBar";
import Link from "next/link";
import CopyText from "@/components/CopyText";
import { account, deleteWord } from "@/lib/account";
import { diary, statuses } from "@/lib/diary";
import { requireUser } from "@/lib/session";
import { deleteAccount } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> };

export default async function Account({ params, searchParams }: Props) {
  const { user, supabase, locale } = await requireUser((await params).locale, true);
  const t = account[locale];
  const d = diary[locale];
  const [books, notes] = await Promise.all([
    supabase.from("books").select("title, author, status, rating").neq("status", "owned").order("rating", { ascending: false, nullsFirst: false }).limit(1000),
    supabase.from("notes").select("id", { count: "exact", head: true }),
  ]);
  const list = books.data ?? [];
  const rated = list.filter((b) => b.rating).map((b) => Number(b.rating));
  const average = rated.length ? (rated.reduce((a, b) => a + b, 0) / rated.length).toFixed(1) : "—";
  const profile = [t.prompt, "", ...list.map((b) =>
    [b.title, b.author, d.statuses[b.status as keyof typeof d.statuses], b.rating && `${Number(b.rating)}/5`].filter(Boolean).join(" | "))].join("\n");
  const failed = books.error || notes.error || (await searchParams).error;

  return (
    <main>
      <p><Link href={`/${locale}/books`}>← {d.myBooks}</Link></p>
      <h1>{t.title}</h1>
      {failed && <p role="alert">{d.error}</p>}

      <h2>{t.stats}</h2>
      <dl className="stats">
        <div><dt>{t.total}</dt><dd>{list.length}</dd></div>
        {statuses.map((s) => <div key={s}><dt>{d.statuses[s]}</dt><dd>{list.filter((b) => b.status === s).length}</dd></div>)}
        <div><dt>{t.average}</dt><dd>{average}</dd></div>
        <div><dt>{t.entries}</dt><dd>{notes.count ? <Link href={`/${locale}/books/notes`}>{notes.count} →</Link> : 0}</dd></div>
      </dl>

      {list.length > 0 && (
        <>
          <h2>{t.profile}</h2>
          <p className="muted">{t.profileHint}</p>
          <CopyText text={profile} label={t.profile} button={t.copy} copied={t.copied} />
        </>
      )}

      <h2>{t.download}</h2>
      <p className="muted">{t.downloadHint}</p>
      <p><a className="button quiet" href="/auth/export" download>{t.download}</a></p>

      <details>
        <summary>{t.remove}</summary>
        <form action={deleteAccount} className="stack">
          <input type="hidden" name="locale" value={locale} />
          <p>{t.removeHint}</p>
          <label className="check"><input type="checkbox" name="confirm" value="yes" required /> {t.confirm}</label>
          <label>
            {deleteWord[locale].ask} <strong>{deleteWord[locale].word}</strong>
            <input name="word" required autoComplete="off" />
          </label>
          <button className="button">{t.remove}</button>
        </form>
      </details>
      <p><Link href={`/${locale}/privacy`}>{t.privacy}</Link></p>
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
