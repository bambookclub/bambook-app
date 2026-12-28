import { block } from "@/lib/block";
import { unblockReader } from "../block/actions";
import Back from "@/components/Back";
import NavBar from "@/components/NavBar";
import Link from "next/link";
import Cover from "@/components/Cover";
import Send from "@/components/Send";
import { aiReady } from "@/lib/ai";
import { nextPickAt, pickWords, picks } from "@/lib/picks";
import { sameBook } from "@/lib/same";
import { makePicks, wantPick } from "./picks";
import { invite } from "@/lib/invite";
import { account, deleteWord } from "@/lib/account";
import { diary, statuses } from "@/lib/diary";
import { requireUser } from "@/lib/session";
import { deleteAccount } from "./actions";

const wrongWord = {
  uk: "Акаунт не видалено: впишіть слово {w}.", pl: "Konto nie zostało usunięte: wpisz słowo {w}.", en: "The account was not deleted: type the word {w}.",
  ru: "Аккаунт не удалён: впишите слово {w}.", de: "Das Konto wurde nicht gelöscht: Gib das Wort {w} ein.", fr: "Le compte n'a pas été supprimé : saisissez le mot {w}.",
};

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string; ai?: string; wrong?: string }> };

export default async function Account({ params, searchParams }: Props) {
  const { user, supabase, locale } = await requireUser((await params).locale, true);
  const t = account[locale];
  const d = diary[locale];
  const blocked = await supabase.rpc("blocked_readers");
  const [books, notes] = await Promise.all([
    supabase.from("books").select("title, author, status, rating").neq("status", "owned").order("rating", { ascending: false, nullsFirst: false }).limit(1000),
    supabase.from("notes").select("id", { count: "exact", head: true }),
  ]);
  const list = books.data ?? [];
  const rated = list.filter((b) => b.rating).map((b) => Number(b.rating));
  const average = rated.length ? (rated.reduce((a, b) => a + b, 0) / rated.length).toFixed(1) : "—";
  const chosen = picks(user.user_metadata);
  const p = pickWords[locale];
  const { error, ai, wrong } = await searchParams;
  const failed = books.error || notes.error || error;

  return (
    <main>
      <p><Back href={`/${locale}/profile`} /></p>
      <h1>{t.title}</h1>
      {failed && <p role="alert">{d.error}</p>}

      <h2>{t.stats}</h2>
      <dl className="stats">
        <div><dt>{t.total}</dt><dd>{list.length}</dd></div>
        {statuses.map((s) => <div key={s}><dt>{d.statuses[s]}</dt><dd>{list.filter((b) => b.status === s).length}</dd></div>)}
        <div><dt>{t.average}</dt><dd>{average}</dd></div>
        <div><dt>{t.entries}</dt><dd>{notes.count ? <Link href={`/${locale}/books/notes`}>{notes.count} →</Link> : 0}</dd></div>
      </dl>

      {(chosen || aiReady()) && (
        <section id="ai">
          <h2>{p.title}</h2>
          {ai === "failed" && <p role="alert">{p.failed}</p>}
          {chosen && (
            <>
              <p>{chosen.taste}</p>
              <ul className="picks">
                {chosen.books.map((b, i) => (
                  <li key={b.title}>
                    <Cover title={b.title} author={b.author} src={b.cover} />
                    <div>
                      <strong>{b.title}</strong><small className="muted">{b.author}</small><small>{b.why}</small>
                      {b.unchecked && <small className="muted">{p.unchecked}</small>}
                      {list.some((m) => sameBook(m, b)) ? <small className="muted">{p.added} ✓</small> : (
                        <form action={wantPick}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="i" value={i} />
                          <button className="button quiet">{p.want}</button>
                        </form>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <p className="muted"><small>{p.made} {p.next.replace("{d}", new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(nextPickAt(chosen.at)))}</small></p>
            </>
          )}
          {aiReady() && (!chosen || nextPickAt(chosen.at) <= new Date()) && (
            list.filter((b) => b.status === "finished").length < 3 ? <p className="muted">{p.few}</p> : (
              <form action={makePicks}>
                <input type="hidden" name="locale" value={locale} />
                <p className="muted">{p.hint} <Link href={`/${locale}/privacy`}>{t.privacy}</Link></p>
                <Send label={p.make} />
              </form>
            )
          )}
        </section>
      )}

      <h2>{t.download}</h2>
      <p className="muted">{t.downloadHint}</p>
      <p><a className="button quiet wide" href={`/auth/export?read=${locale}`} download>{invite[locale].readable}</a></p>
      <p><a className="button quiet wide" href="/auth/export" download>{invite[locale].full}</a></p>

      <details open={Boolean(wrong)}>
        <summary>{t.remove}</summary>
        {wrong && <p role="alert">{wrongWord[locale].replace("{w}", deleteWord[locale].word)}</p>}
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
      {(blocked.data as { id: string; name: string }[] | null)?.length ? (
        <details>
          <summary>{block[locale].list}</summary>
          <ul className="cards">
            {(blocked.data as { id: string; name: string }[]).map((b) => (
              <li key={b.id}>
                <form action={unblockReader}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="other" value={b.id} />
                  <span>{b.name}</span> <button className="button quiet">{block[locale].unblock}</button>
                </form>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <p><Link href={`/${locale}/privacy`}>{t.privacy}</Link></p>
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
