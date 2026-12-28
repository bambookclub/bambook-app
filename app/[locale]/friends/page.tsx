import Back from "@/components/Back";
import NavBar from "@/components/NavBar";
import Link from "next/link";
import ShareButton from "@/components/ShareButton";
import { diary } from "@/lib/diary";
import Reader from "@/components/Reader";
import MaybeFriends from "@/components/MaybeFriends";
import { avatars, names } from "@/lib/people";
import { reading } from "@/lib/reading";
import Face from "@/components/Face";
import { reactionWords } from "@/lib/reactions";
import { removeReaction } from "../reactions/actions";
import { requireMember } from "@/lib/session";
import { social } from "@/lib/social";
import CodeCard from "@/components/CodeCard";
import { invite, inviteText, readerCode } from "@/lib/invite";
import { allowed } from "@/lib/limit";
import { wish } from "@/lib/wish";
import { mySharing, together } from "@/lib/together";
import { setSharing, setShelf } from "../together/actions";
import { similar } from "@/lib/similar";
import { acceptFriend, removeFriend, requestFriend, takeRecommendation } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string; code?: string }> };

export default async function Friends({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireMember((await params).locale);
  const t = social[locale];
  const d = diary[locale];
  const asked = await searchParams;
  const v = invite[locale];
  // A friend's code typed into the box. Limited, so codes cannot be tried one after another.
  const code = String(asked.code ?? "").toLowerCase().replace(/[^0-9a-f]/g, "").slice(0, 8);
  const found = asked.code !== undefined && (await allowed("WRITES", `code:${user.id}`))
    ? ((await supabase.rpc("find_code", { p_code: code })).data as { id: string; name: string; avatar: string | null }[] | null)?.[0]
    : undefined;
  const [links, recs] = await Promise.all([
    supabase.from("friendships").select("requester_id, addressee_id, accepted").order("created_at"),
    supabase.from("recommendations").select("id, from_id, title, author, message").eq("to_id", user.id).order("created_at", { ascending: false }),
  ]);
  const list = (links.data ?? []).map((f) => ({ ...f, other: (f.requester_id === user.id ? f.addressee_id : f.requester_id) as string }));
  const who = await names(supabase, list.map((f) => f.other));
  const w = together[locale];
  const photos = await avatars(supabase, list.map((f) => f.other));
  // Friend pages appear once the database has the function behind them.
  const pages = !(await supabase.rpc("shelf_of", { reader: user.id })).error;
  const sharing = await mySharing(supabase, user.id);
  const [counts, reviews, kinds] = sharing
    ? await Promise.all([
        supabase.rpc("reading_counts"),
        supabase.from("reviews").select("book_id, user_id, title, author, body").neq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
        supabase.from("friendships").select("requester_id, addressee_id, kind"),
      ])
    : [null, null, null];
  const readers = (counts?.data ?? []) as { user_id: string; this_month: number; this_year: number }[];
  const writers = await names(supabase, [...readers.map((r) => r.user_id), ...(reviews?.data ?? []).map((r) => r.user_id as string)]);
  const kind = new Map((kinds?.data ?? []).map((k) => [k.requester_id === user.id ? k.addressee_id : k.requester_id, k.kind as "friend" | "acquaintance"]));
  // How many books each friend wishes for: the button appears only when there is something.
  const wishes = await supabase.from("wishes").select("user_id").neq("user_id", user.id);
  const wished = new Map<string, number>();
  for (const x of wishes.data ?? []) wished.set(x.user_id, (wished.get(x.user_id) ?? 0) + 1);
  const got = (await supabase.from("reactions").select("book_id, from_id, mark, body").neq("from_id", user.id).order("created_at", { ascending: false }).limit(10)).data ?? [];
  const answered = got.length ? (await supabase.from("books").select("id, title").in("id", got.map((x) => x.book_id))).data ?? [] : [];
  const fans = await names(supabase, got.map((x) => x.from_id));
  const hidden = (other: string) => (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="other" value={other} />
    </>
  );

  return (
    <main>
      <p><Back href={`/${locale}/books`} /></p>
      <h1>{t.friends}</h1>
      {(links.error || recs.error || asked.error) && <p role="alert">{d.error}</p>}
      <p><Link className="button quiet wide" href={`/${locale}/clubs`}>{t.clubs}</Link></p>
      <p><Link className="button quiet wide" href={`/${locale}/similar`}>{similar[locale].title}</Link></p>

      <section className="add-friend">
        <h2>{t.addFriend}</h2>
        <ShareButton path={`/${locale}/friend/${user.id}`} title="BamBookClub" label={t.inviteFriend} copied={t.copied} text={inviteText(locale, "friend")} />
        <CodeCard label={v.code} code={readerCode(user.id)} text={v.codeShare.replace("{n}", readerCode(user.id))} send={v.codeSend} copied={t.copied} />
        <form method="get" className="row find-code">
          <input name="code" required maxLength={9} autoCapitalize="characters" autoComplete="off" placeholder={v.codeAsk} aria-label={v.codeAsk} />
          <button className="button quiet">{v.find}</button>
        </form>
        {asked.code !== undefined && !found && <p role="status">{v.nobody}</p>}
        {found && !list.some((f) => f.other === found.id) && (
          <form action={requestFriend} className="stack">
            {hidden(found.id)}
            <p className="person"><Reader name={found.name} photo={found.avatar ?? undefined} level={-1} /><strong>{found.name}</strong></p>
            <button className="button quiet wide">{t.addFriend}</button>
          </form>
        )}
        {found && list.some((f) => f.other === found.id) && <p role="status">{found.name} ✓</p>}
      </section>

      <MaybeFriends locale={locale} supabase={supabase} />

      {got.length > 0 && (
        <section>
          <h2>{reactionWords[locale].yours}</h2>
          <ul className="cards">
            {got.map((x) => (
              <li key={`${x.book_id}${x.from_id}`}>
                <p><strong>{fans.get(x.from_id) ?? t.reader}</strong> <Face mark={x.mark} size={44} /> <Link href={`/${locale}/books/${x.book_id}`}>{answered.find((b) => b.id === x.book_id)?.title}</Link></p>
                {x.body && <p className="note">{x.body}</p>}
                <form action={removeReaction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="book" value={x.book_id} />
                  <input type="hidden" name="from" value={x.from_id} />
                  <details><summary>{d.remove}</summary><button>{d.confirm}</button></details>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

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
              <p className="person">
                <Reader name={who.get(f.other) ?? t.reader} photo={photos.get(f.other)} level={-1} />
                {f.accepted && pages
                  ? <Link href={`/${locale}/friends/${f.other}`}>{who.get(f.other) ?? t.reader}</Link>
                  : <strong>{who.get(f.other) ?? t.reader}</strong>}
              </p>
              {kind.get(f.other) && <p className="muted">{w[kind.get(f.other)!]}</p>}
              {f.accepted && wished.has(f.other) && (
                <p><Link className="button" href={`/${locale}/friends/${f.other}/wishes`}>🎁 {wish[locale].theirs.replace("{n}", who.get(f.other) ?? t.reader)} · {wished.get(f.other)}</Link></p>
              )}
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

      {sharing && (
        <section>
          <h2>{w.countsTitle}</h2>
          {sharing.counts && (
            <>
              <ul className="cards">
                {readers.map((r) => (
                  <li key={r.user_id}>
                    <strong>{r.user_id === user.id ? w.you : (writers.get(r.user_id) ?? t.reader)}</strong>
                    <p>{w.month}: {r.this_month}, {w.year}: {r.this_year}</p>
                  </li>
                ))}
              </ul>
              <p>{w.together}: {w.month} {readers.reduce((n, r) => n + r.this_month, 0)}, {w.year} {readers.reduce((n, r) => n + r.this_year, 0)}</p>
            </>
          )}
          <form action={setSharing}>
            <p className="muted">{w.countsHint}</p>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="what" value="counts" />
            <button className={sharing.counts ? "button quiet" : "button"} name="on" value={sharing.counts ? "no" : "yes"}>
              {sharing.counts ? w.stopCounts : w.joinCounts}
            </button>
          </form>
        </section>
      )}
      {sharing && pages && (
        <section>
          <h2>{reading[locale].who}</h2>
          <form action={setShelf} className="row">
            <input type="hidden" name="locale" value={locale} />
            {([["all", reading[locale].all], ["friends", reading[locale].friends], ["private", reading[locale].onlyMe]] as const).map(([value, label]) => (
              <button key={value} className={sharing.shelf === value ? "button" : "button quiet"} name="shelf" value={value} aria-pressed={sharing.shelf === value}>
                {label}
              </button>
            ))}
          </form>
          <p className="muted">{reading[locale].titlesHint}</p>
          {sharing.shelf === "all" && (
            <ShareButton path={`/${locale}/friends/${user.id}`} title="BamBookClub" label={reading[locale].myLink} copied={t.copied} text={v.shelf} />
          )}
        </section>
      )}
      {!!reviews?.data?.length && (
        <section>
          <h2>{w.reviewsTitle}</h2>
          <ul className="cards">
            {reviews.data.map((r) => (
              <li key={r.book_id}>
                <strong>{r.title}</strong>{r.author && `, ${r.author}`}
                <p className="muted">{writers.get(r.user_id) ?? t.reader}</p>
                <p className="note">{r.body}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <NavBar locale={locale} supabase={supabase} user={user} here="friends" />
    </main>
  );
}
