import Link from "next/link";
import ShareButton from "@/components/ShareButton";
import { diary } from "@/lib/diary";
import { names } from "@/lib/people";
import { requireUser } from "@/lib/session";
import { social } from "@/lib/social";
import { acceptFriend, removeFriend, takeRecommendation } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> };

export default async function Friends({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale);
  const t = social[locale];
  const d = diary[locale];
  const [links, recs] = await Promise.all([
    supabase.from("friendships").select("requester_id, addressee_id, accepted").order("created_at"),
    supabase.from("recommendations").select("id, from_id, title, author, message").eq("to_id", user.id).order("created_at", { ascending: false }),
  ]);
  const list = (links.data ?? []).map((f) => ({ ...f, other: (f.requester_id === user.id ? f.addressee_id : f.requester_id) as string }));
  const who = await names(supabase, list.map((f) => f.other));
  const hidden = (other: string) => (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="other" value={other} />
    </>
  );

  return (
    <main>
      <p><Link href={`/${locale}/books`}>← {d.myBooks}</Link></p>
      <h1>{t.friends}</h1>
      {(links.error || recs.error || (await searchParams).error) && <p role="alert">{d.error}</p>}
      <ShareButton path={`/${locale}/friend/${user.id}`} title="BamBook Club" label={t.inviteFriend} copied={t.copied} />

      {!!recs.data?.length && <h2>{t.forYou}</h2>}
      <ul className="cards">
        {recs.data?.map((r) => (
          <li key={r.id}>
            <strong>{r.title}</strong>{r.author && `, ${r.author}`}
            <p className="muted">{who.get(r.from_id) ?? t.reader}</p>
            {r.message && <p className="note">{r.message}</p>}
            <form action={takeRecommendation} className="row">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={r.id} />
              <button className="button" name="add" value="yes">{t.addToMine}</button>
              <button className="button quiet">{t.dismiss}</button>
            </form>
          </li>
        ))}
      </ul>

      {list.length === 0 && <p>{t.noFriends}</p>}
      <ul className="cards">
        {list.map((f) => {
          const incoming = !f.accepted && f.addressee_id === user.id;
          return (
            <li key={f.other}>
              <strong>{who.get(f.other) ?? t.reader}</strong>
              {!f.accepted && <p className="muted">{incoming ? t.requests : t.waiting}</p>}
              {incoming && (
                <form action={acceptFriend}>{hidden(f.other)}<button className="button">{t.accept}</button></form>
              )}
              <form action={removeFriend}>
                {hidden(f.other)}
                <details><summary>{incoming ? t.decline : t.removeFriend}</summary><button>{d.confirm}</button></details>
              </form>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
