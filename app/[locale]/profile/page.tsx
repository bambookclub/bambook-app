import Back from "@/components/Back";
import NotifyButton from "@/components/NotifyButton";
import { extra } from "@/lib/extra";
import { savePush } from "../push";
import NavBar from "@/components/NavBar";
import Link from "next/link";
import { account } from "@/lib/account";
import { guest } from "@/lib/guest";
import { diary } from "@/lib/diary";
import { about, ages, countries, profileWords } from "@/lib/profile";
import { requireUser } from "@/lib/session";
import CountryPicker from "@/components/CountryPicker";
import PhotoPicker from "@/components/PhotoPicker";
import Reader from "@/components/Reader";
import YearView from "@/components/YearView";
import type { ReactNode } from "react";
import { avatars, friendIds, names as people } from "@/lib/people";
import { social } from "@/lib/social";
import { mySharing, together } from "@/lib/together";
import { setSharing } from "../together/actions";
import { rulesVersion, terms } from "@/lib/terms";
import { reading, readingYear } from "@/lib/reading";
import { notesTitle } from "@/lib/notes";
import { recapWords, recapYear } from "@/lib/recap";
import { langs, swap } from "@/lib/swap";
import { kinds, noticeWords } from "@/lib/notices";
import { saveNotices, savePhoto, saveProfile } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string; next?: string; members?: string }> };

