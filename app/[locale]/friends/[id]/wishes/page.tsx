import Back from "@/components/Back";
import NavBar from "@/components/NavBar";
import { notFound } from "next/navigation";
import { isId } from "@/lib/forms";
import { friendIds, names } from "@/lib/people";
import { requireMember } from "@/lib/session";
import { social } from "@/lib/social";
import { wish } from "@/lib/wish";
import { giveWish, ungiveWish } from "../../../wishes/actions";

export default async function FriendWishes({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const raw = await params;
  const { supabase, user, locale } = await requireMember(raw.locale);
  const id = raw.id;
  if (!isId(id) || !(await friendIds(supabase, user.id)).includes(id)) notFound();
  const w = wish[locale];
  const [who, { data }] = await Promise.all([
    names(supabase, [id]),
    supabase.from("wishes").select("id, title, author, note").eq("user_id", id).order("created_at", { ascending: false }),
  ]);
  const name = who.get(id) ?? social[locale].reader;
  const { data: gifts } = await supabase.from("gifts").select("wish_id, giver_id").in("wish_id", (data ?? []).map((x) => x.id));
  const giver = new Map((gifts ?? []).map((g) => [g.wish_id, g.giver_id]));
  const hidden = (wishId: string) => (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={wishId} />
      <input type="hidden" name="friend" value={id} />
    </>
  );
  return (
    <main>
      <p><Back href={`/${locale}/friends`} /></p>
      <h1>🎁 {w.theirs.replace("{n}", name)}</h1>
      <p className="muted">{w.hiddenMarks.replace("{n}", name)}</p>
      <ul className="cards">
        {data?.map((x) => (
          <li key={x.id}>
            <strong>{x.title}</strong>{x.author && `, ${x.author}`}
            {x.note && <p className="note">{x.note}</p>}
            {!giver.has(x.id) ? (
              <form action={giveWish}>{hidden(x.id)}<button className="button">🎁 {w.give}</button></form>
            ) : giver.get(x.id) === user.id ? (
              <form action={ungiveWish} className="row">{hidden(x.id)}<strong>✓ {w.giving}</strong><button className="button quiet">{w.cancel}</button></form>
            ) : (
              <p className="muted">{w.taken}</p>
            )}
          </li>
        ))}
      </ul>
      <NavBar locale={locale} supabase={supabase} user={user} here="friends" />
    </main>
  );
}
