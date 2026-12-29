import Back from "@/components/Back";
import Block from "@/components/Block";
import { block } from "@/lib/block";
import NavBar from "@/components/NavBar";
import { notFound } from "next/navigation";
import ClubNow from "@/components/ClubNow";
import ShareButton from "@/components/ShareButton";
import { invite } from "@/lib/invite";
import Spoiler from "@/components/Spoiler";
import { diary } from "@/lib/diary";
import { fix } from "@/lib/fix";
import { shelf } from "@/lib/shelf";
import { isId } from "@/lib/forms";
import { names } from "@/lib/people";
import { requireMember } from "@/lib/session";
import { social } from "@/lib/social";
import { addPost, deleteClub, deletePost, editPost, leaveClub, renameClub, setNow, setProgress } from "../actions";

type Props = { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ error?: string }> };

export default async function Club({ params, searchParams }: Props) {
  const { id, locale: raw } = await params;
  const { supabase, user, locale } = await requireMember(raw);
  if (!isId(id)) notFound();
  const t = social[locale];
  const d = diary[locale];
  const { data: club } = await supabase.from("clubs").select("id, name, owner_id, invite_code").eq("id", id).maybeSingle();
  if (!club) notFound();
  const [members, posts] = await Promise.all([
    supabase.from("club_members").select("user_id").eq("club_id", id).order("joined_at"),
    supabase.from("club_posts").select("*").eq("club_id", id).order("created_at", { ascending: false }).limit(200),
  ]);
  // Separate queries: the club still opens while migration 0004 is not applied.
  const [now, progress] = await Promise.all([
    supabase.from("clubs").select("book, meet_at").eq("id", id).maybeSingle(),
    supabase.from("club_members").select("user_id, progress").eq("club_id", id),
  ]);
  const ids = [...new Set([...(members.data ?? []).map((m) => m.user_id), ...(posts.data ?? []).map((p) => p.user_id)])];
  const who = await names(supabase, ids);
  const owner = club.owner_id === user.id;
  const reached = progress.data?.find((p) => p.user_id === user.id)?.progress ?? 0;
  const hidden = (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="club" value={club.id} />
    </>
  );

  return (
    <main>
      <p><Back href={`/${locale}/clubs`} /></p>
      <h1>{club.name}</h1>
      {owner && (
        <details>
          <summary>{fix[locale].rename}</summary>
          <form action={renameClub} className="stack" key={club.name}>
            {hidden}
            <label>{fix[locale].clubName}<input name="name" required maxLength={80} defaultValue={club.name} /></label>
            <button className="button">{d.save}</button>
          </form>
        </details>
      )}
      {(members.error || posts.error || (await searchParams).error) && <p role="alert">{d.error}</p>}
      <p className="muted">{t.members}: {members.data?.map((m) => who.get(m.user_id) ?? t.reader).join(", ")}</p>
      <ShareButton path={`/${locale}/join/${club.invite_code}`} title={club.name} label={t.invite} copied={t.copied} text={invite[locale].club.replace("{n}", club.name)} />

      {now.data && !progress.error && (
        <ClubNow t={t} locale={locale} now={now.data} me={user.id} owner={owner} hidden={hidden} setNow={setNow} setProgress={setProgress}
          members={(members.data ?? []).map((m) => ({ id: m.user_id, name: who.get(m.user_id) ?? t.reader, progress: progress.data?.find((p) => p.user_id === m.user_id)?.progress ?? 0 }))} />
      )}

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
            {/* Read that far already: nothing left to spoil. */}
            {p.is_spoiler && p.user_id !== user.id && !(p.at > 0 && reached >= p.at)
              ? <Spoiler label={p.at > 0 ? block[locale].spoiler.replace("{n}", String(p.at)) : t.spoiler}>{p.body}</Spoiler>
              : <p className="note">{p.body}</p>}
            {p.user_id === user.id && (
              <details>
                <summary>{shelf[locale].edit}</summary>
                <form action={editPost} className="stack" key={p.body}>
                  {hidden}
                  <input type="hidden" name="post" value={p.id} />
                  <textarea name="body" required maxLength={5000} rows={3} defaultValue={p.body} aria-label={t.write} />
                  <button className="button">{d.save}</button>
                </form>
              </details>
            )}
            {p.user_id !== user.id && <Block locale={locale} other={p.user_id} about={`Club ${club.id} post ${p.id}`} />}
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
      <NavBar locale={locale} supabase={supabase} user={user} />
    </main>
  );
}
