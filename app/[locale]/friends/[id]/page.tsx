import Back from "@/components/Back";
import Block from "@/components/Block";
import NavBar from "@/components/NavBar";
import { notFound } from "next/navigation";
import FriendView, { type FriendBook } from "@/components/FriendView";
import { isId } from "@/lib/forms";
import { avatars, friendIds, names } from "@/lib/people";
import { reading } from "@/lib/reading";
import Face from "@/components/Face";
import { marks, reactionWords } from "@/lib/reactions";
import { react, removeReaction } from "../../reactions/actions";
import { requireMember } from "@/lib/session";
import { social } from "@/lib/social";

export default async function Friend({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const raw = await params;
  const { supabase, user, locale } = await requireMember(raw.locale);
  const id = raw.id;
  if (!isId(id)) notFound();
  // Null unless the owner's choice (everyone / friends / only me) lets this reader see the books.
  const [shelf, friends] = await Promise.all([supabase.rpc("shelf_of", { reader: id }), friendIds(supabase, user.id)]);
  const open = (shelf.data ?? null) as { name: string; avatar: string | null; books: FriendBook[] } | null;
  if (!open && !friends.includes(id)) notFound();
  const [who, photos, counts] = await Promise.all([names(supabase, [id]), avatars(supabase, [id]), supabase.rpc("reading_counts")]);
  const count = ((counts.data ?? []) as { user_id: string; this_year: number }[]).find((r) => r.user_id === id)?.this_year;
  // Answers are for friends: a stranger who opened a public shelf only reads it.
  const mine = id !== user.id && friends.includes(id);
  const said = mine ? (await supabase.from("reactions").select("book_id, mark, body").eq("from_id", user.id)).data ?? [] : [];
  const r = reactionWords[locale];
  const answer = (b: FriendBook) => {
    const before = said.find((x) => x.book_id === b.id);
    return (
      <details className="answer">
        <summary>{before ? <><Face mark={before.mark} /> {before.body}</> : r.answer}</summary>
        <form action={react} className="stack">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="book" value={b.id} />
          <input type="hidden" name="friend" value={id} />
          <div className="marks">
            {marks.map((m) => <label key={m}><input type="radio" name="mark" value={m} defaultChecked={before?.mark === m} /><span><Face mark={m} size={52} /></span></label>)}
          </div>
          <input name="body" maxLength={300} autoComplete="off" defaultValue={before?.body ?? ""} placeholder={r.word} aria-label={r.word} />
          <button className="button">{r.send}</button>
        </form>
        {before && (
          <form action={removeReaction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="book" value={b.id} />
            <input type="hidden" name="from" value={user.id} />
            <button className="button quiet">{r.remove}</button>
          </form>
        )}
      </details>
    );
  };
  return (
    <main>
      <p><Back href={`/${locale}/friends`} /></p>
      <FriendView locale={locale} name={open?.name ?? who.get(id) ?? social[locale].reader} photo={open?.avatar ?? photos.get(id)} books={open?.books ?? null} count={count} answer={mine ? answer : undefined} />
      {id !== user.id && <Block locale={locale} other={id} about={`Reader ${id}`} />}
      <NavBar locale={locale} supabase={supabase} user={user} here="friends" />
    </main>
  );
}
