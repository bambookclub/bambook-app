import Link from "next/link";
import { account } from "@/lib/account";
import { diary } from "@/lib/diary";
import { about, ages, countries, profileWords } from "@/lib/profile";
import { requireUser } from "@/lib/session";
import PhotoPicker from "@/components/PhotoPicker";
import Reader from "@/components/Reader";
import { reading } from "@/lib/reading";
import { savePhoto, saveProfile } from "./actions";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string; next?: string }> };

export default async function Profile({ params, searchParams }: Props) {
  const { supabase, user, locale } = await requireUser((await params).locale, true);
  const t = profileWords[locale];
  const { error, next } = await searchParams;
  const mine = about(user.user_metadata);
  const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle();
  // First time: suggest only the first name, not the full name from Google.
  const name = mine ? profile?.display_name : String(user.user_metadata?.full_name ?? "").split(" ")[0];
  // Errors until the database has the column; the photo block stays hidden meanwhile.
  const photo = mine ? await supabase.from("profiles").select("avatar").eq("id", user.id).maybeSingle() : null;
  const names = new Intl.DisplayNames([locale], { type: "region" });
  const list = countries.map((c) => [c, names.of(c) ?? c]).sort((a, b) => a[1].localeCompare(b[1], locale));

  return (
    <main>
      <p><Link href={`/${locale}`}>← BamBook Club</Link></p>
      <h1>{t.title}</h1>
      {error && <p role="alert">{diary[locale].error}</p>}
      {photo && !photo.error && (
        <form action={savePhoto} className="photo">
          <input type="hidden" name="locale" value={locale} />
          <Reader big name={name || "?"} photo={photo.data?.avatar ?? undefined} level={-1} />
          <PhotoPicker label={reading[locale].choose} error={diary[locale].error} />
          {photo.data?.avatar && <button className="button quiet" name="remove" value="yes">{reading[locale].remove}</button>}
        </form>
      )}
      <form action={saveProfile} className="stack">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="next" value={next ?? ""} />
        <label>{t.nickname}<input name="name" required maxLength={60} defaultValue={name ?? ""} /></label>
        <p className="muted"><small>{t.nicknameHint}</small></p>
        <label>{t.country}
          <select name="country" required defaultValue={mine?.country ?? ""}>
            <option value="" disabled>—</option>
            {list.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
          </select>
        </label>
        <label>{t.city} ({t.optional})<input name="city" maxLength={60} defaultValue={mine?.city ?? ""} /></label>
        <label>{t.age}
          <select name="age" required defaultValue={mine?.age ?? ""}>
            <option value="" disabled>—</option>
            {ages.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <p className="muted"><small>{t.why} <Link href={`/${locale}/privacy`}>{account[locale].privacy}</Link></small></p>
        <label className="check"><input type="checkbox" name="adult" value="yes" required defaultChecked={Boolean(mine)} /> {t.adult}</label>
        <button className="button">{t.save}</button>
      </form>
      <p><Link href={`/${locale}/account`}>{account[locale].title}</Link></p>
    </main>
  );
}
