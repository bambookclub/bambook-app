import Link from "next/link";
import { notFound } from "next/navigation";
import ShareButton from "@/components/ShareButton";
import Spoiler from "@/components/Spoiler";
import { diary } from "@/lib/diary";
import { isId } from "@/lib/forms";
import { names } from "@/lib/people";
import { requireUser } from "@/lib/session";
import { social } from "@/lib/social";
import { addPost, deleteClub, deletePost, leaveClub } from "../actions";

type Props = { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ error?: string }> };

export default async function Club({ params, searchParams }: Props) {
  const { id, locale: raw } = await params;
  const { supabase, user, locale } = await requireUser(raw);
  if (!isId(id)) notFound();
  const t = social[locale];
  const d = diary[locale];
  const { data: club } = await supabase.from("clubs").select("id, name, owner_id, invite_code").eq("id", id).maybeSingle();
  if (!club) notFound();
  const [members, posts] = await Promise.all([
    supabase.from("club_members").select("user_id").eq("club_id", id).order("joined_at"),
    supabase.from("club_posts").select("id, user_id, body, is_spoiler").eq("club_id", id).order("created_at", { ascending: false }).limit(200),
  ]);
  const ids = [...new Set([...(members.data ?? []).map((m) => m.user_id), ...(posts.data ?? []).map((p) => p.user_id)])];
  const who = await names(supabase, ids);
  const owner = club.owner_id === user.id;
  const hidden = (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="club" value={club.id} />
    </>
  );

  return (
    <main>
      <p><Link href={`/${locale}/clubs`}>← {t.clubs}</Link></p>
      <h1>{club.name}</h1>
      {(members.error || posts.error || (await searchParams).error) && <p role="alert">{d.error}</p>}
      <p className="muted">{t.members}: {members.data?.map((m) => who.get(m.user_id) ?? t.reader).join(", ")}</p>
      <ShareButton path={`/${locale}/join/${club.invite_code}`} title={club.name} label={t.invite} copied={t.copied} />

      <form action={addPost} className="stack">
        {hidden}
        <textarea name="body" required maxLength={5000} rows={3} placeholder={t.write} aria-label={t.write} />
        <label className="check"><input type="checkbox" name="spoiler" value="yes" /> {t.spoilerBox}</label>
        <button className="button">{t.send}</button>
      </form>

      <ul className="cards">
        {posts.data?.map((p) => (
          <li key={p.id}>
            <small>{who.get(p.user_id) ?? t.reader}</small>
            {p.is_spoiler
              ? <Spoiler label={t.spoiler}>{p.body}</Spoiler>
              : <p className="note">{p.body}</p>}
            {(owner || p.user_id === user.id) && (
              <form action={deletePost}>
                {hidden}
                <input type="hidden" name="post" value={p.id} />
                <details><summary>{d.remove}</summary><button>{d.confirm}</button></details>
              </form>
            )}
          </li>
        ))}
      </ul>

      {owner ? (
        <details>
          <summary>{t.removeClub}</summary>
          <form action={deleteClub} className="stack">
            {hidden}
            <label className="check"><input type="checkbox" name="confirm" value="yes" required /> {t.removeClubHint}</label>
            <button className="button">{t.removeClub}</button>
          </form>
        </details>
      ) : (
        <form action={leaveClub}>
          {hidden}
          <details><summary>{t.leave}</summary><button>{t.leave}</button></details>
        </form>
      )}
    </main>
  );
}