export default async function Profile({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale, true);
  const t = profileWords[locale];
  const { error, next, members } = await searchParams;
  const isGuest = user.app_metadata?.provider === "guest";
  const mine = about(user.user_metadata);
  const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle();
  // First time: suggest only the first name, not the full name from Google.
  const name = mine || user.app_metadata?.provider === "guest" ? profile?.display_name : String(user.user_metadata?.full_name ?? "").split(" ")[0];
  // Errors until the database has the column; the photo block stays hidden meanwhile.
  const photo = mine ? await supabase.from("profiles").select("avatar").eq("id", user.id).maybeSingle() : null;
  const names = new Intl.DisplayNames([locale], { type: "region" });
  const english = new Intl.DisplayNames(["en"], { type: "region" });
  const list = countries
    .map((code) => ({ code, label: names.of(code) ?? code, english: english.of(code) ?? code }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));

  const tongues = new Intl.DisplayNames([locale], { type: "language" });
  const reads = (user.user_metadata?.bb_langs as string[] | undefined) ?? [locale];

  // The year in books, only once the profile and the current rules are accepted.
  const done = mine?.rules === rulesVersion;
  let year = null;
  if (done) {
    const [books, sharing, friends] = await Promise.all([
      supabase.from("books").select("finished_on").eq("status", "finished"),
      mySharing(supabase, user.id),
      friendIds(supabase, user.id),
    ]);
    const counts = sharing?.counts ? (await supabase.rpc("reading_counts")).data : null;
    const ids = [user.id, ...friends];
    const [who, photos] = await Promise.all([people(supabase, ids), avatars(supabase, ids)]);
    const ranking = ((counts ?? []) as { user_id: string; this_year: number }[])
      .map((r) => ({ id: r.user_id, name: who.get(r.user_id) ?? social[locale].reader, photo: photos.get(r.user_id), books: r.this_year, me: r.user_id === user.id, href: r.user_id === user.id ? undefined : `/${locale}/friends/${r.user_id}` }))
      .sort((a, b) => b.books - a.books);
    const noted = (await supabase.from("notes").select("id", { count: "exact", head: true })).count ?? 0;
    year = { noted, ...readingYear((books.data ?? []).map((b) => b.finished_on)), ranking, failed: Boolean(books.error), join: Boolean(sharing && !sharing.counts) };
  }

  // The camera badge sits on the avatar; hidden until the database has the photo column.
  const avatar = photo?.data?.avatar ?? undefined;
  const editable = (reader: ReactNode) => !photo || photo.error ? reader : (
    <form action={savePhoto} className="avatar-edit">
      <input type="hidden" name="locale" value={locale} />
      {reader}
      <PhotoPicker label={reading[locale].choose} removeLabel={reading[locale].remove} error={diary[locale].error} hasPhoto={Boolean(avatar)} />
    </form>
  );

  return (
    <main>
      <p><Back href={`/${locale}`} /></p>
      <h1>{t.title}</h1>
      {!isGuest && <p className="muted">{user.email}</p>}
      {isGuest && (
        <form method="post" action="/auth/login" className="stack">
          <p>{members ? guest[locale].locked : guest[locale].banner}</p>
          <input type="hidden" name="locale" value={locale} />
          <button className="button quiet wide">{guest[locale].save}</button>
        </form>
      )}
      {error && <p role="alert">{diary[locale].error}</p>}
      {year?.failed && <p role="alert">{diary[locale].error}</p>}
      {year && <YearView locale={locale} name={name || reading[locale].you} photo={photo?.data?.avatar ?? undefined} months={year.months} total={year.total} level={year.level} ranking={year.ranking} edit={editable} />}
      {!year && mine && <div className="who">{editable(<Reader big name={name || "?"} photo={avatar} level={-1} />)}</div>}
      {year?.join && (
        <form action={setSharing}>
          <p className="muted">{together[locale].countsHint}</p>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="what" value="counts" />
          <button className="button quiet wide" name="on" value="yes">{together[locale].joinCounts}</button>
        </form>
      )}
      {year && <p><Link className="button quiet wide" href={`/${locale}/year`}>{recapWords[locale].title.replace("{y}", String(recapYear()))}</Link></p>}
      {year && year.noted > 0 && <p><Link className="button quiet wide" href={`/${locale}/books/notes`}>{notesTitle[locale]} · {year.noted}</Link></p>}
      <details className="edit" open={!done || Boolean(error)}>
        <summary className="button quiet wide">{t.edit}</summary>
      <form action={saveProfile} className="stack">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="next" value={next ?? ""} />
        <label>{t.nickname}<input name="name" required maxLength={60} defaultValue={name ?? ""} /></label>
        <p className="muted"><small>{t.nicknameHint}</small></p>
        <CountryPicker label={t.country} list={list} initial={mine?.country ?? ""}
          city={{ label: `${t.city} (${t.optional})`, locale, initial: mine?.city ?? "" }} />
        <label>{`${t.age} (${t.optional})`}
          <select name="age" defaultValue={mine?.age ?? ""}>
            <option value="">—</option>
            {ages.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <p><small><Link href={`/${locale}/rules`}>{terms[locale].title}</Link> · <Link href={`/${locale}/privacy`}>{account[locale].privacy}</Link></small></p>
        {done ? (
          <><input type="hidden" name="adult" value="yes" /><input type="hidden" name="rules" value="yes" /></>
        ) : (
          <>
            <label className="check"><input type="checkbox" name="adult" value="yes" required defaultChecked={Boolean(mine)} /> {t.adult}</label>
            <label className="check"><input type="checkbox" name="rules" value="yes" required /> {terms[locale].accept}</label>
          </>
        )}
        {mine && (
          <fieldset className="langs">
            <legend>{swap[locale].reads}</legend>
            <input type="hidden" name="langsShown" value="yes" />
            {langs.filter((l) => l !== "other").map((l) => (
              <label key={l} className="check"><input type="checkbox" name="lang" value={l} defaultChecked={reads.includes(l)} /> {tongues.of(l)}</label>
            ))}
          </fieldset>
        )}
        <button className="button quiet wide">{t.save}</button>
      </form>
      </details>
      <NotifyButton publicKey={process.env.VAPID_PUBLIC_KEY ?? ""} save={savePush} locale={locale} w={extra[locale]} />
      {done && !isGuest && (
        <details className="edit notices">
          <summary className="button quiet wide">{noticeWords[locale].title}</summary>
          <form action={saveNotices} className="stack">
            <input type="hidden" name="locale" value={locale} />
            {kinds.map((k) => (
              <label key={k} className="check"><input type="checkbox" name="kind" value={k} defaultChecked={!(user.user_metadata?.bb_quiet as string[] | undefined)?.includes(k)} /> {noticeWords[locale][k]}</label>
            ))}
            <button className="button quiet wide">{noticeWords[locale].save}</button>
          </form>
        </details>
      )}
      <p><Link className="button quiet wide" href={`/${locale}/account`}>{account[locale].title}</Link></p>
      <NavBar locale={locale} supabase={supabase} user={user} here="profile" />
    </main>
  );
}
