import Back from "@/components/Back";
import NavBar from "@/components/NavBar";
import TopList from "@/components/TopList";
import { mend, spine } from "@/lib/books";
import { arrows, diary, top } from "@/lib/diary";
import { invite } from "@/lib/invite";
import { requireUser } from "@/lib/session";
import { mySharing, together } from "@/lib/together";
import { topTen } from "@/lib/top";
import { setSharing } from "../../together/actions";

export default async function Top({ params }: { params: Promise<{ locale: string }> }) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const t = top[locale];
  // Every finished book may be put in the top by hand, also one without stars.
  const { data: finished, error } = await supabase
    .from("books")
    .select("id, title, author, rating")
    .eq("status", "finished")
    .order("rating", { ascending: false })
    .order("created_at", { ascending: false });
  const books = topTen(finished ?? [], user.user_metadata?.bb_top, user.user_metadata?.bb_top_fixed === true);
  const item = (b: (typeof books)[number]) => ({ id: b.id, title: b.title, author: mend(b.author ?? ""), rating: Number(b.rating ?? 0), spine: spine(b.title) });
  const v = invite[locale];

  const w = { ...together[locale], ...arrows[locale] };
  const sharing = await mySharing(supabase, user.id);
  const common = sharing ? (((await supabase.rpc("top_books")).data ?? []) as { title: string; author: string | null; average: number; votes: number }[]) : [];

  return (
    <main>
      <p><Back href={`/${locale}/profile`} /></p>
      <h1>{t.title}</h1>
      {error && <p role="alert">{diary[locale].error}</p>}
      {!error && books.length === 0 && <p>{t.empty}</p>}
      <TopList
        locale={locale}
        up={w.up}
        down={w.down}
        failed={diary[locale].error}
        books={books.map(item)}
        rest={(finished ?? []).filter((b) => !books.includes(b)).map(item)}
        words={{ add: v.outOfTop, put: v.toTop, hint: v.topHint }}
      />

      {sharing && (
        <section>
          <h2>{w.commonTitle}</h2>
          <p className="muted">{w.commonHint}</p>
          {common.length === 0 && <p>{w.commonEmpty}</p>}
          <ol className="cards top">
            {common.map((b) => (
              <li key={`${b.title}-${b.author}`} className="book" style={{ "--spine": spine(b.title) } as React.CSSProperties}>
                <strong>{b.title}</strong>
                {b.author && <p>{b.author}</p>}
                <p><span className="stars">★ {Number(b.average)}</span> ({w.votes}: {b.votes})</p>
              </li>
            ))}
          </ol>
          <form action={setSharing}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="what" value="ratings" />
            <button className={sharing.ratings ? "button quiet" : "button"} name="on" value={sharing.ratings ? "no" : "yes"}>
              {sharing.ratings ? w.stopRatings : w.joinRatings}
            </button>
          </form>
        </section>
      )}
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
