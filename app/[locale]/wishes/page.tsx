import Back from "@/components/Back";
import NavBar from "@/components/NavBar";
import { diary } from "@/lib/diary";
import { requireMember } from "@/lib/session";
import { wish } from "@/lib/wish";
import { shelf } from "@/lib/shelf";
import { addWish, editWish, removeWish } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> };

export default async function Wishes({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireMember((await params).locale);
  const w = wish[locale];
  const { data, error } = await supabase.from("wishes").select("id, title, author, note").eq("user_id", user.id).order("created_at", { ascending: false });
  return (
    <main>
      <p><Back href={`/${locale}/books`} /></p>
      <h1>🎁 {w.mine}</h1>
      <p className="muted">{w.friendsOnly} {w.surprise}</p>
      {(error || (await searchParams).error) && <p role="alert">{diary[locale].error}</p>}
      {!error && !data?.length && <p>{w.empty}</p>}
      <ul className="cards">
        {data?.map((x) => (
          <li key={x.id}>
            <strong>{x.title}</strong>{x.author && `, ${x.author}`}
            {x.note && <p className="note">{x.note}</p>}
            <details>
              <summary>{shelf[locale].edit}</summary>
              <form action={editWish} className="stack" key={`${x.title}|${x.author}|${x.note}`}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={x.id} />
                <label>{w.title}<input name="title" required maxLength={300} defaultValue={x.title} /></label>
                <label>{w.author}<input name="author" maxLength={200} defaultValue={x.author ?? ""} /></label>
                <label>{w.note}<input name="note" maxLength={200} defaultValue={x.note ?? ""} /></label>
                <button className="button">{diary[locale].save}</button>
              </form>
            </details>
            <form action={removeWish}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={x.id} />
              <details><summary>{w.remove}</summary><button>{w.confirm}</button></details>
            </form>
          </li>
        ))}
      </ul>
      <h2>{w.add}</h2>
      <form action={addWish} className="stack">
        <input type="hidden" name="locale" value={locale} />
        <label>{w.title}<input name="title" required maxLength={300} /></label>
        <label>{w.author}<input name="author" maxLength={200} /></label>
        <label>{w.note}<input name="note" maxLength={200} placeholder={w.noteHint} /></label>
        <button className="button">{w.save}</button>
      </form>
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
